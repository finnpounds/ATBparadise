// Builds src/wheelhouse.js, Wrenchberg: the bike town (Finn, 2026-12-22: "an absolute bike utopia. Like a little downtown
// city"), the island between Starling and Four Winds. Run: node tools/build_wheelhouse.mjs (under a minute; `stat` also prints each trail).
//
// The other maps' land came first and the lifts were fitted to it. This one is the other way round: the level squares come first (SQ:
// the plaza, every lift station, the junctions where lifts fork), then the lifts, then trails routed to hold a grade (SPEC), and the
// ground is fitted to all of them at once. Hills only to the north and the south, a flat, rolling middle, seven lakes and ponds, and a
// little hill on an island in the big one with four ways down (Finn: "a nice, chill, rolling situation ... I don't want to go full 180").
// Everything is in metres, x east and z south. Same output as the other generators (world.js reads it).
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';
import { NEW_LAKES, BOGS, CHANNELS, BOATS, CARRY, ISLETS, NECKS, RELAID, MORE, NEW_LIFTS, ROADS, KEEP_DRY, GONE } from './wheelhouse_water.mjs';
const HALF = 900,
  CELL = 4,
  N = (2 * HALF) / CELL + 1,
  C = [-60, 0];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  ss = t => {
    t = cl(t, 0, 1);
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, t) => a + (b - a) * t;
const curve = (k, v) => {
  if (v <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (v <= k[i][0]) return mix(k[i - 1][1], k[i][1], ss((v - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k.at(-1)[1];
};
const D = 180 / Math.PI;
const hash = (i, j) => {
  let h = Math.imul((i * 374761393 + j * 668265263) ^ 7331, 1274126177);
  h ^= h >>> 13;
  h = Math.imul(h, 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, z) => {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = ss(x - i),
    v = ss(z - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1;
};

// Hills to the north and the south, each with a level bench halfway where the lifts fork; between them a flat belt with the town and the lakes, leaning gently west, one ledge at its east end, one small hill in the big lake.
const SH = [
  [-180, 665],
  [-168, 690],
  [-150, 800],
  [-125, 860],
  [-100, 850],
  [-80, 850],
  [-60, 860],
  [-40, 860],
  [-20, 850],
  [0, 845],
  [20, 850],
  [40, 850],
  [60, 850],
  [80, 850],
  [100, 850],
  [125, 850],
  [150, 800],
  [168, 690],
  [180, 665],
];
const NT = [
    [-640, 0],
    [-470, 20],
    [-300, 66],
    [-210, 82],
    [-30, 80],
    [150, 98],
    [290, 82],
    [385, 80],
    [560, 20],
    [680, 0],
  ],
  ST = [
    [-600, 0],
    [-440, 14],
    [-190, 60],
    [40, 54],
    [270, 68],
    [440, 26],
    [580, 0],
  ];
// how far up its hill a place is, by how far out from the belt: foot, bench, crest, back
const up = (d, b) =>
  curve(
    [
      [0, 0],
      [120, b * 0.86],
      [150, b],
      [205, b],
      [338, 1],
      [375, 1],
      [492, 0.13],
      [600, 0.08],
    ],
    d,
  );
const ell = (x, z, a, c, rx, rz) => ss(1.6 - Math.hypot((x - a) / rx, (z - c) / rz));
const shoreR = a => curve(SH, a) + noise(a / 10 + 40, 3) * 34 * ss((165 - Math.abs(a)) / 14);
const HILL = { x: 125, z: 5, r: 128, top: 36 };
const hillR = a => HILL.r + 7 * Math.sin(3 * a + 0.6) + 5 * Math.sin(5 * a + 2);
const ledgeW = z =>
  curve(
    [
      [-900, 300],
      [-520, 280],
      [-330, 120],
      [-230, 34],
      [130, 34],
      [230, 120],
      [400, 300],
      [900, 300],
    ],
    z,
  ); // steep only behind the big lake; a long easy ramp either side
function base(x, z) {
  const r = Math.hypot(x, z),
    a = Math.atan2(z, x) * D,
    S = shoreR(a),
    out = S - r;
  if (out <= 0) return -(r - S) * 0.09 - 0.6;
  const edge = 425 + 22 * Math.sin(z / 85) + noise(z / 60, 9) * 8,
    w = ledgeW(z),
    u = (x - edge) / w + 0.5;
  let h = 5 + ((x + 700) / 1100) * 5.5 + 13 * ss(u) + Math.max(0, x - 560) * 0.012 + noise(x / 190 + 3, z / 190) * 3.2 + noise(x / 75, z / 75) * 1.1;
  {
    const dn = -255 - z,
      ds = z - 272;
    if (dn > 0) {
      const t = curve(NT, x);
      h += t * up(dn, mix(0.45, Math.min(0.9, 42 / Math.max(t, 1)), ell(x, z, 20, -425, 150, 70))) * (1 + 0.06 * noise(x / 85 + 7, z / 85));
    }
    if (ds > 0) {
      const t = curve(ST, x);
      h += t * up(ds, mix(0.42, Math.min(0.9, 23 / Math.max(t, 1)), ell(x, z, 20, 440, 150, 70))) * (1 + 0.06 * noise(x / 85 + 17, z / 85));
    }
  }
  const cliff = x > 560 ? ss((x - 560) / 120) : 0,
    beach = mix(75, 26, cliff);
  return Math.max(0.4, mix(mix(-0.3, 8, cliff * 0.6), h, ss(out / beach)));
}
const blobR = (l, a) => 1 + 0.1 * Math.sin(3 * a + l.k) + 0.06 * Math.sin(5 * a + 2 * l.k);
const LAKES = [
  { n: 'Big Lake', x: 120, z: 5, rx: 238, rz: 208, k: 1, y: 5.4, hill: 1 },
  { n: 'Upper Lake', x: 600, z: -170, rx: 108, rz: 74, k: 2 },
  { n: 'Maple Lake', x: 540, z: 250, rx: 88, rz: 62, k: 3 },
  { n: 'The Tarn', x: -72, z: -428, rx: 58, rz: 27, k: 2.6 },
  { n: 'Moss Pond', x: -75, z: 444, rx: 52, rz: 25, k: 1.4 },
  { n: 'Fern Pond', x: -420, z: -285, rx: 88, rz: 54, k: 0.2 },
  { n: 'The Swimming Hole', x: -425, z: 330, rx: 78, rz: 50, k: 3.4 },
];
const one = (l, x, z) => {
  const dx = x - l.x,
    dz = z - l.z,
    a = Math.atan2(dz / l.rz, dx / l.rx);
  let d = Math.hypot(dx / l.rx, dz / l.rz) / blobR(l, a);
  if (l.hill) {
    const r = Math.hypot(x - HILL.x, z - HILL.z);
    d = Math.max(d, hillR(Math.atan2(z - HILL.z, x - HILL.x)) / Math.max(r, 1));
  }
  return d;
};
const which = (x, z) => {
  let m = 1e9,
    w = null;
  for (const l of LAKES) {
    const d = one(l, x, z);
    if (d < m) {
      m = d;
      w = l;
    }
  }
  return [m, w];
};
let newD = null;                                         // the same for the lakes and pools of the second go (below), once there are any
const lakeD = (x, z) => (newD ? Math.min(which(x, z)[0], newD(x, z)) : which(x, z)[0]);
for (const l of LAKES) l.y ??= +(base(l.x, l.z) - 1.6).toFixed(1);
const lakePoly = l => {
  const o = Array.from({ length: 73 }, (_, i) => {
    const a = ((i % 72) / 72) * 2 * Math.PI,
      w = blobR(l, a);
    return [l.x + Math.cos(a) * l.rx * w, l.z + Math.sin(a) * l.rz * w];
  });
  if (!l.hill) return o.slice(0, 72);
  const h = Array.from({ length: 61 }, (_, i) => {
    const a = (-i / 60) * 2 * Math.PI,
      r = hillR(a);
    return [HILL.x + Math.cos(a) * r, HILL.z + Math.sin(a) * r];
  });
  return [...o, ...h];
};
const L_ = n => LAKES.find(l => l.n === n);
// streams: from one lake to the next or the sea; falls = [how far along, share of the drop]
const STREAMS = [
  {
    n: 'Upper Falls',
    from: 'Upper Lake',
    to: 'Big Lake',
    w: 4.5,
    p: [
      [505, -140],
      [455, -120],
      [425, -105],
      [385, -86],
      [345, -64],
    ],
    falls: [[0.1, 1]],
  },
  {
    n: 'Tarn Falls',
    from: 'The Tarn',
    to: 'Big Lake',
    w: 4,
    p: [
      [-72, -402],
      [-66, -375],
      [-60, -335],
      [-48, -290],
      [-40, -240],
      [-20, -170],
    ],
    falls: [
      [0.16, 0.36],
      [0.32, 0.36],
      [0.5, 0.28],
    ],
  },
  {
    n: 'Moss Falls',
    from: 'Moss Pond',
    to: 'Big Lake',
    w: 3.6,
    p: [
      [-72, 420],
      [-60, 395],
      [-52, 350],
      [-40, 300],
      [-20, 240],
      [10, 185],
    ],
    falls: [
      [0.15, 0.45],
      [0.4, 0.55],
    ],
  },
  {
    n: 'Maple Falls',
    from: 'Maple Lake',
    to: 'Big Lake',
    w: 4,
    p: [
      [462, 226],
      [430, 200],
      [398, 170],
      [360, 130],
      [320, 105],
    ],
    falls: [[0.1, 1]],
  },
  {
    n: 'Fern Brook',
    from: 'Fern Pond',
    to: null,
    w: 4,
    p: [
      [-505, -270],
      [-560, -230],
      [-620, -230],
      [-760, -215],
    ],
    falls: [
      [0.3, 0.5],
      [0.62, 0.5],
    ],
  },
  {
    n: 'Town River',
    from: 'Big Lake',
    to: null,
    w: 7,
    p: [
      [-85, -110],
      [-150, -150],
      [-260, -165],
      [-380, -150],
      [-490, -150],
      [-580, -110],
      [-720, -90],
    ],
    falls: [
      [0.4, 0.5],
      [0.75, 0.5],
    ],
  },
];
const segNear = (x, z, p) => {
  let b = 1e9,
    t = 0,
    acc = 0;
  for (let i = 1; i < p.length; i++) {
    const A = p[i - 1],
      B = p[i],
      dx = B[0] - A[0],
      dz = B[1] - A[1],
      L = Math.hypot(dx, dz),
      u = cl(((x - A[0]) * dx + (z - A[1]) * dz) / (L * L), 0, 1),
      d = Math.hypot(x - A[0] - dx * u, z - A[1] - dz * u);
    if (d < b) {
      b = d;
      t = acc + u * L;
    }
    acc += L;
  }
  return [b, t / acc];
};
const rnd = p => {
  for (let k = 0; k < 3; k++) {
    const o = [p[0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1],
        b = p[i];
      o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    o.push(p.at(-1));
    p = o;
  }
  return p;
};
for (const s of STREAMS) {
  s.line = rnd(s.p);
  s.y0 = L_(s.from).y;
  s.y1 = s.to ? L_(s.to).y : 0;
  s.at = t => {
    let y = s.y0;
    for (const [f, q] of s.falls) if (t > f) y -= (s.y0 - s.y1) * q;
    return y;
  };
}
const streamD = (x, z) => {
  let m = 1e9,
    w = null,
    t = 0;
  for (const s of STREAMS) {
    const [d, u] = segNear(x, z, s.line);
    if (d - s.w < m) {
      m = d - s.w;
      w = s;
      t = u;
    }
  }
  return [m, w, t];
};
// squares first. [x,z,half w,half d,level]
const T = [-255, 40];
const SQ = {
  plaza: [-255, 40, 40, 32, 7],
  main: [-392, 40, 84, 28, 7],
  pier: [-640, 30, 22, 22, 3.6],
  g0: [-196, 36, 20, 18, 7],
  hill: [125, 5, 24, 20, HILL.top],
  g1: [492, -30, 26, 22, null],
  n0: [-178, -104, 20, 16, 7],
  nj: [62, -430, 44, 28, null],
  n1: [150, -612, 26, 14, null],
  w1: [-210, -612, 24, 14, null],
  e1: [385, -612, 22, 14, null],
  nw: [14, -452, 1, 1, null],
  ne: [104, -452, 1, 1, null],
  m0: [-235, 196, 24, 18, 7],
  sj: [45, 442, 40, 26, null],
  s1: [270, 630, 22, 14, null],
  l1: [-190, 630, 22, 14, null],
  brewery: [-418, -107, 24, 14, null],
  farm: [-488, 256, 28, 18, null],
  iron: [-325, -206, 22, 20, null],
  lawn: [-330, -68, 44, 26, 6.6],
  track: [-150, 118, 30, 30, 7],
  golf: [-345, 118, 36, 30, 6.8],
  disc: [-560, 170, 56, 44, null],
  play: [130, 285, 48, 20, null],
  stN: [-20, -800, 26, 14, null],
  stE: [745, 60, 22, 24, null],
  stS: [40, 815, 26, 14, null],
};
delete SQ.nw;
delete SQ.ne;
const LIFTS = [
  { n: 'Lake Gondola', kind: 'gondola', from: 'g0', mid: 'hill', to: 'g1' },
  { n: 'North Gondola', kind: 'gondola', from: 'n0', to: 'nj' },
  { n: 'Summit Chair', from: 'nj', to: 'n1' },
  { n: 'West Chair', from: 'nj', to: 'w1' },
  { n: 'East Chair', from: 'nj', to: 'e1' },
  { n: 'Meadow Chair', from: 'm0', to: 'sj' },
  { n: 'Maple Chair', from: 'sj', to: 's1' },
  { n: 'Lantern Chair', from: 'sj', to: 'l1' },
];
// Where a lift's end stands, when more than one shares a square: the first lift's top at the front, the ones that go on from there behind it.
const STANDS = {
  'North Gondola': { to: [36, -418] },
  'West Chair': { from: [28, -446] },
  'Summit Chair': { from: [66, -446] },
  'East Chair': { from: [98, -440] },
  'Meadow Chair': { to: [24, 426] },
  'Lantern Chair': { from: [16, 458] },
  'Maple Chair': { from: [76, 456] },
};
const stand = (l, end) => STANDS[l.n]?.[end] ?? [SQ[l[end]][0], SQ[l[end]][1]];
const q = k => [SQ[k][0], SQ[k][1]],
  e = (k, u, v) => [SQ[k][0] + u * SQ[k][2], SQ[k][1] + v * SQ[k][3]],
  hl = (a, f) => {
    const r = hillR(a / D) * f;
    return [HILL.x + Math.cos(a / D) * r, HILL.z + Math.sin(a / D) * r];
  },
  lk = (n, a, d = 1.18) => {
    const l = L_(n),
      w = blobR(l, a / D) * d;
    return [l.x + Math.cos(a / D) * l.rx * w, l.z + Math.sin(a / D) * l.rz * w];
  };
// k kind, w half width, g grade to hold, c corridor each side of the straight line between places (what sets how often it bends)
const B = 'Big Lake';
const SPEC = [
  { n: 'Main Street', k: 'road', w: 3, g: 0.03, c: 12, v: [e('pier', 1, 0), [-520, 36], [-420, 40], q('plaza'), e('g0', -1, 0)] },
  { n: 'Ring Road', k: 'gravel', w: 2.6, g: 0.04, ring: [-255, 40, 128], v: [] },
  { n: 'South Street', k: 'road', w: 2.6, g: 0.03, c: 14, v: [q('plaza'), [-250, 100], 'Ring Road', [-245, 168], e('m0', 0, -1)] },
  { n: 'Boardwalk', k: 'gravel', w: 2, g: 0.03, c: 26, v: [e('plaza', 0.6, -1), [-222, -40], 'Ring Road', [-205, -80], e('n0', -0.6, 1)] },
  // the belt: flat and flowing
  { n: 'Lake Loop', k: 'gravel', w: 2.2, g: 0.05, c: 40, sway: 1, v: ['Ring Road', [-150, -35], lk(B, -150), lk(B, -115), lk(B, -80), lk(B, -45), lk(B, -15), lk(B, 20)] },
  { n: 'Lake Loop', k: 'gravel', w: 2.2, g: 0.05, c: 40, sway: 1, v: [lk(B, 20), lk(B, 55), lk(B, 88), lk(B, 120), lk(B, 148), 'Ring Road', [-140, 95]] },
  { n: 'Long Bridge', k: 'gravel', w: 1.8, g: 0.04, c: 12, wet: 1, v: ['Lake Loop', lk(B, -128), hl(-118, 0.88)] },
  { n: 'South Bridge', k: 'gravel', w: 1.8, g: 0.04, c: 12, wet: 1, v: ['Lake Loop', lk(B, 84), hl(82, 0.88)] },
  { n: 'Easy Up', k: 'gravel', w: 1.8, g: 0.085, c: 45, climb: 1, v: [hl(-118, 0.88), hl(-175, 0.72), hl(130, 0.62), hl(150, 0.42), e('hill', -1, 0.2)] },
  { n: 'Corkscrew', k: 'dirt', w: 1.6, g: 0.12, c: 70, park: 'berms', v: [e('hill', 0.6, -1), hl(-100, 0.5), hl(-50, 0.55), hl(-75, 0.75), hl(-118, 0.88)] },
  { n: 'Straight Shot', k: 'dirt', w: 1.8, g: 0.26, c: 14, park: 'jump', v: [e('hill', 0.2, 1), hl(86, 0.5), hl(82, 0.88)] },
  { n: 'Big Easy', k: 'dirt', w: 1.7, g: 0.13, c: 70, park: 'flow', v: [e('hill', 1, 0.2), hl(-10, 0.5), hl(35, 0.6), hl(5, 0.8), hl(50, 0.86), hl(82, 0.88)] },
  { n: 'Golden Hour', k: 'dirt', w: 1.7, g: 0.09, c: 55, sway: 1, roll: 1, v: [e('g1', 0.3, 1), [480, 60], [450, 130], [390, 235], [300, 285], e('play', 1, 0)] },
  { n: 'Golden Hour', k: 'dirt', w: 1.7, g: 0.09, c: 50, sway: 1, roll: 1, v: [e('play', -1, 0), [0, 300], [-95, 262], [-160, 205], e('m0', 1, 0.2)] },
  {
    n: 'Long Way Home',
    k: 'dirt',
    w: 1.7,
    g: 0.09,
    c: 50,
    sway: 1,
    roll: 1,
    v: [e('g1', -0.2, -1), [470, -190], [400, -270], [290, -262], [150, -285], [20, -268], [-110, -250], [-190, -215], e('n0', 0.4, -1)],
  },
  { n: 'Zipper', k: 'dirt', w: 1.6, g: 0.12, c: 40, park: 'berms', v: [e('g1', -1, 0.4), [440, 20], [430, 60], 'Lake Loop', [400, 60]] },
  { n: 'Lighthouse Way', k: 'gravel', w: 2.2, g: 0.05, c: 50, sway: 1, v: [e('g1', 1, 0), [600, 20], e('stE', -1, 0)] },
  { n: 'Headwind', k: 'dirt', w: 1.6, g: 0.07, c: 55, sway: 1, roll: 1, v: [e('g1', 0.6, -1), [530, -265], [620, -275], [735, -200], [745, -90], e('stE', 0, -1)] },
  { n: 'Tailwind', k: 'dirt', w: 1.6, g: 0.08, c: 60, sway: 1, roll: 1, v: [e('stE', -0.4, 1), [690, 170], [650, 300], [540, 345], [430, 280], 'Golden Hour', [400, 220]] },
  {
    n: 'Sundown',
    k: 'dirt',
    w: 1.6,
    g: 0.08,
    c: 55,
    sway: 1,
    roll: 1,
    v: [e('n0', -1, -0.4), [-290, -215], [-400, -205], [-540, -300], [-470, -375], [-350, -370], [-280, -270], 'Sundown', [-300, -215]],
  },
  { n: 'Skipping Stone', k: 'dirt', w: 1.6, g: 0.08, c: 55, sway: 1, roll: 1, v: [e('m0', -1, 0.2), [-325, 310], [-385, 408], [-470, 400], [-540, 350], [-520, 255], e('disc', 0.4, 1)] },
  { n: 'Strand', k: 'gravel', w: 2.2, g: 0.05, c: 45, sway: 1, v: [e('disc', -0.6, -1), 'Main Street', [-590, 40]] },
  { n: 'Disc Way', k: 'gravel', w: 2, g: 0.05, c: 45, sway: 1, v: [e('disc', 1, -0.3), [-430, 175], 'Ring Road', [-360, 115]] },
  // the north hills
  { n: 'North Road', k: 'gravel', w: 2.2, g: 0.085, c: 50, climb: 1, v: ['Long Way Home', [60, -270], [168, -292], [48, -326], [168, -362], e('nj', 0.6, 1)] },
  { n: 'Summit Road', k: 'gravel', w: 2, g: 0.095, c: 130, climb: 1, v: [e('nj', 1, -0.2), [240, -500], e('n1', 1, 0.6)] },
  { n: 'West Way', k: 'dirt', w: 1.6, g: 0.095, c: 120, climb: 1, v: [e('nj', -0.7, -1), [-110, -540], e('w1', 1, 0.6)] },
  { n: 'East Way', k: 'dirt', w: 1.6, g: 0.095, c: 110, climb: 1, v: ['Summit Road', [210, -490], [320, -520], e('e1', -1, 0.4)] },
  { n: 'Skyline Trail', k: 'dirt', w: 1.5, g: 0.1, c: 40, sway: 1, roll: 1, v: [e('w1', 1, -0.6), [-30, -625], e('n1', -1, 0)] },
  { n: 'Skyline Trail', k: 'dirt', w: 1.5, g: 0.1, c: 40, sway: 1, roll: 1, v: [e('n1', 0.5, -1), [235, -655], [310, -650], e('e1', -1, -0.4)] },
  { n: 'Freight Elevator', k: 'dirt', w: 1.8, g: 0.18, c: 90, park: 'jump', v: zigzag(e('n1', -0.8, 1), e('nj', 0.3, -1), 90, 5) },
  { n: 'Milk Run', k: 'dirt', w: 1.8, g: 0.12, c: 60, park: 'berms', v: [...zigzag(e('nj', 1, 0.4), [240, -300], 70, 5, -45).slice(0, -1), 'Long Way Home', [225, -280]] },
  { n: 'Fern Line', k: 'dirt', w: 1.6, g: 0.12, c: 130, park: 'berms', v: [e('e1', 1, 0.4), [400, -450], 'Long Way Home', [370, -262]] },
  { n: 'Hot Slab', k: 'rock', w: 1.6, g: 0.13, c: 130, v: [e('w1', 0.3, 1), [-190, -430], 'Long Way Home', [-150, -235]] },
  { n: 'Sundown Slabs', k: 'rock', w: 1.6, g: 0.13, c: 130, v: [e('w1', -1, 0.6), [-330, -480], 'Sundown', [-340, -365]] },
  { n: 'Home Run', k: 'dirt', w: 1.8, g: 0.12, c: 120, park: 'flow', v: [e('nj', 0, 1), [40, -350], 'Long Way Home', [20, -268]] },
  { n: 'Fog Drip', k: 'dirt', w: 1.6, g: 0.13, c: 130, v: ['Skyline Trail', [60, -625], [190, -715], [60, -770], e('stN', 1, 0.4)] },
  { n: 'Old Giants', k: 'dirt', w: 1.6, g: 0.13, c: 130, v: [e('w1', -1, -0.6), [-200, -740], e('stN', -1, 0)] },
  // the south hills
  { n: 'Shady Lane', k: 'gravel', w: 2.2, g: 0.075, c: 50, climb: 1, v: ['Golden Hour', [0, 300], [90, 365], e('sj', 0.4, -1)] },
  { n: 'Maple Way', k: 'dirt', w: 1.6, g: 0.095, c: 110, climb: 1, v: [e('sj', 1, 0.2), [170, 520], e('s1', -1, -0.2)] },
  { n: 'Lantern Way', k: 'dirt', w: 1.6, g: 0.09, c: 110, climb: 1, v: [e('sj', -0.6, 1), [-80, 530], e('l1', 1, -0.6)] },
  { n: 'South Skyline', k: 'dirt', w: 1.5, g: 0.09, c: 45, sway: 1, roll: 1, v: [e('l1', 1, 0.4), [40, 642], e('s1', -1, 0.4)] },
  { n: 'Red Leaf', k: 'dirt', w: 1.6, g: 0.12, c: 60, park: 'jump', v: [...zigzag(e('s1', 1, -0.4), [300, 330], 110, 8).slice(0, -1), 'Golden Hour', [290, 285]] },
  { n: 'Root Cellar', k: 'dirt', w: 1.4, g: 0.14, c: 100, v: [e('s1', -0.2, -1), [190, 420], 'Golden Hour', [190, 290]] },
  { n: 'Last Field', k: 'dirt', w: 1.6, g: 0.11, c: 120, sway: 1, v: [e('l1', -1, -0.4), [-260, 460], 'Skipping Stone', [-315, 300]] },
  { n: 'Lantern Steps', k: 'dirt', w: 1.6, g: 0.12, c: 130, v: ['South Skyline', [40, 642], [170, 720], [10, 755], [-60, 790], e('stS', -1, 0)] },
];
const TURNR = { road: 10, gravel: 9, dirt: 7, rock: 9 };
// ---- ground, with the squares cut in
const H = new Float32Array(N * N);
const X = i => i * CELL - HALF;
for (let j = 0; j < N; j++)
  for (let i = 0; i < N; i++) {
    const x = X(i),
      z = X(j);
    let h = base(x, z);
    const r = Math.hypot(x - HILL.x, z - HILL.z),
      hr = hillR(Math.atan2(z - HILL.z, x - HILL.x));
    if (r < hr + 4) {
      const u = cl(1 - r / hr, 0, 1);
      h = 5.9 + (HILL.top - 5.9) * ((0.55 * u) / 0.82 + 0.45 * ss(u / 0.82));
      if (u > 0.82) h = HILL.top;
    }
    const [d, l] = which(x, z);
    if (h > 0) h = d < 1 ? l.y - ss((1 - d) / 0.45) * 3.6 - 0.3 : r < hr + 4 ? h : mix(l.y + 0.6, h, ss((d - 1) / 0.4));
    const [sd, s, t] = streamD(x, z);
    if (h > 0 && d > 1 && sd < 26) {
      const y = Math.max(0.2, s.at(t));
      h = mix(Math.max(y + 0.7, Math.min(h, y + 1.4)), h, ss(sd / 26));
    }
    H[j * N + i] = h;
  }
const carve = () => {
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = X(i),
        z = X(j),
        [sd, s, t] = streamD(x, z);
      for (const g of DECKS)
        if (g.gorge && lakeD(x, z) > 1) {
          // the gorge: walls down to the water, closing as it runs away from the bridge
          const d = Math.hypot(x - g.c[0], z - g.c[1]),
            r = g.half - g.st.w - 1;
          if (d < 45 && s === g.st && sd < r + 6)
            H[j * N + i] = Math.min(H[j * N + i], mix(s.at(t) + 0.4 + (g.y - s.at(t)) * ss((sd - 1) / (r - 1)), H[j * N + i], Math.max(ss((d - 25) / 20), ss((sd - r) / 6))));
        }
      if (sd < 1.5 && lakeD(x, z) > 1 && H[j * N + i] > -0.3) H[j * N + i] = Math.min(H[j * N + i], s.at(t) - 1.1 + Math.max(0, sd) * 0.5);
    }
};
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
    for (let u = -w; u <= w; u += CELL)
      for (let v = -d; v <= d; v += CELL) {
        const i = Math.round((x + u + HALF) / CELL),
          j = Math.round((z + v + HALF) / CELL);
        if (lakeD(X(i), X(j)) > 1.02) m.set(j * N + i, h);
      }
  }
  return m;
};
fit(sqCells());
// ---- the trails: a search that holds the grade and pays for turning, then rounded to the corner the kind wants
const G = 10,
  M = Math.floor((2 * HALF) / G) + 1,
  DIR = 16,
  near = new Float32Array(M * M);
const step = Array.from({ length: DIR }, (_, k) => {
  const a = (k * 2 * Math.PI) / DIR,
    R = k % 2 ? Math.sqrt(5) : k % 4 ? Math.SQRT2 : 1;
  return [Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R)];
});
class Heap {
  constructor() {
    this.a = [];
  }
  push(p, v) {
    const a = this.a;
    a.push([p, v]);
    let i = a.length - 1;
    while (i) {
      const q = (i - 1) >> 1;
      if (a[q][0] <= a[i][0]) break;
      [a[q], a[i]] = [a[i], a[q]];
      i = q;
    }
  }
  pop() {
    const a = this.a,
      t = a[0],
      l = a.pop();
    if (a.length) {
      a[0] = l;
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= a.length) break;
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++;
        if (a[i][0] <= a[c][0]) break;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
      }
    }
    return t;
  }
}
const segD = (x, z, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
};
function route(a, b, s, hd) {
  const g = v => Math.round((v + HALF) / G),
    A = [g(a[0]), g(a[1])],
    B = [g(b[0]), g(b[1])],
    best = new Float32Array(M * M * DIR).fill(1e9),
    from = new Int32Array(M * M * DIR).fill(-1),
    h = new Heap(),
    id = (i, j, k) => (j * M + i) * DIR + k,
    cor = s.c ?? 60;
  for (let k = 0; k < DIR; k++) {
    let c = 0;
    if (hd != null) {
      let t = Math.abs(k - hd);
      t = Math.min(t, DIR - t);
      c = t * t * 5;
    }
    best[id(...A, k)] = c;
    h.push(c, id(...A, k));
  }
  while (h.a.length) {
    const [p, v] = h.pop(),
      k = v % DIR,
      c = (v - k) / DIR,
      i = c % M,
      j = (c - i) / M;
    if (i === B[0] && j === B[1]) {
      const out = [];
      let w = v;
      while (w >= 0) {
        const kk = w % DIR,
          cc = (w - kk) / DIR;
        out.push([(cc % M) * G - HALF, Math.floor(cc / M) * G - HALF]);
        w = from[w];
      }
      return { line: out.reverse(), hd: k };
    }
    const bc = best[v];
    if (p > bc + Math.hypot(B[0] - i, B[1] - j) * G + 1) continue;
    for (let t = -3; t <= 3; t++) {
      const nk = (k + t + DIR) % DIR,
        [di, dj] = step[nk],
        ni = i + di,
        nj = j + dj;
      if (ni < 2 || nj < 2 || ni >= M - 2 || nj >= M - 2) continue;
      const x = ni * G - HALF,
        z = nj * G - HALF,
        L = Math.hypot(di, dj) * G,
        h1 = at(H, x, z),
        gr = Math.abs(h1 - at(H, i * G - HALF, j * G - HALF)) / L,
        sg = s.g * 0.84;
      if (h1 < 1.6 || (!s.wet && lakeD(x, z) < 1.1)) continue;
      const sw = streamD(x, z)[0];
      const off = segD(x, z, a, b);
      if (off > cor * 1.6) continue;
      let cost = L * (1 + 90 * Math.max(0, gr - sg) + (gr > sg * 1.25 ? 8 : 0)) + Math.abs(t) ** 2 * 3.2 + (off > cor ? L * 2 : 0) + (sw < 3 ? L * 5 : sw < 9 ? L * 1.2 : 0);
      const nr = near[nj * M + ni],
        dEnd = Math.min(Math.hypot(ni - A[0], nj - A[1]), Math.hypot(ni - B[0], nj - B[1])) * G;
      if (nr && dEnd > 35) cost += nr * L * 6;
      const v2 = id(ni, nj, nk),
        c2 = bc + cost;
      if (c2 < best[v2]) {
        best[v2] = c2;
        from[v2] = v;
        h.push(c2 + Math.hypot(B[0] - ni, B[1] - nj) * G, v2);
      }
    }
  }
  return null;
}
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
function sway(l, A = 4.2, W = 68) {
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
      o = A * w * Math.sin((s[i] / W) * 2 * Math.PI);
    return [p[0] - ((b[1] - a[1]) / L) * o, p[1] + ((b[0] - a[0]) / L) * o];
  });
}
function cum(l) {
  const o = [0];
  for (let i = 1; i < l.length; i++) o.push(o[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  return o;
}
const mark = l => {
  for (const [x, z] of l) {
    const i0 = Math.round((x + HALF) / G),
      j0 = Math.round((z + HALF) / G);
    for (let a = -2; a <= 2; a++)
      for (let b = -2; b <= 2; b++) {
        const k = (j0 + b) * M + i0 + a,
          w = 1.2 - Math.hypot(a, b) * 0.42;
        if (w > near[k]) near[k] = w;
      }
  }
};
// Where a trail meets a stream it goes straight over, square to the water, on a level deck: DECKS keeps each one's line and height.
// GORGES: the four worth stopping on, each just below a waterfall, longer and higher over the water: the game's bridges over gaps (places.crossings, src/crossings.js),
// two of them broken. [trail, stream, half the span, height, style, name, broken]
const GORGES = [
  ['Long Way Home', 'Upper Falls', 13, 6, 'cable', 'Upper Falls Hanging Bridge'],
  ['Long Way Home', 'Tarn Falls', 12, 5, 'rope', 'Tarn Falls Rope Bridge'],
  ['Golden Hour', 'Moss Falls', 10.8, 5, 'log', 'Moss Falls Log', true],
  ['Golden Hour', 'Maple Falls', 12, 5.5, 'trestle', 'Maple Falls Trestle', true],
];
const DECKS = [];
function cross(l, s) {
  for (let i = 3; i < l.length - 3; i++) {
    const [d0, st] = streamD(...l[i]);
    if (d0 > -st.w + 3) continue;
    let b = 1e9, // the stream's nearest point, and which way it runs there
      k = 0;
    st.line.forEach((p, n) => {
      const d = Math.hypot(p[0] - l[i][0], p[1] - l[i][1]);
      if (d < b) [b, k] = [d, n];
    });
    // two trails over a stream at the same place share the one bridge
    const old = DECKS.find(d => d.st === st && Math.hypot(d.c[0] - st.line[k][0], d.c[1] - st.line[k][1]) < 14);
    const c = old?.c ?? st.line[k],
      a = st.line[Math.max(0, k - 3)],
      z = st.line[Math.min(st.line.length - 1, k + 3)],
      L = Math.hypot(z[0] - a[0], z[1] - a[1]);
    const go = l[Math.min(l.length - 1, i + 5)],
      was = l[Math.max(0, i - 5)];
    let u = old ? [...old.u] : [-(z[1] - a[1]) / L, (z[0] - a[0]) / L];
    if (u[0] * (go[0] - was[0]) + u[1] * (go[1] - was[1]) < 0) u = [-u[0], -u[1]];
    const g = GORGES.find(g => g[0] === s.n && g[1] === st.n),
      half = old?.half ?? (g ? g[2] : st.w + 6),
      on = v => [c[0] + u[0] * v, c[1] + u[1] * v],
      S = cum(l);
    let A = i,
      B = i;
    while (A > 0 && S[i] - S[A] < half + 14) A--;
    while (B < l.length - 1 && S[B] - S[i] < half + 14) B++;
    const deck = [];
    for (let v = -half - 6; v <= half + 6; v += 3) deck.push(on(v));
    l = [...l.slice(0, A + 1), ...deck, ...l.slice(B)];
    const y = Math.max(...[-10, -5, 0, 5, 10].map(o => st.at(streamD(c[0] + ((z[0] - a[0]) / L) * o, c[1] + ((z[1] - a[1]) / L) * o)[2]))),
      low = st.at(streamD(...c)[2]);
    if (!old)
      DECKS.push({
        n: s.n,
        st,
        c,
        u,
        half,
        y: g ? low + g[3] : Math.min(y, low + 1.5) + 2.1,
        style: g?.[4] ?? (s.k === 'dirt' || s.k === 'rock' ? 'boardwalk' : 'stone'),
        w: s.k === 'dirt' || s.k === 'rock' ? 3 : 5.5,
        gorge: g ?? null,
      });
    i = A + deck.length + 2;
  }
  // eased into the trail either side, the decks and their run-ins kept straight
  const held = l.map(p =>
    DECKS.some(d => Math.abs((p[0] - d.c[0]) * d.u[1] - (p[1] - d.c[1]) * d.u[0]) < 0.01 && Math.abs((p[0] - d.c[0]) * d.u[0] + (p[1] - d.c[1]) * d.u[1]) <= d.half + 6.01),
  );
  for (let it = 0; it < 40; it++)
    l = l.map((p, i) => (held[i] || !i || i === l.length - 1 || !held.slice(Math.max(0, i - 14), i + 15).some(Boolean) ? p : [0, 1].map(c => (l[i - 1][c] + 2 * p[c] + l[i + 1][c]) / 4)));
  return l;
}
const deckAt = (x, z, more = 0, side = 1) =>
  DECKS.find(d => Math.abs((x - d.c[0]) * d.u[1] - (z - d.c[1]) * d.u[0]) < side && Math.abs((x - d.c[0]) * d.u[0] + (z - d.c[1]) * d.u[1]) <= d.half + more);
// A bridge over the lake is one straight deck from shore to shore, so its trail is too; what bends, bends on land.
function straighten(l) {
  const wet = l.map((q, i) => (lakeD(...q) < 1.03 ? i : -1)).filter(i => i >= 0),
    i0 = wet[0] - 2,
    i1 = wet.at(-1) + 2,
    [a, b] = [l[i0], l[i1]],
    n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
  const over = Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]);
  let head = l.slice(0, i0),
    tail = l.slice(i1 + 1);
  l = [...head, ...over, ...tail];
  for (let it = 0; it < 30; it++) l = l.map((p, i) => (!i || i === l.length - 1 || (i >= i0 && i <= i0 + n) ? p : [0, 1].map(c => (l[i - 1][c] + 2 * p[c] + l[i + 1][c]) / 4)));
  return l;
}
const PATHS = [];
const missing = [];
for (const s of SPEC) {
  let snap = null;
  s.v = s.v.reduce((o, p) => {
    if (typeof p === 'string') {
      snap = p;
      return o;
    }
    if (snap) {
      let b = 1e9,
        c = p;
      for (const P of PATHS)
        if (P.n === snap)
          for (const u of P.line) {
            const d = Math.hypot(u[0] - p[0], u[1] - p[1]);
            if (d < b) {
              b = d;
              c = u;
            }
          }
      p = [...c];
      snap = null;
    }
    o.push(p);
    return o;
  }, []);
  let line = [],
    hd = null;
  if (s.ring) {
    const o = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * 2 * Math.PI;
      o.push([s.ring[0] + Math.cos(a) * s.ring[2], s.ring[1] + Math.sin(a) * s.ring[2]]);
    }
    PATHS.push({ ...s, line: o });
    mark(o);
    continue;
  }
  for (let i = 1; i < s.v.length; i++) {
    const r = route(s.v[i - 1], s.v[i], s, hd);
    if (!r) {
      missing.push(s.n + ' ' + i);
      continue;
    }
    hd = r.hd;
    const l = r.line;
    l[0] = s.v[i - 1];
    l[l.length - 1] = s.v[i];
    line.push(...(line.length ? l.slice(1) : l));
  }
  if (line.length < 3) continue;
  line = smooth(s.park ? openHairpins(resample(line, 3), 7) : line, 3, TURNR[s.k]);
  if (s.climb || s.sway) line = smooth(sway(line, ...(s.roll ? [7.5, 62] : [])), 3, TURNR[s.k]);
  if (s.wet) line = straighten(line);
  line = cross(line, s);
  PATHS.push({ ...s, line });
  mark(line);
}
// Trails that end at the same square meet: a gravel way round the edge of it from one end to the next, past the lift's station.
const YARD = {
  g0: 'Gondola Yard',
  hill: 'Island Yard',
  g1: 'High Meadow Yard',
  n0: 'River Yard',
  nj: 'North Junction',
  n1: 'Summit Yard',
  w1: 'Warm Side Yard',
  e1: 'Fern Yard',
  m0: 'Meadow Yard',
  sj: 'South Junction',
  s1: 'Maple Yard',
  l1: 'Lantern Yard',
  disc: 'Disc Yard',
  stE: 'Lighthouse Yard',
  stN: 'Fog Shore Yard',
  play: 'South Shore Yard',
};
for (const k in YARD) {
  const [cx, cz, w, d] = SQ[k],
    ends = PATHS.flatMap(p => [p.line[0], p.line.at(-1)])
      .filter(([x, z]) => Math.abs(x - cx) < w + 3 && Math.abs(z - cz) < d + 3)
      .map(([x, z]) => ({ x, z, a: Math.atan2((z - cz) / d, (x - cx) / w) }))
      .sort((a, b) => a.a - b.a)
      .filter((e, i, l) => !i || Math.hypot(e.x - l[i - 1].x, e.z - l[i - 1].z) > 2);
  if (ends.length < 2) continue;
  const gap = i => (ends[(i + 1) % ends.length].a - ends[i].a + 2 * Math.PI) % (2 * Math.PI);
  let big = 0;
  for (let i = 1; i < ends.length; i++) if (gap(i) > gap(big)) big = i;
  let line = [];
  const pins = [];
  for (let m = 1; m <= ends.length; m++) {
    const i = (big + m) % ends.length,
      e = ends[i];
    pins.push([e.x, e.z]);
    line.push([e.x, e.z]);
    if (m === ends.length) break;
    const g = gap(i),
      f = ends[(i + 1) % ends.length],
      rr = o => Math.hypot((o.x - cx) / w, (o.z - cz) / d),
      n = Math.max(1, Math.round((g * (w + d)) / 2 / 5));
    for (let t = 1; t < n; t++) {
      const a = e.a + (g * t) / n,
        q = Math.min(1, mix(rr(e), rr(f), t / n));
      line.push([cx + Math.cos(a) * w * q, cz + Math.sin(a) * d * q]);
    }
  }
  line = resample(line, 3);
  for (let it = 0; it < 4; it++) line = line.map((p, i) => (i && i < line.length - 1 ? [0, 1].map(c => (line[i - 1][c] + 2 * p[c] + line[i + 1][c]) / 4) : p));
  for (const e of pins) {
    const i = line.reduce((b, p, i) => (Math.hypot(p[0] - e[0], p[1] - e[1]) < Math.hypot(line[b][0] - e[0], line[b][1] - e[1]) ? i : b), 0);
    line[i] = e;
  }
  PATHS.push({ n: YARD[k], k: 'gravel', w: 1.8, g: 0.05, line });
}
// Where two trails cross, both get a point on the spot: the game joins trails that share one, and the riders find their way by it.
function meet() {
for (const [a, p] of PATHS.entries())
  for (const q of PATHS.slice(a + 1))
    for (let i = 1; i < p.line.length; i++)
      for (let j = 1; j < q.line.length; j++) {
        const [A, B, C2, E] = [p.line[i - 1], p.line[i], q.line[j - 1], q.line[j]];
        if (Math.abs(A[0] - C2[0]) > 9 || Math.abs(A[1] - C2[1]) > 9) continue;
        const rx = B[0] - A[0],
          rz = B[1] - A[1],
          sx = E[0] - C2[0],
          sz = E[1] - C2[1],
          den = rx * sz - rz * sx;
        if (Math.abs(den) < 1e-6) continue;
        const t = ((C2[0] - A[0]) * sz - (C2[1] - A[1]) * sx) / den,
          u = ((C2[0] - A[0]) * rz - (C2[1] - A[1]) * rx) / den;
        if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
        const at = [A[0] + rx * t, A[1] + rz * t],
          close = (l, k) => (Math.hypot(l[k][0] - at[0], l[k][1] - at[1]) < Math.hypot(l[k - 1][0] - at[0], l[k - 1][1] - at[1]) ? k : k - 1);
        p.line[close(p.line, i)] = [...at];
        q.line[close(q.line, j)] = [...at];
        break;
      }
}
meet();
if (process.argv[2] === 'stat') {
  const root = PATHS.map((_, i) => i),
    find = i => (root[i] === i ? i : (root[i] = find(root[i])));
  PATHS.forEach((p, i) =>
    PATHS.forEach((q, j) => i < j && p.line.some(a => q.line.some(b => Math.abs(a[0] - b[0]) < 1.9 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.9)) && (root[find(i)] = find(j))),
  );
  const g = {};
  PATHS.forEach((p, i) => (g[find(i)] ??= []).push(p.n));
  console.log(
    'joined up in',
    Object.values(g).length,
    'pieces',
    Object.values(g)
      .map(v => v.join('+'))
      .join(' | '),
  );
}
// ---- each trail's own profile: the land under it, eased, held to its grade; then the ground is fitted to all of them at once
function settle(pass, cons, list, wetY) {
  const sum = new Map();
  for (const p of list) {
    const s = cum(p.line);
    let y = p.line.map(q => at(H, ...q));
    const n = y.length;

    if (!pass || !p.roll) for (let it = 0; it < (p.roll ? 60 : 12); it++) y = y.map((v, i) => (i && i < n - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v));
    if (!pass && p.roll) y = y.map((v, i) => v + 0.42 * ss((Math.min(s[i], s[n - 1] - s[i]) - 15) / 20) * Math.sin(2 * Math.PI * (s[i] / 29 + 0.35 * Math.sin(s[i] / 61))));
    const pin = p.line.map(q => deckAt(...q, 4)?.y ?? (wetY ? wetY(p, q) : p.wet && lakeD(...q) < 1.06 ? 7.3 : undefined));
    y = y.map((v, i) => pin[i] ?? v);
    const lim = p.g * 1.05;
    for (let it = 0; it < 400; it++) {
      let bad = 0;
      for (let i = 1; i < n; i++) {
        const L = s[i] - s[i - 1],
          d = y[i] - y[i - 1],
          e = Math.abs(d) - lim * L;
        if (e > 0.005) {
          bad++;
          const a = i > 1 && pin[i - 1] === undefined,
            b = i < n - 1 && pin[i] === undefined,
            m = (Math.sign(d) * e) / (a && b ? 2 : 1);
          if (a) y[i - 1] += m;
          if (b) y[i] -= m;
        }
      }
      if (!bad) break;
    }
    p.y = y;
    p.s = s;
    const R = p.w + 3.2,
      own = new Map();
    for (let i = 1; i < n; i++) {
      const A = p.line[i - 1],
        B = p.line[i],
        dx = B[0] - A[0],
        dz = B[1] - A[1],
        L2 = dx * dx + dz * dz || 1;
      for (let b = Math.ceil((Math.min(A[1], B[1]) - R + HALF) / CELL); b <= (Math.max(A[1], B[1]) + R + HALF) / CELL; b++)
        for (let a = Math.ceil((Math.min(A[0], B[0]) - R + HALF) / CELL); a <= (Math.max(A[0], B[0]) + R + HALF) / CELL; a++) {
          const x = X(a),
            z = X(b),
            t = cl(((x - A[0]) * dx + (z - A[1]) * dz) / L2, 0, 1),
            d = Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t);
          if (d > R || DECKS.some(q => Math.hypot(x - q.c[0], z - q.c[1]) < 30 && streamD(x, z)[0] < q.half - q.st.w - 3)) continue;
          const k = b * N + a,
            o = own.get(k);
          if (!o || d < o[0]) own.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]);
        }
    }
    for (const [k, [d, v]] of own) {
      const w = 1 / (0.3 + d * d),
        o = sum.get(k) || [0, 0];
      o[0] += v * w;
      o[1] += w;
      sum.set(k, o);
    }
  }
  for (const [k, o] of sum) if (!cons.has(k) && lakeD(X(k % N), X((k / N) | 0)) > 1) cons.set(k, o[0] / o[1]);
  fit(cons);
}
for (let pass = 0; pass < 14; pass++) settle(pass, sqCells(), PATHS);
carve();
// the lakes keep their beds, whatever was fitted beside or over them
for (let j = 0; j < N; j++)
  for (let i = 0; i < N; i++) {
    const [d, l] = which(X(i), X(j));
    if (d < 1) H[j * N + i] = Math.min(H[j * N + i], l.y - ss((1 - d) / 0.45) * 3.6 - 0.3);
  }
