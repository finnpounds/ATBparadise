// Builds src/paradise.js: Paradise Valley, a made-up 1.5 km square laid out for riding.
// Run from the game folder:  node tools/build_paradise.mjs
// It writes the same kind of data as tools/build_map.py writes for the Fells (a height grid, paths,
// water, open land) plus the map's own places (town, workshops, sprints) and built features (jumps,
// rock gardens, planted trees). Everything comes from fixed seeds, so a rerun gives the same world.
//
// The idea: a valley town with a creek, and round it a ring of places that each ride differently.
//   Old Baldy (north-west): the big climb. A switchback fire road up, three descents down: Flowtrain
//     (fast, with tables), Rattlesnake (rock gardens), Widowmaker (straight down the fall line).
//   The Spine (north): a ridge running east from Baldy, with the Skyline Trail along its crest.
//   Dark Hollow (north-east): deep lumpy woods, loamy singletrack, logs, a grove of giant pines.
//   Bluebird Lake (east): Heron Island in the middle, reached by a causeway; a dirt path round the shore.
//   The Lowlands (south): rolling farmland, gravel lanes between hedgerows, an orchard. Gravel-bike country.
//   Red Mesa (south-west): bare slickrock, grippy and fast, in steps and ledges; a big flat-topped mesa.
//   Cattail Marsh (west): mud and ponds, crossed by a boardwalk.
//   The Dirt Lab (by town): a jump line of growing tables, a drop and a pump track.
// Paths are routed over the ground by a search that keeps each kind of path under its steepest
// grade, so the fire road switchbacks on its own and the singletrack finds its own way down.
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';
import { squeeze } from './squeeze.mjs';

// The map was laid out 2 km across and drawn in to 1.5 (Finn, 2026-12-22): the places below are still where the 2 km plan has them, and
// `at` puts them on the ground (squeeze.mjs). The long roads between the mountain, the lake and the farms come in most. Heights are STAND of the plan's.
const { at, plan } = squeeze(
  [[-950, -735], [-560, -432], [-240, -190], [110, 88], [350, 232], [830, 612], [990, 742]],
  [[-990, -742], [-800, -625], [-540, -424], [100, 78], [470, 375], [900, 676], [990, 742]]);
const STAND = 0.85;
const SIZE = 1500, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 180;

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
let seed = 2024;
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
const BALDY = [-520, -560];
const SPINE_PLAN = [[-380, -720, 96], [-130, -800, 70], [130, -770, 84], [390, -800, 66], [640, -730, 76], [900, -770, 52]];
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
const SPINE = meander(SPINE_PLAN.map(p => [p[0], p[1]]), 30, 62);
// The crest's height, by how far east: the ridge runs west to east.
const crestAt = x => { let k = 0; while (k < SPINE_PLAN.length - 2 && SPINE_PLAN[k + 1][0] < x) k++; const u = clamp((x - SPINE_PLAN[k][0]) / (SPINE_PLAN[k + 1][0] - SPINE_PLAN[k][0])); return SPINE_PLAN[k][2] + (SPINE_PLAN[k + 1][2] - SPINE_PLAN[k][2]) * sstep(u); };
const CREEK = meander([[-230, -410], [-170, -280], [-80, -160], [10, -50], [60, 70], [80, 190], [150, 290], [270, 340], [380, 372]], 22, 60).map(at);
const OUTLET = meander([[790, 430], [870, 560], [925, 700], [1010, 790]], 18, 61).map(at);
const LAKE = { c: [585, 400], rx: 225, rz: 142, level: 5.1 };
const ISLE = at([620, 412]), ISLAND = blob(...ISLE, 50, 42, 0.18, 7, 40);   // as big as it was, near enough
const LAKE_OUTLINE = blob(LAKE.c[0], LAKE.c[1], LAKE.rx, LAKE.rz, 0.12, 3, 72).map(at);
const TOWN = at([-60, 200]).map(Math.round), inTown = (dx, dz) => [TOWN[0] + dx, TOWN[1] + dz];   // the town is its real size: so far from its middle
const MESA_ZONE = blob(-700, 680, 440, 430, 0.22, 20);
const BIG_MESA_C = [-640, 650], MESA_TOP = 60;
const DOMES = [[-470, 380], [-540, 470], [-760, 360], [-420, 860], [-820, 840], [-360, 560]];
const MARSH = [-800, 0], MARSH_BASIN = blob(-800, 0, 200, 160, 0.3, 21);

