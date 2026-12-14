import { normalize } from "./course.js";
import { soundGuide } from "./readings.js";

// The visible list and "Practise saved items" must agree, including the
// English sound guide and numbers typed with any of the three keyboards.
const simplify = (text) =>
  normalize(text).replace(/[۰-۹٠-٩]/g, (digit) =>
    String(digit.charCodeAt(0) & 15),
  );
const index = new WeakMap();
export function matchesQuery(query) {
  const key = simplify(query);
  if (!key) return () => true;
  return (row) => {
    if (!row) return false;
    if (!index.has(row)) {
      const fields = row.chapter
        ? [
            row.title,
            row.chapter.fa,
            row.chapter.title,
            row.note,
            row.challenge,
          ]
        : [row.en, row.fa, row.say, soundGuide(row), String(row.n ?? "")];
      index.set(row, fields.map(simplify));
    }
    return index.get(row).some((field) => field.includes(key));
  };
}

export function contextLink(w) {
  if (w.tea !== undefined) return "#tea/" + (w.tea + 1);
  if (w.track !== undefined) return "#tape/" + (w.track + 1);
  if (w.n !== undefined) return "#numbers/" + w.n;
  if (w.letter) return "#guide/" + (w.id - 895);
  if (w.id === 1215) return "#arash";
  if (w.lesson === undefined) return "";
  if (w.id >= 975 && w.id < 1264) return "#arash/" + (w.lesson + 1);
  return "#lesson/" + (w.lesson + 1) + (w.id >= 1366 ? "/speak" : "");
}
