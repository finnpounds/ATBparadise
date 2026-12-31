// How the shops and makers' sheds of trade.js look: a bike shop under a boat turned over, a boathouse full of belts and dye. Drawn with countryBuildings.js's Kit, a building to a mesh; what turns in one is a mesh
// of its own, and what hangs on its walls is what is for sale there (trading.js), the real parts, as itemMesh.js draws them. Looks only.
import { Kit, smokes } from './countryBuildings.js';
import { pools, halos } from './homeCountry.js';
import { DYES } from './making.js';
import { CREAM, IRON, STEEL, WOOD, PALE, DARK, BRASS, TILE, post, within, counter, mug, plus, arm, spun } from './tradeKit.js';
import { DRAWS, SHOWS, MOVING } from './tradeLooks.js';
import { TOWN_DRAWS, TOWN_MOVES, TOWN_SHOWS } from './townLooks.js';

const { sin, cos, PI, abs, sign } = Math, GOLD = [1, 0.4, 0.085];   // what lamplight is on the ground (windowlight.js)

// ---- Slow Boat Cycles: the little ferry that took four cars at a time, hauled up on the grass broadside to the road when the bridge came. You ride in at her side door, over the ramp; the shop is her car deck.
// Half her outline, stern to bow, [u, v]; her sides lean out a little as they rise, more at the bow.
const SIDE = [[-5.6, 1.5], [-5.35, 2.35], [-4.7, 2.85], [-4.1, 3.02], [4.1, 3.02], [4.9, 2.7], [5.6, 1.9], [6.0, 0.9], [6.1, 0]], DOOR = 2.55, DECK = 3.05;
const lean = ([u, v], e, y) => { const n = y / DECK, b = Math.max(0, (u - 3.5) / 2.6); return [u + (u < -5 ? -0.12 : b * 0.75) * n, y + b * b * 0.45 * Math.max(0, n), e * v * (1 + 0.03 * n)]; };
function boat(k, ground) {
  const SEA = 0x3f7f88, RED = 0xa8493a, WHITE = 0xf1ead8, N = SIDE.length - 1;
  k.box(9.9, 1.2, 5.9, 0x7d776c, 0, -0.62, 0, { no: 'u' }); k.boards(-4.9, 4.9, -2.95, 2.95, 0, 0xb08a5c, { across: false, w: 0.24, edge: 0 });
  // Her plates: red at the grass, blue, a white line, then white up to the deck, with the way in cut out of the side to the road.
  const band = (p, q, e, y0, y1, c) => { const A = lean(p, e, y0), B = lean(q, e, y0), C = lean(q, e, y1), D = lean(p, e, y1); if (e > 0) k.quad(A, B, C, D, k.tint(c, 0.025)); else k.quad(B, A, D, C, k.tint(c, 0.025)); };
  for (const e of [1, -1]) for (let i = 0; i < N; i++) { const [p, q] = [SIDE[i], SIDE[i + 1]], open = e > 0 && i === 3, n = i === 3 ? 6 : 1; for (let j = 0; j < n; j++) { const at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [a, b] = [at(j / n), at((j + 1) / n)]; if (!open) { band(a, b, e, -0.5, 0.3, RED); band(a, b, e, 0.3, 0.95, SEA); band(a, b, e, 0.95, 1.07, CREAM); band(a, b, e, 1.07, DOOR, WHITE); } band(a, b, e, DOOR, DECK, WHITE); } }
  k.both(lean(SIDE[0], 1, -0.5), lean(SIDE[0], -1, -0.5), lean(SIDE[0], -1, 0.95), lean(SIDE[0], 1, 0.95), SEA); k.both(lean(SIDE[0], 1, 0.95), lean(SIDE[0], -1, 0.95), lean(SIDE[0], -1, DECK), lean(SIDE[0], 1, DECK), WHITE);
  const lineAt = (y, o, w, h, c) => { for (const e of [1, -1]) for (let i = 0; i < N; i++) { if (e > 0 && i === 3 && y < DOOR) continue; const g = q => { const r = lean(q, e, y); return [r[0], r[1], r[2] + e * o]; }; k.beam(g(SIDE[i]), g(SIDE[i + 1]), w, h, c, { no: 'fb' }); } };
  lineAt(DECK, 0.03, 0.14, 0.16, DARK); lineAt(1.0, 0.04, 0.1, 0.12, DARK); k.beam(lean(SIDE[0], 1, DECK), lean(SIDE[0], -1, DECK), 0.14, 0.16, DARK);
  // Her upper deck, and its rail.
  for (let i = 0; i < N; i++) { const [p, q] = [lean(SIDE[i], 1, DECK), lean(SIDE[i + 1], 1, DECK)]; k.quad([p[0], p[1], p[2]], [q[0], q[1], q[2]], [q[0], q[1], -q[2]], [p[0], p[1], -p[2]], k.tint(0x9c8767, 0.05)); }
  const up = (q, e, h) => { const r = lean(q, e, DECK); return [r[0] - (q[0] > 5 ? 0.12 : 0), r[1] + h, r[2] * 0.97]; };
  for (const e of [1, -1]) for (let i = 0; i < N; i++) { const n = i === 3 ? 6 : 1; for (const h of [0.5, 0.9]) k.beam(up(SIDE[i], e, h), up(SIDE[i + 1], e, h), 0.04, 0.05, WHITE, { no: 'fb' }); for (let j = 0; j < n; j++) { const a = SIDE[i], b = SIDE[i + 1], t = j / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; k.beam(up(q, e, 0), up(q, e, 0.9), 0.05, 0.05, WHITE); } }
  for (const h of [0.5, 0.9]) k.beam(up(SIDE[0], 1, h), up(SIDE[0], -1, h), 0.04, 0.05, WHITE);
  // The wheelhouse, forward, glass all round; behind it the mast; then the funnel, and her own little boat.
  k.put(2.75, DECK, 0, [], () => {
    const w = 1.25, d = 1.2, h = 2.05, C = [[w, d], [w, -d], [-w, -d], [-w, d]]; for (let i = 0; i < 4; i++) { const a = C[(i + 3) % 4], b = C[i]; k.wall(a, b, 0, L => { k.face(L, 0, h, 'clap', WHITE, [[0.2, 0.95, L - 0.2, 1.75]], { dv: 0.2 }); k.window(`wheel${i}`, L / 2, 1.35, L - 0.4, 0.8, { trim: SEA, cols: 3, rows: 1 }); }); }
    k.box(w * 2 + 0.5, 0.12, d * 2 + 0.5, SEA, 0, h + 0.06, 0); k.box(w * 2 + 0.3, 0.1, d * 2 + 0.3, WHITE, 0, h + 0.16, 0);
    k.beam([-0.5, h + 0.2, 0], [-0.7, h + 2.1, 0], 0.09, 0.09, WHITE); k.beam([-0.62, h + 1.35, -0.55], [-0.62, h + 1.35, 0.55], 0.05, 0.05, WHITE); k.glow('lamps', 1, () => k.tub(0.07, 0.07, 0.14, 7, 0xffc46a, -0.56, h + 1.0, 0)); k.tub(0.13, 0.13, 0.3, 9, BRASS, 0.75, h + 0.36, 0, { r: [0, 0, PI / 2] });
    k.both([-0.72, h + 2.05, 0], [-1.35, h + 1.95, 0.05], [-1.35, h + 1.6, 0.05], [-0.72, h + 1.7, 0], RED);
  });
  k.put(-0.75, DECK, 0, [0, 0, 0.07], () => { k.tub(0.46, 0.52, 0.9, 12, SEA, 0, 0.45, 0); k.tub(0.455, 0.465, 0.32, 12, CREAM, 0, 1.06, 0); k.tub(0.44, 0.455, 0.34, 12, SEA, 0, 1.39, 0, { end: IRON }); });
  for (const e of [-1, 1]) k.box(0.1, 0.4, 0.9, DARK, -3.3 + e * 0.6, DECK + 0.2, 0); k.put(0, 0, 0, [], () => k.hull(-3.3, DECK + 0.72, 0, 2.5, 1.05, 0.42, RED, 0xb08a5c, { stern: true, r: [0, PI / 2, 0] }));
  // Ports on the blind sides, brass round each, and her name at the bow and across the stern.
  const port = (u, v, yaw) => k.put(u, 1.85, v, [0, yaw, 0], () => { k.tub(0.27, 0.27, 0.08, 12, BRASS, 0, 0, 0.02, { lie: true }); k.glow('ports', 0.95, () => k.tub(0.19, 0.19, 0.03, 12, 0x5d7c88, 0, 0, 0.07, { lie: true }), true); });
  for (const u of [-3, -1, 1, 3]) port(u, -3.08, PI); for (const e of [-1, 1]) port(-5.68, e * 0.95, -PI / 2); k.window1('ports', [0, 1.9, -3.1], 1, 1, PI);
  k.put(-5.7, 2.55, 0, [0, -PI / 2, 0], () => k.text('SLOW BOAT', 0, 0, 0, 0.3, 0x2f5c66, { max: 2.6 }));
  { const p = lean(SIDE[5], 1, 2.05), q = lean(SIDE[6], 1, 2.05); k.put((p[0] + q[0]) / 2, 2.2, (p[2] + q[2]) / 2 + 0.12, [0, Math.atan2(p[2] - q[2], q[0] - p[0]), 0], () => k.text('No. 2', 0, 0, 0, 0.32, 0x2f5c66, { max: 0.9 })); }
  // Inside of her: boards, white overhead, the beams of the deck above.
  const W = u => abs(u) > 4 ? 2.6 : 2.9; within(k, [[-4.78, W(-4.9)], [-4.78, -W(-4.9)], [-4, -2.8], [4, -2.8], [4.78, -W(4.9)], [4.78, W(4.9)]], DECK - 0.06, 0xd9b98a, 0.34);
  k.glow('shop', 0.24, () => { for (let i = 0; i < 8; i++) { const a = -5 + i * 1.25, b = a + 1.25; k.quad([a, DECK - 0.07, -2.95], [b, DECK - 0.07, -2.95], [b, DECK - 0.07, 2.95], [a, DECK - 0.07, 2.95], k.tint(0xe6d8bb, 0.03)); } for (let i = 0; i < 8; i++) k.box(0.1, 0.16, 5.8, 0xb08a5c, -4.4 + i * 1.25, DECK - 0.15, 0, { no: 'u' }); });
  // The way in: its frame, two stanchions, and the ramp let down on its chains.
  for (const e of [-1, 1]) k.box(0.18, DOOR + 0.1, 0.2, SEA, e * 4.1, DOOR / 2, 3.03); k.box(8.4, 0.14, 0.2, SEA, 0, DOOR + 0.02, 3.05); for (const u of [-1.6, 1.1]) { post(k, u, 3.05, DOOR, SEA, 0.18); for (const e of [-1, 1]) k.beam([u, 2.05, 3.05], [u + e * 0.45, DOOR, 3.05], 0.08, 0.08, SEA); }
  { const foot = Math.max(-0.5, Math.min(0, ground(-0.25, 4.5))) + 0.05, g = 1.28, at = t => [0.02 + (foot - 0.02) * t, 3.1 + 1.4 * t]; for (let i = 0; i < 6; i++) { const [a, b] = [at(i / 6), at((i + 1) / 6)]; k.quad([-0.25 - g, b[0], b[1]], [-0.25 + g, b[0], b[1]], [-0.25 + g, a[0], a[1]], [-0.25 - g, a[0], a[1]], k.tint(0x6e7a7c, 0.05)); k.beam([-0.25 - g, b[0] + 0.01, b[1]], [-0.25 + g, b[0] + 0.01, b[1]], 0.03, 0.05, 0x8d989a, { no: 'fb' }); } }
  // What hangs from her: the sign, lamps, a lifebelt.
  k.board('SLOW BOAT CYCLES', -0.25, 2.84, 3.18, 4.2, 0.46, CREAM, 0x2f5c66, { tall: 0.33 });
  for (const u of [-3.2, 2.8]) k.lamp(u, 2.25, 2.7, 1.3); for (const u of [-2.4, 0.4, 3]) { k.beam([u, 2.4, -0.4], [u, DECK - 0.1, -0.4], 0.015, 0.015, IRON); k.tub(0.05, 0.26, 0.2, 10, SEA, u, 2.42, -0.4); k.glow('lamps', 1.3, () => k.lump(0.09, 0xffe3a6, u, 2.3, -0.4)); }
  k.put(1.1, DECK + 0.52, 3.12, [], () => { for (let i = 0; i < 12; i++) k.beam([cos(i / 6 * PI) * 0.3, sin(i / 6 * PI) * 0.3, 0], [cos((i + 1) / 6 * PI) * 0.3, sin((i + 1) / 6 * PI) * 0.3, 0], 0.13, 0.13, i % 3 ? CREAM : RED, { no: 'fb' }); });
  counter(k, 2.7, 0, 2.6, SEA, PALE); mug(k, 3.3, 1, 0.08, CREAM); mug(k, 3.52, 1, -0.06, RED); k.put(3.7, 1, 0.1, [0, -0.3, 0], () => { k.tub(0.07, 0.1, 0.16, 8, STEEL, 0, 0.08, 0); k.tub(0.09, 0.07, 0.12, 8, STEEL, 0, 0.23, 0); });       // the moka pot
  // Along the back: a shelf for bags, and pegs over it. A chart of the islands with a red thread through it.
  k.box(7.6, 0.05, 0.42, WOOD, 0, 0.62, -2.4); for (const u of [-3.6, -1.2, 1.2, 3.6]) k.box(0.05, 0.62, 0.4, WOOD, u, 0.31, -2.4, { no: 'u' }); k.box(7.8, 1.55, 0.03, 0x8a6a48, 0, 1.86, -2.59, { by: 0.02 });
  k.put(-4.66, 1.5, -0.3, [0, PI / 2, 0], () => { k.box(1.7, 1.15, 0.03, 0xe9dcc0, 0, 0, 0); k.box(1.6, 1.05, 0.02, 0xa9c7c8, 0, 0, 0.012); const I = [[-0.55, 0.2, 0.17], [-0.15, 0.32, 0.12], [0.3, 0.22, 0.2], [0.58, -0.12, 0.12], [0.1, -0.2, 0.15], [-0.42, -0.28, 0.12]]; for (const [x, y, r] of I) k.tub(r, r, 0.01, 7, 0x8aa06a, x, y, 0.028, { lie: true }); for (let i = 0; i < I.length; i++) { const a = I[i], b = I[(i + 1) % I.length]; k.beam([a[0], a[1], 0.045], [b[0], b[1], 0.045], 0.01, 0.01, 0xc0392b, { no: 'fb' }); } });
  // Out in front: a sea chest to sit on, the anchor, tubs of flowers, and under the bow a bench that keeps dry.
  k.put(4.3, 0, 3.35, [0, 0.15, 0], () => { k.box(1.15, 0.42, 0.5, 0x7a5233, 0, 0.21, 0); k.box(1.2, 0.1, 0.55, 0x8d6240, 0, 0.47, 0, { s: 0.1 }); for (const e of [-0.4, 0.4]) k.box(0.06, 0.52, 0.57, IRON, e, 0.26, 0, { no: 'b' }); });
  k.put(-4.6, 0, 3.75, [0.16, 0.5, 0.1], () => { k.box(0.11, 1.5, 0.11, IRON, 0, 0.75, 0); k.box(0.75, 0.09, 0.09, 0x6b4f33, 0, 1.32, 0); for (const e of [-1, 1]) { k.beam([0, 0.08, 0], [e * 0.4, 0.22, 0], 0.11, 0.11, IRON); k.beam([e * 0.4, 0.22, 0], [e * 0.52, 0.48, 0], 0.1, 0.1, IRON); } });
  k.bench(6.9, -0.05, 0.2, 1.7, PI / 2, { back: true, color: SEA, legs: IRON });
  for (const [u, v] of [[-5.75, 2.75], [5.5, 2.75]]) { k.tub(0.3, 0.24, 0.42, 9, 0x8d6240, u, 0.16, v); for (let i = 0; i < 9; i++) k.lump(0.13, [0xd98a4c, 0xe8c45a, 0x5c8a4a][i % 3], u + sin(i * 2.4) * 0.2, 0.44 + (i % 3) * 0.07, v + cos(i * 2.4) * 0.2); }
}

