"""Run from project root with piper-tts 1.9.1, ffmpeg and a folder of amir/ganji.onnx[.json]."""
import json
from pathlib import Path
import re
import subprocess
import sys

import numpy as np
import onnxruntime as ort
from piper_tts import PiperConfig, PiperVoice, SynthesisConfig

folder = Path(sys.argv[1])
output = Path("public/book/audio")
output.mkdir(parents=True, exist_ok=True)
rows = json.loads(subprocess.check_output(["node","--input-type=module","-e","""
import {phrases, vocabulary, alphabet} from './src/course.js';
import {tapeLines} from "./src/tracks.js";
import {newLines} from "./src/spoken.js";
import {numbers} from "./src/numbers.js";
import {coachLines} from "./src/expressions.js";
import {readFileSync} from 'node:fs';
const words = vocabulary(JSON.parse(readFileSync('public/data/curriculum.json')));
console.log(JSON.stringify([...phrases,...words,...alphabet,...tapeLines,...coachLines,...numbers,...newLines]));
"""]))

def voice(name):
    settings = ort.SessionOptions()
    settings.intra_op_num_threads = 3
    model = folder / (name + ".onnx")
    return PiperVoice(ort.InferenceSession(str(model), settings),
                      PiperConfig.from_dict(json.loads(Path(str(model)+".json").read_text())))

voices = [voice("amir"), voice("ganji")]
# Spoken Persian omits short vowels in writing, so use the authored reading for
# phoneme selection. Borrow stress and length from eSpeak when the readings agree.
symbols = {"sh":"ʃ","ch":"tʃ","kh":"x","gh":"q1","zh":"ʒ","â":"ɑ","y":"j",
           "j":"dʒ","g":"ɡ","’":"ʔ","'":"ʔ","-":"","w":"w"}
def phone(word, guess):
    if word == "châyi":
        return "tʃɑːjˈiː"
    if word == "chây":
        return "tʃˈɑːj"
    if word == "ahammiyyat":
        # Keep the first short a audible in isolation and stress the final syllable.
        return "ʔˌahammijˈat"
    raw = re.sub("sh|ch|kh|gh|zh|.",lambda m:symbols.get(m[0],m[0]),word)
    if raw == re.sub("[ˈˌː]", "", guess):
        return guess
    vowels = list(re.finditer("[aeiouɑ]",raw))
    if not vowels or word in {"ro","ye","ke","va","o","be","az","bâ","tâ"}:
        return raw
    target = len(re.findall("[aeiouɑ]",guess.split("ˈ")[0])) if "ˈ" in guess else 0
    pos = vowels[min(target,len(vowels)-1)].start()
    return raw[:pos]+"ˈ"+raw[pos:]

# Isolated words need time to form their consonants. Choose a take that
# starts quietly and leave 145 ms before the first sound for speaker wake-up.
def standalone(v, line):
    takes = []
    for _ in range(5):
        x = v.phoneme_ids_to_audio(v.phonemes_to_ids(list(line)),
            SynthesisConfig(length_scale=1.25, noise_scale=.35, noise_w_scale=.18))
        x = x / max(.01, np.max(np.abs(x)))
        peak = np.max(np.abs(x[:220]))
        takes.append((peak, x))
        if peak < .004:
            break
    x = min(takes, key=lambda t:t[0])[1]
    voiced = np.flatnonzero(np.abs(x) > .003)
    if not len(voiced):
        raise ValueError("No voice for " + line)
    # Retain 15 ms around quiet fricatives. Fade only the two outer edges.
    start, end = max(0, voiced[0]-330), min(len(x), voiced[-1]+331)
    core = x[start:end].copy()
    ramp = np.linspace(0, 1, 45)
    core[:45] *= ramp
    core[-45:] *= ramp[::-1]
    return np.pad(core, (round(22.05*145)-(voiced[0]-start),
                         round(22.05*105)-(end-1-voiced[-1])))

