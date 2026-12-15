import { lessons, phrases, alphabet } from "./course.js";
import { exchanges, replies } from "./spoken.js";
import { expressions, asides } from "./expressions.js";
import { register } from "./register.js";
import { numbers } from "./numbers.js";
import { tracks, tapeLines } from "./tracks.js";
import { soundGuide, align, phonetic } from "./readings.js";

// Only authored course text is eligible for context. Never serialize app state,
// DOM text, search terms, notes, a student's draft, or an album caption.
const general = {
  key: "general",
  topic: "Everyday Persian",
  context:
    "An English speaker learning everyday Iranian Persian. Give a natural, courteous way to say it first.",
  choices: [],
};
const describe = (w) => [w.en, w.fa, soundGuide(w)].join(" / ");

export function topicFor({ page, id, selected, items = [] }) {
  let title,
    choices,
    notes = "",
    start;
  if (page === "lesson" || page === "arash") {
    const l = lessons[id];
    const pair = expressions[id];
    title = "Lesson " + (id + 1) + " · " + l.title;
    const dialogue = phrases.slice(id * 4, id * 4 + 4);
    const tones = [pair.casual, pair.polite];
    if (page === "arash") {
      title = "Street Farsi · " + l.title;
      choices = [...tones, ...asides.slice(l.c * 2, l.c * 2 + 2)];
      notes = pair.note + " " + register(id).advice;
    } else {
      choices = [...dialogue, replies[id], ...tones];
      start = dialogue[1];
      notes = l.note + " " + l.challenge;
    }
  } else if (page === "tea") {
    title = "Tea with Hossein · " + exchanges[id].title;
    choices = exchanges[id].lines;
  } else if (page === "tape") {
    title = "Side B · " + tracks[id].title;
    choices = tapeLines.filter((w) => w.track === id);
  } else if (page === "guide") {
    title = "Alphabet & sounds";
    choices = alphabet;
  } else if (page === "numbers") {
    title = "Numbers 0–100";
    choices = numbers;
  } else if (items.length) {
    title = "Phrase practice";
    choices = items;
  } else return general;
  const focus = choices.find((w) => w.id === selected) ?? start ?? choices[0];
  const extra = focus.letter
    ? "Letter " + focus.letter + " (" + focus.name + "). Sound: " + focus.sound
    : "";
  const dialogue = ["lesson", "tea", "arash", "tape"].includes(page)
    ? choices
        .filter((w) => w !== focus)
        .map(describe)
        .join("\n")
    : "";
  const context = [
    "Focus: " + describe(focus),
    extra,
    notes,
    dialogue && "Other lines in this activity:\n" + dialogue,
  ]
    .filter(Boolean)
    .join("\n");
  return { key: page + "-" + focus.id, topic: title, choices, focus, context };
}

export function promptsFor(subject) {
  const { focus: w, word } = subject;
  if (word)
    return [
      [
        "Take it apart",
        "What does the selected word contribute here? Break down any attached parts and explain how they work together.",
      ],
      [
        "Why this form?",
        "Why is the selected word in this form and position? Show how one small change would affect the meaning.",
      ],
      [
        "Try it elsewhere",
        "Use that word in a different everyday situation. Explain what changed, then ask me to try.",
      ],
    ];
  if (!w)
    return [
      [
        "Why chai-ee?",
        "Why do I hear chai-ee when someone orders tea? Show me both forms.",
      ],
      [
        "Start a conversation",
        "Start a short everyday conversation with me in Persian. Ask one easy question and wait for my reply.",
      ],
      [
        "Polite or casual?",
        "Give me one friendly greeting for a friend and a polished version for a first meeting.",
      ],
    ];
  return [
    w.id === 1 || w.id === 1264
      ? [
          "Why chai-ee?",
          "Why does the word for tea sound like chai-ee here? Show both forms.",
        ]
      : w.letter || w.n !== undefined
        ? [
            "How do I say it?",
            "How do I pronounce this? Give me a simple way to remember the sounds.",
          ]
        : [
            "Break it down",
            "Explain this line word by word, including any little linking sounds or endings.",
          ],
    w.n !== undefined || w.letter
      ? [
          "Use it in a sentence",
          "Use this in a short natural sentence and explain it.",
        ]
      : [
          "Polite or casual?",
          "Who could I say this to? Show a polished version and how a close friend might say it.",
        ],
    [
      "Quiz me",
      "Help me practise this line. Ask one short question, then wait for my answer before correcting me.",
    ],
  ];
}

