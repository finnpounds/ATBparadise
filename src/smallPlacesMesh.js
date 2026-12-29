// The small places with something to do, as they look: smallPlaces.js has how big they are and how they go, smallPlay.js moves them.
// Made like the rest of the country's things (homeCountry.js): COUNTRY[kind](o) in its own frame, a mesh for what stands still and one for each thing
// that turns, userData with solids, floors, snow(k), season(look), night(k), tick(t), show(yes). And of their own:
//   bigSwing     swing(th), the ropes and the plank, + out over +z; busy, while somebody is on it (it stirs by itself otherwise)
//   kiteRack     gone(id), that kite isn't on the rack; tied(yes), a line is made fast to the post
//   bellFence    ring(i, hard), and tock(dt): the bells that were rung shake
//   musicMill    run(k), 0 stopped to 1 going; turn(dt); frozen; lit
// kiteMesh(id) is a kite in the air with its tail and line, boatFleet() the paper boats on the water.
import * as THREE from 'three';
import { rgb, WOOD, IRON, FLOWERS } from './homeMesh.js';
import { Yard, COUNTRY as BASE, pools, halos } from './homeCountry.js';
import { greatOak } from './homeMeadows.js';
import { SWING, KITE, KITES, MILL, FLEET } from './smallPlaces.js';

const flat = () => 0, TAU = Math.PI * 2, ROPE = 0xb7a47c, PALE = 0xc9b48c, EARTH = 0x7a6244, mix = (a, b, t) => a + (b - a) * t, pick = (r, l) => l[(r() * l.length) | 0], clamp = v => Math.min(1, Math.max(0, v));
// Trodden earth, laid on the ground however it runs: an oval a by b, its edge ragged.
function worn(k, g, x, z, a, b, c = EARTH, n = 14) {
  const r = k.r, P = (q, t, j) => { const X = x + Math.cos(t) * a * q * j, Z = z - Math.sin(t) * b * q * j; return [X, g(X, Z) + 0.035 - 0.03 * q * q, Z]; }, J = Array.from({ length: n }, () => 0.9 + r() * 0.16);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, t0 = i / n * TAU, t1 = (i + 1) / n * TAU, m = rgb(c, 0.95 + r() * 0.12); k.tri(P(0, 0, 1), P(0.55, t0, J[i]), P(0.55, t1, J[j]), m); k.quad(P(0.55, t0, J[i]), P(1, t0, J[i]), P(1, t1, J[j]), P(0.55, t1, J[j]), rgb(c, 1.02 + r() * 0.12)); }
  const F = (q, t, j, up) => { const p = P(q, t, j); p[1] -= 0.02; return [...p, up]; };                       // snow lies on it as on the ground round it
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, t0 = i / n * TAU, t1 = (i + 1) / n * TAU; k.flake([F(0, 0, 1, 0.05), F(0.55, t0, J[i], 0.05), F(0.55, t1, J[j], 0.05)]); k.flake([F(0.55, t0, J[i], 0.05), F(1.06, t0, J[i], 0.03), F(1.06, t1, J[j], 0.03), F(0.55, t1, J[j], 0.05)]); }
}
// A board on a stick, painted by hand.
function sign(k, x, y, z, yaw, lines, { h = 0.1, w = 0, board = 0xd8c79c, ink = 0x5b3527, tall = 1.05 } = {}) {
  k.at(x, y, z, yaw, () => {
    const W = w || Math.max(...lines.map(s => s.length)) * h * 1.02 + 0.14, H = lines.length * h * 1.55 + 0.1;
    k.rod([0, -0.3, -0.03], [0.015, tall + H * 0.4, -0.03], 0.034, 0.028, 5, 0x7d6a50); k.at(0, tall, 0, 0, () => { k.box(W, H, 0.03, board, 0, 0, 0); k.box(W + 0.03, 0.03, 0.05, rgb(board, 0.8), 0, H / 2, 0); k.drift(W, 0.05, 0, H / 2 + 0.015, 0, 0.08); lines.forEach((s, i) => k.words(s, h, ink, 0, H / 2 - 0.05 - h * 0.78 - i * h * 1.55, 0.018)); }, 0, (k.r() - 0.5) * 0.09);
  });
}
const part = (seed, fn, cast = true) => { const k = new Yard(seed); fn(k); const g = k.build({ cast }); g.userData.mesh.geometry.computeBoundingSphere(); return g; };
const holder = (g, x = 0, y = 0, z = 0) => { const h = new THREE.Group(); h.add(g); h.position.set(x, y, z); return h; };
// userData that does what each of these did, one after the other.
const also = (U, name, fn) => { const was = U[name]; U[name] = (...a) => { was?.(...a); fn(...a); }; };

