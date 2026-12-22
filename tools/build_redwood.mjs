// Builds src/redwood.js: Redwood Coast, a made-up 2 km island of old-growth redwoods on a foggy Pacific shore.
// Run from the game folder:  node tools/build_redwood.mjs  (about 15 s)
// Same kind of data as tools/build_driftless.mjs writes, and the same machinery (copied from it: noise, shapes, the path
// router, the bike park). Everything comes from fixed seeds, so a rerun gives the same world.
//
// The idea (Finn, 2026-12-21, from six pitched island maps: "Redwood Coast: old-growth giants, fern gullies, foggy fire roads
// up to a ridge lookout, and a lost coast beach"; then "keep developing new ones from that list"):
//   King Ridge: a long ridge down the island's west side, Lookout Peak (about 165 m) on it with a fire lookout tower, gravel fire
//     roads switchbacking up from the river and along the crest, and the Lost Coast under it: the ridge falls straight to a narrow
//     terrace and a long black sand beach with no road along it, only the Lost Coast Trail.
//   The Elk River: from the south of the island north past Tanbark, then west through the old-growth flats to a lagoon behind the
//     beach. Cathedral Flat and Big Tree Creek hold the giants; Fern Canyon cuts down to the sea in a slot hung with ferns.
//   Tanbark: an old logging town of painted Victorians on the river's east bank. The Bald Hills east of it: grass tops, oaks,
//     an elk prairie, and spruce bluffs falling to the sea. Hamlets: Black Sands on the coast, Elkhorn up in the hills, Mill Flat
//     down the river, Punta Niebla's light station on the point.
//   It is the fog belt: weather.js gives this island fog far more often than anywhere else.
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
let seed = 1850;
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
// The shore: a rounded square (a superellipse) so the island fills most of the map, wobbling in and out.
const SEA = 0;
const ISLE = (() => {
  const p = [], n = 240, P = 3, R = 880;
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r0 = 1 / Math.pow(Math.abs(c) ** P + Math.abs(s) ** P, 1 / P);
    const r = R * r0 * (1 + 0.05 * (2 * fbm(c * 3 + 10, s * 3 + 10, 1.2, 5, 3) - 1));
    p.push([20 + c * r, s * r]);
  }
  return p;
})();
const nearShore = nearLine([...ISLE, ISLE[0]], 260);
// Which 2 m cells are on the island, found once by scanlines (insidePoly on 240 corners for every look is slow).
const ISLE_IN = new Uint8Array(COLS * COLS);
for (let j = 0; j < COLS; j++) {
  const z = j * CELL - HALF, xs = [];
  for (let i = 0, m = ISLE.length; i < m; i++) { const [x1, z1] = ISLE[i], [x2, z2] = ISLE[(i + 1) % m]; if ((z1 <= z) !== (z2 <= z)) xs.push(x1 + (z - z1) / (z2 - z1) * (x2 - x1)); }
  xs.sort((a, b) => a - b);
  for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] + HALF) / CELL)); i <= Math.min(COLS - 1, Math.floor((xs[q + 1] + HALF) / CELL)); i++) ISLE_IN[j * COLS + i] = 1;
}
const onIsle = (x, z) => ISLE_IN[Math.round(clamp((z + HALF) / CELL, 0, COLS - 1)) * COLS + Math.round(clamp((x + HALF) / CELL, 0, COLS - 1))] === 1;
const shoreDist = (x, z) => { const c = nearShore(x, z); return Number.isFinite(c.d) ? c.d : 260; };
// King Ridge: its crest from the north end to the south, with the crest's height at each point.
const CREST = [[-440, -520, 100], [-415, -340, 128], [-390, -140, 150], [-410, 40, 146], [-415, 220, 140], [-385, 420, 128], [-330, 600, 95], [-260, 760, 55]];
const CREST_LINE = CREST.map(([x, z]) => [x, z]), CREST_LEN = lengthOf(CREST_LINE), nearCrest = (x, z) => polyDist(x, z, CREST_LINE);
const crestH = s => { let a = 0; for (let i = 0; i < CREST.length - 1; i++) { const L = Math.hypot(CREST[i + 1][0] - CREST[i][0], CREST[i + 1][1] - CREST[i][1]); if (a + L >= s) return CREST[i][2] + (CREST[i + 1][2] - CREST[i][2]) * sstep((s - a) / L); a += L; } return CREST[CREST.length - 1][2]; };
const PEAK = [-390, -140];
// The Bald Hills, east of the river: a broad rounded upland with grass on top, and lower swells to the south-east.
const HILLS = [[620, -200, 420, 460, 66], [640, 520, 280, 240, 30], [-20, -820, 220, 170, 24]];
function land(x, z) {
  const e = shoreDist(x, z), inside = onIsle(x, z);
  if (!inside) return SEA - 1.2 - 7 * sstep(e / 80);
  // Ridge: falls fast to the west (the Lost Coast), slower to the east (to the river). The distance is looked up at a point
  // pushed about by noise, so the ridge's flanks have spurs and hollows.
  const wx = x + 34 * (fbm(x, z, 220, 41, 2) - 0.5), wz = z + 34 * (fbm(x, z, 220, 42, 2) - 0.5);
  const c = nearCrest(wx, wz);
  let ridge = 0;
  {
    const s = clamp(c.s, 0, CREST_LEN), [px, pz] = pointOn(CREST_LINE, s), west = wx < px, W = west ? 380 : 600;
    // Past the crest's ends the ridge rounds off.
    const endD = c.s <= 0.01 ? Math.hypot(wx - CREST_LINE[0][0], wz - CREST_LINE[0][1]) : c.s >= CREST_LEN - 0.01 ? Math.hypot(wx - CREST_LINE[CREST_LINE.length - 1][0], wz - CREST_LINE[CREST_LINE.length - 1][1]) : c.d;
    const u = clamp(endD / W), top = crestH(s);
    ridge = top * (1 - (u + (sstep(u) - u) * 0.5));   // nearly straight flanks (about a third at most to the east), rounded at the crest and the foot
  }
  let hills = 0;
  for (const [hx, hz, rx, rz, hh] of HILLS) { const r = Math.hypot((x - hx) / rx, (z - hz) / rz); if (r < 1) hills = Math.max(hills, hh * (1 - sstep(r))); }
  const T = 10 + 16 * fbm(x, z, 420, 1) + 4 * (fbm(x, z, 110, 2) - 0.5) + Math.max(ridge, hills) + 0.25 * Math.min(ridge, hills);
  // The shore: a beach, then the land comes up. On the east the hills end in bluffs; on the west the beach is long and black.
  const L = 40 + 110 * (1 - sstep((x - 300) / 350)), r = sstep((e - 34) / L);
  return (0.7 + 0.022 * Math.min(e, 34)) * (1 - r) + T * r;
}