// Height of the land before water and paths, in metres above BASE.
const land = (x, z) => STAND * planLand(...plan(x, z));
function planLand(x, z) {
  // The valley floor: higher to the north-west, falling to the lake and the south-east.
  let h = 15 - 0.0055 * (x + z) + 10 * (fbm(x, z, 420, 1) - 0.5) + 3 * (fbm(x, z, 90, 2) - 0.5);
  // Old Baldy: a big rounded mountain, with spurs and gullies down its sides.
  const rB = Math.hypot(x - BALDY[0], z - BALDY[1]), tB = clamp(rB / 640), fB = Math.pow((Math.cos(Math.PI * tB) + 1) / 2, 1.25);
  const spur = (1 - Math.abs(2 * fbm(x, z, 160, 3) - 1)) - 0.5;
  const baldy = 150 * fB + 34 * spur * fB * (1 - fB) * 4 * (1 - sstep((0.25 - tB) / 0.25));
  // The Spine: a ridge east from Baldy.
  const ps = polyDist(x, z, SPINE), crest = crestAt(x) + 10 * (fbm(x, z, 120, 4) - 0.5), wide = 105 * (0.7 + 0.6 * noise(x, z, 260, 63));
  const spine = crest * Math.exp(-((ps.d / wide) ** 2)) * (1 + 0.25 * (fbm(x, z, 60, 5) - 0.5)) * sstep((x + 470) / 90);
  h += smax(Math.max(0, baldy), spine, 24);
  // Dark Hollow: hummocky woods below the ridge.
  const wH = sstep((x - 230) / 120) * sstep((-140 - z) / 120) * sstep((z + 700) / 80);
  h += wH * (9 * (fbm(x, z, 70, 6) - 0.5) + 4 * (noise(x, z, 24, 7) - 0.5));
  // The Lowlands: big rolling farm hills.
  const wF = sstep((z - 470) / 160) * sstep((x + 260) / 120);
  h += wF * (16 * (fbm(x, z, 260, 8, 3) - 0.5) + 3 * (noise(x, z, 70, 9) - 0.5));
  // Red Mesa: stepped slickrock with ledges, domes, and one big flat-topped mesa.
  const wM = clamp(insidePoly(x, z, MESA_ZONE) ? sstep(edgeDist(x, z, MESA_ZONE) / 90) : 0);
  if (wM > 0) {
    const v = 46 * fbm(x, z, 230, 10, 3), step = 2.6, kk = Math.floor(v / step), f = v / step - kk;
    let m = 14 + (kk + sstep((f - 0.75) / 0.25)) * step;          // flat benches with short steep risers
    for (const [dx, dz] of DOMES) m += 9 * Math.exp(-(((x - dx) ** 2 + (z - dz) ** 2) / (2 * 24 * 24)));
    // The big mesa: a flat top, cliffs most of the way round, a long ramp up its north-east side
    // and a staircase of ledges down its west side.
    const dxm = x - BIG_MESA_C[0], dzm = z - BIG_MESA_C[1], dist = Math.hypot(dxm, dzm) || 1, ang = Math.atan2(dzm, dxm);
    const rim = dist - 100 * (1 + 0.15 * (2 * noise(Math.cos(ang) * 3 + 10, Math.sin(ang) * 3 + 10, 1.3, 11) - 1));
    if (rim < 200) {
      const west = clamp((-dxm / dist - 0.2) / 0.5), ne = clamp(((dxm - dzm) / (dist * Math.SQRT2) - 0.6) / 0.3);
      const t = clamp(rim / 80) * 9, stairs = (Math.floor(t) + sstep((t - Math.floor(t) - 0.8) / 0.2)) / 9;
      const f = rim <= 0 ? 0 : sstep(rim / 5) * (1 - west) * (1 - ne) + (rim >= 80 ? 1 : stairs) * west + clamp(rim / 190) * ne;
      m = Math.max(m, MESA_TOP - (MESA_TOP - m) * Math.min(1, f));
    }
    h = h * (1 - wM) + m * wM;
  }
  // Cattail Marsh: a flat wet basin.
  const wW = insidePoly(x, z, MARSH_BASIN) ? 1 : 1 - sstep(edgeDist(x, z, MARSH_BASIN) / 80);
  h = h * (1 - wW) + (9.4 + 0.8 * (noise(x, z, 40, 12) - 0.5)) * wW;
  return h;
}

