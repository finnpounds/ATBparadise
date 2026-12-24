// The plants under and between the trees, drawn (Finn, 2026-12-24: "lots of different types of kind of like low poly trees and bushes
// and things like that. Just like an awesome variety of them"). Looks only. flora.js says what grows where and gives each kind a builder
// from here with its numbers: some two dozen builders (a fern, a mat, a shrub, a cane, a rosette, a barrel ...) make all the kinds there are.
//
// Each near (1 m) ground tile gets one mesh of its plants, every plant baked in with its own colours, so a tile of two thousand plants
// of forty kinds is one draw call, as it was with nine kinds. It hangs off the tile and goes when the tile goes. The tall ones are first
// in it and the shrubs of world.BUSHES last, so that a tile farther off draws only the first part of it (`thin`).
//
// Through the year a kind has its leaves as they come, turn and drop, its flowers and its fruit in their months, and in winter bare twigs,
// or straw, or nothing above ground.
import * as THREE from 'three';
import * as world from './world.js';
import { LOW, BUSH, plantOf } from './flora.js';

const TAU = Math.PI * 2, hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const inMonths = (t, m) => !!m && [t - 12, t, t + 12].some(v => v >= m[0] && v < m[1]);

// ---- Building a kind ----
// What a triangle is: leaf, wood, flower, fruit, twig (seen once the leaves are off), stem (green), the pale spot of a toadstool, or a bare
// flower stalk, which is there only while there is something on it.
const [LEAF, WOOD, FLOWER, FRUIT, TWIG, STEM, SPOT, SCAPE] = [0, 1, 2, 3, 4, 5, 6, 7], PARTS = 8;
function maker(seed) {
  const rnd = dice(seed), out = Array.from({ length: PARTS }, () => ({ pos: [], lit: [], dot: [] }));
  const balls = [];                                        // the lumps of leaves there are, for flowers and fruit to sit on
  let dots = 0;
  const m = {
    rnd, out, balls,
    tri(part, a, b, c, lit = 1, dot = -1) { const o = out[part]; o.pos.push(...a, ...b, ...c); lit.length ? o.lit.push(...lit) : o.lit.push(lit, lit, lit); o.dot.push(dot); },
    // A strip from a foot along points [x, y, z] with a width at each, flat to the ground's side of `a` (the way it leans).
    strip(part, pts, wide, a, lit = [0.7, 1.15]) {
      const sx = Math.cos(a), sz = -Math.sin(a), n = pts.length - 1, L = (i, s) => [pts[i][0] + sx * wide[i] * s, pts[i][1], pts[i][2] + sz * wide[i] * s], v = i => lit[0] + (lit[1] - lit[0]) * i / n;
      for (let i = 0; i < n; i++) {
        if (wide[i + 1] < 0.002) { m.tri(part, L(i, -1), pts[i + 1], L(i, 1), [v(i), v(i + 1), v(i)]); continue; }
        if (wide[i] > 0.002) m.tri(part, L(i, -1), L(i + 1, -1), L(i, 1), [v(i), v(i + 1), v(i)]);
        m.tri(part, L(i, 1), L(i + 1, -1), L(i + 1, 1), [v(i), v(i + 1), v(i + 1)]);
      }
    },
    // A blade: out `lean`, up `tall`, arching over by `bend`; thick in the middle if `belly`.
    blade(part, [x, y, z], a, lean, tall, wide, { bend = 0.5, segs = 3, belly = 0, lit } = {}) {
      const pts = [], w = [];
      for (let i = 0; i <= segs; i++) { const t = i / segs, r = lean * t; pts.push([x + Math.sin(a) * r, y + tall * (t + 2 * bend * t * (1 - t)) - bend * tall * t * t * 0.6, z + Math.cos(a) * r]); w.push(i === segs ? 0 : wide / 2 * (belly ? 0.16 + (belly + 0.12) * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.04)) : t ? 1 - 0.8 * t : 0.55)); }
      m.strip(part, pts, w, a, lit);
      return pts;
    },
    // A fern's frond: leaflets in pairs along the arch of a blade, each a triangle, longest a third of the way up.
    frond(part, foot, a, lean, tall, wide, pairs, bend = 0.62) {
      const at = t => [foot[0] + Math.sin(a) * lean * t, foot[1] + tall * (t + 2 * bend * t * (1 - t)) - bend * tall * t * t * 0.6, foot[2] + Math.cos(a) * lean * t], sx = Math.cos(a), sz = -Math.sin(a);
      for (let i = 0; i < pairs; i++) {
        const t = 0.14 + 0.82 * i / pairs, p = at(t), q = at(Math.min(1, t + 0.82 / pairs * 1.05)), w = wide * Math.sin(Math.PI * Math.min(1, 0.22 + 0.74 * t)) * (0.95 + 0.1 * rnd()), o = at(Math.min(1.02, t + 0.13)), v = 0.62 + 0.55 * t;
        for (const s of [-1, 1]) m.tri(part, p, q, [o[0] + sx * w * s, o[1] - w * 0.28, o[2] + sz * w * s], [v, v, v * (s > 0 ? 1.3 : 1.12)]);
      }
      const p = at(0.94), q = at(1.08); m.tri(part, [p[0] - sx * 0.02, p[1], p[2] - sz * 0.02], [p[0] + sx * 0.02, p[1], p[2] + sz * 0.02], q, 1.25);
      m.strip(STEM, [foot, at(0.16), at(0.3)], [0.008, 0.007, 0], a, [0.7, 0.9]);
    },
    // A stick from a to b, three sides or a flat ribbon.
    stick(part, a, b, r, r2 = r * 0.5, sides = 3, lit = 0.95) {
      const dx = b[0] - a[0], dz = b[2] - a[2], up = Math.abs(b[1] - a[1]) > Math.hypot(dx, dz), ax = up ? [1, 0, 0] : [0, 1, 0], l = Math.hypot(dx, dz) || 1, bx = up ? [0, 0, 1] : [-dz / l, 0, dx / l];
      const at = (p, q, s) => { const t = s / sides * TAU, c = Math.cos(t) * q, d = Math.sin(t) * q; return [p[0] + ax[0] * c + bx[0] * d, p[1] + ax[1] * c + bx[1] * d, p[2] + ax[2] * c + bx[2] * d]; };
      for (let s = 0; s < sides; s++) { const v = lit * (s % 2 ? 1.1 : 0.88), p = at(a, r, s), q = at(a, r, s + 1), t = at(b, r2, s), u = at(b, r2, s + 1); m.tri(part, p, q, u, v); if (r2 > 0.002) m.tri(part, p, u, t, v); }
    },
    // A lump of leaves: a rough ball of `n` sides, two rings and a cap each end. Lighter on top.
    lump(part, [x, y, z], rx, ry, n = 5, rough = 0.3) {
      if (part === LEAF) balls.push([x, y, z, rx, ry]);
      const turn = rnd() * TAU, ring = (h, k) => Array.from({ length: n }, (_, i) => { const a = turn + (i + (k ? 0.5 : 0)) / n * TAU, q = rx * Math.sqrt(1 - h * h) * (1 - rough / 2 + rough * rnd()); return [x + Math.sin(a) * q, y + h * ry, z + Math.cos(a) * q]; });
      const A = ring(-0.42, 0), B = ring(0.4, 1), top = [x, y + ry * (0.92 + 0.16 * rnd()), z], low = [x, y - ry * 0.8, z];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, v = 0.93 + 0.14 * rnd(); m.tri(part, A[i], A[j], B[i], [0.68 * v, 0.68 * v, v]); m.tri(part, B[i], A[j], B[j], [v, 0.68 * v, v]); m.tri(part, B[i], B[j], top, [v, v, 1.22 * v]); m.tri(part, A[j], A[i], low, [0.68, 0.68, 0.5]); }
    },
    // A flat leaf or pad with n corners lying at p, tilted out along a.
    disc(part, [x, y, z], r, a, tilt, n = 5, lit = 1, cup = 0) {
      const mid = [x, y - cup * r, z], rim = Array.from({ length: n }, (_, i) => { const t = a + i / n * TAU, q = r * (0.9 + 0.2 * rnd()); return [x + Math.sin(t) * q, y - Math.cos(t - a) * q * tilt, z + Math.cos(t) * q]; });
      rim.forEach((p, i) => m.tri(part, p, rim[(i + 1) % n], mid, [1.08 * lit, 1.08 * lit, 0.8 * lit]));
    },
    // A blossom, facing out: a few petals round a point; and a berry.
    flower([x, y, z], r, n = 4, part = FLOWER) { const t = rnd() * TAU, id = dots++; for (let i = 0; i < n; i++) { const a = t + i / n * TAU, b = a + TAU / n * 0.9; m.tri(part, [x, y + r * 0.1, z], [x + Math.sin(a) * r, y + r * 0.5, z + Math.cos(a) * r], [x + Math.sin(b) * r, y + r * 0.3, z + Math.cos(b) * r], [0.8, 1.1, 1.1], id); } },
    berry([x, y, z], r, id = dots++) {
      const t = rnd() * TAU, round = r >= 0.04, n = round ? 4 : 3, c = Array.from({ length: n }, (_, i) => [x + Math.sin(t + i * TAU / n) * r, y - r * (round ? 0 : 0.4), z + Math.cos(t + i * TAU / n) * r]);
      for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n]; m.tri(FRUIT, a, b, [x, y + r, z], [0.8, 0.8, 1.2], id); if (round) m.tri(FRUIT, b, a, [x, y - r, z], [0.8, 0.8, 0.6], id); }   // an apple is round, a blueberry only has to be there
      if (!round) m.tri(FRUIT, c[2], c[1], c[0], 0.6, id);
    },
  };
  return m;
}
const polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
// Flowers and fruit scattered over the outside of a rough half ball w wide between two heights.
function dress(m, kind, n, big = 1, over = 0) {
  const total = m.balls.reduce((t, b) => t + b[3], 0);
  for (let i = 0; i < n; i++) {
    let k = (i * 0.618 + 0.13) % 1 * total, ball = m.balls[0];                 // the bigger the lump, the more of them on it
    for (const b of m.balls) if ((k -= b[3]) <= 0) { ball = b; break; }
    const [x, y, z, rx, ry] = ball, out = Math.atan2(x, z), a = Math.hypot(x, z) > 0.05 ? out + (m.rnd() - 0.5) * 2.6 : m.rnd() * TAU, up = 0.05 + 0.85 * m.rnd(), f = Math.sqrt(1 - up * up) * 0.96;
    const at = (a, o) => [x + Math.sin(a) * f * rx * o, y + up * ry * o + over, z + Math.cos(a) * f * rx * o];
    if (over) m.stick(SCAPE, [x + Math.sin(a) * f * rx, y + up * ry * 0.8, z + Math.cos(a) * f * rx], at(a, 1), 0.006, 0.005, 2);
    if (kind.fl) m.flower(at(a, 1), 0.036 * big, big >= 2 ? 5 : 4);
    if (kind.fr) m.berry(at(a + 0.25, 1.0), 0.028 * Math.min(1.7, big), i);
  }
}
const twigs = (m, n, w, h0, h1) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3 * m.rnd(), b = a + 0.7 * (m.rnd() - 0.5), foot = polar(a, w * 0.35, h0 + (h1 - h0) * 0.3 * m.rnd()); m.stick(TWIG, foot, polar(b, w * (0.75 + 0.3 * m.rnd()), h1 * (0.75 + 0.3 * m.rnd())), 0.011, 0.004, 2); } };

