// Things for the scenes you play in the story of the repairs (moments.js): a stove and a kettle, cups that fill, and what each island's scenes want besides.
// The cups are cups.js's, so whoever drinks from one in a scene has the same one on the shelf in your shed afterwards.
import * as THREE from 'three';
import { solid, B, C, meow } from './second/props.js';
import { catProp } from './creature.js';

const PI = Math.PI, STEEL = 0xaeb4b8, IRON = 0x2c3034, TEA = 0x8a4a1c;
const ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);

// A brass camp stove: pumped up, then lit. fire(k): the ring of flame, 0 to 1. top: how high a kettle stands on it.
export function stove() {
  const legs = [0, 1, 2].map(i => { const a = i * PI * 2 / 3; return [B(0.012, 0.17, 0.012), STEEL, 0.085 * Math.sin(a), 0.085, 0.085 * Math.cos(a)]; });
  const g = solid([[C(0.07, 0.075, 0.06, 20), 0xc9983e, 0, 0.045, 0], [C(0.05, 0.07, 0.012, 20), 0xd9ad55, 0, 0.081, 0], [C(0.012, 0.012, 0.05, 10), 0xc9983e, 0, 0.11, 0], [C(0.032, 0.026, 0.02, 16), IRON, 0, 0.14, 0], ...legs, ...[0, 1, 2].map(i => [B(0.15, 0.006, 0.01), STEEL, 0, 0.17, 0, 0, i * PI / 3, 0])]);
  const root = new THREE.Group(), rod = solid([[C(0.004, 0.004, 0.09, 6).rotateX(PI / 2), STEEL, 0, 0, 0.045], [ball(0.013), IRON, 0, 0, 0.094]]), flame = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, m = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.03, 6), new THREE.MeshBasicMaterial({ color: 0x6fb6ff, transparent: true, opacity: 0.8, depthWrite: false })); m.position.set(0.034 * Math.sin(a), 0.158, 0.034 * Math.cos(a)); flame.add(m); }
  rod.position.set(0, 0.045, 0.06); flame.visible = false; root.add(g, rod, flame);
  return { root, top: 0.175, pump: k => { rod.position.z = 0.06 - 0.045 * k; }, fire: (k, t = 0) => { flame.visible = k > 0.01; flame.scale.set(1, k * (1 + 0.12 * Math.sin(t * 31)), 1); flame.position.y = 0.143 * (1 - flame.scale.y); } };
}
// A red enamel kettle, its spout toward +x. lid(k): lifted and rattling; spout: where it pours from, in its own space.
export function kettle(color = 0xb8372b) {
  const root = new THREE.Group(), g = solid([[C(0.07, 0.092, 0.1, 22), color, 0, 0.05, 0], [new THREE.SphereGeometry(0.07, 22, 8, 0, PI * 2, 0, PI / 2).scale(1, 0.45, 1), color, 0, 0.1, 0], [C(0.093, 0.093, 0.008, 22), 0x22262a, 0, 0.004, 0],
    [C(0.012, 0.022, 0.1, 12).rotateZ(-0.85), color, 0.108, 0.085, 0], [new THREE.TorusGeometry(0.075, 0.007, 8, 20, PI), 0x22262a, 0, 0.115, 0]]);
  const lid = solid([[C(0.04, 0.042, 0.008, 18), color, 0, 0, 0], [ball(0.011), 0x22262a, 0, 0.014, 0]]); lid.position.y = 0.134; root.add(g, lid);
  return { root, lid: k => { lid.position.y = 0.134 + 0.006 * k; lid.rotation.z = 0.12 * k; }, spout: new THREE.Vector3(0.146, 0.122, 0), handle: new THREE.Vector3(0, 0.19, 0) };
}
// A cup of cups.js: color, a rim or a band of another. Or a jam jar (jar: true). fill(k): how full, 0 to 1.
export function cup({ color = 0xffffff, rim = null, band = null, jar = false } = {}) {
  const root = new THREE.Group(), h = jar ? 0.1 : 0.088;
  if (jar) root.add(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, h, 18, 1, true).translate(0, h / 2, 0), new THREE.MeshLambertMaterial({ color: 0xdcefe8, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })), solid([[new THREE.TorusGeometry(0.036, 0.0022, 6, 20).rotateX(PI / 2), 0xdcefe8, 0, h, 0], [C(0.036, 0.036, 0.004, 18), 0xdcefe8, 0, 0.002, 0]]));
  else {
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0375, h, 20, 1, true).translate(0, h / 2, 0), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide })); wall.castShadow = true;
    root.add(wall, solid([[C(0.0375, 0.0375, 0.004, 20), color, 0, 0.002, 0], [new THREE.TorusGeometry(0.0405, 0.0024, 6, 22).rotateX(PI / 2), rim ?? color, 0, h, 0], ...(band ? [[C(0.0408, 0.0399, 0.016, 20), band, 0, 0.05, 0]] : []), [new THREE.TorusGeometry(0.024, 0.0055, 6, 12, PI).rotateZ(-PI / 2), color, 0.038, 0.046, 0]]));
  }
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.96, 1, 18), new THREE.MeshLambertMaterial({ color: TEA })); tea.visible = false; root.add(tea);
  const C0 = { root, h, full: 0, fill(k) { C0.full = k; tea.visible = k > 0.01; const y = 0.004 + (h - 0.012) * k, r = jar ? 0.0345 : 0.0355 + 0.0025 * k; tea.scale.set(r, y, r); tea.position.y = y / 2 + 0.004; } };
  return C0;
}
// Hot water on its way from one place to another: a thin string of it. pour(from, to) or pour() for none.
export function stream(color = 0xa8652c) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0025, 1, 7), new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.85 })); m.visible = false;
  return { root: m, pour(from, to) { m.visible = !!from; if (from) { m.position.set(to.x, (from.y + to.y) / 2, to.z); m.scale.y = Math.max(0.01, from.y - to.y); } } };
}

