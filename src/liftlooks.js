// The lifts made their own way (Finn, 2026-12-27, of Loch Ring: "not enough lifts, not enough like ways to get up things in general"): what a lift with
// a `look` (world.js NEW_LIFTS) wears in place of the plain one's shapes. They ride as the plain kinds do (lifts.js), so everything that hangs keeps the
// plain one's floor, seat, hook and rack. Shapes are lists for lifts.js `boxes`: a box [w, h, d, colour, x, y, z, turn], or { geo, colour }.
//   cask:    a gondola, the cabins whisky casks stood on end, the stations whitewashed with a still house's pagoda on the roof.
//   creel:   a chairlift, the chairs lobster creels with a buoy on, the posts painted like a boat.
//   tractor: a T-bar run off the wheel of an old grey tractor, with the dog in the seat.
//   rail:    a hill railway: two cars on two tracks, one up as the other comes down, stepped to sit level on the slope.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { cableY } from './liftlines.js';

// A thing turned on a lathe: [radius, height] from the bottom up.
const turned = (profile, colour, sides = 10) => ({ geo: new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), sides), colour });
const lump = (geo, colour, x, y, z) => ({ geo: geo.translate(x, y, z), colour });
const OAK = 0x9a6a3a, OAK2 = 0x7d5229, HOOP = 0x3b3f44, ROPE = 0x2f6fb0, BUOY = 0xf07a24, RED = 0xa8322a, CREAM = 0xefe6cf, IRON = 0x4a4038, GREY = 0x8d9499;

// ---- The casks ----
const hoop = (r, y) => turned([[r, y - 0.05], [r + 0.02, y - 0.05], [r + 0.02, y + 0.05], [r, y + 0.05]], HOOP);
const arm = [0.08, 1.6, 0.08, 0x444444, 0, -0.8, 0];
const rack = [[0.08, 0.08, 1.4, 0x9aa0a6, 1.02, -1.75, 0], [0.08, 0.25, 0.08, 0xe8c547, 1.02, -1.85, 0.55]];
const lid = [turned([[0, -1.52], [0.94, -1.52], [0.94, -1.62], [0, -1.62]].reverse(), OAK2), [0.3, 0.08, 0.3, HOOP, 0, -1.5, 0]];
const CASK = [arm, ...rack, ...lid, turned([[0, -3.75], [0.8, -3.75], [0.95, -3.2], [1.0, -2.68], [0.95, -2.15], [0.82, -1.6]], OAK), hoop(0.85, -3.58), hoop(0.98, -3), hoop(0.98, -2.36), hoop(0.87, -1.8)];
// The one you ride in has the staves out all round at the height of your eyes.
const OPEN_CASK = [arm, ...rack, ...lid, turned([[0, -3.72], [0.8, -3.75], [0.95, -3.2], [1.0, -2.75], [0.93, -2.75], [0.88, -3.2], [0.74, -3.68], [0, -3.68]], OAK), hoop(0.85, -3.58), hoop(0.98, -3), hoop(0.98, -2.78),
  ...[0, 1, 2, 3].map(i => i * Math.PI / 2 + Math.PI / 4).map(a => [0.2, 1.2, 0.06, OAK2, Math.sin(a) * 0.93, -2.16, Math.cos(a) * 0.93, a])];

