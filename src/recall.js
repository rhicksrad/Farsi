import { normalize } from "./course.js";
import { align, phonetic } from "./readings.js";

// Accept the book's spelling, the plain-keyboard spelling, Persian, or a
// word-by-word mixture. Keep the order and never infer the speaker's accent.
function clean(text) {
  return normalize(text).replace(/[;:؛«»"ـ\u200c\u200e\u200f\u2066-\u2069]/g, "");
}

// Match alternatives a word at a time so a learner can mix scripts or use
// the everyday form taught in the cake-shop dialogue when reviewing 15.
const variants = new Map([
  ["do", ["doh"]],
  ["doh", ["do"]],
  ["se", ["seh"]],
  ["seh", ["se"]],
  ["yo", ["o"]],
  ["chahâr", ["châr", "چار"]],
  ["chahârdah", ["chârdah", "چارده"]],
  ["pânzdah", ["punzdah", "پونزده"]],
  ["punzdah", ["pânzdah", "پانزده"]],
  ["shânzdah", ["shunzdah", "شونزده"]],
]);
function wordForms([fa, say], inSentence) {
  // Either word for tea works in an order. Keep the endings distinct
  // when testing the standalone spoken and written forms.
  const alternatives = inSentence && say === "châyi"
    ? ["chây", "چای"]
    : variants.get(say) ?? [];
  const forms = new Set([clean(fa), clean(say), clean(phonetic(say))]);
  for (const alternate of alternatives) {
    forms.add(clean(alternate));
    forms.add(clean(phonetic(alternate)));
  }
  return forms;
}

export function compareWords(line, input) {
  const words = align(line.fa, line.say);
  const attempt = clean(input);
  if (!attempt) return { exact: false, matched: [], empty: true };
  const options = words.map((w) => wordForms(w, words.length > 1));
  // Walking the possible word breaks avoids false negatives on joined words.
  let offsets = new Set([0]);
  for (const forms of options) {
    const next = new Set();
    for (const offset of offsets)
      for (const form of forms)
        if (form && attempt.startsWith(form, offset))
          next.add(offset + form.length);
    offsets = next;
  }
  if (offsets.has(attempt.length) || clean(line.say) === attempt) {
    return { exact: true, matched: words.map((_, i) => i), empty: false };
  }
  // Longest common subsequence locates missing middle words without marking
  // the remainder wrong after one omission. Only use this to offer a cue.
  const typed = input.split(/\s+/).map(clean).filter(Boolean).slice(0, 90);
  let prev = Array.from({ length: typed.length + 1 }, () => []);
  options.forEach((forms, i) => {
    const row = [[]];
    typed.forEach((t, j) =>
      row.push(
        forms.has(t)
          ? [...prev[j], i]
          : prev[j + 1].length >= row[j].length
            ? prev[j + 1]
            : row[j],
      ),
    );
    prev = row;
  });
  return { exact: false, matched: prev.at(-1), empty: false };
}
