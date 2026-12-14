import { restoreDay } from "./routine.js";
const key = "ketab-v1";
export const empty = () => ({
  done: [],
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
  layout: "grid",
});
export function parse(data) {
  const state = empty();
  for (const name of [
    "night",
    "large",
    "slow",
    "roman",
    "george",
    "illustrated",
  ])
    if (typeof data[name] === "boolean") state[name] = data[name];
  if (data.layout === "list") state.layout = "list";
  const valid = (id, max = 120) => Number.isInteger(id) && id >= 0 && id < max;
  state.daily = restoreDay(data.daily);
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
        picks: [...new Set(draft.picks)],
      };
  return state;
}
function load() {
  try {
    return parse(JSON.parse(localStorage.getItem(key)));
  } catch {
    return empty();
  }
}
export const state = load();
let timer;
export function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("show"), 2600);
}
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    toast("Browser storage unavailable. Export your progress before leaving.");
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
