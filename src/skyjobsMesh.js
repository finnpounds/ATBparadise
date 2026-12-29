// What skyjobs.js needs drawn: Bunty and the hat, the scarecrow and the sheep in it, and the props of each job in the air. Looks only, all of it by eye. Nothing here is made until it is
// wanted, and a job's props go when it is over (skyplay.js): a whole island seen from the air has nothing extra on it. Whatever never moves within a thing is one mesh (bakeFlat).
import * as THREE from '../vendor/three.module.js';
import { bakeFlat } from './partMesh.js';
import { person, live, act } from './peopleMesh.js';
import { sheep } from './livestock.js';
import { hat } from './riderMesh.js';
import { heliPilot } from './heliMesh.js';
import { shown } from './showing.js';
import { dice, SHEEP } from './herds.js';
import { GEESE, BALL, PIANO, WASH, RUG } from './skyjobs.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), lam = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
const put = (g, geo, c, at = [0, 0, 0], turn = [0, 0, 0], size = 1) => { const o = new THREE.Mesh(geo, lam(c)); o.position.set(...at); o.rotation.set(...turn); Array.isArray(size) ? o.scale.set(...size) : o.scale.setScalar(size); g.add(o); return o; };
const box = (g, w, h, d, c, at, turn) => put(g, new THREE.BoxGeometry(w, h, d), c, at, turn);
const cyl = (g, r0, r1, h, c, at, turn, n = 10) => put(g, new THREE.CylinderGeometry(r1, r0, h, n), c, at, turn);
const ball = (g, r, c, at, size) => put(g, new THREE.SphereGeometry(r, 12, 9), c, at, [0, 0, 0], size);
const rod = (g, a, b, r, c) => { const p = V(...a), q = V(...b), o = cyl(g, r, r, p.distanceTo(q), c, [0, 0, 0], [0, 0, 0], 6); o.position.copy(p).lerp(q, 0.5); o.quaternion.setFromUnitVectors(UP, q.sub(p).normalize()); return o; };
export const junk = o => { o.traverse(m => { m.geometry?.dispose?.(); if (m.material && !m.isSkinnedMesh) for (const x of [m.material].flat()) x.dispose?.(); }); o.removeFromParent(); };

// ---- Bunty, and the hat ----
export const HAT_LOOK = { kind: 'bunty', color: 0xd7263d, trim: 0xf2c14e };
export const bunty = on => person({ kit: { head: on ? 'bunty-hat' : 'none', eyes: 'aviators', top: 'thermal', over: 'fringe-jacket', bottoms: 'jeans-rolled', socks: 'darn-tough', shoes: 'work-boots' }, look: { skin: 3, hair: 'curly', hairColor: 'white', beard: 'none', height: 164 } });
export function hatMesh(k = 1) { const g = new THREE.Group(); g.add(hat(HAT_LOOK, 0.125 * k, lam(HAT_LOOK.color), lam(HAT_LOOK.trim))); return bakeFlat(g); }
export function postMesh() { const g = new THREE.Group(); for (const x of [-1.8, 0, 1.8]) cyl(g, 0.07, 0.06, 1.35, 0x7d6a55, [x, 0.62, 0], [0, 0, x * 0.02], 7); for (const y of [0.55, 0.95]) rod(g, [-1.8, y, 0.06], [1.8, y, 0.06], 0.012, 0x9aa1a8); return bakeFlat(g); }
export function scarecrowMesh() {
  const g = new THREE.Group(), STRAW = 0xd9b75a;
  rod(g, [0, 0, 0], [0, 1.95, 0], 0.045, 0x6b543c); rod(g, [-0.85, 1.42, 0], [0.85, 1.42, 0], 0.035, 0x6b543c);
  box(g, 0.52, 0.66, 0.28, 0x3f6b8f, [0, 1.18, 0]); for (const s of [-1, 1]) { rod(g, [s * 0.25, 1.42, 0], [s * 0.72, 1.4, 0], 0.095, 0x3f6b8f); for (let k = 0; k < 5; k++) rod(g, [s * 0.72, 1.4, 0], [s * 0.93, 1.32 + 0.045 * k, 0.08 * (k - 2) * 0.6], 0.012, STRAW); rod(g, [s * 0.12, 0.88, 0], [s * 0.17, 0.32, 0], 0.095, 0x6e5a3c); for (let k = 0; k < 4; k++) rod(g, [s * 0.17, 0.34, 0], [s * 0.17 + 0.05 * (k - 1.5), 0.14, 0.03 * (k - 1.5)], 0.012, STRAW); }
  box(g, 0.16, 0.16, 0.02, 0xc9a24a, [0.12, 1.05, 0.15], [0, 0, 0.2]); box(g, 0.44, 0.07, 0.3, 0xb8322c, [0, 1.51, 0]);
  ball(g, 0.19, 0xe6d3a3, [0, 1.76, 0], [1, 1.08, 0.95]); for (const s of [-1, 1]) ball(g, 0.025, 0x1c1c1e, [s * 0.07, 1.8, 0.17]); for (let k = -2; k <= 2; k++) box(g, 0.012, 0.035, 0.012, 0x1c1c1e, [k * 0.032, 1.695 + 0.008 * k * k, 0.172]);
  return bakeFlat(g);
}
export function hatSheep() {
  const made = sheep(SHEEP.blackface ?? Object.values(SHEEP)[0], 1.08, 3), h = hatMesh(1.05); h.position.set(0, 0.16, 0.16); made.head.add(h);
  return { g: made.g, head: made.head, hat: h };
}

