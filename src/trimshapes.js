// Shapes for the pedals and lamps in trimparts.js: a table of each by name (a pedal's `look.pedal`, a lamp's `style`). Our own drawings.
import * as THREE from 'three';
import { turned, box, ball, rod, loft, put, discX, isFine } from './partMesh.js';
import { cut, circle } from './houses.js';
import { handsPedal } from './handslooks.js';
import { springPedal } from './springlooks.js';
import { vanePedal } from './proplooks.js';
import { linePedal } from './linelooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const tube = (g, m, r, pts, closed = false) => put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), pts.length * (isFine() ? 7 : 3), r, isFine() ? 10 : 5, closed), m);

// A pedal's axle runs along x, s says which way is out; its toe is +z.
export const PEDALS = {
  hands: (g, o) => handsPedal(g, o),
  springs: (g, o) => springPedal(g, o),
  vanes: (g, o) => vanePedal(g, o),
  line: (g, o) => linePedal(g, o),
  // An open cage either side of a slim body, toothed at the back, with a steel toe clip over the front and a leather strap through it.
  clips(g, { M, part, c, w, l, s }) {
    const steel = M(0xc9cdd3), strap = M(part.strap), slim = part.look.slim, h = slim ? 0.017 : 0.02, a = w / 2, b = l / 2, n = 9;
    const edge = top => Array.from({ length: n * 2 + 1 }, (_, i) => [-a + w * i / (n * 2), top * (h / 2 + (i % 2 ? 0 : 0.0028))]);
    cut(g, c, [...edge(-1), ...edge(1).reverse()], 0.0024, 0.0004, 'xy', [0, 0, -b], slim ? [] : [-0.28, 0, 0.28].map(k => circle(k * w, 0, 0.0052, isFine() ? 16 : 6)));
    cut(g, c, [[-a, -h * 0.4], [a, -h * 0.4], [a, h * 0.4], [-a, h * 0.4]], 0.0024, 0.0006, 'xy', [0, 0, b]);
    for (const e of [-1, 1]) cut(g, c, [[-b, -h * 0.36], [-b * 0.3, -h * 0.62], [b * 0.3, -h * 0.62], [b, -h * 0.36], [b, h * 0.36], [b * 0.3, h * 0.62], [-b * 0.3, h * 0.62], [-b, h * 0.36]], 0.003, 0.0008, 'yz', [e * (a - 0.002), 0, 0], [circle(-b * 0.55, 0, 0.0042, 12), circle(b * 0.55, 0, 0.0042, 12)]);
    discX(g, c, 0.0088, w * 0.95, 0, 0, 0, 18); discX(g, c, 0.0108, w * 0.22, -s * w * 0.36, 0, 0, 18);
    for (const x of [-0.017, 0.017]) tube(g, steel, 0.0019, [v(x, -0.004, b + 0.002), v(x, 0.004, b + 0.03), v(x * 1.15, 0.022, b + 0.054), v(x * 1.05, 0.045, b + 0.052), v(x * 0.75, 0.061, b + 0.028), v(x * 0.5, 0.064, b + 0.008)]);    // the clip: two wires over the toe, joined at the strap
    box(g, steel, [0.042, 0.011, 0.0018], [0, 0, b + 0.0022]); box(g, steel, [0.024, 0.0016, 0.014], [0, 0.0638, b + 0.006]);
    const zs = b * 0.1, up = 0.062, wide = a + 0.0085, L = s < 0 ? wide : a + 0.0014, Q = s < 0 ? a + 0.0014 : wide, ring = [v(-L, -0.001, zs), v(-L, 0.026, zs + 0.004), v(-L * 0.62, up - 0.004, zs + 0.012), v(0, up + 0.003, zs + 0.015), v(Q * 0.62, up - 0.004, zs + 0.012), v(Q, 0.026, zs + 0.004), v(Q, -0.001, zs), v(0, -0.0105, zs)];   // close to the pedal on the crank's side
    const path = new THREE.CatmullRomCurve3(ring, true, 'centripetal'), N = isFine() ? 44 : 16; loft(g, strap, Array.from({ length: N + 1 }, (_, i) => [path.getPoint(i / N), 0.011, 0.0021]), v(0, 0, 1), 5, 8, 0);
    box(g, steel, [0.003, 0.014, 0.015], [s * (wide + 0.001), 0.017, zs + 0.002]); tube(g, strap, 0.0018, [v(s * (wide + 0.002), 0.014, zs), v(s * (wide + 0.011), 0.004, zs - 0.002), v(s * (wide + 0.012), -0.014, zs - 0.004)]);     // the buckle and the strap's tail
  },
  rubber(g, { M, part, c, w, l, s }) {
    const black = M(0x26272a), amber = M(0xd98a2e), a = w / 2, b = l / 2;
    for (const e of [-1, 1]) cut(g, c, [[-b, -0.005], [-b * 0.8, -0.0095], [b * 0.8, -0.0095], [b, -0.005], [b, 0.005], [b * 0.8, 0.0095], [-b * 0.8, 0.0095], [-b, 0.005]], 0.0036, 0.0008, 'yz', [e * a, 0, 0]);
    for (const z of [-1, 1]) {
      loft(g, black, [[v(-a + 0.002, 0, z * b * 0.62), 0.03, 0.025], [v(a - 0.002, 0, z * b * 0.62), 0.03, 0.025]], v(0, 0, 1), 4.5, 20, 0);
      if (isFine()) for (let i = -4; i <= 4; i++) box(g, black, [0.0046, 0.0278, 0.0225], [i * w * 0.099, 0, z * b * 0.62]);
      box(g, M(0x17181a), [w * 0.5, 0.0125, 0.003], [0, 0, z * (b * 0.62 + 0.0152)]); box(g, amber, [w * 0.45, 0.0098, 0.004], [0, 0, z * (b * 0.62 + 0.0154)]);
      for (const e of [-1, 1]) discX(g, M(0x9da1a8), 0.0036, 0.0026, e * (a + 0.0028), 0, z * b * 0.62, 6);
    }
    discX(g, c, 0.0095, w * 0.98, 0, 0, 0, 18); discX(g, c, 0.0115, 0.008, s * (a + 0.004), 0, 0, 18);
  },
  bars(g, { M, part, c, w, l, s }) {                                         // two round bars, worn, on shaped ends
    const a = w / 2 - 0.0062, b = l / 2, dark = M(0x3a3026);
    for (const z of [-1, 1]) { turned(g, c, [[-a, 0.0062], [-a * 0.9, 0.0072], [-a * 0.4, 0.0062], [0, 0.0058], [a * 0.4, 0.0062], [a * 0.9, 0.0072], [a, 0.0062]], [0, 0, z * (b - 0.006)], isFine() ? 20 : 8); for (const e of [-1, 1]) ball(g, c, 0.0066, [e * (a + 0.0042), 0, z * (b - 0.006)], 14); if (isFine()) for (let i = -5; i <= 5; i++) turned(g, dark, [[-0.0005, 0.0056], [-0.0005, 0.0067 + 0.0005 * Math.abs(i) / 5], [0.0005, 0.0067 + 0.0005 * Math.abs(i) / 5], [0.0005, 0.0056]], [i * w * 0.05, 0, z * (b - 0.006)], 18); }
    for (const e of [-1, 1]) cut(g, c, [[-b + 0.002, -0.0062], [-0.014, -0.0062], [-0.008, -0.0115], [0.008, -0.0115], [0.014, -0.0062], [b - 0.002, -0.0062], [b - 0.002, 0.0062], [0.014, 0.0062], [0.008, 0.0115], [-0.008, 0.0115], [-0.014, 0.0062], [-b + 0.002, 0.0062]], 0.0042, 0.0012, 'yz', [e * (a - 0.003), 0, 0]);
    turned(g, c, [[-a, 0.0095], [-a * 0.5, 0.0082], [0, 0.0098], [a * 0.5, 0.0082], [a, 0.0095]], [0, 0, 0], isFine() ? 22 : 8); ball(g, c, 0.0085, [s * (a + 0.0015), 0, 0], 16);
  },
  disc(g, { M, part, c, w, s }) {                                             // a round platform with a ring, windows, and an axle through it
    const r = w / 2, acc = M(part.accent), n = isFine() ? 48 : 18, holes = [];
    for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU + 0.5, a1 = a0 + TAU / 8 - 0.16, r0 = r * 0.44, r1 = r * 0.8, mid = (a0 + a1) / 2; if (Math.abs(Math.sin(mid)) < 0.34) continue; const m = isFine() ? 6 : 2, arc = (q, p, k) => Array.from({ length: m + 1 }, (_, j) => { const t = p + (k - p) * j / m; return [Math.cos(t) * q, Math.sin(t) * q]; }); holes.push([...arc(r1, a0, a1), ...arc(r0, a1, a0)]); }
    cut(g, c, circle(0, 0, r, n), 0.011, 0.002, 'xz', [0, 0, 0], holes, 3);
    for (const y of [-1, 1]) { put(g, new THREE.TorusGeometry(r * 0.91, 0.0013, 6, n), acc, [0, y * 0.0052, 0], [Math.PI / 2, 0, 0]); if (part.look.pins) for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU; put(g, new THREE.CylinderGeometry(0.0013, 0.0015, 0.0048, 6), M(0xc9cdd3), [Math.cos(a) * r * 0.91, y * 0.0078, Math.sin(a) * r * 0.91]); } }
    turned(g, c, [[-r * 0.98, 0.007], [-r * 0.6, 0.009], [r * 0.6, 0.009], [r * 0.9, 0.007]], [0, 0, 0], isFine() ? 20 : 8); discX(g, acc, 0.0062, 0.004, s * (r + 0.001), 0, 0, 16);
  },
};

