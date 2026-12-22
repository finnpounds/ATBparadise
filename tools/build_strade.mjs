// Builds src/strade.js: Strade Bianche, a made-up 2 km island of Tuscan hill country.
// Run from the game folder:  node tools/build_strade.mjs  (about 30 s)
// Same kind of data as tools/build_driftless.mjs writes, and the same machinery (copied from it: noise, shapes, the path
// router). Everything comes from fixed seeds, so a rerun gives the same world.
//
// The idea (Finn, 2026-12-21, from the pitched islands: "Tuscan white gravel roads, cypress lanes, hill towns with espresso
// stops, and vineyards"): the Crete Senesi and the country round them, where the white gravel roads gave the race its name.
//   Castelbianco: the town on top of its hill, the Corso along the ridge, a duomo and a taller town tower, the co-op in the old
//     wine cellar, the café for an espresso at the bar.
//   Borghi on the other hilltops: San Gimignello with its towers, Poggio al Vento (the highest), Montepiano and its vineyards,
//     Borgo Cipressi, Pienzetta, Lucignano; and Marina, a fishing village on a cove.
//   The white roads, named for the race's sectors (Monte Sante Marie along a ridge, Lucignano d'Asso, Pieve a Salti, Colle
//     Pinzuto, Le Tolfe...), cypress avenues to the casali, a cypress-lined Viale; paved roads between the towns and the Via
//     Aurelia along the coast.
//   The Arbia down the middle to the sea, over stone bridges; the Borro delle Crete and the Fosso del Vento; Lago di Vento.
//   The calanchi (grey clay badlands), a sunken Etruscan lane (the via cava) with a tomb in its wall, a hot spring over white
//     travertine by the river, the beach and its umbrella pines, the cliffs and the lighthouse east of the cove.
//   Vineyards in rows, olive groves, wheat and sunflowers on the bare clay hills, holm oak in the gullies.
import { writeFileSync } from 'fs';

const SIZE = 2000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 30;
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
let seed = 2007;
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
// Crete country: rounded clay hills, bare and gold, in long swells; the hills that stand higher carry a town on top (they
// were built up there for the air and for defence). Woods of holm oak in the gullies and on the steep ground, a river down
// the middle to the sea on the south, and the coast: a beach of umbrella pines to the west of the river's mouth, a cove with a
// fishing village, and cliffs to the east under the lighthouse.
// HILLS: [name, x, z, radius, height]: domes added to the rolling ground.
const HILLS = [
  ['Castelbianco', -120, -180, 330, 46],
  ['San Gimignello', -640, -520, 300, 40],
  ['Poggio al Vento', 560, -560, 360, 58],
  ['Montepiano', 640, 180, 280, 30],
  ['Borgo Cipressi', -560, 250, 250, 24],
  ['Pienzetta', 140, -830, 260, 30],
  ['Lucignano', -880, -60, 240, 26],
  ['Monte Sante Marie', 900, -160, 260, 32],
  ['Poggio Etrusco', -330, 560, 200, 16],
];
// The coast: the shore's z at each x (the sea is south of it). A bay at the river's mouth, a cove at the village.
const COAST = chaikin([[-1060, 760], [-820, 735], [-620, 770], [-450, 765], [-340, 700], [-250, 655], [-150, 690], [0, 765], [180, 790], [360, 735], [470, 690], [560, 690], [660, 740], [820, 790], [1060, 770]], 3);
const COAST_Z = (() => { const f = zLine(COAST); return x => f(x) + 10 * (fbm(x, 0, 90, 301, 2) - 0.5); })();
const CLIFFS = x => sstep((x - 600) / 80);            // the coast east of the village is cliffs
const SEA = 0;
// The Arbia: down from the north between the town's hill and Poggio al Vento, out to the sea in the bay.
const RIVER_LINE = [[300, -1060], [265, -820], [175, -620], [195, -430], [235, -260], [170, -60], [80, 120], [-50, 290], [-160, 460], [-235, 610], [-250, 700]];
// VALLEYS: as in Driftless: a floor half width, a side width, the floor's height at its head and its mouth (the end of a side
// valley is the floor of the one it runs into).
const VALLEYS = [
  { n: 'Arbia', line: RIVER_LINE, half: 60, side: 190, top: 46, end: 0.6, creek: 5 },
  { n: 'Borro delle Crete', into: 'Arbia', line: [[-1060, -300], [-860, -240], [-660, -90], [-450, 40], [-270, 150], [-110, 250]], half: 22, side: 150, top: 48, creek: 2.2 },
  { n: 'Fosso del Vento', into: 'Arbia', line: [[1060, -430], [880, -350], [700, -300], [520, -200], [350, -200]], half: 24, side: 150, top: 56, creek: 2.2 },
];
for (const v of VALLEYS) { v.line = meander(v.line, v === VALLEYS[0] ? 18 : 8, 70 + v.n.length); v.len = lengthOf(v.line); }
const pointOn = (line, s) => { for (let i = 0, a = 0; i < line.length - 1; i++) { const L = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); if (a + L >= s) { const u = (s - a) / L; return [line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u]; } a += L; } return line[line.length - 1]; };
for (const v of VALLEYS) { const w = VALLEYS.find(w => w.n === v.into); if (w) v.line = [...v.line, pointOn(w.line, polyDist(...v.line[v.line.length - 1], w.line).s)]; }
for (const v of VALLEYS) { v.len = lengthOf(v.line); v.near = nearLine(v.line, v.half * 1.3 + v.side * 1.2 + 60); }
for (const v of VALLEYS) {
  const [mx, mz] = v.line[v.line.length - 1], w = VALLEYS.find(w => w.n === v.into);
  if (w) v.end = Math.min(v.top - 4, w.top + (w.end - w.top) * Math.pow(clamp(polyDist(mx, mz, w.line).s / w.len), 0.9));
}
const floorOf = (v, s) => v.top + (v.end - v.top) * Math.pow(clamp(s / v.len), 0.9);
const sideOf = u => u <= 0 ? 0 : u >= 1 ? 1 : 0.6 * sstep(u / 0.8) + 0.4 * sstep((u - 0.45) / 0.55);
// The calanchi: badlands of grey clay, gullied by the rain, south-west of Borgo Cipressi.
const CALANCHI = [-760, 470], CALANCHI_R = 150;
const calanchi = (x, z) => 1 - sstep((Math.hypot(x - CALANCHI[0], (z - CALANCHI[1]) * 1.3) - CALANCHI_R * 0.55) / (CALANCHI_R * 0.45));
// Lago di Vento: a farm reservoir in a hollow on the Fosso del Vento, held by an earth dam.
const LAKE = [720, -315];
function rolling(x, z) {
  let h = 22 + 24 * fbm(x, z, 560, 1) + 10 * (fbm(x, z, 210, 2) - 0.5) + 0.02 * Math.max(0, -z);
  for (const [, hx, hz, r, hh] of HILLS) { const d = Math.hypot(x - hx, z - hz) / r; if (d < 1.6) h += hh * Math.exp(-2.4 * d * d); }
  h -= 14 * Math.exp(-((x - LAKE[0]) ** 2 + (z - LAKE[1]) ** 2) / (2 * 75 * 75));
  const c = calanchi(x, z);
  if (c > 0) { const r = 1 - Math.abs(2 * fbm(x * 1.2 + z * 0.5, z, 52, 303, 3) - 1); h -= c * 11 * (1 - r) ** 1.6; }
  return h;
}
function land(x, z) {
  const top = rolling(x, z);
  let deep = 0;
  const wx = x + 50 * (fbm(x, z, 210, 41, 2) - 0.5), wz = z + 50 * (fbm(x, z, 210, 42, 2) - 0.5);
  for (const v of VALLEYS) {
    const c = v.near(wx, wz);
    if (!Number.isFinite(c.d)) continue;
    const half = v.half * (0.7 + 0.6 * noise(x, z, 150, 31)), side = v.side * (0.8 + 0.4 * noise(x, z, 190, 32));
    const f = floorOf(v, c.s), u = (c.d - half) / side, k = sideOf(u);
    const d = Math.max(0, (top - f) * (1 - k));
    if (d <= 0) continue;
    const K = Math.min(14, 0.45 * Math.max(d, deep)), q = Math.max(K - Math.abs(d - deep), 0) / (K || 1);
    deep = Math.max(d, deep) + q * q * K / 4;
  }
  let h = top - deep;
  // To the sea: the hills ease down to a level strip of sand, or stand in cliffs east of the village.
  const c = COAST_Z(x) - z, cl = CLIFFS(x);
  if (c < 560) {
    const beach = 1.3, back = cl ? 8 + 60 * cl : 26, keep = sstep((c - back) / (540 - back * 0.5));
    const lo = cl > 0.5 ? beach + (h - beach) * sstep((c - 3) / 14) : beach;
    h = lo + (h - lo) * keep;
    if (c < 0) h = Math.min(h, SEA - 0.6 - 0.12 * Math.min(60, -c));
  }
  return h;
}

