import test from "node:test";
import assert from "node:assert/strict";
import { empty, mergeEdits } from "../src/store.js";
import { newDay } from "../src/routine.js";
import { matchesQuery, contextLink } from "../src/lookup.js";
import { lessons, alphabet } from "../src/course.js";
import { numbers } from "../src/numbers.js";
import { colloquialTea } from "../src/expressions.js";
import { exchanges, replies } from "../src/spoken.js";
import { readdirSync, statSync } from "node:fs";

test("search and saved review use the same phonetic and numeric matches", () => {
  for (const q of ["32", "۳۲", "٣٢", "thirty-two", "see yo doh"]) {
    const ids = numbers.filter(matchesQuery(q)).map((w) => w.n);
    assert.deepEqual(ids, [32], q);
  }
  assert.ok(matchesQuery("chai-ee")(colloquialTea));
  assert.ok(matchesQuery(lessons[0].chapter.fa)(lessons[0]));
  assert.equal(matchesQuery("forty")(numbers[4]), false);
});

test("open in context returns to the exact activity", () => {
  assert.equal(contextLink(replies[119]), "#lesson/120/speak");
  assert.equal(contextLink(exchanges[23].lines[2]), "#tea/24");
  assert.equal(contextLink(colloquialTea), "#lesson/1");
  assert.equal(contextLink(numbers[100]), "#numbers/100");
  assert.equal(contextLink(alphabet[31]), "#guide/31");
});

test("stale tabs keep distinct notes, completed work, bookmarks and removals", () => {
  const base = empty();
  base.saved = [4, 5];
  base.daily = newDay(base, 1, 21200);
  base.focus[5] = 1;
  const local = structuredClone(base);
  const latest = structuredClone(base);
  local.done.push(1);
  latest.done.push(2);
  local.tea.push(1);
  latest.tea.push(4);
  local.saved = [4, 6];
  latest.saved = [5, 7];
  local.notes[1] = "one";
  latest.notes[2] = "two";
  local.daily.marks.push(true);
  latest.daily.marks.push(false, true);
  latest.night = true;
  local.slow = true;
  delete latest.focus[5];
  local.focus[6] = 2;
  const m = mergeEdits(base, local, latest);
  assert.deepEqual(m.done, [2, 1]);
  assert.deepEqual(m.tea, [4, 1]);
  assert.deepEqual(m.saved, [7, 6]);
  assert.deepEqual(m.notes, { 1: "one", 2: "two" });
  assert.deepEqual(m.focus, { 6: 2 });
  assert.deepEqual(m.daily, latest.daily);
  assert.ok(m.slow && m.night);
});

test("small image variants cover all chapters and scenes and reduce transfer", () => {
  const root = "public/book/";
  const names = ["arash.webp", "tape.webp", "isfahan.webp", "gol-o-morgh.webp"];
  for (const folder of ["scenes", "folio"]) {
    for (const name of readdirSync(root + folder))
      if (name.endsWith(".webp")) names.push(folder + "/" + name);
  }
  assert.equal(names.length, 40);
  for (const file of names)
    assert.ok(
      statSync(root + "compact/" + file).size < statSync(root + file).size,
      file,
    );
});
