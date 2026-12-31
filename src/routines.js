// The round each of them makes in a day (Finn, 2026-12-28: "routines or loops that they do in the game to varying degrees of traversal"): who they are and where they go is
// routinebook.js; this finds the places on whichever map it is, finds the way there on foot, and walks them along it. No rendering: goingabout.js draws them.
//
// The hour only says where somebody is off to next: they get there at the pace they walk, however long that takes (a daylight hour is about 75 s), so nobody jumps and nobody
// hurries. A long way off they are a number along a line, nothing more. Nothing here rolls dice or places anything: whoever stands about has their place from locals.js, and
// with this off they are all standing there.
//
// The searching (a spot to stand, a way there) is done a bit at a time, a job after another: work(ms) from the game's loop, all of it at once from check.mjs.
import * as world from './world.js';
import { folkHere } from './newfolk.js';
import { MAP_ID, SECOND, BARE, JUST_KEN } from './maps.js';
import { STATION, CAFE } from './venues.js';
import { CAMPSITES } from './camp.js';
import { HUBS, onLog } from './hangouts.js';
import { anglers } from './fishing.js';
import { launches } from './boats.js';
import { PEOPLE } from './people.js';
import { locals, place, clear, edge } from './locals.js';
import { walkOver } from './riders.js';
import { DAYS, REGULARS } from './routinebook.js';

// Everybody keeps to their round in Explore, and in Story mode while the island is yours (main.js lendStage puts them away for its scenes). In the told stories a chapter says who stands where.
export const ON = (!SECOND || BARE) && !JUST_KEN;
export const STAY = 25;              // seconds they stay at a place at the very least, however late they got there
export const WALK = 1.3;             // m/s, a local
export const SEEN = 11;              // metres from which you have seen them at what they do there
export const ALONG = 26;             // metres within which you are going along with them
const { HALF, height, surfaceAt, walkBlocked, SUMMITS, SIGHTS, WORKSHOPS, PATHS } = world;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---- Places ----
// A name with an apostrophe is written ’ in the book and either way in the maps.
const placeAt = (ref, from) => place(ref, from) ?? place(ref.replaceAll('’', "'"), from) ?? KINDS[ref]?.()[0] ?? null;
const P = q => q && { x: q.x, z: q.z, name: q.name ?? q.n ?? '' };
export const KINDS = {
  cafe: () => [P(CAFE && { ...CAFE, name: 'the café' })], station: () => [P(STATION)], bar: () => [world.BAR && { x: world.BAR.yard[0], z: world.BAR.yard[1], name: world.BAR.name }], post: () => [P(world.POST)], store: () => [P(world.STORE)],
  summit: () => SUMMITS.map(P), summit2: () => SUMMITS.map(P), camp: () => [...CAMPSITES, ...world.BOTHIES, ...HUBS.filter(h => h.woods)].map(P), water: () => [...launches(), ...anglers().map(a => ({ x: a.x, z: a.z, name: a.body.name }))].map(P),
  woods: () => [...HUBS.filter(h => h.woods), ...SIGHTS.filter(s => world.woodsAt(s.x + 9, s.z) || world.woodsAt(s.x - 9, s.z))].map(P), fire: () => HUBS.filter(h => h.woods).map(P),
  view: () => [...SIGHTS.filter(s => /bench|lookout|table|cairn|point|overlook|view|belvedere|watch/i.test(s.n)), ...SUMMITS, ...CAMPSITES].map(P),
  sunset: () => [...SUMMITS, ...SIGHTS, ...CAMPSITES].map(P).filter(q => openTo(q.x, q.z, -Math.PI / 2) > 0),
  trail: () => { const best = new Map(); for (const p of PATHS) if (p.name && ['dirt', 'gravel'].includes(p.surface) && p.pts.length > 20 && !(best.get(p.name)?.pts.length > p.pts.length)) best.set(p.name, p);
    return [...best.values()].map(p => ({ x: p.pts[(p.pts.length >> 2) * 2], z: p.pts[(p.pts.length >> 2) * 2 + 1], name: p.name })); },
};
KINDS.trail2 = KINDS.trail;
// Anywhere worth stopping, for want of a better: for what can be done anywhere.
const ANY = () => [...SIGHTS, ...CAMPSITES, ...HUBS.filter(h => h.woods), ...WORKSHOPS, CAFE, world.STORE, STATION].filter(Boolean).map(P), LOOSE = ['camp', 'view', 'sunset', 'woods', 'trail', 'trail2'];
// How open the country is that way: metres here stands over the highest thing within 90 m of it, trees not counted.
function openTo(x, z, a) {
  let top = -Infinity;
  for (let r = 12; r <= 90; r += 13) { const X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (Math.max(Math.abs(X), Math.abs(Z)) < HALF) top = Math.max(top, height(X, Z) - r * 0.03); }
  return height(x, z) + 1.6 - top;
}
const OUTWARD = new Set(['look', 'sit', 'listen', 'paint', 'birds', 'nap', 'skim', 'fish', 'stretch', 'taichi', 'cheer', 'photo', 'write', 'read', 'kendama']);
// The way they face there: over the water if it is by, else the most open country, west at the end of the day; or what they came for.
export function facing(x, z, at, act, h) {
  const to = Math.atan2(at.x - x, at.z - z);
  if (!OUTWARD.has(act)) return to;
  let best = to, most = -Infinity;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    let wet = 0; for (const r of [6, 12, 18, 24]) { const s = Math.max(Math.abs(x + Math.sin(a) * r), Math.abs(z + Math.cos(a) * r)) < HALF - 2 ? surfaceAt(x + Math.sin(a) * r, z + Math.cos(a) * r) : ''; if (s === 'water' || s === 'ice') wet++; }
    const score = wet * 9 + Math.min(14, openTo(x, z, a)) + (h >= 16 ? 5 * Math.cos(a + Math.PI / 2) : 0) + (world.blocked(x + Math.sin(a) * 3, z + Math.cos(a) * 3) ? -12 : 0);
    if (score > most) { most = score; best = a; }
  }
  return best;
}

