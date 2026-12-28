// The looks of the six groupsets in moreparts.js (Finn, 2026-12-28: "show me more groupsets"). Same words as setlooks.js, whose tools these use. Each has one thing you know it by:
//   dusk      Violet Hour: purple, cut from solid bar. Steps, fins, square shoulders, one long pocket, the marks of the machine left sharp.
//   grit      Nobbut Gritstone: blue, broad and soft-cornered, fine cutter lines and turned rings left bright.
//   volata    Rondella Volata: mirror silver, long smooth swellings with no bolt to be seen, a swift cut in it.
//   bleuet    Mirabelle Bleuet: thin and nickel-gray, with a blue enamel cornflower wherever something turns.
//   banked    Haguruma Banked: heavy polished track parts, the oval of a velodrome cut in each.
//   plenty    Goodenough Plenty: plain dark castings and one cream dot.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, box, rod, loft, put, discX, isFine } from './partMesh.js';
import { cut, outline, smooth, circle } from './houses.js';
import { trigger, blade, smoothBlade, upright, spider, armOf } from './setlooks.js';
import { forged, mark, onKnuckle, stone } from './yearlooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, STEEL = 0x8d9096, BRIGHT = 0xe2e5ea, DARK = 0x1c1c1e, INK = 0x2a2c31, PIT = 0x3a2170, BLUE = 0x2c56c8, turnZ = [0, -Math.PI / 2, 0], turnY = [0, 0, Math.PI / 2];
const at2 = (a, r, q = 0) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q];
// Marks, [across, up], about 2 tall. A swift from below: long scythe wings, a short fork of a tail.
const SWIFT = [[0, 0.62], [0.14, 0.4], [0.5, 0.42], [1.02, 0.02], [1.24, -0.42], [0.86, -0.08], [0.46, 0.08], [0.17, 0.02], [0.13, -0.42], [0.3, -0.92], [0, -0.62]];
const swift = () => [[...SWIFT, ...SWIFT.slice(1, -1).reverse().map(([x, y]) => [-x, y])]];
const petals = () => Array.from({ length: 8 }, (_, k) => { const a = k / 8 * TAU; return [at2(a, 0.34, -0.06), at2(a, 0.98, -0.26), at2(a, 0.8, -0.05), at2(a, 1.04, 0.06), at2(a, 0.84, 0.12), at2(a, 0.92, 0.3), at2(a, 0.34, 0.08)]; });
const oval = () => { const E = (a, b) => Array.from({ length: 30 }, (_, k) => { const t = k / 30 * TAU, s = Math.sin(t), c = Math.cos(t); return [Math.sign(c) * Math.abs(c) ** 0.8 * a, Math.sign(s) * Math.abs(s) ** 0.8 * b]; }), ring = (a, b, w) => { const o = E(a, b), i = E(a - w, b - w); return [...o, o[0], i[0], ...i.slice(1).reverse(), i[0]]; }; return [ring(0.62, 1, 0.13), ring(0.38, 0.74, 0.07)]; };
const dot = () => [circle(0, 0, 0.8, 16)];
const MARK = { swift: mark(swift, INK), flower: mark(petals, BLUE), oval: mark(oval, INK), dot: mark(dot, 0xeadfc6) };
// A joint with the cornflower on it: a pale enamel button, the petals, a bright pin. s: which way along x it faces.
const button = (g, M, r, x, y, z, s = -1) => { discX(g, M(BRIGHT), r, 0.0016, x, y, z, 26); for (const p of petals()) cut(g, M(BLUE), p.map(([a, b]) => [a * r * 0.8, b * r * 0.8]), 0.0004, 0.0001, 'yz', [x + s * 0.0009, y, z]); discX(g, M(0xc2a25c), r * 0.24, 0.0022, x + s * 0.0004, y, z, 12); };
const rows = (...q) => c => q.map(([y, w]) => [y < 0 ? c + y : y === 1 ? c : y, w]);           // a crank arm's half widths: y from the axle, negative from the pedal, 1 the pedal itself

