// Builds src/driftless.js: Driftless, a made-up 2 km square of Wisconsin coulee country.
// Run from the game folder:  node tools/build_driftless.mjs  (about 20 s)
// Same kind of data as tools/build_bridges.mjs writes, and the same machinery (copied from it: noise, shapes, the path
// router, the bike park). Everything comes from fixed seeds, so a rerun gives the same world.
//
// The idea (Finn, 2026-12-21, picking two of six pitched islands): the unglaciated hills of south-west Wisconsin. Flat-topped
// ridges farmed in big fields, cut by steep coulees, each with a trout creek on its floor; limestone bluffs under the ridges'
// lips; gravel town roads up every coulee and over every ridge, and dairy cows everywhere. Chill gravel riding.
//   The Bluestem River: across the map in bends, with the old railway beside it (the Bluestem Rail Trail, held to 1.5%), which
//     goes through Tunnel Hill in a 30 m cut and Tunnel No. 3. Every road crossing water goes over an iron truss bridge.
//   Norskedal: the town on the river, with the bike co-op in the old creamery, the cheese co-op, a Lutheran church, the feed mill
//     and Bessie, a fibreglass Holstein. The Mill Pond above it.
//   Coulees: Timber Coulee (and Bad Axe Hollow off it), Norway and Spring Coulees, Dutch Hollow, Esofea Coulee, Coon Prairie
//     Hollow and Fireside Hollow, each with singletrack along its creek or down its side.
//   Snowflake Hill: a chairlift up the river's south side to the ski jump, and two bike park lines down.
//   Castle Rock, a sandstone butte in ledges on the river's floor; effigy mounds; the Oxbow Slough; Beaver Pond.
//   Hamlets (Ridgeville, Esofea, Timber Coulee, Coon Prairie, Hegg), 16 dairy farms with barns (some round) and silos, and
//     tobacco sheds by the trails. Dominoes on four porches; three more disc golf courses.
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';

const SIZE = 2000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 220;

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
let seed = 1848;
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

// Rivers meander: the plan line, with a slow sway either side added.
const meander = (line, amp, sd) => {
  const pts = resample(line, 6);
  let s = 0;
  return pts.map((p, i) => {
    if (i) s += 6;
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    const off = amp * (2 * fbm(s, 0, 90, sd, 2) - 1) * sstep(Math.min(s, (pts.length - 1 - i) * 6) / 40);
    return [p[0] - dz / len * off, p[1] + dx / len * off];
  });
};
const POOL = 110;
function pools(line, bed, total, from = 0) {
  const out = [], pts = resample(line, 4);
  let s = 0, start = 0, k = 0;
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if ((s - from >= (k + 1) * POOL && s > from) || i === pts.length - 1) {
      if (s > from) out.push({ seg: pts.slice(start, i + 1), level: bed(s) + 0.7, s0: Math.max(from, s - POOL), s1: s });
      start = i; k++;
    }
  }
  return out;
}


// Ridges run east-west, so the distance across one is near enough how far z is from the crest's z at this x.
const zLine = line => { const xs = line.map(p => p[0]), zs = line.map(p => p[1]); return x => { let k = 0; while (k < xs.length - 2 && xs[k + 1] < x) k++; const u = clamp((x - xs[k]) / (xs[k + 1] - xs[k])); return zs[k] + (zs[k + 1] - zs[k]) * u; }; };
// polyDist, quick: only the segments within R of the point are looked at; farther than R reads as Infinity.
function nearLine(line, R) {
  const B = 64, n = Math.ceil(SIZE / B) + 1, buckets = Array.from({ length: n * n }, () => []), cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    for (let bj = Math.max(0, Math.floor((Math.min(az, bz) - R + HALF) / B)); bj <= Math.min(n - 1, Math.floor((Math.max(az, bz) + R + HALF) / B)); bj++)
      for (let bi = Math.max(0, Math.floor((Math.min(ax, bx) - R + HALF) / B)); bi <= Math.min(n - 1, Math.floor((Math.max(ax, bx) + R + HALF) / B)); bi++) buckets[bj * n + bi].push(i);
  }
  return (x, z) => {
    const bi = clamp(Math.floor((x + HALF) / B), 0, n - 1), bj = clamp(Math.floor((z + HALF) / B), 0, n - 1);
    let best = { d: Infinity, s: 0 };
    for (const i of buckets[bj * n + bi]) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      const u = clamp(((x - ax) * dx + (z - az) * dz) / (L * L)), d = Math.hypot(x - ax - dx * u, z - az - dz * u);
      if (d < best.d) best = { d, s: cum[i] + u * L };
    }
    return best.d <= R ? best : { d: Infinity, s: 0 };
  };
}
// ---------- the land ----------
// Coulee country: a rolling upland (the ridgetops, farmed) cut by steep-sided valleys (the coulees), each with a flat floor
// and a creek down it. Every valley's side is the same shape: easy at the foot, steeper up, a band of bare limestone (the
// bluff) just under the top in places, then a rounded shoulder onto the ridge. The ridges between coulees are where two
// valleys' sides meet. VALLEYS: [name, line from head to mouth, floor half width, side width, floor height at head,
// floor height at mouth or null (the floor of the valley it runs into)]. Lines are drawn head first.
const RIDGE = 84;
function upland(x, z) {
  return RIDGE + 12 * (fbm(x, z, 520, 1) - 0.5) + 5 * (fbm(x, z, 140, 2) - 0.5) + 0.006 * Math.max(0, -z - 200);
}
const RIVER_LINE = [[-1070, 150], [-860, 215], [-660, 250], [-470, 215], [-340, 225], [-270, 285], [-170, 345], [-60, 335], [40, 280], [190, 215], [380, 215], [560, 275], [760, 220], [930, 185], [1070, 210]];
const VALLEYS = [
  { n: 'Bluestem River', line: RIVER_LINE, half: 95, side: 215, top: 26, end: 10, creek: 6.5 },
  { n: 'Timber Coulee', into: 'Bluestem River', line: [[-570, -900], [-540, -700], [-470, -480], [-420, -280], [-390, -80], [-370, 120]], half: 34, side: 175, top: 58, creek: 2.4 },
  { n: 'Bad Axe Hollow', into: 'Timber Coulee', line: [[-960, -560], [-820, -470], [-650, -390], [-500, -330], [-430, -260]], half: 20, side: 150, top: 62, creek: 2 },
  { n: 'Norway Coulee', into: 'Bluestem River', line: [[400, -910], [360, -700], [270, -470], [180, -260], [110, -60], [70, 160]], half: 42, side: 185, top: 56, creek: 2.6 },
  { n: 'Spring Coulee', into: 'Norway Coulee', line: [[900, -720], [760, -520], [600, -380], [420, -300], [230, -250]], half: 24, side: 160, top: 62, creek: 2.2 },
  { n: 'Dutch Hollow', into: 'Bluestem River', line: [[-140, 930], [-190, 720], [-160, 520], [-110, 380], [-60, 300]], half: 26, side: 165, top: 52, creek: 2.2 },
  { n: 'Esofea Coulee', into: 'Bluestem River', line: [[770, 940], [690, 740], [640, 540], [600, 380], [560, 290]], half: 28, side: 160, top: 50, creek: 2.2 },
  { n: 'Coon Prairie Hollow', into: 'Bluestem River', line: [[-800, 930], [-740, 720], [-700, 520], [-650, 300]], half: 18, side: 140, top: 56, creek: 2 },
  { n: 'Fireside Hollow', into: 'Bluestem River', line: [[980, -260], [900, -90], [860, 60], [830, 190]], half: 16, side: 130, top: 58 },
];
for (const v of VALLEYS) {
  v.line = meander(v.line, v === VALLEYS[0] ? 22 : 9, 70 + v.n.length);
  v.len = lengthOf(v.line);
}
// A side valley's line runs on to the middle of the one it joins, so its creek meets the other.
const pointOn = (line, s) => { for (let i = 0, a = 0; i < line.length - 1; i++) { const L = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); if (a + L >= s) { const u = (s - a) / L; return [line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u]; } a += L; } return line[line.length - 1]; };
for (const v of VALLEYS) {
  const w = VALLEYS.find(w => w.n === v.into);
  if (w) v.line = [...v.line, pointOn(w.line, polyDist(...v.line[v.line.length - 1], w.line).s)];
}
for (const v of VALLEYS) {
  v.len = lengthOf(v.line);
  v.near = nearLine(v.line, v.half * 1.3 + v.side * 1.2 + 60);
}
// Each valley's floor falls from its head to where it meets the one it runs into (`into`).
for (const v of VALLEYS) {
  const [mx, mz] = v.line[v.line.length - 1], w = VALLEYS.find(w => w.n === v.into);
  if (w) v.end = Math.min(v.top - 4, w.top + (w.end - w.top) * Math.pow(clamp(polyDist(mx, mz, w.line).s / w.len), 0.8));
}
const floorOf = (v, s) => v.top + (v.end - v.top) * Math.pow(clamp(s / v.len), 0.8);
// Where the bluffs are: patches along the valley sides, none where a road is meant to climb (CLIMBS, [x, z, r]).
const CLIMBS = [[-150, -10, 120], [420, 40, 110], [-700, 380, 110], [700, -80, 110], [-560, 20, 100]];
const bluffAt = (x, z) => 0.3 * sstep((noise(x, z, 170, 7) - 0.42) / 0.2) * CLIMBS.reduce((m, [cx, cz, r]) => m * sstep((Math.hypot(x - cx, z - cz) - r * 0.6) / (r * 0.4)), 1);
// The side of a valley, 0 at the floor's edge to 1 at the ridge: S-shaped, with the bluff a step near the top.
const sideOf = (u, C) => u <= 0 ? 0 : u >= 1 ? 1 : (1 - C) * (0.55 * sstep(u / 0.78) + 0.45 * sstep((u - 0.55) / 0.45)) + C * sstep((u - 0.7) / 0.05);
// Tunnel Hill: a spur of the north ridge that the river swings round, and the old line goes through (the tunnel, below).
const SPUR = [[-200, 20], [-180, 225]];
function land(x, z) {
  const top = upland(x, z);
  const C = bluffAt(x, z);
  let deep = 0;                                     // how far below the upland the deepest valley here takes the ground
  // The valleys' edges wander in and out (spurs and hollows): they are looked up at a point pushed about by noise.
  const wx = x + 70 * (fbm(x, z, 210, 41, 2) - 0.5) + 26 * (noise(x, z, 70, 43) - 0.5), wz = z + 70 * (fbm(x, z, 210, 42, 2) - 0.5) + 26 * (noise(x, z, 70, 44) - 0.5);
  for (const v of VALLEYS) {
    const c = v.near(wx, wz);
    if (!Number.isFinite(c.d)) continue;
    // Floors and sides swell and narrow along a valley.
    const half = v.half * (0.7 + 0.6 * noise(x, z, 150, 31)), side = v.side * (0.8 + 0.4 * noise(x, z, 190, 32));
    const f = floorOf(v, c.s), u = (c.d - half) / side, k = sideOf(u, C);
    const d = Math.max(0, (top - f) * (1 - k) - 1.2 * (1 - sstep(c.d / half)) * (1 - k));
    if (d <= 0) continue;
    // Where two valleys' sides meet, the ridge between them is rounded off (a smooth max of the two depths).
    const K = Math.min(14, 0.45 * Math.max(d, deep)), q = Math.max(K - Math.abs(d - deep), 0) / (K || 1);
    deep = Math.max(d, deep) + q * q * K / 4;
  }
  let h = top - deep;
  // Tunnel Hill: a ridge from the upland down onto the river's floor, 70 m wide, falling to 28 m over the floor at its nose.
  const sp = polyDist(x, z, SPUR);
  if (sp.d < 90) {
    const t = clamp(sp.s / sp.length), crest = top + (46 - top) * Math.pow(t, 1.3), nose = sp.s >= sp.length - 0.01 ? Math.hypot(x - SPUR[1][0], z - SPUR[1][1]) : sp.d;
    h = smax(h, crest - 0.55 * nose ** 1.15, 8);
  }
  return h;
}

