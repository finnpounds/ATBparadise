// The light rooms from outside (Finn, 2026-12-28: "You should be able to ride up on the little Torellian structures and like do little tricks on them and stuff. Like they're just like hard hitboxes now."):
// how high the top of each is, wherever you are on it, so that a bike rolls over it as it is drawn. The hills of turf and the vaults' earth were there to be ridden; the rooms with plain walls have a bank of
// earth up to the roof on the side with the most ground to spare (lightbanks.js, found by `BANKS=1 node tools/lightspots.mjs`), the ring's bank runs out further, a well and a court have one round their foot.
// It is there only for whoever is up on it or coming up it: inside, under a roof, nothing is different, and a hole in a roof has glass over it, seen from above. The land itself is as it was.
// No rendering: lightworksMesh.js draws the same shapes from the same functions. In a piece's own frame, metres over its floor, unless it says otherwise.
import { KINDS, WORKS, VAULT, MOUND, BANKED, turfAt, planOf, insideOf, along, beside, wingOf, frontOf, STEPPED } from './lightworks.js';
import { BANKS } from './lightbanks.js';
import { ready } from './grind.js';

const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SUNK = 0.12;                             // m: how far under the ground a bank's edge goes, so that it comes out of it with no step
export const WELL = { h: 2.4, lip: 0.6, L: 5 }, COURT = { h: 2.3, run: 2.3, shelf: 0.7 }, RING = 1.6;      // how high the earth is round a well, how wide the stone at its head, how far out it goes; round a court, and how far out for each metre up, past a level bit by its rim; a ring's bank before it was drawn out
const roofed = o => !KINDS[o.k].bare && !KINDS[o.k].hill && o.k !== 'ride' && o.k !== 'well';
const into = (o, v) => o.k === 'nest' ? clamp((v + o.D) / (2 * o.D), 0, 1) : 0;      // a nest's roof comes down and in toward its window
export const roofTop = (o, v) => KINDS[o.k].H + 0.34 - into(o, v) * STEPPED.down;
const sideAt = (o, v) => o.W - into(o, v) * STEPPED.in;

// Its banks: { a: the way it goes out, in its own frame; w: half its width, s: how far its shoulders go beyond that, L: how far out it runs }.
export const banksOf = o => o.banks ??= !roofed(o) ? [] : [...(o.k === 'lookout' || o.k === 'nest' ? [-1, 1].map(e => ({ a: e * Math.PI / 2, w: o.D - 1.1, s: 1, L: BANKED })) : []).filter(b => !(BANKS[o.id]?.a && Math.sign(BANKS[o.id].a) === Math.sign(b.a))), ...(BANKS[o.id] ? [BANKS[o.id]] : [])];
export const bankEdge = (o, b, p) => planOf(o).length > 4 ? Math.sqrt(Math.max(0, o.W * o.W - p * p)) : Math.abs(Math.sin(b.a)) > 0.5 ? sideAt(o, -p * Math.sin(b.a)) : o.D;
// d metres out from the wall along a bank and p across it, on ground g high.
export function bankAt(o, b, d, p, g) {
  const v = Math.abs(Math.sin(b.a)) > 0.5 ? -p * Math.sin(b.a) : 0, up = roofTop(o, v), f = (1 - clamp(d / b.L, 0, 1)) ** 1.35 * (1 - soft(b.w, b.w + b.s, Math.abs(p))), low = g - SUNK;
  return low + Math.max(0, up - low) * f;
}
const doorway = (u, v) => Math.abs(Math.atan2(u, v));      // how far round from the middle of its front
export const ringOut = (o, a) => lerp(RING, BANKS[o.id]?.L ?? RING, soft(0.3, 0.9, a));
export const ringAt = (o, r, a, g) => { const H = KINDS.ring.H, low = g - SUNK; return low + (H - low) * (1 - clamp((r - o.W) / ringOut(o, a), 0, 1)) ** 1.5; };
export const wellAt = (o, r, a, g) => { const L = BANKS[o.id]?.L ?? 0, low = g - SUNK; return L ? low + Math.max(0, WELL.h - low) * (1 - clamp((r - o.W - WELL.lip) / L, 0, 1)) ** 1.35 * soft(0.45, 0.95, a) : -99; };
export const courtBank = v => Math.min(KINDS.court.top(v) - 0.02, COURT.h);
export const courtAt = (o, r, v0, g) => { const k = BANKS[o.id]?.L ?? 0, h = courtBank(v0), low = g - SUNK; return k ? low + Math.max(0, h - low) * (1 - clamp((r - o.W - COURT.shelf) / Math.max(0.9, h * COURT.run * k), 0, 1)) ** 1.35 : -99; };
// The turf of a hill, and the stone along the top of the front round its door.
function hillAt(o, u, v, bare) {
  const K = KINDS[o.k], R = K.hill.r, r = Math.hypot(u, v), wing = wingOf(K), front = frontOf(o), f = v > 0 || !K.through ? v : -v; if (r >= R) return null;
  if (Math.abs(u) < wing && f > front) return null;
  const k = R / Math.max(r, 0.01), y = turfAt(K, r, bare(u * k, v * k) - SUNK);
  if (Math.abs(u) < wing && f > front - 1.3) return Math.max(y, lerp(y, o.brow?.[v > 0 ? 0 : 1] ?? y, soft(front - 1.3, front - 0.5, f)));
  return y;
}
// How high the stone over its door stands: a hand over the turf behind it.
export const browOf = (o, s, bare) => { const K = KINDS[o.k], R = K.hill.r, v = s * (frontOf(o) - 0.5); return Math.max(...[-1, -0.5, 0, 0.5, 1].map(t => { const u = t * wingOf(K), r = Math.hypot(u, v); return turfAt(K, r, bare(u * R / r, v * R / r) - SUNK); })) + 0.1; };