// ---------- the river and the creeks ----------
// The Elk River comes up the island from the south, past Tanbark, and turns west through the flats to the lagoon behind the
// beach. Creeks come down to it off King Ridge in steep fern gullies; Fern Canyon runs the other way, west, straight to the sea.
// Each valley: its line from head to mouth, the floor's half width, the side's width, the floor's height at the head and mouth.
const VALLEYS = [
  { n: 'Elk River', line: [[392, 805], [360, 700], [300, 560], [250, 360], [235, 160], [215, -40], [160, -250], [60, -430], [-120, -580], [-330, -660], [-520, -690], [-700, -700], [-900, -720]], half: 70, side: 150, top: 26, end: -0.6, creek: 6, steep: 1.1 },
  { n: 'Big Tree Creek', line: [[-330, 330], [-200, 380], [-60, 420], [100, 420], [250, 400]], half: 26, side: 90, top: 26, creek: 2.2, steep: 1.3 },
  { n: 'Bear Creek', line: [[-330, -330], [-200, -300], [-60, -260], [80, -230], [175, -200]], half: 10, side: 55, top: 30, creek: 1.8, steep: 1.4 },
  { n: 'Mill Creek', line: [[-230, 620], [-100, 660], [60, 690], [200, 690], [340, 680]], half: 16, side: 70, top: 22, creek: 2, steep: 1.3 },
  { n: 'Fern Canyon', line: [[-560, 300], [-640, 320], [-720, 345], [-790, 360], [-900, 372]], half: 5, side: 18, top: 9, end: -0.5, creek: 1.6, steep: 4, slot: true },
  { n: 'Spruce Creek', line: [[700, 180], [800, 200], [870, 230], [980, 250]], half: 8, side: 40, top: 7, end: -0.5, creek: 1.6, steep: 2 },
];
const pointOn = (line, s) => { for (let i = 0, a = 0; i < line.length - 1; i++) { const L = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); if (a + L >= s) { const u = (s - a) / L; return [line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u]; } a += L; } return line[line.length - 1]; };
for (const v of VALLEYS) {
  v.line = meander(v.line, v === VALLEYS[0] ? 18 : v.slot ? 3 : 7, 70 + v.n.length);
  v.len = lengthOf(v.line);
}
// Creeks into the river end on its line, at the river's floor there.
for (const v of VALLEYS.slice(1)) if (!('end' in v)) {
  const w = VALLEYS[0], [mx, mz] = v.line[v.line.length - 1], c = polyDist(mx, mz, w.line);
  v.line = [...v.line, pointOn(w.line, c.s)];
  v.len = lengthOf(v.line);
  v.end = w.top + (w.end - w.top) * Math.pow(clamp(c.s / w.len), 0.9) + 0.3;
}
// A creek's head is a little below the land where it starts, so its gully deepens as it goes down and doesn't start in a pit.
for (const v of VALLEYS.slice(1)) v.top = land(...v.line[0]) - v.top;
for (const v of VALLEYS) v.near = nearLine(v.line, v.half * 1.3 + v.side * 1.2 + 70);
const floorOf = (v, s) => v.top + (v.end - v.top) * Math.pow(clamp(s / v.len), v === VALLEYS[0] ? 0.9 : 0.55);   // creeks drop fast off the ridge, then run out easy
function ground(x, z) {
  let h = land(x, z);
  if (!onIsle(x, z)) return h;
  const wx = x + 40 * (fbm(x, z, 160, 51, 2) - 0.5), wz = z + 40 * (fbm(x, z, 160, 52, 2) - 0.5);
  for (const v of VALLEYS) {
    const c = v.near(v.slot ? x : wx, v.slot ? z : wz);
    if (!Number.isFinite(c.d)) continue;
    const half = v.half * (v.slot ? 1 : 0.75 + 0.5 * noise(x, z, 150, 31)), side = v.side * (0.8 + 0.4 * noise(x, z, 190, 32));
    const f = floorOf(v, c.s), u = clamp((c.d - half) / side), k = v.slot ? Math.pow(u, 0.35) : Math.pow(sstep(u), 1 / v.steep);
    // Fern Canyon is a slot: walls nearly sheer, the floor flat and wet.
    if (h > f) h = f + (h - f) * k;
  }
  return h;
}
const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) H[j * COLS + i] = ground(i * CELL - HALF, j * CELL - HALF);