// ---- The way there on foot ----
const wet = (x, z) => { const s = surfaceAt(x, z); return s === 'water' || s === 'ice'; }, dry = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6); for (let i = 1; i < n; i++) if (wet(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
// Over open ground: the cheapest way in 2 m steps, trails before grass before woods, round what is in the way and never through water. For up to a quarter of a mile.
const EASY = { road: 1, gravel: 1, dirt: 1, rock: 1.1, grass: 1.5, sand: 1.4, wetsand: 1.3, snow: 1.4 };
const NEXT = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]], STEP = 2;
function* overLand(ax, az, bx, bz) {
  const pad = 50, x0 = Math.min(ax, bx) - pad, z0 = Math.min(az, bz) - pad, W = Math.ceil((Math.abs(ax - bx) + pad * 2) / STEP) + 1, H = Math.ceil((Math.abs(az - bz) + pad * 2) / STEP) + 1, N = W * H;
  const cost = new Float32Array(N), up = new Float32Array(N), dist = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const cell = (x, z) => Math.round((x - x0) / STEP) + Math.round((z - z0) / STEP) * W, X = i => x0 + (i % W) * STEP, Z = i => z0 + Math.floor(i / W) * STEP;
  const a = cell(ax, az), b = cell(bx, bz), look = i => {        // what a step onto it costs: -1 for never
    if (cost[i]) return cost[i];
    const x = X(i), z = Z(i);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 6) return cost[i] = -1;
    const s = surfaceAt(x, z), y = up[i] = height(x, z);
    return cost[i] = s === 'water' || s === 'ice' ? -1 : i !== a && i !== b && walkBlocked(x, z, y) ? -1 : (EASY[s] ?? 1.5) + (s === 'grass' && world.woodsAt(x, z) ? 0.5 : 0);
  };
  const heap = [], put = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k) { const j = (k - 1) >> 1; if (heap[j][0] <= heap[k][0]) break; [heap[k], heap[j]] = [heap[j], heap[k]]; k = j; } };
  const take = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let k = 0; ;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[k], heap[m]] = [heap[m], heap[k]]; k = m; } } return top[1]; };
  const left = i => Math.hypot(X(i) - X(b), Z(i) - Z(b));
  look(a); dist[a] = 0; put(left(a), a);
  for (let turns = 1; heap.length; turns++) {
    const i = take();
    if (i === b) { const out = [[bx, bz]]; for (let k = from[b]; k >= 0 && k !== a; k = from[k]) out.push([X(k), Z(k)]); out.push([ax, az]); return smooth(out.reverse()); }
    if (done[i]) continue;
    done[i] = 1;
    const cx = i % W, cz = Math.floor(i / W);
    for (const [ox, oz, d] of NEXT) {
      const nx = cx + ox, nz = cz + oz, k = nx + nz * W;
      if (nx < 0 || nz < 0 || nx >= W || nz >= H || done[k] || look(k) < 0) continue;
      if (ox && oz && (look(cx + ox + cz * W) < 0 || look(cx + (cz + oz) * W) < 0)) continue;     // not through the gap between two corners
      const slope = Math.abs(up[k] - up[i]) / (d * STEP);
      if (slope > 0.85) continue;
      const g = dist[i] + d * STEP * cost[k] * (1 + 2.5 * slope);
      if (g < dist[k] && !wet((X(i) + X(k)) / 2, (Z(i) + Z(k)) / 2)) { dist[k] = g; from[k] = i; put(g + left(k), k); }
    }
    if (turns % 40 === 0) yield;
  }
  return null;
}
const open = (x, z) => surfaceAt(x, z) !== 'water' && !walkBlocked(x, z, height(x, z));
// The corners taken off, where there is room to.
function smooth(pts) {
  for (let n = 0; n < 3; n++) for (let i = 1; i < pts.length - 1; i++) {
    const x = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, z = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4;
    if (open(x, z) && dry(pts[i - 1], [x, z]) && dry([x, z], pts[i + 1])) pts[i] = [x, z];
  }
  return pts;
}
// From one spot to another: straight over the ground if it is near, else over the trails with a bit of ground at each end, on the right of the trail as everybody keeps.
export function* wayTo(a, b) {
  if (far(a, b) < 360) { const w = yield* overLand(a.x, a.z, b.x, b.z); if (w) return line(w); }
  const over = yield* walkOver(a.x, a.z, b.x, b.z);
  if (!over || over.length < 2) return null;
  const mid = over.map(([x, z, half], i) => {
    const [px, pz] = over[Math.max(0, i - 1)], [nx, nz] = over[Math.min(over.length - 1, i + 1)], d = Math.hypot(nx - px, nz - pz) || 1, side = Math.min(1.3, half * 0.55), X = x - (nz - pz) / d * side, Z = z + (nx - px) / d * side;
    return open(X, Z) ? [X, Z] : [x, z];
  });
  for (let i = 1; i < mid.length; i++) if (!dry(mid[i - 1], mid[i])) { mid[i - 1] = over[i - 1].slice(0, 2); mid[i] = over[i].slice(0, 2); }        // down the middle of a narrow bridge
  const out = yield* overLand(a.x, a.z, ...mid[0]), home = yield* overLand(...mid.at(-1), b.x, b.z);
  return out && home && line([...out, ...mid.slice(1), ...home.slice(1)]);
}
// Its points as one run of numbers, and how far along each is.
function line(pts) {
  const xz = new Float32Array(pts.length * 2), cum = new Float32Array(pts.length);
  pts.forEach(([x, z], i) => { xz[i * 2] = x; xz[i * 2 + 1] = z; if (i) cum[i] = cum[i - 1] + Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]); });
  return { xz, cum, long: cum[cum.length - 1] };
}
// Where s metres along is, and which way it goes there: sets p.x, p.z, p.face. p.k keeps the place in the line from one step to the next.
function along(p) {
  const { xz, cum } = p.way, n = cum.length;
  p.k = Math.min(p.k ?? 0, n - 2);
  while (p.k < n - 2 && cum[p.k + 1] < p.s) p.k++;
  const i = p.k * 2, d = cum[p.k + 1] - cum[p.k] || 1, u = Math.max(0, Math.min(1, (p.s - cum[p.k]) / d));
  p.x = xz[i] + (xz[i + 2] - xz[i]) * u; p.z = xz[i + 1] + (xz[i + 3] - xz[i + 1]) * u;
  p.face = Math.atan2(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]);
}

