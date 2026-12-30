// Calling the helicopter on the phone (Finn, 2026-12-24: "Once you unlock the helicopter in any kind of mission, you should be able to call
// it on your cell phone and have it come to you ... if you get somewhat stuck in a part of the map you don't want to go to ... you could fly
// out, and then you could send it away"): whether it will come, where it comes from, where near you it can set down, and the flight in and
// away. No rendering: flying.js draws and runs it, main.js's `phone` has the buttons, check.mjs calls it from all over every map.
import * as world from './world.js';
import { story } from './loot.js';
import { grounded } from './helifix.js';
import { SECOND } from './maps.js';
import { HELI, createHeli, stepHeli, flyHome } from './flight.js';

const { HALF, HELIPAD, height, blocked, surfaceAt } = world;
// far: called from farther than this it is already in the air this far out (out of sight), so nobody waits minutes on the big island.
// edge: how near the map's edge it comes in, leaves and lands, clear of where stepHeli turns it back. room: how far from you it sets down at least.
export const CALL = { far: 850, edge: 68, room: 11, reach: 170, near: 45, moved: 45 };

// ---- What you have earned of it (Finn, 2026-12-29: "you really gotta like help someone out with some like silly quest to find something to get the helicopter unlocked, but then ... later you get
// like the helicopter person's phone number and you can always call the helicopter to you"; docs/earning.md). `state.pilot`, the rider's own: { hat: steps of the hunt done, met, fly, call, done: { job: best }, on }.
// Only flying it yourself and calling it wait on that: the big map takes you to any island from the start. ruled: Explore; and a told story only once it has asked for it (`openPilot`).
export const ruled = s => SECOND ? !!s.pilot?.on : !story(s);
export const flies = s => !!(s.pilot?.fly || s.heliCall), calls = s => !!(s.pilot?.call || s.heliCall);
// A save from before there was anything to earn keeps the helicopter, called or not. `old`: this rider has been about before (main.js asks once, as the map loads).
export function settle(s, old) { if (s.pilot || SECOND) return; s.pilot = old || s.heliCall || s.glides?.heli ? { hat: 0, fly: 1, call: 1, done: {} } : { hat: 0, done: {} }; }
// The one call for a told story: from now on Bunty is by the pads. free: with nothing to earn first, as in Story mode, where the helicopter was yours to fly before Bunty came (main.js, 2026-12-30).
export function openPilot(s, free = false) { Object.assign(s.pilot ??= { hat: 0, done: {} }, { on: 1 }, free && { fly: 1, call: 1 }); }

// In a story game the one flying helicopter is enough: once any island's is yours to fly, it comes on every island (`state.heliCall`, the rider's save, goes
// with you). An island whose own is still grounded keeps its rule (helifix.js): that one is mended first.
export function unlock(s) { if (HELIPAD && !grounded(s) && (!ruled(s) || calls(s))) s.heliCall = 1; }
// A story game from before the call: one already flying on another island (its own save, asked of `saves`, a list of them) counts.
export function flownElsewhere(s, saves) { if (story(s) && !s.heliCall && saves().some(m => m?.glides?.fixed || m?.glides?.heli)) s.heliCall = 1; }
export const callable = s => ruled(s) ? !grounded(s) && calls(s) : HELIPAD ? !grounded(s) : !story(s) || !!s.heliCall;

// How uneven the ground is under it, and the way it tips: { rise: most between any two points under the skids (m), pitch, roll (radians) }.
export function lie(x, z, heading = 0, r = 1.6) {
  const s = Math.sin(heading), c = Math.cos(heading), at = (u, v) => height(x + s * v + c * u, z + c * v - s * u);   // u to its left, v ahead
  const f = at(0, r), b = at(0, -r), l = at(1, 0), q = at(-1, 0), y = height(x, z), all = [y, f, b, l, q, at(1, r), at(-1, r), at(1, -r), at(-1, -r)];
  return { rise: Math.max(...all) - Math.min(...all), pitch: Math.atan2(f - b, 2 * r), roll: Math.atan2(l - q, 2) };
}

