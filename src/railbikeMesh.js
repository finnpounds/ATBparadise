// How the old quarry railway looks (rules in railbike.js): the cart with your bike bolted to it, the overgrown track, the timber trestle, the quarry's cut faces
// and what was left standing in it. Only loaded on a map that has one. The track is a mesh a stretch, so what is out of sight is not drawn; the cart is one mesh
// and the few parts of it that move.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { DECK, GAUGE, REAR } from './railbike.js';

const UP = new THREE.Vector3(0, 1, 0), v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = n => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a, b, t) => a + (b - a) * t;
const IRON = 0x3d3a3a, RUST = 0x8a4b2e, WORN = 0xb9aca0, BRASS = 0xc99b3c, GREEN = 0x4d6e58, CREAM = 0xe6dcc0, DARK = 0x5a4632;
const PLANKS = [0x9a7a56, 0x8a6b4a, 0xa88a64, 0x92765a], TIES = [0x6b5744, 0x5e4c3c, 0x776350, 0x6a5c4c];
export const WHEEL = 0.19, AXLES = [-0.82, 0.82];
const SEE = 420;                                  // m from which the track is drawn at all

const lam = (color, more) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
// A set of helpers that build into a group.
const kit = g => {
  const put = (geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
  return {
    put,
    box: (w, h, d, color, x, y, z, rx, ry, rz) => put(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz),
    cyl: (r, r2, h, n, color, x, y, z, rx, ry, rz) => put(new THREE.CylinderGeometry(r2, r, h, n), color, x, y, z, rx, ry, rz),
    beam: (p, q, w, d, color) => { const m = put(new THREE.BoxGeometry(w, p.distanceTo(q), d), color); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, q.clone().sub(p).normalize()); return m; },
    rod: (p, q, r, color, n = 6) => { const m = put(new THREE.CylinderGeometry(r, r, p.distanceTo(q), n), color); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, q.clone().sub(p).normalize()); return m; },
  };
};

