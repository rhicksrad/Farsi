import { esc, icon, play } from "./ui.js";
import { portrait } from "./arash.js";
import { silence } from "./media.js";
import { align } from "./readings.js";
import { tokens, explanation, teaching, connections } from "./word-map.js";
import {
  topicFor,
  aboutWord,
  promptsFor,
  questionPayload,
  looksPrivate,
  validReply,
  guided,
} from "./tutor-context.js";

// Private to this tab. Keep only recent conversations, separately from the
// book's progress and exports. Sending a message is always an explicit action.
const storageKey = "ketab-chat-1";
const threads = new Map();
try {
  const values = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
  for (const [key, { history, draft }] of values.slice(-30)) {
    if (
      typeof key !== "string" ||
      typeof draft !== "string" ||
      !Array.isArray(history)
    )
      continue;
    if (
      history.every(
        (turn) =>
          typeof turn?.question === "string" &&
          turn.question.length <= 1000 &&
          validReply(turn.reply),
      )
    )
      threads.set(key, {
        history: history.slice(-6),
        draft: draft.slice(0, 1000),
      });
  }
} catch {
  /* Storage can be disabled. */
}

function remember(key, history, draft) {
  threads.delete(key);
  if (history.length || draft)
    threads.set(key, {
      history: history.slice(-6),
      draft: looksPrivate(draft) ? "" : draft,
    });
  while (threads.size > 30) threads.delete(threads.keys().next().value);
  try {
    sessionStorage.setItem(storageKey, JSON.stringify([...threads]));
  } catch {
    /* Keep in memory. */
  }
}

function courseSelection({ page, id, rows, mode }) {
  const find = (selector) => document.querySelector("main " + selector);
  if (mode === "tone") page = "arash";
  const [target, index] = /^\d+-(?:\d+|all)$/.test(mode)
    ? mode.split("-").map(Number)
    : [];
  const response = find(".rehearsal");
  let selected =
    target ?? Number(response?.dataset.word ?? find(".speaking")?.dataset.line);
  if (page === "numbers" || page === "guide")
    selected =
      target ??
      Number(
        (
          find(".letters .selected") ||
          find(".number-card.playing") ||
          find(".number-card")
        )?.dataset.example,
      );
  if (page === "tea")
    selected =
      target ??
      1486 +
        id * 3 +
        Number(
          find(".tea-steps [aria-current]")?.dataset.action.split("/")[1] || 0,
        );
  const items = [];
  if (["phrases", "search", "practice", "five"].includes(page)) {
    if (rows[selected]) items.push(rows[selected]);
    for (const el of document.querySelectorAll(
      "main .entry [data-audio], main .response-line [data-audio], main .match [data-audio]",
    )) {
      const w = rows[el.dataset.audio];
      if (w && !items.includes(w)) items.push(w);
      if (items.length >= 30) break;
    }
  }
  const options = { page, id, items, selected };
  const topic = topicFor(options);
  if (target !== undefined && topic.focus?.id !== target && rows[target]) {
    options.page = "line";
    options.items = [rows[target]];
  }
  return { options, index, response };
}

const errors = {
  private: "Please remove any pairing links or private keys before sending.",
  busy: "Arash is busy. Try sending again in a moment.",
  incomplete: "Arash’s answer was incomplete. Please try again.",
  invalid: "Please shorten or rephrase your question.",
  auth: "Sign in again to use Ask Arash.",
  unavailable: "Arash couldn’t connect. Check your connection and try again.",
};

function exampleMarkup(e, turn, n, rows) {
  const sounds = e.say.trim().split(/\s+/);
  const audio = rows.find((w) => w?.fa === e.fa && w.en === e.en);
  const recorded = audio ? align(audio.fa, audio.say) : [];
  const line = e.fa
    .trim()
    .split(/\s+/)
    .map(
      (word, i) =>
        `<button type="button" class="word-link" data-example-word="${turn}-${n}-${i}"${recorded[i] ? ' data-term="' + esc(recorded[i][1]) + '"' : ""} title="Ask about this word"><ruby>${esc(word)}<rt lang="en" dir="ltr">${esc(sounds[i])}</rt></ruby></button>`,
    )
    .join("");
  return `<div class="ask-example"><bdi lang="fa" dir="rtl" class="word-chain">${line}</bdi><div>${audio ? play(audio.id) : ""}${esc(e.en)}</div></div>`;
}