// ---------- water ----------
function bedOf(line, end) {
  const pts = resample(line, 4), out = [];
  const top = ground(...pts[0]) - 1.2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, ground(...p) - 1.4, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const RIVER = VALLEYS[0].line;
const CREEKS = VALLEYS.map((v, i) => [v, v.line, bedOf(v.line, v.end), i ? 120 : 0, v.creek]);
const NEARC = new Map(CREEKS.map(([, line, , , half]) => [line, nearLine(line, half > 5 ? 60 : 22)]));
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
  for (const [, line, bed, from, half] of CREEKS) {
    const c = NEARC.get(line)(x, z), w = half * 3.2;
    if (c.d < w && c.s > from - 30) H[k] = Math.min(H[k], bed(c.s) + 0.9 + 2.2 * sstep((c.d - half) / (w - half)));
  }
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
const pondAt = (n, c, rx, rz, amp, sd) => ({ n, c, poly: blob(...c, rx, rz, amp, sd, 48) });
const LAGOON = pondAt('Elk Lagoon', [-640, -690], 95, 46, 0.18, 81);
const ELK_POND = pondAt('Elk Pond', [560, -330], 34, 26, 0.2, 82);      // up on the Bald Hills, where the elk drink
const DUNE_LAKE = pondAt('Dune Lake', [-765, 480], 28, 55, 0.22, 83);   // behind the beach at the south end of the Lost Coast
const PONDS = [ELK_POND, DUNE_LAKE, LAGOON];
const WATER = [];
for (const pd of PONDS) {
  // A pond lies in its hollow: its level is the lowest of the ground round its shore, less a little.
  pd.level = Math.max(SEA + 0.4, Math.min(...pd.poly.map(q => { const i = Math.round((q[0] + HALF) / CELL), j = Math.round((q[1] + HALF) / CELL); return H[j * COLS + i]; })) - 0.3);
  carve(pd.poly, (x, z) => pd.level - 0.5 - 2.4 * sstep(edgeDist(x, z, pd.poly) / 18), 3, pd.level + 0.35);
  WATER.push({ n: pd.n, y: +pd.level.toFixed(2), poly: pd.poly, deep: true });
  // Its shore laid back: the bank rises at one in five for 12 m round it, easing back into the land by 36 m, so you can fish from it anywhere.
  const xs = pd.poly.map(q => q[0]), zs = pd.poly.map(q => q[1]);
  for (let j = Math.max(0, Math.floor((Math.min(...zs) - 32 + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((Math.max(...zs) + 32 + HALF) / CELL)); j++)
    for (let i = Math.max(0, Math.floor((Math.min(...xs) - 32 + HALF) / CELL)); i <= Math.min(COLS - 1, Math.ceil((Math.max(...xs) + 32 + HALF) / CELL)); i++) {
      const x = i * CELL - HALF, z = j * CELL - HALF;
      if (insidePoly(x, z, pd.poly)) continue;
      const d = edgeDist(x, z, pd.poly);
      const k = j * COLS + i, cap = pd.level + 0.35 + 0.2 * Math.max(0, d - 2);
      if (d < 36 && H[k] > cap) H[k] -= (H[k] - cap) * (1 - sstep((d - 12) / 24));
    }
}
for (const [v, line, bed, from, half] of CREEKS) {
  for (const p of pools(line, bed, lengthOf(line), from)) {
    const mid = p.seg[Math.floor(p.seg.length / 2)];
    if (PONDS.some(pd => insidePoly(...mid, pd.poly)) || !onIsle(...mid)) continue;
    const poly = ribbon(p.seg, half);
    WATER.push({ n: v.n.replace(/ Canyon$/, ' Creek'), y: +Math.max(SEA + 0.2, p.level).toFixed(2), poly, stream: true });
    carve(poly, () => p.level - (half > 5 ? 1.4 : 0.8), 1.2, p.level + 0.25);
  }
}
// The sea: the whole square but the island, joined to the shore by a seam of no width at its west point.
const OCEAN = (() => {
  const k = ISLE.reduce((b, p, i) => p[0] < ISLE[b][0] ? i : b, 0), e = [-HALF - 2, ISLE[k][1]];
  const round = [...ISLE.slice(k), ...ISLE.slice(0, k + 1)].reverse();
  return [[-HALF - 2, -HALF - 2], [HALF + 2, -HALF - 2], [HALF + 2, HALF + 2], [-HALF - 2, HALF + 2], e, ...round, e];
})();
WATER.push({ n: 'the Pacific', y: SEA, poly: OCEAN, deep: true, sea: true });

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const WET = new Uint8Array(COLS * COLS);
function markWet() {
  WET.fill(0);
  WATER.forEach(w => {
    if (w.sea) {                                   // the sea: everything off the island
      for (let k = 0; k < WET.length; k++) if (!ISLE_IN[k]) WET[k] = 2;
      return;
    }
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
function plot(x, z, r, blend = 20) {
  const y = hAt(x, z);
  PLOTS.push([x, z, r]);
  for (let j = Math.floor((z - r - blend + HALF) / CELL); j <= Math.ceil((z + r + blend + HALF) / CELL); j++) for (let i = Math.floor((x - r - blend + HALF) / CELL); i <= Math.ceil((x + r + blend + HALF) / CELL); i++) {
    if (i < 0 || j < 0 || i >= COLS || j >= COLS || WET[j * COLS + i]) continue;
    const k = j * COLS + i, t = sstep((r + blend - Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z)) / blend);
    H[k] += (y - H[k]) * t;
  }
}
const TOWN = [320, 10];             // Tanbark, on the river's east bank
const HAMLETS = [['Black Sands', -560, 640, 40], ['Elkhorn', 640, -430, 32], ['Mill Flat', 430, 690, 36], ['Punta Niebla', -780, -330, 26]];
plot(...TOWN, 75, 60);            // eased out wide: the Bald Hills' foot rises just east of town
for (const [, x, z, r] of HAMLETS) plot(x, z, r + 6);
// Sea Lion Rocks: a bench of dark rock on the shore south of the light, in ledges, with tide pools.
const POINT = blob(-840, 120, 70, 90, 0.22, 84, 48);
{
  for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF;
    if (Math.abs(x - -840) > 110 || Math.abs(z - 120) > 120 || !insidePoly(x, z, POINT)) continue;
    const k = j * COLS + i, v = 7 * fbm(x, z, 40, 85), step = Math.floor(v / 1.3);
    H[k] = Math.max(H[k], 0.6 + (step + sstep((v / 1.3 - step - 0.75) / 0.25)) * 1.3 * sstep(edgeDist(x, z, POINT) / 25));
  }
}
// Hairpins are dearer here than on the other maps (70 against 22), so the fire roads up King Ridge make long legs.
// hairpin is dear, so a path up a steep slope makes a few long switchbacks rather than many short zigzags.
const RC = 4, RN = SIZE / RC + 1;
const used = new Uint8Array(RN * RN);            // 1 within a few metres of a laid path
const MOVES = [];
for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if ((di || dj) && (Math.abs(di) < 2 && Math.abs(dj) < 2 || Math.abs(di) + Math.abs(dj) === 3)) MOVES.push([di, dj, Math.hypot(di, dj) * RC, Math.atan2(di, dj)]);
const D = MOVES.length;
const TURN = MOVES.map(a => MOVES.map(b => { const t = Math.abs(((a[3] - b[3] + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t < 0.01 ? 0 : t < 0.5 ? 0.6 : t < 0.9 ? 2.5 : t < 1.7 ? 14 : t < 2.4 ? 70 : Infinity; }));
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




// ---------- where to lay things ----------
// A point `d` metres in from the shore, out from the island's middle at compass angle `a` (radians; 0 east, PI/2 south).
function coastAt(a, d) {
  const c = Math.cos(a), s = Math.sin(a);
  let r = 300;
  while (r < 1000 && onIsle(20 + c * r, s * r)) r += 2;
  return [Math.round(20 + c * (r - d)), Math.round(s * (r - d))];
}
const coastLine = (a0, a1, d, n) => [...Array(n).keys()].map(k => coastAt(a0 + (a1 - a0) * k / (n - 1), d));
// A point beside a valley's creek: `f` of the way down it, on its right (side 1, looking down it) or left (-1), `off` metres out.
function besideCreek(name, f, side, off) {
  const v = VALLEYS.find(v => v.n === name), [px, pz] = pointOn(v.line, f * v.len), [qx, qz] = pointOn(v.line, Math.min(v.len, f * v.len + 6));
  const L = Math.hypot(qx - px, qz - pz) || 1;
  return [Math.round(px + (qz - pz) / L * side * off), Math.round(pz - (qx - px) / L * side * off)];
}
const creekSide = (name, f, side, off, n) => [...Array(n).keys()].map(k => besideCreek(name, f[0] + (f[1] - f[0]) * k / (n - 1), side, off));
// A point on King Ridge's east flank at height h, level with z: walking east from the crest until the ground is below h.
const contour = (z, h) => { let x = -400; while (x < 200 && hAt(x, z) > h) x += 3; return [x, z]; };
const LOOKOUT = [PEAK[0] + 6, PEAK[1] + 4];

// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the grade it tries to stay under;
// via: the places it must pass. wiggle: metres of sway either side for singletrack. pace: sprint par speed in m/s.
// Paved: Main Street, the Elk River Road down the valley to the lagoon and up it to Mill Flat. Gravel: the fire roads up King
// Ridge and along its crest (fog, mostly), the Wilder Ridge Road over its south end to Black Sands, the Bald Hills Road, the
// Bluff Road along the east shore, the Light Road to Punta Niebla. Singletrack: everything else, and no road at all on the Lost Coast.
const PATHS_SPEC = [
  { n: 'Main Street', k: 'road', w: 3.2, g: 0.06, via: [[262, 10], [320, 10], [400, 10]], straight: true },
  { n: 'Elk River Road', k: 'road', w: 3.0, g: 0.06, via: [[262, 10], [240, -150], [170, -330], [40, -480], [-140, -600], [-330, -620], [-500, -625]] },
  { n: 'Elk River Road', k: 'road', w: 3.0, g: 0.06, via: [[400, 10], [345, 200], [345, 430], [420, 600], [440, 690], [440, 900]] },
  { n: 'Light Road', k: 'gravel', w: 2.2, g: 0.085, via: [[-500, -625], [-640, -610], [-740, -500], [-780, -360]], pace: 8 },
  { n: 'Lookout Fire Road', k: 'gravel', w: 2.3, g: 0.11, via: [[225, -190], [60, -150], [-120, -170], [-260, -120], LOOKOUT], pace: 5.5 },
  { n: 'King Crest Fire Road', k: 'gravel', w: 2.2, g: 0.11, via: [LOOKOUT, [-413, -300], [-436, -460], [-400, -570], [-330, -615]], pace: 7.5 },
  { n: 'King Crest Fire Road', k: 'gravel', w: 2.2, g: 0.11, via: [LOOKOUT, [-410, 40], [-415, 220], [-385, 420], [-340, 585]], pace: 7.5 },
  { n: 'Wilder Ridge Road', k: 'gravel', w: 2.2, g: 0.095, via: [[345, 530], [160, 560], [-60, 560], [-250, 650], [-380, 760], [-520, 740], [-600, 690]], pace: 7 },
  { n: 'Bald Hills Road', k: 'gravel', w: 2.2, g: 0.09, via: [[400, 10], [500, -100], [600, -260], [640, -430]], pace: 7 },
  { n: 'Elkhorn Ridge Road', k: 'gravel', w: 2.2, g: 0.09, via: [[640, -430], [700, -640], [520, -790], [280, -760], [140, -560], [40, -480]], pace: 8 },
  { n: 'Bluff Road', k: 'gravel', w: 2.2, g: 0.09, via: [[640, -430], ...coastLine(-1.1, 0.6, 70, 7), [440, 690]], pace: 8.5 },
  // Singletrack.
  { n: 'Lost Coast Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[-780, -360], ...coastLine(Math.PI * 1.06, Math.PI * 0.79, 40, 9), [-600, 690]], wiggle: 1.5, ford: true, pace: 7.5 },
  { n: 'Fern Canyon Trail', k: 'dirt', w: 1.0, g: 0.17, via: [...creekSide('Fern Canyon', [0.92, 0.3], 1, 2.5, 5), [-470, 260], [-415, 220]], wiggle: 0.6, ford: true, pace: 7 },
  { n: 'Big Tree Trail', k: 'dirt', w: 1.0, g: 0.12, via: creekSide('Big Tree Creek', [0.96, 0.08], -1, 14, 7), wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Cathedral Loop', k: 'dirt', w: 1.0, g: 0.08, loop: [200, 520, 75, 55] },
  { n: 'Bear Creek Trail', k: 'dirt', w: 1.0, g: 0.18, via: creekSide('Bear Creek', [0.95, 0.1], 1, 9, 6), wiggle: 2, ford: true, pace: 7.5, gardens: true },
  { n: 'Mill Creek Trail', k: 'dirt', w: 1.0, g: 0.13, via: creekSide('Mill Creek', [0.95, 0.1], -1, 10, 6), wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'Huckleberry Traverse', k: 'dirt', w: 1.0, g: 0.12, via: [-230, -150, -60, 40, 140, 240, 330].map(z => contour(z, 78)), wiggle: 2.5, ford: true, pace: 8, rollers: true },
  { n: 'Tanoak Descent', k: 'dirt', w: 1.1, g: 0.2, via: [[-300, -170], [-230, -330], [-80, -430], [60, -455]], wiggle: 2, pace: 8.5, jumps: true },
  { n: 'Elk Prairie Loop', k: 'dirt', w: 1.0, g: 0.12, loop: [600, -210, 150, 115] },
  { n: 'Spruce Bluff Trail', k: 'dirt', w: 1.0, g: 0.13, via: coastLine(-0.95, 0.75, 26, 10), wiggle: 1.5, ford: true, pace: 8 },
  { n: 'Sea Lion Rocks', k: 'rock', w: 1.4, g: 0.2, loop: [-805, 120, 36, 55] },
  { n: 'Lagoon Trail', k: 'dirt', w: 1.0, g: 0.1, via: [[-500, -625], [-620, -650], [-720, -655], [-790, -610]], wiggle: 1.5 },
  { n: 'Dune Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[-560, 640], [-660, 560], [-705, 430]], wiggle: 2 },
  { n: 'Goosepen Trail', k: 'dirt', w: 1.0, g: 0.13, via: [[160, 560], [60, 470], ...[340, 230, 120, 20, -80].map(z => contour(z, 40))], wiggle: 2.5, ford: true, pace: 8 },
  // The east: a creek trail across the lowland to Mill Flat, a rolling trail over the elk meadows, and Spruce Creek's.
  { n: 'Prairie Creek Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[400, 10], [480, 120], [560, 260], [640, 380], [720, 470]], wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Elk Meadow Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[640, -430], [700, -260], [720, -80], [760, 80]], wiggle: 2, ford: true, pace: 8.5, rollers: true },
  { n: 'Lupine Trail', k: 'dirt', w: 1.0, g: 0.12, via: coastLine(Math.PI * 1.2, Math.PI * 0.86, 150, 8), wiggle: 2, ford: true, pace: 8 },
  { n: 'Elkhorn Loop', k: 'dirt', w: 1.0, g: 0.12, loop: [430, -600, 110, 80] },
  { n: 'Spruce Creek Trail', k: 'dirt', w: 1.0, g: 0.12, via: creekSide('Spruce Creek', [0.05, 0.9], -1, 9, 5), wiggle: 1.5, ford: true },
];
// Banana Slug: a flow line down King Ridge's east flank from the Huckleberry Traverse to the Goosepen Trail, berms on every turn,
// laid last so every trail before it keeps its line.
const SLUG_TOP = contour(110, 78), SLUG_BOTTOM = contour(250, 40);
PATHS_SPEC.push({ n: 'Banana Slug', k: 'dirt', w: 1.5, g: 0.15, groomed: true, via: zigzag(SLUG_TOP, SLUG_BOTTOM, 90, 8, 0), wiggle: 1, pace: 8.5, park: 'flow' });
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
for (const p of PATHS.filter(p => p.park)) p.line = resample(chaikin(openHairpins(p.line, 6), 2), 3);
// ---------- bridges ----------
// Where a road, a gravel road crosses the river or a creek it goes straight over on a little covered
// bridge, roofed (Humboldt County still has a few covered bridges),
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
    if (len > 40 || Math.abs(hAt(...A) - hAt(...B)) > len * 0.1 || !wetAt(m[0] + uz * side, m[1] - ux * side) && !wetAt(m[0] - uz * side, m[1] + ux * side)) { out.push(L[i]); continue; }
    // Not where a bridge is already (a road that hairpins across a creek crosses it twice, the second time on a culvert), and
    // not where the creek lies in a slot so deep that a deck 3 m over the water is no higher than the banks.
    const deck = (Math.max(hAt(...A), level + 3) + Math.max(hAt(...B), level + 3)) / 2;
    if (deck - hAt(...m) < 0.8 || BRIDGES.some(o => Math.hypot(m[0] - (o.a[0] + o.b[0]) / 2, m[1] - (o.a[1] + o.b[1]) / 2) < len / 2 + Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) / 2 + 12)) { out.push(L[i]); continue; }
    for (const end of [A, B]) raiseTo(end, level + 3, [A, B]);
    out.splice(out.length - (i - s));                // back to the start of the bridge, then straight over
    out.push(...resample([A, B], 3));
    BRIDGES.push({ n: bridgeName(p, w), a: A, b: B, w: +(2 * p.w + 0.8).toFixed(1), path: p.n });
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

// Every trail joins the rest. A piece the others can't be ridden to (a loop laid on its own, a trail whose end missed the
// one it was meant to meet, a stretch cut off between fords) gets a dry spur, under its own name, to the nearest path that
// can: other riders' way over the paths is worked out at load, before the footbridges, and a hamlet reached only by such a
// trail was out of their reach. Stubs under 60 m are left as they are.
{
  const comps = () => {
    const par = pieces.map((_, i) => i), f = i => par[i] === i ? i : (par[i] = f(par[i]));
    const cells = new Map(), key = (x, z) => `${Math.floor(x / 3)},${Math.floor(z / 3)}`;
    pieces.forEach((p, i) => p.line.forEach(([x, z]) => { const k = key(x, z); (cells.get(k) ?? cells.set(k, []).get(k)).push([i, x, z]); }));
    pieces.forEach((p, i) => p.line.forEach(([x, z]) => {
      const cx = Math.floor(x / 3), cz = Math.floor(z / 3);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [j, qx, qz] of cells.get(`${cx + a},${cz + b}`) ?? []) if (j !== i && Math.hypot(qx - x, qz - z) < 2) par[f(i)] = f(j);
    }));
    const g = new Map();
    pieces.forEach((p, i) => { const r = f(i); (g.get(r) ?? g.set(r, []).get(r)).push(i); });
    return [...g.values()].map(ids => ({ ids, len: ids.reduce((s, i) => s + lengthOf(pieces[i].line), 0) })).sort((a, b) => b.len - a.len);
  };
  const gave = new Set();
  for (let tries = 0; tries < 30; tries++) {
    const [main, ...rest] = comps(), lone = rest.find(c => c.len >= 60 && !gave.has(c.ids[0]));
    if (!lone) break;
    let best = [Infinity];
    for (const i of lone.ids) for (const a of pieces[i].line) for (const j of main.ids) for (const b of pieces[j].line) {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d < best[0]) best = [d, a, b, pieces[i]];
    }
    const [d, a, b, p] = best, spec = { g: 0.14 };
    let line;
    try { line = d < 6 ? [[...a], [...b]] : resample(chaikin(pull(route(a, b, spec), spec), 2), 3); }
    catch { gave.add(lone.ids[0]); console.log(`  ${p.n || 'a path'} could not be joined to the rest`); continue; }
    line[0] = [...a]; line[line.length - 1] = [...b];
    pieces.push({ k: p.k === 'road' ? 'gravel' : p.k === 'rock' ? 'dirt' : p.k, w: Math.min(p.w, 2.2), n: p.n, line, spur: true });
    console.log(`  ${p.n || 'a path'} joined to the rest by a ${Math.round(lengthOf(line))} m spur`);
  }
}

// Sea Lion Rocks' trail finds a way round the ledges: the ground under them is eased into ramps (the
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
const slope = (x, z, r = 3) => Math.hypot(hAt(x + r, z) - hAt(x - r, z), hAt(x, z + r) - hAt(x, z - r)) / (2 * r);
// Sandstone and greywacke boulders lying on King Ridge's steep flanks, and dark rock tumbled on the Lost Coast's beach.
for (let n = 0; n < 4000; n++) {
  const x = -980 + rand() * 1960, z = -980 + rand() * 1960, r = 0.5 + rand() ** 2 * 1.8;
  if (!onIsle(x, z) || wetAt(x, z) || nearPath(x, z, r + 3) || slope(x, z) < 0.3) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.3).toFixed(2)]);
}
for (let n = 0; n < 220; n++) {
  const a = Math.PI * (0.62 + rand() * 0.75), [x, z] = coastAt(a, 4 + rand() * 26), r = 0.5 + rand() * 1.2;
  if (!wetAt(x, z) && !nearPath(x, z, r + 2.5) && Math.hypot(x - -600, z - 690) > 60) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.4 + rand() * 1.1).toFixed(2)]);
}

// ---------- Tanbark, the hamlets and the sheds ----------
// Tanbark: an old mill town of painted wooden houses on the Elk River's east bank, Main Street running east from the river.
const WHITE = 0xf2efe6, CREAM = 0xe8dcc0, SHAKE = 0x8a5a3a, BOARD = 0x6e5440, SHED = 0x7b6a55, RUST = 0x8a4a2f;
const HOUSE = [0x6f8fa8, 0xd9c27a, 0xb5533c, 0x8fb0a0, 0xc98a9a, WHITE, 0x7a6aa0, CREAM];
const [TX, TZ] = TOWN;
const TOWN_BUILDINGS = [
  { x: 282, z: -4, w: 16, d: 12, h: 5.5, color: RUST, porch: 1 },                           // the bike co-op, in the old tannery's brick
  { x: 305, z: -3, w: 12, d: 10, h: 4.5, color: 0xd9c27a, roof: 'gable', porch: 1 },        // the café
  { x: 328, z: -4, w: 14, d: 10, h: 5, color: 0x6f8fa8, roof: 'gable', porch: 1 },          // the bike shop
  { x: 350, z: -3, w: 10, d: 9, h: 4.5, color: SHAKE, roof: 'gable' },                      // your garage
  { x: 284, z: 26, w: 12, d: 10, h: 6.5, color: 0xc98a9a, roof: 'gable', porch: 1 },        // a Victorian with a turret's worth of trim
  { x: 308, z: 27, w: 18, d: 12, h: 8, color: WHITE, roof: 'gable', porch: 1 },             // the Tanbark Hotel
  { x: 333, z: 26, w: 11, d: 10, h: 5, color: 0x8fb0a0, roof: 'gable', porch: 1 },
  { x: 355, z: 25, w: 12, d: 9, h: 5, color: 0x7a6aa0, roof: 'gable', porch: 1 },
  { x: 376, z: 27, w: 9, d: 14, h: 6.5, color: WHITE, roof: 'gable' },                      // the Grange hall
  { x: 372, z: -4, w: 12, d: 10, h: 7, color: BOARD, roof: 'gable' },                       // the old mill office, board and batten
  { x: 300, z: 52, w: 10, d: 9, h: 4.5, color: 0xb5533c, roof: 'gable', porch: 1 },
  { x: 340, z: 52, w: 10, d: 9, h: 4.5, color: CREAM, roof: 'gable', porch: 1 },
  { x: 296, z: -32, w: 10, d: 9, h: 4.5, color: 0xd9c27a, roof: 'gable', porch: 1 },
  { x: 344, z: -32, w: 22, d: 12, h: 8, color: 0x7a7468, roof: 'gable' },                   // the shingle mill's shed
];
const COOP = { name: 'Big Tree Bike Co-op', x: 282, z: 6, door: [282, 2], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true };
const SHEDS = [
  ['King Ridge Fire Station', -300, -110, false, ['frame', 'drivetrain', 'tyres'], true, true],
  ['Black Sands Surf & Cycle', -560, 650, false, ['saddle', 'bars', 'grips', 'cargo'], true, false],
  ['Elkhorn Feed & Tack', 630, -470, false, ['hubs', 'brakes', 'drivetrain'], false, true],
  ['Mill Flat Mercantile', 420, 650, false, ['saddle', 'pedals', 'tyres', 'grips'], true, false],
  ['Fern Canyon Hut', -600, 290, true, ['tyres', 'brakes', 'frame']],
  ['Spruce Bluff Smokehouse', 830, 130, false, ['hubs', 'grips', 'cargo'], true, false],
  ['Big Tree Woodworks', 80, 440, false, ['frame', 'saddle', 'cargo'], false, true],
  ['Punta Niebla Light Station', -760, -330, false, ['bars', 'pedals', 'grips', 'tyres'], true, false],
  ['Goosepen Stump', -60, 300, true, ['frame', 'drivetrain', 'saddle']],
  ['Driftwood Shack', -800, -30, true, ['drivetrain', 'brakes', 'hubs']],
];
function besideAt(x, z) {
  let best = [Infinity, null, 0];
  for (const p of pieces) if (p.k !== 'road' && p.n) p.line.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best[0]) best = [d, p, i]; });
  const [, p, i] = best, j = Math.min(i, p.line.length - 2), dx = p.line[j + 1][0] - p.line[j][0], dz = p.line[j + 1][1] - p.line[j][1], len = Math.hypot(dx, dz) || 1;
  for (const s of [1, -1]) {
    const sx = p.line[i][0] - s * dz / len * 9, sz = p.line[i][1] + s * dx / len * 9;
    if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([ox, oz]) => !wetAt(sx + ox, sz + oz) && pathGap(sx + ox, sz + oz) > 0)
      && [[12, 0], [-12, 0], [0, 12], [0, -12]].every(([ox, oz]) => !wetAt(sx + ox, sz + oz))) return [sx, sz];
  }
  return [p.line[i][0] + 9, p.line[i][1]];
}
// A workshop wants dry ground all round its yard (check.mjs: no water within 14 m): where the trail beside the spot asked for
// runs by the water, the spot moves up to 150 m to one that doesn't.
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
    if (!fits(x, z, b.w, b.d, 4) || pathGap(x, z) < hyp + 4 || !dryAround(x, z, hyp + 10) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < hyp + 9)) continue;
    const out = { ...b, x, z };
    BUILT.push(out);
    return out;
  }
  return null;
}
const house = (i, more) => ({ w: 9, d: 7, h: 4.5, color: HOUSE[i % HOUSE.length], roof: 'gable', ...more });
const KINDS = {
  'Black Sands': [{ w: 12, d: 9, h: 4.5, color: 0x5f7f8a, roof: 'gable', table: 'Dusty', porch: 1 }, house(0), { w: 6, d: 5, h: 3.2, color: BOARD, roof: 'gable' }, house(4), { w: 8, d: 6, h: 3.5, color: 0xd9c27a }],
  'Elkhorn': [{ w: 12, d: 9, h: 5, color: WHITE, roof: 'gable', table: 'Rosa', porch: 1 }, { w: 16, d: 11, h: 7.5, color: 0x9a3a2a, roof: 'gable' }, house(2), { w: 5, d: 4, h: 3, color: BOARD, roof: 'gable' }],
  'Mill Flat': [{ w: 11, d: 8, h: 4.5, color: SHAKE, roof: 'gable', table: 'Hank', porch: 1 }, { w: 20, d: 10, h: 6, color: 0x7a7468, roof: 'gable' }, house(3), house(6), { w: 6, d: 5, h: 3.2, color: BOARD, roof: 'gable' }],
  'Punta Niebla': [{ w: 11, d: 8, h: 4.5, color: WHITE, roof: 'gable', table: 'Lupe', porch: 1 }, { w: 7, d: 6, h: 4, color: WHITE, roof: 'gable' }, { w: 5, d: 4, h: 3, color: 0xb5533c, roof: 'gable' }],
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
// Cabins in the woods by the trails: shake-roofed cabins, a few bigger barns of split redwood, a woodshed or two, well apart.
{
  const trails = pieces.filter(p => p.n && p.k !== 'road' && !p.park && p.line.length > 30);
  let placed = 0;
  for (let n = 0; n < 700 && placed < 16; n++) {
    const p = trails[Math.floor(rand() * trails.length)], i = 2 + Math.floor(rand() * (p.line.length - 4)), hd = headingAt(p.line, i), side = rand() < 0.5 ? 1 : -1, off = 7 + rand() * 3;
    const x = p.line[i][0] + Math.cos(hd) * side * off, z = p.line[i][1] - Math.sin(hd) * side * off;
    const big = placed % 4 === 0, w = big ? 11 + rand() * 4 : 3.5 + rand() * 2.5, d = big ? 7 : 3 + rand() * 2, hyp = Math.hypot(w, d) / 2;
    if (!onIsle(x, z) || Math.abs(x) > HALF - 40 || Math.abs(z) > HALF - 40 || pathGap(x, z) < hyp + 2.5 || !dryAround(x, z, hyp + 10)) continue;
    if (BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 75) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < 60) || Math.hypot(x - TX, z - TZ) < 160) continue;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 70)) continue;
    const hs = [[-w / 2 - 1, 0], [w / 2 + 1, 0], [0, -4], [0, 4]].map(([ox, oz]) => hAt(x + ox, z + oz));
    if (Math.max(...hs) - Math.min(...hs) > 2.5) continue;
    BUILT.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: +w.toFixed(1), d: +d.toFixed(1), h: +(big ? 5 : 2.6 + rand() * 0.8).toFixed(1), color: big ? 0x7a4a32 : [SHED, BOARD, SHAKE, 0x5f5a50][placed % 4], roof: big || placed % 3 ? 'gable' : undefined });
    placed++;
  }
}