// ---------- water ----------
// The creek falls in a chain of pools, each level, with a little cascade between them.
const creekLen = lengthOf(CREEK), outletLen = lengthOf(OUTLET);
// The creek's bed follows the land down, never rising, and meets the lake.
const BED = (() => {
  const pts = resample(CREEK, 4), out = [];
  let lo = Infinity;
  pts.forEach((p, i) => { lo = Math.min(lo, land(...p) - 2.5); out.push(Math.max(LAKE.level - 0.6, Math.min(lo, (LAKE.level - 0.6) + 40 * (1 - i / (pts.length - 1))))); });
  return out;
})();
const creekBed = s => BED[Math.min(BED.length - 1, Math.max(0, Math.round(s / 4)))];
const outletBed = s => (LAKE.level - 0.4) - 3.6 * clamp(s / outletLen);
// A pool ends after POOL metres, or sooner where the bed has dropped 2 m, so a brook comes down a hillside in steps and none lies in a
// slot at its top end. Nothing before `from`.
const POOL = 110;
function pools(line, bed, from = 0) {
  const out = [], pts = resample(line, 4);
  let s = 0, start = 0, s0 = 0;
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s <= from) { start = i; s0 = s; continue; }
    if (s - s0 >= POOL || bed(s0) - bed(s) > 2 || i === pts.length - 1) {
      out.push({ seg: pts.slice(start, i + 1), level: bed(s) + 0.7, s0, s1: s });
      start = i; s0 = s;
    }
  }
  return out;
}
const CREEK_POOLS = pools(CREEK, creekBed, 140);   // the top of the creek is a dry gully
const OUTLET_POOLS = pools(OUTLET, outletBed);
const PONDS = [[-760, 20, 34, 24], [-850, -60, 26, 30], [-700, -60, 20, 16], [-880, 80, 22, 18], [-770, 120, 16, 20]].map(([x, z, rx, rz], i) => blob(x, z, rx, rz, 0.25, 30 + i, 32).map(at));
const POND_LEVEL = 8.1;

