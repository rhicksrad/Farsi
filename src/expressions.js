import { banter } from "./banter.js";
import volume1 from "./slang1.js";
import volume2 from "./slang2.js";
import volume3 from "./slang3.js";

export const expressions = [...volume1, ...volume2, ...volume3].map(
  ([fa, say, en, note, formalFa, formalSay, formalEn], lesson) => ({
    lesson,
    note,
    casual: { fa, say, en, lesson, id: 975 + lesson * 2 },
    polite: {
      fa: formalFa,
      say: formalSay,
      en: formalEn,
      lesson,
      id: 976 + lesson * 2,
    },
  }),
);
export const intro = {
  id: 1215,
  fa: "سلام رایان! من آرشم. از تهران اومدم ونکوور. پایه‌ای یه چایی بزنیم؟",
  say: "Salâm Râyân! Man Ârasham. Az Tehrân umadam Vankuver. Pâye-i ye châyi bezanim?",
  en: "Hi Ryan! I’m Arash. I moved to Vancouver from Tehran. Up for a tea?",
};
export const slangLines = expressions.flatMap((e) => [e.casual, e.polite]);
export const asides = banter.flatMap((pair, c) =>
  pair.map(([en, fa, say], turn) => ({
    en,
    fa,
    say,
    lesson: c * 5,
    id: 1216 + c * 2 + turn,
  })),
);
export const colloquialTea = {
  id: 1264,
  fa: "چایی",
  say: "châyi",
  en: "tea (spoken)",
  lesson: 0,
};
export const coachLines = [...slangLines, intro, ...asides, colloquialTea];
