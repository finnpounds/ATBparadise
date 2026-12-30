// Slack Line, the fishing town on Old Chainstay (Finn, 2026-12-27: each hobby's town with "all sorts of assets that are specific to the hobby ... all with their own fun
// architecture styles and quirky npc's"; "working docks, boats and swimming"). It stands on stilts in Big Lake, its roofs are upturned boats, and its town square is a square hole.
// Here: where everything is, what is solid, what is stood on, what is tied up. No rendering, no dice. slacklineMesh.js draws it, slackfolk.js runs it.
//
// laySlack() is called by layMarinas() (marinas.js), after everything else on the land, so nothing placed before it moved.
//
// The town's own frame: u meters east of the middle of its causeway, v meters out from the shore (north). `at(u, v)` is the world's [x, z]. Decks are `y`, the lake `wy`.
import * as world from './world.js';
import { MAP_ID } from './maps.js';

const X = 440, Z = -626, E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, S = 0;       // the ways a front can face
export const at = (u, v) => [X + u, Z - v];
export const into = (x, z) => [x - X, Z - z];

// ---- What is stood on: [u0, u1, v0, v1] ----
export const RAMP = [-1.8, 1.8, -5, 1];
export const DECKS = {
  plank: [-1.8, 1.8, 0.95, 16.05],                                            // the Long Plank, from the bank to the square
  south: [-13, 13, 16, 23], north: [-13, 13, 31, 38], west: [-13, -4, 22.95, 31.05], east: [4, 13, 22.95, 31.05],      // the square, round its hole
  tackle: [-20, -12.95, 16.5, 23.5], creel: [-20, -12.95, 29.5, 36.5], post: [12.95, 19.05, 17.95, 24.05], knit: [12.95, 20, 29.5, 36.5],        // under the huts
  museum: [-11.2, -4.2, 37.95, 44.6], plumb: [4.2, 11.2, 37.95, 44.6],
  side: [12.95, 25, 15.6, 18], cast: [19, 25, 17.95, 25.65], eastPier: [12.95, 32.05, 25.6, 28], homes: [32, 46, 18, 36],                      // the casting deck, and the pier to the houses
  westPier: [-27.05, -12.95, 25.2, 27.6], smoke: [-38, -27, 19, 33.5],
  westFinger: [-31.1, -28.9, 33.45, 46], eastFinger: [38, 40.2, 35.95, 48],                       // boats each side of these
  pier: [-1.7, 1.7, 37.95, 70.05], swim: [-5, 5, 70, 78], board: [-0.3, 0.3, 77.95, 81],
};
export const HOLE = [-4, 4, 23, 31];

// ---- The huts. a: the way the front faces. w along the front, d deep. door: how wide the front is open. counter: there is one, and somebody behind it. ----
export const HUTS = [
  { id: 'tackle', sign: 'SLACK & SONS', under: 'tackle', u: -16.4, v: 20, a: E, w: 6, d: 6, door: 3.4, counter: true, wall: 0x9fcbb6, top: 0x2f6f6a, keel: 0xd8573a },
  { id: 'creel', sign: 'THE FULL CREEL', under: 'soup', u: -16.4, v: 33, a: E, w: 6, d: 6, door: 3.4, counter: true, wall: 0xf0a58a, top: 0xf3ead6, keel: 0x8f2f2a },
  { id: 'post', sign: 'POST & CAST', under: 'letters, parcels, pianos by appointment', u: 16, v: 21, a: W, w: 5.6, d: 5.4, door: 3.2, counter: true, wall: 0xf3dd9a, top: 0xc2452f, keel: 0xf3ead6, tower: true },
  { id: 'knit', sign: 'HOOK, LINE & SWEATER', under: 'knitwear', u: 16.4, v: 33, a: W, w: 6, d: 6, door: 3.4, counter: true, wall: 0xe9b7c0, top: 0x4a5f8a, keel: 0xf2c667 },
  { id: 'museum', sign: 'MUSEUM OF THE FISH', under: 'one room, one fish', u: -7.7, v: 41.2, a: S, w: 6.4, d: 6, door: 3.6, wall: 0xa9c4dc, top: 0x35506e, keel: 0xe9e2cf },
  { id: 'plumb', sign: 'PLUMB', under: 'private, but come in', u: 7.7, v: 41.2, a: S, w: 5.6, d: 5.6, door: 2.4, wall: 0xd9d6a4, top: 0x6f7f45, keel: 0xe3843c },
];
export const HOMES = [
  { u: 42.6, v: 21.2, a: W, w: 4, d: 5, wall: 0xb8432f, top: 0x2f3b45, keel: 0xf3ead6 }, { u: 42.6, v: 27, a: W, w: 4, d: 5, wall: 0xf3ead6, top: 0x3f7f76, keel: 0xd8573a }, { u: 42.6, v: 32.6, a: W, w: 4, d: 4.4, wall: 0x6f94b0, top: 0xf0c25c, keel: 0x35506e },
];
export const SMOKEHOUSE = { id: 'smokehouse', u: -34.4, v: 29.6, a: S, w: 4.6, d: 5, wall: 0x5d4a3c, top: 0x3a3230, keel: 0xb8432f };
export const EAVE = 2.55, KEEL = 1.75;                 // a hut's walls, and its boat on top

