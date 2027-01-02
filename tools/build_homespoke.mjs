// Builds src/homespoke.js, the map of the story "Second Best Day Ever": a small mountain town, the lake it stands on, the mountains
// behind it, and the road home with the corner in it. Run: node tools/build_homespoke.mjs (about two minutes; `stat` also prints each trail).
//
// The way of build_wheelhouse.mjs: level squares first (SQ), then the lifts, then the trails, held to a grade, then the ground fitted to
// all of them at once. New here: a trail can be laid just as it is drawn (`x`), with its heights given (`yy`): the street, and THE CORNER,
// which has to be too much at 20 mph and easy at 12. Every place the story asks for (PLACES below) is written to places.json, tested against what it must be.
// Everything is in metres, x east and z south. Same output as the other generators (world.js reads it).
import { writeFileSync } from 'fs';
import { register } from 'node:module';
import { bikePark, dice, openHairpins } from './bikepark.mjs';
import * as DESERT from './homespoke_desert.mjs';
import * as QUARRY from './homespoke_rail.mjs';   // the old quarry railway and its quarry
import * as WX from './homespoke_weather.mjs';         // the tide road and the lighthouse's rock
const NAME = 'Homespoke';
const HALF = 900, CELL = 4, N = (2 * HALF) / CELL + 1;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); },
  mix = (a, b, t) => a + (b - a) * t;
const D = 180 / Math.PI;
const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 9157, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };

// ---------- the land with nothing on it ----------
// The shore: [bearing from east towards south, how far out].
const SH = [[0, 800], [15, 810], [30, 790], [45, 760], [60, 740], [80, 780], [95, 800], [110, 770], [122, 690], [132, 625], [142, 660], [155, 740], [170, 790], [185, 805], [192, 782], [200, 795], [215, 780], [235, 800], [255, 820], [270, 815], [290, 820], [310, 810], [330, 790], [345, 790], [360, 800]];
const shoreR = a => { const v = ((a % 360) + 360) % 360; let i = 1; while (SH[i][0] < v) i++; return mix(SH[i - 1][1], SH[i][1], ss((v - SH[i - 1][0]) / (SH[i][0] - SH[i - 1][0]))) + 16 * noise(v / 9 + 3, 7) * Math.min(1, Math.min(v, 360 - v) / 20); };
const cone = (x, z, cx, cz, rx, rz) => Math.max(0, 1 - Math.hypot((x - cx) / rx, (z - cz) / rz));
// The peaks: [x, z, top, reach east-west, reach north-south, how sharp]. They carry the lifts' tops.
const PEAKS = [
  [42, -615, 171, 250, 215, 1.05], [-402, -567, 134, 270, 220, 1.05], [402, -522, 137, 270, 235, 1.05],
];
// Behind them the wall nobody rides: the skyline over the town, a crest of rock with snow on the high bits (`cap`). [x, how high] along it.
const CREST = [[-560, 30], [-505, 120], [-462, 196], [-428, 168], [-384, 262], [-348, 344], [-318, 276], [-284, 306], [-250, 240], [-216, 322], [-184, 274], [-154, 318], [-116, 408], [-86, 330], [-52, 272], [-12, 318], [22, 262], [58, 296], [98, 356], [130, 330], [178, 462], [214, 356], [244, 300], [280, 388], [312, 282], [350, 254], [390, 336], [420, 258], [470, 296], [516, 196], [564, 116], [612, 46]];
const RANGE = -738;                                        // the line it stands along
function wall(x, z) {
  if (x < CREST[0][0] || x > CREST.at(-1)[0] || z > -560) return 0;
  let i = 1; while (CREST[i][0] < x) i++;
  const [a, ha] = CREST[i - 1], [b, hb] = CREST[i], crest = mix(ha, hb, (x - a) / (b - a)), d = z - RANGE + 15 * noise(x / 60, 3) + 8 * noise(x / 21, 8);
  const spur = Math.abs(noise(x / 34 + z / 160, 21)), gully = Math.abs(noise(x / 15 + 4, z / 90 + 2));       // ribs and gullies running down it
  const off = Math.abs(d) * ((d > 0 ? 1.12 + crest * 0.0021 : 2.4) - 0.5 * (1 - spur) + 0.35 * gully);                 // the higher, the steeper: a horn, not a tent
  const y = crest - off;
  return y + 5 * Math.sin(y / 23 * 2 * Math.PI) * ss((y - 120) / 50) * ss(Math.abs(d) / 12);                       // stepped: a cliff, a ledge, a cliff
}
function base(x, z) {
  const r = Math.hypot(x, z), inland = shoreR(Math.atan2(z, x) * D) - r;
  if (inland < 0) return Math.max(-9, inland * 0.11 - 0.25);
  const n1 = noise(x / 95, z / 95), n2 = noise(x / 41 + 9, z / 41 + 5);
  // the middle: easy, rolling
  let h = 14 + 2.4 * n1 + 1.1 * n2 + 6 * ss((x - 120) / 260) * ss((40 - z) / 120);
  // High Common, up east: a broad field with an edge to it, looking west over the town
  h = smax(h, 41 * ss(1.55 - Math.hypot((x - 580) / 225, (z + 115) / 118)) + 1.2 * n1, 10);
  // up from High Common to Big Trees and the east peak's foot
  h = smax(h, 58 * ss(1.5 - Math.hypot((x - 540) / 200, (z + 350) / 165)) + 3 * n2, 14);
  // the west: Sundown Field, and Lantern Wood behind it
  h = smax(h, 30 * ss(1.5 - Math.hypot((x + 610) / 175, (z + 40) / 150)) + 1.5 * n1, 10);
  h = smax(h, 50 * ss(1.5 - Math.hypot((x + 560) / 180, (z + 290) / 170)) + 4 * n2, 14);
  // the bench the town's gondola goes up to, right along the front of the range
  const wide = ss((x + 420) / 230) * ss((400 - x) / 190), front = -205 - 16 * Math.sin(x / 70) - 22 * n1;
  h = smax(h, 15 + 71 * ss((front - z) / 190) * wide, 14);
  // the peaks, ribbed like rock
  let up = 0;
  for (const [cx, cz, top, rx, rz, k] of PEAKS) {
    const rib = 1.03 + 0.15 * noise(x / 27 + cx, z / 27) + 0.06 * noise(x / 11, z / 11), c = Math.min(1, cone(x, z, cx, cz, rx, rz) * rib);
    if (c > 0) up = smax(up, 62 + (top - 62) * c ** k, 9);
  }
  // ledges: the rock comes down in steps, so there are cliffs in it
  if (up > 0) up += 2.6 * Math.sin(up / 13 * 2 * Math.PI) * ss((up - 100) / 40);
  if (up > 0) h = smax(h, up * ss((-300 - z) / 130) , 12);
  { const w = wall(x, z); if (w > 0) h = smax(h, w, 6); }
  // Kite Hill and the South Downs
  h = smax(h, 74 * ss(1.18 - Math.hypot((x + 62) / 150, (z - 575) / (z < 575 ? 128 : 150))), 10);
  h = smax(h, (36 + 6 * Math.sin(x / 62)) * ss(1.45 - Math.hypot((x - 180) / 300, (z - 590) / 105)) + 2 * n2, 14);
  // the small round hills: the first one by town, and one the gondola goes close by
  h = smax(h, 16 + 14 * ss(1.1 - Math.hypot(x + 38, z + 112) / 46), 3);
  // down to the beaches: broad to the south and west, short under the range
  const beach = mix(80, 120, ss((z + 200) / 300)) * mix(1, 1.25, ss((z - 500) / 150));
  return mix(0.35, h, ss((inland - 6) / beach));
}
const LAKES = [
  { n: 'The Long Look', x: 170, z: 230, rx: 190, rz: 108, k: 1, y: 10, bed: 14, deep: 4.2 },
  { n: 'Mill Pond', x: -130, z: 168, rx: 46, rz: 28, k: 2, y: 11.6, bed: 11, deep: 2.6 },
  { n: 'Kettle Tarn', x: 185, z: -447, rx: 60, rz: 33, k: 2.6, y: 96, bed: 10, deep: 3.4 },
  // the swamp on the shelf west of the river (Finn, 2026-12-24: "some chill little like swamps and bogs"): shallow, still, ridden over on boards
  { n: 'Peeper Pond', x: -478, z: 160, rx: 30, rz: 19, k: 0.7, y: 17.3, bed: 7, deep: 0.7, near: 16 }, { n: 'Firefly Swamp', x: -452, z: 212, rx: 21, rz: 27, k: 1.9, y: 17.3, bed: 7, deep: 0.7, near: 16 }, { n: 'Sundew Bog', x: -487, z: 250, rx: 26, rz: 15, k: 3.1, y: 17.3, bed: 7, deep: 0.6, near: 16 },
];
const blobR = (l, a) => 1 + 0.07 * Math.sin(3 * a + l.k) + 0.04 * Math.sin(5 * a + 2 * l.k);
const one = (l, x, z) => { const dx = x - l.x, dz = z - l.z; return Math.hypot(dx / l.rx, dz / l.rz) / blobR(l, Math.atan2(dz / l.rz, dx / l.rx)); };
const which = (x, z) => { let m = 1e9, w = null; for (const l of LAKES) { const d = one(l, x, z); if (d < m) [m, w] = [d, l]; } return [m, w]; };
const lakeD = (x, z) => which(x, z)[0];
const bedAt = (l, d) => l.y - 0.3 - l.deep * ss((1 - d) * Math.min(l.rx, l.rz) / l.bed);   // a bank you can ride straight in off, and deep a few metres out
const lakePoly = l => Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 2 * Math.PI, w = blobR(l, a); return [l.x + Math.cos(a) * l.rx * w, l.z + Math.sin(a) * l.rz * w]; });
const L_ = n => LAKES.find(l => l.n === n);
// Streams: from one lake to the next or the sea; falls = [how far along, share of the drop].
const STREAMS = [
  // Kettle Brook: out of the tarn, over the edge of the bench in four steps you can see from town, under the road home, into the lake
  { n: 'Kettle Falls', from: 'Kettle Tarn', to: 'The Long Look', w: 5, p: [[192, -422], [206, -372], [203, -330], [205, -296], [207, -260], [204, -180], [196, -110], [188, -30], [186, 45], [172, 132]], falls: [[0.024, 0.1], [0.155, 0.23], [0.19, 0.24], [0.225, 0.14], [0.3, 0.1], [0.42, 0.08], [0.6, 0.06], [0.8, 0.05]] },
  { n: 'Ironwood River', y0: 60, to: null, w: 8, p: [[-335, -452], [-356, -390], [-398, -300], [-408, -190], [-398, -60], [-392, 50], [-376, 170], [-436, 310], [-520, 455]], falls: [[0.06, 0.18], [0.13, 0.2], [0.2, 0.16], [0.3, 0.13], [0.42, 0.1], [0.62, 0.06], [0.8, 0.05], [0.92, 0.06]] },
];
const segNear = (x, z, p) => { let b = 1e9, t = 0, acc = 0; for (let i = 1; i < p.length; i++) { const A = p[i - 1], B = p[i], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), u = cl(((x - A[0]) * dx + (z - A[1]) * dz) / (L * L), 0, 1), d = Math.hypot(x - A[0] - dx * u, z - A[1] - dz * u); if (d < b) { b = d; t = acc + u * L; } acc += L; } return [b, t / acc]; };
const rnd = p => { for (let k = 0; k < 3; k++) { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(p.at(-1)); p = o; } return p; };
for (const s of STREAMS) {
  s.line = rnd(s.p); s.y0 ??= L_(s.from).y; s.y1 = s.to ? L_(s.to).y : 0;
  s.at = t => { let y = s.y0; for (const [f, q] of s.falls) if (t > f) y -= (s.y0 - s.y1) * q; return y; };
}
const streamD = (x, z) => { let m = 1e9, w = null, t = 0; for (const s of STREAMS) { const [d, u] = segNear(x, z, s.line); if (d - s.w < m) [m, w, t] = [d - s.w, s, u]; } return [m, w, t]; };

