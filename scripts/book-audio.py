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
import {coachLines} from "./src/expressions.js";
import {readFileSync} from 'node:fs';
const words = vocabulary(JSON.parse(readFileSync('public/data/curriculum.json')));
console.log(JSON.stringify([...phrases,...words,...alphabet,...tapeLines,...coachLines]));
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
    raw = re.sub("sh|ch|kh|gh|zh|.",lambda m:symbols.get(m[0],m[0]),word)
    if raw == re.sub("[ˈˌː]", "", guess):
        return guess
    vowels = list(re.finditer("[aeiouɑ]",raw))
    if not vowels or word in {"ro","ye","ke","va","o","be","az","bâ","tâ"}:
        return raw
    target = len(re.findall("[aeiouɑ]",guess.split("ˈ")[0])) if "ˈ" in guess else 0
    pos = vowels[min(target,len(vowels)-1)].start()
    return raw[:pos]+"ˈ"+raw[pos:]

def render(row):
    i = row["id"]
    v = voices[i%2 if i<480 else (i-927)%2 if i<975 and i>=927 else 0]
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
                audio = v.phoneme_ids_to_audio(v.phonemes_to_ids(list(line.strip())),
                    SynthesisConfig(length_scale=1.12,noise_scale=0.45,noise_w_scale=0.27))
                chunks += [audio / max(0.01, np.abs(audio).max()), np.zeros(2900)]
                line = ""
    samples = (np.concatenate(chunks)*27500).astype("<i2")
    subprocess.run(["ffmpeg","-loglevel","error","-f","s16le","-ar","22050","-ac","1",
                    "-i","-","-b:a","64k","-y",str(output/f"{i}.mp3")],input=samples.tobytes(),check=True)
    if i%50==0:
        print(i,flush=True)

manifest = Path("scripts/book-readings.json")
before = json.loads(manifest.read_text()) if manifest.exists() else {}
current = {}
for row in rows:
    key = str(row['id'])
    current[key] = [row['fa'],row['say']]
    if key in sys.argv[2:] or current[key]!=before.get(key) or not (output/(key+".mp3")).exists():
        render(row)
manifest.write_text(json.dumps(current,ensure_ascii=False,indent=1)+"\n")
