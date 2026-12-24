// The trees' shapes close up, one for each form in flora.js's TREES (Finn, 2026-12-24: "lots of different types of kind of like low poly
// trees"). trees.js draws them within 75 m; farther off each is one of main.js's plain shapes, a cone, a ball or (for the pines with a
// flat top, `parasol`) a flat ball, and every corner here knows where on that plain shape it goes (`plain`), so the change isn't seen.
//
// What must hold: a form stays inside its outline (REACH, which clearance.js keeps off buildings); a broadleaf has its five limbs where
// main.js bares them in winter, and a conifer something at `perches`, because birds sit there (birds.js perchOn). check.mjs looks.
// A trunk's colours are shares of the bark each tree brings (main.js), so one shape does for many kinds.
import * as THREE from 'three';

const TAU = Math.PI * 2, dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grey = v => [v, v, v];

// A pile of flat triangles: place, colour, and where on the plain shape each corner goes.
function pile() {
  const position = [], color = [], plain = [];
  return {
    tri(ps, cs, qs = ps) { for (let i = 0; i < 3; i++) { position.push(...ps[i]); color.push(...(cs[i].length ? cs[i] : grey(cs[i]))); plain.push(...qs[i]); } },
    done() {
      const g = new THREE.BufferGeometry();
      for (const [name, list] of Object.entries({ position, color, plain })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
      g.computeVertexNormals();
      return g;
    },
  };
}
// A tapering stem through rings [x, y, z, r], its colour by `paint(side, k)` (k: the ring it is by).
function stem(out, rings, sides, paint, slide) {
  const at = ([x, y, z, r], s) => { const a = s / sides * TAU; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
  const add = (ps, cs) => out.tri(ps, cs, slide && ps.map(slide));
  for (let k = 0; k + 1 < rings.length; k++) for (let s = 0; s < sides; s++) {
    const a = at(rings[k], s), b = at(rings[k], s + 1), c = at(rings[k + 1], s), d = at(rings[k + 1], s + 1), p = paint(s, k), q = paint(s, k + 0.99);
    add([a, b, d], [p, p, q]); if (rings[k + 1][3] > 0.001) add([a, d, c], [p, q, q]);
  }
}

// ---- The plain shapes, as places to slide to ----
const cone = y => 1.5 * Math.max(0, 9.1 - y) / 6.4;                                       // main.js's cone: 1.5 wide at 2.7 m, its tip at 9.1
const onCone = ([x, y, z]) => { const v = Math.max(2.7, Math.min(9.1, y)), r = cone(v), a = Math.atan2(x, z); return [Math.sin(a) * r, v, Math.cos(a) * r]; };
const ICO = new THREE.IcosahedronGeometry(1, 0).attributes.position;
const FACES = Array.from({ length: 20 }, (_, f) => { const v = [0, 1, 2].map(i => new THREE.Vector3().fromBufferAttribute(ICO, f * 3 + i)), n = v[0].clone().add(v[1]).add(v[2]).normalize(); return [n, n.dot(v[0])]; });
// A 20-sided ball w wide and h tall about the height y.
const onBall = (w, h, Y) => ([x, y, z]) => {
  const d = new THREE.Vector3(x / w, (y - Y) / h, z / w).normalize(); let k = 9;
  for (const [n, far] of FACES) { const c = n.dot(d); if (c > 0.01) k = Math.min(k, far / c); }
  return [d.x * k * w, d.y * k * h + Y, d.z * k * w];
};
export const PARASOL = { wide: 2.45, tall: 1.15, y: 7.75, stem: 7.2 };                    // main.js draws this one too
// A Joshua tree from far off: a fist on the end of each big arm, an open, ragged clump and never a flat top (main.js draws it too). [x, y, z, radius].
export const FISTS = [[0.05, 8.1, 0.1, 0.95], [1.3, 6.95, -0.1, 0.8], [-1.25, 7.1, 0.45, 0.82], [-0.2, 6.6, -1.2, 0.78]];
const onFist = ([x, y, z, r]) => ([px, py, pz]) => { const d = new THREE.Vector3(px - x, py - y, pz - z).normalize().multiplyScalar(r * 0.8); return [x + d.x, y + d.y * 1.15, z + d.z]; };
const BALL = { on: onBall(2.5, 2.1, 7.7) }, FLAT = { on: onBall(PARASOL.wide, PARASOL.tall, PARASOL.y) }, CONE = { on: onCone };

// ---- Conifers in skirts ----
// Boughs in tiers, each a skirt with a ragged, drooping edge, dark where it goes under the one above and beneath.
function conifer(seed, { tiers, points, from, tall, ragged, droop, slim = 1, lift = 0.3 }) {
  const rnd = dice(seed), out = pile();
  for (let t = 0; t < tiers; t++) {
    const u = t / tiers, y = from + (9.1 - from) * (1 - (1 - u) ** 1.12) * 0.93, top = t === tiers - 1 ? 9.1 : Math.min(9.0, y + tall * (1 - 0.45 * u));
    const turn = rnd() * TAU, R = Math.min(1.5, cone(y)) * slim * (1.02 + 0.12 * rnd()), rim = [];
    for (let i = 0; i < points; i++) {
      const long = i % 2 ? 1 : 1 - ragged, r = Math.min(1.62, R * long * (0.92 + 0.18 * rnd())), a = turn + (i + 0.3 * (rnd() - 0.5)) / points * TAU;
      rim.push([Math.sin(a) * r, y - (i % 2 ? droop : 0) * R - 0.12 * rnd(), Math.cos(a) * r, i % 2 ? 1.22 : 0.92]);
    }
    for (let i = 0; i < points; i++) {
      const a = rim[i], b = rim[(i + 1) % points], p = a.slice(0, 3), q = b.slice(0, 3), mid = [0, y + lift * (top - y), 0];
      out.tri([p, q, [0, top, 0]], [a[3], b[3], t === tiers - 1 ? 1.15 : 0.6], [onCone(p), onCone(q), [0, top, 0]]);
      out.tri([q, p, mid], [0.62, 0.62, 0.38], [onCone(q), onCone(p), mid]);
    }
  }
  return out.done();
}

// ---- Pads: flat sprays of needles or leaves, a raised middle over a ragged edge ----
// Each [x, y, z, r, thick]; n corners, light on top and dark beneath.
function pads(seed, list, { n = 6, on, light = [0.5, 1.2] }) {
  const rnd = dice(seed), out = pile();
  for (const [x, y, z, r, thick = 0.5] of list) {
    const turn = rnd() * TAU, top = [x, y + thick * r, z], low = [x, y - 0.32 * thick * r, z];
    const rim = Array.from({ length: n }, (_, i) => { const a = turn + (i + 0.35 * (rnd() - 0.5)) / n * TAU, l = r * (0.8 + 0.3 * rnd()); return [x + Math.sin(a) * l, y + (rnd() - 0.6) * 0.18 * r, z + Math.cos(a) * l]; });
    rim.forEach((p, i) => { const q = rim[(i + 1) % n], v = 0.86 + 0.24 * rnd(); out.tri([p, q, top], [v, v, light[1]], [p, q, top].map(on)); out.tri([q, p, low], [light[0] + 0.12, light[0] + 0.12, light[0] - 0.08], [q, p, low].map(on)); });
  }
  return out.done();
}

// ---- Lumps: balls in a heap ----
// Each [angle, up, off, r, flat, detail] as shares of [sx, sy] about the height Y; lighter on top, darker beneath and in between; the
// faces inside another ball are left out.
function lumps(seed, list, { size: [sx, sy] = [2.5, 2.1], Y = 7.7, light = [0.6, 1.24], on = BALL.on, detail = 1, rough = 0.26 } = {}) {
  const rnd = dice(seed), out = pile();
  const balls = list.map(([a, up, off, r, flat = 0.85, d = detail]) => ({ d, c: new THREE.Vector3(Math.sin(a) * off * sx, up * sy, Math.cos(a) * off * sx), r: new THREE.Vector3(r * sx, r * flat * sx, r * sx) }));
  const inside = (p, but) => balls.some(b => b !== but && ((p.x - b.c.x) / b.r.x) ** 2 + ((p.y - b.c.y) / b.r.y) ** 2 + ((p.z - b.c.z) / b.r.z) ** 2 < 1.05);
  for (const b of balls) {
    const g = new THREE.IcosahedronGeometry(1, b.d).attributes.position, bumps = new Map(), pts = [];
    for (let i = 0; i < g.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(g, i), key = [v.x, v.y, v.z].map(n => n.toFixed(2)).join();
      if (!bumps.has(key)) bumps.set(key, 1.12 - rough + rough * rnd());
      pts.push(v.multiplyScalar(bumps.get(key)).multiply(b.r).add(b.c));
    }
    for (let i = 0; i < pts.length; i += 3) {
      const t = pts.slice(i, i + 3);
      if (t.every(p => inside(p, b))) continue;
      const shade = p => { const h = Math.max(0, Math.min(1, p.y / (2 * sy) + 0.5)), deep = balls.reduce((m, q) => q === b ? m : Math.max(m, 1 - Math.hypot((p.x - q.c.x) / q.r.x, (p.y - q.c.y) / q.r.y, (p.z - q.c.z) / q.r.z)), -1); return (light[0] + (light[1] - light[0]) * h) * (1 - 0.3 * Math.max(0, Math.min(1, deep * 2 + 0.6))); };
      const ps = t.map(p => [p.x, p.y + Y, p.z]);
      out.tri(ps, t.map(shade), ps.map(on));
    }
  }
  return out;
}
const crown = (seed, list, light) => lumps(seed, list, { light }).done();

// ---- Trunks ----
// Where a bird may sit on a conifer (birds.js): six places on the outside of the plain cone.
export const perches = Array.from({ length: 6 }, (_, l) => { const a = l * 2.4, y = 3.6 + (l % 3) * 0.6, r = cone(y); return [Math.sin(a) * r, y, Math.cos(a) * r]; });
// The five limbs of a broadleaf and its leader, as main.js bares them in winter: [from, to].
const LIMBS = Array.from({ length: 6 }, (_, k) => {
  const a = k * 1.257 + 0.3, tilt = k < 5 ? 0.75 + 0.12 * (k % 3) : 0, len = k < 5 ? 2.1 + 0.25 * (k % 2) : 2.2, y0 = k < 5 ? 4.6 + 0.35 * k : 6.5;
  return [[0, y0, 0], [-Math.sin(tilt) * len * Math.cos(a), y0 + Math.cos(tilt) * len, Math.sin(tilt) * len * Math.sin(a)]];
});
// flare: how the foot spreads; limbs: a broadleaf's; stubs: dead snags at the perches, for a pine bare below; white: birch bark; arms: [from ring, to, thick];
// top: a colour share for the upper half (a Scots pine's orange over grey).
function trunk(seed, r0, r1, h, { sides = 7, flare = 1.7, limbs = false, stubs = false, white = false, arms = [], rings = null, foot = 1, top = 1, thick = 1, tip } = {}) {
  const out = pile(), rnd = dice(seed);
  if (white) {                                   // birch: white, with short dark dashes round it and a dark foot
    const at = [[0, 0, 0, r0 * flare], [0, 0.35, 0, r0]], dash = [0, 0];
    for (let y = 0.8; y < h - 0.4; y += 0.7 + 0.45 * rnd()) { at.push([0, y, 0, r0 + (r1 - r0) * y / h], [0, y + 0.07, 0, r0 + (r1 - r0) * y / h]); dash.push(Math.floor(rnd() * sides) + 1, 0); }
    at.push([0, h, 0, r1]);
    stem(out, at, sides, (s, k) => { const i = Math.floor(k), d = dash[i]; if (i === 0) return grey(k < 0.5 ? 0.35 : 1); return d && ((s % sides) - (d - 1) + sides) % sides < 3 ? [0.036, 0.034, 0.033] : grey(1); });
  } else {
    const at = rings ?? [[0, 0, 0, r0 * flare], [0, 0.45, 0, r0 * 1.08], [0, h * 0.5, 0, (r0 + r1) / 2], [0, h, 0, r1]];
    stem(out, at, sides, (s, k) => grey((s % 2 ? 1.12 : 0.92) * (k < 1 ? foot : k > at.length - 2 ? 0.75 * top : 1.02 * (k > (at.length - 1) / 2 ? top : foot))));
  }
  // The leader goes on from wherever this trunk ends, up to `tip`, so that no trunk stops short of it.
  if (limbs) LIMBS.forEach(([a, b], k) => stem(out, k < 5 ? [[...a, 0.075 * thick], [...b, 0.03]] : [[0, Math.min(a[1], h - 0.05), 0, h < a[1] ? r1 : 0.075 * thick], [0, tip ?? b[1], 0, 0.03]], 4, () => grey(white ? 0.7 : 0.85)));
  if (stubs) for (const [x, y, z] of perches) stem(out, [[0, y - 0.15, 0, 0.045], [x, y, z, 0.015]], 3, () => grey(0.72));
  for (const [a, b, r] of arms) stem(out, [[...a, r], [...b, r * 0.45]], 4, () => grey(0.9 * top));
  return out.done();
}
// Flat clouds of needles on a crooked trunk, a limb out to each.
function clouds(seed, bend, list, opt = {}) {
  const at = y => [bend * Math.sin(y * 0.62), y, bend * 0.7 * Math.sin(y * 0.9 + 1) - bend * 0.7 * Math.sin(1)];
  const rings = [[0, 0, 0, 0.36], [0, 0.4, 0, 0.24], ...[2, 3.8, 5.6, 7.6].map((y, k) => [...at(y), 0.2 - 0.036 * k])];
  return [trunk(seed, 0.22, 0.1, 7.2, { rings, stubs: true, top: 1.2, foot: 0.72, arms: list.map(([x, y, z]) => [at(Math.min(7.4, y - 0.9)), [x, y, z], 0.07]) }),
    pads(seed + 7, list, { n: 7, on: FLAT.on, light: [0.48, 1.24], ...opt })];
}
const ring = (n, y, off, r, thick, turn = 0) => Array.from({ length: n }, (_, k) => { const a = turn + k / n * TAU; return [Math.sin(a) * off, y, Math.cos(a) * off, r, thick]; });
// Long leaves or needles in a burst: blades from a middle, for a Joshua tree's fists.
function burst(out, [x, y, z], n, r, seed, on) {
  const rnd = dice(seed);
  for (let k = 0; k < n; k++) {
    const up = 1 - 1.5 * (k + 0.5) / n, a = k * 2.4 + rnd(), f = Math.sqrt(Math.max(0, 1 - up * up)), tip = [x + Math.sin(a) * f * r, y + up * r, z + Math.cos(a) * f * r], wx = Math.cos(a) * 0.13, wz = -Math.sin(a) * 0.13;
    for (const s of [1, -1]) out.tri([[x + wx * s, y, z + wz * s], tip, [x - wx * s, y + 0.05, z - wz * s]], [0.62, 1.25, 0.62], [[x + wx, y, z + wz], tip, [x - wx, y, z - wz]].map(on));
  }
}

const twist = (r, bend) => [[0, 0, 0, r * 1.6], [0, 0.4, 0, r], [bend, 1.5, -bend * 0.6, r * 0.8], [-bend * 0.6, 2.8, bend, r * 0.62], [0, 4.6, 0, r * 0.35]];
export const FORMS = {
  // conifers, a cone from far off
  spruce0: () => [trunk(3, 0.27, 0.12, 4.6), conifer(11, { tiers: 6, points: 12, from: 2.75, tall: 2.3, ragged: 0.34, droop: 0.2 })],
  spruce1: () => [trunk(4, 0.27, 0.12, 4.6), conifer(29, { tiers: 5, points: 10, from: 3.0, tall: 2.7, ragged: 0.4, droop: 0.28 })],
  redwood: () => [trunk(5, 0.34, 0.1, 7.6, { sides: 9, flare: 1.75 }), conifer(53, { tiers: 7, points: 10, from: 3.3, tall: 1.5, ragged: 0.45, droop: 0.12 })],
  hemlock: () => [trunk(12, 0.26, 0.08, 6), conifer(71, { tiers: 8, points: 10, from: 2.6, tall: 1.25, ragged: 0.3, droop: 0.42, lift: 0.1 })],
  larch: () => [trunk(13, 0.24, 0.05, 8.2, { stubs: true }), conifer(83, { tiers: 9, points: 8, from: 2.75, tall: 0.75, ragged: 0.66, droop: 0.24, lift: 0.05 })],
  cookpine: () => [trunk(14, 0.2, 0.06, 8.6, { stubs: true }), conifer(91, { tiers: 11, points: 6, from: 2.6, tall: 0.62, ragged: 0.3, droop: -0.1, slim: 0.72, lift: 0.1 })],
  plates: () => [trunk(15, 0.28, 0.06, 8.6, { stubs: true }), pads(97, [...ring(4, 3.6, 0.8, 0.8, 0.42, 0.2), ...ring(4, 4.75, 0.72, 0.8, 0.45, 1), ...ring(3, 5.8, 0.6, 0.76, 0.5, 0.3), ...ring(3, 6.8, 0.42, 0.68, 0.55, 1.4), [0.12, 7.9, 0, 0.5, 0.7], [0, 8.55, 0, 0.3, 1.7]], { on: onCone })],
  ponderosa: () => [trunk(16, 0.3, 0.09, 8, { sides: 8, stubs: true }), lumps(101, [[0, -0.66, 0.4, 0.5, 0.8], [2.2, -0.52, 0.4, 0.52, 0.8], [4.2, -0.34, 0.38, 0.5, 0.85], [1, -0.02, 0.28, 0.5, 0.9], [3.4, 0.2, 0.26, 0.48, 0.95], [5.4, 0.42, 0.2, 0.44, 1], [0, 0.86, 0, 0.36, 1.25]], { size: [1.75, 2], Y: 6.5, on: onCone, detail: 0, light: [0.55, 1.25] }).done()],
  juniper: () => [trunk(17, 0.26, 0.1, 4.6, { rings: twist(0.26, 0.2), sides: 6 }), lumps(107, [[0, -0.62, 0.36, 0.56, 1.15], [1.9, -0.5, 0.38, 0.54, 1.2], [4, -0.56, 0.36, 0.56, 1.15], [1, 0, 0.26, 0.54, 1.3], [3.6, 0.2, 0.22, 0.52, 1.35], [5.4, 0.55, 0.1, 0.46, 1.4], [0, 1.02, 0.04, 0.32, 1.7]], { size: [1.7, 2.6], Y: 5, on: onCone, detail: 0, light: [0.55, 1.2], rough: 0.36 }).done()],
  flame: () => {
    const out = pile(), rnd = dice(113), N = 7, R = [[1.5, 0.2], [2.2, 0.72], [3.8, 0.92], [5.6, 0.82], [7.4, 0.5], [9.1, 0]].map(([y, r]) => Array.from({ length: N }, (_, i) => { const a = (i + 0.4 * rnd()) / N * TAU, q = r * (0.8 + 0.3 * rnd()); return [Math.sin(a) * q, y + (r && r > 0.2 ? 0.5 * (rnd() - 0.5) : 0), Math.cos(a) * q]; }));
    for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < N; i++) {
      const [a, b, c, d] = [R[k][i], R[k][(i + 1) % N], R[k + 1][i], R[k + 1][(i + 1) % N]], lo = 0.6 + 0.12 * k, hi = lo + 0.14, v = i % 2 ? 1.12 : 0.92;
      out.tri([a, b, d], [lo * v, lo * v, hi * v], [a, b, d].map(onCone)); if (k + 2 < R.length) out.tri([a, d, c], [lo * v, hi * v, hi * v], [a, d, c].map(onCone));
    }
    return [trunk(18, 0.18, 0.1, 2.4, { stubs: true }), out.done()];
  },
  // flat-topped pines and their like, a flat ball from far off
  clouds: () => clouds(19, 0.34, [[1.25, 6.2, 0.5, 1.05, 0.5], [-1.15, 6.7, -0.75, 1.1, 0.5], [0.35, 7.3, -1.35, 0.95, 0.52], [-0.5, 7.5, 1.3, 1, 0.52], [0.95, 8, -0.1, 1, 0.55], [-0.4, 8.35, -0.1, 0.95, 0.6]]),
  umbrella: () => [trunk(20, 0.24, 0.14, 6, { sides: 8, stubs: true, arms: Array.from({ length: 6 }, (_, k) => [[0, 5.6, 0], [Math.sin(k * 1.05) * 1.7, 7.4, Math.cos(k * 1.05) * 1.7], 0.09]) }),
    lumps(127, [[0, 0.1, 0, 0.62, 0.52], ...[0, 1, 2, 3, 4, 5].map(k => [k * TAU / 6 + 0.2, -0.12 + 0.06 * (k % 2), 0.6, 0.47, 0.55, 0])], { size: [2.55, 1.2], Y: 7.75, on: FLAT.on, light: [0.42, 1.24] }).done()],
  windswept: () => {
    const lean = y => [0, y, 0.018 * y * y], list = [[0.25, 8, 1.35, 1.3, 0.42], [-0.9, 7.5, 0.9, 1.3, 0.42], [1, 7.2, 0.5, 1.3, 0.42], [0.1, 6.5, -0.5, 1.15, 0.5], [-0.2, 8.15, 0.3, 1.2, 0.42]];
    return [trunk(21, 0.27, 0.1, 7, { rings: [[0, 0, 0, 0.44], [0, 0.4, 0.01, 0.28], ...[2, 4, 5.6, 7.2].map((y, k) => [...lean(y), 0.23 - 0.04 * k])], stubs: true, arms: list.map(([x, y, z]) => [lean(Math.min(6.6, y - 1.1)), [x, y, z], 0.08]) }), pads(131, list, { n: 8, on: FLAT.on, light: [0.46, 1.2] })];
  },
  joshua: () => {
    const tips = [[0, 8.4, 0.1], [1.2, 7.5, 0.5], [-1.1, 7.7, 0.6], [0.4, 7.1, -1.4], [-0.9, 6.7, -0.9], [1.5, 6.5, -0.7], [-1.6, 6.6, 0.2]], out = pile();
    tips.forEach((p, k) => burst(out, p, 13, 0.62, 140 + k, onFist(FISTS.reduce((a, b) => (Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]) < Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) ? b : a)))));
    return [trunk(22, 0.26, 0.17, 5.2, { sides: 6, stubs: true, flare: 1.3, arms: tips.map((p, k) => [[0, 4 + 0.2 * k, 0], p, 0.17]) }), out.done()];
  },
  // broadleaves, a ball from far off
  round0: () => [trunk(6, 0.2, 0.1, 6.6, { limbs: true }), crown(7, [[0, 0.05, 0, 0.74, 0.8], [0.3, -0.1, 0.62, 0.5], [1.7, -0.22, 0.66, 0.46], [2.9, 0.02, 0.6, 0.5], [4.2, -0.18, 0.66, 0.48], [5.3, 0.12, 0.55, 0.48], [2, 0.55, 0.2, 0.52]])],
  round1: () => [trunk(7, 0.2, 0.1, 6.6, { limbs: true }), crown(23, [[0, 0, 0.1, 0.7, 0.85], [0.9, -0.28, 0.6, 0.5], [2.5, -0.05, 0.64, 0.52], [3.9, -0.3, 0.62, 0.44], [5.2, 0, 0.62, 0.5], [0.4, 0.5, 0.3, 0.5], [3.4, 0.62, 0.25, 0.42]])],
  round2: () => [trunk(8, 0.2, 0.1, 6.6, { limbs: true }), crown(41, [[1, -0.05, 0.08, 0.78, 0.7], [0, -0.1, 0.7, 0.42], [TAU / 5, 0.08, 0.66, 0.46], [TAU * 2 / 5, -0.15, 0.72, 0.42], [TAU * 3 / 5, 0.1, 0.62, 0.48], [TAU * 4 / 5, -0.12, 0.7, 0.44], [4, 0.45, 0.28, 0.5]])],
  birch: () => [trunk(9, 0.17, 0.07, 6.9, { sides: 6, flare: 1.35, limbs: true, white: true }), crown(67, [[0, -0.1, 0, 0.6, 1.1], [0.6, -0.5, 0.46, 0.4], [2.7, -0.42, 0.5, 0.4], [4.7, -0.55, 0.46, 0.38], [1.6, 0.2, 0.42, 0.42], [3.9, 0.3, 0.36, 0.42], [5.6, 0.12, 0.42, 0.4], [1, 0.85, 0.1, 0.36, 1.2]], [0.68, 1.26])],
  oak: () => [trunk(23, 0.27, 0.13, 6.2, { limbs: true, flare: 1.8, thick: 1.8, sides: 8 }), crown(151, [[0, 0.1, 0.05, 0.66, 0.72], [0.5, -0.3, 0.68, 0.4, 0.72], [1.7, -0.1, 0.66, 0.42, 0.72], [2.8, -0.36, 0.68, 0.38, 0.72], [4, -0.08, 0.68, 0.4, 0.74], [5.2, -0.3, 0.66, 0.42, 0.72], [1.1, 0.42, 0.42, 0.44, 0.8, 0], [3.5, 0.46, 0.4, 0.44, 0.8, 0]], [0.52, 1.22])],
  beech: () => [trunk(24, 0.23, 0.1, 6.8, { limbs: true, flare: 1.5, sides: 8 }), crown(157, [[0, 0.05, 0, 0.72, 1], [0.8, -0.35, 0.58, 0.5, 0.62], [2.9, -0.4, 0.6, 0.48, 0.62], [5, -0.3, 0.58, 0.5, 0.62], [1.9, 0.12, 0.56, 0.46, 0.7], [4, 0.2, 0.52, 0.48, 0.7], [0, 0.62, 0.12, 0.44, 0.9]], [0.6, 1.28])],
  vase: () => [trunk(25, 0.23, 0.12, 5.4, { limbs: true, thick: 1.5 }), crown(163, [[0, 0.42, 0, 0.6, 0.62], [0.4, 0.3, 0.62, 0.44, 0.62], [1.5, 0.12, 0.66, 0.4, 0.66], [2.6, 0.34, 0.62, 0.44, 0.6], [3.8, 0.08, 0.66, 0.4, 0.66], [5.1, 0.26, 0.64, 0.42, 0.62], [3.1, -0.3, 0.42, 0.34, 0.9, 0], [0.1, -0.28, 0.42, 0.34, 0.9, 0]], [0.52, 1.26])],
  upright: () => [trunk(26, 0.19, 0.06, 8.2, { limbs: true }), crown(167, [[0, -0.5, 0.2, 0.44, 0.9], [2.1, -0.36, 0.32, 0.4, 0.9], [4.2, -0.44, 0.32, 0.4, 0.9], [1, 0.12, 0.2, 0.44, 1], [3.6, 0.22, 0.2, 0.42, 1], [0, 0.7, 0.04, 0.36, 1.1]], [0.62, 1.26])],
  madrone: () => [trunk(27, 0.19, 0.12, 5.2, { limbs: true, thick: 1.7, rings: [[0, 0, 0, 0.28], [0, 0.4, 0, 0.2], [0.24, 2, 0.1, 0.18], [0.06, 3.6, -0.1, 0.16], [0, 5, 0, 0.13], [0, 6.6, 0, 0.09]] }), lumps(173, [[0.3, -0.3, 0.6, 0.38, 0.66], [1.6, 0.05, 0.6, 0.38, 0.66], [2.9, -0.28, 0.62, 0.36, 0.66], [4.2, 0.12, 0.6, 0.38, 0.66], [5.4, -0.18, 0.62, 0.36, 0.66], [0.6, 0.55, 0.22, 0.42, 0.7]], { light: [0.56, 1.22] }).done()],
  olive: () => [trunk(28, 0.32, 0.1, 6, { limbs: true, thick: 1.3, sides: 6, rings: [[0, 0, 0, 0.44], [0.05, 0.6, 0, 0.3], [-0.1, 1.8, 0.1, 0.3], [0.1, 3, -0.06, 0.2], [0, 4.8, 0, 0.14], [0, 6.2, 0, 0.08]] }), lumps(179, [[0, -0.42, 0.52, 0.36, 0.7, 0], [1.2, -0.2, 0.62, 0.34, 0.7, 0], [2.4, -0.45, 0.56, 0.36, 0.7, 0], [3.6, -0.12, 0.6, 0.36, 0.7, 0], [4.9, -0.36, 0.6, 0.34, 0.7, 0], [0.7, 0.25, 0.3, 0.4, 0.7, 0], [3.2, 0.38, 0.28, 0.4, 0.7, 0], [5.2, 0.1, 0.4, 0.36, 0.7, 0]], { light: [0.6, 1.25], rough: 0.4 }).done()],
  ohia: () => [trunk(29, 0.18, 0.08, 6.4, { limbs: true, thick: 1.2, rings: [[0, 0, 0, 0.3], [0, 0.5, 0, 0.18], [0.16, 2.2, -0.1, 0.17], [-0.06, 4, 0.06, 0.14], [0, 6.6, 0, 0.08]] }), lumps(181, [[0.2, -0.5, 0.56, 0.28, 0.8, 0], [1.3, -0.1, 0.66, 0.3, 0.8, 0], [2.5, -0.44, 0.6, 0.28, 0.8, 0], [3.7, 0, 0.62, 0.3, 0.8, 0], [5, -0.34, 0.62, 0.28, 0.8, 0], [0.8, 0.4, 0.42, 0.32, 0.8, 0], [2.9, 0.55, 0.32, 0.32, 0.8, 0], [4.7, 0.5, 0.36, 0.3, 0.8, 0], [0, 0.86, 0.02, 0.3, 0.8, 0], [2, -0.1, 0.16, 0.36, 0.8, 0]], { light: [0.56, 1.28], rough: 0.34 }).done()],
  umbel: () => [trunk(30, 0.24, 0.13, 5.6, { limbs: true, thick: 1.6, tip: 7.9 }), lumps(191, [[0, 0.12, 0, 0.56, 0.36], ...[0, 1, 2, 3, 4, 5].map(k => [k * TAU / 6 + 0.4, 0.02 - 0.14 * (k % 2), 0.62, 0.45, 0.42, 0])], { light: [0.36, 1.2] }).done()],
  layered: () => [trunk(31, 0.17, 0.08, 6.4, { limbs: true, rings: [[0, 0, 0, 0.28], [0, 0.4, 0, 0.17], [0.18, 2.4, 0.08, 0.15], [-0.05, 4.4, 0, 0.12], [0, 6.8, 0, 0.07]] }), pads(193, [...ring(5, 6.1, 1.55, 0.98, 0.32, 0.4), ...ring(4, 7.2, 1.35, 1, 0.34, 1.1), ...ring(3, 8.2, 0.9, 0.9, 0.38, 0.2), [0, 9.1, 0, 0.8, 0.55]], { n: 7, on: BALL.on, light: [0.6, 1.26] })],
  willow: () => {
    const out = lumps(197, [[0, 0.25, 0, 0.66, 0.68], [0.6, 0.05, 0.56, 0.42, 0.7], [2.1, 0.12, 0.58, 0.42, 0.7], [3.6, 0.02, 0.56, 0.42, 0.7], [5, 0.14, 0.58, 0.42, 0.7]], { light: [0.6, 1.24] }), rnd = dice(199);
    for (let k = 0; k < 26; k++) {                // its hair: thin curtains from the crown's edge
      const a = k / 26 * TAU + 0.1 * rnd(), r = 1.75 + 0.75 * rnd(), top = 7.9 - 0.5 * rnd(), low = 3.7 + 1.5 * rnd(), w = 0.17 + 0.07 * rnd(), x = Math.sin(a) * r, z = Math.cos(a) * r, wx = Math.cos(a) * w, wz = -Math.sin(a) * w;
      const ps = [[x - wx, top, z - wz], [x + wx, top, z + wz], [x * 1.04, low, z * 1.04]];
      out.tri(ps, [1, 1, 0.8], ps.map(BALL.on)); out.tri([ps[1], ps[0], ps[2]], [0.86, 0.86, 0.7], [ps[1], ps[0], ps[2]].map(BALL.on));
    }
    return [trunk(32, 0.28, 0.12, 6, { limbs: true, thick: 1.4 }), out.done()];
  },
  banyan: () => [trunk(33, 0.42, 0.16, 6.4, { limbs: true, thick: 1.8, sides: 9, flare: 1.6, arms: Array.from({ length: 9 }, (_, k) => { const a = k * 0.7 + 0.2, r = 0.55 + 0.4 * (k % 3) / 2; return [[Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(a) * r * 1.35, 6.2, Math.cos(a) * r * 1.35], 0.07 + 0.02 * (k % 3)]; }) }),
    crown(211, [[0, 0.1, 0, 0.72, 0.68], [0.3, -0.15, 0.64, 0.44, 0.7], [1.4, 0, 0.66, 0.42, 0.7], [2.5, -0.16, 0.64, 0.44, 0.7], [3.6, 0.02, 0.66, 0.42, 0.7], [4.8, -0.14, 0.64, 0.44, 0.7], [5.8, 0.1, 0.6, 0.42, 0.7]], [0.42, 1.16])],
  bamboo: () => {
    const wood = pile(), leaf = pile(), rnd = dice(223), through = LIMBS.slice(0, 3).map(([a, b], k) => { const d = 1.9 / (2.1 + 0.25 * (k % 2)); return a.map((v, i) => v + (b[i] - v) * d); });   // three culms pass where birds sit
    const culms = [...through.map(([x, y, z]) => [x / y, z / y]), ...Array.from({ length: 6 }, (_, k) => { const a = k * 1.05 + 0.5, r = 0.05 + 0.15 * rnd(); return [Math.sin(a) * r, Math.cos(a) * r]; })];
    culms.forEach(([lx, lz], k) => {
      const top = 8.4 + 1.2 * rnd() - 7 * Math.hypot(lx, lz), at = y => [lx * y * (0.8 + 0.2 * y / 6), y, lz * y * (0.8 + 0.2 * y / 6)];
      stem(wood, [0, top * 0.33, top * 0.66, top].map((y, i) => [...at(y), 0.075 - 0.018 * i]), 4, (s, i) => grey((s % 2 ? 1.1 : 0.88) * (Math.floor(i) % 2 ? 1 : 0.9)));
      for (let j = 0; j < 6; j++) {
        const y = top * (0.6 + 0.075 * j), p = at(y), a = rnd() * TAU, l = 0.8 + 0.3 * rnd(), tip = [p[0] + Math.sin(a) * l, y - 0.35 * rnd(), p[2] + Math.cos(a) * l], w = 0.32;
        const side = [p[0] + Math.sin(a + 0.5) * l * 0.6, y + w, p[2] + Math.cos(a + 0.5) * l * 0.6], low = [p[0] + Math.sin(a - 0.5) * l * 0.6, y - w * 0.4, p[2] + Math.cos(a - 0.5) * l * 0.6], v = 0.75 + 0.45 * rnd();
        for (const ps of [[p, side, tip], [p, tip, low], [side, p, low], [tip, side, low]]) leaf.tri(ps, [0.7 * v, v, 1.1 * v], ps.map(BALL.on));
      }
    });
    return [wood.done(), leaf.done()];
  },
};
// How far each form reaches, [height, metres from its middle], for a tree of size 1 (clearance.js). One not here is as wide as its plain shape.
export { REACH } from './flora.js';
