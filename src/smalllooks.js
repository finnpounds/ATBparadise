// How the three small makers' parts are drawn (smallparts.js), in the same words as houses.js.
//   enamel   Kiln Street: fat soft shapes, dipped: one color, then the other, a bare bright line between them.
//   marrow   Marrow: thin titanium tube. At every joint a rope of weld with straw, violet and blue beside it.
//   hobday   Hobday: brass off a lathe: rings, steps and balls, with a band of fine teeth to hold it by.
// This file only makes functions when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, rod, loft, put, discX, isFine } from './partMesh.js';
import { cut, outline, smooth, along } from './houses.js';
import { armOf } from './setlooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, BRIGHT = 0xe2e5ea, STEEL = 0x8d9096, DARK = 0x1c1c1e;
const other = part => part.accent ?? 0x5fb0a8, N = (fine, plain) => isFine() ? fine : plain;
// A thing round the y axis of group o: rows of [up, radius].
const pot = (o, m, rows, n = N(30, 14)) => put(o, new THREE.LatheGeometry(rows.map(([y, r]) => new THREE.Vector2(r, y)), n), m);
// A weld round a tube of radius r that runs along o's y, at height y: the bead, and the colors the heat left to one side of it (s: up or down).
const HEAT = [[0.0014, 0xb08d4f], [0.0030, 0x8a6a93], [0.0047, 0x4d75a6], [0.0066, 0x7f93a3]];
const weld = (o, M, r, y, s = 1) => {
  put(o, new THREE.TorusGeometry(r + 0.0003, 0.0012, 5, N(26, 12)), M(0xa9a69f), [0, y, 0], [Math.PI / 2, 0, 0]);
  let from = 0; for (const [to, ink] of HEAT) { put(o, new THREE.CylinderGeometry(r + 0.00012, r + 0.00012, to - from, N(22, 10), 1, true), M(ink), [0, y + s * (from + to) / 2, 0]); from = to; }
};
const tube = (g, M, m, r, a, b, ends = 3) => { const L = a.distanceTo(b), o = along(g, b.clone().sub(a), a); put(o, new THREE.CylinderGeometry(r, r, L, N(20, 10)), m, [0, L / 2, 0]); if (ends & 1) weld(o, M, r, 0.0008, 1); if (ends & 2) weld(o, M, r, L - 0.0008, -1); return o; };
// A band of fine teeth round the y axis: what your fingers hold.
const teeth = (o, m, r, y, h, n = 34) => { const k = N(n, 14), q = []; for (let i = 0; i < k * 2; i++) { const a = i / (k * 2) * TAU, R = r + (i % 2 ? 0.0009 : 0); q.push([Math.cos(a) * R, Math.sin(a) * R]); } cut(o, m, q, h, 0.0004, 'xz', [0, y, 0]); };

