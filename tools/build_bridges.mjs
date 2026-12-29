// Builds src/bridges.js: Covered Bridge Country, a made-up 2 km square of New England lake country.
// Run from the game folder:  node tools/build_bridges.mjs
// Same kind of data as tools/build_ridgegap.mjs writes, and the same machinery (copied from it: noise,
// shapes, the path router). Everything comes from fixed seeds, so a rerun gives the same world.
//
// The idea (Finn, 2026-12-18: "covered bridges, lakes, quarries, cliffs, rolling fun single track trails,
// lots of little communities and sheds"): a river valley with a village in the middle, an upland to the
// north that ends in a long cliff, and rolling hills to the south.
//   The Wild Branch: a river the width of the map. Every road that crosses it, or a brook, goes over on a
//     covered bridge (MAP.places.bridges: a deck the bike rides on, walls and a roof drawn by main.js).
//   Hartwell: the village by the river, with the bike barn, the café and the church.
//   The Palisades: a cliff 10 to 26 m tall along the upland's edge, dropping straight into Mirror Lake at
//     its west end, with a trail along the top and one through the boulders at its foot. The Notch is the
//     gap where Falls Brook comes down from Big Lake, up on the upland, and the Notch Road climbs beside it.
//   The south hills: the Pinnacle and Bald Hill, Loon Pond and Kettle Pond, the Blue Hole (a flooded granite
//     quarry) and the Bench Quarry (a dry one cut in steps). The Rollercoaster is a long singletrack of
//     pump rollers across them.
//   Hamlets: Lakeview, Bridgewater Corners, Quarry Hill, Loon Pond camp, West Branch and Sugar Hill farms,
//     and sheds and sugar shacks by the trails. Dominoes are played on four porches as well as at the café,
//     and venues.js lays out five more disc golf courses besides the one by town, two of them cut through the
//     woods along trails (MAP.places.dominoes, .courses).
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';

const SIZE = 2000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 180;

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
let seed = 2026;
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
// The Palisades: CLIFF is the line along the foot of the cliff. North of it the upland stands UPLAND m
// higher: a short apron of fallen rock, the sheer face, then a slope up to the rolling top.
const CLIFF = meander([[-1060, -360], [-800, -385], [-560, -352], [-300, -372], [-60, -348], [200, -368], [420, -382], [700, -362], [1060, -392]], 14, 61);
const CLIFF_Z = zLine(CLIFF);
const UPLAND = 42, NOTCH_X = 430, WEST_GAP_X = -900;
// 1 in the middle of the Notch and the West Gap, where there is no cliff and the slope is long.
const gapness = x => Math.max(Math.exp(-(((x - NOTCH_X) / 110) ** 2)), Math.exp(-(((x - WEST_GAP_X) / 120) ** 2)));
const faceOf = x => (10 + 16 * noise(x, 0, 240, 5)) * (1 - sstep(gapness(x) / 0.6));     // the sheer part, in metres
function upland(x, z) {
  const d = CLIFF_Z(x) - z, F = faceOf(x), g = gapness(x), south = 60 + 320 * g, north = 80 + 300 * g;
  return 0.3 * (UPLAND - F) * sstep((d + south) / south) + F * sstep(d / 4) + 0.7 * (UPLAND - F) * sstep((d - 4) / north);
}
// Rolling hills everywhere, rising a little to the south, and a few named ones: [x, z, height, radius].
const HILLS = [[180, 480, 38, 150], [-780, 760, 32, 170], [-560, 300, 16, 130], [820, 640, 22, 140], [-250, -760, 14, 160], [150, -820, 18, 140], [-650, 560, 10, 90]];
function valley(x, z) {
  let h = 14 - 0.003 * x + 0.01 * Math.max(0, z - 150) + 24 * (fbm(x, z, 260, 1) - 0.5) + 9 * (fbm(x, z, 85, 2) - 0.5) + 1.5 * (noise(x, z, 28, 3) - 0.5);
  for (const [hx, hz, top, r] of HILLS) h += top * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (r * r));
  return h;
}
// The lakes sit in basins: the land within 110 m of the shore is eased to just above the water.
// Mirror Lake eases only the valley floor, so the Palisades still rise straight out of it.
const lake = (n, cx, cz, rx, rz, amp, sd, stage) => {
  const poly = blob(cx, cz, rx, rz, amp, sd, 48), xs = poly.map(p => p[0]), zs = poly.map(p => p[1]);
  return { n, c: [cx, cz], poly, stage, lo: [Math.min(...xs), Math.min(...zs)], hi: [Math.max(...xs), Math.max(...zs)], level: 0 };
};
const MIRROR = lake('Mirror Lake', -470, -300, 150, 58, 0.18, 31, 'valley');
const BIG = lake('Big Lake', 520, -722, 215, 112, 0.2, 32, 'all');
const LOON = lake('Loon Pond', 455, 612, 118, 72, 0.22, 33, 'all');
const KETTLE = lake('Kettle Pond', -560, 540, 56, 42, 0.2, 34, 'all');
const LAKES = [MIRROR, BIG, LOON, KETTLE];
for (const lk of LAKES) lk.level = valley(...lk.c) + (lk.stage === 'valley' ? 0 : upland(...lk.c)) - 0.5;
function flatten(h, x, z, lk) {
  if (x < lk.lo[0] - 110 || x > lk.hi[0] + 110 || z < lk.lo[1] - 110 || z > lk.hi[1] + 110) return h;
  const t = insidePoly(x, z, lk.poly) ? 0 : sstep(edgeDist(x, z, lk.poly) / 110);
  return lk.level + 0.8 + (h - lk.level - 0.8) * t;
}
function land(x, z) {
  let v = valley(x, z);
  for (const lk of LAKES) if (lk.stage === 'valley') v = flatten(v, x, z, lk);
  let h = v + upland(x, z);
  for (const lk of LAKES) if (lk.stage !== 'valley') h = flatten(h, x, z, lk);
  return h;
}

