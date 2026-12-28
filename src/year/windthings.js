// What the four winds of The Big Ring are fetched back with (winds.js): a horn forty feet long, a paper carp the size of a bus, five months of tumbleweeds, a boat with her sails down; and the vane on the college's tower, the
// town's founder on his high wheeler. Drawings only.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';

const PI = Math.PI, WOOD = 0xb98a54, PALE = 0xd9b27a, RED = 0xb8442f, COPPER = 0x6fa58f, ROPE = 0xc9ac74, TAR = 0x3a322c;
const ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);

// ---- The horn: along +z from the mouth at 0, in two lengths; `far` is the one that comes apart from it, its own zero at the joint. ----
export const HORN = { long: 12.2, joint: 6.1, lip: 0.92 };
export function horn() {
  const r = t => 0.035 + 0.13 * t + 0.3 * Math.max(0, t - 0.86) / 0.14 * (t > 0.86 ? 1 : 0), at = t => [0, HORN.lip - 0.72 * t + 1.25 * Math.max(0, t - 0.82) ** 1.6 * 9, HORN.long * t];
  const tube = (a, b, n, z0) => { const parts = []; for (let i = 0; i < n; i++) { const t = a + (b - a) * i / n, u = a + (b - a) * (i + 1) / n, p = at(t), q = at(u), d = Math.hypot(q[1] - p[1], q[2] - p[2]); parts.push([new THREE.CylinderGeometry(r(u), r(t), d * 1.03, 14, 1, u > 0.985), i % 5 === 4 ? RED : i % 2 ? WOOD : PALE, 0, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 - z0, PI / 2 - Math.atan2(q[1] - p[1], q[2] - p[2])]); } return parts; };
  const half = HORN.joint / HORN.long, near = solid([...tube(0, half, 10, 0), [C(0.05, 0.03, 0.07, 12).rotateX(PI / 2), 0xe8d9b5, 0, HORN.lip, -0.02], [B(0.5, 0.34, 0.2), TAR, 0, 0.2, 4.4]]);
  const far = solid([...tube(half, 1, 13, HORN.joint), [B(0.7, 0.2, 0.24), TAR, 0, 0.02, 3.6]]), strap = solid([[new THREE.TorusGeometry(0.13, 0.03, 8, 20), RED, 0, at(half)[1], HORN.joint], [new THREE.TorusGeometry(0.135, 0.022, 8, 20), 0xe3b23c, 0, at(half)[1], HORN.joint + 0.09]]);
  strap.visible = false; const g = new THREE.Group(); g.add(near, far, strap); far.position.z = HORN.joint; return Object.assign(g, { near, far, strap, bell: at(1), jointY: at(half)[1] });
}

// ---- The carp: its mouth at 0, its tail along -z. fill(k, t): k 0 lies flat, 1 is full of wind; t for the swim in it. ----
export const CARP = { long: 13, wide: 1.5 };
export function carp(main = 0xd9482f, belly = 0xf6ecd8) {
  const N = 26, M = 16, pos = new Float32Array((N + 1) * M * 3), hue = new Float32Array((N + 1) * M * 3), index = [], c = new THREE.Color();
  const wide = t => CARP.wide * (0.62 + 0.38 * Math.sin(Math.min(1, t * 2.6) * PI / 2)) * (1 - 0.78 * Math.max(0, (t - 0.3) / 0.62) ** 1.2) * (t > 0.86 ? 1 + (t - 0.86) * 13 : 1);
  for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) { const a = j / M * 2 * PI, t = i / N, scale = i > 4 && i < 22 && Math.abs(Math.cos(a)) > 0.15 && (i + (j >> 1)) % 2; c.set(i < 2 ? 0xe3b23c : Math.sin(a) < -0.45 ? belly : i < 5 ? belly : scale ? 0xa8301f : main); if (t > 0.86) c.set((j >> 1) % 2 ? 0xe3b23c : main); hue.set([c.r, c.g, c.b], (i * M + j) * 3); if (i < N) { const p = i * M + j, q = i * M + (j + 1) % M; index.push(p, q, p + M, q, q + M, p + M); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(hue, 3)); geo.setIndex(index);
  const body = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), g = new THREE.Group(); body.castShadow = true; body.frustumCulled = false; g.add(body);
  const eyes = [-1, 1].map(s => { const e = solid([[C(0.3, 0.3, 0.03, 18), 0xffffff], [C(0.16, 0.16, 0.05, 16), 0x1f2326]]); e.rotation.z = -s * PI / 2; e.userData.s = s; g.add(e); return e; });
  g.fill = (k, t) => {
    for (let i = 0; i <= N; i++) { const u = i / N, w = wide(u), z = -u * CARP.long, sway = Math.sin(t * 5 - u * 5.5) * 0.95 * u * k, dip = Math.sin(t * 3.4 - u * 4) * 0.35 * u * k - 1.1 * u * (1 - k) * k; for (let j = 0; j < M; j++) { const a = j / M * 2 * PI, flat = u > 0.86 ? 0.22 : 1; pos.set([Math.cos(a) * w * (1.25 - 0.25 * k) * (u > 0.86 ? 0.3 + 0.7 * (1 - k) : 1) + sway, Math.sin(a) * w * (0.07 + 0.93 * k) * (u > 0.86 && k < 0.5 ? flat : 1) + 0.05 * (1 - k) * Math.sin(i * 1.9 + j) + dip, z], (i * M + j) * 3); } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); for (const e of eyes) { const w = wide(0.1); e.position.set(e.userData.s * w * (1.25 - 0.25 * k) * 0.93, w * 0.36 * (0.07 + 0.93 * k), -CARP.long * 0.1); e.rotation.z = -e.userData.s * (PI / 2 - (1 - k) * 1.35); } };
  g.fill(0, 0); return g;
}