// ---------- squares: every level place, [x, z, half width, half depth, height (null: as the land lies)] ----------
const T = [-148, 38];                                      // the middle of the square
const streetY = x => 14 + 4.7 * ss((x + 88) / 230) ;  // Spoke Street climbs 15 ft from the square to its end: 2%
const streetZ = x => -2 - 36 * ss((x + 130) / 215);
const SQ = {
  town: [-150, 40, 66, 62, 14],
  stn: [-326, 40, 20, 34, 14],
  g0: [-142, -178, 18, 16, 21],
  g1: [-40, -396, 22, 16, 85.5],
  c0: [2, -424, 14, 12, 86],
  w0: [-92, -418, 13, 12, 84.3],
  shelf: [-16, -524, 20, 14, 128],
  top: [42, -619, 24, 16, 171],
  w1: [-402, -567, 15, 13, 134],
  e0: [470, -262, 14, 12, 47],
  e1: [402, -522, 16, 13, 137],
  kt0: [58, 384, 13, 11, 15.5],
  kt1: [-20, 556, 12, 11, 74.2],
  launch: [-62, 560, 12, 14, 74.2],
  sl0: [474, 292, 13, 12, 17],
  sl1: [592, 424, 12, 11, DESERT.TOP],
  ct0: [470, 78, 9, 9, 23],
  ct1: [494, -112, 9, 9, 41],
  jn: [452, 129, 6, 6, 20.4],
  brow: [500, -141, 13, 7, 41],
  shoulder: [428, -116, 20, 13, 41],
  fire: [590, -18, 14, 13, 43],
  land: [362, 168, 20, 22, 12.6],
  ride: [-62, -258, 12, 10, 45],
  pile: [118, 34, 18, 16, 16],
  tent: [452, -216, 9, 9, null],
  light: [-742, -150, 10, 11, 13],
  harb: [-352, 412, 18, 14, 2.3],
  quay: [-375, 446, 7, 10, 0.95],
  mill: [-179.5, 168, 5, 6, 11.95], knoll: [-174, 187, 4, 4, 16.6],                 // the mill's wheel hangs over the pond; the leat comes off a knoll behind it
  sun: [712, 112, 10, 10, 6.5],
  heli: [30, -168, 11, 11, 21],
  farm: [-246, 330, 28, 20, null],
  boat: [122, 112, 8, 9, 11.4],
  bothy: [262, -470, 8, 8, null],
};
// The lots down his street: [x, side (-1 north, 1 south), kind, colour]. His own is the last on the south side, so its kitchen looks out over the common, the lake and the hill.
const LOTS = [
  [-88, -1, 'foursquare', 0xe4d6b4], [-60, -1, 'cape', 0x8fa9b0], [-32, -1, 'duplex', 0xb5533c], [-3, -1, 'saltbox', 0xd9b45a], [25, -1, 'cottage', 0x9aa886], [53, -1, 'foursquare', 0xf0ead8], [82, -1, 'cape', 0xa84a3c], [111, -1, 'saltbox', 0x7f8f9a],
  [-74, 1, 'saltbox', 0xe8e2d0], [-46, 1, 'cottage', 0xc98a4a], [-18, 1, 'cape', 0xe9dfa8], [10, 1, 'foursquare', 0x7d9a8c], [38, 1, 'cottage', 0xd8c8c0],
];
const SIZE_OF = { home: [11, 9, 7], landing: [8, 5.4, 4.9], tripledecker: [8.5, 13, 10.5], tripledecker_l: [8.5, 13, 10.5], cottage: [8, 9, 6.5], saltbox: [9, 8, 7], cape: [9, 8, 6], foursquare: [9, 9, 8.5], duplex: [13, 9, 8], lasthouse: [9, 8, 6.5], library: [16, 11, 9], pharmacy: [10, 9, 8], station: [26, 8, 5.5], townhall: [15, 11, 15], shopbrick: [11, 10, 9], shopwood: [9, 9, 7], tophut: [14, 9, 7], lifthut: [6, 5, 4], lighthouse: [7, 7, 18], sunshack: [6, 5, 4], boathouse: [8, 10, 5], barn: [12, 16, 9], farmhouse: [10, 9, 8], bothy: [5, 5, 3.5], mill: [8.4, 9, 10.6], chandlery: [9.6, 7.6, 8] };
const lotAt = ([x, side, kind]) => [x, streetZ(x) + side * (3.2 + 6.4 + SIZE_OF[kind][1] / 2)];
const HOME = [84, streetZ(84) + 3.2 + 7 + 4.5];
LOTS.forEach((l, i) => { const [x, z] = lotAt(l); SQ['lot' + i] = [x, z, 7, 7, +streetY(x).toFixed(2)]; });
SQ.home = [HOME[0] + 13, HOME[1] + 2, 25, 11.5, +streetY(84).toFixed(2)];
SQ.last = [-44, 86, 7, 7, 14.4];
SQ.laneS = [-242, -18.5, 25, 8, 14.8]; SQ.laneN = [-228, -46.5, 25, 7.5, 15.3];                  // under the triple-deckers
const LIFTS = [
  { n: 'Town Gondola', kind: 'gondola', from: 'g0', to: 'g1' },
  { n: 'Kettle Chair', from: 'c0', to: 'shelf' },
  { n: 'Summit Chair', from: 'shelf', to: 'top' },
  { n: 'West Chair', from: 'w0', to: 'w1' },
  { n: 'East Chair', from: 'e0', to: 'e1' },
  { n: 'Kite Tow', kind: 'tbar', from: 'kt0', to: 'kt1' },
  { n: 'Slab Tow', kind: 'tbar', from: 'sl0', to: 'sl1' },
  { n: 'Corner Tow', kind: 'tbar', from: 'ct0', to: 'ct1' },
];
const STANDS = { 'Town Gondola': { from: [-142, -182], to: [-40, -400] }, 'Kettle Chair': { from: [2, -428], to: [-12, -519] }, 'Summit Chair': { from: [-24, -530], to: [26, -616] } };
const stand = (l, end) => STANDS[l.n]?.[end] ?? [SQ[l[end]][0], SQ[l[end]][1]];
const q = k => [SQ[k][0], SQ[k][1]], e = (k, u, v) => [SQ[k][0] + SQ[k][2] * u, SQ[k][1] + SQ[k][3] * v];
const lk = (n, deg, off) => { const l = L_(n), a = deg / D, w = blobR(l, a), x = Math.cos(a) * l.rx * w, z = Math.sin(a) * l.rz * w, k = Math.hypot(x, z); return [l.x + x * (1 + off / k), l.z + z * (1 + off / k)]; };

// ---------- THE CORNER ----------
// Out of the east along the edge of High Common, level past the shoulder where people can stand; over a lip, down at one in ten and a half, a straight run
// that picks you up, and then a hundred degrees left, tighter than it looks (5 m: this game's bikes get round a 10 m bend at 20 mph). After it the road goes on straight towards the
// place the sun comes up, so whoever rides up it that morning has the light behind them.
const CORNER = (() => {
  const u = [-0.866, 0.5], left = [u[1], -u[0]], R = 5, turn = 106 / D, P = [355, -60], drop = 62, top = 41, grade = 0.105;
  const lip = [P[0] - u[0] * drop, P[1] - u[1] * drop], c = [P[0] + left[0] * R, P[1] + left[1] * R], pts = [], yy = [];
  const bot = top - grade * (drop - 6);
  const put = (x, z, y) => { pts.push([x, z]); yy.push(y); };
  for (let s = -34; s < drop; s += 3) put(lip[0] + u[0] * s, lip[1] + u[1] * s, s < 0 ? top : s < 6 ? top - grade * s * s / 12 : top - grade * (s - 3));
  const n = Math.round(R * turn / 2.2), end = top - grade * (drop - 3);
  for (let i = 0; i <= n; i++) { const f = turn * i / n; put(c[0] + R * (-left[0] * Math.cos(f) + u[0] * Math.sin(f)), c[1] + R * (-left[1] * Math.cos(f) + u[1] * Math.sin(f)), end - 0.05 * R * f); }
  const o = [u[0] * Math.cos(turn) + left[0] * Math.sin(turn), u[1] * Math.cos(turn) + left[1] * Math.sin(turn)], [qx, qz] = pts.at(-1), y0 = yy.at(-1);
  for (let s = 3; s <= 102; s += 3) put(qx + o[0] * s, qz + o[1] * s, y0 - 0.06 * s);
  return { pts, yy, u, left, lip, P, R, c, o, out: [qx + o[0] * 60, qz + o[1] * 60], far: pts.at(-1), end, bot, top };
})();

// Where trails meet on the level squares: each a point they share exactly.
const NODE = { bench: e('g1', -0.3, 0.6), top: e('top', 0.7, 0.8), west: e('w1', 0, 0.5), east: e('e1', 0, 0.6), kite: e('kt1', 0, 0.6), slab: e('sl1', 0, -0.4), town: e('g0', 0.1, 0.4), fern: e('e0', 0.4, 0.6) };

// ---------- the trails ----------
// n name, k kind, w half width, g steepest grade, c how far it may stray from the straight line between its points, v the places it goes through (a name: the next
// point is moved onto that trail); x: drawn as it is, through its points; sway, easy bends in the straights; roll, rolling dips; park, a groomed way down.
const SPEC = [
  { n: 'Lake Road', k: 'road', w: 3, g: 0.055, x: 1, v: [[-300, 66], [-240, 70], [-150, 74], [-80, 73], [-10, 72], [60, 80], [130, 88], [186, 92], [250, 100], [330, 113], [400, 120], [448, 128], [492, 168], [545, 186], [606, 172], [655, 130], [690, 78]] },
  { n: 'Spoke Street', k: 'road', w: 3.2, g: 0.035, x: 1, v: [[-118, -2], ...Array.from({ length: 13 }, (_, i) => [-100 + i * 20, streetZ(-100 + i * 20)])], yAt: ([x]) => streetY(x) },
  { n: 'Square Lane', k: 'road', w: 2.6, g: 0.03, x: 1, v: ['Lake Road', [-117, 74], [-117.5, 40], [-118, -2]] },
  { n: 'Gondola Road', k: 'road', w: 2.6, g: 0.06, x: 1, v: ['Lake Road', [-180, 73], [-180, 40], [-179, 6], [-160, -14], [-150, -60], [-150, -120], NODE.town] },
  { n: 'North Side', k: 'road', w: 2.6, g: 0.03, x: 1, v: ['Gondola Road', [-178, 4], [-150, -3], [-118, -2]] },
  { n: 'Quiet Road', k: 'road', w: 2.6, g: 0.06, x: 1, v: ['Gondola Road', NODE.town, [-80, -168], [-10, -150], [50, -146], [110, -118], [146, -76], 'Spoke Street', [140, streetZ(140)]] },
  { n: 'Hospital Lane', k: 'road', w: 2.4, g: 0.05, x: 1, v: ['Gondola Road', [-158, -16], [-215, -34], [-268, -26], [-294, 10], 'Lake Road', [-300, 66]] },
  { n: 'Station Yard', k: 'road', w: 3, g: 0.03, x: 1, v: ['Lake Road', [-300, 66], [-306, 52], [-314, 46], [-321, 46]] },
  { n: 'West Road', k: 'road', w: 2.8, g: 0.06, x: 1, v: ['Hospital Lane', [-284, -8], [-330, -34], [-398, -42], [-466, -48], [-540, -28], [-620, -52], [-690, -110], [-738, -140]] },
  { n: 'Harbour Road', k: 'road', w: 2.8, g: 0.07, x: 1, v: ['Lake Road', [-300, 66], [-306, 130], [-296, 200], [-306, 280], [-330, 350], [-348, 396], [-358, 422], [-365, 436]] },
  { n: 'First Light Road', k: 'gravel', w: 1.6, g: 0.075, x: 1, v: ['Lake Road', [690, 78], [706, 28], [694, -30], [672, -82], [634, -122], [580, -141], [520, -146], [474, -132]], corner: 1, to: ['Lake Road', [452, 129]] },
  { n: 'Home Lane', k: 'gravel', w: 1.9, g: 0.06, x: 1, v: ['First Light Road', [416, 30], [398, 46], [360, 44], [310, 24], [262, 14], [224, -14], [188, -28], [160, -36], 'Spoke Street', [140, streetZ(140)]] },
  { n: 'Tow Lane', k: 'gravel', w: 1.8, g: 0.05, x: 1, v: ['First Light Road', [434, 80], [452, 82], [466, 86]] },
  { n: 'Tow Lane', k: 'gravel', w: 1.8, g: 0.05, x: 1, v: [[494, -118], 'First Light Road', [498, -142]] },
  { n: 'South Shore', k: 'gravel', w: 2, g: 0.06, x: 1, v: [[-350, 402], [-290, 398], [-228, 396], [-150, 400], [-80, 388], [0, 376], [62, 368], [140, 360], [215, 368], [300, 352], [370, 336], [430, 316], [470, 298], [494, 262], [498, 215], 'Lake Road', [496, 171]] },
  { n: 'Kite Hill Road', k: 'gravel', w: 1.8, g: 0.082, x: 1, v: ['South Shore', [-228, 396], [-242, 430], [-284, 452], [-225, 464], [-170, 452], [-148, 470], [-180, 488], [-240, 492], [-275, 510], [-255, 532], [-200, 522], [-160, 520], [-143, 538], [-170, 556], [-225, 560], [-242, 582], [-210, 600], [-160, 590], [-120, 588], [-84, 584], [-48, 577], NODE.kite] },
  { n: 'The Long Way Up', k: 'gravel', w: 1.9, g: 0.078, c: 45, v: ['Quiet Road', [40, -147], [120, -196], [140, -250], [20, -232], [-62, -262], [-78, -302], [40, -296], [166, -326], [150, -374], [50, -364], NODE.bench] },
  { n: 'Summit Road', k: 'gravel', w: 1.8, g: 0.088, x: 1, v: [NODE.bench, [-62, -404], [-66, -436], [-110, -450], [-190, -446], [-244, -462], [-246, -486], [-190, -494], [-120, -478], [-62, -470], [-36, -486], [-50, -508], [-34, -522], [-60, -534], [-100, -536], [-165, -545], [-187, -561], [-162, -578], [-90, -566], [-25, -560], [-4, -576], [-28, -592], [-70, -590], [-98, -595], [-110, -608], [-96, -623], [-60, -619], [-34, -608], e('top', -0.9, 0.7), NODE.top] },
  { n: 'Sundown Road', k: 'gravel', w: 1.9, g: 0.094, x: 1, v: ['West Road', [-545, -28], [-588, -70], [-608, -120], [-594, -180], [-598, -240], [-564, -290], [-530, -322], [-480, -348], [-430, -345], [-384, -325], [-330, -303], [-270, -293], [-226, -299], [-212, -317], [-240, -334], [-290, -338], [-314, -356], [-292, -374], [-240, -366], [-206, -378], [-204, -402], [-150, -404], [-120, -398], e('w0', 0, 0.9), NODE.bench] },
  { n: 'Big Trees Road', k: 'gravel', w: 1.9, g: 0.07, c: 50, v: ['First Light Road', [660, -98], [652, -200], [585, -290], [500, -285], NODE.fern, [440, -170], 'First Light Road', [474, -132]] },
  { n: 'Coast Road', k: 'gravel', w: 1.9, g: 0.06, c: 40, sway: 1, v: ['South Shore', [474, 294], [590, 288], [672, 220], [706, 150], 'Lake Road', [690, 78]] },
  // ways down
  { n: 'Best Day', k: 'dirt', w: 2, g: 0.13, x: 1, park: 'flow', v: [NODE.top, [104, -606], [152, -600], [198, -586], [206, -562], [175, -548], [110, -558], [58, -564], [32, -548], [52, -532], [110, -530], [170, -524], [198, -508], [170, -493], [110, -500], [60, -506], [36, -488], [56, -470], [98, -468], [112, -446], [96, -424], [66, -424], [52, -404], [34, -388], [14, -396], [4, -414], [-12, -420], e('c0', 0, 0.9), NODE.bench] },
  { n: 'Fresh Bread', k: 'dirt', w: 2, g: 0.138, x: 1, park: 'jump', v: [NODE.bench, [-96, -374], [-110, -352], [-158, -340], [-184, -324], [-162, -308], [-116, -305], [-100, -288], [-122, -273], [-166, -268], [-186, -250], [-164, -236], [-118, -236], [-104, -219], [-122, -204], NODE.town] },
  { n: 'Old Friend', k: 'dirt', w: 1.7, g: 0.135, x: 1, park: 'flow', v: [NODE.west, [-436, -560], [-474, -552], [-492, -532], [-466, -518], [-420, -516], [-388, -500], [-404, -480], [-450, -482], [-500, -478], [-530, -460], [-510, -442], [-460, -446], [-420, -432], [-436, -412], [-480, -410], [-526, -406], [-554, -386], [-544, -352], 'Sundown Road', [-530, -322]] },
  { n: 'Second Helping', k: 'dirt', w: 1.8, g: 0.125, x: 1, park: 'jump', v: [NODE.west, [-360, -580], [-310, -590], [-262, -580], [-250, -561], [-280, -546], [-340, -548], [-362, -530], [-340, -514], [-290, -518], [-272, -500], [-290, -482], [-304, -462], [-284, -440], [-268, -418], [-262, -392], 'Sundown Road', [-248, -367]] },
  { n: 'Fernway', k: 'dirt', w: 1.7, g: 0.13, x: 1, park: 'flow', v: [NODE.east, [440, -508], [482, -500], [502, -479], [476, -461], [430, -463], [400, -445], [420, -424], [470, -428], [530, -420], [556, -400], [534, -380], [486, -384], [462, -364], [484, -344], [540, -344], [590, -330], [597, -308], [560, -298], 'Big Trees Road', [508, -288]] },
  { n: 'Kettle Traverse', k: 'dirt', w: 1.6, g: 0.13, x: 1, v: [NODE.east, [366, -526], [320, -536], [280, -520], [276, -498], [316, -484], [330, -464], [350, -440], [320, -424], [270, -420], [232, -398], [196, -392], [150, -396], 'Best Day', [104, -428]] },
  { n: 'Brookside', k: 'dirt', w: 1.6, g: 0.10, c: 45, sway: 1, v: ['The Long Way Up', [142, -250], [168, -214], [232, -170], [240, -96], [218, -48], 'Home Lane', [222, -14]] },
  { n: 'Birch Way', k: 'dirt', w: 1.6, g: 0.08, c: 30, sway: 1, roll: 1, v: ['Big Trees Road', [444, -180], [392, -200], [332, -192], [286, -142], [270, -80], [278, -28], 'Home Lane', [290, 20]] },
  { n: 'Back Gate', k: 'dirt', w: 1.5, g: 0.07, x: 1, v: ['Home Lane', [176, -32], [156, -6], [146, 26], [118, 58], [92, 66], 'Lake Road', [66, 81]] },
  { n: 'Long Look Loop', k: 'dirt', w: 1.7, g: 0.06, x: 1, v: ['Lake Road', [372, 117], [394, 142], [402, 176], [398, 220], lk('The Long Look', 30, 8), lk('The Long Look', 48, 9), lk('The Long Look', 64, 12), 'South Shore', [222, 367]] },
  { n: 'Golden Hour', k: 'dirt', w: 1.7, g: 0.07, c: 40, sway: 1, roll: 1, v: ['West Road', [-474, -48], [-500, 40], [-585, 66], [-690, 26], 'West Road', [-650, -70]] },
  { n: 'Coast Path', k: 'dirt', w: 1.6, g: 0.07, c: 45, sway: 1, roll: 1, v: ['Golden Hour', [-600, 66], [-594, 180], [-560, 292], [-506, 330], [-432, 362], e('harb', -0.9, 0)] },
  { n: 'Kite Line', k: 'dirt', w: 1.9, g: 0.135, x: 1, park: 'jump', v: [NODE.kite, [18, 552], [58, 546], [76, 529], [56, 514], [20, 510], [4, 493], [26, 478], [70, 481], [112, 471], [119, 451], [90, 440], [52, 442], [34, 426], [52, 410], [88, 402], 'South Shore', [96, 364]] },
  { n: 'Dandelion', k: 'dirt', w: 1.8, g: 0.135, x: 1, park: 'flow', v: ['Kite Hill Road', [-118, 588], [-116, 560], [-92, 536], [-52, 524], [-38, 506], [-66, 494], [-112, 494], [-134, 478], [-114, 460], [-66, 462], [-34, 450], [-46, 430], [-100, 426], 'South Shore', [-116, 392]] },
  { n: 'South Downs', k: 'dirt', w: 1.7, g: 0.095, c: 55, sway: 1, roll: 1, v: [NODE.kite, [-8, 598], [60, 622], [130, 594], [205, 570], [330, 592], [438, 524], [440, 410], 'South Shore', [470, 298]] },
  { n: 'Edge of Everything', k: 'dirt', w: 1.6, g: 0.09, x: 1, roll: 1, v: ['Kite Hill Road', [-212, 600], [-216, 632], [-172, 668], [-110, 704], [-40, 716], [40, 712], [106, 694], [160, 652], [186, 612], 'South Downs', [208, 570]] },
  { n: 'Orchard Loop', k: 'dirt', w: 1.6, g: 0.07, c: 35, sway: 1, v: ['Lake Road', [-162, 74], [-184, 128], [-196, 160], [-198, 200], [-240, 250], [-222, 312], [-160, 318], [-96, 262], [-74, 190], [-66, 120], 'Lake Road', [-66, 73]] },
  { n: 'Lantern Wood', k: 'dirt', w: 1.6, g: 0.09, c: 45, sway: 1, roll: 1, v: ['Sundown Road', [-540, -312], [-642, -286], [-660, -196], [-652, -120], 'West Road', [-664, -86]] },
  { n: 'Crosscut', k: 'dirt', w: 1.6, g: 0.09, c: 55, sway: 1, v: ['West Road', [-460, -48], [-452, -160], [-352, -214], [-262, -168], 'Gondola Road', NODE.town] },
  { n: 'Cedar Shore', k: 'dirt', w: 1.6, g: 0.10, x: 1, v: ['Big Trees Road', [652, -200], [686, -232], [704, -280], [680, -330], [640, -352], 'Fernway', [594, -322]] },
  { n: 'Lighthouse Path', k: 'dirt', w: 1.6, g: 0.10, c: 55, sway: 1, v: ['West Road', [-731, -138], [-712, -280], [-620, -390], 'Sundown Road', [-530, -322]] },
  ...WX.TRAILS,
  { n: 'Early Bird', k: 'dirt', w: 1.6, g: 0.075, c: 40, sway: 1, roll: 1, v: ['First Light Road', [702, 10], [620, 40], [548, 34], [520, 92], [560, 140], 'Lake Road', [580, 180]] },
  { n: 'Millrace', k: 'dirt', w: 1.6, g: 0.07, c: 30, sway: 1, v: ['Harbour Road', [-298, 180], [-350, 232], [-352, 300], 'Harbour Road', [-318, 320]] },
  ...DESERT.SPEC,
  { n: 'Peepers', k: 'dirt', w: 1.6, g: 0.10, x: 1, v: ['West Road', [-452, -47], [-452, 4], [-448, 60], [-467, 104], [-478, 130], [-478, 145], [-478, 175], [-478, 190], [-487, 212], [-487, 226], [-487, 240], [-487, 260], [-487, 274], [-498, 306], [-490, 334], [-468, 352], [-438, 364], 'Harbour Road', [-404, 394]] },
  QUARRY.TRAIL,
];
const TURNR = { road: 11, gravel: 10, dirt: 7.5, rock: 9 };

