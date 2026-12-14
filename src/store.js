const key = "ketab-v1";
export const empty = () => ({
  done: [],
  last: null,
  saved: [],
  notes: {},
  schedule: {},
  drafts: {},
  night: false,
  large: false,
  slow: false,
  roman: true,
  layout: "grid",
});
export function parse(data) {
  const state = empty();
  for (const name of ["night", "large", "slow", "roman"])
    if (typeof data[name] === "boolean") state[name] = data[name];
  if (data.layout === "list") state.layout = "list";
  const valid = (id, max = 120) => Number.isInteger(id) && id >= 0 && id < max;
  if (valid(data.last)) state.last = data.last;
  for (const kind of ["saved", "done"]) {
    if (!Array.isArray(data[kind])) throw Error("Invalid progress file");
    state[kind] = [
      ...new Set(
        data[kind].filter((n) => valid(n, kind === "done" ? 120 : 927)),
      ),
    ];
  }
  for (const [id, text] of Object.entries(data.notes ?? {}))
    if (valid(+id) && typeof text === "string") state.notes[+id] = text;
  for (const [id, item] of Object.entries(data.schedule ?? {}))
    if (valid(+id, 927) && valid(item?.step, 6) && Number.isInteger(item.due))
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
