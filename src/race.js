import { state, save } from "./store.js";
import { icon, fa } from "./ui.js";
import { privateSite } from "./album.js";

let standings,
  failed = false,
  busy = false,
  again = false;
const total = 120;
const valid = (n) => Number.isInteger(n) && n >= 0 && n <= total;

export function summary(a, b) {
  if (b === null) return "Waiting for the other book";
  if (a === total && b === total) return "Two books finished. Time for tea!";
  if (a === b)
    return a === 0
      ? "At the starting line"
      : "Tied at " + a + (a === 1 ? " lesson" : " lessons");
  const gap = Math.abs(a - b);
  return (
    (a > b ? "Ryan" : "Hossein") +
    " leads by " +
    gap +
    (gap === 1 ? " lesson" : " lessons")
  );
}
function rows(a, b) {
  const people = [
    ["Ryan", "Farsi", a, "ryan"],
    ["Hossein", "English", b, "hossein"],
  ];
  if (b !== null && b > a) people.reverse();
  return people
    .map(
      ([name, language, n, key], i) => `<div class="competitor ${key}">
 <span class="place">${b === null ? "–" : a === b ? "1" : i + 1}</span>
 <div><div class="between"><strong>${name} <small>${language}</small></strong>
 <b>${n === null ? "—" : n} <small>/ ${total}</small></b></div>
 <progress max="120" aria-label="${name}’s completed lessons" value="${n ?? 0}"></progress></div></div>`,
    )
    .join("");
}
export function racePanel(full = false) {
  if (!privateSite) return "";
  return `<section class="race ${full ? "race-full" : "race-brief"}" aria-label="Two-book scoreboard">
 <div class="between"><div class="eyebrow">${icon("Trophy", 16)} Book race</div>
 ${full ? `<button class="text" data-action="raceSync">${icon("RotateCcw", 16)} Refresh</button>` : `<a class="text" href="#race">Standings ${icon("ArrowRight", 16)}</a>`}</div>
 <div class="race-result" aria-live="polite">${result()}</div></section>`;
}
function result() {
  const a = Math.max(state.done.length, standings?.ryan ?? 0);
  const b = standings?.hossein ?? null;
  const msg = failed
    ? "Offline · Retry to update the standings"
    : b === null
      ? "Connecting the two books…"
      : summary(a, b);
  return `<h3>${msg}</h3><div class="scores">${rows(a, b)}</div>`;
}
export function scoreboard(next) {
  document.querySelector("main").innerHTML = `<section class="narrow">
 <div class="pagehead"><div class="eyebrow">Ryan &amp; Hossein</div>
 <h1>First to <em>120</em></h1><p>You’re learning Farsi. Hossein’s learning English. Each finished lesson earns one point, even if you practise it a dozen times.</p></div>
 ${racePanel(true)}
 <div class="race-tea"><img src="./book/folio/1.webp" alt=""><div><h3>${fa("دو تا چایی، لطفاً.", "do tâ châyi lotfan")}</h3>
 <p>Two teas, please. Ask Hossein how he takes his tea.</p><a class="text" href="#tea">Tea with Hossein ${icon("ArrowRight")}</a></div></div>
 <p class="help">Only totals travel between books. The scores refresh while this page is open. Completed lessons from your devices are combined when you reconnect.</p>
 <a class="primary" href="#lesson/${next + 1}">Continue learning ${icon("ArrowRight")}</a></section>`;
}
function paint() {
  document.querySelectorAll(".race-result").forEach((el) => {
    const html = result();
    if (el.innerHTML !== html) el.innerHTML = html;
  });
  document
    .querySelectorAll('[data-action="raceSync"]')
    .forEach((el) => (el.disabled = busy));
}
export async function syncRace() {
  if (!privateSite) return;
  if (busy) {
    again = true;
    return;
  }
  busy = true;
  paint();
  try {
    const res = await fetch("/api/race", {
      method: "POST",
      mode: "same-origin",
      redirect: "error",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: state.done }),
      signal: AbortSignal.timeout(14000),
    });
    if (!res.ok) throw Error();
    const data = await res.json();
    if (
      !valid(data.ryan) ||
      data.total !== total ||
      !Array.isArray(data.done) ||
      !data.done.every((n) => valid(n) && n < total) ||
      new Set(data.done).size !== data.done.length ||
      data.done.length > data.ryan
    )
      throw Error();
    const merged = [...new Set([...state.done, ...data.done])];
    if (merged.length > state.done.length) {
      state.done = merged;
      save();
      window.dispatchEvent(new Event("ketab-merged"));
    }
    if (!valid(data.hossein)) throw Error();
    standings = data;
    failed = false;
  } catch {
    failed = true;
  } finally {
    busy = false;
    paint();
    if (again) {
      again = false;
      syncRace();
    }
  }
}
export function followRace() {
  if (!privateSite) return;
  const update = () => {
    if (!document.hidden && (failed || document.querySelector(".race")))
      syncRace();
  };
  window.addEventListener("online", syncRace);
  window.addEventListener("focus", update);
  document.addEventListener("visibilitychange", update);
  setInterval(update, 45000);
  syncRace();
}
