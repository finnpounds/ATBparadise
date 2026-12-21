// Builds src/fattire.js: Fat Tire Island, a made-up 2 km square of sea with a snow-capped tropical island and its keys (Finn,
// 2026-12-21: "essentially like a tropical island with lots of beaches and dunes and ... some chill island hopping with bridges ...
// maybe even the tide that goes up and down ... Canoes on the islands if you get stuck ... almost always in the center of the
// island, like a glacier").
// Run from the game folder:  node tools/build_fattire.mjs  (about 15 s)
// Same kind of data and the same machinery as tools/build_volcano.mjs (copied from it: noise, shapes, the path router), with the bike
// park from tools/bikepark.mjs. Everything comes from fixed seeds, so a rerun gives the same world.
//
// The island: the Ice Cap sits on a dome in the middle, snow all year (`cap`, the heights it lies between), with a field of bare
//   blue ice on top and powder tracks round it. The land comes down through forest to a coast of sand: the Big Dunes down the west
//   side, the North Dunes, a beach all round. Two meltwater lakes under the ice, the Blue Lagoon behind the south beach. Flotsam,
//   the town, is on the south shore by the bridge. South and east, Middle, Windward and Turtle Keys are strung together by Keys
//   Road over four bridges; Pelican Key and Far Key are reached over sandbars when the tide is out (`tide`), or by canoe.
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';

const SIZE = 2000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 0;
// ---------- noise ----------
const lattice = (i, j, seed) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const sstep = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smax = (a, b, k) => (a + b + Math.sqrt((a - b) ** 2 + k * k)) / 2;   // the larger, with the join rounded
function noise(x, z, scale, seed = 0) {          // smooth, 0..1
  const fx = x / scale, fz = z / scale, i = Math.floor(fx), j = Math.floor(fz), ax = sstep(fx - i), az = sstep(fz - j);
  return (lattice(i, j, seed) * (1 - ax) + lattice(i + 1, j, seed) * ax) * (1 - az) + (lattice(i, j + 1, seed) * (1 - ax) + lattice(i + 1, j + 1, seed) * ax) * az;
}
const fbm = (x, z, scale, seed, oct = 4) => { let s = 0, a = 1, n = 0; for (let o = 0; o < oct; o++) { s += a * noise(x, z, scale, seed + o * 17); n += a; a *= 0.5; scale *= 0.5; } return s / n; };
let seed = 2808;
const rand = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- shapes ----------
// Distance from (x, z) to a polyline [[x, z], ...]: { d, s (metres along), t (0..1 along), side }.
function polyDist(x, z, line) {
  let best = { d: Infinity, s: 0 }, s0 = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    const u = clamp(((x - ax) * dx + (z - az) * dz) / (L * L)), px = ax + dx * u, pz = az + dz * u, d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, s: s0 + u * L, i, u, side: Math.sign((x - ax) * dz - (z - az) * dx) };
    s0 += L;
  }
  best.length = s0;
  return best;
}
const lengthOf = line => line.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
// A wobbly closed outline round (cx, cz): radii rx, rz, wobbling by `amp` of the radius.
function blob(cx, cz, rx, rz, amp, sd, n = 96) {
  const p = [];
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, r = 1 + amp * (2 * fbm(Math.cos(a) * 3 + 10, Math.sin(a) * 3 + 10, 1.6, sd, 3) - 1);
    p.push([cx + Math.cos(a) * rx * r, cz + Math.sin(a) * rz * r]);
  }
  return p;
}
function insidePoly(x, z, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
// Distance from a point to a closed outline's edge.
const edgeDist = (x, z, poly) => polyDist(x, z, [...poly, poly[0]]).d;
// A band either side of a polyline, as a closed outline.
function ribbon(line, half, wobble = 0) {
  const L = [], R = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    const l = half * (wobble ? 0.5 + fbm(i * 7, 0, 60, wobble) : 1), r = half * (wobble ? 0.5 + fbm(i * 7, 50, 60, wobble) : 1);
    L.push([line[i][0] - dz / len * l, line[i][1] + dx / len * l]);
    R.push([line[i][0] + dz / len * r, line[i][1] - dx / len * r]);
  }
  return [...L, ...R.reverse()];
}
// Points every `step` metres along a polyline.
function resample(line, step) {
  const out = [line[0]];
  let carry = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], L = Math.hypot(bx - ax, bz - az);
    let s = step - carry;
    while (s <= L) { out.push([ax + (bx - ax) * s / L, az + (bz - az) * s / L]); s += step; }
    carry = L - (s - step);
  }
  const last = line[line.length - 1];
  if (Math.hypot(out[out.length - 1][0] - last[0], out[out.length - 1][1] - last[1]) > step * 0.3) out.push(last);
  return out;
}
function chaikin(line, rounds) {
  for (let r = 0; r < rounds; r++) {
    const out = [line[0]];
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1];
      out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    out.push(line[line.length - 1]);
    line = out;
  }
  return line;
}



