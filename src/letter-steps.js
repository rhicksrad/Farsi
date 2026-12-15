// Practise reading a word the learner has already heard. The first volume
// groups common letters by shape. Later ones focus on endings and context.
// In teaching order: the exact written token, letters to notice, meaning
// in the scene, reading clue, and occasionally another alphabet example.
import { alphabet, lessons } from "./course.js";
import { align, phonetic } from "./readings.js";
import { esc, fa, icon } from "./ui.js";

// prettier-ignore
const steps = [
  // 1–5 · Start at the right. Look for breaks, tails and dots.
  ["سلام","سلام","hello","Start on the right with s. Supply the short a before l. The tall alef gives aa and breaks the join before m."],
  ["من","من","I","The m you saw alone at the end of salaam joins here. The bowl with one dot above is n. Supply a short a between them."],
  ["میز","یز","table","Start with m again. Two dots below the next stroke mark ye, here ee. The curved final stroke with one dot above is z."],
  ["چای","چی","tea","Three dots below a scoop give ch. At the far left, Persian ye has lost its dots. Glide from aa into a y sound to make chai. Compare chai-ee in lesson 1."],
  ["شما","ش","you, politely","The letter seen at the start of salaam has three teeth. Add three dots above those teeth for sheen, the sh in shomaa."],
  // 6–10 · Similar outlines, different dots.
  ["چند","ند","how many","The ch from chai joins n. One dot sits above n. The final bent stroke is d. Read a short a after ch."],
  ["برنج","بج","rice","Start with one dot below for b. The final scoop has one dot below for j. Three dots on that scoop gave you ch in chai."],
  ["کجان","ک","where they are from","The long stroke over the first letter belongs to kaaf, k. Find j from rice next, then aa and n."],
  ["زرد","زر","yellow","The first two curves look almost alike. One dot gives z, no dot gives r. Both break the join to the left. Three dots would give zh, like the s in ‘measure’.","ژ"],
  ["بیست","ت","twenty","One dot below for b, two below for ee, then the teeth of s. At the left edge, two dots above the bowl give t."],
  // 11–15 · Some letters join on one side only.
  ["بازار","ازر","market","Alef can receive a join from the right, then stops. Trace the gaps after aa and z. The spaces inside baazaar still belong to one word."],
  ["پیاده","په","getting off","Three dots below a short stroke give p. The last little loop is he. Here it supplies the final e in peeyaade."],
  ["چپ","چپ","left","Both letters have three dots below. The deep scoop gives ch and the shallow bowl gives p. The short a between them is unwritten."],
  ["نگه","گه","keep, in ‘stop here’","Look for the extra bar on gaaf. That bar turns the k shape into g. The last he in negah supplies a real h this time."],
  ["فارسی","ف","Persian","A small head with one dot above gives f. The sweeping tail at the left is ye again, this time pronounced ee."],
  // 16–20 · Recover unwritten vowels from context.
  ["نه","ه","nine","This spelling also meant ‘no’ in lesson 1. The opening hours tell you to read noh. At the café you heard na."],
  ["آزادی","آ","you’re free","The wave over the first alef signals aa at the start. Then read z, aa, d and ee. The gaps are all inside one word."],
  ["ساعت","ع","time on the clock","Eyn is tucked between alef and te. Listen for a small catch between aa and a. Your sound guide marks it with an apostrophe."],
  ["خواهرم","خو","my sister","The dot above the scoop signals kh. In this word the vaav after kh is silent. Go straight from kh to aa."],
  ["منتظر","ظ","waiting","A tall stem and a small loop with a dot above give another z sound. Remember the plain curved ze in zard."],
  // 21–25 · Here the same symbol can play different roles.
  ["سبز","ب","green","Find the dot below b as it joins on both sides. This time the missing vowel is a short a after s."],
  ["پیانو","یو","piano","Ye has two dots under the joined form. Slide from ee into aa. The final vaav sounds like o."],
  ["تو","و","you, to one friend","Here vaav sounds like o. This same spelling in lesson 22 meant ‘in’ and sounded like too. Check which job it does."],
  ["خوبی","خو","good, describing the smell","In ‘my sister’ the vaav after kh was silent. Here it gives the oo of khoob. A final ye adds ee."],
  ["قفسه","قف","shelf, linked to ‘full’","Compare the first two heads. Two dots give qaaf, a deep gh sound, and one dot gives fe, f. The dotted gheyn in the example below also gives gh.","غ"],
  // 26–30 · Different letters can share a sound.
  ["صدام","ص","my voice","The wide, flat loop at the start is saad. It sounds like the s in salaam. Add the final m to sedaa for ‘my voice’."],
  ["کیک","ک","cake","Compare the two kaafs at the edges. Both are k. Read the middle ye as the vowel in ‘day’."],
  ["مثل","ث","like, introducing an example","Three dots over a short stroke mark se. It gives the same s sound as seen in salaam and saad in sedaam."],
  ["صفر","صف","zero","Find the wide loop of saad again. It joins to the single dotted head of fe. Supply a short e after s."],
  ["شمارهٔ","ه","number, linked to what follows","Look for the tiny sign above final he. It tells you to add a linking ye sound before the next word."],
  // 31–35 · Resolve a word in pieces.
  ["ونکوور","و","Vancouver","Three vaavs in one name. Read the first as v. After k, the two vaavs give oo and v in that order."],
  ["قطارتون","قط","your train","The first head with two dots gives gh. After it comes the tall loop of taa, another t spelling. The ending toon means ‘your’."],
  ["عوض","ض","change, as part of ‘change seats’","The wide loop of saad gains a dot to become zaad. Here it sounds like z. The middle vaav sounds like v."],
  ["ترجیح","ح","preference","Find the deep scoop without dots at the left. This he sounds like h. Give the ye before it a full ee."],
  ["اتاق","ق","room","An initial alef can carry a short vowel. Here supply o at the start and hear the two-dotted qaaf as gh at the very end."],
  // 36–40 · Find familiar shapes in new contexts.
  ["دریا","دی","sea","Daal and re each break the join to the left. The last two letters stay joined. Hear ye as a y leading into aa."],
  ["ورزشگاه","وگ","stadium","Read through the breaks after v, r and z. The double bar of gaaf starts the final gaah, a common ending for a place."],
  ["بردیم","یم","we won","Start with b and supply o. Look for the final ee and m. Together they tell you the whole group won."],
  ["گذاشتم","ذ","I left, as in ‘left behind’","A dot over the bent shape of daal turns it into zaal. This is the fourth spelling of the z sound in the lessons. This one belongs to gozaashtam."],
  ["کیفت","فت","your bag","Find k, ee and f, then t at the left. Supply a short e before t for ‘your’. Compare keefam, ‘my bag’, in the previous lesson."],

  // 41–45 · Find the person at the edge of a word.
  ["می‌بینمت","مت","I see you","Read mee + been + am + et. The last two letters tell you about two people. The m tells you who sees, the t who is seen."],
  ["بزنم","م","I should press","Cover the final m and you have bezan, ‘press’. Put it back and supply a short a for ‘which button should I press?’"],
  ["بالاش","ش","its top","Read baalaa first, then attach sh directly to the second aa. That one letter points back to the painting."],
  ["لحظه","حظ","moment","Hear the h of he and the z of zaa right beside each other. The last he plays a different part, giving a short e."],
  ["برات","ت","for you","A full baraa-ye to contracts to baraat. The last letter is all that remains of the word for ‘you’."],
  // 46–50 · Catch links, compounds and endings.
  ["نوروز","و","Nowruz","Read the two vaavs differently in one word. The first ends now, ‘new’, with an ow glide. The second gives oo in rooz, ‘day’."],
  ["ماهیه","یه","it’s fish","Find maahee first. A y sound bridges the last ee and the spoken e for ‘is’. Say maahee-ye in one breath."],
  ["ته‌دیگ","هد","crispy rice","The small break separates tah, ‘bottom’, from deeg, ‘pot’. Say the h at the end of tah before starting d."],
  ["کوکوسبزی","کو","herb frittata","Find the same two letters twice. Both vaavs give oo in kookoo. Finish with sabzee, ‘herbs’."],
  ["معمولاً","اً","usually","The doubled mark over final alef gives an. Recognize it from lotfan, ‘please’. Keep the little catch after ma."],
  // 51–55 · Work out what familiar phrases have become.
  ["یکشنبه","یک","Sunday","Find shanbe, ‘Saturday’, on the left. Attach yek to its right. Read the whole weekday with no extra linking vowel."],
  ["می‌رسم","م","I’ll arrive","The first m belongs to the prefix mee. The last belongs to am for ‘I’. The time you just heard puts this in the future."],
  ["رودخونه","ون","river","Listen for the everyday oon sound in roodkhoone. In the more formal roodkhaane, you will hear aan instead."],
  ["خونهٔ","ه","home, linked to ‘my’","The small sign above the last he tells you to link khoone to man with ye. Compare the ending on ‘number’ in lesson 30."],
  ["قرارمون","مون","our arrangement","At the left end, read m + oo + n as one piece. Attach moon to gharaar to say whose arrangement this is."],
  // 56–60 · Compare endings that change a sentence.
  ["بیسته","ه","it’s twenty","Recognize beest from lesson 10. The last he adds the spoken e for ‘is’, so a single word confirms the street number."],
  ["دوم","و","second","See do, ‘two’, at the start? For the floor number the vaav does a different job. Hold the v sound in dovvom."],
  ["دهه","ه","it’s ten","The first he gives the h in dah. The second gives e for ‘is’. Here the apartment number tells you to read ‘it’s ten’. You might see the same spelling for ‘decade’."],
  ["راستش","ش","to be honest","Compare raaste, ‘it’s on the right’, with raastesh, ‘to be honest’. The three dots over the final letter change the meaning."],
  ["بذارمش","مش","I should leave it","The zaal gives z. Then find the two endings after bezaar. Say am for ‘I’ and esh for the parcel."],
  // 61–65 · Work backwards from a familiar ending.
  ["یادمه","مه","I remember","Start with yaad, ‘memory’. The final m and he give am + e. Read this compact group as ‘I remember’."],
  ["مغازه‌ست","غ","it’s a shop","The dot above eyn makes gheyn. In Iranian Persian it often sounds like qaaf. The letters after the gap add ‘is’.","ق"],
  ["می‌رفتم","رفتم","I used to go","Read raftam at the left end first. Then put mee in front. With ‘every Friday’, that extra piece tells you it was a habit."],
  ["پخشش","ش","playing it","Two sheens, six dots. The first ends pakhsh, ‘playing’. The second adds esh for the music. Supply the short e between them."],
  ["یادشه","شه","he remembers","Compare yaadam-e in lesson 61. Here esh replaces am. Find the three dots over the letter that tells you someone else remembers."],
  // 66–70 · Extend a noun, one piece at a time.
  ["صندلی‌ها","ها","seats","Read sandalee, then add haa for more than one seat. The narrow gap keeps the final ye in its sweeping, dotless form."],
  ["بلیت‌هاتون","تون","your tickets","Split it into beleet, haa and toon. Read the ticket first, the plural next and the polite owner last."],
  ["بلیت‌هامون","مون","our tickets","Compare the tickets in the last lesson. Change just the t of toon to m. Now the tickets belong to us."],
  ["سرمه‌ای","ای","navy blue","An ending ee follows sorme. The gap after he keeps the color word easy to recognize. Say sorme and ee together."],
  ["جیبش","ش","its pocket","Jeeb means pocket. The last sheen adds esh. Although you hear a short e before sh, the script needs only one extra letter."],
  // 71–75 · Read invitations and poetry clues.
  ["بفرمایین","ین","please come in","At the left edge, look for een. A more formal spelling ends in eed. In the doorway this polite invitation means ‘come in’."],
  ["طولانی‌ترین","ترین","longest","Start with toolaanee, ‘long’. Across the little gap, tareen gives the strongest comparison, ‘longest’."],
  ["کم‌رنگ‌تر","تر","weaker, for tea","Spot kam, ‘little’, and rang, ‘color’. Add tar for comparison. In a tea order this requests a lighter brew."],
  ["حافظه","ظ","it’s Hafez","The tall, dotted z ends the poet’s name. Read the last he as ‘is’. The book in the dialogue tells you this is Hafez."],
  ["بیتی","ی","a verse","Ye does two jobs. The first belongs to the glide in bayt, ‘verse’. The second gives the ee that makes this ‘a verse’."],
  // 76–80 · Look for vocabulary inside longer words.
  ["پنجره‌ست","ست","is by the window","Recognize panjere from lesson 3. The two letters after the small break stand for ‘is’. Kenaar-e before it supplies ‘by’."],
  ["شخصیت‌ها","ص","characters","Read sh, kh and s in that order. The s comes from wide-looped saad. Haa tells you the game has several characters."],
  ["ساختم","م","I made","Compare saakhtee in the question. Swap the final ee for am. A single written m identifies the maker as you."],
  ["ناپدید","نا","out of sight","Spot naa at the right. It reverses the meaning of padeed, ‘visible’. In the game the words disappear."],
  ["میارمش","مش","I’ll bring it","This is the same pair of endings you saw on ‘leave it’ in lesson 60. Find am and esh after meeyaar. Here esh refers to the laptop."],

  // 81–85 · From the written form to spoken action.
  ["نمی‌تونیم","نم","we can’t","Look for the negative n on the right and the m of ‘we’ on the left. Written nemeetavaaneem often contracts to nemeetooneem."],
  ["سریع‌تره","تره","he’s faster","Across the narrow break after saree’, read tar + e for ‘more’ + ‘is’. The person he outruns comes earlier in the line."],
  ["ازش","ش","past him","In a fuller phrase you could say az oo. Here just add esh to az. Read the three dots over the last letter as sh."],
  ["می‌دوه","و","he’s running","The vaav sounds like v here. Start with mee, supply a after d and finish with ve. The preceding daare puts the action in progress."],
  ["زدیم","یم","we scored, with gol","Read zad + eem. The ending tells you ‘we’. Gol before this verb turns the idea of hitting into scoring a goal."],
  // 86–90 · Prices, parts and comparisons.
  ["کیلویی","یی","per kilo","Two copies of ye follow vaav. Glide from oo into y, then ee. Look for that ending on a label giving the price per kilo."],
  ["کم‌وبیش","و","more or less","Find kam, ‘less’, and beesh, ‘more’. The middle vaav gives the connecting o. English puts the two ideas in the other order."],
  ["نصفشون","شون","half of them","Find nesf first. The last three letters give shoon. Supply e between nesf and shoon to point back to the pears."],
  ["نداشته","ن","without, in ‘if we don’t have’","Compare daashte in the earlier line. One extra letter on the right supplies na and reverses the condition."],
  ["مهم‌تره","تره","matters more","Read mohem before the break. Then use tar + e, the ending from ‘he’s faster’. A change of topic leaves the comparison intact."],
  // 91–95 · Read a problem and its fix.
  ["قطع","ع","cutting out","The final letter is eyn. You may hear a slight catch after t. Compare the restart of the sound in the next word, vasl."],
  ["نزنی","ن","you don’t, as in ‘don’t touch’","Start with na. A final ye gives ee for ‘you’. With dast before it, this verb means to touch."],
  ["بلندگو","گو","speaker","Find boland, ‘loud’, followed by goo. Here the double bar gives g and the vaav supplies oo. Read the two parts as one object."],
  ["انگشتت","تت","your finger","Angosht ends in t. Another t adds ‘your’. Supply the unwritten e between those two letters, just as you did with sh in pakhshesh."],
  ["بالاتر","تر","higher","You can recognize tar without a visible half-space. Find both tall alefs of baalaa first. The second already breaks the join."],
  // 96–100 · Follow a story across time.
  ["می‌خریدم","م","I was buying","Compare khareedam, ‘I bought’. The mee prefix and the earlier daashtam tell you what was in progress."],
  ["اسمم","مم","my name","The first m ends esm. The second supplies am for ‘my’. Pronounce the short a between the two even though no vowel is written."],
  ["بودین","ین","you were","The spoken ending een corresponds to eed in boodeed. Compare boodeem in the answer. Only the last letter changes."],
  ["کاغذی","غذ","made of paper","Read kaaghaz first. Gheyn supplies gh and the dotted daal gives z. Final ee turns ‘paper’ into a description of the boat."],
  ["می‌خرید","د","she was buying","Compare the ending of ‘I was buying’ in lesson 96. Drop the last m for this buyer. The sentence supplies the gender."],
  // 101–105 · Messages and official notices.
  ["کتابخونه","خونه","library","Read ketaab, ‘book’, joined to khoone, ‘house’. A sign will often use the fuller written ketaabkhaane."],
  ["است","ست","is, on the sign","A printed notice often spells out ast. You have heard this shrink to e after a consonant and st after a vowel."],
  ["چهارشنبه","شنبه","Wednesday","Find the familiar shanbe ending. Before it, read chahaar as the two syllables cha and haar. This weekday starts with ‘four’."],
  ["سایتشون","شون","their website","Read saayt as the borrowed word ‘site’. Then use the eshoon from ‘half of them’ in lesson 88. Here it means ‘their’."],
  ["بفرست","ب","send it","Start with be and finish with ferest. Compare beferestam in the question. Dropping am makes this a request to a friend."],
  // 106–110 · Organize a game night.
  ["ذهنتونه","تونه","is on your mind","Find zehn, ‘mind’. Add etoon, ‘your’, and the final e for ‘is’. The initial dotted daal gives z."],
  ["نقاشی","ق","drawing","One qaaf can represent a doubled consonant. Hold the deep gh through the middle of naghaashee. A doubling mark is usually omitted."],
  ["عصرهای","های","evenings, linked to Friday","The critical ye is the last letter. It adds the sound linking the plural asrhaa to jom’e. Say asrhaa-ye jom’e together."],
  ["حداکثر","ث","at most","The three dots above the short stroke give s again, just as in mesl. Hear this group as hadd-e aksar, with an unwritten e link."],
  ["می‌بینیمتون","تون","we’ll see you","Return to the video call in lesson 41. Here the ending eem gives ‘we’. Add toon to address your guest politely."],
  // 111–115 · Courtesy in writing and speech.
  ["بفرمایید","ید","please, as you invite someone in","Look at the final daal. Here you hear the careful eed. Compare the invitation ending in een back in lesson 71."],
  ["تعارف","ع","a ritual offer","Let the eyn mark a small separation between the short a and long aa. Say ta’aarof slowly, then at the speaker’s pace."],
  ["می‌مونید","ید","will you stay","This mixes a conversational moon with the careful ending eed. The fuller spelling of the verb gives meemaaneed. The rising tone asks a question."],
  ["خوشمزه","خو","delicious","The opening letters look like the start of khoob, ‘good’. In khosh, read a short o. Then add maze, ‘taste’."],
  ["دفعهٔ","ه","time, in ‘next time’","The small sign above the final he adds the link to ba’d, ‘next’. Keep the brief catch inside daf’e separate from that link."],
  // 116–120 · Read back through the book.
  ["اومدید","او","you came, in ‘welcome’","In formal writing, aamadeed starts with aa. Here the initial alef and vaav give oo. The final eed keeps the welcome polite."],
  ["خانوادگی‌مون","مون","our, describing family gatherings","Find khaanevaade, ‘family’. Its adjective ends in gee. Across the small break, moon adds the family connection to us."],
  ["نمی‌شنویم","و","we can’t hear","Start with ne + mee. In shenaveem the vaav is v, followed by the eem of ‘we’. The whole group reports the sound problem."],
  ["دلتنگی","دل","longing","Read del, ‘heart’, then tang, ‘tight’, then ee. Two unwritten short vowels and one written ee help you name the ache of missing someone."],
  ["چایی","یی","tea","Back at the café. Read ch and aa, then let the first ye glide into the final ee. Compare the shorter chai from lesson 4."],
];