// ---- the big swing ----
export function bigSwing(o = {}) {
  const k = new Yard(o.seed ?? 51), g = o.ground ?? flat, r = k.r, [tx, tz] = SWING.trunk, top = SWING.top, BARK = 0x5a4a3c, ty = g(tx, tz);
  // The bough it hangs from: out of the trunk, level over the swing, and on.
  const bough = [[tx + 0.1, 3.0 + ty, tz], [-1.9, 4.75, -0.12], [-0.7, top + 0.13, 0], [0.7, top + 0.16, 0.02], [2.1, top + 0.55, 0.15], [3.2, top + 1.15, 0.3]], fat = [0.3, 0.25, 0.2, 0.17, 0.12, 0.05];
  for (let i = 1; i < bough.length; i++) k.rod(bough[i - 1], bough[i], fat[i - 1], fat[i], 7, rgb(BARK, 0.95 + r() * 0.12));
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.at(e * SWING.gap, top + 0.13, 0, Math.PI / 2, () => k.ring(0.21, 0.035, 9, rgb(ROPE, 0.9 + r() * 0.15), 0.035), 0, 0);          // many turns of rope, so it won't cut the bark
  worn(k, g, 0, 0.1, 0.75, 1.9);
  // Somebody's peg in the grass with a red rag on it, where a leap worth telling comes down.
  k.at(0.9, g(0.9, SWING.far), SWING.far, 0.3, () => { k.rod([0, -0.2, 0], [0.03, 0.62, 0], 0.028, 0.022, 5, PALE); k.box(0.2, 0.15, 0.012, 0xb8432f, 0.14, 0.52, 0); k.box(0.06, 0.05, 0.05, 0xb8432f, 0.03, 0.56, 0); });
  // What is left about: a stump with somebody's lunch on it, a straw hat on a twig, shoes, and hearts cut in the trunk by people who are still speaking.
  k.at(-3.9, g(-3.9, 1.5), 1.5, 0.4, () => { k.rod([0, -0.1, 0], [0, 0.4, 0], 0.27, 0.24, 9, 0x6a5844); k.lathe([[0.401, 0.235], [0.402, 0]], 9, PALE); k.box(0.24, 0.09, 0.16, 0x7f9a98, 0.02, 0.447, 0.02); k.box(0.12, 0.014, 0.02, IRON, 0.02, 0.5, 0.02); k.blob(-0.15, 0.44, 0.08, 0.045, 0.045, 0xb8402e, 0.05, 6); });
  for (const [x, z, a] of [[-2.1, 1.7, 0.3], [-1.86, 1.62, 0.7]]) k.at(x, g(x, z), z, a, () => { k.box(0.095, 0.05, 0.27, 0x9a4632, 0, 0.03, 0); k.box(0.09, 0.05, 0.13, 0xb35a40, 0, 0.075, -0.06); k.box(0.1, 0.016, 0.28, 0xe9e5da, 0, 0.012, 0); });
  k.at(tx + 0.62, ty + 1.75, tz + 0.45, 0.95, () => { k.rod([0, 0, -0.35], [0, 0.03, 0.12], 0.022, 0.014, 4, BARK); k.at(0, -0.12, 0.13, 0, () => { k.lathe([[0, 0.23], [0.012, 0.1], [0.11, 0.085], [0.13, 0]], 10, [0xd8bd72, 0xe2c97f, 0xd8bd72]); k.lathe([[0.016, 0.103], [0.045, 0.099]], 10, 0xa8402e); }, 1.25); });
  for (let i = 0; i < 46; i++) { const t = r() * TAU, d = 1.2 + r() * 3.4, x = Math.sin(t) * d, z = Math.cos(t) * d * 0.9; if (Math.abs(x) < 1 && Math.abs(z) < 2.4) continue; k.tuft(x, g(x, z) - 0.02, z, 0.16 + r() * 0.2, pick(r, [0x7f8f48, 0x8f9a4c, 0x6f8240]), 3); }
  // Jars with a stub of candle in them, along the bough. Whoever lights them is not seen doing it.
  const jars = [[-1.35, 5.1, -0.3, 0.9], [0.95, top - 0.05, 0.04, 1.25], [1.75, top + 0.3, 0.12, 0.8], [2.6, top + 0.75, 0.2, 1.5], [-1.05, 5.25, 0.35, 1.5]], lamp = [];
  for (const [x, y, z, d] of jars) k.at(x, y, z, 0, () => { k.hang(0, () => { k.rod([0, 0, 0], [0, -d, 0], 0.006, 0.006, 3, ROPE, false); k.lathe([[-d - 0.19, 0], [-d - 0.19, 0.055], [-d - 0.06, 0.06], [-d - 0.02, 0.042], [-d, 0.045]], 8, [0x9db8b0, 0xb9d2c8, 0xb9d2c8, 0x9a8f7c]); k.rod([0, -d - 0.18, 0], [0, -d - 0.11, 0], 0.02, 0.018, 5, 0xf0e6cc); }); lamp.push({ x, y: y - d - 0.1, z, r: 0.62, color: [1, 0.62, 0.24], drop: d, time: k.time }); });
  const G = k.finish('bigSwing', o), U = G.userData;
  const oak = greatOak({ seed: o.tree ?? 21, size: 1.02, swing: false, bench: false }); oak.position.set(tx, ty, tz); oak.rotation.y = o.turn ?? 0.9; G.add(oak);
  const ropes = part(52, q => {
    const y = -SWING.L; for (const e of [-1, 1]) { const x = e * SWING.gap; q.rod([x, 0, 0], [x, y + 0.02, 0], 0.017, 0.017, 5, ROPE); q.blob(x, y - 0.06, 0, 0.045, 0.05, rgb(ROPE, 0.92), 0.1, 5); q.rod([x, y - 0.08, 0], [x + e * 0.02, y - 0.24, 0.01], 0.02, 0.03, 5, rgb(ROPE, 1.1)); q.rod([x, y + 0.98, 0], [x, y + 1.2, 0], 0.024, 0.024, 5, 0x7f3b2e); }        // worn dark where hands go
    q.box(0.72, 0.042, 0.23, 0xa98a5c, 0, y, 0); q.box(0.36, 0.006, 0.2, 0xc3a878, 0, y + 0.023, 0); q.drift(0.68, 0.2, 0, y + 0.022, 0, 0.08);
  });
  const pivot = holder(ropes, 0, top, 0); G.add(pivot);
  const air = halos(lamp), ground = pools(lamp.map(q => ({ x: q.x, z: q.z, r: 2.6, color: [0.5, 0.27, 0.08] })), g); G.add(air, ground);
  let t0 = 0; U.busy = false;
  U.swing = th => { pivot.rotation.x = -th; pivot.updateMatrixWorld(true); };
  also(U, 'tick', t => { t0 = t; if (!U.busy) U.swing(0.035 * Math.sin(t * 1.38) * (0.6 + 0.4 * Math.sin(t * 0.17))); });
  also(U, 'snow', v => { ropes.userData.snow(v); oak.userData.snow(v); });
  also(U, 'season', L => oak.userData.season(typeof L === 'string' ? { t: { young: 2, green: 4, ripe: 7.2, bare: 10 }[L] ?? 4 } : L));
  also(U, 'night', v => { const n = lamp.map((_, i) => clamp((v - 0.3 - i * 0.07) * 5)); air.userData.light(n); ground.userData.light(n.map(q => q * 0.6)); });
  U.oak = oak; U.pivot = pivot; return G;
}