// ---------- water ----------
// The Bluestem River winds down the big valley; a trout creek runs down every coulee from a spring a little below its head,
// to the river. Each falls along its line, never rising. The Mill Pond is Norway Creek held back by the old mill's dam at the
// top of town; Oxbow Slough is a bend the river left behind; the beavers have dammed Timber Creek high in its coulee.
function bedOf(line, end) {
  const pts = resample(line, 4), out = [];
  const top = land(...pts[0]) - 1.2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, land(...p) - 1.4, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const RIVER = VALLEYS[0].line;
const riverBed = bedOf(RIVER, 4);
const CREEKS = [];             // [valley, line, bed, from (metres down from the head where it rises), half width]
CREEKS.push([VALLEYS[0], RIVER, riverBed, 0, VALLEYS[0].creek]);
for (const v of VALLEYS.slice(1).filter(v => v.creek)) {
  const parent = CREEKS.find(c => c[0].n === v.into), [mx, mz] = v.line[v.line.length - 1];
  const end = parent[2](polyDist(mx, mz, parent[1]).s) + 0.15;
  CREEKS.push([v, v.line, bedOf(v.line, end), 140, v.creek]);
}
const NEARC = new Map(CREEKS.map(([, line, , , half]) => [line, nearLine(line, half > 5 ? 60 : 22)]));
const pondAt = (n, c, rx, rz, amp, sd) => ({ n, c, poly: blob(...c, rx, rz, amp, sd, 48) });
const MILL = pondAt('Mill Pond', [118, -12], 44, 70, 0.16, 81);
const BEAVER = pondAt('Beaver Pond', [-488, -470], 30, 46, 0.25, 82);
// Oxbow Slough: a crescent of still water on the river's floor, south of the river.
const OXBOW = (() => { const arc = []; for (let a = 0.15; a <= Math.PI - 0.15; a += 0.12) arc.push([-735 + Math.cos(a) * 62, 300 + Math.sin(a) * 40]); return ribbon(resample(arc, 6), 9); })();

const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  let h = land(x, z);
  // Each creek runs in a channel of its own a little below its floor, with low banks.
  for (const [, line, bed, from, half] of CREEKS) {
    const c = NEARC.get(line)(x, z), w = half * 3.2;
    if (c.d < w && c.s > from - 30) h = Math.min(h, bed(c.s) + 0.9 + 2.2 * sstep((c.d - half) / (w - half)) + (half > 5 ? 0 : 0));
  }
  H[j * COLS + i] = Math.max(0.5, h);
}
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
const PONDS = [MILL, BEAVER];
for (const [v, line, bed, from, half] of CREEKS) {
  for (const p of pools(line, bed, lengthOf(line), from)) {
    const mid = p.seg[Math.floor(p.seg.length / 2)];
    if (PONDS.some(pd => insidePoly(...mid, pd.poly))) continue;
    const poly = ribbon(p.seg, half);
    WATER.push({ n: v === VALLEYS[0] ? 'Bluestem River' : v.n.replace(/ (Coulee|Hollow)$/, ' Creek'), y: +p.level.toFixed(2), poly, stream: true });
    carve(poly, () => p.level - (half > 5 ? 1.4 : 0.8), 1.2, p.level + 0.25);
  }
}
for (const pd of PONDS) {
  // A pond lies on its creek's floor: its level is the lowest of the ground round its shore, less a little.
  pd.level = Math.min(...pd.poly.map(q => { const i = Math.round((q[0] + HALF) / CELL), j = Math.round((q[1] + HALF) / CELL); return H[j * COLS + i]; })) - 0.3;
  carve(pd.poly, (x, z) => pd.level - 0.5 - 2.4 * sstep(edgeDist(x, z, pd.poly) / 18), 3, pd.level + 0.35);
  WATER.push({ n: pd.n, y: +pd.level.toFixed(2), poly: pd.poly, deep: true });
}
{
  const level = riverBed(polyDist(-735, 300, RIVER).s) + 0.6;
  carve(OXBOW, (x, z) => level - 0.4 - 1.6 * sstep(edgeDist(x, z, OXBOW) / 6), 2, level + 0.3);
  WATER.push({ n: 'Oxbow Slough', y: +level.toFixed(2), poly: OXBOW, deep: true });
}

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const WET = new Uint8Array(COLS * COLS);
function markWet() {
  WET.fill(0);
  WATER.forEach(w => {
    const zs = w.poly.map(p => p[1]);
    for (let j = Math.max(0, Math.floor((Math.min(...zs) + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((Math.max(...zs) + HALF) / CELL)); j++) {
      const z = j * CELL - HALF, xs = [];
      for (let i = 0, m = w.poly.length; i < m; i++) {
        const [x1, z1] = w.poly[i], [x2, z2] = w.poly[(i + 1) % m];
        if ((z1 <= z) !== (z2 <= z)) xs.push(x1 + (z - z1) / (z2 - z1) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] + HALF) / CELL)); i <= Math.min(COLS - 1, Math.floor((xs[q + 1] + HALF) / CELL)); i++) WET[j * COLS + i] = w.deep ? 2 : 1;
    }
  });
}
markWet();
const wetAt = (x, z) => WET[Math.round(clamp((z + HALF) / CELL, 0, COLS - 1)) * COLS + Math.round(clamp((x + HALF) / CELL, 0, COLS - 1))];

// ---------- level ground for the town and hamlets ----------
const PLOTS = [];
function plot(x, z, r) {
  const y = hAt(x, z);
  PLOTS.push([x, z, r]);
  for (let j = Math.floor((z - r - 20 + HALF) / CELL); j <= Math.ceil((z + r + 20 + HALF) / CELL); j++) for (let i = Math.floor((x - r - 20 + HALF) / CELL); i <= Math.ceil((x + r + 20 + HALF) / CELL); i++) {
    if (i < 0 || j < 0 || i >= COLS || j >= COLS || WET[j * COLS + i]) continue;
    const k = j * COLS + i, t = sstep((r + 20 - Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z)) / 20);
    H[k] += (y - H[k]) * t;
  }
}