// ---- The beach ball and the pool ----
export function ballMesh() {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(BALL.r, 24, 14).toNonIndexed(), P = geo.attributes.position, col = new Float32Array(P.count * 3), cs = [0xe63946, 0xf7f4ea, 0xffc93c, 0xf7f4ea, 0x2a7fd4, 0xf7f4ea].map(c => new THREE.Color(c));
  for (let i = 0; i < P.count; i += 3) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, c = Math.abs(y) > BALL.r * 0.95 ? cs[1] : cs[Math.floor((Math.atan2(x, z) / 6.2832 + 0.5) * 6 + 1e-6) % 6]; for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; g.add(m);
  return g;
}
export function poolMesh() {
  const g = new THREE.Group(), R = BALL.pool; for (const [y, c] of [[0.2, 0x3aa7e0], [0.52, 0xffd84d], [0.84, 0x3aa7e0]]) put(g, new THREE.TorusGeometry(R, 0.24, 8, 36), c, [0, y, 0], [Math.PI / 2, 0, 0]);
  put(g, new THREE.CircleGeometry(R, 36), 0x6fd0ee, [0, 0.55, 0], [-Math.PI / 2, 0, 0]); put(g, new THREE.TorusGeometry(0.42, 0.15, 8, 16), 0xf2f2ee, [2.6, 0.62, -2.1], [Math.PI / 2, 0, 0]); ball(g, 0.2, 0xffd84d, [-3.1, 0.68, 1.6], [1, 0.8, 1.3]); ball(g, 0.13, 0xffd84d, [-3.1, 0.92, 1.78]); box(g, 0.1, 0.04, 0.1, 0xf08a24, [-3.1, 0.9, 1.92]);
  return bakeFlat(g);
}