// ---- kites ----
const CLOTH = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), LINE = new THREE.LineBasicMaterial({ color: 0xf4efe0, transparent: true, opacity: 0.6 });
// The cloth of each, flat in x and y with its nose up, about 2 m across; back is where the tail is tied. [colour, corner, corner, corner ...] fans.
const SHAPES = {
  koi() {
    const red = 0xcf3f2a, deep = 0xa82c20, white = 0xf3ead6, gold = 0xe6b04a, out = [], half = [[0.94, 0.17], [0.72, 0.4], [0.4, 0.52], [0, 0.5], [-0.4, 0.34], [-0.78, 0.13]];
    for (let i = 1; i < half.length; i++) { const [y0, w0] = half[i - 1], [y1, w1] = half[i], c = [white, red, white, red, deep][i - 1]; for (const e of [-1, 1]) { out.push([c, [0, y0, 0.12], [e * w0, y0, 0], [e * w1, y1, 0]], [i === 2 ? gold : c, [0, y0, 0.12], [e * w1, y1, 0], [0, y1, 0.12]]); } }
    for (const e of [-1, 1]) { out.push([deep, [e * 0.5, 0.36, 0], [e * 1.02, 0.12, -0.12], [e * 0.46, -0.12, 0]], [red, [e * 0.3, -0.45, 0], [e * 0.62, -0.72, -0.1], [e * 0.2, -0.66, 0]], [deep, [0, -0.72, 0.05], [e * 0.5, -1.3, -0.05], [0, -1.05, 0.02]]); out.push([0x231f1d, ...Array.from({ length: 8 }, (_, i) => [e * 0.24 + Math.cos(i / 8 * TAU) * 0.1, 0.63 + Math.sin(i / 8 * TAU) * 0.1, 0.14])], [0xffffff, ...Array.from({ length: 6 }, (_, i) => [e * 0.26 + Math.cos(i / 6 * TAU) * 0.035, 0.66 + Math.sin(i / 6 * TAU) * 0.035, 0.15])]); }
    return { out, back: [0, -1.05], tail: [red, white] };
  },
  bird() {
    const a = 0x55758c, b = 0x7f9fb2, c = 0xe9e2d0, d = 0x2f4555, out = [];
    for (const e of [-1, 1]) {
      out.push([a, [0, 0.62, 0.1], [e * 0.55, 0.5, 0.02], [e * 0.5, 0, 0], [0, -0.1, 0.1]], [b, [e * 0.55, 0.5, 0.02], [e * 1.15, 0.36, -0.12], [e * 1.05, 0.02, -0.1], [e * 0.5, 0, 0]]);
      for (let i = 0; i < 5; i++) { const t = i / 5, x0 = mix(1.1, 0.5, t), x1 = mix(1.1, 0.5, t + 0.19); out.push([i % 2 ? a : d, [e * x0, mix(0.2, 0, t), -0.11 * (1 - t)], [e * (x0 + 0.42 * (1 - t) + 0.05), mix(0.02, -0.42, t), -0.2 * (1 - t)], [e * x1, 0, -0.1 * (1 - t)]]); }
      out.push([c, [0, -0.1, 0.1], [e * 0.2, -0.1, 0.04], [e * 0.12, -0.62, 0]], [a, [0, -0.5, 0.05], [e * 0.12, -0.6, 0], [e * 0.4, -1.05, -0.05], [0, -0.92, 0]], [c, [0, 0.62, 0.1], [e * 0.13, 0.78, 0.04], [0, 0.84, 0.12]], [0xd9942e, [0, 0.82, 0.11], [e * 0.05, 0.82, 0.06], [0, 1.02, 0.1]]);
      out.push([0x1d2326, ...Array.from({ length: 6 }, (_, i) => [e * 0.055 + Math.cos(i / 6 * TAU) * 0.024, 0.76 + Math.sin(i / 6 * TAU) * 0.024, 0.13])]);
    }
    return { out, back: [0, -0.92], tail: [d, c] };
  },
  star() {
    const C = [0xd97b3a, 0x3f7d7a, 0xe6c04f, 0xb84a5a, 0xf0e6cf, 0x6a7fb0, 0x8aa35a, 0x9a5a8a, 0xd9a0a0], out = [], T = [0, 0.95], B = [0, -1.15], L = [-0.88, 0.22], R = [0.88, 0.22];
    const at = (u, v) => { const x = mix(mix(L[0], T[0], v), mix(B[0], R[0], v), u), y = mix(mix(L[1], T[1], v), mix(B[1], R[1], v), u); return [x, y, 0.12 * (1 - Math.abs(x) / 0.9)]; };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out.push([C[i * 3 + j], at(i / 3, j / 3), at((i + 1) / 3, j / 3), at((i + 1) / 3, (j + 1) / 3), at(i / 3, (j + 1) / 3)]);
    for (let i = 1; i < 3; i++) for (const w of [0, 1]) for (let j = 0; j < 6; j++) { const u = i / 3, a = (j + 0.2) / 6, b = (j + 0.7) / 6, s = 0.008, P = (p, q) => { const z = w ? at(p, q) : at(q, p); return [z[0], z[1], z[2] + 0.012]; }; out.push([0xfaf5e6, P(a, u - s), P(b, u - s), P(b, u + s), P(a, u + s)]); }           // big stitches, white thread
    return { out, back: [0, -1.15], tail: [C[0], C[1], C[2], C[3], C[4]] };
  },
  // Your own, out of the bag (pocketPlay.js): a delta, a sun coming up on it.
  own() {
    const N = 0x274c5e, S = 0xf2b544, O = 0xe0703a, C = 0xf3e7cd, out = [];
    for (const e of [-1, 1]) {
      const n = [0, 0.86, 0], tip = [e * 1.18, -0.34, -0.14], k = [0, -0.5, 0.1], m = t => [e * 1.18 * t, 0.86 - 1.2 * t, -0.14 * t], b = t => [e * 1.18 * t, -0.5 + 0.16 * t, 0.1 - 0.24 * t];
      [[0, 0.34, C], [0.34, 0.62, O], [0.62, 0.84, S], [0.84, 1, N]].forEach(([p, q, c]) => out.push(p ? [c, m(p), m(q), b(q), b(p)] : [c, n, m(q), b(q), k]));
      out.push([S, [0, 0.12, 0.13], [e * 0.2, 0.05, 0.1], [e * 0.29, -0.13, 0.07], [e * 0.29, -0.4, 0.06], [0, -0.44, 0.115]], [N, [0, -0.5, 0.1], [e * 0.3, -0.46, 0.04], [0, -0.78, 0]]);
    }
    return { out, back: [0, -0.78], tail: [O, C] };
  },
};
function clothOf(id) {
  const S = SHAPES[id](), pos = [], col = []; for (const [c, ...p] of S.out) { const q = rgb(c); for (let i = 2; i < p.length; i++) for (const v of [p[0], p[i - 1], p[i]]) { pos.push(...v); col.push(...q); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return { geo, S };
}
// One in the air. frame(from, at, turn, wind, dt): the hand (or post) that holds the line, where the kite is, how its nose points, the way the wind goes.
export function kiteMesh(id) {
  const g = new THREE.Group(), { geo, S } = clothOf(id), kite = new THREE.Mesh(geo, CLOTH), N = 16, W = 0.2; kite.castShadow = true; kite.scale.setScalar(1.25); g.add(kite);
  // The tail trails through where the kite has been: a ribbon of N lengths, bows tied on.
  const pts = Array.from({ length: N + 1 }, () => new THREE.Vector3()), pos = new Float32Array(N * 18), col = new Float32Array(N * 18), tail = new THREE.Mesh(new THREE.BufferGeometry(), CLOTH); for (let i = 0; i < N; i++) { const q = rgb(S.tail[i % S.tail.length]); for (let k = 0; k < 6; k++) col.set(q, i * 18 + k * 3); }
  tail.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tail.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); tail.geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 18).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); tail.frustumCulled = false; g.add(tail);
  const M = 14, line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((M + 1) * 3), 3)), LINE); line.frustumCulled = false; g.add(line);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), B = new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3(), side = new THREE.Vector3(); let started = false, t = 0;
  g.userData.frame = (from, at, turn, wind, dt) => {
    t += dt; kite.position.copy(at);
    // Its face looks back down the line at you; nose the way it flies.
    Z.copy(from).sub(at).normalize(); X.set(0, 1, 0).cross(Z).normalize(); Y.copy(Z).cross(X); const c = Math.cos(turn), s = Math.sin(turn), wob = 0.05 * Math.sin(t * 5.3) + 0.03 * Math.sin(t * 8.9);
    v.copy(Y).multiplyScalar(c).addScaledVector(X, s + wob).normalize(); w.copy(v).cross(Z); B.makeBasis(w, v, Z); kite.quaternion.setFromRotationMatrix(B);
    kite.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.32));                 // leaning into the wind
    v.set(S.back[0], S.back[1], 0).multiplyScalar(1.25).applyQuaternion(kite.quaternion).add(at); const seg = 0.42; if (!started) { started = true; pts.forEach((p, i) => p.copy(v).add(new THREE.Vector3(wind[0], -0.6, wind[1]).multiplyScalar(i * seg * 0.7))); }
    pts[0].copy(v); for (let i = 1; i <= N; i++) { const p = pts[i]; p.x += wind[0] * 2.4 * dt + Math.sin(t * 6 - i * 0.8) * 0.5 * dt * (i / N + 0.3); p.y -= 2.1 * dt; p.z += wind[1] * 2.4 * dt + Math.cos(t * 5 - i * 0.7) * 0.5 * dt * (i / N + 0.3); w.copy(p).sub(pts[i - 1]).setLength(seg); p.copy(pts[i - 1]).add(w); }
    side.copy(X); for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1], q = i % 3 === 1 ? W : W * 0.42, e = i % 3 === 1 ? W * 0.3 : W * 0.42, put = (n, p, k) => { pos[i * 18 + n * 3] = p.x + side.x * k; pos[i * 18 + n * 3 + 1] = p.y + side.y * k; pos[i * 18 + n * 3 + 2] = p.z + side.z * k; }; put(0, a, -q); put(1, b, -e); put(2, b, e); put(3, a, -q); put(4, b, e); put(5, a, q); }
    tail.geometry.attributes.position.needsUpdate = true;
    const p = line.geometry.attributes.position, L = from.distanceTo(at), sag = 0.02 * L + 0.25; for (let i = 0; i <= M; i++) { const f = i / M; p.setXYZ(i, mix(from.x, at.x, f), mix(from.y, at.y, f) - sag * 4 * f * (1 - f) * (1 - f * 0.4), mix(from.z, at.z, f)); } p.needsUpdate = true;
  };
  Object.assign(g.userData, { kite, tail, line, pts });                  // for smallPlay.js to show friends (showing.js)
  return g;
}
export function kiteRack(o = {}) {
  const k = new Yard(o.seed ?? 53), g = o.ground ?? flat, r = k.r, C = 0x8a7658;
  // Two crossed sticks at each end, a rail along the top and one at the foot for the kites to stand against.
  for (const e of [-1, 1]) { const x = -0.3 + e * 1.62; for (const s of [-1, 1]) k.rod([x, g(x, s * 0.34) - 0.2, s * 0.36], [x, 1.66, -s * 0.06], 0.042, 0.035, 6, rgb(C, 0.92 + r() * 0.16)); for (let i = 0; i < 3; i++) k.at(x, 1.5 + i * 0.03, 0, Math.PI / 2, () => k.ring(0.062, 0.02, 7, ROPE, 0.02)); }
  k.rod([-2.12, 1.52, 0.03], [1.5, 1.56, 0.03], 0.034, 0.03, 6, C); k.rod([-2.05, 0.3 + g(-0.3, 0.27), 0.27], [1.45, 0.32 + g(-0.3, 0.27), 0.27], 0.028, 0.028, 5, rgb(C, 0.9)); k.drift(3.4, 0.05, -0.3, 1.57, 0.03, 0.07);
  // Reels of line on pegs, each its own colour; a basket of rag for tails.
  [0xb8402e, 0x3f7d7a, 0xd9a24a].forEach((c, i) => k.at(-1.42 + i * 1.12, 1.33, 0.15, 0, () => { k.rod([0, 0, -0.07], [0, 0, 0.07], 0.062, 0.062, 8, 0xefe6cf); for (const e of [-1, 1]) k.rod([0, 0, e * 0.07 - 0.008], [0, 0, e * 0.07 + 0.008], 0.09, 0.09, 8, c); }));
  k.at(1.72, g(1.72, 0.25), 0.25, 0, () => { k.lathe([[0, 0.17], [0.13, 0.21], [0.26, 0.22]], 9, [0x9a7a4c, 0xb08f5c]); for (let i = 0; i < 9; i++) { const t = r() * TAU, d = r() * 0.13; k.blob(Math.sin(t) * d, 0.25 + r() * 0.05, Math.cos(t) * d, 0.075, 0.055, pick(r, [0xb8402e, 0xf0e6cf, 0x3f7d7a, 0xd9a24a, 0x6a7fb0]), 0.3, 5); } });
  // The post to tie one to, turned dark by hands and line, a cleat on it.
  const [px, pz] = KITE.tie, py = g(px, pz); k.rod([px, py - 0.4, pz], [px, py + 1.12, pz], 0.085, 0.075, 8, 0x6f5a40); k.at(px, py + 1.12, pz, 0, () => k.lathe([[0, 0.078], [0.05, 0.05], [0.065, 0]], 8, 0x86705a)); k.drift(0.12, 0.12, px, py + 1.17, pz, 0.08);
  k.at(px, py + 0.92, pz + 0.085, 0.0, () => { k.rod([-0.12, 0.02, 0.03], [0.12, 0.02, 0.03], 0.014, 0.014, 5, IRON); k.box(0.05, 0.05, 0.04, IRON, 0, 0.01, 0.01); }); worn(k, g, px - 0.1, pz + 0.55, 0.7, 0.5); worn(k, g, -0.3, 0.85, 1.5, 0.45);
  sign(k, -2.75, g(-2.75, 0.55), 0.55, 0.28, ['TAKE ONE.', 'BRING IT BACK,', 'OR LEAVE IT UP.'], { h: 0.09 });
  for (let i = 0; i < 30; i++) { const x = -3 + r() * 6, z = -1.1 + r() * 0.9; k.tuft(x, g(x, z) - 0.02, z, 0.2 + r() * 0.2, pick(r, [0x9a9a50, 0x8f9a4c, 0xb0a25c]), 3); }
  const G = k.finish('kiteRack', o), U = G.userData, up = {};
  KITES.forEach((K, i) => { const m = new THREE.Mesh(clothOf(K.id).geo, CLOTH); m.castShadow = true; m.position.set(-1.42 + i * 1.12, 0.98 + g(-1.42 + i * 1.12, 0.2), 0.24); m.rotation.set(-0.2, 0, (i - 1) * 0.05); m.scale.setScalar(0.6); up[K.id] = m; G.add(m); });
  const knot = part(54, q => { for (let i = 0; i < 6; i++) q.at(0, i * 0.022, 0, 0, () => q.ring(0.09, 0.016, 9, 0xf4efe0, 0.016), Math.PI / 2, 0); }); knot.position.set(px, py + 0.84, pz); knot.visible = false; G.add(knot);
  const cold = { is: false }, gone = new Set(), show = () => { for (const id in up) up[id].visible = !gone.has(id); };
  U.gone = (id, yes = true) => { gone[yes ? 'add' : 'delete'](id); show(); }; U.tied = yes => { knot.visible = !!yes; }; U.cold = cold; U.tieAt = [px, py + 0.92, pz];
  return G;
}