// ---------- the town and hamlets' ground ----------
const TOWN = [200, 165];          // east of where Norway Creek comes down to the river
// [name, x, z, radius]: the houses are put round the middle by placeNear, below.
const HAMLETS = [['Ridgeville', -95, -640, 40], ['Esofea', 625, 520, 38], ['Timber Coulee', -400, -150, 34], ['Coon Prairie', -540, 640, 38], ['Hegg', 170, 690, 34]];
// Dairy farms: a farmhouse, a barn, a milk house and a silo or two, on the ridgetops and the coulees' floors.
const FARMS = [[-820, -700], [-300, -880], [190, -620], [560, -860], [860, -470], [800, 40], [300, -250], [-830, 470], [-280, 560], [420, 820], [900, 640], [-720, 30], [-560, -30], [260, -330], [-180, 440], [690, 330]];
plot(...TOWN, 80);
for (const [, x, z, r] of HAMLETS) plot(x, z, r + 6);
for (const [x, z] of FARMS) plot(x, z, 26);
// Castle Rock: a sandstone butte standing on the river's floor, in ledges, with a way up round it.
const CASTLE = [-470, 345], CASTLE_POLY = blob(...CASTLE, 52, 44, 0.22, 83, 48);
{
  const base = hAt(...CASTLE);
  for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF;
    if (Math.abs(x - CASTLE[0]) > 80 || Math.abs(z - CASTLE[1]) > 80 || WET[j * COLS + i]) continue;
    const inside = insidePoly(x, z, CASTLE_POLY), e = edgeDist(x, z, CASTLE_POLY), k = j * COLS + i;
    if (!inside) { if (e < 14) H[k] = Math.max(H[k], base + 2.4 * (1 - e / 14)); continue; }
    const v = Math.min(1, e / 34) * 22 + 3 * (fbm(x, z, 30, 84) - 0.5), step = Math.floor(v / 3.2);
    H[k] = Math.max(H[k], base + 2.4 + (step + sstep((v / 3.2 - step - 0.7) / 0.3)) * 3.2);
  }
}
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



// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the

