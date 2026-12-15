import { chapters, lessons, phrases } from "./course.js";
import { state as s } from "./store.js";
import { tokens } from "./word-map.js";
import { fa, esc, play, icon, num } from "./ui.js";
import { termAt, dueWords } from "./study-cards.js";
import { focusWords } from "./focus-words.js";
import { bridges } from "./grammar-path.js";
import { threads } from "./learn-thread.js";
import { missions } from "./mission-data.js";
import { patterns } from "./patterns.js";
import { speedControl } from "./counting.js";

export function refreshDue() {
  const count = dueWords();
  for (const link of document.querySelectorAll(
    '.study-links [href^="#words/"]',
  )) {
    link.querySelector("small")?.remove();
    if (count)
      link.insertAdjacentHTML(
        "beforeend",
        `<small aria-label="${count} words due">${count}</small>`,
      );
  }
}

export function studyLinks(c, active = "") {
  const count = dueWords();
  const pages = [
    ["path", "BookOpen", "Study path"],
    ["words", "LibraryBig", "Word bank"],
    ["check", "Trophy", "Chapter check"],
  ];
  return `<div class="study-links" role="navigation" aria-label="Course tools">${pages.map(([path, symbol, title]) => `<a href="#${path}/${c + 1}" ${active === path ? 'aria-current="page"' : ""}>${icon(symbol, 17)}<span>${title}</span>${path === "words" && count ? `<small aria-label="${count} words due">${count}</small>` : ""}</a>`).join("")}</div>`;
}
export function pathShell(c, active, body) {
  const chapter = chapters[c];
  const main = document.querySelector("main");
  main.innerHTML = `<section class="narrow study-page">
  <div class="study-top"><a href="#home" class="text">${icon("BookOpen", 18)} Textbook</a>
   <label class="select"><select id="choose-unit" aria-label="Choose chapter">${chapters.map((ch, i) => `<option value="${i + 1}" ${i === c ? "selected" : ""}>${num(i + 1)} · ${esc(ch.title)}</option>`).join("")}</select>${icon("ChevronDown", 15)}</label>${speedControl()}</div>
  <div class="study-hero">
   <img src="./book/compact/folio/${c + 1}.webp" alt="">
   <div><div class="eyebrow">Chapter ${num(c + 1)} · ${["Foundations", "Everyday life", "Going deeper"][Math.floor(c / 8)]}</div>
   <h1>${esc(chapter.title)}</h1>
   <p>${esc(missions[c].goal)}</p></div>
  </div>${studyLinks(c, active)}
  <div class="study-body">${body}</div>
  </section>`;
  main.querySelector("#choose-unit").onchange = (e) => {
    location.hash = active + "/" + e.target.value;
  };
  return main.querySelector(".study-body");
}

export function contextLine(w, label = "", selected) {
  return `<div class="learn-line" data-example="${w.id}">
   ${play(w.id)}<div>${label ? `<small>${esc(label)}</small>` : ""}
   ${tokens(w, () => "", selected)}<p>${esc(w.en)}</p></div></div>`;
}
export function trio(id) {
  return `<div class="word-trio" aria-label="Three words to listen for">${focusWords[
    id
  ]
    .map(([line, index, gloss]) => {
      const w = termAt(line, index);
      return `<button type="button" data-term="${esc(w.say)}" aria-label="Hear ${esc(w.say)} · ${esc(gloss)}">${fa(w.fa, w.say)}<span>${esc(gloss)}</span></button>`;
    })
    .join("")}</div>`;
}
export function warmup(l) {
  const t = threads[l.id];
  return `<section class="learn-intro">
  <div class="study-top"><strong>${esc(t.skill)}</strong><a class="text" href="#path/${l.c + 1}">${icon("BookOpen", 16)} Study path</a></div>
  <div class="study-top"><span>Listen for these words</span><a href="#words/${l.c + 1}" class="text">Word bank</a></div>
  ${trio(l.id)}
 </section>`;
}
export function grammarPair(id) {
  const t = threads[id],
    here = phrases[t.anchor],
    past = phrases[t.echo];
  const same = past.lesson === id;
  return `<section class="learn-compare">
 <div class="study-top"><h3>${same ? "Side by side" : "You’ve heard this before"}</h3>
 <button type="button" class="text play-duo" data-action="aside/${past.id}" data-next="${here.id}" data-label="Play both">${icon("Play", 16)} Play both</button></div>
 <p>${esc(t.why)}</p>
 <div class="learn-pair">${contextLine(past, same ? "First example" : lessons[past.lesson].title)}${contextLine(here, "This lesson")}</div>
 ${same ? "" : `<a href="#lesson/${past.lesson + 1}/map-${(past.id % 4) + 1}-1" class="text">Revisit lesson ${past.lesson + 1} · ${esc(lessons[past.lesson].title)}</a>`}
 </section>`;
}

