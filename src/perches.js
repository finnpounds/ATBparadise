// Brake levers and trigger shifters, each with a body of its own (Finn, 2026-12-28: "trigger shifters and levers could get more detail and differentiation too"). Before this every
// lever had one body and every trigger two paddles off one mold. Here is a list of what each is made of, in millimetres, and the two makers that build it; a groupset's own blade,
// mark and thumb lever still come from its look (setlooks.js and the rest). All shapes are our own.
//
// The frame of both: x runs along the bar, + out to the grip; z is forward, y up; the bar's middle is the origin. A lever pivots at x 6, z 40.
import * as THREE from 'three';
import { turned, box, ball, rod, loft, put, discX, isFine } from './partMesh.js';
import { cut, circle } from './houses.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), mm = pts => pts.map(p => p.map(q => q / 1000)), TAU = Math.PI * 2, turnY = [0, 0, Math.PI / 2];
const DARK = 0x1c1c1e, STEEL = 0x8d9096, BRIGHT = 0xd8dbe0, GOLD = 0xc2a25c, RED = 0xc23a2b, ORANGE = 0xe8742c;
// A smooth closed outline through a few points.
const flow = (pts, n = isFine() ? 7 : 3) => { const q = new THREE.CatmullRomCurve3(pts.map(([x, z]) => v(x / 1000, 0, z / 1000)), true, 'centripetal'); return q.getPoints(pts.length * n).slice(0, -1).map(p => [p.x, p.z]); };
const head = (g, m, dark, r, x, y, z, up = 0.0016) => { put(g, new THREE.CylinderGeometry(r * 0.92, r, up, isFine() ? 18 : 8), m, [x, y + up / 2, z]); if (isFine()) put(g, new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.0006, 6), dark, [x, y + up, z]); };

