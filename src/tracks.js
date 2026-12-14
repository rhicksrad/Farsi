import table from "./table.js";
import studio from "./studio.js";
import city from "./city.js";

export const tracks = [table[0], ...city, ...studio, table[1]];
export const labels = [
  "Two books",
  "Qanat",
  "Shahanshah",
  "Persian Strike",
  "Galaxy Brain",
  "Home",
];
export const tapeLines = tracks.flatMap(({ lines }, track) =>
  lines.map(([en, fa, say], turn) => ({
    track,
    turn,
    en,
    fa,
    say,
    id: 927 + track * 8 + turn,
  })),
);
