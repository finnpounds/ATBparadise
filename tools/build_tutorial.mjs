// Builds src/tutorial.js: Little Ringham (it was Starling Island), the small island a new rider starts on (Finn, 2026-12-22: "go for a redraw. more fun town and
// starting zone"; it "should be absolutely optimized for the early game and teaching all the mechanics"; "a nice, chill, rolling situation").
// Run from the game folder:  node tools/build_tutorial.mjs        (about 3 s; add `stat` for each trail's length and grade)
//
// Drawn the other way round from the older islands: the level places come first (the harbour square, the green, the lift's ends), then the
// trails are routed between them and held to a grade, and the ground is fitted to both. So nothing is dug into a hillside, and the riding is
// what was drawn: 6.5 km of it, most under 6%, one hill with a short lift up and two easy ways down.
// +x is east, +z south; metres from the middle. Trails that meet must share a point exactly (riders.js joins them there): a name in a trail's
// list of places (`v`) means the next place is moved onto that trail.
import { writeFileSync } from 'fs';
import { bikePark } from './bikepark.mjs';

// Finn, 2026-12-22: "Little Ringham is awesome", and of the shops: "have lots of depots, that's a bit of an inside joke". The island's name
// is here and in src/maps.js, nowhere else.
const NAME = 'Little Ringham', HARDWARE = 'Loose Screw Depot';
const HALF = 500, CELL = 4, N = 2 * HALF / CELL + 1, D = 180 / Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, between = (a, b, v) => ease((v - a) / (b - a));
const X = i => i * CELL - HALF, r1 = v => +v.toFixed(1), flat = p => p.flatMap(([x, z]) => [r1(x), r1(z)]);
const hash = (i, j) => { let h = Math.imul(i * 374761393 + j * 668265263 ^ 7331, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, z) {                                   // smooth, -1 to 1
  const i = Math.floor(x), j = Math.floor(z), u = ease(x - i), v = ease(z - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1;
}
function curve(k, v) {                                   // a value from a list of [at, value], eased between
  if (v <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (v <= k[i][0]) return mix(k[i - 1][1], k[i][1], ease((v - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k.at(-1)[1];
}
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const cum = l => { const o = [0]; for (let i = 1; i < l.length; i++) o.push(o[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return o; };

// ---------- the shape of the land ----------
// The shore: metres out from the middle by the compass (degrees, 0 east, 90 south), with a bay either side of the harbour.
const SHORE = [[-180, 362], [-165, 372], [-150, 350], [-135, 352], [-120, 330], [-105, 318], [-90, 300], [-70, 308], [-50, 345], [-40, 395], [-30, 432], [-20, 412], [-8, 380], [4, 372],
  [20, 352], [40, 330], [60, 300], [75, 285], [90, 290], [105, 318], [120, 345], [135, 372], [150, 378], [165, 360], [180, 362]];
// The harbour: a square basin with quay walls on its town sides (north and east), and a channel out to the south.
const BASIN = { x0: -176, x1: -104, z0: 190, z1: 290 }, CHANNEL = [[-150, 420], [-148, 340], [-142, 280]], WIDE = [66, 52, 36];
const WALL = 3.6;                                        // the quay's level, and the square's
function harbourD(x, z) {                                // metres from the harbour's edge; under 0 in it
  const dx = Math.max(BASIN.x0 - x, x - BASIN.x1), dz = Math.max(BASIN.z0 - z, z - BASIN.z1);
  let m = Math.max(dx, dz) > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dz)) : Math.max(dx, dz);
  for (let i = 1; i < CHANNEL.length; i++) {
    const [a, b] = [CHANNEL[i - 1], CHANNEL[i]], dx = b[0] - a[0], dz = b[1] - a[1], u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    m = Math.min(m, Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u) - mix(WIDE[i - 1], WIDE[i], u));
  }
  return m;
}
const HILL = { x: 222, z: -52, rx: 158, rz: 150, top: 28.4 };
function base(x, z) {
  const a = Math.atan2(z, x) * D, shore = curve(SHORE, a) + noise(a / 11 + 40, 3) * 20 * ease((172 - Math.abs(a)) / 8), sea = shore - Math.hypot(x, z), cove = harbourD(x, z) * 1.15, out = Math.min(sea, cove);
  if (out <= 0) return Math.max(-7, out * 0.11 - 0.5);
  let h = 5.2 + 5.5 * between(230, -60, z) + 3.5 * between(-40, -260, z) + noise(x / 120 + 3, z / 120) * 2.2 + noise(x / 52, z / 52) * 0.8;
  h = mix(h, HILL.top, Math.pow(ease(1.08 - Math.hypot((x - HILL.x) / HILL.rx, (z - HILL.z) / HILL.rz)), 1.05));
  return Math.max(0.5, mix(0.2, h, ease(out / (cove < sea ? 16 : 46))));
}
// Two ponds (Starling Pond pinched at its waist, where the footbridge goes) and the two streams between them and the sea, each with falls:
// how far along, and what share of the drop.
const LAKES = [{ n: 'Starling Pond', x: 22, z: 12, rx: 62, rz: 100, k: 0.6, waist: 0.77, y: 8 }, { n: 'Heron Pond', x: -62, z: -200, rx: 58, rz: 34, k: 2.2, y: 13.4 }];
const lake = n => LAKES.find(l => l.n === n);
const rim = (l, a) => { const s = Math.sin(a); return (1 + 0.08 * Math.sin(3 * a + l.k) + 0.05 * Math.sin(5 * a + 2 * l.k)) * (l.waist ? 1 - l.waist * Math.exp(-s * s / 0.1) : 1); };
const inLake = (l, x, z) => { const dx = x - l.x, dz = z - l.z; return Math.hypot(dx / l.rx, dz / l.rz) / rim(l, Math.atan2(dz / l.rz, dx / l.rx)); };   // 1 at its edge
function nearLake(x, z) { let m = Infinity, w = null; for (const l of LAKES) { const d = inLake(l, x, z); if (d < m) { m = d; w = l; } } return [m, w]; }
const lakeD = (x, z) => nearLake(x, z)[0];
const lakeLine = l => Array.from({ length: 96 }, (_, i) => { const a = i / 96 * 2 * Math.PI, w = rim(l, a); return [l.x + Math.cos(a) * l.rx * w, l.z + Math.sin(a) * l.rz * w]; });
const STREAMS = [
  { n: 'Heron Falls', from: 'Heron Pond', to: 'Starling Pond', w: 3.4, p: [[-32, -180], [-10, -158], [-8, -130], [8, -104], [12, -80]], falls: [[0.35, 0.65], [0.68, 0.35]] },
  { n: 'Kettle Falls', from: 'Starling Pond', to: null, w: 4, p: [[30, 100], [34, 130], [24, 160], [36, 195], [24, 230], [34, 268], [30, 320]], falls: [[0.18, 0.55], [0.55, 0.27], [0.72, 0.08]] },
];
const round = p => { for (let k = 0; k < 3; k++) { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(p.at(-1)); p = o; } return p; };
for (const s of STREAMS) {
  s.line = round(s.p); s.y0 = lake(s.from).y; s.y1 = s.to ? lake(s.to).y : 0;
  s.at = t => { let y = s.y0; for (const [f, q] of s.falls) if (t > f) y -= (s.y0 - s.y1) * q; return y; };
}
function streamD(x, z) {                                 // metres from the nearest stream's bank, which stream, and how far down it (0 to 1)
  let m = Infinity, w = null, t = 0;
  for (const s of STREAMS) {
    let best = Infinity, at = 0, acc = 0;
    for (let i = 1; i < s.line.length; i++) {
      const [a, b] = [s.line[i - 1], s.line[i]], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (L * L)), d = Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u);
      if (d < best) { best = d; at = acc + u * L; }
      acc += L;
    }
    if (best - s.w < m) { m = best - s.w; w = s; t = at / acc; }
  }
  return [m, w, t];
}

// ---------- the level places: [x, z, half as wide, half as deep, level] ----------
const LEVEL = {
  square: [-140, 154, 68, 34, WALL], quay: [-88, 236, 14, 52, WALL], station: [-268, 232, 16, 34, 4.4], green: [-160, 70, 62, 34, 4.5], lift: [112, 4, 16, 16, 9.6], golf: [-206, 199, 23, 11, WALL], alley: [-76, 108, 24, 28, 4], east: [-46, 156, 26, 22, 4], framer: [-230, 150, 14, 11, WALL], hut: [226, -62, 26, 20, 30],
  beach: [172, 248, 18, 14, 4.6], bridgeW: [-20, 12, 21, 9, 10.3], bridgeE: [56, 10, 13, 9, 10.3], heron: [-140, -196, 18, 14, 14.4], ledge: [330, -190, 26, 22, null],
};
const mid = k => [LEVEL[k][0], LEVEL[k][1]], edge = (k, u, v) => [LEVEL[k][0] + u * LEVEL[k][2], LEVEL[k][1] + v * LEVEL[k][3]];
const bank = (n, deg) => { const l = lake(n), a = deg / D, w = rim(l, a); return [l.x + Math.cos(a) * (l.rx * w + 13), l.z + Math.sin(a) * (l.rz * w + 13)]; };   // 13 m back from a pond's edge
const SP = 'Starling Pond', EAST = [62, 10];             // the footbridge's far end

// ---------- the trails ----------
// n name, k kind, w half width, g steepest grade, c how far either side of the straight line it may stray, v the places it goes through; sway puts
// easy bends in the straights, roll gives it rolling dips, climb hairpins, park makes it a groomed way down with jumps and berms.
const TRAILS = [
  { n: 'Harbour Street', k: 'road', w: 2.8, g: 0.03, c: 10, v: [edge('station', 0.6, -0.2), [-228, 178], [-190, 164], [-102, 164], [-66, 170]] },
  { n: 'Lamp Lane', k: 'gravel', w: 2, g: 0.045, c: 16, v: ['Harbour Street', [-125, 164], [-125, 126], edge('green', 0.55, 1), edge('green', 1, -0.2), [-62, 40], mid('bridgeW')] },
  { n: 'The Quay', k: 'gravel', w: 2, g: 0.03, c: 8, v: [[-93, 276], [-93, 220], 'Harbour Street', [-96, 164]] },
  { n: 'Cat Alley', k: 'dirt', w: 1.1, g: 0.05, c: 14, v: ['Harbour Street', [-88, 165], [-84, 132], [-98, 112], [-86, 92], 'Lamp Lane', [-104, 76]] },
  { n: 'Shore Road', k: 'gravel', w: 2, g: 0.05, c: 40, sway: 1, v: [[-66, 170], [-10, 206], [80, 236], mid('beach')] },
  { n: 'Shore Road', k: 'gravel', w: 2, g: 0.055, c: 45, sway: 1, v: [mid('beach'), [262, 170], [322, 60], [344, -50], edge('ledge', 0.6, 1)] },
  { n: 'Shore Road', k: 'gravel', w: 2, g: 0.055, c: 45, sway: 1, v: [edge('ledge', 0.6, 1), edge('ledge', -1, -0.3), [232, -212], [150, -240], [70, -262], [-40, -272], [-170, -262], [-270, -170], [-318, -60], [-306, 60], [-268, 140], 'Harbour Street', [-228, 178]] },
  { n: 'Signpost Trail', k: 'dirt', w: 1.5, g: 0.07, c: 45, sway: 1, roll: 1, v: ['Lamp Lane', [-100, 58], [-150, 27], [-206, 18], [-232, -40], [-248, -110], mid('heron')] },
  { n: 'Signpost Trail', k: 'dirt', w: 1.5, g: 0.07, c: 45, sway: 1, roll: 1, v: [mid('heron'), [-96, -130], [-122, -70], [-62, -40], mid('bridgeW')] },
  { n: 'Lift Lane', k: 'gravel', w: 1.8, g: 0.05, c: 14, v: [EAST, mid('lift')] },
  { n: 'Pond Loop', k: 'dirt', w: 1.4, g: 0.07, c: 30, v: [EAST, bank(SP, -50), bank(SP, -85), bank(SP, -125), mid('bridgeW')] },
  { n: 'Pond Loop', k: 'dirt', w: 1.4, g: 0.07, c: 40, run: [0.12, 15], v: [mid('bridgeW'), bank(SP, 125), bank(SP, 92), bank(SP, 50), EAST] },
  { n: 'Lookout Road', k: 'gravel', w: 1.8, g: 0.08, c: 90, climb: 1, v: [mid('lift'), [128, -70], [225, -175], [290, -120], mid('hut')] },
  { n: 'First Air', k: 'dirt', w: 1.9, g: 0.15, c: 40, park: 'jump', v: [mid('hut'), [188, -66], [156, -56], [134, -30], mid('lift')] },
  { n: 'Easy Does It', k: 'dirt', w: 1.7, g: 0.09, c: 60, park: 'flow', v: [mid('hut'), [228, -24], [172, 4], [222, 44], [160, 78], [214, 118], [232, 176], [200, 222], mid('beach')] },
  { n: 'Ledge Line', k: 'rock', w: 1.5, g: 0.12, c: 70, v: [mid('hut'), [290, -40], [318, -110], edge('ledge', 0.6, 1)] },
  { n: 'The Long Way Home', k: 'dirt', w: 1.6, g: 0.06, c: 45, sway: 1, roll: 1, v: [mid('beach'), [120, 190], [88, 150], [40, 176], [-12, 140], [-52, 92], 'Lamp Lane', [-98, 62]] },
  { n: 'Sunset Line', k: 'dirt', w: 1.6, g: 0.07, c: 50, run: [0.4, 18], sway: 1, roll: 1, v: ['Lamp Lane', [-122, 100], [-165, 101], [-222, 92], [-262, 62], [-292, 118], [-256, 150], 'Harbour Street', [-228, 178]] },
  { n: 'Back Porch', k: 'dirt', w: 1.4, g: 0.07, c: 45, run: [0.25, 40], v: ['Pond Loop', bank(SP, -85), [70, -150], [40, -215], 'Shore Road', [60, -264]] },
];
const TURN = { road: 10, gravel: 9, dirt: 7, rock: 9 };  // the tightest corner each kind is rounded to, metres

// ---------- the ground, first without the trails ----------
const H = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i), z = X(j), [d, l] = nearLake(x, z), [sd, s, t] = streamD(x, z);
  let h = base(x, z);
  if (h > 0) h = d < 1 ? l.y - ease((1 - d) / 0.45) * 3 - 0.3 : mix(l.y + 0.6, h, ease((d - 1) / 0.4));
  if (h > 0 && d > 1 && sd < 26) { const y = Math.max(0.2, s.at(t)); h = mix(Math.max(y + 0.7, Math.min(h, y + 1.4)), h, ease(sd / 26)); }
  H[j * N + i] = h;
}
function at(x, z) {
  const u = clamp((x + HALF) / CELL, 0, N - 1.001), v = clamp((z + HALF) / CELL, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j;
  return (H[j * N + i] * (1 - a) + H[j * N + i + 1] * a) * (1 - b) + (H[(j + 1) * N + i] * (1 - a) + H[(j + 1) * N + i + 1] * a) * b;
}
for (const l of Object.values(LEVEL)) if (l[4] === null) {   // no level asked for: the land's own there
  let s = 0, n = 0;
  for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { s += at(l[0] + a * l[2], l[1] + b * l[3]); n++; }
  l[4] = +(s / n).toFixed(1);
}
// Some cells are held at a height (`cons`); the change that takes is spread smoothly over all the rest, coarse squares first.
function fit(cons) {
  const d = new Float32Array(N * N), held = new Uint8Array(N * N);
  for (const [k, h] of cons) { d[k] = h - H[k]; held[k] = 1; }
  for (const st of [16, 8, 4, 2, 1]) {
    for (let it = 0; it < (st > 1 ? 40 : 60); it++) for (let j = st; j < N - st; j += st) for (let i = st; i < N - st; i += st) {
      const k = j * N + i;
      if (!held[k]) d[k] += 1.6 * (0.25 * (d[k - st] + d[k + st] + d[k - st * N] + d[k + st * N]) * (1 - 0.0012 * st * st) - d[k]);
    }
    const half = st / 2;
    if (st > 1) for (let j = 0; j < N; j += half) for (let i = 0; i < N; i += half) {
      const k = j * N + i;
      if (j % st === 0 && i % st === 0 || held[k]) continue;
      const i0 = i - i % st, j0 = j - j % st, i1 = Math.min(N - 1, i0 + st), j1 = Math.min(N - 1, j0 + st), a = (i % st) / st, b = (j % st) / st;
      d[k] = (d[j0 * N + i0] * (1 - a) + d[j0 * N + i1] * a) * (1 - b) + (d[j1 * N + i0] * (1 - a) + d[j1 * N + i1] * a) * b;
    }
  }
  for (let k = 0; k < N * N; k++) H[k] += d[k];
}
function levelCells() {
  const m = new Map();
  for (const [x, z, w, d, h] of Object.values(LEVEL)) for (let u = -w; u <= w; u += CELL) for (let v = -d; v <= d; v += CELL) {
    const i = Math.round((x + u + HALF) / CELL), j = Math.round((z + v + HALF) / CELL);
    if (lakeD(X(i), X(j)) > 1.02) m.set(j * N + i, h);
  }
  return m;
}
fit(levelCells());

// ---------- routing: a search on a 10 m grid, sixteen ways to head, that holds the grade and pays for turning ----------
const G = 10, M = Math.floor(2 * HALF / G) + 1, WAYS = 16, near = new Float32Array(M * M);
const STEP = Array.from({ length: WAYS }, (_, k) => { const a = k * 2 * Math.PI / WAYS, R = k % 2 ? Math.sqrt(5) : k % 4 ? Math.SQRT2 : 1; return [Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R)]; });
class Heap {
  constructor() { this.a = []; }
  push(p, v) { const a = this.a; a.push([p, v]); let i = a.length - 1; while (i) { const q = (i - 1) >> 1; if (a[q][0] <= a[i][0]) break; [a[q], a[i]] = [a[i], a[q]]; i = q; } }
  pop() { const a = this.a, t = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[i], a[c]] = [a[c], a[i]]; i = c; } } return t; }
}
function route(a, b, s, heading) {
  const g = v => Math.round((v + HALF) / G), A = [g(a[0]), g(a[1])], B = [g(b[0]), g(b[1])], best = new Float32Array(M * M * WAYS).fill(1e9), from = new Int32Array(M * M * WAYS).fill(-1);
  const heap = new Heap(), id = (i, j, k) => (j * M + i) * WAYS + k, left = (i, j) => Math.hypot(B[0] - i, B[1] - j) * G;
  for (let k = 0; k < WAYS; k++) {                       // on from the last leg: turning at once costs
    let c = 0;
    if (heading != null) { let t = Math.abs(k - heading); t = Math.min(t, WAYS - t); c = t * t * 5; }
    best[id(...A, k)] = c; heap.push(c, id(...A, k));
  }
  while (heap.a.length) {
    const [p, v] = heap.pop(), k = v % WAYS, c = (v - k) / WAYS, i = c % M, j = (c - i) / M;
    if (i === B[0] && j === B[1]) {
      const line = [];
      for (let w = v; w >= 0; w = from[w]) { const cc = Math.floor(w / WAYS); line.push([(cc % M) * G - HALF, Math.floor(cc / M) * G - HALF]); }
      return { line: line.reverse(), heading: k };
    }
    const so = best[v];
    if (p > so + left(i, j) + 1) continue;
    for (let t = -3; t <= 3; t++) {
      const nk = (k + t + WAYS) % WAYS, [di, dj] = STEP[nk], ni = i + di, nj = j + dj;
      if (ni < 2 || nj < 2 || ni >= M - 2 || nj >= M - 2) continue;
      const x = ni * G - HALF, z = nj * G - HALF, L = Math.hypot(di, dj) * G, h = at(x, z), grade = Math.abs(h - at(i * G - HALF, j * G - HALF)) / L, hold = s.g * 0.84, off = segD(x, z, a, b);
      if (h < 1.6 || lakeD(x, z) < 1.1 && !(ni === B[0] && nj === B[1]) || off > s.c * 1.6) continue;
      const wet = streamD(x, z)[0];
      let cost = L * (1 + 90 * Math.max(0, grade - hold) + (grade > hold * 1.25 ? 8 : 0)) + t * t * 3.2 + (off > s.c ? L * 2 : 0) + (wet < 3 ? L * 5 : wet < 9 ? L * 1.2 : 0);
      if (near[nj * M + ni] && Math.min(Math.hypot(ni - A[0], nj - A[1]), Math.hypot(ni - B[0], nj - B[1])) * G > 35) cost += near[nj * M + ni] * L * 6;   // not beside another trail
      const v2 = id(ni, nj, nk);
      if (so + cost < best[v2]) { best[v2] = so + cost; from[v2] = v; heap.push(so + cost + left(ni, nj), v2); }
    }
  }
  return null;
}
// ---------- a route rounded into a trail ----------
function radius(l, i, k) {
  const a = l[i - k], b = l[i], c = l[i + k];
  if (!a || !c) return 1e9;
  const S = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  return S < 1e-6 ? 1e9 : Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]) * Math.hypot(c[0] - a[0], c[1] - a[1]) / (2 * S);
}
function resample(l, s) {                                // a point every s metres, both ends kept
  const o = [l[0]], e = l.at(-1);
  let acc = 0;
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = s - acc; while (t <= d + 1e-9) { o.push([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d]); t += s; } acc = d - (t - s); }
  if (Math.hypot(o.at(-1)[0] - e[0], o.at(-1)[1] - e[1]) > s * 0.4) o.push(e); else o[o.length - 1] = e;
  return o;
}
function smooth(l, s, R) {
  l = resample(l, s);
  for (let it = 0; it < 14; it++) l = l.map((p, i) => i && i < l.length - 1 ? [(l[i - 1][0] + 2 * p[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * p[1] + l[i + 1][1]) / 4] : p);
  for (let it = 0; it < 240; it++) {                     // corners tighter than R are eased out
    const m = l.map(p => [...p]);
    let tight = 0;
    for (let i = 2; i < l.length - 2; i++) if (radius(l, i, 2) < R) { tight++; for (const o of [-1, 0, 1]) for (const c of [0, 1]) m[i + o][c] += 0.25 * ((l[i + o - 1][c] + l[i + o + 1][c]) / 2 - l[i + o][c]); }
    l = m;
    if (!tight) break;
    if (it % 20 === 19) l = resample(l, s);
  }
  return l;
}
function sway(l, A, W) {                                 // easy bends in the long straights, A metres either way every W
  const n = l.length, s = cum(l);
  return l.map((p, i) => {
    if (i < 4 || i > n - 5) return p;
    let m = 1e9;
    for (let k = Math.max(3, i - 7); k <= Math.min(n - 4, i + 7); k++) m = Math.min(m, radius(l, k, 3));
    const a = l[i - 1], b = l[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = A * ease((m - 25) / 40) * ease(Math.min(s[i], s[n - 1] - s[i]) / 30) * Math.sin(s[i] / W * 2 * Math.PI);
    return [p[0] - (b[1] - a[1]) / L * o, p[1] + (b[0] - a[0]) / L * o];
  });
}
function mark(l) {
  for (const [x, z] of l) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = (Math.round((z + HALF) / G) + b) * M + Math.round((x + HALF) / G) + a; near[k] = Math.max(near[k], 1.2 - Math.hypot(a, b) * 0.42); }
}
const PATHS = [];
for (const s of TRAILS) {
  const v = [];
  let onto = null;
  for (let p of s.v) {
    if (typeof p === 'string') { onto = p; continue; }
    if (onto) { let best = Infinity, c = p; for (const o of PATHS) if (o.n === onto) for (const u of o.line) { const d = Math.hypot(u[0] - p[0], u[1] - p[1]); if (d < best) { best = d; c = u; } } p = [...c]; onto = null; }
    v.push(p);
  }
  let line = [], heading = null;
  for (let i = 1; i < v.length; i++) {
    const r = route(v[i - 1], v[i], s, heading);
    if (!r) throw new Error(`${s.n}: no way from ${v[i - 1].map(Math.round)} to ${v[i].map(Math.round)}`);
    heading = r.heading; r.line[0] = v[i - 1]; r.line[r.line.length - 1] = v[i];
    line.push(...(line.length ? r.line.slice(1) : r.line));
  }
  line = smooth(line, 3, TURN[s.k]);
  if (s.climb || s.sway) line = smooth(sway(line, ...(s.roll ? [7.5, 62] : [4.2, 68])), 3, TURN[s.k]);
  if (s.run) {                                           // and a straight, with room for a jump or rollers to be dug
    const [from, n] = s.run, a = Math.round(from * line.length), b = a + n;
    for (let k = a + 1; k < b; k++) line[k] = [mix(line[a][0], line[b][0], (k - a) / n), mix(line[a][1], line[b][1], (k - a) / n)];
    line = [...smooth(line.slice(0, a + 1), 3, TURN[s.k]), ...line.slice(a + 1, b), ...smooth(line.slice(b), 3, TURN[s.k])];
  }
  const spans = [];                                      // dead straight where it crosses a stream, for the bridge
  for (let i = 0; i < line.length; i++) if (streamD(...line[i])[0] < 3) {
    let b = i;
    while (b < line.length - 1 && streamD(...line[b + 1])[0] < 3) b++;
    const a = Math.max(1, i - 2);
    b = Math.min(line.length - 2, b + 2); spans.push([line[a], line[b]]);
    for (let k = a + 1; k < b; k++) { const t = (k - a) / (b - a); line[k] = [mix(line[a][0], line[b][0], t), mix(line[a][1], line[b][1], t)]; }
    i = b + 3;
  }
  PATHS.push({ ...s, line, spans }); mark(line);
}
// Each trail's own profile: the land under it, eased and held to its grade; then the ground is fitted to all of them at once, over and over.
for (let pass = 0; pass < 14; pass++) {
  const cons = levelCells(), sum = new Map();
  for (const p of PATHS) {
    const s = cum(p.line), n = s.length;
    let y = p.line.map(q => at(...q));
    if (!pass || !p.roll) for (let it = 0; it < (p.roll ? 60 : 12); it++) y = y.map((v, i) => i && i < n - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v);
    y = y.map((v, i) => { const [sd, st, t] = streamD(...p.line[i]); return sd < 9 ? Math.max(v, st.at(t) + 1.9) : v; });   // a bridge's deck stands well over the water
    if (!pass && p.roll) y = y.map((v, i) => v + 0.42 * ease((Math.min(s[i], s[n - 1] - s[i]) - 15) / 20) * Math.sin(2 * Math.PI * (s[i] / 29 + 0.35 * Math.sin(s[i] / 61))));
    for (let it = 0; it < 400; it++) {
      let bad = 0;
      for (let i = 1; i < n; i++) { const d = y[i] - y[i - 1], e = Math.abs(d) - p.g * 1.05 * (s[i] - s[i - 1]); if (e > 0.005) { bad++; const m = Math.sign(d) * e / 2; if (i > 1) y[i - 1] += m; if (i < n - 1) y[i] -= m; } }
      if (!bad) break;
    }
    p.line.forEach(([x, z], i) => { const k = Math.round((z + HALF) / CELL) * N + Math.round((x + HALF) / CELL), o = sum.get(k) || [0, 0]; o[0] += y[i]; o[1]++; sum.set(k, o); });
  }
  for (const [k, o] of sum) if (!cons.has(k)) cons.set(k, o[0] / o[1]);
  fit(cons);
}
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {   // the streams' beds
  const [sd, s, t] = streamD(X(i), X(j)), k = j * N + i;
  if (sd < 1.5 && lakeD(X(i), X(j)) > 1 && H[k] > -0.3) H[k] = Math.min(H[k], s.at(t) - 1.1 + Math.max(0, sd) * 0.5);
}

// ---------- the ground as the game reads it: 2 m squares, a quay wall straight up out of the harbour ----------
const KNOLL = [240, -40];                                 // the hill's very top, off the trails: its summit cairn (world.js SUMMITS looks on a 20 m grid)
const CELLS = 2, COLS = 2 * HALF / CELLS + 1, h = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELLS - HALF, z = j * CELLS - HALF;
  let y = (at(x, z) * 2 + at(x - 1.5, z) + at(x + 1.5, z) + at(x, z - 1.5) + at(x, z + 1.5)) / 6;
  const { x0, x1, z0, z1 } = BASIN;
  if (x > x0 + 14 && x <= x1 && z >= z0 && z <= z1) y = Math.min(y, -2.6);                                    // deep right up to the wall
  else if (x > x0 + 14 && x <= x1 + 12 && z >= z0 - 12 && z <= z1 - 6 && (x > x1 || z < z0)) y = WALL;        // and level behind it
  h[j * COLS + i] = y + 0.8 * ease(1 - Math.hypot(x - KNOLL[0], z - KNOLL[1]) / 13);
}
const lo = h.reduce((a, b) => Math.min(a, b), 0), dm = new Int16Array(COLS * COLS);
h.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const Y = (x, z) => h[Math.round((z + HALF) / CELLS) * COLS + Math.round((x + HALF) / CELLS)];

