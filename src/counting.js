import { numbers } from "./numbers.js";
import { fa, icon, esc } from "./ui.js";
import { state, save } from "./store.js";
import { silence, speak } from "./media.js";
import { preparePack } from "./speech-cache.js";
import "./counting.css";

const persian = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
// Distinguish the short vowels in 2 and 3 from English "do" and "see".
const guide = (w) => w.say.replace(/\bse$/, "seh").replace(/\bdo$/, "doh");
const range = (d) => numbers.slice(d * 10, d === 9 ? 101 : d * 10 + 10);
const label = (d) => d * 10 + "–" + (d === 9 ? 100 : d * 10 + 9);
let group = 0;

export function speedControl() {
  return `<button class="secondary speed-guide" data-action="guideSpeed" aria-label="Slow playback" aria-pressed="${state.slow}">${state.slow ? "0.75" : "1"}×</button>`;
}
export function speedClick() {
  silence();
  state.slow = !state.slow;
  save();
  document.querySelectorAll(".speed-guide").forEach((el) => {
    el.textContent = (state.slow ? "0.75" : "1") + "×";
    el.setAttribute("aria-pressed", String(state.slow));
  });
}

export function counting(at = 0) {
  group =
    Number.isInteger(at) && numbers[at] ? Math.min(9, Math.floor(at / 10)) : 0;
  return `<section class="counting" aria-label="Counting in Persian">
    <div class="between"><h2>Numbers <em>0–100</em></h2>${speedControl()}</div>
    <p>Tap a number to hear it. For 21, join 20 and 1 with a short <b>o</b>, like <em>beest-o yek</em>.</p>
    <div class="count-ranges" role="group" aria-label="Choose a number range">
     ${Array.from({ length: 10 }, (_, i) => `<button data-action="decade/${i}" aria-pressed="${i === group}">${label(i)}</button>`).join("")}
    </div>
    <a class="text ear-link" href="#ear">${icon("Headphones", 17)} Test my ear</a>
    <div id="count-cards">${cards()}</div>
  </section>`;
}
function cards() {
  preparePack("numbers-" + group);
  const values = range(group);
  return `<div class="count-tools between">
    <button class="primary" data-action="countRange" data-label="Play ${label(group)}">${icon("Play", 16)} Play ${label(group)}</button>
    <div class="row">
      <button class="tool" data-action="decade/${group - 1}" aria-label="Previous range" ${group === 0 ? "disabled" : ""}>${icon("ArrowLeft")}</button>
      <button class="tool" data-action="decade/${group + 1}" aria-label="Next range" ${group === 9 ? "disabled" : ""}>${icon("ArrowRight")}</button>
    </div>
  </div>
  <div class="number-grid">
   ${values
     .map(
       (
         w,
       ) => `<button class="number-card" data-action="count/${w.n}" data-example="${w.id}" aria-label="Play ${w.n}, ${esc(w.say)}">
     <span class="number-symbol"><strong>${w.n}</strong><span lang="fa" dir="rtl">${persian(w.n)}</span></span>
     <span class="number-name">${fa(w.fa, guide(w))}${state.roman && w.say.includes(" o ") ? `<small>${esc(w.say.replace("si o ", "si-yo ").replace(" o ", "-o "))}</small>` : ""}</span>
     <span class="listen-icon">${icon("Volume2", 18)}</span>
   </button>`,
     )
     .join("")}
  </div>`;
}
export function countAction(action, n) {
  if (action === "countRange") return speak(range(group).map((w) => w.id));
  if (action === "count") return speak(numbers[n].id, false, true);
  if (action === "decade" && n >= 0 && n < 10) {
    silence();
    group = n;
    const buttons = document.querySelectorAll(".count-ranges button");
    buttons.forEach((btn, i) =>
      btn.setAttribute("aria-pressed", String(i === n)),
    );
    document.querySelector("#count-cards").innerHTML = cards();
    buttons[n].focus({ preventScroll: true });
  }
}
