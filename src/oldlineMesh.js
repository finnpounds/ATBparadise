// The Gap Line as it looks (oldline.js says what it is and where everything stands): the viaduct, the signals, the telegraph, the station that bakes, the water stop with a bath, the signal box somebody lives in.
// Each building is one mesh with its own light in it (homeMesh.js Kit); the posts, stones, poles and rails go in a mesh for every 400 m of line, so what is behind you isn't drawn; the arms, the lamps
// and the apple trees are instanced. The numbers are how it is drawn, after no one railway in particular: all guesses.
import * as THREE from 'three';
import { Kit, rgb, dice, IRON, FLOWERS } from './homeMesh.js';
import { armAt, ARCH } from './oldline.js';
import { Words, carve, chart, CHART } from './leftMesh.js';

export const BRICK = 0x9a5c4c, BOARD = 0xe6d9b8, ROOF = 0x4d5560, GREEN = 0x2f5a4a, CREAM = 0xf3e9d0;      // the stations' colours (stationMesh.js), left out in the weather
const TAU = Math.PI * 2, GRIT = 0xa39a88, RUST = 0x7a5140, SLEEPER = 0x5a4a3c, PLANK = 0x8f7a5c, BRASS = 0xc9a24a, LEAF = 0x5e7f44;

const board = (text, back = '#2f5a4a', front = '#f3e9d0', rule = true) => (q, w, h) => { q.fillStyle = back; q.fillRect(0, 0, w, h); if (rule) { q.strokeStyle = front; q.lineWidth = h * 0.05; q.strokeRect(h * 0.09, h * 0.09, w - h * 0.18, h - h * 0.18); } q.fillStyle = front; q.textAlign = 'center'; q.textBaseline = 'middle'; let z = h * 0.62; do { q.font = `700 ${z}px Georgia, serif`; z -= 2; } while (q.measureText(text).width > w - h * 0.6); q.fillText(text, w / 2, h * 0.54); };