// ---------- the land ----------
const SEA = 0, TIDE = 1.2, CAP = [66, 84];                  // high water; how far the tide falls; the glacier's edge and where it is whole
// A squared-off outline: a round island leaves the corners of the map as sea and too little land for all there is to find.
const square = p => (cx, cz) => p.map(([x, z]) => { const a = Math.atan2(z - cz, x - cx), k = (Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3) ** (-1 / 3); return [cx + (x - cx) * k, cz + (z - cz) * k]; });
const MID = [-60, -150];                                    // the middle of the main island, and of the ice
const MAIN = square(blob(...MID, 725, 665, 0.17, 24, 240))(...MID);
const KEYS = {
  middle: blob(-50, 765, 165, 85, 0.14, 31, 90), windward: blob(330, 805, 130, 88, 0.14, 32, 80), turtle: blob(665, 655, 115, 125, 0.14, 33, 80),
  pelican: blob(-520, 765, 125, 78, 0.16, 34, 80), far: blob(865, -150, 72, 165, 0.14, 35, 80),
};
const ISLES = [MAIN, ...Object.values(KEYS)];
// Distances that change slowly are worked out on an 8 m grid and read back smoothly, which keeps the run quick.
const G8 = 8, N8 = SIZE / G8 + 1, coarse = f => { const g = new Float32Array(N8 * N8); for (let j = 0; j < N8; j++) for (let i = 0; i < N8; i++) g[j * N8 + i] = f(i * G8 - HALF, j * G8 - HALF); return g; };
const readG = (g, x, z) => {
  const fx = clamp((x + HALF) / G8, 0, N8 - 1.001), fz = clamp((z + HALF) / G8, 0, N8 - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * N8 + i;
  return (g[k] * (1 - ax) + g[k + 1] * ax) * (1 - az) + (g[k + N8] * (1 - ax) + g[k + N8 + 1] * ax) * az;
};
const blur = (g, times) => { for (let t = 0; t < times; t++) { const s = g.slice(); for (let j = 1; j < N8 - 1; j++) for (let i = 1; i < N8 - 1; i++) { const k = j * N8 + i; g[k] = (s[k] * 4 + 2 * (s[k - 1] + s[k + 1] + s[k - N8] + s[k + N8]) + s[k - N8 - 1] + s[k - N8 + 1] + s[k + N8 - 1] + s[k + N8 + 1]) / 16; } } return g; };
const within = p => (x, z) => (insidePoly(x, z, p) ? 1 : -1) * edgeDist(x, z, p);
const SHORE = coarse((x, z) => Math.max(...ISLES.map(p => within(p)(x, z))));       // metres in from the nearest shore, negative out at sea
const INLAND = blur(SHORE.slice(), 30);                      // the same with its creases smoothed out, for the shape of the mountain
// The dunes: ridges across the west wind, a long easy back to each and a steeper face away from it.
const DUNES = [
  { n: 'the Big Dunes', p: blob(-630, -90, 118, 330, 0.12, 41, 80) },
  { n: 'the North Dunes', p: blob(10, -700, 380, 82, 0.12, 42, 80) },
  { n: 'the Turtle Dunes', p: blob(675, 665, 70, 78, 0.12, 43, 48) },
  { n: 'the Pelican Dunes', p: blob(-520, 765, 80, 42, 0.12, 44, 48) },
].map(d => ({ ...d, inside: coarse(within(d.p)) }));
function dune(x, z) {
  let h = 0;
  for (const d of DUNES) {
    const m = readG(d.inside, x, z);
    if (m <= 0) continue;
    const u = (x * 0.94 + z * 0.34 + 46 * noise(x, z, 130, 51)) / 62, t = u - Math.floor(u), ridge = t < 0.66 ? sstep(t / 0.66) : 1 - sstep((t - 0.66) / 0.34);
    h = Math.max(h, (1 + ridge * (1.6 + 4.6 * fbm(x, z, 150, 52, 2))) * sstep(m / 26));
  }
  return h;
}
// Bars of sand between the islands, dry when the tide is out: [line, half width].
const BARS = [
  [chaikin([[-215, 762], [-300, 790], [-400, 768]], 3), 15], [chaikin([[-520, 690], [-545, 600], [-520, 480]], 3), 15],
  [chaikin([[795, -150], [715, -185], [610, -150]], 3), 15], [chaikin([[770, 640], [850, 590], [905, 500]], 3), 13],     // the last goes nowhere: a spit
].map(([line, w]) => ({ line, w, box: line.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x - 50), Math.min(b, z - 50), Math.max(c, x + 50), Math.max(d, z + 50)], [Infinity, Infinity, -Infinity, -Infinity]) }));
const inBox = (b, x, z) => x > b[0] && z > b[1] && x < b[2] && z < b[3];
// The Moraine: a tongue of bare, ice-scraped rock from the glacier's edge down to the east.
const MORAINE = { line: resample(chaikin([[190, -110], [300, -60], [400, 20], [500, 60], [570, 130]], 3), 8), half: 38 };
MORAINE.poly = ribbon(MORAINE.line, MORAINE.half, 61);
MORAINE.inside = coarse(within(MORAINE.poly));
const TOWN = [-40, 392];
// The lakes: each on a shelf of its own. [name, outline, the shelf's height, how far its edge eases]
const LAKES = [
  { n: 'Meltwater Lake', c: [330, -440], p: blob(330, -440, 82, 58, 0.16, 36, 56), at: 30, r: 125 },
  { n: 'Toe Lake', c: [-405, -160], p: blob(-405, -160, 48, 66, 0.16, 37, 48), at: 50, r: 95 },
  { n: 'the Blue Lagoon', c: [-330, 345], p: blob(-330, 345, 78, 52, 0.18, 38, 56), at: 3.4, r: 105 },
];
function land(x, z) {
  const e = readG(SHORE, x, z);
  if (e < 0) {                                               // the sea floor: flats the tide bares, then a drop into the deep
    let bed = -0.2 - 1.5 * sstep(-e / 62) - 7 * sstep((-e - 48) / 90);
    for (const b of BARS) if (inBox(b.box, x, z)) { const d = polyDist(x, z, b.line).d; bed = Math.max(bed, -0.42 + 0.12 * (2 * noise(x, z, 24, 55) - 1) - 6 * sstep((d - b.w) / 40)); }
    return SEA + bed;
  }
  const rise = sstep(e / 130), inland = readG(INLAND, x, z) + 110 * (fbm(x, z, 260, 7, 3) - 0.5) * sstep((e - 90) / 160);
  let h = 0.35 + 0.035 * Math.min(e, 40) + rise * (3.5 + 5.5 * fbm(x, z, 240, 1) + 2.5 * (fbm(x, z, 70, 2) - 0.5));
  const t = clamp((inland - 150) / 300);
  h += (70 * (0.45 * t + 0.55 * sstep(t)) + 30 * sstep((inland - 420) / 190)) + (12 * (fbm(x, z, 190, 3) - 0.5)) * sstep(t * 3) * (1 - 0.6 * sstep((inland - 400) / 60));
  for (const l of LAKES) { const k = 1 - sstep((Math.hypot(x - l.c[0], z - l.c[1]) - l.r * 0.75) / (l.r * 0.95)); h = h * (1 - k) + l.at * k; }
  h += dune(x, z);
  const m = readG(MORAINE.inside, x, z);
  if (m > 0) h += (0.8 + 1.4 * fbm(x, z, 26, 61)) * sstep(m / 14);
  const flat = 1 - sstep((Math.hypot(x - TOWN[0], z - TOWN[1]) - 62) / 60);      // the town sits on easy ground
  return h * (1 - flat) + 5 * flat;
}
const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) H[j * COLS + i] = land(i * CELL - HALF, j * CELL - HALF);
// Lifts (or lowers) the ground round (x, z) to height y: flat out to r, eased back over `out`.
function mound(x, z, y, r, out) {
  const n = Math.ceil((r + out) / CELL), ci = Math.round((x + HALF) / CELL), cj = Math.round((z + HALF) / CELL);
  for (let j = Math.max(0, cj - n); j <= Math.min(COLS - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(COLS - 1, ci + n); i++) {
    const k = j * COLS + i, t = 1 - sstep((Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z) - r) / out);
    if (t > 0 && readG(SHORE, i * CELL - HALF, j * CELL - HALF) > 2) H[k] += (y - H[k]) * t;
  }
}
// Sets the ground inside a closed outline (and lifts the banks just outside it to stand above the water).
function carve(poly, depth, bank, bankMin) {
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const [x, z] of poly) { lo = [Math.min(lo[0], x), Math.min(lo[1], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], z)]; }
  for (let j = Math.max(0, Math.floor((lo[1] - bank - 2 + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((hi[1] + bank + 2 + HALF) / CELL)); j++) {
    for (let i = Math.max(0, Math.floor((lo[0] - bank - 2 + HALF) / CELL)); i <= Math.min(COLS - 1, Math.ceil((hi[0] + bank + 2 + HALF) / CELL)); i++) {
      const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
      if (insidePoly(x, z, poly)) H[k] = Math.min(H[k], depth(x, z));
      else if (edgeDist(x, z, poly) < bank) H[k] = Math.max(H[k], bankMin);
    }
  }
}
const WATER = [];
function hAt0(x, z) { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return H[clamp(j, 0, COLS - 1) * COLS + clamp(i, 0, COLS - 1)]; }
for (const l of LAKES) {
  l.y = Math.min(...l.p.map(q => hAt0(...q))) - 0.5;
  carve(l.p, (x, z) => l.y - 0.5 - 4.5 * sstep(edgeDist(x, z, l.p) / 20), 3, l.y + 0.3);
  WATER.push({ n: l.n, y: l.y, poly: l.p });
}
// The sea: the whole square but the islands, each joined to what is already cut by a seam of no width at its nearest point.
const OCEAN = (() => {
  const E = HALF + 2;
  let sea = resample([[-E, -E], [E, -E], [E, E], [-E, E], [-E, -E]], 40).slice(0, -1);
  const left = [...ISLES];
  while (left.length) {
    let best = [Infinity];
    left.forEach((isle, n) => isle.forEach((p, k) => sea.forEach((q, m) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, n, k, m]; })));
    const [, n, k, m] = best, isle = left.splice(n, 1)[0], round = [...isle.slice(k), ...isle.slice(0, k + 1)].reverse();
    sea = [...sea.slice(0, m + 1), ...round, ...sea.slice(m)];
  }
  return sea;
})();
WATER.push({ n: 'the Palm Sea', y: SEA, poly: OCEAN, deep: true, tide: true });

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const wetAt = (x, z) => readG(SHORE, x, z) <= 0 ? 2 : LAKES.some(l => insidePoly(x, z, l.p)) ? 1 : 0;
// ---------- the bridges ----------
// Each from 16 m inside one shore to 16 m inside the other along the line between two places, its ends on a low rise.
const BRIDGES = [
  ['Flotsam Bridge', [-45, 440], [-50, 765], 'span'], ['Pelican Cut Bridge', [40, 775], [290, 800], 'boardwalk'],
  ['Turtle Pass Bridge', [400, 775], [640, 680], 'boardwalk'], ['East Channel Bridge', [650, 590], [520, 330], 'boardwalk'],
].map(([n, p, q, style]) => {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], sea = [];
  for (let s = 0; s <= len; s++) if (readG(SHORE, ...at(s / len)) <= 0) sea.push(s);
  const a = at((sea[0] - 16) / len), b = at((sea[sea.length - 1] + 16) / len);
  for (const e of [a, b]) mound(...e, style === 'span' ? 4.2 : 3, 9, 30);
  return { n, a, b, w: style === 'span' ? 6 : 4.6, style };
});
// ---------- paths ----------
// Routed on a 4 m grid. A step costs its length, more the steeper it is past the path's grade,
// much more through water, and a little more right beside a path already laid (so paths don't
// double up). Sixteen directions, so lines aren't all at 45 degrees, and turning costs too: a
// hairpin is dear, so a path up a steep slope makes a few long switchbacks rather than many short zigzags.
const RC = 4, RN = SIZE / RC + 1;
const used = new Uint8Array(RN * RN);            // 1 within a few metres of a laid path
const MOVES = [];
for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if ((di || dj) && (Math.abs(di) < 2 && Math.abs(dj) < 2 || Math.abs(di) + Math.abs(dj) === 3)) MOVES.push([di, dj, Math.hypot(di, dj) * RC, Math.atan2(di, dj)]);
const D = MOVES.length;
const TURN = MOVES.map(a => MOVES.map(b => { const t = Math.abs(((a[3] - b[3] + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t < 0.01 ? 0 : t < 0.5 ? 0.6 : t < 0.9 ? 2.5 : t < 1.7 ? 9 : t < 2.4 ? 22 : Infinity; }));
function route(from, to, { g, ford = false, water = false, box = 220 }) {
  const fi = Math.round((from[0] + HALF) / RC), fj = Math.round((from[1] + HALF) / RC), ti = Math.round((to[0] + HALF) / RC), tj = Math.round((to[1] + HALF) / RC);
  const i0 = Math.max(0, Math.min(fi, ti) - box / RC), i1 = Math.min(RN - 1, Math.max(fi, ti) + box / RC), j0 = Math.max(0, Math.min(fj, tj) - box / RC), j1 = Math.min(RN - 1, Math.max(fj, tj) + box / RC);
  const W = i1 - i0 + 1, Hh = j1 - j0 + 1, cells = W * Hh;
  const cost = new Float32Array(cells * D).fill(Infinity), prev = new Int32Array(cells * D).fill(-1), done = new Uint8Array(cells * D);
  const step = new Float32Array(cells * D).fill(NaN);          // the cost of the step into a cell in each direction, without turning
  const heap = [];
  const push = (c, n) => { heap.push([c, n]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const hx = (i, j) => Math.hypot(i - ti, j - tj) * RC;
  const start = ((fj - j0) * W + fi - i0);
  for (let d = 0; d < D; d++) { cost[start * D + d] = 0; push(hx(fi, fj), start * D + d); }
  let end = -1;
  while (heap.length) {
    const [, n] = pop();
    if (done[n]) continue;
    done[n] = 1;
    const c0 = Math.floor(n / D), d0 = n % D, i = c0 % W + i0, j = Math.floor(c0 / W) + j0;
    if (i === ti && j === tj) { end = n; break; }
    const x = i * RC - HALF, z = j * RC - HALF;
    for (let d = 0; d < D; d++) {
      const turn = TURN[d0][d];
      if (turn === Infinity) continue;
      const [di, dj, len] = MOVES[d], ni = i + di, nj = j + dj;
      if (ni < i0 || ni > i1 || nj < j0 || nj > j1 || Math.max(Math.abs(ni * RC - HALF), Math.abs(nj * RC - HALF)) > HALF - 8) continue;
      const m = ((nj - j0) * W + ni - i0) * D + d;
      if (done[m]) continue;
      let c = step[m];
      if (Number.isNaN(c)) {
        const nx = ni * RC - HALF, nz = nj * RC - HALF, grade = Math.abs(hAt(nx, nz) - hAt(x, z)) / len, r = grade / g;
        c = len * (1 + (r > 1 ? 1 + 25 * (r - 1) : 0.25 * r * r));
        const wet = wetAt((x + nx) / 2, (z + nz) / 2) || wetAt(nx, nz);
        if (wet && !water) c += len * (ford && wet === 1 ? 12 : 400);
        if (used[nj * RN + ni] && hx(ni, nj) > 30 && Math.hypot(nx - from[0], nz - from[1]) > 30) c += len * 1.5;
        step[m] = c;
      }
      const total = cost[n] + c + turn;
      if (total < cost[m]) { cost[m] = total; prev[m] = n; push(total + hx(ni, nj), m); }
    }
  }
  const out = [];
  for (let n = end; n >= 0; n = prev[n]) { const c = Math.floor(n / D); out.push([(c % W + i0) * RC - HALF, (Math.floor(c / W) + j0) * RC - HALF]); }
  if (out.length < 2) throw new Error(`no route from ${from} to ${to}`);
  out.reverse();
  out[0] = [...from]; out[out.length - 1] = [...to];
  return out;
}

// The search's line wanders on its 4 m grid. Straighten it: from each corner, go straight to the
// farthest later corner whose straight line stays under the grade and out of the water. On a steep
// slope that leaves long legs across it joined by hairpins: switchbacks.
function pull(line, { g, ford, water }) {
  const ok = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 4));
    let h0 = hAt(...a);
    for (let k = 1; k <= n; k++) {
      const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, h = hAt(x, z), wet = wetAt(x, z);
      if (Math.abs(h - h0) / (L / n) > g * 1.15 || (wet && !water && !(ford && wet === 1))) return false;
      h0 = h;
    }
    return true;
  };
  const out = [line[0]];
  for (let i = 0; i < line.length - 1;) {
    let best = i + 1;
    for (let k = i + 2; k < line.length && Math.hypot(line[k][0] - line[i][0], line[k][1] - line[i][1]) < 140; k++) if (ok(line[i], line[k])) best = k;
    out.push(line[best]);
    i = best;
  }
  return out;
}


// ---------- places the paths are laid between ----------
const LIFT_BOTTOM = [-75, 232], LIFT_TOP = [-75, 32];       // the Glacier Chair, up the south side to the edge of the ice
// Round the island a given way in from the shore, from (and back to) near a place on it: n points.
const shoreVia = (inland, from, to, n) => {
  const a0 = Math.atan2(from[1] - MID[1], from[0] - MID[0]), a1 = Math.atan2(to[1] - MID[1], to[0] - MID[0]) - (Math.atan2(to[1] - MID[1], to[0] - MID[0]) > a0 ? 2 * Math.PI : 0), out = [from];
  for (let k = 1; k < n; k++) {
    const a = a0 + (a1 - a0) * k / n;
    let r = 900;
    while (r > 100 && readG(SHORE, MID[0] + Math.cos(a) * r, MID[1] + Math.sin(a) * r) < inland(MID[0] + Math.cos(a) * r, MID[1] + Math.sin(a) * r)) r -= 4;
    out.push([+(MID[0] + Math.cos(a) * r).toFixed(1), +(MID[1] + Math.sin(a) * r).toFixed(1)]);
  }
  // A point the coast's wobble pushed out of line would put a spike in the road: leave it out.
  const all = [...out, to], turn = (a, b, c) => { const d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  for (let k = 1; k < all.length - 1;) turn(all[k - 1], all[k], all[k + 1]) > 0.85 ? all.splice(k, 1) : k++;
  return all;
};
const [B1, B2, B3, B4] = BRIDGES;
const span = b => ({ n: b.n, k: 'gravel', w: 1.9, via: [b.a, b.b], straight: true, bridge: true });
const PLATEAU = [MID[0], MID[1] + 5];
// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the steepest the search likes;
// via: places it goes through; loop: [x, z, rx, rz]; pace: a sprint's pace (m/s); wiggle: singletrack's sway; park: a bike park line.
// A dirt trail over sand rides as sand and one over the ice cap as snow (world.js, plows.js).
const PATHS_SPEC = [
  { n: 'Flotsam Street', k: 'road', w: 3.0, g: 0.06, via: [[-140, 392], [-40, 392], [60, 392]], straight: true },
  { n: 'Shore Road', k: 'gravel', w: 2.0, g: 0.08, via: shoreVia((x, z) => x < -160 && z > 250 ? 75 : z < -560 ? 235 : 150, [60, 392], [-140, 392], 16), pace: 9 },
  { n: 'Glacier Road', k: 'gravel', w: 2.0, g: 0.095, via: [[60, 392], [110, 300], [LIFT_BOTTOM[0] + 18, LIFT_BOTTOM[1] + 10], [170, 130], [LIFT_TOP[0] + 16, LIFT_TOP[1] - 8]], pace: 5 },
  // Keys Road, over the bridges, and back to Shore Road on the east side.
  { n: 'Keys Road', k: 'gravel', w: 1.9, g: 0.08, via: [[-40, 392], B1.a] }, span(B1),
  { n: 'Keys Road', k: 'gravel', w: 1.9, g: 0.08, via: [B1.b, B2.a] }, span(B2),
  { n: 'Keys Road', k: 'gravel', w: 1.9, g: 0.08, via: [B2.b, B3.a] }, span(B3),
  { n: 'Keys Road', k: 'gravel', w: 1.9, g: 0.08, via: [B3.b, B4.a] }, span(B4),
  { n: 'Keys Road', k: 'gravel', w: 1.9, g: 0.08, via: [B4.b, [430, 260]] },
  // Powder tracks on the ice cap: nobody grooms them, and the snow never goes.
  { n: 'Whiteout Loop', k: 'dirt', w: 1.3, g: 0.2, loop: [...PLATEAU, 165, 120] },
  { n: 'Ice Cap Trail', k: 'dirt', w: 1.2, g: 0.16, via: [[LIFT_TOP[0] + 16, LIFT_TOP[1] - 8], [PLATEAU[0], PLATEAU[1] + 120]], wiggle: 1 },
  { n: 'First Tracks', k: 'dirt', w: 1.2, g: 0.17, via: [[PLATEAU[0], PLATEAU[1] - 120], [-90, -380], [-60, -500], [0, -610], [40, -690]], wiggle: 2, pace: 8 },
  { n: 'Crevasse Line', k: 'dirt', w: 1.2, g: 0.17, via: [[PLATEAU[0] - 165, PLATEAU[1]], [-290, -120], [-347, -112]], wiggle: 2, pace: 7 },
  { n: 'Meltwater Trail', k: 'dirt', w: 1.1, g: 0.16, via: [[PLATEAU[0] + 117, PLATEAU[1] - 85], [150, -340], [225, -440]], wiggle: 2, pace: 7.5 },
  { n: 'Meltwater Loop', k: 'dirt', w: 1.0, g: 0.14, loop: [330, -440, 106, 82] },
  { n: 'Toe Lake Loop', k: 'dirt', w: 1.0, g: 0.14, loop: [-405, -160, 70, 90] },
  { n: 'Moraine Slabs', k: 'rock', w: 1.3, g: 0.2, via: [[PLATEAU[0] + 165, PLATEAU[1]], ...MORAINE.line.filter((_, k) => k % 14 === 3)], wiggle: 1.5, pace: 9 },
  // The dunes: sand all the way. Keep the tyres wide and soft.
  { n: 'Big Dune Line', k: 'dirt', w: 1.3, g: 0.16, via: [[-552, 232], [-630, 90], [-620, -80], [-640, -240], [-600, -400]], wiggle: 2 },
  { n: 'Barchan Loop', k: 'dirt', w: 1.2, g: 0.18, loop: [-625, -80, 70, 130] },
  { n: 'North Dune Traverse', k: 'dirt', w: 1.2, g: 0.16, via: [[-340, -700], [-150, -710], [40, -690], [230, -710], [380, -690]], wiggle: 2 },
  { n: 'Dune Cut', k: 'dirt', w: 1.1, g: 0.14, via: [[-405, -70], [-480, -85], [-560, -80]], wiggle: 1.5 },
  // The forest between the ice and the coast.
  { n: 'Palm Traverse', k: 'dirt', w: 1.0, g: 0.12, via: [[-405, -70], [-420, 90], [-300, 190], [-180, 230], [-75, 250]], wiggle: 2.5, pace: 7.5 },
  { n: 'Banyan Trail', k: 'dirt', w: 1.0, g: 0.13, via: [[170, 130], [300, 170], [400, 230], [430, 260]], wiggle: 2.5, pace: 8 },
  { n: 'Parrot Trail', k: 'dirt', w: 1.0, g: 0.13, via: [[330, -358], [430, -250], [450, -100], [400, 20]], wiggle: 2.5 },
  { n: 'Snowmelt', k: 'dirt', w: 1.0, g: 0.13, via: [[-405, -250], [-330, -380], [-210, -480], [-60, -500]], wiggle: 2.5, pace: 7.5 },
  { n: 'Tree Snake', k: 'dirt', w: 1.0, g: 0.13, via: [[-60, -500], [130, -540], [260, -522]], wiggle: 3 },
  { n: 'Lagoon Loop', k: 'dirt', w: 1.1, g: 0.12, loop: [-330, 345, 102, 76] },
  { n: 'Lagoon Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[-300, 190], [-330, 269]], wiggle: 2 },
  { n: 'Coconut Row', k: 'dirt', w: 1.1, g: 0.11, via: [[-228, 345], [-140, 392]], wiggle: 1 },
  { n: 'Strand Line', k: 'dirt', w: 1.2, g: 0.12, via: [[60, 392], [180, 428], [330, 420], [530, 352]], wiggle: 1.5 },
  { n: 'Middle Key Loop', k: 'dirt', w: 1.1, g: 0.13, loop: [-50, 770, 118, 48] },
  { n: 'Windward Loop', k: 'dirt', w: 1.1, g: 0.13, loop: [335, 812, 84, 48] },
  { n: 'Turtle Dunes', k: 'dirt', w: 1.2, g: 0.16, loop: [672, 665, 66, 76] },
  { n: 'Flotsam Line', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: [[205, 372], [205, 267]], straight: true },
  // The bike park under the Glacier Chair: lift-served lines down off the ice (tools/bikepark.mjs adds berms and jumps).
  { n: 'Snow Cone', k: 'dirt', w: 1.5, g: 0.17, groomed: true, via: zigzag([LIFT_TOP[0] + 22, LIFT_TOP[1] + 6], [LIFT_BOTTOM[0] + 20, LIFT_BOTTOM[1] - 8], 120, 6, 60), wiggle: 1, pace: 9, park: 'flow' },
  { n: 'Icicle', k: 'dirt', w: 1.5, g: 0.17, groomed: true, via: zigzag([LIFT_TOP[0] - 20, LIFT_TOP[1] + 6], [LIFT_BOTTOM[0] - 22, LIFT_BOTTOM[1] - 6], 120, 6, -60), wiggle: 1, pace: 9, park: 'jump' },
];
const PATHS = [];
const allPts = () => PATHS.flatMap(p => p.line);
function nearestLaid(x, z) { let best = [Infinity, null]; for (const p of PATHS) for (const q of p.line) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best[0]) best = [d, q]; } return best; }
function markUsed(line, r = 6) {
  for (const [x, z] of resample(line, 2)) for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
    const i = Math.round((x + HALF) / RC) + di, j = Math.round((z + HALF) / RC) + dj;
    if (i >= 0 && j >= 0 && i < RN && j < RN && Math.hypot(di, dj) * RC <= r) used[j * RN + i] = 1;
  }
}
for (const spec of PATHS_SPEC) {
  let line;
  if (spec.loop) {
    const [cx, cz, rx, rz] = spec.loop;
    line = [];
    for (let a = 0; a <= 64; a++) line.push([cx + Math.cos(a / 64 * Math.PI * 2) * rx, cz + Math.sin(a / 64 * Math.PI * 2) * rz]);
    line = resample(line, 3);
  } else {
    const via = spec.via.map(p => [...p]);
    for (const end of [0, via.length - 1]) {                  // join a path already laid, if one is near
      const [d, q] = nearestLaid(...via[end]);
      if (d < 30) via[end] = [...q];
    }
    if (spec.straight) line = resample(via, 3);
    else {
      line = [via[0]];
      for (let v = 0; v < via.length - 1; v++) line.push(...pull(route(via[v], via[v + 1], spec), spec).slice(1));
      line = resample(chaikin(line, 3), 3);
    }
    if (spec.wiggle) {                                          // singletrack sways about, less near its ends
      const total = lengthOf(line);
      let s = 0;
      line = line.map((p, i) => {
        if (i) s += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]);
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
        const off = spec.wiggle * (2 * noise(s, 0, 22, spec.n.length * 13) - 1) * sstep(Math.min(s, total - s) / 25);
        return [p[0] - dz / len * off, p[1] + dx / len * off];
      });
    }
  }
  PATHS.push({ ...spec, line });
  markUsed(line);
}



