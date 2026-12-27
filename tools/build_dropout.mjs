// Builds src/dropout.js, Dropout: the skate island (Finn, 2026-12-26: "another map with skateparks and hills and all that good stuff but it's also the
// full functionality of the best day ever game"). Run: node tools/build_dropout.mjs (`stat` also prints each trail; `plan` writes the plan as a picture's data).
//
// The way of build_harvard.mjs: level squares (SQ), trails held to a grade, then the ground fitted to all of them. New here: paved downhill roads (`run`),
// each with a profile of its own that nothing roughens, and concrete (PARKS): skateparks, a drainage ditch, a dam's spillway, empty swimming pools. Both are
// exact shapes, worked out by src/parks.js wherever anything stands on them, not squares of the land's grid.
// Everything is in metres, x east and z south.
import { writeFileSync } from 'fs';
import { bikePark, dice } from './bikepark.mjs';
import { PARKS, DITCH, SPILLWAY } from './dropout_parks.mjs';
import { makeHill } from '../src/boardhill.js';
import { createParks } from '../src/parks.js';
import { OWN_SIZES } from '../src/ownSizes.js';
const NAME = 'Dropout';
const HALF = 900, CELL = 4, N = (2 * HALF) / CELL + 1;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const D = 180 / Math.PI;
const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 1973, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };

// The main road is the longboard's own hill, Kingpin Pass (src/boardhill.js), turned and set down whole: its bends and grades are what its slides are tuned on,
// so it is never bent to suit the island; the island is laid round it. From Kingpin's top to the west end of Main Street.
const TOP = [505, -625], TURN = -0.4807;
const PASS_ALL = makeHill(undefined, null, [1.4, 0.06]).P   /* (the banking it was laid with: the longboard page's own road has more since) */.map(p => [TOP[0] + p.x * Math.cos(TURN) + p.z * Math.sin(TURN), TOP[1] - p.x * Math.sin(TURN) + p.z * Math.cos(TURN), p.y, p.bank]), PASS = PASS_ALL.filter((_, i, l) => i % 2 === 0 || i === l.length - 1).map(p => p.slice(0, 3));
const KING = Math.round(PASS[0][2]);                            // how high Kingpin stands: the pass's own top
// How high the pass is by a spot (nearer counts for far more), and how far off it is.
const byPass = (x, z) => { let s = 0, w = 0, m = 1e9; for (let i = 0; i < PASS.length; i += 3) { const p = PASS[i], q = (p[0] - x) ** 2 + (p[1] - z) ** 2, a = 1 / (q * q + 40); s += a * p[2]; w += a; if (q < m) m = q; } return [s / w, Math.sqrt(m)]; };

