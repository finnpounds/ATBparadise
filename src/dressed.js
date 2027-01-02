// The plain buildings of an island as real ones: clapboard and shingles, doors, windows, porches, chimneys, barns with big doors, a church with a
// steeple, cabins out in the woods (Finn, 2026-12-25, of Seven Owners: "the houses are a little blocky"). Looks only, and in the very box main.js would
// have drawn: the same place, size and colour, solid where it always was. Made with Homespoke's builder (Kit, homeMesh.js), one mesh a building; from far
// off they are plain boxes again, all in two draws.
//
// `ISLANDS` says which islands have it. What a building is comes from what the map already says of it (`kindOf`): its size, roof and colour, and what is
// kept in it. A shop with a `front` of its own (townMesh.js) keeps that and gets only walls and a roof here (`shell`).
import * as THREE from 'three';
import * as world from './world.js';
import { MAP_ID, MAPS, SECOND, STORY_ID } from './maps.js';
import { MOTELS } from './motels.js';
import { CLUB } from './clubs.js';
import { Kit, rgb, dice, IRON, bench } from './homeMesh.js';
import { lightenHouse } from './coarse.js';
import { PAINT, ROOFS, CURTAINS, THINGS, bush, bed, dormer, portico } from './townhouses.js';

export const ISLANDS = new Set(['bridges', 'fellsisland', 'wheelhouse', 'fourwinds', 'paradise', 'ridgegap', 'tutorial', 'driftless', 'highland', 'redwood', 'volcano', 'fattire', 'strade']);
const FIRST = ['bridges', 'fellsisland', 'wheelhouse', 'fourwinds'].includes(MAP_ID), SCOTS = MAP_ID === 'highland', TUSCAN = MAP_ID === 'strade', HOT = MAP_ID === 'volcano' || MAP_ID === 'fattire';
const CREAM = 0xefe9da, PLANK = 0x8a6f50, STEP = 0x9a958a, TIN = 0x7c8386;
const pick = (r, list) => list[(r() * list.length) | 0], here = (b, p, r = 0.6) => p && Math.abs(p[0] - b.x) <= b.w / 2 + r && Math.abs(p[1] - b.z) <= b.d / 2 + r;
const spread = (from, to, n) => Array.from({ length: n }, (_, i) => n < 2 ? (from + to) / 2 : from + (to - from) * i / (n - 1));

// A name over a door that the map doesn't have: only what is said of the place already (the hiding place "behind the library").
const NAMED = { fellsisland: { 4: 'Harbour Library' }, bridges: {} }[MAP_ID] ?? {};

// Buildings that are one of a kind, by their place in BUILDINGS: what the tool that made the map says of them (tools/build_*.mjs).
const ONE = { paradise: { 4: 'watertower' }, ridgegap: { 7: 'hall', 8: 'hall', 9: 'firetower' }, driftless: { 10: 'barn', 14: 'barn' }, redwood: { 8: 'hall', 9: 'barn', 13: 'barn' },
  highland: { 4: 'bond', 5: 'kiln', 6: 'bond', 7: 'bond', 13: 'bond' }, strade: { 4: 'duomo', 6: 'palazzo' } }[MAP_ID] ?? {};
const near2 = b => world.BUILDINGS.some(q => q.h > 2.5 * q.w && Math.hypot(q.x - b.x, q.z - b.z) < 13), long2 = b => Math.max(b.w, b.d) / Math.min(b.w, b.d);

// Whoever keeps shop in it; the town's first building is its co-op on every map.
const shopOf = b => world.WORKSHOPS.find(w => here(b, w.keeper, 4) && here(b, [w.x, w.z], 4)) ?? (b === world.BUILDINGS[0] ? world.WORKSHOPS[0] : undefined);

// The inns, motels and the club's two shops have fronts of their own, that motelMesh.js and clubgames.js draw.
const fronted = b => MOTELS.find(m => m.box === b) ?? [CLUB.disc, CLUB.shop].find(q => q?.box === b);

function kindOf(b, n) {
  if (!ISLANDS.has(MAP_ID) || b.own || b.round || b.roof === 'flat' || !b.color) return null;
  if (fronted(b)) return 'plain';
  if (ONE[n]) return ONE[n];
  if (b.front) return b.front.kind || b.front.brick || b.front.clock ? null : b.front.house ? 'house' : 'shell';
  if (b === world.STORE?.box || b === world.POST?.box) return 'counter';
  if (n === 3) return 'garage';
  const shop = shopOf(b);
  if (b.h > 2.5 * b.w) return SCOTS || TUSCAN ? 'belltower' : 'steeple';
  if (TUSCAN && shop?.kind !== 'frames') return b.h === 8 && long2(b) > 1.7 ? 'church' : b.h >= 5.5 && !b.porch && long2(b) >= 1.5 ? 'granaio' : 'casa';
  if (SCOTS && shop?.kind === 'coop') return 'house';
  if (shop?.kind === 'coop') return 'barnshop';
  if (shop?.kind === 'frames') return 'forge';
  if (shop && Math.max(b.w, b.d) > 6.5) return 'house';
  if (Math.max(b.w, b.d) <= 6.5) return 'cabin';
  if (world.BUILDINGS.some(q => q.h > 2.5 * q.w && Math.hypot(q.x - b.x, q.z - b.z) < 13)) return 'church';
  const c = rgb(b.color); if (c[0] > 2.2 * c[1] && b.h >= 6) return 'barn';
  if (!FIRST) {
    if (b.h >= 5.5 && b.h <= 7 && long2(b) > 1.5 && !b.porch && Math.max(b.w, b.d) <= 14 && c[0] < 1.4 * c[1]) return 'church';                           // a hamlet's, with its bell over the gable
    if (b.h >= 7 && Math.min(b.w, b.d) >= 10 && !b.porch || [0x6a4a35, 0x7a4a32, 0x7a7468].includes(b.color) && b.h >= 5) return 'barn';
  }
  if (b.h < 4.2) return 'cabin';
  return 'house';
}
function skinOf(b) {
  if (SCOTS) return [0xa9864f, 0x7b6a55, 0x8a3a2a, 0x2f2f2f, 0x9c4a3a, 0x8d9399].includes(b.color) ? null : b.color === 0x8c877c || b.color === 0x5b5650 ? 'stone' : 'plaster';
  if (TUSCAN) return b.color === 0xa8583a ? 'brick' : [0xd4a862, 0xe8c89a, 0xb8754a, 0xd99a7a, 0x7fa6c0, 0xe8b860, 0x6f8f9f, 0x9c4a3a].includes(b.color) ? 'plaster' : 'stone';
  return b.color === 0x3a3a3e ? 'stone' : null;
}
// Which way its front looks: to whoever keeps shop there, or else to the nearest way, as its porch does (floors.js).
function faceOf(b, kind) {
  if (kind === 'plain') return fronted(b).face;
  if (b.porch || b.front) { const [alongX, s] = world.facing(b); return alongX ? [0, s] : [s, 0]; }
  for (const q of [world.STORE, world.POST]) if (q?.box === b) return q.face;
  if (kind === 'garage') return world.GARAGE.face;
  const w = shopOf(b); if (w?.face) return w.face;
  if (!FIRST && (kind === 'church' || kind === 'duomo')) {        // along its length, the end nearer a way
    const ends = b.d >= b.w ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]], gap = f => world.nearestPath(b.x + f[0] * (b.w / 2 + 3), b.z + f[1] * (b.d / 2 + 3))[0]; return gap(ends[0]) <= gap(ends[1]) ? ends[0] : ends[1];
  }
  const hut = (world.BOTHIES ?? []).find(q => world.BUILDINGS[q.house] === b); if (hut) return hut.face;
  if (kind === 'church') { const t = world.BUILDINGS.find(q => q.h > 2.5 * q.w && Math.hypot(q.x - b.x, q.z - b.z) < 13); return Math.abs(t.x - b.x) > Math.abs(t.z - b.z) ? [Math.sign(b.x - t.x), 0] : [0, Math.sign(b.z - t.z)]; }
  const [alongX, s] = world.facing(b); return alongX ? [0, s] : [s, 0];
}