// ---- The piano: a grand, its lid shut and strapped, and the rope it hangs by ----
export function pianoMesh() {
  const g = new THREE.Group(), s = new THREE.Shape(), D = 0x17171b; s.moveTo(-0.75, 0); s.lineTo(0.75, 0); s.lineTo(0.75, 0.75); s.bezierCurveTo(0.75, 1.25, 0.25, 1.15, 0.12, 1.6); s.bezierCurveTo(0, 2.05, -0.75, 2.05, -0.75, 1.5); s.closePath();
  const slab = (h, y, c, k = 1) => put(g, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 7 }), c, [0, y, -0.75], [Math.PI / 2, 0, 0], [k, k, 1]);
  slab(0.3, 1.02, D); slab(0.03, 1.07, 0x26262c, 1.03);
  box(g, 1.5, 0.1, 0.32, D, [0, 0.76, -0.88]); box(g, 1.34, 0.03, 0.17, 0xf6f2e6, [0, 0.83, -0.93]); for (let k = 0; k < 18; k++) if (![2, 6, 9, 13, 16].includes(k)) box(g, 0.028, 0.03, 0.1, 0x101012, [-0.62 + k * 0.073, 0.85, -0.9]);
  box(g, 1.5, 0.2, 0.04, D, [0, 0.94, -0.77]); for (const [x, z] of [[-0.64, -0.7], [0.64, -0.7], [-0.35, 0.92]]) { cyl(g, 0.045, 0.075, 0.68, D, [x, 0.38, z]); ball(g, 0.05, 0xc9a24a, [x, 0.05, z]); }
  for (const z of [-0.35, 0.45]) { box(g, 1.62, 0.03, 0.09, 0xf08a24, [0, 1.09, z]); for (const x of [-0.79, z < 0 ? 0.79 : 0.62]) box(g, 0.03, 0.36, 0.09, 0xf08a24, [x, 0.92, z]); }
  bakeFlat(g); g.children[0].position.y = 0; return g;
}
export function ropeMesh() {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * 3), 3)); const o = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x2a2622 })); o.frustumCulled = false;
  // from the hook under the helicopter to a ring over the lid, and four slings from there.
  return Object.assign(o, { from(a, p, turn) { const P = geo.attributes.position, d = V(a.x - p.x, a.y - p.y, a.z - p.z).normalize(), rx = p.x + d.x * 3.1, ry = p.y + d.y * 3.1, rz = p.z + d.z * 3.1, s = Math.sin(turn), c = Math.cos(turn); P.setXYZ(0, a.x, a.y, a.z); P.setXYZ(1, rx, ry, rz);
    [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.45], [0.55, 0.45]].forEach(([x, z], i) => { P.setXYZ(2 + i * 2, rx, ry, rz); P.setXYZ(3 + i * 2, p.x + x * c + z * s, p.y + 1.1, p.z - x * s + z * c); }); P.needsUpdate = true; } });
}
export function matMesh() { const g = new THREE.Group(); put(g, new THREE.CylinderGeometry(3.6, 3.6, 0.05, 32), 0x8f2f3a, [0, 0.05, 0]); put(g, new THREE.CylinderGeometry(3.1, 3.1, 0.05, 32), 0xe2c48a, [0, 0.07, 0]); put(g, new THREE.CylinderGeometry(2.8, 2.8, 0.05, 32), 0x8f2f3a, [0, 0.09, 0]); cyl(g, 0.2, 0.2, 0.5, 0x17171b, [5.2, 0.3, 0.6]); return bakeFlat(g); }
export const pianist = () => person({ kit: { head: 'none', eyes: 'none', top: 'tuxedo-tee', bottoms: 'carhartt-shorts', socks: 'crew-white', shoes: 'chucks-black' }, look: { skin: 1, hair: 'long', hairColor: 'dark', beard: 'none', height: 182 } });