// ---- brake levers ----
// body: its outline from above (smooth, or cut with corners if `sharp`), or a list of [z, width, height] to loft; top, deep: where its top is and how thick. clamp: 'band' round the bar with a bolt under it,
// 'plate' (a face plate and two bolts in front), 'strap' (thin, one bolt). windows: cut through the body. ribs: lines across it. barrel: [length, radius, color, how: 'knurl' | 'fins' | 'cap'].
// tank: a hydraulic lever's reservoir: 'box', 'bulb', 'slash', 'inline' (none but the cylinder), 'drum'. pivot: the bolt's color.
// blade: reach (m, out along the bar), bow (how far it swings forward), hook (its end coming back out), drop; rows [t, width, thickness] for the ones whose look has no blade.
export const LEVERS = {
  air: { body: [[-7, 7], [7, 7], [9, 20], [12, 40], [6, 47], [0, 42], [-6, 22]], deep: 8, top: 8, clamp: 'strap', holes: [[0.6, 14.5, 3], [2.2, 22.6, 3.4], [4.4, 30.6, 2.7]], barrel: [13, 4.6, BRIGHT, 'knurl'], pivot: BRIGHT, blade: { reach: 0.112, bow: 0.024 } },
  kite: { sharp: 1, body: [[-6, 7], [8, 7], [15, 26], [13, 41], [5, 49], [-3, 40], [-12, 24]], deep: 13, top: 9, clamp: 'plate', holes: [[1, 23, 'kite']], barrel: [14, 4.6, 'accent', 'fins'], pivot: 'accent', blade: { reach: 0.1, bow: 0.02, hook: 0.004 } },
  swann: { loft: [[8, 15, 12], [15, 11, 10], [23, 9, 9], [31, 13, 12], [39, 18, 15], [46, 13, 11], [49, 5, 5]], clamp: 'strap', barrel: [15, 4, BRIGHT, 'cap'], pivot: BRIGHT, rings: [[15, 6.4], [23, 5.4]], blade: { reach: 0.112, bow: 0.026 } },
  rowlock: { sharp: 1, body: [[-10, 7], [10, 7], [10, 15], [6, 19], [13, 33], [13, 45], [-1, 45], [-3, 34], [-6, 19], [-10, 15]], deep: 12, top: 8, clamp: 'plate', barrel: [18, 5.8, BRIGHT, 'knurl'], pivot: BRIGHT, big: 1.5, blade: { reach: 0.104, bow: 0.017, hook: 0.004 } },
  pewter: { body: [[-9, 6], [10, 6], [15, 22], [14, 40], [6, 48], [-3, 42], [-13, 27]], deep: 16, inset: [[-5, 13], [6, 12], [10, 24], [8, 33], [1, 35], [-7, 25]], insetColor: 0xaab4c0, barrel: [16, 5, DARK, 'knurl'], pivot: BRIGHT, blade: { reach: 0.086, bow: 0.021, hook: 0.006 } },
  serow: { body: [[-10, 6], [10, 6], [13, 20], [12, 40], [6, 47], [0, 41], [-11, 26]], deep: 17, top: 14, clamp: 'strap', barrel: [12, 4.2, 0x3a3d43, 'cap'], pivot: 0x3a3d43, blade: { reach: 0.114, bow: 0.03 } },
  serow86: { body: [[-10, 6], [10, 6], [13, 20], [13, 41], [6, 48], [-1, 42], [-12, 27]], deep: 17, top: 14, barrel: [16, 5, GOLD, 'knurl'], pivot: GOLD, blade: { reach: 0.1, bow: 0.024, hook: 0.003 } },
  landslide: { sharp: 1, body: [[-26, 12], [4, 9], [15, 27], [14, 42], [5, 48], [-4, 38], [-27, 25]], deep: 13, top: 7, tank: 'slash', pivot: ORANGE, blade: { reach: 0.082, bow: 0.014, hook: 0.01 } },
  rain03: { body: [[-9, 7], [9, 7], [14, 24], [13, 41], [6, 48], [-3, 42], [-14, 27]], deep: 14, top: 9, tank: 'bulb', pivot: BRIGHT, blade: { reach: 0.092, bow: 0.02, hook: 0.004 } },
  rain19: { sharp: 1, body: [[-30, 15], [2, 10], [13, 25], [13, 41], [6, 47], [-3, 40], [-9, 29], [-30, 26]], deep: 12, top: 7, clamp: 'hinge', tank: 'inline', pivot: 0x8796a6, dimples: 1, blade: { reach: 0.08, bow: 0.013, hook: 0.009 } },
  scree: { sharp: 1, body: [[-11, 6], [11, 6], [16, 18], [16, 38], [9, 47], [0, 47], [-14, 30], [-14, 14]], deep: 18, top: 14, ribs: [[31, 7], [35, 7], [39, 6]], barrel: [15, 5.6, DARK, 'fins'], pivot: 0x3a3c42, blade: { reach: 0.094, bow: 0.022 } },
  cavalcata: { body: [[-8, 6], [9, 6], [12, 16], [16, 34], [10, 48], [0, 44], [-9, 24]], deep: 17, top: 14, clamp: 'strap', barrel: [18, 3.9, BRIGHT, 'cap'], pivot: BRIGHT, blade: { reach: 0.108, bow: 0.028, hook: 0.004 } },
  kogarashi: { sharp: 1, body: [[-10, 6], [10, 6], [14, 16], [14, 36], [8, 47], [1, 47], [-5, 38], [-13, 28], [-13, 15]], deep: 15, top: 11, barrel: [17, 5.4, BRIGHT, 'fins'], pivot: 'accent', side: 1, blade: { reach: 0.096, bow: 0.019, hook: 0.003 } },
  tsubame: { body: [[-6, 6], [7, 6], [8, 18], [13, 38], [6, 46], [1, 40], [-7, 20]], deep: 14, top: 14, clamp: 'strap', barrel: [13, 3.8, GOLD, 'cap'], pivot: GOLD, blade: { reach: 0.116, bow: 0.032 } },
  enamel: { loft: [[7, 17, 14], [16, 21, 18], [27, 23, 20], [37, 20, 17], [45, 12, 11], [48, 4, 4]], barrel: [13, 5, 0x5fb5ad, 'cap'], pivot: 0x5fb5ad, blade: { reach: 0.1, bow: 0.024 } },
  dusk: { sharp: 1, body: [[-11, 6], [11, 6], [11, 14], [14, 14], [14, 39], [9, 47], [0, 47], [-4, 40], [-13, 30], [-13, 14], [-11, 14]], deep: 15, top: 9, clamp: 'plate', step: [[-9, 17], [10, 17], [10, 37], [6, 42], [2, 42], [-9, 28]], ribs: [[20, 7], [24, 7], [28, 6.5]], barrel: [17, 5.4, BRIGHT, 'fins'], pivot: BRIGHT, blade: { reach: 0.092, bow: 0.016, hook: 0.005 } },
  grit: { body: [[-8, 7], [8, 7], [14, 22], [14, 40], [6, 48], [-3, 41], [-10, 27]], deep: 12, top: 7, clamp: 'hinge', tank: 'drum', pivot: BRIGHT, dimples: 0, blade: { reach: 0.088, bow: 0.016, hook: 0.007 } },
  plenty: { sharp: 1, body: [[-11, 6], [12, 6], [14, 9], [14, 42], [10, 47], [2, 47], [-11, 33]], deep: 17, top: 14, barrel: [13, 5, 0x4a4c51, 'knurl'], pivot: 0x4a4c51, blade: { reach: 0.1, bow: 0.021 } },
  headway: { body: [[-9, 7], [9, 7], [15, 22], [14, 40], [6, 49], [-3, 42], [-12, 27]], deep: 14, top: 8, tank: 'pod', clamp: 'hinge', pivot: 0x9a7749, blade: { reach: 0.086, bow: 0.016, hook: 0.005 } },
  leaf: { loft: [[7, 13, 11], [14, 10, 9.5], [24, 10, 10], [33, 15, 14], [40, 18.5, 16], [46, 13, 12], [49.5, 5, 5]], clamp: 'strap', rings: [[14, 5.6], [24, 5.7]], barrel: [15, 4.4, 0x59616e, 'cap'], pivot: 0x59616e, blade: { reach: 0.108, bow: 0.026 } },      // a shackle, forged
  // The older ones that were given our makers' names, till their groupsets are redrawn.
  alpine: { body: [[-9, 6], [10, 6], [13, 20], [14, 38], [7, 48], [-1, 43], [-11, 27]], deep: 16, inset: [[-5, 14], [6, 14], [8, 30], [2, 34], [-6, 25]], insetColor: 0x9da2a9, barrel: [15, 4.8, BRIGHT, 'knurl'], blade: { reach: 0.104, bow: 0.024, rows: [[0, 17, 7], [0.4, 12, 6], [1, 11, 5]] } },
  summit: { body: [[-9, 6], [10, 6], [15, 24], [14, 42], [6, 48], [-5, 40], [-14, 26]], deep: 16, holes: [[2, 20, 3.4]], barrel: [16, 5, 0x3a3c42, 'fins'], blade: { reach: 0.086, bow: 0.02, hook: 0.005, rows: [[0, 17, 7], [0.4, 12, 6], [0.9, 13, 6], [1, 10, 5]] } },
  dial: { sharp: 1, body: [[-12, 6], [11, 6], [14, 22], [14, 40], [8, 47], [-1, 45], [-12, 30]], deep: 15, dial: 1, barrel: [14, 5.4, RED, 'fins'], blade: { reach: 0.084, bow: 0.02, hook: 0.004, rows: [[0, 16, 7], [0.3, 11, 6], [1, 12, 5]] } },
  twofinger: { body: [[-8, 6], [9, 6], [12, 22], [13, 40], [6, 47], [-1, 41], [-10, 25]], deep: 13, clamp: 'strap', barrel: [14, 4.6, BRIGHT, 'cap'], blade: { reach: 0.08, bow: 0.026, hook: 0.004, rows: [[0, 15, 6], [0.4, 10, 5], [0.9, 12, 5], [1, 9, 4]] } },
  whoa: { sharp: 1, body: [[-24, 13], [3, 9], [14, 26], [13, 42], [5, 48], [-4, 39], [-24, 27]], deep: 13, top: 8, tank: 'slash', clamp: 'hinge', pivot: BRIGHT, blade: { reach: 0.082, bow: 0.014, hook: 0.008, rows: [[0, 16, 7], [0.4, 10, 6], [0.9, 12, 6], [1, 9, 5]] } },
  halt: { body: [[-22, 14], [2, 9], [14, 24], [13, 41], [6, 48], [-5, 41], [-22, 30]], deep: 15, top: 9, tank: 'inline', pivot: 0xd8d23a, blade: { reach: 0.084, bow: 0.015, hook: 0.006, rows: [[0, 15, 7], [0.4, 11, 6], [1, 11, 6]] } },
  giveover: { sharp: 1, body: [[-9, 7], [8, 7], [14, 22], [14, 41], [6, 48], [-3, 41], [-12, 28]], deep: 13, top: 8, tank: 'drum', clamp: 'hinge', pivot: BRIGHT, blade: { reach: 0.086, bow: 0.016, hook: 0.007, rows: [[0, 16, 7], [0.4, 11, 6], [0.9, 12, 6], [1, 9, 5]] } },
  alpine2: { body: [[-9, 7], [9, 7], [14, 24], [13, 41], [6, 48], [-4, 41], [-14, 27]], deep: 13, top: 8, tank: 'box', clamp: 'hinge', pivot: BRIGHT, dimples: 1, blade: { reach: 0.086, bow: 0.015, hook: 0.007, rows: [[0, 16, 7], [0.4, 11, 6], [1, 10, 5]] } },
  bailiwick: { sharp: 1, body: [[-26, 14], [2, 9], [14, 24], [14, 41], [6, 48], [-4, 40], [-26, 28]], deep: 14, top: 8, tank: 'bulb', clamp: 'plate', pivot: RED, blade: { reach: 0.084, bow: 0.015, hook: 0.006, rows: [[0, 17, 7], [0.4, 11, 6], [1, 11, 5]] } },
};
const LEVER_OF = {
  'shimano-xt-m732-levers': 'alpine', 'dia-compe-ss5': 'twofinger', 'suntour-xc-pro-levers': 'kogarashi', 'shimano-xtr-m950-levers': 'summit', 'shimano-lx-m570-levers': 'alpine', 'avid-speed-dial-7': 'dial', 'hayes-mag-levers': 'bailiwick', 'shimano-xt-m755-levers': 'rain03',
  'shimano-mt200-levers': 'alpine2', 'shimano-xt-m8000-levers': 'alpine2', 'shimano-xt-m8100-levers': 'rain19', 'hope-tech-3-levers': 'giveover', 'hope-tech-4-levers': 'grit', 'sram-level-tlm-levers': 'whoa', 'sram-code-rsc-levers': 'whoa', 'sram-maven-levers': 'landslide',
  'magura-mt5-levers': 'halt', 'trp-trail-evo-levers': 'whoa', 'hayes-dominion-levers': 'bailiwick', 'dia-compe-ss7': 'twofinger',
};
export const leverSpec = part => LEVERS[part.house] ?? (part.by ? LEVERS[LEVER_OF[part.base ?? part.looks ?? part.id]] : null);
// Where the blade runs: t 0 at the pivot, 1 at the tip.
export const bladeAt = (s, long) => { const b = s.blade, reach = b.reach * (long ? 0.86 : 1), h = b.hook ?? 0; return t => v(0.006 + reach * t, -0.004 - 0.018 * t * t, 0.04 + b.bow * Math.sin(Math.PI * t * 0.8) - 0.004 * t + h * Math.max(0, (t - 0.7) / 0.3) ** 2); };
export function perch(g, s, { M, part, c }) {
  const f = isFine(), dark = M(DARK), steel = M(STEEL), bright = M(BRIGHT), col = k => M(k === 'accent' ? part.accent ?? RED : k ?? BRIGHT), top = (s.top ?? 12) / 1000, deep = (s.deep ?? 14) / 1000, mid = top - deep / 2, wide = s.clamp === 'strap' ? 0.0045 : 0.0068;
  turned(g, c, [[-wide, 0.0113], [-wide, 0.0134], [-wide + 0.001, 0.0142], [wide - 0.001, 0.0142], [wide, 0.0134], [wide, 0.0113]], [0, 0, 0], f ? 28 : 14);
  if (s.clamp === 'plate' || s.clamp === 'hinge') {                     // a cap over the back of the bar, a line where it meets the rest, and its bolts
    for (const e of [-1, 1]) { box(g, c, [wide * 2, 0.006, 0.008], [0, e * 0.0152, 0]); box(g, dark, [wide * 2 + 0.0004, 0.0064, 0.0008], [0, e * 0.0152, 0]); }
    for (const e of s.clamp === 'plate' ? [-1, 1] : [1]) rod(g, bright, 0.0026, v(0, e * 0.0152, -0.0036), v(0, e * 0.0152, -0.0062), 10);
  } else { box(g, c, [wide * 1.8, 0.0085, 0.013], [0, -0.0165, 0.003]); box(g, dark, [wide * 1.84, 0.0088, 0.0011], [0, -0.0165, 0.0035]); rod(g, bright, 0.0032, v(0, -0.017, -0.0036), v(0, -0.017, -0.0064), 12); rod(g, dark, 0.0016, v(0, -0.017, -0.0063), v(0, -0.017, -0.0067), 6); }
  if (s.loft) loft(g, c, s.loft.map(([z, w, h]) => [v((z - 8) * 0.00012, 0.001, z / 1000), w / 1000, h / 1000]), v(1, 0, 0), 2.2, f ? 22 : 10, 0.4);
  else {
    const out = s.sharp ? mm(s.body) : flow(s.body), pit = (s.holes ?? []).map(([x, z, r]) => r === 'kite' ? mm([[x, z - 9], [x + 4.4, z - 2], [x, z + 9], [x - 4.4, z - 2]]) : circle(x / 1000, z / 1000, r / 1000, f ? 18 : 8));
    cut(g, c, out, deep, s.sharp ? 0.0014 : s.holes ? 0.0012 : Math.min(0.0044, deep * 0.32), 'xz', [0, mid, 0], pit, s.sharp ? 1 : 4);
    if (s.holes?.some(h => h[2] === 'kite')) for (const p of pit) cut(g, col('accent'), p, deep - 0.005, 0.0002, 'xz', [0, mid, 0]);
    if (s.inset && f) { cut(g, dark, flow(s.inset.map(([x, z]) => [x * 1.1, z + (z - 23) * 0.08])), 0.0006, 0.0002, 'xz', [0, top, 0]); cut(g, M(s.insetColor), flow(s.inset), 0.0012, 0.0005, 'xz', [0, top + 0.0002, 0]); }
    if (s.step) cut(g, c, mm(s.step), 0.0034, 0.0005, 'xz', [0, top + 0.0008, 0]);
    if (s.ribs && f) for (const [z, w] of s.ribs) box(g, dark, [w * 0.0018, 0.0006, 0.0014], [0.001, top + (s.step ? 0.0024 : 0.0001), z / 1000]);
    if (s.side && f) for (const [x, z] of [[-0.0075, 0.02], [0.0088, 0.014]]) head(g, col('accent'), dark, 0.0022, x, top, z, 0.001);
  }
  if (s.rings) for (const [z, r] of s.rings) turned(g, c, [[-0.001, 0.003], [-0.001, r / 1000], [0, r / 1000 + 0.0007], [0.001, r / 1000], [0.001, 0.003]], [0.0005, 0.001, z / 1000], f ? 24 : 12, [0, -Math.PI / 2, 0]);
  // the pivot, right through
  const py = s.loft ? 0.0088 : top; rod(g, steel, 0.0042, v(0.006, (s.loft ? -0.0075 : top - deep) - 0.0012, 0.04), v(0.006, py, 0.04), 12); head(g, col(s.pivot), dark, 0.0046 * (s.big ? 1.25 : 1), 0.006, py, 0.04, 0.0016);
  if (part.hose) tank(g, s, { M, part, c, f, top, dark, steel, bright });
  else {
    const [l, r, color, how] = s.barrel ?? [14, 4.8, BRIGHT, 'knurl'], a = v(-0.005, mid, 0.031), d = v(-0.8, 0.28, -0.42).normalize(), on = k => a.clone().addScaledVector(d, k), L = l / 1000, R = r / 1000, m = col(color);
    rod(g, steel, 0.0032, a, on(0.007 + L), 10);
    rod(g, bright, R * 1.05, on(0.0065), on(0.0085), f ? 6 : 6);                                                   // the locknut
    if (how === 'cap') { rod(g, m, R * 0.8, on(0.009), on(0.007 + L * 0.8), f ? 18 : 8); rod(g, m, R, on(0.0095), on(0.0125), f ? 18 : 8); }
    else { rod(g, m, R * (how === 'fins' ? 0.72 : 0.9), on(0.009), on(0.007 + L), f ? 18 : 8); const n = how === 'fins' ? 4 : 7; if (f) for (let i = 0; i < n; i++) { const x = 0.0095 + (L - 0.0035) * i / (n - 1); rod(g, m, R, on(x), on(x + (how === 'fins' ? 0.0013 : 0.0008)), how === 'fins' ? 18 : 12); } }
  }
  rod(g, steel, 0.0015, v(0.011, -0.003, 0.03), v(0.0185, -0.003, 0.0295), 6);                                        // the reach screw
  if (s.dial) { put(g, new THREE.CylinderGeometry(0.0078, 0.0078, 0.004, f ? 24 : 10), M(RED), [-0.0035, top + 0.0012, 0.0215]); if (f) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; box(g, dark, [0.0008, 0.0042, 0.0014], [-0.0035 + Math.cos(a) * 0.0077, top + 0.0013, 0.0215 + Math.sin(a) * 0.0077], [0, -a, 0]); } }
}
// A hydraulic lever's cylinder lies along the bar in front of it, inboard; the reservoir is on it.
function tank(g, s, { M, part, c, f, top, dark, steel, bright }) {
  const z = 0.0205, y = 0.004, turnB = (rows, at) => turned(g, c, rows, at, f ? 26 : 12);
  const lid = (pts, h, m = dark, lift = 0) => { cut(g, c, pts, h, 0.0012, 'xz', [0, y + 0.005 + h / 2, 0], [], 2); const cx = pts.reduce((n, p) => n + p[0], 0) / pts.length, cz = pts.reduce((n, p) => n + p[1], 0) / pts.length; cut(g, m, pts.map(([a, b]) => [cx + (a - cx) * 0.86, cz + (b - cz) * 0.8]), 0.002, 0.0006, 'xz', [0, y + 0.005 + h + 0.0005 + lift, 0], [], 1); return [cx, cz, y + 0.0062 + h]; };
  const len = s.tank === 'inline' ? 0.047 : 0.036;
  turnB([[-len, 0.003], [-len + 0.0004, 0.0062], [-len + 0.003, 0.0072], [0.0025, 0.0076], [0.0045, 0.0062], [0.0048, 0]], [0, y, z]);
  if (s.tank === 'box') { const [cx, cz, h] = lid(mm([[-23, 10], [7, 10], [9, 13], [9, 27], [6, 30], [-22, 30], [-25, 27], [-25, 13]]), 0.007); for (const e of [-1, 1]) head(g, bright, dark, 0.0018, cx + e * 0.0125, h, cz, 0.0006); }
  if (s.tank === 'slash') { const [cx, , h] = lid(mm([[-31, 13], [-4, 10], [9, 21], [4, 31], [-24, 31]]), 0.006); cut(g, M(part.accent ?? 0x4a4c51), mm([[-19, 14], [-15, 13.6], [-9, 27.4], [-13, 27.6]]), 0.0008, 0.0002, 'xz', [0, h + 0.0002, 0]); head(g, bright, dark, 0.0017, cx + 0.0095, h, 0.0235, 0.0006); }
  if (s.tank === 'bulb') { ball(g, c, 0.5, [-0.011, y + 0.009, 0.0215], f ? 24 : 10).scale.set(0.034, 0.018, 0.024); const o = put(g, new THREE.CylinderGeometry(0.5, 0.5, 0.0022, f ? 32 : 12), M(0x3a4048), [-0.011, y + 0.0172, 0.0215]); o.scale.set(0.022, 1, 0.0145); for (const e of [-1, 1]) head(g, bright, dark, 0.0015, -0.011 + e * 0.0078, y + 0.0183, 0.0215, 0.0005); }
  if (s.tank === 'pod') { turnB([[-0.031, 0.0074], [-0.026, 0.0104], [-0.016, 0.0122], [-0.006, 0.0118], [0.004, 0.009], [0.0095, 0.0045], [0.0105, 0]], [0, y + 0.0035, z]); turned(g, M(0x9a7749), [[-0.0338, 0.0064], [-0.0326, 0.0078], [-0.0312, 0.0078], [-0.0304, 0.0064]], [0, y + 0.002, z], f ? 26 : 12); }
  if (s.tank === 'inline') { for (const x of [-0.041, -0.0365]) turnB([[x, 0.0072], [x, 0.0084], [x + 0.0016, 0.0084], [x + 0.0016, 0.0072]], [0, y, z]); if (f) { cut(g, dark, mm([[-33, 16.4], [-9, 16.4], [-6, 20.5], [-9, 24.6], [-33, 24.6], [-35, 20.5]]), 0.0024, 0.0006, 'xz', [0, y + 0.0074, 0]); head(g, bright, dark, 0.0015, -0.03, y + 0.0086, z, 0.0004); } }
  if (s.tank === 'drum') {
    const at = [-0.011, 0, 0.0225]; put(g, new THREE.CylinderGeometry(0.0138, 0.0142, 0.0085, f ? 34 : 14), c, [at[0], y + 0.0092, at[2]]); put(g, new THREE.CylinderGeometry(0.0132, 0.0138, 0.0012, f ? 34 : 14), c, [at[0], y + 0.014, at[2]]);
    if (f) { for (const r of [0.0086, 0.0062, 0.0038]) put(g, new THREE.TorusGeometry(r, 0.0004, 5, 30), bright, [at[0], y + 0.0147, at[2]], [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; head(g, bright, dark, 0.0012, at[0] + Math.cos(a) * 0.011, y + 0.0146, at[2] + Math.sin(a) * 0.011, 0.0004); } }
  }
  const e = v(-len, y, z); rod(g, bright, 0.0036, e, v(-len - 0.003, y, z), 6); rod(g, steel, 0.0044, v(-len - 0.003, y, z), v(-len - 0.007, y, z), 6);                                             // the nut where the hose goes in
}
export function ownBlade(g, s, { M, part, c, at }) {                     // for the ones with no groupset to draw it
  const rows = (s.blade.rows ?? [[0, 17, 7], [0.4, 11, 6], [0.9, 12.5, 6], [1, 9, 5]]).map(([t, w, h]) => [t, w / 1000, h / 1000]); smoothRows(g, c, at, rows); ball(g, c, rows.at(-1)[1] * 0.5, at(1).toArray(), 12).scale.y = 0.6;
  if (s.dimples && isFine()) dimples(g, M, at, 5);
}
export const dimples = (g, M, at, n, from = 0.5) => { for (let i = 0; i < n; i++) { const p = at(from + i * 0.07); put(g, new THREE.CylinderGeometry(0.0016, 0.0016, 0.0062, 10), M(0x111214), [p.x, p.y, p.z]); } };
export function smoothRows(g, m, at, rows, n = isFine() ? 20 : 7) {
  const R = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = Math.max(1, rows.findIndex(q => q[0] >= t)), a = rows[k - 1], b = rows[k], u = (t - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); return [at(t), a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; });
  return loft(g, m, R, v(0, 0, 1), 2.3, isFine() ? 14 : 8, 0.5);
}

