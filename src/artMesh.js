// What the sculptures look like (art.js says where and what each is). One mesh, one draw call, a work; what the wind turns is a few more, drawn only from near by. They are made one a frame as you come to them.
// Each builder draws in the work's own space: +z toward its bench, +x to the right as you look out from it, y = 0 the ground in its middle; g(u, v) is how high the ground is there.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { person, live, HELD_OFF } from './artFigures.js';
import { KIND, LONG, GAP, coilOf, postsOf, bladesOf } from './art.js';
import { polish, createMirrors } from './artMirror.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
const RUST = [0x8c4a2b, 0x7c3f26, 0x9a5733, 0x6e3822], BLACK = 0x25272b, RED = 0xc9382a, YELLOW = 0xeab32e, BLUE = 0x2d5f95, WHITE = 0xf2ecdf, ORANGE = 0xe0712d, GREEN = 0x3f7f5c, ROCK = [0x9a978d, 0x8a877f, 0xa8a499, 0x7e7b74], TWIG = [0x7a5a3e, 0x8d6b49, 0x694a33, 0x9c7a55], BRONZE = 0x9a7a45, VERD = 0x5f8f80, OAK = 0x8d6a45;
const dim = (c, k) => [(c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255].map(v => Math.pow(v, 2.2) * k);

// ---- Ways to make a shape ----
// A curved plate: f(s, t) its middle, s along and t up, both 0 to 1; `thick` through; tone(s, t) its color.
function sheet(K, f, ns, nt, thick, tone, o = {}) {
  const P = [], N = []; for (let i = 0; i <= ns; i++) { P.push([]); N.push([]); for (let j = 0; j <= nt; j++) { const s = i / ns, t = j / nt, e = 0.01, a = V(...f(Math.min(1, s + e), t)).sub(V(...f(Math.max(0, s - e), t))), b = V(...f(s, Math.min(1, t + e))).sub(V(...f(s, Math.max(0, t - e)))); P[i].push(V(...f(s, t))); N[i].push(a.cross(b).normalize().multiplyScalar(thick / 2)); } }
  const at = (i, j, e) => { const p = P[i][j], n = N[i][j]; return [p.x + n.x * e, p.y + n.y * e, p.z + n.z * e]; };
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const c = tone((i + 0.5) / ns, (j + 0.5) / nt); K.face([at(i, j, 1), at(i + 1, j, 1), at(i + 1, j + 1, 1), at(i, j + 1, 1)], c, o); K.face([at(i, j + 1, -1), at(i + 1, j + 1, -1), at(i + 1, j, -1), at(i, j, -1)], c, o); }
  const edge = tone(0.5, 1); for (let i = 0; i < ns; i++) { K.face([at(i, nt, 1), at(i + 1, nt, 1), at(i + 1, nt, -1), at(i, nt, -1)], edge); K.face([at(i, 0, -1), at(i + 1, 0, -1), at(i + 1, 0, 1), at(i, 0, 1)], edge, { snow: 0 }); }
  for (let j = 0; j < nt; j++) { K.face([at(0, j, -1), at(0, j, 1), at(0, j + 1, 1), at(0, j + 1, -1)], edge, { snow: 0 }); K.face([at(ns, j, 1), at(ns, j, -1), at(ns, j + 1, -1), at(ns, j + 1, 1)], edge, { snow: 0 }); }
}
// A pipe along pts, turned without a twist. r and color may go by how far along (0 to 1).
function tube(K, pts, r, color, n = 8, closed = false) {
  const P = pts.map(p => V(...p)), m = P.length, tan = i => P[closed ? (i + 1) % m : Math.min(m - 1, i + 1)].clone().sub(P[closed ? (i + m - 1) % m : Math.max(0, i - 1)]).normalize(), R = [], rad = typeof r === 'function' ? r : () => r, tone = typeof color === 'function' ? color : () => color;
  let u = V(0, 1, 0); if (Math.abs(tan(0).y) > 0.9) u.set(1, 0, 0); const T = P.map((_, i) => tan(i)), U = []; for (let i = 0; i < m; i++) { u = u.clone().addScaledVector(T[i], -u.dot(T[i])).normalize(); U.push(u); }
  let off = 0; if (closed) { const e = U[m - 1].clone().addScaledVector(T[0], -U[m - 1].dot(T[0])).normalize(); off = Math.atan2(e.clone().cross(U[0]).dot(T[0]), e.dot(U[0])); }
  for (let i = 0; i < m; i++) { const b = V(0, 0, 0).crossVectors(T[i], U[i]); R.push(Array.from({ length: n }, (_, k) => { const a = k * TAU / n + (closed ? off * i / m : 0), q = P[i].clone().addScaledVector(U[i], cos(a) * rad(i / (m - 1))).addScaledVector(b, sin(a) * rad(i / (m - 1))); return [q.x, q.y, q.z]; })); }
  for (let i = 0; i < (closed ? m : m - 1); i++) { const a = R[i], b = R[(i + 1) % m]; let s = 0; if (closed && i === m - 1) { let best = 1e9; for (let q = 0; q < n; q++) { const d = Math.hypot(a[0][0] - b[q][0], a[0][1] - b[q][1], a[0][2] - b[q][2]); if (d < best) { best = d; s = q; } } } for (let k = 0; k < n; k++) K.face([a[k], a[(k + 1) % n], b[(k + 1 + s) % n], b[(k + s) % n]], tone((i + 0.5) / m)); }
  if (!closed) { K.face([...R[0]].reverse(), tone(0), { snow: 0 }); K.face(R[m - 1], tone(1)); }
}
// A boulder: an icosahedron pushed about; cut: [axis x of a plane, which side is kept], polished where it is cut.
function boulder(K, x, y, z, [rx, ry, rz], seed, tones = ROCK, cut = null, polish = 0x4b5157) {
  const G = new THREE.IcosahedronGeometry(1, 2), p = G.attributes.position, q = []; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.1 * sin(a * 3.1 + seed) + 0.09 * sin(b * 3.7 + seed * 2.3) + 0.08 * sin(c * 4.3 + seed * 1.7 + a * 2); q.push([a * k * rx, b * k * ry, c * k * rz]); }
  for (let i = 0; i < q.length; i += 3) { let t = [q[i], q[i + 1], q[i + 2]]; if (cut) { const [at, side] = cut; if (t.every(v => (v[0] - at) * side <= 0)) t = null; else t = t.map(v => (v[0] - at) * side < 0 ? [at, v[1], v[2]] : v); } if (t) K.face(t.map(v => [v[0] + x, v[1] + y, v[2] + z]), dim(tones[i / 3 % 7 % tones.length], 0.93 + 0.14 * hash(i + seed))); }
  if (cut) { const [at, side] = cut, n = 18, ringAt = Array.from({ length: n }, (_, i) => { const a = i * TAU / n; let best = [at, 0, 0], far = -1; for (const v of q) if ((v[0] - at) * side >= 0 && Math.abs(v[0] - at) < 0.35 * rx) { const d = v[1] * cos(a) + v[2] * sin(a); if (d > far) { far = d; best = v; } } return [at + x, best[1] * 0.985 + y, best[2] * 0.985 + z]; }); K.face(side > 0 ? ringAt : [...ringAt].reverse(), polish, { snow: 0 }); K.face((side > 0 ? ringAt : [...ringAt].reverse()).map(([a, b, c]) => [a - side * 0.004, (b - y) * 0.72 + y, (c - z) * 0.72 + z]), dim(polish, 1.25), { snow: 0 }); }
}
// A beam from a to b, w across and h deep, with the flanges of a girder.
function girder(K, a, b, w, h, tone) {
  const d = V(...b).sub(V(...a)), L = d.length(), ry = Math.atan2(d.x, d.z), rx = -Math.asin(d.y / L); K.in(a[0], a[1], a[2], ry, () => { K.box(-w / 2, h / 2 - 0.05, 0, w / 2, h / 2, L, tone(0), { skip: '' }); K.box(-w / 2, -h / 2, 0, w / 2, -h / 2 + 0.05, L, tone(1), { skip: '' }); K.box(-0.035, -h / 2 + 0.05, 0.01, 0.035, h / 2 - 0.05, L - 0.01, tone(2), { skip: '' }); }, rx);
}
const rust = seed => (s, t) => dim(RUST[Math.floor(hash(Math.floor(s * 23) + seed) * 4)], 0.78 + 0.34 * t + 0.1 * hash(s * 91 + t * 17 + seed));
// A flat leaf, L long from the frame's origin out along +x, on edge or lying (flat).
function leaf(K, L, W, color, flat = false, fat = 0.55) {
  const top = [], n = 7; for (let i = 0; i <= n; i++) { const t = i / n; top.push([t * L, W * Math.pow(sin(Math.PI * Math.pow(t, fat)), 0.8) / 2]); } const out = [...top, ...top.slice(1, -1).reverse().map(([x, y]) => [x, -y])], at = flat ? ([x, y], e) => [x, e, -y] : ([x, y], e) => [x, y, e];
  K.face(out.map(p => at(p, -0.012)), color, { snow: 0 }); K.face([...out].reverse().map(p => at(p, 0.012)), color, { snow: 0 }); K.face(out.map(p => at(p, 0.012)), color); K.face([...out].reverse().map(p => at(p, -0.012)), color, { snow: 0 });
}
const done = K => K.finish(), inKit = (seed, fn) => { const K = new Kit(seed); fn(K); return done(K); };