// ---------- water ----------
function bedOf(line, end) {
  const pts = resample(line, 4), out = [];
  const top = land(...pts[0]) - 1.2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, land(...p) - 1.4, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const RIVER = VALLEYS[0].line;
const riverBed = bedOf(RIVER, -0.4);
const CREEKS = [[VALLEYS[0], RIVER, riverBed, 0, VALLEYS[0].creek]];
for (const v of VALLEYS.slice(1)) {
  const parent = CREEKS.find(c => c[0].n === v.into), [mx, mz] = v.line[v.line.length - 1];
  CREEKS.push([v, v.line, bedOf(v.line, parent[2](polyDist(mx, mz, parent[1]).s) + 0.15), 120, v.creek]);
}
const NEARC = new Map(CREEKS.map(([, line, , , half]) => [line, nearLine(line, half > 4 ? 50 : 22)]));
const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  let h = land(x, z);
  for (const [, line, bed, from, half] of CREEKS) {
    const c = NEARC.get(line)(x, z), w = half * 3.2;
    if (c.d < w && c.s > from - 30) h = Math.min(h, bed(c.s) + 0.9 + 2.2 * sstep((c.d - half) / (w - half)));
  }
  H[j * COLS + i] = h;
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
const LAKE_POLY = blob(...LAKE, 62, 44, 0.18, 81, 48);
for (const [v, line, bed, from, half] of CREEKS) {
  for (const p of pools(line, bed, lengthOf(line), from)) {
    if (p.level < SEA + 0.4) continue;                       // the last of the river is the sea's
    const mid = p.seg[Math.floor(p.seg.length / 2)];
    if (insidePoly(...mid, LAKE_POLY)) continue;
    const poly = ribbon(p.seg, half);
    WATER.push({ n: v === VALLEYS[0] ? 'Arbia River' : v.n, y: +p.level.toFixed(2), poly, stream: true });
    carve(poly, () => p.level - (half > 4 ? 1.3 : 0.8), 1.2, p.level + 0.25);
  }
}
{
  const level = Math.min(...LAKE_POLY.map(q => { const i = Math.round((q[0] + HALF) / CELL), j = Math.round((q[1] + HALF) / CELL); return H[j * COLS + i]; })) - 0.3;
  carve(LAKE_POLY, (x, z) => level - 0.5 - 3 * sstep(edgeDist(x, z, LAKE_POLY) / 20), 3, level + 0.35);
  WATER.push({ n: 'Lago di Vento', y: +level.toFixed(2), poly: LAKE_POLY, deep: true });
}
const SHORE = resample(COAST, 10).filter(([x]) => Math.abs(x) <= HALF + 2).map(([x]) => [x, COAST_Z(x)]);
const OCEAN = [[-HALF - 2, HALF + 2], [-HALF - 2, COAST_Z(-HALF - 2)], ...SHORE, [HALF + 2, COAST_Z(HALF + 2)], [HALF + 2, HALF + 2]];
WATER.push({ n: 'the Tyrrhenian Sea', y: SEA, poly: OCEAN, deep: true });
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {          // the sea's floor under it
  const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
  if (z > COAST_Z(x)) H[k] = Math.min(H[k], SEA - 0.6 - 0.1 * Math.min(60, z - COAST_Z(x)));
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
// ---------- level ground for the town and the borghi ----------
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
const TOWN = [-120, -180];        // Castelbianco, on top of its hill
// Borghi: [name, x, z, radius], each on its own hilltop (Marina on the cove).
const HAMLETS = [['San Gimignello', -640, -520, 44], ['Poggio al Vento', 560, -560, 34], ['Montepiano', 640, 180, 42], ['Borgo Cipressi', -560, 250, 38], ['Pienzetta', 140, -830, 36], ['Lucignano', -880, -60, 34], ['Marina', 505, 615, 34]];
// Casali: stone farmhouses with a barn, many with an avenue of cypresses up to the door.
const FARMS = [[-300, -420], [-800, -300], [-420, -40], [-860, 200], [-190, 390], [-640, 600], [40, -430], [380, -860], [820, -660], [860, 40], [420, 300], [800, 470], [-60, 520], [300, 560], [-420, -720], [-200, -900]];
plot(...TOWN, 84);
for (const [, x, z, r] of HAMLETS) plot(x, z, r + 6);
for (const [x, z] of FARMS) plot(x, z, 24);

// ---------- paths ----------
const along = (name, f, side, frac, n) => [...Array(n).keys()].map(k => onSide(name, f[0] + (f[1] - f[0]) * k / (n - 1), side, frac));
function onSide(name, f, side, frac) {
  const v = VALLEYS.find(v => v.n === name), [px, pz] = pointOn(v.line, f * v.len), [qx, qz] = pointOn(v.line, Math.min(v.len, f * v.len + 6));
  const L = Math.hypot(qx - px, qz - pz) || 1, nx = (qz - pz) / L * side, nz = -(qx - px) / L * side, floor = hAt(px, pz);
  for (let d = 0; d < 400; d += 3) {
    const x = px + nx * d, z = pz + nz * d;
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 12) break;
    if (hAt(x, z) >= floor + frac * (rolling(x, z) - floor) && !wetAt(x, z)) return [Math.round(x), Math.round(z)];
  }
  return [Math.round(px + nx * 20), Math.round(pz + nz * 20)];
}
const inland = (x, by) => [x, Math.round(COAST_Z(x) - by)];
// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the grade it tries to stay under;
// via: the places it must pass; wiggle: metres of sway for singletrack; pace: sprint par speed in m/s; cypress: [from, to]
// fractions of the way along that are lined with cypresses, a pair every 10 m.
// The white roads take the names of the sectors of the race they gave their name to.
const PATHS_SPEC = [
  { n: 'Via del Corso', k: 'road', w: 3.0, g: 0.09, via: [[-205, -180], [-35, -180]], straight: true },
  { n: 'Strada Provinciale', k: 'road', w: 3.0, g: 0.09, via: [[-35, -180], [60, -230], [200, -262], [330, -225], [470, -120], [590, 40], [640, 180], [570, 400], [505, 615]], pace: 8, cypress: [0, 0.12] },
  { n: 'Strada Provinciale', k: 'road', w: 3.0, g: 0.09, via: [[-205, -180], [-330, -260], [-480, -380], [-640, -520], [-760, -700], [-820, -990]], pace: 8, cypress: [0, 0.1] },
  { n: 'Via Aurelia', k: 'road', w: 3.0, g: 0.09, via: [inland(-992, 120), [-760, 620], [-520, 640], [-340, 600], [-200, 560], [-40, 640], [180, 660], [380, 630], [505, 615], [700, 610], [992, 640]] },
  // Gravel.
  { n: 'Monte Sante Marie', k: 'gravel', w: 2.2, g: 0.13, via: [[470, -120], [650, -150], [800, -100], [900, -160], [960, -300], [992, -420]], pace: 9, cypress: [0.15, 0.3] },
  { n: 'Lucignano d\'Asso', k: 'gravel', w: 2.2, g: 0.13, via: [[-330, -260], [-560, -160], [-760, -90], [-880, -60], [-992, -80]], pace: 9 },
  { n: 'Pieve a Salti', k: 'gravel', w: 2.2, g: 0.13, via: [[-205, -180], [-270, -60], [-390, 70], [-560, 250], [-720, 330], [-900, 340], [-992, 320]], pace: 9, cypress: [0.02, 0.16] },
  { n: 'Colle Pinzuto', k: 'gravel', w: 2.2, g: 0.15, via: [[-35, -180], [0, -50], [-40, 100], [-180, 200], [-330, 330]], pace: 8.5 },
  { n: 'Le Tolfe', k: 'gravel', w: 2.2, g: 0.15, via: [[-330, 330], [-330, 500], [-440, 620]], pace: 8.5 },
  { n: 'San Martino in Grania', k: 'gravel', w: 2.2, g: 0.13, via: [[0, -50], [130, 0], [300, 40], [420, 220], [570, 400]], pace: 9 },
  { n: 'Vidritta', k: 'gravel', w: 2.2, g: 0.13, via: [[-330, -260], [-220, -450], [-20, -640], [140, -830], [100, -992]], pace: 9 },
  { n: 'Bagnaia', k: 'gravel', w: 2.2, g: 0.13, via: [[200, -262], [240, -440], [175, -620], [140, -830]], pace: 9 },
  { n: 'La Piana', k: 'gravel', w: 2.2, g: 0.13, via: [[140, -830], [350, -780], [560, -560], [630, -430], [720, -395], [880, -360], [960, -300]], pace: 9 },
  { n: 'Strada del Poggio', k: 'gravel', w: 2.2, g: 0.15, via: [[330, -225], [450, -390], [560, -560]], pace: 8.5 },
  { n: 'Strada delle Vigne', k: 'gravel', w: 2.2, g: 0.13, via: [[590, 40], [780, 30], [860, 240], [992, 260]], pace: 9 },
  { n: 'Viale dei Cipressi', k: 'gravel', w: 2.0, g: 0.08, via: [[570, 400], [790, 455]], straight: true, cypress: [0, 1] },
  { n: 'Strada di San Gimignello', k: 'gravel', w: 2.2, g: 0.15, via: [[-640, -520], [-480, -720], [-420, -900], [-400, -992]] },
  { n: 'Monteaperti', k: 'gravel', w: 2.2, g: 0.13, via: [[-640, -520], [-820, -640], [-992, -760]], pace: 9 },
  { n: 'Radi', k: 'gravel', w: 2.2, g: 0.13, via: [[-480, -380], [-330, -560], [-250, -760], [-200, -992]], pace: 9 },
  { n: 'Torrenieri', k: 'gravel', w: 2.2, g: 0.13, via: [[-40, 640], [60, 470], [220, 420], [420, 220]], pace: 9, cypress: [0.4, 0.55] },
  { n: 'Castelnuovo dell\'Abate', k: 'gravel', w: 2.2, g: 0.13, via: [[700, 610], [760, 470], [880, 400], [992, 420]], pace: 9 },
  { n: 'Montalcinello', k: 'gravel', w: 2.2, g: 0.13, via: [[-560, 250], [-480, 420], [-520, 560], [-520, 640]], pace: 9 },
  { n: 'Serravalle', k: 'gravel', w: 2.2, g: 0.13, via: [[140, -830], [330, -950], [600, -900], [800, -800], [992, -760]], pace: 9 },
  { n: 'Strada della Marina', k: 'gravel', w: 2.2, g: 0.13, via: [[505, 615], [540, 520], [570, 400]], pace: 9 },
  { n: 'Strada del Lago', k: 'gravel', w: 2.2, g: 0.13, via: [[720, -395], [800, -230], [800, -100]] },
  // Singletrack.
  { n: 'Via Cava di San Rocco', k: 'dirt', w: 1.0, g: 0.12, via: [[-330, 500], [-450, 430], [-560, 330]], wiggle: 1, pace: 7.5, cava: [0.25, 0.75] },
  { n: 'Sentiero dei Calanchi', k: 'dirt', w: 1.0, g: 0.16, via: [[-640, 345], [-700, 420], [-780, 470], [-850, 520], [-960, 560]], wiggle: 2, pace: 7.5, rollers: true, gardens: true },
  { n: 'Sentiero della Macchia', k: 'dirt', w: 1.0, g: 0.16, via: [[560, -560], [430, -520], [310, -480], [240, -440]], wiggle: 2.5, pace: 8, jumps: true },
  { n: 'Discesa del Vento', k: 'dirt', w: 1.0, g: 0.17, via: [[560, -560], [640, -470], [700, -395]], wiggle: 2, pace: 8, gardens: true },
  { n: 'Sentiero del Fiume', k: 'dirt', w: 1.0, g: 0.12, via: along('Arbia', [0.42, 0.78], 1, 0.06, 7), wiggle: 1, ford: true, pace: 8 },
  { n: 'Sentiero del Borro', k: 'dirt', w: 1.0, g: 0.13, via: along('Borro delle Crete', [0.15, 0.8], -1, 0.12, 6), wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Cresta Etrusca', k: 'dirt', w: 1.0, g: 0.16, via: [[-640, -520], [-760, -350], [-850, -180], [-880, -60]], wiggle: 2, pace: 8, jumps: true },
  { n: 'Sentiero della Pineta', k: 'dirt', w: 1.0, g: 0.1, via: [inland(-990, 55), inland(-800, 55), inland(-600, 55), inland(-440, 55), inland(-330, 60)], wiggle: 0.6, pace: 8.5 },
  { n: 'Sentiero delle Scogliere', k: 'dirt', w: 1.0, g: 0.14, via: [[700, 610], inland(780, 30), inland(880, 30), inland(990, 34)], wiggle: 1.5, pace: 8, gardens: true },
  { n: 'Giro del Lago', k: 'dirt', w: 1.0, g: 0.12, loop: [LAKE[0], LAKE[1], 104, 84] },
  { n: 'Anello di Pienzetta', k: 'dirt', w: 1.0, g: 0.13, loop: [140, -830, 125, 85] },
  { n: 'Discesa del Duomo', k: 'dirt', w: 1.1, g: 0.17, via: [[-140, -258], [-90, -400], [-20, -560], [-20, -640]], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Bosco dei Lecci', k: 'dirt', w: 1.0, g: 0.16, via: [[-330, -260], [-420, -150], [-470, -30], [-420, 60]], wiggle: 2.5, pace: 8, gardens: true },
  { n: 'Sentiero delle Vigne', k: 'dirt', w: 1.0, g: 0.14, via: [[640, 180], [740, 260], [820, 330], [790, 455]], wiggle: 2, pace: 8, rollers: true },
  { n: 'Discesa delle Torri', k: 'dirt', w: 1.1, g: 0.17, via: [[-640, -520], [-560, -640], [-480, -720]], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Sentiero del Vento', k: 'dirt', w: 1.0, g: 0.13, via: along('Fosso del Vento', [0.1, 0.68], 1, 0.15, 6), wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Sentiero di Montepiano', k: 'dirt', w: 1.0, g: 0.16, via: [[600, 150], [520, 80], [430, -20], [330, -80]], wiggle: 2.5, pace: 8, jumps: true },
  { n: 'Sentiero dei Tufi', k: 'dirt', w: 1.0, g: 0.15, via: [[-330, 330], [-200, 400], [-120, 500], [-60, 600]], wiggle: 2.5, pace: 8 },
  { n: 'Sentiero dei Cinghiali', k: 'dirt', w: 1.0, g: 0.15, via: [[880, -560], [760, -650], [600, -700], [450, -650], [380, -500]], wiggle: 2.5, pace: 8, gardens: true },
  { n: 'Sentiero dei Girasoli', k: 'dirt', w: 1.0, g: 0.08, via: [[60, 470], [200, 515], [360, 555], [505, 600]], wiggle: 0.5, pace: 8.5 },   // flat and straight across the coastal plain
  { n: 'Le Balze Bianche', k: 'rock', w: 1.4, g: 0.16, loop: [300, -140, 42, 32] },
];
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
const distAlongOf = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };

// The via cava: an Etruscan sunken lane, cut down through the soft rock by three thousand years of feet and carts. For the
// middle of its trail the tread is taken down 5 m below the ground, 3 m wide, with walls standing almost straight up, easing
// in and out at each end. Done before the bridges and the rest read the ground.
for (const p of PATHS.filter(p => p.cava)) {
  const pts = resample(p.line, 2), s = distAlongOf(pts), L = s[s.length - 1], [f0, f1] = p.cava;
  const raw = pts.map(q => hAt(...q)), eased = raw.map((_, i) => { let t = 0, n = 0; for (let k = Math.max(0, i - 6); k <= Math.min(raw.length - 1, i + 6); k++) { t += raw[k]; n++; } return t / n; });
  pts.forEach(([x, z], i) => {
    const u = s[i] / L, depth = 5 * sstep((u - f0) / 0.08) * sstep((f1 - u) / 0.08);
    if (depth < 0.05) return;
    const y = eased[i] - depth;
    for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) {
      const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
      if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 10) continue;
      const k = gj * COLS + gi;
      H[k] = Math.min(H[k], d <= 1.8 ? y : y + (d - 1.8) * 3.2);
    }
  });
}
const STREAMS = WATER.filter(w => w.stream);
const streamAt = (x, z) => STREAMS.find(w => insidePoly(x, z, w.poly));
const BRIDGES = [];
const bridgeName = (p, w) => p.k === 'road' ? (w.n === 'Arbia River' ? 'Ponte d\'Arbia' : 'Ponte della ' + w.n.replace(/^(Borro|Fosso) (delle|del) /, '')) : `Ponte di ${p.n}`;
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
    const inWater = (x, z) => WATER.some(o => insidePoly(x, z, o.poly));   // as check.mjs tests it: a flank of the deck's middle inside a water outline
    if (len > 40 || len < 12 || !inWater(m[0] + uz * (p.w + 1.9), m[1] - ux * (p.w + 1.9)) && !inWater(m[0] - uz * (p.w + 1.9), m[1] + ux * (p.w + 1.9))) { out.push(L[i]); continue; }
    // Not where a bridge is already (a road that hairpins across a creek crosses it twice, the second time on a culvert), and
    // not where the creek lies in a slot so deep that a deck 3 m over the water is no higher than the banks.
    const deck = (Math.max(hAt(...A), level + 3) + Math.max(hAt(...B), level + 3)) / 2;
    if (deck - hAt(...m) < 1.2 || BRIDGES.some(o => Math.hypot(m[0] - (o.a[0] + o.b[0]) / 2, m[1] - (o.a[1] + o.b[1]) / 2) < len / 2 + Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) / 2 + 12)) { out.push(L[i]); continue; }
    for (const end of [A, B]) raiseTo(end, level + 3, [A, B]);
    out.splice(out.length - (i - s));                // back to the start of the bridge, then straight over
    out.push(...resample([A, B], 3));
    BRIDGES.push({ n: bridgeName(p, w), a: A, b: B, w: +(2 * p.w + 0.8).toFixed(1), path: p.n, style: 'arch' });
    i = e;
  }
  p.line = out;
}
const onBridge = (x, z) => BRIDGES.some(({ a, b, w }) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = ((x - a[0]) * dx + (z - a[1]) * dz) / L, v = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L; return u > -1 && u < L + 1 && v < w / 2 + 3; });