// Match the companion's privacy guard before writing a draft or sending it.
export const looksPrivate = (value) =>
  /\b[a-f\d]{64}\b/i.test(value) ||
  /(?:#|%23|\b)pair\s*(?:=|%3d)|(?:^|[^a-z0-9])sk-(?:ant-|proj-)[a-z0-9_-]+|(?:^|[^a-z0-9_-])[a-z0-9_-]{43}(?![a-z0-9_-])/iu.test(
    value,
  );

const short = (s, n) => typeof s === "string" && !!s.trim() && s.length <= n;
export function validReply(r) {
  return (
    short(r?.answer, 1200) &&
    Array.isArray(r.examples) &&
    r.examples.length <= 3 &&
    r.examples.every(
      (e) =>
        short(e?.fa, 250) &&
        short(e.say, 250) &&
        short(e.en, 250) &&
        e.fa.trim().split(/\s+/).length === e.say.trim().split(/\s+/).length,
    )
  );
}

export function aboutWord(subject, index) {
  const line = subject.focus;
  const pair = line && align(line.fa, line.say)[index];
  if (!pair) return subject;
  const [word, sound] = pair;
  return {
    ...subject,
    index,
    word,
    key: subject.key + "-w" + index,
    context: (
      "Selected word " +
      (index + 1) +
      " in the focus line: " +
      word +
      " (" +
      phonetic(sound) +
      "). Explain in context, including any attached endings or words it goes with.\n" +
      subject.context
    ).slice(0, 2500),
  };
}

function priorAnswer(reply) {
  const examples = reply.examples.map(({ fa, say, en }) => {
    const sounds = say.trim().split(/\s+/);
    return {
      words: fa
        .trim()
        .split(/\s+/)
        .map((w, i) => [w, sounds[i]]),
      en,
    };
  });
  let content;
  do {
    content = JSON.stringify({ answer: reply.answer, examples });
    if (content.length <= 3000) return content;
    examples.pop();
  } while (examples.length);
  return JSON.stringify({ answer: reply.answer, examples: [] }).length <= 3000
    ? JSON.stringify({ answer: reply.answer, examples: [] })
    : reply.answer;
}
export function questionPayload(subject, history, question) {
  const messages = history.slice(-3).flatMap(({ question, reply }) => [
    { role: "user", content: question },
    { role: "assistant", content: priorAnswer(reply) },
  ]);
  messages.push({ role: "user", content: question });
  return { topic: subject.topic, context: subject.context, messages };
}

// Send the *specific* analysis for this line, so an ending like -e has its
// actual function here and isn't guessed from another sentence.
export function guided(subject, map, links) {
  const { focus: w } = subject;
  if (!map || !w) return subject;
  const order = align(w.fa, w.say)
    .map(
      ([word], i) =>
        word +
        " = " +
        map.glosses[i] +
        (map.parts[i] ? " (" + map.parts[i] + ")" : ""),
    )
    .join(" | ");
  const english = w.en.trim().split(/\s+/);
  const related =
    links && subject.word
      ? links.flatMap((group, i) =>
          group.includes(subject.index) ? [english[i]] : [],
        )
      : [];
  const meaning = related.length
    ? " In the natural English translation, the selected word contributes to: " +
      related.join(" ") +
      ". Explain how this works, including any shared meaning."
    : "";
  const register = Object.values(map.parts).some((s) =>
    /-[y]?een\b.*\byou\b/i.test(s),
  )
    ? " In these spoken verbs the polite or plural you ending is -een (written ین), as in this line. The formal equivalent -eed (ید) belongs to the formal form only. Keep the spoken sound when explaining the line."
    : "";
  const note =
    w.id === 6
      ? " Here baare expands to baar ast. The final -e is the spoken copula 'is'. There is no ezafe on baar. Polite you is in the verb ending, so English 'your' has no separate equivalent. Meeaayeen = mee- + aa + y (glide) + -een. The singular friendly form is meeaay."
      : "";
  return {
    ...subject,
    context: (
      "Textbook grammar for the focus line. Use this analysis in your explanation. " +
      map.why +
      note +
      register +
      meaning +
      "\n" +
      order +
      "\n" +
      subject.context
    ).slice(0, 2500),
  };
}
