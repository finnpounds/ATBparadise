// The same companies in other years, and Harukaze before it closed (Finn, 2026-12-28: "I want there to be different years of the component brands, like in real life."). Same words as
// setlooks.js, whose tools these use. What a family keeps from year to year is one thing you can name; the rest is of its time.
//   serow86     Kamoshika 86: the same heads, gold on black.
//   rain03      Rainshadow 03: the smooth skin gone darker, a long dark slit let into it.
//   rain19      Rainshadow 19: nearly black, closed all over, one pale edge like a wet road.
//   scree       Knurl Scree 95: soft light gray, square, three slashes on everything: blue, gold and red (Finn, 2026-12-28: "make scree like the shimano tricolor colors").
//   cavalcata  Rondella Cavalcata 89: a road maker's mountain group. Heavy, fluted, polished, a horseshoe cut in it (Finn, 2026-12-28: "make the groupset logo like a horseshoe, and change the name to something equestrian").
//   kogarashi   Harukaze Kogarashi 92: gun gray, slim, and a red cap wherever grease goes in.
//   tsubame     Harukaze Tsubame 79: silver plates and gold ones, narrow, a swallow on the big faces.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, box, rod, loft, put, discX, isFine } from './partMesh.js';
import { cut, outline, smooth, circle, poly } from './houses.js';
import { SETS, kamoshika, trigger, blade, smoothBlade, upright, spider, armOf } from './setlooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, STEEL = 0x8d9096, BRIGHT = 0xe2e5ea, GOLD = 0xc2a25c, RED = 0xc23b2e, turnZ = [0, -Math.PI / 2, 0], turnY = [0, 0, Math.PI / 2];
const at2 = (a, r, q = 0) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q];
// Marks cut in the metal, each drawn [across, up] about 2 tall, laid on a plane at a place, turned and sized.
export const mark = (shapes, ...inks) => (g, M, size, plane, at, turn = 0) => { const c = Math.cos(turn) * size, s = Math.sin(turn) * size; shapes().forEach((p, i) => cut(g, M(inks[i % inks.length]), p.map(([x, y]) => [x * c - y * s, x * s + y * c]), 0.0006, 0.0001, plane, at)); };
const TRI = [0x24519f, 0xe3b23a, 0xc93a30];                                  // from memory of the real group's badge, not from a photo
const shoe = () => {                                                         // a horseshoe, open end down: broad at the toe, narrowing to heels that turn in, seven nail holes left bright
  const n = 22, P = (t, k) => { const a = -Math.PI * 0.34 + t * Math.PI * 1.68, w = 0.46 - 0.2 * Math.abs(t - 0.5) * 2, r = 1 - k * w; return [Math.cos(a) * r * 0.86, Math.sin(a) * r * (Math.sin(a) < 0 ? 1.12 : 1) + 0.04]; }, arc = (k, t0 = 0, t1 = 1) => Array.from({ length: n + 1 }, (_, i) => P(t0 + (t1 - t0) * i / n, k));
  return [[...arc(0), ...arc(1).reverse()], ...[0.1, 0.22, 0.35, 0.5, 0.65, 0.78, 0.9].map(t => [P(t - 0.02, 0.36), P(t + 0.02, 0.36), P(t + 0.02, 0.66), P(t - 0.02, 0.66)])];
};
const WING = [[0, 0.5], [0.12, 0.34], [0.5, 0.5], [0.86, 0.36], [1.2, 0], [0.76, 0.12], [0.38, 0.08], [0.16, -0.16], [0.12, -0.42], [0.42, -1], [0.02, -0.56]];
const swallow = () => [[...WING, ...WING.slice(1).reverse().map(([x, y]) => [-x, y])]];
const slashes = () => [-1, 0, 1].map(k => [[k * 0.62 - 0.36, -0.8], [k * 0.62 - 0.06, -0.8], [k * 0.62 + 0.36, 0.8], [k * 0.62 + 0.06, 0.8]]);
const MARK = { shoe: mark(shoe, 0x3a3d42, ...Array(7).fill(BRIGHT)), swallow: mark(swallow, 0x2a2c31), gild: mark(swallow, GOLD), slash: mark(slashes, ...TRI) };
// The cap over a grease port, with a dimple: red, or blue or brass (Finn, 2026-12-28: "make the red screws a different color sometimes. maybe blue, or brass"): the part's accent. s: which way along x it faces.
const DIM = { [RED]: 0x6e1f18, 0x2f6fc4: 0x173a6b, 0xc49a4a: 0x6d5222 };
const port = (g, M, x, y, z, s = 1, r = 0.0036, k = RED) => { discX(g, M(k), r, 0.0016, x, y, z, 14); discX(g, M(DIM[k] ?? 0x6e1f18), r * 0.42, 0.0006, x + s * 0.0008, y, z, 8); };

