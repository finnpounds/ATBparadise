// Where the quiet things are and what they do, no drawing: the fairy ring (drawn by fairyring.js) and the apple tree nobody planted (appletree.js).
import * as world from './world.js';
import { MAP_ID } from './maps.js';

// ---- The fairy ring ----
const RINGS = { homespoke: { x: -546, z: -281, r: 2.3 } };
export const RING = RINGS[MAP_ID] ?? null;
const N = 19, INSIDE = 0.75, FADE = 3.5, BACK = 1.2;   // toadstools; how much of the ring counts as its middle; seconds the sound takes to go, and to come back
const uneven = i => Math.sin(i * 12.9898) * 43758.5453 % 1;
export const toadstools = R => Array.from({ length: N }, (_, i) => { const a = (i + 0.3 * uneven(i)) / N * Math.PI * 2, r = R.r + 0.12 * uneven(i + 40); return [R.x + Math.sin(a) * r, R.z + Math.cos(a) * r, 0.95 + 0.4 * Math.abs(uneven(i + 80))]; });
export const within = (x, z) => !!RING && Math.hypot(x - RING.x, z - RING.z) < RING.r * INSIDE;
// How loud things are (1 to 0) a moment later.
export const hushed = (now, inside, dt) => Math.max(0, Math.min(1, now + (inside ? -dt / FADE : dt / BACK)));
// Its ground: nothing else grows on it. After all else is laid (main.js, check.mjs).
let laid = false;
export function layRing() {
  if (!RING || laid) return;
  laid = true;
  const on = p => Math.hypot(p[0] - RING.x, p[1] - RING.z) < RING.r + 0.7;
  world.clearTrees((x, z) => on([x, z]));
  for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const p of list) if (!on(p)) list[n++] = p; list.length = n; }
}

// ---- The apple tree ----
export const GROWN = 40000;                            // metres ridden from core to sapling (a guess: an evening or two)
const open = (x, z) => world.surfaceAt(x, z) === 'grass' && !world.blocked(x, z);
// The nearest ground to (x, z) a tree can stand on: grass all round it, off the trail, clear of the other trees. Or null.
export function rootAt(x, z) {
  for (let r = 0; r <= 22; r += 1.5) for (let k = 0, n = r ? Math.ceil(r * 3) : 1; k < n; k++) {
    const a = k / n * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (!open(px, pz) || [0, 1, 2, 3, 4, 5].some(i => !open(px + 2.4 * Math.sin(i * 1.047), pz + 2.4 * Math.cos(i * 1.047)))) continue;
    if (!world.TREES.some(t => Math.abs(t[0] - px) < 2.6 && Math.hypot(t[0] - px, t[1] - pz) < 2.6)) return { x: +px.toFixed(1), z: +pz.toFixed(1) };
  }
  return null;
}
// Explore's own: the first core on a map is kept, state.core = [x, z, how far ridden]; grown once you have ridden GROWN more.
export function plant(state, spot) { if (!spot || spot.bare || state.core) return false; state.core = [spot.x, spot.z, Math.round(state.odo ?? 0)]; return true; }
export const grown = state => (state.core && (state.odo ?? 0) - state.core[2] >= GROWN ? { x: state.core[0], z: state.core[1] } : null);