// ---- RAE's boathouse. One brake arm, `tall` high from its pivot, flat to +z: a foot, a kink, a drilled web, a hook for the cable.
const TANKS = [0, 4, 7, 2];                                  // the four dyes that are in today, of the eleven
function boatshed(k, ground) {
  const WALL = 0x33525e, IN = 0xc9b48f, ROOF = 0x8d9a9c, w = 4.45, d = 5, eave = 3.35, peak = 6.1, G = [[0, eave], [w, peak], [w * 2, eave]];
  k.box(8.8, 1.6, 9.9, TILE, 0, -0.82, 0, { no: 'u' }); k.boards(-4.4, 4.4, -4.95, 4.95, 0, 0x9c8767, { across: true, w: 0.3, edge: 0 });
  k.gable({ x0: -w, x1: w, z0: -d, z1: d, along: 'z', eave, peak, out: 0.45, ends: [0.4, 0.7], color: ROOF, kind: 'tin', rust: 0x8a5a44, trim: CREAM, under: 0x8d6f4d, deep: 0.3 });
  // Glass let into the roof, both sides.
  { const m = (peak - eave) / w, n = Math.hypot(1, m); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const z0 = -3.9 + i * 2.05, z1 = z0 + 1.35, p = (t, z) => [e * (w * (1 - t)) + e * 0.24 * m / n, eave + 0.14 + (peak - eave) * t + 0.24 / n, z]; k.glow('sky', 0.9, () => { if (e > 0) k.quad(p(0.35, z1), p(0.35, z0), p(0.78, z0), p(0.78, z1), 0x6f8f9c, 0xa7c0c8); else k.quad(p(0.35, z0), p(0.35, z1), p(0.78, z1), p(0.78, z0), 0x6f8f9c, 0xa7c0c8); }, true); } }
  k.window1('sky', [0, 5, 0], 2, 2, 0);
  k.wall([-w, d], [w, d], 0, L => {
    k.face(L, -0.4, G, 'board', WALL, [[w - 3.4, -0.4, w + 3.4, 3.05]], { dv: 0.36 }); const m = L / 2;
    k.text('RAE', m, 4.24, 0.06, 0.78, CREAM, { max: 5.2, fat: 1.1 }); k.text('MACHINE WORKS', m, 3.74, 0.06, 0.26, CREAM);
    k.tub(0.42, 0.42, 0.1, 14, CREAM, m, 5.2, 0.02, { lie: true }); k.glow('up', 0.95, () => k.tub(0.32, 0.32, 0.03, 14, 0x5d7c88, m, 5.2, 0.08, { lie: true }), true); k.box(0.05, 0.64, 0.04, CREAM, m, 5.2, 0.1); k.box(0.64, 0.05, 0.04, CREAM, m, 5.2, 0.1);
    for (const e of [-1, 1]) k.box(0.14, 3.1, 0.12, CREAM, m + e * 3.47, 1.5, 0.05); k.box(7.1, 0.15, 0.12, CREAM, m, 3.1, 0.05);
    k.box(11.4, 0.07, 0.07, IRON, m, 3.24, 0.2); for (const e of [-1, 1]) k.put(m + e * 4.62, 1.6, 0.2, [], () => { k.box(1.95, 3.05, 0.07, 0x4f7580, 0, 0, 0); for (const y of [-1.42, 0, 1.42]) k.box(1.95, 0.15, 0.04, CREAM, 0, y, 0.05); k.beam([-0.88, -1.36, 0.05], [0.88, -0.06, 0.05], 0.04, 0.13, CREAM); k.beam([-0.88, 0.06, 0.05], [0.88, 1.36, 0.05], 0.04, 0.13, CREAM); });
  });
  k.window1('up', [0, 5.1, d], 0.7, 0.7, 0);
  k.wall([w, -d], [-w, -d], 0, L => { k.face(L, -0.4, G, 'board', WALL, [[w - 2.3, -0.4, w + 2.3, 2.85]], { dv: 0.4 }); for (const e of [-1, 1]) k.box(0.14, 2.9, 0.12, CREAM, L / 2 + e * 2.37, 1.4, 0.05); k.box(4.9, 0.15, 0.12, CREAM, L / 2, 2.9, 0.05); });
  for (const e of [-1, 1]) k.wall([e * w, e * d], [e * w, -e * d], 0, L => { const at = [2, 5, 8]; k.face(L, -0.4, eave, 'board', WALL, at.map(u => [u - 0.6, 1.3, u + 0.6, 2.5]), { dv: 0.4 }); at.forEach(u => k.window(`side${e}`, u, 1.9, 1.2, 1.2, { trim: CREAM, cols: 3, rows: 3 })); });
  // Inside: pale boards, the trusses, the shaft that everything runs off.
  const q = w - 0.12, over = u => eave + (peak - eave) * (1 - abs(u) / w) - 0.1;
  for (const e of [-1, 1]) { within(k, [[-e * q, e * (d - 0.12)], [-e * q, -e * (d - 0.12)]], eave, IN, 0.26); }
  k.glow('shop', 0.26, () => { const f = d - 0.1; for (const e of [-1, 1]) { const g = e > 0 ? 3.4 : 2.3, h = e > 0 ? 3.05 : 2.85, z = e * f, n = (a, b, c, m) => e > 0 ? k.quad(b, a, m, c, k.tint(IN, 0.03)) : k.quad(a, b, c, m, k.tint(IN, 0.03)); n([-q, 0, z], [-g, 0, z], [-g, over(g), z], [-q, over(q), z]); n([g, 0, z], [q, 0, z], [q, over(q), z], [g, over(g), z]); n([-g, h, z], [0, h, z], [0, over(0), z], [-g, over(g), z]); n([0, h, z], [g, h, z], [g, over(g), z], [0, over(0), z]); } });
  for (const z of [-2.7, 0, 2.7]) { k.beam([-w, eave, z], [w, eave, z], 0.16, 0.2, DARK); for (const e of [-1, 1]) k.beam([e * w * 0.5, eave, z], [0, peak - 0.3, z], 0.1, 0.12, DARK); }
  for (const v of [2.3, -0.5, -3]) for (const e of [-0.13, 0.13]) k.beam([-3.0 + e, 3.0, v], [-3.35 + e * 0.6, 1.15, v], 0.012, 0.09, 0x5a4232, { no: 'fb' });
  // The lathe, the mill, the wheel.
  const M = 0x4c6b5d; k.put(-3.55, 0, 2.3, [], () => { k.box(0.62, 0.7, 1.9, M, 0, 0.35, 0, { no: 'u' }); k.box(0.4, 0.14, 1.9, STEEL, 0, 0.77, 0); k.box(0.5, 0.52, 0.46, M, 0, 1.06, -0.68); k.box(0.34, 0.36, 0.3, M, 0, 1.0, 0.72); k.box(0.42, 0.18, 0.3, STEEL, 0.05, 0.93, 0.1); k.tub(0.09, 0.09, 0.03, 8, BRASS, 0.32, 0.9, 0.12, { r: [0, 0, PI / 2] }); });
  k.put(-3.55, 0, -0.5, [], () => { k.box(0.8, 0.8, 1.1, M, 0, 0.4, 0, { no: 'u' }); k.box(0.6, 0.08, 1.2, STEEL, 0.1, 0.86, 0); k.box(0.32, 1.1, 0.4, M, -0.3, 1.35, 0); k.box(0.75, 0.34, 0.36, M, 0.02, 1.8, 0); k.box(0.2, 0.09, 0.2, 0x8c5a3a, 0.2, 0.94, 0); });
  k.put(-3.55, 0, -3, [], () => { k.box(0.45, 1.0, 0.45, M, 0, 0.5, 0, { no: 'u' }); k.box(0.3, 0.24, 0.5, M, 0, 1.1, 0); });
  // Four dyes in their tanks, the rail over them, and what came out drying along the wall.
  TANKS.forEach((c, i) => { const v = -3.8 + i * 1.08; k.box(0.95, 0.85, 0.96, 0x6e7577, 3.5, 0.42, v, { no: 'ut' }); k.box(0.02, 0.3, 0.96, DYES[c].color, 3.02, 0.66, v); for (let j = 0; j < 4; j++) k.box(0.02, 0.1 + k.dice() * 0.3, 0.07, DYES[c].color, 3.02, 0.45, v - 0.34 + j * 0.23); for (const e of [-1, 1]) { k.box(0.06, 0.08, 1.0, STEEL, 3.5 + e * 0.47, 0.86, v); k.box(0.95, 0.08, 0.06, STEEL, 3.5, 0.86, v + e * 0.47); } k.glow('dye', 0.55, () => k.quad([3.05, 0.85, v + 0.45], [3.95, 0.85, v + 0.45], [3.95, 0.85, v - 0.45], [3.05, 0.85, v - 0.45], DYES[c].color)); });
  k.box(0.1, 0.14, 5.4, IRON, 3.3, 2.78, -2.1); for (const v of [-4.5, 0.4]) k.beam([3.3, 2.8, v], [4.35, 3.2, v], 0.08, 0.08, IRON);
  k.beam([4.2, 2.12, -4.3], [4.2, 2.12, 1.4], 0.02, 0.02, STEEL); DYES.forEach((c, i) => { for (const s of [0, 0.2]) arm(k, 4.2, 1.83, -4.1 + i * 0.5 + s, 0.28, c.color, PI * 0.02); });
  counter(k, 2.5, 2.3, 2.4, 0x4f7580); k.put(3.2, 1, 2.3, [0, 0.3, 0], () => { k.box(0.36, 0.03, 0.26, 0x2f5c66, 0, 0.015, 0); arm(k, -0.08, 0.05, 0, 0.16, DYES[4].color, 0.2); arm(k, 0.08, 0.05, 0, 0.16, DYES[4].color, -0.2); });
  for (const v of [3.4, -1.4]) { k.beam([0, 3.4, v], [0, 2.95, v], 0.02, 0.02, IRON); k.tub(0.06, 0.36, 0.22, 10, IRON, 0, 2.9, v); k.glow('lamps', 1.3, () => k.lump(0.12, 0xffe3a6, 0, 2.78, v)); }
  // Eleven arms over the door, one of each colour she does.
  { const a = [-4.5, 3.44, d + 0.42], b = [4.5, 3.44, d + 0.42], p = t => [a[0] + (b[0] - a[0]) * t, a[1] - 0.6 * t * (1 - t), a[2]]; for (let i = 0; i < 12; i++) k.beam(p(i / 12), p((i + 1) / 12), 0.025, 0.025, IRON, { no: 'fb' }); for (const s of [a, b]) k.beam([s[0], s[1] + 0.02, d - 0.02], s, 0.06, 0.06, IRON); DYES.forEach((c, i) => { const q = p((i + 1) / 12); k.put(q[0], q[1], q[2], [0, 0, PI + (k.dice() - 0.5) * 0.16], () => arm(k, 0, 0.08, 0, 0.72, c.color)); }); }
  // By the door, the seconds.
  k.put(-4.35, 0, 6.05, [0, 0.25, 0], () => { k.box(0.95, 0.5, 0.7, WOOD, 0, 0.25, 0, { by: 0.08 }); k.box(0.85, 0.06, 0.6, DARK, 0, 0.48, 0); for (let i = 0; i < 12; i++) arm(k, (k.dice() - 0.5) * 0.6, 0.52 + k.dice() * 0.08, (k.dice() - 0.5) * 0.4, 0.26, DYES[i % 11].color, k.dice() * 6); k.box(0.06, 1.3, 0.06, WOOD, -0.42, 0.65, -0.33); k.board('SECONDS', 0, 1.12, -0.3, 1.05, 0.26, CREAM, 0xa8493a, { tall: 0.16 }); });
  k.bench(4.5, 0, 5.75, 1.5, 0, { back: true, color: 0x4f7580, legs: IRON });
  // Behind, the rails the boats went down, and one that still might.
  { const y = (u, v) => ground(u, v); for (const e of [-0.6, 0.6]) for (let v = -5; v > -15; v -= 1.25) k.beam([e, y(e, v) + 0.06, v], [e, y(e, v - 1.25) + 0.06, v - 1.25], 0.08, 0.1, 0x7d5a48, { no: 'fb' }); for (let v = -5.4; v > -15; v -= 0.9) k.box(1.9, 0.1, 0.2, 0x6e5a48, 0, y(0, v) + 0.01, v); const v = -7.6, h = y(0, v); for (const z of [-0.8, 0.8]) k.box(1.5, 0.16, 0.14, DARK, 0, h + 0.24, v + z); k.hull(0, h + 0.86, v, 3.6, 1.45, 0.55, 0xf1ead8, 0xb08a5c, { stern: true, bottom: 0xa8493a }); }
  k.box(0.4, 1.7, 0.4, 0x9a6a55, 2.6, 5.4, -3.6, { s: 0.14 }); k.smoke.push({ x: 2.6, y: 6.4, z: -3.6 });
}

