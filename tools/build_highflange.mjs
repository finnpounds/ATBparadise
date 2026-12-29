// Builds src/highflange.js, High Flange: the hub of the big story (Finn, 2026-12-26: "the way that all of the activities in their finest form of expression in a
// landscape could beautifully intersect ... everything being intentional ... chain together through activities"). Run: node tools/build_highflange.mjs (`stat` also
// prints each way; `rim` prints how far along the gravel loop everything is).
//
// The way of build_dropout.mjs: level squares (SQ), ways held to a grade, then the ground fitted to all of them. What is new is how it is laid out: a round town with its
// lanes like spokes, a gravel loop round it (The Rim) with the disc golf strung along it, and one hill whose ski runs, trails and long paved road come down through each
// other and end where something else begins. CHAIN, below, says what each place hands on to; docs/high-flange.md says why.
// STAGES are the places a cutscene plays: each a round of ground and a wedge of view, and nothing may ever stand in one (world.js keeps them clear, check.mjs fails if not).
// Everything is in metres, x east and z south.
import { writeFileSync } from 'fs';
import { bikePark, dice } from './bikepark.mjs';
import { PARKS } from './highflange_parks.mjs';
import { createParks } from '../src/parks.js';
import { OWN_SIZES } from '../src/ownSizes.js';
const NAME = 'High Flange';
const HALF = 900, CELL = 4, N = (2 * HALF) / CELL + 1;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const D = 180 / Math.PI;
const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 1973, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };

// ---------- the land with nothing on it ----------
// The shore: [bearing from east towards south, how far out]. The quay's bay is cut into the south.
const SH = [[0, 790], [20, 800], [40, 770], [58, 700], [72, 620], [80, 585], [90, 562], [100, 585], [108, 620], [122, 700], [140, 780], [160, 800], [180, 790], [200, 800], [225, 820], [250, 830], [270, 840], [290, 835], [315, 820], [340, 800], [360, 790]];
const shoreR = a => { const v = ((a % 360) + 360) % 360; let i = 1; while (SH[i][0] < v) i++; return mix(SH[i - 1][1], SH[i][1], ss((v - SH[i - 1][0]) / (SH[i][0] - SH[i - 1][0]))) + 16 * noise(v / 9 + 3, 7) * Math.min(1, Math.min(v, 360 - v) / 20) * (v > 74 && v < 106 ? 0.1 : 1); };
const bump = (x, z, cx, cz, rx, rz, h) => h * Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));
const TOP = 120;
function base(x, z) {
  const inland = shoreR(Math.atan2(z, x) * D) - Math.hypot(x, z);
  if (inland < 0) return Math.max(-9, inland * 0.11 - 0.25);
  const n1 = noise(x / 95, z / 95), n2 = noise(x / 41 + 9, z / 41 + 5), rib = 1 + 0.1 * noise(x / 60 + 3, z / 90) + 0.05 * noise(x / 24, z / 24), out = ss((Math.hypot(x, z - 60) - 170) / 160);
  let h = 10.5 + 2 * ss((200 - z) / 400) + out * (2.4 * n1 + 1.1 * n2);
  h += (bump(x, z, 0, -560, 390, 232, 108) + bump(x, z, -350, -445, 160, 165, 34) + bump(x, z, 362, -466, 150, 145, 32)) * rib;     // the hill and its two shoulders
  h += bump(x, z, 575, 255, 130, 110, 20) + bump(x, z, -560, 330, 150, 120, 13);          // a rise to the east, one to the south-west
  h += bump(x, z, -492, 156, 74, 74, 13.5) + bump(x, z, 598, 14, 60, 60, 4.5);                 // the two knolls the railway comes out of
  h += bump(x, z, -300, -760, 160, 90, 16) + bump(x, z, 330, -720, 150, 80, 12);
  return mix(0.35, h, ss((inland - 6) / 86));
}
const LAKES = [
  { n: 'Tension Pond', x: -388, z: 262, rx: 58, rz: 40, k: 1.4, y: 9, bed: 10, deep: 2.6, near: 40 },
  { n: 'The Tarn', x: -262, z: -366, rx: 25, rz: 18, k: 0.6, y: 47.5, bed: 8, deep: 2, near: 26 },
  { n: 'Eyelet Pond', x: 470, z: 232, rx: 34, rz: 25, k: 2.4, y: 13.5, bed: 9, deep: 2, near: 30 },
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
  town: [0, 58, 68, 62, 12], stn: [44, -8, 34, 13, 12], shed: [226, 164, 21, 18, 13], quay: [-20, 506, 62, 34, 2.6],
  half: [-60, -334, 36, 19, 62], top: [8, -592, 34, 19, TOP], west: [-342, -442, 18, 15, 86], east: [340, -446, 18, 15, 87],
  g0: [10, -182, 17, 13, null], field: [-618, 58, 46, 34, null], knollW: [-488, 156, 13, 13, 24], knollE: [600, 14, 12, 12, 17],
  inn: [-236, 40, 17, 15, null], heli: [280, 90, 12, 12, null], garden: [120, 262, 26, 22, null],
};
for (const P of PARKS) SQ['park ' + P.n] = [P.x, P.z, (Math.abs(Math.cos(P.yaw)) * P.w + Math.abs(Math.sin(P.yaw)) * P.d) / 2 + 3, (Math.abs(Math.sin(P.yaw)) * P.w + Math.abs(Math.cos(P.yaw)) * P.d) / 2 + 3, P.y ?? null];
const e = (k, u, v) => [SQ[k][0] + SQ[k][2] * u, SQ[k][1] + SQ[k][3] * v];
const LIFTS = [
  { n: 'Town Gondola', kind: 'gondola', from: [8, -180], to: [-60, -330], top: 'Halfway' },
  { n: 'Summit Chair', from: [-40, -342], to: [4, -578], top: 'the top' },
  { n: 'West Chair', from: [-88, -338], to: [-332, -440], top: 'the West Shoulder' },
  { n: 'East Chair', from: [-28, -326], to: [330, -444], top: 'the East Shoulder' },
];
// The railway on its arches: [x, z] through the middle of it, from a hole in one knoll to a hole in the other, and how high the rails are at each end. It falls all the way
// east, just enough that whatever slides on them keeps its speed.
const RAILWAY = { v: [[-488, 156], [-410, 112], [-330, 52], [-250, 0], [-160, -30], [-60, -40], [60, -38], [180, -28], [300, -20], [420, -14], [520, -2], [600, 14]], y: [24.15, 17.15] };

