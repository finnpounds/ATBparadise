// The town shops that go deep on one thing (Finn, 2026-12-28: "in the towns like wrenchberg, have places like wheel shops with lots of different rims, tires, etc.."): a wheel shop, one for the five places you touch a
// bike, one for everything that clicks, and one for tires. Each front says what is in it from down the street, by one big thing that turns or stands there. Drawn as those in tradeLooks.js are. Looks only.
import { CREAM, IRON, STEEL, WOOD, PALE, DARK, BRASS, post, counter, mug, spun, shell, pendant, bin } from './tradeKit.js';

const { sin, cos, PI, abs } = Math, row = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * (n > 1 ? i / (n - 1) : 0.5));
const back = (us, ys, v) => ys.flatMap(y => us.map(u => [u, y, v, 0])), side = (e, vs, ys, u) => ys.flatMap(y => vs.map(v => [e * u, y, v, -e * PI / 2]));
// A ring standing flat to +z, n straight pieces round, thick t and deep d.
const ring = (k, x, y, z, r, t, d, color, n = 16) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; k.beam([x + cos(a) * r, y + sin(a) * r, z], [x + cos(b) * r, y + sin(b) * r, z], d, t, color, { no: 'fb' }); } };
const spokes = (k, x, y, z, r, n, t, color) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = a + (i % 2 ? 0.5 : -0.5); k.beam([x + cos(b) * r * 0.09, y + sin(b) * r * 0.09, z + (i % 4 < 2 ? 0.03 : -0.03)], [x + cos(a) * r, y + sin(a) * r, z], t, t, color, { no: 'fb' }); } };
const cog = (k, r, n, color, x, y, z, thick = 0.1) => { k.tub(r, r, thick, 28, color, x, y, z, { lie: true }); for (let i = 0; i < n; i++) k.put(x, y, z, [0, 0, i / n * 2 * PI], () => k.box(r * 2.6 / n, r * 0.2, thick, color, 0, r * 1.05, 0)); };
const tire = (k, u, y, v, r, fat, color = 0x24262a, wall = 0) => { k.tub(r - fat * 0.2, r, fat * 0.5, 18, color, u, y + fat * 0.75, v); k.tub(r, r - fat * 0.2, fat * 0.5, 18, color, u, y + fat * 0.25, v); if (wall) k.tub(r - fat * 0.17, r - fat * 0.17, fat * 1.01, 18, wall, u, y + fat * 0.5, v, { end: 0x17181a }); };

// The bottom of the walls painted, a rail on it, and along the back a low shelf of cartons from u0 to u1: what is out on the wall is one of each, the rest is down here.
function lower(k, w, d, color, u0, u1, inks) {
  k.glow('shop', 0.14, () => { k.box(0.04, 1.12, d * 2 - 0.3, color, -w + 0.15, 0.56, 0, { no: 'bu' }); k.box(0.04, 1.12, d * 2 - 0.3, color, w - 0.15, 0.56, 0, { no: 'bu' }); k.box(w * 2 - 0.3, 1.12, 0.04, color, 0, 0.56, -d + 0.15, { no: 'bu' });
    for (let u = u0 + 0.05; u < u1 - 0.2;) { for (const y of [0.1, 0.56]) { const n = 0.28 + k.dice() * 0.26, h = 0.2 + k.dice() * 0.16; k.box(n, h, 0.34, [0xc7a36f, 0xb98f5b, 0xd8c39a, ...inks][Math.floor(k.dice() * (3 + inks.length))], u + n / 2, y + h / 2, -d + 0.4, { r: [0, (k.dice() - 0.5) * 0.14, 0] }); if (y > 0.5) { k.box(n * 0.5, h * 0.36, 0.01, CREAM, u + n / 2, y + h * 0.5, -d + 0.58, { no: 'b' }); u += n + 0.05; } } } });
  for (const y of [0.07, 0.53, 1.02]) k.box(u1 - u0, 0.045, 0.46, WOOD, (u0 + u1) / 2, y, -d + 0.4); for (let u = u0; u < u1 + 0.1; u += (u1 - u0) / 4) k.box(0.05, 1.04, 0.44, WOOD, u, 0.52, -d + 0.4); for (const e of [-1, 1]) k.box(0.07, 0.06, d * 2 - 0.3, WOOD, e * (w - 0.16), 1.14, 0);
}
// A whole wheel, standing.
const wheel = (k, x, y, z, yaw, rim, wall = 0x24262a) => k.put(x, y, z, [0, yaw, 0], () => { ring(k, 0, 0.36, 0, 0.335, 0.05, 0.05, wall, 18); ring(k, 0, 0.36, 0, 0.3, 0.03, 0.035, rim, 18); spokes(k, 0, 0.36, 0, 0.29, 14, 0.007, 0xc9cdd0); k.tub(0.03, 0.03, 0.11, 8, IRON, 0, 0.36, 0, { lie: true }); });

