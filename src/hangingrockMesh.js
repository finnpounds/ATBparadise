// Draws the hanging rock (hangingrock.js): its top, its underside, its trees and its two bridges, in one mesh. A trial (docs/stacked-land.md).
import * as THREE from 'three';
import { treeRadius } from './world.js';
import { ROCK, HOLE, rim, onRock, under, loopAt, HALF, SPANS, WIDE, WOOD, stack } from './hangingrock.js';

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
export function buildRock() {
  const p = [], c = [], col = new THREE.Color(), tri = (a, b, d, hex, k = 1) => { p.push(...a, ...b, ...d); col.setHex(hex).multiplyScalar(k); for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b); }, quad = (a, b, d, e, hex, k) => { tri(a, b, d, hex, k); tri(a, d, e, hex, k); };
  // Rings from the hole's edge to the rim, the same ones above and below. The hole's own edge is found along each ray from its middle.
  const M = 144, N = 44, ray = i => { const a = i / M * Math.PI * 2, s = Math.sin(a), co = Math.cos(a), on = r => onRock(HOLE.x + co * r, HOLE.z + s * r); let r0 = 0, r1; while (!on(r0)) r0 += 0.05; r1 = r0 + 0.2; while (on(r1)) r1 += 0.05; return [co, s, r0 + 0.01, r1 - 0.06]; }, RAYS = Array.from({ length: M }, (_, i) => ray(i));
  const at = (i, j, low) => { const [co, s, r0, r1] = RAYS[i % M], r = r0 + (r1 - r0) * j / N, x = HOLE.x + co * r, z = HOLE.z + s * r; return [x, low ? under(x, z) + (hash(Math.round(x * 3), Math.round(z * 3)) - 0.5) * 2.2 * Math.min(1, j / 3, (N - j) / 3) : stack.height(x, z), z]; };
  const GREEN = [0x6c8a45, 0x759350, 0x64813f, 0x7d9a55], DIRT = [0x9b7650, 0xa27d56], STONE = [0x9c8f7e, 0xbcae9a, 0xa89c8a, 0xc2ab8c, 0x8f867b];
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
    const a = at(i, j), b = at(i + 1, j), d = at(i + 1, j + 1), e = at(i, j + 1);
    for (const t of [[a, b, d], [a, d, e]]) { const x = (t[0][0] + t[1][0] + t[2][0]) / 3, z = (t[0][2] + t[1][2] + t[2][2]) / 3, h = hash(x, z), on = loopAt(x, z).d < HALF; tri(...t, (on ? DIRT : GREEN)[Math.floor(h * (on ? 2 : 4))], 0.95 + 0.1 * h); }
  }
  const S = 4; for (let i = 0; i < M; i += 2) for (let j = 0; j < N; j += S) { const a = at(i, j, 1), b = at(i + 2, j, 1), d = at(i + 2, j + S, 1), e = at(i, j + S, 1); for (const t of [[a, d, b], [a, e, d]]) { const y = (t[0][1] + t[1][1] + t[2][1]) / 3; tri(...t, STONE[((Math.floor((ROCK.y - y) / 3.4) % 5) + 5) % 5], 0.85 + 0.2 * hash(t[0][0], t[1][2])); } }
  for (let i = 0; i < M; i++) for (const j of [0, N]) { const a = at(i, j), b = at(i + 1, j), e0 = at(i - i % 2, j, 1), e1 = at(i - i % 2 + 2, j, 1), mix = k => e0.map((v, n) => v + (e1[n] - v) * k), e = mix(i % 2 / 2), d = mix((i % 2 + 1) / 2), t0 = [a[0], a[1] - 1.1, a[2]], t1 = [b[0], b[1] - 1.1, b[2]]; j ? (quad(a, b, t1, t0, 0x6f5a40), quad(t0, t1, d, e, STONE[i % 3])) : (quad(b, a, t0, t1, 0x6f5a40), quad(t1, t0, e, d, STONE[i % 3])); }
  // Trees: cones and trunks.
  const PINE = [0x2f5d3a, 0x3a6b40, 0x466f3a]; for (const [x, z, s] of WOOD) { const y = stack.height(x, z), r = treeRadius(s), ring = (R, h) => Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * 1.0472 + x) * R, y + h, z + Math.sin(k * 1.0472 + x) * R]), lo = ring(r, -0.3), hi = ring(r * 0.8, 2.4 * s); for (let k = 0; k < 6; k++) quad(lo[k], hi[k], hi[(k + 1) % 6], lo[(k + 1) % 6], 0x6b4a32); for (const [R, h, t] of [[2.1, 1.8, 3.4], [1.6, 3.9, 3], [1, 5.9, 2.6]]) { const q = ring(R * s, h * s), tip = [x, y + (h + t) * s, z]; for (let k = 0; k < 6; k++) { tri(q[k], tip, q[(k + 1) % 6], PINE[k % 3], 0.9 + 0.2 * hash(x, k)); tri(q[k], q[(k + 1) % 6], [x, y + h * s + 0.2, z], PINE[0], 0.7); } } }
  // The bridges: planks, and ropes at hip height.
  for (const b of SPANS) { const P = (u, v, h) => [b.a[0] + b.s * u + b.c * v, b.ya + (b.yb - b.ya) * u / b.len - b.sag * Math.sin(Math.PI * u / b.len) + h, b.a[1] + b.c * u - b.s * v], beam = (u0, u1, v0, v1, h0, h1, hex) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; quad(...q.map(([u, v]) => P(u, v, h1)).reverse(), hex); quad(...q.map(([u, v]) => P(u, v, h0)), hex, 0.7); for (let k = 0; k < 4; k++) { const [a, d] = [q[k], q[(k + 1) % 4]]; quad(P(...a, h0), P(...a, h1), P(...d, h1), P(...d, h0), hex, 0.85); } };
    for (let u = 0; u < b.len; u += 0.5) beam(u + 0.03, u + 0.47, -WIDE, WIDE, -0.09, 0, [0xa07a50, 0x94704a, 0xab8458][Math.floor(hash(u, 1) * 3)]);
    for (const e of [-1, 1]) for (let u = 0; u < b.len; u += 2) { const w = Math.min(b.len, u + 2); beam(u, w, e * WIDE - 0.04, e * WIDE + 0.04, 0.95, 1.03, 0x7a5a3a); beam(u, u + 0.07, e * WIDE - 0.035, e * WIDE + 0.035, -0.1, 1, 0x7a5a3a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.name = 'hanging rock'; return m;
}
