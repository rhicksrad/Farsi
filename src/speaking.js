import { phrases } from "./course.js";
import { portrait, doubleAct } from "./arash.js";
import { privateSite } from "./album.js";
import { bookmark } from "./shared.js";
import { icon, esc, play } from "./ui.js";
import { correction } from "./corrections.js";
import { align, phonetic } from "./readings.js";
import { beats, cue, syllables } from "./speech-beats.js";
import { wordClip } from "./word-audio.js";
import { explanation } from "./word-map.js";
import { compareTake, isRecording, silence, speak } from "./media.js";
import { prepareClip } from "./speech-cache.js";
import { state as s } from "./store.js";
import "./speaking.css";

const ask = (w, index, label) =>
  privateSite
    ? `<button class="text" data-action="askArash/${w.id}-${index}" aria-haspopup="dialog">${icon("MessageCircle", 16)} ${label}</button>`
    : "";

// Let an English reader join the sounds left to right on the last pass.
// Keep the actual spoken reading for grouped spellings and punctuation.
function joined(w) {
  return align(w.fa, w.say)
    .map(([word, reading]) => {
      const stop = word.match(/[،؟!….؛]+$/u)?.[0] ?? "";
      return phonetic(reading) + stop.replaceAll("،", ",").replaceAll("؟", "?");
    })
    .join(" ");
}

function strip(w) {
  const pairs = align(w.fa, w.say);
  return `<div class="sound-strip" dir="rtl" role="group" aria-label="Persian words in speaking order">${pairs
    .map(
      ([word, reading], i) =>
        `<button type="button" class="sound-token" data-term="${esc(reading)}" data-index="${i}" aria-pressed="false">
        <bdi lang="fa" dir="rtl">${esc(word)}</bdi>
        <span class="token-guide" dir="ltr">${esc(beats(reading).join("·"))}</span>
        <span class="token-meaning" dir="ltr"></span>
      </button>`,
    )
    .join("")}</div>
      <div class="sound-focus" hidden></div>`;
}

