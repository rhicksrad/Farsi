import { milestone } from "./unlocks.js";
import { warmup, grammarPair, studyLinks } from "./study.js";
import { letterStep, mountLetterStep } from "./letter-steps.js";
import { threads } from "./learn-thread.js";
import { replies } from "./spoken.js";
import { speakPage, mountSpeaking } from "./speaking.js";
import { rehearsal } from "./rehearsal.js";
import { scene } from "./illumination.js";
import { racePanel, syncRace } from "./race.js";
import { linkedLine, wordToggle, englishWords, openMaps } from "./word-map.js";
import { align } from "./readings.js";
import { correction, compare } from "./corrections.js";
import { lessonCoach } from "./arash.js";
import { chapterPhoto, privateSite } from "./album.js";

import { expressions } from "./expressions.js";
import { lessons, phrases, shuffled, rate } from "./course.js";
import {
  annotated,
  icon,
  esc,
  fa,
  num,
  button,
  play,
  plate,
  arrow,
} from "./ui.js";
import { rememberMiss, state as s, today, save } from "./store.js";
import { openDialog, bookmark } from "./shared.js";
import { patterns } from "./patterns.js";
import { speak, silence, release, prepareWord } from "./media.js";

// CSS resolves image URLs relative to the built stylesheet in assets/.
const paintings = new URL("./book/scenes/", document.baseURI).href;
const steps = ["Read", "Listen", "Build", "Speak"];
let options, listening, order, mistakes, correct, hint;
export function resetLesson() {
  listening = options = order = null;
  mistakes = [];
  correct = hint = false;
}
const get = (id) => (s.drafts[id] ??= { step: 0, picks: [] });
const phrase = (id, i) => phrases[id * 4 + i];
const primary = (action, label) =>
  `<button class="primary" data-action="${action}">${label} ${arrow}</button>`;
