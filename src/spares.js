// Duplicates (Finn, 2026-12-20: "you can just accumulate a bunch of stuff. There should be an option for selling
// duplicates at the stores"): My parts holds one copy of each part (state.owned[slot][id] = condition). A second copy of
// a part, found, bought or come back off a kept bike, used to be turned into caps on the spot. Now it is kept: the
// better copy stays in My parts and the other goes home to the duplicates pile in the garage (state.dupes =
// [[slot, id, condition]], rider save, no limit). When your copy leaves My parts (kept on a garage bike or a wheelset,
// binned, sold), the best duplicate takes its place, so two bikes can wear the same crank. Any workshop buys them.
// No rendering, no dice; game.js, garage.js and workshop.js use it, check.mjs checks it.
import { TWIN } from './catalogue.js';

const pile = s => TWIN[s] ?? s;       // slots that share one pile of parts (the housings, the bags' places)
export const dupes = state => state.dupes ??= [];

// A copy of a part comes to you. Returns the condition of the copy that went to the duplicates, if one did.
export function gain(state, s, id, c) {
  const had = state.owned[s][id];
  if (had === undefined || state.free) { state.owned[s][id] = Math.max(had ?? 0, c); return undefined; }
  state.owned[s][id] = Math.max(had, c);
  dupes(state).push([pile(s), id, Math.min(had, c)]);
  return Math.min(had, c);
}

// Your copy of a part leaves My parts: the best duplicate, if there is one, takes its place. Returns the copy's condition.
export function lose(state, s, id) {
  const c = state.owned[s][id], d = dupes(state);
  delete state.owned[s][id];
  let best = -1;
  d.forEach(([t, u, k], i) => { if (t === pile(s) && u === id && (best < 0 || k > d[best][2])) best = i; });
  if (best >= 0) state.owned[s][id] = d.splice(best, 1)[0][2];
  return c;
}
