// The told stories' saves (Story mode and the Tales, second/save.js) as one thing to carry: what the account holds of them (cloud.js), and joining what it holds
// with what is in this browser (Finn, 2026-12-28, after a story begun in one browser wasn't there in the next: "have a good save system for all the various stuff").
// No drawing here and no asking: joining two never loses one, so there is nothing to ask.
//   a story's save, packed: { progress: how far it has got, with `run` and `at`, rider, map, saves: { island: what the game keeps there } }
//   run    which playing of the story it is, given as it starts. The same playing in both places: the one saved last stands. Two playings: both are kept, the
//          one from the account in an empty save if its own is taken.
//   at     when it was last saved, ms
//   gone   { run: when } the playings deleted or started over, so that they don't come back from the account
import { MAPS, SLOTS, slotTag, TOLD_IDS, mapKey } from './maps.js';
import { keyFor, riderKey, clearSave } from './saves.js';

export const STORIES = ['year', ...TOLD_IDS], GONE = 'altbike.gone';
export const progressKey = (id, n) => `altbike.${id}${slotTag(n)}`, tagOf = (id, n) => `~${id}${slotTag(n)}`;
export const newRun = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const read = (storage, key) => { try { return JSON.parse(storage.getItem(key) || 'null'); } catch { return null; } };

export function pack(storage, id, n) {
  const progress = read(storage, progressKey(id, n)), tag = tagOf(id, n), saves = {};
  if (!progress?.part) return null;
  if (!progress.run) { progress.run = newRun(); storage.setItem(progressKey(id, n), JSON.stringify(progress)); }   // one from before 2026-12-28
  for (const m in MAPS) { const s = read(storage, keyFor(m, tag)); if (s) saves[m] = s; }
  const rider = read(storage, riderKey(tag)), map = storage.getItem(mapKey(tag));
  return { progress, saves, ...(rider ? { rider } : {}), ...(map ? { map } : {}) };
}
export function unpack(storage, id, n, one) {
  const tag = tagOf(id, n);
  clearSave(storage, tag);
  if (one.rider) storage.setItem(riderKey(tag), JSON.stringify(one.rider));
  for (const [m, s] of Object.entries(one.saves ?? {})) if (m in MAPS) storage.setItem(keyFor(m, tag), JSON.stringify(s));
  if (one.map) storage.setItem(mapKey(tag), one.map);
  storage.setItem(progressKey(id, n), JSON.stringify(one.progress));      // last: until it is there the save isn't begun
}
// The playing in a save is over for good: deleted, or another begun in its place.
export function forgetRun(storage, run) {
  if (!run) return;
  const all = Object.entries({ ...read(storage, GONE), [run]: Date.now() }).sort((a, b) => b[1] - a[1]).slice(0, 40);
  try { storage.setItem(GONE, JSON.stringify(Object.fromEntries(all))); } catch { /* full: at worst it comes back from the account */ }
}

export function packAll(storage) {
  const games = {};
  for (const id of STORIES) for (const n of SLOTS) { const one = pack(storage, id, n); if (one) games[id + slotTag(n)] = one; }
  return { games, gone: read(storage, GONE) ?? {} };
}
// Joins what the account holds into this browser. playing: 'year~2', the one this page is in the middle of, which is left as it is. before(id, n) is called with
// each save that is about to be written over. Returns how many were brought in.
export function join(storage, theirs, { playing = null, before = () => {} } = {}) {
  if (!theirs?.games) return 0;                                            // an account last written before stories were in it says nothing about them
  const gone = { ...theirs.gone };
  for (const [run, at] of Object.entries(read(storage, GONE) ?? {})) gone[run] = Math.max(at, gone[run] ?? 0);
  if (Object.keys(gone).length) storage.setItem(GONE, JSON.stringify(gone));
  const dead = p => (gone[p.run] ?? 0) > (p.at ?? 0);
  let brought = 0;
  for (const id of STORIES) {
    const at = n => read(storage, progressKey(id, n)), name = n => id + slotTag(n);
    for (const n of SLOTS) { const p = at(n); if (p?.part && dead(p) && name(n) !== playing) { before(id, n); storage.removeItem(progressKey(id, n)); clearSave(storage, tagOf(id, n)); } }
    for (const n of SLOTS) {
      const one = theirs.games[name(n)], p = one?.progress;
      if (!p?.part || dead(p)) continue;
      const here = SLOTS.find(k => at(k)?.part && at(k).run === p.run);
      if (here) { if ((p.at ?? 0) <= (at(here).at ?? 0) || name(here) === playing) continue; before(id, here); unpack(storage, id, here, one); brought++; continue; }
      const free = !at(n)?.part ? n : SLOTS.find(k => !at(k)?.part);
      if (free) { unpack(storage, id, free, one); brought++; }             // all three in use here by others: it stays in the account's keeping only until this browser saves (docs/saves-friends.md)
    }
  }
  return brought;
}
