import { phonetic } from "./readings.js";

// Use the lesson's spoken reading. A written suffix boundary can fall in
// the middle of a spoken beat, as in ketâb-e → ke · tâ · be.
export function syllables(reading) {
  const raw = reading.toLowerCase();
  // A single z plus the plural hâ, even where the hyphen is omitted.
  const sounds =
    raw
      .replace(/^ghermezhâ/, "ghermez-hâ")
      .match(/ch|sh|kh|gh|zh|[a-zâ’']/gu) ?? [];
  const parts = [];
  let start = 0,
    lastVowel = -1;
  for (const [i, sound] of sounds.entries()) {
    if (!/^[aâeiou]$/.test(sound)) continue;
    if (lastVowel >= 0) {
      // A single consonant goes with the next vowel. In a cluster only
      // the last consonant moves, keeping kh, sh and other sounds intact.
      // Keep the familiar chai sound together in chai-ee and chai-e.
      const glide =
        sounds[i - 1] === "w" ||
        (i === 3 && /^chây(i|-e)/.test(raw)) ||
        (sounds[i - 1] === "y" && raw.includes("ey-"));
      const boundary = glide ? i : Math.max(lastVowel + 1, i - 1);
      parts.push(sounds.slice(start, boundary).join(""));
      start = boundary;
    }
    lastVowel = i;
  }
  if (sounds.length) parts.push(sounds.slice(start).join(""));
  return parts;
}

export function beats(reading) {
  return syllables(reading).map(phonetic);
}

// These cues describe the lesson recordings. The first exchanges get extra
// attention, especially spellings an English reader could misinterpret.
const coaching = {
  salâm:
    "Start with the a in “cat”. Open into the aa of “father” and close your lips on m.",
  do: "Say d with a short, rounded o. Stop before the glide at the end of “go”.",
  tâ: "Touch your tongue just behind your teeth for t, then open into aa as in “father”.",
  châyi:
    "Start with “chai”. Glide through a light y into the ee in “tea” in one breath.",
  chây: "Start with ch as in “chin” and rhyme with “eye”. Stop after that one beat.",
  lotfan:
    "End the first beat on t. Go straight into f, then use the a in “fan”.",
  chi: "Use the first sound of “cheese” and keep the ee. Stop before the z sound.",
  meyl: "Say “mail” in one beat, letting the tip of your tongue land on l.",
  dârin: "Open wide for daa. Tap the r once and finish with the een in “seen”.",
  bâ: "Close both lips for b and open into the aa in “father”.",
  shekar:
    "Start with the she in “shed”. Keep the a in kar short, like the a in “cat”.",
  na: "Use the n and the short a from “nap”. Stop before the p.",
  mamnun:
    "Close your lips on mam. Move straight to n and round your lips for noon.",
  "bedun-e":
    "Round your lips for doo. Carry the n into a quick ne to link the next word.",
  man: "Close your lips for m, open to the a in “cat”, then let your tongue land on n.",
  ârasham:
    "Start with aa as in “father”. Run the sh into am to say “I’m Arash”.",
  râyânam: "Give both aa sounds room. Carry the n into am to say “I’m Ryan”.",
  avvalin:
    "Hold the v across the first two beats, then finish with leen as in “lean”.",
  bâre: "Use aa as in “father”. Tap the r once and let the e in “bed” come through.",
  miâyin: "Glide from mee into aa, then start yeen with the y in “yes”.",
  âre: "Start with the aa in “father”. Tap your tongue once for r, then say a light eh.",
  injâ: "Start with een as in “seen”. Follow with the j in “jam” and a clear aa.",
  "tâze-vârdam":
    "Join taa and ze, then vaar and dam. Keep your voice going across the v.",
  kojâ: "Round your lips briefly for ko, then say the j in “jam” with a wide aa.",
  dust: "Round your lips for oo as in “food”. Keep the st in that same beat.",
  beshinin: "Keep be short, then use the same ee sound in shee and neen.",
  "kenâr-e":
    "Let the r slide into a light eh, joining “beside” to the word that follows.",
  panjere: "Say pan, then use the j in “jam”. Tap the r before the final eh.",
  in: "Stretch the ee in “seen” and finish on n. Say it all in one beat.",
  miz: "Say mee, then buzz the z with your voice still on.",
  chetore:
    "Start with che as in “chess”. Round your lips for to, then tap into re.",
  âliye: "Say aa as in “father”, then lee. Slide through y into a light eh.",
  sandali: "Use the a in “cat” twice. End with lee as in “leaf”.",
  khâliye:
    "Breathe out the ch in Scottish “loch”. Open into aa, then glide from lee to ye.",
  tanhâyi: "Keep the h audible after tan. Slide from aa through y into ee.",
  umadin:
    "Round your lips for oo, open for the a in “cat”, and finish on deen.",
  bale: "Use the a in “cat”, then touch your tongue behind your teeth for a clear leh.",
  mitunam:
    "Say mee, round your lips for too, then open for the short a in nam.",
  pishetun:
    "Start with pee. Keep the sh with the next beat, then round your lips for toon.",
  beshinam:
    "Start with a quick beh, then shee. Open into the a in “cat” for nam.",
  hatman:
    "Breathe out a light h. Close the first beat on t and go straight to m.",
  mikhâyin:
    "After mee, let air brush the back of your mouth for kh. Glide from aa to yeen.",
  dâram:
    "Open into aa as in “father”. Tap your tongue for r, then close on a short am.",
  shatranj:
    "End the first beat on t. Tap the r to start the next and finish with the j in “jam”.",
  bâzi: "Keep your voice on when you move from the aa in “father” through z into ee.",
  mikonin: "Say mee, round your lips briefly for ko, then finish on neen.",
  ye: "Start “yes” and stop before the s. Keep it quick as you join the next word.",
  kam: "Use the short a in “cat” and close your lips on m.",
  shomâ:
    "Round your lips for a short sho. Close them for m, then open wide for aa.",
  chetor:
    "Start with the che in “chess”. Round your lips for o, then tap the r.",
  har: "Let a little air out for h. Use the a in “cat” before a light r.",
  ruz: "Round your lips for oo as in “food” and finish with a buzzing z.",
  dast: "Use the a in “cat” and finish st together in one beat.",
  konim: "Keep the o short and rounded, then use the ee from “team” in neem.",
  shoru:
    "Round your lips twice, a short o then an oo like “food”. Tap the r between them.",
  konin: "Round the o briefly. Say neen with the same vowel as “seen”.",
  ro: "Give the r a quick tap and keep the rounded o short. Link it to the previous word.",
  az: "Start with the short a in “cat” and feel your throat buzz on z.",
  ham: "Breathe into the a in “cat”. Close your lips and let m hum briefly.",
  mishe: "Use ee as in “see”, then the first sound and vowel of “shed”.",
  che: "Start “chess” and stop before the s. Keep it one short beat.",
  be: "Say the first part of “bed”, stopping before the d.",
  un: "Round your lips for oo like “moon”. Keep the n in the same beat.",
  age: "Use the a in “cat”, then a hard g as in “get” followed by a short eh.",
  bud: "Round your lips for oo as in “food”. Touch your tongue behind your teeth for d.",
  o: "Use just the start of the o in “go”. Keep it light between the words it joins.",
  ke: "Use the start of “kept”, stopping before the p.",
  vali: "Let your lower lip buzz against your top teeth for v. End on a clear lee.",
  kodum:
    "Go from a short, rounded o to the oo in “food”. End with your lips closed.",
  dâre: "Open wide for daa, then tap the r into a short eh.",
  shesh: "Say the sh sound twice, with the e in “bed” between them.",
  "samt-e":
    "Close your lips for m, then say a quick teh to link the next word.",
  yeki: "Start with ye as in “yes”. Say kee like the English word “key”.",
  key: "Rhyme this with “day”. Let the vowel glide and keep it to one beat.",
  ki: "Use the ee in “see”. The whole word sounds like English “key”.",
  biâyin: "Slide from bee into the aa of “father”. Start yeen with a light y.",
  "sâ’at":
    "Say saa, catch your breath lightly, then start at with the short a in “cat”.",
  "ba’d":
    "Use the short a in “cat”. Make a tiny catch before d, all in one beat.",
  "ba’di":
    "Catch the sound briefly after ba, then say dee with the ee in “see”.",
  kheyli:
    "Make kh like the ch in Scottish “loch”, rhyme khay with “day”, then add lee.",
  "barâ-ye":
    "Use a short a in ba, a broad aa in raa, then glide through y into eh.",
  "tu-ye": "Round your lips for too and glide straight into ye as in “yes”.",
  "ru-ye":
    "Tap the r into oo as in “food”, then glide through a light y into eh.",
  "shab-e":
    "Say sha with the a in “cat”. Carry the b into a light eh to join the next word.",
  "mâmânam-e":
    "Give the first two maa sounds space. Use a lighter a in na, then a quick meh.",
  "ketâb-e":
    "Open wide for taa, then carry the b into a quick eh to join the next word.",
  "ghermez-hâ":
    "Keep the z at the end of mez. Breathe out a separate h for haa.",
  "istgâh-e":
    "Keep eest in one beat. Use the hard g of “go” and let the h carry into eh.",
  shanbe:
    "Let your lips start closing for b during the n. You may hear a soft m there.",
  yekshanbe:
    "After yek, let your lips close early on shan as you move into be.",
  now: "Start with n and rhyme with “go”. Keep the vowel glide inside one beat.",
  nowruz:
    "Rhyme the first beat with “go”, then tap your r into the oo in “food”.",
  vankuver:
    "Use the a in “cat” for van. Round your lips for koo and keep both v sounds clear.",
  fârsi: "Let the aa in “father” flow into a light r. Finish with see.",
  bâzâr: "Use the aa in “father” twice and let your voice buzz through z.",
  ghazâ: "Start gh far back in your mouth. Buzz the z as you open into aa.",
  "shoru’":
    "Keep the first o short, then round for oo. You may hear a tiny catch at the end.",
  "râdio-e":
    "Move from dee to a short, round o. Keep the final eh light as you link the next word.",
  "ghâshogh-hâ-ye":
    "Start gh far back. Let air flow freely on the h that starts haa, then glide into ye.",
  niyyat: "Hold the y briefly as you move from ee to the a in “cat”.",
  barmigardam:
    "Tap the r in bar, then try mee and gar together before adding dam.",
  shab: "Use the sh in “shoe” with the short a in “cat”. Close your lips for b.",
  vaght:
    "Keep it to one beat. Make gh far back in your mouth and go straight to t.",
  mikhâm:
    "Keep mee clear, breathe out kh as in Scottish “loch”, then open to aa and close on m.",
  miâm: "Move smoothly from ee to the aa in “father”. Close your lips on m.",
  mikhây:
    "Breathe out kh as in Scottish “loch”, then rhyme the rest of that beat with “eye”.",
  faghat:
    "Give both a sounds the short vowel in “cat”. Make the gh between them far back.",
  bâyad:
    "Start with a wide aa, then use the y and short a in “yam” before the d.",
  bahâr:
    "Keep ba short like the a in “cat”. Let a puff of air lead into a wide aa.",
  to: "Touch your tongue behind your teeth for t. Round your lips briefly for o.",
  tu: "Hold the oo sound as in “food”. The word rhymes with “two”.",
  boro: "Round your lips for both o sounds. Give the r between them one quick tap.",
};

const vowels = {
  â: "open into aa as in “father”",
  a: "use the short a in “cat”",
  i: "spread your lips slightly for ee as in “see”",
  u: "round your lips for oo as in “food”",
  e: "keep the e short as in “bed”",
  o: "round your lips briefly for the start of the o in “go”",
};

export function cue(reading) {
  const word = reading.toLowerCase().replaceAll("'", "’");
  if (Object.hasOwn(coaching, word)) return coaching[word];
  const chunks = syllables(word);
  const sounds = chunks.map(phonetic);
  const last = sounds.at(-1);
  const before = sounds.at(-2);
  if (word.endsWith("-ye"))
    return `Slide from “${before}” into “ye” as in “yes”. Carry that light eh into the next word.`;
  if (word.endsWith("-e"))
    return `Move straight from “${before}” into “${last}”. Keep the final e light, like the e in “bed”.`;
  if (word.endsWith("-st"))
    return `Close “${last}” with s and t together. The st adds no extra beat.`;
  if (word.includes("’")) {
    const [left, right] = word.split("’");
    const next = beats(right)[0];
    if (next && /[aeiouâ]$/.test(left) && /^[aeiouâ]/.test(right))
      return `Give each vowel its own beat. Add a tiny catch just before “${next}”, as in “uh-oh”.`;
    const previous = beats(left).at(-1);
    return `Listen for a tiny catch just after “${previous}”. Keep it brief when you echo the word.`;
  }
  const kh = sounds.find((s) => s.includes("kh"));
  if (kh)
    return `In “${kh}”, let air brush the back of your mouth. Try the ch in Scottish “loch”.`;
  const gh = sounds.find((s) => s.includes("gh"));
  if (gh)
    return `Make the gh in “${gh}” far back in your mouth. Keep the g and h together as one sound.`;
  const ow = sounds.find((s) => s.includes("ow"));
  if (ow)
    return `In “${ow}”, let ow glide like the vowel in “go”. Keep it in one beat.`;
  const ey = chunks.find((s) => s.endsWith("ey") || /ey[^aeiouâ]/.test(s));
  if (ey)
    return `In “${phonetic(ey)}”, glide through ay as in “day”. Keep it in one beat.`;
  if (word.endsWith("ây"))
    return `Open wide for aa in “${last}” and glide toward ee, like “eye” in one beat.`;
  const doubled = word.match(/([bdflmnprstv])\1/);
  if (doubled)
    return `Hold the ${doubled[1]} sound a little longer where the letters meet, then release into the next vowel.`;
  if (word.startsWith("miâ") || word.startsWith("biâ"))
    return `Glide from “${sounds[0]}” to “${sounds[1]}” with just a hint of y between the vowels.`;
  if (word.endsWith("ye"))
    return `Slide from “${before}” into “ye”. Use the start of “yes” and stop before s.`;
  if (word.endsWith("e"))
    return `Make the e in “${last}” audible. Give it the short vowel in “bed”.`;
  if (word.endsWith("in") || word.endsWith("im"))
    return `Use a clear ee as in “see” for “${last}”. Close on ${word.at(-1)} without adding a vowel.`;
  if (word.endsWith("am"))
    return `In “${last}”, open to the short a in “cat” and close your lips gently for m.`;
  const special = sounds.find((s) => /zh|ch|sh/.test(s));
  if (special) {
    if (special.includes("zh"))
      return `Let the zh in “${special}” buzz like the middle sound of “measure”.`;
    if (special.includes("ch"))
      return `Use the ch in “chin” for “${special}”. Let the air go all at once.`;
    return `Use the sh in “shoe” for “${special}”. Let the air flow past your tongue.`;
  }
  const cluster = word.match(/([bcdfghjklmnprstvz]{2})$/);
  if (cluster)
    return `Keep the ${cluster[1]} in “${last}” together. Finish both sounds in the same beat.`;
  // Give the learner one vowel to focus on. For longer words, move past
  // highly familiar prefixes to the sound inside the word.
  const target = chunks.length > 1 && /^(mi|be|na|ne)$/.test(chunks[0]) ? 1 : 0;
  const vowel = chunks[target]?.match(/[aâeiou]/)?.[0];
  return vowel
    ? `For “${sounds[target]}”, ${vowels[vowel]}.`
    : "Listen once, then echo the word.";
}
