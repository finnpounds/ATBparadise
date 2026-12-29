// Pellow's look (springparts.js): everything is a leaf spring, the kind that used to be under a cart. Finn, 2026-12-29, of the sets before it: "the new groupsets are not nearly as good as that old one, cheap variations mostly".
// So nothing here is a plate with a picture on it. Every piece is built the same way: a long leaf rolled into an eye round whatever bolt it holds, shorter leaves stacked behind it, each stopping before the last, and a painted band
// round them where they are thickest. The paint is only ever on a band, or on the crank arm where one would be. All shapes are ours.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { turned, put, discX, rod, isFine } from './partMesh.js';
import { cut, circle, smooth } from './houses.js';
import { armOf } from './setlooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, BLUED = 0x59616e, BRIGHT = 0xd9dde2, STEEL = 0x8d9096, DARK = 0x1c1c1e, turnZ = [0, -Math.PI / 2, 0];
const mm = pts => pts.map(p => p.map(e => e / 1000));
// A smooth line through some points, as many.
const curve = (pts, n = isFine() ? 9 : 2) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => v(x, y, 0)), false, 'centripetal').getPoints((pts.length - 1) * n).map(p => [p.x, p.y]);
// The line of a leaf that ends rolled round a bolt at [cx, cy]: up to the circle where it touches, and nearly all the way round it, dir 1 one way and -1 the other.
const rolled = (pts, [cx, cy], r, dir = 1, turn = 5.5) => {
  const [px, py] = pts.at(-1), d = Math.hypot(px - cx, py - cy), a0 = Math.atan2(py - cy, px - cx) + dir * Math.acos(Math.min(1, r / d)), n = isFine() ? 26 : 7, on = a => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  return [...curve([...pts, on(a0)]), ...Array.from({ length: n }, (_, i) => on(a0 + dir * turn * (i + 1) / n))];
};
// A strip w wide along a line, moved o to its left, from t0 to t1 of its length, drawn thin at the ends that are free.
const strip = (line, o, w, t0 = 0, t1 = 1, free0 = false, free1 = false) => {
  const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const L = at.at(-1), P = s => { let i = 1; while (i < line.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / (at[i] - at[i - 1] || 1), a = line[i - 1], b = line[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const n = Math.max(6, Math.round(line.length * (t1 - t0))), l = [], r = [], e = L * 0.004;
  for (let i = 0; i <= n; i++) {
    const s = L * (t0 + (t1 - t0) * i / n), p = P(s), a = P(Math.max(0, s - e)), b = P(Math.min(L, s + e)), q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / q, ny = (b[0] - a[0]) / q;
    const near = Math.min(free0 ? (s - L * t0) / (w * 1.6) : 1, free1 ? (L * t1 - s) / (w * 1.6) : 1, 1), h = w / 2 * (0.3 + 0.7 * Math.sqrt(Math.max(0, near)));
    l.push([p[0] + nx * (o + h), p[1] + ny * (o + h)]); r.push([p[0] + nx * (o - h), p[1] + ny * (o - h)]);
  }
  return [...l, ...r.reverse()];
};
// On a bike that isn't yours a stack is its two outer leaves, so that it still reads as one.
// The stack: the main leaf along `line`, and one more for each [from, to] in `more`, on the side `side`, bright and blued in turn. t is how deep each is, across the plane.
const stack = (g, M, line, more, { w, t, plane, at = [0, 0, 0], side = 1, gap = 0.0004, main = BRIGHT, b = 0.0006 }) => {
  cut(g, M(main), strip(line, 0, w), t, b, plane, at, [], 2);
  (isFine() ? more : more.slice(0, 1)).forEach(([t0, t1], i) => cut(g, M(i % 2 ? main : BLUED), strip(line, side * (i + 1) * (w + gap), w, t0, t1, t0 > 0, t1 < 1), t * (0.95 - i * 0.03), b, plane, at, [], 2));
};
// The band: a block round the stack at one place, l along it and h across, turned to lie along dir; a bright bolt through it.
const band = (g, M, color, [x, y], dir, l, h, t, plane, at = [0, 0, 0]) => { const c = Math.cos(dir), s = Math.sin(dir), k = 0.0011, box = [[-l / 2 + k, -h / 2], [l / 2 - k, -h / 2], [l / 2, -h / 2 + k], [l / 2, h / 2 - k], [l / 2 - k, h / 2], [-l / 2 + k, h / 2], [-l / 2, h / 2 - k], [-l / 2, -h / 2 + k]];
  cut(g, M(color), box.map(([p, q]) => [x + c * p - s * q, y + s * p + c * q]), t, 0.0009, plane, at, [], 2); };

const paint = part => part.accent ?? 0xa23a2c;
export const springs = () => ({
  leaf: {
    face: 0.0066, boss: 0.0074, alt: BLUED, look: { plate: BLUED, body: BRIGHT, cage: BRIGHT },
    // The arm: one forged piece like any good crank's (Finn, 2026-12-29: "I think the cranks could be a little more normal ... a little red rectangle on the crank arm as it goes out"), the paint let in flush, and out from it the
    // ends of three leaves cut in as fine lines, the middle one longest.
    arm(g, { part, M, crank: c }) {
      const f = isFine(), X = 0.0065, slot = (y0, y1, z, w) => [[z - w, y0], [z + w, y0], [z + w, y1 - w * 1.4], [z, y1], [z - w, y1 - w * 1.4]];
      armOf(g, M(BRIGHT), smooth([[0, 0.0192], [0.022, 0.0174], [0.05, 0.0142], [c * 0.6, 0.0118], [c * 0.86, 0.0116], [c, 0.0136]]), 0.0132, 0.0032);
      cut(g, M(paint(part)), [[-0.0045, 0.0355], [0.0045, 0.0355], [0.0045, 0.0545], [-0.0045, 0.0545]], 2 * X + 0.0006, 0.0003, 'yz');
      for (const [z, end, w] of [[0, c - 0.03, 0.00125], [-0.0036, c * 0.65, 0.0009], [0.0036, c * 0.65, 0.0009]]) if (f || !z) cut(g, M(BLUED), slot(0.0575, end, z, w), 2 * X + 0.0004, 0.0001, 'yz');
      if (f) turned(g, M(BLUED), [[X - 0.0004, 0.0158], [X + 0.0005, 0.0154], [X + 0.0005, 0.0136], [X - 0.0004, 0.0132]], [0, 0, 0], 32);
    },
    // Five quarter springs, all bent the same way, an eye round every bolt.
    spider(g, { M, x, outer, arms }) {
      for (let k = 0; k < arms; k++) {
        const a = k / arms * TAU + 0.3, c = Math.cos(a), s = Math.sin(a), P = ([r, q]) => [s * r + c * q, c * r - s * q];
        const line = rolled(mm([[13, -9], [25, -14.5], [37, -15]]).map(([r, q]) => P([r * outer / 0.055, q])), P([outer, 0]), 0.0066, -1, 5.6);
        stack(g, M, line, [[0, 0.5], [0, 0.36]], { w: 0.0036, t: 0.0052, plane: 'yz', at: [x, 0, 0], side: 1 });
        discX(g, M(BLUED), 0.0052, 0.0036, x, P([outer, 0])[1], P([outer, 0])[0], 16);
      }
      turned(g, M(BRIGHT), [[x - 0.004, 0.012], [x - 0.0032, 0.0205], [x + 0.0066, 0.0225]], [0, 0, 0], isFine() ? 40 : 18);
    },
    mech: {
      arm: [[0, 39, 12], [-10, 33, 9.4], [-19, 23, 8.8], [-23, 12, 8.8]], link: [[-21, 13, 9], [-2, 13, 10.4], [17, 9, 8.6]], barrel: [[-29, 15], [-44, 16], 4.4], plain: true, tongue: [[-4, 5, 5], [-3, -8, 4.4]], p: { strap: [[19, 9, 10], [21, -4, 11]] }, pbolt: [20.5, -2], cage: [12, 9, 12], loop: 3.4,
      form: {
        // The cage is the whole spring, an upper half and a lower: each rolled round one wheel's bolt and let into the other's.
        cage(g, { M, part, L }) {
          const len = Math.hypot(...L), u = [L[0] / len, L[1] / len], P = ([s, o]) => [u[0] * s - u[1] * o, u[1] * s + u[0] * o], ang = Math.atan2(u[1], u[0]), S = len * 1000, bow = [[0, 7.4], [S * 0.2, 14.6], [S * 0.5, 18.4], [S * 0.8, 13]];
          const front = rolled(mm(bow).map(P), P([len, 0]), 0.0068, -1, 5.4), back = rolled(mm(bow.map(([s, o]) => [S - s, -o])).map(P), P([0, 0]), 0.0068, -1, 5.4);
          for (const [x, t] of isFine() ? [[-0.0076, 0.0032], [0.0098, 0.0022]] : [[-0.0076, 0.0032]]) {
            for (const line of [front, back]) stack(g, M, line, [[0.12, 0.56], [0.22, 0.44]], { w: 0.0027, t, plane: 'yz', at: [x, 0, 0], side: 1, b: 0.0004 });
            for (const e of [1, -1]) band(g, M, paint(part), P([len * 0.5, e * 0.0212]), ang, 0.0066, 0.0102, t + 0.0014, 'yz', [x, 0, 0]);
          }
          for (const q of [P([0, 0]), P([len, 0])]) discX(g, M(BLUED), 0.0056, 0.0026, -0.0078, q[1], q[0], 18);
        },
        back() {},                                                              // its inner half is drawn with the outer one
        // The link on the outside: a cart spring, an eye on the pin at each end.
        link(g, { M, part, la, x0, x1 }) {
          const e0 = la[0], e1 = la.at(-1), a = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]), d = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), P = ([s, o]) => [e0[0] + Math.cos(a) * s - Math.sin(a) * o, e0[1] + Math.sin(a) * s + Math.cos(a) * o];
          const half = [[d * 0.5, 0.0074], [d * 0.24, 0.0062]], t = x1 - x0, at = [(x0 + x1) / 2, 0, 0], line = [...rolled(half.map(P), P([0, 0]), 0.0046, 1, 5).reverse(), ...rolled(half.map(([s, o]) => P([d - s, o])), P([d, 0]), 0.0046, -1, 5).slice(1)];
          stack(g, M, line, [[0.31, 0.69], [0.36, 0.64], [0.41, 0.59]], { w: 0.0027, t, plane: 'yz', at, side: 1, b: 0.0005 });
          band(g, M, paint(part), P([d * 0.5, 0.0028]), a, 0.0072, 0.0142, t + 0.0016, 'yz', at);
        },
        arm(g, { M, pts, x0, x1 }) {
          const [B, ...rest] = pts, line = rolled(rest.map(([z, y]) => [z, y]).reverse(), [B[0], B[1]], B[2] - 0.0024, 1, 5.2), t = Math.abs(x1 - x0), at = [(x0 + x1) / 2, 0, 0];
          stack(g, M, line, [[0, 0.3], [0, 0.22]], { w: 0.0046, t, plane: 'yz', at, side: -1 }); discX(g, M(BLUED), B[2] - 0.004, t * 0.9, at[0], B[1], B[0], 24);
        },
      },
    },
    // An upright brake arm, all spring. The pad's post goes through the band.
    canti({ g, M, part, s, boss, tip, eye }) {
      const P = ([x, y]) => [boss.x + s * x / 1000, y / 1000], line = rolled([[13, -3], [17.5, 14], [19, 34], [21, 58]].map(P), [tip.x, tip.y], 0.0062, s, 5.3), t = 0.0118, at = [0, 0, 0.004], f = isFine();
      stack(g, M, line, [[0, 0.6], [0, 0.48], [0, 0.36], [0, 0.25]], { w: 0.0041, t, plane: 'xy', at, side: s });
      turned(g, M(BRIGHT), [[-0.004, 0], [-0.004, 0.0124], [0.0106, 0.0124], [0.0122, 0.0108], [0.0124, 0]], [boss.x, boss.y, 0], f ? 34 : 14, turnZ);
      band(g, M, paint(part), P([12.4, eye.y * 1000]), Math.PI / 2, 0.0126, 0.0212, t + 0.003, 'xy', at);
      rod(g, M(BRIGHT), 0.0068, v(eye.x - s * 0.006, eye.y, 0.004), v(boss.x + s * 0.004, eye.y, 0.004), f ? 20 : 8);
    },
    // The lever: a full leaf in front, where your fingers go, and three behind it.
    blade(g, { M, part, at }) {
      const p = t => { const q = at(t); return [q.x, q.z]; }, end = at(1), o = new THREE.Group(), line = rolled([0, 0.2, 0.45, 0.7, 0.9].map(p), [end.x, end.z + 0.0052], 0.0048, 1, 5.2), x0 = at(0).x, len = end.x - x0;
      stack(o, M, line, [[0, 0.62], [0, 0.44], [0, 0.27]], { w: 0.0034, t: 0.0086, plane: 'xz', side: -1 });
      const k = p(0.17), k2 = p(0.22); band(o, M, paint(part), [k[0] + 0.001, k[1] - 0.0052], Math.atan2(k2[1] - k[1], k2[0] - k[0]), 0.0085, 0.0168, 0.0108, 'xz');
      o.updateMatrixWorld(true); o.traverse(m => { const q = m.geometry?.attributes.position; if (!q) return; const tmp = v(0, 0, 0), inv = m.matrix.clone().invert(); for (let i = 0; i < q.count; i++) { tmp.fromBufferAttribute(q, i).applyMatrix4(m.matrix); const t = Math.min(1, Math.max(0, (tmp.x - x0) / len)); tmp.y += -0.004 - 0.02 * t * t; tmp.applyMatrix4(inv); q.setXYZ(i, tmp.x, tmp.y, tmp.z); }
        m.geometry.computeVertexNormals(); });
      g.add(o);
    },
    // The thumb lever is one long leaf, wound up round the drum like a clock's, and rolled at the end for your thumb.
    thumb(g, { M, part }) {
      const n = isFine() ? 60 : 24, wind = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = 0.3 - t * TAU * 2.12, r = 0.0052 + 0.0088 * t; return [Math.cos(a) * r, 0.004 + Math.sin(a) * r]; }), [ex, ez] = wind.at(-1), a = 0.3 - TAU * 2.12, dx = Math.sin(a), dz = -Math.cos(a);
      const out = rolled([[ex, ez], [ex + dx * 0.012, ez + dz * 0.012], [ex + dx * 0.024 - 0.001, ez + dz * 0.024]], [ex + dx * 0.036 + dz * 0.0046, ez + dz * 0.036 - dx * 0.0046], 0.0046, 1, 5.2);
      put(g, new THREE.CylinderGeometry(0.0148, 0.0156, 0.0066, isFine() ? 34 : 14), M(BLUED), [0, 0.0172, 0.004]); put(g, new THREE.CylinderGeometry(0.0158, 0.0158, 0.0026, isFine() ? 34 : 14), M(paint(part)), [0, 0.0204, 0.004]);
      cut(g, M(BRIGHT), strip([...wind, ...out.slice(1)], 0, 0.0025), 0.0066, 0.0005, 'xz', [0, 0.025, 0], [], 2);
      put(g, new THREE.CylinderGeometry(0.0034, 0.0034, 0.0078, 6), M(STEEL), [0, 0.0252, 0.004]);
    },
    hub(g, { M, part, flangeX: f, fr }) {
      const n = isFine() ? 32 : 16; turned(g, M(BRIGHT), [[-f, 0.0152], [-f * 0.7, 0.0128], [f * 0.7, 0.0128], [f, 0.0152]], [0, 0, 0], n);
      turned(g, M(paint(part)), [[-0.0062, 0.0128], [-0.0056, 0.0148], [0.0056, 0.0148], [0.0062, 0.0128]], [0, 0, 0], n);
      for (const x of [-f, f]) {
        cut(g, M(BRIGHT), circle(0, 0, fr, n + 8), 0.0034, 0.0007, 'yz', [x, 0, 0], [circle(0, 0, fr - 0.0066, n)]);
        for (let k = 0; k < (isFine() ? 6 : 3); k++) { const a = k / (isFine() ? 6 : 3) * TAU, R = ([r, q]) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q]; stack(g, M, curve([[0.0115, -0.002], [0.0175, -0.0052], [fr - 0.0048, -0.0022]].map(R)), [[0, 0.62]], { w: 0.0021, t: 0.003, plane: 'yz', at: [x, 0, 0], side: 1, b: 0.0004 }); }
      }
    },
    cog(g, { M, color, teeth, x, TOOTH }) {
      const r1 = teeth * TOOTH - 0.0112; cut(g, M(color), circle(0, 0, 0.0196, 26), 0.0017, 0.0003, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18)]);
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, R = ([r, q]) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q], m = (0.018 + r1) / 2; cut(g, M(color), strip(curve([[0.0182, -0.004], [m, -0.0098], [r1, -0.004]].map(R)), 0, 0.0036), 0.0017, 0.0003, 'yz', [x, 0, 0]); }
    },
  },
});
// The pedal: flat from edge to edge, as your foot wants it (Finn, 2026-12-29: "In real life, your foot would slip off that. So trying to make that flat. But the width of the pedal is really good"). In front and behind, one leaf bent
// round four bars into a long box, with shorter ones lying flat against it inside, top and bottom.
export function springPedal(g, { M, part, w, l, s }) {
  const a = w / 2 - 0.0012, b = l / 2 - 0.004, h = 0.0108, r = 0.0042, f = isFine(), n = f ? 6 : 2;
  const corner = (x, y, from) => Array.from({ length: n + 1 }, (_, i) => { const q = from + i / n * Math.PI / 2; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; });
  const line = [[0, h], ...corner(-a + r, h - r, Math.PI / 2), ...corner(-a + r, -h + r, Math.PI), ...corner(a - r, -h + r, Math.PI * 1.5), ...corner(a - r, h - r, 0), [0, h]];
  const inner = line.map(([x, y]) => [x - Math.sign(x) * Math.min(Math.abs(x), 0.0024), y - Math.sign(y) * Math.min(Math.abs(y), 0.0024)]);
  for (const z of [-b, b]) {
    cut(g, M(BRIGHT), line.slice(0, -1), 0.0068, 0.0006, 'xy', [0, 0, z], [inner.slice(0, -1)], 2);
    for (const e of [1, -1]) {
      [0.33, 0.2].forEach((k, i) => { const y = e * (h - 0.0036 - i * 0.0023), x = k * w; if (f || !i) cut(g, M(i ? BRIGHT : BLUED), [[-x, y - 0.001], [x, y - 0.001], [x, y + 0.001], [-x, y + 0.001]], 0.0064, 0.0003, 'xy', [0, 0, z]); });
      band(g, M, paint(part), [0, e * (h - 0.0036)], 0, 0.0088, 0.0088, 0.0082, 'xy', [0, 0, z]);
      if (f) for (const k of [-0.42, -0.3, -0.17, 0.17, 0.3, 0.42]) put(g, new THREE.CylinderGeometry(0.0009, 0.0014, 0.0024, 8), M(STEEL), [k * w, e * (h + 0.0008), z]);
    }
  }
  for (const x of [-1, 1]) for (const y of f ? [-1, 1] : [0]) rod(g, M(BLUED), f ? 0.0021 : 0.004, v(x * (a - 0.0046), y * (h - 0.0046), -b - 0.0042), v(x * (a - 0.0046), y * (h - 0.0046), b + 0.0042), f ? 12 : 5);
  turned(g, M(BRIGHT), [[-a, 0.0076], [-a * 0.5, 0.0074], [a * 0.5, 0.0074], [a, 0.0092]].map(([x, q]) => [x, q]), [0, 0, 0], f ? 26 : 8);
  if (f) for (const z of [-1, 1]) rod(g, M(BRIGHT), 0.0036, v(0, 0, z * 0.006), v(0, 0, z * b), 14);
  discX(g, M(paint(part)), 0.0072, 0.003, s * (a + 0.0012), 0, 0, f ? 24 : 8);
}