export const BUILDERS = {
  // n fronds in a ring, each a long leaf that is widest a third of the way up and arches over; mid: spears standing in the middle.
  fern(m, k, { n, len, tall, wid, mid = 0 }) {
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.35 * m.rnd(), v = 0.82 + 0.34 * m.rnd(); m.frond(LEAF, [0, 0, 0], a, len * v, tall * v, wid * 0.85, wid > 0.3 ? 6 : 5); }
    for (let i = 0; i < mid; i++) m.stick(WOOD, polar(i * 2, 0.02, 0), polar(i * 2, 0.07, tall * 1.1), 0.02, 0.012);
  },
  grass(m, k, { n, h, lean, wid, dots = 0, big = 1, top = false, plumes = 0 }) {
    const tips = [];
    for (let i = 0; i < n; i++) { const a = i * 2.4, v = 0.65 + 0.5 * m.rnd(); tips.push(m.blade(LEAF, polar(a, 0.05, 0), a, h * lean * v, h * v, wid, { bend: 0.3 + lean * 0.5, segs: h > 0.6 ? 3 : 2, lit: [0.72, 1.2] }).at(-1)); }
    for (let i = 0; i < plumes; i++) { const a = i * 1.9, foot = polar(a, 0.12, h * 0.95), tip = polar(a, 0.34, h * 1.3); m.stick(WOOD, polar(a, 0.03, 0), foot, 0.014, 0.01, 2); m.lump(WOOD, foot.map((v, j) => (v + tip[j]) / 2), 0.06, h * 0.2, 3); }
    for (let i = 0; i < dots; i++) { const p = tips[i % tips.length], u = top ? 1 : 0.6 + 0.4 * m.rnd(); big > 2 ? m.lump(FLOWER, [p[0], p[1] + 0.02, p[2]], 0.03, 0.035, 4) : m.flower([p[0] * u, p[1] * (top ? 1 : u) + 0.02, p[2] * u], 0.034 * big, 3); }
  },
  // Broad leaves from the ground, some on stalks; hood, puffs, spikes, suns, claws: what flowers in the middle.
  leaves(m, k, { n, len, wid, lift, stalk = 0, hood = 0, puffs = 0, spikes = 0, suns = 0, claws = 0 }) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, v = 0.75 + 0.4 * m.rnd(), foot = stalk ? polar(a, 0.1 + 0.12 * v, stalk * v) : polar(a, 0.03, 0);
      if (stalk) m.stick(k.w ? WOOD : STEM, polar(a, 0.03, 0), foot, 0.014, 0.01, 2);
      m.blade(LEAF, foot, a, len * v * (1 - 0.5 * Math.min(1, lift)), len * v * lift * 0.8, wid * v, { bend: 0.5, segs: 4, belly: 0.75, lit: [0.7, 1.15] });
    }
    for (let i = 0; i < hood; i++) { const p = polar(i * 3, 0.12, 0); m.blade(FLOWER, p, i * 3 + 1.6, 0.1, 0.42, 0.2, { bend: 0.4, belly: 0.75 }); }
    for (let i = 0; i < puffs; i++) { const p = polar(i * 2.1, 0.08, 0.3 + 0.05 * i); m.stick(SCAPE, polar(i * 2.1, 0.02, 0), p, 0.008, 0.006, 2); for (let j = 0; j < 3; j++) m.flower([p[0] + 0.03 * Math.sin(j * 2.1), p[1] + 0.02, p[2] + 0.03 * Math.cos(j * 2.1)], 0.035, 3); }
    for (let i = 0; i < spikes; i++) { const p = polar(i * 2.1, 0.12, stalk + 0.35); m.stick(SCAPE, polar(i * 2.1, 0.03, 0), p, 0.012, 0.009, 2); m.lump(FLOWER, [p[0], p[1] + 0.07, p[2]], 0.035, 0.11, 4); }
    for (let i = 0; i < suns; i++) { const p = polar(i * 2.1, 0.13, len * 1.15); m.stick(SCAPE, polar(i * 2.1, 0.03, 0), p, 0.012, 0.009, 2); m.flower(p, 0.09, 6); }
    for (let i = 0; i < claws; i++) { const a = i * 2.2 + 0.4; for (let j = 0; j < 5; j++) { const y = stalk + len * 0.9 - j * 0.12, x = Math.sin(a) * (0.26 + 0.01 * j), z = Math.cos(a) * (0.26 + 0.01 * j), s = j % 2 ? 1 : -1; m.tri(FLOWER, [x, y, z], [x + Math.cos(a) * 0.17 * s, y + 0.05, z - Math.sin(a) * 0.17 * s], [x, y - 0.11, z], j % 2 ? 1 : 0.85, m.out[FLOWER].dot.length); } }
  },
  treefern(m, k, { h, n, len }) {
    m.stick(WOOD, [0, 0, 0], [0.06, h, 0], 0.13, 0.09, 6);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2 * m.rnd(), v = 0.85 + 0.3 * m.rnd(); m.frond(LEAF, [0.06, h, 0], a, len * v, 0.42 * v, 0.4, 8, 1.4); }
    for (let i = 0; i < 3; i++) m.stick(WOOD, [0.06, h, 0], polar(i * 2.1, 0.16, h + 0.42), 0.025, 0.02);
  },
  // Round leaves or plates of flower on stalks; base: leaves round the foot.
  umbrellas(m, k, { n, h, r, sides, tilt, bloom = false, base = 0, feather = false }) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, v = 0.75 + 0.4 * m.rnd(), top = polar(a, h * 0.34 * v * (0.4 + m.rnd()), h * v);
      m.stick(k.w ? WOOD : STEM, polar(a, 0.03, 0), top, 0.009, 0.007, 2);
      if (!bloom) m.disc(LEAF, top, r * v, a, tilt, sides, 0.95 + 0.15 * m.rnd());
      else { m.disc(FLOWER, [top[0], top[1] + 0.02, top[2]], r * v, a, tilt, sides, 1, -0.15); for (let j = 0; j < 3; j++) m.stick(STEM, [top[0] * 0.95, top[1] - 0.09, top[2] * 0.95], [top[0] + Math.sin(j * 2.1) * r * 0.7, top[1], top[2] + Math.cos(j * 2.1) * r * 0.7], 0.004, 0.003, 2); }
      if (k.fr) for (let j = 0; j < 3; j++) m.berry([top[0] * 0.5 + 0.02 * j, h * v * 0.7 + 0.03 * j, top[2] * 0.5], 0.022);
    }
    const low = base || (bloom ? 4 : 0);
    for (let i = 0; i < low; i++) { const a = i * 2.4 + 1; m.blade(LEAF, [0, 0, 0], a, h * 0.3, h * (feather ? 0.6 : 0.35), feather ? 0.05 : 0.17, { bend: 0.5, segs: 3, belly: feather ? 0 : 0.7 }); }
  },
  mat(m, k, { r, h, n, dots = 0 }) {
    m.lump(LEAF, [0, h * 0.42, 0], r * 0.62, h * 0.62, 6);
    for (let i = 1; i < n; i++) { const a = i / (n - 1) * TAU + 0.4 * m.rnd(), q = r * (0.36 + 0.12 * m.rnd()); m.lump(LEAF, polar(a, r * 0.6, h * 0.32), q, h * (0.4 + 0.2 * m.rnd()), 5); }
    if (dots) dress(m, k, dots, 1 + h);
    if (!k.ever) twigs(m, 7, r * 0.9, 0, h);
  },
  // A bush: lumps of leaf on a few stems. above: its flowers are held over it.
  shrub(m, k, { w, h, n, stems = 0, dots = 0, big = 1, above = false }) {
    const low = stems ? h * 0.42 : h * 0.34;
    for (let i = 0; i < stems; i++) { const a = i / stems * TAU + 0.5; m.stick(WOOD, polar(a, 0.06, 0), polar(a, w * 0.45, h * 0.62), 0.03, 0.016); }
    m.lump(LEAF, [0, h * 0.68, 0], w * 0.6, h * 0.36, 6);
    for (let i = 1; i < n; i++) { const a = i / (n - 1) * TAU + 0.4 * m.rnd(), q = w * (0.42 + 0.12 * m.rnd()); m.lump(LEAF, polar(a, w * 0.52, low + h * 0.16 * m.rnd()), q, h * (stems ? 0.26 : 0.32), 5); }
    if (dots) dress(m, k, dots, big, above ? h * 0.35 : 0);
    if (!k.ever) twigs(m, 9, w, 0.05, h);
  },
  // An airy one: bare arms out from the foot, a small tuft at the end of each and leaves along it.
  open(m, k, { w, h, stems, n, dots = 0, big = 1 }) {
    for (let i = 0; i < stems; i++) {
      const a = i * 2.4, v = 0.7 + 0.35 * m.rnd(), tip = polar(a, w * 0.72 * v, h * v), mid = polar(a + 0.25, w * 0.36 * v, h * 0.45 * v);
      m.stick(WOOD, polar(a, 0.04, 0), mid, 0.024, 0.018); m.stick(WOOD, mid, tip, 0.018, 0.007, 2);
      m.lump(LEAF, [tip[0], tip[1] - 0.05, tip[2]], w * 0.34, h * 0.17, 5);
      if (i < n - 2) m.lump(LEAF, mid.map((q, j) => q * (j === 1 ? 1.25 : 1.4)), w * 0.24, h * 0.11, 4);
    }
    if (dots) dress(m, k, dots, big);
    if (!k.ever) twigs(m, 6, w, 0.2, h);
  },
  // A small tree or a tall many-stemmed bush, its crown held up; flat: how thick its layers are.
  small(m, k, { h, r, n, stems, flat = 0.62, dots = 0, big = 1 }) {
    const foot = h * 0.52;
    for (let i = 0; i < stems; i++) { const a = i / stems * TAU + 0.4, out = stems > 1 ? r * 0.5 : 0.08; m.stick(WOOD, polar(a, stems > 1 ? 0.07 : 0, 0), polar(a, out, h * 0.8), stems > 1 ? 0.034 : 0.055, 0.018, 4); }
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, q = r * (0.5 + 0.12 * m.rnd()), at = polar(a, r * 0.55, foot + h * (0.12 + 0.12 * (i % 2)) ); m.lump(LEAF, at, q, q * flat, 5); if (stems < 3) m.stick(WOOD, [0, foot * 0.85, 0], at, 0.022, 0.008, 2); }
    m.lump(LEAF, [0, h * 0.86, 0], r * 0.62, r * 0.6 * flat, 6);
    if (dots) dress(m, k, dots, big);
    if (!k.ever) twigs(m, 9, r * 1.05, foot * 0.8, h);
  },
  // Arching canes with leaves in threes; leafy: the leaves' size.
  canes(m, k, { n, h, reach, dots = 0, big = 1, leafy = 1 }) {
    const along = [];
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, v = 0.75 + 0.35 * m.rnd(), P = [0, 0.35, 0.7, 1].map(t => polar(a + 0.2 * t, reach * v * t ** 1.4, h * v * (1.75 * t - 0.85 * t * t)));
      for (let j = 0; j < 3; j++) m.stick(WOOD, P[j], P[j + 1], 0.013 - 0.003 * j, 0.01 - 0.003 * j, 2);
      for (let j = 1; j < 4; j++) for (const s of [-1, 1]) { const b = a + s * 1.2, r = 0.19 * leafy; m.blade(LEAF, P[j], b, r, r * 0.35, r * 1.05, { segs: 2, belly: 0.75, lit: [0.75, 1.15] }); }
      along.push(P[2], P[3], P[1].map((q, j) => (q + P[2][j]) / 2));
    }
    for (let i = 0; i < dots; i++) { const p = along[(i * 4) % along.length], a = i * 2.4, q = [p[0] + 0.07 * Math.sin(a), p[1] - 0.03, p[2] + 0.07 * Math.cos(a)]; if (k.fl) m.flower([q[0], q[1] + 0.08, q[2]], 0.034 * big, big >= 2 ? 5 : 4); if (k.fr) m.berry(q, 0.03 * Math.min(1.7, big), i); }
  },
  // Little round leaves (in threes where `three`) close to the ground.
  clover(m, k, { n, r, h, dots = 0, big = 1, three = false }) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = r * Math.sqrt((i + 0.5) / n), p = polar(a, q, h * (0.75 + 0.4 * m.rnd())), s = r * (three ? 0.2 : 0.27) * (h > 0.2 ? 1.5 : 1);
      if (three) for (let j = 0; j < 3; j++) m.blade(LEAF, p, a + j * 2.094, s, s * 0.15, s * 1.1, { segs: 2, belly: 0.75, lit: [0.75, 1.12] }); else m.disc(LEAF, p, s, a, 0.2, 5, 0.9 + 0.25 * m.rnd());
      if (h > 0.12) m.stick(STEM, [p[0], 0, p[2]], p, 0.006, 0.005, 2);
    }
    for (let i = 0; i < dots; i++) { const p = polar(i * 2.4 + 1, r * 0.75 * Math.sqrt((i + 0.5) / dots), h * 1.25); if (k.fl) m.flower(p, 0.034 * big, three && h > 0.2 ? 3 : 5); if (k.fr) m.berry([p[0], h * 0.9, p[2]], 0.026, i); }
  },
  // Little pointed trees or upright sprays in a clump: juniper, mountain pine, clubmoss.
  cones(m, k, { n, h, r, spread, dots = 0 }) {
    for (let i = 0; i < n; i++) {
      const q = i ? spread * (0.45 + 0.35 * m.rnd()) : 0, a = i * 2.4, v = 0.7 + 0.45 * m.rnd(), at = polar(a, q, 0), tip = [at[0] * 1.3, h * v, at[2] * 1.3];
      for (const [y0, y1, s] of [[0.08, 0.7, 1], [0.42, 1, 0.68]]) for (let j = 0; j < 5; j++) { const p = t => [at[0] + tip[0] * 0.25 * y0 + Math.sin(t) * r * s, h * v * y0, at[2] + tip[2] * 0.25 * y0 + Math.cos(t) * r * s], t = a + j / 5 * TAU; m.tri(LEAF, p(t), p(t + TAU / 5), [tip[0], tip[1] * y1, tip[2]], [0.68, 0.72, 1.25]); }
    }
    if (dots) for (let i = 0; i < dots; i++) m.berry(polar(i * 2.4, spread * (0.4 + 0.5 * m.rnd()), h * (0.25 + 0.4 * m.rnd())), 0.03, i);
  },
  // Heather and rosemary: a dome of short upright sprays, the flower on the tip of each.
  tufts(m, k, { n, h, r }) {
    m.lump(LEAF, [0, h * 0.28, 0], r * 0.8, h * 0.42, 6);
    for (let i = 0; i < n * 2; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.4) / n / 2), foot = polar(a, q * 0.85, h * 0.3), tip = polar(a, q * 1.12, h * (1.1 - 0.4 * (q / r) ** 2) * (0.88 + 0.24 * m.rnd())), on = t => foot.map((v, j) => v + (tip[j] - v) * t); m.stick(LEAF, foot, tip, 0.045, 0, 3, 1.05); m.stick(FLOWER, on(0.35), [tip[0], tip[1] + 0.03, tip[2]], 0.042, 0, 3, 1.05); }
  },
  reeds(m, k, { n, h, wid, heads, head }) {
    for (let i = 0; i < n; i++) { const a = i * 2.4, v = 0.75 + 0.35 * m.rnd(); m.blade(LEAF, polar(a, 0.09, 0), a, h * 0.2 * v, h * v, wid, { bend: 0.15, segs: 3, lit: [0.72, 1.15] }); }
    for (let i = 0; i < heads; i++) {
      const a = i * 2.2 + 0.5, y = h * (0.98 - 0.09 * i), top = polar(a, 0.07 + 0.02 * i, y);
      m.stick(head === 'iris' ? SCAPE : LEAF, polar(a, 0.03, 0), top, 0.01, 0.008, 2);
      if (head === 'sausage') m.stick(WOOD, [top[0], y - 0.24, top[2]], [top[0], y - 0.02, top[2]], 0.045, 0.042, 5);
      else if (head === 'plume') m.lump(WOOD, [top[0] + 0.05, y + 0.08, top[2]], 0.07, 0.2, 4);
      else for (let j = 0; j < 3; j++) { m.blade(FLOWER, top, a + j * 2.094, 0.09, -0.03, 0.08, { segs: 2, belly: 0.75 }); m.blade(FLOWER, top, a + 1 + j * 2.094, 0.03, 0.09, 0.045, { segs: 2, belly: 0.7 }); }
    }
  },
  bottlebrush(m, k, { n, h }) {
    for (let i = 0; i < n; i++) { const p = polar(i * 2.4, 0.09 * Math.sqrt(i), 0), v = 0.65 + 0.45 * m.rnd(); m.stick(LEAF, p, [p[0], h * v, p[2]], 0.014, 0.008, 2); for (const y of [0.25, 0.48, 0.7]) for (let j = 0; j < 4; j++) { const a = j * 1.571 + y * 4, r = 0.15 * (1.15 - y); m.tri(LEAF, [p[0], h * v * y, p[2]], [p[0] + Math.sin(a) * r, h * v * y + 0.1, p[2] + Math.cos(a) * r], [p[0] + Math.sin(a + 0.5) * r * 0.5, h * v * y + 0.03, p[2] + Math.cos(a + 0.5) * r * 0.5], 1.1); } }
  },
  // Flowers on stalks. head: what is at the top; hs: its size; per: heads a stalk; wide: broader leaves; base: leaves round the foot.
  stalks(m, k, { n, h, leaf, head, hs, per = 1, wide = 1, base = 0, thin = false }) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, v = 0.75 + 0.35 * m.rnd(), q = 0.045 * Math.sqrt(i) * (1 + h * 0.8), foot = polar(a, q, 0), top = polar(a, q + h * 0.16 * v, h * v), on = t => foot.map((p, j) => p + (top[j] - p) * t);
      m.stick(leaf ? k.w ? WOOD : STEM : SCAPE, foot, top, 0.008 + 0.005 * h, 0.007, 2);
      for (let j = 0; j < leaf; j++) { const b = a + j * 2.4, l = (0.1 + 0.09 * h) * (1.15 - 0.5 * j / leaf); m.blade(LEAF, on(0.12 + 0.62 * j / leaf), b, l, l * 0.4, 0.045 * wide * (0.7 + 0.5 * h), { segs: 2, belly: 0.7, lit: [0.75, 1.15] }); }
      for (let u = 0; u < per; u++) {
        const p = per > 1 ? on(1 - 0.13 * u).map((c, j) => c + (j === 1 ? 0 : 0.09 * Math.sin(u * 2.4 + (j ? 1.57 : 0)) * Math.min(1, u))) : top, [x, y, z] = p, id = m.out[FLOWER].dot.length;
        const spray = (N, y0, y1, r0, r1, s) => { for (let j = 0; j < N; j++) { const t = j / N, b = j * 2.4, r = r0 + (r1 - r0) * t, c = [x + Math.sin(b) * r, y + y0 + (y1 - y0) * t, z + Math.cos(b) * r]; m.tri(FLOWER, [x, c[1] + 0.02, z], [c[0] + Math.cos(b) * s, c[1], c[2] - Math.sin(b) * s], [c[0] - Math.cos(b) * s, c[1] - s * 0.4, c[2] + Math.sin(b) * s], 0.9 + 0.25 * t, id); } };
        if (head === 'daisy') { m.flower(p, hs, 6); }
        else if (head === 'spire' || head === 'whorls') spray(Math.round(8 + 14 * hs), -hs, hs * 0.1, 0.05 + 0.05 * hs, 0.012, 0.028 + 0.025 * hs);
        else if (head === 'brush') spray(12, -hs * 0.6, hs * 0.4, hs * 0.5, 0.02, 0.03 + hs * 0.08);
        else if (head === 'ball') { m.lump(FLOWER, p, hs * 0.62, hs * 0.6, 4); }
        else if (head === 'flat') { m.disc(FLOWER, [x, y + 0.04, z], hs * 0.7, a, 0.15, 6, 1, -0.3); if (k.fr) m.disc(FRUIT, [x, y + 0.03, z], hs * 0.55, a, 0.15, 5, 0.9, -0.25); }
        else if (head === 'plume') { for (const part of k.fr ? [FLOWER, FRUIT] : [FLOWER]) for (let j = 0; j < 4; j++) { const b = a + j * 1.7; m.blade(part, [x, y - hs * (0.1 + 0.22 * j), z], b, hs * 0.62, hs * 0.32, 0.075, { segs: 2, belly: 0.7, bend: 0.5 }); } }
        else if (head === 'thistle') { m.lump(LEAF, [x, y - 0.03, z], hs * 0.4, hs * 0.45, 4); for (let j = 0; j < 5; j++) m.tri(FLOWER, [x, y, z], [x + Math.sin(j * 1.26) * hs * 0.45, y + hs * 0.75, z + Math.cos(j * 1.26) * hs * 0.45], [x + Math.sin(j * 1.26 + 1) * hs * 0.45, y + hs * 0.75, z + Math.cos(j * 1.26 + 1) * hs * 0.45], 1.1, id); }
        else if (head === 'droop') { for (let j = 0; j < 7; j++) m.blade(FLOWER, p, j * 0.9, hs * 0.55, -hs * 0.7, hs * 0.3, { segs: 1, bend: 0 }); m.lump(leaf ? WOOD : FLOWER, [x, y + 0.01, z], hs * 0.24, hs * 0.22, 4); }
        else if (head === 'spider') for (let j = 0; j < 9; j++) m.blade(FLOWER, p, j * 0.7, hs * (0.6 + 0.35 * (j % 2)), hs * 0.55, 0.022, { segs: 2, bend: 0.8 });
        else if (head === 'slipper') { m.lump(FLOWER, [x + 0.02, y - hs * 0.5, z], hs * 0.42, hs * 0.55, 5); for (let j = 0; j < 3; j++) m.blade(SCAPE, p, j * 2.1, hs * 0.7, hs * 0.2, 0.025, { segs: 1 }); }
        else if (head === 'bell') m.flower([x, y, z], hs * 0.8, 5);
      }
    }
    for (let i = 0; i < base; i++) { const a = i * 2.4 + 0.7, l = Math.min(0.5, 0.14 + 0.24 * h) * (0.8 + 0.4 * m.rnd()); m.blade(LEAF, polar(a, 0.02, 0), a, l * (thin ? 0.6 : 0.95), l * (thin ? 1 : 0.55), (thin ? 0.03 : 0.085) * wide * (0.7 + 0.4 * h), { segs: 3, belly: thin ? 0 : 0.75 }); }
  },
  // A star of stiff leaves; mast: a flower stalk that high; bells: a candle of bells.
  rosette(m, k, { n, len, wid, lift, mast = 0, bells = false }) {
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, up = 0.15 + lift * u, a = i * 2.4, l = len * (1 - 0.3 * u); m.blade(LEAF, [0, 0.03, 0], a, l * Math.cos(up * 1.3), l * Math.sin(up * 1.3), wid, { bend: -0.05, segs: 2, belly: 0.55, lit: [0.62, 1.2] }); }
    if (mast) { m.stick(SCAPE, [0, 0, 0], [0.05, mast, 0], 0.045, 0.025, 4); for (let j = 0; j < 9; j++) { const a = j * 2.4, y = mast * (0.62 + 0.042 * j), r = 0.34 - 0.025 * j; m.stick(SCAPE, [0.03, y - 0.06, 0], polar(a, r, y), 0.013, 0.01, 2); m.lump(FLOWER, polar(a, r, y + 0.04), 0.09, 0.05, 4); } }
    if (bells) { m.stick(SCAPE, [0, 0, 0], [0, len * 1.5, 0], 0.02, 0.012, 3); for (let j = 0; j < 14; j++) { const a = j * 2.4, y = len * (0.8 + 0.05 * j), r = 0.11 - 0.005 * j; m.tri(FLOWER, [0, y + 0.05, 0], [Math.sin(a) * r, y - 0.04, Math.cos(a) * r], [Math.sin(a + 0.8) * r, y - 0.04, Math.cos(a + 0.8) * r], 1, j); } }
  },
  // A short trunk with long leaves from its top. stilts: prop roots; bunch: fruit under the leaves.
  palmlet(m, k, { n, h, len, wid, stilts = 0, bunch = false }) {
    const y0 = stilts ? 0.5 : 0;
    m.stick(WOOD, [0, y0, 0], [0.05, h, 0], 0.07 + 0.03 * h, 0.06 + 0.02 * h, 5);
    for (let i = 0; i < stilts; i++) m.stick(WOOD, polar(i * TAU / stilts, 0.34, 0), [0, y0 + 0.3, 0], 0.03, 0.035);
    for (let i = 0; i < n; i++) { const u = i / n, a = i * 2.4, v = 0.8 + 0.3 * m.rnd(); m.blade(LEAF, [0.05, h - 0.05 + 0.1 * u, 0], a, len * v * (0.95 - 0.5 * u), len * v * (0.12 + 0.75 * u), wid, { bend: 0.75 - 0.3 * u, segs: 4, belly: 0.72, lit: [0.68, 1.16] }); }
    if (bunch) for (let j = 0; j < 6; j++) m.berry([0.18 + 0.05 * Math.sin(j * 2.4), h - 0.18 - 0.06 * j, 0.05 * Math.cos(j * 2.4)], 0.07);
  },
  pads(m, k, { n, r, dots, big }) {
    const at = [], pad = ([x, y, z], a, q) => { const cx = Math.cos(a), cz = Math.sin(a), rim = Array.from({ length: 7 }, (_, i) => { const t = i / 7 * TAU; return [x + cx * Math.sin(t) * q * 0.78, y + q * (1 - Math.cos(t)), z + cz * Math.sin(t) * q * 0.78]; }); for (const s of [1, -1]) rim.forEach((p, i) => { const o = rim[(i + 1) % 7], mid = [x - cz * 0.045 * s, y + q, z + cx * 0.045 * s]; m.tri(LEAF, ...(s > 0 ? [p, o, mid] : [o, p, mid]), [0.86, 0.86, s > 0 ? 1.12 : 0.98]); }); at.push([x + cx * q * 0.4, y + 2 * q, z + cz * q * 0.4], [x - cx * q * 0.5, y + 1.8 * q, z - cz * q * 0.5]); return [x, y + 1.85 * q, z]; };
    const tops = [];
    for (let i = 0; i < 4; i++) tops.push(pad(polar(i * 1.7, 0.2 * (i ? 1.1 : 0), 0), i * 1.1, r * (0.85 + 0.3 * m.rnd())));
    for (let i = 4; i < n; i++) pad(tops[i % 4], i * 1.4, r * (0.65 + 0.25 * m.rnd()));
    for (let i = 0; i < dots; i++) { const p = at[(at.length - 1 - i * 1) % at.length]; if (!p) break; m.flower(p, 0.034 * big, 5); m.berry([p[0], p[1] + 0.03, p[2]], 0.04, i); }
  },
  barrel(m, k, { h, r, dots, big }) {
    const N = 12, rings = [[0, 0.82], [0.3, 1], [0.7, 0.98], [0.93, 0.66]], at = ([y, q], i) => { const s = i % 2 ? 0.86 : 1.04; return polar(i / N * TAU, r * q * s, h * y); };
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const v = i % 2 ? 0.75 : 1.08, w = i % 2 ? 1.08 : 0.75, [a, b, c, d] = [at(rings[j], i), at(rings[j], i + 1), at(rings[j + 1], i), at(rings[j + 1], i + 1)]; m.tri(LEAF, a, b, d, [v, w, w]); m.tri(LEAF, a, d, c, [v, w, v]); }
    for (let i = 0; i < N; i++) m.tri(WOOD, at(rings[3], i), at(rings[3], i + 1), [0, h * 0.94, 0], 1.1);
    for (let i = 0; i < dots; i++) { const p = polar(i / dots * TAU, r * 0.42, h * 1.0); m.flower(p, 0.034 * big, 5); m.berry(p, 0.034, i); }
  },
  barrels(m, k, { n, h, r, dots, big }) {
    for (let i = 0; i < n; i++) { const p = polar(i * 2.4, r * 1.25 * Math.sqrt(i), h * 0.45); m.lump(LEAF, p, r, h * 0.62 * (0.8 + 0.4 * m.rnd()), 7, 0.24); }
    for (let i = 0; i < dots; i++) m.flower(polar(i * 2.4, r * 1.25 * Math.sqrt(i * 0.75), h * 1.02), 0.034 * big, 5);
  },
  cholla(m, k, { h, n }) {
    m.stick(WOOD, [0, 0, 0], [0, h * 0.62, 0], 0.06, 0.05, 5);
    for (let i = 0; i < n; i++) { const a = i * 2.4, y = h * (0.42 + 0.06 * i), p = polar(a, 0.05, y), q = polar(a, 0.27 - 0.02 * i, y + 0.24); m.stick(LEAF, p, q, 0.062, 0.055, 5, 1.05); m.lump(LEAF, q, 0.075, 0.09, 4); }
  },
  wands(m, k, { n, h, lean }) {
    for (let i = 0; i < n; i++) { const a = i * 2.4, v = 0.75 + 0.3 * m.rnd(), mid = polar(a, lean * 0.4 * v, h * 0.5 * v), tip = polar(a + 0.15, lean * v, h * v); m.stick(WOOD, polar(a, 0.06, 0), mid, 0.028, 0.022); m.stick(WOOD, mid, tip, 0.022, 0.01); for (let j = 0; j < 5; j++) { const t = 0.25 + 0.15 * j, p = mid.map((c, q) => t < 0.5 ? c * t * 2 : c + (tip[q] - c) * (t * 2 - 1)); m.blade(LEAF, p, a + j * 2.4, 0.07, 0.03, 0.05, { segs: 1 }); }
        m.lump(FLOWER, [tip[0], tip[1] + 0.07, tip[2]], 0.045, 0.12, 4); }
  },
  fans(m, k, { h, n, r }) {
    if (h > 0.6) { m.stick(WOOD, [0, 0, 0], [0, h, 0], 0.17, 0.14, 6); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = a + TAU / 7; m.tri(WOOD, polar(a, 0.16, h), polar(b, 0.16, h), polar(a + 0.45, 0.4, h * 0.62), [1.2, 1.2, 0.8]); } }
    for (let i = 0; i < n; i++) {
      const u = i / n, a = i * 2.4, el = h > 0.6 ? 1.1 - 1.3 * u : 1 - 0.75 * u, R = r * 1.1, foot = [0, h, 0], hub = [Math.sin(a) * Math.cos(el) * R, h + Math.sin(el) * R, Math.cos(a) * Math.cos(el) * R];
      m.stick(STEM, foot, hub, 0.014, 0.01, 2);
      for (let j = 0; j < 7; j++) { const t = (j - 3) * 0.36, f = r * (0.9 - 0.08 * Math.abs(j - 3)), side = Math.sin(t) * f, on = Math.cos(t) * f, x = Math.sin(a) * Math.cos(el - 0.35), y = Math.sin(el - 0.35), z = Math.cos(a) * Math.cos(el - 0.35), tip = [hub[0] + x * on + Math.cos(a) * side, hub[1] + y * on, hub[2] + z * on - Math.sin(a) * side], q = 0.075 * r / 0.42; m.tri(LEAF, hub, [(hub[0] + tip[0]) / 2 + Math.cos(a) * q, (hub[1] + tip[1]) / 2 + 0.03, (hub[2] + tip[2]) / 2 - Math.sin(a) * q], tip, [0.75, 1.05, 1.15]); m.tri(LEAF, hub, tip, [(hub[0] + tip[0]) / 2 - Math.cos(a) * q, (hub[1] + tip[1]) / 2, (hub[2] + tip[2]) / 2 + Math.sin(a) * q], [0.65, 1, 0.9]); }
    }
  },
  // Mushrooms. cap: dome, cone, funnel (a chanterelle's), flat, comb (a morel's), brain, veil, pipe.
  toadstools(m, k, { n, r, h, cap, spots = 0, spread = 1 }) {
    for (let i = 0; i < n; i++) {
      const v = 0.62 + 0.5 * m.rnd(), R = r * v, H = h * v, a = i * 2.4, q = i ? r * 1.7 * spread * Math.sqrt(i) : 0, x = Math.sin(a) * q, z = Math.cos(a) * q, lx = x + (m.rnd() - 0.5) * H * 0.3, S = 7, id = i;
      const ring = (y, w, t = 0) => Array.from({ length: S }, (_, j) => [lx + Math.sin((j + t) / S * TAU) * R * w, H * y, z + Math.cos((j + t) / S * TAU) * R * w]);
      const band = (part, A, B, l0, l1) => A.forEach((p, j) => { const o = (j + 1) % S; m.tri(part, p, A[o], B[o], [l0, l0, l1], id); m.tri(part, p, B[o], B[j], [l0, l1, l1], id); }), fan = (part, A, tip, l0, l1) => A.forEach((p, j) => m.tri(part, p, A[(j + 1) % S], tip, [l0, l0, l1], id));
      const stalk = (r0, r1, y) => { const A = [0, 1, 2, 3, 4].map(j => [x + Math.sin(j / 5 * TAU) * R * r0, 0, z + Math.cos(j / 5 * TAU) * R * r0]), B = [0, 1, 2, 3, 4].map(j => [lx + Math.sin(j / 5 * TAU) * R * r1, H * y, z + Math.cos(j / 5 * TAU) * R * r1]); A.forEach((p, j) => { const o = (j + 1) % 5; m.tri(STEM, p, A[o], B[o], 0.95, id); m.tri(STEM, p, B[o], B[j], 0.95, id); }); };
      if (cap === 'dome') { stalk(0.3, 0.22, 0.72); const A = ring(0.66, 1), B = ring(0.92, 0.7, 0.5); band(LEAF, A, B, 0.85, 1.05); fan(LEAF, B, [lx, H * 1.06, z], 1.05, 1.15); fan(STEM, [...A].reverse(), [lx, H * 0.74, z], 0.75, 0.6); for (let j = 0; j < spots; j++) { const t = j * 2.4, w = 0.28 + 0.5 * (j / spots); m.flower([lx + Math.sin(t) * R * w, H * (1.05 - 0.3 * w * w), z + Math.cos(t) * R * w], R * 0.14, 3, SPOT); } }
      else if (cap === 'bun') { stalk(0.62, 0.42, 0.7); const A = ring(0.6, 0.92), B = ring(0.78, 1, 0.5), C = ring(1, 0.62); band(LEAF, A, B, 0.75, 0.95); band(LEAF, B, C, 0.95, 1.08); fan(LEAF, C, [lx, H * 1.1, z], 1.08, 1.18); fan(SPOT, [...A].reverse(), [lx, H * 0.62, z], 0.95, 0.85); }
      else if (cap === 'cone') { stalk(0.24, 0.2, 0.6); const A = ring(0.52, 1), B = ring(0.85, 0.62, 0.5); band(LEAF, A, B, 0.8, 1.05); fan(LEAF, B, [lx, H * 1.05, z], 1.05, 1.2); }
      else if (cap === 'funnel') { const A = [0, 1, 2, 3, 4, 5, 6].map(j => [x + Math.sin(j / S * TAU) * R * 0.2, 0, z + Math.cos(j / S * TAU) * R * 0.2]), B = ring(0.6, 0.42), C = ring(1, 1.05).map((p, j) => [p[0], p[1] * (j % 2 ? 0.9 : 1.05), p[2]]); band(STEM, A, B, 0.8, 0.95); band(LEAF, B, C, 0.85, 1.12); fan(LEAF, C, [lx, H * 0.72, z], 1.12, 0.78); }
      else if (cap === 'comb') { stalk(0.5, 0.42, 0.42); const A = ring(0.38, 0.7), B = ring(0.6, 1), C = ring(0.84, 0.72); [A, B, C].forEach(c => c.forEach((p, j) => { const d = j % 2 ? 0.86 : 1.08; p[0] = lx + (p[0] - lx) * d; p[2] = z + (p[2] - z) * d; })); band(LEAF, A, B, 0.6, 1.1); band(LEAF, B, C, 1.1, 0.7); fan(LEAF, C, [lx, H * 1.05, z], 0.7, 1.2); }
      else if (cap === 'brain') m.lump(LEAF, [x, H * 0.5, z], R, H * 0.6, 7, 0.4);
      else if (cap === 'fan') { for (let j = 0; j < 5; j++) { const t = a + j * 1.26, y = H * (0.25 + 0.17 * j), p = polar(t, R * (1.05 - 0.12 * j), y); m.disc(LEAF, [x + p[0] * 0.6, y, z + p[2] * 0.6], R * 0.62, t, -0.25, 6, 0.85 + 0.09 * j, 0.15); }
        m.stick(STEM, [x, 0, z], [x, H * 0.8, z], R * 0.3, R * 0.2, 4); }
      else if (cap === 'veil') { stalk(0.4, 0.34, 0.9); fan(LEAF, ring(0.84, 0.55), [lx, H * 1.12, z], 0.8, 1.1); const A = ring(0.86, 0.4), B = ring(0.28, 1.25, 0.5); A.forEach((p, j) => { m.tri(SPOT, p, A[(j + 1) % S], B[j], 1, id); }); }
      else if (cap === 'pipe') { m.stick(STEM, [x, 0, z], [lx, H, z], R * 0.45, R * 0.35, 4); m.stick(LEAF, [lx, H, z], [lx + R * 1.8, H * 0.8, z], R * 0.5, R * 0.95, 5, 1.05); }
    }
  },
  // A fallen branch with shelves up it, banded (or little cups).
  fungalog(m, k, { r, long, n, bands, cups = false }) {
    m.stick(STEM, [-long / 2, r * 0.75, 0], [long / 2, r * 0.9, 0.05], r, r * 0.8, 6, 0.9);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = s < 0 ? r : r * 0.8, y = r * (s < 0 ? 0.75 : 0.9), z = s < 0 ? 0 : 0.05, p = t => [s * long / 2, y + Math.cos(t) * q, z + Math.sin(t) * q]; m.tri(SPOT, p(i * TAU / 6), p((i + 1) * TAU / 6), [s * long / 2, y, z], 0.9); }
    for (let i = 0; i < n; i++) {
      const x = -long * 0.42 + long * 0.84 * (i + 0.3 * m.rnd()) / n, s = i % 2 ? 1 : -1, y = r * (0.95 + 0.6 * m.rnd()), z = s * r * (cups ? 0.7 : 0.85), q = (cups ? 0.045 : 0.1) * (0.8 + 0.5 * m.rnd());
      if (cups) { m.disc(LEAF, [x, r * 1.55, z * 0.5], q, 0, 0, 6, 1.1, 0.4); continue; }
      bands.forEach((c, b) => { const f = 1 - 0.3 * b, N = 5; for (let j = 0; j < N; j++) { const t = (j / N - 0.5) * Math.PI, u = ((j + 1) / N - 0.5) * Math.PI; m.tri(LEAF + (b === 0 ? 0 : b === 1 ? SPOT : FRUIT), [x + Math.sin(t) * q * f, y + 0.004 * b, z + s * Math.cos(t) * q * f], [x + Math.sin(u) * q * f, y + 0.004 * b, z + s * Math.cos(u) * q * f], [x, y + 0.02 + 0.004 * b, z], [1, 1, 0.9]); } });
    }
  },
};

