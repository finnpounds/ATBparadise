// Setting up camp by hand (Finn, 2026-12-28: "good chill controls and animations"): the ghost of what you are about to put down on the ground
// ahead of you, the steps your hands do, and the standing camp as drawn. The rules are in pitch.js. It is a part of being on foot
// (activities.js, mode.pitch): frame(dt, aim) has the buttons while it is on. Every piece is one mesh and one draw call; a lantern has a flame
// and its pool of light besides. The shapes are ours.
import * as THREE from '../vendor/three.module.js';
import { LAMPS } from './fireside.js';
import { LOOKS, PIECES, at, done, faceFire, fits, kinds, left, lie, look, lookOf, nameOf, nextUp, progress, putDown, seatsOf, standing, stepsOf, strike, takeUp } from './pitch.js';
import { camp, CHAIRS } from './camp.js';
import { shown as forFriends } from './showing.js';

const soft = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const rnd = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
const near = a => Math.atan2(Math.sin(a), Math.cos(a));
const mix = (a, b, t) => a + (b - a) * t;

// ---- The shapes: loose triangles with a colour each, made again every frame while something is going up and left alone after that. ----
class Shape {
  constructor() { this.p = []; this.c = []; this.col = new THREE.Color(); }
  tri(a, b, c, color) { this.p.push(...a, ...b, ...c); this.col.set(color); for (let i = 0; i < 3; i++) this.c.push(this.col.r, this.col.g, this.col.b); }
  quad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  rod(a, b, r, color, n = 5, r2 = r, ends = false) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), v = d.clone().cross(u);
    const ring = (o, q) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, c = Math.cos(t) * q, s = Math.sin(t) * q; return [o[0] + u.x * c + v.x * s, o[1] + u.y * c + v.y * s, o[2] + u.z * c + v.z * s]; });
    const A = ring(a, r), B = ring(b, r2);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(A[i], A[j], B[j], B[i], color); if (ends) { this.tri(a, A[j], A[i], ends === true ? color : ends); this.tri(b, B[i], B[j], ends === true ? color : ends); } }
  }
  box(x, y, z, w, h, d, color) {
    const [x0, x1, y0, y1, z0, z1] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2];
    this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], color);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color);
  }
  stone(x, y, z, r, k, color) {                    // a squashed eight-sided lump, turned by k
    const top = [x, y + r * 0.75, z], low = Array.from({ length: 6 }, (_, i) => { const t = i / 6 * Math.PI * 2 + k, q = r * (0.85 + 0.3 * rnd(k * 7 + i)); return [[x + Math.cos(t) * q, y - r * 0.3, z + Math.sin(t) * q], [x + Math.cos(t) * q * 0.8, y + r * (0.4 + 0.2 * rnd(k + i)), z + Math.sin(t) * q * 0.8]]; });
    low.forEach((a, i) => { const b = low[(i + 1) % 6]; this.quad(b[0], a[0], a[1], b[1], color); this.tri(b[1], a[1], top, color); });
  }
  into(geo) {
    const g = geo ?? new THREE.BufferGeometry();
    if (g.attributes.position?.count === this.p.length / 3) { g.attributes.position.array.set(this.p); g.attributes.color.array.set(this.c); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }
    else { g.dispose(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.deleteAttribute('normal'); }
    g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }
}
// Where the string lights' cord is, u of the way along it, and its nine bulbs.
const stringAt = u => [-1.31 + 2.62 * u, 2.22 - 0.34 * 4 * u * (1 - u), 0], BULBS = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);
const GOLD = 0xd8a03c, CREAM = 0xe2dcc8, RUST = 0xb4532a, SHEET = 0x4b4a44, DARK = 0x2b2620, POLE = 0xb9bec4, PEG = 0xd8dde2, CORD = 0xe6dfcf, OLIVE = 0x77805c, BARK = 0x6b4a2f, PAD = 0x3b5b7a;
// A stake at (x, z): up out of the ground a hand's breadth till it is pushed in (in: 0 to 1), leaning away from the tent.
function peg(K, x, z, pushed, there) {
  if (there <= 0) return;
  const y = 0.17 * (1 - pushed) + 0.05, d = Math.hypot(x, z) || 1, o = 0.25 * y;
  K.rod([x, -0.03, z], [x + x / d * o, y, z + z / d * o], 0.011, PEG, 4); K.rod([x + x / d * o - 0.03, y, z + z / d * o], [x + x / d * o + 0.03, y, z + z / d * o], 0.008, 0xc8442f, 4);
}
// Cloth over stations along the tent, rolled out from the door end (roll) and raised (up); lying, it is wider, and creased.
function loft(K, stations, roll, up, front, colors) {
  const pts = stations.map(([z, W, H, prof], i) => prof.map(([u, v], j) => { const flat = 1 - up; return [u * W * (1 + 0.3 * flat), Math.max(0.012, v * H * up + flat * (0.02 + 0.05 * rnd(i * 13 + j * 5))), front - (front - z) * roll]; }));
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < pts[i].length - 1; j++) K.quad(pts[i][j], pts[i][j + 1], pts[i + 1][j + 1], pts[i + 1][j], colors(j, pts[i].length - 1, i));
  if (roll < 1) { const z = pts.at(-1)[0][2], r = 0.05 + 0.1 * (1 - roll); K.rod([-stations[1][1], r, z], [stations[1][1], r, z], r, colors(1, 6, 0), 8, r, RUST); }
}
const ARCH = [[-1, 0], [-0.95, 0.45], [-0.62, 0.84], [0, 1], [0.62, 0.84], [0.95, 0.45], [1, 0]], RIDGE = [[-1, 0], [-0.52, 0.42], [0, 1], [0.52, 0.42], [1, 0]];
const HOT_PEGS = [[1.9, 1.5], [-1.9, 1.5], [-1.9, -1.5], [1.9, -1.5]];
const TENT_PEGS = [[0.7, 0.95], [-0.7, 0.95], [-0.62, -1.3], [0.62, -1.3]], TARP_PEGS = [[1, 1.3], [-1, 1.3], [-1, -1.3], [1, -1.3]];
const bagAt = (K, z, puff, c = RUST) => {          // a sleeping bag, its head at -z
  const n = 9, ring = i => { const u = i / n, w = 0.27 * Math.min(1, Math.sin(Math.min(1, u * 5) * 1.57)) * (u > 0.75 ? 1 - (u - 0.75) * 1.4 : 1), h = 0.05 + 0.15 * puff * Math.sin(Math.PI * Math.min(0.95, u + 0.12)); return [[-w, 0.03], [-w * 0.8, h * 0.75], [0, h * (i % 2 ? 1 : 0.88)], [w * 0.8, h * 0.75], [w, 0.03]].map(([x, y]) => [x, y, z - 0.85 + 1.7 * u]); };
  for (let i = 0; i < n; i++) { const A = ring(i), B = ring(i + 1); for (let j = 0; j < 4; j++) K.quad(A[j], A[j + 1], B[j + 1], B[j], i < 2 ? CREAM : (i % 2 ? c : 0xa84a24)); }
};
const bagAtX = (K, x, z) => bagAt({ quad: (a, b, c, d, e) => { const m = p => [p[0] + x, p[1] + 0.05, p[2]]; K.quad(m(a), m(b), m(c), m(d), e); } }, z, 1);
const DRAW = {
  tent(K, v) {
    const r = soft(v.roll), u = v.raise, f = 1.35, end = f - (f + 1.25) * r;
    if (r > 0.02) K.quad([0.64, 0.012, 0.8], [0.6, 0.012, end], [-0.6, 0.012, end], [-0.64, 0.012, 0.8], SHEET);
    loft(K, [[0.8, 0.64, 0.98, ARCH], [0.25, 0.68, 1.08, ARCH], [-0.45, 0.66, 0.98, ARCH], [-0.98, 0.58, 0.66, ARCH], [-1.27, 0.46, 0.1, ARCH]], r, u, f, (j, n, i) => j === 0 || j === n - 1 ? CREAM : i === 3 ? 0xc48f34 : GOLD);
    if (r > 0.3) {                                 // the porch: one side out to its point, the other rolled back and tied, and the dark of the inside
      const h = 0.98 * u, tip = [0, 0.02, 1.32], arch = ARCH.map(([a, b]) => [a * 0.64 * (1 + 0.3 * (1 - u)), Math.max(0.015, b * h), 0.8]), inside = ARCH.map(([a, b]) => [a * 0.6, Math.max(0.014, b * h * 0.97), 0.74]);
      if (u > 0.05) for (let i = 1; i < 5; i++) K.tri(inside[0], inside[i + 1], inside[i], DARK);
      for (let i = 0; i < 3; i++) K.tri(arch[i], tip, arch[i + 1], i ? GOLD : CREAM);
      for (let i = 3; i < 6; i++) K.rod(arch[i], arch[i + 1], 0.03, 0xc48f34, 5);
      if (u > 0.05) for (const [z, W, H] of [[0.25, 0.68, 1.08], [-0.45, 0.66, 0.98]]) for (let i = 0; i < 6; i++) K.rod([ARCH[i][0] * W * 1.015, ARCH[i][1] * H * u * 1.015, z], [ARCH[i + 1][0] * W * 1.015, ARCH[i + 1][1] * H * u * 1.015, z], 0.011, POLE, 4);
    }
    TENT_PEGS.forEach(([x, z], i) => { peg(K, x, z, soft(v.stake - i), v.roll >= 1); if (u > 0.4) K.rod([x, 0.05, z], [x * 0.85, 0.45 * u, z * 0.72], 0.005, CORD, 3); });
  },
  hot(K, v) {                                      // a wall tent: cream canvas, a dark skirt, the front tied back on a glowing stove, the pipe out through the roof
    const r = soft(v.roll), u = v.raise, H = 1.1 * u, R = 2 * u, W = 1.1, D = 1.35, z0 = D - 2 * D * r, C = 0xe9dfc4, C2 = 0xd8cba8, IN = 0xb9a57e, e2 = 0.25 * (1 - u);
    if (r > 0.02) K.quad([W, 0.012, D], [W, 0.012, z0], [-W, 0.012, z0], [-W, 0.012, D], 0x5a4b3a);
    if (r < 1) K.rod([-W, 0.2 - 0.13 * r, z0], [W, 0.2 - 0.13 * r, z0], 0.2 - 0.13 * r, C2, 9, 0.2 - 0.13 * r);
    if (r >= 1) {
      const sag = Math.max(0.03, H), top = Math.max(0.05, R);
      for (const e of [-1, 1]) {
        const w = W + e2; K.quad([e * w, 0.01, D], [e * w, 0.01, -D], [e * W, sag, -D], [e * W, sag, D], C); K.quad([e * (w + 0.01), 0.01, D], [e * (w + 0.01), 0.01, -D], [e * (w + 0.01), 0.16 * u + 0.01, -D], [e * (w + 0.01), 0.16 * u + 0.01, D], 0x6b5a44);
        K.quad([0, top, D + 0.2], [0, top, -D - 0.08], [e * (W + 0.14), sag - 0.08 * u, -D - 0.08], [e * (W + 0.14), sag - 0.08 * u, D + 0.2], e > 0 ? C : C2);
        K.quad([e * W, 0.01, D], [e * W, sag, D], [e * 0.16, 1.72 * u + 0.03, D], [e * 0.62, 0.01, D + 0.05], C); K.tri([e * W, sag, D], [0, top - 0.02, D], [e * 0.16, 1.72 * u + 0.03, D], C2);
        if (u > 0.4) { for (const z of [-D, 0, D]) K.rod([e * (W + 0.14), sag - 0.08, z], [e * (W + 0.8), 0.03, z * 1.12], 0.006, CORD, 3); K.rod([e * 0.4, 0.95 * u, D + 0.03], [e * 0.72, 0.95 * u, D + 0.03], 0.02, RUST, 5); }
      }
      K.quad([-W, 0.01, -D], [-W, sag, -D], [W, sag, -D], [W, 0.01, -D], IN); K.tri([-W, sag, -D], [0, top - 0.02, -D], [W, sag, -D], IN);
      if (u > 0.05) { K.rod([0, 0, D - 0.02], [0, R, D - 0.02], 0.028, BARK, 6); K.rod([0, R, D + 0.28], [0, R, -D - 0.16], 0.026, BARK, 6); }
    }
    if (u >= 1) {                                  // the stove on its legs, its door alight, and the pipe going up a length at a time
      const up = soft(v.pipe), sx = 0.42, sz = -0.6;
      K.box(sx, 0.42, sz, 0.42, 0.34, 0.6, 0x2c2f33); for (const a of [-0.16, 0.16]) for (const b of [-0.24, 0.24]) K.rod([sx + a, 0, sz + b], [sx + a, 0.26, sz + b], 0.016, 0x2c2f33, 4); K.box(sx, 0.42, sz + 0.305, 0.24, 0.16, 0.02, up > 0.9 ? 0xffa53a : 0x1a1b1d);
      if (up > 0) { K.rod([sx, 0.58, sz - 0.12], [sx, 0.58 + 1.85 * up, sz - 0.12], 0.055, 0x565c5e, 8, 0.055, true); if (up > 0.9) K.rod([sx, 2.43, sz - 0.12], [sx, 2.52, sz - 0.12], 0.1, 0x3a3e41, 8, 0.02, true); }
      K.box(-0.62, 0.05, -0.35, 0.62, 0.07, 1.8, PAD); bagAtX(K, -0.62, -0.35);
    }
    HOT_PEGS.forEach(([x, z], i) => peg(K, x, z, soft(v.stake - i), v.roll >= 1));
  },
  tarp(K, v) {
    const r = soft(v.roll), u = v.raise, st = [1.25, 0.6, 0, -0.6, -1.25].map((z, i) => [z, 0.95, 1.02 - [0, 0.07, 0.1, 0.07, 0][i], RIDGE]);
    if (r > 0.95) { K.box(0, 0.005, -0.05, 0.56, 0.03, 1.85, PAD); bagAt(K, -0.05, u); }
    loft(K, st, r, u, 1.25, j => j % 3 ? OLIVE : 0x6c7553);
    if (u > 0.05) for (const s of [1, -1]) { K.rod([0, 0, s * 1.27], [0.02, 1.08 * u, s * 1.27], 0.02, BARK, 6); K.rod([0, 1.03 * u, s * 1.27], [0, 0.02, s * 1.95], 0.005, CORD, 3); }
    TARP_PEGS.forEach(([x, z], i) => peg(K, x, z, soft(v.stake - i), v.roll >= 1));
  },
  bivy(K, v) {
    const r = soft(v.roll), u = v.raise;
    loft(K, [[1, 0.2, 0.1, ARCH], [0.4, 0.34, 0.22, ARCH], [-0.2, 0.36, 0.24, ARCH], [-0.7, 0.36, 0.5, ARCH], [-1.02, 0.28, 0.12, ARCH]], r, 0.35 + 0.65 * u, 1, (j, n, i) => i === 2 && j > 1 && j < n - 2 ? DARK : j % 5 ? 0x5a6840 : 0x4a5636);
    if (u > 0.05) for (let i = 0; i < 6; i++) K.rod([ARCH[i][0] * 0.37, ARCH[i][1] * 0.51 * u, -0.7], [ARCH[i + 1][0] * 0.37, ARCH[i + 1][1] * 0.51 * u, -0.7], 0.009, POLE, 4);
  },
  roll(K, v) {
    const r = soft(v.roll), z0 = 0.95 - 1.9 * r;
    if (r > 0.02) K.quad([0.3, 0.03, 0.95], [0.3, 0.03, z0], [-0.3, 0.03, z0], [-0.3, 0.03, 0.95], PAD);
    if (r < 1) K.rod([-0.3, 0.14 - 0.1 * r, z0], [0.3, 0.14 - 0.1 * r, z0], 0.14 - 0.09 * r, PAD, 9, 0.14 - 0.09 * r, RUST);
    if (r >= 1) bagAt(K, 0, 0.25 + 0.75 * soft(v.puff));
  },
  leaves(K, v) {
    const all = 330, n = Math.round(all * v.heap / 3), c = [0xa8652c, 0x8a4f24, 0xc08a3a, 0x74502c];
    for (let i = 0; i < n; i++) {
      const t = rnd(i) * 6.28, q = Math.sqrt(rnd(i + 500)), x = Math.sin(t) * q * 0.55, z = Math.cos(t) * q * 1.1, y = 0.012 + 0.11 * (1 - q * q) * rnd(i + 900), s = 0.04 + 0.04 * rnd(i + 1300), w = rnd(i + 1700) * 6.28, lift = (rnd(i + 2100) - 0.5) * 0.06;
      const p = (a, b, h) => [x + (a * Math.cos(w) - b * Math.sin(w)) * s, y + h, z + (a * Math.sin(w) + b * Math.cos(w)) * s];
      K.tri(p(-1, 0, 0), p(0, 0.6, lift), p(1, 0, 0), c[i % 4]); K.tri(p(-1, 0, 0), p(1, 0, 0), p(0, -0.6, -lift * 0.3), c[i % 4]);
    }
  },
  fire(K, v) {
    const n = v.stones * 9;
    for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628, r = 0.5 * Math.min(1, v.stones * 2); K.tri([0, 0.02, 0], [Math.sin(b) * r, 0.015, Math.cos(b) * r], [Math.sin(a) * r, 0.015, Math.cos(a) * r], 0x2b2622); }
    for (let i = 0; i < Math.ceil(n); i++) { const u = soft(n - i), a = i * 0.698; K.stone(Math.sin(a) * 0.6, 0.05 + 0.35 * (1 - u), Math.cos(a) * 0.6, 0.13 + (i % 3) * 0.02, i, [0x8a877f, 0x6f6c66, 0x9b978d][i % 3]); }
    for (let i = 0; i < 6; i++) { const u = soft(v.sticks - Math.floor(i / 2)); if (u <= 0) continue; const a = i * 2.35 + 0.4, c = Math.sin(a), s = Math.cos(a); K.rod([c * 0.27, 0.02 + 0.3 * (1 - u), s * 0.27], [-c * 0.05, 0.4 + 0.3 * (1 - u), -s * 0.05], 0.032, i % 2 ? 0x6b4a2f : 0x59402a, 5, 0.022, 0xc9a87a); }
  },
  log(K, v) { const u = soft(v.drop), y = 0.17 + 0.3 * (1 - u); K.rod([-0.72, y, 0], [0.72, y, 0], 0.17, BARK, 9, 0.16, 0xc9a87a); K.rod([0.3, y + 0.08, -0.1], [0.38, y + 0.2, -0.22], 0.035, 0x5c3f28, 5, 0.028, 0xc9a87a); },
  blanket(K, v) {                                  // shaken out from your hands: a wave runs down it as it falls open
    const u = v.shake, W = 8, L = 10, open = soft(u * 1.25), fall = 1 - soft(u), c = [[0xb23a2e, 0xe8dcc0], [0x2f6470, 0xb23a2e]];
    const p = (i, j) => { const x = (i / W - 0.5) * 1.55 * (0.45 + 0.55 * open), k = j / L, wave = Math.sin(k * 7 - u * 9); return [x, 0.018 + 0.012 * rnd(i * 7 + j) + fall * (0.55 * k * (1.4 - k) + 0.12 * wave * k + 0.45 * (1 - k)), 0.95 - 1.9 * k * (0.25 + 0.75 * open)]; };
    for (let i = 0; i < W; i++) for (let j = 0; j < L; j++) K.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), i === 0 || j === 0 || i === W - 1 || j === L - 1 ? 0xe8dcc0 : c[(i >> 1) % 2][(j >> 1) % 2]);
  },
  lantern(K) {
    K.rod([0, 0, 0], [0, 0.05, 0], 0.075, 0x2f4a43, 8, 0.065, true); K.rod([0, 0.05, 0], [0, 0.17, 0], 0.042, 0xf2dfae, 8, 0.05); K.rod([0, 0.17, 0], [0, 0.23, 0], 0.062, 0x2f4a43, 8, 0.028, true);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; K.rod([Math.sin(a) * 0.062, 0.05, Math.cos(a) * 0.062], [Math.sin(a) * 0.058, 0.17, Math.cos(a) * 0.058], 0.006, 0x24382f, 3); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, b = (i + 1) / 6 * Math.PI; K.rod([Math.cos(a) * 0.07, 0.19 + Math.sin(a) * 0.13, 0], [Math.cos(b) * 0.07, 0.19 + Math.sin(b) * 0.13, 0], 0.005, 0x9aa0a6, 3); }
  },
  candle(K) {                                      // a slim brass tube with three windows and a small hood
    K.rod([0, 0, 0], [0, 0.045, 0], 0.036, 0xb98a35, 9, 0.036, true); K.rod([0, 0.045, 0], [0, 0.125, 0], 0.03, 0xf2dfae, 9, 0.03); K.rod([0, 0.125, 0], [0, 0.15, 0], 0.04, 0xb98a35, 9, 0.018, true);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; K.rod([Math.sin(a) * 0.036, 0.04, Math.cos(a) * 0.036], [Math.sin(a) * 0.036, 0.13, Math.cos(a) * 0.036], 0.004, 0x9a7029, 3); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI, b = (i + 1) / 5 * Math.PI; K.rod([Math.cos(a) * 0.03, 0.145 + Math.sin(a) * 0.05, 0], [Math.cos(b) * 0.03, 0.145 + Math.sin(b) * 0.05, 0], 0.003, 0xb98a35, 3); }
  },
  gaslamp(K, v) {                                  // a red tank with its pump, tall glass, a wide enamel hood; the pump goes in and out as you pump it
    const out = v.pump > 0 && v.pump < 3 ? 0.05 * Math.abs(Math.sin(v.pump * Math.PI)) : 0;
    K.rod([0, 0, 0], [0, 0.09, 0], 0.09, 0xa3261f, 12, 0.085, true); K.rod([0, 0.09, 0], [0, 0.12, 0], 0.05, 0xb9bec4, 10, 0.055, true); K.rod([0.07, 0.07, 0.03], [0.105 + out, 0.085 + out * 0.4, 0.045], 0.011, 0xd8dde2, 6, 0.011, true);
    K.rod([0, 0.12, 0], [0, 0.27, 0], 0.055, 0xf7f1dc, 12, 0.055); K.rod([0, 0.27, 0], [0, 0.3, 0], 0.105, 0x2c5a45, 12, 0.06, true); K.rod([0, 0.3, 0], [0, 0.325, 0], 0.03, 0xb9bec4, 8, 0.02, true);
    for (let i = 0; i < 4; i++) { const a = i * 1.571; K.rod([Math.sin(a) * 0.06, 0.12, Math.cos(a) * 0.06], [Math.sin(a) * 0.06, 0.275, Math.cos(a) * 0.06], 0.004, 0x8d9399, 3); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI, b = (i + 1) / 7 * Math.PI; K.rod([Math.cos(a) * 0.1, 0.28 + Math.sin(a) * 0.13, 0], [Math.cos(b) * 0.1, 0.28 + Math.sin(b) * 0.13, 0], 0.004, 0x8d9399, 3); }
  },
  string(K, v) {                                   // two peeled poles and the cord between them, let out from the first
    const up = i => soft(v.poles - i), out = soft(v.hang);
    for (const i of [0, 1]) { const s = i ? 1 : -1, u = up(i); if (u > 0) { K.rod([s * 1.25, -0.05, 0], [s * 1.31, 0.3 + 1.95 * u, 0], 0.022, 0xa98757, 6, 0.015, 0xd9c29a); } }
    if (v.hang <= 0) return;
    const n = 18, p = i => stringAt(i / n * out);
    for (let i = 0; i < n; i++) K.rod(p(i), p(i + 1), 0.005, 0x24282b, 3);
    BULBS.forEach(u => { if (u <= out) { const [x, y, z] = stringAt(u); K.rod([x, y - 0.035, z], [x, y, z], 0.011, 0x24282b, 5); } });
  },
  chair(K, v, state) {                             // folded into a stick, then snapped open
    const C = CHAIRS[camp(state).chair] ?? CHAIRS.helinox, u = soft(v.open), h = mix(0.55, C.seat, u), w = mix(0.05, 0.24, u), d = mix(0.05, 0.2, u), low = C.seat < 0.12;
    if (low) { K.box(0, 0.012, 0, 2 * w, 0.045, 0.42 * mix(0.3, 1, u), C.color); K.quad([-w, 0.05, -0.2], [w, 0.05, -0.2], [w, 0.05 + 0.45 * u, -0.2 - 0.14 * u], [-w, 0.05 + 0.45 * u, -0.2 - 0.14 * u], C.color); return; }
    if (C.rocks) {                                 // opened out: runners, legs, a woven seat and back
      const cord = 0xe2cfa4, back = -d - 0.17 * u;
      for (const s of [-1, 1]) {
        let was = null; for (const z of [-0.46, -0.24, 0, 0.24, 0.42]) { const at = [s * w, 0.018 + z * z * 0.42, z * mix(0.3, 1, u)]; if (was) K.rod(was, at, 0.014, C.color, 5); was = at; }
        K.rod([s * w, 0.04, d], [s * w, h + 0.2, d], 0.014, C.color, 5); K.rod([s * w, 0.04, -d], [s * w, h + 0.62, back], 0.014, C.color, 5); K.rod([s * w, h + 0.2, d], [s * w, h + 0.21, -d - 0.05 * u], 0.018, C.color, 5);
      }
      K.quad([-w, h, -d], [-w, h, d], [w, h, d], [w, h, -d], cord); K.quad([-w, h + 0.08, -d - 0.03 * u], [w, h + 0.08, -d - 0.03 * u], [w, h + 0.58, back], [-w, h + 0.58, back], cord);
      return;
    }
    K.quad([-w, h, -d], [-w, h + 0.03, d], [w, h + 0.03, d], [w, h, -d], C.color); K.quad([-w, h, -d], [w, h, -d], [w * 0.92, h + 0.44, -d - 0.13 * u], [-w * 0.92, h + 0.44, -d - 0.13 * u], C.color);
    for (const s of [-1, 1]) { K.rod([s * w * 1.1, 0, d + 0.07 * u], [s * w, h, -d], 0.01, POLE, 4); K.rod([s * w * 1.1, 0, -d - 0.07 * u], [s * w, h + 0.03, d], 0.01, POLE, 4); K.rod([s * w, h, -d], [s * w * 0.92, h + 0.45, -d - 0.13 * u], 0.01, POLE, 4); }
  },
};
// Where you stand to a step, and where your hands are at it: in the piece's own frame. stand: [x, z], face: [x, z] looked at; down: on one knee;
// hands(u): the right and the left, [x, y, z]. Without a line here you do it from where you are.
const AT = {
  'tent.roll': { stand: [0, 1.95], face: [0, 0], down: 0.9, hands: u => { const z = Math.max(1.0, 1.35 - 2.6 * u); return [[0.2, 0.16, z], [-0.2, 0.16, z]]; } },
  'tent.stake': { stand: i => [TENT_PEGS[i][0] * 1.55, TENT_PEGS[i][1] + Math.sign(TENT_PEGS[i][1]) * 0.38], face: i => TENT_PEGS[i] },
  'tent.raise': { stand: [1.22, 0.45], face: [0, 0.3], hands: u => [[0.72 - 0.2 * u, 0.14 + 0.82 * u, 0.62], [0.72 - 0.2 * u, 0.14 + 0.82 * u, 0.2]], lean: u => 0.75 * (1 - u) + 0.12 },
  'hot.roll': { stand: [0, 2.05], face: [0, 0], down: 0.9, hands: u => { const z = Math.max(1.1, 1.45 - 2.6 * u); return [[0.3, 0.18, z], [-0.3, 0.18, z]]; } },
  'hot.stake': { stand: i => [HOT_PEGS[i][0] * 1.2, HOT_PEGS[i][1] + Math.sign(HOT_PEGS[i][1]) * 0.3], face: i => HOT_PEGS[i] },
  'hot.raise': { stand: [0.15, 1.95], face: [0, 0], hands: u => [[0.1, 0.2 + 1.2 * u, 1.45], [-0.06, 0.12 + 1 * u, 1.45]], lean: u => 0.75 * (1 - u) + 0.08 },
  'tarp.roll': { stand: [0, 1.85], face: [0, 0], down: 0.9, hands: u => { const z = Math.max(0.95, 1.25 - 2.5 * u); return [[0.2, 0.16, z], [-0.2, 0.16, z]]; } },
  'tarp.stake': { stand: i => [TARP_PEGS[i][0] * 1.35, TARP_PEGS[i][1] + Math.sign(TARP_PEGS[i][1]) * 0.35], face: i => TARP_PEGS[i] },
  'tarp.raise': { stand: [0.12, 1.85], face: [0, 0], hands: u => [[0.08, 0.2 + 0.8 * u, 1.36], [-0.06, 0.12 + 0.62 * u, 1.36]], lean: u => 0.75 * (1 - u) + 0.1 },
  'bivy.roll': { stand: [0, 1.55], face: [0, 0], down: 0.9, hands: u => { const z = Math.max(0.65, 1 - 1.9 * u); return [[0.15, 0.14, z], [-0.15, 0.14, z]]; } },
  'bivy.raise': { stand: [0.9, -0.7], face: [0, -0.7], down: 0.85, hands: u => [[0.3, 0.12 + 0.34 * u, -0.55], [0.3, 0.12 + 0.34 * u, -0.85]] },
  'roll.roll': { stand: [0, 1.5], face: [0, 0], down: 0.9, hands: u => { const z = Math.max(0.65, 0.95 - 1.9 * u); return [[0.15, 0.14, z], [-0.15, 0.14, z]]; } },
  'fire.stones': { from: 1.12, down: 1, hands: (u, me) => { const a = Math.atan2(me[0], me[1]), s = Math.sin(u * 28) * 0.3, y = 0.12 + 0.1 * Math.abs(Math.sin(u * 28)); return [[Math.sin(a + 0.35 + s) * 0.62, y, Math.cos(a + 0.35 + s) * 0.62], [Math.sin(a - 0.35 + s) * 0.62, y, Math.cos(a - 0.35 + s) * 0.62]]; } },
  'blanket.shake': { stand: [0, 1.4], face: [0, 0], swing: true },
};

