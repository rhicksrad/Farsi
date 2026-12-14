import first from "./replies1.js";
import second from "./replies2.js";
import third from "./replies3.js";
import { teaCards } from "./tea-cards.js";

export const replies = [...first, ...second, ...third].map(
  ([en, fa, say, tip], lesson) => ({
    id: 1366 + lesson,
    lesson,
    en,
    fa,
    say,
    tip,
  }),
);
export const exchanges = teaCards.map(([title, , ...lines], index) => ({
  title,
  lines: lines.map(([en, fa, say], turn) => ({
    id: 1486 + index * 3 + turn,
    tea: index,
    en,
    fa,
    say,
  })),
}));
export const newLines = [...replies, ...exchanges.flatMap((t) => t.lines)];
