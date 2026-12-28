// "Kendama" on the start menu (Finn, 2026-12-28: "also give an option in the main menu to just play kendama"): ?kendama in the address opens Earth Turn, an
// island made for it (kenmode.js, docs/earth-turn.md), in Big Cup, with the ken already in your hand (main.js), on a save of its own, so where you were in Explore is left alone. What you learn at it is
// yours in both, though: the tricks, your bests, your numbers, the kendama's branch of the skill tree and the caps they pay go across to the Explore save the menu was on, and
// what you knew there comes in here. Both ways the better of the two is kept, so neither page can undo the other. No drawing here: check.mjs plays it.
import { riderKey } from './saves.js';
import { freshGear } from './gear.js';

const read = (storage, tag) => { try { return JSON.parse(storage.getItem(riderKey(tag)) || 'null'); } catch { return null; } };
const union = (a, b) => [...new Set([...(a ?? []), ...(b ?? [])])];
const most = (a, b) => { const out = { ...a }; for (const k in b ?? {}) if (!(out[k] >= b[k])) out[k] = b[k]; return out; };

const played = s => { const k = s.kenStats; return k ? (k.lands ?? 0) + (k.misses ?? 0) + (k.ken?.played ?? 0) : 0; };
// Puts into `to` whatever `from` has of the kendama that is better.
function better(to, from) {
  if (from.kendamaDone || to.kendamaDone) to.kendama = (to.kendamaDone = union(to.kendamaDone, from.kendamaDone)).length;
  if (from.kendamaFP) to.kendamaFP = Math.max(to.kendamaFP ?? 0, from.kendamaFP);
  if (from.kendamaBest) to.kendamaBest = most(to.kendamaBest, from.kendamaBest);
  if (played(from) > played(to)) to.kenStats = structuredClone(from.kenStats);       // your numbers (kenstats.js): the one that has gone on longer, whole, so a run that ended stays ended
  if (from.gear?.kens && to.gear) to.gear.kens = union(to.gear.kens, from.gear.kens);
  if (from.skills && to.skills) to.skills = { ...to.skills, n: most(to.skills.n, from.skills.n), down: union(to.skills.down, from.skills.down), hung: union(to.skills.hung, from.skills.hung) };   // (a save whose tree nobody has looked at yet starts it from what was done: skills.js seed)
}

let caps = 0;   // what this save had when the two last agreed
// As the page opens: state is this save, home the ending of the Explore save's keys. Your clothes and the color of your tama come along each time; the settings the first.
export function bring(storage, state, home, first) {
  const r = read(storage, home);
  caps = state.caps ?? 0;
  if (!r) return;
  if (r.skills) state.skills ??= { ...structuredClone(r.skills), on: null };
  if (r.gear?.kens) (state.gear ??= freshGear()).ken = r.gear.ken;      // the kendamas you own, and the one in your hand (kendamas.js)
  better(state, r);
  for (const k of ['kit', 'look', 'closet']) if (r[k]) state[k] = structuredClone(r[k]);
  if (r.bespoke?.tama) state.bespoke = { ...state.bespoke, tama: r.bespoke.tama };
  if (first && r.settings) state.settings = { ...state.settings, ...structuredClone(r.settings), longStory: false };
}
// With every save here: what is new goes home. Nothing is written if there is no game there.
export function send(storage, state, home) {
  const r = read(storage, home);
  if (!r) return;
  better(r, state);
  const got = Math.max(0, (state.caps ?? 0) - caps);
  if (got) r.caps = (r.caps ?? 0) + got;
  caps = state.caps ?? 0;
  storage.setItem(riderKey(home), JSON.stringify(r));
}
