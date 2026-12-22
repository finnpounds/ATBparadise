// Builds src/fellsisland.js: Fells Island (Finn, 2026-12-21: "take the fells and take it's structure and make it awesome"), an
// island of the archipelago made from the real Middlesex Fells. Run from the game folder:  node tools/build_fellsisland.mjs
// The bones are real: the Fells' own lidar ground, its reservoirs and ponds and its trails and carriage roads, read from
// src/fells.js (OpenStreetMap and USGS data, so the credit stays), drawn in to 0.85 of their size and stood half again as tall.
// On them: the sea all round (bluffs, coves, a shingle shore), a harbour town on the west shore where the suburbs were,
// puddingstone ledges stepped into the high ground, bare ledge tops of pitch pine, the Rock Circuit over them, a fire tower,
// a stone tower, gatehouses at the dams, numbered trail posts, a quarry with a jump line and a pump track, and meadows.
// Same kind of data as tools/build_tutorial.mjs writes (it copies that file's noise, shapes and path router).
import { writeFileSync } from 'fs';
import FELLS from '../src/fells.js';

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
let seed = 7117;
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


// ---------- the real Fells ----------
// Real metres (east x, south z) to the island's: drawn in by K about the real (CX, 0), set down at (OX, OZ).
const K = 0.85, CX = 125, OX = 40, OZ = 0, TALL = 1.25;
const T = ([x, z]) => [(x - CX) * K + OX, z * K + OZ], back = (x, z) => [(x - OX) / K + CX, (z - OZ) / K];
const DEM = (() => { const b = Buffer.from(FELLS.height, 'base64'); return new Int16Array(b.buffer, b.byteOffset, b.length / 2); })();
const RCOLS = FELLS.size / FELLS.cell + 1, RHALF = FELLS.size / 2;
function realAt(rx, rz) {              // the real ground, metres over the square's lowest point
  const fx = clamp((rx + RHALF) / FELLS.cell, 0, RCOLS - 1.001), fz = clamp((rz + RHALF) / FELLS.cell, 0, RCOLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * RCOLS + i;
  return ((DEM[k] * (1 - ax) + DEM[k + 1] * ax) * (1 - az) + (DEM[k + RCOLS] * (1 - ax) + DEM[k + RCOLS + 1] * ax) * az) / 10;
}
const realHere = (x, z) => realAt(...back(x, z));
const flat2 = a => { const out = []; for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]]); return out; };

