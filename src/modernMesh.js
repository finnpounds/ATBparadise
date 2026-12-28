// What the buildings of modern.js look like (which says where they stand and how big everything in them is). Looks only, with publicMesh.js's Kit: a building is one mesh and one draw call, its rooms, windows,
// lamps and the green growing down it too. Three families:
//   concrete   cast in boards, streaked by the rain, with something growing on it: umbrellas, a waterworks
//   glass      posts and beams, upright siding, white globe lamps, one bright door, and no telling where the room stops and the garden starts
//   turf       stone and grass to the wind, glass to the garden
import * as THREE from 'three';
import { Kit, SKIN } from './publicMesh.js';
import { height } from './world.js';
import { KIND, UMBRELLAS, WORKS, CRESCENT } from './modern.js';

const { ASHLAR, BOARDS, BRICK, GRIT, PAVER, SHINGLE, FORM, LEDGE } = SKIN, PI = Math.PI, TAU = PI * 2;
const CEMENT = 0xb9b3a7, SHADE = 0x8f8a80, SLAB = 0xc4beb1, DARK = 0x2d2b28, IVY = [0x4f7a3c, 0x5f8c46, 0x3f6a38, 0x6f9a4c], WARM = [1, 0.72, 0.4], SOFT = [0.34, 0.2, 0.085], GLOBE = [1, 0.86, 0.62];
const BOOKS = [0xb8432f, 0x2f5d7c, 0xd2a13c, 0x3f7f5a, 0x6b4a7a, 0xe6dcc2, 0x8a3b4a, 0x2f3b45], TEAK = 0x9a6236, REDWOOD = 0x8c4a30, CREAM = 0xe9dcc0, STONE = 0xa9967c, CHEROKEE = 0x8a2f22, COPPER = 0x6d8f80;
const rgb = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }, lit = (hex, k = 1.7) => rgb(hex).map(v => v * k);      // a room is drawn at half its colour by day (Kit.room), and these are open to the day
const all = { skip: '' }, solid = (K, x0, x1, z0, z1, y0, y1, color, o) => K.box(x0, y0, z0, x1, y1, z1, color, { skip: '', ...o });

// ---- Shared pieces ----
// Ivy over an edge from [x0, y, z0] to [x1, y, z1], hanging out on the side to the right of the way it runs: tongues of leaf, no two as long.
function ivy(K, [x0, z0], [x1, z1], y, drop, thick = 1) {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, r = K.rand, a = Math.atan2(-uz, ux);
  K.in(x0, y, z0, a, () => { for (let u = 0; u < L - 0.1;) {
    const w = 0.15 + r() * 0.2, d = drop * (0.2 + 0.8 * r() ** 1.6), e = Math.min(L, u + w), m = (u + e) / 2, c = IVY[r() * 4 | 0];
    if (r() < thick) {
      const out = 0.1 + r() * 0.12;
      K.face([[u, 0.1, 0.02], [u + w * 0.12, -d * 0.55, out], [e - w * 0.1, -d * 0.6, out], [e, 0.1, 0.02]], c); K.face([[u + w * 0.12, -d * 0.55, out], [m, -d, out * 0.6], [e - w * 0.1, -d * 0.6, out]], IVY[(r() * 4) | 0]);
      if (r() < 0.4) K.bush(0.15 + r() * 0.15, m, 0.1, -0.08, c);
    }
    u = e - 0.04;
  } });
}
const hedge = (K, x0, x1, z, y, size = 0.3, flowers) => { for (let x = x0; x <= x1; x += size * 1.35) { K.bush(size * (0.8 + K.rand() * 0.5), x, y + size * 0.35, z + (K.rand() - 0.5) * 0.12, IVY[(K.rand() * 4) | 0]); if (flowers && K.rand() < 0.5) K.bloom(0.07, x + 0.1, y + size * 0.95, z + 0.08, flowers, { n: 5 }); } };
const lamp = (K, r, x, y, z, color = 0xfff6e2) => K.lamp(GLOBE, () => K.ball(r, x, y, z, color, { n: 8 }));
const globe = (K, r, x, y, z, up) => { K.rod([x, y + r, z], [x, y + up, z], 0.012, DARK, 3, { snow: 0 }); lamp(K, r, x, y, z); };
// A sheet of glass w by h, facing +z, its foot's middle at the frame's origin. room: what is behind it, drawn from near by.
function glass(K, id, w, h, o = {}) {
  const a = w / 2, low = rgb(0x3b4c53), sky = rgb(o.tint ?? 0x8aa6b0);
  K.pane(id, [0, h / 2, 0, w, h], () => K.face([[-a, 0, 0], [a, 0, 0], [a, h, 0], [-a, h, 0]], low, { cols: [low, low, sky, sky].map(c => c.map((v, i) => v / low[i])), ws: [0.7, 0.7, 1.05, 1.05] }), { shop: o.shop ?? w > 1.5, room: o.room, day: o.day });
  if (o.bars) { const n = o.bars, e = o.thick ?? 0.05; for (let i = 0; i <= n; i++) { const x = -a + w * i / n; solid(K, x - e / 2, x + e / 2, -0.03, 0.05, 0, h, o.frame ?? DARK, { snow: 0 }); } solid(K, -a, a, -0.03, 0.05, 0, e, o.frame ?? DARK); solid(K, -a, a, -0.03, 0.05, h - e, h, o.frame ?? DARK); }
}
// Books on a wall facing +z, w by h, standing out d.
function books(K, w, h, d, wood = TEAK) {
  const n = Math.max(1, Math.round(h / 0.42)), r = K.rand; K.face([[-w / 2, 0, 0.02], [w / 2, 0, 0.02], [w / 2, h, 0.02], [-w / 2, h, 0.02]], lit(0x4a3323), { tex: 0 });
  for (let i = 0; i <= n; i++) solid(K, -w / 2, w / 2, 0, d, h * i / n - 0.02, h * i / n + 0.02, lit(wood, 1.4), { tex: 0 });
  for (let i = 0; i < n; i++) for (let x = -w / 2 + 0.04; x < w / 2 - 0.1;) { const t = 0.09 + r() * 0.2, e = Math.min(w / 2 - 0.03, x + t), y = h * i / n + 0.02; if (r() > 0.12) K.face([[x, y, d * 0.85], [e, y, d * 0.85], [e, y + 0.24 + r() * 0.1, d * 0.85], [x, y + 0.24 + r() * 0.1, d * 0.85]], lit(BOOKS[r() * 8 | 0], 1.5), { tex: 0 }); x = e + 0.012; }
}
const benchSlab = (K, x0, x1, z0, z1, y = 0) => { solid(K, x0, x1, z0, z1, y + 0.16, y + 0.45, SLAB, { tex: GRIT }); solid(K, x0 + 0.15, x1 - 0.15, z0 + 0.1, z1 - 0.1, y, y + 0.16, SHADE, { snow: 0 }); };
// The ways up onto a floor: broad steps, worked out by modern.js from the ground that is there.
function stairs(K, M, color, tex) {
  for (const w of M.ways) if (w.drop > 0.1) K.in(w.u, 0, w.v, Math.atan2(w.ou, w.ov), () => { const n = Math.max(1, Math.round(w.drop / 0.15)); for (let i = 0; i < n; i++) { const z0 = w.L * i / n, y = -w.drop * (i + 0.5) / n; solid(K, -w.w / 2, w.w / 2, z0 - 0.02, w.L * (i + 1) / n, -w.drop - 0.5, y, color, { tex, skip: 'db', top: GRIT }); } });
}
// The floor a building stands on, and what is seen of it where the ground falls away.
const plinth = (K, M, x0, x1, z0, z1, color, tex, top, topTex) => { const y = M.foot - M.y - 0.4; K.box(x0, y, z0, x1, 0, z1, color, { skip: 'du', tex }); K.face([[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], top, { tex: topTex }); };
const urn = (K, x, y, z, s = 1, flowers = 0xd9604c) => { K.lathe([[0.2 * s, 0], [0.16 * s, 0.12 * s], [0.5 * s, 0.32 * s], [0.62 * s, 0.4 * s], [0.62 * s, 0.5 * s], [0, 0.46 * s]], 12, CREAM, x, y, z); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; K.bush(0.2 * s, x + Math.sin(a) * 0.3 * s, y + 0.55 * s, z + Math.cos(a) * 0.3 * s, IVY[i % 4]); K.bloom(0.07 * s, x + Math.sin(a) * 0.38 * s, y + 0.7 * s, z + Math.cos(a) * 0.38 * s, flowers, { n: 5 }); } };
// A small tree, kept: a bent stem and a few clouds of leaf.
function kept(K, x, y, z, s = 1, leaf = 0) {
  K.rod([x, y, z], [x + 0.16 * s, y + 0.8 * s, z], 0.07 * s, 0x5d4632, 6); K.rod([x + 0.16 * s, y + 0.75 * s, z], [x - 0.12 * s, y + 1.6 * s, z + 0.1 * s], 0.055 * s, 0x5d4632, 5); K.rod([x + 0.1 * s, y + 1 * s, z], [x + 0.62 * s, y + 1.55 * s, z - 0.15 * s], 0.04 * s, 0x5d4632, 4);
  for (const [a, b, c, r] of [[-0.2, 1.85, 0.1, 0.62], [0.68, 1.68, -0.18, 0.46], [0.2, 2.15, -0.1, 0.5], [-0.55, 1.55, 0.25, 0.36]]) K.lathe([[0, -0.45], [0.8, -0.3], [1, 0.05], [0.7, 0.5], [0, 0.72]].map(([p, q]) => [p * r * s, q * r * s]), 8, IVY[(leaf + (r * 10 | 0)) % 4], x + a * s, y + b * s, z + c * s, { turn: r });
}

