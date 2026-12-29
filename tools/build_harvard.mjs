// Builds src/harvard.js, the island with the real Harvard Square in the middle of it. Run: node tools/build_harvard.mjs (`stat` also prints each trail).
//
// The Square, the Yard and the streets down to the Charles are the City of Cambridge's own map, true to size, out of tools/harvard_city.json (tools/harvard_city.py
// makes it): x east and z south from the kiosk, in metres. Round it the city stops and country begins, and every street carries on into it. The way of
// build_homespoke.mjs: level squares (SQ), trails held to a grade, then the ground fitted to all of them; the city's own ground is held as it is.
import { readFileSync, writeFileSync } from 'fs';
import { bikePark, dice } from './bikepark.mjs';
import { STAND, standD, THINGS, createCity } from '../src/city.js';
import { CITY_SPOTS, SPOTS, OPEN } from './harvard_places.mjs';
const NAME = 'Square Taper';
const HALF = 1000, CELL = 4, N = (2 * HALF) / CELL + 1;
const C = JSON.parse(readFileSync(new URL('./harvard_city.json', import.meta.url)));
const DRAWN = JSON.parse(readFileSync(new URL('./harvard_drawn.json', import.meta.url)));   // tools/harvard_ground.py
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const D = 180 / Math.PI;
const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 1636, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };
// How far (x, z) is inside a ring [x, z, ...], metres; less than nothing outside it.
const ringD = (r, x, z) => {
  let m = 1e9, on = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const ax = r[j], az = r[j + 1], dx = r[i] - ax, dz = r[i + 1] - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
    if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) on = !on;
  }
  return on ? m : -m;
};

// ---------- the city's ground ----------
// What the City measured at each building, 0 to 12 m over its zero, smoothed; a little more of it than there is, so that you feel it in your legs.
const cityIn = (x, z) => ringD(C.crop, x, z), riverIn = (x, z) => ringD(C.river, x, z);
const cityY = (x, z) => {
  let s = 0, w = 0;
  for (const [a, b, y] of C.ground) { const d2 = (a - x) ** 2 + (b - z) ** 2, k = Math.exp(-d2 / 1500) + 2e-5 / (1 + d2 / 4000); s += k * y; w += k; }
  return Math.min(2.2 + 1.35 * Math.max(0, s / w - 1), 1.5 + 0.16 * Math.max(0, -riverIn(x, z)));
};

// ---------- the land with nothing on it ----------
// The shore: [bearing from east towards south, how far out].
const SH = [[0, 915], [15, 905], [30, 930], [45, 965], [60, 950], [72, 940], [84, 940], [100, 895], [115, 970], [130, 1030], [148, 1000], [165, 950], [178, 940], [188, 940], [200, 980], [212, 1090], [225, 1120], [235, 1070], [250, 930], [265, 900], [280, 910], [295, 960], [306, 1070], [316, 1160], [324, 1130], [335, 1000], [348, 900], [360, 915]];
const shoreR = a => { const v = ((a % 360) + 360) % 360; let i = 1; while (SH[i][0] < v) i++; return mix(SH[i - 1][1], SH[i][1], ss((v - SH[i - 1][0]) / (SH[i][0] - SH[i - 1][0]))) + 16 * noise(v / 9 + 3, 7) * Math.min(1, Math.min(v, 360 - v) / 20); };
const hill = (x, z, cx, cz, rx, rz, top, foot, k = 1) => foot + (top - foot) * ss(1.06 * (1 - Math.hypot((x - cx) / rx, (z - cz) / rz))) ** k;
function base(x, z) {
  const inland = shoreR(Math.atan2(z, x) * D) - Math.hypot(x, z);
  if (inland < 0) return Math.max(-9, inland * 0.11 - 0.25);
  const n1 = noise(x / 95, z / 95), n2 = noise(x / 41 + 9, z / 41 + 5);
  let h = 11 + 2.6 * n1 + 1.3 * n2 + 3 * ss((-z - 200) / 400);
  h = smax(h, hill(x, z, -570, -715, 320, 290, 76, 8) + 1.5 * n2, 8);         // Observatory Hill
  h = smax(h, hill(x, z, 600, -700, 330, 270, 66, 8) + 2 * n2, 8);            // Shady Hill, over Norton's Woods
  h = smax(h, hill(x, z, -800, -262, 190, 165, 47, 6), 8);                    // Mount Auburn
  h = smax(h, hill(x, z, -285, 722, 190, 130, 37, 5), 8);                     // Corey Hill, over the river
  h = smax(h, hill(x, z, 610, 10, 170, 170, 27, 8) + n2, 8);                  // Dana Hill
  h = smax(h, hill(x, z, 560, 560, 210, 160, 22, 8) + n2, 8);                 // the Port's long rise
  h = smax(h, hill(x, z, -760, 420, 190, 200, 20, 5) + n2, 8);                // the far shore downs
  const r = -riverIn(x, z);
  if (r < 0) return Math.max(-3.4, -0.7 + r * 0.32);
  h = mix(1.1, h, ss((r + 4) / 95));                                          // flat fields either side of the river
  return mix(0.35, h, ss((inland - 6) / mix(70, 105, ss((z + 200) / 300))));
}
const LAKES = [
  { n: 'Fresh Pond', x: -812, z: -512, rx: 74, rz: 58, k: 1, y: 9, bed: 12, deep: 3.4 },
  { n: 'Halcyon Lake', x: -742, z: -402, rx: 26, rz: 17, k: 2, y: 12.2, bed: 8, deep: 1.8, near: 26 },
  { n: 'Norton’s Pond', x: 668, z: -462, rx: 28, rz: 18, k: 2.6, y: 16, bed: 8, deep: 1.8, near: 26 },
];
const blobR = (l, a) => 1 + 0.07 * Math.sin(3 * a + l.k) + 0.04 * Math.sin(5 * a + 2 * l.k);
const one = (l, x, z) => { const dx = x - l.x, dz = z - l.z; return Math.hypot(dx / l.rx, dz / l.rz) / blobR(l, Math.atan2(dz / l.rz, dx / l.rx)); };
const which = (x, z) => { let m = 1e9, w = null; for (const l of LAKES) { const d = one(l, x, z); if (d < m) [m, w] = [d, l]; } return [m, w]; };
const lakeD = (x, z) => which(x, z)[0];
const bedAt = (l, d) => l.y - 0.3 - l.deep * ss((1 - d) * Math.min(l.rx, l.rz) / l.bed);
const lakePoly = l => Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 2 * Math.PI, w = blobR(l, a); return [l.x + Math.cos(a) * l.rx * w, l.z + Math.sin(a) * l.rz * w]; });
const lk = (n, deg, off) => { const l = LAKES.find(l => l.n === n), a = deg / D, w = blobR(l, a), x = Math.cos(a) * l.rx * w, z = Math.sin(a) * l.rz * w, k = Math.hypot(x, z); return [l.x + x * (1 + off / k), l.z + z * (1 + off / k)]; };
const wetAt = (x, z) => lakeD(x, z) < 1.05 || riverIn(x, z) > -2;

