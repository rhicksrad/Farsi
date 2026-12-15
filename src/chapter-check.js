import "./chapter-check.css";
import { pathShell, contextLine, together } from "./study.js";
import { voicemails } from "./voicemails.js";
import { missions } from "./mission-data.js";
import { bridges } from "./grammar-path.js";
import { patterns } from "./patterns.js";
import { expressions } from "./expressions.js";
import { register } from "./register.js";
import { phrases, shuffled } from "./course.js";
import { speak, silence } from "./media.js";
import { fa, icon, esc, play } from "./ui.js";
import { compareWords } from "./recall.js";
import { align } from "./readings.js";
import { state, save } from "./store.js";

// Zero-based line with the strongest clue to each voicemail's main idea.
const gistClue = [
  2, 2, 0, 1, 2, 2, 1, 2, 3, 1, 2, 4, 1, 3, 3, 2, 3, 3, 3, 3, 3, 2, 2, 3,
];

function questions(c) {
  const v = voicemails[c],
    m = missions[c];
  const lines = v.lines.map(([en, fa, say], j) => ({
    en,
    fa,
    say,
    id: 3000 + c * 10 + j,
  }));
  const [back, bridge] = bridges[c];
  const [, , why, prompt, choices, sounds, correct] = patterns[(back || 1) - 1];
  const pair =
    expressions
      .slice(c * 5, c * 5 + 5)
      .find((e) => register(e.lesson).careful) ?? expressions[c * 5];
  const options = shuffled([pair.casual, pair.polite]);
  return [
    {
      title: "Arash left a message",
      prompt: v.gist,
      choices: v.options.map(esc),
      correct: v.correct,
      lines,
      feedback: () => contextLine(lines[gistClue[c]], "Listen for this clue"),
      review: () =>
        contextLine(
          lines[gistClue[c]],
          "Arash’s message · Listen for the main idea",
        ),
    },
    {
      title: "A new conversation",
      prompt: m.question,
      choices: m.answers.map(esc),
      correct: m.correct,
      lines: m.listening.map((id) => phrases[id]),
      feedback: () => `<p>${esc(m.explanation)}</p>`,
      review: () =>
        `<details><summary>Hear the conversation in three parts</summary>${m.listening.map((id) => contextLine(phrases[id])).join("")}</details>`,
    },
    {
      title: back ? `Remember chapter ${back}?` : "Sentence pattern",
      prompt,
      correct,
      choices: choices.map((s, i) => fa(s, sounds[i])),
      feedback: () => `<p>${esc(why)}</p><p>${esc(bridge)}</p>`,
      review: () =>
        `<a class="text" href="#path/${back || 1}">Review the pattern · ${esc(patterns[(back || 1) - 1][0])}</a>`,
    },
    {
      title: "Read the room",
      prompt: "Which would you say to someone you’ve just met?",
      options,
      choices: options.map((w) => fa(w.fa, w.say)),
      correct: options.indexOf(pair.polite),
      review: () =>
        `<a class="text" href="#arash/${pair.lesson + 1}">Compare Arash and Nima · ${esc(pair.polite.en)}</a>`,
      feedback: () =>
        `<p>${esc(register(pair.lesson).advice)}</p><p><strong>Arash</strong> · ${esc(pair.note)}</p>`,
    },
  ];
}

function listening(lines) {
  return `<div class="check-listen">
    <button class="primary" data-check-action="play" aria-pressed="false">${icon("Play", 17)} Play ${lines[0].id >= 3000 ? "message" : "conversation"}</button>
    <details class="check-transcript"><summary>Show transcript</summary>
    ${lines.map((w) => contextLine(w)).join("")}</details>
  </div>`;
}

function dictation(line) {
  return `<details class="check-dictation"><summary>Optional · Write what you hear</summary>
    <div class="check-practice"><div>${play(line.id)}<label for="check-entry">Type this one line in Persian or sound it out in English letters.</label></div>
    <form><input id="check-entry" dir="auto" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="220">
    <button class="secondary" type="submit">Check my words</button>
    </form><div role="status"></div></div></details>`;
}

function spellingFeedback(w, input) {
  const result = compareWords(w, input);
  if (result.empty) return "Play the line and type the words you catch.";
  if (result.exact) return contextLine(w, "You got every word.");
  const words = align(w.fa, w.say);
  const i = words.findIndex((_, index) => !result.matched.includes(index));
  if (i === -1)
    return "I found all the words. Check for extra letters or words.";
  const [script, reading] = words[i];
  return `Listen again for word ${i + 1} · ${fa(script, reading)}`;
}

