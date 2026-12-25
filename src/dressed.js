// The plain buildings of an island as real ones: clapboard and shingles, doors, windows, porches, chimneys, barns with big doors, a church with a
// steeple, cabins out in the woods (Finn, 2026-12-25, of Seven Owners: "the houses are a little blocky"). Looks only, and in the very box main.js would
// have drawn: the same place, size and colour, solid where it always was. Made with Homespoke's builder (Kit, homeMesh.js), one mesh a building; from far
// off they are plain boxes again, all in two draws.
//
// `ISLANDS` says which islands have it. What a building is comes from what the map already says of it (`kindOf`): its size, roof and colour, and what is
// kept in it. A shop with a `front` of its own (townMesh.js) keeps that and gets only walls and a roof here (`shell`).
import * as THREE from 'three';
import * as world from './world.js';
import { MAP_ID, SECOND, STORY_ID } from './maps.js';
import { Kit, rgb, dice, IRON, bench } from './homeMesh.js';
import { PAINT, ROOFS, CURTAINS, THINGS, bush, bed, dormer, portico } from './townhouses.js';

const ISLANDS = new Set(['bridges', 'fellsisland', 'wheelhouse', 'fourwinds']);
const CREAM = 0xefe9da, PLANK = 0x8a6f50, STEP = 0x9a958a, TIN = 0x7c8386;
const pick = (r, list) => list[(r() * list.length) | 0], here = (b, p, r = 0.6) => p && Math.abs(p[0] - b.x) <= b.w / 2 + r && Math.abs(p[1] - b.z) <= b.d / 2 + r;
const spread = (from, to, n) => Array.from({ length: n }, (_, i) => n < 2 ? (from + to) / 2 : from + (to - from) * i / (n - 1));

// A name over a door that the map doesn't have: only what is said of the place already (the hiding place "behind the library").
const NAMED = { fellsisland: { 4: 'Harbour Library' }, bridges: {} }[MAP_ID] ?? {};

function kindOf(b, n) {
  if (!ISLANDS.has(MAP_ID) || b.own || b.round || b.roof === 'flat' || !b.color) return null;
  if (b.front) return b.front.kind || b.front.brick || b.front.clock ? null : b.front.house ? 'house' : 'shell';
  if (b === world.STORE?.box || b === world.POST?.box) return 'counter';
  if (n === 3) return 'garage';
  const shop = world.WORKSHOPS.find(w => here(b, w.keeper, 4) && here(b, [w.x, w.z], 4));
  if (b.h > 2.5 * b.w) return 'steeple';
  if (shop?.kind === 'coop') return 'barnshop';
  if (shop?.kind === 'frames') return 'forge';
  if (shop && Math.max(b.w, b.d) > 6.5) return 'house';
  if (Math.max(b.w, b.d) <= 6.5) return 'cabin';
  if (world.BUILDINGS.some(q => q.h > 2.5 * q.w && Math.hypot(q.x - b.x, q.z - b.z) < 13)) return 'church';
  const c = rgb(b.color); if (c[0] > 2.2 * c[1] && b.h >= 6) return 'barn';
  if (b.h < 4.2) return 'cabin';
  return 'house';
}
// Which way its front looks: to whoever keeps shop there, or else to the nearest way, as its porch does (floors.js).
function faceOf(b, kind) {
  if (b.porch || b.front) { const [alongX, s] = world.facing(b); return alongX ? [0, s] : [s, 0]; }
  for (const q of [world.STORE, world.POST]) if (q?.box === b) return q.face;
  if (kind === 'garage') return world.GARAGE.face;
  const w = world.WORKSHOPS.find(w => here(b, w.keeper, 4) && here(b, [w.x, w.z], 4)); if (w?.face) return w.face;
  if (kind === 'church') { const t = world.BUILDINGS.find(q => q.h > 2.5 * q.w && Math.hypot(q.x - b.x, q.z - b.z) < 13); return Math.abs(t.x - b.x) > Math.abs(t.z - b.z) ? [Math.sign(b.x - t.x), 0] : [0, Math.sign(b.z - t.z)]; }
  const [alongX, s] = world.facing(b); return alongX ? [0, s] : [s, 0];
}

// ---- what they are made of. Each stands at its own middle, its front to +z: w across the front, d deep, h to the eaves ----
// A block with a roof, its ridge along the front (`gable` false) or out toward you (true).
const mass = (k, gable, { x0, x1, z0, z1, ...o }) => gable ? k.at(0, 0, 0, -Math.PI / 2, () => k.gable({ x0: z0, x1: z1, z0: -x1, z1: -x0, ...o })) : k.gable({ x0, x1, z0, z1, ...o });
// What hangs on a side or the back: fn(u) with u along the wall, seen from outside.
const wall = (k, side, at, fn) => k.at(side === 'l' ? -at : side === 'r' ? at : 0, 0, side === 'k' ? -at : side === 'f' ? at : 0, { l: -Math.PI / 2, r: Math.PI / 2, k: Math.PI, f: 0 }[side], fn);
// Upright battens over a boarded wall; top(u) is how high it goes there.
const battens = (k, u0, u1, y0, top, c, gap = 0.42) => { const n = Math.round((u1 - u0) / gap); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, t = top(u); if (t > y0 + 0.2) k.box(0.05, t - y0, 0.035, c, u, (y0 + t) / 2, 0.03, 'kud'); } };
// A name on a board: painted all on one sheet at the end (`names`).
const names = [];
const board = (k, text, y, z, w, h, bg, fg) => { k.box(w + 0.16, h + 0.14, 0.07, CREAM, 0, y, z + 0.03, 'k'); k.board = { text, at: k.where(0, y, z + 0.075), w, h, bg, fg }; };

