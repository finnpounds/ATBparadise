// Fresh drops (Finn, 2026-12-20: "there probably also need to be like duplicate parts too ... what happens when you pick
// up something in the woods? Does it go away? There should be some kind of like randomized rotation for where stuff drops").
// The boxes are opened once and stay empty. Besides them, DROPS parcels at a time, one thing in each, lie at spots from world.DROP_SPOTS, and
// each moves on to another spot, with something else, every EVERY metres ridden; they take turns, so one moves every
// EVERY / DROPS metres. Any part can turn up, again and again, so a part you have can be found twice (game.js `take` keeps
// the better copy; main.js pays the other's trade-in in caps). No rendering.
//
// What lies where is a pure function of the map, the drop's number and its generation (from the distance ridden), so
// anyone with the same numbers sees the same drops: a shared world only needs the generation and the keys taken.
import { PARTS, colourway, why, slotFor } from './catalogue.js';
import { kept } from './resting.js';
import { DROP_SPOTS, GRAILS } from './world.js';
import { MAPS, MAP_ID } from './maps.js';
import { CLOTHES } from './apparel.js';
import { BRANDS } from './makers.js';
import { turnsUp } from './brands.js';
import { doing } from './goeson.js';

export const DROPS = 12;          // lying out at once
export const EVERY = 3000;        // metres ridden that one drop lies before it moves on
const MAP_NO = Object.keys(MAPS).indexOf(MAP_ID);

