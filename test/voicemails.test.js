import assert from "node:assert/strict";
import { test } from "node:test";
import { chapters, phrases } from "../src/course.js";
import { voicemails } from "../src/voicemails.js";
import { align } from "../src/readings.js";
import { wordClip } from "../src/word-audio.js";

test("Arash sends a fresh listening message for every chapter, from short offers to stories", () => {
  assert.equal(voicemails.length, chapters.length);
  const counts = voicemails.map(({ lines }, i) => {
    assert.ok(lines.length >= 2 && lines.length <= 5, chapters[i].title);
    assert.match(lines[0][1], /رایان/);
    assert.ok(lines.some(([, fa]) => !phrases.some((p) => p.fa === fa)));
    return lines.reduce((total, [, fa]) => total + fa.split(/\s+/u).length, 0);
  });
  assert.ok(counts.slice(0, 3).every((n) => n >= 10 && n <= 14));
  assert.ok(counts.slice(-4).every((n) => n >= 35 && n <= 45));
  for (let offset = 8; offset < counts.length; offset += 8) {
    const total = (from) =>
      counts.slice(from, from + 8).reduce((a, b) => a + b, 0);
    assert.ok(total(offset) > total(offset - 8));
  }
  assert.match(voicemails.at(-1).lines[0][1], /دو تا چایی/);
});

test("Each listening line can play as a single sentence with aligned sound guides", () => {
  for (const { lines } of voicemails) {
    for (const [en, fa, say] of lines) {
      assert.match(en, /^[A-Z][^؟]*[.?]$/);
      assert.match(fa, /^[^.؟]+[.؟]$/u);
      assert.match(say, /^[A-Za-zÂâ’', -]+[.?]$/u);
      assert.equal(fa.endsWith("؟"), say.endsWith("?"), say);
      const parts = align(fa, say);
      assert.equal(parts.length, fa.split(/\s+/).length, fa);
      for (const [, reading] of parts) assert.ok(wordClip(reading));
    }
  }
});

test("Each message checks gist first, then asks for an audible detail", () => {
  const positions = new Set();
  for (const { lines, gist, options, correct, detail, answer } of voicemails) {
    assert.match(gist, /\?$/);
    assert.match(detail, /\?$/);
    assert.notEqual(gist, detail);
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, 3);
    assert.ok(Number.isInteger(correct) && options[correct]);
    positions.add(correct);
    const sounds = lines.flatMap(([, fa, say]) =>
      align(fa, say).map(([, reading]) => reading),
    );
    assert.ok(
      sounds.some(
        (sound) => sound.length >= 4 && answer.toLowerCase().includes(sound),
      ),
      answer,
    );
  }
  assert.equal(positions.size, 3);
});
