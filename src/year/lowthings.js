// The things of Old Chainstay's dry summer and of the water carried home (docs/story-mode.md): a town's hand pump, a bath on a bike trailer, a tank on rails, what people carry water in, a straight room. Used by low.js, lowjobs.js and carry.js.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { paper } from '../owners/things.js';
import { HAND } from './kit.js';

const PI = Math.PI, IRON = 0x2f5d46, DARK = 0x23272c, STEEL = 0xb9c0c6, WOOD = 0x7a5232, WATER = 0x7fb9c9;
const ball = (r, w = 14, h = 9) => new THREE.SphereGeometry(r, w, h), wet = () => new THREE.MeshLambertMaterial({ color: WATER, emissive: 0x1c3a44, transparent: true, opacity: 0.86 });

// ---- The pump: cast iron, taller than a table, its spout to the front (+z) and its handle behind. work(k): the handle down by so much. nut: what wants loosening, at the top. mouth: where the water comes out. ----
export function pump() {
  const root = new THREE.Group(), handle = new THREE.Group(), nut = solid([[C(0.05, 0.05, 0.04, 6), 0xc9983e, 0, 0, 0]]), rod = solid([[C(0.012, 0.012, 0.34, 8), STEEL, 0, 0.17, 0]]);
  root.add(solid([[C(0.3, 0.34, 0.1, 18), 0x8d8b86, 0, 0.05, 0], [C(0.075, 0.1, 0.62, 14), IRON, 0, 0.4, 0], [C(0.13, 0.11, 0.42, 16), IRON, 0, 0.9, 0], [C(0.15, 0.15, 0.035, 16), IRON, 0, 1.12, 0], [C(0.11, 0.14, 0.03, 16), IRON, 0, 0.7, 0], [C(0.045, 0.05, 0.26, 12).rotateX(PI / 2), IRON, 0, 0.93, 0.21], [C(0.05, 0.045, 0.12, 12), IRON, 0, 0.88, 0.34], [B(0.04, 0.16, 0.05), IRON, 0, 1.19, -0.12]]));
  handle.add(solid([[B(0.03, 0.045, 0.26), DARK, 0, 0, 0.1], [new THREE.CylinderGeometry(0.014, 0.02, 0.62, 8).rotateX(PI / 2 - 0.55), DARK, 0, -0.16, -0.27], [ball(0.03), DARK, 0, -0.32, -0.54]])); handle.position.set(0, 1.27, -0.12); nut.position.set(0, 1.155, 0); rod.position.set(0, 1.1, 0); root.add(handle, nut, rod);
  return Object.assign(root, { nut, mouth: new THREE.Vector3(0, 0.82, 0.34), end: v => handle.localToWorld(v.set(0, -0.32, -0.54)), work(k) { handle.rotation.x = 0.55 - 0.95 * k; rod.position.y = 1.0 + 0.14 * k; } });
}
// Water out of it: a rope of it from a to b, thick or thin, and none.
export function gush() { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 1, 10), wet()); m.visible = false; return Object.assign(m, { run(a, b, r = 0.022) { m.visible = r > 0.001 && !!a; if (!m.visible) return; m.position.copy(a).lerp(b, 0.5); m.scale.set(r, Math.max(0.01, a.distanceTo(b)), r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize()); } }); }

