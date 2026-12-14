import { test } from "node:test";
import assert from "node:assert/strict";
import { assembleWave, encodeTurn, mixTape } from "../src/mix.js";

const mono = (level, length = 500) =>
  encodeTurn([new Float32Array(length).fill(level)]);

test("mono WAV has the right format, frame count, turn order and inter-turn silence", async () => {
  const first = mono(0.6);
  const second = mono(-0.4, 800);
  const gapBytes = 24000 * 0.24 * 2;
  const blob = assembleWave([first, second]);
  const wav = Buffer.from(await blob.arrayBuffer());
  assert.equal(blob.type, "audio/wav");
  assert.equal(
    wav.length,
    44 + first.byteLength + gapBytes + second.byteLength,
  );
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.readUInt32LE(4), wav.length - 8);
  assert.equal(wav.toString("ascii", 8, 16), "WAVEfmt ");
  assert.equal(wav.readUInt32LE(16), 16);
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 24000);
  assert.equal(wav.readUInt32LE(28), 48000);
  assert.equal(wav.readUInt16LE(32), 2);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.toString("ascii", 36, 40), "data");
  assert.equal(wav.readUInt32LE(40), wav.length - 44);
  const end = 44 + first.byteLength;
  assert.deepEqual(wav.subarray(44, end), Buffer.from(first));
  assert.deepEqual(wav.subarray(end, end + gapBytes), Buffer.alloc(gapBytes));
  assert.deepEqual(wav.subarray(end + gapBytes), Buffer.from(second));
  assert.ok(wav.readInt16LE(44 + 256) > 0);
  assert.ok(wav.readInt16LE(end + gapBytes + 256) < 0);
  assert.equal(assembleWave([second]).size, second.byteLength + 44);
});

test("downmix, limited peak correction and four-millisecond fades preserve the input", () => {
  const left = new Float32Array(500).fill(0.25);
  const right = new Float32Array(500).fill(-0.125);
  const pcm = Buffer.from(encodeTurn([left, right]));
  const middle = Math.round((32767 * 3 * (0.25 - 0.125)) / 2);
  assert.equal(pcm.readInt16LE(0), 0);
  assert.equal(pcm.readInt16LE(2 * 48), Math.round(middle / 2));
  assert.equal(pcm.readInt16LE(2 * 96), middle);
  assert.equal(pcm.readInt16LE(2 * 250), middle);
  assert.equal(pcm.readInt16LE(2 * 499), 0);
  assert.ok(left.every((sample) => sample === 0.25));
  assert.ok(right.every((sample) => sample === -0.125));
  assert.equal(
    Buffer.from(mono(1.3)).readInt16LE(256),
    Math.round(32767 * 0.88),
  );
  assert.deepEqual(Buffer.from(mono(0)), Buffer.alloc(1000));
  assert.equal(mono(0.1, 1).byteLength, 2);
});

test("invalid clips fail before requiring a browser audio context", async () => {
  for (const bad of [null, [], [null], [new Blob()], ["not audio"]])
    await assert.rejects(mixTape(bad), TypeError);
  assert.throws(() => encodeTurn([]), TypeError);
  assert.throws(() => encodeTurn([new Float32Array(0)]), TypeError);
  assert.throws(
    () => encodeTurn([new Float32Array(1), new Float32Array(2)]),
    TypeError,
  );
  assert.throws(() => encodeTurn([Float32Array.of(NaN)]), RangeError);
  assert.throws(() => assembleWave([]), TypeError);
  assert.throws(() => assembleWave([new ArrayBuffer(3)]), TypeError);
});