// ---- The washing: the line it was on, and the eight things ----
const CLOTHS = [
  g => { box(g, 0.62, 0.5, 0.05, 0xd84a4a, [0, 0.55, 0]); for (const s of [-1, 1]) box(g, 0.24, 1.0, 0.05, 0xd84a4a, [s * 0.18, -0.15, 0], [0, 0, s * 0.1]); for (const y of [0.4, 0.56, 0.7]) box(g, 0.05, 0.05, 0.07, 0xf7f4ea, [0, y, 0]); },
  g => { box(g, 0.24, 0.7, 0.06, 0xf2c14e, [0, 0.2, 0]); box(g, 0.24, 0.2, 0.4, 0xf2c14e, [0, -0.2, 0.17]); box(g, 0.25, 0.1, 0.07, 0x3a6ea5, [0, 0.42, 0]); },
  g => { box(g, 0.24, 0.7, 0.06, 0x7ab87a, [0, 0.2, 0]); box(g, 0.24, 0.2, 0.4, 0x7ab87a, [0, -0.2, 0.17]); box(g, 0.25, 0.1, 0.07, 0xb8322c, [0, 0.42, 0]); },
  g => { box(g, 0.8, 1.4, 0.04, 0x4fb0c6, [0, 0, 0]); for (const y of [-0.5, 0.5]) box(g, 0.81, 0.12, 0.05, 0xf7f4ea, [0, y, 0]); },
  g => { box(g, 0.7, 0.8, 0.1, 0x8a4fa3, [0, 0, 0]); for (const s of [-1, 1]) box(g, 0.22, 0.75, 0.09, 0x8a4fa3, [s * 0.52, 0.02, 0], [0, 0, s * 0.5]); box(g, 0.71, 0.14, 0.12, 0xf2c14e, [0, 0.05, 0]); },
  g => { box(g, 0.6, 0.75, 0.05, 0xf7f4ea, [0, -0.1, 0]); for (const s of [-1, 1]) box(g, 0.09, 0.32, 0.05, 0xf7f4ea, [s * 0.2, 0.4, 0]); },
  g => { box(g, 0.85, 0.42, 0.06, 0xf4a6c0, [0, 0.18, 0]); for (const s of [-1, 1]) box(g, 0.4, 0.35, 0.06, 0xf4a6c0, [s * 0.225, -0.15, 0]); for (const [x, y] of [[-0.3, 0.2], [0.02, 0.26], [0.3, 0.15], [-0.2, -0.12], [0.22, -0.14]]) box(g, 0.1, 0.1, 0.07, 0xb8322c, [x, y, 0]); },
  g => { box(g, 1.7, 1.9, 0.03, 0xeef2f6, [0, 0, 0]); for (let k = -3; k <= 3; k++) box(g, 0.05, 1.9, 0.035, 0xb9cfe0, [k * 0.23, 0, 0]); },
];
export const clothMesh = i => { const g = new THREE.Group(); CLOTHS[i](g); return bakeFlat(g); };
export function lineOf() { const g = new THREE.Group(); for (const x of [-4, 4]) { rod(g, [x, 0, 0], [x, 2.1, 0], 0.05, 0x8b8f94); rod(g, [x, 2.05, -0.5], [x, 2.05, 0.5], 0.03, 0x8b8f94); } for (const z of [-0.45, 0.45]) rod(g, [-4, 2.05, z], [4, 2.05, z], 0.008, 0xe8e6e0); for (let k = 0; k < 9; k++) box(g, 0.03, 0.1, 0.03, 0xd9b75a, [-3.4 + k * 0.8, 2.02, k % 2 ? 0.45 : -0.45]); cyl(g, 0.3, 0.4, 0.35, 0xc99a5a, [1.6, 0.2, 1.3]); return bakeFlat(g); }
// Where the n-th thing caught hangs on the skids (heliMesh.js: the runners are at x ±0.95), in the helicopter's own space.
export const onSkid = n => [(n % 2 ? 1 : -1) * 0.98, -0.45, 1.5 - (n >> 1) * 0.85];

// ---- Three lunches ----
const EATERS = { raft: { kit: { head: 'straw-hat', eyes: 'none', top: 'tee-mustard', bottoms: 'g-shorts', socks: 'none', shoes: 'chucks-black' }, look: { skin: 4, hair: 'short', hairColor: 'black', beard: 'full', height: 176 } }, crag: { kit: { head: 'none', eyes: 'none', top: 'flannel-red', bottoms: 'work-pants', socks: 'darn-tough', shoes: 'boots' }, look: { skin: 2, hair: 'ponytail', hairColor: 'ginger', beard: 'none', height: 170 } }, woods: { kit: { head: 'beanie', eyes: 'none', top: 'flannel-green', bottoms: 'jeans-rolled', socks: 'darn-tough', shoes: 'boots' }, look: { skin: 5, hair: 'afro', hairColor: 'black', beard: 'none', height: 181 } } };
export const eater = kind => person(EATERS[kind] ?? EATERS.crag);
export function raftMesh() { const g = new THREE.Group(); for (let k = -4; k <= 4; k++) cyl(g, 0.42, 0.42, 8.6 - Math.abs(k) * 0.25, k % 2 ? 0x8f6f4c : 0x9c7b56, [k * 0.86, 0.06, 0], [Math.PI / 2, 0, 0], 8); for (const z of [-3, 3]) box(g, 7.6, 0.14, 0.3, 0x6b543c, [0, 0.46, z]); rod(g, [-3.4, 0.3, -3.6], [-3.4, 3.2, -3.6], 0.05, 0x6b543c); box(g, 0.9, 0.55, 0.03, 0xb8322c, [-2.95, 2.85, -3.6]); return bakeFlat(g); }
export function clothOnGrass() { const g = new THREE.Group(); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) box(g, 0.36, 0.02, 0.36, (i + j) % 2 ? 0xc92a36 : 0xf7f4ea, [(i - 2) * 0.36, 0.03, (j - 2) * 0.36]); cyl(g, 0.13, 0.13, 0.02, 0xf7f4ea, [0.3, 0.05, 0.2]); return bakeFlat(g); }
export function hamperMesh() { const g = new THREE.Group(); box(g, 0.62, 0.34, 0.42, 0xb98a55, [0, 0.19, 0]); box(g, 0.64, 0.05, 0.44, 0x8f6a3f, [0, 0.37, 0]); box(g, 0.2, 0.012, 0.445, 0xc92a36, [0.12, 0.4, 0]); rod(g, [-0.22, 0.4, 0], [0, 0.56, 0], 0.018, 0x8f6a3f); rod(g, [0.22, 0.4, 0], [0, 0.56, 0], 0.018, 0x8f6a3f); return bakeFlat(g); }