// ---- Tumbleweeds, as many as are asked for in one mesh. at(i, x, y, z, turn, size); done() once they are all set. ----
export function weeds(n) {
  const knot = new THREE.TorusKnotGeometry(0.62, 0.028, 44, 3, 5, 7), M = new THREE.InstancedMesh(knot, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color(); M.castShadow = true; M.frustumCulled = false;
  for (let i = 0; i < n; i++) M.setColorAt(i, c.set([0xb8935a, 0xc9a66a, 0x9c7a48, 0xd3b67e][i % 4])); M.at = (i, x, y, z, turn, size) => { o.position.set(x, y, z); o.rotation.set(turn, i * 1.7, turn * 0.6 + i); o.scale.setScalar(size); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }; M.done = () => { M.instanceMatrix.needsUpdate = true; }; return M;
}

// ---- The boat: her bow along +z, the waterline at 0. raise(k): how far up her sails are; belly(k): what there is in them. ----
export function ship() {
  const g = new THREE.Group(), plan = new THREE.Shape(); plan.moveTo(0, 7.2); plan.bezierCurveTo(1.9, 4.6, 2.1, 0, 1.6, -5); plan.lineTo(-1.6, -5); plan.bezierCurveTo(-2.1, 0, -1.9, 4.6, 0, 7.2);
  const slab = (d, k, hue, y) => { const e = new THREE.ExtrudeGeometry(plan, { depth: d, bevelEnabled: false, curveSegments: 8 }); e.scale(k, k, 1); e.rotateX(PI / 2); return [e, hue, 0, y, 0]; };
  g.add(solid([slab(0.9, 0.86, 0x7a2f28, 0.15), slab(0.9, 0.95, 0x2f4f5f, 0.95), slab(0.12, 1, 0xf0e6cf, 1.1), slab(0.04, 0.93, PALE, 1.14), [B(2, 1, 2.4), 0xf0e6cf, 0, 1.6, -2.6], [B(2.2, 0.1, 2.6), 0x7a2f28, 0, 2.15, -2.6], [C(0.09, 0.13, 10.5, 10), WOOD, 0, 6.2, 2.4], [C(0.08, 0.12, 8.8, 10), WOOD, 0, 5.4, -1.1], [C(0.05, 0.07, 3.4, 8).rotateX(PI / 2 - 0.2), WOOD, 0, 1.6, 7.6], [C(0.05, 0.05, 3.6, 8).rotateX(PI / 2), WOOD, 0, 2.7, 0.6], [C(0.05, 0.05, 4.2, 8).rotateX(PI / 2), WOOD, 0, 2.9, -3.2]]));
  const N = 9, cloth = (w, h, hue, z, y0, gaff) => { const e = new THREE.PlaneGeometry(1, 1, N, N), m = new THREE.Mesh(e, new THREE.MeshLambertMaterial({ color: hue, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; g.add(m); return { e, m, w, h, z, y0, gaff }; }, S = [cloth(3.5, 6.8, 0xd98a3a, 2.3, 2.8, 1.4), cloth(4.1, 5.4, 0xe9d9b4, -1.2, 3.0, 1.2), cloth(3.4, 6.2, 0xf0e6cf, 7.8, 1.9, 0)];
  let up = 0, full = 0; const lay = () => { S.forEach((s, n) => { const p = s.e.attributes.position; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, h = s.h * (0.07 + 0.93 * up), jib = n === 2, w = s.w * (jib ? 1 - v * 0.94 : 1 - 0.32 * v), y = s.y0 + v * h + (jib ? 0 : s.gaff * u * v * up), z = jib ? s.z - v * 5.2 - u * w * (1 - v) * 1.3 : s.z - u * w, b = Math.sin(u * PI) * Math.sin(Math.min(1, v * 1.2 + 0.1) * PI) * (1.25 * full * up) + (1 - up) * 0.28 * Math.sin(i * 2.3 + j * 1.9); p.setXYZ(j * (N + 1) + i, b, y, z); } p.needsUpdate = true; s.e.computeVertexNormals(); }); };
  g.raise = k => { up = k; lay(); }; g.belly = k => { full = k; lay(); }; g.block = new THREE.Vector3(0, 11.2, 2.4); lay(); return g;
}

// ---- The founder on his high wheeler, over an arrow, on the point of the spire. It turns about its own rod; +z is the way it points. ----
export function vane() {
  const ring = (r, z, y, t = 0.045) => [new THREE.TorusGeometry(r, t, 6, 26).rotateY(PI / 2), COPPER, 0, y, z], rod = (a, b, r = 0.035) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), g = C(r, r, d, 6).rotateX(Math.atan2(b[0] - a[0], b[1] - a[1])); return [g, COPPER, 0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2]; };
  const spokes = (r, z, y, n) => Array.from({ length: n }, (_, i) => rod([z, y], [z + r * Math.cos(i * 2 * PI / n), y + r * Math.sin(i * 2 * PI / n)], 0.014));
  const g = new THREE.Group(), top = solid([rod([-2, 0.42], [2, 0.42], 0.05), [new THREE.ConeGeometry(0.2, 0.55, 4).rotateX(PI / 2), 0xe3b23c, 0, 0.42, 2.2], [B(0.05, 0.62, 0.6), 0xe3b23c, 0, 0.5, -2],
    ring(0.82, 0.35, 1.32), ...spokes(0.8, 0.35, 1.32, 10), ring(0.24, -0.95, 0.73), rod([0.35, 1.32], [0.18, 2.24]), rod([0.18, 2.24], [-0.6, 1.8]), rod([-0.6, 1.8], [-0.95, 0.73]), [B(0.62, 0.05, 0.05), COPPER, 0, 2.38, 0.36], rod([0.18, 2.24], [0.36, 2.38]), [B(0.2, 0.07, 0.3), COPPER, 0, 2.3, -0.02],
    [C(0.17, 0.15, 0.72, 8).rotateX(0.16), COPPER, 0, 2.7, 0.03], [ball(0.17), COPPER, 0, 3.24, 0.12], [C(0.13, 0.13, 0.22, 10), COPPER, 0, 3.44, 0.12], [C(0.24, 0.24, 0.03, 12), COPPER, 0, 3.34, 0.12], ...[-1, 1].flatMap(s => [[C(0.05, 0.05, 0.6, 6).rotateX(1.0), COPPER, s * 0.2, 2.66, 0.22], [C(0.07, 0.06, 0.62, 6).rotateX(0.9), COPPER, s * 0.12, 2.12, 0.26], [C(0.05, 0.05, 0.6, 6).rotateX(-0.2), COPPER, s * 0.13, 1.66, 0.42]])]);
  g.add(solid([[C(0.06, 0.08, 1.1, 8), 0x4d6f62, 0, -0.1, 0], [ball(0.16), 0xe3b23c, 0, 0.24, 0]]), top); g.top = top; return g;
}
export const rope = (r = 0.03) => { const m = new THREE.Mesh(C(r, r, 1, 6), new THREE.MeshLambertMaterial({ color: ROPE })), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(); m.frustumCulled = false; m.from = (a, b) => { d.copy(b).sub(a); const l = d.length() || 0.01; m.position.copy(a).lerp(b, 0.5); m.scale.y = l; m.quaternion.setFromUnitVectors(up, d.divideScalar(l)); }; return m; };
