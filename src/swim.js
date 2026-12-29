// Swimming holes and swimming, with no drawing (Finn, 2026-12-21: "swimming holes", with a rope swing). activities.js swims and
// swings, swimMesh.js draws the holes, check.mjs swings off every one.
//
// A hole is a bank with a leaning tree and a rope over deep water: up to four a map, on its ponds, lakes, quarries, rivers and
// bays. They are looked for in the finished world with no dice, after everything else, so nothing placed moved; what a tree or
// a building stands on is never picked.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { BODIES } from './fishing.js';
import { launches } from './boats.js';
import { COURSES, RANGE, WILD_RANGES, KENDAMA, TABLES } from './venues.js';
import { CAMPSITES } from './camp.js';

const G = 9.8;
export const HOLES = 4, APART = 260;          // at most this many a map, this far apart (m)
export const HANDS = 2.02;                    // how high over your feet your hands hold the rope, m
const HIPS = 0.95, PUSH = 1.6;                // the middle you turn over about; m/s of a running push off the bank
export const FLOAT = 1.25;                    // how far under the surface your feet hang when you swim, m
export const HOLE_PAY = 2, ALL_PAY = 10;      // caps: the first swing at each hole, and at every one on the map

const wet = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice'; };
let made = null;
// Where a map's holes have always been, when the search alone would now pick others as good: opening the trails (world.openTrails)
// changed the banks a little, and on Fells Island many spots tie.
const KEPT = { bridges: [[-377.15, -248.45]], fellsisland: [[110.31, 76.27], [228.16, -187.97], [202.44, 404.19]], ridgegap: [[-640.6, 442.6], [37.31, -8.95], [-114.46, 413.43], [-385.84, 384.59]] };
// The holes: { name, body, wy (the water), x, z (where you stand), y (the plank stand's top), ground, yaw (out over the water), trunk: [x, z], anchor: [x, y, z],
// L (the rope), th0 (how far back it is drawn, rad) }.
export function holes() {
  if (made) return made;
  const out = [];
  const near = (list, x, z, r) => list.some(p => p && Math.hypot(p[0] - x, p[1] - z) < r);
  const busy = [...launches().flatMap(l => [[l.x, l.z], [l.canoe[0], l.canoe[1]]]), ...CAMPSITES.map(c => [c.x, c.z]), ...TABLES.map(t => [t.x, t.z]), KENDAMA && [KENDAMA.x, KENDAMA.z],
    ...COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), ...[RANGE, ...WILD_RANGES].filter(Boolean).map(r => r.mat), ...(world.SIGHTS ?? []).map(s => [s.x, s.z]),
    ...world.STASHES.filter(s => MAP_ID !== 'bridges' || !near(KEPT.bridges, s.x, s.z, 14)).map(s => [s.x, s.z]),      // (Mirror Lake's beach is the story's: a stash that fell beside it moves nothing)
     ...(world.BRIDGES ?? []).flatMap(b => [b.a, b.b]), ...(world.FERRIES ?? []).flatMap(f => [f.from, f.to]), ...(world.FAR ?? []).map(f => [f.x, f.z])];
  const kinds = { quarry: 1.5, pond: 1.2, lake: 1.2, river: 1 };
  const spots = [], kept = KEPT[MAP_ID] ?? [];
  for (const easy of [false, true]) if (!spots.length) for (const body of BODIES) {   // where no bank is quite right (Strade Bianche), a higher or a farther one will do
    if (!kinds[body.kind] || body.area < 1200 || world.WATERS[body.pieces[0].i].tidal) continue;   // not where the tide goes out from under you
    const step = Math.max(6, Math.sqrt(body.area) / 12);
    for (const piece of body.pieces) {
      const p = piece.p;
      let carry = 0;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length, ex = p[j] - p[i], ez = p[j + 1] - p[i + 1], len = Math.hypot(ex, ez);
        for (carry += len; carry >= step; carry -= step) {
          const k = Math.min(1, Math.max(0, 1 - (carry - step) / len)), mx = p[i] + ex * k, mz = p[i + 1] + ez * k;
          for (const s of [1, -1]) {
            const args = [mx, mz, s * -ez / len, s * ex / len, piece.y, busy, near], old = kept.length && tryHole(...args, true), was = old && near(kept, old.x, old.z, 0.5);
            const h = was ? old : tryHole(...args, easy);
            if (h) spots.push({ ...h, body, wy: piece.y, score: kinds[body.kind] * h.score + (was ? 1 : 0) });
          }
        }
      }
    }
  }
  spots.sort((a, b) => b.score - a.score);
  // One on each body first, then more on the big ones.
  for (const again of [false, true]) for (const s of spots) {
    if (out.length >= HOLES) break;
    if (out.some(o => Math.hypot(o.x - s.x, o.z - s.z) < APART || (!again && o.body === s.body))) continue;
    out.push(s);
  }
  const names = new Map();
  for (const h of out) {
    const where = world.trailAt(h.x, h.z, 60), base = h.body.name || where || 'The', n = (names.get(base) ?? 0) + 1;
    names.set(base, n);
    h.name = `${base.replace(/^the /i, 'The ')} ${n > 1 ? `rope swing ${n}` : 'rope swing'}`;
  }
  return made = out;
}
// The stand and the rope, for the ground there and the water's level.
const REACH = 4.2;
export function standAndRope(ground, wy) {
  const deck = Math.max(ground + 0.25, wy + 1.75), hand = deck + HANDS, top = hand + 4.4;
  return { y: deck, top, L: Math.hypot(REACH, top - hand), th0: Math.atan2(REACH, top - hand) };
}
// Is there room for one where the water's edge is by (mx, mz), the water off toward (dx, dz)?
function tryHole(mx, mz, dx, dz, wy, busy, near, easy) {
  if (Math.max(Math.abs(mx), Math.abs(mz)) > world.HALF - 30 || near(busy, mx, mz, 14)) return null;
  if (!wet(mx + dx * 7, mz + dz * 7) || wet(mx - dx * 2.5, mz - dz * 2.5)) return null;
  let e = 2;                                       // the true edge along this line, from the land out
  for (e = -2.5; e < 3 && !wet(mx + dx * e, mz + dz * e); e += 0.25);
  if (e >= 3) return null;
  const at = d => [mx + dx * (e + d), mz + dz * (e + d)], side = (d, s) => { const [x, z] = at(d); return [x - dz * s, z + dx * s]; };
  // Deep, open water where you come down: 12 m out and 4 m either side.
  for (let d = 1; d <= 13; d += 2) for (const s of d < 4 ? [0] : [-4, 0, 4]) if (!wet(...side(d, s))) return null;
  const [x, z] = at(-1.1), y = world.height(x, z);
  if (wet(x, z) || world.blocked(x, z) || y - wy < 0.15 || y - wy > (easy ? 3.6 : 2.4)) return null;
  const surface = world.surfaceAt(x, z);
  if (surface === 'road' || surface === 'gravel') return null;
  const [d, p] = world.nearestPath(x, z), gap = d - (p.laid ?? p.half);   // (from its edge before it was opened out, so the holes stay put)
  if (gap < 4.5 || gap > (easy ? 120 : 60)) return null;
  // The tree stands a little back and to one side, on dry ground no path runs over, with nothing else there.
  let trunk = null;
  for (const s of [1.7, -1.7]) {
    const t = side(-2.2, s), h = world.height(...t);
    if (!trunk && !wet(...t) && !world.blocked(...t) && Math.abs(h - y) < (easy ? 1.6 : 0.9)) { const [td, tp] = world.nearestPath(...t); if (td - (tp.laid ?? tp.half) > 3) trunk = t; }
  }
  if (!trunk) return null;
  for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(world.height(x + ox * 1.2, z + oz * 1.2) - y) > (easy ? 2 : 1.4)) return null;
  // A foot of the way to it: from the path side you can walk up.
  const back = at(-5);
  if (wet(...back) || Math.abs(world.height(...back) - y) > (easy ? 3.2 : 2)) return null;
  if (world.BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 10 && Math.abs(b.z - z) < b.d / 2 + 10)) return null;
  // The limb's end: 4.2 m out from where you stand. You swing off a plank stand by the trunk (deck), high enough over the water
  // that your feet only skim it at the bottom of the swing: on a high bank the stand is just a step.
  const [ax, az] = at(-1.1 + REACH), hung = standAndRope(y, wy);
  return { x, z, ground: y, yaw: Math.atan2(dx, dz), trunk, anchor: [ax, hung.top, az], ...hung, score: 1 / (1 + Math.max(0, gap - 12) / 25) };
}
// The hole whose rope is in reach of (x, z), or null.
export const holeAt = (x, z, r = 2.4) => holes().find(h => Math.hypot(h.x - x, h.z - z) < r) ?? null;

