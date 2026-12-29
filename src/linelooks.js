// Loomis's look (lineparts.js): one length of round wire, bent and never cut, so that you can follow it with a finger from one end to the other and home again, in the green of garden wire. Only where it does something:
// the rest is plain polished silver (Finn, 2026-12-29, of the first drawing, with wire on everything: "good, but it's a little much. It's nice though. i like it"). All shapes are ours.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, put, discX, isFine } from './partMesh.js';
import { cut, circle, smooth } from './houses.js';
import { armOf } from './setlooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, turnZ = [0, -Math.PI / 2, 0], ink = part => part.accent ?? 0x2b6350;
// The wire: through these points, r thick; closed if it comes home. k: how many steps between two points, close up and not.
const wire = (g, m, r, pts, { closed = false, k = 7, low = 2, n = 10 } = {}) => {
  const c = new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), f = isFine(), steps = Math.max(4, Math.round((pts.length - (closed ? 0 : 1)) * (f ? k : low)));
  put(g, new THREE.TubeGeometry(c, steps, r, f ? n : 4, closed), m);
  if (!closed && f) for (const p of [pts[0], pts.at(-1)]) put(g, new THREE.SphereGeometry(r, 10, 6), m, p.toArray());
};
// A closed loop round two ends a distance d apart, r0 and r1 half wide, as [along, across].
const loop = (d, r0, r1, n = 3) => [...Array.from({ length: n + 2 }, (_, i) => { const a = Math.PI / 2 + Math.PI * i / (n + 1); return [Math.cos(a) * r0, Math.sin(a) * r0]; }), ...Array.from({ length: n + 2 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / (n + 1); return [d + Math.cos(a) * r1, Math.sin(a) * r1]; })];