// Where on a valley's side: `f` of the way along it from its head, on its right (side 1, looking down it) or left (-1),
// `frac` of the way up from its floor to the ridge.
function onSide(name, f, side, frac) {
  const v = VALLEYS.find(v => v.n === name), [px, pz] = pointOn(v.line, f * v.len), [qx, qz] = pointOn(v.line, Math.min(v.len, f * v.len + 6));
  const L = Math.hypot(qx - px, qz - pz) || 1, nx = (qz - pz) / L * side, nz = -(qx - px) / L * side, floor = hAt(px, pz);
  for (let d = 0; d < 450; d += 3) {
    const x = px + nx * d, z = pz + nz * d;
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 12) return [Math.max(-HALF + 12, Math.min(HALF - 12, x)), Math.max(-HALF + 12, Math.min(HALF - 12, z))];
    if (hAt(x, z) >= floor + frac * (upland(x, z) - floor) && !wetAt(x, z)) return [Math.round(x), Math.round(z)];
  }
  return [Math.round(px + nx * 450), Math.round(pz + nz * 450)];
}
const along = (name, f, side, frac, n) => [...Array(n).keys()].map(k => onSide(name, f[0] + (f[1] - f[0]) * k / (n - 1), side, frac));
// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the grade it tries to stay under;
// via: the places it must pass. wiggle: metres of sway either side for singletrack. pace: sprint par speed in m/s.
// Paved county roads (lettered, as Wisconsin's are) down the valleys and along the main ridge; gravel town roads up the coulees
// and over the ridgetops between the farms; the old railway, now a gravel trail, along the river and through Tunnel Hill.
const RAIL = [[-988, 128], [-780, 172], [-560, 160], [-380, 176], [-260, 185], [-110, 186], [-24, 182]];
const PATHS_SPEC = [
  { n: 'Main Street', k: 'road', w: 3.2, g: 0.06, via: [[-24, 185], [150, 185], [290, 185]], straight: true },
  { n: 'Mill Street', k: 'road', w: 3.0, g: 0.06, via: [[150, 185], [138, 95]], straight: true },
  { n: 'Bluestem Rail Trail', k: 'gravel', w: 2.2, g: 0.02, via: RAIL, rail: true, pace: 9.5 },
  { n: 'County Road P', k: 'road', w: 3.0, g: 0.06, via: [[-24, 185], [-120, 262], [-215, 300], [-330, 270], [-480, 250], [-660, 220], [-860, 196]] },
  { n: 'County Road P', k: 'road', w: 3.0, g: 0.06, via: [[290, 185], [400, 168], [600, 190], [780, 160], [988, 150]] },
  { n: 'County Road NN', k: 'road', w: 3.0, g: 0.065, via: [[138, 95], [150, -60], [80, -200], [190, -330], [290, -520], [370, -720], [400, -988]], pace: 7 },
  { n: 'Ridge Road', k: 'road', w: 3.0, g: 0.065, via: [[-120, 262], [-90, 80], [-130, -140], [-120, -420], [-95, -640], [-120, -820], [-110, -988]], pace: 7 },
  { n: 'Spring Coulee Road', k: 'gravel', w: 2.2, g: 0.085, via: [[190, -330], [400, -330], [600, -400], [760, -540], [900, -730], [988, -820]], pace: 8 },
  { n: 'Timber Coulee Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-400, 255], [-380, 60], [-400, -150], [-430, -300], [-480, -490], [-545, -700], [-560, -900], [-570, -988]], pace: 8 },
  { n: 'Bad Axe Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-430, -300], [-560, -350], [-700, -410], [-850, -480], [-988, -560]] },
  { n: 'Dutch Hollow Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-140, 285], [-95, 400], [-150, 540], [-185, 720], [-150, 900], [-150, 988]], pace: 8 },
  { n: 'Esofea Road', k: 'gravel', w: 2.2, g: 0.085, via: [[600, 190], [600, 360], [630, 520], [680, 730], [760, 920], [790, 988]], pace: 8 },
  { n: 'Coon Prairie Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-660, 220], [-650, 330], [-690, 520], [-740, 720], [-800, 920], [-810, 988]] },
  { n: 'Hegg Ridge Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-740, 720], [-540, 640], [-330, 600], [-185, 720], [20, 640], [170, 690], [400, 700], [680, 730]], pace: 9 },
  { n: 'Ridgeville Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-988, -820], [-780, -760], [-560, -900], [-330, -860], [-95, -640], [130, -760], [370, -720]], pace: 9 },
  { n: 'High Prairie Road', k: 'gravel', w: 2.2, g: 0.085, via: [[400, -940], [600, -900], [800, -930], [988, -930]] },
  { n: 'Fireside Road', k: 'gravel', w: 2.2, g: 0.085, via: [[988, -560], [920, -330], [880, -100], [840, 60], [780, 160]], pace: 8 },
  { n: 'West Ridge Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-570, 192], [-570, 40], [-720, -140], [-988, -260]] },
  { n: 'Mound Road', k: 'gravel', w: 2.2, g: 0.085, via: [[290, 185], [380, 40], [570, -110]] },
  // Singletrack.
  { n: 'Bluff Trail', k: 'dirt', w: 1.0, g: 0.15, via: along('Bluestem River', [0.04, 0.33], -1, 0.93, 8), wiggle: 2, pace: 7.5, gardens: true },
  { n: 'Goat Prairie Trail', k: 'dirt', w: 1.0, g: 0.13, via: along('Bluestem River', [0.6, 0.95], -1, 0.45, 7), wiggle: 2.5, pace: 8, rollers: true },
  { n: 'Timber Creek Trail', k: 'dirt', w: 1.0, g: 0.13, via: along('Timber Coulee', [0.12, 0.9], 1, 0.08, 7), wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Hemlock Ravine', k: 'dirt', w: 1.0, g: 0.15, via: along('Bad Axe Hollow', [0.1, 0.9], -1, 0.35, 6), wiggle: 2.5, ford: true, pace: 7.5, gardens: true },
  { n: 'Sugar Bush Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[-130, -300], [-230, -330], ...along('Timber Coulee', [0.55, 0.85], -1, 0.3, 3)], wiggle: 2.5, pace: 8, jumps: true },
  { n: 'Norway Ridge Descent', k: 'dirt', w: 1.1, g: 0.17, via: [[-120, -420], [-20, -380], ...along('Norway Coulee', [0.58, 0.75], 1, 0.2, 3)], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Spring Creek Trail', k: 'dirt', w: 1.0, g: 0.13, via: along('Spring Coulee', [0.1, 0.85], 1, 0.1, 6), wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Effigy Mound Trail', k: 'dirt', w: 1.0, g: 0.14, loop: [650, -120, 80, 50] },
  { n: 'Dutch Hollow Trail', k: 'dirt', w: 1.0, g: 0.15, via: along('Dutch Hollow', [0.1, 0.85], -1, 0.45, 6), wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Esofea Ridge Trail', k: 'dirt', w: 1.1, g: 0.17, via: [[470, 690], [480, 560], ...along('Esofea Coulee', [0.72, 0.9], 1, 0.35, 2), [520, 300]], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Coon Prairie Trail', k: 'dirt', w: 1.0, g: 0.14, via: [[-990, 520], [-860, 470], ...along('Coon Prairie Hollow', [0.35, 0.7], 1, 0.5, 3), [-540, 640]], wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Fireside Descent', k: 'dirt', w: 1.0, g: 0.17, via: [[920, -330], ...along('Fireside Hollow', [0.25, 0.85], 1, 0.5, 4)], wiggle: 2, pace: 8.5, gardens: true },
  { n: 'Castle Rock', k: 'rock', w: 1.4, g: 0.2, loop: [CASTLE[0], CASTLE[1], 64, 56] },
  { n: 'Oxbow Trail', k: 'dirt', w: 1.0, g: 0.1, via: [[-860, 205], [-800, 290], [-735, 360], [-660, 330], [-640, 250]], wiggle: 2, ford: true },
  { n: 'Ridgeville Loop', k: 'dirt', w: 1.0, g: 0.12, loop: [-95, -760, 120, 70] },
];
// Snowflake Hill: a chairlift up the river's south side from the floor to the ridge, after Westby's ski hill and jump,
// and two lift-served lines down it, laid last so every trail before them keeps its line.
const LIFT_BOTTOM = onSide('Bluestem River', 0.66, 1, 0.1), LIFT_TOP = [405, -95];   // the ridge's top, between the river and Spring Coulee
PATHS_SPEC.push(
  { n: 'Ski Jump', k: 'dirt', w: 1.5, g: 0.16, groomed: true, via: zigzag([LIFT_TOP[0] - 20, LIFT_TOP[1] - 8], [LIFT_BOTTOM[0] - 24, LIFT_BOTTOM[1] - 6], 90, 6, 50), wiggle: 1, pace: 9, park: 'jump' },
  { n: 'Uff Da', k: 'dirt', w: 1.5, g: 0.15, groomed: true, via: zigzag([LIFT_TOP[0] + 20, LIFT_TOP[1] - 6], [LIFT_BOTTOM[0] + 26, LIFT_BOTTOM[1] - 6], 80, 7, -50), wiggle: 1, pace: 8.5, park: 'flow' },
);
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
    for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, k = 1 + 0.3 * (noise(Math.cos(t) * 40, Math.sin(t) * 40, 30, spec.n.length) - 0.5); line.push([cx + Math.cos(t) * rx * k, cz + Math.sin(t) * rz * k]); }   // a loop wanders in and out
    line = resample(line, 3);
  } else if (spec.rail) {
    line = resample(chaikin(spec.via, 3), 3);       // the old railway: long easy curves, whatever the ground (it is graded below)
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

// The old railway is graded: its bed eased to a steady fall along it (a long running mean of the ground, no steeper than
// 1.5%), cut down through rises and built up on a bank over dips, the sides sloping back into the land. Through Tunnel Hill
// the cut is 30 m deep, and the tunnel (a sight, sightMesh.js) is built over its deepest part.
const TUNNEL = (() => {
  const rail = PATHS.find(p => p.rail), pts = rail.line, raw = pts.map(q => hAt(...q)), n = pts.length;
  const ground = raw.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - 40); k <= Math.min(n - 1, i + 40); k++) { s += Math.min(raw[k], raw[i] + 6); c++; } return s / c; });
  // Through the hill the bed is a straight line between the ground either side of it.
  const tall = raw.map((h, i) => h - ground[i] > 7);
  let a = tall.indexOf(true), b = tall.lastIndexOf(true);
  const bed = ground.slice();
  if (a >= 0) { a = Math.max(0, a - 12); b = Math.min(n - 1, b + 12); for (let i = a; i <= b; i++) bed[i] = ground[a] + (ground[b] - ground[a]) * (i - a) / (b - a); }
  for (let i = 1; i < n; i++) bed[i] = Math.min(bed[i - 1] + 0.045, Math.max(bed[i - 1] - 0.045, bed[i]));
  const deep = [];
  pts.forEach(([x, z], i) => {
    const y = bed[i] + 0.15;
    deep.push(raw[i] - y);
    for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {
      const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
      if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 20 || WET[gj * COLS + gi]) continue;
      const k = gj * COLS + gi;
      if (d <= 3.6) { H[k] = y; continue; }
      // Cut walls stand steep (rock), banks slope at one in two.
      if (H[k] > y) H[k] = Math.min(H[k], y + (d - 3.6) * (raw[i] - y > 6 ? 4 : 1.2));
      else H[k] = Math.max(H[k], y - (d - 3.6) * 0.5);
    }
  });
  // The tunnel: wherever the cut is more than 20 m deep.
  let t0 = deep.findIndex(d => d > 20), t1 = deep.length - 1 - [...deep].reverse().findIndex(d => d > 20);
  if (t0 < 0) return null;
  const m = Math.round((t0 + t1) / 2), len = Math.hypot(pts[t1][0] - pts[t0][0], pts[t1][1] - pts[t0][1]) + 6;
  return { x: pts[m][0], z: pts[m][1], a: Math.atan2(pts[t1][0] - pts[t0][0], pts[t1][1] - pts[t0][1]), len, y: bed[m] + 0.15, deep: Math.max(...deep) };
})();
// ---------- iron bridges ----------
// Where a road, a gravel road or the rail trail crosses the river or a creek it goes straight over on a little iron truss
// bridge (style 'truss', drawn by main.js), the kind every town road in coulee country has,
// from dry ground at least 4 m back from the water on one side to the same on the other. The game rides
// the deck (a straight slope from end to end) instead of the ground, so the river runs on underneath.
// The ground at each end is built up to stand 1.6 m above the water.
const STREAMS = WATER.filter(w => w.stream);
const streamAt = (x, z) => STREAMS.find(w => insidePoly(x, z, w.poly));
const BRIDGES = [];
const bridgeName = (p, w) => `${p.n.replace(/ (Road|Street|Trail)$/, '')} Bridge`;
// The ground under the deck itself is left alone (a short bridge's two ramps would otherwise meet under it and bury the creek).
function raiseTo([x, z], y, [A, B]) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L;
  for (let dj = -11; dj <= 11; dj++) for (let di = -11; di <= 11; di++) {
    const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, r = Math.hypot(di, dj) * CELL;
    if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || r > 22 || WET[gj * COLS + gi]) continue;
    const px = gi * CELL - HALF - A[0], pz = gj * CELL - HALF - A[1], u = px * ux + pz * uz;
    if (u > 3 && u < L - 3 && Math.abs(px * uz - pz * ux) < 7) continue;
    const k = gj * COLS + gi, t = r <= 5 ? 1 : 1 - sstep((r - 5) / 17);
    if (y > H[k]) H[k] += (y - H[k]) * t;
  }
}
for (const p of PATHS) if (p.k === 'road' || p.k === 'gravel') {
  const L = p.line, out = [];
  for (let i = 0; i < L.length; i++) {
    if (!(wetAt(...L[i]) && streamAt(...L[i]))) { out.push(L[i]); continue; }
    let a = i, b = i;
    while (b < L.length - 1 && wetAt(...L[b + 1])) b++;
    let s = a, e = b;
    while (s > 0 && Math.hypot(L[s][0] - L[a][0], L[s][1] - L[a][1]) < 6) s--;
    while (e < L.length - 1 && Math.hypot(L[e][0] - L[b][0], L[e][1] - L[b][1]) < 6) e++;
    const A = L[s], B = L[e], w = streamAt(...L[i]);
    const level = Math.max(...L.slice(a, b + 1).map(q => streamAt(...q)?.y ?? -Infinity));
    // Only a real crossing: water on both flanks of the deck's middle, and a span the deck can take.
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / len, uz = (B[1] - A[1]) / len, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], side = p.w + 2.3;
    if (len > 40 || !wetAt(m[0] + uz * side, m[1] - ux * side) && !wetAt(m[0] - uz * side, m[1] + ux * side)) { out.push(L[i]); continue; }
    // Not where a bridge is already (a road that hairpins across a creek crosses it twice, the second time on a culvert), and
    // not where the creek lies in a slot so deep that a deck 3 m over the water is no higher than the banks.
    const deck = (Math.max(hAt(...A), level + 3) + Math.max(hAt(...B), level + 3)) / 2;
    if (deck - hAt(...m) < 0.8 || BRIDGES.some(o => Math.hypot(m[0] - (o.a[0] + o.b[0]) / 2, m[1] - (o.a[1] + o.b[1]) / 2) < len / 2 + Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) / 2 + 12)) { out.push(L[i]); continue; }
    for (const end of [A, B]) raiseTo(end, level + 3, [A, B]);
    out.splice(out.length - (i - s));                // back to the start of the bridge, then straight over
    out.push(...resample([A, B], 3));
    BRIDGES.push({ n: bridgeName(p, w), a: A, b: B, w: +(2 * p.w + 0.8).toFixed(1), path: p.n, style: 'truss' });
    i = e;
  }
  p.line = out;
}
const onBridge = (x, z) => BRIDGES.some(({ a, b, w }) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = ((x - a[0]) * dx + (z - a[1]) * dz) / L, v = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L; return u > -1 && u < L + 1 && v < w / 2 + 3; });