// Deep enough to swim: water a couple of metres out all round (a brook or the edge is waded).
export function deep(x, z, r = 1.8) {
  if (world.surfaceAt(x, z) !== 'water') return false;
  // Beside a dock that stands in deep water (marinas.js) you are in over your head right up to its boards.
  for (let a = 0; a < 6; a++) { const px = x + r * Math.cos(a * 1.047), pz = z + r * Math.sin(a * 1.047); if (world.surfaceAt(px, pz) !== 'water' && !world.onFloor(px, pz)?.marina) return false; }
  return true;
}

// ---- The swing: a pendulum until you let go, then a flight, turning over with the stick, into the water. ----
export function grab(hole) {
  const s = { hole, phase: 'rope', th: -hole.th0, om: PUSH / hole.L, t: 0, flip: 0, spin: 0, x: hole.x, y: hole.y, z: hole.z, vy: 0, vh: 0, d: 0 };
  hang(s);
  return s;
}
function hang(s) {
  const h = s.hole, out = Math.sin(s.th) * h.L;
  s.x = h.anchor[0] + Math.sin(h.yaw) * out; s.z = h.anchor[2] + Math.cos(h.yaw) * out;
  s.y = Math.max(h.anchor[1] - Math.cos(s.th) * h.L - HANDS, s.d < 0 ? h.y : -Infinity);
  s.d = out;
}
// A step. input: { y: the stick, forward 1 to back -1, go: ✕ pressed this frame }. Returns what happened: 'off' (let go), 'bank'
// (stepped back down, or came down on land), 'splash', or null.
export function swing(s, input, dt) {
  s.t += dt;
  if (s.phase === 'rope') {
    const h = s.hole, n = Math.max(1, Math.ceil(dt / 0.01));
    for (let i = 0; i < n; i++) {
      // Legs thrown with the swing add to it, a little; the rope and the air take some.
      const legs = Math.sign(s.om) === Math.sign(input.y || 0) ? 0.5 * Math.abs(input.y) : 0;
      s.om += (-G / h.L * Math.sin(s.th) + Math.sign(s.om) * legs / h.L - 0.09 * s.om) * dt / n;
      s.th += s.om * dt / n;
      if (s.th < -h.th0) { s.th = -h.th0; s.om = Math.max(0, s.om); }   // no farther back than the bank
      if (s.th > 1.25) { s.th = 1.25; s.om = Math.min(0, s.om); }
    }
    hang(s);
    if (input.go) {
      if (s.t < 0.25) return null;
      if (s.th < -h.th0 * 0.55) return s.phase = 'bank';           // still over the bank: a step down
      s.phase = 'air'; s.vh = s.om * h.L * Math.cos(s.th); s.vy = s.om * h.L * Math.sin(s.th) + 0.8; s.t = 0;   // and a kick as you go
      return 'off';
    }
    return null;
  }
  if (s.phase !== 'air') return null;
  s.vy -= G * dt;
  s.y += s.vy * dt;
  s.x += Math.sin(s.hole.yaw) * s.vh * dt; s.z += Math.cos(s.hole.yaw) * s.vh * dt;
  const want = (input.y || 0) * 9;                  // tucked and turning while the stick is over; opened out, it all but stops
  s.spin += Math.max(-26 * dt, Math.min(26 * dt, (Math.abs(want) > 1 ? want : s.spin * 0.12) - s.spin));
  s.flip += s.spin * dt;
  if (world.surfaceAt(s.x, s.z) !== 'water') {
    const g = world.height(s.x, s.z);
    if (s.y <= g) { s.y = g; return s.phase = 'bank'; }
    return null;
  }
  if (s.y + HIPS * (1 - Math.cos(s.flip)) * 0.9 <= s.hole.wy - 0.25) return s.phase = 'splash';
  return null;
}
// How it went in. Feet first or hands first within about 40 degrees is clean; anything between is a flop.
export const ENTRIES = {
  cannonball: { name: 'Cannonball', pay: 1 }, dive: { name: 'Dive', pay: 2 }, backdive: { name: 'Back dive', pay: 2 }, front: { name: 'Front flip', pay: 3 }, back: { name: 'Backflip', pay: 3 },
  front15: { name: 'One and a half', pay: 5 }, back15: { name: 'One and a half, backwards', pay: 5 }, front2: { name: 'Double front flip', pay: 8 }, back2: { name: 'Double backflip', pay: 8 },
};
export function entry(flip) {
  const half = Math.round(Math.abs(flip) / Math.PI), off = Math.abs(Math.abs(flip) - half * Math.PI);
  if (off > 0.7) return { id: null, name: flip > 0 ? 'Belly flop' : 'Back flop', clean: false };
  const id = half === 0 ? 'cannonball' : half === 1 ? (flip > 0 ? 'dive' : 'backdive') : `${flip > 0 ? 'front' : 'back'}${{ 2: '', 3: '15' }[half] ?? '2'}`;
  return { id, name: ENTRIES[id].name, clean: true };
}
// What is kept (the map's own save): the holes swung at, by name, and the ways in done.
export const swum = state => state.swim ??= { holes: [], entries: [] };
export function score(state, hole, e) {
  const S = swum(state), out = { pay: 0, notes: [] };
  if (!S.holes.includes(hole.name)) {
    S.holes.push(hole.name); out.pay += HOLE_PAY; out.notes.push(`${S.holes.length} of ${holes().length} rope swings here`);
    if (S.holes.length === holes().length) { out.pay += ALL_PAY; out.notes.push('every one on the map'); }
  }
  if (e.id && !S.entries.includes(e.id)) { S.entries.push(e.id); out.pay += ENTRIES[e.id].pay; out.notes.push(`first ${e.name.toLowerCase()}`); }
  return out;
}