// ---------- ground, with the squares cut in ----------
const H = new Float32Array(N * N), X = i => i * CELL - HALF;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i), z = X(j), [d, l] = which(x, z), [sd, s, t] = streamD(x, z);
  let h = base(x, z);
  h = DESERT.land(x, z, h);
  if (h > 0) h = d < 1 ? bedAt(l, d) : mix(l.y + 0.5, h, ss((d - 1) * Math.min(l.rx, l.rz) / (l.near ?? 48)));
  if (h > 0 && d > 1 && sd < 26) { const y = Math.max(0.2, mix(s.at(t), [-3, -2, -1, 0, 1, 2, 3].reduce((a, k) => a + s.at(cl(t + k * 0.012, 0, 1)), 0) / 7, ss((sd - 2) / 9))); h = mix(Math.max(y + 0.7, Math.min(h, y + 1.4)), h, ss(sd / 26)); }
  H[j * N + i] = h;
}
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = QUARRY.shape(X(i), X(j), H[j * N + i]);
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
// GORGES: bridges longer and higher over the water, the game's own over gaps (places.crossings, src/crossings.js): [trail, stream, half the span, height, style, name, broken]
const GORGES = [
  ['Crosscut', 'Ironwood River', 13, 5, 'rope', 'Crosscut Rope Bridge'],
  ['Brookside', 'Kettle Falls', 11, 4.2, 'trestle', 'Brookside Trestle', true],
];
// The swamp's two boardwalks are laid by hand: straight, a foot or two over still water, with the pond left alone under them.
const DECKS = [[-478, 160, 23], [-487, 250, 19]].map(([x, z, half]) => ({ n: 'Peepers', st: { w: 0 }, c: [x, z], u: [0, 1], half, y: 18.8, style: 'boardwalk', w: 2.6, gorge: null, pond: true }));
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
        style: g?.[4] ?? (s.k === 'dirt' || s.k === 'rock' ? 'boardwalk' : undefined),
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
const PATHS = [], missing = [];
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
const snapped = v => {
  let to = null;
  return v.reduce((o, p) => {
    if (typeof p === 'string') { to = p; return o; }
    if (to) { let b = 1e9, c = p; for (const P of PATHS) if (P.n === to) for (const u of P.line) { const d = Math.hypot(u[0] - p[0], u[1] - p[1]); if (d < b) [b, c] = [d, u]; } p = [...c]; to = null; }
    o.push(p);
    return o;
  }, []);
};
for (const s of SPEC) {
  const v = snapped(s.v);
  if (s.corner) {                                          // the road in, the corner just as it is drawn, the road on
    const head = smooth(curveThrough([...v, CORNER.pts[0]]), 3, 14).slice(0, -1), far = CORNER.far, [end] = snapped(s.to);
    const tail = curveThrough([[far[0] - CORNER.o[0] * 3, far[1] - CORNER.o[1] * 3], far, [far[0] + CORNER.o[0] * 16, far[1] + CORNER.o[1] * 20], end]).filter(p => Math.hypot(p[0] - far[0], p[1] - far[1]) > 2).slice(1);
    const line = [...head, ...CORNER.pts, ...tail], yy = [...head.map(() => undefined), ...CORNER.yy, ...tail.map(() => undefined)];
    PATHS.push({ ...s, line, yy }); mark(line);
    continue;
  }
  let line = [], hd = null;
  const drawn = s.draw?.(v);
  if (drawn) line = drawn.line;
  else if (s.x) line = smooth(curveThrough(v), 3, TURNR[s.k]);
  else {
    for (let i = 1; i < v.length; i++) {
      const r = route(v[i - 1], v[i], s, hd);
      if (!r) { missing.push(s.n + ' ' + i); continue; }
      hd = r.hd;
      const l = r.line;
      l[0] = v[i - 1]; l[l.length - 1] = v[i];
      line.push(...(line.length ? l.slice(1) : l));
    }
    if (line.length < 3) continue;
    line = smooth(s.park ? openHairpins(resample(line, 3), 7) : line, 3, TURNR[s.k]);
    if (s.sway) line = smooth(sway(line, ...(s.roll ? [7, 62] : [])), 3, TURNR[s.k]);
  }
  line = cross(line, s);
  PATHS.push({ ...s, line, ...(s.yAt && { yy: line.map(s.yAt) }), ...(drawn && { yy: drawn.yy }) });
  mark(line);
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
  break;
}
// ---------- each trail's own profile, held to its grade; then the ground is fitted to all of them at once ----------
// The grass outside the corner: level with the road where it bends, then easily down, so whoever comes off lands softly.
const OUTSIDE = (() => {
  const m = new Map(), { P, u, left, end } = CORNER;
  for (let a = -6; a <= 30; a += 2) for (let b = -18; b <= 10; b += 2) {
    const x = P[0] + u[0] * a + left[0] * b, z = P[1] + u[1] * a + left[1] * b;
    if (a < 6 && b > -5) continue;
    m.set(Math.round((z + HALF) / CELL) * N + Math.round((x + HALF) / CELL), end + 0.1 - 0.05 * Math.max(0, a - 8));
  }
  for (const { x, z, y } of QUARRY.held(CELL)) m.set(Math.round((z + HALF) / CELL) * N + Math.round((x + HALF) / CELL), y);
  return m;
})();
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
      const v = deckAt(...q, 4)?.y ?? p.yy?.[i] ?? inSq(...q);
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
          if (d > R || deckAt(x, z, -2.5, 14)?.pond || DECKS.some(q => Math.hypot(x - q.c[0], z - q.c[1]) < 30 && streamD(x, z)[0] < q.half - q.st.w - 3)) continue;
          const k = b * N + a, o = own.get(k);
          if (!o || d < o[0]) own.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]);
        }
    }
    for (const [k, [d, v]] of own) { const w = (p.yy ? 6 : 1) / (0.3 + d * d), o = sum.get(k) || [0, 0]; o[0] += v * w; o[1] += w; sum.set(k, o); }
  }
  for (const [k, o] of sum) if (!cons.has(k) && lakeD(X(k % N), X((k / N) | 0)) > 1) cons.set(k, o[0] / o[1]);
  for (const [k, v] of OUTSIDE) if (!cons.has(k)) cons.set(k, v);
  fit(cons);
}
carve();
// the harbour is dug out: deep to the quay's foot, a boat's way out to the open sea
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = X(i), z = X(j), d = Math.hypot(Math.max(0, x + 388), Math.max(0, Math.abs(z - 446) - 13)); if (x < -380 && x > -470 && d < 9) H[j * N + i] = Math.min(H[j * N + i], mix(-2.6, H[j * N + i], ss(d / 9))); }
// the lakes keep their beds, whatever was fitted beside or over them
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [d, l] = which(X(i), X(j)); if (d < 1) H[j * N + i] = Math.min(H[j * N + i], bedAt(l, d)); }
// the boardwalks' ends: the bank built up to the deck, and eased back into the land along the trail
for (const g of DECKS) if (g.pond) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i) - g.c[0], z = X(j) - g.c[1], out = Math.abs(x * g.u[0] + z * g.u[1]) - g.half, off = Math.abs(x * g.u[1] - z * g.u[0]);
  if (out < -1.5 || out > 20 || off > 8) continue;
  const k = ss((out - 3) / 17), w = ss((off - 2.6) / 5.4); H[j * N + i] = mix(mix(g.y, H[j * N + i], k), H[j * N + i], w);
}
WX.shape(H, N, CELL, HALF);
if (tight.length) console.log('TOO STEEP FOR THEIR GRADE\n ' + tight.join('\n '));
if (missing.length) console.log('NO WAY FOUND', missing);
if (process.argv[2] === 'stat') {
  const root = PATHS.map((_, i) => i), find = i => root[i] === i ? i : (root[i] = find(root[i]));
  PATHS.forEach((p, i) => PATHS.forEach((q, j) => i < j && p.line.some(a => q.line.some(b => Math.abs(a[0] - b[0]) < 1.9 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.9)) && (root[find(i)] = find(j))));
  const g = {};
  PATHS.forEach((p, i) => (g[find(i)] ??= []).push(p.n));
  console.log('joined up in', Object.values(g).length, 'pieces', Object.values(g).map(v => v.join('+')).join(' | '));
  let tot = 0;
  for (const p of PATHS) {
    const y = p.line.map(q => at(H, ...q)), s = p.s, L = s.at(-1), rad = p.line.map((_, i) => radius(p.line, i, 2)).slice(3, -3);
    tot += L;
    let gm = 0, wh, n9 = 0, n12 = 0, up = 0, dn = 0;
    for (let i = 4; i < y.length; i++) {
      if (streamD(...p.line[i])[0] < 9 || streamD(...p.line[i - 4])[0] < 9) continue;
      const g = Math.abs(y[i] - y[i - 4]) / (s[i] - s[i - 4]);
      if (g > gm) { gm = g; wh = p.line[i].map(Math.round) + ' @' + Math.round(s[i]); }
      if (g > 0.09) n9++;
      if (g > 0.13) n12++;
    }
    for (let i = 1; i < y.length; i++) { const d = y[i] - y[i - 1]; d > 0 ? up += d : dn -= d; }
    console.log(p.n.padEnd(20), p.k.padEnd(7), Math.round(L) + 'm', 'up', Math.round(up), 'dn', Math.round(dn), 'max', (gm * 100).toFixed(0) + '%', '>9%', Math.round(100 * n9 / y.length) + '%', '>13%', Math.round(100 * n12 / y.length) + '%', 'minR', Math.min(...rad).toFixed(1), wh);
  }
  console.log('km', (tot / 1000).toFixed(1));
  for (const s of STREAMS) console.log(s.n, s.falls.map(f => ((s.y0 - s.y1) * f[1]).toFixed(1)).join(' '));
  for (const l of LIFTS) { const a = stand(l, 'from'), b = stand(l, 'to'); console.log(l.n, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])), 'rise', (at(H, ...b) - at(H, ...a)).toFixed(0)); }
}

