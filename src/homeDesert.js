// The stone that stands in Homespoke's desert: piles of round granite as in Joshua Tree, ridges of banded clay as in the Badlands, and the cracks in the
// floor of the dry lake. Finn, 2026-12-24: "almost like merged with Joshua Tree a little bit. Or like the Badlands a little bit."
// Each maker knows nothing of the map: it is made round its own origin on the ground, meters, and stands where it is put (src/ownBuildings.js). What of it
// is solid is worked out from the same numbers (pileSolids, ridgeSolids: boxes { x, z, w, d, h, yaw }), for whoever writes the map.
// One mesh and one draw call each. userData.snow(k): snow on what faces up.
import * as THREE from 'three';

const rolls = seed => { let a = (seed * 2654435761 + 97) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = (i, j, k = 0) => { let h = Math.imul((i * 374761393 + j * 668265263 + k * 1440662683) | 0, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const noise = (x, z, k = 0) => { const i = Math.floor(x), j = Math.floor(z), u = ease(x - i), v = ease(z - j); return mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v); };
const STONE = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), WHITE = new THREE.Color(0xf1f5fa);

// Loose triangles, a color a face, into one mesh that can be snowed on.
function stone(pos, colors) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const own = Float32Array.from(colors), color = new THREE.BufferAttribute(Float32Array.from(colors), 3), n = geo.attributes.normal; geo.setAttribute('color', color);
  const m = new THREE.Mesh(geo, STONE); m.castShadow = m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m);
  g.userData.snow = k => {
    for (let i = 0; i < n.count; i++) { const lies = k * ease((n.getY(i) - 0.35) / 0.4); color.setXYZ(i, mix(own[3 * i], WHITE.r, lies), mix(own[3 * i + 1], WHITE.g, lies), mix(own[3 * i + 2], WHITE.b, lies)); }
    color.needsUpdate = true;
  };
  return g;
}

// ---------- a boulder pile ----------
// Where each block lies: [x, y (its middle), z, half width, half height, half depth, yaw, tilt]. The big ones round the foot, half sunk; smaller ones in the gaps and on their
// shoulders; and one on top that has no business staying there. size 1 is some 9 m across and 5 m high.
function blocks({ size = 1, seed = 1 } = {}) {
  const r = rolls(seed * 71 + 5), rnd = (a, b) => a + (b - a) * r(), out = [], S = size;
  const heart = [0, 1.25 * S, 0, 2.2 * S, 1.75 * S, 1.9 * S, rnd(0, 3), rnd(-0.1, 0.1)]; out.push(heart);
  const n = 6, turn = rnd(0, 6);
  for (let i = 0; i < n; i++) { const a = turn + i / n * 6.283 + rnd(-0.25, 0.25), w = rnd(1.05, 1.7) * S, d = rnd(2.4, 3.3) * S; out.push([Math.cos(a) * d, w * rnd(0.35, 0.55), Math.sin(a) * d, w, w * rnd(0.72, 0.95), w * rnd(0.8, 1.1), rnd(0, 3), rnd(-0.18, 0.18)]); }
  for (let i = 0; i < 5; i++) { const a = turn + 0.5 + i / 5 * 6.283 + rnd(-0.3, 0.3), w = rnd(0.7, 1.15) * S, d = rnd(1.2, 1.9) * S; out.push([Math.cos(a) * d, rnd(2.25, 2.75) * S, Math.sin(a) * d, w, w * rnd(0.7, 0.9), w * rnd(0.85, 1.1), rnd(0, 3), rnd(-0.25, 0.25)]); }
  out.push([rnd(-0.3, 0.3) * S, 3.35 * S, rnd(-0.3, 0.3) * S, 1.25 * S, 0.85 * S, 1.1 * S, rnd(0, 3), 0.08], [rnd(-0.35, 0.35) * S, 4.55 * S, rnd(-0.35, 0.35) * S, 0.72 * S, 0.62 * S, 0.66 * S, rnd(0, 3), rnd(-0.2, 0.2)]);
  for (let i = 0; i < 7; i++) { const a = rnd(0, 6.283), w = rnd(0.25, 0.6) * S, d = rnd(3.7, 5) * S; out.push([Math.cos(a) * d, w * 0.35, Math.sin(a) * d, w, w * 0.75, w * 0.9, rnd(0, 3), 0]); }
  return out;
}
export const pileSolids = o => blocks(o).filter(b => b[1] - b[4] < 0.9 && b[3] > 0.45).map(([x, y, z, w, h, d, yaw]) => ({ x, z, w: 1.72 * w, d: 1.72 * d, h: y + h, yaw }));
const GRANITE = [0xd8b48c, 0xcfa57c, 0xe0c09a, 0xc99c76, 0xd4ac88].map(c => new THREE.Color(c)), VARNISH = new THREE.Color(0x8c5f48), SHADE = new THREE.Color(0x7c5a4c);
export function boulderPile(o = {}) {
  const pos = [], col = [], c = new THREE.Color(), v = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), e = new THREE.Euler(), seed = o.seed ?? 1;
  blocks(o).forEach(([x, y, z, w, h, d, yaw, tilt], n) => {
    const geo = new THREE.IcosahedronGeometry(1, w > 0.62 * (o.size ?? 1) ? 2 : 1), p = geo.attributes.position, pts = []; e.set(tilt, yaw, tilt * 0.7);
    for (let i = 0; i < p.count; i++) {                      // a ball pushed out toward the corners of a box: how granite weathers, joint by joint, from the edges in
      v.fromBufferAttribute(p, i); const k = (Math.abs(v.x) ** 3.4 + Math.abs(v.y) ** 3.4 + Math.abs(v.z) ** 3.4) ** (-1 / 3.4), q = 1 + 0.13 * (noise(v.x * 1.6 + n * 7 + 20, v.z * 1.6 + v.y * 1.3 + 20, seed) - 0.5);
      v.multiplyScalar(k * q); v.set(v.x * w, v.y * h, v.z * d).applyEuler(e); pts.push([v.x + x, v.y + y, v.z + z]);
    }
    const base = GRANITE[Math.floor(hash(n, seed, 4) * GRANITE.length)];
    for (let i = 0; i < pts.length; i += 3) {
      const [a, b, q] = [pts[i], pts[i + 1], pts[i + 2]]; if (Math.max(a[1], b[1], q[1]) < -0.4) continue;
      A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(q[0] - a[0], q[1] - a[1], q[2] - a[2]); A.cross(B).normalize();
      const my = (a[1] + b[1] + q[1]) / 3, streak = noise((a[0] + a[2]) * 1.1 + 40, my * 0.25 + n, seed);
      c.copy(base).multiplyScalar(0.94 + 0.12 * hash(i, n, seed));
      if (A.y < 0.5) c.lerp(VARNISH, 0.55 * ease((streak - 0.55) / 0.25) * (1 - Math.max(0, A.y)));       // desert varnish, run down the sides
      c.lerp(SHADE, 0.5 * ease(-A.y * 1.4) + 0.28 * ease(1 - my / 0.9));                                     // darker underneath and at the foot
      for (const t of [a, b, q]) { pos.push(...t); col.push(c.r, c.g, c.b); }
    }
  });
  return stone(pos, col);
}

