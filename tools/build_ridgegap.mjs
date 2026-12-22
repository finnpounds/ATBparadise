// Builds src/ridgegap.js: Ridge and Gap, a made-up 1.5 km square of old New England mill country.
// Run from the game folder:  node tools/build_ridgegap.mjs
// Same kind of data as tools/build_paradise.mjs writes, and much of the same machinery (copied from
// it: noise, shapes, the path router). Everything comes from fixed seeds, so a rerun gives the same world.
//
// The idea: three long ridges with a valley between each pair, and fewer, bigger places with quiet
// woods between them, so getting somewhere is a ride.
//   Hogback (north): the big ridge. A ski hill on its south face with a chairlift you can ride up,
//     a tote road to pedal up, and the Lift Line (tables) and Racer's Edge (the fall line) down.
//     The Backside Loop and the giant white pines of Cathedral Pines are over the top.
//   Mill Valley: the town of Gap Mills on the Sawmill River, the old mill, the depot. Kettle Brook
//     comes down a ravine off Hogback.
//   The rail trail: an old railway grade, never steeper than 1.2%, the length of the map. It cuts
//     through spurs, crosses Kettle Brook's ravine on the High Fill, and runs through the Water Gap.
//   Long Mountain (middle): cut to the valley floor by the Water Gap, where the river, the road and the
//     railway squeeze through, and dipped at the Notch. A sugarbush and cellar holes on its north side.
//   The Bottomlands (south valley): hayfields, a chain of beaver ponds, the farm stand by Mill Bridge.
//   Ledge Ridge (south): bare granite along the crest, a fire tower, and the flooded quarry.
// Old stone walls wander through the low woods, gapped where the trails go through.
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';
import { squeeze } from './squeeze.mjs';

// The map was laid out 2 km across and drawn in to 1.5 (Finn, 2026-12-22): the places below are still where the 2 km plan has them, and
// `at` puts them on the ground (squeeze.mjs). The long quiet valleys east and west come in most, the ski hill and town least. Heights are STAND of the plan's.
const { at, plan } = squeeze(
  [[-990, -742], [-560, -506], [-20, -20], [290, 212], [560, 468], [990, 742]],
  [[-990, -742], [-910, -690], [-660, -540], [-250, -191], [-60, -1], [450, 346], [600, 466], [860, 648], [990, 742]]);
const STAND = 0.8;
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
let seed = 1987;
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

// ---------- the land ----------
// Three ridges run east to west across the square, with a valley between each pair.
const HOG_PLAN = [[-1060, -650, 112], [-700, -672, 132], [-250, -628, 150], [150, -600, 146], [550, -590, 122], [1060, -560, 88]];
const LONG_PLAN = [[-1060, 190, 66], [-600, 200, 76], [-200, 186, 82], [150, 200, 78], [600, 206, 74], [1060, 190, 62]];
const LEDGE_PLAN = [[-1060, 852, 58], [-500, 842, 70], [0, 832, 64], [450, 842, 76], [1060, 832, 58]];
const HOG = meander(HOG_PLAN.map(p => [p[0], p[1]]), 26, 62), LONG = meander(LONG_PLAN.map(p => [p[0], p[1]]), 18, 63), LEDGE = meander(LEDGE_PLAN.map(p => [p[0], p[1]]), 16, 64);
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
const CREST = LEDGE.map(at);
const crestOf = (plan, x) => { let k = 0; while (k < plan.length - 2 && plan[k + 1][0] < x) k++; const u = clamp((x - plan[k][0]) / (plan[k + 1][0] - plan[k][0])); return plan[k][2] + (plan[k + 1][2] - plan[k][2]) * sstep(u); };
const HOG_Z = zLine(HOG), LONG_Z = zLine(LONG), LEDGE_Z = zLine(LEDGE);
const GAP_X = 385, NOTCH_X = -480;
const SKI = { x0: -500, x1: -20, z0: -660, z1: -250 };   // the ski hill: a smooth slope, steep at the top and easing out at the base
const inSki = (x, z) => sstep((x - SKI.x0) / 160) * sstep((SKI.x1 - x) / 160) * sstep((z - SKI.z0) / 60) * sstep((SKI.z1 - z) / 60);
// A ridge: steep sides and a rounded top, with spurs and gullies down its flanks.
function ridge(x, z, line, plan, sigma, sd, smooth = 0) {
  const d = Math.abs(z - line(x)), crest = crestOf(plan, x) + 8 * (fbm(x, z, 140, sd) - 0.5), s = sigma * (0.8 + 0.4 * noise(x, z, 300, sd + 1));
  const f = Math.exp(-Math.pow(d / s, 2.4));
  const spur = ((1 - Math.abs(2 * fbm(x, z, 130, sd + 2) - 1)) - 0.5) * (1 - smooth);
  return crest * f * (1 + 0.45 * spur * 4 * f * (1 - f));
}
const land = (x, z) => STAND * planLand(...plan(x, z));
function planLand(x, z) {
  // The valley floors fall gently to the east, where the river leaves.
  let h = 16 - 0.0045 * x - 0.002 * z + 6 * (fbm(x, z, 400, 1) - 0.5) + 2.5 * (fbm(x, z, 90, 2) - 0.5) + 1.2 * (noise(x, z, 26, 3) - 0.5);
  let hog = ridge(x, z, HOG_Z, HOG_PLAN, 320, 10);
  const ski = inSki(x, z);
  if (ski > 0) { const zc = HOG_Z(x), t = clamp((z - zc) / (-250 - zc)); hog = hog * (1 - ski) + crestOf(HOG_PLAN, x) * Math.pow(1 - t, 1.7) * ski; }
  // Long Mountain: cut to the valley floor at the Water Gap, and dipped to a saddle at the Notch.
  const long = ridge(x, z, LONG_Z, LONG_PLAN, 170, 20) * (1 - 0.97 * Math.exp(-(((x - GAP_X) / 75) ** 2))) * (1 - 0.6 * Math.exp(-(((x - NOTCH_X) / 60) ** 2)));
  // Ledge Ridge: lower and blockier, stepped where the granite breaks into ledges.
  let ledge = ridge(x, z, LEDGE_Z, LEDGE_PLAN, 140, 30);
  const step = 3.2, v = ledge / step, k = Math.floor(v);
  const w = 0.6 * sstep((ledge - 22) / 25);
  ledge = ledge * (1 - w) + w * (k + sstep((v - k - 0.7) / 0.3)) * step;
  return h + Math.max(hog, long, ledge);
}