const SIGHTS_AT = [[20, -596], [196, -402], [222, -300], [410, -508], [-412, -582], [-258, -476], [-106, -483], [-188, -572], [-36, -552], [-122, -606], [-304, -363], [-198, -396], [46, -304]];   // (what stands up there, given further down)
// ---------- what the game reads ----------
const SIZE = 1800, FINE = 2, n = SIZE / FINE + 1, h = new Float32Array(n * n);
for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {       // sampled with a small blur, which hides the 4 m facets
  const x = i * 2 - 900, z = j * 2 - 900;
  h[j * n + i] = (at(H, x, z) * 2 + at(H, x - 1.5, z) + at(H, x + 1.5, z) + at(H, x, z - 1.5) + at(H, x, z + 1.5)) / 6;
}
WX.shape(h, n, FINE, HALF);
// ---------- rock ----------
// Where the land is steep and high and nothing is ridden, it is cut into plain facets, a net of corners about 11 m apart pushed about by dice, so
// the range is made of faces and edges and not of dough. The ground itself is cut (you stand on what you see), and src/crags.js draws each face in one colour.
const CR = { x0: -640, z0: -860, c: 11, nx: 116, nz: 50 }, crags = { ...CR, v: [], on: '' };
{
  const jit = (i, j, k) => hash(i * 7 + k * 131 + 900, j * 5 + k * 57 + 400) - 0.5, at0 = (i, j) => [CR.x0 + (i + 0.62 * jit(i, j, 1)) * CR.c, CR.z0 + (j + 0.62 * jit(i, j, 2)) * CR.c];
  const V = [], on = new Uint8Array(CR.nx * CR.nz), keep = [];
  for (const p of PATHS) for (const q of p.line) if (q[1] < -290) keep.push([q[0], q[1], (p.w ?? 1.6) + 8]);
  for (const l of LIFTS) for (const k of ['from', 'to']) keep.push([...stand(l, k), 24]);
  for (const [x, z] of [...SIGHTS_AT, ...QUARRY.KEEP, [262, -470], ...Object.values(SQ).map(q => [q[0], q[1]])]) keep.push([x, z, 16]);
  const free = (x, z) => !keep.some(k => Math.abs(k[0] - x) < k[2] + 8 && Math.hypot(k[0] - x, k[1] - z) < k[2] + 4) && lakeD(x, z) > 1.25 && streamD(x, z)[0] > 7;
  for (let j = 0; j <= CR.nz; j++) for (let i = 0; i <= CR.nx; i++) { const [x, z] = at0(i, j); V.push([x, z, at(H, x, z)]); }
  const id = (i, j) => j * (CR.nx + 1) + i;
  for (let j = 0; j < CR.nz; j++) for (let i = 0; i < CR.nx; i++) {
    const q = [V[id(i, j)], V[id(i + 1, j)], V[id(i, j + 1)], V[id(i + 1, j + 1)]], ys = q.map(v => v[2]), top = Math.max(...ys), slope = (top - Math.min(...ys)) / CR.c;
    if (Math.min(...ys) > 3 && (slope > 0.95 && top > 84 || slope > 0.55 && top > 118 && q[0][1] < -640) && free((q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2)) on[j * CR.nx + i] = 1;
  }
  for (let j = 0; j < CR.nz; j++) for (let i = 0; i < CR.nx; i++) {   // no crumbs: a face by itself is given back
    let k = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) k += (i + a >= 0 && i + a < CR.nx && on[(j + b) * CR.nx + i + a]) || 0;
    if (on[j * CR.nx + i] && k < 4) on[j * CR.nx + i] = 0;
  }
  const isOn = (i, j) => i >= 0 && j >= 0 && i < CR.nx && j < CR.nz && on[j * CR.nx + i];
  for (let j = 0; j <= CR.nz; j++) for (let i = 0; i <= CR.nx; i++) if (isOn(i, j) && isOn(i - 1, j) && isOn(i, j - 1) && isOn(i - 1, j - 1)) V[id(i, j)][2] += (jit(i, j, 3) + 0.25) * (V[id(i, j)][2] > 170 ? 15 : 7);
  const tri = (A, B, C3) => {
    const den = (B[1] - C3[1]) * (A[0] - C3[0]) + (C3[0] - B[0]) * (A[1] - C3[1]);
    for (let b = Math.ceil((Math.min(A[1], B[1], C3[1]) + 900) / 2); b <= (Math.max(A[1], B[1], C3[1]) + 900) / 2; b++) for (let a = Math.ceil((Math.min(A[0], B[0], C3[0]) + 900) / 2); a <= (Math.max(A[0], B[0], C3[0]) + 900) / 2; a++) {
      const x = a * 2 - 900, z = b * 2 - 900, u = ((B[1] - C3[1]) * (x - C3[0]) + (C3[0] - B[0]) * (z - C3[1])) / den, v = ((C3[1] - A[1]) * (x - C3[0]) + (A[0] - C3[0]) * (z - C3[1])) / den;
      if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6 && b >= 0 && b < n && a >= 0 && a < n) h[b * n + a] = u * A[2] + v * B[2] + (1 - u - v) * C3[2];
    }
  };
  for (let j = 0; j < CR.nz; j++) for (let i = 0; i < CR.nx; i++) if (isOn(i, j)) {
    const [a, b, c, d] = [V[id(i, j)], V[id(i + 1, j)], V[id(i, j + 1)], V[id(i + 1, j + 1)]];
    if ((i + j) % 2) { tri(a, c, b); tri(b, c, d); } else { tri(a, c, d); tri(a, d, b); }
  }
  crags.v = V.flatMap(([x, z, y]) => [Math.round(x * 10), Math.round(z * 10), Math.round(y * 10)]);
  crags.on = [...on].join('');
  console.log('faces of rock', 2 * on.reduce((a, b) => a + b, 0));
}
let lo = 1e9;
for (const v of h) lo = Math.min(lo, v);
lo = Math.max(lo, -14);
const dm = new Int16Array(n * n);
h.forEach((v, k) => (dm[k] = Math.round((Math.max(v, lo) - lo) * 10)));
const f = p => p.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]), r1 = v => +v.toFixed(1), r2 = v => +v.toFixed(2);
const ring = [];
for (let d = -180; d <= 180; d += 1.2) {
  const a = d / D;
  let R = Math.min(1000, 890 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))));
  for (; R > 60; R -= 1.5) { const x = Math.cos(a) * R, z = Math.sin(a) * R; if (Math.abs(x) < 899 && Math.abs(z) < 899 && at(H, x, z) > 0 && !WX.onRock(x, z)) break; }
  ring.push([Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5)]);
}
const w0 = ring[0], sea = WX.cut([[-902, -902], [-902, w0[1]], ...ring, [-902, w0[1] + 0.01], [-902, 902], [902, 902], [902, -902]]);
const blob = (x, z, a, b = a, k = 0) => Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * 6.283, q = 1 + 0.13 * Math.sin(3 * t + k) + 0.08 * Math.sin(5 * t + 2 * k); return [x + Math.cos(t) * a * q, z + Math.sin(t) * b * q]; });
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// ---------- the places the story asks for (places.md), each { x, z, face, ... } ----------
const face = (dx, dz) => r2(Math.atan2(dx, dz)), N_ = r2(Math.PI), S_ = 0, E_ = r2(Math.PI / 2), W_ = r2(-Math.PI / 2);
const onStreet = (x, side = 1, off = 0) => ({ x: r1(x), z: r1(streetZ(x) + side * off) });
const lotOf = x => LOTS.find(l => l[0] === x), stepOf = x => { const [a, z] = lotAt(lotOf(x)), s = lotOf(x)[1]; return { x: r1(a), z: r1(z - s * (SIZE_OF[lotOf(x)[2]][1] / 2 + 1.4)), face: s > 0 ? N_ : S_ }; };
const C = CORNER, back = m => [C.P[0] - C.u[0] * m, C.P[1] - C.u[1] * m], down = face(...C.u);
const flr = PATHS.find(p => p.n === 'First Light Road'), before = m => {          // a spot on First Light Road, m metres of road before the bend
  let k = flr.line.reduce((b, q, i) => Math.hypot(q[0] - C.P[0], q[1] - C.P[1]) < Math.hypot(flr.line[b][0] - C.P[0], flr.line[b][1] - C.P[1]) ? i : b, 0);
  const s0 = flr.s[k]; while (k > 1 && s0 - flr.s[k] < m) k--;
  const [a, b] = [flr.line[k], flr.line[k + 1]];
  return { x: r1(a[0]), z: r1(a[1]), face: face(b[0] - a[0], b[1] - a[1]) };
};
const STORY = {
  home: { x: r1(HOME[0]), z: r1(HOME[1]), face: N_ }, gate: { ...onStreet(84, 1, 4.6), face: N_ }, street: { ...onStreet(-20), face: W_ }, busstop: { ...onStreet(-18, -1, 4.6), face: S_ },
  sweeper: stepOf(-46), kidhouse: stepOf(25), driverhouse: stepOf(-60), pole: { ...onStreet(66, -1, 4.6), face: S_ }, backstep: { x: r1(HOME[0] + 3.9), z: r1(HOME[1] + 6.6), face: W_ },
  pharmacy: { x: -212, z: 79.6, face: N_ }, library: { x: -96, z: 78.4, face: N_ }, lasthouse: { x: -44, z: 80.4, face: N_ },
  disc: { x: 52, z: 103, face: E_, basket: { x: 92, z: 107 }, hedge: { x: 72, z: 97, face: S_ } }, kendama: { x: 246, z: 110, face: S_ },
  bird: { x: 399, z: 184, face: W_, tree: { x: 388, z: 187 } },
  pond: null, cans: { x: -2, z: 404, face: N_ }, launch: { x: SQ.launch[0], z: SQ.launch[1] - 6, face: 0, land: { x: SQ.land[0], z: SQ.land[1] } }, sandwich: { x: 347, z: 160, face: W_ },
  fire: { x: SQ.fire[0], z: SQ.fire[1], face: W_ }, morning: before(330), letout: before(84), corner: { x: r1(C.P[0]), z: r1(C.P[1]), face: down, out: { x: r1(C.out[0]), z: r1(C.out[1]) }, top: { x: r1(C.lip[0]), z: r1(C.lip[1]) } },
  onlyhill: { x: -38, z: -112, face: S_ }, pile: { x: SQ.pile[0], z: SQ.pile[1], face: N_ }, square: { x: T[0], z: T[1], face: N_ }, lamp: { x: -133, z: 22, face: S_ }, door: { x: -120.8, z: 63.5, face: N_ }, bench: { x: -112, z: 103, face: S_ },
  view5: { x: -147, z: 12, face: N_ }, top: { x: 36, z: -608, face: S_ }, course: { x: 52, z: 103, face: E_ }, shop: { x: -190, z: 78, face: N_ }, glider: { x: SQ.launch[0], z: SQ.launch[1] - 6, face: 0 }, tent: { x: SQ.tent[0], z: SQ.tent[1], face: W_ },
  station: { x: -334, z: 46, face: E_ }, lifthill: { x: SQ.ride[0], z: SQ.ride[1], face: S_ }, ride10: { x: SQ.ride[0], z: SQ.ride[1], face: S_ }, bridge: null, helipad: { x: SQ.heli[0], z: SQ.heli[1], face: S_ },
  tophut: { x: 51, z: -621, face: W_ }, lake: null,
};
{ const [x, z] = lk('The Long Look', 20, 3); STORY.pond = { x: r1(x), z: r1(z), face: face(170 - x, 230 - z) }; const [a, b] = lk('The Long Look', -92, 4); STORY.lake = { x: r1(a), z: r1(b), face: S_ }; }
STORY.launch.face = STORY.glider.face = face(SQ.land[0] - SQ.launch[0], SQ.land[1] - SQ.launch[1]);
{ const d = DECKS.find(d => d.n === 'West Road'); STORY.bridge = { x: r1(d.c[0]), z: r1(d.c[1]), face: face(...d.u) }; }
const spots = Object.entries(STORY).flatMap(([id, p]) => [p, p.out, p.top, p.tree && null, p.land, p.basket, p.hedge].filter(Boolean).map(q => [q.x, q.z, id]));