// ---- What people carry it in. Each with its water in it: level(k). ----
const VESSELS = {
  bucket: () => [[new THREE.CylinderGeometry(0.15, 0.11, 0.26, 16, 1, true), 0x9fb0b6, 0, 0.13, 0], [C(0.11, 0.11, 0.01, 16), 0x9fb0b6, 0, 0.005, 0], [new THREE.TorusGeometry(0.15, 0.008, 6, 20).rotateX(PI / 2), STEEL, 0, 0.26, 0], [new THREE.TorusGeometry(0.15, 0.006, 5, 14, PI), DARK, 0, 0.26, 0]],
  kettle: () => [[ball(0.13, 16, 10).scale(1, 0.8, 1), 0xb8372b, 0, 0.1, 0], [C(0.016, 0.03, 0.16, 8), 0xb8372b, 0.15, 0.14, 0, 0, 0, -0.8], [new THREE.TorusGeometry(0.1, 0.01, 6, 14, PI), DARK, 0, 0.17, 0], [C(0.05, 0.055, 0.015, 14), 0x8a2a20, 0, 0.2, 0]],
  hat: () => [[new THREE.CylinderGeometry(0.12, 0.1, 0.12, 16, 1, true), 0xb9a878, 0, 0.06, 0], [C(0.1, 0.1, 0.01, 16), 0xb9a878, 0, 0.005, 0], [new THREE.CylinderGeometry(0.21, 0.12, 0.03, 18, 1, true), 0xa99868, 0, 0.13, 0]],
  pot: () => [[new THREE.CylinderGeometry(0.19, 0.17, 0.2, 18, 1, true), 0x54595d, 0, 0.1, 0], [C(0.17, 0.17, 0.01, 18), 0x54595d, 0, 0.005, 0], ...[-1, 1].map(s => [B(0.07, 0.02, 0.09), 0x54595d, s * 0.22, 0.17, 0])],
  vase: () => [[new THREE.CylinderGeometry(0.06, 0.1, 0.12, 14, 1, true), 0x4d7f8f, 0, 0.24, 0], [new THREE.CylinderGeometry(0.1, 0.06, 0.18, 14, 1, true), 0x4d7f8f, 0, 0.09, 0], [C(0.06, 0.06, 0.01, 14), 0x4d7f8f, 0, 0.005, 0]],
  boot: () => [[C(0.075, 0.07, 0.3, 14, 1), 0xe3b23c, 0, 0.2, 0], [ball(0.07).scale(1, 0.7, 1.9), 0xe3b23c, 0, 0.05, 0.07], [C(0.078, 0.078, 0.02, 14), 0xc99a2a, 0, 0.35, 0]],
  mug: () => [[new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16, 1, true), 0xf0ece0, 0, 0.05, 0], [C(0.04, 0.04, 0.006, 16), 0xf0ece0, 0, 0.003, 0], [new THREE.TorusGeometry(0.026, 0.007, 6, 12), 0xf0ece0, 0.055, 0.05, 0]],
};
const TOPS = { bucket: [0.14, 0.05, 0.23], hat: [0.112, 0.03, 0.11], pot: [0.178, 0.04, 0.17], vase: [0.058, 0.1, 0.28], boot: [0.07, 0.2, 0.335], mug: [0.042, 0.02, 0.085] };
export const VESSEL = Object.keys(VESSELS);
export function vessel(kind = 'bucket', full = 1) {
  const g = new THREE.Group(), body = solid(VESSELS[kind]()); body.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; }); g.add(body); const t = TOPS[kind]; let top = null;
  if (t) { top = new THREE.Mesh(new THREE.CircleGeometry(1, 18).rotateX(-PI / 2), wet()); g.add(top); } g.level = k => { g.full = k; if (!top) return; top.visible = k > 0.02; top.position.y = t[1] + (t[2] - t[1]) * k; top.scale.setScalar(t[0] * (0.8 + 0.2 * k)); }; g.level(full); return g;
}

// ---- A bath, with feet, on a trailer behind a bike. Its hitch is at +z, its wheels under the middle. level(k): how full. ----
export function bathtub(feet = true) {
  const g = new THREE.Group(), shell = (k, c) => new THREE.Mesh(new THREE.SphereGeometry(1, 22, 10, 0, PI * 2, PI / 2, PI / 2).scale(0.42 * k, 0.5 * k, 0.86 * k), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })), out = shell(1, 0xf2efe6), rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 30).rotateX(PI / 2).scale(0.42, 1, 0.86), new THREE.MeshLambertMaterial({ color: 0xffffff })), top = new THREE.Mesh(new THREE.CircleGeometry(1, 26).rotateX(-PI / 2), wet());
  for (const m of [out, rim]) { m.position.y = 0.56; m.castShadow = true; } g.add(out, rim, top); if (feet) g.add(solid([...[-1, 1].flatMap(s => [-1, 1].map(t => [ball(0.05).scale(1, 1.3, 1.2), 0xc99a3a, s * 0.24, 0.07, t * 0.48])), [C(0.014, 0.014, 0.2, 8), 0xc99a3a, 0, 0.66, -0.84], [C(0.012, 0.012, 0.12, 8).rotateX(PI / 2), 0xc99a3a, 0, 0.75, -0.78]]));
  g.top = top; g.level = k => { top.visible = k > 0.02; const y = 0.1 + 0.4 * k, r = Math.sqrt(Math.max(0.05, 1 - ((0.56 - y) / 0.5) ** 2)); top.position.y = y; top.scale.set(0.41 * r, 1, 0.84 * r); }; g.level(1); return g;
}
export function bathTrailer() {
  const root = new THREE.Group(), tub = bathtub(false), wheels = [-1, 1].map(s => { const w = solid([[new THREE.TorusGeometry(0.23, 0.026, 7, 24).rotateY(PI / 2), 0x1f2226, 0, 0, 0], ...Array.from({ length: 6 }, (_, i) => [C(0.004, 0.004, 0.44, 4), STEEL, 0, 0, 0, i * PI / 6])]); w.position.set(s * 0.52, 0.25, 0); root.add(w); return w; });
  tub.position.y = 0.2; root.add(tub, solid([[B(0.86, 0.04, 1.3), 0x8a6640, 0, 0.27, 0], [C(0.018, 0.018, 1.08, 8).rotateZ(PI / 2), STEEL, 0, 0.25, 0], [C(0.02, 0.02, 1.0, 8).rotateX(PI / 2 - 0.16), IRON, 0, 0.34, 1.12]]));
  return Object.assign(root, { tub, roll(m) { for (const w of wheels) w.rotation.x += m / 0.25; } });
}

