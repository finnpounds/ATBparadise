// What is drawn on High Flange's plateaus besides their land, water and roads (plateaus.js): the rock left standing over the road that is cut through, the
// painted rings to land on and the marks of the level run by the big lake. A mesh for each place, looks only.
import { Kit } from './publicMesh.js';
import { ARCHES, PADS, STRIP } from './plateaus.js';

const ROCK = 0x8a8578, DARK = 0x6f6a60, TURF = 0x7a5f33, PALE = 0xe9dfc8, RING = 0xd8602f, HALF = 15, GAP = 4.95;   // GAP: from the road's middle to the rock beside it, outside the guard rail
export function buildPlateaus(world) {
  const out = [], on = (x, z, fn, seed) => { const y = world.height(x, z, false), K = new Kit(seed); fn(K, y); const m = K.finish(); m.position.set(x, y, z); m.updateMatrixWorld(true); out.push(m); };
  ARCHES.forEach((q, n) => { const K = new Kit(n + 31);
    // Its underside, side to side, as it is at each end and halfway, no two alike; the rock goes up from there to a level top.
    const rows = 4, xs = [-GAP, -GAP, -4, -2.1, 0.4, 2.8, 4.3, GAP, GAP], ys = [-3, 3.6, 5.3, 6.5, 6.9, 6.2, 4.9, 3.3, -3], jag = (i, r) => Math.sin(i * 12.99 + r * 78.2 + n * 3.1) * 0.45;
    const at = (i, r) => [xs[i] + (i > 1 && i < 7 ? jag(i, r) : 0), ys[i] + (i > 1 && i < 7 ? jag(i + 9, r) : 0), (r / rows - 0.5) * q.l + (r % rows ? 0 : (r ? 1 : -1) * (0.4 + jag(i, 5)))];
    K.in(0, 0, 0, q.a, () => {
      for (let r = 0; r < rows; r++) for (let i = 0; i < 8; i++) K.face([at(i, r), at(i, r + 1), at(i + 1, r + 1), at(i + 1, r)], i % 2 ? DARK : 0x7a756a, { snow: 0 });
      for (const r of [0, rows]) {
        const f = r ? 1 : -1, z = f * q.l / 2, mid = 0.62 * q.h + 2, face = (p, c) => K.face(f > 0 ? p : [...p].reverse(), c, { snow: 0 }), ledge = x => [x, mid + 0.7 * Math.sin(x * 0.9 + n), z + f * 0.9], lip = x => [x, q.h, z + f * 0.2 * Math.sin(x * 1.3)];
        for (let i = 1; i < 7; i++) face([at(i, r), at(i + 1, r), ledge(at(i + 1, r)[0]), ledge(at(i, r)[0])], i % 2 ? ROCK : 0x948f82);
        for (const s of [-1, 1]) for (const [a, b] of [[GAP, 9], [9, HALF]]) { const [l, h] = s < 0 ? [-b, -a] : [a, b]; face([[l, -3, z + f * 0.3], [h, -3, z + f * 0.3], ledge(h), ledge(l)], a === GAP ? ROCK : 0x827d70); }
        const cut = [-HALF, -9, ...[1, 2, 3, 4, 5, 6, 7].map(i => at(i, r)[0]), 9, HALF];
        for (let i = 1; i < cut.length; i++) face([ledge(cut[i - 1]), ledge(cut[i]), lip(cut[i]), lip(cut[i - 1])], i % 2 ? 0x948f82 : ROCK);
      }
      for (let x = -HALF; x < HALF; x += 1.5) K.face([[x, q.h, q.l / 2 + 0.2 * Math.sin(x * 1.3)], [x + 1.5, q.h, q.l / 2 + 0.2 * Math.sin((x + 1.5) * 1.3)], [x + 1.5, q.h, -q.l / 2 - 0.2 * Math.sin((x + 1.5) * 1.3)], [x, q.h, -q.l / 2 - 0.2 * Math.sin(x * 1.3)]], TURF);
    });
    const m = K.finish(); m.position.set(q.x, q.y, q.z); m.updateMatrixWorld(true); out.push(m);
  });
  PADS.forEach((p, n) => on(p.x, p.z, (K, y0) => {
    const at = (r, i) => { const a = i / 28 * 2 * Math.PI, x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, world.height(p.x + x, p.z + z, false) - y0 + 0.1, z]; };
    // A ring a metre or so wide at a time, lying on the ground as it is: three of these lie on lumpy ground, which came up through wider ones.
    const rings = [[0, 0.2, RING], [0.2, 0.68, PALE], [0.68, 0.8, RING], [0.8, 1, PALE]].flatMap(([a, b, c]) => { const n = Math.max(1, Math.round((b - a) * p.r)); return Array.from({ length: n }, (_, k) => [p.r * (a + (b - a) * k / n), p.r * (a + (b - a) * (k + 1) / n), c]); });
    for (const [r0, r1, c] of rings) for (let i = 0; i < 28; i++) K.face(r0 ? [at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i + 1)] : [at(0, i), at(r1, i), at(r1, i + 1)], c);
  }, n + 41));
  if (STRIP) { const { a, b, half } = STRIP, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; on(a[0], a[1], (K, y0) => {
    const at = (u, v) => { const x = ux * u - uz * v, z = uz * u + ux * v; return [x, world.height(a[0] + x, a[1] + z, false) - y0 + 0.05, z]; };
    for (let u = 2; u < l - 6; u += 8) for (const [v, w, d] of [[0, 0.25, 4], [-half, 0.18, 2], [half, 0.18, 2]]) K.face([at(u, v + w), at(u + d, v + w), at(u + d, v - w), at(u, v - w)], PALE);
  }, 47); }
  return out;
}