// ---------- country: open ground and what lies on it ----------
const street = (u, k) => Array.from({ length: k + 1 }, (_, i) => -128 + i * 280 / k).map(x => [x, streetZ(x) + u]);
const open = [
  { t: 'meadow', n: 'Spoke Street', p: [...street(-36, 14), ...street(38, 14).reverse()] },
  { t: 'meadow', n: 'the town', p: box(-222, -26, -84, 112) },
  { t: 'plaza', n: 'the square', p: box(-174, 15, -122, 61) },
  { t: 'plaza', n: 'the south walk', p: box(-218, 77.3, -165, 79.8) }, { t: 'plaza', n: 'the south walk', p: box(-159, 77.3, -88, 79.8) }, { t: 'plaza', n: 'the west walk', p: box(-185.2, 1, -183, 62) }, { t: 'plaza', n: 'the east walk', p: box(-114.7, 9, -112.9, 59) },
  { t: 'meadow', n: 'the last house', p: blob(-44, 92, 24, 20, 2) },
  { t: 'meadow', n: 'Hospital Lane', p: box(-276, -62, -205, 2) },
  { t: 'meadow', n: 'the town green', p: [[-196, -20], [-96, -20], [-70, -150], [-190, -150]] },
  { t: 'meadow', n: 'the station yard', p: box(-362, 8, -288, 84) },
  { t: 'meadow', n: 'the golf green', p: blob(-282, 126, 34, 30, 8) },
  { t: 'meadow', n: 'Mill Pond Green', p: blob(-128, 168, 74, 60, 2) },
  { t: 'meadow', n: 'the Common', p: blob(122, 44, 82, 58, 3) },
  { t: 'meadow', n: 'North Shore', p: blob(150, 104, 170, 26, 5) },
  { t: 'meadow', n: 'the top pasture', p: [[118, -40], [230, -62], [330, -92], [330, -20], [240, 2], [150, -2]] },
  { t: 'meadow', n: 'Corner Hill', p: blob(386, -62, 88, 66, 1) },
  { t: 'meadow', n: 'High Common', p: blob(545, -72, 155, 92, 6) },
  { t: 'meadow', n: 'High Common', p: blob(662, -48, 46, 62, 2) },
  { t: 'meadow', n: 'the Landing', p: blob(362, 170, 62, 56, 4) },
  { t: 'meadow', n: 'East Shore', p: blob(382, 250, 44, 74, 7) },
  { t: 'meadow', n: 'Sundown Field', p: blob(-590, 8, 122, 88, 6) },
  { t: 'meadow', n: 'Sundown Field', p: blob(-520, -70, 78, 44, 3) },
  { t: 'sparse', n: 'Kite Hill', p: blob(-62, 562, 158, 118, 1) },
  { t: 'meadow', n: 'Kite Hill top', p: blob(-50, 566, 62, 40, 5) },
  { t: 'meadow', n: 'Kite Hill', p: blob(24, 396, 112, 34, 5) },
  { t: 'sparse', n: 'the South Downs', p: blob(190, 612, 262, 96, 2) },
  { t: 'sparse', n: 'the South Downs', p: blob(420, 556, 96, 76, 4) },
  { t: 'meadow', n: 'the farm', p: blob(-246, 332, 60, 46, 5) },
  { t: 'meadow', n: 'the orchard', p: blob(-160, 256, 72, 58, 3) },
  { t: 'meadow', n: 'the harbour', p: blob(-346, 412, 58, 40, 5) },
  { t: 'sparse', n: 'the Light', p: blob(-745, -150, 70, 78, 5) }, { t: 'sparse', n: 'the Light', p: blob(WX.ROCK.x, WX.ROCK.z, 32) },
  { t: 'meadow', n: 'the Bench', p: blob(-30, -400, 118, 40, 6) },
  // Two cuts through the woods that open Kettle Falls to the square and to his gate, and the foot of the falls itself.
  { t: 'meadow', n: 'the Falls Cut', p: [[-69, -32], [26, -127], [6, -146], [-82, -44]] },
  { t: 'meadow', n: 'the Falls Cut', p: [[104, -63], [159, -191], [137, -200], [89, -69]] },
  { t: 'meadow', n: 'Kettle Falls', p: blob(196, -314, 20, 30, 2) },
  { t: 'meadow', n: 'the ride home', p: blob(-60, -258, 34, 26, 1) },
  { t: 'meadow', n: 'the tops', p: [[-440, -770], [-420, -640], [-330, -628], [-240, -615], [-120, -588], [0, -574], [92, -580], [180, -600], [290, -600], [360, -612], [540, -620], [560, -770]] },
  { t: 'meadow', n: 'the top', p: [[-46, -640], [128, -640], [150, -560], [104, -520], [36, -530], [-40, -548]] },
  { t: 'sparse', n: 'the west top', p: blob(-402, -572, 48, 40, 3) }, { t: 'sparse', n: 'the east top', p: blob(402, -526, 48, 38, 3) },
  { t: 'sparse', n: 'the shelf', p: blob(-16, -524, 42, 30, 3) }, { t: 'sparse', n: 'the tarn', p: blob(190, -447, 92, 58, 3) },
  { t: 'meadow', n: 'the white road fields', p: blob(-186, 412, 128, 48, 2) }, { t: 'meadow', n: 'the hairpin fields', p: blob(-206, 482, 82, 34, 4) },
  { t: 'slickrock', n: 'the Slabs', p: [[500, 330], [560, 306], [652, 322], [690, 380], [680, 452], [620, 516], [540, 500], [482, 430], [476, 372]] },
  { t: 'meadow', n: 'the slab field', p: blob(474, 288, 50, 36, 2) },
  { t: 'beach', n: 'Sun Beach', p: [[700, 20], [830, 20], [830, 200], [690, 230], [700, 140]] },
  { t: 'beach', n: 'the Long Sand', p: [[-820, -40], [-705, -30], [-690, 90], [-640, 190], [-650, 330], [-800, 330]] },
];
// ---------- buildings ----------
// One of our own: its solid turned the way it looks, and what it is (src/ownSizes.js, src/ownBuildings.js). The colour and roof are for the plain house drawn if there is none of that kind.
const own = (kind, x, z, [fx, fz], more = {}) => { const [w, d, h] = SIZE_OF[kind]; return { x: r1(x), z: r1(z), w: fx ? d : w, d: fx ? w : d, h, own: kind, face: [fx, fz], roof: 'gable', color: 0xd9d2c0, ...more, ...(more.color !== undefined && { tint: more.color }) }; };
const N1 = [0, -1], S1 = [0, 1], E1 = [1, 0], W1 = [-1, 0];
const SHOPS = {
  coop: ['shopwood', -107, 54, W1, { sign: 'Homespoke Bike Co-op', color: 0x3f6f6a, seed: 3 }], cafe: ['shopwood', -107, 41, W1, { sign: 'The Second Cup', color: 0xc98a4a, seed: 8 }],
  shop: ['shopbrick', -190, 86, N1, { sign: 'Spoke Street Cycles', color: 0x9c4a3a, seed: 5 }],
};
const shack = own('sunshack', 695.5, 104, W1, { color: 0xe0a94a });
const GARAGE = { x: 101.5, z: r1(HOME[1] - 1.2), w: 8, d: 8, h: 4, color: 0xa84a3c, roof: 'gable', front: { house: 1 } };
const BUILDINGS = [
  own(...SHOPS.coop), own(...SHOPS.cafe), own(...SHOPS.shop), GARAGE,
  own('home', ...HOME, N1, { seed: 1 }),
  ...LOTS.map((l, i) => own(l[2], ...lotAt(l), l[1] > 0 ? N1 : S1, { color: l[3], seed: 11 + i * 7 })),
  own('lasthouse', -44, 86, N1, { color: 0xe4d6b4, seed: 4 }),
  own('townhall', -192, 38, E1, { color: 0xf0ead8 }), own('shopwood', -191.5, 56, E1, { sign: 'Bread & Butter', color: 0xd9b45a, seed: 21 }), own('shopbrick', -192, 18, E1, { sign: 'The Rialto', color: 0x8a4a3a, seed: 14 }),
  own('pharmacy', -212, 86, N1, { sign: 'Pharmacy' }), own('library', -96, 86.5, N1),
  own('station', -334, 46, E1, { sign: 'Homespoke' }),
  own('shopwood', -107, 28, W1, { sign: 'Corner Store', color: 0x8c5a4a, seed: 17 }), own('shopwood', -118, 86, N1, { sign: 'Post Office', color: 0xe8e2d0, seed: 30 }),
  // the rows closed round the square: along the south, and at the north ends of both sides; the north itself stays open, for the mountains
  own('shopwood', -175.2, 86, N1, { sign: 'B-Side Records', seed: 41 }), own('shopbrick', -149.5, 86.4, N1, { sign: 'The Upstairs Inn', seed: 43 }), own('shopwood', -139, 86, N1, { sign: 'Short Back & Sides', seed: 47 }), own('shopbrick', -128.4, 86.4, N1, { sign: 'Second Story Books', seed: 53 }),
  own('shopbrick', -192, 6.4, E1, { sign: 'Nuts & Bolts Hardware', seed: 59 }), own('shopwood', -107, 14.6, W1, { sign: 'Cup & Saucer Diner', seed: 61 }),
  // Hospital Lane: triple-deckers both sides, as in Somerville, porch over porch over porch (Finn, 2026-12-24: "the triple-deckers are awesome")
  ...[-223, -232.4, -241.8, -251.2].map((x, i) => own(i % 2 ? 'tripledecker_l' : 'tripledecker', x, r1(at2(x, 'Hospital Lane') + 12.4), N1, { seed: i + 1 })),
  ...[-209.6, -219, -228.4, -237.8, -247.2].map((x, i) => own(i % 2 ? 'tripledecker' : 'tripledecker_l', x, r1(at2(x, 'Hospital Lane') - 12.4), S1, { seed: i + 7 })),
  own('landing', -29.5, -517.6, E1),
  own('tophut', STORY.tophut.x, STORY.tophut.z, W1), own('lighthouse', WX.ROCK.x, WX.ROCK.z, E1), own('boathouse', ...e('boat', 0, -0.2), S1), own('barn', -262, 322, S1, { color: 0x9c4233 }), own('farmhouse', -228, 336, S1), { ...shack }, own('chandlery', -375, 446, W1, { wet: 1 }), own('mill', -179.5, 168, N1, { wet: 1 }), own('bothy', ...e('bothy', 0, 0), S1),
];
const hut = own('lifthut', ...e('g1', 0.62, 0.45), W1, { color: 0x6a5a4a }), PADS = [hut];
// Every building stands on a level pad, its own height, easing back into the land over 5 m but never under a trail's tread.
for (const b of [...BUILDINGS, ...PADS]) {
  const hx = b.w / 2 + 3, hz = b.d / 2 + 3, wet = b.own === 'mill' ? b.x + b.w / 2 + 0.3 : 1e9,  y = Math.round(at(H, b.x, b.z) * 10 - lo * 10), out = 5;
  for (let j = Math.ceil((b.z - hz - out + 900) / 2); j <= (b.z + hz + out + 900) / 2; j++) for (let i = Math.ceil((b.x - hx - out + 900) / 2); i <= (b.x + hx + out + 900) / 2; i++) {
    const x = i * 2 - 900, z = j * 2 - 900; if (x > wet) continue; const d = Math.hypot(Math.max(0, Math.abs(x - b.x) - hx), Math.max(0, Math.abs(z - b.z) - hz));
    const q = Math.min(...PATHS.map(p => p.line.reduce((a, c) => Math.min(a, Math.hypot(c[0] - x, c[1] - z)), 99) - (p.w ?? 1.6)));
    const k = (1 - ss(d / out)) * (Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(z - b.z) - b.d / 2)) < 2.9 ? 1 : ss((q - 1) / 2.5));
    dm[j * n + i] = Math.round(dm[j * n + i] * (1 - k) + y * k);
  }
}
// Pieces that are not buildings (src/ownBuildings.js PIECES): [what, x, z, the way it looks, how it is made].
// What stands round the corner (src/homeCorner.js, the story's own dressing of it) follows the road as it ended up: its walls stop people, and nothing grows through it.
register('data:text/javascript,' + encodeURIComponent(`const V = ${JSON.stringify(new URL('../vendor/', import.meta.url).href)};
export const resolve = (s, c, n) => s === 'three' ? { url: V + 'three.module.js', shortCircuit: true, format: 'module' } : n(s, c);`));
const BEND = await (async () => {
  const { corner } = await import('../src/homeCorner.js'), near = flr.line.reduce((b, q, i) => Math.hypot(q[0] - C.P[0], q[1] - C.P[1]) < Math.hypot(flr.line[b][0] - C.P[0], flr.line[b][1] - C.P[1]) ? i : b, 0);
  const path = flr.line.slice(Math.max(0, near - 26), near + 27).map(q => q.map(r1)), pos = { x: r1(C.P[0]), z: r1(C.P[1]) }, { solids, clear } = corner({ path, at: pos, height: (x, z) => at(H, x, z), half: 1.6 }).userData;
  return { path, pos, solids: solids.map(q => [r1(q.x), r1(q.z), q.w, q.d, r2(q.yaw)]), clear: clear.map(q => [r1(q.x), r1(q.z), r1(q.r)]) };
})();
// Walls and rails beside the roads, and pickets before the houses. A line keeps `off` metres from the middle of its trail, from a to b metres along it, and
// stops wherever another trail, a building, water or a spot of the story's is near.
const barred = (x, z, own) => PATHS.some(p => p.line.some((q, i) => Math.hypot(q[0] - x, q[1] - z) < (p === own ? (p.w ?? 1.6) + 0.5 : (p.w ?? 1.6) + 4))) || BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 2.5 && Math.abs(z - b.z) < b.d / 2 + 2.5)
  || lakeD(x, z) < 1.05 || streamD(x, z)[0] < 7 || spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 7) || Math.hypot(x - C.P[0], z - C.P[1]) < 46 || LIFTS.some(l => segD(x, z, stand(l, 'from'), stand(l, 'to')) < 6);
