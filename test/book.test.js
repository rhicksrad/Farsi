import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import {
  chapters,
  lessons,
  phrases,
  alphabet,
  normalize,
  vocabulary,
  rate,
} from "../src/course.js";
import { patterns } from "../src/patterns.js";
import { empty, parse } from "../src/store.js";

test("every chapter has art, a pattern quiz, and five complete conversations", () => {
  assert.equal(chapters.length, 24);
  assert.equal(patterns.length, 24);
  chapters.forEach((c, index) => {
    assert.ok(c.title && c.aim && c.fa);
    assert.ok(statSync(`public/book/folio/${index + 1}.webp`).size > 5000);
    assert.equal(c.lessons.length, 5);
    const [name, parts, note, question, choices, readings, correct] =
      patterns[index];
    assert.ok(name && parts.length >= 2 && note && question);
    assert.equal(choices.length, 2);
    assert.ok(choices[correct] && readings[correct]);
  });
  assert.equal(lessons.length, 120);
  lessons.forEach((l, index) => {
    assert.equal(l.id, index);
    assert.ok(l.title && l.note && l.challenge);
    assert.equal(l.lines.length, 4);
    assert.ok(l.lines[1][1].split(/\s+/).length > 1);
    for (const [en, fa, reading] of l.lines) {
      assert.match(en, /[a-z]/i);
      assert.match(fa, /\p{Script=Arabic}/u);
      assert.doesNotMatch(reading, /\p{Script=Arabic}/u);
      assert.ok(reading.trim());
    }
  });
});

test("audio matches the current text, pronunciation and order in the course", () => {
  const words = vocabulary(
    JSON.parse(readFileSync("public/data/curriculum.json")),
  );
  const lines = [...phrases, ...words, ...alphabet];
  const manifest = JSON.parse(readFileSync("scripts/book-readings.json"));
  assert.equal(lines.length, 927);
  lines.forEach(({ id, fa, say }, i) => {
    assert.equal(i, id);
    assert.deepEqual(manifest[id], [fa, say], `Regenerate clip ${id}`);
    const file = readFileSync(`public/book/audio/${id}.mp3`);
    assert.ok(file.length > 1500);
    assert.equal(file.toString("ascii", 0, 3), "ID3");
  });
});

test("Persian keyboard variants, optional vowels and English diacritics", () => {
  assert.equal(normalize("مي‌كنم؟"), normalize("میکنم"));
  assert.equal(normalize("لطفاً."), normalize("لطفا"));
  assert.equal(normalize("Salâm!"), normalize("salam"));
});

test("reviews grow after recall, reset on a miss, and stay bounded", () => {
  let record = rate(null, false, 0);
  assert.equal(record.due, 1);
  for (const gap of [2, 4, 8, 16, 32, 32]) {
    const now = record.due;
    record = rate(record, true, now);
    assert.equal(record.due, now + gap);
  }
  assert.deepEqual(rate(record, false, 90), { step: 0, due: 91 });
});

test("progress round-trips without accepting invalid lesson and audio IDs", () => {
  const valid = {
    ...empty(),
    saved: [0, 926],
    last: 119,
    done: [0, 1],
    drafts: { 119: { step: 2, picks: [1, 0] } },
    notes: { 3: "سلام!" },
    schedule: { 1: { step: 0, due: 18765 } },
  };
  assert.deepEqual(parse(JSON.parse(JSON.stringify(valid))), valid);
  assert.deepEqual(
    parse({ ...valid, saved: [0, 0, -2, 3000, "aa", 926], done: [0, 1, 120] }),
    valid,
  );
  assert.throws(() => parse({}));
});

test("word maps start open on new and existing devices and remember a later opt-out", () => {
  assert.equal(empty().showWordMaps, true);
  const saved = parse({
    maps: false,
    done: [5],
    saved: [],
    notes: { 5: "Review" },
  });
  assert.equal(saved.showWordMaps, true);
  assert.deepEqual(saved.done, [5]);
  assert.equal(saved.notes[5], "Review");
  saved.showWordMaps = false;
  assert.equal(parse(JSON.parse(JSON.stringify(saved))).showWordMaps, false);
});
