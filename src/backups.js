// Earlier copies of every save, kept in this browser by themselves (Finn, 2026-12-28: "have a good save system for all the various stuff"). They are in IndexedDB, which has far more
// room than the few megabytes the saves themselves share. Only the real game's (never a test tab's). No cards here: menu.js lists them and puts one back.
//   a copy: { game: 'explore~2' or 'year' or 'water~3', at, why, keys: { browser key: text } }     why: null as you played, or what was about to happen: 'replaced', 'deleted', 'account', 'back'
// One is made as the page opens, before anything of a new version of the game has touched the save (cloudboot.js), at each step of a story (second/save.js), every few
// minutes in Explore (game.js), and before anything that writes over a save or takes it away. A save the browser hands back damaged is put right from the last good one (heal).
import { MAPS, SLOTS, slotTag, TEST, mapKey } from './maps.js';
import { keyFor, riderKey, clearSave } from './saves.js';
import { STORIES, GONE, progressKey, tagOf, newRun } from './storysaves.js';

export const EXPLORE = 'explore';
const nameOf = (id, n) => id + slotTag(n);
const keysOf = (id, n) => { const tag = id === EXPLORE ? slotTag(n) : tagOf(id, n); return [...(id === EXPLORE ? [] : [progressKey(id, n)]), riderKey(tag), mapKey(tag), ...Object.keys(MAPS).map(m => keyFor(m, tag))]; };
const isMap = k => k.startsWith('altbike.map');                            // the one that is a word and not JSON
const good = keys => Object.entries(keys).every(([k, v]) => { if (isMap(k)) return true; try { const it = JSON.parse(v); return !!it && typeof it === 'object'; } catch { return false; } });
// What a save is, as the browser has it. Null if there is nothing in it: a story not begun, or a rider with only settings.
export function grab(storage, id, n) {
  const keys = {};
  for (const k of keysOf(id, n)) { const v = storage.getItem(k); if (v !== null) keys[k] = v; }
  if (id !== EXPLORE) { try { return JSON.parse(keys[progressKey(id, n)] ?? 'null')?.part ? keys : null; } catch { return keys; } }
  return Object.keys(keys).some(k => k.startsWith('altbike.save')) ? keys : null;
}

// Which to keep, newest first: the newest, the oldest from each stretch of time gone by, and the last few made before something was written over.
const STRETCH = [5, 30, 180, 1440, 4320].map(m => m * 60e3), BEFORE = 4;
export function thin(list, now = Date.now()) {
  const played = list.filter(b => !b.why).sort((a, b) => b.at - a.at), keep = new Set(played.slice(0, 1));
  STRETCH.forEach((end, i) => { const from = i ? STRETCH[i - 1] : 0, last = played.findLast(b => now - b.at >= from && now - b.at < end); if (last) keep.add(last); });
  const old = played.find(b => now - b.at >= STRETCH.at(-1)); if (old) keep.add(old);
  for (const b of list.filter(b => b.why).sort((a, b) => b.at - a.at).slice(0, BEFORE)) keep.add(b);
  return keep;
}

let db = null;
const open = () => db ??= new Promise((yes, no) => {
  if (!globalThis.indexedDB || TEST) return no(new Error('no backups here'));
  const r = indexedDB.open('altbike.backups', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('copies', { keyPath: 'id', autoIncrement: true }).createIndex('game', 'game');
  r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
});
const all = game => open().then(d => new Promise((yes, no) => { const r = d.transaction('copies').objectStore('copies').index('game').getAll(game); r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); }));
const same = (a, b) => { const x = Object.keys(a); return x.length === Object.keys(b).length && x.every(k => a[k] === b[k]); };

const under = new Set();                                                   // copies still being written
export const settled = () => Promise.race([Promise.allSettled([...under]), new Promise(r => setTimeout(r, 2000))]);
// A copy of a save as it is at this moment. A damaged one is never copied, nor one that is the same as the last.
export function copy(id, n, why = null) {
  if (TEST || !globalThis.indexedDB) return Promise.resolve();
  const keys = grab(localStorage, id, n), at = Date.now(), game = nameOf(id, n);
  if (!keys || !good(keys)) return Promise.resolve();
  const job = (async () => {
    const d = await open(), list = await all(game), last = list.reduce((a, b) => !a || b.at > a.at ? b : a, null);
    if (!why && last && same(last.keys, keys)) return;
    await new Promise((yes, no) => {
      const t = d.transaction('copies', 'readwrite'), s = t.objectStore('copies'), it = { game, at, why, keys }, keep = thin([...list, it], at);
      s.add(it); for (const b of list) if (!keep.has(b)) s.delete(b.id);
      t.oncomplete = yes; t.onerror = t.onabort = () => no(t.error);
    });
  })().catch(e => console.warn('backup', e?.message ?? e)).finally(() => under.delete(job));
  under.add(job);
  return job;
}
export const everyGame = () => [EXPLORE, ...STORIES].flatMap(id => SLOTS.map(n => [id, n]));

// The copies of a save, newest first, but not the one that is what the save already is.
export async function copies(id, n) {
  try { const now = grab(localStorage, id, n); return (await all(nameOf(id, n))).sort((a, b) => b.at - a.at).filter(b => !(now && same(b.keys, now))); } catch { return []; }
}
// Puts one back. What it takes the place of is copied first, so this can be undone the same way.
export async function putBack(id, n, it) {
  await copy(id, n, 'back');
  write(id, n, it);
}
function write(id, n, { keys }) {
  clearSave(localStorage, id === EXPLORE ? slotTag(n) : tagOf(id, n));
  const at = progressKey(id, n);
  for (const [k, v] of Object.entries(keys)) if (k !== at) localStorage.setItem(k, v);
  if (id === EXPLORE) return;
  const p = JSON.parse(keys[at]); let gone = {}; try { gone = JSON.parse(localStorage.getItem(GONE)) ?? {}; } catch {}
  localStorage.setItem(at, JSON.stringify({ ...p, run: p.run in gone ? newRun() : p.run, at: Date.now() }));   // saved now, so that the account takes this one (storysaves.js)
}
// Before the game reads anything: a save with a part the browser can't give back whole is put back as it last was good. Returns the games it did that to: [{ id, n, at }].
export async function heal() {
  const did = [];
  if (TEST) return did;
  for (const [id, n] of everyGame()) {
    const now = Object.fromEntries(keysOf(id, n).map(k => [k, localStorage.getItem(k)]).filter(([, v]) => v !== null));
    if (good(now)) continue;
    const last = await all(nameOf(id, n)).then(l => l.filter(b => good(b.keys)).sort((a, b) => b.at - a.at)[0]).catch(() => null);
    if (last) { write(id, n, last); did.push({ id, n, at: last.at }); }
    // None to go back to: the damaged part alone is set aside, under a name nothing reads, so that the rest can be played.
    else for (const [k, v] of Object.entries(now)) if (!good({ [k]: v })) { try { localStorage.setItem('altbike.damaged' + k.slice(7), v); } catch {} localStorage.removeItem(k); }
  }
  return did;
}