for (const p of PATHS.filter(p => p.park)) p.line = resample(chaikin(openHairpins(p.line, 6), 2), 3);
// Where a path runs through water: roads and the causeway are built up above it, the boardwalk
// stands on the marsh, and dirt trails stop at the bank so you wade the ford.
const pieces = [];
for (const p of PATHS) {
  const wetPts = p.line.map(([x, z]) => wetAt(x, z));
  if (p.bridge) { pieces.push(p); continue; }        // the deck carries it (world.js height)
  if (p.k === 'dirt' && wetPts.some(Boolean)) {
    let cur = [];
    p.line.forEach((q, i) => { if (wetPts[i]) { if (cur.length > 1) pieces.push({ ...p, line: cur }); cur = []; } else cur.push(q); });
    if (cur.length > 1) pieces.push({ ...p, line: cur });
  } else {
    pieces.push(p);
    if (wetPts.some(Boolean)) {
      p.line.forEach(([x, z], i) => {
        if (!wetPts[i] && !wetPts[i - 1] && !wetPts[i + 1]) return;
        const top = WATER.filter(w => insidePoly(x, z, w.poly)).reduce((m, w) => Math.max(m, w.y), -Infinity);
        const lift = (Number.isFinite(top) ? top : hAt(x, z)) + (p.k === 'road' && p.w < 1.5 ? 0.35 : 0.5);
        // A broad bank: the game lays paths on ground smoothed over about 10 m, so a narrow one would sink.
        for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {
          const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
          if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 20) continue;
          const k = gj * COLS + gi, want = d <= 13 ? lift : lift - (d - 13) * 0.5;
          H[k] = Math.max(H[k], want);
        }
      });
    }
  }
}
// Slickrock trails find a way through the ledges: the ground under them is eased into ramps (the
// height along the trail averaged over 20 m).
for (const p of PATHS.filter(p => p.k === 'rock')) {
  const pts = resample(p.line, 2), raw = pts.map(q => hAt(...q));
  const eased = raw.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 5); k <= Math.min(raw.length - 1, i + 5); k++) { s += raw[k]; n++; } return s / n; });
  pts.forEach(([x, z], i) => {
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
      if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 6) continue;
      const k = gj * COLS + gi, t = sstep((6 - d) / 3);
      H[k] = H[k] + (eased[i] - H[k]) * t;
    }
  });
}// ---------- built features ----------
const JUMPS = [], ROCKS = [], BERMS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const pathOf = name => PATHS.find(p => p.n === name);
// The Flotsam Line, by the town, ridden south, down toward the beach: two little tables and a roller.
JUMPS.push([205, 294, 0, 12, 0.85, 'table'], [205, 329, 0, 10, 0.8, 'table'], [205, 354, 0, 5, 0.35, 'roll']);
// The bike park's berms and jumps (tools/bikepark.mjs), from dice of their own.
{
  const roll = dice(2929);
  for (const p of PATHS.filter(p => p.park)) {
    const { berms, jumps, pads } = bikePark(p.line, p.park, { hAt, wetAt, rand: roll });
    BERMS.push(...berms); JUMPS.push(...jumps.filter(j => [LIFT_TOP, LIFT_BOTTOM].every(e => Math.hypot(j[0] - e[0], j[1] - e[1]) > 34)));   // the stations' level pads ease out over 30 m
    for (const line of pads) pieces.push({ k: 'dirt', w: 1.7, n: '', groomed: true, line });
  }
}
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });
const nearPath = (x, z, r) => PATHS.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
for (let n = 0; n < 420; n++) {                        // erratics: boulders the ice dropped, down the moraine and round its foot
  const q = MORAINE.line[Math.floor(rand() * MORAINE.line.length)], x = q[0] + (rand() - 0.5) * 130, z = q[1] + (rand() - 0.5) * 130, r = 0.5 + rand() ** 2 * 1.3;
  if (wetAt(x, z) === 0 && !nearPath(x, z, r + 3)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.4 + rand() * 0.9).toFixed(2)]);
}

