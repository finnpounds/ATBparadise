// What Homespoke's cozy places look like (cozyPlots.js has their sizes and spots, cozy.js runs them): the lake sauna and its dock, the balloon, the night
// market, the steps down to the rain bar and the room at the bottom, the phone box, and the leaf piles. Built with homeCountry.js's Yard, so one material does
// for nearly all of it, and what glows is painted onto corners: no lights of its own anywhere, no beams.
import * as THREE from 'three';
import { Yard, pools, halos, moving, CLOCK } from './homeCountry.js';
import { rgb, dice, WOOD, STONE, IRON } from './homeMesh.js';
import { SAUNA, BALLOON, MARKET, BAR, PHONE, PILE } from './cozyPlots.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), pick = (r, list) => list[(r() * list.length) | 0], clamp = v => Math.min(1, Math.max(0, v));
const CEDAR = 0xa9713f, PALE = 0xc99b63, ROPE = 0xa8946a, AMBER = [1, 0.5, 0.14], GOLD = [1, 0.66, 0.28];
// What fn draws shines: `w` how much of itself, and it lights the corners within `reach` of it. on: null goes by the night, else a number.
function shine(k, fn, { w = 1, reach = 2.5, power = 0.6, color = AMBER, on = null, y = null } = {}) {
  const from = k.P.length / 3; fn(); const to = k.P.length / 3, c = V(0, 0, 0); for (let i = from; i < to; i++) c.add(V(k.P[i * 3], k.P[i * 3 + 1], k.P[i * 3 + 2])); c.divideScalar(Math.max(1, to - from)); if (y != null) c.y = y;
  const lamp = { from, to, weigh: Array(to - from).fill(w), at: c, dir: null, reach, power, color, id: 0, ...(on != null && { force: on }) }; (k.lamps ??= []).push(lamp); return lamp;
}
const sways = (k, g) => { const m = g.userData.mesh; m.geometry.setAttribute('sway', new THREE.Float32BufferAttribute(k.W, 3)); m.material = moving(); m.geometry.computeBoundingSphere(); return g; };
const done = (k, opts) => { const g = k.build(opts); g.userData.mesh.geometry.computeBoundingSphere(); return k.moves ? sways(k, g) : g; };
export const windClock = t => { CLOCK.value = t % 3600; };

