// The lamps of a town that is dark, and lit in the water (thaw.js). Finn, 2026-12-28, of lanterns strewn over the street in the reflection alone: "doesn't actually convey the vibe of the more illuminated world
// underneath. And more like lights on the buildings, or like lights on the more prominent things that are reflected ... there should be the lights above in the normal world and they are off."
// So every light there is hangs in the town itself: bulbs along every eave, paper lanterns on strings between the houses. Up here they are out. The water's picture has the same ones in the same places, burning (flood.js, turn).
//
// Where the eaves are is read off the buildings as they are drawn, from above, on a grid: a roof is what is higher than a person, and its edge is where that stops. So nothing is typed in, and a house that is redrawn keeps its lights.
import * as THREE from 'three';
import { MIRROR } from '../looks.js';

const CELL = 0.25, HIGH = 1.9, APART = 0.62, HUES = [0xffb45a, 0xff8a4a, 0xffd98a, 0xff6f61, 0xffc46b], PAPER = [0x8d7f6a, 0x86705f, 0x938870, 0x865f58, 0x8f806a];

// How high the roofs are over a stretch of ground: { at(x, z) } gives the top there, or null.
function roofs(meshes, [x0, x1, z0, z1], floor) {
  const w = Math.ceil((x1 - x0) / CELL), d = Math.ceil((z1 - z0) / CELL), top = new Float32Array(w * d).fill(-1e9), v = [0, 1, 2].map(() => new THREE.Vector3());
  for (const m of meshes) {
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix?.count ?? p.count; m.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i += 3) {
      for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m.matrixWorld);
      const [a, b, c] = v; if (Math.max(a.y, b.y, c.y) < floor) continue;
      const den = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(den) < 1e-5) continue;
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - x0) / CELL)), i1 = Math.min(w - 1, Math.ceil((Math.max(a.x, b.x, c.x) - x0) / CELL)), k0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - z0) / CELL)), k1 = Math.min(d - 1, Math.ceil((Math.max(a.z, b.z, c.z) - z0) / CELL));
      for (let k = k0; k <= k1; k++) for (let q = i0; q <= i1; q++) {
        const x = x0 + (q + 0.5) * CELL, z = z0 + (k + 0.5) * CELL, s = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / den, t = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / den;
        if (s < -0.001 || t < -0.001 || s + t > 1.001) continue; const y = s * a.y + t * b.y + (1 - s - t) * c.y; if (y > floor && y > top[k * w + q]) top[k * w + q] = y;
      }
    }
  }
  const get = (q, k) => q < 0 || k < 0 || q >= w || k >= d || top[k * w + q] < -1e8 ? null : top[k * w + q];
  return { w, d, get, at: (x, z) => get(Math.floor((x - x0) / CELL), Math.floor((z - z0) / CELL)), x: q => x0 + (q + 0.5) * CELL, z: k => z0 + (k + 0.5) * CELL };
}
// Along the edges of them: [x, y, z]. A wire, a pole or a chimney is too small to be a roof.
function eaves(R) {
  const out = [], seen = new Map(), key = (x, z) => `${Math.floor(x / APART)},${Math.floor(z / APART)}`, big = new Uint8Array(R.w * R.d), done = new Uint8Array(R.w * R.d);
  for (let k = 0; k < R.d; k++) for (let q = 0; q < R.w; q++) {
    if (done[k * R.w + q] || R.get(q, k) === null) continue; const all = [[q, k]]; done[k * R.w + q] = 1;
    for (let i = 0; i < all.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = all[i][0] + a, v = all[i][1] + b; if (R.get(u, v) === null || done[v * R.w + u]) continue; done[v * R.w + u] = 1; all.push([u, v]); }
    if (all.length > 60) for (const [u, v] of all) big[v * R.w + u] = 1;
  }
  for (let k = 0; k < R.d; k++) for (let q = 0; q < R.w; q++) {
    if (!big[k * R.w + q]) continue; const y = R.get(q, k); let on = 0, ox = 0, oz = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const h = R.get(q + a, k + b); if (h !== null && h > y - 0.9) on++; else { ox += a; oz += b; } }
    const l = Math.hypot(ox, oz); if (on < 9 || on > 17 || l < 4) continue;
    const x = R.x(q) + ox / l * 0.16, z = R.z(k) + oz / l * 0.16, [a, b] = key(x, z).split(',').map(Number); let near = false;
    for (let i = -1; i <= 1 && !near; i++) for (let j = -1; j <= 1 && !near; j++) near = (seen.get(`${a + i},${b + j}`) ?? []).some(o => Math.hypot(o[0] - x, o[2] - z) < APART && Math.abs(o[1] - y) < 1.5);
    if (near) continue; const o = [x, y - 0.1, z]; out.push(o); seen.has(`${a},${b}`) ? seen.get(`${a},${b}`).push(o) : seen.set(`${a},${b}`, [o]);
  }
  return out;
}
// The lift stations' windows are only a color on their huts (lifts.js, 0x2a3440): the same glass again, to be lit.
const WHITE = new THREE.Color(1, 1, 1), GLASS = new THREE.Color(0x2a3440);
function glass(meshes, [x0, x1, z0, z1]) {
  const out = [], v = new THREE.Vector3();
  for (const m of meshes) {
    const c = m.geometry.attributes.color, p = m.geometry.attributes.position, ix = m.geometry.index, n = ix?.count ?? p.count; if (!m.userData.stations || !c) continue;
    for (let i = 0; i < n; i += 3) { const a = ix ? ix.getX(i) : i; if (Math.abs(c.getX(a) - GLASS.r) + Math.abs(c.getY(a) - GLASS.g) + Math.abs(c.getZ(a) - GLASS.b) > 0.01) continue; v.fromBufferAttribute(p, a).applyMatrix4(m.matrixWorld); if (v.x < x0 || v.x > x1 || v.z < z0 || v.z > z1) continue; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m.matrixWorld); out.push(v.x, v.y, v.z); } }
  }
  return new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3)), new THREE.MeshBasicMaterial({ color: 0xffc56a, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
}
const soft = (() => { let tex = null; return () => { if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.55)'); r.addColorStop(0.4, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return tex = new THREE.CanvasTexture(c); }; })();

// bounds, level: the water's (or the ground's); way: [x, z] points a rider goes by, which the strings cross; meshes: the houses. Gives { light(k), show(k) }: how bright they are, and how bright for one picture only.
export function lamps(S, { bounds, level, way, meshes, trees = [] }) {
  const R = roofs(meshes, bounds, level + HIGH), bulbs = eaves(R), paper = [], posts = [], wire = [], tied = [];
  const clear = (x, z, r) => way.every(p => Math.hypot(p[0] - x, p[1] - z) > r) && [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].every(([a, b]) => R.at(x + a, z + b) === null);
  // A string goes from the nearest roof on one side of the way to the nearest on the other, or to a pole where there is none.
  const end = (x, z, nx, nz) => { for (let r = 3; r < 9; r += 0.25) { const h = R.at(x + nx * r, z + nz * r); if (h !== null && h > level + 2.6) return [x + nx * r, Math.min(h, level + 5.4), z + nz * r]; } for (let r = 4.4; r > 3; r -= 0.35) if (clear(x + nx * r, z + nz * r, 2.6)) { posts.push([x + nx * r, z + nz * r]); return [x + nx * r, level + 4.7, z + nz * r]; } return null; };
  let gone = 99;
  for (let i = 1; i < way.length - 1; i++) {
    gone += Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); if (gone < 5.5 || tied.some(p => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]) < 5)) continue;
    const [ax, az] = way[i - 1], [cx, cz] = way[i + 1], l = Math.hypot(cx - ax, cz - az) || 1, nx = (cz - az) / l, nz = -(cx - ax) / l, had = posts.length, a = end(...way[i], nx, nz), b = a && end(...way[i], -nx, -nz); if (!b) { posts.length = had; continue; }
    gone = 0; tied.push(way[i]); const long = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(4, Math.round(long / 1.15)), sag = Math.min(1.1, long * 0.09); let was = a;
    for (let j = 1; j <= n; j++) { const u = j / n, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; wire.push(was, p); was = p; if (j < n) { const s = 0.17 + 0.17 * ((j * 7 + i * 3) % 5) / 4; paper.push([p[0], p[1] - s, p[2], s, (j * 3 + i) % 5]); } }
  }
  const group = S.add(new THREE.Group()), M = new THREE.Matrix4(), q0 = new THREE.Quaternion(), C = new THREE.Color(), P = new THREE.Vector3(), s3 = new THREE.Vector3(), add = o => { o.frustumCulled = false; group.add(o); return o; };
  group.layers.enable(MIRROR); for (const m of meshes) { let o = m; while (o.parent && o.parent !== S.scene) o = o.parent; if (!o.layers.isEnabled(MIRROR)) { o.layers.enable(MIRROR); S.later(() => o.layers.disable(MIRROR)); } }      // (the lift stations are not in puddles anywhere else)
  const many = (geo, mat, list, put) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); m.count = list.length; list.forEach((o, i) => put(m, i, o)); return m; }, at = (m, i, x, y, z, s) => m.setMatrixAt(i, M.compose(P.set(x, y, z), q0, s3.setScalar(s)));
  const bead = new THREE.IcosahedronGeometry(1, 0), ball = new THREE.SphereGeometry(1, 10, 7).scale(1, 0.86, 1), hue = (o, i) => HUES[(i * 7 + Math.round(o[0])) % 13 ? 2 : 3];
  if (posts.length) add(many(new THREE.BoxGeometry(0.07, 5, 0.07).translate(0, 2.4, 0), new THREE.MeshLambertMaterial({ color: 0x6f4f34 }), posts, (m, i, [x, z]) => at(m, i, x, level - 0.1, z, 1)));
  add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wire.map(p => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: 0x15161c })));
  // Out: glass and paper, by whatever light there is.
  const off = [add(many(bead, new THREE.MeshLambertMaterial({ color: 0x9a917d }), bulbs, (m, i, o) => at(m, i, ...o, 0.075))), add(many(ball, new THREE.MeshLambertMaterial(), paper, (m, i, [x, y, z, s, c]) => { at(m, i, x, y, z, s); m.setColorAt(i, C.setHex(PAPER[c])); }))];
  // Burning: the same, in the same places.
  const on = (() => {
    const g = new THREE.Group(), a = many(bead, new THREE.MeshBasicMaterial({ fog: false }), bulbs, (m, i, o) => { at(m, i, ...o, 0.09); m.setColorAt(i, C.setHex(hue(o, i))); }), b = many(ball, new THREE.MeshBasicMaterial({ fog: false }), paper, (m, i, [x, y, z, s, c]) => { at(m, i, x, y, z, s); m.setColorAt(i, C.setHex(HUES[c])); });
    const halo = (list, size, k) => { const geo = new THREE.BufferGeometry().setFromPoints(list.map(o => new THREE.Vector3(o[0], o[1], o[2]))), col = new Float32Array(list.length * 3); list.forEach((o, i) => C.setHex(o.length > 3 ? HUES[o[4]] : hue(o, i)).toArray(col, i * 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: soft(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); p.userData.k = k; return p; };
    const panes = glass(meshes, bounds); panes.userData.hue = new THREE.Color(0xffc56a); g.add(a, b, panes, halo(bulbs, 1.7, 0.9), halo(paper, 4.6, 0.8)); for (const o of g.children) o.frustumCulled = false; group.add(g); return g;
  })();
  // One set to look at, whichever is wanted: the water's picture has its own while it is drawn.
  const middles = tied.map(([x, z]) => [x, level + 3.4, z]), L = { middles, bulbs, paper, posts, group, k: 0, show(k) { on.visible = k > 0.01; for (const o of on.children) { if (o.isPoints) o.material.opacity = o.userData.k * k; else o.material.color.copy(o.userData.hue ?? WHITE).multiplyScalar(k); } for (const o of off) o.visible = k < 0.5; }, light(k) { L.k = k; L.show(k); } }; L.light(0); return L;
}
