// The kendama spots on the story's islands, put where people are by hand (Finn, 2026-12-28: "there are so many hobbies and that could add real richness to the game"). The search in venues.js took the
// nearest dry bank to town for its bench, so it stood on the end of a bridge, or in the woods with no trail to it. What a spot is here: level ground to stand in a ring on, somewhere to sit and watch,
// people going by, something to look at, and light at night. That list is Claude's guess, not Finn's yet. No drawing here: damaMesh.js draws it.
// x, z: the middle of the ring. look: the way you face standing at the back of it (radians, 0 = +z). Drawn 'town': the place is there already (Big Cup), nothing is built.
import { MAP_ID } from './maps.js';

export const DAMA = { spot: null, old: null, more: [] };                   // more: the kendama island has one at every end of the stick too
const SPOTS = {
  tutorial: { title: 'The Harbour Round', x: -90, z: 295, look: 4.5, floor: 'brick', band: 0xd9603f },
  wheelhouse: { title: 'The Depot Round', x: -337, z: -220, look: 3.4, floor: 'slate', band: 0x3f7fb0 },
  bridges: { title: 'The Porch Round', x: 385, z: -609, look: 2.6, floor: 'boards', band: 0x4f8f8a },
  fourwinds: { title: 'The Tea House Round', x: 740, z: -361, look: 3.1, floor: 'boards', band: 0xb5382e },
  homespoke: { title: 'The Co-op Round', x: -107, z: 66, look: 0, floor: 'brick', band: 0xe88a2e },
  highflange: { title: 'Big Cup', town: true },
  earthturn: { title: 'Big Cup', town: true, also: [
    { title: 'The Base Cup Round', x: 17, z: -207, look: 3.45, floor: 'boards', band: 0x2f6f8f },
    { title: 'The Lighthouse Round', x: -6, z: -354, look: 3.5, floor: 'slate', band: 0xc8553d },
    { title: 'The Small Cup Round', x: -279, z: 6, look: -1.57, floor: 'boards', band: 0xe8a04a },
    { title: 'The Bird Round', x: 363, z: -9, look: 1.57, floor: 'brick', band: 0x5d8f5a },
    { title: 'The Spike Round', x: 8, z: 260, look: 3.14, floor: 'slate', band: 0xe3b23c },
    { title: 'The Whirlwind Round', x: -219, z: 204, look: -0.9, floor: 'brick', band: 0x7a4fa3 },
  ] },
};
export const ROUNDS = SPOTS[MAP_ID]?.also ?? [];                            // laid after the boxes, which keep off them (boxspots.js)
export const RING = 2, FLOOR = 3.5;                                         // m: from the middle to who stands in it (circling.js R); and the floor's own radius
const SEATS = [-1.15, 1.15, Math.PI - 0.62, Math.PI + 0.62], SEAT = 4.35;   // the benches, round from the way you look, outside the floor: open ahead to the view, and behind to walk in
export const roundOf = (x, z, r, t) => [x + Math.sin(t) * r, z + Math.cos(t) * r];

// Where the riders who come to play stand in the ring: across from you first, so they are who you see. You have the back of it.
export const ringSpot = k => roundOf(DAMA.spot.x, DAMA.spot.z, RING, DAMA.spot.look + [0.5, -0.8, 1.7, -1.9][k]);

// Called once, after everything that is laid (main.js, check.mjs); no dice. town: Big Cup's stage, where the island has it. told: a told story keeps the bench its scenes were walked on.
export function layDama(world, venues, town = null, told = false) {
  const S = SPOTS[MAP_ID], K = venues.KENDAMA;
  if (!S || !K || told || DAMA.spot || (S.town && !town)) return DAMA;
  for (const q of S.also ?? []) DAMA.more.push(build(world, q));
  DAMA.old = { x: K.x, z: K.z, facing: K.facing };                          // the bench that was there stays, a bench: a box may be by it
  if (S.town) { Object.assign(K, { x: town.x + Math.sin(town.look) * -RING, z: town.z + Math.cos(town.look) * -RING, facing: town.look }); DAMA.spot = { ...S, x: town.x, z: town.z, look: town.look, y: world.height(town.x, town.z), seats: [] }; return DAMA; }
  DAMA.spot = build(world, S); const { x, z, look } = S;
  [K.x, K.z] = roundOf(x, z, -RING, look); K.facing = look;                  // you stand at the back of the ring, and look over it at the view
  return DAMA;
}
export const standAt = S => ({ x: S.x - Math.sin(S.look) * RING, z: S.z - Math.cos(S.look) * RING, facing: S.look });
function build(world, S) {
  const { x, z, look } = S, was = world.feetAt(null), bare = (a, b) => world.height(a, b, false), under = [bare(x, z)];
  world.clearLanes([[x, z, x, z, SEAT + 1.2]]);
  for (let k = 0; k < 16; k++) for (const r of [1.8, FLOOR]) under.push(bare(...roundOf(x, z, r, k * Math.PI / 8)));
  const y = Math.max(...under) + 0.05, foot = Math.min(...under);
  const seats = SEATS.map(t => { const [a, b] = roundOf(x, z, SEAT, look + t), s = { x: a, z: b, a: look + t + Math.PI, y: bare(a, b) }; world.addSolid(a, b, Math.sin(s.a), Math.cos(s.a), 0.92, 0.22, 0.5); return s; });
  const [rx, rz] = roundOf(x, z, SEAT + 0.1, look + 1.83), rail = { x: rx, z: rz, a: look + 1.83 + Math.PI, y: bare(rx, rz) };
  world.addSolid(rx, rz, Math.sin(rail.a), Math.cos(rail.a), 1.15, 0.1);
  world.setFloors([{ k: 'tee', x, z, r: FLOOR, y, fall: 0 }]); world.feetAt(was);
  return { ...S, y, foot, seats, rail };
}