// ---- trigger shifters ----
// body: the case from above, ahead of the bar where you see it; open: windows right through; lid: the cover's color, lidShape its outline (else the body's, drawn in); eye: a gear window, 'arc', 'slit', 'round' or
// 'strip'; ribs across the lid; stripe in the accent; rings turned in it. thumb, finger: the two levers: 'spoon', 'peg', 'loop', 'blade', 'pad' (with grip lines). both: both are for the thumb. barrel as a lever's.
export const TRIGGERS = {
  headway: { body: [[-19, 20], [-12, 8], [2, 4], [15, 9], [20, 20], [12, 34], [-2, 40], [-14, 33]], thumb: 'oar', finger: 'oar', color2: 0x9a7749, barrel: [13, 4.4, 0x9a7749, 'cap'] },
  lace: { body: [[-17, 9], [-8, 5], [13, 6], [18, 18], [13, 36], [0, 40], [-14, 32]], sharp: 1, open: [[[-11, 12], [8, 10], [-7, 25]], [[11, 14], [12, 28], [-1, 26]], [[-8, 30], [7, 32], [0, 36.5]]], thumb: 'loop', finger: 'loop', barrel: [15, 4.6, BRIGHT, 'fins'] },
  pewter: { body: [[-18, 14], [-8, 5], [10, 5], [19, 16], [16, 33], [1, 42], [-14, 33]], lid: 0xaab4c0, lidShape: [[-13, 16], [-5, 10], [8, 10], [14, 18], [11, 29], [1, 35], [-10, 29]], eye: 'arc', thumb: 'spoon', finger: 'spoon', barrel: [16, 5, DARK, 'knurl'] },
  rain03: { body: [[-21, 12], [-6, 6], [13, 8], [20, 20], [8, 32], [-14, 29]], lid: 0x3a4048, eye: 'slit', thumb: 'spoon', finger: 'blade', barrel: [13, 4.4, BRIGHT, 'cap'] },
  rain19: { body: [[-14, 8], [11, 6], [18, 20], [9, 37], [-9, 33], [-17, 20]], sharp: 1, lid: 0x3a4048, ribs: [[16, 13], [20, 14], [24, 13]], thumb: 'pad', finger: 'pad', barrel: [14, 4.8, 0x8796a6, 'knurl'] },
  landslide: { body: [[-20, 10], [6, 5], [19, 13], [15, 28], [4, 39], [-18, 29]], sharp: 1, lid: 0x33353a, stripe: 1, both: 1, thumb: 'blade', finger: 'pad', barrel: [12, 5, ORANGE, 'fins'] },
  grit: { body: null, drum: 17.5, rings: 1, thumb: 'peg', finger: 'peg', barrel: [16, 5.4, BRIGHT, 'fins'] },
  plenty: { body: [[-17, 6], [15, 6], [18, 10], [18, 31], [14, 36], [-14, 36], [-18, 31], [-18, 10]], sharp: 1, dot: 1, thumb: 'pad', finger: 'spoon', color2: 0x4a4c51, barrel: [13, 5, 0x4a4c51, 'knurl'] },
  // The older ones that were given our makers' names.
  click: { body: [[-19, 17], [-8, 5], [10, 5], [19, 18], [13, 37], [-9, 38]], lid: 0x55585e, eye: 'round', thumb: 'pad', finger: 'spoon', barrel: [15, 4.8, BRIGHT, 'knurl'] },
  twoclick: { body: [[-22, 13], [-6, 5], [12, 7], [19, 20], [5, 35], [-15, 31]], lid: 0x4a4d53, eye: 'strip', thumb: 'spoon', finger: 'spoon', barrel: [15, 4.8, DARK, 'knurl'] },
  late: { body: [[-15, 8], [12, 6], [18, 18], [11, 34], [-7, 36], [-17, 24]], lid: 0x33353a, both: 1, ribs: [[18, 11], [21.5, 11]], thumb: 'pad', finger: 'spoon', barrel: [13, 4.6, BRIGHT, 'fins'] },
  field: { body: [[-15, 7], [2, 4], [15, 8], [20, 20], [12, 35], [-6, 38], [-18, 25]], lid: 0x4a5550, lidShape: [[-11, 12], [1, 9], [11, 12], [14.5, 20], [8, 30], [-4, 32.5], [-13, 23.5]], both: 1, thumb: 'pad', finger: 'spoon', barrel: [13, 4.6, BRIGHT, 'fins'] },
  strips: { body: [[-17, 7], [15, 7], [19, 12], [19, 29], [14, 35], [-14, 35], [-19, 30], [-19, 11]], sharp: 1, lid: 0x3b3a36, both: 1, thumb: 'pad', finger: 'spoon', color2: 0xcfc6ae, barrel: [13, 4.6, 0xcfc6ae, 'fins'] },
  pebble: { body: [[-22, 13], [-6, 5], [12, 7], [19, 20], [5, 35], [-15, 31]], lid: 0xdfe4e8, thumb: 'spoon', finger: 'spoon', color2: 0xc9ced5, barrel: [15, 4.8, 0x2f7f92, 'knurl'] },
  ten: { body: [[-16, 7], [15, 7], [18, 22], [10, 35], [-12, 35], [-19, 22]], sharp: 1, lid: 0x46525b, eye: 'slit', both: 1, thumb: 'blade', finger: 'blade', barrel: [13, 4.8, STEEL, 'cap'] },
};
const TRIGGER_OF = { 'shimano-xt-m735-shifters': 'click', 'shimano-xt-m737-shifters': 'click', 'shimano-xt-m739-shifters': 'twoclick', 'shimano-xtr-m900-shifters': 'click', 'shimano-xtr-m950-shifters': 'pewter', 'shimano-xtr-m952-shifters': 'pewter', 'shimano-xt-m750-shifters': 'twoclick', 'shimano-stx-rc-shifters': 'pebble',
  'microshift-advent-x-shifter': 'ten', 'shimano-cues-u6000-shifter': 'strips', 'shimano-deore-m6100-shifter': 'field', 'shimano-deore-m6000-shifters': 'late', 'shimano-xt-m8000-shifters': 'rain03' };