const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  let h = land(x, z);
  // The creek's valley: the land is pulled down to a gentle floor either side of the bed.
  for (const [line, bed, len, wide] of [[CREEK, creekBed, creekLen, 70], [OUTLET, outletBed, outletLen, 55]]) {
    const c = polyDist(x, z, line);
    if (c.d < wide * 1.6) {
      const floor = bed(c.s) + 1.1 + (c.d / wide) ** 2 * 6, head = sstep(c.s / 120);   // the valley fades in below the creek's head
      h = Math.min(h, h + (floor - h) * head * (1 - sstep(c.d / (wide * 1.6))));
    }
  }
  // The lake bowl, with a gentle beach all round.
  const inLake = insidePoly(x, z, LAKE_OUTLINE), eL = edgeDist(x, z, LAKE_OUTLINE);
  if (inLake) h = LAKE.level - 0.4 - 4 * sstep(eL / 40);
  else if (eL < 60) h = Math.max(LAKE.level + 0.35 + eL * 0.05, h * sstep(eL / 60) + (LAKE.level + 0.35 + eL * 0.05) * (1 - sstep(eL / 60)));
  if (insidePoly(x, z, ISLAND)) h = LAKE.level + 0.4 + 7 * sstep(edgeDist(x, z, ISLAND) / 40) * (0.8 + 0.4 * noise(x, z, 30, 13));
  for (const p of PONDS) if (insidePoly(x, z, p)) h = POND_LEVEL - 0.3 - 1.2 * sstep(edgeDist(x, z, p) / 8);
  H[j * COLS + i] = Math.max(0.5, h);
}
// Pools: the bed of each pool is level, under its own water.
const WATER = [];
for (const [list, name] of [[CREEK_POOLS, 'Paradise Creek'], [OUTLET_POOLS, 'Bluebird Outlet']]) {
  for (const p of list) {
    const poly = ribbon(p.seg, 4.2);
    WATER.push({ n: name, y: +p.level.toFixed(2), poly });
    carve(poly, () => p.level - 0.9, 1.5, p.level + 0.25);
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
// The lake goes round the island: one outline, joined to the island's by a seam of no width.
{
  let a = 0, b = 0, best = Infinity;
  LAKE_OUTLINE.forEach((p, i) => ISLAND.forEach((q, k) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; a = i; b = k; } }));
  const isle = [...ISLAND.slice(b), ...ISLAND.slice(0, b + 1)].reverse();
  WATER.push({ n: 'Bluebird Lake', y: LAKE.level, poly: [...LAKE_OUTLINE.slice(0, a + 1), ...isle, ...LAKE_OUTLINE.slice(a)] });
}
PONDS.forEach(p => WATER.push({ n: 'Cattail Marsh', y: POND_LEVEL, poly: p }));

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
    for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] + HALF) / CELL)); i <= Math.min(COLS - 1, Math.floor((xs[q + 1] + HALF) / CELL)); i++) WET[j * COLS + i] = 1 + (w.n === 'Bluebird Lake');
  }
});
const wetAt = (x, z) => WET[Math.round(clamp((z + HALF) / CELL, 0, COLS - 1)) * COLS + Math.round(clamp((x + HALF) / CELL, 0, COLS - 1))];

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
// singletrack. snap: join the nearest path already laid at each end. pace: sprint par speed in m/s.
// The Dirt Lab and the pump track are their real size: so far from the top of the line, and round the track's own middle.
const LAB = [Math.round(at([-180, 0])[0]), TOWN[1] + 2], lab = z => LAB[1] + z, PUMP = at([-80, 380]);
const PATHS_SPEC = [
  { n: 'Main Street', k: 'road', w: 3.2, g: 0.06, via: [[-240, 200], [-60, 200], [110, 200]].map(at), straight: true },
  { n: 'Lake Road', k: 'road', w: 3.0, g: 0.06, via: [[110, 200], [260, 215], [420, 205], [600, 195], [820, 235], [990, 290]].map(at) },
  { n: 'Valley Road', k: 'road', w: 3.2, g: 0.06, via: [inTown(40, 3), ...[[-10, 420], [10, 620], [50, 800], [70, 990]].map(at)] },
  { n: 'Baldy Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-240, 200], [-320, 60], [-380, -120], [-430, -330], [-505, -540]].map(at), pace: 4.5 },
  { n: 'Creek Road', k: 'gravel', w: 2.0, g: 0.07, via: [[90, 200], [55, 40], [-40, -120], [-140, -280], [-230, -470], [-300, -650]].map(at), pace: 7 },
  { n: 'Spine Road', k: 'gravel', w: 2.0, g: 0.08, via: [[-300, -650], [-40, -660], [260, -640], [560, -610], [900, -600]].map(at), pace: 8 },
  { n: 'Hollow Road', k: 'gravel', w: 2.0, g: 0.08, via: [[560, -610], [620, -360], [690, -110], [760, 120], [820, 235]].map(at), pace: 8 },
  { n: 'Mesa Road', k: 'gravel', w: 2.0, g: 0.08, via: [[0, 700], [-200, 690], [-380, 600], [-440, 500], [-600, 380], [-700, 250]].map(at), pace: 8 },
  { n: 'Westside Road', k: 'gravel', w: 2.0, g: 0.08, via: [[-700, 250], [-650, 110], [-560, 20], [-340, 30]].map(at), pace: 8 },
  { n: 'Farm Road', k: 'gravel', w: 2.0, g: 0.07, via: [[10, 620], [200, 640], [400, 700], [560, 690], [610, 600]].map(at), pace: 9 },
  { n: 'Orchard Lane', k: 'gravel', w: 1.8, g: 0.07, via: [[50, 800], [300, 860], [430, 830], [520, 700]].map(at), pace: 9 },
  { n: 'Heron Causeway', k: 'gravel', w: 1.6, g: 0.1, via: [...[[610, 600], [618, 545]].map(at), [ISLE[0], ISLE[1] + 33]], water: true, straight: true },
  // Singletrack.
  { n: 'Flowtrain', k: 'dirt', w: 1.2, g: 0.14, groomed: true, via: [[-505, -540], [-420, -500], [-330, -420], [-250, -300], [-190, -170], [-140, -50], [-110, 80], [-120, 197]].map(at), wiggle: 2.5, pace: 8.5, jumps: true },
  { n: 'Rattlesnake', k: 'dirt', w: 1.1, g: 0.2, via: [[-530, -530], [-580, -420], [-540, -300], [-580, -180], [-500, -60], [-400, 60], [-300, 150], [-240, 200]].map(at), wiggle: 2, pace: 7, gardens: true },
  { n: 'Widowmaker', k: 'dirt', w: 1.0, g: 0.38, via: [[-500, -560], [-420, -545], [-340, -515], [-262, -472]].map(at), pace: 9 },
  { n: 'Skyline Trail', k: 'dirt', w: 1.1, g: 0.16, via: [[-520, -560], [-380, -715], [-130, -795], [130, -765], [390, -795], [640, -728], [900, -760]].map(at), wiggle: 2, pace: 7 },
  { n: 'Loam Ranger', k: 'dirt', w: 1.1, g: 0.14, via: [[260, -640], [330, -470], [440, -330], [380, -190], [250, -250], [180, -420], [260, -640]].map(at), wiggle: 3, pace: 7.5 },
  { n: 'Root Canal', k: 'dirt', w: 1.0, g: 0.16, via: [[620, -360], [500, -470], [470, -300], [600, -200], [760, -280], [880, -400], [900, -600]].map(at), wiggle: 3, pace: 7 },
  { n: 'Cathedral Path', k: 'dirt', w: 1.0, g: 0.14, via: [[440, -330], [520, -440], [620, -360]].map(at), wiggle: 2 },
  { n: 'Deer Run', k: 'dirt', w: 1.0, g: 0.14, via: [[55, 40], [200, -40], [380, -90], [540, -20], [690, -110]].map(at), wiggle: 3, pace: 7.5 },
  { n: 'Bear Gully', k: 'dirt', w: 1.0, g: 0.18, via: [[250, -250], [230, -140], [200, -40]].map(at), wiggle: 2.5 },
  { n: 'Kingfisher Trail', k: 'dirt', w: 1.1, g: 0.12, via: [[120, 205], [105, 262], [200, 330], [290, 328], [372, 352]].map(at), wiggle: 2, ford: true, pace: 7.5 },
  { n: 'Shore Path', k: 'dirt', w: 1.1, g: 0.12, via: [[372, 352], [400, 500], [500, 580], [610, 600], [740, 570], [860, 500], [830, 300]].map(at), wiggle: 1.5, ford: true, pace: 8 },
  { n: 'Heron Loop', k: 'dirt', w: 0.9, g: 0.2, via: [[0, 33], [-38, 13], [-19, -30], [33, -25], [43, 18], [0, 33]].map(([x, z]) => [ISLE[0] + x, ISLE[1] + z]), wiggle: 1 },
  { n: 'Sheep Hills', k: 'dirt', w: 1.1, g: 0.15, groomed: true, via: [[-10, 520], [150, 560], [260, 600], [330, 780], [200, 850]].map(at), wiggle: 2.5, pace: 8, jumps: true },
  { n: 'Slickrock Loop', k: 'rock', w: 1.4, g: 0.2, via: [[-440, 500], [-560, 430], [-720, 440], [-820, 600], [-770, 790], [-600, 860], [-450, 780], [-400, 640], [-440, 500]].map(at), pace: 8 },
  { n: 'Mesa Ramp', k: 'rock', w: 1.6, g: 0.16, via: [[-440, 500], [-500, 545], [-570, 590], [-640, 640]].map(at), pace: 4.5 },
  { n: 'Mesa Top', k: 'rock', w: 1.4, g: 0.1, via: [[-640, 640], [-690, 600], [-710, 660], [-670, 710], [-610, 700], [-640, 640]].map(at) },
  { n: 'Huck Line', k: 'rock', w: 1.6, g: 0.6, via: [[-710, 655], [-840, 655]].map(at), straight: true },
  { n: 'Marsh Boardwalk', k: 'gravel', w: 1.4, g: 0.05, via: [[-610, 62], [-700, 30], [-760, 18], [-815, -25], [-852, -62], [-905, -130]].map(at), water: true, straight: true },
  { n: 'Dirt Lab Line', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: [LAB, [LAB[0], lab(248)]], straight: true },
  { n: 'Pump Track', k: 'dirt', w: 1.5, g: 0.2, groomed: true, loop: [...PUMP, 32, 20] },
  { n: 'Pump Track', k: 'dirt', w: 1.2, g: 0.2, groomed: true, via: [[PUMP[0] + 32, PUMP[1]], at([-12, 380])], straight: true },
  // Baldy Bike Park: two lift-served lines from the top of the Baldy Express to its bottom, either side of the
  // lift. Huckleberry is the jump line (big tables, step-downs), Roller Derby the flow line (rollers, small
  // tables); both berm every turn. Laid last, so every trail before them keeps its line.
  { n: 'Huckleberry', k: 'dirt', w: 1.5, g: 0.16, groomed: true, via: zigzag(at([-500, -528]), at([-306, 84]), 100, 7, 60), wiggle: 1, pace: 9, park: 'jump' },
  { n: 'Roller Derby', k: 'dirt', w: 1.5, g: 0.15, groomed: true, via: zigzag(at([-492, -532]), at([-290, 86]), 80, 8, -42), wiggle: 1, pace: 8.5, park: 'flow' },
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

// A bike park trail's hairpins swing out wide enough to ride round at speed.
for (const p of PATHS.filter(p => p.park)) p.line = resample(chaikin(openHairpins(p.line, 6), 2), 3);

// Where a path runs through water: roads and the causeway are built up above it, the boardwalk
// stands on the marsh, and dirt trails stop at the bank so you wade the ford.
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
// height along the trail averaged over 20 m), except on the Huck Line, which is there for the drops.
for (const p of PATHS.filter(p => p.k === 'rock' && p.n !== 'Huck Line')) {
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

// ---------- built features: jumps, rock gardens ----------
const JUMPS = [], ROCKS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// How much the path turns over the `span` metres either side of point i, in radians.
const bend = (line, i, span) => { const n = Math.ceil(span / 3); let t = 0; for (let k = Math.max(2, i - n); k < Math.min(line.length - 2, i + n); k++) t += Math.abs(((headingAt(line, k + 1) - headingAt(line, k) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t; };
// The Dirt Lab: four tables, each a bit bigger, then a drop to finish. Ridden south.
[[90, 12, 0.8], [122, 14, 1.1], [158, 16, 1.4], [197, 18, 1.7]].forEach(([z, len, h]) => JUMPS.push([LAB[0], lab(z), 0, len, h, 'table']));
JUMPS.push([LAB[0], lab(228), 0, 9, 1.3, 'drop']);
{
  const pump = PATHS.find(p => p.n === 'Pump Track'), s = along(pump.line);
  for (let i = 0, next = 4; i < pump.line.length; i++) if (s[i] >= next) { JUMPS.push([...pump.line[i], headingAt(pump.line, i), 5, 0.55, 'roll']); next += 8; }
}
for (const p of PATHS.filter(p => p.jumps)) {        // tables on the straight, gently downhill bits
  const s = along(p.line);
  let next = 60;
  for (let i = 4; i < p.line.length - 4; i++) {
    if (s[i] < next || bend(p.line, i, 14) > 0.3) continue;
    const a = p.line[i - 3], b = p.line[i + 3], grade = (hAt(...b) - hAt(...a)) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (grade > 0.02 || grade < -0.16 || wetAt(...p.line[i])) continue;
    JUMPS.push([...p.line[i], headingAt(p.line, i), 16, 0.9 + rand() * 0.4, 'table']);
    next = s[i] + 70 + rand() * 50;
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
  const roll = dice(4417);
  for (const p of PATHS.filter(p => p.park)) {
    const { berms, jumps, pads } = bikePark(p.line, p.park, { hAt, wetAt, rand: roll });
    BERMS.push(...berms); JUMPS.push(...jumps);
    for (const line of pads) pieces.push({ k: 'dirt', w: 1.7, n: '', groomed: true, line });
  }
}
// Each jump sits on a patch of bare dirt as wide as it is (an unnamed path, so it shows and rides as dirt).
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });
// Boulders strewn over the slickrock, and piled at the foot of the big mesa.
const nearPath = (x, z, r) => PATHS.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
for (let n = 0; n < 580; n++) {
  const p = [-1000 + rand() * 760, 230 + rand() * 770], [x, z] = at(p), r = 0.6 + rand() ** 2 * 2.2;
  if (insidePoly(...p, MESA_ZONE) && !nearPath(x, z, r + 3) && !wetAt(x, z)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.8).toFixed(2)]);
}

// ---------- open land and planted trees ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
// The Baldy Express: a chairlift from Baldy Road, north of town, to Old Baldy's summit.
const LIFT_BOTTOM = at([-297, 102]).map(Math.round), LIFT_TOP = at(BALDY).map(Math.round);
// A lift's end on a path: the point of that path nearest to where the plan has it.
const onPath = (name, x, z) => { const p = at([x, z]); return PATHS.filter(q => q.n === name).flatMap(q => q.line).reduce((a, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? q : a).map(Math.round); };
// More lifts (Finn, 2026-12-20: "more chairlifts for hills, maybe chairlifts, gondolas, etc."), each from a path at the foot of a
// big climb to a path at its top. `late`: nothing else on the map is laid round them (no meadow ribbon here), so no stash, sprint
// or tree moved; world.js clears the trees under their lines once everything is placed (clearLiftLines).
const MORE_LIFTS = [
  { name: 'Westside Chair', from: onPath('Westside Road', -652, 111), to: onPath('Baldy Road', -505, -540), top: 'Old Baldy', late: true },                  // Westside Road up Baldy's west face
  { name: 'Skyline Gondola', from: onPath('Bear Gully', 209, -69), to: onPath('Skyline Trail', 128, -769), kind: 'gondola', top: 'the Skyline', late: true },   // Bear Gully up to the Skyline Trail
  { name: 'Cathedral Chair', from: onPath('Cathedral Path', 602, -388), to: onPath('Skyline Trail', 547, -756), top: 'the Skyline', late: true },               // Cathedral Path up to the Skyline's east end
];
const OPEN = [
  { t: 'meadow', n: 'Paradise', p: blob(...TOWN, 130, 105, 0.2, 40) },
  { t: 'meadow', n: 'The Dirt Lab', p: blob(LAB[0] + 45, lab(170), 105, 115, 0.15, 41) },
  { t: 'meadow', n: 'Baldy summit', p: blob(...BALDY, 120, 105, 0.25, 42).map(at) },
  { t: 'sparse', n: 'Baldy shoulders', p: blob(BALDY[0] + 20, BALDY[1] + 20, 300, 260, 0.2, 43).map(at) },
  { t: 'sparse', n: 'The Spine', p: ribbon(SPINE, 45, 64).map(at) },
  { t: 'meadow', n: 'Lowlands', p: blob(250, 740, 380, 230, 0.2, 44).map(at) },
  { t: 'meadow', n: 'Lowlands', p: blob(-120, 620, 150, 120, 0.2, 45).map(at) },
  { t: 'meadow', n: 'Bluebird beach', p: blob(LAKE.c[0], LAKE.c[1] - 40, LAKE.rx + 70, LAKE.rz + 40, 0.1, 46).map(at) },
  { t: 'slickrock', n: 'Red Mesa', p: MESA_ZONE.map(at) },
  { t: 'marsh', n: 'Cattail Marsh', p: blob(-790, -20, 120, 95, 0.4, 47).map(at) },
  { t: 'marsh', n: 'Cattail Marsh', p: blob(-880, 70, 60, 50, 0.4, 49).map(at) },
  { t: 'sparse', n: 'Cattail Marsh', p: blob(-800, 0, 240, 200, 0.3, 48).map(at) },
  { t: 'meadow', n: 'Baldy Express', p: ribbon([LIFT_BOTTOM, LIFT_TOP], 7, 0) },
];
// The island keeps its woods; the beach outline must not clear them.
const TREES = [];
const clearOf = (x, z, gap) => !wetAt(x, z) && !nearPath(x, z, gap) && Math.hypot(x - TOWN[0], z - TOWN[1]) > 60;
// Hedgerows along the farm lanes, an orchard, junipers on the mesa, and the giant pines of Cathedral Grove.
for (const p of PATHS.filter(p => ['Farm Road', 'Orchard Lane'].includes(p.n))) {
  const s = along(p.line);
  for (let i = 0, next = 0; i < p.line.length; i++) {
    if (s[i] < next) continue;
    next = s[i] + 7 + rand() * 5;
    if (noise(s[i], 0, 60, 50) < 0.35) continue;            // gaps in the hedge
    const hd = headingAt(p.line, i);
    for (const side of [-1, 1]) {
      const x = p.line[i][0] + Math.cos(hd) * side * (p.w + 4), z = p.line[i][1] - Math.sin(hd) * side * (p.w + 4);
      if (clearOf(x, z, 2.5)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.9 + rand() * 0.6).toFixed(2), 1]);
    }
  }
}
const ORCHARD = at([345, 760]).map(Math.round);
for (let a = 0; a < 9; a++) for (let b = 0; b < 6; b++) {
  const x = ORCHARD[0] + a * 9 + rand(), z = ORCHARD[1] + b * 8 + rand();
  if (clearOf(x, z, 3)) TREES.push([x, z, 0.8, 1]);
}
for (let n = 0; n < 1030; n++) {
  const p = [-1000 + rand() * 760, 230 + rand() * 770], [x, z] = at(p);
  if (insidePoly(...p, MESA_ZONE) && Math.hypot(p[0] - BIG_MESA_C[0], p[1] - BIG_MESA_C[1]) > 130 && rand() < 0.5 && clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.5 + rand() * 0.45).toFixed(2), 0]);
}
const GROVE = at([520, -420]);
for (let n = 0; n < 14; n++) {
  const a = rand() * Math.PI * 2, r = 12 + rand() * 45, x = GROVE[0] + Math.cos(a) * r, z = GROVE[1] + Math.sin(a) * r;
  if (clearOf(x, z, 4)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(3 + rand() * 0.9).toFixed(2), 0]);
}
// Two rows of pines on the bare Skyline by its camp, wide enough apart to hang a hammock between.
for (let n = 0; n < 8; n++) {
  const x = 515 + (n % 4) * 4.4, z = -602 + Math.floor(n / 4) * 5;
  if (clearOf(x, z, 3)) TREES.push([+(x + rand() * 0.6).toFixed(1), +(z + rand() * 0.6).toFixed(1), +(0.8 + rand() * 0.3).toFixed(2), 0]);
}
// The Baldy Express has a mid station where the park crosses under it: its level pad would swallow a jump there.
for (let i = JUMPS.length - 1; i >= 0; i--) if (Math.hypot(JUMPS[i][0] - (LIFT_BOTTOM[0] + LIFT_TOP[0]) / 2, JUMPS[i][1] - (LIFT_BOTTOM[1] + LIFT_TOP[1]) / 2) < 26) JUMPS.splice(i, 1);

