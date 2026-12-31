// Bike shops with a stock of their own, and the sheds where the made-up makers make things (Finn, 2026-12-28: "just think they were kind of like real bike shops, like some were more specialty than others ...
// and stuff like the actual bike factories in the game"). Where each stands, what is solid of it, who keeps it. What a shop of each kind sells is in economy.js (KINDS, FLOOR); what a shed does is in making.js.
// No rendering: tradeMesh.js draws them, trading.js works them. docs/trade.md.
//
// `layTrade()` (main.js and check.mjs, after everything else, no dice) adds each to the end of world.WORKSHOPS, `late: true`, so the counter, the parts screen, the map and the save know it as they know any shop.
// Saves count workshops by position: the shops that are there for everybody come first, then those with a made-up maker's name, then those with
// `next`, in the order they came. Nothing is ever taken out or put in between: a new place has `next` and goes at the end of its island's list.
// Metres; u runs along the front, v out of it, a is the heading the front looks.
import * as world from './world.js';
import { MAP_ID, HURRY } from './maps.js';
import { BRANDS } from './makers.js';
import { PLACES as NEW, KEEPS } from './hurry/shops.js';

const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
const box = (u, v, w, d, h) => ({ u, v, w, d, h });
// What stands in each kind of building, in its own frame. way: half as wide as the way in. floor: [half width, half depth, middle v]. at: where you stand to be served; keeper; stand and parked: the two bikes; gap: how high the way in is.
export const LOOKS = {
  boat: { way: 2.5, W: 11, D: 6.6, floor: [4.9, 2.95, 0], at: [2.7, 1.5], keeper: [2.7, -0.85],
    solid: [box(0, -2.95, 10, 0.25, 3), box(-4.9, -0.4, 0.25, 5, 3), box(4.9, -0.4, 0.25, 5, 3), box(2.7, 0, 2.6, 0.6, 1), box(-1.6, 3.05, 0.2, 0.2, 3), box(1.1, 3.05, 0.2, 0.2, 3)] },
  boatshed: { way: 3.2, W: 9, D: 10, floor: [4.35, 4.9, 0], at: [2.5, 3.5], keeper: [2.5, 1.35],
    solid: [box(-4.4, 0, 0.25, 10, 4), box(4.4, 0, 0.25, 10, 4), box(-3.35, -4.95, 2.1, 0.25, 4), box(3.35, -4.95, 2.1, 0.25, 4), box(-3.9, 4.95, 1, 0.25, 4), box(3.9, 4.95, 1, 0.25, 4), box(2.5, 2.3, 2.4, 0.7, 1),
      box(-3.55, 2.3, 1, 2, 1.3), box(-3.55, -0.5, 1, 1.3, 1.9), box(-3.55, -3, 0.9, 1.2, 1.3), box(3.5, -2.2, 1, 4.2, 0.9)] },
  race: { way: 3.1, W: 10.6, D: 7.4, floor: [4.85, 3.3, 0], at: [3, 0.8], keeper: [3, -1.25],
    solid: [box(-5, 0, 0.3, 6.8, 4), box(5, 0, 0.3, 6.8, 4), box(0, -3.4, 10, 0.3, 4), box(-4.2, 3.4, 1.7, 0.3, 4), box(4.2, 3.4, 1.7, 0.3, 4), box(3, -0.4, 2, 0.6, 1), box(-0.9, 0.9, 1.5, 1.5, 0.9), box(-4.55, -0.7, 0.4, 2, 2.4)] },
  collector: { way: 1.4, W: 5.4, D: 6.4, floor: [2.4, 2.9, 0], at: [0.7, -0.4], keeper: [0.7, -2.2],
    solid: [box(-2.45, 0, 0.4, 6, 4), box(2.45, 0, 0.4, 6, 4), box(0, -3, 5, 0.25, 4), box(-2.05, 3, 0.9, 0.25, 4), box(2.05, 3, 0.9, 0.25, 4), box(0.7, -1.5, 2, 0.6, 1)] },
  ferrule: { way: 2.0, W: 6, D: 8.4, floor: [2.6, 3.8, 0], at: [1.2, -0.5], keeper: [1.2, -2.6],
    solid: [box(-2.6, 0, 0.6, 7.8, 5), box(2.7, 0, 0.3, 7.8, 5), box(0, -3.9, 5.4, 0.25, 5), box(-2.45, 3.9, 0.6, 0.25, 5), box(2.45, 3.9, 0.6, 0.25, 5), box(1.2, -1.7, 2, 0.6, 1)] },
  birchall: { way: 2.0, W: 9.4, D: 7.2, floor: [4.3, 3.3, 0], at: [2.8, 1.5], keeper: [2.8, -0.7],
    solid: [box(-4.4, 0, 0.3, 6.8, 3), box(4.4, 0, 0.3, 6.8, 3), box(0, -3.4, 8.8, 0.3, 3), box(-3.3, 3.4, 2.3, 0.3, 3), box(3.3, 3.4, 2.3, 0.3, 3), box(2.8, 0.3, 2.2, 0.6, 1), box(-3.15, -2.85, 2.2, 0.7, 0.9), box(-3.6, 0.9, 0.8, 1, 2.1), box(0.2, -2.7, 1.2, 1.2, 0.8)] },
  whetstone: { way: 2.4, W: 11.6, D: 8.2, floor: [5.5, 3.8, 0], at: [3.3, 2.5], keeper: [3.3, 0.45],
    solid: [box(-5.6, 0, 0.3, 7.8, 4), box(5.6, 0, 0.3, 7.8, 4), box(-3.4, -3.9, 4.4, 0.3, 4), box(3.4, -3.9, 4.4, 0.3, 4), box(-4.05, 3.9, 3.1, 0.3, 4), box(4.05, 3.9, 3.1, 0.3, 4), box(3.3, 1.3, 2.4, 0.6, 1), box(-5, -0.6, 0.8, 4.7, 1.4), box(4.2, -2.6, 1.5, 1.3, 2)] },
  apiary: { way: 1.7, W: 8, D: 7.4, floor: [3.2, 3.3, 0], at: [1.75, 1.4], keeper: [1.75, -0.65],
    solid: [...[0, 2, 3, 4, 5].flatMap(i => [1, 3, 5].map(j => { const a = i * Math.PI / 3, b = a + Math.PI / 3, t = j / 6; return box(3.9 * (Math.cos(a) * (1 - t) + Math.cos(b) * t), 3.9 * (Math.sin(a) * (1 - t) + Math.sin(b) * t), 0.9, 0.9, 3); })), box(1.75, 0.2, 2, 0.6, 1), box(-2.75, 0.2, 0.7, 2.2, 1)] },
  belfry: { way: 2.2, W: 6.2, D: 6.2, floor: [2.9, 2.9, 0], at: [1.4, 1.4], keeper: [1.4, -0.8],
    solid: [...[-1, 1].flatMap(a => [-1, 1].map(b => box(a * 2.5, b * 2.5, 0.3, 0.3, 3))), box(1.4, 0.2, 1.8, 0.6, 1), box(-1.9, -1.6, 0.9, 0.9, 0.8), box(-2.1, 0.1, 0.6, 1.6, 0.4)] },
  grumble: { way: 2.8, W: 10.8, D: 9.8, floor: [5.1, 4.7, 0], at: [2.9, 2.1], keeper: [2.9, -0.1],
    solid: [box(-5.05, 0, 0.5, 9.6, 3), box(5.05, 0, 0.5, 9.6, 3), box(-3.3, -4.55, 3.2, 0.3, 3), box(3.3, -4.55, 3.2, 0.3, 3), box(-4.1, 4.55, 2, 0.3, 3), box(4.1, 4.55, 2, 0.3, 3), box(2.9, 0.9, 2.4, 0.6, 1), box(-4.3, -2.4, 0.9, 3, 2), box(-2.5, 1.1, 1.5, 1.1, 1.8), box(3.6, -2.6, 0.9, 1.3, 1.2), box(0.6, -1.7, 0.5, 0.5, 1)] },
  wheels: { way: 2.2, W: 11.4, D: 8.2, floor: [5.3, 3.8, 0], at: [3.2, 0.35], keeper: [3.2, -2.0],
    solid: [box(-5.35, 0, 0.3, 7.8, 5), box(5.35, 0, 0.3, 7.8, 5), box(0, -3.85, 10.7, 0.3, 5), box(-3.8, 3.85, 3.2, 0.3, 5), box(3.8, 3.85, 3.2, 0.3, 5), box(-3.95, 3.3, 2.1, 0.7, 1), box(3.95, 3.3, 2.1, 0.7, 1), box(3.2, -0.9, 2.6, 0.6, 1)] },
  points: { way: 2.1, W: 11.8, D: 7.8, floor: [5.5, 3.6, 0], at: [3.4, 0.8], keeper: [3.4, -1.6],
    solid: [box(-5.55, 0, 0.3, 7.4, 4), box(5.55, 0, 0.3, 7.4, 4), box(0, -3.65, 11.1, 0.3, 4), box(-3.85, 3.65, 3.5, 0.3, 4), box(3.85, 3.65, 3.5, 0.3, 4), box(3.4, -0.4, 2.4, 0.6, 1), box(-1.7, 0.9, 1.3, 0.8, 1), ...[-5.3, -2.5, 2.5, 5.3].map(u => box(u, 5, 0.2, 0.2, 3))] },
  clicks: { way: 1.9, W: 10, D: 8.2, floor: [4.6, 3.8, 0], at: [2.7, 0.5], keeper: [2.7, -1.9],
    solid: [box(-4.65, 0, 0.3, 7.8, 5), box(4.65, 0, 0.3, 7.8, 5), box(0, -3.85, 9.3, 0.3, 5), box(-3.3, 3.85, 2.8, 0.3, 6), box(3.3, 3.85, 2.8, 0.3, 6), box(2.7, -0.7, 2.4, 0.6, 1), box(-1.2, 0.5, 1.7, 0.8, 1), box(-4.4, -0.55, 0.45, 6.2, 1.3), box(-2.55, 4.9, 0.2, 0.2, 1.1)] },
  tires: { way: 2.0, W: 10.6, D: 8.2, floor: [4.9, 3.8, 0], at: [3, 0.5], keeper: [3, -1.9],
    solid: [box(-4.95, 0, 0.3, 7.8, 5), box(4.95, 0, 0.3, 7.8, 5), box(0, -3.85, 9.9, 0.3, 5), box(-3.5, 3.85, 3, 0.3, 5), box(3.5, 3.85, 3, 0.3, 5), box(3, -0.7, 2.4, 0.6, 1), box(-1.4, 0.7, 1, 1, 0.5), box(-2.75, 4.65, 0.75, 0.75, 2), box(2.75, 4.65, 0.7, 0.7, 2)] },
  kitamori: { way: 3.4, W: 20, D: 11.8, floor: [9.8, 5.7, 0], at: [6.6, 3.5], keeper: [6.6, 1.45],
    solid: [box(-9.9, 0, 0.3, 11.6, 4), box(9.9, 0, 0.3, 11.6, 4), box(0, -5.8, 19.8, 0.3, 4), box(-6.75, 5.8, 6.3, 0.3, 4), box(6.75, 5.8, 6.3, 0.3, 4), box(6.6, 2.3, 3, 0.6, 1), ...[-7.4, -4.6].map(u => box(u, -0.2, 1.3, 1.2, 2.5)), ...[-6.6, -3.3, 0, 3.3, 6.6].map(u => box(u, -2.95, 1.7, 0.9, 1.4))] },
};
export const SPOTS = {
  wheelhouse: [
    { id: 'slowboat', look: 'boat', kind: 'touring', name: 'Slow Boat Cycles', x: -268, z: 50, a: Math.PI,
      keep: { name: 'Merrin', kit: kit({ top: 'wool-sweater', bottoms: 'dickies-khaki', head: 'beanie' }), look: look({ skin: 3, hair: 'curly', hairColor: 'grey', beard: 'full', height: 176 }) } },
    { id: 'dottie', story: 'Rae', look: 'boatshed', kind: 'maker', by: 'dottie', name: 'RAE Machine Works', x: -118, z: 70, a: -1.81,
      keep: { name: 'Dottie', kit: kit({ top: 'thermal', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 5, hair: 'bun', hairColor: 'grey', height: 163 }) } },
    { id: 'deadtrue', next: true, look: 'wheels', kind: 'wheels', name: 'Dead True', x: -389, z: 74, a: 1.81,
      keep: { name: 'Ottoline', kit: kit({ top: 'tee-mustard', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 4, hair: 'bun', hairColor: 'black', height: 171 }) } },
    { id: 'fivepoints', next: true, look: 'points', kind: 'points', name: 'Five Points', x: -353, z: 137, a: 2.32,
      keep: { name: 'Pascoe', kit: kit({ top: 'wool-sweater', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 1, hair: 'bald', hairColor: 'grey', beard: 'full', height: 188 }) } },
    { id: 'goodclicks', next: true, look: 'clicks', kind: 'clicks', name: 'Good Clicks', x: -344, z: -37, a: -2.29,
      keep: { name: 'Minna', kit: kit({ top: 'thermal', bottoms: 'dickies-khaki', shoes: 'samba' }), look: look({ skin: 2, hair: 'short', hairColor: 'grey', height: 160 }) } },
  ],
  strade: [
    { id: 'gains', look: 'race', kind: 'race', name: 'Marginal Gains', x: -56, z: -199, a: 2.02,
      keep: { name: 'Lucio', kit: kit({ top: 'tee-faded-black', bottoms: 'work-pants', shoes: 'samba' }), look: look({ skin: 2, hair: 'buzz', hairColor: 'black', height: 181 }) } },
  ],
  fourwinds: [
    { id: 'oldstock', look: 'collector', kind: 'collector', name: 'New Old Stock', x: 10, z: 73, a: -1.57,
      keep: { name: 'Tobiah', kit: kit({ top: 'wool-sweater', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 4, hair: 'short', hairColor: 'grey', beard: 'full', height: 169 }) } },
    { id: 'fatskinny', next: true, look: 'tires', kind: 'tires', name: 'Fat & Skinny', x: 13, z: -88, a: -1.57,
      keep: { name: 'Bram', kit: kit({ top: 'pocket-tee-navy', bottoms: 'work-pants', shoes: 'work-boots', head: 'beanie' }), look: look({ skin: 5, hair: 'short', hairColor: 'black', beard: 'moustache', height: 180 }) } },
    { id: 'redferrule', look: 'ferrule', kind: 'colours', by: 'redferrule', name: 'Red Ferrule', x: 828, z: 61, a: -0.27,
      keep: { name: 'Sumi', kit: kit({ top: 'ringer-red', bottoms: 'jeans-rolled', shoes: 'samba' }), look: look({ skin: 2, hair: 'long', hairColor: 'black', height: 164 }) } },
    { id: 'kitamori', story: 'Osamu', look: 'kitamori', kind: 'maker', by: 'kitamori', name: 'Kitamori Works', x: 852, z: 124, a: 2.26,
      keep: { name: 'Osamu', kit: kit({ top: 'depot-shirt', bottoms: 'work-pants', shoes: 'work-boots', head: 'mill-cap' }), look: look({ skin: 2, hair: 'short', hairColor: 'grey', height: 170 }) } },
    { id: 'littletemple', look: 'belfry', kind: 'maker', by: 'littletemple', name: 'Little Temple', x: 1173, z: 44, a: -0.13,
      keep: { name: 'Kiku', kit: kit({ top: 'thermal', bottoms: 'cords' }), look: look({ skin: 2, hair: 'bun', hairColor: 'grey', height: 158 }) } },
  ],
  highland: [
    { id: 'birchall', look: 'birchall', kind: 'maker', by: 'birchall', name: 'Birchall & Daughters', x: -388, z: 78, a: -1.98,
      keep: { name: 'Orla', kit: kit({ top: 'fair-isle', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 1, hair: 'ponytail', hairColor: 'ginger', height: 172 }) } },
  ],
  ridgegap: [
    { id: 'whetstone', look: 'whetstone', kind: 'maker', by: 'whetstone', name: 'Whetstone Industries', x: -37, z: -161, a: -3.01,
      keep: { name: 'Al', kit: kit({ top: 'pocket-tee-navy', bottoms: 'dickies-khaki', shoes: 'work-boots' }), look: look({ skin: 1, hair: 'bald', hairColor: 'grey', beard: 'moustache', height: 174 }) } },
  ],
  bridges: [
    { id: 'apiary', story: 'Bertil', look: 'apiary', kind: 'maker', by: 'apiary', name: 'Apiary', x: 119, z: -49, a: 3.11,
      keep: { name: 'Bertil', kit: kit({ top: 'tee-mustard', bottoms: 'work-pants', head: 'straw-hat' }), look: look({ skin: 1, hair: 'short', hairColor: 'blond', beard: 'full', height: 185 }) } },
  ],
  driftless: [
    { id: 'grumble', look: 'grumble', kind: 'maker', by: 'grumble', name: 'Grumble', x: 286, z: 173, a: 0,
      keep: { name: 'Magda', kit: kit({ top: 'flannel-red', bottoms: 'carhartt-shorts', shoes: 'work-boots', head: 'bandana' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'brown', height: 177 }) } },
  ],
};
const PLACES = [...SPOTS[MAP_ID] ?? [], ...(HURRY ? NEW[MAP_ID] ?? [] : []).map(P => ({ ...P, next: true }))];
export const place = (P, u, v) => [P.x + Math.cos(P.a) * u + Math.sin(P.a) * v, P.z - Math.sin(P.a) * u + Math.cos(P.a) * v];
const EVERYTHING = ['frame', 'tyres', 'bars', 'grips', 'drivetrain', 'brakes', 'saddle', 'pedals', 'cargo'];

