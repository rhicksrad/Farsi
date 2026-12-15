import test from "node:test";
import assert from "node:assert/strict";
import { empty, parse } from "../src/store.js";

test("resume the second exchange without changing Build or dropping earlier backups", () => {
  const notes = { 2: "old text" };
  const data = {
    ...empty(),
    notes,
    drafts: {
      0: { step: 3, picks: [1, 0], reply: 1 },
      1: { step: 3, picks: [], reply: 100 },
      2: { step: 2, picks: [3, 1] },
    },
  };
  const saved = parse(data);
  assert.deepEqual(saved.notes, notes);
  assert.deepEqual(saved.drafts[0], data.drafts[0]);
  assert.deepEqual(saved.drafts[1], { step: 3, picks: [] });
  assert.deepEqual(saved.drafts[2], data.drafts[2]);
});

test("a word tap during a response pause cancels the rest of the speaking exercise", async (t) => {
  const played = [];
  let player;
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), {
    querySelector: () => null,
    querySelectorAll: () => [],
  });
  globalThis.Audio = class {
    duration = 1;
    constructor() {
      player = this;
    }
    pause() {}
    removeAttribute() {
      this.src = "";
    }
    async play() {
      played.push(this.src);
    }
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.Audio;
  });
  const { speak, silence } = await import("../src/media.js");
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const start = [],
    pauses = [];
  let completed = 0;
  const practise = () =>
    speak([0, "terms/sal~am", 1], false, true, () => completed++, {
      start(i) {
        start.push(i);
      },
      pause(i, duration) {
        if (!i) return 0;
        pauses.push([i, duration]);
        return 1500;
      },
    });
  practise();
  player.onended();
  player.onended();
  t.mock.timers.tick(1400);
  assert.deepEqual(start, [0, 1]);
  assert.deepEqual(pauses, [[1, 1]]);
  speak("terms/sa", false, true);
  player.onended();
  t.mock.timers.tick(2000);
  assert.deepEqual(played, [
    "./book/audio/0.mp3",
    "./book/terms/sal~am.mp3",
    "./book/terms/sa.mp3",
  ]);
  assert.equal(completed, 0);
  practise();
  player.onended();
  player.onended();
  t.mock.timers.tick(1500);
  assert.equal(played.at(-1), "./book/audio/1.mp3");
  assert.equal(completed, 0);
  player.onended();
  assert.equal(completed, 1);
  silence();
});
