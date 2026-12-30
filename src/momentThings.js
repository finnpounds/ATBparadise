// Things for the scenes you play in the story of the repairs (moments.js): a stove and a kettle, cups that fill, and what each island's scenes want besides.
// The cups are cups.js's, so whoever drinks from one in a scene has the same one on the shelf in your shed afterwards.
import * as THREE from 'three';
import { solid, B, C, meow } from './second/props.js';
import { puffs, mallard } from './momentBits.js';
import { catProp } from './creature.js';

const PI = Math.PI, STEEL = 0xaeb4b8, IRON = 0x2c3034, TEA = 0x8a4a1c;
export { puffs, mallard };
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

// ---- For Wrenchberg ----
// A deckchair, on its way through what a deckchair is before it is a deckchair: pose(k), k from 0 (folded) by 1 (a gate), 2 (a stretcher) and 3 (a ladder) to 4.
export function deckchair() {
  const root = new THREE.Group(), WOOD = 0xc08a4e, frame = (w, l) => solid([[B(0.035, l, 0.03), WOOD, -w / 2, 0, 0], [B(0.035, l, 0.03), WOOD, w / 2, 0, 0], ...[-1, 1].map(s => [B(w, 0.035, 0.03), WOOD, 0, s * (l / 2 - 0.02), 0])]), a = frame(0.56, 1.3), b = frame(0.5, 1.05), prop = frame(0.44, 0.62), cloth = new THREE.Group();
  // its canvas, in strips, hung between the top of one frame and the foot of the other
  const N = 7, strips = Array.from({ length: N }, () => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(B(0.46 / 6, 0.012, 1), new THREE.MeshLambertMaterial({ color: i % 2 ? 0xf3ead6 : 0x3f7d8f })); m.position.x = (i - 2.5) * 0.46 / 6; m.castShadow = true; g.add(m); } cloth.add(g); return g; });
  root.add(a, b, prop, cloth);
  // how far each frame leans back from upright, how high its middle is and how far back; and the canvas's sag
  const AT = [[1.5, 0.03, 0, 1.5, 0.07, 0, 1.5, 0.1, 0.1, 0], [0, 0.65, 0, 0, 0.53, 0.05, 0, 0.4, 0.09, 0], [1.57, 0.5, 0, 1.57, 0.55, 0, 0, 0.31, 0.2, 0.02], [0.25, 0.64, 0, 0.25, 1.6, -0.27, 0.1, 0.3, 0.25, 0.02], [-0.72, 0.5, -0.05, 0.98, 0.34, 0.02, 0.5, 0.33, -0.33, 0.13]], p = new THREE.Vector3(), q = new THREE.Vector3(), last = new THREE.Vector3();
  const C0 = { root, pose(k) {
    const i = Math.min(3, Math.floor(k)), f = k - i, v = AT[i].map((n, j) => n + (AT[i + 1][j] - n) * f);
    [a, b, prop].forEach((o, j) => { o.rotation.x = v[j * 3]; o.position.set(0, v[j * 3 + 1], v[j * 3 + 2]); o.updateMatrix(); });
    p.set(0, 0.63, 0).applyMatrix4(a.matrix); q.set(0, k > 3 ? 0.5 : -0.5, 0).applyMatrix4(b.matrix); last.copy(p);
    strips.forEach((s, j) => { const u = (j + 1) / N, x = p.clone().lerp(q, u); x.y -= v[9] * 4 * u * (1 - u); s.position.copy(last).add(x).multiplyScalar(0.5); s.scale.z = Math.max(0.01, x.distanceTo(last) + 0.01); s.rotation.x = -Math.atan2(x.y - last.y, x.z - last.z); if (x.z < last.z) s.rotation.x = Math.atan2(x.y - last.y, last.z - x.z); last.copy(x); });
  } };
  C0.pose(0); return C0;
}
export const sweet = () => solid([[ball(0.013), 0xd9822b, 0, 0, 0], ...[-1, 1].map(s => [new THREE.ConeGeometry(0.012, 0.02, 7).rotateZ(s * PI / 2), 0xf3ead6, s * 0.02, 0, 0])]);
// A barrel on its side on a cradle, its tap toward +z. tap: where it pours from.
export function keg() {
  const g = solid([[C(0.21, 0.21, 0.24, 20).rotateX(PI / 2), 0x9a6a3c, 0, 0.36, 0], ...[-1, 1].map(s => [C(s > 0 ? 0.18 : 0.21, s > 0 ? 0.21 : 0.18, 0.17, 20).rotateX(PI / 2), 0xa87545, 0, 0.36, s * 0.2]), ...[-0.24, -0.11, 0.11, 0.24].map(z => [C(0.206 + (Math.abs(z) < 0.2 ? 0.008 : -0.012), 0.206 + (Math.abs(z) < 0.2 ? 0.008 : -0.012), 0.025, 20).rotateX(PI / 2), 0x3a3f46, 0, 0.36, z]),
    ...[-0.17, 0.17].map(z => [B(0.44, 0.14, 0.06), 0x6b4a2c, 0, 0.09, z]), [C(0.014, 0.014, 0.1, 10).rotateX(PI / 2), 0xc9983e, 0, 0.235, 0.33], [C(0.011, 0.013, 0.05, 10), 0xc9983e, 0, 0.21, 0.37]]);
  const root = new THREE.Group(), lever = solid([[B(0.09, 0.012, 0.014), 0xc9983e, 0, 0, 0], [C(0.008, 0.008, 0.03, 8), 0xc9983e, 0, -0.015, 0]]); lever.position.set(0, 0.275, 0.35); root.add(g, lever);
  return { root, turn: k => { lever.rotation.y = PI / 2 * (1 - k); }, tap: new THREE.Vector3(0, 0.185, 0.37), lever: new THREE.Vector3(0, 0.28, 0.35) };
}
// A pint glass; fill(k, color).
export function glass() {
  const root = new THREE.Group(), h = 0.13, wall = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.032, h, 18, 1, true).translate(0, h / 2, 0), new THREE.MeshLambertMaterial({ color: 0xe4f2f2, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }));
  const wet = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1, 1, 18), new THREE.MeshLambertMaterial({ color: 0xbfe0ee, transparent: true, opacity: 0.85 })); wet.visible = false; root.add(wall, wet, solid([[C(0.031, 0.031, 0.008, 18), 0xdcebec, 0, 0.004, 0], [new THREE.TorusGeometry(0.043, 0.0018, 6, 22).rotateX(PI / 2), 0xf4fbfb, 0, h, 0]], false));
  const G = { root, h, full: 0, fill(k, color) { G.full = k; wet.visible = k > 0.01; if (color !== undefined) wet.material.color.setHex(color); wet.scale.set(0.031 + 0.007 * k, Math.max(0.001, (h - 0.016) * k), 0.031 + 0.007 * k); wet.position.y = 0.008 + (h - 0.016) * k / 2; } }; return G;
}
// Dough: set(k, up): how far it is pushed out flat (0 to 1), and how far it has risen.
export function dough() { const m = new THREE.Mesh(ball(0.11, 22, 14), new THREE.MeshLambertMaterial({ color: 0xf0e2c0 })); m.castShadow = true; return { root: m, set(k, up = 0) { m.scale.set(1 + 0.18 * k + 0.35 * up, 0.62 - 0.34 * k + 0.55 * up, 1 + 0.55 * k + 0.35 * up); m.position.y = 0.11 * m.scale.y * 0.86; } }; }
export const cloth = () => solid([[new THREE.SphereGeometry(0.2, 20, 8, 0, PI * 2, 0, PI / 2).scale(1, 0.62, 1), 0xe9ecec, 0, 0, 0], ...[0.55, 0.8, 1.05].map(a => [new THREE.TorusGeometry(0.2 * Math.sin(a) + 0.002, 0.004, 5, 24).rotateX(PI / 2), 0xb8442f, 0, 0.2 * Math.cos(a) * 0.62, 0])]);
export const loaf = () => solid([[ball(0.12, 16, 10).scale(1, 0.62, 0.75), 0xb9793a, 0, 0.055, 0], ...[-0.05, 0, 0.05].map(x => [B(0.012, 0.012, 0.09), 0xe9cf9a, x, 0.127, 0, 0, 0.5, 0])]);
export const spoon = (l = 0.2) => solid([[C(0.005, 0.0045, l, 8), 0xb08450, 0, -l / 2, 0], [ball(0.021, 12, 8).scale(1, 1.35, 0.4), 0xb08450, 0, -l - 0.02, 0]]);
// A peach tree, in fruit; a peach; a basket to catch them in; and a stepladder.
export function peachTree() {
  const crown = [[0, 3.1, 0, 1.25], [1, 2.7, 0.3, 0.95], [-0.95, 2.8, -0.2, 1], [0.3, 2.75, -0.9, 0.9], [-0.2, 2.65, 0.9, 0.9], [0.1, 3.8, 0.1, 0.85]], g = solid([[C(0.1, 0.17, 2.1, 8), 0x6b4f38, 0, 1, 0], ...[[0.45, 2, 0.1, -0.7], [-0.42, 2.05, -0.08, 0.7]].map(([x, y, z, r]) => [C(0.05, 0.08, 1.2, 7).rotateZ(r), 0x6b4f38, x, y, z]), ...crown.map(([x, y, z, r], i) => [new THREE.IcosahedronGeometry(r, 1), [0x6f8f45, 0x7d9c4e, 0x64853f][i % 3], x, y, z]),
    ...Array.from({ length: 26 }, (_, i) => { const [x, y, z, r] = crown[i % 5], a = i * 2.4, u = -0.55 + (i % 7) * 0.12, c = Math.cos(u); return [ball(0.055, 8, 6), 0xee9a5a, x + r * 0.97 * c * Math.sin(a), y + r * 0.97 * Math.sin(u), z + r * 0.97 * c * Math.cos(a)]; })]);
  return g;
}
export const peach = () => solid([[ball(0.05), 0xf0a060, 0, 0, 0], [ball(0.044), 0xd9583f, 0.011, 0.007, 0.004], [B(0.03, 0.004, 0.014), 0x64853f, 0.012, 0.052, 0, 0, 0.6, 0.3]]);
export const basket = () => solid([[new THREE.CylinderGeometry(0.21, 0.15, 0.2, 18, 1, true), 0xb98f5a, 0, 0.1, 0], [new THREE.CylinderGeometry(0.2, 0.145, 0.19, 18, 1, true).scale(-1, 1, 1), 0x8a6238, 0, 0.1, 0], [C(0.15, 0.15, 0.012, 18), 0x8a6238, 0, 0.008, 0], ...[0.05, 0.12, 0.2].map(y => [new THREE.TorusGeometry(0.153 + y * 0.29, 0.008, 6, 24).rotateX(PI / 2), 0xcfa76d, 0, y, 0])]);
export const ladder = (h = 1.9) => solid([...[-1, 1].flatMap(s => [[B(0.04, h, 0.05), 0xd9b27a, s * 0.22, h / 2, 0.12, -0.12, 0, 0], [B(0.035, h, 0.035), 0xb98f5a, s * 0.2, h / 2, -0.35, 0.22, 0, 0]]), ...Array.from({ length: 6 }, (_, i) => [B(0.44, 0.025, 0.08), 0xd9b27a, 0, (i + 1) * h / 7, 0.23 - (i + 1) * h / 7 * 0.12])]);
// Post: a letter of some color with an address in ink, a postmark on it once it is stamped (mark()), and the stamp.
export function letter(color = 0xf6f1e2, stampColor = 0xb8442f) {
  const root = new THREE.Group(), g = solid([[B(0.2, 0.004, 0.13), color, 0, 0, 0], [B(0.026, 0.0045, 0.032), stampColor, 0.077, 0.0005, -0.043], ...[0, 1, 2].map(i => [B(0.09 - i * 0.02, 0.0045, 0.004), 0x3b4252, -0.005 - i * 0.01, 0.0005, 0.004 + i * 0.016])]);
  const ink = solid([[new THREE.TorusGeometry(0.022, 0.0014, 4, 24).rotateX(PI / 2), 0x2b2f38, 0.052, 0.003, -0.035], ...[0, 1, 2].map(i => [B(0.05, 0.0012, 0.0016), 0x2b2f38, 0.004, 0.003, -0.043 + i * 0.008])], false); ink.visible = false; root.add(g, ink); return { root, mark: () => { ink.visible = true; } };
}
export const stamper = () => solid([[C(0.024, 0.026, 0.02, 16), 0x2c3034, 0, 0.01, 0], [C(0.009, 0.012, 0.06, 10), 0x7a5232, 0, 0.05, 0], [ball(0.02), 0x7a5232, 0, 0.09, 0]]);
export const pad = () => solid([[B(0.1, 0.014, 0.07), 0x3a3f46, 0, 0.007, 0], [B(0.084, 0.004, 0.054), 0x25406b, 0, 0.015, 0]]);
export const horn = () => solid([[C(0.075, 0.016, 0.2, 18).rotateX(PI / 2), 0xd9ad55, 0, 0, 0.16], [C(0.016, 0.014, 0.12, 12).rotateX(PI / 2), 0xd9ad55, 0, 0, 0], [ball(0.042), 0x22262a, 0, 0, -0.095]]);   // squeezed at its back, 0.095 behind
// Ferris's fire, small enough to sit by: heat(k) is how bright, and what lies in it (bar) goes with it.
export function forge() {
  const root = new THREE.Group(), coal = [], lit = new THREE.Color(), g = solid([[C(0.36, 0.3, 0.2, 14), 0x3a3f46, 0, 0.62, 0], [C(0.31, 0.31, 0.02, 14), 0x15171a, 0, 0.715, 0], ...[0, 1, 2].map(i => [B(0.05, 0.56, 0.05), 0x2c3034, 0.24 * Math.sin(i * 2.1), 0.28, 0.24 * Math.cos(i * 2.1)])]); root.add(g);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i), m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045 + 0.012 * (i % 3), 0), new THREE.MeshBasicMaterial()); m.position.set(r * Math.sin(a), 0.735 + 0.05 * (1 - r / 0.28), r * Math.cos(a)); m.rotation.set(i, i * 2, 0); coal.push(m); root.add(m); }
  const bar = new THREE.Mesh(C(0.011, 0.011, 0.46, 10).rotateX(PI / 2), new THREE.MeshBasicMaterial()); bar.position.set(0, 0.805, 0.06); root.add(bar);
  const hue = (k, w = 0) => lit.setRGB(0.1 + 1.0 * Math.min(1, k * 1.5), 0.06 + 0.8 * Math.max(0, k - 0.25 + w) ** 1.4, 0.06 + 0.5 * Math.max(0, k - 0.72) ** 1.2);
  return { root, bar, heat(k, t = 0) { coal.forEach((m, i) => m.material.color.copy(hue(Math.max(0, k * (0.72 + 0.28 * Math.sin(t * (2 + i % 5) + i)) - 0.12 * (i / 26))))); bar.material.color.copy(hue(k * 0.98, 0.04)); }, hue };
}
// Bellows, their nose toward -z: open(k), 0 shut to 1 full.
export function bellows() {
  const root = new THREE.Group(), leaf = y => solid([[C(0.17, 0.17, 0.02, 18).scale(1, 1, 1.35), 0xa9743f, 0, y, 0], [B(0.05, 0.022, 0.2), 0xa9743f, 0, y, 0.31]]), top = new THREE.Group(), skin = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 1, 18, 1, true).scale(1, 1, 1.35), new THREE.MeshLambertMaterial({ color: 0x5a3a28, side: THREE.DoubleSide }));
  top.add(leaf(0)); root.add(leaf(0), top, skin, solid([[C(0.016, 0.03, 0.24, 10).rotateX(PI / 2), 0xc9983e, 0, 0.02, -0.32]]));
  return { root, handle: new THREE.Vector3(0, 0, 0.36), open(k) { top.position.y = 0.05 + 0.13 * k; top.rotation.x = -0.16 * k; skin.scale.y = 0.05 + 0.12 * k; skin.position.y = 0.025 + 0.06 * k; }, up: k => 0.05 + 0.13 * k + 0.057 * k };
}
// Pumping them (Finn, 2026-12-29: "instead of hold to breathe in ... pump the bellows"): a press pushes the handle down and it comes up again by itself, full in about half a second. Held, it goes on at that pace.
// push(full) as each begins, full: how far up it had come, 0 to 1; each(air, dt) every frame. Till done() says so.
export function* pump({ S, sound, input }, done, push, each) {
  let air = 1, down = false; S.hint(S.btn('go', 'Pump the bellows')); yield;
  while (!done()) {
    const dt = yield; if (!down && air > 0.1 && (input.press || input.held && air >= 1)) { down = true; sound.tone({ noise: true, freq: 600 + 500 * air, len: 0.2 + 0.35 * air, vol: 0.05 + 0.08 * air }); input.rumble?.(0.15 + 0.25 * air, 0.2, 90); push(air); }
    air = down ? Math.max(0, air - dt * 4.5) : Math.min(1, air + dt * 1.9); if (down && !air) { down = false; sound.tone({ noise: true, freq: 380, len: 0.45, vol: 0.03 }); } each(air, dt);
  }
  S.hint();
}
// A big jar with its lid off, and lights that come and go: motes(n) in all, put where each is by set(i, p, k).
export const bigJar = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.17, 20, 1, true).translate(0, 0.085, 0), new THREE.MeshLambertMaterial({ color: 0xdcefe8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })), solid([[new THREE.TorusGeometry(0.06, 0.003, 6, 24).rotateX(PI / 2), 0xdcefe8, 0, 0.17, 0], [C(0.06, 0.06, 0.005, 20), 0xcfe0da, 0, 0.003, 0]])); return g; };
export function motes(n, color = 0xd8ff6a, size = 0.05) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.18, '#ffffffcc'); r.addColorStop(0.5, '#ffffff33'); r.addColorStop(1, '#ffffff00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c), root = new THREE.Group(), all = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); root.add(s); return s; });
  return { root, set(i, p, k = 1, big = 1) { all[i].position.copy(p); all[i].material.opacity = k; all[i].scale.setScalar(size * big); all[i].visible = k > 0.01; } };
}
export const pebble = () => solid([[ball(0.036, 14, 8).scale(1, 0.32, 0.82), 0x7f8a90, 0, 0, 0]]);
export function stopwatch() {
  const root = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 256; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.036, 32), new THREE.MeshBasicMaterial({ map })); face.position.z = 0.0085; root.add(solid([[C(0.041, 0.041, 0.016, 28).rotateX(PI / 2), 0xc9ced2, 0, 0, 0], [C(0.006, 0.006, 0.014, 10), 0xc9ced2, 0, 0.047, 0], [C(0.01, 0.01, 0.008, 12), 0xb8442f, 0, 0.056, 0]]), face);
  return { root, show(t) { const x = c.getContext('2d'), a = t / 60 * PI * 2; x.fillStyle = '#f6f1e2'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#22262a'; for (let i = 0; i < 60; i++) { const w = i / 60 * PI * 2, l = i % 5 ? 6 : 18; x.lineWidth = i % 5 ? 2 : 5; x.beginPath(); x.moveTo(128 + Math.sin(w) * 116, 128 - Math.cos(w) * 116); x.lineTo(128 + Math.sin(w) * (116 - l), 128 - Math.cos(w) * (116 - l)); x.stroke(); } x.fillStyle = '#22262a'; x.font = '700 30px system-ui, sans-serif'; x.textAlign = 'center'; for (const [n, i, j] of [[60, 128, 56], [15, 205, 139], [30, 128, 220], [45, 52, 139]]) x.fillText(n, i, j); x.strokeStyle = '#c0452f'; x.lineWidth = 6; x.beginPath(); x.moveTo(128 - Math.sin(a) * 22, 128 + Math.cos(a) * 22); x.lineTo(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); x.stroke(); map.needsUpdate = true; } };
}
// A paper lantern: open(k), 0 a flat square to 1 a box; lit(k).
export function lantern(color = 0xf6d9a0) {
  const root = new THREE.Group(), paper = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), box = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.115, 0.32, 4, 1, true).rotateY(PI / 4).translate(0, 0.16, 0), paper), top = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.07, 4, 1, true).rotateY(PI / 4).translate(0, 0.355, 0), paper), ribs = solid([0, 1, 2, 3].map(i => [B(0.006, 0.32, 0.006), 0x7a4a2c, 0.094 * [1, 1, -1, -1][i], 0.16, 0.094 * [1, -1, -1, 1][i], 0.076 * [1, -1, -1, 1][i], 0, -0.076 * [1, 1, -1, -1][i]]), false), c0 = new THREE.Color(color), c1 = new THREE.Color(0xffb84e);
  root.add(box, top, ribs); return { root, open(k) { const y = 0.02 + 0.98 * k; box.scale.y = ribs.scale.y = y; top.scale.y = 0.05 + 0.95 * Math.max(0, k * 2 - 1); top.position.y = 0.32 * y - 0.32 * top.scale.y; }, lit(k, dark = 0.3) { paper.color.copy(c0).multiplyScalar(dark).lerp(c1, k); } };
}
export const cone = () => solid([[ball(0.03, 9, 7).scale(1, 1.35, 1), 0x7a5232, 0, 0.04, 0], ...[0.02, 0.04, 0.06].map((y, i) => [new THREE.ConeGeometry(0.036 - i * 0.006, 0.022, 8), 0x93673f, 0, y, 0])]);
// A sandwich box with its lid open behind it; a slate to chalk on (chalk(lines)).
export const lunchbox = () => solid([[B(0.36, 0.012, 0.26), 0x4f9a8a, 0, 0.006, 0], ...[-1, 1].flatMap(s => [[B(0.36, 0.1, 0.01), 0x4f9a8a, 0, 0.055, s * 0.128], [B(0.01, 0.1, 0.26), 0x4f9a8a, s * 0.178, 0.055, 0]]), [B(0.37, 0.012, 0.27), 0xf1ead8, 0, 0.215, -0.17, 1.35, 0, 0]]);
export function slate(w = 0.9, h = 0.62) {
  const root = new THREE.Group(), c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map })); face.position.z = 0.013; root.add(solid([[B(w + 0.07, h + 0.07, 0.02), 0x8a6238, 0, 0, 0], ...[-1, 1].map(s => [B(0.045, h + 0.95, 0.03), 0x8a6238, s * (w / 2 - 0.05), -0.42, -0.03])]), face);
  return { root, chalk(lines) { const x = c.getContext('2d'); x.fillStyle = '#26302c'; x.fillRect(0, 0, 512, c.height); x.font = '600 44px "Chalkboard SE", "Comic Sans MS", system-ui, sans-serif'; x.fillStyle = '#eef0e6'; lines.forEach(([l, r = '', color], i) => { x.fillStyle = color ?? '#eef0e6'; x.textAlign = 'left'; x.fillText(l, 34, 66 + i * 62); x.textAlign = 'right'; x.fillText(r, 478, 66 + i * 62); }); map.needsUpdate = true; } };
}
export const shovel = () => solid([[C(0.016, 0.016, 1.0, 10), 0xb08450, 0, 0.72, 0], [B(0.2, 0.28, 0.012), 0x8f979d, 0, 0.13, 0], [C(0.014, 0.014, 0.13, 8).rotateZ(PI / 2), 0x3a3f46, 0, 1.23, 0]]);
// A brass wheel on a pipe, turned about +z; and a tin roof on four posts to sit under.
export function valve() { const root = new THREE.Group(), wheel = solid([[new THREE.TorusGeometry(0.11, 0.012, 8, 26), 0xc9983e, 0, 0, 0], ...[0, 1, 2].map(i => [C(0.007, 0.007, 0.21, 8).rotateZ(i * PI / 3), 0xb08430, 0, 0, 0]), [ball(0.022), 0xd9ad55, 0, 0, 0.004]]); wheel.position.set(0, 1.1, 0.13); root.add(solid([[C(0.032, 0.032, 1.5, 12), 0x5b6066, 0, 0.75, 0], [ball(0.055), 0xc9983e, 0, 1.1, 0], [C(0.018, 0.018, 0.13, 10).rotateX(PI / 2), 0xc9983e, 0, 1.1, 0.07], [C(0.05, 0.05, 0.03, 12), 0x3a3f46, 0, 1.5, 0]]), wheel); return { root, wheel }; }
export const lean = (w = 3, d = 2.2, h = 2.25) => solid([...[-1, 1].flatMap(s => [[B(0.09, h, 0.09), 0x7a5232, s * (w / 2 - 0.1), h / 2, d / 2 - 0.1], [B(0.09, h + 0.35, 0.09), 0x7a5232, s * (w / 2 - 0.1), h / 2 + 0.17, -d / 2 + 0.1]]), ...Array.from({ length: 12 }, (_, i) => [B(w / 12 - 0.012, 0.03, d + 0.5), i % 2 ? 0x8f979d : 0xa4abb0, (i - 5.5) * w / 12, h + 0.2 + (i % 2) * 0.018, 0, 0.155, 0, 0]), [B(w - 0.5, 0.05, 0.34), 0xa9743f, 0, 0.45, -0.45], ...[-1, 1].map(s => [B(0.06, 0.45, 0.3), 0x7a5232, s * (w / 2 - 0.5), 0.22, -0.45])]);
// Rain round the lean-to, not under it (x right, z front, as lean() stands): step(dt, k) lets it fall, k from 0 to 1 of it, at once. The game's own takes some eight seconds to change.
export function downpour(n = 1500, r = 11) {
  const at = new Float32Array(n * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const root = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xd3dee6, transparent: true, opacity: 0.42, depthWrite: false })); root.frustumCulled = false;
  for (let i = 0; i < at.length; i += 6) { let x, z; do { x = (Math.random() * 2 - 1) * r; z = (Math.random() * 2 - 1) * r; } while (Math.abs(x) < 1.75 && Math.abs(z) < 1.6); const y = Math.random() * 14 - 6; at.set([x, y, z, x + 0.03, y + 0.55, z], i); }
  return { root, step(dt, k) { const d = dt * 13; for (let i = 1; i < at.length; i += 6) { at[i] -= d; if (at[i] < -6) at[i] += 14; at[i + 3] = at[i] + 0.55; } geo.attributes.position.needsUpdate = true; geo.setDrawRange(0, Math.round(n * k) * 2); } };
}
// The Pudding, about 7 m of her, her bow toward +z, the water at 0.
export const tug = () => solid([[C(1.25, 0.95, 1.5, 14).scale(1, 1, 1.0), 0x2f5d46, 0, 0.35, 2.1], [B(2.5, 1.5, 4.2), 0x2f5d46, 0, 0.35, 0], [C(1.25, 0.95, 1.5, 14), 0x2f5d46, 0, 0.35, -2.1], [B(2.56, 0.16, 4.3), 0xf2efe6, 0, 1.12, 0], [C(1.28, 1.28, 0.16, 14), 0xf2efe6, 0, 1.12, 2.1], [C(1.28, 1.28, 0.16, 14), 0xf2efe6, 0, 1.12, -2.1], [B(1.6, 1.7, 1.9), 0xe9d8a6, 0, 2, 0.5], [B(1.9, 0.14, 2.2), 0xb8442f, 0, 2.92, 0.5], [B(1.64, 0.6, 1.5), 0x29323a, 0, 2.3, 0.5], [B(1.2, 0.6, 1.94), 0x29323a, 0, 2.3, 0.5], [C(0.3, 0.34, 1.7, 14), 0xd9a13b, 0, 2.2, -1.1], [C(0.32, 0.32, 0.3, 14), 0x22262a, 0, 3, -1.1], ...[-1.4, 0, 1.4].flatMap(z => [-1, 1].map(s => [new THREE.TorusGeometry(0.26, 0.1, 7, 14).rotateY(PI / 2), 0x22262a, s * 1.3, 0.75, z]))]);