// A kind's triangles by part, made the first time it is wanted.
const made = new Map();
const rgb = h => new THREE.Color(h);
export function shapeOf(id, kind = LOW[id]) {
  if (made.has(kind)) return made.get(kind);
  const m = maker([...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 1e6, 7) + 1), [build, numbers] = kind.shape;
  BUILDERS[build](m, kind, numbers);
  const parts = m.out.map(o => o.pos.length ? { pos: new Float32Array(o.pos), lit: new Float32Array(o.lit), dot: o.dot } : null);
  let tall = 0.01, wide = 0.01;
  for (const p of parts) if (p) for (let i = 0; i < p.pos.length; i += 3) { tall = Math.max(tall, p.pos[i + 1]); wide = Math.max(wide, Math.hypot(p.pos[i], p.pos[i + 2])); }
  const list = (v, or) => (v === undefined ? or : [].concat(v)).map(rgb), c = list(kind.c);
  const s = { kind, parts, tall, wide, c, a: list(kind.a, kind.c), wood: list(kind.w, [0x6a5644]), flower: list(kind.fl, [0xffffff]), fruit: list(kind.fr, [0x5a6a78]), stem: kind.stem === undefined ? c : list(kind.stem), spot: list(kind.spot, [0xc8b090]) };
  made.set(kind, s);
  return s;
}

