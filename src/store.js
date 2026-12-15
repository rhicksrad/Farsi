import { restoreDay } from "./routine.js";
import { phrases } from "./course.js";
const key = "ketab-v1";
export const empty = () => ({
  done: [],
  // Learning evidence is local. Only lesson numbers feed the book race.
  wordReview: {},
  checks: {},
  independent: [],
  daily: null,
  tea: [],
  last: null,
  saved: [],
  notes: {},
  schedule: {},
  drafts: {},
  george: true,
  illustrated: true,
  tape: 0,
  heard: [],
  focus: {},
  street: 0,
  night: false,
  large: false,
  slow: false,
  roman: true,
  // Older saves wrote maps: false even when the reader never touched the switch.
  showWordMaps: true,
  layout: "grid",
});
export function parse(data) {
  const state = empty();
  for (const name of [
    "night",
    "large",
    "slow",
    "roman",
    "showWordMaps",
    "george",
    "illustrated",
  ])
    if (typeof data[name] === "boolean") state[name] = data[name];
  if (data.layout === "list") state.layout = "list";
  const valid = (id, max = 120) => Number.isInteger(id) && id >= 0 && id < max;
  state.daily = restoreDay(data.daily);
  if (Array.isArray(data.independent))
    state.independent = [...new Set(data.independent.filter((i) => valid(i)))];
  for (const [id, card] of Object.entries(data.wordReview ?? {})) {
    const line = phrases[Math.floor(+id / 100)];
    if (
      String(+id) === id &&
      line &&
      valid(+id % 100, line.fa.trim().split(/\s+/).length) &&
      valid(card?.step, 6) &&
      Number.isSafeInteger(card.due) &&
      card.due >= 0
    )
      state.wordReview[id] = { step: card.step, due: card.due };
  }
  for (const [id, outcome] of Object.entries(data.checks ?? {})) {
    if (
      String(+id) === id &&
      valid(+id, 24) &&
      valid(outcome?.score, 5) &&
      valid(outcome.tasks, 8)
    )
      state.checks[id] = { score: outcome.score, tasks: outcome.tasks };
  }
  if (Array.isArray(data.tea))
    state.tea = [...new Set(data.tea.filter((i) => valid(i, 24)))];
  if (valid(data.tape, 6)) state.tape = data.tape;
  if (valid(data.street)) state.street = data.street;
  if (Array.isArray(data.heard))
    state.heard = [...new Set(data.heard.filter((i) => valid(i, 6)))];
  for (const [id, value] of Object.entries(data.focus ?? {})) {
    if (valid(+id, 1558) && valid(value, 100) && value > 0)
      state.focus[+id] = value;
  }
  if (valid(data.last)) state.last = data.last;
  for (const kind of ["saved", "done"]) {
    if (!Array.isArray(data[kind])) throw Error("Invalid progress file");
    state[kind] = [
      ...new Set(
        data[kind].filter((n) => valid(n, kind === "done" ? 120 : 1558)),
      ),
    ];
  }
  for (const [id, text] of Object.entries(data.notes ?? {}))
    if (valid(+id) && typeof text === "string") state.notes[+id] = text;
  for (const [id, item] of Object.entries(data.schedule ?? {}))
    if (valid(+id, 1558) && valid(item?.step, 6) && Number.isInteger(item.due))
      state.schedule[+id] = { step: item.step, due: item.due };
  for (const [id, draft] of Object.entries(data.drafts ?? {}))
    if (
      valid(+id) &&
      valid(draft?.step, 4) &&
      Array.isArray(draft.picks) &&
      draft.picks.every((n) => valid(n, 100))
    )
      state.drafts[+id] = {
        step: draft.step,
        ...(draft.reply === 1 ? { reply: 1 } : {}),
        picks: [...new Set(draft.picks)],
      };
  return state;
}
let snapshot = null;
function load() {
  try {
    snapshot = localStorage.getItem(key);
    if (snapshot) return parse(JSON.parse(snapshot));
  } catch {
    // Keep studying when storage isn't available.
  }
  return empty();
}
export const state = load();

// Tabs share a single storage key. Apply just this tab's edits to the latest
// saved copy so e.g. changing speed can't erase a note or a completed card.
export function mergeEdits(base, local, latest) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const merged = { ...latest };
  for (const field of Object.keys(local)) {
    const before = base[field],
      after = local[field];
    if (same(before, after)) continue;
    if (Array.isArray(after)) {
      const removed = new Set(before.filter((id) => !after.includes(id)));
      merged[field] = [
        ...new Set([
          ...latest[field].filter((id) => !removed.has(id)),
          ...after.filter((id) => !before.includes(id)),
        ]),
      ];
    } else if (
      ["focus", "schedule", "notes", "drafts", "wordReview", "checks"].includes(
        field,
      )
    ) {
      const map = (merged[field] = { ...latest[field] });
      for (const id of Object.keys(before)) if (!(id in after)) delete map[id];
      for (const [id, value] of Object.entries(after))
        if (!same(before[id], value)) map[id] = value;
    } else if (
      field === "daily" &&
      latest.daily &&
      after &&
      (latest.daily.day > after.day ||
        (latest.daily.day === after.day &&
          latest.daily.marks.length > after.marks.length))
    ) {
      continue;
    } else merged[field] = after;
  }
  return merged;
}

function fromSnapshot(text) {
  try {
    return parse(JSON.parse(text));
  } catch {
    return empty();
  }
}

export function pullChanges() {
  try {
    const latest = localStorage.getItem(key);
    if (!latest || latest === snapshot) return false;
    Object.assign(
      state,
      mergeEdits(fromSnapshot(snapshot), state, parse(JSON.parse(latest))),
    );
    snapshot = latest;
    return true;
  } catch {
    return false;
  }
}
let timer;
export function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("show"), 2600);
}
export function save({ replace = false } = {}) {
  try {
    if (!replace) pullChanges();
    const next = JSON.stringify(state);
    localStorage.setItem(key, next);
    snapshot = next;
    return true;
  } catch {
    toast("Browser storage unavailable. Export your progress before leaving.");
    return false;
  }
}
export function today() {
  const date = new Date();
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}

export function rememberMiss(id) {
  state.focus[id] = Math.min(99, (state.focus[id] ?? 0) + 1);
  state.schedule[id] = { step: 0, due: today() };
  save();
}
export function focusQueue() {
  return Object.keys(state.focus)
    .map(Number)
    .sort((a, b) => state.focus[b] - state.focus[a]);
}