// ---- Dead True. White brick and a red wheel on the roof that the wind turns. The window in the gable is a wheel too.
const RED = 0xc4432f, HUB = [0, 6.75, 2.2];
function wheels(k) {
  const WHITE = 0xf6efe0, INK = 0x2d3f4a, w = 5.4, d = 3.9;
  shell(k, { w, d, eave: 3.5, peak: 5.6, along: 'z', wall: 'brick', color: WHITE, face: { big: 0.95, deep: 0.02, mortar: 0xcfc8b8 }, inner: 0xe3d3b0, shine: 0.34, floor: 0xb08a5c, ceiling: 0xf2e4c6, front: [2.2, 2.75], trim: RED, base: 0x8c8478, panes: [[-3.75, 1.75, 2.1, 1.7], [3.75, 1.75, 2.1, 1.7]], windows: [[-1.6, 2.3, 1.2, 1.2], [1.6, 2.3, 1.2, 1.2]], glass: { cols: 3, rows: 2 },
    roof: { color: 0x59646a, kind: 'slate', piece: 0.4, course: 0.34, out: 0.4, ends: [0.3, 0.45], trim: RED, under: 0x9c8767 } });
  // The round window, laced three cross.
  k.glow('round', 0.8, () => k.tub(0.84, 0.84, 0.04, 28, 0xe9c987, 0, 4.42, d + 0.03, { lie: true }), true); k.window1('round', [0, 4.42, d], 1.5, 1.5, 0); ring(k, 0, 4.42, d + 0.09, 0.86, 0.13, 0.14, RED, 24); spokes(k, 0, 4.42, d + 0.09, 0.82, 16, 0.022, INK); k.tub(0.1, 0.1, 0.16, 12, STEEL, 0, 4.42, d + 0.1, { lie: true });
  k.box(8.8, 0.52, 0.1, INK, 0, 3.12, d + 0.12); k.text('DEAD TRUE', -1.35, 3.12, d + 0.19, 0.38, CREAM, { fat: 1.15 }); k.text('WHEELS', 2.55, 3.12, d + 0.19, 0.26, 0xe9b98a);
  // The mast the big wheel turns on, on the ridge.
  for (const e of [-1, 1]) k.beam([e * 0.55, 5.35, 2.2], [0, 6.75, 2.2], 0.09, 0.09, INK); k.beam([0, 5.5, 1.5], [0, 6.75, 2.08], 0.09, 0.09, INK);
  // Benches in both windows, a truing stand on each; the one on the left has a wheel in it.
  for (const e of [-1, 1]) { k.box(2.1, 0.07, 0.7, WOOD, e * 3.95, 0.92, 3.3); for (const a of [-0.9, 0.9]) k.box(0.08, 0.9, 0.6, INK, e * 3.95 + a, 0.45, 3.3); for (const z of [-0.09, 0.09]) k.beam([e * 3.95, 0.95, 3.25 + z], [e * 3.95, 1.5, 3.25 + z], 0.04, 0.05, INK); k.box(0.3, 0.05, 0.34, INK, e * 3.95, 0.98, 3.25); }
  // Behind the counter, the wall of spokes: a tube for every length there is.
  k.glow('shop', 0.2, () => { for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const u = 2.1 + i * 0.33, y = 2.62 - j * 0.32; k.box(0.29, 0.28, 0.24, [0xd9b26f, 0xc9a05c, 0xe4c98f][(i + j) % 3], u, y, -3.6); k.tub(0.075, 0.075, 0.03, 8, (i * 7 + j * 3) % 5 ? 0xd5dade : 0x34383c, u, y, -3.47, { lie: true }); } }); k.box(3.1, 0.06, 0.32, WOOD, 3.42, 1.14, -3.58);
  counter(k, 3.2, -0.9, 2.6, INK); k.put(3.85, 1, -0.86, [0, 0.4, 0], () => { k.box(0.3, 0.02, 0.2, BRASS, 0, 0.01, 0); for (let i = 0; i < 6; i++) k.box(0.02, 0.05, 0.02, [RED, 0xe0b040, 0x3a78a8, 0x4a8a5a][i % 4], -0.1 + i * 0.04, 0.04, 0); });
  // Rails overhead for rims to hang from, the length of the shop, and lamps between them.
  for (const v of [-0.9, 1.1]) { k.box(9.8, 0.07, 0.07, INK, 0, 3.42, v); } for (const u of [-3, 0, 3]) pendant(k, u, 2.75, 0.1, RED, 3.46);
  lower(k, w, d, 0x55707a, -5.1, 1.5, [RED, INK]);
  // A rack down the middle, of wheels somebody is coming back for.
  k.put(-1.9, 0, 0.5, [0, 0.25, 0], () => { for (const e of [-1, 1]) { k.box(0.06, 0.06, 2.5, WOOD, e * 0.16, 0.12, 0); k.box(0.06, 0.06, 2.5, WOOD, e * 0.3, 0.42, 0); } for (const v of [-1.2, 0, 1.2]) k.box(0.66, 0.07, 0.07, WOOD, 0, 0.05, v); [STEEL, 0xe0b040, IRON, RED, STEEL, 0x3a78a8, 0xd5dade].forEach((c, i) => wheel(k, 0, 0.06, -1.02 + i * 0.34, 0, c, i % 3 === 1 ? 0xb58a57 : 0x24262a)); });
  // Out in front: rims too bent to save, with beans growing up them, and a bench.
  for (const [i, u] of [-5.0, -4.2].entries()) { k.box(0.72, 0.4, 0.5, WOOD, u - 0.9, 0.2, 4.6, { by: 0.06 }); ring(k, u - 0.9, 0.78, 4.6, 0.36, 0.04, 0.05, i ? STEEL : 0x8a8f94, 14); for (let j = 0; j < 7; j++) k.lump(0.1, [0x5c8a4a, 0x6f9c54, RED][j % 3], u - 0.9 + cos(j * 0.9) * 0.34, 0.5 + abs(sin(j * 0.9)) * 0.5, 4.62); }
  k.bench(4.6, 0, 4.75, 1.7, 0, { back: true, color: RED, legs: IRON }); k.keep = ['round'];
}