// ---- the cart ----
function wheelset() {
  const g = new THREE.Group(), k = kit(g);
  k.cyl(0.028, 0.028, 1.16, 8, IRON, 0, 0, 0, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    const x = s * (GAUGE / 2 + 0.03);
    const tread = new THREE.TorusGeometry(WHEEL - 0.026, 0.026, 6, 24); tread.scale(1, 1, 1.5);
    k.put(tread, WORN, x, 0, 0, 0, Math.PI / 2);
    k.put(new THREE.TorusGeometry(WHEEL + 0.008, 0.018, 5, 24), RUST, x - s * 0.045, 0, 0, 0, Math.PI / 2);    // the flange, on the inside of the rail
    k.cyl(0.055, 0.055, 0.11, 10, RUST, x, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.beam(v3(x, Math.cos(a) * 0.04, Math.sin(a) * 0.04), v3(x, Math.cos(a + 0.35) * (WHEEL - 0.03), Math.sin(a + 0.35) * (WHEEL - 0.03)), 0.028, 0.045, RUST); }
  }
  bakeFlat(g); return g;
}
function drum(chain) {                            // what the back tyre sits on and turns: an iron roller with ridges along it
  const g = new THREE.Group(), k = kit(g);
  k.cyl(0.044, 0.044, 0.17, 10, 0x77706a, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.box(0.17, 0.012, 0.012, 0x4c4744, 0, Math.cos(a) * 0.045, Math.sin(a) * 0.045, a); }
  k.cyl(0.013, 0.013, 0.36, 6, IRON, 0, 0, 0, 0, 0, Math.PI / 2);
  if (chain) { k.cyl(0.05, 0.05, 0.012, 14, BRASS, 0.15, 0, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 14; i += 2) { const a = i / 14 * Math.PI * 2; k.box(0.012, 0.02, 0.012, BRASS, 0.15, Math.cos(a) * 0.053, Math.sin(a) * 0.053, a); } }
  bakeFlat(g); return g;
}
export function buildCart() {
  const g = new THREE.Group(), body = new THREE.Group(), base = new THREE.Group(), k = kit(base), top = DECK;
  g.add(body); body.add(base);
  // The frame: two long painted timbers, end beams with iron corners, leaf springs onto the axle boxes.
  for (const s of [-1, 1]) {
    k.box(0.1, 0.13, 2.7, GREEN, s * 0.62, top - 0.105, 0);
    for (const z of AXLES) {
      k.box(0.12, 0.16, 0.15, IRON, s * 0.62, WHEEL + 0.01, z);
      k.box(0.05, 0.018, 0.5, RUST, s * 0.62, top - 0.18, z); k.box(0.05, 0.016, 0.34, RUST, s * 0.62, top - 0.196, z);
    }
  }
  for (const s of [-1, 1]) {
    k.box(1.62, 0.15, 0.1, GREEN, 0, top - 0.1, s * 1.36);
    k.box(1.2, 0.045, 0.012, CREAM, 0, top - 0.1, s * 1.415);                                   // a cream line along each end
    for (const x of [-0.5, 0.5]) { k.cyl(0.05, 0.05, 0.13, 8, IRON, x, top - 0.1, s * 1.46, Math.PI / 2); k.cyl(0.085, 0.085, 0.03, 12, RUST, x, top - 0.1, s * 1.54, Math.PI / 2); }
  }
  // The deck, boards across it, with a slot down the middle at the back for the drums.
  for (let i = 0; i < 19; i++) {
    const z = -1.29 + i * 0.1433, c = PLANKS[Math.floor(hash(i + 3) * 4)], over = 0.02 * (hash(i) - 0.5), slot = z > REAR - 0.24 && z < REAR + 0.24;
    if (slot) for (const s of [-1, 1]) k.box(0.7, 0.036, 0.134, c, s * 0.475 + over * 0.3, top - 0.02, z);
    else k.box(1.64 + over, 0.036, 0.134, c, over * 0.3, top - 0.02 + 0.003 * (hash(i + 9) - 0.5), z);
  }
  for (const s of [-1, 1]) k.box(0.03, 0.03, 0.62, IRON, s * 0.118, top + 0.005, REAR);           // the iron lip round the slot
  // What the drums sit in, and the chain from the second one back to the axle.
  for (const s of [-1, 1]) k.box(0.02, 0.09, 0.4, RUST, s * 0.17, top - 0.07, REAR);
  k.beam(v3(0.15, top + 0.012, REAR - 0.09), v3(0.15, WHEEL + 0.075, AXLES[0]), 0.012, 0.012, IRON); k.beam(v3(0.15, top - 0.09, REAR - 0.09), v3(0.15, WHEEL - 0.075, AXLES[0]), 0.012, 0.012, IRON);
  k.cyl(0.075, 0.075, 0.012, 16, BRASS, 0.15, WHEEL, AXLES[0], 0, 0, Math.PI / 2);
  // A passenger's seat on the left, an old school bench cut short, a folded blanket on it; a crate with a jar of flowers on the right.
  for (const z of [-0.8, -0.3]) { k.beam(v3(0.44, top, z), v3(0.42, top + 0.3, z), 0.03, 0.04, RUST); k.beam(v3(0.42, top + 0.285, z), v3(0.77, top + 0.285, z), 0.03, 0.04, RUST); k.beam(v3(0.75, top, z), v3(0.79, top + 0.72, z), 0.03, 0.04, RUST); }
  for (let i = 0; i < 4; i++) k.box(0.085, 0.022, 0.62, PLANKS[i % 4], 0.425 + i * 0.1, top + 0.31, -0.55);
  for (let i = 0; i < 3; i++) k.box(0.022, 0.085, 0.62, PLANKS[(i + 1) % 4], 0.755 + i * 0.012, top + 0.45 + i * 0.105, -0.55);
  k.box(0.34, 0.05, 0.24, 0xa5443a, 0.55, top + 0.347, -0.7); k.box(0.345, 0.012, 0.05, CREAM, 0.55, top + 0.35, -0.7); k.box(0.33, 0.035, 0.23, 0xb35245, 0.555, top + 0.388, -0.7);
  const cx = -0.6, cz = -0.98;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.box(0.4, 0.07, 0.016, PLANKS[(i + (s > 0 ? 1 : 0)) % 4], cx, top + 0.045 + i * 0.085, cz + s * 0.15); k.box(0.016, 0.07, 0.3, PLANKS[(i + 2) % 4], cx + s * 0.2, top + 0.045 + i * 0.085, cz); }
  k.box(0.38, 0.02, 0.29, DARK, cx, top + 0.16, cz);
  k.cyl(0.05, 0.05, 0.13, 10, 0x9fc0b4, cx + 0.08, top + 0.235, cz + 0.04);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.03 + 0.055 * hash(i + 60), h = 0.17 + 0.13 * hash(i + 70), p = v3(cx + 0.08 + Math.cos(a) * r, top + 0.3 + h, cz + 0.04 + Math.sin(a) * r);
    k.beam(v3(cx + 0.08, top + 0.26, cz + 0.04), p, 0.006, 0.006, 0x5f8a4c); k.put(new THREE.OctahedronGeometry(0.024, 0), [0xf4efe0, 0xe8b23c, 0x8f86c9][i % 3], p.x, p.y, p.z);
  }
  k.cyl(0.055, 0.055, 0.17, 10, 0x4a6a7c, cx - 0.09, top + 0.25, cz - 0.03); k.cyl(0.03, 0.03, 0.03, 8, CREAM, cx - 0.09, top + 0.35, cz - 0.03);   // and a flask
  // The post at the front right, with the lantern; the brass bell on its bracket at the front left.
  k.cyl(0.022, 0.018, 1.02, 8, GREEN, -0.72, top + 0.51, 1.22); k.beam(v3(-0.72, top + 0.96, 1.22), v3(-0.72, top + 0.99, 1.45), 0.016, 0.016, IRON);
  const L = v3(-0.72, top + 0.82, 1.43);
  k.cyl(0.062, 0.062, 0.03, 8, IRON, L.x, L.y - 0.085, L.z); k.cyl(0.068, 0.03, 0.05, 8, IRON, L.x, L.y + 0.09, L.z); k.cyl(0.012, 0.012, 0.05, 6, IRON, L.x, L.y + 0.135, L.z);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.cyl(0.005, 0.005, 0.15, 4, IRON, L.x + Math.cos(a) * 0.056, L.y, L.z + Math.sin(a) * 0.056); }
  k.cyl(0.02, 0.018, 0.72, 8, GREEN, 0.72, top + 0.36, 1.22); k.beam(v3(0.72, top + 0.7, 1.22), v3(0.56, top + 0.76, 1.22), 0.02, 0.02, IRON);
  k.put(new THREE.LatheGeometry([[0.012, 0.11], [0.04, 0.1], [0.05, 0.06], [0.058, 0.02], [0.082, 0], [0.074, -0.002]].map(p => new THREE.Vector2(...p)), 14), BRASS, 0.55, top + 0.62, 1.22);
  k.put(new THREE.IcosahedronGeometry(0.017, 0), IRON, 0.55, top + 0.61, 1.22); k.cyl(0.004, 0.004, 0.16, 4, CREAM, 0.55, top + 0.53, 1.22);
  // A toolbox along the right side, and the hook where the jack hangs.
  k.box(0.2, 0.15, 0.5, 0x7a3b30, -0.68, top + 0.075, -0.35); k.box(0.21, 0.02, 0.51, 0x6a3028, -0.68, top + 0.158, -0.35); k.box(0.03, 0.03, 0.08, BRASS, -0.575, top + 0.14, -0.35);
  // The cane at the back the pennant flies from.
  k.rod(v3(0.72, top, -1.24), v3(0.78, top + 1.62, -1.32), 0.009, CREAM, 5);
  bakeFlat(base);

  // The back axle's stand: two struts a side up to the axle, a wing nut on each. Set to the bike's wheel when one is bolted on.
  const stand = new THREE.Group(), sk = kit(stand);
  for (const s of [-1, 1]) { for (const z of [-0.2, 0.2]) sk.beam(v3(s * 0.15, 0, z), v3(s * 0.09, 1, 0), 0.03, 0.014, GREEN); sk.box(0.012, 0.09, 0.09, IRON, s * 0.092, 1, 0); }
  bakeFlat(stand);
  // The front wheel's chock: a block with a groove and a hoop either side, strapped round the rim.
  const chock = new THREE.Group(), ck = kit(chock);
  for (const s of [-1, 1]) {
    ck.box(0.05, 0.09, 0.44, PLANKS[1], s * 0.065, 0.045, 0); ck.put(new THREE.TorusGeometry(0.2, 0.011, 5, 12, Math.PI), IRON, s * 0.062, 0.08, 0, 0, Math.PI / 2);
  }
  ck.box(0.18, 0.06, 0.05, PLANKS[2], 0, 0.05, 0.24); ck.box(0.18, 0.06, 0.05, PLANKS[2], 0, 0.05, -0.24); ck.box(0.14, 0.03, 0.022, 0x6b4a30, 0, 0.275, 0);
  bakeFlat(chock);
  chock.position.set(0, top, 0.55); stand.position.set(0, top, REAR); stand.scale.y = 0.34;
  // The brake: a tall iron lever that comes back as you pull.
  const lever = new THREE.Group(), lk = kit(lever);
  lk.beam(v3(0, 0, 0), v3(0, 0.62, 0), 0.018, 0.035, IRON); lk.cyl(0.02, 0.02, 0.13, 8, PLANKS[0], 0, 0.67, 0);
  bakeFlat(lever); lever.position.set(-0.52, top - 0.02, 0.36);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), new THREE.MeshBasicMaterial({ color: 0xd8cba4 })); glass.position.copy(L);
  // The pennant: a little swallowtail in cloth, waved from the CPU as it is only a dozen points.
  const cloth = new THREE.PlaneGeometry(0.42, 0.2, 6, 1), P = cloth.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + 0.21) / 0.42; P.setXYZ(i, 0, P.getY(i) * (1 - 0.55 * u), -u * 0.42); }
  const flag = new THREE.Mesh(cloth, lam(0xd9803a, { side: THREE.DoubleSide })); flag.position.set(0.778, top + 1.5, -1.315);
  const wheels = AXLES.map(z => { const w = wheelset(); w.position.set(0, WHEEL, z); g.add(w); return w; });
  const drums = [drum(false), drum(true)]; drums.forEach((d, i) => { d.position.set(0, top - 0.04, REAR + (i ? -0.09 : 0.09)); body.add(d); });
  // Its light, painted: a soft halo and a warm patch on the boards. No real lamp.
  const glow = (geo, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: soft(), color: 0xffb45a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); return m; };
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: 0xffb45a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.copy(L); halo.scale.set(0.9, 0.9, 1);
  const pool = glow(new THREE.PlaneGeometry(1.62, 2.6).rotateX(-Math.PI / 2), 0, top + 0.012, 0.1), U = pool.geometry.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * 0.75 + 0.22, U.getY(i) * 0.62 + 0.38);
  body.add(stand, chock, lever, glass, flag, halo, pool);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o !== glass && o !== pool; o.receiveShadow = true; } });
  let t = 0;
  return {
    group: g, body,
    // Set for this bike: its wheels' radius and where its axles are (bikeMesh.js L).
    fit(L) {
      const at = REAR - L.rear[2], R = L.R || 0.335, a = 0.09, r = 0.044;
      stand.scale.y = R; chock.position.z = at + L.front[2];
      const y = top + R - Math.sqrt((R + r) ** 2 - a * a); drums.forEach(d => { d.position.y = y; });
    },
    pose(cart, p, dt, night, wind = 0.35) {
      t += dt;
      g.position.set(p.x, p.y + cart.jack * 0.1, p.z); g.rotation.set(-p.pitch, p.heading, 0, 'YXZ');
      body.rotation.z = cart.sway; body.rotation.x = 0.03 * cart.bump; body.position.y = -0.012 * Math.min(1, Math.abs(cart.swayV) * 3);
      for (const w of wheels) w.rotation.x = cart.roll / WHEEL;
      for (const d of drums) d.rotation.x = -cart.roll / 0.044;
      lever.rotation.x = 0.12 - 0.5 * cart.brake;
      glass.material.color.setHex(0xd8cba4).lerp(LIT, night);
      halo.visible = pool.visible = night > 0.05; halo.material.opacity = 0.75 * night; pool.material.opacity = 0.5 * night;
      const go = Math.min(1, wind + cart.v / 7);
      for (let i = 0; i < P.count; i++) { const u = -P.getZ(i) / 0.42; P.setX(i, Math.sin(u * 5 - t * (4 + 7 * go)) * 0.05 * u * (0.5 + go)); }
      P.needsUpdate = true; flag.rotation.x = -(1 - go) * 0.9;                 // hanging when there is no air
    },
  };
}
let disc = null;
const soft = () => {
  if (disc) return disc;
  const n = 64, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot(i % n - 31.5, (i / n | 0) - 31.5) / 32, k = Math.max(0, 1 - r) ** 2; d.set([255 * k, 255 * k, 255 * k, 255], i * 4); }
  disc = new THREE.DataTexture(d, n, n); disc.magFilter = disc.minFilter = THREE.LinearFilter; disc.needsUpdate = true; return disc;
};
const LIT = new THREE.Color(0xffc46a);