export function chapterCheck(c) {
  const root = pathShell(c, "check", "");
  const m = missions[c],
    v = voicemails[c];
  let quiz = questions(c),
    step = 0,
    scores = [];
  // Avoid the line already shown in the main-idea feedback.
  const line = quiz[0].lines
    .filter((_, i) => i !== gistClue[c] && i > 0)
    .reduce((a, b) => (a.say.length <= b.say.length ? a : b));

  function panel(title, body, extra = "", initial = false) {
    root.innerHTML = `<section class="learn-panel chapter-check">
      <div class="eyebrow">${esc(title)}</div>${body}</section>${extra}`;
    if (!initial) {
      const heading = root.querySelector("h2");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      root.scrollIntoView({ block: "start" });
    }
  }

  function question(initial = false) {
    const q = quiz[step];
    panel(
      `${step + 1} of 4 · ${q.title}`,
      `
      <h2>${esc(q.prompt)}</h2>
      ${q.lines ? listening(q.lines) : ""}
      ${step === 0 ? "<p>Listen as often as you like. Your first choice counts.</p>" : ""}
      <div class="check-choices">${q.choices
        .map(
          (choice, i) => `
        <div>${q.options ? play(q.options[i].id, true) : ""}
        <button data-pick="${i}"><span>${String.fromCharCode(65 + i)}</span>
          <span>${choice}</span></button></div>`,
        )
        .join("")}</div>
      <div class="check-feedback"></div>`,
      "",
      initial,
    );
  }

  function grade(pick) {
    if (step >= quiz.length || scores.length !== step) return;
    const q = quiz[step],
      hit = pick === q.correct;
    scores.push(hit);
    silence();
    for (const btn of root.querySelectorAll("[data-pick]")) {
      const i = Number(btn.dataset.pick);
      btn.disabled = true;
      if (i === q.correct || i === pick) {
        btn.classList.add(i === q.correct ? "check-right" : "check-miss");
        btn.insertAdjacentHTML(
          "beforeend",
          `<small>${i === pick ? "Your pick" : "Answer"} ${icon(i === q.correct ? "Check" : "X", 17)}</small>`,
        );
      }
      if (q.options)
        btn.children[1].insertAdjacentHTML(
          "beforeend",
          `<small>${esc(q.options[i].en)}</small>`,
        );
    }
    const box = root.querySelector(".check-feedback");
    box.innerHTML = `<h3 tabindex="-1">${hit ? "That’s right." : `The answer is ${String.fromCharCode(65 + q.correct)}.`}</h3>
      ${q.feedback()}
      ${
        step === 0
          ? `<div class="check-extra">
        <strong>Listen again for one detail</strong>
        <p>${esc(v.detail)}</p><details><summary>Reveal the detail</summary><p>${esc(v.answer)}</p></details>
        ${dictation(line)}</div>`
          : ""
      }
      <button class="primary" data-check-action="next">${step === 3 ? "Try the mission" : "Next question"} ${icon("ArrowRight", 17)}</button>`;
    box.querySelector("h3").focus({ preventScroll: true });
    box.scrollIntoView({ block: "nearest" });
  }

  function mission() {
    panel(
      "Final mission · Speak on your own",
      `
      <h2>${esc(m.goal)}</h2><p>${esc(m.situation)}</p>
      <fieldset><legend>What did you manage to say?</legend>
      ${m.criteria.map((text, i) => `<label><input type="checkbox" value="${i}">${esc(text)}</label>`).join("")}
      </fieldset>
      <p>You can leave boxes unchecked. This part is for your own review.</p>
      <button class="primary" data-check-action="finish">Finish chapter check ${icon("Check", 17)}</button>`,
    );
  }

  function finish() {
    const marked = [...root.querySelectorAll("input:checked")];
    const score = scores.filter(Boolean).length;
    const tasks = marked.reduce(
      (mask, el) => mask | (1 << Number(el.value)),
      0,
    );
    state.checks[c] = { score, tasks };
    const saved = save();
    step++;
    panel(
      "Chapter check complete",
      `
      <h2>${score} of 4 correct</h2>
      <p>First choices · ${["Message", "Conversation", "Pattern", "Tone"].map((name, i) => `<span class="check-stat">${icon(scores[i] ? "Check" : "X", 15)} ${name}</span>`).join(" ")}</p>
      ${score < 4 ? `<h3>Revisit what you missed</h3>${quiz.map((q, i) => (scores[i] ? "" : q.review())).join("")}` : ""}
      <h3>Speaking · ${marked.length} of 3 self-reported</h3>
      <p>${tasks === 7 ? "Try it again with a different detail." : `Practise next · ${esc(m.criteria.find((_, i) => !(tasks & (1 << i))))}`}</p>
      ${saved === false ? "<p role='alert'>This result could not be saved on your device.</p>" : ""}
      <div class="check-actions">
      <button class="secondary" data-check-action="retake">${icon("RotateCcw", 17)} Retake</button>
      <a class="primary" href="${c + 1 < missions.length ? `#path/${c + 2}` : "#rewards"}">${c + 1 < missions.length ? "Next chapter" : "Rewards"} ${icon("ArrowRight", 17)}</a></div>`,
      together(c),
    );
  }

  root.onsubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    form.parentElement.querySelector('[role="status"]').innerHTML =
      spellingFeedback(line, form.querySelector("input").value);
  };
  root.oninput = (e) => {
    if (e.target.id === "check-entry")
      e.target.form.parentElement
        .querySelector('[role="status"]')
        .replaceChildren();
  };
  root.onclick = (e) => {
    const btn = e.target.closest("[data-pick],[data-check-action]");
    if (!btn || btn.disabled) return;
    if (btn.hasAttribute("data-pick")) return grade(Number(btn.dataset.pick));
    const action = btn.dataset.checkAction;
    if (action === "play") {
      if (btn.getAttribute("aria-pressed") === "true") return silence();
      const label = btn.innerHTML;
      speak(quiz[step].lines.map((w) => w.id));
      btn.innerHTML = icon("Square", 17) + " Stop";
      btn.setAttribute("aria-pressed", "true");
      document.addEventListener(
        "ketab-stop",
        () => {
          btn.innerHTML = label;
          btn.setAttribute("aria-pressed", "false");
        },
        { once: true },
      );
      return;
    }
    silence();
    if (action === "next" && scores.length === step + 1) {
      step++;
      if (step === quiz.length) mission();
      else question();
    } else if (action === "finish" && step === quiz.length) finish();
    else if (action === "retake") {
      quiz = questions(c);
      scores = [];
      step = 0;
      question();
    }
  };
  question(true);
}
