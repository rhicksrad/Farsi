import { normalize } from "./course.js";
import { align, phonetic, soundGuide } from "./readings.js";

// Accept the book's spelling, the plain-keyboard spelling, Persian, or a
// word-by-word mixture. Keep the order and never infer the speaker's accent.
function clean(text) {
  return normalize(text).replace(/[;:؛«»"ـ\u200c]/g, "");
}
export function compareWords(line, input) {
  const words = align(line.fa, line.say);
  const attempt = clean(input);
  if (!attempt) return { exact: false, matched: [], empty: true };
  const options = words.map(
    ([fa, say]) => new Set([fa, say, phonetic(say)].map(clean)),
  );
  const aliases =
    line.id === 1
      ? [
          "سلام دو تا چای لطفا",
          "salam do ta chay lotfan",
          "salaam do taa chai lotfan",
        ]
      : [];
  if ([2, 3].includes(line.n % 10) && (line.n < 10 || line.n > 20))
    aliases.push(soundGuide(line) + "h");
  if (line.n > 30 && line.n < 40)
    aliases.push(line.say.replace("si o", "si yo"));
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
  if (
    offsets.has(attempt.length) ||
    [line.fa, line.say, soundGuide(line), ...aliases].some(
      (a) => clean(a) === attempt,
    )
  ) {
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
