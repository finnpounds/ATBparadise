// The small things out in the country on Homespoke, as sizes and places, no rendering: how big each is, what of it is solid, what can be stood on and
// sat on, and where Lantern Wood's lanterns hang. homeCountry.js draws them from the same numbers; floors.js and check.mjs can read this without three.
//
// Each is a function of what the map says about the thing (`o`), in its own frame: the origin on the ground at its middle, its front toward +z, metres.
// solids: { x, z, w, d, h }. floors: { x, z, w, d, y }, each step a floor of its own, none over 0.25 m above the last. seats: { x, y, z, face }, y the
// top of the seat. A ground function `g(x, z)` is the land's height there, in that same frame, over the origin.
import { SMALL, bellsAlong } from './smallPlaces.js';

const flat = () => 0;
const rolls = seed => { let a = (seed * 2654435761 + 97) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// ---- the hot spring: a pool about 6.6 by 5.2 m, a gap in its stones at the front to get in by ----
export const POOL = { a: 2.75, b: 2.05, gap: 0.62 };
export const poolEdge = (t, out = 0) => { const k = 1 + 0.075 * Math.sin(2 * t + 0.8) + 0.06 * Math.sin(3 * t + 2.1); return [Math.sin(t) * (POOL.a * k + out), Math.cos(t) * (POOL.b * k + out)]; };     // t 0 is the front
export const poolTop = (g = flat) => { let y = 0; for (let i = 0; i < 24; i++) for (const r of [0, -1]) y = Math.max(y, g(...poolEdge(i / 24 * Math.PI * 2, r))); return y + 0.16; };        // the water, over the highest ground in it
const SOAKERS = [1.15, 1.85, 2.6, 3.45, 4.2, 4.95];
function hotSpring(o = {}, g = flat) {
  const top = poolTop(g), solids = [];
  for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < POOL.gap) continue; const [x, z] = poolEdge(t, 0.28); solids.push({ x, z, w: 0.7, d: 0.7, h: top + 0.3 }); }
  // Sat on the ledge under the water, up to their chests (at -0.72 a sitter was right under), looking across the pool.
  const seats = SOAKERS.map(t => { const [x, z] = poolEdge(t, -0.55); return { x, y: top - 0.36, z, face: Math.atan2(-x, -z + 0.4) }; });
  if (o.kit !== false) solids.push({ x: -3.75, z: 1.2, w: 0.25, d: 1.7, h: 1.3 });                             // the towel rail
  return { w: 8.4, d: 6.6, solids, seats, floors: [], water: top };
}

// ---- garden plots: six raised beds in a wattle fence, open at the front, a shed in the corner ----
export const PLOT = { w: 12, d: 8.4, gate: 1.7, bed: [2.7, 1.3], beds: [[-3.9, 1.9], [0, 1.9], [3.9, 1.9], [-3.9, -1.1], [0, -1.1], [3.4, -1.1]], shed: [4.55, -3.05, 1.9, 1.5] };
function gardenPlots() {
  const { w, d, gate, bed, beds, shed } = PLOT, X = w / 2, Z = d / 2, side = (w - gate) / 2;
  return { w, d, floors: [], seats: [{ x: -1.95, y: 0.44, z: -3.1, face: 0.35 }], solids: [
    { x: 0, z: -Z, w, d: 0.14, h: 0.95 }, { x: -X, z: 0, w: 0.14, d, h: 0.95 }, { x: X, z: 0, w: 0.14, d, h: 0.95 }, { x: -X + side / 2, z: Z, w: side, d: 0.14, h: 0.95 }, { x: X - side / 2, z: Z, w: side, d: 0.14, h: 0.95 },
    ...beds.map(([x, z]) => ({ x, z, w: bed[0], d: bed[1], h: 0.35 })), { x: shed[0], z: shed[1], w: shed[2], d: shed[3], h: 2.2 }, { x: 2.75, z: -3.3, w: 0.7, d: 0.7, h: 1 }, { x: -5.0, z: -3.35, w: 1.3, d: 1, h: 0.9 },
  ] };
}

// ---- the pharmacist's hedge: along x, its top dead level whatever the ground does ----
export const HEDGE = { length: 8, tall: 1.25, deep: 0.9 };
export function hedgeTop(o = {}, g = flat) { const L = o.length ?? HEDGE.length; let y = -9; for (let i = 0; i <= 8; i++) y = Math.max(y, g(L * (i / 8 - 0.5), 0)); return y + (o.tall ?? HEDGE.tall); }
const hedge = (o = {}, g = flat) => { const w = o.length ?? HEDGE.length; return { w, d: HEDGE.deep, floors: [], seats: [], solids: [{ x: 0, z: 0, w, d: HEDGE.deep, h: hedgeTop(o, g) }] }; };