function barnDoor(k, w, h, c, trim) {                  // two leaves on a rail, each with its cross
  k.box(w * 2 + 0.2, 0.09, 0.09, IRON, 0, h + 0.16, 0.12);
  for (const e of [-1, 1]) k.at(e * w / 4, 0, 0.05, 0, () => {
    const W = w / 2 - 0.03, y = h / 2 + 0.08; k.box(W, h, 0.06, c, 0, y, 0, 'k');
    for (let i = 1; i < 4; i++) k.box(0.018, h, 0.01, rgb(c, 0.7), -W / 2 + W * i / 4, y, 0.034, 'k');
    for (const s of [-1, 1]) { k.box(0.12, h, 0.03, trim, s * (W / 2 - 0.06), y, 0.045, 'k'); k.box(W, 0.12, 0.03, trim, 0, y + s * (h / 2 - 0.06), 0.045, 'k'); }
    k.box(W, 0.12, 0.03, trim, 0, y, 0.045, 'k');
    for (const s of [0, 1]) { const a = 0.14 + s * h / 2, b = a + h / 2 - 0.12; k.bar([-W / 2 + 0.1, e > 0 ? a : b, 0.05], [W / 2 - 0.1, e > 0 ? b : a, 0.05], 0.075, trim); }
    k.box(0.04, 0.24, 0.05, IRON, -e * (W / 2 - 0.16), y, 0.075);
  });
}
function cupola(k, y, trim, roof, s = 1.1) {
  k.box(s, 1, s, trim, 0, y + 0.3, 0, 'ud');
  for (const a of [0, 1, 2, 3]) k.at(0, y + 0.42, 0, a * Math.PI / 2, () => { for (let i = 0; i < 5; i++) k.box(s * 0.62, 0.05, 0.04, rgb(trim, 0.62), 0, -0.2 + i * 0.11, s / 2 + 0.01, 'k'); });
  k.at(0, 0, 0, 0, () => k.hip({ x0: -s / 2, x1: s / 2, z0: -s / 2, z1: s / 2, e: y + 0.82, r: y + 1.42, over: 0.16, roof, trim }));
  k.bar([0, y + 1.45, 0], [0, y + 2.1, 0], 0.035, IRON, true); k.box(0.7, 0.04, 0.03, IRON, 0, y + 1.95, 0); k.poly([[0.35, y + 1.83, 0], [0.55, y + 1.96, 0], [0.35, y + 2.09, 0]], IRON); k.poly([[0.35, y + 2.09, 0], [0.55, y + 1.96, 0], [0.35, y + 1.83, 0]], IRON);
}

// The look of one house: paint and roof by its own dice, its walls the colour the map gave it.
function dress(b, n) {
  const r = dice(n * 31 + 11), P = PAINT[(n * 5 + 3) % PAINT.length], c = rgb(b.color), light = (c[0] + c[1] + c[2]) / 3;
  const trim = light > 0.62 ? 0xf7f4ec : CREAM, roof = b.tiles ?? ROOFS[(n * 5 + 1) % ROOFS.length];
  return { r, wall: b.color, trim, roof, door: P[3], shut: r() < 0.6 ? pick(r, light < 0.3 ? [trim, trim, 0x26302e] : [0x2b3c52, 0x35543a, 0x5a2f2a, 0x2e3a3a, 0x3f6f74]) : null, cur: pick(r, CURTAINS), foot: pick(r, [0x8f8a7e, 0x9a8478, 0x7d7a74]), brick: pick(r, [0x8a4a3a, 0x7d4438, 0x9a6a54]) };
}
// The porch of the map's own (floors.js PORCH): its deck, how far out and its one step are where you stand on them. Kept open at the sides, as there is
// nothing solid there.
const porch = (k, W, h, o) => {
  const w = W - 1.2, m = Math.max(2, Math.round(w / 2.9)), at = spread(-w / 2 + 0.12, w / 2 - 0.12, m + 1), near = at.filter(x => Math.abs(x) > 0.75);
  k.porch({ x0: -w / 2, x1: w / 2, out: 2.2, y: 0.28, hi: Math.min(o.sign ? 3.02 : 3.25, h - 0.5), lo: 2.56, posts: near, gap: [-0.8, 0.8], trim: o.trim, roof: o.roof, rail: false, steps: false, fancy: true, deck: PLANK });
  k.box(1.6, 0.14, 0.5, PLANK, 0, 0.07, 2.45, 'd');
};