// ---------- water ----------
// The Sawmill River runs east down the Mill Valley, turns south through the Water Gap, and leaves
// east along the Bottomlands. Kettle Brook falls off Hogback in a ravine; Beaver Brook wanders the
// Bottomlands through a chain of beaver ponds.
const RIVER = meander([[-1010, -70], [-700, -100], [-400, -78], [-150, -98], [100, -86], [290, -72], [378, -40], [392, 100], [378, 250], [398, 380], [470, 470], [690, 530], [1010, 520]].map(at), 18, 70);
const KETTLE = meander([[95, -660], [125, -520], [160, -390], [188, -280], [212, -175], [232, -92]].map(at), 8, 71);
const BEAVER = meander([[-1010, 572], [-740, 552], [-440, 530], [-160, 510], [140, 504], [400, 478], [468, 474]].map(at), 12, 72);
const QUARRY = at([470, 740]).map(Math.round), QPIT = blob(...QUARRY, 60, 42, 0.15, 25, 48);
// The railway, laid out first so the water and paths know where it runs.
const RAIL = resample(chaikin([[-1004, -252], [-650, -244], [-330, -222], [-60, -230], [150, -268], [290, -238], [420, -150], [446, -10], [440, 160], [446, 300], [510, 430], [640, 580], [800, 615], [1004, 622]].map(at), 4), 3);