// ---- Water by rail: a tank on two bogies, along z. ----
export const tankCar = () => solid([[C(0.95, 0.95, 5.6, 22).rotateX(PI / 2), 0x3f6b5a, 0, 1.95, 0], ...[-1, 1].map(s => [ball(0.95, 20, 10).scale(1, 1, 0.25), 0x3f6b5a, 0, 1.95, s * 2.8]), [C(0.36, 0.36, 0.34, 16), 0x2f5547, 0, 2.98, 0], [C(0.4, 0.4, 0.05, 16), DARK, 0, 3.17, 0], ...[-1.6, 1.6].map(z => [new THREE.TorusGeometry(0.965, 0.03, 6, 30), DARK, 0, 1.95, z]), [B(1.9, 0.18, 6.4), DARK, 0, 0.86, 0], ...[-2.1, 2.1].flatMap(z => [-0.55, 0.55].flatMap(d => [-0.72, 0.72].map(x => [C(0.36, 0.36, 0.1, 18).rotateZ(PI / 2), 0x3a3f44, x, 0.4, z + d]))), [B(1.0, 0.36, 0.012), 0xf0ece0, 0.965, 1.95, 0, 0, PI / 2], [B(1.0, 0.36, 0.012), 0xf0ece0, -0.965, 1.95, 0, 0, PI / 2]]);

// Paper folded to float: folded from a flyer, a few of whose letters still show.
export function paperBoat(color = 0xf6e3a8, stripe = 0xb8402f) {
  const p = [[0, 0.004, 0.11], [0, 0.004, -0.11], [0.045, 0.055, 0], [-0.045, 0.055, 0], [0, 0.066, 0.135], [0, 0.066, -0.135], [0, 0.105, 0], [0, 0.03, 0.062], [0, 0.03, -0.062]], f = [[0, 2, 4], [0, 4, 3], [1, 5, 2], [1, 3, 5], [0, 1, 2], [0, 3, 1], [6, 7, 8]], g = new THREE.BufferGeometry(), v = []; for (const t of f) for (const i of t) v.push(...p[i]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: 0x2a2410 })), root = new THREE.Group(); m.castShadow = true; root.add(m, solid([[B(0.002, 0.012, 0.06), stripe, 0.0405, 0.05, 0.045, 0, 0.35, -0.6], [B(0.002, 0.008, 0.04), stripe, 0.032, 0.036, 0.04, 0, 0.35, -0.6]], false)); return root;
}
// The flyer it was: what it says, for whoever unfolds one.
export function flyer(lines) { const p = paper(0.16, 0.21, { px: 600, bg: '#f6e3a8', ink: '#b8402f', basic: true }); p.material.side = THREE.DoubleSide; p.draw(lines.map((w, i) => [w, 300, 230 + i * 170, [84, 78, 78][i], { font: HAND, weight: 700, align: 'center' }])); return p; }