// ---------- the land ----------
// The shore: round the reservation, with a harbour bay bitten out of the west side where the town is.
const TOWN = [-470, 125], QUARRY_AT = [-435, 290];
const ISLE = (() => {
  const p = [], n = 220, [cx, cz] = [85, -10];
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    let r = 1 + 0.1 * (2 * fbm(ca * 3 + 10, sa * 3 + 10, 1.6, 31, 3) - 1);
    const bay = Math.atan2(Math.sin(a - Math.PI * 0.97), Math.cos(a - Math.PI * 0.97));   // the harbour, west
    r -= 0.16 * Math.exp(-bay * bay / 0.01);
    const ne = Math.atan2(Math.sin(a + Math.PI * 0.27), Math.cos(a + Math.PI * 0.27));   // a shoulder out to the north-east
    r += 0.1 * Math.exp(-ne * ne / 0.05);
    p.push([cx + ca * (ca > 0 ? 805 : 775) * r, cz + sa * 890 * r]);
  }
  return p;
})();
// The reservoirs and ponds, drawn in and stood up with the land.
// Each is cut back to an oval well inside the shore (the real North Reservoir ran off the top of the square), so every one
// lies in the land with ground all round it. Sutherland-Hodgman against a convex outline.
const INNER = (() => { const p = []; for (let k = 0; k < 96; k++) { const a = k / 96 * Math.PI * 2; p.push([85 + Math.cos(a) * 590, -10 + Math.sin(a) * 735]); } return p; })();
function clipTo(poly, clip) {
  let out = poly;
  for (let i = 0; i < clip.length && out.length; i++) {
    const [ax, az] = clip[i], [bx, bz] = clip[(i + 1) % clip.length], ins = ([x, z]) => (bx - ax) * (z - az) - (bz - az) * (x - ax) >= 0;
    const cut = (p, q) => { const d1 = (bx - ax) * (p[1] - az) - (bz - az) * (p[0] - ax), d2 = (bx - ax) * (q[1] - az) - (bz - az) * (q[0] - ax), t = d1 / (d1 - d2); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    const src = out; out = [];
    for (let k = 0; k < src.length; k++) {
      const p = src[k], q = src[(k + 1) % src.length];
      if (ins(q)) { if (!ins(p)) out.push(cut(p, q)); out.push(q); } else if (ins(p)) out.push(cut(p, q));
    }
  }
  return out;
}
const area = poly => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const REAL_WATER = FELLS.water.map(w => ({ n: w.n || 'Hidden Pond', y: w.y * TALL, poly: clipTo(flat2(w.p).map(T), INNER) })).filter(w => area(w.poly) > 2500)
  .map(w => ({ ...w, poly: chaikin([...w.poly, w.poly[0]], 1).slice(1, -1) }));   // the shores rounded off a little
// How far each 8 m cell is from the nearest water (the ledges keep off the banks).
const WG = 8, WN = SIZE / WG + 1, wdist = new Float32Array(WN * WN).fill(999);
{
  const pts = REAL_WATER.flatMap(w => resample([...w.poly, w.poly[0]], 6));
  for (let j = 0; j < WN; j++) for (let i = 0; i < WN; i++) {
    const x = i * WG - HALF, z = j * WG - HALF;
    let d = 999;
    for (const q of pts) { const dx = q[0] - x, dz = q[1] - z; if (Math.abs(dx) < d && Math.abs(dz) < d) d = Math.min(d, Math.hypot(dx, dz)); }
    wdist[j * WN + i] = d;
  }
}
const waterDist = (x, z) => wdist[clamp(Math.round((z + HALF) / WG), 0, WN - 1) * WN + clamp(Math.round((x + HALF) / WG), 0, WN - 1)];
// How far each 4 m cell is from a real trail: the ledges keep off the trails, which cross them as the real ones do, on a ramp
// worn through (a step face across a carriage road would make a wall of it).
const PG = 4, PN = SIZE / PG + 1, pdist = new Float32Array(PN * PN).fill(99);
for (const p of FELLS.paths) {
  if (p.k === 'road') continue;
  for (const [x, z] of resample(flat2(p.p).map(T), 2)) {
    const i0 = Math.round((x + HALF) / PG), j0 = Math.round((z + HALF) / PG);
    for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) {
      const i = i0 + di, j = j0 + dj;
      if (i < 0 || j < 0 || i >= PN || j >= PN) continue;
      const d = Math.hypot(i * PG - HALF - x, j * PG - HALF - z);
      if (d < pdist[j * PN + i]) pdist[j * PN + i] = d;
    }
  }
}
const pathDist = (x, z) => {   // bilinear, so the ramp has no corners
  const fx = clamp((x + HALF) / PG, 0, PN - 1.001), fz = clamp((z + HALF) / PG, 0, PN - 1.001), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j;
  return (pdist[j * PN + i] * (1 - a) + pdist[j * PN + i + 1] * a) * (1 - b) + (pdist[(j + 1) * PN + i] * (1 - a) + pdist[(j + 1) * PN + i + 1] * a) * b;
};
// Puddingstone ledges: on the high ground, away from the water, the rise comes in steps with short faces.
const STEP = 1.8;
const ledgy = (x, z, real) => sstep((fbm(x, z, 170, 21, 3) - 0.42) / 0.14) * sstep((real - 24) / 10) * sstep((waterDist(x, z) - 30) / 25) * sstep((pathDist(x, z) - 3) / 9);
function land(x, z) {
  const inside = insidePoly(x, z, ISLE), e = edgeDist(x, z, ISLE);
  if (!inside) return -1.5 - 7 * sstep(e / 70);
  const real = realHere(x, z);
  let h = real * TALL;
  const m = ledgy(x, z, real);
  if (m > 0) { const v = h / STEP, k = Math.floor(v), t = v - k; h = h + ((k + sstep((t - 0.72) / 0.28)) * STEP - h) * m; }
  const rise = sstep((e - 8) / 120);                      // a shingle shore, then the bluffs
  h = h * rise + (1 - rise) * (0.8 + Math.max(0, e) * 0.03);
  // The harbour: the land comes down to the town in a broad, easy valley (it was the suburbs; nothing real is lost),
  // and the town itself sits level a few metres over the water.
  const t = Math.hypot(x - TOWN[0], z - TOWN[1]), v = (1 - sstep((t - 80) / 300)) * sstep((e - 4) / 30);
  h = h * (1 - v) + v * (4 + 0.045 * Math.max(0, t - 60));
  const q = Math.hypot((x - QUARRY_AT[0]) / 95, (z - QUARRY_AT[1]) / 120), qf = 1 - sstep((q - 0.7) / 0.3);   // the quarry's floor, level
  if (qf > 0) h = h * (1 - qf) + qf * (4 + 0.045 * Math.max(0, Math.hypot(QUARRY_AT[0] - TOWN[0], QUARRY_AT[1] - TOWN[1]) - 60));
  return h;
}
const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) H[j * COLS + i] = land(i * CELL - HALF, j * CELL - HALF);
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
for (const w of REAL_WATER) {
  carve(w.poly, (x, z) => w.y - 0.4 - 3.5 * sstep(edgeDist(x, z, w.poly) / 16), 4, w.y + 0.3);
  WATER.push(w);
}
// No cliff straight into a reservoir: the land is laid back from the water no steeper than a cone round it (gentle at the
// edge, 72% at most), so there is a shore to stand and fish from all round.
for (const w of REAL_WATER) {
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const [x, z] of w.poly) { lo = [Math.min(lo[0], x), Math.min(lo[1], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], z)]; }
  const R = 45, cone = d => d <= 15 ? 0.12 * d + 0.02 * d * d : 6.3 + 0.72 * (d - 15);
  for (let j = Math.max(0, Math.floor((lo[1] - R + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((hi[1] + R + HALF) / CELL)); j++)
    for (let i = Math.max(0, Math.floor((lo[0] - R + HALF) / CELL)); i <= Math.min(COLS - 1, Math.ceil((hi[0] + R + HALF) / CELL)); i++) {
      const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
      if (H[k] < w.y + 0.3 + cone(4) || insidePoly(x, z, w.poly)) continue;
      const d = edgeDist(x, z, w.poly);
      if (d < R) H[k] = Math.max(w.y + 0.3, Math.min(H[k], w.y + 0.3 + cone(d)));
    }
}
const SEA = 0;
const OCEAN = (() => {   // the whole square but the island, joined to the shore by a seam of no width at its west point
  const k = ISLE.reduce((b, p, i) => p[0] < ISLE[b][0] ? i : b, 0), e = [-HALF - 2, ISLE[k][1]];
  const round = [...ISLE.slice(k), ...ISLE.slice(0, k + 1)].reverse();
  return [[-HALF - 2, -HALF - 2], [HALF + 2, -HALF - 2], [HALF + 2, HALF + 2], [-HALF - 2, HALF + 2], e, ...round, e];
})();
WATER.push({ n: 'the Fells Sound', y: SEA, poly: OCEAN, deep: true });
const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const wetAt = (x, z) => REAL_WATER.some(w => insidePoly(x, z, w.poly)) ? 1 : insidePoly(x, z, ISLE) ? 0 : 2;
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

// ---------- the real trails ----------
// Every real dirt path and carriage road, drawn in with the land; the streets of the suburbs are left out (the town is new).
// Cut back where the shore comes too near, and wherever a piece is left too short to ride.
const QUARRY = [-455, 290];   // the old granite quarry: a jump line and a pump track in its floor
const REAL_PATHS = [];
for (const p of FELLS.paths) {
  if (p.k === 'road') continue;
  const line = resample(flat2(p.p).map(T), 3);
  let cur = [], cut = false;   // a whole piece stays however short (it may join two trails); a cut-off end only if worth riding
  const end = () => { if (cur.length > 1 && lengthOf(cur) >= (cut ? 60 : 20)) REAL_PATHS.push({ n: p.n, k: p.k, w: p.w, line: cur }); cur = []; cut = true; };
  for (const q of line) {
    const ok = insidePoly(...q, ISLE) && edgeDist(...q, ISLE) > 45 && Math.hypot(q[0] - TOWN[0], q[1] - TOWN[1]) > 75 && Math.hypot(q[0] - QUARRY[0] - 20, q[1] - QUARRY[1]) > 85;
    if (ok) cur.push(q); else end();
  }
  end();
}
// The real trails are graded, as the carriage roads were built: cut and filled along their length towards a steepest pitch (the
// island stands the land taller, which made walls of the old roads' steep bits). The profile is the mean of the deepest cut and
// the highest fill that keep to the grade, and the ground is laid to it out to the shoulder, easing back to the land over 6 m.
// The roads first, then the paths, each on the ground as the ones before left it, so where two cross they meet.
{
  const GRADE_OF = { gravel: 0.12, dirt: 0.22 }, DIG = 3;   // no deeper a cut or higher a fill than DIG: a long climb stays a climb
  for (const p of [...REAL_PATHS.filter(p => p.k === 'gravel'), ...REAL_PATHS.filter(p => p.k === 'dirt')]) {
    const g = GRADE_OF[p.k], pts = p.line, n = pts.length, y = pts.map(q => hAt(...q)), s = [0];
    for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const cut = [...y], fill = [...y];
    for (let i = 1; i < n; i++) { cut[i] = Math.min(cut[i], cut[i - 1] + g * (s[i] - s[i - 1])); fill[i] = Math.max(fill[i], fill[i - 1] - g * (s[i] - s[i - 1])); }
    for (let i = n - 2; i >= 0; i--) { cut[i] = Math.min(cut[i], cut[i + 1] + g * (s[i + 1] - s[i])); fill[i] = Math.max(fill[i], fill[i + 1] - g * (s[i + 1] - s[i])); }
    const to = cut.map((c, i) => Math.max(y[i] - DIG, Math.min(y[i] + DIG, (c + fill[i]) / 2))), reach = (p.w || 1) + 1, R = Math.ceil((reach + 6) / CELL), lay = new Map();
    for (let k = 0; k < n; k++) {
      if (Math.abs(to[k] - y[k]) < 0.02) continue;
      const [x, z] = pts[k], i0 = Math.round((x + HALF) / CELL), j0 = Math.round((z + HALF) / CELL);
      for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
        const i = i0 + di, j = j0 + dj;
        if (i < 0 || j < 0 || i >= COLS || j >= COLS) continue;
        const d = Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z), w = d <= reach ? 1 : 1 - sstep((d - reach) / 6), c = j * COLS + i;
        if (w > 0 && !(lay.get(c)?.[0] >= w)) lay.set(c, [w, to[k] - y[k]]);
      }
    }
    for (const [c, [w, dy]] of lay) if (!wetAt((c % COLS) * CELL - HALF, Math.floor(c / COLS) * CELL - HALF)) H[c] += dy * w;
  }
}

