import { missions } from "./mission-data.js";
import { exchanges } from "./spoken.js";
import { teaToday } from "./tea-cards.js";
import { state as s, save, toast } from "./store.js";
import { icon, esc, num, arrow } from "./ui.js";
import { speedControl } from "./counting.js";
import { prepareWord, release, silence } from "./media.js";
import { answerLine, rehearsal } from "./rehearsal.js";
import { scene } from "./illumination.js";
import "./sessions.css";

const art = new URL("./book/scenes/", document.baseURI).href;
const preview = new URL("./book/compact/scenes/", document.baseURI).href;
export const miniature = (lesson, full = false) =>
  `<div class="small-paint" aria-hidden="true" style="${scene(lesson, full ? art : preview)}"></div>`;

const cardLabel = (i) =>
  `${num(i + 1)} · ${esc(exchanges[i].title)}${s.tea.includes(i) ? " ✓" : ""}`;
const count = (index) =>
  `${s.tea.includes(index) ? "✓ Practised · " : ""}${s.tea.length} of 24 conversations tried`;
function endAction(index) {
  const next = (index + 1) % exchanges.length;
  return s.tea.includes(index)
    ? `<a class="primary" href="#tea/${next + 1}">Another conversation ${arrow}</a>`
    : `<button class="primary" data-action="teaDone">${icon("Check")} Mark practised</button>`;
}

// Update completion markers without throwing away a typed or recorded turn.
export function refreshTeaProgress(index) {
  const select = document.querySelector("#tea-card");
  if (!select) return;
  for (const opt of select.options) opt.innerHTML = cardLabel(opt.index);
  document.querySelector(".tea-foot span").textContent = count(index);
  if (
    document.querySelector('.tea-steps [data-action="teaTurn/2"][aria-current]')
  )
    document.querySelector(".tea-main .end").innerHTML = endAction(index);
}

export function tea(index, turn = 0) {
  const entry = exchanges[index];
  const next = (index + 1) % exchanges.length;
  const today = teaToday();
  const example = entry.lines[1];
  entry.lines.forEach((w) => prepareWord(w.id));
  document.querySelector("main").innerHTML = `<div class="wrap exchange">
 <div class="between exchange-nav">
 <a class="back" href="#home">${icon("ArrowLeft", 17)} Textbook</a>
 <div class="row"><button class="text" data-action="teaToday">Today's card</button>${speedControl()}</div></div>
 <section class="tea-table">
 <div class="tea-side">
  ${miniature(index * 5, true)}
  <div class="tea-side-text"><p class="eyebrow">${today === index ? "Today · " : ""}Conversation ${num(index + 1)} of 24</p>
  <h1>Tea with <em>Hossein</em></h1>
  <p>You ask in Farsi. Hossein answers in English. Use two phones, pass this one back and forth, or rehearse on your own.</p>
  <div class="tea-pick">
    <a class="tool" aria-label="Previous conversation" href="#tea/${index || 24}">${icon("ChevronLeft")}</a>
    <label class="select"><select id="tea-card" aria-label="Choose a conversation">${exchanges.map((_, i) => `<option value="${i + 1}" ${i === index ? "selected" : ""}>${cardLabel(i)}</option>`).join("")}</select>${icon("ChevronDown", 16)}</label>
    <a class="tool" aria-label="Next conversation" href="#tea/${next + 1}">${icon("ChevronRight")}</a>
  </div>
  <details><summary>Find the same card on his phone</summary>
  <p>Hossein can open his book’s contents, choose Tea with Ryan by the standings and pick card ${num(index + 1)}. Both books change cards at midnight in Vancouver.</p>
  <p>Practice recordings and replies stay on your own device. Only completed lesson totals count in the race.</p></details>
  </div>
 </div>
 <div class="tea-main">
 <div class="tea-steps" aria-label="Conversation steps">${["Ask", "Listen", "Follow up"].map((text, i) => `<button data-action="teaTurn/${i}" ${i === turn ? 'aria-current="step"' : ""}><span>${i + 1}</span>${text}</button>`).join("")}</div>
 <h2>${esc(entry.title)}</h2>
 ${
   turn === 1
     ? `<div class="guest-turn"><div class="eyebrow">Hossein’s turn</div>
 <h3>What’s your own answer?</h3>
 <p>Take a moment to answer Ryan’s question in English. The example is one way to start.</p>
 ${answerLine(entry.lines[0])}
 <details><summary>Show an example reply</summary>
 <h3>${esc(example.en)}</h3>${answerLine(example, false)}</details></div>`
     : rehearsal(
         entry.lines[turn],
         entry.lines[turn].en,
         turn === 0 ? "Ryan · Ask in Farsi" : "Ryan · Keep it going",
       )
 }
 <div class="end">${turn < 2 ? `<button class="primary" data-action="teaTurn/${turn + 1}">${turn === 0 ? "Hossein’s turn" : "Ask a follow-up"} ${arrow}</button>` : endAction(index)}</div>
 </div>
 </section>
 <details class="learn-panel for-two"><summary>One more round · Keep your answers secret</summary>
 <p>Ryan speaks Persian. Hossein speaks English.</p><p>${esc(missions[index].together)}</p></details>
 <div class="between tea-foot"><span>${count(index)}</span><a href="#lesson/${index * 5 + 1}">Chapter ${num(index + 1)} ${arrow}</a></div>
 </div>`;
  document.querySelector("#tea-card").onchange = (e) => {
    location.hash = "tea/" + e.target.value;
  };
}

export function teaAction(action, n, index) {
  if (action === "teaToday") {
    if (index !== teaToday()) location.hash = "tea/" + (teaToday() + 1);
    else {
      silence();
      release();
      tea(index);
    }
    return;
  }
  if (action === "teaDone") {
    if (!s.tea.includes(index)) s.tea.push(index);
    if (!save()) {
      s.tea = s.tea.filter((id) => id !== index);
      return;
    }
    toast("Conversation saved as practised.");
    n = 2;
  }
  silence();
  release();
  tea(index, n);
  const el = document.querySelector(".tea-main");
  if (
    el.getBoundingClientRect().top < 0 ||
    matchMedia("(max-width:820px)").matches
  )
    el.scrollIntoView({ block: "start" });
}