// A lamp: draw on g, the glass on `glass` with `lens`; returns where its light starts. round, mount and bend are lamp()'s own (partMesh.js).
export const LAMPS = {
  bullet({ g, glass, lens, c, steel, dark, round, bend }) {
    const y = 0.027, z = 0.032;
    bend(g, steel, [v(0, -0.004, -0.002), v(0, -0.002, 0.008), v(0, 0.004, 0.02), v(0, 0.013, 0.027)], 0.013, 0.0028); rod(g, steel, 0.0045, v(0, -0.004, 0), v(0, -0.004, 0.006), 6);
    round(g, c, [[z - 0.05, 0], [z - 0.049, 0.0035], [z - 0.04, 0.0105], [z - 0.024, 0.0185], [z - 0.004, 0.0235], [z + 0.012, 0.0245], [z + 0.013, 0.0262], [z + 0.018, 0.0262], [z + 0.0192, 0.0248], [z + 0.0192, 0.023], [z + 0.014, 0.0228]], 0, y, 36);
    loft(g, c, [[v(0, y + 0.0185, z - 0.024), 0.004, 0.005], [v(0, y + 0.0255, z - 0.002), 0.0055, 0.006], [v(0, y + 0.0265, z + 0.016), 0.003, 0.004]], v(1, 0, 0), 2.2, 12);        // the little fin on top
    round(g, dark, [[z - 0.0525, 0], [z - 0.0525, 0.0032], [z - 0.047, 0.004]], 0, y, 12);
    round(glass, lens, [[z + 0.013, 0], [z + 0.013, 0.0228], [z + 0.018, 0.0222], [z + 0.0225, 0.014], [z + 0.0242, 0]], 0, y); return [0, y, z + 0.026];
  },
  lantern({ g, glass, lens, c, steel, mount, M }) {                          // upright: a base, a globe behind four wires, a cap and a bail
    const Y = [0, 0, Math.PI / 2], up = (o, m, prof, n = isFine() ? 28 : 12) => turned(o, m, prof, [0, 0, 0.006], n, Y);
    mount(0.022, 0.004); up(g, c, [[0.021, 0], [0.021, 0.021], [0.024, 0.0232], [0.031, 0.0232], [0.034, 0.018], [0.0345, 0.015]]);
    up(glass, lens, [[0.034, 0.0142], [0.04, 0.0178], [0.05, 0.0192], [0.06, 0.0165], [0.066, 0.0125]]);
    up(g, c, [[0.066, 0.0165], [0.068, 0.0165], [0.074, 0.011], [0.076, 0.0125], [0.082, 0.0095], [0.085, 0]]);
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU, p = (r, y) => v(Math.cos(a) * r, y, 0.006 + Math.sin(a) * r); tube(g, steel, 0.0009, [p(0.02, 0.032), p(0.0222, 0.05), p(0.016, 0.067)]); } put(g, new THREE.TorusGeometry(0.0212, 0.0009, 5, 28), steel, [0, 0.05, 0.006], [Math.PI / 2, 0, 0]);
    tube(g, steel, 0.0012, [v(-0.0165, 0.068, 0.006), v(-0.021, 0.082, 0.004), v(-0.012, 0.097, 0.002), v(0.012, 0.097, 0.002), v(0.021, 0.082, 0.004), v(0.0165, 0.068, 0.006)]); rod(g, M(0x4a3626), 0.0026, v(-0.008, 0.0985, 0.002), v(0.008, 0.0985, 0.002), 10); return [0, 0.05, 0.027];
  },
  suns({ g, glass, lens, c, dark, steel, round, mount }) {
    const y = 0.046; mount(0.026, 0);
    for (const x of [-1, 1]) { round(g, c, [[-0.022, 0], [-0.022, 0.0165], [-0.02, 0.0185], [0.008, 0.0205], [0.018, 0.0225], [0.0195, 0.0215], [0.0195, 0.0195], [0.014, 0.019]], x * 0.0225, y, 32); for (let i = 0; i < 4; i++) round(g, c, [[-0.0185 + i * 0.006, 0.018], [-0.0185 + i * 0.006, 0.0222], [-0.0162 + i * 0.006, 0.0222], [-0.0162 + i * 0.006, 0.018]], x * 0.0225, y, 32); round(g, steel, [[0.013, 0.0188], [0.0185, 0.0196], [0.0185, 0.018], [0.013, 0.013]], x * 0.0225, y, 32); round(glass, lens, [[0.0128, 0], [0.0128, 0.0178], [0.0158, 0.0165], [0.0178, 0.009], [0.0182, 0]], x * 0.0225, y, 28); }
    box(g, dark, [0.012, 0.014, 0.03], [0, y, -0.004]); return [0, y, 0.021];
  },
  kite({ g, glass, lens, c, mount, M, part }) {
    const y = 0.045, K = k => [[0, 0.026 * k], [0.03 * k, 0.004 * k], [0, -0.021 * k], [-0.03 * k, 0.004 * k]].map(([a, b]) => [a, y + b]); mount(0.024, 0);
    cut(g, c, K(1), 0.034, 0.003, 'xy', [0, 0, 0.002]); cut(g, c, K(0.74), 0.018, 0.003, 'xy', [0, 0, -0.022]); cut(g, M(part.accent), K(0.84), 0.0016, 0.0003, 'xy', [0, 0, 0.0195]); cut(glass, lens, K(0.66), 0.004, 0.0012, 'xy', [0, 0, 0.0208]);
    return [0, y, 0.024];
  },
  carriage({ g, glass, lens, c, dark, round, mount }) {                      // a square brass box, a round glass in front, a chimney
    const y = 0.047; mount(0.024, 0.0); loft(g, c, [[v(0, 0.024, 0), 0.034, 0.034], [v(0, 0.0265, 0), 0.04, 0.04], [v(0, 0.029, 0), 0.036, 0.036], [v(0, 0.066, 0), 0.036, 0.036], [v(0, 0.0685, 0), 0.042, 0.042], [v(0, 0.071, 0), 0.04, 0.04], [v(0, 0.079, 0), 0.018, 0.018]], v(1, 0, 0), 9, isFine() ? 32 : 12, 0);
    turned(g, c, [[0.077, 0.0085], [0.084, 0.0085], [0.0845, 0.0125], [0.0868, 0.0125], [0.0905, 0.006], [0.093, 0.003], [0.095, 0]], [0, 0, 0], isFine() ? 24 : 10, [0, 0, Math.PI / 2]); if (isFine()) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; box(g, dark, [0.0024, 0.0034, 0.0024], [Math.cos(a) * 0.0075, 0.0812, Math.sin(a) * 0.0075]); }
    round(g, c, [[0.017, 0.0175], [0.0225, 0.0175], [0.024, 0.0165], [0.024, 0.0142], [0.02, 0.0138]], 0, y, 32); round(glass, lens, [[0.0195, 0], [0.0195, 0.0142], [0.0225, 0.0134], [0.0262, 0.0078], [0.0272, 0]], 0, y, 28);
    for (const x of [-1, 1]) put(g, new THREE.CylinderGeometry(0.0072, 0.0072, 0.0016, 20), dark, [x * 0.0184, y, 0], [0, 0, Math.PI / 2]); return [0, y, 0.029];
  },
  puck({ g, glass, lens, c, round, mount, M, part }) {
    const y = 0.04; mount(0.022, 0); round(g, c, [[-0.016, 0], [-0.016, 0.0205], [-0.013, 0.0235], [0.011, 0.0235], [0.014, 0.0215], [0.014, 0.0185]], 0, y, 32); round(glass, lens, [[0.012, 0], [0.012, 0.0186], [0.0148, 0.0172], [0.0158, 0.009], [0.016, 0]], 0, y, 28);
    put(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.0016, 20), M(part.accent), [0, y + 0.0236, 0]); return [0, y, 0.018];
  },
};