// ---------- the new paths ----------
// Laid after the real ones, by the router, each end joined to a path already laid if one is near. k: road, gravel, dirt
// or rock; w: half width; g: the grade it is held to.
const S_TOP = [560, 220], E_TOP = [500, -90], BEAR = [-340, -420], PINE = [80, 430];
const PATHS_SPEC = [
  { n: 'Harbour Street', k: 'road', w: 3.0, g: 0.06, via: [[-540, 125], [TOWN[0], TOWN[1]], [-350, 125]], straight: true },
  { n: 'Fellsway', k: 'gravel', w: 2.2, g: 0.1, via: [[-352, 125], [-297, 125]], straight: true },
  { n: 'Quarry Road', k: 'gravel', w: 1.8, g: 0.08, via: [[-400, 125], [-440, 200], [QUARRY[0] + 20, QUARRY[1] - 60]] },
  { n: 'Quarry Line', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: [[QUARRY[0], QUARRY[1] - 60], [QUARRY[0], QUARRY[1] + 70]], straight: true },
  { n: 'Pump Track', k: 'dirt', w: 1.5, g: 0.2, groomed: true, loop: [QUARRY[0] + 48, QUARRY[1] + 10, 24, 15] },
  // The Rock Circuit (the real one is blazed white over the ledges of the east Fells): bare puddingstone, ledge top to ledge top.
  { n: 'Rock Circuit', k: 'rock', w: 1.2, g: 0.2, via: [[330, -250], E_TOP, [600, 60], S_TOP, [430, 330], [330, 150], [330, -250]], wiggle: 1.5, pace: 6 },
  { n: 'Bear Hill Trail', k: 'dirt', w: 1.0, g: 0.14, via: [[-260, -280], BEAR, [-420, -560]], wiggle: 2, pace: 7 },
  { n: 'Pine Hill Trail', k: 'dirt', w: 1.0, g: 0.14, via: [[-40, 330], PINE, [200, 560]], wiggle: 2, pace: 7 },
  { n: 'Cross Fells Trail', k: 'dirt', w: 1.0, g: 0.13, via: [[-275, -20], [-150, -120], [-60, -330]], wiggle: 2.5, pace: 7.5 },
  // The Bluff Trail: singletrack right round the island along the top of the sea bluffs, from the quarry to the harbour's north
  // shore the long way round. In two halves so each has a name a sprint can take.
  ...(() => {
    const ring = [], [cx, cz] = [85, -10], n = ISLE.length;
    for (let k = 0; k < n; k += 7) {
      const [x, z] = ISLE[k], a = Math.atan2(z - cz, x - cx), r = Math.hypot(x - cx, z - cz);
      const bay = Math.atan2(Math.sin(a - Math.PI * 0.97), Math.cos(a - Math.PI * 0.97));
      if (Math.abs(bay) < 0.42) continue;                      // not across the harbour and the town
      ring.push({ a: bay < 0 ? bay + 2 * Math.PI : bay, p: [cx + (x - cx) * (1 - 55 / r), cz + (z - cz) * (1 - 55 / r)] });
    }
    ring.sort((p, q) => p.a - q.a);
    const pts = ring.map(q => q.p), half = Math.floor(pts.length / 2);
    return [
      { n: 'Bluff Trail North', k: 'dirt', w: 1.0, g: 0.12, via: pts.slice(0, half + 1), wiggle: 1.5, pace: 7 },
      { n: 'Bluff Trail South', k: 'dirt', w: 1.0, g: 0.12, via: pts.slice(half), wiggle: 1.5, pace: 7 },
    ];
  })(),
];
const PATHS = REAL_PATHS.map(p => ({ ...p }));
function nearestLaid(x, z) { let best = [Infinity, null]; for (const p of PATHS) for (const q of p.line) { const d = Math.abs(q[0] - x) + Math.abs(q[1] - z); if (d < best[0] * 1.5) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < best[0]) best = [e, q]; } } return best; }
function markUsed(line, r = 6) {
  for (const [x, z] of resample(line, 2)) for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
    const i = Math.round((x + HALF) / RC) + di, j = Math.round((z + HALF) / RC) + dj;
    if (i >= 0 && j >= 0 && i < RN && j < RN && Math.hypot(di, dj) * RC <= r) used[j * RN + i] = 1;
  }
}
for (const p of PATHS) markUsed(p.line);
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

