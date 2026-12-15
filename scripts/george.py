"""Render Nima with Voice Studio's local Kokoro model and bm_george style.
Run with kokoro_onnx and ffmpeg. The optional argument is the model directory.
"""
from pathlib import Path
import json
import subprocess
import sys

import numpy as np
from kokoro_onnx import Kokoro

models = Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/".local/opt/tts/models"
mp3 = Path("public/book/george")
mp3.mkdir(parents=True, exist_ok=True)
manifest = Path("scripts/george.json")
prior = json.loads(manifest.read_text()) if manifest.exists() else {}
lines = json.loads(subprocess.check_output(["node","--input-type=module","-e","""
import {phrases} from "./src/course.js";
import {tapeLines} from "./src/tracks.js";
import {slangLines,intro,asides} from "./src/expressions.js";
import {georgeReading,isNima} from "./src/pronunciation.js";
const lines=[...phrases,...tapeLines,...slangLines,intro,...asides];
console.log(JSON.stringify(Object.fromEntries(lines.filter(w=>isNima(w.id))
 .map(w=>[w.id,georgeReading(w.say)]))));
"""]))
if "--bonus" in sys.argv:
    manifest = Path("scripts/bonus-george.json")
    prior = json.loads(manifest.read_text()) if manifest.exists() else {}
    lines = json.loads(subprocess.check_output(["node","--input-type=module","-e","""
    import {bonusLines} from "./src/bonus-lines.js";
    import {georgeReading,isNima} from "./src/pronunciation.js";
    console.log(JSON.stringify(Object.fromEntries(bonusLines.filter(w=>isNima(w.id))
        .map(w=>[w.id,georgeReading(w.say)]))));
    """]))
engine = Kokoro(str(models/"kokoro-v1.0.onnx"), str(models/"voices-v1.0.bin"))
for key, line in lines.items():
    path=mp3/(key+".mp3")
    if path.exists() and prior.get(key)==line:
        continue
    missing=set(line)-set(engine.tokenizer.vocab)
    if missing:
        raise ValueError(f"Unsupported sounds for {key}: {missing}")
    samples,rate=engine.create(line,voice="bm_george",speed=.91,is_phonemes=True)
    if not np.isfinite(samples).all() or np.max(np.abs(samples))<.005:
        raise ValueError(f"No audio for {key}")
    pcm=(samples*(27000/np.abs(samples).max())).astype("<i2")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar",str(rate),
                    "-ac","1","-i","pipe:0","-b:a","80k",str(path)],input=pcm.tobytes(),check=True)
    prior[key]=line
    manifest.write_text(json.dumps(prior,ensure_ascii=False,indent=1)+"\n")
    if len(prior)%50==0:
        print(len(prior),flush=True)
manifest.write_text(json.dumps(lines,ensure_ascii=False,indent=1)+"\n")
print(len(lines),"Persian lines by George")
