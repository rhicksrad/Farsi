import { askableLine } from "./word-map.js";
import { register, suggestion } from "./register.js";
import { contextLink } from "./lookup.js";
import { soundGuide } from "./readings.js";
import { correction, compare } from "./corrections.js";
import { expressions, intro, asides } from "./expressions.js";
import { lessons, normalize, shuffled } from "./course.js";
import { state as s, save, focusQueue, rememberMiss } from "./store.js";
import { esc, fa, icon, num, play } from "./ui.js";
import { openDialog, bookmark } from "./shared.js";

export const portrait =
  '<img class="portrait" src="./book/compact/arash.webp" alt="Arash">';
function example(w, label) {
  return `<section class="tone"><div class="between"><span class="eyebrow">${label}</span><span>${compare(w.id)}${correction(w.id)}${bookmark(w.id)}</span></div>
    ${askableLine(w)}${s.roman ? `<p class="saying">${esc(w.say)}</p>` : ""}
    <div class="lineend">${play(w.id)}<strong>${esc(w.en)}</strong></div></section>`;
}

export function lessonCoach(id) {
  const e = expressions[id];
  const pick = suggestion(e);
  return `<details class="arash-tip">
   <summary>${portrait}<div><strong>${register(id).careful ? "Nima’s polite version" : "How Arash says it"}</strong><small>${fa(pick.fa, pick.say)} · ${esc(pick.en)}</small></div>${icon("ChevronDown", 18)}</summary>
   ${comparison(id)}
   </details>`;
}

function doubleAct(c) {
  const duo = asides.slice(2 * c, 2 * c + 2);
  return `<section class="double-act">
   <div class="between"><h3>Arash &amp; Nima</h3><button class="text" data-action="aside/${duo[0].id}">${icon("Play")} Play both</button></div>
   ${duo
     .map(
       (
         w,
         i,
       ) => `<article class="line ${i ? "you" : ""}">${play(w.id)}<div class="speech"><small>${i ? "Nima" : "Arash"}${compare(w.id)}${correction(w.id)}</small><strong>${esc(w.en)}</strong></div>
    <div class="translation">${askableLine(w)}${s.roman ? `<small>${esc(w.say)}</small>` : ""}</div>${bookmark(w.id)}</article>`,
     )
     .join("")}
 </section>`;
}
function comparison(id) {
  const e = expressions[id];
  const tip = register(id);
  const informal = example(e.casual, "Arash · " + tip.label);
  const polite = example(e.polite, "Nima · Polite");
  return `<div class="manners ${tip.careful ? "caution" : ""}"><strong>Safe to say?</strong> ${esc(tip.advice)}</div>
 <div class="tones">${tip.careful ? polite + informal : informal + polite}</div>
 <p class="coachquote">${esc(e.note)}</p>
 <div class="row"><button class="secondary" data-action="testTone/${id}">${icon("Headphones")} Test my ear</button>${__KETAB_CLOUD__ ? `<button class="secondary" data-action="askArash/tone" aria-haspopup="dialog">${icon("MessageCircle", 17)} Ask Arash</button>` : ""}<button class="text" data-action="ask/${id}">${__KETAB_CLOUD__ ? "ChatGPT voice prompt" : "Practise with Arash"} ${icon("ExternalLink", 17)}</button></div>`;
}