// ---- A vault, at its i-th station: a metres off its middle on side k, over the ground's height g there; over the tread. ----
const wave = (o, i) => 0.5 + 0.5 * Math.sin(i * 0.31 + o.x) * Math.cos(i * 0.13 + o.z);
export function moundOf(o, i, k) {              // where the earth against it starts, how high, and where it ends
  const q = o.S[i], n = o.S.length, w = q.w[k] + VAULT.T + 0.04, foot = Math.min(q.g[k], q.y + 1.7) - q.y - 0.8, m = Math.min(1, Math.min(i, n - 1 - i) / 6), s = m * m * (3 - 2 * m), T = lerp(0.12, 0.76, s) * Math.PI / 2;
  return { from: VAULT.slit + (w - VAULT.slit) * Math.cos(T) ** 0.75, top: foot + (VAULT.H + VAULT.T + 0.04 - foot) * Math.sin(T) ** 0.92, to: q.w[k] + VAULT.T + lerp(MOUND[0], MOUND[1], wave(o, i + k * 40)), m };
}
export const moundAt = (M, t, g) => Math.max(lerp(M.top, g - SUNK, t ** (1.2 + 0.5 * M.m) * (1.25 - 0.25 * t)), g - SUNK);
function vaultAt(o, i, k, a, g) {
  const q = o.S[i], w = q.w[k] + VAULT.T, foot = Math.min(q.g[k], q.y + 1.7) - q.y - 0.8, top = VAULT.H + VAULT.T, M = moundOf(o, i, k); let y = -99;
  if (a <= VAULT.slit) y = top; else if (a < w) y = foot + (top - foot) * (1 - ((a - VAULT.slit) / (w - VAULT.slit)) ** (8 / 3)) ** 0.46;
  if (a > M.from && a < M.to) y = Math.max(y, moundAt(M, (a - M.from) / (M.to - M.from), g));
  return y;
}

