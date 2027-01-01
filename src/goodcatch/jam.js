// The comp's stage (Finn, 2026-12-31: "pros come", "a little comp"): boards on the grass by the lake, flags, bulbs, a painted sheet; and the ferry the pros come on. Only there on day four.
//
//   const J = createJam(scene, y, water)   J.at, J.local, J.floor, J.free as treehouse.js has them; J.show(on); J.ferry(u) 0 far out, 1 in; J.frame(t)
import * as THREE from 'three';

const W = 3.3, D = 2.1, MID = [-0.5, 17.6], TURN = 0.16;      // half as wide, half as deep as the stage is; where, and which way it faces
const WOOD = [0xa9865f, 0xb8956c, 0x967350, 0xb08c62], DARK = 0x5d4632, FLAGS = [0xd2482a, 0xf0b429, 0x2f77c9, 0xfff4dc, 0x3f8f6b];

export function createJam(scene, y, water) {
  const top = y(MID[0] - D * Math.sin(TURN), MID[1] - D) + 0.42, M = new THREE.Matrix4().makeRotationY(TURN).setPosition(MID[0], top, MID[1]), inv = M.clone().invert();
  const v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color(), all = new THREE.Group(); scene.add(all); all.visible = false;
  const list = () => ({ pos: [], nor: [], col: [] }), wood = list(), glow = list(), boat = list(), flags = list();
  let nth = 0;
  const put = (L, g, color, vary = 0.2) => { c.set(color).multiplyScalar(1 - vary / 2 + vary * Math.abs(Math.sin(++nth * 2.7))); L.pos.push(...g.attributes.position.array); L.nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) L.col.push(c.r, c.g, c.b); };
  const box = (L, on, w, h, d, color, X, Y, Z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed().applyMatrix4(m.compose(v.set(X, Y, Z), q.setFromEuler(e.set(rx, ry, rz)), one)); if (on) g.applyMatrix4(on); put(L, g, color); };
  const mesh = (L, mat) => { const g = new THREE.BufferGeometry(); for (const [id, a] of [['position', L.pos], ['normal', L.nor], ['color', L.col]]) g.setAttribute(id, new THREE.Float32BufferAttribute(a, 3)); return new THREE.Mesh(g, mat); };
  // Boards, the front and the sides down to the grass, two steps at the side.
  for (let i = 0; i < 21; i++) box(wood, M, 2 * W + 0.05 * Math.sin(i * 2.3), 0.05, 0.19, WOOD[i * 3 % 4], 0, -0.025 + 0.004 * Math.sin(i * 5), -D + 0.1 + i * 0.2);
  for (let i = 0; i < 22; i++) box(wood, M, 0.27, 1.5, 0.04, WOOD[(i * 5 + 1) % 4], -W + 0.15 + i * 0.3, -0.81, D, 0, 0, 0.01 * Math.sin(i * 3));
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) box(wood, M, 0.04, 1.5, 0.27, WOOD[(i * 3 + 2) % 4], s * W, -0.81, -D + 0.15 + i * 0.3);
  for (const i of [0, 1]) box(wood, M, 0.42, 0.06, 1.1, WOOD[i], W + 0.25 + i * 0.4, -0.3 - i * 0.28, -0.5);
  // Four poles; between them flags on a line, and bulbs.
  const POLE = [[-W, D, 3.1], [W, D, 3.1], [W, -D, 3.3], [-W, -D, 3.3]], HANGS = [[0, 1, 0.5], [1, 2, 0.35], [3, 0, 0.35]];
  for (const [x, z, h] of POLE) box(wood, M, 0.08, h + 1.2, 0.08, DARK, x, h / 2 - 0.6, z);
  const tri = (a, b, t) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...t, ...b], 3)); g.computeVertexNormals(); return g.applyMatrix4(M); };
  for (const [a, b, sag] of HANGS) { const A = POLE[a], B = POLE[b], n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 0.3), p = t => [A[0] + (B[0] - A[0]) * t, A[2] + (B[2] - A[2]) * t - 4 * sag * t * (1 - t) - 0.05, A[1] + (B[1] - A[1]) * t];
    for (let i = 0; i < n; i++) { const l = p((i + 0.1) / n), r = p((i + 0.9) / n), t = l.map((x, j) => (x + r[j]) / 2); t[1] -= 0.24; t[2] += 0.05 * Math.sin(i * 2.1); put(flags, tri(l, r, t), FLAGS[i % 5], 0.1);
      const u = p(i / n); if (i % 2) box(glow, M, 0.06, 0.08, 0.06, 0xffc070, u[0], u[1] + 0.02, u[2]); } }
  // Two speakers, a crate with a towel, a cool box.
  for (const s of [-1, 1]) { box(wood, M, 0.5, 0.85, 0.42, 0x2b2a2c, s * (W - 0.4), 0.43, D - 0.35, 0, -s * 0.25); box(wood, M, 0.3, 0.3, 0.02, 0x4a4a4e, s * (W - 0.4) - s * 0.06, 0.3, D - 0.12, 0, -s * 0.25); }
  box(wood, M, 0.6, 0.38, 0.4, 0xb8513a, W - 0.5, 0.19, -D + 0.4, 0, 0.3); box(wood, M, 0.62, 0.05, 0.42, 0xfff4dc, W - 0.5, 0.4, -D + 0.4, 0, 0.3);
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true }), o = mesh(wood, lit), f = mesh(flags, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), lamp = mesh(glow, new THREE.MeshBasicMaterial({ vertexColors: true }));
  o.castShadow = o.receiveShadow = true;
  // The sheet somebody painted.
  const s2 = document.createElement('canvas'); s2.width = 1024; s2.height = 256; const g2 = s2.getContext('2d'); g2.fillStyle = '#f6ecd6'; g2.fillRect(0, 0, 1024, 256); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '800 168px "Avenir Next", system-ui, sans-serif';
  [...'FRIDAY JAM'].forEach((l, i) => { g2.save(); g2.translate(86 + i * 95, 132 + 9 * Math.sin(i * 2.2)); g2.rotate(0.05 * Math.sin(i * 1.7)); g2.fillStyle = ['#d2482a', '#2f77c9', '#3f8f6b'][i % 3]; g2.fillText(l, 0, 0); g2.restore(); });
  const tex = new THREE.CanvasTexture(s2); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const cloth = new THREE.PlaneGeometry(5.6, 1.4, 16, 2); { const p = cloth.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 2.8; p.setZ(i, 0.05 * Math.sin(x * 7)); p.setY(i, p.getY(i) - 0.12 * (1 - x * x)); } cloth.computeVertexNormals(); }
  const sheet = new THREE.Mesh(cloth.translate(0, 2.3, -D).applyMatrix4(M), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); sheet.castShadow = true;
  // The ferry, its own metres, bow along z: a hull that comes to a point, two decks of windows, a funnel.
  for (let i = 0; i < 9; i++) { const z = -7 + i * 1.75, w = 2.3 * Math.min(1, 0.2 + 1.1 * Math.sqrt(Math.max(0, (8.6 - z) / 9))); box(boat, null, 2 * w, 1.5, 1.77, 0x2f4f63, 0, 0.45, z); box(boat, null, 2 * w + 0.1, 0.28, 1.77, 0xfff4dc, 0, 1.3, z); }
  box(boat, null, 3.7, 1.7, 9, 0xf3ead6, 0, 2.25, -1.6); box(boat, null, 3.9, 0.14, 9.6, 0xd2482a, 0, 3.15, -1.5); box(boat, null, 2.7, 1.5, 3, 0xf3ead6, 0, 3.95, 0.6); box(boat, null, 2.9, 0.12, 3.4, 0xd2482a, 0, 4.75, 0.6); box(boat, null, 0.9, 1.7, 1.1, 0xf0b429, 0, 4, -3.2);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) box(boat, null, 0.04, 0.7, 0.8, 0x3b5566, s * 1.86, 2.4, -5.3 + i * 1.2); box(boat, null, 2.3, 0.6, 0.04, 0x3b5566, 0, 4.1, 2.12);
  const ship = mesh(boat, lit); all.add(o, f, lamp, sheet, ship);
  const local = (x, z) => { v.set(x, top, z).applyMatrix4(inv); return [v.x, v.z]; }, floor = (x, z) => { const [a, b] = local(x, z); return Math.abs(a) < W && Math.abs(b) < D ? top : y(x, z); };
  const at = (x, z) => { const [X, , Z] = v.set(x, 0, z).applyMatrix4(M).toArray(); return [X, floor(X, Z), Z]; }, free = (x, z) => { const [a, b] = local(x, z); return Math.abs(a) < W - 0.75 && b > -D + 0.3 && b < D - 0.3; };
  const FAR = [34, 118], IN = [1.5, 66]; let sea = 0;
  function ferry(u) { sea = u; const k = 1 - (1 - u) ** 2, a = -0.45 - 1.05 * k * k; ship.position.set(FAR[0] + (IN[0] - FAR[0]) * k, water, FAR[1] + (IN[1] - FAR[1]) * k); ship.rotation.y = Math.PI - a - 0.2; }
  ferry(0);
  function frame(t) { if (!all.visible) return; lamp.material.color.setScalar(3.2 + 0.12 * Math.sin(t * 2.1)); ship.position.y = water + 0.05 * Math.sin(t * 0.8); ship.rotation.z = 0.012 * Math.sin(t * 0.7); }
  return { at, local, floor, free, frame, ferry, show: on => { all.visible = on; }, get sea() { return sea; } };
}
