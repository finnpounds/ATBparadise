// A small harbour as drawn: the quay's stone face with its kerb, bollards and rail, the boats tied up along it, and what stands about the
// square (café tables, benches, flower tubs, lobster pots, bunting). Starling Island (Finn, 2026-12-22: "more fun town and starting zone").
// Looks only, but for the rail: world.js makes that solid (QUAYS).
//
// `places.harbour` holds lists: boats [x, z, yaw, hull colour, length, mast?], tables [x, z, umbrella colour], benches [x, z, yaw],
// tubs [x, z] (flowers), pots [x, z] (lobster pots and floats), bunting [x, z, x2, z2] (a pole at each end). And for the station's
// forecourt: stones [x0, z0, x1, z1] (flagged ground), luggage [x, z, yaw] (a trolley of trunks), racks [x, z, yaw], clocks [x, z].
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const STONE = 0xa9a596, CAP = 0xcfcaba, IRON = 0x2e3a3a, WOOD = 0x8b6d47, DARK = 0x5a4632, ROPE = 0xd8cba6, WHITE = 0xf2efe6;
const FLAGS = [0xe63946, 0xf2c531, 0x2f7fb8, 0xf2efe6, 0x3aa35a], FLOWERS = [0xd9604c, 0xe8b64a, 0xb36aa8, 0xf2efe6];
const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });

export function buildHarbour({ QUAYS, HARBOUR, WATERS, BUILDINGS, PLAZAS, height, nearestPath, facing }) {
  const out = new THREE.Group(), still = new THREE.Group(), boats = [], glints = [];      // glints: a candle in a jar on each café table (hygge.js)
  const add = (to, geo, color, x, y, z, yaw = 0) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.rotation.y = yaw; to.add(m); return m; };
  const box = (to, w, h, d, color, x, y, z, yaw) => add(to, new THREE.BoxGeometry(w, h, d), color, x, y, z, yaw);
  const sea = HARBOUR?.sea ?? WATERS.findLast(w => !w.late)?.y ?? 0;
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
    glints.push({ x: x + 0.2, y: y + 0.83, z: z + 0.16, r: 0.6, jar: true, pool: 1.5, ground: y });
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
  for (const [x0, z0, x1, z1] of H.stones || []) {          // flags about 1.5 m across, each lying on the ground under it, with worn corners to the whole
    const nx = Math.round((x1 - x0) / 1.5), nz = Math.round((z1 - z0) / 1.5), w = (x1 - x0) / nx, d = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      if ((i === 0 || i === nx - 1) && (k === 0 || k === nz - 1)) continue;
      const x = x0 + (i + 0.5) * w, z = z0 + (k + 0.5) * d, y = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => height(x + a * w / 2, z + b * d / 2)));
      box(still, w - 0.07, 0.2, d - 0.07, [0xb9b2a0, 0xafa896, 0xc2bba9][(i * 5 + k * 3) % 3], x, y - 0.07, z);
    }
  }
  for (const [x, z, yaw] of H.luggage || []) {
    const y = height(x, z), c = Math.cos(yaw), s = Math.sin(yaw), on = (u, up, v, w, h, d, color) => box(still, w, h, d, color, x + c * u + s * v, y + up, z - s * u + c * v, yaw);
    on(0, 0.5, 0, 2, 0.1, 1, WOOD); on(-0.98, 0.95, 0, 0.07, 0.9, 0.9, IRON);
    for (const u of [-0.65, 0.65]) for (const v of [-0.5, 0.5]) add(still, new THREE.CylinderGeometry(0.24, 0.24, 0.07, 12).rotateX(Math.PI / 2), IRON, x + c * u + s * v, y + 0.26, z - s * u + c * v, yaw);
    on(-0.45, 0.8, 0, 0.8, 0.5, 0.7, 0x7a3b2c); on(-0.45, 0.8, 0, 0.1, 0.52, 0.72, ROPE); on(0.42, 0.74, 0.05, 0.7, 0.38, 0.6, 0x2f5d62); on(0.4, 1.06, 0, 0.55, 0.26, 0.42, 0xc99a3a); on(-0.45, 1.16, 0.05, 0.5, 0.22, 0.4, WHITE);
  }
  for (const [x, z, yaw] of H.racks || []) for (let k = -2; k <= 2; k++) add(still, new THREE.TorusGeometry(0.4, 0.035, 5, 10, Math.PI), 0x2f7fb8, x + Math.cos(yaw) * k * 0.75, height(x, z) + 0.4, z - Math.sin(yaw) * k * 0.75, yaw + Math.PI / 2);
  for (const [x, z] of H.clocks || []) {                    // a green post with a face each way, at ten past ten
    const y = height(x, z);
    add(still, new THREE.CylinderGeometry(0.08, 0.13, 3.2, 8), 0x2f5d3a, x, y + 1.6, z); add(still, new THREE.CylinderGeometry(0.24, 0.3, 0.4, 8), 0x2f5d3a, x, y + 0.2, z);
    add(still, new THREE.CylinderGeometry(0.52, 0.52, 0.3, 16).rotateZ(Math.PI / 2), 0x2f5d3a, x, y + 3.6, z); add(still, new THREE.CylinderGeometry(0.44, 0.44, 0.34, 16).rotateZ(Math.PI / 2), 0xf7efd8, x, y + 3.6, z);
    for (const s of [-1, 1]) for (const [len, lean] of [[0.24, 1.05], [0.34, -1.05]]) box(still, 0.03, len, 0.045, IRON, x + s * 0.18, y + 3.6 + Math.cos(lean) * len / 2, z - s * Math.sin(lean) * len / 2).rotation.x = -s * lean;
  }
  gardens(BUILDINGS, PLAZAS, height, nearestPath, facing, box, add, still);
  bakeFlat(still);
  still.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  out.add(still);
  // The boats sit in the water and move with it.
  return { glints, mesh: out, frame(t) { boats.forEach((g, k) => { g.position.y = sea + 0.06 * Math.sin(t * 0.9 + k * 1.7); g.rotation.z = 0.03 * Math.sin(t * 0.7 + k * 2.3); g.rotation.x = 0.012 * Math.sin(t * 0.8 + k); }); } };
}

