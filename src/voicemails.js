// Arash speaks to Ryan as a friend. A fresh message for each chapter.
// Each sentence has an English meaning, spoken Persian and an aligned reading.
const message = (lines, gist, options, correct, detail, answer) => ({
  lines,
  gist,
  options,
  correct,
  detail,
  answer,
});
export const voicemails = [
  // 1 • At the café
  message(
    [
      ["Hi Ryan, it’s Arash.", "سلام رایان، آرشم.", "Salâm Râyân, Ârasham."],
      ["I’m by the window.", "کنار پنجره‌ام.", "Kenâr-e panjere-am."],
      [
        "Shall we play a round of chess?",
        "یه دست شطرنج بازی کنیم؟",
        "Ye dast shatranj bâzi konim?",
      ],
    ],
    "What is Arash inviting you to do?",
    ["Order tea for him", "Play a game with him", "Find him a table"],
    1,
    "Where is he sitting?",
    "By the window. Kenâr-e means beside, panjere means window and the final -am means “I am.”",
  ),

  // 2 • At the market
  message(
    [
      ["Ryan, I’m at the market.", "رایان، بازارم.", "Râyân, bâzâram."],
      [
        "We have three red apples.",
        "سه تا سیب قرمز داریم.",
        "Se tâ sib-e ghermez dârim.",
      ],
      [
        "Shall I get some pomegranates too?",
        "انار هم بگیرم؟",
        "Anâr ham begiram?",
      ],
    ],
    "What does he want to decide?",
    [
      "Which apples to return",
      "Where to meet for dinner",
      "Whether to buy more fruit",
    ],
    2,
    "Which apples do you already have?",
    "Three red ones. Se tâ counts them and ghermez gives the colour.",
  ),

  // 3 • Finding your way
  message(
    [
      [
        "Ryan, the bookshop is across from the bank.",
        "رایان، کتاب‌فروشی روبه‌روی بانکه.",
        "Râyân, ketâbforushi ruberu-ye bânke.",
      ],
      [
        "Get off at the next stop.",
        "ایستگاه بعدی پیاده شو.",
        "Istgâh-e ba’di piyâde sho.",
      ],
      ["I’m by the blue door.", "کنار در آبیم.", "Kenâr-e dar-e âbiyam."],
    ],
    "Why did Arash call?",
    [
      "To help you find the shop",
      "To ask you for a book",
      "To check where he should get off",
    ],
    0,
    "Which landmark is opposite the shop?",
    "The bank. Ruberu-ye bânke tells you it’s across from the bank.",
  ),

  // 4 • Weekend plans
  message(
    [
      [
        "Ryan, Saturday morning won’t work.",
        "رایان، شنبه صبح نمی‌شه.",
        "Râyân, shanbe sobh nemishe.",
      ],
      [
        "How about after lunch?",
        "بعد از ناهار چطوره؟",
        "Ba’d az nâhâr chetore?",
      ],
      [
        "Let’s meet at two by the museum entrance.",
        "ساعت دو کنار ورودی موزه همدیگه رو ببینیم.",
        "Sâ’at do kenâr-e vorudi-ye muze hamdige ro bebinim.",
      ],
    ],
    "What change does Arash suggest?",
    [
      "Meet a day earlier",
      "Meet later the same day",
      "Skip the outing entirely",
    ],
    1,
    "What time should you be at the entrance?",
    "Two in the afternoon. Sâ’at do gives the time and ba’d az nâhâr puts it after lunch.",
  ),

  // 5 • Around the piano
  message(
    [
      [
        "Ryan, see the guy on the right?",
        "رایان، اون سمت راستی رو می‌بینی؟",
        "Râyân, un samt-e râsti ro mibini?",
      ],
      ["He’s my brother.", "برادرمه.", "Barâdarame."],
      [
        "He’s playing piano on the radio right now.",
        "الان داره تو رادیو پیانو می‌زنه.",
        "Alân dâre tu râdio piyâno mizane.",
      ],
    ],
    "What is Arash excited to share?",
    [
      "A relative’s performance",
      "His first piano lesson",
      "An old family recording",
    ],
    0,
    "How do you know the music is on now?",
    "Alân means now. Dâre … mizane tells you he’s in the middle of playing.",
  ),

  // 6 • A crackly call
  message(
    [
      [
        "Ryan, the sound is bad.",
        "رایان، صدا خوب نیست.",
        "Râyân, sedâ khub nist.",
      ],
      [
        "They wrote Sara on the cake.",
        "روی کیک نوشتن سارا.",
        "Ru-ye keyk neveshtan Sârâ.",
      ],
      [
        "Did you say fifteen dollars or fifty?",
        "گفتی پونزده دلار یا پنجاه؟",
        "Gofti punzdah dolâr yâ panjâh?",
      ],
      [
        "I missed the last part.",
        "قسمت آخر رو نشنیدم.",
        "Ghesmat-e âkhar ro nashenidam.",
      ],
    ],
    "Which part of the cake order needs checking?",
    ["The name", "The delivery address", "The price"],
    2,
    "What were the two possible amounts, in order?",
    "Fifteen, then fifty. Punzdah ends in -dah and panjâh ends in -jâh.",
  ),

  // 7 • A change of train
  message(
    [
      [
        "Ryan, our train is delayed by an hour.",
        "رایان، قطارمون یه ساعت تأخیر داره.",
        "Râyân, ghatâremun ye sâ’at ta’khir dâre.",
      ],
      [
        "There’s another train at two.",
        "ساعت دو یه قطار دیگه هست.",
        "Sâ’at do ye ghatâr-e dige hast.",
      ],
      [
        "We can take that one on these same tickets.",
        "با همین بلیت‌ها می‌تونیم با اون بریم.",
        "Bâ hamin belit-hâ mitunim bâ un berim.",
      ],
    ],
    "What does Arash have in mind?",
    [
      "Stay another night",
      "Switch to another train",
      "Buy a new return ticket",
    ],
    1,
    "What can you keep if you switch?",
    "Your tickets. Hamin belit-hâ means these very tickets.",
  ),

  // 8 • After the match
  message(
    [
      [
        "Ryan, I missed the first goal yesterday.",
        "رایان، دیروز گل اول رو از دست دادم.",
        "Râyân, diruz gol-e avval ro az dast dâdam.",
      ],
      ["We won two to one.", "دو یک بردیم.", "Do yek bordim."],
      [
        "After the game I realized my bag was still under my seat.",
        "بعد از بازی فهمیدم کیفم هنوز زیر صندلیمه.",
        "Ba’d az bâzi fahmidam kifam hanuz zir-e sandalime.",
      ],
      ["Did you find it?", "پیداش کردی؟", "Peydâsh kardi?"],
    ],
    "What does Arash need from you?",
    [
      "News about his missing bag",
      "A reminder of the score",
      "A lift to the stadium",
    ],
    0,
    "Where does he think the bag is?",
    "Under his seat. Listen for zir-e sandalime.",
  ),

  // 9 • On a video call
  message(
    [
      [
        "Ryan, your voice comes through fine.",
        "رایان، صداتو خوب می‌شنوم.",
        "Râyân, sedâto khub mishnavam.",
      ],
      [
        "This time the picture froze again.",
        "این دفعه تصویر دوباره گیر کرد.",
        "In dafe tasvir dobâre gir kard.",
      ],
      [
        "I only saw the top of the painting.",
        "فقط بالای تابلو رو دیدم.",
        "Faghat bâlâ-ye tâblo ro didam.",
      ],
      [
        "Could you send me a close-up of the bird?",
        "می‌تونی از پرنده یه عکس از نزدیک برام بفرستی؟",
        "Mituni az parande ye aks az nazdik barâm beferesti?",
      ],
    ],
    "How does Arash hope to see the missing detail?",
    [
      "By changing the volume",
      "By moving his own camera",
      "By getting a photograph",
    ],
    2,
    "Which part of the painting could he see?",
    "Only the top. Faghat narrows it down to bâlâ-ye tâblo.",
  ),

  // 10 • A spring lunch
  message(
    [
      [
        "Ryan, would you like lunch without fish?",
        "رایان، ناهار بدون ماهی می‌خوای؟",
        "Râyân, nâhâr bedun-e mâhi mikhây?",
      ],
      [
        "We’ve got kuku sabzi for you too.",
        "برات کوکو سبزی هم داریم.",
        "Barât kuku sabzi ham dârim.",
      ],
      [
        "I saved a piece of tahdig for you.",
        "یه تیکه ته‌دیگ برات نگه داشتم.",
        "Ye tikke tahdig barât negah dâshtam.",
      ],
      [
        "Come quickly before I eat it myself.",
        "زود بیا تا خودم نخوردمش.",
        "Zud biâ tâ khodam nakhordamesh.",
      ],
    ],
    "Why is Arash calling before lunch?",
    [
      "To ask you to cook",
      "To reassure you there’s food for you",
      "To tell you lunch is cancelled",
    ],
    1,
    "What is in danger of disappearing?",
    "The crispy rice. Ye tikke tahdig is the piece he saved and khodam means he might eat it himself.",
  ),

  // 11 • Sunday by the river
  message(
    [
      [
        "Ryan, I’m working Saturday.",
        "رایان، شنبه کار دارم.",
        "Râyân, shanbe kâr dâram.",
      ],
      [
        "Let’s meet on Sunday at six thirty by the old bridge.",
        "یکشنبه ساعت شش و نیم کنار پل قدیمی همدیگه رو ببینیم.",
        "Yekshanbe sâ’at shesh o nim kenâr-e pol-e ghadimi hamdige ro bebinim.",
      ],
      [
        "If it rains, we’ll go to the café across from the park.",
        "اگه بارون بگیره، می‌ریم کافه‌ی روبه‌روی پارک.",
        "Age bârun begire, mirim kâfe-ye ruberu-ye pârk.",
      ],
    ],
    "What is Arash arranging?",
    [
      "A new time with a backup plan",
      "A lift home from work",
      "A table for Saturday lunch",
    ],
    0,
    "Where do you go only if it rains?",
    "The café opposite the park. Age bârun begire sets the condition for kâfe-ye ruberu-ye pârk.",
  ),

  // 12 • At the door
  message(
    [
      [
        "Ryan, I brought your parcel.",
        "رایان، بسته‌ات رو آوردم.",
        "Râyân, baste-at ro âvordam.",
      ],
      [
        "I rang unit two by mistake.",
        "اشتباهی زنگ واحد دو رو زدم.",
        "Eshtebâhi zang-e vâhed-e do ro zadam.",
      ],
      [
        "Now I’m at the door of unit twelve.",
        "الان رسیدم دم در واحد دوازده.",
        "Alân residam dam-e dar-e vâhed-e davâzdah.",
      ],
      ["Nobody’s answering.", "کسی جواب نمی‌ده.", "Kasi javâb nemide."],
      [
        "Can I leave it with the neighbour?",
        "می‌شه پیش همسایه بذارمش؟",
        "Mishe pish-e hamsâye bezâramesh?",
      ],
    ],
    "What does Arash want your permission to do?",
    [
      "Return the parcel",
      "Open the parcel",
      "Leave the parcel with someone else",
    ],
    2,
    "Which unit did he ring by mistake?",
    "Unit two. Eshtebâhi goes with vâhed-e do. Davâzdah comes later.",
  ),

  // 13 • The blue ticket
  message(
    [
      [
        "Ryan, a blue ticket fell out of my book.",
        "رایان، یه بلیت آبی از لای کتابم افتاد.",
        "Râyân, ye belit-e âbi az lâ-ye ketâbam oftâd.",
      ],
      [
        "My brother and I used to go to the cinema every Friday.",
        "هر جمعه با برادرم می‌رفتم سینما.",
        "Har jom’e bâ barâdaram miraftam sinemâ.",
      ],
      ["I don’t remember the film.", "فیلم یادم نیست.", "Film yâdam nist."],
      [
        "I still remember the music before the film.",
        "موسیقی قبل از فیلم هنوز یادمه.",
        "Musighi-ye ghabl az film hanuz yâdame.",
      ],
    ],
    "Why is Arash telling you about a ticket?",
    [
      "He wants to sell it",
      "It brought back a weekly outing",
      "He needs directions to the cinema",
    ],
    1,
    "Which part can he still remember?",
    "The music before the film. Musighi-ye ghabl az film is followed by hanuz yâdame.",
  ),

  // 14 • The back row
  message(
    [
      [
        "Ryan, they found a navy coat in the back row.",
        "رایان، ردیف آخر یه پالتوی سرمه‌ای پیدا کردن.",
        "Râyân, radif-e âkhar ye pâlto-ye sorme’i peydâ kardan.",
      ],
      [
        "It has a red button.",
        "یه دکمه‌ی قرمز داره.",
        "Ye dokme-ye ghermez dâre.",
      ],
      [
        "There’s a small silver key in its pocket.",
        "توی جیبش یه کلید نقره‌ای کوچیک هست.",
        "Tu-ye jibesh ye kelid-e noghre’i-ye kuchik hast.",
      ],
      [
        "Do you think it’s yours?",
        "فکر می‌کنی مال توئه؟",
        "Fekr mikoni mâl-e to’e?",
      ],
    ],
    "What is Arash trying to establish?",
    ["Who owns a coat", "Who changed seats", "Who has the tickets"],
    0,
    "Which item was in the pocket?",
    "A small silver key. Tu-ye jibesh gives the location and kelid names the object.",
  ),

  // 15 • A night of poetry
  message(
    [
      [
        "Ryan, tonight is Yalda.",
        "رایان، امشب شب یلداست.",
        "Râyân, emshab shab-e Yaldâst.",
      ],
      [
        "After dinner we’re playing a poetry game.",
        "بعد از شام با شعر بازی می‌کنیم.",
        "Ba’d az shâm bâ she’r bâzi mikonim.",
      ],
      [
        "You start with the last letter of my verse.",
        "تو با حرف آخر بیت من شروع کن.",
        "To bâ harf-e âkhar-e beyt-e man shoru kon.",
      ],
      [
        "If you can’t remember a verse, we’ll read one together.",
        "اگه بیتی یادت نیاد، با هم یکی می‌خونیم.",
        "Age beyti yâdet nayâd, bâ ham yeki mikhunim.",
      ],
    ],
    "How is Arash helping you join the evening?",
    [
      "He is choosing a gift for the host",
      "He is asking you to read alone",
      "He is explaining the game and offering help",
    ],
    2,
    "What determines how your turn begins?",
    "The last letter of his verse. Listen for harf-e âkhar-e beyt-e man.",
  ),

  // 16 • The chess club
  message(
    [
      [
        "Ryan, remember Sara by the window?",
        "رایان، سارا رو یادته که کنار پنجره بود؟",
        "Râyân, Sârâ ro yâdete ke kenâr-e panjere bud?",
      ],
      [
        "She draws game characters.",
        "شخصیت‌های بازی رو می‌کشه.",
        "Shakhsiyat-hâ-ye bâzi ro mikeshe.",
      ],
      [
        "Bring your laptop next week so she can try your game too.",
        "هفته‌ی دیگه لپ‌تاپت رو بیار تا اونم بازیت رو امتحان کنه.",
        "Hafte-ye dige lap-tâpet ro biyâr tâ unam bâzit ro emtehân kone.",
      ],
      [
        "I’ll bring the chessboards myself.",
        "صفحه‌های شطرنج رو خودم میارم.",
        "Safhehâ-ye shatranj ro khodam miyâram.",
      ],
    ],
    "Why bring a laptop to the club?",
    [
      "To teach everyone how to code",
      "To let Sara try your game",
      "To replace the chessboards",
    ],
    1,
    "What is Arash taking care of himself?",
    "The chessboards. Safhehâ-ye shatranj names them and khodam miyâram means he’ll bring them himself.",
  ),

  // 17 • The second half
  message(
    [
      [
        "Ryan, there was no space in the middle of the pitch.",
        "رایان، وسط زمین اصلاً جا نبود.",
        "Râyân, vasat-e zamin aslan jâ nabud.",
      ],
      [
        "Reza moved to the right.",
        "رضا رفت سمت راست.",
        "Rezâ raft samt-e râst.",
      ],
      [
        "He got past their defender twice.",
        "دو بار از مدافعشون رد شد.",
        "Do bâr az modâfe’eshun rad shod.",
      ],
      [
        "I thought he was tired, but he set up our goal with that very pass.",
        "فکر کردم خسته‌ست، ولی با همون پاسش گل زدیم.",
        "Fekr kardam khaste-st, vali bâ hamun pâsesh gol zadim.",
      ],
    ],
    "What is Arash explaining?",
    [
      "How a move down the right led to a goal",
      "Why Reza came off the pitch",
      "Why the team stayed in the middle",
    ],
    0,
    "How often did Reza get past the defender?",
    "Twice. Do bâr counts two occasions before rad shod tells you what he did.",
  ),

  // 18 • A box of pears
  message(
    [
      [
        "Ryan, a four-kilo box costs twelve dollars.",
        "رایان، یه جعبه‌ی چهار کیلویی دوازده دلاره.",
        "Râyân, ye ja’be-ye chahâr kiluyi davâzdah dolâre.",
      ],
      [
        "At first I thought it was a good deal.",
        "اول فکر کردم می‌صرفه.",
        "Avval fekr kardam misarfe.",
      ],
      [
        "Then I looked underneath.",
        "بعد زیرش رو نگاه کردم.",
        "Ba’d ziresh ro negâh kardam.",
      ],
      [
        "Half the pears were bruised.",
        "نصف گلابی‌ها ضرب‌دیده بودن.",
        "Nesf-e golâbi-hâ zarb-dide budan.",
      ],
      [
        "I bought one kilo of fresh pears for four dollars.",
        "یه کیلو گلابی تازه گرفتم، چهار دلار.",
        "Ye kilo golâbi-ye tâze gereftam, chahâr dolâr.",
      ],
    ],
    "Why did Arash pass up the box?",
    [
      "There was too little fruit in it",
      "The shop only sold loose fruit",
      "Too much of the fruit was damaged",
    ],
    2,
    "How much did he actually spend?",
    "Four dollars. Listen for chahâr dolâr after gereftam (I bought). The earlier twelve dollars was the box price.",
  ),

  // 19 • A better button
  message(
    [
      [
        "Ryan, I tried your game again on the tablet.",
        "رایان، بازیت رو دوباره روی تبلت امتحان کردم.",
        "Râyân, bâzit ro dobâre ru-ye tablet emtehân kardam.",
      ],
      [
        "Every time I touch the screen, the sound cuts out.",
        "هر دفعه به صفحه دست می‌زنم، صدا قطع می‌شه.",
        "Har daf’e be safhe dast mizanam, sedâ ghat’ mishe.",
      ],
      [
        "My finger hits the speaker button.",
        "انگشتم می‌خوره به دکمه‌ی بلندگو.",
        "Angoshtam mikhore be dokme-ye bolandgu.",
      ],
      [
        "What if you moved it a little higher?",
        "اگه یه کم ببریش بالاتر چی؟",
        "Age ye kam bebarish bâlâtar chi?",
      ],
    ],
    "What does Arash hope you’ll change?",
    [
      "The volume of the music",
      "The position of a control",
      "The device used for testing",
    ],
    1,
    "What happens just before the sound goes off?",
    "He touches the screen. In be safhe dast mizanam, safhe is the screen. Then his finger hits the speaker button.",
  ),

  // 20 • The flower stall
  message(
    [
      [
        "Ryan, I was buying flowers yesterday when someone called my name.",
        "رایان، دیروز داشتم گل می‌خریدم که یکی اسمم رو صدا زد.",
        "Râyân, diruz dâshtam gol mikharidam ke yeki esmam ro sedâ zad.",
      ],
      [
        "It was our old neighbour.",
        "همسایه‌ی قدیمیمون بود.",
        "Hamsâye-ye ghadimimun bud.",
      ],
      [
        "Remember the game with the paper boats?",
        "اون بازی رو یادته که قایق کاغذی داشت؟",
        "Un bâzi ro yâdete ke ghâyegh-e kâghazi dâsht?",
      ],
      [
        "She was selling a real copy of it right there in the market.",
        "همون‌جا توی بازار یه نسخه‌ی واقعی ازش می‌فروخت.",
        "Hamun-jâ tu-ye bâzâr ye noskhe-ye vâghe’i azash miforukht.",
      ],
    ],
    "What was the surprise at the market?",
    [
      "An old game had become a product",
      "A flower seller had lost a game",
      "A neighbour wanted to buy flowers",
    ],
    0,
    "What detail identifies the game?",
    "The paper boats. Ghâyegh-e kâghazi means a paper boat.",
  ),

  // 21 • A library rumor
  message(
    [
      [
        "Ryan, the group chat said the library was closing.",
        "رایان، توی گروه گفتن کتابخونه داره تعطیل می‌شه.",
        "Râyân, tu-ye goruh goftan ketâbkhune dâre ta’til mishe.",
      ],
      [
        "I checked their website myself today.",
        "امروز خودم سایتشون رو دیدم.",
        "Emruz khodam sâyteshun ro didam.",
      ],
      [
        "Only the upstairs room is closed from Monday through Wednesday.",
        "از دوشنبه تا چهارشنبه فقط اتاق طبقه‌ی بالا تعطیله.",
        "Az doshanbe tâ chahârshanbe faghat otâgh-e tabaghe-ye bâlâ ta’tile.",
      ],
      [
        "We can still meet downstairs by the window.",
        "هنوز می‌تونیم پایین کنار پنجره همدیگه رو ببینیم.",
        "Hanuz mitunim pâyin kenâr-e panjere hamdige ro bebinim.",
      ],
      [
        "Will you send the group the link?",
        "لینک رو برای گروه می‌فرستی؟",
        "Link ro barâ-ye goruh miferesti?",
      ],
    ],
    "What does Arash want the group to understand?",
    [
      "The library is changing its website",
      "The whole building is closing",
      "The closure is limited, so the meeting can go ahead",
    ],
    2,
    "Where did he check the claim himself?",
    "On the library’s website. Khodam means myself and sâyteshun means their site.",
  ),

  // 22 • A table for games
  message(
    [
      [
        "Ryan, I spoke to the café owner about game night.",
        "رایان، با صاحب کافه درباره‌ی شب بازی حرف زدم.",
        "Râyân, bâ sâheb-e kâfe darbâre-ye shab-e bâzi harf zadam.",
      ],
      [
        "Friday evenings are too busy and he’s worried about the noise.",
        "عصرهای جمعه خیلی شلوغه و نگران سر و صداست.",
        "Asrhâ-ye jom’e kheyli sholughe o negarân-e sar o sedâst.",
      ],
      [
        "Four of us are going on Tuesday at seven.",
        "سه‌شنبه ساعت هفت، چهار نفری می‌ریم.",
        "Seshanbe sâ’at haft, chahâr nafari mirim.",
      ],
      [
        "We’ve got an hour at most for the first night.",
        "شب اول حداکثر یه ساعت وقت داریم.",
        "Shab-e avval hadd-e-aksar ye sâ’at vaght dârim.",
      ],
      [
        "Can you bring the game yourself?",
        "خودت می‌تونی بازی رو بیاری؟",
        "Khodet mituni bâzi ro biyâri?",
      ],
    ],
    "What did Arash arrange with the owner?",
    [
      "A small trial on a quieter evening",
      "A weekly Friday tournament",
      "A longer game for a bigger group",
    ],
    0,
    "How long can the first visit last?",
    "One hour at most. Hadd-e-aksar sets an upper limit on ye sâ’at.",
  ),

  // 23 • At the doorstep
  message(
    [
      [
        "Ryan, at first I thought the dinner invitation was just a courtesy.",
        "رایان، اول فکر کردم دعوت شام فقط تعارف بود.",
        "Râyân, avval fekr kardam da’vat-e shâm faghat ta’ârof bud.",
      ],
      [
        "Then they asked which day suited us.",
        "بعد پرسیدن چه روزی برامون خوبه.",
        "Ba’d porsidan che ruzi barâmun khube.",
      ],
      [
        "We settled on Saturday at six.",
        "قرار شد شنبه ساعت شش بریم.",
        "Gharâr shod shanbe sâ’at shesh berim.",
      ],
      [
        "I thanked them and said we’d bring dessert.",
        "گفتم دستتون درد نکنه، دسر با ما.",
        "Goftam dastetun dard nakone, deser bâ mâ.",
      ],
      [
        "Shall we buy a cake on the way from that same shop?",
        "سر راه از همون مغازه یه کیک بگیریم؟",
        "Sar-e râh az hamun maghâze ye keyk begirim?",
      ],
    ],
    "What changed during the conversation?",
    [
      "They declined dinner to avoid imposing",
      "A polite offer became a concrete plan",
      "The hosts changed dinner to tea",
    ],
    1,
    "What did Arash promise on your behalf?",
    "Dessert. Deser bâ mâ means dessert is on us. The cake is still a suggestion.",
  ),

  // 24 • An Iranian evening
  message(
    [
      [
        "Ryan, remember how it all started with two teas?",
        "رایان، یادته همه‌چی با دو تا چایی شروع شد؟",
        "Râyân, yâdete hamechi bâ do tâ châyi shoru shod?",
      ],
      [
        "Tonight by the fountain, you tell that story.",
        "امشب کنار فواره، تو اون خاطره رو تعریف کن.",
        "Emshab kenâr-e favvâre, to un khâtere ro ta’rif kon.",
      ],
      [
        "I’ll bring the photo of the café.",
        "من عکس کافه رو میارم.",
        "Man aks-e kâfe ro miyâram.",
      ],
      [
        "Then ask everyone who’d like to carry on.",
        "بعد از همه بپرس کی دوست داره ادامه بده.",
        "Ba’d az hame bepors ki dust dâre edâme bede.",
      ],
      [
        "This time the tea is on me.",
        "این دفعه چایی با من.",
        "In dafe châyi bâ man.",
      ],
    ],
    "What role is Arash offering you tonight?",
    [
      "Take a group photo by the fountain",
      "Serve everyone tea at the café",
      "Open the storytelling and invite the next guest",
    ],
    2,
    "What is Arash bringing to help you tell the story?",
    "A photo of the café. Aks-e kâfe names the photo and miyâram means I’ll bring it.",
  ),
];