// ---- the track ----
const PROFILE = [[-0.055, -0.12], [-0.014, -0.09], [-0.03, -0.022], [-0.03, 0], [0.03, 0], [0.03, -0.022], [0.014, -0.09], [0.055, -0.12]];
function ribbon(line, s0, s1, step, across, color) {     // a cross-section [x, y] swept along the line; color(i, s) for each of its faces
  const pos = [], col = [], n = Math.max(1, Math.ceil((s1 - s0) / step)), rows = [];
  for (let i = 0; i <= n; i++) { const s = mix(s0, s1, i / n), p = line.at(s), c = Math.cos(p.a), q = Math.sin(p.a); rows.push([s, across.map(([x, y], j) => { const yy = typeof y === 'function' ? y(p.x + c * x, p.z - q * x, p.y, s) : p.y + y; return [p.x + c * x, yy, p.z - q * x]; })]); }
  const C = new THREE.Color();
  for (let i = 0; i < n; i++) for (let j = 0; j + 1 < across.length; j++) {
    const a = rows[i][1][j], b = rows[i][1][j + 1], c = rows[i + 1][1][j], d = rows[i + 1][1][j + 1];
    pos.push(...a, ...c, ...b, ...b, ...c, ...d); C.set(color(j, rows[i][0])); for (let q = 0; q < 6; q++) col.push(C.r, C.g, C.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}
const boxes = () => {                                    // many boxes as one coloured mesh, straight into arrays: hundreds of ties as separate meshes are slow to make
  const pos = [], col = [], C = new THREE.Color(), F = [[0, 1, 3, 2], [5, 4, 6, 7], [4, 0, 2, 6], [1, 5, 7, 3], [2, 3, 7, 6], [4, 5, 1, 0]];
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const add = (w, h, d, color, m) => { const V = Array.from({ length: 8 }, (_, i) => v3((i & 1 ? 1 : -1) * w / 2, (i & 2 ? 1 : -1) * h / 2, (i & 4 ? -1 : 1) * d / 2).applyMatrix4(m)); C.set(color); for (const f of F) for (const i of [0, 1, 2, 0, 2, 3]) { const p = V[f[i]]; pos.push(p.x, p.y, p.z); col.push(C.r, C.g, C.b); } };
  return {
    box: (w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0) => add(w, h, d, color, M.compose(v3(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), v3(1, 1, 1))),
    beam: (a, b, w, d, color) => add(w, a.distanceTo(b), d, color, M.compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(UP, b.clone().sub(a).normalize()), v3(1, 1, 1))),
    mesh: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, TINTED); },
  };
};
const TINTED = lam(0xffffff, { vertexColors: true });

