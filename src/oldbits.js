// Our own hubs, disc calipers, rotors and linear-pull arms for the parts that used to be real ones (Finn, 2026-12-28, 20:37Z: "the full parts and frames re-do"). Used only where
// the made-up names are on; which id gets which is at the bottom, and oldlooks.js adds it to its own list. A maker has one idea and keeps to it: Apiary's barrels have six sides,
// Whetstone's come to an edge, Nobbut's are stepped, Tizzy & Hush's flanges are scalloped, Perpetua's are cut like a fan, a Violet Hour hub is a thigh bone.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, box, discX, put, rod, loft, isFine } from './partMesh.js';
import { cut } from './houses.js';

const TAU = Math.PI * 2, at2 = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], n0 = (a, b) => (isFine() ? a : b);
// ---- Hubs ---- prof: [along the barrel -1..1, radius in mm]; sides: how many flats round it; edge(q, fr): the flange's radius at the angle q; slots: windows in a tall flange;
// rings: grooves, [along, radius in mm, half width in mm]. The flange may not come in past the spoke holes, at eight tenths of it.
const shell = ({ prof, sides = 0, edge = null, thick = 0.0024, slots = null, rings = [], ink = null }) => ({
  look: {},
  hub(g, { M, c, flangeX: f, fr }) {
    turned(g, c, prof.map(([t, r]) => [t * f, Math.min(r / 1000, fr * 0.7)]), [0, 0, 0], sides || n0(30, 14));
    for (const [t, r, w] of rings) turned(g, ink ? M(ink) : c, [[t * f - w / 1000, 0.008], [t * f - w / 1000, r / 1000], [t * f + w / 1000, r / 1000], [t * f + w / 1000, 0.008]], [0, 0, 0], n0(30, 14));
    const n = n0(96, 32), rim = Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return at2(q, edge ? edge(q, fr) : fr); });
    const holes = slots && isFine() && fr > 0.0285 ? slots(0.0148, fr * 0.8 - 0.0032) : [];
    for (const x of [-f, f]) cut(g, c, rim, thick, 0.0005, 'yz', [x, 0, 0], holes);
  },
});
const arcs = (r0, r1, n, open, lean = 0) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU, w = TAU / n * open / 2, o = [], m = 4; for (let i = 0; i <= m; i++) o.push(at2(a - w + 2 * w * i / m, r0)); for (let i = m; i >= 0; i--) o.push(at2(a + lean - w + 2 * w * i / m, r1)); return o; });

// ---- Disc calipers ---- half: the outline of each half, [along the rotor's edge, out from the axle] in mm; `add` draws what is on it. face: where its outer face is.
const FACE = 0.0145;
const caliper = (half, add = null, more = {}) => ({ look: {}, calHalf: half, caliper: add ? (k, o) => add(k, o, (pts, col, t = 0.0008) => { for (const e of [-1, 1]) cut(k, o.M(col), pts.map(([z, y]) => [z / 1000, y / 1000]), t, 0.0002, 'yz', [e * FACE, o.y, 0]); }) : undefined, ...more });
const bars = (n, z0, dz, w, y0, y1, lean = 0) => Array.from({ length: n }, (_, i) => { const z = z0 + i * dz; return [[z - w, y0], [z + w, y0], [z + w + lean, y1], [z - w + lean, y1]]; });
const each = (list, put1, col, t) => list.forEach(p => put1(p, col, t));

// ---- Rotors ---- windows between r1 (the bolts) and r2 (the inside of the braking band)
const blades = (n, half, sweep, pow = 1, twin = 1) => ({ r1, r2 }) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU, s = TAU / n - 2 * half, q = [], m = 6, b = i => sweep * (i / m) ** pow; for (let i = 0; i <= m; i++) q.push(at2(a + half + b(i), r1 + (r2 - r1) * i / m)); for (let i = 1; i < 4; i++) q.push(at2(a + half + sweep + s * i / 4, r2)); for (let i = m; i >= 0; i--) q.push(at2(a + half + s + b(i) * twin, r1 + (r2 - r1) * i / m)); return q; });
const vee = arm => ({ look: {}, vee: arm });
const P = (X, s, pts) => pts.map(([x, y]) => [X(s * x), y]);