// A river's bed falls along it, never rising, and ends at `end`.
function bedOf(line, end, drop) {
  const pts = resample(line, 4), out = [];
  const top = land(...pts[0]) - 2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, land(...p) - 2.5, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const riverBed = bedOf(RIVER, 2, 0);
// Brooks end where they meet the river's bed.
const riverAt = (x, z) => riverBed(polyDist(x, z, RIVER).s);
const NEAR = new Map([[RIVER, nearLine(RIVER, 125)], [KETTLE, nearLine(KETTLE, 45)], [BEAVER, nearLine(BEAVER, 75)]]);
const kettleBed = bedOf(KETTLE, riverAt(...KETTLE[KETTLE.length - 1]) + 0.2, 0);
const beaverBed = bedOf(BEAVER, riverAt(...BEAVER[BEAVER.length - 1]) + 0.2, 0);
const BEAVER_PONDS = [[-735, 552, 38, 25], [-440, 530, 48, 29], [-150, 510, 36, 25]].map(at).map(([x, z, rx, rz], i) => ({ poly: blob(x, z, rx, rz, 0.25, 80 + i, 36), level: beaverBed(polyDist(x, z, BEAVER).s) + 1.4 }));

const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  let h = land(x, z);
  // Each stream's valley: a gentle floor either side of its bed. Kettle Brook's is a narrow ravine.
  for (const [line, bed, wide, power] of [[RIVER, riverBed, 75, 2], [KETTLE, kettleBed, 26, 1.2], [BEAVER, beaverBed, 45, 2]]) {
    const c = NEAR.get(line)(x, z);
    if (c.d < wide * 1.6) {
      const floor = bed(c.s) + 1.1 + (c.d / wide) ** power * 6, head = sstep(c.s / 80);
      h = Math.min(h, h + (floor - h) * head * (1 - sstep(c.d / (wide * 1.6))));
    }
  }
  H[j * COLS + i] = Math.max(0.5, h);
}
const WATER = [];
const nearRail = (x, z, r) => polyDist(x, z, RAIL).d < r;   // (used for a few hundred points only)
for (const [line, bed, name, half, from, deep] of [[RIVER, riverBed, 'Sawmill River', 6.5, 0, false], [KETTLE, kettleBed, 'Kettle Brook', 2.6, 150, false], [BEAVER, beaverBed, 'Beaver Brook', 3, 60, false]]) {
  for (const p of pools(line, bed, from)) {
    if (name === 'Kettle Brook' && p.seg.some(q => nearRail(...q, 26))) continue;     // the brook runs under the railway in a culvert
    if (name === 'Beaver Brook' && BEAVER_PONDS.some(b => p.seg.some(q => insidePoly(...q, b.poly)))) continue;
    const poly = ribbon(p.seg, half);
    WATER.push({ n: name, y: +p.level.toFixed(2), poly, deep });
    carve(poly, () => p.level - 0.9, 1.5, p.level + 0.25);
  }
}
for (const b of BEAVER_PONDS) {
  carve(b.poly, (x, z) => b.level - 0.4 - 1.2 * sstep(edgeDist(x, z, b.poly) / 10), 4, b.level + 0.3);
  WATER.push({ n: 'Beaver Ponds', y: +b.level.toFixed(2), poly: b.poly });
}
// The quarry: a pit cut square into the ridge's flank, flooded nine metres below its rim, with a
// ramp of spoil down to the water on its north side, where people swim.
const QRIM = Math.min(...QPIT.map(p => land(...p))), QLEVEL = QRIM - 9;
carve(QPIT, () => QLEVEL - 1.5, 0, 0);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  if (Math.abs(x - QUARRY[0]) > 140 || Math.abs(z - QUARRY[1]) > 140 || insidePoly(x, z, QPIT)) continue;
  const e = edgeDist(x, z, QPIT), k = j * COLS + i;
  if (e < 14) H[k] = Math.max(H[k], QRIM + 0.5 - e * 0.05);                         // a level rim of bare rock
  const ramp = 1 - sstep((Math.abs(x - (QUARRY[0] - 10)) - 7) / 6);                   // the spoil ramp, 14 m wide
  if (ramp > 0 && z < QUARRY[1] - 20 && e < 48) H[k] = H[k] + (QLEVEL + 0.4 + e * 0.2 - H[k]) * ramp;
}
WATER.push({ n: 'Quarry Pond', y: +QLEVEL.toFixed(2), poly: QPIT, deep: true });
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


// The town is its real size, so its places are so far from its middle; so is the jump line in the hayfield.
const TOWN = at([-60, -180]).map(Math.round), inTown = (dx, dz) => [TOWN[0] + dx, TOWN[1] + dz], HAY = at([85, 412]).map(Math.round);

