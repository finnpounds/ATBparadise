// The cat's rounds (Finn, 2026-12-24: "Add all 4 small ideas. Those are wonderful"; this one: follow the cat for a whole day and it takes you
// past the secrets of Homespoke, in order). The rules, no rendering: where it goes and by which trails, where it is at any hour with nobody after
// it, and how it leads whoever follows. catwalk.js draws it, check.mjs walks the whole way. Nothing in the game ever says that it can be done.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { sunTimes } from './climate.js';

// ---- Where it stops, in order. A new secret is one line, put where it comes along the way; nothing else counts on how many there are. ----
//   id     kept in saves: never rename one, never give one away again
//   see    [x, z] of the thing itself: what the cat sits down in front of, and looks at
//   look   [x, z]: looks over there instead
//   r      how near it goes, metres from its middle (2.5 unless said)
//   does   'sit', 'nap', 'watch' (down low, tail going), 'sniff', 'drink', 'wash'
//   stay   how long it stays once you have come up to it, seconds (7 unless said)
//   hour   when it should be there, with nobody following (a number, or a function given the month); left out, worked out between those either side
//   early  longest it will wait there for that hour with you beside it, seconds
//   when   a function, given the month (0 to 12 from 1 March, seasons.js): the stop is passed over while it says no (what is not always there)
export const HOME = { see: [84, -23.3], x: 84, z: -34.8 };      // his gate: out in the morning, back at night
export const DAY = [6, 22];                                     // the hours it is out
export const STOPS = MAP_ID !== 'homespoke' ? [] : [
  { id: 'corner', see: [395, -83], r: 1.5, look: [355, -60], stay: 9, note: 'the top of THE CORNER: it looks at the road' },
  { id: 'birchgate', see: [330, -191], note: 'the red gate among the birches' },
  { id: 'stump', see: [516, -298.9], r: 4, note: 'The Stump House' },
  { id: 'doorway', see: [584.6, -291.8], r: 1.5, does: 'wash', note: 'inside the Doorway Tree' },
  { id: 'listeners', see: [574, -214], r: 3, note: 'The Listeners' },
  { id: 'fireplace', see: [671, 310], r: 2.2, does: 'nap', stay: 10, note: 'the fireplace with no cabin' },
  { id: 'keyhole', see: [636.8, 469.8], r: 4, look: [598, 562], stay: 9, note: 'the sea through the hole in the rock' },
  { id: 'sauna', see: [170, 346], r: 3.6, does: 'nap', stay: 10, note: 'the warm back wall of the lake sauna' },
  { id: 'dock', see: [48.5, 141.6], r: 1.5, look: [120, 200], does: 'watch', stay: 11, hour: 13, note: 'fish, off the lake dock' },
  { id: 'hedge', see: [72, 97], r: 2.6, note: 'the cup on the hedge' },
  { id: 'hives', see: [-129, 278.3], r: 4.5, does: 'watch', note: 'The Hives, from a sensible way off' },
  { id: 'ducks', see: [-74, 148], r: 2, look: [-100, 148], does: 'watch', note: 'the ducks from the Mill Pond Bench' },
  { id: 'treehouse', see: [-226, -308], r: 4, note: 'Number Nine Treehouse: the password is on the door' },
  { id: 'sundown', see: [-592, -30.6], r: 0.8, look: [-700, -31], stay: 22, hour: m => sunTimes(m).set - 0.35, early: 60, note: 'the sun going down, from the bench' },
  { id: 'lantern1', see: [-639, -203], r: 1.8, note: 'the first stone lantern, as it is lit' },
  { id: 'lantern2', see: [-650, -261], r: 1.8, note: 'and the other' },
  { id: 'axe', see: [-648, -309], r: 2.4, does: 'sniff', note: 'The Lost Axe' },
  { id: 'spring', see: [-535, -291], r: 3.4, does: 'nap', stay: 14, hour: 21, note: 'warm stones by the hot spring' },
];