// ---------- the ways ----------
// n name, k kind, w half width, g steepest grade, v the points it goes through (a name: the next point is moved onto that trail); run, a paved downhill road through
// the heights `y` gives it; sway, easy bends in the straights; roll, rolling dips; park, a groomed way down.
const LONG = 'Long Spoke Road', RIM = 'The Rim';
const SPEC = [
  { n: LONG, k: 'road', w: 3.8, run: 1, v: [e('top', 0.4, 0.5), [60, -588], [118, -584], [212, -548], [256, -482], [196, -438], [70, -452], [-30, -434], [-100, -412], [-130, -364], [-112, -310], [-58, -290], [20, -300], [80, -328], [150, -356], [264, -350], [338, -290], [298, -232], [206, -220], [176, -160], [250, -96], [326, -6], [345, 106], [322, 216], [345, 316], [300, 404], [204, 446], [96, 462], e('quay', 0.35, -0.8)],
    y: [[8, -580, TOP], [60, -588, 118.4], [212, -548, 107], [256, -482, 100], [196, -438, 94], [70, -452, 85], [-30, -434, 77], [-100, -412, 71.5], [-130, -364, 67], [-112, -310, 63.6], [-58, -290, 62], [20, -300, 60], [150, -356, 53.5], [264, -350, 47], [338, -290, 39], [298, -232, 33], [206, -220, 26], [176, -160, 20.5], [250, -96, 16.4], [326, -6, 13.6], [345, 106, 11.4], [322, 216, 9.6], [345, 316, 7.8], [204, 446, 4.4], [0, 480, 2.6]] },
  // the town: a round of road, and its spokes
  { n: 'The Axle', k: 'road', w: 3.2, g: 0.04, v: [[0, 27], [24, 28], [34, 38], [36, 60], [34, 82], [24, 92], [0, 93], [-24, 92], [-34, 82], [-36, 60], [-34, 38], [-24, 28], [0, 27]] },
  { n: 'Station Road', k: 'road', w: 2.8, g: 0.09, v: ['The Axle', [-31, 34], [-72, 14], [-96, -30], [-98, -80], [-66, -136], [-26, -160], e('g0', -0.2, 0.75)] },
  { n: 'Harbor Street', k: 'road', w: 2.8, g: 0.07, v: ['The Axle', [0, 93], [6, 150], [-14, 236], [-4, 330], [-22, 410], e('quay', 0, -0.85)] },
  { n: 'Shed Lane', k: 'road', w: 2.6, g: 0.06, v: ['The Axle', [36, 60], [92, 64], [150, 96], [196, 146], e('shed', -0.4, 0.6)] },
  { n: 'West Street', k: 'road', w: 2.8, g: 0.06, v: ['The Axle', [-36, 62], [-98, 82], [-190, 72], [-288, 96]] },
  { n: 'Platform Lane', k: 'road', w: 2.2, g: 0.05, v: ['The Axle', [24, 28], [23, 14], [23, -2], [26, -21]] },
  // gravel
  { n: RIM, k: 'gravel', w: 2, g: 0.09, v: ['West Street', [-288, 96], [-326, 34], [-334, -40], [-296, -126], [-214, -186], [-120, -206], [-48, -196], e('g0', 0.1, 0.4), [70, -168], [124, -118], [204, -52], [258, 34], [262, 116], [274, 200], [230, 296], [150, 346], [60, 352], 'Harbor Street', [-8, 346], [-116, 384], [-226, 356], [-296, 318], [-318, 226], [-312, 150], 'West Street', [-288, 96]] },
  { n: 'Evening Road', k: 'gravel', w: 1.9, g: 0.08, v: [RIM, [-318, 48], [-372, 24], [-430, 44], [-500, 62], e('field', 0.9, 0.1)] },
  { n: 'The Ramp', k: 'gravel', w: 1.9, g: 0.12, v: ['Evening Road', [-428, 44], [-452, 74], [-470, 108], e('knollW', 0.1, -0.7)] },
  { n: 'East Shore Road', k: 'gravel', w: 1.9, g: 0.09, sway: 1, v: [LONG, [342, 60], [430, 62], [486, 72], [560, 130], [640, 224], [628, 340], [540, 400], [420, 432], LONG, [300, 404]] },
  // ways down on dirt
  { n: 'Three Cross', k: 'dirt', w: 2, g: 0.22, park: 'flow', v: [e('top', -0.6, 0.6), [-54, -566], [-108, -574], [-160, -546], [-176, -504], [-132, -484], [-86, -500], [-64, -474], [-94, -448], [-150, -450], [-200, -434], [-212, -402], [-178, -376], [-172, -338], [-204, -316], [-206, -282], [-164, -264], [-134, -242], RIM, [-112, -206]] },
  { n: 'Two Cross', k: 'dirt', w: 2, g: 0.24, park: 'jump', v: [e('west', -0.7, 0.4), [-392, -424], [-440, -410], [-466, -372], [-440, -338], [-392, -330], [-376, -296], [-410, -264], [-456, -250], [-462, -212], [-420, -190], [-376, -184], [-360, -146], [-384, -108], [-372, -72], RIM, [-332, -52]] },
  { n: 'Radial', k: 'dirt', w: 2, g: 0.24, park: 'flow', v: [e('east', 0.6, 0.5), [386, -420], [430, -396], [440, -356], [404, -330], [410, -292], [452, -274], [460, -232], [422, -210], [414, -170], [452, -144], [456, -104], [428, -76], [424, -20], [436, 24], 'East Shore Road', [440, 62]] },
  // across country
  { n: 'Loose Spoke', k: 'dirt', w: 1.7, g: 0.17, sway: 1, roll: 1, v: [e('west', -0.8, -0.4), [-430, -470], [-530, -466], [-616, -380], [-600, -270], [-654, -170], [-606, -70], e('field', 0.2, -0.8)] },
  { n: 'Dish', k: 'dirt', w: 1.7, g: 0.12, sway: 1, roll: 1, v: [e('field', -0.2, 0.9), [-660, 160], [-650, 280], [-552, 372], [-430, 420], [-322, 440], [-250, 408], RIM, [-226, 356]] },
  { n: 'Off Center', k: 'dirt', w: 1.7, g: 0.17, sway: 1, roll: 1, v: [e('east', 0.8, -0.3), [420, -476], [510, -460], [606, -350], [590, -220], [656, -90], [640, -20], e('knollE', 0.2, -0.2), [574, 66], 'East Shore Road', [520, 98]] },
  { n: 'Back of the Hub', k: 'dirt', w: 1.7, g: 0.2, sway: 1, roll: 1, v: [e('top', -0.4, -0.7), [-60, -680], [70, -730], [240, -692], [390, -590], 'Off Center', [476, -470]] },
  { n: 'Pond Lap', k: 'dirt', w: 1.6, g: 0.1, sway: 1, v: [RIM, [-317, 205], ...[-28, -75, -120, -165, 160, 120, 75].map(a => lk('Tension Pond', a, 12)), RIM, [-306, 300]] },
  { n: 'Tarn Path', k: 'dirt', w: 1.6, g: 0.2, v: [e('half', -0.95, 0.2), [-128, -330], 'Three Cross', [-174, -354], [-204, -362], lk('The Tarn', 40, 9), lk('The Tarn', 100, 10), lk('The Tarn', 160, 10), [-292, -348], [-318, -300], [-336, -240], [-330, -180], RIM, [-300, -120]] },
  { n: 'Orchard Way', k: 'dirt', w: 1.6, g: 0.1, sway: 1, v: [RIM, [274, 200], [236, 214], [180, 218], [158, 244], [160, 290], RIM, [150, 346]] },
  { n: 'Ferrule', k: 'dirt', w: 1.7, g: 0.12, sway: 1, roll: 1, v: ['East Shore Road', [628, 340], [560, 330], [510, 290], [430, 272], [410, 200], [440, 140], 'East Shore Road', [452, 65]] },
  // the short ones between things: along under the arches, through the gardens, and by the sea to either side of the quay
  { n: 'Arch Walk', k: 'gravel', w: 1.6, g: 0.1, v: [RIM, [-322, 62], [-290, 44], [-250, 20], [-205, 8], [-160, -8], [-118, -18], 'Station Road', [-94, -24]] },
  { n: 'Garden Path', k: 'gravel', w: 1.5, g: 0.1, sway: 1, v: ['Shed Lane', [166, 108], [150, 150], [126, 190], [98, 222], [84, 262], [66, 304], 'Harbor Street', [-6, 320]] },
  { n: 'Sea Wall', k: 'dirt', w: 1.7, g: 0.13, sway: 1, roll: 1, v: ['East Shore Road', [420, 432], [370, 476], [300, 500], [220, 516], [150, 500], [96, 462], [40, 430], 'Harbor Street', [-20, 404]] },
  { n: 'West Strand', k: 'dirt', w: 1.7, g: 0.13, sway: 1, roll: 1, v: ['Dish', [-252, 409], [-226, 452], [-172, 474], [-118, 462], [-70, 430], 'Harbor Street', [-20, 398]] },
];
const TURNR = { road: 12, gravel: 12, dirt: 7.5, rock: 9 };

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
  if (s.fixed) { PATHS.push({ ...s, line: s.fixed.map(p => p.slice(0, 2)), yy: s.fixed.map(p => p[2]), y: 0 }); continue; }
  const v = snapped(s.v);
  let line = smooth(curveThrough(v), 3, TURNR[s.k]);
  if (s.sway) line = smooth(sway(line, ...(s.roll ? [12, 45, true] : [4.2, 68])), 3, TURNR[s.k]);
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
  const at = p.fixed ? (t < 0.5 ? A : B) : [A[0] + rx * t, A[1] + rz * t], close = (l, k) => Math.hypot(l[k][0] - at[0], l[k][1] - at[1]) < Math.hypot(l[k - 1][0] - at[0], l[k - 1][1] - at[1]) ? k : k - 1;
  if (!p.fixed) p.line[close(p.line, i)] = [...at]; q.line[close(q.line, j)] = [...at];
  if (process.argv.includes('stat')) console.log('cross', p.n, '/', q.n, at.map(Math.round) + '');
  break;
}
// The long road's profile goes through the heights given with it, smoothly and never up: a curve that keeps its slopes between those either side (Fritsch and Carlson's).
for (const p of PATHS) if (p.run) {
  const s = cum(p.line), pts = p.y.map(([x, z, y]) => { let b = [1e9]; p.line.forEach((q, i) => { const m = Math.hypot(q[0] - x, q[1] - z); if (m < b[0]) b = [m, s[i]]; }); return [b[1], y]; });
  pts[0][0] = 0; pts.at(-1)[0] = s.at(-1);
  const n = pts.length, d = pts.slice(1).map((q, i) => (q[1] - pts[i][1]) / (q[0] - pts[i][0])), m = pts.map((_, i) => !i ? 0 : i === n - 1 ? d[n - 2] * 0.5 : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  p.yy = s.map(u => { let i = 1; while (i < n - 1 && pts[i][0] < u) i++; const [a, ya] = pts[i - 1], [b, yb] = pts[i], h = b - a, t = cl((u - a) / h, 0, 1), t2 = t * t, t3 = t2 * t; return ya * (2 * t3 - 3 * t2 + 1) + m[i - 1] * h * (t3 - 2 * t2 + t) + yb * (3 * t2 - 2 * t3) + m[i] * h * (t3 - t2); });
  for (let it = 0; it < 30; it++) p.yy = p.yy.map((q, i, y) => i && i < y.length - 1 ? (y[i - 1] + 2 * q + y[i + 1]) / 4 : q);
  p.s = s;
}
// Pistes: wide ways down with nothing growing in them. Each ends on The Rim or beside it, and its run-out is the fairway of a disc golf hole the rest of the year.
const PISTES = [
  { n: 'First Tracks', w: 12, y: [TOP - 0.4, 62.4], tables: [0.3, 0.55], v: [[-14, -590], [-52, -586], [-96, -560], [-128, -520], [-140, -470], [-142, -426], [-146, -392], [-120, -348], [-92, -336]] },
  { n: 'Corduroy', w: 14, y: [85.6, 21.5], tables: [0.34, 0.6], v: [[-344, -430], [-338, -384], [-314, -342], [-290, -298], [-272, -256], [-246, -222], [-206, -194]] },
  { n: 'East Wind', w: 13, y: [86.6, 14.2], waves: true, v: [[352, -436], [388, -400], [416, -360], [430, -310], [436, -254], [434, -196], [430, -140], [404, -84], [372, -46]] },
].map(p => {
  const line = resample(curveThrough(p.v), 4), s = cum(line), L = s.at(-1), g = u => 0.2 + 0.8 * ss((u - 8) / 22) * ss((L - 14 - u) / 62);
  let sum = 0; const f = s.map((u, i) => (i && (sum += (g(u) + g(s[i - 1])) / 2 * (u - s[i - 1])), sum));
  return { ...p, k: 'piste', line, yy: f.map(v => p.y[0] + (p.y[1] - p.y[0]) * v / sum) };
});
PATHS.unshift(...PISTES);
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
      const v = p.yy?.[i] ?? inSq(...q);
      if (v !== undefined) return v;
      let b = 3.2, h;
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const o of done.get(Math.floor(q[0] / 8) + a + ',' + (Math.floor(q[1] / 8) + c)) ?? []) { const d = Math.hypot(o[0] - q[0], o[1] - q[1]); if (d < b) [b, h] = [d, o[2]]; }
      return h;
    });
    y = p.yy ? [...p.yy] : held2(y, s, p.g, pin);
    if (pass === 5 && !p.yy) { let l = -1; pin.forEach((v, i) => { if (v === undefined) return; if (l >= 0 && i > l + 1 && Math.abs(v - pin[l]) > p.g * 1.1 * (s[i] - s[l])) tight.push(`${p.n} ${p.line[l].map(Math.round)} -> ${p.line[i].map(Math.round)} ${Math.round(s[i] - s[l])}m from ${pin[l].toFixed(0)} to ${v.toFixed(0)}: ${(100 * Math.abs(v - pin[l]) / (s[i] - s[l])).toFixed(0)}% (${100 * p.g}%)`); l = i; }); }
    p.line.forEach((q, i) => { const k = Math.floor(q[0] / 8) + ',' + Math.floor(q[1] / 8); done.has(k) ? done.get(k).push([...q, y[i]]) : done.set(k, [[...q, y[i]]]); });
    p.y = y; p.s = s;
    const R = p.w + (p.k === 'piste' ? 1 : p.yy ? 5 : 3.2), own = new Map();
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
    for (const [k, [d, v]] of own) { const w = p.k === 'piste' ? 0.06 : (p.yy ? 9 : 1) / (0.3 + d * d), o = sum.get(k) || [0, 0]; o[0] += v * w; o[1] += w; sum.set(k, o); }
  }
  for (const [k, o] of sum) if (!cons.has(k) && lakeD(X(k % N), X((k / N) | 0)) > 1) cons.set(k, o[0] / o[1]);
  fit(cons);
}
PATHS.splice(0, PISTES.length);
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