export function openTutor(args) {
  if (document.querySelector(".ask-sheet")) return;
  const { options, index, response } = courseSelection(args);
  const { rows } = args;
  const sheet = document.createElement("dialog");
  sheet.className = "ask-sheet";
  sheet.setAttribute("aria-labelledby", "ask-title");
  sheet.innerHTML = `<div class="tutor-head">${portrait}<div><h2 id="ask-title">Ask Arash</h2><span id="ask-status" role="status">Connecting to Claude…</span></div>
    <button type="button" class="tool" aria-label="Close Ask Arash" autofocus data-dismiss>${icon("X", 23)}</button></div>
    <div class="ask-body"><div class="ask-subject"></div>
    <div class="ask-turns" aria-live="polite"></div>
    <div class="ask-next"></div>
    <div class="ask-warning" role="alert"></div></div>
    <form class="ask-form">
      <div class="ask-box"><textarea rows="2" dir="auto" autocomplete="off" aria-label="Your question" maxlength="1000"></textarea>
      <button type="submit" aria-label="Send question">${icon("Send", 20)}</button></div>
      <div class="ask-foot"><span>Claude sees the selected material, your question and up to three previous exchanges.</span>
      <button type="button" data-clear hidden>Clear chat</button></div>
    </form>`;
  const $ = (s) => sheet.querySelector(s);
  const form = $("form"),
    input = $("textarea"),
    send = $('[type="submit"]'),
    scroll = $(".ask-body"),
    status = $("#ask-status"),
    alert = $(".ask-warning");
  let subject,
    thread,
    prompts,
    busy,
    check,
    timer,
    revision = 0;
  const save = () => remember(subject.key, thread, input.value);
  function updateBox() {
    send.disabled = !busy && !input.value.trim();
    input.readOnly = !!busy;
    send.innerHTML = icon(busy ? "Square" : "Send", 20);
    send.setAttribute("aria-label", busy ? "Stop waiting" : "Send question");
    $("[data-clear]").hidden = !!busy || !thread.length;
    sheet
      .querySelectorAll(
        'select, [data-word-index="all"], [data-quick], [data-example-word], [data-reply]',
      )
      .forEach((el) => (el.disabled = !!busy));
  }
  function renderThread(pending) {
    $(".ask-turns").innerHTML =
      thread
        .map(
          ({ question, reply }, i) =>
            `<div class="ask-exchange"><p dir="auto" class="question">${esc(question)}</p>
      <div class="ask-answer"><strong>Arash</strong><p>${esc(reply.answer)}</p>
      ${reply.examples.map((e, j) => exampleMarkup(e, i, j, rows)).join("")}</div></div>`,
        )
        .join("") +
      (pending
        ? `<div class="ask-exchange"><p dir="auto" class="question">${esc(pending)}</p><div class="ask-thinking" role="status">Arash is thinking…</div></div>`
        : "");
    const canReview =
      response &&
      Number(response.dataset.word) === subject.focus?.id &&
      response.querySelector(".response-input")?.value.trim();
    $(".ask-next").innerHTML = pending
      ? ""
      : `${!thread.length ? "<h3>" + (subject.word ? "Explore this word" : subject.focus ? "What would you like to know?" : "Salâm, Ryan. What shall we practise?") + "</h3>" : ""}
    <div class="ask-prompts">${canReview ? "<button data-reply>Check my reply</button>" : ""}${prompts.map(([label], i) => `<button data-quick="${i}">${esc(label)}</button>`).join("")}</div>`;
    updateBox();
  }

  function select(id, word) {
    const generation = ++revision;
    subject = aboutWord(topicFor({ ...options, selected: id }), word);
    const { topic, focus: w, choices } = subject;
    const saved = threads.get(subject.key);
    thread = saved?.history || [];
    input.value = saved?.draft || "";
    input.placeholder = subject.word
      ? "Ask about this word or its ending…"
      : "Ask in English, Persian or phonetics…";
    prompts = promptsFor(subject);
    alert.textContent = "";
    $(".ask-subject").innerHTML = `<div class="eyebrow">${esc(topic)}</div>${
      w
        ? `<div class="choose-line">${play(w.id)}<label><select aria-label="Choose a textbook line">${choices.map((c) => `<option value="${c.id}" ${c.id === w.id ? "selected" : ""}>${esc(c.letter ? c.name + " · " + c.en : c.en)}</option>`).join("")}</select>${icon("ChevronDown", 17)}</label></div>
       <div class="ask-target"></div><div class="ask-analysis"></div>`
        : ""
    }`;
    if (w) {
      const render = (map) => {
        $(".ask-target").innerHTML =
          tokens(w, (i) => `data-word-index="${i}"`, word, map?.glosses) +
          (subject.word
            ? '<button data-word-index="all" class="whole-line">' +
              icon("X", 14) +
              " Whole line</button>"
            : "<small>Tap a word to hear it and ask about it</small>");
        if (map) {
          $(".ask-analysis").innerHTML = subject.word
            ? teaching(w, word, map, true)
            : '<div class="why-line"><h4>Why it works</h4><p>' +
              esc(map.why) +
              "</p></div>";
        }
      };
      render();
      if (w.id < 480)
        explanation(w.id)
          .then((map) => {
            if (generation !== revision || !sheet.open) return;
            render(map);
            updateBox();
          })
          .catch(() => {
            /* The line remains available even when offline. */
          });
    }
    renderThread();
    scroll.scrollTop = thread.length ? scroll.scrollHeight : 0;
  }

  function scrollToAnswer() {
    const last = $(".ask-turns").lastElementChild;
    if (last)
      scroll.scrollTop =
        last.getBoundingClientRect().top -
        scroll.getBoundingClientRect().top +
        scroll.scrollTop -
        10;
  }
  function warn(error) {
    alert.textContent = errors[error] || errors.unavailable;
    scroll.scrollTop = scroll.scrollHeight;
  }
  function stop() {
    clearTimeout(timer);
    busy?.abort();
    busy = null;
  }
  async function ask(value, fromInput = false) {
    const question = value.trim();
    if (busy || !question) return;
    if (looksPrivate(question)) return warn("private");
    if (question.length > 1000) return warn("invalid");
    check.abort();
    const task = (busy = new AbortController());
    const preserve = !fromInput && !!input.value.trim();
    if (!preserve) input.value = question;
    save();
    alert.textContent = "";
    renderThread(question);
    scroll.scrollTop = scroll.scrollHeight;
    timer = setTimeout(() => task.abort(), 58000);
    try {
      let requestTopic = subject;
      if (subject.focus?.id < 480) {
        const [map, links] = await Promise.all([
          explanation(subject.focus.id),
          connections(subject.focus.id),
        ]).catch(() => []);
        if (task !== busy || !sheet.open) return;
        requestTopic = guided(subject, map, links);
      }
      const res = await fetch("/api/ask", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        signal: task.signal,
        body: JSON.stringify(questionPayload(requestTopic, thread, question)),
      });
      const reply = await res.json().catch(() => null);
      if (task !== busy || !sheet.open) return;
      if (!res.ok || !validReply(reply)) {
        throw new Error(
          [401, 403].includes(res.status)
            ? "auth"
            : reply?.error || "incomplete",
        );
      }
      thread = [...thread, { question, reply }].slice(-6);
      if (!preserve) input.value = "";
      save();
      stop();
      status.textContent = "Claude · Connected";
      renderThread();
      scrollToAnswer();
    } catch (err) {
      if (task !== busy || !sheet.open) return;
      stop();
      status.textContent = "Claude · Try again";
      renderThread();
      warn(err.message);
    }
  }
  const compose = (text) => {
    if (input.value.trim().length + text.length + 1 > 1000)
      return warn("invalid");
    if (input.value.trim()) input.value = input.value.trim() + "\n" + text;
    else input.value = text;
    save();
    updateBox();
    input.focus();
  };
  sheet.onchange = (e) => {
    if (e.target.matches("select") && !busy) {
      silence();
      select(Number(e.target.value));
    }
  };
  sheet.onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) {
      if (e.target === sheet) {
        const r = sheet.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          sheet.close();
      }
      return;
    }
    if (btn.hasAttribute("data-dismiss")) return sheet.close();
    if (busy) return;
    const { wordIndex, quick, exampleWord } = btn.dataset;
    if (wordIndex !== undefined) {
      const i = Number(wordIndex);
      select(subject.focus.id, i === subject.index ? undefined : i);
    } else if (quick !== undefined) ask(prompts[Number(quick)][1]);
    else if (btn.hasAttribute("data-reply"))
      compose(
        "Check my reply to this exercise and explain any changes. " +
          response.querySelector(".response-input").value.trim(),
      );
    else if (exampleWord) {
      const [turn, n, i] = exampleWord.split("-").map(Number);
      const example = thread[turn].reply.examples[n];
      compose(
        "In “" +
          example.fa +
          "”, why did you use “" +
          example.fa.split(/\s+/)[i] +
          "”? Explain its parts.",
      );
    } else if (btn.hasAttribute("data-clear")) {
      thread = [];
      save();
      renderThread();
      alert.textContent = "";
    }
  };
  input.oninput = () => {
    save();
    updateBox();
    alert.textContent = "";
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing && !e.shiftKey) {
      e.preventDefault();
      if (!busy) form.requestSubmit();
    }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (busy) {
      stop();
      renderThread();
      status.textContent = "Claude · Stopped";
    } else ask(input.value, true);
  };
  document.body.append(sheet);
  const close = () => sheet.close();
  const viewport = window.visualViewport;
  const size = () => {
    if (!viewport) return;
    sheet.style.setProperty("--available", viewport.height + "px");
    sheet.style.setProperty("--keyboard-top", viewport.offsetTop + "px");
  };
  sheet.onclose = () => {
    revision++;
    stop();
    check?.abort();
    silence();
    viewport?.removeEventListener("resize", size);
    viewport?.removeEventListener("scroll", size);
    window.removeEventListener("hashchange", close);
    sheet.remove();
  };
  try {
    select(options.selected, index);
  } catch (e) {
    sheet.remove();
    throw e;
  }
  window.addEventListener("hashchange", close);
  viewport?.addEventListener("resize", size);
  viewport?.addEventListener("scroll", size);
  size();
  if (!args.keepWordAudio) silence();
  sheet.showModal();
  if (thread.length) scroll.scrollTop = scroll.scrollHeight;
  check = new AbortController();
  fetch("/api/ask", {
    cache: "no-store",
    redirect: "error",
    signal: check.signal,
  })
    .then((r) => r.json())
    .then((data) => {
      if (!check.signal.aborted)
        status.textContent = data.live
          ? "Claude · Connected"
          : "Claude · Unavailable";
    })
    .catch(() => {
      if (!check.signal.aborted) status.textContent = "Claude · Offline";
    });
}
