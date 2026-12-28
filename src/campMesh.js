// What stands at each camp on the story's islands (campspots.js says where and which): a lean-to, a bench swing, stone chairs, a boat for a roof, a canvas tent with a stove, a long table. One mesh, one draw call, a camp.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';

const LOG = [0x7a5a3c, 0x6d4f34, 0x856343], BOARD = [0xa67c4c, 0x9a7448, 0xb08853], ROOF = 0x4d5a4a, CANVAS = 0xe6dcc0, IRON = 0x2f3335, ROCK = [0x8a877f, 0x7b7871, 0x9b978d, 0x6f6c66], WARM = [1, 0.74, 0.4];
const lantern = (K, x, y, z) => K.in(x, y, z, 0, () => { K.rod([0, 0, 0], [0, 0.1, 0], 0.008, IRON, 3, { snow: 0 }); K.lamp(WARM, () => K.lathe([[0.03, -0.2], [0.065, -0.16], [0.065, -0.05], [0.03, 0]], 7, 0xf5dfae)); });
const log = (K, a, b, r, i) => K.rod(a, b, r, LOG[i % 3], 7);

const BUILD = {
  leanto(K, low) {                                                         // an Adirondack lean-to: log walls, open to the fire, the roof falling away behind, a floor to sit on the edge of
    K.box(-1.75, low, -1.2, 1.75, 0.3, 0.62, 0x5b4631); for (let i = 0; i < 9; i++) K.box(-1.7 + i * 0.378, 0.3, -1.15, -1.7 + i * 0.378 + 0.365, 0.35, 0.7, BOARD[i % 3], { skip: 'd' });
    for (let i = 0; i < 5; i++) log(K, [-1.85, 0.44 + i * 0.18, -1.15], [1.85, 0.44 + i * 0.18, -1.15], 0.1, i);
    for (const e of [-1, 1]) for (let i = 0; i < 9; i++) { const y = 0.44 + i * 0.18, front = 0.62, back = i < 5 ? -1.25 : -1.25 + (i - 4.4) * 0.36; if (back < front) log(K, [e * 1.72, y, back], [e * 1.72, y, front], 0.1, i + 1); }
    for (const u of [-1.72, 1.72]) K.lathe([[0.09, low], [0.08, 2.05], [0, 2.07]], 7, LOG[1], u, 0, 0.66);
    log(K, [-1.95, 2.08, 0.66], [1.95, 2.08, 0.66], 0.09, 0);
    const A = [2.32, 1.12], B = [1.18, -1.5];                              // the roof's front edge and its back one: [height, out]
    K.face([[-2, A[0], A[1]], [2, A[0], A[1]], [2, B[0], B[1]], [-2, B[0], B[1]]], ROOF); K.face([[-2, B[0] - 0.06, B[1]], [2, B[0] - 0.06, B[1]], [2, A[0] - 0.06, A[1]], [-2, A[0] - 0.06, A[1]]], 0x7d6244, { snow: 0 });
    K.face([[-2, A[0] - 0.06, A[1]], [2, A[0] - 0.06, A[1]], [2, A[0], A[1]], [-2, A[0], A[1]]], 0x3f4a3c); for (const e of [-1, 1]) { const f = [[e * 2, A[0] - 0.06, A[1]], [e * 2, B[0] - 0.06, B[1]], [e * 2, B[0], B[1]], [e * 2, A[0], A[1]]]; K.face(e > 0 ? f : f.reverse(), 0x3f4a3c, { snow: 0 }); }
    K.box(-0.95, 0.35, -0.95, -0.2, 0.42, 0.45, 0x3b5b7a); K.box(-0.9, 0.42, -0.92, -0.25, 0.52, -0.66, 0xe6dcc0); lantern(K, 0.9, 1.92, 0.5);
  },
  wall(K, low) {                                                           // a wall tent on a board floor, its front tied back, a stove inside and its pipe out of the roof
    const H = 1.35, R = 2.15, W = 1.15, D = 1.45; K.box(-1.3, low, -1.6, 1.3, 0.12, 1.6, BOARD[1]);
    for (const e of [-1, 1]) { const w = [[e * W, 0.12, D], [e * W, 0.12, -D], [e * W, H, -D], [e * W, H, D]]; K.face(e > 0 ? w : [...w].reverse(), CANVAS); K.face(e > 0 ? [...w].reverse() : w, 0xc9bd9c, { snow: 0 });
      const r = [[0, R, D + 0.25], [e * (W + 0.18), H - 0.1, D + 0.25], [e * (W + 0.18), H - 0.1, -D - 0.1], [0, R, -D - 0.1]]; K.face(e > 0 ? r : [...r].reverse(), 0xefe6cd); K.face(e > 0 ? [...r].reverse() : r, 0xd2c6a5, { snow: 0 });
      const f = [[e * W, 0.12, D], [e * W, H, D], [0, R - 0.03, D], [e * 0.2, 1.7, D], [e * 0.72, 0.12, D + 0.1]]; K.face(e > 0 ? f : [...f].reverse(), CANVAS); K.face(e > 0 ? [...f].reverse() : f, 0xc9bd9c, { snow: 0 });
      for (const v of [-D, 0, D]) K.rod([e * (W + 0.18), H - 0.1, v], [e * (W + 0.95), low + 0.1, v], 0.01, 0xe5dcc4, 3, { snow: 0 }); K.rod([e * 0.45, 1.12, D + 0.05], [e * 0.78, 1.12, D + 0.05], 0.02, 0x9a3412, 4, { snow: 0 }); }
    const b = [[-W, 0.12, -D], [-W, H, -D], [0, R - 0.03, -D], [W, H, -D], [W, 0.12, -D]]; K.face(b, CANVAS); K.face([...b].reverse(), 0xc9bd9c, { snow: 0 });
    K.box(0.4, 0.32, -1.1, 0.9, 0.72, -0.55, IRON); for (const [x, z] of [[0.45, -1.05], [0.85, -1.05], [0.45, -0.6], [0.85, -0.6]]) K.rod([x, 0.12, z], [x, 0.32, z], 0.02, IRON, 4); K.lathe([[0.06, 0.72], [0.06, 2.45], [0.1, 2.46], [0, 2.56]], 7, 0x565c5e, 0.65, 0, -0.85);
    K.box(-0.95, 0.12, -1.2, -0.3, 0.42, 0.7, 0x5f6f4a); K.box(-0.92, 0.42, -1.17, -0.33, 0.52, -0.85, 0xe6dcc0); lantern(K, 0, 1.98, 0.6);
  },
  boat(K, low) {                                                           // a rowing boat keel up on four low posts of stone: a roof for whatever is under it. Its bow to the fire
    const st = [[-1.9, 0.62], [-1.2, 0.92], [0, 1.02], [1.1, 0.78], [1.9, 0.04]], Y = 0.95, hull = 0x3f7a86, deep = [0.42, 0.52, 0.56, 0.54, 0.5];
    const P = (i, q) => { const [v, w] = st[i], a = q * Math.PI / 6; return [Math.cos(a) * w, Y + Math.sin(a) ** 0.8 * deep[i], v]; };
    for (let i = 0; i < 4; i++) for (let q = 0; q < 6; q++) { const f = [P(i, q), P(i, q + 1), P(i + 1, q + 1), P(i + 1, q)], c = q === 0 || q === 5 ? 0xf2ecdd : hull; K.face(f, c); K.face([...f].reverse(), 0x7d6244, { snow: 0 }); }
    K.face([...Array(7).keys()].map(q => P(0, q)).reverse(), hull); K.face([...Array(7).keys()].map(q => P(0, q)), 0x7d6244, { snow: 0 });
    for (let i = 0; i < 4; i++) { const a = P(i, 3), b = P(i + 1, 3); K.rod([0, a[1] + 0.03, a[2]], [0, b[1] + 0.03, b[2]], 0.035, 0xf2ecdd, 4); }
    for (const [u, v] of [[-0.8, -1.25], [0.8, -1.25], [-0.72, 0.95], [0.72, 0.95]]) { let y = low; for (let i = 0; y < Y - 0.02; i++) { const h = Math.min(0.24, Y + 0.02 - y); K.in(u + (i % 2) * 0.03, y, v, i * 0.7 + u, () => K.lathe([[0.24 - i * 0.015, 0], [0.26 - i * 0.015, h * 0.5], [0.2, h], [0, h]], 6, ROCK[(i + (v > 0 ? 1 : 0)) % 4])); y += h; } }
    K.box(-0.42, low, -1.5, 0.42, 0.1, 0.7, 0x5f6f4a); K.box(-0.36, 0.1, -1.45, 0.36, 0.2, -1.15, 0xe6dcc0); for (const e of [-1, 1]) K.rod([e * 0.98, low, -1.75], [e * 0.72, 1.62, -1.2], 0.025, BOARD[0], 5); lantern(K, 0, 1.28, 0.9);
  },
  table(K, low) {                                                          // a long table and its benches, a lantern on a pole at the end, tin plates for whoever comes
    for (let i = 0; i < 4; i++) K.box(-1.1, 0.72, -0.36 + i * 0.185, 1.1, 0.77, -0.36 + i * 0.185 + 0.17, BOARD[i % 3], { skip: '' });
    for (const e of [-1, 1]) { K.box(-1.1, 0.42, e * 0.72 - 0.14, 1.1, 0.46, e * 0.72 + 0.14, BOARD[1], { skip: '' }); for (const u of [-0.8, 0.8]) K.rod([u, low, e * 0.68], [u, 0.72, e * 0.18], 0.045, LOG[1], 5); }
    for (const u of [-0.8, 0.8]) K.box(u - 0.04, 0.36, -0.82, u + 0.04, 0.42, 0.82, LOG[1], { skip: '' });
    for (const [u, v] of [[-0.6, -0.2], [0.5, 0.18], [0.1, -0.2]]) K.lathe([[0.1, 0.775], [0.13, 0.79], [0, 0.782]], 9, 0xc3cbd0, u, 0, v); K.lathe([[0.07, 0.77], [0.1, 0.86], [0.09, 0.95], [0.03, 0.98], [0, 0.98]], 8, 0x2f5a8a, -0.1, 0, 0.14); K.rod([-0.02, 0.9, 0.14], [0.08, 0.96, 0.14], 0.015, 0x2f5a8a, 4);
    K.lathe([[0.05, low], [0.04, 2.1], [0, 2.12]], 6, LOG[0], 1.35, 0, 0); K.rod([1.35, 2.05, 0], [0.95, 2.05, 0], 0.025, LOG[0], 5); lantern(K, 0.98, 1.95, 0);
  },
  swing(K, low) {                                                          // two leaning frames, a pole across, and a bench hung from it by ropes, looking at the view
    for (const e of [-1, 1]) { for (const v of [-0.6, 0.6]) K.rod([e * 1.3, low, v], [e * 1.12, 2.2, v * 0.08], 0.065, LOG[e > 0 ? 0 : 1], 7); K.rod([e * 1.25, 0.7, -0.42], [e * 1.25, 0.7, 0.42], 0.045, LOG[2], 6); }
    log(K, [-1.4, 2.22, 0], [1.4, 2.22, 0], 0.08, 0);
    for (let i = 0; i < 3; i++) K.box(-0.72, 0.42, -0.14 + i * 0.15, 0.72, 0.46, -0.01 + i * 0.15, BOARD[i], { skip: '' }); for (let i = 0; i < 3; i++) K.in(0, 0.54 + i * 0.13, -0.2 - i * 0.035, 0, () => K.box(-0.72, 0, -0.02, 0.72, 0.1, 0.015, BOARD[(i + 1) % 3], { skip: '' }), -0.25);
    for (const e of [-1, 1]) { K.rod([e * 0.74, 0.44, 0.24], [e * 0.74, 2.2, 0], 0.014, 0xd9c79a, 4, { snow: 0 }); K.rod([e * 0.74, 0.44, -0.18], [e * 0.74, 2.2, 0], 0.014, 0xd9c79a, 4, { snow: 0 }); K.box(e * 0.74 - 0.03, 0.44, -0.3, e * 0.74 + 0.03, 0.9, -0.24, BOARD[0], { skip: '' }); }
    K.box(-0.7, 0.46, -0.12, -0.25, 0.5, 0.26, 0x9a3412); lantern(K, 1.0, 2.1, 0);
  },
  thrones(K, low) {                                                        // two chairs of flat stones, high at the back, and a cairn
    for (const e of [-1, 1]) K.in(e * 0.75, 0, 0, -e * 0.1, () => {
      K.box(-0.36, low, -0.28, 0.36, 0.22, 0.32, ROCK[0]); K.in(0, 0.22, 0.03, 0.06 * e, () => K.box(-0.4, 0, -0.32, 0.4, 0.16, 0.34, ROCK[2]));
      K.in(0, 0.3, -0.36, 0, () => K.slab([[-0.38, low], [0.36, low], [0.4, 0.62], [0.16, 1.02 + e * 0.05], [-0.2, 0.96], [-0.4, 0.55]], -0.09, 0.09, ROCK[1]), -0.14);
      for (const q of [-1, 1]) K.in(q * 0.47, 0, 0.02, q * 0.05, () => { K.box(-0.09, low, -0.26, 0.09, 0.5, 0.26, ROCK[3]); K.box(-0.12, 0.5, -0.3, 0.12, 0.59, 0.3, ROCK[(q + 3) % 4]); });
    });
    let y = low; [0.34, 0.29, 0.25, 0.2, 0.15, 0.1].forEach((r, i) => { const h = 0.19 - i * 0.012; K.in(1.75 + (i % 2) * 0.03, y, -0.15 + (i % 3) * 0.02, i * 0.9, () => K.lathe([[r * 0.85, 0], [r, h * 0.45], [r * 0.8, h], [0, h]], 6, ROCK[i % 4])); y += h; });
  },
};
export function drawCamps(list) {
  return list.map((C, i) => {
    const K = new Kit(211 + i), group = new THREE.Group(); BUILD[C.k](K, C.foot - C.y - 0.15);
    const mesh = K.finish(); group.position.set(C.x, C.y, C.z); group.rotation.y = C.a; group.add(mesh);
    return { group, mesh, x: C.x, z: C.z, far: 4 };
  });
}
