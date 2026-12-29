// The rock of The Underhang (cliffStreet.js): the canyon's wall in its bands of red and buff, the three legs of the road cut into it, and the brow the lowest one runs out on. One mesh, colors by the corner. Looks only.
import * as THREE from 'three';
import { LEGS, WEST, EAST, FOOT, TOP0, ENDS, OPEN, FLOOR, at, legA } from './cliffStreet.js';

const BANDS = [0xb9623c, 0xa8542f, 0xc4683f, 0xd98a58, 0xb55c38, 0xd57c4a, 0xc06238, 0xe0a070, 0xb0583a], ROAD = [0xdda273, 0xdaa070, 0xdfa576], SAND = 0xc4937a, TOP = 0xc47553, hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const band = y => Math.floor((y + 1.2 * Math.sin(y * 0.9)) / 4.3), lean = (y, f) => { const k = ((band(y) % 3) + 3) % 3; return [0.9, -0.2, 0.35][k] + 0.35 * Math.sin(f * 0.23 + band(y) * 2.1); };      // how far a band stands out of the wall
export function cliffGround(height) {
  const pos = [], col = [], K = new THREE.Color(), tri = (a, b, c, color, k = 1) => { pos.push(...a, ...b, ...c); K.setHex(color).multiplyScalar(k); for (let i = 0; i < 3; i++) col.push(K.r, K.g, K.b); };
  const { a: A, b: B, c: C, out: OUT } = LEGS, f0 = -96, f1 = 98, F = []; for (let f = f0; f <= f1 + 0.01; f += 2) F.push(f); for (const e of [...ENDS, OPEN, WEST, EAST, FOOT, TOP0]) F.push(e - 0.03, e + 0.03); F.sort((a, b) => a - b);
  // What a cut through it is made of: flat runs, and faces in slices whose bands stand in and out.
  const runs = [[18.5, 22, 25, A[0] - 0.8, A[0] - 0.02, A[0] + 0.02, 31.5, A[1] - 0.02], [A[1] + 0.02, B[0] - 0.02, 12], [B[0] + 0.02, 41, B[1] - 0.02], [B[1] + 0.02, C[0] - 0.02, 10], [C[0] + 0.02, 50, C[1] - 0.02], [C[1] + 0.02, OUT - 0.02, 5], [OUT + 0.02, OUT + 1]];
  const cut = f => { const out = [], h = r => { const [x, z] = at(f, r); return height(x, z, false); }; runs.forEach((R, i) => { if (i % 2 === 0) { for (const r of R) out.push([r, h(r), 0]); return; } const [r0, r1, n] = R, y0 = h(r0), y1 = h(r1); for (let k = 0; k <= n; k++) { const t = k / n, y = y0 + (y1 - y0) * t, e = k && k < n && y1 - y0 > 7 ? Math.min(1, (y - y0) / 5) * lean(y, f) : 0; out.push([r0 + (r1 - r0) * t - e, y, 1]); } }); return out.map(([r, y, k]) => { const [x, z] = at(f, r); return [x, y, z, r, k]; }); };
  let last = cut(F[0]); for (let i = 1; i < F.length; i++) { const now = cut(F[i]), f = (F[i] + F[i - 1]) / 2; for (let j = 0; j + 1 < now.length; j++) {
    const p = [last[j], last[j + 1], now[j + 1], now[j]], ys = p.map(q => q[1]), y = (ys[0] + ys[1] + ys[2] + ys[3]) / 4, r = (p[0][3] + p[1][3]) / 2, tall = Math.max(...ys) - Math.min(...ys) > 1.4, m = Math.floor(hash(Math.round(f * 1.3), j) * 30), on = !tall && (r > A[0] && r < A[1] && f > OPEN && f < FOOT + 12 || r > B[0] && r < B[1] || r > C[0] && r < C[1] && f > TOP0) && f > ENDS[0] && f < ENDS[1];
    const c = tall || p[0][4] && p[1][4] && r < C[1] ? BANDS[((band(y) % 9) + 9) % 9] : on ? ROAD[m % 3] : r < A[1] ? SAND : TOP, k = tall ? 0.95 + 0.1 * hash(i, j) : 0.985 + 0.03 * hash(i, 0), q = p.map(v => v.slice(0, 3)); tri(q[0], q[1], q[2], c, k); tri(q[0], q[2], q[3], c, k * 0.985);
  } last = now; }
  // The brow: the road on top, a lip that stands out past the houses, and its underside.
  const lip = f => { const y = legA(f), w = 0.5 * Math.sin(f * 0.31) + 0.3 * Math.sin(f * 0.83); return [[A[1] + 0.3, y], [31.5, y], [A[0], y], [26.9 - w * 0.4, y - 0.35], [25.9 - w, y - 1.1], [26.6 - w * 0.6, y - 1.9], [28.6, y - 2.15], [32, y - 2.35], [A[1] + 0.4, y - 2.9]].map(([r, e]) => { const [x, z] = at(f, r); return [x, e, z]; }); }, top = [], N = Math.ceil((OPEN + 2 - ENDS[0]) / 2);
  for (let i = 0; i <= N; i++) top.push(lip(ENDS[0] + (OPEN + 1.4 - ENDS[0]) * i / N));
  for (let i = 1; i <= N; i++) for (let j = 0; j < 8; j++) { const a = top[i - 1], b = top[i], c = j < 2 ? ROAD[(i * 7 + j) % 3] : BANDS[[0, 0, 3, 5, 1, 4, 1, 1][j]], k = 0.95 + 0.1 * hash(i, j + 40); tri(a[j], a[j + 1], b[j + 1], c, k); tri(a[j], b[j + 1], b[j], c, k); }
  for (let j = 1; j < 8; j++) tri(top[0][0], top[0][j], top[0][j + 1], BANDS[4]);
  const mesh = (p, c) => { const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (c) { geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals(); } return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: !!c, side: THREE.DoubleSide })); };
  const m = mesh(pos, col); m.receiveShadow = true; m.name = 'the Underhang';
  // What throws the brow's shadow: its underside alone, for a surface that throws one on itself comes out in stripes.
  const under = []; for (let i = 1; i <= N; i++) for (const j of [5, 6]) { const a = top[i - 1], b = top[i]; under.push(...a[j], ...a[j + 1], ...b[j + 1], ...a[j], ...b[j + 1], ...b[j]); }
  const shade = mesh(under); shade.castShadow = true; shade.material.colorWrite = shade.material.depthWrite = false; m.add(shade); return m;
}
