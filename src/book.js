import { shelf, rewards } from "./unlocks.js";
import { newLines } from "./spoken.js";
import { teaToday } from "./tea-cards.js";
import { tea, teaAction, refreshTeaProgress } from "./tea.js";
import { invitations, startRound, roundAction } from "./today.js";
import { feedback, rehearseAction } from "./rehearsal.js";
import { numbers } from "./numbers.js";
import { counting, countAction, speedControl, speedClick } from "./counting.js";
import { preparePack } from "./speech-cache.js";
import { endpaper } from "./illumination.js";
import { racePanel, scoreboard, followRace, syncRace } from "./race.js";
import { correction, editor, loadVoices } from "./corrections.js";
import "./book.css";
import "./studio.css";
import "./endpapers.css";
import { tape, exitTape } from "./tape.js";
import { tapeLines, tracks } from "./tracks.js";
import { arash, ask, toneQuiz, tuneUp, portrait, duoPreview } from "./arash.js";
import { matchesQuery, contextLink } from "./lookup.js";
import { coachLines, expressions } from "./expressions.js";
import { album, albumAction, closeAlbum, privateSite } from "./album.js";
import { focusQueue, pullChanges } from "./store.js";
import { rememberTurn } from "./routine.js";
import { openDialog, bookmark } from "./shared.js";
import {
  chapters,
  lessons,
  phrases,
  alphabet,
  normalize,
  shuffled,
} from "./course.js";
import { state as s, save, today, toast, parse } from "./store.js";
import { icon, esc, fa, num, button, play, arrow } from "./ui.js";
import {
  speak,
  silence,
  record,
  release,
  prepareWord,
  isRecording,
} from "./media.js";
import { reader, lessonAction, resetLesson, voicePrompt, pattern } from "./reader.js";
import { showMap, askableLine, openMaps } from "./word-map.js";
import { wordClip } from "./word-audio.js";
import "./ask.css";
import "./duo.css";
import "./study.css";
import "./letter-steps.css";
import { pathPage, studyLinks, refreshDue } from "./study.js";
import { wordBank } from "./word-bank.js";
import { keepWord } from "./study-cards.js";

const $ = (selector) => document.querySelector(selector);
const main = $("main");
const dialog = $("dialog");
const rows = [...phrases];
alphabet.forEach((word) => (rows[word.id] = word));
[...tapeLines, ...coachLines, ...numbers, ...newLines].forEach(
  (w) => (rows[w.id] = w),
);
__KETAB_WORDS__.forEach(([en, fa, say], i) => {
  const id = i + 480;
  rows[id] = { id, en, fa, say };
});
const nav = [
  ["home", "BookOpen", "Textbook"],
  ["arash", "MessageCircle", "Arash &amp; Nima"],
  ["tape", "CassetteTape", "Side B"],
  ["practice", "AudioLines", "Practice"],
  ["phrases", "Bookmark", "Phrasebook"],
];
const volumes = [
  "All chapters",
  "Foundations",
  "Everyday life",
  "Going deeper",
];
let page,
  id,
  volume = 0,
  limit,
  filter,
  review,
  query = "";
const link = (i) => "#lesson/" + (i + 1);
const micInUse = () =>
  isRecording() ||
  !!document.querySelector(
    '[data-deck="mic"].live, [data-deck="mic"]:disabled',
  );
