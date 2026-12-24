// The main menu (Finn, 2026-12-22: "a few different saves", and a story mode one day beside the game as it is): Explore, the whole
// game as it has always been, in any of three saves, and Stories: Second Best Day Ever (src/second/), which has a save of its own. It opens over the loading screen
// before any island is made (cloudboot.js), once a visit: a reload, a crossing, a friend's ride or a shared bike goes straight on.
// Main menu on the pause menu comes back to it. A save is what saves.js keeps under one ending (maps.js slotTag); a pick that isn't
// what this page loaded for starts the page again, which costs nothing yet. Test tabs have one save and no menu.
import { MAPS, MAP_ID, TEST, SLOT, SLOTS, slotTag, mapOf, useSlot, playSecond, SECOND_ON } from './maps.js';
import { played, clearSave, riderKey, loadSaves, splitState } from './saves.js';
import { choose, download, newGame } from './cloud.js';
import * as US from './units.js';

const KEY = 'altbike.menu';   // sessionStorage: this tab is past the menu
const rider = n => { try { return JSON.parse(localStorage.getItem(riderKey(slotTag(n))) || 'null'); } catch { return null; } };
const has = n => played(localStorage, slotTag(n));
const nameOf = n => rider(n)?.saveName || `Save ${n}`;
function about(n) {
  const r = rider(n) ?? {}, bikes = (r.garage?.length ?? 0) + 1;
  return `${MAPS[mapOf(slotTag(n))].name} · ${US.miles(r.odo ?? 0)} miles ridden · ${bikes} bike${bikes > 1 ? 's' : ''} · ${r.caps ?? 0} caps`;
}

// Back to the menu from the game, once it has saved.
export function toMenu() {
  sessionStorage.removeItem(KEY);
  location.reload();
}

export async function menu() {
  if (TEST) return;
  const linked = /^#(ride|bike)=/.test(location.hash), begun = localStorage.getItem(riderKey(slotTag(SLOT))) || has(SLOT);
  let slot = SLOT;
  if (SLOTS.some(has) && !linked && !(sessionStorage.getItem(KEY) && begun)) slot = await front();
  sessionStorage.setItem(KEY, '1');
  if (slot !== SLOT) for (const k of ['altbike.back', 'altbike.train']) sessionStorage.removeItem(k);   // the other save's crossing
  useSlot(slot);
  // This page was loaded for another save, or for an island that the save (or the account's, just brought down) isn't on.
  if (slot !== SLOT || (!location.search && mapOf(slotTag(slot)) !== MAP_ID)) {
    location.reload();
    await new Promise(() => {});
  }
}

// The first card. Resolves to the save to play.
async function front() {
  const head = document.querySelector('#loading svg.badge')?.outerHTML ?? '';
  for (;;) {
    const now = has(SLOT) ? SLOT : SLOTS.find(has);
    if (!now) { newGame(slotTag(SLOT)); return SLOT; }   // every save deleted
    const pick = await choose('', '', [
      ['Explore', `Carry on with ${nameOf(now)}: ${about(now)}`],
      ['Saves', 'Play another, start a new one, rename or delete'],
      ...(SECOND_ON ? [['Stories', 'Second Best Day Ever']] : [])], '', { head });
    if (pick === 0) return now;
    if (pick === 2) { await stories(); continue; }
    const slot = await saves(now);
    if (slot) return slot;
  }
}

// The stories. Picking one starts the page again as that story (maps.js SECOND); Main menu, on its pause card, comes back here.
async function stories() {
  const { reached, forget } = await import('./second/save.js'), at = reached();
  const rows = [...(at ? [['Carry on', at]] : []), [at ? 'Start again' : 'Start'], ['Back']];
  const pick = await choose('Second Best Day Ever', 'The first two chapters. About fifteen minutes. A controller is best.', rows, '', { back: rows.length - 1 });
  if (pick < 0 || pick === rows.length - 1) return;
  if (!at || pick === 1) forget();
  playSecond(true);
  location.reload();
  await new Promise(() => {});
}

// The three saves. Resolves to the one to play, or null for back.
async function saves(now) {
  let at = now - 1;
  for (;;) {
    const n = 1 + await choose('Saves', 'Each has its own bikes, parts, caps and progress on every island.', [
      ...SLOTS.map(n => has(n) ? [nameOf(n), about(n)] : [`Save ${n}: empty`, `Start a new game on ${MAPS.tutorial.name}`]),
      ['Back']], '', { start: at, back: SLOTS.length });
    if (n > SLOTS.length) return null;
    at = n - 1;
    if (!has(n)) { newGame(slotTag(n)); return n; }
    const what = await choose(nameOf(n), about(n), [['Play'], ['Rename'], ['Delete', 'It is downloaded to you as a file first'], ['Back']], '', { back: 3 });
    if (what === 0) return n;
    if (what === 1) {
      const name = prompt('Name this save', nameOf(n))?.trim().slice(0, 24);
      const r = rider(n) ?? splitState(loadSaves(localStorage, mapOf(slotTag(n)), slotTag(n))).rider;   // one from before the train has no rider yet
      if (name) localStorage.setItem(riderKey(slotTag(n)), JSON.stringify({ ...r, saveName: name }));
    }
    if (what === 2 && await choose(`Delete ${nameOf(n)}?`, about(n), [['Keep it'], ['Delete it', 'Import save, in Settings, brings the file back']], '', { back: 0 }) === 1) {
      download(slotTag(n));
      clearSave(localStorage, slotTag(n));
    }
    if (!SLOTS.some(has)) return null;
  }
}
