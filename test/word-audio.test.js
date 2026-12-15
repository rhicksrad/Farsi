import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { phrases } from "../src/course.js";
import { align } from "../src/readings.js";
import { wordClip } from "../src/word-audio.js";
import {
  connections,
  englishWords,
  explanation,
  linkedLine,
  teaching,
  tokens,
  wordToggle,
} from "../src/word-map.js";

const readings = (html) =>
  Array.from(html.matchAll(/data-term="([^"]+)"/g), (match) => match[1]);

test("all textbook word buttons use the recorded reading, including ezafe and short vowels", () => {
  const rows = JSON.parse(readFileSync("scripts/book-readings.json"));
  const clips = new Set();
  for (const [fa, say] of Object.values(rows)) {
    const expected = align(fa, say).map(([, sound]) => sound);
    const html = tokens({ fa, say }, (i) => `data-word-index="${i}"`);
    assert.deepEqual(readings(html), expected, fa);
    for (const sound of expected) clips.add(wordClip(sound));
  }
  for (const clip of clips)
    assert.ok(statSync(`public/book/${clip}.mp3`).size > 0, clip);
  assert.equal(wordClip("châyi"), "terms/ch~ayi");
  assert.notEqual(wordClip("châyi"), wordClip("chây"));
  assert.notEqual(wordClip("ki"), wordClip("key"));
  assert.equal(wordClip("ba’d"), wordClip("ba'd"));
  assert.throws(() => wordClip("../../audio/1"), /Invalid reading/);
});

test("word targets stay on the whole tile and breakdown, never on a map toggle", async () => {
  for (const w of phrases) {
    const sounds = align(w.fa, w.say).map(([, sound]) => sound);
    const map = await explanation(w.id);
    assert.deepEqual(readings(linkedLine(w)), sounds);
    assert.deepEqual(readings(tokens(w, () => "", 0, map.glosses)), sounds);
    assert.deepEqual(readings(wordToggle(w)), []);
    for (const [i, sound] of sounds.entries()) {
      const [target, ...examples] = readings(teaching(w, i, map, true));
      assert.equal(target, sound, w.fa);
      for (const reading of examples)
        assert.ok(statSync(`public/book/${wordClip(reading)}.mp3`).size > 0);
    }
  }
});

test("English taps carry just the single Persian equivalent, leaving implicit and shared meanings silent", () => {
  for (const w of phrases) {
    const aligned = align(w.fa, w.say);
    const expected = connections(w.id).map((group) =>
      group.length === 1 ? aligned[group[0]][1] : undefined,
    );
    const actual = Array.from(
      englishWords(w).matchAll(/<button [^>]*>/g),
      ([button]) => readings(button)[0],
    );
    assert.deepEqual(actual, expected, w.en);
  }
});