// Can it stand here: dry, not on a bridge or a porch, nothing within `room` of the middle, the ground no more uneven than `rise`.
function clear(x, z, room, rise, trees) {
  if (Math.max(Math.abs(x), Math.abs(z)) > HALF - CALL.edge || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < room)) return false;
  for (const r of [0, room * 0.5, room * 0.9]) for (let k = 0; k < (r ? 10 : 1); k++) {
    const px = x + Math.cos(k * 0.6283) * r, pz = z + Math.sin(k * 0.6283) * r;
    if (blocked(px, pz)) return false;
    if (r < 3 && (surfaceAt(px, pz) === 'water' || Math.abs(height(px, pz) - height(px, pz, false)) > 0.05)) return false;
  }
  return lie(x, z).rise <= rise;
}
// How awkward the way there is on foot: water to cross, or a step too steep to walk up or down.
function awkward(x, z, tx, tz) {
  const d = Math.hypot(tx - x, tz - z), n = Math.ceil(d / 1.5);
  let bad = 0, was = height(x, z);
  for (let i = 1; i <= n; i++) {
    const px = x + (tx - x) * i / n, pz = z + (tz - z) * i / n, y = height(px, pz);
    if (surfaceAt(px, pz) === 'water') bad += 2;
    if (Math.abs(y - was) > 1.5 * d / n) bad += 1;
    was = y;
  }
  return bad;
}
// Three goes at it, each less fussy: room for the rotor on near enough level ground; a gap in the trees on a slope; anywhere its skids will go.
const FUSS = [[5.6, 0.7], [3.4, 1.4], [2.4, 2.4]];
// Where it sets down for somebody at (x, z): { x, y, z, heading }, its bike carrier towards them, or null. avoid: [x, z] of what it mustn't land on.
export function landing(x, z, avoid = []) {
  const trees = world.TREES.filter(t => Math.abs(t[0] - x) < CALL.reach + 8 && Math.abs(t[1] - z) < CALL.reach + 8);
  for (const [room, rise] of FUSS) {
    let best = null, score = Infinity;
    for (let r = CALL.room; r < Math.min(CALL.reach, score); r += 4) for (let k = 0, n = Math.max(12, Math.round(r * 0.9)); k < n; k++) {
      const a = (k + (r % 3) / 3) / n * Math.PI * 2, tx = x + Math.sin(a) * r, tz = z + Math.cos(a) * r;
      if (avoid.some(p => Math.hypot(p[0] - tx, p[1] - tz) < 6) || !clear(tx, tz, room, rise, trees)) continue;
      const much = r + 25 * lie(tx, tz).rise + 6 * awkward(x, z, tx, tz);
      if (much < score) { score = much; best = { x: tx, y: height(tx, tz), z: tz, heading: Math.atan2(z - tz, tx - x) }; }
    }
    if (best) return best;
  }
  return null;
}

