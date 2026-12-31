// Old Chainstay's Big Lake with the water gone, in Story mode's July (docs/story-mode.md). world.js setLake lets the lake down and leaves its bed to ride on; here is what a town on stilts looks like from underneath: the rest
// of its piles, down to the mud, the marks the water left on them, the mud itself, cracked, and the one pool that is left. Where the town's decks are is slackline.js. Drawn only in the parts of the story that ask for it.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { SLACK, DECKS } from '../slackline.js';
import { MARINAS, MOORED } from '../marinas.js';
import { motorMesh } from '../motorMesh.js';
import { MOTORS } from '../motors.js';
import { planeMesh, PAINT } from '../planeMesh.js';
import * as world from '../world.js';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PILE = 0x5a4634, WET = 0x3b3a2c, WEED = 0x5f6b3a;
// How far down the lake is, in metres, at each point of the story: a rim of beach when you come, then the pool under the town alone, then nothing.
export const LEVELS = { low: 2.6, pool: 4, gone: 4 };
export const POOL = { u: 0, v: 27, a: 4.3, b: 3.7 };                 // under the square's hole, and the Fish is in it
export const FAR = { u: 26, v: 104, a: 24, b: 15 };                   // out in the middle, an inch deep
export const floorAt = (u, v) => { const [x, z] = SLACK.at(u, v); return { x, z, y: world.bedAt(x, z) }; };