// The shore, walked round as a contour (so the harbour is in it); the sea is everything outside.
const SEA = (() => {
  const seg = new Map(), key = p => p[0].toFixed(3) + ',' + p[1].toFixed(3), val = (i, j) => h[Math.min(j, COLS - 1) * COLS + Math.min(i, COLS - 1)];
  for (let j = 0; j < COLS - 1; j++) for (let i = 0; i < COLS - 1; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(q => val(...q)), pt = [];
    for (let k = 0; k < 4; k++) {
      const a = v[k], b = v[(k + 1) % 4], t = a / (a - b), A = c[k], B = c[(k + 1) % 4];
      if (a > 0 !== b > 0) pt.push([(A[0] + (B[0] - A[0]) * t) * CELLS - HALF, (A[1] + (B[1] - A[1]) * t) * CELLS - HALF, a > 0]);
    }
    for (let k = 0; k + 1 < pt.length; k += 2) { const [a, b] = pt[k][2] ? [pt[k], pt[k + 1]] : [pt[k + 1], pt[k]]; seg.set(key(a), [a, b]); }
  }
  let best = [];
  const used = new Set();
  for (const s of seg.keys()) {
    const o = [];
    for (let k = s; seg.has(k) && !used.has(k);) { used.add(k); const [a, b] = seg.get(k); o.push([a[0], a[1]]); k = key(b); }
    if (o.length > best.length) best = o;
  }
  const area = best.reduce((s, a, i) => { const b = best[(i + 1) % best.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  // Thinned where it runs straight: a point stays if leaving it out would move the line by 0.3 m.
  const thin = p => { const o = [p[0]]; for (let i = 1, from = 0; i < p.length; i++) { let far = 0; for (let k = from + 1; k < i; k++) far = Math.max(far, segD(...p[k], p[from], p[i])); if (far > 0.3 || i - from > 8) { o.push(p[i - 1]); from = i - 1; } } return o; };
  return thin(area < 0 ? best.reverse() : best);
})();
const west = SEA.reduce((b, p, i) => p[0] < SEA[b][0] ? i : b, 0), cutIn = [-HALF - 2, SEA[west][1]];
const OUTSIDE = [[-HALF - 2, -HALF - 2], [HALF + 2, -HALF - 2], [HALF + 2, HALF + 2], [-HALF - 2, HALF + 2], cutIn, ...[...SEA.slice(west), ...SEA.slice(0, west + 1)].reverse(), cutIn];

// ---------- what lies open: the beach round the shore, the town, the green, the hilltop with its view ----------
const blob = (x, z, a, b = a, k = 0) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 2 * Math.PI, q = 1 + 0.13 * Math.sin(3 * t + k) + 0.08 * Math.sin(5 * t + 2 * k); return [x + Math.cos(t) * a * q, z + Math.sin(t) * b * q]; });
const strand = (() => {                                  // 13 m of sand inside the shore, but none along the quay
  const n = SEA.length, town = ([x, z]) => x > -196 && x < -90 && z > 150 && z < 312, inner = SEA.map((p, i) => {
    if (town(p)) return p;
    const a = SEA[(i + n - 2) % n], b = SEA[(i + 2) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / L * 13, p[1] + (b[0] - a[0]) / L * 13];
  });
  return [...SEA, SEA[0], inner[0], ...inner.slice(1).reverse(), inner[0]];
})();
const OPEN = [
  { t: 'beach', n: 'Ringham Strand', p: strand },
  { t: 'meadow', n: 'the harbour', p: blob(-150, 160, 122, 62, 1) }, { t: 'meadow', n: 'the quay', p: blob(-72, 236, 46, 70, 3) }, { t: 'meadow', n: 'the station', p: blob(-250, 225, 52, 70, 2) },
  { t: 'meadow', n: 'The Green', p: blob(-160, 68, 84, 56, 4) }, { t: 'meadow', n: 'the pond bank', p: blob(-32, 14, 26, 40, 2) }, { t: 'meadow', n: 'Lookout Hill', p: blob(222, -60, 66, 54, 3) },
  { t: 'meadow', n: 'South Beach', p: blob(172, 240, 62, 36, 5) }, { t: 'slickrock', n: 'Ledge Point', p: blob(338, -188, 66, 56, 2) }, { t: 'meadow', n: 'the Commons', p: blob(-270, -20, 40, 62, 1) }, { t: 'meadow', n: 'Heron Pasture', p: blob(130, -205, 62, 32, 2) }, { t: 'meadow', n: 'Pond Pasture', p: blob(-95, -30, 44, 30, 4) },
  // Harbour Square: a stone forecourt along the shops, the promenade by the water and up the quay's edge, and a walk between them.
  ...[[-189, 137.5, -141, 146], [-152, 146, -141, 156], [-157, 178.5, -96, 189], [-152, 165, -141, 178.5], [-103, 189, -96, 281]].map(([a, b, c, d]) => ({ t: 'plaza', n: 'Harbour Square', p: [[a, b], [c, b], [c, d], [a, d]] })),
  { t: 'sparse', n: 'the lift field', p: blob(120, 4, 40, 34, 1) },
];

// ---------- the town ----------
// The first four are the ones the game knows (the co-op, the café, the bike shop, your garage), the fifth the harbour master's; then houses down the
// quay and the lanes, wherever one has room. The corner store, post office, bar and framebuilder are found by world.js, near where `places` says.
const PAINT = [0x4f7fa8, 0xe8c86a, 0xb5533c, 0xe8dcc0, 0x7a9a7e, 0xd9c9a0, 0xc97b5a, 0x9c6b8a, 0x5f8f8a, 0xe0a070];
const TILES = [0x7a3b2c, 0x46586a, 0x6e4a3a, 0x3f6059, 0x8a5a3c];
const house = (x, z, w, d, high, c, porch) => ({ x, z, w, d, h: high, color: PAINT[c], roof: 'gable', tiles: TILES[c * 3 % 5], front: { house: true }, ...(porch ? { porch: true } : {}) });
const shop = (b, sign, awning) => ({ ...b, front: { ...(sign && { sign }), ...(awning && { awning }) } });
const plain = ({ front, ...b }) => b;                     // your garage: its yard is drawn along its front (main.js)
const BUILDINGS = [shop(house(-180, 130, 14, 10, 5.4, 0), `${NAME} Bike Co-op`, 0x2f7fb8), shop(house(-164.5, 130, 11, 10, 5, 1), 'Harbour Café', 0xd9604c), shop(house(-196, 150, 10, 14, 5.6, 2), 'Harbour Street Cycles', 0x3a6f5a),
  plain(house(-150, 130, 11, 10, 4.6, 3)), house(-234, 211, 9, 8, 4.6, 4)];
const STORE = [-137, 128], POST = [-109, 128], BAR = [-66, 226], FRAMES = [-228, 154], GOLF = [-206, 198];
{
  const KEPT = [[...STORE, 8], [...POST, 8], [...BAR, 20], [-93, 270, 8]];
  const uneven = b => {                                  // its ground and a metre and a half round it, within 12 cm of level and clear of the shore
    const ys = [];
    for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) ys.push(Y(b.x + u * (b.w / 2 + 1.5), b.z + v * (b.d / 2 + 1.5)));
    return Math.min(...ys) < 1.6 || Math.max(...ys) - Math.min(...ys) > 0.12;
  };
  const shut = b => PATHS.some(p => p.line.some(q => Math.abs(q[0] - b.x) < b.w / 2 + p.w + 1.9 && Math.abs(q[1] - b.z) < b.d / 2 + p.w + 1.9))
    || BUILDINGS.some(o => Math.abs(o.x - b.x) < (o.w + b.w) / 2 + 1.6 && Math.abs(o.z - b.z) < (o.d + b.d) / 2 + 1.6) || KEPT.some(([x, z, r]) => Math.hypot(b.x - x, b.z - z) < r + 5)
    || uneven(b) || Math.abs(b.x + 146) < 44 && b.z > 136 && b.z < 190;
  // Down the quay, round the end of the square, either side of Cat Alley, and out along the start of Shore Road.
  const HOMES = [[-79, 268], [-78, 255, 10], [-78, 196], [-68, 125, 8], [-69, 113], [-70, 100, 8], [-72, 88], [-42, 158, 10], [-41, 145], [-28, 160]];
  HOMES.forEach(([x, z, w = 9], i) => { const b = house(x, z, w, 9, +(4.4 + (i * 7 % 5) * 0.45).toFixed(2), (i + 5) % 10, i % 3 > 0); if (shut(b)) console.log(`no room for a house at ${x}, ${z}`); else BUILDINGS.push(b); });
}