// ---- The creels ----
// The seat is the creel's slatted floor and the back its bowed frame, netted; the hook behind it is every chair's.
const CREEL = [[0.06, 2, 0.06, 0x444444, 0, -1, 0], ...[-0.22, -0.07, 0.08, 0.23].map(z => [1.4, 0.06, 0.1, OAK, 0, -1.97, z]), [1.4, 0.05, 0.05, OAK2, 0, -2.04, 0.2], [1.4, 0.05, 0.05, OAK2, 0, -2.04, -0.2],
  ...[-0.68, 0, 0.68].flatMap(x => [[0.05, 0.62, 0.05, OAK2, x, -1.68, -0.27], [0.05, 0.05, 0.2, OAK2, x, -1.38, -0.18]]),
  ...[-1.85, -1.72, -1.59, -1.46].map(y => [1.36, 0.02, 0.02, ROPE, 0, y, -0.27]), ...[-0.51, -0.34, -0.17, 0.17, 0.34, 0.51].map(x => [0.02, 0.56, 0.02, ROPE, x, -1.66, -0.27]),
  [1.4, 0.04, 0.04, ROPE, 0, -1.55, 0.35], [0.04, 0.4, 0.04, ROPE, -0.68, -1.75, 0.35], [0.04, 0.4, 0.04, ROPE, 0.68, -1.75, 0.35],
  [0.02, 0.35, 0.02, 0xf4f1e6, -0.75, -2.1, -0.2], lump(new THREE.IcosahedronGeometry(0.17, 0), BUOY, -0.75, -2.36, -0.2),
  [0.32, 0.05, 0.05, 0x9aa0a6, 0.16, -0.62, 0], [0.05, 0.05, 0.84, 0x9aa0a6, 0.32, -0.62, -0.42], [0.05, 0.2, 0.05, 0xe8c547, 0.32, -0.7, -0.82]];

// ---- The T-bars: a fence rail on a length of baler twine ----
const RAILS = [[0.05, 1.3, 0.05, 0x444444, 0, -0.65, 0], [0.24, 0.24, 0.24, RED, 0, -1.4, 0], [0.04, 0.7, 0.04, 0xe07a30, 0, -1.9, 0], [0.95, 0.09, 0.09, OAK, 0, -2.25, 0]];

// ---- The hill railway ----
export const RAIL_TOP = 3.82;               // the rails' own height, under the line a cabin's rope would take
const F = -3.68;
const CAR = [[1.7, 0.1, 3, OAK2, 0, F - 0.05, 0], [1.5, 0.1, 2.6, IRON, 0, F - 0.13, 0],                                 // the floor, and what the wheels are on
  ...[-0.86, 0.86].flatMap(x => [[0.06, 0.8, 3, RED, x, F + 0.42, 0], [0.09, 0.08, 3.04, CREAM, x, F + 0.84, 0], ...[-1.45, -0.5, 0.5, 1.45].map(z => [0.08, 1.35, 0.08, CREAM, x, F + 1.5, z])]),
  ...[-1.48, 1.48].flatMap(z => [[1.7, 0.95, 0.06, RED, 0, F + 0.48, z], [1.74, 0.08, 0.09, CREAM, 0, F + 0.95, z]]),
  [2.05, 0.09, 3.5, CREAM, 0, F + 2.2, 0], [1.6, 0.1, 3.2, RED, 0, F + 2.29, 0],
  [0.24, 0.24, 0.12, 0xfff2c4, 0, F + 0.7, 1.54], [0.24, 0.24, 0.12, 0xfff2c4, 0, F + 0.7, -1.54],
  [0.08, 0.08, 1.4, 0x9aa0a6, 1.02, -1.75, 0], [0.08, 0.25, 0.08, 0xe8c547, 1.02, -1.85, 0.55]];

export const LOOKS = {
  cask: { hung: CASK, ridden: OPEN_CASK, paint: { wall: 0xf2efe6, band: 0x23272b, roof: 0x3a4148, under: 0xf2efe6 }, pagoda: true },
  creel: { hung: CREEL, ridden: CREEL, paint: { deck: 0x9a8a6a, post: ROPE, roof: 0x9a3b2c, hut: 0xf2efe6 }, buoys: true },
  tractor: { hung: RAILS },
  rail: { hung: CAR, ridden: CAR, paint: { wall: 0xb5553c, band: CREAM, roof: 0x4b5a4a, under: CREAM } },
};

