// What a kendama spot looks like (damaspots.js says where): a round floor with a ring let into it, benches round it, and a rail with kendamas hung on it by their strings. One mesh, one draw call.
import * as THREE from 'three';
import { Kit, SKIN } from './publicMesh.js';
import { DAMA, FLOOR, RING, roundOf } from './damaspots.js';

const TAU = Math.PI * 2, WALNUT = 0x5b3d28, CHERRY = 0x8c4a2c, BEECH = 0xd9b985, OAK = 0xa67c4c, WARM = [1, 0.74, 0.4];
const FLOORS = { brick: [0x9d6350, 0x91594a, 0xa86f5b, 0x875041], slate: [0x6f7780, 0x7c848c, 0x646c75, 0x878e94], boards: [OAK, 0x9a7448, 0xb48a56, 0x8f6b42] };
const TAMAS = [0xc8402f, 0x2f6fb0, 0xe0a526, 0x3f8f5a, 0xe5e1d6, 0x7a4fa3];

// A kendama hung by its string from the hook at 0, 0, 0: the ken on its end, the ball below. A hand and a half tall, a little over life size so it reads from the trail.
function hung(K, color) {
  K.rod([0, 0, 0], [0, -0.2, 0], 0.006, 0xf3ead6, 3, { snow: 0 });
  K.lathe([[0.012, -0.48], [0.022, -0.44], [0.02, -0.3], [0.008, -0.2]], 6, BEECH, 0, 0, 0, { snow: 0 });
  K.in(0, -0.29, 0, 0, () => K.lathe([[0.045, -0.1], [0.024, -0.05], [0.024, 0.05], [0.05, 0.1], [0, 0.085]], 7, BEECH, 0, 0, 0, { snow: 0 }), 0, Math.PI / 2);
  K.rod([0.03, -0.3, 0.03], [0.07, -0.56, 0.02], 0.005, 0xf3ead6, 3, { snow: 0 });
  K.lathe([[0, -0.72], [0.055, -0.69], [0.078, -0.64], [0.055, -0.585], [0, -0.56]], 8, color, 0.07, 0, 0.02, { snow: 0 });
}
export const drawDamas = world => [DAMA.spot, ...DAMA.more].filter(S => S && !S.town).map(S => drawDama(world, S));
function drawDama(world, S) {
  const K = new Kit(57), at = (o, fn) => K.in(o.x - S.x, o.y - S.y, o.z - S.z, o.a, fn), low = S.foot - S.y - 0.25, tint = FLOORS[S.floor], bare = (x, z) => world.height(x, z, false);
  K.in(0, 0, 0, S.look, () => {
    if (S.floor === 'boards') {                                             // planks across, cut to the round, a rim under them
      K.lathe([[FLOOR - 0.06, low], [FLOOR - 0.06, -0.06]], 24, WALNUT);
      const n = 22, w = FLOOR * 2 / n; for (let i = 0; i < n; i++) { const v = -FLOOR + (i + 0.5) * w, h = Math.sqrt(Math.max(0.1, FLOOR ** 2 - v * v)); K.box(-h, -0.07, v - w * 0.46, h, 0, v + w * 0.46, tint[(i * 7) % 4], { skip: 'd' }); }
    } else {                                                                // rings of brick or stone
      K.lathe([[FLOOR, low], [FLOOR, 0]], 24, tint[3]);
      const R = [0, 0.7, 1.4, RING - 0.12, RING + 0.12, 2.8, FLOOR];
      for (let r = 1; r < R.length; r++) { const n = 24, band = r === 4; for (let i = 0; i < n; i++) { const p = (q, k) => [Math.sin(k * TAU / n) * q, 0, Math.cos(k * TAU / n) * q], c = band ? S.band : tint[(i * 3 + r * 5) % 4]; K.face(R[r - 1] ? [p(R[r - 1], i), p(R[r], i), p(R[r], i + 1), p(R[r - 1], i + 1)] : [p(0, i), p(R[r], i), p(R[r], i + 1)], c, { tex: SKIN.GRIT }); } }
    }
    if (S.floor === 'boards') { const n = 24; for (let i = 0; i < n; i++) { const p = (q, k) => [Math.sin(k * TAU / n) * q, 0.008, Math.cos(k * TAU / n) * q]; K.face([p(RING - 0.1, i), p(RING + 0.1, i), p(RING + 0.1, i + 1), p(RING - 0.1, i + 1)], S.band); } }
  });
  for (const s of S.seats) at(s, () => { for (const z of [-0.13, 0.02, 0.17]) K.box(-0.9, 0.42, z - 0.065, 0.9, 0.47, z + 0.065, OAK, { skip: 'd' }); for (const x of [-0.68, 0.68]) K.box(x - 0.05, -0.35, -0.17, x + 0.05, 0.42, 0.21, WALNUT); });
  at(S.rail, () => {
    for (const x of [-1.15, 1.15]) K.lathe([[0.075, -0.4], [0.06, 0.3], [0.05, 1.9], [0.085, 2.0], [0, 2.14]], 7, WALNUT, x, 0, 0);
    K.box(-1.15, 1.72, -0.035, 1.15, 1.8, 0.035, CHERRY, { skip: '' }); K.box(-1.35, 2.0, -0.3, 1.35, 2.05, 0.3, S.band, { skip: '' });
    TAMAS.forEach((c, i) => K.in(-0.9 + i * 0.36, 1.72 - (i % 2) * 0.05, 0.06, i * 0.5, () => hung(K, c)));
    for (const x of [-0.75, 0.75]) K.in(x, 1.98, 0.2, 0, () => { K.rod([0, 0, 0], [0, -0.1, 0], 0.01, WALNUT, 3); K.lamp(WARM, () => K.lathe([[0.02, -0.3], [0.09, -0.24], [0.09, -0.14], [0.02, -0.1]], 7, 0xf5dfae)); });
  });
  for (const t of [-1.83, 0.62]) { const [x, z] = roundOf(S.x, S.z, FLOOR + 0.6, S.look + t), y = bare(x, z); at({ x, y, z, a: 0 }, () => { K.lathe([[0.09, -0.3], [0.05, 0.1], [0.04, 0.62]], 6, WALNUT); K.lamp(WARM, () => K.lathe([[0.09, 0.62], [0.11, 0.82], [0.04, 0.9], [0, 0.9]], 7, 0xf5dfae)); K.lathe([[0.15, 0.88], [0, 1.0]], 7, S.band); }); }
  const mesh = K.finish(), group = new THREE.Group(); group.position.set(S.x, S.y, S.z); group.add(mesh);
  return { group, mesh, x: S.x, z: S.z, far: 5 };
}