// Off this island, for one with no pad: the point out by the edge it comes in from or leaves by, the nearest that is out of sight of (x, z).
export function edgeFrom(x, z) {
  const lim = HALF - CALL.edge - 4;
  let best = null, score = Infinity;
  for (let k = 0; k < 24; k++) {
    const s = Math.sin(k * Math.PI / 12), c = Math.cos(k * Math.PI / 12);
    const d = Math.max(0, Math.min(s ? (Math.sign(s) * lim - x) / s : Infinity, c ? (Math.sign(c) * lim - z) / c : Infinity));
    const much = d < 480 ? 5000 - d : d;
    if (much < score) { score = much; const e = Math.min(d, CALL.far); best = { x: x + s * e, z: z + c * e }; }
  }
  return { ...best, y: height(best.x, best.z) + 70, heading: 0 };
}
// In the air at (x, z), going, nose towards (tx, tz).
function aloft(x, z, tx, tz) {
  const h = createHeli(x, z, height(x, z) + 60, Math.atan2(tx - x, tz - z));
  h.v = HELI.fast * 0.8; h.onGround = false;
  return h;
}
// The helicopter setting off for `spot`: from where it stands (on its pad, or where you left it) if that is near enough, else from the sky.
export function setOff(from, spot) {
  if (!from) { const e = edgeFrom(spot.x, spot.z); return aloft(e.x, e.z, spot.x, spot.z); }
  const d = Math.hypot(from.x - spot.x, from.z - spot.z);
  if (d <= CALL.far) return createHeli(from.x, from.z, from.y, from.heading);
  const k = CALL.far / d;
  return aloft(spot.x + (from.x - spot.x) * k, spot.z + (from.z - spot.z) * k, spot.x, spot.z);
}
// A step of the way in. people: [x, z] of whoever it mustn't come down on: it waits over them, holding off the ground, till they step back.
export const HOLD = 7;                                   // how high it waits, m
export function flyIn(h, dt, spot, people = []) {
  const over = Math.hypot(h.x - spot.x, h.z - spot.z) < 6 && h.y - spot.y > HOLD - 2 && people.some(p => Math.hypot(p[0] - spot.x, p[1] - spot.z) < 5.5);
  h.waits = over && h.y - spot.y < HOLD + 2;
  if (h.waits) {
    const k = Math.min(1, dt * 1.2);
    h.x += (spot.x - h.x) * k; h.z += (spot.z - h.z) * k;
    stepHeli(h, dt, { up: (HOLD - (h.y - spot.y)) / 4 }, height, HALF);
    return false;
  }
  return flyHome(h, dt, spot, height, HALF);
}
// How long it will be, s: the same flight, flown ahead in bigger steps.
export function eta(h, spot) {
  const g = { ...h };
  let t = 0;
  while (!flyIn(g, 1 / 15, spot) && t < 200) t += 1 / 15;
  return Math.round(t);
}
// A step of the way off an island with no pad: true once it is out of sight.
export function flyOff(h, dt, exit, x, z) {
  flyHome(h, dt, { ...exit, y: height(exit.x, exit.z) + 70 }, height, HALF);
  return Math.hypot(h.x - x, h.z - z) > 620 || Math.hypot(h.x - exit.x, h.z - exit.z) < 60;
}

// ---- The outline it stands in (Finn, 2026-12-30: "this sort of zone for where you should press a button to get in the helicopter should be a little larger ... Should be when you're around it, and it should have
// some degree of collision"): boxes on the ground, [middle across, middle along, half as wide, half as long], nose along +z as heliMesh.js draws it: the cabin on its skids, the bike's carrier, the tail. One outline for where
// the button works and for what stops you, whichever helicopter it is: a pad's own, one parked, a far station's. REACH: how far off the outline the button works (a guess).
export const HULL = [[0, 0.45, 1.02, 1.8], [-1.25, 0.05, 0.3, 1.4], [0, -3.1, 0.3, 1.8]], REACH = 3.5, TALL = 2.4;
export function offHull(h, x, z) {
  const s = Math.sin(h.heading), c = Math.cos(h.heading), dx = x - h.x, dz = z - h.z, u = dx * c - dz * s, v = dx * s + dz * c;
  return Math.min(...HULL.map(([a, b, w, l]) => Math.hypot(Math.max(0, Math.abs(u - a) - w), Math.max(0, Math.abs(v - b) - l))));
}
export const byHull = (h, x, z) => offHull(h, x, z) < REACH;
// Solid while it stands: stand(list) makes the ones in the list the only ones that stop anybody. Each { x, y, z, heading }, the same object for as long as it stands there.
export function createStood() {
  const up = new Map();
  return list => {
    for (const [h, boxes] of up) if (!list.includes(h)) { for (const [x, z] of boxes) world.dropSolid(x, z); up.delete(h); }
    for (const h of list) if (!up.has(h)) {
      const s = Math.sin(h.heading), c = Math.cos(h.heading);
      up.set(h, HULL.map(([a, b, w, l]) => { const x = h.x + a * c + b * s, z = h.z - a * s + b * c; world.addSolid(x, z, s, c, w, l, TALL, h.y + TALL); return [x, z]; }));
    }
  };
}
