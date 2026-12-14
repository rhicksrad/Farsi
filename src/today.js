import { lessons } from "./course.js";
import { expressions } from "./expressions.js";
import { register } from "./register.js";
import { nextEar, newDay, rememberTurn } from "./routine.js";
import { state as s, save, today } from "./store.js";
import { icon, esc, fa, play, num, arrow } from "./ui.js";
import { speedControl } from "./counting.js";
import { prepareWord, release, silence } from "./media.js";
import { answerLine, rehearsal } from "./rehearsal.js";
import { teaToday } from "./tea-cards.js";
import { exchanges } from "./spoken.js";
import { miniature } from "./tea.js";

export function invitations(due = 0) {
  const d = s.daily?.day === today() ? s.daily.marks.length : 0;
  const topic = teaToday();
  return `<div class="daily-invitations">
  <a href="#five" class="five-link"><span class="petal-seal">${icon("AudioLines", 25)}</span>
   <div><strong>Today’s five</strong>
   <span>${d === 5 ? "Five done · See your recap" : d ? d + " of 5 done · Pick up here" : due ? due + " due for review · Start here" : "Listen, recall and speak"}</span></div>
   <div class="beads" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i class="${i < d ? "lit" : ""}"></i>`).join("")}</div>${arrow}
  </a>
  <a href="#tea" class="tea-link">${miniature(topic * 5)}
   <div><strong>Tea with Hossein</strong><span>${num(topic + 1)} · ${esc(exchanges[topic].title)}</span></div>${arrow}
  </a></div>`;
}

const names = [
  "Tune your ear",
  "From memory",
  "Read the room",
  "Answer Arash",
  "Change the scene",
];
let answered = null,
  extra;
export function startRound(next, rows, earOnly = false) {
  answered = null;
  extra = earOnly ? nextEar() : null;
  if (!extra && s.daily?.day !== today()) {
    s.daily = newDay(s, next, today());
    save();
  }
  render(rows);
}

function listen(task, rows) {
  const done = answered !== null;
  const right = answered === task.id;
  const w = rows[task.id];
  return `<div class="ear-question">
 <h2>Which number did you hear?</h2>
 <p>Play the clip as often as you want. Then pick the number.</p>
 <div class="ear-prompt">${play(task.id)}${icon("AudioWaveform", 38)}</div>
 <div class="number-choice">${task.options.map((id) => `<button class="${done && task.id === id ? "right" : answered === id ? "wrong" : ""}" data-action="answerFive/${id}" ${done ? "disabled" : ""}>${rows[id].n}${done && task.id === id ? icon("Check", 19) : answered === id ? icon("X", 19) : ""}</button>`).join("")}</div>
 ${
   done
     ? `<div role="status"><h3>${right ? "You heard it." : "That was " + w.n + "."}</h3>
 <p>Play them side by side. Listen for the vowel and the ending.</p>
 <div class="ear-compare">${task.options.map((id) => answerLine(rows[id])).join("")}</div></div>`
     : ""
 }</div>`;
}
function tone(task, rows) {
  const w = rows[task.id],
    pair = expressions[w.lesson],
    context = register(w.lesson);
  const done = answered !== null;
  const polite = w.id === pair.polite.id;
  return `<div><p class="eyebrow">Arash &amp; Nima · ${esc(lessons[w.lesson].title)}</p>
 <h2>${polite ? "Which is the more polite way to say it?" : "Which sounds more casual?"}</h2>
 <p>${polite ? "Think of a first meeting. Listen for the way you address the other person." : "Pick the more familiar line. Listen for how the endings change."}</p>
 <div class="tone-choice">${task.options
   .map((id) => {
     const line = rows[id];
     return `<div class="${done && task.id === id ? "right" : answered === id ? "wrong" : ""}">${play(id, true)}<button data-action="answerFive/${id}" ${done ? "disabled" : ""}>${fa(line.fa, line.say)}<span>${esc(line.en)}</span></button>
 ${done ? `<strong>${id === pair.polite.id ? "Polite" : context.label}</strong>` : ""}</div>`;
   })
   .join("")}</div>
 ${
   done
     ? `<div class="answer-tip" role="status"><h3>${answered === w.id ? "Good ear." : polite ? "Try the polite line." : "Listen again for the casual line."}</h3>
 <p>${esc(pair.note)}</p>${context.careful ? `<p>${esc(context.advice)}</p>` : ""}</div>`
     : ""
 }
 </div>`;
}
function speaking(task, rows, l) {
  const w = rows[task.id];
  const cue = task.kind === "cue" ? rows[w.id - 1] : null;
  if (cue) prepareWord(cue.id);
  const source = s.focus[w.id]
    ? "A line you missed"
    : s.schedule[w.id]?.due <= today()
      ? "Due for review"
      : s.saved.includes(w.id)
        ? "From your phrasebook"
        : "In Farsi";
  const instruction = task.kind === "change" ? l.challenge : w.en;
  return `${cue ? `<div class="arash-cue">${play(cue.id)}<div><b>Listen to Arash</b><details><summary>Show his line</summary>${fa(cue.fa, cue.say)}<p>${esc(cue.en)}</p></details></div></div>` : ""}
 ${rehearsal(w, instruction, task.kind === "change" ? l.title : cue ? "Your reply" : source)}
 <div class="self-mark"><p>Could you say it without help?</p><div class="row">
 <button class="secondary" data-action="nextFive/0">${icon("RotateCcw", 16)} Again</button>
 <button class="primary" data-action="nextFive/1">${icon("Check", 16)} Got it</button></div></div>`;
}
function recap(day, rows) {
  const count = day.marks.filter(Boolean).length;
  return `<div class="day-recap"><h2>Five turns, Ryan.</h2>
 <p>${count === 5 ? "You got all five. Try using one with Hossein today." : 5 - count + " to revisit. Play any line again or go to Practice to work on it."}</p>
 ${day.steps.map((t, i) => `<div class="recap-row"><span>${day.marks[i] ? icon("Check", 18) : icon("RotateCcw", 18)}</span>${answerLine(rows[t.id])}</div>`).join("")}
 <div class="row"><a class="primary" href="#tea">Tea with Hossein ${arrow}</a>
 <a class="secondary" href="#practice">Practice</a></div></div>`;
}
function render(rows) {
  const daily = s.daily,
    index = extra ? 0 : daily.marks.length;
  const lesson = lessons[extra ? 0 : daily.lesson];
  const task = extra || daily.steps[index];
  if (task?.options) task.options.forEach(prepareWord);
  const title = extra ? "Number practice" : "Today’s five";
  const progress = extra
    ? "Listening"
    : index === 5
      ? "Complete"
      : names[index];
  const content = !task
    ? recap(daily, rows)
    : task.kind === "ear"
      ? listen(task, rows)
      : task.kind === "tone"
        ? tone(task, rows)
        : speaking(task, rows, lesson);
  document.querySelector("main").innerHTML = `<div class="narrow daily">
  <div class="exchange-nav between"><a href="${extra ? "#numbers" : "#home"}" class="back">${icon("ArrowLeft", 16)} ${extra ? "Numbers" : "Textbook"}</a>
    ${speedControl()}</div>
  <div class="day-cover">
  <div><div class="eyebrow">${extra ? "0–100" : index === 5 ? "5 of 5" : index + 1 + " of 5"} · ${progress}</div>
  <h1>${title}</h1>
  ${!extra ? `<div class="stitches">${names.map((name, i) => `<i class="${i === index ? "here" : i < index ? "done" : ""}"></i>`).join("")}</div>` : ""}</div>${miniature(extra ? Math.min(119, task.id - 1265) : lesson.id)}</div>
  <section class="paper daily-content">${content}
  ${answered !== null ? `<div class="end"><button class="primary" data-action="nextFive">${extra ? "Another number" : "Next turn"} ${arrow}</button></div>` : ""}</section>
  <div class="between tea-foot"><a href="#practice">Practice</a>${extra ? "" : `<a href="#lesson/${lesson.id + 1}">${esc(lesson.title)} ${arrow}</a>`}</div></div>`;
}
export function roundAction(action, n, rows) {
  const daily = s.daily;
  const task = extra || daily?.steps[daily.marks.length];
  if (!task) return;
  if (action === "answerFive") {
    if (answered !== null || !task.options?.includes(n)) return;
    answered = n;
    if (extra) {
      rememberTurn(s, task.id, n === task.id, today());
      save();
    }
    silence();
    render(rows);
    return;
  }
  if (task.options && answered === null) return;
  if (!task.options && ![0, 1].includes(n)) return;
  silence();
  release();
  if (extra) {
    extra = nextEar(extra);
  } else {
    const ok = task.options ? answered === task.id : n === 1;
    rememberTurn(s, task.id, ok, today());
    daily.marks.push(ok);
    save();
  }
  answered = null;
  render(rows);
  window.scrollTo(0, 0);
}
