import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { chapters, phrases } from "../src/course.js";
import { missions } from "../src/mission-data.js";

test("every chapter has an outcome, a new solo task and a two-person task", () => {
  assert.equal(missions.length, 24);
  assert.equal(missions.length, chapters.length);
  for (const field of ["goal", "situation", "question", "together"]) {
    const texts = missions.map((mission) => mission[field]);
    assert.equal(new Set(texts).size, missions.length, field);
    assert.ok(
      texts.every((value) => typeof value === "string" && value.trim()),
    );
  }
  for (const mission of missions) {
    const { goal, criteria, together } = mission;
    assert.match(goal, /^I can [a-z]/);
    assert.equal(criteria.length, 3, goal);
    assert.equal(new Set(criteria).size, 3, goal);
    for (const criterion of criteria) assert.match(criterion, /^I [a-z]/);
    assert.match(together, /\bHossein\b/);
    // The player supplies the Persian transcript and its pronunciation guide.
    assert.doesNotMatch(JSON.stringify(mission), /\p{Script=Arabic}/u);
  }
});

test("fresh exchanges alternate recorded voices and stay within the course so far", () => {
  for (const [chapter, { listening }] of missions.entries()) {
    assert.ok([2, 3].includes(listening.length));
    assert.equal(new Set(listening).size, listening.length);
    const clips = listening.map((id, turn) => {
      const phrase = phrases[id];
      assert.equal(phrase?.id, id);
      assert.ok(id < (chapter + 1) * 20, "future clip " + id);
      assert.ok(statSync("public/book/audio/" + id + ".mp3").size > 1000);
      if (turn) assert.notEqual(id % 2, listening[turn - 1] % 2);
      return phrase;
    });
    assert.ok(
      clips.some(({ id }) => id >= chapter * 20),
      "no clip from chapter " + (chapter + 1),
    );
    assert.ok(
      new Set(clips.map(({ lesson }) => lesson)).size > 1,
      "replayed a single lesson",
    );
  }
});

test("all listening clues occur in the audio script and every choice can be right", () => {
  const positions = new Set();
  for (const {
    listening,
    question,
    answers,
    correct,
    explanation,
  } of missions) {
    assert.ok(question.endsWith("?"), question);
    assert.equal(answers.length, 3, question);
    assert.equal(new Set(answers).size, 3, question);
    assert.ok(
      answers.every((answer) => answer.trim()),
      question,
    );
    assert.ok(
      Number.isInteger(correct) && correct >= 0 && correct < answers.length,
      question,
    );
    positions.add(correct);
    const scripts = listening.map((id) => phrases[id].say.toLowerCase());
    const clues = [...explanation.matchAll(/“([^”]+)”/gu)];
    assert.ok(clues.length, explanation);
    for (const [, clue] of clues) {
      assert.ok(
        scripts.some((s) => s.includes(clue.toLowerCase())),
        clue + " in " + scripts.join(" / "),
      );
    }
  }
  assert.equal(positions.size, 3);
});
