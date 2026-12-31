// The rest of the shops and makers' sheds of trade.js: a race shop in a stone barn, a collector's lock-up, Red Ferrule, and where saddles, cranks, hubs, frames, bells and nearly everything else are made. Each has a
// reason to be where it stands (docs/trade.md). In each one's frame: u along the front, v out of it. Looks only; tradeMesh.js puts them up.
import { CREAM, IRON, STEEL, WOOD, PALE, DARK, BRASS, post, counter, mug, plus, spun, shell, pendant, bin } from './tradeKit.js';

const { sin, cos, PI, abs } = Math, row = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * (n > 1 ? i / (n - 1) : 0.5));
const grid = (us, ys, v, yaw = 0) => ys.flatMap(y => us.map(u => [u, y, v, yaw])), along = (vs, ys, u, yaw) => ys.flatMap(y => vs.map(v => [u, y, v, yaw]));
// A wheel's worth of teeth, flat to +z.
const cog = (k, r, n, color, x, y, z, thick = 0.06) => { k.tub(r, r, thick, n * 2, color, x, y, z, { lie: true }); for (let i = 0; i < n; i++) k.put(x, y, z, [0, 0, i / n * 2 * PI], () => k.box(r * 0.16, r * 0.14, thick, color, 0, r * 1.03, 0)); };

// ---- Marginal Gains. Outside, the stone barn it was for four hundred years; inside, a laboratory.
function race(k) {
  const STONE = 0xb9a585, BLACK = 0x23272b, W = 0xe8e6df;
  shell(k, { w: 5, d: 3.4, eave: 3.3, peak: 4.9, along: 'x', wall: 'stone', color: STONE, face: { big: 1.35, mortar: 0x9a8b70 }, inner: W, shine: 0.36, base: 0x8d7d63, front: [3.3, 2.75], trim: BLACK, windows: [[0, 1.7, 1, 1]], glass: { cols: 1, rows: 1 }, ceiling: W,
    roof: { color: 0xb5663f, kind: 'shingle', piece: 0.42, course: 0.36, out: 0.45, ends: [0.3, 0.3], trim: 0x8a5236, under: 0x9a8b70, moss: 0.04 } });
  k.box(9.7, 0.02, 6.5, 0xcfcdc6, 0, 0.012, 0, { no: 'u' }); for (const v of [-2, 0, 2]) k.box(9.6, 0.004, 0.02, 0x9b9a95, 0, 0.026, v, { no: 'u' });
  // The black frame that was pushed through the wall, and the name on it as small as they dared.
  k.box(6.9, 0.22, 0.9, BLACK, 0, 2.86, 3.6); for (const e of [-1, 1]) k.box(0.1, 2.8, 0.9, BLACK, e * 3.4, 1.4, 3.6); k.text('MARGINAL GAINS', -2.35, 2.86, 4.06, 0.12, W, { fat: 1.1 });
  k.put(-5.35, 0, 4.3, [0, 0.25, 0], () => { k.box(0.5, 2.1, 0.12, BLACK, 0, 1.05, 0); k.put(0.02, 1.06, 0.07, [0, 0, PI / 2], () => k.text('MARGINAL GAINS', 0, 0, 0, 0.2, W, { max: 1.8 })); });
  // Its light runs in lines.
  k.glow('lamps', 0.75, () => { for (const v of [-1.7, 0.6]) k.box(8.4, 0.03, 0.05, 0xffe2b0, 0, 3.2, v, { no: 't' }); });
  counter(k, 3.0, -0.4, 2, W, BLACK); k.box(9.2, 1.86, 0.03, 0xd9d6cc, 0, 1.75, -3.24, { no: 'b' });
  // One groupset, on a plinth, under glass, with a rope round it.
  k.box(0.7, 0.9, 0.7, W, -0.9, 0.45, 0.9); cog(k, 0.17, 14, STEEL, -0.9, 1.22, 0.9, 0.02); k.beam([-0.9, 1.22, 0.93], [-0.74, 0.98, 0.95], 0.03, 0.05, BLACK); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(0.02, 0.62, 0.02, BLACK, -0.9 + a * 0.32, 1.21, 0.9 + b * 0.32); k.box(0.66, 0.02, 0.66, BLACK, -0.9, 1.53, 0.9);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { k.tub(0.02, 0.02, 0.85, 6, BRASS, -0.9 + a * 0.75, 0.43, 0.9 + b * 0.75); const n = b === -1 ? a === -1 ? [1.5, 0] : [0, 1.5] : a === 1 ? [-1.5, 0] : [0, -1.5]; k.beam([-0.9 + a * 0.75, 0.78, 0.9 + b * 0.75], [-0.9 + a * 0.75 + n[0], 0.78, 0.9 + b * 0.75 + n[1]], 0.03, 0.03, 0xa8362c, { no: 'fb' }); }
  // The wind tunnel: a ring for the fan, a stool to be blown at on. The scale by the counter, for socks.
  k.put(-4.55, 1.35, -0.7, [0, PI / 2, 0], () => { for (let i = 0; i < 16; i++) k.beam([cos(i / 8 * PI) * 0.95, sin(i / 8 * PI) * 0.95, 0], [cos((i + 1) / 8 * PI) * 0.95, sin((i + 1) / 8 * PI) * 0.95, 0], 0.16, 0.34, BLACK, { no: 'fb' }); for (const y of [-0.5, 0, 0.5]) k.box(1.7, 0.02, 0.02, STEEL, 0, y, 0.18); }); k.box(0.5, 0.42, 1.2, BLACK, -4.55, 0.2, -0.7);
  k.box(0.34, 0.05, 0.34, IRON, 3.6, 1.03, -0.36); k.box(0.12, 0.12, 0.03, 0x9fc9a0, 3.6, 1.12, -0.2);
  // Out in front: two cypresses that were here first, and a rack that takes one kind of wheel.
  for (const u of [-6.2, 6.2]) { k.tub(0.16, 0.2, 0.5, 6, DARK, u, 0.1, 2.6); k.tub(0.42, 0.62, 1.5, 7, 0x3f5a3a, u, 1, 2.6, { uneven: 0.1 }); k.tub(0, 0.46, 2.6, 7, 0x456340, u, 3, 2.6, { uneven: 0.1 }); }
}

// ---- New Old Stock. One room, boxes to the ceiling, a green front that has not been painted since he bought it.
const KRAFT = [0xc7a36f, 0xb98f5b, 0xd0b48a, 0x9c8560, 0xa9b3a8, 0x7b8fa3, 0xb5533c, 0xd9c98f, 0x5f7d6a];
function collector(k) {
  const GREEN = 0x3d5a47, BRICK = 0x96584a;
  shell(k, { w: 2.5, d: 3, eave: 3.4, wall: 'brick', color: BRICK, face: { big: 0.85, deep: 0.03, mortar: 0xa79a88 }, inner: 0xb99f78, shine: 0.3, floor: 0x7d6245, front: [1.55, 2.4], trim: GREEN, ceiling: 0xa98f69 });
  k.box(5.3, 0.5, 6.3, 0x7f4a3f, 0, 3.68, 0); k.box(5.5, 0.12, 6.5, CREAM, 0, 3.96, 0, { s: 0.14 }); k.box(4.9, 0.62, 0.14, GREEN, 0, 2.86, 3.1); k.text('NEW OLD STOCK', 0, 2.88, 3.18, 0.3, 0xd9b968, { max: 4.4 });
  for (const e of [-1, 1]) { k.box(0.75, 2.5, 0.12, GREEN, e * 2.05, 1.2, 3.08); k.glow('shop', 0.55, () => k.box(0.5, 1.1, 0.04, 0xe8cf97, e * 2.05, 1.5, 3.15, { no: 'b' })); for (const y of [1.2, 1.6]) for (let i = 0; i < 3; i++) k.box(0.13, 0.14 + k.dice() * 0.12, 0.05, KRAFT[(k.dice() * 9) | 0], e * 2.05 - 0.16 + i * 0.16, y, 3.19); }
  // An awning that has seen every summer.
  for (let i = 0; i < 9; i++) k.both([-2.45 + i * 0.544, 2.62, 3.15], [-1.906 + i * 0.544, 2.62, 3.15], [-1.906 + i * 0.544, 2.2, 4.05], [-2.45 + i * 0.544, 2.2, 4.05], i % 2 ? 0xd8c9a4 : 0x4f6d57);
  // Boxes: both side walls and over the counter, on shelves, their labels to you, some pulled out to look at.
  const stack = (u, v, yaw, L, y0, y1) => k.put(u, 0, v, [0, yaw, 0], () => { for (let y = y0; y < y1; y += 0.36) { k.box(L, 0.03, 0.36, WOOD, 0, y, 0); for (let x = -L / 2 + 0.03; x < L / 2 - 0.12;) { const w = Math.min(0.12 + k.dice() * 0.24, L / 2 - x - 0.02), h = 0.12 + k.dice() * 0.18, c = KRAFT[(k.dice() * 9) | 0], out = k.dice() < 0.1 ? 0.09 : 0; k.box(w - 0.015, h, 0.3, c, x + w / 2, y + 0.015 + h / 2, out, { no: 'bu', by: 0.08 }); k.box(w * 0.55, h * 0.4, 0.01, CREAM, x + w / 2, y + h * 0.5, 0.155 + out, { no: 'btulr' }); x += w; } } });
  k.glow('shop', 0.12, () => { stack(-2.17, -0.1, PI / 2, 5.2, 0.12, 0.85); stack(-2.17, -0.1, PI / 2, 5.2, 2.32, 3.1); stack(2.17, 0.4, -PI / 2, 4.2, 0.12, 3.1); stack(0, -2.68, 0, 4.2, 2.3, 3.1); });
  counter(k, 0.7, -1.5, 2, GREEN); k.box(0.5, 0.36, 0.3, 0x8b9ea3, 1.15, 1.2, -1.4); k.tub(0.03, 0.12, 0.05, 8, BRASS, 0.1, 1.03, -1.3); k.beam([0.1, 1.05, -1.3], [0.1, 1.4, -1.36], 0.03, 0.03, BRASS); k.glow('lamps', 1.2, () => k.tub(0.05, 0.16, 0.12, 9, 0x5d8a5c, 0.1, 1.42, -1.28));
  { const a = [1.35, 0, 1.5], b = [1.88, 3, 1.5]; for (const e of [-0.2, 0.2]) k.beam(plus(a, [0, 0, e]), plus(b, [0, 0, e]), 0.05, 0.06, 0x8a6236); for (let i = 1; i < 9; i++) k.box(0.05, 0.03, 0.42, 0x8a6236, a[0] + (b[0] - a[0]) * i / 9, i / 3, 1.5); }
  pendant(k, -0.4, 2.35, 0.6, GREEN, 3.4);
  k.put(-2.95, 0, 3.6, [0, 0.4, 0], () => { k.box(0.5, 0.34, 0.4, KRAFT[0], 0, 0.17, 0); k.box(0.42, 0.26, 0.34, KRAFT[5], 0.04, 0.47, 0, { r: [0, 0.3, 0] }); });
}