// Index the words encountered so far, including their contextual vowels.
// No clips, dictionary data, or future chapters need loading for an exercise.
const letter = new Map(alphabet.map((item) => [item.letter, item]));
const inventory = [];
function words(id) {
  return (inventory[id] ??= lessons[id].lines.flatMap(([, script, reading]) =>
    align(script, reading).map(([token, say]) => ({
      word: token.replace(/[!؟،.؛«»]/gu, ""),
      say,
      sound: phonetic(say),
    })),
  ));
}

function bare(script) {
  return script.replace(/[\u200c\p{Mark}]/gu, "");
}

// Listen to a pair when the lesson explains a particular contrast. These
// are the available recordings, even where the same spelling sounds different.
const compareWith = new Map([
  [4, "chai-ee"],
  [16, "na"],
  [23, "too"],
  [40, "keefam"],
  [42, "bezan"],
  [46, "rooz"],
  [51, "shanbe"],
  [56, "beest"],
  [57, "do"],
  [58, "dah"],
  [59, "raaste"],
  [65, "yaadame"],
  [66, "sandalee"],
  [67, "beleet"],
  [68, "beleethaatoon"],
  [78, "saakhtee"],
  [89, "daashte"],
  [98, "boodeem"],
  [100, "meekhareedam"],
  [105, "beferestam"],
  [111, "befarmaayeen"],
  [120, "chai"],
]);