// ---------- the second go (Finn, 2026-12-29): more water, trails over it, two roads. All of the above is laid first and as it always was; then the new lakes are sunk, the trails that go are
// taken up, the new ones routed, and the ground fitted again only near what is new: everywhere else keeps the height it had to the centimetre. ----------
const WAS = Float32Array.from(H),
  V = (x, z) => [Math.round((x + HALF) / CELL), Math.round((z + HALF) / CELL)];
const spline = b => {
  const v = [];
  for (let i = 0; i + 1 < b.length; i++) {
    const [p, q, u, w] = [b[Math.max(0, i - 1)], b[i], b[i + 1], b[Math.min(b.length - 1, i + 2)]];
    for (let k = 0; k < 12; k++) {
      const t = k / 12;
      v.push([0, 1].map(j => 0.5 * (2 * q[j] + (u[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * u[j] - w[j]) * t * t + (3 * q[j] - p[j] - 3 * u[j] + w[j]) * t ** 3)));
    }
  }
  v.push(b.at(-1).slice(0, 2));
  return resample(v, 3);
};
const inPoly = (x, z, p) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
};
const inside = (x, z, p) => {
  let d = 1e9;
  for (let i = 0; i < p.length; i++) d = Math.min(d, segD(x, z, p[i], p[(i + 1) % p.length]));
  return inPoly(x, z, p) ? d : -d;
};
const lineD = (x, z, l) => {
  let d = 1e9;
  for (let i = 1; i < l.length; i++) d = Math.min(d, segD(x, z, l[i - 1], l[i]));
  return d;
};
// Zipper's end curled round on itself where it meets Lake Loop, which is boards over The Narrows now: it stops where it first gets there
PATHS.find(p => p.n === 'Zipper').line.splice(-3);
const CREEKS = CHANNELS.map(c => spline(c));
const FIXED = MORE.filter(s => s.boards || s.hop).map(s => spline(s.v)),
  LIFT_ENDS = [...LIFTS.flatMap(l => [stand(l, 'from'), stand(l, 'to')]), ...NEW_LIFTS.flatMap(l => [l.from, l.to])];
