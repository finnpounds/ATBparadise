// His room, for the story Second Best Day Ever: one small set built here, the room, its porch and the garden to the street, and what every
// scene in it needs (openHome): the laptop and the typing, the cast, the beer, the controller. room.js plays chapters one and two in it, and later
// chapters open it over the world, which waits (outdoors.js D.home). Drawn on a canvas of its own (props.js openSet); loads no world.
// The room is x -2.4 to 2.4, z -2 to 2: the window and desk are in the north wall (-z), the bed is west, the door and porch east (+x).
import * as THREE from 'three';
import { STOCK, normalise } from '../catalogue.js';
import { tuneFor } from '../tune.js';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { buildStand } from '../itemMesh.js';
import { START, START_LOOK } from '../apparel.js';
import { createBike } from '../physics.js';
import { kenModel } from '../kenMesh.js';
import { person, live, act } from '../peopleMesh.js';
import { lostGlove } from './glove.js';
import { ease } from './stage.js';
import { B, C, solid, dice, openSet, createArm, createDama, theCat, chickadee, desk, chair, windowFrame, coffeePot, mug, steam, laptop, controller, holdController, can, gate, hedge, fence, tree, broom, meow, bloop, squeak } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k;
export const FLOOR = 0.12;   // the porch's boards over the garden
export const HIS_BIKE = normalise({ ...STOCK, pedals: 'oneup-aluminum-purple', grips: 'odi-mushroom-red' });   // the last two came out of a drawer
export const HIS = { kit: START, look: START_LOOK };
const still = { height: () => 0, surfaceAt: () => 'gravel', blocked: () => false };

export function bikeOf(build, o = {}) {
  const m = fine(!o.lite, () => buildBike(build, { rider: false, ...o })), b = createBike(0, 0, 0, still, tuneFor(build));
  m.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; });
  return { m, b, pose(x, y, z, heading, pedalling = false, dt = 0) { Object.assign(b, { x, y, z, heading }); poseBike(m, b, pedalling, dt); } };
}