function chapterMenu(l) {
  return `<aside>
  <a href="#home" class="back">${icon("ArrowLeft", 17)} All chapters</a>
  <div class="contents">
  <img alt="" src="${plate(l.c)}">
  <div class="about"><div class="eyebrow">Chapter ${num(l.c + 1)}</div><h3>${esc(l.chapter.title)}</h3>
  ${fa(l.chapter.fa)}<p>${esc(l.chapter.aim)}</p></div>
  ${privateSite ? '<div id="memory"></div>' : ""}<div class="lessonlist">${l.chapter.lessons
    .map((item, j) => {
      const id = l.c * 5 + j;
      return `<a href="#lesson/${id + 1}" class="${l.id === id ? "here" : ""}"><span>${s.done.includes(id) ? icon("CircleCheck", 16) : num(j + 1)}</span> ${esc(item.title)}</a>`;
    })
    .join("")}</div></div>
  <div class="between">${l.c ? `<a href="#lesson/${l.c * 5 - 4}">${icon("ChevronLeft", 16)} Chapter ${l.c}</a>` : "<span></span>"}${l.c < 23 ? `<a href="#lesson/${l.c * 5 + 6}">Chapter ${l.c + 2} ${icon("ChevronRight", 16)}</a>` : ""}</div>
  </aside>`;
}
function line(w) {
  return `<article class="line ${w.id % 2 ? "you" : ""}">${play(w.id)}
  <div class="speech"><small>${w.id % 2 ? "You" : "Arash" + compare(w.id)}${correction(w.id)}</small><strong>${englishWords(w)}</strong>${wordToggle(w)}</div>
  <div class="translation">${linkedLine(w)}${s.roman ? `<small>${esc(w.say)}</small>` : ""}</div>
  <div class="word-detail" id="why-${w.id}" hidden></div>
  ${bookmark(w.id)}</article>`;
}
function read(l) {
  return `${warmup(l)}<div class="between listenbar"><span>Conversation</span>
    ${privateSite ? `<button class="ask-line" data-action="askArash" aria-haspopup="dialog">${icon("MessageCircle", 17)} Ask Arash</button>` : ""}
    <button data-action="listen">${icon("Play")} Listen</button></div>
    <div class="map-bar"><span>Tap a word to hear it</span><button role="switch" aria-checked="${s.showWordMaps}" data-action="mapMode">Always show maps <i></i></button></div>
    ${l.lines.map((_, i) => line(phrase(l.id, i))).join("")}
    ${l.id === 0 ? `<div class="tea-pair"><div><strong>That extra “ee”</strong><p>Both mean tea. Listen to the ending you hear in the café.</p></div><div class="row">${play(488)}${fa("چای")} ${play(1264)}${fa("چایی")}</div></div>` : ""}
    ${grammarPair(l.id)}
    ${letterStep(l.id)}
    ${lessonCoach(l.id)}
    <div class="note"><h4>${icon("Lightbulb")} Language note</h4>${annotated(l.note)}</div>
    <div class="end lessonactions"><button class="text" data-action="pattern">${icon("BookA")} ${esc(patterns[l.c][0])}</button>${primary("step/1", "Check your listening")}</div>
    ${studyLinks(l.c)}`;
}
function listen(l) {
  listening ??= shuffled([0, 1, 2, 3]).slice(0, 3);
  const target = phrase(l.id, listening[0]);
  const candidates = phrases
    .slice(l.c * 20, l.c * 20 + 20)
    .filter((w) => w.en !== target.en && w.fa !== target.fa);
  options ??= shuffled([
    target,
    ...shuffled(candidates)
      .filter((w, i, all) => all.findIndex((x) => x.en === w.en) === i)
      .slice(0, 2),
  ]);
  return `<h3>What did you hear?</h3><p>Clip ${4 - listening.length} of 3 · Play the line and choose its meaning.</p>
    <div class="listenaudio">${play(target.id)}${correct ? fa(target.fa, target.say) : icon("AudioLines", 42)}</div>
    <div class="options">${options.map((w) => `<button data-action="choice/${w.id}" ${correct || mistakes.includes(w.id) ? "disabled" : ""} class="${correct && w.id === target.id ? "right" : ""}">${esc(w.en)} ${correct && w.id === target.id ? icon("Check") : mistakes.includes(w.id) ? icon("X") : ""}</button>`).join("")}</div>
    ${correct ? `<div class="note">${esc(target.say)} · ${esc(target.en)}</div><div class="end">${listening.length === 1 ? primary("step/2", "Build a reply") : primary("another", "Next clip")}</div>` : mistakes.length ? '<p role="status">Try again. Listen for the stressed words.</p>' : ""}`;
}
function split(w) {
  return w.fa
    .replace(/[،؟!.«»؛]/g, "")
    .trim()
    .split(/\s+/);
}
function build(l, d) {
  const w = phrase(l.id, 1);
  const parts = split(w);
  const sounds = align(w.fa, w.say);
  d.picks = d.picks.filter((i) => i < parts.length);
  if (!order) {
    order = shuffled(parts.map((_, i) => i));
    if (order.every((x, i) => parts[x] === parts[i])) order.reverse();
  }
  const full = d.picks.length === parts.length;
  const ok = full && d.picks.every((x, i) => parts[x] === parts[i]);
  return `<h3>Build your reply</h3><p>Choose the Persian words in speaking order, starting on the right. Tap a word again to put it back.</p>
    <div class="cue">${play(w.id)}<strong>${esc(w.en)}</strong>${bookmark(w.id)}</div>
    <div class="tiles target ${ok ? "right" : ""}" dir="rtl">${d.picks.map((i) => `<button data-action="drop/${i}">${fa(parts[i], sounds[i][1])}</button>`).join("") || "<span>…</span>"}</div>
    <div class="tiles" dir="rtl">${order.map((i) => `<button data-action="pick/${i}" ${d.picks.includes(i) ? "disabled" : ""}>${fa(parts[i], sounds[i][1])}</button>`).join("")}</div>
    <div class="between"><button class="text" data-action="clear">${icon("RotateCcw", 16)} Reset</button><button class="text" data-action="hint">${icon("Eye")} ${hint ? "Hide" : "Show"} pronunciation</button></div>
    ${hint || ok ? `<p>${esc(w.say)}</p>` : ""}
    <div role="status">${ok ? `<div class="note">${icon("Check")} You matched the model. ${fa(w.fa, w.say)}</div><div class="end">${primary("step/3", "Say your reply")}</div>` : full ? "<p>That order differs from the model. Listen once more and rearrange the words.</p>" : ""}</div>`;
}
export function reader(id) {
  const l = lessons[id],
    d = get(id);
  const main = document.querySelector("main");
  main.innerHTML = `<div class="reader wrap">${chapterMenu(l)}
    <section class="page">
    <div class="lesson-head" style="${scene(id, paintings)}">
    ${s.illustrated ? `<div class="lesson-paint" aria-hidden="true"></div>` : ""}
    <div class="between"><div class="eyebrow">Lesson ${num(l.index + 1)} of 05</div>
      <div class="tools">
      ${s.illustrated ? button("painting", "Maximize2", "See lesson painting") : ""}
      ${button("print", "Printer", "Print chapter")}
      ${button("roman", s.roman ? "Eye" : "EyeOff", "Toggle pronunciation", s.roman)}
      <button class="tool rate" data-action="slow" aria-label="Toggle slow audio" title="Toggle slow audio">${s.slow ? "0.75" : "1"}×</button></div>
    </div>
    <h1>${esc(l.title)}</h1></div>
    <div class="tabs stages">${steps.map((stage, j) => `<button class="${j === d.step ? "selected" : ""}" data-action="step/${j}">${stage}</button>`).join("")}</div>
    <div id="activity"></div>
    </section></div>`;
  chapterPhoto(l.c);
  for (let i = 0; i < 4; i++) prepareWord(id * 4 + i);
  if (id === 0) [488, 1264].forEach(prepareWord);
  const menu = main.querySelector(".lessonlist");
  const active = menu.querySelector(".here");
  if (menu.scrollWidth > menu.clientWidth)
    menu.scrollLeft = active.offsetLeft - menu.offsetLeft - 14;
  activity(id);
}
function activity(id) {
  const d = get(id);
  document.querySelector("#activity").innerHTML = [
    read,
    listen,
    build,
    speakPage,
  ][d.step](lessons[id], d);
  if (s.showWordMaps && d.step === 0) openMaps();
  if (d.step === 0) mountLetterStep(document.querySelector("#activity"));
  if (d.step === 3) mountSpeaking();
}
function finish(id) {
  const l = lessons[id];
  const first = !s.done.includes(id);
  if (first) s.done.push(id);
  for (const i of [1, 3]) s.schedule[id * 4 + i] ??= rate(null, false, today());
  delete s.drafts[id];
  save();
  syncRace();
  const done = s.done.filter((n) => Math.floor(n / 5) === l.c).length;
  const next =
    lessons.slice(id + 1).find((x) => !s.done.includes(x.id)) ??
    lessons.find((x) => !s.done.includes(x.id));
  reader(id);
  window.scrollTo(0, 0);
  openDialog(
    done === 5 ? "Chapter complete" : "Lesson complete",
    `<img class="recap" src="${plate(l.c)}" alt="">
    <h2>${fa("آفرین!")} &nbsp; Well done.</h2>
    <p>${done} of 5 lessons finished in ${esc(l.chapter.title)}. Both replies are in your review schedule.</p>
    ${milestone(first)}${racePanel()}<div class="row">
    ${done === 5 || l.index === 4 ? `<a class="primary" href="#check/${l.c + 1}">Chapter check ${arrow}</a>` : ""}
    ${next ? `<a class="${done === 5 ? "secondary" : "primary"}" href="#lesson/${next.id + 1}">${esc(next.title)} ${arrow}</a>` : ""}
    <a class="text" href="#path/${l.c + 1}">Study path</a>
    <a class="secondary" href="#tea/${l.c + 1}">Tea with Hossein</a><a class="text" href="#practice">Practice</a></div>`,
  );
}
export function voicePrompt(id) {
  const l = lessons[id];
  const text = `You are Arash, my fictional 26-year-old friend from Tehran who lives in Vancouver. I’m Ryan, an English-speaking game developer. Give me one chance to practise “${expressions[id].casual.fa}” and contrast it with “${expressions[id].polite.fa}”. Give me five minutes of patient spoken practice in this scene: ${l.chapter.aim} Start in Persian with your first line. Wait for my reply after every turn. Keep your turns short. Use Farsi for speech. Put English hints and word-by-word phonetic spellings on screen. Point out overly familiar phrasing and let me retry. Accept natural alternatives. Here is the model:\n${l.lines.map(([en, p], i) => `${i % 2 ? "Me" : "Partner"}: ${p} (${en})`).join("\n")}\nFor a second round, ask me to do this: ${l.challenge} When I say finish or تمام, give me one useful correction and one natural expression in Persian, romanization and English.`;
  openDialog(
    "Practise in ChatGPT",
    `<p>Copy this prompt, open ChatGPT and paste it into a conversation. You can switch to voice there. Recordings stay on this page.</p>
    <textarea readonly id="prompt">${esc(text)}</textarea><div class="row"><button class="primary" data-action="copy">${icon("ClipboardCopy")} Copy prompt</button>
    <a class="secondary" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT ${icon("ExternalLink")}</a></div>`,
  );
}
function printChapter(l) {
  const el = document.createElement("section");
  el.className = "print";
  el.innerHTML = `<h1>${esc(l.chapter.title)} · ${fa(l.chapter.fa)}</h1>${l.chapter.lessons.map((lesson, i) => `<article><h3>${i + 1}. ${esc(lesson.title)}</h3>${lesson.lines.map(([en, p, r]) => `<p>${esc(en)} &nbsp; ${fa(p, r)} &nbsp; <em>${esc(r)}</em></p>`).join("")}<p>${annotated(lesson.note)}</p><strong>${annotated(lesson.challenge)}</strong></article>`).join("")}`;
  const [name, chunks, explanation, task, choices, roman, answer] =
    patterns[l.c];
  el.innerHTML += `<article><h3>${esc(name)}</h3><p>${chunks.map(([p, r, e]) => fa(p, r) + " (" + esc(r) + ") · " + esc(e)).join(" / ")}</p><p>${esc(explanation)}</p><strong>${esc(task)}</strong><p>${fa(choices[answer], roman[answer])} · ${esc(roman[answer])}</p></article>`;
  el.innerHTML += `<article><h3>Change the scene · Possible answers</h3>${l.chapter.lessons
    .map((_, i) => {
      const w = replies[l.c * 5 + i];
      return `<p>${i + 1}. ${fa(w.fa, w.say)} · ${esc(w.say)}<br>${esc(w.en)}</p>`;
    })
    .join("")}</article>`;
  document.body.append(el);
  window.print();
  el.remove();
}
export function lessonAction(action, n, id) {
  const d = get(id),
    l = lessons[id];
  if (action === "listen") return speak(l.lines.map((_, i) => id * 4 + i));
  if (action === "print") return printChapter(l);
  if (action === "painting") {
    const w = phrase(id, 0);
    return openDialog(
      esc(l.title),
      `<div class="full-scene" style="${scene(id, paintings)}" role="img" aria-label="${esc(l.title)}"></div>
    <div class="scene-sample">${play(w.id)}<div>${fa(w.fa, w.say)}<p>${esc(w.en)}</p></div></div>`,
    );
  }
  silence();
  if (action === "pattern" || action === "answer")
    return pattern(l.c, action === "answer" ? n : -1);
  if (action === "duet" || action === "duetcheck")
    return duet(l, n, action === "duetcheck");
  if (action === "slow") {
    s.slow = !s.slow;
    save();
    document.querySelector(".rate").textContent = s.slow ? "0.75×" : "1×";
    return;
  }
  if (action === "roman") {
    s.roman = !s.roman;
    document.documentElement.classList.toggle("script-only", !s.roman);
    save();
    if (d.step !== 3) return reader(id);
    const toggle = document.querySelector('[data-action="roman"]');
    toggle.classList.toggle("active", s.roman);
    toggle.innerHTML = icon(s.roman ? "Eye" : "EyeOff", 20);
    return;
  }
  if (
    action === "reply" &&
    document.querySelector(".speaking") &&
    n === (d.reply ?? 0)
  )
    return;
  release();
  switch (action) {
    case "lead": {
      const t = threads[id];
      const el = document.querySelector("#activity");
      el.innerHTML = `<button class="text" data-action="reply/1">${icon("RotateCcw", 16)} Back to replies</button>
        <p>Switch roles with Arash. Start the conversation in Persian, then compare your version with his.</p>
        ${rehearsal(phrases[t.model], t.prompt, "1 of 2 · You start")}
        <div class="row">
          ${primary("leadResult/1", "I asked on my own")}
          <button class="secondary" data-action="leadResult/0">I needed help · Review later</button>
        </div>`;
      el.scrollIntoView({ block: "start" });
      el.querySelector("button").focus({ preventScroll: true });
      return;
    }
    case "leadResult": {
      if (n === 1) {
        if (!s.independent.includes(id)) s.independent.push(id);
        save();
      } else {
        s.independent = s.independent.filter((i) => i !== id);
        rememberMiss(threads[id].model);
      }
      return lessonAction("changeScene", 1, id);
    }
    case "changeScene": {
      const challenge = replies[id];
      const el = document.querySelector("#activity");
      el.innerHTML = `<button class="text" data-action="reply/${d.reply ?? 0}">${icon("RotateCcw", 16)} Back to speaking practice</button>
      ${rehearsal(challenge, l.challenge, n === 1 ? "2 of 2 · Change the scene" : "Change the scene")}
      <div class="between">
      ${privateSite ? `<button class="text" data-action="askArash/${challenge.id}-all" aria-haspopup="dialog">${icon("MessageCircle", 17)} Ask Arash</button>` : ""}
      ${primary("finish", "Finish lesson")}</div>`;
      el.scrollIntoView({ block: "start" });
      el.querySelector("button").focus({ preventScroll: true });
      return;
    }
    case "reply":
      if (n === 1) d.reply = 1;
      else delete d.reply;
      save();
      activity(id);
      document.querySelector(".speaking h3").focus({ preventScroll: true });
      document.querySelector(".stages").scrollIntoView({ block: "start" });
      return;
    case "step":
      if (d.step === 2 && n === 3) delete d.reply;
      d.step = n;
      save();
      reader(id);
      document
        .querySelector(n === 3 ? ".stages" : ".page")
        .scrollIntoView({ block: "start" });
      return;
    case "another":
      listening.shift();
      correct = false;
      options = null;
      mistakes = [];
      break;
    case "choice":
      if (n === id * 4 + listening[0]) correct = true;
      else {
        mistakes.push(n);
        rememberMiss(id * 4 + listening[0]);
      }
      break;
    case "pick":
      d.picks.push(n);
      const parts = split(phrase(id, 1));
      if (
        d.picks.length === parts.length &&
        d.picks.some((x, i) => parts[x] !== parts[i])
      )
        rememberMiss(id * 4 + 1);
      break;
    case "drop":
      d.picks = d.picks.filter((x) => x !== n);
      break;
    case "clear":
      d.picks = [];
      break;
    case "hint":
      hint = !hint;
      break;
    case "finish":
      finish(id);
      return;
  }
  save();
  activity(id);
}