// ---- the fence of bells ----
const PAINT = [0xb8402e, 0xd97b3a, 0xe6c04f, 0x8aa35a, 0x3f7d7a, 0x55758c, 0x7a5a94];
export function bellFence(o = {}) {
  const k = new Yard(o.seed ?? 55), g = o.ground ?? flat, r = k.r, S = o.spots ?? [], n = S.length, tops = [];
  S.forEach((s, i) => {
    const y = g(s.x, s.z), yaw = Math.atan2(-s.n[0], -s.n[1]), lean = (r() - 0.5) * 0.07, c = PAINT[(s.note - 67) % 7 | 0], h = s.tall;                    // colour goes with the note, as on a child's xylophone
    k.at(s.x, y, s.z, yaw, () => {
      const m = h * 0.52, b = 0.02 * (r() - 0.5); k.rod([0, -0.25, 0], [b, m, 0], 0.027, 0.024, 5, rgb(0x8b7355, 0.9 + r() * 0.2), false); k.rod([b, m, 0], [0, h, 0], 0.024, 0.02, 5, rgb(0x8b7355, 0.95 + r() * 0.2), false);
      k.rod([b * 0.6, h * 0.66, 0], [b * 0.3, h * 0.66 + 0.2, 0], 0.0275, 0.0265, 5, c, false); k.rod([b * 0.6, h * 0.66 + 0.23, 0], [b * 0.3, h * 0.66 + 0.26, 0], 0.0275, 0.027, 5, 0xefe6cf, false); k.rod([0, h, 0], [0, h + 0.03, 0], 0.022, 0.022, 5, IRON);
      if (i % 3 === 0) for (let j = 0; j < 2; j++) { const x = (r() - 0.5) * 0.5, z = -r() * 0.35, l = 0.28 + r() * 0.25, f = pick(r, FLOWERS); k.rod([x, 0, z], [x + 0.03, l, z], 0.006, 0.005, 3, 0x6f8240, false); k.blob(x + 0.03, l, z, 0.034, 0.026, f, 0.1, 5); }
    }, 0, lean);
    tops.push({ x: s.x, y: y + h + 0.03, z: s.z, yaw, s });
  });
  // Wool from stick to stick, sagging: whatever colour there was.
  for (let i = 1; i < n; i++) { const a = tops[i - 1], b = tops[i], L = Math.hypot(a.x - b.x, a.z - b.z), m = L > 6 ? 5 : 3, c = PAINT[(i * 3) % 7], P = f => { const x = mix(a.x, b.x, f), z = mix(a.z, b.z, f); return [x, Math.max(g(x, z) + 0.12, mix(a.y, b.y, f) - 0.16 - 0.05 * L * 4 * f * (1 - f)), z]; }; for (let j = 0; j < m; j++) k.rod(P(j / m), P((j + 1) / m), 0.007, 0.007, 3, c, false); }
  if (n) for (const [i, e, text] of [[0, -1, ['RIDE BY.', 'STEADY AS', 'YOU LIKE.']], [n - 1, 1, ['.EKIL UOY', 'SA YDAETS', '.YB EDIR']]]) { const s = S[i], t = [-s.n[1], s.n[0]], q = (s.n[0] * -t[1] + s.n[1] * t[0]) > 0 ? 1 : -1, b = S[i - e] , way = [s.cx - b.cx, s.cz - b.cz], l = Math.hypot(...way), x = s.x + way[0] / l * 1.7, z = s.z + way[1] / l * 1.7; sign(k, x, g(x, z), z, Math.atan2(way[0] / l * 0.8 - s.n[0] * 0.7, way[1] / l * 0.8 - s.n[1] * 0.7), text, { h: 0.095, tall: 0.95 }); }
  const G = k.finish('bellFence', o), U = G.userData;
  // The bells: one shape for all, a dome on a foot with its lever, bigger the lower it rings.
  const q = new Yard(56), dome = [[0, 0.03], [0.014, 0.034], [0.016, 0.092], [0.03, 0.094], [0.062, 0.082], [0.085, 0.05], [0.094, 0]]; q.lathe(dome, 12, [0x8f8f88, 0x6f6f6a, 0xffffff, 0xffffff, 0xffffff, 0xf4f4ee]); q.blob(0, 0.098, 0, 0.014, 0.012, 0xa8a8a0, 0, 5); q.box(0.075, 0.012, 0.022, 0x9a9a94, 0.1, 0.016, 0.03); q.box(0.03, 0.014, 0.04, 0x9a9a94, 0.142, 0.018, 0.03);
  const shape = q.build().userData.mesh.geometry, bells = new THREE.InstancedMesh(shape, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x99948a, flatShading: true }), Math.max(1, n)); bells.castShadow = true; bells.count = n;
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), at = new THREE.Vector3(), sz = new THREE.Vector3(), BRASS = [0xd9a441, 0xc9c5bb, 0xd18f5a], shake = new Float32Array(n);
  const pose = (i, a = 0, t = 0) => { const T = tops[i], w = 1.42 - (T.s.note - 67) * 0.045; E.set(0.5 + a * Math.sin(t * 38 + i), T.yaw, a * Math.cos(t * 31 + i), 'YXZ'); bells.setMatrixAt(i, M.compose(at.set(T.x, T.y - a * 0.02, T.z), Q.setFromEuler(E), sz.setScalar(w))); };         // tipped to face the trail
  for (let i = 0; i < n; i++) { pose(i); bells.setColorAt(i, new THREE.Color(BRASS[(i * 7 + (i >> 2)) % 3])); } bells.computeBoundingSphere?.(); G.add(bells);
  let t = 0, going = false;
  U.ring = (i, hard = 1) => { shake[i] = Math.max(shake[i], 0.35 * hard); going = true; };
  U.tock = dt => { if (!going) return; t += dt; going = false; for (let i = 0; i < n; i++) if (shake[i]) { shake[i] = shake[i] < 0.004 ? 0 : shake[i] * Math.exp(-dt * 3.2); pose(i, shake[i], t); going ||= shake[i] > 0; } bells.instanceMatrix.needsUpdate = true; };
  U.spots = S; U.tops = tops; return G;
}

