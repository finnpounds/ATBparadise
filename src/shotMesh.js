// What the shooting stands' scenes look like (shotspots.js says what stands where): one mesh a stand, one draw call. The targets themselves are drawn in activities.js, for they fall. Looks only.
import * as THREE from 'three';
import { Kit, SKIN } from './publicMesh.js';
import { boat, bale } from './discMesh.js';
import * as US from './units.js';

const OAK = 0xa67c4c, DARK = 0x4a3526, BARK = 0x6a4c34, CUT = 0xd8b27a, IRON = 0x4b4f54, RUST = 0x8a4a2c, STONES = [0x9a958a, 0x8b867c, 0xa8a297, 0x7f7b73];
const DRUMS = [0x3f6f8a, 0xa8482f, 0x5d7f4a, 0xc9952f], PAINT = [0x6f9a94, 0xb0563a, 0x8d9b5a, 0xc7a95a];

// An old pickup, sunk to its hubs: its nose toward +x. The tops things stand on are shotspots.js's: hood 1.12, roof 1.76, bed rail 1.2.
function truck(K, color, seed) {
  const box = (...a) => K.box(...a, { skip: 'd' }), rust = 0x7c4a30;
  box(-2.3, 0.45, -0.8, 2.25, 0.62, 0.8, rust);                                                // the frame
  box(0.95, 0.6, -0.72, 2.2, 1.12, 0.72, color); box(2.2, 0.62, -0.6, 2.28, 1.0, 0.6, 0x2d2c2a); // hood, grille
  box(-0.35, 0.6, -0.78, 0.95, 1.2, 0.78, color); K.slab([[-0.35, 1.2], [0.95, 1.2], [0.68, 1.7], [-0.27, 1.7]], -0.7, 0.7, 0x2f3b40); box(-0.32, 1.7, -0.74, 0.72, 1.76, 0.74, color);
  for (const x of [-0.31, 0.7]) for (const z of [-0.71, 0.71]) K.rod([x + (x > 0 ? 0.18 : 0), 1.2, z], [x, 1.72, z], 0.035, color, 4);
  for (const z of [-0.78, 0.7]) box(-2.3, 0.6, z, -0.38, 1.2, z + 0.08, color); box(-2.3, 0.6, -0.72, -2.22, 1.12, 0.72, color); box(-2.22, 0.6, -0.7, -0.38, 0.68, 0.7, OAK);
  for (const x of [-1.45, 1.55]) for (const s of [-1, 1]) K.in(x, 0.34, s * 0.78, 0, () => K.lathe([[0.38, -0.1], [0.38, 0.1], [0.2, 0.11], [0, 0.09]], 10, 0x26262a), Math.PI / 2 * s);
  for (const s of [-0.48, 0.48]) K.in(2.28, 0.86, s, 0, () => K.lathe([[0.11, 0], [0.1, 0.04], [0, 0.05]], 8, 0xcfd6cf), 0, -Math.PI / 2);
}
function drum(K, color, i) { K.lathe([[0.27, 0], [0.32, 0.03], [0.32, 0.29], [0.335, 0.31], [0.32, 0.33], [0.32, 0.57], [0.335, 0.59], [0.32, 0.61], [0.32, 0.87], [0.3, 0.88], [0, 0.86]], 10, color, 0, 0, 0, { turn: i * 0.13 }); }
function stump(K, h, low) { K.lathe([[0.36, low], [0.29, 0.12], [0.26, h - 0.02], [0.24, h]], 8, BARK); K.lathe([[0.25, h - 0.002], [0.12, h], [0, h]], 8, CUT); }
function wall(K) {                                                 // a ruin's corner: courses of stone, stepping down to the right as you look
  const tops = [1.68, 1.68, 1.42, 1.08, 1.08, 1.08, 0.78, 0.78], w = 0.6;
  tops.forEach((h, i) => { const u = -2.4 + i * w; for (let y = -0.4, k = 0; y < h - 0.01; k++) { const y1 = Math.min(h, y + 0.3), off = k % 2 ? 0.05 : -0.03; K.box(u + 0.01, y, -0.27 + off * 0.5, u + w - 0.01, y1 - 0.012, 0.27 + off * 0.5, STONES[(i * 3 + k * 5) % 4], { skip: 'd' }); y = y1; } });
}
export function drawShots(stands, world) {
  return stands.map((R, nth) => {
    const [X, Z] = R.mat, bare = (x, z) => world.height(x, z, false), Y = bare(X, Z), K = new Kit(300 + nth), at = (x, y, z, a, fn) => K.in(x - X, y - Y, z - Z, a, fn);
    let posts = 0;
    R.scene.forEach((P, i) => at(P.x, P.y, P.z, P.a, () => {
      const low = P.foot - P.y - 0.3;
      if (P.k === 'truck') { truck(K, PAINT[nth % 4], nth); for (const x of [-1.45, 1.55]) K.box(x - 0.2, low, -0.7, x + 0.2, 0.3, 0.7, DARK, { skip: 'd' }); }
      if (P.k === 'barrel') drum(K, DRUMS[(i + nth) % 4], i);
      if (P.k === 'stump') stump(K, P.size, low);
      if (P.k === 'boat') boat(K, [0x3f7a86, 0xb0523a, 0x5d7f4a][(i + nth) % 3]);
      if (P.k === 'bale') for (let q = 0; q < P.size; q++) bale(K, 0.62, 0, 0.62 + q * 1.06, 0.3 + q * 0.4);
      if (P.k === 'wall') wall(K);
      if (P.k === 'post') { K.box(-0.07, low, -0.07, 0.07, P.size, 0.07, OAK, { skip: 'd' }); posts++; }
      if (P.k === 'tower') { for (const u of [-0.5, 0.5]) for (const v of [-0.5, 0.5]) K.rod([u, low, v], [u * 0.6, 2.84, v * 0.6], 0.06, DARK, 5); for (const v of [-1, 1]) K.rod([-0.46, 0.5, v * 0.46], [0.36, 2.2, v * 0.36], 0.035, OAK, 4); K.box(-0.5, 2.82, -0.5, 0.5, 2.9, 0.5, OAK, { skip: '' }); }
      if (P.k === 'beam') {
        const wash = P.size === 'line'; for (const u of [-1.65, 1.65]) { K.box(u - 0.07, low, -0.07, u + 0.07, 2.1, 0.07, DARK, { skip: 'd' }); if (!wash) K.rod([u, 1.6, 0], [u * 0.7, 2.02, 0], 0.035, DARK, 4); }
        if (wash) { let a = [-1.65, 2, 0]; for (let k = 1; k <= 6; k++) { const b = [-1.65 + 0.55 * k, 2 - 0.2 * (1 - ((k - 3) / 3) ** 2), 0]; K.rod(a, b, 0.012, 0xe9e2d0, 3); a = b; } }
        else K.box(-1.85, 2.02, -0.07, 1.85, 2.16, 0.07, OAK, { skip: '' });
        for (const t of R.hung) if (t.hung === P) { const u = (t.x - P.x) * Math.cos(P.a) - (t.z - P.z) * Math.sin(P.a), up = t.kind === 'plate' ? 0.3 : 0.11, hook = wash ? 1.81 : 2.03; K.rod([u, t.y - P.y + up, 0], [u, hook, 0], 0.009, IRON, 3); }
      }
    }));
    for (let k = 1; k < (R.rails?.length ?? 0); k++) {                      // the fence's two rails, from post to post
      const a = R.scene[R.rails[k - 1]], b = R.scene[R.rails[k]]; for (const h of [0.5, 0.88]) K.rod([a.x - X, a.y - Y + h, a.z - Z], [b.x - X, b.y - Y + h, b.z - Z], 0.045, 0x9a7a52, 5);
    }
    // By the mat: a plank on two trestles to put your stones on, an ammo tin, a log to wait on, and the scene's name with its distances.
    const s = Math.sin(R.facing), c = Math.cos(R.facing), by = (u, v, a, fn) => { const x = X + c * u + s * v, z = Z - s * u + c * v; at(x, bare(x, z), z, R.facing + a, fn); };
    by(-1.55, 0.5, 0, () => { for (const v of [-0.55, 0.55]) for (const q of [-1, 1]) K.rod([q * 0.2, -0.15, v], [0, 0.78, v], 0.03, DARK, 4); K.box(-0.2, 0.78, -0.8, 0.2, 0.83, 0.8, OAK, { skip: '' }); K.box(-0.1, 0.83, -0.35, 0.1, 0.99, 0.0, 0x56613c, { skip: 'd' }); K.lathe([[0.05, 0.83], [0.05, 0.95], [0, 0.95]], 8, 0xd8312b, 0.02, 0, 0.35); });
    by(2.3, -0.6, 0.4, () => K.in(0, 0.2, 0, 0, () => { K.lathe([[0.2, -0.8], [0.2, 0.8]], 8, BARK); K.lathe([[0.2, 0.8], [0, 0.8]], 8, CUT); }, Math.PI / 2));
    by(1.7, 1.2, Math.PI - 0.35, () => { for (const u of [-0.42, 0.42]) K.box(u - 0.035, -0.25, -0.05, u + 0.035, 1.12, 0, DARK, { skip: 'd' }); K.box(-0.55, 0.55, 0, 0.55, 1.12, 0.03, OAK, { skip: '' }); K.in(0, 0.97, 0.035, 0, () => K.sign(R.title, 1.0, 0.24, { bg: 0x5a3f28, line: false })); K.in(0, 0.71, 0.035, 0, () => K.sign(`${R.dist.map(d => US.yd(d)).filter((d, i, l) => l.indexOf(d) === i).join(' · ')} yd`, 1.0, 0.24, { bg: 0x5a3f28, fg: '#e8b04a', line: false })); });
    if (R.posts) for (const u of [-4.2, 4.2]) by(u, Math.max(...R.dist) + 2, 0, () => { K.post(0.04, 3, 0xe5e0d2, 0, 0, 0, 5); K.box(0.03, 2.5, -0.012, 0.75, 2.95, 0.012, 0xd8312b, { skip: '' }); });      // a red flag each side: shooting
    const mesh = K.finish(), group = new THREE.Group(); group.position.set(X, Y, Z); group.add(mesh);
    return { group, mesh, x: X, z: Z, far: 25 };
  });
}