// The grass that has come up through it: it leans over as the cart goes by and gets up again behind. One material, all of it moved on the graphics card.
const uCart = { value: new THREE.Vector4(0, -999, 0, 0) }, uTime = { value: 0 };
function grassMat() {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uCart = uCart; s.uniforms.uTime = uTime;
    s.vertexShader = 'uniform vec4 uCart; uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 foot = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec2 off = foot.xz - uCart.xz; float far = length(off);
      float press = 1.0 - smoothstep(0.7, 2.1, far), up = position.y;
      transformed.y *= 1.0 - 0.72 * press;
      transformed.x += up * (0.10 * sin(uTime * 1.6 + foot.x * 0.7 + foot.z * 0.5) + 0.9 * press * sin(foot.z * 3.0));
      transformed.z += up * (0.06 * sin(uTime * 1.3 + foot.z) + 0.9 * press);`);
  };
  return m;
}
const BLADES = (() => {
  const pos = [], nor = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.257, c = Math.cos(a), s = Math.sin(a), h = 0.75 + 0.25 * hash(i), w = 0.09, o = 0.45; pos.push(c * 0.1 - s * w, 0, s * 0.1 + c * w, c * 0.1 + s * w, 0, s * 0.1 - c * w, c * o, h, s * o); for (let j = 0; j < 3; j++) nor.push(c * 0.3, 0.95, s * 0.3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
})();

const STRETCH = 48;
export function buildTrack(rail, world) {
  const { line } = rail, [t0, t1] = rail.span, g = new THREE.Group(), grass = grassMat(), ground = (x, z) => world.height(x, z, false);
  const onT = s => s > t0 && s < t1;
  for (let s0 = 0; s0 < line.len; s0 += STRETCH) {
    const s1 = Math.min(line.len, s0 + STRETCH), part = new THREE.Group(), B = boxes();
    for (const side of [-1, 1]) part.add(new THREE.Mesh(ribbon(line, s0, s1, 2, PROFILE.map(([x, y]) => [x + side * GAUGE / 2, y]), j => j === 3 ? WORN : j === 2 || j === 4 ? 0x9a6a50 : RUST), TINTED));
    // Ties: some sunk, some split, a few gone; on the trestle all there and longer.
    for (let i = Math.ceil(s0 / 0.68); i * 0.68 < s1; i++) {
      const s = i * 0.68, up = onT(s), r = hash(i), p = line.at(s); if (!up && r > 0.965) continue;
      B.box(up ? 2.5 : 1.75 + 0.2 * hash(i + 5), 0.17, 0.2 + 0.03 * r, TIES[i % 4], p.x, p.y - 0.205 - (up ? 0 : 0.05 * hash(i + 2)), p.z, -Math.atan(p.up), p.a + (up ? 0 : 0.09 * (hash(i + 8) - 0.5)), up ? 0 : 0.03 * (hash(i + 4) - 0.5));
    }
    for (let j = Math.ceil(s0 / 9.14); j * 9.14 < s1; j++) for (const side of [-1, 1]) for (const e of [-1, 1]) { const p = line.at(j * 9.14), x = side * GAUGE / 2 + e * 0.022; B.box(0.014, 0.05, 0.5, IRON, p.x + Math.cos(p.a) * x, p.y - 0.056, p.z - Math.sin(p.a) * x, -Math.atan(p.up), p.a); }   // the plates at the joints
    if (s0 < t1 && s1 > t0) trestle(B, line, Math.max(s0, t0), Math.min(s1, t1), t0, t1, ground, world);
    if (s0 === 0) buffers(B, line, 0.9, 1);
    if (s1 === line.len) buffers(B, line, line.len - 0.9, -1);
    if (t1 > t0) for (const [s, side] of [[t0 - 34, -1], [t1 + 24, 1]]) if (s >= s0 && s < s1) whistlePost(B, line, s, side, ground);
    part.add(B.mesh());
    // The bed: cinders in the middle, going to moss and grass at the edges.
    const bed = (a, b) => { if (b - a > 0.5) part.add(new THREE.Mesh(ribbon(line, a, b, 2, [[-1.7, -0.42], [-1.05, -0.2], [-0.45, -0.17], [0.45, -0.17], [1.05, -0.2], [1.7, -0.42]], (j, s) => { const r = hash(Math.floor(s / 2) * 7 + j); return j === 2 ? r > 0.6 ? 0x6d7350 : 0x716a5c : j === 1 || j === 3 ? r > 0.4 ? 0x66754a : 0x7a7262 : 0x5f7343; }), TINTED)); };
    bed(s0, Math.min(s1, Math.max(s0, t0))); bed(Math.max(s0, Math.min(s1, t1)), s1);
    const tufts = [];
    for (let i = 0; i < (s1 - s0) * 7; i++) {
      const id = i + s0 * 31, s = s0 + hash(id) * (s1 - s0); if (onT(s) || s > line.len - 1) continue;
      const u = hash(id + 0.37), x = u < 0.42 ? (hash(id + 0.71) - 0.5) * 0.76 : (hash(id + 0.53) < 0.5 ? -1 : 1) * (0.62 + 1.3 * hash(id + 0.19)), mid = Math.abs(x) < 0.4, p = line.at(s);
      if (mid && hash(Math.floor(s / 5) + 40) < 0.3) continue;                                    // in patches
      tufts.push([p.x + Math.cos(p.a) * x, p.y - (Math.abs(x) > 1 ? 0.2 + 0.32 * (Math.abs(x) - 1) : 0.19), p.z - Math.sin(p.a) * x, mid ? 0.2 + 0.18 * hash(id + 0.9) : 0.26 + 0.34 * hash(id + 0.9), id]);
    }
    if (tufts.length) {
      const m = new THREE.InstancedMesh(BLADES, grass, tufts.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      tufts.forEach(([x, y, z, h, id], i) => { m.setMatrixAt(i, M.compose(v3(x, y, z), q.setFromAxisAngle(UP, hash(id + 0.3) * 6.28), v3(0.42, h, 0.42))); m.setColorAt(i, c.setHSL(0.21 + 0.06 * hash(id + 0.6), 0.32 + 0.16 * hash(id + 0.4), 0.3 + 0.13 * hash(id + 0.8))); });
      m.computeBoundingSphere(); m.receiveShadow = true; part.add(m);
    }
    const solid = []; part.children.forEach(o => { if (!o.isInstancedMesh) solid.push(o); });
    const one = join(solid.map(o => o.geometry)); solid.forEach(o => { o.geometry.dispose(); part.remove(o); });
    const m = new THREE.Mesh(one, TINTED); m.castShadow = s0 < t1 && s1 > t0; m.receiveShadow = true; part.add(m);
    const p = line.at((s0 + s1) / 2); part.userData.at = [p.x, p.z];
    g.add(part);
  }
  g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  let slow = 0;
  return {
    group: g,
    frame(p, cam, now) {
      uCart.value.set(p.x, p.y, p.z, 0); uTime.value = now;
      if (slow++ % 20) return;
      for (const part of g.children) { const d = Math.hypot(part.userData.at[0] - cam.x, part.userData.at[1] - cam.z); part.visible = d < SEE; part.children.forEach(o => { if (o.isInstancedMesh) o.visible = d < 95; }); }
    },
  };
}
function join(list) {
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) { const n = list.reduce((a, g) => a + g.attributes[name].array.length, 0), arr = new Float32Array(n); let at = 0; for (const g of list) { arr.set(g.attributes[name].array, at); at += g.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(arr, 3)); }
  out.computeBoundingSphere(); return out;
}
function buffers(B, line, s, way) {                      // two leaning timbers and a beam across, with a white board on it
  const p = line.at(s), a = p.a + (way > 0 ? 0 : Math.PI), sin = Math.sin(a), cos = Math.cos(a), at = (x, y, z) => v3(p.x + cos * x + sin * z, p.y + y, p.z - sin * x + cos * z);
  for (const x of [-0.5, 0.5]) { B.beam(at(x, -0.3, 0), at(x, 0.95, 0), 0.2, 0.2, DARK); B.beam(at(x, -0.3, -1.1), at(x, 0.8, -0.05), 0.16, 0.16, 0x75593c); }
  const c = at(0, 0.52, 0.12); B.box(1.75, 0.27, 0.2, 0x7d6248, c.x, c.y, c.z, 0, a);
  const d = at(0, 1.02, 0); B.box(0.62, 0.3, 0.05, CREAM, d.x, d.y, d.z, 0, a); const e = at(0, 1.02, 0.03); B.box(0.5, 0.07, 0.02, 0xb4473a, e.x, e.y, e.z, 0, a);
}
function whistlePost(B, line, s, side, ground) {         // the old W board by the trestle: sound your whistle
  const p = line.at(s), a = p.a + (side < 0 ? Math.PI : 0), sin = Math.sin(a), cos = Math.cos(a), gy = ground(p.x + cos * 2.4, p.z - sin * 2.4), at = (x, y, z) => v3(p.x + cos * (2.4 + x) + sin * z, y, p.z - sin * (2.4 + x) + cos * z);
  B.beam(at(0, gy - 0.4, 0), at(0.03, p.y + 1.35, 0), 0.12, 0.12, DARK);
  const c = at(0.03, p.y + 1.45, -0.02); B.box(0.44, 0.44, 0.05, CREAM, c.x, c.y, c.z, 0, a, 0.06);
  const W = [[-0.14, 0.12], [-0.07, -0.12], [0, 0.05], [0.07, -0.12], [0.14, 0.12]];
  for (let i = 0; i < 4; i++) B.beam(at(0.03 + W[i][0], p.y + 1.45 + W[i][1], -0.055), at(0.03 + W[i + 1][0], p.y + 1.45 + W[i + 1][1], -0.055), 0.04, 0.02, 0x2f2b2a);
}
// The trestle: legs in fours leaning outward, a bent every five metres down to the ground, braced across and along, and none of them in the stream.
function trestle(B, line, a, b, t0, t1, ground, world) {
  const EVERY = 4.9, wood = [0x7a6148, 0x6b5440, 0x85694c, 0x725a45], side = (p, x, y = 0) => v3(p.x + Math.cos(p.a) * x, y, p.z - Math.sin(p.a) * x);
  const feet = s => { const p = line.at(s); return [-1, 1].map(e => { let x = 0.95, y = 0; for (let k = 0; k < 4; k++) { const q = side(p, e * x); y = ground(q.x, q.z); x = 0.95 + Math.max(0, p.y - 0.65 - y) * 0.16; } return { q: side(p, e * x, y), x: e * x, y }; }); };
  const dry = s => { const p = line.at(s); return feet(s).every(f => !(world.lakeAt?.(f.q.x, f.q.z)) && !/water|creek/.test(world.surfaceAt(f.q.x, f.q.z))) && !(world.lakeAt?.(p.x, p.z)); };
  for (let i = Math.floor((a - t0) / 2.45); t0 + i * 2.45 < b; i++) {                             // the long timbers under the rails, and the guards along the ends of the ties
    const s = Math.max(a, t0 + i * 2.45), e = Math.min(b, t0 + (i + 1) * 2.45); if (e - s < 0.05) continue;
    const p = line.at(s), q = line.at(e);
    for (const x of [-0.46, 0.46]) B.beam(side(p, x, p.y - 0.5), side(q, x, q.y - 0.5), 0.26, 0.42, wood[(i + (x > 0 ? 1 : 0)) & 3]);
    for (const x of [-1.16, 1.16]) B.beam(side(p, x, p.y - 0.06), side(q, x, q.y - 0.06), 0.15, 0.15, wood[(i + 2) & 3]);
  }
  for (let i = 1; t0 + i * EVERY < t1 - 1; i++) {
    const s = t0 + i * EVERY; if (s < a || s >= b) continue;
    const p = line.at(s), top = p.y - 0.71, F = feet(s), deep = top - Math.min(F[0].y, F[1].y); if (deep < 0.5 || !dry(s)) continue;
    const c = side(p, 0, top - 0.15); B.box(2.7, 0.3, 0.32, wood[i & 3], c.x, c.y, c.z, 0, p.a);
    const leg = (x0, x1, y1, w = 0.27) => B.beam(side(p, x1, y1 - 0.5), side(p, x0, top - 0.25), w, w, wood[(i * 3 + Math.round(x0 * 4)) & 3]);
    leg(-0.95, F[0].x, F[0].y); leg(0.95, F[1].x, F[1].y); for (const x of [-0.38, 0.38]) { const q = side(p, x * 1.4); leg(x, x * 1.4, ground(q.x, q.z)); }
    for (const f of F) B.box(0.8, 0.35, 0.7, 0x8f8d86, f.q.x, f.y + 0.03, f.q.z, 0, p.a);         // a stone under each outer foot
    const wide = y => 0.95 + (top - y) * 0.16, tiers = Math.max(1, Math.round(deep / 3.4));
    for (let t = 0; t < tiers; t++) {
      const y0 = top - 0.35 - (deep - 0.6) * t / tiers, y1 = top - 0.35 - (deep - 0.6) * (t + 1) / tiers, off = d => ({ ...p, x: p.x + Math.sin(p.a) * d, z: p.z + Math.cos(p.a) * d });
      B.beam(side(off(0.19), -wide(y0), y0), side(off(0.19), wide(y1), y1), 0.2, 0.07, wood[t & 3]); B.beam(side(off(-0.19), wide(y0), y0), side(off(-0.19), -wide(y1), y1), 0.2, 0.07, wood[(t + 1) & 3]);
      if (t) { B.beam(side(off(0.2), -wide(y0) - 0.3, y0), side(off(0.2), wide(y0) + 0.3, y0), 0.22, 0.08, wood[(t + 2) & 3]); }
      const n = t0 + (i + 1) * EVERY;                                                               // and along, to the next one
      if (t && n < t1 - 1 && dry(n)) { const q = line.at(n), F2 = feet(n); if (y0 > Math.max(F2[0].y, F2[1].y) + 0.4) for (const e of [-1, 1]) B.beam(side(p, e * wide(y0), y0), side(q, e * wide(y0 + p.y - q.y), y0), 0.1, 0.2, wood[(i + t) & 3]); }
    }
  }
}

// ---- the quarry ----
const GRANITE = [0x9b9994, 0xa8a49c, 0x8e8d8a, 0xb0a79c, 0x969089], STAIN = new THREE.Color(0x9a6a48);
export function buildQuarry(canyon, floor, world) {
  const g = new THREE.Group(), B = boxes(), ground = (x, z) => world.height(x, z, false), n = canyon.length;
  // The faces: benches of squared stone stepping back up each side, as they were split off, from the floor to the rim behind.
  const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(canyon[i][0] - canyon[i - 1][0], canyon[i][1] - canyon[i - 1][1]));
  const face = (x, z, ox, oz, id, wide, round = 0) => {  // one column of it: x, z on the floor's edge, ox, oz the way out; round: the radius it stands on, if it is part of the curved head
    const a = Math.atan2(ox, oz), rim = Math.max(ground(x + ox * 10, z + oz * 10), ground(x + ox * 14, z + oz * 14)); let y = floor - 0.6, back = 0.2 + 0.7 * hash(id);
    for (let k = 0; y < rim - 0.4 && k < 12; k++) {
      const h = Math.min(rim - y + 0.5, 1.6 + 3.4 * hash(id + k * 3.3) ** 1.5), d = 5.5, w = wide * (1.12 + 0.25 * hash(id + k)) * (round ? (round + back + 1) / round : 1), c = C.set(GRANITE[Math.floor(hash(id * 1.7 + k) * 5)]).multiplyScalar(0.94 + 0.12 * hash(id + k * 1.3)).lerp(STAIN, 0.3 * Math.max(0, hash(id * 0.7 + k * 0.31) - 0.45)).getHex();
      B.box(w, h, d, c, x + ox * (back + d / 2), y + h / 2, z + oz * (back + d / 2), 0, a + 0.05 * (hash(id + k * 5) - 0.5));
      if (hash(id + k * 2.2) > 0.55) for (let j = 1; j < 6; j++) { const u = (j / 6 - 0.5) * w * 0.9; B.box(0.05, h * 0.72, 0.05, 0x6f6c69, x + ox * back + oz * u, y + h * 0.62, z + oz * back - ox * u, 0, a); }   // the halves of the holes it was split along
      if (hash(id + k * 4.1) > 0.45) B.box(w * 0.8, 0.12, 0.7, 0x5f7343, x + ox * (back + 0.5), y + h + 0.03, z + oz * (back + 0.5), 0, a);                                                                   // moss along a ledge
if (hash(id + k * 6.7) > 0.6) { const u = (hash(id + k) - 0.5) * w * 0.7, l = h * (0.3 + 0.5 * hash(id + k * 9.1)); for (const [e, q] of [[0, 1], [0.17, 0.62], [-0.15, 0.45]]) B.box(0.16, l * q, 0.03, 0x8b867e, x + ox * (back - 0.012) + oz * (u + e), y + h - l * q / 2, z + oz * (back - 0.012) - ox * (u + e), 0, a); }   // where the wet runs down it
      y += h; back += 0.25 + 0.75 * hash(id + k * 7.9);
    }
  };
  const C = new THREE.Color();
  let id = 1;
  const from = S[n - 1] * 0.2, wide = 4.6;
  for (let s = from; s < S[n - 1] - 1; s += wide) {
    let i = 1; while (S[i] < s && i < n - 1) i++;
    const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), p = canyon[i - 1], q = canyon[i], x = mix(p[0], q[0], k), z = mix(p[1], q[1], k), half = mix(p[2], q[2], k), a = Math.atan2(q[0] - p[0], q[1] - p[1]);
    for (const e of [-1, 1]) face(x + Math.cos(a) * e * half, z - Math.sin(a) * e * half, Math.cos(a) * e, -Math.sin(a) * e, id++, wide);
  }
  const [hx, hz, hr] = canyon[n - 1], a = Math.atan2(hx - canyon[n - 3][0], hz - canyon[n - 3][1]), N = Math.ceil(Math.PI * hr / wide);
  for (let i = 0; i <= N; i++) { const t = a - Math.PI / 2 + Math.PI * i / N; face(hx + Math.sin(t) * (hr - 2.6), hz + Math.cos(t) * (hr - 2.6), Math.sin(t), Math.cos(t), id++, Math.PI * hr / N, hr - 2.6); }
  // Blocks left about the floor, cut and never sent.
  const at = (u, side, y = 0) => { const s = S[n - 1] * u; let i = 1; while (S[i] < s && i < n - 1) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), p = canyon[i - 1], q = canyon[i], d = Math.atan2(q[0] - p[0], q[1] - p[1]), h = mix(p[2], q[2], k) * side; return v3(mix(p[0], q[0], k) + Math.cos(d) * h, floor + y, mix(p[1], q[1], k) - Math.sin(d) * h); };
  for (const [u, side, w, h, d, r] of [[0.9, 0.62, 2.2, 1.2, 1.4, 0.3], [0.93, 0.5, 1.5, 0.9, 1.2, 1.1], [0.985, -0.35, 2.6, 1.4, 1.5, 0.7], [0.99, 0.2, 1.6, 1.1, 1.3, 0.2], [0.36, 0.8, 1.7, 1, 1.2, 0.5]]) { const p = at(u, side); B.box(w, h, d, GRANITE[Math.floor(hash(u * 50) * 5)], p.x, ground(p.x, p.z) + h / 2 - 0.12, p.z, 0.03, r, 0.04); }
  // The floor is chips and spalls, more of them at the foot of the walls.
  for (let i = 0; i < 260; i++) {
    const u = 0.22 + 0.77 * hash(i + 300), side = (hash(i + 700) < 0.5 ? -1 : 1) * (0.25 + 0.75 * Math.sqrt(hash(i + 1100))), p = at(u, side), w = 0.12 + 0.55 * hash(i + 1500) ** 3; if (Math.abs(side) < 0.4 && w > 0.3) continue;
    B.box(w, w * 0.55, w * 0.8, GRANITE[i % 5], p.x, ground(p.x, p.z) + w * 0.12, p.z, 0.3 * hash(i), 6.3 * hash(i + 2), 0.3 * hash(i + 4));
  }
  // The derrick: a mast with its boom out over the rails, and the last block still hanging from it.
  const M = at(0.95, 0.45), H = 13, tip = at(0.86, -0.05, 9.4);
  B.beam(M.clone().setY(floor - 0.5), M.clone().setY(floor + H), 0.46, 0.46, 0x6b5440); B.beam(M.clone().setY(floor + 0.9), tip, 0.32, 0.32, 0x7a6148); B.beam(M.clone().setY(floor + H - 0.2), tip, 0.035, 0.035, IRON);
  for (const [u, side] of [[0.8, 1.6], [1, -1.4], [1, 1.5]]) { const q = at(u, side); q.y = ground(q.x, q.z); B.beam(M.clone().setY(floor + H - 0.1), q, 0.03, 0.03, IRON); }
  B.box(0.8, 0.5, 0.8, RUST, M.x, floor + 0.25, M.z, 0, 0.3); B.box(0.62, 0.35, 0.62, RUST, M.x, floor + H, M.z, 0, 0.3);
  B.beam(tip.clone().setY(floor + 5.3), tip, 0.04, 0.04, IRON); B.box(1.5, 0.95, 1.1, GRANITE[1], tip.x, floor + 4.6, tip.z, 0.02, 0.6, 0.05); for (const r of [0, Math.PI / 2]) B.box(r ? 0.05 : 1.56, 1.01, r ? 1.16 : 0.05, IRON, tip.x, floor + 4.6, tip.z, 0.02, 0.6, 0.05);
  // The bell the hands were called by, on its post near the middle of the floor.
  const P = at(0.72, 0.72), T = Math.atan2(at(0.72, 0).x - P.x, at(0.72, 0).z - P.z), out = v3(Math.sin(T), 0, Math.cos(T));
  B.beam(P.clone().setY(floor - 0.4), P.clone().setY(floor + 2.05), 0.18, 0.18, DARK); B.beam(P.clone().setY(floor + 1.95), P.clone().addScaledVector(out, 0.55).setY(floor + 1.95), 0.1, 0.1, DARK); B.beam(P.clone().setY(floor + 1.45), P.clone().addScaledVector(out, 0.42).setY(floor + 1.9), 0.07, 0.07, DARK);
  const m = B.mesh(); m.castShadow = m.receiveShadow = true; g.add(m);
  const bell = new THREE.Group(), bk = kit(bell);
  bk.put(new THREE.LatheGeometry([[0.02, 0], [0.07, -0.015], [0.095, -0.07], [0.11, -0.16], [0.155, -0.22], [0.14, -0.222]].map(p => new THREE.Vector2(...p)).reverse(), 16), BRASS); bk.put(new THREE.IcosahedronGeometry(0.03, 0), IRON, 0, -0.21, 0); bk.cyl(0.008, 0.008, 0.42, 5, CREAM, 0, -0.42, 0);
  bakeFlat(bell); bell.position.copy(P).addScaledVector(out, 0.46).setY(floor + 1.88); g.add(bell);
  let swing = 0, rate = 0;
  return { group: g, bellAt: [bell.position.x, bell.position.z], blocks: { mast: [M.x, M.z], post: [P.x, P.z] }, strike() { rate += 3.2; }, frame(dt) { if (Math.abs(swing) + Math.abs(rate) < 0.002) return; rate += (-34 * swing - 1.6 * rate) * dt; swing += rate * dt; bell.rotation.set(swing * out.z, 0, -swing * out.x); } };
}
