import { align, phonetic } from "./readings.js";
import { phrases, normalize, rate } from "./course.js";
import { state, save, today } from "./store.js";

export function termAt(id, index) {
  const line = phrases[id];
  const pair = line && align(line.fa, line.say)[index];
  if (!pair) return null;
  const [word, say] = pair;
  const fa = word.replace(/[،.!؟«»:؛…]/gu, "");
  return { id, index, key: id * 100 + index, fa, say, lesson: line.lesson };
}

export function dueWords(day = today()) {
  return Object.values(state.wordReview).filter((card) => card.due <= day)
    .length;
}

export function keepWord(key, success) {
  const card = state.wordReview[key];
  if (typeof success === "boolean")
    state.wordReview[key] = rate(card, success, today());
  else if (card) delete state.wordReview[key];
  else state.wordReview[key] = { step: 0, due: today() };
  save();
}
export function indexCards(glosses) {
  const all = [];
  for (const line of phrases) {
    const words = align(line.fa, line.say);
    const meanings = glosses[line.id];
    for (const [i, meaning] of meanings.entries()) {
      const term = termAt(line.id, i);
      all.push({
        ...term,
        meaning,
        search: [term.fa, term.say, phonetic(term.say), meaning].map(normalize),
        form: normalize(term.fa) + "|" + term.say,
      });
    }
    if (words.length !== meanings.length)
      throw Error("Missing word gloss in dialogue " + line.id);
  }
  return all;
}

// Filter actual occurrences before grouping. A form can have a different
// meaning or a different review schedule in a different conversation.
export function selectCards(all, { c, filter, query = "", done, review, day }) {
  const q = normalize(query);
  const groups = new Map();
  for (const word of all) {
    const card = review[word.key];
    if (filter === "chapter" && Math.floor(word.lesson / 5) !== c) continue;
    if (filter === "learned" && !done.has(word.lesson)) continue;
    if (filter === "kept" && !card) continue;
    if (filter === "due" && !(card?.due <= day)) continue;
    if (q && !word.search.some((text) => text.includes(q))) continue;
    const id = filter === "due" || filter === "kept" ? word.key : word.form;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(word);
  }
  const list = Array.from(groups.values());
  if (filter === "due" || filter === "kept")
    list.sort(([a], [b]) => review[a.key].due - review[b.key].due);
  return list;
}