function written(c) {
  const [, , id, index, script, say, sense, note] = bridges[c],
    word = termAt(id, index);
  return `<section class="learn-panel">
 <div class="eyebrow">Speech &amp; writing</div><h2>One meaning, two forms</h2>
 <p>Tap each form for “${esc(sense)}”.</p>
 <div class="learn-pair forms"><div><strong>In conversation</strong>${tokens(word, () => "")}</div><div><strong>In print</strong>${tokens({ fa: script, say }, () => "")}</div></div>
 <p>${esc(note)}</p>${contextLine(phrases[id], "Listen in the sentence", index)}
 </section>`;
}
export function together(c) {
  return `<section class="learn-panel for-two"><div class="eyebrow">For two · ${num(c + 1)}</div><h3>Compare with Hossein</h3>
 <p>You speak Persian. Hossein speaks English. Keep your choices secret until you ask.</p>
 <p>${esc(missions[c].together)}</p>
 <a class="text" href="#tea/${c + 1}">${icon("MessageCircle", 17)} Tea with Hossein · Card ${num(c + 1)}</a></section>`;
}

// Index by the question a learner might ask before knowing the grammar term.
const topics = [
  [
    "Nouns and endings",
    [
      [1, "Why is ‘tea’ singular after a number?"],
      [2, "When do I add ro after a noun?"],
      [5, "How do I say ‘my’, ‘your’ and ‘their’?"],
      [9, "Where is ‘you’ in ‘I see you’?"],
      [10, "What links two words? · Ezâfe"],
      [16, "Where do I put a pronoun in a two-part verb?"],
    ],
  ],
  [
    "Verbs and time",
    [
      [3, "How do I know who’s going?"],
      [4, "Why can a present verb mean tomorrow?"],
      [7, "Where does mi- go in ‘come back’?"],
      [8, "How do I put a verb in the past?"],
      [19, "How do I say it keeps happening?"],
      [20, "How do I say what I was doing?"],
      [22, "Why do both verbs have an ending?"],
    ],
  ],
  [
    "Questions and politeness",
    [
      [11, "How do I suggest another time?"],
      [13, "How do I ask ‘Do you remember?’"],
      [14, "How do I sound less certain?"],
      [15, "How can one invitation work at the door and at the table?"],
      [23, "Why ask a negative question?"],
      [24, "How do I suggest we start?"],
    ],
  ],
  [
    "Comparing and connecting ideas",
    [
      [6, "How do I ask for something louder?"],
      [12, "What goes between donbâl-e and the verb?"],
      [17, "How do I give a reason or a result?"],
      [18, "What comes before ‘cheaper’?"],
      [21, "How do I ask where news came from?"],
    ],
  ],
];

function grammarIndex(c) {
  return `<details class="study-index"><summary>Find a grammar question</summary>
    ${topics
      .map(
        ([title, items]) => `<h3>${esc(title)}</h3>
      ${items.map(([n, question]) => `<a href="#path/${n}" ${c === n - 1 ? 'aria-current="page"' : ""}><b>${num(n)}</b>${esc(question)}</a>`).join("")}`,
      )
      .join("")}
  </details>`;
}

export function pathPage(c) {
  const [back, bridge] = bridges[c],
    [name, chunks, why] = patterns[c];
  const group = lessons.slice(5 * c, 5 * c + 5),
    tried = s.checks[c];
  const plan = group
    .map((l) => {
      const done = s.done.includes(l.id);
      return `<div class="learn-step"><a href="#lesson/${l.id + 1}" class="lesson-topic">
   <b>${done ? icon("CircleCheck", 19) : num(l.index + 1)}</b>
   <span><strong>${esc(l.title)}</strong>${esc(threads[l.id].skill)}</span></a>
   <a class="text" href="#lesson/${l.id + 1}/start">${icon(s.independent.includes(l.id) ? "CircleCheck" : "Mic", 16)} You start</a></div>`;
    })
    .join("");
  pathShell(
    c,
    "path",
    `<section class="learn-panel">
   <div class="eyebrow">Sentence pattern</div>
   <h2>${esc(name)}</h2>
   <p>${esc(bridge)}</p>
   ${back ? `<a class="text" href="#path/${back}">${icon("RotateCcw", 16)} Review ${num(back)} · ${esc(patterns[back - 1][0])}</a>` : ""}
   <div class="grammar-diagram" dir="rtl">${chunks.map(([p, r, e]) => `<div dir="ltr">${tokens({ fa: p, say: r }, () => "")}<small>${esc(e)}</small></div>`).join("")}</div>
   <p>${esc(why)}</p>
   <button class="secondary" data-action="pathPattern/${c}">${icon("BookA", 18)} Try the pattern</button>
   ${grammarIndex(c)}</section>
   <section class="learn-panel"><div class="study-top"><h2>Your five lessons</h2><b>${group.filter((l) => s.done.includes(l.id)).length} / 5</b></div>
   ${plan}
   <p class="learn-hint">Choose “You start” to take the first turn without seeing a script.</p></section>
   ${written(c)}
   <section class="learn-panel"><div class="eyebrow">Chapter check</div><h2>Can you do it without a script?</h2>
   <p>${esc(missions[c].situation)}</p>
   ${tried ? `<p>Last check · ${tried.score} of 4 answers matched. You marked ${missions[c].criteria.filter((_, i) => tried.tasks & (1 << i)).length} of 3 speaking goals.</p>` : ""}
   <a class="primary" href="#check/${c + 1}">${tried ? "Try again" : "Start chapter check"}</a>
   </section>${together(c)}
   <div class="study-top">${c ? `<a class="text" href="#path/${c}">Previous chapter</a>` : ""}
   <a class="text" href="${c === 23 ? "#rewards" : "#path/" + (c + 2)}">${c === 23 ? "Lesson rewards" : "Next chapter"}</a></div>`,
  );
}