export const lines = () => ({
  longhand: {
    face: 0.0062, boss: 0.007, look: { fd: 'old', plate: 0xc3c7cd, ink: '#3a3d43', body: 0xd9dce0, cage: 0xd9dce0 },
    // The arm: slim, forged, polished, and nothing on it.
    arm(g, { part, M, crank: c }) { armOf(g, M(part.color), smooth([[0, 0.0176], [0.02, 0.0158], [0.046, 0.0122], [c * 0.6, 0.0104], [c * 0.86, 0.0106], [c, 0.0128]]), 0.0124, 0.0032); },
    // One wire, out round each bolt and back in to the axle between them: five petals.
    spider(g, { part, M, alloy, x, outer, arms }) {
      const pts = [], step = TAU / arms, low = 0.0212;
      for (let k = 0; k < arms; k++) {
        const a = k * step + 0.3, c = Math.cos(a), s = Math.sin(a), P = (r, q) => v(x - 0.0036, c * r - s * q, s * r + c * q), m = a + step / 2;
        pts.push(P(outer * 0.7, -0.0098), P(outer - 0.004, -0.0092), P(outer + 0.0046, -0.0062), P(outer + 0.0078, 0), P(outer + 0.0046, 0.0062), P(outer - 0.004, 0.0092), P(outer * 0.7, 0.0098), v(x - 0.0012, Math.cos(m) * low, Math.sin(m) * low));
        discX(g, alloy, 0.0062, 0.005, x - 0.0022, c * outer, s * outer, isFine() ? 22 : 8);
      }
      wire(g, M(ink(part)), 0.0028, pts, { closed: true, k: 6, low: 1.5, n: 12 });
      turned(g, alloy, [[x - 0.0044, 0.012], [x - 0.0036, 0.0202], [x + 0.0046, 0.0222], [x + 0.0066, 0.02]], [0, 0, 0], isFine() ? 36 : 14);
    },
    mech: {
      arm: [[0, 39, 11.8], [-10, 32, 9], [-18, 21, 8.8], [-21, 11, 8.6]], link: [[-19, 12, 8.8], [17, 11, 8.8]], barrel: [[-27, 14], [-42, 15], 4.2], plain: true, tongue: [[-4, 5, 5], [-3, -8, 4.4]], p: { strap: [[19, 10, 9.6], [21, -4, 10.6]] }, pbolt: [20.5, -2], cage: [12, 9, 12], loop: 3.4,
      form: {
        // The cage: an eight, tight round the bolt at each end, one line passing over the other between the wheels.
        cage(g, { M, part, L }) {
          const len = Math.hypot(...L), a = v(0, L[1] / len, L[0] / len), b = v(0, a.z, -a.y), at = (s, o, x) => a.clone().multiplyScalar(s).addScaledVector(b, o).add(v(-0.0092 + x, 0, 0)), r = 0.0062;
          wire(g, M(ink(part)), 0.0023, [[-r, 0, 0], [0, r, 0], [len * 0.24, 0.0098, 0], [len * 0.5, 0, -0.0024], [len * 0.76, -0.0098, 0], [len, -r, 0], [len + r, 0, 0], [len, r, 0], [len * 0.76, 0.0098, 0], [len * 0.5, 0, 0.0022], [len * 0.24, -0.0098, 0], [0, -r, 0]].map(q => at(...q)), { closed: true, k: 8 });
          for (const s of [0, len]) { const q = at(s, 0, 0); discX(g, M(part.color), 0.0046, 0.0042, q.x, q.y, q.z, isFine() ? 18 : 8); }
          wire(g, M(0x8d9096), 0.0015, loop(len, 0.0062, 0.0062).map(([s, o]) => at(s, o, 0.0192)), { closed: true, k: 4, low: 1 });
        },
        back() {},
        link(g, { M, part, la, x0, x1 }) {
          const e0 = la[0], e1 = la.at(-1), t = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]), d = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), P = ([s, o]) => v((x0 + x1) / 2, e0[1] + Math.sin(t) * s + Math.cos(t) * o, e0[0] + Math.cos(t) * s - Math.sin(t) * o);
          wire(g, M(part.color), 0.0023, loop(d, 0.0078, 0.0078).map(P), { closed: true, k: 5, low: 1.5 });
        },
      },
    },
    // Twice round the boss, up to the cable, round, and down again to the pad.
    canti({ g, M, part, c, s, boss, tip, eye }) {
      const f = isFine(), P = (x, y, z = 0.004) => v(boss.x + s * x / 1000, y / 1000, z), coil = Array.from({ length: 14 }, (_, i) => { const a = -0.4 - i / 13 * TAU * 2.05; return v(boss.x + s * Math.cos(a) * 0.0104, boss.y + Math.sin(a) * 0.0104, 0.0102 - i / 13 * 0.0108); }).reverse();
      const post = P(10.5, eye.y * 1000), T = (x, y) => v(tip.x + s * x / 1000, tip.y + y / 1000, 0.004);
      wire(g, M(ink(part)), 0.0025, [...coil, P(17.5, 16), P(23, eye.y * 1000), P(24, tip.y * 1000 - 16), T(6.8, -2), T(4.6, 4.8), T(-0.6, 6.7), T(-5.4, 3.6), T(-6, -2.6), T(-3, -10), P(12.5, eye.y * 1000 + 14), post, P(10, eye.y * 1000 - 7)], { k: 5, low: 1.5 });
      turned(g, c, [[-0.004, 0], [-0.004, 0.0078], [0.0114, 0.0078], [0.0128, 0.0066], [0.013, 0]], [boss.x, boss.y, 0], f ? 28 : 12, turnZ);
      put(g, new THREE.CylinderGeometry(0.0074, 0.0074, 0.0168, f ? 24 : 8), c, [(eye.x + boss.x + s * 0.0215) / 2, eye.y, 0.004], [0, 0, Math.PI / 2]).scale.y = Math.abs(boss.x + s * 0.0245 - eye.x) / 0.0168;
      put(g, new THREE.CylinderGeometry(0.0042, 0.0042, 0.0062, f ? 18 : 8), c, [tip.x, tip.y, 0.004], [Math.PI / 2, 0, 0]);
    },
    handle(o, { M, part }) { wire(o, M(ink(part)), 0.0024, [[0.006, 0.0044], [0.024, 0.0036], [0.042, 0.0062], [0.056, 0.0088], [0.0655, 0.0058], [0.0675, 0], [0.0655, -0.0058], [0.056, -0.0088], [0.042, -0.0062], [0.024, -0.0036], [0.006, -0.0044]].map(([y, z]) => v(0, y, z)), { closed: true, k: 5, low: 1 }); },
    hub(g, { M, part, c, flangeX: f, fr }) {
      const n = isFine() ? 34 : 14; turned(g, c, [[-f, 0.0158], [-f * 0.76, 0.0128], [f * 0.76, 0.0128], [f, 0.0158]], [0, 0, 0], n);
      turned(g, M(ink(part)), [[-0.0024, 0.0126], [-0.0014, 0.0144], [0.0014, 0.0144], [0.0024, 0.0126]], [0, 0, 0], n);           // one turn of it, round the middle
      for (const s of [-1, 1]) cut(g, c, circle(0, 0, fr, n + 6), 0.0036, 0.0011, 'yz', [s * f, 0, 0]);
    },
    cog(g, { M, part, color, teeth, x, TOOTH }) {
      const r1 = teeth * TOOTH - 0.0104, n = 6, d = (r1 - 0.0195) / 2, mid = (r1 + 0.0195) / 2; cut(g, M(color), circle(0, 0, 0.0204, 28), 0.0017, 0.0003, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18)]);
      for (let k = 0; k < n; k++) { const a = k / n * TAU, w = Math.min(mid * 0.42, d * 1.5); put(g, new THREE.TorusGeometry(1, 0.13, 5, 18), M(color), [x, Math.cos(a) * mid, Math.sin(a) * mid], [-a, Math.PI / 2, 0]).scale.set(w, d, 0.0062); }
    },
  },
});
// The pedal: a wire round the edge, top and bottom, lying flat; the rest is plain silver, two plates and a rail each side of the barrel for your foot.
export function linePedal(g, { M, part, w, l, s }) {
  const f = isFine(), a = w / 2 - 0.0028, b = l / 2 - 0.0028, h = 0.0084, r = 0.013, c = M(part.color), n = f ? 4 : 2;
  const round = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, z], k) => Array.from({ length: n + 1 }, (_, i) => { const t = (k + i / n) * Math.PI / 2; return [x * (a - r) + Math.cos(t) * r, z * (b - r) + Math.sin(t) * r]; }));
  for (const e of [-1, 1]) wire(g, M(ink(part)), 0.0025, round.map(([x, z]) => v(x, e * h, z)), { closed: true, k: 4, low: 1 });
  for (const x of [-0.8, 0.8]) cut(g, c, [[-b, -h - 0.0008], [-b * 0.45, -h * 0.72], [b * 0.45, -h * 0.72], [b, -h - 0.0008], [b, h + 0.0008], [b * 0.45, h * 0.72], [-b * 0.45, h * 0.72], [-b, h + 0.0008]], 0.0034, 0.0009, 'yz', [x * a, 0, 0]);
  for (const z of [-1, 1]) cut(g, c, [[-a * 0.8, -h - 0.0016], [a * 0.8, -h - 0.0016], [a * 0.8, h + 0.0016], [-a * 0.8, h + 0.0016]], 0.0034, 0.0009, 'xy', [0, 0, z * b * 0.55]);
  turned(g, c, [[-a, 0.0068], [-a * 0.4, 0.0062], [a * 0.4, 0.0066], [a, 0.0086]].map(([x, q]) => [x * s, q]).sort((p, q) => p[0] - q[0]), [0, 0, 0], f ? 26 : 8);
  discX(g, c, 0.0078, 0.003, s * (a + 0.0028), 0, 0, f ? 26 : 10);
}
