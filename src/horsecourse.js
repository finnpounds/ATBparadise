// The places only a horse gets up (Finn, 2026-12-26: "there should be horse fields near these like platforming objectives. And you should be able to use them to like get up
// to some like crazy thing ... like you might have to use one to access something to get a lift going"). Out in the world beside the fields the horses graze in
// (herds.js), not a mode of their own: decks to jump to, walls to run along, and a golden horseshoe at the top of each. Three kinds:
//   hoist: the old timber hoist. Its lever is up on top; thrown once, the lift runs for good, and takes you and your bike up to a long ramp down that was no use before.
//   tower: a square barn tower you go round and up, a wall run to each side, to the bell on its roof.
//   stacks: pillars of stone, higher and farther apart as they go.
// horseplaces.js says where they stand (tools/horsespots.mjs finds the ground). The decks are floors like any other (floors.js), so bikes, people and horses stand on them;
// the walls are solids. Laid last of all, so nothing else moves. check.mjs rides a horse up every one. No rendering: horsecourseMesh.js draws them.
import { PLACES } from './horseplaces.js';
import { MAP_ID } from './maps.js';

// In a place's own metres: u across, v along the way you come at it, y over the ground it stands on. decks: [u, v, across, along, top, more]. walls: [u, v, across, along, top].
// line: how it is ridden, for check.mjs: deck by deck, { flip } a second jump needed, { wall } the wall run on the way. down: from where to where a bike rolls down again.
const T = 6, C = T + 2.6, corner = [[C, -C], [C, C], [-C, C], [-C, -C]];
export const KINDS = {
  hoist: {
    name: 'The Old Hoist', boxes: [[-13.5, 5, -9, 45.5], [-12.5, -5.5, -46, -9]], start: [0, -6],
    decks: [[0, 14, 5.5, 5.5, 2.5], [0, 23, 5.5, 5.5, 4.5], [0, 42.5, 6.5, 6, 4.8], [-9.6, 42.5, 5.5, 6, 8.4], [-9, 22, 7, 7, 9.3],
      [-9, 1.2, 3.6, 34.6, 5.3, { fall: -8 / 34.6 }], [-9, -18.1, 3.6, 4, 1.5, { fall: 0.4 / 4 }]],
    walls: [[3.0, 33.5, 0.4, 13, 9.5], [-12.4, 32.5, 0.4, 13, 13]],
    lift: { u: -8.2, v: 27.6, w: 3.8, d: 4, high: 9.3 }, extra: [[-10.25, 25.75, 0.24, 0.24, 13], [-6.15, 25.75, 0.24, 0.24, 13], [-10.25, 29.5, 0.24, 0.24, 13], [-6.15, 29.5, 0.24, 0.24, 13]], lever: [-6.3, 19.6], top: [-9, 22], goal: 4, down: [[-9, 20.5], [-9, -24]],
    line: [{}, {}, { wall: 0 }, { flip: true }, { wall: 1 }],
  },
  tower: {
    name: 'The Bell Tower', boxes: [[-C - 3, C + 3, -C - 3, C + 3], [C - 4, C + 4, -C - 16, -C - 3]], start: [C, -C - 13],
    decks: [...[2.5, 4.9, 7.3, 9.7, 12.1, 14.5].map((y, i) => [...corner[i % 4], 5.2, 5.2, y]), [0, 0, 2 * T + 0.6, 2 * T + 0.6, 16.8, { roof: true }]],
    walls: [[0, -T, 2 * T, 0.4, 16.7], [0, T, 2 * T, 0.4, 16.7], [-T, 0, 0.4, 2 * T, 16.7], [T, 0, 0.4, 2 * T, 16.7]], solid: [[0, 0, 2 * T + 0.4, 2 * T + 0.4, 16.7]], extra: [[-2.4, 0, 0.3, 0.3, 21], [2.4, 0, 0.3, 0.3, 21]], bell: [0, 0], top: [0, 0], goal: 6,
    line: [{}, { wall: 3 }, { wall: 1 }, { wall: 2 }, { wall: 0 }, { wall: 3 }, { early: 3 }],
  },
  stacks: {
    name: 'The Stacks', boxes: [[-9, 15, 6, 63], [-4, 4, -9, 6]], start: [0, -6],
    decks: [[0, 13, 0, 0, 2.4, { r: 2.9 }], [4, 21.5, 0, 0, 4.6, { r: 2.7 }], [-2, 30, 0, 0, 8.3, { r: 2.7 }], [-2, 51, 0, 0, 7.8, { r: 2.9 }], [6, 58, 0, 0, 11.4, { r: 2.7 }], [10, 48, 0, 0, 14, { r: 3.4 }]],
    walls: [[-4.6, 42, 0.5, 15, 13.5]], top: [10, 48], goal: 5,
    line: [{}, {}, { flip: true }, { wall: 0 }, { flip: true }, { flip: true }],
  },
};
// A place's piece in the world: at(u, v) is [x, z].
export function frameOf(p) { const s = Math.sin(p.a), c = Math.cos(p.a), m = p.mirror ? -1 : 1; return { s, c, m, at: (u, v) => [p.x + s * v + c * u * m, p.z + c * v - s * u * m], back: (x, z) => { const dx = x - p.x, dz = z - p.z; return [(dx * c - dz * s) * m, dx * s + dz * c]; } }; }

