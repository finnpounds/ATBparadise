// Builds src/earthturn.js, Earth Turn: the kendama island (Finn, 2026-12-28: "for kendama mode make an awesome world for kendama chilling"). Run: node tools/build_earthturn.mjs
// (`stat` also prints each way).
//
// The island is the stick. In your hand the stick picks what catches: centred the big cup, forward the base cup (a lighthouse), left the small cup, back the spike (an airplane), right
// a bird. With north for forward, that is where everything is: Big Cup, the town, in a round bowl in the middle; Base Cup north, a lake in a crater with the lighthouse over it; Small Cup west,
// a round cove where the sun goes down; The Spike south, with the wings on top of it; The Bird east, a headland over the sea with the horses behind it. The String goes round through all of them.
// So it is small: a minute or two on the bike from anywhere to anywhere. The way of build_highflange.mjs. Everything is in metres, x east and z south. docs/earth-turn.md.
import { writeFileSync } from 'fs';
import { bikePark, dice } from './bikepark.mjs';
import { OWN_SIZES } from '../src/ownSizes.js';
const NAME = 'Earth Turn';
const HALF = 460, CELL = 4, N = (2 * HALF) / CELL + 1;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const D = 180 / Math.PI;
const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 1973, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };

// ---------- the land with nothing on it ----------
// The shore: [bearing from east towards south, how far out]. Small Cup is cut into the west; The Bird stands out to the east.
const SH = [[0, 408], [14, 402], [30, 372], [50, 368], [70, 392], [90, 408], [110, 392], [130, 368], [148, 372], [160, 388], [169, 372], [174, 322], [180, 306], [186, 322], [191, 372], [200, 390], [215, 374], [235, 372], [255, 398], [270, 412], [285, 396], [305, 372], [325, 370], [345, 396], [360, 408]];
const shoreR = a => { const v = ((a % 360) + 360) % 360; let i = 1; while (SH[i][0] < v) i++; return mix(SH[i - 1][1], SH[i][1], ss((v - SH[i - 1][0]) / (SH[i][0] - SH[i - 1][0]))) + 9 * noise(v / 9 + 3, 7) * Math.min(1, Math.min(v, 360 - v) / 20) * (v > 165 && v < 195 ? 0.1 : 1); };
const bump = (x, z, cx, cz, rx, rz, h) => h * Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));
const TOP = 84, FLOOR = 12;
const cliff = (x, z) => ss((x - 250) / 90) * (1 - ss((Math.abs(z + 6) - 70) / 60));       // The Bird's edge: the land goes on level to the sea and drops
function base(x, z) {
  const inland = shoreR(Math.atan2(z, x) * D) - Math.hypot(x, z), r = Math.hypot(x, z);
  if (inland < 0) return Math.max(-9, inland * 0.11 - 0.25);
  const n1 = noise(x / 80, z / 80), n2 = noise(x / 34 + 9, z / 34 + 5), rib = 1 + 0.08 * noise(x / 46 + 3, z / 60) + 0.04 * noise(x / 20, z / 20), out = ss((r - 70) / 90);
  let h = FLOOR + 7.5 * ss((r - 30) / 30) - 3.5 * ss((r - 66) / 80) + out * (2.1 * n1 + 0.9 * n2);        // Big Cup: a floor, its rim all round, and the land falling away outside
  h += (bump(x, z, 0, 262, 128, 112, 46) + bump(x, z, 0, 262, 58, 54, 24)) * rib;                          // The Spike
  h += 13 * Math.exp(-(((Math.hypot(x, (z + 262) * 1.12) - 74) / 24) ** 2));                                // Base Cup's rim
  h += bump(x, z, 330, -6, 120, 100, 15) + bump(x, z, -212, 206, 74, 66, 13) + bump(x, z, 214, 196, 80, 70, 9) + bump(x, z, -206, -206, 84, 80, 11) + bump(x, z, 206, -214, 90, 76, 6);
  return mix(0.35, h, ss((inland - 5) / mix(70, 13, cliff(x, z))));
}
const LAKES = [
  { n: 'Base Cup', x: 0, z: -262, rx: 50, rz: 43, k: 0.4, y: 16.5, bed: 10, deep: 2.6, near: 26 },
  { n: 'Slack Pond', x: 208, z: 118, rx: 27, rz: 21, k: 2.1, y: 11, bed: 8, deep: 2, near: 28 },
];
const blobR = (l, a) => 1 + 0.07 * Math.sin(3 * a + l.k) + 0.04 * Math.sin(5 * a + 2 * l.k);
const one = (l, x, z) => { const dx = x - l.x, dz = z - l.z; return Math.hypot(dx / l.rx, dz / l.rz) / blobR(l, Math.atan2(dz / l.rz, dx / l.rx)); };
const which = (x, z) => { let m = 1e9, w = null; for (const l of LAKES) { const d = one(l, x, z); if (d < m) [m, w] = [d, l]; } return [m, w]; };
const lakeD = (x, z) => which(x, z)[0];
const bedAt = (l, d) => l.y - 0.3 - l.deep * ss((1 - d) * Math.min(l.rx, l.rz) / l.bed);
const lakePoly = l => Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 2 * Math.PI, w = blobR(l, a); return [l.x + Math.cos(a) * l.rx * w, l.z + Math.sin(a) * l.rz * w]; });
const lk = (n, deg, off) => { const l = LAKES.find(l => l.n === n), a = deg / D, w = blobR(l, a), x = Math.cos(a) * l.rx * w, z = Math.sin(a) * l.rz * w, k = Math.hypot(x, z); return [l.x + x * (1 + off / k), l.z + z * (1 + off / k)]; };
const wetAt = (x, z) => lakeD(x, z) < 1.05;

// ---------- squares: every level place, [x, z, half width, half depth, height (null: as the land lies)] ----------
const SQ = {
  town: [0, 0, 27, 27, FLOOR], stn: [66, -58, 30, 12, 15.5], top: [2, 262, 23, 17, TOP], low: [-66, 128, 15, 13, null], cove: [-268, 4, 22, 18, 3.4], bird: [358, -8, 20, 20, null],
  stable: [234, -74, 22, 17, null], light: [2, -356, 19, 14, null], camp: [-214, -204, 17, 15, null], mill: [-216, 206, 15, 14, null], pond: [204, 158, 14, 11, null], shed: [-66, -62, 17, 14, 15.5], inn: [76, 66, 15, 14, null], heli: [120, -150, 11, 11, null], lake: [17, -207, 7, 7, null], bar: [98, -26, 15, 14, null],
};
const e = (k, u, v) => [SQ[k][0] + SQ[k][2] * u, SQ[k][1] + SQ[k][3] * v];
const LIFTS = [{ n: 'The Pull Up', kind: 'gondola', from: [-62, 124], to: [-13, 257], top: 'The Spike' }];