// Where any other path runs through water: roads are built up above it (a causeway), and dirt trails
// stop at the bank so you wade the ford.
const pieces = [];
for (const p of PATHS) {
  const wetPts = p.line.map(([x, z]) => wetAt(x, z) || WATER.some(o => insidePoly(x, z, o.poly)));   // the outline too: the grid can miss a creek's edge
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
const nearPath = (x, z, r) => pieces.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
const pathGap = (x, z) => { let m = Infinity; for (const p of pieces) for (const q of p.line) { const d = Math.hypot(q[0] - x, q[1] - z) - p.w; if (d < m) m = d; } return m; };   // to the nearest path's edge

// Boulders of sandstone in the woods on the steep ground, and lumps of grey clay in the calanchi.
for (let n = 0; n < 2600; n++) {
  const x = -980 + rand() * 1960, z = -980 + rand() * 1960, r = 0.5 + rand() ** 2 * 1.6;
  if (z > COAST_Z(x) - 20 || wetAt(x, z) || nearPath(x, z, r + 3) || Math.hypot(x - TOWN[0], z - TOWN[1]) < 120) continue;
  const g = Math.hypot(hAt(x + 3, z) - hAt(x - 3, z), hAt(x, z + 3) - hAt(x, z - 3)) / 6;
  if (calanchi(x, z) > 0.5 ? rand() < 0.6 : g < 0.32 || rand() < 0.5) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.4 + rand() * 1.1).toFixed(2)]);
}
// Sandstone ledges along the cliff tops east of the village.
for (let n = 0; n < 500; n++) {
  const x = 640 + rand() * 360, z = COAST_Z(x) - 2 - rand() * 18, r = 0.6 + rand() * 1.4;
  if (wetAt(x, z) || nearPath(x, z, r + 3)) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.2).toFixed(2)]);
}