// ---- Puffs: steam, breath, smoke. One draw call, `n` of them, let go one at a time from anywhere ----
export function puffs(n, light) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), A = new Float32Array(n * 2), v = Array.from({ length: n }, () => ({ t: 9, len: 1, x: 0, y: 0, z: 0, r0: 0.1, r1: 0.5, a: 0.4 })); let next = 0, live = 0;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('look', new THREE.BufferAttribute(A, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { tall: { value: 900 }, light }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec2 look; uniform float tall; varying float vA; void main() { vec4 e = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * e; vA = look.y * smoothstep(0.15, 0.9, -e.z); gl_PointSize = look.y > 0.0 ? min(tall * 0.7, tall * projectionMatrix[1][1] * look.x / max(-e.z, 0.3)) : 0.0; }',
    fragmentShader: 'uniform vec3 light; varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, k = max(0.0, 1.0 - r * r); gl_FragColor = vec4(vec3(0.94, 0.95, 0.97) * min(vec3(1.0), light), vA * k * k); }' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 3; m.userData.noMirror = true; m.onBeforeRender = q => { m.material.uniforms.tall.value = q.getRenderTarget()?.height ?? q.domElement.height; };
  return { mesh: m,
    add(x, y, z, vx, vy, vz, { r0 = 0.1, r1 = 0.6, len = 1.6, a = 0.35 } = {}) { const i = next++ % n; Object.assign(v[i], { t: 0, len, vx, vy, vz, r0, r1, a }); P.set([x, y, z], i * 3); live = Math.max(live, len); },
    step(dt) { if (live <= 0) { m.visible = false; return; } live -= dt; m.visible = true; for (let i = 0; i < n; i++) { const q = v[i]; if ((q.t += dt) >= q.len) { A[i * 2 + 1] = 0; continue; } const k = q.t / q.len, d = Math.exp(-dt * 1.3); q.vx *= d; q.vz *= d; q.vy *= Math.exp(-dt * 0.5); P[i * 3] += q.vx * dt; P[i * 3 + 1] += q.vy * dt; P[i * 3 + 2] += q.vz * dt; A[i * 2] = q.r0 + (q.r1 - q.r0) * Math.sqrt(k); A[i * 2 + 1] = q.a * Math.min(1, k * 8) * (1 - k) ** 1.4; } g.attributes.position.needsUpdate = g.attributes.look.needsUpdate = true; } };
}

// ---- The sauna ----
// Boards one above another round a hole, each a little its own color. half(y): how far the wall reaches either side at that height.
function boards(k, y0, y1, half, holes, c, put) {
  const h = 0.185; for (let y = y0; y < y1 - 0.02; y += h) {
    const top = Math.min(y1, y + h), w = Math.min(half(y), half(top)), m = (y + top) / 2, hole = holes.find(q => m > q[2] && m < q[3]), col = rgb(c, 0.84 + k.r() * 0.28); if (w < 0.05) continue;
    for (const [a, b] of hole ? [[-w, Math.max(-w, hole[0])], [Math.min(w, hole[1]), w]] : [[-w, w]]) if (b - a > 0.04) put((a + b) / 2, m, b - a, top - y - 0.012, col);
  }
}
export function saunaMesh(ground) {
  const S = SAUNA, H = S.hut, D = S.deck, k = new Yard(61), b = new Yard(62), Y = S.y, long = H.front - H.back, mid = (H.front + H.back) / 2, out = 0x8a6a48, lamps = {};
  // The deck and what holds it up, the steps, the dock. Everything is over the origin at the deck's height.
  const plank = (u0, u1, v0, v1, y, along = 'u') => { const n = Math.round((along === 'u' ? v1 - v0 : u1 - u0) / 0.19); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, c = rgb(0x9a8468, 0.85 + k.r() * 0.26); if (along === 'u') k.box(u1 - u0, 0.05, (v1 - v0) / n - 0.014, c, (u0 + u1) / 2, y - 0.025, v0 + (v1 - v0) * t, 'd'); else k.box((u1 - u0) / n - 0.014, 0.05, v1 - v0, c, u0 + (u1 - u0) * t, y - 0.025, (v0 + v1) / 2, 'd'); } };
  const leg = (u, v, y, r = 0.075, low = 0.5) => k.rod([u, ground(u, v) - Y - low, v], [u, y, v], r, r * 0.92, 7, 0x6f5a42);
  plank(D.u0, D.u1, D.v0, D.v1, 0); for (const v of [D.v0 + 0.2, 0.4, D.v1 - 0.15]) { k.box(D.u1 - D.u0, 0.16, 0.12, 0x735c43, (D.u0 + D.u1) / 2, -0.13, v); for (const u of [D.u0 + 0.15, 0.4, D.u1 - 0.15]) leg(u, v, -0.05); }
  const T = S.steps, run = (T.to - T.from) / T.n;
  for (const [v, y] of S.stepAt) { k.box(T.w, 0.05, run + 0.03, rgb(0x9a8468, 0.86 + k.r() * 0.24), T.u, y - Y - 0.025, v); }
  for (const e of [-1, 1]) { const x = T.u + e * (T.w / 2 - 0.06), a = [x, -0.12, T.from], z = [x, S.dockY - Y - 0.12, T.to]; k.bar(a, z, 0.13, 0x735c43, true); for (let i = 2; i < T.n; i += 4) leg(x, S.stepAt[i][0], S.stepAt[i][1] - Y - 0.05, 0.055, 0.4); }
  { const x = T.u + T.w / 2 + 0.04, P = t => [x, t * (S.dockY - Y) + 0.9, T.from + (T.to - T.from) * t]; for (let i = 0; i <= 4; i++) { const p = P(i / 4); k.rod([p[0], p[1] - 0.95, p[2]], p, 0.035, 0.032, 6, 0x7f6a4c); } k.rod(P(-0.02), P(1.02), 0.034, 0.034, 6, 0x8f7a5a); }           // a rail down one side, a peeled pole
  const K = S.dock, dy = S.dockY - Y; plank(-K.w / 2, K.w / 2, K.from, K.head[0], dy); plank(-K.head[2] / 2, K.head[2] / 2, K.head[0], K.to, dy);
  for (let v = K.from + 1; v < K.head[0]; v += 2.9) for (const e of [-1, 1]) { k.rod([e * 1.02, dy - 3, v], [e * 1.02, dy + 0.22 + k.r() * 0.12, v], 0.085, 0.08, 7, 0x6a5844); }
  for (const v of [K.head[0] + 0.3, K.to - 0.3]) for (const e of [-1, 1]) k.rod([e * (K.head[2] / 2 + 0.05), dy - 3, v], [e * (K.head[2] / 2 + 0.05), dy + 0.28, v], 0.09, 0.085, 7, 0x6a5844);
  for (const e of [-1, 1]) { k.rod([-1.5 + e * 0.24, dy - 1.6, K.to + 0.06], [-1.5 + e * 0.24, dy + 0.75, K.to + 0.06], 0.026, 0.026, 6, 0xb9bec0); k.rod([-1.5 + e * 0.24, dy + 0.75, K.to + 0.06], [-1.5 + e * 0.24, dy + 0.02, K.to - 0.5], 0.026, 0.026, 6, 0xb9bec0); } for (let i = 0; i < 6; i++) k.box(0.48, 0.03, 0.08, 0xa8adaf, -1.5, dy - 1.3 + i * 0.26, K.to + 0.06);       // the ladder back out
  k.box(0.9, 0.028, 1.9, 0xdfe3dc, S.lie.u, dy + 0.014, S.lie.v - 0.35); for (const s of [-0.85, 0.8]) k.box(0.9, 0.03, 0.09, 0xb5483a, S.lie.u, dy + 0.015, S.lie.v - 0.35 + s); k.box(0.44, 0.1, 0.24, 0xb5483a, S.lie.u, dy + 0.07, S.lie.v - 1.1);      // a towel laid out, another rolled for a pillow
  lamps.dock = shine(k, () => k.at(1.9, dy + 0.32, K.to - 0.32, 0.4, () => { k.lathe([[0, 0.08], [0.03, 0.09], [0.19, 0.075]], 7, 0xf0dcae); }), { w: 1.15, reach: 3.4, power: 0.75, color: GOLD }); k.at(1.9, dy + 0.51, K.to - 0.32, 0.4, () => { k.lathe([[0, 0.1], [0.07, 0.02]], 7, IRON); }); k.box(0.24, 0.3, 0.24, 0x7a6248, 1.9, dy + 0.16, K.to - 0.32);
  // The hut: cedar boards on a frame, a window as wide as the bench looking down the dock, a gable over it.
  const half = y => y <= H.eave ? H.x : H.x * (H.ridge - y) / (H.ridge - H.eave) + 0.04, W = [-1.4, 1.4, 0.82, 1.92];
  boards(k, 0.05, H.ridge - 0.08, half, [W], CEDAR, (x, y, w, h, c) => k.box(w, h, 0.09, c, x, y, H.front - 0.045));
  for (const [x, y, w, h] of [[0, W[3] + 0.04, W[1] - W[0] + 0.2, 0.09], [0, W[2] - 0.05, W[1] - W[0] + 0.26, 0.1], [W[0] - 0.04, (W[2] + W[3]) / 2, 0.09, W[3] - W[2] + 0.1], [W[1] + 0.04, (W[2] + W[3]) / 2, 0.09, W[3] - W[2] + 0.1]]) k.box(w, h, 0.17, 0x4f6b62, x, y, H.front - 0.03);
  k.tri([-H.x, H.eave, H.front - 0.1], [0, H.ridge, H.front - 0.1], [H.x, H.eave, H.front - 0.1], rgb(CEDAR, 0.8)); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6, y = t => H.eave + (H.ridge - H.eave) * t - 0.03, q = [[e * H.x * (1 - t0), y(t0), H.back], [e * H.x * (1 - t0), y(t0), H.front], [e * H.x * (1 - t1), y(t1), H.front], [e * H.x * (1 - t1), y(t1), H.back]]; for (let j = 0; j < 7; j++) { const z0 = H.back + long * j / 7, z1 = z0 + long / 7, a = q.map((p, n) => [p[0], p[1], n === 0 || n === 3 ? z0 : z1]); if (e > 0) k.quad(a[0], a[1], a[2], a[3], rgb(PALE, 0.86 + k.r() * 0.16)); else k.quad(a[1], a[0], a[3], a[2], rgb(PALE, 0.86 + k.r() * 0.16)); } }
  const R = S.door; for (const e of [-1, 1]) boards(k, 0.05, H.eave, () => long / 2, e > 0 ? [[-(R.v - mid) - R.w / 2, -(R.v - mid) + R.w / 2, 0, R.h]] : [[-0.42, 0.18, 1.08, 1.62]], CEDAR, (x, y, w, h, c) => k.box(0.09, h, w, c, e * (H.x - 0.045), y, mid - x));
  for (const s of [-1, 1]) k.box(0.13, R.h + 0.08, 0.08, 0x4f6b62, H.x - 0.03, R.h / 2, R.v + s * (R.w / 2 + 0.03)); k.box(0.14, 0.09, R.w + 0.2, 0x4f6b62, H.x - 0.03, R.h + 0.04, R.v);
  for (const x of [-H.x, H.x]) for (const z of [H.back, H.front]) k.box(0.15, H.eave, 0.15, 0x8a5b33, x, H.eave / 2, z);
  boards(b, 0.05, H.ridge - 0.08, half, [], CEDAR, (x, y, w, h, c) => b.box(w, h, 0.09, c, x, y, H.back + 0.045));      // the back, a mesh of its own: gone while you look in over your own shoulder
  // Turf on the roof, as they do: it grows. A stovepipe through it.
  for (const e of [-1, 1]) {
    k.at(e * H.x, H.eave, mid, e * Math.PI / 2, () => k.slope(-long / 2 - 0.45, long / 2 + 0.45, H.x, H.ridge - H.eave, 0.42, 0x5f7a40, { trim: 0x6b5238, step: 0.34, thick: 0.2 }));
    const p = Math.atan2(H.ridge - H.eave, H.x); for (let i = 0; i < 46; i++) { const t = k.r() * 0.94, z = mid + (k.r() - 0.5) * (long + 0.7), x = e * (H.x + 0.3) * (1 - t), y = H.ridge - Math.abs(x) * Math.tan(p) + 0.2; k.tuft(x, y, z, 0.13 + k.r() * 0.15, pick(k.r, [0x6f8f45, 0x86a04e, 0xa3a558, 0x5d7c3c]), 4); if (i % 9 === 0) k.blob(x, y + 0.13, z, 0.035, 0.035, pick(k.r, [0xf2d45c, 0xf4f0e2, 0xd98aa8]), 0.2, 5); }
  }
  const s = S.stove, pipe = [s.u, s.v - 0.12]; k.rod([pipe[0], 1.0, pipe[1]], [pipe[0], H.ridge + 0.65, pipe[1]], 0.075, 0.075, 9, 0x33363a); k.lathe([[0, 0]], 3, IRON); k.at(pipe[0], H.ridge + 0.72, pipe[1], 0, () => k.lathe([[0, 0.15], [0.09, 0.02]], 9, 0x33363a)); S.pipe = [pipe[0], H.ridge + 0.85, pipe[1]];
  // Inside: the stove with its stones, two benches, the bucket, towels, a small lamp.
  k.box(0.62, 0.62, 0.62, 0x2b2d30, s.u, 0.44, s.v); for (const [a, c] of [[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]]) k.box(0.06, 0.14, 0.06, 0x2b2d30, s.u + a, 0.07, s.v + c); k.box(0.72, 0.2, 0.72, 0x3a3d40, s.u, 0.84, s.v, 'u');
  for (let i = 0; i < 24; i++) k.stone(0.19, 0.15, 0.17, pick(k.r, [0x6d6a66, 0x7d7a74, 0x5c5a58]), s.u + (k.r() - 0.5) * 0.52, 0.93 + k.r() * 0.13, s.v + (k.r() - 0.5) * 0.52, k.r() * 6, 0.2, 0.6);
  lamps.fire = shine(k, () => { k.box(0.03, 0.24, 0.32, 0xff9a45, s.u + 0.32, 0.4, s.v); k.box(0.3, 0.2, 0.03, 0xff9a45, s.u, 0.4, s.v - 0.32); }, { w: 1.7, reach: 3.2, power: 1.0, on: 0.6 }); lamps.fire.at.set(s.u + 0.5, 0.45, s.v - 0.4); for (const q of [-0.09, 0, 0.09]) k.box(0.04, 0.26, 0.02, IRON, s.u + 0.335, 0.4, s.v + q);
  lamps.stones = shine(k, () => { for (let i = 0; i < 7; i++) k.stone(0.13, 0.1, 0.12, 0x9a4a34, s.u + (k.r() - 0.5) * 0.36, 0.97, s.v + (k.r() - 0.5) * 0.36, k.r() * 6); }, { w: 0.55, reach: 0.9, power: 0.3, color: [1, 0.24, 0.05], on: 0.7 });
  const seat = (y, v, d, c) => { for (let i = 0; i < 4; i++) k.box(H.x * 2 - 0.24, 0.045, d / 4 - 0.02, rgb(c, 0.92 + k.r() * 0.14), 0, y - 0.022, v + (i - 1.5) * d / 4); for (const x of [-1.7, 0, 1.7]) k.box(0.07, y - 0.04, d * 0.8, 0x8f6538, x, (y - 0.04) / 2, v); }; seat(S.bench.y, S.bench.v - 0.12, 0.72, PALE); seat(0.43, S.bench.v + 0.5, 0.5, PALE);
  k.at(-0.72, 0.43, S.bench.v + 0.52, 0.3, () => { k.lathe([[0, 0], [0, 0.13], [0.24, 0.155], [0.24, 0.13], [0.17, 0.125], [0.17, 0]], 10, [0xb07b44, 0xb98650, 0x8a5c30, 0x8a5c30, 0x5f8f98]); for (const y of [0.05, 0.19]) k.lathe([[y - 0.012, 0.142 + y * 0.09], [y + 0.012, 0.144 + y * 0.09]], 10, IRON); k.rod([-0.15, 0.24, 0], [0.15, 0.24, 0], 0.01, 0.01, 4, ROPE); });
  for (let i = 0; i < 3; i++) k.box(0.025, 0.62, 0.3, [0xe6e2d4, 0xb5483a, 0x5f8a8c][i], H.x - 0.105, 1.3, -0.75 - i * 0.36);
  k.at(0.9, S.bench.y, S.bench.v - 0.2, 0.5, () => { k.lathe([[0, 0.12], [0.03, 0.125], [0.1, 0.09], [0.15, 0]], 9, 0x8d8f7c); });                                     // somebody's felt hat
  lamps.inside = shine(k, () => k.at(-H.x + 0.17, 1.62, -0.9, 0, () => k.lathe([[0, 0.05], [0.14, 0.06]], 7, 0xf2d79a)), { w: 1.0, reach: 4.2, power: 1.0, color: GOLD }); k.at(-H.x + 0.17, 1.77, -0.9, 0, () => k.lathe([[0, 0.08], [0.05, 0.02]], 7, IRON));
  lamps.porch = shine(k, () => k.at(1.72, 1.86, H.front + 0.24, 0, () => k.lathe([[0, 0.06], [0.17, 0.07]], 6, 0xf2d79a)), { w: 1.1, reach: 4.2, power: 0.8, color: GOLD }); k.at(1.72, 2.03, H.front + 0.24, 0, () => k.lathe([[0, 0.1], [0.07, 0.02]], 6, IRON)); k.bar([1.72, 2.12, H.front], [1.72, 2.12, H.front + 0.26], 0.03, IRON, true);
  // On the porch and round the side: birch logs, a bench, boots somebody has been about to come back for.
  for (let row = 0; row < 5; row++) for (let i = 0; i < 9 - row % 2; i++) { const z = H.back + 0.25 + i * 0.145 + (row % 2) * 0.07, y = 0.08 + row * 0.125, r = 0.066 + k.r() * 0.01; k.rod([H.x + 0.1, y, z], [H.x + 0.52, y, z], r, r, 7, pick(k.r, [0xe2ddd0, 0xd3ccbc, 0xb9b0a0])); }
  k.box(1.5, 0.05, 0.36, PALE, -1.35, 0.44, H.front + 0.35); for (const x of [-1.95, -0.75]) k.box(0.06, 0.42, 0.3, 0x8f6538, x, 0.21, H.front + 0.35); for (const e of [0, 0.16]) { k.box(0.1, 0.2, 0.11, 0x5a6a4a, -0.4 + e, 0.1, H.front + 0.42); k.box(0.1, 0.09, 0.24, 0x5a6a4a, -0.4 + e, 0.045, H.front + 0.5); }
  const g = done(k), back = done(b), warm = lamps, U = g.userData, U2 = back.userData; g.add(back);
  // The glass clouds over as it gets hot in there.
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(W[1] - W[0], W[3] - W[2]), new THREE.MeshLambertMaterial({ color: 0xdfe8ea, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); pane.position.set(0, (W[2] + W[3]) / 2, H.front - 0.05); g.add(pane);
  const door = new Yard(63); door.box(0.06, R.h - 0.03, R.w - 0.03, 0xb98248, 0, R.h / 2, -R.w / 2); for (const y of [0.5, 1.35]) door.box(0.08, 0.09, R.w - 0.06, 0x8a5b33, 0, y, -R.w / 2); door.box(0.12, 0.2, 0.035, ROPE, 0.02, 1.0, -R.w + 0.12);
  const leaf = done(door); leaf.position.set(H.x - 0.03, 0, R.v + R.w / 2); g.add(leaf); leaf.userData.swing = a => { leaf.rotation.y = -a; leaf.updateMatrix(); leaf.updateMatrixWorld(true); }; leaf.matrixAutoUpdate = false; leaf.updateMatrix();
  const glow = halos([lamps.dock, lamps.porch].map(l => ({ x: l.at.x, y: l.at.y, z: l.at.z, r: 0.75, color: GOLD }))), pool = pools([{ x: 1.72, z: H.front + 0.6, r: 2.1, color: [0.12, 0.066, 0.022] }, { x: 1.5, z: K.to - 1.2, r: 1.9, color: [0.11, 0.062, 0.022] }], (x, z) => z > K.from ? dy - 0.03 : -0.03); g.add(glow, pool);
  let night = -1; return Object.assign(g, { door: leaf, back, pane,
    snow: q => { U.snow(q); U2.snow(q); },
    look(n, fire, lit) { const key = Math.round(n * 24) * 100 + Math.round(fire * 20) * 2 + lit; if (key === night) return; night = key; warm.fire.force = fire; warm.stones.force = fire; const on = lit ? clamp((n - 0.12) / 0.3) : 0; for (const q of ['dock', 'inside', 'porch']) warm[q].force = on; U.apply(); glow.userData.light([on, on]); pool.userData.light([on, on]); } });
}