// ---- Five Points. Cedar, low, with a porch: hands, feet and the rest of you. Bars over the door as a farm has antlers.
const bars = (k, x, y, z, s, sweep, rise, color, grip) => { k.beam([x - 0.16 * s, y, z], [x + 0.16 * s, y, z], 0.045 * s, 0.045 * s, color, { no: 'fb' }); for (const e of [-1, 1]) { const a = [x + e * 0.16 * s, y, z], b = [x + e * 0.3 * s, y + rise * s, z + 0.03], c = [x + e * (0.42 + 0.1 * cos(sweep)) * s, y + (rise - 0.12 * sin(sweep)) * s, z + 0.12 * s * sin(sweep)]; k.beam(a, b, 0.045 * s, 0.045 * s, color, { no: 'fb' }); k.beam(b, c, 0.045 * s, 0.045 * s, color, { no: 'fb' }); k.beam([b[0] + (c[0] - b[0]) * 0.45, b[1] + (c[1] - b[1]) * 0.45, b[2] + (c[2] - b[2]) * 0.45], c, 0.065 * s, 0.065 * s, grip, { no: 'f' }); } };
const seat = (k, x, y, z, s, color, yaw = 0) => k.put(x, y, z, [0, yaw, 0], () => { k.tub(0.15 * s, 0.17 * s, 0.1 * s, 9, color, 0, 0, -0.16 * s, { s: 0.2 }); k.beam([0, 0.02 * s, -0.16 * s], [0, 0.03 * s, 0.32 * s], 0.13 * s, 0.09 * s, color, { by: 0.03 }); k.lump(0.06 * s, color, 0, 0.02 * s, 0.32 * s); });
function points(k) {
  const CEDAR = 0xae7549, GREEN = 0x3e6152, w = 5.6, d = 3.7;
  shell(k, { w, d, eave: 3.15, peak: 4.75, along: 'x', wall: 'shingle', color: CEDAR, inner: 0xdcc39a, shine: 0.32, floor: 0x9a7650, ceiling: 0xecd9b2, front: [2.1, 2.55], trim: GREEN, panes: [[-3.85, 1.7, 2, 1.5], [3.85, 1.7, 2, 1.5]], windows: [[0, 1.8, 1.4, 1.3]], glass: { cols: 2, rows: 2 },
    roof: { color: 0x6d5a48, kind: 'shingle', piece: 0.36, course: 0.32, out: 0.35, ends: [0.35, 0.35], trim: GREEN, under: 0xb08a5c, moss: 0.08 } });
  // The porch, and the name on it: five brass dots, two hands, two feet and one in the middle, higher than you'd think.
  k.slope([-5.7, 2.5, 5.2], [5.7, 2.5, 5.2], [5.7, 3.12, 3.75], [-5.7, 3.12, 3.75], { color: 0x6d5a48, kind: 'shingle', piece: 0.36, course: 0.32, trim: GREEN, thick: 0.1, deep: 0.2 }); for (const u of [-5.3, -2.5, 2.5, 5.3]) { post(k, u, 5.0, 2.5, GREEN, 0.15); k.beam([u, 1.95, 5], [u + (u > 0 ? -0.45 : 0.45), 2.45, 5], 0.08, 0.08, GREEN); }
  k.put(0, 4.02, 4.5, [], () => { k.box(3.7, 1.0, 0.09, GREEN, 0.05, 0, 0); k.text('FIVE POINTS', 0.55, 0.0, 0.06, 0.32, CREAM, { max: 2.5 }); for (const [x, y] of [[-1.62, 0.28], [-1.02, 0.28], [-1.32, 0.02], [-1.5, -0.3], [-1.14, -0.3]]) k.tub(0.085, 0.085, 0.04, 12, BRASS, x, y, 0.06, { lie: true }); for (const e of [-1, 1]) k.beam([e * 1.5, -0.45, -0.05], [e * 1.5, -1.15, -0.1], 0.08, 0.08, GREEN); });
  bars(k, 0, 2.72, 3.92, 1.7, 1.1, 0.14, STEEL, DARK);
  // Benches down the middle with a pedal vise at each end, a shoe stand, and a horse to try a saddle on.
  k.put(-1.7, 0, 0.9, [0, 0.35, 0], () => { k.beam([-0.6, 0.72, 0], [0.6, 0.72, 0], 0.24, 0.26, WOOD); for (const e of [-1, 1]) for (const f of [-1, 1]) k.beam([e * 0.5, 0.65, 0], [e * 0.62, 0, f * 0.32], 0.07, 0.07, WOOD); k.tub(0.03, 0.03, 0.24, 6, STEEL, 0, 0.94, 0); seat(k, 0, 1.12, 0, 1.15, 0x7a4526, PI / 2); });
  counter(k, 3.4, -0.4, 2.4, GREEN); mug(k, 4.1, 1, -0.36, CREAM); seat(k, 2.95, 1.12, -0.3, 0.9, 0x2a2523, 0.6); for (const u of [-2.6, 0, 2.9]) pendant(k, u, 2.5, 0.2, GREEN, 3.12);
  lower(k, w, d, 0x5f7f6c, -5.3, 1.7, [GREEN, 0xb5533c]);
  // A row of bars along the porch beam, one for every way to hold on.
  [[0.3, 0], [0.9, 0.03], [1.4, 0.05]].forEach(([s, r], i) => { for (const e of [-1, 1]) bars(k, e * (3.05 + i * 0.95), 2.24, 4.98, 0.78, s, r, i % 2 ? STEEL : IRON, [0xb5533c, PALE, 0x3e6152][i]); });
  k.bench(-3.9, 0, 4.35, 1.7, 0, { back: true, color: GREEN, legs: IRON }); k.put(3.9, 0, 4.4, [0, 0.2, 0], () => { for (const e of [-0.35, 0.35]) { k.tub(0.035, 0.035, 0.75, 6, STEEL, e, 0.37, 0); seat(k, e, 0.82, 0, 1.2, e > 0 ? 0xb5533c : 0x7a4526); } k.box(1.1, 0.06, 0.4, WOOD, 0, 0.03, 0); });      // two saddles to sit on while you wait
}