// ---------- Castelbianco, the borghi, the casali and the capanni ----------
// Stone and stucco in the colours of the country (travertine, ochre, burnt sienna), under terracotta.
const TRAV = 0xe3d6b8, OCHRE = 0xd4a862, SIENNA = 0xb8754a, STUCCO = 0xe8c89a, ROSE = 0xd99a7a, GREY = 0xb9ad98, BRICK = 0xa8583a, TILE = 0xb5553a;
const HOUSE = [TRAV, OCHRE, STUCCO, SIENNA, ROSE, GREY, 0xcfb58a];
const [TX, TZ] = TOWN;
// Via del Corso runs east-west over the top of the hill at z -180. North of it: the co-op, the café, the bike shop, your
// garage and houses; south: the duomo and its bell tower, the piazza with the fountain, the town hall and its tower.
const T = (x, z, w, d, h, color, more = {}) => ({ x, z, w, d, h, color, roof: 'gable', tiles: TILE, ...more });
const TOWN_BUILDINGS = [
  T(-152, -192, 14, 12, 7, OCHRE, { porch: 1 }),                  // the co-op, in the old wine cellar
  T(-130, -191, 10, 10, 6, STUCCO, { porch: 1 }),                 // the café: espresso at the bar, standing up
  T(-109, -192, 14, 12, 7, TRAV, { porch: 1 }),                   // the bike shop
  T(-88, -191, 10, 10, 5.5, SIENNA),                              // your garage
  T(-163, -160, 14, 22, 13, 0xe9e2d0),                            // the duomo, in pale stone
  T(-150.5, -151, 4.5, 4.5, 26, 0xe9e2d0, { roof: "low" }),   // its bell tower
  T(-99, -166, 16, 12, 11, BRICK),                                // the Palazzo Comunale
  T(-86.5, -155, 4.5, 4.5, 34, BRICK, { roof: "low" }),       // the Torre, taller than the duomo's, as the town insisted
  T(-172, -191, 10, 10, 6.5, ROSE, { porch: 1 }),
  T(-69, -191, 10, 10, 6, OCHRE, { porch: 1 }),
  T(-190, -170, 9, 11, 6, GREY),
  T(-67, -168, 11, 10, 6.5, STUCCO, { porch: 1 }),
  T(-50, -170, 9, 9, 5.5, ROSE),
  T(-160, -212, 12, 9, 6.5, TRAV),
  T(-138, -213, 10, 9, 6, SIENNA),
  T(-116, -212, 12, 9, 7, OCHRE),
  T(-94, -213, 10, 9, 6, GREY),
  T(-72, -211, 10, 9, 6, STUCCO),
  T(-180, -148, 9, 10, 6, OCHRE),
  T(-133, -138, 12, 9, 6.5, STUCCO),
  T(-74, -144, 10, 9, 6, TRAV),
];
const COOP = { name: 'Ciclofficina Castelbianco', x: -152, z: -183, door: [-152, -186], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true };
// Workshops out in the country, most of them with an espresso machine (the stops on a ride here are for coffee).
const SHEDS = [
  ['Bar Sport San Gimignello', -620, -490, false, ['frame', 'drivetrain', 'tyres'], true, true],
  ['Officina Gino', 600, 140, false, ['hubs', 'brakes', 'drivetrain'], true, false],
  ['Cantina e Biciclette', 760, 60, false, ['saddle', 'bars', 'grips', 'cargo'], true, true],
  ['Frantoio Bike', -540, 220, false, ['saddle', 'pedals', 'tyres', 'grips'], true, false],
  ['Bottega di Marina', 535, 540, false, ['tyres', 'brakes', 'cargo'], true, false],
  ['Bar La Piana', 150, -800, false, ['bars', 'pedals', 'grips', 'tyres'], true, true],
  ['Lucignano Ciclismo', -860, -90, false, ['frame', 'saddle', 'cargo'], true, false],
  ['Grotta Etrusca', -440, 440, true, ['frame', 'drivetrain', 'saddle']],
  ['Capanno nella Macchia', 380, -500, true, ['drivetrain', 'brakes', 'hubs']],
  ['Casa del Cacciatore', 880, -560, true, ['tyres', 'brakes', 'frame']],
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
const house = (i, more) => ({ w: 9, d: 8, h: 5.5, color: HOUSE[i % HOUSE.length], roof: 'gable', tiles: TILE, ...more });
const tower = (h, color = GREY) => ({ w: 4.2, d: 4.2, h, color, roof: 'low', tiles: TILE });
const church = (color = TRAV) => ({ w: 8, d: 14, h: 8, color, roof: 'gable', tiles: TILE });
const KINDS = {
  'San Gimignello': [{ ...house(0), w: 12, d: 9, table: 'Nonna Rosa', porch: 1 }, tower(24), tower(20, OCHRE), tower(27), church(), house(1), house(3)],   // the town of towers
  'Poggio al Vento': [{ ...house(2), w: 11, d: 9, table: 'Beppe', porch: 1 }, church(STUCCO), house(4)],
  'Montepiano': [{ ...house(1), w: 12, d: 9, table: 'Franca', porch: 1 }, church(), house(0), house(5), { w: 14, d: 10, h: 6, color: SIENNA, roof: 'gable', tiles: TILE }],   // and the cantina
  'Borgo Cipressi': [{ ...house(3), w: 11, d: 9, table: 'Gino', porch: 1 }, house(2), house(6), tower(16, TRAV)],
  'Pienzetta': [church(0xefe6d2), house(0, { porch: 1 }), house(4), house(1)],
  'Lucignano': [house(5, { porch: 1 }), tower(18, BRICK), house(2)],
  'Marina': [house(2, { porch: 1 }), { ...house(4), color: 0x7fa6c0 }, { ...house(0), color: 0xe8b860 }, { w: 6, d: 4, h: 3, color: 0x6f8f9f, roof: 'gable', tiles: TILE }],   // painted fishermen's houses and a net shed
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
// The casali: a stone farmhouse, a barn (the old hay loft, with brick lattice), a pigsty or a tool shed; some with a dovecote tower.
let FARMED = 0;
const FARMHOUSES = [];
for (const [i, [cx, cz]] of FARMS.entries()) {
  const set = [house(i, { w: 12, d: 9, h: 7, porch: 1 }), { w: 12, d: 8, h: 6, color: i % 2 ? SIENNA : GREY, roof: 'gable', tiles: TILE }, { w: 5, d: 4, h: 3, color: TRAV, roof: 'gable', tiles: TILE }];
  if (i % 3 === 0) set.push(tower(11, HOUSE[(i + 2) % HOUSE.length]));
  let n = 0;
  for (const [k, b] of set.entries()) { const got = placeNear(cx, cz, 26, b); if (got) { n++; if (!k) FARMHOUSES.push(got); } }
  if (n >= 2) FARMED++;
}
// Capanni by the trails: hay barns and tool huts, well apart.
{
  const trails = pieces.filter(p => p.n && p.k !== 'road' && p.line.length > 30);
  let placed = 0;
  for (let n = 0; n < 600 && placed < 14; n++) {
    const p = trails[Math.floor(rand() * trails.length)], i = 2 + Math.floor(rand() * (p.line.length - 4)), hd = headingAt(p.line, i), side = rand() < 0.5 ? 1 : -1, off = 7 + rand() * 3;
    const x = p.line[i][0] + Math.cos(hd) * side * off, z = p.line[i][1] - Math.sin(hd) * side * off;
    const big = placed % 4 === 0, w = big ? 10 + rand() * 4 : 3.5 + rand() * 2, d = big ? 6 : 3 + rand() * 1.5, hyp = Math.hypot(w, d) / 2;
    if (Math.abs(x) > HALF - 40 || z > COAST_Z(x) - 40 || pathGap(x, z) < hyp + 2.5 || !dryAround(x, z, hyp + 10)) continue;
    if (BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 75) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < 60) || Math.hypot(x - TX, z - TZ) < 160) continue;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 70)) continue;
    const hs = [[-w / 2 - 1, 0], [w / 2 + 1, 0], [0, -4], [0, 4]].map(([ox, oz]) => hAt(x + ox, z + oz));
    if (Math.max(...hs) - Math.min(...hs) > 2.5) continue;
    BUILT.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: +w.toFixed(1), d: +d.toFixed(1), h: +(big ? 5.5 : 2.6 + rand() * 0.8).toFixed(1), color: [SIENNA, GREY, TRAV, OCHRE][placed % 4], roof: 'gable', tiles: TILE });
    placed++;
  }
}