// ---- Red Ferrule. Narrow, tall, dark wood, and every color there is inside.
const CANDY = [0xe8642c, 0xf0c648, 0x9dbb5e, 0x2f8f7c, 0x5fb0c9, 0x3a5aa0, 0x8c5aa0, 0xd8506e, 0xf0a7b0, 0xf4e7cf];
function ferrule(k) {
  const TIMBER = 0x5b4030, RED = 0xc4372c, PLASTER = 0xefe4cd, w = 2.7, d = 3.9;
  shell(k, { w, d, eave: 5.3, peak: 6.5, wall: 'board', dv: 99, color: PLASTER, inner: 0xe9d8b6, shine: 0.34, floor: 0xb58d62, front: [2.15, 2.5], trim: TIMBER, panes: [[0, 4.3, 3.1, 1.25]], windows: [[0, 4.3, 1.4, 1]], glass: { cols: 10, rows: 1 }, roof: { color: 0x54606a, kind: 'slate', piece: 0.34, course: 0.34, out: 0.55, ends: [0.4, 0.7], trim: TIMBER, under: 0x8a6a4c, deep: 0.3 } });
  k.box(w * 2 - 0.2, 0.05, d * 2 - 0.2, PALE, 0, 3.05, 0);
  // The front: posts, a little roof over the way in, lattice upstairs, the red cloth.
  for (const e of [-1, 1]) { k.box(0.16, 5.2, 0.14, TIMBER, e * w, 2.6, d + 0.05); k.box(0.14, 1.8, 0.12, TIMBER, e * 1.75, 4.3, d + 0.05); } for (const y of [3.35, 5.2]) k.box(w * 2 + 0.2, 0.16, 0.16, TIMBER, 0, y, d + 0.06);
  k.slope([-w - 0.35, 2.72, d + 1.15], [w + 0.35, 2.72, d + 1.15], [w + 0.35, 3.3, d + 0.05], [-w - 0.35, 3.3, d + 0.05], { color: 0x54606a, kind: 'slate', piece: 0.34, course: 0.3, trim: TIMBER, thick: 0.08, deep: 0.2 });
  for (let i = 0; i < 4; i++) k.both([-1.62 + i * 0.82, 1.75, d + 0.2], [-0.84 + i * 0.82, 1.75, d + 0.2], [-0.84 + i * 0.82, 2.5, d + 0.2], [-1.62 + i * 0.82, 2.5, d + 0.2], RED); k.tub(0.02, 0.02, 3.6, 6, TIMBER, 0, 2.52, d + 0.2, { r: [0, 0, PI / 2] }); k.text(k.sign ?? 'RED FERRULE', 0, 2.12, d + 0.215, 0.3, CREAM, { max: 2.7 });
  k.put(w + 0.12, 4.15, d + 0.5, [], () => { k.box(0.06, 1.5, 0.5, RED, 0, 0, 0); for (const e of [-1, 1]) k.put(e * 0.04, 0, 0, [0, e * PI / 2, 0], () => { k.tub(0.16, 0.16, 0.02, 12, CREAM, 0, 0.42, 0, { lie: true }); k.tub(0.07, 0.07, 0.03, 10, RED, 0, 0.42, 0, { lie: true }); k.box(0.16, 0.62, 0.02, CREAM, 0, -0.18, 0); }); });
  for (const e of [-1, 1]) k.put(e * 2.35, 2.25, d + 0.95, [], () => { k.beam([0, 0.42, 0], [0, 0.2, 0], 0.015, 0.015, IRON); k.glow('lamps', 1, () => { k.tub(0.12, 0.17, 0.12, 10, 0xe9704f, 0, 0.12, 0); k.tub(0.17, 0.12, 0.14, 10, 0xe9704f, 0, -0.01, 0); }); });
  for (const y of [2.76, 2.1]) k.box(4.7, 0.06, 0.05, TIMBER, 0, y, -3.72);      // the two rails the forks hang on
  // Four hundred kinds of small thing, a drawer each.
  k.glow('shop', 0.2, () => { for (const [e, v0, v1] of [[-1, -3.6, 3.4], [1, -0.6, 3.4]]) { const n = Math.round((v1 - v0) / 0.2); k.box(0.3, 1.0, v1 - v0, TIMBER, e * 2.4, 0.5, (v0 + v1) / 2); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) k.put(e * 2.24, 0.12 + j * 0.185, v0 + (i + 0.5) * 0.2, [0, -e * PI / 2, 0], () => { k.box(0.18, 0.165, 0.02, CANDY[(i * 3 + j * 7 + ((k.dice() * 2) | 0)) % 10], 0, 0, 0, { no: 'b' }); k.box(0.03, 0.03, 0.02, BRASS, 0, 0, 0.018, { no: 'b' }); }); } });
  counter(k, 1.2, -1.7, 2, RED, PALE); k.put(1.75, 1, -1.75, [], () => { k.box(0.55, 0.42, 0.36, STEEL, 0, 0.21, 0); k.box(0.5, 0.05, 0.3, IRON, 0, 0.45, 0); for (const u of [-0.12, 0.12]) k.tub(0.03, 0.03, 0.1, 6, IRON, u, 0.2, 0.2); }); for (let i = 0; i < 5; i++) mug(k, 1.0 + i * 0.1, 1, -1.55, CANDY[i * 2]);
  for (const v of [2.2, -0.2]) pendant(k, 0, 2.45, v, RED, 3); k.bench(-1.4, 0, d + 0.75, 1.2, 0, { color: PALE, legs: TIMBER });
  for (const [u, c] of [[2.0, 0xc85a3a], [2.35, 0x5c8a4a]]) { k.tub(0.17, 0.13, 0.28, 8, 0x5b7f8c, u, 0.12, d + 0.6); for (let i = 0; i < 6; i++) k.lump(0.1, i % 3 ? 0x5c8a4a : c, u + sin(i * 2.4) * 0.1, 0.34 + i * 0.03, d + 0.6 + cos(i * 2.4) * 0.1); }
}

