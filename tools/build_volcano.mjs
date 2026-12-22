// Builds src/volcano.js: Volcano Isle, a made-up 2 km square of sea with a volcanic island in it (Finn, 2026-12-21, picking
// the pitched island maps: "black sand, lava-rock trails, hot springs to soak in, and a caldera rim ride").
// Run from the game folder:  node tools/build_volcano.mjs  (about 30 s)
// Same kind of data as tools/build_tutorial.mjs writes, and the same machinery (copied from it: noise, shapes, the path
// router), with the bike park from tools/bikepark.mjs. Everything comes from fixed seeds, so a rerun gives the same world.
//
// The island: Mount Ember, a shield volcano with a steeper cone on top, fills the north half. Its top is the Cauldron, a
//   caldera 380 m across with a crater lake on its floor and a breach in its south-west wall; the Caldera Rim Trail rides
//   right round its lip, and the Ember Chair goes up the south face to it. Three lava flows run from the cone to the sea,
//   bare black pahoehoe (smooth ropy lava, ridden like slickrock), each with a rock trail down it; one goes through a lava
//   tube. Between them, rainforest on the wet north-east side and dry scrub on the lee. Cinder cones stand on the lower
//   slopes. A black sand beach goes all round, with a coast road behind it. Port Ember, the town, is on the south shore by
//   the Green Pool. Hot springs: one on the caldera floor, one where the east flow meets the sea, one in the rainforest.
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
let seed = 1783;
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
const ISLE = blob(0, 30, 880, 860, 0.1, 21, 220);           // the shore
const VOL = [60, -95];                                      // the middle of Mount Ember's caldera
const RIM = 190, FOOT = 720, PEAK = 122, FLOOR = 78;         // the rim's radius, where the cone meets the lowland, the rim's height, the caldera floor
const BREACH = 2.3;                                          // the way (atan2 of z, x) the caldera's wall is broken down: south-west
const angleTo = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
const rimH = a => PEAK + 9 * (2 * fbm(Math.cos(a) * 3 + 20, Math.sin(a) * 3 + 20, 2.2, 3, 3) - 1) + 8 * Math.cos(a + 0.8) - 15 * sstep(1 - angleTo(a - BREACH) / 0.5);
const footAt = a => FOOT * (0.9 + 0.2 * fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, 1.4, 4, 3));
const wallAt = a => 60 + 50 * sstep(1 - angleTo(a - BREACH) / 0.8);      // how wide the caldera's inner wall is: wider (gentler) at the breach
function volcano(x, z) {
  const dx = x - VOL[0], dz = z - VOL[1], r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), top = rimH(a), CREST = 6;
  if (r >= RIM + CREST) {                                    // the cone: steep near the top, easing out onto the lowland
    const t = clamp((r - RIM - CREST) / (footAt(a) - RIM - CREST));
    return top * Math.pow(1 - t, 1.35) - 1.5 * sstep(1 - Math.abs(r - RIM - CREST - 3) / 3);
  }
  if (r > RIM - CREST) return top - 0.6 * ((r - RIM) / CREST) ** 2;   // the crest: a dozen metres of easy ground to ride round
  const u = clamp((RIM - CREST - r) / wallAt(a)), floor = FLOOR - 4 * (1 - r / RIM);
  return floor + (top - 0.6 - floor) * (1 - sstep(u)) ** 1.15;
}
// The lava flows, from vents on the cone's side down to the sea: bare black pahoehoe in a lumpy tongue standing a little proud.
const FLOWS = [
  { n: 'the Ropy Flow', line: [[220, -30], [370, 20], [520, 80], [660, 150], [790, 200], [930, 230]], half: 60, sd: 61 },
  { n: 'the Westside Flow', line: [[-110, -150], [-270, -130], [-430, -90], [-600, -30], [-760, 30], [-930, 50]], half: 55, sd: 62 },
  { n: 'the North Flow', line: [[120, -290], [160, -440], [200, -590], [250, -730], [280, -900]], half: 50, sd: 63 },
].map(f => {
  f.line = resample(chaikin(f.line, 2), 8);
  f.len = lengthOf(f.line);
  f.wid = s => f.half * (0.6 + 0.8 * fbm(s, 0, 160, f.sd, 3)) * (0.35 + 0.65 * sstep(s / 120));
  f.box = f.line.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x - 120), Math.min(b, z - 120), Math.max(c, x + 120), Math.max(d, z + 120)], [Infinity, Infinity, -Infinity, -Infinity]);
  const L = [], R = [];
  let s = 0;
  f.line.forEach((p, i) => {
    if (i) s += Math.hypot(p[0] - f.line[i - 1][0], p[1] - f.line[i - 1][1]);
    const a = f.line[Math.max(0, i - 1)], b = f.line[Math.min(f.line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1, w = f.wid(s);
    L.push([p[0] - dz / len * w, p[1] + dx / len * w]); R.push([p[0] + dz / len * w, p[1] - dx / len * w]);
  });
  f.poly = [...L, ...R.reverse()];
  return f;
});
// Distances that change slowly are worked out on an 8 m grid and read back smoothly (a distance can't jump), which keeps
// the run quick: how far inside the shore a place is (negative out at sea), and how far inside each flow's edge.
const G8 = 8, N8 = SIZE / G8 + 1, coarse = f => { const g = new Float32Array(N8 * N8); for (let j = 0; j < N8; j++) for (let i = 0; i < N8; i++) g[j * N8 + i] = f(i * G8 - HALF, j * G8 - HALF); return g; };
const readG = (g, x, z) => {
  const fx = clamp((x + HALF) / G8, 0, N8 - 1.001), fz = clamp((z + HALF) / G8, 0, N8 - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * N8 + i;
  return (g[k] * (1 - ax) + g[k + 1] * ax) * (1 - az) + (g[k + N8] * (1 - ax) + g[k + N8 + 1] * ax) * az;
};
const SHORE = coarse((x, z) => (insidePoly(x, z, ISLE) ? 1 : -1) * edgeDist(x, z, ISLE));
for (const f of FLOWS) f.inside = coarse((x, z) => { if (x < f.box[0] || z < f.box[1] || x > f.box[2] || z > f.box[3]) return -99; const d = polyDist(x, z, f.line); return f.wid(d.s) - d.d; });
function flowLift(x, z) {
  let lift = 0;
  for (const f of FLOWS) {
    const m = readG(f.inside, x, z);
    if (m > 0) lift = Math.max(lift, (1.6 + 1.6 * fbm(x, z, 30, f.sd) + 0.5 * noise(x, z, 6, f.sd)) * sstep(m / 16));
  }
  return lift;
}
// Cinder cones on the lower slopes: steep little heaps of red scoria, each with a crater in its top. [x, z, radius, height]
const CONES = [[-520, 300, 115, 36], [560, 460, 95, 28], [-330, -520, 90, 26]];
const TOWN = [-60, 735], GREEN = blob(210, 790, 46, 30, 0.2, 33, 40);     // Port Ember, and the Green Pool, a spring-fed pond by the shore
const CLINKER = blob(330, 230, 120, 75, 0.25, 35, 48);      // an aa field: sharp clinker and boulders, no trail goes through
const SEA = 0;
function land(x, z) {
  const e = readG(SHORE, x, z);
  if (e < 0) return SEA - 1.5 - 6 * sstep(-e / 70);
  const rise = sstep(e / 150);    // a beach all round, then the ground comes up
  let h = 1.0 + e * 0.03 * (1 - rise) + rise * (5.5 + 7 * fbm(x, z, 260, 1) + 3 * (fbm(x, z, 70, 2) - 0.5));
  h += volcano(x, z) * sstep(e / 90) + flowLift(x, z) * sstep(e / 25);
  for (const [cx, cz, cr, ch] of CONES) {
    const r = Math.hypot(x - cx, z - cz);
    if (r < cr) h += (ch * Math.pow((Math.cos(Math.PI * r / cr) + 1) / 2, 1.1) - ch * 0.45 * Math.pow((Math.cos(Math.PI * clamp(r / (cr * 0.32))) + 1) / 2, 1.3)) * rise;
  }
  const t = Math.hypot(x - TOWN[0], z - TOWN[1]), flat = 1 - sstep((t - 60) / 70);   // the town sits on easy ground
  h = h * (1 - flat) + (5 + 0.004 * (x - TOWN[0])) * flat;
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
// Cauldron Lake, on the caldera floor away from the breach; the Green Pool, a little below the shore's level, behind the beach.
const LAKE = blob(VOL[0] + 25, VOL[1] - 20, 64, 54, 0.15, 31, 48), LAKE_LEVEL = Math.min(...LAKE.map(q => hAt0(...q))) - 0.8;
function hAt0(x, z) { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return H[clamp(j, 0, COLS - 1) * COLS + clamp(i, 0, COLS - 1)]; }
carve(LAKE, (x, z) => LAKE_LEVEL - 0.5 - 5 * sstep(edgeDist(x, z, LAKE) / 22), 3, LAKE_LEVEL + 0.3);
WATER.push({ n: 'Cauldron Lake', y: LAKE_LEVEL, poly: LAKE });
const GREEN_LEVEL = Math.min(...GREEN.map(q => hAt0(...q))) - 0.4;
carve(GREEN, (x, z) => GREEN_LEVEL - 0.4 - 1.8 * sstep(edgeDist(x, z, GREEN) / 10), 2, GREEN_LEVEL + 0.3);
WATER.push({ n: 'the Green Pool', y: GREEN_LEVEL, poly: GREEN });
// The sea: the whole square but the island, joined to the shore by a seam of no width at its west point.
const OCEAN = (() => {
  const k = ISLE.reduce((b, p, i) => p[0] < ISLE[b][0] ? i : b, 0), e = [-HALF - 2, ISLE[k][1]];
  const round = [...ISLE.slice(k), ...ISLE.slice(0, k + 1)].reverse();
  return [[-HALF - 2, -HALF - 2], [HALF + 2, -HALF - 2], [HALF + 2, HALF + 2], [-HALF - 2, HALF + 2], e, ...round, e];
})();
WATER.push({ n: 'the Ember Sea', y: SEA, poly: OCEAN, deep: true });

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const wetAt = (x, z) => readG(SHORE, x, z) <= 0 ? 2 : insidePoly(x, z, LAKE) || insidePoly(x, z, GREEN) ? 1 : 0;
// ---------- paths ----------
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


// Places the paths are laid between.
const onRim = (a, r = RIM) => [+(VOL[0] + Math.cos(a) * r).toFixed(1), +(VOL[1] + Math.sin(a) * r).toFixed(1)];
const LIFT_BOTTOM = [160, 385], LIFT_TOP = [100, 118];      // the Ember Chair, up the south face to just under the rim
const RIM_ROAD = onRim(-0.25 + Math.PI / 4);               // where Summit Road tops out on the rim, south-east
const BREACH_TOP = onRim(BREACH);
const coastVia = (() => {                                  // round the island 80 m in from the shore, from the town's east end back to its west end
  const c = [0, 30], out = [[40, 735]];
  const a0 = Math.atan2(735 - c[1], -60 - c[0]);
  for (let k = 1; k < 14; k++) {
    const a = a0 - k / 14 * Math.PI * 2, far = ISLE.reduce((b, q) => { const d = Math.abs(Math.atan2(Math.sin(Math.atan2(q[1] - c[1], q[0] - c[0]) - a), Math.cos(Math.atan2(q[1] - c[1], q[0] - c[0]) - a))); return d < b[0] ? [d, q] : b; }, [9, null])[1];
    const r = Math.hypot(far[0] - c[0], far[1] - c[1]) - 85;
    out.push([+(c[0] + Math.cos(a) * r).toFixed(1), +(c[1] + Math.sin(a) * r).toFixed(1)]);
  }
  out.push([-160, 735]);
  return out;
})();
// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the steepest the search likes;
// via: places it goes through; loop: [x, z, rx, rz]; pace: a sprint's pace (m/s); wiggle: singletrack's sway; park: a bike park line.
const PATHS_SPEC = [
  { n: 'Harbour Street', k: 'road', w: 3.0, g: 0.06, via: [[-160, 735], [-60, 735], [40, 735]], straight: true },
  { n: 'Coast Road', k: 'gravel', w: 2.0, g: 0.08, via: coastVia, pace: 9 },
  { n: 'Summit Road', k: 'gravel', w: 2.0, g: 0.095, via: [[40, 735], [60, 580], [LIFT_BOTTOM[0] + 18, LIFT_BOTTOM[1] + 10], [250, 160], RIM_ROAD], pace: 5 },
  { n: 'Caldera Rim Trail', k: 'rock', w: 1.3, g: 0.3, loop: [VOL[0], VOL[1], RIM, RIM] },
  { n: 'Crater Trail', k: 'dirt', w: 1.1, g: 0.16, via: [BREACH_TOP, [-20, 0], [10, -45]], wiggle: 1.5, pace: 6.5 },
  { n: 'Lake Loop', k: 'dirt', w: 1.0, g: 0.14, loop: [VOL[0] + 25, VOL[1] - 20, 84, 74] },
  // Down the lava: bare pahoehoe from the rim to the coast road, ridden like slickrock.
  { n: 'Ropy Flow Trail', k: 'rock', w: 1.3, g: 0.2, via: [onRim(0.3, RIM), [400, 50], [560, 115], [720, 185], [840, 225]], wiggle: 1.5, pace: 9 },
  { n: 'Westside Flow', k: 'rock', w: 1.3, g: 0.2, via: [onRim(Math.PI - 0.3, RIM), [-300, -110], [-470, -65], [-640, -5], [-800, 45]], wiggle: 1.5, pace: 9 },
  { n: 'North Flow Trail', k: 'rock', w: 1.3, g: 0.2, via: [onRim(-Math.PI / 2 + 0.25, RIM), [168, -450], [208, -595], [255, -735]], wiggle: 1.5, pace: 9 },
  // The rainforest on the wet north-east side, and the dry lee to the south-west.
  { n: 'Tree Fern Trail', k: 'dirt', w: 1.0, g: 0.15, via: [onRim(-0.65), [360, -330], [480, -450], [600, -560]], wiggle: 2.5, pace: 7.5 },
  { n: 'Cloud Forest Traverse', k: 'dirt', w: 1.0, g: 0.13, via: [[208, -595], [380, -470], [520, -260], [560, 115]], wiggle: 2.5, pace: 7 },
  { n: 'Fern Gully', k: 'dirt', w: 1.0, g: 0.13, via: [[480, -450], [700, -300], [800, -80], [840, 225]], wiggle: 2.5 },
  { n: 'Breach Run', k: 'dirt', w: 1.1, g: 0.15, via: [BREACH_TOP, [-170, 160], [-320, 250], [-420, 310]], wiggle: 2, pace: 8 },
  { n: 'Cinder Road', k: 'gravel', w: 1.8, g: 0.08, via: [[-160, 735], [-330, 560], [-420, 420], [-420, 310]], pace: 7.5 },
  { n: 'Red Cone Loop', k: 'dirt', w: 1.0, g: 0.16, loop: [CONES[0][0], CONES[0][1], CONES[0][2] + 18, CONES[0][2] + 14] },
  { n: 'Red Cone Summit', k: 'dirt', w: 1.0, g: 0.2, via: [[CONES[0][0] + 128, CONES[0][1] + 20], [CONES[0][0] + 40, CONES[0][1] + 10]], wiggle: 1 },
  { n: 'Ash Cone Loop', k: 'dirt', w: 1.0, g: 0.16, loop: [CONES[2][0], CONES[2][1], CONES[2][2] + 18, CONES[2][2] + 16] },
  { n: 'Ash Cone Trail', k: 'dirt', w: 1.0, g: 0.14, via: [onRim(Math.PI + 0.75), [-200, -380], [-330 + 100, -520 + 40]], wiggle: 2.5, pace: 8 },
  { n: 'Little Ember Loop', k: 'dirt', w: 1.0, g: 0.16, loop: [CONES[1][0], CONES[1][1], CONES[1][2] + 18, CONES[1][2] + 16] },
  { n: 'Strand Line', k: 'dirt', w: 1.1, g: 0.12, via: [[40, 735], [170, 745], [300, 720], [470, 570]], wiggle: 1.2 },
  { n: 'Scrub Line', k: 'dirt', w: 1.0, g: 0.13, via: [[-160, 735], [-170, 560], [-170, 400], [-170, 160]], wiggle: 2.5, pace: 7.5 },
  { n: 'Lava Field Traverse', k: 'dirt', w: 1.0, g: 0.13, via: [[250, 160], [380, 330], [470, 570]], wiggle: 1.5 },
  { n: 'Westside Traverse', k: 'dirt', w: 1.0, g: 0.13, via: [[-470, -65], [-560, 120], [-420, 310]], wiggle: 2.5 },
  { n: 'Ranch Trail', k: 'dirt', w: 1.1, g: 0.11, via: [[-330, 560], [-540, 540], [-700, 420]], wiggle: 1 },
  { n: 'Palm Line', k: 'dirt', w: 1.1, g: 0.11, via: [[470, 570], [620, 560], [760, 470]], wiggle: 1 },
  { n: 'Ash Line', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: [[-215, 690], [-215, 590]], straight: true },
  // The bike park under the Ember Chair: lift-served lines down the south face (tools/bikepark.mjs adds berms and jumps).
  { n: 'Lava Chute', k: 'dirt', w: 1.5, g: 0.17, groomed: true, via: zigzag([LIFT_TOP[0] + 18, LIFT_TOP[1] + 6], [LIFT_BOTTOM[0] + 20, LIFT_BOTTOM[1] - 8], 90, 6, 40), wiggle: 1, pace: 9, park: 'flow' },
  { n: 'Ember Jumps', k: 'dirt', w: 1.5, g: 0.17, groomed: true, via: zigzag([LIFT_TOP[0] - 18, LIFT_TOP[1] + 6], [LIFT_BOTTOM[0] - 22, LIFT_BOTTOM[1] - 6], 80, 6, -40), wiggle: 1, pace: 9, park: 'jump' },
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
}
// ---------- built features ----------
const JUMPS = [], ROCKS = [], BERMS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const pathOf = name => PATHS.find(p => p.n === name);
// The Ash Line, by the town, ridden north: a roller and two little tables.
JUMPS.push([-215, 670, Math.PI, 5, 0.35, 'roll'], [-215, 645, Math.PI, 10, 0.6, 'table'], [-215, 612, Math.PI, 12, 0.85, 'table']);
// The bike park's berms and jumps (tools/bikepark.mjs), from dice of their own.
{
  const roll = dice(1919);
  for (const p of PATHS.filter(p => p.park)) {
    const { berms, jumps, pads } = bikePark(p.line, p.park, { hAt, wetAt, rand: roll });
    BERMS.push(...berms); JUMPS.push(...jumps);
    for (const line of pads) pieces.push({ k: 'dirt', w: 1.7, n: '', groomed: true, line });
  }
}
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });
const nearPath = (x, z, r) => PATHS.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
for (let n = 0; n < 500; n++) {                        // the aa field: clinker boulders, close together
  const x = 200 + rand() * 260, z = 150 + rand() * 160, r = 0.5 + rand() ** 2 * 1.4;
  if (insidePoly(x, z, CLINKER) && !nearPath(x, z, r + 3)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.4 + rand() * 1.0).toFixed(2)]);
}
for (const f of FLOWS) for (let n = 0; n < 160; n++) {   // a few lava boulders and tumuli out on the flows
  const q = f.line[Math.floor(rand() * f.line.length)], x = q[0] + (rand() - 0.5) * f.half * 1.6, z = q[1] + (rand() - 0.5) * f.half * 1.6, r = 0.6 + rand() ** 2 * 1.2;
  if (readG(f.inside, x, z) > 4 && wetAt(x, z) === 0 && !nearPath(x, z, r + 3)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.4 + rand() * 0.8).toFixed(2)]);
}