const along = (kind, n, a, b, off) => {
  const p = PATHS.find(q => q.n === n), out = [[]];
  for (let i = 1; i < p.line.length - 1; i++) {
    if (p.s[i] < a || p.s[i] > b) continue;
    const [q0, q, q1] = [p.line[i - 1], p.line[i], p.line[i + 1]], L = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), x = q[0] - (q1[1] - q0[1]) / L * off, z = q[1] + (q1[0] - q0[0]) / L * off;
    if (barred(x, z, p)) { if (out.at(-1).length) out.push([]); } else if (!(out.at(-1).length && Math.hypot(out.at(-1).at(-1)[0] - x, out.at(-1).at(-1)[1] - z) < 4)) out.at(-1).push([r1(x), r1(z)]);
  }
  return out.filter(l => l.length > 3).map((points, k) => [kind, 0, 0, 0, { points, seed: 5 + k * 3 + Math.round(a) }]);
};
const picket = (x, color, half = 6.2) => {
  const side = lotOf(x)[1], at = u => [r1(x + u), r1(streetZ(x + u) + side * 6.1)], leg = (u, v) => { const [a, b] = [at(u), at(v)]; return [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2), 0.14, r1(Math.abs(v - u)), r2(Math.atan2(b[0] - a[0], b[1] - a[1]))]; };
  return ['fence', 0, 0, 0, { line: [at(-half), at(0), at(half)], gate: at(0), color, seed: 3 + Math.abs(x), solids: [leg(-half, -0.7), leg(0.7, half)] }];
};
const { pileSolids, ridgeSolids } = await import('../src/homeDesert.js');
const stood = (x, z, a, solids) => solids.map(q => [r1(x + q.x * Math.cos(a) + q.z * Math.sin(a)), r1(z - q.x * Math.sin(a) + q.z * Math.cos(a)), r1(q.w), r1(q.d), r2(a + (q.yaw ?? 0))]);   // from a piece's own frame to the map's
const PIECES = [
  ['busSign', -376.5, -36.4, r2(Math.PI / 2 - 0.25)],                                              // the town end of the covered bridge
  ...[[-88, 0xf2efe6], [25, 0xf2efe6], [53, 0x8f9f8a], [111, 0xf2efe6], [-74, 0xd9c9a4], [-18, 0xf2efe6], [10, 0x6f7f86], [38, 0xf2efe6]].map(([x, c]) => picket(x, c)),
  ...along('stoneWall', 'Home Lane', 60, 300, 5.6), ...along('splitRail', 'Home Lane', 90, 200, -4.6), ...along('splitRail', 'First Light Road', 60, 330, 4.8), ...along('stoneWall', 'First Light Road', 350, 470, -6),
  ...along('stoneWall', 'Lake Road', 300, 640, -7.5), ...along('splitRail', 'Lake Road', 690, 860, 5.8), ...along('splitRail', 'South Shore', 330, 700, -5), ...along('stoneWall', 'South Shore', 180, 330, 5.4),
  ...along('stoneWall', 'Kite Hill Road', 40, 150, 5), ...along('splitRail', 'West Road', 210, 330, 5.6), ...along('stoneWall', 'Quiet Road', 90, 280, 5.8), ...along('splitRail', 'Harbour Road', 200, 320, -5.8), ...along('stoneWall', 'Back Gate', 20, 140, 5),
  ['hayBales', 512, -40, 0.7, { n: 6, seed: 11 }], ['hayBales', 262, -34, 2.1, { n: 5, seed: 12 }], ['hayBales', 424, 214, 0.2, { n: 4, seed: 13 }],
  ['corner', BEND.pos.x, BEND.pos.z, 0, { path: BEND.path, half: 1.6, solids: BEND.solids }],
  ['square', ...T, 0], ['busStop', STORY.busstop.x, STORY.busstop.z - 1.2, 0],
  ['poles', 0, 0, 0, { points: [-100, -68, -34, 0, 33, 66, 100, 132].map(x => [x, r1(streetZ(x) - 4.7)]) }],
  ['lampposts', 0, 0, 0, { points: [-104, -60, -17, 24, 67, 112].map(x => [x, r1(streetZ(x) + 4.7)]) }],
  ['lakeDock', ...lk('The Long Look', -128, 1.5).map(r1), face(1, 1.2), { length: 11 }],
  ['splitRail', 0, 0, 0, { points: [[560, -30], [566, -4], [582, 10], [602, 12]] }],
  // the small country things (src/homeCountry.js), each gate and stile in a gap of its wall
  ['lanternWood', 0, 0, 0, { along: 'Lantern Wood' }], ['sundownBench', -590, -32, -1.57], ['hotSpring', -535, -291, -2.36], ['gardenPlots', 14, 94, 3.01], ['hedge', 72, 97, 0],
  ['gate', 271.7, -57.9, 0.54, { w: 3.8 }], ['gate', -190.4, 319.8, 1.47, { w: 3.8, sign: 'MIND THE HENS' }], ['stile', 256, -53.65, 0.224, { wall: 1 }], ['stile', -193.2, 331.7, -1.835, { kind: 'ladder', wall: 1 }],
  ...[[[300, -72], [273.6, -59]], [[269.8, -56.8], [256.88, -53.85]], [[255.12, -53.45], [240, -50], [225, -51]], [[-196, 296], [-190.2, 317.6]], [[-190.6, 322], [-193, 330.8]], [[-193.4, 332.6], [-196, 342], [-210, 356]]].map(points => ['stoneWall', 0, 0, 0, { points }]),
  ['hayBales', -606, 34, 0.4, { n: 7, seed: 3 }], ['hayBales', -286, 348, 1.2, { n: 5, seed: 6 }], ['orchardLadder', -168, 262, 0.7],
  // the open country: great oaks to sit under, kites over the launch hill, stones, drifts of flowers (src/homeMeadows.js)
  ...[[338, 134, 2.2, 1.05, 3], [548, -86, 0.4, 1.2, 5], [226, -4, 4.4, 0.95, 8], [-110, 604, 1, 0.9, 12]].map(([x, z, yaw, size, seed]) => ['greatOak', x, z, yaw, { size, seed, solids: [[x, z, 1.4 * size, 1.4 * size, 0]] }]),
  ['kites', -118, 566, 1.9, { n: 5, seed: 4 }], ['kites', 640, -40, -0.6, { n: 3, seed: 9 }], ['topFlags', 47, -600, 0.35, { wide: 8 }],
  ...[[330, 146, 0.4], [-128, 578, 1.2], [560, -74, 2]].map(([x, z, yaw]) => ['picnicTable', x, z, yaw, { solids: [[x, z, 1.9, 1.7, yaw]] }]),
  ...[[286, -33, 2.6], [500, -128, 3.1], [612, -84, 2.2], [-20, 590, 2.4], [-84, 536, 1.8], [70, -590, 2], [-4, -536, 2.2], [316, 176, 2.3], [-120, -88, 2.4]].map(([x, z, w], i) => ['boulders', x, z, i, { seed: i + 2, at: [[0, 0, w], [w * 0.85, 0.5, w * 0.55], [-w * 0.6, w * 0.6, w * 0.4]], solids: [[x, z, w * 0.8, w * 0.7, i]] }]),
  ...[[150, -22, 12], [232, -18, 12], [300, -56, 13], [118, 22, 9], [326, 128, 11], [372, 146, 10], [524, -70, 14], [576, -110, 13], [622, -58, 12], [482, -62, 11], [-92, 572, 12], [-26, 566, 11], [-52, 590, 12], [-140, -76, 12], [-104, -112, 11], [20, -594, 9], [-40, -510, 8], [66, 92, 8], [84, 116, 8], [-250, 300, 10], [-590, 20, 14], [-560, 54, 12], [-620, 60, 12]].map(([x, z, r], i) => ['flowerDrift', x, z, 0, { r, n: Math.round(r * 20), seed: i + 1 }]),
  ...DESERT.PILES.map(([x, z, size], i) => [...(DESERT.SET_BACK[i] ?? [x, z]), size]).map(([x, z, size], i) => ['boulderPile', x, z, r2(i * 1.7 % 6.28), { size, seed: i + 1, solids: stood(x, z, r2(i * 1.7 % 6.28), pileSolids({ size, seed: i + 1 })) }]),
  ...DESERT.RIDGES.map(([x, z, a, length, depth, height], i) => ['badlandRidge', x, z, a, { length, depth, height, seed: i + 1, solids: stood(x, z, a, ridgeSolids({ length, depth, height, seed: i + 1 })) }]),
  ['dryLake', DESERT.LAKE.x, DESERT.LAKE.z, 0, { rx: DESERT.LAKE.rx, rz: DESERT.LAKE.rz, seed: 3 }],
  // the downs (Finn: "I do like the inspiration from, like, Connecticut and Scotland and Strada Bianca"): heather either side of the way along the top
  ...['South Downs', 'Edge of Everything'].flatMap((n, k) => { const l = PATHS.find(p => p.n === n).line, out = []; let s = 0; for (let i = 1; i < l.length - 8; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); s += d; if (s < 34) continue; s = 0; if (l[i][1] < 520) continue; const side = out.length % 2 ? 1 : -1, ux = (l[i][0] - l[i - 1][0]) / d, uz = (l[i][1] - l[i - 1][1]) / d, x = r1(l[i][0] - uz * side * 13), z = r1(l[i][1] + ux * side * 13); if (PATHS.every(p => p.line.every(q => Math.hypot(q[0] - x, q[1] - z) > 11))) out.push(['heather', x, z, 0, { seed: out.length + 1 + k * 20, n: 120, r: 11 }]); } return out; }),
  // the front yards (src/homeYards.js), a stretch of street to a piece
  ...[b => b.x < -100, b => b.x >= -100 && b.x < 0, b => b.x >= 0].map((here, i) => ['yards', ...[[-230, -33], [-50, -12], [60, -34]][i], 0, { lots: BUILDINGS.filter(b => here(b) && /^(home|foursquare|cape|duplex|saltbox|cottage|tripledecker(_l)?)$/.test(b.own) && b.z < 20).map((b, n) => [b.x, b.z, b.face[1] > 0 ? 0 : 3.1416, b.own, n + 1 + i * 5]) }]),
  // the swamps in the west woods (src/homeSwamp.js). walk: the boardwalk, [x, z, half across, half along], kept clear
  ['swamp', -478, 160, 0, { pond: 'Peeper Pond', seed: 3, r: 30, snags: 15, hummocks: 7, pads: 16, reeds: 96, heron: true, walk: [[-478, 160, 2.4, 25]] }],
  ['swamp', -452, 212, 0, { pond: 'Firefly Swamp', seed: 8, r: 27, snags: 17, hummocks: 6, pads: 14, reeds: 90, lodge: true, boat: true }],
  ['swamp', -487, 250, 0, { pond: 'Sundew Bog', seed: 5, r: 26, snags: 6, hummocks: 16, pads: 6, reeds: 78, walk: [[-487, 250, 2.4, 21]] }],
  ['overlook', 64, -606, 0.4], ['trailSign', 96, 66.5, -2.4, { words: 'THE LAKE' }],
  // small places with something to do at them (src/smallPlaces.js). Below the swing, 11 m out, stays open ground
  ['bigSwing', 219, 591, 0.8, {}], ['kiteRack', -90, 578, 0.14, {}], ['bellFence', 0, 0, 0, { along: 'Golden Hour', from: 65, side: 1 }],
  ['boatStep', 141.2, -428.5, 2.4, {}], ['musicMill', 177, -9, -2.3, {}],
];
// ---------- planted trees: [x, z, size, 0 pine, 1 broadleaf] ----------
const PLANTED = [];
{
  const R = dice(77), clear = (x, z, m) => !PATHS.some(p => p.line.some(q => Math.hypot(q[0] - x, q[1] - z) < m + (p.k === 'road' ? 1.6 : 0.4))) && !BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 3.4 && Math.abs(z - b.z) < b.d / 2 + 3.4)
    && streamD(x, z)[0] > 5 && lakeD(x, z) > 1.05 && !spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 7.5) && Math.hypot(x - T[0], z - T[1]) > 30;
  const walls = PIECES.flatMap(p => p[4]?.points ?? p[4]?.line ?? []), put = (x, z, s, k = 1, m = 2.6) => clear(x, z, m) && !walls.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.4) && !PLANTED.some(t => Math.hypot(t[0] - x, t[1] - z) < 5) && PLANTED.push([r1(x), r1(z), r2(s), k]);
  for (let x = -96; x < 134; x += 21) { put(x + 8 + R() * 4, streetZ(x + 10) - 24 - R() * 6, 0.9 + R() * 0.5); if (x < 60) put(x + 8 + R() * 4, streetZ(x + 10) + 25 + R() * 6, 0.8 + R() * 0.5); }          // back yards
  for (const x of [-86, -31, 12, 40, 96, 126]) put(x + 3, streetZ(x) - 6.6, 0.75 + R() * 0.25, 1, 2.2);                                      // and a few on the street itself
  for (let x = -98; x < 140; x += 13) for (const s of [-1, 1]) { const at = x + s * 3 + R() * 2; if (at < -54 || at > -38) put(at, streetZ(x) + s * (6.9 + R() * 0.8), 0.62 + R() * 0.26, 1, 2.2); }          // maples down both sides of Spoke Street
  for (let x = -260; x < 330; x += 19) if (!(x > -186 && x < -88)) put(x + R() * 6, at2(x, 'Lake Road') + (x > 40 && x < 330 ? -7.5 : 8.5), 0.9 + R() * 0.45);   // the road out along the lake
  for (let k = 0; k < 7; k++) put(-176 + k * 17, -9 - (k % 2) * 3, 0.85 + R() * 0.3);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) put(-212 + i * 11.5 + (j % 2) * 3, 216 + j * 11.5, 0.5 + R() * 0.12, 1, 2.4);        // the orchard, in rows
  put(612, -30, 1.7, 1); put(388, 187, 1.15, 1, 1.5);                                                                                      // the lone tree by the fire; the chickadee's
  { const [x, z] = back(56); put(x - C.left[0] * 7.6, z - C.left[1] * 7.6, 1.25, 1, 2); if (process.argv[2] === 'stat') console.log('corner tree', PLANTED.at(-1), C.lip); }
  PLANTED.push(...DESERT.SAGUAROS);
  // cypresses down both sides of the white road below the orchard, and one at each bend of the climb after it
  { const l = PATHS.find(p => p.n === 'South Shore').line; let s = 0; for (let i = 1; i < l.length; i++) { const dx = l[i][0] - l[i - 1][0], dz = l[i][1] - l[i - 1][1], d = Math.hypot(dx, dz); s += d; if (s < 10 || l[i][0] > -70 || l[i][0] < -300) continue; s = 0; for (const q of [-1, 1]) put(l[i][0] - dz / d * q * 4.6, l[i][1] + dx / d * q * 4.6, 0.78 + R() * 0.22, 4, 2.4); } }
  { const l = PATHS.find(p => p.n === 'Kite Hill Road').line; let s = 0; for (let i = 6; i < l.length - 6; i++) { s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s < 27) continue; s = 0; const dx = l[i + 1][0] - l[i - 1][0], dz = l[i + 1][1] - l[i - 1][1], d = Math.hypot(dx, dz), q = i % 2 ? 1 : -1; put(l[i][0] - dz / d * q * 4.8, l[i][1] + dx / d * q * 4.8, 0.7 + R() * 0.3, 4, 2.4); } }
  for (const x of [-173, -160, -136, -124]) PLANTED.push([x, 66.5, r2(0.72 + R() * 0.2), 1]);                                               // along the foot of the square
  for (const [x, z] of [[-540, -6], [-556, 48], [-640, 36], [-520, 70]]) put(x, z, 1.2 + R() * 0.4);
  for (let k = 0; k < 34; k++) { const a = R() * 6.283, r = 34 + R() * 60; put(185 + Math.cos(a) * r * 1.25, -447 + Math.sin(a) * r * 0.8, 0.6 + R() * 0.5, 0); }          // larches round the tarn
  for (const [x, z, s] of [[500, -262, 3], [532, -252, 2.7], [556, -300, 3.2], [600, -262, 2.6], [628, -236, 3.1], [470, -300, 2.8], [520, -322, 3.3], [566, -352, 2.9], [612, -372, 3], [500, -360, 2.6], [642, -300, 2.8], [576, -238, 2.7], [440, -290, 2.6]]) put(x, z, s, 0, 4);   // Big Trees
}
function at2(x, name) { const l = PATHS.find(p => p.n === name).line; return l.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)[1]; }