// The concrete, the long road and the rails.
const parks = PARKS.map(p => ({ ...p, y: SQ['park ' + p.n][4] }));
const lean = l => { const n = l.length, k = l.map((_, i) => { if (i < 1 || i > n - 2) return 0; const a = l[i - 1], b = l[i], c = l[i + 1], h0 = Math.atan2(b[0] - a[0], b[1] - a[1]), h1 = Math.atan2(c[0] - b[0], c[1] - b[1]); return Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)) / Math.hypot(c[0] - a[0], c[1] - a[1]) * 2; }); for (let r = 0; r < 10; r++) { const w = [...k]; for (let i = 1; i < n - 1; i++) k[i] = (w[i - 1] + 2 * w[i] + w[i + 1]) / 4; } return k.map(v => cl(v * 1.4, -0.06, 0.06)); };
const ways = PATHS.filter(p => p.run).map(p => { const k = lean(p.line); return { n: p.n, kind: 'road', half: p.w - 0.5, pts: p.line.flatMap((q, i) => [r2(q[0]), r2(q[1]), r3(p.yy[i]), r3(k[i])]) }; });
const LAID = createParks({ parks, ways });
const strip = p => { const w = i => p.w * (1 + 0.16 * Math.sin(i / 5) + 0.1 * Math.sin(i / 2.3 + 1)), n = p.line.length; return [...p.line.map((_, i) => aside(p.line, i, w(i))), ...p.line.map((_, i) => aside(p.line, n - 1 - i, -w(n + i)))]; };
const jibs = [];
for (const [k, p] of PISTES.entries()) {
  const S = cum(p.line), L = S.at(-1); let last = -60;
  for (let i = 10; i < p.line.length - 12; i++) {
    if (S[i] - last < 58 || p.tables?.some(t => Math.abs(S[i] - t * L) < 30)) continue;
    const boxed = (jibs.length + k) % 3 === 2, long = boxed ? 2 : 3, d = (jibs.length % 2 ? 1 : -1) * 5, a = aside(p.line, i, d), b = aside(p.line, i + long, d), up = 0.5, ya = at(H, ...a) + up, yb = at(H, ...b) + up;
    let ok = LAID.on(...a, 4) === null && LAID.on(...b, 4) === null; for (let t = -1; t <= 2; t += 0.1) { const x = mix(a[0], b[0], t), z = mix(a[1], b[1], t), g = mix(ya, yb, t) - at(H, x, z); if (offPath(x, z) < 3 || t >= 0 && t <= 1 && (g < 0.38 || g > 0.66)) ok = false; }
    if (ok) { jibs.push({ k: boxed ? 'ledge' : 'rail', n: p.n, w: boxed ? 0.6 : 0.06, a: [r2(a[0]), r3(ya), r2(a[1])], b: [r2(b[0]), r3(yb), r2(b[1])], h: up }); last = S[i]; }
  }
  if (process.argv.includes('stat')) { const y = p.line.map(q => at(H, ...q)), g = y.map((v, i) => i > 3 ? (y[i - 4] - v) / (S[i] - S[i - 4]) : 0); console.log('piste', p.n, Math.round(L) + 'm', Math.round(y[0]), 'to', Math.round(y.at(-1)), 'steepest', (100 * Math.max(...g)).toFixed(0) + '%', 'least', (100 * Math.min(...g)).toFixed(0) + '%'); }
}
const tables = PISTES.flatMap(p => { const S = cum(p.line); return (p.waves ? [0.36, 0.4, 0.44, 0.66, 0.7] : p.tables ?? []).map(t => { const i = S.findIndex(v => v >= t * S.at(-1)), a = p.line[i - 1], b = p.line[i + 1]; return [r1(p.line[i][0]), r1(p.line[i][1]), r3(Math.atan2(b[0] - a[0], b[1] - a[1])), ...(p.waves ? [7, 0.6, 'wave', 5] : [22, 1.4, 'table', 3.5])]; }); });
const rails = (() => { const l = resample(curveThrough(RAILWAY.v), 8), s = cum(l); return l.map((q, i) => [r2(q[0]), r2(q[1]), r3(mix(...RAILWAY.y, s[i] / s.at(-1)))]); })();
const railD = (x, z) => { let m = 1e9; for (let i = 1; i < rails.length; i++) m = Math.min(m, segD(x, z, rails[i - 1], rails[i])); return m; };
for (const p of PATHS) { let b = [1e9]; p.line.forEach(q => { const i = rails.reduce((k, r, j) => Math.hypot(r[0] - q[0], r[1] - q[1]) < Math.hypot(rails[k][0] - q[0], rails[k][1] - q[1]) ? j : k, 0), m = Math.hypot(rails[i][0] - q[0], rails[i][1] - q[1]); if (m < 6) b = Math.min(b[0] ?? 1e9, rails[i][2] - at(H, ...q)) < b[0] ? [rails[i][2] - at(H, ...q), q] : b; }); if (b[1]) console.log('the railway over', p.n, 'by', b[0].toFixed(1), 'm at', b[1].map(Math.round) + ''); }

