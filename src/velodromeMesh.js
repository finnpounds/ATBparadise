// The ground of Infield (velodrome.js): the green, the boards of the track with its lines, the paved street, and the walls of the lane that goes under them. One mesh, colours by the corner. Looks only.
import * as THREE from 'three';
import { C, L, R, W, TOP, LOW, GREEN, UPPER, BACK, BASE, LANE, OUT, lie, lip, laneY, ringAt } from './velodrome.js';

const PI = Math.PI, BOARD = 0xcf9b62, BOARD2 = 0xc48f58, GRASS = 0x79a94a, BANK = 0x6b9a42, PAVE = 0xa86a50, STONE = 0xc9c1b0, TAR = 0x5d5f66, BLUE = 0x3f8fc0, BLACK = 0x2a2826, RED = 0xc2352b, WHITE = 0xf6f1e4, SAND = 0xd8c49a;
export function velodromeGround(height) {
  const pos = [], col = [], K = new THREE.Color();
  const tri = (a, b, c, color) => { pos.push(...a, ...b, ...c); K.setHex(color); for (let i = 0; i < 3; i++) col.push(K.r, K.g, K.b); }, quad = (a, b, c, d, color) => { tri(a, b, c, color); tri(a, c, d, color); };
  const V = (u, y, b) => [C[0] + u, BASE + y, C[1] + b];
  // Once round, as [out along u, the middle it is out from, out along b]: down each straight, and by the turn.
  const ways = [], n = 40; for (let i = 0; i < 6; i++) ways.push([1, L - i * L / 3, 0]); for (let i = 0; i < n; i++) ways.push([Math.cos(i * PI / n), -L, -Math.sin(i * PI / n)]); for (let i = 0; i < 6; i++) ways.push([-1, -L + i * L / 3, 0]); for (let i = 0; i <= n; i++) ways.push([-Math.cos(i * PI / n), L, Math.sin(i * PI / n)]);
  const cut = (u, b) => Math.abs(u) < LANE && (b < L + R - 1.2 ? b > 16 : b > L + UPPER + 1);       // where the lane is open to the sky
  // y(b) tells how high the ring of radius q is where it is; near the lane it goes in small pieces, and those over it are left out.
  const strip = (q0, q1, y0, y1, color, only = () => true) => { for (let i = 0; i + 1 < ways.length; i++) {
    const A = ways[i], B = ways[i + 1]; if (!only((A[1] + B[1]) / 2 + (A[2] + B[2]) / 2 * q0)) continue; const m = Math.abs((A[0] + B[0]) / 2 * q1) < 5 && A[2] + B[2] > 0 ? 12 : 1, k = m > 1 ? Math.max(1, Math.ceil((q1 - q0) / 0.5)) : 1;
    const at = (s, t) => { const w = [0, 1, 2].map(j => A[j] + (B[j] - A[j]) * s), q = q0 + (q1 - q0) * t, u = w[0] * q, b = w[1] + w[2] * q; return [u, y0(b) + (y1(b) - y0(b)) * t, b]; };
    for (let s = 0; s < m; s++) for (let t = 0; t < k; t++) { const p = [at(s / m, t / k), at((s + 1) / m, t / k), at((s + 1) / m, (t + 1) / k), at(s / m, (t + 1) / k)], u = (p[0][0] + p[2][0]) / 2, b = (p[0][2] + p[2][2]) / 2; if (m > 1 && cut(u, b)) continue; const c = typeof color === 'function' ? color(u, b, i) : color; quad(V(...p[0]), V(...p[1]), V(...p[2]), V(...p[3]), c); } } };
  const same = y => () => y, bank = q => b => lip(b) * ((q - R) / W) ** 1.5;
  const green = (u, b) => Math.abs(u) < 1.4 || Math.hypot(u, b) < 6 ? SAND : GRASS; for (let u = -9; u < 9; u += 0.5) for (let b = -21; b < 21; b += 0.5) { if (ringAt(u + 0.25, b + 0.25) > R - 4.9 || cut(u + 0.25, b + 0.25)) continue; quad(V(u, GREEN, b + 0.5), V(u + 0.5, GREEN, b + 0.5), V(u + 0.5, GREEN, b), V(u, GREEN, b), green(u + 0.25, b + 0.25)); }
  const side = (s, b) => b > L + UPPER + 1 ? height(C[0] + s * (LANE + 0.6), C[1] + b) - BASE + 0.03 : lie(s * (LANE + 0.05), b);      // the ground beside the lane
  const up = q => same(q <= R - 5.4 ? GREEN : lie(q, 0)); for (let q = R - 5.4, d = 4.7 / 5; q < R - 0.75; q += d) strip(q, q + d, up(q), q + d > R - 0.75 ? same(0) : up(q + d), BANK);
  strip(R - 0.7, R + 0.05, same(0), same(0), BLUE);
  const Q = [R + 0.05, 14.9, 15.3, 15.55, 16.6, 16.9, 17.8, 18.8, 19.8, 20.8, R + W], tint = [BLUE, 0, BLACK, 0, RED, 0, 0, 0, 0, WHITE]; for (let i = 0; i + 1 < Q.length; i++) strip(Q[i], Q[i + 1], bank(Q[i]), bank(Q[i + 1]), (u, b, k) => tint[i] || (Math.abs(b) < 0.4 && u > 0 ? WHITE : (k + i) % 3 ? BOARD : BOARD2));
  strip(R + W, 22.6, lip, lip, PAVE); strip(22.6, UPPER, lip, lip, (u, b, k) => k % 2 ? PAVE : 0xb27459);
  strip(UPPER, UPPER + 0.24, lip, lip, STONE); strip(UPPER + 0.24, UPPER + 0.25, lip, b => Math.abs(b) < 11.9 ? LOW : TOP, STONE); strip(UPPER + 0.25, 31.6, same(LOW), same(LOW), PAVE, b => Math.abs(b) < 11.9);
  strip(UPPER + 0.02, BACK + 1.2, same(TOP), same(TOP), (u, b, k) => (k >> 1) % 2 ? PAVE : 0xb27459, b => Math.abs(b) > 11.7);
  // The lane, its walls and its roof.
  for (let b = 16; b < OUT; b += 1) { const end = b => b < OUT - 4 ? laneY(b) : height(C[0], C[1] + b) - BASE + 0.02, y0 = b < 17 ? GREEN : end(b), y1 = end(b + 1); quad(V(-LANE, y0 + 0.02, b), V(-LANE, y1 + 0.02, b + 1), V(LANE, y1 + 0.02, b + 1), V(LANE, y0 + 0.02, b), TAR);
    for (const s of [-1, 1]) { const t0 = Math.max(y0, side(s, b)), t1 = Math.max(y1, side(s, b + 1)), u = s * LANE, p = [V(u, y0 - 0.2, b), V(u, t0, b), V(u, t1, b + 1), V(u, y1 - 0.2, b + 1)]; if (t0 > y0 || t1 > y1) quad(...(s > 0 ? p : p.reverse()), STONE); }
    if (b >= L + R - 1.2 && b < L + UPPER + 0.5) { const e = Math.min(b + 1, L + UPPER + 1); quad(V(-LANE, lie(0, b) - 0.32, b), V(LANE, lie(0, b) - 0.32, b), V(LANE, lie(0, e) - 0.32, e), V(-LANE, lie(0, e) - 0.32, e), 0x8d8578); } }
  for (const s of [-1, 1]) for (let b = L + UPPER + 1.05; b < OUT; b += 1) { const e = Math.min(b + 1, OUT), o = s * (LANE + 1.2), i = s * LANE, y = side(s, b) + 0.02, z = side(s, e) + 0.02, p = [V(i, y, b), V(i, z, e), V(o, z, e), V(o, y, b)]; quad(...(s > 0 ? p : p.reverse()), STONE); quad(V(o, y, b), V(o, z, e), V(o, z - 0.6, e), V(o, y - 0.6, b), STONE); }      // a stone kerb along it
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'the track'; return m;
}