// ---- over and through a fence that runs along x: you go along z. Leave a gap in the fence's own boxes as wide as `w`: these fill it. ----
export const STILES = {
  step: { w: 1.2, floors: [[0.62, 0.36, 0.24], [0.27, 0.36, 0.47], [0, 0.22, 0.68], [-0.27, 0.36, 0.47], [-0.62, 0.36, 0.24]] },
  ladder: { w: 1.2, floors: [[1.18, 0.3, 0.24], [0.88, 0.3, 0.48], [0.58, 0.3, 0.72], [0, 0.88, 0.95], [-0.58, 0.3, 0.72], [-0.88, 0.3, 0.48], [-1.18, 0.3, 0.24]] },
};
function stile(o = {}) {
  const S = STILES[o.kind ?? 'step'];
  return { w: S.w, d: 2.4, seats: [], floors: S.floors.map(([z, d, y]) => ({ x: 0, z, w: 0.86, d, y })), solids: [{ x: -0.56, z: 0, w: 0.14, d: 0.3, h: 1.4 }, { x: 0.56, z: 0, w: 0.14, d: 0.3, h: 1.4 }] };
}
// A field gate `w` between its posts, hung on the -x one. It stands open, swung right back out of the way (+z), unless `shut`; what is solid is as it stands.
function gate(o = {}) {
  const w = o.w ?? 3.2, posts = [-1, 1].map(e => ({ x: e * (w / 2 + 0.11), z: 0, w: 0.24, d: 0.24, h: 1.45 }));
  return { w: w + 0.5, d: 0.3, floors: [], seats: [], solids: [...posts, o.shut ? { x: 0, z: 0, w, d: 0.12, h: 1.25 } : { x: -w / 2 + 0.04, z: w / 2, w: 0.12, d: w - 0.1, h: 1.25 }] };
}

// ---- the bench on Sundown Field: it looks along +z. Three can sit ----
const sundownBench = () => ({ w: 2.5, d: 0.8, floors: [], solids: [{ x: 0, z: 0, w: 2.5, d: 0.6, h: 0.95 }], seats: [-0.62, 0, 0.62].map(x => ({ x, y: 0.46, z: 0.04, face: 0 })) });