// how far a place is from everything that has to stay dry
const dry = (x, z) => {
  let k = 1e9;
  for (const n in SQ) k = Math.min(k, Math.max(Math.abs(x - SQ[n][0]) - SQ[n][2], Math.abs(z - SQ[n][1]) - SQ[n][3]) - 5);
  for (const [a, b, r] of KEEP_DRY) k = Math.min(k, Math.hypot(a - x, b - z) - r);
  for (const [a, b] of LIFT_ENDS) k = Math.min(k, Math.hypot(a - x, b - z) - 16);
  for (const d of DECKS) k = Math.min(k, Math.hypot(d.c[0] - x, d.c[1] - z) - d.half - 9);
  return k;
};
// The waters: v is about how many metres a place is in from the shore, under 0 out of it; a bog's is that of its pools, and `e` that of the bog itself.
const WET = [...NEW_LAKES, ...BOGS].map((l, i) => ({ ...l, bog: i >= NEW_LAKES.length, y: typeof l.y === 'string' ? L_(l.y).y : l.y, v: new Float32Array(N * N).fill(-99), e: new Float32Array(N * N).fill(-99) }));
WET.forEach((l, i) => {
  const xs = l.p.map(p => p[0]),
    zs = l.p.map(p => p[1]),
    [i0, j0] = V(Math.min(...xs) - 60, Math.min(...zs) - 60),
    [i1, j1] = V(Math.max(...xs) + 60, Math.max(...zs) + 60);
  for (let b = Math.max(0, j0); b <= Math.min(N - 1, j1); b++)
    for (let a = Math.max(0, i0); a <= Math.min(N - 1, i1); a++) {
      const x = X(a),
        z = X(b),
        k = b * N + a,
        e = inside(x, z, l.p) + 9 * noise(x / 26, z / 26) + 4 * noise(x / 11, z / 11);
      if (e < -42) continue;
      let v = Math.min(e, dry(x, z));
      for (const o of LAKES) v = Math.min(v, (one(o, x, z) - 1) * Math.min(o.rx, o.rz) - (o.y === l.y ? 0 : 14));
      l.e[k] = v;
      if (l.bog) {
        const isl = noise(x / 24 + i * 9, z / 24) * 0.75 + noise(x / 9, z / 9 + i) * 0.45;
        v = Math.min(v - 4, (-0.12 - isl) * 22);
        for (const f of FIXED) v = Math.min(v, lineD(x, z, f) - 4.5);
        for (const c of CREEKS) v = Math.max(v, Math.min(4.3 + 1.3 * noise(x / 15, z / 15) - lineD(x, z, c), dry(x, z), e - 1));
        for (const s of STREAMS) { const [d, u] = segNear(x, z, s.line), y = s.at(u); if (y < l.y - 0.3) v = Math.min(v, d - s.w / 2 - (y < l.y - 1 ? 10 : 6)); }      // no pool hangs over a river that runs lower
      } else {
        const isl = noise(x / 36 + i * 9, z / 36) * 0.8 + noise(x / 13, z / 13 + i) * 0.3;
        if (e > 6) v = Math.min(v, (0.16 + l.thr * 0.5 - isl) * 30);
        for (const [p, q, r] of ISLETS) v = Math.min(v, Math.hypot(p - x, q - z) - r);
        for (const [p, q] of NECKS) v = Math.min(v, segD(x, z, p, q) - 5);
      }
      l.v[k] = v;
    }
});
// The land round them: a bank up from the water, islands standing out of it, a bog flat and firm; and where the land lay lower than the water, a rim that holds it.
const BANK = 34;
for (let k = 0; k < N * N; k++)
  for (const l of WET) {
    const v = l.v[k],
      e = l.e[k];
    if (e < -BANK) continue;
    if (v > 0) H[k] = Math.min(H[k], l.y - 0.4 - Math.min(3.2, v * 0.22));
    else if (e > 0) H[k] = l.bog ? l.y + 0.2 + Math.min(0.25, -v * 0.02) : l.y + Math.min(3, 0.45 - v * 0.17);
    else {
      const lo = l.y + 0.5 - e * 0.12;
      H[k] = Math.max(mix(Math.min(H[k], lo + 60 * ss(-e / BANK)), H[k], ss(-e / BANK)), l.y + 0.5 - Math.max(0, -e - 8) * 0.3);
    }
  }
