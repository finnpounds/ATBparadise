// Tarbell's look (propparts.js): whatever moves is a cast blade, as on a boat's propeller: fat down the middle, thin at both edges, and turned along its length so that the light runs across it. Finn, 2026-12-29, of the sets before
// Milk Round: "cheap variations mostly", so the blade is the way every piece is made, never a picture on one. Bronze is what the water would push on; silver is what holds it. No paint. All shapes are ours.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, put, discX, rod, isFine } from './partMesh.js';
import { cut, circle, smooth } from './houses.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, BRONZE = 0x9a7749, STEEL = 0x8d9096, turnZ = [0, -Math.PI / 2, 0];
// A blade through some stations [where its middle is, which way it is wide, half how wide, half how thick]. ridge: 0 a lens, 1 two flats that meet in a line down the middle; edge: how much of the thickness is still there at the sides.
export function blade(g, m, stations, { ridge = 0, edge = 0.08, n = isFine() ? 26 : 7, across = isFine() ? 12 : 4 } = {}) {
  const N = stations.length - 1, C = new THREE.CatmullRomCurve3(stations.map(s => s[0]), false, 'centripetal'), pick = (t, k) => { const x = Math.min(N - 1e-6, t * N), i = Math.floor(x), u = x - i, e = u * u * (3 - 2 * u); return [stations[i][k], stations[i + 1][k], e]; };
  const rows = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, p = C.getPoint(t), T = C.getTangent(t), [ua, ub, e] = pick(t, 1), num = k => { const [a, b, q] = pick(t, k); return a + (b - a) * q; }, u = ua.clone().lerp(ub, e); u.addScaledVector(T, -u.dot(T)).normalize();
    return { p, u, o: T.clone().cross(u).normalize(), w: num(2), t: num(3) };
  });
  // where each corner is across it; a ridge has the middle twice, so that the line stays sharp
  const half = across / 2, at = Array.from({ length: across + 1 }, (_, j) => -1 + 2 * j / across).flatMap((s, j) => ridge && j === half ? [s, s] : [s]), last = at.length - 1, pos = [], idx = [], ring = at.length * 2;
  for (const { p, u, o, w, t } of rows) for (const side of [1, -1]) for (const s of at) {
    const h = ridge ? 1 - Math.abs(s) * 0.9 : Math.sqrt(Math.max(0, 1 - s * s)) * 0.35 + (1 - s * s) * 0.65, d = side * t * (edge + (1 - edge) * h), q = p.clone().addScaledVector(u, s * w).addScaledVector(o, d); pos.push(q.x, q.y, q.z);
  }
  const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c);
  for (let i = 0; i < n; i++) for (let j = 0; j < last; j++) { if (at[j] === at[j + 1]) continue; const a = i * ring + j, b = a + ring, c = a + last + 1, d = c + ring; quad(a, a + 1, b, b + 1); quad(c, d, c + 1, d + 1); }
  // the edges, on corners of their own so that they stay sharp, and both ends
  const own = i => { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); return pos.length / 3 - 1; };
  for (const [j, f] of [[0, 1], [last, 0]]) for (let i = 0; i < n; i++) { const q = [i * ring + j, i * ring + j + last + 1, (i + 1) * ring + j, (i + 1) * ring + j + last + 1].map(own); f ? quad(q[0], q[2], q[1], q[3]) : quad(q[0], q[1], q[2], q[3]); }
  for (const [i, f] of [[0, 1], [n, 0]]) for (let j = 0; j < last; j++) { const q = [i * ring + j, i * ring + j + 1, i * ring + j + last + 1, i * ring + j + last + 2].map(own); f ? quad(q[0], q[2], q[1], q[3]) : quad(q[0], q[1], q[2], q[3]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return put(g, geo, m);
}
// Which way a blade is wide, given flat (in the plane it runs in) and up (out of it): turned by a.
const turn = (flat, up, a) => flat.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));