// ---- Things with a mind of their own: arms the wind turns ----
// An arm hangs by one point from the end of the one before it, each on a pivot of its own, and stays level because what is on either side of it weighs the same.
// Its turning: a push from the wind that comes and goes (no two arms get the same one), and the air slowing it.
const spinner = (node, i, ease = 1) => ({ node, w: 0.1 * (i % 2 ? 1 : -1), step(dt, wind, t) { const gust = sin(t * 0.31 + i * 1.9) + 0.7 * sin(t * 0.83 + i * 4.1); this.w += (gust * (0.05 + wind * 0.055) * ease - this.w * 0.32) * dt; node.rotation.y += this.w * dt; }, push(k) { this.w += k * (i % 2 ? -1 : 1); } });
const PALETTES = [[RED, BLACK, RED, YELLOW, RED, BLACK, WHITE], [BLACK, BLACK, YELLOW, BLACK, RED, BLACK, BLACK], [BLUE, WHITE, BLUE, RED, BLUE, WHITE, YELLOW], [ORANGE, WHITE, BLACK, ORANGE, WHITE, ORANGE, BLACK], [YELLOW, WHITE, YELLOW, BLACK, WHITE, YELLOW, BLUE], [RED, RED, WHITE, RED, RED, BLUE, RED], [WHITE, WHITE, RED, WHITE, WHITE, BLACK, WHITE]];
export function mobileOf(v, scale = 1, arms = 6) {
  const root = new THREE.Group(), parts = [], C = PALETTES[v % PALETTES.length]; let hang = root;
  for (let i = 0; i < arms; i++) {
    const L = (3.1 * Math.pow(0.79, i)) * scale, short = L * (0.3 + 0.08 * hash(v * 7 + i)), long = L - short, size = (1.75 * Math.pow(0.8, i) + 0.15) * scale, drop = 0.3 * scale * (0.75 + 0.5 * hash(i + v * 3)), last = i === arms - 1, tilt = (hash(i * 3 + v) - 0.5) * 0.1;
    const g = inKit(31 + i + v * 9, K => {
      K.rod([0, 0, 0], [0, -drop, 0], 0.012 * scale + 0.004, 0x1f2124, 3, { snow: 0 });
      const y = -drop, pts = [[-short, y + 0.1 * short], [0, y], [long * 0.5, y + 0.02 * L + tilt * 0.3], [long, y - 0.05 * L + tilt]]; for (let k = 0; k < 3; k++) K.rod([...pts[k], 0], [...pts[k + 1], 0], 0.02 * scale + 0.004, 0x1f2124, 4, { snow: 0 });
      K.in(-short, y + 0.1 * short, 0, Math.PI, () => leaf(K, size, size * (0.62 + 0.3 * hash(i + v)), C[i % 7], i % 3 === 1), i % 2 ? 0.7 : 0.25, 0.12); if (last) K.in(long, y - 0.05 * L + tilt, 0, 0, () => leaf(K, size * 0.9, size * 0.6, C[(i + 1) % 7]), 0, -0.1);
    });
    g.rotation.y = hash(i * 5 + v) * TAU; hang.add(g); parts.push(spinner(g, i + v * 3)); if (!last) { const next = new THREE.Group(); next.position.set(long, -drop - 0.05 * L + tilt, 0); g.add(next); hang = next; }
  }
  return { node: root, parts };
}

