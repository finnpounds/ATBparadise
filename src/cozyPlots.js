// Cozy places to stop on Homespoke, as sizes, spots and rules, no rendering: the lake sauna, the balloon field, the night market, the rain bar, the phone
// box and the leaf piles. cozyMesh.js draws them, cozy.js runs them. Finn, 2026-12-24, to the list they came from: "all of it. That's so good".
//
// layCozy() (main.js and check.mjs, just before clearThings) works out where each stands on the finished land. No dice of the map's are touched and nothing
// already there moves: on every other map it does nothing. clearance.js keeps trees out of COZY.boxes, floors.js lays COZY.floors.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { solidly } from './homePlots.js';

export const KINDS = ['sauna', 'balloon', 'market', 'bar', 'phone', 'leaves'];
export const COZY = { on: false, boxes: [], floors: [], piles: [] };
const bare = (x, z) => world.height(x, z, false);
// A thing's own frame, as the country things have it: `v` along the way it faces and `u` to its right, metres.
export const at = (P, u, v) => [P.x + Math.sin(P.a) * v + Math.cos(P.a) * u, P.z + Math.cos(P.a) * v - Math.sin(P.a) * u];

// ---- The sauna: a hut on a deck in the bank, steps down it, and a dock out over water that is over your head. It faces the lake. ----
export const SAUNA = {
  x: 170, z: 346, a: Math.PI, hut: { x: 2.1, back: -1.9, front: 1.5, eave: 2.05, ridge: 3.05 }, deck: { u0: -2.5, u1: 3.6, v0: -2.5, v1: 3.3 },
  steps: { n: 15, from: 3.3, to: 12.6, w: 1.5, u: 0 }, dock: { from: 12.6, to: 25.5, w: 2, head: [21.5, 25.5, 5.2], up: 0.45 },
  bench: { v: -1.2, y: 0.86, u: 0.25 }, stove: { u: -1.45, v: 0.55 }, door: { u: 2.1, v: 0.35, w: 0.8, h: 1.86 }, lie: { u: 0.9, v: 23.3 },
};
// ---- The balloon's field, west of the lake: the wind is nearly always from the west, so it goes up over the water. ----
export const BALLOON = { x: -170, z: 290, a: 0.6, basket: { w: 1.9, d: 1.4, h: 1.12 }, tall: 21, r: 8.6, mouth: 3.1 };
// ---- The market, on the setts in the middle of the square, between its six flag posts. Stalls: [kind, u, v, the way its counter faces]. ----
export const MARKET = {
  x: -148, z: 38, a: 0, posts: [[-13.6, -10.6], [0, -10.6], [13.6, -10.6], [13.6, 10.6], [0, 10.6], [-13.6, 10.6]],
  stalls: [['noodles', 0, -6.2, 0], ['parts', -9.4, -4.6, 0.75], ['parts', 9.4, -4.6, -0.75], ['parts', 9.6, 4.8, -2.3], ['lanterns', -9.2, 5, 2.3]],
  stools: [-1.8, -0.9, 0, 0.9, 1.8], stool: { v: -4.25, y: 0.62 },
};
// ---- The bar's steps down, in the alley between the Post Office and the Library: the pit is a hole seen, not dug. You come at it from the road. ----
export const BAR = { x: -109, z: 85.4, a: Math.PI, pit: { w: 1.5, d: 4.3, deep: 2.75 } };
export const PHONE = { x: 64, z: 604, w: 1, d: 1, h: 2.45 };