// ---------- the railway ----------
// An old railway grade, now a rail trail: it never climbs more than 1.2%, so it cuts through the
// spurs and crosses Kettle Brook's ravine on a tall earth fill (the High Fill).
const RAIL_S = along2(RAIL), RAIL_G = 0.012;
const railProfile = (() => {
  const raw = RAIL.map(p => hAt(...p) + 0.4), n = raw.length, win = 8;      // smoothed over 24 m either side, then held to the grade
  let p = raw.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - win); k <= Math.min(n - 1, i + win); k++) { s += raw[k]; c++; } return s / c; });
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < n; i++) p[i] = clamp(p[i], p[i - 1] - RAIL_G * 3, p[i - 1] + RAIL_G * 3);
    for (let i = n - 2; i >= 0; i--) p[i] = clamp(p[i], p[i + 1] - RAIL_G * 3, p[i + 1] + RAIL_G * 3);
  }
  return p;
})();
function along2(line) { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; }
// The depot at Gap Mills stands on a level platform beside the line, 10 m north of it.
const DEPOT_I = (() => { let best = [Infinity, 0]; RAIL.forEach((p, i) => { const d = Math.hypot(p[0] - TOWN[0] - 40, p[1] - TOWN[1] + 50); if (d < best[0]) best = [d, i]; }); return best[1]; })();
const depot = (() => { const i = DEPOT_I, [x, z] = RAIL[i], a = Math.atan2(RAIL[i + 1][0] - RAIL[i - 1][0], RAIL[i + 1][1] - RAIL[i - 1][1]); const nx = Math.cos(a), nz = -Math.sin(a), s = nz < 0 ? 1 : -1; return [x + nx * 10 * s, z + nz * 10 * s]; })();
{
  const R = 40, best = new Float32Array(COLS * COLS).fill(Infinity), prof = new Float32Array(COLS * COLS);
  RAIL.forEach(([x, z], n) => {
    for (let dj = -R / CELL; dj <= R / CELL; dj++) for (let di = -R / CELL; di <= R / CELL; di++) {
      const i = Math.round((x + HALF) / CELL) + di, j = Math.round((z + HALF) / CELL) + dj;
      if (i < 0 || j < 0 || i >= COLS || j >= COLS) continue;
      const k = j * COLS + i, d = Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z);
      if (d < best[k]) { best[k] = d; prof[k] = railProfile[n]; }
    }
  });
  for (let k = 0; k < H.length; k++) {
    if (best[k] > R) continue;
    const i = k % COLS, j = Math.floor(k / COLS), x = i * CELL - HALF, z = j * CELL - HALF;
    const bed = Math.hypot(x - depot[0], z - depot[1]) < 24 ? 17 : 4;          // wide enough for the depot's platform
    const d = best[k], y = prof[k], over = Math.max(0, d - bed);
    if (d <= bed) H[k] = y;
    else H[k] = Math.max(Math.min(H[k], y + over * 1.1), y - over * 0.6);     // cut banks at 48 degrees, fill slopes at 31
  }
}
// Level plots for the buildings away from town: [x, z, radius].
const PLOTS = [];
function plot(x, z, r) {
  const y = hAt(x, z);
  PLOTS.push([x, z, r]);
  for (let j = Math.floor((z - r - 20 + HALF) / CELL); j <= Math.ceil((z + r + 20 + HALF) / CELL); j++) for (let i = Math.floor((x - r - 20 + HALF) / CELL); i <= Math.ceil((x + r + 20 + HALF) / CELL); i++) {
    if (i < 0 || j < 0 || i >= COLS || j >= COLS) continue;
    const k = j * COLS + i, t = sstep((r + 20 - Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z)) / 20);
    H[k] += (y - H[k]) * t;
  }
}
const [LODGE, LIFT_BOTTOM, LIFT_TOP, TOWER] = [[-285, -300], [-238, -350], [-236, -600], [760, 842]].map(p => at(p).map(Math.round));
const MILL = inTown(80, 52);
plot(...LODGE, 16);
plot(...MILL, 12);            // the old mill, by the river
plot(...TOWER, 8);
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
// singletrack. pace: sprint par speed in m/s.
// The Quarry Rim goes round the pit a few metres back from the edge, all but the north side, where the ramp goes down.
const QUARRY_RIM = (() => {
  const c = QUARRY, ring = QPIT.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 + 8 / d), c[1] + (z - c[1]) * (1 + 8 / d)]; });
  const a = p => (Math.atan2(p[1] - c[1], p[0] - c[0]) + 2 * Math.PI + Math.PI / 2) % (2 * Math.PI);   // 0 at due north, clockwise
  return resample(chaikin(ring.filter(p => a(p) > 0.55 && a(p) < 2 * Math.PI - 0.55).sort((p, q) => a(p) - a(q)), 2), 3);
})();
const PATHS_SPEC = [
  { n: 'Rail Trail', k: 'gravel', w: 2.2, line: RAIL, pace: 10 },
  { n: 'Main Street', k: 'road', w: 3.2, g: 0.06, via: [[-170, -180], [-60, -180], [50, -180]].map(at), straight: true },
  { n: 'West Valley Road', k: 'road', w: 3.0, g: 0.06, via: [[-170, -180], [-330, -160], [-520, -150], [-760, -150], [-990, -160]].map(at) },
  { n: 'Gap Road', k: 'road', w: 3.0, g: 0.08, via: [...[[50, -180], [180, -165]].map(at), [62, -84], ...[[318, -30], [328, 60], [322, 200], [330, 330], [300, 455]].map(at)] },   // one long switchback down to the river, east of the church
  { n: 'Bottom Road', k: 'gravel', w: 2.2, g: 0.07, via: [[-990, 470], [-700, 468], [-400, 455], [-100, 450], [300, 455], [460, 452], [620, 440], [800, 462], [990, 455]].map(at), pace: 10 },
  { n: 'Notch Road', k: 'gravel', w: 2.0, g: 0.08, via: [[-480, -150], [-486, -60], [-480, 60], [-482, 190], [-470, 330], [-460, 455]].map(at), pace: 6 },
  { n: 'Ski Area Road', k: 'road', w: 2.6, g: 0.1, via: [[-170, -180], [-220, -240], [-250, -288]].map(at) },
  { n: 'Tote Road', k: 'gravel', w: 2.0, g: 0.09, via: [[-220, -242], [-190, -300], [-160, -420], [-140, -520], [-236, -592]].map(at), pace: 4.5 },
  { n: 'Lift Line', k: 'dirt', w: 1.4, g: 0.17, groomed: true, via: [[-236, -592], [-300, -530], [-262, -460], [-320, -400], [-215, -305]].map(at), wiggle: 2, pace: 8.5, jumps: true, park: 'berms' },
  { n: "Racer's Edge", k: 'dirt', w: 1.1, g: 0.34, via: [[-246, -600], [-335, -560], [-372, -470], [-380, -380], [-335, -322]].map(at), pace: 9 },
  { n: 'Hogback Ridge Trail', k: 'dirt', w: 1.1, g: 0.16, via: [[-990, -660], [-700, -670], [-450, -645], [-240, -606], [0, -612], [150, -600], [400, -590], [700, -585], [990, -565]].map(at), wiggle: 2, pace: 7 },
  { n: 'Backside Loop', k: 'dirt', w: 1.0, g: 0.16, via: [[-560, -655], [-640, -790], [-520, -900], [-330, -860], [-250, -740], [-245, -612]].map(at), wiggle: 3, pace: 7, gardens: true },
  { n: 'Kettle Brook Trail', k: 'dirt', w: 1.0, g: 0.2, via: [[150, -600], [112, -520], [150, -400], [176, -300], [205, -140]].map(at), wiggle: 2, ford: true, pace: 7, gardens: true },
  { n: 'Water Gap Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[470, -165], [540, -40], [512, 100], [540, 230], [500, 350], [520, 445]].map(at), wiggle: 2, pace: 7, gardens: true },
  { n: 'Long Mountain Trail', k: 'dirt', w: 1.1, g: 0.16, via: [[-990, 195], [-750, 200], [-482, 190], [-250, 186], [0, 190], [200, 200], [322, 200]].map(at), wiggle: 2, pace: 7.5 },
  { n: 'Gap Ridge Trail', k: 'dirt', w: 1.1, g: 0.16, via: [[448, 220], [600, 205], [800, 200], [990, 190]].map(at), wiggle: 2, pace: 7.5 },
  { n: 'Sugarbush Trail', k: 'dirt', w: 1.1, g: 0.15, via: [[50, -180], [52, -150], [20, -100], [-30, 0], [-55, 85], [-90, 190], [-120, 320], [-100, 450]].map(at), wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Cellar Hole Loop', k: 'dirt', w: 1.0, g: 0.16, via: [[-330, -160], [-340, -80], [-380, 20], [-260, 80], [-170, 10], [-220, -70], [-250, -165]].map(at), wiggle: 3, ford: true, pace: 7 },
  { n: 'Beaver Meadow Path', k: 'dirt', w: 1.1, g: 0.12, via: [[-990, 520], [-780, 600], [-560, 545], [-440, 590], [-300, 525], [-150, 555], [0, 500], [150, 452]].map(at), wiggle: 2, ford: true, pace: 7.5 },
  { n: 'Hayfield Line', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: [[HAY[0] - 125, HAY[1]], [HAY[0] + 125, HAY[1]]], straight: true },
  { n: 'Quarry Road', k: 'gravel', w: 2.0, g: 0.08, via: [[300, 455], [340, 580], [400, 630]].map(at).concat([[QUARRY[0] - 10, QUARRY[1] - 98]]) },
  { n: 'Quarry Rim', k: 'rock', w: 1.3, g: 0.2, line: QUARRY_RIM },
  { n: 'Ledge Ridge Trail', k: 'rock', w: 1.4, g: 0.2, via: [[-990, 850], [-700, 845], [-400, 840], [-100, 834], [200, 836], [470, 845], [700, 850], [990, 832]].map(at), pace: 8 },
  { n: 'Fire Tower Road', k: 'gravel', w: 2.0, g: 0.09, via: [[800, 462], [790, 600], [775, 740], [760, 830]].map(at) },
  // Hogback Bike Park (tools/bikepark.mjs): Freight Train, a jump line down the open slope east of the Hogback
  // Double, berming every turn; the Lift Line west of it keeps its tables and gets berms too. Laid last, so every
  // trail before it keeps its line.
  { n: 'Freight Train', k: 'dirt', w: 1.5, g: 0.25, groomed: true, via: zigzag(at([-226, -592]), at([-226, -356]), 90, 5, -56), wiggle: 1, pace: 9, park: 'jump' },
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

const JUMPS = [], ROCKS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// How much the path turns over the `span` metres either side of point i, in radians.
const bend = (line, i, span) => { const n = Math.ceil(span / 3); let t = 0; for (let k = Math.max(2, i - n); k < Math.min(line.length - 2, i + n); k++) t += Math.abs(((headingAt(line, k + 1) - headingAt(line, k) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t; };
// The Hayfield Line: a jump line across the flat Bottomlands hayfield, four tables growing in size and
// a drop to finish. Ridden east.
[[20, 12, 0.8], [58, 14, 1.1], [100, 16, 1.4], [146, 18, 1.7]].forEach(([x, len, h]) => JUMPS.push([HAY[0] - 85 + x, HAY[1], Math.PI / 2, len, h, 'table']));
JUMPS.push([HAY[0] + 103, HAY[1], Math.PI / 2, 9, 1.3, 'drop']);
for (const p of PATHS.filter(p => p.jumps)) {        // tables on the straight, gently downhill bits
  const s = along(p.line);
  let next = 60;
  for (let i = 4; i < p.line.length - 15; i++) {   // none in the last 45 m, where the trail runs out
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
  const roll = dice(1966);
  for (const p of PATHS.filter(p => p.park)) {
    const { berms, jumps, pads } = bikePark(p.line, p.park, { hAt, wetAt, rand: roll });
    BERMS.push(...berms); JUMPS.push(...jumps);
    for (const line of pads) pieces.push({ k: 'dirt', w: 1.7, n: '', groomed: true, line });
  }
}
// Each jump sits on a patch of bare dirt as wide as it is (an unnamed path, so it shows and rides as dirt).
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });

// The stone walls: old farm walls wandering through the woods of the valleys and low
// slopes, gapped wherever a path goes through. Low enough to hop.
const nearPath = (x, z, r) => PATHS.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
for (let n = 0, walls = 0; n < 400 && walls < 26; n++) {
  let x = -712 + rand() * 1424, z = -360 + rand() * 970, a = rand() * Math.PI * 2;
  if (hAt(x, z) > 48 || Math.hypot(x - TOWN[0], z - TOWN[1]) < 170 || wetAt(x, z) || insidePoly(x, z, QPIT)) continue;
  walls++;
  const len = 80 + rand() * 160;
  let laid = 0, gap = 0;
  for (let s = 0; s < len; s += 0.8) {
    a += (noise(s, n, 40, 90) - 0.5) * 0.06;
    x += Math.sin(a) * 0.8; z += Math.cos(a) * 0.8;
    if (Math.abs(x) > HALF - 10 || Math.abs(z) > HALF - 10 || wetAt(x, z) || hAt(x, z) > 56) break;
    if (gap > 0) { gap -= 0.8; continue; }
    if (noise(s, n, 30, 91) < 0.12) { gap = 3; continue; }                      // a fallen-down stretch
    if (nearPath(x, z, 2.5)) continue;
    ROCKS.push([+x.toFixed(2), +z.toFixed(2), 0.42, +(0.32 + rand() * 0.14).toFixed(2)]);
    laid++;
  }
}
// The quarry's blocks: big squared stones left lying round the rim and on the spoil.
for (let n = 0; n < 160; n++) {
  const ang = rand() * Math.PI * 2, r = 70 + rand() * 50, x = QUARRY[0] + Math.cos(ang) * r, z = QUARRY[1] + Math.sin(ang) * r * 0.8;
  if (!wetAt(x, z) && !nearPath(x, z, 3) && !insidePoly(x, z, QPIT)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +(0.7 + rand() * 0.9).toFixed(2), +(0.6 + rand() * 0.9).toFixed(2)]);
}
// Granite boulders along Ledge Ridge.
for (let n = 0; n < 420; n++) {
  const x = -735 + rand() * 1470, z = 575 + rand() * 130, r = 0.6 + rand() ** 2 * 2;
  if (polyDist(x, z, CREST).d < 50 && !nearPath(x, z, r + 3) && !wetAt(x, z)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.5).toFixed(2)]);
}

// ---------- open land and planted trees ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const pathLine = name => PATHS.find(p => p.n === name).line;
const patch = (x, z, rx, rz, ...rest) => blob(...at([x, z]), rx * 0.75, rz * 0.85, ...rest);
const OPEN = [
  { t: 'meadow', n: 'Gap Mills', p: blob(...TOWN, 160, 110, 0.2, 40) },
  { t: 'meadow', n: 'Mill Valley', p: patch(-760, -110, 200, 70, 0.3, 41) },
  { t: 'meadow', n: 'Mill Valley', p: patch(120, -110, 110, 55, 0.3, 42) },
  // The ski hill: open trails down the fall line, the lift line, a clearing at the top and the base.
  { t: 'meadow', n: 'Hogback ski area', p: ribbon(resample(pathLine('Lift Line'), 6), 16, 0) },
  { t: 'meadow', n: 'Hogback ski area', p: ribbon(resample(pathLine("Racer's Edge"), 6), 13, 0) },
  { t: 'meadow', n: 'Hogback ski area', p: ribbon([LIFT_BOTTOM, LIFT_TOP], 7, 0) },
  { t: 'meadow', n: 'Hogback summit', p: blob(...LIFT_TOP, 55, 40, 0.2, 43) },
  { t: 'meadow', n: 'Hogback base', p: patch(-270, -315, 75, 45, 0.2, 44) },
  { t: 'sparse', n: 'Hogback', p: ribbon(HOG.map(at), 34, 65) },
  // The Bottomlands: hayfields and pasture along the valley floor.
  { t: 'meadow', n: 'Bottomlands', p: patch(-600, 430, 220, 50, 0.3, 45) },
  { t: 'meadow', n: 'Bottomlands', p: patch(80, 430, 200, 55, 0.3, 46) },
  { t: 'meadow', n: 'Bottomlands', p: patch(700, 420, 220, 45, 0.3, 47) },
  { t: 'meadow', n: 'Bottomlands', p: patch(780, 560, 160, 40, 0.3, 48) },
  { t: 'marsh', n: 'Beaver Meadow', p: patch(-735, 552, 80, 48, 0.35, 49) },
  { t: 'marsh', n: 'Beaver Meadow', p: patch(-440, 530, 90, 52, 0.35, 50) },
  { t: 'marsh', n: 'Beaver Meadow', p: patch(-150, 510, 70, 44, 0.35, 51) },
  { t: 'meadow', n: 'Long Mountain', p: patch(NOTCH_X, 195, 60, 50, 0.3, 52) },
  // Bare granite: the crest of Ledge Ridge, and the quarry floor round the pit.
  { t: 'slickrock', n: 'Ledge Ridge', p: ribbon(resample(CREST, 6), 28, 66) },
  { t: 'slickrock', n: 'The Quarry', p: blob(QUARRY[0] - 5, QUARRY[1] - 8, 95, 78, 0.15, 53) },
  { t: 'meadow', n: 'Fire Tower', p: blob(...TOWER, 30, 26, 0.2, 54) },
];
const TREES = [], BUSH = at([-55, 95]), PINES = at([-470, -860]), ORCHARD = at([640, 395]).map(Math.round);
const clearOf = (x, z, gap) => !wetAt(x, z) && !nearPath(x, z, gap) && Math.hypot(x - TOWN[0], z - TOWN[1]) > 60;
// The sugarbush: big old maples round the sugar shack. Cathedral Pines: a grove of giant white pines on Hogback's back side.
for (let n = 0; n < 70; n++) {
  const a = rand() * Math.PI * 2, r = 12 + rand() * 74, x = BUSH[0] + Math.cos(a) * r, z = BUSH[1] + Math.sin(a) * r;
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.6 + rand() * 0.6).toFixed(2), 1]);
}
for (let n = 0; n < 22; n++) {
  const a = rand() * Math.PI * 2, r = 10 + rand() * 50, x = PINES[0] + Math.cos(a) * r, z = PINES[1] + Math.sin(a) * r;
  if (clearOf(x, z, 4)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(3 + rand() * 0.9).toFixed(2), 0]);
}
// An orchard by the farm stand, and lone trees left standing in the hayfields.
for (let a = 0; a < 8; a++) for (let b = 0; b < 5; b++) {
  const x = ORCHARD[0] + a * 9 + rand(), z = ORCHARD[1] + b * 8 + rand();
  if (clearOf(x, z, 3)) TREES.push([x, z, 0.8, 1]);
}
for (let n = 0; n < 40; n++) {
  const [x, z] = at([-900 + rand() * 1800, 400 + rand() * 60]);
  if (clearOf(x, z, 8)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.3 + rand() * 0.8).toFixed(2), 1]);
}