// Where any other path runs through water: roads are built up above it (a causeway), and dirt trails
// stop at the bank so you wade the ford.
const pieces = [];
for (const p of PATHS) {
  const wetPts = p.line.map(([x, z]) => wetAt(x, z));
  if (p.k === 'dirt' && wetPts.some(Boolean)) {
    let cur = [];
    p.line.forEach((q, i) => { if (wetPts[i]) { if (cur.length > 1) pieces.push({ ...p, line: cur }); cur = []; } else cur.push(q); });
    if (cur.length > 1) pieces.push({ ...p, line: cur });
  } else {
    pieces.push(p);
    if (wetPts.some(Boolean)) {
      p.line.forEach(([x, z], i) => {
        if (!wetPts[i] && !wetPts[i - 1] && !wetPts[i + 1]) return;
        if (onBridge(x, z)) return;
        const top = WATER.filter(w => insidePoly(x, z, w.poly)).reduce((m, w) => Math.max(m, w.y), -Infinity);
        const lift = (Number.isFinite(top) ? top : hAt(x, z)) + 0.5;
        for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {
          const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
          if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 20) continue;
          if (onBridge(gi * CELL - HALF, gj * CELL - HALF)) continue;   // a bridge's deck stays over its water
          const k = gj * COLS + gi, want = d <= 13 ? lift : lift - (d - 13) * 0.5;
          H[k] = Math.max(H[k], want);
        }
      });
    }
  }
}

// Castle Rock's trail finds a way round the ledges: the ground under them is eased into ramps (the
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
}

const JUMPS = [], ROCKS = [];
const distAlong = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// How much the path turns over the `span` metres either side of point i, in radians.
const bend = (line, i, span) => { const n = Math.ceil(span / 3); let t = 0; for (let k = Math.max(2, i - n); k < Math.min(line.length - 2, i + n); k++) t += Math.abs(((headingAt(line, k + 1) - headingAt(line, k) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t; };
for (const p of PATHS.filter(p => p.jumps)) {        // tables on the straight, gently downhill bits
  const s = distAlong(p.line);
  let next = 60;
  for (let i = 4; i < p.line.length - 15; i++) {
    if (s[i] < next || bend(p.line, i, 14) > 0.3) continue;
    const a = p.line[i - 3], b = p.line[i + 3], grade = (hAt(...b) - hAt(...a)) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (grade > 0.02 || grade < -0.16 || wetAt(...p.line[i])) continue;
    JUMPS.push([...p.line[i], headingAt(p.line, i), 16, 0.9 + rand() * 0.4, 'table']);
    next = s[i] + 70 + rand() * 50;
  }
}
// Pump rollers: sets of five, 9 m apart, on the straight and level stretches of a rolling trail.
for (const p of PATHS.filter(p => p.rollers)) {
  const s = distAlong(p.line);
  let next = 80;
  for (let i = 4; i < p.line.length - 20; i++) {
    if (s[i] < next || bend(p.line, i + 6, 24) > 0.35) continue;
    const a = p.line[i], b = p.line[i + 12];
    if (Math.abs(hAt(...b) - hAt(...a)) / 36 > 0.06 || p.line.slice(i, i + 13).some(q => wetAt(...q))) continue;
    for (let r = 0; r < 5; r++) JUMPS.push([...p.line[i + r * 3], headingAt(p.line, i + r * 3), 5, 0.5, 'roll']);
    next = s[i] + 100 + rand() * 60;
  }
}
for (const p of PATHS.filter(p => p.gardens)) {      // rock gardens: a slalom of low rocks, then a row to hop
  const s = distAlong(p.line);
  let next = 200;
  for (let i = 4; i < p.line.length - 4; i++) {
    if (s[i] < next) continue;
    for (let r = 0; r < 6; r++) {
      const k = Math.min(p.line.length - 1, i + r * 2), hd = headingAt(p.line, k), side = (r % 2 ? 1 : -1) * p.w * 0.75;
      if (r === 5) for (const off of [-0.9, 0, 0.9]) ROCKS.push([p.line[k][0] + Math.cos(hd) * off, p.line[k][1] - Math.sin(hd) * off, 0.22, 0.16]);
      else ROCKS.push([p.line[k][0] + Math.cos(hd) * side, p.line[k][1] - Math.sin(hd) * side, 0.3 + rand() * 0.15, 0.3 + rand() * 0.2]);
    }
    next = s[i] + 140 + rand() * 80;
  }
}
// The bike park's berms and jumps (tools/bikepark.mjs), from dice of their own.
const BERMS = [];
{
  const roll = dice(1873);
  for (const p of PATHS.filter(p => p.park)) {
    const { berms, jumps, pads } = bikePark(p.line, p.park, { hAt, wetAt, rand: roll });
    BERMS.push(...berms); JUMPS.push(...jumps);
    for (const line of pads) pieces.push({ k: 'dirt', w: 1.7, n: '', groomed: true, line });
  }
}
// Each jump sits on a patch of bare dirt as wide as it is (an unnamed path, so it shows and rides as dirt).
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });

const nearPath = (x, z, r) => pieces.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
const pathGap = (x, z) => { let m = Infinity; for (const p of pieces) for (const q of p.line) { const d = Math.hypot(q[0] - x, q[1] - z) - p.w; if (d < m) m = d; } return m; };   // to the nearest path's edge
// Limestone fallen from the bluffs, lying in the woods under them; sandstone blocks round Castle Rock's foot.
for (let n = 0; n < 5000; n++) {
  const x = -980 + rand() * 1960, z = -980 + rand() * 1960, r = 0.5 + rand() ** 2 * 2.0;
  if (bluffAt(x, z) < 0.12 || wetAt(x, z) || nearPath(x, z, r + 3)) continue;
  // Only on a valley side, not on the ridge or the floor: where the ground is steep.
  const g = Math.hypot(hAt(x + 3, z) - hAt(x - 3, z), hAt(x, z + 3) - hAt(x, z - 3)) / 6;
  if (g < 0.28) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.4).toFixed(2)]);
}
for (let n = 0; n < 140; n++) {
  const a = rand() * Math.PI * 2, r = 48 + rand() * 30, x = CASTLE[0] + Math.cos(a) * r, z = CASTLE[1] + Math.sin(a) * r * 0.85;
  if (!wetAt(x, z) && !nearPath(x, z, 3) && !insidePoly(x, z, CASTLE_POLY)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +(0.6 + rand() * 1.1).toFixed(2), +(0.6 + rand() * 1.2).toFixed(2)]);
}