export function pattern(c, answer = -1) {
  const [name, chunks, explanation, task, choices, roman, correctIndex] =
    patterns[c];
  const feedback =
    answer === -1
      ? ""
      : answer === correctIndex
        ? "Exactly. Now say it again without looking."
        : "Compare the two readings and try again.";
  openDialog(
    name,
    `<p class="eyebrow">Chapter ${num(c + 1)} · Sentence pattern</p>
    <div class="chunks" dir="rtl">${chunks.map(([p, r, e]) => `<div dir="ltr">${fa(p, r)}<div>${esc(r)}</div><small>${esc(e)}</small></div>`).join("")}</div>
    <p>${esc(explanation)}</p><h4>${esc(task)}</h4>
    <div class="options">${choices.map((p, i) => `<button data-action="answer/${i}" ${answer === i ? "disabled" : ""} class="${i === correctIndex ? "right" : ""}">${fa(p, roman[i])} <span>${esc(roman[i])}</span>${i === answer ? icon(i === correctIndex ? "Check" : "X") : ""}</button>`).join("")}</div>
    <p role="status" class="help">${feedback}</p>${answer === correctIndex ? primary("close", "Done") : ""}`,
  );
}

function duet(l, turn = 0, show = false) {
  const i = turn % 4;
  const switching = turn >= 4;
  const w = phrase(l.id, i);
  const persian = Boolean(i % 2) !== switching;
  openDialog(
    "Study together",
    `<div class="flash">
    <div class="eyebrow">${switching ? "Roles reversed" : "First round"} · ${i + 1} of 4</div>
    <p>${persian ? "Ryan, say this in Persian." : fa("نوبت شماست. به انگلیسی بگویید.")}</p>
    <h2>${persian ? esc(w.en) : fa(w.fa, w.say)}</h2>
    ${
      show
        ? `<div class="answer">${fa(w.fa, w.say)}<p>${esc(w.say)}</p>${play(w.id)}<p>${esc(w.en)}</p></div>
    <div class="row">${turn === 7 ? primary("close", "Finish") : primary("duet/" + (turn + 1), turn === 3 ? "Swap roles" : "Next turn")}</div>`
        : primary("duetcheck/" + turn, "Check answer")
    }
    <p class="help">Pass the screen after each turn. Help each other with pronunciation, then swap roles.</p></div>`,
  );
}