const TOPS = { g1: 'the Bench', shelf: 'the Shelf', top: 'the Top', w1: 'the West Top', e1: 'the East Top', kt1: 'Kite Hill', sl1: 'the Slabs', ct1: 'High Common' };
const lift = l => ({ name: l.n, from: stand(l, 'from'), to: stand(l, 'to'), ...(l.kind && { kind: l.kind }), top: TOPS[l.to] });
// the ways down: berms, tables and rollers
const berms = [], banks = [], jumps = [];
for (const [i, p] of PATHS.entries()) if (p.park) {
  const P = bikePark(p.line, p.park, { hAt: (x, z) => at(H, x, z), wetAt: (x, z) => lakeD(x, z) < 1.05 || streamD(x, z)[0] < 8, rand: dice(600 + i) });
  if (p.park === 'banks') banks.push(...P.berms.map(([side, h, ...q]) => [side, h, DESERT.WIDE, ...DESERT.offPad(q)]).filter(b => b.length > 12)); else berms.push(...P.berms);
  jumps.push(...P.jumps.map(([x, z, ...r]) => [r1(x), r1(z), ...r.map(v => (typeof v === 'number' ? +v.toFixed(3) : v))]));
  console.log(p.n, P.berms.length, 'berms', P.jumps.length, 'jumps');
}
// Sights, each found once: [kind, name, x, z, facing, what it says, { over: the trail it stands across }]
const SIGHTS = [
  ['cairn', 'Top Cairn', 20, -596, 0, 'Everybody who gets up here adds a stone. Somebody added a brake shoe.'],
  ['arch', 'The Keyhole', 640, 470, 0, 'A hole through the rock with the sea in it.', { over: 'The Slabs' }],
  ['hoodoo', 'The Waiter', 612, 352, 0, 'A stack of stones with a flat one on top, held out like a tray.'],
  ['skull', 'Old Gerald', 540, 470, 0, 'Too big for a cow. The Slabs were a seabed once, and Gerald was in charge of it.'],
  ['drivethru', 'The Doorway Tree', 586, -290, 0, 'It was hollow already. Somebody only squared off the sides.', { over: 'Big Trees Road' }],
  ['stumphouse', 'The Stump House', 520, -296, 0, 'One room, round, and very quiet. The rent is a joke, told out loud.'],
  ['table', 'Ten Tree Table', 452, -196, 0, 'There are more than ten.', { low: 1 }],
  ['bench', 'Tarn Bench', 196, -402, Math.PI, 'The water up here is black till the sun gets over the ridge, and then it is not.', { low: 1 }],
  ['table', 'Falls Table', 222, -300, -1.2, 'You have to shout to ask for the mustard.', { low: 1 }],
  ['mill', 'The Downs Mill', 316, 566, -0.6, 'It pumps water for forty sheep, and looks over the whole south of the island while it does it.', { size: 1.2, r: 15 }],
  ['bigwheel', 'The Long Wheel', 176, 660, 0.4, 'A high wheel, forty feet up, with the sea going round behind its spokes.'],
  ['trough', 'Farm Trough', -244, 348, 0, 'Always full. The cows are in no hurry, and it catches.', { low: 1 }],
  ['scarecrow', 'Ted', -150, 226, 0, 'He has a helmet on. Safety is important in orchard work.'],
  ['stones', 'The Eight Aunts', 92, 640, 0, 'They were dancing on a Sunday. Nobody has the heart to tell them it is Thursday.'],
  ['chapel', 'Saint Tubeless', -196, 409, 0, 'For everybody who has ever run it a little too low. Candles are inside, next to the tire boots.'],
  ['hives', 'The Hives', -128, 280, 0, 'Eleven white boxes in the clover. The jar says HONEST HONEY.'],
  ['bench', 'Mill Pond Bench', -74, 148, -1.6, 'Ducks assume you have come about them.', { low: 1 }],
  ['anchor', 'Harbour Anchor', -352, 384, 0, 'From a boat called the Persistent. It is what stopped her.', { low: 1 }],
  ['wreck', 'The Persistent', -477, 427, 0.7, 'She came ashore on a flat calm day with a full moon. Nobody aboard has ever explained it.'],
  ['bench', 'Long Sand Bench', -690, 40, -1.57, 'Good for the last hour of the day.', { low: 1 }],
  ['lantern', 'First Lantern', -640, -200, 0, 'A stone lantern in the woods. It is lit at dusk, by somebody.', { low: 1 }], ['lantern', 'Second Lantern', -650, -262, 0, 'And another.', { low: 1 }],
  ['torii', 'Birch Gate', 330, -190, 0, 'A red gate among the white trees. It leads to more white trees.', { over: 'Birch Way' }],
  ['cairn', 'East Cairn', 410, -508, 0, 'The sun gets here first.'], ['cross', 'West Cross', -412, -582, 0, 'Two skis, bolted. It has been hit by lightning eleven times and is fine.'],
  // On the long ways up and the quiet back roads: something every half minute, and the first morning's road left alone.
  ['pumpkins', 'Honesty Pumpkins', 97, -268, 0, 'Pay what you like. Mostly people pay in pumpkins.', { low: 1 }],
  ['bench', 'Halfway Bench', -56, -226, 3.0, 'It is not halfway. It is where people start saying halfway.', { low: 1 }],
  ['sap', 'The Sugarhouse', 46, -304, 0, 'Forty buckets of sap make one jar. Forty jars make one winter.'],
  ['well', 'Kite Hill Well', -198, 449, 0, 'Cold water, and an echo that agrees with you.', { low: 1 }],
  ['carving', 'The Chainsaw Bear', -260, 504, 0, 'It was going to be a heron.', { low: 1 }],
  ['bales', 'Kite Field Bales', -146, 517, 0, 'Stacked by somebody tall.', { low: 1 }],
  ['sleigh', 'The Early Sleigh', -258, -476, 0, 'Ready since April.', { low: 1 }],
  ['liftchairs', 'The Old Double', -106, -483, 0, 'Two chairs off the first lift. They still swing if you sit down hard.', { low: 1 }],
  ['jizo', 'Six Small Travellers', -188, -572, 0, 'Somebody knits them new hats every fall.', { low: 1 }],
  ['table', 'Larch Table', -36, -552, 0, 'Needles in the butter from the first of October.', { low: 1 }],
  ['stag', 'The Driftwood Stag', -122, -606, 0, 'All of him was carried up from the beach, a stick at a time. He looks at the view so you can look at him.'],
  ['treehouse', 'Number Nine Treehouse', -222, -306, 0, 'The password is on the door, facing out.'],
  ['tractor', 'Resting Tractor', -304, -363, 0, 'It stopped here in 1961 and the view was good, so they left it.', { low: 1 }],
  ['fingerpost', 'Longways Post', -198, -396, 0, 'HOME 2. TOP 2. LUNCH 0.', { low: 1 }],
  ['canoes', 'Dry Dock Canoes', 670, -199, 0, 'Half a mile from any water. Nobody is worried.', { low: 1 }],
  ['jizo', 'The Listeners', 573, -214, 0, 'They have heard about your knee.', { low: 1 }],
  ['crabpots', 'Pot Pile', 632, 264, 0, 'Eleven pots, one very relaxed crab.', { low: 1 }],
  ['boar', 'The Bronze Pig', 535, 342, 0, 'His nose is gold because everybody rubs it on the way to the halfpipe.', { low: 1 }],
  ['axe', 'The Lost Axe', -661, -329, 0, 'Lost by somebody large. They have not come back for it.', { low: 1 }],
  ['mystery', 'The Crooked House', -608, -399, 0, 'A ball rolls uphill in there. So does the owner.'],
  ['bales', 'Bale Fort', 598, 51, 0, 'Three walls, a flag and a strict rule about brothers.', { low: 1 }],
  ['chimney', 'The Fireplace', 672, 310, 0, 'The cabin went. The fireplace likes it here.'],
  ['bridgekeeper', 'none', 0, 0, 0, ''],
  ['signpost', 'Four Ways', 452, 142, 0, 'Lake, town, hill, home. All four arms point the right way, which took three tries.', { low: 1 }],
  ['table', 'Beach Table', 708, 60, 0, 'Sand in everything, but in a good way.', { low: 1 }],
  ['bench', 'Ledge Bench', 160, 668, 0, 'The last seat before the sea.', { low: 1 }],
].filter(s => s[1] !== 'none').map(s => DESERT.SIGHTS[s[1]] ? [s[0], s[1], ...DESERT.SIGHTS[s[1]], ...s.slice(4)] : s).map(([k, nm, x, z, a, say, { over, ...more } = {}]) => {
  if (!over) return { k, n: nm, x, z, a: r2(a), say, ...more };
  const { line, w } = PATHS.filter(p => p.n === over)[0], i = line.reduce((b, c, j) => (Math.hypot(c[0] - x, c[1] - z) < Math.hypot(line[b][0] - x, line[b][1] - z) ? j : b), 2), [p, q] = [line[Math.max(0, i - 2)], line[Math.min(line.length - 1, i + 2)]];
  return { k, n: nm, x: r1(line[i][0]), z: r1(line[i][1]), a: r2(Math.atan2(q[0] - p[0], q[1] - p[1])), w: r1(2 * (w ?? 1.6) + 1.6), on: 1, say, ...more };
});
const lips = d => [-1, 1].map(k => d.c.map((c, j) => r1(c + d.u[j] * d.half * k))), GAPS = DECKS.filter(d => d.gorge);
const CROSSINGS = GAPS.map(d => ({ name: d.gorge[5], style: d.gorge[4], a: lips(d)[0], b: lips(d)[1], trail: d.gorge[0], ...(d.gorge[6] && { broken: true }) }));
// A trail stops at one lip of a gap and goes on from the other: the bridge brings its own piece of trail.
const cutAtGaps = l => {
  const out = [[]];
  l.forEach((p, i) => {
    const d = GAPS.find(d => Math.abs((p[0] - d.c[0]) * d.u[1] - (p[1] - d.c[1]) * d.u[0]) < 1 && Math.abs((p[0] - d.c[0]) * d.u[0] + (p[1] - d.c[1]) * d.u[1]) < d.half);
    if (!d) return void out.at(-1).push(p);
    const [a, b] = lips(d), near = Math.hypot(p[0] - a[0], p[1] - a[1]) < Math.hypot(p[0] - b[0], p[1] - b[1]) ? a : b, next = l[i + 1];
    if (out.at(-1).length) { out.at(-1).push(near); out.push([]); }
    if (next && Math.abs((next[0] - d.c[0]) * d.u[0] + (next[1] - d.c[1]) * d.u[1]) >= d.half) out[out.length - 1] = [near];
  });
  return out.filter(q => q.length > 3);
};
const BR = DECKS.filter(d => !d.gorge).map((d, i) => { const same = DECKS.filter(o => !o.gorge).filter((o, k) => k < i && o.n === d.n).length; return { n: `${d.n} Bridge${same ? ' ' + (same + 1) : ''}`, a: d.u.map((u, k) => r1(d.c[k] - u * d.half)), b: d.u.map((u, k) => r1(d.c[k] + u * d.half)), w: d.w, style: d.style }; });
console.log('bridges', BR.map(b => `${b.n} ${b.style ?? 'covered'} ${Math.round(Math.hypot(b.a[0] - b.b[0], b.a[1] - b.b[1]))}`).join(', '));
// streams: level pieces end to end, stepping down where the falls are
const SW = [];
for (const st of STREAMS) {
  const l = st.line, s = cum(l), L = s.at(-1), cuts = [0, ...st.falls.map(q => q[0]), 1];
  const P = u => { let i = 1; while (i < l.length - 1 && s[i] < u) i++; const t = (u - s[i - 1]) / (s[i] - s[i - 1] || 1); return [0, 1].map(k => l[i - 1][k] + (l[i][k] - l[i - 1][k]) * t); };
  // Above the last big fall the river is a brook no canoe goes down; below it the steps are small and the pieces nearly meet.
  const calm = st.n === 'Ironwood River' ? 5 : 99, gap = c => c > calm ? 0.4 : 1.2;
  for (let c = 0; c < cuts.length - 1; c++) {
    const from = cuts[c] * L + (c ? gap(c) : 0), to = cuts[c + 1] * L - (c < cuts.length - 2 ? gap(c + 1) : 0), A = [], B = [];
    for (let u = from; ; u = Math.min(to, u + 4)) {
      const a = P(Math.max(0, u - 1)), b = P(Math.min(L, u + 1)), k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / k, nz = (b[0] - a[0]) / k, q = P(u), half = st.w / 2;
      A.push([q[0] + nx * half, q[1] + nz * half]); B.push([q[0] - nx * half, q[1] - nz * half]);
      if (u >= to) break;
    }
    const y = st.at((cuts[c] + cuts[c + 1]) / 2);
    if (y >= 0.4) SW.push({ n: calm < 99 && c < calm ? 'Ironwood Brook' : st.n, y: r2(y - lo), p: f([...A, ...B.reverse()]) });
  }
}
const [coop] = BUILDINGS;
const asShed = ({ x, z, ...b }) => b;
const places = {
  town: T, townFlat: 40, snug: 0.85, mud: 0.012, lowLifts: true,
  // quiet: with the boardwalks, whose planks take no trail rock
  buildings: BUILDINGS, pieces: PIECES, quiet: [...spots.map(([x, z]) => [r1(x), r1(z), 5.5]), ...BEND.clear, ...QUARRY.quiet(), ...DECKS.filter(d => d.pond).flatMap(d => Array.from({ length: 7 }, (_, k) => [r1(d.c[0]), r1(d.c[1] + (k / 3 - 1) * (d.half + 7)), 2]))], pools: DESERT.POOLS, desert: DESERT.GARDENS, bare: [...DESERT.BARE, ...PIECES.flatMap(p => p[0] === 'greatOak' ? [[p[1], p[2], 10]] : p[0] === 'boulders' || p[0] === 'picnicTable' || p[0] === 'topFlags' ? [[p[1], p[2], 4]] : p[4]?.points && (p[0] === 'stoneWall' || p[0] === 'splitRail') ? p[4].points.map(([x, z]) => [x, z, 2.2]) : [])],
  coop: { name: 'Homespoke Bike Co-op', x: coop.x - 6.6, z: coop.z, door: [coop.x - 4.5, coop.z], face: W1, sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'Spoke Street Cycles', framebuilder: 'Hill & Hollow Frames', framesOwn: 'frameshop', framesNear: [-215, 40],
  bar: 'The Good Enough',
  store: 'The Corner Store', storeAt: BUILDINGS.findIndex(b => b.sign === 'Corner Store'), post: 'Homespoke Post Office', postAt: BUILDINGS.findIndex(b => b.sign === 'Post Office'),
  barNear: [-240, 92], barOwn: { own: 'shopwood', w: 9, d: 9, h: 7, sign: 'The Good Enough', color: 0x4a5a4a, tint: 0x4a5a4a, seed: 9, roof: 'gable' }, innNear: [-250, 40], golfNear: [-262, 108],
  bridges: BR, crossings: CROSSINGS, railbike: QUARRY.rail(r2(lo)),
  sheds: [
    ['The Bench Hut', hut.x, hut.z, false, ['tyres', 'brakes'], true, false, asShed(hut)],
    ['Farm Shed', -214, 356, false, ['bars', 'grips'], false, true],
    ['Slab Kiosk', 452, 304, false, ['hubs', 'drivetrain'], false, true],
    ['Lantern Wood Shed', -646, -236, true, ['frame', 'saddle']],
  ],
  spawn: { x: STORY.gate.x, z: STORY.gate.z - 3.4, heading: -Math.PI / 2 },
  station: { name: 'Homespoke Station', x: -324, z: 46, facing: Math.PI / 2, depot: true, own: true },
  bothies: [{ n: 'Kettle Bothy', x: BUILDINGS.at(-1).x, z: r1(BUILDINGS.at(-1).z + 3.4), door: [BUILDINGS.at(-1).x, r1(BUILDINGS.at(-1).z + 2.5)], face: S1, say: 'Stone walls, a stove, four bunks and a shelf of somebody else’s paperbacks. Leave it as you found it.', house: BUILDINGS.length - 1 }],
  dominoes: [{ x: -231, z: 344.5, facing: 0, name: 'the farmhouse porch', rival: 'Marguerite' }],
  lifts: LIFTS.map(lift),
  gliders: [{ name: 'Kite Hill Launch', x: STORY.launch.x, z: STORY.launch.z }, { name: 'West Top Launch', x: -396, z: -548 }],
  helipad: { name: 'Quiet Road Pad', x: STORY.helipad.x, z: STORY.helipad.z },
  canoes: [{ n: 'the boathouse', ...(([x, z]) => ({ x: r1(x), z: r1(z) }))(lk('The Long Look', -100, 3)) }],
  courseNear: [-590, 20, 130], hushed: [[-591, -411, 40], [170, 330, 100], [-470, 200, 110], [-170, 290, 70], [358, 269, 90], [-60, 30, 300], [260, 60, 300], [600, -60, 200], [-62, 554, 60], [362, 168, 60]],
  sprints: [['Fresh Bread', 26], ['Best Day', 26], ['Fernway', 24], ['Old Friend', 24], ['Kite Line', 24], ['Long Look Loop', 24], ['Golden Hour', 24], ['Lantern Wood', 22], ['Edge of Everything', 22], ['Early Bird', 24]],
  sights: SIGHTS, lamps: [], mown: [[-240, -30, 32], ...Array.from({ length: 13 }, (_, i) => [-100 + i * 19, r1(streetZ(-100 + i * 19)), 21]), [-150, 42, 74], [-222, 82, 16], [-84, 82, 18], [52, 103, 3.2], ...Array.from({ length: 11 }, (_, i) => [52 + i * 4, r1(103 + i * 0.4), 4.2]), ...Array.from({ length: 4 }, (_, i) => [r1(347 - 0.717 * i * 2.6), r1(160 + 0.697 * i * 2.6), 3.6]), [r1(CORNER.P[0] + CORNER.u[0] * 9 - CORNER.left[0] * 3), r1(CORNER.P[1] + CORNER.u[1] * 9 - CORNER.left[1] * 3), 8], ...BEND.solids.filter(q => q[2] === 0.6).map(q => [q[0], q[1], 1.9])],
  bogs: [[-296, 132], [-262, 132], [-296, 154], [-262, 154]].map(([x, z], i) => ({ n: `Cranberry bed ${i + 1}`, x, z, w: 30, d: 18, a: r2(Math.PI / 2) })),
  hides: [[-190, 95, 'behind the bike shop'], [-98, 41, 'behind the café']],
};
const N3 = 0xe0662a, MAPLE = [0xe0662a, 0xe8892c, 0xd0432e, 0xf0b040, 0xe8a030, 0xc93a2a, 0xb8b040], GOLD = [0xf0c040, 0xe8b030, 0xf4d060, 0xe0a030];
const biomes = [
  { n: 'Maple woods', x: 0, z: 0, rx: 1300, rz: 1300, edge: 0.1, needles: [0x3a5f3c, 0x44683e], summer: [0x4f7f3a, 0x5d8f42, 0x6f9c4a], autumn: MAPLE, grass: 0x7c9a4c, floor: 0x8a5a34, bush: 0x7d6a3a },
  { n: 'The Kettles', flora: 'sierra', x: 0, z: -560, rx: 760, rz: 330, edge: 0.3, lo: 84, needles: [0x2c5244, 0x355e4a, 0x27493e], summer: [0x7d9a48, 0x88a552], autumn: [0xf0b432, 0x3a6a4a, 0xe8a024, 0x2f5a44, 0xf4c84a, 0x44724e], tall: 1.18, wide: 0.78, grass: 0x85984f, floor: 0x6a6040, bush: 0x8a6a3c },
  { n: 'Hochalm tops', flora: 'treeline', x: 0, z: -640, rx: 700, rz: 260, edge: 0.3, lo: 146, needles: [0x3a5a48, 0x446450], autumn: [0xd89a34, 0xb8602e], tall: 0.5, wide: 1.1, grass: 0x8c9858, floor: 0x8f8560, bush: 0x7f7448 },
  { n: 'Big Trees Redwood', flora: 'redwoods', x: 552, z: -330, rx: 190, rz: 118, edge: 0.28, evergreen: true, needles: [0x2f5a3a, 0x38643f, 0x2a5236], summer: [0x3f6f42], tall: 1.75, wide: 1, floor: 0x6e4630, grass: 0x4f7a48, bush: 0x3f6a40 },
  { n: 'The Larches', x: 188, z: -446, rx: 104, rz: 66, edge: 0.3, larch: true, needles: [0x7f9a48, 0x8fa850], autumn: [0xf0b432, 0xe8a024, 0xf4c84a], tall: 1.05, wide: 0.78, grass: 0x8a9450, floor: 0x8a7a48, bush: 0x8a6a3c },
  { n: 'Birches', flora: 'birches', x: 352, z: -186, rx: 120, rz: 66, edge: 0.3, summer: [0x8fb858, 0xa4c464], autumn: GOLD, tall: 1.1, wide: 0.8, grass: 0x92a452, floor: 0xb08a3c, bush: 0xa08a40 },
  { n: 'Lantern Wood', flora: 'deepwood', x: -612, z: -220, rx: 150, rz: 130, edge: 0.3, needles: [0x35583a], summer: [0x5f8f40, 0x6f9c48], autumn: [0xc8322a, 0xd9482f, 0xb52a30, 0xe06a34, 0xd89a32, 0xc8322a], floor: 0x8a4a32, grass: 0x6fa548, bush: 0x9a3a2e },
  { n: 'Golden Field', flora: 'prairie', x: -585, z: 4, rx: 168, rz: 128, edge: 0.3, summer: [0x6f8f42], autumn: [0xe89a30, 0xd97a2c, 0xc85a2c], wide: 1.3, grass: 0xd8b256, floor: 0xb08a4a, bush: 0xa88a48 },
  { n: 'Golden Downs', x: 160, z: 606, rx: 480, rz: 150, edge: 0.3, gravel: 0xe6dfca, needles: [0x5f7a44], summer: [0x6f8f48], autumn: [0xd98a30, 0xc87030], tall: 0.75, wide: 1.25, grass: 0xb4ad5c, floor: 0xa88a4c, bush: 0x8f8a4a },
  { n: 'Orchards', x: -180, z: 350, rx: 200, rz: 250, edge: 0.18, gravel: 0xe6dfca, summer: [0x6f9c44, 0x7fa84c], autumn: [0xd9a23c, 0xc8602e, 0xb8b048], wide: 1.2, grass: 0x8fae50, floor: 0x9a7a44, bush: 0x8a8a44 },
  { n: 'The Slabs', flora: 'slabs', x: 588, z: 408, rx: 170, rz: 150, edge: 0.3, needles: [0x5f7f58, 0x6a8a60], summer: [0x7f9058], autumn: [0xd0a048], evergreen: true, tall: 0.62, wide: 1.1, grass: 0xc0a468, floor: 0xb08a5c, bush: 0x8a8a5e, rock: 0xd9a070, slick: true },
  { n: 'The Dry Lake', flora: 'slabs', x: DESERT.LAKE.x, z: DESERT.LAKE.z, rx: DESERT.LAKE.rx * 1.15, rz: DESERT.LAKE.rz * 1.15, edge: 0.25, evergreen: true, needles: [0x5f7f58], summer: [0x7f9058], autumn: [0xd0a048], tall: 0.62, wide: 1.1, grass: 0xd8c090, floor: 0xcdb084, bush: 0x8a8a5e, rock: 0xe8d6b0 },
  { n: 'Shore scrub', flora: 'barrens', x: -730, z: 60, rx: 150, rz: 420, edge: 0.3, needles: [0x44684a, 0x4f7250], summer: [0x6f8f58], tall: 0.7, wide: 1.2, grass: 0xb8ae66, floor: 0xa08a58, bush: 0x7a8a52 },
  { n: 'West swamps', flora: 'swamp', x: -466, z: 184, rx: 62, rz: 58, edge: 0.3, needles: [0x5f7a4a, 0x6b8650], summer: [0x5f8a42, 0x6f984a], autumn: [0xc8402a, 0xd8602c, 0xe0a030, 0xb83a2a], grass: 0x74904a, floor: 0x5f4a34, bush: 0x6a7a40 },
  { n: 'Sundew Bog', flora: 'bog', x: -487, z: 254, rx: 44, rz: 38, edge: 0.3, needles: [0x3f5c46, 0x4a684c], summer: [0x6f8f48], autumn: [0xc8402a, 0xe0a030], tall: 0.7, wide: 0.85, grass: 0x8a9450, floor: 0x6a4a38, bush: 0x8a4a3a },
];
crags.lo = r2(lo);
const out = {
  crags, ledge: { hex: 0x8a8578, from: 0.8, to: 1.7 }, verge: 0.22, cap: [r1(268 - lo), r1(318 - lo)], name: NAME, tide: WX.TIDE, size: SIZE, cell: FINE, base: r2(lo), steeper: 1, height: Buffer.from(dm.buffer).toString('base64'),
  paths: PATHS.flatMap(p => cutAtGaps(p.line).map(l => ({ k: p.k, w: p.w, n: p.n, p: f(l), ...((p.park || p.k === 'gravel') && { c: 1 }) }))),
  water: [...LAKES.map(l => ({ n: l.n, y: r2(l.y - lo), p: f(lakePoly(l)) })), ...SW, { n: 'the Sound', y: r2(-lo), p: f(sea), deep: true, tide: 1 }],
  open: open.map(o => ({ ...o, p: f(o.p) })), jumps, berms, banks, biomes, rocks: [], trees: PLANTED, places, credit: `${NAME}: made up.`,
};
writeFileSync(new URL('../src/homespoke.js', import.meta.url), '// Generated by tools/build_homespoke.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
// The story's table, for whoever writes src/second/places.js: `node tools/build_homespoke.mjs places FILE`
if (process.argv[2] === 'places') writeFileSync(process.argv[3], '{\n' + Object.entries(STORY).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
console.log('berms', berms.length, 'banks', banks.length, 'jumps', jumps.length, 'planted', PLANTED.length, 'lowest', r1(lo));