// Where a path runs through water: roads and causeways are built up above it, and dirt trails stop at the bank (a ford).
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
        const top = WATER.filter(w => !w.deep && insidePoly(x, z, w.poly)).reduce((m, w) => Math.max(m, w.y), -Infinity);
        const lift = (Number.isFinite(top) ? top : hAt(x, z)) + 0.5;
        for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {   // a broad bank: the game lays paths on ground smoothed over about 10 m
          const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
          if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 20) continue;
          const k = gj * COLS + gi, want = d <= 13 ? lift : lift - (d - 13) * 0.5;
          H[k] = Math.max(H[k], want);
        }
      });
    }
  }
}

// Rock trails find a way through the ledges: the ground under them is eased into ramps (the height along the trail
// averaged over 20 m), so the Rock Circuit climbs the steps on its own line and the ledges stand either side.
{
  const near = new Map();   // cell -> [distance, eased height] of the nearest point of any rock trail, so a hairpin's two legs don't fight
  for (const p of PATHS.filter(p => p.k === 'rock')) {
    const pts = resample(p.line, 2), raw = pts.map(q => hAt(...q));
    const eased = raw.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 5); k <= Math.min(raw.length - 1, i + 5); k++) { s += raw[k]; n++; } return s / n; });
    pts.forEach(([x, z], i) => {
      for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) {
        const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj;
        if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS) continue;
        const d = Math.hypot(gi * CELL - HALF - x, gj * CELL - HALF - z), k = gj * COLS + gi;
        if (d <= 8 && !(near.get(k)?.[0] <= d)) near.set(k, [d, eased[i]]);
      }
    });
  }
  for (const [k, [d, y]] of near) { const t = sstep((8 - d) / 3.5); H[k] = H[k] + (y - H[k]) * t; }
}