// ---------- the ways ----------
// n name, k kind, w half width, g steepest grade, v the points it goes through (a name: the next point is moved onto that trail); sway, easy bends in the straights; roll, rolling dips; park, a groomed way down.
const LOOP = 'The String';
const around = (deg, r) => [Math.cos(deg / D) * r, Math.sin(deg / D) * r];
const SPEC = [
  // the town's own round of road, and out of the bowl by its four gates, the way the stick points
  { n: 'The Rim', k: 'road', w: 2.6, g: 0.07, v: Array.from({ length: 25 }, (_, i) => around(i * 15 - 90, 40)) },
  { n: 'Forward', k: 'gravel', w: 2, g: 0.1, v: ['The Rim', around(-90, 40), [6, -72], [-4, -116], [10, -160], [0, -196]] },
  { n: 'Right', k: 'gravel', w: 2, g: 0.09, v: ['The Rim', around(0, 40), [76, 6], [128, -8], [186, 4], [240, -6], [300, 2], e('bird', -0.7, 0.2)] },
  { n: 'Back', k: 'gravel', w: 2, g: 0.13, v: ['The Rim', around(90, 40), [-8, 74], [-34, 106], e('low', 0.6, 0)] },
  { n: 'Left', k: 'gravel', w: 2, g: 0.09, v: ['The Rim', around(180, 40), [-78, 6], [-128, -8], [-184, 6], [-232, -2], e('cove', 0.6, 0)] },
  // all the way round
  { n: LOOP, k: 'gravel', w: 2, g: 0.09, v: ['Forward', [0, -196], [62, -188], [112, -164], [160, -132], [196, -92], [214, -44], 'Right', [212, 0], [232, 48], [250, 104], [226, 150], [182, 172], [140, 158], [96, 142], [40, 128], [-20, 132], 'Back', [-52, 128], [-112, 146], [-168, 158], [-206, 132], [-218, 74], 'Left', [-208, 2], [-222, -62], [-206, -124], [-172, -170], [-112, -186], [-56, -190], 'Forward', [0, -196]] },
  // the two streets out of town, past the depot and the co-op
  { n: 'Depot Street', k: 'gravel', w: 2, g: 0.09, v: ['The Rim', around(-45, 40), [50, -43], [76, -48], [112, -68], [142, -98], LOOP, [160, -132]] },
  { n: 'Bearing Street', k: 'gravel', w: 2, g: 0.09, v: ['The Rim', around(-135, 40), [-50, -46], [-72, -57], [-110, -74], [-154, -98], LOOP, [-206, -124]] },
  // the ways off The Spike: easy round the outside, quick down the front
  { n: 'Around the World', k: 'gravel', w: 1.9, g: 0.13, v: [e('top', 0.86, 0.6), [48, 270], [72, 290], [52, 318], [4, 320], [-34, 308], [-52, 330], [-10, 350], [50, 346], [100, 326], [124, 290], [112, 250], [140, 226], [174, 204], LOOP, [182, 172]] },
  { n: 'Down Spike', k: 'dirt', w: 1.9, g: 0.24, park: 'flow', v: [e('top', 0.2, -0.9), [26, 239], [66, 230], [72, 210], [40, 202], [-10, 208], [-46, 202], [-52, 184], [-20, 176], [40, 182], [68, 172], [56, 156], [20, 156], LOOP, [6, 130]] },
  { n: 'Airplane', k: 'dirt', w: 1.9, g: 0.25, park: 'jump', v: [e('top', -0.9, 0.2), [-40, 266], [-68, 284], [-98, 274], [-92, 246], [-62, 230], [-72, 208], [-104, 212], [-130, 228], [-148, 208], [-136, 184], LOOP, [-150, 154]] },
  // dirt, linking bends, between the four
  { n: 'Lunar', k: 'dirt', w: 1.7, g: 0.15, sway: 1, roll: 1, v: ['Forward', [0, -196], [-40, -212], [-78, -262], [-58, -318], e('light', -0.8, 0.2)] },
  { n: 'Lighthouse Flip', k: 'dirt', w: 1.7, g: 0.15, sway: 1, roll: 1, v: [e('light', 0.8, 0.2), [60, -318], [84, -262], [120, -230], [176, -240], [236, -214], [286, -166], [296, -108], e('bird', -0.2, -0.9)] },
  { n: 'Stilt', k: 'dirt', w: 1.7, g: 0.15, sway: 1, roll: 1, v: [e('bird', 0, 0.9), [344, 62], [310, 118], [296, 176], [256, 214], [206, 250], [160, 280], 'Around the World', [124, 290]] },
  { n: 'Slack Line', k: 'dirt', w: 1.7, g: 0.15, sway: 1, roll: 1, v: ['Around the World', [-52, 330], [-84, 344], [-130, 330], [-172, 288], [-236, 260], [-290, 214], [-318, 150], [-300, 84], e('cove', -0.1, 0.9)] },
  { n: 'Inward', k: 'dirt', w: 1.7, g: 0.15, sway: 1, roll: 1, v: [e('cove', 0, -0.9), [-300, -84], [-320, -146], [-292, -206], [-240, -248], [-190, -286], [-130, -316], [-80, -330], e('light', -0.9, -0.2)] },
  { n: 'Whirlwind', k: 'dirt', w: 1.7, g: 0.16, sway: 1, roll: 1, v: [LOOP, [-206, 132], [-240, 160], e('mill', -0.6, 0.6), [-196, 240], [-160, 230], 'Airplane', [-130, 228]] },
  { n: 'Camp Path', k: 'dirt', w: 1.6, g: 0.12, sway: 1, v: [LOOP, [-206, -124], [-236, -164], e('camp', -0.4, 0.2), [-196, -232], [-130, -232], 'Lunar', [-66, -240]] },
  { n: 'Pond Path', k: 'dirt', w: 1.5, g: 0.1, sway: 1, v: [LOOP, [250, 104], ...[-20, -75, -130, 175, 120].map(a => lk('Slack Pond', a, 9)), LOOP, [178, 172]] },
];
const TURNR = { road: 11, gravel: 11, dirt: 7.5, rock: 9 };

// ---------- ground, with the squares cut in ----------
const H = new Float32Array(N * N), X = i => i * CELL - HALF;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i), z = X(j), [d, l] = which(x, z);
  let h = base(x, z);
  if (h > 0) h = d < 1 ? bedAt(l, d) : mix(l.y + 0.5, h, ss((d - 1) * Math.min(l.rx, l.rz) / (l.near ?? 48)));
  H[j * N + i] = h;
}
const at = (F, x, z) => {
  const u = cl((x + HALF) / CELL, 0, N - 1.001),
    v = cl((z + HALF) / CELL, 0, N - 1.001),
    i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j;
  return (F[j * N + i] * (1 - a) + F[j * N + i + 1] * a) * (1 - b) + (F[(j + 1) * N + i] * (1 - a) + F[(j + 1) * N + i + 1] * a) * b;
};
for (const k in SQ)
  if (SQ[k][4] === null) {
    const [x, z, w, d] = SQ[k];
    let s = 0,
      n = 0;
    for (let a = -1; a <= 1; a += 0.5)
      for (let b = -1; b <= 1; b += 0.5) {
        s += at(H, x + a * w, z + b * d);
        n++;
      }
    SQ[k][4] = +(s / n).toFixed(1);
  }