export const props = () => ({
  headway: {
    face: 0.0068, boss: 0.0076, look: { plate: 0xd4d7da, body: 0xd4d7da, cage: BRONZE },
    // The arm: two long flats that meet in a soft line down the middle, a round boss and a round eye.
    arm(g, { part, M, crank: c }) {
      const m = M(part.color), f = isFine(), Z = v(0, 0, 1);
      blade(g, m, smooth([[0.006, 0.0176], [0.024, 0.016], [0.05, 0.0136], [c * 0.6, 0.0114], [c * 0.86, 0.0108], [c - 0.004, 0.0116]]).filter((_, i, a) => i % (f ? 3 : 8) === 0 || i === a.length - 1).map(([y, w]) => [v(0, y, 0), Z, w, 0.0074]), { ridge: 1, edge: 0.12, n: f ? 24 : 6, across: f ? 8 : 2 });
      turned(g, m, [[-0.0066, 0.0172], [-0.005, 0.019], [0.0046, 0.019], [0.0066, 0.0174], [0.0076, 0.0134]], [0, 0, 0], f ? 40 : 14);
      turned(g, m, [[-0.0066, 0.0112], [-0.0052, 0.0132], [0.0052, 0.0132], [0.0066, 0.0116], [0.0068, 0]], [0, c, 0], f ? 34 : 12);
      turned(g, M(BRONZE), [[0.0066, 0.0148], [0.0082, 0.0142], [0.0086, 0.0128], [0.0082, 0.0114], [0.0066, 0.011]], [0, 0, 0], f ? 40 : 14);
      turned(g, M(BRONZE), [[0.0084, 0.0112], [0.0112, 0.0108], [0.0136, 0.0088], [0.0148, 0.006], [0.0148, 0.0046]], [0, 0, 0], f ? 36 : 12);     // the propeller's nut, over the crank's cap
    },
    // The propeller: three broad blades from the boss to the ring, steep where they start and nearly flat where they join it.
    star(g, { M, x, r, from }) {
      const m = M(BRONZE), f = isFine(), X = v(-1, 0, 0), mid = (x + from) / 2;
      turned(g, m, [[from, 0.0152], [from + 0.003, 0.0178], [mid, 0.0186], [x + 0.001, 0.0176], [x + 0.0046, 0.0136]], [0, 0, 0], f ? 40 : 16);
      for (let k = 0; k < 3; k++) {
        const S = [[0.012, 0, 0.0095, 0.0034, 0.95, 0.55], [0.021, 0.02, 0.0128, 0.0029, 0.72, 0.6], [0.031, 0.1, 0.0168, 0.0023, 0.5, 0.45], [r * 0.88, 0.26, 0.0176, 0.0018, 0.3, 0.2], [r + 0.0032, 0.44, 0.0135, 0.0014, 0.1, 0]];
        blade(g, m, S.map(([d, late, w, t, a, back]) => { const q = k / 3 * TAU + 0.3 + late, out = v(0, Math.cos(q), Math.sin(q)), round = v(0, -Math.sin(q), Math.cos(q)); return [out.multiplyScalar(d).add(v(x + 0.0006 + (mid - x) * back, 0, 0)), turn(round, X, a), w, t]; }));
      }
    },
    mech: {
      arm: [[0, 39, 12.4], [-11, 33, 10], [-20, 23, 9.4], [-23, 12, 8.8]], link: [[-21, 13, 9.4], [-2, 13, 10.8], [17, 9, 9]], barrel: [[-29, 15], [-44, 16], 4.4], plain: true, tongue: [[-4, 5, 5], [-3, -8, 4.4]], p: { strap: [[19, 9, 10], [21, -4, 11]] }, pbolt: [20.5, -2], cage: [12, 9, 12], loop: 3.4,
      form: {
        // The cage: a propeller with two blades, one out to each wheel, turned opposite ways from the boss between them.
        cage(g, { M, L }) {
          const m = M(BRONZE), len = Math.hypot(...L), a = v(0, L[1] / len, L[0] / len), b = v(0, a.z, -a.y), X = v(-1, 0, 0), h = len / 2, mid = a.clone().multiplyScalar(h);
          for (const e of [-1, 1]) blade(g, m, [[0.002, 0, 0.0046, 0.003, 0.5], [h * 0.3, 0.001, 0.0074, 0.0028, 0.42], [h * 0.62, 0.0026, 0.0118, 0.0023, 0.27], [h * 0.92, 0.0026, 0.0112, 0.0017, 0.13], [h + 0.0058, 0.0008, 0.0058, 0.0011, 0.05]].map(([d, o, w, t, q]) => [mid.clone().addScaledVector(a, e * d).addScaledVector(b, e * o).add(v(-0.0078 - Math.abs(Math.sin(q)) * w * 0.9, 0, 0)), turn(b, X, e * q), w, t]));
          turned(g, m, [[-0.0142, 0], [-0.0138, 0.0036], [-0.012, 0.0054], [-0.0066, 0.0062]], mid.toArray(), isFine() ? 26 : 10); discX(g, M(STEEL), 0.0024, 0.0012, -0.0142, mid.y, mid.z, 6);
        },
        link(g, { M, la, x0, x1 }) {
          const m = M(BRONZE);
          const [p, q] = [la[0], la.at(-1)].map(([z, y]) => v((x0 + x1) / 2 - 0.0004, y, z)), d = q.clone().sub(p).normalize(), b = v(0, d.z, -d.y), X = v(-1, 0, 0);
          blade(g, m, [[-0.007, 0.0056, -0.1], [0, 0.0092, -0.1], [0.5, 0.0118, 0], [1, 0.0094, 0.1], [1.007, 0.0056, 0.1]].map(([t, w, a], i) => [i % 4 ? p.clone().lerp(q, t) : (i ? q : p).clone().addScaledVector(d, i ? 0.0066 : -0.0066), turn(b, X, a), w, (x1 - x0) * 0.62]), { ridge: 1, edge: 0.1, across: isFine() ? 8 : 2, n: isFine() ? 16 : 4 });
        },
      },
    },
    // The lever's blade turns under your finger, on edge at the pivot and flat at the tip.
    blade(g, { M, part, at }) {
      const Y = v(0, 1, 0), Z = v(0, 0, 1);
      blade(g, M(part.color), [[0, 0.0084, 0.0046, 0.1], [0.2, 0.0066, 0.0038, 0.25], [0.45, 0.0066, 0.003, 0.7], [0.72, 0.0088, 0.0026, 1.15], [0.92, 0.0092, 0.0022, 1.3], [1, 0.0056, 0.0016, 1.35]].map(([t, w, h, a]) => [at(t), turn(Z, Y, a), w, h]), { edge: 0.2 });
    },
    calHalf: [[-29, 2], [-20, -9], [-6, -14], [9, -12.5], [24, -5], [30, 2], [24, 8], [9, 12.5], [-6, 13.5], [-20, 9]],
    caliper(k, { M, y }) { turned(k, M(BRONZE), [[0.0148, 0.0106], [0.0166, 0.0104], [0.0182, 0.0086], [0.0192, 0.0056], [0.0196, 0]], [0, y - 0.001, -0.002], isFine() ? 32 : 12); },
    // The hub, fair as a hull: full a third of the way along and fine at the end.
    hub(g, { M, part, flangeX: f, fr }) {
      const n = isFine() ? 36 : 14, m = M(part.color), rows = [[-1, 0.0138], [-0.72, 0.0166], [-0.36, 0.0188], [0, 0.0186], [0.4, 0.0166], [0.76, 0.0144], [1, 0.0134]];
      turned(g, m, smooth(rows.map(([x, r]) => [x * f, r])).filter((_, i, a) => isFine() || i % 6 === 0 || i === a.length - 1), [0, 0, 0], n);
      for (const s of [-1, 1]) {
        turned(g, m, [[-0.0021, 0.012], [-0.0021, fr - 0.006], [-0.0012, fr - 0.0006], [0, fr], [0.0012, fr - 0.0006], [0.0021, fr - 0.006], [0.0021, 0.012]], [s * f, 0, 0], n + 6);
        turned(g, M(BRONZE), [[-0.0036, 0.0146], [-0.0032, 0.0172], [0, 0.0188], [0.0032, 0.0172], [0.0036, 0.0146]], [s * f, 0, 0], n);
      }
    },
    cog(g, { M, color, teeth, x, TOOTH }) {
      const r1 = teeth * TOOTH - 0.0108; cut(g, M(color), circle(0, 0, 0.0202, 28), 0.0017, 0.0003, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18)]);
      for (let k = 0; k < 3; k++) { const S = [[0.018, 0, 0.0085], [0.018 + (r1 - 0.018) * 0.45, 0.12, 0.0104 + (r1 - 0.018) * 0.14], [r1 + 0.001, 0.4, 0.0105 + (r1 - 0.018) * 0.1]], C = smooth(S.map(([d, q]) => [d, q])), W = smooth(S.map(([d, , w]) => [d, w])), side = e => C.map(([d, q], i) => { const a = k / 3 * TAU + q + e * W[i][1] / d; return [Math.cos(a) * d, Math.sin(a) * d]; }); cut(g, M(color), [...side(1), ...side(-1).reverse()], 0.0017, 0.0003, 'yz', [x, 0, 0]); }
    },
  },
});
// The pedal: a flat silver frame, pins at its edges, and bronze vanes set at a slant between the axle and each side of it.
export function vanePedal(g, { M, part, w, l, s }) {
  const f = isFine(), a = w / 2, b = l / 2, m = M(part.color), h = 0.0104, round = (p, q, r, n = f ? 6 : 2) => [[p - r, q - r, 0], [-p + r, q - r, 1], [-p + r, -q + r, 2], [p - r, -q + r, 3]].flatMap(([x, z, k]) => Array.from({ length: n + 1 }, (_, i) => { const t = (k + i / n) * Math.PI / 2; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; }));
  cut(g, m, round(a, b, 0.013), h, 0.0016, 'xz', [0, 0, 0], [round(a - 0.0078, b - 0.0084, 0.0075)], 3);
  turned(g, m, [[-a + 0.002, 0.0066], [-a * 0.5, 0.0064], [a * 0.5, 0.0072], [a - 0.002, 0.0084]].map(([x, r]) => [x * s, r]).sort((p, q) => p[0] - q[0]), [0, 0, 0], f ? 26 : 8);
  for (const z of [-1, 1]) for (const x of f ? [-0.6, -0.2, 0.2, 0.6] : [-0.45, 0.45]) blade(g, M(BRONZE), [[0.004, 0.75], [b * 0.5, 0.6], [b - 0.0076, 0.45]].map(([d, q]) => [v(x * (a - 0.008), 0, z * d), turn(v(1, 0, 0), v(0, 1, 0), q), f ? 0.0058 : 0.009, 0.0013]), { n: f ? 8 : 2, across: f ? 8 : 2 });
  if (f) for (const y of [-1, 1]) for (const z of [-1, 1]) for (const x of [-0.72, -0.25, 0.25, 0.72]) put(g, new THREE.CylinderGeometry(0.0012, 0.0013, 0.0036, 8), M(STEEL), [x * a, y * (h / 2 + 0.0012), z * (b - 0.0042)]);
  discX(g, M(BRONZE), 0.0074, 0.0024, s * (a + 0.0006), 0, 0, f ? 26 : 10);
}