export const more = () => ({
  dusk: {
    face: 0.0068, boss: 0.0076, look: { fd: 'side', plate: 0x6b3fb4, body: 0x6b3fb4, cage: 0x6b3fb4, both: true, pulley: 0xcfd3da, barrel: true, ink: '#e2e5ea' },
    mech: { profile: 'cross', arm: [[0, 39, 12], [-12, 34, 9.6], [-23, 25, 9.6], [-27, 15, 9]], link: [[-24, 14, 9.6], [15, 7, 9.6]], square: true, barrel: [[-33, 20], [-48, 23], 5.2], plain: true, tongue: [[-6, 5, 5.6], [-6, -7, 5]], p: [[9, 15], [22, 16], [31, 9], [32.5, -5], [26, -15], [13, -15], [8, -7]], round: 4, pbolt: [21, 1], cage: [16, 10, 17.5], loop: 3.4, slab: true },
    more(g, { M, X, mid, tilt, long, hw }) {                                 // the link: a stepped plate on it, three cuts across that
      const P = (d, q) => [mid[0] + Math.cos(tilt) * d - Math.sin(tilt) * q, mid[1] + Math.sin(tilt) * d + Math.cos(tilt) * q], r = (a, b, w) => [P(a, -w), P(b, -w), P(b, w), P(a, w)], m = M(0x6b3fb4);
      cut(g, m, r(-long * 0.72, long * 0.72, hw * 0.72), 0.0026, 0.0003, 'yz', [X - 0.001, 0, 0], [-0.4, 0, 0.4].map(t => r(long * t - 0.0022, long * t + 0.0022, hw * 0.5))); cut(g, M(PIT), r(-long * 0.7, long * 0.7, hw * 0.7), 0.0004, 0.0001, 'yz', [X - 0.0003, 0, 0]);
      for (const t of [-0.98, 0.98]) { const [z, y] = P(long * t * 0.94, 0); discX(g, M(BRIGHT), 0.0036, 0.0016, X - 0.0008, y, z, 6); }
    },
    spider(g, o) { spider(g, o.alloy, o, 0.0094, 0.0062, 0.0058, 0.0006, 0.94); for (const [r, x] of [[0.0236, 0.0034], [0.0206, 0.0052], [0.0176, 0.0068]]) turned(g, o.alloy, [[o.x - x, 0.012], [o.x - x, r - 0.0005], [o.x - x + 0.0005, r], [o.x + 0.007, r]], [0, 0, 0], 30); },
    arm(g, { part, M, crank: c }) {                                          // stepped down twice from the axle, then one long pocket
      const R = [[0, 0.0196], [0.024, 0.0196], [0.0245, 0.017], [0.044, 0.017], [0.0445, 0.0142], [0.06, 0.0136], [c - 0.026, 0.0108], [c - 0.016, 0.0126], [c + 0.002, 0.0128]], w = 0.0066;
      armOf(g, M(part.color), R, 0.0098, 0.0007, 0); armOf(g, M(part.color), R, 0.0132, 0.0007, 0, [[[-w, 0.0565], [w, 0.0565], [w * 0.66, c - 0.03], [-w * 0.66, c - 0.03]]]); cut(g, M(PIT), [[-w, 0.057], [w, 0.057], [w * 0.66, c - 0.0305], [-w * 0.66, c - 0.0305]], 0.0104, 0.0001, 'yz');
      for (const y of [0.029, 0.034, 0.039]) box(g, M(PIT), [0.0134, 0.0014, 0.027], [0, y, 0]);
    },
    canti({ g, M, c, s, boss, tip, eye }) {                                  // cut from plate in three steps, a slot up the middle
      const f = isFine(), far = Math.abs(tip.x - boss.x), H = tip.y, P = q => q.map(([x, y]) => [boss.x + s * x, y]);
      const R = [[-0.0105, -0.0105], [0.0105, -0.0105], [0.0112, 0.012], [0.0135, 0.0125], [0.0145, 0.03], [far + 0.0055, H - 0.008], [far + 0.0055, H + 0.005], [far - 0.0055, H + 0.005], [far - 0.0062, H - 0.006], [0.0018, 0.036], [-0.0072, 0.014], [-0.0105, 0.013]];
      cut(g, c, P(R), 0.0105, 0.0008, 'xy', [0, 0, 0.004], [P([[0.0002, 0.0165], [0.0088, 0.0165], [far - 0.0012, H - 0.013], [far - 0.005, H - 0.01]])], 1);
      for (const [r, z] of [[0.0128, 0.0108], [0.0106, 0.0124], [0.0084, 0.014]]) turned(g, c, [[z - 0.0024, 0], [z - 0.0024, r], [z - 0.0004, r], [z, r - 0.0004], [z, 0]], [boss.x, boss.y, 0], f ? 28 : 12, turnZ);
      rod(g, c, 0.0082, v(eye.x - s * 0.0074, eye.y, 0.004), v(eye.x + s * 0.0082, eye.y, 0.004), f ? 22 : 10); rod(g, M(STEEL), 0.0054, v(eye.x + s * 0.0082, eye.y, 0.004), v(eye.x + s * 0.0142, eye.y, 0.004), 6);
    },
    blade(g, { M, c, at }) { blade(g, c, at, [[0, 0.0104], [0.12, 0.0104], [0.14, 0.0088], [0.9, 0.0068], [1, 0.0056]], 0.0072, 0.0006, [[[0.24, -0.0036], [0.24, 0.0036], [0.5, 0.0032], [0.5, -0.0032]], [[0.55, -0.0031], [0.55, 0.0031], [0.8, 0.0026], [0.8, -0.0026]]]); },
    thumb(g, { M, c }) {
      for (let i = 0; i < 5; i++) put(g, new THREE.CylinderGeometry(0.0142 - i * 0.0006, 0.0142 - i * 0.0006, 0.0016, 28), c, [0, 0.0142 + i * 0.0027, 0.004]);
      put(g, new THREE.CylinderGeometry(0.0106, 0.0106, 0.013, 24), M(PIT), [0, 0.0196, 0.004]); put(g, new THREE.CylinderGeometry(0.0052, 0.0052, 0.0022, 6), M(BRIGHT), [0, 0.0268, 0.004]);
      loft(g, c, [[v(-0.008, 0.0205, -0.004), 0.0106, 0.0044], [v(-0.03, 0.0262, -0.0265), 0.0082, 0.0042], [v(-0.0385, 0.0312, -0.037), 0.0126, 0.0042], [v(-0.0415, 0.0322, -0.041), 0.0116, 0.004]], v(0.7, 0, -0.7), 6, 16, 0.1);
      for (const t of [0, 1, 2]) box(g, M(PIT), [0.0106, 0.0052, 0.0009], [-0.0345 - t * 0.0021, 0.0286 + t * 0.0011, -0.032 - t * 0.0024], [0, 0.78, 0]);
    },
    hub(g, { M, c, flangeX: f, fr }) { for (const x of [-1, 1]) turned(g, c, [[-0.0026, 0.012], [-0.0026, fr], [0.0026, fr], [0.0026, 0.012]], [x * f, 0, 0], 34); turned(g, M(PIT), [[-f, 0.0136], [f, 0.0136]], [0, 0, 0], 26); for (let k = 0; k < 7; k++) { const t = (k - 3) / 3; turned(g, c, [[-0.0011, 0.0132], [-0.0011, 0.0178 + 0.0026 * t * t], [0.0011, 0.0178 + 0.0026 * t * t], [0.0011, 0.0132]], [t * f * 0.72, 0, 0], 32); } },
    cups({ M, top, bottom, r }) { for (const [o, y] of [[top, 0.003], [bottom, -0.0028]]) for (const k of [-1, 0, 1]) turned(o, M(0x6b3fb4), [[y + k * 0.0021 - 0.0006, r - 0.001], [y + k * 0.0021 - 0.0006, r + 0.0017], [y + k * 0.0021 + 0.0006, r + 0.0017], [y + k * 0.0021 + 0.0006, r - 0.001]], [0, 0, 0], 30, turnY); },
    handle(o, { M, m }) { cut(o, m, [[-0.0066, -0.004], [0.0066, -0.004], [0.0066, 0.01], [0.0054, 0.011], [0.0054, 0.05], [0.0042, 0.06], [-0.0042, 0.06], [-0.0054, 0.05], [-0.0054, 0.011], [-0.0066, 0.01]], 0.0048, 0.0005, 'yz', [0.0128, 0, 0], [[[-0.0024, 0.017], [0.0024, 0.017], [0.0018, 0.048], [-0.0018, 0.048]]]); },
  },

  grit: {
    face: 0.0078, look: { fd: 'side', clutch: true, plate: 0x2c5f9e, body: 0x2c5f9e, cage: 0x26282c, ink: '#e2e5ea' },
    mech: { profile: 'wedge', arm: [[0, 39, 12.6], [-13, 35, 10.6], [-24, 26, 10.4]], link: [[-21, 21, 10.4], [15, 8, 10.4]], square: true, stop: [[-24, 28, 8], [-37, 31, 6]], barrel: null, tongue: [[-8, 12, 6], [-10, 3, 5]], p: [[6, 17], [20, 21], [32, 13], [34, -2], [28, -15], [15, -18], [6, -8]], round: 6, cage: [15.5, 9.6, 18], loop: 2.2, plain: true },
    more(g, { M, X, e0, mid, tilt, long, hw }) {                              // the cutter's lines down the link, and a turned pin at the back of it
      const P = (d, q) => [mid[0] + Math.cos(tilt) * d - Math.sin(tilt) * q, mid[1] + Math.sin(tilt) * d + Math.cos(tilt) * q];
      for (const q of [-0.5, -0.17, 0.17, 0.5]) cut(g, M(0x86a7cf), [P(-long * 0.42, hw * q - 0.0004), P(long * 0.86, hw * q - 0.0004), P(long * 0.86, hw * q + 0.0004), P(-long * 0.42, hw * q + 0.0004)], 0.0005, 0.0001, 'yz', [X - 0.0001, 0, 0]);
      turned(g, M(0xd3d6db), [[X - 0.0014, 0], [X - 0.0014, 0.0028], [X - 0.0008, 0.0034], [X - 0.0014, 0.0042], [X - 0.0008, 0.0056], [X + 0.0004, 0.0062]], [0, e0[1], e0[0] + 0.002], 26);
    },
    star(g, { part, M, x, r, from }) {                                       // four broad arms with a round window between each two, bright rings turned at both edges
      const m = M(part.color), h = Array.from({ length: 4 }, (_, k) => { const a = k / 4 * TAU + 0.3, q = []; for (let i = 0; i <= 8; i++) q.push(at2(a - 0.5 + i / 8, r - 0.0035)); q.push(at2(a + 0.36, 0.0275), at2(a, 0.0255), at2(a - 0.36, 0.0275)); return q; });
      cut(g, m, circle(0, 0, r + 0.0046, isFine() ? 72 : 30), 0.006, 0.0014, 'yz', [x - 0.003, 0, 0], h, 2); turned(g, m, [[from, 0.018], [from + (x - from) * 0.6, 0.0192], [x - 0.0014, 0.0244]], [0, 0, 0], 30);
      for (const q of [0.0222, 0.0206]) turned(g, M(part.accent), [[x - 0.0066, q - 0.0004], [x - 0.0068, q], [x - 0.0066, q + 0.0004]], [0, 0, 0], 40);
    },
    arm(g, { part, M, crank: c }) {
      armOf(g, M(part.color), smooth([[0, 0.0202], [0.026, 0.0186], [0.062, 0.0144], [c - 0.04, 0.012], [c - 0.01, 0.0132], [c, 0.0138]]), 0.0154, 0.0038);
      for (const k of [-1.5, -0.5, 0.5, 1.5]) { const w = y => k * (0.0044 - 0.0014 * (y - 0.05) / (c - 0.08)); cut(g, M(0x86a7cf), [[w(0.05) - 0.0004, 0.05], [w(0.05) + 0.0004, 0.05], [w(c - 0.03) + 0.0004, c - 0.03], [w(c - 0.03) - 0.0004, c - 0.03]], 0.0156, 0.0001, 'yz'); }
      for (const r of [0.0142, 0.0158, 0.0174]) turned(g, M(part.accent), [[0.0074, r - 0.0004], [0.0079, r], [0.0074, r + 0.0004]], [0, 0, 0], 40);
    },
    pod(g, o) { trigger(g, o, circle(0, 0, 0.0185, 26), { b: 0.003 }); for (const r of [0.0118, 0.0088, 0.0058]) turned(g, o.M(0xd3d6db), [[-0.0354, r - 0.0004], [-0.0359, r], [-0.0354, r + 0.0004]], [0, 0, 0.006], 34, turnY); },
    blade(g, { M, c, at }) { smoothBlade(g, c, at, [[0, 0.0172, 0.0074], [0.2, 0.0132, 0.0068], [0.7, 0.0116, 0.0058], [0.94, 0.0128, 0.006], [1, 0.0108, 0.0052]]); for (const t of [0.56, 0.66, 0.76]) { const p = at(t); put(g, new THREE.CylinderGeometry(0.0024, 0.0024, 0.0072, 12), M(0x173a66), [p.x, p.y, p.z]); } },
    caliper(k, { M, y }) { for (const e of [-1, 1]) for (let i = 0; i < 5; i++) box(k, M(0xd3d6db), [0.0008, 0.0009, 0.034 - Math.abs(i - 2) * 0.004], [e * 0.0152, y + (i - 2) * 0.0034, 0]); },
    vents: ({ r1, r2 }) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU, q = []; for (let i = 0; i <= 6; i++) q.push(at2(a + 0.08 + i / 6 * 0.42, r1 + (r2 - r1) * (i / 6) ** 1.4)); for (let i = 6; i >= 0; i--) q.push(at2(a + 0.66 + i / 6 * 0.2, r1 + (r2 - r1) * i / 6)); return q; }),
    hub(g, { M, c, flangeX: f, fr }) { turned(g, c, [[-f, 0.02], [-f * 0.6, 0.0188], [f * 0.6, 0.0188], [f, 0.02]], [0, 0, 0], 32); for (const x of [-1, 1]) turned(g, c, [[-0.0028, 0.013], [-0.0024, fr - 0.0008], [0, fr], [0.0024, fr - 0.0008], [0.0028, 0.013]], [x * f, 0, 0], 34); for (let k = -4; k <= 4; k++) turned(g, M(0x86a7cf), [[-0.0003, 0.0188], [0, 0.0191], [0.0003, 0.0188]], [k * f * 0.12, 0, 0], 32); },
  },

  volata: {
    ...forged({ rows: rows([0, 0.0196]), sp: [0.0116, 0.0076, 0.0056, 0.0022, 0.62], badge: MARK.swift, size: 0.0078, line: 0x9ba0a8, trim: BRIGHT, slim: 1.02, blades: [[0, 0.0172, 0.0072], [0.4, 0.0116, 0.006], [1, 0.011, 0.005]], hub: { end: 0.0158, mid: 0.0118 } }),
    face: 0.0076, look: { fd: 'road', plate: 0xe6e9ed, ink: '#2a2c31' },
    arm(g, { part, M, crank: c }) { stone(g, M(part.color), c, [[0, 0.0198], [0.02, 0.0172], [0.05, 0.0122], [c * 0.5, 0.0106], [c * 0.8, 0.0116], [c, 0.0134]], 0.0154, 0.0016); MARK.swift(g, M, 0.0076, 'yz', [0.0077, 0.044, 0], Math.PI); cut(g, M(0x9ba0a8), outline(smooth([[0.066, 0.0004], [0.09, 0.0016], [c * 0.72, 0.0012], [c - 0.03, 0.0004]])), 0.0152, 0.0002, 'yz'); },
    mech: { profile: 'wing', arm: [[0, 39, 12.4], [-10, 35, 10], [-19, 27, 9.6], [-23, 17, 9.4]], link: [[-21, 17, 9.4], [-4, 14.5, 12], [16, 6, 10]], barrel: [[-28, 21], [-42, 24], 4.4], cover: true, plain: true, round: 11, tongue: [[-6, 6, 5.2], [-6, -5, 4.6]], p: { strap: [[19, 5, 12], [20, -4, 12.6]] }, cage: [15, 7.6, 16], loop: 3 },
    more: onKnuckle(MARK.swift),
    hub(g, { M, c, flangeX: f, fr }) { turned(g, c, [[-f - 0.0024, 0.012], [-f - 0.0016, fr - 0.001], [-f, fr], [-f + 0.002, fr - 0.0016], [-f * 0.72, 0.0156], [-f * 0.3, 0.0122], [0, 0.0116], [f * 0.3, 0.0122], [f * 0.72, 0.0156], [f - 0.002, fr - 0.0016], [f, fr], [f + 0.0016, fr - 0.001], [f + 0.0024, 0.012]], [0, 0, 0], 42); turned(g, M(BRIGHT), [[-0.0032, 0.0116], [-0.003, 0.013], [0.003, 0.013], [0.0032, 0.0116]], [0, 0, 0], 30); },
    handle(o, { m }) { loft(o, m, [[-0.006, 0.0114, 0.0056], [0.008, 0.0088, 0.0054], [0.026, 0.0074, 0.005], [0.044, 0.0112, 0.005], [0.055, 0.0136, 0.0048], [0.062, 0.0104, 0.0038]].map(([y, w, t]) => [v(0.0128 + 0.007 * (y / 0.06) ** 2, y, 0), t, w]), v(1, 0, 0), 2.2, 18, 0.5); },
  },

  bleuet: {
    ...forged({ rows: rows([0, 0.0162], [0.016, 0.0144], [0.036, 0.0092], [0.09, 0.0078], [-0.03, 0.0082], [1, 0.0118]), deep: 0.0112, bev: 0.0034, sp: [0.008, 0.0054, 0.0042, 0.0012, 0.7], line: 0x9b9a92, slim: 0.72, blades: [[0, 0.0162, 0.0062], [1, 0.0086, 0.0044]], hub: { end: 0.0136, mid: 0.0106 } }),
    face: 0.0058, boss: 0.0066, look: { fd: 'road', plate: 0xd2d4d4, ink: '#2a2c31' },
    spider(g, o) {                                                           // no arms to speak of: a scalloped disc, a petal for each screw
      const n = isFine() ? 80 : 40, R = Array.from({ length: n }, (_, k) => { const a = k / n * TAU, d = Math.cos((a - 0.3) * o.arms); return at2(a, o.outer - 0.006 + 0.0115 * Math.max(0, d) ** 1.6); });
      cut(g, o.alloy, upright(R), 0.0036, 0.001, 'yz', [o.x, 0, 0], Array.from({ length: o.arms }, (_, k) => upright(circle(...at2((k + 0.5) / o.arms * TAU + 0.3, o.outer * 0.62), 0.0052, 14))), 2); turned(g, o.alloy, [[o.x - 0.0034, 0.011], [o.x - 0.003, 0.0172], [o.x + 0.006, 0.0186]], [0, 0, 0], 28);
    },
    mech: { profile: 'strip', arm: [[-3, 40, 7.6], [1, 38, 9.4]], link: [[1, 33, 7], [19, 5, 7]], barrel: [[-9, 41], [-18, 42], 2.6], plain: true, tongue: [[3, 17, 4.4], [-5, 12, 4]], p: { strap: [[20, 2, 8.8], [23, -4, 9]] }, pbolt: [22, -2], cage: [13.6, 5.8, 15.4], loop: 4 },
    more(g, { M, X, e0, e1 }) { for (const [z, y] of [e0, e1]) button(g, M, 0.0062, X - 0.0008, y, z); },
    canti({ g, M, c, s, boss, tip, eye }) {                                  // thin as wire: a long low curve out and up, a button on the pivot
      const f = isFine(), P = (x, y) => v(boss.x + s * x, y, 0.004), far = Math.abs(tip.x - boss.x);
      loft(g, c, [[P(0, -0.008), 0.008, 0.012], [P(0, 0), 0.0106, 0.0186], [P(0.0014, 0.014), 0.0098, 0.0118], [P(far * 0.26, 0.032), 0.0084, 0.0094], [P(far * 0.62, 0.05), 0.0074, 0.0082], [P(far * 0.9, tip.y - 0.012), 0.007, 0.008], [P(far, tip.y), 0.007, 0.0092], [P(far, tip.y + 0.005), 0.005, 0.006]], v(0, 0, 1), 2.4, f ? 18 : 8, 0.5);
      turned(g, c, [[0.0086, 0], [0.0086, 0.0104], [0.0118, 0.0104], [0.0128, 0.0094], [0.0128, 0]], [boss.x, boss.y, 0], f ? 28 : 12, turnZ); MARK.flower(g, M, 0.0076, 'xy', [boss.x, boss.y, 0.013]); put(g, new THREE.CylinderGeometry(0.0022, 0.0022, 0.0014, 12), M(0xc2a25c), [boss.x, boss.y, 0.0136], [Math.PI / 2, 0, 0]);
      rod(g, c, 0.0072, v(eye.x - s * 0.0074, eye.y, 0.004), v(eye.x + s * 0.0082, eye.y, 0.004), f ? 20 : 10); rod(g, M(STEEL), 0.005, v(eye.x + s * 0.0082, eye.y, 0.004), v(eye.x + s * 0.0138, eye.y, 0.004), 6);
    },
    hub(g, { M, c, flangeX: f, fr }) {                                       // twelve petals through each flange
      turned(g, c, [[-f, 0.0146], [-f * 0.7, 0.0112], [f * 0.7, 0.0112], [f, 0.0146]], [0, 0, 0], 28);
      for (const x of [-f, f]) cut(g, c, circle(0, 0, fr, 40), 0.0032, 0.0008, 'yz', [x, 0, 0], Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU, i = 0.0152, o = fr - 0.0068, w = 0.0024; return [at2(a, i), at2(a, i + (o - i) * 0.6, w), at2(a, o), at2(a, i + (o - i) * 0.6, -w)]; }));
      turned(g, M(BLUE), [[-0.002, 0.0112], [-0.0018, 0.0119], [0.0018, 0.0119], [0.002, 0.0112]], [0, 0, 0], 26);
    },
    handle(o, { M, m }) { loft(o, m, [[-0.005, 0.0096, 0.0042], [0.014, 0.0062, 0.0038], [0.038, 0.0054, 0.0034], [0.052, 0.0092, 0.0036], [0.06, 0.0082, 0.003]].map(([y, w, t]) => [v(0.0125 + 0.004 * (y / 0.06) ** 2, y, 0), t, w]), v(1, 0, 0), 2.2, 14, 0.4); discX(o, M(BLUE), 0.0028, 0.0014, 0.0186, 0.0525, 0, 14); },
  },

  banked: {
    ...forged({ rows: rows([0, 0.0212], [0.022, 0.0192], [0.056, 0.0146], [0.1, 0.0128], [-0.03, 0.0126], [1, 0.0144]), deep: 0.0152, bev: 0.0042, sp: [0.0122, 0.0084, 0.0072, 0.0026, 0.7], badge: MARK.oval, size: 0.0104, line: INK, blades: [[0, 0.017, 0.007], [1, 0.011, 0.005]], hub: { end: 0.0172, mid: 0.0142, holes: 7 } }),
    face: 0.0082, boss: 0.0084, look: {},
    cog(g, { M, color, teeth, x, TOOTH }) { const r = teeth * TOOTH - 0.0118; cut(g, M(color), circle(0, 0, r, 40), 0.003, 0.0004, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18)]); },
  },

  plenty: {
    ...forged({ rows: rows([0, 0.0188], [0.03, 0.0168], [0.07, 0.014], [-0.03, 0.0126], [1, 0.0138]), deep: 0.0136, bev: 0.0022, sp: [0.0122, 0.0088, 0.006, 0.0014, 0.8], badge: MARK.dot, size: 0.0056, line: 0x1c1c1e, trim: 0x55585e, blades: [[0, 0.0176, 0.0074], [0.2, 0.0146, 0.007], [0.8, 0.0132, 0.0062], [1, 0.0116, 0.0054]], hub: { end: 0.0168, mid: 0.015, band: [0xeadfc6] } }),
    face: 0.0078, boss: 0.0082, look: { fd: 'side', clutch: true, plate: 0x34363a, body: 0x34363a, cage: 0x26282b, ink: '#eadfc6' },
    mech: { profile: 'bone', arm: [[0, 39, 11.6], [-10, 34, 9.8], [-17, 26, 10]], link: [[-15, 23, 9.8], [15, 8, 9.8]], stop: [[-17, 26, 8], [-29, 29, 6]], barrel: null, tongue: [[-9, 13, 6], [-11, 4, 5]], p: [[6, 17], [20, 21], [31, 14], [34, 0], [28, -14], [15, -17], [6, -7]], round: 5, cage: [15.5, 10.6, 18], loop: 2 },
    pod(g, o) { trigger(g, o, [[-0.0165, -0.0155], [0.0135, -0.0155], [0.0165, -0.009], [0.0165, 0.012], [0.01, 0.0185], [-0.0135, 0.0185], [-0.0165, 0.012]], { b: 0.003, tip: 0x4a4c51 }); MARK.dot(g, o.M, 0.0042, 'xz', [0, -0.0353, 0.0065]); },
    vee({ g, M, c, s, X, top }) {
      const q = [[0.0465, -0.011, 0.0176, 0.0118], [0.047, 0, 0.0216, 0.0136], [0.0485, 0.02, 0.018, 0.0124], [0.0515, 0.05, 0.0144, 0.0112], [0.051, 0.078, 0.0132, 0.0104], [0.048, top, 0.0108, 0.0094]]; loft(g, c, q.map(([x, y, w, t]) => [v(X(s * x), y, 0.004), w, t]), v(1, 0, 0), 4, 16, 0.2);
      MARK.dot(g, M, 0.004, 'xy', [X(s * 0.0492), 0.03, 0.0102]);
    },
  },
});
