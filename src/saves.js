// Saves as a file: every map's progress and the saved rigs, written out so they can be backed up or
// carried to another browser or computer, and read back in. No drawing here; the settings screen
// has the buttons. Saves are filed by map id, not by browser key, so a file from a ?test tab loads
// into a real one and back.
import { MAPS } from './maps.js';

const keyFor = (id, suffix) => 'altbike.save' + (id === 'fells' ? '' : '.' + id) + suffix;
const RIGS = 'altbike.rigs';

// The file's contents for the saves in this storage (suffix: location.search, which names the save).
export function exportSaves(storage, suffix = '') {
  const saves = {};
  for (const id in MAPS) {
    const raw = storage.getItem(keyFor(id, suffix));
    if (raw) saves[id] = JSON.parse(raw);
  }
  const rigs = JSON.parse(storage.getItem(RIGS) || 'null');
  return { game: 'altbike', version: 1, exported: new Date().toISOString(), saves, ...(rigs ? { rigs } : {}) };
}

// Reads a save file's text. Returns { saves, rigs, summary } or throws an Error saying what is wrong
// with it, in words for the player.
export function readSaveFile(text) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error('That file is not an AltBike save (it is not JSON).'); }
  if (file?.game !== 'altbike' || typeof file.saves !== 'object' || !file.saves) throw new Error('That file is not an AltBike save.');
  if (file.version > 1) throw new Error('That save is from a newer version of the game. Reload the page to get it, then try again.');
  const saves = {};
  for (const [id, s] of Object.entries(file.saves)) {
    if (!(id in MAPS)) continue;   // a map this version doesn't have: leave it out
    if (typeof s !== 'object' || !s || typeof s.build !== 'object' || typeof s.owned !== 'object') throw new Error(`The ${MAPS[id].name} save in that file is damaged.`);
    saves[id] = s;
  }
  if (!Object.keys(saves).length) throw new Error('That file holds no saves for any map in this game.');
  const rigs = file.rigs && typeof file.rigs === 'object' ? file.rigs : null;
  const summary = Object.entries(saves).map(([id, s]) =>
    `${MAPS[id].name}: ${s.caps ?? 0} caps, ${s.found?.length ?? 0} stashes found, ${((s.odo ?? 0) / 1000).toFixed(1)} km ridden`);
  return { saves, rigs, summary };
}

// Writes what readSaveFile returned. Only the maps in the file are replaced; others are kept.
export function importSaves(storage, { saves, rigs }, suffix = '') {
  for (const [id, s] of Object.entries(saves)) storage.setItem(keyFor(id, suffix), JSON.stringify(s));
  if (rigs) storage.setItem(RIGS, JSON.stringify(rigs));
}
