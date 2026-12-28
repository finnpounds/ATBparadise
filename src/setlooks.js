// The six groupsets' looks (Finn, 2026-12-28: "more groupsets, one like paul, one that's like garbaruk, one that's like shimano xtr (that blue-ish pewter) and one
// that's like old shimano deerhead. and a sram type groupset. grx as well."). Each is what makes those good to look at, in shapes of our own; no part is a copy.
//   rowlock   Dottie Rae: square-shouldered plate, soft corners, a big bright washer with a coin slot on everything that turns.
//   lace      Koronka: whatever is not holding something up is cut away, in triangles, and the rest is dyed.
//   pewter    Kitamori Rainshadow: one smooth swelling skin the color of rain, no edge anywhere.
//   serow     Kitamori Kamoshika: polished silver of 1982, plain and round, with a serow's head cut in it and filled black.
//   landslide Knurl: black slabs that have slipped past each other, a slanted slot between them, copper behind.
//   towpath   Kitamori Towpath: matte charcoal, low and closed, one dull edge line.
// The words are the same as in houses.js, which joins these to its own. look: what partMesh.js reads from LOOK for a real group. mech: a rear derailleur's castings, as in RD.
// This file only makes functions when it loads, since houses.js, which it borrows from, may be only half loaded then.
import * as THREE from 'three';
import { turned, box, ball, rod, loft, put, discX, strap, isFine } from './partMesh.js';
import { cut, outline, smooth, circle, poly, along } from './houses.js';
import { smoothRows } from './perches.js';

export const v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, DARK = 0x1c1c1e, STEEL = 0x8d9096, BRIGHT = 0xe2e5ea, GOLD = 0xc2a25c, PALE = 0xb4bfcb;
const at2 = (a, r, q = 0) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q];
// A big washer with a coin slot, on a part's outer face: s which way it faces along x.
const washer = (g, M, r, x, y, z, s = -1) => { discX(g, M(BRIGHT), r, 0.0018, x, y, z, 24); discX(g, M(DARK), r * 0.62, 0.0006, x + s * 0.0008, y, z, 20); discX(g, M(BRIGHT), r * 0.56, 0.0014, x + s * 0.0009, y, z, 20); box(g, M(DARK), [0.0004, r * 0.72, r * 0.16], [x + s * 0.0017, y, z], [0.6, 0, 0]); };
// Triangles in a ring of web between two radii, points in and out by turns: the lace. bar: how thick what is left between them is.
const lace = (r0, r1, n, bar = 0.0016) => Array.from({ length: n * 2 }, (_, k) => {
  const a = k / (n * 2) * TAU, w = TAU / (n * 2), out = k % 2, base = out ? r1 : r0, tip = out ? r0 : r1, half = w - bar * 1.25 / base, e = 0.16 * half * base / tip;
  return [at2(a - half, base), ...(out ? [at2(a, base)] : []), at2(a + half, base), at2(a + e, tip), at2(a - e, tip)];
});
// The serow, from in front: short horns, long ears, a ruff on its cheeks. [across, up], about 2 tall.
const HALF = [[0, -1], [0.17, -0.97], [0.26, -0.84], [0.27, -0.62], [0.36, -0.4], [0.54, -0.3], [0.47, -0.14], [0.6, -0.02], [0.5, 0.12], [0.8, 0.08], [1.06, 0.16], [1.02, 0.3], [0.76, 0.42], [0.42, 0.4], [0.36, 0.56], [0.4, 0.8], [0.52, 1.02], [0.3, 0.92], [0.19, 0.72], [0.15, 0.48], [0, 0.45]];
const SEROW = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const eyes = () => [-1, 1].map(e => circle(e * 0.25, 0.02, 0.085, 8)), NOSE = [[-0.13, -0.72], [0.13, -0.72], [0.05, -0.84], [-0.05, -0.84]];
const head = (g, M, size, plane, at, turn = 0, ink = 0x2a2c31) => { const c = Math.cos(turn) * size, s = Math.sin(turn) * size, q = p => p.map(([x, y]) => [x * c - y * s, x * s + y * c]); cut(g, M(ink), q(SEROW), 0.0006, 0.0001, plane, at, [...eyes(), NOSE].map(q)); };
const bent = (o, at, x0 = 0.006) => { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const t = Math.max(0, Math.min(1, (q.getX(i) - x0) / (at(1).x - x0))); q.setY(i, q.getY(i) + at(t).y); } o.geometry.computeVertexNormals(); return o; };
// A flat bar lever's blade cut from plate: row [how far down it, half its width], holes the same with a side: [[t, k], …].
export const blade = (g, m, at, rows, t, b, holes = []) => {
  const row = rows.flatMap(([u, h], i) => { const q = rows[i + 1]; if (!q) return [[u, h]]; const n = Math.max(1, Math.round((q[0] - u) * (isFine() ? 22 : 8))); return Array.from({ length: n }, (_, k) => [u + (q[0] - u) * k / n, h + (q[1] - h) * k / n]); });      // enough of them to follow the bend
  const P = (u, k) => { const p = at(u), q = at(u + 0.01), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); return [p.x - dz / l * k, p.z + dx / l * k]; };
  return bent(cut(g, m, [...row.map(([u, h]) => P(u, h)), ...row.map(([u, h]) => P(u, -h)).reverse()], t, b, 'xz', [0, 0, 0], holes.map(h => h.map(([u, k]) => P(u, k))), 2), at);
};
export const smoothBlade = (g, m, at, row) => smoothRows(g, m, at, row);
export const upright = pts => pts.map(([a, b]) => [b, a]);                    // crankset counts its bolts round from the top, at2 from the front
// Spider arms out to the bolt circle as one plate, w half wide at the root and tip.
export const spider = (g, m, { x, outer, arms }, w0, w1, t, b, waist = 0.8) => { const pts = []; for (let k = 0; k < arms; k++) { const a = k / arms * TAU + 0.3, r0 = w0 / Math.tan(Math.PI / arms) * 1.02; pts.push(at2(a, r0, -w0), at2(a, (r0 + outer) / 2, -(w0 + w1) / 2 * waist), at2(a, outer, -w1)); for (let j = 1; j < 6; j++) { const q = -Math.PI / 2 + j / 6 * Math.PI; pts.push(at2(a, outer + Math.cos(q) * w1, Math.sin(q) * w1)); } pts.push(at2(a, outer, w1), at2(a, (r0 + outer) / 2, (w0 + w1) / 2 * waist), at2(a, r0, w0)); } cut(g, m, upright(pts), t, b, 'yz', [x, 0, 0], [], 3); };
export const armOf = (g, m, rows, t, b, round = 1, holes = []) => cut(g, m, outline(rows, round), t, b, 'yz', [0, 0, 0], holes, 4);