function dice(seed) {
  let s = seed | 0;
  return () => {
    let t = s += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const from = (list, roll) => list[Math.floor(roll() * list.length)], any = BRANDS ? turnsUp : from;   // any part, or by how good it is (brands.js)

// What a drop can hold. Frames one part in eight; a grail one drop in about 150; never iced-out pieces, built frames or
// winter parts (those stay where they were hidden).
const SLOTS = ['tyres', 'bars', 'cranks', 'saddle', 'hubs', 'rearMech', 'pedals', 'rims', 'stem', 'brakes', 'grips', 'shifters', 'cassette',
  'levers', 'cargo', 'headset', 'rotors', 'frontMech', 'chain', 'spokes', 'light', 'kickstand', 'headlamp', 'post', 'fenders', 'bottle', 'pump', 'fork'];
const ok = q => q.id !== 'none' && !q.base && !q.winter && !q.bling && !q.custom && kept(q);
const POOL = Object.fromEntries(SLOTS.map(s => [s, (PARTS[s] ?? []).filter(ok)]).filter(([, l]) => l.length));
// The kind of part goes by how many there are of it (Finn, 2026-12-28, of "fewer pumps and kickstands in the woods": "I like all your ideas"): picked evenly, four pumps turned up as often as eighty tyres.
// By the square root of the count, so that chains and grips don't vanish among the tyres.
const KINDS = Object.keys(POOL), WEIGHT = KINDS.map(s => Math.sqrt(POOL[s].length)), ALL = WEIGHT.reduce((n, w) => n + w, 0);
const kind = roll => { let r = roll() * ALL; return KINDS[WEIGHT.findIndex(w => (r -= w) < 0)] ?? KINDS[0]; };
const FRAMES = PARTS.frame.filter(f => ok(f) && !GRAILS.includes(f.id));
const SUPPLY = [['tubes', 1], ['sealant', 1], ['valves', 1]];

// Clothes (Finn, 2026-12-22: "lots more clothes. Fun options"): one drop in nine is something somebody left behind, a third of those a piece
// only this island has. Its own dice, so what every other drop holds is as it was. The sunglasses for fishing and the bike shop's own stay there.
const WORN = CLOTHES.filter(c => !c.bling && !c.tackle && !c.stock && !c.isle), LOCAL = CLOTHES.filter(c => c.isle === MAP_ID);
function dropped(k, g) {
  const roll = dice(MAP_NO * 500009 + k * 6007 + g * 15013 + 71);
  return roll() < 0.11 ? from(LOCAL.length && roll() < 0.33 ? LOCAL : WORN, roll).id : null;
}

// Drop k's generation at a given distance ridden: drop k starts its first term k/DROPS of the way in, so they move in turn.
export const generation = (k, odo) => Math.floor(((odo ?? 0) + k * EVERY / DROPS) / EVERY);

// Drop k goes round its spots in laps, each lap in a shuffled order of its own, so it visits every one and never lies
// where it lay the time before (a lap that would start where the last one ended swaps its first two).
const shuffled = (k, lap, n) => {
  const roll = dice(MAP_NO * 7001 + k * 389 + lap * 6007 + 5), out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
function order(k, lap, n) {
  const out = shuffled(k, lap, n);
  if (n > 2 && lap > 0 && out[0] === shuffled(k, lap - 1, n)[n - 1]) [out[0], out[1]] = [out[1], out[0]];
  return out;
}

// Drop k of generation g: { key, k, g, x, z, spot, ...what it holds } (the same fields as a stash, so main.js hands it
// over the same way), or null on a map with no spots.
export function drop(k, g) {
  const group = DROP_SPOTS.filter((_, i) => i % DROPS === k);   // each drop has its own spots, so two never lie together
  if (!group.length || g < 0) return null;
  const at = order(k, Math.floor(g / group.length), group.length)[g % group.length], roll = dice(MAP_NO * 1000003 + k * 7919 + g * 104729 + 17);
  const { x, z, a, spot } = group[at], base = { key: `${k}:${g}`, k, g, x, z, a, spot }, r = roll();
  const condition = Math.round((0.3 + roll() * 0.65) * 100) / 100;
  const cloth = dropped(k, g);
  if (cloth && !(r >= 0.18 && r < 0.1867)) return { ...base, cloth };   // never in a grail's place
  if (r < 0.08) return { ...base, kits: 1 };
  if (r < 0.18) { const [supply, n] = from(SUPPLY, roll); return { ...base, supply, n }; }
  if (r < 0.1867) return { ...base, slot: 'frame', id: from(GRAILS, roll), condition, grail: true };
  if (r < 0.29) return { ...base, slot: 'frame', id: colourway('frame', any(FRAMES, roll).id, roll() * 97), condition };
  const slot = kind(roll);
  return { ...base, slot, id: colourway(slot, any(POOL[slot], roll).id, roll() * 97), condition };
}

// Half of them suit a bike of yours (Finn, the same day): with dice of its own, a part that would not go on any of them, or would work badly, is changed for another of its kind that does,
// and one you don't have yet where there is one. The other half stay what they were, so odd things still turn up and start new builds. bikes: builds; has: owns(). Frames, grails and the rest are left alone.
export const SUITS = 0.5;
export const suits = (bikes, kind, id, has, slot = slotFor(kind, id)) => bikes.some(b => { if (b[slot] === id) return true; if (why(slot, PARTS[slot].find(p => p.id === id), b)) return false; const d = doing(b, slot, id, (s, q) => b[s] === q || has(s, q)); return !d.need.length && !d.but; });
// It tries things as they come, TRIES of them at most, and each drop is settled once: asking about every part on every bike takes far too long while you ride.
const TRIES = 14, BIKES = 4, settled = new Map();
export function suited(d, bikes, has) {
  if (!d?.slot || !POOL[d.slot]) return d;
  if (settled.has(d.key)) return { ...d, id: settled.get(d.key) };
  const roll = dice(MAP_NO * 700001 + d.k * 9011 + d.g * 50021 + 29), near = bikes.slice(0, BIKES);
  let id = d.id;
  if (roll() < SUITS && !suits(near, d.slot, id, has)) {
    let twice = null;
    for (let i = 0; i < TRIES; i++) {
      const p = any(POOL[d.slot], roll), had = has(d.slot, p.id);
      if (had && twice || !suits(near, d.slot, p.id, has)) continue;
      if (had) twice = p.id; else { id = colourway(d.slot, p.id, roll() * 97); twice = null; break; }
    }
    if (twice) id = twice;
  }
  settled.set(d.key, id);
  return { ...d, id };
}

// The drops lying out now, less those taken (keys in the map's save, state.drops).
export const live = (odo, taken = []) => Array.from({ length: DROPS }, (_, k) => drop(k, generation(k, odo)))
  .filter(d => d && !taken.includes(d.key));

// Keys of drops gone by are no use: keep only the ones still lying out.
export const prune = (odo, taken = []) => taken.filter(key => { const [k, g] = key.split(':').map(Number); return generation(k, odo) === g; });
