import first from "./volume1.js";
import second from "./volume2.js";
import third from "./volume3.js";

export const chapters = [...first, ...second, ...third];
export const lessons = chapters.flatMap((chapter, c) =>
  chapter.lessons.map((lesson, index) => ({
    ...lesson,
    chapter,
    c,
    index,
    id: c * 5 + index,
  })),
);
export const phrases = lessons.flatMap(({ id, lines }) =>
  lines.map(([en, fa, say], turn) => ({
    id: id * 4 + turn,
    lesson: id,
    en,
    fa,
    say,
  })),
);

// The arcade uses short English targets. In a flashcard without context,
// distinguish meanings such as a right (حق) from the direction (راست).
const textbookMeanings = new Map([
  ["من", "I"],
  ["فارسی", "Persian (Farsi)"],
  ["همه", "all, everyone"],
  ["نزدیک", "close by, near"],
  ["حق", "a right, an entitlement"],
  ["آزاد", "free, at liberty"],
  ["نامه", "letter (a written message)"],
  ["آیا", "whether (introduces a yes-or-no question)"],
  ["اجازه", "permission"],
]);
const textbookReadings = new Map([
  ["و", "va"], // As a standalone headword, distinct from the spoken link -o.
  ["اهمیت", "ahammiyyat"], // Initial short a. See https://vajehyab.com/?q=اهمیت
]);

export function vocabulary(data) {
  return data.map(({ english, persian, phonetic, latin, source }, index) => ({
    id: index + 480,
    en: textbookMeanings.get(persian) ?? english,
    fa: persian,
    say: textbookReadings.get(persian) ??
      (source === "project-reviewed" ? phonetic : latin)
        .replaceAll("ɡ", "g")
        .replaceAll("Ɂ", "’"),
  }));
}

// Character, letter name, typical sound, then a word containing that character.
export const alphabet = [
  ["ا", "alef", "â, or a vowel carrier", "آب", "âb", "water"],
  ["ب", "be", "b", "بابا", "bâbâ", "dad"],
  ["پ", "pe", "p", "پل", "pol", "bridge"],
  ["ت", "te", "t", "تو", "to", "you"],
  ["ث", "se", "s", "ثانیه", "sâniye", "second"],
  ["ج", "jim", "j", "جای", "jây", "place"],
  ["چ", "che", "ch", "چای", "chây", "tea"],
  ["ح", "he", "h", "حال", "hâl", "state, mood"],
  ["خ", "khe", "kh", "خانه", "khâne", "house"],
  ["د", "dâl", "d", "در", "dar", "door"],
  ["ذ", "zâl", "z", "ذرت", "zorrat", "corn"],
  ["ر", "re", "r", "روز", "ruz", "day"],
  ["ز", "ze", "z", "زبان", "zabân", "language"],
  ["ژ", "zhe", "zh", "ژاله", "zhâle", "dew"],
  ["س", "sin", "s", "سلام", "salâm", "hello"],
  ["ش", "shin", "sh", "شب", "shab", "night"],
  ["ص", "sâd", "s", "صبح", "sobh", "morning"],
  ["ض", "zâd", "z", "ضبط", "zabt", "recording"],
  ["ط", "tâ", "t", "طلا", "talâ", "gold"],
  ["ظ", "zâ", "z", "ظهر", "zohr", "noon"],
  ["ع", "eyn", "a catch in the throat or silent", "عکس", "aks", "photo"],
  ["غ", "gheyn", "gh", "غذا", "ghazâ", "food"],
  ["ف", "fe", "f", "فردا", "fardâ", "tomorrow"],
  ["ق", "ghâf", "gh", "قند", "ghand", "sugar cube"],
  ["ک", "kâf", "k", "کتاب", "ketâb", "book"],
  ["گ", "gâf", "g", "گل", "gol", "flower"],
  ["ل", "lâm", "l", "لب", "lab", "lip"],
  ["م", "mim", "m", "من", "man", "I"],
  ["ن", "nun", "n", "نان", "nân", "bread"],
  ["و", "vâv", "v, u, o or ow", "وقت", "vaght", "time"],
  ["ه", "he", "h or final e", "هوا", "havâ", "weather"],
  ["ی", "ye", "y or i", "یک", "yek", "one"],
].map(([letter, name, sound, fa, say, en], index) => ({
  letter,
  name,
  sound,
  fa,
  say,
  en,
  id: 895 + index,
}));

export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u200c’'،.!؟?,\s-]/gu, "")
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک");
}

export function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function rate(previous, success, today) {
  const step = success ? Math.min((previous?.step ?? 0) + 1, 5) : 0;
  return { step, due: today + [1, 2, 4, 8, 16, 32][step] };
}
