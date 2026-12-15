import { georgeReading, isNima } from "../src/pronunciation.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { phrases, lessons } from "../src/course.js";
import { expressions, coachLines, asides } from "../src/expressions.js";
import { tracks, tapeLines } from "../src/tracks.js";
import { empty, parse } from "../src/store.js";
import { endpaper, scene, sceneProperties } from "../src/illumination.js";

test("six tapes and a separate register pair for every lesson", () => {
  assert.equal(expressions.length, lessons.length);
  assert.equal(tracks.length, 6);
  for (const track of tracks) {
    assert.ok(lessons[track.lesson - 1]);
    assert.equal(track.lines.length, 8);
    assert.equal(track.notes.length, 4);
    assert.ok(track.tryIt);
  }
  for (const e of expressions) {
    assert.ok(e.note && lessons[e.lesson]);
    assert.notEqual(e.casual.fa, e.polite.fa);
  }
  const clips = [...tapeLines, ...coachLines];
  const manifest = JSON.parse(readFileSync("scripts/book-readings.json"));
  assert.equal(clips.length, 338);
  clips.forEach(({ id, fa, say, en }, i) => {
    assert.equal(id, 927 + i);
    assert.match(fa, /\p{Script=Arabic}/u);
    assert.ok(en && say);
    assert.deepEqual(manifest[id], [fa, say]);
    assert.ok(statSync("public/book/audio/" + id + ".mp3").size > 1500);
  });
  for (const cue of [0, 1, 2, 3, 4, 5, "end"])
    assert.ok(statSync("public/book/foley/" + cue + ".mp3").size > 2000);
});

test("Read plays each register in the displayed order and shares the chapter exchange with home", async (t) => {
  globalThis.window = new EventTarget();
  globalThis.__KETAB_CLOUD__ = false;
  t.after(() => {
    delete globalThis.window;
    delete globalThis.__KETAB_CLOUD__;
  });
  const { lessonCoach, duoPreview } = await import("../src/arash.js");
  const pairs = (html) =>
    Array.from(
      html.matchAll(/data-action="aside\/(\d+)" data-next="(\d+)"/g),
      ([, a, b]) => [+a, +b],
    );
  for (const lesson of lessons) {
    const { id, c } = lesson;
    const { casual, polite } = expressions[id];
    const order = [casual.id, polite.id];
    if (register(id).careful) order.reverse();
    const exchange = [asides[2 * c].id, asides[2 * c + 1].id];
    const read = lessonCoach(id);
    assert.match(read, /<details class="arash-tip" open>/);
    assert.deepEqual(pairs(read), [order, exchange]);
    assert.deepEqual(pairs(duoPreview(lesson)), [exchange]);
    assert.deepEqual(
      Array.from(read.matchAll(/data-audio="(\d+)"/g), ([, n]) => +n),
      [...order, ...exchange],
    );
    assert.match(read, /data-term=/);
  }
});

test("George voices Nima’s Persian lines only", () => {
  const manifest = JSON.parse(readFileSync("scripts/george.json"));
  const mine = [...phrases, ...tapeLines, ...coachLines].filter((w) =>
    isNima(w.id),
  );
  assert.equal(mine.length, 144);
  for (const w of mine) {
    assert.equal(manifest[w.id], georgeReading(w.say));
    assert.ok(statSync("public/book/george/" + w.id + ".mp3").size > 1000);
  }
});

test("earlier backups still import and new progress survives a round trip", () => {
  const previous = { done: [3], saved: [925], last: 3, notes: { 3: "آب" } };
  assert.deepEqual(parse(previous), { ...empty(), ...previous });
  const current = {
    ...empty(),
    street: 72,
    focus: { 1000: 2 },
    saved: [928, 1215],
    heard: [3, 4],
    tape: 5,
  };
  assert.deepEqual(parse(JSON.parse(JSON.stringify(current))), current);
  assert.deepEqual(
    parse({ ...current, focus: { 1558: 1, 0: "bad" } }).focus,
    {},
  );
});

import { align, phonetic, soundGuide, fixed } from "../src/readings.js";
import { patterns } from "../src/patterns.js";
import { register, suggestion } from "../src/register.js";
import { chapters } from "../src/course.js";
import { fa, annotated } from "../src/ui.js";

test("every Persian textbook word has an aligned reading", () => {
  const manifest = Object.values(
    JSON.parse(readFileSync("scripts/book-readings.json")),
  );
  assert.equal(manifest.length, 1558);
  const check = ([script, say]) => {
    const words = script.trim().split(/\s+/);
    assert.deepEqual(
      align(script, say).map((x) => x[0]),
      words,
    );
    const html = fa(script, say);
    assert.equal(html.match(/<rt /g)?.length, words.length, script);
    assert.doesNotMatch(html, /<rt[^>]*><\/rt>/);
  };
  manifest.forEach(check);
  Object.entries(fixed).forEach(check);
  for (const c of [...chapters, ...tracks]) check([c.fa]);
  for (const [, chunks, , , options, readings] of patterns) {
    chunks.forEach(check);
    options.forEach((s, i) => check([s, readings[i]]));
  }
  for (const l of lessons) {
    for (const line of [l.note, l.challenge]) {
      assert.doesNotMatch(annotated(line), /<bdi [^>]*>[^<]/);
    }
  }
  assert.equal(phonetic("chây"), "chai");
  assert.equal(phonetic("châyi"), "chai-ee");
  assert.equal(soundGuide(phrases[1]), "salaam do taa chai-ee lotfan");
  assert.equal(phonetic("Râyân"), "raayaan");
  assert.match(georgeReading("Châyi"), /jˈiː/);
});

test("each register pair has guidance, and Nima goes first on risky lines", () => {
  assert.equal(asides.length, 48);
  asides.forEach((w, i) => assert.equal(isNima(w.id), !!(i % 2)));
  for (const e of expressions) {
    const note = register(e.lesson);
    assert.ok(note.label && note.advice);
    assert.equal(isNima(e.polite.id), true);
    assert.equal(isNima(e.casual.id), false);
    if (note.careful) assert.equal(suggestion(e), e.polite);
  }
  assert.ok(register(118).careful);
  assert.equal(suggestion(expressions[0]), expressions[0].casual);
});

test("120 distinct endpapers and paintings across twelve sheets", () => {
  assert.equal(lessons.length, 120);
  const ids = lessons.map(({ id }) => id);
  assert.equal(new Set(ids.map(endpaper)).size, 120);
  assert.equal(new Set(ids.map((id) => scene(id))).size, 120);
  const sheets = new Set();
  for (const id of ids) {
    const properties = sceneProperties(id, "/illumination/");
    const name = String(Math.floor(id / 10) + 1).padStart(2, "0");
    assert.equal(properties["--art"], "url('/illumination/" + name + ".webp')");
    sheets.add(name);
    for (const key of ["--x", "--y"]) {
      const position = parseFloat(properties[key]);
      assert.ok(position >= 0 && position <= 100);
    }
  }
  assert.equal(sheets.size, 12);
  for (const name of sheets) {
    const data = readFileSync("public/book/scenes/" + name + ".webp");
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
    assert.ok(data.length > 100000);
  }
});