// ---------- built features ----------
const JUMPS = [], ROCKS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// The Quarry Line, ridden south out of the old granite quarry: a roller, two tables and a step-down.
{
  const q = PATHS.find(p => p.n === 'Quarry Line'), [x0, z0] = q.line[0], [x1, z1] = q.line[q.line.length - 1], a = Math.atan2(x1 - x0, z1 - z0), L = Math.hypot(x1 - x0, z1 - z0);
  const at = s => [x0 + Math.sin(a) * s, z0 + Math.cos(a) * s];
  JUMPS.push([...at(L * 0.22), a, 5, 0.4, 'roll'], [...at(L * 0.42), a, 10, 0.6, 'table'], [...at(L * 0.62), a, 12, 0.85, 'table'], [...at(L * 0.82), a, 12, 1.0, 'table']);
  const pump = PATHS.find(p => p.n === 'Pump Track' && p.loop), s = along(pump.line);
  for (let i = 0, next = 4; i < pump.line.length; i++) if (s[i] >= next) { JUMPS.push([...pump.line[i], headingAt(pump.line, i), 5, 0.5, 'pump']); next += 8; }
}
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });
// Glacial erratics: boulders dropped about the ledges, off the trails.
const nearPath = (x, z, r) => PATHS.some(p => p.line.some(q => Math.abs(q[0] - x) < r + (p.w ?? 1) && Math.abs(q[1] - z) < r + (p.w ?? 1) && Math.hypot(q[0] - x, q[1] - z) < r + (p.w ?? 1)));
for (let n = 0; n < 900 && ROCKS.length < 260; n++) {
  const x = (rand() * 2 - 1) * HALF, z = (rand() * 2 - 1) * HALF, r = 0.7 + rand() ** 2 * 1.9;
  if (!insidePoly(x, z, ISLE) || edgeDist(x, z, ISLE) < 30 || wetAt(x, z) || ledgy(x, z, realHere(x, z)) < 0.5 || Math.hypot(x - TOWN[0], z - TOWN[1]) < 180) continue;
  if (!nearPath(x, z, r + 4)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.6 + rand() * 1.3).toFixed(2)]);
}