const HIS_DOOR = 0.62;   // the middle of his friend's door, in the wall behind the desk's chair
// The set. winter: the ground white, the trees bare. night: the sky dark. windows: what the houses over the street show (0x7be08a: everybody's playing; null: dark).
function build(scene, season, night, windows, clear = false) {
  const winter = season === 'winter', thaw = season === 'thaw', spring = season === 'spring', fall1 = !winter && !thaw && !spring;
  const wall = winter ? 0xd9d3c6 : 0xe8dcc4, side = 0xb9c4bd, floor = 0x9c6b42, out = [], r = dice(11), G = new THREE.Group();
  scene.add(G);
  const w = (x0, x1, y0, y1, z0, z1, c = wall) => out.push([B(x1 - x0, y1 - y0, z1 - z0), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  // Boards, walls with the window's and the door's holes, ceiling, skirting; siding outside.
  for (let i = 0; i < 24; i++) out.push([B(4.8, 0.04, 0.163), new THREE.Color(floor).multiplyScalar(0.88 + 0.2 * r()).getHex(), 0, -0.02, -1.917 + i * 0.1667]);
  w(-2.5, -1.6, 0, 2.5, -2.1, -2); w(-0.2, 2.5, 0, 2.5, -2.1, -2); w(-1.6, -0.2, 0, 0.95, -2.1, -2); w(-1.6, -0.2, 2.05, 2.5, -2.1, -2);
  w(2.4, 2.5, 0, 2.5, -2, 0.12); w(2.4, 2.5, 0, 2.5, 1.02, 2); w(2.4, 2.5, 2.05, 2.5, 0.12, 1.02);
  w(-2.5, -2.4, 0, 2.5, -2, 2); w(-2.5, 2.5, 0, 2.5, 2, 2.1); w(-2.6, 2.6, 2.5, 2.6, -2.2, 2.2, 0xf1ebdd);
  for (const [x0, x1, z0, z1] of [[-2.4, 2.4, -2, -1.985], [-2.4, -2.385, -2, 2], [2.385, 2.4, -2, 0.05], [2.385, 2.4, 1.09, 2]]) w(x0, x1, 0, 0.09, z0, z1, 0xf4eedf);
  for (let y = 0; y < 13; y++) { const c = y % 2 ? side : 0xb0bcb5, a = y * 0.2; w(2.5, 2.515 + (y % 2) * 0.006, a, a + 0.2, -2.1, 0.05, c); w(2.5, 2.515 + (y % 2) * 0.006, a, a + 0.2, 1.09, 2.1, c); if (a > 2) w(2.5, 2.52, a, a + 0.2, 0.05, 1.09, c); }
  for (const z of [0.085, 1.055]) w(2.37, 2.54, 0, 2.1, z - 0.035, z + 0.035, 0xf4eedf);
  w(2.37, 2.54, 2.05, 2.12, 0.05, 1.09, 0xf4eedf);
  // The roof, seen from the gate: a slope to the street over the porch.
  out.push([B(3.6, 0.09, 5.2), 0x5b5e63, 0.9, 3.33, 0, 0, 0, -0.42], [B(3.6, 0.09, 5.2), 0x5b5e63, -2.3, 3.33, 0, 0, 0, 0.42], [B(2.35, 0.07, 5.2), 0x5b5e63, 3.7, 2.38, 0, 0, 0, -0.12], [B(0.1, 0.16, 5.2), 0xf4eedf, 4.86, 2.2, 0]);
  // The door, standing open into the room; in winter it is shut.
  if (winter) out.push([B(0.045, 2.04, 0.9), 0x3f6b5c, 2.45, 1.02, 0.57], [B(0.05, 0.7, 0.62), 0x365d50, 2.45, 0.5, 0.57], [B(0.05, 0.62, 0.62), 0x365d50, 2.45, 1.5, 0.57], [new THREE.IcosahedronGeometry(0.028, 1), 0xc9a24a, 2.4, 1.0, 0.21]);
  else out.push([B(0.045, 2.02, 0.88), 0x3f6b5c, 1.965, 1.01, 1.1, 0, 1.44, 0], [new THREE.IcosahedronGeometry(0.028, 1), 0xc9a24a, 1.62, 1.0, 1.1]);
  // The porch: boards, posts, a rail each side of the steps, two steps down to the path.
  for (let i = 0; i < 15; i++) out.push([B(0.142, 0.05, 4.4), new THREE.Color(0x8d8478).multiplyScalar(0.9 + 0.16 * r()).getHex(), 2.58 + i * 0.147, FLOOR - 0.025 - 0.0, 0]);
  w(2.5, 4.7, 0, FLOOR - 0.05, -2.2, 2.2, 0x6d655a);
  for (const z of [-2.1, -0.05, 1.15, 2.1]) w(4.58, 4.68, FLOOR, 2.25, z - 0.05, z + 0.05, 0xf4eedf);
  for (const [a, b] of [[-2.1, -0.05], [1.15, 2.1]]) { w(4.6, 4.66, FLOOR + 0.78, FLOOR + 0.84, a, b, 0xf4eedf); w(4.61, 4.65, FLOOR + 0.1, FLOOR + 0.15, a, b, 0xf4eedf); for (let z = a + 0.14; z < b - 0.05; z += 0.13) w(4.62, 4.64, FLOOR + 0.12, FLOOR + 0.8, z - 0.012, z + 0.012, 0xf4eedf); }
  out.push([B(0.34, 0.06, 1.1), 0x8d8478, 4.86, 0.03, 0.55]);
  // The way into the rest of the house, where his friend has the other room: its frame, and dark behind it when it's open.
  w(HIS_DOOR - 0.5, HIS_DOOR - 0.42, 0, 2.1, 1.965, 2, 0xf4eedf); w(HIS_DOOR + 0.42, HIS_DOOR + 0.5, 0, 2.1, 1.965, 2, 0xf4eedf); w(HIS_DOOR - 0.5, HIS_DOOR + 0.5, 2.04, 2.12, 1.965, 2, 0xf4eedf);
  w(HIS_DOOR - 0.42, HIS_DOOR + 0.42, 0, 2.04, 1.99, 2, 0x4a4038);
  // Bed, rug, shelf of books, a picture.
  w(-2.36, -1.42, 0.12, 0.3, -0.15, 1.95, 0x8a5a36); w(-2.36, -1.42, 0.0, 0.82, 1.92, 1.98, 0x8a5a36); w(-2.33, -1.45, 0.3, 0.46, -0.1, 1.9, 0xf0ebe0);
  out.push([B(0.98, 0.1, 1.35), 0x4d6f8f, -1.89, 0.47, 0.5, 0.02, 0, 0.02], [B(1.0, 0.105, 0.2), 0xe9e2d2, -1.89, 0.475, 1.13, 0.02, 0, 0.02], [B(0.6, 0.12, 0.36), 0xf7f3ea, -1.89, 0.52, 1.66, -0.12, 0, 0]);
  out.push([B(1.9, 0.012, 1.3), 0x9c4a3a, 0.55, 0.006, 0.55], [B(1.7, 0.014, 1.1), 0xd9b98a, 0.55, 0.006, 0.55], [B(1.6, 0.016, 1.0), 0x9c4a3a, 0.55, 0.006, 0.55]);
  w(-2.4, -2.2, 1.5, 1.53, -1.6, -0.4, 0x8a5a36);
  for (let z = -1.55, i = 0; z < -0.55; i++) { const t = 0.022 + 0.025 * r(), h = 0.17 + 0.09 * r(); w(-2.37, -2.23, 1.53, 1.53 + h, z, z + t, [0x3f6b5c, 0xb8553a, 0xe3b23c, 0x2f4f6f, 0xd8cdb8, 0x6b4a6b][Math.floor(r() * 6)]); z += t + 0.003; }
  out.push([B(0.02, 0.5, 0.66), 0x4b3526, -2.385, 1.45, 0.75], [B(0.022, 0.43, 0.59), 0x9cc3d8, -2.382, 1.45, 0.75], [B(0.024, 0.16, 0.59), 0x7a9c5a, -2.381, 1.31, 0.75], [new THREE.ConeGeometry(0.16, 0.2, 4).rotateY(0.78).scale(0.05, 1, 1), 0x6c7f9c, -2.37, 1.46, 0.82]);
  // Outside: the ground, the path, the street and its far side.
  const grass = winter ? 0xe9eef5 : thaw ? 0x8d8763 : spring ? 0x86a24b : 0x8f8a45, path = winter ? 0xdfe5ee : thaw ? 0x8f8069 : 0xc0ad8c, road = winter ? 0xb9c0ca : thaw ? 0x4d5055 : 0x5e6064;
  out.push([B(70, 0.1, 150), grass, -25, -0.13, 0], [B(5.3, 0.012, 1.15), path, 7.3, -0.073, 0.55], [B(1.6, 0.05, 150), winter ? 0xeef2f8 : 0xb6b0a4, 10.2, -0.08, 0], [B(6.4, 0.04, 150), road, 14.2, -0.12, 0], [B(40, 0.1, 150), grass, 37.4, -0.13, 0]);
  if (!winter) for (let i = -18; i < 19; i++) out.push([B(0.12, 0.012, 1.7), 0xe3c35a, 14.2, -0.098, i * 4]);
  // Over the street, triple-deckers (Finn, 2026-12-24: "Somerville, Cambridge, which is, the triple-deckers are awesome"): three floors, a porch to each, a bay beside them, a flat roof with a good cornice.
  for (const [z, c, trim] of [[-13, 0xb5654a, 0xf4eedf], [-2.5, 0xd6c9a8, 0x5f7480], [9, 0x7d95a3, 0xf4eedf]]) {
    const h = 8.7, F3 = [0.35, 3.1, 5.85], glass = winter && !night ? 0xf2c36b : 0x5f7480, dark = new THREE.Color(c).multiplyScalar(0.93).getHex();
    w(20, 29, 0, h, z - 3.3, z + 3.3, c); for (let y = 0.5; y < h; y += 0.5) w(19.985, 20, y, y + 0.05, z - 3.3, z + 3.3, dark);
    w(19.35, 20, 0, h, z + 0.75, z + 2.75, c); w(18.3, 29.2, h, h + 0.16, z - 3.5, z + 3.5, trim); w(18.45, 29, h - 0.22, h, z - 3.35, z + 3.35, trim);
    for (const y of F3) {
      w(18.5, 20, y - 0.16, y, z - 3.25, z + 0.55, 0x8d8478); w(18.46, 18.52, y - 0.2, y + 0.02, z - 3.27, z + 0.57, trim);
      w(18.52, 18.58, y + 0.86, y + 0.92, z - 3.2, z + 0.5, trim); w(18.52, 18.58, y + 0.1, y + 0.15, z - 3.2, z + 0.5, trim); for (let q = z - 3.05; q < z + 0.45; q += 0.22) w(18.54, 18.56, y + 0.12, y + 0.88, q - 0.02, q + 0.02, trim);
      w(19.96, 20, y, y + 2.05, z - 0.75, z + 0.1, 0x4b3a30); w(19.94, 20, y + 0.75, y + 2, z - 2.7, z - 1.4, trim); w(19.92, 20, y + 0.82, y + 1.93, z - 2.62, z - 1.48, glass);
      w(19.33, 19.4, y + 0.6, y + 2.1, z + 1.0, z + 2.5, trim); w(19.31, 19.4, y + 0.68, y + 2.02, z + 1.08, z + 2.42, glass);
    }
    for (const q of [-3.15, -1.3, 0.45]) w(18.5, 18.64, 0, h - 0.2, z + q - 0.07, z + q + 0.07, trim);
    out.push([B(0.7, 0.3, 1.1), 0x8d8478, 18.2, 0.02, z - 0.35]);
    if (winter) w(18.35, 29.1, h + 0.16, h + 0.3, z - 3.4, z + 3.4, 0xf2f5fa);
  }
  for (const [x, z, s, h] of [[-34, -92, 40, 11], [14, -104, 46, 15], [66, -66, 38, 13], [92, 12, 44, 16], [70, 62, 36, 11]]) out.push([new THREE.IcosahedronGeometry(1, 2).scale(s, h, s), winter ? 0xcdd6e2 : thaw ? 0x8d918c : spring ? [0x8aa865, 0x7f9f66, 0x93ad6c][Math.abs(x) % 3] : [0xb58a55, 0xa3945a, 0xb97f50][Math.abs(x) % 3], x, -2, z]);
  const set = solid(out); G.add(set);
  const glow = new THREE.MeshBasicMaterial({ color: windows ?? 0x20262c }), lit = [];
  if (night) for (const z of [-13, -2.5, 9]) for (const y of [0.35, 3.1, 5.85]) for (const [x, q, wide] of [[19.91, -2.05, 1.14], [19.3, 1.75, 1.34]]) { const m = new THREE.Mesh(B(0.02, 1.2, wide), glow); m.position.set(x, y + 1.37, z + q); G.add(m); lit.push(m); }
  const place = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); G.add(o); return o; };
  place(windowFrame(), -0.9, 1.5, -2.03); place(desk(), -0.9, 0, -1.67); const seat = place(chair(), fall1 ? -1.28 : -0.9, 0, fall1 ? -1.2 : -1.0, fall1 ? 0.6 : 0);
  place(broom(), 2.62, FLOOR, 1.32, 1.57).rotation.z = 0.1;
  const g = gate(); place(g.root, 9.1, -0.08, 0.55, -Math.PI / 2);
  for (const s of [-1, 1]) { place(hedge({ len: 6, seed: 3 + s, color: winter ? 0x55663f : 0x4c6b34 }), 9.1, -0.08, 0.55 + s * 3.85, Math.PI / 2); if (winter) place(solid([[B(5.9, 0.06, 0.62), 0xf4f7fb]]), 9.1, 1.06, 0.55 + s * 3.85, Math.PI / 2); }
  // Trees round about, and outside the window the one with the feeder branch.
  const tones = spring ? [0xa9c653, 0xbfd066, 0x93b84e, 0xf0c3cf] : [0xd98a2b, 0xc25a28, 0xe2ac3a, 0xb2452a];
  [[7.2, -4.2, 5.4], [6.5, 5.6, 6.2], [17.9, -7.5, 7], [18.1, 3.4, 6.4], [12, 14, 7.5], [-5, -9, 7.4], [1.8, -8.4, 6], [-9, -15, 8.4], [5, -17, 8], [17.8, 13, 7], [-14, -24, 9], [-3, -28, 9], [9, -30, 10], [-22, -34, 10], [17, -26, 9]].forEach(([x, z, h], i) => place(tree({ h, seed: 20 + i, leaves: winter || thaw ? 0 : spring ? 0.5 : 0.72, snow: winter, color: tones[i % 4] }), x, -0.1, z, i));
  if (winter) place(solid([[7.2, -4.2, 5.4], [6.5, 5.6, 6.2], [-5, -9, 7.4], [1.8, -8.4, 6], [-9, -15, 8.4], [5, -17, 8], [-2.6, -4.6, 5]].map(([x, z, h]) => [new THREE.IcosahedronGeometry(1, 2).scale(0.13 * h, 0.034 * h, 0.13 * h), 0xf6f9fd, x, -0.1, z])), 0, 0, 0);   // snow banked round the trunks
  place(tree({ h: 4.2, seed: 5, leaves: winter || thaw ? 0 : 0.5, snow: winter, color: spring ? 0xbfd066 : 0xe2ac3a }), -2.6, -0.1, -4.6);
  // Leaves on the grass, or snow in the air.
  let fall = null;
  if (thaw) {
    // What's left of the snow, in the shade and along the road; water in the ruts; and the eaves letting go of theirs, a drop at a time (drip: when one lands).
    place(solid([[-4.5, -7, 1.5], [-1.2, -5.6, 0.8], [1.6, -8.2, 1.2], [-8, -14, 2.6], [4.6, -16, 2], [6.3, -4.6, 1.1], [6.8, 4.9, 1.4], [8.4, 2.4, 0.8], [10.1, -9, 1.6], [10.1, 7, 1.8], [18, -5, 1.4], [18.1, 5.5, 1.7], [-14, -26, 4], [2, -30, 4.4], [-24, -38, 6]].flatMap(([x, z, q], i) => [[new THREE.IcosahedronGeometry(1, 2).scale(q, 0.09 + 0.02 * q, q * 0.62), 0xe7ebef, x, -0.1, z, 0, i, 0], [new THREE.IcosahedronGeometry(1, 2).scale(q * 0.6, 0.07, q * 0.5), 0xdde2e8, x + q * 0.7, -0.1, z + q * 0.3, 0, i * 2, 0]])), 0, 0, 0);
    const wet = new THREE.MeshPhongMaterial({ color: 0x8d979f, specular: 0xffffff, shininess: 90 }); for (const [x, z, q] of [[12.6, -3, 1.1], [15.5, 2.5, 1.5], [12.9, 9, 1], [8.1, 0.7, 0.35], [6.2, 0.4, 0.28]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 14).rotateX(-Math.PI / 2).scale(0.5, 1, 1.3), wet); place(m, x, x > 11 ? -0.095 : -0.062, z); }
    const n = 9, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0055, 6, 5).scale(1, 1.8, 1), new THREE.MeshBasicMaterial({ color: night ? 0x5a6a88 : 0xdfe6ec }), n), o = new THREE.Object3D(), at = Array.from({ length: n }, (_, i) => ({ x: -1.62 + 0.18 * i, t: -r() * 3, every: 1.2 + r() * 2.2 }));
    drops.frustumCulled = false; G.add(drops); let heard = null;
    fall = dt => at.forEach((d, i) => { d.t += dt; const y = 2.35 - 4.9 * Math.max(0, d.t) ** 2; if (y < 0.95) { d.t = -d.every * (0.7 + 0.6 * Math.random()); heard?.(i); } o.position.set(d.x, d.t < 0 ? 2.35 : y, -2.32); o.scale.setScalar(d.t < 0 ? Math.max(0.01, 1 + d.t / d.every) : 1); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); drops.instanceMatrix.needsUpdate = true; });
    fall.drip = f => { heard = f; };
  } else if (spring) fall = () => {};
  else if (!winter) {
    const geo = new THREE.CircleGeometry(0.055, 5).rotateX(-Math.PI / 2), m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 900), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < 900; i++) { const near = i < 500; o.position.set(near ? 5 + r() * 8 : -14 + r() * 32, -0.07, near ? -7 + r() * 15 : -16 + r() * 13); if (o.position.x < 5 && o.position.z > -2.4) o.position.z -= 6; if (Math.abs(o.position.x - 14.2) < 3.2) o.position.y = -0.09; o.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); o.scale.setScalar(0.7 + 0.8 * r()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(tones[i % 4]).multiplyScalar(0.8 + 0.4 * r())); }
    m.receiveShadow = true; G.add(m);
    // A few still coming down.
    const f = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 46), at = Array.from({ length: 46 }, () => [4.8 + r() * 11, r() * 5, -8 + r() * 15, r() * 6]);
    at.forEach((_, i) => f.setColorAt(i, c.setHex(tones[i % 4]))); f.frustumCulled = false; G.add(f);
    fall = dt => at.forEach((p, i) => { p[1] -= dt * (0.55 + 0.02 * (i % 9)); p[3] += dt * 2; if (p[1] < -0.05) p[1] = 5; o.position.set(p[0] + 0.35 * Math.sin(p[3]), p[1], p[2] + 0.3 * Math.cos(p[3] * 0.8)); o.rotation.set(p[3], p[3] * 1.3, 0.5); o.scale.setScalar(1); o.updateMatrix(); f.setMatrixAt(i, o.matrix); f.instanceMatrix.needsUpdate = true; });
  } else {
    const n = clear ? 0 : 1500, p = new Float32Array(n * 3), geo = new THREE.BufferGeometry(), c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#fffc'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < n; i++) { p[i * 3] = -7 + r() * 11; p[i * 3 + 1] = r() * 5; p[i * 3 + 2] = -2.35 - r() ** 1.5 * 12; }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 0.055, transparent: true, depthWrite: false })); m.frustumCulled = false; G.add(m);
    let t = 0;
    fall = dt => { t += dt; for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * (0.6 + (i % 7) * 0.05); p[i * 3] += dt * 0.16 * Math.sin(t * 0.9 + i); if (p[i * 3 + 1] < -0.1) p[i * 3 + 1] += 5; } geo.attributes.position.needsUpdate = true; };
    // Snow gathered on the sill outside and in the corners of the panes.
    place(solid([[B(1.36, 0.05, 0.08), 0xf6f9fd, 0, 0, 0], ...[-0.67, 0.03].map(q => [new THREE.IcosahedronGeometry(1, 2).scale(0.2, 0.045, 0.04), 0xf6f9fd, q + 0.1, 0.025, 0])]), -0.9, 0.975, -2.1);
  }
  // The sky: a gradient on a great ball.
  const ball = new THREE.SphereGeometry(180, 24, 16), P = ball.attributes.position, col = new Float32Array(P.count * 3), low = new THREE.Color(night ? 0x26324a : winter ? 0xb9c4d6 : thaw ? 0xc9ccce : spring ? 0xf4efdc : 0xffdca8), high = new THREE.Color(night ? 0x0c1220 : winter ? 0x8c9bb4 : thaw ? 0xa5abb2 : spring ? 0x62a8e6 : 0x6fa6dc), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { c.lerpColors(low, high, Math.min(1, Math.max(0, P.getY(i) / 95)) ** 0.7); c.toArray(col, i * 3); }
  ball.setAttribute('color', new THREE.BufferAttribute(col, 3));
  G.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false })));
  scene.fog = new THREE.Fog(night ? 0x26324a : winter ? 0xb9c4d6 : thaw ? 0xc9ccce : spring ? 0xe4ecec : 0xf6d9ae, winter ? 9 : thaw ? 14 : 26, winter ? 44 : thaw ? 95 : 130);
  return { G, gate: g, seat, fall, place, glow, lit };
}