export function speakPage(l, draft) {
  const turn = draft.reply ?? 0;
  const partner = phrases[4 * l.id + 2 * turn],
    model = phrases[partner.id + 1];
  return `<section class="speaking" aria-label="Speaking practice" data-line="${model.id}">
    <div class="speak-head">
      <h3 tabindex="-1">Speak with Arash</h3>
      <div role="group" aria-label="Choose your reply" class="reply-tabs">
        ${[0, 1].map((i) => `<button data-action="reply/${i}" aria-pressed="${turn === i}">Reply ${i + 1}</button>`).join("")}
      </div>
    </div>
    <div class="sp-partner" data-line-id="${partner.id}">
      <div class="sp-line">
        ${portrait}
        <div><div class="sp-label">Arash</div><strong>${esc(partner.en)}</strong></div>
        <div class="tools">${play(partner.id)}${bookmark(partner.id)}</div>
      </div>
      <details class="sp-parts">
        <summary>Arash’s words ${icon("ChevronDown", 16)}</summary>
        ${strip(partner)}
        <div class="sp-footer">${ask(partner, "all", "Ask about this line")}${correction(partner.id)}</div>
      </details>
    </div>
    <div class="sp-mine" data-line-id="${model.id}">
      <div class="sp-line">
        <div><div class="sp-label">Your reply · ${turn + 1} of 2</div><strong>${esc(model.en)}</strong></div>
        <div class="tools">${play(model.id)}${bookmark(model.id)}</div>
      </div>
      <div class="sp-guide">
        <div class="sp-coach">
          <button class="primary" data-sp="run">${icon("Play", 18)} Start practice</button>
          <p class="sp-direction" role="status"></p>
        </div>
      </div>
      <div class="sp-solo" hidden>
        <p tabindex="-1">Your turn. Say the whole reply to Arash in one go.</p>
        <div class="sp-footer">
          <button class="text" data-sp="prompt">${icon("Volume2", 18)} Hear Arash</button>
          <button class="text" data-sp="cover" aria-expanded="true">${icon("EyeOff", 18)} Hide words</button>
        </div>
      </div>
      <div class="sp-words">
        <div class="sp-guide sp-hint">Tap any word to break it down.</div>
        <div class="sp-solo sp-joined" hidden dir="ltr">${esc(joined(model))}</div>
        ${strip(model)}
      </div>
      <div class="sp-guide sp-footer">
        <button class="text" data-sp="model">${icon("Volume2", 18)} Hear full reply</button>
        <button class="secondary" data-sp="whole">Try the whole reply</button>
      </div>
      <div class="sp-solo" hidden>
        <div class="sp-record">
          <div class="sp-footer">
            <button class="secondary" data-action="record">${icon("Mic", 18)} Record yourself</button>
            <button class="text" data-sp="model">${icon("Volume2", 18)} Hear full reply</button>
          </div>
          <div id="replay"></div>
          <button class="text" data-sp="compare">${icon("Headphones", 18)} Model, then my voice</button>
          <p class="help">Recording is optional. Your take stays on this page.</p>
        </div>
        <div class="sp-footer">
          <button class="text" data-sp="again">${icon("RotateCcw", 17)} Word by word</button>
          ${turn ? `<button class="primary" data-action="lead">${icon("Repeat2", 18)} You start</button>` : `<button class="primary" data-action="reply/1">Next reply</button>`}
        </div>
      </div>
      <details class="sp-why" hidden>
        <summary>${icon("Lightbulb", 17)} Why this reply works ${icon("ChevronDown", 16)}</summary>
        <p></p>
        ${correction(model.id, "Edit the model recording")}
      </details>
      <div class="sp-footer sp-tools">${ask(model, "all", "Ask Arash about this reply")}</div>
    </div>
    <details class="sp-extra sp-banter">
      <summary>Arash &amp; Nima · Just for fun ${icon("ChevronDown", 17)}</summary>
      ${doubleAct(l.c)}
    </details>
    <details class="sp-extra">
      <summary>More practice ${icon("ChevronDown", 17)}</summary>
      <div class="row">
        <button class="secondary" data-action="lead">${icon("Mic", 18)} You start</button>
        <button class="secondary" data-action="changeScene">${icon("Repeat2", 18)} Change the scene</button>
        <button class="secondary" data-action="duet/0">${icon("Languages", 18)} Study together</button>
        <button class="secondary" data-action="voice">${icon("MessageCircle", 18)} Practise in ChatGPT</button>
      </div>
    </details>
  </section>`;
}

function soundFocus(w, i, reading, count) {
  const parts = syllables(reading),
    sounds = beats(reading);
  return `<div class="sp-focus-top">
    <span>Word ${i + 1} of ${count} · ${parts.length === 1 ? "One syllable" : "Tap a syllable"}</span>
    ${ask(w, i, "Ask Arash")}
    </div>
    <div class="sp-breakdown" dir="ltr">
      ${parts.map((part, j) => `<button class="sp-sound" data-term="${esc(part)}" aria-label="Hear ${esc(sounds[j])}">${icon("Volume2", 16)} ${esc(sounds[j])}</button>`).join('<span aria-hidden="true">·</span>')}
      ${parts.length > 1 ? `<button class="text" data-term="${esc(reading)}">${icon("AudioLines", 17)} Whole word</button>` : ""}
    </div>
    <p>${esc(cue(reading))}</p>`;
}

function mapLine(card) {
  const w = phrases[+card.dataset.lineId];
  const tokens = [...card.querySelectorAll(".sound-token")];
  const focus = card.querySelector(".sound-focus");
  explanation(w.id)
    .then(({ glosses, why }) => {
      if (!card.isConnected) return;
      tokens.forEach(
        (el, i) =>
          (el.querySelector(".token-meaning").textContent = glosses[i]),
      );
      const note = card.querySelector(".sp-why");
      if (note) {
        note.querySelector("p").textContent = why;
        note.hidden = false;
      }
    })
    .catch(() => {}); // The pronunciation exercise works without the separate grammar volume.
  function select(index) {
    const token = tokens[index];
    for (const el of tokens)
      el.setAttribute("aria-pressed", String(el === token));
    focus.hidden = !token;
    if (token)
      focus.innerHTML = soundFocus(w, index, token.dataset.term, tokens.length);
  }
  card.addEventListener("click", (ev) => {
    const token = ev.target.closest(".sound-token");
    if (token && !isRecording()) {
      select(+token.dataset.index);
      if (focus.getBoundingClientRect().bottom > innerHeight && s.roman)
        focus.scrollIntoView({ block: "nearest" });
    }
  });
  return { select, tokens };
}