// ---------- water ----------
// The Wild Branch runs east across the middle of the map. Falls Brook drains Big Lake down the Notch;
// Mirror Brook drains Mirror Lake.
const RIVER = meander([[-1010, -110], [-760, -90], [-540, -120], [-320, -60], [-130, 40], [60, 70], [260, 40], [440, 70], [620, 140], [800, 120], [1010, 170]], 18, 70);
const FALLS = meander([[515, -604], [480, -520], [452, -430], [440, -330], [446, -200], [452, -80], [452, 45]], 7, 71);
const MBROOK = meander([[-468, -234], [-455, -185], [-432, -135], [-422, -100]], 5, 72);
// A river's bed falls along it, never rising, and ends at `end`.
function bedOf(line, end, drop) {
  const pts = resample(line, 4), out = [];
  const top = land(...pts[0]) - 2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, land(...p) - 2.5, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const riverBed = bedOf(RIVER, 2, 0), riverLen = lengthOf(RIVER);
// Brooks end where they meet the river's bed.
const riverAt = (x, z) => riverBed(polyDist(x, z, RIVER).s);
const NEAR = new Map([[RIVER, nearLine(RIVER, 115)], [FALLS, nearLine(FALLS, 35)], [MBROOK, nearLine(MBROOK, 32)]]);
const fallsBed = bedOf(FALLS, riverAt(...FALLS[FALLS.length - 1]) + 0.2, 0);
const mbrookBed = bedOf(MBROOK, riverAt(...MBROOK[MBROOK.length - 1]) + 0.2, 0);

const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  let h = land(x, z);
  // Each stream's valley: a gentle floor either side of its bed. Falls Brook's is a narrow ravine.
  for (const [line, bed, wide, power] of [[RIVER, riverBed, 70, 2], [FALLS, fallsBed, 20, 1.2], [MBROOK, mbrookBed, 18, 1.5]]) {
    const c = NEAR.get(line)(x, z);
    if (c.d < wide * 1.6) {
      const floor = bed(c.s) + 1.1 + (c.d / wide) ** power * 6, head = line === RIVER ? sstep(c.s / 80) : 1;
      h = Math.min(h, h + (floor - h) * head * (1 - sstep(c.d / (wide * 1.6))));
    }
  }
  H[j * COLS + i] = Math.max(0.5, h);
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
for (const [line, bed, len, name, half, from] of [[RIVER, riverBed, riverLen, 'Wild Branch', 6.5, 0], [FALLS, fallsBed, lengthOf(FALLS), 'Falls Brook', 2.4, 24], [MBROOK, mbrookBed, lengthOf(MBROOK), 'Mirror Brook', 2.2, 16]]) {
  for (const p of pools(line, bed, len, from)) {
    const poly = ribbon(p.seg, half);
    WATER.push({ n: name, y: +p.level.toFixed(2), poly, stream: true });
    carve(poly, () => p.level - 0.9, 1.5, p.level + 0.25);
  }
}
for (const lk of LAKES) {
  carve(lk.poly, (x, z) => lk.level - 0.5 - 3 * sstep(edgeDist(x, z, lk.poly) / 30), 3, lk.level + 0.3);
  WATER.push({ n: lk.n, y: +lk.level.toFixed(2), poly: lk.poly, deep: true });
}
// The Blue Hole: an old granite quarry, flooded nine metres below its rim, with a ramp of spoil down to
// the water on its north side, where people swim.
const QUARRY = [-180, 792], QPIT = blob(...QUARRY, 55, 40, 0.15, 25, 48);
const QRIM = Math.min(...QPIT.map(p => land(...p))), QLEVEL = QRIM - 9;
carve(QPIT, () => QLEVEL - 1.5, 0, 0);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  if (Math.abs(x - QUARRY[0]) > 130 || Math.abs(z - QUARRY[1]) > 130 || insidePoly(x, z, QPIT)) continue;
  const e = edgeDist(x, z, QPIT), k = j * COLS + i;
  if (e < 14) H[k] = Math.max(H[k], QRIM + 0.5 - e * 0.05);
  const ramp = 1 - sstep((Math.abs(x - (QUARRY[0] - 8)) - 7) / 6);
  if (ramp > 0 && z < QUARRY[1] - 18 && e < 48) H[k] = H[k] + (QLEVEL + 0.4 + e * 0.2 - H[k]) * ramp;
}
WATER.push({ n: 'Blue Hole', y: +QLEVEL.toFixed(2), poly: QPIT, deep: true });
// The Bench Quarry: dry, cut down in four benches 3.5 m high, each 10 m deep, with bare rock all round.
const BENCH = [760, 792], BPIT = blob(...BENCH, 72, 52, 0.12, 26, 48);
const BRIM = Math.min(...BPIT.map(p => land(...p)));
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  if (Math.abs(x - BENCH[0]) > 120 || Math.abs(z - BENCH[1]) > 110) continue;
  const e = edgeDist(x, z, BPIT), k = j * COLS + i;
  if (insidePoly(x, z, BPIT)) {
    const step = Math.floor(e / 10) + sstep((e % 10 - 8) / 2);
    H[k] = BRIM - 0.5 - 3.5 * Math.min(4, step);
  } else if (e < 12) H[k] = BRIM + 0.2 - e * 0.03;
}

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
// Water on a 2 m grid, for routing and for keeping things out of it.
const WET = new Uint8Array(COLS * COLS);
WATER.forEach((w, n) => {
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
const wetAt = (x, z) => WET[Math.round(clamp((z + HALF) / CELL, 0, COLS - 1)) * COLS + Math.round(clamp((x + HALF) / CELL, 0, COLS - 1))];


// ---------- level ground for the village and hamlets ----------
// Each is levelled all over before the roads are laid, so its houses stand at one height (the game
// levels a plot under each building, and plots at different heights close together would fight).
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
const TOWN = [-40, -60];
// [name, x, z, radius]: the houses are put round the middle by placeHouses, below.
const HAMLETS = [['Lakeview', 385, -578, 42], ['Bridgewater Corners', 870, -20, 40], ['Quarry Hill', -270, 600, 42], ['Loon Pond Camp', 300, 455, 36],
  ['West Branch', -820, -235, 34], ['Sugar Hill', -470, 240, 30]];
plot(...TOWN, 85);
for (const [, x, z, r] of HAMLETS) plot(x, z, r + 6);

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



// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the
// grade it tries to stay under; via: the places it must pass. wiggle: metres of sway either side for
// singletrack. pace: sprint par speed in m/s. rollers: pump rollers on its straight, level stretches.
const at = (x, off) => [x, CLIFF_Z(x) + off];      // off metres south of the foot of the Palisades (negative: up on top)
// A loop round a lake or pit, `out` metres back from its edge.
const ringAround = (poly, c, out) => resample(chaikin([...poly, poly[0]].map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 + out / d), c[1] + (z - c[1]) * (1 + out / d)]; }), 2), 3);
// Along Big Lake's straight east edge, over the sea cliff, the loop keeps to the shore (8 m), where the dam's street is.
const BIG_RING = (() => {
  const l = ringAround(BIG.poly, BIG.c, 28), A = [686.9, -788.7], B = [735.5, -752.1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  return l.map(([x, z]) => {
    const s = (x - A[0]) * u[0] + (z - A[1]) * u[1], off = (x - A[0]) * u[1] - (z - A[1]) * u[0]; if (s < -70 || s > L + 60 || off < 0) return [x, z];
    const t = v => Math.max(0, Math.min(1, v)), e = v => v * v * (3 - 2 * v), k = e(t((s + 70) / 32)) * e(t((L + 60 - s) / 30)), to = Math.min(off, 8);
    return [x - u[1] * (off - to) * k, z + u[0] * (off - to) * k];
  });
})();
// The Blue Hole Rim goes round the pit a few metres back from the edge, all but the north side, where the ramp goes down.
const BLUE_RIM = (() => {
  const c = QUARRY, ring = QPIT.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 + 8 / d), c[1] + (z - c[1]) * (1 + 8 / d)]; });
  const a = p => (Math.atan2(p[1] - c[1], p[0] - c[0]) + 2 * Math.PI + Math.PI / 2) % (2 * Math.PI);   // 0 at due north, clockwise
  return resample(chaikin(ring.filter(p => a(p) > 0.55 && a(p) < 2 * Math.PI - 0.55).sort((p, q) => a(p) - a(q)), 2), 3);
})();
const PATHS_SPEC = [
  { n: 'Main Street', k: 'road', w: 3.2, g: 0.06, via: [[-170, -60], [-40, -60], [90, -60]], straight: true },
  { n: 'Bridge Street', k: 'road', w: 3.0, g: 0.06, via: [[-10, -60], [-10, 205]], straight: true },
  { n: 'River Road', k: 'road', w: 3.0, g: 0.06, via: [[-170, -60], [-320, -150], [-560, -165], [-760, -155], [-990, -165]] },
  { n: 'River Road', k: 'road', w: 3.0, g: 0.06, via: [[90, -60], [250, -40], [440, -25], [620, 35], [800, 35], [990, 55]] },
  { n: 'South Road', k: 'road', w: 2.8, g: 0.07, via: [[-990, 150], [-720, 165], [-400, 175], [-10, 205], [200, 190], [450, 200], [700, 250], [990, 270]] },
  { n: 'West Branch Road', k: 'road', w: 2.8, g: 0.07, via: [[-720, -158], [-720, 165]] },
  { n: 'Corners Road', k: 'road', w: 2.8, g: 0.07, via: [[800, 35], [800, 255]] },
  { n: 'Notch Road', k: 'road', w: 2.8, g: 0.085, via: [[450, 200], [445, -25], [395, -230], [385, -420], [420, -585]], pace: 6 },
  { n: 'Plateau Road', k: 'gravel', w: 2.2, g: 0.08, via: [[420, -585], [250, -600], [-100, -610], [-480, -580], [-860, -530]], pace: 9 },
  { n: 'Gap Road', k: 'gravel', w: 2.2, g: 0.1, via: [[-860, -530], [-915, -380], [-905, -165]], pace: 7 },
  { n: 'Quarry Road', k: 'gravel', w: 2.2, g: 0.08, via: [[-200, 195], [-215, 420], [-215, 600], [-185, 722]] },
  { n: 'Loon Pond Road', k: 'gravel', w: 2.2, g: 0.08, via: [[450, 200], [420, 360], [330, 470]] },
  { n: 'Bench Quarry Road', k: 'gravel', w: 2.2, g: 0.08, via: [[700, 250], [760, 480], [720, 700]] },
  // Singletrack.
  { n: 'Palisades Trail', k: 'dirt', w: 1.1, g: 0.16, via: [...[-860, -720, -580, -440, -300, -160, -20, 120, 260].map(x => at(x, -24)), [385, -420]], wiggle: 2, pace: 7.5, gardens: true },
  { n: 'Talus Traverse', k: 'dirt', w: 1.0, g: 0.2, via: [...[-290, -150, -10, 130, 280].map(x => at(x, 32)), [395, -230]], wiggle: 2.5, pace: 6.5, gardens: true },
  { n: 'Hemlock Flow', k: 'dirt', w: 1.4, g: 0.17, groomed: true, via: [at(300, -24), [380, -300], [300, -160], [200, -60]], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Mirror Lake Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[-680, -168], [-620, -222], [-470, -212], [-330, -240], [-250, -300], at(-150, 32)], wiggle: 2, ford: true, pace: 7 },
  { n: 'Big Lake Loop', k: 'dirt', w: 1.0, g: 0.2, line: BIG_RING, pace: 7.5 },
  { n: 'Upland Singletrack', k: 'dirt', w: 1.0, g: 0.16, via: [[-480, -580], [-420, -760], [-200, -860], [100, -800], [250, -660], [250, -590]], wiggle: 2.5, ford: true, pace: 7.5, gardens: true },
  { n: 'Corners Loop', k: 'dirt', w: 1.0, g: 0.16, via: [[800, 35], [900, -100], [850, -250], [700, -300], [560, -200], [445, -25]], wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Rollercoaster', k: 'dirt', w: 1.1, g: 0.14, via: [[-950, 420], [-760, 380], [-560, 430], [-380, 380], [-215, 400], [-40, 360], [100, 300], [200, 190]], wiggle: 2.5, ford: true, pace: 8, rollers: true },
  { n: 'Pinnacle Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[-40, 360], [90, 430], [180, 480], [250, 600], [330, 470]], wiggle: 2, pace: 7, gardens: true },
  { n: 'Sugar Hill Trail', k: 'dirt', w: 1.0, g: 0.15, via: [[-720, 165], [-640, 250], [-560, 300], [-470, 360], [-380, 380]], wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Kettle Pond Loop', k: 'dirt', w: 1.0, g: 0.2, line: ringAround(KETTLE.poly, KETTLE.c, 16), pace: 6.5 },
  { n: 'Bald Hill Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[-215, 560], [-400, 640], [-600, 700], [-780, 760], [-950, 820]], wiggle: 2, ford: true, pace: 7, gardens: true },
  { n: 'Blue Hole Rim', k: 'rock', w: 1.3, g: 0.2, line: BLUE_RIM },
  { n: 'Bench Line', k: 'rock', w: 1.3, g: 0.32, via: [[720, 700], [745, 760], [770, 800], [800, 850]], pace: 6 },
  { n: 'Loon Pond Trail', k: 'dirt', w: 1.0, g: 0.15, via: [[330, 470], [470, 520], [600, 580], [580, 700], [430, 700], [300, 640]], wiggle: 2, ford: true, pace: 7.5 },
  { n: 'East Woods', k: 'dirt', w: 1.0, g: 0.16, via: [[990, 420], [850, 420], [760, 480], [620, 560], [600, 580]], wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Wild Branch Trail', k: 'dirt', w: 1.0, g: 0.14, via: [[-990, -30], [-760, -20], [-540, -40], [-320, 25], [-130, 112], [60, 135], [260, 105], [440, 135], [620, 205], [800, 185], [990, 230]], wiggle: 2.5, ford: true, pace: 8, rollers: true },
  { n: 'Ledge Loop', k: 'dirt', w: 1.0, g: 0.16, via: [[-860, -530], [-800, -750], [-600, -880], [-420, -760]], wiggle: 2.5, ford: true, pace: 7.5, gardens: true },
  { n: 'Pinnacle Descent', k: 'dirt', w: 1.1, g: 0.2, via: [[180, 480], [300, 410], [420, 360]], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Bald Hill Descent', k: 'dirt', w: 1.0, g: 0.2, via: [[-780, 760], [-650, 880], [-420, 900], [-200, 845]], wiggle: 2.5, ford: true, pace: 8 },
  { n: 'South Woods', k: 'dirt', w: 1.0, g: 0.15, via: [[300, 640], [150, 760], [-60, 820], [-185, 722]], wiggle: 2.5, ford: true, pace: 7.5, rollers: true },
  { n: 'East Upland Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[760, -640], [950, -520], [930, -300], [850, -250]], wiggle: 2.5, ford: true, pace: 7.5 },
  // Palisades Bike Park (tools/bikepark.mjs): two lift-served lines down the upland from the top of the Palisades
  // Double to the cliff-top trail, either side of the lift. Barn Burner is the jump line, Covered Wagon the flow line;
  // both berm every turn. Laid last, so every trail before them keeps its line.
  { n: 'Barn Burner', k: 'dirt', w: 1.5, g: 0.16, groomed: true, via: zigzag([150, -790], [-24, -378], 110, 7, 70), wiggle: 1, pace: 9, park: 'jump' },
  { n: 'Covered Wagon', k: 'dirt', w: 1.5, g: 0.15, groomed: true, via: zigzag([166, -790], [44, -386], 100, 8, -60), wiggle: 1, pace: 8.5, park: 'flow' },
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
  if (spec.line) line = spec.line;
  else if (spec.loop) {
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

// A bike park trail's hairpins swing out wide enough to ride round at speed (not the Lift Line's, which keeps its line).
for (const p of PATHS.filter(p => p.park && p.park !== 'berms')) p.line = resample(chaikin(openHairpins(p.line, 6), 2), 3);

// Where a path runs through water: roads and the causeway are built up above it, the boardwalk

// ---------- covered bridges ----------
// Where a road or a gravel road crosses the river or a brook it goes straight over on a covered bridge,
// from dry ground at least 4 m back from the water on one side to the same on the other. The game rides
// the deck (a straight slope from end to end) instead of the ground, so the river runs on underneath.
// The ground at each end is built up to stand 1.6 m above the water.
const STREAMS = WATER.filter(w => w.stream);
const streamAt = (x, z) => STREAMS.find(w => insidePoly(x, z, w.poly));
const BRIDGES = [];
const bridgeName = (x, n) => n === 'Wild Branch' ? (x < -400 ? 'West Branch Bridge' : x < 200 ? 'Hartwell Bridge' : x < 600 ? 'Notch Bridge' : 'Corners Bridge') : `${n} Bridge`;
function raiseTo([x, z], y) {
  for (let dj = -11; dj <= 11; dj++) for (let di = -11; di <= 11; di++) {
    const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, r = Math.hypot(di, dj) * CELL;
    if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || r > 22 || WET[gj * COLS + gi]) continue;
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
    for (const end of [A, B]) raiseTo(end, level + 2.6);
    out.splice(out.length - (i - s));                // back to the start of the bridge, then straight over
    out.push(...resample([A, B], 3));
    BRIDGES.push({ n: bridgeName((A[0] + B[0]) / 2, w.n), a: A, b: B, w: +(2 * p.w + 0.8).toFixed(1), path: p.n });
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
          const k = gj * COLS + gi, want = d <= 13 ? lift : lift - (d - 13) * 0.5;
          H[k] = Math.max(H[k], want);
        }
      });
    }
  }
}

// Rock trails find a way down the quarry benches: the ground under them is eased into ramps (the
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
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// How much the path turns over the `span` metres either side of point i, in radians.
const bend = (line, i, span) => { const n = Math.ceil(span / 3); let t = 0; for (let k = Math.max(2, i - n); k < Math.min(line.length - 2, i + n); k++) t += Math.abs(((headingAt(line, k + 1) - headingAt(line, k) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t; };
for (const p of PATHS.filter(p => p.jumps)) {        // tables on the straight, gently downhill bits
  const s = along(p.line);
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
  const s = along(p.line);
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
  const s = along(p.line);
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
  const roll = dice(1918);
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
// Old stone walls wandering through the woods and pastures of the valley and the south hills, gapped
// wherever a path goes through. Low enough to hop.
for (let n = 0, walls = 0; n < 400 && walls < 40; n++) {
  let x = -950 + rand() * 1900, z = -300 + rand() * 1250, a = rand() * Math.PI * 2;
  if (z < CLIFF_Z(x) + 60 || Math.hypot(x - TOWN[0], z - TOWN[1]) < 150 || wetAt(x, z) || HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 40)) continue;
  walls++;
  const len = 80 + rand() * 160;
  let gap = 0;
  for (let s = 0; s < len; s += 0.8) {
    a += (noise(s, n, 40, 90) - 0.5) * 0.06;
    x += Math.sin(a) * 0.8; z += Math.cos(a) * 0.8;
    if (Math.abs(x) > HALF - 10 || Math.abs(z) > HALF - 10 || wetAt(x, z) || z < CLIFF_Z(x) + 40 || insidePoly(x, z, QPIT) || insidePoly(x, z, BPIT)) break;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 25) || Math.hypot(x - TOWN[0], z - TOWN[1]) < 120) break;
    if (gap > 0) { gap -= 0.8; continue; }
    if (noise(s, n, 30, 91) < 0.12) { gap = 3; continue; }                      // a fallen-down stretch
    if (nearPath(x, z, 2.5)) continue;
    ROCKS.push([+x.toFixed(2), +z.toFixed(2), 0.42, +(0.32 + rand() * 0.14).toFixed(2)]);
  }
}
// The talus: boulders fallen from the Palisades, lying in the woods along its foot.
for (let n = 0; n < 1800; n++) {
  const x = -980 + rand() * 1960, z = CLIFF_Z(x) + 3 + rand() ** 1.5 * 55, r = 0.5 + rand() ** 2 * 2.2;
  if (faceOf(x) < 5 || wetAt(x, z) || nearPath(x, z, r + 3)) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.6).toFixed(2)]);
}
// The quarries' blocks: big squared stones left lying round the rims and on the spoil.
for (const [c, pit] of [[QUARRY, QPIT], [BENCH, BPIT]]) for (let n = 0; n < 120; n++) {
  const ang = rand() * Math.PI * 2, r = 70 + rand() * 45, x = c[0] + Math.cos(ang) * r, z = c[1] + Math.sin(ang) * r * 0.8;
  if (!wetAt(x, z) && !nearPath(x, z, 3) && !insidePoly(x, z, pit)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +(0.7 + rand() * 0.9).toFixed(2), +(0.6 + rand() * 0.9).toFixed(2)]);
}