const BARE = rgb(0x9a8458), PALE = rgb(0xa2cc68), SNOWED = rgb(0xe6ebf1), one = new THREE.Color(), LEAVES = new THREE.Color();
// Which parts of a kind there are to see in this season: a share of the leaves (0 to 1), and whether it has its flowers, fruit and twigs.
export function showing(kind, now, h = 0.5) {
  const t = now.t ?? 7.5, leaves = kind.ever || kind.fixed ? 1 : now.leaves;
  if (kind.fixed && !inMonths(t, kind.seen)) return null;
  if (kind.die && leaves < 0.12 + 0.3 * h) return inMonths(t, kind.fr && kind.fm) ? { leaf: false, flower: false, fruit: true, twig: false, stem: true } : null;
  const woody = !kind.ever && !kind.die && !kind.keep && !kind.fixed && !['reeds', 'grass', 'clover', 'stalks'].includes(kind.shape[0]);
  const leaf = !woody || leaves > 0.1 + 0.4 * h || !!kind.hold;
  return { leaf, twig: woody && leaves < 0.75, flower: inMonths(t, kind.ft), fruit: kind.fr && (!kind.fm || inMonths(t, kind.fm)), stem: true };
}
export const shows = (part, s) => part === LEAF ? s.leaf : part === FLOWER ? s.flower : part === TWIG ? s.twig : part === FRUIT ? s.fruit : part === SCAPE ? s.flower || s.fruit : true;

