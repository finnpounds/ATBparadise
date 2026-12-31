// The stall lord's treehouse (Finn, 2026-12-31: a "precariously perched treehouse", an epic view): a deck and a crooked hut hung off one side of a leaning tree at
// the water's edge, and a plank out over the lake. Everything that stands still is one mesh. The tree is the last of park.js's trees.
//
//   const T = createTreehouse(scene, y)   T.at(x, z) a spot on the deck as [x, y, z]; T.floor(x, z) how high the boards are there
//   T.local(x, z) the other way; T.free(x, z) may you stand there
//   T.frame(t, on)                         the bulbs breathing; on: how far somebody stands out on the plank, which gives
import * as THREE from 'three';

export const TRUNK = [-4, 29.4, 26];              // x, z, height
const UP = 7.4, PLANK = [0.5, 2.0, 6.2];           // the deck over the ground at the trunk; the plank: its middle, where it begins and ends (deck's own metres, z out over the water)
const DARK = 0x6b4c31, WOOD = [0x9b7247, 0xb08754, 0x86613c, 0xa67c4b], ROOF = [0x55716b, 0x4a645f, 0x617d74];

export function createTreehouse(scene, y) {
  const M = new THREE.Matrix4().compose(new THREE.Vector3(TRUNK[0] + 0.2, y(TRUNK[0], TRUNK[1]) + UP, TRUNK[1] + 4.1), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.025, 0, 0.035)), new THREE.Vector3(1, 1, 1));
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  // Each board a little lighter or darker than the last.
  let nth = 0;
  const add = (list, w, h, d, color, X, Y, Z, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed().applyMatrix4(m.compose(new THREE.Vector3(X, Y, Z), q.setFromEuler(e.set(rx, ry, rz)), one)).applyMatrix4(M);
    c.set(color).multiplyScalar(0.9 + 0.2 * Math.abs(Math.sin(++nth * 2.7)));
    list.pos.push(...g.attributes.position.array); list.nor.push(...g.attributes.normal.array); for (let i = 0; i < 36; i++) list.col.push(c.r, c.g, c.b);
  };
  const mesh = (list, mat) => { const g = new THREE.BufferGeometry(); for (const [id, a] of [['position', list.pos], ['normal', list.nor], ['color', list.col]]) g.setAttribute(id, new THREE.Float32BufferAttribute(a, 3)); const o = new THREE.Mesh(g, mat); scene.add(o); return o; };
  const wood = { pos, nor, col }, glow = { pos: [], nor: [], col: [] }, box = (...a) => add(wood, ...a);

  // The deck: boards, two beams, struts down to the trunk, and one more that somebody added later.
  for (let i = 0; i < 20; i++) box(0.235, 0.06, 5.1 + 0.35 * Math.sin(i * 2.3), WOOD[i % 4], -2.45 + i * 0.25, -0.03 + 0.008 * Math.sin(i * 5), -0.15 + 0.1 * Math.sin(i), 0, 0.012 * Math.sin(i * 3));
  for (const z of [-1.9, 1.7]) box(5.2, 0.2, 0.16, DARK, 0, -0.17, z);
  for (const x of [-1.7, 1.7]) { box(0.16, 0.18, 5.2, DARK, x, -0.34, -0.2); box(0.14, 4.6, 0.14, DARK, x * 0.72, -2.15, -1.05, 0.86, 0, x * 0.06); }
  box(0.1, 3.4, 0.1, WOOD[1], 0.5, -1.7, -1.4, 0.72, 0, 0.1);
  // The hut: upright boards, a door toward the water, a round-shouldered roof that sags.
  const X0 = -1.15, Z0 = -1.35;
  for (let i = 0; i < 11; i++) { const x = X0 - 1.14 + i * 0.227, h = 2 + 0.1 * Math.sin(i * 1.7); if (i < 5 || i > 8) box(0.22, h, 0.05, WOOD[i * 3 % 4], x, h / 2, Z0 + 1.05); else box(0.22, 0.32, 0.05, WOOD[i % 4], x, 1.88, Z0 + 1.05); box(0.22, h, 0.05, WOOD[i % 4], x, h / 2, Z0 - 1.05); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) if (s > 0 && i > 2 && i < 6) { box(0.05, 0.85, 0.22, WOOD[i % 4], X0 + 1.27, 0.42, Z0 - 0.9 + i * 0.225); box(0.05, 0.5, 0.22, WOOD[i % 4], X0 + 1.27, 1.75, Z0 - 0.9 + i * 0.225); } else box(0.05, 2, 0.22, WOOD[i * 5 % 4], X0 + s * 1.27, 1, Z0 - 0.9 + i * 0.225);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(0.52, 0.05, 2.7, ROOF[i % 3], X0 + s * (0.1 + i % 4 * 0.42), 2.95 - i % 4 * 0.27 + 0.02 * Math.sin(i * 4), Z0, 0, 0.02 * Math.sin(i * 7), -s * 0.57);
  // Rails with gaps in them, the pole the bulbs run to, a crate, the ladder.
  for (const [x, z] of [[-2.45, 2.3], [-1.3, 2.35], [-0.15, 2.3], [2.35, 2.3], [2.4, 0.6], [2.4, -1.4], [-2.5, 0.3]]) box(0.07, 1, 0.07, DARK, x, 0.5, z, 0, 0, 0.04 * Math.sin(x * 9 + z));
  box(2.4, 0.06, 0.08, WOOD[1], -1.3, 1, 2.33, 0, 0, 0.02); box(0.08, 0.06, 2.1, WOOD[0], -2.48, 0.98, 1.3); box(0.08, 0.06, 3.7, WOOD[1], 2.38, 1, 0.45, 0.02); box(0.08, 0.05, 1.7, WOOD[2], 2.38, 0.55, 1.45, -0.03);
  box(0.07, 2.7, 0.07, DARK, 2.3, 1.35, 2.2, 0, 0, 0.03);
  box(0.5, 0.36, 0.36, WOOD[3], 2.0, 0.18, -0.5, 0, 0.3);
  for (let i = 0; i < 18; i++) box(0.07, 0.05, 0.6, WOOD[i % 4], 2.62 + i * 0.03, -0.35 - i * 0.42, -0.2 + 0.02 * Math.sin(i * 5));
  for (const z of [-0.5, 0.1]) box(0.04, 8, 0.04, 0xd9c8a0, 2.88, -3.8, z, 0, 0, 0.075);
  // Lamplight inside, seen through the door and the window.
  add(glow, 2.3, 1.75, 0.02, 0xffb45e, X0, 0.95, Z0 - 0.98); add(glow, 2.4, 0.02, 1.9, 0xb06a2c, X0, 0.03, Z0);
  const o = mesh(wood, new THREE.MeshLambertMaterial({ vertexColors: true })); o.castShadow = o.receiveShadow = true;
  const lamp = mesh(glow, new THREE.MeshBasicMaterial({ vertexColors: true }));

  const [px, z0, z1] = PLANK, board = { pos: [], nor: [], col: [] };
  add(board, 0.42, 0.055, z1 - z0 + 1.2, WOOD[1], 0, 0, 0);
  const plank = mesh(board, o.material); plank.castShadow = plank.receiveShadow = true;
  // The board is made about its own end on the deck, so that it can dip about there.
  { const back = M.clone().invert(); plank.geometry.applyMatrix4(back).translate(0, 0.03, (z1 - z0 + 1.2) / 2); }
  plank.matrixAutoUpdate = false; plank.frustumCulled = false;
  const N = 15, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial(), N);
  for (let i = 0; i < N; i++) { const t = i / (N - 1); bulbs.setMatrixAt(i, m.makeTranslation(-0.1 + 2.4 * t, 2.55 - 1.7 * t * (1 - t) + 0.1 * t, -0.3 + 2.5 * t).premultiply(M)); }
  bulbs.frustumCulled = false; scene.add(bulbs);

  const v = new THREE.Vector3(), inv = M.clone().invert();
  let sag = 0;
  const local = (x, z) => { v.set(x, M.elements[13], z).applyMatrix4(inv); return [v.x, v.z]; };
  const at = (x, z) => { const out = Math.max(0, z - z0 + 1.2); v.set(x, z > 2.5 ? 0.058 + (0.03 - sag) * out : 0, z).applyMatrix4(M); return v.toArray(); };
  const floor = (x, z) => at(...local(x, z))[1];
  function frame(t, on = 0) {
    sag = 0.012 + on * (0.02 + 0.0025 * Math.sin(t * 2.1));
    plank.matrix.makeRotationX(-(0.03 - sag)).setPosition(px, 0.0, z0 - 1.2).premultiply(M); plank.matrixWorldNeedsUpdate = true;
    bulbs.material.color.setRGB(4.6, 2.7, 1.15).multiplyScalar(1 + 0.05 * Math.sin(t * 1.3)); lamp.material.color.setScalar(1.7 + 0.08 * Math.sin(t * 2.3));
  }
  frame(0);
  // Where you may stand: the deck clear of the hut, and the board.
  const free = (x, z) => { const [a, b] = local(x, z); return (a > 0.3 && a < 2.15 && b > -2.3 && b < 2.1) || (a > -2.2 && a < 2.15 && b > 0 && b < 2.1) || (Math.abs(a - px) < 0.17 && b > 0 && b < z1 - 0.35); };
  return { at, floor, local, free, frame, plank: [px, z1 - 1.75] };
}
