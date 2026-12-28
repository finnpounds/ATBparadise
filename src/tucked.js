// Hobby gear in the fresh drops (Finn, 2026-12-28: "Continue just like cooking", of a drawn review whose last page put it in the daily drops): about one box in three has something small tucked in beside
// what it always held. Its own dice, so what every drop holds is as it was. What it is depends only on the map, the drop's number and its generation, like the rest of a drop (drops.js). No drawing.
import { OPEN, MAPS, MAP_ID } from './maps.js';
import { LURES, freshFishing } from './fishing.js';
import { BEERS, addBeer, addSmoke, SMOKES } from './snacks.js';
import { DISCS, freshGear } from './gear.js';
import { addBeans, roastOf } from './roasts.js';
import { takeOne } from './matchbooks.js';
import { FILMS, addRoll } from './film.js';
import { AMMO, addAmmo } from './pouch.js';

export const CHANCE = 0.25, LATE = 0.1;   // LATE: of the boxes with nothing by that, how many have one of the kinds with no w: added since, so what was in the others stays in them
const AWAY = OPEN.filter(id => id !== MAP_ID), LIST = Object.keys(LURES).filter(id => LURES[id].price);
const POURS = Object.keys(BEERS).filter(id => BEERS[id].pour && !BEERS[id].flask && BEERS[id].month == null);
// Each kind: how likely against the others, what there is to pick from, how many, and what having it does: the words for the card.
export const KINDS = {
  lure:  { w: 4, of: LIST, n: 2, give: (s, id, n) => { const f = s.fishing ??= freshFishing(); f.lures[id] = (f.lures[id] ?? 0) + n; return `${n} ${LURES[id].name}`; } },
  beans: { w: 3, of: AWAY, n: 3, give: (s, id, n) => { addBeans(s, `from.${id}`, n); return `a bag of ${roastOf(`from.${id}`).name}, ${n} pots`; } },   // the only way to have another island's without going there
  beer:  { w: 3, of: POURS, n: 1, give: (s, id, n) => { addBeer(s, id, n); return `a ${BEERS[id].name}`; } },
  match: { w: 2, of: AWAY, n: 1, give: (s, id) => takeOne(s, MAPS[id].name) ? `a matchbook from ${MAPS[id].name}` : null },
  cigar: { w: 1, of: ['cigar'], n: 1, give: (s, id, n) => { addSmoke(s, id, n); return `a ${SMOKES[id].name.toLowerCase()}`; } },
  disc:  { w: 1, of: Object.keys(DISCS).map(id => `${id}~glow`), n: 1, give: (s, id) => { const g = s.gear ??= freshGear(); if (g.discs.includes(id)) return null; g.discs.push(id); return `a ${DISCS[id].name}`; } },
  film:  { w: 0, of: ['expired', 'expired', 'infrared', 'night'], n: 1, give: (s, id) => { addRoll(s, id); return id === 'expired' ? 'a roll of film with no label' : `a roll of ${FILMS[id].name}`; } },
  ammo:  { w: 0, of: ['marble', 'marble', 'steel'], n: 15, give: (s, id, n) => { addAmmo(s.gear ??= freshGear(), id, n); return `${n} ${AMMO[id].name.toLowerCase()}`; } },
};
const LOTS = Object.entries(KINDS).flatMap(([k, q]) => q.of.length ? Array(q.w).fill(k) : []);
const MAP_NO = Object.keys(MAPS).indexOf(MAP_ID);
// What is tucked in with drop k of generation g: { kind, id, n }, or null.
export function tucked(k, g) {
  let s = (MAP_NO * 700001 + k * 9001 + g * 30011 + 113) | 0;
  const roll = () => { let t = s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const late = roll() >= CHANCE;
  if (late && roll() >= LATE) return null;
  const kind = late ? (roll() < 0.5 ? 'film' : 'ammo') : LOTS[Math.floor(roll() * LOTS.length)], { of, n } = KINDS[kind];
  return { kind, id: of[Math.floor(roll() * of.length)], n };
}
// It is yours: the words for the end of the drop's card, or '' (nothing in this one, or a thing you can only have one of and have).
export function take(state, drop) {
  const t = tucked(drop.k, drop.g), what = t && KINDS[t.kind].give(state, t.id, t.n);
  return what ? ` · tucked in with it: ${what}` : '';
}