// ---------- open land and planted trees ----------
const pathLine = name => PATHS.find(p => p.n === name).line;
// The coastal prairie: the Lost Coast's terrace between the beach and King Ridge's foot, grass and lupine where the fog blows in,
// and the Bald Hills' grassy tops east of the river, where the elk graze. Each patch from a grid of tries, on ground no
// steeper than one in five, kept out of the creeks.
const OPEN = [
  { t: 'meadow', n: 'Tanbark', p: blob(...TOWN, 130, 85, 0.2, 40) },
  { t: 'beach', n: 'the Lost Coast', p: ribbon([...ISLE, ISLE[0]], 22, 0) },
  { t: 'slickrock', n: 'Sea Lion Rocks', p: POINT },
  { t: 'meadow', n: 'Bald Hills', p: blob(610, -230, 230, 260, 0.25, 41) },
  ...HAMLETS.map(([n, x, z, r], i) => ({ t: 'meadow', n, p: blob(x, z, r + 14, r + 10, 0.2, 60 + i) })),
];
for (let gx = -HALF + 50; gx < HALF - 30; gx += 80) for (let gz = -HALF + 50; gz < HALF - 30; gz += 80) {
  const x = gx + (noise(gx, gz, 1, 91) - 0.5) * 40, z = gz + (noise(gz, gx, 1, 92) - 0.5) * 40;
  if (!onIsle(x, z) || wetAt(x, z) || slope(x, z, 10) > 0.2) continue;
  const prairie = x < -480 && shoreDist(x, z) < 240, bald = Math.hypot((x - 620) / 420, (z + 200) / 460) < 0.9 && hAt(x, z) > 40;
  if (!prairie && !bald) continue;
  OPEN.push({ t: noise(x, z, 200, 93) < 0.4 ? 'sparse' : 'meadow', n: prairie ? 'coastal prairie' : 'Bald Hills', p: blob(x, z, 46, 38, 0.3, 120 + OPEN.length, 14) });
}
const TREES = [];
const clearOf = (x, z, gap) => onIsle(x, z) && shoreDist(x, z) > 30 && [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([ox, oz]) => !wetAt(x + ox, z + oz)) && !nearPath(x, z, gap) && Math.hypot(x - TX, z - TZ) > 60 && BUILT.every(b => Math.abs(b.x - x) > b.w / 2 + 3 || Math.abs(b.z - z) > b.d / 2 + 3);
// The old-growth: giant redwoods (pines to the game, drawn tall and dark by their biome), crowded on the flats by Big Tree Creek
// and in Cathedral Flat, where they stand in family rings round the stumps of their parents.
const GROVES = [[200, 520, 90, 70], [-60, 420, 140, 60], [-230, 380, 90, 50], [60, 690, 110, 45]];
for (const [cx, cz, rx, rz] of GROVES) for (let n = 0; n < 160; n++) {
  const a = rand() * Math.PI * 2, r = Math.sqrt(rand()), x = cx + Math.cos(a) * rx * r, z = cz + Math.sin(a) * rz * r;
  if (!clearOf(x, z, 4) || slope(x, z) > 0.35 || TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 9)) continue;
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(2.8 + rand() * 1.0).toFixed(2), 0]);
  // A fairy ring: three to six younger ones round the old tree.
  if (rand() < 0.35) for (let k = 0, m = 3 + Math.floor(rand() * 4); k < m; k++) {
    const b = k / m * Math.PI * 2 + rand() * 0.4, fx = x + Math.cos(b) * 5, fz = z + Math.sin(b) * 5;
    if (clearOf(fx, fz, 3)) TREES.push([+fx.toFixed(1), +fz.toFixed(1), +(1.5 + rand() * 0.6).toFixed(2), 0]);
  }
}
// Oaks on the Bald Hills' grass, wind-bent Sitka spruce and cypress on the headlands.
for (const o of OPEN.filter(o => o.n === 'Bald Hills' || o.n === 'coastal prairie')) for (let n = 0; n < 2; n++) {
  const [cx, cz] = o.p[Math.floor(rand() * o.p.length)], [mx, mz] = o.p.reduce((s, q) => [s[0] + q[0] / o.p.length, s[1] + q[1] / o.p.length], [0, 0]), t = 0.3 + rand() * 0.5;
  const x = mx + (cx - mx) * t, z = mz + (cz - mz) * t;
  if (clearOf(x, z, 5)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.4 + rand() * 0.8).toFixed(2), o.n === 'Bald Hills' ? 1 : 0]);
}

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 70,
  framesNear: [320, -55],     // the framebuilder's shed is looked for round here, behind Main Street's south side
  buildings: BUILT.map(b => ({ ...b, x: +(+b.x).toFixed(1), z: +(+b.z).toFixed(1) })),
  coop: COOP,
  sheds: SHEDS,
  bridges: BRIDGES.map(({ n, a, b, w, style }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w, ...(style && { style }) })),
  dominoes: TABLES,
  courses: [
    { name: 'Bald Hills', at: [560, -120], r: 130 },
    { name: 'Mill Flat', at: [430, 800], r: 120 },
    { name: 'Lost Coast', at: [-640, -60], r: 120 },
  ],
  // Hang gliders off King Ridge's west face over the coastal prairie, and off the Bald Hills; the helicopter flies you up from town.
  helipad: { name: 'Tanbark Helipad', x: 395, z: 60 },
  gliders: [{ name: 'King Ridge Lookout', x: PEAK[0] - 40, z: PEAK[1] }, { name: 'Wilder Ridge', x: -400, z: 420 }, { name: 'Bald Hills', x: 600, z: -230 }],
  spawn: { x: 296, z: 10, heading: Math.PI / 2 },     // outside the co-op, facing east down Main Street
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[282, -14.5, 'behind the co-op'], [308, 37.5, 'behind the hotel'], [376, 38.5, 'behind the Grange']],
};
// ---------- sights ----------
// Things to come across, each found once by riding or walking up to it (world.SIGHTS, sightMesh.js draws them). `on` sights
// stay where they are put (a is the trail's heading, w the gap); the others stand `out` metres to one side and world.js moves
// each to the nearest clear spot.
{
  const spot = (name, f) => { const line = pathLine(name), i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { line, i, p: line[i], hd: headingAt(line, i) }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
  // The drive-through tree stands over Big Tree Trail where it runs straight and nearly level.
  const tree = (() => { const line = pathLine('Big Tree Trail'); let best = [Infinity, 10]; for (let i = 8; i < line.length - 8; i++) { const b = bend(line, i, 10), g = Math.abs(hAt(...line[i + 3]) - hAt(...line[i - 3])) / 18; if (b + g * 4 < best[0]) best = [b + g * 4, i]; } return spot('Big Tree Trail', best[1] / (line.length - 1)); })();
  // Sea stacks stand off the Lost Coast's beach in a few metres of sea: found from the sand.
  const stacks = [[Math.PI * 0.93, 'Cathedral Stack', 'A sea stack the height of a church, its top shaggy with grass and a lone cypress. Cormorants nest on the seaward side and the swell booms through an arch at its foot.'],
    [Math.PI * 1.13, 'The Sisters', 'Three stacks in a row, the last of a headland the sea took. At low tide you can walk to the first one. Don\'t.']].map(([a, n, say]) => {
    const [x, z] = coastAt(a, -12);
    return { k: 'seastack', n, x, z, a: 0, on: 1, r: 45, afloat: 1, say };
  });
  PLACES.sights = [
    put('bigslug', 'Sluggo', 300, 16.5, 0, 'A banana slug ten feet long, yellow fibreglass with black spots, on a plinth outside the café. The college team\'s mascot, adopted by the town. People leave him a leaf.'),
    { k: 'drivethru', n: 'The Chandelier Tree', x: +tree.p[0].toFixed(1), z: +tree.p[1].toFixed(1), a: +tree.hd.toFixed(3), w: 3, on: 1, say: 'A coast redwood two hundred and sixty feet tall with a hole cut through its foot in 1937, big enough for a Model T. Ride through. Everyone does. Ring your bell.' },
    put('firetower', 'King Ridge Lookout', LOOKOUT[0] + 14, LOOKOUT[1] + 10, 0, 'A fire lookout on stilts at the top of King Ridge, a glass cab on four legs. On a clear day you see the whole island and three others. On most days you see fog, and the tops of the redwoods coming through it like masts.'),
    put('lighthouse', 'Punta Niebla Light', -800, -350, 0, 'A white tower on the point, its foghorn louder than its light. The keeper\'s house is a bike shop now.'),
    put('stumphouse', 'The Stump House', 120, 470, 0, 'A house built in a redwood stump, with a door, a window and a stovepipe. A family of four lived in it through the winter of 1902. It smells of woodsmoke still.'),
    off('wreck', 'The Fannie Hare', 'Lost Coast Trail', 0.62, -1, 18, 'The ribs of a lumber schooner, wrecked on the Lost Coast in 1901 with a cargo of redwood shakes. The shakes washed up for a year. Half of Black Sands is roofed with them.', { a: 0.6 }),
    ...stacks,
    off('bench', 'Lost Coast Bench', 'Lost Coast Trail', 0.45, 1, 5, 'A bench of one redwood plank, facing the sea. Whales go by in spring, close in. The fog comes in at four.'),
    off('skull', 'Elk Antlers', 'Elk Prairie Loop', 0.3, 1, 7, 'A bull elk\'s antlers wired to a fence post, twelve points. The herd grazes this prairie at dawn and dusk, and the bulls bugle in the fall.'),
    off('windpump', 'Elkhorn Windmill', 'Bald Hills Road', 0.6, -1, 9, 'A windmill over a stock tank on the open hills, the last of the sheep ranch that was here. The elk drink from it now.'),
    off('trough', 'Fern Canyon Spring', 'Fern Canyon Trail', 0.5, -1, 3, 'Water dripping off fifty feet of five-finger fern into a split-log trough. Cold, and it tastes of moss.'),
    off('cairn', 'Bear Creek Cairn', 'Bear Creek Trail', 0.2, 1, 4, 'A cairn where the trail leaves the creek, a stone a visit. Someone has put a banana slug on top. It has moved since.'),
    off('table', 'Mill Creek Picnic', 'Mill Creek Trail', 0.7, 1, 6, 'A picnic table built from one round of redwood thirteen feet across. It took eleven people to stand it up.'),
    off('signpost', 'Wilder Ridge Junction', 'Wilder Ridge Road', 0.5, 1, 5, 'A fingerpost: Black Sands 3, Tanbark 4, Shelter Cove 40. Fog 0.'),
    off('hives', 'Huckleberry Honey', 'Huckleberry Traverse', 0.55, 1, 7, 'A row of hives in a clearing of huckleberry. Dark honey, tastes of the woods. An honesty box takes cash or a spare tube.'),
    off('cross', 'Lookout Cross', 'Lookout Fire Road', 0.75, 1, 6, 'A cross of two redwood fence posts for a lookout who walked up here every summer for forty years. Her binoculars are carved into it.'),
    off('bench', 'Spruce Bluff Bench', 'Spruce Bluff Trail', 0.5, 1, 5, 'A bench on the bluff\'s edge over the sea. Below, the swell, sea lions, and a kayak.'),
    off('hayhut', 'Goosepen', 'Goosepen Trail', 0.5, -1, 8, 'A goosepen: a redwood hollowed by fire and still alive, so big that settlers kept their geese in it. You can stand inside and look up at the sky.'),
  ];
}

// ---------- biomes ----------
// Looks only (src/biomes.js): the old-growth groves, the fern gullies' green floor, Douglas fir and tanoak on the ridge, red
// alder in the river bottoms, the coastal prairie's gold grass and the Bald Hills' oaks.
const BIOMES = [
  { n: 'Fir and tanoak', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, needles: [0x24452f, 0x2a4f34, 0x2f5638], summer: [0x3f6f35, 0x48783a], autumn: [0x6a7a35, 0x8a7a35, 0x5f6f32], evergreen: true, tall: 1.25, floor: 0x5a4430, grass: 0x6f9a45, bush: 0x3f6a35 },
  { n: 'Old-growth redwood', x: 60, z: 500, rx: 420, rz: 170, edge: 0.35, needles: [0x1e3d26, 0x22432a], bark: 0x7a3a22, tall: 1.55, wide: 0.75, evergreen: true, summer: [0x2f5a32], floor: 0x5a3422, grass: 0x4f8a3f, bush: 0x356a32 },
  { n: 'Fern gully', x: -660, z: 330, rx: 200, rz: 70, edge: 0.4, needles: [0x1f4a30], bark: 0x6e3a24, tall: 1.6, evergreen: true, summer: [0x3f7a38], floor: 0x3f5a30, grass: 0x4f9a40, bush: 0x3f8a3a },
  { n: 'Alder bottoms', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, hi: 14, summer: [0x5a8a42, 0x689a48], autumn: [0xc8b040, 0xb8a03a, 0x8a8a3a], tall: 1.15, grass: 0x6fa548, floor: 0x5f5a38, bush: 0x5a8a42 },
  { n: 'Coastal prairie', x: -700, z: 0, rx: 230, rz: 900, edge: 0.3, needles: [0x2f4a36], tall: 0.7, wide: 1.3, summer: [0x4f6a38], grass: 0xb5a85a, floor: 0x8a7a4a, bush: 0x6a7a45 },
  { n: 'Bald Hills', x: 620, z: -220, rx: 380, rz: 440, edge: 0.35, lo: 38, summer: [0x4f6a33, 0x587338], autumn: [0x9a6a2a, 0xa87a35], tall: 0.85, wide: 1.5, grass: 0xc2ac5a, floor: 0x9a8a50, bush: 0x7a7a45 },
];

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const out = {
  name: 'Redwood Coast', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: [...WATER.filter(w => !w.stream && !w.sea), ...WATER.filter(w => w.stream), ...WATER.filter(w => w.sea)].map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly), ...(w.deep && { deep: true }) })),   // the ponds first
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Redwood Coast: made up.',
};
writeFileSync(new URL('../src/redwood.js', import.meta.url), '// Generated by tools/build_redwood.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`King Ridge Lookout ${hAt(...LOOKOUT).toFixed(1)} m; Tanbark ${hAt(...TOWN).toFixed(1)} m`);
console.log(`wrote src/redwood.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${BRIDGES.length} covered bridges, ${BUILT.length} buildings, ${TABLES.length} porch tables, ${ROCKS.length} rocks, ${TREES.length} planted trees, ${OPEN.length} open patches`);