// ---------- open land ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const OPEN = [
  { t: 'meadow', n: 'Flotsam', p: blob(...TOWN, 135, 80, 0.2, 40) },
  { t: 'meadow', n: 'Coconut Paddock', p: blob(-440, 250, 95, 60, 0.2, 50) },
  { t: 'meadow', n: 'Windmill Pasture', p: blob(330, 330, 110, 60, 0.2, 51) },
  { t: 'meadow', n: 'North Pasture', p: blob(-330, -560, 110, 60, 0.2, 52) },
  { t: 'meadow', n: 'Trade Wind Paddock', p: blob(470, -540, 95, 60, 0.2, 53) },
  { t: 'meadow', n: 'Parrot Meadow', p: blob(520, -230, 70, 85, 0.2, 54) },
  { t: 'sparse', n: 'Middle Key', p: blob(-50, 765, 150, 75, 0.1, 55) },
  { t: 'sparse', n: 'Windward Key', p: blob(330, 805, 118, 78, 0.1, 56) },
  { t: 'slickrock', n: 'the Moraine', p: MORAINE.poly },
  ...DUNES.map(d => ({ t: 'sand', n: d.n, p: d.p })),
  ...ISLES.map((p, k) => ({ t: 'sand', n: ['the Long Beach', 'Middle Key', 'Windward Key', 'Turtle Key', 'Pelican Key', 'Far Key'][k], p: ribbon([...p, p[0]], k ? 20 : 26, 0) })),
];
// Coconut palms along the shores and in town (tree kind 2), in twos and threes a hammock's length apart.
const TREES = [];
{
  const clearOf = (x, z, r) => wetAt(x, z) === 0 && !nearPath(x, z, r) && !BRIDGES.some(b => [b.a, b.b].some(e => Math.hypot(e[0] - x, e[1] - z) < 14)) && !DUNES.some(d => readG(d.inside, x, z) > 6);
  const plant = (x, z, big = 0.9) => { if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(big + rand() * 0.5).toFixed(2), 2]); };
  ISLES.forEach((p, k) => {
    const [cx, cz] = k ? p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]) : MID;
    for (let n = 0; n < (k ? 70 : 380); n++) {
      const q = p[Math.floor(rand() * p.length)], d = Math.hypot(q[0] - cx, q[1] - cz), inward = 22 + rand() * (k ? 40 : 60), x = q[0] - (q[0] - cx) / d * inward, z = q[1] - (q[1] - cz) / d * inward;
      plant(x, z);
      if (n % 3 === 0) for (let m = 0; m < 2; m++) { const a = rand() * Math.PI * 2, r = 3.8 + rand() * 1.2; plant(x + Math.cos(a) * r, z + Math.sin(a) * r); }
    }
  });
  for (let k = 0; k < 16; k++) { const x = TOWN[0] - 150 + k * 20, z = TOWN[1] + (k % 2 ? 12 : -12) + (rand() - 0.5) * 3; if (Math.abs(x - TOWN[0]) > 55) plant(x, z, 1); }
}