// Disc golf, a hole at a time, each thrown from beside the gravel to beside the gravel, and what is waiting at the basket (docs/high-flange.md, "The chain").
const HOLES = [
  [by(RIM, 6, -9), by(RIM, 82, 11)],                          // under an arch of the railway; the paddock and the way up onto the rails lie past it
  [by(RIM, 186, -9), by(RIM, 256, 12)],                          // over the bend where Two Cross comes out of the woods
  [[-262, -243], [-212, -201]],                          // down the last of Corduroy: in January you ski it
  [by(RIM, 466, -10), [-26, -212]],                          // along under Three Cross to the gondola
  [[38, -284], [58, -206]],                          // up the gondola, and off the edge of the hill with the whole town below
  [by(RIM, 712, 10), by(RIM, 786, -11)],                          // from below The Pinch, the last hairpin of the long road
  [by(RIM, 976, 9), by(RIM, 1050, -12)],                          // the east side, the long road running alongside
  [by(RIM, 1176, 11), by(RIM, 1256, -11)],                          // round the end of the orchard, down to the allotments
  [[-344, 306], [-341, 219]],                          // over Tension Pond
];
// The places a scene is played: its middle and how far round it, what the camera looks at from there, and half the angle of its view. Nothing stands in one.
const STAGES = [
  ['The Axle', 0, 60, 15, [0, -560], 6], ['The platform with no number', 150, -33, 7, [620, 10], 5], ['Your shed', 214, 166, 9, [150, 420], 8], ['The top', 52, -606, 11, [110, 430], 8], ['Halfway', -12, -314, 8, [110, 160], 7],
  ['The quay', -20, 522, 14, [-20, 800], 30], ['Evening Field', -622, 58, 24, [-900, 75], 25], ['The paddock', -462, 2, 14, [-330, 60], 7], ['The pond', -330, 196, 7, [-430, 290], 10],
].map(([n, x, z, r, look, half]) => ({ n, x, z, r, look, half, far: Math.min(150, Math.hypot(look[0] - x, look[1] - z)) }));
const wedge = (s, grow = 0) => { const a = Math.atan2(s.look[1] - s.z, s.look[0] - s.x), h = s.half / D; return [[s.x - Math.cos(a) * grow, s.z - Math.sin(a) * grow], ...[-1, -0.5, 0, 0.5, 1].map(k => [s.x + Math.cos(a + h * k) * (s.far + grow), s.z + Math.sin(a + h * k) * (s.far + grow)])]; };
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const polyD = (x, z, p) => inPoly(x, z, p) ? 0 : Math.min(...p.map((a, i) => segD(x, z, a, p[(i + 1) % p.length])));
const staged = (x, z, pad = 0) => STAGES.find(s => Math.hypot(x - s.x, z - s.z) < s.r + pad || polyD(x, z, wedge(s)) < pad);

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
  let R = 893 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
  for (; R > 60; R -= 1.5) if (at(H, Math.cos(a) * R, Math.sin(a) * R) > 0) break;
  ring.push([Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5)]);
}
const E1 = HALF + 2, w0 = ring[0], sea = [[-E1, -E1], [-E1, w0[1]], ...ring, [-E1, w0[1] + 0.01], [-E1, E1], [E1, E1], [E1, -E1]];
const blob = (x, z, a, b = a, k = 0) => Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * 6.283, q = 1 + 0.13 * Math.sin(3 * t + k) + 0.08 * Math.sin(5 * t + 2 * k); return [x + Math.cos(t) * a * q, z + Math.sin(t) * b * q]; });
// ---------- buildings ----------
const own = (kind, x, z, [fx, fz], more = {}) => { const { w, d, h } = OWN_SIZES[kind]; return { x: r1(x), z: r1(z), w: fx ? d : w, d: fx ? w : d, h, own: kind, face: [fx, fz], roof: 'gable', color: 0xd9d2c0, ...more, ...(more.color !== undefined && { tint: more.color }) }; };
const N1 = [0, -1], S1 = [0, 1], E1a = [1, 0], W1 = [-1, 0];
const BUILDINGS = [
  own('shopwood', -14, 16, S1, { sign: 'High Flange Bike Co-op', color: 0x3f7d78, seed: 3 }),
  own('shopwood', 12, 16, S1, { sign: 'Cup & Saucer', color: 0xe0a04a, seed: 8 }),
  own('shopbrick', 48, 44, W1, { sign: 'Three Cross Cycles', color: 0xb0583c, seed: 5 }),
  { x: 230, z: 174, w: 8, d: 8, h: 4, color: 0xb5533c, roof: 'gable', front: { house: 1 } },
  own('station', 44, -13, N1, { sign: 'High Flange' }),
];
const HOUSE = ['cottage', 'cape', 'saltbox', 'foursquare', 'cottage', 'farmhouse', 'cape', 'duplex'], PAINT = [0xf0d9a8, 0xe8b8a0, 0xa8c8c0, 0xf0ead8, 0xc8d0a0, 0xe0c0c8, 0x9fc0d8, 0xf0c890];
const parkOut = (x, z) => Math.min(...LAID.parks.map(p => LAID.slabGap(p, ...LAID.local(p, x, z))));
const free = b => {
  for (let u = -1; u <= 1; u += 0.5) for (let v = -1; v <= 1; v += 0.5) { const x = b.x + u * (b.w / 2 + 1), z = b.z + v * (b.d / 2 + 1); if (offPath(x, z) < 2.6 || parkOut(x, z) < 3 || LAID.on(x, z, 3) || lakeD(x, z) < 1.2 || railD(x, z) < 5.5 || staged(x, z, 1.5) || HOLES.some(h => segD(x, z, ...h) < 11)) return false; }
  const ys = [-1, 1].flatMap(u => [-1, 1].map(v => at(H, b.x + u * b.w / 2, b.z + v * b.d / 2))); if (Math.max(...ys) - Math.min(...ys) > 2.4 || Math.min(...ys) < 1.6) return false;
  return !BUILDINGS.some(o => Math.abs(o.x - b.x) < (o.w + b.w) / 2 + (o.own?.startsWith('shop') && b.own?.startsWith('shop') ? 0.9 : 4) && Math.abs(o.z - b.z) < (o.d + b.d) / 2 + (o.own?.startsWith('shop') && b.own?.startsWith('shop') ? 0.9 : 4)) && LIFTS.every(l => [l.from, l.to].every(q => Math.hypot(q[0] - b.x, q[1] - b.z) > 26) && segD(b.x, b.z, l.from, l.to) > 9) && Object.entries(SQ).every(([k, q]) => ['town', 'shed', 'quay', 'garden'].includes(k) || k.startsWith('park') || Math.hypot(q[0] - b.x, q[1] - b.z) > 22);
};
const shop = (kind, x, z, face, sign, color, seed) => { const b = own(kind, x, z, face, { sign, ...(color && { color }), seed }); if (free(b)) BUILDINGS.push(b); else console.log('no room for', sign); };
// The Axle's shops, looking in on the square; then down Harbor Street to the water.
shop('shopwood', 34, 14, S1, 'Post Office', 0xe8e2d0, 30); shop('shopwood', 48, 30.4, W1, 'Pawl & Ratchet Market', 0xe8d9a8, 17);
shop('shopbrick', 48, 76, W1, 'Second Story Books', 0, 71); shop('shopbrick', 48, 88, W1, 'B-Side Records', 0, 53); shop('shopwood', 35, 105, N1, 'Lock Ring Bakery', 0xe07a5a, 37); shop('shopbrick', 23, 106, N1, 'Nuts & Bolts Hardware', 0, 43);
shop('shopwood', -14, 105, N1, 'Tall Flange Tailor', 0x8fb06a, 25); shop('shopbrick', -26, 106, N1, 'Spoke Card Stationery', 0, 14); shop('shopwood', -38, 105, N1, 'The Loose Cone', 0x4a5a4a, 9); shop('shopbrick', -49, 88, E1a, 'Threadless', 0, 33); shop('shopwood', -48, 34, E1a, 'Freewheel Flowers', 0xd9604c, 41);
shop('shopwood', -49, 48, E1a, 'Grease & Greens', 0x5f9fb0, 21); shop('shopbrick', -1, 15.5, S1, 'Rialto', 0, 59);
for (const [i, [sign, color]] of [['Kick Push Boards', 0xb36aa8], ['Dry Lube Bar', 0], ['Fish & Chainrings', 0x5f9fb0], ['Salt & Spokes', 0xe0a04a], ['Net Loft', 0x7d8a8c], ['Harbor Tackle', 0xc9b27a], ['Half Step Shoes', 0], ['Slack Tide Coffee', 0xd8503a]].entries()) {
  const p = path('Harbor Street'), S = cum(p.line);
  for (let s = 58 + i * 42; s < S.at(-1) - 20; s += 6) { const k = S.findIndex(v => v >= s), side = i % 2 ? 1 : -1, q = aside(p.line, k, side * (p.w + 3 + 5)), b = own(color ? 'shopwood' : 'shopbrick', ...q, side > 0 ? E1a : W1, { sign, ...(color && { color }), seed: 90 + i * 7 }), c = aside(p.line, k, 0); b.face = [Math.sign(c[0] - q[0]), 0]; if (free(b)) { BUILDINGS.push(b); break; } }
}
let homes = 0;
const street = (nm, from, to, step, sides = [1, -1], back = 6.3) => {
  const p = path(nm), S = cum(p.line);
  for (const side of sides) for (let s = from + (side < 0 ? step / 2 : 0); s < Math.min(to, S.at(-1) - 6); s += step) {
    const i = S.findIndex(v => v >= s); if (i < 1) continue;
    const a = p.line[i - 1], b = p.line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * side, nz = (b[0] - a[0]) / L * side, kind = HOUSE[(homes * 5 + 2) % HOUSE.length], off = p.w + back + OWN_SIZES[kind].d / 2;
    const q = own(kind, b[0] + nx * off, b[1] + nz * off, Math.abs(nx) > Math.abs(nz) ? [-Math.sign(nx), 0] : [0, -Math.sign(nz)], { color: PAINT[(homes * 3) % PAINT.length], seed: 11 + homes * 7 });
    if (free(q) && Math.abs(at(H, q.x, q.z) - at(H, b[0], b[1])) < 1.5) { BUILDINGS.push(q); homes++; }
  }
};
street('West Street', 40, 215, 27); street('Shed Lane', 44, 190, 27); street('Station Road', 40, 200, 40); street('Harbor Street', 60, 330, 44); street(LONG, 2060, 2400, 74, [1, -1], 9); street('East Shore Road', 80, 800, 210, [1, -1], 9); street(RIM, 1010, 1900, 190, [1, -1], 10);
const sited = (x, z, make) => { let best = null; for (let r = 0; r < 60; r += 3) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = make(x + Math.cos(a) * r, z + Math.sin(a) * r); if (!free(q)) continue; const g = Math.hypot(at(H, q.x + 4, q.z) - at(H, q.x - 4, q.z), at(H, q.x, q.z + 4) - at(H, q.x, q.z - 4)), v = r + 14 * g; if (!best || v < best[0]) best = [v, q]; } BUILDINGS.push(best[1]); return best[1]; };
const barn = sited(-430, -34, (x, z) => own('barn', x, z, S1, { color: 0x9c3f32, seed: 5 }));
const hut = sited(-84, -308, (x, z) => own('lifthut', x, z, S1, { color: 0x4f7d86 })), kiosk = sited(-566, 92, (x, z) => own('shopwood', x, z, W1, { sign: 'Sundown Kiosk', color: 0xe8a04a, seed: 77 })), boat = sited(52, 470, (x, z) => own('shopwood', x, z, S1, { sign: 'Quay Garage Sale', color: 0xe0b080, seed: 83 }));
const sheds = [hut, kiosk, boat].map(b => { BUILDINGS.splice(BUILDINGS.indexOf(b), 1); const { x, z, ...rest } = b; return { x, z, own: rest }; });
console.log(BUILDINGS.length, 'buildings,', homes, 'of them houses');
// Every building stands on a level pad, its own height, easing back into the land over 5 m but never under a road.
const pads = new Map();
for (const b of [...BUILDINGS, hut, kiosk, boat, { x: -168, z: 60, w: 8, d: 6 }]) {   // (the last is where the framebuilder's shed comes to stand)
  const hx = b.w / 2 + 3.2, hz = b.d / 2 + 3.2, y = Math.round((at(H, b.x, b.z) - lo) * 10), out = 5;
  for (let j = Math.ceil((b.z - hz - out + HALF) / 2); j <= (b.z + hz + out + HALF) / 2; j++) for (let i = Math.ceil((b.x - hx - out + HALF) / 2); i <= (b.x + hx + out + HALF) / 2; i++) {
    const x = i * 2 - HALF, z = j * 2 - HALF, d = Math.hypot(Math.max(0, Math.abs(x - b.x) - hx), Math.max(0, Math.abs(z - b.z) - hz)), w = d ? (1 - ss(d / out)) ** 2 : 1e4, o = pads.get(j * n + i) ?? [0, 0, 0];
    pads.set(j * n + i, [o[0] + w, o[1] + w * y, Math.max(o[2], d ? 1 - ss(d / out) : 1)]);
  }
}
for (const [k, [w, y, level]] of pads) if (w > 0) { const m = level * ss((offPath((k % n) * 2 - HALF, Math.floor(k / n) * 2 - HALF) - 0.3) / 1.6); dm[k] = Math.round(dm[k] * (1 - m) + y / w * m); }
// Two gullies for the bridges of src/crossings.js to go over: [x, z, heading of the bridge, half as long as the gully is wide, half its length, metres deep].
for (const [gx, gz, a, across, along, deep] of [[-200, -344, 1.178, 14.5, 24, 5], [-480, 80, 1.178, 13.5, 22, 5]]) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
  const dx = i * 2 - HALF - gx, dz = j * 2 - HALF - gz; if (Math.hypot(dx, dz) > along + across) continue;
  const u = dx * Math.sin(a) + dz * Math.cos(a), v = dx * Math.cos(a) - dz * Math.sin(a), q = (1 - ss(Math.abs(u) / across)) * (1 - ss(Math.abs(v) / along) ** 2) * ss((offPath(gx + dx, gz + dz) - 1) / 7);
  dm[j * n + i] -= Math.round(deep * 10 * q);
}
const berms = [], jumps = [];
for (const [i, p] of PATHS.entries()) if (p.park) {
  const P = bikePark(p.line, p.park, { hAt: (x, z) => at(H, x, z), wetAt, rand: dice(700 + i) });
  berms.push(...P.berms); jumps.push(...P.jumps.map(([x, z, ...r]) => [r1(x), r1(z), ...r.map(v => (typeof v === 'number' ? r3(v) : v))]));
  console.log(p.n, P.berms.length, 'berms', P.jumps.length, 'jumps');
}
jumps.push(...tables);
const fairway = ([a, b], w = 9) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, q = (u, v) => [a[0] + ux * u - uz * v, a[1] + uz * u + ux * v]; return [q(-5, -4), q(L * 0.4, -w), q(L + 4, -w * 1.15), q(L + 11, 0), q(L + 4, w * 1.15), q(L * 0.4, w), q(-5, 4)]; };
const open = [
  ...PISTES.map(p => ({ t: 'meadow', n: p.n, p: strip(p) })), ...HOLES.map((h, i) => ({ t: 'meadow', n: `Hole ${i + 1}`, p: fairway(h) })), ...STAGES.flatMap(s => [{ t: 'meadow', n: s.n, p: wedge(s, 4) }, { t: 'meadow', n: s.n, p: blob(s.x, s.z, s.r + 3) }]),
  { t: 'meadow', n: 'The Axle', p: blob(0, 60, 60, 56, 2) }, { t: 'meadow', n: 'the top', p: blob(8, -594, 74, 38, 2) }, { t: 'sparse', n: 'the top', p: blob(20, -540, 170, 90, 5) }, { t: 'meadow', n: 'Halfway', p: blob(-58, -334, 54, 36, 1) },
  { t: 'meadow', n: 'Evening Field', p: blob(-640, 70, 96, 84, 4) }, { t: 'meadow', n: 'the paddock', p: blob(-452, 6, 56, 40, 3) }, { t: 'meadow', n: 'the orchard', p: blob(190, 252, 72, 46, 2) }, { t: 'sparse', n: 'the town', p: blob(0, 90, 250, 230, 1) },
  { t: 'sparse', n: 'the west side', p: blob(-330, 130, 170, 190, 3) }, { t: 'sparse', n: 'the east shore', p: blob(520, 250, 200, 220, 2) }, { t: 'sparse', n: 'the pinch', p: blob(210, -150, 120, 80, 2) }, { t: 'meadow', n: 'the foot of East Wind', p: blob(388, -62, 44, 34, 4) },
];
// ---------- planted: maples round the square and down the streets, an orchard in rows, willows by the water, a few pines to frame a view ----------
const stops = [...HOLES.flat(), [-42, 96]];
const trees = [], put = (x, z, size, kind) => { if (offPath(x, z) > 2.4 && parkOut(x, z) > 2 && !LAID.on(x, z, 2) && lakeD(x, z) > 1.12 && railD(x, z) > 5 && at(H, x, z) > 1.4 && !staged(x, z, 3) && HOLES.every(h => segD(x, z, ...h) > 8.5) && LIFTS.every(l => segD(x, z, l.from, l.to) > 7 && [l.from, l.to].every(q => Math.hypot(q[0] - x, q[1] - z) > 15)) && !PISTES.some(p => p.line.some(q => Math.hypot(q[0] - x, q[1] - z) < p.w + 4)) && ![...BUILDINGS, hut, kiosk, boat].some(b => Math.abs(b.x - x) < b.w / 2 + 3.2 && Math.abs(b.z - z) < b.d / 2 + 3.2) && Math.max(Math.abs(x) - 28, Math.abs(z - 60) - 25) > 0 && !(Math.abs(x - 44) < 24 && Math.abs(z + 10) < 14) && trees.every(t => Math.hypot(t[0] - x, t[1] - z) > 4)) trees.push([r1(x), r1(z), r2(size), kind]); };
const lined = (nm, step, off, from = 8, to = 1e9, kind = 1) => { const p = path(nm), S = cum(p.line); for (let s = from; s < Math.min(to, S.at(-1) - 8); s += step) { const i = S.findIndex(v => v >= s); for (const k of [-1, 1]) put(...aside(p.line, i, (p.w + off) * k), 0.85 + 0.35 * hash(i, k + 5), kind); } };
lined('West Street', 17, 2.7, 34); lined('Shed Lane', 18, 2.7, 30); lined('Harbor Street', 19, 2.7, 26); lined('Station Road', 24, 2.9, 30); lined(LONG, 26, 5, 1900, 2380); lined(RIM, 34, 3.4, 20, 1980);
for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) if (hash(i, j + 40) > 0.08) put(176 + i * 8 + j * 1.6, 230 + j * 8.4 - i * 0.6, 0.62 + 0.16 * hash(i, j + 3), 1);     // the orchard
for (let k = 0; k < 40; k++) { const l = LAKES[k % 3], a = k * 2.4, q = lk(l.n, a * D, 5 + 9 * hash(k, 61)); put(...q, 0.8 + 0.5 * hash(k, 62), 1); }
// ---------- what stands about ----------
const stood = (kind, x, z, a = 0, o = {}) => [kind, r1(x), r1(z), r2(a), o], drift = ([x, z], r, i) => stood('flowerDrift', x, z, 0, { r, n: Math.round(r * 20), seed: i + 1 });
const facing = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const beside = HOLES.map(([a, b], i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = i % 2 ? 1 : -1; return [b[0] - (b[1] - a[1]) / L * 7.5 * s + (b[0] - a[0]) / L * 5, b[1] + (b[0] - a[0]) / L * 7.5 * s + (b[1] - a[1]) / L * 5]; });
const room = (x, z, r) => offPath(x, z) > r && parkOut(x, z) > r && !LAID.on(x, z, r) && lakeD(x, z) > 1.1 && railD(x, z) > r + 2 && !staged(x, z, r) && HOLES.every(h => segD(x, z, ...h) > r + 2.5) && ![...BUILDINGS, hut, kiosk, boat].some(b => Math.abs(b.x - x) < b.w / 2 + r && Math.abs(b.z - z) < b.d / 2 + r) && !LIFTS.some(l => segD(x, z, l.from, l.to) < r + 3) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < r + 1.4);
const PIECES = [stood('square', 0, 60)];
const place = (r, ...p) => { const q = stood(...p); for (let k = 0; k < 90; k++) { const a = k * 2.4, d = 1.5 * Math.sqrt(k), x = q[1] + Math.cos(a) * d, z = q[2] + Math.sin(a) * d; if (room(x, z, r) && !PIECES.some(o => o[0] !== 'flowerDrift' && o[1] && Math.hypot(o[1] - x, o[2] - z) < r + 3.5)) { q[1] = r1(x); q[2] = r1(z); PIECES.push(q); return q; } } console.log('no room to stand', p[0], 'at', p[1], p[2]); return null; };
// The kendama tree: a great oak at the end of the square, where West Street comes in; and what waits at each basket.
const solidAs = (q, w, d) => q && (q[4].solids = [[q[1], q[2], w, d, q[3]]]);
{ const q = place(4, 'greatOak', -66, 100, 1, { size: 0.95, seed: 3 }); solidAs(q, 1.35, 1.35); }
for (const [x, z, yaw, size, seed] of [[-300, -62, 2.2, 1.05, 5], [292, 128, 0.4, 1, 8], [-590, 120, 4.4, 1.15, 12], [64, -222, 1.2, 0.9, 15]]) { const q = place(5, 'greatOak', x, z, yaw, { size, seed }); solidAs(q, 1.4 * size, 1.4 * size); }
for (const i of [0, 3, 5, 7]) { const q = place(2.4, 'picnicTable', ...beside[i], i); solidAs(q, 1.9, 1.7); }
place(8, 'gardenPlots', 122, 262, facing([122, 262], [150, 300])); place(8, 'gardenPlots', 104, 280, facing([104, 280], [120, 330]));
place(4, 'sundownBench', -604, 24, -Math.PI / 2); place(6, 'hotSpring', -300, -392, 2.6); place(5, 'bigSwing', -30, -560, 0); place(3.5, 'musicMill', -250, -330, 1.2);
place(4, 'overlook', 30, -574, 0.12); place(4, 'overlook', 40, -276, 0.2);
place(3, 'topFlags', -16, -612, 0.35, { wide: 8 }); place(8, 'kites', -640, 118, -0.6, { n: 5, seed: 4 });
PIECES.push(stood('bellFence', 0, 0, 0, { along: RIM, from: 880, side: 1 }));
{ const a = lk('Tension Pond', 0, 1.5), q = stood('lakeDock', ...a, facing(a, [-388, 262]), { length: 11 }); PIECES.push(q); }
for (const [x, z, a, seed] of [[-470, -44, 0.7, 11], [-416, 0, 2.1, 12], [-420, 74, 0.2, 13]]) place(4, 'hayBales', x, z, a, { n: 5, seed });
for (const [x, z, w] of [[-270, -160, 2.4], [-338, -120, 2], [130, -176, 2.6], [240, -40, 2.2], [40, -612, 2], [-90, -596, 2.4], [-306, 340, 2.2], [420, -96, 2.3]]) { const i = PIECES.length; place(w + 1.6, 'boulders', x, z, i, { seed: i % 9 + 2, at: [[0, 0, w], [w * 0.85, 0.5, w * 0.55], [-w * 0.6, w * 0.6, w * 0.4]] }); solidAs(PIECES.length > i ? PIECES.at(-1) : null, w * 0.8, w * 0.7); }
// Flowers down the sides of the fairways and wherever you stop.
[...HOLES.flatMap(h => [0.3, 0.75].map((t, k) => { const L = Math.hypot(h[1][0] - h[0][0], h[1][1] - h[0][1]), s = k ? 1 : -1; return [[mix(h[0][0], h[1][0], t) - (h[1][1] - h[0][1]) / L * 7 * s, mix(h[0][1], h[1][1], t) + (h[1][0] - h[0][0]) / L * 7 * s], 6]; })),
  ...[[-600, 30, 14], [-660, 100, 13], [-640, 20, 12], [-450, 20, 9], [214, 262, 10], [180, 290, 9], [-20, -620, 9], [40, -560, 8], [-70, 124, 7], [388, -60, 11], [560, 240, 12], [-250, 300, 9]].map(([x, z, r]) => [[x, z], r])].forEach(([q, r], i) => { if (offPath(...q) > r * 0.45 && !LAID.on(...q, r) && parkOut(...q) > r * 0.6 && lakeD(...q) > 1.15) PIECES.push(drift(q, r, i)); });