// ---------- squares: every level place, [x, z, half width, half depth, height (null: as the land lies)] ----------
const SQ = {
  obs: [-570, -722, 20, 17, 75], obs0: [-440, -563, 13, 11, null],
  shady: [600, -700, 17, 15, 65], shady0: [500, -470, 13, 11, null],
  tower: [-800, -262, 12, 11, 46], corey: [-285, 720, 14, 12, 36],
  anda: [-316, 470, 6, 6, 3.7], andb: [-371, 563, 7, 7, 3.7], wka: [111, 514, 4, 4, 3.5], wkb: [34, 608, 6, 6, 3.4],
  stadium: [-612, 610, 58, 74, 5.4],
  end: [905, -52, 14, 12, 6.5], point: [398, 832, 14, 10, 5],
  inn: [505, -404, 16, 12, null], bar: [408, 268, 13, 12, null], barn: [470, 616, 22, 16, null],
};
const e = (k, u, v) => [SQ[k][0] + SQ[k][2] * u, SQ[k][1] + SQ[k][3] * v];
const NODE = { obs: e('obs', 0, 0.3), obs0: e('obs0', 0.2, 0.4), shady: e('shady', -0.2, 0.5), shady0: e('shady0', 0, 0.5), corey: e('corey', 0, -0.2), andb: [-371, 563], wkb: [34, 608] };
const LIFTS = [
  { n: 'Comet Chair', from: [-442, -566], to: [-559, -712], top: 'Observatory Hill' },
  { n: 'Shady Hill Chair', from: [502, -474], to: [594, -688], top: 'Shady Hill' },
];