export function mountSpeaking() {
  const board = document.querySelector(".speaking");
  const w = phrases[+board.dataset.line];
  const prompt = board.querySelector(".sp-partner");
  const mine = board.querySelector(".sp-mine");
  const { select, tokens } = mapLine(mine);
  mapLine(prompt);
  select(0);
  const words = tokens.map((el) => wordClip(el.dataset.term));
  for (const clip of new Set(words)) prepareClip("./book/" + clip + ".mp3");
  const direction = board.querySelector(".sp-direction");
  const run = board.querySelector('[data-sp="run"]');
  const cover = board.querySelector('[data-sp="cover"]');
  const content = mine.querySelector(".sp-words");
  const ready = () => {
    board.removeAttribute("data-phase");
    run.innerHTML = icon("Play", 18) + " Start practice";
    direction.textContent =
      "Listen to Arash. Repeat each word in the pause, then answer him in Persian.";
  };
  ready();
  function hideWords(hide) {
    content.hidden = hide;
    cover.setAttribute("aria-expanded", String(!hide));
    cover.innerHTML = hide
      ? icon("Eye", 18) + " Show words"
      : icon("EyeOff", 18) + " Hide words";
  }
  function switchMode(whole) {
    for (const el of board.querySelectorAll(".sp-guide")) el.hidden = whole;
    for (const el of board.querySelectorAll(".sp-solo")) el.hidden = !whole;
    select(whole ? -1 : 0);
    hideWords(false);
    const target = whole ? board.querySelector(".sp-solo p") : run;
    target.focus({ preventScroll: true });
    // Keep the prompt visible above the words even on a long reply.
    if (
      mine.getBoundingClientRect().top < 0 ||
      mine.getBoundingClientRect().bottom > innerHeight
    )
      mine.scrollIntoView({ block: "start" });
  }
  function startPractice() {
    prompt.querySelector("details").open = false;
    select(-1);
    // The first clip sets up the scene. Only the learner's words have a
    // response gap, and the last clip is the naturally spoken full line.
    speak([w.id - 1, ...words, w.id], false, true, () => switchMode(true), {
      start(i) {
        const line = i === words.length + 1;
        board.dataset.phase = i === 0 ? "arash" : line ? "line" : "listen";
        select(i - 1);
        if (i === 1 && mine.getBoundingClientRect().bottom > innerHeight)
          mine.scrollIntoView({ block: "start" });
        direction.textContent =
          i === 0
            ? "Listen to Arash."
            : line
              ? "Listen to the full reply."
              : `Listen · Word ${i} of ${words.length}`;
      },
      pause(i, seconds) {
        if (!i) return 0;
        board.dataset.phase = "repeat";
        const sound = tokens[i - 1].querySelector(".token-guide").textContent;
        direction.textContent = s.roman
          ? `Your turn · Say “${sound}”`
          : "Your turn · Repeat the word.";
        return Math.max(1450, Math.min(3400, 850 + (seconds || 1) * 1000));
      },
    });
    run.innerHTML = icon("Square", 18) + " Stop practice";
    document.addEventListener("ketab-stop", ready, { once: true });
    if (
      prompt.getBoundingClientRect().top < 0 ||
      mine.getBoundingClientRect().bottom > innerHeight
    )
      prompt.scrollIntoView({ block: "start" });
  }
  board.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-sp]");
    if (!btn || isRecording()) return;
    const action = btn.dataset.sp;
    if (action === "run" && !board.dataset.phase) return startPractice();
    if (action === "cover") return hideWords(!content.hidden);
    if (action === "prompt") return speak(w.id - 1);
    if (action === "model") return speak(w.id);
    if (action === "compare") return compareTake(w.id);
    silence();
    if (action === "whole" || action === "again")
      switchMode(action === "whole");
  });
}