// ---- Geese: grazing ones and flying ones, two draw calls the lot (bodies, wings) ----
export function geeseMesh(n = GEESE.n) {
  const body = new THREE.Group(), B = 0xf4f1e8, K = 0xf4f1e8; put(body, new THREE.IcosahedronGeometry(0.22, 1), B, [0, 0, 0], [0, 0, 0], [0.9, 0.75, 1.5]); put(body, new THREE.IcosahedronGeometry(0.16, 1), 0xffffff, [0, -0.05, -0.1], [0, 0, 0], [0.9, 0.7, 1.4]); rod(body, [0, 0.04, 0.24], [0, 0.17, 0.62], 0.045, K); ball(body, 0.07, K, [0, 0.2, 0.66]); box(body, 0.1, 0.05, 0.07, 0xe8e2d2, [0, 0.16, 0.65]); put(body, new THREE.ConeGeometry(0.03, 0.1, 5), 0xf08a24, [0, 0.19, 0.76], [Math.PI / 2, 0, 0]); box(body, 0.18, 0.02, 0.2, 0xe2dccb, [0, 0.03, -0.38]);
  bakeFlat(body); const wing = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, 0.16); s.lineTo(0.45, 0.2); s.lineTo(0.92, 0.02); s.lineTo(0.45, -0.12); s.lineTo(0, -0.16); s.closePath(); put(wing, new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }), 0xf4f1e8, [0, 0, 0], [Math.PI / 2, 0, 0]); box(wing, 0.5, 0.03, 0.09, 0x3a3a3e, [0.55, 0, -0.03], [0, 0.18, 0]); bakeFlat(wing);
  const inst = (g, k) => { const m = g.children[0], o = new THREE.InstancedMesh(m.geometry, m.material, k); o.castShadow = true; o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return o; }, bodies = inst(body, n), wings = inst(wing, n * 2), g = new THREE.Group(), O = new THREE.Object3D(), W = new THREE.Object3D(); g.add(bodies, wings); O.rotation.order = 'YXZ'; O.add(W); W.rotation.order = 'YXZ';
  const K0 = 2.3;                                                  // white, and twice the goose they were: seen from a helicopter 60 ft off
  return { g, set(birds, t) { birds.forEach((b, i) => { const down = !b.up || b.in, beat = down ? 0 : Math.sin(t * 9 + i * 1.7); O.position.set(b.x, b.y + (b.in ? 0.16 : down ? 0.42 : 0) + beat * -0.06, b.z); O.rotation.set(down ? 0.06 * Math.sin(t * 0.8 + i) : -0.05, b.heading, 0); O.scale.setScalar(K0); O.updateMatrixWorld(true); bodies.setMatrixAt(i, O.matrixWorld);
    for (const s of [0, 1]) { W.position.set((s ? 1 : -1) * 0.12, 0.06, 0.02); W.rotation.set(0, down ? (s ? -1.35 : 1.35) : 0, (s ? 1 : -1) * (down ? -0.1 : beat * 0.75)); W.scale.set((s ? 1 : -1) * (down ? 0.55 : 1), 1, 1); W.updateMatrixWorld(true); wings.setMatrixAt(i * 2 + s, W.matrixWorld); } }); bodies.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true; } };
}

