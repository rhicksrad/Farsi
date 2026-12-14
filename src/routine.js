import { rate } from "./course.js";

// Mix easy-to-confuse numbers instead of asking the learner to count in order.
const families = [
  [3, 13, 30],
  [4, 14, 40],
  [6, 16, 60],
  [7, 17, 70],
  [2, 12, 20],
  [5, 15, 50],
  [8, 18, 80],
  [9, 19, 90],
  [0, 10, 100],
  [1, 11, 21],
  [23, 32, 33],
  [24, 42, 44],
  [15, 51, 55],
  [16, 61, 66],
  [17, 71, 77],
  [18, 81, 88],
  [19, 91, 99],
  [13, 31, 30],
  [20, 22, 12],
  [23, 73, 83],
  [55, 65, 75],
  [10, 90, 100],
  [47, 74, 44],
  [38, 83, 88],
  [93, 39, 99],
  [64, 46, 66],
  [87, 78, 88],
];
const at = (list, index) =>
  list[((index % list.length) + list.length) % list.length];
const rotate = (list, n) => list.map((_, i) => at(list, n + i));
const targets = [
  ...new Set([...families.flat(), ...Array.from({ length: 101 }, (_, n) => n)]),
];
export function earTask(seed) {
  const target = at(targets, seed);
  const group = families.find((g) => g.includes(target)) ?? [
    target,
    target - 10,
    target < 91 ? target + 10 : target - 20,
  ];
  return {
    kind: "ear",
    id: 1265 + target,
    options: rotate(group, Math.floor(seed / 2) + 2).map((i) => 1265 + i),
  };
}
export function nextEar(previous, random = Math.random) {
  const seed = Math.floor(random() * targets.length);
  const task = earTask(seed);
  return task.id === previous?.id ? earTask(seed + 1) : task;
}
export function newDay(state, lesson, day) {
  const seed = day - Date.UTC(2026, 11, 14) / 86400000;
  const priority = Object.keys(state.focus)
    .map(Number)
    .sort((a, b) => state.focus[b] - state.focus[a]);
  const due = Object.keys(state.schedule)
    .map(Number)
    .filter((id) => state.schedule[id].due <= day)
    .sort((a, b) => state.schedule[a].due - state.schedule[b].due);
  const previous = state.done.length ? at(state.done, seed) : lesson;
  const pool = [
    ...new Set([
      ...priority,
      ...due,
      ...rotate(state.saved, seed),
      previous * 4 + 1,
      previous * 4 + 3,
    ]),
  ];
  const change = 1366 + lesson;
  const recall = pool.find((i) => i !== change);
  const cue =
    pool.find(
      (i) =>
        i < 480 &&
        i % 2 === 1 &&
        i !== recall &&
        (priority.includes(i) || due.includes(i)),
    ) ?? (recall === lesson * 4 + 3 ? lesson * 4 + 1 : lesson * 4 + 3);
  const informal = (seed + lesson) % 2 === 1;
  const tone = 975 + 2 * lesson;
  return {
    day,
    lesson,
    steps: [
      earTask(seed),
      { kind: "recall", id: recall },
      {
        kind: "tone",
        id: tone + (informal ? 0 : 1),
        options: rotate([tone, tone + 1], Math.floor(seed / 2)),
      },
      { kind: "cue", id: cue },
      { kind: "change", id: change },
    ],
    marks: [],
  };
}
export function restoreDay(d) {
  const valid = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
  if (
    !d ||
    !Number.isInteger(d.day) ||
    !valid(d.lesson, 120) ||
    !Array.isArray(d.steps) ||
    d.steps.length !== 5 ||
    !Array.isArray(d.marks) ||
    d.marks.length > 5 ||
    !d.marks.every((m) => typeof m === "boolean")
  )
    return null;
  const [ear, recall, tone, cue, change] = d.steps;
  if (
    !d.steps.every(
      (t, i) =>
        t?.kind === ["ear", "recall", "tone", "cue", "change"][i] &&
        valid(t.id, 1558),
    )
  )
    return null;
  const choices = (t, n) =>
    Array.isArray(t.options) &&
    t.options.length === n &&
    t.options.includes(t.id) &&
    new Set(t.options).size === n;
  const pair = 975 + 2 * d.lesson;
  if (
    !choices(ear, 3) ||
    !ear.options.every((i) => valid(i - 1265, 101)) ||
    !choices(tone, 2) ||
    !tone.options.includes(pair) ||
    !tone.options.includes(pair + 1) ||
    cue.id >= 480 ||
    cue.id % 2 !== 1 ||
    change.id !== 1366 + d.lesson
  )
    return null;
  return {
    day: d.day,
    lesson: d.lesson,
    steps: [ear, recall, tone, cue, change].map(({ kind, id, options }) =>
      kind === "ear" || kind === "tone"
        ? { kind, id, options: [...options] }
        : { kind, id },
    ),
    marks: [...d.marks],
  };
}
export function rememberTurn(state, id, ok, day) {
  if (ok) {
    delete state.focus[id];
    // Repeat taps and bonus practice must not postpone a future review.
    if (!state.schedule[id] || state.schedule[id].due <= day)
      state.schedule[id] = rate(state.schedule[id], true, day);
  } else {
    state.focus[id] = Math.min(99, (state.focus[id] ?? 0) + 1);
    state.schedule[id] = { step: 0, due: day };
  }
}