export const COURSES = [];                                    // { id, kind, K, name, x, z, a, y, F, decks: [floor], walls: [{ x, z, ... }], lift: floor | null, lever: [x, z] | null, top: [x, y, z] }
export function layHorsePlaces(world, places = PLACES[MAP_ID]) {      // places: only for the tool that looks for them
  if (COURSES.length || !places) return COURSES;
  const floors = [], under = (x, z) => world.height(x, z, false), was = world.feetAt(null);
  for (const p of places) {
    const K = KINDS[p.kind], F = frameOf(p), y = under(...F.at(...K.decks[0]));
    const o = { ...p, id: `${MAP_ID}:${p.kind}${Math.round(p.x)}`, K, F, y, name: p.n ?? K.name };
    const within = (x, z, r) => { const [u, v] = F.back(x, z); return K.boxes.some(([u0, u1, v0, v1]) => u > u0 - r && u < u1 + r && v > v0 - r && v < v1 + r); };
    world.clearTrees((x, z) => within(x, z, 2));
    for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const q of list) if (!within(q[0], q[1], 0)) list[n++] = q; list.length = n; }
    const floor = (u, v, w, d, top, more = {}) => { const [x, z] = F.at(u, v), f = { k: 'horse', x, z, s: F.s, c: F.c, hw: w / 2, hd: d / 2, y: y + top, fall: 0, stone: p.kind === 'stacks', ...more }; floors.push(f); return f; };
    o.decks = K.decks.map(d => floor(...d));
    o.lift = K.lift ? floor(K.lift.u, K.lift.v, K.lift.w, K.lift.d, 0) : null;
    if (o.lift) { o.low = Math.max(...[[0, 0], [-1.9, -2], [1.9, -2], [-1.9, 2], [1.9, 2]].map(([a, b]) => under(...F.at(K.lift.u + a, K.lift.v + b)))) + 0.08; o.high = y + K.lift.high; o.lift.y = o.low; }
    const solid = (u, v, w, d, top) => { const [x, z] = F.at(u, v); world.ownSolids(null, x, z, p.a, [{ x: 0, z: 0, w, d, top: y + top }]); };
    o.walls = K.walls.map(([u, v, w, d, top]) => { const [x, z] = F.at(u, v); return { u, v, x, z, w, d, top: y + top, foot: under(x, z) }; });
    for (const w of [...K.solid ?? K.walls, ...K.extra ?? []]) solid(...w);
    // What holds the decks up: a pillar whole, a post at each corner of the others.
    for (const [u, v, w, d, top, more = {}] of K.decks) {
      if (more.r) solid(u, v, more.r * 1.3, more.r * 1.3, top - 0.6);
      else if (!more.fall && !more.roof) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) solid(u + a * (w / 2 - 0.2), v + b * (d / 2 - 0.2), 0.3, 0.3, top - 0.6);
    }
    o.lever = K.lever ? F.at(...K.lever) : null;
    const t = F.at(...K.top); o.top = [t[0], o.decks[K.goal].y, t[1]];
    COURSES.push(o);
  }
  world.setFloors(floors); world.feetAt(was);
  return COURSES;
}
export const courseAt = (x, y, z, r = 5) => COURSES.find(c => Math.hypot(c.top[0] - x, c.top[2] - z) < r && Math.abs(c.top[1] - y) < 1.2) ?? null;

// The hoist's platform: down until somebody is on it, up with them after a moment, and down again once they are off and out of the way.
export function stepLift(c, on, dt, clear = true) {
  const f = c.lift, L = c.run ??= { t: 0, v: 0 }, up = f.y > (c.low + c.high) / 2;
  L.t = on !== L.on ? 0 : L.t + dt; L.on = on;
  if (on && L.t > 1.1 && L.goal !== 'up' && f.y <= c.low + 0.01) L.goal = 'up';
  if (!on && clear && L.t > 3 && f.y > c.low + 0.01 && (up || L.goal !== 'up')) L.goal = 'down';
  const to = L.goal === 'up' ? c.high : c.low, gap = to - f.y, want = Math.sign(gap) * Math.min(2.4, Math.sqrt(2 * 1.2 * Math.abs(gap)) + 0.02);
  L.v += Math.max(-1.5 * dt, Math.min(1.5 * dt, want - L.v));
  if (Math.abs(gap) < 0.012) { f.y = to; L.v = 0; } else f.y += Math.sign(gap) * Math.min(Math.abs(gap), Math.abs(L.v) * dt + 0.0005);
  return L.v;
}
export const onLift = (c, x, z, y) => { const f = c.lift, dx = x - f.x, dz = z - f.z; return Math.abs(dx * f.c - dz * f.s) < f.hw && Math.abs(dx * f.s + dz * f.c) < f.hd && Math.abs(y - f.y) < 0.8; };