// ---------- the trails ----------
// The streets, out of the City's centre lines: what a map, a rider's way and a street's name need. The ground under them is the city's, and the drawing (src/squareMesh.js).
const STREETS = (() => {
  const left = C.streets.map(([n, ...p]) => ({ n, l: Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]) })), out = [], near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6;
  while (left.length) {
    const s = left.shift();
    for (let i = 0; i < left.length; i++) {
      const o = left[i]; if (o.n !== s.n) continue;
      const [a, b, c, d] = [s.l[0], s.l.at(-1), o.l[0], o.l.at(-1)];
      if (near(b, c)) s.l.push(...o.l.slice(1)); else if (near(b, d)) s.l.push(...o.l.reverse().slice(1)); else if (near(a, d)) s.l = [...o.l, ...s.l.slice(1)]; else if (near(a, c)) s.l = [...o.l.reverse(), ...s.l.slice(1)]; else continue;
      left.splice(i, 1); i = -1;
    }
    out.push(s);
  }
  return out;
})();
// n name, k kind, w half width, g steepest grade, v the points it goes through (a name: the next point is moved onto that trail);
// sway, easy bends in the straights; roll, rolling dips; park, a groomed way down; draw, a line worked out.
const SPEC = [
  { n: 'Brattle Street', k: 'road', w: 3, g: 0.06, v: ['street Brattle St', [-406, -237], [-470, -266], [-540, -296], [-610, -314], [-680, -298], [-722, -268]] },
  { n: 'Mount Auburn Street', k: 'road', w: 3, g: 0.06, v: ['street Mt Auburn St', [-400, -11], [-470, -46], [-545, -82], [-620, -100], [-690, -124], [-732, -170], [-738, -224], 'Brattle Street', [-722, -268]] },
  { n: 'Memorial Drive West', k: 'road', w: 3, g: 0.05, v: ['street Memorial Dr', [-340, 391], [-374, 360], [-404, 322], [-424, 264], [-450, 205], [-498, 138], [-550, 82], [-622, 10], [-688, -40], 'Mount Auburn Street', [-690, -124]] },
  { n: 'Memorial Drive East', k: 'road', w: 3, g: 0.05, v: ['street Memorial Dr', [222, 655], [238, 700], [254, 760], [282, 806], [338, 826], [420, 806], [520, 750], [610, 676], [690, 590]] },
  { n: 'Massachusetts Avenue South', k: 'road', w: 3.4, g: 0.05, v: ['street Massachusetts Ave', [343, 219], [420, 312], [500, 392], [590, 440], [680, 478], [716, 530], 'Memorial Drive East', [690, 590]] },
  { n: 'Harvard Street', k: 'road', w: 3, g: 0.06, v: ['street Harvard St', [355, 153], [440, 190], [540, 212], [640, 204], [740, 168], [814, 96], [862, 10], [893, -52]] },
  { n: 'Cambridge Street', k: 'road', w: 3, g: 0.06, v: ['street Cambridge St', [447, -202], [540, -186], [640, -192], [730, -178], [794, -128], [832, -50], 'Harvard Street', [860, 14]] },
  { n: 'Kirkland Street', k: 'road', w: 3, g: 0.06, v: ['street Kirkland St', [443, -355], [530, -382], [610, -394], [690, -386], [764, -392]] },
  { n: 'Divinity Avenue', k: 'road', w: 2.4, g: 0.07, v: ['street Divinity Ave', [416, -373], [430, -416], [468, -450], NODE.shady0] },
  { n: 'Oxford Street', k: 'road', w: 2.8, g: 0.06, v: ['street Oxford St', [233, -424], [214, -500], [204, -580], [196, -652]] },
  { n: 'Massachusetts Avenue North', k: 'road', w: 3.4, g: 0.06, v: ['street Massachusetts Ave', [-97, -512], [-94, -600], [-90, -690], [-86, -762]] },
  { n: 'Garden Street', k: 'road', w: 3, g: 0.085, v: ['street Garden St', [-344, -447], [-392, -500], [-460, -516], [-540, -512], [-622, -534], [-692, -580], [-726, -645], [-718, -716], [-682, -774], [-626, -800], [-584, -778], NODE.obs] },
  { n: 'The Long Way', k: 'gravel', w: 1.9, g: 0.07, sway: 1, v: ['Massachusetts Avenue North', [-86, -762], [-22, -800], [80, -826], [172, -796], [216, -730], 'Oxford Street', [196, -652], [262, -640], [326, -700], [396, -766], [480, -806], [566, -826], [656, -812], [742, -756], [788, -676], [780, -590], [742, -512], 'Kirkland Street', [764, -392], [824, -368], [856, -300], [826, -220], [846, -140], [893, -52]] },
  { n: 'Shady Hill Road', k: 'gravel', w: 1.8, g: 0.088, v: ['The Long Way', [780, -600], [738, -596], [716, -636], [746, -686], [716, -730], [650, -742], [596, -772], [548, -766], [534, -744], [560, -724], NODE.shady] },
  { n: 'Fresh Pond Lane', k: 'gravel', w: 1.8, g: 0.07, v: ['Brattle Street', [-660, -306], [-676, -380], [-706, -446], lk('Fresh Pond', 10, 9)] },
  { n: 'Fresh Pond Loop', k: 'gravel', w: 1.7, g: 0.06, v: [...Array.from({ length: 17 }, (_, i) => lk('Fresh Pond', 10 + i * 22.5, 9))].slice(0, 17) },
  { n: 'Reservoir Road', k: 'gravel', w: 1.7, g: 0.08, v: ['Fresh Pond Loop', lk('Fresh Pond', -8, 9), [-684, -500], [-604, -472], [-520, -474], 'Garden Street', [-452, -514]] },
  { n: 'Cherry Lane', k: 'road', w: 1.8, g: 0.085, v: ['Brattle Street', [-722, -268], [-744, -322], [-790, -350], [-850, -334], [-882, -286], [-868, -232], [-820, -202], [-776, -212], [-766, -248], [-792, -262]] },
  { n: 'Soldiers Field Road', k: 'gravel', w: 2, g: 0.05, sway: 1, v: [[-846, 90], [-740, 122], [-690, 172], [-652, 234], [-640, 310], [-612, 390], [-560, 462], [-500, 532], [-440, 562], NODE.andb, [-300, 624], [-200, 634], [-100, 626], NODE.wkb, [44, 670], [74, 740], [88, 806]] },
  { n: 'North Harvard Street', k: 'road', w: 2.8, g: 0.06, v: [NODE.andb, [-404, 616], [-446, 662], [-494, 698], [-540, 712]] },
  { n: 'Far Shore', k: 'gravel', w: 1.8, g: 0.07, sway: 1, v: [[-846, 90], [-872, 170], [-846, 270], [-838, 380], [-800, 500], [-738, 610], [-664, 706], 'North Harvard Street', [-540, 712], [-500, 776], [-400, 822], [-280, 822], [-160, 794], [-40, 764], 'Soldiers Field Road', [76, 750]] },
  { n: 'Corey Road', k: 'gravel', w: 1.7, g: 0.09, v: ['North Harvard Street', [-446, 662], [-412, 702], [-386, 752], [-330, 778], [-256, 774], [-204, 748], [-206, 710], [-250, 700], NODE.corey] },
  { n: 'Port Road', k: 'gravel', w: 1.8, g: 0.06, sway: 1, v: ['Massachusetts Avenue South', [590, 440], [566, 520], [520, 590], [440, 628], [350, 650], [280, 690], 'Memorial Drive East', [238, 700]] },
  // ways down
  { n: 'Halley', k: 'dirt', w: 2, g: 0.135, park: 'flow', v: [NODE.obs, [-540, -734], [-495, -738], [-452, -730], [-436, -708], [-460, -690], [-512, -686], [-532, -667], [-508, -649], [-455, -652], [-416, -638], [-418, -614], [-454, -604], [-456, -584], NODE.obs0] },
  { n: 'Transit of Venus', k: 'dirt', w: 2, g: 0.135, park: 'jump', v: [NODE.obs, [-606, -706], [-648, -692], [-660, -670], [-634, -655], [-586, -664], [-560, -647], [-576, -624], [-624, -618], [-646, -598], [-620, -580], [-570, -588], [-526, -602], [-500, -584], [-474, -562], NODE.obs0] },
  { n: 'Norton’s Line', k: 'dirt', w: 2, g: 0.125, park: 'flow', v: [NODE.shady, [642, -668], [690, -672], [712, -650], [690, -628], [640, -634], [610, -615], [624, -592], [668, -584], [688, -562], [658, -545], [610, -552], [576, -536], [585, -510], [560, -490], NODE.shady0] },
  { n: 'Grad School', k: 'dirt', w: 2, g: 0.135, park: 'jump', v: [NODE.shady, [548, -694], [504, -686], [494, -666], [520, -650], [556, -646], [570, -627], [548, -611], [505, -612], [482, -592], [500, -572], [542, -566], [546, -544], [510, -528], [492, -502], NODE.shady0] },
  { n: 'Allston Rat', k: 'dirt', w: 1.9, g: 0.14, park: 'flow', v: [NODE.corey, [-318, 700], [-354, 694], [-368, 675], [-344, 658], [-300, 668], [-260, 664], [-240, 650], [-256, 638], [-300, 643], 'Soldiers Field Road', [-340, 602]] },
  { n: 'Sexton', k: 'dirt', w: 1.6, g: 0.12, v: ['Cherry Lane', [-792, -262], [-832, -286], [-822, -312], [-784, -316], [-752, -296], 'Brattle Street', [-722, -268]] },
  // through the woods and round the fields
  { n: 'Footnote', k: 'dirt', w: 1.6, g: 0.09, sway: 1, roll: 1, v: ['Divinity Avenue', [431, -418], [382, -462], [330, -492], [280, -474], 'Oxford Street', [216, -494]] },
  { n: 'Thesis', k: 'dirt', w: 1.6, g: 0.09, sway: 1, roll: 1, v: ['Oxford Street', [206, -572], [270, -548], [332, -572], [382, -634], [408, -700], 'The Long Way', [402, -770]] },
  { n: 'Ibid.', k: 'dirt', w: 1.5, g: 0.09, roll: 1, v: ['Footnote', [330, -492], [352, -530], 'Thesis', [332, -572]] },
  { n: 'Tangent', k: 'dirt', w: 1.6, g: 0.09, sway: 1, roll: 1, v: ['Kirkland Street', [600, -394], [620, -440], [626, -492], [672, -502], [712, -478], 'The Long Way', [742, -512]] },
  { n: 'Quad Path', k: 'dirt', w: 1.6, g: 0.08, sway: 1, roll: 1, v: ['Massachusetts Avenue North', [-91, -680], [-180, -700], [-268, -664], [-330, -590], 'Garden Street', [-392, -500]] },
  { n: 'Tory Row Backs', k: 'dirt', w: 1.6, g: 0.08, sway: 1, roll: 1, v: ['Brattle Street', [-540, -296], [-512, -372], [-476, -440], 'Garden Street', [-460, -516]] },
  { n: 'North Star', k: 'dirt', w: 1.6, g: 0.10, sway: 1, roll: 1, v: ['Garden Street', [-626, -800], [-520, -806], [-410, -770], [-330, -790], [-220, -800], 'The Long Way', [-30, -797]] },
  { n: 'Dana Hill', k: 'dirt', w: 1.6, g: 0.09, sway: 1, roll: 1, v: ['Cambridge Street', [540, -186], [566, -110], [620, -30], [598, 50], [566, 130], 'Harvard Street', [540, 212]] },
  { n: 'Office Hours', k: 'dirt', w: 1.6, g: 0.08, sway: 1, roll: 1, v: ['Harvard Street', [640, 204], [664, 290], [624, 366], 'Massachusetts Avenue South', [590, 440]] },
  { n: 'Reading Period', k: 'dirt', w: 1.6, g: 0.08, sway: 1, roll: 1, v: ['Massachusetts Avenue South', [420, 312], [398, 400], [448, 490], [426, 566], 'Port Road', [440, 628]] },
  { n: 'Head of the Charles', k: 'gravel', w: 1.7, g: 0.06, draw: 'bank' },
  { n: 'Kickoff', k: 'gravel', w: 1.8, g: 0.08, v: ['North Harvard Street', [-540, 712], [-576, 706], [-612, 696], [-645, 700], 'Far Shore', [-671, 697]] },
  { n: 'Game Day', k: 'dirt', w: 2, g: 0.1, park: 'flow', v: ['Kickoff', [-612, 696], [-596, 668], [-589, 630], [-591, 596], [-603, 580], [-612, 592], [-612, 622], [-612, 650], [-622, 660], [-635, 648], [-636, 610], [-633, 584], [-618, 572]] },
  { n: 'Late Pass', k: 'dirt', w: 1.6, g: 0.10, sway: 1, roll: 1, v: ['Soldiers Field Road', [-660, 220], [-720, 280], [-760, 380], [-740, 470], 'Far Shore', [-800, 500]] },
];
const TURNR = { road: 11, gravel: 10, dirt: 7.5, rock: 9 };