// ---- Birchall & Daughters: saddles. A croft on the loch with its thatch swapped for slate, hides out in the wind.
const saddle = (k, x, y, z, yaw, color, s = 1) => k.put(x, y, z, [0, yaw, 0], () => { k.box(0.16 * s, 0.045 * s, 0.13 * s, color, 0, 0, -0.08 * s); k.box(0.05 * s, 0.04 * s, 0.17 * s, color, 0, -0.004, 0.07 * s); k.box(0.1 * s, 0.045 * s, 0.05 * s, color, 0, -0.03 * s, -0.12 * s); k.beam([0.02 * s, -0.05 * s, -0.1 * s], [0.02 * s, -0.05 * s, 0.12 * s], 0.012, 0.012, STEEL, { no: 'fb' }); });
const TAN = [0x9a5a2c, 0x6d3a1f, 0x2b211c, 0xb9803f, 0x7a2f22];
function birchall(k) {
  const STONE = 0x8d8a80, BLUE = 0x3f6173;
  shell(k, { w: 4.4, d: 3.4, eave: 2.95, peak: 4.7, along: 'x', wall: 'stone', color: STONE, face: { big: 1.2 }, inner: 0xd8cbb0, shine: 0.28, floor: 0x86684a, front: [2.1, 2.45], trim: BLUE, windows: [[0.3, 1.6, 0.8, 0.9]],
    roof: { color: 0x5b6168, kind: 'slate', out: 0.32, ends: [0.15, 0.15], trim: BLUE, under: 0x8d6f4d, moss: 0.1 } });
  k.board('BIRCHALL & DAUGHTERS', 0, 2.84, 3.95, 3.9, 0.46, 0x2f4a58, 0xe3c98c, { tall: 0.25 }); k.text('SADDLES 1866', 3.15, 2.2, 3.53, 0.14, CREAM);
  for (const e of [-1, 1]) { k.box(0.75, 1.2, 0.7, STONE, e * 4.05, 4.75, 0, { s: 0.12 }); k.tub(0.1, 0.13, 0.3, 7, 0xa8664a, e * 4.05, 5.5, 0); } k.smoke.push({ x: 4.05, y: 5.8, z: 0 });
  // The press, its brass forms, the bench where each is hammered, the stove.
  k.box(2.2, 0.08, 0.7, WOOD, -3.15, 0.88, -2.85); for (const u of [-4.1, -2.2]) k.box(0.1, 0.85, 0.6, DARK, u, 0.42, -2.85); TAN.slice(0, 4).forEach((c, i) => saddle(k, -3.85 + i * 0.5, 1.02, -2.8, 0.4, c, 2.3)); k.beam([-2.35, 0.95, -2.6], [-2.1, 1.1, -2.4], 0.03, 0.03, WOOD); k.tub(0.05, 0.05, 0.12, 8, BRASS, -2.1, 1.1, -2.4, { r: [0, 0, PI / 2] });
  k.put(-3.6, 0, 0.9, [], () => { k.box(0.7, 0.8, 0.9, IRON, 0, 0.4, 0); for (const v of [-0.3, 0.3]) k.tub(0.05, 0.05, 1.3, 7, STEEL, 0, 1.4, v); k.box(0.6, 0.2, 0.8, IRON, 0, 2.05, 0); saddle(k, 0, 0.86, 0, 0.2, BRASS, 1.6); });
  k.put(0.2, 0, -2.7, [], () => { k.tub(0.55, 0.6, 0.8, 12, 0x7a5a3e, 0, 0.4, 0, { end: 0x5f4a36 }); for (const y of [0.18, 0.64]) k.tub(0.61, 0.62, 0.05, 12, IRON, 0, y, 0, { open: true }); });
  counter(k, 2.8, 0.3, 2.2, BLUE); saddle(k, 2.5, 1.06, 0.4, 0.5, TAN[0], 1.2); saddle(k, 3.3, 1.06, 0.38, -0.3, TAN[1], 1.2);
  for (const u of [-1.6, 2.4]) pendant(k, u, 2.2, 0.6, BLUE, 2.95);
  // Hides, out in the wind on their lines; the bin; a bench that looks at the water.
  for (let j = 0; j < 2; j++) { const v = 2.0 - j * 3; for (const s of [-1.3, 1.3]) k.tub(0.05, 0.06, 2, 6, DARK, 5.9, 0.95, v + s); k.beam([5.9, 1.9, v - 1.3], [5.9, 1.9, v + 1.3], 0.04, 0.04, DARK); for (let i = 0; i < 2; i++) { const z = v - 0.62 + i * 1.22, c = TAN[(i + j * 2) % 4], P = [[-0.42, 1.88], [0.42, 1.88], [0.52, 1.2], [0.4, 0.62], [0.12, 0.5], [-0.2, 0.42], [-0.5, 0.7], [-0.46, 1.3]]; for (let n = 1; n < 7; n++) k.both(...[P[0], P[n], P[n + 1], P[0]].map(([a, y], q) => [5.9 + 0.05 * sin(y * 5 + i), y, z + a]), k.tint(c, 0.02)); } }
  bin(k, -3.3, 4.5, 0.2, 0x7a2f22, () => { for (let i = 0; i < 9; i++) saddle(k, (k.dice() - 0.5) * 0.55, 0.54 + k.dice() * 0.1, (k.dice() - 0.5) * 0.3, k.dice() * 6, TAN[i % 5], 1.1); }); k.bench(3.2, 0, 4.3, 1.6, 0, { color: BLUE, legs: IRON, back: true });
}

// ---- Whetstone Industries: cranks and freewheels. A brick mill on the rail trail; the sign goes round with the belts, and Al polishes.
const crank = (k, s, color, ring = true) => { if (ring) { cog(k, 0.52 * s, 22, color, 0, 0, 0, 0.05 * s); k.tub(0.36 * s, 0.36 * s, 0.07 * s, 16, IRON, 0, 0, 0, { lie: true }); for (let i = 0; i < 5; i++) k.put(0, 0, 0.05 * s, [0, 0, i * 1.2566], () => k.box(0.09 * s, 0.4 * s, 0.05 * s, color, 0, 0.2 * s, 0)); } k.beam([0, 0, 0.1 * s], [0, -0.98 * s, 0.13 * s], 0.13 * s, 0.09 * s, color); k.tub(0.12 * s, 0.12 * s, 0.14 * s, 10, color, 0, 0, 0.08 * s, { lie: true, end: IRON }); k.tub(0.1 * s, 0.1 * s, 0.11 * s, 10, color, 0, -0.98 * s, 0.13 * s, { lie: true, end: IRON }); };
function whetstone(k) {
  const BRICK = 0x9a5744, TRIM = 0x2f4038;
  shell(k, { w: 5.6, d: 3.9, eave: 3.7, peak: 4.9, along: 'x', wall: 'brick', color: BRICK, face: { big: 0.95, deep: 0.03, mortar: 0xb3a594 }, inner: 0xcdbfa6, shine: 0.26, floor: 0x8d7355, front: [2.5, 2.9], back: [1.2, 2.4], trim: TRIM, windows: [[-1.7, 2, 1.5, 1.9], [1.7, 2, 1.5, 1.9]], panes: [[-4.15, 2, 1.5, 1.9], [4.15, 2, 1.5, 1.9]], glass: { cols: 4, rows: 5 },
    roof: { color: 0x707a78, kind: 'tin', rust: 0x8a5a44, out: 0.4, ends: [0.3, 0.3], trim: TRIM, under: 0x8d6f4d } });
  // A lantern of glass along its ridge, to polish by.
  k.box(6, 0.75, 1.7, TRIM, 0, 5.1, 0, { no: 'u' }); k.box(6.3, 0.1, 2.1, 0x707a78, 0, 5.53, 0, { s: 0.16 }); for (const e of [-1, 1]) k.wall([-e * 3, e * 0.86], [e * 3, e * 0.86], 0, L => k.window(`top${e}`, L / 2, 5.14, 5.6, 0.48, { trim: TRIM, cols: 9, rows: 1, bare: true }));
  k.box(7, 0.6, 0.08, TRIM, 0, 3.34, 4.42); k.text('WHETSTONE INDUSTRIES', 0, 3.34, 4.47, 0.36, 0xe9ddc0, { max: 6.5 }); for (const e of [-1, 1]) k.beam([e * 3.2, 3.5, 4.4], [e * 3.2, 3.5, 3.9], 0.06, 0.06, IRON);
  // Al's bench of wheels, the rack of finished ones, the furnace, his chair.
  k.box(0.6, 0.85, 4.6, 0x4c5b57, -5, 0.42, -0.6); k.box(0.64, 0.05, 4.7, STEEL, -5, 0.87, -0.6); k.beam([-5, 3.05, -3.4], [-5, 3.05, 2.4], 0.06, 0.06, STEEL, { no: 'fb' }); for (const v of [-2, -0.6, 0.8]) { k.box(0.24, 0.3, 0.3, 0x4c5b57, -5, 1.05, v); for (const e of [-0.08, 0.08]) k.beam([-5 + e, 3.0, v + 0.35], [-5 + e, 1.2, v + 0.35], 0.012, 0.08, 0x5a4232, { no: 'fb' }); }
  k.box(3.2, 0.06, 0.08, IRON, -3.2, 2.35, -3.7); for (let i = 0; i < 7; i++) k.put(-4.55 + i * 0.45, 2.2, -3.66, [], () => crank(k, 0.36, i % 3 === 1 ? 0x3a3f42 : 0xdfe3e6));
  k.put(4.2, 0, -2.6, [], () => { k.box(1.5, 1.5, 1.3, 0x6e4438, 0, 0.75, 0); k.box(1.2, 0.5, 1, 0x5d5a55, 0, 1.75, 0); k.tub(0.18, 0.22, 3.2, 8, IRON, 0, 3.3, -0.2); k.glow('fire', 1.4, () => k.box(0.6, 0.36, 0.03, 0xff9a3c, 0, 0.75, 0.66)); }); k.window1('fire', [4.2, 0.8, -1.9], 0.7, 0.5, 0); k.keep = ['fire'];
  k.tub(0.2, 0.24, 1.6, 8, IRON, 4.2, 5.4, -2.8); k.smoke.push({ x: 4.2, y: 6.4, z: -2.8 });
  counter(k, 3.3, 1.3, 2.4, TRIM); k.put(3.9, 1.04, 1.35, [-PI / 2, 0, 0.6], () => crank(k, 0.22, 0xdfe3e6)); for (const u of [-1.6, 1.6]) pendant(k, u, 2.8, 0.6, TRIM, 3.8);
  k.put(-3.9, 0, 2.9, [0, 2.4, 0], () => { k.box(0.5, 0.06, 0.48, 0x7a5233, 0, 0.45, 0); k.box(0.5, 0.6, 0.05, 0x7a5233, 0, 0.8, -0.22); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.05, 0.45, 0.05, 0x7a5233, a * 0.2, 0.22, b * 0.19); k.board("AL'S", 0, 0.86, -0.18, 0.34, 0.18, CREAM, IRON, { tall: 0.1 }); });
  bin(k, -4, 4.9, 0.15, TRIM, () => { for (let i = 0; i < 7; i++) k.put((k.dice() - 0.5) * 0.5, 0.56 + k.dice() * 0.08, (k.dice() - 0.5) * 0.2, [-PI / 2 + 0.3, 0, k.dice() * 6], () => crank(k, 0.24, i % 3 ? 0xc9cdd0 : 0x3a3f42, i % 2 === 0)); }); k.bench(4, 0, 4.7, 1.7, 0, { back: true, color: TRIM, legs: IRON });
}

