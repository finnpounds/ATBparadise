// How the skill tree looks (skills.js has the rules, treespot.js where it stands): an old apple tree trained flat along wires between two
// posts, a bough each side on four tiers. An apple for each skill: a brown bud, a small green one, or a big red one (the size tells them
// apart too, not the color alone). It leafs, blossoms, turns and goes bare with the year; the apples stay on all winter. A finished
// branch has something of its teacher's hung from its wire. Two draw calls, plus one for the lantern. No rules here.
import * as THREE from 'three';
import { hang } from './treethings.js';

const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const WIDE = 2.75, TIER = 0.5, LOW = 0.62, TOP = LOW + 3 * TIER;
export const side = k => k % 2 ? 1 : -1;
// Where bough k is, u along it (0 at the trunk, 1 at the tip), in the tree's own space (x along the wires, z out to the front).
export function along(k, u) {
  const t = Math.floor(k / 2), long = WIDE * (1 - t * 0.07), rise = Math.min(1, u / 0.16);
  const y = LOW + t * TIER - 0.2 * (1 - rise) ** 2 + 0.035 * Math.sin(u * 7 + k * 1.7) + 0.05 * u * u;
  return [side(k) * (0.05 + u * long), y, 0.03 * Math.sin(u * 9 + k)];
}
const spur = i => 0.17 + i * 0.112;
export const appleAt = (k, i) => { const [x, y, z] = along(k, spur(i)); return [x, y - 0.085, z + 0.06]; };
export const giftAt = k => { const [x, y, z] = along(k, 0.6); return [x + side(k) * 0.17, y - 0.03, z + 0.11]; };

// The leaves' colors, how many, blossom and snow, from the season where it stands (seasons.js).
export function dressFor(S) {
  const turn = S.turn ?? 0, fresh = S.fresh ?? 0, C = new THREE.Color(), D = new THREE.Color();
  const leaf = [[0x5f8f3a, 0x8a9a3a], [0x79a445, 0xb39a35], [0x4b7a33, 0xc07a2c], [0x6a9a3e, 0x6f8f3a], [0x588838, 0x9a9038]].map(([a, b]) => C.setHex(a).lerp(D.setHex(0x96c257), fresh * 0.55).lerp(D.setHex(b), turn).getHex());
  const t = S.t ?? 5, bloom = Math.max(0, 1 - Math.abs(t - 2.05) / 0.75);          // apples flower a little after the cherries: early to mid May
  return { leaf, much: S.leaves ?? 1, blossom: S.leaves > 0.98 && !turn && !fresh ? 0 : bloom, snow: S.snow > 0.3 ? 1 : 0 };
}

