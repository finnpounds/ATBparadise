// Builds src/tutorial.js: Starling Island, the small island a new rider starts on (Finn, 2026-12-21: "a little starting island
// with a tutorial ... once some little story tutorial missions are complete, you can just like get a pass to take the train ...
// and cross the ocean to the main Four Winds island"). Run from the game folder:  node tools/build_tutorial.mjs
// Same kind of data as tools/build_paradise.mjs writes (it copies that file's noise, shapes and path router), for a 1 km square
// that is mostly sea: one island with a harbour village on its south-west shore, a gravel road round it, a hill to climb with a
// trail down, a pond in the woods, a little slickrock point, a practice jump line and a pump track. Each first-ride lesson and
// each step of the island's story has a place on it.
import { writeFileSync } from 'fs';

const SIZE = 2000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 0;
// The island was drawn on a 1 km square and is laid out twice as big: S scales a drawn place.
const S = 2, P = ([x, z]) => [x * S, z * S], V = a => a.map(P), LP = ([x, z, rx, rz]) => [x * S, z * S, rx, rz];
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

// ---------- the land ----------
const ISLE = blob(0, 20 * S, 455 * S, 425 * S, 0.12, 5, 200);       // the shore
const HILL = P([180, -170]);                                // Lookout Hill
const TOWN = P([-215, 228]);
const KNOLLS = [[...P([-200, -170]), 110 * S, 26], [...P([90, 230]), 85 * S, 15], [...P([-20, -10]), 80 * S, 10]];   // Sentinel Knoll, Heath Knoll, the Hump
const POND = blob(-40 * S, -60 * S, 64, 48, 0.2, 9, 40), POND_LEVEL = 14.5;
const POND2 = blob(0, -230 * S, 50, 38, 0.2, 13, 40);
const POINT = blob(368 * S, 72 * S, 80, 64, 0.25, 11, 48);      // Ledge Point: bare rock on the east shore
const SEA = 0;
function land(x, z) {
  const inside = insidePoly(x, z, ISLE), e = edgeDist(x, z, ISLE);
  if (!inside) return SEA - 1.5 - 6 * sstep(e / 70);
  const rise = sstep(e / 140);                           // a beach all round, then the ground comes up
  let h = 1.0 + e * 0.035 * (1 - rise) + rise * (6 + 8 * fbm(x, z, 260, 1) + 3 * (fbm(x, z, 70, 2) - 0.5));
  const rH = Math.hypot(x - HILL[0], z - HILL[1]), fH = Math.pow((Math.cos(Math.PI * clamp(rH / (280 * S))) + 1) / 2, 1.3);
  h += 60 * fH * rise;
  for (const [kx, kz, kr, kh] of KNOLLS) { const r = Math.hypot(x - kx, z - kz); if (r < kr) h += kh * Math.pow((Math.cos(Math.PI * r / kr) + 1) / 2, 1.2) * rise; }
  const t = Math.hypot(x - TOWN[0], z - TOWN[1]), flat = 1 - sstep((t - 50) / 60);   // the village sits on easy ground
  h = h * (1 - flat) + (4.5 + 0.004 * (x - TOWN[0])) * flat;
  if (insidePoly(x, z, POINT)) { const v = 10 * fbm(x, z, 60, 3), k = Math.floor(v / 1.6); h = Math.max(h, 3 + (k + sstep((v / 1.6 - k - 0.75) / 0.25)) * 1.6 * sstep(edgeDist(x, z, POINT) / 30)); }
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
carve(POND, (x, z) => POND_LEVEL - 0.4 - 2.2 * sstep(edgeDist(x, z, POND) / 14), 3, POND_LEVEL + 0.3);
WATER.push({ n: 'Fern Pond', y: POND_LEVEL, poly: POND });
const POND2_LEVEL = Math.min(...POND2.map(q => land(...q))) - 0.6;   // Heron Pond lies in a fold of the north slope
carve(POND2, (x, z) => POND2_LEVEL - 0.4 - 2 * sstep(edgeDist(x, z, POND2) / 12), 3, POND2_LEVEL + 0.3);
WATER.push({ n: 'Heron Pond', y: POND2_LEVEL, poly: POND2 });
// The sea: the whole square but the island, joined to the shore by a seam of no width at its west point.
const OCEAN = (() => {
  const k = ISLE.reduce((b, p, i) => p[0] < ISLE[b][0] ? i : b, 0), e = [-HALF - 2, ISLE[k][1]];
  const round = [...ISLE.slice(k), ...ISLE.slice(0, k + 1)].reverse();
  return [[-HALF - 2, -HALF - 2], [HALF + 2, -HALF - 2], [HALF + 2, HALF + 2], [-HALF - 2, HALF + 2], e, ...round, e];
})();
WATER.push({ n: 'the Sound', y: SEA, poly: OCEAN, deep: true });

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const wetAt = (x, z) => insidePoly(x, z, POND) || insidePoly(x, z, POND2) ? 1 : insidePoly(x, z, ISLE) ? 0 : 2;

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

// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the
const PATHS_SPEC = [
  { n: 'Harbour Street', k: 'road', w: 3.0, g: 0.06, via: V([[-305, 230], [-215, 228], [-135, 224]]), straight: true },
  { n: 'Shore Road', k: 'gravel', w: 2.0, g: 0.07, via: V([[-135, 224], [90, 330], [283, 224], [340, 32], [283, -190], [68, -305], [-181, -269], [-328, -90], [-350, 88], [-305, 230]]), pace: 8.5 },
  { n: 'Lookout Road', k: 'gravel', w: 2.0, g: 0.085, via: V([[-135, 224], [-10, 80], [100, -60], [178, -166]]), pace: 5 },
  { n: 'Lookout Descent', k: 'dirt', w: 1.2, g: 0.14, groomed: true, via: V([[182, -172], [250, -110], [290, -30], [340, 32]]), wiggle: 2, pace: 8 },
  { n: 'Fern Gully', k: 'dirt', w: 1.1, g: 0.13, via: V([[-328, -90], [-180, -100], [-104, -66]]), wiggle: 2.5, pace: 7 },
  { n: 'Pond Loop', k: 'dirt', w: 1.0, g: 0.14, loop: LP([-40, -60, 88, 70]) },
  { n: 'Ledge Point', k: 'rock', w: 1.4, g: 0.2, via: V([[340, 32], [388, 52], [418, 92], [368, 122], [328, 102]]) },
  { n: 'Practice Line', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: V([[-287, 188], [-287, 68]]), straight: true },
  { n: 'Pump Track', k: 'dirt', w: 1.5, g: 0.2, groomed: true, loop: LP([-262, 195, 24, 15]) },
  { n: 'Pump Track', k: 'dirt', w: 1.2, g: 0.2, groomed: true, via: V([[-262, 202], [-262, 224]]), straight: true },
  // Singletrack through the woods between the roads, each a sprint of its own.
  { n: 'Hilltop Loop', k: 'dirt', w: 1.0, g: 0.14, loop: LP([180, -170, 120, 95]) },
  { n: 'Ridgeback', k: 'dirt', w: 1.0, g: 0.13, via: V([[178, -166], [60, -180], [-60, -150], [-150, -170]]), wiggle: 2.5, pace: 7 },
  { n: 'Back Woods', k: 'dirt', w: 1.0, g: 0.13, via: V([[-328, -90], [-200, -190], [-60, -230], [68, -305]]), wiggle: 2.5, pace: 7 },
  { n: 'Gully Run', k: 'dirt', w: 1.0, g: 0.13, via: V([[100, -60], [60, 0], [-20, 40], [-110, 60], [-200, 40]]), wiggle: 2.5, pace: 7 },
  { n: 'Heath Line', k: 'dirt', w: 1.1, g: 0.13, via: V([[-60, 250], [60, 230], [200, 240]]), wiggle: 2, pace: 7.5 },
  { n: 'Cove Trail', k: 'dirt', w: 1.0, g: 0.13, via: V([[283, 224], [150, 140], [40, 170], [-10, 80]]), wiggle: 2.5, pace: 7 },
  { n: 'Fox Run', k: 'dirt', w: 1.0, g: 0.13, via: V([[-350, 88], [-220, 40], [-160, 110], [-135, 224]]), wiggle: 2.5 },
  { n: 'Switchback', k: 'dirt', w: 1.0, g: 0.14, via: V([[283, -190], [200, -90], [140, -20], [100, -60]]), wiggle: 2 },
  { n: 'Northern Lights', k: 'dirt', w: 1.0, g: 0.13, via: V([[-181, -269], [-80, -340], [60, -360], [180, -300], [283, -190]]), wiggle: 2.5, pace: 7 },
  { n: 'Spruce Traverse', k: 'dirt', w: 1.0, g: 0.13, via: V([[-328, -90], [-380, -200], [-260, -320], [-181, -269]]), wiggle: 2.5, pace: 7 },
  { n: 'Osprey Trail', k: 'dirt', w: 1.0, g: 0.13, via: V([[340, 32], [400, -80], [360, -200], [283, -190]]), wiggle: 2.5, pace: 7 },
  { n: 'Dune Line', k: 'dirt', w: 1.1, g: 0.13, via: V([[90, 330], [200, 370], [330, 300], [283, 224]]), wiggle: 2, pace: 7.5 },
  { n: 'Driftwood Run', k: 'dirt', w: 1.0, g: 0.13, via: V([[-135, 224], [-60, 330], [90, 330]]), wiggle: 2.5 },
  { n: 'Kettle Trail', k: 'dirt', w: 1.0, g: 0.13, via: V([[-60, -150], [40, -120], [100, -60]]), wiggle: 2.5 },
  { n: 'Hollow Trail', k: 'dirt', w: 1.0, g: 0.13, via: V([[-200, 40], [-260, -20], [-328, -90]]), wiggle: 2.5 },
  { n: 'Brook Line', k: 'dirt', w: 1.0, g: 0.13, via: V([[40, 170], [120, 60], [200, -20], [340, 32]]), wiggle: 2.5, pace: 7 },
  { n: 'Cliff Path', k: 'dirt', w: 1.0, g: 0.13, via: V([[-350, 88], [-420, 0], [-410, -130], [-328, -90]]), wiggle: 2, pace: 7 },
  { n: 'Sentinel Loop', k: 'dirt', w: 1.0, g: 0.14, loop: LP([-200, -170, 60, 50]) },
  { n: 'Heath Loop', k: 'dirt', w: 1.0, g: 0.14, loop: LP([90, 230, 60, 48]) },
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
for (const p of PATHS.filter(p => p.k === 'rock' && true)) {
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
const JUMPS = [], ROCKS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// The Practice Line, ridden north from the village: a roller, then two little tables.
JUMPS.push([...P([-287, 163]), Math.PI, 5, 0.35, 'roll'], [...P([-287, 133]), Math.PI, 10, 0.55, 'table'], [...P([-287, 98]), Math.PI, 12, 0.8, 'table']);
{
  const pump = PATHS.find(p => p.n === 'Pump Track' && p.loop), s = along(pump.line);
  for (let i = 0, next = 4; i < pump.line.length; i++) if (s[i] >= next) { JUMPS.push([...pump.line[i], headingAt(pump.line, i), 5, 0.5, 'pump']); next += 8; }
}
// Two low rocks on Fern Gully to ride over, and a log's worth of stones at the pond.
{
  const g = PATHS.find(p => p.n === 'Fern Gully'), i = Math.floor(g.line.length * 0.55), hd = headingAt(g.line, i);
  for (const [k, side] of [[0, -0.5], [3, 0.5]]) { const q = g.line[Math.min(g.line.length - 1, i + k)]; ROCKS.push([q[0] + Math.cos(hd) * side, q[1] - Math.sin(hd) * side, 0.25, 0.15]); }
}
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });
const nearPath = (x, z, r) => PATHS.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
for (let n = 0; n < 300; n++) {                        // boulders on Ledge Point
  const x = (288 + rand() * 160) * S, z = (0 + rand() * 140) * S, r = 0.6 + rand() ** 2 * 1.6;
  if (insidePoly(x, z, POINT) && !nearPath(x, z, r + 3)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.2).toFixed(2)]);
}