// ---- Apiary: hubs and headsets. Six sides, a straw roof in rings, hives in the grass round it.
const hexa = (r, i) => [Math.cos(i * PI / 3) * r, Math.sin(i * PI / 3) * r], HONEY = [0xe2a63a, 0xd08a2a, 0xf0c463, 0xb9732a], hub = (k, x, y, z, s, color) => k.put(x, y, z, [0, 0, 0], () => { k.tub(0.045 * s, 0.045 * s, 0.24 * s, 8, color, 0, 0, 0, { lie: true }); for (const e of [-1, 1]) k.tub(0.09 * s, 0.09 * s, 0.03 * s, 10, color, 0, 0, e * 0.1 * s, { lie: true, end: STEEL }); });
const hive = (k, u, v, color, yaw = 0) => k.put(u, 0, v, [0, yaw, 0], () => { for (const e of [-1, 1]) k.box(0.08, 0.3, 0.4, DARK, e * 0.2, 0.1, 0); for (let i = 0; i < 3; i++) k.box(0.56, 0.27, 0.5, color, 0, 0.38 + i * 0.28, 0, { by: 0.05 }); k.box(0.64, 0.07, 0.6, STEEL, 0, 1.13, 0, { s: 0.1 }); k.box(0.3, 0.04, 0.03, IRON, 0, 0.29, 0.255); });
function apiary(k) {
  const WHITE = 0xf1ead8, R = 4;
  { const top = 0, p = Array.from({ length: 6 }, (_, i) => hexa(R, i)); for (let i = 0; i < 6; i++) { const a = p[i], b = p[(i + 1) % 6]; k.quad([b[0], -1.5, b[1]], [a[0], -1.5, a[1]], [a[0], top, a[1]], [b[0], top, b[1]], 0x8c8478); k.tri([0, 0, 0], [b[0], 0, b[1]], [a[0], 0, a[1]], k.tint(0xa98960, 0.06)); } }
  // Five walls: the front is open, from post to post.
  for (let i = 0; i < 6; i++) { const a = hexa(R - 0.1, i), b = hexa(R - 0.1, (i + 1) % 6), mid = i + 1; post(k, a[0], a[1], 3, WHITE, 0.2); if (i === 1) continue;                   // side 1 faces +v
    k.wall(b, a, 0, L => { const open = i === 4 ? [] : [[L / 2 - 0.5, 1.2, L / 2 + 0.5, 2.2]]; k.face(L, -0.3, 2.95, 'clap', WHITE, open, { dv: 0.24 }); if (open.length) k.window(`side${mid}`, L / 2, 1.7, 1, 1, { trim: 0xd08a2a, cols: 2, rows: 2 }); });
    k.glow('shop', 0.3, () => { const c = hexa(R - 0.24, i), e = hexa(R - 0.24, (i + 1) % 6); k.quad([c[0], 0, c[1]], [e[0], 0, e[1]], [e[0], 2.95, e[1]], [c[0], 2.95, c[1]], 0xe6cf9c); }); }
  // The roof, ring on ring, as a skep is made.
  for (let j = 0; j < 11; j++) { const t = j / 11, r = 4.75 * Math.cos(t * PI / 2 * 0.94) ** 0.75, r1 = 4.75 * Math.cos((j + 1) / 11 * PI / 2 * 0.94) ** 0.75; k.tub((r + r1) / 2, r, 0.34, 18, j % 2 ? 0xc9a35a : 0xbb9348, 0, 2.95 + j * 0.3, 0, { uneven: 0.07, under: j === 0, end: 0xa9854a, open: j < 10, s: j === 10 ? 0.2 : 0 }); } k.tub(0.05, 0.3, 0.5, 8, 0x9a7438, 0, 6.4, 0);
  { const v = 4.86; k.board('APIARY', 0, 2.72, v, 2.6, 0.6, 0xf0c463, 0x5a3a18, { tall: 0.38 }); for (const e of [-1, 1]) k.beam([e * 1.1, 3.1, v - 0.02], [e * 1.1, 3.35, v - 0.5], 0.04, 0.04, IRON); }
  // Honeycomb along the back, a hub or a headset in each cell.
  k.glow('shop', 0.26, () => { const v = -R * cos(PI / 6) + 0.36, s = 0.235; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const u = (i - 4) * s * 1.76 + (j % 2 ? s * 0.88 : 0), y = 0.85 + j * s * 1.54; if (u > 1.9) continue; for (let n = 0; n < 6; n++) { const a = n * PI / 3 + PI / 6, b = a + PI / 3; k.beam([u + cos(a) * s, y + sin(a) * s, v], [u + cos(b) * s, y + sin(b) * s, v], 0.22, 0.035, HONEY[(i + j) % 4], { no: 'fb' }); } if ((i * 5 + j * 3) % 7 < 4) hub(k, u, y, v + 0.02, 0.85, [0xc9cdd0, 0x2b3033, 0xb03a3a, 0x3a5aa0, 0x7a4a86, 0xd8a84a][(i * 3 + j) % 6]); } });
  // The bench: a lathe no bigger than a sewing machine, and a stand where each is spun and listened to.
  k.box(0.7, 0.06, 2.2, WOOD, -2.75, 0.9, 0.2); for (const v of [-0.8, 1.2]) k.box(0.6, 0.88, 0.08, WOOD, -2.75, 0.44, v); k.box(0.3, 0.3, 0.7, 0x5c7d6e, -2.8, 1.1, -0.4); k.tub(0.09, 0.09, 0.1, 8, STEEL, -2.8, 1.14, 0, { lie: true }); for (const e of [-0.2, 0.2]) k.box(0.05, 0.36, 0.05, IRON, -2.7, 1.1, 0.8 + e);
  counter(k, 1.75, 0.2, 2, 0xd8a84a, WOOD); for (let i = 0; i < 4; i++) { k.tub(0.05, 0.055, 0.12, 8, 0xe0952c, 1.9 + i * 0.16, 1.06, 0.3); k.tub(0.05, 0.05, 0.025, 8, CREAM, 1.9 + i * 0.16, 1.13, 0.3); } pendant(k, 0, 2.4, 0.4, BRASS, 5);
  for (const [u, v, c, y] of [[-5.6, 1.2, 0xe8d9b0, 0.3], [-6.3, -0.4, 0x9fb7a4, 0.2], [-5.9, -2.1, 0xe2b0a0, 0.1], [5.7, -1.4, 0x9db6c4, -0.3], [6.2, 0.4, 0xf0d58a, -0.2]]) hive(k, u, v, c, y);
  bin(k, -3.1, 4.6, 0.25, 0xb9732a, () => { for (let i = 0; i < 10; i++) hub(k, (k.dice() - 0.5) * 0.6, 0.56 + k.dice() * 0.08, (k.dice() - 0.5) * 0.3, 1, [0xc9cdd0, 0xb03a3a, 0x3a5aa0, 0xd8a84a][i % 4]); }); k.bench(3.1, 0, 4.5, 1.4, -0.2, { color: 0xd8a84a, legs: DARK });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5.1 + (i % 5) * 0.32, u = cos(a) * r, v = sin(a) * r; if (v > 2.6 && abs(u) < 3) continue; k.box(0.03, 0.4, 0.03, 0x5c8a4a, u, 0.15, v); k.lump(0.1, [0x8a6ac0, 0xf0c463, 0xe58a9a][i % 3], u, 0.4, v); }
}