// ---- The balloon ----
const SHAPE = [[0, 0.115], [0.09, 0.27], [0.2, 0.5], [0.33, 0.74], [0.46, 0.92], [0.58, 1], [0.7, 0.97], [0.81, 0.82], [0.9, 0.58], [0.965, 0.3], [1, 0]];
export function balloonMesh() {
  const B = BALLOON, k = new Yard(71), N = 20, tall = B.tall - B.mouth, R = B.r, sky = [0xe2643a, 0xf0a13c, 0xf3e3bd, 0x2f7f86, 0x24506b], cast = [];
  const P = (j, i, s = 1) => { const [t, r] = SHAPE[j], a = i / N * TAU, puff = 1 + 0.022 * Math.sin(Math.PI * SHAPE[j][0]); return [Math.cos(a) * r * R * s * puff, t * tall, -Math.sin(a) * r * R * s * puff]; };
  for (let j = 0; j < SHAPE.length - 1; j++) for (let i = 0; i < N; i++) {
    const c = rgb(j >= 9 ? sky[2] : j === 0 ? 0x3a3540 : sky[(i + j * 2 + (j > 5 ? 1 : 0)) % 5 | 0], 0.95 + 0.05 * (i % 2)), from = k.P.length / 3;
    k.quad(P(j, i), P(j, i + 1), P(j + 1, i + 1), P(j + 1, i), c); k.quad(P(j, i + 1, 0.985), P(j, i, 0.985), P(j + 1, i, 0.985), P(j + 1, i + 1, 0.985), rgb(c, 0.7));
    const w = 1.25 * (1 - 0.72 * SHAPE[j][0]) * (j ? 1 : 0.4); for (let v = from; v < k.P.length / 3; v++) cast.push(v, c[0] * w, c[1] * w * 0.72, c[2] * w * 0.42);
  }
  const fire = { from: 0, to: 0, weigh: [], at: V(0, 3, 0), dir: null, reach: 1, power: 1, color: [1, 1, 1], id: 0, force: 0, cast: Float32Array.from(cast) }; k.lamps = [fire];
  const bag = done(k, { cast: true });
  // The basket: willow, a leather rim, sandbags, the burner on its frame and the lines up to the mouth.
  const q = new Yard(72), { w, d, h } = B.basket, flame = shine(q, () => { for (const e of [-0.2, 0.2]) q.at(e, 2.28, 0, 0, () => q.lathe([[0, 0.1], [0.16, 0.13]], 9, 0x9aa0a4)); }, { w: 0.7, reach: 4.5, power: 1.5, color: AMBER, on: 0 });
  q.box(w, 0.07, d, 0x7a5b34, 0, 0.05, 0); const weave = (len, x, z, yaw) => q.at(x, 0, z, yaw, () => { for (let j = 0; j < 11; j++) for (let i = 0; i < Math.round(len / 0.19); i++) { const n = Math.round(len / 0.19), a = len / n; q.box(a - 0.008, h / 11 - 0.008, 0.045, rgb(pick(q.r, [0xa87a42, 0xb5864b, 0x966a36]), 0.9 + q.r() * 0.2), -len / 2 + a * (i + 0.5), 0.09 + (j + 0.5) * h / 11, (i + j) % 2 ? 0.014 : -0.006, 'ud'); } });
  weave(w, 0, d / 2, 0); weave(w, 0, -d / 2, Math.PI); weave(d, w / 2, 0, Math.PI / 2); weave(d, -w / 2, 0, -Math.PI / 2);
  for (const e of [-1, 1]) { q.rod([-w / 2 - 0.02, h + 0.11, e * d / 2], [w / 2 + 0.02, h + 0.11, e * d / 2], 0.055, 0.055, 7, 0x5b3322); q.rod([e * w / 2, h + 0.11, -d / 2], [e * w / 2, h + 0.11, d / 2], 0.055, 0.055, 7, 0x5b3322); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { q.rod([x * (w / 2 - 0.06), h, z * (d / 2 - 0.06)], [x * 0.55, 2.2, z * 0.4], 0.024, 0.024, 5, 0xc9b68c); q.rod([x * 0.55, 2.2, z * 0.4], [x * 0.7, B.mouth + 0.1, z * 0.7], 0.012, 0.012, 3, 0x4a4a4a, false); q.rod([x * w / 2, h, z * d / 2], [x * 0.7, B.mouth + 0.1, z * 0.7], 0.012, 0.012, 3, 0x4a4a4a, false); q.blob(x * (w / 2 + 0.13), 0.55, z * 0.32, 0.13, 0.22, 0xcbb48a, 0.12, 6); }
  for (const z of [-0.4, 0.4]) q.rod([-0.55, 2.2, z], [0.55, 2.2, z], 0.02, 0.02, 5, 0x8a8f94); for (const x of [-0.55, 0.55]) q.rod([x, 2.2, -0.4], [x, 2.2, 0.4], 0.02, 0.02, 5, 0x8a8f94);
  for (const x of [-0.6, 0.6]) q.rod([x, 0.1, -0.5], [x, 0.85, -0.5], 0.13, 0.13, 8, 0xb9bec2);
  const basket = done(q), jet = new THREE.Mesh(new THREE.ConeGeometry(0.2, 2.1, 9, 3, true).translate(0, 1.05, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { at: CLOCK, k: { value: 0 } },
    vertexShader: 'uniform float at; varying float h; void main() { h = position.y / 2.1; vec3 p = position; p.xz *= 1.0 + 0.35 * sin(at * 31.0 + h * 9.0) * h; p.y *= 0.92 + 0.08 * sin(at * 47.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform float k; varying float h; void main() { vec3 c = mix(vec3(0.25, 0.5, 1.0), vec3(1.0, 0.62, 0.2), smoothstep(0.05, 0.35, h)); gl_FragColor = vec4(c * k * (1.0 - h) * 1.3, 1.0); }' })); jet.position.set(0, 2.42, 0); jet.visible = false; jet.userData.noMirror = true;
  const g = new THREE.Group(), env = new THREE.Group(); env.position.y = B.mouth; env.add(bag); g.add(env, basket, jet); let was = -1, wasBurn = -1; bag.matrixAutoUpdate = basket.matrixAutoUpdate = true;
  // fill 0 laid out on the grass to 1 stood up; burn 0 to 1; t, the clock, for the slow lean and the flapping of a slack one.
  g.set = (fill, burn, t, lean = 0) => {
    const f = clamp(fill), up = clamp((f - 0.62) / 0.38), e = up * up * (3 - 2 * up), fat = 0.12 + 0.88 * Math.pow(Math.min(1, f / 0.7), 0.7), slack = (1 - e) * 0.05;
    env.rotation.set((1 - e) * 1.47 + 0.012 * Math.sin(t * 0.7) + lean, 0, 0.01 * Math.sin(t * 0.53) * e); env.position.set(0, B.mouth * (0.28 + 0.72 * e), (1 - e) * 1.9); env.scale.set(fat * (1 + slack * Math.sin(t * 3.1)), 0.94 + 0.06 * f, (0.05 + 0.95 * Math.min(1, f / 0.8)) * (1 + slack * Math.sin(t * 2.3 + 1)));
    burn = Math.round(burn * 12) / 12; if (burn !== wasBurn) { wasBurn = burn; fire.force = burn; flame.force = burn; bag.userData.apply(); basket.userData.apply(); jet.visible = burn > 0; jet.material.uniforms.k.value = burn; }
  };
  return g;
}