// ---- The works ----
const paint = c => () => c;
const BUILD = {
  bend(K, g, s) {                                                         // two long plates, one each side of the trail, a little out of true with each other
    for (const e of [-1, 1]) { const x0 = e * (s.half + GAP + 0.1), top = u => 2.5 + 0.75 * sin(u * Math.PI * (e > 0 ? 0.8 : 1.1) + (e > 0 ? 0.2 : 0.9)), lean = e > 0 ? -0.3 : 0.42;
      sheet(K, (a, t) => { const v = (a - 0.5) * LONG, y0 = g(x0, v) - 0.4, y = y0 + (top(a) - y0 + g(x0, v) * 0.4) * t, b = 0.16 * sin(a * Math.PI * 2); return [x0 + e * (0.2 + b) * t + e * lean * t * t * (0.5 + 0.5 * sin(a * 3)), y, v]; }, 12, 3, 0.09, rust(e + 3 + s.v)); }
  },
  fold(K, g, s) {
    const A = [-2.7, -0.3, 1.1], B = [2.3, -0.3, 0.7], C = [1.7, 3.9, -0.4], D = [-1.6, 3.2, -0.6], E = [-3.2, -0.3, -1.6], F = [1.4, -0.3, -2.3], mix = (P, Q, R, S) => (a, t) => [0, 1, 2].map(i => (P[i] * (1 - a) + Q[i] * a) * (1 - t) + (S[i] * (1 - a) + R[i] * a) * t);
    sheet(K, mix(A, B, C, D), 6, 3, 0.1, rust(2 + s.v)); sheet(K, mix(F, E, D, C), 6, 3, 0.1, rust(7 + s.v)); sheet(K, mix(B, [3.6, 1.1, -0.9], [2.9, 3.2, -1.1], C), 3, 3, 0.1, rust(12 + s.v));
  },
  stack(K, g, s) {
    const tone = i => () => dim(RUST[i % 4], 0.85 + 0.1 * (i % 3)), foot = (u, v) => [u, g(u, v) - 0.3, v];
    girder(K, foot(-2.7, 1.5), [0.9, 6.4, -0.7], 0.42, 0.55, tone(0)); girder(K, foot(2.6, 1.7), [-0.8, 7.1, -0.4], 0.42, 0.55, tone(1)); girder(K, foot(2.3, -2), [-0.4, 6.0, 0.7], 0.42, 0.55, tone(2)); girder(K, foot(-2.2, -2.1), [0.7, 5.6, 0.6], 0.42, 0.55, tone(3)); girder(K, [-3.1, 4.55, -0.35], [3.3, 5.25, 0.3], 0.42, 0.55, tone(4 + s.v));
  },
  arch(K, g, s) {                                                         // a big animal of bolted plate that lets you through between its legs
    const col = [BLACK, RED, ORANGE, BLACK, RED][s.v % 5], H = 4.7 + s.half * 0.35, w = s.half + 1.75, tone = (a, t) => dim(col, 0.86 + 0.2 * t);
    for (const e of [-1, 1]) for (const f of [-1, 1]) { const u0 = e * w, v0 = f * 1.5, y0 = g(u0, v0) - 0.3; sheet(K, (a, t) => { const q = 1 - t, x = u0 * (1 - Math.pow(t, 2.4)) + e * 0.25 * sin(Math.PI * t), z = v0 * (1 - 0.85 * t) + (a - 0.5) * (0.5 + 0.55 * t + 0.5 * sin(Math.PI * t)) * f, y = y0 + (H - y0 + 0.3 * e) * (1 - Math.pow(q, 1.9)); return [x, y, z]; }, 3, 9, 0.07, tone); }
    sheet(K, (a, t) => { const x = -w * 0.8 + a * w * 1.6, crest = 1.5 * Math.pow(sin(Math.PI * clamp(a * 0.95 + 0.02)), 0.7) * (1 + 0.5 * a); return [x, H - 0.75 + 0.35 * sin(a * Math.PI) + crest * t, 0.02]; }, 10, 2, 0.07, tone);                       // the fin along its back
    sheet(K, (a, t) => [w * (0.5 + 0.75 * a), H + 0.35 + 1.9 * Math.pow(a, 1.4) + (t - 0.5) * 0.9 * (1 - 0.82 * a), 0.05], 6, 1, 0.07, tone);                                      // and its neck
    for (const e of [-1, 1]) for (let i = 0; i < 6; i++) K.box(-w * 0.45 + i * w * 0.18 - 0.05, H - 0.42 + 0.25 * sin((0.2 + i * 0.12) * Math.PI), e > 0 ? 0.03 : -0.06, -w * 0.45 + i * w * 0.18 + 0.05, H - 0.32 + 0.25 * sin((0.2 + i * 0.12) * Math.PI), e > 0 ? 0.1 : 0.03, dim(col, 1.5), { skip: '', snow: 0 });
  },
  mobile(K, g, s, out) {
    const col = PALETTES[s.v % 7][1] === WHITE ? BLACK : BLACK; for (const [u, v] of [[-3.1, 0.75], [-3.1, -0.75], [-1.75, 0]]) { const y = g(u, v) - 0.25; sheet(K, (a, t) => [u + (-2.45 - u) * Math.pow(t, 0.7) + (a - 0.5) * 0.34 * (1 - 0.7 * t), y + (2.7 - y) * t, v * (1 - Math.pow(t, 0.8))], 2, 4, 0.06, (a, t) => dim(col, 0.95 + 0.3 * t)); }
    tube(K, Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [-2.45 + 2.45 * (1 - cos(t * Math.PI / 2)) * 1.0, 2.4 + 3.3 * sin(t * Math.PI / 2 * 1.02), 0]; }), t => 0.075 - 0.04 * t, col, 6);
    const M = mobileOf(s.v); M.node.position.set(0, 5.7, 0); out.nodes.push(M.node); out.parts.push(...M.parts);
  },
  vanes(K, g, s, out) {
    const H = 6.6, col = [WHITE, BLACK, RED, WHITE][s.v % 4]; K.lathe([[0.42, g(0, 0) - 0.3], [0.36, 0.14], [0.13, 0.2], [0.07, H * 0.6], [0.05, H], [0, H + 0.05]], 8, 0x9ba2a5);
    [[H * 0.99, 3.7], [H * 0.78, 3.1], [H * 0.57, 2.5]].forEach(([y, L], i) => {
      const yaw = new THREE.Group(), blade = inKit(60 + i, B => { const back = L * 0.3; for (const f of [1, -1]) { const q = [[-back, -0.17, 0], [-back, 0.17, 0], [L, 0.015, 0], [L, -0.015, 0]]; B.face(f > 0 ? [...q].reverse().map(p => [p[0], p[1], 0.03]) : q.map(p => [p[0], p[1], -0.03]), dim(col, f > 0 ? 1 : 0.9)); } B.face([[-back, 0.17, -0.03], [-back, 0.17, 0.03], [L, 0.015, 0.03], [L, 0.015, -0.03]], col); B.face([[-back, -0.17, 0.03], [-back, -0.17, -0.03], [L, -0.015, -0.03], [L, -0.015, 0.03]], dim(col, 0.7), { snow: 0 }); B.in(-back * 0.86, 0, 0, 0, () => B.lathe([[0, -0.09], [0.2, -0.07], [0.2, 0.07], [0, 0.09]], 9, i === 1 ? RED : 0x8d9598), Math.PI / 2); B.lathe([[0.06, -0.12], [0.06, 0.12], [0, 0.13]], 6, 0x5f676a); });
      blade.position.x = 0; blade.position.z = 0.14; yaw.position.y = y; yaw.rotation.y = i * 2.1; yaw.add(blade); out.nodes.push(yaw);
      const swing = { a: 0.6 - i * 0.5, w: 0 }, turn = spinner(yaw, i * 2 + 1, 0.6); out.parts.push({ step(dt, wind, t) { turn.step(dt, wind, t); swing.w += (-0.42 * sin(swing.a - 0.35 + 0.5 * i) - 0.16 * swing.w + (0.05 + 0.07 * wind) * sin(t * 0.47 + i * 2.6)) * dt; swing.a += swing.w * dt; blade.rotation.z = swing.a; }, push(k) { swing.w += k * (i % 2 ? -1 : 1); turn.push(k * 0.4); } });
    });
  },
  flock(K, g, s, out) {
    const at = Array.from({ length: 40 }, (_, i) => { const r = 5.6 * Math.sqrt((i + 0.5) / 40), a = i * 2.39996, u = sin(a) * r * 1.05, v = cos(a) * r * 0.8; return [u, g(u, v) + 1.3 + 1.5 * hash(i + 3) + 0.12 * u, v]; }); for (const [u, y, v] of at) K.rod([u, g(u, v) - 0.2, v], [u, y, v], 0.014, 0x5b6164, 3, { snow: 0 });
    const L = inKit(77, B => { leaf(B, 0.62, 0.24, WHITE, true, 0.7); }), G = L.children[0].geometry; G.translate(-0.24, 0, 0); const col = [[0xd9dee0, 0xb9c4c8, 0xe9d9b0], [0xe0712d, 0xeab32e, 0xf2ecdf], [0x2d5f95, 0x6b9cc4, 0xf2ecdf], [0x3b3f45, 0xc9382a, 0x3b3f45]][s.v % 4];
    const I = new THREE.InstancedMesh(G, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 40), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), one = V(1, 1, 1), C = new THREE.Color(); G.deleteAttribute('color'); at.forEach((_, i) => I.setColorAt(i, C.setHex(col[i % 7 % 3]))); I.castShadow = true;
    const set = (t, wind, way) => { at.forEach(([u, y, v], i) => { const f = 0.25 + Math.min(0.5, wind * 0.08); I.setMatrixAt(i, m.compose(V(u, y, v), q.setFromEuler(e.set(0.18 * sin(t * 1.3 + i * 1.7) * f * 2, way + f * sin(t * 0.7 + u * 0.35 + v * 0.2) * 0.8, 0.28 * sin(t * 1.9 + i * 2.3 + u * 0.5) * f + 0.12)), one)); }); I.instanceMatrix.needsUpdate = true; };
    set(0, 1.5, 0); I.computeBoundingSphere(); I.boundingSphere.radius += 1; out.nodes.push(I); let way = null; out.parts.push({ step(dt, wind, t, from) { const to = from - s.a; way = way === null ? to : way + Math.atan2(sin(to - way), cos(to - way)) * Math.min(1, dt * 0.5); set(t, wind, way); }, push() {} });
  },
  nest(K, g, s) { woven(K, g, 1, s.v); },
  spires(K, g, s) {
    [[-1.9, -0.5, 1.25, 4.6], [1.9, -0.2, 1.2, 5.5], [0.1, -2.1, 1.3, 6.3]].forEach(([u, v, r, H], c) => { const lean = [0.5 * sin(c * 2.2 + s.v), 0.35 * cos(c * 1.3)], y0 = g(u, v) - 0.15, P = (a, t) => { const k = r * (Math.pow(1 - t, 0.75) * (1 + 0.35 * sin(t * Math.PI))) + 0.03; return [u + sin(a) * k + lean[0] * t * t * 1.6, y0 + H * t, v + cos(a) * k + lean[1] * t * t * 1.6]; };
      for (let i = 0; i < 44; i++) { const a0 = i * TAU / 44, sw = (i % 2 ? 1 : -1) * (0.5 + 0.7 * hash(i + c * 50)), mouth = Math.abs(Math.atan2(sin(a0), cos(a0))) < 0.42 ? 0.36 : 0; let p = P(a0 + sw * mouth, mouth); for (let k = 1; k <= 5; k++) { const t = mouth + (1 - mouth) * k / 5, n = P(a0 + sw * t, t); K.rod(p, n, 0.03 - 0.018 * t, TWIG[(i + k) % 4], 3, { snow: 0 }); p = n; } }
      for (let j = 0; j < 9; j++) { const t = 0.05 + j * 0.085, open = t < 0.36 ? 0.45 : 0; for (let i = 0; i < 12; i++) { const a = open + (TAU - 2 * open) * i / 12, b = open + (TAU - 2 * open) * (i + 1.15) / 12; K.rod(P(a, t + 0.02 * hash(i + j)), P(b, t + 0.03 * hash(i * 3 + j)), 0.022, TWIG[(i * j) % 4], 3, { snow: 0 }); } }
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + c, q = P(a, 0.93); K.rod(q, [q[0] + 0.4 * sin(a), q[1] + 0.7 + 0.3 * hash(i), q[2] + 0.4 * cos(a)], 0.01, TWIG[i % 4], 3, { snow: 0 }); } });
  },
  swirl(K, g, s) {                                                         // a wave of sticks that has been about to break for years
    for (let i = 0; i < 150; i++) { const u = -5.2 + 10.4 * i / 150 + 0.2 * hash(i), k = Math.pow(sin(Math.PI * (i + 8) / 166), 0.8), y0 = g(u, -0.8) - 0.15, H = 2.6 * k, over = 1.25 * k; let p = null; for (let j = 0; j <= 7; j++) { const t = j / 7, a = t * 3.9, q = [u + 0.9 * t + 0.25 * hash(i * 3 + j), y0 + H * (t < 0.6 ? sin(t / 0.6 * Math.PI / 2) : 1 - 0.38 * Math.pow((t - 0.6) / 0.4, 1.5)), -1.1 + 1.0 * t * k + over * Math.pow(t, 2) + 0.12 * (hash(i + j * 7) - 0.5) - (t > 0.85 ? 0.35 * k * (t - 0.85) / 0.15 : 0) * (a > 3 ? 1 : 0)]; if (p) K.rod(p, q, 0.028 - 0.015 * t, TWIG[(i + j) % 4], 3, { snow: 0 }); p = q; } }
    for (let j = 0; j < 7; j++) { const t = 0.12 + j * 0.12; let p = null; for (let i = 0; i <= 18; i++) { const a = i / 18, k = Math.pow(sin(Math.PI * (a * 150 + 8) / 166), 0.8), u = -5.2 + 10.4 * a + 0.9 * t, q = [u, g(u, -0.8) - 0.15 + 2.6 * k * (t < 0.6 ? sin(t / 0.6 * Math.PI / 2) : 1), -1.14 + t * k + 1.25 * k * t * t - 0.04]; if (p) K.rod(p, q, 0.024, TWIG[(i + j) % 4], 3, { snow: 0 }); p = q; } }
  },
  ribbon(K, g, s, out, upto = 1) {
    const n = 88, col = [[RED], [BLUE], [ORANGE], [0xd96b8b]][s.v % 4][0], q = [2, 3, 2, 3][s.v % 4], p = [3, 2, 5, 4][s.v % 4], pts = Array.from({ length: n }, (_, i) => { const t = i * TAU / n, r = 1.35 + 0.62 * cos(p * t); return [r * cos(q * t) * 1.15, 2.35 + r * sin(q * t) * 1.08, 0.72 * sin(p * t)]; }), low = Math.min(...pts.map(v => v[1])); for (const v of pts) v[1] += 0.16 - low + g(0, 0);
    tube(K, upto < 1 ? pts.slice(0, Math.max(6, Math.round(n * upto))) : pts, 0.2, upto < 1 ? t => t > 0.55 ? 0x8b9196 : col : t => dim(col, 0.93 + 0.1 * sin(t * 40)), 8, upto >= 1); K.lathe([[0.95, -0.3], [0.95, 0.06], [0, 0.07]], 14, 0x9d9a92);
  },
  sticks(K, g, s) {
    const col = [RED, YELLOW, BLUE, GREEN, ORANGE, WHITE, 0x8a5a9c, BLACK, 0xd96b8b]; for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.25 * hash(i + s.v * 11), r = 2.9 + 0.7 * hash(i * 2 + s.v), h = 3.4 + 1.6 * hash(i * 5 + s.v), off = 0.35 * (hash(i * 9) - 0.5), u0 = sin(a) * r, v0 = cos(a) * r, y0 = g(u0, v0) - 0.05, b = [-sin(a) * r * 0.85 + off, h, -cos(a) * r * 0.85 + off], A = [u0, y0, v0], P = t => A.map((v, k) => v + (b[k] - v) * t); tube(K, [P(0), P(0.07), P(0.93), P(1)], t => t < 0.1 || t > 0.9 ? 0.015 : 0.1, t => t < 0.15 || t > 0.9 ? 0xe9d5a8 : col[(i + s.v) % 9], 6); }
  },
  noodle(K, g, s) {                                                        // in at one end, up, over itself, and down again
    const pts = [], hump = [[-7, -3.8, 1.5], [-0.6, 2.6, 2.5], [5.4, 7.4, 0.9]]; for (const [a, b, h] of hump) {
      const mid = (a + b) / 2, w = (b - a) / 2, smooth = q => q * q * (3 - 2 * q), run = []; if (h < 2) { for (let i = 0; i <= 18; i++) { const e = Math.PI * i / 18; run.push([mid - cos(e) * w, sin(e) * h, 0]); } pts.push(run); continue; }
      for (let i = 0; i <= 9; i++) { const q = i / 10; run.push([a + (mid - a) * (1 - (1 - q) * (1 - q)), 1.25 * smooth(q) + 0.25 * sin(q * Math.PI), -0.3]); }                                        // up to the foot of the loop
      for (let i = 0; i <= 26; i++) { const e = TAU * i / 26; run.push([mid + sin(e) * 1.05, 1.25 + 1.05 * (1 - cos(e)), -0.3 + 0.6 * i / 26]); }
      for (let i = 9; i >= 0; i--) { const q = i / 10; run.push([b + (mid - b) * (1 - (1 - q) * (1 - q)), 1.25 * smooth(q) + 0.25 * sin(q * Math.PI), 0.3]); } pts.push(run); }
    for (const run of pts) { const [a, b] = [run[0], run.at(-1)]; run.unshift([a[0], g(a[0], a[2]) - 0.6, a[2]]); run.push([b[0], g(b[0], b[2]) - 0.6, b[2]]); const y0 = g(a[0], a[2]), y1 = g(b[0], b[2]); run.forEach((p, i) => { if (i && i < run.length - 1) p[1] += y0 + (y1 - y0) * (i - 1) / (run.length - 3); }); tube(K, run, 0.22, t => dim([YELLOW, ORANGE, YELLOW, RED][s.v % 4], 0.95 + 0.08 * sin(t * 30)), 8); }
  },
  poise(K, g, s) { const low = g(0, 0) - 0.2; boulder(K, 0, low + 0.45, 0, [0.95, 0.72, 0.85], 3 + s.v * 5); K.in(0.06, 0, 0, 0.6 * s.v, () => boulder(K, 0, low + 2.45, 0, [2.05, 1.38, 1.5], 9 + s.v * 7, [0xa9a598, 0x9a978d, 0xb3ae9f, 0x908c82]), 0, 0.07); },
  split(K, g, s) { const tones = [[0x9a978d, 0x8a877f, 0xa8a499], [0xb08f6e, 0xa08262, 0xbd9c79], [0x7f858a, 0x747a80, 0x8d9398]][s.v % 3], pol = [0x3f474e, 0x7d4a3a, 0x2f3d38][s.v % 3], y = g(0, 0) + 0.75; boulder(K, -0.62, y, 0, [2.15, 1.45, 1.45], 5 + s.v, tones, [0, -1], pol); boulder(K, 0.62, y, 0, [2.15, 1.45, 1.45], 5 + s.v, tones, [0, 1], pol); },
  coil(K, g, s, out, upto = 1) { const L = coilOf(); L.slice(0, Math.max(3, Math.round(L.length * upto))).forEach((q, i) => { const y0 = g(q.u, q.v) - 0.2; let y = y0, c = 0; const top = g(q.u, q.v) + q.h; while (y < top - 0.05) { const h = Math.min(top - y, 0.2 + 0.1 * hash(i * 5 + c)), cap = top - y - h < 0.06; K.in(q.u, y, q.v, q.t + Math.PI / 2 + 0.08 * (hash(i + c * 9) - 0.5), () => K.box(-0.2 - 0.02 * hash(i + c), 0, -0.36, 0.2 + 0.02 * hash(i * 2 + c), h - 0.015, 0.36, dim(ROCK[(i * 3 + c * 5) % 4], 0.85 + 0.25 * hash(i * 7 + c)), { skip: cap ? 'd' : 'du' })); y += h; c++; } }); },
  hare(K, g, s) {                                                          // a bench with somebody on it already
    for (const u of [-0.75, 0.75]) K.box(u - 0.14, g(u, 0) - 0.2, -0.2, u + 0.14, 0.38, 0.2, 0x8f8c84); K.box(-1, 0.38, -0.24, 1, 0.45, 0.24, 0xa3a097, { skip: '' });
    K.in(-0.5, 0.45, 0, 0.18 + 0.1 * s.v, () => { K.m = K.m.clone().multiply(new THREE.Matrix4().makeScale(1.4, 1.4, 1.4)); const c = BRONZE, d = dim(BRONZE, 0.8), e = dim(BRONZE, 1.25); K.in(0, 0, -0.02, 0, () => K.lathe([[0.1, 0], [0.155, 0.07], [0.15, 0.18], [0.1, 0.32], [0.065, 0.4], [0, 0.41]], 9, c)); for (const q of [-1, 1]) { K.in(q * 0.11, 0.0, 0.05, q * 0.15, () => K.lathe([[0, 0], [0.075, 0.03], [0.08, 0.1], [0, 0.17]], 7, d)); K.box(q * 0.1 - 0.035, 0, 0.06, q * 0.1 + 0.035, 0.045, 0.24, c, { skip: '' }); K.rod([q * 0.06, 0.29, 0.08], [q * 0.05, 0.09, 0.15], 0.022, d, 5); }
      K.in(0, 0.46, 0.05, 0.3, () => { K.lathe([[0, -0.075], [0.07, -0.05], [0.078, 0.02], [0.045, 0.07], [0, 0.08]], 8, c); K.in(0, -0.015, 0.07, 0, () => K.lathe([[0, -0.04], [0.045, -0.02], [0.04, 0.03], [0, 0.045]], 7, e)); for (const q of [-1, 1]) K.in(q * 0.032, 0.06, -0.02, q * 0.3, () => K.lathe([[0.012, 0], [0.034, 0.09], [0.03, 0.2], [0, 0.29]], 5, q > 0 && s.v % 2 ? e : c), q > 0 && s.v % 2 ? 0.75 : -0.16, -q * 0.1); }); K.lathe([[0, -0.03], [0.04, 0], [0, 0.04]], 6, e, 0, 0.09, -0.16);
      if (s.v % 3 === 1) { K.box(-0.09, 0.2, 0.17, 0.09, 0.21, 0.29, e, { skip: '' }); } });
  },
  bather(K, g, s, out) { const y = g(0, 0); boulder(K, 0, y + 0.15, 0, [0.85, 0.52, 0.68], 4.2); out.cast.push({ who: HELD_OFF.rider, scale: 0.34, x: 0.02, y: y + 0.62, z: -0.05, a: Math.PI, want: { sit: 'out' } }); K.in(-0.33, y + 0.57, -0.02, 0.5, () => { K.box(-0.075, 0, -0.045, 0.075, 0.08, 0.045, BRONZE, { skip: '' }); tube(K, [[-0.04, 0.08, 0], [-0.03, 0.11, 0], [0.03, 0.11, 0], [0.04, 0.08, 0]], 0.007, BRONZE, 4); K.rod([-0.03, 0.05, 0.05], [0.06, 0.13, 0.02], 0.008, dim(BRONZE, 1.3), 4); }); },      // (a tool bag, with something sticking out of it)
  stair(K, g, s, out) {                                                    // a flight of steps for somebody eight inches tall, up a boulder and round
    const y = g(0, 0); boulder(K, 0, y + 0.6, 0, [1.1, 1.15, 0.95], 6 + s.v * 3); const n = 22, P = i => { const a = -0.9 + i * 0.105, r = 1.13 - 0.33 * Math.pow(i / n, 2.5); return [sin(a) * r * 1.02, y + 0.08 + i * 0.073, cos(a) * r, a]; };
    for (let i = 0; i < n; i++) { const [u, h, v, a] = P(i); K.in(u, h, v, a, () => { K.box(-0.07, -0.012, -0.12, 0.07, 0, 0.05, dim(BRONZE, 1.15), { skip: '' }); K.rod([0, -0.01, 0.045], [0, 0.11, 0.045], 0.004, BRONZE, 3, { snow: 0 }); }); if (i) { const q = P(i - 1); K.rod([q[0] + sin(q[3]) * 0.045, q[1] + 0.11, q[2] + cos(q[3]) * 0.045], [u + sin(a) * 0.045, h + 0.11, v + cos(a) * 0.045], 0.005, dim(BRONZE, 1.3), 3, { snow: 0 }); } }
    const [u, h, v, a] = P(12 + s.v); out.cast.push({ who: HELD_OFF.folk[s.v % 9], scale: 0.115, x: u, y: h, z: v, a: a + Math.PI / 2, want: { rest: 1 } }); const t = P(n - 1); K.in(t[0] * 0.72, t[1] + 0.02, t[2] * 0.72, t[3] + 0.3, () => { K.box(-0.075, -0.05, -0.02, 0.075, 0.24, 0.02, dim(BRONZE, 0.75), { skip: '' }); K.box(-0.055, 0, 0.02, 0.055, 0.215, 0.028, dim(BRONZE, 1.35), { skip: 'b' }); K.ball(0.01, 0.035, 0.1, 0.035, YELLOW, { n: 4 }); });
  },
  queue(K, g, s, out) { const y = g(0, 0) + 0.05; K.in(0, 0, 0, 0, () => { K.in(-2, y + 0.2, 0, Math.PI / 2, () => { K.lathe([[0, 0], [0.22, 0.01], [0.25, 0.1], [0.23, 2], [0.24, 3.9], [0.21, 4], [0, 4]], 9, 0x7d6145); }, Math.PI / 2); }); for (let i = 0; i < 9; i++) out.cast.push({ who: HELD_OFF.folk[(i + s.v * 2) % 9], scale: 0.27 + 0.016 * (i % 3), x: 1.66 - i * 0.4, y: y + 0.43, z: 0.02 * (i % 2 ? 1 : -1), a: i === 5 ? 0.1 : Math.PI / 2 + 0.12 * (hash(i) - 0.5), want: { rest: i % 4, ...(i === 7 && { sit: 'edge' }) } }); },
  pipes(K, g, s, out, upto = 1) { K.box(-2.75, Math.min(g(-2.6, 0), g(2.6, 0)) - 0.25, -0.2, 2.75, Math.max(g(-2.6, 0), g(2.6, 0), 0) + 0.12, 0.2, OAK); const n = Math.max(2, Math.round(11 * upto)); for (let i = 0; i < n; i++) { const u = -2.5 + i * 0.5, h = 3.9 - i * 0.24, c = [VERD, 0xb98a3e, VERD, 0x4f7f74][(i + s.v) % 4]; K.lathe([[0.1, 0.05], [0.1, h], [0.075, h], [0.075, h - 0.25], [0, h - 0.26]], 9, c, u, 0, 0); K.box(u - 0.05, h * 0.34, 0.09, u + 0.05, h * 0.34 + 0.26, 0.11, 0x2a3330, { skip: '', snow: 0 }); } },
  bowls(K, g, s) {
    for (const e of [-1, 1]) for (const f of [-1, 1]) K.rod([e * 2.05, g(e * 2.05, f * 0.7) - 0.2, f * 0.7], [e * 1.75, 3.05, 0], 0.08, OAK, 6); tube(K, [[-2.15, 3.0, 0], [0, 3.14, 0], [2.15, 3.0, 0]], 0.11, OAK, 7);
    [[-1.05, 0.44, 1.05], [0.05, 0.58, 0.72], [1.15, 0.35, 1.45]].forEach(([u, r, y], i) => { const c = [BRONZE, VERD, 0x94702f][(i + s.v) % 3]; K.lathe([[0, 0.0], [r * 0.45, r * 0.06], [r * 0.85, r * 0.42], [r, r * 1.0], [r * 0.96, r * 1.02], [r * 0.8, r * 0.46], [r * 0.4, r * 0.14], [0, r * 0.1]], 12, c, u, y, 0); for (let k = 0; k < 3; k++) K.rod([u + r * 0.95 * sin(k * 2.09), y + r, r * 0.95 * cos(k * 2.09)], [u, 3.05, 0], 0.012, 0x3b3f3c, 3, { snow: 0 }); });
  },
  horn(K, g, s) { const y = 1.5, pts = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [2.1 - 4.2 * t, y - 0.12 + 0.5 * t * t, 0]; }), r = t => 0.07 + 1.25 * Math.pow(t, 2.7); K.in(0, 0, 0, Math.PI / 2 * 0, () => { tube(K, pts, r, t => dim([0xb0713f, 0x9b6137][Math.floor(t * 14) % 2], 1), 14); K.lathe([[0.02, 0], [0.09, 0.02], [0.13, 0.09], [0, 0.05]], 8, 0xd6a05c, 2.2, y - 0.16, 0); }); K.in(-2.12, y + 0.38, 0, -Math.PI / 2, () => { const n = 14, R = q => Array.from({ length: n }, (_, i) => [cos(i * TAU / n) * q, sin(i * TAU / n) * q]); K.face(R(1.22).map(([a, b]) => [a, b, 0.012]), 0x5a3520, { snow: 0 }); K.face(R(0.62).map(([a, b]) => [a, b, 0.018]), 0x2a1a12, { snow: 0 }); }); for (const [u, h] of [[1.4, y - 0.16], [-1.1, y - 0.42]]) for (const f of [-1, 1]) K.rod([u, g(u, f * 0.55) - 0.15, f * 0.55], [u, h, 0], 0.05, OAK, 5); },
  posts(K, g, s, out) { const M = new Turned(); for (const [u, v, h] of postsOf()) M.lathe([[0.1, g(u, v) - 0.2], [0.1, h], [0.085, h + 0.03], [0, h + 0.04]], 10, u, 0, v); out.nodes.push(M.mesh(out.shine())); },
  drop(K, g, s, out, upto = 1) { const M = new Turned(), y = g(0, 0) - 0.12, H = 2.9, R = t => 1.15 * Math.pow(sin(Math.PI * Math.pow(t, 0.62)), 0.75) * (1 - 0.35 * t), rows = Array.from({ length: 19 }, (_, i) => [i === 18 || i === 0 ? 0 : R(i / 18), y + H * i / 18]), cut = Math.round(18 * (1 - upto)); if (upto < 1) K.lathe(rows.slice(0, cut + 1), 18, 0x7d6552); M.lathe(rows.slice(upto < 1 ? cut : 0), 24, 0, 0, 0); out.nodes.push(M.mesh(out.shine())); },
  float(K, g, s, out) {
    const B = new Turned(); B.lathe(Array.from({ length: 11 }, (_, i) => [i % 10 ? sin(i * Math.PI / 10) : 0, -cos(i * Math.PI / 10)]), 16, 0, 0, 0); const G = B.geometry(), I = new THREE.InstancedMesh(G, out.shine(), 7), m = new THREE.Matrix4(), size = [0.62, 0.44, 0.8, 0.36, 0.52, 0.3, 0.68], home = size.map((r, i) => [3.1 * sin(i * 2.4) * (0.45 + 0.09 * i), 3.1 * cos(i * 2.4) * (0.45 + 0.09 * i)]), off = [0, 0];
    const set = (t, k) => { size.forEach((r, i) => { const u = home[i][0] + off[0] * (0.6 + 0.4 * hash(i)) + 0.5 * k * sin(t * 0.11 + i * 2), v = home[i][1] + off[1] * (0.6 + 0.4 * hash(i)) + 0.5 * k * cos(t * 0.13 + i * 1.3); I.setMatrixAt(i, m.makeScale(r, r, r).setPosition(u, r * 0.55 + 0.03 * k * sin(t * 1.1 + i), v)); }); I.instanceMatrix.needsUpdate = true; };
    set(0, 1); I.computeBoundingSphere(); I.boundingSphere.radius += 5; out.nodes.push(I); let still = 1; out.parts.push({ step(dt, wind, t, from, near) { const ice = near.ice; still += ((ice ? 0 : 1) - still) * Math.min(1, dt); if (!ice) { const to = near.sat ? [near.u, near.v] : [0, 0], l = Math.hypot(...to) || 1, far = Math.min(3, l - 3); for (const k of [0, 1]) off[k] += ((near.sat ? to[k] / l * far : 0) - off[k]) * Math.min(1, dt * 0.05); set(t, still); } }, push() {} });      // they drift over, if you sit long enough
  },
  dish(K, g, s, out) {                                                     // a great shallow bowl leaned back to look at the sky over your shoulder: it fills with whatever is up there, and at evening with the evening
    const M = new Turned(), R = 1.95, y = g(0, 0), inner = Array.from({ length: 11 }, (_, i) => { const r = R * (1 - i / 10); return [r, 0.32 * (r / R) * (r / R)]; }), m = M; m.lathe(inner, 40, 0, 0, 0); const bowl = m.mesh(out.shine()), lean = 1.08; bowl.position.set(0, y + 1.85, 0); bowl.rotation.x = lean; out.nodes.push(bowl);
    K.in(0, y + 1.85, 0, 0, () => { K.lathe([[0.3, -0.12], [R * 0.7, 0.05], [R + 0.03, 0.27], [R + 0.03, 0.33], [R - 0.01, 0.33]], 40, 0x767d80, 0, 0, 0, { snow: 0 }); }, lean); for (const e of [-1, 1]) K.rod([e * 1.0, g(e * 1.0, -1.2) - 0.25, -1.3], [e * 0.45, y + 1.75, -0.22], 0.07, 0x5b6164, 6); K.rod([0, g(0, 0.55) - 0.25, 0.5], [0, y + 1.6, -0.05], 0.09, 0x5b6164, 6);
  },
  blades(K, g, s, out) { const M = new Turned(); for (const [u, v, a, w, h] of bladesOf()) M.blade(u, g(u, v) - 0.15, v, a, w, h + 0.15, 0.18 + 0.1 * sin(u * 5)); out.nodes.push(M.mesh(out.shine())); },
  willow(K, g, s, out) {                                                   // a bare steel tree with little mirrors for leaves: they turn, and what they catch goes over the grass
    const y0 = g(0, 0), col = 0x59564f, at = []; tube(K, [[0, y0 - 0.2, 0], [0.05, y0 + 1.6, 0], [-0.04, y0 + 3, 0.05], [0, y0 + 4.2, 0]], t => 0.13 - 0.06 * t, col, 7);
    for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = 1.5 + 1.15 * hash(i + s.v), h = y0 + 3.2 + 0.1 * i, p = Array.from({ length: 7 }, (_, k) => { const t = k / 6; return [sin(a) * r * t, h + 1.15 * sin(t * 2.5) - 0.5 * t * t, cos(a) * r * t]; }); tube(K, p, t => 0.045 - 0.032 * t, col, 5); for (const k of [3, 4, 5, 6]) { const n = k > 4 ? 3 : 2, L = 0.7 + 1.5 * hash(i * 7 + k), [u, q, v] = p[k]; K.rod([u, q, v], [u, q - L, v], 0.004, 0x8b9196, 3, { snow: 0 }); for (let j = 0; j < n; j++) at.push([u, q - L * (j + 1) / n, v, hash(at.length * 3.1) * TAU, 0.6 + hash(at.length)]); } }
    const D = new Turned(); D.blade(0, -0.11, 0, 0, 0.13, 0.2, 0.05); const I = new THREE.InstancedMesh(D.geometry(), out.shine(), at.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), one = V(1, 1, 1), n = V(0, 0, 0), sun = V(0, 1, 0), off = new THREE.Matrix4().makeScale(0, 0, 0); I.castShadow = false;
    // What they throw on the ground: where the sun off each one really comes down, both its faces, on this land.
    const F = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), at.length); F.renderOrder = 3; F.frustumCulled = I.frustumCulled = false;
    const set = (t, wind, S, strong) => { if (S) sun.set(S[0] * cos(s.a) - S[2] * sin(s.a), S[1], S[0] * sin(s.a) + S[2] * cos(s.a)); at.forEach(([u, y, v, a, k], i) => { const yaw = a + t * (0.12 + 0.05 * wind) * (i % 2 ? k : -k) + 0.5 * sin(t * 0.7 * k + i), tip = (0.1 + 0.05 * Math.min(6, wind)) * sin(t * 1.3 * k + i * 2) + 0.12 * (k - 1); q.setFromEuler(e.set(tip, yaw, 0)); I.setMatrixAt(i, m.compose(V(u, y, v), q, one)); let spot = off; if (strong > 0.02) { n.set(0, 0, 1).applyQuaternion(q); const dn = sun.dot(n), dx = 2 * dn * n.x - sun.x, dy = 2 * dn * n.y - sun.y, dz = 2 * dn * n.z - sun.z; if (dy < -0.12) { let k0 = (y - y0) / -dy; const X = u + dx * k0, Z = v + dz * k0; if (Math.hypot(X, Z) < 11) { const w = 0.7 + k0 * 0.12; spot = m.makeScale(w, 1, w).setPosition(X, g(X, Z) + 0.045, Z); } } } F.setMatrixAt(i, spot); }); I.instanceMatrix.needsUpdate = F.instanceMatrix.needsUpdate = true; F.material.opacity = 0.55 * strong; F.visible = strong > 0.02; };
    set(0, 1, null, 0); out.nodes.push(I, F); out.parts.push({ step(dt, wind, t, from, near) { set(t, wind, near.sun, near.strong); }, push() {} });
  },
  yard(K, g, s, out, upto) {
    const post = (u, v, h) => K.rod([u, g(u, v) - 0.2, v], [u, h, v], 0.08, OAK, 6); post(-4.5, -3.2, 2.5); post(-0.1, -3.2, 2.5); post(-4.5, -0.6, 3.05); post(-0.1, -0.6, 3.05);
    { const Y = v => 3.12 + (v + 0.6) * 0.21, c = 0x6f7f80; for (let i = 0; i < 10; i++) { const u0 = -4.95 + i * 0.53, u1 = u0 + 0.53, k = dim(c, i % 2 ? 1 : 0.9); K.face([[u0, Y(-0.1), -0.1], [u1, Y(-0.1), -0.1], [u1, Y(-3.6), -3.6], [u0, Y(-3.6), -3.6]], k); K.face([[u0, Y(-3.6) - 0.04, -3.6], [u1, Y(-3.6) - 0.04, -3.6], [u1, Y(-0.1) - 0.04, -0.1], [u0, Y(-0.1) - 0.04, -0.1]], 0x6d5a45, { snow: 0 }); } K.box(-4.95, Y(-0.1) - 0.14, -0.14, 0.35, Y(-0.1) - 0.02, -0.08, OAK, { skip: '' }); }
    K.box(-4.6, Math.min(g(-4.5, -3.2), g(-0.1, -3.2)) - 0.2, -3.22, -0.05, 2.42, -3.12, 0x8b7355); K.box(-3.9, 0.82, -2.8, -0.7, 0.9, -1.95, OAK, { skip: '' }); for (const u of [-3.75, -0.85]) for (const v of [-2.7, -2.05]) K.rod([u, g(u, v) - 0.1, v], [u, 0.84, v], 0.05, OAK, 4);
    for (let i = 0; i < 8; i++) { const u = -4.1 + i * 0.5, h = 0.22 + 0.2 * hash(i + 4); K.rod([u, 2.0, -3.09], [u, 2.0 - h, -3.09], 0.014, 0x8d6a45, 3, { snow: 0 }); K.box(u - 0.05, 2.0 - h - 0.06, -3.12, u + 0.05, 2.0 - h, -3.05, 0x4b5155, { skip: '', snow: 0 }); }      // tools on the back wall
    K.lamp([1, 0.74, 0.4], () => K.lathe([[0.03, -0.22], [0.1, -0.16], [0.07, 0], [0, 0]], 8, 0xf5dfae, -2.3, 2.62, -1.4)); K.rod([-2.3, 2.6, -1.4], [-2.3, 2.95, -1.4], 0.01, BLACK, 3, { snow: 0 });
    K.lathe([[0.24, g(-0.6, 2.4) - 0.1], [0.26, 0.2], [0.23, 0.42], [0, 0.42]], 9, 0x94744f, -0.6, 0, 2.4);                      // a stump to sit on
    { const u = -3.9, v = 2.5; post(u, v, 1.45); K.in(u, 1.25, v + 0.09, 0, () => { K.box(-0.62, -0.26, -0.03, 0.62, 0.26, 0, 0x3b4a45, { skip: '' }); K.in(0, 0, 0.005, 0, () => K.sign(`${s.by.toUpperCase()}\nworks in here`, 1.16, 0.46, { bg: 0x3b4a45, line: false })); }); }
    OWN[s.by](K, g, s, out, upto);
  },
};
function woven(K, g, upto, seed = 0) {                                     // the nest: a ring of sticks laid every way but one, a gap to go in by
  const n = Math.round(300 * upto), H = 1.65, R = 2.5; for (let i = 0; i < n; i++) { const t = i / 300, y = H * Math.pow(t, 0.85), a = 0.5 + (TAU - 1) * hash(i * 3.3 + seed), b = R * (0.88 + 0.22 * t) + 0.42 * (hash(i * 7 + seed) - 0.5), d = 0.42 + 0.5 * hash(i * 11), up = 0.35 * (hash(i * 13) - 0.35), P = q => { const e = clamp(a + q * d, 0.44, TAU - 0.44); return [sin(e) * b * (1 + 0.05 * q), g(sin(e) * b, cos(e) * b) + y + up * q, cos(e) * b * (1 + 0.05 * q)]; }; K.rod(P(-1), P(0), 0.024 + 0.016 * hash(i), TWIG[i % 4], 3, { snow: i % 5 ? 0 : 0.6 }); K.rod(P(0), P(1), 0.02 + 0.014 * hash(i), TWIG[(i + 1) % 4], 3, { snow: i % 5 ? 0 : 0.6 }); }
  K.lathe([[2.2, 0.03 + g(0, 0)], [1.2, 0.05 + g(0, 0)], [0, 0.05 + g(0, 0)]], 12, 0xb79a62, 0, 0, 0); if (upto > 0.6) for (const [u, v, a] of [[0, -1.35, 0], [-1.15, -0.6, 0.9]]) K.in(u, g(u, v), v, a, () => K.lathe([[0.42, 0], [0.46, 0.2], [0.3, 0.32], [0, 0.33]], 9, 0xc6aa70));
}
// What lies about in each yard, and what is being made there: further on every month of the year from March, and begun again the next.
const PILE = (K, g, fn) => K.in(3.7, g(3.7, -2.5), -2.5, 0, () => fn()), WORK = (K, g, fn) => K.in(2.6, g(2.6, 0.4), 0.4, -0.25, () => fn());
const OWN = {
  Thora(K, g, s, out, k) { PILE(K, g, () => { for (let i = 0; i < 6; i++) K.in(0, 0.08 * i, 0, 0.05 * (i % 3 - 1), () => K.box(-1.05, 0, -0.6, 1.05, 0.06, 0.6, RUST[i % 4], { skip: '' })); }); WORK(K, g, () => { const n = 1 + Math.floor(k * 7); for (let i = 0; i < n; i++) K.in(-0.9 + i * 0.28, 0, 0, 0.1 * i, () => sheet(K, (a, t) => [0.25 * t * t, -0.1 + (1 + 0.16 * i) * t, (a - 0.5) * 1.2], 3, 3, 0.05, rust(i))); }); },
  Florian(K, g, s, out, k) { PILE(K, g, () => { for (let i = 0; i < 9; i++) K.in(-0.8 + 0.2 * i, 0.02 + 0.03 * i, 0.3 * (hash(i) - 0.5), i, () => leaf(K, 0.8, 0.5, PALETTES[0][i % 7], true)); }); WORK(K, g, () => { for (const [u, v] of [[-0.7, 0.5], [0.7, 0.5], [0, -0.7]]) K.rod([u, -0.1, v], [0, 2.6, 0], 0.035, BLACK, 5); }); const M = mobileOf(5, 0.42, 2 + Math.floor(k * 5)); M.node.position.set(2.6, 2.6 + g(2.6, 0.4), 0.4); const S = mobileOf(2, 0.26, 5); S.node.position.set(-3.6, 2.75, -0.5); out.nodes.push(M.node, S.node); out.parts.push(...M.parts, ...S.parts); },      // and a small one hung in the shed's front
  Ndidi(K, g, s, out, k) { PILE(K, g, () => { for (let i = 0; i < 40; i++) K.rod([-1.1, 0.05 + 0.5 * hash(i), 0.9 * (hash(i * 3) - 0.5)], [1.1 + 0.4 * hash(i * 5), 0.05 + 0.5 * hash(i * 7), 0.9 * (hash(i * 9) - 0.5)], 0.025, TWIG[i % 4], 3); }); K.in(2.6, 0, 0.4, 0, () => K.in(0, 0, 0, 0.6, () => { const n = Math.round(30 + 130 * k); for (let i = 0; i < n; i++) { const t = i / 160, y = 1.9 * t, r = 0.75 * (1 + 0.35 * sin(t * 3)), a = hash(i * 3) * TAU, P = q => [sin(a + q) * r, g(2.6, 0.4) + y + 0.12 * q, cos(a + q) * r]; K.rod(P(-0.5), P(0.5), 0.02, TWIG[i % 4], 3, { snow: 0 }); } })); },
  Odette(K, g, s, out, k) { PILE(K, g, () => { [RED, YELLOW, BLUE, ORANGE, GREEN].forEach((c, i) => K.lathe([[0.17, 0], [0.17, 0.34], [0.15, 0.34], [0.15, 0.3], [0, 0.3]], 9, c, -0.9 + 0.42 * i, 0, 0.25 * (i % 2))); for (let i = 0; i < 4; i++) K.rod([-1, 0.08 + 0.15 * (i >> 1), -0.45 + 0.2 * (i % 2)], [1.2, 0.08 + 0.15 * (i >> 1), -0.45 + 0.2 * (i % 2)], 0.08, 0x8b9196, 7); }); K.in(2.6, 0, 0.4, -0.3, () => K.in(0, 0, 0, 0, () => { const q = new Kit(1); q.m = K.m.clone().multiply(new THREE.Matrix4().makeScale(0.5, 0.5, 0.5)); const was = K.m; K.m = q.m; BUILD.ribbon(K, () => 0, { v: 2 }, out, 0.12 + 0.86 * k); K.m = was; })); },
  Magnus(K, g, s, out, k) { PILE(K, g, () => { for (let i = 0; i < 7; i++) boulder(K, -0.8 + 0.42 * (i % 5), 0.2 + 0.32 * Math.floor(i / 5), 0.35 * (hash(i) - 0.5), [0.3, 0.24, 0.28], i * 3); }); WORK(K, g, () => { const n = 1 + Math.floor(k * 9); let y = -0.05; for (let i = 0; i < n; i++) { const r = 0.62 - 0.05 * i, h = 0.3 - 0.018 * i; boulder(K, 0.05 * (i % 2 ? 1 : -1), y + h * 0.8, 0, [r, h, r * 0.85], 11 + i * 4); y += h * 1.5; } }); },
  Saskia(K, g, s, out, k) { PILE(K, g, () => { K.box(-0.9, 0, -0.5, 0.2, 0.5, 0.4, 0xb58a63, { skip: '' }); K.lathe([[0.3, 0], [0.32, 0.5], [0, 0.55]], 9, 0x8f8f88, 0.75, 0, 0); }); WORK(K, g, () => { K.box(-0.7, -0.1, -0.4, 0.7, 0.74, 0.4, OAK); K.box(-0.76, 0.74, -0.45, 0.76, 0.8, 0.45, 0x9c7a55, { skip: '' }); }); const n = 1 + Math.floor(k * 7); for (let i = 0; i < n; i++) { const u = 2.6 + (-0.6 + (i % 4) * 0.4) * cos(0.25), v = 0.4 + (i > 3 ? -0.2 : 0.18); out.cast.push({ who: HELD_OFF.folk[i], scale: 0.21, x: u, y: g(2.6, 0.4) + 0.8, z: v, a: 0.3 * (hash(i) - 0.5), want: { rest: i % 4 }, clay: i === n - 1 }); } },
  Fen(K, g, s, out, k) { PILE(K, g, () => { for (let i = 0; i < 9; i++) K.rod([-1.1, 0.1 + 0.19 * Math.floor(i / 4), -0.45 + 0.24 * (i % 4)], [1.1 - 0.1 * i, 0.1 + 0.19 * Math.floor(i / 4), -0.45 + 0.24 * (i % 4)], 0.09, [VERD, 0xb98a3e][i % 2], 8); }); WORK(K, g, () => { for (const e of [-1, 1]) K.rod([e, -0.1, 0], [e, 2.3, 0], 0.06, OAK, 6); K.rod([-1.1, 2.25, 0], [1.1, 2.25, 0], 0.06, OAK, 6); const n = 1 + Math.floor(k * 7); for (let i = 0; i < n; i++) { const u = -0.75 + i * 0.25, h = 1.5 - 0.13 * i; K.rod([u, 2.2, 0], [u, 2.0, 0], 0.006, 0xe5dcc4, 3, { snow: 0 }); K.lathe([[0.045, 0], [0.045, h], [0, h]], 7, 0xb98a3e, u, 2.0 - h, 0); } }); },
  Cyrus(K, g, s, out, k) { PILE(K, g, () => { K.box(-0.8, 0, -0.4, 0.7, 0.5, 0.4, 0x5a6266, { skip: '' }); for (let i = 0; i < 5; i++) K.in(-0.6 + 0.3 * i, 0.52, 0, i, () => K.box(-0.12, 0, -0.1, 0.12, 0.1, 0.1, [0xc9d4d8, WHITE, 0xd9604c][i % 3], { skip: '' })); }); const was = K.m, sub = { nodes: [], parts: [], cast: [], shine: out.shine }; K.in(2.6, g(2.6, 0.4), 0.4, 0, () => { K.m = K.m.clone().multiply(new THREE.Matrix4().makeScale(0.62, 0.62, 0.62)); BUILD.drop(K, () => 0, { v: 0 }, sub, 0.12 + 0.86 * k); }); K.m = was; for (const n of sub.nodes) { n.position.set(2.6, g(2.6, 0.4), 0.4); n.scale.setScalar(0.62); out.nodes.push(n); } },
};

