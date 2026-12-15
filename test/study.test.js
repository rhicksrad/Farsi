import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { chapters, phrases } from "../src/course.js";
import { align } from "../src/readings.js";
import { wordClip } from "../src/word-audio.js";
import { explanation } from "../src/word-map.js";
import { bridges } from "../src/grammar-path.js";
import { patterns } from "../src/patterns.js";
import { voicemails } from "../src/voicemails.js";
import {
  termAt,
  indexCards,
  selectCards,
  keepWord,
  dueWords,
} from "../src/study-cards.js";
import { empty, parse, state, save, mergeEdits, today } from "../src/store.js";

const glosses = await Promise.all(
  phrases.map(async ({ id }) => (await explanation(id)).glosses),
);
const all = indexCards(glosses);

test("Every word in the 24 grammar diagrams has a recording", () => {
  for (const [, chunks] of patterns)
    for (const [fa, say] of chunks) audible(fa, say);
});

function expectClip(file) {
  const path = "public/book/" + file + ".mp3";
  assert.ok(statSync(path).size > 500, path);
}
function audible(fa, say) {
  const script = align(fa, say);
  assert.equal(script.length, fa.split(/\s+/).length);
  for (const [, reading] of script) expectClip(wordClip(reading));
}

test("Every speech and print comparison belongs to its chapter and points back to an earlier pattern", () => {
  assert.equal(bridges.length, chapters.length);
  for (const [
    c,
    [back, why, id, i, fa, say, meaning, tip],
  ] of bridges.entries()) {
    if (c === 0) assert.equal(back, null);
    else
      assert.ok(
        Number.isInteger(back) && back > 0 && back <= c,
        "Chapter " + (c + 1),
      );
    const word = termAt(id, i);
    assert.equal(Math.floor(word.lesson / 5), c);
    assert.ok(why.trim() && meaning.trim() && tip.trim());
    assert.notEqual(word.say, say);
    expectClip("audio/" + id);
    audible(word.fa, word.say);
    audible(fa, say);
  }
});

test("Each voicemail line and all its individual word readings have a recording", () => {
  const ids = new Set();
  for (const [chapter, { lines }] of voicemails.entries()) {
    for (const [i, [, fa, say]] of lines.entries()) {
      const id = 3000 + chapter * 10 + i;
      assert.ok(!ids.has(id));
      ids.add(id);
      expectClip("audio/" + id);
      audible(fa, say);
    }
  }
});

test("Word bank keys round-trip to a single aligned word and its contextual gloss", () => {
  assert.equal(all.length, glosses.flat().length);
  assert.equal(new Set(all.map((w) => w.key)).size, all.length);
  for (const { key, id, index, lesson, fa, say, meaning } of all) {
    assert.equal(id, Math.floor(key / 100));
    assert.equal(index, key % 100);
    assert.deepEqual(termAt(id, index), { key, id, index, lesson, fa, say });
    assert.equal(meaning, glosses[id][index]);
    assert.ok(meaning.trim());
    assert.doesNotMatch(fa, /[،.!؟«»:؛…]/u);
    expectClip(wordClip(say));
  }
  const savedCards = Object.fromEntries(
    all.map(({ key }) => [key, { step: 1, due: 7 }]),
  );
  assert.deepEqual(
    parse({ ...empty(), wordReview: savedCards }).wordReview,
    savedCards,
  );
  assert.equal(termAt(0, 0).key, 0);
  assert.equal(termAt(phrases.length, 0), null);
  assert.equal(termAt(0, glosses[0].length), null);
  const broken = glosses.slice();
  broken[0] = broken[0].slice(1);
  assert.throws(() => indexCards(broken), /gloss/i);
});

const firstTea = termAt(1, 3).key,
  lastTea = termAt(479, 7).key;
const cards = (filter, options = {}) =>
  selectCards(all, {
    filter,
    c: 0,
    done: new Set(),
    review: {},
    day: 40,
    ...options,
  });
const keys = (groups) => groups.map((group) => group.map((w) => w.key));

test("Search in Persian, either sound notation or English keeps the right examples and chapter", () => {
  for (const query of ["چایی", "چايي", "châyi", "CHAI-EE"]) {
    assert.deepEqual(keys(cards("all", { query })), [[firstTea, lastTea]]);
    assert.deepEqual(keys(cards("chapter", { query })), [[firstTea]]);
    assert.deepEqual(keys(cards("chapter", { c: 23, query })), [[lastTea]]);
  }
  assert.ok(
    cards("all", { query: "tea" })
      .flat()
      .some((w) => w.key === firstTea),
  );
  assert.deepEqual(cards("learned"), []);
  const results = cards("learned", {
    done: new Set([119]),
    query: "tea",
  }).flat();
  assert.ok(results.some((w) => w.key === lastTea));
  assert.ok(results.every((w) => w.lesson === 119));
  assert.deepEqual(cards("all", { query: "zzzzzzzz" }), []);
});

