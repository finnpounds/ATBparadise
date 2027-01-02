// The orchard of Seven Owners, on Old Chainstay: old apple trees in the meadow by West Branch, laid by the story (the island has none), and the
// one tree a bike was left against in 2007 (docs/owners.md). By 2015 its trunk has closed over the front of the front wheel; by 2026 more so, and it keeps it.
// orchard({ year, month }) gives the lot, placed; look at .crook for where a nest goes, .tips for the ends of the one tree's branches.
import * as THREE from 'three';
import { height } from '../world.js';
import { solid, C, dice } from '../second/props.js';
import { OWNERS_PLACES } from './places.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex(), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), mid = (a, b, k) => a + (b - a) * k;
// Where the trunk stands from the middle of the bike: ahead along it, and to its right.
export const TRUNK = { ahead: 0.7, right: 0.07 };

// Bark: a skin round a line of points, ridged, darker in the grooves; foot: how it spreads at the ground.
function bark3(lines, base) {
  const v = [], c = [], idx = [], col = new THREE.Color(), dark = new THREE.Color(shade(base, 0.52)), pale = new THREE.Color(shade(base, 1.22));
  for (const { pts, r, n = 14, foot = 0 } of lines) {
    const curve = new THREE.CatmullRomCurve3(pts), m = Math.max(3, Math.ceil(curve.getLength() / Math.max(0.045, r[0] * 0.6))), at = V(0, 0, 0), t = V(0, 0, 0), x = V(1, 0, 0), y = V(0, 0, 1), o0 = v.length / 3, seed = pts[0].x * 13 + pts[0].z * 7 + r[0] * 90;
    for (let i = 0; i <= m; i++) {
      const k = i / m; curve.getPointAt(k, at); curve.getTangentAt(k, t); y.crossVectors(t, x).normalize(); x.crossVectors(y, t).normalize(); const R = mid(r[0], r[1], k) * (1 + foot * Math.exp(-i * 0.9));
      for (let j = 0; j <= n; j++) { const a = j / n * Math.PI * 2, w = Math.sin(a * 5 + i * 0.35 + seed) * 0.5 + Math.sin(a * 3 - i * 0.6 + seed * 2) * 0.5, u = Math.sin(a * 7 + i * 1.7 + seed) * Math.cos(i * 1.1 + a), q = R * (1 + 0.075 * w + 0.035 * u + foot * 0.35 * Math.exp(-i * 0.9) * Math.sin(a * 4 + seed)); v.push(at.x + (x.x * Math.cos(a) + y.x * Math.sin(a)) * q, at.y + (x.y * Math.cos(a) + y.y * Math.sin(a)) * q, at.z + (x.z * Math.cos(a) + y.z * Math.sin(a)) * q); col.copy(dark).lerp(pale, Math.max(0, Math.min(1, 0.5 + 0.42 * w + 0.35 * u))); c.push(col.r, col.g, col.b); }
    }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = o0 + i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; return m;
}

// Nothing on the twigs low down on the side the nest is on: that is where it is all seen from.
export const low = q => q.z < 0.1 && q.y < 1.85;

// size: 1 is full grown (about 13 ft). dress: what is on the twigs ('bud', 'blossom', 'leaf', 'fall', 'bare'), fine: seen from a foot away.
export function apple({ size = 1, seed = 1, dress = 'leaf', fine = false, lean = 0, crook = false } = {}) {
  const r = dice(seed), bark = fine ? 0x857668 : 0x75675a, out = [], tips = [], lines = [], limb = (a, b, r0, r1, n = 7) => { const d = b.clone().sub(a), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())), m = a.clone().lerp(b, 0.5); out.push([C(r1, r0, d.length() * 1.04, n), shade(bark, 0.85 + 0.3 * r()), m.x, m.y, m.z, e.x, e.y, e.z], [ball(r1 * 1.02, 1), shade(bark, 0.95), b.x, b.y, b.z]); };
  const R = 0.05 + 0.14 * Math.max(0, size - 0.35) / 0.65, H = 0.75 + 0.55 * size;
  // The trunk in four pieces, a little crooked, wide at the foot.
  let at = V(0, -0.12, 0), w = R * 1.35; const trunk = [at.clone()];
  for (let i = 1; i <= 4; i++) { const p = V(lean * H * i / 4 + (r() - 0.5) * 0.06 * size, H * i / 4, (r() - 0.5) * 0.06 * size), w2 = R * (1.35 - 0.12 * i); if (!fine) limb(at, p, w, w2, 10); at = p; w = w2; trunk.push(p.clone()); }
  if (fine) lines.push({ pts: trunk, r: [R * 1.25, R * 0.8], n: 22, foot: 0.45 });
  const grow = (a, dir, len, thick, depth) => {
    const b = a.clone().addScaledVector(dir, len * 0.55), c = b.clone().addScaledVector(dir.clone().add(V((r() - 0.5) * 0.5, 0.18, (r() - 0.5) * 0.5)).normalize(), len * 0.45); if (fine) lines.push({ pts: [a.clone().addScaledVector(dir, -thick), a, b, c], r: [thick * 1.2, thick * 0.55], n: depth > 1 ? 12 : 7 }); else { limb(a, b, thick, thick * 0.8, 5); limb(b, c, thick * 0.8, thick * 0.6, 5); }
    if (!depth) { tips.push(c); return; }
    const n = 2 + (r() < 0.6 ? 1 : 0); for (let i = 0; i < n; i++) grow(i ? c : b, V(dir.x + (r() - 0.5) * 1.6, dir.y * 0.6 + 0.15 + r() * 0.35, dir.z + (r() - 0.5) * 1.6).normalize(), len * (0.62 + 0.2 * r()), thick * 0.56, depth - 1);
    if (r() < 0.5) tips.push(b);
  };
  const n = 4, first = crook ? -2.2 : r() * 6; for (let i = 0; i < n; i++) { const a = first + i / n * Math.PI * 2 + (r() - 0.5) * 0.4; grow(trunk[i ? 4 : 3].clone().lerp(trunk[3], i / n), V(Math.cos(a), 0.62 + 0.35 * r(), Math.sin(a)).normalize(), (0.75 + 0.35 * r()) * (0.4 + 0.75 * size), R * 0.5, fine ? 2 : 1); }
  const cols = { bud: [0xc9d49a, 0xe9b8c0], blossom: [0xfbeef0, 0xf7dbe2, 0xf3c8d4, 0xfdf6f4], leaf: [0x6f9a45, 0x7fa94f, 0x5f8a3c], fall: [0xd9a13a, 0xc9782f, 0xa9a045], bare: [] }[dress], far = dress === 'bud' ? 0.55 : 1;
  if (cols.length) for (const t of tips) for (let i = 0, k = fine ? 11 : 3; i < k; i++) { const s = (fine ? 0.072 : 0.24) * (0.7 + 0.7 * r()) * (0.5 + 0.6 * size) * far, q = V(t.x + (r() - 0.5) * 0.56 * size, t.y + (r() - 0.35) * 0.36 * size, t.z + (r() - 0.5) * 0.56 * size); if (crook && low(q)) continue; out.push([ball(s, 0).scale(1, 0.72, 1), shade(cols[Math.floor(r() * cols.length)], 0.9 + 0.16 * r()), q.x, q.y, q.z, r() * 3, r() * 3, r() * 3]); }
  if (dress === 'blossom' || dress === 'bud') for (const t of tips) if (r() < 0.8 && !(crook && low(t))) out.push([ball(0.09 * size + 0.03, 0).scale(1.2, 0.5, 1), 0x9dbb62, t.x + (r() - 0.5) * 0.3, t.y - 0.05, t.z + (r() - 0.5) * 0.3, r() * 3, r() * 3, 0]);
  if (dress === 'fall') for (const t of tips) if (r() < 0.6) out.push([ball(0.042, 1), 0xb8322c, t.x, t.y - 0.14, t.z]);
  const g = solid(out); if (lines.length) g.add(bark3(lines, bark)); g.tips = tips; g.trunk = trunk; g.R = R; return g;
}
// Single flowers, five petals each, on the ends of what is near the eye.
export function flowers(places, seed = 3) {
  const r = dice(seed), petal = new THREE.CircleGeometry(0.5, 6).scale(0.42, 0.55, 1).translate(0, 0.5, 0), v = [], c = [], nrm = [], col = new THREE.Color();
  for (let i = 0; i < 5; i++) { const g = petal.clone().rotateX(-1.15).rotateY(i * Math.PI * 0.4).toNonIndexed(), p = g.attributes.position; for (let k = 0; k < p.count; k++) { v.push(p.getX(k), p.getY(k), p.getZ(k)); nrm.push(0, 1, 0); col.set(0xfff6f6).lerp(new THREE.Color(0xf2b4c4), Math.min(1, Math.hypot(p.getX(k), p.getZ(k)) * 0.75)); c.push(col.r, col.g, col.b); } }
  const eye = ball(0.13, 0).toNonIndexed(), p = eye.attributes.position; for (let k = 0; k < p.count; k++) { v.push(p.getX(k), p.getY(k) + 0.08, p.getZ(k)); nrm.push(0, 1, 0); col.set(0xe9c44a); c.push(col.r, col.g, col.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), places.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  places.forEach((at, i) => { e.set((r() - 0.5) * 1.8, r() * 6, (r() - 0.5) * 1.8); const s = 0.024 + 0.01 * r(); M.compose(at, q.setFromEuler(e), V(s, s, s)); m.setMatrixAt(i, M); }); m.castShadow = true; m.computeBoundingSphere(); return m;
}
// What is on an apple tree. month as host.month has it: counted from March, so 2.6 is the middle of May and 7.6 of October.
export const dressOf = month => month < 1.35 || month > 8.4 ? 'bare' : month < 1.7 ? 'bud' : month < 2.6 ? 'blossom' : month < 7 ? 'leaf' : 'fall';

// year: how big they are. month: what is on them. The one tree is .tree; everything is placed.
export function orchard({ year = 2015, month = 2.2, row = true } = {}) {
  const p = OWNERS_PLACES.bridges.tree, g = new THREE.Group(), dress = dressOf(month), size = year < 2010 ? 0.42 : year < 2020 ? 0.86 : 1.08, s = Math.sin(p.face), c = Math.cos(p.face);
  const x = p.x + s * TRUNK.ahead - c * TRUNK.right, z = p.z + c * TRUNK.ahead + s * TRUNK.right, tree = apple({ size, seed: 11, dress, fine: true, crook: true });
  tree.position.set(x, height(x, z), z); g.add(tree); g.tree = tree;
  if (row) for (let i = 0; i < 9; i++) { const r = dice(90 + i), tx = p.x - 27 + (i % 5) * 11 + (r() - 0.5) * 1.6, tz = p.z + (i < 5 ? 11 : 21) + (r() - 0.5) * 1.6; if (i === 7) continue; const t = apple({ size: 0.95 + 0.3 * r() - (i % 3 ? 0 : 0.2), seed: 30 + i, dress, lean: (r() - 0.5) * 0.3 }); t.position.set(tx, height(tx, tz), tz); t.rotation.y = r() * 6; g.add(t); }
  // Where the lowest limb leaves the trunk, above the bars.
  g.crook = tree.position.clone().add(tree.trunk[3]).add(V(-0.2 * (0.5 + size * 0.5), 0.1 + 0.06 * size, -0.1)); return g;
}