// ---- The way round: along the trails, and the last bit through whatever is there, clear of trees and walls and dry. ----
const LINK = 7, CELL = 8, CLEAR = 0.45;                         // trails this near each other join; how much room it wants, so you can follow it
let net = null;
function trails() {
  if (net) return net;
  const at = [], to = [], cells = new Map(), key = (i, j) => i * 4096 + j;
  const join = (a, b, d) => { to[a].push(b, d); to[b].push(a, d); };
  for (const p of world.PATHS) for (let i = 0; i < p.pts.length; i += 2) {
    const k = at.length, x = p.pts[i], z = p.pts[i + 1]; at.push([x, z, p]); to.push([]);
    if (i) join(k - 1, k, Math.hypot(at[k - 1][0] - x, at[k - 1][1] - z));
    const ci = Math.floor(x / CELL) + 2048, cj = Math.floor(z / CELL) + 2048;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of cells.get(key(ci + a, cj + b)) ?? []) if (at[q][2] !== p) { const d = Math.hypot(at[q][0] - x, at[q][1] - z); if (d < LINK) join(q, k, d + 1); }
    const c = key(ci, cj); (cells.get(c) ?? cells.set(c, []).get(c)).push(k);
  }
  return net = { at, to };
}
// The shortest way through a net of places: from, a place's number; next(k, go) calls go(place, how far) for each beside it; ends: is this one there yet; guess: at least how far from here.
function shortest(from, next, ends, guess = () => 0, most = Infinity) {
  const best = new Map([[from, 0]]), back = new Map(), done = new Set(), heap = [[guess(from), from]];
  const push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
  const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return top; };
  while (heap.length && done.size < most) {
    const k = pop()[1]; if (done.has(k)) continue; done.add(k);
    if (ends(k)) { const out = [k]; for (let q = k; back.has(q);) out.push(q = back.get(q)); return out.reverse(); }
    const g = best.get(k);
    next(k, (q, d) => { if (g + d < (best.get(q) ?? Infinity)) { best.set(q, g + d); back.set(q, k); push([g + d + guess(q), q]); } });
  }
  return null;
}
const clear = (x, z) => world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 0, undefined, CLEAR);
// Is it clear all along a straight line, with no step a bike couldn't be walked up?
function straight(ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5); let was = world.height(ax, az);
  for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, y = world.height(x, z); if (!clear(x, z) || Math.abs(y - was) > 0.55) return false; was = y; }
  return true;
}
// From the trail to a stop: a net of steps a metre apart, then the corners cut off it. Ends r from what there is to see. [[x, z], ...], the first on the trail; or null.
function offTrail(stop) {
  const [sx, sz] = stop.see, r = stop.r ?? 2.5, { at } = trails();
  if (stop.x !== undefined) { const near = nearest(stop.x, stop.z); return { node: near, pts: [[at[near][0], at[near][1]], [stop.x, stop.z]] }; }
  const from = nearest(sx, sz), [x0, z0] = at[from], W = 512, key = (i, j) => (i + 256) * W + j + 256, xz = k => [x0 + Math.floor(k / W) - 256, z0 + k % W - 256];
  const left = (x, z) => Math.hypot(x - sx, z - sz) - r;
  if (left(x0, z0) <= 0) return { node: from, pts: [[x0, z0]] };
  const way = shortest(key(0, 0), (k, go) => {
    const [x, z] = xz(k), i = Math.floor(k / W) - 256, j = k % W - 256; if (Math.abs(i) > 120 || Math.abs(j) > 120) return;
    const y = world.height(x, z);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) { const d = Math.hypot(a, b), up = Math.abs(world.height(x + a, z + b) - y) / d; if (up < 0.9 && clear(x + a, z + b) && clear(x + a / 2, z + b / 2)) go(key(i + a, j + b), d * (1 + up)); }
  }, k => left(...xz(k)) <= 0.5, k => Math.max(0, left(...xz(k))), 20000);
  if (!way) return null;
  const pts = way.map(xz), out = [pts[0]];
  for (let i = 0; i < pts.length - 1;) { let j = pts.length - 1; while (j > i + 1 && !straight(...pts[i], ...pts[j])) j--; out.push(pts[j]); i = j; }
  return { node: from, pts: out };
}
function nearest(x, z) { let b = 0, m = Infinity; trails().at.forEach((q, i) => { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < m) { m = d; b = i; } }); return b; }