// ---- Polished steel ----
// Turned shapes with smooth sides, for the pieces that show what is round them (artMirror.js).
class Turned {
  constructor() { this.p = []; this.n = []; this.i = []; }
  lathe(rings, n, x, y, z) { const v0 = this.p.length / 3, m = rings.length; rings.forEach(([r, h], j) => { const a = rings[Math.max(0, j - 1)], b = rings[Math.min(m - 1, j + 1)], dr = b[0] - a[0], dh = b[1] - a[1], l = Math.hypot(dr, dh) || 1; for (let i = 0; i <= n; i++) { const t = i * TAU / n; this.p.push(x + r * sin(t), y + h, z + r * cos(t)); this.n.push(sin(t) * dh / l, -dr / l, cos(t) * dh / l); } }); for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = v0 + j * (n + 1) + i, b = a + n + 1; this.i.push(a, a + 1, b + 1, a, b + 1, b); } }
  // A flat upright blade, both faces: its foot's middle, which way it faces, how wide and how tall; cut: how much lower its one top corner is.
  blade(x, y, z, a, w, h, cut) { const s = sin(a), c = cos(a); for (const e of [1, -1]) { const v0 = this.p.length / 3; for (const [u, t] of [[-w / 2, 0], [w / 2, 0], [w / 2, h - cut], [-w / 2, h]]) { this.p.push(x + c * u + s * 0.012 * e, y + t, z - s * u + c * 0.012 * e); this.n.push(s * e, 0, c * e); } this.i.push(...(e > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(k => v0 + k)); } }
  geometry() { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); G.setIndex(this.i); return G; }
  mesh(mat) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = true; return m; }
}