const MAKE = {
  // Somebody's. Three plans, by dice: a gable to the street with a lower wing beside it, a gable to the street, or the long side to it with dormers.
  house(k, w, d, h, o, b, n) {
    const { r, trim } = o, W = w / 2, D = d / 2, base = { wall: o.wall, trim, roof: o.roof, foot: o.foot, y0: 0.34, over: 0.34, rake: 0.3, gutter: r() < 0.6 };
    const wing = !b.porch && w >= 8.5 && r() < 0.62, gable = wing || d >= w * 1.05 || r() < 0.34, m = wing ? Math.min(5.6, w * 0.58) : w, side = r() < 0.5 ? -1 : 1, two = h > 4.2, up = h > 5.6;
    const mid = wing ? side * (w - m) / 2 : 0, rise = Math.min(h * 0.55, (gable ? m : d) / 2 * 0.78), top = h + rise;
    const Win = (id, x, y, a, c, more = {}) => k.window(id, x, y, a, c, { trim, over: 1, curtain: r() < 0.75 ? o.cur : null, shade: r() < 0.3 ? 0.3 : 0, shut: null, ...more });
    const low = 1.72, hi = up ? h - 1.25 : h - 0.82, tall = up ? 1.35 : 0.98;
    mass(k, gable, { ...base, x0: mid - m / 2, x1: mid + m / 2, z0: -D, z1: D, e: h, r: top });
    // The front. The door is in the middle of it, or of the wing when there is one.
    const inWing = wing, wx = -side * (W - (w - m) / 2), we = Math.min(h - 0.9, 3.05), wz = D - 0.55, floor = b.porch ? 0.28 : 0.2;
    const doorway = (x, z) => k.at(x, 0, z, 0, () => {
      k.door(0, floor, 0.98, 2.05, o.door, { trim, glass: r() < 0.5 ? 'half' : 'top' });
      if (!b.porch) { k.box(1.7, 0.16, 0.42, STEP, 0, 0.08, 0.21, 'dk'); portico(k, 0, 0.16, 1.7, 0.85, 2.52, { ...base }, (n + 1) % 3); }
      k.lamp(0.82, 2.02, 0.16, { size: 0.11, tall: 0.17, reach: 3.4, power: 0.8 });
    });
    if (wing) {
      k.at(0, 0, 0, 0, () => k.gable({ ...base, x0: Math.min(mid - side * m / 2, -side * W), x1: Math.max(mid - side * m / 2, -side * W), z0: -D + 0.4, z1: wz, e: we, r: we + Math.min(1.9, (d - 1) * 0.3), sides: side > 0 ? 'fkl' : 'fkr', rakes: side > 0 ? 'l' : 'r', rake: side > 0 ? [0.28, 0] : [0, 0.28] }));
      doorway(wx + side * ((w - m) / 2 - 0.95), wz); if (w - m > 3.2) k.at(0, 0, wz, 0, () => Win('f3', wx - side * 0.75, low, 0.95, 1.3, { shut: null }));
      bush(k, -side * (W - 0.6), wz + 0.42, 0.42, 0.36);
    } else doorway(0, D);
    k.at(mid, 0, D, 0, () => {
      const n2 = wing ? 2 : Math.max(2, 2 * Math.floor((w / 2 - 0.9) / 2.05)), xs = wing ? [-m * 0.24, m * 0.24] : [...spread(-m / 2 + 1.15, -1.75, n2 / 2), ...spread(1.75, m / 2 - 1.15, n2 / 2)], box = r() < 0.45 ? 0x6b4a32 : null, room = xs.length > 1 && Math.abs(xs[1] - xs[0]) > 1.95 ? o.shut : null;
      xs.forEach((x, i) => Win(`f${i}`, x, low, 1, 1.45, { shut: room, box, chair: i === 1 && r() < 0.4 }));
      if (two) (wing || gable && m < 8 ? xs : [...xs, 0]).forEach((x, i) => { if (b.porch && !up && hi - tall / 2 < 3.35) Win(`u${i}`, x, Math.max(hi, 3.35 + 0.35), 0.8, 0.55, { over: 0, head: false }); else Win(`u${i}`, x, hi, 0.92, tall, { shut: x ? room : null }); });
      if (gable && rise > 1.7) { if (rise > 2) Win('a', 0, h + 0.75, 0.8, 0.95); else { for (let i = 0; i < 4; i++) k.box(0.42, 0.04, 0.05, rgb(trim, 0.8), 0, h + 0.5 + i * 0.09, 0.05); for (const s of [-1, 1]) k.box(0.05, 0.42, 0.07, trim, s * 0.23, h + 0.64, 0.04); } }
      if (gable) { k.box(m, 0.2, 0.06, trim, 0, h - 0.02, 0.03, 'k'); if (rise > 2.4) k.bar([-0.7, top - 0.62, 0.3], [0.7, top - 0.62, 0.3], 0.08, trim); }
    });
    const top3 = r();
    if (!gable && rise > 1.9 && top3 < 0.35) dormer(k, 0, D + 0.03, h - 0.1, h + 0.12, h + rise * 0.86, Math.min(3.6, w * 0.32), 0, base, () => Win('d0', 0, h + rise * 0.3, 0.85, 0.85));
    else if (!gable && rise > 1.9 && top3 < 0.75) for (const x of w > 11 ? [-w * 0.3, 0, w * 0.3] : [-w * 0.23, w * 0.23]) dormer(k, x, D * 0.62, h + 0.35, h + rise * 0.72, h + rise * 0.98, 1.35, 0, base, () => Win(`d${x > 0 ? 1 : x < 0 ? 0 : 2}`, 0, h + rise * 0.72 - 0.52, 0.72, 0.82));
    // The other sides.
    for (const s of ['l', 'r', 'k']) {
      const low1 = wing && (s === 'l') === (side > 0) && s !== 'k', half = s === 'k' ? D : W, len = s === 'k' ? (wing ? m : w) : low1 ? d - 1 : d, at = spread(-len / 2 + 1.35, len / 2 - 1.35, Math.max(2, Math.floor(len / 3)));
      wall(k, s, half, () => at.forEach((u, i) => { const x = s === 'k' ? u - mid : u; if (r() < 0.9) Win(`${s}${i}`, x, low, 0.92, 1.3, { shut: null }); if (two && !low1 && r() < 0.85) Win(`${s}u${i}`, x, hi, 0.86, tall * 0.94, { shut: null }); }));
    }
    const chimneyX = wing ? mid + side * m * 0.22 : pick(r, [-1, 1]) * w * 0.27;
    if (r() < 0.85) k.chimney(chimneyX, -d * 0.12, 0.66, 0.6, h + 0.2, top + 0.65, o.brick); else k.rod([chimneyX, h, -d * 0.2], [chimneyX, top + 0.4, -d * 0.2], 0.09, 0.09, 7, TIN);
    if (!b.porch) for (const [a, c] of wing ? [[mid - m / 2 + 0.2, mid + m / 2 - 0.2]] : [[-W + 0.2, -1.15], [1.15, W - 0.2]]) if (r() < 0.6) bed(k, a, c, D + 0.3); else for (const x of spread(a + 0.5, c - 0.5, Math.max(2, Math.round((c - a) / 1.3)))) bush(k, x, D + 0.42, 0.34 + r() * 0.14, 0.3 + r() * 0.18);
    else { const x = pick(r, [-1, 1]) * (W - 1.9); k.at(x, 0.28, D + 0.45, 0, () => bench(k, pick(r, [0x4f7a74, 0x9a7048, 0xb5503c]), 1.2)); }
    const side1 = -W - 0.45; k.at(side1, 0, -d * 0.2, -Math.PI / 2, () => THINGS[pick(r, ['wood', 'bins', 'barrel', 'tank'])](k)); if (r() < 0.6) k.at(W + 0.02, 0, -d * 0.22, Math.PI / 2, () => THINGS[pick(r, ['ladder', 'trellis', 'barrel'])](k));
    if (base.gutter && !gable) k.at(0, 0, D, 0, () => k.downpipe(-W + 0.12, 0, h - 0.12, trim, -1));
    if (NAMED[n] && b.porch) k.at(0, 0, D, 0, () => board(k, NAMED[n], 2.76, 2.2, 3.4, 0.4, '#2f3f3a', '#f3ead6'));
  },
  // Red boards, white trim, doors you could drive a hay wagon through.
  barn(k, w, d, h, o) {
    const W = w / 2, D = d / 2, trim = 0xf2ede0, gable = d >= w, rise = Math.min(h * 0.6, (gable ? w : d) / 2 * 0.95), line = rgb(o.wall, 0.8), e = h * 0.78, r = h * 0.55 + h;
    mass(k, gable, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.3, e, r: Math.min(r, e + rise + 1.1), wall: o.wall, trim, roof: TIN, foot: 0x8f8a7e, step: 0.6, over: 0.45, rake: 0.4 });
    const peak = Math.min(r, e + rise + 1.1), slope = (half, u) => e + (peak - e) * (1 - Math.abs(u) / half);
    for (const [s, half, at, tri] of [['f', W, D, gable], ['k', W, D, gable], ['l', D, W, !gable], ['r', D, W, !gable]]) wall(k, s, at, () => {
      battens(k, -half + 0.2, half - 0.2, 0.36, u => (tri ? slope(half, u) : e) - 0.12, line);
      if (tri) { k.box(half * 2, 0.16, 0.06, trim, 0, e, 0.045, 'k'); k.box(1.5, 1.5, 0.06, rgb(o.wall, 0.86), 0, e + 0.95, 0.06, 'k'); for (const q of [-1, 1]) { k.box(0.11, 1.5, 0.04, trim, q * 0.72, e + 0.95, 0.09, 'k'); k.box(1.5, 0.11, 0.04, trim, 0, e + 0.95 + q * 0.72, 0.09, 'k'); } k.bar([-0.68, e + 0.27, 0.1], [0.68, e + 1.63, 0.1], 0.08, trim); k.bar([0.68, e + 0.27, 0.1], [-0.68, e + 1.63, 0.1], 0.08, trim); }
      if (s === 'f') { barnDoor(k, 3.4, 3, rgb(o.wall, 0.9), trim); for (const q of [-1, 1]) if (half > 3.6) k.window(`f${q}`, q * (half - 1.15), 1.9, 0.8, 0.9, { trim, over: 1, head: false }); }
      else for (const u of spread(-half + 1.4, half - 1.4, Math.max(2, Math.round(half / 1.5)))) k.window(`${s}${u.toFixed(1)}`, u, 1.9, 0.75, 0.85, { trim, over: 1, head: false });
    });
    k.at(0, 0, 0, 0, () => cupola(k, peak, trim, TIN));
    k.at(-W - 0.45, 0, D * 0.3, -Math.PI / 2, () => THINGS.wood(k)); k.at(W + 0.45, 0, D * 0.4, Math.PI / 2, () => THINGS.barrel(k));
  },
  // The co-op: a barn somebody made a bike shop of. Door in the middle and a window 3.1 m to either side, where Seven Owners' scenes have them (owners/jo.js).
  barnshop(k, w, d, h, o, b) {
    const W = w / 2, D = d / 2, trim = 0xf2ede0, line = rgb(o.wall, 0.84), low = b.porch ? h : h, rise = Math.min(3.1, d * 0.3), in1 = d * 0.17, e2 = h + rise * 0.66, top = h + rise * 1.12, z1 = D - in1;
    // The walls up to the eaves, then the two ends up under a gambrel.
    const end = y => { const q = y <= h ? D : y <= e2 ? D - in1 * (y - h) / (e2 - h) : z1 * (1 - (y - e2) / (top - e2)); return [-q, q]; };
    for (const [s, at] of [['f', D], ['k', D]]) wall(k, s, at, () => k.courses(0.3, h, 0.7, 0.02, o.wall, { span: () => [-W, W], low: 0.86 }));
    for (const s of ['l', 'r']) wall(k, s, W, () => { for (const [a, c] of [[0.3, h], [h, e2], [e2, top]]) k.courses(a, c, 0.55, 0.02, o.wall, { span: end, low: 1 }); battens(k, -D + 0.2, D - 0.2, 0.36, u => { const q = Math.abs(u); return (q > z1 ? h + (D - q) / in1 * (e2 - h) : e2 + (1 - q / z1) * (top - e2)) - 0.1; }, line); k.box(d, 0.16, 0.06, trim, 0, h, 0.045, 'k'); k.window(s + 'loft', 0, h + rise * 0.42, 1.2, 1, { trim, over: 2 }); for (const u of [-d * 0.28, d * 0.28]) k.window(s + u.toFixed(0), u, 1.85, 1.1, 1.2, { trim, over: 2 }); });
    k.box(w - 0.06, 1, d - 0.06, 0x8f8a7e, 0, -0.2, 0, 'ud'); k.box(w + 0.07, 0.1, d + 0.07, rgb(trim, 0.92), 0, 0.3, 0, 'd');
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.17, h - 0.3, 0.17, trim, x * (W - 0.03), (h + 0.3) / 2, z * (D - 0.03), 'ud');
    for (const [yaw] of [[0], [Math.PI]]) k.at(0, 0, 0, yaw, () => { k.at(0, h, D, 0, () => k.slope(-W - 0.4, W + 0.4, in1, e2 - h, 0.4, o.roof, { trim })); k.at(0, e2, z1, 0, () => k.slope(-W - 0.4, W + 0.4, z1, top - e2, 0.1, o.roof, { trim })); });
    k.box(w + 0.8, 0.08, 0.24, rgb(o.roof, 0.8), 0, top + 0.16, 0, 'd');
    k.at(0, 0, D, 0, () => {
      const pane = b.porch ? 0.28 : 0; k.door(0, 0.04 + pane, 1.05, 2.05, 0x8a2f22, { trim, glass: 'top' }); k.box(1.8, 0.1, 0.5, STEP, 0, 0.05, 0.25, 'dk');
      for (const x of [-3.1, 3.1]) k.window(x < 0 ? 'f1' : 'f2', x, 1.85, 2.1, 1.3, { trim, over: 3 });
      battens(k, -W + 0.2, -4.5, 0.36, () => h - 0.1, line); battens(k, 4.5, W - 0.2, 0.36, () => h - 0.1, line);
      if (!b.porch) { k.box(0.06, 0.06, 0.5, IRON, -1, 2.6, 0.25); k.lamp(-1, 2.35, 0.45, { size: 0.16, tall: 0.22, reach: 4.4, power: 0.9 }); }
      // Its own name, but where a scene of the story puts up the one it had that year.
      if (!(SECOND && STORY_ID === 'owners' && MAP_ID === 'bridges')) b.porch ? board(k, b.name, 3.72, 0.02, 5.2, 0.66, '#23303a', '#f2ead6') : board(k, b.name, 3.55, 0.02, 5.2, 0.7, '#8a2f22', '#f2ead6');
    });
    wall(k, 'k', D, () => { for (const u of [-w * 0.3, w * 0.3]) k.window(`k${u > 0}`, u, 1.85, 1.1, 1.2, { trim, over: 2 }); });
    k.at(-w * 0.2, 0, 0, 0, () => cupola(k, top, trim, o.roof));
    k.at(-W - 0.5, 0, 0.5, -Math.PI / 2, () => THINGS.barrel(k)); k.at(W + 0.5, 0, -1, Math.PI / 2, () => THINGS.wood(k));
  },
  // Yours. The wall either side of the door is left bare: the bench, the pegboard, the dartboard and your pictures hang there.
  garage(k, w, d, h, o, b) {
    const W = w / 2, D = d / 2, { trim } = o, rise = Math.min(h * 0.55, d / 2 * 0.76), base = { wall: o.wall, trim, roof: o.roof, foot: 0x8f8a7e, y0: 0.24, over: 0.3, rake: 0.3, gutter: true };
    mass(k, false, { ...base, x0: -W, x1: W, z0: -D, z1: D, e: h, r: h + rise });
    k.at(0, 0, D, 0, () => {
      for (const e of [-1, 1]) { k.box(0.1, 2.2, 0.08, trim, e * 0.77, 1.1, 0.04, 'kd'); k.at(e * 0.36, 0, 0, 0, () => k.leaf(0.7, 2.14, o.door, { glass: 'top', id: 'door', knob: e < 0 ? 0xc9a24a : o.door })); }
      k.box(1.74, 0.14, 0.1, trim, 0, 2.24, 0.05, 'k'); k.box(1.7, 0.06, 0.3, STEP, 0, 0.03, 0.15, 'k');
      if (!b.porch) for (const x of [-w * 0.32, 0, w * 0.32]) k.window(`u${x > 0 ? 2 : x < 0 ? 0 : 1}`, x, h - 0.88, x ? 1 : 1.25, 0.98, { trim, over: 1, curtain: o.cur });
    });
    for (const s of ['l', 'r']) wall(k, s, W, () => { for (const u of [-d * 0.24, d * 0.24]) k.window(s + (u > 0), u, 1.7, 1, 1.3, { trim, over: 1, shut: o.shut }); k.window(s + 'u', 0, h - 0.1, 1, 1.15, { trim, over: 1 }); });
    wall(k, 'k', D, () => { for (const u of spread(-W + 1.5, W - 1.5, 3)) k.window('k' + u.toFixed(0), u, 1.7, 1, 1.3, { trim, over: 1 }); });
    for (const x of w > 10.5 ? [-w * 0.24, w * 0.24] : [0]) dormer(k, x, D * 0.6, h + 0.35, h + rise * 0.74, h + rise * 0.98, 1.5, 0, base, () => k.window('d' + (x > 0), 0, h + rise * 0.74 - 0.52, 0.85, 0.8, { trim, over: 1 }));
    k.chimney(-w * 0.34, -d * 0.1, 0.62, 0.6, h + 0.2, h + rise + 0.6, o.brick);
  },
  // The corner store and the post office: activities.js and main.js hang the sign and stand a door, an ice chest or a mailbox before the middle of it.
  counter(k, w, d, h, o) {
    const W = w / 2, D = d / 2, trim = CREAM, brick = o.r() < 0.5, rise = Math.min(1.9, w * 0.27);
    mass(k, true, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.26, e: h, r: h + rise, wall: o.wall, trim, roof: o.roof, foot: 0x8f8a7e, over: 0.36, rake: 0.42, step: brick ? 0.17 : 0.21 });
    k.at(0, 0, D, 0, () => {
      for (const e of [-1, 1]) { k.box(0.12, 2.06, 0.1, trim, e * 0.66, 1.03, 0.05, 'kd'); k.window(`f${e}`, e * (W - 1.05), 1.42, w > 6.5 ? 1.35 : 1.1, 1.1, { trim, over: 2 }); }
      k.box(1.48, 0.11, 0.12, trim, 0, 2.09, 0.06, 'k');
      k.at(0, 0, 0.045, 0, () => k.leaf(1.1, 2.03, o.door, { glass: 'half', id: 'door', knob: 0xc9a24a }));
      k.box(w, 0.14, 0.07, trim, 0, h + 0.02, 0.035, 'k'); k.window('a', 0, h + rise * 0.42, 0.7, 0.6, { trim, over: 1, head: false });
      for (const e of [-1, 1]) k.lamp(e * 2.12, h - 0.42, 0.2, { size: 0.12, tall: 0.18, reach: 3.2, power: 0.8 });
    });
    for (const s of ['l', 'r']) wall(k, s, W, () => { for (const u of [-d * 0.24, d * 0.24]) k.window(s + (u > 0), u, 1.65, 0.95, 1.15, { trim, over: 1 }); });
    wall(k, 'k', D, () => k.window('k', -W * 0.4, 1.65, 0.95, 1.1, { trim })); k.chimney(W * 0.5, -D * 0.4, 0.5, 0.5, h, h + rise + 0.5, o.brick);
  },
  // The framebuilder's: a workshop with a big window of small panes, a wide door and a flue.
  forge(k, w, d, h, o, b) {
    const W = w / 2, D = d / 2, trim = 0x39474a, rise = Math.min(1.9, d * 0.32);
    mass(k, false, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.24, e: h, r: h + rise, wall: 0x94604c, trim, roof: TIN, foot: 0x8f8a7e, step: 0.16, over: 0.3, rake: 0.25 });
    k.at(0, 0, D, 0, () => {
      k.door(0, 0.06, 1.15, 2.15, 0x2f5d62, { trim, glass: 'half' });
      for (const e of [-1, 1]) { const q = Math.min(2, W - 1.35), x = e * (0.95 + q / 2); k.window(`f${e}`, x, 1.6, q, 1.5, { trim, over: 3, head: false }); k.box(q, 0.035, 0.03, trim, x, 1.98, 0.06, 'k'); k.box(q, 0.035, 0.03, trim, x, 1.22, 0.06, 'k'); }
      board(k, b.name, h - 0.42, 0.02, Math.min(4.6, w - 1.6), 0.46, '#26363a', '#f0d9a0'); k.box(0.05, 0.05, 0.5, IRON, 0.95, 2.62, 0.25); k.lamp(0.95, 2.4, 0.45, { size: 0.14, tall: 0.18, reach: 3.6, power: 0.9 });
    });
    for (const s of ['l', 'r']) wall(k, s, W, () => { for (const u of [-d * 0.22, d * 0.22]) k.window(s + (u > 0), u, 1.65, 1.1, 1.3, { trim, over: 2, head: false }); });
    k.rod([W * 0.55, h, -D * 0.4], [W * 0.55, h + rise + 1.3, -D * 0.4], 0.14, 0.14, 8, 0x4a4f52); k.rod([W * 0.55, h + rise + 1.36, -D * 0.4], [W * 0.55, h + rise + 1.55, -D * 0.4], 0.26, 0.03, 8, 0x4a4f52);
    k.at(-W - 0.4, 0, 0, -Math.PI / 2, () => THINGS.barrel(k));
  },
  // Out by the trails, and the small things behind a house: boards and battens under a tin roof. The hidden ones have had less done to them.
  cabin(k, w, d, h, o, b) {
    const W = w / 2, D = d / 2, small = Math.max(w, d) < 5, gable = small ? o.r() < 0.5 : w <= d * 1.25, old = b.hidden, c = old ? 0x85776a : o.wall, trim = small || old ? rgb(c, 0.72) : CREAM, rise = Math.min(1.7, (gable ? w : d) * 0.34), roof = old ? 0x6e5a4e : small ? 0x5d5a57 : pick(o.r, [TIN, 0x6a4a40, 0x4f5f58]), line = rgb(c, 0.82), low = h * 0.9, peak = low + rise;
    mass(k, gable, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.18, e: low, r: peak, wall: c, trim, roof, foot: 0x8a8577, step: 0.6, over: 0.42, rake: 0.36 });
    for (const [s, half, at, tri] of [['f', W, D, gable], ['k', W, D, gable], ['l', D, W, !gable], ['r', D, W, !gable]]) wall(k, s, at, () => {
      battens(k, -half + 0.15, half - 0.15, 0.22, u => (tri ? low + rise * (1 - Math.abs(u) / half) : low) - 0.1, line, 0.34);
      if (s === 'f') {
        if (small) k.door(0, 0.05, 0.9, Math.min(1.95, low - 0.3), rgb(c, 0.8), { trim, glass: 'top' });
        else { k.door(0, 0.05, 1.05, 2.02, old ? 0x5f5245 : o.door, { trim, glass: 'half' }); for (const e of [-1, 1]) k.window(`f${e}`, e * (W - 1), 1.5, 1.05, 1.05, { trim, over: 1, head: false, box: !old && o.r() < 0.6 ? 0x6b4a32 : null }); k.lamp(0.85, 1.95, 0.16, { size: 0.12, tall: 0.18, reach: 3.2, power: 0.8 }); }
        if (b.name && !old && !small) board(k, b.name, tri ? low + 0.32 : low - 0.24, 0.05, Math.min(w - 1.2, 3.8), 0.4, '#3d4a3a', '#f3ead6');
      } else if (s === 'k' ? !small : half > 1.6) k.window(s, 0, 1.45, 0.8, 0.85, { trim, over: 1, head: false });
    });
    if (!small) { k.rod([W * 0.5, low, -D * 0.4], [W * 0.5, peak + 0.7, -D * 0.4], 0.085, 0.085, 7, 0x4a4f52); k.rod([W * 0.5, peak + 0.72, -D * 0.4], [W * 0.5, peak + 0.86, -D * 0.4], 0.17, 0.02, 7, 0x4a4f52); k.at(-W - 0.4, 0, 0, -Math.PI / 2, () => THINGS.wood(k)); if (o.r() < 0.6) k.at(W + 0.35, 0, 0.3, Math.PI / 2, () => THINGS[pick(o.r, ['barrel', 'ladder', 'bins'])](k)); }
  },
  // White, with tall windows under pointed heads. Its bell tower is a building of its own.
  church(k, w, d, h, o) {
    const W = w / 2, D = d / 2, trim = 0xf8f6ef, rise = w * 0.52, glass = [0x7f9fb0, 0xb5655a, 0xc9a04a, 0x6f9a7a];
    mass(k, true, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.4, e: h - 0.6, r: h - 0.6 + rise, wall: o.wall, trim, roof: 0x4c4f55, foot: 0x8f8a7e, over: 0.36, rake: 0.36 });
    const lancet = (id, x, y, a, t) => { k.window(id, x, y, a, t, { trim, over: 1, head: false }); const p = y + t / 2; k.at(x, p, 0, 0, () => { k.poly([[-a / 2 - 0.12, 0, 0.09], [a / 2 + 0.12, 0, 0.09], [0, a * 0.95 + 0.16, 0.09]], trim); k.poly([[-a / 2 + 0.02, 0.03, 0.1], [a / 2 - 0.02, 0.03, 0.1], [0, a * 0.85, 0.1]], glass[(x * 3 + 40 | 0) % 4]); }); };
    k.at(0, 0, D, 0, () => { for (const e of [-1, 1]) { k.box(0.13, 2.7, 0.1, trim, e * 0.95, 1.35, 0.05, 'kd'); k.at(e * 0.43, 0.12, 0, 0, () => k.leaf(0.86, 2.4, 0x8a2f22, { glass: 'top', id: 'door', knob: 0xc9a24a })); lancet(`f${e}`, e * W * 0.62, 2.5, 0.85, 2.2); } k.poly([[-1.2, 2.66, 0.11], [1.2, 2.66, 0.11], [0, 3.6, 0.11]], trim); k.poly([[-0.8, 2.74, 0.12], [0.8, 2.74, 0.12], [0, 3.38, 0.12]], 0x7f9fb0); k.box(2.6, 0.12, 0.5, STEP, 0, 0.06, 0.25, 'dk');
      k.at(0, h + 0.75, 0.05, 0, () => { k.ring(0.62, 0.14, 16, trim, 0.12); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = (i + 1) / 6 * Math.PI * 2; k.poly([[0, 0, 0], [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0], [Math.cos(c) * 0.56, Math.sin(c) * 0.56, 0]], glass[i % 4]); } }); });
    for (const s of ['l', 'r']) wall(k, s, W, () => spread(-D + 1.6, D - 1.6, 4).forEach((u, i) => lancet(s + i, u, 2.55, 0.95, 2.5)));
    wall(k, 'k', D, () => { for (const e of [-1, 1]) lancet(`k${e}`, e * W * 0.55, 2.5, 0.85, 2.2); k.door(0, 0.2, 1, 2.1, 0x8a2f22, { trim, glass: 'top' }); });
  },
  steeple(k, w, d, h, o) {
    const W = w / 2, trim = 0xf8f6ef, body = h * 0.62, bell = h * 0.8; void d;
    for (const s of ['f', 'k', 'l', 'r']) wall(k, s, W, () => {
      k.courses(0.4, body, 0.21, 0.028, o.wall, { span: () => [-W, W], low: 0.86 });
      if (s === 'f') k.door(0, 0.2, 0.95, 2.05, 0x8a2f22, { trim, glass: 'top' }); k.window(s, 0, s === 'f' ? 4.6 : 3, 0.7, 1.7, { trim, over: 1 });
      k.at(0, body - 1.1, 0.03, 0, () => { k.ring(0.68, 0.1, 16, trim, 0.1); const face = Array.from({ length: 16 }, (_, i) => [Math.cos(i / 8 * Math.PI) * 0.64, Math.sin(i / 8 * Math.PI) * 0.64, 0.02]); k.poly(face, 0xfaf6ea); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; k.box(0.05, 0.05, 0.02, IRON, Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.035, 'k'); } k.bar([0, 0, 0.05], [0.24, 0.2, 0.05], 0.05, IRON); k.bar([0, 0, 0.05], [-0.36, 0.24, 0.05], 0.035, IRON); });
      // the belfry: an open arch each side, and the bell in it
      const a = W - 0.25; for (const e of [-1, 1]) k.box(0.42, bell - body - 0.2, 0.42, trim, e * (a - 0.21), (body + bell) / 2 + 0.05, -0.46, 'ud'); k.box(a * 2, 0.34, 0.3, trim, 0, bell - 0.17, -0.4); k.box(a * 2 - 0.8, 0.09, 0.1, trim, 0, body + 0.75, -0.42); for (let i = 0; i < 5; i++) k.box(0.05, 0.6, 0.05, trim, (i - 2) * 0.28, body + 0.42, -0.42, 'ud');
    });
    k.box(w - 0.06, 1.1, w - 0.06, 0x8f8a7e, 0, -0.15, 0, 'ud'); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.2, body - 0.4, 0.2, trim, x * (W - 0.05), (body + 0.4) / 2, z * (W - 0.05), 'ud');
    k.box(w + 0.36, 0.22, w + 0.36, trim, 0, body + 0.08, 0); k.box(w - 0.1, 0.2, w - 0.1, trim, 0, bell + 0.06, 0);
    k.rod([0, body + 1.0, 0], [0, body + 1.5, 0], 0.42, 0.2, 10, 0xa8803a); k.rod([0, body + 1.5, 0], [0, body + 1.62, 0], 0.2, 0.06, 10, 0xa8803a); k.bar([0, body + 1.6, 0], [0, bell - 0.2, 0], 0.05, IRON);
    const S = W - 0.05; k.at(0, bell + 0.14, 0, Math.PI / 8, () => k.rod([0, 0, 0], [0, h * 1.5 - bell, 0], S * 1.06, 0.03, 8, 0x4c4f55)); k.bar([0, h * 1.5, 0], [0, h * 1.5 + 1, 0], 0.05, 0xc9a24a, true); k.box(0.45, 0.05, 0.05, 0xc9a24a, 0, h * 1.5 + 0.68, 0);
  },
  // A shop in a town with a front of its own: boards, corners, a proper roof and a chimney. Its windows, awning and name are townMesh.js's.
  shell(k, w, d, h, o) {
    const W = w / 2, D = d / 2, rise = Math.min(h * 0.55, d / 2 * 0.74), base = { wall: o.wall, trim: o.trim, roof: o.roof, foot: 0x8f8a7e, y0: 0.2, over: 0.36, rake: 0.3, gutter: true };
    mass(k, false, { ...base, x0: -W, x1: W, z0: -D, z1: D, e: h, r: h + rise, corners: true });
    k.box(w, 0.2, 0.08, o.trim, 0, h - 0.14, D + 0.03, 'k'); const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) k.box(0.14, 0.16, 0.16, o.trim, -W + (i + 0.5) * w / n, h - 0.32, D + 0.08, 'k');
    if (rise > 2) for (const x of [-w * 0.24, w * 0.24]) dormer(k, x, D * 0.6, h + 0.35, h + rise * 0.72, h + rise * 0.96, 1.4, 0, base, () => k.window('d' + (x > 0), 0, h + rise * 0.72 - 0.5, 0.78, 0.8, { trim: o.trim, over: 1, curtain: o.cur }));
    k.chimney(pick(o.r, [-1, 1]) * w * 0.38, -d * 0.12, 0.66, 0.62, h + 0.2, h + rise + 0.7, o.brick);
  },
};