// ---- Good Clicks. A tall front, mustard yellow, and three cogs across it that turn each other.
const COGS = [[-1.72, 4.62, 0.98, 21, 0x2f3a40], [0.02, 5.02, 0.7, 15, 0xc4522f], [1.36, 4.66, 0.62, 13, 0x3c7276]], FACE = 4.12;
function clicks(k) {
  const MUSTARD = 0xd9a441, INK = 0x2f3a40, w = 4.7, d = 3.9;
  shell(k, { w, d, eave: 3.5, wall: 'board', dv: 0.3, color: MUSTARD, inner: 0xe0cda4, shine: 0.34, floor: 0x8d7355, front: [1.9, 2.6], ceiling: 0xf2e4c6, trim: INK, panes: [[-3.35, 1.7, 1.9, 1.7], [3.35, 1.7, 1.9, 1.7]], windows: [[-1, 1.9, 1.3, 1.4], [1.7, 1.9, 1.3, 1.4]], glass: { cols: 2, rows: 3 } });
  k.box(9.6, 0.16, 8.0, 0x6a6f70, 0, 3.58, 0);
  // The false front, stepped, boarded, with a cornice.
  for (const [a, y0, y1] of [[4.75, 3.45, 5.35], [3.1, 5.35, 6.2]]) { for (let u = -a; u < a - 0.01; u += 0.3166) k.box(0.31, y1 - y0, 0.14, MUSTARD, u + 0.158, (y0 + y1) / 2, d + 0.06); k.box(a * 2 + 0.3, 0.16, 0.34, INK, 0, y1 + 0.06, d + 0.08); }
  for (const e of [-1, 1]) k.beam([e * 3, 5.6, d], [e * 3, 3.6, d - 1.6], 0.09, 0.09, DARK);
  k.box(8.2, 0.5, 0.1, INK, 0, 3.12, d + 0.14); k.text('GOOD CLICKS', 0, 3.12, d + 0.2, 0.36, 0xf0d28a, { fat: 1.1 });
  for (const [x, y] of COGS) k.tub(0.07, 0.07, 0.3, 8, BRASS, x, y, d + 0.2, { lie: true });
  // Watchmaker's drawers, floor to shoulder, along the left; a glass case in the middle of the room.
  k.glow('shop', 0.16, () => { for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { k.box(0.04, 0.2, 0.46, k.tint(0xa9784a, 0.06), -4.28, 0.24 + j * 0.23, -3.3 + i * 0.5); k.box(0.03, 0.03, 0.09, BRASS, -4.24, 0.24 + j * 0.23, -3.3 + i * 0.5); } }); k.box(0.34, 1.22, 6.1, WOOD, -4.42, 0.61, -0.55, { no: 'u' }); k.box(0.44, 0.05, 6.2, DARK, -4.38, 1.27, -0.55);
  k.box(1.7, 0.72, 0.75, DARK, -1.2, 0.36, 0.5, { by: 0.02 }); k.box(1.62, 0.02, 0.67, 0x3c7276, -1.2, 0.73, 0.5); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.03, 0.34, 0.03, BRASS, -1.2 + a * 0.81, 0.9, 0.5 + b * 0.34); k.box(1.66, 0.03, 0.03, BRASS, -1.2, 1.07, 0.84); k.box(1.66, 0.03, 0.03, BRASS, -1.2, 1.07, 0.16);
  for (let i = 0; i < 4; i++) { cog(k, 0.12 - i * 0.012, 11 - i, i % 2 ? BRASS : STEEL, -1.8 + i * 0.4, 0.88, 0.5, 0.03); }
  counter(k, 2.7, -0.7, 2.4, INK); lower(k, w, d, 0x7f5a3a, -4.1, 1.4, [INK, 0x3c7276, 0xc4522f]); for (const u of [-2.4, 0.4, 2.7]) pendant(k, u, 2.7, 0, 0xc4522f, 3.5);
  // By the door: a post with one shifter on it. Everybody has to.
  k.put(-2.55, 0, 4.9, [], () => { k.tub(0.05, 0.07, 1.05, 8, INK, 0, 0.52, 0); k.beam([-0.22, 1.08, 0], [0.22, 1.08, 0], 0.05, 0.05, STEEL, { no: 'fb' }); k.tub(0.06, 0.06, 0.05, 10, BRASS, 0.05, 1.13, 0); k.beam([0.05, 1.16, 0], [-0.06, 1.2, 0.12], 0.03, 0.03, STEEL); k.board('GO ON', 0, 0.84, 0.08, 0.5, 0.18, CREAM, INK, { tall: 0.11 }); });
  bin(k, 3.7, 4.95, -0.15, INK, () => { for (let i = 0; i < 8; i++) k.put((k.dice() - 0.5) * 0.5, 0.56 + k.dice() * 0.06, (k.dice() - 0.5) * 0.24, [-PI / 2 + 0.2, 0, k.dice() * 6], () => cog(k, 0.09 + k.dice() * 0.05, 11, i % 3 ? STEEL : IRON, 0, 0, 0, 0.03)); });
}