export const small = () => ({
  enamel: {
    face: 0.0076, boss: 0.0082, look: {},
    star(g, { part, M, x, r, from }) {
      const a = M(other(part)), pts = [], five = 5; for (let k = 0; k < five; k++) { const t = k / five * TAU + 0.3, P = (q, w) => [Math.cos(t) * q - Math.sin(t) * w, Math.sin(t) * q + Math.cos(t) * w]; pts.push(P(0.024, -0.0125), P(r * 0.66, -0.0072), P(r - 0.002, -0.0092), P(r + 0.0058, -0.0056), P(r + 0.0072, 0), P(r + 0.0058, 0.0056), P(r - 0.002, 0.0092), P(r * 0.66, 0.0072), P(0.024, 0.0125)); }
      cut(g, a, pts, 0.0062, 0.0019, 'yz', [x - 0.0034, 0, 0], [], 3); turned(g, a, [[from, 0.0168], [x - 0.004, 0.0235], [x - 0.001, 0.0238]], [0, 0, 0], N(28, 12));
      for (let k = 0; k < five; k++) { const t = k / five * TAU + 0.3; discX(g, M(BRIGHT), 0.0036, 0.0018, x - 0.0072, Math.sin(t) * (r + 0.0006), Math.cos(t) * (r + 0.0006), 14); }
    },
    arm(g, { part, M, crank: c }) {                                          // the far end in the second color, up to a line
      const all = smooth([[0, 0.0196], [0.02, 0.0184], [0.055, 0.0148], [c * 0.62, 0.0128], [c - 0.02, 0.0132], [c, 0.0142]], N(28, 10)), y = c * 0.6;
      armOf(g, M(part.color), all, 0.0144, 0.0042, 1);
      const w = 0.0129; cut(g, M(other(part)), outline([[y, w], ...all.filter(([q]) => q > y + 0.004), ].map(([q, k]) => [q, k + 0.0005])).filter(([, q]) => q >= y), 0.0156, 0.0042, 'yz', [0, 0, 0], [], 4);
      cut(g, M(BRIGHT), [[-w - 0.0002, y - 0.0009], [w + 0.0002, y - 0.0009], [w + 0.0002, y + 0.0009], [-w - 0.0002, y + 0.0009]], 0.0154, 0.0038, 'yz');
      turned(g, M(BRIGHT), [[0.0074, 0.0166], [0.0084, 0.016], [0.0084, 0.0142], [0.0074, 0.0136]], [0, 0, 0], N(30, 14));
    },
    neck({ g, M, part, c, at, top, neck, out, axis, side }) {
      const e = t => top.clone().lerp(neck, t), a = M(other(part));
      loft(g, c, [[e(0.08), 0.031, 0.034], [e(0.3), 0.0275, 0.0285], [e(0.6), 0.0265, 0.027]], side, 2.3, N(22, 12), 0.1); loft(g, a, [[e(0.6), 0.0265, 0.027], [e(0.8), 0.028, 0.0284], [e(1.02), 0.034, 0.0325]], side, 2.4, N(22, 12), 0.1);
      loft(g, M(BRIGHT), [[at(e(0.6), out, -0.0009), 0.0274, 0.0278], [at(e(0.6), out, 0.0009), 0.0274, 0.0278]], side, 2.3, N(22, 12), 0.05);
      const o = along(g, axis, at(top, axis, 0.0212)); pot(o, a, [[0, 0.0194], [0.0022, 0.0194], [0.0046, 0.0168], [0.0058, 0.0062]]);
    },
    blade(g, { M, part, c, at }) {
      const rows = [[0, 0.0176, 0.0074], [0.12, 0.0148, 0.0072], [0.4, 0.0118, 0.0064], [0.7, 0.012, 0.006]].map(([t, w, h]) => [at(t), w, h]), tip = [[0.7, 0.012, 0.006], [0.86, 0.0142, 0.0062], [0.95, 0.0158, 0.0066], [1, 0.0132, 0.006]].map(([t, w, h]) => [at(t), w, h]);
      loft(g, c, rows, v(0, 0, 1), 2.2, N(18, 10), 0.4); loft(g, M(other(part)), tip, v(0, 0, 1), 2.2, N(18, 10), 0.5); loft(g, M(BRIGHT), [[at(0.688), 0.0126, 0.0066], [at(0.712), 0.0126, 0.0066]], v(0, 0, 1), 2.2, N(18, 10), 0.05);
    },
    hub(g, { M, part, c, flangeX: f, fr }) {                                 // a cotton reel
      turned(g, M(other(part)), [[-f * 0.94, 0.0225], [-f * 0.66, 0.0168], [-f * 0.3, 0.0152], [f * 0.3, 0.0152], [f * 0.66, 0.0168], [f * 0.94, 0.0225]], [0, 0, 0], N(32, 14)); for (const x of [-1, 1]) turned(g, M(BRIGHT), [[-0.0008, 0.0216], [-0.0008, 0.0234], [0.0008, 0.0234], [0.0008, 0.0216]], [x * f * 0.88, 0, 0], N(32, 14));
      for (const x of [-f, f]) turned(g, c, [[-0.0026, 0.012], [-0.0024, fr - 0.0012], [-0.001, fr], [0.001, fr], [0.0024, fr - 0.0012], [0.0026, 0.012]], [x, 0, 0], N(36, 16));
    },
    collar(g, { M, part, R, h }) { pot(g, M(other(part)), [[-h, R], [-h, R + 0.0009], [-h * 0.5, R + 0.0012], [-h * 0.5, R]]); pot(g, M(BRIGHT), [[-h * 0.54, R], [-h * 0.54, R + 0.0015], [-h * 0.46, R + 0.0015], [-h * 0.46, R]]); },
    handle(o, { M, part, m }) { const R = [[-0.006, 0.0124, 0.0058], [0.012, 0.0098, 0.0054], [0.038, 0.0086, 0.005]], T = [[0.038, 0.0086, 0.005], [0.054, 0.0122, 0.0054], [0.062, 0.0118, 0.0052], [0.067, 0.0078, 0.004]], at = ([y, w, t]) => [v(0.0132 + 0.004 * (y / 0.06) ** 2, y, 0), t, w]; loft(o, m, R.map(at), v(1, 0, 0), 2.2, N(16, 8), 0.4); loft(o, M(other(part)), T.map(at), v(1, 0, 0), 2.2, N(16, 8), 0.5); loft(o, M(BRIGHT), [[0.0372, 0.0092, 0.0056], [0.0388, 0.0092, 0.0056]].map(at), v(1, 0, 0), 2.2, N(16, 8), 0.05); },
    bell(g, { M, part, m }) { const o = new THREE.Group(); o.position.y = 0.0205; g.add(o); pot(o, M(other(part)), [[0, 0.0258], [0.0012, 0.0272], [0.0034, 0.0272], [0.0068, 0.0264]]); pot(o, M(BRIGHT), [[0.0066, 0.0262], [0.0066, 0.0268], [0.008, 0.0264], [0.008, 0.0256]]); pot(o, m, [[0.0078, 0.026], [0.0116, 0.0234], [0.0152, 0.0182], [0.0174, 0.011], [0.018, 0]]); pot(o, M(BRIGHT), [[0.0172, 0.0052], [0.0192, 0.005], [0.0204, 0.0034], [0.0206, 0]]); },
    cups({ M, part, m, top, bottom, r }) { pot(top, m, [[-0.0008, r + 0.0006], [0.0034, r + 0.0038], [0.0072, r + 0.0044], [0.0086, r + 0.003], [0.0088, r - 0.002]]); pot(top, M(BRIGHT), [[0.007, r + 0.0042], [0.0078, r + 0.0049], [0.0086, r + 0.0036]]); pot(top, M(other(part)), [[0.0086, r + 0.0026], [0.0122, r + 0.0012], [0.0146, r - 0.002], [0.0148, r - 0.005]]); pot(bottom, m, [[-0.0084, r - 0.002], [-0.0078, r + 0.0034], [-0.0052, r + 0.0042], [0.0006, r + 0.0006]]); },
    post(g, { M, part, m, r, a, b }) { const o = along(g, b.clone().sub(a), a), L = a.distanceTo(b), y = Math.max(0.004, L - 0.045); pot(o, m, [[0, r], [y, r]]); pot(o, M(other(part)), [[y, r + 0.0001], [L, r + 0.0001]]); pot(o, M(BRIGHT), [[y - 0.0009, r], [y - 0.0009, r + 0.0004], [y + 0.0009, r + 0.0004], [y + 0.0009, r]]); },
  },

  marrow: {
    face: 0.0086, boss: 0.0092, look: {},
    star(g, { part, M, x, r, from }) {
      const m = M(part.color); turned(g, m, [[from, 0.0162], [x - 0.0006, 0.0162]], [0, 0, 0], N(28, 12)); turned(g, M(0xa9a69f), [[x - 0.0072, 0.0162], [x - 0.0062, 0.0174], [x - 0.0052, 0.0162]], [0, 0, 0], N(28, 12));
      for (let k = 0; k < 5; k++) { const t = k / 5 * TAU + 0.3, d = v(0, Math.sin(t), Math.cos(t)), P = q => d.clone().multiplyScalar(q).add(v(x - 0.0048, 0, 0)); tube(g, M, m, 0.0043, P(0.0158), P(r + 0.0004)); rod(g, m, 0.0062, P(r + 0.0014).add(v(-0.0034, 0, 0)), P(r + 0.0014).add(v(0.0036, 0, 0)), N(16, 8)); discX(g, M(DARK), 0.0026, 0.0008, x - 0.0084, P(r + 0.0014).y, P(r + 0.0014).z, 8); }
    },
    arm(g, { part, M, crank: c }) {                                          // a round tube between two rings
      const m = M(part.color); turned(g, m, [[-0.0082, 0.0132], [-0.0082, 0.0176], [-0.0074, 0.0184], [0.0074, 0.0184], [0.0082, 0.0176], [0.0082, 0]], [0, 0, 0], N(34, 16));
      turned(g, m, [[-0.0078, 0], [-0.0078, 0.0128], [-0.007, 0.0136], [0.007, 0.0136], [0.0078, 0.0128], [0.0078, 0]], [0, c, 0], N(26, 12));
      const o = new THREE.Group(); o.scale.set(0.82, 1, 1.16); g.add(o); tube(o, M, m, 0.0094, v(0, 0.0174, 0), v(0, c - 0.0128, 0));
    },
    neck({ g, M, part, c, at, top, neck, out, side, down, axis }) {          // two thin tubes one over the other, drawn together at the bar
      const dn = down ?? side.clone().cross(out).normalize();
      for (const s of [-1, 1]) tube(g, M, c, 0.0074, at(top, out, 0.0176, dn, s * 0.0112), at(neck, out, 0.0008, dn, s * 0.0076));
      const q = top.clone().lerp(neck, 0.58); rod(g, c, 0.0036, at(q, dn, -0.008), at(q, dn, 0.008), N(12, 6));
      const o = along(g, axis, at(top, axis, -0.02)); put(o, new THREE.TorusGeometry(0.0192, 0.0011, 5, N(28, 12)), M(0xa9a69f), [0, 0.0012, 0], [Math.PI / 2, 0, 0]);
    },
    pedal(g, { M, part, w, l }) {                                            // a hoop of tube with ribs across it
      const m = M(part.color), a = w / 2 - 0.0052, b = l / 2 - 0.0052, r = 0.017, pts = []; for (const [sx, sz, from] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 4; k++) { const t = (from + k / 4) * Math.PI / 2; pts.push(v(sx * (a - r) + Math.cos(t) * r, 0, sz * (b - r) + Math.sin(t) * r)); }
      put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.2), N(72, 28), 0.0052, N(12, 6), true), m);
      rod(g, m, 0.0094, v(-w * 0.48, 0, 0), v(w * 0.48, 0, 0), N(24, 12));
      for (const x of [-0.5, 0, 0.5]) for (const z of [-1, 1]) tube(g, M, m, 0.0038, v(x * a, 0, z * 0.0088), v(x * a, 0, z * (b - 0.004)));
      for (const z of [-1, 1]) for (const x of [-0.62, -0.25, 0.25, 0.62]) for (const y of [-1, 1]) put(g, new THREE.CylinderGeometry(0.0012, 0.0014, 0.0038, 6), M(STEEL), [x * a, y * 0.0064, z * b]);
    },
    collar(g, { M, R, h }) { for (const y of [-0.0012, -h + 0.0012]) put(g, new THREE.TorusGeometry(R + 0.0004, 0.0011, 5, N(30, 14)), M(0xa9a69f), [0, y, 0], [Math.PI / 2, 0, 0]); let at = 0.0026; for (const [to, ink] of HEAT) { const y = to * 0.6 + 0.0026; if (y < h - 0.002) put(g, new THREE.CylinderGeometry(R + 0.0003, R + 0.0003, y - at, N(28, 14), 1, true), M(ink), [0, -(at + y) / 2, 0]); at = y; } },
    handle(o, { M, m }) { const a = v(0.012, 0.004, 0), b = v(0.0165, 0.06, 0); tube(o, M, m, 0.0043, a, b, 1); const t = along(o, b.clone().sub(a), b); put(t, new THREE.TorusGeometry(0.0034, 0.0011, 6, N(18, 8)), m, [0, 0, 0], [Math.PI / 2, 0, 0]); put(t, new THREE.CircleGeometry(0.0031, N(14, 8)), M(DARK), [0, 0.0003, 0], [-Math.PI / 2, 0, 0]); rod(o, m, 0.0068, v(0.0085, 0, 0), v(0.0158, 0, 0), N(18, 8)); },
    post(g, { M, m, r, a, b }) { rod(g, m, r, a, b, N(26, 14)); const L = a.distanceTo(b), o = along(g, b.clone().sub(a), a); weld(o, M, r, L - 0.001, -1); },
  },

  hobday: {
    face: 0.007, look: {},
    neck({ g, M, part, c, at, top, neck, out, axis }) {
      const L = top.distanceTo(neck), o = along(g, neck.clone().sub(top), top); pot(o, c, [[0.016, 0.0152], [0.0205, 0.0152], [0.0215, 0.014], [0.0225, 0.0122], [0.027, 0.0112], [L * 0.5, 0.0104], [L - 0.013, 0.0116], [L - 0.0115, 0.0142], [L - 0.007, 0.0148], [L + 0.001, 0.0148]]);
      teeth(o, M(0x9d7435), 0.0113, L * 0.5, Math.min(0.014, L * 0.24)); const cap = along(g, axis, at(top, axis, 0.0258)); pot(cap, c, [[0, 0.0162], [0.003, 0.0158], [0.0052, 0.0126], [0.006, 0.0056], [0.0078, 0.0044], [0.0084, 0]]);
    },
    hub(g, { M, c, flangeX: f, fr }) {
      turned(g, c, [[-f, 0.0172], [-f * 0.84, 0.0168], [-f * 0.8, 0.0136], [-f * 0.5, 0.0128], [-f * 0.44, 0.016], [f * 0.44, 0.016], [f * 0.5, 0.0128], [f * 0.8, 0.0136], [f * 0.84, 0.0168], [f, 0.0172]], [0, 0, 0], N(32, 14));
      const o = along(g, v(1, 0, 0)); teeth(o, M(0x9d7435), 0.0163, 0, f * 0.6, 40);
      for (const x of [-f, f]) { turned(g, c, [[-0.0028, 0.0118], [-0.0028, fr * 0.66], [-0.0018, fr * 0.7], [-0.0018, fr - 0.001], [0, fr], [0.0018, fr - 0.001], [0.0018, fr * 0.7], [0.0028, fr * 0.66], [0.0028, 0.0118]], [x, 0, 0], N(36, 16)); }
    },
    collar(g, { M, R, h }) { for (const y of [-0.0009, -h + 0.0009]) pot(g, M(0xc9a05a), [[y - 0.0009, R], [y, R + 0.0018], [y + 0.0009, R]]); const m = M(0x7d5a26), n = N(26, 12); for (const [y, k] of [[-h * 0.36, 0], [-h * 0.64, 0.5]]) for (let i = 0; i < n; i++) { const a = (i + k) / n * TAU, d = v(Math.cos(a), 0, Math.sin(a)); put(g, new THREE.CircleGeometry(0.0013, 8), m, [d.x * (R + 0.0003), y, d.z * (R + 0.0003)]).quaternion.setFromUnitVectors(v(0, 0, 1), d); } },
    handle(o, { M, m }) { const t = along(o, v(0.06, 1, 0), v(0.0128, 0, 0)); pot(t, m, [[-0.0062, 0], [-0.006, 0.0042], [-0.003, 0.0062], [0.003, 0.0062], [0.006, 0.0042], [0.0085, 0.0036], [0.01, 0.0048], [0.0115, 0.0036], [0.034, 0.0028], [0.0355, 0.0044], [0.037, 0.003], [0.039, 0.0034]]); teeth(t, M(0x9d7435), 0.0046, 0.0445, 0.011, 18); pot(t, m, [[0.05, 0.0046], [0.052, 0.0054], [0.0555, 0.0048], [0.058, 0.003], [0.0588, 0]]); },
    bell(g, { M, m }) { const o = new THREE.Group(); o.position.y = 0.0205; g.add(o); pot(o, m, [[0, 0.0262], [0.0006, 0.0274], [0.002, 0.0276], [0.0028, 0.0262], [0.0052, 0.0256], [0.0104, 0.0232], [0.0146, 0.0184], [0.017, 0.0118], [0.0178, 0.0052], [0.019, 0.0042], [0.0205, 0.0034]], N(40, 18)); teeth(o, M(0x9d7435), 0.0052, 0.0222, 0.0034, 20); pot(o, m, [[0.0238, 0.0052], [0.0256, 0.0044], [0.0264, 0]]); },
    cups({ M, m, top, bottom, r }) { for (const [o, s, y] of [[top, 1, 0], [bottom, -1, 0]]) { teeth(o, M(0x9d7435), r + 0.0018, y + s * 0.0046, 0.0044, 52); for (const k of [0.0014, 0.0078]) pot(o, m, [[y + s * k - 0.0008, r], [y + s * k - 0.0006, r + 0.0032], [y + s * k + 0.0006, r + 0.0032], [y + s * k + 0.0008, r]]); } pot(top, M(0xc9a05a), [[0.0086, r + 0.001], [0.0108, r - 0.0006], [0.0124, r - 0.001], [0.014, r - 0.004]]); },
  },
});
