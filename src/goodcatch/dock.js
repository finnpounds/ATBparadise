// The dock (Finn, 2026-12-31: "juggling somewhere"): boards out over the lake, where Desta teaches you to juggle. Everything that stands still is one mesh; the rowing boat rocks.
//
//   const D = createDock(scene, water)   D.at, D.local, D.floor, D.free as treehouse.js has them; D.frame(t) the boat and the lanterns
import * as THREE from 'three';

const WIDE = 2.3, LONG = 8.6, OVER = 0.72;        // metres; how high the boards are over the water
const WOOD = [0x9a7a57, 0xab8b66, 0x85684a, 0xa28160], DARK = 0x5d4632;

export function createDock(scene, water) {
  const M = new THREE.Matrix4().makeRotationY(-0.1).setPosition(10.4, water + OVER, 34.2), inv = M.clone().invert(), v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  let nth = 0;
  const list = () => ({ pos: [], nor: [], col: [] }), wood = list(), boat = list(), glow = list();
  const add = (L, on, w, h, d, color, X, Y, Z, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed().applyMatrix4(m.compose(new THREE.Vector3(X, Y, Z), q.setFromEuler(e.set(rx, ry, rz)), one)); if (on) g.applyMatrix4(on);
    c.set(color).multiplyScalar(0.88 + 0.24 * Math.abs(Math.sin(++nth * 2.7)));
    L.pos.push(...g.attributes.position.array); L.nor.push(...g.attributes.normal.array); for (let i = 0; i < 36; i++) L.col.push(c.r, c.g, c.b);
  };
  const mesh = (L, mat) => { const g = new THREE.BufferGeometry(); for (const [id, a] of [['position', L.pos], ['normal', L.nor], ['color', L.col]]) g.setAttribute(id, new THREE.Float32BufferAttribute(a, 3)); const o = new THREE.Mesh(g, mat); scene.add(o); return o; };
  for (let z = -2.4, i = 0; z < LONG; z += 0.2, i++) add(wood, M, WIDE + 0.1 * Math.sin(i * 2.3), 0.05, 0.185, WOOD[i * 3 % 4], 0.03 * Math.sin(i * 1.7), -0.025 + 0.006 * Math.sin(i * 5), z, 0, 0.012 * Math.sin(i * 3));
  for (const x of [-0.85, 0.85]) add(wood, M, 0.13, 0.16, LONG + 2.2, DARK, x, -0.13, LONG / 2 - 1.2);
  const POSTS = [0.6, 3.2, 5.8, 8.3];
  for (const z of POSTS) for (const s of [-1, 1]) add(wood, M, 0.15, 2.9 + (z > 8 ? 0.35 : 0), 0.15, DARK, s * 1.2, -0.95 + (z > 8 ? 0.17 : 0), z, 0, 0.3 * s, 0.015 * s);
  // A box to sit on with a towel over it, and lanterns on the two last posts and the first.
  add(wood, M, 0.62, 0.4, 0.42, WOOD[1], -0.72, 0.2, 7.5, 0, 0.2); add(wood, M, 0.4, 0.02, 0.46, 0xc9573a, -0.72, 0.415, 7.5, 0, 0.2); add(wood, M, 0.4, 0.3, 0.015, 0xc9573a, -0.68, 0.27, 7.27, 0, 0.2);
  for (const [x, z, y] of [[-1.2, 8.3, 0.86], [1.2, 8.3, 0.86], [1.2, 3.2, 0.68]]) { add(glow, M, 0.1, 0.13, 0.1, 0xffc070, x, y, z); add(wood, M, 0.14, 0.02, 0.14, DARK, x, y + 0.08, z); }
  // The boat: two sides that come together, a floor, two seats, an oar along it.
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -1.35 + i * 0.54, w = 0.56 * Math.sin(Math.PI * (0.2 + 0.72 * (1 - i / 6))), w2 = 0.56 * Math.sin(Math.PI * (0.2 + 0.72 * (1 - (i + 1) / 6))); for (const [y, o, k] of [[0.02, 0.8, 0xb8513a], [0.17, 0.95, 0xe9dcc0]]) add(boat, null, 0.03, 0.17, 0.57, k, s * (w + w2) / 2 * o, y, z + 0.27, 0, Math.atan2(s * (w2 - w) * o, 0.54), s * -0.2); }
  add(boat, null, 0.7, 0.03, 2.5, WOOD[2], 0, -0.05, 0.05); add(boat, null, 0.62, 0.17, 0.03, 0xe9dcc0, 0, 0.13, -1.35); add(boat, null, 0.98, 0.03, 0.24, WOOD[1], 0, 0.16, -0.5); add(boat, null, 0.86, 0.03, 0.24, WOOD[1], 0, 0.16, 0.6); add(boat, null, 0.045, 0.045, 2.3, WOOD[1], 0.2, 0.22, 0.1, 0.02, 0.1);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), o = mesh(wood, mat), b = mesh(boat, mat), lamp = mesh(glow, new THREE.MeshBasicMaterial({ vertexColors: true }));
  for (const x of [o, b]) x.castShadow = x.receiveShadow = true;
  const at = (x, z) => v.set(x, 0, z).applyMatrix4(M).toArray(), local = (x, z) => { v.set(x, M.elements[13], z).applyMatrix4(inv); return [v.x, v.z]; }, floor = () => M.elements[13];
  const [bx, , bz] = at(2.25, 5.1);
  function frame(t) { b.position.set(bx, water + 0.1 + 0.025 * Math.sin(t * 0.9), bz); b.rotation.set(0.018 * Math.sin(t * 0.8), -0.16 + 0.03 * Math.sin(t * 0.31), 0.045 * Math.sin(t * 1.05)); lamp.material.color.setScalar(3.4 + 0.15 * Math.sin(t * 2.1)); }
  frame(0);
  const free = (x, z) => { const [a, c] = local(x, z); return Math.abs(a) < 0.95 && c > -1.8 && c < LONG - 0.35 && !(a < -0.25 && c > 7); };
  return { at, local, floor, free, frame };
}