// ---- Where people are, by id: [u, v, the way they face], and where they go when the town gathers round the hole at dusk. ----
export const FOLK = {
  casper: { at: [-2.4, 22.35, N], sit: 0.46, rod: 2.6 }, tunde: { at: [1.9, 22.35, N], sit: 0.46, rod: 2.4 }, enid: { at: [-4.65, 27.6, E], sit: 0.46, rod: 2.7 }, edda: { at: [-1.2, 31.65, S], sit: 0.46, rod: 2.5 }, zelda: { at: [4.65, 26, W], sit: 0.46, rod: 1.9 },
  wilma: { at: [-18.6, 20, E], gather: [-7, 24.2, 1.2] }, solange: { at: [-18.6, 33, E], gather: [-6.4, 30.2, 1.7] }, vesna: { at: [17.9, 21, W], gather: [6.6, 23.9, -1.3] }, cosmo: { at: [18.6, 33, W], gather: [6.8, 30, -1.8] },
  dorrit: { at: [-5.6, 39.6, S + 0.5], gather: [-3.4, 32.6, 0.2] }, plumb: { at: [9.9, 37.1, S - 0.5], gather: [2.6, 32.6, -0.2] }, ferro: { at: [-31.2, 26.4, 1.9] }, lottie: { at: [3.6, 73, W + 0.4] },
};
export const SEATS = [      // to sit on: [u, v, the way it faces]
  [-9.6, 18, N], [9.6, 18, N], [-11.7, 27, E], [11.7, 27, W], [-9, 36.6, S], [3.8, 74.6, W], [35, 34.8, N], [-36.6, 21, S],
];
// ---- Things to know the places by, for a story (all [u, v] but where it says) ----
export const SPOTS = {
  square: [0, 19.5], view: [0, 17.2, N],               // the whole square across the hole, nothing in front
  front: [7.7, 36.3], door: [7.7, 38.4],               // level and clear, 3 m each way, before the leaning hut
  bollard: [2.75, 41.4],                               // the anchor on the leaning hut's far side; its hook on the hut is LEAN.hook
  fish: [-7.7, 41.6], cast: [24, 20.6, E], bait: [-7.6, 16.8], landlord: [5.4, 22.4], entrance: [0, -4],
};
export const LEAN = { most: 12 * Math.PI / 180, hook: [4.95, 41.4, 2.5] };      // how far the hut leans (away from the bollard); the hook: u, v, up from the deck, when it stands straight

// ---- The post: baskets out over the water. up: over the deck. ----
export const BASKETS = [
  { id: 'red', u: 39, v: 21.2, up: 1.5, who: 'the red house' }, { id: 'white', u: 39, v: 27, up: 2.5, who: 'the white house' }, { id: 'blue', u: 39, v: 32.6, up: 1.2, who: 'the blue house' },
  { id: 'boat', u: 32, v: 13.6, up: 0.2, who: 'the rowboat' }, { id: 'tower', u: 34.6, v: 31.6, up: 5.3, who: 'the water tower' },
];

// ---- What stands on the decks and is solid: [u, v, w (east to west), d, h, yaw] ----
const LOW = [
  [-2.4, 22.35, 1.1, 0.4, 0.44], [1.9, 22.35, 1.1, 0.4, 0.44], [-4.65, 27.6, 0.4, 1.1, 0.44], [-1.2, 31.65, 1.1, 0.4, 0.44], [4.65, 26, 0.4, 1.1, 0.44],      // the five's boxes
  [-7.6, 15.9 + 0.7, 1.0, 0.7, 1.9], [35, 31.6, 2.4, 2.4, 6.5], [4.6, 76.6, 0.5, 1.6, 1.5], [2.75, 41.4, 0.4, 0.4, 0.9], [-36.6, 24.4, 1.2, 3.4, 2.1], [22.4, 24.6, 1.6, 0.7, 0.9],
];
const RODS = [[-2.5, -3.2], [2.5, -3.2]];               // the two great rods at the way in, on the bank

export const SLACK = { on: false, x: X, z: Z, y: 0, wy: 0, at, into, spots: SPOTS, folk: FOLK, piers: [] };