// got[k][i]: 0 not yet, 1 done, 2 got down, -1 a red one that has been eaten today. hung: which branches have their gift on (k).
export function treeMesh({ got, leaf, much = 1, snow = 0, blossom = 0, hung = [], things = null, strung = null }) {      // things: ids by bough, for a tree hung with one small thing for each skill and no apples (treethings.js)
  const g = new THREE.Group(), rnd = dice(4711), pos = [], nor = [], col = [], C = new THREE.Color();
  const v = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  const tri = (a, b, c, r, gg, bb, n) => {
    if (!n) { A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); A.cross(B).normalize(); n = [A.x, A.y, A.z]; }
    pos.push(...a, ...b, ...c); nor.push(...n, ...n, ...n); col.push(r, gg, bb, r, gg, bb, r, gg, bb);
  };
  const tube = (pts, sides, c, rough = 0.28) => {        // pts: [x, y, z, r]
    C.set(c); const { r: cr, g: cg, b: cb } = C;
    const rings = pts.map((p, n) => {
      const a = pts[Math.max(0, n - 1)], b = pts[Math.min(pts.length - 1, n + 1)], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const up = Math.abs(d.y) > 0.8 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), s = new THREE.Vector3().crossVectors(d, up).normalize(), t = new THREE.Vector3().crossVectors(s, d);
      return Array.from({ length: sides }, (_, i) => { const w = i / sides * 6.283, r = p[3]; return [p[0] + (s.x * Math.cos(w) + t.x * Math.sin(w)) * r, p[1] + (s.y * Math.cos(w) + t.y * Math.sin(w)) * r, p[2] + (s.z * Math.cos(w) + t.z * Math.sin(w)) * r]; });
    });
    for (let n = 0; n + 1 < rings.length; n++) for (let i = 0; i < sides; i++) {
      const a = rings[n][i], b = rings[n][(i + 1) % sides], c1 = rings[n + 1][i], d = rings[n + 1][(i + 1) % sides], k = 1 - rough / 2 + rough * rnd();
      tri(a, d, b, cr * k, cg * k, cb * k); tri(a, c1, d, cr * k, cg * k, cb * k);
    }
  };
  // Any geometry, placed and colored, into the one mesh.
  const add = (geo, c, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
    const f = geo.index ? geo.toNonIndexed() : geo, p = f.attributes.position, n = f.attributes.normal;
    m4.compose(P.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), S.set(sx, sy, sz)); C.set(c);
    const nm = new THREE.Matrix3().getNormalMatrix(m4);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(C.r, C.g, C.b); }
    geo.dispose(); if (f !== geo) f.dispose();
  };

  const BARK = 0x7a6450, POST = 0x8a7358;
  tube([[0, -0.25, 0, 0.13], [0, -0.02, 0, 0.11], [0.015, 0.12, 0, 0.085], [-0.02, 0.5, 0.01, 0.07], [0.015, 1, 0, 0.06], [-0.01, 1.5, 0.01, 0.05], [0, TOP - 0.12, 0, 0.042], [0.01, TOP + 0.06, 0, 0.026], [0, TOP + 0.2, 0, 0.008]], 8, BARK);
  for (let k = 0; k < 8; k++) tube(Array.from({ length: 13 }, (_, n) => { const u = n / 12; return [...along(k, u), 0.034 * (1 - u * 0.72)]; }), 5, BARK);
  const N = 18, ROW = 0.37, rise = strung ? ROW * (Math.ceil(strung.length / N) - 1) : 0, HIGH = TOP + (strung ? 0.62 + rise : 0.32); g.userData.rise = rise; for (const x of [-WIDE - 0.22, WIDE + 0.22]) { tube([[x, -0.9, -0.04, 0.045], [x, HIGH, -0.04, 0.042]], 6, POST); tube([[x, HIGH, -0.04, 0.05], [x, HIGH + 0.03, -0.04, 0.01]], 6, POST); }
  for (let t = 0; t < 4; t++) tube([[-WIDE - 0.2, LOW + t * TIER, -0.05, 0.004], [WIDE + 0.2, LOW + t * TIER, -0.05, 0.004]], 3, 0x9aa0a4);

  // Leaves: a few round a spur at every skill learnt, and a thin scatter on the rest of the wood. A leaf is folded along its middle.
  const L = 0.085, W = 0.029, leafP = [[0, 0, 0], [W, L * 0.5, 0.012], [0, L, 0], [-W, L * 0.5, 0.012]];
  for (let k = 0; k < 8; k++) for (let i = 0; i < 8; i++) {
    const [x, y, z] = along(k, spur(i)), on = got[k][i], n = Math.round((on ? 30 + Math.abs(on) * 4 : 4) * much);
    for (let j = 0; j < n; j++) {
      const s = 0.75 + rnd() * 0.5;
      m4.compose(P.set(x + (rnd() - 0.5) * (on ? 0.3 : 0.24), y + (rnd() - 0.24) * (on ? 0.23 : 0.08), z + (rnd() - 0.42) * 0.17), q.setFromEuler(e.set((rnd() - 0.3) * 1.5, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 3.4)), S.set(s, s, s));
      const p = leafP.map(c => v.set(...c).applyMatrix4(m4).toArray());
      v.set(0, 0.75, 0.66).transformDirection(m4); const nn = [v.x, v.y, v.z];
      C.setHex(leaf[Math.floor(rnd() * leaf.length)]);
      tri(p[0], p[1], p[2], C.r, C.g, C.b, nn); tri(p[0], p[2], p[3], C.r, C.g, C.b, nn);
    }
    if (things) hang(add, tube, things[k][i], on, x, y, z + 0.06, 0.5 * Math.sin(k * 2.3 + i * 1.9));
    else if (on) { const [ax, ay, az] = appleAt(k, i); tube([[ax, ay + 0.02, az, 0.003], [ax, ay + 0.1, az - 0.03, 0.004]], 3, 0x4a3a28); }
    if (blossom && on) for (let j = 0; j < Math.round(7 * blossom); j++) add(new THREE.OctahedronGeometry(0.024, 0), j % 3 ? 0xfdf4f2 : 0xf3b8c4, x + (rnd() - 0.5) * 0.2, y + (rnd() - 0.2) * 0.14, z + 0.03 + rnd() * 0.08, 0, 0, 0, 1, 0.6, 1);
  }
  if (snow) for (let k = 0; k < 8; k++) for (let n = 0; n < 20; n++) {
    const a = along(k, n / 20), b = along(k, (n + 1) / 20), h = 0.047 * (1 - n / 30), w = 0.03;
    for (const s of [-1, 1]) { const A1 = [a[0], a[1] + h, a[2]], B1 = [b[0], b[1] + h, b[2]], a2 = [a[0], a[1] + 0.012, a[2] + s * w], b2 = [b[0], b[1] + 0.012, b[2] + s * w]; tri(A1, B1, b2, 0.92, 0.94, 0.97); tri(A1, b2, a2, 0.92, 0.94, 0.97); }
  }
  for (const k of hung) gift(k, add, tube);
  // A string along the top, for a story's tree: strung, a thing (as solid() has it, stood on y 0) or null for each place on it, 18 to a string, the first string the lowest.
  if (strung) {
    const X = i => (i % N - (N - 1) / 2) * 0.315 + (i % N < N / 2 ? -0.05 : 0.05), sag = (x, i) => TOP + 0.58 + ROW * Math.floor(i / N) - 0.09 * (1 - (x / (WIDE + 0.22)) ** 2), e1 = new THREE.Matrix4(), box = new THREE.Box3();
    for (let k = 0; k < strung.length; k += N) tube(Array.from({ length: 25 }, (_, i) => { const x = (i / 12 - 1) * (WIDE + 0.22); return [x, sag(x, k), 0.02, 0.006]; }), 4, 0xe8dfc8);
    strung.forEach((spec, i) => {
      const x = X(i), y = sag(x, i); if (!spec) { add(new THREE.TorusGeometry(0.03, 0.0042, 5, 12), 0xe8dfc8, x, y - 0.036, 0.02); return; }
      const parts = spec.map(([g, c, a = 0, b = 0, d = 0, rx = 0, ry = 0, rz = 0]) => { const q1 = g.clone().applyMatrix4(e1.makeRotationFromEuler(e.set(rx, ry, rz)).setPosition(a, b, d)); q1.computeBoundingBox(); return [q1, c]; });
      box.makeEmpty(); for (const [g] of parts) box.union(g.boundingBox); const k = 0.23 / Math.max(0.09, box.max.y - box.min.y, (box.max.x - box.min.x) * 0.9), mx = (box.max.x + box.min.x) / 2;
      tube([[x, y, 0.02, 0.004], [x, y - 0.06, 0.03, 0.004]], 3, 0xe8dfc8); for (const [g, c] of parts) { g.translate(-mx, -box.max.y, 0); add(g, c, x, y - 0.055, 0.03, 0, 0.25 * Math.sin(i * 1.9), 0, k); }
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const wood = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); wood.castShadow = true; g.add(wood);

  // The apples: one instanced mesh, a dimple at each end.
  const ag = new THREE.SphereGeometry(1, 10, 7), p = ag.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), r = Math.hypot(p.getX(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * (1 + 0.07 * y), y * 0.9 - 0.24 * Math.max(0, 1 - r * 1.9) * Math.sign(y), p.getZ(i) * (1 + 0.07 * y)); }
  ag.computeVertexNormals();
  const am = new THREE.InstancedMesh(ag, new THREE.MeshPhongMaterial({ shininess: 42, specular: 0x3a3a3a }), 64), RED = [0xc3281f, 0xb32018, 0xcf3a26], GREEN = [0x9fbf3f, 0x8fb238, 0xaeca50];
  for (let k = 0; k < 8; k++) for (let i = 0; i < 8; i++) {
    const s = got[k][i], [x, y, z] = appleAt(k, i), r = things || s < 0 ? 0.0001 : s === 2 ? 0.056 : s === 1 ? 0.034 : 0.013;
    am.setMatrixAt(k * 8 + i, m4.compose(P.set(x, y + (s ? 0 : 0.075), z), q.setFromEuler(e.set((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5)), S.set(r, s ? r : r * 1.7, r)));
    am.setColorAt(k * 8 + i, C.set(s === 2 ? RED[(i + k) % 3] : s === 1 ? GREEN[(i + k) % 3] : 0xb98a72));
  }
  am.castShadow = true; am.frustumCulled = false; g.add(am);
  if (hung.includes(4)) { const [x, y, z] = giftAt(4), f = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc46b })); f.position.set(x, y - 0.2, z); f.name = 'flame'; g.add(f); }
  g.userData.triangles = pos.length / 9 + 64 * ag.index.count / 3;
  return g;
}