// ---- Fat & Skinny. Brick, a black awning, and by the door one stack of each.
function tires(k) {
  const BRICK = 0x9f5a47, BLACK = 0x26292c, TAN = 0xc9a26a, w = 5.0, d = 3.9;
  shell(k, { w, d, eave: 3.9, wall: 'brick', color: BRICK, face: { big: 0.9, deep: 0.03, mortar: 0xb7a896 }, inner: 0xdfcba6, shine: 0.34, floor: 0x9a7650, front: [2, 2.6], trim: BLACK, panes: [[-3.55, 1.7, 2, 1.75], [3.55, 1.7, 2, 1.75]], windows: [[-1.4, 2.1, 1.2, 1.5], [1.6, 2.1, 1.2, 1.5]], glass: { cols: 2, rows: 2 }, ceiling: 0xf2e4c6 });
  k.box(10.2, 0.6, 0.4, BRICK, 0, 4.15, 3.75); k.box(10.4, 0.14, 8.3, CREAM, 0, 4.5, 0); k.box(9.9, 0.5, 7.7, 0x5d6063, 0, 4.2, 0);
  k.box(9.2, 0.62, 0.1, BLACK, 0, 3.5, d + 0.1); k.text('FAT', -2.5, 3.5, d + 0.17, 0.46, CREAM, { fat: 1.6 }); k.text('&', -0.95, 3.48, d + 0.17, 0.3, TAN); k.text('SKINNY', 1.45, 3.5, d + 0.17, 0.46, CREAM, { fat: 0.6 });
  for (let i = 0; i < 12; i++) k.both([-4.8 + i * 0.8, 3.12, d + 0.12], [-4 + i * 0.8, 3.12, d + 0.12], [-4 + i * 0.8, 2.66, d + 1.15], [-4.8 + i * 0.8, 2.66, d + 1.15], i % 2 ? CREAM : BLACK);
  // The two stacks, as tall as each other.
  for (let i = 0; i < 12; i++) tire(k, -2.75 + sin(i * 2.1) * 0.03, 0.02 + i * 0.165, 4.65, 0.4, 0.16, BLACK, i === 7 ? TAN : 0); for (let i = 0; i < 38; i++) tire(k, 2.75 + sin(i * 1.7) * 0.02, 0.02 + i * 0.052, 4.65, 0.36, 0.05, BLACK, i % 5 === 2 ? TAN : i % 11 === 5 ? 0xa8493a : 0);
  // Inside: a pump the size of a person, a tub of water to find the hole in, and what they are measured with.
  k.tub(0.55, 0.46, 0.5, 14, STEEL, -1.4, 0.25, 0.7); k.tub(0.5, 0.5, 0.02, 14, 0x6fa3ab, -1.4, 0.5, 0.7); tire(k, -1.35, 0.44, 0.72, 0.36, 0.07, BLACK);
  k.put(-4.3, 0, 2.9, [], () => { k.box(0.5, 0.06, 0.34, BLACK, 0, 0.03, 0); k.tub(0.09, 0.1, 1.35, 10, 0xc4432f, 0, 0.7, 0); k.tub(0.025, 0.025, 0.4, 6, STEEL, 0, 1.55, 0); k.box(0.62, 0.07, 0.09, WOOD, 0, 1.76, 0); k.tub(0.14, 0.14, 0.05, 12, CREAM, 0, 0.95, 0.12, { lie: true }); });
  counter(k, 3.0, -0.7, 2.4, BLACK); lower(k, w, d, 0x8d4a3a, -4.7, 1.5, [BLACK, TAN]);
  // More of them on the floor, in heaps you could sit in.
  [[-3.6, -1.3, 0.38, 0.13, 6], [-2.7, -1.6, 0.36, 0.055, 13], [-3.7, -0.35, 0.36, 0.09, 5], [-0.1, -1.9, 0.38, 0.12, 4]].forEach(([u, v, r, f, n], j) => { for (let i = 0; i < n; i++) tire(k, u + sin(i * 2 + j) * 0.03, 0.02 + i * f * 1.03, v, r, f, BLACK, (i + j) % 4 === 1 ? TAN : 0); }); for (const u of [-2.6, 0.2, 3]) pendant(k, u, 2.95, 0, BLACK, 3.88);
  k.bench(-5.6, 0.5, 2.2, 1.6, -PI / 2, { back: true, color: BLACK, legs: IRON });
}