// ---- Little Temple: bells. Open on every side, so the note can leave.
const bell = (k, x, y, z, r, color) => k.put(x, y, z, [], () => { k.tub(r * 0.55, r * 0.86, r * 0.9, 12, color, 0, 0, 0, { end: color }); k.tub(r * 0.86, r, r * 0.6, 12, color, 0, -r * 0.75, 0, { open: true, under: true, end: 0x2b211c }); k.tub(r * 1.03, r * 1.03, r * 0.1, 12, color, 0, -r * 1.02, 0, { open: true }); k.tub(r * 0.12, r * 0.12, r * 0.3, 6, color, 0, r * 0.55, 0); });
function belfry(k) {
  const RED = 0xb8452f, B = 0xb98a3e; k.box(6.2, 1.5, 6.2, 0x8f8b80, 0, -0.77, 0, { no: 'u' }); k.boards(-2.9, 2.9, -2.9, 2.9, 0, 0xb08a5c, { edge: 0 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { k.tub(0.13, 0.15, 3, 9, RED, a * 2.5, 1.5, b * 2.5); k.tub(0.2, 0.22, 0.16, 9, 0x8f8b80, a * 2.5, 0.08, b * 2.5); } for (const e of [-1, 1]) for (const y of [2.55, 2.95]) { k.box(5.6, 0.14, 0.14, RED, 0, y, e * 2.5); k.box(0.14, 0.14, 5.6, RED, e * 2.5, y, 0); }
  // A roof that turns up at its corners.
  { const N = 6, p = (s, t) => { const r = 3.7 * (1 - t) ** 1.15 + 0.12, h = 3.0 + 2.1 * t ** 1.25 + 0.45 * abs(s) ** 3 * (1 - t) ** 2; return [s * r, h, r]; }; for (let q = 0; q < 4; q++) k.put(0, 0, 0, [0, q * PI / 2, 0], () => { for (let j = 0; j < 7; j++) for (let i = -N; i < N; i++) { const a = p(i / N, j / 7), b = p((i + 1) / N, j / 7), c = p((i + 1) / N, (j + 1) / 7), d = p(i / N, (j + 1) / 7), t = k.tint((i + j) % 2 ? 0x4d5a60 : 0x57656b, 0.05); k.quad(a, b, c, d, t); if (j < 6) { const u = P => [P[0] * 0.98, P[1] - 0.1, P[2] * 0.98]; k.quad(u(b), u(a), u(d), u(c), 0x9a6a44); } if (!j) k.quad([a[0], a[1] - 0.12, a[2]], [b[0], b[1] - 0.12, b[2]], b, a, RED); } }); k.tub(0.02, 0.16, 0.5, 8, BRASS, 0, 5.3, 0); k.lump(0.14, BRASS, 0, 5.62, 0); }
  // The casting floor: sand boxes, the crucible, a wall of the small ones on cords along the back and one side.
  k.put(-1.9, 0, -1.6, [], () => { k.tub(0.42, 0.5, 0.7, 10, 0x8a4f3c, 0, 0.35, 0); k.glow('fire', 1.5, () => k.tub(0.3, 0.3, 0.03, 10, 0xffa040, 0, 0.71, 0)); }); k.window1('fire', [-1.9, 0.8, -1.6], 0.6, 0.6, 0); k.keep = ['fire']; for (let i = 0; i < 3; i++) { k.box(0.5, 0.2, 0.4, WOOD, -2.1, 0.1, -0.5 + i * 0.6); k.box(0.42, 0.02, 0.32, 0x8d7b5e, -2.1, 0.205, -0.5 + i * 0.6); }
  for (let i = 0; i < 12; i++) { const u = -2.2 + i * 0.4, r = 0.15 - i * 0.008, y = 2.1 - (i % 2) * 0.16; k.beam([u, 2.5, -2.5], [u, y, -2.5], 0.012, 0.012, IRON); bell(k, u, y - r * 0.6, -2.5, r, [B, 0xc79a45, 0xa66a3a, 0xcfd3d4][i % 4]); }
  for (let i = 0; i < 8; i++) { const v = -1.9 + i * 0.5, r = 0.1 + i * 0.012; k.beam([-2.5, 2.5, v], [-2.5, 2.1, v], 0.012, 0.012, IRON); bell(k, -2.5, 2.05, v, r, [0xa66a3a, B, 0xcfd3d4][i % 3]); }
  counter(k, 1.4, 0.2, 1.8, 0x7a5233); bell(k, 1.75, 1.1, 0.25, 0.07, B); bell(k, 2.0, 1.1, 0.2, 0.06, 0xcfd3d4);
  k.board('LITTLE TEMPLE', 0, 2.75, 2.64, 2.4, 0.42, 0x4a3526, 0xe3c98c, { tall: 0.22 }); for (const e of [-1, 1]) { k.beam([e * 2.75, 2.9, 2.75], [e * 2.75, 2.45, 2.75], 0.014, 0.014, IRON); k.lamp(e * 2.75, 2.3, 2.75, 1.2); }
  bin(k, -2.6, 3.9, 0.2, RED, () => { for (let i = 0; i < 9; i++) bell(k, (k.dice() - 0.5) * 0.6, 0.58 + k.dice() * 0.05, (k.dice() - 0.5) * 0.3, 0.07 + k.dice() * 0.03, [B, 0xa66a3a, 0xcfd3d4][i % 3]); });
  for (let i = 0; i < 5; i++) k.stone(0.9, 0.12, 0.7, 0x9a968a, (k.dice() - 0.5) * 0.3, 0.01, 3.5 + i * 0.85, k.dice()); k.bench(2.7, 0, 3.8, 1.2, -0.3, { color: 0x7a5233, legs: DARK });
}

// ---- Grumble: frames. A big steel half-pipe left over from something, tubes one end, bikes the other, sparks in the middle.
const tri = (k, x, y, z, yaw, color, s = 1, plain = false) => k.put(x, y, z, [0, yaw, 0], () => { const c = plain ? 0xa9adb0 : color, P = { bb: [-0.05, -0.27], seat: [-0.2, 0.24], head: [0.38, 0.3], low: [0.42, 0.16], drop: [-0.5, -0.22] }, t = (a, b, w = 0.034) => k.beam([P[a][0] * s, P[a][1] * s, 0], [P[b][0] * s, P[b][1] * s, 0], w * s, w * s, c, { by: 0.02 }); t('bb', 'seat'); t('seat', 'head'); t('bb', 'low', 0.042); t('head', 'low', 0.05); t('bb', 'drop', 0.024); t('seat', 'drop', 0.02); });
const GRIT = [0x3f5a44, 0x8c2f2a, 0x2d2f33, 0xc87a2c, 0x5a6f8c, 0xb9a27a, 0x6a4a78];
function grumble(k) {
  const R = 5.2, D = 4.8, TIN = 0xa7aca8, N = 16, at = (i, r) => [-cos(i / N * PI) * r, sin(i / N * PI) * r * 0.92];
  k.box(10.6, 1.6, 9.7, 0x8f8b80, 0, -0.82, 0, { no: 'u' }); k.box(10.3, 0.02, 9.5, 0xa8a398, 0, 0, 0, { no: 'u' });
  // Corrugated: each rib a little prouder than the last.
  for (let i = 0; i < N; i++) for (let j = 0; j < 16; j++) { const o = j % 2 ? 0.07 : 0, z0 = -D + j / 16 * 2 * D, z1 = -D + (j + 1) / 16 * 2 * D, a = at(i, R + o), b = at(i + 1, R + o), c = k.tint(k.dice() < 0.05 ? 0x9a6a4c : TIN, 0.05); k.quad([a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], c); if (!(j % 2)) { const a1 = at(i, R + 0.07), b1 = at(i + 1, R + 0.07), d = c.map(q => q * 0.62); k.quad([a[0], a[1], z1], [b[0], b[1], z1], [b1[0], b1[1], z1], [a1[0], a1[1], z1], d); k.quad([b[0], b[1], z0], [a[0], a[1], z0], [a1[0], a1[1], z0], [b1[0], b1[1], z0], c.map(q => q * 1.1)); } }
  k.glow('shop', 0.2, () => { for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = at(i, R - 0.05), b = at(i + 1, R - 0.05), E = D - 0.3, z0 = -E + j / 4 * 2 * E, z1 = z0 + E / 2; k.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], k.tint(0xc7c4b6, 0.04)); } });
  // Its two ends, boarded, red, with a wide door; over the front, the name.
  for (const e of [1, -1]) k.put(0, 0, e * (D - 0.25), [0, e > 0 ? 0 : PI, 0], () => { const g = e > 0 ? 3 : 1.6, h = 2.9, line = []; for (let i = 0; i <= N; i++) { const p = at(i, R - 0.02); line.push([p[0] + R, p[1]]); } k.put(-R, 0, 0, [], () => k.face(2 * R, -0.3, line, 'board', 0x8f3b30, [[R - g, -0.3, R + g, h]], { dv: 0.4 })); for (const s of [-1, 1]) k.box(0.16, h, 0.14, CREAM, s * (g + 0.02), h / 2, 0.03); k.box(g * 2 + 0.36, 0.18, 0.14, CREAM, 0, h + 0.04, 0.03);
    k.glow('shop', 0.24, () => { const cut = [...Array.from({ length: N + 1 }, (_, i) => at(i, R - 0.06)[0]), -g, g].sort((a, b) => a - b), high = u => { for (let i = 0; i < N; i++) { const a = at(i, R - 0.06), b = at(i + 1, R - 0.06); if (u <= b[0] + 1e-6) return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); } return 0; }; for (let i = 0; i + 1 < cut.length; i++) { const a = [cut[i], high(cut[i])], b = [cut[i + 1], high(cut[i + 1])], la = abs((a[0] + b[0]) / 2) < g ? h : 0; if (b[0] - a[0] < 0.01) continue; k.quad([b[0], la, -0.05], [a[0], la, -0.05], [a[0], Math.max(la, a[1]), -0.05], [b[0], Math.max(la, b[1]), -0.05], 0xb98d74); } }); });
  k.put(0, 0, D - 0.18, [], () => { k.text('GRUMBLE', 0, 3.68, 0.05, 0.66, CREAM, { fat: 1.15, max: 5 }); }); k.board('YES IT FITS', 4.15, 1.55, D - 0.1, 1.35, 0.4, CREAM, 0x8f3b30, { tall: 0.17 });
  // Tubes in their rack, the jig, the paint line overhead with what's drying on it.
  k.put(-4.3, 0, -2.4, [], () => { for (const v of [-1.4, 1.4]) for (const u of [-0.35, 0.35]) k.box(0.08, 2, 0.08, IRON, u, 1, v); for (const y of [0.4, 0.95, 1.5]) { for (const v of [-1.4, 1.4]) k.box(0.8, 0.06, 0.06, IRON, 0, y, v); for (let i = 0; i < 9; i++) k.tub(0.03, 0.03, 3.6, 6, k.dice() < 0.3 ? 0x8d9094 : 0xb7bbbd, -0.3 + (i % 5) * 0.15, y + 0.06 + ((i / 5) | 0) * 0.065, (k.dice() - 0.5) * 0.3, { lie: true, end: IRON }); } });
  k.put(-2.5, 0, 1.1, [0, 0.5, 0], () => { k.box(1.5, 0.12, 0.7, 0x39444a, 0, 0.85, 0); for (const e of [-0.6, 0.6]) k.box(0.12, 0.8, 0.5, 0x39444a, e, 0.4, 0); k.box(1.4, 0.8, 0.04, 0x55636a, 0, 1.36, -0.12); tri(k, 0.03, 1.38, 0.02, 0, 0, 1.05, true); for (const [a, b] of [[-0.18, 1.62], [0.42, 1.65], [-0.05, 1.1], [-0.5, 1.15]]) k.box(0.1, 0.1, 0.14, BRASS, a, b, -0.03); });
  k.put(-3.7, 0, 1.9, [0, 1, 0], () => { k.tub(0.13, 0.13, 1.2, 9, 0x4d6b8c, 0, 0.62, 0); k.tub(0.13, 0.13, 1.2, 9, 0xa8493a, 0.3, 0.62, 0); for (const e of [0, 0.3]) k.tub(0.04, 0.05, 0.14, 7, BRASS, e, 1.28, 0); });
  k.beam([-3.2, 3.35, -3.6], [3.2, 3.35, -3.6], 0.1, 0.12, IRON); GRIT.forEach((c, i) => { const u = -2.85 + i * 0.95; k.beam([u, 3.3, -3.6], [u, 3.0, -3.6], 0.015, 0.015, IRON); tri(k, u, 2.72, -3.6, 0.6, c, 0.85); });
  counter(k, 2.9, 0.9, 2.4, 0x3f5a44); mug(k, 3.5, 1, 1.0, 0x8c2f2a); for (const [u, v] of [[-2.4, 1.2], [2.6, 1]]) pendant(k, u, 2.7, v, 0x3f5a44, 4);
  k.box(0.12, 0.62, 0.12, IRON, 0.6, 0.31, -1.7);
  // A stove made of a pipe, an old dog's kennel with two doors, the bin.
  k.tub(0.13, 0.13, 3.2, 8, IRON, 3.6, 4.4, -2.6); k.smoke.push({ x: 3.6, y: 6.2, z: -2.6 }); k.put(3.6, 0, -2.6, [], () => { k.tub(0.42, 0.42, 1.2, 12, 0x3b4043, 0, 0.75, 0, { lie: true }); k.glow('fire', 1.4, () => k.tub(0.2, 0.2, 0.03, 10, 0xff9a3c, 0, 0.75, 0.61, { lie: true })); for (const e of [-1, 1]) k.box(0.08, 0.4, 0.8, IRON, e * 0.25, 0.2, 0); k.tub(0.13, 0.13, 2.4, 8, IRON, 0, 2.2, -0.2); }); k.window1('fire', [3.6, 0.8, -1.9], 0.5, 0.5, 0); k.keep = ['fire'];
  bin(k, -4.3, 5.6, 0.2, 0x3f5a44, () => { for (let i = 0; i < 5; i++) k.put((i - 2) * 0.14, 0.72, 0, [0.1 * (i - 2), 0, k.dice()], () => tri(k, 0, 0, 0, 0.4, GRIT[i], 0.62)); }); k.logs(5.75, 0, 2.6, 6, 4, PI / 2, 0.5); k.bench(4.3, 0, 5.3, 1.7, 0, { back: true, color: 0x8f3b30, legs: IRON });
}