const wetAt = (x, z) => {
  let m = -99,
    w = null;
  for (const l of WET) {
    const v = at(l.v, x, z);
    if (v > m) [m, w] = [v, l];
  }
  return [m, w];
};
newD = (x, z) => 1 - wetAt(x, z)[0] * 0.02;
// what goes, what is a trail now, and the new ones
const LAID = new Set(RELAID.map(s => s.n));
const TAKEN = [];
for (let i = PATHS.length - 1; i >= 0; i--) {
  if (GONE.has(PATHS[i].n) || LAID.has(PATHS[i].n)) TAKEN.push(PATHS.splice(i, 1)[0].line);
  else if (PATHS[i].k === 'gravel') Object.assign(PATHS[i], { k: 'dirt', w: Math.min(PATHS[i].w, 1.8), c1: 1 });
}
near.fill(0);
for (const p of PATHS) mark(p.line);
{
  // the bench a trail left behind it goes back to a plain hillside, but on the level squares and where Story mode's thaw is played
  const old = new Set(), step = (l, r, f) => { for (const [x, z] of l) { const [i, j] = V(x, z); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) f((j + b) * N + i + a); } };
  for (const l of TAKEN) step(l, 3, k => old.add(k));
  for (const p of PATHS) step(p.line, 2, k => old.delete(k));
  for (const k of old) { const x = X(k % N), z = X((k / N) | 0); if ((x > 2 && x < 114 && z > -472 && z < -394) || Object.values(SQ).some(q => Math.abs(x - q[0]) < q[2] + 5 && Math.abs(z - q[1]) < q[3] + 5) || lakeD(x, z) < 1.06 || streamD(x, z)[0] < 14) old.delete(k); }
  for (let it = 0; it < 400; it++) for (const k of old) H[k] = (H[k - 1] + H[k + 1] + H[k - N] + H[k + N]) / 4;
}
const NEWER = [];
for (const s of [...RELAID, ...MORE]) {
  let line = [];
  if (s.boards || s.hop) line = spline(s.v);
  else {
    let hd = null;
    for (let i = 1; i < s.v.length; i++) {
      const r = route(s.v[i - 1], s.v[i], s, hd) ?? route(s.v[i - 1], s.v[i], { ...s, c: 90 }, null);
      if (!r) {
        missing.push(s.n + ' ' + i);
        continue;
      }
      hd = r.hd;
      const l = r.line;
      l[0] = s.v[i - 1];
      l[l.length - 1] = s.v[i];
      line.push(...(line.length ? l.slice(1) : l));
    }
    if (line.length < 3) continue;
    line = smooth(s.park ? openHairpins(resample(line, 3), 7) : line, 3, TURNR[s.k]);
    line = cross(line, s);
  }
  // an end that stops short of the trail it is for goes on to it
  for (const end of [0, 1]) {
    const e = line.at(end ? -1 : 0);
    let b = null;
    for (const p of PATHS) for (const q of p.line) { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < 32 && (!b || d < b[0])) b = [d, q]; }
    if (!b || b[0] < 1) continue;
    const add = resample([e, b[1]], 3).slice(1);
    add[add.length - 1] = [...b[1]];
    line = end ? [...line, ...add] : [...add.reverse(), ...line];
  }
  const p = { ...s, line };
  PATHS.push(p);
  NEWER.push(p);
  mark(line);
}
meet();
// the ground, fitted again round what is new
const fresh = new Uint8Array(N * N),
  touched = new Set(NEWER);