// ---------- open land ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const SHEEPFOLD = [330, -560], FARM = [600, -470];
const OPEN = [
  { t: 'beach', n: 'The Shingle', p: ribbon([...ISLE, ISLE[0]], 14, 0) },
  { t: 'meadow', n: 'Fells Harbour', p: blob(...TOWN, 120, 95, 0.2, 40) },
  { t: 'meadow', n: 'The Sheepfold', p: blob(...SHEEPFOLD, 115, 80, 0.25, 41) },
  { t: 'meadow', n: 'Bellevue Farm', p: blob(...FARM, 95, 120, 0.25, 42) },
  { t: 'meadow', n: 'The Quarry', p: blob(QUARRY[0] + 20, QUARRY[1] + 5, 70, 95, 0.15, 43) },
  { t: 'slickrock', n: 'Bear Hill Ledge', p: blob(...BEAR, 38, 30, 0.3, 44) },
  { t: 'slickrock', n: 'Melrose Ledge', p: blob(...E_TOP, 45, 36, 0.3, 45) },
  { t: 'slickrock', n: 'Boojum Ledge', p: blob(...S_TOP, 50, 40, 0.3, 46) },
  { t: 'sparse', n: 'Pine Hill', p: blob(...PINE, 90, 70, 0.25, 47) },
];
const TREES = [];

// ---------- biomes (looks only: src/biomes.js) ----------
const BIOMES = [
  // The oak and hickory of the Fells is the island's own woods (no biome). On it: dark hemlocks in the ravines by the
  // north reservoir, pitch pine and scrub oak on the bare ledge tops, red maple swamps in the hollows, wind-bent heath
  // on the bluffs, and the harbour's lawns and lindens.
  { n: 'Hemlock ravine', x: -120, z: -470, rx: 230, rz: 260, edge: 0.35, needles: [0x1e4532, 0x234c37, 0x1a3f2e], tall: 1.3, wide: 0.95, floor: 0x5a4632, summer: [0x3f6a35], bush: 0x2f5a35 },
  { n: 'Pitch pine ledges', x: 120, z: 0, rx: 900, rz: 950, edge: 0.2, lo: 78, evergreen: true, needles: [0x3f5f35, 0x47663a, 0x3a5a33], summer: [0x5a7040, 0x647a45], autumn: [0x9a5a2a, 0xb06a30, 0x8a6a35], tall: 0.6, wide: 1.1, floor: 0x9a8a62, grass: 0x9aa060, bush: 0x6a6a3a },
  { n: 'Red maple swamp', x: 160, z: 520, rx: 220, rz: 140, edge: 0.4, hi: 45, summer: [0x4f8a3a, 0x5a9440], autumn: [0xd0302a, 0xc02a2a, 0xe04a2a], floor: 0x5a5030, grass: 0x7a9a48, bush: 0x6a8a3a },
  { n: 'Bluff heath east', x: 820, z: 0, rx: 170, rz: 900, edge: 0.4, evergreen: true, needles: [0x55704a], summer: [0x6f7f55, 0x7a8a5f], tall: 0.45, wide: 1.3, grass: 0xa9a86a, floor: 0x9a9468, bush: 0x7a8a5a },
  { n: 'Harbour lindens', x: TOWN[0], z: TOWN[1], rx: 170, rz: 150, edge: 0.4, summer: [0x5f9a40, 0x6aa548], autumn: [0xe0c040, 0xd8b030], tall: 1.15, grass: 0x6fae4a },
];