// Where the way to a house leaves the trail: a letterbox, its flag up or down.
function gatepost(K, M) {
  const [x, z] = M.lane, [x1, z1] = M.lane.slice(2), s = Math.sin(M.a), c = Math.cos(M.a), l = Math.hypot(x1 - x, z1 - z) || 1, ox = (x1 - x) / l, oz = (z1 - z) / l, X = x + ox * 1.9 + oz * 1.5 - M.x, Z = z + oz * 1.9 - ox * 1.5 - M.z, y = height(X + M.x, Z + M.z, false) - M.y, col = [0xc8553d, 0x3f7f8a, 0xe3b23c, 0x4f6f4a][(M.n + (M.x & 3)) & 3];
  K.in(c * X - s * Z, y, s * X + c * Z, Math.atan2(-ox, -oz) - M.a, () => { solid(K, -0.05, 0.05, -0.05, 0.05, -0.3, 1.02, 0x7a5a3c); solid(K, -0.12, 0.12, -0.26, 0.26, 1.02, 1.2, col); K.in(0, 1.2, -0.26, 0, () => K.lathe([[0, 0], [0.12, 0], [0.12, 0.52], [0, 0.52]], 10, col), PI / 2); solid(K, 0.12, 0.14, -0.05, 0.14, 1.2, 1.24, 0xe8dcc0); });
}