export const triggerSpec = part => !['trigger', 'rapidfire'].includes(part.type) ? null : TRIGGERS[part.house] ?? (part.by ? TRIGGERS[TRIGGER_OF[(part.base ?? part.id).replace(/-front$/, '')]] : null);
const PADDLES = {                                                         // [how far along, how wide, how thick]
  oar: [[0, 9, 5], [0.38, 6.4, 4.4], [0.74, 16, 3], [0.9, 17, 2.4], [1, 9, 1.6]], spoon: [[0, 11, 5], [0.35, 8, 4.4], [0.7, 11.5, 4], [0.88, 16, 4.2], [1, 11, 3]], blade: [[0, 10, 5], [0.4, 8.5, 4.4], [0.85, 11, 3.6], [1, 7, 2.6]], pad: [[0, 11, 5.4], [0.4, 10, 4.6], [0.7, 17, 4.4], [0.94, 18, 4.4], [1, 15, 3]], peg: [[0, 9, 6], [0.5, 6.4, 5.4], [0.7, 6.4, 5.4], [1, 6, 5]], loop: [[0, 10, 4.6], [0.5, 7, 4], [0.62, 7, 3.6]],
};
export function drawTrigger(g, s, { M, part, c, seal }) {
  const f = isFine(), dark = M(DARK), steel = M(STEEL), bright = M(BRIGHT), acc = M(part.accent ?? ORANGE), col = k => M(k), top = -0.0105, low = -0.0265;
  turned(g, c, [[-0.0048, 0.0113], [-0.0048, 0.0132], [-0.0038, 0.014], [0.0038, 0.014], [0.0048, 0.0132], [0.0048, 0.0113]], [0, 0, 0], f ? 26 : 12);
  box(g, c, [0.009, 0.0075, 0.011], [0, -0.0145, -0.004]); rod(g, bright, 0.0027, v(0, -0.0155, -0.009), v(0, -0.0155, -0.0118), 10);
  loft(g, c, [[v(0, -0.0115, 0.003), 0.012, 0.012], [v(0, -0.016, 0.011), 0.02, 0.016]], v(1, 0, 0), 3, 12);
  const out = s.body ? s.sharp ? mm(s.body) : flow(s.body) : circle(0, 0.0215, s.drum / 1000, f ? 36 : 14), cx = out.reduce((n, p) => n + p[0], 0) / out.length, cz = out.reduce((n, p) => n + p[1], 0) / out.length, small = (k, q = out) => q.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
  const open = (s.open ?? []).map(mm);
  cut(g, c, out, top - low, s.sharp ? 0.0018 : 0.0042, 'xz', [0, (top + low) / 2, 0], open, s.sharp ? 2 : 4);
  let y = top;
  if (s.open) { cut(g, steel, small(0.8), 0.002, 0.0002, 'xz', [0, low + 0.003, 0]); for (const [x, z, r] of [[-0.001, 0.021, 0.0062]]) { put(g, new THREE.CylinderGeometry(r, r, 0.006, f ? 20 : 8), M(0xc4a45c), [x, low + 0.006, z]); } }      // the ratchet, seen through it
  if (s.lid != null && f) { const q = s.lidShape ? flow(s.lidShape) : small(0.8); cut(g, dark, small(1.04, q), 0.0008, 0.0002, 'xz', [0, top, 0]); cut(g, col(s.lid), q, 0.0018, 0.0007, 'xz', [0, top + 0.0005, 0], [], 2); y = top + 0.0014; }
  if (s.rings) for (const r of [0.0145, 0.011, 0.0075]) put(g, new THREE.TorusGeometry(r, 0.0005, 6, f ? 40 : 14), bright, [0, top + 0.0004, 0.0215], [Math.PI / 2, 0, 0]);
  if (s.rings) head(g, bright, dark, 0.004, 0, top, 0.0215, 0.0016);
  if (f) {
    if (s.eye === 'arc') { const a0 = Math.PI * 0.16, A = (r, a) => [Math.cos(a) * r, 0.016 + Math.sin(a) * r], n = 14, seg = (r0, r1, a, b) => [...Array.from({ length: n + 1 }, (_, i) => A(r1, a + (b - a) * i / n)), ...Array.from({ length: n + 1 }, (_, i) => A(r0, b + (a - b) * i / n))]; cut(g, bright, seg(0.0066, 0.0136, a0 - 0.1, Math.PI - a0 + 0.1), 0.0008, 0.0002, 'xz', [0, y, 0]); cut(g, dark, seg(0.0076, 0.0126, a0, Math.PI - a0), 0.0008, 0.0002, 'xz', [0, y + 0.0004, 0]); for (let i = 0; i < 8; i++) { const [x, z] = A(0.0114, a0 + (Math.PI - 2 * a0) * (i + 0.5) / 8); box(g, bright, [0.0006, 0.0003, 0.0014], [x, y + 0.001, z], [0, Math.PI / 2 - Math.atan2(z - 0.016, x), 0]); } box(g, acc, [0.0011, 0.0004, 0.0062], [0.0028, y + 0.0011, 0.0246], [0, 0.32, 0]); }
    if (!seal && (s.eye === 'slit' || s.eye === 'strip')) { const w = s.eye === 'slit' ? 0.0095 : 0.0115, z = s.eye === 'slit' ? 0.0235 : 0.026; cut(g, bright, [[-w - 0.001, z - 0.0026], [w + 0.001, z - 0.0026], [w + 0.001, z + 0.0026], [-w - 0.001, z + 0.0026]], 0.0008, 0.0002, 'xz', [-0.001, y, 0]); cut(g, s.eye === 'strip' ? M(0xe6e2d6) : dark, [[-w, z - 0.0017], [w, z - 0.0017], [w, z + 0.0017], [-w, z + 0.0017]], 0.0008, 0.0002, 'xz', [-0.001, y + 0.0004, 0]); box(g, acc, [0.0014, 0.0004, 0.003], [0.003, y + 0.0011, z]); if (s.eye === 'strip') for (let i = 0; i < 8; i++) box(g, dark, [0.0004, 0.0003, 0.0011], [-0.0102 + i * 0.0026, y + 0.0009, z - 0.0009]); }
    if (s.eye === 'round') { put(g, new THREE.CylinderGeometry(0.0082, 0.0086, 0.0016, 28), bright, [0, y + 0.0004, 0.021]); put(g, new THREE.CylinderGeometry(0.007, 0.007, 0.0008, 28), M(0xe6e2d6), [0, y + 0.0013, 0.021]); box(g, acc, [0.0012, 0.0005, 0.0062], [0.0014, y + 0.0019, 0.0235], [0, 0.5, 0]); for (let i = 0; i < 7; i++) { const a = -0.3 + i * 0.62; box(g, dark, [0.0005, 0.0003, 0.0012], [Math.cos(a) * 0.0058, y + 0.0018, 0.021 + Math.sin(a) * 0.0058], [0, Math.PI / 2 - a, 0]); } }
    if (s.ribs && !seal) for (const [z, w] of s.ribs) box(g, dark, [w / 1000, 0.0006, 0.0012], [0, y + 0.0002, z / 1000]);
    if (s.stripe) cut(g, acc, mm([[-11, 9.6], [-7, 9], [5, 32.6], [1, 32]]), 0.0008, 0.0002, 'xz', [0, y + 0.0002, 0]);
    if (s.dot) put(g, new THREE.CylinderGeometry(0.0046, 0.0046, 0.0008, 24), M(0xeadfc6), [0, y + 0.0002, 0.021]);
    seal?.(g, M, y);                                                   // its groupset's own mark on the cover (redone.js)
    for (const [x, z] of seal || s.eye || s.dot || s.rings ? [] : s.body.slice(2, 5).filter((_, i) => i % 2 === 0)) head(g, bright, dark, 0.0015, (cx * 1000 + (x - cx * 1000) * 0.62) / 1000, y, (cz * 1000 + (z - cz * 1000) * 0.62) / 1000, 0.0005);
  }
  // The levers: one behind for the thumb, the other in front for a finger, or also behind and higher up.
  const m2 = s.color2 != null ? M(s.color2) : c, lever = (kind, pts) => {
    const path = new THREE.CatmullRomCurve3(pts.map(p => v(...p.map(q => q / 1000)))), rows = PADDLES[kind], n = f ? 16 : 6, end = rows.at(-1)[0];
    const w = t => { const i = Math.max(1, rows.findIndex(q => q[0] >= t)), a = rows[i - 1], b = rows[i], u = (t - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); return [(a[1] + (b[1] - a[1]) * e) / 1000, (a[2] + (b[2] - a[2]) * e) / 1000]; };
    loft(g, m2, Array.from({ length: n + 1 }, (_, i) => { const t = end * i / n; return [path.getPoint(t), ...w(t)]; }), v(1, 0, 0), kind === 'pad' ? 4 : 2.6, f ? 14 : 8, 0.4);
    const at = t => path.getPoint(t), dir = t => path.getTangent(t), lay = (o, t) => { const d = dir(t); o.quaternion.setFromUnitVectors(v(0, 0, 1), d.z < 0 ? d.negate() : d); };
    if (kind === 'peg') { const a = at(0.62), b = at(1).add(dir(1).multiplyScalar(0.001)); rod(g, bright, 0.0044, a, b, f ? 20 : 8); if (f) for (let i = 0; i < 5; i++) { const p = a.clone().lerp(b, 0.12 + i * 0.19); rod(g, dark, 0.0045, p, p.clone().lerp(b, 0.05), 20); } }
    if (kind === 'loop') { const o = put(g, new THREE.TorusGeometry(0.0062, 0.002, f ? 10 : 6, f ? 28 : 12), m2, at(0.62).add(dir(0.62).multiplyScalar(0.0066)).toArray()); o.scale.set(1.2, 1, 1); o.quaternion.setFromUnitVectors(v(0, 1, 0), dir(0.66)); }
    if (kind === 'pad' && f) for (const t of [0.72, 0.8, 0.88]) for (const e of [-1, 1]) { const p = at(t), o = box(g, dark, [0.0118, 0.0006, 0.0009], [p.x, p.y + e * 0.0022, p.z]); lay(o, t); }
  };
  lever(s.thumb, [[-5, -24, 8], [-6, -28, -8], [-4, -30, -24], [0, -29.5, -40]]);
  lever(s.finger, s.both ? [[8, -18, 9], [12, -20.5, -6], [15, -21, -18], [17, -19.5, -29]] : [[8, -22, 28], [12, -25, 38], [16, -29, 45], [19, -33, 50]]);
  const [l, r, color, how] = s.barrel, a = v(-0.013, -0.017, 0.02), d = v(-1, 0.12, 0.1).normalize(), on = k => a.clone().addScaledVector(d, k), L = l / 1000, R = r / 1000, m = M(color);
  rod(g, m, R * (how === 'fins' ? 0.72 : how === 'cap' ? 0.8 : 0.9), a, on(L), f ? 18 : 8); if (f && how !== 'cap') { const n = how === 'fins' ? 4 : 6; for (let i = 0; i < n; i++) { const x = 0.0045 + (L - 0.006) * i / (n - 1); rod(g, m, R, on(x), on(x + (how === 'fins' ? 0.0013 : 0.0008)), 16); } } if (how === 'cap') rod(g, m, R, on(0.006), on(0.009), 16);
}
