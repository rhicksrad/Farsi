import { wordClip } from "../src/word-audio.js";
import test from "node:test";
import assert from "node:assert/strict";
import { statSync, readFileSync } from "node:fs";
import { points, bonusSets, bonusLines } from "../src/bonus-lines.js";
import { align } from "../src/readings.js";
import { isNima, georgeReading } from "../src/pronunciation.js";

test("Only unique completed lessons award points. The last chapter requires all 120.", () => {
  const rewards = (list) =>
    bonusSets.filter((set) => points(list) >= set.at).length;
  const ids = Array.from({ length: 120 }, (_, i) => i);
  assert.equal(points([-1, 0, 0, 120, "1", NaN]), 1);
  for (const [count, open] of [
    [0, 0],
    [4, 0],
    [5, 1],
    [29, 1],
    [30, 2],
    [119, 2],
    [120, 3],
  ]) {
    const done = ids.slice(0, count);
    assert.equal(rewards([...done, ...done]), open);
  }
});
test("Each bonus has aligned Persian, Iranian model audio and Nima's separate George reading", () => {
  const george = JSON.parse(readFileSync("scripts/bonus-george.json"));
  assert.equal(bonusLines.length, 30);
  bonusLines.forEach(({ id, fa, say }, i) => {
    assert.equal(align(fa, say).length, fa.split(/\s+/).length);
    for (const [, reading] of align(fa, say))
      assert.ok(
        statSync("public/book/" + wordClip(reading) + ".mp3").size > 1000,
      );
    assert.ok(statSync("public/book/audio/" + id + ".mp3").size > 1700);
    assert.equal(isNima(id), !!(i % 2));
    if (i % 2) {
      assert.equal(george[id], georgeReading(say));
      assert.ok(statSync("public/book/george/" + id + ".mp3").size > 1600);
    }
  });
});