// A forged group of the seventies to the nineties, from its proportions. arm: crank rows from the length c. flute: [from, to (from the pedal), half width] or null; sp: the spider's five numbers
// (setlooks.js); badge: a mark and its size; line: what flutes are filled with; lid: the thumb shifter's cap.
export const forged = ({ rows, deep = 0.0132, bev = 0.0028, flute = null, line = 0x3a3d43, sp, badge = null, size = 0.0076, trim = BRIGHT, lid = null, slim = 1, blades, hub: H, grease = false }) => ({
  spider(g, o) { spider(g, o.alloy, o, ...sp); turned(g, o.alloy, [[o.x - 0.0036, 0.012], [o.x - 0.003, 0.0205], [o.x + 0.0066, 0.0225]], [0, 0, 0], 26); },
  arm(g, { part, M, crank: c }) {
    const R = smooth(rows(c)), holes = [];
    if (flute) { const [a, b, w] = flute, f = smooth([[a, 0.0006], [a + 0.01, w], [c - b - 0.012, w * 0.82], [c - b, 0.0006]], 10); holes.push([...f.map(([y, x]) => [x, y]), ...f.map(([y, x]) => [-x, y]).reverse()]); }
    armOf(g, M(part.color), R, deep, bev, 1, holes); if (holes.length) cut(g, M(line), holes[0], deep * 0.62, 0.0002, 'yz');
    const X = deep / 2 + bev * 0.8; if (badge) badge(g, M, size, 'yz', [X, 0.0475, 0], Math.PI);
    if (grease) port(g, M, X + 0.0004, 0.034, 0, 1, 0.0036, part.accent);
    turned(g, M(trim), [[X - 0.0008, 0.0158], [X + 0.0006, 0.0152], [X + 0.0006, 0.0132], [X - 0.0008, 0.0128]], [0, 0, 0], 28);
  },
  // An upright cantilever: broad and round at the pivot, waisted over the pad's clamp, thin to the wire.
  canti({ g, M, part, c, s, boss, tip, eye }) {
    const f = isFine(), P = (x, y) => v(boss.x + s * x, y, 0.004), far = Math.abs(tip.x - boss.x), k = slim;
    loft(g, c, [[P(0, -0.0095), 0.009, 0.0135], [P(0, -0.004), 0.0125, 0.0215], [P(0.0004, 0.005), 0.0132, 0.0218 * k], [P(0.0018, 0.016), 0.0122, 0.0168 * k], [P(0.005, 0.03), 0.0114, 0.0158 * k], [P(far * 0.42, 0.046), 0.01, 0.0122 * k], [P(far * 0.74, 0.066), 0.0084, 0.0098 * k], [P(far, tip.y), 0.008, 0.0104], [P(far + 0.0016, tip.y + 0.0052), 0.0058, 0.006]], v(0, 0, 1), 3, f ? 18 : 8, 0.5);
    turned(g, c, [[0.0096, 0], [0.0096, 0.0112], [0.0134, 0.0112], [0.0144, 0.0102], [0.0146, 0]], [boss.x, boss.y, 0], f ? 30 : 14, turnZ); turned(g, M(trim), [[0.0102, 0.011], [0.0102, 0.012], [0.0118, 0.012], [0.0118, 0.011]], [boss.x, boss.y, 0], f ? 30 : 14, turnZ);
    if (badge) badge(g, M, 0.0074, 'xy', [boss.x, boss.y, 0.0147]);
    if (grease) turned(g, M(part.accent ?? RED), [[0.0144, 0], [0.0144, 0.0036], [0.0158, 0.003], [0.0159, 0]], [boss.x, boss.y, 0], 16, turnZ);
    if (f) for (const z of [-0.0056, -0.0076]) put(g, new THREE.TorusGeometry(0.0094, 0.0009, 6, 26), M(STEEL), [boss.x, boss.y, z]);
    rod(g, c, 0.0082, v(eye.x - s * 0.0074, eye.y, 0.004), v(eye.x + s * 0.0082, eye.y, 0.004), f ? 22 : 10); rod(g, M(trim), 0.0072, v(eye.x + s * 0.0082, eye.y, 0.004), v(eye.x + s * 0.0098, eye.y, 0.004), f ? 20 : 8); rod(g, M(STEEL), 0.0054, v(eye.x + s * 0.0098, eye.y, 0.004), v(eye.x + s * 0.0142, eye.y, 0.004), 6);
  },
  blade(g, { M, c, at }) { smoothBlade(g, c, at, blades); if (badge) badge(g, M, 0.0064, 'xz', [-0.0008, 0.0142, 0.0215], Math.PI); },
  // A drum on the bar with a lid, and the lever off the side of it.
  thumb(g, { M, part, c }) {
    put(g, new THREE.CylinderGeometry(0.0128, 0.014, 0.011, 28), c, [0, 0.0185, 0.004]); put(g, new THREE.CylinderGeometry(0.0142, 0.0142, 0.0022, 28), M(line), [0, 0.0146, 0.004]); put(g, new THREE.CylinderGeometry(0.0112, 0.0128, 0.0024, 28), lid == null ? c : M(lid), [0, 0.0252, 0.004]);
    if (badge) badge(g, M, 0.0076, 'xz', [0, 0.0267, 0.004], Math.PI); if (grease) { put(g, new THREE.CylinderGeometry(0.0034, 0.0038, 0.0018, 14), M(part.accent ?? RED), [0, 0.0272, 0.004]); }
    loft(g, c, [[v(-0.008, 0.0195, -0.004), 0.0102, 0.005], [v(-0.021, 0.0225, -0.0165), 0.0072, 0.0042], [v(-0.031, 0.0275, -0.0275), 0.0084, 0.004], [v(-0.0375, 0.032, -0.036), 0.013, 0.0042], [v(-0.0405, 0.0335, -0.0405), 0.0092, 0.0034]], v(0.7, 0, -0.7), 2.6, 14, 0.4);
  },
  hub(g, { M, part, c, flangeX: f, fr }) {
    turned(g, c, [[-f * 0.94, H.end], [-f * 0.74, H.mid], [f * 0.74, H.mid], [f * 0.94, H.end]], [0, 0, 0], 30); if (H.band) H.band.forEach((k, i) => turned(g, M(k), [[-0.0018, H.mid], [-0.0016, H.mid + 0.0006], [0.0016, H.mid + 0.0006], [0.0018, H.mid]], [(i - (H.band.length - 1) / 2) * 0.005, 0, 0], 28));
    for (const x of [-f, f]) if (H.holes) cut(g, c, circle(0, 0, fr, 36), 0.0034, 0.0008, 'yz', [x, 0, 0], Array.from({ length: H.holes }, (_, k) => circle(...at2(k / H.holes * TAU, (fr + H.end) / 2 - 0.0016), (fr - H.end) * 0.26, 12))); else turned(g, c, [[-0.0024, 0.012], [-0.002, fr - 0.0006], [0, fr], [0.002, fr - 0.0006], [0.0024, 0.012]], [x, 0, 0], 34);
    if (grease) for (const x of [-f * 0.5, f * 0.5]) put(g, new THREE.CylinderGeometry(0.0034, 0.0036, 0.0022, 14), M(part.accent ?? RED), [x, H.mid + 0.0008, 0]);
  },
  cups({ M, part, top, bottom, r }) { for (const [o, y] of [[top, 0.003], [bottom, -0.0028]]) turned(o, M(grease ? part?.accent ?? RED : line), [[y - 0.0006, r], [y - 0.0006, r + 0.0014], [y + 0.0006, r + 0.0014], [y + 0.0006, r]], [0, 0, 0], 28, turnY); },
  handle(o, { m }) { loft(o, m, [[-0.006, 0.0118, 0.005], [0.01, 0.0094, 0.0046], [0.034, 0.0082, 0.004], [0.052, 0.012, 0.0042], [0.062, 0.0092, 0.0036]].map(([y, w, t]) => [v(0.0128 + 0.004 * (y / 0.06) ** 2, y, 0), t, w]), v(1, 0, 0), 2.8, 14, 0.4); },
});
export const onKnuckle = badge => (g, { M, X, mid, tilt }) => badge(g, M, 0.0062, 'yz', [X - 0.0004, mid[1] + 0.0004, mid[0]], tilt);
export const stone = (g, m, c, W, deep, top = 0) => { const n = isFine() ? 22 : 10, rows = smooth(W, n), w0 = rows[0][1] * 2; loft(g, m, [[v(0, -0.0182, 0), deep * 0.74, w0 * 0.31], [v(0, -0.0135, 0), deep * 0.92, w0 * 0.7], [v(0, -0.007, 0), deep * 0.99, w0 * 0.92], ...rows.map(([y, w]) => [v(0, y, 0), deep - top * Math.sin(y / c * Math.PI), w * 2]), [v(0, c + 0.0058, 0), deep * 0.96, 0.0242], [v(0, c + 0.0106, 0), deep * 0.86, 0.0162], [v(0, c + 0.0132, 0), deep * 0.68, 0.0078]], v(1, 0, 0), 3.2, 20, 0.1); };

