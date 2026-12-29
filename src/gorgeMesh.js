// The rock of Bothsides (gorgeStreet.js): the gorge's two walls, its bed, and the paving along both rims. One mesh, colors by the corner. Looks only.
import * as THREE from 'three';
import { HALF, FOOT, HEAD, MOUTH, PATH, mid } from './gorgeStreet.js';

const ROCK = [0x7f8583, 0x8d918e, 0x747b7a, 0x969a94, 0x858b86], PAVE = [0xb8a588, 0xb3a083, 0xbdaa8e], MOSS = 0x6f8a58, hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export function gorgeGround(height) {
  const pos = [], col = [], K = new THREE.Color(), quad = (a, b, c, d, color, k) => { K.setHex(color).multiplyScalar(k); for (const p of [a, b, c, a, c, d]) { pos.push(p[0], p[1], p[2]); col.push(K.r, K.g, K.b); } }, n = 7;
  const cut = z => { const m = mid(z), out = [], at = (q, lift = 0) => { const x = m + q; return [x, height(x, z, false) + lift, z]; }, wall = s => { const t = at(s * (HALF + 0.02)), f = at(s * (FOOT - 0.02)); return Array.from({ length: n + 1 }, (_, k) => { const e = k / n, y = t[1] + (f[1] - t[1]) * e, b = k && k < n && t[1] - f[1] > 6 ? 1.1 * hash(Math.round(z / 3), k + (s > 0 ? 20 : 0)) - 0.25 : 0; return [t[0] + (f[0] - t[0]) * e - s * b, y, z, 1]; }); };
    for (const q of [-PATH[0], -12, -HALF - 0.6]) out.push(at(q, 0.015)); out.push(...wall(-1)); for (const q of [-4.4, -1.7, 1.7, 4.4]) out.push(at(q)); out.push(...wall(1).reverse()); for (const q of [HALF + 0.6, 12, PATH[1]]) out.push(at(q, 0.015)); return out; };
  let a = cut(HEAD - 6); for (let z = HEAD - 4.5; z <= MOUTH + 4.01; z += 1.5) { const b = cut(z), i = Math.round(z / 1.5) + 900, west = z < -822 || z > -770, east = z < -834; for (let j = 0; j + 1 < a.length; j++) {
    const face = a[j][3] && a[j + 1][3], edge = j === 2 || j === a.length - 4, floor = !face && j > 2 + n && j < a.length - 4 - n, c = face ? ROCK[(j * 3 + Math.floor(hash(Math.round(z / 3), j) * 5)) % 5] : edge ? 0xa9a598 : floor ? (hash(i, j) > 0.6 ? MOSS : ROCK[j % 5]) : (j < 3 ? west : east) ? ROCK[(i + j) % 5] : PAVE[i % 3]; quad(a[j], a[j + 1], b[j + 1], b[j], c, 0.95 + 0.1 * hash(i, j)); } a = b; }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'Bothsides'; return m;
}