const chosen = new Map(world.BUILDINGS.map((b, n) => [b, kindOf(b, n)]).filter(([, k]) => k));
export const dressed = b => chosen.has(b);             // drawn here, and not by main.js
export const whole = b => chosen.has(b) && chosen.get(b) !== 'shell';      // front and all: townMesh.js leaves it alone

export function buildDressed({ height, mirror }) {
  const all = [], group = new THREE.Group(), M4 = new THREE.Matrix4();
  for (const [b, kind] of chosen) {
    const n = world.BUILDINGS.indexOf(b), f = faceOf(b, kind), alongX = f[1] !== 0, w = alongX ? b.w : b.d, d = alongX ? b.d : b.w, y = height(b.x, b.z);
    const shop = world.WORKSHOPS.find(q => here(b, q.keeper, 4) && here(b, [q.x, q.z], 4)), o = dress(b, n), k = new Kit(n * 17 + 5);
    MAKE[kind](k, w, d, b.h, o, { ...b, name: shop?.name, hidden: shop?.hidden }, n);
    if (b.porch) k.at(0, 0, d / 2, 0, () => porch(k, w, b.h, { ...o, sign: kind === 'shell' }));
    k.box(w - 0.2, 1.6, d - 0.2, 0x7f7a6e, 0, -0.75, 0, 'ud');                                        // what it stands on, where the ground falls away
    for (const q of k.windows) q.evening = q.id === 'door' ? 0 : k.r() < (/^f/.test(q.id) ? 0.7 : 0.35) ? 0.75 + k.r() * 0.25 : 0;
    const g = k.build(), yaw = Math.atan2(f[0], f[1]);
    g.position.set(b.x, y, b.z); g.rotation.y = yaw; g.updateMatrixWorld(true); g.traverse(q => q.layers.enable(mirror));
    if (k.board) names.push({ ...k.board, g });
    all.push({ g, b, y, snow: -1, night: -1 }); group.add(g);
  }
  // Far off: a box and a roof each, as they always were, for whichever is not drawn whole.
  const plain = (geo, m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ flatShading: true }), all.length)) => { m.frustumCulled = false; m.count = 0; m.layers.enable(mirror); group.add(m); return m; };
  const tri = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(q => new THREE.Vector2(...q))), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  const walls = plain(new THREE.BoxGeometry(1, 1, 1)), tops = plain(tri), col = new THREE.Color(), q0 = new THREE.Quaternion(), turned = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), at = new THREE.Vector3(), size = new THREE.Vector3();
  const stamp = () => {
    let i = 0;
    for (const { g, b, y } of all) if (!g.visible) {
      const long = b.w > b.d; walls.setMatrixAt(i, M4.compose(at.set(b.x, y + b.h / 2, b.z), q0, size.set(b.w, b.h, b.d))); walls.setColorAt(i, col.set(b.color));
      tops.setMatrixAt(i, M4.compose(at.set(b.x, y + b.h, b.z), long ? turned : q0, size.set((long ? b.d : b.w) + 0.7, b.h * 0.5, (long ? b.w : b.d) + 0.6))); tops.setColorAt(i++, col.set(b.tiles ?? 0x55504d));
    }
    for (const m of [walls, tops]) { m.count = i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  };
  if (names.length) group.add(lettered(names, mirror));
  let turn = 0;
  return { group, all, frame(night, snowAt, eye) {
    const dark = Math.round(night * 16) / 16; let moved = turn === 0;
    for (const a of all) { const near = Math.hypot(eye.x - a.b.x, eye.z - a.b.z) < (a.g.visible ? 330 : 300); if (near !== a.g.visible) { a.g.visible = near; moved = true; } }
    if (moved) stamp();
    // One a frame: lighting a house's windows goes over every corner of it.
    const a = all[turn++ % all.length], u = a?.g.userData; if (!a || turn < 2) return;
    const s = Math.round(snowAt(a.b.x, a.b.z) * 10) / 10; if (s !== a.snow) { a.snow = s; u.snow(s); }
    if (dark !== a.night && a.g.visible) { a.night = dark; u.night(dark); }
  } };
}