for (let k = 0; k < N * N; k++) if (Math.abs(H[k] - WAS[k]) > 0.05) fresh[k] = 1;
for (const p of NEWER) for (const [x, z] of p.line) { const [i, j] = V(x, z); fresh[j * N + i] = 1; }
const ROADED = ROADS.map(r => ({ ...r, line: spline(r.v), k: 'road', w: 3 }));
for (const [x, z] of ROADED[0].line) { const [i, j] = V(x, z); fresh[j * N + i] = 1; }
for (const { from, to } of NEW_LIFTS) for (const e of [from, to]) { const [i, j] = V(...e); fresh[j * N + i] = 1; }
for (const p of PATHS) if (p.line.some(q => { const [i, j] = V(...q); return fresh[j * N + i]; })) touched.add(p);
const HOLD = [];
{
  const NEAR = 9, row = new Uint8Array(N * N), by = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (fresh[j * N + i]) for (let a = Math.max(0, i - NEAR); a <= Math.min(N - 1, i + NEAR); a++) row[j * N + a] = 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (row[j * N + i]) for (let b = Math.max(0, j - NEAR); b <= Math.min(N - 1, j + NEAR); b++) by[b * N + i] = 1;
  // Last Chair's ground, where the thaw's water stands level to the inch (src/year/thaw.js): as it was, whatever is new beside it
  const THAW = (x, z) => x >= 0 && x <= 116 && z >= -474 && z <= -392;
  for (let k = 0; k < N * N; k++) if (!by[k] || THAW(X(k % N), X((k / N) | 0))) HOLD.push(k);
}
const DECK_UP = 0.5,                                      // how far boards over open water stand over it
  PADS = NEW_LIFTS.flatMap(l => [l.from, l.to]).map(([x, z]) => {
    const cells = [];
    for (let a = -10; a <= 10; a += CELL) for (let b = -10; b <= 10; b += CELL) { const [i, j] = V(x + a, z + b); cells.push(j * N + i); }
    return { cells, y: cells.reduce((s, k) => s + H[k], 0) / cells.length };
  });