// ---------- the village, the hamlets and the sheds ----------
const WHITE = 0xf2efe6, CREAM = 0xe8dcc0, BARN = 0x9b3b2c, BROWN = 0x6e4a3a, SHED = 0x7b6a55, LOG = 0x8a6a45;
const HOUSE = [WHITE, CREAM, 0xb5533c, 0x6f8fa8, 0xd9c27a, 0x5f7f5a];
const TOWN_BUILDINGS = [
  { x: -60, z: -76, w: 16, d: 12, h: 5, color: 0x3f6b4f },        // the bike barn, in an old green storefront
  { x: -32, z: -75, w: 12, d: 10, h: 4.5, color: CREAM },          // the café
  { x: -60, z: -44, w: 14, d: 10, h: 5, color: 0xb5533c, roof: 'gable' },   // the general store
  { x: -35, z: -45, w: 10, d: 9, h: 4.5, color: 0xc9d6d0, roof: 'gable' },
  { x: 12, z: -46, w: 8, d: 12, h: 6, color: WHITE, roof: 'gable' },        // the white church
  { x: 12, z: -36, w: 3, d: 3, h: 15, color: WHITE },              // its steeple, seen from the Palisades
  { x: 28, z: -76, w: 12, d: 10, h: 5, color: WHITE, roof: 'gable' },       // the town hall
  { x: -95, z: -76, w: 10, d: 9, h: 4.5, color: 0xd9c27a, roof: 'gable' },
  { x: -95, z: -44, w: 10, d: 9, h: 4.5, color: 0x6f8fa8, roof: 'gable' },
  { x: 55, z: -44, w: 12, d: 9, h: 6, color: BARN, roof: 'gable' },         // the old livery barn
];
const COOP = { name: 'Hartwell Bike Barn', x: -60, z: -66, door: [-60, -70], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true };
// The workshops out of town: [name, x, z, hidden, sells, coffee, maps]. The game sets each 9 m beside the
// nearest trail to (x, z); where it will land is worked out here (besideAt) to keep houses off it.
const SHEDS = [
  ['Lakeview General Store', 350, -555, false, ['bars', 'pedals', 'tyres', 'grips'], true, true],
  ['Notch Shed', 360, -300, true, ['drivetrain', 'hubs', 'brakes']],
  ['Palisades Lean-to', -440, -412, true, ['frame', 'saddle', 'tyres']],
  ['Corners Store', 850, 10, false, ['frame', 'cargo', 'drivetrain'], true, false],
  ['Quarry Hill Smithy', -240, 640, false, ['drivetrain', 'pedals', 'brakes'], false, true],
  ['Loon Pond Camp Store', 320, 480, false, ['saddle', 'bars', 'grips', 'cargo'], true, false],
  ['Sugarhouse', -600, 270, true, ['hubs', 'grips', 'cargo'], true, false],
  ['Bench Quarry Shack', 690, 690, true, ['tyres', 'brakes', 'frame']],
  ['West Branch Barn', -780, -120, false, ['tyres', 'saddle', 'hubs'], false, true],
  ['Bald Hill Hut', -780, 730, true, ['frame', 'drivetrain', 'saddle']],
];
// As world.js's beside(): 9 m to one side of the nearest corner of a path that is not a road, on dry ground.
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
const SHED_AT = SHEDS.map(s => besideAt(s[1], s[2]));
const BUILT = [...TOWN_BUILDINGS];
const fits = (x, z, w, d, room) => BUILT.every(b => Math.abs(b.x - x) > (b.w + w) / 2 + room || Math.abs(b.z - z) > (b.d + d) / 2 + room);
const dryAround = (x, z, r) => [...Array(12).keys()].every(a => !wetAt(x + r * Math.sin(a * 0.52), z + r * Math.cos(a * 0.52))) && !wetAt(x, z);
// Puts a building as near the middle of (cx, cz) as it will go: clear of paths, water, workshops and the
// other buildings, and inside `r` so it stands on the levelled ground.
function placeNear(cx, cz, r, b) {
  const hyp = Math.hypot(b.w, b.d) / 2, spots = [];
  for (let dx = -r; dx <= r; dx += 3) for (let dz = -r; dz <= r; dz += 3) if (Math.hypot(dx, dz) + hyp <= r) spots.push([Math.hypot(dx, dz), cx + dx, cz + dz]);
  spots.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of spots) {
    if (!fits(x, z, b.w, b.d, 4) || pathGap(x, z) < hyp + 2.5 || !dryAround(x, z, hyp + 10) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < hyp + 9)) continue;
    const out = { ...b, x, z };
    BUILT.push(out);
    return out;
  }
  return null;
}
const house = (i, more) => ({ w: 9, d: 7, h: 4.5, color: HOUSE[i % HOUSE.length], roof: 'gable', ...more });
const KINDS = {
  'Lakeview': [{ w: 12, d: 9, h: 5, color: WHITE, roof: 'gable', table: 'Earl' }, house(1), house(3), { w: 7, d: 9, h: 3.5, color: BROWN, roof: 'gable' }, { w: 4, d: 3.5, h: 2.6, color: SHED }],
  'Bridgewater Corners': [{ w: 12, d: 9, h: 5, color: 0xd9c27a, roof: 'gable', table: 'Marge' }, house(0), house(2), { w: 13, d: 9, h: 6.5, color: BARN, roof: 'gable' }, { w: 4, d: 3.5, h: 2.6, color: SHED }],
  'Quarry Hill': [{ w: 12, d: 9, h: 5, color: WHITE, roof: 'gable', table: 'Elmer' }, house(4), house(5), house(1), { w: 4, d: 3.5, h: 2.6, color: SHED }],
  'Loon Pond Camp': [{ w: 12, d: 8, h: 4, color: BROWN, roof: 'gable', table: 'June' }, { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }, { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }, { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }],
  'West Branch': [house(0, { w: 10, d: 8 }), { w: 14, d: 10, h: 7, color: BARN, roof: 'gable' }, { w: 5, d: 4, h: 2.8, color: SHED }, { w: 4, d: 3.5, h: 2.6, color: SHED }],
  'Sugar Hill': [{ w: 13, d: 9, h: 6.5, color: BARN, roof: 'gable' }, { w: 6, d: 4.5, h: 3, color: SHED, roof: 'gable' }, house(2)],
};
const TABLES = [];
for (const [name, cx, cz, r] of HAMLETS) for (const kind of KINDS[name]) {
  const b = placeNear(cx, cz, r, kind);
  if (!b) { console.log(`  no room in ${name} for a ${kind.w} x ${kind.d} building`); continue; }
  if (!kind.table) continue;
  // A dominoes table on the porch: outside one wall, the side most clear of paths.
  const sides = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([fx, fz]) => { const out = (fx ? b.w : b.d) / 2 + 2.8, x = b.x + fx * out, z = b.z + fz * out; return { x, z, fx, fz, gap: pathGap(x, z) }; })
    .filter(s => fits(s.x, s.z, 2.2, 2.2, 0.5) && !wetAt(s.x, s.z)).sort((a, c) => c.gap - a.gap);
  if (sides.length && sides[0].gap > 2.5) TABLES.push({ x: +sides[0].x.toFixed(1), z: +sides[0].z.toFixed(1), facing: +Math.atan2(sides[0].fz, -sides[0].fx).toFixed(4), name, rival: kind.table });
}
for (const b of BUILT) delete b.table;
// Sheds by the trails: woodsheds, sugar shacks and hunting camps, well apart, 7 to 10 m off a trail.
{
  const trails = pieces.filter(p => p.n && p.k !== 'road' && p.line.length > 30);
  let placed = 0;
  for (let n = 0; n < 600 && placed < 18; n++) {
    const p = trails[Math.floor(rand() * trails.length)], i = 2 + Math.floor(rand() * (p.line.length - 4)), hd = headingAt(p.line, i), side = rand() < 0.5 ? 1 : -1, off = 7 + rand() * 3;
    const x = p.line[i][0] + Math.cos(hd) * side * off, z = p.line[i][1] - Math.sin(hd) * side * off;
    const w = 3.5 + rand() * 2, d = 3 + rand() * 1.5, hyp = Math.hypot(w, d) / 2;
    if (Math.abs(x) > HALF - 40 || Math.abs(z) > HALF - 40 || pathGap(x, z) < hyp + 2.5 || !dryAround(x, z, hyp + 10)) continue;
    if (BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 75) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < 60) || Math.hypot(x - TOWN[0], z - TOWN[1]) < 160) continue;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 70) || insidePoly(x, z, QPIT) || insidePoly(x, z, BPIT) || Math.abs(z - CLIFF_Z(x)) < 25) continue;
    // Too steep a spot would leave the shed on a pedestal or in a hole.
    const hs = [[-6, 0], [6, 0], [0, -6], [0, 6]].map(([ox, oz]) => hAt(x + ox, z + oz));
    if (Math.max(...hs) - Math.min(...hs) > 2.5) continue;
    BUILT.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: +w.toFixed(1), d: +d.toFixed(1), h: +(2.4 + rand() * 0.8).toFixed(1), color: [SHED, LOG, BARN, 0x5f5a50][placed % 4], roof: placed % 3 ? 'gable' : undefined });
    placed++;
  }
}