// ---- Who ----
// Somewhere to stand by a place: clear, dry, off the trail, not on a shopkeeper's, an angler's or anybody else's spot.
export function* spotBy(at, taken, room = 3, keep = []) {
  const logs = HUBS.filter(h => h.logs && far(h, at) < 60);
  const busy = [...WORKSHOPS.map(w => [...w.keeper, 5.4]), ...anglers().map(a => [a.x, a.z, 5]), ...PEOPLE.map(p => [p.x, p.z, 5]), ...taken.map(t => [t.x, t.z, room]), ...keep.filter(([x, z, q]) => Math.hypot(x - at.x, z - at.z) < 46 + q)];
  for (const [r0, r1, fall] of [[2.4, 14, 0.5], [2.4, 45, 1.2]]) {
    for (let r = r0; r <= r1; r += 1.5) {
      for (let a = 0, n = Math.max(6, Math.round(r * 1.6)); a < n; a++) {
        const x = at.x + r * Math.sin(a / n * 6.283), z = at.z + r * Math.cos(a / n * 6.283);
        if (busy.some(([bx, bz, q]) => Math.hypot(bx - x, bz - z) < q) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 16 || logs.some(h => onLog(h, x, z, 0.4)) || edge(x, z) < 0.6 || !clear(x, z, 0.8, fall) || walkBlocked(x, z, height(x, z))) continue;
        return [x, z];
      }
      yield;
    }
  }
  return null;
}
// One of them: { id, name, role, stops, home, x, z, face, ... }. i: the stop they are at (or left); way, s: where they are on the way to `to`; t: seconds at a stop;
// ready: all their places are found; gone: turned in for the night; lost: [ref] of places there is no way to.
const being = (id, name, role, more) => ({ id, name, role, stops: [], x: 0, z: 0, face: 0, i: 0, to: null, way: null, s: 0, t: 0, hold: 0, rest: 0, pace: WALK, ready: false, gone: false, lost: [], with: 0, ...more });
function* findLocal(p, a, taken, keep) {
  for (const [h, ref, act, say] of DAYS[MAP_ID][a.id]) {
    if (ref === 'home') { p.stops.push({ h, act, say: '', x: a.x, z: a.z, face: a.facing, home: true, name: a.name }); continue; }
    const at = placeAt(ref, a), s = at && (p.stops.find(q => q.ref === ref) ?? (yield* spotBy(at, taken, 3, keep)));
    if (!s) { p.lost.push(ref); continue; }
    const [x, z] = Array.isArray(s) ? s : [s.x, s.z];
    p.stops.push({ h, act, say, ref, x, z, face: facing(x, z, at, act, h), name: at.name }); taken.push({ x, z });
  }
  p.ready = true;
}
function* findRegular(p, R, taken, keep) {
  // (the nearest water can be off on trails of its own: then the next one)
  for (let n = 0; n < (R.by ? 5 : 1) && p.stops.length < 4; n++) { const had = taken.length, was = { stops: p.stops, lost: p.lost }; Object.assign(p, { stops: [], lost: [] }); yield* roundOf(p, R, taken, n, keep); if (was.stops.length > p.stops.length) Object.assign(p, was); else taken.splice(had - was.stops.length, was.stops.length); }
  if (R.near && p.stops.slice(1).reduce(([t, n], q) => { t = Math.max(t, q.h) + q.long / (R.gait * 50); return [t, n + (t < 22)]; }, [6, 0])[1] < 2) { taken.splice(taken.length - p.stops.length); Object.assign(p, { stops: [], lost: [] }); yield* roundOf(p, { ...R, own: { ...R.own, ...R.near } }, taken, 0, keep); }      // too far to be there and back in a day (75 s an hour, with stops on the way): round about their own place then (newfolk.js)
  p.ready = p.stops.length > 1;
}
function* roundOf(p, R, taken, n, keep) {
  const used = [], town = [CAFE, world.STORE, STATION, ...WORKSHOPS].filter(Boolean).map(P);
  let from = P(CAFE ?? STATION ?? WORKSHOPS[0]), last = null;
  if (R.by) from = (KINDS[R.by]() ?? []).filter(Boolean).sort((a, b) => far(a, from) - far(b, from))[n] ?? from;     // the part of the island they like: the water nearest town, and the rest of the day round it
  if (R.from) from = R.from;                              // the people with a thing of their own (newfolk.js) keep near it
  for (const [h, kind, act, say] of R.day) {
    // The nearest of its kind, by the way there, that isn't just here and that they haven't been to today; somebody quick goes further. On a big island the café, the store and the bar can be
    // a long way back: then it is whichever shop is near.
    const least = kind.startsWith('summit') || kind === 'view' ? R.gait * 110 : 30, most = Math.max(430, R.gait * 420), d = q => far(q, from), mine = R.own?.[kind], indoors = !!mine || ['cafe', 'store', 'bar', 'station'].includes(kind);
    const own = ((mine ?? KINDS[kind])?.() ?? []).filter(Boolean).filter(q => indoors || d(q) > least || !last), near = q => q.filter(o => d(o) < most).sort((a, b) => d(a) - d(b));
    const list = [...near(own.filter(q => indoors || !used.some(o => far(o, q) < 40))).slice(0, 4), ...near(mine ? [] : indoors ? town.filter(q => d(q) > 25) : own).slice(0, 3)], spare = LOOSE.includes(kind) || (['water', 'summit2'].includes(kind) && !['skim', 'fish'].includes(act)) ? near(ANY().filter(q => d(q) > 45 && !used.some(o => far(o, q) < 40))).slice(0, 6) : [];
    let best = null;
    for (const at of [...list, ...spare]) {
      if (best && (spare.includes(at) || best.long < Math.max(260, d(at) * 1.3))) break;                                     // nothing further off is going to beat it
      const s = yield* spotBy(at, taken, 1.6, keep), spot = s && { x: s[0], z: s[1] }, w = spot && (last ? yield* wayTo(last, spot) : { long: d(at) });
      if (w && w.long < most * 1.35 && !(best?.long <= w.long)) best = { at, spot, long: w.long };       // only somewhere there is a way to
    }
    if (!best) { p.lost.push(kind); continue; }
    const { at, spot } = best;
    p.stops.push({ h, act, say, ref: kind, ...spot, face: facing(spot.x, spot.z, at, act, h), name: at.name, long: best.long }); taken.push(spot); used.push(at); from = at; last = spot;
  }
}

