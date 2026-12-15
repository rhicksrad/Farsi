import test from "node:test";
import assert from "node:assert/strict";
import { lessons, phrases, alphabet } from "../src/course.js";
import { exchanges } from "../src/spoken.js";
import { numbers } from "../src/numbers.js";
import { tracks } from "../src/tracks.js";
import { align, soundGuide } from "../src/readings.js";
import {
  aboutWord,
  guided,
  looksPrivate,
  promptsFor,
  questionPayload,
  topicFor,
  validReply,
} from "../src/tutor-context.js";
import {
  connections,
  englishWords,
  askableLine,
  explanation,
  linkedLine,
  teaching,
  tokens,
  wordToggle,
} from "../src/word-map.js";

test("every dialogue map has one gloss per written and spoken word, with valid splits", async () => {
  assert.equal(phrases.length, 480);
  for (const volume of [1, 2, 3]) {
    const { maps } = await import(`../src/maps-${volume}.js`);
    assert.equal(maps.length, 160);
    for (const [offset, [gloss, why, parts = {}]] of maps.entries()) {
      const id = 160 * (volume - 1) + offset;
      const line = phrases[id];
      const map = await explanation(id);
      const words = line.fa.trim().split(/\s+/);
      const label = `Line ${id} · ${line.fa}`;
      assert.deepEqual(map, { glosses: gloss.split("|"), why, parts }, label);
      assert.equal(map.glosses.length, words.length, label);
      assert.equal(align(line.fa, line.say).length, words.length, label);
      assert.ok(map.glosses.every((g) => g.trim()) && why.trim(), label);
      for (const [index, split] of Object.entries(parts)) {
        assert.ok(Object.hasOwn(words, index) && /^\d+$/.test(index), label);
        const bits = split.split(/\s+\+\s+/);
        assert.ok(bits.length > 1 && bits.every((bit) => bit.trim()), label);
      }
    }
  }
});

test("each activity sends the selected English, Persian and phonetics within tutor limits", async () => {
  for (const [page, count] of [
    ["lesson", lessons.length],
    ["arash", lessons.length],
    ["tea", exchanges.length],
    ["tape", tracks.length],
    ["guide", 1],
    ["numbers", 1],
  ]) {
    for (let id = 0; id < count; id++) {
      const { choices } = topicFor({ page, id });
      assert.ok(choices.length, page);
      for (const line of choices) {
        const subject = topicFor({ page, id, selected: line.id });
        assert.equal(subject.focus.id, line.id);
        assert.ok(
          subject.topic.trim() && subject.topic.length <= 120,
          subject.key,
        );
        const map =
          line.id < phrases.length ? await explanation(line.id) : null;
        const last = line.fa.trim().split(/\s+/).length - 1;
        const word = aboutWord(subject, last);
        assert.equal(word.index, last, subject.key);
        for (const mode of [subject, word]) {
          const { context, key } = guided(mode, map);
          assert.ok(context.length <= 2500, key);
          for (const text of [
            line.fa,
            line.en,
            soundGuide(line),
            map?.why,
          ].filter(Boolean))
            assert.ok(context.includes(text), key + " · " + text);
          assert.doesNotMatch(context, /\b(?:undefined|NaN)\b/, key);
        }
      }
    }
  }
});

test("line 6 grounds baare in the spoken copula and locates polite you on the verb", async () => {
  const line = topicFor({ page: "lesson", id: 1, selected: 6 });
  const map = await explanation(6);
  assert.deepEqual(map.glosses, ["first", "time + is", "you come", "here"]);
  assert.match(map.parts[1], /baar \(time\) \+ -e \(is\)/);
  assert.match(map.parts[2], /polite or plural you/);
  const selected = aboutWord(line, 1);
  assert.equal(selected.word, "باره");
  assert.notEqual(selected.key, line.key);
  assert.notEqual(selected.key, aboutWord(line, 2).key);
  const { context } = guided(selected, map);
  assert.match(context, /Selected word 2.*باره \(baare\)/);
  assert.match(context, /باره = time \+ is/);
  assert.match(context, /baar ast/);
  assert.match(context, /no ezafe on baar/i);
  assert.match(context, /polite you.*verb ending/i);
  const next = topicFor({ page: "lesson", id: 1, selected: 7 });
  assert.doesNotMatch(guided(next, await explanation(7)).context, /baar ast/);
  const html = teaching(phrases[6], 1, map, true);
  assert.match(html, /baar \(time\).*<b>\+<\/b>.*-e \(is\)/);
  assert.match(html, /<rt[^>]*>baare<\/rt>/);
  assert.doesNotMatch(html, /askArash/);
});

