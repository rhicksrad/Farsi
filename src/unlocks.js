import { tokens } from "./word-map.js";
import { state } from "./store.js";
import { bonusLines, bonusSets, points } from "./bonus-lines.js";
import { compare } from "./corrections.js";
import { arrow, icon, play, esc } from "./ui.js";
import "./unlocks.css";

export function milestone(first) {
  const n = points(state.done);
  const pack = bonusSets.find((p) => p.at === n);
  const title = first && pack ? "Unlocked · " + pack.title : "View rewards";
  return `<a class="reward-link" href="#rewards${first && pack ? "/" + pack.at : ""}">${icon("Trophy", 17)} ${first ? "+1 point" : "Already counted"} · ${n}/120 <strong>${title} ${arrow}</strong></a>`;
}

export function shelf() {
  const n = points(state.done);
  return `<section class="prizes paper" aria-label="Lesson rewards">
    <div class="between"><h2>Lesson rewards</h2><b>${icon("Trophy", 20)} ${n} / 120</b></div>
    <p>One point for each lesson you finish. Each lesson counts once.</p>
    <div class="prize-grid">${bonusSets
      .map(({ at, title, subtitle }, i) => {
        const ready = n >= at;
        const name = i === 2 && !ready ? "Secret chapter" : title;
        return `<${ready ? 'a href="#rewards/' + at + '"' : "div"} class="prize ${ready ? "ready" : ""}">
      <span class="eyebrow">${icon(ready ? "CircleCheck" : "LockKeyhole", 16)} ${at} points</span>
      <h3>${name}</h3><span>${ready ? subtitle + " " + arrow : at - n + " more " + (at - n === 1 ? "lesson" : "lessons")}</span>
      </${ready ? "a" : "div"}>`;
      })
      .join("")}</div></section>`;
}

function turn(w, i) {
  return `<article class="reward-line">
     <div class="between"><span class="eyebrow">${i ? "Nima" : "Arash"}</span>${compare(w.id)}</div>
     <div class="reward-sound">${play(w.id)}${tokens(w, () => "")}</div>
     <strong>${esc(w.en)}</strong>
   </article>`;
}
export function rewards(at) {
  const selected = bonusSets.find(
    (p) => p.at === at && points(state.done) >= at,
  );
  let cards = "";
  if (selected) {
    const start = bonusSets
      .slice(0, bonusSets.indexOf(selected))
      .reduce((count, p) => count + p.pairs.length * 2, 0);
    cards = `<div class="pagehead"><div class="eyebrow">${selected.subtitle}</div><h1>${selected.title}</h1>
    <p>${at === 120 ? "Strong language ahead. Arash gives you the unfiltered line. Nima shows you a way out of the argument. Tap a word or play either line." : "Listen to Arash first. Try your own comeback, then play Nima’s."}</p></div>
    ${selected.pairs
      .map((pair, i) => {
        const [a, b] = bonusLines.slice(start + 2 * i, start + 2 * i + 2);
        return `<section class="reward-card paper"><div class="between"><div class="eyebrow">${i + 1} / ${selected.pairs.length} · ${at === 120 ? ["Mild", "Rude", "Coarse", "Hostile", "Harsh", "Hostile", "Strong insult", "Vulgar", "Very crude"][i] : "Vancouver"}</div>
      <button class="play-duo text" data-action="aside/${a.id}" data-next="${b.id}" data-label="Play both">${icon("Play", 17)} Play both</button></div>
      ${turn(a, 0)}${turn(b, 1)}
      <p>${esc(pair[6])}</p></section>`;
      })
      .join("")}`;
  }
  document.querySelector("main").innerHTML =
    `<section class="narrow reward-page"><a class="back" href="#home">${icon("ArrowLeft", 16)} All chapters</a>${cards}${shelf()}</section>`;
}