// ---------- open land ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const OPEN = [
  { t: 'beach', n: 'the Black Strand', p: ribbon([...ISLE, ISLE[0]], 24, 0) },
  { t: 'meadow', n: 'Port Ember', p: blob(...TOWN, 140, 100, 0.2, 40) },
  // Upcountry pastures: cattle and horses on the open grass of the lowland.
  { t: 'meadow', n: 'Lee Ranch', p: blob(-560, 560, 150, 95, 0.2, 50) },
  { t: 'meadow', n: 'Ember Ranch', p: blob(-300, 470, 110, 70, 0.2, 51) },
  { t: 'meadow', n: 'Palm Paddock', p: blob(640, 560, 120, 70, 0.2, 52) },
  { t: 'meadow', n: 'North Shore Pasture', p: blob(-420, -660, 130, 70, 0.2, 53) },
  { t: 'meadow', n: 'Seaward Paddock', p: blob(560, -650, 110, 60, 0.2, 54) },
  { t: 'sparse', n: 'the Cinder Slopes', p: blob(VOL[0], VOL[1], 330, 320, 0.15, 41) },
  { t: 'meadow', n: 'the Cauldron', p: blob(VOL[0], VOL[1], 120, 120, 0.08, 42) },
  ...CONES.map(([x, z, r], k) => ({ t: 'sparse', n: ['Red Cone', 'Little Ember', 'Ash Cone'][k], p: blob(x, z, r * 0.9, r * 0.9, 0.15, 43 + k) })),
  ...FLOWS.map(f => ({ t: 'slickrock', n: f.n, p: f.poly })),
  { t: 'slickrock', n: 'the Clinker', p: CLINKER },
];
// Coconut palms along the shore and in town (tree kind 2).
const TREES = [];
{
  const clearOf = (x, z, r) => wetAt(x, z) === 0 && !nearPath(x, z, r) && !FLOWS.some(f => readG(f.inside, x, z) > -4);
  for (let n = 0; n < 900 && TREES.length < 260; n++) {
    const q = ISLE[Math.floor(rand() * ISLE.length)], c = [0, 30], d = Math.hypot(q[0] - c[0], q[1] - c[1]), inward = 30 + rand() * 55;
    const x = q[0] - (q[0] - c[0]) / d * inward, z = q[1] - (q[1] - c[1]) / d * inward;
    if (!clearOf(x, z, 3)) continue;
    TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.9 + rand() * 0.5).toFixed(2), 2]);
    if (n % 3 === 0) for (let k = 0; k < 2; k++) {          // now and then a little grove, a hammock's length apart
      const a = rand() * Math.PI * 2, x2 = x + Math.cos(a) * (3.8 + rand() * 1.2), z2 = z + Math.sin(a) * (3.8 + rand() * 1.2);
      if (clearOf(x2, z2, 3)) TREES.push([+x2.toFixed(1), +z2.toFixed(1), +(0.9 + rand() * 0.5).toFixed(2), 2]);
    }
  }
  // A grove of trees on the caldera floor, sheltered from the wind, between the lake and the wall.
  for (let n = 0; n < 400 && TREES.length < 420; n++) {
    const a = rand() * Math.PI * 2, r = 92 + rand() * 30, x = VOL[0] + Math.cos(a) * r, z = VOL[1] + Math.sin(a) * r;
    if (angleTo(a - BREACH) > 0.5 && clearOf(x, z, 4) && TREES.every(t => Math.hypot(t[0] - x, t[1] - z) > 3.4)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.0 + rand() * 0.4).toFixed(2), 1]);
  }
  for (let k = 0; k < 16; k++) { const x = TOWN[0] - 150 + k * 20, z = TOWN[1] + (k % 2 ? 12 : -12) + (rand() - 0.5) * 3; if (Math.abs(x - TOWN[0]) > 50 && clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.0 + rand() * 0.3).toFixed(2), 2]); }
}