// ---------- Norskedal, the hamlets, the farms and the sheds ----------
const WHITE = 0xf2efe6, CREAM = 0xe8dcc0, BARN = 0xa3352a, BROWN = 0x6e4a3a, SHED = 0x7b6a55, LOG = 0x8a6a45, STAVE = 0x5a3a28;
const HOUSE = [WHITE, CREAM, 0xb5533c, 0x6f8fa8, 0xd9c27a, 0x5f7f5a, 0x8fb0a0];
const [TX, TZ] = TOWN;
// Main Street runs east-west at z 185 with the river just south of it, so the town is two rows north of it, east of Mill
// Street (which goes up to the Mill Pond beside Norway Creek), and a few houses west of Mill Street.
const TOWN_BUILDINGS = [
  { x: 172, z: 172, w: 16, d: 12, h: 5, color: 0x8a4a2f, porch: 1 },                       // the bike co-op, in the old creamery's brick
  { x: 195, z: 173, w: 12, d: 10, h: 4.5, color: CREAM, roof: 'gable', porch: 1 },          // the café
  { x: 218, z: 173, w: 14, d: 10, h: 5, color: 0x4f6f8f, roof: 'gable', porch: 1 },         // the bike shop
  { x: 240, z: 173, w: 10, d: 9, h: 4.5, color: CREAM, roof: 'gable' },                     // your garage
  { x: 174, z: 148, w: 18, d: 12, h: 5.5, color: 0xf0e6c8, porch: 1 },                      // the cheese co-op
  { x: 200, z: 146, w: 9, d: 14, h: 6.5, color: WHITE, roof: 'gable' },                     // Our Savior's Lutheran
  { x: 200, z: 156.5, w: 3, d: 3, h: 17, color: WHITE },                                    // its steeple
  { x: 222, z: 148, w: 12, d: 10, h: 5, color: 0xb5533c, roof: 'gable', porch: 1 },         // the Sons of Norway hall
  { x: 244, z: 149, w: 10, d: 9, h: 4.5, color: 0xd9c27a, roof: 'gable', porch: 1 },
  { x: 122, z: 160, w: 10, d: 9, h: 4.5, color: 0x6f8fa8, roof: 'gable', porch: 1 },
  { x: 268, z: 170, w: 12, d: 12, h: 8, color: 0x9a9a92, roof: 'gable' },                   // the feed mill
  { x: 281, z: 158, w: 5, d: 5, h: 15, color: 0xc9c9c0, round: 'silo' },                    // its grain bin
  { x: 266, z: 146, w: 10, d: 9, h: 4.5, color: 0x8fb0a0, roof: 'gable', porch: 1 },
  { x: 122, z: 136, w: 9, d: 8, h: 4.5, color: 0xd9c27a, roof: 'gable', porch: 1 },
  { x: 172, z: 74, w: 10, d: 12, h: 7, color: BARN, roof: 'gable' },                       // the old mill, at the foot of the Mill Pond
];
const COOP = { name: 'Spindle Creek Bike Co-op', x: 172, z: 182, door: [172, 178], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true };
const SHEDS = [
  ['Ridgeville Implement', -110, -620, false, ['frame', 'drivetrain', 'tyres'], false, true],
  ['Timber Coulee Fly Shop', -380, -170, false, ['saddle', 'bars', 'grips', 'cargo'], true, false],
  ['Esofea Feed Mill', 640, 540, false, ['hubs', 'brakes', 'drivetrain'], false, true],
  ['Coon Prairie Cheese Factory', -560, 620, false, ['saddle', 'pedals', 'tyres', 'grips'], true, false],
  ['Bad Axe Bait & Bike', -760, -430, true, ['tyres', 'brakes', 'frame']],
  ['Spring Coulee Sugar Shack', 640, -420, true, ['hubs', 'grips', 'cargo'], true, false],
  ['Hegg Ridge Harness Shop', 190, 670, false, ['frame', 'saddle', 'cargo'], false, true],
  ['Fireside Supper Club', 880, -80, false, ['bars', 'pedals', 'grips', 'tyres'], true, false],
  ['Castle Rock Hideout', -540, 330, true, ['frame', 'drivetrain', 'saddle']],
  ['Hemlock Camp', -520, -650, true, ['drivetrain', 'brakes', 'hubs']],
];
function besideAt(x, z) {
  let best = [Infinity, null, 0];
  for (const p of pieces) if (p.k !== 'road') p.line.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best[0]) best = [d, p, i]; });
  const [, p, i] = best, j = Math.min(i, p.line.length - 2), dx = p.line[j + 1][0] - p.line[j][0], dz = p.line[j + 1][1] - p.line[j][1], len = Math.hypot(dx, dz) || 1;
  for (const s of [1, -1]) {
    const sx = p.line[i][0] - s * dz / len * 9, sz = p.line[i][1] + s * dx / len * 9;
    if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([ox, oz]) => !wetAt(sx + ox, sz + oz) && pathGap(sx + ox, sz + oz) > 0)
      && [[12, 0], [-12, 0], [0, 12], [0, -12]].every(([ox, oz]) => !wetAt(sx + ox, sz + oz))) return [sx, sz];
  }
  return [p.line[i][0] + 9, p.line[i][1]];
}
// A workshop wants dry ground all round its yard (check.mjs: no water within 14 m), and the coulees' floors are narrow with a
// creek down each: where the trail beside the spot asked for runs by the water, the spot moves up to 150 m to one that doesn't.
const yardDry = ([x, z]) => [...Array(16).keys()].every(a => [6, 10, 14].every(r => !wetAt(x + r * Math.sin(a * Math.PI / 8), z + r * Math.cos(a * Math.PI / 8))));
for (const s of SHEDS) {
  search: for (let r = 0; r <= 150; r += 10) for (let a = 0; a < Math.max(1, r / 5); a++) {
    const x = Math.round(s[1] + r * Math.sin(a / Math.max(1, r / 5) * Math.PI * 2)), z = Math.round(s[2] + r * Math.cos(a / Math.max(1, r / 5) * Math.PI * 2));
    if (yardDry(besideAt(x, z))) { s[1] = x; s[2] = z; break search; }
  }
}
const SHED_AT = SHEDS.map(s => besideAt(s[1], s[2]));
const BUILT = [...TOWN_BUILDINGS];
const fits = (x, z, w, d, room) => BUILT.every(b => Math.abs(b.x - x) > (b.w + w) / 2 + room || Math.abs(b.z - z) > (b.d + d) / 2 + room);
// Dry within r of the middle (every 2 m: a creek is narrower than the gaps a ring of points leaves), and level enough to build on.
const dryAround = (x, z, r) => {
  let lo = Infinity, hi = -Infinity;
  for (let dz = -r; dz <= r; dz += 2) for (let dx = -r; dx <= r; dx += 2) {
    if (dx * dx + dz * dz > r * r) continue;
    if (wetAt(x + dx, z + dz)) return false;
    if (dx * dx + dz * dz < (r - 8) ** 2) { const h = hAt(x + dx, z + dz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  }
  return hi - lo < 1.2;
};
const TUNNEL_CLEAR = (x, z) => !TUNNEL || Math.hypot(x - TUNNEL.x, z - TUNNEL.z) > TUNNEL.len / 2 + 30;
function placeNear(cx, cz, r, b) {
  const hyp = Math.hypot(b.w, b.d) / 2, spots = [];
  for (let dx = -r; dx <= r; dx += 3) for (let dz = -r; dz <= r; dz += 3) if (Math.hypot(dx, dz) + hyp <= r) spots.push([Math.hypot(dx, dz), cx + dx, cz + dz]);
  spots.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of spots) {
    if (!fits(x, z, b.w, b.d, b.round ? 1.5 : 4) || pathGap(x, z) < hyp + 2.5 || !dryAround(x, z, hyp + 10) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < hyp + 9)) continue;
    const out = { ...b, x, z };
    BUILT.push(out);
    return out;
  }
  return null;
}
const house = (i, more) => ({ w: 9, d: 7, h: 4.5, color: HOUSE[i % HOUSE.length], roof: 'gable', ...more });
const barn = more => ({ w: 16, d: 11, h: 7.5, color: BARN, roof: 'gable', ...more });
const silo = (color = 0xc9c9c0) => ({ w: 4.6, d: 4.6, h: 13 + rand() * 4, color, round: 'silo' });
const KINDS = {
  'Ridgeville': [{ w: 12, d: 9, h: 5, color: WHITE, roof: 'gable', table: 'Olaf', porch: 1 }, { w: 7, d: 11, h: 6, color: WHITE, roof: 'gable' }, house(2), { w: 17, d: 17, h: 7, color: BARN, round: 'barn' }, silo(0x3f5f8a)],
  'Esofea': [{ w: 12, d: 9, h: 5, color: 0xd9c27a, roof: 'gable', table: 'Ingrid', porch: 1 }, { w: 7, d: 11, h: 6, color: WHITE, roof: 'gable' }, house(0), house(4), { w: 4, d: 3.5, h: 2.6, color: SHED }],
  'Timber Coulee': [{ w: 11, d: 8, h: 4.5, color: BROWN, roof: 'gable', table: 'Gunnar', porch: 1 }, { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }, { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }, { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }],
  'Coon Prairie': [{ w: 12, d: 9, h: 5, color: WHITE, roof: 'gable', table: 'Bernice', porch: 1 }, barn(), silo(), house(5)],
  'Hegg': [{ w: 10, d: 8, h: 5, color: WHITE, roof: 'gable' }, barn({ color: 0x6a5a4a }), { w: 7, d: 5, h: 3.5, color: 0x7a7468, roof: 'gable' }, house(1)],   // the Amish farm: unpainted barn, no silo
};
const TABLES = [];
for (const [name, cx, cz, r] of HAMLETS) for (const kind of KINDS[name]) {
  const b = placeNear(cx, cz, r, kind);
  if (!b) { console.log(`  no room in ${name} for a ${kind.w} x ${kind.d} building`); continue; }
  if (!kind.table) continue;
  const sides = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([fx, fz]) => { const out = (fx ? b.w : b.d) / 2 + 2.8, x = b.x + fx * out, z = b.z + fz * out; return { x, z, fx, fz, gap: pathGap(x, z) }; })
    .filter(s => fits(s.x, s.z, 2.2, 2.2, 0.5) && !wetAt(s.x, s.z)).sort((a, c) => c.gap - a.gap);
  if (sides.length && sides[0].gap > 2.5) TABLES.push({ x: +sides[0].x.toFixed(1), z: +sides[0].z.toFixed(1), facing: +Math.atan2(sides[0].fz, -sides[0].fx).toFixed(4), name, rival: kind.table });
}
for (const b of BUILT) delete b.table;
// The farms: each a white or painted farmhouse with a porch, a red barn (one in three a round barn), a milk house, and
// a concrete stave silo or a blue Harvestore, some with a second.
let FARMED = 0;
for (const [i, [cx, cz]] of FARMS.entries()) {
  const round = i % 3 === 1, set = [house(i, { porch: 1 }), round ? { w: 18, d: 18, h: 7.5, color: BARN, round: 'barn' } : barn(), { w: 5, d: 4, h: 3, color: WHITE, roof: 'gable' }, silo(i % 4 === 2 ? 0x2f4f7a : 0xc9c9c0)];
  if (i % 2 === 0) set.push(silo(0xbab8ae));
  if (i % 5 === 3) set.push({ w: 8, d: 6, h: 4, color: 0x8a8278, roof: 'gable' });       // the machine shed
  let n = 0;
  for (const b of set) if (placeNear(cx, cz, 28, b)) n++;
  if (n >= 3) FARMED++;
}
// Sheds by the trails: tobacco sheds (slatted, the old cash crop here), hunting shacks and woodsheds, well apart.
{
  const trails = pieces.filter(p => p.n && p.k !== 'road' && !p.park && p.line.length > 30);
  let placed = 0;
  for (let n = 0; n < 600 && placed < 16; n++) {
    const p = trails[Math.floor(rand() * trails.length)], i = 2 + Math.floor(rand() * (p.line.length - 4)), hd = headingAt(p.line, i), side = rand() < 0.5 ? 1 : -1, off = 7 + rand() * 3;
    const x = p.line[i][0] + Math.cos(hd) * side * off, z = p.line[i][1] - Math.sin(hd) * side * off;
    const big = placed % 4 === 0, w = big ? 12 + rand() * 4 : 3.5 + rand() * 2, d = big ? 6 : 3 + rand() * 1.5, hyp = Math.hypot(w, d) / 2;
    if (Math.abs(x) > HALF - 40 || Math.abs(z) > HALF - 40 || pathGap(x, z) < hyp + 2.5 || !dryAround(x, z, hyp + 10) || !TUNNEL_CLEAR(x, z)) continue;
    if (BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 75) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < 60) || Math.hypot(x - TX, z - TZ) < 160) continue;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 70) || insidePoly(x, z, CASTLE_POLY)) continue;
    const hs = [[-w / 2 - 1, 0], [w / 2 + 1, 0], [0, -4], [0, 4]].map(([ox, oz]) => hAt(x + ox, z + oz));
    if (Math.max(...hs) - Math.min(...hs) > 2.5) continue;
    BUILT.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: +w.toFixed(1), d: +d.toFixed(1), h: +(big ? 5 : 2.4 + rand() * 0.8).toFixed(1), color: big ? 0x6a4a35 : [SHED, LOG, BARN, 0x5f5a50][placed % 4], roof: big || placed % 3 ? 'gable' : undefined });
    placed++;
  }
}

