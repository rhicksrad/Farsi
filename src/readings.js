import { numbers } from "./numbers.js";

// Each override concerns written word boundaries, not pauses in the dialogue.
const grouped = {
  "ده و نیم چطوره؟": "dah o nim chetore",
  "به‌زور. یه کم بلندتر، لطفاً.": "be-zur ye kam bolandtar lotfan",
  "یه‌طرفه یا رفت و برگشت؟": "ye-tarafe yâ raft o bargasht",
  "رفت و برگشت. یکشنبه برمی‌گردم.": "raft o bargasht yekshanbe barmigardam",
  "سبزی‌پلو با ماهیه.": "sabzi-polo bâ mâhiye",
  "پس یه کم کوکوسبزی بردارین.": "pas ye kam kuku-sabzi bardârin",
  "اگه می‌تونی، تخته‌نرد رو هم بیار.": "age mituni takhte-nard ro ham biyâr",
  "نه، همون‌جا بهتره.": "na hamun-jâ behtare",
  "اون‌وقت درست کار می‌کنه.": "un-vaght dorost kâr mikone",
  "به‌علت تعمیرات تعطیل است.": "be-ellat-e ta'mirât ta'til ast",
  "حداکثر یه ساعت. بازی رو خودمون میاریم.":
    "hadd-e-aksar ye sâ'at bâzi ro khodemun miyârim",
  "به‌خاطر صدای فواره‌ست؟": "be-khâter-e sedâ-ye favvâre-st",
  "به‌جای نامه؟": "be-jâ-ye nâme",
  "دم در می‌بینمت، دیر نکنی‌ها!": "dam-e dar mibinamet dir nakoni-hâ",
  "اگه می‌شه تخته‌نرد رو بیارین تا یه دست بازی کنیم.":
    "age mishe takhte-nard ro biyârin tâ ye dast bâzi konim",
  "جوابو لو ندی‌ها!": "javâbo low nadi-hâ",
  "یه وقت به زحمت نیفتیا!": "ye vaght be zahmat nayofti-â",
  "به‌به، چه عجب از این ورا!": "bah-bah che ajab az in varâ",
};

