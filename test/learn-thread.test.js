import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { threads } from "../src/learn-thread.js";
import { lessons, phrases } from "../src/course.js";
import { align } from "../src/readings.js";
import { wordClip } from "../src/word-audio.js";

test("Every lesson has an attainable goal, a contrast and its own opening question", () => {
  assert.equal(threads.length, lessons.length);
  for (const key of ["skill", "why", "prompt"]) {
    const entries = threads.map((item) => item[key]);
    assert.equal(new Set(entries).size, lessons.length, key);
    for (const text of entries) {
      assert.ok(text.trim());
      assert.doesNotMatch(
        text,
        /\p{Script=Arabic}/u,
        "Use the linked sound guide for Persian text",
      );
    }
  }
  const openingRoles = new Map();
  for (const { id, c, title } of lessons) {
    const { skill, anchor, echo, model } = threads[id];
    assert.match(skill, /^I can .+\.$/);
    assert.equal(phrases[anchor].lesson, id, title);
    assert.equal(phrases[model].lesson, id, title);
    assert.match(phrases[model].fa, /؟/, title);
    assert.match(phrases[model].en, /\?/, title);
    assert.ok(echo < anchor, title);
    if (model % 2 === 0) openingRoles.set(c, (openingRoles.get(c) ?? 0) + 1);
  }
  for (const c of new Set(lessons.map((l) => l.c))) {
    assert.ok(
      openingRoles.get(c) >= 2,
      "Take Arash’s role at least twice in chapter " + (c + 1),
    );
  }
});

test("Every suggested question and comparison supports full-speed and per-word listening", () => {
  const lines = new Set(
    threads.flatMap(({ anchor, echo, model }) => [anchor, echo, model]),
  );
  for (const id of lines) {
    const { fa, say } = phrases[id];
    const words = align(fa, say);
    assert.ok(words.length, id);
    assert.ok(statSync("public/book/audio/" + id + ".mp3").size > 1000, fa);
    for (const [, reading] of words) {
      assert.ok(
        statSync("public/book/" + wordClip(reading) + ".mp3").size > 500,
        reading,
      );
    }
  }
});

test("The early contrast separates linking -e from spoken ‘is’ and the final story returns to the café", () => {
  assert.match(phrases[threads[1].echo].say, /Bedun-e/);
  assert.match(phrases[threads[1].anchor].say, /bâre/);
  assert.equal(threads[2].echo, threads[1].anchor);
  assert.match(phrases[threads[2].anchor].say, /Kenâr-e/);
  assert.match(threads[2].why, /ezâfe/);
  for (const id of [threads.at(-1).anchor, threads.at(-1).echo]) {
    assert.match(phrases[id].say, /do tâ châyi/i);
  }
});
