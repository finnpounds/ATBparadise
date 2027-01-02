// Draws what a map in two layers has in the air (plates.js, docs/stacked-land.md): the upper islands' tops, every hanging island's rock underneath, the ways between, and a plain copy of each top for when it is far off.
// Near to, an island that is the map's own land is drawn by main.js's ground tiles (cutLoose takes the cliff off its edge); an upper one is drawn here, 2 m to a square. Past where the near land stops, one coarse mesh stands for all their tops
// (until then it isn't drawn, and where the two meet it lies a little under). All the rock is one mesh, and all the ways another. Plain on purpose: what the island looks like close to is the design's to settle. Dice: none.
import * as THREE from 'three';
import * as world from './world.js';
import { topOf, KINDS, within } from './plates.js';
import { LIGHT } from './sky.js';

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); }, COARSE = 10;      // m: a far top's squares
const GREEN = [0x6c8a45, 0x759350, 0x64813f, 0x7d9a55], STONE = [0x9c8f7e, 0xbcae9a, 0xa89c8a, 0xc2ab8c, 0x8f867b], LOOK = { dirt: 0x9b7650, gravel: 0xc2ad82, road: 0x5d5a58, rock: 0xa09686, sand: 0xe3cf9c }, col = new THREE.Color();
const geometry = (p, c, index, extra) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (extra) g.setAttribute('sunk', new THREE.Float32BufferAttribute(extra, 1)); g.setIndex(index); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
// The corner of a grid that is just off an island is brought in to its edge.
const snap = (ring, x, z) => { let best = 1e9, at = [x, z]; for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) { const ex = ring[i] - ring[j], ez = ring[i + 1] - ring[j + 1], t = Math.max(0, Math.min(1, ((x - ring[j]) * ex + (z - ring[j + 1]) * ez) / (ex * ex + ez * ez || 1))), u = ring[j] + ex * t, v = ring[j + 1] + ez * t, d = (x - u) ** 2 + (z - v) ** 2; if (d < best) { best = d; at = [u, v]; } } return at; };
// One island's top on squares `cell` across: adds to p (positions), c (colours), index.
function top(o, cell, p, c, index, drop = 0) {
  const xs = o.ring.filter((_, i) => !(i % 2)), zs = o.ring.filter((_, i) => i % 2), x0 = Math.min(...xs) - cell * 0.5, z0 = Math.min(...zs) - cell * 0.5, nx = Math.ceil((Math.max(...xs) - x0) / cell) + 1, nz = Math.ceil((Math.max(...zs) - z0) / cell) + 1, on = new Uint8Array(nx * nz), id = new Int32Array(nx * nz).fill(-1);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) on[j * nx + i] = within(o.ring, x0 + i * cell, z0 + j * cell) ? 1 : 0;
  const put = (i, j) => { const k = j * nx + i; if (id[k] >= 0) return id[k]; let x = x0 + i * cell, z = z0 + j * cell; if (!on[k]) { [x, z] = snap(o.ring, x, z); const d = Math.hypot(o.mx - x, o.mz - z) || 1; x += (o.mx - x) / d * 0.1; z += (o.mz - z) / d * 0.1; } const y = o.y(x, z), s = o.s(x, z); col.setHex(LOOK[s] ?? GREEN[Math.floor(hash(i, j) * 4)]).multiplyScalar(0.94 + 0.12 * hash(j, i)); p.push(x, y - drop, z); c.push(col.r, col.g, col.b); return id[k] = p.length / 3 - 1; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; if (!on[k] && !on[k + 1] && !on[k + nx] && !on[k + nx + 1]) continue; const a = put(i, j), b = put(i + 1, j), d = put(i, j + 1), e = put(i + 1, j + 1); index.push(a, d, b, b, d, e); }
}
// The rock it hangs by: rings going in and down from the edge to a point or two.
function rock(o, p, c, index) {
  const n = o.ring.length / 2, step = Math.max(1, Math.round(n / 64)), R = []; for (let i = 0; i < n; i += step) R.push([o.ring[2 * i], o.ring[2 * i + 1]]); const first = p.length / 3, m = R.length, LOW = [[1, 0], [0.97, 0.12], [0.8, 0.34], [0.52, 0.68], [0.2, 0.95]];
  LOW.forEach(([u, d], r) => R.forEach(([x, z], i) => { const wob = r > 1 ? (hash(i, r + o.mx) - 0.5) * 0.16 : 0, k = u * (1 + wob), a = o.mx + (x - o.mx) * k, b = o.mz + (z - o.mz) * k, y = r ? o.low - 1 - d * o.deep * (1 + wob) : o.y(o.mx + (x - o.mx) * 0.995, o.mz + (z - o.mz) * 0.995) + 0.02; col.setHex(r ? STONE[Math.floor(hash(i >> 1, r) * 5)] : 0x6f5a40).multiplyScalar(0.9 + 0.2 * hash(r, i)); p.push(a, y, b); c.push(col.r, col.g, col.b); }));
  p.push(o.mx, o.low - 1 - o.deep, o.mz); col.setHex(STONE[0]); c.push(col.r, col.g, col.b); const tip = p.length / 3 - 1;
  let way = 0; R.forEach(([x, z], i) => { const [u, v] = R[(i + 1) % m]; way += x * v - u * z; });
  const tri = (a, b, d) => way > 0 ? index.push(a, b, d) : index.push(a, d, b);
  for (let r = 0; r + 1 < LOW.length; r++) for (let i = 0; i < m; i++) { const a = first + r * m + i, b = first + r * m + (i + 1) % m; tri(a, b, a + m); tri(b, b + m, a + m); }
  for (let i = 0; i < m; i++) tri(first + (LOW.length - 1) * m + i, first + (LOW.length - 1) * m + (i + 1) % m, tip);
}
export function buildPlates(scene, MAP = world.ALOFT) {
  const mid = r => { let x = 0, z = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; z += r[i + 1]; } return [x / r.length * 2, z / r.length * 2]; }, land = (x, z) => world.height(x, z, false), was = world.feetAt(null), list = [];
  const wide = r => { const [x, z] = mid(r); let d = 0; for (let i = 0; i < r.length; i += 2) d += Math.hypot(r[i] - x, r[i + 1] - z); return d / r.length * 2; };
  for (const h of MAP.hung) { const [mx, mz] = mid(h.p); list.push({ n: h.n, ring: h.p, mx, mz, low: h.low, deep: h.deep ?? wide(h.p) * 0.7, y: land, s: world.surfaceAt }); }
  for (const q of MAP.plates) {
    const [mx, mz] = mid(q.p), y = (x, z) => { for (let k = 0; k < 8; k++) { const t = topOf(q, x, z); if (t !== null) return t; const d = Math.hypot(mx - x, mz - z) || 1; x += (mx - x) / d * 0.5; z += (mz - z) / d * 0.5; } return q.low + 5; }, s = (x, z) => KINDS[q.s[Math.max(0, Math.round((z - q.z) / q.cell)) * q.cols + Math.max(0, Math.round((x - q.x) / q.cell))]];
    list.push({ n: q.n, ring: q.p, mx, mz, low: q.low, deep: q.deep ?? wide(q.p) * 0.7, y, s, up: true });
  }
  const near = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), stone = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), out = { near: 0, far: 0, rock: 0, ways: 0 }, add = (g, m, name, far) => { const mesh = new THREE.Mesh(g, m); mesh.name = name; mesh.matrixAutoUpdate = false; mesh.userData.far = far; mesh.receiveShadow = !far; scene.add(mesh); return mesh; };
  for (const o of list) if (o.up) { const p = [], c = [], i = []; top(o, 2, p, c, i); out.near += i.length / 3; const m = add(geometry(p, c, i), near, 'plate ' + o.n); m.castShadow = true; }
  // From afar: one mesh of every top, which lies 12 m down till the near land has stopped.
  const far = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); far.onBeforeCompile = s => { Object.assign(s.uniforms, LIGHT); s.vertexShader = 'varying float wlOut;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
	wlOut = distance( position.xz, cameraPosition.xz ) / wlFar.z; transformed.y -= 12.0 * ( 1.0 - smoothstep( 0.85, 1.0, wlOut ) );`);
    s.fragmentShader = 'varying float wlOut;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tif ( wlOut < 0.86 ) discard;'); };
  { const p = [], c = [], i = []; for (const o of list) top(o, Math.min(COARSE, wide(o.ring) / 3), p, c, i); out.far = i.length / 3; add(geometry(p, c, i), far, 'hanging tops, far', true); }
  { const p = [], c = [], i = []; for (const o of list) rock(o, p, c, i); out.rock = i.length / 3; add(geometry(p, c, i), stone, 'hanging rock', true); }
  // The ways: a slab as wide as each, as it bends.
  { const p = [], c = [], index = []; for (const d of MAP.decks) { const n = d.p.length / 3, hex = LOOK[d.s] ?? LOOK.dirt; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, ex = d.p[b] - d.p[a], ez = d.p[b + 1] - d.p[a + 1], l = Math.hypot(ex, ez) || 1, [x, z, y] = d.p.slice(i * 3, i * 3 + 3), nx = ez / l * d.half, nz = -ex / l * d.half, v = p.length / 3; for (const [e, dy] of [[1, 0], [-1, 0], [-1, -0.35], [1, -0.35]]) { p.push(x + nx * e, y + dy, z + nz * e); col.setHex(hex).multiplyScalar(dy ? 0.6 : 0.94 + 0.1 * hash(i, 3)); c.push(col.r, col.g, col.b); } if (i) for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; index.push(v - 4 + e, v + e, v - 4 + f, v - 4 + f, v + e, v + f); } } }
    out.ways = index.length / 3; const m = stone.clone(); m.side = THREE.DoubleSide; add(geometry(p, c, index), m, 'ways in the air', true); }
  world.feetAt(was); return out;
}