// The names, on one sheet, each on its board.
function lettered(list, mirror) {
  const c = document.createElement('canvas'), ROW = 96, pos = [], uv = []; c.width = 1024; c.height = ROW * Math.ceil(list.length / 2);
  const p = c.getContext('2d'), v = new THREE.Vector3(); p.textAlign = 'center'; p.textBaseline = 'middle';
  list.forEach((s, i) => {
    const x = (i % 2) * 512, y = (i >> 1) * ROW, sq = 512 / ROW * s.h / s.w; p.fillStyle = s.bg; p.fillRect(x, y, 512, ROW);
    p.save(); p.translate(x + 256, y + ROW / 2 + 3); p.scale(sq, 1); p.fillStyle = s.fg; let px = 62; do p.font = `700 ${px}px Georgia, serif`; while (p.measureText(s.text).width * sq > 470 && (px -= 3) > 16); p.fillText(s.text, 0, 0); p.restore();
    const at = (a, b) => s.g.localToWorld(v.set(s.at.x + a * s.w / 2, s.at.y + b * s.h / 2, s.at.z)).toArray(), u = [(x + 2) / 1024, (x + 510) / 1024], t = [1 - (y + ROW - 2) / c.height, 1 - (y + 2) / c.height];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(...at(a, b)); uv.push(u[a > 0 ? 1 : 0], t[b > 0 ? 1 : 0]); }
  });
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), map = new THREE.CanvasTexture(c);
  geo.computeVertexNormals(); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map })); m.layers.enable(mirror); return m;
}