// ---- Stems ---- secs: [along, 0 the steerer and 1 the bar, width, height] in mm; sq: 2 is an oval, 8 a bar of square stock, 1.3 a diamond; r: the upright's radius on a quill;
// arch: how far the middle is lifted, mm; extra(o, e): what is on it.
const neckOf = ({ secs, sq = 2.4, r = 15.6, top: H = 19.5, arch = 0, lid = null, extra = null }) => ({ look: {}, neck(o) {
  const { g, M, part, c, at, top, neck, axis, side, out } = o, down = side.clone().cross(out).normalize(), e = (t, k = 0) => at(top.clone().lerp(neck, t), down, -(arch * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + k) / 1000);
  if (part.kind === 'quill') { rod(g, c, r / 1000, at(top, axis, -0.0235), at(top, axis, H / 1000), n0(24, 12)); if (lid) rod(g, M(lid), r / 1000 + 0.0005, at(top, axis, H / 1000), at(top, axis, H / 1000 + 0.0026), n0(24, 12), r / 1000 - 0.0016); const y = H / 1000 + (lid ? 0.0026 : 0); rod(g, M(0x1b1c1f), 0.0062, at(top, axis, y - 0.001), at(top, axis, y + 0.0004), 12); rod(g, M(0x9a9da3), 0.0036, at(top, axis, y - 0.001), at(top, axis, y + 0.0008), 6); }
  loft(g, c, secs.map(([t, w, h]) => [e(t), w / 1000, h / 1000]), side, sq, n0(24, 12), 0.12);
  if (extra) extra({ ...o, down, e });
} });
const hoop = ({ g, M, side, e }, t, w, h, col, sq, wide = 0.012) => loft(g, M(col), [[e(t - wide), w / 1000, h / 1000], [e(t + wide), w / 1000, h / 1000]], side, sq, n0(24, 12), 0.03);

// ---- Headsets ---- rows: rings of [up the cup, out past the head tube, half their height, colour or null for the part's own] in mm; the bottom cup gets those marked below too
const pots = (rows, sides = 0) => ({ look: {}, cups({ M, m, top, bottom, r }) { for (const [y, k, h, col, low] of rows) for (const [o, s] of low ? [[top, 1], [bottom, -0.7]] : [[top, 1]]) { const a = y * s / 1000, q = r + k / 1000, w = h / 1000, b = Math.min(0.0006, w * 0.4); turned(o, col ? M(col) : m, [[a - w, r - 0.004], [a - w, q - b], [a - w + b, q], [a + w - b, q], [a + w, q - b], [a + w, r - 0.004]], [0, 0, 0], sides || n0(30, 14), [0, 0, Math.PI / 2]); } } });