// ---------- open land ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const OPEN = [
  { t: 'beach', n: 'Starling Strand', p: ribbon([...ISLE, ISLE[0]], 22, 0) },
  { t: 'meadow', n: 'Starling Harbour', p: blob(...TOWN, 130, 95, 0.2, 40) },
  { t: 'meadow', n: 'Lookout Hill', p: blob(...HILL, 90, 75, 0.25, 41) },
  { t: 'meadow', n: 'The Practice Field', p: blob(-275 * S, 128 * S, 60 * S, 80 * S, 0.2, 42) },
  { t: 'slickrock', n: 'Ledge Point', p: POINT },
  { t: 'sparse', n: 'The Heath', p: blob(60 * S, 220 * S, 150 * S, 70 * S, 0.25, 43) },
];
const TREES = [];

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 40,
  buildings: [
    { x: TOWN[0] - 24, z: TOWN[1] - 16, w: 14, d: 10, h: 5, color: 0x4f7fa8, roof: 'gable' },    // the co-op
    { x: TOWN[0] + 4, z: TOWN[1] - 15, w: 10, d: 9, h: 4.5, color: 0xe8c86a, roof: 'gable' },    // the café
    { x: TOWN[0] - 24, z: TOWN[1] + 17, w: 14, d: 10, h: 5, color: 0xb5533c, roof: 'gable' },     // the bike shop
    { x: TOWN[0] + 6, z: TOWN[1] + 17, w: 10, d: 9, h: 4.5, color: 0xe8dcc0, roof: 'gable' },    // your garage
    { x: TOWN[0] + 40, z: TOWN[1] - 18, w: 9, d: 8, h: 4.5, color: 0x7a9a7e, roof: 'gable' },     // the harbour master
  ],
  coop: { name: 'Starling Bike Co-op', x: TOWN[0] - 24, z: TOWN[1] - 8, door: [TOWN[0] - 24, TOWN[1] - 11], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  sheds: [
    ['Lookout Hut', 165 * S, -140 * S, false, ['bars', 'grips', 'saddle'], true, false],
    ['Pond Shack', -112 * S, -30 * S, false, ['tyres', 'pedals', 'cargo']],
    ['Dune Shack', 200 * S, 340 * S, false, ['saddle', 'pedals', 'tyres']],
    ['Ledge Point Kiosk', 306 * S, 62 * S, true, ['hubs', 'brakes', 'drivetrain'], true, true],
  ],
  spawn: { x: TOWN[0] - 10, z: TOWN[1] - 1, heading: Math.PI / 2 },    // outside the co-op, facing east along Harbour Street
  sprints: PATHS.filter(p => p.pace && !p.loop).map(p => [p.n, p.pace]),
  hides: [[TOWN[0] - 28, TOWN[1] - 22.5, 'behind the co-op'], [TOWN[0] + 40, TOWN[1] - 23.5, 'behind the harbour master']],
};

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const out = {
  name: 'Starling Island', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly), ...(w.deep && { deep: true }) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: [],
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  places: PLACES,
  credit: 'Starling Island: made up.',
};
writeFileSync(new URL('../src/tutorial.js', import.meta.url), '// Generated by tools/build_tutorial.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/tutorial.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${JUMPS.length} jumps, ${ROCKS.length} rocks. Ground ${(H.reduce((a, b) => Math.max(a, b), 0) - lo).toFixed(0)} m from lowest to highest.`);
