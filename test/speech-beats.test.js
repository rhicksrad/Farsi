import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { phrases } from "../src/course.js";
import { align, phonetic } from "../src/readings.js";
import { beats, cue, syllables } from "../src/speech-beats.js";
import { wordClip } from "../src/word-audio.js";

test("the café reply starts with the same five words as Build, split for speaking", () => {
  const line = phrases[1];
  const words = align(line.fa, line.say).map(([, raw]) => raw);
  assert.deepEqual(words.map(syllables), [
    ["sa", "lâm"],
    ["do"],
    ["tâ"],
    ["chây", "i"],
    ["lot", "fan"],
  ]);
  assert.deepEqual(words.map(beats), [
    ["sa", "laam"],
    ["do"],
    ["taa"],
    ["chai", "ee"],
    ["lot", "fan"],
  ]);
  assert.deepEqual(beats("chây"), ["chai"]);
  assert.match(cue("châyi"), /ee in “tea”/);
  assert.match(cue("chây"), /one beat/);
});

test("Persian consonant pairs, glides, and doubled consonants stay audible", () => {
  const cases = {
    kheyli: ["khay", "lee"],
    mikhâyin: ["mee", "khaa", "yeen"],
    miâyin: ["mee", "aa", "yeen"],
    avvalin: ["av", "va", "leen"],
    "sâ’at": ["saa", "’at"],
    "ghermez-hâ": ["gher", "mez", "haa"],
    ghermezhâ: ["gher", "mez", "haa"],
    panjere: ["pan", "je", "re"],
    nowruz: ["now", "rooz"],
    khoshhâlam: ["khosh", "haa", "lam"],
    porozhe: ["po", "ro", "zhe"],
    pakhsh: ["pakhsh"],
    daghighe: ["da", "ghee", "ghe"],
  };
  for (const [input, expected] of Object.entries(cases))
    assert.deepEqual(beats(input), expected, input);
  assert.equal(cue("sâ'at"), cue("sâ’at"));
  assert.equal(cue("Salâm"), cue("salâm"));
});

test("suffixes and linking vowels join their neighbours in speech", () => {
  assert.deepEqual(beats("ketâb-e"), ["ke", "taa", "be"]);
  assert.deepEqual(beats("shab-e"), ["sha", "be"]);
  assert.deepEqual(beats("samt-e"), ["sam", "te"]);
  assert.deepEqual(beats("panjere-st"), ["pan", "je", "rest"]);
  assert.deepEqual(beats("tâze-vârdam"), ["taa", "ze", "vaar", "dam"]);
  assert.deepEqual(beats("ghâshogh-hâ-ye"), ["ghaa", "shogh", "haa", "ye"]);
  assert.deepEqual(beats("râyânam"), ["raa", "yaa", "nam"]);
  assert.deepEqual(beats("barâ-ye"), beats("barâye"));
});

test("each beat of every dialogue word has a matching isolated recording", () => {
  const clips = new Set();
  for (const { fa, say } of phrases)
    for (const [, raw] of align(fa, say))
      for (const beat of syllables(raw)) clips.add(wordClip(beat));
  for (const clip of clips)
    assert.ok(statSync(`public/book/${clip}.mp3`).size > 0, clip);
});

test("every speaking prompt and reply has pronounceable beats and an English cue", () => {
  assert.equal(phrases.length, 480);
  const rows = JSON.parse(readFileSync("scripts/book-readings.json"));
  const readings = new Set();
  for (const { fa, say } of phrases) {
    const words = align(fa, say);
    assert.ok(words.length, fa);
    for (const [, raw] of words) readings.add(raw);
  }
  // Check the wider set too, including swap-in replies.
  for (const [fa, say] of Object.values(rows))
    for (const [, raw] of align(fa, say)) readings.add(raw);
  for (const raw of readings) {
    const parts = syllables(raw);
    const sounds = beats(raw);
    assert.ok(parts.length > 0, raw);
    assert.equal(parts.join(""), raw.replaceAll("-", ""), raw);
    assert.deepEqual(sounds, parts.map(phonetic), raw);
    assert.equal(sounds.join(""), phonetic(raw).replaceAll("-", ""), raw);
    for (const part of parts) {
      assert.equal(part.match(/[aâeiou]/g)?.length, 1, part);
      assert.match(part, /^[a-zâ'’]+$/, raw);
    }
    const tip = cue(raw);
    assert.ok(tip.length > 0 && tip.length <= 100, raw);
    assert.doesNotMatch(
      tip,
      /[\p{Script=Arabic}:;]|undefined|Listen once, then echo the word/u,
      raw,
    );
  }
});