const PILE = { r: 1.05, n: 7 };
export { PILE };
let done = false;
export function layCozy() {
  if (done || MAP_ID !== 'homespoke') return COZY;
  done = true; COZY.on = true;
  const floor = (P, u, v, w, d, y) => { const [x, z] = at(P, u, v); COZY.floors.push({ x, z, a: P.a, w, d, y }); };
  const box = (P, u, v, w, d, y0, y1) => { const [x, z] = at(P, u, v); COZY.boxes.push({ x, z, a: P.a, hw: w / 2, hd: d / 2, y0, y1 }); };
  const solid = (P, list) => world.ownSolids(null, P.x, P.z, P.a, list);
  // The sauna. Its deck lies level with the bank behind, so one walks on from there; the steps go down with the bank to the dock.
  {
    const S = SAUNA, D = S.deck, T = S.steps, K = S.dock, lake = world.WATERS.filter(w => (w.n ?? w.name) === 'The Long Look')[0]?.y ?? 19.05;
    S.water = lake; S.y = Math.max(...[D.u0, 0, D.u1].map(u => bare(...at(S, u, D.v0)))) + 0.06; S.dockY = lake + K.up;
    floor(S, (D.u0 + D.u1) / 2, (D.v0 + D.v1) / 2, D.u1 - D.u0, D.v1 - D.v0, S.y);
    const run = (T.to - T.from) / T.n; S.stepAt = Array.from({ length: T.n }, (_, i) => [T.from + run * (i + 0.5), S.y + (S.dockY - S.y) * (i + 1) / (T.n + 1) ]);
    world.clearLanes([[...at(S, T.u, D.v1 - 1), ...at(S, T.u, T.to), T.w / 2 + 0.4]]);                // a rock the island left on the way down
    for (const [v, y] of S.stepAt) floor(S, T.u, v, T.w, run + 0.02, y);
    floor(S, 0, (K.from + K.to) / 2, K.w, K.to - K.from, S.dockY); floor(S, 0, (K.head[0] + K.head[1]) / 2, K.head[2], K.head[1] - K.head[0], S.dockY);
    const H = S.hut, mid = (H.back + H.front) / 2, long = H.front - H.back; solid(S, [{ x: 0, z: mid, w: H.x * 2, d: long }]);
    box(S, 0.5, 0, 8.4, 8.6, S.y - 2, S.y + 4.2); box(S, 0, 8, 3.4, 10, lake - 1, S.y + 2.4); box(S, 0, 18, 6, 15, lake - 1, S.dockY + 3);
  }
  { const B = BALLOON; B.y = bare(B.x, B.z); box(B, 0, 0, 13, 13, B.y - 1, B.y + 24); }
  { const M = MARKET; M.y = bare(M.x, M.z);
    M.stand = solidly(world, M.x, M.z, M.a, M.stalls.flatMap(([k, u, v, f]) => { const s = Math.sin(f), c = Math.cos(f); return [-1.1, 0, 1.1].map(e => ({ x: u + c * e, z: v - s * e, w: 1.1, d: 1.1, h: 1 })); })); }
  { const B = BAR, p = B.pit; B.y = bare(B.x, B.z); solid(B, [{ x: 0, z: 0, w: p.w + 0.3, d: p.d + 0.2 }]); box(B, 0, 0, p.w + 1.4, p.d + 2.4, B.y - 1, B.y + 3.4); }
  { // The phone box looks down its trail: its door is on the trail's side.
    const P = PHONE; let d = 9; for (let k = 0; k < 32; k++) { const t = k / 32 * Math.PI * 2, q = world.nearestPath(P.x + Math.sin(t) * 2, P.z + Math.cos(t) * 2)[0]; if (q < d) { d = q; P.a = t; } }
    P.y = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => bare(...at(P, u * 0.55, v * 0.55)))) + 0.05;
    solid(P, [{ x: 0, z: 0, w: 0.98, d: 0.98 }]); box(P, 0, 0, 2.2, 2.2, P.y - 1, P.y + 3); }
  COZY.piles = findPiles();
  return COZY;
}
// Along Spoke Street, on whichever verge has room: grass, nothing built near, off the road by a stride, no two close. The same every time.
function findPiles() {
  const out = [], street = world.PATHS.filter(p => p.name === 'Spoke Street').flatMap(p => { const q = []; for (let i = 0; i < p.pts.length; i += 2) q.push([p.pts[i], p.pts[i + 1], p.half]); return q; });
  for (let i = 4; i < street.length - 2 && out.length < PILE.n; i += 2) {
    const [x, z, half] = street[i], [nx, nz] = street[i + 1], l = Math.hypot(nx - x, nz - z) || 1, n = [-(nz - z) / l, (nx - x) / l];
    if (out.some(p => Math.hypot(p.x - x, p.z - z) < 22)) continue;
    const e0 = out.length % 2 ? 1 : -1;
    for (const e of [e0, -e0]) for (const off of [2.1, 2.9, 3.8]) {
      const px = x + n[0] * e * (half + off), pz = z + n[1] * e * (half + off);
      const ok = Array.from({ length: 9 }, (_, k) => k ? [px + Math.cos(k * 0.785) * 1.35, pz + Math.sin(k * 0.785) * 1.35] : [px, pz]).every(([a, b]) => world.surfaceAt(a, b) === 'grass' && !world.blocked(a, b)) && !world.TREES.some(t => Math.hypot(t[0] - px, t[1] - pz) < 1.9);
      if (ok) { out.push({ x: px, z: pz, seed: out.length + 1 }); break; }
    }
  }
  return out;
}

// ---- When each is on ----
export const months = { market: t => t >= 2 && t < 7, leaves: t => t >= 6.3 && t < 9, lights: t => t >= 8.3 || t < 1 };     // t: months from 1 March. Market May to September; leaves from mid September to the end of November
export const marketOn = (t, clock, sunset, wet) => months.market(t) && !wet && clock > sunset - 0.4 && clock < 23.6;
// The balloon's morning, by the sun: h hours from sunrise. It is laid out and filled before it, stands till an hour and a bit after, and goes.
export const MORNING = { lay: -1.1, up: -0.35, go: 1.25, gone: 3.2 };
export function balloonAt(h) { return h < MORNING.lay ? null : h < MORNING.up ? { fill: (h - MORNING.lay) / (MORNING.up - MORNING.lay), up: 0 } : h < MORNING.go ? { fill: 1, up: 0 } : h < MORNING.gone ? { fill: 1, up: (h - MORNING.go) } : null; }
// A storm is a proper shower or steady rain, not a passing one, and rain, not snow.
export const isStorm = W => W.raining && ['shower', 'steady', 'thunder'].includes(W.kind);

