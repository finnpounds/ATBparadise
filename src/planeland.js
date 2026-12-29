// What is under a plane, and where the planes wait (docs/planes.md). No rendering: plane.js flies, planes.js runs it, check.mjs lands on all of it.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { PLANES } from './planespots.js';
import { sky } from './planesky.js';

const { HALF, height, surfaceAt, waterAt, woodsAt, blocked, WATERS } = world;
export const TREETOPS = 8, ROOFS = 7;                    // m the woods and anything built are taken to stand over the ground: a guess, not each tree's own
const out = { y: 0, kind: 'land' }, say = (y, kind) => { out.y = y; out.kind = kind; return out; };
// { y, kind } at (x, z) for something at height y: water, land it can roll on, or rough (plane.js). The same object each time: read it before asking again.
const cache = {};
export function over(x, z, y = Infinity) {
  if (Math.abs(x) >= HALF - 2 || Math.abs(z) >= HALF - 2) { const s = open(); return s != null ? { y: s, kind: 'water' } : { y: height(Math.max(-HALF + 3, Math.min(HALF - 3, x)), Math.max(-HALF + 3, Math.min(HALF - 3, z))), kind: 'rough' }; }
  const above = sky?.under(x, z, y);                     // below a town in the sky there is only the sea
  if (above != null) return { y: above, kind: 'water' };
  const i = waterAt(x, z), deck = height(x, z);
  if (i >= 0) {
    const w = WATERS[i];
    if (world.iced(i)) return { y: deck, kind: 'land' };
    if (deck > w.y + 0.2 && y > deck - 2) return { y: deck + 1, kind: 'rough' };   // a bridge or a dock; from lower down, what is under it
    if (w.tidal && deck > w.y - 0.25) return { y: deck, kind: 'land' };            // the tide is out of here
    return { y: w.y, kind: 'water' };
  }
  if (woodsAt(x, z)) return { y: deck + TREETOPS, kind: 'rough' };
  if (blocked(x, z)) return { y: deck + ROOFS, kind: 'rough' };
  return { y: deck, kind: Math.hypot(height(x + 2, z) - height(x - 2, z), height(x, z + 2) - height(x, z - 2)) > 2.6 ? 'rough' : 'land' };
}
let sea;
function open() { if (sea === undefined) { const n = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => waterAt(a * (HALF - 4), b * (HALF - 4))).find(i => i >= 0); sea = n ?? -1; } return sea >= 0 ? WATERS[sea].y : null; }

// Where they wait on this map: { n, x, z, heading, kind: 'sea' | 'land' }, drawn up on the bank or by a strip, nose to the water or down it (tools/planespots.mjs).
export const MOORINGS = PLANES[MAP_ID] ?? [];
// Dry ground to step off onto beside a plane at (x, z): { x, z }, or null this far from any.
export function ashore(x, z, reach = 14) {
  for (let r = 2.5; r <= reach; r += 1.5) for (let k = 0; k < 16; k++) {
    const px = x + Math.sin(k * Math.PI / 8) * r, pz = z + Math.cos(k * Math.PI / 8) * r;
    if (surfaceAt(px, pz) !== 'water' && !blocked(px, pz) && over(px, pz).kind !== 'water') return { x: px, z: pz };
  }
  return null;
}