// ---- what they are made of. Each stands at its own middle, its front to +z: w across the front, d deep, h to the eaves ----
// A block with a roof, its ridge along the front (`gable` false) or out toward you (true).
// `skin` is what the walls are of, where not boards: 'plaster', 'stone' or 'brick' (Loch Ring, Monte Cassetta, a bath house of lava).
let skin = null;
const COURSE = { plaster: [1.1, 1.7, 0.002, 0.012], stone: [0.36, 0.85, 0.014, 0.1], brick: [0.24, 1.2, 0.008, 0.08] };
const rows = (k, y0, y1, c, span, more) => { const [step, seg, lip, mix] = COURSE[skin ?? 'plaster']; k.courses(y0, y1, step, lip, c, { span, seg, mix, ...more }); };
const corners = (k, W, D, y0, y1, c) => { for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.07, y1 - y0, 0.07, c, x * (W - 0.03), (y0 + y1) / 2, z * (D - 0.03), 'ud'); };      // where two walls meet, so no light gets between them
const mass = (k, gable, o) => {
  if (!skin) return boards(k, gable, o);
  boards(k, gable, { ...o, sides: '', corners: false, foot: null });
  const { x0, x1, z0, z1, y0 = 0.3, e, r } = o, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, W = (x1 - x0) / 2, D = (z1 - z0) / 2;
  k.at(xm, 0, zm, 0, () => { for (const s of ['f', 'k', 'l', 'r']) { const fk = s === 'f' || s === 'k', half = fk ? W : D; wall(k, s, fk ? D : W, () => { rows(k, y0, e, o.wall, () => [-half, half], { low: 0.92 }); if (fk === gable) rows(k, e, r, o.wall, y => { const q = half * (r - y) / (r - e); return [-q, q]; }); }); } });
  k.at(xm, 0, zm, 0, () => corners(k, W, D, y0, e, o.wall));
  k.box(W * 2 + 0.05, y0 + 0.7, D * 2 + 0.05, o.foot ?? 0x8f8a7e, xm, (y0 - 0.7) / 2, zm, 'd');
};
const boards = (k, gable, { x0, x1, z0, z1, ...o }) => gable ? k.at(0, 0, 0, -Math.PI / 2, () => k.gable({ x0: z0, x1: z1, z0: -x1, z1: -x0, ...o })) : k.gable({ x0, x1, z0, z1, ...o });
// What hangs on a side or the back: fn(u) with u along the wall, seen from outside.
const wall = (k, side, at, fn) => k.at(side === 'l' ? -at : side === 'r' ? at : 0, 0, side === 'k' ? -at : side === 'f' ? at : 0, { l: -Math.PI / 2, r: Math.PI / 2, k: Math.PI, f: 0 }[side], fn);
// Upright battens over a boarded wall; top(u) is how high it goes there.
const battens = (k, u0, u1, y0, top, c, gap = 0.42) => { if (skin) return; const n = Math.round((u1 - u0) / gap); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, t = top(u); if (t > y0 + 0.2) k.box(0.05, t - y0, 0.035, c, u, (y0 + t) / 2, 0.03, 'kud'); } };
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
const bell = (k, x, y, z, s = 1) => { k.at(x, y, z, 0, () => { k.rod([0, 0, 0], [0, 0.5 * s, 0], 0.42 * s, 0.2 * s, 10, 0xa8803a); k.rod([0, 0.5 * s, 0], [0, 0.62 * s, 0], 0.2 * s, 0.06 * s, 10, 0xa8803a); k.bar([0, 0.6 * s, 0], [0, 0.95 * s, 0], 0.05, IRON); }); };
// A round-headed opening in a wall: its stones, and what is seen in the head of it. a is half its width, y where the arch springs.
function arch(k, x, y, a, stone, inside, foot = 0, t = 0.2) {
  const n = 7, z = 0.05; k.at(x, y, 0, 0, () => {
    if (inside != null) k.poly(Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI) * a, Math.sin(i / n * Math.PI) * a, 0.03]), inside);
    for (let i = 0; i < n; i++) { const p = i / n * Math.PI + 0.02, q = (i + 1) / n * Math.PI - 0.02, P = (r, w, zz) => [Math.cos(w) * r, Math.sin(w) * r, zz], c = rgb(stone, 0.9 + k.r() * 0.2); k.quad(P(a + t, p, z), P(a + t, q, z), P(a, q, z), P(a, p, z), c); k.quad(P(a + t, p, 0), P(a + t, q, 0), P(a + t, q, z), P(a + t, p, z), rgb(c, 0.8)); }
    if (y - foot > 0.1) for (const e of [-1, 1]) k.box(t, y - foot, z, stone, e * (a + t / 2), (foot - y) / 2, z / 2, 'kd');
  });
}
const quoins = (k, W, D, y0, y1, c) => { for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0, y = y0; y < y1 - 0.2; i++, y += 0.42) { const a = i % 2 ? 0.5 : 0.3, b = i % 2 ? 0.3 : 0.5; k.box(a, 0.38, b, rgb(c, 0.92 + k.r() * 0.16), x * (W + 0.025 - a / 2), y + 0.2, z * (D + 0.025 - b / 2), 'ud'); } };
function cupola(k, y, trim, roof, s = 1.1) {
  k.box(s, 1, s, trim, 0, y + 0.3, 0, 'ud');
  for (const a of [0, 1, 2, 3]) k.at(0, y + 0.42, 0, a * Math.PI / 2, () => { for (let i = 0; i < 5; i++) k.box(s * 0.62, 0.05, 0.04, rgb(trim, 0.62), 0, -0.2 + i * 0.11, s / 2 + 0.01, 'k'); });
  k.at(0, 0, 0, 0, () => k.hip({ x0: -s / 2, x1: s / 2, z0: -s / 2, z1: s / 2, e: y + 0.82, r: y + 1.42, over: 0.16, roof, trim }));
  k.bar([0, y + 1.45, 0], [0, y + 2.1, 0], 0.035, IRON, true); k.box(0.7, 0.04, 0.03, IRON, 0, y + 1.95, 0); k.poly([[0.35, y + 1.83, 0], [0.55, y + 1.96, 0], [0.35, y + 2.09, 0]], IRON); k.poly([[0.35, y + 2.09, 0], [0.55, y + 1.96, 0], [0.35, y + 1.83, 0]], IRON);
}

