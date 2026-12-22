// A small harbour as drawn: the quay's stone face with its kerb, bollards and rail, the boats tied up along it, and what stands about the
// square (café tables, benches, flower tubs, lobster pots, bunting). Starling Island (Finn, 2026-12-22: "more fun town and starting zone").
// Looks only, but for the rail: world.js makes that solid (QUAYS).
//
// `places.harbour` holds lists: boats [x, z, yaw, hull colour, length, mast?], tables [x, z, umbrella colour], benches [x, z, yaw],
// tubs [x, z] (flowers), pots [x, z] (lobster pots and floats), bunting [x, z, x2, z2] (a pole at each end).
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const STONE = 0xa9a596, CAP = 0xcfcaba, IRON = 0x2e3a3a, WOOD = 0x8b6d47, DARK = 0x5a4632, ROPE = 0xd8cba6, WHITE = 0xf2efe6;
const FLAGS = [0xe63946, 0xf2c531, 0x2f7fb8, 0xf2efe6, 0x3aa35a], FLOWERS = [0xd9604c, 0xe8b64a, 0xb36aa8, 0xf2efe6];
const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });

export function buildHarbour({ QUAYS, HARBOUR, WATERS, height }) {
  const out = new THREE.Group(), still = new THREE.Group(), boats = [];
  const add = (to, geo, color, x, y, z, yaw = 0) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.rotation.y = yaw; to.add(m); return m; };
  const box = (to, w, h, d, color, x, y, z, yaw) => add(to, new THREE.BoxGeometry(w, h, d), color, x, y, z, yaw);
  const sea = WATERS.at(-1).y;
  // The quay: a wall down into the water in 6 m lengths, paler and darker by turns, a kerb along its top, then a rail on posts and a bollard between.
  QUAYS.forEach(([x0, z0, x1, z1], q) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, yaw = Math.atan2(ux, uz), n = Math.round(L / 6);
    const top = height((x0 + x1) / 2 - uz * 1.5, (z0 + z1) / 2 + ux * 1.5), alt = height((x0 + x1) / 2 + uz * 1.5, (z0 + z1) / 2 - ux * 1.5), y = Math.max(top, alt), s = top > alt ? 1 : -1;   // s: the land's side
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * L / n, x = x0 + ux * u, z = z0 + uz * u, deep = y - sea + 1.6;
      box(still, 0.7, deep, L / n + 0.01, (k + q) % 2 ? STONE : 0x9d998b, x + uz * s * 0.35, y - deep / 2, z - ux * s * 0.35, yaw);
      box(still, 1.1, 0.24, L / n - 0.05, CAP, x + uz * s * 0.15, y + 0.06, z - ux * s * 0.15, yaw);
      add(still, new THREE.CylinderGeometry(0.17, 0.22, 0.6, 8), IRON, x + uz * s * 0.42, y + 0.45, z - ux * s * 0.42);
      box(still, 0.07, 0.07, L / n, WHITE, x, y + 1.02, z, yaw);
      box(still, 0.05, 0.05, L / n, WHITE, x, y + 0.6, z, yaw);
      for (const e of [0, 0.5]) box(still, 0.1, 1, 0.1, WHITE, x0 + ux * (k + e) * L / n, y + 0.55, z0 + uz * (k + e) * L / n, yaw);
      if (k % 3 === 1) add(still, new THREE.TorusGeometry(0.42, 0.15, 6, 12), 0x23262a, x + uz * s * 0.78, sea + 0.75, z - ux * s * 0.78, yaw + Math.PI / 2);   // a tyre for a fender
    }
  });
  const H = HARBOUR || {};
  for (const [x, z, yaw, color, len, mast] of H.boats || []) {
    const g = new THREE.Group(), W = len * 0.32, hull = new THREE.Shape([[-W / 2, -len / 2], [W / 2, -len / 2], [W / 2, len * 0.12], [W * 0.3, len * 0.36], [0, len / 2], [-W * 0.3, len * 0.36], [-W / 2, len * 0.12]].map(p => new THREE.Vector2(...p)));
    const slab = (high, up, c, k = 1) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(hull, { depth: high, bevelEnabled: false }).rotateX(Math.PI / 2), flat(c)); m.scale.set(k, 1, k); m.position.y = up + high; g.add(m); };
    slab(1.1, -0.35, color); slab(0.14, 0.75, WHITE, 1.05); slab(0.05, 0.87, WOOD, 0.9);
    if (mast) {
      add(g, new THREE.CylinderGeometry(0.05, 0.07, len * 1.15, 6), WOOD, 0, 0.8 + len * 0.57, len * 0.08);
      box(g, 0.08, 0.08, len * 0.48, WOOD, 0, 1.75, -len * 0.16); box(g, 0.2, 0.22, len * 0.44, WHITE, 0, 1.92, -len * 0.16);   // the boom with its sail furled
      box(g, W * 0.6, 0.4, len * 0.26, WHITE, 0, 1.1, len * 0.2);
    } else {                                              // a lobster boat: a wheelhouse forward, a post for the pots, a float or two aboard
      box(g, W * 0.72, 1.5, len * 0.26, WHITE, 0, 1.6, len * 0.12); box(g, W * 0.86, 0.12, len * 0.36, color, 0, 2.4, len * 0.1);
      box(g, W * 0.74, 0.5, len * 0.2, 0x38505e, 0, 1.95, len * 0.13);
      box(g, 0.08, 1.8, 0.08, IRON, W * 0.3, 1.7, -len * 0.25); box(g, 0.9, 0.45, 0.6, DARK, -W * 0.12, 1.12, -len * 0.3);
      add(g, new THREE.SphereGeometry(0.17, 6, 5), 0xe8742c, W * 0.2, 1.05, -len * 0.38);
    }
    bakeFlat(g);
    g.position.set(x, sea, z); g.rotation.y = yaw;
    out.add(g); boats.push(g);
  }
  for (const [x, z, color] of H.tables || []) {
    const y = height(x, z);
    add(still, new THREE.CylinderGeometry(0.5, 0.5, 0.06, 10), WHITE, x, y + 0.74, z); box(still, 0.08, 2.3, 0.08, IRON, x, y + 1.15, z);
    add(still, new THREE.ConeGeometry(1.35, 0.5, 8), color, x, y + 2.35, z);
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + x, cx = x + Math.sin(a) * 0.95, cz = z + Math.cos(a) * 0.95; box(still, 0.4, 0.06, 0.4, color, cx, y + 0.45, cz, a); box(still, 0.4, 0.45, 0.05, color, cx + Math.sin(a) * 0.2, y + 0.7, cz + Math.cos(a) * 0.2, a); box(still, 0.3, 0.44, 0.3, IRON, cx, y + 0.21, cz, a); }
  }
  for (const [x, z, yaw] of H.benches || []) {
    const y = height(x, z), dx = -Math.sin(yaw), dz = -Math.cos(yaw);
    box(still, 1.8, 0.08, 0.5, WOOD, x, y + 0.46, z, yaw); box(still, 1.8, 0.45, 0.07, WOOD, x + dx * 0.25, y + 0.75, z + dz * 0.25, yaw);
    for (const s of [-0.7, 0.7]) box(still, 0.1, 0.46, 0.45, IRON, x + Math.cos(yaw) * s, y + 0.22, z - Math.sin(yaw) * s, yaw);
  }
  (H.tubs || []).forEach(([x, z], n) => {
    const y = height(x, z);
    add(still, new THREE.CylinderGeometry(0.5, 0.4, 0.5, 9), DARK, x, y + 0.25, z); add(still, new THREE.CylinderGeometry(0.53, 0.53, 0.07, 9), IRON, x, y + 0.42, z);
    add(still, new THREE.IcosahedronGeometry(0.48, 0), 0x4f7a3c, x, y + 0.62, z);
    for (let k = 0; k < 7; k++) add(still, new THREE.IcosahedronGeometry(0.13, 0), FLOWERS[(n + (k & 1)) % 4], x + Math.sin(k * 2.4) * 0.34, y + 0.9 - 0.02 * k, z + Math.cos(k * 2.4) * 0.34);
  });
  (H.pots || []).forEach(([x, z], n) => {
    const y = height(x, z);
    for (let k = 0; k < 5; k++) { const cx = x + (k % 3 - 1) * 0.95 + (k > 2 ? 0.45 : 0), up = k > 2 ? 0.72 : 0.24; box(still, 0.85, 0.42, 0.6, n % 2 ? WOOD : 0x4f6b5a, cx, y + up, z); for (const s of [-0.2, 0.2]) box(still, 0.05, 0.46, 0.63, DARK, cx + s, y + up, z); }
    for (let k = 0; k < 3; k++) add(still, new THREE.SphereGeometry(0.16, 6, 5), [0xe8742c, 0xf2efe6, 0x2f7fb8][k], x - 1 + k * 0.4, y + 0.16, z + 0.6);
    add(still, new THREE.TorusGeometry(0.28, 0.07, 5, 10), ROPE, x + 1.1, y + 0.08, z + 0.6).rotation.x = Math.PI / 2;
  });
  for (const [x1, z1, x2, z2] of H.bunting || []) {
    const TALL = 5, y1 = height(x1, z1) + TALL, y2 = height(x2, z2) + TALL, L = Math.hypot(x2 - x1, z2 - z1), N = Math.round(L / 0.8), yaw = Math.atan2(x2 - x1, z2 - z1);
    for (const [x, y, z] of [[x1, y1, z1], [x2, y2, z2]]) { box(still, 0.12, TALL, 0.12, WHITE, x, y - TALL / 2, z); add(still, new THREE.SphereGeometry(0.14, 6, 5), 0xf2c531, x, y + 0.08, z); }
    const at = t => new THREE.Vector3(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - 0.1 - Math.min(5, L * 0.16) * t * (1 - t), z1 + (z2 - z1) * t);
    for (let k = 0; k < N; k++) {
      const a = at(k / N), b = at((k + 1) / N), wire = box(still, 0.02, 0.02, a.distanceTo(b), WHITE, ...a.clone().lerp(b, 0.5).toArray());
      wire.lookAt(b);
      if (k) add(still, new THREE.ConeGeometry(0.2, 0.42, 3).scale(1, 1, 0.12).rotateX(Math.PI).rotateY(Math.PI / 2), FLAGS[k % 5], a.x, a.y - 0.22, a.z, yaw);
    }
  }
  bakeFlat(still);
  still.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  out.add(still);
  // The boats sit in the water and move with it.
  return { mesh: out, frame(t) { boats.forEach((g, k) => { g.position.y = sea + 0.06 * Math.sin(t * 0.9 + k * 1.7); g.rotation.z = 0.03 * Math.sin(t * 0.7 + k * 2.3); g.rotation.x = 0.012 * Math.sin(t * 0.8 + k); }); } };
}