// ---- Kitamori: nearly everything. The one real factory: four teeth of roof, a line that never stops, and rice up to the wall.
export const LINE = { n: 22, y: 2.62, u: 8.6, v0: -4.3, v1: -1.6 };
const loop = t => { const { u, v0, v1, y } = LINE, r = (v1 - v0) / 2, L = 4 * u + 2 * PI * r, s = ((t % 1) + 1) % 1 * L; if (s < 2 * u) return [-u + s, y, v1]; if (s < 2 * u + PI * r) { const a = (s - 2 * u) / r; return [u + sin(a) * r, y, v0 + r + cos(a) * r]; } if (s < 4 * u + PI * r) return [u - (s - 2 * u - PI * r), y, v0]; const a = (s - 4 * u - PI * r) / r; return [-u - sin(a) * r, y, v0 + r - cos(a) * r]; };
function kitamori(k) {
  const W = 9.9, D = 5.8, WHITE = 0xe9e6da, BLUE = 0x2f4f78, T = 4, holes = (us, y, w, h) => us.map(u => [u - w / 2, y - h / 2, u + w / 2, y + h / 2]);
  k.box(W * 2, 1.8, D * 2, 0x9a968a, 0, -0.92, 0, { no: 'u' }); k.box(W * 2 - 0.1, 0.02, D * 2 - 0.1, 0xb4b6ac, 0, 0, 0, { no: 'u' }); for (const v of [0.4, 3.6]) k.box(W * 2 - 1.2, 0.005, 0.1, 0xe0b840, 0, 0.014, v, { no: 'u' });
  // Saw teeth: glass to one side, tin down the other.
  const tooth = [[0, 3.6]]; for (let i = 0; i < T; i++) { const u = i * 2 * W / T; tooth.push([u + 0.01, 5.5], [u + 2 * W / T, 3.6]); }
  k.wall([-W, D], [W, D], 0, L => { k.face(L, -0.4, tooth, 'board', WHITE, [[W - 3.6, -0.4, W + 3.6, 3], ...holes([1.7, 4.4, L - 4.4, L - 1.7], 1.75, 1.9, 1.5)], { dv: 0.55 }); for (const e of [-1, 1]) k.box(0.2, 3, 0.16, BLUE, W + e * 3.65, 1.5, 0.04); k.box(7.6, 0.24, 0.18, BLUE, W, 3.08, 0.05); for (const u of [1.7, 4.4, L - 4.4, L - 1.7]) k.window('front', u, 1.75, 1.9, 1.5, { trim: BLUE, cols: 3, rows: 2 }); k.board('KITAMORI', W, 3.72, 0.5, 5, 0.86, WHITE, BLUE, { tall: 0.56, fat: 1.3 }); for (const e of [-2, 2]) k.box(0.08, 0.08, 0.5, IRON, W + e, 3.9, 0.24); });
  k.wall([W, -D], [-W, -D], 0, L => { const back = tooth.map(([u, y]) => [L - u, y]).reverse(); k.face(L, -0.4, back, 'board', WHITE, holes(row(5, 2, L - 2), 1.9, 2.2, 1.3), { dv: 0.55 }); for (const u of row(5, 2, L - 2)) k.window('back', u, 1.9, 2.2, 1.3, { trim: BLUE, cols: 4, rows: 2 }); });
  k.wall([W, D], [W, -D], 0, L => { k.face(L, -0.4, 3.6, 'board', WHITE, holes(row(3, 2.4, L - 2.4), 1.9, 2, 1.3), { dv: 0.55 }); for (const u of row(3, 2.4, L - 2.4)) k.window('side1', u, 1.9, 2, 1.3, { trim: BLUE, cols: 4, rows: 2 }); }); k.wall([-W, -D], [-W, D], 0, L => { k.face(L, -0.4, 5.5, 'board', WHITE, holes(row(3, 2.4, L - 2.4), 1.9, 2, 1.3), { dv: 0.55 }); for (const u of row(3, 2.4, L - 2.4)) k.window('side-1', u, 1.9, 2, 1.3, { trim: BLUE, cols: 4, rows: 2 }); });
  for (let i = 0; i < T; i++) { const a = -W + i * 2 * W / T, b = a + 2 * W / T; k.slope([b, 3.62, D + 0.3], [b, 3.62, -D - 0.3], [a, 5.58, -D - 0.3], [a, 5.58, D + 0.3], { color: 0x8d9a9c, kind: 'tin', rust: 0x8a5a44, trim: BLUE, under: 0xd8d2c0, thick: 0.1, deep: 0.3 });
    if (i) { k.glow('teeth', 0.95, () => { k.both([a - 0.03, 3.72, -D], [a - 0.03, 3.72, D], [a - 0.03, 5.35, D], [a - 0.03, 5.35, -D], 0x7f9fac); }, true); for (const v of row(9, -D, D)) k.box(0.08, 1.8, 0.07, BLUE, a - 0.03, 4.5, v); } } k.window1('teeth', [0, 4.6, 0], 3, 2, 0);
  { const q = W - 0.12, f = D - 0.12, IN = 0xdcd8c8; k.glow('shop', 0.32, () => { const box = (a, b, h) => { const n = 8; for (let i = 0; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], r = [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n]; k.quad([p[0], 0, p[1]], [r[0], 0, r[1]], [r[0], h, r[1]], [p[0], h, p[1]], k.tint(IN, 0.025)); } }; box([-q, f], [-q, -f], 5.45); box([-q, -f], [q, -f], 3.55); box([q, -f], [q, f], 3.55); box([q, f], [3.6, f], 3.55); box([-3.6, f], [-q, f], 3.55); k.quad([3.6, 3.05, f], [-3.6, 3.05, f], [-3.6, 3.55, f], [3.6, 3.55, f], IN);
    for (let i = 0; i < T; i++) { const a = -W + i * 2 * W / T, b = a + 2 * W / T; for (const v of [-f, f]) k.both([a, 3.54, v], [b, 3.54, v], [b, 3.62, v], [a, 5.5, v], IN); } }); }
  // The machines, the line's rail, the long table where they are looked at.
  const M = 0x5d8a86; for (const u of [-7.4, -4.6]) k.put(u, 0, -0.2, [], () => { k.box(1.3, 0.9, 1.2, M, 0, 0.45, 0); for (const e of [-0.52, 0.52]) k.box(0.2, 1.7, 0.7, M, e, 1.7, 0); k.box(1.3, 0.4, 0.8, M, 0, 2.4, 0); k.box(0.5, 0.06, 0.5, STEEL, 0, 0.93, 0); k.tub(0.05, 0.05, 0.04, 8, 0xc4372c, 0.62, 1.4, 0.38, { lie: true }); });
  for (const u of [-6.6, -3.3, 0, 3.3, 6.6]) k.put(u, 0, -2.95, [], () => { k.box(1.7, 0.85, 0.9, u ? M : 0xc9a24a, 0, 0.42, 0); k.box(1.5, 0.5, 0.6, u ? 0x6f9a95 : 0xd8b765, 0, 1.1, -0.1); k.box(0.9, 0.2, 0.02, IRON, -0.1, 1.15, 0.21); k.glow('lamps', 1, () => k.box(0.07, 0.07, 0.02, 0x9be08a, 0.55, 1.15, 0.22)); });
  for (let i = 0; i < 48; i++) { const a = loop(i / 48), b = loop((i + 1) / 48); k.beam([a[0], a[1] + 0.2, a[2]], [b[0], b[1] + 0.2, b[2]], 0.09, 0.08, IRON, { no: 'fb' }); } for (const u of [-6, 0, 6]) for (const v of [LINE.v0, LINE.v1]) k.beam([u, 2.85, v], [u, 4, v], 0.05, 0.05, IRON);
  counter(k, 6.6, 2.3, 3, BLUE); cog(k, 0.16, 12, STEEL, 7.3, 1.17, 2.4, 0.02); for (const u of [-6, 0, 6]) pendant(k, u, 2.7, 1.8, BLUE, 4);
  // Outside: bicycles have a shed of their own; the first lathe, on a stone.
  k.put(8, 0, 7.4, [0, -0.3, 0], () => { k.box(1.6, 0.5, 0.9, 0x8f8b80, 0, 0.2, 0); k.box(1.2, 0.14, 0.26, 0x4a4f50, 0, 0.72, 0); for (const u of [-0.42, 0.42]) k.box(0.18, 0.3, 0.24, 0x4a4f50, u, 0.58, 0); k.box(0.26, 0.34, 0.28, 0x4a4f50, -0.44, 0.92, 0); k.tub(0.16, 0.16, 0.1, 10, 0x6b5a45, -0.62, 0.95, 0, { r: [0, 0, PI / 2] }); k.board('1921', 0, 0.2, 0.46, 0.5, 0.2, BRASS, IRON, { tall: 0.12 }); });
  bin(k, -5.1, 6.9, 0.15, BLUE, () => { for (let i = 0; i < 8; i++) cog(k, 0.1 + k.dice() * 0.05, 11, i % 3 ? STEEL : IRON, (k.dice() - 0.5) * 0.55, 0.62, (k.dice() - 0.5) * 0.3, 0.02); }); k.bench(4.9, 0, 6.7, 1.8, 0, { color: BLUE, legs: IRON });
}