function fit(cons) {
  // spread the change asked for at the held cells smoothly over the rest
  const d = new Float32Array(N * N),
    held = new Uint8Array(N * N);
  for (const [k, h] of cons) {
    d[k] = h - H[k];
    held[k] = 1;
  }
  for (const st of [16, 8, 4, 2, 1]) {
    for (let it = 0; it < (st > 1 ? 40 : 60); it++)
      for (let j = st; j < N - st; j += st)
        for (let i = st; i < N - st; i += st) {
          const k = j * N + i;
          if (held[k]) continue;
          d[k] += 1.6 * (0.25 * (d[k - st] + d[k + st] + d[k - st * N] + d[k + st * N]) * (1 - 0.0012 * st * st) - d[k]);
        }
    if (st > 1) {
      const h2 = st / 2;
      for (let j = 0; j < N; j += h2)
        for (let i = 0; i < N; i += h2) {
          if (j % st === 0 && i % st === 0) continue;
          const k = j * N + i;
          if (held[k]) continue;
          const i0 = i - (i % st),
            j0 = j - (j % st),
            i1 = Math.min(N - 1, i0 + st),
            j1 = Math.min(N - 1, j0 + st),
            a = (i % st) / st,
            b = (j % st) / st;
          d[k] = (d[j0 * N + i0] * (1 - a) + d[j0 * N + i1] * a) * (1 - b) + (d[j1 * N + i0] * (1 - a) + d[j1 * N + i1] * a) * b;
        }
    }
  }
  for (let k = 0; k < N * N; k++) H[k] += d[k];
}
const sqCells = () => {
  const m = new Map();
  for (const k in SQ) {
    const [x, z, w, d, h] = SQ[k];
    for (let u = -w; u <= w; u += CELL) for (let v = -d; v <= d; v += CELL) {
      const i = Math.round((x + u + HALF) / CELL), j = Math.round((z + v + HALF) / CELL);
      if (lakeD(X(i), X(j)) > 1.02) m.set(j * N + i, h);
    }
  }
  return m;
};
fit(sqCells());