test("Filters preserve parallel review cards for one spelling and order them by due day", () => {
  const review = {
    [firstTea]: { step: 2, due: 42 },
    [lastTea]: { step: 0, due: 39 },
    0: { step: 1, due: 40 },
  };
  assert.deepEqual(keys(cards("kept", { review })), [
    [lastTea],
    [0],
    [firstTea],
  ]);
  assert.deepEqual(keys(cards("due", { review })), [[lastTea], [0]]);
  assert.deepEqual(keys(cards("due", { review, day: 42, query: "châyi" })), [
    [lastTea],
    [firstTea],
  ]);
  assert.deepEqual(cards("due", { review, day: 38 }), []);
});

test("A new word is due now, success expands intervals and one lapse schedules tomorrow", (t) => {
  // Keep all mutations in this test's own memory-backed browser store.
  const descriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );
  const prior = structuredClone(state);
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
    },
  });
  t.after(() => {
    Object.assign(state, prior);
    if (descriptor)
      Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  });
  Object.assign(state, empty());
  assert.equal(save({ replace: true }), true);
  const day = today();
  keepWord(firstTea);
  assert.deepEqual(state.wordReview[firstTea], { step: 0, due: day });
  assert.equal(dueWords(day), 1);
  keepWord(lastTea);
  for (const gap of [2, 4, 8, 16, 32, 32]) {
    keepWord(firstTea, true);
    assert.equal(state.wordReview[firstTea].due, day + gap);
    assert.equal(dueWords(day + gap - 1), 1);
    assert.equal(dueWords(day + gap), 2);
  }
  keepWord(firstTea, false);
  assert.deepEqual(state.wordReview[firstTea], { step: 0, due: day + 1 });
  keepWord(lastTea);
  assert.equal(dueWords(day), 0);
  state.independent.push(0);
  state.checks[0] = { score: 4, tasks: 7 };
  assert.ok(save());
  assert.deepEqual(parse(JSON.parse(data.get("ketab-v1"))), state);
  assert.deepEqual(state.done, []);
  assert.deepEqual(state.schedule, {});
});

test("Older backups open with empty study records. New backups discard invalid scores and dates", () => {
  const previous = { done: [2], saved: [4] };
  assert.deepEqual(parse(previous), { ...empty(), ...previous });
  const card = { due: 6, step: 1 };
  const outcome = { score: 4, tasks: 7 };
  const restored = parse({
    ...previous,
    independent: [-1, 0, 0, 119, 120, null, "1"],
    wordReview: {
      0: card,
      "01": card,
      48000: card,
      47999: card, // existing sentence, missing word
      [lastTea]: card,
      100: { due: -1, step: 1 },
      101: { due: 5, step: 6 },
      102: { due: 1.5, step: 0 },
    },
    checks: {
      23: outcome,
      24: outcome,
      3: { score: 5, tasks: 0 },
      5: { score: 1, tasks: 8 },
      6: { score: 1, tasks: 1.5 },
    },
  });
  assert.deepEqual(restored.independent, [0, 119]);
  assert.deepEqual(restored.wordReview, { 0: card, [lastTea]: card });
  assert.deepEqual(restored.checks, { 23: outcome });
  assert.deepEqual(restored.done, [2]);
});

test("Parallel tabs can remove a card and update separate chapter checks without losing race progress", () => {
  const base = empty();
  base.wordReview[firstTea] = { step: 1, due: 11 };
  base.checks[0] = { score: 2, tasks: 3 };
  base.independent = [0];
  const local = structuredClone(base),
    other = structuredClone(base);
  delete local.wordReview[firstTea];
  local.checks[0] = { score: 3, tasks: 7 };
  local.independent.push(2);
  other.wordReview[lastTea] = { step: 2, due: 16 };
  other.checks[23] = { score: 4, tasks: 5 };
  other.independent.push(119);
  other.done.push(4);
  const merged = mergeEdits(base, local, other);
  assert.deepEqual(merged.wordReview, { [lastTea]: { step: 2, due: 16 } });
  assert.deepEqual(merged.checks, { 0: local.checks[0], 23: other.checks[23] });
  assert.deepEqual(new Set(merged.independent), new Set([0, 2, 119]));
  assert.deepEqual(merged.done, [4]);
  assert.ok(other.wordReview[firstTea]);
});