export const TOWN_DRAWS = { wheels, points, clicks, tires };
export const TOWN_MOVES = {
  wheels() {
    const big = spun(51, k => { ring(k, 0, 0, 0, 1.3, 0.17, 0.13, RED, 32); ring(k, 0, 0, 0, 1.42, 0.07, 0.2, 0x24262a, 32); spokes(k, 0, 0, 0, 1.24, 32, 0.022, STEEL); k.tub(0.1, 0.1, 0.34, 12, STEEL, 0, 0, 0, { lie: true, end: IRON }); for (const e of [-1, 1]) k.tub(0.17, 0.17, 0.03, 14, STEEL, 0, 0, e * 0.1, { lie: true }); }); big.position.set(...HUB);
    const own = spun(52, k => { ring(k, 0, 0, 0, 0.3, 0.035, 0.04, STEEL, 22); spokes(k, 0, 0, 0, 0.29, 16, 0.008, 0xd5dade); k.tub(0.03, 0.03, 0.12, 8, RED, 0, 0, 0, { lie: true }); }); own.position.set(-3.95, 1.5, 3.25);
    return [{ g: big, tick: t => { big.rotation.z = -t * 0.45 - 0.5 * sin(t * 0.23); } }, { g: own, tick: t => { own.rotation.z = t * 5; own.rotation.y = 0.05 * sin(t * 5); } }];
  },
  // Teeth that mesh: each turns the other way from the one beside it, faster as it is smaller.
  clicks: () => COGS.map(([x, y, r, n, color], i) => { const g = spun(53 + i, k => { cog(k, r, n, color, 0, 0, 0, 0.12); k.tub(r * 0.62, r * 0.62, 0.14, 24, 0xd9a441, 0, 0, 0, { lie: true }); for (let j = 0; j < 5; j++) k.put(0, 0, 0, [0, 0, j * 2 * PI / 5], () => k.box(r * 0.16, r * 0.66, 0.15, color, 0, r * 0.33, 0)); k.tub(r * 0.17, r * 0.17, 0.18, 12, BRASS, 0, 0, 0, { lie: true }); }); g.position.set(x, y, FACE + 0.02 + i * 0.004); return { g, tick: t => { g.rotation.z = (i % 2 ? -1 : 1) * t * 0.35 * COGS[0][3] / n + (i % 2 ? PI / n : 0); } }; }),
};
// of: the pegs that are for one kind of thing only, in its own part of the shop; whatever is over goes on `pegs`. size: how big one hangs there.
export const TOWN_SHOWS = {
  wheels: { size: { rims: 0.66, tyres: 0.68, hubs: 0.3, spokes: 0.4 }, bikes: [], pegs: side(1, row(4, -2.6, -1.5), [2.35, 1.95, 1.55], 5.2),
    of: { rims: [...back(row(9, -4.75, 1.15), [2.9, 2.2], -3.68), ...[-0.9, 1.1].flatMap(v => row(6, -4.3, 4.3).map(u => [u, 3.0, v, 0.5])), ...back(row(9, -4.75, 1.15), [1.5], -3.68)], tyres: side(-1, row(8, -2.9, 2.2), [2.98, 2.26], 5.18), hubs: side(-1, row(12, -3.1, 2.3), [1.68, 1.34], 5.2) } },
  points: { size: { bars: 0.66, saddle: 0.42, grips: 0.36, pedals: 0.34, stem: 0.3, post: 0.4 }, bikes: [], pegs: side(1, row(6, -3, 1), [2.4, 1.95, 1.5], 5.4),
    of: { bars: back(row(9, -4.7, 1.7), [2.85, 2.45], -3.5), saddle: back(row(14, -5, 1.6), [2.0, 1.5], -3.5), grips: side(-1, row(13, -3, 2.9), [2.6], 5.4), pedals: side(-1, row(13, -3, 2.9), [2.1, 1.6], 5.4) } },
  clicks: { size: { cranks: 0.52, cassette: 0.42, rearMech: 0.38, frontMech: 0.3, shifters: 0.36, frontShifter: 0.34, rings: 0.42, chain: 0.4 }, bikes: [], pegs: side(1, row(10, -3.2, 0.5), [2.5, 2.1, 1.7], 4.5),
    of: { cranks: back(row(11, -4.2, 1.6), [2.95], -3.68), cassette: back(row(11, -4.2, 1.6), [2.42], -3.68), rearMech: back(row(14, -4.2, 1.6), [1.95, 1.45], -3.68), rings: side(-1, row(9, -3.2, 2), [2.8], 4.5), shifters: side(-1, row(13, -3.2, 2), [2.3, 1.8], 4.5) } },
  tires: { size: { tyres: 0.68, pump: 0.5 }, bikes: [], pegs: side(1, row(6, -3.2, -1.2), [2.3, 1.8], 4.8),
    of: { tyres: [...back(row(12, -4.5, 3.4), [3.4, 2.68, 1.96], -3.68), ...side(-1, row(9, -3, 2.4), [3.3, 2.56], 4.78)] } },
};