const resample = (l, s) => {
  const o = [l[0]];
  let acc = 0;
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let t = s - acc;
    while (t <= d + 1e-9) {
      o.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]);
      t += s;
    }
    acc = d - (t - s);
  }
  const e = l.at(-1);
  if (Math.hypot(o.at(-1)[0] - e[0], o.at(-1)[1] - e[1]) > s * 0.4) o.push(e);
  else o[o.length - 1] = e;
  return o;
};
function smooth(l, s, R) {
  l = resample(l, s);
  for (let it = 0; it < 14; it++) l = l.map((p, i) => (i && i < l.length - 1 ? [0, 1].map(c => (l[i - 1][c] + 2 * p[c] + l[i + 1][c]) / 4) : p));
  for (let it = 0; it < 600; it++) {
    const n = l.length,
      ease = new Uint8Array(n);
    for (let i = 2; i < n - 2; i++) if (radius(l, i, 2) < R) for (let k = Math.max(1, i - 2); k <= Math.min(n - 2, i + 2); k++) ease[k] = 1;
    if (!ease.some(Boolean)) break;
    l = l.map((p, i) => (ease[i] ? [0, 1].map(c => (l[i - 1][c] + 2 * p[c] + l[i + 1][c]) / 4) : p));
    if (it % 10 === 9) l = resample(l, s);
  }
  return l;
}
function radius(l, i, k) {
  const a = l[i - k],
    b = l[i],
    c = l[i + k];
  if (!a || !c) return 1e9;
  const A = Math.hypot(b[0] - a[0], b[1] - a[1]),
    B = Math.hypot(c[0] - b[0], c[1] - b[1]),
    K = Math.hypot(c[0] - a[0], c[1] - a[1]),
    S = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  return S < 1e-6 ? 1e9 : (A * B * K) / (2 * S);
}
// between the hairpins a long straight gets easy bends of its own, one about every 32 m each way
// (twisty: in every other 90 m of a singletrack the bends come close and tight, and between them it runs straight enough to pedal)
function sway(l, A = 4.2, W = 68, twisty = false) {
  const n = l.length,
    s = cum(l);
  return l.map((p, i) => {
    if (i < 4 || i > n - 5) return p;
    let m = 1e9;
    for (let k = Math.max(3, i - 7); k <= Math.min(n - 4, i + 7); k++) m = Math.min(m, radius(l, k, 3));
    const w = ss((m - 25) / 40) * ss(Math.min(s[i], s[n - 1] - s[i]) / 30),
      a = l[i - 1],
      b = l[i + 1],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      in2 = twisty ? ss((Math.sin((s[i] / 180) * 2 * Math.PI) + 0.25) * 3) : 1,
      o = A * (twisty ? Math.max(w, 0.6 * ss(Math.min(s[i], s[n - 1] - s[i]) / 30)) : w) * in2 * Math.sin((s[i] / W) * 2 * Math.PI);
    return [p[0] - ((b[1] - a[1]) / L) * o, p[1] + ((b[0] - a[0]) / L) * o];
  });
}
function cum(l) {
  const o = [0];
  for (let i = 1; i < l.length; i++) o.push(o[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  return o;
}
// Through all its points in a smooth line (Catmull-Rom), a point every 3 m.
const curveThrough = v => {
  const o = [];
  for (let i = 0; i + 1 < v.length; i++) {
    const [a, b, c, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  return [...o, v.at(-1)];
};

// The names in a trail's list: the next point is moved onto that trail.
const PATHS = [];
const snapped = v => {
  let to = null;
  return v.reduce((o, p) => {
    if (typeof p === 'string') { to = p; return o; }
    if (to) {
      let b = 1e9, c = p;
      for (const P of PATHS) if (P.n === to) for (const u of P.line) { const d = Math.hypot(u[0] - p[0], u[1] - p[1]); if (d < b) [b, c] = [d, u]; }
      if (b > 25) console.log('far from', to, p, Math.round(b));
      p = [...c]; to = null;
    }
    o.push(p); return o;
  }, []);
};
for (const s of SPEC) {
  const v = snapped(s.v);
  let line = smooth(curveThrough(v), 3, TURNR[s.k]);
  if (s.sway) line = smooth(sway(line, ...(s.roll ? [9, 45, true] : [4.2, 68])), 3, TURNR[s.k]);
  line[0] = v[0]; line[line.length - 1] = v.at(-1);
  PATHS.push({ ...s, line });
}
// Where two trails cross, both get a point on the spot: the game joins trails that share one, and the riders find their way by it.
for (const [a, p] of PATHS.entries()) for (const q of PATHS.slice(a + 1)) for (let i = 1; i < p.line.length; i++) for (let j = 1; j < q.line.length; j++) {
  const [A, B, C2, E] = [p.line[i - 1], p.line[i], q.line[j - 1], q.line[j]];
  if (Math.abs(A[0] - C2[0]) > 9 || Math.abs(A[1] - C2[1]) > 9) continue;
  const rx = B[0] - A[0], rz = B[1] - A[1], sx = E[0] - C2[0], sz = E[1] - C2[1], den = rx * sz - rz * sx;
  if (Math.abs(den) < 1e-6) continue;
  const t = ((C2[0] - A[0]) * sz - (C2[1] - A[1]) * sx) / den, u = ((C2[0] - A[0]) * rz - (C2[1] - A[1]) * rx) / den;
  if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
  const at = [A[0] + rx * t, A[1] + rz * t], close = (l, k) => Math.hypot(l[k][0] - at[0], l[k][1] - at[1]) < Math.hypot(l[k - 1][0] - at[0], l[k - 1][1] - at[1]) ? k : k - 1;
  p.line[close(p.line, i)] = [...at]; q.line[close(q.line, j)] = [...at];
  if (process.argv.includes('stat')) console.log('cross', p.n, '/', q.n, at.map(Math.round) + '');
  break;
}
// ---------- each trail's own profile, held to its grade; then the ground is fitted to all of them at once ----------
// A profile no steeper than g: half way between the lowest line over everything asked and the highest under it, then drawn through the heights that are fixed.
const held2 = (y, s, g, pin) => {
  const n = y.length, lip = (v, k) => { const o = [...v]; for (let i = 1; i < n; i++) o[i] = k * Math.min(k * o[i], k * o[i - 1] + g * (s[i] - s[i - 1])); for (let i = n - 2; i >= 0; i--) o[i] = k * Math.min(k * o[i], k * o[i + 1] + g * (s[i + 1] - s[i])); return o; };
  const up = lip(y, 1), dn = lip(y, -1), m = y.map((_, i) => (up[i] + dn[i]) / 2);
  const hi = lip(pin.map(v => v ?? 1e6), 1), lo = lip(pin.map(v => v ?? -1e6), -1);
  return m.map((v, i) => pin[i] ?? (lo[i] > hi[i] ? (lo[i] + hi[i]) / 2 : cl(v, lo[i], hi[i])));
};
const inSq = (x, z) => { for (const k in SQ) { const [a, b, w, d, h] = SQ[k]; if (Math.abs(x - a) < w - 1 && Math.abs(z - b) < d - 1) return h; } };
const tight = [];
for (let pass = 0; pass < 6; pass++) {
  const cons = sqCells(), sum = new Map(), done = new Map();
  for (const p of PATHS) {
    const s = cum(p.line), n = p.line.length;
    let y = p.line.map(q => at(H, ...q));
    if (!pass || !p.roll) for (let it = 0; it < (p.roll ? 60 : pass ? 20 : 120); it++) y = y.map((v, i) => (i && i < n - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v));
    if (!pass && p.roll) y = y.map((v, i) => v + 0.42 * ss((Math.min(s[i], s[n - 1] - s[i]) - 15) / 20) * Math.sin(2 * Math.PI * (s[i] / 29 + 0.35 * Math.sin(s[i] / 61))));
    // what is fixed: bridges, heights given, level squares, and the trails laid before this one where they meet it
    const pin = p.line.map((q, i) => {
      const v = inSq(...q);
      if (v !== undefined) return v;
      let b = 3.2, h;
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const o of done.get(Math.floor(q[0] / 8) + a + ',' + (Math.floor(q[1] / 8) + c)) ?? []) { const d = Math.hypot(o[0] - q[0], o[1] - q[1]); if (d < b) [b, h] = [d, o[2]]; }
      return h;
    });
    y = held2(y, s, p.g, pin);
    if (pass === 5) { let l = -1; pin.forEach((v, i) => { if (v === undefined) return; if (l >= 0 && i > l + 1 && Math.abs(v - pin[l]) > p.g * 1.1 * (s[i] - s[l])) tight.push(`${p.n} ${p.line[l].map(Math.round)} -> ${p.line[i].map(Math.round)} ${Math.round(s[i] - s[l])}m from ${pin[l].toFixed(0)} to ${v.toFixed(0)}: ${(100 * Math.abs(v - pin[l]) / (s[i] - s[l])).toFixed(0)}% (${100 * p.g}%)`); l = i; }); }
    p.line.forEach((q, i) => { const k = Math.floor(q[0] / 8) + ',' + Math.floor(q[1] / 8); done.has(k) ? done.get(k).push([...q, y[i]]) : done.set(k, [[...q, y[i]]]); });
    p.y = y; p.s = s;
    const R = p.w + 3.2, own = new Map();
    for (let i = 1; i < n; i++) {
      const A = p.line[i - 1], B = p.line[i], dx = B[0] - A[0], dz = B[1] - A[1], L2 = dx * dx + dz * dz || 1;
      for (let b = Math.ceil((Math.min(A[1], B[1]) - R + HALF) / CELL); b <= (Math.max(A[1], B[1]) + R + HALF) / CELL; b++)
        for (let a = Math.ceil((Math.min(A[0], B[0]) - R + HALF) / CELL); a <= (Math.max(A[0], B[0]) + R + HALF) / CELL; a++) {
          const x = X(a), z = X(b), t = cl(((x - A[0]) * dx + (z - A[1]) * dz) / L2, 0, 1), d = Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t);
          if (d > R) continue;
          const k = b * N + a, o = own.get(k);
          if (!o || d < o[0]) own.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]);
        }
    }
    for (const [k, [d, v]] of own) { const w = 1 / (0.3 + d * d), o = sum.get(k) || [0, 0]; o[0] += v * w; o[1] += w; sum.set(k, o); }
  }
  for (const [k, o] of sum) if (!cons.has(k) && lakeD(X(k % N), X((k / N) | 0)) > 1) cons.set(k, o[0] / o[1]);
  fit(cons);
}
if (tight.length) console.log('TOO STEEP FOR THEIR GRADE\n ' + tight.join('\n '));
if (process.argv.includes('stat')) {
  let tot = 0;
  for (const p of PATHS) {
    const y = p.line.map(q => at(H, ...q)), s = p.s, L = s.at(-1), rad = p.line.map((_, i) => radius(p.line, i, 2)).slice(3, -3);
    let gm = 0, wh = '', up = 0, dn = 0; tot += L;
    for (let i = 4; i < y.length; i++) { const g = Math.abs(y[i] - y[i - 4]) / (s[i] - s[i - 4]); if (g > gm) { gm = g; wh = p.line[i].map(Math.round) + ''; } }
    for (let i = 1; i < y.length; i++) { const d = y[i] - y[i - 1]; d > 0 ? up += d : dn -= d; }
    console.log(p.n.padEnd(28), p.k.padEnd(7), Math.round(L) + 'm', 'up', Math.round(up), 'dn', Math.round(dn), 'max', (gm * 100).toFixed(0) + '%', 'minR', Math.min(...rad).toFixed(1), wh, p.line.some(q => lakeD(...q) < 1.03) ? 'IN A LAKE' : '');
  }
  console.log('km', (tot / 1000).toFixed(1));
}