// ---------- things to ride: berms on the hill's two ways down, tables on one, rollers on the other, and the Green's pump track and practice line ----------
const named = n => PATHS.find(p => p.n === n), JUMPS = [], BERMS = [];
for (const p of PATHS) if (p.park) {
  const { berms } = bikePark(p.line, 'berms', { hAt: at, wetAt: () => false, rand: () => 0 });
  BERMS.push(...berms);
}
const yawOf = (a, b) => +Math.atan2(b[0] - a[0], b[1] - a[1]).toFixed(3);
function feature(p, gap, len, high, kind) {              // one every `gap` metres where the trail is straight and heads down
  const l = p.line, s = cum(l);
  let last = -gap * 0.4;
  for (let i = 6; i < l.length - 6; i++) {
    let m = 1e9;
    for (let k = i - 5; k <= i + 5; k++) m = Math.min(m, radius(l, k, 3));
    if (m > 32 && s[i] - last > gap && at(...l[i - 4]) > at(...l[i + 4]) + 0.3) { last = s[i]; JUMPS.push([r1(l[i][0]), r1(l[i][1]), yawOf(l[i - 4], l[i + 4]), len, high, kind]); }
  }
}
feature(named('First Air'), 24, 12, 0.9, 'table'); feature(named('Easy Does It'), 46, 7, 0.35, 'roll');
const RING = Array.from({ length: 46 }, (_, i) => {           // the pump track: two straights and two round ends
  const S = 26, R = 12, u = i / 45 * (2 * S + 2 * Math.PI * R), end = Math.PI * R;
  const [x, z] = u < S ? [u - S / 2, -R] : u < S + end ? [S / 2 + Math.sin((u - S) / R) * R, -Math.cos((u - S) / R) * R] : u < 2 * S + end ? [S / 2 - (u - S - end), R] : [-S / 2 - Math.sin((u - 2 * S - end) / R) * R, Math.cos((u - 2 * S - end) / R) * R];
  return [-190 + x, 70 + z];
}), LINE = [[-146, 86], [-146, 40]];
{
  for (let i = 1; i < 45; i += 3) JUMPS.push([r1(RING[i][0]), r1(RING[i][1]), yawOf(RING[i - 1], RING[i + 1]), 5, 0.45, 'pump']);   // 15, evenly, all the way round
  for (const z of [78, 71, 64]) JUMPS.push([LINE[0][0], z, Math.PI, 5, 0.3, 'roll']);
  JUMPS.push([LINE[0][0], 50, Math.PI, 11, 0.7, 'table']);
}