function alternatives(target, id) {
  const contrast = compareWith.get(id + 1);
  const original = target.sound.replace(/[-'’]/g, "");
  // Prefer genuinely similar, previously heard forms over invented spellings.
  const best = new Map();
  for (let lesson = id; lesson >= 0; lesson--) {
    for (const term of words(lesson)) {
      const { word, sound } = term;
      const key = sound.replace(/[-'’]/g, "");
      if (
        (word === target.word && sound !== contrast) ||
        key === original ||
        best.has(key)
      )
        continue;
      const score =
        (sound === contrast ? 100 : 0) +
        (word[0] === target.word[0] ? 4 : 0) +
        (word.at(-1) === target.word.at(-1) ? 3 : 0) +
        (lesson === id ? 2 : 0) -
        Math.abs(word.length - target.word.length);
      best.set(key, { term, score });
    }
  }
  const ordered = [...best.values()].sort((a, b) => b.score - a.score);
  const first = ordered[0].term;
  const second = ordered.find(({ term }) => term.word !== first.word).term;
  return [first, second];
}

export function readingTask(id) {
  const [word, focus, meaning, why, contrast] = steps[id];
  const target = words(id).find((term) => term.word === word);
  const options = alternatives(target, id);
  // Keep the three alternatives in place when the display is redrawn.
  const position = [1, 0, 2, 0, 2, 1, 2, 1, 0, 1, 2, 0][id % 12];
  options.splice(position, 0, target);
  return { target, focus, meaning, why, contrast, options };
}

function pieces({ target, focus }) {
  const letters = [...bare(target.word)];
  const cue = bare(focus);
  const start = bare(target.word).lastIndexOf(cue);
  // A focus can also name several separated letters to contrast.
  const selected = (char, i) =>
    start < 0 || cue.length === 1
      ? cue.includes(char)
      : i >= start && i < start + cue.length;
  return letters
    .map((char, i) => {
      const name = letter.get(char === "آ" ? "ا" : char).name;
      return `<span${selected(char, i) ? ' class="lit-focus"' : ""}><bdi lang="fa" dir="rtl">${char}</bdi><small dir="ltr">${esc(phonetic(name))}</small></span>`;
    })
    .join("");
}

function extra(char) {
  if (!char) return "";
  const item = letter.get(char);
  return `<button class="lit-example" type="button" data-audio="${item.id}">${icon("Volume2", 18)} Compare ${fa(item.fa, item.say)} <span>${esc(item.en)}</span></button>`;
}

export function letterStep(id) {
  const task = readingTask(id);
  const { target, options, meaning, why, contrast } = task;
  const stage = ["Letters and sounds", "Words in pieces", "Reading in context"][
    Math.floor(id / 40)
  ];
  return `<details class="letter-step">
    <summary>${icon("BookOpen", 19)} <span>Read the script<small>${stage}</small></span>${icon("ChevronDown", 17)}</summary>
    <div class="lit-body">
      <p>Which reading means “${esc(meaning)}” in this conversation?</p>
      <button class="lit-target" type="button" data-term="${esc(target.say)}">
        <bdi lang="fa" dir="rtl">${esc(target.word)}</bdi>
        <span>${icon("Volume2", 17)} <span class="lit-prompt">Hear a hint</span><span class="lit-sound" hidden>${esc(target.sound)}</span></span>
      </button>
      <div class="lit-choices" role="group" aria-label="Choose the reading">
        ${options
          .map(
            ({
              word,
              sound,
              say,
            }) => `<button type="button" data-term="${esc(say)}" data-reading="${say === target.say ? "match" : "other"}">
          <bdi lang="fa" dir="rtl" hidden>${esc(word)}</bdi><span>${esc(sound)}</span>
        </button>`,
          )
          .join("")}
      </div>
      <p class="lit-feedback" role="status"></p>
      <div class="lit-answer" hidden>
        <div class="lit-label">Letter names · Start on the right</div>
        <div class="lit-strip" dir="rtl">${pieces(task)}</div>
        <p>${esc(why)}</p>
        ${extra(contrast)}
        <button class="lit-reset" type="button">${icon("RotateCcw", 15)} Try again</button>
      </div>
    </div>
  </details>`;
}

export function mountLetterStep(root) {
  const card = root.matches?.(".letter-step")
    ? root
    : root.querySelector(".letter-step");
  if (!card || card.dataset.ready) return;
  card.dataset.ready = "true";
  const target = card.querySelector(".lit-target");
  const choices = card.querySelectorAll("[data-reading]");
  const answer = card.querySelector(".lit-answer");
  const feedback = card.querySelector(".lit-feedback");
  function guide(shown) {
    card.querySelector(".lit-prompt").hidden = shown;
    card.querySelector(".lit-sound").hidden = !shown;
  }
  target.addEventListener("click", () => guide(true));
  for (const button of choices) {
    button.addEventListener("click", () => {
      if (!answer.hidden) return;
      if (button.dataset.reading === "match") {
        guide(true);
        button.classList.add("lit-correct");
        for (const item of choices) item.querySelector("bdi").hidden = false;
        answer.hidden = false;
        feedback.textContent = "That’s it. Tap any word to compare the sounds.";
      } else {
        const wrong = button.querySelector("bdi");
        wrong.hidden = false;
        button.classList.add("lit-other");
        feedback.textContent =
          wrong.textContent === target.querySelector("bdi").textContent
            ? "Both readings use those letters. Check the meaning in this scene, then try again."
            : "Compare the spelling you picked with the word above. Try again or hear a hint.";
      }
    });
  }
  card.querySelector(".lit-reset").addEventListener("click", () => {
    guide(false);
    for (const item of choices) {
      item.classList.remove("lit-correct", "lit-other");
      item.querySelector("bdi").hidden = true;
    }
    answer.hidden = true;
    feedback.textContent = "";
    target.focus();
  });
}
