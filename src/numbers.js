// Use clear counting forms throughout, including the final digit in compounds.
// In quick conversation chahâr, chahârdah, pânzdah and shânzdah can also
// sound like châr, chârdah, punzdah and shunzdah.
const simple = [
  ["صفر", "sefr", "zero"],
  ["یک", "yek", "one"],
  ["دو", "do", "two"],
  ["سه", "se", "three"],
  ["چهار", "chahâr", "four"],
  ["پنج", "panj", "five"],
  ["شش", "shesh", "six"],
  ["هفت", "haft", "seven"],
  ["هشت", "hasht", "eight"],
  ["نه", "noh", "nine"],
  ["ده", "dah", "ten"],
  ["یازده", "yâzdah", "eleven"],
  ["دوازده", "davâzdah", "twelve"],
  ["سیزده", "sizdah", "thirteen"],
  ["چهارده", "chahârdah", "fourteen"],
  ["پانزده", "pânzdah", "fifteen"],
  ["شانزده", "shânzdah", "sixteen"],
  ["هفده", "hefdah", "seventeen"],
  ["هجده", "hejdah", "eighteen"],
  ["نوزده", "nuzdah", "nineteen"],
];

const tens = {
  20: ["بیست", "bist", "twenty"],
  30: ["سی", "si", "thirty"],
  40: ["چهل", "chehel", "forty"],
  50: ["پنجاه", "panjâh", "fifty"],
  60: ["شصت", "shast", "sixty"],
  70: ["هفتاد", "haftâd", "seventy"],
  80: ["هشتاد", "hashtâd", "eighty"],
  90: ["نود", "navad", "ninety"],
  100: ["صد", "sad", "one hundred"],
};

function reading(n) {
  if (n < 20) return simple[n];
  const unit = n % 10;
  if (!unit) return tens[n];
  const [fa, say, en] = tens[n - unit];
  const [last, sound, name] = simple[unit];
  // Spoken as a short linked -o. Keep a separate token for the ruby under و.
  return [`${fa} و ${last}`, `${say} o ${sound}`, `${en}-${name}`];
}

export const numbers = Array.from({ length: 101 }, (_, n) => {
  const [fa, say, en] = reading(n);
  return { id: 1265 + n, n, fa, say, en };
});