// The look of one house: paint and roof by its own dice, its walls the colour the map gave it.
function dress(b, n) {
  const r = dice(n * 31 + 11), P = PAINT[(n * 5 + 3) % PAINT.length], c = rgb(b.color), light = (c[0] + c[1] + c[2]) / 3;
  const trim = SCOTS && skin ? pick(r, [0x2f3638, 0x39505f, 0x4a5650, 0xe9e5da]) : TUSCAN ? 0x6e5642 : light > 0.62 ? 0xf7f4ec : CREAM;
  const roof = b.tiles ?? (TUSCAN ? 0xb5553a : SCOTS ? pick(r, [0x4a5158, 0x545a5e, 0x454b50]) : HOT ? pick(r, [0x9a4a3a, 0x4f6f62, 0xa9b0ac, 0x3f6274, 0x8a8f8c]) : ROOFS[(n * 5 + 1) % ROOFS.length]);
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
    const wing = !b.porch && w >= 8.5 && r() < 0.62 && !skin, gable = wing || d >= w * 1.05 || r() < 0.34 && !skin, m = wing ? Math.min(5.6, w * 0.58) : w, side = r() < 0.5 ? -1 : 1, two = h > 4.2, up = h > 5.6;
    const mid = wing ? side * (w - m) / 2 : 0, rise = Math.min(h * 0.55, (gable ? m : d) / 2 * 0.78), top = h + rise;
    const Win = (id, x, y, a, c, more = {}) => k.window(id, x, y, a, c, { trim, over: 1, curtain: r() < 0.75 ? o.cur : null, shade: r() < 0.3 ? 0.3 : 0, head: !skin, ...more, shut: skin ? null : more.shut ?? null });
    const low = 1.72, hi = up ? h - 1.25 : h - 0.82, tall = up ? 1.35 : 0.98, mid2 = h > 7.4 ? (low + hi) / 2 + 0.1 : 0;   // a third row on the tallest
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
      if (mid2) [...xs, 0].forEach((x, i) => Win(`m${i}`, x, mid2, 0.92, tall, { shut: x ? room : null }));
      if (two && !b.sign) (wing || gable && m < 8 ? xs : [...xs, 0]).forEach((x, i) => { if (b.porch && !up && hi - tall / 2 < 3.35) Win(`u${i}`, x, Math.max(hi, 3.35 + 0.35), 0.8, 0.55, { over: 0, head: false }); else Win(`u${i}`, x, hi, 0.92, tall, { shut: x ? room : null }); });
      if (gable && rise > 1.7) { if (rise > 2) Win('a', 0, h + 0.75, 0.8, 0.95); else { for (let i = 0; i < 4; i++) k.box(0.42, 0.04, 0.05, rgb(trim, 0.8), 0, h + 0.5 + i * 0.09, 0.05); for (const s of [-1, 1]) k.box(0.05, 0.42, 0.07, trim, s * 0.23, h + 0.64, 0.04); } }
      if (gable && !skin) { k.box(m, 0.2, 0.06, trim, 0, h - 0.02, 0.03, 'k'); if (rise > 2.4) k.bar([-0.7, top - 0.62, 0.3], [0.7, top - 0.62, 0.3], 0.08, trim); }
    });
    const top3 = r();
    if (!gable && rise > 1.9 && top3 < 0.35) dormer(k, 0, D + 0.03, h - 0.1, h + 0.12, h + rise * 0.86, Math.min(3.6, w * 0.32), 0, base, () => Win('d0', 0, h + rise * 0.3, 0.85, 0.85));
    else if (!gable && rise > 1.9 && top3 < 0.75) for (const x of w > 11 ? [-w * 0.3, 0, w * 0.3] : [-w * 0.23, w * 0.23]) dormer(k, x, D * 0.62, h + 0.35, h + rise * 0.72, h + rise * 0.98, 1.35, 0, base, () => Win(`d${x > 0 ? 1 : x < 0 ? 0 : 2}`, 0, h + rise * 0.72 - 0.52, 0.72, 0.82));
    // The other sides.
    for (const s of ['l', 'r', 'k']) {
      const low1 = wing && (s === 'l') === (side > 0) && s !== 'k', half = s === 'k' ? D : W, len = s === 'k' ? (wing ? m : w) : low1 ? d - 1 : d, at = spread(-len / 2 + 1.35, len / 2 - 1.35, Math.max(2, Math.floor(len / 3)));
      wall(k, s, half, () => at.forEach((u, i) => { const x = s === 'k' ? u - mid : u; if (r() < 0.9) Win(`${s}${i}`, x, low, 0.92, 1.3, { shut: null }); if (mid2) Win(`${s}m${i}`, x, mid2, 0.86, tall * 0.94, { shut: null }); if (two && !low1 && r() < 0.85) Win(`${s}u${i}`, x, hi, 0.86, tall * 0.94, { shut: null }); }));
    }
    const chimneyX = wing ? mid + side * m * 0.22 : pick(r, [-1, 1]) * w * 0.27;
    if (skin) for (const e of [-1, 1]) gable ? k.chimney(0, e * (D - 0.42), 0.95, 0.6, top - 0.5, top + 0.75, o.wall) : k.chimney(e * (W - 0.42), 0, 0.6, 0.95, top - 0.5, top + 0.75, o.wall);
    else if (r() < 0.85) k.chimney(chimneyX, -d * 0.12, 0.66, 0.6, h + 0.2, top + 0.65, o.brick); else k.rod([chimneyX, h, -d * 0.2], [chimneyX, top + 0.4, -d * 0.2], 0.09, 0.09, 7, TIN);
    if (!b.porch) for (const [a, c] of wing ? [[mid - m / 2 + 0.2, mid + m / 2 - 0.2]] : [[-W + 0.2, -1.15], [1.15, W - 0.2]]) if (r() < 0.6) bed(k, a, c, D + 0.3); else for (const x of spread(a + 0.5, c - 0.5, Math.max(2, Math.round((c - a) / 1.3)))) bush(k, x, D + 0.42, 0.34 + r() * 0.14, 0.3 + r() * 0.18);
    else { const x = pick(r, [-1, 1]) * (W - 1.9); k.at(x, 0.28, D + 0.45, 0, () => bench(k, pick(r, [0x4f7a74, 0x9a7048, 0xb5503c]), 1.2)); }
    const side1 = -W - 0.45; k.at(side1, 0, -d * 0.2, -Math.PI / 2, () => THINGS[pick(r, ['wood', 'bins', 'barrel', 'tank'])](k)); if (r() < 0.6) k.at(W + 0.02, 0, -d * 0.22, Math.PI / 2, () => THINGS[pick(r, ['ladder', 'trellis', 'barrel'])](k));
    if (base.gutter && !gable) k.at(0, 0, D, 0, () => k.downpipe(-W + 0.12, 0, h - 0.12, trim, -1));
    if (b.sign) k.at(0, 0, D, 0, () => board(k, b.name, 3.74, 0.02, Math.min(5.4, w - 2), 0.62, '#23303a', '#f2ead6'));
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
    mass(k, false, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.24, e: h, r: h + rise, wall: 0x94604c, trim, roof: TUSCAN ? o.roof : TIN, foot: 0x8f8a7e, step: 0.16, over: 0.3, rake: 0.25 });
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
    const W = w / 2, D = d / 2, small = Math.max(w, d) < 5, gable = small ? o.r() < 0.5 : w <= d * 1.25, old = b.hidden, c = old ? 0x85776a : o.wall, trim = small || old ? rgb(c, 0.72) : skin ? o.trim : CREAM, rise = Math.min(1.7, (gable ? w : d) * 0.34), roof = SCOTS && skin ? o.roof : old ? 0x6e5a4e : small ? 0x5d5a57 : pick(o.r, [TIN, 0x6a4a40, 0x4f5f58]), line = rgb(c, 0.82), low = h * 0.9, peak = low + rise;
    mass(k, gable, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.18, e: low, r: peak, wall: c, trim, roof, foot: 0x8a8577, step: 0.6, over: 0.42, rake: 0.36 });
    for (const [s, half, at, tri] of [['f', W, D, gable], ['k', W, D, gable], ['l', D, W, !gable], ['r', D, W, !gable]]) wall(k, s, at, () => {
      battens(k, -half + 0.15, half - 0.15, 0.22, u => (tri ? low + rise * (1 - Math.abs(u) / half) : low) - 0.1, line, 0.34);
      if (s === 'f') {
        if (small) k.door(0, 0.05, 0.9, Math.min(1.95, low - 0.3), rgb(c, 0.8), { trim, glass: 'top' });
        else { k.door(0, 0.05, 1.05, 2.02, old ? 0x5f5245 : o.door, { trim, glass: 'half' }); for (const e of [-1, 1]) k.window(`f${e}`, e * (W - 1), 1.5, 1.05, 1.05, { trim, over: 1, head: false, box: !old && o.r() < 0.6 ? 0x6b4a32 : null }); k.lamp(0.85, 1.95, 0.16, { size: 0.12, tall: 0.18, reach: 3.2, power: 0.8 }); }
        if (b.name && !old && !small) board(k, b.name, tri ? low + 0.32 : low - 0.24, 0.05, Math.min(w - 1.2, 3.8), 0.4, '#3d4a3a', '#f3ead6');
      } else if (s === 'k' ? !small : half > 1.6) k.window(s, 0, 1.45, 0.8, 0.85, { trim, over: 1, head: false });
    });
    if (b.hut) k.chimney(0, 0, 0.6, 0.6, peak - 0.4, peak + 0.75, o.wall);
    else if (!small) { k.rod([W * 0.5, low, -D * 0.4], [W * 0.5, peak + 0.7, -D * 0.4], 0.085, 0.085, 7, 0x4a4f52); k.rod([W * 0.5, peak + 0.72, -D * 0.4], [W * 0.5, peak + 0.86, -D * 0.4], 0.17, 0.02, 7, 0x4a4f52); k.at(-W - 0.4, 0, 0, -Math.PI / 2, () => THINGS.wood(k)); if (o.r() < 0.6) k.at(W + 0.35, 0, 0.3, Math.PI / 2, () => THINGS[pick(o.r, ['barrel', 'ladder', 'bins'])](k)); }
  },
  // White, with tall windows under pointed heads. Its bell tower is a building of its own.
  church(k, w, d, h, o, b) {
    const W = w / 2, D = d / 2, trim = skin ? 0xb9ad94 : 0xf8f6ef, rise = w * (TUSCAN ? 0.3 : 0.52), glass = [0x7f9fb0, 0xb5655a, 0xc9a04a, 0x6f9a7a];
    mass(k, true, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.4, e: h - 0.6, r: h - 0.6 + rise, wall: o.wall, trim, roof: TUSCAN ? o.roof : 0x4c4f55, foot: 0x8f8a7e, over: 0.36, rake: 0.36 });
    if (!b.towered) { const y = h - 0.6 + rise; if (skin) k.at(0, y - 0.2, D - 0.3, 0, () => { for (const e of [-1, 1]) k.box(0.32, 1.5, 0.5, o.wall, e * 0.62, 0.75, 0, 'd'); k.box(1.56, 0.4, 0.5, o.wall, 0, 1.6, 0); k.poly([[-0.85, 1.8, 0.27], [0.85, 1.8, 0.27], [0, 2.35, 0.27]], trim); k.poly([[0.85, 1.8, -0.27], [-0.85, 1.8, -0.27], [0, 2.35, -0.27]], trim); for (const e of [-1, 1]) k.at(0, 2.08, 0, 0, () => k.bar([0, 0.29, 0], [e * 0.9, -0.28, 0], 0.4, o.roof)); bell(k, 0, 0.55, 0, 0.7); }); else k.at(0, 0, D - 1.3, 0, () => { k.box(1.5, 2.1, 1.5, o.wall, 0, y + 0.45, 0, 'd'); k.box(1.7, 0.14, 1.7, trim, 0, y + 1.5, 0); for (const a of [0, 1, 2, 3]) k.at(0, y + 0.7, 0, a * Math.PI / 2, () => { for (let i = 0; i < 5; i++) k.box(0.8, 0.06, 0.05, rgb(trim, 0.6), 0, -0.3 + i * 0.18, 0.77, 'k'); }); k.at(0, y + 1.55, 0, Math.PI / 4, () => k.rod([0, 0, 0], [0, 3.2, 0], 1.02, 0.03, 4, 0x4c4f55)); k.bar([0, y + 4.7, 0], [0, y + 5.4, 0], 0.05, 0xc9a24a, true); }); }
    const lancet = (id, x, y, a, t) => { k.window(id, x, y, a, t, { trim, over: 1, head: false }); const p = y + t / 2; k.at(x, p, 0, 0, () => { k.poly([[-a / 2 - 0.12, 0, 0.09], [a / 2 + 0.12, 0, 0.09], [0, a * 0.95 + 0.16, 0.09]], trim); k.poly([[-a / 2 + 0.02, 0.03, 0.1], [a / 2 - 0.02, 0.03, 0.1], [0, a * 0.85, 0.1]], glass[(x * 3 + 40 | 0) % 4]); }); };
    k.at(0, 0, D, 0, () => { for (const e of [-1, 1]) { k.box(0.13, 2.7, 0.1, trim, e * 0.95, 1.35, 0.05, 'kd'); k.at(e * 0.43, 0.12, 0, 0, () => k.leaf(0.86, 2.4, 0x8a2f22, { glass: 'top', id: 'door', knob: 0xc9a24a })); lancet(`f${e}`, e * W * 0.62, 2.5, 0.85, 2.2); } k.poly([[-1.2, 2.66, 0.11], [1.2, 2.66, 0.11], [0, 3.6, 0.11]], trim); k.poly([[-0.8, 2.74, 0.12], [0.8, 2.74, 0.12], [0, 3.38, 0.12]], 0x7f9fb0); k.box(2.6, 0.12, 0.5, STEP, 0, 0.06, 0.25, 'dk');
      k.at(0, h + 0.75, 0.05, 0, () => { k.ring(0.62, 0.14, 16, trim, 0.12); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = (i + 1) / 6 * Math.PI * 2; k.poly([[0, 0, 0], [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0], [Math.cos(c) * 0.56, Math.sin(c) * 0.56, 0]], glass[i % 4]); } }); });
    for (const s of ['l', 'r']) wall(k, s, W, () => { const t = Math.min(2.5, h - 3.5); spread(-D + 1.6, D - 1.6, 4).forEach((u, i) => lancet(s + i, u, 1.3 + t / 2, 0.95, t)); });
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
  // A house in the Tuscan hills: thick walls, small windows with shutters, an arched door, a low roof of tiles.
  casa(k, w, d, h, o, b) {
    const { r } = o, W = w / 2, D = d / 2, gable = d > w * 1.05, rise = Math.min(w, d) / 2 * 0.42, stone = 0xb3a78f, small = Math.max(w, d) < 6.6, wall1 = [0xa9864f, 0x7b6a55, 0x9c4a3a, 0xd9d2c3].includes(b.color) ? 0xc2ae88 : o.wall;
    mass(k, gable, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.5, e: h, r: h + rise, wall: wall1, trim: o.trim, roof: o.roof ?? 0xb5553a, foot: rgb(stone, 0.86), over: 0.46, rake: 0.24, step: 0.3 });
    const green = pick(r, [0x4a6148, 0x5a4634, 0x3f5a5c, 0x6a4a38, 0x55685a]), two = h > 4.6, hi = h - 1.15, box = r() < 0.5 ? 0x9a5a40 : null;
    const Win = (id, x, y, a, c, more = {}) => k.window(id, x, y, a, c, { trim: stone, sash: 0x5f4a38, head: false, over: 1, curtain: r() < 0.5 ? o.cur : null, shut: r() < 0.88 ? green : null, slat: true, ...more });
    if (!small && skin === 'plaster' && r() < 0.6) quoins(k, W, D, 0.5, h, stone);
    if (two && (b.sign || r() < 0.4)) k.box(w + 0.07, 0.12, d + 0.07, stone, 0, h * 0.53, 0);
    k.at(0, 0, D, 0, () => {
      const lift = b.porch ? 0.28 : 0.04, head = b.porch ? 1.75 : 1.95;
      k.door(0, lift, small ? 0.95 : 1.12, head, pick(r, [0x5f432e, 0x4a5a44, 0x6e3f2c]), { trim: stone, glass: 'top' }); if (!b.porch || h > 5) arch(k, 0, lift + head + 0.04, 0.62, stone, 0x3a2f28, 0, 0.18);
      if (small) { if (w > 4.6) Win('f0', w * 0.31, 1.6, 0.7, 0.8); }
      else {
        const xs = [...spread(-W + 1.25, -1.95, w > 11 ? 2 : 1), ...spread(1.95, W - 1.25, w > 11 ? 2 : 1)];
        xs.forEach((x, i) => Win(`f${i}`, x, 1.62, 0.92, 1.25)); if (two) (b.sign ? xs : [...xs, 0]).forEach((x, i) => { if (!(b.porch && hi - 0.65 < 3.3)) Win(`u${i}`, x, hi, 0.88, 1.2, { box: i % 2 ? null : box }); });
        if (!b.porch) { k.at(-1.25, 0, 0.4, 0, () => THINGS.pots(k)); if (r() < 0.5) k.at(W - 0.8, 0, 0.35, 0, () => THINGS.pots(k)); }
      }
      k.lamp(0.95, 2.3, 0.18, { size: 0.12, tall: 0.18, reach: 3.4, power: 0.8 });
      if (b.sign) board(k, b.name, h * 0.53 + 0.75, 0.02, Math.min(5.8, w - 2), 0.66, '#5a2f24', '#f3e6c8'); else if (b.name && small && w > 4.5) board(k, b.name, Math.max(2.62, h - 0.2), 0.02, Math.min(3.4, w - 1), 0.34, '#5a2f24', '#f3e6c8');
    });
    if (!small) for (const s of ['l', 'r', 'k']) { const half = s === 'k' ? D : W, len = s === 'k' ? w : d; wall(k, s, half, () => spread(-len / 2 + 1.7, len / 2 - 1.7, Math.max(2, Math.round(len / 4.4))).forEach((u, i) => { if (r() < 0.8) Win(`${s}${i}`, u, 1.62, 0.82, 1.05); if (two && r() < 0.85) Win(`${s}u${i}`, u, hi, 0.8, 1.1); })); }
    if (!small) k.chimney(pick(r, [-1, 1]) * W * 0.5, gable ? -D * 0.3 : -D * 0.25, 0.7, 0.7, h, h + rise + 0.55, wall1); if (!small && r() < 0.5) k.at(-W - 0.4, 0, -d * 0.15, -Math.PI / 2, () => THINGS.wood(k));
  },
  // The barn of a Tuscan farm: a great arched doorway, and brick laid in a lattice up in the wall to let the hay breathe.
  granaio(k, w, d, h, o) {
    const W = w / 2, D = d / 2, gable = d > w, rise = Math.min(w, d) / 2 * 0.42, stone = 0xb3a78f;
    mass(k, gable, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.4, e: h, r: h + rise, wall: o.wall, trim: o.trim, roof: o.roof, foot: rgb(stone, 0.86), over: 0.4, rake: 0.24 });
    const lattice = (x, y) => { k.box(1.7, 1.5, 0.04, 0xa5603f, x, y, 0.02, 'k'); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) k.box(0.22, 0.22, 0.02, 0x2c221c, x - 0.67 + i * 0.27, y - 0.54 + j * 0.27, 0.045, 'k'); };
    k.at(0, 0, D, 0, () => { k.box(2.9, 2.4, 0.07, 0x6b4c34, 0, 1.22, 0.02, 'k'); for (let i = 1; i < 10; i++) k.box(0.025, 2.4, 0.02, 0x4c3524, -1.45 + i * 0.29, 1.22, 0.06, 'k'); for (const y of [0.6, 1.9]) k.box(2.8, 0.09, 0.03, IRON, 0, y, 0.07, 'k'); arch(k, 0, 2.44, 1.45, stone, 0x4c3524, 0, 0.28); for (const e of [-1, 1]) if (W > 4) lattice(e * (W - 1.6), h - 1.25); });
    wall(k, 'k', D, () => { for (const e of [-1, 1]) lattice(e * W * 0.45, h - 1.25); }); for (const s of ['l', 'r']) wall(k, s, W, () => k.window(s, 0, 1.8, 0.8, 0.8, { trim: stone, head: false }));
    k.at(W + 0.5, 0, 0, Math.PI / 2, () => THINGS.barrel(k)); k.at(-W - 0.5, 0, 0.4, -Math.PI / 2, () => THINGS.wood(k));
  },
  // A square tower of stone or brick: a door, slits, and bells behind open arches; or, where a town built them against its neighbours, teeth round the top.
  belltower(k, w, d, h, o, b, n) {
    const W = w / 2, stone = 0xb3a78f, bells = b.towered2 || h < 13 || b.color === 0xe9e2d0 || n % 3 === 0, belfry = Math.min(4.2, h * 0.22); void d;
    for (const s of ['f', 'k', 'l', 'r']) wall(k, s, W, () => {
      rows(k, 0.4, h, o.wall, () => [-W, W], { step: 0.5, low: 0.9 });
      if (s === 'f') { k.door(0, 0.05, 0.95, 1.95, 0x5f432e, { trim: stone, glass: 'top' }); arch(k, 0, 2.05, 0.55, stone, 0x3a2f28, 0, 0.18); }
      for (let y = 5; y < h - belfry - 1; y += 4.5) k.box(0.26, 0.95, 0.03, 0x2c2620, 0, y, 0.015, 'k');
      if (h > 14) for (const t of [0.36, 0.66]) k.box(w + 0.16, 0.16, 0.1, stone, 0, h * t, 0.04, 'k');
      if (bells) { const y = h - belfry, a = w * 0.2; k.box(w + 0.24, 0.2, 0.16, stone, 0, y - 0.1, 0.06, 'k'); for (const x of h > 14 ? [-w * 0.23, w * 0.23] : [0]) { const q = h > 14 ? a * 0.8 : a; k.box(q * 2, belfry * 0.5, 0.03, 0x2c2620, x, y + 0.2 + belfry * 0.25, 0.01, 'k'); arch(k, x, y + 0.2 + belfry * 0.5, q, stone, 0x2c2620, y + 0.2, 0.16); } bell(k, 0, y + 0.5, 0.04, 0.8); }
    });
    corners(k, W, W, 0.4, h, o.wall); k.box(w + 0.05, 1.1, w + 0.05, rgb(o.wall, 0.8), 0, -0.15, 0, 'd');
    if (bells) { k.box(w + 0.4, 0.24, w + 0.4, stone, 0, h + 0.06, 0); if (TUSCAN) k.hip({ x0: -W, x1: W, z0: -W, z1: W, e: h + 0.18, r: h + 1.5, over: 0.4, roof: o.roof, trim: o.trim }); else { k.at(0, h + 0.18, 0, Math.PI / 4, () => k.rod([0, 0, 0], [0, 3.4, 0], W * 1.44, 0.04, 4, 0x4a5158)); k.bar([0, h + 3.4, 0], [0, h + 4.3, 0], 0.05, 0xc9a24a, true); } }
    else {
      k.box(w + 0.5, 0.5, w + 0.5, o.wall, 0, h + 0.05, 0); k.box(w + 0.3, 0.06, w + 0.3, rgb(o.wall, 0.7), 0, h + 0.33, 0, 'd');
      for (const yaw of [0, 1, 2, 3]) k.at(0, h + 0.3, 0, yaw * Math.PI / 2, () => { for (let i = 0; i < 4; i++) k.box(0.62, 1, 0.3, o.wall, -W - 0.25 + 0.31 + i * (w + 0.5 - 0.62) / 3.99, 0.5, W + 0.1, 'd'); });
    }
  },
  // The cathedral: pale stone banded in green, three doors, a rose window, and a dome over the crossing.
  duomo(k, w, d, h, o) {
    const W = w / 2, D = d / 2, pale = 0xefe9da, dark = 0x55685c, band = y => Math.round(y / 0.62) % 3 === 0 ? dark : pale, e = h - 2.2, r = h + 2.4;
    boards(k, true, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.4, e, r, sides: '', corners: false, foot: null, trim: pale, roof: o.roof, over: 0.4, rake: 0.1, wall: pale });
    const run = (y0, y1, span) => k.courses(y0, y1, 0.62, 0.01, band, { span, seg: 4, mix: 0.03 });
    for (const s of ['l', 'r']) wall(k, s, W, () => { run(0.4, e, () => [-D, D]); spread(-D + 2.4, D - 2.4, 5).forEach((u, i) => { k.window(s + i, u, 5.4, 1, 3.6, { trim: pale, head: false }); arch(k, u, 7.25, 0.5, pale, 0x7f9fb0, 3.6, 0.2); k.box(0.7, e, 0.5, pale, u + 1.9 < D ? u + 1.9 : u - 1.9, e / 2, 0.1, 'kd'); }); });
    for (const s of ['f', 'k']) wall(k, s, D, () => { run(0.4, e, () => [-W, W]); run(e, r, y => { const q = W * (r - y) / (r - e); return [-q, q]; }); });
    corners(k, W, D, 0.4, e, pale); k.box(w + 0.3, 1.2, d + 0.3, 0xb3a78f, 0, -0.2, 0, 'd');
    k.at(0, 0, D, 0, () => {
      for (const [x, a, t] of [[-4.3, 0.8, 2.5], [0, 1.15, 3.2], [4.3, 0.8, 2.5]]) { k.box(a * 2, t, 0.06, 0x5a3b28, x, t / 2 + 0.3, 0.02, 'k'); for (const q of [-1, 1]) for (let j = 0; j < 3; j++) k.box(a * 0.62, t * 0.24, 0.03, 0x74503a, x + q * a * 0.48, 0.3 + t * (0.18 + j * 0.31), 0.06, 'k'); arch(k, x, t + 0.3, a, 0xd8cbb0, 0xc9a04a, 0.3, 0.34); k.poly([[x - a - 0.6, t + a + 0.55, 0.06], [x + a + 0.6, t + a + 0.55, 0.06], [x, t + a * 2 + 1.4, 0.06]], pale); }
      for (let i = 0; i < 3; i++) k.box(w - 1 - i * 0.5, 0.1, 1.5 - i * 0.45, 0xc4b99f, 0, 0.05 + i * 0.1, 0.75 - i * 0.22, 'k');
      k.at(0, e - 0.6, 0.04, 0, () => { const glass = [0x35607a, 0xb5503c, 0xc9a04a, 0x4f7a5a], T = Math.PI * 2; k.ring(1.75, 0.34, 24, pale, 0.2); for (let i = 0; i < 12; i++) { const a = i / 12 * T, c = (i + 1) / 12 * T; k.poly([[0, 0, 0.02], [Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.02], [Math.cos(c) * 1.6, Math.sin(c) * 1.6, 0.02]], glass[i % 4]); k.bar([0, 0, 0.05], [Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.05], 0.07, pale); } k.ring(0.5, 0.12, 12, pale, 0.14); });
      k.box(w + 0.1, 0.24, 0.2, pale, 0, e - 3, 0.05, 'k'); for (let i = 0; i < 13; i++) if (Math.abs(i - 6) > 1.6) { const x = (i - 6) * 1.02; k.box(0.55, 0.9, 0.02, 0x4a4038, x, e - 3.9, 0.02, 'k'); arch(k, x, e - 3.45, 0.27, pale, 0x4a4038, e - 4.4, 0.1); }
      for (const x of [-W + 0.1, W - 0.1]) { k.box(0.9, e + 1.4, 0.9, pale, x, (e + 1.4) / 2, -0.3, 'd'); k.at(x, e + 1.4, -0.3, Math.PI / 4, () => k.rod([0, 0, 0], [0, 2.2, 0], 0.62, 0.04, 4, pale)); }
      k.bar([0, r, -0.1], [0, r + 1.6, -0.1], 0.1, 0xc9a24a, true); k.box(0.75, 0.1, 0.1, 0xc9a24a, 0, r + 1.1, -0.1);
      for (const x of [-2.3, 2.3]) k.lamp(x, 3.2, 0.25, { size: 0.16, tall: 0.26, reach: 4.4, power: 0.9 });
    });
    k.at(0, 0, -D * 0.42, Math.PI / 8, () => { const y = h; k.rod([0, y - 2, 0], [0, y + 3.4, 0], 4, 4, 8, pale); k.rod([0, y + 3.3, 0], [0, y + 3.7, 0], 4.3, 4.3, 8, 0xd8cbb0); let a = 4.1; for (let i = 1; i < 6; i++) { const q = 4.1 * Math.cos(i / 6 * Math.PI / 2 * 0.96); k.rod([0, y + 3.7 + 4.4 * Math.sin((i - 1) / 6 * Math.PI / 2), 0], [0, y + 3.7 + 4.4 * Math.sin(i / 6 * Math.PI / 2), 0], a, q, 8, rgb(o.roof, 0.96 + (i % 2) * 0.08), i === 5); a = q; } k.rod([0, y + 7.8, 0], [0, y + 9.2, 0], 0.8, 0.8, 8, pale); k.rod([0, y + 9.2, 0], [0, y + 10.2, 0], 0.95, 0.04, 8, o.roof); });
  },
  // The town hall: brick, an arcade below, pairs of windows above under arches, and a row of teeth along the top.
  palazzo(k, w, d, h, o) {
    const W = w / 2, D = d / 2, stone = 0xcdbf9f;
    for (const s of ['f', 'k', 'l', 'r']) { const fk = s === 'f' || s === 'k', half = fk ? W : D, len = half * 2, m = Math.round(len / 3.1); wall(k, s, fk ? D : W, () => {
      rows(k, 0.4, h, o.wall, () => [-half, half], { low: 0.95 }); for (const y of [4.3, 7.8]) k.box(len + 0.1, 0.18, 0.12, stone, 0, y, 0.05, 'k');
      spread(-half + len / m / 2, half - len / m / 2, m).forEach((u, i) => {
        if (s === 'f') { const door = i === m >> 1; k.box(1.9, 2.5, 0.03, door ? 0x5a3b28 : 0x3a302a, u, 1.4, 0.015, 'k'); arch(k, u, 2.65, 0.95, stone, 0x3a302a, 0.1, 0.24); if (!door) k.pane(`g${i}`, u - 0.8, u + 0.8, 0.9, 2.5, { z: 0.045 }); else k.leaf(1.5, 2.4, 0x5a3b28, { glass: 'top', id: 'door', knob: 0xc9a24a, z: 0.05 }); } else k.window(`${s}g${i}`, u, 1.9, 0.9, 1.2, { trim: stone, head: false });
        for (const [y, id] of [[5.7, 'a'], [9, 'b']]) { for (const e of [-1, 1]) { k.window(`${s}${id}${i}${e}`, u + e * 0.42, y, 0.62, 1.45, { trim: stone, sash: 0x5f4a38, head: false }); } arch(k, u, y + 0.82, 0.92, stone, 0x8f4a32, y + 0.7, 0.18); }
      });
      k.box(len + 0.7, 0.5, 0.36, o.wall, 0, h + 0.1, 0.16, 'k'); for (let i = 0; i < Math.round(len / 0.62); i++) k.box(0.2, 0.42, 0.24, stone, -half + 0.3 + i * 0.62, h - 0.36, 0.12, 'k');
      const t = Math.round(len / 1.45); for (let i = 0; i <= t; i++) { const u = -half + i * len / t; k.box(0.74, 0.9, 0.34, o.wall, u, h + 0.8, 0.12, 'd'); for (const e of [-1, 1]) k.box(0.24, 0.34, 0.34, o.wall, u + e * 0.25, h + 1.42, 0.12, 'd'); }
    }); }
    corners(k, W, D, 0.4, h, o.wall); k.box(w + 0.1, 1.1, d + 0.1, 0xa89b80, 0, -0.1, 0, 'd'); k.hip({ x0: -W, x1: W, z0: -D, z1: D, e: h + 0.2, r: h + 1.9, over: 0, roof: o.roof, trim: o.trim });
    k.at(0, h - 0.95, D + 0.05, 0, () => { k.ring(0.72, 0.12, 18, stone, 0.12); k.poly(Array.from({ length: 18 }, (_, i) => [Math.cos(i / 9 * Math.PI) * 0.68, Math.sin(i / 9 * Math.PI) * 0.68, 0.02]), 0xf4ecd8); k.bar([0, 0, 0.05], [0.26, 0.2, 0.05], 0.05, IRON); k.bar([0, 0, 0.05], [-0.38, 0.26, 0.05], 0.04, IRON); });
    for (const x of [-1.6, 1.6]) k.lamp(x, 3.1, D + 0.3, { size: 0.16, tall: 0.26, reach: 4.2, power: 0.9 });
  },
  // A distillery's long buildings, and the net loft: small barred windows, wide doors, the name in letters you read from a boat.
  bond(k, w, d, h, o, b, n) {
    const W = w / 2, D = d / 2, rise = d * 0.36, trim = b.color === 0x2f2f2f ? 0xb8b2a4 : 0x2f3638, still = h > 6, big = w > 12;
    mass(k, false, { x0: -W, x1: W, z0: -D, z1: D, y0: 0.4, e: h, r: h + rise, wall: o.wall, trim, roof: 0x4a5158, foot: 0x5b5650, over: 0.24, rake: 0.14, step: 0.42 });
    k.at(0, 0, D, 0, () => {
      if (still) {                                    // glass to show the stills, copper behind the panes
        for (const e of [-1, 1]) { const x = e * 4.3; k.window(`f${e}`, x, 2.5, 4.4, 3.6, { trim, over: 4, head: false }); for (const q of [-1.05, 1.05]) { const c = 0xb8693a, P = (u, v) => [x + q + u, v, 0.045]; k.poly([P(-0.8, 0.85), P(0.8, 0.85), P(0.72, 1.55), P(0.3, 2.1), P(0.2, 3.3), P(-0.2, 3.3), P(-0.3, 2.1), P(-0.72, 1.55)], c); k.bar(P(0, 3.25), P(e * 0.85, 3.45), 0.16, c); k.bar(P(e * 0.85, 3.45), P(e * 0.9, 2.7), 0.12, c); } }
        k.door(0, 0.06, 1.3, 2.3, 0x35506a, { trim, glass: 'half' }); k.lamp(0.98, 2.4, 0.18, { size: 0.14, tall: 0.2, reach: 4, power: 0.9 });
      } else {
        for (const x of big ? [-w * 0.27, w * 0.27] : [0]) { k.box(2.3, 2.6, 0.06, 0x35506a, x, 1.36, 0.03, 'k'); for (let i = 1; i < 8; i++) k.box(0.02, 2.6, 0.01, 0x263c50, x - 1.15 + i * 0.2875, 1.36, 0.062, 'k'); for (const y of [0.55, 2.15]) k.box(2.2, 0.08, 0.02, IRON, x, y, 0.07, 'k'); k.box(2.6, 0.16, 0.1, trim, x, 2.74, 0.05, 'k'); }
        for (const x of spread(-W + 1.3, W - 1.3, Math.round(w / 3.2))) if (!(big ? [-w * 0.27, w * 0.27] : [0]).some(q => Math.abs(q - x) < 1.8)) k.window(`f${x.toFixed(0)}`, x, 1.7, 0.6, 0.75, { trim, over: 2, head: false });
      }
      if (big) { const white = b.color !== 0x2f2f2f, y = still ? h - 1 : h - 1.35; k.board = { text: 'KILBRAE', at: k.where(0, y, 0.035), w: still ? 9 : 8, h: still ? 1.15 : 1.25, bg: white ? '#f2efe6' : '#2f2f2f', fg: white ? '#20262a' : '#e9e3d2' }; }
    });
    wall(k, 'k', D, () => { for (const x of spread(-W + 1.6, W - 1.6, Math.round(w / 3.4))) k.window('k' + x.toFixed(0), x, 1.8, 0.6, 0.75, { trim, over: 2, head: false }); });
    for (const s of ['l', 'r']) wall(k, s, W, () => { k.window(s, 0, h * 0.72, 0.9, 1, { trim, over: 1, head: false }); for (const u of [-d * 0.28, d * 0.28]) k.window(s + (u > 0), u, 1.8, 0.6, 0.75, { trim, over: 2, head: false }); });
    for (let i = 0; i < (big ? 5 : 2); i++) k.at(W + 0.55, 0, -d * 0.36 + i * 0.75, 0, () => THINGS.barrel(k)); void n;
  },
  // Where the barley was dried: a white tower under the roof every distillery has, tipped up like a pagoda's.
  kiln(k, w, d, h, o) {
    const W = w / 2, e = h - 2.6, trim = 0x2f3638, slate = 0x4a5158; void d;
    for (const s of ['f', 'k', 'l', 'r']) wall(k, s, W, () => { rows(k, 0.4, e, o.wall, () => [-W, W], { low: 0.94 }); if (s === 'f') k.door(0, 0.06, 1.1, 2.1, 0x35506a, { trim, glass: 'top' }); for (const y of [4.2, 7]) k.window(s + y, 0, y, 0.8, 1.05, { trim, over: 1, head: false }); });
    corners(k, W, W, 0.4, e, o.wall); k.box(w + 0.06, 1.1, w + 0.06, 0x5b5650, 0, -0.15, 0, 'd'); k.box(w + 0.1, 0.16, w + 0.1, trim, 0, e, 0);
    k.hip({ x0: -W, x1: W, z0: -W, z1: W, e: e + 0.06, r: h + 1.4, over: 0.45, roof: slate, trim });
    k.box(1.9, 1.7, 1.9, trim, 0, h + 0.7, 0, 'd'); for (const yaw of [0, 1, 2, 3]) k.at(0, h + 0.9, 0, yaw * Math.PI / 2, () => { for (let i = 0; i < 5; i++) k.box(1.5, 0.07, 0.05, 0x59666a, 0, -0.35 + i * 0.22, 0.97, 'k'); });
    k.at(0, h + 1.5, 0, Math.PI / 4, () => { k.rod([0, 0, 0], [0, 0.4, 0], 2.05, 1.25, 4, slate); k.rod([0, 0.4, 0], [0, 1.5, 0], 1.25, 0.35, 4, slate); k.rod([0, 1.5, 0], [0, 2.1, 0], 0.35, 0.1, 4, slate); }); k.bar([0, h + 3.6, 0], [0, h + 4.3, 0], 0.05, 0xc9a24a, true);
  },
  // Somewhere long with a lot of people in it: a depot, a lodge, a grange. Windows all down it and a wide door under a hood.
  hall(k, w, d, h, o) {
    const W = w / 2, D = d / 2, { trim } = o, gable = d > w * 1.05, rise = Math.min(w, d) / 2 * 0.72, lodge = h > 5.5 && !gable, base = { wall: o.wall, trim: lodge ? 0xc9b48a : trim, roof: lodge ? 0x4f5f58 : o.roof, foot: 0x8f8a7e, y0: 0.4, over: lodge ? 1 : 0.7, rake: 0.6 }, t = base.trim;
    mass(k, gable, { ...base, x0: -W, x1: W, z0: -D, z1: D, e: h, r: h + rise, step: lodge ? 0.36 : 0.21 });
    k.at(0, 0, D, 0, () => {
      for (const e of [-1, 1]) { k.box(0.12, 2.2, 0.1, t, e * 0.92, 1.1, 0.05, 'kd'); k.at(e * 0.43, 0, 0, 0, () => k.leaf(0.84, 2.14, 0x3f5a4c, { glass: 'half', id: 'door', knob: 0xc9a24a })); } k.box(2.1, 0.14, 0.12, t, 0, 2.24, 0.05, 'k');
      portico(k, 0, 0.12, 2.8, 1.5, 2.55, { ...base, trim: t }, lodge ? 0 : 2); k.box(2.9, 0.12, 1.3, STEP, 0, 0.06, 0.65, 'k'); k.lamp(1.25, 2.1, 0.18, { size: 0.13, tall: 0.2, reach: 4, power: 0.9 });
      const xs = spread(1.95, W - 1.2, Math.max(1, Math.round((W - 2.4) / 2.1))); for (const e of [-1, 1]) xs.forEach((x, i) => { k.window(`f${e}${i}`, e * x, 1.75, 1.25, 1.4, { trim: t, over: 2 }); if (h > 5.5) k.window(`u${e}${i}`, e * x, h - 1.25, 1.1, 1.2, { trim: t, over: 1 }); });
      if (gable) k.window('a', 0, h + rise * 0.35, 1, 1.1, { trim: t, over: 1 }); else if (lodge) dormer(k, 0, 0.35, h - 0.1, h + 0.5, h + rise * 0.94, 5, -D * 0.7, base, () => { for (const x of [-1.15, 0, 1.15]) k.window(`d${x}`, x, h + 0.55 + (x ? 0 : 0.3), 0.95, x ? 1.1 : 1.7, { trim: t, over: 1, head: false }); });
    });
    for (const s of ['l', 'r', 'k']) { const len = s === 'k' ? w : d; wall(k, s, s === 'k' ? D : W, () => spread(-len / 2 + 1.5, len / 2 - 1.5, Math.max(2, Math.round(len / 3))).forEach((u, i) => { k.window(`${s}${i}`, u, 1.75, 1.1, 1.35, { trim: t, over: 2 }); if (h > 5.5) k.window(`${s}u${i}`, u, h - 1.25, 1, 1.15, { trim: t, over: 1 }); })); }
    if (lodge) k.chimney(W * 0.62, -D * 0.2, 1.3, 1, h + 0.2, h + rise + 1.1, 0x8a8578); else k.chimney(gable ? 0 : W * 0.5, gable ? -D * 0.5 : 0, 0.62, 0.6, h, h + rise + 0.7, o.brick);
  },
  // The town's water, up where you see it from the hills: a tank on four legs, over a shed for the pump.
  watertower(k, w, d, h, o) {
    const W = w / 2 - 0.15, base = h * 0.62, r = w / 2 + 0.25, steel = 0x7f888e; void d;
    k.at(0, 0, 0, 0, () => k.gable({ x0: -1.45, x1: 1.45, z0: -1.45, z1: 1.45, y0: 0.2, e: 2.1, r: 2.9, wall: 0x8a8f86, trim: CREAM, roof: TIN, foot: 0x8f8a7e, over: 0.2, rake: 0.2 })); k.at(0, 0, 1.45, 0, () => k.door(0, 0.05, 0.9, 1.85, 0x4f6a5a, { trim: CREAM, glass: 'top' }));
    for (const yaw of [0, 1, 2, 3]) k.at(0, 0, 0, yaw * Math.PI / 2, () => { k.bar([W, 0, W], [W * 0.8, base, W * 0.8], 0.24, steel); for (const [a, b] of [[0, 0.5], [0.5, 1]]) { const p = t => W * (1 - 0.2 * t), y = t => base * t; k.bar([-p(a), y(a) + 0.2, p(a)], [p(b), y(b), p(b)], 0.07, steel); k.bar([p(a), y(a) + 0.2, p(a)], [-p(b), y(b), p(b)], 0.07, steel); k.bar([-p(b), y(b), p(b)], [p(b), y(b), p(b)], 0.14, steel); } });
    k.rod([0, 0.2, 0], [0, base, 0], 0.22, 0.22, 8, steel); k.rod([0, base - 0.9, 0], [0, base, 0], 0.5, r, 16, rgb(o.wall, 0.8)); k.rod([0, base, 0], [0, h - 0.6, 0], r, r, 16, o.wall); k.rod([0, h - 0.6, 0], [0, h + 0.9, 0], r + 0.12, 0.12, 16, 0x4f6f78); k.rod([0, h + 0.9, 0], [0, h + 1.3, 0], 0.09, 0.05, 6, IRON);
    k.rod([0, base - 0.06, 0], [0, base + 0.02, 0], r + 0.6, r + 0.6, 16, 0x5f676c); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, c = (i + 1) / 16 * Math.PI * 2, q = r + 0.55; k.bar([Math.cos(a) * q, base, Math.sin(a) * q], [Math.cos(a) * q, base + 0.9, Math.sin(a) * q], 0.04, steel); k.bar([Math.cos(a) * q, base + 0.9, Math.sin(a) * q], [Math.cos(c) * q, base + 0.9, Math.sin(c) * q], 0.05, steel); }
    for (const e of [-0.2, 0.2]) k.bar([W + 0.1, 0.4, e], [W * 0.8 + 0.12, base, e], 0.05, IRON); for (let y = 0.8; y < base; y += 0.42) k.bar([W + 0.1 - W * 0.2 * y / base, y, -0.2], [W + 0.1 - W * 0.2 * y / base, y, 0.2], 0.04, IRON);
    k.board = { text: MAPS[MAP_ID].name.toUpperCase(), at: k.where(0, base + (h - 0.6 - base) * 0.58, r + 0.03), w: 1.9, h: 0.42, bg: '#e9ecec', fg: '#2f5d6a' };
  },
  // A lookout's cab on a steel frame. The stairs round it, the gallery and the watch room's glass are sightMesh.js's `walltower`, the gallery at 14 m (towers.js).
  firetower(k, w, d, h, o) {
    const W = w / 2 - 0.12, top = 13.9, steel = 0x767d80, n = 5; void d;
    for (const yaw of [0, 1, 2, 3]) k.at(0, 0, 0, yaw * Math.PI / 2, () => { k.bar([W, -0.6, W], [W, top, W], 0.2, steel); for (let i = 0; i < n; i++) { const a = i * top / n, b = (i + 1) * top / n; k.bar([-W, a + 0.1, W], [W, b, W], 0.07, steel); k.bar([W, a + 0.1, W], [-W, b, W], 0.07, steel); k.box(w, 0.14, 0.12, steel, 0, b, W); } });
    k.box(w, 0.2, w, PLANK, 0, top, 0); boards(k, false, { x0: -w / 2, x1: w / 2, z0: -w / 2, z1: w / 2, y0: top, e: h - 1, r: h - 0.99, wall: 0xb9bda9, trim: CREAM, roof: 0x9a4a3a, foot: null, over: 0, rake: 0, snow: false, ridge: false });
    k.hip({ x0: -w / 2, x1: w / 2, z0: -w / 2, z1: w / 2, e: h - 0.9, r: h + 0.7, over: 0.5, roof: 0x9a4a3a, trim: CREAM }); k.bar([0, h + 0.7, 0], [0, h + 2.4, 0], 0.05, IRON); void o;
  },
  // Whatever has its front drawn elsewhere: the walls and the roof, and windows on the sides nobody else draws.
  plain(k, w, d, h, o) {
    const W = w / 2, D = d / 2, low = h < 4, rise = low ? 1.1 : d * 0.32, base = { wall: o.wall, trim: o.trim, roof: o.roof, foot: 0x8f8a7e, y0: 0.24, over: 0.34, rake: 0.28 };
    mass(k, false, { ...base, x0: -W, x1: W, z0: -D, z1: D, e: h, r: h + rise });
    for (const s of ['l', 'r', 'k']) { const len = s === 'k' ? w : d; wall(k, s, s === 'k' ? D : W, () => spread(-len / 2 + 1.3, len / 2 - 1.3, Math.max(2, Math.round(len / 3.2))).forEach((u, i) => { k.window(s + i, u, 1.65, 0.9, 1.1, { trim: o.trim, over: 1, head: !skin, curtain: o.cur }); if (h > 5) k.window(`${s}u${i}`, u, h - 1.4, 0.86, 1.15, { trim: o.trim, over: 1, head: !skin, curtain: o.cur }); })); }
    k.chimney(-W * 0.62, -D * 0.3, 0.62, 0.6, h, h + rise + 0.6, skin ? o.wall : o.brick);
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
    const shop = shopOf(b), o = (skin = skinOf(b), dress(b, n)), k = new Kit(n * 17 + 5);
    MAKE[kind](k, w, d, b.h, o, { ...b, name: shop?.name, hidden: shop?.hidden, sign: shop?.kind === 'coop', towered: near2(b), hut: (world.BOTHIES ?? []).some(q => q.house === n) }, n);
    if (b.porch) k.at(0, 0, d / 2, 0, () => porch(k, w, b.h, { ...o, sign: kind === 'shell' }));
    k.box(w - 0.2, 1.6, d - 0.2, 0x7f7a6e, 0, -0.75, 0, 'ud');                                        // what it stands on, where the ground falls away
    for (const q of k.windows) q.evening = q.id === 'door' ? 0 : k.r() < (/^f/.test(q.id) ? 0.7 : 0.35) ? 0.75 + k.r() * 0.25 : 0;
    // A lantern on the wall by the front door (hygge.js), where the house has none of its own there. It lights the boards round it.
    const front = kind === 'shell' ? null : k.doors.find(q => q.id === 'door' && q.out.z - q.foot.z > 0.9), near = front && (k.lamps ?? []).some(l => Math.hypot(l.at.x - front.foot.x, l.at.z - front.foot.z) < 2.5);
    if (front && !near) { const { x, y: up, z } = front.foot, side = n % 2 ? 1 : -1; k.box(0.05, 0.05, 0.2, 0x2f3536, x + side * (front.w / 2 + 0.34), up + 1.98, z + 0.1); k.lamp(x + side * (front.w / 2 + 0.34), up + 1.78, z + 0.2, { size: 0.12, tall: 0.2, reach: 3, power: 0.8 }); }
    const g = k.build(), yaw = Math.atan2(f[0], f[1]);
    g.position.set(b.x, y, b.z); g.rotation.y = yaw; g.updateMatrixWorld(true); g.traverse(q => q.layers.enable(mirror));
    if (k.board) names.push({ ...k.board, g });
    all.push({ g, b, y, snow: -1, night: -1 }); group.add(lightenHouse(g));
  }
  // Far off: a box and a roof each, as they always were, for whichever is not drawn whole.
  const plain = (geo, m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ flatShading: true }), all.length)) => { m.frustumCulled = false; m.count = 0; m.layers.enable(mirror); group.add(m); return m; };
  const tri = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(q => new THREE.Vector2(...q))), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  const walls = plain(new THREE.BoxGeometry(1, 1, 1)), tops = plain(tri), col = new THREE.Color(), q0 = new THREE.Quaternion(), turned = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), at = new THREE.Vector3(), size = new THREE.Vector3();
  const stamp = () => {
    let i = 0;
    for (const { g, b, y } of all) if (!g.visible) {
      const long = b.w > b.d; walls.setMatrixAt(i, M4.compose(at.set(b.x, y + b.h / 2, b.z), q0, size.set(b.w, b.h, b.d))); walls.setColorAt(i, col.set(b.color));
      tops.setMatrixAt(i, M4.compose(at.set(b.x, y + b.h, b.z), long ? turned : q0, size.set((long ? b.d : b.w) + 0.7, TUSCAN ? Math.min(2.2, b.h * 0.3) : Math.min(b.h, 14) * 0.5, (long ? b.w : b.d) + 0.6))); tops.setColorAt(i++, col.set(b.tiles ?? 0x55504d));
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