// Bakes plants into arrays. things: [x, z, size, id, more]; more: { kind, y, dots (how many of its fruit are left), gone }.
const material = Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), { defines: { LEAFY: '', WL_SWAY: '' } });   // LEAFY: lit through from behind (sky.js)
const AUTUMN_NOW = { leaves: 1, turn: 0, fresh: 0, snow: 0, t: 4.5 };
export function* bake(things, season) {
  const plan = [], ends = [], fruit = new Map();
  let count = 0;
  for (const [x, z, size, id, more] of things) {
    if (more?.gone) { ends.push(count / 3); continue; }
    const s = shapeOf(id, more?.kind), h = hash(x, z), now = season?.at(x, z) ?? AUTUMN_NOW, see = showing(s.kind, now, hash(z, x * 1.7));
    if (see) { plan.push([x, z, size, s, h, now, see, more, ends.length]); for (let p = 0; p < PARTS; p++) if (s.parts[p] && shows(p, see)) count += s.parts[p].pos.length; }
    ends.push(count / 3);
  }
  const pos = new Float32Array(count), col = new Float32Array(count), up = new Float32Array(count / 3);
  let o = 0, done = 0;
  for (const [x, z, size, s, h, now, see, more, nth] of plan) {
    const k = s.kind, turn = h * TAU, cos = Math.cos(turn), sin = Math.sin(turn), sx = size * (0.88 + 0.24 * hash(z, x)), sy = size * (0.84 + 0.32 * hash(x + 1, z)), y = more?.y ?? world.height(x, z) - 0.04;
    const pick = (list, m) => list[Math.floor(h * m % 1 * list.length)], own = 0.9 + 0.2 * (h * 13.7 % 1), low = s.tall < 0.4, dust = 0.7 * now.snow * (k.shape[0] === 'grass' || k.shape[0] === 'reeds' ? 0.5 : 1);
    LEAVES.copy(pick(s.c, 7.3));
    if (!k.fixed) {
      const late = Math.max(0, Math.min(1, now.turn * 1.4 - 0.4 * (h * 5.1 % 1)));
      if (k.ever) { if (k.a) LEAVES.lerp(pick(s.a, 3.1), late); } else LEAVES.lerp(pick(s.a, 3.1), late).lerp(BARE, k.hold ? 0 : 0.8 * (1 - now.leaves));
      LEAVES.lerp(PALE, (k.ever ? 0.18 : 0.5) * now.fresh * (k.ever ? 1 : now.leaves));
      if (see.flower && k.shape[0] === 'small' && k.ft[0] < 3) LEAVES.lerp(pick(s.flower, 11.9), 0.6);     // a small tree in blossom is all blossom
      LEAVES.lerp(SNOWED, dust);
    }
    for (let p = 0; p < PARTS; p++) {
      const part = s.parts[p];
      if (!part || !shows(p, see)) continue;
      one.copy(p === LEAF ? LEAVES : p === WOOD || p === TWIG ? pick(s.wood, 2.3) : p === FLOWER ? pick(s.flower, 11.9) : p === FRUIT ? pick(s.fruit, 5.9) : p === STEM || p === SCAPE ? (k.w ? pick(s.wood, 2.3) : k.stem === undefined ? LEAVES : pick(s.stem, 1.7)) : pick(s.spot, 1.3));
      if (p !== LEAF && !(p === STEM && k.stem === undefined)) one.lerp(SNOWED, dust * 0.5);
      if (p === FRUIT) fruit.set(nth, [o / 3, (o + part.pos.length) / 3]);
      const kinds = p === FRUIT ? s.fruit : null, base = one.clone(), gone = more?.dots;
      for (let i = 0; i < part.pos.length; i += 3) {
        const v = i / 3, dot = part.dot[Math.floor(v / 3)];
        if (gone !== undefined && p === FRUIT && dot >= gone) { pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; o += 3; continue; }   // picked: folded away
        const px = part.pos[i] * sx, py = part.pos[i + 1] * sy, pz = part.pos[i + 2] * sx, lit = part.lit[v] * own;
        pos[o] = x + px * cos + pz * sin; pos[o + 1] = y + py; pos[o + 2] = z - px * sin + pz * cos;
        up[o / 3] = k.fixed ? 0 : Math.min(low ? 0.3 : 1.6, py * py);         // how far it sways in the wind (sky.js)
        const c = kinds && kinds.length > 1 && dot >= 0 ? kinds[(dot * 7) % kinds.length] : base;
        col[o] = c.r * lit; col[o + 1] = c.g * lit; col[o + 2] = c.b * lit;
        o += 3;
      }
    }
    if (++done % 120 === 0) yield;
  }
  if (!count) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('swayUp', new THREE.BufferAttribute(up, 1));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  mesh.userData.ends = ends; mesh.userData.fruit = fruit;   // where each plant ends in it, and which of it is a plant's fruit
  return mesh;
}
const allOf = steps => { let s; do s = steps.next(); while (!s.done); return s.value; };
export const bakeNow = (things, season) => allOf(bake(things, season));