// ---- The buildings ----
const BUILD = {

  umbrellas(K, M) {
    const low = M.foot - M.y - 0.4;
    UMBRELLAS.forEach(([u, v, rim, R], k) => K.in(u, 0, v, [0.12, -0.2, 0.4][k], () => {
      const N = 6, neck = rim - 1.25, top = (x, z) => { const a = Math.abs(x) / R, b = Math.abs(z) / R; return neck + 1.25 * (1 - (1 - a) * (1 - b)); };
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x0 = sx * R * i / N, x1 = sx * R * (i + 1) / N, z0 = sz * R * j / N, z1 = sz * R * (j + 1) / N, q = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], P = (l, d) => l.map(([x, z]) => [x, top(x, z) - d, z]), up = sx * sz > 0 ? q : [...q].reverse();
        K.face(P(up, 0), SLAB, { tex: 0 });
        const near = Math.max(0, 1 - Math.hypot(x0 + x1, z0 + z1) / 2 / R), face = () => K.face(P([...up].reverse(), 0.1 + 0.16 * near), 0xa8a296, { snow: 0 }); K.lamp([0.6, 0.36, 0.15].map(c => c * (0.1 + 0.9 * near ** 1.5)), face);
      }
      for (const [x0, z0, x1, z1] of [[-R, R, R, R], [R, R, R, -R], [R, -R, -R, -R], [-R, -R, -R, R]]) K.face([[x0, rim - 0.1, z0], [x1, rim - 0.1, z1], [x1, rim, z1], [x0, rim, z0]], SLAB);
      K.in(0, 0, 0, PI / 4, () => K.lathe([[0.34, low], [0.26, 0.5], [0.22, neck * 0.65], [0.42, neck - 0.12], [0.85, neck + 0.2]], 4, CEMENT, 0, 0, 0, { tex: FORM }));
      for (const [x0, x1, z0, z1] of [[-0.95, 0.95, 0.5, 0.95], [-0.95, 0.95, -0.95, -0.5], [0.5, 0.95, -0.5, 0.5], [-0.95, -0.5, -0.5, 0.5]]) solid(K, x0, x1, z0, z1, 0.2, 0.45, SLAB, { tex: GRIT }); solid(K, -0.8, 0.8, -0.8, 0.8, low, 0.2, SHADE, { skip: 'd' });
      if (k !== 0) ivy(K, [-R, R], [R * 0.4, R], rim, 1.2, 0.8); if (k !== 2) ivy(K, [R, R], [R, -R * 0.2], rim, 0.8, 0.6); hedge(K, -R * 0.4, R * 0.4, 0, neck + 0.55, 0.24);
    }));
  },

  atrium(K, M) {
    const [side, door, seat] = [[0x7d8a7c, 0xe0702c, 0xd9a441], [0x8c5238, 0x2f8a86, 0xc8553d], [0x4f5f63, 0xe8b23a, 0xd9772f], [0xb8a27c, 0xc8402f, 0x3f7f8a]][M.n % 4], H = 2.62, top = 3.9, BEAM = 0x4a2f20, DECK = 0xb98a56, ROOF = 0xe8e2d2, pitch = x => top - (top - H) * Math.abs(x) / 3.4;
    plinth(K, M, -8.2, 8.2, -9.8, 7, 0xb9b0a0, GRIT, 0xc9bfae, ASHLAR); stairs(K, M, 0xc9bfae, GRIT);
    const board = (x0, x1, z0, z1, y0, y1, o) => solid(K, x0, x1, z0, z1, y0, y1, side, { tex: BOARDS, ...o });
    // The street side: plain boards, a bright door standing open, a light over it, and the gable's glass above.
    board(-3.4, -0.95, 6.2, 6.4, 0, H); board(0.95, 3.4, 6.2, 6.4, 0, H); solid(K, -3.4, 3.4, 6.18, 6.42, H - 0.18, H, BEAM); K.in(0.95, 0, 6.35, -1.25, () => { solid(K, 0, 1.15, -0.03, 0.03, 0.03, 2.4, door); K.ball(0.05, 1.0, 1.1, 0.07, 0xc9a24a, { n: 6 }); });
    for (const s of [-1, 1]) K.in(0, H, 6.3, 0, () => { const q = [[s * 0.06, 0.02, 0], [s * 3.3, 0.02, 0], [s * 0.06, top - H - 0.05, 0]]; K.pane(`g${s}`, [s, 0.5, 0, 3, 1], () => K.face(s > 0 ? q : q.reverse(), 0x7f9aa4)); }); globe(K, 0.17, -0.95 - 0.55, 2.02, 6.72, 0.62);
    K.in(1.75, 1.75, 6.43, 0, () => K.sign(String(1950 + M.n * 7 + 4), 0.72, 0.26, { bg: side, fg: '#f3ead6', font: 'Futura, "Century Gothic", sans-serif', line: false }));
    // Beams: the ridge, and one every eight feet right out past the walls and over the court, which has no roof at all.
    solid(K, -0.07, 0.07, -8.4, 7.5, top - 0.3, top, BEAM); for (const z of [6.3, 3.9, 0.55, -1.8, -4.2, -6.45]) for (const s of [-1, 1]) K.slab(s > 0 ? [[0, top - 0.26], [3.6, H - 0.2], [3.6, H], [0, top]] : [[-3.6, H - 0.2], [0, top - 0.26], [0, top], [-3.6, H]], z - 0.05, z + 0.05, BEAM, { snow: 0 });
    const roof = (z0, z1) => { for (const s of [-1, 1]) { const q = [[0, top + 0.14, z1], [s * 4, H - 0.08, z1], [s * 4, H - 0.08, z0], [0, top + 0.14, z0]], u = q.map(([x, y, z]) => [x, y - 0.13, z]); K.face(s > 0 ? q : [...q].reverse(), ROOF, { tex: GRIT }); K.lamp(SOFT, () => K.face(s > 0 ? [...u].reverse() : u, DECK, { snow: 0 })); for (const z of [z0, z1]) { const e = [[0, top + 0.01, z], [s * 4, H - 0.21, z], [s * 4, H - 0.08, z], [0, top + 0.14, z]]; K.face(s > 0 === (z === z1) ? e : e.reverse(), BEAM, { snow: 0 }); } } };
    roof(-8, 0.95); roof(5.5, 7.5);
    const flat = (x0, x1, z0, z1, y = H) => { solid(K, x0, x1, z0, z1, y, y + 0.22, 0xefe9da, { skip: 'du' }); K.face([[x0, y + 0.22, z1], [x1, y + 0.22, z1], [x1, y + 0.22, z0], [x0, y + 0.22, z0]], ROOF, { tex: GRIT }); K.lamp(SOFT, () => K.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], DECK, { snow: 0 })); };
    flat(3.4, 8.7, -7.6, 7.3, H - 0.2); flat(-8.7, -3.4, -7.6, 7.3, H - 0.2);
    // The bedrooms, to the right: a slot of window high in the front, tall ones to the court and the garden.
    board(3.4, 8, -6.5, 6.4, 0, H - 0.2, { skip: 'dul' }); K.in(5.8, 1.55, 6.42, 0, () => glass(K, 'bf', 3.4, 0.55, { bars: 4 })); K.in(5.7, 0.05, -6.52, PI, () => glass(K, 'bb', 3.6, 2.25, { bars: 3 })); K.in(8.02, 1.4, 1, PI / 2, () => glass(K, 'bs', 4, 0.8, { bars: 4 }));
    K.face([[3.4, 0, 0.6], [3.4, 0, 6.2], [3.4, H, 6.2], [3.4, H, 0.6]], side, { tex: BOARDS }); K.in(3.38, 0.05, 3.4, -PI / 2, () => glass(K, 'bc', 3.6, 2.2, { bars: 3 }));
    // The carport: a bike on the wall, a longboard leaning, and the kitchen behind.
    board(-8, -3.4, -6.5, 1.4, 0, H - 0.2, { skip: 'dur' }); board(-3.5, -3.3, 1.4, 6.4, 0, H); board(-7.95, -7.8, 1.4, 6.4, 0, 1.7); for (const x of [-7.87, -3.45]) solid(K, x - 0.07, x + 0.07, 7.0, 7.14, 0, H - 0.2, BEAM); K.in(-8.02, 1.35, -3, -PI / 2, () => glass(K, 'ks', 3.2, 0.85, { bars: 4 })); K.in(-5.7, 0.05, -6.52, PI, () => glass(K, 'kb', 3.4, 2.25, { bars: 3 }));
    K.sheltered(() => { solid(K, -7.4, -6.9, 2.2, 4.4, 0, 0.95, TEAK, { tex: BOARDS }); K.in(-5.7, 1.05, 1.52, 0, () => { for (const s of [-1, 1]) { K.in(s * 0.52, 0.33, 0, PI / 2, () => K.lathe([[0.31, -0.02], [0.345, -0.02], [0.345, 0.02], [0.31, 0.02], [0.31, -0.02]], 14, 0x26241f), 0, PI / 2); } for (const [p, q] of [[[-0.52, 0.33], [-0.1, 0.3]], [[-0.1, 0.3], [0.38, 0.72]], [[-0.24, 0.78], [0.38, 0.8]], [[-0.1, 0.3], [-0.26, 0.88]], [[-0.52, 0.33], [-0.22, 0.74]], [[0.52, 0.33], [0.38, 0.86]]]) K.rod([...p, 0.02], [...q, 0.02], 0.018, door, 4); solid(K, -0.38, -0.14, -0.04, 0.08, 0.88, 0.92, DARK); K.rod([0.36, 0.92, -0.2], [0.36, 0.92, 0.22], 0.014, 0xaab0b2, 4); });
      K.in(-3.62, 0, 4.4, PI / 2, () => K.box(-0.13, 0, 0, 0.13, 1.05, 0.03, 0xe8d0a4, all), 0, 0.1); K.lathe([[0, 0], [0.1, 0], [0.1, 0.02], [0, 0.02]], 8, 0xe58a2f, -7.15, 0.97, 3.9); });
    // The court: a tree in a bed of pebbles, stepping stones, a globe hung from a beam.
    solid(K, 1.6, 3, 2.2, 4.6, 0, 0.42, CEMENT, { tex: FORM }); kept(K, 2.2, 0.35, 3.4, 1.3, 1); hedge(K, 1.85, 2.8, 4.25, 0.4, 0.22, 0xe0567a); hedge(K, 1.85, 2.8, 2.5, 0.4, 0.2); for (const [x, y, z, r] of [[-1.9, 2.05, 2.6, 0.2], [-2.5, 1.7, 3.3, 0.14]]) globe(K, r, x, y, z, 1.1); for (let i = 0; i < 5; i++) K.lathe([[0.3 + (i % 2) * 0.1, 0], [0.24, 0.16], [0, 0.2]], 7, [0x8f8a80, 0x7d776c, 0xa39c8e][i % 3], -2.9 + (i % 2) * 0.35, 0, 1.6 + i * 0.95, { turn: i * 0.3 });
    // The living room, open from the court to the garden: a fire, a long couch, a rug, a kitchen counter, a picture, and globes at three heights.
    K.room('live', [[-0.6, 2.7, -1.4, 6, 0.8], [0.9, 2.9, -3.6, 6, 0.8], [2.8, 0.7, -3.4, 4, 0.7]], () => {
      const o = { tex: 0 }, W = 3.38, z0 = -6.42, z1 = 0.55; K.face([[-W, 0.025, z1], [W, 0.025, z1], [W, 0.025, z0], [-W, 0.025, z0]], lit(0x9c5a34, 1.3), { tex: PAVER });
      for (const s of [-1, 1]) { const q = [[s * W, 0, z0], [s * W, 0, z1], [s * W, H, z1], [s * W, H, z0]]; K.face(s < 0 ? q : q.reverse(), lit(s < 0 ? REDWOOD : 0xe9e0cc, 1.6), { tex: s < 0 ? BOARDS : 0 }); const c = [[0, top - 0.02, z0], [s * W, H - 0.02, z0], [s * W, H - 0.02, z1], [0, top - 0.02, z1]]; K.face(s > 0 ? c : c.reverse(), lit(DECK, 1.5), { tex: 0 }); }
      solid(K, -3.2, -2.3, -4.8, -2, 0.1, 0.42, lit(seat), o); solid(K, -3.32, -3.05, -4.8, -2, 0.42, 0.85, lit(seat, 1.5), o); for (const z of [-4.4, -2.4]) solid(K, -3.02, -2.86, z - 0.2, z + 0.2, 0.45, 0.8, lit(0xf0ece0), o);
      K.lathe([[0, 0.035], [1.5, 0.035], [1.5, 0.03]].map(([r, h]) => [r, h]), 18, lit(0xe9dcc0), -0.9, 0, -3.4, o); K.lathe([[0, 0.04], [0.95, 0.04]], 18, lit(door, 1.4), -0.9, 0, -3.4, o); K.lathe([[0.05, 0], [0.05, 0.36], [0.5, 0.37], [0.5, 0.41], [0, 0.41]], 14, lit(TEAK), -1.55, 0, -3.4, o);
      solid(K, 2.9, W, -4.6, -2.2, 0, 3, lit(0xa85a3e, 1.5), { tex: BRICK }); K.good = 2; solid(K, 2.86, 2.9, -3.9, -2.9, 0.35, 1, [1.7, 0.55, 0.12], o); K.good = 1; solid(K, 2.7, 3.2, -4.3, -2.5, 0.2, 0.32, lit(CEMENT), o); K.in(W - 0.03, 0.9, -1.1, -PI / 2, () => { K.face([[-0.8, 0, 0], [0.8, 0, 0], [0.8, 1.1, 0], [-0.8, 1.1, 0]], lit(0xefe6d0), o); for (const [x, y, r, c] of [[-0.3, 0.6, 0.34, seat], [0.25, 0.45, 0.26, door], [0.3, 0.85, 0.14, 0x2f5d7c]]) K.face(Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * TAU / 12), y + r * Math.sin(i * TAU / 12), 0.01 + r * 0.01]), lit(c), o); });
      K.in(-W + 0.02, 1.2, -0.6, PI / 2, () => books(K, 1.6, 1.2, 0.26)); K.good = 2; for (const [x, y, z, r] of [[-1.7, 2.1, -1.4, 0.2], [-2, 1.75, -1.7, 0.14], [1.6, 2.2, -5.3, 0.22]]) { K.ball(r, x, y, z, [1.5, 0.95, 0.42], { n: 8, tex: 0 }); K.rod([x, y + r, z], [x, pitch(x), z], 0.01, lit(DARK), 3, o); } K.good = 1;
    });
    for (const [z, ry, in0] of [[0.56, 0, 1.25], [-6.44, PI, 1.7]]) for (const s of [-1, 1]) K.in(s * (3.4 + in0) / 2, 0.03, z, ry, () => glass(K, `l${z > 0 ? 'c' : 'g'}${s}`, 3.4 - in0, H - 0.2, { room: 'live', bars: 2, frame: BEAM }));
    // Out of the back: two low chairs, a bowl for a fire, grasses.
    solid(K, -4.4, -3.2, -9.1, -8.3, 0.2, 0.42, TEAK); K.in(-3.8, 0.42, -8.32, 0, () => solid(K, -0.6, 0.6, -0.04, 0.04, 0, 0.45, TEAK), 0.2); solid(K, -4.35, -3.25, -9.05, -8.4, 0.42, 0.5, seat); K.lathe([[0.2, 0], [0.55, 0.3], [0.5, 0.32], [0, 0.2]], 12, DARK, 5.2, 0, -8.6);
    for (let i = 0; i < 7; i++) { const x = -7.8 + i * 0.33, z = -9.3 + (i % 3) * 0.3; for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i; K.face([[x - 0.02, 0, z], [x + 0.02, 0, z], [x + Math.sin(a) * 0.3, 0.9 + 0.2 * (j % 2), z + Math.cos(a) * 0.3]], [0xb9a45c, 0x9aa05a][j % 2]); } }
  },

  butterfly(K, M) {
    const [side, door, block] = [[0xe9dfca, 0x2f9a94, 0xf0e9d8], [0x6f7f6a, 0xe58a2f, 0xe9dfca], [0xc98a6a, 0x3f6f9a, 0xf3e6d6]][M.n % 3], BEAM = 0x3f2c20, DECK = 0xb98a56, W = 6.4, z0 = -4.4, z1 = 1.6, V = 2.45, up = 3.75, high = x => V + (up - V) * Math.abs(x + 0.2) / (x < -0.2 ? 6.2 : 6.6);
    plinth(K, M, -7.4, 7.4, -5.6, 7, 0xb9b0a0, GRIT, 0xd2c8b6, ASHLAR); stairs(K, M, 0xd2c8b6, GRIT);
    // The roof: two wings up from a valley, thin at the edge.
    for (const s of [-1, 1]) { const X = s < 0 ? -7.7 : 7.7, a = [-0.2, V], b = [X, high(X)], f = z1 + 1.7, g = z0 - 1.1, q = d => [[a[0], a[1] + d, f], [b[0], b[1] + d, f], [b[0], b[1] + d, g], [a[0], a[1] + d, g]]; K.face(s > 0 ? q(0.2) : q(0.2).reverse(), 0xf0ebdf, { tex: GRIT }); K.lamp(SOFT, () => K.face(s > 0 ? q(0).reverse() : q(0), DECK, { snow: 0 })); for (const z of [f, g]) { const e = [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1] + 0.2, z], [a[0], a[1] + 0.2, z]]; K.face(s > 0 === (z === f) ? e : e.reverse(), 0xf6f1e4, { snow: 0 }); } const e = [[b[0], b[1], f], [b[0], b[1], g], [b[0], b[1] + 0.2, g], [b[0], b[1] + 0.2, f]]; K.face(s > 0 ? e : e.reverse(), 0xf6f1e4, { snow: 0 });
      for (const z of [f - 0.5, -1.4, g + 0.5]) K.slab(s > 0 ? [[a[0], a[1] - 0.2], [b[0] - 0.2, b[1] - 0.2], [b[0] - 0.2, b[1]], a] : [[b[0] + 0.2, b[1] - 0.2], [a[0], a[1] - 0.2], a, [b[0] + 0.2, b[1]]], z - 0.05, z + 0.05, BEAM, { snow: 0 }); }
    for (const [x, z] of [[-7, z1 + 1.2], [6.9, z1 + 1.2], [2.9, z1 + 1.2], [-0.2, z1 + 1.2]]) solid(K, x - 0.05, x + 0.05, z - 0.05, z + 0.05, 0, high(x) - 0.1, BEAM);
    // The closed half: boards, a turquoise door, glass under the roof.
    const part = (x0, x1, z, ry) => K.in(0, 0, z, ry, () => { const e = ry ? -1 : 1, L = [x0 * e, x1 * e].sort((p, q) => p - q); K.face([[L[0], 0, 0], [L[1], 0, 0], [L[1], 2.25, 0], [L[0], 2.25, 0]], side, { tex: BOARDS }); K.pane(`t${x0}${ry}`, [(L[0] + L[1]) / 2, 2.6, 0, L[1] - L[0], 0.6], () => K.face([[L[0], 2.25, 0], [L[1], 2.25, 0], [L[1], high(L[1] * e), 0], [L[0], high(L[0] * e), 0]], 0x7f9aa4)); });
    part(-W, -0.2, z1, 0); part(-W, -0.2, z0, PI); part(-0.2, W, z0, PI); for (const s of [-1, 1]) { const x = s * W, h = high(x), q = [[x, 0, z0], [x, 0, z1], [x, h, z1], [x, h, z0]]; K.face(s > 0 ? [...q].reverse() : q, side, { tex: BOARDS }); }
    K.in(-1.3, 0, z1 + 0.04, 0, () => { solid(K, -0.5, 0.5, 0, 0.05, 0, 2.1, door); K.lamp(GLOBE, () => K.lathe([[0, 0], [0.13, 0]], 10, 0xfff1d4, 0, 0, 0)); K.ball(0.05, 0.36, 1.05, 0.09, 0xc9a24a, { n: 6 }); }); K.in(-4.2, 1.1, z1 + 0.02, 0, () => glass(K, 'f', 3, 0.9, { bars: 4 })); K.in(-W - 0.02, 0.9, -1.4, -PI / 2, () => glass(K, 's', 3.2, 1.3, { bars: 3 })); globe(K, 0.18, -2.35, 1.95, z1 + 1, 0.62);
    // The open half: a room with no front.
    K.room('live', [[3.2, 2.7, -1.2, 6, 1], [1, 2.3, -2.6, 4, 0.8]], () => {
      const o = { tex: 0 }; K.face([[-0.2, 0.025, z1], [W, 0.025, z1], [W, 0.025, z0], [-0.2, 0.025, z0]], lit(0xcbb58e, 1.3), { tex: BOARDS }); K.face([[-0.2, 0, z0 + 0.03], [W, 0, z0 + 0.03], [W, high(W), z0 + 0.03], [-0.2, V, z0 + 0.03]], lit(0xefe6d2), o); K.face([[-0.18, 0, z1], [-0.18, 0, z0], [-0.18, V, z0], [-0.18, V, z1]], lit(REDWOOD, 1.6), { tex: BOARDS }); K.face([[W - 0.03, 0, z0], [W - 0.03, 0, z1], [W - 0.03, high(W), z1], [W - 0.03, high(W), z0]], lit(0xefe6d2), o);
      K.face([[-0.2, V - 0.02, z0], [W, high(W) - 0.02, z0], [W, high(W) - 0.02, z1], [-0.2, V - 0.02, z1]], lit(DECK, 1.4), o);
      solid(K, 3.4, 5.6, -4.2, -3.3, 0.12, 0.42, lit(door, 1.5), o); solid(K, 3.4, 5.6, -4.3, -4.05, 0.42, 0.85, lit(door, 1.3), o); solid(K, 0, 0.7, -3.6, -1, 0, 0.92, lit(0xf0ece0), o); solid(K, -0.05, 0.76, -3.7, -0.9, 0.92, 0.96, lit(TEAK), o); for (const z of [-3, -2.3, -1.6]) { K.rod([1.15, 0, z], [1.15, 0.62, z], 0.02, lit(DARK), 4, o); K.lathe([[0.17, 0.62], [0.17, 0.68], [0, 0.68]], 10, lit(0xe0a526), 1.15, 0, z, o); }
      K.lathe([[0, 0.035], [1.3, 0.035]], 18, lit(0xe0a526, 1.3), 4.4, 0, -1.8, o); K.lathe([[0.04, 0], [0.04, 0.38], [0.45, 0.4], [0, 0.42]], 14, lit(0xf0ece0), 4.4, 0, -1.9, o); K.in(2.6, 1.3, z0 + 0.06, 0, () => { K.face([[-0.6, 0, 0], [0.6, 0, 0], [0.6, 0.9, 0], [-0.6, 0.9, 0]], lit(0x2f5d7c), o); K.face([[-0.6, 0, 0.01], [0.6, 0, 0.01], [0.6, 0.3, 0.01], [-0.6, 0.42, 0.01]], lit(0xd9a441), o); K.lathe([[0, 0.02], [0.14, 0.02]], 12, lit(0xf0ece0), 0.2, 0.62, 0, o); });
      K.good = 2; for (const [x, y, z, r] of [[4.4, 2.05, -1.8, 0.24], [0.4, 1.9, -1.6, 0.13], [0.4, 1.9, -2.9, 0.13]]) { K.ball(r, x, y, z, [1.5, 0.95, 0.42], { n: 8, tex: 0 }); K.rod([x, y + r, z], [x, high(x), z], 0.01, lit(DARK), 3, o); } K.good = 1;
    });
    K.in(5, 0.03, z1 - 0.02, 0, () => glass(K, 'l', 2.7, 2.6, { room: 'live', bars: 2, frame: BEAM }));
    // A screen of pierced blocks, the pool, a chair by it, cactus and an agave.
    K.in(5.3, 0, 5.7, 0, () => { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const x = -1.6 + i * 0.4, y = j * 0.4, a = 0.2, b = 0.075; for (const [p, q, r, s] of [[-a, -a, a, -a + b], [-a, a - b, a, a], [-a, -a + b, -a + b, a - b], [a - b, -a + b, a, a - b]]) solid(K, x + p + 0.2, x + r + 0.2, -0.09, 0.09, y + q + 0.2, y + s + 0.2, block, { snow: 0 }); K.in(x + 0.2, y + 0.2, 0, 0, () => solid(K, -0.11, 0.11, -0.05, 0.05, -0.025, 0.025, block, { snow: 0 }), 0, PI / 4); } });
    const P = [-4, 4.5], ring = (r, y, i) => [P[0] + r * Math.sin(i * TAU / 24), y, P[1] + r * Math.cos(i * TAU / 24)]; K.lathe([[1.95, 0], [1.95, 0.35], [1.62, 0.35], [1.62, 0.2]], 24, 0xf3ead6, P[0], 0, P[1]); K.lamp([0.05, 0.3, 0.32], () => { for (let i = 0; i < 24; i++) K.face([[P[0], 0.24, P[1]], ring(1.63, 0.24, i), ring(1.63, 0.24, i + 1)], i % 3 ? 0x58b9c4 : 0x6cc8d0); });
    K.sheltered(() => {}); solid(K, -1.55, -0.8, 4.85, 5.55, 0.22, 0.38, TEAK); K.in(-0.85, 0.38, 5.2, PI / 2, () => solid(K, -0.35, 0.35, -0.05, 0.03, 0, 0.6, TEAK), -0.35);
    for (const [x, z, h] of [[1.2, 6.2, 1.5], [1.6, 6.5, 0.9], [-6.8, 6.4, 1.8]]) { K.lathe([[0.13, 0], [0.16, h * 0.5], [0.13, h - 0.1], [0, h]], 7, 0x5f8a5a, x, 0, z); if (h > 1.2) { K.rod([x, h * 0.45, z], [x + 0.32, h * 0.5, z], 0.08, 0x5f8a5a, 6); K.lathe([[0.08, 0], [0.09, 0.4], [0, 0.5]], 6, 0x5f8a5a, x + 0.32, h * 0.47, z); } } for (let j = 0; j < 9; j++) { const a = j * TAU / 9; K.face([[2.4 + Math.cos(a) * 0.06, 0, 6.2 - Math.sin(a) * 0.06], [2.4 - Math.cos(a) * 0.06, 0, 6.2 + Math.sin(a) * 0.06], [2.4 + Math.sin(a) * 0.5, 0.5, 6.2 + Math.cos(a) * 0.5]].map(p => p), 0x8fa88a); }
  },
  // The waterworks, or a library: the hill's own grass folded up on a slope of concrete you ride onto from the trail, all glass under its high end. A stream of water comes down one side of it in a groove.
  works(K, M) {
    const { w, z0, z1, h } = WORKS, a = w / 2, low = M.foot - M.y - 0.4, up = z => h * Math.min(1, (z1 - z) / (z1 - WORKS.crest)), t = 0.4, books_ = M.use === 'library', r = K.rand, in_ = a - 0.35;
    const P = (x, z, d = 0) => [x, up(z) + d, z], strip = (x0, x1, za, zb, color, o, d = 0) => K.face([P(x0, za, d), P(x1, za, d), P(x1, zb, d), P(x0, zb, d)], color, o);
    // The slope in lengths of 1.5 m: paving up the middle, a lawn each side of it, the groove on the right.
    for (let z = z1; z > WORKS.crest + 0.1; z -= 1.5) { const e = Math.max(WORKS.crest, z - 1.5); strip(-1.7, 1.7, z, e, SLAB, { tex: PAVER }); strip(-in_, -1.7, z, e, 0x6f9147, { tex: GRIT }); strip(1.7, 3.1, z, e, 0x759a4c, { tex: GRIT }); strip(3.1, in_, z, e, 0x5a9aa2, { snow: 0 }, 0.03); }
    K.face([[-in_, h, WORKS.crest], [in_, h, WORKS.crest], [in_, h, z0], [-in_, h, z0]], SLAB, { tex: PAVER });
    for (let i = 0; i < 26; i++) { const z = z1 - 1 - r() * 12.5, left = r() < 0.55, x = left ? -in_ + 0.2 + r() * 1.5 : 1.9 + r(); if (r() < 0.5) K.bush(0.14 + r() * 0.16, x, up(z) + 0.08, z, IVY[r() * 4 | 0]); else for (let k = 0; k < 3; k++) K.bloom(0.06, x + r() * 0.4 - 0.2, up(z) + 0.2, z + r() * 0.4 - 0.2, [0xf2efe6, 0xe8b64a, 0xd9604c, 0x9a7fc0][(i + (k > 1)) % 4], { n: 5 }); }
    // Its two sides, cast in boards, with a lip to stop you; and the ends.
    for (const s of [-1, 1]) K.in(s * (a - 0.16), 0, 0, -PI / 2, () => K.slab([[z1, low], [z1, 0.35], [WORKS.crest, h + 0.55], [z0, h + 0.55], [z0, low]].map(([z, y]) => [z, y]).reverse(), -0.16, 0.16, CEMENT, { tex: FORM }));
    solid(K, -a, a, z0, z0 + 0.3, h - t, h + 0.95, CEMENT, { tex: FORM }); solid(K, -a, a, z1 - 0.1, z1, low, 0, CEMENT, { tex: FORM, skip: 'u' }); stairs(K, M, SLAB, GRIT);
    // Water drawn on both sides of it as well: long ripples cast proud of the wall, closer together the higher they are. And what grows over the lip.
    for (const s of [-1, 1]) K.in(s * (a + 0.03), 0, 0, s * PI / 2, () => { for (let k = 0; k < 9; k++) { const y = z => 0.3 + 0.42 * k + 0.1 * Math.sin(z * 1.1 + k * 1.7) + 0.05 * Math.sin(z * 2.3 + k), fits = z => y(z) + 0.2 < up(z) + 0.4 && !(s < 0 && Math.abs(z - (z0 + 4.6)) < 2.9 && Math.abs(y(z) - h * 0.42) < 0.55); for (let z = z0 + 0.3; z < z1 - 0.6; z += 0.6) { const e = z + 0.6; if (!fits(z) || !fits(e)) continue; const q = [[-s * z, y(z)], [-s * e, y(e)]].sort((m, n) => m[0] - n[0]), [[x0, y0], [x1, y1]] = q; K.face([[x0, y0, 0], [x1, y1, 0], [x1, y1 + 0.11, 0], [x0, y0 + 0.11, 0]], 0xd3cbbb, { snow: 0 }); K.face([[x0, y0 + 0.11, 0], [x1, y1 + 0.11, 0], [x1, y1 + 0.11, -0.03], [x0, y0 + 0.11, -0.03]], SLAB); } } });
    ivy(K, [a, z0 + 0.2], [a, z0 + 2.8], h + 0.5, 1.9, 0.8); ivy(K, [-a, z0 + 1.9], [-a, z0 + 0.1], h + 0.5, 1.2, 0.7); ivy(K, [a - 1, z0], [-0.6, z0], h + 0.9, 1.1, 0.75);
    // The basin the groove runs down to, by the way in.
    K.lathe([[0.62, low], [0.66, 0.42], [0.5, 0.42], [0.48, 0.3], [0, 0.3]], 12, CEMENT, 3.5, 0, z1 + 0.55, { tex: GRIT }); K.lathe([[0.48, 0.34], [0, 0.34]], 12, 0x5fb0bf, 3.5, 0, z1 + 0.55, { snow: 0 });
    // Under the high end: glass from side to side, set back in the shade, and what is behind it.
    const H = h - t - 0.05; K.lamp(SOFT, () => K.face([[-in_, h - t, z0], [in_, h - t, z0], [in_, h - t, z0 + 3.4], [-in_, h - t, z0 + 3.4]], 0xcfc6b4, { snow: 0 }));
    K.in(0, 0, z0 + 0.9, PI, () => {
      const W = in_ * 2; glass(K, 'front', W, H, { bars: 7, frame: DARK, room: 'in', shop: true });
      K.room('in', [[-2, 2.6, -1.4, 5, 1], [2, 2.6, -1.4, 5, 1]], () => {
        const b = -4.2, x = W / 2; K.face([[-x, 0.02, b], [-x, 0.02, 0], [x, 0.02, 0], [x, 0.02, b]], 0x8a7358, {}); K.face([[-x, 0, b], [x, 0, b], [x, H, b], [-x, H, b]], 0xd8cdb8); K.face([[-x, 0, 0], [-x, 0, b], [-x, H, b], [-x, H, 0]], 0xd8cdb8); K.face([[x, 0, b], [x, 0, 0], [x, H, 0], [x, H, b]], 0xd8cdb8); K.face([[-x, H, 0], [-x, H, b], [x, H, b], [x, H, 0]], 0xcfc6b4);
        if (books_) { K.in(0, 0, b, 0, () => books(K, W - 0.4, H - 0.3, 0.3)); for (const q of [-2.2, 1.6]) { K.box(q - 0.9, 0.68, -2, q + 0.9, 0.75, -1.1, TEAK); for (const e of [-0.8, 0.8]) K.box(q + e - 0.04, 0, -1.6, q + e + 0.04, 0.68, -1.5, DARK); K.lathe([[0.16, 0.95], [0.05, 1.1], [0, 1.1]], 8, 0x3f7f5a, q, 0, -1.55); } }
        else {        // two pumps, green, each with its wheel, and the big pipe along the back
          for (const q of [-2.1, 1.7]) { K.box(q - 0.75, 0, -2.7, q + 0.75, 0.3, -1.3, 0x6d675e); K.in(q, 0.95, -2, PI / 2, () => K.lathe([[0, -0.75], [0.5, -0.72], [0.56, -0.2], [0.56, 0.3], [0.4, 0.6], [0, 0.62]], 10, 0x3f7a62), PI / 2); K.in(q, 0.95, -1.15, 0, () => { for (let i = 0; i < 12; i++) { const m = i * TAU / 12, n = (i + 1) * TAU / 12; K.rod([0.52 * Math.cos(m), 0.52 * Math.sin(m), 0], [0.52 * Math.cos(n), 0.52 * Math.sin(n), 0], 0.045, 0xc8553d, 4); if (i % 3 === 0) K.rod([0, 0, 0], [0.52 * Math.cos(m), 0.52 * Math.sin(m), 0], 0.03, 0xc8553d, 4); } }); K.rod([q, 1.4, -2.2], [q, 2.4, -3.6], 0.16, 0xd2a13c, 7); }
          K.rod([-x, 2.4, -3.6], [x, 2.4, -3.6], 0.26, 0xd2a13c, 9); for (const q of [-3.1, 0, 3.1]) K.box(q - 0.09, 2.08, -3.92, q + 0.09, 2.72, -3.3, 0x9a7428);
        }
      });
    });
    // Its name along the side, a bench at the top, lamps at your feet on the way up.
    K.in(-a - 0.005, h * 0.42, z0 + 4.6, -PI / 2, () => K.sign(books_ ? 'LIBRARY' : 'WATERWORKS', books_ ? 3.4 : 4.8, 0.75, { bg: 0x5b5750, fg: '#efe7d6', line: false, font: 'Helvetica, Arial, sans-serif', weight: 700 }));
    benchSlab(K, 1.2, 3.4, z0 + 2, z0 + 2.45, h); for (let z = z1 - 2; z > WORKS.crest; z -= 3) K.lamp(GLOBE, () => K.box(-in_ - 0.0, up(z) + 0.14, z - 0.16, -in_ + 0.03, up(z) + 0.24, z + 0.16, 0xfff0cf, { skip: 'l' }));
    kept(K, -2.9, h, z0 + 1.2, 1.1); K.lathe([[0.5, h], [0.56, h + 0.4], [0.4, h + 0.4], [0, h + 0.36]], 10, CEMENT, -2.8, 0, z0 + 1.2, { tex: GRIT });
  },

  // A house in a half ring with its back to the wind: rough stone and turf outside, glass and crooked posts inside, round a garden somebody works in. What they do is standing about in it (M.use).
  crescent(K, M) {
    const { mid, inn, out, turn, n } = CRESCENT, low = M.foot - M.y - 0.4, r = K.rand, da = 2 * turn / n, at = (q, a, y) => [q * Math.sin(a), y, mid - q * Math.cos(a)], [rock, door, turf] = [[0xa08f78, 0x3f6f8a, 0x6f8f45], [0x8d8a86, 0xc98a2e, 0x7d9a4a], [0xb59a7c, 0x7a4a6a, 0x66883f]][M.n % 3];
    const eave = 2.95, back = 1.5, ri = inn - 0.75, ro = out + 0.55, H = q => eave + (back - eave) * (q - ri) / (ro - ri), wood = 0x7a5a3c;
    plinth(K, M, -6.4, 6.4, -3.8, 6.4, rock, LEDGE, 0xb8a88c, GRIT); stairs(K, M, 0xb0a288, GRIT);
    for (let i = 0; i < n; i++) {
      const a = -turn + da * i, b = a + da, m = (a + b) / 2;
      // Stone at the back, a little proud and never quite even; turf over it, thick at the edge, with a sag in it.
      const h0 = H(out) + 0.05, s0 = 0.12 * r(); K.face([at(out + s0, b, low), at(out + s0, a, low), at(out - 0.12, a, h0), at(out - 0.12, b, h0)], rock, { tex: LEDGE });
      const mid_ = (ri + ro) / 2, sag = (q, e) => H(q) + 0.28 + (e % 2 ? 0.05 : 0); K.face([at(ri, a, sag(ri, i)), at(ri, b, sag(ri, i + 1)), at(mid_, b, sag(mid_, i + 1) + 0.12), at(mid_, a, sag(mid_, i) + 0.12)], turf, { tex: GRIT }); K.face([at(mid_, a, sag(mid_, i) + 0.12), at(mid_, b, sag(mid_, i + 1) + 0.12), at(ro, b, sag(ro, i + 1)), at(ro, a, sag(ro, i))], turf, { tex: GRIT });
      K.face([at(ri, a, H(ri)), at(ri, b, H(ri)), at(ri, b, sag(ri, i + 1)), at(ri, a, sag(ri, i))], wood, { tex: BOARDS, snow: 0 }); K.face([at(ro, b, H(ro) - 0.05), at(ro, a, H(ro) - 0.05), at(ro, a, sag(ro, i)), at(ro, b, sag(ro, i + 1))], 0x5d7440, { snow: 0 });
      K.lamp(SOFT, () => K.face([at(ri, b, H(ri)), at(ri, a, H(ri)), at(inn, a, H(inn)), at(inn, b, H(inn))], 0xc79a62, { snow: 0 })); K.face([at(out - 0.2, b, H(out)), at(out - 0.2, a, H(out)), at(ro, a, H(ro) - 0.05), at(ro, b, H(ro) - 0.05)], wood, { snow: 0 });
      for (let k = 0; k < 4; k++) { const q = ri + 0.4 + r() * (ro - ri - 0.6), e = a + r() * da, [x, , z] = at(q, e, 0), y = H(q) + 0.36; if (r() < 0.45) K.bush(0.12 + r() * 0.2, x, y, z, IVY[r() * 4 | 0]); else K.bloom(0.07, x, y + 0.12, z, [0xf2efe6, 0xe8b64a, 0xd97fa0, 0x9a7fc0][r() * 4 | 0], { n: 5 }); }
      // The garden side: a pole as it grew at every joint, glass between, a door, and one length of boards.
      const [px, , pz] = at(inn - 0.18, a, 0), [qx, , qz] = at(ri + 0.12, a, 0); K.rod([px + (r() - 0.5) * 0.12, 0, pz], [qx, H(ri), qz], 0.075 + r() * 0.03, 0x8a6a48, 6, { snow: 0 });
      const w = 2 * inn * Math.tan(da / 2), [gx, , gz] = at(inn, m, 0), F = -m, hh = H(inn) - 0.04;
      K.in(gx, 0, gz, F, () => {
        if (i === CRESCENT.door) { solid(K, -0.5, 0.5, -0.02, 0.05, 0, 2.1, door, { tex: BOARDS }); solid(K, 0.34, 0.4, 0.05, 0.1, 1, 1.1, 0xd2a13c); solid(K, -w / 2, -0.5, -0.02, 0.03, 0, hh, wood, { tex: BOARDS }); solid(K, 0.5, w / 2, -0.02, 0.03, 0, hh, wood, { tex: BOARDS }); solid(K, -0.5, 0.5, -0.02, 0.03, 2.1, hh, wood, { tex: BOARDS }); K.lamp(GLOBE, () => K.ball(0.1, 0.72, 2.05, 0.16, 0xfff2d6, { n: 7 })); }
        else if (i === n - 2) solid(K, -w / 2, w / 2, -0.02, 0.03, 0, hh, wood, { tex: BOARDS });
        else { solid(K, -w / 2, w / 2, -0.02, 0.05, 0, 0.45, rock, { tex: LEDGE }); K.in(0, 0.45, 0, 0, () => glass(K, `g${i}`, w, hh - 0.45, { bars: 2, frame: wood, thick: 0.06, room: i > 1 && i < n - 3 ? 'in' : undefined })); }
      });
    }
    // One long bent room: a bed of coals, a table, shelves of whatever they make, seen through the glass.
    K.room('in', [[...at(6.7, -0.7, 2), 5, 1], [...at(6.7, 0.5, 2), 5, 1]], () => {
      for (let i = 2; i < n - 3; i++) { const a = -turn + da * i, b = a + da; K.face([at(inn, a, 0.03), at(inn, b, 0.03), at(out - 0.4, b, 0.03), at(out - 0.4, a, 0.03)].reverse(), 0x9a6a42, { tex: BOARDS }); K.face([at(out - 0.4, a, 0), at(out - 0.4, b, 0), at(out - 0.4, b, H(out)), at(out - 0.4, a, H(out))], 0xe6d6b8); K.face([at(inn, b, H(inn) - 0.03), at(inn, a, H(inn) - 0.03), at(out - 0.4, a, H(out)), at(out - 0.4, b, H(out))], 0xc79a62, { tex: BOARDS });
        const [x, , z] = at(out - 0.62, (a + b) / 2, 0); K.in(x, 0, z, -(a + b) / 2, () => { for (const y of [0.85, 1.25]) { K.box(-0.7, y, -0.12, 0.7, y + 0.03, 0.12, TEAK); for (let k = 0; k < 4; k++) if (r() < 0.8) K.lathe([[0.07, y + 0.03], [0.11, y + 0.14], [0.05, y + 0.25], [0, y + 0.25]], 7, BOOKS[r() * 8 | 0], -0.5 + k * 0.33, 0, 0); } }); }
      const [tx, , tz] = at(6.6, 0.45, 0); K.lathe([[0.75, 0.7], [0.75, 0.75], [0, 0.75]], 10, TEAK, tx, 0, tz); K.post(0.06, 0.7, DARK, tx, 0, tz, 6); K.lathe([[0.16, 0.76], [0.2, 0.86], [0, 0.9]], 8, 0xd97a3c, tx, 0, tz);
    });
    // The two ends, stone, and the chimney.
    for (const s of [-1, 1]) { const f = [at(inn - 0.05, s * turn, 0), at(out - 0.05, s * turn, 0), at(out - 0.05, s * turn, H(out) + 0.1), at(inn - 0.05, s * turn, H(inn) + 0.1)], g = f.map(([x, y, z], i) => [x, i < 2 ? low : y, z]); K.face(s < 0 ? g.reverse() : g, rock, { tex: LEDGE }); }
    { const [x, , z] = at(8.1, 0.95, 0); K.lathe([[0.75, 1], [0.62, 2.6], [0.5, 3.9], [0.58, 4], [0.58, 4.12], [0.3, 4.12]], 8, rock, x, 0, z, { tex: LEDGE }); }
    // Wood for the winter, stacked against one end.
    { const [x, , z] = at((inn + out) / 2, turn, 0); K.in(x, 0, z, -turn + PI / 2, () => { for (let j = 0; j < 5; j++) for (let i = 0; i < 13 - (j % 2); i++) { const c = [0xd2b07a, 0xc49a62, 0xb98a55][r() * 3 | 0]; K.in(-1.65 + i * 0.27 + (j % 2) * 0.13, low + 0.4 + 0.14 + j * 0.235, 0, 0, () => { K.lathe([[0.13, 0], [0.13, 0.5], [0, 0.5]], 6, 0x6b4f36, 0, 0, 0); K.lathe([[0.128, 0.502], [0, 0.504]], 6, c, 0, 0, 0); }, PI / 2); } }); }
    // The garden: two beds, a fire with a log each side.
    for (const s of [-1, 1]) { const x0 = s > 0 ? 3.5 : -5.6, x1 = x0 + 2.1; solid(K, x0, x1, 4.3, 5.9, 0, 0.38, wood, { tex: BOARDS }); K.face([[x0 + 0.08, 0.385, 5.82], [x1 - 0.08, 0.385, 5.82], [x1 - 0.08, 0.385, 4.38], [x0 + 0.08, 0.385, 4.38]], 0x4b3524);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = x0 + 0.3 + i * 0.5, z = 4.6 + j * 0.5, k = (i + (s > 0 ? 1 : 0)) % 3; if (k === 0) { K.bush(0.17, x, 0.5, z, 0x7fae5a); K.bush(0.1, x, 0.58, z, 0xa4c873); } else if (k === 1) { K.rod([x, 0.38, z], [x, 1.25, z], 0.012, 0xa08a60, 3); K.bush(0.16, x, 0.75, z, 0x4f7a3c); K.ball(0.05, x + 0.1, 0.72, z + 0.09, 0xd9402e, { n: 5 }); K.ball(0.05, x - 0.07, 0.86, z + 0.11, 0xe8703a, { n: 5 }); } else { K.bush(0.13, x, 0.46, z, 0x5f8c46); K.bloom(0.09, x, 0.68, z, 0xe8b64a, { n: 6 }); } } }
    K.lathe([[0.62, 0], [0.6, 0.28], [0.42, 0.28], [0.4, 0.12], [0, 0.12]], 9, rock, 0, 0, 1.4); K.lamp([1, 0.42, 0.12], () => { for (const [x, z] of [[0, 1.4], [0.14, 1.52], [-0.12, 1.34]]) K.ball(0.1, x, 0.2, z, 0x5a3a2a, { n: 5 }); });
    for (const s of [-1, 1]) K.in(s * 2.3, 0.24, 0.75, 0, () => { K.lathe([[0.22, 0], [0.23, 1.3], [0, 1.3]], 7, 0x6b4f36, 0, 0, 0); K.lathe([[0, -0.002], [0.21, 0]], 7, 0xc49a62, 0, 0, 0); K.lathe([[0.21, 1.302], [0, 1.304]], 7, 0xc49a62, 0, 0, 0); }, PI / 2);
    // And what they do.
    K.in(-3.25, 0, -0.9, 0.7, () => ({
      bees() { for (const [i, c] of [0xe8dcc0, 0x9fc0b8, 0xe6b84a].entries()) K.in(-0.75 + i * 0.75, 0, 0, (i - 1) * 0.12, () => { for (const x of [-0.18, 0.18]) solid(K, x - 0.03, x + 0.03, -0.2, 0.2, 0, 0.3, wood); solid(K, -0.25, 0.25, -0.25, 0.25, 0.3, 0.62, c, { tex: BOARDS }); solid(K, -0.25, 0.25, -0.25, 0.25, 0.64, 0.92, c, { tex: BOARDS }); solid(K, -0.29, 0.29, -0.29, 0.29, 0.92, 0.98, 0x8d9396); solid(K, -0.12, 0.12, 0.25, 0.3, 0.32, 0.35, DARK); }); },
      pots() { solid(K, -1.1, 1.1, -0.3, 0.3, 0.42, 0.47, TEAK); solid(K, -1.1, 1.1, -0.3, 0.3, 0.98, 1.03, TEAK); for (const x of [-1, 1]) for (const z of [-0.25, 0.25]) solid(K, x - 0.035, x + 0.035, z - 0.035, z + 0.035, 0, 1.35, wood); for (const y of [0.47, 1.03]) for (let i = 0; i < 6; i++) { const q = 0.75 + r() * 0.5; K.lathe([[0.07 * q, 0], [0.14 * q, 0.12 * q], [0.12 * q, 0.24 * q], [0.06 * q, 0.3 * q], [0.09 * q, 0.34 * q], [0, 0.3 * q]], 9, [0xb8633c, 0xd7c3a0, 0x4f7f8a, 0x8a5a3c][r() * 4 | 0], -0.85 + i * 0.34, y, (r() - 0.5) * 0.2); } },
      boat() { for (const x of [-0.8, 0.8]) { K.rod([x, 0, -0.35], [x, 0.7, 0], 0.03, wood, 4); K.rod([x, 0, 0.35], [x, 0.7, 0], 0.03, wood, 4); } const S = 10, ring = i => { const u = -1 + 2 * i / S, w = 0.44 * Math.sqrt(Math.max(0, 1 - u * u)), y = 0.72 + 0.1 * u * u; return [[u * 2.1, y, -w], [u * 2.05, y + 0.3 * (1 - u * u * 0.6), -w * 0.72], [u * 2, y + 0.42 * (1 - u * u * 0.7), 0], [u * 2.05, y + 0.3 * (1 - u * u * 0.6), w * 0.72], [u * 2.1, y, w]]; }; for (let i = 0; i < S; i++) { const A = ring(i), B = ring(i + 1); for (let j = 0; j < 4; j++) K.face([A[j + 1], B[j + 1], B[j], A[j]], j === 1 || j === 2 ? 0x3f7a62 : 0x4c8c72); } },
      wool() { for (const x of [-1.5, 1.5]) K.rod([x, 0, 0], [x * 1.03, 2, 0], 0.045, 0x8a6a48, 5); K.rod([-1.53, 1.9, 0], [1.53, 1.9, 0], 0.012, 0xe6dcc2, 3); for (let i = 0; i < 9; i++) { const x = -1.25 + i * 0.31, c = [0xb8432f, 0xd2a13c, 0x2f5d7c, 0x6b4a7a, 0x3f7f5a, 0xd97a3c, 0xe6dcc2, 0x8a3b4a, 0x4f8f9a][i]; solid(K, x - 0.09, x + 0.09, -0.05, 0.05, 1.2 - r() * 0.15, 1.9, c); } K.lathe([[0.42, 0], [0.5, 0.5], [0.42, 0.52], [0.4, 0.42], [0, 0.42]], 10, 0x3a3d40, 0.4, 0, 0.1); K.lathe([[0.4, 0.44], [0, 0.44]], 10, 0x2f5d7c, 0.4, 0, 0.1, { snow: 0 }); },
    })[M.use ?? 'bees']());
  },
};

// Every building of `list` (modern.js MODERN.list), one group each.
export function drawModern(list) {
  return list.map((M, i) => {
    M.n ??= i; const K = new Kit(631 + i * 17); BUILD[M.k](K, M); if (M.S.home && M.lane) gatepost(K, M);
    const g = K.finish(); g.position.set(M.x, M.y, M.z); g.rotation.y = M.a; g.userData.b = null; g.updateMatrixWorld(true);
    return Object.assign(g, { M });
  });
}
export const KINDS = Object.keys(KIND);
