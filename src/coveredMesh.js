// A covered bridge as they were built: boarded sides with a long opening under the eaves, a lattice of planks across it, posts and tie beams, a shingled
// roof, white round the portals, stone abutments. Looks only: the deck and the solid walls are world.js's, and nothing here stands further in than they do.
// g: the bridge's own frame, the deck's start at the origin and the far end at +z; br.roof is kept apart, as a story may have borrowed it (longwayMesh.js).
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const RED = [0x9b3b2c, 0x943728, 0xa24231], WHITE = 0xece4d2, TIMBER = 0x7d6248, SHINGLE = [0x5f5148, 0x564940, 0x675950], PLANK = [0x7f6040, 0x745738, 0x886847], STONE = [0x8c8e89, 0x7f817c, 0x999b95];

export function coveredBridge(g, br) {
  const W = br.w, L = br.len, WALL = 2.9, pitch = 0.6, half = W / 2 + 0.6, peak = half * Math.tan(pitch), lo = 1.25, hi = 2.05, w = W / 2 + 0.1, roof = new THREE.Group();
  const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const put = (to, geo, c, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); to.add(m); return m; };
  const box = (a, b, d, c, x, y, z, rx, rz, to = g) => put(to, new THREE.BoxGeometry(a, b, d), c, x, y, z, rx, rz);
  const planks = Math.round(L / 0.3); for (let i = 0; i < planks; i++) box(W + 0.3, 0.3, L / planks, PLANK[i * 7 % 3], 0, -0.14 - (i % 2) * 0.004, (i + 0.5) * L / planks);
  const bays = Math.max(3, Math.round(L / 2.6)), bay = L / bays, cols = Math.max(4, Math.round(L / 0.5));
  for (const s of [-1, 1]) {
    box(0.16, lo + 0.6, L, RED[0], s * w, (lo - 0.6) / 2, L / 2); box(0.16, WALL - hi, L, RED[0], s * w, (WALL + hi) / 2, L / 2);
    for (const z of [0.6, L - 0.6]) box(0.16, hi - lo, 1.2, RED[0], s * w, (hi + lo) / 2, z);                                         // closed at the ends
    for (let i = 0; i <= cols; i++) { const z = 0.05 + (L - 0.1) * i / cols; box(0.03, lo + 0.58, 0.06, 0x7f2d20, s * (w + 0.09), (lo - 0.58) / 2, z); box(0.03, WALL - hi, 0.06, 0x7f2d20, s * (w + 0.09), (WALL + hi) / 2, z); }
    for (const y of [lo, hi]) box(0.24, 0.09, L - 2.3, WHITE, s * (w + 0.01), y, L / 2);
    // The lattice, and a post at every bay with its brace up to the tie beam.
    for (let i = 0; i < bays; i++) for (const q of [-1, 1]) { const z = (i + 0.5) * bay; if (z > 1.2 && z < L - 1.2) box(0.05, Math.hypot(bay, hi - lo), 0.13, TIMBER, s * (w + q * 0.03), (hi + lo) / 2, z, q * Math.atan2(bay, hi - lo)); }
    for (let i = 0; i <= bays; i++) { const z = Math.min(L - 0.12, Math.max(0.12, i * bay)); box(0.1, WALL, 0.17, TIMBER, s * (w - 0.07), WALL / 2, z); box(0.09, 0.95, 0.1, TIMBER, s * (W / 2 - 0.32), WALL - 0.34, z, 0, -s * 0.78); }
  }
  for (let i = 0; i <= bays; i++) box(W + 0.2, 0.17, 0.17, TIMBER, 0, WALL - 0.02, Math.min(L - 0.12, Math.max(0.12, i * bay)));
  for (const z of [0.9, L - 0.9]) for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) box((W + 1.2) / 4 - 0.03, 0.78, 1.8 - (r * 5 + i) % 3 * 0.06, STONE[(r * 2 + i) % 3], (i - 1.5) * (W + 1.2) / 4 + (r % 2 ? 0.05 : -0.05), -0.69 - r * 0.8, z);
  // The portals: white boards up both sides and across, on the outside of each end.
  for (const [z, e] of [[0, -1], [L, 1]]) { for (const s of [-1, 1]) box(0.24, WALL + 0.1, 0.1, WHITE, s * (W / 2 + 0.1), WALL / 2, z + e * 0.05); box(W + 0.44, 0.24, 0.1, WHITE, 0, WALL + 0.02, z + e * 0.05); }
  // The roof, all of it one piece.
  const run = Math.hypot(half, peak) + 0.3, rows = 8;
  for (const s of [-1, 1]) {
    box(run, 0.1, L + 1.1, 0x4a3d34, s * half / 2, WALL + peak / 2 - 0.03, L / 2, 0, -s * pitch, roof);
    for (let i = 0; i < rows; i++) { const t = ((i + 0.5) / rows - 0.5) * run, x = half / 2 + t * Math.cos(pitch), y = WALL + peak / 2 - t * Math.sin(pitch); box(run / rows + 0.05, 0.05, L + 1.2, SHINGLE[(i * 2 + (s > 0 ? 1 : 0)) % 3], s * x, y + 0.055, L / 2, 0, -s * (pitch - 0.07), roof); }
    for (const z of [-0.6, L + 0.6]) box(run, 0.2, 0.07, WHITE, s * half / 2, WALL + peak / 2 - 0.03, z, 0, -s * pitch, roof);
  }
  box(0.34, 0.07, L + 1.2, 0x4d4038, 0, WALL + peak + 0.13, L / 2, 0, 0, roof);
  const top = W / 2 + 0.2, gable = new THREE.Shape([new THREE.Vector2(-top, 0), new THREE.Vector2(top, 0), new THREE.Vector2(0, peak)]);
  for (const [z, e] of [[0, -1], [L - 0.15, 1]]) {
    put(roof, new THREE.ExtrudeGeometry(gable, { depth: 0.15, bevelEnabled: false }), RED[0], 0, WALL, z);
    for (let x = -top + 0.4; x < top - 0.3; x += 0.42) { const h = peak * (1 - Math.abs(x) / top) - 0.06; if (h > 0.2) box(0.05, h, 0.03, 0x7f2d20, x, WALL + h / 2, z + (e < 0 ? -0.01 : 0.16), 0, 0, roof); }
  }
  g.add(bakeFlat(roof)); br.roof = [...roof.children]; for (const m of br.roof) m.receiveShadow = true;
  bakeFlat(g, o => !br.roof.includes(o));
  for (const m of g.children) m.receiveShadow = true;
}