// ---- For Little Ringham ----
export const bolt = () => solid([[C(0.0085, 0.0085, 0.075, 10), STEEL, 0, -0.0375, 0], [C(0.019, 0.019, 0.004, 16), STEEL, 0, 0.002, 0], [C(0.014, 0.014, 0.011, 6), 0x8f979d, 0, 0.0095, 0]]);   // its head's underside at 0
export const pencil = () => solid([[C(0.0045, 0.0045, 0.15, 6), 0xe0b030, 0, 0.055, 0], [C(0.0048, 0.0048, 0.012, 10), STEEL, 0, 0.134, 0], [C(0.0044, 0.0044, 0.01, 8), 0xd98a86, 0, 0.145, 0], [C(0.0049, 0.0046, 0.018, 5), 0xb98a24, 0, 0.115, 0]]);
export const nail = () => solid([[C(0.0032, 0.0008, 0.085, 7), STEEL, 0, -0.0425, 0], [C(0.009, 0.009, 0.0025, 12), STEEL, 0, 0, 0]]);   // its head at 0
export const hammer = () => solid([[C(0.012, 0.015, 0.3, 10).rotateZ(PI / 2), 0xb08450, 0.17, 0.045, 0], [B(0.034, 0.06, 0.034), IRON, 0, 0.045, 0], [C(0.017, 0.017, 0.025, 12), 0x4a5056, 0, 0.0125, 0], [B(0.012, 0.05, 0.032), IRON, 0, 0.09, 0]]);   // its face at 0, its handle along +x
// Open, held by its two sides, read from +z's other side.
export const book = () => solid([[B(0.13, 0.012, 0.185), 0x7d2f3a, 0.066, 0, 0, 0, 0, 0.22], [B(0.13, 0.012, 0.185), 0x7d2f3a, -0.066, 0, 0, 0, 0, -0.22], [B(0.12, 0.012, 0.172), 0xf3ead6, 0.063, 0.01, 0, 0, 0, 0.22], [B(0.12, 0.012, 0.172), 0xf3ead6, -0.063, 0.01, 0, 0, 0, -0.22]]);
// A plank to sit on or to stand things on, with legs h tall under it if it has any.
export const board = (w = 0.24, d = 0.34, h = 0) => solid([[B(w, 0.022, d), 0xa9743f, 0, 0, 0], ...(h ? [-1, 1].flatMap(s => [-1, 1].map(t => [B(0.03, h, 0.03), 0x7a5232, s * (w / 2 - 0.05), -h / 2, t * (d / 2 - 0.04)])) : [])]);
export const sandwichHalf = () => { const tri = y => { const g = new THREE.CylinderGeometry(0.062, 0.062, y, 3); return g; }; return solid([[tri(0.014), 0xe6c98f, 0, 0, 0], [tri(0.006), 0xf0b93a, 0, 0.01, 0], [tri(0.005), 0x7da34a, 0, 0.0155, 0], [tri(0.014), 0xe6c98f, 0, 0.025, 0]]); };
export const handset = () => solid([[B(0.034, 0.17, 0.034), 0x141416, 0, 0, 0.012], ...[-0.09, 0.09].map(y => [C(0.03, 0.026, 0.035, 14).rotateX(PI / 2), 0x141416, 0, y, -0.006])]);
export const rod = () => solid([[C(0.012, 0.014, 0.3, 8).rotateX(PI / 2), 0xb98f5a, 0, 0, -0.05], [C(0.003, 0.008, 2.2, 7).rotateX(PI / 2), 0x3a2d22, 0, 0, 1.2]]);   // held at 0, its tip 2.3 along +z
// Fishing line, from one place to another, hanging `sag` between: set(from, to, sag), or set() for none.
export function line(n = 14) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const root = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xf4f6f2, transparent: true, opacity: 0.75 })); root.frustumCulled = false; root.visible = false;
  return { root, set(from, to, sag = 0) { root.visible = !!from; if (!from) return; const p = g.attributes.position; for (let i = 0; i < n; i++) { const k = i / (n - 1); p.setXYZ(i, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - sag * 4 * k * (1 - k), from.z + (to.z - from.z) * k); } p.needsUpdate = true; } };
}
// A cat sitting, of a coat of creature.js's.
export function puss(coat) {
  const c = catProp(coat), q = { sit: 1, phase: 0, swing: 0, headYaw: 0, headDown: 0, tail: 0, bound: 0, pitch: 0, lie: 0 };
  return { root: c.root, step(dt, t) { q.tail = 0.5 * Math.sin(t * 1.7); q.headYaw = 0.5 * Math.sin(t * 0.6); c.pose(q); }, meow: (sound, pitch = 1) => meow(sound, 0.05, pitch) };
}