export const DRAWS = { race, collector, ferrule, birchall, whetstone, apiary, belfry, grumble, kitamori };

// ---- What moves.
export const MOVING = {
  race() { const fan = spun(11, k => { k.tub(0.16, 0.2, 0.2, 10, 0xc4372c, 0, 0, 0, { lie: true }); for (let i = 0; i < 5; i++) k.put(0, 0, 0, [0, 0, i * 1.2566], () => k.box(0.24, 0.72, 0.03, 0x3a4045, 0, 0.5, 0, { r: [0, 0.5, 0] })); }); const g = fan; g.position.set(-4.55, 1.35, -0.7); g.rotation.order = 'YXZ'; g.rotation.y = PI / 2; return [{ g, tick: t => { g.rotation.z = t * 7; } }]; },
  birchall() {   // saddles drying, going round slowly over the vat
    const wheel = spun(12, k => { for (const v of [-0.3, 0.3]) for (let i = 0; i < 6; i++) k.put(0, 0, v, [0, 0, i * PI / 3], () => { k.box(0.05, 0.62, 0.04, WOOD, 0, 0.31, 0); k.beam([0, 0.6, 0], [0.52, 0.3, 0], 0.04, 0.04, WOOD); }); k.tub(0.05, 0.05, 0.8, 8, IRON, 0, 0, 0, { lie: true }); for (let i = 0; i < 6; i++) saddle(k, Math.sin(i * PI / 3) * 0.6, Math.cos(i * PI / 3) * 0.6, 0, 0.4, TAN[i % 5], 2.4); }); wheel.position.set(0.2, 1.75, -2.7); return [{ g: wheel, tick: t => { wheel.rotation.z = t * 0.35; } }];
  },
  whetstone() {
    const sign = spun(13, k => crank(k, 1.05, 0xdfe3e6)); sign.position.set(0, 4.55, 4.35); const L = [{ g: sign, tick: t => { sign.rotation.z = -t * 0.5; } }];
    const wheels = spun(14, k => { for (const v of [-2, -0.6, 0.8]) for (const e of [-0.25, 0.25]) { k.tub(0.24, 0.24, 0.1, 12, 0xe2d6bd, 0, 0, v + e, { lie: true, end: 0xb9a47c }); k.box(0.36, 0.03, 0.11, 0x9a8a68, 0, 0, v + e); } k.tub(0.03, 0.03, 4, 6, STEEL, 0, 0, -0.6, { lie: true }); }); wheels.position.set(-4.75, 1.18, 0); L.push({ g: wheels, tick: t => { wheels.rotation.z = t * 13; } }); return L;
  },
  apiary() {
    const h = spun(15, k => { hub(k, 0, 0, 0, 1.6, 0xb03a3a); for (let i = 0; i < 8; i++) k.box(0.012, 0.012, 0.36, CREAM, cos(i * PI / 4) * 0.13, sin(i * PI / 4) * 0.13, 0); }); h.position.set(-2.7, 1.28, 0.8);
    const bees = [[-5.9, 0.9, -0.5], [5.9, 0.8, -0.5], [0, 2.4, 4]].map(([u, y, v], n) => { const g = spun(16 + n, k => { for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.5 + (i % 3) * 0.4; k.box(0.035, 0.03, 0.05, 0x3a2a10, cos(a) * r, (i % 4) * 0.22, sin(a) * r); k.box(0.04, 0.034, 0.02, 0xf0b52c, cos(a) * r, (i % 4) * 0.22, sin(a) * r); } }); g.position.set(u, y, v); return { g, tick: t => { g.rotation.y = t * (n % 2 ? 0.9 : -1.1); g.position.y = y + 0.12 * sin(t * 2.3 + n); } }; });
    return [{ g: h, tick: t => { h.rotation.z = t * 11; } }, ...bees];
  },
  // The big one is struck, and rings, and everything waits: once every forty seconds (trading.js plays it).
  belfry() {
    const big = spun(20, k => { bell(k, 0, -0.62, 0, 0.5, 0xa07a35); k.beam([0, 0, 0], [0, -0.3, 0], 0.05, 0.05, IRON); }); big.position.set(0, 2.85, -0.9); const log = spun(21, k => { k.tub(0.07, 0.07, 1, 8, WOOD, 0, -0.9, 0, { lie: true, end: PALE }); for (const v of [-0.35, 0.35]) k.beam([0, 0, v], [0, -0.9, v], 0.015, 0.015, IRON); }); log.position.set(0, 2.85, 0.35);
    return [{ g: big, tick: t => { const s = t % RING; big.rotation.x = 0.07 * Math.exp(-s / 5) * sin(s * 2.6); } }, { g: log, tick: t => { const s = t % RING, b = RING - s; log.position.z = 0.35 + (b < 1.6 ? 0.5 * sin(Math.min(1, (1.6 - b) / 1.3) * PI / 2) * (b < 0.3 ? b / 0.3 : 1) : 0.12 * Math.exp(-s / 3) * sin(s * 3)); } }];
  },
  grumble() {
    const arc = spun(22, k => { for (let i = 0; i < 9; i++) { const a = i * 2.4; k.beam([0, 0, 0], [cos(a) * (0.1 + (i % 3) * 0.09), 0.05 + sin(a) * 0.12, 0.12 + (i % 2) * 0.1], 0.012, 0.012, 0xffd890); } k.lump(0.05, 0xfff3d0, 0, 0, 0); }); arc.children[0].material = arc.children[0].material.clone(); arc.children[0].material.emissive?.set(0xffc060); arc.position.set(-2.2, 1.6, 1.0);
    const line = spun(23, k => { k.box(0.5, 0.05, 0.5, IRON, 0, 0, 0); tri(k, 0, 0.45, 0, 0, 0x8c2f2a, 1.1); }); line.position.set(0.6, 0.65, -1.7); return [{ g: arc, tick: t => { const on = t % 7 < 3.6 && sin(t * 61) + sin(t * 37) > -0.6; arc.scale.setScalar(on ? 0.8 + 0.5 * abs(sin(t * 47)) : 0.001); arc.rotation.z = t * 9; } }, { g: line, tick: t => { line.rotation.y = t * 0.4; } }];
  },
  kitamori() {
    const L = [], one = n => spun(30 + n, k => { k.beam([0, 0.2, 0], [0, 0, 0], 0.02, 0.02, IRON); if (n === 0) { cog(k, 0.13, 11, 0xc9cdd0, 0, -0.14, 0, 0.03); cog(k, 0.09, 9, 0x9aa0a6, 0, -0.14, 0.03, 0.03); } else if (n === 1) { k.box(0.1, 0.13, 0.08, 0xc9cdd0, 0, -0.06, 0); k.beam([0, -0.1, 0], [0.05, -0.36, 0], 0.03, 0.05, 0xc9cdd0); cog(k, 0.05, 8, IRON, 0, -0.14, 0.04, 0.02); cog(k, 0.05, 8, IRON, 0.06, -0.35, 0.04, 0.02); } else k.put(0, -0.2, 0, [], () => crank(k, 0.24, 0x3a3f42)); });
    for (let i = 0; i < LINE.n; i++) { const g = one(i % 3); L.push({ g, tick: t => { const p = loop(i / LINE.n + t / 60); g.position.set(...p); } }); }
    for (const [i, u] of [-7.4, -4.6].entries()) { const g = spun(40 + i, k => { k.box(0.46, 0.5, 0.46, STEEL, 0, 0, 0); k.tub(0.12, 0.12, 0.8, 8, 0xd5dade, 0, 0.5, 0); }); L.push({ g, tick: t => { const s = (t / 2.2 + i * 0.5) % 1; g.position.set(u, 1.75 - 0.5 * (s < 0.12 ? s / 0.12 : Math.max(0, 1 - (s - 0.12) / 0.5)), 0); } }); }
    return L;
  },
};
export const RING = 40;