export const bits = () => ({
  // Stems
  fencepost: neckOf({ secs: [[0.02, 29, 34], [1.04, 29, 31]], sq: 9, extra: o => { for (const t of [0.3, 0.72]) hoop(o, t, 30.4, 34.4, 0x55585e, 9); } }),                    // square stock, wired twice round
  woodpecker: neckOf({ secs: [[0.08, 27, 31], [0.4, 18, 22], [0.75, 21, 24], [1.03, 34, 33]], arch: 5, extra: o => hoop(o, 0.42, 19.4, 23.4, 0xb3362c, 2.4, 0.03) }),
  asap: neckOf({ secs: [[0.02, 27, 35], [0.5, 25, 27], [1.05, 30, 31]], sq: 3.4, extra: ({ g, M, e }) => { for (const t of [0.42, 0.52, 0.62]) rod(g, M(0xc8412f), 0.0012, e(t - 0.03, 14.2), e(t + 0.03, 14.2), 6); } }),
  shove: neckOf({ secs: [[0.02, 29, 36], [0.35, 27, 30], [0.7, 22, 23], [1.05, 26, 26]], sq: 2.1 }),                                                                              // all its weight at the back
  potluck: neckOf({ secs: [[0.02, 28, 34], [1.05, 28, 30]], sq: 2.05, lid: 0xe2e5ea, extra: o => { hoop(o, 0.2, 30, 34, 0xe2e5ea, 2.05, 0.01); hoop(o, 0.84, 30, 32, 0xe2e5ea, 2.05, 0.01); } }),
  ribeye: neckOf({ secs: [[0.02, 14, 38], [0.5, 9, 28], [1.05, 26, 30]], sq: 4, extra: ({ g, c, e, side }) => { for (const k of [-1, 1]) loft(g, c, [[e(0.04, k * 18), 0.029, 0.0052], [e(0.5, k * 13.6), 0.025, 0.0048], [e(1.02, k * 13.6), 0.029, 0.0052]], side, 5, n0(18, 10), 0.1); } }),      // an I-beam, thick at the ends
  level: neckOf({ secs: [[0.08, 32, 34], [0.3, 28, 30], [0.75, 28, 30], [1.03, 38, 34]], sq: 7, extra: ({ g, M, e, side, at }) => { for (const s of [-1, 1]) rod(g, M(0x3a3d43), 0.0042, at(e(0.52), side, s * 0.0134), at(e(0.52), side, s * 0.0143), n0(18, 10)); rod(g, M(0xb9d46a), 0.0028, e(0.4, 14.4), e(0.64, 14.4), 10); for (const t of [0.49, 0.55]) rod(g, M(0x2a2c31), 0.00295, e(t, 14.4), e(t + 0.008, 14.4), 10); } }),   // with a vial in the top of it
  corners: neckOf({ secs: [[0.08, 34, 38], [0.4, 32, 36], [0.7, 33, 36], [1.03, 38, 36]], sq: 1.45 }),
  usher: neckOf({ secs: [[0.08, 30, 34], [0.35, 23, 25], [0.65, 24, 25], [1.03, 38, 32]], sq: 2.8, arch: -3.5 }),
  vin: neckOf({ secs: [[0.02, 26, 31], [0.16, 25, 27], [0.55, 20, 20], [0.86, 23, 23], [1.04, 32, 31]], sq: 2.05, r: 14.6, extra: o => { for (const t of [0.24, 0.32]) hoop(o, t, 26 - t * 8, 27.4 - t * 10, 0xe2e5ea, 2.05, 0.012); } }),                                                    // the foot of a glass
  // Headsets
  queen: pots([[3.9, 5.2, 2.1, null, 1]], 6), evening: pots([[3, 2.2, 1.2, null, 1]]), morning: pots([[2, 2.4, 0.5, 0xe2e5ea, 1], [4.4, 2.4, 0.5, 0xe2e5ea, 1]]),
  petit: pots([[1.4, 1.8, 0.5, null, 1], [2.8, 2.4, 0.5, null, 1], [4.2, 3, 0.5, null, 1]]), table: pots([[3, 3.2, 1.8, null, 1], [3, 3.5, 0.4, 0x7d2b3f, 1]]), first: pots([[3, 3.8, 0.9, 0xb9bec6, 1]], 8), winks: pots([[2.2, 2.4, 0.4, 0x8b9098, 1], [3.6, 2.4, 0.4, 0x8b9098, 1]]), winters: pots([[1.2, 2.2, 0.35, 0x8b9098, 1], [2.3, 2.5, 0.35, 0x8b9098, 1], [3.4, 2.7, 0.35, 0x8b9098, 1], [4.5, 2.5, 0.35, 0x8b9098, 1], [5.6, 2.2, 0.35, 0x8b9098, 1]]),    // a hundred rings, or five
  apiary: { ...shell({ prof: [[-0.96, 16], [-0.7, 14.6], [-0.5, 13], [0.5, 13], [0.7, 14.6], [0.96, 16]], sides: 6, edge: (q, r) => r - 0.0011 * Math.abs(Math.sin(q * 3)), rings: [[-0.72, 15.4, 0.7], [0.72, 15.4, 0.7]] }) },
  whetHub: shell({ prof: [[-0.96, 18], [-0.05, 9.4], [0.05, 9.4], [0.96, 18]], sides: 8, thick: 0.003 }),
  nobbut: { ...shell({ prof: [[-0.96, 18.6], [-0.66, 18.6], [-0.62, 15.4], [-0.34, 15.4], [-0.3, 12.8], [0.3, 12.8], [0.34, 15.4], [0.62, 15.4], [0.66, 18.6], [0.96, 18.6]], thick: 0.0032 }),      // turned down in steps, no softening
    ...caliper([[-27, -4], [-27, 9], [-20, 14], [20, 14], [27, 9], [27, -4], [18, -4], [18, -13.4], [-18, -13.4], [-18, -4]], (k, { M, y }, p) => { for (let i = 0; i < 4; i++) p([[-24 + i, 10.6 - i * 2.6], [24 - i, 10.6 - i * 2.6], [24 - i, 9.6 - i * 2.6], [-24 + i, 9.6 - i * 2.6]], 0xb9bec6); }) },
  nabenHub: shell({ prof: [[-0.96, 16.6], [-0.88, 14.4], [0.2, 14.4], [0.24, 12.2], [0.84, 12.2], [0.96, 15]], thick: 0.0022, rings: [[-0.7, 14.9, 1]] }),
  petal: shell({ prof: [[-0.96, 17], [-0.7, 13.4], [-0.3, 12.4], [0, 14.6], [0.3, 12.4], [0.7, 13.4], [0.96, 17]], edge: (q, r) => r - 0.0024 * (1 - Math.abs(Math.sin(q * 7))) ** 1.5, thick: 0.0026 }),
  fan: shell({ prof: [[-0.96, 14.6], [-0.86, 12.2], [-0.16, 12.2], [-0.12, 14], [0.12, 14], [0.16, 12.2], [0.86, 12.2], [0.96, 14.6]], slots: (a, b) => arcs(a, b, 9, 0.6, 0.12), thick: 0.0028 }),
  dame: shell({ prof: [[-0.96, 14.4], [-0.8, 11.6], [0, 10.4], [0.8, 11.6], [0.96, 14.4]], slots: (a, b) => arcs(a, b, 5, 0.72), thick: 0.0022 }),
  plainHub: shell({ prof: [[-0.96, 15.4], [-0.8, 12.6], [0.8, 12.6], [0.96, 15.4]], thick: 0.0024 }),
  tough: shell({ prof: [[-0.96, 17.6], [-0.78, 16.4], [0.78, 16.4], [0.96, 17.6]], thick: 0.0036, rings: [[-0.3, 17, 1.2], [0.3, 17, 1.2]] }),
  mitten: shell({ prof: [[-0.96, 17], [-0.6, 13], [-0.5, 15.4], [-0.3, 15.4], [-0.2, 13], [-0.1, 15.4], [0.1, 15.4], [0.2, 13], [0.3, 15.4], [0.5, 15.4], [0.6, 13], [0.96, 17]], thick: 0.003 }),   // knitted cuffs
  femur: shell({ prof: [[-0.96, 14], [-0.82, 17], [-0.68, 16], [-0.44, 11], [0, 9.6], [0.44, 11], [0.68, 16], [0.82, 17], [0.96, 14]], thick: 0.0026 }),

  alp03: caliper([[-27, -6], [-25, 6], [-15, 13.6], [15, 13.6], [25, 6], [27, -6], [16, -13.4], [-16, -13.4]], (k, o, p) => { p([[-9, 1], [-5, 6.4], [-3, 4.6], [0.4, 10.4], [4, 4.8], [5.6, 6.6], [9, 1]], 0x27406b); }),
  alp15c: caliper([[-29, -8], [-24, 4], [-9, 11.6], [12, 13.6], [25, 10], [29, 1], [22, -11], [4, -13.6], [-20, -13]], (k, o, p) => { p([[-9, 1], [-5, 6.4], [-3, 4.6], [0.4, 10.4], [4, 4.8], [5.6, 6.6], [9, 1]], 0xb9bec6); }),
  alp19c: caliper([[-30, -10], [-30, 2], [-22, 11], [-8, 9], [0, 12.6], [8, 9], [22, 11], [30, 2], [30, -10], [22, -14], [-22, -14]], (k, o, p) => { p([[-9, -1], [-5, 4.4], [-3, 2.6], [0.4, 8.4], [4, 2.8], [5.6, 4.6], [9, -1]], 0xb9bec6); }),
  basin: caliper([[-25, -9], [-25, 7], [-20, 11], [20, 11], [25, 7], [25, -9], [20, -13], [-20, -13]], (k, o, p) => { p([[-8, 5], [-6, 1.4], [6, 1.4], [8, 5], [6.6, 5], [5.2, 2.6], [-5.2, 2.6], [-6.6, 5]], 0x8b9098); }),
  marble: caliper(Array.from({ length: 28 }, (_, i) => { const q = i / 28 * TAU; return [Math.cos(q) * 18 + (Math.abs(Math.sin(q)) < 0.5 ? Math.sign(Math.cos(q)) * 7 : 0), Math.sin(q) * 14.4 - 0.4]; }), (k, { M, y }) => { for (const e of [-1, 1]) turned(k, M(e > 0 ? 0xc33a30 : 0x8b9098), [[-0.0002, 0.0062], [0.0014, 0.0056], [0.0026, 0.0036], [0.003, 0]].map(([x, r]) => [e * (FACE + x), r]), [0, y + 0.0002, 0], n0(20, 10)); }),
  bigred: caliper([[-24, -10], [-26, 0], [-20, 13], [20, 13], [26, 0], [24, -10], [14, -14], [-14, -14]], (k, o, p) => { p([[-19, 6.6], [19, 6.6], [18, 9.8], [-18, 9.8]], 0xc33a30, 0.0014); }),
  bailiwick: caliper([[-30, -6], [-26, 9], [-12, 14], [-6, 10], [6, 10], [12, 14], [26, 9], [30, -6], [20, -14], [-20, -14]], (k, o, p) => { each(bars(3, -3.2, 3.2, 0.8, -8, 7), p, 0xb9bec6); }),
  whoa: caliper([[-22, -13], [-28, -3], [-22, 8], [-8, 13.6], [22, 13.6], [28, 3], [22, -8], [8, -13.6]], (k, o, p) => { p([[-15, 5.4], [14, 10.4], [15.4, 8], [-13.4, 3]], 0xc93a30); }),       // leaning into it
  whoanow: caliper([[-30, -12], [-30, 2], [-20, 12], [4, 14], [30, 12], [30, -2], [20, -12], [-4, -14]], (k, o, p) => { p([[-15, 5.4], [14, 10.4], [15.4, 8], [-13.4, 3]], 0xb9bec6); each(bars(4, -6, 4, 0.7, -9, -2, 2), p, 0x8b9098); }),
  nelly: caliper([[-32, -11], [-32, 7], [-24, 15], [24, 15], [32, 7], [32, -11], [25, -14.6], [-25, -14.6]], (k, o, p) => { each(bars(7, -21, 7, 1.2, 7, 12.6), p, 0x55585e); }),
  halt: caliper([[-31, -2], [-25, 9.6], [-10, 13.4], [10, 13.4], [25, 9.6], [31, -2], [25, -11], [10, -13.6], [-10, -13.6], [-25, -11]], (k, o, p) => { p([[-1.5, 2.4], [1.5, 2.4], [2.1, 11.4], [-2.1, 11.4]], 0xe2a52a); p([[-1.6, -1.6], [1.6, -1.6], [1.6, 1], [-1.6, 1]], 0xe2a52a); }),          // an exclamation mark
  plusone: caliper([[-26, -11], [-26, 9], [-23, 12], [23, 12], [26, 9], [26, -11], [23, -13.6], [-23, -13.6]], (k, o, p) => { p([[-6, 3.4], [6, 3.4], [6, 5.6], [-6, 5.6]], 0xeadfc6); p([[-1.1, -1.4], [1.1, -1.4], [1.1, 10.4], [-1.1, 10.4]], 0xeadfc6); }),   // the plus
  measure: caliper([[-26, -7], [-19, -13.4], [19, -13.4], [26, -7], [26, 5], [10, 13.6], [-10, 13.6], [-26, 5]], (k, o, p) => { for (const y of [3, 6.6]) p([[-7, y], [7, y], [7, y + 1.5], [-7, y + 1.5]], 0xb9bec6); }),                          // an equals sign

  // Rotors
  r1: { look: {}, vents: blades(8, 0.11, 0.62) }, r2: { look: {}, vents: blades(5, 0.2, -0.34, 1.6) }, r3: { look: {}, vents: blades(6, 0.13, 0.1, 1) },
  r4: { look: {}, vents: blades(6, 0.16, 0.72, 1.4, 0.5) }, r5: { look: {}, vents: blades(9, 0.1, 0.86, 1.2) }, r6: { look: {}, vents: blades(11, 0.09, 0.3, 2.2) }, r7: { look: {}, vents: blades(7, 0.13, 0.5, 0.6) }, r8: { look: {}, vents: blades(4, 0.3, 0.4, 1) }, r9: { look: {}, vents: blades(9, 0.1, 0, 1) },

  // Linear-pull arms: forged, with a pocket or a rib, never a hole you could put a finger through.
  veeSum: vee(({ g, M, c, s, X, top }) => { cut(g, c, P(X, s, [[0.038, -0.009], [0.058, -0.007], [0.0585, 0.012], [0.0555, 0.05], [0.0535, top], [0.0425, top], [0.0445, 0.052], [0.039, 0.018]]), 0.0095, 0.0024, 'xy', [0, 0, 0.004], [], 3); cut(g, M(0x4d5663), P(X, s, [[0.0505, 0.03], [0.0525, 0.03], [0.0495, top - 0.012], [0.0482, top - 0.012]]), 0.0098, 0.0003, 'xy', [0, 0, 0.004]); }),
  veeAlp: vee(({ g, M, c, s, X, top }) => { cut(g, c, P(X, s, [[0.037, -0.01], [0.058, -0.008], [0.06, 0.02], [0.0555, 0.034], [0.056, 0.06], [0.054, top], [0.041, top], [0.0425, 0.04], [0.037, 0.016]]), 0.0092, 0.0018, 'xy', [0, 0, 0.004], [], 2); const y = 0.062; cut(g, M(0x2e6b5c), P(X, s, [[0.0445, y], [0.0465, y + 0.004], [0.0475, y + 0.0028], [0.0492, y + 0.0074], [0.051, y + 0.0028], [0.0535, y]]), 0.0096, 0.0002, 'xy', [0, 0, 0.004]); }),
  veeMead: vee(({ g, M, c, s, X, top }) => { cut(g, c, P(X, s, [[0.038, -0.009], [0.057, -0.007], [0.061, 0.024], [0.0585, 0.06], [0.052, top], [0.042, top], [0.0465, 0.056], [0.0455, 0.03], [0.037, 0.014]]), 0.0086, 0.002, 'xy', [0, 0, 0.004], [], 2); }),      // bent like a blade of grass
  veePinky: vee(({ g, M, c, s, X, top }) => { cut(g, c, P(X, s, [[0.0375, -0.009], [0.0565, -0.007], [0.0575, 0.022], [0.0535, 0.034], [0.055, 0.044], [0.0525, 0.056], [0.0538, 0.066], [0.051, top], [0.0425, top], [0.0425, 0.03], [0.037, 0.014]]), 0.0092, 0.0024, 'xy', [0, 0, 0.004], [], 2); cut(g, M(0xc33a30), P(X, s, [[0.0436, top - 0.013], [0.0504, top - 0.013], [0.0498, top - 0.0035], [0.0436, top - 0.0035]]), 0.0096, 0.0002, 'xy', [0, 0, 0.004]); }),   // a finger, two knuckles and a painted nail
  veeShort: vee(({ g, M, c, s, X, top }) => { cut(g, c, P(X, s, [[0.037, -0.01], [0.06, -0.008], [0.062, 0.018], [0.055, top], [0.041, top], [0.041, 0.04], [0.036, 0.016]]), 0.0088, 0.0012, 'xy', [0, 0, 0.004]); cut(g, M(0x8b9098), P(X, s, [[0.047, 0.028], [0.054, 0.028], [0.051, top - 0.012], [0.0465, top - 0.012]]), 0.0092, 0.0002, 'xy', [0, 0, 0.004]); }),

  // Small cantilevers: wide, flat ones.
  tri1: { look: {}, canti({ g, part, c, s, boss, tip, eye }) { wing(g, c, s, boss, tip, eye, 0.0062, part.drilled ? 'row' : [0.24, 0.8]); } },
  tri2: { look: {}, canti({ g, M, c, s, boss, tip, eye }) { wing(g, c, s, boss, tip, eye, 0.0074, null, M(0x55585e)); } },
  tri3: { look: {}, canti({ g, M, c, s, boss, tip, eye }) { wing(g, c, s, boss, tip, eye, 0.0082, null, M(0xb9bec6)); } },
  song: { look: {}, canti({ g, part, c, s, boss, tip, eye }) { wing(g, c, s, boss, tip, eye, part.drilled ? 0.0066 : 0.0054, part.drilled ? 'row' : [0.3, 0.7], null, 0.004); } },
});
// A cantilever arm swelling at the boss and drawn out thin to the wire: a slot along it (from, to), 'row' (four drilled holes) or an inlaid line. bow: how far its back is arched, m.
function wing(g, c, s, boss, tip, eye, w, slot = null, ink = null, bow = 0) {
  const d = [tip.x - boss.x, tip.y - boss.y], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], q = [-u[1] * s, u[0] * s], at = (t, k) => [boss.x + d[0] * t + q[0] * (k + bow * Math.sin(Math.PI * t)), boss.y + d[1] * t + q[1] * (k + bow * Math.sin(Math.PI * t))];
  const ts = Array.from({ length: 9 }, (_, i) => i / 8), W = t => w * (1.6 - 0.95 * Math.min(1, t * 1.6) + 0.1 * t);
  const band = (a, b, f) => { const z = ts.map(t => a + (b - a) * t); return [...z.map(t => at(t, f(t))), ...z.reverse().map(t => at(t, -f(t)))]; };
  cut(g, c, band(-0.08, 1.06, W), 0.0088, 0.0022, 'xy', [0, 0, 0.004], slot === 'row' ? [0.24, 0.42, 0.6, 0.78].map(t => { const o = at(t, 0); return Array.from({ length: 12 }, (_, i) => { const e = at2(i / 12 * TAU, W(t) * 0.56); return [o[0] + e[0], o[1] + e[1]]; }); }) : slot ? [band(slot[0], slot[1], t => W(t) * 0.34)] : [], 2);
  if (ink) cut(g, ink, band(0.3, 0.86, t => W(t) * 0.22), 0.0092, 0.0002, 'xy', [0, 0, 0.004]);
  cut(g, c, [[boss.x - s * 0.004, 0.002], [boss.x + s * 0.004, 0.014], [eye.x + s * 0.007, eye.y + 0.002], [eye.x + s * 0.002, eye.y + 0.0075], [eye.x - s * 0.007, eye.y + 0.005], [eye.x - s * 0.007, eye.y - 0.006]], 0.0082, 0.002, 'xy', [0, 0, 0.004], [], 2);      // the short horn up to the pad
}