// The homes and shops as lived in: flagstones from each door to the way past it, flower beds under the windows, a picket fence, and beside a house, where
// there is room, washing on a line, a vegetable patch or a woodpile. Low things only: a bike rides over them.
function gardens(BUILDINGS, PLAZAS, height, nearestPath, facing, box, add, to) {
  const paved = (x, z) => PLAZAS.some(([x0, z0, x1, z1]) => x > x0 - 0.5 && x < x1 + 0.5 && z > z0 - 0.5 && z < z1 + 0.5);
  const WASH = [0xf2efe6, 0x2f7fb8, 0xd9604c, 0xe8b64a, 0x7a9a7e, 0xf2efe6], LEAF = 0x4f7a3c;
  let nth = 0;
  BUILDINGS.forEach((b, n) => {
    if (!b.front) return;
    // u along the front, v out from it, as townMesh.js has them.
    const [alongX, s] = facing(b);
    const W = alongX ? b.w : b.d, deep = (alongX ? b.d : b.w) / 2, where = (u, v) => [b.x + (alongX ? u : s * (deep + v)), b.z + (alongX ? s * (deep + v) : u)];
    const put = (u, v, up, w, h, d, color, turn = 0) => { const [x, z] = where(u, v); return box(to, w, h, d, color, x, height(x, z) + up, z, (alongX ? 0 : Math.PI / 2) + turn); };
    const ball = (u, v, up, r, color) => { const [x, z] = where(u, v); return add(to, new THREE.IcosahedronGeometry(r, 0), color, x, height(x, z) + up, z); };
    const onWay = (x, z, room) => { const [d, q] = nearestPath(x, z); return d < q.half + room; };
    for (let v = b.porch ? 3 : 0.7, k = 0; v < 16; v += 0.95, k++) {      // the flagstones, a little out of line
      const u = Math.sin(k * 2.3 + n) * 0.16, [x, z] = where(u, v);
      if (onWay(x, z, 0.5) || paved(x, z)) break;
      put(u, v, 0.03, 1.05 + 0.2 * Math.sin(k * 1.7), 0.08, 0.72, k % 3 ? 0xb9b2a0 : 0xa9a28f, 0.12 * Math.sin(k * 3.1 + n));
    }
    if (!b.front.house) return;
    if (!b.porch) for (const e of [-1, 1]) for (let u = 1.5; u < W / 2 - 0.3; u += 0.55) {
      ball(e * u, 0.5, 0.14, 0.32, LEAF);
      ball(e * u + 0.12, 0.62, 0.42 + 0.1 * Math.sin(u * 5 + n), 0.13, FLOWERS[(n + Math.round(u * 2)) % 4]);
    }
    // A low picket fence along the front garden, open at the path, where there is grass for one.
    if (!b.porch) for (const e of [-1, 1]) for (let u = 1.1; u < W / 2 + 0.4; u += 0.36) {
      const [x, z] = where(e * u, 3.4);
      if (onWay(x, z, 1) || paved(x, z)) continue;
      put(e * u, 3.4, 0.36, 0.11, 0.72, 0.05, WHITE);
      put(e * u, 3.36, 0.5, 0.36, 0.06, 0.04, WHITE); put(e * u, 3.36, 0.22, 0.36, 0.06, 0.04, WHITE);
    }
    // Beside it, on whichever side has five metres clear of other houses and the trails.
    const clear = e => [1.2, 3, 5.2].every(o => [-1, -4].every(v => { const [x, z] = where(e * (W / 2 + o), v); return !onWay(x, z, 0.8) && !paved(x, z) && !BUILDINGS.some(q => q !== b && Math.abs(q.x - x) < q.w / 2 + 0.4 && Math.abs(q.z - z) < q.d / 2 + 0.4); }));
    const e = [1, -1].find(clear), kind = nth++ % 3, at = o => e * (W / 2 + o);
    if (!e) return;
    if (kind === 0) {                                       // washing out
      for (const o of [0.9, 5.3]) { put(at(o), -2.5, 0.95, 0.09, 1.9, 0.09, WHITE); put(at(o), -2.5, 1.85, 0.08, 0.08, 0.9, WHITE); }
      put(at(3.1), -2.5, 1.86, 4.4, 0.02, 0.02, ROPE);
      for (let k = 0; k < 5; k++) { const h = 0.45 + 0.32 * ((k * 7 + n) % 3) / 2; put(at(1.5 + k * 0.8), -2.5, 1.84 - h / 2, 0.52, h, 0.03, WASH[(k + n) % 6], 0.1 * Math.sin(k * 2)); }
      put(at(1.1), -1.7, 0.16, 0.6, 0.32, 0.42, 0xb58a54);
    } else if (kind === 1) {                                // beans, lettuces and pumpkins
      for (let r = 0; r < 3; r++) {
        put(at(3), -1 - r * 1.2, 0.05, 4.2, 0.16, 0.7, 0x5d4430);
        for (let k = 0; k < 6; k++) {
          const u = at(1.2 + k * 0.72), v = -1 - r * 1.2;
          if (r === 0) { put(u, v, 0.75, 0.04, 1.5, 0.04, WOOD, 0.4); ball(u, v, 0.45, 0.2, LEAF); ball(u, v, 0.95, 0.16, 0x6b9a4a); }
          else ball(u, v, 0.22, r === 1 ? 0.2 : 0.17 + 0.05 * (k % 2), r === 1 ? 0x7fae55 : 0xe08a35);
        }
      }
    } else {                                                // a woodpile under a little roof, and a chair in the sun
      for (let r = 0; r < 4; r++) for (let k = 0; k < 8 - (r > 2); k++) { const [x, z] = where(at(1.1 + k * 0.32), -3.4); const l = add(to, new THREE.CylinderGeometry(0.15, 0.15, 0.9, 6).rotateX(Math.PI / 2), (k + r) % 3 ? 0x8a6238 : 0xa87a48, x, height(x, z) + 0.16 + r * 0.28, z); l.rotation.y = alongX ? 0 : Math.PI / 2; }
      put(at(2.2), -3.4, 1.42, 3, 0.08, 1.3, 0x46586a);
      for (const o of [0.8, 3.6]) put(at(o), -3.4, 0.7, 0.09, 1.4, 0.09, DARK);
      put(at(2.4), -0.9, 0.42, 0.62, 0.07, 0.6, 0x2f7fb8); put(at(2.4), -1.2, 0.72, 0.62, 0.62, 0.07, 0x2f7fb8); for (const o of [2.12, 2.68]) put(at(o), -0.9, 0.3, 0.07, 0.6, 0.6, 0x2f7fb8);
    }
  });
}