// What a station of this look has besides the plain one's parts: put(w, h, d, colour, u, v, up), as lifts.js `station` has it, and `out` for the rest.
export function dressStation(l, s, put, out, tall) {
  const look = LOOKS[l.look];
  if (look?.pagoda) for (const [w, h, up] of [[3, 0.5, 1.5], [2.3, 0.9, 2.1], [3, 0.16, 2.6], [2.1, 0.3, 2.8], [1.2, 0.3, 3.1], [0.3, 0.6, 3.5]]) put(w, h, w, h > 0.8 ? 0xf2efe6 : 0x2f353b, 0, 0, tall + up);
  if (look?.buoys) for (const [u, v, c] of [[-3.6, 3.35, BUOY], [3.6, 3.35, 0xe8c547], [-3.6, -3.35, 0xf4f1e6], [3.6, -3.35, BUOY]]) {
    put(0.03, 0.5, 0.03, 0xf4f1e6, u, v, tall + 0.6);
    out.push(lump(new THREE.IcosahedronGeometry(0.22, 0), c, s.x + l.ux * u + l.uz * v, s.y + tall + 0.25, s.z + l.uz * u - l.ux * v));
  }
}

// The Tractor Tow's motor, up on blocks behind the post, its back wheel turning the rope's; the solid box round it is `TRACTOR` in world.js.
export function tractor(l, s, put, out, tall) {
  const [u0, v0] = world.TRACTOR.at, wheel = (r, w, u, v) => {
    const g = new THREE.CylinderGeometry(r, r, w, 14).rotateX(Math.PI / 2), hub = new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.03, 10).rotateX(Math.PI / 2);
    for (const [geo, colour] of [[g, 0x23262a], [hub, 0xb8bdc0]]) out.push({ geo: geo.rotateY(l.heading - Math.PI / 2).translate(s.x + l.ux * (u0 + u) + l.uz * (v0 + v), s.y + r + 0.12, s.z + l.uz * (u0 + u) - l.ux * (v0 + v)), colour });
  };
  const at = (w, h, d, c, u, v, up) => put(w, h, d, c, u0 + u, v0 + v, up);     // w across, d along, as `put` has them
  at(0.62, 0.62, 1.5, GREY, -0.75, 0, 1.15); at(0.5, 0.5, 0.06, 0x3a3f44, -1.52, 0, 1.15);   // the bonnet, and the grille at its nose
  at(0.45, 0.4, 1.4, 0x6f767b, 0.55, 0, 0.85);                                  // the gearbox
  for (const v of [-0.62, 0.62]) { wheel(0.68, 0.3, 0.95, v); wheel(0.36, 0.16, -1.2, v); at(0.3, 0.06, 1, GREY, 0.95, v, 1.5); at(0.03, 0.03, 0.03, GREY, 0, v, 1); }
  at(0.07, 0.8, 0.07, 0x3a3f44, -0.9, 0.12, 1.85); at(0.4, 0.04, 0.4, 0x3a3f44, 0.25, 0, 1.62); at(0.05, 0.4, 0.05, 0x3a3f44, 0.12, 0, 1.45);   // the exhaust and the steering wheel
  at(0.45, 0.06, 0.4, GREY, 0.85, 0, 1.3);                                      // the seat, and the dog in it, who has done this before
  at(0.24, 0.42, 0.22, 0x1f2226, 0.85, 0, 1.55); at(0.16, 0.34, 0.06, 0xf4f1e6, 0.72, 0, 1.53);
  at(0.2, 0.2, 0.24, 0x1f2226, 0.76, 0, 1.86); at(0.09, 0.1, 0.16, 0xf4f1e6, 0.6, 0, 1.82); for (const v of [-0.08, 0.08]) at(0.05, 0.1, 0.05, 0x1f2226, 0.82, v, 2);
  const m = 2.4 + u0 + 0.95, top = tall + 0.1;                                  // the belt from its back wheel up to the drive post
  for (const o of [-0.1, 0.1]) { const g = new THREE.BoxGeometry(0.05, Math.hypot(m, top - 0.8), 0.1).rotateZ(0), a = Math.atan2(-m, top - 0.8), y = (top + 0.8) / 2, u = (u0 + 0.95 - 2.4) / 2 + o;
    out.push({ geo: g.rotateZ(-a).rotateY(l.heading - Math.PI / 2).translate(s.x + l.ux * u + l.uz * v0 * 0.5, s.y + y, s.z + l.uz * u - l.ux * v0 * 0.5), colour: 0x2b2620 }); }
}