// ---- What moves in one: [{ g, tick(t, on) }], in its frame. on: 0 to 1, how much of the work is going.
const MOVES = {
  ...MOVING, ...TOWN_MOVES,
  boatshed() {
    const shaft = spun(3, k => { k.tub(0.035, 0.035, 9, 6, STEEL, 0, 0, 0, { lie: true }); for (const v of [2.3, -0.5, -3]) { k.tub(0.2, 0.2, 0.12, 10, WOOD, 0, 0, v, { lie: true, end: DARK }); k.box(0.3, 0.04, 0.14, CREAM, 0, 0, v); } }); shaft.position.set(-3.0, 3.0, 0);
    const chuck = spun(4, k => { k.tub(0.15, 0.15, 0.14, 6, STEEL, 0, 0, 0, { lie: true, end: IRON }); for (let i = 0; i < 3; i++) k.put(0, 0, 0.08, [0, 0, i * 2.094], () => k.box(0.05, 0.09, 0.06, IRON, 0, 0.08, 0)); k.tub(0.045, 0.045, 0.5, 7, 0xd5dade, 0, 0, 0.3, { lie: true }); }); chuck.position.set(-3.55, 1.08, 1.94);
    const wheel = spun(5, k => { for (const v of [-0.4, 0.4]) { k.tub(0.2, 0.2, 0.08, 10, 0xe2d6bd, 0, 0, v, { lie: true, end: 0xcbbb98 }); k.box(0.3, 0.03, 0.09, 0xb9a47c, 0, 0, v); } k.tub(0.025, 0.025, 0.9, 5, STEEL, 0, 0, 0, { lie: true }); }); wheel.position.set(-3.55, 1.1, -3);
    const hoist = spun(6, k => { k.box(0.22, 0.12, 0.3, IRON, 0, 0, 0); k.beam([0, 0, 0], [0, -0.9, 0], 0.02, 0.02, IRON); k.box(0.7, 0.03, 0.06, STEEL, 0, -0.9, 0); DYES.slice(0, 5).forEach((c, i) => arm(k, -0.28 + i * 0.14, -1.24, 0, 0.32, 0xd9dde0)); });
    return [
      { g: shaft, tick: t => { shaft.rotation.z = -t * 5; } }, { g: chuck, tick: t => { chuck.rotation.z = -t * 9; } }, { g: wheel, tick: t => { wheel.rotation.z = t * 14; } },
      { g: hoist, tick: t => { const c = t / 7 % 8, n = Math.floor(c), f = c - n, i = n < 4 ? n : 7 - n, j = n < 3 ? n + 1 : n === 3 ? 3 : n < 7 ? i - 1 : 0, dip = Math.min(1, Math.min(f, 0.62 - f) * 9), go = Math.max(0, (f - 0.66) / 0.34), s = go * go * (3 - 2 * go), v = -3.8 + (i + (j - i) * s) * 1.08; hoist.position.set(3.3, 2.66 - 0.66 * Math.max(0, dip), v); } },
    ];
  },
};
const DRAW = { boat, boatshed, ...DRAWS, ...TOWN_DRAWS };
// Where a shop's stock is shown, in its frame. pegs: [u, y, v, yaw]; bikes: [u, v, yaw].
export const SHOWN = {
  ...SHOWS, ...TOWN_SHOWS,
  boat: { pegs: [2.3, 1.84, 1.38, 0.68].flatMap((y, r) => Array.from({ length: r === 3 ? 12 : 15 }, (_, i) => [(i - (r === 3 ? 5.5 : 7)) * (r === 3 ? 0.63 : 0.52), y, r === 3 ? -2.56 : -2.55, 0])), frames: [[-3.5, -0.9], [-2.7, -0.9], [-1.9, -0.9], [-1.1, -0.9]], bikes: [[-3.8, 0.7, 0.35], [-2.9, 0.7, 0.35], [-2, 0.7, 0.35]] },
  boatshed: { pegs: [], bikes: [], steps: [[-3.2, 1.15, 2.4], [-3.2, 1.1, -0.5], [-3.2, 1.25, -2.6], [3.3, 1.05, -2.72], [3.9, 1.75, 0.6], [2.5, 1.35, 2.3]] },
};
// One of them, standing: { g, moves }. ground(x, z): the land there.
export function drawTrade(P, ground) {
  const k = new Kit(P.x * 7 + P.z | 0), s = sin(P.a), c = cos(P.a), under = (u, v) => ground(P.x + c * u + s * v, P.z - s * u + c * v) - P.y; k.n = 0;
  // Its name glows a little after dark, and a lantern on a short post stands by the way in (Red Ferrule has its own two, of paper).
  for (const f of ['text', 'board']) { const own = k[f]; k[f] = (...q) => k.glow('sign', 0.3, () => own.apply(k, q)); }
  const post = P.look === 'ferrule' ? null : [P.way + 0.55, P.D / 2 + 1], lamps = post ? [[post[0], under(...post) + 1.36, post[1]]] : [-1, 1].map(e => [e * 2.35, 2.3, 4.85]);
  if (post) { const [u, y, v] = lamps[0]; k.box(0.09, 1.6, 0.09, 0x4a3526, u, y - 0.96, v); k.box(0.2, 0.03, 0.2, IRON, u, y - 0.13, v); k.glow('lamps', 1.1, () => k.tub(0.07, 0.07, 0.2, 6, 0xffc46a, u, y - 0.01, v)); k.tub(0.13, 0.03, 0.08, 6, IRON, u, y + 0.14, v); }
  k.sign = P.sign; DRAW[P.look](k, under); if (P.ramp) { const { hw, from, long, rise } = P.ramp, a = [from, 0.01], b = [from + long, 0.02 - rise]; for (let i = 0; i < 8; i++) { const v = i / 8, w = (i + 1) / 8, at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [p, q] = [at(v), at(w)]; k.quad([-hw, q[1], q[0]], [hw, q[1], q[0]], [hw, p[1], p[0]], [-hw, p[1], p[0]], k.tint(0x9c8767, 0.09)); } for (const e of [-1, 1]) k.both([e * hw, -rise - 0.5, a[0]], [e * hw, -rise - 0.5, b[0]], [e * hw, b[1], b[0]], [e * hw, a[1], a[0]], 0x7d6547); } for (const id of ['shop', 'dye', 'sign', ...(k.keep ?? [])]) k.window1(id, [0, 1.6, P.D / 2], 3, 2, 0);
  const g = k.done('trade', {}, { keep: ['shop', 'dye', 'sign', ...(k.keep ?? [])] }); g.position.set(P.x, P.y, P.z); g.rotation.y = P.a; g.updateMatrixWorld(true);
  g.userData.also = f => f({ open: true }); for (const q of k.smoke) smokes(g, q); delete g.userData.also; g.userData.night(0);
  // After dark its light lies on the floor and out over the grass in front.
  const [fw, fd] = P.floor, top = (u, v) => abs(u) <= fw && abs(v) <= fd ? 0 : P.ramp && abs(u) <= P.ramp.hw && v > 0 && v < P.ramp.from + P.ramp.long ? -P.ramp.rise * (v - P.ramp.from) / P.ramp.long : under(u, v), dim = GOLD.map(c => c * 0.2);
  const spill = pools([{ x: 0, z: 0, r: Math.min(fw, fd) * 0.95, color: dim }, { x: 0, z: P.D / 2 + 1.2, r: P.way * 1.25 + 0.6, color: dim }, ...lamps.map(([u, , v]) => ({ x: u, z: v, r: 2.2, color: dim }))], top), air = halos(lamps.map(([x, y, z]) => ({ x, y, z, r: 0.8, color: GOLD }))), night = g.userData.night; g.add(spill, air); g.userData.night = n => { night(n); const on = Math.max(0, n - 0.3) / 0.7; spill.userData.light([on, on, ...lamps.map(() => on)]); air.userData.light?.(lamps.map(() => on)); };
  const moves = MOVES[P.look]?.() ?? []; for (const m of moves) g.add(m.g);
  return { g, moves };
}
