import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alphabet } from "../src/course.js";
import { numbers } from "../src/numbers.js";
import { soundPacks } from "../scripts/sound-packs.mjs";
import { protectOnset } from "../src/speech-cache.js";
import { empty, parse } from "../src/store.js";

test("all 101 numbers have unique MP3s, written forms and aligned sound guides", () => {
  assert.equal(numbers.length, 101);
  assert.equal(new Set(numbers.map((w) => w.fa)).size, 101);
  const manifest = JSON.parse(readFileSync("scripts/book-readings.json"));
  for (const [n, w] of numbers.entries()) {
    assert.equal(w.n, n);
    assert.equal(w.id, 1265 + n);
    assert.deepEqual(manifest[w.id], [w.fa, w.say]);
    assert.equal(w.fa.split(" ").length, w.say.split(" ").length);
    if (n > 20 && n % 10) {
      assert.equal(w.fa, numbers[n - (n % 10)].fa + " و " + numbers[n % 10].fa);
      assert.equal(
        w.say,
        numbers[n - (n % 10)].say + " o " + numbers[n % 10].say,
      );
    }
  }
  assert.equal(numbers[21].say, "bist o yek");
  assert.equal(numbers[100].fa, "صد");
  const saved = {
    ...empty(),
    saved: [1265, 1365],
    schedule: { 1365: { step: 1, due: 20 } },
  };
  assert.deepEqual(parse(saved), saved);
});
test("each small sound pack contains its complete set of unmodified clips", () => {
  const clips = new Map();
  const blobs = new Set();
  soundPacks().generateBundle.call({
    emitFile({ fileName, source }) {
      const group = JSON.parse(source);
      const d = Number(fileName.match(/numbers-(\d)/)?.[1]);
      const items = Number.isInteger(d)
        ? numbers.slice(d * 10, d === 9 ? 101 : d * 10 + 10)
        : alphabet;
      assert.deepEqual(
        Object.keys(group).map(Number),
        items.map((w) => w.id),
      );
      for (const [id, bytes] of Object.entries(group)) {
        assert.ok(
          readFileSync("public/book/audio/" + id + ".mp3").equals(
            Buffer.from(bytes, "base64"),
          ),
        );
        clips.set(id, fileName);
        blobs.add(bytes);
      }
    },
  });
  assert.equal(clips.size, 133);
  assert.equal(blobs.size, 133);
});
test("lesson prefetch only adds missing quiet time and keeps the initial sample", async () => {
  const already = new Float32Array(5000);
  already[3600] = 0.5;
  assert.equal(protectOnset(already), null);
  for (const head of [0, 240, 2350]) {
    const clip = new Float32Array(head + 2);
    clip.set([0.5, -0.25], head);
    const wav = new DataView(await protectOnset(clip).arrayBuffer());
    const onset = 44 + 2 * 3480;
    assert.equal(wav.byteLength, onset + 4);
    assert.equal(wav.getInt16(onset - 2, true), 0);
    assert.equal(wav.getInt16(onset, true), 16384);
    assert.equal(wav.getInt16(onset + 2, true), -8192);
  }
});