// ---------- the game's places ----------
// More lifts (Finn, 2026-12-20: "more chairlifts for hills, maybe chairlifts, gondolas, etc."), each from a path at the foot of a
// big climb to a path at its top. `late`: nothing else on the map is laid round them (no meadow ribbon here), so no stash, sprint
// or tree moved; world.js clears the trees under their lines once everything is placed (clearLiftLines).
const onPath = (name, x, z) => { const p = at([x, z]); return PATHS.filter(q => q.n === name).flatMap(q => q.line).reduce((a, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? q : a).map(Math.round); };
const MORE_LIFTS = [
  { name: 'Gap Gondola', from: onPath('Gap Road', 290, -70), to: onPath('Hogback Ridge Trail', 200, -640), kind: 'gondola', top: 'Hogback Ridge', late: true },   // Gap Road up to the Hogback Ridge Trail
  { name: 'Long Mountain Chair', from: onPath('Beaver Meadow Path', -79, 503), to: onPath('Long Mountain Trail', -178, 187), top: 'Long Mountain', late: true },            // Beaver Meadow Path up to Long Mountain
  { name: 'Ledge Ridge Chair', from: onPath('Quarry Road', 320, 520), to: onPath('Ledge Ridge Trail', 305, 842), top: 'Ledge Ridge', late: true },                 // Quarry Road up to Ledge Ridge
];
const spot = (x, z) => at([x, z]).map(Math.round);
const PLACES = {
  town: TOWN, townFlat: 62, snug: 0.75,
  buildings: [
    { x: TOWN[0] - 20, z: TOWN[1] - 16, w: 16, d: 12, h: 5, color: 0x3f6b4f },     // the bike shop, in an old green storefront
    { x: TOWN[0] + 8, z: TOWN[1] - 15, w: 12, d: 10, h: 4.5, color: 0xe8dcc0 },   // the diner
    { x: TOWN[0] - 20, z: TOWN[1] + 14, w: 14, d: 10, h: 5, color: 0xb5533c },     // general store
    { x: TOWN[0] + 10, z: TOWN[1] + 13, w: 10, d: 9, h: 4.5, color: 0xc9d6d0 },
    { x: TOWN[0] + 50, z: TOWN[1] + 12, w: 8, d: 12, h: 6, color: 0xf2efe6 },      // the white church
    { x: TOWN[0] + 50, z: TOWN[1] + 22, w: 3, d: 3, h: 15, color: 0xf2efe6 },      // its steeple, seen from the ridges
    { x: TOWN[0] + 80, z: TOWN[1] + 52, w: 18, d: 10, h: 8, color: 0x9b3b2c },      // the old mill, on the river
    { x: +depot[0].toFixed(1), z: +depot[1].toFixed(1), w: 12, d: 6, h: 4, color: 0x8a6a3f },   // the depot
    { x: LODGE[0], z: LODGE[1], w: 20, d: 12, h: 6, color: 0x6e4a3a },   // the ski lodge
    { x: TOWER[0], z: TOWER[1], w: 3, d: 3, h: 18, color: 0x8b8d88 },    // the fire tower on Ledge Ridge
  ],
  coop: { name: 'Gap Mills Cycle Works', x: TOWN[0] - 20, z: TOWN[1] - 6, door: inTown(-20, -10), face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true },
  sheds: [
    ['Base Lodge Rentals', ...spot(-200, -275), false, ['bars', 'pedals', 'brakes', 'tyres'], true, false],
    ['Summit Warming Hut', LIFT_TOP[0] + 21, LIFT_TOP[1] - 12, true, ['tyres', 'saddle', 'grips']],
    ['Sugar Shack', ...spot(-55, 85), true, ['hubs', 'grips', 'cargo'], true, false],
    ['Whistle Stop', ...spot(700, 600), false, ['frame', 'cargo', 'drivetrain'], false, true],
    ['Quarry Shed', QUARRY[0] - 40, QUARRY[1] - 90, true, ['drivetrain', 'tyres', 'pedals']],
    ['Mill Bridge Farm Stand', ...spot(560, 445), false, ['saddle', 'bars', 'grips'], true, true],
    ['Beaver Lodge Lean-to', -535, 451, true, ['hubs', 'frame', 'brakes']],
    ['Fire Tower Cabin', ...spot(785, 760), true, ['brakes', 'drivetrain', 'saddle']],
    ['Notch Hut', ...spot(-480, 175), true, ['pedals', 'bars', 'cargo'], true, false],
  ],
  // The chairlift: press Enter (or d-pad left/right) at the bottom station to ride up with the bike.
  lifts: [{ name: 'Hogback Double', from: LIFT_BOTTOM, to: LIFT_TOP }, ...MORE_LIFTS],
  spawn: { x: TOWN[0] - 6, z: TOWN[1] - 4, heading: Math.PI / 2 },    // outside the Cycle Works, facing east down Main Street
  // The train to the other maps stops at the depot: you stand between it and the rail trail. facing points at the line.
  station: (() => {
    const [x, z] = RAIL[DEPOT_I], dx = x - depot[0], dz = z - depot[1], k = 5.5 / Math.hypot(dx, dz);
    return { name: 'Gap Mills Depot', x: +(depot[0] + dx * k).toFixed(1), z: +(depot[1] + dz * k).toFixed(1), facing: +Math.atan2(dx, dz).toFixed(3), depot: true };
  })(),
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[...inTown(-24, -23.5), 'behind the Cycle Works'], [...inTown(-20, 20.5), 'behind the general store'], [...inTown(50, 25), 'under the steeple']],
};

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const out = {
  name: 'Ridge and Gap', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  places: { ...PLACES, town: TOWN },
  credit: 'Ridge and Gap: made-up mill country.',
};
writeFileSync(new URL('../src/ridgegap.js', import.meta.url), '// Generated by tools/build_ridgegap.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/ridgegap.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${JUMPS.length} jumps, ${BERMS.length} berms, ${ROCKS.length} rocks, ${TREES.length} planted trees. Ground ${(H.reduce((a, b) => Math.max(a, b), 0) - lo).toFixed(0)} m from lowest to highest. High Fill ${Math.max(...RAIL.map((p, i) => railProfile[i] - land(...p))).toFixed(1)} m tall at most.`);
