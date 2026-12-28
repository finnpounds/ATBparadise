// What a swimming beach looks like (beachspots.js says where): a dock with a ladder and a ring, a striped changing hut, two chairs, towels, a line with more of them drying, and its name. One mesh, one draw call.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { BEACH, DOCK } from './beachspots.js';

const OAK = [0xa67c4c, 0x9a7448, 0xb08853, 0x8f6b42], POST = 0x5b4631, WHITE = 0xf2ecdd, STEEL = 0xb9c0c4, STRIPES = [[0xd9603f, WHITE], [0x3f7fb0, WHITE], [0xe0a526, 0xf6e4b0], [0x1f8a70, 0xe5f0e4], [0xc65b7c, WHITE]];

export function drawBeach(world) {
  const S = BEACH.spot; if (!S) return null;
  const K = new Kit(91), bare = (x, z) => world.height(x, z, false), y0 = S.deck, [dx, dz] = S.at(S.dock, 0);
  K.in(dx - S.x, 0, dz - S.z, S.a, () => {
    const planks = (v0, v1, half, across) => { const n = Math.round((across ? half * 2 : v1 - v0) / 0.24), w = (across ? half * 2 : v1 - v0) / n; for (let i = 0; i < n; i++) { const a = (across ? -half : v0) + i * w; if (across) K.box(a + 0.012, -0.07, v0, a + w - 0.012, 0, v1, OAK[(i * 7) % 4], { skip: 'd' }); else K.box(-half, -0.07, a + 0.012, half, 0, a + w - 0.012, OAK[(i * 5) % 4], { skip: 'd' }); } };
    planks(S.from, S.out, DOCK.half); planks(S.out, S.out + DOCK.deep, DOCK.head, true);
    for (const u of [-1, 1]) K.box(u * (DOCK.half - 0.09) - 0.05, -0.24, S.from, u * (DOCK.half - 0.09) + 0.05, -0.07, S.out, POST, { skip: 'u' });
    K.box(-DOCK.head, -0.24, S.out, DOCK.head, -0.07, S.out + 0.1, POST, { skip: 'u' }); K.box(-DOCK.head, -0.24, S.out + DOCK.deep - 0.1, DOCK.head, -0.07, S.out + DOCK.deep, POST, { skip: 'u' });
    const legs = []; for (let v = S.bank + 0.6; v < S.out - 0.4; v += 2.6) legs.push([-DOCK.half, v, 0.12], [DOCK.half, v, 0.12]);
    for (const u of [-1, 1]) for (const v of [S.out + 0.1, S.out + DOCK.deep - 0.1]) legs.push([u * DOCK.head, v, 0.75]);
    for (const [u, v, up] of legs) K.lathe([[0.075, -2.6], [0.075, up], [0, up + 0.05]], 7, POST, u, 0, v);
    // The ladder off the end, its rails bent over the top; the ring on the corner post.
    for (const u of [-0.24, 0.24]) { K.rod([u, 0.75, S.out + DOCK.deep - 0.25], [u, 0.75, S.out + DOCK.deep + 0.1], 0.022, STEEL, 5, { snow: 0 }); K.rod([u, 0.75, S.out + DOCK.deep + 0.1], [u, -1.5, S.out + DOCK.deep + 0.14], 0.022, STEEL, 5, { snow: 0 }); K.rod([u, 0.75, S.out + DOCK.deep - 0.25], [u, 0, S.out + DOCK.deep - 0.25], 0.022, STEEL, 5, { snow: 0 }); }
    for (const y of [-0.2, -0.5, -0.8, -1.1]) K.rod([-0.24, y, S.out + DOCK.deep + 0.13], [0.24, y, S.out + DOCK.deep + 0.13], 0.02, STEEL, 5, { snow: 0 });
    K.in(DOCK.head, 0.42, S.out - 0.02, Math.PI, () => { const n = 12, R = 0.27, r = 0.055; for (let i = 0; i < n; i++) { const p = k => [Math.sin(k * Math.PI * 2 / n) * R, Math.cos(k * Math.PI * 2 / n) * R, 0.1]; K.rod(p(i), p(i + 1), r, i % 3 ? 0xe4572e : WHITE, 6, { snow: 0 }); } });
  });
  for (const t of S.things) K.in(t.x - S.x, t.y - y0, t.z - S.z, t.a, () => ({
    hut() {                                                                  // boards in stripes, a pitched roof, the door toward the water
      const low = t.foot - t.y - 0.1, f = Math.max(0.08, t.top - t.y + 0.06), n = 7, w = 1.8 / n;
      K.box(-0.98, low, -0.98, 0.98, f, 0.98, 0x8c7a62);
      for (let i = 0; i < n; i++) for (const [ry, door] of [[0, 1], [Math.PI / 2, 0], [Math.PI, 0], [-Math.PI / 2, 0]]) K.in(0, 0, 0, ry, () => { const a = -0.9 + i * w, gable = u => ry % Math.PI === 0 ? 2.55 - Math.abs(u) * 0.62 : 2; if (door && i > 1 && i < 5) return void K.face([[a, f + 1.75, 0.9], [a + w, f + 1.75, 0.9], [a + w, gable(a + w) + f - 0.05, 0.9], [a, gable(a) + f - 0.05, 0.9]], i % 2 ? WHITE : S.hut); K.face([[a, f, 0.9], [a + w, f, 0.9], [a + w, gable(a + w) + f - 0.05, 0.9], [a, gable(a) + f - 0.05, 0.9]], i % 2 ? WHITE : S.hut); });
      K.box(-0.39, f, 0.86, 0.39, f + 1.72, 0.885, 0x6f4f34, { skip: 'dblr' }); K.lathe([[0, -0.03], [0.035, 0], [0, 0.03]], 6, 0xd9b04a, 0.28, f + 0.9, 0.92);
      for (const e of [-1, 1]) K.face(e < 0 ? [[-1.12, 1.86 + f, 1.08], [0, 2.56 + f, 1.08], [0, 2.56 + f, -1.08], [-1.12, 1.86 + f, -1.08]] : [[0, 2.56 + f, 1.08], [1.12, 1.86 + f, 1.08], [1.12, 1.86 + f, -1.08], [0, 2.56 + f, -1.08]], 0x59605f);
      for (const e of [-1, 1]) K.face(e > 0 ? [[-1.12, 1.84 + f, 1.08], [0, 2.54 + f, 1.08], [0, 2.54 + f, -1.08], [-1.12, 1.84 + f, -1.08]].reverse() : [[0, 2.54 + f, 1.08], [1.12, 1.84 + f, 1.08], [1.12, 1.84 + f, -1.08], [0, 2.54 + f, -1.08]].reverse(), 0x4a5150, { snow: 0 });
      K.box(-0.35, low, 0.98, 0.35, f * 0.5, 1.3, 0x8c7a62);
    },
    chairs() {                                                               // two low slatted chairs, a little toward each other, a crate between with two bottles on it
      for (const e of [-1, 1]) K.in(e * 0.66, 0, 0, -e * 0.16, () => {
        const C = e < 0 ? S.hut : WHITE;
        for (let i = 0; i < 5; i++) { const x = -0.26 + i * 0.13; K.in(x, 0.24, -0.2, 0, () => K.box(-0.057, 0, -0.02, 0.057, 0.74 + (i % 4 ? 0.1 : 0) + (i === 2 ? 0.05 : 0), 0.015, C, { skip: '' }), -0.42); }
        for (let i = 0; i < 4; i++) K.box(-0.32, 0.27 + i * 0.022, -0.16 + i * 0.14, 0.32, 0.3 + i * 0.022, -0.04 + i * 0.14, C, { skip: '' });
        for (const u of [-0.37, 0.37]) { K.box(u - 0.07, 0.52, -0.36, u + 0.07, 0.55, 0.42, C, { skip: '' }); K.box(u - 0.025, -0.1, 0.32, u + 0.025, 0.52, 0.4, C); K.box(u - 0.025, -0.1, -0.34, u + 0.025, 0.52, -0.27, C); }
      });
      K.box(-0.14, -0.05, -0.05, 0.14, 0.3, 0.23, 0x9a7448); for (const [x, z, k] of [[-0.05, 0.06, 0x3c6e3f], [0.06, 0.12, 0x7a4a22]]) K.lathe([[0.03, 0.3], [0.03, 0.43], [0.012, 0.48], [0.012, 0.53], [0, 0.53]], 6, k, x, 0, z);
    },
    towel() {                                                                // laid over the ground as it falls; gone under the first snow
      const [a, b] = STRIPES[(t.n * 2 + S.title.length) % STRIPES.length], n = 7, turn = [0.12, -0.2, 0.3][t.n], s = Math.sin(t.a + turn), c = Math.cos(t.a + turn), g = (u, v) => [u, bare(t.x + s * v + c * u, t.z + c * v - s * u) - t.y + 0.035, v];
      K.fade = -9; K.in(0, 0, 0, turn, () => { for (let i = 0; i < n; i++) { const v0 = -0.85 + i * 1.7 / n, v1 = v0 + 1.7 / n; for (const [u0, u1] of [[-0.42, 0], [0, 0.42]]) K.face([g(u0, v1), g(u1, v1), g(u1, v0), g(u0, v0)], i % 2 ? b : a, { snow: 0 }); } if (t.n === 0) { const [, y] = g(0.25, -0.6); K.box(0.1, y, -0.72, 0.36, y + 0.035, -0.53, 0x2f5a8a); } if (t.n === 1) K.ball(0.17, 0.75, g(0.75, 0.3)[1] + 0.16, 0.3, 0xf0c33c, { n: 8 }); }); K.fade = 0;
    },
    line() {
      const g = u => bare(t.x + Math.cos(t.a) * u, t.z - Math.sin(t.a) * u) - t.y;
      for (const u of [-1.4, 1.4]) { K.lathe([[0.05, g(u) - 0.3], [0.045, 1.75], [0, 1.78]], 6, POST, u, 0, 0); }
      const y = u => 1.66 - 0.1 * (1 - (u / 1.4) ** 2); for (let i = 0; i < 6; i++) { const a = -1.4 + i * 2.8 / 6, b = a + 2.8 / 6; K.rod([a, y(a), 0], [b, y(b), 0], 0.008, 0xe5dcc4, 3, { snow: 0 }); }
      [[-0.85, 0.62, 1.0, 2], [0.02, 0.5, 0.75, 0], [0.8, 0.58, 0.95, 4]].forEach(([u, w, d, k]) => { const [a, b] = STRIPES[k], n = 5; for (let i = 0; i < n; i++) for (const e of [1, -1]) { const x0 = u - w / 2 + i * w / n, x1 = x0 + w / n, z = e * 0.012, p = [[x0, y(u) - d, z + 0.05], [x1, y(u) - d, z + 0.05], [x1, y(u) + 0.01, z], [x0, y(u) + 0.01, z]]; K.face(e > 0 ? p : p.reverse(), i % 2 ? b : a, { snow: 0 }); } });
    },
    sign() {                                                                 // its back to the water: read as you come down from the trail
      K.in(0, 0, 0, Math.PI, () => { for (const u of [-0.55, 0.55]) K.lathe([[0.045, -0.4], [0.04, 1.42], [0, 1.46]], 6, POST, u, 0, 0); K.box(-0.62, 0.86, -0.02, 0.62, 1.34, 0.025, S.hut, { skip: '' }); K.in(0, 1.1, 0.03, 0, () => K.sign(S.title, 1.16, 0.4, { bg: S.hut, fg: '#fff6e0' })); K.in(0, 1.1, -0.025, Math.PI, () => K.sign(S.title, 1.16, 0.4, { bg: S.hut, fg: '#fff6e0' })); });
    },
  })[t.k]());
  const mesh = K.finish(), group = new THREE.Group(); group.position.set(S.x, y0, S.z); group.add(mesh);
  return { group, mesh, x: S.x, z: S.z, far: 14 };
}
