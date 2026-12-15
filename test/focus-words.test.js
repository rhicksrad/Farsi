import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { focusWords } from "../src/focus-words.js";
import { lessons, phrases } from "../src/course.js";
import { align } from "../src/readings.js";
import { wordClip } from "../src/word-audio.js";

function focusAt(lesson) {
  return focusWords[lesson - 1].map(([id, i, gloss]) => {
    const { fa, say } = phrases[id];
    return [align(fa, say)[i][1], gloss];
  });
}

test("all 120 lessons preview three distinct recorded words from their own four lines", () => {
  assert.equal(focusWords.length, lessons.length);
  assert.equal(focusWords.length, 120);
  for (const [l, trio] of focusWords.entries()) {
    assert.equal(trio.length, 3);
    const terms = new Set();
    for (const [id, i, gloss] of trio) {
      assert.ok(Number.isInteger(id));
      const p = phrases[id];
      assert.equal(p.lesson, l);
      assert.ok(Number.isInteger(i) && i >= 0);
      const [word, reading] = align(p.fa, p.say)[i];
      assert.match(word, /\p{Script=Arabic}/u);
      terms.add(reading);
      const path = "public/book/" + wordClip(reading) + ".mp3";
      assert.ok(statSync(path).size > 1000, path);
      assert.match(gloss, /^[A-Za-z]+(?:[ ’'-][A-Za-z]+)*$/);
      assert.ok(gloss.split(" ").length <= 4, gloss);
    }
    assert.equal(terms.size, 3, lessons[l].title);
  }
});
test("context changes the gloss and the final lesson brings back the first tea", () => {
  assert.deepEqual(focusAt(1)[0], ["châyi", "tea"]);
  assert.deepEqual(focusAt(120)[2], focusAt(1)[0]);
  assert.deepEqual(focusAt(3)[2], ["khâliye", "is free"]);
  assert.deepEqual(focusAt(81)[2], ["khâliye", "is open"]);
  assert.deepEqual(focusAt(29).slice(1), [
    ["punzdah", "fifteen"],
    ["panjâh", "fifty"],
  ]);
});