// The railway's two tracks: rails and sleepers along the line, on trestles (liftlines.js `bents`) where the ground is well under them and on the ground elsewhere.
export function track(l) {
  const out = [], half = world.lookOf(l).across, m0 = l.towers[0].t * l.len - 5, m1 = l.towers.at(-1).t * l.len + 5;
  const spot = (m, v) => [l.from[0] + l.ux * m + l.uz * v, cableY(l, Math.max(0, Math.min(1, m / l.len))) - RAIL_TOP, l.from[1] + l.uz * m - l.ux * v];
  const beam = (m, n, v, w, h, colour, drop) => {                                // a bar along the track from m to n, `drop` under the rails' top
    const a = spot(m, v), b = spot(n, v), rise = b[1] - a[1], d = Math.hypot(n - m, rise);
    out.push({ geo: new THREE.BoxGeometry(w, h, d + 0.02).rotateX(-Math.atan2(rise, n - m)).rotateY(l.heading).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - drop, (a[2] + b[2]) / 2), colour });
  };
  const n = Math.round((m1 - m0) / 5), step = (m1 - m0) / n;
  for (let i = 0; i < n; i++) for (const side of [-half, half]) {
    const a = m0 + i * step;
    for (const v of [-0.5, 0.5]) { beam(a, a + step, side + v, 0.07, 0.1, 0x9aa0a6, 0.05); beam(a, a + step, side + v, 0.16, 0.18, IRON, 0.25); }
    for (const u of [0.25, 0.5, 0.75, 1]) beam(a + u * step - 0.1, a + u * step + 0.1, side, 1.5, 0.08, OAK2, 0.13);
  }
  for (const { m, v, foot } of l.bents ?? []) {
    const [x, y, z] = spot(m, v), tall = y - 0.3 - foot;
    const at = (w, h, d, o, up) => out.push([w, h, d, IRON, x + l.uz * o, up, z - l.ux * o, l.heading]);
    for (const o of [-0.55, 0.55]) at(0.14, tall + 0.4, 0.14, o, foot + tall / 2 - 0.2);
    at(1.4, 0.14, 0.16, 0, y - 0.38); if (tall > 1.8) at(1.2, 0.1, 0.1, 0, foot + tall * 0.45);
  }
  return out;
}
// Where the two cars are: `u` (0 to 1) of the way through a trip up and back, waiting a little at each end. The first keeps to the up side, the second to the other.
// While you ride one, at `yours`, the other is where the rope has it.
export function carsAt(l, wound, yours) {
  if (yours) return yours.way > 0 ? [yours.m, l.rope.run - yours.m] : [l.rope.run - yours.m, yours.m];
  const run = l.rope.run, T = 2 * run + 2 * WAIT, u = wound % T, m = u < run ? u : u < run + WAIT ? run : u < 2 * run + WAIT ? 2 * run + WAIT - u : 0;
  return [m, run - m];
}
const WAIT = 25;                            // metres' worth of rope, about ten seconds
// A car stands level across but steps up the slope, as a hill railway's does: its uprights stay upright and its floor follows the rails.
const SHEAR = new THREE.Matrix4();
export const step = (l, p, matrix) => {
  const r = l.rope, m = p.m, k = p.way * (r.high(m + 1.2) - r.high(m - 1.2)) / 2.4;
  return matrix.multiply(SHEAR.set(1, 0, 0, 0, 0, 1, k, 0, 0, 0, 1, 0, 0, 0, 0, 1));
};