async function askArash(mode, keepWordAudio = false) {
  if (!privateSite || dialog.open) return;
  const route = location.hash;
  try {
    const { openTutor } = await import("./live-tutor.js");
    if (location.hash !== route || dialog.open) return;
    if (micInUse())
      return toast("Finish your recording first, then ask Arash.");
    openTutor({ page, id, rows, mode, keepWordAudio });
  } catch {
    toast("Couldn’t open Arash. Check your connection and try again.");
  }
}
const thumbnail = (c) => `./book/compact/folio/${c + 1}.webp`;
function nextLesson() {
  const i = s.last ?? 0;
  if (!s.done.includes(i)) return i;
  return (
    lessons.find((l) => l.id > i && !s.done.includes(l.id))?.id ??
    lessons.find((l) => !s.done.includes(l.id))?.id ??
    i
  );
}
function due() {
  return Object.keys(s.schedule)
    .map(Number)
    .filter((n) => s.schedule[n].due <= today())
    .sort((a, b) => s.schedule[a].due - s.schedule[b].due);
}
function chrome() {
  document.documentElement.classList.toggle("night", s.night);
  document.documentElement.classList.toggle("illustrated", s.illustrated);
  if (s.illustrated && page === "lesson") {
    document.body.style.setProperty("--endpaper", endpaper(id));
    document.body.style.setProperty("--repeat", 135 + ((id * 17) % 58) + "px");
  } else {
    document.body.style.removeProperty("--endpaper");
    document.body.style.removeProperty("--repeat");
  }
  document.documentElement.classList.toggle("script-only", !s.roman);
  document.documentElement.classList.toggle("large", s.large);
  $("header").innerHTML = `<div class="wrap bar">
    <a class="brand" href="#home"><img src="./book/seal.svg" alt="">Ketâb</a>
    <nav>${nav.map(([path, symbol, name]) => `<a href="#${path}${path === "arash" && page === "lesson" ? "/" + (id + 1) : ""}" ${page === path || (path === "home" && ["lesson", "guide", "numbers", "path", "words", "check"].includes(page)) ? 'aria-current="page"' : ""}>${icon(symbol)}<span class="long-name">${name}</span><span class="short-name">${{ home: "Book", phrases: "Phrases" }[path] ?? name}</span>${path === "practice" && due().length ? '<i class="due"></i>' : ""}</a>`).join("")}</nav>
    <div class="actions">${privateSite ? `<button class="ask-arash" data-action="askArash" aria-label="Ask Arash" aria-haspopup="dialog">${portrait}<span>Ask<span class="ask-name"> Arash</span></span></button><a class="tool" title="Private album" aria-label="Private album" href="#album">${icon("Camera")}</a>` : ""}${button("search", "Search", "Search textbook (/)")}${button("night", s.night ? "Sun" : "Moon", s.night ? "Light mode" : "Dark mode")}<i></i><button class="profile" data-action="profile" aria-label="Ryan’s settings and progress" title="Ryan’s settings and progress">R</button></div>
    </div>`;
  $("footer").innerHTML =
    `<div class="wrap"><a href="#home">${icon("BookOpen")} Everyday Farsi</a>
    <button data-action="about">About this edition</button><a href="#guide">Alphabet & sounds ${arrow}</a></div>`;
}
function home() {
  const lesson = lessons[nextLesson()];
  const started = s.last !== null;
  main.innerHTML = `<section class="hero">
    <div class="wrap"><div class="cover">
      <div class="eyebrow flourish"><i></i>Ryan’s edition<i></i></div>
      <h1>Everyday <em>Farsi</em></h1>
      <p class="subtitle">English to Persian <span>·</span> 24 chapters <span>·</span> 120 lessons</p>
      <div class="row"><a class="primary" href="${link(lesson.id)}">${started ? "Continue learning" : "Start learning"} ${arrow}</a>
      <a class="secondary" href="#guide">${fa("آ")} Alphabet & sounds</a>
      <a class="secondary" href="#numbers">Numbers 0–100</a></div>
      ${started ? `<a class="resume" href="${link(lesson.id)}">Chapter ${num(lesson.c + 1)} &nbsp;·&nbsp; ${esc(lesson.title)}</a>` : ""}
    </div></div></section>
    <div class="wrap daily-home">${invitations(due().length)}</div>
    <div class="wrap">${studyLinks(lesson.c)}</div>
    <section class="wrap features">
      ${duoPreview(lesson)}
      <a href="#tape" class="tape-intro"><div><div class="eyebrow">${icon("CassetteTape", 17)} Side B</div><h3>Ryan’s mixtape</h3>
      <span>${s.heard.length ? `${s.heard.length} of 6 tracks played` : "Six stories to play and record"}</span></div></a>
    </section>
    ${privateSite ? '<div class="wrap race-home">' + racePanel() + "</div>" : ""}
    <section class="wrap chapters">
      <div class="sectionhead"><h2>Chapters</h2>
       <div class="count">${s.done.length} of 120 lessons <progress max="120" value="${s.done.length}"></progress></div>
       <div class="controls">
       <label class="select"><select aria-label="Filter chapters" id="volume">${volumes.map((v, i) => `<option value="${i}" ${volume === i ? "selected" : ""}>${v}</option>`).join("")}</select>${icon("ChevronDown", 16)}</label>
       <div class="switch">${button("grid", "LayoutGrid", "Grid view", s.layout === "grid")}${button("list", "List", "List view", s.layout === "list")}</div>
       </div>
      </div>
      <div class="catalog ${s.layout}">${chapters
        .map((chapter, c) => {
          if (volume && Math.floor(c / 8) !== volume - 1) return "";
          const group = lessons.slice(c * 5, c * 5 + 5);
          const complete = group.filter((l) => s.done.includes(l.id)).length;
          const dest =
            group.find((l) => l.id === s.last && !s.done.includes(l.id)) ??
            group.find((l) => !s.done.includes(l.id)) ??
            group[0];
          return `<a class="chapter" href="${link(dest.id)}">
          <img src="${thumbnail(c)}" alt="" loading="lazy" decoding="async">
          <div class="chaptercopy"><div class="meta"><span class="eyebrow">Chapter ${num(c + 1)}</span><span>${complete === 5 ? icon("CircleCheck", 17) + " Complete" : (complete ? complete + " / " : "") + "5 lessons"}</span></div>
          <h3>${esc(chapter.title)}</h3>
          <div class="cardfoot">${fa(chapter.fa)} ${arrow}</div>
          </div></a>`;
        })
        .join("")}</div>
    ${shelf()}</section>`;
  $("#volume").onchange = (ev) => {
    volume = +ev.target.value;
    home();
  };
}
const item = (word) => {
  const destination = contextLink(word);
  return `<article class="entry">
  ${play(word.id)}
  <div><strong>${esc(word.en)}</strong>${s.roman ? `<small>${esc(word.say)}</small>` : ""}</div>
  ${askableLine(word)}
  <div class="tools">${destination ? `<a class="tool" title="Open in context" aria-label="Open in context" href="${destination}">${icon("ArrowUpRight")}</a>` : ""}${correction(word.id)}${bookmark(word.id)}</div></article>`;
};
function heading(title, sub) {
  return `<div class="pagehead"><div class="eyebrow">Everyday Farsi</div><h1>${title}</h1><p>${sub}</p></div>`;
}
function library() {
  const searching = page === "search";
  main.innerHTML = `<section class="narrow">
  ${heading(searching ? "Search" : "Phrasebook", searching ? "Find a conversation, phrase or word." : "Collect useful lines and dip into the 415-word reference list.")}
  <label class="input">${icon("Search", 21)}<input id="find" type="search" dir="auto" placeholder="English, Farsi or pronunciation" value="${esc(query)}" aria-label="Search in English or Persian"></label>
  <div id="results"></div></section>`;
  $("#find").oninput = (e) => {
    query = e.target.value;
    limit = 30;
    results();
  };
  results();
  if (searching) $("#find").focus();
}
function results() {
  const q = normalize(query);
  const match = matchesQuery(query);
  const hits = rows.filter(match);
  const bookmarks = new Set(s.saved);
  const groups = [
    hits.filter((w) => bookmarks.has(w.id)),
    hits.filter(
      (w) =>
        w.lesson !== undefined || w.track !== undefined || w.tea !== undefined,
    ),
    hits.filter((w) => w.id >= 480 && w.id < 895),
  ];
  const matches = lessons.filter(match);
  const labels = ["Saved", "Conversations", "Words", "Lessons"];
  if (page === "search") labels.unshift("All");
  let entries = groups[filter];
  if (page === "search" && filter === 4) entries = hits;
  const hidden = ["بازی", "game", "bazi", "baazee", "farsifighter"].includes(q);
  $("#results").innerHTML = `<div class="tabs">
   ${labels
     .map((label, j) => {
       const i = page === "search" ? (j + 4) % 5 : j;
       return `<button class="${i === filter ? "selected" : ""}" data-action="filter/${i}">${label} <small>${i === 4 ? hits.length + matches.length : i === 3 ? matches.length : groups[i].length}</small></button>`;
     })
     .join("")}</div>
   ${hidden ? `<a class="note" href="./arcade.html">${fa("بازی")} &nbsp; A secret chapter · Farsi Fighter ${arrow}</a>` : ""}
   ${
     filter === 4 || filter === 3
       ? matches
           .slice(0, filter === 3 ? 120 : 3)
           .map(
             (l) =>
               `<a class="match" href="${link(l.id)}"><img alt="" loading="lazy" src="${thumbnail(l.c)}"> <span>${esc(l.title)}<small>Chapter ${l.c + 1} · ${esc(l.chapter.title)}</small></span>${arrow}</a>`,
           )
           .join("")
       : ""
   }
   ${filter === 0 && entries.length ? `<button class="secondary" data-action="review/saved">${icon("Repeat2")} Practise saved items</button>` : ""}
   ${
     entries?.length
       ? entries.slice(0, limit).map(item).join("") +
         (entries.length > limit
           ? '<button class="secondary more" data-action="more">Show more</button>'
           : "")
       : filter === 0 && !q
         ? `<div class="empty">${icon("Bookmark", 32)}<h3>Keep a phrase here</h3><p>Use the bookmark beside a line to save it for practice.</p><button class="secondary" data-action="filter/1">Browse conversations ${arrow}</button></div>`
         : filter >= 3 && matches.length
           ? ""
           : '<p class="empty">No matches here. Try another tab or a shorter search.</p>'
   }`;
}
function numberPage() {
  main.innerHTML = `<section class="narrow"><div class="pagehead">
    <a class="back" href="#guide">${icon("ArrowLeft", 17)} Alphabet & sounds</a>
    </div>${counting(id)}<a class="primary" href="${link(nextLesson())}">Open lesson ${arrow}</a></section>`;
}
function guide() {
  preparePack("letters");
  main.innerHTML = `<section class="narrow">${heading("Alphabet & sounds", "Persian reads from right to left. Select a letter to hear it in a word.")}
    <div class="guide-nav row"><a class="secondary" href="#numbers">Numbers 0–100 ${arrow}</a>${speedControl()}</div>
    <div class="paper">
    <h3>Start with ${fa("سلام")}</h3><p>From the right, find ${fa("س")} (s), ${fa("ل")} (l), ${fa("ا")} (â) and ${fa("م")} (m). The first short a is unwritten. Read them together as <em>salâm</em>.</p>
    ${item(alphabet[14])}
    <p>Most letters join their neighbours and change shape. These seven break the connection on their left &nbsp; ${fa("ا د ذ ر ز ژ و")}. Look at the gap before the last letter in ${fa("سلام")}.</p>
    <h3>Reading the sound guide</h3><p>The sounds under each word follow the Persian from right to left. Read <b>aa</b> like the a in father, <b>ee</b> like see and <b>oo</b> like food. The full reading below the sentence runs from left to right.</p>
    <p>Short <b>a</b> as in cat, <b>e</b> as in bed and <b>o</b> as in the start of “go” are usually invisible. Look for <b>â</b> as in father, <b>i</b> as in see and <b>u</b> as in food.</p>
    <p><b>Kh</b> sounds like the ch in Scottish loch. <b>Gh</b> comes from farther back in the throat. <b>Zh</b> is the middle sound of measure. An apostrophe can mark a brief catch. The little link <b>-e</b> or <b>-ye</b> joins words, as in <em>chây-e dâgh</em> (hot tea).</p>
    <p>We practise spoken Iranian Persian. A book might say ${fa("خانه")} (khâne) where a friend says ${fa("خونه")} (khune). Both mean house.</p>
    <a class="text" href="#arash/${nextLesson() + 1}">Hear Arash &amp; Nima compare casual and polite Farsi ${arrow}</a>
    </div><h2>32 letters</h2><div class="letters" dir="rtl">${alphabet.map((w) => `<button data-action="letter/${w.id - 895}" data-example="${w.id}">${fa(w.letter, w.name)}</button>`).join("")}</div>
    <div class="paper" id="letter"></div>
    ${counting()}
    <a class="primary" href="${link(nextLesson())}">Open lesson ${arrow}</a></section>`;
  letter(Number.isInteger(id) && alphabet[id] ? id : 0);
}
function letter(i) {
  const word = alphabet[i];
  document
    .querySelectorAll(".letters button")
    .forEach((b, j) => b.classList.toggle("selected", i === j));
  $("#letter").innerHTML =
    `<h3>${fa(word.letter, word.name)} &nbsp; ${word.name}</h3><p>Sound · ${word.sound}</p>${item(word)}`;
}
function practice() {
  const deck = due();
  const choices = [
    [
      "due",
      "Repeat2",
      "Due for review",
      deck.length
        ? deck.length + " items ready today"
        : Object.keys(s.schedule).length
          ? "You’re caught up for today."
          : "Complete a lesson to schedule its replies.",
    ],
    ["saved", "Bookmark", "Your phrasebook", s.saved.length + " saved items"],
    [
      "chapter",
      "MessageCircle",
      "Conversation recall",
      "Ten replies from a chapter you choose.",
    ],
    [
      "words",
      "LibraryBig",
      "Word shuffle",
      "Ten words from the original 415-word vocabulary.",
    ],
  ];
  main.innerHTML = `<section class="narrow">${heading("Practice", "Read the English cue and try to say it in Farsi before you turn the card over.")}
    ${studyLinks(lessons[s.last ?? 0].c)}${invitations(deck.length)}${tuneUp(rows)}<div class="choices">${choices
      .map(
        ([kind, symbol, title, desc]) => `<div class="paper">
      ${icon(symbol, 27)}<h3>${title}</h3><p>${desc}</p>
      ${kind === "chapter" ? `<select id="practiceChapter" aria-label="Choose chapter">${chapters.map((c, i) => `<option value="${i}" ${i === lessons[s.last ?? 0].c ? "selected" : ""}>${num(i + 1)} · ${esc(c.title)}</option>`).join("")}</select>` : ""}
      ${kind === "due" && !deck.length ? `<a class="secondary" href="${link(nextLesson())}">Open lesson ${arrow}</a>` : kind === "saved" && !s.saved.length ? `<a class="secondary" href="#phrases">Browse phrases ${arrow}</a>` : `<button class="primary" data-action="review/${kind}">Practise ${arrow}</button>`}</div>`,
      )
      .join("")}</div>
    <p class="help">Rate each answer yourself. “Again” brings it back tomorrow. Successful reviews gradually increase the interval up to 32 days.</p></section>`;
}
function startReview(kind) {
  const c = +$("#practiceChapter")?.value;
  const match = matchesQuery(query);
  const ids =
    kind === "focus"
      ? focusQueue().slice(0, 10)
      : kind === "due"
        ? due().slice(0, 10)
        : kind === "saved"
          ? shuffled(s.saved.filter((id) => match(rows[id])))
          : kind === "chapter"
            ? shuffled(
                phrases
                  .filter((w) => Math.floor(w.lesson / 5) === c && w.id % 2)
                  .map((w) => w.id),
              )
            : shuffled(rows.slice(480, 895).map((w) => w.id)).slice(0, 10);
  const deck = ids.filter((i) => rows[i]);
  if (!deck.length) return toast("No cards available right now.");
  review = { deck, at: 0, known: 0, kind };
  card();
}
function card(show = false) {
  const { deck, at, known } = review;
  const w = rows[deck[at]];
  if (w) prepareWord(w.id);
  const draft = show ? $("#attempt").value.trim() : "";
  const result = draft
    ? `<p dir="auto">${esc(draft)}</p>${feedback(w, draft)}`
    : "";
  openDialog(
    "Practice",
    w
      ? `<div class="flash">
    <p class="eyebrow">Card ${at + 1} of ${deck.length}</p>
    <h2>${esc(w.en)}</h2>
    ${
      show
        ? `${result}<div class="answer">${fa(w.fa, w.say)}<p>${esc(w.say)}</p>${play(w.id)}${bookmark(w.id)}</div>
    <div class="row"><button class="secondary" data-action="rated/again">Again</button><button class="primary" data-action="rated/known">Got it ${icon("Check")}</button></div>`
        : `<input id="attempt" class="input" autocomplete="off" dir="auto" aria-label="Optional typed answer" placeholder="Optional · Type in Persian or Latin letters"><button class="primary" data-action="reveal">Show answer</button>`
    }</div>`
      : `<div class="flash">${icon("CircleCheck", 38)}<h2>${known} of ${deck.length} remembered</h2><p>${known === deck.length ? "All of these will return for a later review." : "The ones you marked “Again” will return tomorrow."}</p>
    <button class="primary" data-action="close">Finish</button></div>`,
  );
}
function profile() {
  openDialog(
    "Ryan’s edition",
    `<p>${s.done.length} of 120 lessons complete · ${s.saved.length} saved</p>
    <progress value="${s.done.length}" max="120"></progress>
    <a href="#rewards" class="reward-link">${icon("Trophy")} Lesson rewards ${arrow}</a>
    ${[
      ["roman", "Show pronunciation"],
      ["george", "Use George for Nima’s Farsi"],
      ["slow", "Slow playback"],
      ["large", "Larger text"],
      ["illustrated", "Persian backgrounds"],
      ["night", "Dark mode"],
    ]
      .map(
        ([key, label]) =>
          `<label class="setting">${label}<input type="checkbox" data-pref="${key}" ${s[key] ? "checked" : ""}></label>`,
      )
      .join("")}
    <p class="help">${privateSite ? 'Completed lessons sync across devices. Only your total is shared with Hossein. Your practice history stays in this browser. <a href="#race">View standings</a>' : "This browser stores your progress and settings."} Export a private backup to move your data to another device.</p>
    <div class="row"><button class="secondary" data-action="export">${icon("Download")} Export</button><label class="secondary">${icon("Upload")} Import<input type="file" id="import" accept=".json" class="hiddenfile"></label></div>`,
  );
}
function refresh() {
  chrome();
  if (page === "five" || page === "ear")
    startRound(nextLesson(), rows, page === "ear");
  else if (page === "tea") tea(id);
  else if (page === "arash") arash(id);
  else if (page === "tape") tape(id);
  else if (page === "album") album();
  else if (page === "race") scoreboard(nextLesson());
  else if (page === "rewards") rewards(id+1);
  else if (page === "lesson") reader(id);
  else if (page === "path") pathPage(id);
  else if (page === "words") wordBank(id);
  else if (page === "check") {
    const chapter = id;
    main.innerHTML = '<section class="narrow" role="status">Opening chapter check…</section>';
    const loading = main.firstElementChild;
    import("./chapter-check.js").then(({ chapterCheck }) => {
      if (loading.isConnected) chapterCheck(chapter);
    }).catch(() => {
      if (loading.isConnected) loading.innerHTML = 'Couldn’t open this check. <a class="text" href="#path/' + (chapter + 1) + '">Return to study path</a>';
    });
  }
  else if (page === "practice") practice();
  else if (page === "phrases" || page === "search") library();
  else if (page === "guide") guide();
  else if (page === "numbers") numberPage();
  else home();
}
function route() {
  pullChanges();
  silence();
  release();
  dialog.close();
  resetLesson();
  closeAlbum();
  exitTape();
  let [path, n, activity] = location.hash.slice(1).split("/");
  page = [
    "lesson",
    "rewards",
    "path",
    "words",
    "check",
    "practice",
    "search",
    "phrases",
    "guide",
    "numbers",
    "tea",
    "five",
    "ear",
  ].includes(path)
    ? path
    : "home";
  if (privateSite && ["album", "race"].includes(path)) page = path;
  if (path === "arash" || path === "tape") page = path;
  id = page === "numbers" || page === "guide" ? Number(n || 0) : Number(n) - 1;
  if (page === "tea" && !(Number.isInteger(id) && id >= 0 && id < 24))
    id = teaToday();
  if (page === "arash" && !expressions[id]) id = s.street;
  if (["path", "words", "check"].includes(page) && !chapters[id])
    id = lessons[s.last ?? 0].c;
  if (page === "tape" && !tracks[id]) id = s.tape;
  const mapLink = /^map-([1-4])-(\d{1,2})$/.exec(activity);
  if (page === "lesson") {
    if (!lessons[id]) page = "home";
    else {
      if (activity === "speak" || activity === "start" || mapLink) {
        const draft = (s.drafts[id] ??= { step: 0, picks: [] });
        draft.step = mapLink ? 0 : 3;
        if (activity === "start") draft.reply = 1;
        history.replaceState(null, "", link(id));
      }
      s.last = id;
      save();
    }
  }
  query = "";
  filter = page === "search" ? 4 : s.saved.length ? 0 : 1;
  limit = 30;
  refresh();
  document.title =
    (page === "tea"
      ? "Tea with Hossein"
      : page === "five"
        ? "Today’s five"
        : page === "ear"
          ? "Number practice"
          : page === "lesson"
            ? lessons[id].title
            : page === "home"
              ? "Everyday Farsi"
              : page === "tape"
                ? "Side B · " + tracks[id].title
                : page === "arash"
                  ? "Arash & Nima"
                  : page[0].toUpperCase() + page.slice(1)) + " · Ketâb";
  window.scrollTo(0, 0);
  if (page === "race" && document.readyState === "complete") syncRace();
  if (page !== "search") main.focus({ preventScroll: true });
  if (page === "lesson" && activity === "start") lessonAction("lead", 0, id);
  if (page === "lesson" && activity === "speak")
    document.querySelector(".stages").scrollIntoView({ block: "start" });
  if (page === "lesson" && mapLink) {
    const line = id * 4 + Number(mapLink[1]) - 1;
    const toggle = document.querySelector('[data-action="map/' + line + '"]');
    if (toggle)
      showMap(toggle, line + "-" + (Number(mapLink[2]) - 1), true).catch(() =>
        toast("Couldn’t load the word map. Try again."),
      );
  }
  if (
    privateSite &&
    (path === "ask" || (page === "lesson" && activity === "ask"))
  ) {
    history.replaceState(null, "", page === "lesson" ? link(id) : "#home");
    askArash();
  }
}
window.addEventListener("hashchange", route);
window.addEventListener("storage", (event) => {
  if (page === "tea" && event.key === "ketab-v1" && pullChanges())
    refreshTeaProgress(id);
});
dialog.onclose = () => {
  silence();
  if (review) {
    review = null;
    if (page === "phrases" || page === "search") results();
    chrome();
    if (page === "practice") practice();
  }
};
dialog.onclick = (e) => {
  const rect = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom)
  )
    dialog.close();
};
document.addEventListener("change", async (e) => {
  const key = e.target.dataset.pref;
  if (key) {
    s[key] = e.target.checked;
    save();
    silence();
    release();
    refresh();
  }
  if (e.target.id === "import") {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = parse(JSON.parse(await file.text()));
      if (
        confirm(
          "Replace the study data and settings saved in this browser with this backup?",
        )
      ) {
        if (privateSite) next.done = [...new Set([...s.done, ...next.done])];
        Object.assign(s, next);
        const stored = save({ replace: true });
        syncRace();
        route();
        if (stored) toast("Progress restored");
      }
    } catch {
      toast("Choose a valid Ketâb progress file.");
      dialog.close();
    }
  }
});
document.addEventListener("keydown", (ev) => {
  if (
    ev.key === "Enter" &&
    !ev.isComposing &&
    ev.target.classList.contains("response-input")
  ) {
    ev.preventDefault();
    if (!ev.target.readOnly)
      ev.target
        .closest(".rehearsal")
        .querySelector('[data-action="hearAnswer"]')
        .click();
    return;
  }
  if (ev.target.id === "attempt" && ev.key === "Enter") {
    ev.preventDefault();
    card(true);
    return;
  }
  if (
    dialog.open ||
    ev.target.closest(".ask-sheet") ||
    ev.target.matches("textarea, input, select") ||
    ev.altKey ||
    ev.ctrlKey ||
    ev.metaKey
  )
    return;
  if (ev.key === "/") {
    ev.preventDefault();
    location.hash = "search";
    $("#find")?.focus();
  }
  if (ev.key === "Escape") silence();
});
// Start on the user's tap, before the tutor replaces the selected tile or
// the map loads its notes. Programmatic map opens have no word target.
document.addEventListener(
  "click",
  (ev) => {
    if (
      isRecording() &&
      ev.target.closest(".page") &&
      ev.target.closest("button") &&
      !ev.target.closest('[data-action="record"]')
    ) {
      ev.stopPropagation();
      return toast("Stop your recording first.");
    }
    const sound = ev.target.closest("[data-term]")?.dataset.term;
    if (sound && !micInUse()) speak(wordClip(sound), false, true);
  },
  true,
);
document.addEventListener("click", async (ev) => {
  const voice = ev.target.closest("[data-compare]");
  if (voice)
    return speak((s.george ? "audio/" : "george/") + voice.dataset.compare);
  const btn = ev.target.closest("[data-action],[data-audio]");
  if (!btn) return;
  if (btn.hasAttribute("data-audio"))
    return speak(+btn.dataset.audio, btn.hasAttribute("data-model"));
  const [action, arg] = btn.dataset.action.split("/");
  const n = +arg;
  switch (action) {
    case "keepWord": {
      keepWord(n);
      const kept = !!s.wordReview[n];
      btn.setAttribute("aria-pressed", String(kept));
      btn.innerHTML = icon(kept ? "CircleCheck" : "Bookmark", 16) + (kept ? " In review" : " Keep for review");
      refreshDue();
      return;
    }
    case "pathPattern":
      return pattern(n);
    case "answer":
      return page === "path" ? pattern(id, n) : lessonAction(action, n, id);
    case "mapMode":
      s.showWordMaps = !s.showWordMaps;
      btn.setAttribute("aria-checked", String(s.showWordMaps));
      save();
      return openMaps(s.showWordMaps);
    case "map":
      return showMap(btn, arg).catch(() =>
        toast("Couldn’t load the word map. Try again."),
      );
    case "askArash":
      return askArash(arg, btn.hasAttribute("data-term"));
    case "cueWord":
    case "hearAnswer":
    case "hearBoth":
      return rehearseAction(btn, rows[+btn.closest(".rehearsal").dataset.word]);
    case "teaToday":
    case "teaTurn":
    case "teaDone":
      return teaAction(action, n, id);
    case "nextFive":
    case "answerFive":
      return roundAction(action, n, rows);
    case "raceSync":
      syncRace();
      break;
    case "correct":
      editor(rows[n]);
      break;
    case "albumEdit":
    case "editPhoto":
    case "deletePhoto":
    case "deleteTape":
      return albumAction(action, n, page);
    case "aside":
      return speak([n, +btn.dataset.next]);
    case "testTone":
      return toneQuiz(n);
    case "toneAnswer":
      return toneQuiz(Math.floor((n - 975) / 2), n);
    case "ask":
      return ask(n);
    case "search":
      location.hash = "search";
      $("#find")?.focus();
      break;
    case "night":
      s.night = !s.night;
      save();
      chrome();
      break;
    case "grid":
    case "list":
      s.layout = action;
      save();
      home();
      break;
    case "guideSpeed":
      return speedClick();
    case "countRange":
    case "count":
    case "decade":
      return countAction(action, n);
    case "letter":
      letter(n);
      speak(895 + n, false, true);
      break;
    case "save":
      if (s.saved.includes(n)) s.saved = s.saved.filter((i) => i !== n);
      else s.saved.push(n);
      const stored = save();
      if (!dialog.open && ["search", "phrases"].includes(page)) results();
      else btn.outerHTML = bookmark(n);
      if (!dialog.open && stored)
        toast(
          s.saved.includes(n)
            ? "Saved to phrasebook"
            : "Removed from phrasebook",
        );
      break;
    case "filter":
      filter = n;
      limit = 30;
      results();
      break;
    case "more":
      limit += 30;
      results();
      break;
    case "review":
      startReview(arg);
      break;
    case "reveal":
      card(true);
      break;
    case "rated": {
      const index = review.deck[review.at++];
      const known = arg === "known";
      if (known) review.known++;
      const day = today();
      rememberTurn(s, index, known, day);
      if (!known) s.schedule[index].due = day + 1;
      save();
      card();
      break;
    }
    case "profile":
      profile();
      break;
    case "close":
      dialog.close();
      break;
    case "about":
      openDialog(
        "Everyday Farsi",
        `<p>This companion to <em>English with Mina</em> goes the other way. Start in English, listen to both sides, then take the second voice in Persian.</p><p>Look for familiar scenes along the way, from a café table to a night of poetry. Try the same chapter with someone learning English and swap roles.</p><p class="help">Arash uses the Iranian Persian voice Amir. Nima uses George from Voice Studio (Kokoro), guided by Persian phonemes. Select Compare for the same line from Piper’s Iranian Persian model. All voices are synthetic. Use the sound guides alongside the audio. Spoken forms and accents vary.</p><p>${fa("بازی")} means “game.” What if you searched for it?</p>`,
      );
      break;
    case "export": {
      pullChanges();
      const a = document.createElement("a");
      a.download = "ketab-progress.json";
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(s)], { type: "application/json" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      break;
    }
    case "record":
      record(btn);
      break;
    case "voice":
      voicePrompt(id);
      break;
    case "copy":
      try {
        await navigator.clipboard.writeText($("#prompt").value);
        btn.textContent = "Copied";
      } catch {
        $("#prompt").select();
        btn.textContent = "Selected · copy manually";
      }
      break;
    default:
      lessonAction(action, n, id);
  }
});
route();

loadVoices();
window.addEventListener("ketab-merged", () => {
  if (["home", "race", "rewards"].includes(page)) refresh();
});
followRace();