// ---------- the land with nothing on it ----------
// The shore: [bearing from east towards south, how far out]. A straight beach to the west, a point to the south-west, bluffs to the east.
const SH = [[0, 842], [15, 850], [30, 830], [45, 830], [60, 800], [75, 790], [90, 800], [105, 800], [120, 800], [135, 830], [148, 800], [160, 775], [170, 752], [180, 745], [190, 756], [202, 800], [215, 850], [228, 860], [242, 840], [258, 832], [272, 850], [288, 900], [302, 1010], [311, 1060], [322, 1040], [334, 955], [345, 890], [360, 842]];
const shoreR = a => { const v = ((a % 360) + 360) % 360; let i = 1; while (SH[i][0] < v) i++; return mix(SH[i - 1][1], SH[i][1], ss((v - SH[i - 1][0]) / (SH[i][0] - SH[i - 1][0]))) + 14 * noise(v / 9 + 3, 7) * Math.min(1, Math.min(v, 360 - v) / 20) * (v > 155 && v < 205 ? 0.3 : 1); };
// A hill: its top, how far it reaches, broad at the foot and round on top.
const hill = (x, z, cx, cz, rx, rz, top, k = 1.15) => { const d = Math.hypot((x - cx) / rx, (z - cz) / rz); return d >= 1 ? 0 : top * ss(1.04 * (1 - d)) ** k; };
function base(x, z) {
  const inland = shoreR(Math.atan2(z, x) * D) - Math.hypot(x, z);
  if (inland < 0) return Math.max(-9, inland * 0.11 - 0.25);
  const n1 = noise(x / 95, z / 95), n2 = noise(x / 41 + 9, z / 41 + 5), rib = 1 + 0.09 * noise(x / 60 + 3, z / 90) + 0.05 * noise(x / 24, z / 24);
  let h = 11 + 2.2 * n1 + 1.0 * n2;
  h = smax(h, 9 + hill(x, z, 520, -610, 350, 420, KING - 9) * rib, 14);          // Kingpin
  h = smax(h, 9 + hill(x, z, 60, -590, 330, 330, 122) * rib, 14);            // Halfway, the saddle between the two
  h = smax(h, 9 + hill(x, z, -400, -560, 330, 400, 126) * rib, 14);         // Nose Hill
  h = smax(h, 8 + hill(x, z, -262, 590, 330, 240, 50, 1) + n2, 12);         // the Longsole Downs
  h = smax(h, 9 + hill(x, z, 540, 260, 330, 330, 20, 0.9) + n2, 10);        // the Cul-de-Sacs
  h = smax(h, 8 + hill(x, z, 420, 640, 260, 170, 26, 1) + n2, 10);          // Wheelbite Point
  const [py, pd] = byPass(x, z); h = mix(py - 0.4 + n1 * Math.min(4, pd * 0.05), h, ss((pd - 14) / 130));      // the long spur the pass comes down
  return mix(0.35, h, ss((inland - 6) / mix(72, 150, ss((-430 - x) / 90) * ss((z + 380) / 120) * ss((470 - z) / 120))));
}
const LAKES = [
  { n: 'The Reservoir', x: 60, z: -335, rx: 84, rz: 56, k: 1, y: 60, bed: 12, deep: 5, near: 112 },
  { n: 'Speedwobble Pond', x: -430, z: 300, rx: 52, rz: 34, k: 2.2, y: 9.4, bed: 10, deep: 2.4 },
  { n: 'Bushing Pond', x: -170, z: -650, rx: 34, rz: 22, k: 0.7, y: 62, bed: 8, deep: 2, near: 30 },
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
const TOWN_Y = 12;
const SQ = {
  town: [-160, 145, 150, 96, TOWN_Y],
  g0: [-206, 34, 15, 13, 12.4], bench: [54, -559, 34, 21, 128],
  king: [517, -634, 30, 15, KING], nose: [-402, -566, 20, 14, 133], n0: [-346, -240, 22, 22, 28],
  t0: [428, 62, 17, 16, null], d0: [-236, 372, 14, 12, 13], downs: [-262, 585, 18, 14, 57],
  stn: [214, 160, 16, 18, 13], heli: [-212, 194, 12, 12, null], harb: [-560, 560, 15, 13, 4.4], inn: [318, 120, 18, 16, null], bar: [-332, 271, 13, 12, 11.4],
};
for (const P of PARKS) SQ['park ' + P.n] = [P.x, P.z, (Math.abs(Math.cos(P.yaw)) * P.w + Math.abs(Math.sin(P.yaw)) * P.d) / 2 + 3, (Math.abs(Math.sin(P.yaw)) * P.w + Math.abs(Math.cos(P.yaw)) * P.d) / 2 + 3, P.y ?? null];
const e = (k, u, v) => [SQ[k][0] + SQ[k][2] * u, SQ[k][1] + SQ[k][3] * v];
const LIFTS = [
  { n: 'The Elevator', kind: 'gondola', from: [-204, 30], to: [40, -552], top: 'Halfway' },
  { n: 'Kingpin Chair', from: [72, -564], to: [500, -634], top: 'Kingpin' },
  { n: 'Nose Chair', from: [-350, -242], to: [-412, -562], top: 'Nose Hill' },
  { n: 'Tail Chair', from: [430, 58], to: [534, -632], top: 'Kingpin' },
  { n: 'Longsole Chair', from: [-236, 376], to: [-262, 573], top: 'the Longsole Downs' },
];

// ---------- the ways ----------
// n name, k kind, w half width, g steepest grade, v the points it goes through (a name: the next point is moved onto that trail); run, a paved downhill road:
// `y` the heights it starts and ends at, held to one long profile; sway, easy bends in the straights; roll, rolling dips; park, a groomed way down.
const SPEC = [
  // the hills, for wheels: wide and smooth
  { n: 'Kingpin Pass', k: 'road', w: 4, run: 1, fixed: PASS },
  { n: 'Ocean Avenue', k: 'road', w: 3, g: 0.05, v: ['Kingpin Pass', [-490, 70], [-518, 108], [-536, 170], [-530, 260], [-530, 360], [-546, 450], e('harb', 0, -0.4)] },
  { n: 'Main Street', k: 'road', w: 3.4, g: 0.05, v: ['Ocean Avenue', [-528, 132], [-440, 141], [-370, 145], [-300, 145], [-160, 145], [-30, 145], [60, 147], [130, 151], [196, 156]] },
  { n: 'Tailslide', k: 'road', w: 3.6, run: 1, flat: 60, y: [133, 8.6], v: [e('nose', -0.6, 0), [-466, -604], [-544, -604], [-602, -562], [-610, -506], [-570, -468], [-520, -472], [-478, -462], [-460, -424], [-492, -388], [-546, -382], [-600, -366], [-634, -306], [-622, -230], [-580, -170], [-556, -90], [-548, 0], [-534, 70], 'Ocean Avenue', [-518, 108]] },
  { n: 'Heelside', k: 'road', w: 3.6, run: 1, flat: 230, wave: 0.1, y: [KING, 13], v: [[548, -648], [570, -642], [632, -640], [694, -596], [716, -530], [690, -470], [624, -450], [574, -416], [572, -360], [622, -324], [690, -306], [726, -254], [712, -190], [650, -164], [584, -146], [558, -92], [586, -36], [650, -8], [690, 44], [672, 110], [606, 140], [530, 130], [456, 148], [380, 170], [300, 166], [250, 158], e('stn', -0.2, -0.2)] },
  { n: 'Carve Lane', k: 'road', w: 3.4, run: 1, flat: 190, y: [57, 12], v: [e('downs', 0.6, 0), [-186, 604], [-104, 604], [-40, 560], [-52, 500], [-118, 480], [-150, 436], [-110, 398], [-52, 376], [-34, 330], [-40, 270], [-40, 210], 'Main Street', [-40, 145]] },
  // town
  { n: 'The Strand', k: 'road', w: 2.4, g: 0.13, v: ['Tailslide', [-630, -230], [-676, -190], [-690, -120], [-684, -30], [-686, 60], [-690, 150], [-684, 240], [-664, 330], [-640, 420], [-610, 500], e('harb', -0.4, 0)] },
  { n: 'North Street', k: 'road', w: 2.8, g: 0.05, v: ['Main Street', [-20, 145], [-22, 80], [-60, 58], [-130, 57], [-200, 57], [-270, 62], [-302, 90], 'Main Street', [-304, 145]] },
  { n: 'South Street', k: 'road', w: 2.8, g: 0.05, v: ['Main Street', [-304, 145], [-300, 205], [-250, 229], [-160, 229], [-90, 227], 'Carve Lane', [-40, 225]] },
  { n: 'Gondola Hill', k: 'road', w: 2.8, g: 0.07, v: ['North Street', [-206, 57], e('g0', 0, 0.6)] },
  { n: 'Bar Lane', k: 'road', w: 2.4, g: 0.05, v: ['South Street', [-290, 215], [-316, 247], e('bar', 0.4, 0)] },
  { n: 'Kidney Court', k: 'road', w: 2.6, g: 0.075, v: ['Heelside', [456, 148], [450, 190], [466, 236], [512, 272], [560, 310], [624, 306], [668, 256], [676, 190], 'Heelside', [668, 116]] },
  { n: 'Shallow End', k: 'road', w: 2.4, g: 0.07, v: ['Kidney Court', [512, 272], [476, 316], [420, 346], [352, 356], [290, 334], [252, 288], [254, 230], [270, 190], 'Heelside', [300, 166]] },
  { n: 'Dam Road', k: 'road', w: 2.4, g: 0.085, v: ['Heelside', [390, 167], [392, 120], e('t0', -0.3, 0.6)] },
  // gravel
  { n: 'The Long Push', k: 'gravel', w: 1.9, g: 0.075, sway: 1, v: ['The Strand', [-676, -190], [-712, -300], [-722, -420], [-690, -540], [-620, -660], [-500, -728], [-360, -738], [-220, -734], [-80, -764], [80, -778], [230, -786], [380, -806], [520, -824], [650, -806], [748, -716], [800, -590], [816, -430], [800, -250], [790, -90], [776, 70], [750, 220], [690, 360], [600, 470], [500, 560], [390, 620], [270, 640], [190, 620], [110, 660], [0, 700], [-120, 716], [-260, 726], [-400, 690], [-500, 620], e('harb', 0.6, 0)] },
  { n: 'Channel Road', k: 'gravel', w: 1.8, g: 0.12, v: [lk('The Reservoir', 120, 14), [-40, -276], [-110, -262], [-190, -232], [-270, -204], [-350, -190], [-450, -186], 'Tailslide', [-590, -180]] },
  { n: 'Reservoir Walk', k: 'gravel', w: 1.7, g: 0.07, v: ['Channel Road', lk('The Reservoir', 120, 14), ...[80, 40, 0, -45, -90, -125].map(a => lk('The Reservoir', a, 12))] },
  { n: 'Eucalyptus Way', k: 'gravel', w: 1.8, g: 0.12, v: ['Channel Road', [-290, -198], [-300, -172], [-272, -158], 'Kingpin Pass', [-261, -135], [-250, -80], [-236, -20], 'North Street', [-240, 58]] },
  { n: 'Pond Road', k: 'gravel', w: 1.8, g: 0.06, sway: 1, v: ['Ocean Avenue', [-530, 260], [-490, 256], [-430, 252], [-368, 278], [-300, 340], e('d0', -0.4, 0), e('d0', 0.8, 0.2), [-190, 378], [-160, 340], [-110, 310], 'Carve Lane', [-38, 285]] },
  { n: 'South Shore', k: 'gravel', w: 1.8, g: 0.06, sway: 1, v: ['Carve Lane', [-34, 330], [10, 350], [60, 420], [80, 520], 'The Long Push', [110, 660]] },
  // ways down on dirt
  { n: 'Griptape', k: 'dirt', w: 2, g: 0.22, park: 'flow', v: [[486, -642], [450, -652], [404, -664], [360, -640], [344, -600], [366, -560], [340, -526], [290, -520], [262, -552], [272, -600], [244, -636], [196, -636], [170, -604], [180, -560], [150, -530], [112, -540], [80, -556]] },
  { n: 'Bearing Down', k: 'dirt', w: 2, g: 0.17, park: 'jump', v: [[21, -546], [10, -530], [-30, -530], [-56, -500], [-40, -466], [-60, -434], [-110, -436], [-136, -466], [-180, -460], [-196, -420], [-170, -386], [-116, -380], [-90, -350], [-112, -318], [-160, -316], [-190, -290], [-172, -262], 'Channel Road', [-190, -232]] },
  { n: 'Noseblunt', k: 'dirt', w: 2, g: 0.24, park: 'jump', v: [e('nose', 0.6, 0.3), [-360, -540], [-318, -532], [-300, -500], [-330, -474], [-376, -476], [-396, -448], [-366, -424], [-312, -430], [-284, -404], [-300, -372], [-350, -364], [-368, -332], [-336, -304], [-286, -308], [-268, -280], [-290, -246], 'Channel Road', [-320, -194]] },
  { n: 'Pivot Cup', k: 'dirt', w: 1.7, g: 0.12, sway: 1, roll: 1, v: ['Tailslide', [-608, -366], [-560, -330], [-500, -320], [-450, -290], [-430, -240], 'Channel Road', [-450, -186], [-440, -130], [-410, -84], 'Kingpin Pass', [-375, -69]] },
  { n: 'Tailbone', k: 'dirt', w: 2, g: 0.24, park: 'flow', v: [[518, -624], [552, -604], [582, -584], [580, -556], [544, -544], [506, -548], [474, -532], [470, -504], [506, -494], [556, -500], [584, -482], [566, -452], [520, -452], [474, -450], [466, -422], [500, -408], [540, -394], [540, -352], [500, -338], [466, -324], [468, -286], [510, -270], [566, -262], [604, -240], [594, -208], [546, -202], [492, -200], [446, -186], [444, -144], [484, -132], [522, -112], [512, -72], [466, -62], [430, -50], [424, -10], e('t0', 0.2, -0.4)] },
  { n: 'Cast Shadow', k: 'dirt', w: 1.6, g: 0.2, sway: 1, roll: 1, v: [[30, -568], [-30, -600], [-76, -640], [-120, -612], [-150, -580], [-196, -596], [-206, -640], [-250, -664], [-290, -640], [-322, -672], 'The Long Push', [-360, -738]] },
  { n: 'Riser', k: 'dirt', w: 2, g: 0.15, park: 'flow', v: [e('downs', -0.6, -0.4), [-306, 556], [-340, 540], [-338, 512], [-300, 504], [-266, 508], [-244, 488], [-262, 464], [-310, 466], [-332, 440], [-308, 418], [-268, 424], [-250, 402], e('d0', 0, 0.4)] },
  { n: 'Hanger', k: 'dirt', w: 1.6, g: 0.11, sway: 1, roll: 1, v: [e('downs', -0.8, 0.3), [-330, 596], [-390, 570], [-440, 510], [-480, 430], [-500, 370], 'Ocean Avenue', [-530, 360]] },
  { n: 'Speedwobble', k: 'dirt', w: 1.6, g: 0.07, sway: 1, roll: 1, v: ['Pond Road', [-480, 256], ...[190, 150, 110, 70, 30].map(a => lk('Speedwobble Pond', a, 13)), 'Pond Road', [-350, 295]] },
  { n: 'Wheelbite', k: 'dirt', w: 1.6, g: 0.1, sway: 1, roll: 1, v: ['The Long Push', [270, 640], [310, 580], [380, 540], [440, 580], [480, 520], [470, 450], [430, 400], 'Shallow End', [420, 346]] },
  { n: 'Backyard Line', k: 'dirt', w: 1.6, g: 0.1, sway: 1, roll: 1, v: ['Kidney Court', [560, 310], [590, 360], [560, 410], [590, 440], 'The Long Push', [610, 460]] },
  // across country, up and down and round, with straights to dig jumps in
  { n: 'Flatground', k: 'dirt', w: 1.8, g: 0.13, v: ['Channel Road', [-40, -276], [-20, -226], [30, -190], [39, -170], [48, -150], [57, -130], [30, -84], 'Kingpin Pass', [24, -22]] },
  { n: 'Slow Roll', k: 'dirt', w: 1.8, g: 0.17, v: [e('downs', 0.2, 0.9), [-216, 640], [-130, 646], [-60, 672], 'The Long Push', [0, 700]] },
  { n: 'Gumnut', k: 'dirt', w: 1.8, g: 0.1, v: ['Main Street', [60, 147], [80, 200], [140, 230], [180, 290], [168, 318], [156, 346], [150, 372], [168, 410], [186, 440], [250, 470], [300, 520], 'Wheelbite', [310, 580]] },
  { n: 'Hubba', k: 'dirt', w: 1.8, g: 0.1, v: ['South Shore', [60, 420], [78, 424], [96, 428], [114, 432], [132, 436], [152, 416], 'Gumnut', [150, 360]] },
  { n: 'Half Cab', k: 'dirt', w: 1.8, g: 0.1, v: ['Wheelbite', [458, 563], [500, 528], [503, 508], [506, 488], [509, 468], 'Backyard Line', [560, 410]] },
  { n: 'Roast Beef', k: 'dirt', w: 1.6, g: 0.11, roll: 1, v: ['Backyard Line', [590, 440], [640, 400], [690, 420], [740, 350], 'The Long Push', [721, 306]] },
  { n: 'Lien', k: 'dirt', w: 1.8, g: 0.13, v: ['Hanger', [-450, 500], [-480, 560], [-440, 621], [-412, 632], [-384, 643], [-356, 654], [-328, 665], [-300, 676], [-230, 700], 'The Long Push', [-180, 740]] },
];
const TURNR = { road: 12, gravel: 10, dirt: 7.5, rock: 9 };

// ---------- ground, with the squares cut in ----------
const H = new Float32Array(N * N), X = i => i * CELL - HALF;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i), z = X(j), [d, l] = which(x, z);
  let h = base(x, z);
  { // the valley between two legs of the pass, rounded where their two banks meet
    const w = ss((230 - Math.hypot((x - 270), (z + 175) * 1.3)) / 90);
    if (w > 0) { let q = h; for (const R of [12, 24, 36]) for (let k = 0; k < 10; k++) q += base(x + R * Math.cos(k * 0.6283 + R), z + R * Math.sin(k * 0.6283 + R)); h = mix(h, q / 31, w); }
  }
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
// A downhill road's own profile: off the level at the top over 30 m, one steady fall with long easy waves in it so that it is felt to steepen and ease,
// and flat again well before the end.
for (const p of PATHS) if (p.run && !p.fixed) {
  const s = cum(p.line), L = s.at(-1), [a, b] = p.y, top = 30, out = 90, g = u => ss(u / top) * ss((L - (p.flat ?? 14) - u) / out) * (1 + (p.wave ?? 0.3) * Math.sin(u / 47 + p.n.length));
  // easier through the tight bends and just before them: about two thirds of what the straights are, as the pass has it (the longboard thread's advice)
  const way = (x, y) => Math.atan2(y[0] - x[0], y[1] - x[1]);
  const turn = p.line.map((q, i, l) => { if (i < 2 || i > l.length - 3) return 0; const t = way(q, l[i + 2]) - way(l[i - 2], q); return Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) / (s[i + 2] - s[i - 2]) * 2; });
  const ease = s.map(u => { let w = 0, k = 0; s.forEach((v, j) => { const q = 1 - Math.abs(v - u - 8) / 34; if (q > 0) { w += q; k += q * turn[j]; } }); return 1 - 0.4 * ss((k / w - 0.012) / 0.014); });
  let sum = 0; const f = s.map((u, i) => (i && (sum += (g(u) * ease[i] + g(s[i - 1]) * ease[i - 1]) / 2 * (u - s[i - 1])), sum));
  p.yy = f.map(v => a + (b - a) * v / sum); p.s = s;
}
// The ditch is laid with the roads, first of all, so that every trail that meets it comes to it at its own height: an even fall from the foot of the dam to
// the road it crosses that has a profile already, and from there to the sand.
// Pistes: wide ways down with nothing growing in them, for skis when it snows (Finn, 2026-12-26: "it becomes winter and the trails look perfect ... it works great
// with the longboard map. rails should work for everything") and grass to ride the rest of the year. Each runs down through the middle of a trail's bends, which cross
// it at its own height, and has one profile: a gentle roll off the lift, a steady fall (`pitch`: from and to, metres along, and how much steeper there), and an easy run out.
const PISTES = [
  { n: 'Stalefish', w: 13, y: [KING - 0.4, 128.4], tables: [0.22, 0.42, 0.645], v: [[484, -626], [446, -612], [400, -602], [340, -600], [272, -600], [190, -602], [126, -594], [92, -573]] },
  { n: 'Backside', w: 13, y: [KING - 0.4, 21.5], pitch: [150, 205, 1.35], v: [[515, -618], [508, -560], [502, -490], [500, -408], [500, -334], [500, -266], [492, -200], [482, -128], [462, -62], [446, 0], [436, 44]] },
  { n: 'Nose Dive', w: 12, y: [132.6, 28], v: [[-392, -550], [-352, -522], [-322, -484], [-320, -442], [-344, -406], [-354, -368], [-340, -328], [-324, -292], [-322, -254]] },
  { n: 'Cruiser', w: 12, y: [56.6, 13.4], waves: true, v: [[-266, 570], [-280, 536], [-290, 505], [-290, 465], [-280, 421], [-256, 390]] },
].map(p => {
  const line = resample(curveThrough(p.v), 4), s = cum(line), L = s.at(-1), g = u => 0.2 + 0.8 * ss((u - 8) / 22) * ss((L - 14 - u) / 62) * (1 + (p.pitch ? (p.pitch[2] - 1) * ss((u - p.pitch[0]) / 12) * ss((p.pitch[1] - u) / 12) : 0));
  let sum = 0; const f = s.map((u, i) => (i && (sum += (g(u) + g(s[i - 1])) / 2 * (u - s[i - 1])), sum));
  return { ...p, k: 'piste', line, yy: f.map(v => p.y[0] + (p.y[1] - p.y[0]) * v / sum) };
});
PATHS.unshift(...PISTES);
const DITCH_LINE = resample(curveThrough(DITCH.v), 2), DITCH_S = cum(DITCH_LINE), CUT = { n: 'the ditch', k: 'ditch', w: 3, line: DITCH_LINE };
{
  let b = [1e9]; const T = PATHS.find(p => p.n === 'Tailslide');
  DITCH_LINE.forEach((q, i) => T.line.forEach((u, j) => { const m = Math.hypot(u[0] - q[0], u[1] - q[1]); if (m < b[0]) b = [m, i, T.yy[j]]; }));
  const pins = [[0, 29], [DITCH_S[b[1]], b[2]], [DITCH_S.at(-1), 1.5]];
  let y = DITCH_S.map(v => { const i = Math.max(1, pins.findIndex(p => p[0] >= v)); return mix(pins[i - 1][1], pins[i][1], (v - pins[i - 1][0]) / (pins[i][0] - pins[i - 1][0])); });
  for (let it = 0; it < 24; it++) y = y.map((v, i) => (i && i < y.length - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v));
  CUT.yy = y; PATHS.unshift(CUT); console.log('the ditch meets Tailslide at', b[2].toFixed(1), 'after', Math.round(DITCH_S[b[1]]), 'of', Math.round(DITCH_S.at(-1)));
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
PATHS.splice(0, 1 + PISTES.length);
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
// The concrete, with its heights: the parks on their level squares, the paved roads on their profiles, the ditch let into the land it finds.
const parks = PARKS.map(p => ({ ...p, y: SQ['park ' + p.n][4] }));
const lean = l => { const n = l.length, k = l.map((_, i) => { if (i < 1 || i > n - 2) return 0; const a = l[i - 1], b = l[i], c = l[i + 1], h0 = Math.atan2(b[0] - a[0], b[1] - a[1]), h1 = Math.atan2(c[0] - b[0], c[1] - b[1]); return Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)) / Math.hypot(c[0] - a[0], c[1] - a[1]) * 2; }); for (let r = 0; r < 10; r++) { const w = [...k]; for (let i = 1; i < n - 1; i++) k[i] = (w[i - 1] + 2 * w[i] + w[i + 1]) / 4; } return k.map(v => cl(v * 1.4, -0.06, 0.06)); };
const ways = PATHS.filter(p => p.run).map(p => { const k = p.fixed ? PASS_ALL.map(q => q[3]) : lean(p.line), l = p.fixed ? PASS_ALL : p.line.map((q, i) => [...q, p.yy[i]]); return { n: p.n, kind: 'road', half: p.w - 0.5, pts: l.flatMap((q, i) => [r2(q[0]), r2(q[1]), r3(q[2]), r3(k[i])]) }; });
{
  // The spillway: over the dam's crest, down its face, and flat again into the ditch.
  const glide = t => { t = cl(t, 0, 1); const e = 0.16, g = t < e ? t * t / (2 * e) : t > 1 - e ? 1 - e - (1 - t) ** 2 / (2 * e) : t - e / 2; return g / (1 - e); };   // even, but for its ends
  const v = resample(curveThrough(SPILLWAY.v), 2), s = cum(v), L = s.at(-1), top = 60.4;
  const d = DITCH_LINE, S = DITCH_S, rim = CUT.yy;
  const cross = PATHS.flatMap(p => { let b = [1e9]; d.forEach((q, i) => p.line.forEach(u => { const m = Math.hypot(u[0] - q[0], u[1] - q[1]); if (m < b[0]) b = [m, i]; })); return b[0] < 2.5 ? [[S[b[1]], p.w, p.n]] : []; }).sort((a, b) => a[0] - b[0]);
  console.log('the ditch is crossed by', cross.map(c => c[2] + ' at ' + Math.round(c[0]) + ', ' + r1(rim[S.indexOf(c[0])])) + '');
  const depth = d.map((_, i) => DITCH.deep * Math.min(ss((S.at(-1) - S[i] - 2) / 14), ...cross.map(([at, w]) => ss((Math.abs(S[i] - at) - w - 2.5) / 9))));
  ways.push({ n: SPILLWAY.n, kind: 'chute', half: SPILLWAY.half, half2: SPILLWAY.half2, pts: v.flatMap((q, i) => [r2(q[0]), r2(q[1]), r3(mix(top, rim[0] - DITCH.deep, glide((s[i] - 3) / (L - 9)))), SPILLWAY.wall]) });
  ways.push({ n: DITCH.n, kind: 'ditch', half: DITCH.half, pts: d.flatMap((q, i) => [r2(q[0]), r2(q[1]), r3(rim[i]), r3(depth[i])]) });
}
const CONCRETE = { parks, ways }, LAID = createParks(CONCRETE);
// On each piste a few rails and boxes for whatever is under your feet, lying down the hill, and tables on one.
const aside = (l, i, d) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [l[i][0] - (b[1] - a[1]) / L * d, l[i][1] + (b[0] - a[0]) / L * d]; };
const strip = p => { const w = i => p.w * (1 + 0.16 * Math.sin(i / 5) + 0.1 * Math.sin(i / 2.3 + 1)), n = p.line.length; return [...p.line.map((_, i) => aside(p.line, i, w(i))), ...p.line.map((_, i) => aside(p.line, n - 1 - i, -w(n + i)))]; };
const jibs = [];
for (const [k, p] of PISTES.entries()) {
  const S = cum(p.line), L = S.at(-1); let last = -60;
  for (let i = 10; i < p.line.length - 12; i++) {
    if (S[i] - last < 62 || p.tables?.some(t => Math.abs(S[i] - t * L) < 32)) continue;
    const box = (jibs.length + k) % 3 === 2, long = box ? 2 : 3, d = (jibs.length % 2 ? 1 : -1) * 4.5, a = aside(p.line, i, d), b = aside(p.line, i + long, d), up = 0.5, ya = at(H, ...a) + up, yb = at(H, ...b) + up;
    let ok = LAID.on(...a, 4) === null && LAID.on(...b, 4) === null; for (let t = -1; t <= 2; t += 0.1) { const x = mix(a[0], b[0], t), z = mix(a[1], b[1], t), g = mix(ya, yb, t) - at(H, x, z); if (offPath(x, z) < 3 || t >= 0 && t <= 1 && (g < 0.38 || g > 0.66)) ok = false; }
    if (ok) { jibs.push({ k: box ? 'ledge' : 'rail', n: p.n, w: box ? 0.6 : 0.06, a: [r2(a[0]), r3(ya), r2(a[1])], b: [r2(b[0]), r3(yb), r2(b[1])], h: up }); last = S[i]; }
  }
  if (process.argv.includes('stat')) { const y = p.line.map(q => at(H, ...q)), g = y.map((v, i) => i > 3 ? (y[i - 4] - v) / (S[i] - S[i - 4]) : 0); console.log('piste', p.n, Math.round(L) + 'm', Math.round(y[0]), 'to', Math.round(y.at(-1)), 'steepest', (100 * Math.max(...g)).toFixed(0) + '%', 'least', (100 * Math.min(...g)).toFixed(0) + '%', 'roads by it', PATHS.filter(q => q.k === 'road' && q.line.some(u => p.line.some(v => Math.hypot(u[0] - v[0], u[1] - v[1]) < p.w + 4))).map(q => q.n) + ''); }
}
const tables = PISTES.flatMap(p => { const S = cum(p.line); return (p.waves ? [0.3, 0.34, 0.38, 0.62, 0.66, 0.7] : p.tables ?? []).map(t => { const i = S.findIndex(v => v >= t * S.at(-1)), a = p.line[i - 1], b = p.line[i + 1]; return [r1(p.line[i][0]), r1(p.line[i][1]), r3(Math.atan2(b[0] - a[0], b[1] - a[1])), ...(p.waves ? [7, 0.6, 'wave', 5] : [22, 1.4, 'table', 3.5])]; }); });
console.log('jibs', jibs.length, 'tables', tables.length);
const raised = by => ({ jibs: jibs.map(j => ({ ...j, a: [j.a[0], r3(j.a[1] + by), j.a[2]], b: [j.b[0], r3(j.b[1] + by), j.b[2]] })), parks: parks.map(p => ({ ...p, y: r3(p.y + by) })), ways: ways.map(w => ({ ...w, pts: w.pts.map((v, i) => i % 4 === 2 ? r3(v + by) : v) })) });
if (process.argv.includes('plan')) writeFileSync('/tmp/w/plan.json', JSON.stringify({ HALF, CELL, N, H: [...H].map(r1), paths: PATHS.map(p => ({ n: p.n, k: p.k, w: p.w, run: p.run, park: p.park, l: f(p.line) })), lakes: LAKES.map(l => ({ n: l.n, p: f(lakePoly(l)) })), LIFTS, PARKS, DITCH: f(curveThrough(DITCH.v)), SPILLWAY }));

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
const N1 = [0, -1], S1 = [0, 1], E1a = [1, 0], W1 = [-1, 0], MAIN = 145;
const south = MAIN + 12.4, north = MAIN - 12.4;                 // the shops' middles, with 12 feet of pavement before them
const BUILDINGS = [
  own('shopwood', -176, north, S1, { sign: 'Dropout Bike Co-op', color: 0x3f7d78, seed: 3 }),
  own('shopwood', -188, north, S1, { sign: 'The Flat Spot', color: 0xe0a04a, seed: 8 }),
  own('shopbrick', -152, south, N1, { sign: 'Second Bottom Bracket', color: 0xb0583c, seed: 5 }),
  { x: -254, z: 131.5, w: 8, d: 8, h: 4, color: 0x4f8a8c, roof: 'gable', front: { house: 1 } },
  own('shopwood', -111.5, south, N1, { sign: 'Kick Push Market', color: 0xe8d9a8, seed: 17 }),
  own('shopwood', -200, north, S1, { sign: 'Post Office', color: 0xe8e2d0, seed: 30 }),
  // the rest of Main Street
  own('shopwood', -139, south, N1, { sign: 'Grip & Bear It Skates', color: 0xd9604c, seed: 41 }),
  own('shopbrick', -126, south, N1, { sign: 'Slappy’s Records', seed: 53 }), own('shopbrick', -97, south, N1, { sign: 'Tres Flip Tacos', color: 0xe8b64a, seed: 47 }), own('shopwood', -84, south, N1, { sign: 'Stale Fish & Chips', color: 0x5f9fb0, seed: 21 }),
  own('shopbrick', -71, south, N1, { sign: 'Wash & Slide Laundry', seed: 14 }), own('shopwood', -58.5, south, N1, { sign: 'Switch Stance Shoes', color: 0xb36aa8, seed: 61 }),
  own('shopbrick', -166, south, N1, { sign: 'Bail Money Pawn', seed: 59 }), own('shopwood', -179, south, N1, { sign: 'Frontside Florist', color: 0x8fb06a, seed: 25 }), own('shopbrick', -192, south, N1, { sign: 'Fakie Arcade', seed: 33 }), own('shopwood', -205, south, N1, { sign: 'Late Shuvit Diner', color: 0xe07a5a, seed: 37 }),
  own('shopbrick', -213, north, S1, { sign: 'Nollie Hardware', seed: 43 }), own('shopwood', -226, north, S1, { sign: 'Pizza by the Vert', color: 0xd8503a, seed: 29 }), own('shopbrick', -240, north, S1, { sign: 'The Impossible Bookshop', seed: 71 }),
];
// Houses: along both sides of a street, each facing it as squarely as a house here can, clear of everything else.
const HOUSE = ['cottage', 'cape', 'saltbox', 'cottage', 'foursquare', 'cape', 'duplex'], PAINT = [0xf0d9a8, 0xe8b8a0, 0xa8c8c0, 0xf0ead8, 0xc8d0a0, 0xe0c0c8, 0x9fc0d8, 0xf0c890];
const parkOut = (x, z) => Math.min(...LAID.parks.map(p => LAID.slabGap(p, ...LAID.local(p, x, z))));
const free = b => {
  for (let u = -1; u <= 1; u += 0.5) for (let v = -1; v <= 1; v += 0.5) { const x = b.x + u * (b.w / 2 + 1), z = b.z + v * (b.d / 2 + 1); if (offPath(x, z) < 3 || parkOut(x, z) < 3 || LAID.on(x, z, 3) || lakeD(x, z) < 1.2) return false; }
  const ys = [-1, 1].flatMap(u => [-1, 1].map(v => at(H, b.x + u * b.w / 2, b.z + v * b.d / 2))); if (Math.max(...ys) - Math.min(...ys) > 2.4) return false;
  return !BUILDINGS.some(o => Math.abs(o.x - b.x) < (o.w + b.w) / 2 + 4 && Math.abs(o.z - b.z) < (o.d + b.d) / 2 + 4) && LIFTS.every(l => [l.from, l.to].every(q => Math.hypot(q[0] - b.x, q[1] - b.z) > 26)) && Object.entries(SQ).every(([k, q]) => k === 'town' || k.startsWith('park') || Math.hypot(q[0] - b.x, q[1] - b.z) > 22);
};
let homes = 0;
const street = (n, from, to, step, sides = [1, -1]) => {
  const p = path(n), S = cum(p.line);
  for (const side of sides) for (let s = from + (side < 0 ? step / 2 : 0); s < Math.min(to, S.at(-1) - 6); s += step) {
    const i = S.findIndex(v => v >= s); if (i < 1) continue;
    const a = p.line[i - 1], b = p.line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * side, nz = (b[0] - a[0]) / L * side, kind = HOUSE[(homes * 5 + 2) % HOUSE.length], off = p.w + 6.3 + OWN_SIZES[kind].d / 2;
    const q = own(kind, b[0] + nx * off, b[1] + nz * off, Math.abs(nx) > Math.abs(nz) ? [-Math.sign(nx), 0] : [0, -Math.sign(nz)], { color: PAINT[(homes * 3) % PAINT.length], seed: 11 + homes * 7 });
    if (free(q) && Math.abs(at(H, q.x, q.z) - at(H, b[0], b[1])) < 1.1) { BUILDINGS.push(q); homes++; }
  }
};
street('South Street', 40, 330, 17); street('North Street', 150, 420, 18, [1]); street('Kidney Court', 24, 470, 36); street('Shallow End', 20, 440, 38); street('Heelside', 1420, 1700, 40); street('Bar Lane', 10, 60, 16);
// Workshops out of town, each on the clear, level place nearest to where it is wanted.
const sited = (x, z, make) => { let best = null; for (let r = 0; r < 60; r += 3) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = make(x + Math.cos(a) * r, z + Math.sin(a) * r); if (!free(q)) continue; const g = Math.hypot(at(H, q.x + 4, q.z) - at(H, q.x - 4, q.z), at(H, q.x, q.z + 4) - at(H, q.x, q.z - 4)), v = r + 14 * g; if (!best || v < best[0]) best = [v, q]; } BUILDINGS.push(best[1]); return best[1]; };
const hut = sited(66, -574, (x, z) => own('lifthut', x, z, S1, { color: 0x4f7d86 })), kiosk = sited(-670, 190, (x, z) => own('shopwood', x, z, W1, { sign: 'Beach Kiosk', color: 0x5f9fb0, seed: 77 })), garage = sited(470, 212, (x, z) => own('shopwood', x, z, S1, { sign: 'Garage Sale', color: 0xe0b080, seed: 83 }));
const sheds = [hut, kiosk, garage].map(b => { BUILDINGS.splice(BUILDINGS.indexOf(b), 1); const { x, z, ...rest } = b; return { x, z, own: rest }; });
console.log(BUILDINGS.length, 'buildings,', homes, 'of them houses');
// Every building stands on a level pad, its own height, easing back into the land over 5 m but never under a road.
const pads = new Map();                                                   // [how level, height x how level, most level] by cell: between two houses the ground runs from one's pad to the other's
for (const b of [...BUILDINGS, hut, kiosk, garage]) {
  const hx = b.w / 2 + 2.6, hz = b.d / 2 + 2.6, y = Math.round((at(H, b.x, b.z) - lo) * 10), out = 5;
  for (let j = Math.ceil((b.z - hz - out + HALF) / 2); j <= (b.z + hz + out + HALF) / 2; j++) for (let i = Math.ceil((b.x - hx - out + HALF) / 2); i <= (b.x + hx + out + HALF) / 2; i++) {
    const x = i * 2 - HALF, z = j * 2 - HALF, d = Math.hypot(Math.max(0, Math.abs(x - b.x) - hx), Math.max(0, Math.abs(z - b.z) - hz)), w = d ? (1 - ss(d / out)) ** 2 : 1e4, o = pads.get(j * n + i) ?? [0, 0, 0];
    pads.set(j * n + i, [o[0] + w, o[1] + w * y, Math.max(o[2], d ? 1 - ss(d / out) : 1)]);
  }
}
for (const [k, [w, y, level]] of pads) if (w > 0) { const m = level * ss((offPath((k % n) * 2 - HALF, Math.floor(k / n) * 2 - HALF) - 0.3) / 1.6); dm[k] = Math.round(dm[k] * (1 - m) + y / w * m); }
// Two gullies for the bridges of src/crossings.js to go over: [x, z, heading of the bridge, half as long as the gully is wide, half its length, metres deep].
for (const [gx, gz, a, across, along, deep] of [[18.6, -212.2, Math.atan2(21.1, 31.6), 15, 26, 5], [-46, -558, Math.PI / 4, 15, 24, 5.5]]) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
  const dx = i * 2 - HALF - gx, dz = j * 2 - HALF - gz; if (Math.hypot(dx, dz) > along + across) continue;
  const u = dx * Math.sin(a) + dz * Math.cos(a), v = dx * Math.cos(a) - dz * Math.sin(a), q = (1 - ss(Math.abs(u) / across)) * (1 - ss(Math.abs(v) / along) ** 2) * ss((offPath(gx + dx, gz + dz) - 1) / 7);
  dm[j * n + i] -= Math.round(deep * 10 * q);
}
// ---------- the way down: berms, tables and rollers (one of Noseblunt's stands where the hill drops away too late to give any air: left out) ----------
const berms = [], jumps = [];
for (const [i, p] of PATHS.entries()) if (p.park) {
  const P = bikePark(p.line, p.park, { hAt: (x, z) => at(H, x, z), wetAt, rand: dice(700 + i) });
  berms.push(...P.berms); jumps.push(...P.jumps.filter(j => !(p.n === 'Noseblunt' && Math.hypot(j[0] + 301, j[1] + 226) < 4)).map(([x, z, ...r]) => [r1(x), r1(z), ...r.map(v => (typeof v === 'number' ? r3(v) : v))]));
  console.log(p.n, P.berms.length, 'berms', P.jumps.length, 'jumps');
}
jumps.push(...tables);
const open = [
  { t: 'plaza', n: 'Main Street', p: [[-258, 139.8], [-44, 139.8], [-44, 150.2], [-258, 150.2]] },
  { t: 'beach', n: 'the Beach', p: [[-745, -170], [-704, -170], [-698, 60], [-702, 260], [-676, 350], [-650, 440], [-700, 430], [-745, 300], [-760, 60]] },
  ...PISTES.map(p => ({ t: 'meadow', n: p.n, p: strip(p) })),
  { t: 'meadow', n: 'Kingpin', p: blob(520, -620, 120, 70, 2) }, { t: 'sparse', n: 'Kingpin', p: blob(480, -440, 230, 240, 5) }, { t: 'sparse', n: 'the spur', p: blob(220, -80, 210, 150, 1) }, { t: 'meadow', n: 'the pass', p: blob(-200, -80, 190, 70, 4) },
  { t: 'meadow', n: 'Halfway', p: blob(60, -545, 84, 50, 3) }, { t: 'meadow', n: 'Nose Hill', p: blob(-408, -566, 96, 60, 1) }, { t: 'sparse', n: 'Nose Hill', p: blob(-460, -440, 190, 170, 2) },
  { t: 'meadow', n: 'the Downs', p: blob(-250, 560, 200, 130, 4) }, { t: 'sparse', n: 'the Downs', p: blob(-170, 560, 260, 190, 3) }, { t: 'sparse', n: 'the Cul-de-Sacs', p: blob(500, 240, 270, 200, 2) }, { t: 'meadow', n: 'Wheelbite Point', p: blob(420, 700, 150, 60, 5) },
  { t: 'meadow', n: 'the Underpass', p: blob(84, 300, 90, 60, 2) }, { t: 'meadow', n: 'the Strand', p: blob(-600, 160, 86, 200, 1) }, { t: 'sparse', n: 'the flats', p: blob(-420, 60, 140, 200, 3) }, { t: 'sparse', n: 'the town', p: blob(-160, 145, 240, 170, 1) },
];
// Planted: palms by the beach, down the Strand and along Main Street; cypresses where the wind comes over the points.
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const onBeach = (x, z) => x < -650 && x > -765 && z > -175 && z < 445 && inPoly(x, z, open.find(o => o.t === 'beach').p);
const trees = [], put = (x, z, size, kind) => { if (![[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([u, v]) => onBeach(x + u, z + v)) && offPath(x, z) > 3 && parkOut(x, z) > 1.5 && !LAID.on(x, z, 1.5) && lakeD(x, z) > 1.1 && at(H, x, z) > 1.4 && ![...BUILDINGS, hut, kiosk, garage].some(b => Math.abs(b.x - x) < b.w / 2 + 3 && Math.abs(b.z - z) < b.d / 2 + 3) && trees.every(t => Math.hypot(t[0] - x, t[1] - z) > 3)) trees.push([r1(x), r1(z), r2(size), kind]); };
const lined = (n, step, off, from = 8, to = 1e9) => { const p = path(n), S = cum(p.line); for (let s = from; s < Math.min(to, S.at(-1) - 8); s += step) { const i = S.findIndex(v => v >= s), a = p.line[i - 1], b = p.line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const k of [-1, 1]) put(b[0] - (b[1] - a[1]) / L * (p.w + off) * k, b[1] + (b[0] - a[0]) / L * (p.w + off) * k, 0.95 + 0.35 * hash(i, k + 5), 2); } };
lined('The Strand', 19, 3.4, 60); lined('Ocean Avenue', 24, 3.4); lined('Main Street', 22, 3.2, 12, 230);
for (const p of parks) if (['bowl', 'pump'].includes(p.kind) && p.x < -500) for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283, u = Math.cos(a), v = Math.sin(a), m = Math.max(Math.abs(u) / (p.w / 2 + 4), Math.abs(v) / (p.d / 2 + 4)); put(p.x + u / m, p.z + v / m, 1 + 0.4 * hash(k, 3), 2); }
for (let k = 0; k < 40; k++) put(-698 + 40 * hash(k, 21), -150 + 560 * hash(k, 22), 0.9 + 0.5 * hash(k, 23), 2);
const sq = k => [SQ[k][0], SQ[k][1]], coop = BUILDINGS[0];
const lineup = (() => { let b = [1e9]; for (const p of PATHS) for (const q of p.line) { const d = Math.hypot(q[0] - 420, q[1] - 690); if (d < b[0]) b = [d, q]; } const [d, q] = b, k = Math.min(1, 12 / d); console.log('the Lineup is', Math.round(d), 'm from a path'); return [r1(q[0] + (420 - q[0]) * k), r1(q[1] + (690 - q[1]) * k)]; })();
const places = {
  town: [-160, 145], townFlat: 24, snug: 0.65, mud: 0.025, pads: true, lowLifts: true, parks: raised(-lo), pistes: PISTES.map(p => ({ n: p.n, w: p.w, pts: f(p.line) })), buildings: BUILDINGS,
  coop: { name: 'Dropout Bike Co-op', x: coop.x, z: r1(coop.z + 6.6), door: [coop.x, r1(coop.z + 4.5)], face: S1, sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'Second Bottom Bracket', framebuilder: 'Slack Angle Frames', framesNear: [-36, 118], bar: 'The Loose Truck', barNear: sq('bar'), innNear: sq('inn'), golfNear: [-380, 110],
  store: 'Kick Push Market', storeAt: 4, post: 'Dropout Post Office', postAt: 5,
  sheds: [['Halfway Hut', hut.x, hut.z, false, ['tyres', 'brakes'], true, false, sheds[0].own], ['Beach Kiosk', kiosk.x, kiosk.z, false, ['bars', 'grips'], false, true, sheds[1].own], ['Cul-de-Sac Garage Sale', garage.x, garage.z, false, ['hubs', 'drivetrain'], false, true, sheds[2].own], ['Sprinkler Shed', 250, 470, true, ['frame', 'saddle']]],
  spawn: { x: -176, z: 143, heading: Math.PI / 2 },
  station: { name: 'Dropout Station', x: SQ.stn[0], z: SQ.stn[1], facing: -Math.PI / 2, depot: true },
  lifts: LIFTS.map(l => ({ name: l.n, from: l.from, to: l.to, top: l.top, ...(l.kind && { kind: l.kind }) })),
  helipad: { name: 'Vert Pad', x: SQ.heli[0], z: SQ.heli[1] }, gliders: [{ name: 'Nose Hill Launch', x: -418, z: -546 }, { name: 'Longsole Launch', x: -282, z: 606 }],
  canoes: [{ n: 'the reservoir', ...(([x, z]) => ({ x: r1(x), z: r1(z) }))(lk('The Reservoir', 80, 3)) }],
  courseNear: [-420, -40, 130], hushed: [...parks.map(p => [r1(p.x), r1(p.z), r1(Math.hypot(p.w, p.d) / 2 + 26)]), [-160, 145, 260], [520, 230, 230]],
  sprints: [['Griptape', 26], ['Bearing Down', 26], ['Noseblunt', 26], ['Tailbone', 26], ['Riser', 24], ['Hanger', 22], ['Wheelbite', 22], ['Cast Shadow', 22], ['Pivot Cup', 22], ['The Long Push', 30]],
  sights: [
    ['bench', 'Kingpin Bench', 492, -606, Math.PI, 'A mile and a third of clean road starts at your feet. Sit down first.', { low: 1 }],
    ['cairn', 'Nose Hill Cairn', -424, -578, 0, 'Every stone has a wheel bite in it.'],
    ['table', 'Judges’ Table', 78, -528, 0, 'Everybody gets a seven.', { low: 1 }],
    ['anchor', 'Harbor Anchor', -574, 552, 0, 'Waxed. Somebody has grinded an anchor.', { low: 1 }],
    ['stones', 'The Lineup', ...lineup, 0, 'Seven stones waiting their turn. Nobody snakes.'],
    ['carving', 'The Lost Deck', -300, 610, 0, 'A longboard carved out of a cypress, by someone with a chainsaw and a lot of feelings.', { low: 1 }],
  ].map(([k, nm, x, z, a, say, more]) => ({ k, n: nm, x, z, a: r2(a), say, ...more })),
  lamps: Array.from({ length: 9 }, (_, i) => [-250 + i * 24, MAIN - 5.4, -250 + i * 24, MAIN + 5.4]),
  mown: [[-160, 145, 130], [-606, 90, 70], [500, 240, 150]], hides: [[coop.x + 5, r1(coop.z - 7), 'behind the co-op'], [-182, r1(north - 7), 'behind the café']],
};
const biomes = [
  { n: 'Golden hills', flora: 'hills', x: 0, z: 0, rx: 1500, rz: 1500, edge: 0.1, needles: [0x4a6b48, 0x55744c], summer: [0x4c6a36, 0x5a7840, 0x6f8a52], autumn: [0x4c6a36, 0x8a7a40, 0x5a7840], evergreen: true, grass: 0xd9b866, floor: 0xb89a5c, bush: 0x7f8a50 },
  { n: 'The Cul-de-Sacs', flora: 'hills', x: 500, z: 240, rx: 290, rz: 220, edge: 0.3, evergreen: true, summer: [0x5f8a44, 0x6f9a4c], grass: 0xa4b45c, floor: 0xa89a5c, bush: 0x6f9048 },
  { n: 'Town flats', flora: 'hills', x: -160, z: 150, rx: 250, rz: 180, edge: 0.4, evergreen: true, summer: [0x5f8a44, 0x7a9a52], grass: 0xb4b45e, floor: 0xb09c5c, bush: 0x7a9048 },
  { n: 'Bluff scrub', x: 60, z: -800, rx: 900, rz: 130, edge: 0.4, evergreen: true, needles: [0x35593a, 0x3e6342], summer: [0x567a4a], tall: 0.8, wide: 1.3, grass: 0xb8b068, floor: 0x9a8a5a, bush: 0x6f8050 },
  { n: 'Bluff scrub', x: 420, z: 740, rx: 420, rz: 130, edge: 0.4, evergreen: true, needles: [0x35593a, 0x3e6342], summer: [0x567a4a], tall: 0.8, wide: 1.3, grass: 0xc0b468, floor: 0x9a8a5a, bush: 0x6f8050 },
  { n: 'Dune scrub', flora: 'bluff', x: -720, z: 120, rx: 150, rz: 480, edge: 0.4, evergreen: true, summer: [0x7a9a5a], grass: 0xd8c888, floor: 0xd0bc84, bush: 0x8a9a60 },
];
const out = {
  ledge: { hex: 0xb09a70, from: 0.85, to: 1.8 }, verge: 0.2, name: NAME, size: SIZE, cell: FINE, base: r2(lo), steeper: 1, height: Buffer.from(dm.buffer).toString('base64'),
  paths: PATHS.map(p => ({ k: p.k, w: p.w, n: p.n, p: f(p.line), ...((p.park || p.k === 'gravel') && { c: 1 }) })),
  water: [...LAKES.map(l => ({ n: l.n, y: r2(l.y - lo), p: f(lakePoly(l)) })), { n: 'the Sound', y: r2(-lo), p: f(sea), deep: true }],
  open: open.map(o => ({ ...o, p: f(o.p) })), jumps, berms, biomes, rocks: [], trees, places, credit: 'Dropout is made up.',
};
writeFileSync(new URL('../src/dropout.js', import.meta.url), '// Generated by tools/build_dropout.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
console.log('berms', berms.length, 'jumps', jumps.length, 'lowest', lo, 'trees', trees.length, 'MB', (JSON.stringify(out).length / 1e6).toFixed(2));