// the open water a trail is over, or null: a new lake, or an old one that a new trail goes out on
const over = (p, q) => {
  const [v, l] = wetAt(...q), [d, o] = which(...q);
  return v > -1.5 && !l.bog ? l : p.hop && d < 1.02 ? o : null;
};
const wetY = (p, q) => {
  const l = over(p, q);
  if (l) return l.y + DECK_UP;
  return p.wet && which(...q)[0] < 1.06 ? 7.3 : undefined;
};
for (let pass = 0; pass < 10; pass++) {
  const cons = sqCells();
  for (const k of HOLD) cons.set(k, WAS[k]);
  for (const d of PADS) for (const k of d.cells) cons.set(k, d.y);
  for (let k = 0; k < N * N; k++) for (const l of WET) if (l.v[k] > 0 || (l.bog && l.e[k] > 0)) cons.set(k, H[k]);
  settle(pass + 1, cons, [...touched, ROADED[0]], wetY);
}
for (const p of PATHS) if (!touched.has(p)) p.y = p.line.map(q => at(H, ...q));
carve();
for (let k = 0; k < N * N; k++) {
  const x = X(k % N), z = X((k / N) | 0), [d, l] = which(x, z);
  if (d < 1) H[k] = Math.min(H[k], l.y - ss((1 - d) / 0.45) * 3.6 - 0.3);
  for (const l of WET) if (l.v[k] > 0) H[k] = Math.min(H[k], l.y - 0.4 - Math.min(3.2, l.v[k] * 0.22));
}
// The boards (src/boardwalks.js): wherever a trail goes over open water, and all the way through a bog. [x, z, how high, ...]
const BOARDS = [];
for (const p of PATHS) {
  const on = p.line.map(q => {
    if (over(p, q)) return 1;
    return p.boards && WET.some(l => l.bog && at(l.e, ...q) > -2) ? 2 : 0;
  });
  // on until the ground is out of the water, and straight on over any strip of land under 18 m: one bridge, not two that stop short of each other
  const low = k => { const [v, l] = wetAt(...p.line[k]); return v > -6 && !l.bog && at(H, ...p.line[k]) < l.y + 0.1; };
  for (let i = 1; i < on.length; i++) if (!on[i] && on[i - 1] && low(i)) on[i] = 1;
  for (let i = on.length - 2; i >= 0; i--) if (!on[i] && on[i + 1] && low(i)) on[i] = 1;
  for (let i = 1; i < on.length; i++) if (!on[i] && on[i - 1] && on.slice(i, i + 7).some(Boolean)) on[i] = on[i - 1];
  for (let i = 0; i < on.length; i++) {
    if (!on[i]) continue;
    let j = i;
    while (j + 1 < on.length && on[j + 1]) j++;
    const a = Math.max(0, i - 2), b = Math.min(on.length - 1, j + 2);
    const pts = [];
    for (let k = a; k <= b; k++) {
      const g = at(H, ...p.line[k]), end = k === a || k === b;
      pts.push([...p.line[k], end && !low(k) ? g + 0.03 : end ? wetAt(...p.line[k])[1].y + DECK_UP : wetAt(...p.line[k])[0] > -1.5 ? wetAt(...p.line[k])[1].y + DECK_UP : over(p, p.line[k]) ? over(p, p.line[k]).y + DECK_UP : Math.max(g + 0.2, g < 0.35 ? 0.55 : -99, on[k] ? 0 : p.y[k] + 0.05)]);      // (0.55: over a river's reach that lies at the sea's level)
    }
    for (let it = 0; it < 3; it++) for (let k = 1; k < pts.length - 1; k++) pts[k][2] = Math.max(at(H, ...p.line[a + k]) + 0.06, at(H, ...p.line[a + k]) < 0.35 ? 0.5 : -99, (pts[k - 1][2] + 2 * pts[k][2] + pts[k + 1][2]) / 4);
    if (b - a > 3) BOARDS.push({ n: p.n, w: p.w, ...(on[i] === 2 && { bog: 1 }), p: pts.flatMap(([x, z, y]) => [+x.toFixed(1), +z.toFixed(1), y]) });
    i = j;
  }
}
// Where an airboat lies: low mud by each place asked for, off every trail, facing the water; cut down to a hand or two over it, all the way out (a boat slides over no bank higher than 0.95 m, motors.js).
const AIRBOATS = BOATS.map(([bx, bz]) => {
  let b = null;
  const off = (x, z, r) => !PATHS.some(p => p.line.some(q => Math.hypot(q[0] - x, q[1] - z) < r));
  for (let x = bx - 34; x <= bx + 34; x += 2) for (let z = bz - 34; z <= bz + 34; z += 2) {
    const [v, l] = wetAt(x, z), d = Math.hypot(x - bx, z - bz) + 12 * Math.max(0, at(H, x, z) - l.y - 0.6);
    if (!l.bog || v > -3.2 || v < -5.5 || (b && d >= b[0]) || at(l.e, x, z) < 3 || !off(x, z, 7) || PATHS.some(p => p.line.some(q => Math.hypot(q[0] - x, q[1] - z) < 15 && at(H, ...q) > l.y + 1.1))) continue;
    let best = [-99, 0];
    for (let a = 0; a < 32; a++) { const t = (a / 32) * 2 * Math.PI, m = Math.min(...[7, 9, 11].map(r => wetAt(x + Math.sin(t) * r, z + Math.cos(t) * r)[0])); let far = 0; for (let r = 12; m > 1 && r < 60 && wetAt(x + Math.sin(t) * r, z + Math.cos(t) * r)[0] > 0.8; r += 2) far++; if (m + far > best[0]) best = [m + far, t]; }   // facing the longest open water
    if (best[0] > 1) b = [d, x, z, best[1], l.y];
  }
  if (!b) return null;
  const [, x, z, t, y] = b;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const [px, pz] = [i * CELL - HALF, j * CELL - HALF]; if (Math.abs(px - x) > 24 || Math.abs(pz - z) > 24) continue;
    const u = Math.max(0, Math.min(8, (px - x) * Math.sin(t) + (pz - z) * Math.cos(t))), d = Math.hypot(px - x - Math.sin(t) * u, pz - z - Math.cos(t) * u), k = j * N + i;
    if (off(px, pz, 4)) H[k] = Math.min(H[k], y + 0.3 + Math.max(0, d - 5.5) * 0.4);
  }
  return { x, z, heading: +t.toFixed(2) };
}).filter(Boolean);
console.log('airboats', JSON.stringify(AIRBOATS));
// The roads: along the land where they can be, over water on a deck, and well over any trail they are over at all.
const TOPWAYS = ROADED.map(r => {
  const L = r.line, s = cum(L), G = r.g, n = L.length,
    ground = L.map(q => at(H, ...q)),
    low = L.map((q, i) => (lakeD(...q) < 1.04 ? (which(...q)[0] < 1.04 ? which(...q)[1].y : wetAt(...q)[1].y) + 1.5 : -99));
  for (const [x, z, y] of r.v) if (y !== undefined) low[L.reduce((b, q, i) => (Math.hypot(q[0] - x, q[1] - z) < Math.hypot(L[b][0] - x, L[b][1] - z) ? i : b), 0)] = y;
  let y;
  for (let round = 0; round < 6; round++) {
    y = ground.map((g, i) => Math.max(g, low[i]));
    for (let it = 0; it < 30; it++) y = y.map((v, i) => (i && i < n - 1 ? Math.max(low[i], (y[i - 1] + 2 * v + y[i + 1]) / 4) : v));
    for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] - G * (s[i] - s[i - 1]));
    for (let i = n - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - G * (s[i + 1] - s[i]));
    for (let it = 0; it < 12; it++) y = y.map((v, i) => (i && i < n - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v));
    for (const [m, deep, long] of r.dips ?? []) y = y.map((v, i) => Math.max(low[i] - 0.4, v - deep * Math.max(0, Math.cos(Math.PI * cl((s[i] - m) / long, -0.5, 0.5))) ** 2));
    let more = 0;
    for (const p of PATHS) p.line.forEach((q, k) => {
      for (let i = 4; i < n - 4; i++) if (Math.abs(L[i][0] - q[0]) < 4 && Math.abs(L[i][1] - q[1]) < 4) {
        const under = wetY(p, q) ?? at(H, ...q), up = y[i] - under;
        if (up > 0.7 && up < 3.7 && low[i] < under + 3.9) { low[i] = under + 3.9; more++; }
      }
    });
    if (!more) break;
  }
  const lean = L.map((q, i) => { const a = L[Math.max(0, i - 3)], b = L[Math.min(n - 1, i + 3)], u = [q[0] - a[0], q[1] - a[1]], w = [b[0] - q[0], b[1] - q[1]]; return cl(-(u[0] * w[1] - u[1] * w[0]) / 81 * 0.16, -0.08, 0.08); });
  for (let it = 0; it < 8; it++) for (let i = 1; i < n - 1; i++) lean[i] = (lean[i - 1] + 2 * lean[i] + lean[i + 1]) / 4;
  lean[0] = lean[n - 1] = 0;
  const gr = y.slice(4).map((v, i) => Math.abs(v - y[i]) / (s[i + 4] - s[i]));
  const bend = L.map((_, i) => radius(L, i, 2)).slice(2, -2), kinds = bend.reduce((o, v) => (o[v < 14 ? 'hairpin' : v < 28 ? 'tight' : v < 60 ? 'sweeper' : v < 140 ? 'open' : 'straight'] += 3, o), { hairpin: 0, tight: 0, sweeper: 0, open: 0, straight: 0 });
  console.log(r.n, JSON.stringify(kinds), 'tightest', Math.min(...bend).toFixed(1), Math.round(s.at(-1)) + 'm', 'max', (100 * Math.max(...gr)).toFixed(0) + '%', 'from', y[0].toFixed(1), 'to', y.at(-1).toFixed(1), 'top over land', Math.max(...y.map((v, i) => v - ground[i])).toFixed(1));
  return { n: r.n, half: r.half, high: 1.4, y, lean, line: L };
});
// A water as the game takes it: the shores traced round the field, holes joined to them by a seam, and nothing smaller than a puddle.
const shores = (l, least) => {
  const v = l.v, F = k => (Math.abs(v[k]) < 0.05 ? -0.05 : v[k]), next = new Map(), pt = new Map();
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const c = [j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i], on = c.map(k => F(k) > 0);
    if (on.every(Boolean) || !on.some(Boolean)) continue;
    const cut = e => { const a = c[e], b = c[(e + 1) % 4], id = Math.min(a, b) * 2 + (Math.abs(a - b) === 1 ? 0 : 1); if (!pt.has(id)) { const t = F(a) / (F(a) - F(b)); pt.set(id, [mix(X(a % N), X(b % N), t), mix(X((a / N) | 0), X((b / N) | 0), t)]); } return id; };
    const ins = [], outs = [];
    for (let e = 0; e < 4; e++) { if (on[e] && !on[(e + 1) % 4]) outs.push(e); if (!on[e] && on[(e + 1) % 4]) ins.push(e); }
    for (const o of outs) { let e = o; do e = (e + 3) % 4; while (!ins.includes(e)); next.set(cut(o), cut(e)); }          // each saddle keeps its two corners of water apart
  }
  const loops = [];
  while (next.size) {
    const o = []; let id = next.keys().next().value;
    while (next.has(id)) { o.push(pt.get(id)); const n = next.get(id); next.delete(id); id = n; }
    if (o.length > 5) loops.push(o);
  }
  const area = l => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2,
    big = loops.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a), loops[0]),
    way = Math.sign(area(big)),
    outer = loops.filter(o => area(o) * way > least),
    holes = loops.filter(o => area(o) * way < -20);
  // an even shore: every point eased a little, then the ones a straight line stands in for left out
  const thin = l => { const e = l.map((p, i) => [0, 1].map(c => (l.at(i - 1)[c] + 2 * p[c] + l[(i + 1) % l.length][c]) / 4)), o = [e[0]]; for (let i = 1; i < e.length; i++) { const a = o.at(-1), b = e[(i + 1) % e.length]; if (segD(...e[i], a, b) > 0.35 || Math.hypot(e[i][0] - a[0], e[i][1] - a[1]) > 14) o.push(e[i]); } return o; };
  return outer.map(o => {
    let out = thin(o);
    for (const h of holes.filter(h => inPoly(...h[0], o)).map(thin).sort((a, b) => Math.min(...a.map(p => p[0])) - Math.min(...b.map(p => p[0])))) {
      let b = [1e9]; out.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, i, j]; }));
      out = [...out.slice(0, b[1] + 1), ...h.slice(b[2]), ...h.slice(0, b[2] + 1), ...out.slice(b[1])];
    }
    return out;
  });
};
const NEW_WATER = WET.flatMap(l => shores(l, l.bog ? 45 : 250).map(p => ({ n: l.n, y: l.y, p })));
console.log('new water', WET.map(l => `${l.n} ${NEW_WATER.filter(w => w.n === l.n).length} ${(l.v.reduce((s, v) => s + (v > 0), 0) * 16 / 4047).toFixed(1)} acres`).join(', '), 'points', NEW_WATER.reduce((s, w) => s + w.p.length, 0));
console.log('boards', BOARDS.length, Math.round(BOARDS.reduce((s, b) => s + b.p.length / 3 * 3, 0)) + 'm', 'missing', missing.join(', '), 'held', Math.round(100 * HOLD.length / N / N) + '%');
if (process.argv[2] === 'stat') {
  console.log('missing', missing);
  const rows = {};
  let tot = 0;
  for (const p of PATHS) {
    const y = p.line.map(q => at(H, ...q)),
      s = p.s,
      L = s.at(-1);
    tot += L;
    let gm = 0,
      wh,
      n12 = 0,
      bends = 0,
      last = -99,
      up = 0,
      dn = 0;
    for (let i = 4; i < y.length; i++) {
      if (streamD(...p.line[i])[0] < 9 || streamD(...p.line[i - 4])[0] < 9) continue;
      const g = Math.abs(y[i] - y[i - 4]) / (s[i] - s[i - 4]);
      if (g > gm) {
        gm = g;
        wh = p.line[i].map(Math.round) + ' @' + Math.round(s[i]);
      }
      if (g > 0.12) n12++;
    }
    for (let i = 1; i < y.length; i++) {
      const d = y[i] - y[i - 1];
      d > 0 ? (up += d) : (dn -= d);
    }
    const rad = p.line.map((_, i) => radius(p.line, i, 2)).slice(3, -3);
    let inb = 0;
    for (const r of rad) {
      if (r < 30) {
        if (!inb) bends++;
        inb = 4;
      } else if (inb) inb--;
    }
    console.log(
      p.n.padEnd(20),
      p.k.padEnd(7),
      Math.round(L) + 'm',
      'up',
      Math.round(up),
      'dn',
      Math.round(dn),
      'max',
      (gm * 100).toFixed(0) + '%',
      '>12%',
      Math.round((100 * n12) / y.length) + '%',
      'minR',
      Math.min(...rad).toFixed(1),
      wh,
      'bends',
      bends,
      'every',
      Math.round(L / Math.max(1, bends)),
    );
  }
  console.log('km', (tot / 1000).toFixed(1));
  {
    const b = {};
    let all = 0,
      upM = 0;
    for (const p of PATHS) {
      const y = p.line.map(q => at(H, ...q));
      for (let i = 8; i < y.length; i++) {
        if ([0, 4, 8].some(o => streamD(...p.line[i - o])[0] < 9)) continue;
        const g = Math.abs(y[i] - y[i - 8]) / (p.s[i] - p.s[i - 8]),
          k = g < 0.03 ? '<3%' : g < 0.06 ? '3-6%' : g < 0.1 ? '6-10%' : '>10%';
        b[k] = (b[k] || 0) + 1;
        all++;
      }
    }
    console.log(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round((100 * v) / all)])));
  }
  let wet = 0;
  for (const l of LAKES) {
    let c = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (one(l, X(i), X(j)) < 1) c++;
    wet += (c * 16) / 1e4;
    console.log(l.n, 'y', l.y, 'ha', ((c * 16) / 1e4).toFixed(1));
  }
  console.log('lakes ha', wet.toFixed(1));
  for (const s of STREAMS) console.log(s.n, s.falls.map(f => ((s.y0 - s.y1) * f[1]).toFixed(1)).join(' '));
  let n = 0,
    s20 = 0,
    s30 = 0,
    mx = 0;
  for (let j = 2; j < N - 2; j++)
    for (let i = 2; i < N - 2; i++) {
      const k = j * N + i;
      if (H[k] < 0 || lakeD(X(i), X(j)) < 1) continue;
      const g = Math.hypot(H[k + 1] - H[k - 1], H[k + N] - H[k - N]) / 8;
      n++;
      if (g > 0.2) s20++;
      if (g > 0.3) s30++;
      mx = Math.max(mx, H[k]);
    }
  console.log('land ha', Math.round((n * 16) / 1e4), '>20%', Math.round((100 * s20) / n), '>30%', Math.round((100 * s30) / n), 'top', mx.toFixed(0));
  for (const l of LIFTS) {
    const a = q(l.from),
      b = q(l.to);
    console.log(l.n, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])), 'rise', (at(H, ...b) - at(H, ...a)).toFixed(0));
  }
}

// ---------- what the game reads ----------
const SIZE = 1800,
  FINE = 2,
  n = SIZE / FINE + 1,
  h = new Float32Array(n * n);
// cubic-ish: sample with a small blur to hide the 4 m facets
for (let j = 0; j < n; j++)
  for (let i = 0; i < n; i++) {
    const x = i * 2 - 900,
      z = j * 2 - 900;
    h[j * n + i] = (at(H, x, z) * 2 + at(H, x - 1.5, z) + at(H, x + 1.5, z) + at(H, x, z - 1.5) + at(H, x, z + 1.5)) / 6;
  }
let lo = 1e9;
for (const v of h) lo = Math.min(lo, v);
lo = Math.max(lo, -14);
const dm = new Int16Array(n * n);
h.forEach((v, k) => (dm[k] = Math.round((Math.max(v, lo) - lo) * 10)));
const f = p => p.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const ring = [];
for (let d = -180; d <= 180; d += 1.2) {
  const a = (d * Math.PI) / 180;
  let r = 890 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
  r = Math.min(r, 1000);
  let R = r;
  for (; R > 60; R -= 1.5) {
    const x = -60 + Math.cos(a) * R,
      z = Math.sin(a) * R;
    if (Math.abs(x) < 899 && Math.abs(z) < 899 && at(H, x, z) > 0) break;
  }
  ring.push([-60 + Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5)]);
}
const w = ring[0],
  sea = [[-902, -902], [-902, w[1]], ...ring, [-902, w[1] + 0.01], [-902, 902], [902, 902], [902, -902]];
// A river's last reach, below its last falls, lies at the sea's level: the sea runs up into it. (It was a dry bed until 2026-12-29.)
const REACH = STREAMS.filter(s => !s.to).flatMap(s => {
  const v = new Float32Array(N * N).fill(-99), last = s.falls.at(-1)[0];
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    const x = X(a), z = X(b), [d, u] = segNear(x, z, s.line);
    if (d < 24 && u > last) v[b * N + a] = Math.min(-H[b * N + a] * 4, 22 - d, 2 - inside(x, z, sea));
  }
  return shores({ v }, 45).map(q => ({ n: s.n, y: 0, p: q }));
});
console.log('reaches of the sea', REACH.map(r => `${r.n} ${r.p.length}`).join(', '));
const blob = (x, z, a, b = a, k = 0) =>
  Array.from({ length: 28 }, (_, i) => {
    const t = (i / 28) * 6.283,
      q = 1 + 0.13 * Math.sin(3 * t + k) + 0.08 * Math.sin(5 * t + 2 * k);
    return [x + Math.cos(t) * a * q, z + Math.sin(t) * b * q];
  });