// ---- Bronzes of people ----
// Somebody posed as the game poses them (peopleMesh.js), cast: every corner put where its bone has it, all the figures of a work in one mesh.
const metal = new THREE.MeshLambertMaterial({ vertexColors: true });
function cast(list) {
  const p = [], n = [], c = [], a = V(0, 0, 0), b = V(0, 0, 0), M = new THREE.Matrix4(), O = new THREE.Matrix4(), N = new THREE.Matrix3(), base = new THREE.Color(BRONZE), clay = new THREE.Color(0xb9b2a4);
  for (const f of list) {
    const me = person(f.who); live(me, 0.02, { x: 0, y: 0, z: 0, face: 0, look: [0, 1.5, 4], ...f.want }); const G = me.geometry, P = G.attributes.position, Q = G.attributes.normal, B = G.attributes.skinIndex, C = G.attributes.color, I = G.index, bones = me.skeleton.boneMatrices;
    O.compose(V(f.x, f.y, f.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, f.a, 0)), V(f.scale, f.scale, f.scale)); N.setFromMatrix4(new THREE.Matrix4().makeRotationY(f.a));
    for (let k = 0; k < I.count; k++) { const v = I.getX(k); M.fromArray(bones, B.getX(v) * 16); a.fromBufferAttribute(P, v).applyMatrix4(M).applyMatrix4(O); b.fromBufferAttribute(Q, v).transformDirection(M).applyMatrix3(N); p.push(a.x, a.y, a.z); n.push(b.x, b.y, b.z); const l = 0.75 + 0.5 * (C.getX(v) * 0.3 + C.getY(v) * 0.5 + C.getZ(v) * 0.2), t = f.clay ? clay : base, worn = b.y > 0.6 ? 1.25 : 1; c.push(t.r * l * worn, t.g * l * worn, t.b * l * worn); }
    me.geometry.dispose();
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(G, metal); m.castShadow = true; return m;
}

