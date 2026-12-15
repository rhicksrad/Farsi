import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { alphabet, lessons } from "../src/course.js";
import { align, phonetic } from "../src/readings.js";
import { wordClip } from "../src/word-audio.js";
import { letterStep, readingTask } from "../src/letter-steps.js";

test("120 reading tasks use today’s exact words and earlier, individually playable contrasts", () => {
  const seen = new Set();
  const positions = new Set();
  for (const { id, lines } of lessons) {
    const pairs = lines
      .flatMap(([, script, reading]) => align(script, reading))
      .map(([word, say]) => word.replace(/[!؟،.؛«»]/gu, "") + " " + say);
    const { target, options, meaning, why } = readingTask(id);
    pairs.forEach((pair) => seen.add(pair));
    const label = "lesson " + (id + 1);
    assert.ok(pairs.includes(target.word + " " + target.say), label);
    assert.ok(meaning && why, label);
    assert.equal(options.length, 3, label);
    positions.add(options.indexOf(target));
    assert.equal(new Set(options.map((t) => t.sound)).size, 3, label);
    for (const { word, say, sound } of options) {
      assert.ok(seen.has(word + " " + say), label);
      assert.equal(sound, phonetic(say));
      assert.ok(statSync("public/book/" + wordClip(say) + ".mp3").size > 1000);
    }
    const page = letterStep(id);
    assert.equal(page.match(/data-reading="match"/g)?.length, 1, label);
    assert.equal(page.match(/data-term="/g)?.length, 4, label);
    assert.match(page, /class="lit-answer" hidden/);
    assert.doesNotMatch(page, /undefined/);
  }
  assert.deepEqual([...positions].sort(), [0, 1, 2]);
});

test("Every letter is taught in the first volume, including recorded examples for rare letters", () => {
  const covered = new Set();
  for (const { id } of lessons) {
    const { target, focus, contrast } = readingTask(id);
    for (const c of focus) {
      if (/\p{Mark}/u.test(c)) continue;
      assert.ok(target.word.includes(c), target.word + " " + c);
      if (id < 40) covered.add(c);
    }
    const page = letterStep(id);
    const tray = page.split('class="lit-strip"')[1].split("</div>")[0];
    assert.match(tray, /lit-focus/);
    assert.equal(
      Array.from(
        tray.matchAll(/<bdi lang="fa" dir="rtl">([^<]+)<\/bdi>/gu),
        ([, letter]) => letter,
      ).join(""),
      target.word.replace(/[\p{Mark}\u200c]/gu, ""),
    );
    if (contrast) {
      const item = alphabet.find((w) => w.letter === contrast);
      assert.ok(statSync("public/book/audio/" + item.id + ".mp3").size > 1000);
      assert.ok(page.includes('data-audio="' + item.id + '"'));
      if (id < 40) covered.add(contrast);
    }
  }
  for (const { letter } of alphabet) assert.ok(covered.has(letter), letter);
});

test("Context distinguishes two readings of one spelling and the final lesson returns to the tea contrast", () => {
  assert.equal(readingTask(15).target.sound, "noh");
  const pair = (id, sound) =>
    readingTask(id).options.some((other) => other.sound === sound);
  assert.ok(pair(15, "na"));
  assert.ok(pair(22, "too"));
  assert.ok(pair(67, "beleethaatoon"));
  assert.ok(pair(110, "befarmaayeen"));
  assert.ok(pair(119, "chai"));
  assert.equal(readingTask(22).target.sound, "to");
  assert.equal(readingTask(3).target.sound, "chai");
  assert.equal(readingTask(119).target.sound, "chai-ee");
});