test("selected word and grammar take precedence over long background text", async () => {
  const line = topicFor({ page: "lesson", id: 1, selected: 6 });
  const long = {
    ...line,
    context: line.context + "x".repeat(3000) + "discarded-tail",
  };
  const word = aboutWord(long, 1);
  const map = await explanation(6);
  const grounded = guided(word, map);
  for (const item of [word, grounded]) {
    assert.ok(item.context.length <= 2500);
    assert.ok(
      item.context.includes(word.word) && item.context.includes(line.focus.fa),
    );
    assert.doesNotMatch(item.context, /discarded-tail/);
  }
  assert.ok(grounded.context.includes(map.why));
  assert.ok(grounded.context.includes(map.parts[1]));
  assert.equal(guided(word, null), word);
  assert.equal(aboutWord(line, -1), line);
  assert.equal(aboutWord(line, map.glosses.length), line);
  assert.equal(guided(topicFor({ page: "home" }), map).focus, undefined);
});

test("quick questions follow the activity, including tea, zero and individual letters", () => {
  const first = topicFor({ page: "lesson", id: 0, selected: 999999 });
  assert.equal(first.focus.id, 1);
  assert.match(promptsFor(first)[0][1], /chai-ee/);
  assert.match(promptsFor(aboutWord(first, 0))[0][1], /selected word/);
  const guide = topicFor({ page: "guide", selected: alphabet[2].id });
  assert.ok(guide.context.includes(alphabet[2].sound));
  const zero = topicFor({ page: "numbers", selected: numbers[0].id });
  assert.equal(zero.focus.n, 0);
  for (const item of [guide, zero])
    assert.match(promptsFor(item)[0][1], /pronounce/);
  assert.match(promptsFor(topicFor({ page: "home" }))[1][1], /conversation/);
});

test("the request excludes private app state, other search results and unsent drafts", () => {
  const marker = "UNSENT_PRIVATE_TEXT";
  const state = {
    notes: { 1: marker },
    query: marker,
    draft: marker,
    caption: marker,
  };
  const chosen = { ...phrases[6], ...state };
  const subject = topicFor({
    page: "search",
    selected: 6,
    items: [phrases[1], chosen],
    ...state,
  });
  assert.equal(subject.focus.id, 6);
  const payload = questionPayload(
    { ...subject, ...state },
    [],
    "Why this ending?",
  );
  assert.deepEqual(payload, {
    topic: subject.topic,
    context: subject.context,
    messages: [{ role: "user", content: "Why this ending?" }],
  });
  assert.ok(payload.context.includes(chosen.fa));
  assert.ok(!payload.context.includes(phrases[1].fa));
  assert.ok(!JSON.stringify(payload).includes(marker));
  const general = topicFor({ page: "album", ...state });
  assert.equal(general.focus, undefined);
  assert.ok(!JSON.stringify(general).includes(marker));
});

test("privacy guard catches raw and encoded pairing links and key shapes", () => {
  for (const value of [
    "#pair=sample",
    "https://example.invalid/%23PAIR%3Dsample",
    "pair = abc",
    "sk-ant-test",
    "my sk-proj-test",
    "A1".repeat(32),
    "token " + "Z-_".repeat(14) + "a",
  ])
    assert.equal(looksPrivate(value), true);
  for (const value of [
    "How do I say a pair of shoes?",
    "Repair this sentence",
    "سلام",
    "chai-ee",
  ])
    assert.equal(looksPrivate(value), false);
});

const example = { fa: "دو چای", say: "doh chai", en: "two teas" };

test("history includes only the latest three exchanges and preserves aligned example words", () => {
  const history = Array.from({ length: 5 }, (_, i) => ({
    question: "Question " + i,
    reply: { answer: "Answer " + i, examples: [example], model: "ignored" },
    draft: "ignored",
  }));
  const { messages } = questionPayload(
    topicFor({ page: "home" }),
    history,
    "Next",
  );
  assert.equal(messages.length, 7);
  for (const [index, i] of [2, 3, 4].entries()) {
    assert.deepEqual(messages[index * 2], {
      role: "user",
      content: "Question " + i,
    });
    const prior = messages[index * 2 + 1];
    assert.equal(prior.role, "assistant");
    assert.deepEqual(JSON.parse(prior.content), {
      answer: "Answer " + i,
      examples: [
        {
          words: [
            ["دو", "doh"],
            ["چای", "chai"],
          ],
          en: "two teas",
        },
      ],
    });
  }
  assert.deepEqual(messages.at(-1), { role: "user", content: "Next" });
  assert.doesNotMatch(JSON.stringify(messages), /ignored/);
});