const all = (house, ...ids) => ids.map(id => [id, house]);
export const BITS_OF = [
  ...all('fencepost', 'syncros-cattle-prod'), ...all('woodpecker', 'syncros-hammerhead'), ...all('asap', 'answer-atac'), ...all('shove', 'ritchey-force'), ...all('potluck', 'salsa-moto'), ...all('ribeye', 'tioga-t-bone'), ...all('level', 'thomson-elite-x4', 'thomson-elite-x4-short'), ...all('corners', 'ritchey-4-axis'), ...all('usher', 'salsa-guide'),
  ...all('vin', 'velo-orange-quill-31', 'velo-orange-threadless', 'velo-orange-threadless-1', 'velo-orange-threadless-26'),
  ...all('queen', 'chris-king-gripnut', 'chris-king-gripnut-1', 'chris-king-gripnut-1-red', 'chris-king-nothreadset', 'collab-queen-brown'), ...all('evening', 'tange-levin'), ...all('morning', 'tange-passage'), ...all('petit', 'stronglight-a9'), ...all('table', 'velo-orange-grand-cru-threaded'), ...all('first', 'dia-compe-aheadset-1'), ...all('winks', 'cane-creek-40'), ...all('winters', 'cane-creek-110'),
  ...all('apiary', 'chris-king-classic', 'chris-king-iso-disc', 'collab-worker-persimmon'), ...all('whetHub', 'white-industries-mi5', 'white-industries-xmr', 'white-industries-eno-eccentric'), ...all('nobbut', 'hope-pro-4', 'hope-pro-2-evo', 'hope-fatsno-177', 'hope-fatsno-197', 'collab-din-heather', 'hope-tech-3-e4', 'hope-tech-4-v4'),
  ...all('nabenHub', 'dt-swiss-350', 'dt-swiss-350-boost', 'dt-swiss-350-big-ride'), ...all('petal', 'onyx-vesper', 'industry-nine-hydra', 'tizzy-last-word-hub'), ...all('plainHub', 'formula-flip-flop'), ...all('fan', 'phil-wood-track', 'phil-wood-touring-135', 'phil-wood-disc-135', 'perpetua-hand-me-down-hub'), ...all('dame', 'normandy-high-flange'), ...all('tough', 'surly-ultra-new-135'), ...all('mitten', 'salsa-mukluk-177'), ...all('femur', 'ringle-super-bubba-boost'),
  ...all('alp03', 'shimano-xt-m755-disc'), ...all('alp15c', 'shimano-xt-m8000-disc'), ...all('alp19c', 'shimano-xt-m8120'), ...all('basin', 'shimano-mt200'), ...all('marble', 'avid-bb7-mtb', 'avid-bb7-road'), ...all('bigred', 'hayes-mag'), ...all('bailiwick', 'hayes-dominion-a4'),
  ...all('whoa', 'sram-level-tlm'), ...all('whoanow', 'sram-code-rsc'), ...all('nelly', 'sram-maven'), ...all('halt', 'magura-mt5'), ...all('plusone', 'trp-spyre', 'trp-spyke', 'trp-hy-rd', 'trp-trail-evo'), ...all('measure', 'growtac-equal'),
  ...all('veeSum', 'shimano-xtr-m950-v'), ...all('veeAlp', 'shimano-xt-m739-v'), ...all('veeMead', 'shimano-deore-lx-m570-v'), ...all('veePinky', 'avid-single-digit-7'), ...all('veeShort', 'tektro-926al'),
  ...all('tri1', 'dia-compe-986', 'dia-compe-986-drilled'), ...all('tri2', 'tektro-cr720'), ...all('tri3', 'tektro-oryx'), ...all('song', 'mafac-cantilever', 'mafac-cantilever-drilled'),
  ...['avid-g2-cleansweep-160', 'avid-roundagain-160', 'hayes-v6-160', 'galfer-wave-180', 'hope-floating-183', 'shimano-sm-rt56-160', 'shimano-sm-rt86-180', 'shimano-sm-rt64-160', 'sram-centerline-203'].map((id, i) => [id, `r${i + 1}`]),
];
