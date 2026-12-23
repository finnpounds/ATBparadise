// Tours (Finn, 2026-12-20: "missions in the town that point you towards each kind of like area"): a made-up map's
// `world.TOURS`, each a short string of places somebody in town sends you to, one step open at a time. Reaching a step's
// place pays a few caps, the last one more, and every tour ridden pays a bonus. `state.tours` (the map's save) holds how
// many steps of each are done. No rendering; main.js lists the open steps as missions and calls `reach` as the bike moves.
import { quest } from './pay.js';
export const STEP_PAY = quest(2), LAST_PAY = quest(6), ALL_PAY = quest(15);

// The open step of every tour not finished: [{ tour, step, n, of }].
export function open(state, tours) {
  const done = state.tours ?? {};
  return tours.filter(t => (done[t.id] ?? 0) < t.steps.length).map(t => ({ tour: t, step: t.steps[done[t.id] ?? 0], n: (done[t.id] ?? 0) + 1, of: t.steps.length }));
}
// The bike (or you on foot) at (x, z): every open step it stands within reach of is done. Returns what to say for each:
// [{ tour, step, pay, last, all }].
export function reach(state, tours, x, z) {
  const out = [];
  for (const o of open(state, tours)) {
    if (Math.hypot(o.step.x - x, o.step.z - z) > o.step.r) continue;
    state.tours = { ...(state.tours ?? {}), [o.tour.id]: o.n };
    const last = o.n === o.of, all = last && tours.every(t => (state.tours[t.id] ?? 0) >= t.steps.length);
    const pay = (last ? LAST_PAY : STEP_PAY) + (all ? ALL_PAY : 0);
    state.caps += pay;
    out.push({ tour: o.tour, step: o.step, pay, last, all });
  }
  return out;
}
export const tally = (state, tours) => tours.filter(t => (state.tours?.[t.id] ?? 0) >= t.steps.length).length;