const isTent = l => l === 'tent' || l === 'hot';
// kit: what activities.js lends (see where it calls this).
export function createPitching(kit) {
  const { scene, state, map, sound, toast, save, me, walker, bod, ground } = kit;
  const mat = () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
  const clothMat = mat(), tentMat = mat(); tentMat.emissive.setHex(0x000000);
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xbfe8c8, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const UP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion();
  // Stood on the ground as it leans there.
  const setOn = (o, l, x, z, a) => { const g = lie(l, x, z, a); o.position.set(x, Math.max(g.y, ground(x, z) - 0.06), z); o.quaternion.setFromUnitVectors(UP, N.set(-g.gx, 1, -g.gz).normalize()).multiply(Q.setFromAxisAngle(UP, a)); };
  const shape = (l, t, geo = null) => { const K = new Shape(); DRAW[l](K, progress(l, t), state); return K.into(geo); };
  const full = l => stepsOf(l).length;

  // ---- What stands ----
  const things = [];                                // { p (in the save), l, mesh, t (drawn so far, steps), was, out }
  function add(p) {
    const l = p.s ?? p.k, mesh = new THREE.Mesh(shape(l, p.n), isTent(l) ? tentMat : clothMat);
    mesh.castShadow = l !== 'blanket' && l !== 'leaves'; mesh.receiveShadow = !isTent(l) && l !== 'tarp';
    setOn(mesh, l, p.x, p.z, p.a); scene.add(forFriends(mesh));
    const T = { p, l, mesh, t: p.n, was: p.n };
    if (p.k === 'lantern' || p.k === 'string') T.lit = glowOf(mesh, l);
    things.push(T);
    return T;
  }
  function drop(T) { const i = things.indexOf(T); if (i >= 0) things.splice(i, 1); scene.remove(T.mesh); T.mesh.geometry.dispose(); }
  // A lantern's flame, and the gold it lays on the ground round it by night.
  // It shows as the whole glass alight, a sleeve just over it (until 2026-12-28 a flame inside, which the glass hid).
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc35a });
  const GLASS = { lantern: [0.0515, 0.0435, 0.05, 0.17, 0xffcf7e], candle: [0.0315, 0.0315, 0.045, 0.125, 0xffbe62], gaslamp: [0.0565, 0.0565, 0.121, 0.269, 0xfff1cf] }, glass = {};
  const glassOf = l => glass[l] ??= (() => { const [a, b, lo, hi, c] = GLASS[l]; return [new THREE.CylinderGeometry(a, b, hi - lo, 12, 1, true).translate(0, (lo + hi) / 2, 0), new THREE.MeshBasicMaterial({ color: c })]; })();
  const poolGeo = (() => { const g = new THREE.BufferGeometry(), P = [], C = []; const R = [[0, 1], [0.35, 0.55], [0.9, 0.18], [1.9, 0]]; for (let i = 0; i < 24; i++) for (let r = 0; r < 3; r++) { const [a, b] = [i / 24 * 6.2832, (i + 1) / 24 * 6.2832], v = (q, k) => { P.push(Math.sin(q) * R[k][0], 0, Math.cos(q) * R[k][0]); C.push(R[k][1], R[k][1] * 0.42, R[k][1] * 0.09); }; v(a, r); v(a, r + 1); v(b, r + 1); v(a, r); v(b, r + 1); v(b, r); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; })();
  const poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  let bulbGeo = null;                               // all nine as one, made when somebody hangs some
  const bulbsOf = () => bulbGeo ??= (() => { const P = []; for (const u of BULBS) { const g = new THREE.OctahedronGeometry(0.034, 1).translate(...stringAt(u)).translate(0, -0.06, 0); P.push(...g.attributes.position.array); g.dispose(); } return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); })();
  function glowOf(mesh, l) {
    const f = l === 'string' ? new THREE.Mesh(bulbsOf(), bulbMat) : new THREE.Mesh(...glassOf(l)), g = new THREE.Mesh(poolGeo, poolMat);
    g.position.y = 0.035; g.scale.set(...(l === 'string' ? [1.5, 1, 0.9] : [LAMPS[l].reach, 1, LAMPS[l].reach]));
    mesh.add(f, g); return { f, g, still: l === 'string' || l === 'gaslamp', up: l === 'string' ? 1.9 : 0.3, k: l === 'string' ? 0.34 : 0.2 * LAMPS[l].reach };
  }
  const pieces = () => things.filter(T => !T.out).map(T => T.p);
  for (const p of standing(state, map)?.pieces ?? []) add(p);

  // ---- Setting up ----
  const S = { k: null, l: null, carry: null, turn: null, x: 0, z: 0, a: 0, why: '', T: null, u: 0, busy: 0, auto: false, press: true, off: 0, sel: null };
  const ghost = new THREE.Mesh(new THREE.BufferGeometry(), ghostMat); ghost.visible = false; ghost.renderOrder = 2; scene.add(ghost);
  let ghostOf = '';
  const el = document.createElement('div');
  el.id = 'pitchbar'; el.className = 'foot-ui';
  Object.assign(el.style, { position: 'fixed', left: '50%', bottom: '18px', transform: 'translateX(-50%)', display: 'none', gap: '6px', padding: '6px', borderRadius: '12px', background: 'rgba(20,20,22,.82)', zIndex: 21, font: '600 11px system-ui, sans-serif', color: '#fff', touchAction: 'manipulation' });
  document.body.append(el);
  let tapped = null, html = '';
  el.addEventListener('pointerup', e => { const t = e.target.closest?.('[data-k]'); if (t) tapped = t.dataset.k; });
  const PACK = 'pack', tiles = () => [...kinds(state), ...(things.length ? [PACK] : [])];
  function bar() {
    const now = tiles().map(k => { const n = k === PACK ? 1 : left(state, k, pieces()) + (S.carry?.k === k ? 1 : 0), on = k === S.k;
      return `<div data-k="${k}" style="width:54px;height:54px;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;opacity:${n ? 1 : 0.35};background:${on ? '#4a3f12' : '#2b2b30'};border:2px solid ${on ? '#facc15' : '#45454c'}"><div style="font-size:24px;line-height:1">${k === PACK ? '🎒' : PIECES[k].icon}</div><div style="margin-top:3px;white-space:nowrap;font-size:9.5px">${k === PACK ? 'Pack up' : k === 'bed' ? nameOf(k, state).replace(/^(Sleeping|Bed of) /, '') : k === 'chair' ? 'Chair' : nameOf(k, state)}</div></div>`; }).join('');
    if (now !== html) el.innerHTML = html = now;
    if (el.style.display !== 'flex') el.style.display = 'flex';
  }
  const pick = (k, carry = null) => { S.k = k; S.carry = carry; S.turn = carry && things.length ? carry.a : null; };
  // on: something half up to go on with (what near() gave), or nothing.
  function start(on = null) {
    Object.assign(S, { T: null, auto: false, press: true, off: 0, busy: 0 });
    pick(nextUp(state, pieces()) ?? PACK);
    if (on) work(on);
  }
  function stop() {
    if (S.T) { save(); S.T = null; }
    if (S.carry) { putBack(); }
    ghost.visible = false; el.style.display = 'none'; bod.crouch = 0; kit.meDo.brew = null;
  }
  // Something picked up and never put down again goes back where it was.
  function putBack() { const c = S.carry; if (!c) return; S.carry = null; Object.assign(putDown(state, map, c.k, c.x, c.z, c.a, c.n), c.s ? { s: c.s } : {}); add(camp(state).pitched.pieces.at(-1)); save(); }
  function lift(T) { if (T.p.k === 'fire') kit.putOut(T.p); if (S.carry) putBack(); const c = { ...T.p }; takeUp(state, T.p); drop(T); pick(c.k, c); sound.footstep?.('grass', false); }
  function put() {
    if (S.k === PACK) { packUp(); return; }
    if (S.why) { toast(`${S.why}.`, 2); return; }
    const c = S.carry, p = putDown(state, map, S.k, S.x, S.z, S.a, c ? c.n : 0);
    if (c?.s) p.s = c.s;
    S.carry = null;
    for (const T of things.filter(T => !camp(state).pitched.pieces.includes(T.p))) drop(T);     // a camp left on another island is gone from the save; nothing of it is here
    const T = add(p);
    save();
    sound.thunk?.(); kit.buzz(0.15, 0.25, 60);
    if (done(p)) { T.settle = 1; pick(nextUp(state, pieces(), S.k) ?? PACK); } else work(T);
  }
  function work(T) { Object.assign(S, { T, u: 0, busy: 0, auto: false, press: true, off: 0, at: -1 }); ghost.visible = false; }
  function packUp() {
    if (!things.length) return;
    if (things.some(T => T.p.k === 'fire')) kit.putOut(things.find(T => T.p.k === 'fire').p);
    strike(state); S.carry = null;
    for (const T of things) T.out = 1;
    sound.zip?.(); save();
    toast('Camp packed up. Leave no trace.', 3);
    kit.finish();
  }
  // The step under your hands: you go to where it is done from, and face it.
  function goTo(T, s) {
    const A = AT[`${T.l}.${s.id}`], p = me.position, q = T.p, mine = [p.x - q.x, p.z - q.z], d = Math.hypot(...mine) || 1;
    let to, face = [q.x, q.z];
    if (A?.stand) { const st = typeof A.stand === 'function' ? A.stand(s.of) : A.stand, f = typeof A.face === 'function' ? A.face(s.of) : A.face; to = at(q, ...st); face = at(q, ...f); }
    else { const r = A?.from ?? Math.max(...look(q).round.map(c => Math.hypot(c[0], c[1]) + c[2])) + 0.42; to = [q.x + mine[0] / d * r, q.z + mine[1] / d * r]; }
    const y = ground(...to), clear = !kit.blocked(to[0], to[1], y) && Math.abs(y - p.y) < 1.2, go = clear && Math.hypot(to[0] - p.x, to[1] - p.z) > 0.12;
    const [x, z] = go ? to : [p.x, p.z], yaw = Math.atan2(face[0] - x, face[1] - z);
    if (go || Math.abs(near(yaw - me.rotation.y)) > 0.2) kit.fromHere();
    if (go && kit.fp()) kit.glide(0.45);
    p.set(x, ground(x, z), z); me.rotation.y = yaw;
    Object.assign(walker(), { x, y: p.y, z, vx: 0, vz: 0, speed: 0, up: 0 });
    S.face = yaw; S.busy = go && !kit.fp() ? 0.3 : 0.1;
  }
  function finished(T) {
    S.T = null; S.next = false;
    if (T.p.k === 'fire') kit.kindle(T.p);
    if (T.p.k === 'bed') { sound.zip?.(); kit.bedUp(T); }
    pick(nextUp(state, pieces(), T.p.k) ?? PACK);
    if (S.k === PACK) toast('That’s camp.', 3);
    save();
  }
  function workFrame(dt, aim, held, pressed) {
    const T = S.T, all = stepsOf(T.l), n = T.p.n, s = all[n];
    if (S.at !== n) { S.at = n; S.u = S.auto ? 0 : S.u; goTo(T, s); S.u = 0; S.moved = false; }
    const id = `${T.l}.${s.id}`, A = AT[id];
    // Walk off and it is left as it stands: walk back up to it and go on.
    S.off = Math.hypot(aim.x, aim.y) > 0.5 ? S.off + dt : 0;
    if (S.off > 0.18 || (aim.jump && !kit.mode().wasJump)) { S.T = null; S.next = false; kit.meDo.brew = null; pick(nextUp(state, pieces()) ?? PACK); save(); return; }
    if (S.auto) { held = true; pressed = !S.moved; }
    // A press while you are still walking round to the next stake, or bent over this one, is kept for it: a quick thumb never loses one.
    if (s.how === 'hold') S.next = false; else if (pressed && (S.busy || S.moved)) S.next = !S.auto;
    S.busy = Math.max(0, S.busy - dt);
    if (s.how === 'hold') {
      const was = S.u;
      if (held && !S.busy) S.u = Math.min(1, S.u + dt / s.secs); else if (s.id === 'raise') S.u = Math.max(0, S.u - dt * 0.55);
      if (S.u > was && Math.floor(S.u * 9) !== Math.floor(was * 9)) { if (s.id === 'stones') sound.clank?.(); else sound.footstep?.('grass', false); kit.buzz(0.05, 0.16, 40); }
    } else if (S.moved) S.u = Math.min(1, S.u + dt / s.secs);
    else if ((pressed || S.next) && !S.busy) {
      S.moved = 'going'; S.next = false;
      const thud = () => { S.moved = true; if (s.id === 'stake' || s.id === 'drop') sound.thunk?.(); else if (s.id === 'sticks') sound.chop?.(); else if (s.id === 'light') sound.lighter?.(); else sound.zip?.(); kit.buzz(0.3, 0.3, 70); };
      if (A?.swing || T.l === 'fire' && s.id === 'light') thud(); else kit.reachDown(thud);
    }
    if (S.moved === 'going') S.u = 0;
    T.t = n + S.u;
    if (S.u >= 1) { T.p.n = n + 1; S.press = true; if (T.p.n >= all.length) finished(T); }
    // The hands on it.
    const h = A?.hands && s.how === 'hold';
    bod.crouch = mix(bod.crouch || 0, h ? A.down ?? 0 : 0, 1 - Math.exp(-9 * dt));
    if (h || A?.swing) {
      const p = me.position, q = T.p, c = Math.cos(q.a), sn = Math.sin(q.a), dx = p.x - q.x, dz = p.z - q.z, mine = [dx * c - dz * sn, dx * sn + dz * c];
      const [R, L] = h ? A.hands(S.u, mine) : (() => { const y = 0.95 + 0.35 * Math.sin(Math.PI * Math.min(1, S.u * 1.6)) - 0.3 * S.u; return [[0.42, y, 0.95], [-0.42, y, 0.95]]; })();
      me.updateMatrixWorld(); T.mesh.updateMatrixWorld();
      const pts = [R, L].map(v => me.worldToLocal(T.mesh.localToWorld(new THREE.Vector3(...v)))).sort((a, b) => b.x - a.x), w = Math.min(1, (hands[1].w || 0) + dt * 5);   // the left is the one on +x
      hands[1].at.copy(pts[0]); hands[-1].at.copy(pts[1]); hands[1].w = hands[-1].w = w; hands.lean = h && A.lean ? A.lean(S.u) : 0;
      kit.meDo.brew = hands;
    } else { kit.meDo.brew = null; hands[1].w = hands[-1].w = 0; }
  }
  const hands = { lean: 0, 1: { at: new THREE.Vector3(), w: 0 }, [-1]: { at: new THREE.Vector3(), w: 0 } };
  // The ghost ahead of you: where it would go, its front toward the fire if there is one and toward you if not, until you turn it yourself.
  function aimGhost(dt, turn) {
    const none = S.k === PACK || !S.k || (!S.carry && left(state, S.k, pieces()) <= 0);
    ghost.visible = !none;
    if (none) { S.why = S.k === PACK ? '' : 'none'; return; }
    const l = S.carry?.s ?? lookOf(S.k, state), reach = Math.max(...LOOKS[l].half) + 1.05, yaw = kit.yaw(), p = me.position;
    S.l = l; S.x = p.x + Math.sin(yaw) * reach; S.z = p.z + Math.cos(yaw) * reach;
    const others = pieces(), want = S.turn ?? (S.k === 'fire' || S.k === 'lantern' || S.k === 'string' ? yaw + Math.PI : faceFire(S.x, S.z, others) ?? yaw + Math.PI);
    if (turn) S.turn = near((S.turn ?? S.a) + turn * 1.7 * dt);
    S.a = turn ? S.turn : S.a + near(want - S.a) * (1 - Math.exp(-14 * dt));
    S.why = fits(state, S.k, S.x, S.z, S.a, others);
    if (ghostOf !== l) { ghostOf = l; ghost.geometry.dispose(); ghost.geometry = shape(l, full(l)); }
    setOn(ghost, l, S.x, S.z, S.a); ghost.position.y += 0.015;
    ghostMat.color.setHex(S.why ? 0xe07a5a : 0xcdeed3); ghostMat.opacity = S.why ? 0.3 : 0.45;
  }
  // The piece at your feet, to pick up again.
  const byMe = () => { const p = me.position; let best = null, d = 1.25; for (const T of things) { if (T.out) continue; const e = Math.min(...look(T.p).round.map(([x, z, r]) => { const q = at(T.p, x, z); return Math.hypot(q[0] - p.x, q[1] - p.z) - r; })); if (e < d) { d = e; best = T; } } return best && { T: best, d }; };
  function frame(dt, aim) {
    const M = kit.mode(), X = kit.words(aim), b = s => `<b style="color:#facc15">${s}</b>`;
    const mouse = kit.mouse(), use = !!(aim.r2 || mouse || aim.use), press = S.press || kit.waits(dt), usePress = use && !S.was && !press, act = aim.act && !S.wasAct && !press, skip = !!(aim.r1 || aim.put), skipped = skip && !S.wasSkip && !press;
    if (!use && !aim.act) S.press = false;
    if (S.T) {
      kit.look(aim, dt);
      const n = S.T.l, s = stepsOf(n)[S.T.p.n];
      if (skipped) S.auto = true;
      kit.still();
      workFrame(dt, aim, use || aim.act, usePress || act);
      if (kit.fp() && S.T && kit.idle() > 0.1) kit.turnTo(S.face, -0.62, dt);
      kit.view(dt);
      if (S.T) kit.chip(S.auto ? 'Going up by itself' : `${b(X.use)} ${s.how === 'hold' ? `held: ${s.say.toLowerCase()}` : `${s.say}${s.n > 1 ? ` · ${s.of + 1} of ${s.n}` : ''}`} &nbsp;·&nbsp; ${b(X.skip)} the rest by itself`);
    } else {
      const flick = kit.flick(aim), list = tiles(), i = list.indexOf(S.k);
      if (flick.step || tapped || flick.tap != null) { const k = tapped ?? (flick.tap != null ? list[flick.tap] : list[(i + flick.step + list.length) % list.length]); tapped = null; if (k && k !== S.k && list.includes(k)) { if (S.carry) putBack(); pick(k); sound.click?.(); } }
      kit.walk(dt, aim);
      bod.crouch = mix(bod.crouch || 0, 0, 1 - Math.exp(-9 * dt)); kit.meDo.brew = null;
      kit.view(dt);
      const turn = aim.pad ? (aim.tilt > 0) - (aim.tilt < 0) : (aim.side < 0) - (aim.side > 0);
      aimGhost(dt, turn);
      const by = !S.carry && byMe(), T = by?.T, half = T && !done(T.p), what = T && nameOf(T.p.k, state, T.p.s).toLowerCase();
      if (act && T) { if (half) work(T); else lift(T); }
      else if ((usePress || act) && !(S.why === 'none')) put();
      if (S.T || kit.mode() !== M || !M.pitch) { /* on to the next thing already */ }
      else kit.chip([S.k === PACK ? `${b(X.use)} Pack it all up` : S.why === 'none' ? `${b(X.pick)} something else` : S.why ? `<span style="color:#f0a58c">${S.why}</span>` : `${b(X.use)} Put the ${nameOf(S.k, state, S.carry?.s).toLowerCase()} here`,
        T && `${b(X.act)} ${half ? `Go on with the ${what}` : `Move the ${what}`}`, S.k !== PACK && S.why !== 'none' && X.turn && `${b(X.turn)} Turn it`, X.done && `${b(X.done)} Done`].filter(Boolean).join(' &nbsp;·&nbsp; '));
      if (M.pitch) bar();
    }
    if (S.T) el.style.display = 'none';
    S.was = use; S.wasAct = aim.act; S.wasSkip = skip;
    Object.assign(M, { wasJump: !!aim.jump, wasCall: !!aim.bike, wasR2: aim.r2, wasR3: aim.r3, wasMouse: mouse, wasUse: aim.use, r1T: Infinity, asked: false });
  }

  // ---- Every frame, wherever you are: what is going up or coming down, the lanterns, the glow in the tent. ----
  let flick = 0;
  function tick(dt, night) {
    if (!things.length) return;
    flick += dt;
    for (const T of [...things]) {
      if (T.out) { T.out -= dt / 0.8; T.t = Math.max(0, full(T.l) * soft(T.out)); T.mesh.scale.setScalar(Math.max(0.05, soft(T.out * 2.5))); if (T.out <= 0) { drop(T); continue; } }
      else if (T !== S.T && T.t < T.p.n) T.t = Math.min(T.p.n, T.t + dt * 4);
      if (T.settle > 0) { T.settle = Math.max(0, T.settle - dt / 0.35); T.mesh.scale.y = 1 - 0.14 * Math.sin(Math.PI * T.settle) * T.settle; }
      if (Math.abs(T.t - T.was) > 1e-4) { T.was = T.t; shape(T.l, T.t, T.mesh.geometry); }
      if (T.lit) { const on = T.t >= full(T.l) && !T.p.off; T.lit.f.visible = on; T.lit.g.visible = on && night > 0.02; }
    }
    poolMat.opacity = 0.5 * night * (0.94 + 0.06 * Math.sin(flick * 5.3));
    const tent = things.find(T => isTent(T.l) && done(T.p)), lamp = tent && things.some(T => T.lit?.f.visible && Math.hypot(T.p.x - tent.p.x, T.p.z - tent.p.z) < 2.4);
    glowing += ((inside ? 0.42 : lamp ? 0.12 : tent?.l === 'hot' ? 0.13 : 0) * night - glowing) * (1 - Math.exp(-2.5 * dt));
    tentMat.emissive.setRGB(glowing, glowing * 0.52, glowing * 0.14);
  }
  let glowing = 0, inside = false;

  // A shelter for a night (activities.js, startCamp): the same shapes, put up while you watch. raise(): from the bundle again.
  function shelter(l) {
    const g = new THREE.Group(), mesh = new THREE.Mesh(shape(l, full(l)), isTent(l) ? tentMat : clothMat);
    let t = full(l); mesh.castShadow = true; g.add(mesh);
    g.userData.raise = () => { t = 0; shape(l, 0, mesh.geometry); };
    g.userData.lie = (x, z, a) => setOn(g, l, x, z, a);
    g.userData.tick = dt => { if (t < full(l)) { t = Math.min(full(l), t + dt * full(l) / 1.9); shape(l, t, mesh.geometry); } };
    g.userData.up = () => t >= full(l);
    return g;
  }

  return {
    S, start, stop, frame, tick, pieces, packUp, shelter, things,
    glow(on) { inside = on; },
    // A bed that is hidden while you lie in the one the night draws (activities.js).
    hide(p, on) { const T = things.find(T => T.p === p); if (T) { T.hidden = on; T.mesh.visible = !on; } },
    bed: () => things.find(T => T.p.k === 'bed' && !T.out && done(T.p))?.p ?? null,
    fire: () => things.find(T => T.p.k === 'fire' && !T.out && done(T.p))?.p ?? null,
    seats: () => pieces().filter(done).flatMap(p => seatsOf(state, p, pieces())),
    // The middle of the camp, for the map; or null.
    where: () => { const p = pieces()[0]; return p ? { x: p.x, z: p.z } : null; },
    lamps: () => things.filter(T => T.lit?.f.visible).map(T => [T.p.x, T.mesh.position.y + T.lit.up, T.p.z, T.lit.k, T.lit.still]),
    near: () => { const b = byMe(); return b && { p: b.T.p, T: b.T, d: b.d, done: done(b.T.p) }; },
    toggle(T) { T.p.off = !T.p.off; if (!T.p.off) delete T.p.off; sound.click?.(); save(); },
    // Is a tent in the way of somebody walking (footwork.js: [which way out, how far])? Not while it is going up under your hands.
    solid(x, z) {
      for (const T of things) {
        if (T.out || T === S.T || !isTent(T.l) || !done(T.p) || T.hidden) continue;
        for (const [u, v, r] of LOOKS[T.l].round) { const q = at(T.p, u, v), dx = x - q[0], dz = z - q[1], d = Math.hypot(dx, dz), R = r + 0.1; if (d < R && d > 0.01) return [dx / d, dz / d, R - d]; }
      }
      return null;
    },
    clear() { for (const T of [...things]) drop(T); },
  };
}
