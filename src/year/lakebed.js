// Old Chainstay's Big Lake with the water gone, in Story mode's July (docs/story-mode.md). world.js setLake lets the lake down and leaves its bed to ride on; here is what a town on stilts looks like from underneath: the rest
// of its piles, down to the mud, the marks the water left on them, the mud itself, cracked, and the one pool that is left. Where the town's decks are is slackline.js. Drawn only in the parts of the story that ask for it.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { SLACK, DECKS } from '../slackline.js';
import * as world from '../world.js';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PILE = 0x5a4634, WET = 0x3b3a2c, WEED = 0x5f6b3a;
// How far down the lake is, in metres, at each point of the story: a rim of beach when you come, then the pool under the town alone, then nothing.
export const LEVELS = { low: 2.6, pool: 4, gone: 4 };
export const POOL = { u: 0, v: 27, a: 5.4, b: 4.6 };
export const floorAt = (u, v) => { const [x, z] = SLACK.at(u, v); return { x, z, y: world.bedAt(x, z) }; };

// Every pile the town's own mesh stops short of the bed (slacklineMesh.js decks() draws the first 2.6 m of each), and a brace between some of them.
function piles() {
  const L = [], put = [], inside = (u, v, me) => Object.values(DECKS).some(d => d !== me && u > d[0] && u < d[1] && v > d[2] && v < d[3]);
  const post = (u, v) => { if (put.some(p => Math.hypot(p[0] - u, p[1] - v) < 0.5)) return; const f = floorAt(u, v), top = SLACK.y - 0.2, h = top - f.y + 0.2; if (h < 0.8) return; put.push([u, v, f.y]); L.push([C(0.13, 0.17, h, 8), PILE, f.x, top - h / 2, f.z], [C(0.145, 0.185, h * 0.62, 8), WET, f.x, f.y + h * 0.31 - 0.1, f.z], [C(0.2, 0.2, 0.07, 8), WEED, f.x, f.y + h * 0.62 - 0.12, f.z]); };
  for (const d of Object.values(DECKS)) {
    if (d === DECKS.board) continue; const [a, b, c, e] = d;
    for (const [p, q, nu, nv] of [[[a, c], [b, c], 0, -1], [[a, e], [b, e], 0, 1], [[a, c], [a, e], -1, 0], [[b, c], [b, e], 1, 0]]) { if (inside((p[0] + q[0]) / 2 + nu * 0.3, (p[1] + q[1]) / 2 + nv * 0.3, d)) continue; const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.6)); for (let i = 0; i <= n; i++) post(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n); }
  }
  return { mesh: solid(L), at: put };
}
// Mud, dried and split: a sheet over the bed, clear but for its cracks, thick in the middle of the lake and gone by the shore.
function cracks(R = 150, n = 60) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), N = 11, at = [], h = (i, j, k) => { const s = Math.sin(((i + N) % N) * 127.1 + ((j + N) % N) * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) at.push([(i + 0.15 + 0.7 * h(i, j, 1)) * S / N, (j + 0.15 + 0.7 * h(i, j, 2)) * S / N, h(i, j, 3)]);
  const img = q.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 1e9, b = 1e9, w = 0; for (const p of at) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < a) { b = a; a = d; w = p[2]; } else if (d < b) b = d; } const e = b - a, o = (y * S + x) * 4, k = e < 2.6 ? 1 : e < 5 ? 0.45 : 0, v = 178 + 34 * w; img.data.set(k ? [70, 56, 44, 235 * k] : [v, v * 0.89, v * 0.72, 150], o); }
  q.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  const [x0, z0] = [SLACK.x, SLACK.z - 60], g = new THREE.PlaneGeometry(2 * R, 2 * R, n, n).rotateX(-PI / 2).translate(x0, 0, z0), p = g.attributes.position, col = [], uv = [], keep = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), in_ = world.lakeBed(x, z), y = in_ ? world.bedAt(x, z) : -99; p.setY(i, y + 0.035); uv.push(x / 7, z / 7); keep.push(in_); col.push(1, 1, 1, in_ ? clamp((SLACK.wy - 0.7 - y) / 1.4, 0, 1) * clamp((R - Math.hypot(x - x0, z - z0)) / 40, 0, 1) : 0); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const idx = g.index.array, out = []; for (let i = 0; i < idx.length; i += 3) if (keep[idx[i]] && keep[idx[i + 1]] && keep[idx[i + 2]]) out.push(idx[i], idx[i + 1], idx[i + 2]); g.setIndex(out); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.renderOrder = 1; return m;
}
// What is left under the hole in the square. size(k): 1 as it is when you come, 0 gone. mat: the game's own water.
function pool(mat) {
  const f = floorAt(POOL.u, POOL.v), g = new THREE.Group(), ring = (k, y, m) => { const q = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-PI / 2), m); q.scale.set(POOL.a * k, 1, POOL.b * k); q.position.y = y; g.add(q); return q; };
  ring(1.35, 0.05, new THREE.MeshLambertMaterial({ color: 0x4d4232 })); const w = ring(1, 0.09, mat ?? new THREE.MeshLambertMaterial({ color: 0x3d6a70 })); g.position.set(f.x, f.y, f.z); g.water = w; g.size = k => { g.visible = k > 0.01; g.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); }; return g;
}
export function lakebed(D) {
  const { S } = D, P = piles(), out = { posts: P.at, mud: S.add(cracks()), piles: S.add(P.mesh), pool: S.add(pool(D.host.pools?.water)) };
  return out;
}