// ---- All of them, as you go ----
const NEAR = 75, TURNING = 260;       // m: the plate and the bench; how far off what the wind turns still turns
export function createArtMesh({ scene, all, layer, mirror }) {
  const mirrors = mirror ? createMirrors({ scene, ...mirror }) : null, shiny = [];
  const list = all.map(o => ({ o, far: null, near: null, parts: [], step: -1, last: {} }));
  // How far on the piece in a yard is, in eighths, by the month the game shows (0 at the start of March).
  const eighth = month => Math.floor(((month % 12) + 12) % 12 / 12 * 8);
  function make(q, month) {
    const { o } = q, K = new Kit(400 + (o.v ?? 0)), out = { nodes: [], parts: [], cast: [], shine: () => q.mat ??= polish(o.x, o.y, o.z) }, G = new THREE.Group(); q.step = eighth(month); BUILD[o.k](K, o.ground, o, out, o.k === 'yard' ? q.step / 7 : 1);
    if (K.p.length) { q.body = K.finish(); G.add(q.body); } for (const n of out.nodes) G.add(n); if (out.cast.length) G.add(cast(out.cast)); G.position.set(o.x, o.y, o.z); G.rotation.y = o.a; if (layer !== undefined) G.traverse(m => { if (m.isMesh) m.layers.enable(layer); });
    if (q.far) scene.remove(q.far); q.far = G; if (q.mat) { const had = shiny.find(p => p.mat === q.mat); if (had) had.group = G; else shiny.push({ mat: q.mat, group: G, x: o.x, z: o.z }); } q.parts = out.parts; q.last = {}; q.kits = []; G.traverse(m => { if (m.userData.snow) q.kits.push(m); }); scene.add(G);
  }
  function makeNear(q) {
    const { o } = q, K = new Kit(3), G = new THREE.Group(), w = o.by === 'Ndidi' ? 1 : o.by === 'Magnus' ? 2 : 0;
    if (o.bench) { const b = o.bench, y = b.y - 0.45 - o.y; K.in(...rel(o, b.x, y, b.z), b.a - o.a, () => { if (w === 1) { K.in(-0.95, 0.23, 0, Math.PI / 2, () => K.lathe([[0, 0], [0.2, 0.01], [0.23, 0.1], [0.21, 1.8], [0, 1.9]], 9, 0x86694a), Math.PI / 2); } else { const c = w === 2 ? 0x97948b : 0x9b7d58; for (const u of [-0.62, 0.62]) K.box(u - 0.12, -0.2, -0.17, u + 0.12, 0.38, 0.17, 0x8b8880); K.box(-0.95, 0.38, -0.22, 0.95, 0.45, 0.22, c, { skip: '' }); } }); }
    if (o.plate) { const p = o.plate; K.in(...rel(o, p.x, p.y - o.y, p.z), p.a - o.a + (o.bench ? Math.PI : 0), () => { K.rod([0, -0.15, 0], [0, 0.92, 0], 0.025, 0x4b5155, 5); K.in(0, 0.96, 0, 0, () => { K.box(-0.34, -0.13, -0.02, 0.34, 0.13, 0, 0x4b5155, { skip: '' }); K.in(0, 0, 0.004, 0, () => K.sign(`${o.n}\n${o.by}`, 0.66, 0.24, { bg: 0xe9e4d6, fg: '#2b2a27', line: false })); }, -0.6); }); }
    if (K.p.length) G.add(K.finish()); G.position.set(o.x, o.y, o.z); G.rotation.y = o.a; q.near = G; q.nearKit = G.children[0]; scene.add(G);
  }
  const rel = (o, x, y, z) => { const s = sin(o.a), c = cos(o.a), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, y, dx * s + dz * c]; };
  let t = 0;
  return {
    list, mirrors, push(o, k = 2.2) { for (const p of list.find(q => q.o === o)?.parts ?? []) p.push(k * (0.6 + 0.6 * Math.random())); },
    // Every frame. eye: the camera's place; wind: [x, z], m/s; month: 0 to 12 from March; night 0 to 1; you: { x, z, sat }; iceAt(x, z), snowAt(x, z).
    frame(dt, { eye, wind, month, night, you, snowAt, iceAt, light, when }) {
      t += dt; let made = false; const blow = Math.hypot(...wind), from = Math.atan2(wind[0], wind[1]) - Math.PI / 2, dark = Math.round(night * 20) / 20;
      for (const q of list) {
        const { o } = q, d = Math.hypot(o.x - eye.x, o.z - eye.z), far = o.K.far;
        if (d < far && !made && (!q.far || o.k === 'yard' && d > 25 && q.step !== eighth(month))) { make(q, month); made = true; }
        if (!q.far) continue; q.far.visible = d < far + 20; if (!q.far.visible) { if (q.near) q.near.visible = false; continue; }
        if (d < NEAR && !q.near && !made && (o.bench || o.plate)) { makeNear(q); made = true; } if (q.near) q.near.visible = d < NEAR + 10;
        const snow = Math.round(snowAt(o.x, o.z) * 10) / 10; if (snow !== q.last.snow || q.near && !q.last.near) { q.last.snow = snow; q.last.near = !!q.near; for (const k of q.kits) k.userData.snow(snow); q.nearKit?.userData.snow(snow); } if (dark !== q.last.dark) { q.last.dark = dark; if (o.k === 'yard') q.body.userData.night(dark); }
        if (d < TURNING && q.parts.length) { const s = sin(o.a), c = cos(o.a), dx = you.x - o.x, dz = you.z - o.z, near = { u: dx * c - dz * s, v: dx * s + dz * c, sat: you.sat && Math.hypot(dx, dz) < 24, ice: o.k === 'float' && iceAt(o.x, o.z), sun: light?.dir, strong: light?.strong ?? 0 }; for (const p of q.parts) p.step(Math.min(dt, 0.05), blow, t, from, near); }
      }
      mirrors?.frame(dt, shiny, eye, when);
    },
  };
}
