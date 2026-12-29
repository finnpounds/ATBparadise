// The Eyelets' plan: where everything on the seaplane archipelago lies, before any ground is fitted to it (tools/build_eyelets.mjs builds from it; `node tools/eyelets_plan.mjs out.json`
// writes it for a drawing). Finn, 2026-12-29: "an island that's itself an archipelago, with seaplanes like porco rosso. a harvard style square. some old chainstay charm. and then some
// floating island town as well that you can get to from the seaplanes. passages through the clouds into the sky town. town in the middle of a perpetual weather system with gates.
// and add seaplanes and airplanes and runways and jumping out of plane to parachute." Metres, x east and z south, the sea at 0. The names are Claude's: a headset's parts and tyre valves.
import { writeFileSync } from 'fs';
export const HALF = 1000, D = 180 / Math.PI;
export const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const hash = (i, j) => { let h = Math.imul((i * 374761393 + j * 668265263) ^ 2911, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ss(x - i), v = ss(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };
const hill = (x, z, cx, cz, rx, rz, top, k = 1.15) => { const d = Math.hypot((x - cx) / rx, (z - cz) / rz); return d >= 1 ? 0 : top * ss(1.04 * (1 - d)) ** k; };
// Each island: its middle, its shore as [bearing from east towards south, how far out], how far in from the water it is still beach, and its land above that.
export const ISLANDS = [
  { n: 'Grommet', x: -180, z: 400, beach: 40, sh: [[0, 285], [30, 280], [60, 265], [90, 250], [120, 260], [150, 285], [180, 290], [210, 280], [232, 268], [246, 215], [256, 92], [270, 74], [284, 92], [296, 220], [312, 285], [335, 295], [360, 285]],
    y: (x, z) => smax(smax(5 + 1.2 * noise(x / 60, z / 60), 4 + hill(x, z, -170, 560, 190, 120, 44), 8), 4 + hill(x, z, -350, 330, 120, 130, 17), 6) },
  { n: 'Long Reach', x: -725, z: 190, beach: 30, sh: [[0, 150], [40, 172], [65, 260], [80, 330], [90, 345], [100, 330], [115, 260], [140, 170], [180, 140], [220, 170], [245, 260], [260, 330], [270, 350], [280, 330], [295, 260], [320, 172], [360, 150]],
    y: (x, z) => 6 + 0.9 * noise(x / 70, z / 70) },
  { n: 'Seatstay', x: 450, z: 480, beach: 36, sh: [[0, 235], [30, 285], [60, 300], [90, 285], [120, 262], [150, 270], [180, 285], [210, 275], [240, 262], [270, 262], [300, 250], [330, 215], [360, 235]],
    y: (x, z) => smax(smax(7 + 2.4 * noise(x / 70, z / 70) + noise(x / 31, z / 31), 6 + hill(x, z, 540, 640, 190, 130, 40), 10), 6 + hill(x, z, 330, 560, 130, 150, 24), 8) },
  { n: 'Little Seatstay', x: 825, z: 355, beach: 24, sh: [[0, 105], [60, 125], [120, 135], [180, 108], [240, 125], [300, 130], [360, 105]], y: (x, z) => smax(6 + noise(x / 40, z / 40), 5 + hill(x, z, 840, 330, 95, 95, 15), 6) },
  { n: 'Crown Race', x: 470, z: -430, beach: 22, sh: [[0, 330], [25, 335], [50, 320], [75, 318], [90, 312], [110, 325], [135, 372], [150, 395], [165, 400], [180, 395], [205, 385], [230, 370], [255, 350], [280, 340], [310, 350], [335, 345], [360, 330]],
    y: (x, z) => smax(smax(smax(9 + 3 * noise(x / 80, z / 80), 6 + hill(x, z, 545, -455, 300, 270, 158) * (1 + 0.1 * noise(x / 50, z / 50)), 14), 6 + hill(x, z, 640, -590, 180, 150, 84), 12), 5 + 58 * Math.exp(-(((Math.hypot((x - 225) / 1, (z + 385) / 1.35) - 132) / 40) ** 2)), 12) },
  { n: 'Spacer Island', x: 455, z: 45, beach: 16, sh: [[0, 72], [90, 62], [180, 78], [270, 60], [360, 72]], y: (x, z) => 6 + hill(x, z, 455, 45, 60, 55, 9) },
  { n: 'Lantern Rock', x: 60, z: 30, beach: 8, sh: [[0, 40], [90, 34], [180, 42], [270, 36], [360, 40]], y: (x, z) => 4 + hill(x, z, 60, 30, 42, 40, 13) },
  { n: 'Shim', x: 130, z: 800, beach: 45, sh: [[0, 120], [60, 80], [120, 78], [180, 130], [240, 76], [300, 74], [360, 120]], y: (x, z) => 2.6 + hill(x, z, 130, 800, 90, 50, 3) },
];
export const shoreOf = (I, a) => { const v = ((a % 360) + 360) % 360; let i = 1; while (I.sh[i][0] < v) i++; const [a0, r0] = I.sh[i - 1], [a1, r1] = I.sh[i], R = mix(r0, r1, ss((v - a0) / (a1 - a0))); return R * (1 + 0.045 * noise(v / 11 + I.x, 3) * Math.min(1, Math.min(v, 360 - v) / 15)); };
// Star Nut Cove: a lagoon inside Crown Race with cliffs all round it, and one way in from the sea.
export const COVE = { x: 225, z: -385, rx: 82, rz: 128, mouth: [[205, -270], [120, -150]], half: 34 };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const coveD = (x, z) => Math.min((Math.hypot((x - COVE.x) / COVE.rx, (z - COVE.z) / COVE.rz) - 1) * 82, segD(x, z, ...COVE.mouth) - COVE.half);   // metres out from its water
// How far in from the sea, over all the islands (negative: out at sea), and on which.
export function inland(x, z) { let m = -1e9, w = null; for (const I of ISLANDS) { const d = shoreOf(I, Math.atan2(z - I.z, x - I.x) * D) - Math.hypot(x - I.x, z - I.z); if (d > m) [m, w] = [d, I]; } const c = coveD(x, z); return [w.n === 'Crown Race' ? Math.min(m, c) : m, w, c]; }
// The town in the sky: level land SKY.y up, its rim a ring. Everything under it is sea, and what holds it up is a rock that hangs from it.
export const SKY = { n: 'Topcap', x: -470, z: -520, y: 262, sh: [[0, 178], [40, 205], [80, 188], [120, 200], [160, 172], [200, 196], [240, 210], [280, 186], [320, 200], [360, 178]], storm: { r: 330, wide: 95, low: 150, high: 420 } };
export const skyR = a => { const v = ((a % 360) + 360) % 360; let i = 1; while (SKY.sh[i][0] < v) i++; return mix(SKY.sh[i - 1][1], SKY.sh[i][1], ss((v - SKY.sh[i - 1][0]) / (SKY.sh[i][0] - SKY.sh[i - 1][0]))); };
export const skyIn = (x, z) => skyR(Math.atan2(z - SKY.z, x - SKY.x) * D) - Math.hypot(x - SKY.x, z - SKY.z);   // metres in from its edge
// The four ways through the weather, one a side, each by its bearing from the town's middle (from east towards south). The story opens them one at a time.
export const GATES = [{ n: 'Woods Gate', a: 270 }, { n: 'Presta Gate', a: 0 }, { n: 'Schrader Gate', a: 90 }, { n: 'Tubeless Gate', a: 180 }].map(g => ({ ...g, x: SKY.x + Math.cos(g.a / D) * SKY.storm.r, z: SKY.z + Math.sin(g.a / D) * SKY.storm.r, y: SKY.y + 26 }));
export function base(x, z) {
  const s = skyIn(x, z); if (s > -24) return SKY.y + 1.4 * noise(x / 60, z / 60) * ss(s / 40) + hill(x, z, -560, -600, 90, 80, 16);
  const [d, I, c] = inland(x, z);
  if (d < 0) return Math.max(-9, d * 0.12 - 0.3);
  const near = I.n === 'Crown Race' && c < d + 0.5, b = near ? 9 : I.beach;                         // round the cove the rock goes straight up
  return mix(0.35, I.y(x, z), ss((d - (near ? 0 : 5)) / b));
}
export const LAKES = [
  { n: 'Cloud Tarn', x: -452, z: -428, rx: 108, rz: 36, k: 0.6, y: SKY.y - 0.6, bed: 10, deep: 2.6 },
  { n: 'Race Pond', x: 455, z: 470, rx: 62, rz: 40, k: 2.1, y: 6.2, bed: 9, deep: 2.2 },
];
export const RUNWAYS = [
  { n: 'Long Reach', a: [-725, -95], b: [-725, 475], w: 9, y: 7 },
  { n: 'Topcap', a: [-610, -574], b: [-350, -602], w: 10, y: SKY.y + 1 },
];
export const BRIDGES = [
  ['Rope Walk Bridge', [60, 440], [215, 465], 'span'], ['Windsock Bridge', [-430, 390], [-620, 330], 'boardwalk'], ['Little Seatstay Bridge', [650, 430], [745, 385], 'covered'],
  ['Lower Spacer', [455, 255], [455, 85], 'span'], ['Upper Spacer', [455, 5], [462, -150], 'span'],
];
// One big thing in the middle of the sky town, to be seen whole from any side of it: a brass tyre valve as tall as a church.
export const VALVE = { x: -470, z: -528, tall: 34 };
export const LIFTS = [{ n: 'Crown Chair', from: [560, -170], to: [545, -440], top: 'Crown Race' }];
export const SEASTACKS = [[250, -60, 13, 38], [292, -96, 9, 27], [215, -100, 8, 22], [-160, 20, 9, 24], [-205, -20, 12, 33], [905, -20, 13, 34], [865, -60, 9, 20]];   // The Spacers: x, z, how wide, how tall
// n name, k kind, w half width, g the steepest it may be, v the points it goes through (a name: the next point is on that way).
export const WAYS = [
  { n: 'Quay Street', k: 'road', w: 3, v: [[-330, 215], [-296, 262], [-272, 318], [-240, 344], [-180, 350], [-120, 344], [-88, 318], [-66, 262], [-30, 215]] },
  { n: 'Brass Avenue', k: 'road', w: 3, v: ['Quay Street', [-180, 350], [-180, 400], [-180, 452], [-160, 500], [-110, 520], [-40, 500], [10, 450], [50, 438]] },
  { n: 'Ferrule Street', k: 'road', w: 2.6, v: ['Brass Avenue', [-180, 420], [-250, 420], [-320, 432], [-380, 410], [-425, 392]] },
  { n: 'Bow Street', k: 'road', w: 2.6, v: ['Quay Street', [-250, 338], [-290, 370], [-300, 400], 'Ferrule Street', [-292, 426]] },
  { n: 'Arrow Street', k: 'road', w: 2.6, v: ['Quay Street', [-110, 340], [-72, 372], [-56, 420], [-52, 460], 'Brass Avenue', [-50, 503]] },
  { n: 'Seatstay Road', k: 'gravel', w: 1.9, v: [[218, 466], [280, 452], [340, 410], [400, 392], [470, 398], [540, 420], [600, 440], [648, 432]] },
  { n: 'Spacer Road', k: 'gravel', w: 1.9, v: ['Seatstay Road', [440, 394], [448, 330], [455, 262]] },
  { n: 'Runway Road', k: 'gravel', w: 1.9, v: [[-624, 330], [-664, 310], [-690, 250], [-690, 100], [-690, -20]] },
  { n: 'Wicket Hill', k: 'gravel', w: 1.8, v: ['Brass Avenue', [-140, 512], [-160, 560], [-210, 570], [-250, 530], [-310, 520], [-370, 480], 'Ferrule Street', [-380, 412]] },
  { n: 'Quick Link', k: 'dirt', w: 1.4, v: ['Wicket Hill', [-176, 566], [-130, 590], [-70, 570], [-20, 540], [30, 490], 'Brass Avenue', [22, 446]] },
  { n: 'Backing Plate', k: 'dirt', w: 1.4, v: ['Wicket Hill', [-230, 556], [-260, 600], [-330, 580], [-400, 520], [-440, 450], 'Ferrule Street', [-420, 396]] },
  { n: 'Millrace', k: 'dirt', w: 1.4, v: ['Seatstay Road', [330, 416], [300, 480], [330, 560], [390, 580], [430, 540], [500, 540], [560, 570], [620, 540], [630, 490], 'Seatstay Road', [600, 440]] },
  { n: 'Dropout Loop', k: 'dirt', w: 1.4, v: ['Millrace', [330, 560], [330, 640], [400, 700], [470, 720], [540, 680], [610, 640], [640, 590], 'Millrace', [600, 556]] },
  { n: 'Orchard Way', k: 'gravel', w: 1.7, v: [[748, 383], [790, 360], [840, 380], [870, 330], [830, 280], [785, 310], [790, 356]] },
  { n: 'Crown Road', k: 'gravel', w: 1.9, v: [[462, -154], [500, -160], [560, -156], [640, -190], [720, -250], [756, -340], [740, -430], [690, -500], [620, -540], [560, -520], [548, -462]] },
  { n: 'Knurled', k: 'dirt', w: 2, v: [[535, -440], [470, -430], [430, -380], [480, -350], [500, -310], [440, -290], [420, -240], [480, -220], [530, -200], 'Crown Road', [540, -158]] },
  { n: 'Ball and Cup', k: 'dirt', w: 2, v: [[560, -440], [620, -420], [660, -370], [610, -340], [600, -300], [650, -270], [620, -230], [590, -200], 'Crown Road', [596, -166]] },
  { n: 'Star Nut Rim', k: 'dirt', w: 1.5, v: ['Crown Road', [500, -160], [430, -180], [370, -230], [355, -330], [368, -440], [330, -540], [240, -590], [150, -560], [92, -470], [88, -380]] },
  { n: 'The Long Way Down', k: 'dirt', w: 1.5, v: ['Crown Road', [700, -490], [720, -580], [660, -660], [560, -700], [450, -690], [380, -620], 'Star Nut Rim', [318, -550]] },
  { n: 'The Brim', k: 'road', w: 2.6, v: [[-330, -480], [-318, -560], [-350, -660], [-430, -695], [-520, -688], [-610, -640], [-636, -550], [-622, -460], [-592, -398], [-510, -362], [-420, -360], [-345, -385], [-318, -440], [-330, -480]] },
  { n: 'Updraft Street', k: 'road', w: 2.8, v: ['The Brim', [-628, -500], [-560, -496], [-480, -494], [-400, -498], 'The Brim', [-330, -490]] },
  { n: 'Lapse Lane', k: 'dirt', w: 1.4, v: ['Updraft Street', [-470, -494], [-452, -470], [-400, -466], [-350, -470], 'The Brim', [-330, -478]] },
];
if (process.argv[1]?.endsWith('eyelets_plan.mjs')) {
  const S = 5, n = 2 * HALF / S + 1, H = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H.push(+base(i * S - HALF, j * S - HALF).toFixed(1));
  const ring = (I, f) => Array.from({ length: 180 }, (_, k) => { const a = k * 2 / D, r = f(k * 2); return [I.x + Math.cos(a) * r, I.z + Math.sin(a) * r]; });
  writeFileSync(process.argv[2] ?? '/tmp/w/eyelets.json', JSON.stringify({ HALF, S, n, H, isles: ISLANDS.map(I => ({ n: I.n, x: I.x, z: I.z, p: ring(I, a => shoreOf(I, a)) })), sky: { ...SKY, p: ring(SKY, skyR) }, GATES, COVE, LAKES, RUNWAYS, BRIDGES, LIFTS, SEASTACKS, WAYS }));
}