const open = [
  { t: 'meadow', n: 'the plaza', p: blob(-255, 40, 150, 140, 1) },
  { t: 'meadow', n: 'Main Street', p: blob(-430, 40, 130, 60, 2) },
  { t: 'meadow', n: 'the river meadow', p: blob(-450, -60, 180, 60, 4) },
  { t: 'meadow', n: 'Disc golf', p: blob(-560, 165, 90, 75, 5) },
  { t: 'meadow', n: 'the farm', p: blob(-490, 255, 75, 45, 5) },
  { t: 'meadow', n: 'South Shore', p: blob(60, 275, 240, 42, 3) },
  { t: 'meadow', n: 'the island', p: blob(125, 5, 70, 62, 3) },
  { t: 'meadow', n: 'the high meadow', p: blob(560, -10, 80, 120, 7) },
  { t: 'meadow', n: 'the high meadow', p: blob(690, 60, 90, 170, 8) },
  { t: 'meadow', n: 'North Shore', p: blob(170, -262, 190, 36, 9) },
  { t: 'meadow', n: 'the north junction', p: blob(40, -430, 150, 48, 6) },
  { t: 'meadow', n: 'the south junction', p: blob(20, 445, 130, 46, 8) },
  { t: 'sparse', n: 'the summit', p: blob(150, -615, 130, 55, 2) },
  {
    t: 'slickrock',
    n: 'Sunny Side',
    p: [
      [-330, -650],
      [-170, -650],
      [-130, -560],
      [-120, -430],
      [-120, -330],
      [-190, -300],
      [-290, -370],
      [-350, -480],
    ],
  },
  { t: 'sparse', n: 'Lantern Top', p: blob(-190, 635, 90, 40, 2) },
  { t: 'sparse', n: 'Fog Shore', p: blob(-20, -790, 120, 30, 2) },
  ...AIRBOATS.map(b => ({ t: 'meadow', n: 'an airboat', p: blob(b.x, b.z, 5.5) })),
  { t: 'meadow', n: 'Moss Field', p: blob(-300, 400, 110, 75, 6) },
  {
    t: 'beach',
    n: 'the Strand',
    p: [
      [-760, -60],
      [-640, -60],
      [-630, 60],
      [-640, 260],
      [-740, 280],
    ],
  },
];
const COL = [0x4f7fa8, 0xe8c86a, 0xb5533c, 0xe8dcc0, 0x7a9a7e, 0xd9c9a0, 0xc97b5a, 0x9c6b8a, 0x5f8f8a, 0xe0a070];
const row = [];
{
  let c = 0;
  const ms = PATHS.find(p => p.n === 'Main Street').line,
    ss = PATHS.find(p => p.n === 'South Street').line,
    near = (l, i, v) => l.reduce((a, b) => (Math.abs(b[i] - v) < Math.abs(a[i] - v) ? b : a));
  for (let x = -310; x >= -500; x -= 14.5)
    for (const s of [-1, 1]) {
      const z = near(ms, 0, x)[1] + s * 11.5;
      row.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: 11.5, d: 10, h: 4.6 + ((c * 7) % 5) * 0.8, color: COL[c++ % 10], roof: 'gable', porch: c % 2 === 0 || undefined });
    }
  for (let z = 88; z <= 165; z += 14.5)
    for (const s of [-1, 1]) {
      const x = near(ss, 1, z)[0] + s * 11.5;
      row.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: 10, d: 11.5, h: 4.6 + ((c * 7) % 5) * 0.8, color: COL[c++ % 10], roof: 'gable', porch: c % 3 === 0 || undefined });
    }
}
const KEEP = row.filter(b => lakeD(b.x, b.z) > 1.12 && !PATHS.some(p => p.line.some(q => Math.abs(q[0] - b.x) < b.w / 2 + 3.6 && Math.abs(q[1] - b.z) < b.d / 2 + 3.6)));
// The game's own places in town are its first four buildings: the co-op, the café, the bike shop, and your garage, which stands back
// from the street with a yard's room either side.
const TOWNHALL = (x, z) => KEEP.findIndex(b => Math.hypot(b.x - x, b.z - z) < 4);
const FIRST = [
  [-324.5, 28.5],
  [-339, 28.5],
  [-324.5, 51.5],
].map(([x, z]) => KEEP[TOWNHALL(x, z)]);
const GARAGE = { x: -404, z: 54.5, w: 12, d: 10, h: 4.8, color: 0xe8dcc0, roof: 'gable' };
const BUILDINGS = [
  ...FIRST,
  GARAGE,
  ...KEEP.filter(b => !FIRST.includes(b) && !(b.z > 45 && Math.abs(b.x - GARAGE.x) < 16 && b.z < 60)),
  { x: -272, z: 82, w: 16, d: 10, h: 8, color: 0xb5533c, roof: 'gable' },
  { x: -286, z: 82, w: 5, d: 5, h: 17, color: 0xb5533c, roof: 'low' }, // the transit hall and its clock
  { x: -425, z: -108, w: 24, d: 14, h: 9, color: 0x9c4a34, roof: 'gable' },
  { x: -407, z: -106, w: 6, d: 6, h: 13, color: 0xb8bcc0, round: 'silo' }, // the brewery
  { x: -500, z: 250, w: 20, d: 11, h: 6, color: 0x7a9a7e, roof: 'gable' },
  { x: -476, z: 262, w: 15, d: 9, h: 3.6, color: 0xcfe0dc, roof: 'gable' }, // the farm and its greenhouse
  { x: -330, z: -200, w: 20, d: 12, h: 8, color: 0x6a5a52, roof: 'gable' },
  { x: -316, z: -202, w: 4, d: 4, h: 15, color: 0x8a4a38, roof: 'low' }, // the ironworks
  { x: 588, z: -80, w: 11, d: 8, h: 5, color: 0x8a8f94, roof: 'gable' },
]; // the powerhouse on Upper Lake
// Shop fronts (src/townMesh.js). Only the first three can be gone into so far; the rest are the street's own.
{
  const AWN = [0xb8443a, 0x3f7d78, 0xd9a03c, 0x4a6d9a, 0x6f8f4e],
    NAMES = [
      'The Hub Bike Co-op',
      'The Coaster Cafe',
      'Wrenchberg Cycles',
      null,
      'Bread Depot',
      'Tire Depot',
      'Loose Screw Depot',
      'Velvet Saddle Co.',
      'Camera Depot',
      'Spoke & Word Books',
      'The Patch Kit',
      'Tandem Tea Room',
      'Chainline Barber',
      'Fern & Fender',
      'Bell Depot',
      'Quill Stem Paper Co.',
      'Second Wind Outfitters',
      'Noodle Depot',
      'Dynamo Electric',
      'The Lantern Works',
    ];
  const say = { 35: 'Transit Hall', 37: 'Drop Bar Brewing', 39: 'High Gear Farm', 41: 'Wrenchberg Ironworks' };
  BUILDINGS.forEach((b, i) => {
    if (b.round || b === GARAGE) return;
    const tower = b.w < 6 && b.h > 12,
      name = NAMES[i] ?? (i >= 25 && i < 35 ? null : say[i]);
    if (tower) {
      if (b.x === -286) b.front = { house: 1, clock: 1 };
      return;
    }
    b.front = name ? { sign: name, ...(!b.porch && i < 35 && { awning: AWN[i % 5] }) } : { house: 1 };
  });
}
// Street lamps, in pairs over Main Street and South Street, in the gaps between the buildings.
const LAMPS = [];
{
  const ms = PATHS.find(p => p.n === 'Main Street').line,
    ss = PATHS.find(p => p.n === 'South Street').line,
    near = (l, i, v) => l.reduce((a, b) => (Math.abs(b[i] - v) < Math.abs(a[i] - v) ? b : a)),
    r = v => +v.toFixed(1);
  for (let x = -302.8; x > -510; x -= 29) LAMPS.push([x, r(near(ms, 0, x)[1] - 4.5), x, r(near(ms, 0, x)[1] + 4.5)].map(r));
  for (let z = 80.8; z < 156; z += 29) LAMPS.push([r(near(ss, 1, z)[0] - 4.5), z, r(near(ss, 1, z)[0] + 4.5), z].map(r));
}
// Planted trees: a row behind each side of Main Street, an avenue round the inside of the Ring Road, and a ring round the fountain.
const PLANTED = [];
{
  const D = dice(77),
    clear = (x, z, m) =>
      !PATHS.some(p => p.line.some(q => Math.hypot(q[0] - x, q[1] - z) < m)) &&
      !BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 4 && Math.abs(z - b.z) < b.d / 2 + 4) &&
      streamD(x, z)[0] > 7,
    put = (x, z, s, k, m = 4.5) => clear(x, z, m) && PLANTED.push([+x.toFixed(1), +z.toFixed(1), +s.toFixed(2), k]);
  for (let x = -365; x > -515; x -= 10.5) for (const z of [12, 72]) if (!(z > 60 && x > -420)) put(x + D() * 3, z + D() * 5, 0.8 + D() * 0.5, 1);
  const ring = PATHS.filter(p => p.n === 'Ring Road');
  for (const p of ring) {
    const s = cum(p.line);
    let next = 8;
    for (let i = 1; i < p.line.length - 1; i++)
      if (s[i] > next) {
        next = s[i] + 15;
        const [x, z] = p.line[i],
          l = Math.hypot(-360 - x, 60 - z);
        put(x + ((-360 - x) / l) * 6.5, z + ((60 - z) / l) * 6.5, 0.9 + D() * 0.4, 1);
      }
  }
  for (let k = 0; k < 9; k++) put(-240 + Math.cos(k * 0.7 + 0.2) * 15, 40 + Math.sin(k * 0.7 + 0.2) * 15, 0.75, 1, 5.5);
}
const SAYS = { g1: 'the High Meadow', nj: 'the north junction', n1: 'the Summit', w1: 'the Warm Side', e1: 'the fern woods', sj: 'the south junction', s1: 'Maple Top', l1: 'Lantern Top' };
const lift = l => ({
  name: l.n,
  from: stand(l, 'from'),
  to: stand(l, 'to'),
  ...(l.kind && { kind: l.kind }),
  ...(l.mid && { mid: [SQ[l.mid][0], SQ[l.mid][1]] }),
  top: SAYS[l.to] ?? 'the top',
});
// the bike park trails' berms, tables and rollers
const berms = [],
  jumps = [];
for (const [i, p] of PATHS.entries())
  if (p.park) {
    const P = bikePark(p.line, p.park, { hAt: (x, z) => at(H, x, z), wetAt: (x, z) => lakeD(x, z) < 1.05 || streamD(x, z)[0] < 8, rand: dice(600 + i) });
    berms.push(...P.berms);
    jumps.push(...P.jumps.map(([x, z, ...r]) => [+x.toFixed(1), +z.toFixed(1), ...r.map(v => (typeof v === 'number' ? +v.toFixed(3) : v))]));
    console.log(p.n, P.berms.length, 'berms', P.jumps.length, 'jumps');
  }