// ---- the paper boats ----
export function boatStep(o = {}) {
  const k = new Yard(o.seed ?? 57), g = o.ground ?? flat, r = k.r, top = 0.16;
  k.at(0, 0, -0.15, 0.03, () => { k.lathe([[top - 0.6, 0.86], [top - 0.05, 0.88], [top, 0.82]], 9, [0x6f7472, 0xa3a7a2], 0.3); k.lathe([[top, 0.82], [top + 0.001, 0]], 9, 0x9aa09b, 0.3); k.drift(1.4, 0.95, 0, top, 0, 0.16); });
  for (const [x, z, w] of [[-0.2, -1.45, 0.32], [0.3, -2.15, 0.29], [-0.15, -2.85, 0.33]]) k.at(x, g(x, z), z, r() * 3, () => { const c = pick(r, [0x8f9390, 0x868a84]); k.lathe([[-0.2, w], [0.035, w * 1.02], [0.055, w * 0.9]], 8, [rgb(c, 0.8), c]); k.lathe([[0.055, w * 0.9], [0.056, 0]], 8, [rgb(c, 1.05)]); });           // stepping stones to it
  for (const [x, z, s] of [[-1.0, 0.45, 0.5], [1.1, 0.35, 0.62], [1.35, -0.3, 0.4], [-1.55, 0.1, 0.36]]) k.stone(s, s * 0.7, s * 0.85, pick(r, [0x7f8480, 0x969a92]), x, Math.min(g(x, z), 0) + 0.02, z, r() * 3, 0.2, 0.2);
  // The box: paper in it, a stone on the paper, stubs of candle in the lid.
  k.at(-1.15, g(-1.15, -0.55), -0.55, 0.35, () => {
    for (const e of [-0.2, 0.2]) for (const f of [-0.14, 0.14]) k.box(0.045, 0.4, 0.045, 0x6f5a40, e, 0.16, f); k.box(0.52, 0.025, 0.38, 0x86704f, 0, 0.36, 0); for (const f of [-1, 1]) { k.box(0.52, 0.16, 0.022, 0x9a5a3a, 0, 0.45, f * 0.18); k.box(0.022, 0.16, 0.36, 0x8f5236, f * 0.25, 0.45, 0); }
    for (let i = 0; i < 6; i++) k.at(-0.07, 0.4 + i * 0.012, 0, (r() - 0.5) * 0.2, () => k.box(0.27, 0.008, 0.24, pick(r, [0xf6f1e2, 0xf2dcc0, 0xe6ecec, 0xf6e6a8]), 0, 0, 0)); k.blob(-0.07, 0.495, 0.01, 0.055, 0.035, 0x7f8480, 0.12, 6); for (let i = 0; i < 4; i++) k.rod([0.15 + (i % 2) * 0.05, 0.38, -0.08 + i * 0.05], [0.15 + (i % 2) * 0.05, 0.47 + (i % 3) * 0.015, -0.08 + i * 0.05], 0.014, 0.013, 5, 0xefe2c4);
    k.at(0, 0.53, -0.185, 0, () => { k.box(0.54, 0.02, 0.4, 0xa8603c, 0, 0.2, 0); }, -1.25);
  });
  sign(k, 1.35, g(1.35, -0.9), -0.9, -0.35 + Math.PI, ['FOLD ONE.', 'LIGHT IT.', 'LET IT GO.'], { h: 0.085, tall: 0.86 });
  for (let i = 0; i < 26; i++) { const e = r() < 0.5 ? -1 : 1, x = e * (1.3 + r() * 1.6), z = 0.1 + r() * 0.75, h = 0.6 + r() * 0.75, y = Math.min(0, g(x, z)) - 0.15, l = (r() - 0.5) * 0.2; k.rod([x, y, z], [x + l, y + h, z + 0.05], 0.009, 0.004, 3, pick(r, [0x7f8f48, 0x9a9a50, 0x8a8442]), false); if (r() < 0.4) k.rod([x + l * 0.8, y + h * 0.8, z + 0.04], [x + l * 0.97, y + h * 0.97, z + 0.05], 0.02, 0.018, 5, 0x5f3f28); }
  return k.finish('boatStep', o);
}
// All the boats there are on the water, however many: put(list), each { x, y, z, a, tip, c }, and how dark it is.
export function boatFleet() {
  const g = new THREE.Group(), k = new Yard(58), P = 0xffffff, IN = 0xd9d4c4, L = 0.29, W = 0.12, H = 0.1;
  for (const e of [-1, 1]) {            // a folded boat: two sides coming to a point at each end, and the peak in the middle
    const a = [0, H * 1.15, L], b = [0, H * 1.15, -L], m = [e * W, H * 0.62, 0], lo = [0, -0.02, L * 0.55], lp = [0, -0.02, -L * 0.55];
    const f = (...v) => e > 0 ? k.poly(v, P) : k.poly(v.reverse(), P), q = (...v) => e > 0 ? k.poly(v.reverse(), IN) : k.poly(v, IN);
    f(a, lo, m); f(lo, lp, m); f(lp, b, m); q(a, lo, m); q(lo, lp, m); q(lp, b, m);
  }
  k.poly([[0.05, 0.03, 0.1], [0, 0.24, 0], [0.05, 0.03, -0.1]].reverse(), IN); k.poly([[-0.05, 0.03, 0.1], [0, 0.24, 0], [-0.05, 0.03, -0.1]], IN); k.poly([[0.05, 0.03, 0.1], [0, 0.24, 0], [-0.05, 0.03, 0.1]], P); k.poly([[-0.05, 0.03, -0.1], [0, 0.24, 0], [0.05, 0.03, -0.1]], P);
  k.rod([0, 0.02, 0.15], [0, 0.085, 0.15], 0.018, 0.016, 5, 0xf2dfae); const geo = k.build().userData.mesh.geometry;
  const lit = { value: 0 }, mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0xffa040, emissiveIntensity: 0 });
  const hull = new THREE.InstancedMesh(geo, mat, FLEET); hull.count = 0; hull.frustumCulled = false; g.add(hull);
  // Each candle again in the water, drawn long toward you.
  const sp = [], sc = [], R = [[0, 0.03, 1], [0.35, 0.07, 0.7], [1, 0.1, 0.3], [2.1, 0.05, 0]]; for (let i = 1; i < R.length; i++) { const [z0, w0, a0] = R[i - 1], [z1, w1, a1] = R[i], v = (x, z, a) => { sp.push(x, 0, z); sc.push(a, a * 0.5, a * 0.14); }; for (const e of [-1, 1]) { v(0, z0, a0); v(0, z1, a1); v(e * w1, z1, 0); v(0, z0, a0); v(e * w1, z1, 0); v(e * w0, z0, 0); } }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  const wake = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), FLEET); wake.count = 0; wake.frustumCulled = false; wake.userData.noMirror = true; g.add(wake);
  const air = halos(Array.from({ length: FLEET }, (_, i) => ({ x: 0, y: 0, z: 0, r: 0.75, color: [1, 0.55, 0.2], drop: 0, time: i * 1.7 }))); air.frustumCulled = false; g.add(air);
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), C = new THREE.Color(), PAPER = [0xfbf6e8, 0xf6dcb8, 0xe2ecee, 0xf8eaa6, 0xf4cfc6];
  g.userData.put = (list, dark, eye) => {
    hull.count = wake.count = list.length; mat.emissiveIntensity = 0.75 * dark; const p = air.geometry.attributes.position, l = [];
    list.forEach((b, i) => { hull.setMatrixAt(i, M.compose(at.set(b.x, b.y, b.z), Q.setFromEuler(E.set(b.pitch ?? 0, b.yaw ?? b.a, b.roll ?? 0, 'YXZ')), one)); hull.setColorAt(i, C.set(PAPER[(b.c ?? 0) % PAPER.length])); wake.setMatrixAt(i, M.compose(at.set(b.x, b.y + 0.012, b.z), Q.setFromEuler(E.set(0, Math.atan2(eye.x - b.x, eye.z - b.z), 0)), one.set(1, 1, 1))); p.setXYZ(i, b.x, b.y + 0.13, b.z); l.push(dark); });
    while (l.length < FLEET) l.push(0); hull.instanceMatrix.needsUpdate = wake.instanceMatrix.needsUpdate = p.needsUpdate = true; if (hull.instanceColor) hull.instanceColor.needsUpdate = true; air.userData.light(l); wake.visible = dark > 0.02 && list.length > 0; wake.material.color.setScalar(dark * 0.55);
  };
  return g;
}