// The whole round for this month: { stops: [{ ...stop, x, z, face, s }], pts: [[x, z, s, off]], long }. s is metres from the gate; off: not on a trail. Kept until the stops change.
const STEP = 2;                                                 // a point every two metres or so
let made = null;
export function round(month = 4.5) {
  const list = STOPS.filter(q => !q.when || q.when(month)), id = list.map(q => q.id).join();
  if (made?.id !== id) made = { id, month: null, ...lay(list) };
  if (made.month !== month) hours(made, month);
  return made;
}
// The hours: the ones asked for, and the rest shared out by how far it is.
function hours(R, month) {
  const known = R.known = [[0, DAY[0]], ...R.stops.filter(q => q.by).map(q => [q.s, typeof q.by === 'function' ? q.by(month) : q.by]), [R.long, DAY[1]]];
  for (const q of R.stops) { let i = 1; while (i < known.length - 1 && known[i][0] < q.s) i++; const [a, h] = known[i - 1], [b, g] = known[i]; q.hour = h + (g - h) * Math.max(0, Math.min(1, (q.s - a) / (b - a || 1))); }
  R.month = month;
}
function lay(list) {
  const { at, to } = trails(), pts = [], stops = [], lost = [];
  let s = 0;
  const put = (x, z, off) => { const p = pts.at(-1), d = p ? Math.hypot(x - p[0], z - p[1]) : 0, n = Math.ceil(d / STEP); if (!p) pts.push([x, z, 0, off]); else for (let i = 1; i <= n; i++) pts.push([p[0] + (x - p[0]) * i / n, p[1] + (z - p[1]) * i / n, s + d * i / n, off]); s += d; };
  const gate = offTrail(HOME); let was = gate;
  for (const [x, z] of [...gate.pts].reverse()) put(x, z, true);
  for (const stop of [...list, { id: 'home', ...HOME }]) {
    const tail = offTrail(stop), goal = tail && at[tail.node];
    const way = tail && shortest(was.node, (k, go) => { for (let i = 0; i < to[k].length; i += 2) go(to[k][i], to[k][i + 1]); }, k => k === tail.node, k => Math.hypot(at[k][0] - goal[0], at[k][1] - goal[1]));
    if (!way) { lost.push(stop.id); continue; }                 // nowhere to get to it by: left out (check.mjs says so)
    for (const k of way) put(at[k][0], at[k][1], false);
    for (const [x, z] of tail.pts) put(x, z, true);
    const [x, z] = pts.at(-1);
    stops.push({ ...stop, by: stop.hour, x, z, s, face: Math.atan2((stop.look ?? stop.see)[0] - x, (stop.look ?? stop.see)[1] - z) });
    for (const [x, z] of [...tail.pts].reverse()) put(x, z, true);
    was = tail;
  }
  for (const p of pts) if (world.blocked(p[0], p[1], 0, undefined, 0)) { const [ux, uz, far] = world.blocked(p[0], p[1], 0, undefined, CLEAR); p[0] += ux * far; p[1] += uz * far; }   // a trail may brush a rock: the cat goes round it
  return { stops, pts, long: s, lost };
}
// Where s metres along is: { x, z, ux, uz, off }.
export function along(R, s) {
  let a = 0, b = R.pts.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (R.pts[m][2] <= s) a = m; else b = m; }
  const p = R.pts[a], q = R.pts[b], t = Math.max(0, Math.min(1, (s - p[2]) / (q[2] - p[2] || 1))), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, ux: (q[0] - p[0]) / d, uz: (q[1] - p[1]) / d, off: q[3] };
}
// How far round it is at an hour with nobody after it; -1 while it is in for the night. It sits a while at each stop: the last sixth of the way there is spent there already.
export function dueAt(R, h) {
  if (h < DAY[0] || h >= DAY[1]) return -1;
  let i = 1; while (i < R.known.length - 1 && R.known[i][1] < h) i++;
  const [a, g] = R.known[i - 1], [b, k] = R.known[i], s = a + (b - a) * (h - g) / (k - g || 1), n = R.stops.findIndex(q => q.s > s);
  if (n < 0) return s;
  const from = n ? R.stops[n - 1].s : 0;
  return Math.min(R.stops[n].s, from + (s - from) * 1.2);
}