// ---------- what the game reads ----------
const r1 = v => +v.toFixed(1), r2 = v => +v.toFixed(2), r3 = v => +v.toFixed(3), f = p => p.flatMap(([x, z]) => [r1(x), r1(z)]);
const path = n => PATHS.find(p => p.n === n), offPath = (x, z, but) => { let m = 1e9; for (const p of PATHS) if (p.n !== but) for (const q of p.line) m = Math.min(m, Math.hypot(q[0] - x, q[1] - z) - p.w); return m; };
const aside = (l, i, d) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [l[i][0] - (b[1] - a[1]) / L * d, l[i][1] + (b[0] - a[0]) / L * d]; };
// A spot by a way: so far along it, and so far to its right.
const by = (n, s, d) => { const p = path(n), S = cum(p.line), i = Math.max(1, S.findIndex(v => v >= s)); return aside(p.line, i, d).map(r1); };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };

const SIZE = 2 * HALF, FINE = 2, n = SIZE / FINE + 1, h = new Float32Array(n * n);
for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {       // sampled with a small blur, which hides the 4 m facets
  const x = i * 2 - HALF, z = j * 2 - HALF;
  h[j * n + i] = (at(H, x, z) * 2 + at(H, x - 1.5, z) + at(H, x + 1.5, z) + at(H, x, z - 1.5) + at(H, x, z + 1.5)) / 6;
  const [d, l] = which(x, z); if (d < 1) h[j * n + i] = Math.min(h[j * n + i], bedAt(l, d));
}
let lo = 1e9;
for (const v of h) lo = Math.min(lo, v);
lo = r1(lo);
const dm = new Int16Array(n * n);
h.forEach((v, k) => (dm[k] = Math.round((v - lo) * 10)));
const ring = [];
for (let d = -180; d <= 180; d += 1) {
  const a = d / D;
  let R = (HALF - 7) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
  for (; R > 60; R -= 1.5) if (at(H, Math.cos(a) * R, Math.sin(a) * R) > 0) break;
  ring.push([Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5)]);
}
const E1 = HALF + 2, w0 = ring[0], sea = [[-E1, -E1], [-E1, w0[1]], ...ring, [-E1, w0[1] + 0.01], [-E1, E1], [E1, E1], [E1, -E1]];
const blob = (x, z, a, b = a, k = 0) => Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * 6.283, q = 1 + 0.13 * Math.sin(3 * t + k) + 0.08 * Math.sin(5 * t + 2 * k); return [x + Math.cos(t) * a * q, z + Math.sin(t) * b * q]; });
// ---------- buildings ----------
const own = (kind, x, z, [fx, fz], more = {}) => { const { w, d, h } = OWN_SIZES[kind]; return { x: r1(x), z: r1(z), w: fx ? d : w, d: fx ? w : d, h, own: kind, face: [fx, fz], roof: 'gable', color: 0xd9d2c0, ...more, ...(more.color !== undefined && { tint: more.color }) }; };
const N1 = [0, -1], S1 = [0, 1], E1a = [1, 0], W1 = [-1, 0];
// Round The Rim, looking in over the square; the kendama houses themselves are hobbyTowns.js's, laid on the finished land.
const radial = (kind, deg, r, more) => { const [x, z] = around(deg, r), face = Math.abs(x) > Math.abs(z) ? [-Math.sign(x), 0] : [0, -Math.sign(z)]; return own(kind, x, z, face, more); };
const BUILDINGS = [
  own('shopwood', -66, -70, S1, { sign: 'Bearing & String', color: 0x3f7d78, seed: 3 }),
  own('station', 66, -62, S1, { sign: 'Earth Turn' }),
  own('lighthouse', 6, -364, S1, { seed: 2 }),
  own('barn', 234, -88, S1, { color: 0x9c3f32, seed: 5 }),
  own('sunshack', -262, -14, W1, { color: 0xe8a04a, seed: 7 }),
];
const PAINT = [0xf0d9a8, 0xe8b8a0, 0xa8c8c0, 0xf0ead8, 0xc8d0a0, 0xe0c0c8, 0x9fc0d8, 0xf0c890];
const free = b => {
  for (let u = -1; u <= 1; u += 0.5) for (let v = -1; v <= 1; v += 0.5) { const x = b.x + u * (b.w / 2 + 1), z = b.z + v * (b.d / 2 + 1); if (offPath(x, z) < 2.4 || lakeD(x, z) < 1.2) return false; }
  const ys = [-1, 1].flatMap(u => [-1, 1].map(v => at(H, b.x + u * b.w / 2, b.z + v * b.d / 2))); if (Math.max(...ys) - Math.min(...ys) > 3 || Math.min(...ys) < 1.6) return false;
  return !BUILDINGS.some(o => Math.abs(o.x - b.x) < (o.w + b.w) / 2 + 3 && Math.abs(o.z - b.z) < (o.d + b.d) / 2 + 3) && LIFTS.every(l => [l.from, l.to].every(q => Math.hypot(q[0] - b.x, q[1] - b.z) > 22) && segD(b.x, b.z, l.from, l.to) > 8);
};
for (const [i, [kind, sign, color, deg]] of [['shopwood', 'Slack String Cafe', 0xe0a04a, -122], ['shopwood', 'Tama Market', 0xe8d9a8, -58], ['shopwood', 'Post Office', 0xe8e2d0, -28], ['shopbrick', 'Tap Tap Noodles', 0, 28], ['shopwood', 'Honed Records', 0xb36aa8, 58], ['shopwood', 'One Turn Tailor', 0x8fb06a, 122], ['shopbrick', 'Second Story Books', 0, 152], ['shopwood', 'Sticky Clear', 0x5f9fb0, -152]].entries()) {
  let b = null; for (let r = 53; r < 62 && !b; r += 1) for (const t of [0, 4, -4, 8, -8, 12, -12]) { const q = radial(kind, deg + t, r, { sign, ...(color && { color }), seed: 20 + i * 9 }); if (free(q)) { b = q; break; } }
  if (b) BUILDINGS.push(b); else console.log('no room for', sign);
}
for (const [i, [kind, x, z]] of [['cottage', -108, -40], ['cape', -122, 44], ['saltbox', 112, 34], ['cottage', 146, -52], ['foursquare', -104, 92], ['cottage', 96, 104], ['cape', 44, -128], ['cottage', -52, -128], ['cottage', -168, 40], ['farmhouse', 262, -44], ['cottage', -244, -70], ['boathouse', 176, 134]].entries()) {
  let b = null; for (let r = 0; r < 34 && !b; r += 2) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, X0 = x + Math.cos(a) * r, Z0 = z + Math.sin(a) * r, q = own(kind, X0, Z0, Math.abs(X0) > Math.abs(Z0) ? [-Math.sign(X0), 0] : [0, -Math.sign(Z0)], { color: PAINT[i % PAINT.length], seed: 11 + i * 7 }); if (free(q)) { b = q; break; } }
  if (b) BUILDINGS.push(b); else console.log('no room for a', kind);
}
const sited = (x, z, make) => { let best = null; for (let r = 0; r < 60; r += 3) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = make(x + Math.cos(a) * r, z + Math.sin(a) * r); if (!free(q)) continue; const g = Math.hypot(at(H, q.x + 4, q.z) - at(H, q.x - 4, q.z), at(H, q.x, q.z + 4) - at(H, q.x, q.z - 4)), v = r + 14 * g; if (!best || v < best[0]) best = [v, q]; } BUILDINGS.push(best[1]); return best[1]; };
const hut = sited(-84, 120, (x, z) => own('lifthut', x, z, E1a, { color: 0x4f7d86 })), kiosk = sited(-250, 26, (x, z) => own('lifthut', x, z, W1, { color: 0xe8a04a }));
const sheds = [hut, kiosk].map(b => { BUILDINGS.splice(BUILDINGS.indexOf(b), 1); const { x, z, ...rest } = b; return { x, z, own: rest }; });
// world.js counts: the co-op, the station, the bike shop, and your garage.
{ const shop = BUILDINGS.findIndex(b => b.sign === 'Sticky Clear'), [q] = BUILDINGS.splice(shop, 1); BUILDINGS.splice(2, 0, q); const home = BUILDINGS.findIndex(b => b.own === 'cottage' || b.kind === 'cottage'), [h] = BUILDINGS.splice(home, 1); BUILDINGS.splice(3, 0, h); }
console.log(BUILDINGS.length, 'buildings', BUILDINGS.slice(0, 4).map(b => b.sign ?? JSON.stringify(b).slice(0, 60)).join(' | '));
// Every building stands on a level pad, its own height, easing back into the land over 5 m but never under a road.
const pads = new Map();
for (const b of [...BUILDINGS, hut, kiosk, { x: -98, z: 16, w: 12, d: 10 }]) {   // (the last is where the framebuilder's shed comes to stand)
  const hx = b.w / 2 + 3.2, hz = b.d / 2 + 3.2, y = Math.round((at(H, b.x, b.z) - lo) * 10), out = 5;
  for (let j = Math.ceil((b.z - hz - out + HALF) / 2); j <= (b.z + hz + out + HALF) / 2; j++) for (let i = Math.ceil((b.x - hx - out + HALF) / 2); i <= (b.x + hx + out + HALF) / 2; i++) {
    const x = i * 2 - HALF, z = j * 2 - HALF, d = Math.hypot(Math.max(0, Math.abs(x - b.x) - hx), Math.max(0, Math.abs(z - b.z) - hz)), w = d ? (1 - ss(d / out)) ** 2 : 1e4, o = pads.get(j * n + i) ?? [0, 0, 0];
    pads.set(j * n + i, [o[0] + w, o[1] + w * y, Math.max(o[2], d ? 1 - ss(d / out) : 1)]);
  }
}
for (const [k, [w, y, level]] of pads) if (w > 0) { const m = level * ss((offPath((k % n) * 2 - HALF, Math.floor(k / n) * 2 - HALF) - 0.3) / 1.6); dm[k] = Math.round(dm[k] * (1 - m) + y / w * m); }
const berms = [], jumps = [];
for (const [i, p] of PATHS.entries()) if (p.park) {
  const P = bikePark(p.line, p.park, { hAt: (x, z) => at(H, x, z), wetAt, rand: dice(700 + i) });
  berms.push(...P.berms); jumps.push(...P.jumps.map(([x, z, ...r]) => [r1(x), r1(z), ...r.map(v => (typeof v === 'number' ? r3(v) : v))]));
  console.log(p.n, P.berms.length, 'berms', P.jumps.length, 'jumps');
}
const open = [
  { t: 'meadow', n: 'Big Cup', p: blob(0, 0, 66, 64, 2) }, { t: 'sparse', n: 'the rim', p: blob(0, 0, 124, 120, 1) }, { t: 'meadow', n: 'The Spike', p: blob(0, 262, 52, 46, 2) }, { t: 'sparse', n: 'The Spike', p: blob(0, 262, 120, 100, 5) },
  { t: 'meadow', n: 'Small Cup', p: blob(-278, 4, 52, 50, 4) }, { t: 'meadow', n: 'The Bird', p: blob(342, -8, 74, 78, 3) }, { t: 'meadow', n: 'the paddock', p: blob(236, -66, 46, 34, 3) }, { t: 'meadow', n: 'the light', p: blob(4, -352, 40, 28, 1) },
  { t: 'meadow', n: 'Whirlwind Hill', p: blob(-216, 208, 56, 50, 4) }, { t: 'sparse', n: 'Base Cup', p: blob(0, -262, 96, 86, 2) }, { t: 'sparse', n: 'Slack Pond', p: blob(206, 130, 60, 50, 1) }, { t: 'meadow', n: 'the landing', p: blob(-66, 128, 26, 22, 1) }, { t: 'meadow', n: 'the camp', p: blob(-214, -204, 21, 18, 2) },
];
// ---------- planted: cherries round the rim and out along the four ways, willows by the water ----------
const trees = [], put = (x, z, size, kind) => { if (offPath(x, z) > 2.4 && lakeD(x, z) > 1.12 && at(H, x, z) > 1.4 && Math.hypot(x, z) > 36 && LIFTS.every(l => segD(x, z, l.from, l.to) > 7 && [l.from, l.to].every(q => Math.hypot(q[0] - x, q[1] - z) > 15)) && ![...BUILDINGS, hut, kiosk].some(b => Math.abs(b.x - x) < b.w / 2 + 3.2 && Math.abs(b.z - z) < b.d / 2 + 3.2) && trees.every(t => Math.hypot(t[0] - x, t[1] - z) > 4)) trees.push([r1(x), r1(z), r2(size), kind]); };
const lined = (nm, step, off, from = 8, to = 1e9, kind = 1) => { const p = path(nm), S = cum(p.line); for (let s = from; s < Math.min(to, S.at(-1) - 8); s += step) { const i = S.findIndex(v => v >= s); for (const k of [-1, 1]) put(...aside(p.line, i, (p.w + off) * k), 0.85 + 0.35 * hash(i, k + 5), kind); } };
for (const n of ['Forward', 'Right', 'Back', 'Left']) lined(n, 14, 2.6, 16, 190);
lined(LOOP, 30, 3.2, 20);
for (let i = 0; i < 22; i++) put(...around(i * 16.4, 47), 0.85 + 0.2 * hash(i, 2), 1);
for (let k = 0; k < 30; k++) { const l = LAKES[k % 2], a = k * 2.4; put(...lk(l.n, a * D, 5 + 9 * hash(k, 61)), 0.8 + 0.5 * hash(k, 62), 1); }
// ---------- what stands about: somewhere to stand in a ring and play, at every one of them ----------
const stood = (kind, x, z, a = 0, o = {}) => [kind, r1(x), r1(z), r2(a), o], drift = ([x, z], r, i) => stood('flowerDrift', x, z, 0, { r, n: Math.round(r * 20), seed: i + 1 });
const facing = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const room = (x, z, r) => offPath(x, z) > r && lakeD(x, z) > 1.1 && Math.hypot(x, z) > 34 && ![...BUILDINGS, hut, kiosk].some(b => Math.abs(b.x - x) < b.w / 2 + r && Math.abs(b.z - z) < b.d / 2 + r) && !LIFTS.some(l => segD(x, z, l.from, l.to) < r + 3) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < r + 1.4);
const PIECES = [];
const place = (r, ...p) => { const q = stood(...p); for (let k = 0; k < 90; k++) { const a = k * 2.4, d = 1.5 * Math.sqrt(k), x = q[1] + Math.cos(a) * d, z = q[2] + Math.sin(a) * d; if (room(x, z, r) && !PIECES.some(o => o[0] !== 'flowerDrift' && o[1] && Math.hypot(o[1] - x, o[2] - z) < r + 3.5)) { q[1] = r1(x); q[2] = r1(z); PIECES.push(q); return q; } } console.log('no room to stand', p[0], 'at', p[1], p[2]); return null; };
const solidAs = (q, w, d) => q && (q[4].solids = [[q[1], q[2], w, d, q[3]]]);
for (const [x, z, yaw, size, seed] of [[-60, 20, 2.2, 1, 5], [330, 34, 0.4, 1.15, 8], [-190, -186, 4.4, 1.1, 12], [196, 176, 1.2, 0.95, 15], [-34, -320, 1, 0.9, 3]]) { const q = place(5, 'greatOak', x, z, yaw, { size, seed }); solidAs(q, 1.4 * size, 1.4 * size); }
for (const [i, [x, z]] of [[-240, -206], [222, 170], [-76, 144], [340, -44], [-250, 48], [30, -340]].entries()) { const q = place(2.4, 'picnicTable', x, z, i); solidAs(q, 1.9, 1.7); }
place(4, 'sundownBench', -292, 26, -Math.PI / 2); place(4, 'sundownBench', -290, -28, -Math.PI / 2); place(6, 'hotSpring', -78, -296, 2.6); place(6, 'hotSpring', 330, 62, 0.4); place(5, 'bigSwing', 354, 28, -Math.PI / 2); place(5, 'bigSwing', -58, -350, 0); place(3.5, 'musicMill', -204, 220, 1.2);
place(4, 'overlook', -4, 277, 3.0); place(4, 'overlook', 374, -22, Math.PI / 2);
place(3, 'topFlags', -14, 276, 0.35, { wide: 8 }); place(8, 'kites', -236, 190, -0.6, { n: 5, seed: 4 }); place(8, 'gardenPlots', 60, 96, facing([60, 96], [96, 130]));
PIECES.push(stood('bellFence', 0, 0, 0, { along: 'Right', from: 96, side: 1 }));
for (const [n, a] of [['Base Cup', 60], ['Slack Pond', 100]]) { const l = LAKES.find(l => l.n === n), q = lk(n, a, 1.5); PIECES.push(stood('lakeDock', ...q, facing(q, [l.x, l.z]), { length: n === 'Base Cup' ? 12 : 9 })); }
for (const [x, z, a, seed] of [[210, -56, 0.7, 11], [258, -78, 2.1, 12]]) place(4, 'hayBales', x, z, a, { n: 5, seed });
for (const [x, z, w] of [[-30, 280, 2], [44, 250, 2.2], [374, 26, 2.4], [366, -46, 2], [-304, -50, 2.2], [-20, -374, 2.2], [96, -262, 2.3], [-150, 268, 2.2]]) { const i = PIECES.length; place(w + 1.6, 'boulders', x, z, i, { seed: i % 9 + 2, at: [[0, 0, w], [w * 0.85, 0.5, w * 0.55], [-w * 0.6, w * 0.6, w * 0.4]] }); solidAs(PIECES.length > i ? PIECES.at(-1) : null, w * 0.8, w * 0.7); }
[[[-270, 40], 12], [[-256, -40], 9], [[350, 20], 14], [[320, -40], 12], [[360, -36], 8], [[-216, 230], 12], [[-240, 206], 9], [[20, 240], 9], [[-14, 240], 7], [[36, -350], 10], [[-26, -346], 9], [[62, -262], 8], [[222, 96], 9], [[-58, 52], 8], [[58, 40], 8], [[52, -50], 7], [[-52, -40], 7], [[-200, -222], 8]].forEach(([q, r], i) => { if (offPath(...q) > r * 0.45 && lakeD(...q) > 1.15) PIECES.push(drift(q, r, i)); });
// Fences: the paddock's, and dry stone walls where the fields are.
const along = (kind, nm, a, b, off) => {
  const p = path(nm), S = cum(p.line), out = [[]];
  for (let i = 1; i < p.line.length - 1; i++) { if (S[i] < a || S[i] > b) continue; const [x, z] = aside(p.line, i, off), bad = PATHS.some(q => q.line.some(u => Math.hypot(u[0] - x, u[1] - z) < q.w + (q === p ? 0.8 : 4))) || !room(x, z, 0.9) || PIECES.some(o => o[1] && o[0] !== 'flowerDrift' && Math.hypot(o[1] - x, o[2] - z) < 7) || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.2); if (bad) { if (out.at(-1).length) out.push([]); } else if (!(out.at(-1).length && Math.hypot(out.at(-1).at(-1)[0] - x, out.at(-1).at(-1)[1] - z) < 4)) out.at(-1).push([r1(x), r1(z)]); }
  return out.filter(l => l.length > 3).map((points, k) => [kind, 0, 0, 0, { points, seed: 5 + k * 3 + Math.round(a) }]);
};
PIECES.push(...along('splitRail', 'Right', 130, 205, -5), ...along('stoneWall', 'Right', 230, 300, 5), ...along('stoneWall', 'Left', 100, 190, 5), ...along('stoneWall', LOOP, 300, 420, -6), ...along('splitRail', LOOP, 700, 840, 5), ...along('stoneWall', LOOP, 1010, 1120, -6));
// The front yards (src/homeYards.js), a stretch of street to a piece.
const HOMEY = /^(home|foursquare|cape|duplex|saltbox|cottage|tripledecker(_l)?)$/, yawOf = ([x, z]) => r3(Math.atan2(x, z));
for (const [i, here] of [b => b.x < -60, b => b.x >= -60 && b.x < 60, b => b.x >= 60].entries()) { const lots = BUILDINGS.filter(b => here(b) && HOMEY.test(b.own)); if (lots.length) PIECES.push(['yards', r1(lots.reduce((s, b) => s + b.x, 0) / lots.length), r1(lots.reduce((s, b) => s + b.z, 0) / lots.length), 0, { lots: lots.map((b, k) => [b.x, b.z, yawOf(b.face), b.own, k + 1 + i * 5]) }]); }
console.log(PIECES.length, 'pieces', trees.length, 'trees planted');
const sq = k => [SQ[k][0], SQ[k][1]], coop = BUILDINGS[0], named = s => BUILDINGS.findIndex(b => b.sign === s);
const places = {
  town: [0, 0], townFlat: 20, snug: 0.45, mud: 0.015, pads: true, lowLifts: true, buildings: BUILDINGS, pieces: PIECES,
  quiet: [[0, 0, 36], [...sq('cove'), 16], [...sq('camp'), 12], [...sq('bird'), 14]], bare: PIECES.flatMap(p => p[0] === 'greatOak' ? [[p[1], p[2], 9]] : ['boulders', 'picnicTable', 'topFlags', 'overlook', 'hayBales'].includes(p[0]) ? [[p[1], p[2], 4]] : p[4]?.points ? p[4].points.map(([x, z]) => [x, z, 2.2]) : []),
  coop: { name: 'Bearing & String', x: coop.x, z: r1(coop.z + 6.6), door: [coop.x, r1(coop.z + 4.5)], face: S1, sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'Sticky Clear', framebuilder: 'Tall Ken Frames', framesOwn: 'frameshop', framesNear: [-150, 60], bar: 'The Bevel', barNear: [86, -28], barHere: true, innNear: sq('inn'), golfNear: [120, 60],
  store: 'Tama Market', storeAt: named('Tama Market'), post: 'Earth Turn Post Office', postAt: named('Post Office'),
  sheds: [['Pull Up Hut', hut.x, hut.z, false, ['tyres', 'brakes'], true, false, sheds[0].own], ['Small Cup Kiosk', kiosk.x, kiosk.z, false, ['bars', 'grips'], false, true, sheds[1].own], ['Camp Shed', -236, -222, true, ['frame', 'saddle']]],
  spawn: { x: 0, z: 40, heading: Math.PI / 2 },
  station: { name: 'Earth Turn Halt', x: 66, z: -53, facing: 0, depot: true, own: true },
  lifts: LIFTS.map(l => ({ name: l.n, from: l.from, to: l.to, top: l.top, ...(l.kind && { kind: l.kind }) })),
  paddocks: [[222, -54, 'palomino', 3], [322, 34, 'paint', 4], [-196, 190, 'black', 2], [66, 92, 'bay', 2]],
  helipad: { name: 'Hop Pad', x: SQ.heli[0], z: SQ.heli[1] }, gliders: [{ name: 'Airplane Launch', x: 14, z: 275 }],
  canoes: LAKES.map((l, i) => { const [x, z] = lk(l.n, [130, 30][i], 3); return { n: l.n, x: r1(x), z: r1(z) }; }),
  courseNear: [-120, -120, 100], hushed: [[0, 0, 70], [-268, 4, 40], [-214, -204, 30], [358, -8, 40], [4, -356, 30], [0, 262, 30]],
  sprints: [['Down Spike', 26], ['Airplane', 26], ['Around the World', 24], ['Lighthouse Flip', 24], ['Stilt', 24], ['Slack Line', 22], ['Inward', 22], [LOOP, 30]],
  sights: [
    ['bench', 'Rim Bench', -30, 34, 0.8, 'The best seat for watching somebody else miss.', { low: 1 }],
    ['cairn', 'Spike Cairn', -19, 249, 0, 'Everybody who gets up here adds a stone. Nobody has knocked it over yet. Somebody will.'],
    ['lantern', 'Small Cup Lantern', -286, 0, 0, 'It is lit when the sun goes, so nobody has to stop.', { low: 1 }],
    ['signpost', 'The Stick', 34, -36, 0, 'Forward, back, left, right. The hand on it points at you.'],
    ['anchor', 'Bird Anchor', 378, 6, 0, 'It was thrown up here for a bet. The other half of the bet was getting it down.', { low: 1 }],
    ['stones', 'The Three Taps', 190, -200, 0, 'Knock on all three. It does nothing, but you will have done it.'],
    ['picnic', 'Pond Table', 176, 112, 0, 'Carved in the top, very small: 1, 2, 3.', { low: 1 }],
  ].map(([k, nm, x, z, a, say, more]) => ({ k, n: nm, x, z, a: r2(a), say, ...more })),
  lamps: [], mown: [[0, 0, 60], [-268, 4, 26], [-214, -204, 18], [358, -8, 24], [4, -350, 20], [204, 158, 16], [-66, 128, 18]], hides: [[-54, 44, 'by the big oak'], [30, -350, 'behind the light']],
};
const CHERRY = [0xf0a8bc, 0xf4bccb, 0xe894ac], MAPLE = [0xe0662a, 0xe8892c, 0xd0432e, 0xf0b040, 0xc93a2a];
const biomes = [
  { n: 'Stringwood', x: 0, z: 0, rx: 1500, rz: 1500, edge: 0.1, needles: [0x3a5f3c, 0x44683e], summer: [0x4f7f3a, 0x5d8f42, 0x6f9c4a], autumn: MAPLE, grass: 0x86a850, floor: 0x7a6238, bush: 0x6f7a40 },
  { n: 'Big Cup', x: 0, z: 0, rx: 130, rz: 125, edge: 0.25, gravel: 0xe6dfca, summer: CHERRY, spring: CHERRY, autumn: [0xe8803c, 0xd9603a, 0xf0a83c], wide: 1.25, tall: 0.85, grass: 0x92b456, floor: 0xb08a7a, bush: 0x8a8a50 },
  { n: 'The Spike', flora: 'sierra', x: 0, z: 268, rx: 190, rz: 160, edge: 0.3, needles: [0x2c5244, 0x355e4a, 0x27493e], summer: [0x7d9a48, 0x88a552], autumn: [0xf0b432, 0x3a6a4a, 0xe8a024], tall: 1.15, wide: 0.8, grass: 0x8aa052, floor: 0x6a6040, bush: 0x7a7a40 },
  { n: 'Base Cup', flora: 'birches', x: 0, z: -290, rx: 170, rz: 130, edge: 0.35, summer: [0x8fb858, 0xa4c464], autumn: [0xf0c040, 0xe8b030, 0xf4d060], tall: 1.1, wide: 0.8, grass: 0x92a452, floor: 0xa08a44, bush: 0x90963f },
  { n: 'Small Cup', flora: 'bluff', x: -320, z: 10, rx: 130, rz: 150, edge: 0.3, gravel: 0xe6dfca, needles: [0x44684a, 0x4f7250], summer: [0x6f8f58], tall: 0.75, wide: 1.2, grass: 0xc4b468, floor: 0xb09a68, bush: 0x7a8a52 },
  { n: 'The Bird', flora: 'prairie', x: 340, z: -10, rx: 170, rz: 180, edge: 0.3, gravel: 0xe6dfca, summer: [0x6f8f42], autumn: [0xe89a30, 0xd97a2c], wide: 1.3, grass: 0xc8b25a, floor: 0xb08a4a, bush: 0xa88a48 },
];
const out = {
  ledge: { hex: 0x8a8578, from: 0.85, to: 1.8 }, verge: 0.22, name: NAME, size: SIZE, cell: FINE, base: r2(lo), steeper: 1, height: Buffer.from(dm.buffer).toString('base64'),
  paths: PATHS.map(p => ({ k: p.k, w: p.w, n: p.n, p: f(p.line), ...((p.park || p.k === 'gravel') && { c: 1 }) })),
  water: [...LAKES.map(l => ({ n: l.n, y: r2(l.y - lo), p: f(lakePoly(l)) })), { n: 'the Sound', y: r2(-lo), p: f(sea), deep: true }],
  open: open.map(o => ({ ...o, p: f(o.p) })), jumps, berms, biomes, rocks: [], trees, places, credit: 'Earth Turn is made up.',
};
writeFileSync(new URL('../src/earthturn.js', import.meta.url), '// Generated by tools/build_earthturn.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
console.log('berms', berms.length, 'jumps', jumps.length, 'lowest', lo, 'trees', trees.length, 'MB', (JSON.stringify(out).length / 1e6).toFixed(2));