// ---------- a badland ridge ----------
// Soft clay the rain has cut: a wandering crest with peaks and saddles, sharp ribs running down off it with gullies between, and the bands of an old seabed dead level through
// the lot. It runs along z. rise(u, v): how high it is, u across and v along, -1 to 1 each.
const riser = ({ length: L = 30, height: H = 7, seed = 1 }) => (u, v) => {
  const along = v * L / 2, crest = 0.3 * (noise(along / 5 + 9, seed * 5, 2) - 0.5) + 0.12 * Math.sin(along * 0.7 + 2 * seed), d = Math.abs(u - crest) / (u > crest ? 1 - crest : 1 + crest);
  const peak = (0.38 + 0.62 * ease(noise(along / 4.2 + 30, seed * 3, 1))) * ease((1 - Math.abs(v)) * 2.2);
  const w = along / 3.1 + 50 + 1.6 * (noise(along / 4 + 3, u > crest ? 8 : 3, seed) - 0.5) + (u > crest ? 0.4 : 0) + 0.5 * d * Math.sin(along * 0.21 + seed), f = w - Math.floor(w), rib = Math.abs(f - 0.5) * 2;      // rib 1 on a spur, 0 in a gully
  return H * peak * Math.max(0, (1 - d) ** (0.72 + 1.25 * (1 - rib)) - 0.02);
};
export function ridgeSolids(o = {}) {
  const { length: L = 30, depth: D = 10 } = o, rise = riser(o), out = [], step = 2.4, n = Math.round(L / step);
  for (let i = 0; i < n; i++) {
    const v = -1 + (2 * i + 1) / n, high = []; for (let u = -1; u <= 1.001; u += 0.05) if (rise(u, v) > 0.9) high.push(u);
    if (high.length < 2) continue;
    const a = high[0] * D / 2, b = high.at(-1) * D / 2; out.push({ x: (a + b) / 2, z: v * L / 2, w: b - a, d: L / n + 0.1, h: 3 });
  }
  return out;
}
const BANDS = [[0xd8bd9c, 0.8], [0xc79a80, 0.35], [0xe0cbab, 0.6], [0xb98272, 0.3], [0xd2a88a, 0.55], [0xe8dabf, 0.45], [0xa87a74, 0.25], [0xdcc0a0, 0.7], [0xc58c74, 0.3], [0xb9a09a, 0.4], [0xe3d0b2, 0.65], [0x9f6a60, 0.2], [0xcfa184, 0.5]].map(([c, t]) => [new THREE.Color(c), t]), THICK = BANDS.reduce((a, b) => a + b[1], 0);
const FOOT = new THREE.Color(0xd9a27a);                      // washed down onto the rock it stands on
const band = y => { y = ((y % THICK) + THICK) % THICK; for (const [c, t] of BANDS) { if (y < t) return c; y -= t; } return BANDS[0][0]; };
export function badlandRidge(o = {}) {
  const { length: L = 30, depth: D = 10, seed = 1, ground = () => 0 } = o, rise = riser(o), nu = 22, nv = Math.round(L / 0.5), P = [], pos = [], col = [], c = new THREE.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = -1 + 2 * i / nu, v = -1 + 2 * j / nv, x = u * D / 2, z = v * L / 2, y = rise(u, v), rim = i === 0 || j === 0 || i === nu || j === nv;
    P.push([x, ground(x, z) + (rim ? -0.6 : y > 0.04 ? y : -0.12), z, y]);
  }
  // Each face is cut where a band ends, so the bands run level and sharp whatever the mesh does.
  const lines = []; for (let y = -2, k = 0; y < 14; k++) { y += BANDS[((k % BANDS.length) + BANDS.length) % BANDS.length][1]; lines.push(y); }
  const put = (poly, y) => {
    c.copy(band(y + 2)).lerp(FOOT, 0.75 * ease(1 - y / 1.1)).multiplyScalar(0.95 + 0.1 * hash(Math.round(poly[0][0] * 9), Math.round(poly[0][2] * 9), seed));
    for (let i = 2; i < poly.length; i++) for (const t of [poly[0], poly[i - 1], poly[i]]) { pos.push(t[0], t[1], t[2]); col.push(c.r, c.g, c.b); }
  };
  const cut = (poly, y, up) => { const o = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], A = up ? a[1] >= y : a[1] <= y, B = up ? b[1] >= y : b[1] <= y; if (A) o.push(a); if (A !== B) { const t = (y - a[1]) / (b[1] - a[1]); o.push([mix(a[0], b[0], t), y, mix(a[2], b[2], t)]); } }); return o; };
  const face = (a, b, q) => {
    if (Math.max(a[3], b[3], q[3]) <= 0.04) return;
    let poly = [a, b, q]; const low = Math.min(a[1], b[1], q[1]), high = Math.max(a[1], b[1], q[1]); let from = low;
    for (const y of lines) { if (y <= low + 0.02) continue; if (y >= high - 0.02) break; const under = cut(poly, y, false); if (under.length > 2) put(under, (from + y) / 2); poly = cut(poly, y, true); from = y; if (poly.length < 3) return; }
    put(poly, (from + high) / 2);
  };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, [a, b, d, e] = [P[k], P[k + 1], P[k + nu + 1], P[k + nu + 2]]; if ((i < nu / 2) === (j % 2 === 0)) { face(a, d, b); face(b, d, e); } else { face(a, d, e); face(a, e, b); } }
  return stone(pos, col);
}