// ---- A small room of boards with a round window in its end wall (-z), open behind you: a bed on the left, a shelf across the window wall. In its own metres, its floor at 0. shelf(i, n): where the i-th thing of n stands. ----
export function room({ wall = 0xd9d6a4, trim = 0xe3843c, quilt = 0x4d7f8f } = {}) {
  const g = new THREE.Group(), W = 3.6, D = 3.8, H = 2.5, boards = []; for (let i = 0; i < 12; i++) boards.push([B(W / 12 - 0.012, 0.04, D), i % 2 ? 0xa9804e : 0x9f7746, -W / 2 + (i + 0.5) * W / 12, -0.02, 0]);
  const plank = (x, z, ry, w) => { for (let i = 0; i < Math.round(w / 0.3); i++) boards.push([B(0.29, H, 0.04), new THREE.Color(wall).multiplyScalar(i % 2 ? 0.94 : 1).getHex(), x + Math.cos(ry) * (-w / 2 + 0.15 + i * 0.3), H / 2, z - Math.sin(ry) * (-w / 2 + 0.15 + i * 0.3), 0, ry, 0]); };
  plank(-W / 2, 0, PI / 2, D); plank(W / 2, 0, PI / 2, D); const end = new THREE.Shape().moveTo(-W / 2 - 0.05, 0).lineTo(W / 2 + 0.05, 0).lineTo(W / 2 + 0.05, H + 0.8).lineTo(-W / 2 - 0.05, H + 0.8); end.holes.push(new THREE.Path().absarc(0, 1.72, 0.5, 0, PI * 2)); boards.push([new THREE.ExtrudeGeometry(end, { depth: 0.04, bevelEnabled: false, curveSegments: 28 }), wall, 0, 0, -D / 2 - 0.02], ...[-1, 1].map(s => [B(0.02, H + 0.5, D), wall, s * (W / 2 + 0.03), H / 2 + 0.25, 0]), ...[-1.2, -0.9, 0.9, 1.2, -0.6, 0.6].map(x => [B(0.008, Math.abs(x) < 0.7 ? 1.06 : H, 0.01), new THREE.Color(wall).multiplyScalar(0.8).getHex(), x, Math.abs(x) < 0.7 ? 0.53 : H / 2, -D / 2 + 0.022]), [new THREE.TorusGeometry(0.5, 0.06, 8, 30), trim, 0, 1.72, -D / 2 + 0.03]);
  boards.push([new THREE.CylinderGeometry(1.95, 1.95, D, 18, 1, true, -PI / 2, PI).rotateX(PI / 2).scale(1, -0.42, 1), 0x8a6f4c, 0, H - 0.05, 0]);
  boards.push([B(2.9, 0.045, 0.3), WOOD, 0.1, 1.06, -D / 2 + 0.19], ...[-1.2, 0.1, 1.4].map(x => [B(0.05, 0.2, 0.22), WOOD, x, 0.94, -D / 2 + 0.14]), [B(0.95, 0.32, 1.9), WOOD, -W / 2 + 0.52, 0.18, 0.5], [B(0.9, 0.14, 1.86), 0xf0ece0, -W / 2 + 0.52, 0.4, 0.5], [B(0.94, 0.09, 1.2), quilt, -W / 2 + 0.52, 0.45, 0.8], [ball(0.2).scale(1.3, 0.45, 0.8), 0xffffff, -W / 2 + 0.52, 0.53, -0.2]);
  const m = solid(boards); m.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; }); g.add(m); g.shelf = (i, n) => new THREE.Vector3(-1.1 + 2.4 * (n > 1 ? i / (n - 1) : 0.5), 1.0825, -D / 2 + 0.2); g.back = -D / 2; return g;
}
// The bag you came with in October. open(k): its flap.
export function bag() { const g = new THREE.Group(), flap = new THREE.Group(); g.add(solid([[B(0.42, 0.4, 0.2), 0x7a6a44, 0, 0.2, 0], [B(0.3, 0.16, 0.05), 0x857349, 0, 0.13, 0.12], ...[-1, 1].map(s => [B(0.03, 0.36, 0.012), 0x8a6640, s * 0.11, 0.2, 0.108]), [new THREE.TorusGeometry(0.07, 0.012, 6, 14, PI), 0x8a6640, 0, 0.4, -0.06]])); flap.add(solid([[B(0.44, 0.025, 0.24), 0x8a7850, 0, 0, 0.12], [B(0.44, 0.14, 0.02), 0x8a7850, 0, -0.07, 0.235]])); flap.position.set(0, 0.41, -0.1); g.add(flap); g.open = k => { flap.rotation.x = -2.1 * k; }; return g; }
// A rowing boat, 3.4 m, its bow at +z, its waterline 0.16 up from its keel. oars(k): how far through a stroke.
export function rowboat(hull = 0xf3ead6, band = 0xb8432f) {
  const g = new THREE.Group(), side = (k, c, up) => { const h = new THREE.SphereGeometry(1, 20, 8, 0, PI * 2, PI / 2, PI / 2), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); p.setXYZ(i, p.getX(i) * 0.64 * k * (z < -0.55 ? 1.25 : 1), up + y * 0.44 * k + (z > 0 ? 0.16 * z * z : 0), Math.max(-0.82, z) * 1.95 * k); } h.computeVertexNormals(); return new THREE.Mesh(h, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); };
  const out = side(1, hull, 0.44), rim = side(1.03, band, 0.46); rim.scale.y = 1; const cut = rim.geometry.attributes.position; for (let i = 0; i < cut.count; i++) if (cut.getY(i) < 0.36) cut.setY(i, Math.max(0.36, cut.getY(i))); g.add(out, rim, solid([[B(1.1, 0.04, 0.26), WOOD, 0, 0.32, -0.1], [B(1.0, 0.04, 0.26), WOOD, 0, 0.33, -1.15], [B(0.7, 0.04, 0.22), WOOD, 0, 0.38, 1.05], [B(0.66, 0.03, 2.4), 0x8a6640, 0, 0.1, 0]]));
  const oars = [-1, 1].map(s => { const o = solid([[C(0.018, 0.022, 2.2, 8).rotateZ(PI / 2), 0xd9b27a, s * 0.55, 0, 0], [B(0.5, 0.02, 0.15), 0xd9b27a, s * 1.8, 0, 0]]); o.position.set(s * 0.6, 0.5, 0.2); g.add(o); return o; });
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return Object.assign(g, { oars(a) { oars.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.set(0, s * 0.45 * Math.sin(a), -s * (0.24 - 0.14 * Math.max(0, Math.cos(a))), 'YXZ'); }); } });
}
// A duck, or one of hers.
export const duck = (small = false) => { const c = small ? 0xe6cf6a : 0x8a6f52, h = small ? 0xe6cf6a : 0x6f5a44, g = solid([[ball(0.13).scale(0.8, 0.7, 1.3), c, 0, 0.16, 0], [new THREE.ConeGeometry(0.06, 0.14, 6).rotateX(-1.2), c, 0, 0.21, -0.18], [C(0.035, 0.05, 0.12, 9), h, 0, 0.26, 0.1], [ball(0.062), h, 0, 0.34, 0.125], [B(0.045, 0.016, 0.07), 0xe0902f, 0, 0.33, 0.2], ...[-1, 1].flatMap(s => [[C(0.009, 0.009, 0.08, 5), 0xe0902f, s * 0.05, 0.04, 0], [B(0.05, 0.008, 0.07), 0xe0902f, s * 0.05, 0.004, 0.015], [ball(0.012), 0x16181a, s * 0.045, 0.36, 0.16], [ball(0.1).scale(0.25, 0.55, 1.1), small ? 0xd9bf58 : 0x5f4c3a, s * 0.1, 0.18, -0.02]])]); g.scale.setScalar(small ? 0.55 : 1.25); return g; };
// A sail to go on a bike: a mast behind the bars, a boom, and cloth that fills. fill(k).
export function sail() {
  const g = new THREE.Group(), cloth = new THREE.PlaneGeometry(1, 1, 8, 10), p = cloth.attributes.position, base = p.array.slice(), m = new THREE.Mesh(cloth, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), col = []; for (let i = 0; i < p.count; i++) { const v = base[i * 3 + 1] + 0.5, c = new THREE.Color(Math.floor(v * 5) % 2 ? 0xf3ead6 : 0xd9543a); col.push(c.r, c.g, c.b); } cloth.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); m.castShadow = true;
  g.add(solid([[C(0.022, 0.028, 3.3, 8), 0xd9b27a, 0, 2.2, 0.36], [C(0.016, 0.016, 2.5, 8).rotateZ(PI / 2), 0xd9b27a, 0, 1.93, 0.4], [B(0.12, 0.03, 0.02), 0xc8402f, 0.06, 3.86, 0.36]]), m);
  g.fill = k => { for (let i = 0; i < p.count; i++) { const u = base[i * 3], v = base[i * 3 + 1] + 0.5, w = 2.4 * (1 - 0.62 * v); p.setXYZ(i, u * w, 1.95 + v * 1.8, 0.42 + 0.62 * k * (1 - 4 * u * u) * Math.sin(PI * (0.12 + 0.76 * v)) + 0.03 * Math.sin(u * 9 + v * 7)); } p.needsUpdate = true; cloth.computeVertexNormals(); }; g.fill(0); return g;
}
