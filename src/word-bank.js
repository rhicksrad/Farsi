import { phrases, lessons, shuffled } from "./course.js";
import { esc, fa, icon } from "./ui.js";
import { explanation } from "./word-map.js";
import { selectCards, indexCards, keepWord } from "./study-cards.js";
import { state, today } from "./store.js";
import { contextLine, pathShell, refreshDue } from "./study.js";
import { silence } from "./media.js";

let cache;
const example = (
  w,
) => `${contextLine(phrases[w.id], lessons[w.lesson].title, w.index)}
  <a class="text" href="#lesson/${w.lesson + 1}/map-${(w.id % 4) + 1}-${w.index + 1}">${icon("Network", 16)} Open word map</a>`;
const hear = (w) =>
  `<button class="bank-term" data-term="${esc(w.say)}" aria-label="Hear ${esc(w.say)}">${icon("Volume2", 17)}${fa(w.fa, w.say)}</button>`;
const toggle = (w) =>
  `<button class="bank-toggle" type="button" data-save-word="${w.key}" aria-pressed="${!!state.wordReview[w.key]}">${icon(state.wordReview[w.key] ? "CircleCheck" : "Bookmark", 16)} ${state.wordReview[w.key] ? "In review" : "Keep"}</button>`;
function examples(words) {
  return words
    .map(
      (w, i) =>
        `<section>${i ? `<div class="study-top"><strong>${esc(w.meaning)}</strong>${toggle(w)}</div>` : ""}${example(w)}</section>`,
    )
    .join("");
}
function row(words, open = false) {
  const w = words[0],
    card = state.wordReview[w.key];
  return `<article class="bank-row">
 <div>${hear(w)}<strong>${esc(w.meaning)}</strong>${toggle(w)}</div>
 <details data-examples="${w.key}" ${open ? "open" : ""}><summary>${words.length === 1 ? "Hear in context" : words.length + " examples"}${card ? (card.due <= today() ? " · Due today" : " · Due in " + (card.due - today()) + " days") : ""}</summary>
 ${open ? examples(words) : ""}</details></article>`;
}
export async function wordBank(c, start = "chapter") {
  const el = pathShell(c, "words", '<p role="status">Opening word maps…</p>');
  let list;
  try {
    cache ??= Promise.all(
      phrases.map(async (p) => (await explanation(p.id)).glosses),
    ).then(indexCards);
    list = await cache;
  } catch {
    cache = undefined;
    el.innerHTML =
      '<p>Couldn’t open the word maps. Check your connection and try again.</p><button class="secondary">Try again</button>';
    el.querySelector("button").onclick = () => wordBank(c, start);
    return;
  }
  if (!el.isConnected) return;
  const modes = [
    ["chapter", "Chapter"],
    ["learned", "Completed lessons"],
    ["all", "All lessons"],
    ["kept", "In review"],
    ["due", "Due today"],
  ];
  let filter = modes.some(([value]) => value === start) ? start : "chapter",
    query = "",
    limit = 12,
    items = [],
    deck = [],
    score = 0,
    at = 0;
  const display = (focus = "") => {
    el.innerHTML = `<section class="learn-panel">
  <h2>Word bank</h2><p>These are the forms you hear in conversation. Keep a word to review it with its sentence.</p>
  <div class="bank-filters" role="group" aria-label="Choose vocabulary">${modes.map(([mode, label]) => `<button data-scope="${mode}" aria-pressed="${filter === mode}">${label}</button>`).join("")}</div>
  <label class="input">${icon("Search", 18)}<input type="search" id="bank-q" dir="auto" placeholder="English, Persian or phonetics" value="${esc(query)}" aria-label="Search these words"></label>
  <div class="study-top"><span id="bank-size" role="status"></span><button class="primary" data-drill="start"></button></div>
  <div id="bank-items"></div></section>`;
    el.querySelector("#bank-q").oninput = (e) => {
      query = e.target.value;
      limit = 12;
      draw();
    };
    draw();
    if (focus) el.querySelector(focus)?.focus({ preventScroll: true });
  };
  function draw() {
    items = selectCards(list, {
      c,
      filter,
      query,
      done: new Set(state.done),
      review: state.wordReview,
      day: today(),
    });
    const total = items.length;
    const unit = ["kept", "due"].includes(filter) ? "card" : "word form";
    const run = el.querySelector("[data-drill]");
    run.disabled = !total;
    run.textContent = total ? "Practise " + Math.min(10, total) : "Practise";
    el.querySelector("#bank-size").textContent =
      total + " " + unit + (total === 1 ? "" : "s");
    let empty = query
      ? "Try another spelling or choose All lessons."
      : filter === "due"
        ? "You’re caught up. Keep more words or practise any chapter."
        : filter === "learned"
          ? "Finish a lesson to see its words here."
          : "Choose Keep on a word map or in any chapter.";
    el.querySelector("#bank-items").innerHTML = total
      ? items
          .slice(0, limit)
          .map((words) => row(words))
          .join("") +
        (limit < total
          ? '<button class="secondary" data-drill="more">Show more</button>'
          : "")
      : `<p>${empty}</p>`;
  }
  function practice() {
    const w = deck[at];
    el.innerHTML = `<section class="learn-panel recall-card"><div class="study-top"><div class="eyebrow">Word recall · ${Math.min(at + 1, deck.length)} of ${deck.length}</div><button class="text" data-drill="back">Back to words</button></div>
  ${
    w
      ? `<h2>${esc(w.meaning)}</h2>
  <p>${esc(lessons[w.lesson].title)} · Say the word in Persian.</p>
  <button class="primary" data-drill="reveal">Check my word</button>
  <div class="recall-answer" hidden>${hear(w)}${example(w)}
    <p>Did you remember this form? Your rating sets the next review.</p>
    <div class="row"><button class="secondary" data-drill="again">Again tomorrow</button><button class="primary" data-drill="known">Got it</button></div>
  </div>`
      : `<h2>${score} of ${deck.length} recalled</h2><p>${deck.length - score ? `${deck.length - score} to revisit tomorrow.` : "All clear for this round."} Words you recalled return in 2 to 32 days.</p>
  <a class="primary" href="#path/${c + 1}">Study path</a>`
  }</section>`;
    el.querySelector("h2").tabIndex = -1;
    el.querySelector("h2").focus({ preventScroll: true });
    el.scrollIntoView({ block: "start" });
  }
  // A common form can have dozens of uses. Only build their word maps on demand.
  el.addEventListener(
    "toggle",
    (event) => {
      const details = event.target;
      if (
        !details.open ||
        !details.matches("[data-examples]") ||
        details.querySelector("section")
      )
        return;
      const words = items.find(
        ([w]) => w.key === Number(details.dataset.examples),
      );
      if (words) details.insertAdjacentHTML("beforeend", examples(words));
    },
    true,
  );
  el.onclick = (e) => {
    const btn = e.target.closest("[data-drill],[data-scope],[data-save-word]");
    if (!btn) return;
    silence();
    if (btn.dataset.scope) {
      filter = btn.dataset.scope;
      limit = 12;
      display(`[data-scope="${filter}"]`);
    } else if (btn.dataset.saveWord) {
      const key = Number(btn.dataset.saveWord);
      keepWord(key);
      refreshDue();
      const target = btn.closest(".bank-row");
      if (["kept", "due"].includes(filter)) {
        draw();
        return;
      }
      const open = target.querySelector("details").open;
      const updated = items.find((words) => words.some((w) => w.key === key));
      const tmp = document.createElement("div");
      tmp.innerHTML = row(updated, open);
      const next = tmp.firstElementChild;
      target.replaceWith(next);
      next
        .querySelector(`[data-save-word="${key}"]`)
        .focus({ preventScroll: true });
    } else
      switch (btn.dataset.drill) {
        case "more": {
          const first = limit;
          limit += 12;
          draw();
          el.querySelectorAll(".bank-term")[first]?.focus();
          break;
        }
        case "start":
          deck = (filter === "due" ? items : shuffled(items))
            .slice(0, 10)
            .map((words) => words[0]);
          score = at = 0;
          practice();
          break;
        case "back":
          display("[data-drill=start]");
          el.scrollIntoView({ block: "start" });
          break;
        case "reveal":
          btn.hidden = true;
          el.querySelector(".recall-answer").hidden = false;
          el.querySelector(".bank-term").focus({ preventScroll: true });
          break;
        case "again":
        case "known": {
          const yes = btn.dataset.drill === "known";
          if (yes) score++;
          keepWord(deck[at++].key, yes);
          refreshDue();
          practice();
          break;
        }
      }
  };
  display();
}