export function laySlack({ MOORED, TRAPS, deck, pieceAt }) {
  if (MAP_ID !== 'bridges' || SLACK.on) return;
  const wy = pieceAt(...at(0, 27))?.y; if (wy === undefined) return;
  const y = wy + deck, floors = [], ground = v => world.height(...at(0, v), false);
  const floor = ([u0, u1, v0, v1], y0 = y, y1 = y) => { const [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2); floors.push({ k: 'dock', x, z, s: 0, c: -1, hw: (u1 - u0) / 2, hd: (v1 - v0) / 2, y: (y0 + y1) / 2, fall: (y0 - y1) / (v1 - v0), stone: false, marina: true }); };
  const foot = Math.max(ground(RAMP[2]) + 0.03, y);
  floor(RAMP, foot, y); for (const d of Object.values(DECKS)) floor(d);
  Object.assign(SLACK, { on: true, y, wy, foot });

  // (Each has the deck for its underside, so with the lake dry it stops nobody riding or walking under the town.)
  // Solid boxes in a hut's own frame: p to the side, q toward its front.
  const wall = (H, p, q, w, d, low, top) => { const s = Math.sin(H.a), c = Math.cos(H.a), [x, z] = at(H.u, H.v); world.addSolid(x + s * q + c * p, z + c * q - s * p, s, c, w / 2, d / 2, low, top === undefined ? y + EAVE + KEEL : y + top, y); };
  for (const H of HUTS) {
    const T = 0.16, side = (H.w - H.door) / 2;
    wall(H, 0, -H.d / 2, H.w, T); for (const k of [-1, 1]) { wall(H, k * H.w / 2, 0, T, H.d); wall(H, k * (H.w / 2 - side / 2), H.d / 2, side, T); }
    if (H.counter) wall(H, 0, -H.d / 2 + 1.75, 3.2, 0.6, 1.0, 1.0);
    wall(H, H.w / 2 - 1, H.d / 2 - 1.5, 0.95, 0.95, 0.5, 0.45);                // the curb round the fishing hole in its floor
  }
  for (const H of [...HOMES, SMOKEHOUSE]) wall(H, 0, 0, H.w, H.d);
  for (const [u, v, w, d, h] of LOW) { const [x, z] = at(u, v); world.addSolid(x, z, 0, 1, w / 2, d / 2, h, y + h, y); }
  for (const [u, v, a] of SEATS) { const [x, z] = at(u, v); world.addSolid(x, z, Math.sin(a), Math.cos(a), 0.9, 0.21, 0.55, y + 0.9, y); }
  for (const [u, v] of RODS) { const [x, z] = at(u, v); world.addSolid(x, z, 0, 1, 0.22, 0.22); }

  // What is tied up. Each pier is to its boats what a marina is (marinas.js): a frame with its heading out.
  const pier = (n, u, v0, v1) => { const [x, z] = at(u, v0), P = { n, x, z, h: Math.PI, wy, y, foot: 0, first: 0, stay: 0, long: v1 - v0, at: (p, q) => [x - p, z - q], tide: wy, start: [x, z], end: at(u, v1), piece: pieceAt(...at(u, v1 + 3)), town: true }; SLACK.piers.push(P); return P; };
  const tie = (P, kind, half, beam, side, v, more) => { const [x, z] = P.at(side * (half + beam / 2 + 0.22), v); MOORED.push({ kind, x, z, heading: Math.PI, y: wy, marina: P, id: `slack-${MOORED.length}`, tied: true, ...more }); };
  const main = pier('Slack Line', 0, 38, 70), west = pier('the smokehouse pier', -30, 33.5, 46), east = pier('the houses’ pier', 39.1, 36, 48);
  tie(main, 'lobster', 1.7, 3.4, 1, 18.5, { name: 'Long Story', color: 0xf2efe6, trim: 0xc2452f }); tie(main, 'lobster', 1.7, 3.4, -1, 18.5, { name: 'Fresh Fran', color: 0xe6eee8, trim: 0x2f6f6a });
  tie(west, 'airboat', 1.1, 2.2, 1, 7.5, { name: 'the airboat', color: 0xd8573a }); tie(west, 'skiff', 1.1, 1.7, -1, 7, { name: 'the skiff', color: 0x9fcbb6 });
  tie(east, 'jetski', 1.1, 1.1, 1, 8, { name: 'the jet ski', color: 0xf0c25c }); tie(east, 'skiff', 1.1, 1.7, -1, 7, { name: 'the skiff', color: 0xe9b7c0 });
  for (const [u, v] of [[34, 78], [-34, 84], [62, 118], [-70, 112], [10, 128], [96, 74]]) { const [x, z] = at(u, v); if (world.alwaysWet(x, z) && pieceAt(x, z)?.body === main.piece?.body) TRAPS.push({ x, z, marina: main, id: TRAPS.length }); }
  world.setFloors(floors);
}
export { RODS };