// ---------- ground, with the city held and the squares cut in ----------
const H = new Float32Array(N * N), X = i => i * CELL - HALF;
const CITY = new Map();
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i), z = X(j);
  if (x > -420 && x < 460 && z > -520 && z < 670 && cityIn(x, z) > -3) CITY.set(j * N + i, cityY(x, z));
  const [d, l] = which(x, z);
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
  const m = new Map(CITY);
  for (const k in SQ) {
    const [x, z, w, d, h] = SQ[k];
    for (let u = -w; u <= w; u += CELL)
      for (let v = -d; v <= d; v += CELL) {
        const i = Math.round((x + u + HALF) / CELL),
          j = Math.round((z + v + HALF) / CELL);
        if (lakeD(X(i), X(j)) > 1.02 && !CITY.has(j * N + i)) m.set(j * N + i, h);
      }
  }
  return m;
};
fit(sqCells());
// ---- the trails: drawn through their points, rounded to the corner the kind wants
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
const PATHS = STREETS.map(s => ({ n: s.n, k: 'road', w: 2.6, g: 1, street: true, line: resample(s.l, 3.5) }));
// Through all its points in a smooth line (Catmull-Rom), a point every 3 m.
const curveThrough = v => {
  const o = [];
  for (let i = 0; i + 1 < v.length; i++) {
    const [a, b, c, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  return [...o, v.at(-1)];
};
// The names in a trail's list: the next point is moved onto that trail ('street ...': onto the end of that street).
const snapped = v => {
  let to = null;
  return v.reduce((o, p) => {
    if (typeof p === 'string') { to = p; return o; }
    if (to) {
      const st = to.startsWith('street ') && to.slice(7); let b = 1e9, c = p;
      for (const P of PATHS) if (st ? P.street && P.n === st : !P.street && P.n === to) for (const u of st ? [P.line[0], P.line.at(-1)] : P.line) { const d = Math.hypot(u[0] - p[0], u[1] - p[1]); if (d < b) [b, c] = [d, u]; }
      if (b > 25) console.log('far from', to, p, Math.round(b));
      p = [...c]; to = null;
    }
    o.push(p); return o;
  }, []);
};
// Along the near bank of the river, a boat's length up from the water.
const bankLine = () => {
  const pts = []; for (let i = 0; i < C.river.length; i += 2) pts.push([C.river[i], C.river[i + 1]]);
  const from = pts.findIndex(p => p[0] > 228 && p[1] > 780 && p[1] < 860), to = pts.findIndex(p => p[0] < -640 && p[1] < 60 && p[1] > 0 && p[0] > -700), way = to < from ? -1 : 1, side = [];   // from the bend in the south up to the west
  for (let i = from; i !== to + way; i += way) side.push(pts[i]);
  const l = resample(side, 8);
  // Nine metres in from the water, or behind whatever stands there (the boathouse), eased in and out.
  const out = (i, k) => { const p = l[i], a = l[Math.max(0, i - 2)], b = l[Math.min(l.length - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = q => [p[0] - (b[1] - a[1]) / L * q, p[1] + (b[0] - a[0]) / L * q]; return riverIn(...at(9)) < 0 ? at(k) : at(-k); };
  const need = l.map((_, i) => { let k = 9; while (k < 60 && C.buildings.some(b => b.t === 'BLDG' && ringD(b.p, ...out(i, k)) > -3)) k += 1.5; return k; }), wide = need.map((_, i) => Math.max(...need.slice(Math.max(0, i - 2), i + 3)));
  return l.map((_, i) => { let n = 0, t = 0; for (let j = Math.max(0, i - 2); j <= Math.min(l.length - 1, i + 2); j++) { t += wide[j]; n++; } return out(i, t / n); }).filter(q => riverIn(...q) < -6);
};
for (const s of SPEC) {
  const v = s.draw === 'bank' ? bankLine() : snapped(s.v);
  let line = smooth(curveThrough(v), 3, TURNR[s.k]);
  if (s.sway) line = smooth(sway(line, ...(s.roll ? [12, 45, true] : [4.2, 68])), 3, TURNR[s.k]);
  line[0] = v[0]; line[line.length - 1] = v.at(-1);
  PATHS.push({ ...s, line });
}
// Where two trails cross, both get a point on the spot: the game joins trails that share one, and the riders find their way by it.
for (const [a, p] of PATHS.entries()) for (const q of PATHS.slice(a + 1)) if (!p.street || !q.street) for (let i = 1; i < p.line.length; i++) for (let j = 1; j < q.line.length; j++) {
  const [A, B, C2, E] = [p.line[i - 1], p.line[i], q.line[j - 1], q.line[j]];
  if (Math.abs(A[0] - C2[0]) > 9 || Math.abs(A[1] - C2[1]) > 9) continue;
  const rx = B[0] - A[0], rz = B[1] - A[1], sx = E[0] - C2[0], sz = E[1] - C2[1], den = rx * sz - rz * sx;
  if (Math.abs(den) < 1e-6) continue;
  const t = ((C2[0] - A[0]) * sz - (C2[1] - A[1]) * sx) / den, u = ((C2[0] - A[0]) * rz - (C2[1] - A[1]) * rx) / den;
  if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
  const at = [A[0] + rx * t, A[1] + rz * t], close = (l, k) => Math.hypot(l[k][0] - at[0], l[k][1] - at[1]) < Math.hypot(l[k - 1][0] - at[0], l[k - 1][1] - at[1]) ? k : k - 1;
  p.line[close(p.line, i)] = [...at]; q.line[close(q.line, j)] = [...at];
  break;
}
// ---------- each trail's own profile, held to its grade; then the ground is fitted to all of them at once ----------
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
    if (p.street) { p.y = p.line.map(q => cityY(...q)); p.s = cum(p.line); continue; }
    const s = cum(p.line), n = p.line.length;
    let y = p.line.map(q => at(H, ...q));
    if (!pass || !p.roll) for (let it = 0; it < (p.roll ? 60 : pass ? 20 : 120); it++) y = y.map((v, i) => (i && i < n - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v));
    if (!pass && p.roll) y = y.map((v, i) => v + 0.42 * ss((Math.min(s[i], s[n - 1] - s[i]) - 15) / 20) * Math.sin(2 * Math.PI * (s[i] / 29 + 0.35 * Math.sin(s[i] / 61))));
    // what is fixed: bridges, heights given, level squares, and the trails laid before this one where they meet it
    const pin = p.line.map((q, i) => {
      const v = p.yy?.[i] ?? (cityIn(...q) > 0 ? cityY(...q) : inSq(...q));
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
          if (d > R || CITY.has(b * N + a) || riverIn(x, z) > 0) continue;
          const k = b * N + a, o = own.get(k);
          if (!o || d < o[0]) own.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]);
        }
    }
    for (const [k, [d, v]] of own) { const w = (p.yy ? 6 : 1) / (0.3 + d * d), o = sum.get(k) || [0, 0]; o[0] += v * w; o[1] += w; sum.set(k, o); }
  }
  for (const [k, o] of sum) if (!cons.has(k) && lakeD(X(k % N), X((k / N) | 0)) > 1) cons.set(k, o[0] / o[1]);
  fit(cons);
}
if (tight.length) console.log('TOO STEEP FOR THEIR GRADE\n ' + tight.join('\n '));
if (process.argv[2] === 'stat') {
  let tot = 0;
  for (const p of PATHS) if (!p.street) {
    const y = p.line.map(q => at(H, ...q)), s = p.s, L = s.at(-1), rad = p.line.map((_, i) => radius(p.line, i, 2)).slice(3, -3);
    let gm = 0, wh = '', up = 0, dn = 0; tot += L;
    for (let i = 4; i < y.length; i++) { const g = Math.abs(y[i] - y[i - 4]) / (s[i] - s[i - 4]); if (g > gm) { gm = g; wh = p.line[i].map(Math.round) + ''; } }
    for (let i = 1; i < y.length; i++) { const d = y[i] - y[i - 1]; d > 0 ? up += d : dn -= d; }
    console.log(p.n.padEnd(28), p.k.padEnd(7), Math.round(L) + 'm', 'up', Math.round(up), 'dn', Math.round(dn), 'max', (gm * 100).toFixed(0) + '%', 'minR', Math.min(...rad).toFixed(1), wh, p.line.some(q => riverIn(...q) > 0) ? 'IN THE RIVER' : '', p.line.some(q => lakeD(...q) < 1.03) ? 'IN A LAKE' : '');
  }
  console.log('km', (tot / 1000).toFixed(1), 'streets', (PATHS.filter(p => p.street).reduce((a, p) => a + p.s.at(-1), 0) / 1000).toFixed(1));
}

