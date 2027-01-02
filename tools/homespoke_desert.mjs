// Homespoke's desert corner, the Slabs: read by build_homespoke.mjs. Finn, 2026-12-24: "super like swoopy and fun with lots of banked turns with the banking
// mechanics just absolutely perfectly dialed ... more like the Slick Rock riding in Moab ... The big flat sections are cool as well ... lots of cactuses ...
// almost like merged with Joshua Tree a little bit. Or like the Badlands a little bit."
// Four lines of linked turns leave the top of the Slab Tow and all come back to its foot. Each is drawn as a river bends: the way it heads swings to and fro as a
// sine, which is the one curve that eases into a turn, holds it and eases out into the next with no straight to lose the rhythm on. The rock is shaped round
// the lines, so what stands beside a tread is the wall of its own trough. Nothing here reaches past the box. Meters, x east, z south.
const BOX = [470, 290, 690, 510];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 4211, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
// Bessel's J0, J1 and J2, good to a few parts in a thousand up to 1.8: how long, how wide and how lopsided such a bend comes out.
const J0 = w => 1 - w * w / 4 + w ** 4 / 64 - w ** 6 / 2304, J1 = w => w / 2 - w ** 3 / 16 + w ** 5 / 384 - w ** 7 / 18432, J2 = w => w * w / 8 - w ** 4 / 96 + w ** 6 / 3072;