// ---- The night market ----
export function marketMesh() {
  const M = MARKET, k = new Yard(81), r = k.r, lamps = [], air = [], pool = []; k.lamps = []; k.moves = true;
  const lantern = (c, light, size = 1, y = 0, low = 3) => k.hang(y, () => {                                    // paper on hoops: long ones, round ones, flat ones
    const s = size * (0.9 + r() * 0.35), long = pick(r, [0.8, 1, 1.35]), R = 0.17 * s, H = R * long, y0 = y - 0.14 - H; k.rod([0, y, 0], [0, y0 + H, 0], 0.006, 0.006, 3, IRON, false);
    const l = shine(k, () => k.lathe([-0.94, -0.6, -0.2, 0.2, 0.6, 0.94].map(q => [y0 + q * H, R * Math.sqrt(1 - q * q * 0.86)]), 9, [rgb(c, 0.9), c, rgb(c, 1.06), c, rgb(c, 0.92)]), { w: 0.72, reach: 2.4, power: 0.5, color: light }); for (const q of [-0.94, 0.94]) k.lathe([[y0 + q * H - 0.014, R * 0.45], [y0 + q * H + 0.014, R * 0.45]], 7, 0x3a3029); lamps.push(l);
    air.push({ x: l.at.x, y: l.at.y, z: l.at.z, r: 0.95 * s, color: light, drop: 0.14 + H, time: k.time }); if (low < 9) pool.push({ x: l.at.x, z: l.at.z, r: 2.5, color: light.map((q, i) => q * [0.05, 0.047, 0.07][i]) });
  });
  const PAPER = [[0xf0dfba, GOLD], [0xd9583a, [1, 0.24, 0.07]], [0xf0dfba, GOLD], [0xe8a744, AMBER], [0xf4e9d0, [1, 0.72, 0.4]], [0x9fb77a, [0.72, 0.8, 0.26]]];
  // Cords from post to post over the middle, high enough for a hop.
  const Q = M.posts, H = 4.35; for (const [a, b, n] of [[0, 4, 7], [1, 5, 7], [1, 3, 7], [2, 4, 7], [0, 1, 4], [1, 2, 4], [3, 4, 4], [4, 5, 4]]) {
    const A = Q[a], B = Q[b], L = Math.hypot(A[0] - B[0], A[1] - B[1]), sag = 0.045 * L, p = t => [A[0] + (B[0] - A[0]) * t, H - 4 * sag * t * (1 - t), A[1] + (B[1] - A[1]) * t]; for (let i = 0; i < 14; i++) k.rod(p(i / 14), p((i + 1) / 14), 0.011, 0.011, 3, 0x4a4438, false);
    for (let i = 1; i <= n; i++) { const [c, l] = pick(r, PAPER), at = p(i / (n + 1)); k.at(...at, 0, () => lantern(c, l, 1.15)); }
  }
  const cloth = (w, d, y, c1, c2, z = 0) => { const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) { const c = i % 2 ? c1 : c2, x0 = -w / 2 + w * i / n, x1 = x0 + w / n; k.quad([x0, y, z + d / 2], [x1, y, z + d / 2], [x1, y + 0.45, z - d / 2], [x0, y + 0.45, z - d / 2], c); k.quad([x1, y - 0.02, z + d / 2], [x0, y - 0.02, z + d / 2], [x0, y + 0.43, z - d / 2], [x1, y + 0.43, z - d / 2], rgb(c, 0.7)); k.quad([x0, y - 0.24, z + d / 2 + 0.01], [x1, y - 0.24, z + d / 2 + 0.01], [x1, y, z + d / 2], [x0, y, z + d / 2], rgb(c, 0.94)); } };
  const posts = (w, d, y, back = 0.45) => { for (const x of [-1, 1]) { k.rod([x * w / 2, 0, d / 2], [x * w / 2, y, d / 2], 0.035, 0.035, 5, WOOD); k.rod([x * w / 2, 0, -d / 2], [x * w / 2, y + back, -d / 2], 0.035, 0.035, 5, WOOD); } };
  const crate = (x, z, yaw, c, y = 0) => k.at(x, y, z, yaw, () => { for (let i = 0; i < 3; i++) for (const [a, b, w, d] of [[0, 0.17, 0.5, 0.02], [0, -0.17, 0.5, 0.02], [0.24, 0, 0.02, 0.34], [-0.24, 0, 0.02, 0.34]]) k.box(w, 0.08, d, rgb(c, 0.9 + r() * 0.2), a, 0.06 + i * 0.1, b); k.box(0.48, 0.02, 0.34, rgb(c, 0.8), 0, 0.02, 0); });
  for (const [kind, x, z, f] of M.stalls) k.at(x, 0, z, f, () => {
    if (kind === 'noodles') {                             // a counter with five stools, two pots going, bowls stacked, a short curtain
      k.box(4.7, 0.9, 0.1, 0x7a4b30, 0, 0.45, 0.42); for (let i = 0; i < 12; i++) k.box(0.03, 0.88, 0.02, 0x5f3a25, -2.2 + i * 0.4, 0.45, 0.48); k.box(4.9, 0.06, 0.72, 0xb98652, 0, 0.94, 0.3); k.box(4.7, 0.85, 0.7, 0x5f4a38, 0, 0.42, -0.95); k.box(4.75, 0.04, 0.74, 0x9aa0a4, 0, 0.87, -0.95);
      posts(4.9, 2.6, 2.35); cloth(5.2, 3, 2.38, 0xb03a2c, 0xf0e2c0, 0); for (let i = 0; i < 6; i++) { const X = -1.95 + i * 0.78; k.quad([X - 0.33, 1.93, 1.27], [X + 0.33, 1.93, 1.27], [X + 0.35, 2.33, 1.27], [X - 0.35, 2.33, 1.27], 0x24506b); k.quad([X + 0.33, 1.93, 1.262], [X - 0.33, 1.93, 1.262], [X - 0.35, 2.33, 1.262], [X + 0.35, 2.33, 1.262], 0x1c3f55); for (let q = 0; q < 3; q++) k.box(0.34 - q * 0.05, 0.022, 0.01, 0xf0e2c0, X + (q % 2 ? 0.03 : -0.02), 2.2 - q * 0.075, 1.28); }
      for (const X of [-0.9, 0.35]) { shine(k, () => k.at(X, 0.88, -0.95, 0, () => k.lathe([[0, 0.24], [0.03, 0.24]], 10, 0xff8a3c)), { w: 1.2, reach: 1.4, power: 0.5, on: 0.9 }); k.at(X, 0.92, -0.95, 0, () => { k.lathe([[0, 0], [0, 0.27], [0.36, 0.28], [0.36, 0.25], [0.3, 0.25], [0.3, 0]], 12, [IRON, 0xb4b9bd, 0xcfd3d6, 0x8a8f94, 0xc98a3c]); }); }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) k.at(1.25 + i * 0.26, 0.9 + j * 0.05, -1.05, 0, () => k.lathe([[0, 0.05], [0.07, 0.11]], 8, j % 2 ? 0xb03a2c : 0xefe6d2)); for (let i = 0; i < 6; i++) k.at(-2.1 + i * 0.2, 0.9, -1.12, 0, () => k.lathe([[0, 0.04], [0.16, 0.045], [0.2, 0.02]], 6, pick(r, [0x7a3a22, 0x3f6b4f, 0xc9a24a])));
      for (const X of M.stools) { k.at(X, 0, 1.95, 0, () => { k.lathe([[0, 0.17], [0.03, 0.17], [0.05, 0.04], [M.stool.y - 0.09, 0.035], [M.stool.y - 0.08, 0.17], [M.stool.y, 0.18], [M.stool.y, 0]], 9, [IRON, IRON, IRON, IRON, IRON, 0xa23b2c, 0xb5483a].slice(0, 6)); }); if (X < 0) k.at(X + 0.05, 0.97, 0.38, 0, () => { k.lathe([[0, 0.05], [0.07, 0.115]], 9, 0xefe6d2); k.lathe([[0.055, 0.1], [0.055, 0]], 9, 0xc98a3c); }); }
      for (const X of [-1.7, 0, 1.7]) k.at(X, 2.55, 1.35, 0, () => lantern(0xd9583a, [1, 0.26, 0.08], 1.25, 0, 9)); k.box(1.9, 0.42, 0.05, 0x7a2a20, 0, 2.7, 1.53); shine(k, () => k.words('NOODLES', 0.26, 0xf6e2b0, 0, 2.7, 1.575), { w: 0.8, reach: 1.6, power: 0.4, color: GOLD });
    } else if (kind === 'parts') {                        // a trestle with a cloth on it, wheels hung on the frame behind, boxes under
      const c = pick(r, [0x3f6b4f, 0x6a4a7a, 0xb0733a]); k.box(2.9, 0.05, 1.05, 0x8f6b45, 0, 0.76, 0); k.quad([-1.45, 0.79, 0.53], [1.45, 0.79, 0.53], [1.45, 0.79, -0.53], [-1.45, 0.79, -0.53], c); k.quad([-1.45, 0.3, 0.55], [1.45, 0.3, 0.55], [1.45, 0.79, 0.53], [-1.45, 0.79, 0.53], rgb(c, 0.85)); for (const X of [-1.2, 1.2]) for (const Z of [-0.4, 0.4]) k.bar([X, 0, Z * 1.15], [X, 0.76, Z * 0.6], 0.05, WOOD);
      posts(3.1, 1.7, 2.25); cloth(3.3, 1.95, 2.28, rgb(c, 0.9), 0xe6dcc0, 0);
      for (const [X, R] of [[-0.95, 0.32], [0, 0.34], [0.95, 0.3]]) k.at(X, 1.62, -0.86, 0, () => { k.ring(R, 0.045, 16, 0x2b2a28, 0.045); k.ring(R - 0.035, 0.022, 16, 0xb4b9bd, 0.028); k.rod([0, 0, -0.04], [0, 0, 0.04], 0.025, 0.025, 6, 0xc9cccc); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; k.rod([0, 0, 0], [Math.cos(t) * (R - 0.04), Math.sin(t) * (R - 0.04), 0], 0.004, 0.004, 3, 0xc9cccc, false); } }); k.rod([-1.5, 2.0, -0.86], [1.5, 2.0, -0.86], 0.018, 0.018, 5, WOOD);
      for (const [X, Z] of [[-1.05, 0.12], [0.25, 0.24]]) k.at(X, 0.8, Z, r() * 3, () => { k.at(0, 0.02, 0, 0, () => k.ring(0.1, 0.018, 14, 0xc9cccc, 0.014), -Math.PI / 2); k.bar([0, 0.03, 0], [0.17, 0.03, 0.02], 0.022, 0xaeb3b6, true); });         // cranks
      k.at(-0.42, 0.8, -0.08, 0.4, () => { k.blob(0, 0.05, 0, 0.12, 0.045, 0x6b3f26, 0.05, 7); k.blob(0, 0.05, 0.14, 0.05, 0.035, 0x6b3f26, 0.05, 6); }); k.at(0.75, 0.82, -0.1, 0.2, () => { k.rod([-0.3, 0, 0], [0.3, 0, 0], 0.012, 0.012, 6, 0xb4b9bd); for (const e of [-1, 1]) k.rod([e * 0.3, 0, 0], [e * 0.36, 0, 0.12], 0.016, 0.016, 6, 0x5b3322); }); for (let i = 0; i < 7; i++) k.at(-0.2 + (i % 4) * 0.13, 0.8, -0.34 + (i >> 2) * 0.12, r() * 3, () => k.box(0.08, 0.04, 0.05, pick(r, [0x2b2a28, 0xb4b9bd, 0xc9a24a, 0x3a6fb0]), 0, 0.02, 0));
      crate(-0.8, -0.05, 0.1, 0xa98552); crate(0.7, 0.05, -0.2, 0x8f7048); k.at(1.2, 1.95, 0.75, 0, () => lantern(0xf0dfba, GOLD, 1.05, 0, 9)); k.at(-1.2, 1.95, 0.75, 0, () => lantern(0xe8a744, AMBER, 0.95, 0, 9));
    } else {                                              // the lantern maker: a low table, paper and hoops, a few made up and lit
      k.box(2.3, 0.05, 0.95, 0xa07a4c, 0, 0.62, 0); for (const X of [-1, 1]) for (const Z of [-0.35, 0.35]) k.box(0.06, 0.6, 0.06, WOOD, X, 0.3, Z); posts(2.7, 1.6, 2.2); cloth(2.9, 1.85, 2.22, 0x2f7f86, 0xf0e2c0, 0);
      for (let i = 0; i < 4; i++) { const [c, l] = PAPER[i]; shine(k, () => k.at(-0.8 + i * 0.46, 0.66, -0.16, r() * 2, () => k.lathe([[0, 0.09], [0.12, 0.135], [0.3, 0.12], [0.36, 0.05], [0.37, 0]], 8, c)), { w: 0.8, reach: 1.7, power: 0.4, color: l }); } for (let i = 0; i < 5; i++) k.box(0.34, 0.012, 0.26, pick(r, [0xf0dfba, 0xd9583a, 0xe8a744]), 0.55 + r() * 0.2, 0.65 + i * 0.012, 0.22, 'd'); k.at(-0.5, 0.67, 0.25, 0, () => k.ring(0.12, 0.012, 10, 0xb08a5c)); crate(-0.7, -0.1, 0.2, 0x8f7048);
      for (const X of [-1.2, 1.2]) k.at(X, 1.92, 0.7, 0, () => lantern(...PAPER[X > 0 ? 1 : 5], 1.1, 0, 9));
    }
  });
  // Upturned crates to sit on, a box of parts nobody has priced, a bike or two's worth of clutter.
  crate(-3.6, 5.4, 0.5, 0xa98552); crate(-2.5, 6.3, 1.9, 0x8f7048); crate(3.7, 5.9, 2.2, 0xa98552); crate(3.75, 5.9, 2.4, 0x8f7048, 0.31); crate(-6.2, -7.4, 0.2, 0x8f7048);
  const g = done(k), U = g.userData, glow = halos(air), spill = pools([...pool, { x: 0, z: -3.6, r: 4.4, color: [0.13, 0.062, 0.02] }, ...M.stalls.slice(1).map(([, x, z, f]) => ({ x: x + Math.sin(f) * 1.1, z: z + Math.cos(f) * 1.1, r: 3, color: [0.1, 0.055, 0.02] }))], () => 0.0); g.add(glow, spill);
  let was = -1; g.look = n => { n = Math.round(clamp(n) * 20) / 20; if (n === was) return; was = n; const on = 0.35 + 0.65 * clamp((n - 0.1) / 0.35); for (const l of U.lamps) if (l.color !== undefined && !(l.weigh[0] === 1.2)) l.force = on; U.apply(); glow.userData.light(air.map(() => on)); spill.userData.light(Array(spill_n).fill(on * clamp(n * 1.6))); };
  const spill_n = pool.length + 1 + M.stalls.length - 1; return g;
}
// Paper lanterns let go: they rise, drift with the wind, get small. One draw call.
export function skyLanterns(n = 18) {
  const geo = new THREE.LatheGeometry([[0.11, 0], [0.19, 0.16], [0.2, 0.34], [0.13, 0.5], [0, 0.54]].map(p => new THREE.Vector2(...p)), 9), P = geo.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = 1.15 - 1.3 * P.getY(i); c.set([1.15 * k + 0.12, 0.56 * k + 0.05, 0.2 * k + 0.02], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }), n), list = [], M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = V(1, 1, 1); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.noMirror = true;
  return { mesh: m, count: () => list.length, add(x, y, z) { if (list.length >= n) list.shift(); list.push({ x, y, z, t: 0, s: Math.random() * 9 }); },
    step(dt, wx, wz) { for (let i = list.length - 1; i >= 0; i--) { const q = list[i]; q.t += dt; const up = Math.min(1, q.t / 5), w = Math.min(1, q.t / 9); q.y += (0.25 + 1.15 * up) * dt; q.x += (wx * 0.55 * w + 0.12 * Math.sin(q.t * 0.5 + q.s)) * dt; q.z += (wz * 0.55 * w + 0.12 * Math.cos(q.t * 0.4 + q.s)) * dt; if (q.t > 150) list.splice(i, 1); }
      m.count = list.length; m.visible = !!list.length; list.forEach((q, i) => { const s = Math.min(1, (150 - q.t) / 12); M.compose(new THREE.Vector3(q.x, q.y, q.z), Q.setFromEuler(E.set(0.07 * Math.sin(q.t * 0.8 + q.s), q.s, 0.07 * Math.cos(q.t * 0.7 + q.s))), S.setScalar(s * 1.15)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; } };
}

// ---- The rain bar: a stair down that is not dug, and the room ----
// The pit is drawn below the ground, which would hide it: so each bit of it says it is as near as the hole you see it through, a hair nearer the closer it really is.
function sunk(top, w, d) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = function (s, r) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, r); s.uniforms.lid = { value: V(w / 2, top, d / 2) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow;\nvarying vec3 vGlow, vPit, vEye;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow; vPit = position; vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 lid;\nuniform mat4 projectionMatrix;\nvarying vec3 vGlow, vPit, vEye;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * 1.6;')
      .replace('void main() {', `void main() {
        vec3 dir = vPit - vEye; float far = length(dir), t = (lid.y - vEye.y) / dir.y; if (vEye.y < lid.y || t < 0.0 || t > 1.0) discard;
        vec3 hole = vEye + dir * t; if (abs(hole.x) > lid.x || abs(hole.z) > lid.z) discard;
        float z = -(vViewPosition.z) * (t + 0.004 * (1.0 - t)); vec4 q = projectionMatrix * vec4(0.0, 0.0, z, 1.0); gl_FragDepth = q.z / q.w * 0.5 + 0.5;`);
  };
  m.customProgramCacheKey = () => 'cozy-pit'; return m;
}
export function barMesh() {
  const P = BAR.pit, W = P.w, D = P.d, k = new Yard(91), n = 13, run = 3.1 / n, X = W / 2, z0 = -D / 2, z1 = D / 2, low = -P.deep;
  // Down from the front (+z, where the road is) to the door at the back.
  const face = (a, b, c, d, col) => k.quad(a, b, c, d, col), stair = i => [z1 - i * run, -(i + 1) * P.deep / n];
  for (let i = 0; i < n; i++) { const [z, y] = stair(i), c = rgb(0x8d877b, 0.9 + k.r() * 0.16); face([-X, y, z], [X, y, z], [X, y, z - run], [-X, y, z - run], c); face([-X, y, z - run], [X, y, z - run], [X, y - P.deep / n, z - run], [-X, y - P.deep / n, z - run].map(v => v), rgb(c, 0.6)); face([-X, y + P.deep / n, z], [-X, y, z], [X, y, z], [X, y + P.deep / n, z], rgb(c, 0.7)); face([-X, y + 0.002, z - run + 0.05], [X, y + 0.002, z - run + 0.05], [X, y + 0.002, z - run], [-X, y + 0.002, z - run], rgb(c, 1.18)); }
  const zf = z1 - n * run; face([-X, low, zf], [X, low, zf], [X, low, z0], [-X, low, z0], 0x6d675d);
  for (let j = 0; j < 12; j++) for (let i = 0; i < 14; i++) { const y = low + (j + 0.5) * P.deep / 12, y2 = y + P.deep / 24, y1 = y - P.deep / 24, a = z0 + i * D / 14 + 0.005, b = a + D / 14 - 0.01, c = () => rgb(pick(k.r, [0x7d4a38, 0x8a5542, 0x6f4234]), 0.85 + k.r() * 0.25); face([-X, y1, b], [-X, y1, a], [-X, y2, a], [-X, y2, b], c()); face([X, y1, a], [X, y1, b], [X, y2, b], [X, y2, a], c()); }
  for (let j = 0; j < 12; j++) { const y1 = low + j * P.deep / 12, y2 = y1 + P.deep / 12; if (y1 > low + 2.02) face([-X, y1, z0], [X, y1, z0], [X, y2, z0], [-X, y2, z0], rgb(0x7d4a38, 0.9 + k.r() * 0.2)); else for (const e of [-1, 1]) face([e < 0 ? -X : 0.46, y1, z0], [e < 0 ? -0.46 : X, y1, z0], [e < 0 ? -0.46 : X, y2, z0], [e < 0 ? -X : 0.46, y2, z0], rgb(0x7d4a38, 0.9 + k.r() * 0.2)); }
  k.box(0.92, 2.05, 0.04, 0x24483f, 0, low + 1.02, z0 + 0.02); k.box(0.03, 0.16, 0.05, 0xd0a550, 0.34, low + 1.02, z0 + 0.06); const pane = shine(k, () => { for (const x of [-0.17, 0.17]) for (const y of [1.25, 1.62]) k.box(0.28, 0.3, 0.02, 0xf0c070, x, low + y, z0 + 0.045); }, { w: 1.1, reach: 3.6, power: 1.2, on: 0 }), lamp = shine(k, () => k.at(-0.56, low + 2.15, z0 + 0.16, 0, () => k.lathe([[0, 0.05], [0.12, 0.08]], 7, 0xf2d79a)), { w: 1.3, reach: 3.4, power: 1.1, color: GOLD, on: 0 });
  const pit = done(k, { cast: false }); pit.userData.mesh.material = sunk(0.045, W, D); pit.userData.mesh.receiveShadow = false; pit.userData.mesh.renderOrder = 1;
  // Over the ground: a kerb, rails on three sides, and the sign on its post, an umbrella with nobody under it.
  const q = new Yard(92), rail = 0x24483f; for (const e of [-1, 1]) q.box(0.16, 0.14, D + 0.32, 0x9a958a, e * (X + 0.08), 0.03, 0); q.box(W + 0.32, 0.14, 0.16, 0x9a958a, 0, 0.03, z0 - 0.08);
  const rods = [[-X - 0.08, z1], [-X - 0.08, 0], [-X - 0.08, z0 - 0.08], [0, z0 - 0.08], [X + 0.08, z0 - 0.08], [X + 0.08, 0], [X + 0.08, z1]]; rods.forEach(([x, z], i) => { q.rod([x, 0, z], [x, 0.98, z], 0.024, 0.022, 6, rail); q.blob(x, 1.02, z, 0.045, 0.045, 0xd0a550, 0, 6); if (i) { const p = rods[i - 1], L = Math.hypot(x - p[0], z - p[1]), m = Math.round(L / 0.16); q.rod([p[0], 0.94, p[1]], [x, 0.94, z], 0.018, 0.018, 5, rail); q.rod([p[0], 0.16, p[1]], [x, 0.16, z], 0.014, 0.014, 5, rail); for (let j = 1; j < m; j++) q.rod([p[0] + (x - p[0]) * j / m, 0.16, p[1] + (z - p[1]) * j / m], [p[0] + (x - p[0]) * j / m, 0.94, p[1] + (z - p[1]) * j / m], 0.007, 0.007, 4, rail, false); } });
  const sx = -X - 0.34, sz = z1 + 0.05; q.rod([sx, 0, sz], [sx, 2.75, sz], 0.035, 0.028, 7, rail); q.rod([sx, 2.6, sz], [sx, 2.6, sz + 0.8], 0.018, 0.018, 5, rail); const sign = shine(q, () => q.at(sx, 2.2, sz + 0.46, 0, () => { const n = 8, R = 0.3; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, c = i % 2 ? 0xf0c070 : 0xe8a744, p = (t, e) => [e, 0.06 + Math.sin(t) * R * 0.82, Math.cos(t) * R]; for (const e of [1, -1]) e > 0 ? q.tri([0.03, 0.06, 0], p(b, 0.03), p(a, 0.03), rgb(c)) : q.tri([-0.03, 0.06, 0], p(a, -0.03), p(b, -0.03), rgb(c)); q.quad(p(a, 0.03), p(b, 0.03), p(b, -0.03), p(a, -0.03), rgb(c, 0.8)); } q.rod([0, -0.24, 0], [0, 0.34, 0], 0.012, 0.012, 5, 0xf0c070); q.rod([0, -0.24, 0], [0, -0.27, 0.07], 0.012, 0.012, 5, 0xf0c070); q.rod([0, -0.27, 0.07], [0, -0.2, 0.11], 0.012, 0.012, 5, 0xf0c070); }), { w: 1.25, reach: 3.2, power: 0.8, color: GOLD, on: 0 }); for (const e of [0.25, 0.67]) q.rod([sx, 2.6, sz + e], [sx, 2.42, sz + e], 0.006, 0.006, 3, IRON, false);
  q.at(X + 0.45, 0, z1 - 0.3, 0.35, () => { for (const e of [-1, 1]) q.at(0, 0, e * 0.02, 0, () => { q.box(0.52, 0.82, 0.03, 0x6b4a30, 0, 0.42, 0); q.box(0.44, 0.7, 0.01, 0x2b302e, 0, 0.44, e * 0.018); }, e * 0.16); q.words('OPEN WHEN', 0.055, 0xeae6d8, 0, 0.6, 0.09); q.words('IT RAINS', 0.075, 0xeae6d8, 0, 0.46, 0.11); });
  const over = done(q), glow = halos([{ x: sx, y: 2.28, z: sz + 0.46, r: 0.9, color: GOLD }]), pool = pools([{ x: sx + 0.2, z: sz + 0.6, r: 2.1, color: [0.12, 0.05, 0.018] }], () => -0.02), g = new THREE.Group(); g.add(pit, over, glow, pool); let was = -1;
  g.look = on => { on = Math.round(on * 10) / 10; if (on === was) return; was = on; pane.force = lamp.force = sign.force = on; pit.userData.apply(); over.userData.apply(); glow.userData.light([on]); pool.userData.light([on]); }; g.snow = over.userData.snow; return g;
}
// The room: its own origin on the floor in the middle, the counter along the back (-z), the door and the pavement window in front (+z), the piano left.
export const ROOM = { x: 4.1, z: 3, h: 2.65, stool: [1.05, 0.7, -0.95], cat: [-3.3, 1.262, 0.45], deck: [2.9, 0.96, -2.45], keeper: [0.1, -2.35], player: [-2.55, 0.55], reader: [2.95, 1.6] };
export function roomMesh() {
  const k = new Yard(95), { x: X, z: Z, h: H } = ROOM, r = k.r, wall = 0x3d5a55, wood = 0x6b4429; k.lamps = [];
  for (let i = 0; i < 26; i++) k.box(X * 2 / 26 - 0.008, 0.04, Z * 2, rgb(0x7a5232, 0.8 + r() * 0.35), -X + (i + 0.5) * X * 2 / 26, -0.02, 0, 'd'); k.quad([-X, H, -Z], [X, H, -Z], [X, H, Z], [-X, H, Z], 0x4a3a30);
  // Walls cut small, so that lamps show on them.
  const side = (a, b, skip = () => false) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.42), p = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], ys = [0, 0.5, 0.98, 1.4, 1.8, 2.2, H]; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { if (skip((i + 0.5) / n * L, (ys[j] + ys[j + 1]) / 2)) continue; k.quad(p(i / n, ys[j]), p((i + 1) / n, ys[j]), p((i + 1) / n, ys[j + 1]), p(i / n, ys[j + 1]), rgb(j < 2 ? wood : wall, (j < 2 && i % 2 ? 0.9 : 1) * (0.98 + r() * 0.04))); } };
  side([-X, -Z], [X, -Z]); side([X, -Z], [X, Z]); side([-X, Z], [-X, -Z]); side([X, Z], [-X, Z], (u, y) => y > 2.2 && u > 1.6 && u < 5.8);
  for (const [w, x, z, yaw] of [[X * 2, 0, -Z + 0.02, 0], [X * 2, 0, Z - 0.02, 0], [Z * 2, X - 0.02, 0, 1.571], [Z * 2, -X + 0.02, 0, 1.571]]) k.at(x, 1.0, z, yaw, () => k.box(w, 0.05, 0.06, 0x8a5c38, 0, 0, 0));
  // The counter, its brass rail and stools; bottles on lit shelves behind.
  k.box(5.6, 1.0, 0.5, 0x5a3520, 0.9, 0.5, -1.75); for (let i = 0; i < 12; i++) k.box(0.4, 0.74, 0.03, rgb(0x6f4429, 0.9 + r() * 0.2), -1.63 + i * 0.46, 0.5, -1.49); for (let i = 0; i < 14; i++) k.box(0.42, 0.06, 0.72, rgb(0x9a6338, 0.94 + r() * 0.12), -1.98 + i * 0.42 + 0.15, 1.05, -1.7); k.rod([-1.8, 0.2, -1.35], [3.6, 0.2, -1.35], 0.022, 0.022, 7, 0xd0a550);
  for (let i = 0; i < 6; i++) k.at(-1.35 + i * 0.8, 0, -0.95, 0, () => { k.lathe([[0, 0.2], [0.03, 0.2], [0.05, 0.035], [0.6, 0.03], [0.61, 0.17], [0.7, 0.18], [0.7, 0]], 10, [0xd0a550, 0xd0a550, 0xb8bcbf, 0xb8bcbf, 0x7a2f28, 0x8f3a30]); });
  for (const y of [1.25, 1.72, 2.15]) { k.box(4.4, 0.035, 0.26, 0x7a4c2c, 0.2, y, -Z + 0.15); for (let i = 0; i < 24; i++) { if (r() < 0.12) continue; const h = 0.2 + r() * 0.12, c = pick(r, [0x7a4a1a, 0x3f6b3a, 0xc9a24a, 0x9fb8b0, 0x8f3a22, 0x4a2a1a, 0xd8d2b8, 0x2f5f6a]); k.at(-1.85 + i * 0.178, y + 0.02, -Z + 0.14, 0, () => { k.lathe([[0, 0.034], [h * 0.62, 0.036], [h * 0.78, 0.014], [h, 0.013]], 6, c); }); } }
  shine(k, () => { for (const y of [1.68, 2.11]) k.box(4.3, 0.012, 0.03, 0xffd9a0, 0.2, y, -Z + 0.05); }, { w: 1.2, reach: 0.1, power: 0.1, color: GOLD, on: 1 }); for (let i = 0; i < 5; i++) for (const y of [1.55, 2.0]) k.lamps.push({ from: 0, to: 0, weigh: [], at: V(-1.6 + i * 0.95, y, -Z + 0.24), dir: null, reach: 1.1, power: 0.22, color: GOLD, id: 0, force: 1 });
  // Glasses on the counter, a cloth, a bowl of nuts.
  for (const [x, z] of [[-0.9, -1.62], [-0.72, -1.68], [2.5, -1.6]]) k.at(x, 1.08, z, 0, () => k.lathe([[0, 0], [0, 0.034], [0.09, 0.04]], 8, 0xb9cfca)); k.at(0.55, 1.08, -1.55, 0, () => { k.lathe([[0, 0.04], [0.05, 0.08]], 9, 0x8f3a30); k.lathe([[0.04, 0.07], [0.055, 0]], 9, 0xb98a4a); });
  // The turntable and the records: two shelves of spines, a crate of them on the counter's end.
  k.box(0.62, 0.12, 0.46, 0x4a3020, ROOM.deck[0], 1.13, -1.66); k.at(ROOM.deck[0] - 0.08, 1.2, -1.66, 0, () => k.lathe([[0, 0.17], [0.015, 0.17], [0.015, 0]], 16, 0x8a8f94)); k.bar([ROOM.deck[0] + 0.22, 1.25, -1.8], [ROOM.deck[0] + 0.06, 1.24, -1.58], 0.014, 0xc9cccc, true);
  for (const y of [0.35, 0.8, 1.25, 1.7]) { k.box(0.36, 0.03, 2.5, 0x7a4c2c, X - 0.2, y, 0.1); for (let i = 0; i < 92; i++) { if (i % 23 === 22) continue; k.box(0.3, 0.31, 0.02, pick(r, [0xb5483a, 0x2f5f6a, 0xe6dcc0, 0x3a3530, 0xd9a24a, 0x6b7f4a, 0x8a5a7a, 0x4a6a9a]), X - 0.2, y + 0.17, -1.1 + i * 0.0262, 'dkr'); } } for (const z of [-1.18, 1.36]) k.box(0.38, 1.75, 0.04, 0x7a4c2c, X - 0.2, 0.88, z); for (const y of [0.55, 1.35]) k.at(X - 0.24, y, 2.15, 0, () => { k.box(0.36, 0.6, 0.4, 0x3a2a20, 0, 0, 0); k.at(-0.185, 0.06, 0, -Math.PI / 2, () => k.lathe([[0, 0]], 3, IRON)); });
  // The upright piano against the left wall, its lid down for the cat, a lamp on it, the stool.
  k.box(0.62, 0.8, 1.5, 0x2c1b14, -X + 0.33, 0.4, 0.55); k.box(0.36, 1.25, 1.5, 0x33201a, -X + 0.2, 0.625, 0.55); k.box(0.42, 0.04, 1.56, 0x3d2720, -X + 0.21, 1.25, 0.55); k.box(0.24, 0.03, 1.36, 0xeae6d8, -X + 0.57, 0.79, 0.55); for (let i = 0; i < 36; i++) if (![2, 6].includes(i % 7)) k.box(0.13, 0.03, 0.02, 0x1a1614, -X + 0.51, 0.81, -0.1 + i * 0.0365); k.box(0.02, 0.3, 0.7, 0x4a3020, -X + 0.42, 1.02, 0.55); k.box(0.012, 0.24, 0.34, 0xeae6d8, -X + 0.437, 1.03, 0.55); k.at(-X + 1.35, 0, 0.55, 0, () => { k.lathe([[0, 0.2], [0.03, 0.2], [0.05, 0.03], [0.44, 0.03], [0.45, 0.19], [0.5, 0.19], [0.5, 0]], 10, [IRON, IRON, IRON, IRON, 0x2c1b14, 0x3a4a44]); });
  shine(k, () => k.at(-X + 0.25, 1.42, 1.12, 0, () => k.lathe([[0, 0.12], [0.13, 0.07]], 9, 0x3f8f6a)), { w: 0.9, reach: 2.6, power: 1.1, color: GOLD, on: 1, y: 1.4 }); k.rod([-X + 0.25, 1.27, 1.12], [-X + 0.25, 1.45, 1.12], 0.012, 0.012, 5, 0xd0a550); k.at(-X + 0.25, 1.27, 1.12, 0, () => k.lathe([[0, 0.06], [0.02, 0.05]], 8, 0xd0a550));
  // Two small tables, a candle in a glass on each; shaded lamps over the counter.
  for (const [x, z] of [[2.4, 1.35], [-0.5, 1.5]]) { k.at(x, 0, z, 0, () => { k.lathe([[0, 0.22], [0.03, 0.22], [0.05, 0.035], [0.7, 0.03], [0.71, 0.36], [0.74, 0.36], [0.74, 0]], 12, [IRON, IRON, IRON, IRON, 0x7a4c2c, 0x8f5a34]); }); shine(k, () => k.at(x - 0.08, 0.745, z + 0.05, 0, () => k.lathe([[0, 0.03], [0.08, 0.036]], 7, 0xe08a4a)), { w: 1.1, reach: 1.9, power: 0.7, color: AMBER, on: 1 }); for (const a of [0.5, 3.4]) k.at(x + Math.sin(a) * 0.62, 0, z + Math.cos(a) * 0.62, a + Math.PI, () => { k.box(0.38, 0.04, 0.38, 0x7a4c2c, 0, 0.45, 0); for (const u of [-0.16, 0.16]) { k.box(0.035, 0.44, 0.035, 0x5a3520, u, 0.22, 0.16); k.box(0.035, 0.9, 0.035, 0x5a3520, u, 0.45, -0.17); } for (const y of [0.62, 0.82]) k.box(0.34, 0.07, 0.025, 0x7a4c2c, 0, y, -0.17); }); }
  for (const x of [-0.95, 0.9, 2.7]) { k.rod([x, H, -1.6], [x, 2.02, -1.6], 0.008, 0.008, 4, IRON, false); k.at(x, 1.86, -1.6, 0, () => k.lathe([[0, 0.17], [0.13, 0.06], [0.17, 0.03]], 10, 0x8f3a30)); shine(k, () => k.at(x, 1.85, -1.6, 0, () => k.lathe([[0.02, 0.15], [0, 0]], 10, 0xffe0a8)), { w: 1.4, reach: 2.6, power: 1.15, color: GOLD, on: 1, y: 1.8 }); }
  for (const [x, z, y, w, h, c, yaw] of [[-X + 0.03, -1.4, 1.65, 0.62, 0.5, 0xc98a5a, 1.571], [-X + 0.03, 2.1, 1.7, 0.5, 0.66, 0x6f8f9a, 1.571], [-3.2, -Z + 0.03, 1.7, 0.7, 0.5, 0xd9c08a, 0]]) k.at(x, y, z, yaw, () => { k.box(w, h, 0.03, 0x2c1b14, 0, 0, 0); k.box(w - 0.08, h - 0.08, 0.034, c, 0, 0, 0.002); k.box(w - 0.08, (h - 0.08) * 0.4, 0.038, rgb(c, 0.6), 0, -h * 0.17, 0.003); });
  k.box(0.94, 2.05, 0.05, 0x24483f, -2.9, 1.02, Z - 0.03); k.box(1.1, 2.14, 0.03, 0x5a3520, -2.9, 1.07, Z - 0.012); for (let i = 0; i < 3; i++) k.rod([-1.95 + i * 0.12, 0, Z - 0.16], [-1.97 + i * 0.1, 0.86, Z - 0.1], 0.03, 0.012, 6, [0x2a2a30, 0x8f3a30, 0x3a5a7a][i]);       // umbrellas, dripping by the door
  const g = done(k, { cast: false }); g.userData.apply();
  // The window at the top of the front wall is at the pavement: wet stone, rain, and now and then somebody's boots.
  const rainy = { at: CLOCK, wet: { value: 1 } }, win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.45), new THREE.ShaderMaterial({ uniforms: rainy, vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float at, wet; varying vec2 q; float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
      void main() { vec2 p = q * vec2(4.2, 0.45); vec3 c = mix(vec3(0.05, 0.07, 0.10), vec3(0.16, 0.2, 0.26), q.y); c += vec3(0.55, 0.34, 0.12) * exp(-pow((p.x - 3.1) * 2.2, 2.0)) * (0.25 + 0.5 * exp(-q.y * 4.0));
        if (q.y < 0.24) c = mix(c, vec3(0.10, 0.11, 0.13) + 0.5 * vec3(0.4, 0.25, 0.1) * exp(-pow((p.x - 3.1) * 1.6, 2.0)), 0.8);
        for (int i = 0; i < 3; i++) { float f = 26.0 + float(i) * 17.0; vec2 g = vec2(floor(p.x * f), 0.0); float s = h(g + float(i)), y = fract(q.y * 0.6 + at * (1.5 + s) + s * 7.0); c += wet * vec3(0.35, 0.4, 0.46) * step(0.72, s) * smoothstep(0.86, 1.0, y) * 0.6; }
        float w = mod(at, 47.0), x = w < 6.0 ? w * 0.9 - 0.6 : 99.0; for (int i = 0; i < 2; i++) { float s = float(i), a = sin(at * 5.2 + s * 3.14159), bx = x + 0.2 * a; float lift = 0.05 * max(0.0, cos(at * 5.2 + s * 3.14159)); if (abs(p.x - bx) < 0.055 && p.y > 0.09 + lift) c = vec3(0.03, 0.03, 0.045); if (p.x > bx - 0.06 && p.x < bx + 0.15 && p.y > 0.09 + lift && p.y < 0.155 + lift) c = vec3(0.1, 0.06, 0.03); }
        if (abs(fract(q.x * 3.0) - 0.5) > 0.485 || q.y < 0.05 || q.y > 0.95) c = vec3(0.12, 0.08, 0.05); gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment>
      }` })); win.material.fragmentShader = win.material.fragmentShader.replace(' #include <colorspace_fragment>', '\n#include <colorspace_fragment>'); win.position.set(0.4, 2.425, Z - 0.005); win.rotation.y = Math.PI; g.add(win);
  // What is playing goes round.
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.008, 24), new THREE.MeshLambertMaterial({ color: 0x1b1a1c })), tag = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 12), new THREE.MeshLambertMaterial({ color: 0xc9583a })), dot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.012).translate(0.03, 0.002, 0), new THREE.MeshLambertMaterial({ color: 0xf0e2c0 })); disc.add(tag, dot); disc.position.set(ROOM.deck[0] - 0.08, 1.224, -1.66); g.add(disc);
  Object.assign(g, { disc, tag, rainy }); return g;
}

// ---- The phone box: old, red gone soft in the sun, one pane mended with a bit of card ----
export function phoneMesh(ground) {
  const k = new Yard(101), red = 0xb0402f, W = 0.46, H = 2.2, dark = 0x7f2d22; k.lamps = [];
  k.box(1.12, 0.5, 1.12, 0xa09a8c, 0, -0.27, 0); k.box(1.0, 0.1, 1.0, dark, 0, 0.03, 0); k.box(0.82, 0.02, 0.82, 0x8d877b, 0, 0.085, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.1, H, 0.1, red, x * W, H / 2 + 0.05, z * W);
  const wall = (yaw, open) => k.at(0, 0, 0, yaw, () => { if (open) return; k.box(0.84, 0.5, 0.05, red, 0, 0.33, W); k.box(0.84, 0.1, 0.06, red, 0, 1.98, W); for (let i = 0; i <= 6; i++) k.box(0.84, 0.026, 0.04, red, 0, 0.6 + i * 0.222, W); for (const x of [-0.24, 0.24]) k.box(0.026, 1.35, 0.04, red, x, 1.26, W); });
  wall(Math.PI / 2); wall(-Math.PI / 2); wall(Math.PI); wall(0, true); k.at(-W, 0, W, -1.9, () => { k.box(0.84, 0.5, 0.045, red, 0.44, 0.33, 0); for (let i = 0; i <= 6; i++) k.box(0.84, 0.026, 0.04, red, 0.44, 0.6 + i * 0.222, 0); for (const x of [0.04, 0.2, 0.68, 0.84]) k.box(0.03 + (x < 0.1 || x > 0.8 ? 0.04 : 0), 1.5, 0.045, red, x, 1.3, 0); k.box(0.84, 0.1, 0.05, red, 0.44, 1.98, 0); k.box(0.03, 0.16, 0.06, 0xb9a46a, 0.78, 1.15, 0.03); });          // the door stands open
  k.box(1.04, 0.26, 1.04, red, 0, H + 0.13, 0); shine(k, () => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => k.box(0.76, 0.14, 0.02, 0xf0ead6, 0, H + 0.14, 0.525)); }, { w: 0.85, reach: 0.4, power: 0.2, color: GOLD }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => k.words('TELEPHONE', 0.085, 0x2b2320, 0, H + 0.14, 0.54));
  k.at(0, H + 0.26, 0, Math.PI / 4, () => k.lathe([[0, 0.76], [0.07, 0.73], [0.14, 0.56], [0.19, 0.3], [0.21, 0]], 4, red)); k.drift(0.8, 0.8, 0, H + 0.45, 0, 0.12);
  k.box(0.28, 0.44, 0.02, 0xcfc09a, 0.24, 1.48, -W + 0.035);
  k.box(0.34, 0.52, 0.16, 0x26282b, 0, 1.36, -W + 0.12); k.at(0.03, 1.4, -W + 0.205, 0, () => { k.ring(0.075, 0.03, 12, 0xc9cccc, 0.014); for (let i = 0; i < 10; i++) { const t = i / 12 * TAU; k.box(0.018, 0.018, 0.02, 0x1a1a1a, Math.cos(t) * 0.075, Math.sin(t) * 0.075, 0.004); } }); k.box(0.62, 0.035, 0.24, 0x5b4632, 0, 0.98, -W + 0.15); k.box(0.2, 0.03, 0.16, 0xe6dcc0, 0.14, 1.012, -W + 0.15); k.box(0.02, 0.1, 0.1, 0xc9cccc, -0.2, 1.5, -W + 0.16);
  shine(k, () => k.box(0.4, 0.04, 0.4, 0xf6e6b8, 0, H - 0.02, 0), { w: 1.3, reach: 2.7, power: 1.25, color: GOLD });
  for (let i = 0; i < 20; i++) { const a = k.r() * TAU, x = Math.cos(a) * (0.62 + k.r() * 0.3), z = Math.sin(a) * (0.62 + k.r() * 0.3); if (z > 0.35 && Math.abs(x) < 0.5) continue; k.tuft(x, ground(x, z) - 0.02, z, 0.2 + k.r() * 0.26, pick(k.r, [0x8a9a50, 0xa8a45c, 0x6f8a45]), 5); if (i % 4 === 0) k.blob(x, ground(x, z) + 0.26, z, 0.03, 0.03, pick(k.r, [0xf4f0e2, 0xe6c84a, 0xb07ac0]), 0.2, 5); }
  const g = done(k), glow = halos([{ x: 0, y: H - 0.1, z: 0, r: 1.5, color: GOLD.map(v => v * 0.7) }]), pool = pools([{ x: 0, z: 0.7, r: 2.3, color: [0.13, 0.08, 0.034] }], (x, z) => ground(x, z)); g.add(glow, pool);
  const q = new Yard(102); q.rod([0, -0.1, 0], [0, 0.1, 0], 0.016, 0.016, 6, 0x1c1d1f); for (const e of [-1, 1]) q.at(0, e * 0.1, 0.02, 0, () => { q.box(0.05, 0.045, 0.055, 0x1c1d1f, 0, 0, 0); }); const hand = done(q); hand.traverse(o => { o.matrixAutoUpdate = true; }); g.add(hand);
  const cord = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3)), new THREE.LineBasicMaterial({ color: 0x26282b })); cord.frustumCulled = false; g.add(cord);
  g.hold = (x, y, z, rx = 0, rz = 0) => { hand.position.set(x, y, z); hand.rotation.set(rx, 0, rz); const a = cord.geometry.attributes.position, p = [-0.12, 1.16, -W + 0.18]; for (let i = 0; i < 14; i++) { const t = i / 13; a.setXYZ(i, p[0] + (x - p[0]) * t, p[1] + (y - 0.1 - p[1]) * t - 0.16 * Math.sin(Math.PI * t), p[2] + (z - p[2]) * t); } a.needsUpdate = true; }; g.hook = (shake = 0) => g.hold(-0.235 + shake * 0.006, 1.5 + Math.abs(shake) * 0.008, -W + 0.2, 0, shake * 0.08); g.hook();
  let was = -1; g.look = n => { n = Math.round(clamp((n - 0.1) / 0.3) * 12) / 12; if (n === was) return; was = n; for (const l of g.userData.lamps) l.force = n; g.userData.apply(); glow.userData.light([n]); pool.userData.light([n]); }; return g;
}

// ---- Leaves ----
const LEAF = [0xc8501f, 0xe08a2a, 0xe8b23a, 0xb03a22, 0xd96f28, 0x9a5a2a, 0xf0c95a];
export function pilesMesh(piles, ground) {
  const out = piles.map(p => {
    const k = new Yard(110 + p.seed), r = k.r, R = PILE.r, H = 0.62, g0 = ground(p.x, p.z), G = (x, z) => ground(p.x + x, p.z + z) - g0;
    const leaf = (x, y, z, nx, ny, nz, s) => { const c = rgb(pick(r, LEAF), 0.85 + r() * 0.35), n = V(nx + (r() - 0.5) * 0.9, ny + (r() - 0.5) * 0.5, nz + (r() - 0.5) * 0.9).normalize(), a = V(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize().multiplyScalar(s), b = n.clone().cross(a), q = (i, j) => [x + a.x * i + b.x * j, y + a.y * i + b.y * j, z + a.z * i + b.z * j]; k.tri(q(0, -1.1), q(0.75, 0), q(0, 1.1), c); k.tri(q(0, -1.1), q(0, 1.1), q(-0.75, 0), rgb(c, 0.9)); };
    const h = d => H * (Math.cos(Math.min(1, d) * Math.PI) * 0.5 + 0.5) ** 0.8, n = 14, P = (j, i) => { const d = j / 4, t = i / n * TAU, w = 1 + 0.06 * Math.sin((i % n) * 2.1 + p.seed); return [Math.cos(t) * d * R * w, h(d) - 0.03 + G(Math.cos(t) * d * R, -Math.sin(t) * d * R), -Math.sin(t) * d * R * w]; };
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const c = rgb([0x9a4a22, 0xa85a26, 0x8f4420][(i + j) % 3], 0.8 + r() * 0.12); if (!j) k.tri(P(0, i), P(1, i), P(1, i + 1), c); else k.quad(P(j, i), P(j + 1, i), P(j + 1, i + 1), P(j, i + 1), c); }
    for (let i = 0; i < 520; i++) { const d = Math.sqrt(r()), t = r() * TAU, x = Math.cos(t) * d * R, z = Math.sin(t) * d * R; leaf(x, h(d) + 0.015 + G(x, z), z, Math.cos(t) * d * 0.8, 1, Math.sin(t) * d * 0.8, 0.062 + r() * 0.04); }
    for (let i = 0; i < 16; i++) { const t = r() * TAU, d = R * (1.05 + r() * 0.35), x = Math.cos(t) * d, z = Math.sin(t) * d; leaf(x, G(x, z) + 0.03, z, 0, 1, 0, 0.06); }
    if (p.seed % 3 === 1) k.at(R + 0.35, G(R + 0.35, 0) + 0.04, -0.3, 0.7, () => { k.rod([0, 0.01, -0.8], [0, 0.03, 0.6], 0.014, 0.014, 6, 0xb08a5c); for (let i = -4; i <= 4; i++) k.rod([0, 0.03, 0.58], [i * 0.055, 0.0, 0.9], 0.006, 0.006, 3, 0x4f7a5a, false); });              // somebody's rake
    const full = done(k), f = new Yard(130 + p.seed), kk = k; k.P = f.P; // the same leaves let go of: strewn about, a few deep
    const w = f, rr = f.r; const flat = (x, z, y, s) => { const c = rgb(pick(rr, LEAF), 0.85 + rr() * 0.3), a = rr() * TAU, u = Math.cos(a) * s, v = Math.sin(a) * s, tip = () => (rr() - 0.4) * 0.05; const q = [[x - v * 1.1, y + tip(), z - u * 1.1], [x + u * 0.75, y, z - v * 0.75], [x + v * 1.1, y + tip(), z + u * 1.1], [x - u * 0.75, y, z + v * 0.75]]; w.tri(q[0], q[2], q[1], c); w.tri(q[0], q[3], q[2], c); w.tri(q[0], q[1], q[2], c); w.tri(q[0], q[2], q[3], c); };
    for (let i = 0; i < 210; i++) { const d = R * 2.5 * rr() ** 0.8, t = rr() * TAU, x = Math.cos(t) * d, z = Math.sin(t) * d; flat(x, z, G(x, z) + 0.03 + 0.06 * rr() * Math.max(0, 1 - d / R), 0.055 + rr() * 0.03); }
    const strewn = done(f, { cast: false }), g = new THREE.Group(); g.add(full, strewn); g.position.set(p.x, g0, p.z); strewn.visible = false; return Object.assign(g, { full, strewn });
  });
  return out;
}
// A burst of them: 300 leaves thrown up the way you came through, fluttering down. All worked out in the shader.
export function burst(light, n = 300) {
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, -1.1, 0, 0.75, 0, 0, 0, 1.1, 0, 0, -1.1, 0, 0, 1.1, 0, -0.75, 0, 0], 3)); const r = dice(7), a = [], b = [], c = []; for (let i = 0; i < n; i++) { a.push(r() * TAU, Math.sqrt(r()), r(), r()); b.push(r(), r(), r()); c.push(...rgb(pick(r, LEAF), 0.85 + r() * 0.3)); }
  q.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); q.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(b), 3)); q.setAttribute('tint', new THREE.InstancedBufferAttribute(new Float32Array(c), 3)); q.instanceCount = n;
  const U = { t: { value: 99 }, go: { value: V(0, 0, 0) }, hard: { value: 1 }, light }, m = new THREE.Mesh(q, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
    vertexShader: `attribute vec4 a; attribute vec3 b, tint; uniform float t, hard; uniform vec3 go; varying vec3 vC; void main() {
      vec2 d = vec2(cos(a.x), sin(a.x)); float drag = 1.9 + b.x, k = (1.0 - exp(-drag * t)) / drag; vec3 v = vec3(d.x * (0.8 + 1.9 * a.z), 2.2 + 4.2 * a.w * a.w + 0.8 * b.y, d.y * (0.8 + 1.9 * a.z)) * hard + go * (0.25 + 0.6 * b.z);
      vec3 p = vec3(d.x * a.y * 0.85, 0.25 * b.y, d.y * a.y * 0.85) + v * k; float fall = 0.75 + 0.5 * b.x; p.y -= fall * (t - k); float down = step(p.y, 0.03); p.y = max(p.y, 0.03 + 0.02 * b.y);
      float s = (1.0 - down) * smoothstep(0.1, 0.8, t); p.x += s * 0.16 * sin(t * (2.6 + b.x * 2.0) + a.x); p.z += s * 0.16 * cos(t * (2.2 + b.z * 2.0) + a.x * 2.0);
      float e = mix(t * (5.0 + 5.0 * b.y) + a.x, 1.57, down), f = a.x * 3.0 + t * (1.0 - down) * 2.0; vec3 l = position * (0.05 + 0.025 * a.z); l = vec3(l.x, l.y * cos(e) , l.y * sin(e)); l = vec3(l.x * cos(f) - l.z * sin(f), l.y, l.x * sin(f) + l.z * cos(f)); vC = tint * (0.75 + 0.25 * cos(e)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p + l, 1.0); }`,
    fragmentShader: 'uniform vec3 light; varying vec3 vC; void main() { gl_FragColor = vec4(vC * min(vec3(1.0), light), 1.0);\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.visible = false; m.userData.noMirror = true;
  return { mesh: m, U, go(x, y, z, vx, vz, hard = 1) { m.position.set(x, y, z); U.go.value.set(vx, 0, vz); U.hard.value = hard; U.t.value = 0; m.visible = true; }, step(dt) { if (m.visible && (U.t.value += dt) > 9) m.visible = false; } };
}

// Where warm light falls on people and things, for sky.js's setFires (three at most, no shadows, no lights of three's): [u, y, v, how bright].
export const WARM = { market: [[0, 3.0, -4.4, 0.8], [-8.6, 2.5, 0.4, 0.62], [8.6, 2.5, 0.4, 0.62]], sauna: [[0, 1.6, 0.2, 0.55], [1.7, 0.9, 24, 0.4]], bar: [[-0.5, 1.9, 2.7, 0.5]], phone: [[0, 1.8, 0.5, 0.4]] };