// ---------- what the game reads ----------
// The stadium: a horseshoe of stands round a field, open to the south, a bank thirty feet high that can be ridden up (src/city.js has the same shape for the drawing).
const stand = (x, z) => { const d = standD(x, z); return d <= 0 || d > STAND.deep + 2.5 ? 0 : STAND.high * Math.min(1, d / (STAND.deep - 2)) ** 1.35; };
const PAD = [549, -399];                                  // the framebuilder's, level
const SIZE = 2 * HALF, FINE = 2, n = SIZE / FINE + 1, h = new Float32Array(n * n);
for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {       // sampled with a small blur, which hides the 4 m facets; the city's own ground as it is
  const x = i * 2 - HALF, z = j * 2 - HALF;
  let y = (at(H, x, z) * 2 + at(H, x - 1.5, z) + at(H, x + 1.5, z) + at(H, x, z - 1.5) + at(H, x, z + 1.5)) / 6;
  if (x > -420 && x < 460 && z > -520 && z < 670) { const d = cityIn(x, z); if (d > -8) y = mix(y, cityY(x, z), ss((d + 8) / 8)); }
  if (x < 260 && z > -90) { const d = riverIn(x, z); if (d > -1.5) y = Math.min(y, -0.7 - Math.max(0, d) * 0.32 < -3.4 ? -3.4 : -0.7 - Math.max(0, d) * 0.32); }     // the river's bed, under walls a boat can come up to
  { const d = Math.hypot(x - PAD[0], z - PAD[1]); if (d < 16) y = mix(PAD[2] ??= at(H, PAD[0], PAD[1]), y, ss((d - 9) / 7)); }
  h[j * n + i] = y + stand(x, z);
}
for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [d, l] = which(i * 2 - HALF, j * 2 - HALF); if (d < 1) h[j * n + i] = Math.min(h[j * n + i], bedAt(l, d)); }
let lo = 1e9;
for (const v of h) lo = Math.min(lo, v);
const dm = new Int16Array(n * n);
h.forEach((v, k) => (dm[k] = Math.round((v - lo) * 10)));
const f = p => p.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]), r1 = v => +v.toFixed(1), r2 = v => +v.toFixed(2);
const ring = [];
for (let d = -180; d <= 180; d += 1) {
  const a = d / D;
  let R = 992 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
  for (; R > 60; R -= 1.5) { const x = Math.cos(a) * R, z = Math.sin(a) * R; if (at(H, x, z) > 0 || riverIn(x, z) > 0) break; }
  ring.push([Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5)]);
}
const E1 = HALF + 2, w0 = ring[0], sea = [[-E1, -E1], [-E1, w0[1]], ...ring, [-E1, w0[1] + 0.01], [-E1, E1], [E1, E1], [E1, -E1]];
const blob = (x, z, a, b = a, k = 0) => Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * 6.283, q = 1 + 0.13 * Math.sin(3 * t + k) + 0.08 * Math.sin(5 * t + 2 * k); return [x + Math.cos(t) * a * q, z + Math.sin(t) * b * q]; });
const open = [
  { t: 'meadow', n: 'Observatory Hill', p: blob(-570, -716, 52, 40, 2) }, { t: 'sparse', n: 'Observatory Hill', p: blob(-540, -640, 130, 80, 5) }, { t: 'meadow', n: 'the Comet Chair', p: blob(-438, -560, 34, 26, 1) },
  { t: 'meadow', n: 'Shady Hill', p: blob(600, -702, 46, 36, 3) }, { t: 'meadow', n: 'the Shady Hill Chair', p: blob(500, -468, 32, 28, 2) },
  { t: 'sparse', n: 'Mount Auburn', p: blob(-800, -270, 118, 100, 4) }, { t: 'meadow', n: 'the tower', p: blob(-800, -262, 28, 24, 1) },
  { t: 'meadow', n: 'Corey Hill', p: blob(-285, 720, 70, 46, 3) }, { t: 'meadow', n: 'Soldiers Field', p: blob(-690, 330, 60, 190, 2) }, { t: 'meadow', n: 'Soldiers Field', p: blob(-612, 610, 104, 118, 5) }, { t: 'meadow', n: 'the river fields', p: [[-440, 575], [-300, 634], [-180, 644], [30, 640], [30, 700], [-180, 690], [-330, 672], [-450, 630]] },
  { t: 'meadow', n: 'the Port fields', p: blob(470, 610, 90, 70, 6) }, { t: 'sparse', n: 'the Port', p: blob(560, 540, 190, 160, 2) }, { t: 'meadow', n: 'Dana Hill', p: blob(610, 10, 74, 66, 4) },
  { t: 'meadow', n: 'the End of the Road', p: blob(892, -50, 36, 46, 1) }, { t: 'sparse', n: 'the east fields', p: blob(760, 60, 100, 130, 3) }, { t: 'meadow', n: 'the north shore', p: blob(-190, -780, 130, 44, 4) }, { t: 'meadow', n: 'Norton’s Field', p: blob(300, -790, 90, 50, 2) },
  { t: 'sparse', n: 'Tory Row', p: [[-406, -330], [-406, -180], [-560, -240], [-680, -250], [-680, -350], [-540, -350]] }, { t: 'sparse', n: 'the Observatory streets', p: [[-330, -512], [-405, -290], [-520, -380], [-470, -560]] },
  { t: 'sparse', n: 'Kirkland Place', p: [[446, -410], [446, -300], [620, -340], [620, -440]] }, { t: 'sparse', n: 'Quincy Square', p: [[446, 100], [336, 166], [360, 290], [520, 330], [560, 180]] },
  { t: 'beach', n: 'the Point', p: blob(400, 868, 74, 22, 3) }, { t: 'beach', n: 'Revere', p: blob(930, 60, 24, 74, 5) },
];
// ---------- the game's shops, in real houses ----------
const nearWall = (x, z) => {
  let b = [1e9];
  for (const B of C.buildings) if (B.t === 'BLDG' || B.id === '357-1') for (let p = B.p, i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const dx = p[i] - p[j], dz = p[i + 1] - p[j + 1], L = Math.hypot(dx, dz); if (L < 4) continue;
    const t = cl(((x - p[j]) * dx + (z - p[j + 1]) * dz) / (L * L), 2 / L, 1 - 2 / L), qx = p[j] + dx * t, qz = p[j + 1] + dz * t, d = Math.hypot(x - qx, z - qz);
    if (d < b[0]) { let u = [-dz / L, dx / L]; if (ringD(p, qx + u[0] * 0.4, qz + u[1] * 0.4) > 0) u = [-u[0], -u[1]]; b = [d, qx, qz, u, B.id]; }
  }
  return b;
};
const LOOK = { coop: 'Coop de Ville Bicycles', cafe: 'The Tenured Bean', shop: 'Crimson & Chrome', garage: 'Your garage', store: 'Out of Office News & Snacks', post: 'Post Office', leavitt: 'Leavitt & Peirce' };
const SHOP = {};
const BUILDINGS = Object.entries(CITY_SPOTS).map(([k, [x, z]]) => {
  const [d, qx, qz, u, id] = nearWall(x, z), W = k === 'garage' ? 6 : 4; if (d > 8) console.log('no wall near', k, d);
  SHOP[k] = { door: [r2(qx), r2(qz)], face: u.map(r2), id };
  return { x: r2(qx - u[0] * W / 2), z: r2(qz - u[1] * W / 2), w: W, d: W, h: 4, own: 'city', city: k, sign: LOOK[k], face: u.map(v => +v.toFixed(3)), door: [r2(qx), r2(qz)], roof: 'none', color: 0x8a4a3a };
});
BUILDINGS.push({ x: -584, z: -729, w: 9, d: 8, h: 7, own: 'observatory', face: [1, 0], door: [-579.5, -729], roof: 'none', color: 0xd9cdb2 });   // the Observatory, drawn by src/squareLandmarks.js
console.log('shops', SHOP);
// ---------- the way down: berms, tables and rollers ----------
const berms = [], jumps = [];
for (const [i, p] of PATHS.entries()) if (p.park) {
  const P = bikePark(p.line, p.park, { hAt: (x, z) => at(H, x, z), wetAt, rand: dice(900 + i) });
  berms.push(...P.berms); jumps.push(...P.jumps.map(([x, z, ...r]) => [r1(x), r1(z), ...r.map(v => (typeof v === 'number' ? +v.toFixed(3) : v))]));
  console.log(p.n, P.berms.length, 'berms', P.jumps.length, 'jumps');
}
// ---------- the city, as the game draws and rides it ----------
// Liberties: the fences in the middle of the Yard are left out, so that it can be ridden across, and every house in the blocks of shops has a shop in it.
const SHOPS = [-172, 14, -168, -70, -118, -100, -4, -88, 3, -28, 20, 20, 100, 52, 150, 74, 138, 150, 110, 196, 40, 176, -10, 166, -95, 138, -178, 112];
const isShop = ({ p, t, use, id }) => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i] * 2 / p.length; z += p[i + 1] * 2 / p.length; } return t === 'BLDG' && id !== '357-1' && !/Higher Ed/.test(use) && (/Commercial/.test(use) || ringD(SHOPS, x, z) > 0); };
const byRoad = l => { let n = 0; for (let i = 0; i < l.length; i += 2) if (C.roads.some(q => ringD(Array.isArray(q[0]) ? q[0] : q, l[i], l[i + 1]) > -12)) n++; return n > l.length / 6; };
const ints = r => r.map(v => Math.round(v * 10));             // a ring in decimetres
const city = {
  crop: C.crop, about: C.about, study: Object.fromEntries(['cellarwall', 'registrar', 'statue', 'rowing'].map(k => [k, JSON.parse(readFileSync(new URL('./harvard_study.json', import.meta.url)))[k]])),
  buildings: C.buildings.map(({ p, holes, eave, top, ...b }) => ({ ...b, top, p: ints(p), ...(isShop({ ...b, p }) && { shop: 1 }), ...(holes?.length && { holes: holes.map(ints) }), ...(DRAWN.roofs[b.id] ?? { h: eave }) })),
  ground: DRAWN.ground, fence: C.lines.fence.filter(l => byRoad(l) && !(ringD(SHOPS, l[0], l[1]) > 0 && Math.hypot(l[0] + 10, l[1] - 25) > 16)).map(ints), hedge: C.lines.hedge.map(ints),
  marks: Object.fromEntries(Object.entries(C.marks).map(([k, l]) => [k, l.map(ints)])),
  lamps: C.lamps,
};
// What stands along the kerbs: racks full of bikes, benches, paper boxes, hydrants, mailboxes and bins, each in from the kerb with room to pass behind it, and clear of
// every place and way of the student's story, every shop door and whatever else stands there already. By a dice of its own: [kind, x, z, the way it looks (at the street), dice].
{
  const T = createCity(city), roll = dice(1636), story = Object.values(JSON.parse(readFileSync(new URL('./harvard_study.json', import.meta.url)))), out = [];
  const ways = story.flatMap(s => s.route ?? [[s.x, s.z]]), doors = Object.values(CITY_SPOTS), far = (l, x, z, d) => l.every(q => Math.hypot(q[0] - x, q[1] - z) > d);
  const paved = (x, z) => T.kindAt(x, z) === 3 || T.kindAt(x, z) === 4;
  for (const [lx, lz] of C.lamps) for (const go of [-1, 1]) {
    let yaw = null, best = 7;                                                // the way to the nearest street
    for (let a = 0; a < 32; a++) for (let d = 0.5; d < best; d += 0.25) if (T.kindAt(lx + Math.sin(a / 5.093) * d, lz + Math.cos(a / 5.093) * d) === 2) { best = d; yaw = a / 5.093; }
    const step = 3.2 + roll() * 2, pick = roll(), look = roll();
    if (yaw === null || pick > 0.8) continue;
    const kind = pick < 0.36 ? 'rack' : pick < 0.5 ? 'bench' : pick < 0.58 ? 'papers' : pick < 0.64 ? 'hydrant' : pick < 0.67 ? 'mail' : 'bin', s = Math.sin(yaw), c = Math.cos(yaw), half = THINGS[kind][0] / 2, deep = THINGS[kind][1];
    let x = lx + c * step * go, z = lz - s * step * go, k = 0;
    while (k < 40 && T.kindAt(x + s * 0.2, z + c * 0.2) !== 2) { x += s * 0.2; z += c * 0.2; k++; }
    const back = deep / 2 + 0.35; x -= s * back; z -= c * back;
    let ok = k < 40 && far(ways, x, z, half + 1.7) && far(doors, x, z, 5) && out.every(o => Math.hypot(o[1] - x, o[2] - z) > half + THINGS[o[0]][0] / 2 + 1.2);
    for (let u = -half - 0.3; ok && u <= half + 0.31; u += 0.3) for (let v = -deep / 2 - 1.7; v <= deep / 2; v += 0.3) { const a = x + c * u + s * v, b = z - s * u + c * v; if (!paved(a, b) || T.blocked(a, b, 0.25)) ok = false; }
    if (ok) out.push([kind, Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(yaw * 1000) / 1000, Math.round(look * 1000) / 1000]);
  }
  // A banner on every third lamp by a street, hung out along it.
  city.banners = C.lamps.filter((l, i) => i % 3 === 0).map(([x, z]) => { let yaw = null, best = 5; for (let a = 0; a < 32; a++) for (let d = 0.5; d < best; d += 0.25) if (T.kindAt(x + Math.sin(a / 5.093) * d, z + Math.cos(a / 5.093) * d) === 2) { best = d; yaw = a / 5.093; } return yaw === null ? null : [x, z, Math.round((yaw + Math.PI) * 1000) / 1000]; }).filter(Boolean);
  city.things = out; console.log('along the kerbs:', JSON.stringify(out.reduce((n, o) => ({ ...n, [o[0]]: (n[o[0]] ?? 0) + 1 }), {})));
}
// The City's trees that would stand in a made-up trail along the bank, or out in a street, are felled.
const byTrail = (x, z) => PATHS.some(p => p.line.some((q, i, l) => { if (!i) return false; const [ax, az] = l[i - 1], dx = q[0] - ax, dz = q[1] - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(ax + dx * t - x, az + dz * t - z) < 3; }));
const opened = (x, z) => OPEN.some(([k, side, back, front]) => { const [a, b, f] = SPOTS[k], dx = x - a, dz = z - b, u = dx * Math.cos(f) - dz * Math.sin(f), v = dx * Math.sin(f) + dz * Math.cos(f); return Math.abs(u) < side && v > -back && v < front; });
const treeSize = d => r2(cl(0.55 + d * 0.035, 0.6, 1.7));
const sq = k => [SQ[k][0], SQ[k][1]];
const toward = (a, b, by) => { const [x, z] = sq(a), [X, Z] = sq(b), L = Math.hypot(X - x, Z - z); return [r2(x + (X - x) * by / L), r2(z + (Z - z) * by / L)]; };   // a bridge's end out from the road's, so its walls clear the path along the bank
const places = {
  town: [0, 0], townFlat: 0, snug: 0.75, mud: 0.02, lowLifts: true, city, buildings: BUILDINGS,
  coop: { name: LOOK.coop, x: r2(SHOP.coop.door[0] + SHOP.coop.face[0] * 2), z: r2(SHOP.coop.door[1] + SHOP.coop.face[1] * 2), door: SHOP.coop.door, face: SHOP.coop.face, sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: LOOK.shop, framebuilder: 'Lug Nuts & Bolts', framesNear: [574, -420], bar: 'The Grendel & Gear', barNear: [408, 268], innNear: [505, -404], golfNear: [470, 612],
  store: LOOK.store, storeAt: 4, post: 'Harvard Square Post Office', postAt: 5,
  crossings: [{ name: 'Anderson Bridge', style: 'river', a: toward('anda', 'andb', 13), b: toward('andb', 'anda', 8), w: 11, trail: 'Anderson Bridge', k: 'road', sag: -1.5 }, { name: 'Weeks Footbridge', style: 'river', a: toward('wka', 'wkb', 13), b: toward('wkb', 'wka', 5), w: 4.4, trail: 'Weeks Footbridge', k: 'road', sag: -3.2 }],
  sheds: [['Observatory Hut', -604, -742, false, ['tyres', 'brakes'], true, false], ['Boathouse Shed', -676, 226, false, ['bars', 'grips'], false, true], ['Port Kiosk', 548, 620, false, ['hubs', 'drivetrain'], false, true], ['Norton’s Lean-to', 300, -600, true, ['frame', 'saddle']]],
  spawn: { x: -3, z: 14, heading: Math.PI },
  station: { name: 'Harvard Square', x: 384, z: 184, facing: 0, depot: true },
  lifts: LIFTS.map(l => ({ name: l.n, from: l.from, to: l.to, top: l.top })),
  helipad: { name: 'Dean\'s Pad', x: 470, z: 330 },
  gliders: [{ name: 'Observatory Hill Launch', x: -590, z: -700 }, { name: 'Corey Hill Launch', x: -290, z: 712 }],
  canoes: [{ n: 'the boathouse', x: -600, z: 118 }],
  courseNear: [-720, 330, 140], hushed: [[0, 0, 620], [-800, -262, 130], [905, -52, 90]],
  sprints: [['Halley', 24], ['Transit of Venus', 24], ['Norton’s Line', 26], ['Grad School', 24], ['Allston Rat', 22], ['Thesis', 22], ['Tory Row Backs', 22], ['Dana Hill', 22], ['Head of the Charles', 24], ['The Long Way', 30]],
  sights: [
    ['bench', 'The Last Bench', 912, -62, Math.PI / 2, 'The road ends here. The view does not.', { low: 1 }],
    ['cairn', 'Halley’s Cairn', -588, -716, 0, 'One stone for every time the comet has been back. It is not a tall cairn.'],
    ['stones', 'The Thesis Committee', 352, -640, 0, 'Seven stones in a ring. They have some notes.'],
    ['table', 'Footnote Table', 334, -484, 0, 'See also: the other table.', { low: 1 }],
    ['bench', 'Fresh Pond Bench', ...lk('Fresh Pond', 60, 5).map(r1), 0, 'The city drinks this. Please do not swim in it. Everybody swims in it.', { low: 1 }],
    ['anchor', 'Crew Anchor', -650, 172, 0, 'Somebody brought an anchor to a rowing race. They came last, but they did not drift.', { low: 1 }],
    ['carving', 'The Allston Rat', -250, 648, 0, 'Carved with a chainsaw. Not to scale. Not that far off scale.', { low: 1 }],
    ['axe', 'The Lost Axe', 712, -560, 0, 'Checked out in 1911. The fine is considerable.', { low: 1 }],
  ].map(([k, nm, x, z, a, say, more]) => ({ k, n: nm, x, z, a: r2(a), say, ...more })),
  mown: [], hides: [[SHOP.coop.door[0] + 1, SHOP.coop.door[1] + 3, 'by the co-op'], [SHOP.cafe.door[0] + 1, SHOP.cafe.door[1] + 3, 'by the café']],
  study: JSON.parse(readFileSync(new URL('./harvard_study.json', import.meta.url))),   // tools/harvard_ways.mjs
};
const MAPLE = [0xe0662a, 0xe8892c, 0xd0432e, 0xf0b040, 0xe8a030, 0xc93a2a, 0xb8b040], GOLD = [0xf0c040, 0xe8b030, 0xf4d060, 0xe0a030];
const biomes = [
  { n: 'Maple country', x: 0, z: 0, rx: 1500, rz: 1500, edge: 0.1, needles: [0x3a5f3c, 0x44683e], summer: [0x4f7f3a, 0x5d8f42, 0x6f9c4a], autumn: MAPLE, grass: 0x7c9a4c, floor: 0x8a5a34, bush: 0x7d6a3a },
  { n: 'Observatory Birches', flora: 'birches', x: -545, z: -650, rx: 190, rz: 150, edge: 0.3, summer: [0x8fb858, 0xa4c464], autumn: GOLD, tall: 1.1, wide: 0.8, grass: 0x92a452, floor: 0xb08a3c, bush: 0xa08a40 },
  { n: 'Norton’s Woods', flora: 'deepwood', x: 420, z: -600, rx: 330, rz: 190, edge: 0.3, needles: [0x35583a], summer: [0x5f8f40, 0x6f9c48], autumn: [0xc8322a, 0xd9482f, 0xb52a30, 0xe06a34, 0xd89a32, 0xc8322a], floor: 0x8a4a32, grass: 0x6fa548, bush: 0x9a3a2e },
  { n: 'Soldiers Field', flora: 'prairie', x: -680, z: 420, rx: 210, rz: 330, edge: 0.3, summer: [0x6f8f42], autumn: [0xe89a30, 0xd97a2c, 0xc85a2c], wide: 1.3, grass: 0xd8b256, floor: 0xb08a4a, bush: 0xa88a48 },
  { n: 'Corey Downs', x: -230, z: 740, rx: 280, rz: 140, edge: 0.3, summer: [0x6f8f48], autumn: [0xd98a30, 0xc87030], tall: 0.8, wide: 1.25, grass: 0xb4ad5c, floor: 0xa88a4c, bush: 0x8f8a4a },
];
// A rock garden on North Star: small ones, to be rolled over or picked through.
const garden = PATHS.find(p => p.n === 'North Star').line.flatMap((p, i, l) => (i > 60 && i < 100 && i % 2 ? [[p[0] + (hash(i, 3) - 0.5) * 1.7, p[1] + (hash(i, 5) - 0.5) * 1.7, 0.2 + hash(i, 8) * 0.16, 0.12 + hash(i, 9) * 0.12].map(r2)] : []));
const out = {
  ledge: { hex: 0x8a8578, from: 0.8, to: 1.7 }, verge: 0.22, name: NAME, size: SIZE, cell: FINE, base: r2(lo), steeper: 1, height: Buffer.from(dm.buffer).toString('base64'),
  paths: PATHS.map(p => ({ k: p.k, w: p.w, n: p.n, p: f(p.line), ...((p.park || p.k === 'gravel') && { c: 1 }), ...(p.street && { s: 1 }) })),
  water: [...LAKES.map(l => ({ n: l.n, y: r2(l.y - lo), p: f(lakePoly(l)) })), { n: 'the Charles', y: r2(-lo), p: C.river.map(r1) }, { n: 'the Bay', y: r2(-lo), p: f(sea), deep: true }],
  open: open.map(o => ({ ...o, p: f(o.p) })), jumps, berms, biomes, rocks: garden, trees: C.trees.filter(([x, z]) => !byTrail(x, z) && !opened(x, z)).map(([x, z, d], i) => [x, z, treeSize(d), hash(i, 7) < 0.04 ? 0 : 1]), places, credit: 'Harvard Square: City of Cambridge GIS open data, gathered by Open Cambridge. The country round it is made up.',
};
writeFileSync(new URL('../src/harvard.js', import.meta.url), '// Generated by tools/build_harvard.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
console.log('berms', berms.length, 'jumps', jumps.length, 'lowest', r1(lo), 'trees', out.trees.length, 'MB', (JSON.stringify(out).length / 1e6).toFixed(2));
