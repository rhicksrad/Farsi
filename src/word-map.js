import { align, phonetic } from "./readings.js";
import { icon, esc, fa } from "./ui.js";
import { phrases } from "./course.js";
import { state as progress } from "./store.js";
import { links as first } from "./links-1.js";
import { links as second } from "./links-2.js";
import { links as third } from "./links-3.js";

// Only the small translation index is needed before the first tap. The
// longer grammar notes can still load on demand after playback starts.
const linkTables = [first, second, third];
const volumes = [
  () => import("./maps-1.js"),
  () => import("./maps-2.js"),
  () => import("./maps-3.js"),
];
export async function explanation(id) {
  const { maps } = await volumes[Math.floor(id / 160)]();
  const [glosses, why, parts = {}] = maps[id % 160];
  return { glosses: glosses.split("|"), why, parts };
}

// Keep the word, reading and meaning together even when a line wraps.
export function tokens(w, action, selected, glosses) {
  const tiles = align(w.fa, w.say).map(([word, reading], i) => {
    const sound = phonetic(reading);
    const gloss = glosses?.[i];
    return `<button type="button" class="word-link" ${action(i)} data-term="${esc(reading)}" aria-pressed="${Array.isArray(selected) ? selected.includes(i) : i === selected}" aria-label="${esc([word, sound, gloss].filter(Boolean).join(" · "))}"><ruby>${esc(word)}<rt lang="en" dir="ltr">${esc(sound)}</rt></ruby>${gloss ? ' <span class="meaning" lang="en" dir="ltr">' + esc(gloss) + "</span>" : ""}</button>`;
  });
  return `<bdi lang="fa" dir="rtl" class="word-chain${glosses ? " mapped" : ""}">${tiles.join("")}</bdi>`;
}
export const linkedLine = (w) =>
  tokens(
    w,
    (i) => `data-action="map/${w.id}-${i}" aria-controls="why-${w.id}"`,
  );
export const askableLine = (w) =>
  __KETAB_CLOUD__
    ? tokens(
        w,
        (i) => `data-action="askArash/${w.id}-${i}" aria-haspopup="dialog"`,
      )
    : fa(w.fa, w.say);

export function wordToggle(w) {
  return `<button class="word-toggle" data-action="map/${w.id}" aria-expanded="false" aria-controls="why-${w.id}">${icon("Network", 15)} Word map</button>`;
}

function piece(word, reading) {
  return `<button type="button" class="word-piece" data-term="${esc(reading)}" title="Play Persian">${fa(word, reading)}</button>`;
}

function contrastWords(text, reading) {
  const words = align(text, reading).map((pair) => piece(...pair));
  return '<bdi dir="rtl">' + words.join(" ") + "</bdi>";
}

function contrast(i) {
  if (i === 2)
    return (
      "The formal ending -eed often becomes -een in conversation. With a close friend, try " +
      contrastWords("میای؟", "miây") +
      " The question stays the same. Only the relationship changes."
    );
  if (i === 3)
    return (
      "Someone at the door already knows the place. You can drop “here” and simply ask " +
      contrastWords("اولین باره؟", "avvalin bâre")
    );
  if (i === 0)
    return (
      "Swap “first” for “second” with " +
      contrastWords("دومین باره", "dovvomin bâre") +
      " and you get “It’s the second time.”"
    );
  return (
    "Try " +
    contrastWords("اولین باره؟", "avvalin bâre") +
    " on its own. It already means “Is it the first time?” The rest tells us what’s happening for the first time."
  );
}

export function teaching(w, i, map, chat = false) {
  const { why, glosses, parts } = map;
  const split = parts[i];
  const [word, sound] = align(w.fa, w.say)[i];
  const key = w.id * 100 + i;
  const kept = !!progress.wordReview[key];
  const bits = split
    ?.split(/\s+\+\s+/)
    .map((bit) => "<span>" + esc(bit) + "</span>")
    .join("<b>+</b>");
  const focus = `<button type="button" class="word-parts" data-term="${esc(sound)}" title="Play Persian">${fa(word, sound)}<span aria-hidden="true">=</span>${bits || "<span>" + esc(glosses[i]) + "</span>"}</button>`;
  return (
    focus +
    '<div class="why-line"><h4>Why it works</h4><p>' +
    esc(why) +
    "</p>" +
    (w.id === 6 ? '<p class="try-change">' + contrast(i) + "</p>" : "") +
    "</div>" +
    (!chat && phrases[w.id]
      ? `<button class="bank-toggle" type="button" data-action="keepWord/${key}" aria-pressed="${kept}">${icon(kept ? "CircleCheck" : "Bookmark", 16)} ${kept ? "In review" : "Keep for review"}</button>`
      : "") +
    (!chat && __KETAB_CLOUD__
      ? `<button class="ask-word" data-action="askArash/${w.id}-${i}" aria-haspopup="dialog">${icon("MessageCircle", 17)} Ask Arash about ${fa(word, sound)}</button>`
      : "")
  );
}

