import { askableLine } from "./word-map.js";
import { icon, esc, play, fa, annotated } from "./ui.js";
import { state as s } from "./store.js";
import { align } from "./readings.js";
import { compareWords } from "./recall.js";
import { correction } from "./corrections.js";
import { bookmark } from "./shared.js";
import { prepareWord, speak } from "./media.js";

export function feedback(w, input) {
  const result = compareWords(w, input);
  if (result.empty) return "";
  if (result.exact)
    return `<p class="matched">${icon("Check", 18)} You matched the model.</p>`;
  const words = align(w.fa, w.say);
  const i = words.findIndex((_, i) => !result.matched.includes(i));
  return `<div class="try-feedback">${i >= 0 ? `<p>Listen for ${fa(...words[i])} in this version.</p>` : ""}<p class="help">Compare the meaning. Other ways of saying this can work too.</p></div>`;
}
export function answerLine(w, showEnglish = true) {
  return `<div class="response-line">${play(w.id)}<div>${askableLine(w)}
 ${s.roman ? `<p class="sound-line">${esc(w.say)}</p>` : ""}
 ${showEnglish ? `<p>${esc(w.en)}</p>` : ""}</div>
 <div class="tools">${correction(w.id)}${bookmark(w.id)}</div></div>`;
}
export function rehearsal(w, instruction, label = "Your turn") {
  prepareWord(w.id);
  return `<div class="rehearsal" data-word="${w.id}">
    <div class="eyebrow">${esc(label)}</div>
    <h3>${annotated(instruction)}</h3>
    <div class="start-cue" aria-live="polite"></div>
    <input class="response-input input" aria-label="Your reply in Persian or Latin letters" autocomplete="off" maxlength="460" dir="auto" placeholder="Say it aloud, or type it here">
    <div class="row rehearse-actions">
      <button class="secondary" data-action="record">${icon("Mic", 18)} Record yourself</button>
      <button class="text" data-action="cueWord">${icon("Lightbulb", 17)} First word</button>
      <button class="primary" data-action="hearAnswer">Show answer ${icon("ChevronDown", 17)}</button>
    </div>
    <div id="replay"></div>
    <p class="help mic-info">Your take stays on this page. Listen and compare it yourself.</p>
    <div class="answer-check" aria-live="polite"></div>
  </div>`;
}
export function rehearseAction(btn, w) {
  const card = btn.closest(".rehearsal");
  if (!w || !card) return;
  if (btn.dataset.action === "cueWord") {
    const count = Number(card.dataset.cues || 0) + 1;
    const words = align(w.fa, w.say);
    card.dataset.cues = String(count);
    card.querySelector(".start-cue").innerHTML = `<div dir="rtl">${words
      .slice(0, count)
      .map((pair) => fa(...pair))
      .join(" ")}</div>`;
    btn.innerHTML = icon("Lightbulb", 17) + " Next word";
    if (count >= words.length) btn.hidden = true;
    return;
  }
  if (btn.dataset.action === "hearBoth") {
    const audio = card.querySelector("#replay audio");
    if (audio)
      speak(w.id, false, true, () => {
        if (audio.isConnected) {
          audio.currentTime = 0;
          audio.play().catch(() => audio.focus());
        }
      });
    return;
  }
  const input = card.querySelector(".response-input");
  const revealed = card.querySelector(".answer-check");
  const hint = card.querySelector('[data-action="cueWord"]');
  if (revealed.childElementCount) {
    revealed.replaceChildren();
    card.classList.remove("open-answer");
    card.querySelector(".start-cue").replaceChildren();
    card.dataset.cues = 0;
    if (hint) {
      hint.hidden = false;
      hint.innerHTML = icon("Lightbulb", 17) + " First word";
    }
    btn.innerHTML = "Show answer " + icon("ChevronDown", 17);
    input.value = "";
    input.readOnly = false;
    input.focus();
    return;
  }
  input.readOnly = true;
  card.classList.add("open-answer");
  btn.innerHTML = icon("RotateCcw", 16) + " Try again";
  revealed.innerHTML = `${feedback(w, input.value)}${answerLine(w)}
 ${w.tip ? `<p class="answer-tip">${esc(w.tip)}</p>` : ""}
 <button class="text compare-mine" data-action="hearBoth">${icon("Headphones", 17)} Model, then my voice</button>`;
}