// ---------- open land and planted trees ----------
const pathLine = name => PATHS.find(p => p.n === name).line;
const mid = line => line[Math.floor(line.length / 2)].map(v => Math.round(v));
// The bluffs' faces, as bare rock wherever the ground is steeper than one in one along a valley side.
const FACES = [];
for (let x = -HALF + 6; x < HALF - 6; x += 8) for (let z = -HALF + 6; z < HALF - 6; z += 8) {
  const g = Math.hypot(hAt(x + 2, z) - hAt(x - 2, z), hAt(x, z + 2) - hAt(x, z - 2)) / 4;
  if (g > 1.1 && bluffAt(x, z) > 0.1 && !wetAt(x, z) && TUNNEL_CLEAR(x, z)) FACES.push(blob(x, z, 7, 7, 0.2, FACES.length, 8));
}
// Fields: the ridgetops are farmed, in big rectangles of hay, corn and pasture with woods left on the steep ground between;
// the valley floors are pasture and hay too. Each field is where the ground is near the ridge's height (or the floor's) and
// fairly level, from a grid of tries.
const OPEN = [
  { t: 'meadow', n: 'Norskedal', p: blob(...TOWN, 150, 95, 0.2, 40) },
  { t: 'slickrock', n: 'Castle Rock', p: CASTLE_POLY },
  { t: 'meadow', n: 'Snowflake Hill', p: ribbon([LIFT_BOTTOM, LIFT_TOP], 12, 0) },
  ...HAMLETS.map(([n, x, z, r], i) => ({ t: 'meadow', n, p: blob(x, z, r + 14, r + 10, 0.2, 60 + i) })),
  ...FARMS.map(([x, z], i) => ({ t: 'meadow', n: 'farmyard', p: blob(x, z, 40, 36, 0.2, 90 + i) })),
];
{
  const steep = (x, z) => Math.hypot(hAt(x + 10, z) - hAt(x - 10, z), hAt(x, z + 10) - hAt(x, z - 10)) / 20;
  let f = 0;
  for (let gx = -HALF + 70; gx < HALF - 40; gx += 125) for (let gz = -HALF + 70; gz < HALF - 40; gz += 125) {
    const x = gx + (noise(gx, gz, 1, 91) - 0.5) * 60, z = gz + (noise(gz, gx, 1, 92) - 0.5) * 60, h = hAt(x, z), top = upland(x, z);
    const ridge = h > top - 6, floor = VALLEYS.slice(0, 9).some(v => { const c = v.near(x, z); return c.d < v.half * 0.8; });
    if ((!ridge && !floor) || wetAt(x, z) || steep(x, z) > 0.12 || insidePoly(x, z, CASTLE_POLY)) continue;
    // A field's corners: a rough rectangle, turned a little, pulled in wherever the ground gets steep.
    const a = (noise(x, z, 1, 93) - 0.5) * 0.6, w = 45 + noise(x, z, 1, 94) * 35, d = 35 + noise(x, z, 1, 95) * 30, pts = [];
    for (const [u, v] of [[-1, -1], [0, -1.05], [1, -1], [1.05, 0], [1, 1], [0, 1.05], [-1, 1], [-1.05, 0]]) {
      let k = 1;
      while (k > 0.3 && (steep(x + (u * w * Math.cos(a) - v * d * Math.sin(a)) * k, z + (u * w * Math.sin(a) + v * d * Math.cos(a)) * k) > 0.16 || wetAt(x + (u * w * Math.cos(a) - v * d * Math.sin(a)) * k, z + (u * w * Math.sin(a) + v * d * Math.cos(a)) * k))) k -= 0.1;
      pts.push([x + (u * w * Math.cos(a) - v * d * Math.sin(a)) * k, z + (u * w * Math.sin(a) + v * d * Math.cos(a)) * k]);
    }
    OPEN.push({ t: 'meadow', n: floor ? 'bottomland pasture' : ['hayfield', 'cornfield', 'pasture', 'oat field'][f % 4], p: pts });
    f++;
  }
  // Goat prairies: bare grass on the steep sides that face south and west, where the sun bakes them, with a few oaks.
  for (let gx = -HALF + 50; gx < HALF - 30; gx += 70) for (let gz = -HALF + 50; gz < HALF - 30; gz += 70) {
    const x = gx + (noise(gx, gz, 1, 96) - 0.5) * 40, z = gz + (noise(gz, gx, 1, 97) - 0.5) * 40, dx = hAt(x + 10, z) - hAt(x - 10, z), dz = hAt(x, z + 10) - hAt(x, z - 10);
    // Facing south: the ground rises to the north (dz < 0). West: rises to the east (dx > 0).
    if (Math.hypot(dx, dz) / 20 < 0.28 || -dz + dx * 0.5 < 6 || noise(x, z, 260, 98) < 0.45 || wetAt(x, z)) continue;
    OPEN.push({ t: 'sparse', n: 'goat prairie', p: blob(x, z, 34, 26, 0.3, 120 + OPEN.length, 12) });
  }
}
OPEN.push(...FACES.map(f => ({ t: 'slickrock', n: 'the bluffs', p: f })));
const TREES = [];
const clearOf = (x, z, gap) => !wetAt(x, z) && !nearPath(x, z, gap) && Math.hypot(x - TX, z - TZ) > 60 && BUILT.every(b => Math.abs(b.x - x) > b.w / 2 + 3 || Math.abs(b.z - z) > b.d / 2 + 3);
// Windbreaks: rows of spruce along the west and north sides of each farmyard. Bur oaks, wide and old, on the goat prairies
// and left standing in the pastures. Old white pines on the bluff tops. A little orchard at a few farms.
for (const [i, [cx, cz]] of FARMS.entries()) {
  for (let k = -5; k <= 5; k++) {
    const x = cx - 36 + rand(), z = cz + k * 6;
    if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.1 + rand() * 0.4).toFixed(2), 0]);
    const x2 = cx + k * 6, z2 = cz - 34 + rand();
    if (clearOf(x2, z2, 3)) TREES.push([+x2.toFixed(1), +z2.toFixed(1), +(1.1 + rand() * 0.4).toFixed(2), 0]);
  }
  if (i % 4 === 1) for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { const x = cx + 30 + a * 7, z = cz + 10 + b * 7; if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), 0.75, 1]); }
}
for (const o of OPEN.filter(o => o.t === 'sparse' || o.n.includes('pasture'))) for (let n = 0; n < 2; n++) {
  const [cx, cz] = o.p[Math.floor(rand() * o.p.length)], [mx, mz] = o.p.reduce((s, q) => [s[0] + q[0] / o.p.length, s[1] + q[1] / o.p.length], [0, 0]), t = 0.3 + rand() * 0.4;
  const x = mx + (cx - mx) * t, z = mz + (cz - mz) * t;
  if (clearOf(x, z, 5)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.5 + rand() * 0.7).toFixed(2), 1]);
}
for (let n = 0; n < 400 && TREES.length < 900; n++) {
  const x = -980 + rand() * 1960, z = -980 + rand() * 1960;
  if (bluffAt(x, z) < 0.15 || hAt(x, z) < upland(x, z) - 9 || !clearOf(x, z, 4)) continue;
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(2.2 + rand() * 0.8).toFixed(2), 0]);
}

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 70,
  framesNear: [185, 125],     // the framebuilder's shed is looked for round here: on the town's level ground by Mill Street, away from the river
  buildings: BUILT.map(b => ({ ...b, x: +(+b.x).toFixed(1), z: +(+b.z).toFixed(1) })),
  coop: COOP,
  sheds: SHEDS,
  lifts: [{ name: 'Snowflake Chair', from: LIFT_BOTTOM, to: LIFT_TOP, top: 'Snowflake Hill' }],
  bridges: BRIDGES.map(({ n, a, b, w, style }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w, style })),
  dominoes: TABLES,
  courses: [
    { name: 'Ridgeville Farm', at: [-95, -760], r: 130 },
    { name: 'Hegg Ridge', at: [300, 760], r: 120 },
    { name: 'Bottomland', at: [-760, 230], r: 120 },
  ],
  spawn: { x: 186, z: 181, heading: Math.PI / 2 },     // outside the co-op, facing east down Main Street
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[168, 164.5, 'behind the co-op'], [174, 140.5, 'behind the cheese co-op'], [200, 137.5, 'behind the church']],
};
// ---------- sights ----------
// Things to come across, each found once by riding or walking up to it (world.SIGHTS, sightMesh.js draws them). `on` sights
// stand over a trail (a is the trail's heading, w the gap); the others stand `out` metres to one side and world.js moves each
// to the nearest clear spot.
{
  const spot = (name, f) => { const line = pathLine(name), i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { line, i, p: line[i], hd: headingAt(line, i), half: PATHS.find(q => q.n === name).w }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
  const rail = PATHS.find(p => p.rail);
  PLACES.sights = [
    put('bigcow', 'Bessie', 162, 160, 0.4, 'A fibreglass Holstein the size of a pickup, outside the cheese co-op since 1974. Her udder has been painted gold for the centennial, and nobody has painted it back.'),
    ...(TUNNEL ? [{ k: 'tunnel', n: 'Tunnel No. 3', x: +TUNNEL.x.toFixed(1), z: +TUNNEL.z.toFixed(1), a: +TUNNEL.a.toFixed(3), w: 6, len: +TUNNEL.len.toFixed(1), on: 1, say: `Cut through Tunnel Hill by the railroad in 1873, ${Math.round(TUNNEL.len / 0.3048)} feet of limestone and dark. It drips in summer and grows ice candles in winter. Ring your bell going in.` }] : []),
    put('skijump', 'Snowflake Jump', LIFT_TOP[0] - 40, LIFT_TOP[1] + 30, 0, 'The old ski jump on Snowflake Hill, a timber scaffold down the face. Norwegians from Westby have flown off it every February for a hundred years. In summer the bike park runs underneath it.'),
    off('effigy', 'The Bear Mound', 'Effigy Mound Trail', 0.2, 1, 14, 'A bear shaped in earth a thousand years ago, a long low hump in the grass with its head to the river. The trail goes round it, not over. Please do the same.'),
    off('effigy', 'The Bird Mound', 'Effigy Mound Trail', 0.65, -1, 14, 'A bird with its wings spread, a hundred and thirty feet tip to tip, raised a knee high by people who lived here long before the farms. You only see the shape from the air, or by walking its edge.', { bird: 1 }),
    off('bench', 'Goat Prairie Overlook', 'Goat Prairie Trail', 0.5, -1, 5, 'A bench on the bare south face. Below: the Bluestem in its bends, the rail trail, a red barn, and a hawk turning on the warm air off the slope.'),
    off('cross', 'Norway Ridge Cross', 'Norway Ridge Descent', 0.08, 1, 6, 'A white wooden cross where the first Lutheran church stood before it burned in 1888. The pews were carried down to town on sleds.'),
    off('windpump', 'Hegg Windmill', 'Hegg Ridge Road', 0.55, 1, 9, 'An Aermotor on a steel tower, still pumping into a stock tank. On a windy day it clanks like a train.'),
    off('trough', 'Spring Coulee Spring', 'Spring Creek Trail', 0.4, -1, 5, 'A spring piped out of the limestone into a log trough, cold as a fridge all summer. The trout downstream like it too.'),
    off('hives', 'Basswood Honey', 'Dutch Hollow Trail', 0.55, 1, 7, 'A row of white hives at the woods\' edge. Basswood honey, pale and minty. An honesty box nailed to a post takes cash or a spare tube.'),
    off('scarecrow', 'The Corn Bishop', 'Ridgeville Road', 0.4, -1, 10, 'A scarecrow in a church robe and a Packers hat, standing over the oats. The crows sit on him.'),
    off('table', 'Fish Fry Table', 'Timber Creek Trail', 0.7, 1, 6, 'A picnic table by the creek, carved with forty years of initials and one very detailed brown trout.'),
    off('signpost', 'Coon Prairie Corners', 'Coon Prairie Road', 0.45, 1, 5, 'A fingerpost: Westby 9, Viroqua 14, Norway 4,200. The last arm points straight up.'),
    off('cairn', 'Bluff Top Cairn', 'Bluff Trail', 0.5, 1, 4, 'A cairn on the bluff\'s lip, built a stone a visit. The river is three hundred feet down, straight below.'),
    off('bench', 'Esofea Lookout', 'Esofea Ridge Trail', 0.15, -1, 5, 'A bench on the ridge, facing south over four coulees one behind the other, each a little bluer.'),
    off('hayhut', 'The Tobacco Shed', 'Fireside Descent', 0.85, 1, 9, 'An old tobacco shed, its side boards hinged to swing open and dry the leaves. It hasn\'t held tobacco since 1992. It holds an ice-fishing shanty and a canoe.'),
    put('jizo', 'Castle Rock Pines', CASTLE[0], CASTLE[1], 0, 'The top of Castle Rock: a sandstone table with three bent jack pines growing out of the cracks and names cut into it from 1871.', { cairn: 1 }),
  ];
  // The top of Castle Rock is a cairn, not a jizo: kept as a cairn.
  for (const s of PLACES.sights) if (s.cairn) { s.k = 'cairn'; delete s.cairn; }
}

// ---------- biomes ----------
// Looks only (src/biomes.js): the farmed ridgetops, the maple and basswood on the coulee sides, the river bottoms' silver maples
// and willows, hemlock in the cool north-facing ravines, bur oak savanna on Coon Prairie, and the bare goat prairies' grass.
const BIOMES = [
  { n: 'Maple slopes', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, summer: [0x3f7a35, 0x477f38, 0x52883c], autumn: [0xe0672b, 0xd9482b, 0xe8b830, 0xc8322a, 0xd8a03a], floor: 0x6a5030, grass: 0x6f9a45, bush: 0x4f7a3a },
  { n: 'Ridgetop fields', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.15, lo: 66, summer: [0x4f8a3a, 0x5a9440], autumn: [0xc9a227, 0xd9772b, 0xb5482a], grass: 0x8fb04c, floor: 0x7a6a3a, bush: 0x5f8a3a, wide: 1.2 },
  { n: 'River bottoms', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, hi: 22, summer: [0x6a9a45, 0x77a54a, 0x8aae58], autumn: [0xe8c23a, 0xd8b23a, 0xa8a03a], tall: 1.2, wide: 1.1, grass: 0x6fa548, floor: 0x5f5a38, bush: 0x6a9a45 },
  { n: 'Hemlock coulee', x: -520, z: -420, rx: 160, rz: 260, edge: 0.35, needles: [0x1f4a35, 0x24523a], tall: 1.35, evergreen: true, summer: [0x2f5f3a], floor: 0x4f4030, grass: 0x4f8a45, bush: 0x2f5f3a },
  { n: 'Coon Prairie savanna', x: -620, z: 620, rx: 260, rz: 200, edge: 0.35, summer: [0x4f6a33, 0x587338], autumn: [0x9a5a2a, 0xa86a35, 0x8a4a28], tall: 0.85, wide: 1.45, grass: 0xb8a45a, floor: 0x9a8a50, bush: 0x7a7a45 },
];

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const out = {
  name: 'Driftless', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: [...WATER.filter(w => !w.stream), ...WATER.filter(w => w.stream)].map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),   // the ponds first
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Driftless: made up.',
};
writeFileSync(new URL('../src/driftless.js', import.meta.url), '// Generated by tools/build_driftless.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`Snowflake Chair: ${hAt(...LIFT_BOTTOM).toFixed(1)} m to ${hAt(...LIFT_TOP).toFixed(1)} m`);
console.log(`wrote src/driftless.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${BRIDGES.length} iron bridges, ${BUILT.length} buildings (${FARMED} farms), ${TABLES.length} porch tables, ${ROCKS.length} rocks, ${TREES.length} planted trees, ${OPEN.length} open patches, tunnel ${TUNNEL ? Math.round(TUNNEL.len) + ' m, cut ' + TUNNEL.deep.toFixed(0) + ' m' : 'none'}`);