// ---------- open land and planted trees ----------
const pathLine = name => PATHS.find(p => p.n === name).line;
const steep = (x, z) => Math.hypot(hAt(x + 10, z) - hAt(x - 10, z), hAt(x, z + 10) - hAt(x, z - 10)) / 20;
const TRAVERTINE = blob(300, -140, 56, 44, 0.2, 85, 32);
const OPEN = [
  { t: 'beach', n: 'La Spiaggia', p: ribbon(SHORE.filter(([x]) => x < 600), 18, 0) },
  { t: 'meadow', n: 'Castelbianco', p: blob(...TOWN, 120, 100, 0.15, 40) },
  { t: 'slickrock', n: 'Le Balze Bianche', p: TRAVERTINE },
  { t: 'sparse', n: 'the calanchi', p: blob(...CALANCHI, CALANCHI_R * 0.9, CALANCHI_R * 0.7, 0.25, 86, 32) },
  ...HAMLETS.map(([n, x, z, r], i) => ({ t: 'meadow', n, p: blob(x, z, r + 18, r + 14, 0.2, 60 + i) })),
  ...FARMS.map(([x, z], i) => ({ t: 'meadow', n: 'aia', p: blob(x, z, 38, 34, 0.2, 90 + i) })),
];
// The crete: most of the hills are bare, ploughed and sown with wheat (green in spring, gold by June), a field of sunflowers
// here and there, olive groves on the warm slopes round the towns, and vineyards. The woods (holm oak, the macchia) are left
// on the steep ground and down in the gullies, where nobody could plough.
const VINEYARDS = [], OLIVES = [], SUNFLOWERS = [];
{
  let f = 0;
  for (let gx = -HALF + 60; gx < HALF - 40; gx += 105) for (let gz = -HALF + 60; gz < HALF - 40; gz += 105) {
    const x = gx + (noise(gx, gz, 1, 91) - 0.5) * 50, z = gz + (noise(gz, gx, 1, 92) - 0.5) * 50;
    if (z > COAST_Z(x) - 110 || wetAt(x, z) || steep(x, z) > 0.17 || calanchi(x, z) > 0.2 || insidePoly(x, z, TRAVERTINE)) continue;
    if (noise(x, z, 300, 99) < 0.3) continue;            // some of the gentle land is left to the woods
    const a = (noise(x, z, 1, 93) - 0.5) * 0.8, w = 46 + noise(x, z, 1, 94) * 26, d = 36 + noise(x, z, 1, 95) * 24, pts = [];
    for (const [u, v] of [[-1, -1], [0, -1.05], [1, -1], [1.05, 0], [1, 1], [0, 1.05], [-1, 1], [-1.05, 0]]) {
      let k = 1;
      const at = k => [x + (u * w * Math.cos(a) - v * d * Math.sin(a)) * k, z + (u * w * Math.sin(a) + v * d * Math.cos(a)) * k];
      while (k > 0.3 && (steep(...at(k)) > 0.22 || wetAt(...at(k)))) k -= 0.1;
      pts.push(at(k));
    }
    const nearTown = [[...TOWN], ...HAMLETS.map(h => [h[1], h[2]])].some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 330);
    const south = (hAt(x, z - 10) - hAt(x, z + 10)) / 20;   // falling to the south: the sun's side
    const kind = nearTown && south > 0.03 && f % 3 !== 2 ? (f % 2 ? 'vigneto' : 'oliveto') : f % 9 === 4 ? 'girasoli' : 'grano';
    const o = { t: 'meadow', n: { vigneto: 'vineyard', oliveto: 'olive grove', girasoli: 'sunflower field', grano: 'wheat field' }[kind], p: pts, c: [x, z], a, w, d };
    OPEN.push(o);
    if (kind === 'vigneto') VINEYARDS.push(o); else if (kind === 'oliveto') OLIVES.push(o); else if (kind === 'girasoli') SUNFLOWERS.push(o);
    f++;
  }
}
const TREES = [];
const CYPRESS = 4, VINE = 1;
const BOXES = new Map(), boxOf = o => { if (!BOXES.has(o)) BOXES.set(o, o.poly.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [Infinity, Infinity, -Infinity, -Infinity])); return BOXES.get(o); };
const inAnyWater = (x, z) => WATER.some(o => { const b = boxOf(o); return x > b[0] - 1 && x < b[2] + 1 && z > b[1] - 1 && z < b[3] + 1 && insidePoly(x, z, o.poly); });
const clearOf = (x, z, gap) => !wetAt(x, z) && !inAnyWater(x, z) && !nearPath(x, z, gap) && Math.hypot(x - TX, z - TZ) > 90 && BUILT.every(b => Math.abs(b.x - x) > b.w / 2 + 3 || Math.abs(b.z - z) > b.d / 2 + 3);
// Vines in rows across the slope, a plant every 2.4 m, rows 3 m apart; olives in a grid 7 m apart.
const rows = (o, gap, step, size, kind, k = 0.8) => {
  const ca = Math.cos(o.a), sa = Math.sin(o.a);
  for (let v = -o.d * k; v <= o.d * k; v += gap) for (let u = -o.w * k; u <= o.w * k; u += step) {
    const x = o.c[0] + u * ca - v * sa, z = o.c[1] + u * sa + v * ca;
    if (insidePoly(x, z, o.p) && clearOf(x, z, 2) && edgeDist(x, z, o.p) > 3) TREES.push([+x.toFixed(1), +z.toFixed(1), +(size * (0.9 + rand() * 0.2)).toFixed(2), kind]);
  }
};
for (const o of VINEYARDS) rows(o, 3.6, 3.0, 0.26, VINE, 0.7);
for (const o of OLIVES) rows(o, 7, 7, 0.55, 1);
// Cypresses: in pairs along the lanes marked for them, a row up to each casale's door, a ring on the chapel's knoll, one or two
// by every borgo's church, and here and there alone on a ridge, the way they stand in every picture of this country.
for (const p of PATHS.filter(p => p.cypress)) {
  const total = lengthOf(p.line), [f0, f1] = p.cypress, pts = resample(p.line, 10);
  pts.forEach((q, i) => {
    const s = i * 10 / total;
    if (s < f0 || s > f1) return;
    const hd = headingAt(pts, i);
    for (const side of [-1, 1]) { const x = q[0] + Math.cos(hd) * side * (p.w + 2.6), z = q[1] - Math.sin(hd) * side * (p.w + 2.6); if (clearOf(x, z, 1.2)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.85 + rand() * 0.25).toFixed(2), CYPRESS]); }
  });
}
for (const b of FARMHOUSES) {
  const [, q] = nearestLaid(b.x, b.z), dx = q[0] - b.x, dz = q[1] - b.z, L = Math.hypot(dx, dz);
  if (L < 12 || L > 160) continue;
  for (let s = 9; s < L - 4; s += 9) for (const side of [-1, 1]) {
    const x = b.x + dx / L * s - dz / L * side * 4, z = b.z + dz / L * s + dx / L * side * 4;
    if (clearOf(x, z, 1.5)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.8 + rand() * 0.25).toFixed(2), CYPRESS]);
  }
}
for (const b of BUILT.filter(b => b.d === 14 && b.w === 8)) for (const side of [-1, 1]) { const x = b.x + side * 6.5, z = b.z + 9; if (clearOf(x, z, 1.5) || Math.hypot(x - TX, z - TZ) < 90) TREES.push([+x.toFixed(1), +z.toFixed(1), 0.95, CYPRESS]); }
for (let n = 0; n < 900; n++) {
  const x = -980 + rand() * 1960, z = -980 + rand() * 1960;
  if (z > COAST_Z(x) - 60 || steep(x, z) > 0.2 || !OPEN.some(o => o.n === 'wheat field' && insidePoly(x, z, o.p)) || !clearOf(x, z, 5)) continue;
  if (hAt(x, z) < rolling(x, z) - 4 || rand() < 0.75) continue;          // on the crests
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.9 + rand() * 0.3).toFixed(2), CYPRESS]);
}
// Umbrella pines behind the beach (the pineta), wide and flat-topped, between the sand and the coast road.
for (let n = 0; n < 1600; n++) {
  const x = -990 + rand() * 1560, z = COAST_Z(x) - 30 - rand() * 120;
  if (x > 560 || !clearOf(x, z, 3)) continue;
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.1 + rand() * 0.5).toFixed(2), 0]);
}

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 80,
  buildings: BUILT.map(b => ({ ...b, x: +(+b.x).toFixed(1), z: +(+b.z).toFixed(1) })),
  coop: COOP,
  sheds: SHEDS,
  shopName: 'Cicli del Corso', framebuilder: 'Telaista di Castelbianco', store: 'Alimentari Castelbianco', post: 'Poste di Castelbianco', bar: 'Enoteca del Corso',
  bridges: BRIDGES.map(({ n, a, b, w, style }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w, style })),
  dominoes: TABLES,
  courses: [
    { name: 'Uliveto', at: [700, 100], r: 120 },
    { name: 'Pineta', at: [-720, 640], r: 110 },
  ],
  spawn: { x: -140, z: -181, heading: Math.PI / 2 },     // outside the co-op, facing east along the Corso
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[-152, -201, 'behind the co-op'], [-163, -148, 'behind the duomo'], [-99, -158, 'behind the town hall']],
};
// ---------- sights ----------
{
  const spot = (name, f) => { const line = pathLine(name), i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { p: line[i], hd: headingAt(line, i) }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
  const within = (x, z, r) => { const [d, q] = nearestLaid(x, z); return d <= r ? [x, z] : [q[0] + (x - q[0]) / d * r, q[1] + (z - q[1]) / d * r]; };   // no farther than r from a path
  const cliff = x => [x, COAST_Z(x) - 14];
  PLACES.sights = [
    put('fountain', 'Fonte del Corso', -130, -160, 0, 'The town\'s fountain, in the piazza between the duomo and the town hall: a stone basin, a lion\'s mouth, water that has run since 1342. Fill your bottle. Everybody does.'),
    put('statue', 'Il Pioniere', -42, -180, -Math.PI / 2, 'A bronze rider in a wool jersey with spare tubes over his shoulders, on a steel bike with no gears to speak of. Somebody puts fresh flowers in his bottle cage.'),
    off('chapel', 'Cappella di Vitalba', 'Pieve a Salti', 0.55, 1, 22, 'A little chapel alone on a knoll in the wheat, with two cypresses at the door. It is locked. It has been photographed more times than the Pope.'),
    off('tomb', 'Tomba del Leone', 'Via Cava di San Rocco', 0.5, -1, 3.5, 'A door cut in the rock wall of the sunken lane, with a lion carved over it, worn to a lump. The Etruscans buried a family here, with their wine jars, two and a half thousand years ago.'),
    off('tub', 'Bagno Bianco', 'Le Balze Bianche', 0.2, -1, 12, 'A hot spring coming up through white travertine into a stone pool by the river, a hundred degrees all year. The Romans soaked here, then the Medici, now you.'),
    off('shrine', 'Edicola di San Rocco', 'Vidritta', 0.3, 1, 4, 'A wayside shrine at the crossroads: the saint of pilgrims and of dogs, with his dog. Plastic flowers, real candles, a bike bell somebody left as an offering.'),
    off('ape', 'L\'Ape di Beppe', 'Strada delle Vigne', 0.35, -1, 6, 'A three-wheeled Piaggio Ape, blue once, full of grape crates. Beppe has driven it up and down this road since 1979 at nineteen miles an hour, flat out.'),
    off('table', 'Tavola della Vendemmia', 'Strada delle Vigne', 0.65, 1, 7, 'A long table under a pergola at the vineyard\'s edge, where the pickers eat at harvest: bread, pecorino, last year\'s wine in jugs.'),
    off('bench', 'Belvedere del Poggio', 'Sentiero della Macchia', 0.04, 1, 5, 'A bench at the top of Poggio al Vento. The whole country in front of you: the crete in long gold swells, Castelbianco\'s towers, the sea shining at the bottom.'),
    off('cross', 'Croce di Pienzetta', 'Anello di Pienzetta', 0.4, 1, 6, 'An iron cross on the hilltop, put up after the war. On a clear day you can see Monte Amiata\'s cone from here.'),
    off('signpost', 'Bivio della Francigena', 'Vidritta', 0.62, -1, 4, 'A fingerpost where the old pilgrims\' road crosses: Roma 200, Siena 30, Canterbury 1,800. A scallop shell is painted on the post.'),
    off('trough', 'Fonte del Pellegrino', 'Sentiero del Borro', 0.5, 1, 5, 'A spring running into a stone trough under a fig tree. Pilgrims have stopped here for nine hundred years. So have cows.'),
    off('hives', 'Miele di Sulla', 'Lucignano d\'Asso', 0.4, 1, 8, 'Painted hives at a field\'s edge, the bees in the red clover. A jar by the gate, an honesty tin beside it.'),
    off('scarecrow', 'Lo Spaventapasseri', 'San Martino in Grania', 0.6, -1, 9, 'A scarecrow in a pink jersey and a cycling cap, arms out, over a field of sunflowers. The birds are not scared.'),
    off('hayhut', 'Il Fienile', 'Le Tolfe', 0.5, -1, 9, 'An old hay barn of brick, its sides a lattice to let the air through. Big round bales inside, swallows in the rafters.'),
    off('cairn', 'Ometto del Calanco', 'Sentiero dei Calanchi', 0.45, 1, 4, 'A stack of grey clay stones on a knife edge of the badlands. The rain wears the calanchi an inch or two lower every year; the cairn is rebuilt every spring.'),
    off('stonetower', 'Torre di Guardia', 'Monte Sante Marie', 0.62, 1, 14, 'A square watchtower from the wars between Siena and Florence, its top half gone. A fig grows out of the third floor.'),
    off('bench', 'Belvedere delle Crete', 'Monte Sante Marie', 0.3, -1, 5, 'A bench on the ridge where the white road runs along the top: clay hills to the edge of the world, in waves, and the road ahead winding over them.'),
    put('lighthouse', 'Faro di Capo Bianco', ...cliff(920), 0, 'A white lighthouse on the cliff above the cove. The keeper\'s house is a café now, open when the keeper\'s granddaughter feels like it.'),
    put('beachbar', 'Bagno Luna', ...within(380, COAST_Z(380) - 10, 40), Math.PI, 'A beach bar on the sand: striped umbrellas, a deckchair you can rent by the hour, cold Peroni, and a sign: no bikes on the sand (nobody minds).'),
    put('wreck', 'Relitto della Stella Maris', ...within(-700, COAST_Z(-700) - 5, 52), 0.6, 'The ribs of a fishing boat, half in the sand, driven ashore in the storm of 1966. Kids jump off it at high tide.'),
    put('anchor', 'L\'Ancora', 520, COAST_Z(520) - 12, 0.2, 'An old anchor set up by the cove for the fishermen of Marina who didn\'t come back. Somebody keeps it painted.'),
  ];
}

// ---------- biomes ----------
// Looks only (src/biomes.js). Holm oak and the macchia's dark evergreens on the steep ground and in the gullies, gold grass on
// the crete; poplars down the river; vines, olives and sunflowers in their own fields; umbrella pines behind the beach; grey
// clay in the calanchi.
const BIOMES = [
  { n: 'Tuscan macchia', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, evergreen: true, summer: [0x3a5a2c, 0x41622f, 0x355428], needles: [0x2f4a2c, 0x34502f], tall: 0.85, wide: 1.25, grass: 0xc2b06a, floor: 0x8a7448, bush: 0x4f6a35 },
  { n: 'Tuscan riverside', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, hi: 22, summer: [0x6a9a45, 0x77a54a, 0x86ad55], autumn: [0xe8c23a, 0xd8b23a, 0xb8a83a], tall: 1.35, wide: 0.7, grass: 0x8aa850, floor: 0x6f6a40, bush: 0x6a9a45 },
  { n: 'Tuscan pineta', x: 0, z: 760, rx: 1100, rz: 150, edge: 0.3, evergreen: true, needles: [0x2f4a2a, 0x355230], tall: 0.85, wide: 1.8, summer: [0x4f6a35], grass: 0xcfc493, floor: 0xb8a878, bush: 0x5a7040 },
  { n: 'Tuscan calanchi', x: CALANCHI[0], z: CALANCHI[1], rx: CALANCHI_R, rz: CALANCHI_R * 0.8, edge: 0.4, evergreen: true, summer: [0x6a7a55], tall: 0.7, grass: 0xb3a994, floor: 0xa39a86, bush: 0x8a8a6a },
  ...SUNFLOWERS.map(o => ({ n: 'Tuscan Sunflowers', x: o.c[0], z: o.c[1], rx: o.w + 6, rz: o.w + 6, edge: 0.3, grass: 0xe0c040, floor: 0xb8a040, bush: 0xe0b830 })),
  ...OLIVES.map(o => ({ n: 'Tuscan Olive groves', x: o.c[0], z: o.c[1], rx: o.w + 8, rz: o.w + 8, edge: 0.3, evergreen: true, needles: [0x2f4a2c], tall: 0.62, wide: 1.45, summer: [0x8a9a78, 0x94a482, 0x7f9070], grass: 0xb8ad68, floor: 0xa89a62, bush: 0x8a9a78 })),
  ...VINEYARDS.map(o => ({ n: 'Tuscan Vineyards', x: o.c[0], z: o.c[1], rx: o.w + 6, rz: o.w + 6, edge: 0.3, tall: 0.55, wide: 1.5, summer: [0x5f8a35, 0x6a943a], autumn: [0xb5382a, 0xc9a227, 0x8a2a35, 0xd8b23a], grass: 0x9aa84a, floor: 0x9a7a4a, bush: 0x5f8a3a })),
];

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const out = {
  name: 'Strade Bianche', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: [...WATER.filter(w => !w.stream), ...WATER.filter(w => w.stream)].map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),   // the still water first
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Strade Bianche: made up.',
};
writeFileSync(new URL('../src/strade.js', import.meta.url), '// Generated by tools/build_strade.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/strade.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${BRIDGES.length} stone bridges, ${BUILT.length} buildings (${FARMED} casali), ${TABLES.length} porch tables, ${ROCKS.length} rocks, ${TREES.length} planted trees (${TREES.filter(t => t[3] === CYPRESS).length} cypresses), ${OPEN.length} open patches (${VINEYARDS.length} vineyards, ${OLIVES.length} olive groves, ${SUNFLOWERS.length} sunflower fields)`);
writeFileSync('/tmp/sb/debug.json', JSON.stringify({ H: Array.from(H, v => Math.round(v * 10) / 10), COLS, paths: pieces.map(p => ({ k: p.k, n: p.n, p: p.line })), water: WATER.map(w => w.poly), open: OPEN.map(o => ({ t: o.t, n: o.n, p: o.p })), built: BUILT, trees: TREES.filter((t, i) => i % 3 === 0), bridges: BRIDGES, sheds: SHED_AT }));