export const years = () => ({
  serow86: { ...kamoshika({ ink: GOLD, line: GOLD, ring: GOLD, plate: 0x2b2c30, profile: 'hook' }), look: { fd: 'old', plate: 0x2b2c30, pulley: GOLD, thumb: 'serow', ink: '#c2a25c' } },

  rain03: {
    ...SETS.pewter, look: { fd: 'sleek', plate: 0x5b6672, indicator: true, ink: '#b9c4d1', body: 0x566170 },
    mech: { ...SETS.pewter.mech, profile: 'bow', link: [[-26, 15, 8], [-6, 13, 9.4], [17, 6, 9]], p: [[7, 15], [18, 19], [28, 14], [33, 2], [29, -11], [19, -18], [10, -13], [7, -3]], open: undefined, form: undefined, round: 7, cage: [15.5, 9.4, 18.5], loop: 2.8, pierce: undefined },
    arm(g, { part, M, crank: c }) { stone(g, M(part.color), c, [[0, 0.0196], [0.02, 0.0176], [0.055, 0.0128], [c * 0.55, 0.0114], [c * 0.85, 0.0122], [c, 0.0136]], 0.0158, 0.0012); cut(g, M(0x23282e), outline(smooth([[0.042, 0.0008], [0.054, 0.003], [c * 0.6, 0.0024], [c - 0.03, 0.0008]])), 0.0157, 0.0002, 'yz'); },
    caliper(k, { M, part, y }) { for (const e of [-1, 1]) box(k, M(0xb9c4d1), [0.0006, 0.0014, 0.03], [e * 0.0152, y + 0.0062, 0]); },
    vents: ({ r1, r2 }) => Array.from({ length: 7 }, (_, k) => { const a = k / 7 * TAU, q = []; for (let i = 0; i <= 6; i++) q.push(at2(a + 0.1 + i / 6 * 0.5, r1 + 0.0004 + (r2 - r1) * (i / 6) ** 1.6 * 0.96)); for (let i = 6; i >= 0; i--) q.push(at2(a + 0.62 + i / 6 * 0.24, r1 + 0.0004 + (r2 - r1) * i / 6 * 0.96)); return q; }),
  },

  rain19: {
    ...SETS.towpath, paddle: undefined, face: 0.0074, look: { pulley: 0x7d8a98, fd: 'side', clutch: true, plate: 0x2f343b, body: 0x2a2e34, cage: 0x24282d, ink: '#aebdcc' },
    mech: { ...SETS.towpath.mech, profile: 'rails', link: [[-13, 23, 9], [1, 17.5, 11.5], [15, 8, 10.6]], round: 12, cage: [15, 9.8, 18.5] },
    star(g, { part, M, x, r, from }) {                                       // four arms swelling into the ring, no edge where they meet
      const m = M(part.color), pts = []; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.3; for (const [t, q, w] of [[-0.62, 0.028, 0], [-0.2, r * 0.62, -0.001], [-0.17, r - 0.008, 0], [-0.3, r + 0.004, 0], [0.3, r + 0.004, 0], [0.17, r - 0.008, 0], [0.2, r * 0.62, 0.001], [0.62, 0.028, 0]]) pts.push(at2(a + t, q, w)); }
      cut(g, m, pts, 0.0056, 0.0016, 'yz', [x - 0.0032, 0, 0], [], 3); turned(g, m, [[from, 0.0162], [from + (x - from) * 0.6, 0.0186], [x - 0.0012, 0.027]], [0, 0, 0], 30);
      turned(g, M(part.accent), [[x - 0.0072, r - 0.0034], [x - 0.0074, r - 0.0028], [x - 0.0074, r - 0.0022], [x - 0.0072, r - 0.0016]], [0, 0, 0], 48);
    },
    arm(g, { part, M, crank: c }) { stone(g, M(part.color), c, [[0, 0.02], [0.022, 0.0182], [0.06, 0.0142], [c * 0.6, 0.012], [c * 0.86, 0.0124], [c, 0.0136]], 0.0156); cut(g, M(part.accent), [[0.0116, 0.034], [0.0128, 0.04], [0.0104, 0.066], [0.0078, c * 0.62], [0.0082, c - 0.03], [0.0074, c - 0.034], [0.0068, c * 0.62], [0.0092, 0.066]], 0.0148, 0.0002, 'yz'); },
    cog(g, { M, color, teeth, x, TOOTH }) { const r1 = teeth * TOOTH - 0.0118, n = r1 > 0.05 ? 9 : 7; cut(g, M(color), circle(0, 0, r1 + 0.0004, 44), 0.0017, 0.0002, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18), ...Array.from({ length: n }, (_, k) => { const a = k / n * TAU, w = TAU / n * 0.36; return [at2(a - w * 0.7, 0.021), at2(a, 0.0202), at2(a + w * 0.7, 0.021), at2(a + w, r1 - 0.004), at2(a + w * 0.7, r1 - 0.0016), at2(a - w * 0.7, r1 - 0.0016), at2(a - w, r1 - 0.004)]; })]); },
    pod(g, o) { trigger(g, o, smooth([[-0.0165, 0.012], [0, 0.019], [0.0165, 0.012]], 8).map(([x, z]) => [x, z]).concat([[0.0165, -0.01], [0.006, -0.0185], [-0.012, -0.0165]]), { cover: o.M(0x3a4048), b: 0.003 }); },
    vents: undefined,
  },

  scree: {
    ...forged({ rows: c => [[0, 0.0188], [0.03, 0.0172], [0.06, 0.0136], [c - 0.03, 0.012], [c, 0.0136]], deep: 0.0128, bev: 0.002, sp: [0.0128, 0.0084, 0.006, 0.0012, 0.86], badge: MARK.slash, size: 0.0084, trim: BRIGHT, line: 0x7f848c, blades: [[0, 0.0178, 0.0074], [0.2, 0.0142, 0.0072], [0.8, 0.013, 0.0064], [1, 0.0116, 0.0056]], hub: { end: 0.0165, mid: 0.0148, band: TRI } }),
    face: 0.008, boss: 0.0082, ribs: TRI, look: { fd: 'side', plate: 0xa9aeb5, body: 0xb7bbc1, cage: 0x8f949c, ink: '#3c4046' },
    mech: { profile: 'slab', arm: [[0, 39, 13.5], [-14, 36, 12], [-27, 25, 11]], link: [[-25, 21, 11.5], [16, 6, 11.5]], square: true, stop: [[-25, 26, 8], [-38, 30, 6]], barrel: [[-36, 24], [-52, 27], 6], tongue: [[-7, 9, 7], [-8, -2, 6]], p: [[5, 17], [22, 21], [34, 11], [34, -8], [24, -18], [8, -16]], round: 3, cage: [17, 11, 18], loop: 0, plain: true },
    more: onKnuckle(MARK.slash),
    vee({ g, M, c, s, X, top }) {
      cut(g, c, [[0.036, -0.012], [0.057, -0.012], [0.0605, 0.02], [0.0605, 0.052], [0.054, top + 0.002], [0.0405, top + 0.002], [0.0405, 0.052], [0.0375, 0.02]].map(([x, y]) => [X(s * x), y]), 0.0108, 0.0022, 'xy', [0, 0, 0.004], [[[0.0455, 0.05], [0.0545, 0.05], [0.0505, 0.086], [0.0455, 0.086]].map(([x, y]) => [X(s * x), y])], 3);
      MARK.slash(g, M, 0.0068, 'xy', [X(s * 0.05), 0.012, 0.0102]);
    },
  },

  cavalcata: {
    ...forged({ rows: c => [[0, 0.0202], [0.02, 0.0184], [0.05, 0.0148], [c * 0.55, 0.0124], [c * 0.84, 0.012], [c, 0.0142]], deep: 0.0142, bev: 0.0034, flute: [0.066, 0.03, 0.0036], line: 0x8a8e95, sp: [0.0118, 0.0074, 0.0062, 0.002, 0.68], badge: MARK.shoe, size: 0.0096, slim: 1.12, blades: [[0, 0.0192, 0.0074], [0.12, 0.0166, 0.0072], [0.4, 0.0126, 0.0062], [0.78, 0.0114, 0.0056], [0.95, 0.0142, 0.0062], [1, 0.0118, 0.0054]], hub: { end: 0.0165, mid: 0.0136, holes: 9 } }),
    face: 0.0074, boss: 0.0078, look: { fd: 'old', plate: 0xe2e5ea, ink: '#55595f' },
    mech: { profile: 'shoe', arm: [[0, 39, 14.5], [-13, 35, 12], [-25, 26, 11.5]], link: [[-23, 17, 13], [-4, 13, 14], [16, 7, 12]], round: 11, barrel: [[-34, 20], [-50, 22], 5.6], disc: true, plain: true, tongue: [[-6, 6, 6.6], [-5, -7, 6]], p: { strap: [[19, 7, 13.5], [20, -5, 14]] }, pbolt: [20, -2], cage: [17, 10.5, 18], loop: 4.2 },
    more: onKnuckle(MARK.shoe),
  },

  kogarashi: {
    ...forged({ rows: c => [[0, 0.0178], [0.02, 0.0158], [0.052, 0.0118], [c * 0.6, 0.0098], [c * 0.86, 0.0102], [c, 0.0124]], deep: 0.0126, bev: 0.0034, sp: [0.0106, 0.007, 0.005, 0.0016, 0.7], line: 0x2a2b2f, grease: true, slim: 0.86, trim: 0xb9bdc4, blades: [[0, 0.0168, 0.0066], [0.1, 0.014, 0.0064], [0.36, 0.0102, 0.0056], [0.8, 0.0098, 0.005], [0.95, 0.0114, 0.0054], [1, 0.0094, 0.0046]], hub: { end: 0.0156, mid: 0.0128 } }),
    face: 0.0068, boss: 0.0072, look: { fd: 'old', plate: 0x7b7f87, ink: '#e2e5ea' },
    mech: { profile: 'plank', name: 1.15, arm: [[0, 39, 11.5], [-9, 30, 9], [-17, 17, 9], [-19, 6, 8.6]], link: [[-17, 7, 8.6], [16, 13, 8.2]], barrel: [[-24, 9], [-40, 9], 4.2], tongue: [[-3, 4, 5], [-2, -8, 4.4]], p: { strap: [[19, 12, 10], [21, -4, 10.5]] }, pbolt: [20.5, -2], cage: [15, 8.6, 17], loop: 3 },
    more(g, { M, part, X, e0, e1 }) { for (const [z, y] of [e0, e1]) port(g, M, X - 0.0008, y, z, -1, 0.0038, part.accent); },
  },

  tsubame: {
    ...forged({ rows: c => [[0, 0.0174], [0.018, 0.0152], [0.044, 0.0112], [c * 0.6, 0.0092], [c * 0.88, 0.0098], [c, 0.0122]], deep: 0.0118, bev: 0.0026, flute: [0.066, 0.024, 0.0026], line: GOLD, sp: [0.0094, 0.0062, 0.0046, 0.0012, 0.66], badge: MARK.swallow, size: 0.0072, trim: GOLD, lid: GOLD, slim: 0.8, blades: [[0, 0.0162, 0.0062], [0.1, 0.0136, 0.0062], [0.4, 0.0098, 0.0054], [0.9, 0.0094, 0.0048], [1, 0.0086, 0.0044]], hub: { end: 0.0142, mid: 0.0112, band: [GOLD], holes: 12 } }),
    gold: GOLD, face: 0.0062, boss: 0.0068, look: { fd: 'old', plate: GOLD, ink: '#2a2c31' },
    mech: { profile: 'swallow', arm: [[0, 39, 10], [-8, 30, 7.6], [-16, 19, 7.4], [-20, 9, 7.6]], link: [[-19, 10, 7], [17, 14, 6.4]], barrel: [[-26, 12], [-40, 13], 3.6], plain: true, tongue: [[-3, 5, 4.4], [-2, -8, 3.8]], p: { strap: [[20, 13, 8.6], [22, -4, 9]] }, pbolt: [21, -2], cage: [14, 7.4, 16], loop: 3.4 },
    more(g, { M, X, e0, e1 }) { for (const [z, y] of [e0, e1]) { discX(g, M(GOLD), 0.0054, 0.002, X - 0.0008, y, z, 20); discX(g, M(0x2a2c31), 0.002, 0.0006, X - 0.002, y, z, 6); } },
  },
});