// ---------- the floor of a dry lake ----------
// Mud that shrank as it dried, in plates a stride or so across: the cracks between them, laid on the ground. They thin out toward the shore.
export function dryLake({ rx = 30, rz = 20, seed = 1, ground = () => 0 } = {}) {
  const S = 2.3, at = (i, j) => [(i + 0.2 + 0.6 * hash(i, j, seed)) * S, (j + 0.2 + 0.6 * hash(i, j, seed + 9)) * S], pos = [], N = Math.ceil(rx / S) + 1, M = Math.ceil(rz / S) + 1, up = [];
  const node = (i, j, k) => { const c = k ? [[i + 1, j], [i, j + 1], [i + 1, j + 1]] : [[i, j], [i + 1, j], [i, j + 1]], p = c.map(q => at(...q)); return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3]; };
  const crack = (a, b) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], out = Math.hypot(m[0] / rx, m[1] / rz), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (out > 0.98 || L < 0.05 || hash(Math.round(m[0] * 50), Math.round(m[1] * 50), 3) < (out - 0.6) * 1.7) return;
    const w = 0.035 * (1.25 - out * 0.7), nx = -(b[1] - a[1]) / L * w, nz = (b[0] - a[0]) / L * w, q = [[a[0] - nx, a[1] - nz], [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz]].map(([x, z]) => [x, ground(x, z) + 0.035, z]);
    for (const t of [0, 1, 2, 0, 2, 3]) { pos.push(...q[t]); up.push(0, 1, 0); }
  };
  for (let j = -M; j <= M; j++) for (let i = -N; i <= N; i++) { crack(node(i, j, 0), node(i, j, 1)); crack(node(i, j, 1), node(i + 1, j, 0)); crack(node(i, j, 1), node(i, j + 1, 0)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xa98a64, side: THREE.DoubleSide })), g = new THREE.Group(); m.receiveShadow = true; g.add(m);
  g.userData.snow = k => { m.visible = k < 0.2; };
  return g;
}