// ---- the music mill ----
export function musicMill(o = {}) {
  const k = new Yard(o.seed ?? 59), g = o.ground ?? flat, r = k.r, [wx, wy, wz] = MILL.wheel, R = MILL.r, BOX = 0x7d4a34, TRIM = 0xe6c98a, lo = Math.min(g(-1.3, 0.6), g(0.8, 0.6), g(-1.3, -0.8), g(0.8, -0.8), 0);
  // A stone foot, and on it a cabinet about as big as a wardrobe lying on its back: open in front, so you can see it think.
  for (let i = 0; i < 9; i++) for (const e of [-1, 1]) k.stone(0.33, 0.36 - lo, 0.4, pick(r, [0x8f8a7e, 0x9a958a, 0x7f7c74]), -1.42 + i * 0.29, 0.18 + lo / 2 - 0.02, e * 0.5 - 0.1, (r() - 0.5) * 0.2, 0.12, 0.03);
  k.at(-0.25, 0.36, -0.1, 0, () => {
    k.box(2.3, 0.08, 1.4, 0x6a4a34, 0, 0.04, 0); k.box(2.24, 0.98, 0.05, rgb(BOX, 0.62), 0, 0.57, -0.62, 'k'); k.box(2.24, 0.98, 0.04, BOX, 0, 0.57, -0.66, 'f');
    for (const e of [-1, 1]) { k.box(0.06, 0.98, 1.24, BOX, e * 1.1, 0.57, -0.02); k.box(0.1, 1.02, 0.1, TRIM, e * 1.09, 0.58, 0.62); k.at(e * 1.095, 1.07, 0.62, 0, () => k.lathe([[0, 0.05], [0.03, 0.075], [0.08, 0.06], [0.11, 0]], 8, 0xd9a441)); }
    k.box(2.3, 0.07, 1.44, 0x6a4a34, 0, 1.095, 0); k.box(2.28, 0.1, 0.05, TRIM, 0, 1.0, 0.63); k.box(2.28, 0.07, 0.05, TRIM, 0, 0.115, 0.63);
    // Painted along the top of the opening, hills and a road over them.
    for (let i = 0; i < 9; i++) { const x = -0.92 + i * 0.23; k.poly([[x - 0.09, 0.966, 0.659], [x + 0.09, 0.966, 0.659], [x, 1.03 + (i % 3) * 0.004, 0.659]], [0x6f8240, 0x3f7d7a, 0x55758c][i % 3]); }
    // The comb the pins pluck, long teeth to short, and the bearers the drum turns in.
    for (let i = 0; i < 22; i++) { const x = -0.8 + i * 0.066; k.box(0.05, 0.014, 0.42 - i * 0.011, i % 2 ? 0xb9c0c2 : 0xa4acae, x, 0.62, 0.42 - i * 0.0055 + 0.02); } k.box(1.6, 0.1, 0.09, 0x4a4f52, -0.1, 0.59, 0.55); for (const x of [-0.94, 0.78]) { k.box(0.06, 0.52, 0.16, 0x4a4f52, x, 0.33, 0); }
    for (let i = 0; i < 3; i++) k.at(0.96, 0.2 + i * 0.2, -0.32, Math.PI / 2, () => { k.ring(0.13 - i * 0.02, 0.035, 11, [0xd9a441, 0xb08a3a, 0xd9a441][i], 0.03); });
  });
  // Three drums' names on tags, hung at the side.
  // The axle through to the wheel, and the wheel's stand.
  k.rod([0.7, wy, wz], [wx + 0.32, wy, wz], 0.045, 0.045, 7, 0x4a4f52); for (const s of [-1, 1]) { const z = wz + s * 0.52, x = wx + 0.36; k.bar([x, g(x, z) - 0.25, z], [x, wy + 0.08, wz + s * 0.05], 0.085, WOOD, true); } k.box(0.12, 0.12, 0.2, 0x5a452f, wx + 0.36, wy, wz);
  // The trough: from a barrel sunk in the bank, on legs, to over the top of the wheel.
  const by = wy + R + 0.16, far = -2.75; k.at(wx, by + 0.06, (far + wz - 0.2) / 2, 0, () => { const L = wz - 0.2 - far; k.box(0.36, 0.035, L, 0x7a654a, 0, 0, 0); for (const e of [-1, 1]) k.box(0.035, 0.17, L, 0x86704f, e * 0.17, 0.07, 0); k.drift(0.05, L, -0.17, 0.155, 0, 0.06); k.drift(0.05, L, 0.17, 0.155, 0, 0.06); }, -0.018);
  for (const z of [-2.2, -1.15]) { for (const e of [-1, 1]) k.bar([wx + e * 0.3, g(wx + e * 0.3, z) - 0.25, z], [wx + e * 0.15, by, z], 0.065, WOOD, true); k.box(0.5, 0.06, 0.06, WOOD, wx, by - 0.45, z); }
  k.at(wx, g(wx, far - 0.42), far - 0.42, 0, () => { const T = by + 0.32 - g(wx, far - 0.42); k.lathe([[-0.3, 0.36], [T * 0.5, 0.45], [T, 0.39]], 11, [0x7a6040, 0x86694a]); for (const h of [0.35, T * 0.55, T - 0.2]) k.lathe([[h, 0.455 - Math.abs(h / T - 0.5) * 0.1], [h + 0.05, 0.457 - Math.abs(h / T - 0.5) * 0.1]], 11, IRON); k.lathe([[T - 0.08, 0.37], [T - 0.079, 0]], 11, 0x3d5f66); });
  for (let i = 0; i < 13; i++) { const t = i / 13 * TAU; k.stone(0.3 + r() * 0.12, 0.2, 0.26, pick(r, [0x7f8480, 0x8f8a7e, 0x767a72]), wx + Math.sin(t) * 0.55, g(wx, wz) + 0.02, wz + Math.cos(t) * 1.12, r() * 3, 0.2, 0.15); }
  // The gate in the trough and its lever, a wool bobble on the end so you know it is for pulling.
  const [lx, ly, lz] = MILL.gate, gateAt = [wx, by + 0.12, -0.72];
  k.box(0.06, 0.62, 0.06, 0x5a452f, wx - 0.24, by + 0.16, gateAt[2]); k.box(0.06, 0.62, 0.06, 0x5a452f, wx + 0.24, by + 0.16, gateAt[2]); k.box(0.56, 0.06, 0.08, 0x5a452f, wx, by + 0.47, gateAt[2]);
  // Round about: ferns and moss, a milking stool to sit and listen on, a tin with a slot nobody has ever emptied.
  k.at(-1.95, g(-1.95, 0.95), 0.95, 0.5, () => { k.lathe([[0.36, 0.17], [0.4, 0.17]], 10, 0x9a7a50); k.lathe([[0.4, 0.17], [0.401, 0]], 10, 0xb08f5c); for (let i = 0; i < 3; i++) { const t = i / 3 * TAU; k.rod([Math.sin(t) * 0.17, 0, Math.cos(t) * 0.17], [Math.sin(t) * 0.09, 0.37, Math.cos(t) * 0.09], 0.02, 0.022, 5, 0x7a5a3e); } });
  for (let i = 0; i < 40; i++) { const t = r() * TAU, d = 1.75 + r() * 1.0, x = Math.sin(t) * d * 1.25, z = Math.cos(t) * d * 0.85; if (z > 0.75 && Math.abs(x) < 1.3) continue; if (r() < 0.55) k.tuft(x, g(x, z) - 0.02, z, 0.2 + r() * 0.22, pick(r, [0x5f7f3c, 0x6f8a42, 0x7f8f48]), 4, 0.7); else k.blob(x, g(x, z) + 0.01, z, 0.12 + r() * 0.12, 0.06, pick(r, [0x6f7a48, 0x5f7440]), 0.25, 6); }
  worn(k, g, -0.35, 1.15, 1.15, 0.45, 0x7f6b4c);
  // The canopy over the riders: a striped tent top on four turned posts.
  const cy = 1.5, cz = -0.1, cx = -0.45; k.at(cx, cy, cz, 0, () => { k.lathe([[0, 0.62], [0.05, 0.62]], 16, 0x8f5236); for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4 * TAU; k.rod([Math.sin(t) * 0.57, 0.05, Math.cos(t) * 0.57], [Math.sin(t) * 0.57, 0.72, Math.cos(t) * 0.57], 0.016, 0.016, 5, TRIM); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = (i + 1) / 16 * TAU, P = (t, R2, y) => [Math.sin(t) * R2, y, Math.cos(t) * R2], c = i % 2 ? 0xb8402e : 0xf0e6cf; k.quad(P(a, 0.72, 0.7), P(b, 0.72, 0.7), P(b, 0.3, 0.98), P(a, 0.3, 0.98), c); k.tri(P(a, 0.3, 0.98), P(b, 0.3, 0.98), [0, 1.2, 0], rgb(c, 1.05)); k.tri(P(a, 0.72, 0.7), P((a + b) / 2, 0.73, 0.6), P(b, 0.72, 0.7), rgb(c, 0.9)); k.quad(P(b, 0.72, 0.7), P(a, 0.72, 0.7), P(a, 0.3, 0.98), P(b, 0.3, 0.98), rgb(c, 0.55)); }
    k.rod([0, 1.18, 0], [0, 1.36, 0], 0.012, 0.01, 5, IRON); k.poly([[0.0, 1.36, 0], [0.0, 1.26, 0], [0.17, 1.3, 0.02]], 0xe6c04f); k.poly([[0.0, 1.36, 0], [0.17, 1.3, 0.02], [0.0, 1.26, 0]], 0xe6c04f); for (let i = 0; i < 5; i++) k.at(Math.sin(i / 5 * TAU) * 0.42, 0.93, Math.cos(i / 5 * TAU) * 0.42, i / 5 * TAU, () => k.drift(0.34, 0.24, 0, 0, 0, 0.1)); });
  // The lantern on a crook, lit at dusk.
  const LX = 0.98, LZ = 0.72; k.rod([LX, g(LX, LZ) - 0.3, LZ], [LX, 2.0, LZ], 0.03, 0.025, 6, 0x5a452f); k.rod([LX, 2.0, LZ], [LX - 0.28, 2.12, LZ + 0.06], 0.022, 0.016, 5, 0x5a452f); let time = 0; k.at(LX - 0.28, 2.12, LZ + 0.06, 0, () => k.hang(0, () => { time = k.time; k.rod([0, 0, 0], [0, -0.1, 0], 0.005, 0.005, 3, IRON, false); k.lathe([[-0.13, 0.02], [-0.16, 0.085], [-0.34, 0.075], [-0.36, 0.09]], 6, [IRON, 0xf0dca8, IRON]); }));
  const G = k.finish('musicMill', o), U = G.userData;
  // ---- what turns ----
  const wheel = holder(part(60, q => {
    q.at(0, 0, 0, Math.PI / 2, () => { for (const e of [-1, 1]) q.at(0, 0, e * 0.17, 0, () => { q.ring(R - 0.05, 0.1, 18, 0x86704f, 0.03); for (let i = 0; i < 4; i++) q.at(0, 0, 0, 0, () => q.box(R * 1.9, 0.055, 0.035, 0x7a5a3e, 0, 0, 0), 0, i / 4 * Math.PI); }); q.rod([0, 0, -0.2], [0, 0, 0.2], 0.09, 0.09, 8, 0x5a452f);
      for (let i = 0; i < 12; i++) q.at(0, 0, 0, 0, () => { q.box(0.2, 0.022, 0.33, rgb(0x9a7a50, 0.9 + (i % 3) * 0.08), R - 0.09, 0, 0); q.box(0.022, 0.11, 0.33, 0x86704f, R - 0.17, 0.045, 0); }, 0, i / 12 * TAU); });
  }), wx, wy, wz);
  const drum = holder(part(61, q => {
    q.rod([-0.83, 0, 0], [0.67, 0, 0], 0.2, 0.2, 14, 0xd2a044); for (const x of [-0.85, 0.69]) q.rod([x - 0.02, 0, 0], [x + 0.02, 0, 0], 0.225, 0.225, 14, 0xb08a3a); for (let i = 0; i < 120; i++) { const t = q.r() * TAU, x = -0.8 + ((q.r() * 22) | 0) * 0.066, c = Math.cos(t), s = Math.sin(t); q.rod([x, c * 0.198, s * 0.198], [x, c * 0.226, s * 0.226], 0.008, 0.005, 3, 0xf2dc9a, false); }
    q.rod([-1, 0, 0], [1.2, 0, 0], 0.03, 0.03, 6, 0x4a4f52); q.at(1.06, 0, 0, Math.PI / 2, () => { q.ring(0.2, 0.05, 14, 0xb08a3a, 0.035); for (let i = 0; i < 2; i++) q.at(0, 0, 0, 0, () => q.box(0.38, 0.03, 0.02, 0xb08a3a, 0, 0, 0), 0, i * Math.PI / 2); });
  }), -0.25, 0.36 + 0.55, -0.1);
  // Four riders going round for ever, each on something from before their time; nobody is winning.
  const stage = holder(part(62, q => {
    q.lathe([[0, 0], [0, 0.55], [0.03, 0.55], [0.031, 0]], 20, [0x7f8f48, 0x9aa85a, 0x8f9a4c]); q.lathe([[0.03, 0.2], [0.16, 0.13], [0.24, 0.05], [0.26, 0]], 8, [0x6f8240, 0x7f8f48, 0xe9e5da]);
    const KIT = [[0xb8402e, 0x3a4a5a], [0xe6c04f, 0x6a4a34], [0x3f7d7a, 0x4a3a34], [0xf0e6cf, 0x7a3b2e]];
    KIT.forEach(([shirt, legs], i) => { const t = i / 4 * TAU; q.at(Math.sin(t) * 0.4, 0.03, Math.cos(t) * 0.4, t + Math.PI / 2, () => {
      const big = i % 2 ? 0.085 : 0.125, small = i % 2 ? 0.08 : 0.045, zf = 0.09, zb = i % 2 ? -0.13 : -0.12, W2 = (rr, z) => q.at(0, rr + 0.006, z, Math.PI / 2, () => { q.ring(rr, 0.012, 12, 0x26282a, 0.012); for (let j = 0; j < 2; j++) q.at(0, 0, 0, 0, () => q.box(rr * 1.9, 0.004, 0.004, 0xd9d4c4, 0, 0, 0), 0, j * Math.PI / 2 + 0.4); });
      W2(big, zf); W2(small, zb); const st = [0, i % 2 ? 0.2 : 0.29, i % 2 ? -0.05 : 0.02], hb = [0, st[1] + 0.05, 0.12]; q.rod([0, big, zf], hb, 0.006, 0.006, 4, IRON); q.rod([0, small, zb], st, 0.006, 0.006, 4, IRON); q.rod(st, hb, 0.007, 0.007, 4, IRON); q.rod([-0.05, hb[1], hb[2]], [0.05, hb[1], hb[2]], 0.006, 0.006, 4, IRON);
      q.rod([0, st[1] + 0.01, st[2]], [0, st[1] + 0.13, st[2] + 0.03], 0.036, 0.042, 7, shirt); q.blob(0, st[1] + 0.185, st[2] + 0.045, 0.036, 0.04, 0xe2b48c, 0.02, 7); q.blob(0, st[1] + 0.212, st[2] + 0.035, 0.039, 0.024, [0x3a2a20, 0xb8402e, 0xe6c04f, 0x55758c][i], 0.02, 7); for (const e of [-1, 1]) { q.rod([e * 0.038, st[1] + 0.115, st[2] + 0.03], [e * 0.045, hb[1] + 0.005, hb[2]], 0.012, 0.01, 4, shirt); q.rod([e * 0.02, st[1] + 0.01, st[2]], [e * 0.028, big * 1.25, zf - 0.005], 0.017, 0.014, 4, legs); q.rod([e * 0.028, big * 1.25, zf - 0.005], [e * 0.024, big * (e > 0 ? 0.5 : 0.95), zf - 0.02], 0.013, 0.011, 4, legs); }
    }); });
  }), cx, cy + 0.05, cz);
  const lever = holder(part(63, q => { q.rod([0, 0, 0], [-1.0, -0.42, 0.04], 0.024, 0.02, 6, 0x5a452f); q.blob(-1.03, -0.44, 0.04, 0.075, 0.07, 0xb8402e, 0.12, 7); }), wx - 0.05, by + 0.47, gateAt[2] + 0.07), leaf = holder(part(64, q => { q.box(0.32, 0.24, 0.028, 0x9a7a50, 0, 0, 0); q.rod([0, 0.1, 0], [0, 0.42, 0], 0.012, 0.012, 4, IRON); }), wx, by + 0.17, gateAt[2]);
  // Water: lengths of it that slide along and start again, down the trough and over the wheel, and white where it lands.
  const WET = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.82, side: THREE.DoubleSide }), wet = (seed, fn) => { const m = part(seed, fn, false); m.userData.mesh.material = WET; m.userData.mesh.receiveShadow = false; return m; }, blue = i => rgb(i % 2 ? 0x9fc9cc : 0x7fb2bb, 0.92 + (i % 3) * 0.07), STEP = 0.2;
  const run = wet(65, q => { for (let i = -13; i < 2; i++) { const z = gateAt[2] + 0.02 + i * STEP; if (z + STEP > wz - 0.12 || z < far) continue; q.quad([wx - 0.15, by + 0.125, z + STEP], [wx + 0.15, by + 0.125, z + STEP], [wx + 0.15, by + 0.125, z], [wx - 0.15, by + 0.125, z], blue(i + 20)); } });
  const fall = wet(66, q => { const n = 9; for (let i = 0; i < n; i++) { const P = f => { const a = Math.max(0, f - 0.12) / 0.88 * 1.75; return f < 0.12 ? [by + 0.12, wz - 0.22 + f * 1.6] : [wy + Math.cos(a) * (R + 0.03), wz + Math.sin(a) * (R + 0.05)]; }, [y0, z0] = P(i / n), [y1, z1] = P((i + 1) / n); q.quad([wx - 0.14, y1, z1], [wx + 0.14, y1, z1], [wx + 0.14, y0, z0], [wx - 0.14, y0, z0], blue(i)); } for (let i = 0; i < 9; i++) { const t = i / 9 * TAU; q.blob(wx + Math.sin(t) * 0.24, g(wx, wz) + 0.1, wz + 0.72 + Math.cos(t) * 0.22, 0.1, 0.06, 0xeaf4f2, 0.4, 5); } });
  const pool = wet(67, q => { q.at(wx, g(wx, wz) + 0.06, wz, 0, () => q.lathe([[0, 0.02], [0.001, 0]], 4, 0x6fa3ac)); const n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; q.tri([wx, g(wx, wz) + 0.07, wz], [wx + Math.sin(a) * 0.5, g(wx, wz) + 0.07, wz + Math.cos(a) * 1.05], [wx + Math.sin(b) * 0.5, g(wx, wz) + 0.07, wz + Math.cos(b) * 1.05], blue(i)); } });
  const ice = part(68, q => { for (let i = 0; i < 22; i++) { const z = far + 0.1 + i / 22 * (wz - far - 0.4), l = 0.1 + q.r() * 0.35, e = i % 2 ? 1 : -1; q.rod([wx + e * 0.17, by + 0.04, z], [wx + e * 0.17, by - l, z], 0.022, 0.002, 4, 0xdcebf0, false); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.rod([wx + (i % 2 ? 0.17 : -0.17), wy + Math.sin(a) * R, wz + Math.cos(a) * R], [wx + (i % 2 ? 0.17 : -0.17), wy + Math.sin(a) * R - 0.14 - q.r() * 0.3, wz + Math.cos(a) * R], 0.024, 0.002, 4, 0xe6f1f4, false); } }); ice.visible = false;
  G.add(wheel, drum, stage, lever, leaf, run, fall, pool, ice);
  const lamp = [{ x: LX - 0.28, y: 1.87, z: LZ + 0.06, r: 1.05, color: [1, 0.6, 0.24], drop: 0.25, time }], air = halos(lamp), ground = pools([{ x: 0.2, z: 1.1, r: 3.4, color: [0.36, 0.2, 0.07] }], g); G.add(air, ground);
  let going = 0, a = 0, slip = 0; U.frozen = false; U.lampAt = lamp[0];
  U.run = v => { going = v; lever.rotation.z = 0.5 * v; leaf.position.y = by + 0.17 + 0.17 * v; fall.visible = v > 0.06; run.visible = !U.frozen; for (const m of [lever, leaf]) m.updateMatrixWorld(true); };
  U.turn = dt => { if (going < 0.01) return; a += going * dt; wheel.rotation.x = a * 1.5; drum.rotation.x = -a * 0.55; stage.rotation.y = a * 0.9; slip = (slip + dt * 1.1 * going) % (STEP * 2); run.position.z = slip - STEP * 2; for (const m of [wheel, drum, stage, run]) m.updateMatrixWorld(true); WET.color.setScalar(0.96 + 0.05 * Math.sin(a * 23)); };
  also(U, 'snow', v => { U.frozen = v > 0.45; ice.visible = U.frozen; pool.visible = !U.frozen; run.visible = !U.frozen; });
  also(U, 'night', v => { const n = clamp((v - 0.25) * 4); air.userData.light([n]); ground.userData.light([n]); });
  U.run(0); return G;
}

export const COUNTRY = { ...BASE, bigSwing, kiteRack, bellFence, boatStep, musicMill };