// Sights: each found once. [kind, name, x, z, facing, what it says]
const SIGHTS = [
  ['fountain', 'The Wheel Fountain', -240, 40, 0, 'A fountain made of forty wheels. The water turns them, and they turn the water. Nobody can say which started it.', { low: 1 }],
  ['tub', 'The Tarn Tub', 20, -405, 0, 'A cedar tub on the junction meadow, with three chairlifts going over it. Somebody waves.'],
  ['cairn', 'Summit Cairn', 172, -628, 0, 'The top of the north hill. You can see the town, and the town can see you, and one of you is having lunch.'],
  ['firetower', 'Summit Lookout', 125, -628, 0, 'An old lookout with a desk, a kettle and a logbook. The last entry says: back in five minutes. It is from 1988.'],
  ['arch', 'Warm Arch', -213, -430, 0, 'An arch of rock that stays warm all night. Cats know about it.', { over: 'Hot Slab' }],
  ['hoodoo', 'Sundown Hoodoo', -300, -450, 0, 'A stack of stones that looks like a man in a hat until you get close. Then he looks like a stack of stones.'],
  ['skull', 'Lizard Skull', -180, -350, 0, 'Very small for a dinosaur. Very large for a lizard.'],
  // the windmills, one on each side of the flat middle, all in sight of the lake and turned to face it (Finn: "Windmills would be an amazing addition")
  ['mill', 'The Island Mill', 104, -16, -2.3, 'The mill on the little hill. When it turns fast the gondola hums the same note.', { size: 1.1, r: 14 }],
  ['mill', 'The High Meadow Mill', 452, 92, -1.8, 'It used to pump the lake up to the high meadow. On still nights, they say, it pumped the other way.', { size: 1.45, r: 16 }],
  ['mill', 'The South Shore Mill', 215, 262, -2.9, 'It ground oats for the ferry crews and pepper for the ferry crews who complained.', { size: 1.25, r: 15 }],
  ['mill', 'The North Shore Mill', 225, -248, -0.4, 'Swallows nest inside the cap. They ride round with it when the wind changes, and nobody has told them.', { size: 1.25, r: 15 }],
  ['mill', 'The River Mill', -315, -131, 1.6, 'The town mill. The baker sets the bread by it: forty turns, in a fair breeze.', { size: 1.2, r: 15 }],
  ['lighthouse', 'The Far Light', 770, 120, 0, 'The light at the east end. The lamp goes round twice for boats and once for bikes.'],
  ['bench', 'Sunset Bench', 105, 20, -1.57, 'The top of the little hill in the lake. Four ways down, and one way to sit.', { low: 1 }],
  ['picnic', 'Falls Table', 319, -114, 0, 'A picnic table in the noise of the falls. Good for eating with somebody you have run out of things to say to.', { low: 1 }],
  ['trough', 'Farm Trough', -520, 275, 0, 'A long wooden trough, always full. The horses are very polite about sharing.', { low: 1 }],
  ['scarecrow', 'Farm Scarecrow', -500, 275, 0, 'He wears a full 1994 team kit, and the crows ask him for gear ratios.'],
  ['picnic', 'South Shore Table', 60, 265, 0, 'Somebody has scratched a map of the whole island into this table. There is one trail on it you have not seen.', { low: 1 }],
  ['bench', 'Tarn Bench', -30, -450, 0, 'A bench by the high water. The cloud comes up through the trees here and sits next to you.', { low: 1 }],
  ['lantern', 'First Lantern', -150, 620, 0, 'A stone lantern on the south skyline. It is lit, and there is nobody here to light it.', { low: 1 }],
  ['lantern', 'Second Lantern', 30, 655, 0, 'The second lantern. It was lit just before you came over the rise.', { low: 1 }],
  ['torii', 'Maple Gate', 291.6, 550, 0, 'A red gate with nothing behind it but the way down.', { over: 'Red Leaf' }],
  ['bench', 'Moss Bench', -30, 470, 0, 'So mossy that sitting on it feels like interrupting.', { low: 1 }],
  ['anchor', 'Strand Anchor', -650, 90, 0, 'It belonged to the first ferry. The ferry has a new one, and does not visit.', { low: 1 }],
].map(([k, n, x, z, a, say, { over, ...more } = {}]) => {
  if (!over) return { k, n, x, z, a, say, ...more };
  const { line, w } = PATHS.filter(p => p.n === over).sort(
      (p, q) => Math.min(...p.line.map(c => Math.hypot(c[0] - x, c[1] - z))) - Math.min(...q.line.map(c => Math.hypot(c[0] - x, c[1] - z))),
    )[0], // a gate ridden through
    i = line.reduce((b, c, j) => (Math.hypot(c[0] - x, c[1] - z) < Math.hypot(line[b][0] - x, line[b][1] - z) ? j : b), 2),
    [p, q] = [line[i - 2], line[i + 2]];
  return { k, n, x: +line[i][0].toFixed(1), z: +line[i][1].toFixed(1), a: +Math.atan2(q[0] - p[0], q[1] - p[1]).toFixed(3), w: +(2 * (w ?? 1.6) + 1.6).toFixed(1), on: 1, say, ...more };
});
const r1 = v => +v.toFixed(1);
const GAPS = DECKS.filter(d => d.gorge),
  lips = d => [-1, 1].map(k => d.c.map((c, j) => r1(c + d.u[j] * d.half * k)));
const CROSSINGS = GORGES.map(g => {
  const d = GAPS.find(d => d.gorge === g),
    [a, b] = lips(d);
  return { name: g[5], style: g[4], a, b, trail: g[0], ...(g[6] && { broken: true }) };
});
// A trail stops at one lip of a gap and goes on from the other: the bridge brings its own piece of trail.
const cutAtGaps = l => {
  const out = [[]];
  l.forEach((p, i) => {
    const d = GAPS.find(d => Math.abs((p[0] - d.c[0]) * d.u[1] - (p[1] - d.c[1]) * d.u[0]) < 1 && Math.abs((p[0] - d.c[0]) * d.u[0] + (p[1] - d.c[1]) * d.u[1]) < d.half);
    if (!d) return void out.at(-1).push(p);
    const [a, b] = lips(d),
      near = Math.hypot(p[0] - a[0], p[1] - a[1]) < Math.hypot(p[0] - b[0], p[1] - b[1]) ? a : b;
    if (out.at(-1).length) {
      out.at(-1).push(near);
      out.push([]);
    }
    const next = l[i + 1];
    if (next && Math.abs((next[0] - d.c[0]) * d.u[0] + (next[1] - d.c[1]) * d.u[1]) >= d.half) out[out.length - 1] = [near];
  });
  return out.filter(q => q.length > 3);
};
const BR = DECKS.map((d, i) => ({
  gap: d.gorge,
  n: `${d.n} Bridge${DECKS.filter((o, k) => k < i && o.n === d.n && !o.gorge).length ? ' ' + (DECKS.filter((o, k) => k < i && o.n === d.n && !o.gorge).length + 1) : ''}`,
  a: d.u.map((u, k) => r1(d.c[k] - u * d.half)),
  b: d.u.map((u, k) => r1(d.c[k] + u * d.half)),
  w: d.w,
  style: d.style,
}))
  .filter(b => !b.gap)
  .map(({ gap, ...b }) => b);
for (const p of PATHS) {
  if (p.wet) {
    const l = p.line,
      wet = l.map((q, i) => (lakeD(...q) < 1.03 ? i : -1)).filter(i => i >= 0);
    if (wet.length) BR.push({ n: p.n, a: l[Math.max(0, wet[0] - 1)], b: l[Math.min(l.length - 1, wet.at(-1) + 1)], w: 4.4, style: 'boardwalk' });
  }
}
console.log('bridges', BR.length, BR.map(b => b.n + ' ' + Math.round(Math.hypot(b.a[0] - b.b[0], b.a[1] - b.b[1]))).join(', '));
// streams: level pieces end to end, stepping down where the falls are
const SW = [];
for (const st of STREAMS) {
  const l = st.line,
    s = cum(l),
    L = s.at(-1),
    cuts = [0, ...st.falls.map(f => f[0]), 1];
  for (let c = 0; c < cuts.length - 1; c++) {
    const lo2 = cuts[c] * L + (c ? 1.2 : 0),
      hi = cuts[c + 1] * L - (c < cuts.length - 2 ? 1.2 : 0),
      pts = [];
    const P = u => {
      let i = 1;
      while (i < l.length - 1 && s[i] < u) i++;
      const t = (u - s[i - 1]) / (s[i] - s[i - 1] || 1);
      return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t];
    };
    const A = [],
      B = [];
    for (let u = lo2; ; u = Math.min(hi, u + 4)) {
      const a = P(Math.max(0, u - 1)),
        b = P(Math.min(L, u + 1)),
        k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / k,
        nz = (b[0] - a[0]) / k,
        q = P(u),
        w = st.w / 2;
      A.push([q[0] + nx * w, q[1] + nz * w]);
      B.push([q[0] - nx * w, q[1] - nz * w]);
      if (u >= hi) break;
    }
    const y = st.at((cuts[c] + cuts[c + 1]) / 2);
    if (y < 0.4) continue;
    SW.push({ n: st.n, y: +(y - lo).toFixed(2), p: f([...A, ...B.reverse()]) });
  }
}
const places = {
  town: T,
  mown: [[62, -406, 9], [74, -406, 10], [86, -409, 13], [98, -412, 13], [103, -426, 11], [98, -440, 9]],      // Last Chair, where the road and the junction ran: the thaw's still water lies there
  townFlat: 48,
  snug: 0.85,
  buildings: BUILDINGS,
  coop: {
    name: 'The Hub Bike Co-op',
    x: FIRST[0].x,
    z: FIRST[0].z + 8,
    door: [FIRST[0].x, FIRST[0].z + 5],
    face: [0, 1],
    sells: ['frame', 'drivetrain', 'brakes', 'tyres'],
    coffee: true,
    maps: true,
  },
  shopName: 'Wrenchberg Cycles',
  framebuilder: 'Tube Depot',
  framesNear: [-345, -215],
  store: 'The Corner Cassette',
  post: 'Wrenchberg Post Office',
  bar: 'The Slipped Chain',
  bridges: BR,
  crossings: CROSSINGS,
  lowLifts: true,
  sheds: [
    ['Junction Hut', 78, -416, false, ['tyres', 'brakes'], true, false],
    ['High Meadow Hut', 520, -60, false, ['hubs', 'drivetrain'], true],
    ['Slab Kiosk', -165, -245, false, ['tyres', 'grips'], false, true],
    ['Lantern Hut', 46, 452, false, ['bars', 'saddle'], true],
    ['Lighthouse Shack', 715, 95, true, ['frame', 'saddle']],
  ],
  spawn: { x: FIRST[0].x + 6, z: FIRST[0].z + 11, heading: Math.PI / 2 },
  lifts: [...LIFTS.map(lift), ...NEW_LIFTS.map(({ n, ...l }) => ({ name: n, ...l }))],
  airboats: AIRBOATS,
  carriers: CARRY,
  boards: BOARDS.map(b => ({ ...b, p: b.p.map((v, i) => (i % 3 === 2 ? +(v - lo).toFixed(2) : v)) })),
  topways: TOPWAYS.map(({ n, half, high, y, lean, line }) => ({ n, half, high, shore: 1, pts: line.flatMap((q, i) => [+q[0].toFixed(1), +q[1].toFixed(1), +(y[i] - lo).toFixed(2), +lean[i].toFixed(3)]) })),
  gliders: [
    { name: 'Summit Launch', x: 150, z: -525 },
    { name: 'Lantern Top Launch', x: -190, z: 612 },
  ],
  helipad: { name: 'Lawn Pad', x: -330, z: -68 },
  sprints: [
    ['Lake Loop', 26, 14],
    ['Golden Hour', 24],
    ['Long Way Home', 24],
    ['Headwind', 24],
    ['Sundown', 22],
    ['Red Leaf', 26],
    ['Milk Run', 26],
    ['Shady Lane', 16],
  ],
  sights: SIGHTS,
  lamps: LAMPS,
  hides: [
    [-324.5, 20, 'behind the co-op'],
    [-324.5, 60, 'behind the bike shop'],
  ],
};
const out = {
  name: 'Wrenchberg',
  size: SIZE,
  cell: FINE,
  base: +lo.toFixed(2),
  steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: PATHS.flatMap(p => cutAtGaps(p.line).map(l => ({ k: p.k, w: p.w, n: p.n, p: f(l), ...((p.park || p.k === 'gravel' || p.c1) && { c: 1 }) }))),
  water: [...LAKES.map(l => ({ n: l.n, y: +(l.y - lo).toFixed(2), p: f(lakePoly(l)) })), ...SW, ...[...NEW_WATER, ...REACH].map(l => ({ n: l.n, y: +(l.y - lo).toFixed(2), p: f(l.p) })), { n: 'the Sound', y: +(-lo).toFixed(2), p: f(sea), deep: true }],
  open: open.map(o => ({ ...o, p: f(o.p) })),
  jumps,
  berms,
  biomes: [
    {
      n: 'Fog Shore',
      x: -20,
      z: -770,
      rx: 420,
      rz: 105,
      edge: 0.35,
      needles: [2050611, 2380344, 1788464],
      tall: 1.7,
      wide: 0.95,
      evergreen: true,
      summer: [3104570],
      floor: 6963248,
      grass: 5212741,
      bush: 3104570,
    },
    {
      n: 'Sunny Side',
      x: -235,
      z: -480,
      rx: 150,
      rz: 200,
      edge: 0.35,
      evergreen: true,
      needles: [5926984, 6650447],
      summer: [6978122, 7569999],
      tall: 0.6,
      wide: 0.95,
      grass: 11903080,
      floor: 11566936,
      bush: 9080678,
    },
    {
      n: 'High ground',
      x: 150,
      z: -600,
      rx: 200,
      rz: 90,
      edge: 0.35,
      larch: true,
      needles: [6265416, 6989136],
      tall: 0.95,
      wide: 0.8,
      floor: 9075269,
      grass: 8366160,
      autumn: [14725184, 14251819],
    },
    {
      n: 'Fern woods',
      x: 260,
      z: -440,
      rx: 300,
      rz: 170,
      edge: 0.35,
      evergreen: true,
      needles: [3041850, 3568198],
      summer: [4354110],
      tall: 1.25,
      wide: 1,
      floor: 5919280,
      grass: 5936704,
      bush: 3828545,
    },
    {
      n: 'Lantern hills',
      x: 40,
      z: 560,
      rx: 480,
      rz: 260,
      edge: 0.35,
      summer: [5212730, 5936192, 6986298],
      autumn: [13120042, 14239787, 11872302, 14706475, 14196794, 13120042],
      floor: 9062962,
      grass: 7316808,
      bush: 10107438,
    },
    {
      n: 'Lighthouse moor',
      x: 740,
      z: 30,
      rx: 150,
      rz: 330,
      edge: 0.35,
      evergreen: true,
      needles: [4153912, 4614716],
      summer: [4546607, 5204531],
      tall: 0.6,
      wide: 1.2,
      grass: 13218394,
      floor: 11115096,
      bush: 6978117,
    },
  ],
  rocks: [],
  trees: PLANTED,
  places,
  credit: 'Wrenchberg: made up.',
};
writeFileSync(new URL('../src/wheelhouse.js', import.meta.url), '// Generated by tools/build_wheelhouse.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
console.log('berms', berms.length, 'jumps', jumps.length, 'lo', lo);