// ---- A tile's plants ----
// A bush of world.BUSHES is a blob from far off (main.js) and a real shrub near by, no taller than the blob made you expect.
const shrubSize = (id, size) => size * Math.min(1.1, 1.35 / shapeOf(id).tall);
let byTile = null;
function sortOut(size) {
  byTile = new Map(); side = size;
  const put = (x, z, s, id, order) => {
    if (world.underFloor(x, z)) return;                                // not up through a lift station's floor
    const key = `${Math.floor(x / size) * size},${Math.floor(z / size) * size}`;
    if (!byTile.has(key)) byTile.set(key, []);
    byTile.get(key).push([x, z, s, id, order]);
  };
  for (const [x, z, s, kind] of world.PLANTS) { const id = plantOf(x, z, kind); put(x, z, s, id, shapeOf(id).tall * s > 0.8 ? 0 : 1); }
  for (const [x, z, s] of world.BUSHES) { const id = plantOf(x, z, BUSH); put(x, z, shrubSize(id, s), id, 2); }
  for (const list of byTile.values()) list.sort((a, b) => a[4] - b[4]);
}
// One mesh of every plant in the tile whose corner is (tx, tz), or null if it has none, some at a time (main.js tileSteps).
export function* plantsFor(tx, tz, size, season = null) {
  if (!byTile) { sortOut(size); yield; }
  const list = byTile.get(`${tx},${tz}`);
  if (!list) return null;
  const mesh = yield* bake(list.map(p => [p[0], p[1], p[2], p[3], picked(p[0], p[1], p[3])]), season);
  if (!mesh) return null;
  live.set(list, mesh);
  mesh.geometry.addEventListener('dispose', () => { if (live.get(list) === mesh) live.delete(list); });
  const till = order => { let n = 0; list.forEach((p, i) => { if (p[4] <= order) n = mesh.userData.ends[i]; }); return n; };
  mesh.userData.till = [till(0), till(1), Infinity];
  return mesh;
}
// The plants within r metres of a spot, nearest first: [x, z, size, id]. And one of them picked over, in the tile as it is drawn now: its fruit
// gone, or the whole of it if it is the plant itself that is picked. `picked` says it of a tile yet to be made (foraging.js sets it).
const live = new Map();
let picked = () => undefined, side = 0;
export function whenPicked(fn) { picked = fn; }
export function plantsBy(x, z, r) {
  if (!byTile || !side) return [];
  const out = [];
  for (let i = Math.floor((x - r) / side); i <= Math.floor((x + r) / side); i++) for (let j = Math.floor((z - r) / side); j <= Math.floor((z + r) / side); j++)
    for (const p of byTile.get(`${i * side},${j * side}`) ?? []) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < r) out.push([d, p]); }
  return out.sort((a, b) => a[0] - b[0]).map(([, p]) => p);
}
export function strip(plant, whole = false) {
  const list = byTile?.get(`${Math.floor(plant[0] / side) * side},${Math.floor(plant[1] / side) * side}`), mesh = live.get(list), i = list?.indexOf(plant);
  if (!mesh || !(i >= 0)) return;
  const [a, b] = whole ? [mesh.userData.ends[i - 1] ?? 0, mesh.userData.ends[i]] : mesh.userData.fruit.get(i) ?? [0, 0], pos = mesh.geometry.attributes.position;
  for (let v = a; v < b; v++) pos.setXYZ(v, plant[0], world.height(plant[0], plant[1]) - 0.1, plant[1]);
  pos.needsUpdate = true;
}
// far: metres to the tile's middle. Where all its shrubs have become blobs again (main.js, 58 m) only what stands tall is drawn.
export function thin(mesh, far) { const t = mesh.userData.till; if (t) mesh.geometry.setDrawRange(0, t[far > 130 ? 0 : 2]); }