// ---- Lantern Wood ----
// Where they hang, along a trail `pts` ([x, z, x, z, ...], `half` its half width): over it from a cord between two trees (or a tall post, where there is no tree), else on
// a stick lashed to a tree beside it, else on a bent pole. trees: [x, z, size, kind] near by, kind 1 a broadleaf (the others have boughs in the way). clear(x, z):
// whether a pole may stand there. Each: { kind, x, z, n: [x, z] across the trail, ... }, first to last the way the trail runs.
export function lanternSpots(pts, { half = 0.8, trees = [], clear = () => true, seed = 5, every = 12.5, skip = [] } = {}) {
  const r = rolls(seed), out = [], at = [0]; for (let i = 2; i < pts.length; i += 2) at.push(at.at(-1) + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  const L = at.at(-1); let k = 1, corded = -99, side = 1; const used = new Set();
  for (let s = 9; s < L - 6; s += every * (0.8 + 0.4 * r())) {
    while (at[k] < s) k++;
    const i = 2 * k, t = (s - at[k - 1]) / (at[k] - at[k - 1] || 1), dx = pts[i] - pts[i - 2], dz = pts[i + 1] - pts[i - 1], l = Math.hypot(dx, dz) || 1, u = [dx / l, dz / l], n = [-u[1], u[0]], x = pts[i - 2] + dx * t, z = pts[i - 1] + dz * t, turn = r();
    if (skip.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue;
    const near = trees.filter(q => q[3] === 1 && q[2] > 0.75 && !used.has(q) && Math.hypot(q[0] - x, q[1] - z) < 7).map(q => ({ q, a: (q[0] - x) * n[0] + (q[1] - z) * n[1], v: (q[0] - x) * u[0] + (q[1] - z) * u[1] }));
    const ok = q => Math.abs(q.a) > half + 0.6 && Math.abs(q.a) < 5.6 && Math.abs(q.v) < 4, by = (p, q) => Math.abs(p.a) + Math.abs(p.v) - Math.abs(q.a) - Math.abs(q.v);
    const A = near.filter(q => ok(q) && q.a > 0).sort(by)[0], B = near.filter(q => ok(q) && q.a < 0).sort(by)[0];
    if (s - corded > every * 1.9 && !(A && B && Math.abs(A.v - B.v) > 4.2)) {
      const end = (T, e) => { if (T) return [T.q[0], T.q[1]]; const px = x + n[0] * e * (half + 1.35), pz = z + n[1] * e * (half + 1.35); return clear(px, pz) && !trees.some(q => Math.hypot(q[0] - px, q[1] - pz) < 0.8) ? [px, pz] : null; }, a = end(A, 1), b = end(B, -1);      // a post where there is no tree for it
      if (a && b) { corded = s; for (const T of [A, B]) if (T) used.add(T.q); const w = Math.hypot(a[0] - b[0], a[1] - b[1]); out.push({ kind: 'cord', x, z, n, a, b, posts: [!A, !B], lamps: Math.max(3, Math.min(6, Math.round(w / 1.6))), roll: turn }); continue; }
    }
    const T = [A, B].filter(q => q && Math.abs(q.a) < half + 2.1).sort(by)[0];
    if (T) { used.add(T.q); out.push({ kind: 'bough', x: T.q[0], z: T.q[1], thick: 0.2 * T.q[2], n: n.map(v => -v * Math.sign(T.a)), roll: turn }); continue; }
    for (const e of [side, -side]) { const px = x + n[0] * e * (half + 0.95), pz = z + n[1] * e * (half + 0.95); if (!clear(px, pz) || trees.some(q => Math.hypot(q[0] - px, q[1] - pz) < 0.7)) continue; out.push({ kind: 'pole', x: px, z: pz, n: n.map(v => -v * e), roll: turn }); side = -e; break; }
  }
  return out;
}
const lanternWood = (o = {}) => ({ floors: [], seats: [], solids: (o.spots ?? []).flatMap(s => s.kind === 'pole' ? [[s.x, s.z]] : s.kind === 'cord' ? [s.a, s.b].filter((_, i) => s.posts?.[i]) : []).map(([x, z]) => ({ x, z, w: 0.12, d: 0.12, h: 2.4 })) });
// The same for a trail by name on the map being played, worked out once: whoever asks first is after the last tree has been felled for a path (floors.js).
const hung = new Map();
export function lanternsAlong(world, name, more) {                 // (`more.pts`: a way that is no trail of the map's, src/outPlaces.js)
  if (hung.has(name)) return hung.get(name);
  const spots = [];
  for (const p of more?.pts ? [more] : world.PATHS) if (p === more || p.name === name) {
    const q = p.pts, box = [Infinity, -Infinity, Infinity, -Infinity]; for (let i = 0; i < q.length; i += 2) { box[0] = Math.min(box[0], q[i]); box[1] = Math.max(box[1], q[i]); box[2] = Math.min(box[2], q[i + 1]); box[3] = Math.max(box[3], q[i + 1]); }
    const trees = world.TREES.filter(t => t[0] > box[0] - 8 && t[0] < box[1] + 8 && t[1] > box[2] - 8 && t[1] < box[3] + 8);
    spots.push(...lanternSpots(q, { half: p.half, every: p.every, trees, clear: (x, z) => !world.blocked(x, z) && !['dirt', 'gravel', 'road', 'water'].includes(world.surfaceAt(x, z)) }));
  }
  hung.set(name, spots);
  return spots;
}

// Those with something to do at them are in smallPlaces.js. LAID: the ones laid along a trail, in the world's own metres; everything else stands at a spot.
export const PLOTS = { lanternWood, sundownBench, hotSpring, gardenPlots, hedge, stile, gate, ...SMALL };
export const LAID = { lanternWood: (world, o) => lanternsAlong(world, o.along, o.pts && { pts: o.pts, half: o.half, every: o.every }), bellFence: (world, o) => bellsAlong(world, o.along, { from: o.from, side: o.side, at: o.at }) };

// Puts a thing's solid boxes in the world, or takes them out again: a bench that isn't there must not stop a bike. The answer is called with true or false.
export function solidly(world, x, z, a, solids) {
  const s = Math.sin(a), c = Math.cos(a); let there = false;
  return yes => { if (!!yes === there) return; there = !!yes; for (const o of solids) if (there) world.ownSolids(null, x, z, a, [o]); else world.dropSolid(x + o.x * c + o.z * s, z - o.x * s + o.z * c); };
}
// One of them put down in the world at x, z, looking along `a`: its sizes there, the land under it, and stand(yes) for its boxes, the same one for whoever asks
// (floors.js first, then whoever draws it), so what is hidden and what can be ridden into never differ.
export const groundAt = (world, x, z, a = 0) => { const s = Math.sin(a), c = Math.cos(a), y = world.height(x, z, false); return (u, v) => world.height(x + u * c + v * s, z - u * s + v * c, false) - y; };
const put = new Map();
export function plotAt(world, k, x, z, a = 0, o = {}) {
  const key = [k, x, z, a].join(); if (put.has(key)) return put.get(key);
  const laid = LAID[k], ground = laid ? (u, v) => world.height(u, v, false) : groundAt(world, x, z, a), made = { ...o, ground, ...(laid && { spots: laid(world, o) }) }, size = PLOTS[k](made, ground), stand = solidly(world, x, z, a, size.solids);
  const p = { made, size, stand, x, z, s: Math.sin(a), c: Math.cos(a), k }; put.set(key, p); stand(!o.hidden);
  return p;
}
// No long grass or wildflowers there (meadow.js, flowers.js), `m` round it; nor before a bench, or whoever sits looks into a haystack.
export function onPlot(x, z, m = 0) {
  for (const p of put.values()) { if (LAID[p.k]) { if (p.k === 'bellFence' && p.made.spots.some(s => Math.abs(s.x - x) < 0.9 && Math.abs(s.z - z) < 0.9)) return true; continue; } const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, v = dx * p.s + dz * p.c; if (Math.abs(u) < p.size.w / 2 + m && v > -p.size.d / 2 - m && v < p.size.d / 2 + m + (p.k === 'sundownBench' ? 1.4 : 0)) return true; }
  return false;
}