export const TRADE = [];                                    // those that stand here: { ...place, y, shop: its number in WORKSHOPS }
export function layTrade(told = false, made = BRANDS, story = false) {      // made: with the made-up makers' own; story: Story mode, which has only the shed whose maker you meet there (year/makerjobs.js)
  if (told || TRADE.length) return TRADE;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false), floors = [];
  const first = PLACES.filter(p => !p.next);
  for (const P of story ? PLACES.filter(p => p.story).map(p => ({ ...p, keep: { ...p.keep, name: p.story } })) : [...first.filter(p => !p.by), ...first.filter(p => p.by && made), ...PLACES.filter(p => p.next)]) {
    const L = LOOKS[P.look], s = Math.sin(P.a), c = Math.cos(P.a), at = (u, v) => place(P, u, v);
    const [fw, fd] = L.floor, ys = [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => bare(...at(i * fw, j * fd)))), y = Math.max(...ys) + 0.08;
    world.asLaidOut(() => {
      for (const b of L.solid) { const [x, z] = at(b.u, b.v); world.addSolid(x, z, s, c, b.w / 2, b.d / 2, b.h + y - bare(x, z), y + b.h); }
      world.clearLanes([[...at(-L.W / 2 + 2, 0), ...at(L.W / 2 - 2, 0), L.D / 2 + 1], [...at(0, L.D / 2), ...at(0, L.D / 2 + 5), 3]]);
    });
    floors.push({ k: 'trade', x: P.x, z: P.z, s, c, hw: fw, hd: fd, y, stone: false });
    // A step too high to roll up has a ramp to it, as wide as the way in.
    const front = Math.min(...[-1, 0, 1].map(i => bare(...at(i * L.way, L.D / 2 + 0.6)))), rise = y - front, long = Math.max(1.2, rise * 5), mid = fd + long / 2, ramp = rise > 0.2 ? { hw: L.way, from: fd, long, rise } : null;
    if (ramp) floors.push({ k: 'trade', x: at(0, mid)[0], z: at(0, mid)[1], s, c, hw: L.way, hd: long / 2, y: y - rise / 2, fall: rise / long, stone: false });
    const [x, z] = at(...L.at);
    TRADE.push({ ...P, look: P.look, y, ramp, foot: Math.min(...ys), shop: world.WORKSHOPS.length, ...L });
    world.WORKSHOPS.push({ name: P.name, x, z, hidden: false, kind: P.kind, late: true, by: P.by, who: P.keep.name, sells: EVERYTHING, coffee: P.kind === 'touring', maps: P.kind === 'touring',
      door: at(L.at[0], L.D / 2), face: [s, c], keeper: at(...L.keeper), stand: at(-1.5, L.D / 2 + 1), parked: at(-3, L.D / 2 + 1) });
  }
  if (HURRY) for (const W of world.WORKSHOPS) if (KEEPS[W.name]) W.stock = KEEPS[W.name];   // and the shops that were there keep what No Hurry has them keep (hurry/shops.js)
  if (floors.length) world.setFloors(floors);
  world.feetAt(was);
  return TRADE;
}