// One code per English token. Each digit points to a Persian token in
// reading order, starting at 1. "0" indicates an implicit meaning. Multiple
// digits represent a shared construction such as meyl + daarin.
export function connections(id) {
  return linkTables[Math.floor(id / 160)][id % 160]
    .split(" ")
    .map((code) =>
      code === "0" ? [] : [...code].map((d) => parseInt(d, 36) - 1),
    );
}

export function englishWords(w, highlighted = []) {
  const links = connections(w.id);
  const pairs = align(w.fa, w.say);
  return w.en
    .trim()
    .split(/\s+/)
    .map((word, i) => {
      const group = links[i];
      const target =
        group.length === 1 ? ` data-term="${esc(pairs[group[0]][1])}"` : "";
      return `<button class="english-word" data-action="map/${w.id}-e${i}"${target} aria-pressed="${highlighted.includes(i)}">${esc(word)}</button>`;
    })
    .join(" ");
}

export function openMaps(open = true) {
  const buttons = document.querySelectorAll(".word-toggle");
  for (const btn of buttons) {
    if (btn.getAttribute("aria-expanded") === String(open)) continue;
    btn.click();
  }
}

function combination(w, selected, highlighted) {
  const en = w.en.trim().split(/\s+/);
  const pairs = align(w.fa, w.say);
  const pieces = selected.map((i) => piece(...pairs[i])).join(" + ");
  const meaning = highlighted.map((i) => esc(en[i])).join(" ");
  return (
    '<div class="together"><span dir="rtl">' +
    pieces +
    "</span> = “" +
    meaning +
    "”</div>"
  );
}

export async function showMap(button, code, scroll = false) {
  const [line, choice] = code.split("-");
  const id = Number(line);
  const w = phrases[id],
    card = button.closest(".line"),
    panel = card.querySelector(".word-detail");
  const toggle = card.querySelector(".word-toggle");
  const state = String(Number(panel.dataset.change || 0) + 1);
  panel.dataset.change = state;
  const render = (words, html, highlights = []) => {
    const focus = card.contains(document.activeElement)
      ? document.activeElement.dataset.action
      : null;
    card.querySelector(".word-chain").outerHTML = words;
    card.querySelector(".speech strong").innerHTML = englishWords(
      w,
      highlights,
    );
    panel.innerHTML = html;
    panel.hidden = !html;
    card.classList.toggle("explained", !!html);
    toggle.setAttribute("aria-expanded", String(!!html));
    toggle.innerHTML =
      icon(html ? "ChevronUp" : "Network", 15) +
      (html ? " Close map" : " Word map");
    if (focus && focus.startsWith("map/"))
      card
        .querySelector('[data-action="' + focus + '"]')
        ?.focus({ preventScroll: true });
  };
  if (choice === undefined && !panel.hidden) return render(linkedLine(w), "");
  const map = await explanation(id);
  const links = connections(id);
  if (!card.isConnected || state !== panel.dataset.change) return;
  const english = choice?.startsWith("e") ? Number(choice.slice(1)) : null;
  const fallback = id === 6 ? 1 : Number(Object.keys(map.parts)[0] ?? 0);
  const selected =
    english !== null
      ? links[english]
      : [map.glosses[choice] ? Number(choice) : fallback];
  const i = selected[0];
  const highlighted = selected.length
    ? links.flatMap((group, j) =>
        selected.every((n) => group.includes(n)) ? [j] : [],
      )
    : [english];
  const shared = highlighted
    .map((j) => links[j])
    .find((group) => group.length > 1);
  const companions = shared?.filter((n) => !selected.includes(n)) ?? [];
  const linked = shared
    ? highlighted.filter((j) => links[j].join() === shared.join())
    : [];
  const words = tokens(
    w,
    (j) =>
      `data-action="map/${id}-${j}" aria-controls="why-${id}"${companions.includes(j) ? " data-linked" : ""}`,
    selected,
    map.glosses,
  );
  const detail = selected.length
    ? (shared
        ? combination(w, shared, linked)
        : !highlighted.length
          ? '<div class="together">English expresses this through the sentence as a whole.</div>'
          : "") + teaching(w, i, map)
    : `<div class="word-parts">“${esc(w.en.trim().split(/\s+/)[english])}” has no separate word here in Persian.</div>
       <div class="why-line"><h4>Why it works</h4><p>${esc(map.why)}</p></div>${__KETAB_CLOUD__ ? ' <button class="ask-word" data-action="askArash/' + id + '-all">' + icon("MessageCircle", 17) + " Ask Arash about this line</button>" : ""}`;
  render(words, detail, highlighted);
  if (scroll) card.scrollIntoView({ block: "center" });
}