// ---- The paraglider's: the rug, the windsock at the top, the flowers, the ribbon ----
export function rugMesh() {
  const g = new THREE.Group(); [[RUG.in / 5, 0x2f6f73], [2.35, 0xf2e3c0], [1.75, 0xd9633a], [1.05, 0xf2e3c0]].forEach(([r, c], i) => put(g, new THREE.CylinderGeometry(r, r, 0.04, 40), c, [0, 0.05 + i * 0.022, 0]));
  ball(g, 0.27, 0x3a6ea5, [0, 0.38, 0], [1, 0.85, 1]); cyl(g, 0.1, 0.12, 0.05, 0xf7f4ea, [0, 0.62, 0]); ball(g, 0.05, 0xf7f4ea, [0, 0.68, 0]); rod(g, [0.22, 0.36, 0], [0.45, 0.54, 0], 0.045, 0x3a6ea5); put(g, new THREE.TorusGeometry(0.13, 0.03, 6, 12), 0x3a6ea5, [-0.29, 0.4, 0]);
  for (const [x, z] of [[0.75, 0.55], [-0.6, 0.75], [0.2, -0.85]]) { cyl(g, 0.15, 0.15, 0.02, 0xf7f4ea, [x, 0.15, z]); cyl(g, 0.06, 0.09, 0.11, 0xf7f4ea, [x, 0.21, z]); } cyl(g, 0.22, 0.22, 0.06, 0xd9a05a, [-0.8, 0.17, -0.45]);
  return bakeFlat(g);
}
export function sockMesh() { const g = new THREE.Group(); rod(g, [0, 0, 0], [0, 4.2, 0], 0.05, 0xe8e6e0); for (let k = 0; k < 5; k++) cyl(g, 0.24 - k * 0.03, 0.21 - k * 0.03, 0.34, k % 2 ? 0xf7f4ea : 0xf08a24, [0, 4.0 - k * 0.035, 0.2 + k * 0.34], [Math.PI / 2, 0, 0], 12); box(g, 1.1, 0.42, 0.05, 0x8b6d47, [0, 1.35, 0.05]); box(g, 0.98, 0.3, 0.055, 0xf2e3c0, [0, 1.35, 0.055]); return bakeFlat(g); }
// One draw call however many: a flower is 26 triangles, and the oldest go under as the new ones come up. Big ones, to be seen from the air.
const FLOWERS = 1800, EACH = 5;
export function flowerBed() {
  const P = [], C = [], c = new THREE.Color(), tri = (a, b, d, k) => { for (const p of [a, b, d]) { P.push(...p); c.set(k).toArray(C, C.length); } };
  for (const a of [0, 1.571]) { const s = 0.02 * Math.cos(a), k = 0.02 * Math.sin(a); tri([-s, 0, -k], [s, 0, k], [0, 0.36, 0], 0x4f8f3f); }
  for (let k = 0; k < 6; k++) { const a = k * 1.047, r = 0.17, S = q => Math.sin(q), K = q => Math.cos(q); tri([0, 0.35, 0], [r * S(a - 0.42), 0.4, r * K(a - 0.42)], [r * 1.25 * S(a), 0.38, r * 1.25 * K(a)], 0xffffff); tri([0, 0.35, 0], [r * 1.25 * S(a), 0.38, r * 1.25 * K(a)], [r * S(a + 0.42), 0.4, r * K(a + 0.42)], 0xf0eaea); }
  for (let k = 0; k < 5; k++) tri([0.055 * Math.sin(k * 1.257), 0.385, 0.055 * Math.cos(k * 1.257)], [0.055 * Math.sin((k + 1) * 1.257), 0.385, 0.055 * Math.cos((k + 1) * 1.257)], [0, 0.44, 0], 0xffc62e);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
  const o = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), FLOWERS), up = [], O = new THREE.Object3D(), COL = [0xff5c93, 0xffa02e, 0xfff07a, 0xa06bff, 0xff5a48, 0x6fc4ff, 0xffffff].map(q => new THREE.Color(q)); o.count = 0; o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  let n = 0, t = 0;
  return { mesh: o, count: () => n,
    sow(x, z, height, thin) { for (let k = 0; k < (thin ? 1 : EACH); k++, n++) { const i = n % FLOWERS, a = dice(n, 41) * 6.283, r = 0.4 + 5.4 * Math.sqrt(dice(n, 42)), px = x + r * Math.sin(a), pz = z + r * Math.cos(a); up.push({ i, x: px, y: height(px, pz), z: pz, t, k: 1.7 + 1.7 * dice(n, 43), a }); o.setColorAt(i, COL[(n * 3 + (n >> 4)) % 7]); } o.count = Math.min(FLOWERS, n); o.instanceColor.needsUpdate = true; },
    step(dt) { t += dt; if (!up.length) return; for (const q of up) { const u = Math.min(1, (t - q.t) / 0.9); O.position.set(q.x, q.y, q.z); O.rotation.y = q.a; O.scale.setScalar(Math.max(0.01, q.k * (1 - (1 - u) ** 3 * Math.cos(u * 7)))); O.updateMatrix(); o.setMatrixAt(q.i, O.matrix); q.up = u >= 1; } while (up[0]?.up) up.shift(); o.instanceMatrix.needsUpdate = true; } };
}
// The seeds on their way down: one draw call.
export function seedFall(most = 90) {
  const geo = new THREE.BufferGeometry(), P = new Float32Array(most * 9); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe08a, size: 0.32 })); o.frustumCulled = false; o.visible = false;
  return { mesh: o, set(list) { const n = Math.min(most, list.length); o.visible = n > 0; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 9 + k * 3] = list[i].x + 0.7 * Math.sin(i * 9 + k * 2.1); P[i * 9 + k * 3 + 1] = list[i].y + 0.4 * k; P[i * 9 + k * 3 + 2] = list[i].z + 0.7 * Math.cos(i * 7 + k * 2.1); } geo.setDrawRange(0, n * 3); geo.attributes.position.needsUpdate = true; } };
}
// Little flags round what wants sowing, stood on the ground at each: one mesh.
export function flagRing(at, r, n, height) {
  const g = new THREE.Group(), y0 = height(at.x, at.z);
  for (let k = 0; k < n; k++) { const a = k / n * 6.283, x = r * Math.sin(a), z = r * Math.cos(a), y = height(at.x + x, at.z + z) - y0; rod(g, [x, y - 0.2, z], [x, y + 2.6, z], 0.045, 0xe8e6e0); box(g, 0.95, 0.55, 0.04, k % 2 ? 0xff5c93 : 0xffc62e, [x + 0.5 * Math.cos(a), y + 2.3, z - 0.5 * Math.sin(a)], [0, a, 0]); }
  return bakeFlat(g);
}
const LONG = 150;
export function ribbonMesh() {
  const geo = new THREE.BufferGeometry(), P = new Float32Array(LONG * 6), C = new Float32Array(LONG * 6), idx = [], pts = [], c = new THREE.Color(); for (let i = 0; i < LONG - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setIndex(idx); const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); o.frustumCulled = false; geo.setDrawRange(0, 0);
  for (let i = 0; i < LONG; i++) { c.setHSL((i / LONG * 1.6) % 1, 0.8, 0.62); c.toArray(C, i * 6); c.toArray(C, i * 6 + 3); }
  return { mesh: o, add(x, y, z) { const l = pts[0]; if (l && Math.hypot(l[0] - x, l[1] - y, l[2] - z) < 0.55) return; pts.unshift([x, y, z]); if (pts.length > LONG) pts.length = LONG; pts.forEach(([a, b, d], i) => { const w = 0.34 * (1 - i / LONG) + 0.05, f = Math.sin(i * 0.35) * 0.12; P.set([a, b + w + f, d, a, b - w + f, d], i * 6); }); geo.attributes.position.needsUpdate = true; geo.setDrawRange(0, Math.max(0, pts.length - 1) * 6); }, clear() { pts.length = 0; geo.setDrawRange(0, 0); } };
}
export { live, act, shown };
// Bunty sat in the helicopter (heliMesh.js heliPilot: the pilot's seat; `beside`: the other one, when you are flying), the hat on.
export function buntyAboard(beside) { const p = heliPilot([0xa8723a, 0x2f4f7d, 0xc68a5e, 0xe6e4de, null]), h = hatMesh(1.02); h.position.set(0.4, 1.955, 0.815); h.rotation.x = -0.08; p.add(h); p.position.x = beside ? -0.8 : 0; return p; }