// ---- smoke and steam: every plume on the line in one draw ----
export function plumes(list) {                          // { x, y, z, n, wide, tall, size, much, seed, tint }
  const p = [], s = [], q = [], r = dice(77);
  for (const o of list) for (let i = 0; i < o.n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * o.wide; p.push(o.x + Math.cos(a) * d, o.y, o.z + Math.sin(a) * d); s.push(r(), i / o.n, r()); q.push(o.tall, o.size, o.much, o.tint ?? 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(s, 3)); g.setAttribute('how', new THREE.Float32BufferAttribute(q, 4));
  const U = { at: { value: 0 }, big: { value: 900 }, light: { value: 1 }, wind: { value: new THREE.Vector2(0.6, 0.2) } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 seed; attribute vec4 how; uniform float at, big; uniform vec2 wind; varying float vA, vT;
      void main() { float t = fract(at * (0.05 + 0.02 * seed.x) + seed.y); vec3 p = position + vec3(wind.x * t * t * how.x * 0.45 + sin(at * 0.35 + seed.x * 20.0) * 0.3 * t, t * how.x, wind.y * t * t * how.x * 0.45 + cos(at * 0.3 + seed.z * 20.0) * 0.3 * t);
        vec4 e = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * e; float d = -e.z; vT = how.w; vA = how.z * smoothstep(0.0, 0.12, t) * (1.0 - t) * (1.0 - t) * smoothstep(0.6, 2.4, d) * exp(-d * 0.006); gl_PointSize = min(big * 0.6, big * projectionMatrix[1][1] * how.y * (0.35 + t) / max(d, 0.5)); }`,
    fragmentShader: 'uniform float light; varying float vA, vT; void main() { vec2 q = gl_PointCoord - 0.5; float k = max(0.0, 1.0 - 4.0 * dot(q, q)); gl_FragColor = vec4(vec3(0.93, 0.95, 0.97) * light * vT, vA * k * k * 0.5); }' }));
  m.onBeforeRender = R => { U.big.value = R.getRenderTarget()?.height ?? R.domElement.height; }; m.frustumCulled = false; m.renderOrder = 2; m.userData.U = U; return m;
}

// ---- the viaduct ----
function viaduct(br) {
  const k = new Kit(1887), L = br.len, fall = (br.yb - br.ya) / L, W = br.w / 2 + 0.42, y = u => fall * u, low = br.water - 1.6 - br.ya, mid = L / 2 - 0.4, R = ARCH.R, top = -1.75, r = k.r, COL = 1.85, ROW = 1.25;
  const arch = u => { const d = Math.abs(u - mid); return d >= R ? low : top - R + Math.sqrt(R * R - d * d); };
  const stone = (j, b = 1) => rgb(GRIT, b * (0.86 + r() * 0.24) * (j % 7 === 3 ? 0.93 : 1)), split = (a, b) => { const n = Math.ceil((b - a) / COL); return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n]); }, cols = [...split(-2.5, mid - R), ...split(mid - R, mid + R), ...split(mid + R, L + 2.5)];
  // The two faces, laid in blocks, each a little its own colour; what is under the arch is left open.
  for (const e of [-1, 1]) for (const [a, b] of cols) {
    const open = Math.abs((a + b) / 2 - mid) < R, A = open ? Math.max(arch(a), top - R) : low, B = open ? Math.max(arch(b), top - R) : low, t0 = y(a) - 0.25, t1 = y(b) - 0.25;
    for (let j = 0; ; j++) {
      const p0 = Math.max(A, t0 - j * ROW), p1 = Math.max(B, t1 - j * ROW), q0 = Math.max(A, p0 - ROW), q1 = Math.max(B, p1 - ROW); if (p0 <= A && p1 <= B) break;
      const c = stone(j, 1 - 0.18 * Math.min(1, j * ROW / 24)), P = [[e * W, q0, a], [e * W, q1, b], [e * W, p1, b], [e * W, p0, a]]; e > 0 ? k.quad(P[1], P[0], P[3], P[2], c) : k.quad(P[0], P[1], P[2], P[3], c);
    }
  }
  // The arch itself: its ring standing a hand out of the wall, and the vault.
  const N = 22, on = i => { const t = Math.PI * i / N; return [mid - Math.cos(t) * R, top - R + Math.sin(t) * R, mid - Math.cos(t) * (R + 1), top - R + Math.sin(t) * (R + 1)]; };
  for (let i = 0; i < N; i++) {
    const [a, p, a2, p2] = on(i), [b, q, b2, q2] = on(i + 1), c = rgb(0xb9b09c, 0.88 + r() * 0.2), X = W + 0.13;
    for (const e of [-1, 1]) { const Q = [[e * X, p, a], [e * X, q, b], [e * X, q2, b2], [e * X, p2, a2]]; e > 0 ? k.quad(Q[1], Q[0], Q[3], Q[2], c) : k.quad(Q[0], Q[1], Q[2], Q[3], c); const T = [[e * W, p2, a2], [e * W, q2, b2], [e * X, q2, b2], [e * X, p2, a2]]; e > 0 ? k.quad(T[1], T[0], T[3], T[2], c) : k.quad(T[0], T[1], T[2], T[3], c); }
    k.quad([-X, p, a], [X, p, a], [X, q, b], [-X, q, b], rgb(GRIT, 0.62 + r() * 0.12));
  }
  for (const [u, e] of [[mid - R, 1], [mid + R, -1]]) for (let j = 0; j * 2 < top - R - low; j++) { const t = top - R - j * 2, b = Math.max(low, t - 2), c = stone(j, 0.76); for (let i = 0; i < 3; i++) { const x0 = -W + i * 2 * W / 3, x1 = x0 + 2 * W / 3; e > 0 ? k.quad([x1, b, u], [x0, b, u], [x0, t, u], [x1, t, u], rgb(c, 0.95 + r() * 0.1)) : k.quad([x0, b, u], [x1, b, u], [x1, t, u], [x0, t, u], rgb(c, 0.95 + r() * 0.1)); } }
  // A wet line where the river has been, moss over it; a string course; the parapets, with a pillar at each end and over the crown.
  for (const e of [-1, 1]) {
    const seg = (a, b, w, h, up, c, x) => k.at(e * x, y(a) + up, a, 0, () => { const l = b - a, d = y(b) - y(a), P = (i, j, z) => [i * w / 2, j * h / 2 + (z ? d : 0), z ? l : 0]; k.quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, 0), P(-1, 1, 0), c); k.quad(P(1, -1, 1), P(1, -1, 0), P(1, 1, 0), P(1, 1, 1), c); k.quad(P(-1, -1, 0), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, 0), c); k.quad(P(-1, -1, 0), P(1, -1, 0), P(1, -1, 1), P(-1, -1, 1), rgb(c, 0.6)); });
    for (let a = -2.4; a < L + 2.4; a += 1.6) { const b = Math.min(L + 2.4, a + 1.6); seg(a, b, 0.42, 1.2, 0.2, stone(0, 1.02), W - 0.2); seg(a, b, 0.6, 0.14, 0.86, rgb(0xc4bba6, 0.92 + r() * 0.14), W - 0.2); seg(a, b, 0.62, 0.26, -0.42, rgb(0xb9b09c, 0.9 + r() * 0.12), W); }
    for (const u of [-2.4, mid, L + 2.4]) { k.box(0.72, 1.75, 0.95, stone(1, 1.04), e * (W - 0.16), y(u) + 0.35, u); k.box(0.9, 0.18, 1.12, 0xc9c0ab, e * (W - 0.16), y(u) + 1.3, u); k.drift(0.8, 1, e * (W - 0.16), y(u) + 1.39, u, 0.12); }
    for (let i = 0; i < 17; i++) { const u = r() * L, d = Math.abs(u - mid), t = y(u) - 0.6 - r() * (d > R ? 16 : Math.min(1.5, -arch(u) - 2)); k.at(e * (W + 0.1), t, u, 0, () => k.blob(0, 0, 0, 0.3 + r() * 0.5, 0.5 + r() * 0.8, rgb(LEAF, 0.7 + r() * 0.4), 0.3, 5)); }          // ivy, up the ends and along the top
  }
  // The road over it: the trail's gravel, and the timbers of the line showing through in the middle.
  for (let u = -0.4; u < L + 0.4; u += 1.5) { const b = Math.min(L + 0.4, u + 1.5); for (let i = 0; i < 4; i++) { const x0 = -W + 0.35 + i * (2 * W - 0.7) / 4, x1 = x0 + (2 * W - 0.7) / 4; k.quad([x0, y(b) + 0.012, b], [x1, y(b) + 0.012, b], [x1, y(u) + 0.012, u], [x0, y(u) + 0.012, u], rgb(0xb7ab92, 0.95 + r() * 0.1)); } }
  const g = k.build(); g.position.set(br.a[0], br.ya, br.a[1]); g.rotation.y = br.heading; return g;
}

// ---- what stands along the line, in lengths ----
function mast(k, s) {                                   // a signal's post: white, tarred at the foot, a ladder up the back and a spike on top
  const H = 5.7; k.box(0.2, 1.1, 0.2, 0x2f2b27, 0, 0.3, 0, 'd'); k.rod([0, 0.8, 0], [0, H, 0], 0.115, 0.085, 4, 0xe9e2d0); k.box(0.3, 0.1, 0.3, 0x2f2b27, 0, H, 0); k.rod([0, H, 0], [0, H + 0.55, 0], 0.06, 0.012, 5, 0x2f2b27); k.blob(0, H + 0.2, 0, 0.09, 0.1, 0x2f2b27, 0.02, 6);
  for (const e of [-0.14, 0.14]) k.bar([e, 0.1, -0.32], [e, H - 0.8, -0.24], 0.028, IRON); for (let y = 0.45; y < H - 0.8; y += 0.33) k.bar([-0.14, y, -0.31 + y * 0.013], [0.14, y, -0.31 + y * 0.013], 0.02, IRON);
  k.bar([0.09, H - 0.9, 0.06], [0.09, 0.5, 0.1], 0.02, IRON); k.box(0.2, 0.28, 0.24, 0x2f2b27, s.v > 0 ? 0.3 : -0.3, H - 0.62, 0); k.box(0.34, 0.05, 0.3, 0x2f2b27, s.v > 0 ? 0.2 : -0.2, H - 0.78, 0);
}
function pole(k) { k.rod([0, -0.4, 0], [0, 7.1, 0], 0.13, 0.09, 6, 0x6b5a48); for (const [y, w] of [[6.7, 1.5], [6.15, 1.2]]) { k.box(w, 0.1, 0.1, 0x5f5040, 0, y, 0.1); for (const e of [-1, -0.45, 0.45, 1]) k.rod([e * (w / 2 - 0.06), y + 0.05, 0.1], [e * (w / 2 - 0.06), y + 0.21, 0.1], 0.045, 0.03, 5, 0x7fc4ad); } }
const stones = {
  mile: k => { k.box(0.34, 0.9, 0.2, 0xe4dfd0, 0, 0.25, 0, 'd'); k.box(0.26, 0.1, 0.16, 0xd6d0bf, 0, 0.73, 0, 'd'); k.drift(0.3, 0.18, 0, 0.78, 0, 0.08); },
  whistle: k => { k.rod([0, -0.3, 0], [0, 1.25, 0], 0.045, 0.045, 5, 0x55504a); k.box(0.5, 0.5, 0.04, 0xe9e2d0, 0, 1.3, 0); },
};

export function drawOldLine(OLD, { at, long, bare }) {
  const all = new THREE.Group(), words = new Words(512, 2048), parts = [], spin = {}, place = (k, x, y, z, a, id, signs = [], far = 700) => { const g = k.build(); if (signs.length) { const w = words.mesh(signs); g.add(w); } g.position.set(x, y, z); g.rotation.y = a; g.updateMatrixWorld(true); all.add(g); parts.push(Object.assign(g, { kind: id, far: far ** 2, seen: {} })); return g; };
  const { bakery, bath, box } = OLD.sites;
  if (OLD.bridge) { const g = viaduct(OLD.bridge); all.add(g); g.updateMatrixWorld(true); parts.push(Object.assign(g, { kind: 'viaduct', far: 1500 ** 2, seen: {} })); }

  // ---- the furniture, by the 400 m ----
  const EVERY = 400;
  for (let c = 0; c * EVERY < long(); c++) {
    const k = new Kit(40 + c), [ox, oz] = at(c * EVERY + EVERY / 2), oy = bare(ox, oz), here = o => o.s >= c * EVERY && o.s < (c + 1) * EVERY, put = (o, fn, turn = 0) => k.at(o.x - ox, o.y - oy, o.z - oz, o.a + turn, () => fn(k, o)), signs = [];
    OLD.signals.filter(here).forEach(o => put(o, mast)); OLD.poles.flat().filter(here).forEach(o => put(o, pole));
    OLD.stones.filter(here).forEach(o => { put(o, stones[o.k]); const id = o.k === 'mile' ? String(o.n) : 'W', r = words.put(id + o.k, 64, 64, (q, w, h) => { q.fillStyle = '#2b2824'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 54px Georgia, serif'; q.fillText(id, w / 2, h * 0.54); }); for (const e of [0, Math.PI]) signs.push([r, 0.3, 0.3, o.x - ox + Math.sin(o.a + e) * (o.k === 'mile' ? 0.105 : 0.025), o.y - oy + (o.k === 'mile' ? 0.42 : 1.3), o.z - oz + Math.cos(o.a + e) * (o.k === 'mile' ? 0.105 : 0.025), o.a + e]); });
    OLD.apples.filter(here).forEach(o => put(o, k => { const lean = (k.r() - 0.5) * 0.4; k.rod([0, -0.3, 0], [lean, 1.35, 0.1], 0.15, 0.1, 6, 0x6d5c4b); for (const [x, y, z] of [[0.7, 2.3, 0.2], [-0.6, 2.4, 0.3], [0.1, 2.5, -0.7]]) k.rod([lean, 1.3, 0.1], [lean + x, y, z], 0.075, 0.03, 5, 0x6d5c4b); }));
    // The rails that are left: sunk in the gravel, the timbers between them level with it.
    for (const [a, b] of OLD.rails) for (let s = Math.max(a, c * EVERY); s < Math.min(b, (c + 1) * EVERY); s += 0.75) {
      const [x, z, h] = at(s), y = bare(x, z); if (k.r() < 0.86) k.at(x - ox, y - oy, z - oz, h, () => k.box(2.2 + k.r() * 0.25, 0.1, 0.24, rgb(SLEEPER, 0.8 + k.r() * 0.4), (k.r() - 0.5) * 0.12, -0.022, 0, 'd'), 0, 0);
      const e = Math.min(b, s + 0.75), [x2, z2, h2] = at(e), y2 = bare(x2, z2); for (const v of [-0.75, 0.75]) k.bar([x - ox + Math.cos(h) * v, y - oy + 0.012, z - oz - Math.sin(h) * v], [x2 - ox + Math.cos(h2) * v, y2 - oy + 0.012, z2 - oz - Math.sin(h2) * v], 0.075, rgb(RUST, 0.9 + k.r() * 0.2));
    }
    // Where it ends: two old rails bent up, and a beam across.
    for (const [s, turn] of [[1.2, 0], [long() - 1.2, Math.PI]]) if (s >= c * EVERY && s < (c + 1) * EVERY) { const [x, z, h] = at(s); k.at(x - ox, bare(x, z) - oy, z - oz, h + turn, () => { for (const e of [-0.75, 0.75]) { k.bar([e, 0, 1.7], [e, 1.05, 0.25], 0.1, RUST); k.bar([e, 0, 0], [e, 1.05, 0.25], 0.1, RUST); } k.box(2.5, 0.42, 0.24, 0xa8402f, 0, 0.98, 0.4); k.drift(2.4, 0.22, 0, 1.19, 0.4, 0.1); }); }
    for (const w of OLD.wigwags) if (here(w)) put(w, k => { k.rod([0, -0.2, 0], [0, 3.9, 0], 0.1, 0.08, 6, 0xe9e2d0); k.box(0.34, 0.5, 0.34, 0x55504a, 0, 0.1, 0, 'd'); k.box(1.5, 0.1, 0.1, 0xe9e2d0, w.v > 0 ? -0.6 : 0.6, 3.8, 0); k.box(0.32, 0.36, 0.24, 0x3a3835, w.v > 0 ? -1.2 : 1.2, 3.72, 0); k.blob(0, 3.98, 0, 0.17, 0.13, 0x8f8a7e, 0.02, 8); });
    if (k.P.length) place(k, ox, oy, oz, 0, 'line', signs, 460);
  }
  // The wires between the poles.
  { const p = []; for (const run of OLD.poles) for (let i = 1; i < run.length; i++) { const a = run[i - 1], b = run[i], l = Math.hypot(b.x - a.x, b.z - a.z); if (l > 100) continue; for (const [v, h] of [[-0.69, 6.9], [0.69, 6.9], [-0.54, 6.35], [0.54, 6.35]]) for (let j = 0; j < 7; j++) for (const t of [j / 7, (j + 1) / 7]) { const q = w => [w.x + Math.cos(w.a) * v, w.y + h, w.z - Math.sin(w.a) * v], A = q(a), B = q(b); p.push(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - l * 0.022 * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); spin.wires = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x3b3c3c, transparent: true, opacity: 0.55 })); all.add(spin.wires); }
  // The arms: red with a white bar, one glass red and one green, turning on the post's top.
  { const k = new Kit(3), H = 5.08; k.box(1.25, 0.27, 0.035, 0xb8392b, 0.74, 0, 0); k.box(0.14, 0.275, 0.042, 0xf2ece0, 1.1, 0, 0); k.box(0.3, 0.12, 0.05, IRON, 0.02, 0, 0); for (const [p, c] of [[[-0.3, 0.02], 0xd8402f], [[-0.21, -0.215], 0x3fae6a]]) { k.at(...p, 0, 0, () => k.ring(0.11, 0.035, 8, IRON, 0.04)); k.box(0.17, 0.17, 0.02, c, ...p, 0); }
    const m = k.build().userData.mesh, a = spin.arms = new THREE.InstancedMesh(m.geometry, m.material, OLD.signals.length); a.castShadow = true; a.frustumCulled = false; all.add(a);
    const G = spin.lamps = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 2.4, map: glowMap(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })), n = OLD.signals.length + OLD.wigwags.length; G.material.onBeforeCompile = function (sh, r) { THREE.Material.prototype.onBeforeCompile.call(this, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz *= 1.0 - 0.45 / length(mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;'); };      // in front of its own glass
    G.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.frustumCulled = false; G.renderOrder = 3; all.add(G);
    const M = new THREE.Matrix4(), E = new THREE.Euler(), pos = G.geometry.attributes.position, col = G.geometry.attributes.color, RED = [1, 0.13, 0.06], GO = [0.12, 1, 0.42];
    spin.set = (s, night, i = s.n) => { const over = s.v > 0 ? Math.PI : 0; M.makeRotationFromEuler(E.set(0, s.a + over, -armAt(s), 'YXZ')).setPosition(s.x, s.y + H, s.z); a.setMatrixAt(i, M); a.instanceMatrix.needsUpdate = true;
      const q = over ? 0.3 : -0.3, c = s.k > 0.5 ? GO : RED, b = 0.12 + 0.88 * night; pos.setXYZ(i, s.x + Math.cos(s.a) * q, s.y + H + 0.02, s.z - Math.sin(s.a) * q); col.setXYZ(i, c[0] * b, c[1] * b, c[2] * b); pos.needsUpdate = col.needsUpdate = true; };
    spin.lampOf = (i, x, y, z, on) => { pos.setXYZ(i, x, y, z); col.setXYZ(i, on, on * 0.13, on * 0.06); pos.needsUpdate = col.needsUpdate = true; };
    OLD.signals.forEach(s => spin.set(s, 0)); }
  // The wigwags' swinging discs.
  spin.wig = OLD.wigwags.map(w => { const k = new Kit(5); k.bar([0, 0, 0], [0, -0.75, 0], 0.045, 0xe9e2d0); k.at(0, -1, 0, 0, () => { for (const e of [-1, 1]) { k.at(0, 0, 0, e < 0 ? Math.PI : 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; k.tri([0, 0, 0.03], [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.03], [Math.cos(b) * 0.32, Math.sin(b) * 0.32, 0.03], rgb(0xf0e9d8)); k.tri([0, 0, 0.034], [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.034], [Math.cos(b) * 0.22, Math.sin(b) * 0.22, 0.034], rgb(0xb8392b)); } }); } k.ring(0.32, 0.04, 12, IRON, 0.07); });
    const m = k.build().userData.mesh; m.position.set(w.x + Math.cos(w.a) * (w.v > 0 ? -1.2 : 1.2), w.y + 3.55, w.z - Math.sin(w.a) * (w.v > 0 ? -1.2 : 1.2)); m.rotation.order = 'YXZ'; m.rotation.y = w.a; m.matrixAutoUpdate = true; all.add(m); return m; });
  // The apple trees' crowns: white in the spring, green, hung with red, bare.
  { const n = OLD.apples.length, k = new Kit(9); for (const [x, y, z, r] of [[0.75, 2.5, 0.2, 1], [-0.65, 2.6, 0.35, 0.95], [0.1, 2.75, -0.75, 1], [0.1, 3.3, 0, 0.95]]) k.blob(x, y, z, r, r * 0.8, 0xffffff, 0.16, 6);
    const m = k.build().userData.mesh, a = spin.crowns = new THREE.InstancedMesh(m.geometry, m.material, n), f = spin.fruit = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), new THREE.MeshLambertMaterial({ color: 0xc23b2c, flatShading: true }), n * 22), M = new THREE.Matrix4(), r = dice(12), c = new THREE.Color(); a.castShadow = true;
    OLD.apples.forEach((o, i) => { const s = 0.85 + r() * 0.35; M.makeRotationY(r() * TAU).scale(new THREE.Vector3(s, s, s)).setPosition(o.x, o.y - 0.1, o.z); a.setMatrixAt(i, M); a.setColorAt(i, c.set(0x6d9048)); for (let j = 0; j < 22; j++) { const t = r() * TAU, q = 1.1 + r() * 0.6, up = j < 16 ? 1.75 + r() * 1.3 : -99; const X = o.x + Math.cos(t) * q * s, Z = o.z + Math.sin(t) * q * s; M.makeTranslation(X, up < 0 ? bare(X, Z) + 0.06 : o.y + up * s, Z); f.setMatrixAt(i * 22 + j, M); } });
    a.computeBoundingSphere(); f.computeBoundingSphere(); all.add(a, f); let was = null;
    spin.season = month => { if (month === was) return; was = month; const m = Math.floor(month) % 12, look = m === 4 ? 0xf6dfe2 : m === 3 ? 0xb9c98c : m >= 5 && m <= 8 ? 0x6d9048 : m === 9 ? 0xa9a146 : m === 10 ? 0xb98a45 : null; a.visible = look !== null; f.visible = m >= 7 && m <= 10; if (look !== null) { OLD.apples.forEach((_, i) => a.setColorAt(i, c.set(look).multiplyScalar(0.92 + ((i * 37) % 11) / 60))); a.instanceColor.needsUpdate = true; } }; }

  if (bakery) { const signs = []; place(drawBakery(bakery, words, signs), bakery.x, bakery.y, bakery.z, bakery.yaw, 'bakery', signs); }
  if (bath) { const signs = []; place(drawBath(bath, words, signs), bath.x, bath.y, bath.z, bath.yaw, 'bath', signs); }
  if (box) { const signs = []; place(drawBox(box, words, signs, bare), box.x, box.y, box.z, box.yaw, 'box', signs); }
  return { all, parts, spin, words };
}
function glowMap() { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.12, 'rgba(255,255,255,0.75)'); a.addColorStop(0.3, 'rgba(255,255,255,0.16)'); a.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

// ---- parts the three of them share ----
function platform(k, x0, x1, z0, z1, y, edge = 0xcfc6b0) { const n = Math.round((x1 - x0) / 1.6); for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, x = x0 + (i + 0.5) * w; k.box(w, 0.9, z1 - z0 - 0.4, rgb(0xa7927a, 0.93 + k.r() * 0.12), x, y - 0.45, (z0 + z1 - 0.4) / 2, 'dlr'); k.box(w - 0.02, 0.92, 0.42, rgb(edge, 0.93 + k.r() * 0.12), x, y - 0.455, z1 - 0.2, 'd'); } for (const e of [x0, x1]) k.box(0.1, 0.9, z1 - z0, 0x9a8a74, e, y - 0.46, (z0 + z1) / 2, 'd'); k.drift(x1 - x0, z1 - z0 - 0.3, (x0 + x1) / 2, y, (z0 + z1) / 2, 0.08); }
function bracket(k, x, y, z, out, drop, c = GREEN) { k.bar([x, y, z], [x, y, z + out], 0.09, c); k.bar([x, y, z + 0.03], [x, y - drop, z + 0.03], 0.09, c); let was = null; for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 2, p = [x, y - drop + Math.sin(t) * drop, z + 0.05 + (1 - Math.cos(t)) * out * 0.86]; if (was) k.bar(was, p, 0.065, c); was = p; } }
function flowers(k, x, y, z, w, d, n, up = 0.4) { for (let i = 0; i < n; i++) { const a = x + (k.r() - 0.5) * w, b = z + (k.r() - 0.5) * d, h = up * (0.6 + k.r() * 0.7); k.blob(a, y + h * 0.35, b, 0.15, h * 0.4, rgb(LEAF, 0.8 + k.r() * 0.4), 0.3, 4); k.blob(a, y + h * 0.8, b, 0.1 + k.r() * 0.05, 0.09, FLOWERS[(k.r() * 5) | 0], 0.25, 5); } }
// A fire's mouth: black, but for what burns in it, brightest low down.
function embers(k, id, x0, x1, y0, y1, z, spill) { const from = k.P.length / 3, m = (y0 + y1) / 2; for (const [a, b] of [[y0, m], [m, y1]]) k.quad([x0, a, z], [x1, a, z], [x1, b, z], [x0, b, z], 0x1d120e); const w = y => 1.25 * (1 - 0.75 * (y - y0) / (y1 - y0)); k.shine(id, from, [y0, y0, m, y0, m, m, m, m, y1, m, y1, y1].map(y => w(y)), [(x0 + x1) / 2, m, z], x1 - x0, y1 - y0, spill); }
function bench(k, x, y, z, yaw, w = 1.6, c = GREEN) { k.at(x, y, z, yaw, () => { for (let i = 0; i < 3; i++) k.box(w, 0.04, 0.12, rgb(PLANK, 0.92 + i * 0.07), 0, 0.45, -0.14 + i * 0.14); for (let i = 0; i < 2; i++) k.box(w, 0.13, 0.035, rgb(PLANK, 0.95 + i * 0.08), 0, 0.66 + i * 0.19, -0.23 - i * 0.03); for (const e of [-1, 1]) { k.box(0.07, 0.45, 0.4, c, e * (w / 2 - 0.12), 0.21, 0, 'ud'); k.bar([e * (w / 2 - 0.12), 0.4, -0.2], [e * (w / 2 - 0.12), 0.96, -0.29], 0.07, c, true); } k.drift(w, 0.4, 0, 0.47, 0, 0.1); }); }

function drawBakery(b, words, signs) {
  const k = new Kit(503), D = b.deck, x0 = -4, x1 = 7, z0 = -3.1, z1 = 3.1, E = 3.75, r = k.r;
  platform(k, -13.5, 11.5, 3.1, 7.45, D);
  // The station: brick to the sills, boards over, a steep slate roof and an awning on iron brackets the whole length of the platform.
  k.gable({ x0, x1, z0, z1, y0: 1.35, e: E, r: 6.3, over: 0.4, rake: 0.45, wall: BOARD, roof: ROOF, trim: GREEN, foot: BRICK, gutter: true, sides: 'fklr' });
  for (const [x, y] of [[x0, 1], [x1, -1]]) k.at(x, E + 1.2, 0, -y * Math.PI / 2, () => { k.ring(0.42, 0.09, 12, GREEN, 0.08); k.window('eye', 0, 0, 0.55, 0.55, { trim: GREEN, over: 0, head: false }); });
  k.at(0, 0, z1, 0, () => {
    k.window('a', -2.9, 1.95, 1.05, 1.35, { trim: GREEN, sash: CREAM, curtain: 0xd9a45a, plant: true }); k.window('b', 0.2, 1.95, 1.05, 1.35, { trim: GREEN, sash: CREAM });
    k.door(-1.35, D, 1.0, 2.2, 0x2f5a4a, { trim: GREEN, glass: 'half' }); k.door(5.9, D, 0.95, 2.2, 0x2f5a4a, { trim: GREEN, glass: 'half' });
    // The ticket window, its counter still at a height for passengers: the sash is up, and there is bread where the tickets were.
    k.window('ticket', 3.3, 2.0, 1.9, 1.2, { trim: GREEN, sash: CREAM, over: 0, bars: false }); k.box(2.3, 0.07, 0.5, PLANK, 3.3, 1.36, 0.2); for (let i = 0; i < 5; i++) k.at(2.6 + i * 0.35, 1.47, 0.24, r() * 0.6, () => k.blob(0, 0, 0, 0.14, 0.09, rgb(0xc98a45, 0.85 + r() * 0.3), 0.08, 6));
    for (const x of [-3.6, -0.55, 1.7, 4.95, 6.7]) bracket(k, x, 3.14, 0.02, 1.75, 0.95);
    // the awning, and its edge of cut boards
    k.at(1.5, 3.5, 0, 0, () => { const w = 11.8, o = 2.5, n = 8; for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n, c = a + w / n; k.quad([a, -0.32, o], [c, -0.32, o], [c, 0, 0], [a, 0, 0], rgb(ROOF, 0.95 + r() * 0.12)); k.quad([c, -0.38, o], [a, -0.38, o], [a, -0.06, 0], [c, -0.06, 0], rgb(CREAM, 0.72)); } k.box(w, 0.1, 0.05, GREEN, 0, -0.36, o); for (let i = 0; i < 46; i++) { const x = -w / 2 + (i + 0.5) * w / 46; k.tri([x - w / 92, -0.4, o + 0.02], [x, -0.62, o + 0.02], [x + w / 92, -0.4, o + 0.02], rgb(i % 2 ? CREAM : GREEN)); k.tri([x, -0.62, o + 0.018], [x - w / 92, -0.4, o + 0.018], [x + w / 92, -0.4, o + 0.018], rgb(i % 2 ? CREAM : GREEN, 0.7)); } });
  });
  for (const x of [-2.1, 1.75, 5]) k.lamp(x, 2.72, z1 + 1.5, { size: 0.16, tall: 0.24, reach: 4.4, power: 0.85 });
  k.at(x1, 0, 0, Math.PI / 2, () => { k.window('c', 0, 2.1, 1.05, 1.35, { trim: GREEN, sash: CREAM, box: BRICK }); }); k.at(0, 0, z0, Math.PI, () => { k.window('d', -4, 2.1, 1.05, 1.35, { trim: GREEN, sash: CREAM }); k.window('e', 0.5, 2.1, 1.05, 1.35, { trim: GREEN, sash: CREAM }); });
  k.chimney(4.3, -0.6, 0.7, 0.55, 5.4, 7.6, BRICK);
  // The goods shed, brick, with the big door slid back: the ovens are inside, and the fire in the left one can be seen from the line.
  { const a0 = -11.6, a1 = -4.9, f = 2.35, bk = -3.1, xm = (a0 + a1) / 2; k.gable({ x0: a0, x1: a1, z0: bk, z1: f, y0: 0.35, e: 3.3, r: 5.3, over: 0.4, rake: 0.3, wall: BRICK, roof: ROOF, trim: GREEN, foot: 0x7d7468, step: 0.26, holes: { f: [[-1.75, 1.75, 0.2, 2.85]] }, corners: false });
    const d = f - 1.7, L = xm - 1.75, Q = xm + 1.75; k.quad([L, 0.36, f], [Q, 0.36, f], [Q, 0.36, d], [L, 0.36, d], 0x8c7a64); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const w = 3.5 / 6, h = 0.36; if ((i === 1 || i === 2) && j > 1 && j < 4 || (i === 4 && j > 1 && j < 4)) continue; k.quad([L + i * w, 0.36 + j * h, d], [L + (i + 1) * w, 0.36 + j * h, d], [L + (i + 1) * w, 0.36 + (j + 1) * h, d], [L + i * w, 0.36 + (j + 1) * h, d], rgb(0xb5654a, 0.75 + r() * 0.35)); }
    k.quad([L, 0.36, f], [L, 0.36, d], [L, 2.87, d], [L, 2.87, f], 0xc9b48c); k.quad([Q, 0.36, d], [Q, 0.36, f], [Q, 2.87, f], [Q, 2.87, d], 0xc9b48c); k.quad([Q, 2.87, f], [L, 2.87, f], [L, 2.87, d], [Q, 2.87, d], 0x5f5040);
    embers(k, 'oven', L + 0.58, L + 1.76, 1.05, 1.82, d - 0.3, 3.4); embers(k, 'oven', L + 2.33, L + 2.92, 1.05, 1.82, d - 0.3, 2.4); for (const [x, w] of [[L + 1.17, 1.3], [L + 2.63, 0.72]]) { k.box(w, 0.1, 0.4, 0x55504a, x, 1.05, d - 0.1); k.box(w, 0.12, 0.2, 0x55504a, x, 1.86, d - 0.02); }
    k.box(1.2, 0.06, 0.5, PLANK, Q - 0.62, 1.2, f - 0.55); for (const e of [-0.55, 0.55]) k.box(0.06, 0.85, 0.45, 0x5f5040, Q - 0.62 + e, 0.78, f - 0.55); for (let i = 0; i < 6; i++) k.blob(Q - 1.1 + i * 0.19, 1.3, f - 0.45 - (i % 2) * 0.2, 0.1, 0.075, rgb(0xd9a45a, 0.85 + r() * 0.3), 0.06, 6);
    k.box(1.75, 2.65, 0.07, 0x3a6a58, a0 + 0.55, 1.6, f + 0.1); for (const e of [-1, 1]) k.bar([a0 + 0.55 - e * 0.8, 0.4, f + 0.16], [a0 + 0.55 + e * 0.8, 2.85, f + 0.16], 0.07, 0x2f5a4a); k.bar([a0 - 0.2, 2.98, f + 0.12], [a1, 2.98, f + 0.12], 0.05, IRON);
    k.chimney(-10.1, -1.2, 1.05, 1.05, 3.4, 6.6, BRICK); k.at(a0 - 0.45, 0, -1, Math.PI / 2, () => { for (let y = 0; y < 5; y++) for (let i = 0; i < 9 - y % 2; i++) k.rod([-1.3 + i * 0.3 + (y % 2) * 0.15, 0.15 + y * 0.24, 0.35], [-1.3 + i * 0.3 + (y % 2) * 0.15, 0.15 + y * 0.24, -0.35], 0.14, 0.14, 5, rgb(0xb08a5c, 0.8 + r() * 0.35)); }); }
  // The luggage barrow with the day's bread on it; a stack of flour; a bench; pots by the door.
  k.at(b.cart ? 3.3 : 0, D, 4.05, 0, () => { k.box(1.9, 0.08, 0.8, PLANK, 0, 0.62, 0); for (const z of [-0.3, 0.3]) k.bar([-1.5, 0.95, z], [0.95, 0.56, z], 0.06, GREEN, true); for (const e of [-1, 1]) k.at(0.5, 0.3, e * 0.42, 0, () => { k.ring(0.27, 0.06, 10, IRON, 0.05); for (let i = 0; i < 3; i++) { const t = i / 3 * Math.PI; k.bar([Math.cos(t) * -0.26, Math.sin(t) * -0.26, 0], [Math.cos(t) * 0.26, Math.sin(t) * 0.26, 0], 0.035, GREEN); } }); k.box(0.08, 0.6, 0.6, GREEN, -0.7, 0.3, 0);
    for (let i = 0; i < 3; i++) { const x = -0.6 + i * 0.62; k.box(0.56, 0.16, 0.66, rgb(0xb08a5c, 0.9 + i * 0.06), x, 0.74, 0, 'u'); for (let j = 0; j < 6; j++) i === 1 ? k.blob(x - 0.12 + (j % 2) * 0.24, 0.84, -0.2 + ((j / 2) | 0) * 0.2, 0.13, 0.1, rgb(0xc27a3a, 0.85 + r() * 0.35), 0.06, 6) : k.at(x - 0.16 + (j % 3) * 0.16, 0.84 + (j > 2 ? 0.08 : 0), 0, 0, () => k.rod([0, 0, -0.29], [0, 0.02, 0.29], 0.06, 0.05, 6, rgb(i ? 0xd09a55 : 0xb87238, 0.85 + r() * 0.3))); } });
  bench(k, -3.1, D, 3.5, 0, 1.7); for (const x of [-0.65, -2.05, 5.2]) { k.rod([x, D, 3.45], [x, D + 0.32, 3.45], 0.15, 0.2, 7, BRICK); flowers(k, x, D + 0.28, 3.45, 0.3, 0.3, 5, 0.34); }
  for (let i = 0; i < 4; i++) k.at(-5.6 + (i % 2) * 0.55, D + 0.13 + ((i / 2) | 0) * 0.24, 3.55, 0.1 * i, () => k.box(0.55, 0.24, 0.36, rgb(0xe9e2d0, 0.88 + r() * 0.14), 0, 0, 0));
  k.at(8.6, D, 4.1, 0.25, () => k.bike(0x5f8f98, { basket: true }));
  // The board with its name, end on to the line so it can be read coming; and one that somebody chalked.
  { const [r, n] = carve(words, 'O + H  ’61'), h = 0.1; signs.push([r, h * n, h, -3.45, D + 0.66, 3.5 - 0.23 + 0.0185, 0]); }      // (leftThings.js)
  const T = words.put('TANSY', 512, 104, board('TANSY')), C = words.put('BREAD', 200, 128, (q, w, h) => { q.fillStyle = '#26302c'; q.fillRect(0, 0, w, h); q.fillStyle = '#f0ead8'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '54px "Bradley Hand", "Comic Sans MS", cursive'; q.fillText('bread', w / 2, h * 0.4); q.lineWidth = 3; q.strokeStyle = '#f0ead8'; q.beginPath(); q.moveTo(46, 92); q.quadraticCurveTo(100, 108, 154, 88); q.stroke(); });
  for (const z of [4.5, 5.9]) k.box(0.1, 2.5, 0.1, GREEN, 10.4, D + 1.2, z, 'd'); k.box(0.07, 0.42, 1.95, GREEN, 10.4, D + 2.05, 5.2); k.drift(0.1, 1.9, 10.4, D + 2.26, 5.2, 0.1);
  for (const e of [-1, 1]) signs.push([T, 1.9, 0.38, 10.4 + e * 0.04, D + 2.05, 5.2, e * Math.PI / 2]); signs.push([T, 3.2, 0.6, 1.5, 4.55, 3.62 + 0.42, 0]); k.box(3.3, 0.7, 0.06, GREEN, 1.5, 4.55, 3.98);
  for (const e of [-1, 1]) k.at(4.9, D, 5.0, e > 0 ? 0.9 : 0.9 + Math.PI, () => k.box(0.62, 0.85, 0.03, 0x5f5040, 0, 0.42, 0.13, '')); { const s = Math.sin(0.9), c = Math.cos(0.9); signs.push([C, 0.52, 0.36, 4.9 + s * 0.15, D + 0.6, 5.0 + c * 0.15, 0.9], [C, 0.52, 0.36, 4.9 - s * 0.15, D + 0.6, 5.0 - c * 0.15, 0.9 + Math.PI]); }
  return k;
}

function drawBath(b, words, signs) {
  const k = new Kit(1012), D = b.deck, r = k.r, t = b.tub;
  // The tank: staves and hoops on four legs, up where the brook can fill it, moss down the side it drips.
  { const x = 7.2, z = 1.6, lo = 3.5, hi = 6.0, R = 1.75, n = 14; for (const i of [-1, 1]) for (const j of [-1, 1]) { k.bar([x + i * 1.4, -1.5, z + j * 1.4], [x + i * 1.1, lo, z + j * 1.1], 0.26, 0x6b5a48); k.bar([x + i * 1.36, 0.2, z + j * 1.36], [x - i * 1.14, lo - 0.2, z + j * 1.14], 0.11, 0x6b5a48); k.bar([x + i * 1.36, 0.2, z + j * 1.36], [x + i * 1.14, lo - 0.2, z - j * 1.14], 0.11, 0x6b5a48); } for (let i = -2; i <= 2; i++) k.box(0.3, 0.16, 3.7, 0x5f5040, x + i * 0.72, lo - 0.02, z);
    const P = (i, y, q) => [x + Math.cos(i / n * TAU) * q, y, z - Math.sin(i / n * TAU) * q]; for (let i = 0; i < n; i++) { const c = rgb(0x8a6b4c, 0.82 + r() * 0.34); k.quad(P(i, lo, R), P(i + 1, lo, R), P(i + 1, hi, R * 0.95), P(i, hi, R * 0.95), c); k.tri([x, hi + 0.95, z], P(i, hi - 0.05, R + 0.22), P(i + 1, hi - 0.05, R + 0.22), rgb(ROOF, 0.85 + r() * 0.25)); k.tri(P(i + 1, hi - 0.05, R + 0.22), P(i, hi - 0.05, R + 0.22), [x, hi, z], rgb(0x5f5040, 0.6)); for (const y of [lo + 0.35, lo + 1.2, hi - 0.4]) { const q = R * (1 - 0.05 * (y - lo) / (hi - lo)) + 0.02; k.quad(P(i, y, q), P(i + 1, y, q), P(i + 1, y + 0.09, q), P(i, y + 0.09, q), IRON); } }
    k.blob(x, hi + 0.98, z, 0.13, 0.16, 0x55504a, 0.05, 6); for (let i = 0; i < 7; i++) { const q = 3.6 + r() * 1.2; k.blob(x + Math.cos(q) * (R + 0.02), lo + r() * 0.6, z - Math.sin(q) * (R + 0.02), 0.2 + r() * 0.2, 0.3 + r() * 0.3, rgb(0x6f8a48, 0.8 + r() * 0.4), 0.25, 5); }
    k.rod([x, lo, z], [x, 0.4, z], 0.16, 0.16, 7, 0x4b5450); k.rod([x, 0.5, z], [x, 0.5, 6.6], 0.13, 0.13, 7, 0x4b5450); k.box(0.5, 0.6, 0.5, 0x8f8a7e, x, 0.25, 4.4, 'd');
    // the crane: a column by the line, its arm out over the middle of it, a leather sleeve hanging and a chain to pull
    const C = b.line - 0.2; k.box(0.62, 0.4, 0.62, 0x8f8a7e, x, 0.05, 6.6, 'd'); k.rod([x, 0.1, 6.6], [x, 3.5, 6.6], 0.16, 0.12, 8, GREEN); k.rod([x, 0.55, 6.6], [x, 0.75, 6.6], 0.23, 0.23, 8, GREEN); k.rod([x, 3.3, 6.6], [x, 3.55, C - 0.2], 0.12, 0.1, 8, GREEN); k.bar([x, 4.3, 6.6], [x, 3.56, C - 0.6], 0.035, IRON); k.rod([x, 3.5, 6.6], [x, 4.35, 6.6], 0.07, 0.05, 6, GREEN); k.blob(x, 4.4, 6.6, 0.1, 0.12, BRASS, 0.03, 6); k.rod([x, 3.6, C - 0.2], [x, 2.75, C], 0.12, 0.16, 8, 0x4a3a2c); k.bar([x + 0.3, 3.45, C - 0.6], [x + 0.3, 2.05, C - 0.6], 0.025, BRASS); k.at(x + 0.3, 1.98, C - 0.6, 0, () => k.ring(0.08, 0.03, 8, BRASS, 0.03)); }
  // The bathhouse: boards, a tall roof with a louvre along it for the steam, a door to the deck.
  k.gable({ x0: -1.5, x1: 3.9, z0: -1.8, z1: 2.2, y0: 0.55, e: 2.9, r: 5.0, over: 0.55, rake: 0.4, wall: BOARD, roof: ROOF, trim: GREEN, foot: BRICK, gutter: true });
  k.box(1.7, 0.6, 0.7, GREEN, 1.2, 5.2, 0.2); for (const e of [-1, 1]) { for (let i = 0; i < 4; i++) k.box(1.5, 0.05, 0.05, CREAM, 1.2, 5.0 + i * 0.13, 0.2 + e * 0.37); } k.at(1.2, 5.45, 0.2, 0, () => { for (const y of [0, Math.PI]) k.at(0, 0, 0, y, () => k.slope(-1.05, 1.05, 0.5, 0.4, 0.15, ROOF, { trim: GREEN, step: 0.2, gutter: false })); });
  k.at(0, 0, 2.2, 0, () => { k.window('a', 0, 1.75, 0.95, 1.1, { trim: GREEN, sash: CREAM, curtain: 0xc9d8d2, box: BRICK }); k.window('b', 2.4, 1.75, 0.95, 1.1, { trim: GREEN, sash: CREAM, curtain: 0xc9d8d2, box: BRICK }); }); k.at(0, 0, -1.8, Math.PI, () => { k.door(0.55, D, 0.95, 2.1, 0x7f4a35, { trim: GREEN, glass: 'half' }); k.window('c', -1.6, 1.8, 0.95, 1.1, { trim: GREEN, sash: CREAM }); }); k.at(-1.5, 0, 0, -Math.PI / 2, () => k.window('d', -0.2, 1.8, 0.95, 1.1, { trim: GREEN, sash: CREAM }));
  // The deck, the bath in the corner of it with the best of the view, its copper and its pipe, wood for the day.
  { const z0 = -6.8, z1 = -1.8, n = 25; for (let i = 0; i < n; i++) k.box(10.8, 0.06, (z1 - z0) / n - 0.02, rgb(PLANK, 0.86 + r() * 0.26), -3.1, D - 0.03, z0 + (i + 0.5) * (z1 - z0) / n, 'd'); k.box(10.8, 0.22, 0.1, 0x6b5a48, -3.1, D - 0.17, z0); k.box(0.1, 0.22, z1 - z0, 0x6b5a48, -8.5, D - 0.17, (z0 + z1) / 2); for (let x = -8.2; x < 2.4; x += 2.1) for (const z of [z0 + 0.2, -4.2]) k.box(0.18, 5, 0.18, 0x6b5a48, x, D - 2.6, z, 'ud'); k.box(7, 0.06, 3.6, rgb(PLANK, 0.95), -5, D - 0.03, 0, 'd'); k.box(7, 0.2, 0.1, 0x6b5a48, -5, D - 0.16, 1.8); k.drift(10.4, 4.6, -3.1, D, -4.3, 0.07); }
  { const n = 16, T = D + 0.78, P = (i, y, q) => [t.u + Math.cos(i / n * TAU) * q, y, t.w - Math.sin(i / n * TAU) * q]; for (let i = 0; i < n; i++) { const c = rgb(0xa67c52, 0.82 + r() * 0.34); k.quad(P(i, D, t.r + 0.06), P(i + 1, D, t.r + 0.06), P(i + 1, T, t.r + 0.12), P(i, T, t.r + 0.12), c); k.quad(P(i + 1, D + 0.3, t.r - 0.03), P(i, D + 0.3, t.r - 0.03), P(i, T, t.r), P(i + 1, T, t.r), rgb(c, 0.75)); k.quad(P(i, T, t.r + 0.13), P(i + 1, T, t.r + 0.13), P(i + 1, T, t.r - 0.01), P(i, T, t.r - 0.01), rgb(c, 1.12)); for (const y of [D + 0.14, D + 0.56]) k.quad(P(i, y, t.r + 0.125), P(i + 1, y, t.r + 0.125), P(i + 1, y + 0.06, t.r + 0.13), P(i, y + 0.06, t.r + 0.13), BRASS); k.tri([t.u, D + t.y, t.w], P(i, D + t.y, t.r), P(i + 1, D + t.y, t.r), rgb(0x7fb3a8), rgb(0x5f9a94), rgb(0x5f9a94)); }
    const [x, z] = [t.u + 1.85, t.w + 0.5]; k.rod([x, D, z], [x, D + 1.0, z], 0.36, 0.36, 9, 0xb8703f); k.rod([x, D + 1.0, z], [x, D + 1.25, z], 0.36, 0.1, 9, 0xc27f4a); k.rod([x, D + 1.2, z], [x, D + 3.3, z], 0.08, 0.08, 6, IRON); k.rod([x, D + 3.3, z], [x, D + 3.42, z], 0.17, 0.03, 6, IRON); k.rod([x - 0.2, D + 0.62, z - 0.1], [t.u + 1.2, D + 0.62, t.w + 0.2], 0.05, 0.05, 6, BRASS); k.at(x, D, z, Math.PI * 0.86, () => embers(k, 'fire', -0.13, 0.13, 0.14, 0.36, 0.37, 1.6)); b.fire = [x, D + 0.3, z];
    k.box(0.75, 0.24, 0.4, PLANK, t.u + 0.35, D + 0.12, t.w + 1.62); k.box(0.7, 0.24, 0.36, PLANK, t.u + 0.35, D + 0.34, t.w + 1.5);
    for (let y = 0; y < 5; y++) for (let i = 0; i < 6 - y % 2; i++) k.rod([-0.6 + i * 0.28 + (y % 2) * 0.14, D + 0.13 + y * 0.22, -2.0], [-0.6 + i * 0.28 + (y % 2) * 0.14, D + 0.13 + y * 0.22, -2.55], 0.13, 0.13, 5, rgb(0xb08a5c, 0.8 + r() * 0.35)); }
  // Towels on a line between two posts, and a lantern at each end of the deck.
  { const y = D + 1.75, z = -6.55, A = -1.9, B = 1.9; for (const x of [A, B]) k.rod([x, D - 0.1, z], [x, y + 0.1, z], 0.05, 0.04, 6, 0x6b5a48); k.bar([A, y, z], [B, y - 0.04, z], 0.02, 0xd8cfb8); [[-1.2, 0xd98a5a], [-0.35, 0xe9e5da], [0.45, 0x5f8f98], [1.25, 0xe0c46a]].forEach(([x, c]) => { for (const e of [0, Math.PI]) k.at(x, y, z, e, () => { for (let i = 0; i < 4; i++) k.quad([-0.33, -(i + 1) * 0.22, 0.02], [0.33, -(i + 1) * 0.22, 0.02], [0.33, -i * 0.22, 0.02], [-0.33, -i * 0.22, 0.02], rgb(c, i === 2 ? 0.8 : 1)); }); }); }
  for (const [x, z] of [[-8.2, -6.5], [-8.2, -2.1], [2.1, -6.5]]) { k.rod([x, D - 0.2, z], [x, D + 1.95, z], 0.055, 0.045, 6, 0x6b5a48); k.lamp(x, D + 2.08, z, { size: 0.17, tall: 0.25, reach: 4.6, power: 0.8 }); } k.lamp(0.55, 2.62, -2.15, { size: 0.15, tall: 0.22, reach: 3.6, power: 0.7 });
  const T = words.put('BATH', 300, 104, board('BATH')); k.box(2, 0.7, 0.06, GREEN, 1.2, 3.62, 2.84); signs.push([T, 1.9, 0.62, 1.2, 3.62, 2.875, 0]);
  k.at(-2.5, 0.0, 3.4, 0.2, () => k.bike(0xb8543f)); flowers(k, 1.2, 0, 2.75, 4.8, 0.5, 16, 0.5);
  return k;
}

function drawBox(b, words, signs, bare) {
  const k = new Kit(1362), F = b.up, r = k.r, w = 3.2, d = 1.8, T = F + 2.45, S = F + 0.8, foot = (u, v) => { const [X, Z] = b.out(u, v); return bare(X, Z) - b.y; };
  // Brick from the bank up to the floor, a course at a time, with the arched windows of the room where the wires ran.
  const down = Math.min(foot(-w, -d), foot(w, -d)) - 0.5, rows = Math.round((F - down) / 0.32); for (let i = 0; i < rows; i++) for (const [yaw, W, D2] of [[0, w, d], [Math.PI, w, d], [Math.PI / 2, d, w], [-Math.PI / 2, d, w]]) k.at(0, 0, 0, yaw, () => { const n = Math.round(W * 2 / 1.1), y = down + i * (F - down) / rows, h = (F - down) / rows; for (let j = 0; j < n; j++) { const a = -W + j * 2 * W / n; k.quad([a, y, D2], [a + 2 * W / n, y, D2], [a + 2 * W / n, y + h, D2], [a, y + h, D2], rgb(BRICK, 0.84 + r() * 0.3)); } });
  k.box(2 * w + 0.16, 0.16, 2 * d + 0.16, GREEN, 0, F - 0.02, 0); for (const x of [-1.9, 0, 1.9]) k.at(0, 0, d, 0, () => { k.window('low' + x, x, 1.15, 0.8, 1.0, { trim: 0xcfc6b0, sash: CREAM, over: 1 }); });
  k.at(0, 0, -d, Math.PI, () => { k.window('back1', -1.6, 0.2, 0.8, 1.1, { trim: 0xcfc6b0, sash: CREAM }); k.window('back2', 1.6, 0.2, 0.8, 1.1, { trim: 0xcfc6b0, sash: CREAM }); });
  // The glass room: boards to the sill, then all window; you can see right in, to the levers, the kettle and the chair.
  const IN = 0.08, wall = (yaw, W, D2, back) => k.at(0, 0, 0, yaw, () => {
    if (back) { k.box(2 * W, T - F, 0.1, BOARD, 0, (F + T) / 2, D2 - 0.05); return; }
    k.box(2 * W, S - F, IN, BOARD, 0, (S + F) / 2, D2 - IN / 2); for (let y = F + 0.2; y < S; y += 0.2) k.box(2 * W, 0.015, 0.02, rgb(BOARD, 0.75), 0, y, D2 + 0.005, 'k'); k.box(2 * W + 0.1, 0.08, 0.2, GREEN, 0, S + 0.02, D2); k.box(2 * W + 0.1, 0.22, 0.14, GREEN, 0, T - 0.08, D2 - 0.02);
    const n = Math.round(W * 2 / 1.07); for (let i = 0; i <= n; i++) k.box(i % 2 ? 0.07 : 0.11, T - S, 0.09, i % 2 ? CREAM : GREEN, -W + i * 2 * W / n, (S + T) / 2, D2 - 0.04, 'ud'); k.box(2 * W, 0.045, 0.05, CREAM, 0, S + (T - S) * 0.6, D2 - 0.04); for (let i = 0; i < n; i++) k.box(0.028, T - S, 0.03, CREAM, -W + (i + 0.5) * 2 * W / n, (S + T) / 2, D2 - 0.04, 'ud'); k.drift(2 * W, 0.14, 0, S + 0.06, D2 + 0.03, 0.08);
  });
  wall(0, w, d); wall(Math.PI / 2, d, w); wall(-Math.PI / 2, d, w); wall(Math.PI, w, d, true);
  k.quad([-w, F + 0.07, d], [w, F + 0.07, d], [w, F + 0.07, -d], [-w, F + 0.07, -d], 0x9c6b42); k.quad([w, T, d], [-w, T, d], [-w, T, -d], [w, T, -d], rgb(CREAM, 0.8));
  k.hip({ x0: -w, x1: w, z0: -d, z1: d, e: T + 0.02, r: T + 1.45, over: 0.62, roof: ROOF, trim: GREEN, gutter: true }); for (const x of [-w + d, w - d]) { k.rod([x, T + 1.5, 0], [x, T + 2.15, 0], 0.05, 0.012, 5, GREEN); k.blob(x, T + 1.78, 0, 0.09, 0.1, GREEN, 0.02, 6); }
  // In it: eleven levers, polished, with a duster on the last one he used; the shelf with the bells; stove, kettle, armchair, bed, books.
  { const z = d - 0.62; k.box(4.3, 0.16, 0.5, 0x3a3835, -0.5, F + 0.14, z); const C = [0xb8392b, 0xb8392b, 0x2b2824, 0x2f5f9a, 0xb8392b, 0xd9a43a, 0x2b2824, 0xe9e2d0, 0xb8392b, 0x2f5f9a, 0xe9e2d0]; C.forEach((c, i) => { const x = -2.5 + i * 0.4, back = i === 4 || i === 8 ? -0.42 : 0.1; k.bar([x, F + 0.2, z], [x, F + 1.02, z - back * 0.7], 0.05, c); k.bar([x, F + 1.0, z - back * 0.7], [x, F + 1.28, z - back], 0.036, 0xd8d8d4, true); }); k.box(4.4, 0.05, 0.28, PLANK, -0.5, F + 1.72, z + 0.25); for (const x of [-1.7, -0.6, 0.6]) { k.box(0.24, 0.26, 0.2, 0x7f4a35, x, F + 1.88, z + 0.25); k.blob(x, F + 2.06, z + 0.25, 0.08, 0.06, BRASS, 0.02, 7); }
    k.box(0.5, 0.62, 0.44, 0x2f2b27, 2.3, F + 0.38, -0.9); k.rod([2.3, F + 0.6, -0.9], [2.3, T + 1.9, -0.9], 0.07, 0.07, 6, 0x2f2b27); k.blob(2.24, F + 0.82, -0.82, 0.13, 0.11, 0xb8703f, 0.04, 7); k.box(0.72, 0.42, 0.7, 0x8a4a5a, 1.2, F + 0.3, -1.1); k.box(0.72, 0.6, 0.16, 0x8a4a5a, 1.2, F + 0.72, -1.42); k.box(1.9, 0.4, 0.8, 0xc9b48c, -2.1, F + 0.28, -1.3); k.box(1.9, 0.12, 0.82, 0x4f7a82, -2.1, F + 0.52, -1.28); k.box(0.4, 0.13, 0.6, CREAM, -2.8, F + 0.62, -1.3); for (let i = 0; i < 13; i++) k.box(0.05 + r() * 0.03, 0.2 + r() * 0.1, 0.16, [0x8a4a3a, 0x2f5f6a, 0xc9a24a, 0x5a6a44, 0xd8cfb8][(r() * 5) | 0], -0.45 + i * 0.09, F + 1.5, -1.66); k.box(1.3, 0.04, 0.2, PLANK, 0.1, F + 1.36, -1.66);
    k.lamp(0.4, T - 0.42, -0.2, { size: 0.24, tall: 0.18, reach: 4.6, power: 1.5, id: 'room', color: [1, 0.6, 0.26] }); }
  // The porch at the back, out over the bank on long legs: two chairs, a table between, and a door with a lot of pencil on its frame.
  const floor = (x0, x1, z0, z1) => { const n = Math.round((z1 - z0) / 0.2); for (let i = 0; i < n; i++) k.box(x1 - x0, 0.05, (z1 - z0) / n - 0.015, rgb(PLANK, 0.86 + r() * 0.26), (x0 + x1) / 2, F - 0.025, z0 + (i + 0.5) * (z1 - z0) / n); k.box(x1 - x0, 0.18, 0.08, 0x6b5a48, (x0 + x1) / 2, F - 0.13, z0 + 0.04); k.box(x1 - x0, 0.18, 0.08, 0x6b5a48, (x0 + x1) / 2, F - 0.13, z1 - 0.04); k.drift(x1 - x0, z1 - z0, (x0 + x1) / 2, F, (z0 + z1) / 2, 0.08); };
  floor(-4.8, w, -4.05, -1.8); floor(-4.8, -3.2, -1.8, 1.95);
  for (const [x, z] of [[-4.7, -3.95], [-2, -3.95], [0.6, -3.95], [3.1, -3.95], [-4.7, 1.85], [-4.7, -1]]) { const y = foot(x, z) - 0.4; k.box(0.17, F - y, 0.17, 0x6b5a48, x, (F + y) / 2 - 0.05, z, 'ud'); }
  for (const [x, z, u, v] of [[-2, -3.95, 0.6, -3.95], [0.6, -3.95, 3.1, -3.95]]) k.bar([x, foot(x, z) + 0.4, z], [u, F - 0.3, v], 0.1, 0x6b5a48);
  const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.2); k.at((x0 + x1) / 2, F, (z0 + z1) / 2, Math.abs(z1 - z0) > 0.1 ? Math.PI / 2 : 0, () => { k.box(L, 0.06, 0.09, GREEN, 0, 0.93, 0); k.box(L, 0.05, 0.05, GREEN, 0, 0.14, 0); for (let i = 1; i < n; i++) k.box(0.035, 0.78, 0.035, CREAM, -L / 2 + i * L / n, 0.53, 0, 'ud'); k.drift(L, 0.09, 0, 0.96, 0, 0.09); }); };
  fence(-4.76, -4.0, w, -4.0); fence(w - 0.04, -4.0, w - 0.04, -1.85); fence(-4.76, -4.0, -4.76, 0.8); fence(-4.76, 1.92, -3.2, 1.92);
  k.at(0, 0, -d, Math.PI, () => { k.door(2.35, F + 0.02, 0.92, 2.05, 0x7f4a35, { trim: CREAM, glass: 'half' }); k.window('home', 0.6, F + 1.35, 0.95, 1.05, { trim: GREEN, sash: CREAM, curtain: 0xd9a45a, box: BRICK }); k.window('home2', -1.6, F + 1.35, 0.95, 1.05, { trim: GREEN, sash: CREAM, plant: true }); }); k.lamp(-1.35, F + 2.05, -d - 0.22, { size: 0.15, tall: 0.22, reach: 3.8, power: 0.8 });
  for (const [x, c] of [[-0.25, 0x5f8f98], [1.1, 0x8a4a5a]]) k.at(x, F, -2.5, Math.PI, () => { k.box(0.52, 0.05, 0.5, PLANK, 0, 0.43, 0); k.box(0.46, 0.07, 0.44, c, 0, 0.48, 0.01); for (let i = 0; i < 4; i++) k.box(0.05, 0.6, 0.03, PLANK, -0.19 + i * 0.127, 0.75, -0.26); k.box(0.5, 0.07, 0.05, PLANK, 0, 1.05, -0.27); for (const e of [-1, 1]) for (const z of [-0.22, 0.22]) k.box(0.05, 0.44, 0.05, PLANK, e * 0.22, 0.21, z, 'ud'); });
  k.at(-2.99, F, -d, Math.PI, () => k.box(0.15, 2.13, 0.05, CREAM, 0, 1.085, 0.115, 'kd')); signs.push([chart(words, 'DS'), CHART.w, CHART.y1 - CHART.y0, -2.99, F + (CHART.y0 + CHART.y1) / 2, -d - 0.143, Math.PI]);      // (leftThings.js)
  k.rod([0.43, F, -2.7], [0.43, F + 0.5, -2.7], 0.04, 0.04, 5, GREEN); k.rod([0.43, F + 0.5, -2.7], [0.43, F + 0.53, -2.7], 0.27, 0.27, 9, GREEN); for (const [x, c] of [[0.33, 0xe9e2d0], [0.53, 0x5f8f98]]) k.rod([x, F + 0.53, -2.74], [x, F + 0.62, -2.74], 0.042, 0.046, 7, c);
  // The stair up from the line.
  { const { u, w: z, L } = b.stair, n = 11; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; k.box(L / n + 0.05, 0.05, 1.05, rgb(PLANK, 0.88 + r() * 0.22), u - L / 2 + L * t, F * t, z); } for (const e of [-1, 1]) { k.bar([u - L / 2 - 0.05, -0.1, z + e * 0.52], [u + L / 2, F - 0.1, z + e * 0.52], 0.12, GREEN); k.bar([u - L / 2, 0.92, z + e * 0.55], [u + L / 2, F + 0.92, z + e * 0.55], 0.06, GREEN); for (let i = 0; i <= 4; i++) { const t = i / 4; k.box(0.06, 0.95, 0.06, GREEN, u - L / 2 + L * t, F * t + 0.45, z + e * 0.55, 'ud'); } } }
  // By the line: the ground frame with its three levers, and the garden in the cinders.
  k.box(1.3, 0.16, 0.6, 0x3a3835, 5.3, 0.04, 3.5); [0xb8392b, 0x2f5f9a, 0xd9a43a].forEach((c, i) => { if (i === 0) return; k.bar([4.95 + i * 0.35, 0.1, 3.5], [4.95 + i * 0.35, 0.95, 3.38], 0.05, c); k.bar([4.95 + i * 0.35, 0.92, 3.38], [4.95 + i * 0.35, 1.16, 3.34], 0.035, 0xd8d8d4, true); });
  { const [g0, g1] = b.garden; for (let x = g0 + 0.2; x < g1; x += 0.9) { const y = foot(x, 3.3); k.at(x, y, 3.3, 0, () => { k.box(0.92, 0.2, 0.9, 0x4f3d2e, 0, 0.02, 0, 'd'); k.bar([-0.46, 0.13, 0.47], [0.46, 0.13, 0.47], 0.09, RUST); flowers(k, 0, 0.1, 0, 0.8, 0.7, 7, 0.55); }); } for (const x of [g0 + 1.6, g0 + 4.4]) { const y = foot(x, 2.6); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.bar([x + Math.cos(a) * 0.45, y - 0.1, 2.6 + Math.sin(a) * 0.45], [x, y + 1.9, 2.6], 0.03, 0xa08a62); } for (let i = 0; i < 9; i++) k.blob(x + (r() - 0.5) * 0.5 * (1 - i / 11), y + 0.25 + i * 0.17, 2.6 + (r() - 0.5) * 0.5 * (1 - i / 11), 0.2, 0.17, rgb(LEAF, 0.8 + r() * 0.4), 0.3, 5); for (let i = 0; i < 5; i++) k.blob(x + (r() - 0.5) * 0.5, y + 0.5 + i * 0.25, 2.6 + 0.22, 0.05, 0.05, 0xd9604c, 0.2, 4); } }
  const N = words.put('WATER GAP', 512, 96, board('WATER GAP')); k.box(3.2, 0.52, 0.05, GREEN, 0, F - 0.42, d + 0.03); signs.push([N, 3.1, 0.46, 0, F - 0.42, d + 0.06, 0]);
  return k;
}