// Where each one's stock is shown and what is made goes (tradeMesh.js SHOWN). pegs: [u, y, v, yaw]; frames: [u, v, y]; bikes: [u, v, yaw]; steps: [u, y, v].
export const SHOWS = {
  race: { pegs: grid(row(12, -4.1, 4.1), [2.42, 1.86, 1.3], -3.2), frames: row(4, -2.4, 1.6).map(u => [u, -2.2, 2.75]), bikes: [[-2.6, 1.6, 0.5], [1.4, 1.7, -0.4], [2.9, 1.8, -0.4]] },
  collector: { pegs: [...grid(row(8, -2.0, 1.95), [2.02, 1.6, 1.2], -2.8), ...along(row(10, 2.3, -2.4), [2.05, 1.62, 1.18], -2.3, PI / 2)], frames: row(3, -0.9, 0.9).map((u, i) => [u, 1.2 - i * 0.5, 2.85]), bikes: [[-1.35, 1.1, 0.12]] },
  ferrule: { size: { fork: 0.6 }, of: { fork: grid(row(9, -2.1, 2.1), [2.66, 2.0], -3.7) }, pegs: [...grid(row(9, -2.0, 2.0), [1.4], -3.7), ...along(row(12, 3.1, -3.2), [2.5, 2.05, 1.55], -2.5, PI / 2), ...along(row(7, -0.4, 3.1), [2.5, 2.05, 1.55], 2.5, -PI / 2)], frames: [], bikes: [[-0.9, 1.9, 0.3], [0.7, 2.2, -0.3]] },
  birchall: { pegs: grid(row(6, -3.9, -1.4), [2.35, 1.85], -3.2), bikes: [], steps: [[0.2, 1.5, -2.7], [-3.6, 1.2, 0.9], [-3.1, 1.35, -2.8], [2.8, 1.35, 0.3]] },
  whetstone: { pegs: grid(row(5, 1.6, 3.2), [2.3, 1.7], -3.7), bikes: [], steps: [[4.2, 1.2, -1.8], [-4.6, 1.4, -2], [-4.6, 1.4, -0.6], [-4.6, 1.4, 0.8], [3.3, 1.35, 1.3]] },
  apiary: { pegs: [], bikes: [], steps: [[-2.6, 1.35, 0], [-2.7, 1.55, 0.8], [0, 1.6, -2.6], [1.75, 1.4, 0.2]] },
  belfry: { pegs: grid(row(4, 0.9, 2.1), [1.75], -2.45), bikes: [], steps: [[-2.1, 0.5, 0.7], [-1.9, 1.2, -1.6], [-2.1, 0.5, 0.1], [1.4, 1.4, 0.2]] },
  grumble: { pegs: [], frames: [], bikes: [], steps: [[-4.0, 1.9, -2.2], [-2.4, 1.5, 1.2], [-2.4, 1.5, 1.3], [0.6, 1.3, -1.7], [2.9, 1.5, 0.9]] },
  kitamori: { pegs: grid(row(6, 4.6, 9), [2.6, 2.05, 1.55], -5.6), bikes: [], steps: [[-7.4, 1.25, 0.2], [-4.6, 1.25, 0.2], [-3.3, 1.9, -2.4], [3.3, 1.9, -2.4], [6.6, 1.45, 2.3]] },
};