# Generate offline words and syllables when requested. Optional partition arguments
# let multiple local renderers share the work without changing the lesson audio.
if "--word-maps" in sys.argv:
    args = sys.argv[sys.argv.index("--word-maps")+1:]
    partition, count = map(int, args) if args else (0, 1)
    if not 0 <= partition < count:
        raise ValueError("Expected a zero-based partition and positive count")
    rows = json.loads(subprocess.check_output(["node","--input-type=module","-e","""
import {align} from './src/readings.js';
import {wordClip} from './src/word-audio.js';
import {phrases} from './src/course.js';
import {syllables} from './src/speech-beats.js';
import {readFileSync} from 'node:fs';
import {bonusLines} from './src/bonus-lines.js';
import {bridges} from './src/grammar-path.js';
import {voicemails} from './src/voicemails.js';
import {patterns} from './src/patterns.js';
const terms=new Map();
for(const [,chunks] of patterns)
  for(const [fa,say] of chunks)
    for(const [word,reading] of align(fa,say))
      terms.set(wordClip(reading),[wordClip(reading),word,reading]);
for (const {lines} of voicemails)
  for(const [,fa,say] of lines)
    for(const [word,reading] of align(fa,say))
      terms.set(wordClip(reading),[wordClip(reading),word,reading]);
for (const [,,,,fa,say] of bridges)
  for(const [word,reading] of align(fa,say))
    terms.set(wordClip(reading),[wordClip(reading),word,reading]);
for(const {fa,say} of bonusLines)
  for(const [word,reading] of align(fa,say))
    terms.set(wordClip(reading),[wordClip(reading),word,reading]);
for(const [word,reading] of [["میای","miây"],["دومین","dovvomin"]])
  terms.set(wordClip(reading),[wordClip(reading),word,reading]);
for(const [fa,say] of Object.values(JSON.parse(readFileSync('scripts/book-readings.json'))))
  for(const [word,reading] of align(fa,say)){
    const key=wordClip(reading);
    if(!terms.has(key)) terms.set(key,[key,word,reading]);
  }
// Reuse a recorded word when its reading is also a syllable. For new
// pieces the spelling alone would be ambiguous, so use only the reading.
for(const {fa,say} of phrases)
  for(const [,reading] of align(fa,say))
    for(const part of syllables(reading)){
      const key=wordClip(part);
      if(!terms.has(key)) terms.set(key,[key,null,part]);
    }
console.log(JSON.stringify([...terms.values()]));
"""]))
    v = voices[1]
    for n, (path, word, reading) in enumerate(rows[partition::count]):
        dest = Path("public/book") / (path + ".mp3")
        if dest.exists():
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        guess = "".join("".join(part) for part in v.phonemize(word)).strip(".,?! ") if word else ""
        samples = standalone(v, phone(reading, guess) + ".")
        temp = dest.with_suffix(".part.mp3")
        subprocess.run(["ffmpeg","-loglevel","error","-f","s16le","-ar","22050",
                        "-ac","1","-i","-","-b:a","64k","-y",str(temp)],
                       input=(samples*27500).astype("<i2").tobytes(),check=True)
        temp.replace(dest)
        if n%100==0:
            print(partition, n, reading, flush=True)
    sys.exit(0)

def render(row):
    i = row["id"]
    isolated = 480 <= i < 927 or 1264 <= i < 1366
    v = voices[0 if i>=2000 else 1 if isolated or i >= 1366 else i%2 if i<480 else (i-927)%2 if 927<=i<975 else 0]
    raw = row["say"].lower().replace("«","").replace("»","").strip()
    if raw[-1] not in "?!.":
        raw += "."
    guess = " ".join("".join(part) for part in v.phonemize(row["fa"])).split()
    pieces = re.findall(r"[\w’'-]+|[^\w’'-]+",raw)
    valid = len(guess)==len(raw.split())
    chunks = []
    line = ""
    n = 0
    for p in pieces:
        if p[0].isalnum():
            line += phone(p,guess[n].strip(".,?!") if valid else "")
            n += 1
        else:
            line += p
            if any(c in p for c in ".?!"):
                if isolated:
                    if "n" in row:
                        line = line.replace("i o ", "ijo ").replace(" o ", "o ")
                    chunks.append(standalone(v, line.strip()))
                    line = ""
                    continue
                audio = v.phoneme_ids_to_audio(v.phonemes_to_ids(list(line.strip())),
                    SynthesisConfig(length_scale=1.12,noise_scale=0.45,noise_w_scale=0.27))
                chunks += [audio / max(0.01, np.abs(audio).max()), np.zeros(2900)]
                line = ""
    if i >= 1366:
        chunks.insert(0, np.zeros(round(.145*22050)))
    samples = (np.concatenate(chunks)*27500).astype("<i2")
    subprocess.run(["ffmpeg","-loglevel","error","-f","s16le","-ar","22050","-ac","1",
                    "-i","-","-b:a","80k" if isolated else "64k","-y",str(output/f"{i}.mp3")],input=samples.tobytes(),check=True)
    if i%50==0:
        print(i,flush=True)

if "--messages" in sys.argv:
    lines = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
import {voicemails} from './src/voicemails.js';
console.log(JSON.stringify(voicemails.flatMap(({lines},c)=>
  lines.map(([,fa,say],j)=>({id:3000+c*10+j,fa,say})))));
"""]))
    for row in lines:
        render(row)
    sys.exit(0)

if "--bonus" in sys.argv:
    lines = json.loads(subprocess.check_output(["node", "--input-type=module", "-e",
        "import {bonusLines} from './src/bonus-lines.js'; console.log(JSON.stringify(bonusLines))"]))
    for row in lines:
        render(row)
    sys.exit(0)

manifest = Path("scripts/book-readings.json")
before = json.loads(manifest.read_text()) if manifest.exists() else {}
current = {}
for row in rows:
    key = str(row['id'])
    current[key] = [row['fa'],row['say']]
    if key in sys.argv[2:] or current[key]!=before.get(key) or not (output/(key+".mp3")).exists():
        render(row)
manifest.write_text(json.dumps(current,ensure_ascii=False,indent=1)+"\n")