// The hour for people to go by where the sky's is held still, as in Story mode: on from it and back again, by day or by evening as it was, so that they are never all stood at one place for good.
export function during(held, hours) {
  const [lo, hi] = held < 16 ? [Math.min(held, 8), 16.5] : [Math.min(held, 16.5), Math.max(held, 21)], u = (held - lo + hours) % (2 * (hi - lo));
  return lo + Math.min(u, 2 * (hi - lo) - u);
}

// keep: [[x, z, metres]]: where none of them is to stop.
export function createRoutines({ still = () => false, hidden = () => false, keep = [] } = {}) {
  const all = [], jobs = [], taken = [], ways = new Map(), told = [];
  if (ON) {
    for (const a of locals()) if (DAYS[MAP_ID]?.[a.id]) { const p = being(a.id, a.who, 'local', { x: a.x, z: a.z, face: a.facing, area: a, home: { x: a.x, z: a.z, face: a.facing } }); taken.push({ x: a.x, z: a.z }); all.push(p); jobs.push(findLocal(p, a, taken, keep)); }
    for (const R of REGULARS) { const p = being(R.id, R.name, 'regular', { ...R, pace: R.gait, gone: true }); delete p.day; all.push(p); jobs.push(findRegular(p, R, taken, keep)); }
    for (const R of folkHere()) { const p = being(R.id, R.name, 'regular', { ...R, pace: R.gait, gone: true, from: R.here() }); delete p.day; all.push(p); jobs.push(findRegular(p, { ...R, from: p.from }, taken, keep)); }      // last, so nobody else's day is any different
  }
  // A few jobs' worth of looking, no longer than ms.
  function work(ms = 1) {
    if (!jobs.length) return false;
    const t = performance.now();
    while (jobs.length && performance.now() - t < ms) if (jobs[0].next().done) jobs.shift();
    return jobs.length > 0;
  }
  // The way from stop i to stop j of p's: undefined while it is being looked for, null if there is none.
  function way(p, i, j) {
    const k = `${p.id}:${i}:${j}`;
    if (!ways.has(k)) { ways.set(k, undefined); jobs.push((function* () { ways.set(k, (yield* wayTo(p.stops[i], p.stops[j])) ?? null); })()); }
    return ways.get(k);
  }
  const due = (p, h) => { let i = p.stops.length - (p.stops.at(-1)?.trip ? 2 : 1); for (let k = 0; k < p.stops.length; k++) if (h >= p.stops[k].h) i = k; return i; };
  const abed = (p, h) => p.role === 'regular' && (h < p.stops[0].h || h > 23.2);
  const stand = (p, i) => { const s = p.stops[i]; Object.assign(p, { i, to: null, way: null, s: 0, k: 0, t: 0, rest: 0, with: 0, x: s.x, z: s.z, face: s.face }); };
  let was = null;
  // dt seconds go by. you: { x, z }. Returns what happened: { kind: 'off' | 'there' | 'seen', p, stop, along }.
  function step(dt, h, you = { x: 1e9, z: 1e9 }) {
    const jump = was === null || Math.abs(wrap((h - was) / 24 * Math.PI * 2)) > 0.2, out = told.splice(0);     // the clock went on by most of an hour or more (slept, or just loaded)
    was = h;
    for (const p of all) {
      if (!p.ready || p.held) continue;
      const near = far(p, you), late = due(p, h), want = p.trip != null ? p.trip : p.begun && !p.stilled && !jump && !p.gone && p.role === 'regular' ? Math.min(late, p.i + 1) : late;     // a walker misses nothing out: they are late for the rest of it instead
      // Kept in (`still`): home, or gone, once nobody can see it happen. They come out again the same way.
      if (still(p) && (p.stilled || !p.begun || near > 60 || hidden())) { if (!p.stilled && p.home) { stand(p, Math.max(0, p.stops.findIndex(s => s.home))); Object.assign(p, p.home); } if (!p.home) p.gone = true; p.stilled = true; continue; }
      if (p.stilled && near < 60 && p.home && !hidden()) continue;
      // Come to while you are looking on: a local is at home and sets off from there, and a walker waits till you have gone by.
      if (!p.begun && !hidden() && (p.home ? near : far(p.stops[want], you)) < 60) { const i = p.stops.findIndex(s => s.home); if (i >= 0) { p.begun = true; stand(p, i); p.t = STAY; } continue; }
      if (p.trip == null && p.stops.at(-1)?.trip) untrip(p);
      if (p.stilled || !p.begun || (jump && near > 60 && far(p.stops[want], you) > 60)) { p.stilled = false; p.begun = true; stand(p, want); p.gone = abed(p, h); p.t = STAY; continue; }
      if (p.gone) { if (!abed(p, h) && far(p.stops[want], you) > 45) { p.gone = false; stand(p, want); } continue; }
      if (p.hold > 0) { p.hold -= dt; p.t += dt; if (p.way) continue; }
      if (p.way) {
        // Now and then they stop for a look round: nobody here walks anywhere just to get there.
        if (p.rest > 0) { p.rest -= dt; continue; }
        const v = p.pace * (p.lag ?? 1), s0 = p.s;
        p.s += v * dt; along(p);
        if (near < ALONG) p.with += v * dt;
        const every = p.pace > 2 ? 190 : 62;
        if (Math.floor((p.s + p.seed) / every) > Math.floor((s0 + p.seed) / every) && p.way.long - p.s > 12) { p.rest = 3.5 + (p.s * 7 % 1) * 4; p.looks = (p.looks ?? 0) + 1; }
        if (p.s >= p.way.long) { const w = p.with / p.way.long, long = p.way.long; stand(p, p.to); out.push({ kind: 'there', p, stop: p.stops[p.i], long, along: w > 0.7 && long > 45 }); }
        continue;
      }
      p.t += dt;
      if (near < SEEN && p.t > 2) { const s = p.stops[p.i]; if (!s.home) out.push({ kind: 'seen', p, stop: s, n: p.i }); }
      if (want !== p.i && p.stops[want].x === p.x && p.stops[want].z === p.z) { p.i = want; p.face = p.stops[want].face; continue; }    // the same spot, something else to do there
      if (want === p.i || p.t < STAY) { if (p.role === 'regular' && p.i === p.stops.length - 1 && abed(p, h) && near > 45) p.gone = true; continue; }
      const w = way(p, p.i, want);
      if (w === undefined) continue;
      if (w === null) { p.i === want || stand(p, p.i); p.t = -60; continue; }                                                          // no way there: they stay where they like it
      Object.assign(p, { to: want, way: w, s: 0, k: 0, rest: 0, with: 0, seed: (p.id.length * 37 + p.i * 11) % 50 });
      out.push({ kind: 'off', p, stop: p.stops[want], from: p.stops[p.i], long: w.long });
    }
    return out;
  }
  // Off somewhere else because they asked you along (comealong.js): one more stop, last in the list, with no hour, there till they are let go (home) and back at their own round. s.way: how they get there.
  const untrip = p => { const n = p.stops.findIndex(s => s.trip); if (n >= 0 && p.i !== n && p.to !== n && p.trip == null) { p.stops.splice(n, 1); for (const k of [...ways.keys()]) if (k.startsWith(`${p.id}:`) && k.split(':').slice(-2).includes(String(n))) ways.delete(k); } };
  function trip(p, s) { untrip(p); const n = p.stops.length; if (p.stops[n - 1].trip) return false; p.stops.push({ ...s, h: NaN }); ways.set(`${p.id}:${p.i}:${n}`, s.way); p.trip = n; p.t = Math.max(p.t, STAY); return true; }
  const by = id => all.find(p => p.id === id) ?? null;
  // What they are at just now, said to somebody who asks: at a stop its own line, on the way where they are off to.
  const says = p => p.way ? null : p.stops[p.i]?.say || null;
  return { all, step, work, wayTo, trip, there: p => p.trip != null && p.i === p.trip && !p.way, arrive: p => stand(p, p.trip), home: p => { p.trip = null; p.t = Math.max(p.t, STAY); }, back(p, you) { const n = p.stops[p.trip]?.i; this.home(p); if (p.stops[n] && !p.stops[n].trip && far(p.stops[n], you) > 90) stand(p, n); }, by, says, way, due, regulars: () => all.filter(p => p.role === 'regular'), near: (x, z, d) => all.find(p => p.role === 'regular' && p.ready && !p.gone && Math.hypot(p.x - x, p.z - z) < d) ?? null,
    // One more of them, for anybody who wants a walker of their own: { id, name, pace?, ... , stops: [{ h, x, z, face, act, say, name }] } on ground that is already good.
    add(q) { const p = being(q.id, q.name, 'regular', { pace: WALK, gone: true, ...q, ready: q.stops.length > 1 }); if (ON) all.push(p); return p; } };
}
