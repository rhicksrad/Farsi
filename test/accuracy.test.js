import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { phrases, vocabulary } from "../src/course.js";
import { colloquialTea } from "../src/expressions.js";
import { numbers } from "../src/numbers.js";
import { compareWords } from "../src/recall.js";
import { soundGuide } from "../src/readings.js";
import { fa } from "../src/ui.js";

const words = vocabulary(JSON.parse(readFileSync("public/data/curriculum.json")));
const word = (form) => words.find((w) => w.fa === form);

test("number cards and reviews reflect the short vowels and spoken link", () => {
  for (const [n, guide] of [
    [2, "doh"],
    [3, "seh"],
    [22, "beest o doh"],
    [30, "see"],
    [32, "see yo doh"],
    [33, "see yo seh"],
    [93, "navad o seh"],
  ]) {
    const w = numbers[n];
    assert.equal(soundGuide(w), guide);
    const labels = [...fa(w.fa, w.say).matchAll(/<rt [^>]*>([^<]+)<\/rt>/g)];
    assert.equal(labels.map((m) => m[1]).join(" "), guide);
  }
  assert.equal(soundGuide(word("نه")), "na");
  assert.equal(soundGuide(numbers[9]), "noh");
  for (const input of ["سی yo دو", "si-yo doh", "see و doh", "سی و دو"]) {
    assert.ok(compareWords(numbers[32], input).exact, input);
    assert.ok(!compareWords(numbers[33], input).exact, input);
  }
});

test("the cake-shop reading of fifteen works in number review, distinct from fifty", () => {
  for (const input of ["پونزده", "punzdah", "poonzdah", "pânzdah"]) {
    assert.ok(compareWords(numbers[15], input).exact, input);
    assert.ok(!compareWords(numbers[50], input).exact, input);
  }
  assert.ok(compareWords(phrases[113], "goftin پانزده؟").exact);
  assert.ok(compareWords(numbers[34], "see-yo chaar").exact);
});

test("both ways to order tea work across scripts while isolated endings matter", () => {
  const order = "سلام doh تا \u2066chai-ee\u2069 لطفاً";
  assert.ok(compareWords(phrases[1], order).exact);
  assert.ok(compareWords(phrases[1], "salaam دو taa چای lotfan").exact);
  assert.ok(!compareWords(colloquialTea, "chai").exact);
  assert.ok(!compareWords(word("چای"), "chai-ee").exact);
  assert.deepEqual(compareWords(phrases[1], "سلام doh تا لطفا").matched, [0, 1, 2, 4]);
});

test("standalone flashcard cues distinguish meanings and short initial vowels", () => {
  assert.match(word("حق").en, /entitlement/);
  assert.match(word("آزاد").en, /liberty/);
  assert.match(word("آیا").en, /question/);
  assert.equal(word("اهمیت").id, 647);
  assert.equal(word("اهمیت").say, "ahammiyyat");
});

test("every printed reading, sound guide and Persian line passes its own review", () => {
  const manifest = JSON.parse(readFileSync("scripts/book-readings.json"));
  for (const [id, [fa, say]] of Object.entries(manifest)) {
    const row = { fa, say, id: Number(id) };
    for (const input of [fa, say, soundGuide(row)])
      assert.ok(compareWords(row, input).exact, id + " · " + input);
  }
});