// His room, ready to play a scene in. season 'fall', 'winter', 'thaw' (late March, gray and dripping) or 'spring' (the first warm day); night; windows (over the street, at night: a color, or null for dark);
// friend: the signs of who he lives with (Finn, 2026-12-24: "a guy that you live with who's your best friend"). shoes: 'in' his clogs by the front door, his boots out,
//   'out' the other way about, 'both' he's home; door: 0 shut to 1 open; lamp: his light on, under the door; note: what he has left on the window's frame.
// glove: where the lost glove lies, [x, y, z, turn], or false (glove.js). Unless told, the front left corner of the desk, between the lamp and the beer: the desk is x -1.65 to -0.15, z -1.98 to -1.36.
// clear: nothing coming down, in winter. desk: the room as it is from chapter two on, the laptop out and the bike and kendama on the wall; cast: his right arm is in one.
// Gives H: S the stage, its scene, sound and input, the light, the room's things, and the pieces every scene at the desk is made of.
export function openHome({ season = 'winter', clear = false, night = false, windows = null, desk = true, cast: broken = true, friend = {}, glove = [-1.545, 0.7412, -1.51, 0.3], how: { settings = {}, leave } }) {
  const winter = season === 'winter', set = openSet({ settings, leave, fov: 50, exposure: winter ? 1.05 : 1.15 }), { S, scene, sound, input, ticks } = set, R = build(scene, season, night, windows, clear), thaw = season === 'thaw', spring = season === 'spring';
  R.fall?.drip?.(i => { if (Math.random() < 0.5) sound.tone({ type: 'sine', freq: 1500 + 170 * i, to: 900 + 90 * i, len: 0.05, vol: 0.012 }); });
  const hemi = new THREE.HemisphereLight(night ? 0x5a6a90 : winter ? 0xc6d2ea : thaw ? 0xd4dade : 0xfff8ee, night ? 0x4a4038 : winter || thaw ? 0x8a8078 : 0xc4b29c, night ? 0.7 : winter ? 1.5 : thaw ? 1.7 : 2.3), sun = new THREE.DirectionalLight(night ? 0x8aa0d0 : winter ? 0xd5e2ff : thaw ? 0xe6eaee : spring ? 0xfff0d2 : 0xffe0b0, 3.4);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.012; sun.shadow.bias = -0.0004; scene.add(hemi, sun, sun.target);
  // The sun, from which way, on what, and how far round that its shadows reach.
  const light = (dir, at, half, k = 3.4) => { sun.position.copy(V(...dir).normalize().multiplyScalar(22)).add(V(...at)); sun.target.position.set(...at); sun.intensity = k; const c = sun.shadow.camera; c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = 50; c.updateProjectionMatrix(); };
  let t = 0;
  ticks.push(dt => { t += dt; R.fall?.(dt); });
  // Two small helpers on the stage: a prop that comes with its parts, and an arm that goes when the step does.
  S.add2 = o => { S.add(o.root); return o; };
  S.arm = o => { const a = createArm(scene, o); S.add(a.root); return a; };

  // ---------------------------------------------------------------- the friend he lives with
  const pair = (parts, x, z, turn) => { const g = new THREE.Group(); for (const q of [-1, 1]) { const o = solid(parts); o.position.set(q * 0.062, 0, q * 0.012); o.rotation.y = q * 0.07; g.add(o); } return R.place(g, x, 0, z, turn); };
  const clogs = pair([[B(0.09, 0.025, 0.27), 0x7fb52a, 0, 0.0125, 0], [new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.05, 0.075, 0.085), 0x9bd62f, 0, 0.02, 0.05], [B(0.098, 0.035, 0.12), 0x9bd62f, 0, 0.035, -0.02], [new THREE.TorusGeometry(0.047, 0.008, 5, 12, Math.PI).rotateX(-1.25), 0x7fb52a, 0, 0.05, -0.05]], 2.2, -0.22, -1.45);
  const boots = pair([[B(0.1, 0.035, 0.29), 0x2b2620, 0, 0.0175, 0], [new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.05, 0.08, 0.08), 0x7a4f2e, 0, 0.035, 0.06], [C(0.047, 0.05, 0.2, 10), 0x7a4f2e, 0, 0.13, -0.065], [C(0.053, 0.053, 0.035, 10), 0xd8cdb8, 0, 0.235, -0.065]], 2.2, -0.55, -1.6);
  const leaf = new THREE.Group(), slit = new THREE.Mesh(B(0.8, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: 0xffc97a }));
  leaf.add(solid([[B(0.82, 2.0, 0.04), 0x8f5a48, -0.41, 1.02, 0], ...[0.55, 1.45].map(y => [B(0.56, 0.7, 0.046), 0x9c6652, -0.41, y, 0]), [new THREE.IcosahedronGeometry(0.026, 1), 0xc9a24a, -0.75, 1.0, -0.045]])); R.place(leaf, HIS_DOOR + 0.41, 0, 1.975); R.place(slit, HIS_DOOR, 0.008, 1.952);
  let paper = null;
  const his = (o = {}) => {
    const { shoes = 'both', door = 0, lamp: on = false, note = null } = o;
    clogs.visible = shoes !== 'out'; boots.visible = shoes !== 'in'; leaf.rotation.y = -1.5 * door; slit.visible = on;
    paper?.removeFromParent(); paper = null;
    if (note) {
      const c = document.createElement('canvas'), x = c.getContext('2d'), words = note.split('\n'); c.width = 256; c.height = 256; x.fillStyle = '#f3dc7a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#0001'; x.fillRect(0, 0, 256, 34);
      x.fillStyle = '#27447f'; x.textAlign = 'center'; x.font = '700 42px "Marker Felt", "Comic Sans MS", "Segoe Print", cursive'; words.forEach((q, i) => { x.save(); x.translate(128, 142 + (i - (words.length - 1) / 2) * 52); x.rotate(-0.03); x.fillText(q, 0, 10, 232); x.restore(); });
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      paper = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshLambertMaterial({ map })); R.place(paper, -0.035, 1.34, -1.978); paper.rotation.set(0.04, 0, 0.05);
    }
  };
  his(friend);
  if (desk && glove) { const g = lostGlove(), [x, y, z, turn = 0] = glove; R.place(g, x, y, z, turn); }   // glove.js
  // Somebody in the room or on the porch, as D.folk has them out in the world: stands at y, looks, does.
  S.folk = (who, x, y, z, face, more = {}) => {
    const g = person(who), F = { g, want: { x, y, z, face, rest: 0, ...more }, see(p) { F.want.look = p; }, do(name, to) { act(g, name, to); }, hand(i, v) { return g.localToWorld(v.copy(g.userData.life.hands[i])); }, tick: null, step(dt) { live(g, dt, F.want); F.tick?.(dt); } };
    S.add(g); F.step(0.016); S.par((function* () { for (;;) F.step(yield); })()); return F;
  };

  // ---------------------------------------------------------------- the desk
  const top = 0.74, LAP = V(-0.93, top, -1.66);
  let lamp = null, hung = null, hook = V(0.12, 1.52, -1.95);
  if (desk) {
    lamp = new THREE.PointLight(0xffb566, 2.6, 5, 1.7); lamp.position.set(-1.42, 1.13, -1.68); lamp.castShadow = false; scene.add(lamp);
    R.place(solid([[C(0.07, 0.08, 0.02, 16), 0x2f5d50], [C(0.008, 0.008, 0.3, 8), 0x2f5d50, 0, 0.16, 0, 0, 0, -0.1], [C(0.03, 0.085, 0.1, 16), 0x2f5d50, 0.05, 0.33, 0.02, 0.35, 0, 0.3], [new THREE.SphereGeometry(0.035, 10, 8), 0xffe9bb, 0.035, 0.29, 0.03]]), -1.5, top, -1.8);
    const wallBike = bikeOf(HIS_BIKE, { lite: true }); wallBike.pose(0, 0, 0, 0); fuse(wallBike.m);
    R.place(wallBike.m, 1.33, 0.86, -1.6, Math.PI / 2);
    R.place(solid([[B(0.05, 0.05, 0.36), 0x6b4a30, 1.24, 1.61, -1.83], [B(0.12, 0.3, 0.02), 0x6b4a30, 1.24, 1.6, -1.99], [C(0.006, 0.006, 0.06, 6).rotateX(Math.PI / 2), 0xc9a24a, hook.x, hook.y + 0.035, hook.z - 0.02]]), 0, 0, 0);
    hung = kenModel(); hung.g.position.copy(hook); R.G.add(hung.g);
    // Hung by its string: over the peg, the ken down one side and the tama down the other.
    hung.ken.position.set(-0.03, -0.17, 0.004); hung.tama.position.set(0.034, -0.235, 0.004); hung.string.visible = false;
    const down = (x0, y0, x1, y1) => { const x = x1 - x0, y = y1 - y0; return [C(0.0011, 0.0011, Math.hypot(x, y), 5), 0xeeeae0, (x0 + x1) / 2, (y0 + y1) / 2, 0.004, 0, 0, Math.atan2(-x, y)]; };
    hung.g.add(solid([down(-0.006, 0.037, -0.03, -0.105), down(0.006, 0.037, 0.034, -0.206), down(-0.006, 0.037, 0, 0.042), down(0, 0.042, 0.006, 0.037)]));
    light([0.35, 0.6, -0.75], [0, 0.5, 0], 4.2, night ? 0.12 : spring ? 1.1 : 0.9);
  }
  const deskThings = () => { const l = laptop(), cup = mug(0x9c4a3a), beer = can(0x2f6fa8); S.add(l.root).position.copy(LAP); S.add(cup).position.set(-0.42, top, -1.82); S.add(beer).position.set(-1.3, top, -1.5); return { l, cup, beer }; };
  // The cast, lying on the desk by the laptop.
  const castRest = arm => arm.set(V(-0.6, top + 0.045, -1.47), V(-0.5, top + 0.04, -1.17), 0.28 + 0.04 * Math.sin(t * 0.9), 1);

  // Any key at all, any button, or a tap, is a poke at the keyboard.
  function pokes() {
    let n = 0, was = 0;
    const f = e => { if (!e.repeat && e.code !== 'Escape' && !e.metaKey && !e.ctrlKey) n++; };
    addEventListener('keydown', f); S.later(() => removeEventListener('keydown', f));
    return () => { const p = [...(navigator.getGamepads?.() ?? [])].find(q => q?.connected && q.buttons.length > 9); let on = 0; p?.buttons.forEach((b, i) => { if (b.value > 0.5 && i !== 9) on |= 1 << i; }); if (on & ~was) n++; was = on; if (input.press && input.using === 'touch') n++; const k = n; n = 0; return k; };
  }
  const TYPE = [[-0.93, 1.14, -1.13], [-0.93, 0.845, -1.72], 34];
  function* typeLine(l, arm, text, screen, send = true) {
    const poke = pokes();
    let shown = 0, due = 0, wait = 0, key = 0, press = 1, blink = 0;
    const word = () => S.btn('go', input.using === 'keys' ? 'Type. Any key.' : 'Type').replace(/<b>.*?<\/b>/, m => input.using === 'keys' ? '' : m);
    S.hint(word());
    const to = V(0, 0, 0), at = V(-0.99, top + 0.06, -1.6);
    for (; shown < text.length || press < 1;) {
      const dt = yield;
      due = Math.min(text.length, due + poke() * Math.ceil(text.length / 7)); blink += dt; wait -= dt; press += dt * 9;
      if (shown < due && wait < 0) { const c = text[shown++]; wait = c === ' ' ? 0.05 : 0.055 + Math.random() * 0.05; key = c === ' ' ? 41 : 4 + (c.charCodeAt(0) * 7) % 34; press = 0; sound.click(); }
      l.root.localToWorld(to.copy(l.keys[Math.min(key, l.keys.length - 1)])); to.y += 0.034 + 0.02 * Math.abs(Math.cos(Math.min(1, press) * Math.PI)); to.z += 0.062; to.x -= 0.01;
      at.lerp(to, Math.min(1, dt * 24)); arm.point(at, V(at.x - 0.13, top + 0.07, at.z + 0.28));
      if (due >= text.length) S.hint();   // not before: whoever stops short of it was left with no word of what to do
      l.screen.draw({ ...screen, typing: text.slice(0, shown), cursor: blink % 1 < 0.6 });
    }
    S.hint();
    if (!send) return;
    yield* S.wait(0.25);
    yield* S.press('Send it');
    sound.clack(0.7, 0.5);
  }
  // The controller, picked up as well as it can be, and on the last press the screen fills the view: to black.
  function* pickUp(l, arm, cast, screen = { lines: [], square: 2 }) {
    // The controller, held as well as it can be.
    const padd = S.add(controller()); padd.position.set(-0.93, top + 0.13, -1.36); padd.rotation.x = 0.55;
    l.screen.draw(screen);
    const from = -0.25; let up = 0, fumble = 0;
    const grips = () => { const k = ease(up), y = lerp(from, 0, k), sl = 0.012 * Math.sin(fumble * 9) * Math.max(0, 1 - fumble); padd.position.set(-0.93 + sl, top + 0.16 + y, -1.3); padd.rotation.set(0.6, 0.12 * Math.sin(fumble * 7) * Math.max(0, 1 - fumble), 0.22 * Math.max(0, 1 - fumble) + 0.05);
      holdController(padd, arm, cast); };
    S.par((function* () { for (; ;) { const dt = yield; up = Math.min(1, up + dt * 1.2); if (up >= 1) fumble += dt * 0.6; grips(); } })());
    grips();
    yield* S.shot([[-0.95, 1.2, -1.02], [-0.9, 1.0, -1.85], 42], [[-0.93, 1.2, -0.98], [-0.93, 0.86, -1.6], 44], 1.2);
    yield* S.wait(1.6);
    yield* S.press('Play');
    yield* S.shot([[-0.93, 1.2, -0.98], [-0.93, 0.86, -1.6], 44], [[-0.93, 0.868, -1.735], [-0.93, 0.862, -1.79], 44], 2.2);
    S.dark = 1;
  }
  // The whole of it, as nearly every chapter has it: at the desk, he types a line, sends it, waits, and it's done. lines: what is on the screen already;
  // first: a line he types and then takes back before the real one; wait: how long it thinks; play: he picks the controller up at the end, to black.
  function* prompt(text, { lines = [], first = null, wait = 3, play = true, screen } = {}) {
    const { l } = deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: broken }); let resting = true, busy = 0, waiting = false;
    const all = [...lines, text].slice(-4);
    S.par((function* () { for (; ;) { const dt = yield; if (resting) castRest(cast); if (waiting) { busy += dt; l.screen.draw({ lines: all, busy }); } } })());
    l.screen.draw({ lines, typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; const a = S.par(S.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], TYPE, 2.2)); yield* S.fade(0, 0.8); yield* S.join(a);
    if (first) {
      yield* typeLine(l, arm, first, { lines }, false); yield* S.wait(1.6);
      for (let n = first.length, q = 0; n > 0;) { q += yield; if (q > 0.035) { q = 0; n--; if (n % 3 === 0) sound.click(); l.screen.draw({ lines, typing: first.slice(0, n) }); } }
      yield* S.wait(0.7);
    }
    yield* typeLine(l, arm, text, { lines });
    waiting = true; arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    yield* S.shot(TYPE, [[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42], Math.max(1.2, wait));
    waiting = false; bloop(sound); l.screen.draw({ lines: all, done: true }); yield* S.wait(1.1);
    if (play) { resting = false; yield* pickUp(l, arm, cast, screen); }
    return { l, arm, cast };
  }
  return { S, set, scene, sound, input, R, V, his, lerp, ease, top, LAP, TYPE, winter, light, lamp, hung, hook, sun, hemi, deskThings, castRest, typeLine, pickUp, prompt, bikeOf, get t() { return t; },
    // Plays the steps and takes the room away again.
    run: (steps, from, each) => set.run(steps, from, each) };
}