// The wind at a height over the field, as you find it from the basket: it veers as you climb, a quarter turn and more over 700 ft, and is quicker up there.
// That is all the steering a balloon has. from: the way it comes from at the ground (radians), as wind.js has it. Out toward the edge of the map it turns back in.
export function aloft(up, from, x = 0, z = 0) {
  const k = Math.min(1, Math.max(0, up / 215)), v = 1.6 + 5 * Math.min(1, up / 90), a = from + 0.75 - 2.5 * k;            // guesses: a real one turns less
  let wx = -Math.sin(a) * v, wz = Math.cos(a) * v; const r = Math.hypot(x, z), L = world.HALF * 0.82;
  if (r > L) { const e = Math.min(1, (r - L) / 70); wx = wx * (1 - e) - x / r * v * e; wz = wz * (1 - e) - z / r * v * e; }
  return [wx, wz];
}
// One step of it: b { x, y, z, vx, vy, vz, heat }; burn 0 to 1; floor, the lowest it may go there. A real one weighs three tons and answers seconds late: so does this, a little.
export function stepBalloon(b, burn, dt, floor, from) {
  b.heat += (burn ? 0.36 : -0.075 - 0.05 * Math.max(0, b.heat)) * dt; b.heat = Math.max(-0.75, Math.min(1, b.heat));
  const up = b.y - floor, want = b.heat * 5.2, [wx, wz] = aloft(Math.max(0, up), from, b.x, b.z), g = 1 - Math.exp(-dt / 1.6);
  b.vy += (want - b.vy) * (1 - Math.exp(-dt / 1.1)); if (b.y > 330 && b.vy > 0) b.vy *= 0.9;
  const slow = -Math.max(0.8, up * 0.16); if (b.vy < slow) b.vy += (slow - b.vy) * (1 - Math.exp(-dt / 0.12));                        // the pilot takes the last 80 ft gently, whatever you do
  if (up <= 0.02) { b.vx *= Math.exp(-dt * 4); b.vz *= Math.exp(-dt * 4); if (b.vy < 0) { b.thud = -b.vy; b.vy = 0; } } else { b.vx += (wx - b.vx) * g; b.vz += (wz - b.vz) * g; }
  b.x += b.vx * dt; b.z += b.vz * dt; b.y = Math.max(floor, b.y + b.vy * dt);
  return b;
}

// ---- The phone's weather ----
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const rings = day => hash(day * 3.7 + 5) < 0.55;                                                    // about every other day
const HOUR = ['midnight', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export function oclock(h) { h = ((h % 24) + 24) % 24; const q = Math.round(h * 2) / 2, w = Math.floor(q) % 24, n = HOUR[w === 0 ? 0 : (w - 1) % 12 + 1]; return `${q % 1 ? `half past ${n}` : n === 'midnight' ? n : w === 12 ? 'noon' : n}`; }
const part = h => h < 12 ? 'in the morning' : h < 17.5 ? 'in the afternoon' : 'in the evening';
const time = h => { const w = oclock(h); return /noon|midnight/.test(w) ? w : `${w} ${part(h)}`; };
const SKY = { clear: 'Clear', fair: 'Fair, with some clouds', high: 'Thin high cloud, and a pale sun', grey: 'Gray', fog: 'Fog', broken: 'Broken cloud, and sun between', mackerel: 'A mackerel sky', towers: 'Tall white clouds' };
// What it says about tomorrow, from the spells that will be there: [{ from, to (hours of tomorrow), rain, kind, sky }], first to last. As plain as a tide table.
export function reading(spells, { snow = false } = {}) {
  const day = spells.filter(s => s.to > 7 && s.from < 22), wet = day.filter(s => s.rain), dry = day.filter(s => !s.rain), out = ['This is the weather for tomorrow.'];
  const first = day[0], falls = s => (snow ? { passing: 'a little snow', drizzle: 'a little snow', steady: 'a good deal of snow' }[s.kind] ?? 'snow' : { passing: 'a passing shower', steady: 'steady rain', drizzle: 'drizzle', sun: 'rain, with the sun out', thunder: 'thunder' }[s.kind] ?? 'a shower');
  out.push(first.rain ? `${falls(first)[0].toUpperCase()}${falls(first).slice(1)} at first, until about ${time(first.to)}.` : `${SKY[first.sky] ?? SKY.fair} in the morning.`);
  const later = wet.filter(s => s !== first); for (const s of later.slice(0, 3)) out.push(`${out.length % 2 ? 'At' : 'Then, at'} about ${time(s.from)}, ${falls(s)}.${s.kind === 'steady' ? ` It stops at about ${oclock(s.to)}.` : ''}`);
  if (later.length > 3) out.push('And more of the same after that.');
  if (!wet.length) out.push(`${snow ? 'No snow' : 'No rain'} at all.`);
  const end = dry.at(-1); if (end && end !== first && end.to > 18) out.push(`${SKY[end.sky] ?? SKY.fair} in the evening.`);
  out.push('That is all.');
  return out;
}
