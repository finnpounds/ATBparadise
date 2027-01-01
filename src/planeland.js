// What is under a plane, and where the planes wait (docs/planes.md). No rendering: plane.js flies, planes.js runs it, check.mjs lands on all of it.
import { TOP_WAYS } from './toproadspots.js';
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { PLANES } from './planespots.js';
import { PADS, STRIP } from './plateaus.js';
import { sky } from './planesky.js';

const { HALF, height, surfaceAt, waterAt, woodsAt, blocked, WATERS } = world;
export const TREETOPS = 12, ROOFS = 7;                    // m the woods and anything built are taken to stand over the ground: a guess, not each tree's own
const out = { y: 0, kind: 'land' }, say = (y, kind) => { out.y = y; out.kind = kind; return out; };
// { y, kind, low } at (x, z) for something at height y (low: the ground itself, under trees and roofs): water, land it can roll on, or rough (plane.js). The same object each time: read it before asking again.
const cache = {};
export function over(x, z, y = Infinity) {
  if (Math.abs(x) >= HALF - 2 || Math.abs(z) >= HALF - 2) { const s = open(); return s != null ? { y: s, kind: 'water' } : { y: height(Math.max(-HALF + 3, Math.min(HALF - 3, x)), Math.max(-HALF + 3, Math.min(HALF - 3, z))), kind: 'rough' }; }
  const above = sky?.under(x, z, y);                     // below a town in the sky there is only the sea
  if (above != null) return { y: above, kind: 'water' };
  const i = waterAt(x, z), deck = height(x, z);
  if (i >= 0) {
    const w = WATERS[i];
    if (world.lakeBed(x, z) && world.bedAt(x, z) > w.y) return { y: world.bedAt(x, z), kind: 'land' };     // a lake with the water gone (Story mode's July)
    if (world.iced(i)) return { y: deck, kind: 'land' };
    if (deck > w.y + 0.2 && y > deck - 2) return { y: deck + 1, kind: 'rough' };   // a bridge or a dock; from lower down, what is under it
    if (w.tidal && deck > w.y - 0.25) return { y: deck, kind: 'land' };            // the tide is out of here
    return { y: w.y, kind: 'water' };
  }
  if (woodsAt(x, z) && !PADS.some(p => Math.hypot(p.x - x, p.z - z) < p.r)) return { y: deck + TREETOPS, kind: 'rough', low: deck };
  if (blocked(x, z)) return { y: deck + ROOFS, kind: 'rough', low: deck };
  return { y: deck, kind: Math.hypot(height(x + 2, z) - height(x - 2, z), height(x, z + 2) - height(x, z - 2)) > 2.6 ? 'rough' : 'land' };
}
let sea;
function open() { if (sea === undefined) { const n = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => waterAt(a * (HALF - 4), b * (HALF - 4))).find(i => i >= 0); sea = n ?? -1; } return sea >= 0 ? WATERS[sea].y : null; }

// Where they wait on this map: { n, x, z, heading, kind: 'sea' | 'land' }, drawn up on the bank or by a strip, nose to the water or down it (tools/planespots.mjs).
// On High Flange some wait up on the plateaus too (plateaus.js; Finn, 2026-12-29: "some of those aircraft on high flange too, with some cool plateau style"): two on flat tops a road goes to, nose to the open side (one on each of the four till he wanted fewer, 2027-01-01),
// the Tailwind at the head of the strip that ends at the edge, the Mudguard on the bank of Bidon Lake. The two stacks in the sea are left empty: they are there to be landed on.
const UP = !STRIP ? [] : [['whip', 0, 0], ['quill', 3, 0]].map(([kind, i, heading]) => ({ kind, n: 'plateau', x: PADS[i].x, z: PADS[i].z, heading }))
  .concat({ kind: 'land', n: 'the edge', x: STRIP.a[0], z: STRIP.a[1], heading: Math.atan2(STRIP.b[0] - STRIP.a[0], STRIP.b[1] - STRIP.a[1]) }, { kind: 'sea', n: 'Bidon Lake', x: -461, z: -821, heading: 1.863 });
export const MOORINGS = (PLANES[MAP_ID] ?? []).concat(UP);
// Dry ground to step off onto beside a plane at (x, z): { x, z }, or null this far from any.
export function ashore(x, z, reach = 14) {
  for (let r = 2.5; r <= reach; r += 1.5) for (let k = 0; k < 16; k++) {
    const px = x + Math.sin(k * Math.PI / 8) * r, pz = z + Math.cos(k * Math.PI / 8) * r;
    if (surfaceAt(px, pz) !== 'water' && !blocked(px, pz) && over(px, pz).kind !== 'water') return { x: px, z: pz };
  }
  return null;
}
// Runs a drone waits at the foot of (planes.js), to take you back up: { n, foot: [x, z], top: [x, z] }. A map says its own (DRONE_RUNS in world.js); High Flange's are the sprints down its roads.
export const RUNS = world.DRONE_RUNS ?? (MAP_ID === 'highflange' ? world.SEGMENTS.filter(s => height(...s.pts.slice(0, 2)) - height(...s.pts.slice(-2)) > 60).map(s => ({ n: s.name.replace(/ sprint$/i, ''), foot: s.pts.slice(-2), top: s.pts.slice(0, 2) })).concat(roads()) : []);
// and the skate roads that end over 100 m from a chair (Finn, 2026-12-29: "have good ways to get up and down on high flange"). With them every road and long trail there ends within 170 m of a way up.
function roads() {
  return [world.PATHS.find(p => p.name === 'Long Spoke Road'), ...['The Steerer', 'The Threads', 'Short Spoke', 'Bottom Bracket'].map(n => TOP_WAYS.highflange.find(w => w.n === n && !w.on))].filter(Boolean)
    .map(w => { const at = w.n ? 4 : 2, p = w.pts; return { n: w.n ?? w.name, foot: p.slice(p.length - at).slice(0, 2), top: p.slice(0, 2) }; });
}
// Somewhere clear and level enough for the drone to stand, as near (x, z) as there is, past `from` m of it: { x, z }, or null.
export function clearing(x, z, from = 5, reach = 40) {
  const fine = (px, pz) => { let lo = Infinity, hi = -Infinity; if (over(px, pz).kind !== 'land') return false; for (let k = 0; k < 12; k++) for (const r of [1.6, 3.2]) { const ox = px + Math.sin(k * Math.PI / 6) * r, oz = pz + Math.cos(k * Math.PI / 6) * r; if (over(ox, oz).kind !== 'land') return false; const h = height(ox, oz); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo < 2; };
  for (let r = from; r <= reach; r += 2) for (let k = 0; k < 20; k++) { const px = x + Math.sin(k * Math.PI / 10) * r, pz = z + Math.cos(k * Math.PI / 10) * r; if (fine(px, pz)) return { x: px, z: pz }; }
  return null;
}