// Fences: the paddock's, and dry stone walls along the gravel where the fields are.
const along = (kind, nm, a, b, off) => {
  const p = path(nm), S = cum(p.line), out = [[]];
  for (let i = 1; i < p.line.length - 1; i++) { if (S[i] < a || S[i] > b) continue; const [x, z] = aside(p.line, i, off), bad = PATHS.some(q => q.line.some(u => Math.hypot(u[0] - x, u[1] - z) < q.w + (q === p ? 0.8 : 4))) || !room(x, z, 0.9) || HOLES.some(h => segD(x, z, ...h) < 9) || PIECES.some(o => o[1] && o[0] !== 'flowerDrift' && Math.hypot(o[1] - x, o[2] - z) < 7) || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.2); if (bad) { if (out.at(-1).length) out.push([]); } else if (!(out.at(-1).length && Math.hypot(out.at(-1).at(-1)[0] - x, out.at(-1).at(-1)[1] - z) < 4)) out.at(-1).push([r1(x), r1(z)]); }
  return out.filter(l => l.length > 3).map((points, k) => [kind, 0, 0, 0, { points, seed: 5 + k * 3 + Math.round(a) }]);
};
PIECES.push(...along('splitRail', 'Evening Road', 20, 170, -5), ...along('stoneWall', RIM, 860, 1000, -6), ...along('stoneWall', RIM, 1120, 1240, 6), ...along('stoneWall', RIM, 1480, 1640, -6), ...along('splitRail', 'The Ramp', 8, 90, -3.4), ...along('stoneWall', 'East Shore Road', 120, 330, 5), ...along('splitRail', 'East Shore Road', 420, 640, -5), ...along('stoneWall', 'West Street', 212, 250, 6));
// The front yards (src/homeYards.js), a stretch of street to a piece.
const HOMEY = /^(home|foursquare|cape|duplex|saltbox|cottage|tripledecker(_l)?)$/, yawOf = ([x, z]) => r3(Math.atan2(x, z));
for (const [i, here] of [b => b.x < -60, b => b.x >= -60 && b.x < 60, b => b.x >= 60 && b.x < 300, b => b.x >= 300].entries()) { const lots = BUILDINGS.filter(b => here(b) && HOMEY.test(b.own)); if (lots.length) PIECES.push(['yards', r1(lots.reduce((s, b) => s + b.x, 0) / lots.length), r1(lots.reduce((s, b) => s + b.z, 0) / lots.length), 0, { lots: lots.map((b, k) => [b.x, b.z, yawOf(b.face), b.own, k + 1 + i * 5]) }]); }
console.log(PIECES.length, 'pieces', trees.length, 'trees planted');
const sq = k => [SQ[k][0], SQ[k][1]], coop = BUILDINGS[0], named = s => BUILDINGS.findIndex(b => b.sign === s), low = v => r3(v - lo);
const places = {
  town: [0, 60], townFlat: 20, snug: 0.8, mud: 0.015, pads: true, lowLifts: true, buildings: BUILDINGS, pieces: PIECES,
  parks: { jibs: jibs.map(j => ({ ...j, a: [j.a[0], low(j.a[1]), j.a[2]], b: [j.b[0], low(j.b[1]), j.b[2]] })), parks: parks.map(p => ({ ...p, y: low(p.y) })), ways: ways.map(w => ({ ...w, pts: w.pts.map((v, i) => i % 4 === 2 ? low(v) : v) })) },
  pistes: PISTES.map(p => ({ n: p.n, w: p.w, pts: f(p.line) })), viaduct: { line: rails.map(([x, z, y]) => [x, z, low(y)]), platform: [44, -39, 15] },
  holes: HOLES, stages: STAGES.map(s => ({ ...s, far: r1(s.far) })), standsNear: [by(RIM, 130, -14), by(RIM, 830, 12), by(RIM, 1560, -14), by('East Shore Road', 420, 10), by('Dish', 380, 10)], rangeNear: by(RIM, 300, -12),
  quiet: [...STAGES.map(s => [s.x, s.z, s.r]), ...HOLES.flatMap(h => [[...h[0], 3], [...h[1], 3]])], bare: PIECES.flatMap(p => p[0] === 'greatOak' ? [[p[1], p[2], 9]] : ['boulders', 'picnicTable', 'topFlags', 'overlook', 'hayBales'].includes(p[0]) ? [[p[1], p[2], 4]] : p[4]?.points ? p[4].points.map(([x, z]) => [x, z, 2.2]) : []),
  coop: { name: 'High Flange Bike Co-op', x: coop.x, z: r1(coop.z + 6.6), door: [coop.x, r1(coop.z + 4.5)], face: S1, sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'Three Cross Cycles', framebuilder: 'Low Flange Frames', framesNear: [-120, 60], bar: 'The Loose Cone', barNear: [-70, 130], innNear: sq('inn'), golfNear: [70, 380],
  store: 'Pawl & Ratchet Market', storeAt: named('Pawl & Ratchet Market'), post: 'High Flange Post Office', postAt: named('Post Office'),
  sheds: [['Halfway Hut', hut.x, hut.z, false, ['tyres', 'brakes'], true, false, sheds[0].own], ['Sundown Kiosk', kiosk.x, kiosk.z, false, ['bars', 'grips'], false, true, sheds[1].own], ['Quay Garage Sale', boat.x, boat.z, false, ['hubs', 'drivetrain'], false, true, sheds[2].own], ['Tarn Shed', -318, -262, true, ['frame', 'saddle']]],
  spawn: { x: 0, z: 27, heading: Math.PI / 2 },
  station: { name: 'Axle Station', x: 44, z: -22, facing: Math.PI, depot: true, own: true },
  lifts: LIFTS.map(l => ({ name: l.n, from: l.from, to: l.to, top: l.top, ...(l.kind && { kind: l.kind }) })),
  helipad: { name: 'Quick Release Pad', x: SQ.heli[0], z: SQ.heli[1] }, gliders: [{ name: 'West Shoulder Launch', x: -362, z: -440 }, { name: 'East Shoulder Launch', x: 362, z: -440 }],
  canoes: [{ n: 'Tension Pond', ...(([x, z]) => ({ x: r1(x), z: r1(z) }))(lk('Tension Pond', 30, 3)) }],
  courseNear: HOLES[0][0].concat(100), hushed: [[0, 80, 190], [226, 164, 80], [-196, 216, 60], [-112, 262, 40], [-20, 506, 90], [-172, -27, 50], [-60, -334, 70], [8, -592, 60]],
  sprints: [['Three Cross', 26], ['Two Cross', 26], ['Radial', 26], ['Loose Spoke', 24], ['Off Center', 24], ['Dish', 22], ['Back of the Hub', 22], ['Ferrule', 22], [RIM, 30], ['East Shore Road', 28]],
  sights: [
    ['cairn', 'The Hub Shell', -14, -596, 0, 'Every way down starts within a stone’s throw of this. Somebody has counted, and thrown the stones.'],
    ['bench', 'Halfway Bench', -22, -300, 0.2, 'Three chairs out, one gondola in. Nobody has ever decided quickly.', { low: 1 }],
    ['anchor', 'Quay Anchor', 40, 540, 0, 'It used to hold a ferry. Now it holds a rail stand and a grudge.', { low: 1 }],
    ['signpost', 'The Nine Arms', -58, 30, 0, 'Nine arms, nine places. The paint on one of them is newer than the rest.'],
    ['picnic', 'Orchard Table', 170, 224, 0, 'Windfalls are free. The ladder is not.', { low: 1 }],
    ['stones', 'The Loose Bearings', 640, 190, 0, 'Eleven round stones. There ought to be twelve.'],
    ['lantern', 'Tarn Lantern', -224, -350, 0, 'Lit every evening by somebody nobody has met.', { low: 1 }],
  ].map(([k, nm, x, z, a, say, more]) => ({ k, n: nm, x, z, a: r2(a), say, ...more })),
  lamps: [], mown: [[0, 60, 60], [226, 164, 26], [-196, 216, 44], [-112, 262, 26], ...HOLES.flatMap(([a, b]) => [0, 0.25, 0.5, 0.75, 1].map(t => [r1(mix(a[0], b[0], t)), r1(mix(a[1], b[1], t)), 9]))], hides: [[-22, 4, 'behind the co-op'], [48, 60, 'by the bookshop']],
};
const MAPLE = [0xe0662a, 0xe8892c, 0xd0432e, 0xf0b040, 0xe8a030, 0xc93a2a, 0xb8b040];
const biomes = [
  { n: 'Hub woods', x: 0, z: 0, rx: 1500, rz: 1500, edge: 0.1, needles: [0x3a5f3c, 0x44683e], summer: [0x4f7f3a, 0x5d8f42, 0x6f9c4a], autumn: MAPLE, grass: 0x7fa04e, floor: 0x7a6238, bush: 0x6f7a40 },
  { n: 'The Hill', flora: 'sierra', x: 0, z: -540, rx: 560, rz: 250, edge: 0.3, needles: [0x2c5244, 0x355e4a, 0x27493e], summer: [0x7d9a48, 0x88a552], autumn: [0xf0b432, 0x3a6a4a, 0xe8a024], tall: 1.15, wide: 0.8, grass: 0x8aa052, floor: 0x6a6040, bush: 0x7a7a40 },
  { n: 'Birches', flora: 'birches', x: -210, z: -230, rx: 170, rz: 80, edge: 0.35, summer: [0x8fb858, 0xa4c464], autumn: [0xf0c040, 0xe8b030, 0xf4d060], tall: 1.1, wide: 0.8, grass: 0x92a452, floor: 0xa08a44, bush: 0x90963f },
  { n: 'Evening Field', flora: 'prairie', x: -620, z: 70, rx: 200, rz: 170, edge: 0.3, summer: [0x6f8f42], autumn: [0xe89a30, 0xd97a2c], wide: 1.3, grass: 0xd8b256, floor: 0xb08a4a, bush: 0xa88a48 },
  { n: 'Orchards', x: 190, z: 262, rx: 170, rz: 130, edge: 0.25, gravel: 0xe6dfca, summer: [0x6f9c44, 0x7fa84c], autumn: [0xd9a23c, 0xc8602e, 0xb8b048], wide: 1.2, grass: 0x8fb052, floor: 0x9a7a44, bush: 0x8a8a44 },
  { n: 'East shore', flora: 'bluff', x: 620, z: 220, rx: 220, rz: 330, edge: 0.35, gravel: 0xe6dfca, needles: [0x44684a, 0x4f7250], summer: [0x6f8f58], tall: 0.75, wide: 1.2, grass: 0xb8b468, floor: 0xa08a58, bush: 0x7a8a52 },
];
// The whole island this much taller than all of the above draws it (Finn, 2026-12-29: "maybe make high flange steeper? and scale it all to that?"): the land and the water by `steeper`, and here
// whatever has its height written down. toproads.py and plateaus.js hold the same number.
const TALL = 1.5, up = v => +(v * TALL).toFixed(3);
places.parks.jibs?.forEach(j => { j.a[1] = up(j.a[1]); j.b[1] = up(j.b[1]); }); places.parks.parks?.forEach(p => { p.y = up(p.y); });
places.parks.ways?.forEach(w => { for (let i = 2; i < w.pts.length; i += 4) w.pts[i] = up(w.pts[i]); }); places.viaduct.line = places.viaduct.line.map(([x, z, y]) => [x, z, up(y)]);
const out = {
  ledge: { hex: 0x8a8578, from: 0.85, to: 1.8 }, verge: 0.22, name: NAME, size: SIZE, cell: FINE, base: r2(lo), steeper: TALL, height: Buffer.from(dm.buffer).toString('base64'),
  paths: PATHS.map(p => ({ k: p.k, w: p.w, n: p.n, p: f(p.line), ...((p.park || p.k === 'gravel') && { c: 1 }) })),
  water: [...LAKES.map(l => ({ n: l.n, y: r2(l.y - lo), p: f(lakePoly(l)) })), { n: 'the Sound', y: r2(-lo), p: f(sea), deep: true }],
  open: open.map(o => ({ ...o, p: f(o.p) })), jumps, berms, biomes, rocks: [], trees, places, credit: 'High Flange is made up.',
};
writeFileSync(new URL('../src/highflange.js', import.meta.url), '// Generated by tools/build_highflange.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
console.log('berms', berms.length, 'jumps', jumps.length, 'lowest', lo, 'trees', trees.length, 'MB', (JSON.stringify(out).length / 1e6).toFixed(2));