// A first rock garden on the way round to Heron Pond: low ones, rolled over or steered between.
const GARDEN = (() => {
  const l = named('Signpost Trail').line, i0 = l.findIndex(q => q[1] < -70);
  return Array.from({ length: 10 }, (_, k) => { const q = l[i0 + k], p = l[i0 + k - 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), o = [-0.7, 0.5, -0.1, 0.8][k % 4]; return [+(q[0] - (q[1] - p[1]) / L * o).toFixed(2), +(q[1] + (q[0] - p[0]) / L * o).toFixed(2), 0.3, +(0.12 + (k * 3 % 4) * 0.03).toFixed(2)]; });
})();

// ---------- water: the ponds, the streams in level pieces between their falls, the sea; and a bridge wherever a trail crosses a stream ----------
const BRIDGES = [];
for (const p of PATHS) for (const [a, b] of p.spans) BRIDGES.push({ n: p.n + ' Bridge', a: a.map(r1), b: b.map(r1), w: p.k === 'dirt' ? 3 : 5, style: p.k === 'dirt' ? 'boardwalk' : 'stone' });
const POOLS = [];
for (const st of STREAMS) {
  const l = st.line, s = cum(l), L = s.at(-1), cuts = [0, ...st.falls.map(q => q[0]), 1];
  const point = u => { let i = 1; while (i < l.length - 1 && s[i] < u) i++; const t = (u - s[i - 1]) / (s[i] - s[i - 1] || 1); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t]; };
  for (let c = 0; c < cuts.length - 1; c++) {
    const from = cuts[c] * L + (c ? 1.2 : 0), to = cuts[c + 1] * L - (c < cuts.length - 2 ? 1.2 : 0), A = [], B = [], y = st.at((cuts[c] + cuts[c + 1]) / 2);
    for (let u = from; ; u = Math.min(to, u + 4)) {
      const a = point(Math.max(0, u - 1)), b = point(Math.min(L, u + 1)), q = point(u), k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / k * st.w * 0.8, nz = (b[0] - a[0]) / k * st.w * 0.8;
      A.push([q[0] + nx, q[1] + nz]); B.push([q[0] - nx, q[1] - nz]);
      if (u >= to) break;
    }
    if (y >= 0.4) POOLS.push({ n: st.n, y: +(y - lo).toFixed(2), p: flat([...A, ...B.reverse()]) });
  }
}