export const WIDE = 1.5;                                    // how broad its banks are beside a dirt berm (`wide` in world.js)
export const offPad = q => q.filter((_, i) => Math.hypot(q[i - i % 2] - START[0], q[i - i % 2 + 1] - START[1]) > 26);     // no bank by the pad, where the lines part: it took hold of a rider making for the next one
export const TOP = 38.5;                                    // the pad the tow lets you off on
const START = [592, 419.6];
// n name, axis: the way it goes; end: the trail it comes out on; bends: [how far along the axis, how far the bends swing off it (radians), how long a pair of them is (m)];
// falls: [how far along, height]; wall: how high the rock stands beside it.
const LINES = [
  { n: 'Halfpipe', wall: 5, side: 1, end: ['South Shore', [470, 298]], axis: [START, [566, 432], [530, 430], [504, 408], [490, 372], [487, 334], [472, 300]], bends: [[0, 0, 90], [0.06, 0.1, 90], [0.17, 1.05, 90], [0.62, 1.1, 92], [0.85, 0.7, 84], [1, 0, 80]], falls: [[0, TOP], [0.04, TOP], [0.95, 17.8], [1, 17]] },
  { n: 'Quick Draw', wall: 4, side: -1, end: ['Coast Road', [517, 287]], axis: [START, [594, 394], [598, 364], [577, 339], [545, 326], [526, 308], [517, 287]], bends: [[0, 0, 84], [0.07, 0.1, 84], [0.19, 1, 84], [0.75, 1.1, 84], [0.9, 0.5, 80], [1, 0, 80]], falls: [[0, TOP], [0.05, TOP], [0.94, 16], [1, 15.5]] },
  { n: 'Sunny Side', wall: 3, side: 1, end: ['Coast Road', [604, 288]], axis: [START, [628, 416], [660, 394], [668, 358], [650, 326], [622, 306], [604, 288]], bends: [[0, 0, 90], [0.06, 0.1, 90], [0.18, 1.1, 88], [0.55, 1.2, 92], [0.72, 0.3, 90], [0.88, 0.2, 80], [1, 0, 80]], falls: [[0, TOP], [0.05, TOP], [0.66, 17.2], [0.8, 16.6], [1, 17.6]] },
  { n: 'The Slabs', wall: 3, side: -1, end: ['South Downs', [450, 480]], axis: [START, [602, 424], [610, 449], [638, 463], [622, 490], [585, 496], [545, 478], [505, 480], [468, 490]], bends: [[0, 0, 90], [0.09, 0.04, 90], [0.19, 0.85, 84], [0.35, 1, 84], [0.58, 0.9, 88], [0.66, 0.2, 90], [0.8, 0.2, 90], [0.88, 0.7, 84], [1, 0, 80]], falls: [[0, TOP], [0.05, TOP], [0.52, 24.5], [0.72, 23.2], [0.93, 15.3], [1, 14]] },
];
const through = v => {                                     // a smooth line through points, a point a meter or so
  const o = [];
  for (let i = 0; i + 1 < v.length; i++) {
    const [a, b, c, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1])));
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  return [...o, v.at(-1)];
};
const cum = l => { const o = [0]; for (let i = 1; i < l.length; i++) o.push(o[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return o; };
const even = (l, step) => { const s = cum(l), L = s.at(-1), n = Math.round(L / step), o = []; let k = 1; for (let i = 0; i <= n; i++) { const u = L * i / n; while (k < l.length - 1 && s[k] < u) k++; const t = (u - s[k - 1]) / (s[k] - s[k - 1] || 1); o.push([mix(l[k - 1][0], l[k][0], t), mix(l[k - 1][1], l[k][1], t)]); } return o; };
const eased = (l, n) => { for (let k = 0; k < n; k++) l = l.map((p, i) => (i && i < l.length - 1 ? [0, 1].map(j => (l[i - 1][j] + 2 * p[j] + l[i + 1][j]) / 4) : p)); return l; };
const read = (list, f, j) => { let i = 1; while (i < list.length - 1 && list[i][0] < f) i++; return mix(list[i - 1][j], list[i][j], ss((f - list[i - 1][0]) / (list[i][0] - list[i - 1][0]))); };
const level = (list, f) => { let i = 1; while (i < list.length - 1 && list[i][0] < f) i++; return mix(list[i - 1][1], list[i][1], cl((f - list[i - 1][0]) / (list[i][0] - list[i - 1][0]), 0, 1)); };

// The line as it is ridden, a point every 3 m, and its height at each: down at an even grade, a foot or so up onto each bank and down out of it, so the turns give
// back the speed they take. Its last 15 m are left to the trail it meets.
function draw(l, end) {
  const ax = even(eased(even(through([...l.axis.slice(0, -1), end]), 1), 60), 1), L = ax.length - 1;
  let phase = 0; const at = [];
  for (let u = 0; u <= L; u++) { const f = u / L, w = read(l.bends, f, 1), k = 2 * Math.PI / read(l.bends, f, 2); at.push([u, w, k, phase]); phase += k / J0(w); }
  const halves = Math.max(1, Math.round(phase / Math.PI)), pts = [];                   // a whole number of bends
  for (const [u, w, k, p] of at) {
    const q = p * halves * Math.PI / phase, a = ax[Math.max(0, u - 1)], b = ax[Math.min(L, u + 1)], T = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / T, tz = (b[1] - a[1]) / T;
    const off = l.side * 2 * J1(w) / k * Math.sin(q), on = -J2(w) / k * Math.sin(2 * q);
    pts.push([ax[u][0] + tx * on - tz * off, ax[u][1] + tz * on + tx * off, Math.abs(Math.sin(q)) * Math.min(1, w)]);
  }
  const line = even(eased(even(pts, 1), 6), 3), s = cum(line), all = s.at(-1);
  let y = s.map(v => level(l.falls, v / all)); for (let k = 0; k < 30; k++) y = y.map((v, i) => (i && i < y.length - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v));
  y = y.map((v, i) => { let b = 1e9, up = 0; for (const p of pts) { const d = Math.hypot(p[0] - line[i][0], p[1] - line[i][1]); if (d < b) [b, up] = [d, p[2]]; } return v + 0.4 * up * up; });
  return { line, yy: y.map((v, i) => (all - s[i] < 15 ? undefined : +v.toFixed(2))), y, s };
}
export const SPEC = LINES.map(l => ({ n: l.n, k: 'rock', w: 2.3, g: 0.13, x: 1, park: 'banks', v: [START, l.end[0], l.end[1]], draw: v => draw(l, v.at(-1)) }));

// ---------- the rock ----------
const DRAWN = LINES.map(l => ({ ...l, ...draw(l, l.end[1]) }));
export const LAKE = { x: 640, z: 318, rx: 34, rz: 21, y: 16.6 }, TABLE = { x: 545, z: 480, rx: 36, rz: 19, y: 23.6 };
// The tow's own track, straight up between them: whoever is on the bar is pulled over the ground.
const TOW = { wall: 0, line: [[474, 292], [592, 424]], y: [17, TOP] };
// Domes that stand between the lines, [x, z, how high over what is round it, how wide].
const DOMES = [[556, 398, 5, 20], [614, 384, 5, 17], [560, 456, 4, 20], [634, 438, 5, 15], [510, 340, 3, 13], [608, 338, 4, 13], [598, 468, 3.5, 13]];
const flat = (o, x, z) => ss((1.35 - Math.hypot((x - o.x) / o.rx, (z - o.z) / o.rz)) / 0.35);
const nearest = (l, x, z) => { let b = 1e9, y = 0; for (let i = 1; i < l.line.length; i++) { const A = l.line[i - 1], B = l.line[i], dx = B[0] - A[0], dz = B[1] - A[1], t = cl(((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t); if (d < b) { b = d; y = mix(l.y[i - 1], l.y[i], t); } } return [b, y]; };
// h: the land without it. The coast is pushed out here into a bluff, stepped as the old seabed was laid down.
export function land(x, z, h) {
  const inside = Math.min(x - BOX[0], BOX[2] - x, z - BOX[1], BOX[3] - z);
  if (inside <= 0) return h;
  let sum = 0, W = 0, d0 = 1e9;
  for (const l of [...DRAWN, TOW]) { const [d, y] = nearest(l, x, z), w = 1 / (0.02 + (d / 10) ** 3); sum += w * (y + l.wall * ss((d - 6) / 17)); W += w; d0 = Math.min(d0, d); }
  const dome = 13 + 25 * ss(1.4 - Math.hypot((x - 588) / 118, (z - 412) / 100)), wf = 0.03; let y = (sum + wf * dome) / (W + wf);
  for (const [a, b, up, r] of DOMES) y += up * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)) * ss((d0 - 5) / 12);
  y += (0.8 * noise(x / 23, z / 23) + 0.4 * noise(x / 11 + 5, z / 11)) * ss((d0 - 6) / 10);
  y = mix(mix(y, LAKE.y, flat(LAKE, x, z)), TABLE.y, flat(TABLE, x, z));
  const out = 826 + 9 * noise(x / 19, z / 19 + 3) + 5 * noise(x / 7, z / 7) - Math.hypot(x, z);               // meters in from the bluff's edge
  if (out < 26) { const f = cl(out / 22, 0, 1), s = f * 4, step = (Math.floor(s) + ss((s % 1 - 0.55) / 0.4)) / 4; y = out < 0 ? Math.max(-9, out * 0.2 - 0.25) : mix(0.4, y, mix(step, f, 0.25)); }
  return mix(h, y, ss(inside / 24));
}

// ---------- what lies on it ----------
const heading = (l, i) => { const a = l.line[Math.max(0, i - 1)], b = l.line[Math.min(l.line.length - 1, i + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
export { DRAWN, nearest, heading, BOX };
const TREAD = 2.3, OUT = 9.2;                               // half a tread; how far a bank and the foot of its back slope reach from the middle of the line
const gap = (x, z) => Math.min(...DRAWN.map(l => nearest(l, x, z)[0])), towGap = (x, z) => nearest(TOW, x, z)[0];
const inBox = (x, z, r = 0) => x - r > BOX[0] + 4 && x + r < BOX[2] - 4 && z - r > BOX[1] + 6 && z + r < BOX[3] - 4 && Math.hypot(x, z) + r < 806;
const beside = (n, f, off) => { const l = DRAWN.find(q => q.n === n), i = Math.round(f * (l.line.length - 1)), a = heading(l, i), [x, z] = l.line[i]; return { x: x - Math.cos(a) * off, z: z + Math.sin(a) * off, heading: a }; };     // off: to the right
const r1 = v => +v.toFixed(1), r2 = v => +v.toFixed(2);

// Hollows the rain fills (world.js POOLS; the weather draws the water): half length, half width, how deep. In the flats two or three lie together, where the most sky
// is; two lie right on a line, in its straights; the rest by one, on the inside of a bend, where there is no bank.
export const POOLS = [
  [LAKE.x + 11, LAKE.z - 7, 4.4, 2.8, 0.28, 0.5], [LAKE.x + 3, LAKE.z - 13, 2.6, 1.9, 0.22, 1.1], [LAKE.x + 19, LAKE.z - 1, 2.4, 1.7, 0.2, 2.4],
  [TABLE.x - 8, TABLE.z + 9, 3.8, 2.6, 0.28, 1.4], [TABLE.x - 2, TABLE.z + 16, 2.4, 1.7, 0.2, 0.8],
].map(([x, z, a, b, deep, heading]) => ({ x: r1(x), z: r1(z), a, b, heading, deep })).concat(
  [['Sunny Side', 0.8, 0, 3.4, 1.9, 0.2], ['The Slabs', 0.76, 0, 3.2, 1.9, 0.2]].map(([n, f, off, a, b, deep]) => { const p = beside(n, f, off); return { x: r1(p.x), z: r1(p.z), a, b, heading: r2(p.heading), deep }; }),
  [[531, 353, 4, 2.6, 0.3, 0.7], [541, 372, 2.6, 1.8, 0.22, 2], [519, 331, 3, 2, 0.24, 0.2], [617, 376, 2.4, 1.7, 0.2, 1.2], [570, 451, 2.8, 1.9, 0.22, 0.4], [644, 414, 2.6, 1.8, 0.22, 1.9]].map(([x, z, a, b, deep, heading]) => ({ x, z, a, b, heading, deep })));

// Boulder piles as in Joshua Tree, [x, z, size], and the ridges of banded clay, [x, z, the way it runs, length, depth, height]: drawn by src/homeDesert.js.
export const PILES = [[557, 398, 1.25], [566, 390, 0.7], [614, 385, 1.1], [559, 456, 0.9], [660, 455, 0.75], [635, 440, 1], [609, 338, 0.9], [511, 342, 0.8], [597, 470, 0.85], [604, 318, 0.75], [548, 346, 0.7], [507, 462, 0.75]];
// Four of them hung out over the edge of a wash (Finn, 2027-01-02: "make sure it's not hanging off an edge"): by their place in PILES, where they are put down instead, back on level rock. PILES still says where no plant grows, so what is planted stays where it was.
export const SET_BACK = { 2: [614, 379], 3: [554, 466], 6: [612, 326], 8: [584, 478] };
export const RIDGES = [[668, 446, 0.35, 34, 12, 8.5], [516, 459, 0.05, 13, 8.5, 4.6], [526, 461, -0.1, 13, 9.5, 5.6], [537, 462, 0.12, 13, 9, 5], [578, 470, -0.35, 19, 9, 5.6], [679, 342, 0.1, 26, 9, 7]];
export const SIGHTS = { 'The Keyhole': [644, 466], 'The Waiter': [622, 361], 'Old Gerald': [562, 484], 'The Bronze Pig': [500, 312], 'The Fireplace': [676, 306] };

// Kept bare: the treads and their banks, the dry lake, the top of the mesa.
const every = (l, step, r) => l.line.filter((_, i) => i % step === 0).map(([x, z]) => [r1(x), r1(z), r]);
export const BARE = [...DRAWN.flatMap(l => every(l, 2, 6.5)), [LAKE.x - 18, LAKE.z, 17], [LAKE.x, LAKE.z, 20], [LAKE.x + 17, LAKE.z, 17], [TABLE.x - 18, TABLE.z, 15], [TABLE.x, TABLE.z, 18], [TABLE.x + 18, TABLE.z, 15]];
// Where the cactuses, the Joshua trees and the scrub stand (src/flora.js plants them), a ring of ground each: clear by 3 m of every tread, bank, pile, ridge, hollow, the tow and the sights.
const solid = [...PILES.map(([x, z, s]) => [x, z, 5.5 * s]), ...RIDGES.flatMap(([x, z, a, L, D]) => [-0.4, -0.2, 0, 0.2, 0.4].map(k => [x + Math.sin(a) * L * k, z + Math.cos(a) * L * k, D / 2 + 1])), ...POOLS.map(p => [p.x, p.z, p.a]), ...Object.values(SIGHTS).map(([x, z]) => [x, z, 3]), [592, 424, 13], [474, 292, 14]];
export const GARDENS = [];
for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 2600; k++) {
  const x = mix(BOX[0], BOX[2], hash(k, 11 + pass)), z = mix(BOX[1], BOX[3], hash(k, 57 + pass)), onLake = Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz), onTable = Math.hypot((x - TABLE.x) / TABLE.rx, (z - TABLE.z) / TABLE.rz);
  if (onLake < 1.02 || onTable < 1) continue;
  const room = Math.min(gap(x, z) - OUT - 0.5, towGap(x, z) - 4, ...solid.map(([a, b, r]) => Math.hypot(a - x, b - z) - r - 1), ...GARDENS.map(g => Math.hypot(g.x - x, g.z - z) - g.r - 1.5)), r = Math.min(room, pass ? 4 : 8);
  if (r < (pass ? 1.8 : 4) || !inBox(x, z, r)) continue;
  const foot = Math.min(...PILES.map(p => Math.hypot(p[0] - x, p[1] - z) - 5.5 * p[2])), open = Math.min(onLake, onTable);
  GARDENS.push({ x: r1(x), z: r1(z), r: r1(r), k: open < 1.75 ? 'joshua' : pass && foot > 9 ? 'scrub' : foot < 12 || hash(k, 5) < 0.6 ? 'cactus' : 'scrub' });
}
// The tall ones, saguaros, two or three to a cactus garden and one now and then in the scrub: trees to the game (kind 3), so they are planted like any.
export const SAGUAROS = GARDENS.flatMap((g, n) => Array.from({ length: g.k === 'cactus' ? Math.min(3, Math.round(g.r / 1.8)) : g.k === 'scrub' && hash(n, 3) < 0.3 ? 1 : 0 }, (_, i) => {
  const a = 6.28 * hash(n, 21) + i * 2.4, d = g.r * (i ? 0.72 : 0.15);
  return [r1(g.x + Math.sin(a) * d), r1(g.z + Math.cos(a) * d), r2(0.45 + 0.6 * hash(n, 31 + i) ** 1.4), 3];
}));
