// Boxes (Finn, 2026-12-27: "loot should be positioned in destinations that you go to in the game for any sort of reason, like endpoints, like not necessarily the
// journeys between them ... little chests or there's boxes ... sometimes a few different things or just one thing ... they get unlocked after quests, or people will
// mark them on your map"). What used to lie 5 to 20 m off the trails is in boxes at the places you ride to. world.STASHES is the list it always was, in the same order,
// and `state.found` still counts by its numbers, so nothing found is found twice: `layBoxes` (boxspots.js) only says which box each thing is in and gives it that box's place.
//
// BOXES: { id, n (where it is: "Hilltop Camp"), kind, style, x, z, a (the way it faces), holds: [numbers in STASHES], lock? }.
// A box with a lock holds things of its own (`haul`), on top of all there was, and `state.unlocked` (the map's save) lists the ones emptied. No rendering: boxMesh.js.
import { STASHES, rarity, RARITY, BAR, POST } from './world.js';
import { MAPS, MAP_ID } from './maps.js';
import { PARTS, colourway } from './catalogue.js';
import { instead } from './resting.js';
import { GRAILS } from './world.js';
import { stamped } from './locals.js';
import { barkeep } from './quests.js';

export const BOXES = [];
export const REACH = 2.4;                 // m from a box at which the action button opens it
export const SEEN = 110;                  // m within which one you have not opened is on the minimap
export const STYLES = {                   // what each sort of box is called
  ammo: 'ammo can', trunk: 'camp trunk', toolbox: 'toolbox', lunch: 'lunchbox', tackle: 'tackle box', case: 'suitcase', crate: 'wooden crate', jewel: 'jewelry box', strong: 'strongbox', parcel: 'cardboard box',
};
const inBox = new Map();                  // a stash's number -> its box
export function fill(boxes) { BOXES.length = 0; inBox.clear(); BOXES.push(...boxes); for (const b of BOXES) for (const i of b.holds) inBox.set(i, b); }
export const boxOf = i => inBox.get(i) ?? null;
export const nameOf = b => STYLES[b.style];

// ---- What is left in one, and whether it opens ----
export const left = (s, b) => b.lock ? (s.unlocked?.includes(b.id) ? [] : haul(b)) : b.holds.filter(i => !s.found.includes(i)).map(i => STASHES[i]);
export const emptied = (s, b) => b.lock ? !!s.unlocked?.includes(b.id) : b.holds.every(i => s.found.includes(i));
const favours = s => Object.entries(s.quests?.done ?? {}).reduce((n, [k, v]) => n + (k === 'rumour' ? 0 : v), 0);   // buying a rumour is no favour
export const FAVOURS = 3, PARCELS = 5;
// Who has the key: { open: whether it is yours by now, say: how it is got, who }.
export const LOCKS = {
  local: b => ({ who: b.lock.who, open: s => stamped(s, b.lock.area), say: () => `${b.lock.who} has the key. Do the three things ${b.lock.who} asks and it’s yours.` }),
  bar: () => ({ who: barkeep(), open: s => favours(s) >= FAVOURS, say: s => `The key’s behind the bar at ${BAR.name}. ${barkeep()} hands it over after ${FAVOURS} favors: ${Math.min(FAVOURS, favours(s))} done.` }),
  post: () => ({ who: POST?.name ?? 'the post office', open: s => (s.jobsDone?.length ?? 0) >= PARCELS, say: s => `Held for whoever has carried ${PARCELS} parcels on this island: ${Math.min(PARCELS, s.jobsDone?.length ?? 0)} so far.` }),
};
export const lockOf = b => !b.lock ? null : b.lock.open ? b.lock : LOCKS[b.lock.by](b);      // a story can lock one its own way: lock: { who, open(state), say(state) }
export const locked = (s, b) => !!b.lock && !emptied(s, b) && !lockOf(b).open(s);
// Those whose key has come to you since you were last told: said once each (state.keysGot).
export function newKeys(s) { const l = BOXES.filter(b => b.lock && !emptied(s, b) && !s.keysGot?.includes(b.id) && lockOf(b).open(s)); if (l.length) (s.keysGot ??= []).push(...l.map(b => b.id)); return l; }

const hash = (n, k) => { const s = Math.sin(n * 12.9898 + k * 78.233 + 3.7) * 43758.5453; return s - Math.floor(s); };
const plain = p => p.id !== 'none' && !p.base && !p.winter && !p.bling && !p.custom;
const GOOD = ['hubs', 'cranks', 'brakes', 'rims', 'bars', 'saddle', 'levers', 'headset', 'pedals', 'stem'];
export const LOCK_CAPS = 25;
// What a locked box holds, always the same for the same box: a frame, two good parts and some kits, and caps on top (LOCK_CAPS). Which parts is a guess at what is worth a quest.
export function haul(b) {
  const n = Object.keys(MAPS).indexOf(MAP_ID) * 100 + b.no, pick = (l, k) => l[Math.floor(hash(n, k) * l.length)], frames = PARTS.frame.filter(p => plain(p) && !GRAILS.includes(p.id));
  const first = GOOD[Math.floor(hash(n, 1) * GOOD.length)], second = GOOD[(GOOD.indexOf(first) + 1 + Math.floor(hash(n, 2) * (GOOD.length - 1))) % GOOD.length];
  const at = { x: b.x, z: b.z, spot: b.spot, k: b.no, g: 0 };                     // k, g: what loot.js `dressDrop` goes by
  return [{ ...at, slot: 'frame', id: colourway('frame', instead(pick(frames, 3).id, frames, f => !f.late), n), condition: 0.9 },
    ...[first, second].map((slot, k) => ({ ...at, k: b.no + k + 1, slot, id: colourway(slot, pick(PARTS[slot].filter(plain), 4 + k).id, n + k), condition: 0.95 })), { ...at, kits: 2 }];
}

// The best thing left in it, which is the color of its mark.
const RANK = ['kit', 'bin', 'common', 'rare', 'heirloom', 'legendary', 'iced'];
export const best = (s, b) => left(s, b).map(rarity).sort((p, q) => RANK.indexOf(q) - RANK.indexOf(p))[0] ?? 'common';
export const colour = (s, b) => '#' + RARITY[best(s, b)].color.toString(16).padStart(6, '0');

// ---- Told of ----
// Whoever marks one marks all that is in it (state.revealed counts by STASHES' numbers, as it always has).
export function reveal(s, i) { for (const k of boxOf(i)?.holds ?? [i]) if (!s.found.includes(k) && !s.revealed.includes(k)) s.revealed.push(k); }
// Boxes nobody has marked and you have not opened, nearest first, as the number of a thing in each. The iced-out ones are never told of.
export function untold(s, x, z, from = 0, to = Infinity) {
  return BOXES.filter(b => !b.lock && b.style !== 'jewel').map(b => ({ b, i: b.holds.find(i => !s.found.includes(i)), d: Math.hypot(b.x - x, b.z - z) }))
    .filter(o => o.i !== undefined && !s.revealed.includes(o.i) && o.d >= from && o.d < to).sort((p, q) => p.d - q.d);
}
export const boxAt = (x, z, r = REACH) => BOXES.filter(b => Math.hypot(b.x - x, b.z - z) < r).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0] ?? null;