// What each teacher hangs on a finished branch, on a bit of string from the wire.
function gift(k, add, tube) {
  const [x, y, z] = giftAt(k), cyl = (r, R, h, n = 10, open = false) => new THREE.CylinderGeometry(r, R, h, n, 1, open), ball = r => new THREE.SphereGeometry(r, 9, 7);
  tube([[x, y + 0.03, z - 0.08, 0.003], [x, y - 0.1, z, 0.003]], 3, 0xe8dfc8);
  const Y = y - 0.1;
  if (k === 0) { add(new THREE.TorusGeometry(0.075, 0.012, 5, 16), 0x2a2a2a, x, Y - 0.075, z); for (let i = 0; i < 3; i++) add(cyl(0.004, 0.004, 0.14, 4), 0xc9ccd0, x, Y - 0.075, z, 0, 0, i * Math.PI / 3); add(cyl(0.012, 0.012, 0.03, 8), 0xb8bbc0, x, Y - 0.075, z, Math.PI / 2); }   // Kai: a wheel off something small
  if (k === 1) { add(cyl(0.07, 0.07, 0.007, 18), 0xb9bdc2, x, Y - 0.07, z, Math.PI / 2); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; add(new THREE.BoxGeometry(0.012, 0.02, 0.006), 0xb9bdc2, x + Math.sin(a) * 0.075, Y - 0.07 + Math.cos(a) * 0.075, z, 0, 0, -a); } add(cyl(0.022, 0.022, 0.009, 10), 0x5a5048, x, Y - 0.07, z, Math.PI / 2); }   // Dana: a cog
  if (k === 2) { add(cyl(0.011, 0.014, 0.17, 8), 0xd6ad78, x, Y - 0.09, z); add(cyl(0.001, 0.009, 0.05, 6), 0xd6ad78, x, Y + 0.015, z); add(cyl(0.014, 0.014, 0.085, 8), 0xc99a63, x, Y - 0.045, z, 0, 0, Math.PI / 2); add(cyl(0.031, 0.018, 0.024, 10), 0xc99a63, x - 0.05, Y - 0.045, z, 0, 0, Math.PI / 2); add(cyl(0.027, 0.018, 0.024, 10), 0xc99a63, x + 0.05, Y - 0.045, z, 0, 0, -Math.PI / 2);
    tube([[x, Y - 0.05, z + 0.01, 0.0025], [x + 0.03, Y - 0.16, z + 0.015, 0.0025], [x + 0.055, Y - 0.2, z + 0.01, 0.0025]], 3, 0xf2efe6); add(ball(0.036), 0x3f7fae, x + 0.06, Y - 0.23, z); }                       // Bea: her old kendama
  if (k === 3) { add(new THREE.BoxGeometry(0.13, 0.15, 0.006), 0xf4efe2, x, Y - 0.08, z); for (const [dx, dy, w, h] of [[-0.02, 0, 0.012, 0.08], [0.02, 0.03, 0.04, 0.012], [0.035, 0.01, 0.012, 0.04], [0.02, -0.008, 0.04, 0.012], [0.004, -0.024, 0.012, 0.03], [0.02, -0.038, 0.04, 0.012]]) add(new THREE.BoxGeometry(w, h, 0.004), 0x23282b, x + dx, Y - 0.08 + dy, z + 0.005); }   // Remy: a race plate, 12
  if (k === 4) { add(cyl(0.045, 0.05, 0.018, 8), 0x2f4a3a, x, Y - 0.15, z); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; add(cyl(0.004, 0.004, 0.1, 4), 0x2f4a3a, x + Math.sin(a) * 0.042, Y - 0.095, z + Math.cos(a) * 0.042); } add(cyl(0.012, 0.05, 0.035, 8), 0x2f4a3a, x, Y - 0.03, z); }   // Ola: a lantern, lit after dark
  if (k === 5) { add(cyl(0.035, 0.035, 0.1, 12), 0xc7ccd0, x, Y - 0.06, z, 0.1, 0, 0.12); add(cyl(0.0355, 0.0355, 0.06, 12, true), 0xb4432e, x, Y - 0.06, z, 0.1, 0, 0.12); add(cyl(0.006, 0.006, 0.002, 7), 0x161616, x + 0.004, Y - 0.05, z + 0.036, Math.PI / 2); add(cyl(0.006, 0.006, 0.002, 7), 0x161616, x - 0.012, Y - 0.075, z + 0.035, Math.PI / 2); }   // Sam: the first can you ever hit
  if (k === 6) { add(cyl(0.042, 0.036, 0.07, 12, true), 0x3d6f9c, x, Y - 0.05, z, 0.25); add(cyl(0.036, 0.036, 0.004, 12), 0x3d6f9c, x, Y - 0.084, z - 0.009, 0.25); add(new THREE.TorusGeometry(0.042, 0.004, 4, 14), 0xf3f1ea, x, Y - 0.016, z + 0.009, Math.PI / 2 + 0.25); add(new THREE.TorusGeometry(0.022, 0.005, 5, 10), 0x3d6f9c, x + 0.05, Y - 0.05, z); }   // June: her second best cup
  if (k === 7) { add(cyl(0.001, 0.035, 0.11, 4), 0xf2efe6, x, Y - 0.06, z, 0, 0.4); add(new THREE.BoxGeometry(0.12, 0.02, 0.035), 0xb5562c, x, Y - 0.125, z); add(new THREE.BoxGeometry(0.016, 0.016, 0.02), 0xb5562c, x + 0.066, Y - 0.121, z); }   // Dez: a boat they whittled
}
export function dispose(g) { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.removeFromParent(); }