// ---------- the footbridge over the pond's waist (crossings.js draws and mends it), and the things the story has you put right ----------
const FOOTBRIDGE = (() => {
  const [a, b] = [mid('bridgeW'), EAST], L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = u => [a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L];
  let u0 = 0, u1 = L;
  while (lakeD(...p(u0 + 5)) > 1.04) u0 += 0.5;
  while (lakeD(...p(u1 - 5)) > 1.04) u1 -= 0.5;
  return { name: 'The Footbridge', style: 'bow', a: p(u0).map(r1), b: p(u1).map(r1), w: 2.6, to: [a.map(r1), b.map(r1)], at: p, from: u0, to1: u1 };
})();
// The drawbridge over the harbour's mouth, from the end of the quay round to the station: new ground for nobody, laid by world.js once everything is
// placed. A story has it stuck half up (drawbridges.js; the order is firstday.js's): crank is where you stand to turn it, dry where its skipper waits.
const DRAWBRIDGE = (() => {
  const a = [-99, 286], b = [-189, 286], at = 40, span = 13, station = named('Harbour Street').line.reduce((m, q) => Math.hypot(q[0] + 258, q[1] - 225) < Math.hypot(m[0] + 258, m[1] - 225) ? q : m);
  return { bridge: 'Harbour Drawbridge', kind: 'dutch', span, at, a, b, w: 3.4, k: 'gravel', half: 1.6, to: [[-93, 276, 5], [...station.map(r1), 26]], id: 'bascule', story: 'open', up: 0.5, home: -1, boat: 'ketch', crew: 'the Half Tide',
    crank: { x: r1(a[0] - (at - span / 2 - 5.1)), z: r1(a[1] - 1), yaw: +Math.PI.toFixed(3) }, dry: [-98.5, 277, -1.571] };
})();
// Each: where it stands, which way it faces (0 is +z), and `at`, a dry spot to stand and work on it. No drawing here (repairMesh.js).
const REPAIRS = (() => {
  const beside = (n, x, z, off) => {                     // off metres outside the tread of the trail called n, on the side nearer (x, z), facing the trail
    let best = Infinity, P, i = 0;
    for (const p of PATHS) if (p.n === n) p.line.forEach((q, k) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best && k && k < p.line.length - 1) { best = d; P = p; i = k; } });
    const q = P.line[i], a = P.line[i - 1], b = P.line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, s = Math.sign((x - q[0]) * nx + (z - q[1]) * nz) || 1, r = P.w + off;
    return { x: r1(q[0] + nx * s * r), z: r1(q[1] + nz * s * r), yaw: +Math.atan2(-nx * s, -nz * s).toFixed(3), at: q.map(r1) };
  };
  const lane = named('Lamp Lane').line, s = cum(lane), lamps = [];
  for (let k = 0; k < 8; k++) { const i = s.findIndex(v => v > 12 + k * 20), q = lane[i], a = lane[i - 1], b = lane[i + 1], side = k % 2 ? 1 : -1; lamps.push(beside('Lamp Lane', q[0] - (b[1] - a[1]) * side * 3, q[1] + (b[0] - a[0]) * side * 3, 1.5)); }
  const f = FOOTBRIDGE, L = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), nx = -(f.b[1] - f.a[1]) / L, nz = (f.b[0] - f.a[0]) / L;
  const planks = [[2.5, 4], [4, -4.5], [3, 7]].map(([u, v], k) => { const q = f.at(f.from + 5 + u); const x = r1(q[0] + nx * v), z = r1(q[1] + nz * v); return { x, z, yaw: k, at: [x, z] }; });
  return {
    shed: { x: -150, z: 135, yaw: 0, at: [-150, 138] }, stand: { x: -145.5, z: 137.6, yaw: Math.PI, at: [-145.5, 139.4] }, lamps, planks,
    signs: [['Signpost Trail', -150, 20], ['Pond Loop', -104, -112], ['Shore Road', -146, -178]].map(([name, x, z]) => ({ name, ...beside('Signpost Trail', x, z, 1.1) })),
    phone: { x: 188, z: 252, yaw: -Math.PI / 2, at: [185.5, 252] }, signal: { x: -258, z: 208, yaw: Math.PI / 2, at: [-256, 208] },
  };
})();

