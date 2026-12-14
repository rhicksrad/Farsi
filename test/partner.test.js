import { test } from "node:test";
import { readFileSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { lessons, phrases } from "../src/course.js";
import { teaCards, teaToday } from "../src/tea-cards.js";
import { exchanges, newLines, replies } from "../src/spoken.js";
import {
  earTask,
  nextEar,
  newDay,
  rememberTurn,
  restoreDay,
} from "../src/routine.js";
import { compareWords } from "../src/recall.js";
import { empty, parse } from "../src/store.js";
import { soundGuide } from "../src/readings.js";
import { numbers } from "../src/numbers.js";
import { isNima } from "../src/pronunciation.js";

test("every speaking task and exchange has a word-aligned, playable reply", () => {
  assert.equal(replies.length, lessons.length);
  assert.equal(exchanges.length, 24);
  assert.equal(new Set(teaCards.map((c) => c[0])).size, 24);
  assert.ok(exchanges.every((e) => e.lines.length === 3));
  const manifest = JSON.parse(readFileSync("scripts/book-readings.json"));
  assert.equal(newLines.length, 192);
  for (const [i, w] of newLines.entries()) {
    assert.equal(w.id, i + 1366);
    if (i < 120) {
      assert.equal(w.lesson, i);
      assert.ok(w.tip && lessons[i].challenge);
    } else assert.equal(w.tea, Math.floor((i - 120) / 3));
    assert.ok(!isNima(w.id));
    assert.deepEqual(manifest[w.id], [w.fa, w.say]);
    assert.ok(statSync("public/book/audio/" + w.id + ".mp3").size > 2200);
    for (const t of [w.say, w.fa, soundGuide(w)])
      assert.equal(compareWords(w, t).exact, true, w.say);
  }
});
test("both books change cards at Vancouver midnight, including month boundaries", () => {
  assert.equal(teaToday(new Date("2026-12-14T05:00Z")), 23);
  assert.equal(teaToday(new Date("2026-12-14T09:00Z")), 0);
  const start = Date.UTC(2026, 11, 14, 20);
  for (let i = 0; i < 58; i++)
    assert.equal(teaToday(new Date(start + 86400000 * i)), i % 24);
});
test("a learner may switch scripts and can see a missing word in the middle", () => {
  const w = replies[0];
  assert.ok(compareWords(w, "do تا chai-ee با shekAR lotfan").exact);
  assert.ok(compareWords(phrases[1], "salam do ta chay lotfan").exact);
  assert.deepEqual(
    compareWords(w, "دو تا چایی شکر لطفاً").matched,
    [0, 1, 2, 4, 5],
  );
  assert.ok(!compareWords(w, "چایی دو تا").exact);
  assert.ok(compareWords(w, "     ").empty);
  assert.ok(compareWords(numbers[3], "seh").exact);
  assert.ok(compareWords(numbers[32], "si-yo do").exact);
});
test("number listening eventually covers 0–100 with three distinct choices", () => {
  const ids = [];
  for (let i = 0; i < 101; i++) {
    const a = earTask(i);
    ids.push(a.id);
    assert.equal(new Set(a.options).size, 3);
    assert.ok(
      a.options.every((n) => numbers[n - 1265]) && a.options.includes(a.id),
    );
    assert.notEqual(a.id, nextEar(a, () => i / 101).id);
  }
  assert.equal(new Set(ids).size, 101);
});
test("a daily round prioritizes missed phrases and survives backup without leaking attempts", () => {
  const s = empty();
  s.focus = { 19: 2, 11: 3 };
  s.saved = [555, 1557];
  s.done = [1, 2];
  s.tea = [0, 23];
  s.daily = newDay(s, 12, 20000);
  assert.equal(s.daily.steps[1].id, 11);
  assert.equal(s.daily.steps[3].id, 19);
  assert.equal(s.daily.steps[4].id, 1366 + 12);
  s.daily.marks.push(false);
  const dirty = structuredClone(s);
  dirty.daily.entered = "private answer";
  dirty.daily.steps[0].take = "blob:temp";
  dirty.tea.push(-1, 24);
  assert.deepEqual(parse(dirty), s);
  assert.equal(restoreDay({ ...s.daily, steps: [{ kind: "ear" }] }), null);
  const out = structuredClone(s.daily);
  out.steps[0].options[0] = 1559;
  assert.equal(restoreDay(out), null);
  rememberTurn(s, 11, true, 20000);
  assert.ok(!s.focus[11]);
  assert.equal(s.schedule[11].due, 20002);
  rememberTurn(s, 11, true, 20000);
  assert.equal(s.schedule[11].due, 20002);
  rememberTurn(s, 11, false, 20000);
  assert.equal(s.schedule[11].due, 20000);
  assert.deepEqual(s.done, [1, 2]);
});
test("all lessons generate valid rounds with and without history", () => {
  for (let i = 0; i < 120; i++) {
    const state = empty();
    if (i % 2) {
      state.saved = [1366 + i];
      state.done = [i];
      state.schedule[1486] = { step: 2, due: 12 };
    }
    const day = newDay(state, i, 20750 + i);
    assert.deepEqual(restoreDay(day), day);
    assert.notEqual(day.steps[1].id, day.steps[4].id);
  }
});