export const bankLong = o => BANKS[o.id]?.L ?? 0;
let BARE = null;                               // the ground's height, floors and all left out
// How high the top of one is at (x, z), as the world has it, or null where it has none.
export function topAt(o, x, z) {
  const g = BARE(x, z);
  if (o.k === 'ride') {
    const w = along(o, x, z, 11); if (!w || w.past) return null; const q = o.S[w.i], f = (x - q.x) * Math.sin(q.h) + (z - q.z) * Math.cos(q.h), j = clamp(w.i + (f > 0 ? 1 : -1), 0, o.S.length - 1), k = w.u > 0 ? 1 : 0, a = Math.abs(w.u), p = o.S[j], t = Math.min(1, Math.abs(f) / (Math.hypot(p.x - q.x, p.z - q.z) || 1));
    const y = q.y + vaultAt(o, w.i, k, a, g - q.y), y2 = p.y + vaultAt(o, j, k, a, g - p.y); return Math.min(y, y2) < -50 + Math.min(q.y, p.y) ? (Math.max(y, y2) > g + 0.6 || Math.max(y, y2) < g - 1 ? null : Math.max(y, y2)) : lerp(y, y2, t);
  }
  const K = KINDS[o.k], [u, v] = o.F.in(x, z), r = Math.hypot(u, v), h = g - o.y; let y = null;
  if (K.hill) y = hillAt(o, u, v, (a, b) => BARE(...o.F.out(a, b)) - o.y);
  else if (o.k === 'ring') { if (r > planOf(o)[0].reduce((a, b) => Math.hypot(a, b)) - 0.04 && !(Math.abs(u) < K.front.gap && v > 0)) y = r <= o.W ? K.H : r < o.W + ringOut(o, doorway(u, v)) ? ringAt(o, r, doorway(u, v), h) : null; }
  else if (o.k === 'well') { if (r > o.W && r < o.W + WELL.lip + (BANKS[o.id]?.L ?? 0)) y = wellAt(o, r, doorway(u, v), h); }
  else if (o.k === 'court') { const V = v / r * o.W, R = o.W - K.T; if (r > R - 0.04 && !(v > 0 && Math.abs(u / r * R) < K.front.gap)) y = r <= o.W ? K.top(v / r * R) : r < o.W + COURT.shelf + COURT.h * COURT.run ? courtAt(o, r, V, h) : null; }
  else {
    if (planOf(o).length > 4 ? r <= o.W : Math.abs(u) <= sideAt(o, v) && Math.abs(v) <= o.D) return o.y + roofTop(o, v);
    for (const b of banksOf(o)) { const s = Math.sin(b.a), c = Math.cos(b.a), q = u * s + v * c, p = u * c - v * s, d = q - bankEdge(o, b, p); if (q > 0 && d >= -0.01 && d < b.L && Math.abs(p) < b.w + b.s) y = Math.max(y ?? -99, bankAt(o, b, d, p, h)); }
  }
  return y === null || y < -50 ? null : o.y + y;
}
// Is it earth there, rather than stone or plaster?
const earthen = (o, x, z) => { if (o.k === 'ride') { const w = along(o, x, z, 11); return !!w && Math.abs(w.u) > moundOf(o, w.i, w.u > 0 ? 1 : 0).from; } const [u, v] = o.F.in(x, z); return !!KINDS[o.k].hill || o.k === 'lookout' || o.k === 'nest' || (planOf(o).length > 4 ? Math.hypot(u, v) > o.W + (o.k === 'well' ? WELL.lip : 0) : Math.abs(u) > o.W || Math.abs(v) > o.D); };

// ---- What the world asks (world.js, setTops). feetAt tells it where somebody is: whose top they are on or beside. ----
const OVER = 0.5;                              // m under the top you may be and still be on it
export const tops = {
  near(y, x, z) {
    for (const o of WORKS) if (Math.abs(x - o.x) < o.far && Math.abs(z - o.z) < o.far) { const t = topAt(o, x, z); return t !== null ? y < t - OVER ? null : { o, y, x, z, on: true } : o.k !== 'ride' && insideOf(o, ...o.F.in(x, z), KINDS[o.k].T) ? null : { o, y, x, z, on: false }; }
    return null;
  },
  // From beside it, only as much as you could be rolling onto: no roof overhead, no wall's top.
  top(n, x, z) { if (Math.abs(x - n.o.x) > n.o.far || Math.abs(z - n.o.z) > n.o.far) return null; const t = topAt(n.o, x, z); return t === null || !n.on && t - n.y > 0.3 + 1.15 * Math.hypot(x - n.x, z - n.z) ? null : t; },
  surface(n, x, z) { const t = tops.top(n, x, z); return t === null || t < BARE(x, z) + 0.03 ? null : earthen(n.o, x, z) ? 'dirt' : 'road'; },
};
// Are you under it, or in it, rather than up on top?
export const isUnder = (o, x, z, y) => { const t = topAt(o, x, z); return t === null || y < t - OVER; };