export function arash(id) {
  const l = lessons[id];
  s.street = id;
  save();
  document.querySelector("main").innerHTML = `<div class="wrap arash-page">
   <div class="intro-coach">${portrait}<div><div class="eyebrow">Tehran · Vancouver</div><h1>Salâm, I’m <em>Arash.</em></h1>
   <p>My first winter in Vancouver I learned three words for rain. I’ll teach you what I’d say to my friends. Nima will tell you what to say to their parents.</p>
   <div class="row">${play(intro.id)} ${fa(intro.fa, intro.say)} ${compare(intro.id)}</div></div></div>
   <div class="coach-grid">
   <section class="paper coach-card">
     <div class="between"><a class="eyebrow" href="#lesson/${id + 1}">Lesson ${num(id + 1)} · ${esc(l.chapter.title)}</a>
     <div class="tools"><a class="tool" href="#arash/${id === 0 ? 120 : id}" aria-label="Previous expression">${icon("ChevronLeft")}</a><a class="tool" href="#arash/${id === 119 ? 1 : id + 2}" aria-label="Next expression">${icon("ChevronRight")}</a></div></div>
     <h2>${esc(l.title)}</h2>
     ${comparison(id)}
     ${doubleAct(l.c)}
   </section>
   <div class="dictionary"><h3>Street Farsi</h3>
    <label class="input">${icon("Search")}<input id="expression" placeholder="Search all 120 pairs" aria-label="Find slang" type="search" dir="auto"></label>
   <div class="expression-list"></div></div>
   </div>
   <p class="help">Arash is a fictional 26-year-old Iranian expat. Amir voices Arash. Nima is his deadpan friend, voiced by George. Use Compare on Nima’s lines to hear an Iranian Persian model. Friends, families and regions use expressions differently.</p>
   </div>`;
  const list = document.querySelector(".expression-list");
  function results(text) {
    const q = normalize(text);
    list.innerHTML =
      expressions
        .filter((e) =>
          [
            e.note,
            register(e.lesson).label,
            register(e.lesson).advice,
            lessons[e.lesson].title,
            ...[e.casual, e.polite].flatMap((w) => [
              w.en,
              w.fa,
              w.say,
              soundGuide(w),
            ]),
          ].some((t) => normalize(t).includes(q)),
        )
        .map(
          (e) =>
            `<a class="${e.lesson === id ? "here" : ""}" href="#arash/${e.lesson + 1}">${fa(e.casual.fa, e.casual.say)}<small>${esc(e.casual.en)} · <b>${register(e.lesson).label}</b></small></a>`,
        )
        .join("") || "<p>No matches. Try a shorter phrase.</p>";
  }
  results("");
  const here = list.querySelector(".here");
  const center = () => {
    if (here.isConnected)
      list.scrollTop = here.offsetTop - list.clientHeight / 3;
  };
  center();
  document.fonts.ready.then(center);
  document.querySelector("#expression").oninput = (ev) =>
    results(ev.target.value);
}

let target;
export function toneQuiz(id, answer) {
  const e = expressions[id];
  if (answer === undefined) target = shuffled([e.casual, e.polite])[0];
  const answered = answer !== undefined;
  const right = answer === target.id;
  if (answered && !right) rememberMiss(target.id);
  openDialog(
    "Who am I talking to?",
    `<div class="quiz-intro">${icon("Headphones", 25)} ${play(target.id, true)} ${fa(target.fa, target.say)}</div><p>Which version did you hear?</p>
    <div class="options">${[e.casual, e.polite].map((w, i) => `<button data-action="toneAnswer/${w.id}" ${answered ? "disabled" : ""} class="${answered && target === w ? "right" : ""}">${i ? "More polite" : "With friends"}</button>`).join("")}</div>
    ${answered ? `<p role="status"><b>${right ? "You’ve got it." : "I’ll put this in your practice queue."}</b> ${esc(e.note)}</p><button class="primary" data-action="close">Got it</button>` : ""}`,
  );
}

export function ask(id) {
  const { casual, polite, note } = expressions[id];
  const focus = focusQueue()
    .filter((n) => n >= 975 && n < 1215)
    .slice(0, 3);
  const text = `Be Arash, my fictional 26-year-old Iranian friend from Tehran now living in Vancouver. I'm Ryan, an English-speaking game developer learning conversational Iranian Farsi. Coach me with warmth, quick wit and realistic Tehrani slang. Take the role of someone in this scene: ${lessons[id].chapter.aim} Give me only one short spoken Persian turn at a time and wait. Help me use “${casual.fa}” (${casual.say}, ${casual.en}) with a friend, then switch the situation so “${polite.fa}” (${polite.say}, ${polite.en}) fits. ${note} Register advice: ${register(id).advice} ${focus.length ? "Work in one of these phrases I missed: " + focus.map((n) => expressions[Math.floor((n - 975) / 2)][n % 2 ? "casual" : "polite"].fa).join(" / ") + "." : ""} Speak only in Farsi. Write English hints and word-by-word phonetic spellings on screen. Tell me if the register is off and let me retry. When I say finish, give me one correction and a useful reply in Persian, romanization and English.`;
  openDialog(
    "Talk with Arash",
    `<p>Copy this role-play into ChatGPT and switch to voice there. It includes the lesson and up to three phrases to revisit. Your notes, photos and audio stay out of the prompt.</p>
    <textarea readonly id="prompt">${esc(text)}</textarea><div class="row"><button class="primary" data-action="copy">${icon("ClipboardCopy")} Copy prompt</button><a class="secondary" target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/">Open ChatGPT ${icon("ExternalLink")}</a></div>`,
  );
}

export function tuneUp(rows) {
  const queue = focusQueue().filter((n) => rows[n]);
  if (!queue.length) return "";
  const w = rows[queue[0]];
  return `<div class="tune"><div class="row">${portrait}<div><span class="eyebrow">Arash’s picks · ${queue.length} to revisit</span><h3>Let’s try that one again.</h3></div></div>
  <p>${esc(w.en)}</p><div class="row"><button class="primary" data-action="review/focus">Review my misses</button>${contextLink(w) ? `<a class="text" href="${contextLink(w)}">See it in context</a>` : ""}</div></div>`;
}
