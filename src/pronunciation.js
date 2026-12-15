// Nima models the polished alternative, then delivers each dry rejoinder.
export const isNima = (n) =>
  (n >= 2001 && n <= 2029 && n % 2 === 1) ||
  (n >= 976 && n <= 1214 && n % 2 === 0) ||
  (n >= 1217 && n <= 1263 && n % 2 === 1);

// Voice Studio's George is an English voice. Feed Kokoro its phonemes
// directly, bypassing English grapheme-to-sound guesses (especially names).
const symbols = {
  sh: "ʃ",
  ch: "tʃ",
  kh: "x",
  gh: "ɣ",
  zh: "ʒ",
  j: "dʒ",
  g: "ɡ",
  a: "a",
  â: "ɑː",
  e: "ɛ",
  i: "i",
  o: "ɔ",
  u: "uː",
  y: "j",
  r: "ɾ",
  "’": "ʔ",
  "'": "ʔ",
  "-": "",
};
const special = {
  dovvomi: "dɔvɔmˈiː",
  châyi: "tʃɑːjˈiː",
  chây: "tʃˈɑːj",
  salâm: "salˈɑːm",
  chi: "tʃˈiː",
  ârash: "ˈɑːɾaʃ",
  ârasham: "ˈɑːɾaʃam",
  râyân: "ɾˈɑːjɑːn",
  vankuver: "vankˈuːvɛɾ",
  tehrân: "tɛhɾˈɑːn",
  meyl: "mˈɛjl",
  dârin: "dˈɑːɾin",
  garm: "ɡˈaɾm",
  damet: "dˈamɛt",
  pâye: "pˈɑːjɛ",
  pâyei: "pˈɑːjɛi",
  lotfan: "lˈɔtfan",
  ye: "jɛ",
  ro: "ɾɔ",
  be: "bɛ",
  ke: "kɛ",
  o: "ɔ",
  az: "az",
  tâ: "tɑː",
};
function word(raw) {
  if (Object.hasOwn(special, raw)) return special[raw];
  const parts = raw.match(/sh|ch|kh|gh|zh|./gu);
  const vowels = parts.flatMap((p, i) => ("aâeiou".includes(p) ? [i] : []));
  const base = raw.split("-")[0];
  const core = vowels.filter(
    (i) => parts.slice(0, i).join("").length < base.length,
  );
  const stress = /^(?:ne)?mi|^nemi/.test(raw)
    ? vowels[0]
    : (core.at(-1) ?? vowels.at(-1));
  return parts
    .map((p, i) => (i === stress ? "ˈ" : "") + (symbols[p] ?? p))
    .join("");
}
export const georgeReading = (say) =>
  say
    .toLowerCase()
    .replace(/[«»]/g, "")
    .replace(/[a-zâ’'-]+/gu, word);