// ---- Along its edges there is stone to grind and stall on (grind.js). Each a list of points in the world. ----
export function edgesOf(o) {
  const out = [], K = KINDS[o.k], put = (l, w) => { if (l.length > 1) out.push({ pts: l, w }); }, at = (u, v, y) => { const [x, z] = o.F.out(u, v); return [x, o.y + y, z]; };
  const round = (r, y, ok, n = 60, w = 0.15) => { let l = [], first = null; for (let i = 0; i <= n; i++) { const a = -Math.PI + i / n * Math.PI * 2, u = Math.sin(a) * r, v = Math.cos(a) * r; if (ok(a, u, v)) l.push(at(u, v, typeof y === 'function' ? y(u, v) : y)); else { if (l.length) { first ??= l; put(l, w); } l = []; } } if (l.length) { const q = out[0]; if (q && ok(Math.PI, 0, -r) && first === q.pts) q.pts.unshift(...l.slice(0, -1)); else put(l, w); } };      // (what crosses the back is one line)
  if (o.k === 'ride') { for (const e of [-1, 1]) put(o.S.filter((_, i) => i % 2 === 0).map(q => { const [x, z] = beside(q, e * (VAULT.slit + 0.1)); return [x, q.y + VAULT.H + VAULT.T, z]; }), 0.1); }
  else if (K.hill) { for (const s of K.through ? [1, -1] : [1]) { const w = wingOf(K), f = s * (frontOf(o) - 0.12); put([at(-w, f, o.brow[s > 0 ? 0 : 1]), at(w, f, o.brow[s > 0 ? 0 : 1])], 0.15); } }
  else if (o.k === 'ring') round(6.12, K.H, (a, u, v) => !(v > 0 && Math.abs(u) < K.front.gap + 0.1));
  else if (o.k === 'well') { if (BANKS[o.id]) round(o.W + WELL.lip - 0.15, WELL.h, a => Math.abs(a) > 0.97); }
  else if (o.k === 'court') round(o.W - K.T / 2, (u, v) => K.top(v * (o.W - K.T) / (o.W - K.T / 2)), (a, u, v) => !(v > 0 && Math.abs(u) < K.front.gap + 0.12), 80, 0.2);
  else if (planOf(o).length > 4) round(o.W - 0.12, roofTop(o, 0), a => !banksOf(o).some(b => Math.abs(Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a))) < Math.asin(Math.min(1, (b.w + b.s * 0.4) / o.W))));
  else for (const [a, L, R] of [[0, o.W, o.D], [Math.PI / 2, o.D, o.W], [Math.PI, o.W, o.D], [-Math.PI / 2, o.D, o.W]]) {
    const b = banksOf(o).find(b => Math.abs(Math.sin((b.a - a) / 2)) < 0.1), s = Math.round(Math.sin(a)), c = Math.round(Math.cos(a)); if (o.k === 'nest' && s) continue; const wide = o.k === 'nest' ? sideAt(o, c * o.D) : L, cut = b ? b.w + b.s * 0.4 : 0;
    for (const [p0, p1] of b ? [[-wide, -cut], [cut, wide]] : [[-wide, wide]]) if (p1 - p0 > 1.2) put([p0 + 0.05, p1 - 0.05].map(p => { const q = R - 0.12, u = q * s + p * c, v = q * c - p * s; return at(u, v, roofTop(o, v)); }), 0.15);
  }
  return out;
}

// How far out from its middle its earth may go, for trees to stand clear of: lines as clearLanes takes them.
export function roomFor(o) {
  const l = [], b = BANKS[o.id]; if (!b) return l;
  if (o.k === 'ring' || o.k === 'well' || o.k === 'court') l.push([o.x, o.z, o.x, o.z, o.W + (o.k === 'court' ? COURT.shelf + COURT.h * COURT.run * b.L : b.L + (o.k === 'well' ? WELL.lip : 0)) + 0.8]);
  else { const s = Math.sin(b.a), c = Math.cos(b.a), E = Math.abs(s) > 0.5 && planOf(o).length < 5 ? o.W : o.D; for (const p of [-1, 0, 1]) { const q = p * Math.max(0, b.w - 0.4), at = n => o.F.out(s * n + c * q, c * n - s * q); l.push([...at(0), ...at(E + b.L + (p ? 0 : 5)), p ? 1.9 : 1.4]); } }      // (and a little beyond, to come at it)
  return l;
}
// Once they stand: the world is told of their tops, what is solid of them lets by whoever is up there, and their edges are there to grind.
export function layRoofs(world) {
  BARE = (x, z) => world.height(x, z, false);
  for (const o of WORKS) {
    const b = BANKS[o.id]; o.far = o.k === 'ride' ? o.R + 12 : (KINDS[o.k].hill?.r ?? Math.max(o.W, o.D)) + (b?.L ?? 0) * (o.k === 'court' ? COURT.h * COURT.run : 1) + 5;
    if (KINDS[o.k].hill) o.brow = (KINDS[o.k].through ? [1, -1] : [1]).map(s => browOf(o, s, (u, v) => BARE(...o.F.out(u, v)) - o.y));
  }
  world.setTops(tops);
  for (const o of WORKS) for (const e of edgesOf(o)) { const g = ready({ kind: 'ledge', light: o.id, w: e.w, pts: e.pts }); g.boxes = new Set(g.pts.flatMap((p, i) => { const q = g.pts[i + 1] ?? p; return world.solidsBy((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, 1.2); })); world.GRINDS.push(g); }
}