// ---------- the game's places ----------
// Junctions where three or more real trails meet get the Fells' numbered posts (the real reservation's intersections are
// numbered, so you can say where you are); up to nine, spread out.
const POSTS = (() => {
  const ends = REAL_PATHS.flatMap(p => [p.line[0], p.line[p.line.length - 1]]), out = [];
  const spots = ends.map(e => ({ e, n: ends.filter(f => Math.hypot(f[0] - e[0], f[1] - e[1]) < 10).length })).filter(s => s.n >= 3).sort((a, b) => b.n - a.n || a.e[0] - b.e[0]);
  for (const s of spots) if (out.length < 9 && out.every(o => Math.hypot(o[0] - s.e[0], o[1] - s.e[1]) > 240) && Math.hypot(s.e[0] - TOWN[0], s.e[1] - TOWN[1]) > 200) out.push(s.e);
  return out;
})();
const mid = name => { const p = PATHS.find(p => p.n === name); return p ? p.line[Math.floor(p.line.length / 2)] : null; };
const sights = [];
const put = (k, n, x, z, a, say, more = {}) => sights.push({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
put('firetower', 'Bear Hill Fire Tower', BEAR[0] + 10, BEAR[1] + 8, 0.3, 'A steel tower on the top of the island, five flights up to a little cab with a map table. The warden only comes up in a dry August. From the top: all three reservoirs, the harbour, and on a clear day the big island across the water.');
put('stonetower', "Wright's Tower", PINE[0] + 8, PINE[1] - 6, -0.4, 'A round stone tower on Pine Hill, built in 1937 so people would climb something. Thirty-odd steps up a spiral. Someone has chalked the Rock Circuit on the wall inside, wrong.');
put('gatehouse', 'South Dam Gatehouse', -352, 652, 0.6, 'A granite gatehouse at the foot of the South Reservoir, with a copper roof gone green and an iron wheel nobody is allowed to turn.');
put('gatehouse', 'North Dam Gatehouse', 300, -700, -0.3, 'The north dam\'s gatehouse, all granite blocks and a padlocked door. Swallows go in and out of a gap under the eaves.');
const molly = mid("Molly's Spring Road");
if (molly) put('trough', "Molly's Spring", molly[0] + 6, molly[1] + 6, 0, 'A cold spring piped into a stone trough. The sign says not to drink it. Everybody fills a bottle anyway.');
put('table', 'Sheepfold Picnic Tables', SHEEPFOLD[0] - 20, SHEEPFOLD[1] + 10, 0.2, 'Picnic tables on the old sheep meadow, carved with a hundred years of initials. Somebody has left a frisbee and half a bag of chips.');
put('cairn', 'Melrose Ledge Cairn', E_TOP[0] + 6, E_TOP[1] - 4, 0, 'A cairn on the bare ledge, every stone carried up by somebody. You can see the sea three ways from here.');
put('cairn', 'Boojum Rock', S_TOP[0] - 8, S_TOP[1] + 6, 0.8, 'A split glacial boulder on the top of the ledges, with a cairn built in the crack. The Rock Circuit goes round it twice, for some reason.');
put('bench', 'North Reservoir Overlook', 120, -640, 0.4, 'A bench on the bluff over the North Reservoir. The water is glass early in the morning.');
put('bench', 'Middle Reservoir Bench', -175, 60, -0.6, 'A memorial bench: FOR WALT, WHO RODE HERE EVERY DAY. The middle reservoir and the causeway below.');
put('lighthouse', 'Fells Head Light', 610, -720, 0, 'A white tower on the north-east bluff, with a red lantern room. It has kept ships off the ledges since 1871.');
put('anchor', 'Harbour Anchor', TOWN[0] - 90, TOWN[1] + 30, 0.4, 'A fisherman\'s anchor painted black, set on the green by the harbour.');
put('wreck', 'Wreck of the Medford Belle', -80, 835, 1.2, 'The ribs of a coal schooner, half in the shingle, driven ashore in the blizzard of 1898.');
put('fountain', 'Harbour Fountain', TOWN[0] + 30, TOWN[1] - 28, 0, 'A granite drinking fountain from the horse-trough days. It still runs, cold.');
put('signpost', 'Fellsway Fingerpost', -330, 100, 0.2, 'A fingerpost where the Fellsway leaves town: BEAR HILL, PINE HILL, THE RESERVOIRS, ROCK CIRCUIT. All the arrows point roughly the same way.');
put('hives', 'Bellevue Farm Hives', FARM[0] - 30, FARM[1] + 40, 0.5, 'Six white hives at the edge of the farm meadow, humming. Honey for sale at the co-op, when there is any.');
put('scarecrow', 'Bellevue Scarecrow', FARM[0] + 25, FARM[1] - 30, -0.3, 'A scarecrow in a Fells Trail Crew t-shirt and a bike helmet.');
put('hayhut', 'Bellevue Hay Barn', FARM[0] + 40, FARM[1] + 60, 1.4, 'An open-sided hay barn. The farm\'s horses stand in its shade on a hot afternoon.');
POSTS.forEach((p, i) => put('trailpost', `Fells Post ${[3, 7, 12, 16, 19, 24, 28, 31, 35][i]}`, p[0] + 3, p[1] + 3, 0, `A cedar post at a junction with a number routed into it, so a lost rider can say where they are. ${['White blazes go one way and orange the other.', 'Somebody has stacked three stones on top.', 'Blue blazes here: the Cross Fells.', 'The paint is fresh: the trail crew was through this week.', 'Half the number has been chewed by a porcupine.', 'Orange blazes: the Reservoir Trail.', 'A map in a plastic sleeve is pinned to it, fifteen years out of date.', 'White blazes: the Skyline.', 'Someone has written GO LEFT on it in marker.'][i]}`));

// The buildings stand back from the quay a little, on the level ground the town is cut into.
const TC = [TOWN[0] + 25, TOWN[1]];
const PLACES = {
  town: TC, townFlat: 70,
  buildings: [
    { x: TC[0] - 24, z: TC[1] - 16, w: 14, d: 10, h: 5, color: 0x8a3b2e, roof: 'gable', porch: 1 },    // the co-op: red brick
    { x: TC[0] + 4, z: TC[1] - 15, w: 12, d: 9, h: 4.5, color: 0xc9d6d0, porch: 1 },                    // the diner
    { x: TC[0] - 24, z: TC[1] + 17, w: 14, d: 10, h: 5, color: 0x2f5a7a, roof: 'gable', porch: 1 },    // the bike shop
    { x: TC[0] + 6, z: TC[1] + 17, w: 10, d: 9, h: 4.5, color: 0xe8dcc0, roof: 'gable' },               // your garage
    { x: TC[0] + 36, z: TC[1] - 17, w: 10, d: 9, h: 6, color: 0xd9c9a0, roof: 'gable', porch: 1 },      // the library
    { x: TC[0] + 56, z: TC[1] - 15, w: 9, d: 8, h: 4.5, color: 0x6f8f9a, roof: 'gable' },               // the harbour master
    { x: TC[0] + 38, z: TC[1] + 18, w: 10, d: 8, h: 4.5, color: 0xa8b89a, roof: 'gable', porch: 1, hens: 4 },
    { x: TC[0] + 56, z: TC[1] + 18, w: 9, d: 8, h: 4.5, color: 0xe0c87a, roof: 'gable', porch: 1 },
  ],
  coop: { name: 'Fells Island Bike Co-op', x: TC[0] - 24, z: TC[1] - 8, door: [TC[0] - 24, TC[1] - 11], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  sheds: [
    ['Bear Hill Hut', BEAR[0] + 60, BEAR[1] + 80, false, ['bars', 'grips', 'saddle'], true, false],
    ['Reservoir Boathouse', -215, -140, false, ['tyres', 'pedals', 'cargo'], true, true],
    ['South Dam Shack', -300, 620, true, ['frame', 'cargo']],
    ['Rock Circuit Lean-to', 420, 120, true, ['drivetrain', 'bars', 'tyres'], false, false],
    ['Sheepfold Kiosk', SHEEPFOLD[0] + 40, SHEEPFOLD[1] + 50, false, ['grips', 'pedals', 'saddle'], true, false],
    ['Silver Mine Shed', -220, -650, true, ['hubs', 'drivetrain']],
    ['Pine Hill Cabin', PINE[0] - 60, PINE[1] + 60, true, ['bars', 'frame', 'saddle'], true, false],
    ['Bellevue Farm Stand', FARM[0] - 60, FARM[1] + 90, false, ['tyres', 'cargo', 'brakes'], true, true],
  ],
  spawn: { x: TC[0] - 10, z: TC[1] - 1, heading: Math.PI / 2 },    // outside the co-op, facing east up Harbour Street
  // Every named trail long enough for one (world.js keeps those of 200 m or more).
  sprints: [...new Set(PATHS.filter(p => p.n && !p.loop && !p.groomed && p.k !== 'road').map(p => p.n))].map(n => [n, 7]),
  hides: [[TC[0] - 28, TC[1] - 22.5, 'behind the co-op'], [TC[0] + 36, TC[1] - 23.5, 'behind the library']],
  sights,
};

// ---------- write ----------
let lo = Infinity, top = -Infinity;
for (const v of H) { lo = Math.min(lo, v); top = Math.max(top, v); }
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const out = {
  name: 'Fells Island', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n || '', p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly), ...(w.deep && { deep: true }) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: [],
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES.map(b => ({ ...b, ...(b.lo != null && { lo: +(b.lo - shift).toFixed(1) }), ...(b.hi != null && { hi: +(b.hi - shift).toFixed(1) }) })),
  places: PLACES,
  credit: 'Fells Island: made up, on the bones of the Middlesex Fells. Trails and water © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP 1 m lidar.',
};
writeFileSync(new URL('../src/fellsisland.js', import.meta.url), '// Generated by tools/build_fellsisland.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/fellsisland.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${JUMPS.length} jumps, ${ROCKS.length} rocks, ${sights.length} sights, ${POSTS.length} trail posts. Ground ${(top - lo).toFixed(0)} m from lowest to highest.`);