// ---- For Loch Ring and Old Chainstay ----
// A drawing board you hold, with paper on it to be drawn on: q is the paper's 2d canvas (px by py), show() after drawing.
export function sketch(w = 0.42, h = 0.3, px = 840, py = 600) {
  const c = document.createElement('canvas'); c.width = px; c.height = py; const q = c.getContext('2d'); q.fillStyle = '#f1ead8'; q.fillRect(0, 0, px, py); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const root = solid([[B(w + 0.05, 0.012, h + 0.05), 0xa9743f, 0, -0.007, 0], [B(0.07, 0.012, 0.03), 0x8d9298, 0, 0.004, -h / 2 - 0.005]]), page = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map })); page.position.y = 0.001; root.add(page);
  return { root, q, w, h, px, py, show() { map.needsUpdate = true; }, at: (u, v) => root.localToWorld(new THREE.Vector3((u - 0.5) * w, 0.002, (v - 0.5) * h)) };   // u, v: 0 to 1 across and down the page
}
export const charcoal = () => solid([[C(0.0055, 0.004, 0.085, 7), 0x26262a, 0, 0.0425, 0]]);
// A see-through sheet for shadows, w by h meters: q its canvas, white where nothing is; show() after drawing.
export function shade(w, h, px = 512, py = 264) {
  const c = document.createElement('canvas'); c.width = px; c.height = py; const map = new THREE.CanvasTexture(c), root = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false })); root.renderOrder = 4;
  return { root, q: c.getContext('2d'), px, py, show() { map.needsUpdate = true; } };
}
export const pie = (c = 0x4b3a86) => solid([[C(0.13, 0.13, 0.012, 20), 0xf4f1e6, 0, 0.006, 0], [B(0.13, 0.045, 0.17), c, 0, 0.034, 0, 0, 0.3, 0], [B(0.136, 0.012, 0.176), 0xe0b878, 0, 0.062, 0, 0, 0.3, 0]]);
// ---- For Tallstem and Monte Cassetta ----
// The coast's radio, on its table: a dial, a mesh to hear through, a lamp that is red while you are talking. key(on).
export function wireless() {
  const lamp = new THREE.Mesh(ball(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0x60ff90 })), root = new THREE.Group(); lamp.position.set(0.17, 0.2, 0.125);
  root.add(solid([[B(0.46, 0.27, 0.22), 0x55604a, 0, 0.135, 0], [B(0.4, 0.21, 0.01), 0x3a4334, 0, 0.135, 0.111], [C(0.07, 0.07, 0.012, 20).rotateX(PI / 2), 0xe9e0c4, -0.08, 0.15, 0.114], [B(0.004, 0.06, 0.004), 0xb8442f, -0.07, 0.17, 0.122, 0, 0, -0.4], ...[0.05, 0.075, 0.1, 0.125].map(y => [B(0.1, 0.008, 0.006), 0x1d211a, 0.13, y, 0.118]), [C(0.004, 0.006, 0.9, 6), IRON, -0.19, 0.7, -0.07]]), lamp);
  return { root, key(on) { lamp.material.color.setHex(on ? 0xff5030 : 0x60ff90); } };
}
// A big brown bottle: fill(k).
export function bottle(color = 0x9a5a22) {
  const root = new THREE.Group(), glassy = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), wet = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1, 18).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0x5a3210, transparent: true, opacity: 0.8 }));
  const wall = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.002], [0.042, 0.002], [0.043, 0.15], [0.038, 0.175], [0.017, 0.205], [0.0145, 0.255], [0.0175, 0.257], [0.0175, 0.27]].map(p => new THREE.Vector2(...p)), 20), glassy); wet.position.y = 0.005; root.add(wet, wall);
  return { root, fill(k) { wet.visible = k > 0.01; wet.scale.y = Math.max(0.001, 0.165 * k); } };
}
// A doorpost people have been measured against, w by h meters, standing: q the front's canvas, mark(height above its foot, name, how far across it is written).
export function post(w = 0.34, h = 1.6, px = 340, py = 1600) {
  const c = document.createElement('canvas'); c.width = px; c.height = py; const q = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  q.fillStyle = '#c9a878'; q.fillRect(0, 0, px, py); for (let i = 0; i < 60; i++) { q.strokeStyle = `rgba(110,74,40,${0.06 + 0.12 * ((i * 37 % 10) / 10)})`; q.lineWidth = 1 + i % 3; const x = i * 71 % px; q.beginPath(); q.moveTo(x, 0); q.bezierCurveTo(x + 14 * Math.sin(i), py * 0.3, x - 12 * Math.cos(i), py * 0.7, x + 6, py); q.stroke(); }
  const root = new THREE.Group(), front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map })); front.position.set(0, h / 2, 0.041); root.add(front, solid([[B(w, h, 0.08), 0xa9804f, 0, h / 2, 0], [B(w + 0.1, 0.05, 0.12), 0x8a643a, 0, h + 0.02, 0]]));
  return { root, w, h, mark(up, words, { x = 0.1, ink = '#4a3426', size = 44, slope = 0, bare = false } = {}) { const y = py - up / h * py; q.strokeStyle = q.fillStyle = ink; q.lineWidth = 5; q.lineCap = 'round'; if (!bare) { q.beginPath(); q.moveTo(px * x, y); q.lineTo(px * (x + 0.34), y + slope); q.stroke(); } q.font = `italic ${size}px Georgia, serif`; q.fillText(words, px * (x + 0.38), y + size * 0.3); map.needsUpdate = true; } };
}
export const coin = () => solid([[C(0.013, 0.013, 0.0028, 16), 0xd9b04a, 0, 0, 0]]);
export const salt = () => solid([[C(0.03, 0.034, 0.075, 14), 0xf4f1e6, 0, 0.0375, 0], [C(0.022, 0.03, 0.02, 14), 0xaeb4b8, 0, 0.085, 0]]);
export const oil = () => solid([[C(0.034, 0.036, 0.17, 14), 0x5a7a2c, 0, 0.085, 0], [C(0.013, 0.03, 0.05, 12), 0x5a7a2c, 0, 0.195, 0], [C(0.013, 0.013, 0.05, 10), 0x4a6424, 0, 0.24, 0], [C(0.012, 0.012, 0.02, 10), 0xc49a6a, 0, 0.27, 0], [B(0.05, 0.07, 0.002), 0xf4ecd6, 0, 0.09, 0.0365]]);
export const pigeon = () => solid([[ball(0.075, 12, 8).scale(0.8, 0.75, 1.4), 0x8a93a0, 0, 0.09, 0], [ball(0.036, 10, 8), 0x5d6a78, 0, 0.165, 0.085], [B(0.05, 0.012, 0.09), 0x6b7480, 0, 0.09, -0.13], [B(0.012, 0.01, 0.025), 0x2c3034, 0, 0.162, 0.125], ...[-1, 1].map(s => [B(0.008, 0.04, 0.008), 0xc8573a, s * 0.025, 0.02, 0])]);
// A bell rope, with its red and white woolly grip where your hands go: set(from, to), to being the end that hangs down.
export function bellrope() {
  const root = new THREE.Group(), r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), new THREE.MeshLambertMaterial({ color: 0xd9c7a0 })), wool = solid([0xb8372b, 0xf0e6cc, 0xb8372b, 0xf0e6cc, 0xb8372b].map((c, i) => [C(0.026 - (i % 4 ? 0 : 0.006), 0.026 - (i % 4 ? 0 : 0.006), 0.1, 12), c, 0, 0.16 + i * 0.1, 0])), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  root.add(r, wool); return { root, set(from, to) { up.subVectors(from, to); const d = up.length(); up.normalize(); r.scale.y = d; r.position.copy(to).addScaledVector(up, d / 2); r.quaternion.setFromUnitVectors(Y, up); wool.position.copy(to); wool.quaternion.copy(r.quaternion); } };
}
// ---- For The Big Ring ----
// A ticket punch, held at its handles, its jaws ahead at +z; shut(k). A ticket to go in it.
export function punch() { const root = new THREE.Group(), up = solid([[B(0.018, 0.012, 0.13), STEEL, 0, 0.012, 0.02], [B(0.022, 0.02, 0.04), STEEL, 0, 0.006, 0.095], [B(0.02, 0.014, 0.07), 0x9c3b2e, 0, 0.014, -0.06]]), lo = solid([[B(0.018, 0.012, 0.13), STEEL, 0, -0.012, 0.02], [B(0.022, 0.012, 0.04), STEEL, 0, -0.012, 0.095], [B(0.02, 0.014, 0.07), 0x9c3b2e, 0, -0.014, -0.06]]); root.add(up, lo); const shut = k => { up.rotation.x = -0.16 * (1 - k); lo.rotation.x = 0.16 * (1 - k); }; shut(0); return { root, shut }; }
export function ticket(color = '#f3ead0', words = 'ALM', holed = null) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 144; const q = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; q.fillStyle = color; q.fillRect(0, 0, 256, 144); q.strokeStyle = '#7a4a34'; q.lineWidth = 5; q.strokeRect(10, 10, 236, 124); q.fillStyle = '#4a3428'; q.font = '700 44px Georgia, serif'; q.textAlign = 'center'; q.fillText(words, 128, 72); q.font = '400 22px Georgia, serif'; q.fillText('to the top', 128, 108);
  const root = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.112), new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide })), hole = shape => { q.fillStyle = '#17181a'; q.beginPath(); if (shape === 'bell') { q.arc(206, 40, 17, Math.PI, 0); q.lineTo(229, 64); q.lineTo(183, 64); q.fill(); q.beginPath(); q.arc(206, 69, 6, 0, 7); } else q.arc(206, 46, 13, 0, 7); q.fill(); map.needsUpdate = true; };
  if (holed) hole(holed); return { root, hole };
}
// A row of flaps on two posts, as a station has: set(words), turned over letter by letter in frame(dt); true while any turn.
export function flaps(n = 12) {
  const c = document.createElement('canvas'), W = 84, H = 128; c.width = W * n; c.height = H; const q = c.getContext('2d'), map = new THREE.CanvasTexture(c), ABC = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:’'; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const at = Array(n).fill(0), to = Array(n).fill(0), w = n * 0.155, h = 0.236; let t = 0;
  const draw = () => { q.fillStyle = '#0d0e10'; q.fillRect(0, 0, c.width, H); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 92px "Helvetica Neue", Arial, sans-serif'; for (let i = 0; i < n; i++) { q.fillStyle = '#1d1f23'; q.fillRect(i * W + 4, 6, W - 8, H - 12); q.fillStyle = '#f4efdc'; q.fillText(ABC[at[i]], i * W + W / 2, H / 2 + 5); q.fillStyle = '#0d0e10'; q.fillRect(i * W + 4, H / 2 - 2, W - 8, 4); } map.needsUpdate = true; };
  const root = solid([[B(w + 0.16, h + 0.16, 0.1), 0x24453a, 0, 1.72, -0.06], [B(w + 0.24, 0.05, 0.16), 0x1b352c, 0, 1.94, -0.05], ...[-1, 1].map(s => [B(0.07, 1.65, 0.07), 0x24453a, s * (w / 2 - 0.1), 0.82, -0.06])]), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map })); face.position.set(0, 1.72, -0.005); root.add(face);
  const crank = new THREE.Group(); crank.add(solid([[C(0.012, 0.012, 0.09, 8).rotateZ(PI / 2), STEEL, 0.045, 0, 0], [B(0.014, 0.17, 0.02), STEEL, 0.09, 0.075, 0], [C(0.017, 0.017, 0.09, 10).rotateZ(PI / 2), 0x9c3b2e, 0.14, 0.15, 0]])); crank.position.set(w / 2 + 0.08, 1.5, -0.05); root.add(crank); draw();
  return { root, crank, set(s) { const p = s.toUpperCase().padEnd(n).slice(0, n); for (let i = 0; i < n; i++) to[i] = Math.max(0, ABC.indexOf(p[i])); }, frame(dt) { t += dt; if (t < 0.035) return at.some((a, i) => a !== to[i]); t = 0; let on = false; for (let i = 0; i < n; i++) if (at[i] !== to[i]) { on = true; const d = (to[i] - at[i] + ABC.length) % ABC.length; at[i] = d > 5 ? (to[i] - 1 - (Math.random() * 4 | 0) + ABC.length) % ABC.length : (at[i] + 1) % ABC.length; } if (on) draw(); return on; } };
}
// A pocket watch, its face up at +z, 12 at +y: tell(minutes past twelve).
export function watch() { const root = new THREE.Group(), hand = (l, w, c) => { const g = new THREE.Group(); g.add(solid([[B(w, l, 0.0012), c, 0, l * 0.42, 0]], false)); return g; }, h = hand(0.017, 0.0035, 0x1d1f21), m = hand(0.026, 0.0024, 0x1d1f21); root.add(solid([[C(0.036, 0.036, 0.012, 30).rotateX(PI / 2), 0xc9a24a, 0, 0, -0.007], [C(0.032, 0.032, 0.002, 30).rotateX(PI / 2), 0xf6f1e2, 0, 0, 0], [C(0.005, 0.005, 0.012, 10), 0xc9a24a, 0, 0.041, -0.006], [new THREE.TorusGeometry(0.009, 0.002, 8, 18), 0xc9a24a, 0, 0.054, -0.006], ...Array.from({ length: 12 }, (_, i) => [B(i % 3 ? 0.0015 : 0.003, i % 3 ? 0.004 : 0.007, 0.001), 0x1d1f21, Math.sin(i * PI / 6) * 0.027, Math.cos(i * PI / 6) * 0.027, 0.0016, 0, 0, -i * PI / 6])])); h.position.z = 0.003; m.position.z = 0.0045; root.add(h, m); return { root, tell(t) { h.rotation.z = -t / 720 * PI * 2; m.rotation.z = -t / 60 * PI * 2; } }; }
// Fallen leaves to be swept, each lying at its own place: a list of meshes.
export const leaves = (n, cols = [0xd9822b, 0xc8553d, 0xe0b040, 0xa8602c]) => Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 5).scale(1, 0.62, 1).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.receiveShadow = true; return m; });
// Two leaves and a bud, standing up out of a tea bush.
export const sprig = () => solid([[C(0.0022, 0.003, 0.07, 6), 0x9cc04a, 0, 0.035, 0], [new THREE.ConeGeometry(0.0065, 0.036, 6), 0xd4e88a, 0, 0.085, 0], ...[-1, 1].map(s => [ball(0.02, 8, 6).scale(0.42, 1.25, 0.16), 0xb6d860, s * 0.015, 0.077, 0, 0, 0, -s * 0.6])]);
// The inside of a tunnel along +z from 0: lamps every `gap` that glow on the bricks round them; the end of it is white.
export function tunnel(len = 110, gap = 9, r = 2.5) {
  const g = new THREE.CylinderGeometry(r, r, len, 20, len * 2, true).rotateX(PI / 2).translate(0, r - 0.7, len / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), root = new THREE.Group(), lamps = []; for (let z = gap; z < len - 12; z += gap) lamps.push(z);
  const paint = lit => { for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); let k = 0.012; lamps.forEach((l, j) => { const d = z - l; if (Math.abs(d) < 8) k += lit[j] * 0.62 * Math.exp(-d * d / 5) * (0.45 + 0.55 * Math.max(0, y / (r * 1.6))); }); const e = Math.max(0, 1 - (len - z) / 10) ** 2 * lit[lamps.length], b = 0.9 + 0.1 * Math.sin(i * 12.9898); col[i * 3] = (k * 1.0 + e * 0.8) * b; col[i * 3 + 1] = (k * 0.66 + e * 0.88) * b; col[i * 3 + 2] = (k * 0.36 + e) * b; } g.attributes.color.needsUpdate = true; };
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); root.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, len).rotateX(-PI / 2).translate(0, -0.35, len / 2), new THREE.MeshBasicMaterial({ color: 0x0c0a09, fog: false })), end = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateY(PI).translate(0, r - 0.7, len - 0.02), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })), rails = [-0.55, 0.55].map(x => new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len).translate(x, -0.3, len / 2), new THREE.MeshBasicMaterial({ color: 0x3a3029, fog: false }))), back = new THREE.Mesh(new THREE.CircleGeometry(r, 24).translate(0, r - 0.7, -0.5), new THREE.MeshBasicMaterial({ color: 0x050404, fog: false }));
  root.add(floor, end, back, ...rails); return { root, lamps, paint, end, len };
}
// What you see looking up from under the water: a round of light with whoever is on the bank round it. heads: how many.
export function under(heads = 4) {
  const root = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), G = q.createRadialGradient(256, 256, 30, 256, 256, 250); G.addColorStop(0, '#eafaff'); G.addColorStop(0.55, '#9fdcec'); G.addColorStop(0.8, '#3f8fae'); G.addColorStop(1, '#17465f00'); q.fillStyle = G; q.fillRect(0, 0, 512, 512);
  q.fillStyle = '#16384c'; for (let i = 0; i < heads; i++) { const a = -0.75 + i * 1.5 / Math.max(1, heads - 1), x = 256 + Math.sin(a) * 205, y = 256 + Math.cos(a) * 205; q.save(); q.translate(x, y); q.rotate(-a); q.beginPath(); q.arc(0, -26, 21, 0, 7); q.fill(); q.beginPath(); q.ellipse(0, 26, 38, 34, 0, 0, 7); q.fill(); q.restore(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const dome = new THREE.SphereGeometry(4, 24, 16), p = dome.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = (p.getY(i) / 4 + 1) / 2; col[i * 3] = 0.015 + 0.07 * k; col[i * 3 + 1] = 0.08 + 0.24 * k; col[i * 3 + 2] = 0.14 + 0.32 * k; } dome.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, fog: false, depthTest: false, depthWrite: false })); sky.position.y = 2.4; root.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, transparent: true, depthTest: false, depthWrite: false })), sky); root.children[0].renderOrder = 20; sky.renderOrder = 21; return { root, sky };
}
export const sofa = (c = 0xb5653a) => solid([[B(1.9, 0.26, 0.82), c, 0, 0.3, 0], [B(1.9, 0.55, 0.2), c, 0, 0.62, -0.34], ...[-1, 1].map(s => [B(0.2, 0.46, 0.82), c, s * 0.95, 0.42, 0]), ...[-0.44, 0.44].map(x => [B(0.84, 0.13, 0.62), 0xc97a4c, x, 0.475, 0.08]), ...[-1, 1].flatMap(s => [-1, 1].map(t => [C(0.025, 0.018, 0.17, 8), 0x3a2a1c, s * 0.85, 0.085, t * 0.33]))]);
// Old rails on their sleepers, along x, `len` long; the top of the near one is at y 0.17, z 0.
export const siding = (len = 12) => solid([...[0, 1.43].flatMap(z => [[B(len, 0.03, 0.065), 0x8a7466, 0, 0.155, z], [B(len, 0.08, 0.02), 0x6b4a38, 0, 0.1, z], [B(len, 0.02, 0.12), 0x6b4a38, 0, 0.05, z]]), ...Array.from({ length: Math.round(len / 0.7) }, (_, i) => [B(0.24, 0.1, 2.3), i % 3 ? 0x5a4636 : 0x6a5442, -len / 2 + 0.35 + i * 0.7, 0, 0.72])]);
export function frog(c = 0x7aa23a) { const root = new THREE.Group(), head = new THREE.Group(); root.add(solid([[ball(0.06, 12, 8).scale(0.95, 0.7, 1.25), c, 0, 0.05, 0], [ball(0.045, 10, 7).scale(1, 0.5, 1.1), 0xf0ecc8, 0, 0.032, 0.035], ...[-1, 1].flatMap(s => [[ball(0.032, 8, 6).scale(0.6, 0.75, 1.7), c, s * 0.058, 0.03, -0.035], [ball(0.013, 8, 6).scale(0.8, 1.7, 0.8), c, s * 0.042, 0.02, 0.055]])])); head.add(solid([[ball(0.046, 12, 8).scale(1.05, 0.72, 0.95), c, 0, 0, 0.012], ...[-1, 1].flatMap(s => [[ball(0.016, 8, 6), c, s * 0.027, 0.03, 0.012], [ball(0.0095, 8, 6), 0x111214, s * 0.033, 0.034, 0.021]])])); head.position.set(0, 0.078, 0.062); root.add(head); return { root, head }; }
export const strawHat = (c = 0xe3c87a) => solid([[C(0.068, 0.072, 0.006, 20), c, 0, 0, 0], [C(0.03, 0.037, 0.034, 16), c, 0, 0.018, 0], [C(0.0375, 0.038, 0.009, 16), 0xb8372b, 0, 0.008, 0]]);
// The big lens of a light, stood up and facing -z, r across to its rim: q its dirt, wiped with wipe(u, v, r); left() how much of it still is, 0 to 1.
export function lens(r = 0.62) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), map = new THREE.CanvasTexture(c), G = q.createRadialGradient(128, 128, 20, 128, 128, 128); G.addColorStop(0, '#7a5526ee'); G.addColorStop(1, '#4a3014fa'); q.fillStyle = G; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 240; i++) { q.fillStyle = i % 2 ? '#2e1d0c44' : '#a07a3e33'; q.beginPath(); q.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 12, 0, 7); q.fill(); } map.colorSpace = THREE.SRGBColorSpace;
  const root = new THREE.Group(), dirt = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateY(PI), new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false })), rings = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateY(PI), new THREE.MeshBasicMaterial({ color: 0xcfe9ee, transparent: true, opacity: 0.1, depthWrite: false })); rings.position.z = 0.012; root.add(solid([[new THREE.TorusGeometry(r + 0.03, 0.04, 10, 48), 0xb98a3a, 0, 0, 0], ...[0.24, 0.42].map(k => [new THREE.TorusGeometry(r * k / 0.62 + 0.02, 0.0045, 6, 44), 0xd9ecef, 0, 0, 0.01]), [C(0.07, 0.1, 0.9, 14), 0xb98a3a, 0, -r - 0.48, 0]]), rings, dirt);
  const wipe = (u, v, s = 34) => { q.save(); q.globalCompositeOperation = 'destination-out'; const W = q.createRadialGradient(u * 256, v * 256, s * 0.3, u * 256, v * 256, s); W.addColorStop(0, '#000'); W.addColorStop(1, '#0000'); q.fillStyle = W; q.beginPath(); q.arc(u * 256, v * 256, s, 0, 7); q.fill(); q.restore(); map.needsUpdate = true; }, left = () => { const d = q.getImageData(0, 0, 256, 256).data; let n = 0, a = 0; for (let y = 4; y < 256; y += 8) for (let x = 4; x < 256; x += 8) if (Math.hypot(x - 128, y - 128) < 112) { n++; a += d[(y * 256 + x) * 4 + 3] / 255; } return a / n; };
  return { root, wipe, left, dirt };
}
export const rag = (c = 0x3f6a8a) => solid([[ball(0.06, 9, 7).scale(1.15, 0.8, 0.45), c, 0, 0, 0], [ball(0.045, 8, 6).scale(1, 0.9, 0.4), c, 0.04, -0.045, 0.006], [ball(0.04, 8, 6).scale(0.9, 1, 0.4), c, -0.045, -0.035, -0.004]]);
// A winch on a post, its drum across and its crank on the right at +x (turn(a)); a rope goes off ahead. And a flat ferry to pull with it.
export function winch() { const root = solid([[B(0.12, 0.8, 0.5), 0x4a5a66, -0.32, 0.4, 0], [B(0.12, 0.8, 0.5), 0x4a5a66, 0.32, 0.4, 0], [B(0.9, 0.06, 0.6), 0x3a464f, 0, 0.03, 0]]), drum = new THREE.Group(); drum.add(solid([[C(0.13, 0.13, 0.54, 16).rotateZ(PI / 2), 0xd8c49a, 0, 0, 0], ...[-0.27, 0.27].map(x => [C(0.2, 0.2, 0.03, 18).rotateZ(PI / 2), 0xb4372f, x, 0, 0]), [C(0.022, 0.022, 0.95, 10).rotateZ(PI / 2), STEEL, 0.06, 0, 0], [B(0.03, 0.32, 0.04), STEEL, 0.52, 0.15, 0], [C(0.02, 0.02, 0.16, 10).rotateZ(PI / 2), 0xb08450, 0.61, 0.3, 0]])); drum.position.y = 0.72; root.add(drum); return { root, drum, grip: (a, v) => root.localToWorld(v.set(0.61, 0.72 + 0.3 * Math.cos(a), 0.3 * Math.sin(a))) }; }
export const raft = () => solid([[B(3.2, 0.3, 5), 0x8a6a48, 0, 0.12, 0], ...Array.from({ length: 10 }, (_, i) => [B(3.3, 0.05, 0.44), i % 2 ? 0xb98f5a : 0xa9804e, 0, 0.3, -2.25 + i * 0.5]), ...[-1, 1].flatMap(s => [[B(0.07, 1.9, 0.07), 0x7a5232, s * 1.5, 1.2, -1.9], [B(0.07, 1.9, 0.07), 0x7a5232, s * 1.5, 1.2, 1.9], [B(0.05, 0.05, 3.8), 0x7a5232, s * 1.5, 1.0, 0]]), [C(0.24, 0.24, 1.9, 12, 1).scale(1, 1, 0.45).rotateX(PI / 2), 0xd0604a, 1.1, 0.72, 0], [B(0.55, 0.4, 0.4), 0x3f7fa0, -1.0, 0.52, -1.2], [B(0.57, 0.08, 0.42), 0xf1efe8, -1.0, 0.75, -1.2]]);
export const guitar = () => solid([[C(0.17, 0.17, 0.09, 18).rotateX(PI / 2), 0xc98a4a, 0, -0.02, 0], [C(0.13, 0.13, 0.09, 18).rotateX(PI / 2), 0xc98a4a, 0, 0.2, 0], [C(0.045, 0.045, 0.092, 14).rotateX(PI / 2), 0x2a1c12, 0, 0.1, 0.002], [B(0.045, 0.48, 0.025), 0x5a3a22, 0, 0.52, 0.03], [B(0.07, 0.13, 0.02), 0x3a2416, 0, 0.8, 0.028]]);
export function crab() { return solid([[ball(0.05, 10, 7).scale(1.3, 0.55, 0.9), 0xd0604a, 0, 0.04, 0], ...[-1, 1].flatMap(s => [[ball(0.022, 8, 6).scale(1, 0.8, 1.4), 0xd0604a, s * 0.08, 0.05, 0.05], [C(0.003, 0.003, 0.03, 5), 0xd0604a, s * 0.018, 0.078, 0.03], [ball(0.007, 6, 5), 0x111214, s * 0.018, 0.095, 0.03], ...[0, 1, 2].map(i => [B(0.06, 0.008, 0.01), 0xb84a38, s * 0.075, 0.022, -0.03 + i * 0.022, 0, 0, s * 0.5])])]); }
export const radish = () => solid([[ball(0.026).scale(1, 1.1, 1), 0xd0305a, 0, 0, 0], [new THREE.ConeGeometry(0.005, 0.03, 6).rotateX(PI), 0xf0dfe0, 0, -0.038, 0], ...[-1, 0, 1].map(s => [B(0.02, 0.09, 0.006), 0x4f8a3a, s * 0.014, 0.068, 0, 0, 0, -s * 0.35])]);