// A trigger shifter under the bar: a neck down from the clamp, a flat case, a cover on it, the thumb's paddle behind and the finger's in front. body: the case's outline [across, fore
// and aft]; holes cut in the cover; tip: the paddles' color.
export const trigger = (g, { M, c }, body, { holes = [], tip = null, b = 0.0022, cover = c, soft = 2.6 } = {}) => {
  loft(g, c, [[v(0.002, -0.0105, 0.004), 0.0125, 0.016], [v(0.001, -0.02, 0.006), 0.017, 0.022]], v(1, 0, 0), 3);
  cut(g, c, body, 0.0125, b, 'xz', [0, -0.026, 0.006], [], 3);
  cut(g, cover, body.map(([x, z]) => [x * 0.86, z * 0.88]), 0.003, 0.0012, 'xz', [0, -0.0335, 0.006], holes, 2);
  const paddle = q => { const m = tip == null ? c : M(tip); loft(g, c, q.slice(0, -2), v(1, 0, 0), soft, 14, 0.3); loft(g, m, q.slice(-3), v(1, 0, 0), soft, 14, 0.4); };
  paddle([[v(-0.004, -0.0285, -0.006), 0.012, 0.0052], [v(-0.005, -0.031, -0.02), 0.0092, 0.0044], [v(-0.003, -0.032, -0.032), 0.012, 0.004], [v(0.0005, -0.0322, -0.041), 0.0178, 0.0046], [v(0.002, -0.0312, -0.047), 0.0142, 0.0036]]);
  paddle([[v(0.006, -0.0285, 0.018), 0.0095, 0.0048], [v(0.009, -0.0315, 0.03), 0.0076, 0.0042], [v(0.013, -0.035, 0.039), 0.0095, 0.0038], [v(0.0175, -0.0378, 0.0465), 0.0125, 0.004], [v(0.0195, -0.0384, 0.0505), 0.009, 0.003]]);
};
// Kamoshika, whichever year: ink is the head's color, line the flutes', ring the edge round the crank's bolt.
export function kamoshika({ profile = 'horn', ink = 0x2a2c31, line = 0x3a3d43, ring = BRIGHT, plate = 0xdfe2e6 } = {}) {
  const serow = (g, M, size, plane, at, turn = 0) => head(g, M, size, plane, at, turn, ink);
  return {
    gold: 0xc2a25c, face: 0.0066, boss: 0.0072, look: { fd: 'old', plate, thumb: 'serow', ink: '#' + plate.toString(16).padStart(6, '0') },
    mech: { profile, arm: [[0, 39, 12.5], [-11, 33, 10], [-21, 24, 9], [-26, 13, 9]], link: [[-23, 14, 9.4], [-4, 11.5, 11.4], [16, 7, 9.4]], barrel: [[-31, 17], [-46, 18], 4.4], disc: true, plain: true,
      tongue: [[-5, 4, 5.2], [-4, -8, 4.8]], p: { strap: [[19, 6, 11], [20, -4, 11.5]] }, pbolt: [20, -2], cage: [16, 9.5, 17], loop: 3.8 },
    more(g, { M, X, mid, tilt }) { serow(g, M, 0.0068, 'yz', [X - 0.0004, mid[1] + 0.0008, mid[0]], tilt);  },
    spider(g, o) { spider(g, o.alloy, o, 0.0112, 0.0076, 0.0052, 0.0014, 0.72); turned(g, o.alloy, [[o.x - 0.0036, 0.012], [o.x - 0.003, 0.0205], [o.x + 0.007, 0.0225]], [0, 0, 0], 26); },
    arm(g, { part, M, crank: c }) {
      const rows = smooth([[0, 0.0186], [0.018, 0.0168], [0.048, 0.0138], [c * 0.6, 0.0108], [c * 0.86, 0.0108], [c, 0.0128]]), f = smooth([[0.071, 0.0006], [0.08, 0.0026], [c * 0.8, 0.0022], [c - 0.026, 0.0006]], 10), groove = [...f.map(([y, w]) => [w, y]), ...f.map(([y, w]) => [-w, y]).reverse()];
      armOf(g, M(part.color), rows, 0.0132, 0.0028, 1, [groove]); cut(g, M(line), groove, 0.0086, 0.0002, 'yz');
      serow(g, M, 0.0088, 'yz', [0.0067, 0.0475, 0], Math.PI);
      turned(g, M(ring), [[0.0058, 0.0158], [0.0072, 0.0152], [0.0072, 0.0132], [0.0058, 0.0128]], [0, 0, 0], 28);
    },
    // The brake (Finn, 2026-12-28: "make the cantilevers better"; the first was a flat paddle): a forged arm that starts broad round its pivot, bends over the pad's
    // clamp and runs out thin to the wire, as they stuck out in 1982. A cap over the pivot's bolt has the head on it, gold round the edge; gold washers on the pad's post.
    canti({ g, M, c, s, boss, tip, eye }) {
      const f = isFine(), gold = M(GOLD), turnZ = [0, -Math.PI / 2, 0], P = (x, y, z = 0.004) => v(boss.x + s * x, y, z), far = Math.abs(tip.x - boss.x);
      loft(g, c, [[P(-0.001, -0.0095), 0.0088, 0.0135], [P(0, -0.004), 0.0125, 0.0215], [P(0.0008, 0.005), 0.0132, 0.022], [P(0.0024, 0.015), 0.0122, 0.0172], [P(0.0072, 0.0262), 0.0112, 0.0142], [P(0.0165, 0.0352), 0.0098, 0.0118], [P(far * 0.6, 0.0428), 0.0084, 0.0096], [P(far * 0.86, 0.0478), 0.0076, 0.0086], [P(far, tip.y), 0.0078, 0.0104], [P(far + 0.0046, tip.y + 0.001), 0.0056, 0.006]], v(0, 0, 1), 3, f ? 18 : 8, 0.5);
      // The flute down the outer run of it, filled black.
      const run = smooth([[0.0205, 0.0004], [0.025, 0.0017], [far * 0.72, 0.0013], [far * 0.84, 0.0003]], 6), on = x => { const k = (x - 0.0165) / (far - 0.0165); return 0.0356 + (tip.y - 0.0356) * (1 - (1 - k) ** 1.5); };
      cut(g, M(line), [...run.map(([x, w]) => [boss.x + s * x, on(x) + w]), ...run.map(([x, w]) => [boss.x + s * x, on(x) - w]).reverse()], 0.0004, 0.0001, 'xy', [0, 0, 0.0084]);
      turned(g, c, [[0.0096, 0], [0.0096, 0.0116], [0.0136, 0.0116], [0.0146, 0.0106], [0.0148, 0]], [boss.x, boss.y, 0], f ? 32 : 16, turnZ);
      turned(g, gold, [[0.0102, 0.0114], [0.0102, 0.0124], [0.0122, 0.0124], [0.0122, 0.0114]], [boss.x, boss.y, 0], f ? 32 : 16, turnZ);
      serow(g, M, 0.0078, 'xy', [boss.x, boss.y + 0.0004, 0.0149], 0);
      if (f) for (const z of [-0.0056, -0.0076]) put(g, new THREE.TorusGeometry(0.0094, 0.0009, 6, 26), M(STEEL), [boss.x, boss.y, z]);     // the spring behind it
      rod(g, c, 0.0082, v(eye.x - s * 0.0074, eye.y, 0.004), v(eye.x + s * 0.0082, eye.y, 0.004), f ? 22 : 10);                             // the clamp on the pad's post
      for (const [x, r] of [[-0.0088, 0.0074], [0.0082, 0.0074]]) rod(g, gold, r, v(eye.x + s * x, eye.y, 0.004), v(eye.x + s * (x + 0.0014), eye.y, 0.004), f ? 20 : 8);
      rod(g, M(BRIGHT), 0.0056, v(eye.x + s * 0.0096, eye.y, 0.004), v(eye.x + s * 0.0142, eye.y, 0.004), 6);
      turned(g, gold, [[0.0094, 0], [0.0094, 0.0044], [0.0106, 0.0038], [0.0107, 0]], [tip.x - s * 0.001, tip.y - 0.0015, 0], f ? 20 : 8, turnZ);
    },
    blade(g, { M, c, at }) { smoothBlade(g, c, at, [[0, 0.0182, 0.0068], [0.1, 0.0152, 0.0066], [0.35, 0.0114, 0.0058], [0.8, 0.0106, 0.0052], [0.95, 0.0118, 0.0054], [1, 0.0104, 0.005]]); serow(g, M, 0.0068, 'xz', [-0.0008, 0.0142, 0.0215], Math.PI); },
    hub(g, { c, flangeX: f, fr }) { turned(g, c, [[-f * 0.94, 0.0162], [-f * 0.8, 0.0128], [f * 0.8, 0.0128], [f * 0.94, 0.0162]], [0, 0, 0], 28); turned(g, c, [[-f * 0.3, 0.0128], [-f * 0.26, 0.0142], [f * 0.26, 0.0142], [f * 0.3, 0.0128]], [0, 0, 0], 28); for (const x of [-f, f]) { turned(g, c, [[-0.0022, 0.012], [-0.002, fr - 0.0006], [0, fr], [0.002, fr - 0.0006], [0.0022, 0.012]], [x, 0, 0], 34); } },
    // The thumb shifter: a polished drum lying on the bar with the head on its lid, a long plain lever.
    thumb(g, { M, c }) {
      put(g, new THREE.CylinderGeometry(0.0132, 0.0142, 0.011, 28), c, [0, 0.0185, 0.004]); put(g, new THREE.CylinderGeometry(0.0144, 0.0144, 0.0024, 28), M(0x2a2c31), [0, 0.0146, 0.004]); put(g, new THREE.CylinderGeometry(0.0118, 0.0132, 0.0024, 28), c, [0, 0.0252, 0.004]);
      serow(g, M, 0.0082, 'xz', [0, 0.0267, 0.004], Math.PI);
      loft(g, c, [[v(-0.008, 0.0195, -0.004), 0.0105, 0.005], [v(-0.021, 0.0225, -0.0165), 0.0078, 0.0044], [v(-0.031, 0.0275, -0.0275), 0.0092, 0.0042], [v(-0.0375, 0.032, -0.036), 0.0138, 0.0044], [v(-0.0405, 0.0335, -0.0405), 0.01, 0.0036]], v(0.7, 0, -0.7), 2.6, 14, 0.4);
    },
    cups({ M, top, bottom, r }) { for (const [o, y] of [[top, 0.003], [bottom, -0.0028]]) turned(o, M(line), [[y - 0.0005, r], [y - 0.0005, r + 0.0012], [y + 0.0005, r + 0.0012], [y + 0.0005, r]], [0, 0, 0], 28, [0, 0, Math.PI / 2]); },
    handle(o, { M, m }) { loft(o, m, [[-0.006, 0.0118, 0.005], [0.01, 0.0098, 0.0046], [0.034, 0.0082, 0.004], [0.052, 0.0116, 0.0042], [0.062, 0.0092, 0.0036]].map(([y, w, t]) => [v(0.0128, y, 0), t, w]), v(1, 0, 0), 2.8, 14, 0.4); },
  };
}
export const SETS = {
  rowlock: {
    face: 0.0066, boss: 0.0084, look: { fd: 'old', plate: 0xd3d6db, ink: '#33353a' },
    mech: { profile: 'oar', arm: [[0, 39, 12], [-12, 34, 9], [-22, 26, 9], [-28, 16, 9.5]], link: [[-25, 15, 9.6], [-13, 12.5, 6.6], [3, 9.5, 6.6], [16, 6.5, 10.4]], barrel: [[-34, 21], [-52, 25], 5],
      tongue: [[-6, 7, 6], [-7, -5, 5.4]], p: { strap: [[20, 5, 11.5], [20, -3, 11.5]] }, pbolt: [20, 1], cage: [17, 10, 18], loop: 3.6 },
    more(g, { M, X, e0, e1 }) { for (const [z, y] of [e0, e1]) washer(g, M, 0.0074, X - 0.0008, y, z); },
    star(g, { part, M, x, r, from, arms }) {                                 // five plain spokes, wide where they bolt on
      const m = M(part.color), pts = []; for (let k = 0; k < arms; k++) { const a = k / arms * TAU + 0.3; pts.push(at2(a, 0.0205, -0.0128), at2(a, 0.028, -0.0078), at2(a, r - 0.0125, -0.0072), at2(a, r - 0.004, -0.0112), at2(a, r + 0.0052, -0.0112), at2(a, r + 0.0066, 0), at2(a, r + 0.0052, 0.0112), at2(a, r - 0.004, 0.0112), at2(a, r - 0.0125, 0.0072), at2(a, 0.028, 0.0078), at2(a, 0.0205, 0.0128)); }
      cut(g, m, pts, 0.0058, 0.0012, 'yz', [x - 0.0034, 0, 0], [], 2); turned(g, m, [[from, 0.0168], [from + (x - from) * 0.7, 0.0178], [x - 0.001, 0.0225]], [0, 0, 0], 26);
      for (let k = 0; k < arms; k++) { const [z, y] = at2(k / arms * TAU + 0.3, r + 0.0002); washer(g, M, 0.0058, x - 0.0072, y, z); }
    },
    arm(g, { part, M, crank: c }) {                                        // a bar with square shoulders, a rail left standing down the middle
      const m = M(part.color); armOf(g, m, [[0, 0.0186], [0.021, 0.0178], [0.032, 0.0112], [c - 0.026, 0.0108], [c - 0.016, 0.0136], [c, 0.0136]], 0.0132, 0.0022);
      cut(g, m, [[-0.0042, 0.03], [0.0042, 0.03], [0.0042, c - 0.024], [-0.0042, c - 0.024]], 0.0162, 0.0014, 'yz', [0, 0, 0], [], 2);
      turned(g, M(BRIGHT), [[0.0062, 0.0162], [0.0084, 0.0156], [0.0084, 0.0124], [0.0062, 0.0124]], [0, 0, 0], 30);
    },
    neck({ g, M, part, c, at, top, neck, out, down }) {
      const P = (t, k) => { const q = at(top.clone().lerp(neck, t), down, k); return [q.z, q.y]; };
      cut(g, c, [P(-0.02, -0.0195), P(0.3, -0.0195), P(0.46, -0.0128), P(0.7, -0.0128), P(0.86, -0.0168), P(1.03, -0.0168), P(1.03, 0.0168), P(0.86, 0.0168), P(0.7, 0.0128), P(0.46, 0.0128), P(0.3, 0.0195), P(-0.02, 0.0195)], 0.034, 0.003, 'yz', [0, 0, 0], [], 3);
      const [z, y] = P(0.58, 0); for (const s of [-1, 1]) discX(g, M(part.accent), 0.0068, 0.001, s * 0.0171, y, z, 22);
    },
    blade(g, { M, part, c, at }) {
      blade(g, c, at, [[0, 0.0096], [0.16, 0.0096], [0.24, 0.0066], [0.84, 0.006], [0.9, 0.0074], [0.97, 0.0074], [1, 0.0052]], 0.0072, 0.002, [[[0.32, 0.0014], [0.76, 0.0012], [0.76, -0.0012], [0.32, -0.0014]]]);
      blade(g, M(part.accent), at, [[0.3, 0.0022], [0.78, 0.002]], 0.0026, 0.0003);
    },
    canti({ g, M, part, c, s, boss, tip, eye }) {
      cut(g, c, [[boss.x - s * 0.0125, -0.012], [boss.x + s * 0.0135, -0.012], [boss.x + s * 0.0165, 0.012], [tip.x + s * 0.0075, tip.y - 0.016], [tip.x + s * 0.0075, tip.y + 0.0065], [tip.x - s * 0.0095, tip.y + 0.0065], [boss.x + s * 0.0055, 0.05], [eye.x - s * 0.009, eye.y + 0.016], [eye.x - s * 0.0125, eye.y - 0.002]], 0.0118, 0.0024, 'xy', [0, 0, 0.004], [], 3);
      for (const [x, y, r] of [[boss.x, boss.y, 0.0112], [tip.x - s * 0.001, tip.y - 0.0045, 0.0066]]) { turned(g, M(BRIGHT), [[0.0094, 0], [0.0094, r], [0.0112, r - 0.0008], [0.0116, 0]], [x, y, 0.0004], 24, [0, -Math.PI / 2, 0]); box(g, M(DARK), [r * 1.1, 0.0014, 0.0004], [x, y, 0.0122], [0, 0, 0.6]); }
      const u = [boss.x + (tip.x - boss.x) * 0.5 + s * 0.0035, tip.y * 0.5]; turned(g, M(part.accent), [[0.0094, 0], [0.0094, 0.0042], [0.0102, 0.0038], [0.0103, 0]], [...u, 0], 18, [0, -Math.PI / 2, 0]);
    },
    hub(g, { M, part, c, flangeX: f, fr }) {
      turned(g, c, [[-f, 0.0165], [-f * 0.8, 0.0165], [-f * 0.76, 0.0142], [f * 0.76, 0.0142], [f * 0.8, 0.0165], [f, 0.0165]], [0, 0, 0], 28);
      turned(g, M(part.accent), [[-0.0052, 0.0142], [-0.0046, 0.0156], [0.0046, 0.0156], [0.0052, 0.0142]], [0, 0, 0], 28);
      for (const x of [-f, f]) turned(g, c, [[-0.0026, 0.012], [-0.0026, fr - 0.001], [-0.0016, fr], [0.0016, fr], [0.0026, fr - 0.001], [0.0026, 0.012]], [x, 0, 0], 34);
    },
    collar(g, { M, part, R, h }) { turned(g, M(part.accent), [[-0.0012, R], [-0.0012, R + 0.0009], [0.0012, R + 0.0009], [0.0012, R]], [0, -h / 2, 0], 28, [0, 0, Math.PI / 2]); },
    handle(o, { M, part, m }) { cut(o, m, outline([[0, 0.0078], [0.012, 0.0068], [0.016, 0.0052], [0.044, 0.0052], [0.049, 0.0088], [0.058, 0.0088]]), 0.0056, 0.0016, 'yz', [0.0128, 0, 0], [], 3); discX(o, M(part.accent), 0.0048, 0.0008, 0.0158, 0.0535, 0, 18); },
    post(g, { M, part, m, r, a, b }) { rod(g, m, r, a, b, 24); const o = along(g, b.clone().sub(a), b); turned(o, M(part.accent), [[-0.014, r], [-0.0136, r + 0.0007], [-0.0104, r + 0.0007], [-0.01, r]], [0, 0, 0], 28, [0, 0, Math.PI / 2]); },
  },

  lace: {
    face: 0.0064, look: { fd: 'side', clutch: true },
    mech: { profile: 'girder', arm: [[0, 39, 11], [-12, 34, 8], [-22, 27, 8], [-29, 19, 7]], link: [[-22, 20, 8.6], [16, 7, 8.6]], square: true, stop: [[-22, 25, 7], [-33, 28, 4.6]], barrel: null, pierce: [[-0.6, 0.5], [0, 0.56], [0.6, 0.5]],
      tongue: [[-7, 12, 5.4], [-9, 4, 4.4]], p: [[7, 17], [19, 20], [30, 14], [33, 2], [28, -11], [17, -16], [8, -10]], cage: [16, 11.5, 19.5], loop: 3.4, truss: true },
    star(g, { part, M, x, r, from }) {                                       // no arms: one web of triangles from the crank to the ring
      const m = M(part.color); cut(g, m, circle(0, 0, r + 0.0045, isFine() ? 60 : 24), 0.0052, 0.0006, 'yz', [x - 0.0026, 0, 0], lace(0.0245, r - 0.0012, 9, 0.0034));
      turned(g, m, [[from, 0.0155], [from + (x - from) * 0.6, 0.017], [x - 0.0005, 0.0222]], [0, 0, 0], 28);
    },
    arm(g, { part, M, crank: c }) {                                        // a truss
      const m = M(part.color), n = 7, y0 = 0.036, y1 = c - 0.02, W = y => 0.0116 - 0.0038 * (y - y0) / (y1 - y0), s = (y1 - y0) / n, holes = [];
      for (let k = 0; k < n; k++) { const a = y0 + k * s, e = k % 2 ? 1 : -1, w = W(a + s / 2); holes.push([[e * w, a + 0.0002], [e * w, a + s * 1.52], [-e * w * 0.86, a + s * 0.78]].map(([z, y]) => [z * 0.66 - e * 0.0006, y])); }
      armOf(g, m, smooth([[0, 0.0182], [0.02, 0.0164], [0.05, 0.0138], [c * 0.6, 0.0118], [c - 0.02, 0.0112], [c, 0.0126]]), 0.0126, 0.0014, 1, holes.map(h => h));
    },
    small: 0x4a4d53,                                                        // the little cogs stay steel
    cog(g, { M, color, teeth, x, TOOTH }) { const r1 = teeth * TOOTH - 0.0118; cut(g, M(color), circle(0, 0, r1 + 0.0004, 44), 0.0017, 0.0002, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18), ...(r1 > 0.044 ? [...lace(0.0195, 0.0375, 8, 0.0024), ...lace(0.0405, r1 - 0.0015, 12, 0.0022)] : lace(0.0195, r1 - 0.0015, 8, 0.0024))]); },
    pod(g, o) { trigger(g, o, [[-0.0165, -0.012], [-0.009, -0.0185], [0.011, -0.0175], [0.0165, -0.008], [0.0145, 0.0145], [0.004, 0.0195], [-0.0125, 0.0155]], { holes: [[[-0.0105, -0.009], [0.0085, -0.0115], [-0.0065, 0.0035]], [[0.0105, -0.006], [0.0098, 0.0105], [-0.003, 0.0045]], [[-0.0085, 0.0075], [0.006, 0.0125], [-0.0035, 0.0142]]], b: 0.0014 }); },
    vents: ({ r1, r2 }) => lace(r1, r2 - 0.0005, 9, 0.0032),
    neck({ g, c, at, top, neck, down }) {
      const P = (t, k) => { const q = at(top.clone().lerp(neck, t), down, k); return [q.z, q.y]; };
      cut(g, c, [P(0, -0.0185), P(0.36, -0.0185), P(0.95, -0.0148), P(1.03, 0), P(0.95, 0.0148), P(0.36, 0.0185), P(0, 0.0185)], 0.032, 0.003, 'yz', [0, 0, 0], [[P(0.34, 0.0125), P(0.62, 0.0108), P(0.36, -0.0065)], [P(0.72, 0.0098), P(0.46, -0.0108), P(0.8, -0.009)]], 3);
    },
    hub(g, { M, part, c, flangeX: f, fr }) {
      turned(g, c, [[-f, 0.0172], [-f * 0.7, 0.0126], [f * 0.7, 0.0126], [f, 0.0172]], [0, 0, 0], 28);
      const n = isFine() ? 9 : 6; for (let k = 0; k < n; k++) for (const e of [-1, 1]) { const a = k / n * TAU, b = a + e * 0.7, P = (x, q, r) => v(x, Math.cos(q) * r, Math.sin(q) * r); rod(g, M(0x2a2c31), 0.0009, P(-f * 0.66, a, 0.0126), P(f * 0.66, b, 0.0126), 5); }      // cut lines crossing on the barrel
      for (const x of [-f, f]) cut(g, c, circle(0, 0, fr, 36), 0.0034, 0.0008, 'yz', [x, 0, 0], lace(0.0142, fr - 0.0058, 7, 0.0022));
    },
    collar(g, { M, R, h }) { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, o = v(Math.cos(a), 0, Math.sin(a)), e = k % 2 ? -1 : 1; put(g, new THREE.CircleGeometry(0.0036, 3), M(DARK), [o.x * (R + 0.0002), -h / 2 + e * 0.0004, o.z * (R + 0.0002)]).quaternion.setFromUnitVectors(v(0, 0, 1), o); } },
    handle(o, { m }) { cut(o, m, outline(smooth([[0, 0.0072], [0.03, 0.0062], [0.058, 0.0084]])), 0.0044, 0.0009, 'yz', [0.0128, 0, 0], [[[-0.0036, 0.01], [0.0036, 0.01], [0, 0.0215]], [[-0.0034, 0.0275], [0.0034, 0.0275], [0, 0.0165]], [[-0.0034, 0.032], [0.0034, 0.032], [0, 0.0435]], [[-0.0044, 0.0545], [0.0044, 0.0545], [0, 0.0385]]]); },
  },

  pewter: {
    face: 0.0074, look: { fd: 'sleek', plate: 0x5d6875, body: 0x6f7b89, cage: 0x5d6875, indicator: true, ink: '#d7dee6' },
    // Its rear derailleur (Finn, 2026-12-28: "make a really good m950-looking derailleur model for the xtr-like groupset"): that one's proportions and its two tones, dark satin faces
    // inside a bright edge, in outlines of our own. Each piece is a forging with a second, smaller face raised on it, so the edge catches the light all the way round.
    mech: { arm: [[0, 39, 12.6], [-10, 36.5, 9.4], [-20.5, 29, 8.4], [-26.5, 18, 8.8], [-27, 13, 8.8]], link: [[-26, 14.5, 9.6], [-13, 13.8, 11], [2, 10, 9.8], [15.5, 4.6, 9.4]], barrel: [[-34, 21], [-51, 24], 5],
      tongue: [[-6, 5, 5.4], [-7, -6.5, 4.8]], p: { strap: [[19, 2, 13], [20, -2, 13]] }, cage: [15.5, 7.6, 16.5], loop: 0, cover: true, open: true,
      form: {
        arm(g, { M, m, pts, x0, x1 }) {                                     // one curved forging, thinner in the middle than at its ends, a pale crease down the outside of the bend
          const n = pts.length - 1, X = (x0 + x1) / 2, w = x1 - x0, S = [[0, 1], [0.28, 0.9], [0.55, 0.82], [0.85, 0.96], [1, 0.98]], c = new THREE.CatmullRomCurve3(pts.map(([z, y, r]) => v(r, y, z)), false, 'centripetal');
          const at = t => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < t) i++; const f = (t - S[i][0]) / (S[i + 1][0] - S[i][0]); return S[i][1] + (S[i + 1][1] - S[i][1]) * f; }, N = isFine() ? 14 : 6;
          loft(g, m, Array.from({ length: N + 1 }, (_, i) => { const t = i / N, q = c.getPoint(t); return [v(x1 - w * at(t) / 2, q.y, q.z), w * at(t), q.x * 2]; }), v(1, 0, 0), 4.2, 20, 0.55);
          turned(g, m, [[x0 - 0.0008, 0.0092], [x0 - 0.0008, 0.0112], [x0 + 0.001, 0.0128], [x1 - 0.001, 0.0128], [x1, 0.0118]], [0, pts[0][1], pts[0][0]], 32);
          turned(g, M(PALE), [[x0 - 0.0009, 0.0106], [x0 - 0.0011, 0.0109], [x0 - 0.0009, 0.0114]], [0, pts[0][1], pts[0][0]], 32);
        },
        knuckle(g, { M, m, P, x0, x1 }) {                                    // a drum, with the cage's spring in it: a groove round it near the wheel, a pale edge outside
          turned(g, m, [[x0, 0.006], [x0, 0.0112], [x0 + 0.0016, 0.0132], [x1 - 0.0062, 0.0138], [x1 - 0.0056, 0.0128], [x1 - 0.0046, 0.0128], [x1 - 0.004, 0.0144], [x1 - 0.0004, 0.0144], [x1, 0.0136]], [0, P[1], P[0]], 34);
          turned(g, M(PALE), [[x0 + 0.0006, 0.0121], [x0 + 0.0009, 0.0126], [x0 + 0.0014, 0.0131]], [0, P[1], P[0]], 34);
          box(g, m, [0.0052, 0.007, 0.0052], [x1 - 0.0032, P[1] - 0.0126, P[0] - 0.0062], [-0.45, 0, 0]);      // the stop on its rim
        },
        link(g, { M, m, la, x0, x1 }) {
          const f = isFine(), body = strap(la, f ? 9 : 3), b = strap(la.map(([z, y, r], i) => [z, y, r - 0.0016]), f ? 9 : 3), mid = la[0].map((e, i) => (e + la.at(-1)[i]) / 2);
          const E = (o, x, t) => cut(g, o === body ? M(PALE) : m, o, t, o === body ? 0.0011 : 0.0009, 'yz', [x + t / 2, 0, 0], [], 3);
          E(body, x0 + 0.001, x1 - x0 - 0.001); E(b, x0, 0.003);
          const [z0, y0] = la.at(-1), [z1, y1] = la.at(-2), l = Math.hypot(z1 - z0, y1 - y0), u = [(z1 - z0) / l, (y1 - y0) / l];       // a scoop at the front end, running out to nothing under the name
          cut(g, M(0x4a5460), strap([[z0 - u[0] * 0.004, y0 - u[1] * 0.004, 0.0036], [z0 + u[0] * 0.0005, y0 + u[1] * 0.0005, 0.0026], [z0 + u[0] * 0.0045, y0 + u[1] * 0.0045, 0.0007]], f ? 7 : 3), 0.0004, 0.0001, 'yz', [x0 - 0.0001, 0, 0]);
        },
        cage(g, { M, m, at, L, a, ru, rw, rl }) {                           // one long plate: a hook round the top wheel, a narrow back, a fork round the bottom one
          const f = isFine(), n = f ? 9 : 3, row = k => [[...at(0.04, 0.0012), ru * 0.8 * k], [...at(0.2, 0.0022), rw * 1.2 * k], [...at(0.42, 0.0016), rw * 0.86 * k], [...at(0.62), rw * 0.94 * k], [...at(0.82), rl * 0.72 * k], [...at(1.0), rl * 0.86 * k]];
          const ring = (c, r, w, off, N = f ? 22 : 9) => { const o = [], i = []; for (let q = 0; q <= N; q++) { const t = a + off - w / 2 + q / N * w; o.push([c[0] + Math.cos(t) * r[1], c[1] + Math.sin(t) * r[1]]); i.push([c[0] + Math.cos(t) * r[0], c[1] + Math.sin(t) * r[0]]); } return [...o, ...i.reverse()]; };
          const slot = strap([[...at(0.27, 0.002), 0.0021], [...at(0.42, 0.0015), 0.0024], [...at(0.6), 0.0032]], n), lo = ring(L, [0.0062, rl * 0.86 - 0.0032], 3.5, 0.2);
          cut(g, M(PALE), strap(row(1), n), 0.0024, 0.0008, 'yz', [-0.0074, 0, 0], [slot, lo], 2);
          const inn = strap(row(1).map(([z, y, r]) => [z, y, r - 0.0013]), n), slot2 = strap([[...at(0.265, 0.002), 0.0031], [...at(0.42, 0.0015), 0.0034], [...at(0.61), 0.0042]], n), lo2 = ring(L, [0.0054, rl * 0.86 - 0.0023], 3.68, 0.2);
          cut(g, m, inn, 0.0012, 0.0004, 'yz', [-0.0087, 0, 0], [slot2, lo2], 2);
          for (const c of [[0, 0], L]) { turned(g, m, [[-0.0106, 0.0046], [-0.0104, 0.0062], [-0.0088, 0.0068]], [0, c[1], c[0]], 26); turned(g, M(PALE), [[-0.0107, 0.0044], [-0.0109, 0.0049], [-0.0105, 0.0055]], [0, c[1], c[0]], 26); }
        },
      } },
    spider(g, o) { spider(g, o.alloy, o, 0.0125, 0.0082, 0.0064, 0.0024, 0.74); turned(g, o.alloy, [[o.x - 0.004, 0.012], [o.x - 0.0038, 0.0205], [o.x + 0.004, 0.0235], [o.x + 0.007, 0.022]], [0, 0, 0], 28); },
    arm(g, { part, M, crank: c }) {                                        // hollow, or it looks it: a river stone pulled long
      const n = isFine() ? 22 : 10, m = M(part.color), W = smooth([[0, 0.0192], [0.018, 0.0176], [0.05, 0.0134], [c * 0.55, 0.0112], [c * 0.85, 0.0116], [c, 0.0134]], n), st = W.map(([y, w]) => [v(0, y, 0), 0.0158 - 0.0012 * Math.sin(y / c * Math.PI), w * 2]);
      loft(g, m, [[v(0, -0.0182, 0), 0.0116, 0.012], [v(0, -0.0135, 0), 0.0146, 0.027], [v(0, -0.007, 0), 0.0156, 0.0352], ...st, [v(0, c + 0.0058, 0), 0.0152, 0.0242], [v(0, c + 0.0106, 0), 0.0136, 0.0162], [v(0, c + 0.0132, 0), 0.0108, 0.0078]], v(1, 0, 0), 3.2, 20, 0.1);
      cut(g, M(0xb9c4d1), outline(smooth([[0.034, 0.0012], [0.05, 0.0024], [c * 0.6, 0.002], [c - 0.034, 0.0008]])), 0.0157, 0.0002, 'yz');        // the light catching the crown of it
    },
    pod(g, { M, c }) {                                                      // a pebble under the bar, a small window on top of it with a red hand
      loft(g, c, [[v(0.002, -0.0105, 0.004), 0.014, 0.018], [v(0.0005, -0.0145, 0.005), 0.02, 0.025], [v(0, -0.0185, 0.006), 0.029, 0.035], [v(-0.001, -0.0255, 0.007), 0.0318, 0.0385], [v(-0.001, -0.0325, 0.006), 0.027, 0.033]], v(1, 0, 0), 2.5, 22, 0.5);
      put(g, new THREE.SphereGeometry(0.0082, 18, 10).scale(1, 0.42, 1.2), M(0x1c1f24), [-0.0085, -0.0172, 0.016]); box(g, M(0xd8452c), [0.0012, 0.0008, 0.0075], [-0.0085, -0.0137, 0.0165], [0, 0.3, 0]);
      loft(g, c, [[v(-0.004, -0.031, -0.004), 0.0135, 0.0058], [v(-0.004, -0.0335, -0.019), 0.0108, 0.005], [v(-0.001, -0.0342, -0.033), 0.0145, 0.0046], [v(0.002, -0.0335, -0.043), 0.0186, 0.005], [v(0.0035, -0.032, -0.049), 0.0132, 0.0036]], v(1, 0, 0), 2.4, 16, 0.5);
      loft(g, c, [[v(0.005, -0.03, 0.018), 0.0105, 0.0052], [v(0.009, -0.0335, 0.031), 0.0092, 0.0046], [v(0.015, -0.0385, 0.0415), 0.0124, 0.0044], [v(0.0185, -0.041, 0.0475), 0.0092, 0.0034]], v(1, 0, 0), 2.4, 16, 0.5);
    },
    vee({ g, c, s, X, top }) {
      const q = [[0.047, -0.011, 0.019, 0.012], [0.0475, 0, 0.0235, 0.0145], [0.0485, 0.018, 0.021, 0.0135], [0.052, 0.045, 0.0155, 0.0118], [0.0515, 0.075, 0.0125, 0.0104], [0.048, top - 0.006, 0.0128, 0.0104], [0.0475, top, 0.0092, 0.008]];
      loft(g, c, q.map(([x, y, w, t]) => [v(X(s * x), y, 0.004), w, t]), v(1, 0, 0), 2.8, 18, 0.3);
    },
    blade(g, { c, at }) { smoothBlade(g, c, at, [[0, 0.0172, 0.0074], [0.12, 0.0146, 0.0072], [0.4, 0.0116, 0.0064], [0.75, 0.0122, 0.0058], [0.94, 0.0134, 0.0062], [1, 0.0108, 0.0054]]); },
    hub(g, { c, flangeX: f, fr }) { turned(g, c, [[-f - 0.002, 0.012], [-f - 0.0012, fr - 0.0012], [-f, fr], [-f + 0.0018, fr - 0.0018], [-f * 0.76, 0.0176], [-f * 0.4, 0.0142], [0, 0.0134], [f * 0.4, 0.0142], [f * 0.76, 0.0176], [f - 0.0018, fr - 0.0018], [f, fr], [f + 0.0012, fr - 0.0012], [f + 0.002, 0.012]], [0, 0, 0], 38); },
    handle(o, { m }) { loft(o, m, [[-0.006, 0.012, 0.006], [0.006, 0.0128, 0.0066], [0.022, 0.0096, 0.0056], [0.04, 0.0112, 0.0054], [0.056, 0.0128, 0.005], [0.062, 0.0086, 0.0038]].map(([y, w, t]) => [v(0.013 + 0.004 * (y / 0.06) ** 2, y, 0), t, w]), v(1, 0, 0), 2.6, 16, 0.4); },
    cups({ M, top, bottom, r }) { for (const [o, y] of [[top, 0.0035], [bottom, -0.003]]) turned(o, M(0xb9c4d1), [[y - 0.0008, r + 0.0004], [y - 0.0005, r + 0.0018], [y + 0.0005, r + 0.0018], [y + 0.0008, r + 0.0004]], [0, 0, 0], 28, [0, 0, Math.PI / 2]); },
  },

  serow: kamoshika(),

  landslide: {
    face: 0.008, look: { fd: 'side', clutch: true, cage: 0x1e1f22, body: 0x2a2b2f, plate: 0x1b1c1f, ink: '#d98a52' },
    mech: { profile: 'slip', arm: [[0, 39, 13], [-15, 36, 10.5], [-30, 25, 9.5]], link: [[-26, 20, 10], [17, 7, 10]], square: true, stop: [[-27, 28, 7], [-39, 30, 5]], barrel: null, cover: true,
      tongue: [[-8, 11, 6], [-9, 2, 5]], p: [[5, 17], [20, 23], [34, 14], [34, -4], [26, -18], [12, -17], [5, -7]], round: 2.4, cage: [16, 10.5, 18.5], loop: 0, slab: true },
    more(g, { M, part, X, mid, tilt, long, hw }) { const P = (d, q) => [mid[0] + Math.cos(tilt) * d - Math.sin(tilt) * q, mid[1] + Math.sin(tilt) * d + Math.cos(tilt) * q]; cut(g, M(part.accent), [P(-long * 0.96, -hw * 0.94), P(-long * 0.87, -hw * 0.94), P(-long * 0.79, hw * 0.94), P(-long * 0.88, hw * 0.94)], 0.0008, 0.0002, 'yz', [X - 0.0017, 0, 0]); },
    star(g, { part, M, x, r, from }) {                                       // three slabs, each slipped round from the last, and the slots between them
      const m = M(part.color), n = isFine() ? 72 : 30, slots = []; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.1; slots.push([at2(a - 0.2, r - 0.003), at2(a + 0.26, r - 0.003), at2(a + 0.72, 0.0275), at2(a + 0.4, 0.0262)]); }
      cut(g, m, circle(0, 0, r + 0.0046, n), 0.0062, 0.0008, 'yz', [x - 0.003, 0, 0], slots); turned(g, m, [[from, 0.018], [from + (x - from) * 0.65, 0.0194], [x - 0.0008, 0.0236]], [0, 0, 0], 26);
    },
    arm(g, { part, M, crank: c }) {                                        // two slabs, a slot slanting between them
      const m = M(part.color); armOf(g, m, [[-0.001, 0.0198], [0.02, 0.0186], [0.052, 0.0152], [c - 0.03, 0.0122], [c - 0.008, 0.0138], [c + 0.001, 0.0138]], 0.0126, 0.0028, 0, [[[-0.0062, 0.05], [-0.0012, 0.045], [0.0052, c - 0.036], [0.0014, c - 0.03]]]);
      cut(g, m, [[-0.0128, 0.03], [0.004, 0.022], [0.0128, 0.03], [0.0118, 0.052], [0.0092, c - 0.04], [0.0062, c - 0.04], [-0.0004, 0.042], [-0.0078, 0.05], [-0.0118, 0.05]], 0.016, 0.0016, 'yz', [0, 0, 0], [], 2);
      cut(g, M(part.accent), [[-0.0056, 0.0505], [-0.0014, 0.0465], [0.0048, c - 0.038], [0.0014, c - 0.033]], 0.004, 0.0002, 'yz');
    },
    cog(g, { M, color, teeth, x, TOOTH }) { const r1 = teeth * TOOTH - 0.0118, n = r1 > 0.05 ? 14 : 10; cut(g, M(color), circle(0, 0, r1 + 0.0004, 40), 0.0017, 0.0002, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18), ...Array.from({ length: n }, (_, k) => { const a = k / n * TAU, d = TAU / n * 0.6, l = Math.min(0.5, (r1 - 0.02) * 16); return [at2(a, 0.0205), at2(a + d, 0.0205), at2(a + d + l, r1 - 0.0016), at2(a + l, r1 - 0.0016)]; })]); },
    vents: ({ r1, r2 }) => Array.from({ length: 9 }, (_, k) => { const a = k / 9 * TAU; return [at2(a, r1), at2(a + 0.36, r1 + 0.001), at2(a + 0.92, r2 - 0.001), at2(a + 0.4, r2)]; }),
    pod(g, o) { trigger(g, o, [[-0.0175, -0.0145], [0.0095, -0.0195], [0.0175, -0.011], [0.0148, 0.0135], [0.0065, 0.0205], [-0.0155, 0.0125]], { holes: [[[-0.0085, -0.013], [-0.0045, -0.0138], [0.0062, 0.0142], [0.0022, 0.015]]], cover: o.M(0x33353a), b: 0.0026, soft: 4 }); },
    blade(g, { M, part, c, at }) { blade(g, c, at, [[0, 0.0104], [0.1, 0.0112], [0.42, 0.0072], [0.9, 0.0076], [1, 0.004]], 0.0076, 0.0022, [[[0.26, -0.0042], [0.32, 0.0004], [0.72, 0.003], [0.66, -0.001]]]); blade(g, M(part.accent), at, [[0.26, 0.0044], [0.7, 0.0032]], 0.0022, 0.0003); },
    caliper(k, { M, part, y }) { for (const e of [-1, 1]) for (const z of [-0.011, 0.001, 0.013]) box(k, M(part.accent), [0.0008, 0.013, 0.0024], [e * 0.0152, y + 0.001, z], [0.42, 0, 0]); },
    hub(g, { M, part, c, flangeX: f, fr }) {
      cut(g, c, poly(9, 0.0168), f * 1.5, 0.004, 'yz'); for (const x of [-1, 1]) turned(g, c, [[-0.0024, 0.013], [-0.002, fr - 0.0008], [0, fr], [0.002, fr - 0.0008], [0.0024, 0.013]], [x * f, 0, 0], 30);
      for (const x of [-1, 1]) turned(g, M(part.accent), [[-0.001, 0.0162], [-0.0008, 0.0186], [0.0008, 0.0186], [0.001, 0.0162]], [x * f * 0.76, 0, 0], 28);
    },
  },

  towpath: {
    face: 0.0078, look: { fd: 'side', clutch: true, plate: 0x3a3c40, body: 0x2c2e31, cage: 0x2c2e31, ink: '#aeb1b0' },
    mech: { profile: 'barge', arm: [[0, 39, 10], [-9, 34, 8.6], [-15, 26, 9.4]], link: [[-13, 23, 9.4], [2, 16.5, 10], [15, 8, 10.4]], stop: [[-15, 24, 8], [-26, 28, 6], [-33, 29, 4]], barrel: null, cover: true,
      tongue: [[-9, 14, 6], [-11, 5, 4.5]], p: [[6, 17], [18, 21], [30, 15], [34, 3], [31, -10], [21, -18], [10, -15], [6, -3]], round: 9, cage: [15, 9.4, 17], loop: 2.4 },
    spider(g, o) {                                                           // four arms in two pairs, wide at the root, so it reads as one closed shape
      const pts = []; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.3; pts.push(at2(a, 0.026, -0.0165), at2(a, o.outer * 0.78, -0.0094), at2(a, o.outer, -0.0086)); for (let j = 1; j < 6; j++) { const q = -Math.PI / 2 + j / 6 * Math.PI; pts.push(at2(a, o.outer + Math.cos(q) * 0.0086, Math.sin(q) * 0.0086)); } pts.push(at2(a, o.outer, 0.0086), at2(a, o.outer * 0.78, 0.0094), at2(a, 0.026, 0.0165)); }
      cut(g, o.alloy, upright(pts), 0.0062, 0.0018, 'yz', [o.x, 0, 0], [], 3); turned(g, o.alloy, [[o.x - 0.004, 0.012], [o.x - 0.0036, 0.022], [o.x + 0.007, 0.0245]], [0, 0, 0], 28);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.3; cut(g, o.M(o.part.accent), upright([at2(a, 0.0285, 0.0012), at2(a, o.outer - 0.0088, 0.0005), at2(a, o.outer - 0.0088, -0.0005), at2(a, 0.0285, -0.0012)]), 0.0005, 0.0001, 'yz', [o.x - 0.0032, 0, 0]); }
    },
    arm(g, { part, M, crank: c }) {                                        // broad and closed, one long edge taken off and left bare
      const rows = [[0, 0.0202], [0.03, 0.0182], [0.08, 0.0146], [c * 0.75, 0.0122], [c - 0.012, 0.0128], [c, 0.0134]]; armOf(g, M(part.color), smooth(rows), 0.0152, 0.0032);
      cut(g, M(part.accent), [[0.0092, 0.03], [0.0104, 0.034], [0.0062, c - 0.03], [0.0052, c - 0.034]], 0.0157, 0.0002, 'yz');
    },
    blade(g, { c, at }) { smoothBlade(g, c, at, [[0, 0.0172, 0.0072], [0.4, 0.0122, 0.006], [1, 0.0112, 0.0052]]); },
    hub(g, { M, part, c, flangeX: f, fr }) { turned(g, c, [[-f, 0.018], [-f * 0.7, 0.0152], [f * 0.7, 0.0152], [f, 0.018]], [0, 0, 0], 30); for (const x of [-1, 1]) turned(g, c, [[-0.0024, 0.013], [-0.002, fr - 0.0008], [0, fr], [0.002, fr - 0.0008], [0.0024, 0.013]], [x * f, 0, 0], 30); turned(g, M(part.accent), [[-0.0006, 0.0152], [-0.0006, 0.0155], [0.0006, 0.0155], [0.0006, 0.0152]], [0, 0, 0], 28); },
    caliper(k, { M, part, y }) { for (const e of [-1, 1]) box(k, M(part.accent), [0.0006, 0.0012, 0.036], [e * 0.0152, y + 0.0072, 0]); },
    // The shift paddle at the hood: in the brake lever's own frame, just behind its blade, wider than it on both sides so a finger finds either edge; a small one behind for the other way.
    paddle(g, { M, part, c }) {
      loft(g, c, [[v(0, 0.004, 0.038), 0.012, 0.006], [v(0, -0.014, 0.0425), 0.0135, 0.0042], [v(0, -0.034, 0.045), 0.0205, 0.0036], [v(0, -0.054, 0.0435), 0.0225, 0.0036], [v(0, -0.066, 0.041), 0.0145, 0.003]], v(1, 0, 0), 3, 14, 0.3);
      loft(g, M(part.accent), [[v(0, 0, 0.033), 0.01, 0.0044], [v(0, -0.02, 0.0345), 0.0136, 0.0032], [v(0, -0.036, 0.0335), 0.0104, 0.0028]], v(1, 0, 0), 3, 12, 0.3);
    },
  },
};