// ---- Leading. The cat, going round: c is { s, k (which stop is next), v, how, t, led, x, z, seen }. ----
export const LEAD = {
  notice: 14,                                                   // you this near, and it is showing you the way
  ahead: 10,                                                    // how far in front it likes to be
  behind: 27, again: 15,                                        // you this far off and it sits down and looks back; this near and it goes on
  lose: 130, give: 50,                                          // this far, or this many seconds well behind, and it goes about its day without you
  walk: 1.1, off: 3.4, run: 8.5,                                // m/s: at an amble, off the trail, flat out. A house cat can do 13
};
export const createCat = (seen = []) => ({ s: 0, k: 0, v: 0, how: 'home', t: 0, led: false, slow: 0, x: HOME.x, z: HOME.z, seen: new Set(seen) });
// Put where the hour has it.
export function goTo(c, R, h) {
  const s = dueAt(R, h);
  if (s < 0 || s > R.long - 0.05) Object.assign(c, { s: h < DAY[0] ? 0 : R.long, k: 0, how: 'home', x: HOME.x, z: HOME.z });
  else { const k = R.stops.findIndex(q => q.s >= s - 0.01); Object.assign(c, { s, k: Math.max(0, k), how: R.stops[k] && R.stops[k].s - s < 0.02 ? 'there' : 'going' }); const p = along(R, s); c.x = p.x; c.z = p.z; }
  c.v = c.t = c.slow = 0; c.led = false;
}
// A step. you: { x, z, v } or null while you are nowhere it could follow with its eyes (in the air, on a train). h: the hour; still: the clock is stopped.
// Returns what has just happened, for the drawing and the save: 'go', 'back' (it sits and looks round for you), 'on', 'there', 'leave', 'home', 'alone', or ''.
export function step(c, R, dt, you, h, still = false) {
  if (!R.stops.length) return '';
  const d = you ? Math.hypot(you.x - c.x, you.z - c.z) : Infinity, end = R.stops[c.k];
  if (!c.led) {
    if (d < LEAD.notice && you.v < 9 && (c.how !== 'home' || (h >= DAY[0] - 0.5 && h < DAY[1] - 1) || still)) {
      if (c.how === 'home') { if (c.done) return ''; c.s = 0; c.k = 0; c.how = 'going'; }
      c.led = true; c.t = c.slow = 0;
      return 'go';
    }
    if (d > 40) c.done = false;
    const due = dueAt(R, h);
    if (c.how === 'home') { if (due < 0 || due > R.long - 60) return ''; c.s = c.k = 0; }                         // morning
    if (still && (c.how === 'there' || c.how === 'home')) return '';                                              // no hour to keep: it stays at the stop it has got to
    const want = still ? end.s : due < 0 ? R.long : due;
    if (d > LEAD.lose && !still && Math.abs(want - c.s) > 25) { goTo(c, R, h); return ''; }                      // out of sight: wherever the hour has it
    if (d > LEAD.lose && still) { arrive(c, R); return ''; }
    if (c.how === 'back') c.how = 'going';
    if (c.how === 'there') { if (want > c.s + 1) leave(c); return ''; }
    c.v = Math.max(0, Math.min(LEAD.run, (want - c.s) * 0.5));
    move(c, R, c.v * dt);
    return c.s >= end.s - 0.02 ? arrive(c, R) : '';
  }
  // Somebody is following.
  c.slow = d > LEAD.behind ? c.slow + dt : 0;
  if (d > LEAD.lose || c.slow > LEAD.give) { c.led = false; return 'alone'; }
  c.t += dt;
  if (c.how === 'there') {
    if (d > LEAD.behind) { c.t = Math.min(c.t, 1); return ''; }                                                    // it waits till you have come to look
    if (!c.seen.has(end.id)) c.seen.add(end.id);
    const early = !still && end.early && h < end.hour - 0.05 && h > end.hour - 4 ? end.early : 0;
    if (c.t < Math.max(end.stay ?? 7, early)) return '';
    leave(c);
    return 'leave';
  }
  if (c.how === 'back') { c.v = 0; if (d > LEAD.again) return ''; c.how = 'going'; return 'on'; }
  if (d > LEAD.behind) { c.how = 'back'; c.v = 0; c.t = 0; return 'back'; }
  const p = along(R, c.s), top = p.off ? LEAD.off : LEAD.run, want = Math.max(LEAD.walk, Math.min(top, you.v + (LEAD.ahead - d) * 0.55));
  c.v += (want - c.v) * Math.min(1, dt * 3);
  move(c, R, c.v * dt);
  if (c.s < end.s - 0.02) return '';
  return arrive(c, R);
}
function move(c, R, by) { const end = R.stops[c.k]; if (by > 0) c.s = Math.min(end.s, c.s + by); const p = along(R, c.s); c.x = p.x; c.z = p.z; c.how = 'going'; }
function arrive(c, R) {
  const end = R.stops[c.k]; c.s = end.s; c.x = end.x; c.z = end.z; c.v = c.t = 0;
  if (end.id !== 'home') { c.how = 'there'; return 'there'; }
  c.how = 'home'; c.k = 0; c.led = false; c.done = true;                                                           // and it doesn't set out again till you have been away
  return 'home';
}
function leave(c) { c.k++; c.how = 'going'; c.t = 0; }
// Has it shown you everything there is? (Everything at this time of year.)
export const shown = (c, R) => R.stops.every(q => q.id === 'home' || c.seen.has(q.id));