// Give each number the same word-by-word cues in listening, search and
// practice. The recorded link after si has a y glide. Never override نه
// in a dialogue, where it can mean "no" (na) rather than "nine" (noh).
for (const { fa, say } of numbers) {
  const reading = say
    .replace(/^si o /, "si yo ")
    .replace(/\b(do|se)$/, "$1h");
  if (reading !== say) grouped[fa] = reading;
}
export const fixed = {
  "در کافه": "dar kâfe",
  "در بازار": "dar bâzâr",
  "پیدا کردن راه": "peydâ kardan-e râh",
  "برنامهٔ آخر هفته": "barnâme-ye âkhar-e hafte",
  "دور پیانو": "dowr-e piyâno",
  "تماس پر از خش‌خش": "tamâs-e por az khesh-khesh",
  "عوض کردن قطار": "avaz kardan-e ghatâr",
  "بعد از بازی": "ba’d az bâzi",
  "تماس تصویری": "tamâs-e tasviri",
  "ناهار بهاری": "nâhâr-e bahâri",
  "یکشنبه کنار رودخونه": "yekshanbe kenâr-e rudkhune",
  "دم در": "dam-e dar",
  "بلیت آبی": "belit-e âbi",
  "ردیف آخر": "radif-e âkhar",
  "شب شعر": "shab-e she’r",
  "باشگاه شطرنج": "bâshgâh-e shatranj",
  "نیمهٔ دوم": "nime-ye dovvom",
  "یه جعبه گلابی": "ye ja’be golâbi",
  "یه دکمهٔ بهتر": "ye dokme-ye behtar",
  "بساط گل‌فروش": "basât-e golforush",
  "شایعه‌ای دربارهٔ کتابخونه": "shâye’e-i darbâre-ye ketâbkhune",
  "یه میز برای بازی": "ye miz barâ-ye bâzi",
  "یه شب ایرانی": "ye shab-e irâni",
  "دو تا چایی، برداشت اول": "do tâ châyi bardâsht-e avval",
  "چرا قنات؟": "cherâ ghanât",
  "یه میان‌بُر برای نون": "ye miyânbur barâ-ye nun",
  "بارون، برداشت دوم": "bârun bardâsht-e dovvom",
  "مرخصی با حقوق": "morakhkhasi bâ hoghugh",
  "بذارین روشن بمونه": "bezârin rowshan bemune",
  چای: "chây",
  چایی: "châyi",
  سلام: "salâm",
  "آفرین!": "âfarin",
  "پایه‌ای یه چایی بزنیم؟": "pâye-i ye châyi bezanim",
  بازی: "bâzi",
  خانه: "khâne",
  خونه: "khune",
  "نوبت شماست. به انگلیسی بگویید.": "nowbat-e shomâst be englisi beguyid",
  "ا د ذ ر ز ژ و": "alef dâl zâl re ze zhe vâv",
  آ: "â",
  ا: "alef",
  س: "sin",
  ل: "lâm",
  م: "mim",
  این: "in",
  و: "o",
  سیب: "sib",
  منو: "mano",
  می‌بینمت: "mibinamet",
  بزنم: "bezanam",
  بزن: "bezan",
  چپ: "chap",
  بالاش: "bâlâsh",
  پایین: "pâyin",
  پایینش: "pâyinesh",
  "گیر کرد": "gir kard",
  برات: "barât",
  "برای تو": "barâ-ye to",
  برام: "barâm",
  "روز اول بهار": "ruz-e avval-e bahâr",
  بشینیم: "beshinim",
  "بهش می‌گن": "behesh migan",
  ته: "tah",
  دیگ: "dig",
  دارین: "dârin",
  بردارین: "bardârin",
  داری: "dâri",
  بردار: "bardâr",
  "می‌ریم دیدن": "mirim didan-e",
  شنبه: "shanbe",
  یکشنبه: "yekshanbe",
  دوشنبه: "doshanbe",
  "شش و نیم": "shesh o nim",
  لب: "lab",
  "لب رودخونه": "lab-e rudkhune",
  "لب دریا": "lab-e daryâ",
  اگه: "age",
  چی: "chi",
  باشه: "bâshe",
  بسته: "baste",
  قرارمون: "gharâremun",
  شطرنج: "shatranj",
  کی: "ki/key",
  "برای کی": "barâ-ye ki",
  دو: "do",
  دوم: "dovvom",
  "واحد دو": "vâhed-e do",
  طبقه: "tabaghe",
  سه: "se",
  سوم: "sevvom",
  "فکر کنم": "fekr konam",
  پایینی: "pâyini",
  بالایی: "bâlâyi",
  راست: "râst",
  راستش: "râstesh",
  بهشون: "beheshun",
  به: "be",
  "بهشون زنگ می‌زنم": "beheshun zang mizanam",
  "لای کتاب": "lâ-ye ketâb",
  از: "az",
  بود: "bud",
  مغازه: "maghâze",
  رفتم: "raftam",
  می‌: "mi-",
  می‌رفتم: "miraftam",
  "هر جمعه": "har jom’e",
  یادمه: "yâdame",
  یادته: "yâdete",
  "منو یاد": "mano yâd",
  می‌ندازه: "mindâze",
  تا: "tâ",
  "دو تا": "do tâ",
  بلیت: "belit",
  بفرمایین: "befarmâyin",
  بلیت‌هامون: "belithâmun",
  رو: "ro",
  "جا گذاشتم": "jâ gozâshtam",
  جا: "jâ",
  "پیداش کردین": "peydâsh kardin",
  پیدا: "peydâ",
  همین‌جا: "haminjâ",
  همون‌جا: "hamunjâ",
  طولانی‌ترین: "tulânitarin",
  شب: "shab",
  مهم‌ترین: "mohemtarin",
  پررنگ: "porrang",
  کم‌رنگ: "kamrang",
  "فال حافظ": "fâl-e hâfez",
  "نیت کنین": "niyyat konin",
  کنین: "konin",
  کن: "kon",
  مشاعره: "moshâ’ere",
  "اشکالی نداره": "eshkâli nadâre",
  "یکی از دوستام": "yeki az dustâm",
  اسمش: "esmesh",
  "هر دومون": "har domun",
  "هر دوتون": "har dotun",
  داریم: "dârim",
  برای: "barâye",
  "یاد گرفتن": "yâd gereftan",
  می‌دم: "midam",
  "با من": "bâ man",
  "چای با من": "chây bâ man",
};
export function align(text, guide = fixed[text]) {
  const reading = grouped[text] ?? guide;
  if (!reading) return [];
  const words = text.trim().split(/\s+/);
  const sounds = reading
    .toLowerCase()
    .replace(/[.,?!«»…]/g, "")
    .trim()
    .split(/\s+/);
  if (words.length !== sounds.length)
    throw Error("Unaligned sound guide: " + text);
  return words.map((word, i) => [word, sounds[i]]);
}
// Plain-keyboard vowel aids. The full sentence retains the book’s transliteration.
const respell = {
  châyi: "chai-ee",
  chây: "chai",
  â: "aa",
  i: "ee",
  u: "oo",
  ey: "ay",
};
export function phonetic(str) {
  return str
    .toLowerCase()
    .replace(/châyi|chây|ey(?![aeiouâ])|[âiu]/g, (match) => respell[match]);
}
export const soundGuide = (w) =>
  align(w.fa, w.say)
    .map(([, sound]) => phonetic(sound))
    .join(" ");