// ---------- open land and planted trees ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const pathLine = name => PATHS.find(p => p.n === name).line;
const stretch = (name, x0, x1) => pathLine(name).filter(([x]) => x >= x0 && x <= x1);
const mid = line => line[Math.floor(line.length / 2)].map(v => Math.round(v));
const HEMLOCK = stretch('Bald Hill Descent', -640, -420), UPWOODS = stretch('Upland Singletrack', -180, 80);
// The cliff face, as bare rock wherever it is more than 4 m tall.
const FACES = [];
{
  let run = [];
  for (let x = -1000; x <= 1000; x += 6) {
    if (faceOf(x) > 4) run.push([x, CLIFF_Z(x) - 2]);
    else { if (run.length > 2) FACES.push(run); run = []; }
  }
  if (run.length > 2) FACES.push(run);
}
// The Palisades Double: a chairlift from the Talus Traverse below the cliff, over the face, to the top of the upland.
const LIFT_BOTTOM = [-93, -319], LIFT_TOP = [160, -800];
// More lifts (Finn, 2026-12-20: "more chairlifts for hills, maybe chairlifts, gondolas, etc."), each from a path at the foot of a
// big climb to a path at its top. `late`: nothing else on the map is laid round them (no meadow ribbon here), so no stash, sprint
// or tree moved; world.js clears the trees under their lines once everything is placed (clearLiftLines).
const MORE_LIFTS = [
  { name: 'Ledge Gondola', from: [-258, -290], to: [-734, -801], kind: 'gondola', top: 'the Ledge Loop', late: true },   // Mirror Lake Trail up to the Ledge Loop
  { name: 'Pinnacle Chair', from: [240, 201], to: [183, 466], top: 'the Pinnacle', late: true },                          // South Road up to the Pinnacle
  { name: 'East Upland Chair', from: [904, -308], to: [749, -703], top: 'Big Lake', late: true },                         // the East Upland Trail up to Big Lake
];
const OPEN = [
  { t: 'meadow', n: 'Hartwell', p: blob(...TOWN, 150, 95, 0.2, 40) },
  { t: 'meadow', n: 'Wild Branch hayfields', p: blob(-850, -40, 150, 60, 0.3, 41) },
  { t: 'meadow', n: 'Wild Branch hayfields', p: blob(250, 0, 170, 60, 0.3, 42) },
  { t: 'meadow', n: 'Wild Branch hayfields', p: blob(650, 190, 170, 55, 0.3, 43) },
  { t: 'meadow', n: 'Sugar Hill', p: blob(-560, 300, 150, 100, 0.25, 44) },
  { t: 'meadow', n: 'Lakeview', p: blob(320, -650, 120, 75, 0.25, 45) },
  { t: 'meadow', n: 'Loon Pond', p: blob(580, 440, 110, 70, 0.25, 46) },
  { t: 'meadow', n: 'The Pinnacle', p: blob(180, 480, 45, 38, 0.25, 47) },
  { t: 'meadow', n: 'Bald Hill', p: blob(-780, 760, 65, 55, 0.25, 48) },
  { t: 'meadow', n: 'Bridgewater Corners', p: blob(890, -50, 80, 55, 0.25, 49) },
  { t: 'meadow', n: 'Hemlock Hollow disc golf', p: ribbon(resample(HEMLOCK, 6), 18, 0) },
  { t: 'meadow', n: 'Upland Woods disc golf', p: ribbon(resample(UPWOODS, 6), 18, 0) },
  { t: 'sparse', n: 'The Palisades', p: ribbon(resample(CLIFF.map(([x, z]) => [x, z - 26]), 6), 22, 67) },
  ...FACES.map(f => ({ t: 'slickrock', n: 'The Palisades', p: ribbon(f, 5, 0) })),
  { t: 'meadow', n: 'Palisades Double', p: ribbon([LIFT_BOTTOM, LIFT_TOP], 7, 0) },
  { t: 'slickrock', n: 'The Blue Hole', p: blob(QUARRY[0] - 5, QUARRY[1] - 6, 82, 64, 0.15, 53) },
  { t: 'slickrock', n: 'The Bench Quarry', p: blob(BENCH[0], BENCH[1], 90, 68, 0.12, 54) },
  ...HAMLETS.map(([n, x, z, r], i) => ({ t: 'meadow', n, p: blob(x, z, r + 14, r + 10, 0.2, 60 + i) })),
];
const TREES = [];
const clearOf = (x, z, gap) => !wetAt(x, z) && !nearPath(x, z, gap) && Math.hypot(x - TOWN[0], z - TOWN[1]) > 60 && BUILT.every(b => Math.abs(b.x - x) > b.w / 2 + 3 || Math.abs(b.z - z) > b.d / 2 + 3);
// The sugarbush: big old maples round Sugar Hill's sugarhouse. Cathedral Pines: giant white pines up on the upland.
for (let n = 0; n < 70; n++) {
  const a = rand() * Math.PI * 2, r = 100 + rand() * 70, x = -560 + Math.cos(a) * r * 1.3, z = 300 + Math.sin(a) * r;
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.6 + rand() * 0.6).toFixed(2), 1]);
}
for (let n = 0; n < 24; n++) {
  const a = rand() * Math.PI * 2, r = 10 + rand() * 55, x = -330 + Math.cos(a) * r, z = -800 + Math.sin(a) * r;
  if (clearOf(x, z, 4)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(3 + rand() * 0.9).toFixed(2), 0]);
}
// An orchard at Bridgewater Corners, and lone trees left standing in the hayfields.
for (let a = 0; a < 8; a++) for (let b = 0; b < 5; b++) {
  const x = 900 + a * 9 + rand(), z = -90 + b * 8 + rand();
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), 0.8, 1]);
}
for (const [cx, cz, rx, rz] of [[-850, -40, 150, 60], [250, 0, 170, 60], [650, 190, 170, 55]]) for (let n = 0; n < 8; n++) {
  const x = cx + (rand() * 2 - 1) * rx * 0.8, z = cz + (rand() * 2 - 1) * rz * 0.6;
  if (clearOf(x, z, 8)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.3 + rand() * 0.8).toFixed(2), 1]);
}

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 75,
  buildings: BUILT.map(b => ({ ...b, x: +(+b.x).toFixed(1), z: +(+b.z).toFixed(1) })),
  coop: COOP,
  sheds: SHEDS,
  // Covered bridges: the deck runs straight from a to b, w wide between its walls.
  lifts: [{ name: 'Palisades Double', from: LIFT_BOTTOM, to: LIFT_TOP }, ...MORE_LIFTS],
  bridges: BRIDGES.map(({ n, a, b, w }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w })),
  // Dominoes tables besides the café's: on porches round the hamlets, each with its own regular.
  dominoes: TABLES,
  // More disc golf courses, each laid out by venues.js round `at`, within r metres.
  courses: [
    { name: 'Lakeview Links', at: [320, -650], r: 130 },
    { name: 'Loon Pond', at: [580, 440], r: 120 },
    { name: 'River Meadows', at: [250, 0], r: 140 },
    { name: 'Hemlock Hollow', at: mid(HEMLOCK), r: 110 },
    { name: 'Upland Woods', at: mid(UPWOODS), r: 120 },
  ],
  spawn: { x: -46, z: -63, heading: Math.PI / 2 },    // outside the Bike Barn, facing east down Main Street
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[-64, -83.5, 'behind the Bike Barn'], [-60, -37.5, 'behind the general store'], [12, -32.5, 'under the steeple']],
};

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const made = {
  name: 'Covered Bridge Country', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  places: PLACES,
  credit: 'Covered Bridge Country: made-up New England.',
};
// Then the islands round it (Finn, 2026-12-29), laid on what is made above: chainstay.mjs, its plan in chainstay_plan.mjs.
const out = (await import('./chainstay.mjs')).remake(made, { H, COLS, OLDHALF: HALF, lo: shift, RIVER });
writeFileSync(new URL('../src/bridges.js', import.meta.url), '// Generated by tools/build_bridges.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/bridges.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${BRIDGES.length} covered bridges (${BRIDGES.map(b => `${b.n} ${Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]).toFixed(0)} m`).join(', ')}), ${JUMPS.length} jumps, ${BERMS.length} berms, ${ROCKS.length} rocks, ${TREES.length} planted trees, ${BUILT.length} buildings, ${TABLES.length} dominoes tables. Ground ${(H.reduce((a, b) => Math.max(a, b), 0) - lo).toFixed(0)} m from lowest to highest.`);