// ---------- the game's places ----------
const [TX, TZ] = TOWN;
const PLACES = {
  town: TOWN, townFlat: 60, snug: 0.8,
  buildings: [
    { x: TX - 30, z: TZ - 16, w: 14, d: 10, h: 5, color: 0xf08a5d, roof: 'gable', porch: 1 },    // the co-op
    { x: TX + 2, z: TZ - 15, w: 10, d: 9, h: 4.5, color: 0xf7d154, roof: 'gable', porch: 1 },     // the café
    { x: TX - 30, z: TZ + 17, w: 15, d: 10, h: 5, color: 0x2aa198, roof: 'gable' },              // the bike shop
    { x: TX + 28, z: TZ + 18, w: 10, d: 9, h: 4.5, color: 0xe8dcc0, roof: 'gable' },             // your garage
    { x: TX + 30, z: TZ - 17, w: 12, d: 9, h: 4.5, color: 0x5fa8d3, roof: 'gable', porch: 1 },   // the ice house
    { x: TX + 52, z: TZ + 16, w: 9, d: 8, h: 4.5, color: 0xf4a6a0, roof: 'gable', porch: 1 },    // houses
    { x: TX - 55, z: TZ - 15, w: 8, d: 7, h: 4, color: 0xa5d6a7, roof: 'gable', porch: 1 },
  ],
  coop: { name: 'Flotsam Bike Co-op', x: TX - 30, z: TZ - 8, door: [TX - 30, TZ - 11], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'Five PSI Cycles', framebuilder: 'Wide Stay Frameworks', store: 'Flotsam Mercantile', post: 'Flotsam Post Office', bar: 'The Low Pressure Lounge',
  sheds: [
    ['Glacier Hut', LIFT_TOP[0] + 45, LIFT_TOP[1] + 4, false, ['tyres', 'hubs', 'frame'], true, false],
    ['Big Dune Shack', -510, 110, false, ['tyres', 'pedals', 'cargo'], false, true],
    ['Middle Key Bait & Bikes', -95, 740, false, ['saddle', 'tyres', 'bars'], true, false],
    ['Meltwater Hut', 215, -350, true, ['hubs', 'brakes', 'drivetrain'], true, false],
    ['Turtle Key Kiosk', 640, 740, true, ['frame', 'tyres', 'bars']],
  ],
  lifts: [{ name: 'Glacier Chair', from: LIFT_BOTTOM, to: LIFT_TOP, top: 'the Ice Cap' }],
  gliders: [
    { name: 'Icefall Launch', x: MID[0] - 30, z: MID[1] - 170 },
    { name: 'Ice Cap East Launch', x: MID[0] + 200, z: MID[1] + 40 },
  ],
  helipad: { name: 'Ice Cap Helipad', x: PLATEAU[0] + 20, z: PLATEAU[1] + 96 },
  bridges: BRIDGES.map(({ n, a, b, w, style }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w, style })),
  // Canoes, one on each key and by the bridge: the way off when the tide is in (boats.js launches). Near these places.
  canoes: [['Flotsam Beach', 40, 480], ['Middle Key', -170, 720], ['Windward Key', 330, 885], ['Turtle Key', 745, 705], ['Pelican Key', -440, 720], ['Far Key', 800, -120], ['West Beach', -500, 470], ['East Beach', 610, -90]].map(([n, x, z]) => ({ n, x, z })),
  spawn: { x: TX - 18, z: TZ - 1, heading: Math.PI / 2 },    // outside the co-op, facing east along Flotsam Street
  sprints: PATHS.filter(p => p.pace && !p.loop).map(p => [p.n, p.pace]),
  hides: [[TX - 34, TZ - 22.5, 'behind the co-op'], [TX + 30, TZ - 23, 'behind the ice house']],
};
// ---------- sights ----------
// Things to come across, each found once (world.SIGHTS, sightMesh.js draws them). `on` sights stand over a trail; the others
// stand `out` metres to one side and world.js moves each to the nearest clear spot.
{
  const spot = (name, f) => { const line = pathOf(name).line, i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { p: line[i], hd: headingAt(line, i) }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
  const cave = spot('Crevasse Line', 0.35);
  PLACES.sights = [
    { k: 'tunnel', n: 'The Blue Room', x: +cave.p[0].toFixed(1), z: +cave.p[1].toFixed(1), a: +cave.hd.toFixed(3), w: 6, len: 26, on: 1, ice: 1, say: 'A cave melted clean through the glacier\'s edge, blue as a swimming pool inside. The trail goes in one end and out the other. It drips down your neck.' },
    off('cairn', 'Top of the Ice', 'Whiteout Loop', 0.62, -1, 6, 'The top of the Ice Cap. Palm trees down there, snow up here, and the whole ring of keys laid out in between. Somebody has stuck a paper cocktail umbrella in the cairn.'),
    off('bench', 'Snowline Bench', 'Glacier Road', 0.93, 1, 5, 'A bench at the edge of the ice. Left half in snow, right half in ferns. Pick a side.'),
    off('tub', 'Glacier Hut Hot Tub', 'Ice Cap Trail', 0.5, 1, 9, 'A cedar tub sunk in the snow, kept hot by whoever was here last. The steam freezes on your eyebrows.'),
    off('table', 'Meltwater Table', 'Meltwater Loop', 0.3, 1, 7, 'A picnic table by the lake. The water left the glacier this morning and it is exactly that cold.'),
    off('signpost', 'Five Corners', 'Shore Road', 0.5, 1, 6, 'A fingerpost with one arm reading BEACH, one reading GLACIER, and a third, hand painted, reading LET SOME AIR OUT.'),
    off('wreck', 'The Wreck of the Tubby Ann', 'Big Dune Line', 0.3, -1, 26, 'A rum runner, a long way up the dunes. She came ashore at a spring tide in 1927 and the sand has been carrying her inland ever since.'),
    off('arch', 'Moraine Arch', 'Moraine Slabs', 0.45, 0, 0, 'A slab as big as a bus that the glacier leant against another and forgot. The trail goes under it.', { w: 6, on: 1 }),
    off('beachbar', 'The Bead Seat', 'Strand Line', 0.55, 1, 16, 'A thatched bar on the sand with bar stools made of fat bike rims. The pump by the door has a gauge that only goes up to eight.'),
    off('lighthouse', 'Turtle Key Light', 'Turtle Dunes', 0.02, -1, 14, 'A white light at the end of the bridges. The keeper used to row the mail over when the tide was in and walk it over when the tide was out.'),
    off('anchor', 'The Flotsam Anchor', 'Flotsam Street', 0.88, 1, 9, 'An anchor the size of a van, found on the flats one very low tide. Nobody has found the ship.'),
    off('table', 'Middle Key Picnic', 'Middle Key Loop', 0.7, 1, 7, 'A table under the palms with the bridge on one side and the sandbar on the other. Look at the water before you order another.'),
    off('scarecrow', 'The Snowman of Windward Key', 'Windward Loop', 0.25, 1, 7, 'Driftwood arms, a coconut head and a wool hat. The islanders call it a snowman. He has never been cold in his life.'),
    off('hives', 'Mango Blossom Honey', 'Banyan Trail', 0.5, 1, 7, 'Hives in a mango grove. In winter they wear little quilted jackets.'),
    put('bench', 'Pelican Bench', -520, 735, 0, 'One bench on Pelican Key, facing the way you came. If the bar is under, you have about six hours to enjoy it. There is a canoe.', { low: 1 }),
    put('cross', 'Far Key Mast', 865, -160, 1.57, 'A ship\'s mast stood up on the highest dune of Far Key, notched with the names of everyone who misjudged the tide. There is room for yours.', { low: 1 }),
  ];
}

// ---------- biomes ----------
// Looks only (src/biomes.js). Jungle green all year, taller on the wet east side; low wind-bent scrub behind the dunes; cold firs in
// a belt under the ice, where the palms give up; the ice cap itself over everything.
const BIOMES = [
  { n: 'Island jungle', x: -60, z: -150, rx: 1300, rz: 1300, edge: 0.2, summer: [0x2f7a3a, 0x3a8a3f, 0x4a9446], evergreen: true, grass: 0x6faa4c, floor: 0x5a4a30, bush: 0x3a7a35, gravel: 0xd8c49a, rock: 0x9aa3a8, dirt: 0x8a6a45 },
  { n: 'Wet side', x: 420, z: -120, rx: 330, rz: 520, edge: 0.35, summer: [0x1f6a30, 0x2a7a35, 0x35863a], evergreen: true, tall: 1.25, wide: 1.2, grass: 0x4f9a40, floor: 0x43381f, bush: 0x2a6f30, gravel: 0xcdb98e, rock: 0x8d969b, dirt: 0x6f5234 },
  { n: 'Dune scrub', x: -610, z: -90, rx: 260, rz: 480, edge: 0.3, summer: [0x7a8a4a, 0x8a944f, 0x6f8044], evergreen: true, tall: 0.7, wide: 1.3, grass: 0xb5ad68, floor: 0x9a8455, bush: 0x7a8248, gravel: 0xe0cd9f, rock: 0x9aa3a8, dirt: 0xb59a68 },
  { n: 'Snowline firs', x: -60, z: -150, rx: 1300, rz: 1300, edge: 0.2, lo: 44, needles: [0x2f4f42, 0x3a5a48], summer: [0x4a7a4a, 0x54824c], evergreen: true, tall: 0.9, wide: 0.9, grass: 0x8fa878, floor: 0x5a5238, bush: 0x55704a, gravel: 0xb8b4a8, rock: 0x9aa3a8, dirt: 0x75634a },
  { n: 'The Keys', x: 200, z: 780, rx: 900, rz: 250, edge: 0.15, summer: [0x4a9446, 0x5aa04c], evergreen: true, tall: 0.8, wide: 1.1, grass: 0x9ab85a, floor: 0xa08a58, bush: 0x5a8a40, gravel: 0xeadcb4, rock: 0xcfc6ae, dirt: 0xc2a874 },
];

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const out = {
  name: 'Fat Tire Island', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1, tide: TIDE, cap: CAP.map(v => +(v - shift).toFixed(1)),
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly), ...(w.deep && { deep: true }), ...(w.tide && { tide: 1 }) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Fat Tire Island: made up.',
};
writeFileSync(new URL('../src/fattire.js', import.meta.url), '// Generated by tools/build_fattire.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`Glacier Chair: ${hAt(...LIFT_BOTTOM).toFixed(1)} m to ${hAt(...LIFT_TOP).toFixed(1)} m. Lakes at ${LAKES.map(l => l.y.toFixed(1)).join(', ')} m. Bridges ${BRIDGES.map(b => `${b.n} ${Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]).toFixed(0)} m`).join(', ')}`);
{
  let snow = 0, dry = 0, flats = 0, sand = 0;
  for (let j = 0; j < COLS; j += 4) for (let i = 0; i < COLS; i += 4) { const x = i * CELL - HALF, z = j * CELL - HALF, h = H[j * COLS + i], w = wetAt(x, z); if (!w) { dry++; if (h > CAP[0]) snow++; if (DUNES.some(d => readG(d.inside, x, z) > 0) || readG(SHORE, x, z) < 22) sand++; } else if (w === 2 && h > SEA - TIDE - 0.2) flats++; }
  console.log(`${(dry * 64 / 1e6).toFixed(2)} km² of land, ${(snow / dry * 100).toFixed(0)}% under the ice cap, ${(sand / dry * 100).toFixed(0)}% sand; ${(flats * 64 / 1e4).toFixed(0)} ha more at low tide`);
}
console.log(`wrote src/fattire.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${JUMPS.length} jumps, ${BERMS.length} berms, ${ROCKS.length} rocks, ${TREES.length} planted trees, ${PLACES.sights.length} sights. Ground ${(H.reduce((a, b) => Math.max(a, b), 0)).toFixed(0)} m over the sea at the top.`);
if (process.env.DEBUG) writeFileSync(process.env.DEBUG, JSON.stringify({ H: Array.from(H, v => Math.round(v * 10) / 10), COLS, paths: pieces.map(p => ({ k: p.k, n: p.n, p: p.line })), water: WATER.map(w => w.poly), open: OPEN.map(o => ({ t: o.t, p: o.p })), trees: TREES }));