// ---------- the game's places ----------
const [TX, TZ] = TOWN;
const PLACES = {
  town: TOWN, townFlat: 60,
  buildings: [
    { x: TX - 30, z: TZ - 16, w: 14, d: 10, h: 5, color: 0x2f8f8a, roof: 'gable', porch: 1 },    // the co-op, in the old fish store
    { x: TX + 2, z: TZ - 15, w: 10, d: 9, h: 4.5, color: 0xf2c14e, roof: 'gable', porch: 1 },    // the café
    { x: TX - 30, z: TZ + 17, w: 14, d: 10, h: 5, color: 0xd9643a, roof: 'gable' },             // the bike shop
    { x: TX + 4, z: TZ + 17, w: 10, d: 9, h: 4.5, color: 0xe8dcc0, roof: 'gable' },             // your garage
    { x: TX + 30, z: TZ - 17, w: 12, d: 9, h: 4.5, color: 0x3a3a3e, roof: 'gable' },            // the bath house, built of basalt
    { x: TX + 30, z: TZ + 18, w: 9, d: 8, h: 4.5, color: 0x8fc0d8, roof: 'gable', porch: 1 },  // the harbour master
    { x: TX - 55, z: TZ - 15, w: 8, d: 7, h: 4, color: 0xf4a6a0, roof: 'gable', porch: 1 },     // a house
  ],
  coop: { name: 'Port Ember Bike Co-op', x: TX - 30, z: TZ - 8, door: [TX - 30, TZ - 11], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'Black Sand Cycles', framebuilder: 'Lava Forge Frameworks', store: 'Port Ember Market', post: 'Port Ember Post Office', bar: 'The Magma Bar',
  sheds: [
    ['Ember Chair Hut', LIFT_BOTTOM[0] + 30, LIFT_BOTTOM[1] + 25, false, ['bars', 'grips', 'saddle'], true, false],
    ['Tree Fern Shack', 470, -430, false, ['tyres', 'pedals', 'cargo']],
    ['Red Cone Store', -400, 330, false, ['saddle', 'pedals', 'tyres'], false, true],
    ['Steam Cove Kiosk', 800, 260, true, ['hubs', 'brakes', 'drivetrain'], true, false],
    ['Black Strand Hut', -230, -700, true, ['frame', 'cargo', 'bars']],
  ],
  lifts: [{ name: 'Ember Chair', from: LIFT_BOTTOM, to: LIFT_TOP, top: 'the Cauldron rim' }],
  gliders: [
    { name: 'Ember Rim Launch', x: onRim(-Math.PI / 2, RIM + 12)[0], z: onRim(-Math.PI / 2, RIM + 12)[1] },
    { name: 'Red Cone Launch', x: CONES[0][0], z: CONES[0][1] - 40 },
  ],
  helipad: { name: 'Cauldron Helipad', x: 0, z: -25 },     // on the caldera floor by the Crater Trail: the helicopter flies out over the rim
  spawn: { x: TX - 18, z: TZ - 1, heading: Math.PI / 2 },    // outside the co-op, facing east along Harbour Street
  sprints: PATHS.filter(p => p.pace && !p.loop).map(p => [p.n, p.pace]),
  hides: [[TX - 34, TZ - 22.5, 'behind the co-op'], [TX + 30, TZ - 23, 'behind the bath house']],
};
// ---------- sights ----------
// Things to come across, each found once (world.SIGHTS, sightMesh.js draws them). `on` sights stand over a trail; the others
// stand `out` metres to one side and world.js moves each to the nearest clear spot. A `tub` is a hot spring to soak in.
{
  const spot = (name, f) => { const line = pathOf(name).line, i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { p: line[i], hd: headingAt(line, i) }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
  let top = 0;
  for (let a = -Math.PI; a < Math.PI; a += 0.01) if (rimH(a) > rimH(top)) top = a;
  const tube = spot('Ropy Flow Trail', 0.42);
  PLACES.sights = [
    off('tub', 'Cauldron Spring', 'Lake Loop', 0.62, 1, 6, 'A pool in the black sand of the caldera floor, fed by a vent you can hear bubbling under it. Warm as a bath, smelling faintly of eggs, with the whole rim standing round you.', { spring: 1 }),
    off('tub', 'Steam Cove Spring', 'Ropy Flow Trail', 0.96, 1, 12, 'A hot spring in the lava where the Ropy Flow ran into the sea. At high tide the waves wash over the lip and it goes from hot to warm and back again.', { spring: 1 }),
    off('tub', 'Fern Spring', 'Tree Fern Trail', 0.62, 1, 6, 'A steaming pool under the tree ferns, rimmed with moss. Somebody has left a rubber duck on the ledge, and nobody takes it.', { spring: 1 }),
    { k: 'tunnel', n: 'Ember Lava Tube', x: +tube.p[0].toFixed(1), z: +tube.p[1].toFixed(1), a: +tube.hd.toFixed(3), w: 6, len: 30, on: 1, lava: 1, say: 'A tube the lava drained out of a few hundred years ago, its roof glazed and dripping. The trail goes straight through. Lights on.' },
    put('cairn', 'Ember Summit', ...onRim(top, RIM + 3), 0, `The top of Mount Ember, ${Math.round(rimH(top) / 0.3048)} ft above the sea: a cairn of black scoria on the caldera's lip. The whole island is under you, and on a clear day the others are out there too.`),
    off('bench', 'Cauldron Overlook', 'Caldera Rim Trail', 0.12, 1, 4, 'A bench on the rim, looking down into the Cauldron: the crater lake, the breach in the far wall, and steam lifting off the floor.'),
    off('lighthouse', 'Ember Point Light', 'Coast Road', 0.28, -1, 22, 'A black and white light on the island\'s east point, standing on a ledge of old lava. It has warned ships off the flows since 1902.'),
    off('wreck', 'The Wreck of the Kestrel', 'Coast Road', 0.62, -1, 28, 'A copra schooner thrown up on the black sand in a storm in 1931. The ribs have gone silver, and a palm grows out of the hold.'),
    off('arch', 'Sea Arch', 'Westside Flow', 0.97, -1, 20, 'An arch of lava standing in the surf where the Westside Flow met the sea. The waves go through it with a boom.', { w: 5 }),
    off('beachbar', 'The Lava Lounge', 'Strand Line', 0.3, -1, 18, 'A thatched bar on the black sand, made of driftwood and an old ferry\'s benches. Coconuts with straws, and the sunset straight out over the water.'),
    off('anchor', 'The Harbour Anchor', 'Harbour Street', 0.85, 1, 8, 'An old fisherman\'s anchor, set in a block of basalt on the quay. Port Ember\'s boats are painted every colour there is.'),
    off('signpost', 'Lava Field Corner', 'Coast Road', 0.4, 1, 5, 'A fingerpost: Port Ember 3, the Cauldron 1 (up), the Kestrel 2. A fourth arm just says LAVA, with an arrow, and has been bent to point at the ground.'),
    off('table', 'Green Pool Table', 'Strand Line', 0.55, 1, 7, 'A picnic table by the Green Pool, a spring-fed pond behind the beach, brackish and bright green. Turtles sun themselves on the far rocks.'),
    off('cross', 'Red Cone Cross', 'Red Cone Summit', 0.95, 1, 5, 'A cross of driftwood on the top of Red Cone, put up by the fishermen of Port Ember after the eruption of 1868 stopped short of the town.'),
    off('hives', 'Lehua Honey', 'Cloud Forest Traverse', 0.35, -1, 7, 'A row of hives at the forest\'s edge. The bees work the red flowers of the trees above, and the honey sets white and creamy.'),
  ];
}

// ---------- biomes ----------
// Looks only (src/biomes.js): black sand down at the shore and cinder roads above it (`gravel`), black lava (`rock`), the
// rainforest on the wet north-east side, dry scrub in the lee to the south-west, bare red cinder up on the cone, ash grey
// in the Cauldron. `gravel`, `rock` and `dirt` colour that surface where the biome is (main.js).
const BIOMES = [
  { n: 'Lowland', x: 0, z: 30, rx: 1300, rz: 1300, edge: 0.2, summer: [0x2f6a30, 0x3a7a35, 0x46843a], autumn: [0x3a7a35, 0x4f8a3a, 0x8a7a30], evergreen: true, grass: 0x5f9a45, floor: 0x4a3a2a, bush: 0x3a6a30, gravel: 0x6a3f30, rock: 0x2c2b2e, dirt: 0x5a4030 },
  { n: 'Rainforest', x: 520, z: -380, rx: 460, rz: 420, edge: 0.35, summer: [0x1f5a2a, 0x266a30, 0x2f7a35], evergreen: true, tall: 1.3, wide: 1.2, grass: 0x3f8a3a, floor: 0x3a3020, bush: 0x2a6a2f, gravel: 0x6a3f30, rock: 0x2a2a2c, dirt: 0x4a3626 },
  { n: 'Dry lee', x: -420, z: 380, rx: 480, rz: 420, edge: 0.35, summer: [0x6a7a3a, 0x7a8440, 0x5f6f35], evergreen: true, tall: 0.8, wide: 1.3, grass: 0xa89a5a, floor: 0x7a6040, bush: 0x6a6a3a, gravel: 0x7a4535, rock: 0x302e30, dirt: 0x6a4a35 },
  { n: 'Cinder slopes', x: VOL[0], z: VOL[1], rx: 420, rz: 420, edge: 0.3, lo: 70, needles: [0x3a4a35], summer: [0x5a6a35], evergreen: true, tall: 0.6, wide: 0.9, grass: 0x8a6a4a, floor: 0x6a3a2a, bush: 0x5a5a35, gravel: 0x7a3a2a, rock: 0x2a2628, dirt: 0x6a3a2a },
  { n: 'The Cauldron', x: VOL[0], z: VOL[1], rx: 175, rz: 175, edge: 0.25, hi: 100, summer: [0x4a6a3a], evergreen: true, tall: 0.7, grass: 0x8a8a7a, floor: 0x5a5a55, bush: 0x5a6a45, gravel: 0x4a4a4a, rock: 0x2a2a2c, dirt: 0x55504a },
  { n: 'Black sand', x: 0, z: 30, rx: 1300, rz: 1300, edge: 0.2, hi: 18, summer: [0x3a7a35, 0x46843a], evergreen: true, grass: 0x6a9a50, floor: 0x3a3430, bush: 0x3a6a30, gravel: 0x2a2a2d, rock: 0x252527, dirt: 0x3a3430 },
];

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const out = {
  name: 'Volcano Isle', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly), ...(w.deep && { deep: true }) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Volcano Isle: made up.',
};
writeFileSync(new URL('../src/volcano.js', import.meta.url), '// Generated by tools/build_volcano.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`Ember Chair: ${hAt(...LIFT_BOTTOM).toFixed(1)} m to ${hAt(...LIFT_TOP).toFixed(1)} m. Cauldron Lake at ${LAKE_LEVEL.toFixed(1)} m`);
console.log(`wrote src/volcano.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${JUMPS.length} jumps, ${BERMS.length} berms, ${ROCKS.length} rocks, ${TREES.length} planted trees, ${PLACES.sights.length} sights. Ground ${(H.reduce((a, b) => Math.max(a, b), 0) - lo).toFixed(0)} m from lowest to highest.`);