test("oversized history drops whole examples without truncating the previous answer", () => {
  const large = {
    fa: "ما ".repeat(60).trim(),
    say: "maa ".repeat(60).trim(),
    en: "x".repeat(250),
  };
  const reply = { answer: '"'.repeat(1200), examples: [large, large, large] };
  assert.ok(validReply(reply));
  const history = [{ question: "Previous", reply }];
  const { messages } = questionPayload(
    topicFor({ page: "home" }),
    history,
    "Next",
  );
  const prior = messages[1].content;
  assert.ok(prior.length <= 3000);
  assert.deepEqual(JSON.parse(prior), { answer: reply.answer, examples: [] });
  assert.equal(reply.examples.length, 3);
});

test("invalid or unaligned replies cannot be restored as conversation history", () => {
  const answer = "A short explanation.";
  assert.ok(validReply({ answer, examples: [] }));
  assert.ok(validReply({ answer, examples: [example, example, example] }));
  for (const invalid of [
    null,
    {},
    { answer },
    { answer: " ", examples: [] },
    { answer: "x".repeat(1201), examples: [] },
    { answer, examples: Array(4).fill(example) },
    ...[
      null,
      { ...example, say: "doh" },
      { ...example, fa: "" },
      { ...example, say: 123 },
      { ...example, en: "x".repeat(251) },
    ].map((item) => ({ answer, examples: [item] })),
  ])
    assert.equal(validReply(invalid), false);
});

test("word buttons escape labels, readings, explanations and part text", () => {
  const line = { id: 0, fa: 'سلام"<x>&', say: 'aa"<y>&' };
  const raw = '"<z>&';
  const html = tokens(line, () => 'data-test="ok"', 0, [raw]);
  assert.match(html, /aria-pressed="true"/);
  assert.match(
    html,
    /aria-label="سلام&quot;&lt;x&gt;&amp; · aa&quot;&lt;y&gt;&amp; · &quot;&lt;z&gt;&amp;"/,
  );
  const detail = teaching(
    line,
    0,
    { why: raw, glosses: [raw], parts: { 0: raw + " + -e" } },
    true,
  );
  assert.doesNotMatch(html + detail, /<[xyz]>/);
  assert.match(detail, /<p>&quot;&lt;z&gt;&amp;<\/p>/);
  assert.match(detail, /<span>&quot;&lt;z&gt;&amp;<\/span>/);
  assert.throws(
    () => tokens({ fa: "دو چای", say: "chai" }, () => ""),
    /Unaligned/,
  );
});

test("word controls link to the correct line and hide live questions in offline builds", (t) => {
  const line = phrases[6];
  assert.match(wordToggle(line), /aria-expanded="false" aria-controls="why-6"/);
  const linked = linkedLine(line);
  for (let i = 0; i < 4; i++)
    assert.ok(
      linked.includes(`data-action="map/6-${i}" aria-controls="why-6"`),
    );
  const original = Object.getOwnPropertyDescriptor(
    globalThis,
    "__KETAB_CLOUD__",
  );
  t.after(() => {
    if (original)
      Object.defineProperty(globalThis, "__KETAB_CLOUD__", original);
    else delete globalThis.__KETAB_CLOUD__;
  });
  globalThis.__KETAB_CLOUD__ = false;
  assert.doesNotMatch(askableLine(line), /<button|askArash/);
  assert.match(askableLine(line), /<ruby>/);
  globalThis.__KETAB_CLOUD__ = true;
  assert.match(
    askableLine(line),
    /data-action="askArash\/6-1" aria-haspopup="dialog"/,
  );
});

test("all English words point to valid Persian words or are explicitly implicit", async () => {
  for (const w of phrases) {
    const links = await connections(w.id),
      length = align(w.fa, w.say).length;
    assert.equal(links.length, w.en.trim().split(/\s+/).length, w.en);
    assert.ok(
      links.every((group) =>
        group.every((i) => Number.isInteger(i) && i >= 0 && i < length),
      ),
      w.en,
    );
    assert.ok(
      links.some((group) => group.length),
      w.en,
    );
  }
  assert.deepEqual(await connections(6), [[1], [], [2], [0], [1], [3]]);
  assert.deepEqual((await connections(0))[4], [2, 3]);
  const html = englishWords(phrases[6], [0, 4]);
  assert.match(html, /aria-pressed="true">Is</);
  assert.match(html, /aria-pressed="true">time</);
  assert.match(html, /aria-pressed="false">your</);
});

test("spoken endings stay distinct from the formal forms in live word questions", async () => {
  const line = topicFor({ page: "lesson", id: 1, selected: 6 });
  const { context } = guided(
    aboutWord(line, 2),
    await explanation(6),
    await connections(6),
  );
  assert.match(context, /y \(glide\) \+ -een/);
  assert.match(context, /formal equivalent -eed/);
  assert.match(context, /contributes to: your/);
});