// ---------- the game's places ----------
const spot = (x, z) => at([x, z]).map(Math.round), ISLE_HUT = [Math.round(ISLE[0]), Math.round(ISLE[1] + 18)];
const PLACES = {
  town: TOWN, townFlat: 45, snug: 0.75,
  buildings: [
    { x: TOWN[0] - 20, z: TOWN[1] - 14, w: 16, d: 12, h: 5, color: 0x4f8fa8 },     // the bike co-op
    { x: TOWN[0] + 8, z: TOWN[1] - 12, w: 12, d: 10, h: 4.5, color: 0xe2c35a },   // café
    { x: TOWN[0] - 20, z: TOWN[1] + 14, w: 14, d: 10, h: 5, color: 0xb5533c },     // general store
    { x: TOWN[0] + 10, z: TOWN[1] + 13, w: 10, d: 9, h: 4.5, color: 0xe8dcc0 },
    { x: TOWN[0] + 30, z: TOWN[1] - 16, w: 4, d: 4, h: 14, color: 0x9aa0a6 },      // the water tower: you can see it from the hills
  ],
  coop: { name: 'Paradise Cyclery', x: TOWN[0] - 20, z: TOWN[1] - 5, door: inTown(-20, -8), face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  sheds: [
    ['Summit Hut', -355, -411, false, ['bars', 'grips', 'saddle'], true, false],
    ['Mesa Trading Post', ...spot(-430, 480), false, ['tyres', 'pedals', 'cargo'], false, true],
    ['Heron Island Boathouse', ...ISLE_HUT, true, ['hubs', 'frame', 'bars']],
    ['Dark Hollow Lean-to', ...spot(470, -330), true, ['drivetrain', 'tyres', 'brakes']],
    ['Lakeside Kiosk', ...spot(775, 300), false, ['grips', 'pedals', 'cargo'], true, false],
    ['Marsh Shack', ...spot(-900, -110), true, ['cargo', 'tyres', 'hubs']],
    ['Farm Stand', ...spot(400, 700), false, ['saddle', 'bars', 'grips'], true, true],
    ['Dirt Lab Container', LAB[0] + 30, lab(240), false, ['pedals', 'brakes', 'drivetrain']],
    ['Ridge Bivvy', ...spot(390, -790), true, ['frame', 'saddle', 'hubs']],
  ],
  spawn: { x: TOWN[0] - 6, z: TOWN[1] - 1, heading: Math.PI / 2 },    // outside the Cyclery, facing east down Main Street
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  lifts: [{ name: 'Baldy Express', from: LIFT_BOTTOM, to: LIFT_TOP }, ...MORE_LIFTS],
  hides: [[...inTown(-24, -22.5), 'behind the Cyclery'], [...inTown(-20, 21.5), 'behind the general store'], [...inTown(32, -21.5), 'under the water tower']],
};

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const out = {
  name: 'Paradise Valley', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  places: { ...PLACES, town: TOWN },
  credit: 'Paradise Valley: a made-up valley.',
};
writeFileSync(new URL('../src/paradise.js', import.meta.url), '// Generated by tools/build_paradise.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/paradise.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${JUMPS.length} jumps, ${BERMS.length} berms, ${ROCKS.length} rocks, ${TREES.length} planted trees. Ground ${(H.reduce((a, b) => Math.max(a, b), 0) - lo).toFixed(0)} m from lowest to highest.`);