const places = {
  town: [-146, 156], townFlat: 24, snug: 0.5, mud: 0.012, buildings: BUILDINGS,
  coop: { name: `${NAME} Bike Co-op`, x: -180, z: 139, door: [-180, 135], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  sheds: [['Lookout Hut', 238, -72, false, ['bars', 'grips', 'saddle'], true, false], ['Pond Shack', -44, -14, false, ['tyres', 'pedals', 'cargo']], ['Beach Shack', 150, 250, false, ['saddle', 'pedals', 'tyres']],
    ['Ledge Point Kiosk', 352, -196, true, ['hubs', 'brakes', 'drivetrain'], true, true],
    [HARDWARE, -212, 146, false, ['brakes', 'drivetrain', 'cargo'], false, false, { face: [0, 1], w: 11, d: 9, h: 4.6, color: PAINT[8], roof: 'gable', tiles: TILES[1], front: { sign: HARDWARE, awning: 0xc99a3a } }]],
  store: 'Snack Depot', post: 'Parcel Depot', bar: 'The Last Depot',
  storeNear: STORE, postNear: POST, barNear: BAR, framesNear: FRAMES, golfNear: GOLF, innNear: [-58, 155],
  station: { name: `${NAME} Depot`, x: -272, z: 226, facing: -Math.PI / 2 },
  spawn: { x: -93, z: 262, heading: Math.PI },           // off the boat at the end of the quay, looking up it to the square
  quays: [[BASIN.x0 + 16, BASIN.z0 - 1, BASIN.x1 + 1, BASIN.z0 - 1], [BASIN.x1 + 1, BASIN.z0 - 1, BASIN.x1 + 1, BASIN.z1 - 8]], quayY: WALL,
  harbour: {
    boats: [[-107.5, 262, 0, 0x2f5d8a, 8], [-107, 246, 0, 0xb5533c, 7, 1], [-107.8, 214, Math.PI, 0x3f7a5a, 9], [-107, 200, 0, 0xe8c86a, 6, 1], [-126, 193, Math.PI / 2, 0x8c3b2e, 7.5], [-146, 193, -Math.PI / 2, 0xf2efe6, 6.5, 1]],
    tables: [[-168, 140.5, 0xd9604c], [-164, 142, 0xf2efe6], [-160.5, 140, 0xd9604c]],
    benches: [[-150, 184, 0], [-137, 184, 0], [-124, 184, 0], [-111, 184, 0], [-99.5, 238, -Math.PI / 2], [-99.5, 208, -Math.PI / 2], [-264, 214.6, 0], [-264, 237.4, Math.PI]],
    tubs: [[-153, 157.2], [-140, 157.2], [-153, 166], [-140, 166], [-157, 139], [-187, 145], [-172, 145], [-143.5, 184], [-130.5, 184], [-117.5, 184], [-259.9, 220.4], [-259.9, 231.4], [-269.4, 214.8], [-269.4, 237.2]],
    // The station's forecourt, between the end of Harbour Street and the platform.
    stones: [[-270.6, 213.4, -259, 238.6]], luggage: [[-269.4, 218.2, Math.PI / 2]], racks: [[-262.6, 235, 0]], clocks: [[-261.4, 216.6]],
    pots: [[-100.4, 252], [-100.4, 222], [-104, 186.6]],
    bunting: [[-153.5, 147, -139.5, 155], [-153.5, 155, -139.5, 147], [-153.5, 168, -139.5, 177], [-153.5, 177, -139.5, 168]],
  },
  lamps: [[-260.4, 219.2, -260.4, 232.6]],                 // either side of the way in to the station (townMesh.js)
  bridges: BRIDGES, drawbridges: [DRAWBRIDGE], crossings: [(({ name, style, a, b, w, to }) => ({ name, style, a, b, w, to }))(FOOTBRIDGE)], repairs: REPAIRS,
  lifts: [{ name: 'Lookout Chair', from: mid('lift'), to: [214, -58], top: 'Lookout Hut' }],
  sprints: [['Signpost Trail', 7], ['The Long Way Home', 7], ['Easy Does It', 8], ['Lookout Road', 5], ['Ledge Line', 8]],
  hides: [[-180, 122, 'behind the co-op'], [-234, 204, 'behind the harbour master'], ...REPAIRS.signs.map(s => [r1(s.x + (s.x - s.at[0]) * 2), r1(s.z + (s.z - s.at[1]) * 2), 'by the signpost'])],
  sights: [['bench', 'Sunset Bench', -292, 196], ['picnic', 'Pond Table', -40, 34], ['cairn', 'Lookout Cairn', 243, -40], ['lighthouse', 'Ringham Light', -60, 300], ['anchor', 'the Ferry Anchor', -84, 280], ['bench', 'Heron Bench', -122, -206],
    ['picnic', 'Beach Table', 186, 262]].map(([k, n, x, z]) => ({ k, n, x, z, a: 0, say: '' })),
};
// Shade trees about the square and down the quay: [x, z, size, 1 for a broadleaf].
const SHADE = [[-184, 150], [-172, 150.5], [-160, 150], [-135, 148], [-158, 168], [-135, 168], [-124, 167.5], [-113, 168.5], [-135, 175.5], [-122, 175], [-109, 175.5], [-87, 212], [-86.5, 241], [-128, 138]].map(([x, z], i) => [x, z, +(1 + (i * 3 % 5) * 0.09).toFixed(2), 1]);
const out = {
  name: NAME, size: 2 * HALF, cell: CELLS, base: +lo.toFixed(2), steeper: 1, height: Buffer.from(dm.buffer).toString('base64'),
  paths: [...PATHS.map(p => ({ k: p.k, w: p.w, n: p.n, p: flat(p.line), ...(p.park && { c: 1 }) })), { k: 'dirt', w: 1.5, n: 'Pump Track', p: flat(RING), c: 1 }, { k: 'dirt', w: 1.4, n: 'Practice Line', p: flat(LINE), c: 1 }],
  water: [...LAKES.map(l => ({ n: l.n, y: +(l.y - lo).toFixed(2), p: flat(lakeLine(l)) })), ...POOLS, { n: 'the Sound', y: +(-lo).toFixed(2), p: flat(OUTSIDE), deep: true }],
  open: OPEN.map(o => ({ ...o, p: flat(o.p) })), jumps: JUMPS, berms: BERMS, rocks: GARDEN, trees: SHADE, places, credit: `${NAME}: made up.`,
};
const text = `// Generated by tools/build_tutorial.mjs: ${NAME}, a made-up map. Do not edit by hand.\nexport default ` + JSON.stringify(out) + ';\n';
writeFileSync(new URL('../src/tutorial.js', import.meta.url), text);
console.log(`${NAME}: ${(text.length / 1024).toFixed(0)} kB, ${(PATHS.reduce((s, p) => s + cum(p.line).at(-1), 0) / 1000).toFixed(1)} km of trail, ${BUILDINGS.length} buildings, ${JUMPS.length} jumps and rollers, ${BERMS.length} berms, bridges ${BRIDGES.map(b => `${b.n} ${Math.hypot(b.a[0] - b.b[0], b.a[1] - b.b[1]).toFixed(0)} m`).join(', ')}, footbridge ${Math.hypot(FOOTBRIDGE.a[0] - FOOTBRIDGE.b[0], FOOTBRIDGE.a[1] - FOOTBRIDGE.b[1]).toFixed(1)} m`);
if (process.argv[2] === 'stat') for (const p of PATHS) {
  const s = cum(p.line), y = p.line.map(q => at(...q));
  let most = 0, steep = 0;
  for (let i = 4; i < y.length; i++) if (streamD(...p.line[i])[0] > 9 && streamD(...p.line[i - 4])[0] > 9) { const g = Math.abs(y[i] - y[i - 4]) / (s[i] - s[i - 4]); most = Math.max(most, g); steep += g > 0.06 ? 1 : 0; }
  console.log(`${p.n.padEnd(20)}${Math.round(s.at(-1))} m, ${(most * 100).toFixed(0)}% at most, ${Math.round(100 * steep / y.length)}% of it over 6%`);
}