// Every pile the town's own mesh stops short of the bed (slacklineMesh.js decks() draws the first 2.6 m of each), and a brace between some of them.
function piles(but = null) {
  const L = [], put = but ? [[...but, 0]] : [], inside = (u, v, me) => Object.values(DECKS).some(d => d !== me && u > d[0] && u < d[1] && v > d[2] && v < d[3]);
  const post = (u, v, deck = SLACK.y) => { if (put.some(p => Math.hypot(p[0] - u, p[1] - v) < 0.5)) return; const f = floorAt(u, v), top = deck - 0.2, h = top - f.y + 0.2; if (h < 0.8) return; put.push([u, v, f.y]); L.push([C(0.13, 0.17, h, 8), PILE, f.x, top - h / 2, f.z], [C(0.145, 0.185, h * 0.62, 8), WET, f.x, f.y + h * 0.31 - 0.1, f.z], [C(0.2, 0.2, 0.07, 8), WEED, f.x, f.y + h * 0.62 - 0.12, f.z]); };
  for (const d of Object.values(DECKS)) {
    if (d === DECKS.board) continue; const [a, b, c, e] = d;
    for (const [p, q, nu, nv] of [[[a, c], [b, c], 0, -1], [[a, e], [b, e], 0, 1], [[a, c], [a, e], -1, 0], [[b, c], [b, e], 1, 0]]) { if (inside((p[0] + q[0]) / 2 + nu * 0.3, (p[1] + q[1]) / 2 + nv * 0.3, d)) continue; const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.6)); for (let i = 0; i <= n; i++) post(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n); }
  }
  for (const M of MARINAS) if (world.lakeBed(...M.end)) { const flat = M.parts[1], n = Math.max(2, Math.round((flat[1] - flat[0]) / 3.6)); for (let k = 0; k <= n; k++) for (const e of [-1, 1]) { const [x, z] = M.at(e * 1.16, flat[0] + (flat[1] - flat[0]) * k / n - (k === n ? 0.12 : 0)); post(...SLACK.into(x, z), M.y); } }
  return { mesh: solid(L), at: but ? put.slice(1) : put };
}
// Mud, dried and split: a sheet over the bed, clear but for its cracks, thick in the middle of the lake and gone by the shore.
function cracks(R = 150, n = 60) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), N = 11, at = [], h = (i, j, k) => { const s = Math.sin(((i + N) % N) * 127.1 + ((j + N) % N) * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) at.push([(i + 0.15 + 0.7 * h(i, j, 1)) * S / N, (j + 0.15 + 0.7 * h(i, j, 2)) * S / N, h(i, j, 3)]);
  const img = q.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 1e9, b = 1e9, w = 0; for (const p of at) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < a) { b = a; a = d; w = p[2]; } else if (d < b) b = d; } const e = b - a, o = (y * S + x) * 4, k = e < 2.6 ? 1 : e < 5 ? 0.45 : 0, v = 178 + 34 * w; img.data.set(k ? [70, 56, 44, 235 * k] : [v, v * 0.89, v * 0.72, 150], o); }
  q.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  const [x0, z0] = [SLACK.x, SLACK.z - 60], g = new THREE.PlaneGeometry(2 * R, 2 * R, n, n).rotateX(-PI / 2).translate(x0, 0, z0), p = g.attributes.position, col = [], uv = [], keep = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), in_ = world.lakeBed(x, z), y = in_ ? world.bedAt(x, z) : -99; p.setY(i, y + 0.035); uv.push(x / 7, z / 7); keep.push(in_); col.push(1, 1, 1, in_ ? clamp((SLACK.wy - 0.7 - y) / 1.4, 0, 1) * clamp((R - Math.hypot(x - x0, z - z0)) / 40, 0, 1) : 0); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const idx = g.index.array, out = []; for (let i = 0; i < idx.length; i += 3) if (keep[idx[i]] && keep[idx[i + 1]] && keep[idx[i + 2]]) out.push(idx[i], idx[i + 1], idx[i + 2]); g.setIndex(out); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.renderOrder = 1; return m;
}
// What is left under the hole in the square, laid on the bottom as it lies. size(k): 1 as it is when you come, 0 gone.
function pool(P = POOL) {
  const g = new THREE.Group(), sheet = (k, up, color, emissive, order) => { const rings = new THREE.RingGeometry(0, 1, 40, 5).rotateX(-PI / 2), m = new THREE.Mesh(rings, new THREE.MeshLambertMaterial({ color, emissive, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 - order, polygonOffsetUnits: -4 - order })), base = rings.attributes.position.array.slice(); m.renderOrder = 1 + order; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return { m, base, k, up }; };
  const parts = [sheet(1.3, 0.05, 0x4d4232, 0x000000, 1), sheet(1, 0.08, 0x5f97a6, 0x1c3a44, 2)], [x0, z0] = SLACK.at(P.u, P.v);
  g.size = k => { g.visible = k > 0.01; if (!g.visible) return; for (const s of parts) { const a = s.m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = s.base[i * 3] * P.a * s.k * k * (1 + 0.05 * Math.sin(5 * Math.atan2(s.base[i * 3], s.base[i * 3 + 2]) + P.u)), z = s.base[i * 3 + 2] * P.b * s.k * k; a.setXYZ(i, x0 + x, world.bedAt(x0 + x, z0 + z) + s.up, z0 + z); } a.needsUpdate = true; s.m.geometry.computeVertexNormals(); } };
  g.size(1); return g;
}
// The boats, where they were when it went out from under them: down on the bottom beside their piers, over on one side. float(y): with the lake at y, each that has water enough is up on it, level, where it was tied; the rest lie as they lay.
function aground(solids) {
  const g = new THREE.Group(), all = []; MOORED.forEach((m, i) => {
    if (!world.lakeBed(m.x, m.z)) return; const o = motorMesh({ ...m, tied: true }), M = MOTORS[m.kind], side = i % 2 ? 1 : -1, big = m.kind === 'lobster';
    const rest = world.bedAt(m.x, m.z) + (big ? 0.62 : 0.2);
    all.push(y => { const k = clamp((y - rest) / 0.5 + 1, 0, 1), over = 1 - k; o.position.set(m.x, Math.max(rest, y), m.z); o.rotation.set((big ? -0.05 : 0.06) * over, m.heading + 0.12 * side * over, (big ? 0.24 : 0.2) * side * over); o.updateMatrix(); }); g.add(o); solids.push([m.x, m.z, Math.sin(m.heading), Math.cos(m.heading), M.beam / 2, M.len / 2, big ? 2 : 1]);
  }); g.float = y => { for (const f of all) f(y); }; g.float(-Infinity); g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); return g;
}
// The seaplane that came down on it in May (lake.js), on its wheels, with one wing low.
export const PLANE = [15, 75.4];
function stranded(solids) {
  const f = floorAt(...PLANE), m = planeMesh('sea', PAINT.sea), h = PI / 2 - 0.35; m.wheels?.(1); m.body.rotation.order = 'YXZ'; m.body.rotation.set(-0.04, h, 0.07); m.body.position.set(f.x, f.y + 0.02, f.z); solids.push([f.x, f.z, Math.sin(h), Math.cos(h), 1.5, 7.6, 1.5]); return m.body;
}
// The Fish, five feet of it, head at +z. swim(t, k): round and round what is left, its back out of it; k: how much room it has.
export function theFish() {
  const root = new THREE.Group(), tail = new THREE.Group(), GREY = 0x4a5a48, PALE = 0xa9a878, FIN = 0x7a4a34, ball = new THREE.SphereGeometry(1, 16, 10);
  root.add(solid([[ball.clone().scale(0.2, 0.27, 0.72), GREY, 0, 0, 0], [ball.clone().scale(0.17, 0.2, 0.62), PALE, 0, -0.07, 0.04], [new THREE.ConeGeometry(0.2, 0.42, 4).scale(0.12, 1, 1), FIN, 0, 0.3, -0.02, -0.5], [ball.clone().scale(0.13, 0.1, 0.12), PALE, 0, -0.03, 0.66], ...[-1, 1].flatMap(s => [[ball.clone().scale(0.035, 0.035, 0.02), 0xf0e2a0, s * 0.13, 0.07, 0.56, 0, s * 1.1], [ball.clone().scale(0.018, 0.018, 0.02), 0x14181a, s * 0.143, 0.07, 0.572, 0, s * 1.1], [ball.clone().scale(0.02, 0.1, 0.16), FIN, s * 0.2, -0.12, 0.28, 0.6, 0, s * 0.9], [C(0.006, 0.003, 0.2, 5), PALE, s * 0.09, -0.12, 0.74, 0.7, 0, s * 0.5]])]));
  tail.add(solid([[ball.clone().scale(0.09, 0.15, 0.3), GREY, 0, 0, -0.16], [new THREE.ConeGeometry(0.3, 0.42, 4).scale(0.1, 1, 1).rotateX(PI / 2), FIN, 0, 0.03, -0.5]])); tail.position.z = -0.56; root.add(tail);
  return { root, wag(t, k = 1) { tail.rotation.y = 0.5 * k * Math.sin(t * 5); root.rotation.z = 0.06 * k * Math.sin(t * 5 + 1); } };
}
let hard = false;
// far: whether there is still any water out in the middle. plane: the seaplane, stuck. but: [u, v] of a pile that a scene draws itself.
export function lakebed(D, { far = true, but = null, plane = true } = {}) {
  const { S } = D, P = piles(but), solids = [], boats = aground(solids), out = { posts: P.at, mud: S.add(cracks()), piles: S.add(P.mesh), boats: S.add(boats), plane: plane ? S.add(stranded(solids)) : null, pool: S.add(pool()), far: S.add(pool(FAR)) }; out.far.visible = far; boats.float(world.WATERS.find(w => w.name === 'Big Lake').y);
  if (!hard) { hard = true; for (const [u, v, y] of P.at) { const [x, z] = SLACK.at(u, v); world.addSolid(x, z, 0, 1, 0.16, 0.16, Infinity, SLACK.y - 0.25); } for (const [x, z, s, c, w, d, h] of solids) world.addSolid(x, z, s, c, w, d, Infinity, world.bedAt(x, z) + h); }
  return out;
}
