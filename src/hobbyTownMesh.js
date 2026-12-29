// High Flange's three hobby towns as drawn (hobbyTowns.js has where and how big everything is, and why). Looks only, built with publicMesh.js's Kit: a town is one mesh and one draw call, signs, windows,
// lamps and all, and each thing that moves is one more: the ball on Big Cup's statue, the wheel at Topmount, the basket lift and the gate at Chains.
//
// Big Cup is turned wood: every house is a cup with a ball sitting in it, and the statue is a kendama folded from paper. Topmount is decks on trucks: floors, roofs and sails. Chains is discs, upside down.
import * as THREE from 'three';
import { Kit, SKIN } from './publicMesh.js';
import { HUT, KEN, LIFT, RAIL, ROOM } from './hobbyTowns.js';

const TAU = Math.PI * 2, { BOARDS, CLAP, GRIT, PAVER, SETT, SHINGLE } = SKIN;
const BEECH = 0xdcbc8c, MAPLE = 0xe8d0a4, CHERRY = 0xb0673f, WALNUT = 0x7b5437, OAK = 0xa67c4c, DARK = 0x4a3526, CREAM = 0xf3ead6, IRON = 0x2f3837, STEEL = 0xaab0b2, ROPE = 0xd8c69c, WARM = [1, 0.74, 0.4];
const PAINT = [0xc8553d, 0xe3b23c, 0x2f6f8f, 0x5d8f5a, 0xf0ece0, 0x8a5a83, 0xe08a3c, 0x3f8f8a];
const ringAt = (r, y, i, n, x = 0, z = 0) => { const a = i * TAU / n; return [x + r * Math.sin(a), y, z + r * Math.cos(a)]; };
const flatRing = (K, r0, r1, y, n, color, o) => { for (let i = 0; i < n; i++) K.face([ringAt(r0, y, i, n), ringAt(r1, y, i, n), ringAt(r1, y, i + 1, n), ringAt(r0, y, i + 1, n)], color, o); };

// ---- Shared pieces ----
// A round window facing +z, its middle at the frame's origin.
function porthole(K, r, id, frame = CREAM, n = 12) {
  const P = (R, i, z) => { const a = i * TAU / n; return [R * Math.cos(a), R * Math.sin(a), z]; };
  K.pane(id, [0, 0, 0.03, r * 2, r * 2], () => K.face(Array.from({ length: n }, (_, i) => P(r, i, 0.03)), 0x5d7d8c));
  for (let i = 0; i < n; i++) { K.face([P(r, i, 0.07), P(r * 1.24, i, 0.07), P(r * 1.24, i + 1, 0.07), P(r, i + 1, 0.07)], frame, { snow: 0 }); K.face([P(r * 1.24, i, 0.07), P(r * 1.24, i, -0.12), P(r * 1.24, i + 1, -0.12), P(r * 1.24, i + 1, 0.07)], frame); }
  for (const t of [0, Math.PI / 2]) { const c = Math.cos(t), s = Math.sin(t), e = 0.025; K.face([[-r * c - e * s, -r * s - e * c, 0.05], [r * c - e * s, r * s - e * c, 0.05], [r * c + e * s, r * s + e * c, 0.05], [-r * c + e * s, -r * s + e * c, 0.05]].map(([x, y, z]) => [x, y, z]), frame, { snow: 0 }); }
}
// A door with a round head, facing +z.
function door(K, w, h, color, frame = CREAM, id) {
  const a = w / 2, n = 8, arch = (r, z) => [[-r, 0, z], [r, 0, z], ...Array.from({ length: n + 1 }, (_, i) => { const t = i * Math.PI / n; return [r * Math.cos(t), h - a + r * Math.sin(t), z]; })];
  K.face(arch(a + 0.13, 0.04), frame, { snow: 0 }); K.face(arch(a, 0.07), color, { tex: BOARDS, snow: 0 });
  const e = arch(a + 0.13, 0.04), b = arch(a + 0.13, -0.2); for (let i = 1; i < e.length; i++) { const j = (i + 1) % e.length; K.face([e[i], b[i], b[j], e[j]], frame); }
  K.in(0, h - a, 0.05, 0, () => porthole(K, a * 0.42, id, frame, 10)); K.ball(0.05, a * 0.66, h * 0.44, 0.12, 0xc9a24a, { n: 5 });
}
// A bench a metre and three quarters long, facing +z.
function bench(K, wood = OAK, leg = IRON) {
  for (const z of [-0.14, 0.03, 0.2]) K.box(-0.9, 0.42, z - 0.075, 0.9, 0.47, z + 0.075, wood, { skip: 'd' });
  for (const s of [-0.7, 0.7]) K.box(s - 0.05, 0, -0.2, s + 0.05, 0.42, 0.26, leg);
}
// A kendama hung on a peg or stood on a shelf, about 30 cm over all at size 1.
function dama(K, color, s = 1, wood = MAPLE) {
  K.lathe([[0.03, 0], [0.016, 0.03], [0.018, 0.12], [0.012, 0.14], [0.003, 0.2]].map(([r, h]) => [r * s, h * s]), 5, wood);
  K.in(0, 0.125 * s, 0, 0, () => K.lathe([[0, -0.045], [0.032, -0.04], [0.018, 0], [0.028, 0.032], [0, 0.036]].map(([r, h]) => [r * s, h * s]), 6, wood), 0, Math.PI / 2);
  K.ball(0.037 * s, 0, 0.215 * s, 0, color, { n: 7 });
}
// A deck with a kick at each end, lying along x, its middle's top at y 0. grip: what is on top; under: the graphic.
function deck(K, L, W, { kick = 0.09, grip = 0x26282a, under = 0xc8553d, edge = MAPLE, thick = 0.02, from = 0.2 } = {}) {
  const a = L / 2, b = W / 2, S = [[-a, 0.3, 1], [-a + 0.05 * L, 0.72, 0.72], [-a + 0.13 * L, 1, from < 0.2 ? 0.1 : 0.2], [-a + from * L, 1, 0], [a - from * L, 1, 0], [a - 0.13 * L, 1, from < 0.2 ? 0.1 : 0.2], [a - 0.05 * L, 0.72, 0.72], [a, 0.3, 1]], at = (i, s, d) => [S[i][0], S[i][2] * kick * L - d, s * b * S[i][1]];
  for (let i = 0; i < S.length - 1; i++) {
    K.face([at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, -1, 0), at(i, -1, 0)], grip, { tex: GRIT }); K.face([at(i, -1, thick), at(i + 1, -1, thick), at(i + 1, 1, thick), at(i, 1, thick)], under);
    K.face([at(i, 1, thick), at(i + 1, 1, thick), at(i + 1, 1, 0), at(i, 1, 0)], edge); K.face([at(i + 1, -1, thick), at(i, -1, thick), at(i, -1, 0), at(i + 1, -1, 0)], edge);
  }
  for (const [i, s] of [[0, -1], [S.length - 1, 1]]) K.face(s < 0 ? [at(i, -1, thick), at(i, 1, thick), at(i, 1, 0), at(i, -1, 0)] : [at(i, 1, thick), at(i, -1, thick), at(i, -1, 0), at(i, 1, 0)], edge);
}
// A skate wheel, its axle along z.
function wheel(K, r, w, color, n = 12, core = CREAM) {
  K.in(0, 0, 0, 0, () => { K.lathe([[r * 0.48, -w * 0.5], [r * 0.86, -w * 0.5], [r, -w * 0.34], [r, w * 0.34], [r * 0.86, w * 0.5], [r * 0.48, w * 0.5]], n, color, 0, 0, 0, { snow: 0 }); for (const s of [-1, 1]) K.lathe(s < 0 ? [[0, -w * 0.4], [r * 0.48, -w * 0.4], [r * 0.48, -w * 0.5]] : [[r * 0.48, w * 0.5], [r * 0.48, w * 0.4], [0, w * 0.4]], n, core, 0, 0, 0, { snow: 0 }); }, Math.PI / 2);
}
// A truck, its axle along z: the plate it is bolted by at y 0, the wheels r below it.
function truck(K, half, drop, r, w, color) {
  K.box(-0.5 * r - 0.18, -0.1, -0.35, 0.5 * r + 0.18, 0, 0.35, STEEL, { skip: '' }); K.face([[-0.2, -0.1, 0.2], [-0.12, -drop, 0.4], [0.12, -drop, 0.4], [0.2, -0.1, 0.2]], STEEL); K.box(-0.14, -drop - 0.06, -0.4, 0.14, -0.1, 0.4, STEEL, { skip: '' });
  K.rod([0, -drop, -half], [0, -drop, half], 0.07, STEEL, 6); for (const s of [-1, 1]) K.in(0, -drop, s * (half - w / 2 - 0.02), 0, () => wheel(K, r, w, color));
}
// A disc golf basket, its pole's foot at the frame's origin; lit: it is a lamp.
function basket(K, s = 1, { band = 0xf2c531, lit = false, pole = true, n = 10 } = {}) {
  const S = v => v * s; if (pole) K.post(S(0.03), S(1.45), STEEL, 0, 0, 0, 5);
  K.lathe([[0, 0.53], [0.3, 0.53], [0.33, 0.72]].map(([r, h]) => [S(r), S(h)]), n, 0xb9c0c4, 0, 0, 0, { snow: 0 }); K.lathe([[0.33, 0.72], [0.29, 0.54], [0, 0.54]].map(([r, h]) => [S(r), S(h)]), n, 0x9aa2a6, 0, 0, 0, { snow: 0 });
  K.lathe([[0.31, 1.27], [0.33, 1.27], [0.33, 1.37], [0.31, 1.37], [0, 1.43]].map(([r, h]) => [S(r), S(h)]), n, band);
  for (let i = 0; i < n; i++) { const a = (i + 0.5) * TAU / n, x = Math.sin(a), z = Math.cos(a); K.rod([S(0.3 * x), S(1.28), S(0.3 * z)], [S(0.12 * x), S(0.86), S(0.12 * z)], S(0.009), 0xd5dade, 3, { snow: 0 }); K.rod([S(0.12 * x), S(0.86), S(0.12 * z)], [S(0.04 * x), S(0.62), S(0.04 * z)], S(0.009), 0xd5dade, 3, { snow: 0 }); }
  if (lit) K.lamp(WARM, () => K.ball(S(0.13), 0, S(1.02), 0, 0xf8e6bc, { n: 7 }));
}
const cone = (K, x, y, z, r, h, color, turn = 0) => K.lathe([[r * 0.08, h * 0.12], [r, 0], [r * 0.45, h * 0.52], [0, h]], 8, color, x, y, z, { turn });
// A disc, flat, upside down or on edge: its own frame's y is up through it.
function disc(K, r, color, stamp = CREAM, n = 12) {
  K.lathe([[r * 0.9, -r * 0.13], [r, -r * 0.1], [r * 0.97, 0], [r * 0.7, r * 0.05], [0, r * 0.06]], n, color, 0, 0, 0, { snow: 0 }); K.lathe([[r * 0.45, r * 0.066], [r * 0.3, r * 0.068], [0, r * 0.07]], n, stamp, 0, 0, 0, { snow: 0 }); K.lathe([[0, -r * 0.02], [r * 0.9, -r * 0.13]], n, color, 0, 0, 0, { snow: 0 });
}
// Ground under a thing at (x, z), as metres from the town's own y.
const lower = (bare, x, z, y, r) => { let least = 0; for (let i = 0; i < 8; i++) least = Math.min(least, bare(x + Math.sin(i * TAU / 8) * r, z + Math.cos(i * TAU / 8) * r) - y); return least - 0.12; };

// ---- Big Cup ----
const WOODS = { bakery: [BEECH, MAPLE], turner: [CHERRY, 0xc07a4c], depot: [MAPLE, BEECH], room: [OAK, 0xc09258], paint: [WALNUT, 0x936747] };
// The cup a house wears, and the ball in it: up from y h, on a body r across.
function cupRoof(K, r, h, wood, ball, id, turn) {
  const n = 18; K.lathe([[r * 1.02, h - 0.1], [r * 0.86, h + 0.3], [r * 0.98, h + 0.7], [r * 1.2, h + 1.35], [r * 1.27, h + 1.9], [r * 1.2, h + 1.98], [r * 1.05, h + 1.6]], n, wood, 0, 0, 0, { snow: 0 });
  K.lathe([[r * 1.275, h + 1.62], [r * 1.285, h + 1.8]], n, DARK, 0, 0, 0, { snow: 0 });
  const R = r * 1.13, y = h + 1.85 + R * 0.28, ring = []; for (let i = 0; i <= 8; i++) { const a = -0.35 + (Math.PI / 2 + 0.35) * i / 8; ring.push([Math.max(0, R * Math.cos(a)), R * Math.sin(a), i === 4 ? CREAM : ball]); }
  ring[8][0] = 0; K.lathe(ring, n, ball, 0, y, 0);
  // the hole a ken's spike goes in is its attic window
  K.in(0, y, 0, turn, () => K.in(0, R * 0.5, R * 0.87, 0, () => porthole(K, r * 0.2, id, DARK), -0.52)); return y + R;
}
function cupHouse(K, h, bare) {
  const r = h.r, [wood, trim] = WOODS[h.k], n = 18, low = lower(bare, h.x, h.z, h.y, r);
  K.lathe([[r + 0.12, low], [r + 0.12, 0.22], [r + 0.02, 0.3], [r * 0.95, 0.42], [r * 0.93, h.h * 0.5], [r * 0.95, h.h - 0.35]], n, wood, 0, 0, 0, { tex: BOARDS }); K.lathe([[r * 0.95, h.h - 0.35], [r * 1.03, h.h - 0.28], [r * 1.03, h.h - 0.12], [r * 0.95, h.h - 0.05]], n, trim);
  K.in(0, 0, r * 0.93, 0, () => door(K, 1.25, 2.25, h.ball, trim, `${h.k}-door`));
  for (const t of [-0.85, 0.85, 2.2, -2.2]) K.in(Math.sin(t) * r * 0.94, 1.55, Math.cos(t) * r * 0.94, t, () => porthole(K, 0.46, `${h.k}-${t}`, trim));
  return cupRoof(K, r, h.h, trim, h.ball, `${h.k}-attic`, h.k === 'depot' ? 0.5 : -0.4);
}
// The one you go into: its walls real ones, in sides, the gap in them the door; opposite it, over the table, a window three sides wide.
function openHouse(K, h, bare) {
  const n = ROOM.sides, m = (ROOM.inner + ROOM.outer) / 2, half = ROOM.outer * Math.tan(Math.PI / n) + 0.005, [wood, trim] = WOODS.room, low = lower(bare, h.x, h.z, h.y, ROOM.outer), top = h.h;
  for (let i = 0; i < n; i++) {
    const t = i * TAU / n, d = Math.min(i, n - i), win = d >= 6, side = (y0, y1, c = wood, w = half, z0 = -0.13, z1 = 0.13) => K.box(-w, y0, z0, w, y1, z1, c, { skip: '', tex: BOARDS });
    K.in(Math.sin(t) * m, 0, Math.cos(t) * m, t, () => {
      K.box(-half, low, -0.13, half, 0, 0.16, trim);
      if (i === 0) { side(2.25, top); return; }
      if (!win) return side(0, top); side(0, 0.95); side(2.2, top); K.box(-half, 0.9, -0.2, half, 0.96, 0.2, trim, { skip: '' }); K.box(-half - 0.03, 0.95, -0.05, -half + 0.05, 2.2, 0.05, trim, { skip: 'ud' });
      if (i !== 7) return; K.box(-0.02, 0.95, -0.03, 0.02, 2.2, 0.03, trim, { skip: 'ud' });
    });
  }
  K.lathe([[ROOM.outer + 0.03, 0.01], [0, 0.01]], n, 0xb98d5a, 0, 0, 0, { tex: BOARDS, snow: 0, turn: 0.5 }); K.sheltered(() => K.lathe([[0, top - 0.1], [ROOM.outer, top - 0.1]], n, MAPLE, 0, 0, 0, { turn: 0.5 }));
  K.sheltered(() => {
    // the table, under the window; two stools; a row of kendamas on pegs; a stove that is a cup; a round rug worn in the middle, where people stand
    K.in(0, 0, -2.5, 0, () => { K.box(-0.75, 0.72, -0.42, 0.75, 0.78, 0.42, OAK, { skip: '' }); for (const x of [-0.65, 0.65]) for (const z of [-0.32, 0.32]) K.box(x - 0.035, 0, z - 0.035, x + 0.035, 0.72, z + 0.035, OAK, { skip: 'ud' }); K.in(-0.5, 0.78, 0.1, 0, () => dama(K, 0xc8553d, 1)); });
    for (const x of [-1.25, 1.25]) K.lathe([[0.17, 0], [0.09, 0.1], [0.09, 0.36], [0.19, 0.42], [0, 0.42]], 9, CHERRY, x, 0, -2.05);
    for (const [t, c] of [[1.35, 0], [1.6, 1], [1.85, 2], [2.1, 3], [-1.35, 4], [-1.6, 5], [-1.85, 6]]) K.in(Math.sin(t) * 3.22, 1.42, Math.cos(t) * 3.22, t + Math.PI, () => dama(K, PAINT[c], 1.05));
    flatRing(K, 0, 0.7, 0.03, 14, 0xc9b28a, { snow: 0 }); flatRing(K, 0.7, 1.15, 0.03, 14, 0x9c4f3a, { snow: 0 }); flatRing(K, 1.15, 1.3, 0.03, 14, 0x2f4f5f, { snow: 0 });
    K.lathe([[0.16, 0], [0.12, 0.12], [0.34, 0.5], [0.36, 0.78], [0, 0.8]], 10, IRON, -2.35, 0, 1.5); K.rod([-2.35, 0.78, 1.5], [-2.35, 2.85, 1.5], 0.07, IRON, 6); K.lamp([1, 0.42, 0.12], () => K.in(-2.05, 0.42, 1.31, 2.13, () => K.box(-0.12, 0, 0, 0.12, 0.12, 0.02, 0x3a1a10, { skip: 'b' })));
    K.rod([0, 2.8, 0], [0, 2.3, 0], 0.012, IRON, 3); K.lamp(WARM, () => K.ball(0.15, 0, 2.2, 0, 0xf6e2b4, { n: 9 }));
  });
  return cupRoof(K, h.r, top, trim, h.ball, 'room-attic', 0.6);
}
function kenStatue(K, low) {
  // Finn's reference (2026-12-27, "Kendama statue reference."): a kendama folded from paper, stood on its base with the ball on the spike. Eight flat sides, and the picture's own proportions in units of KEN.unit;
  // the big cup's mouth turned toward whoever comes in from the south. The two characters on the base are the word kendama.
  const u = KEN.unit, px = rings => rings.map(([r, h, c]) => [r * u, h * u, c]), flat = { turn: 0.5 }, paper = 0xe9c877, fold = 0xdcb764, deep = 0xc9a050;
  K.lathe([[98 * u, low], ...px([[98, 0], [103, 55], [86, 75, fold], [76, 185], [92, 200, fold], [94, 235], [66, 285, fold], [47, 470], [44, 560]])], 8, paper, 0, 0, 0, flat);
  K.in(0, KEN.axis * u, 0, 0, () => K.lathe(px([[0, -150], [70, -165, deep], [104, -222, deep], [120, -218, fold], [120, -185], [98, -115], [62, -72, fold], [52, -40], [52, 40, fold], [62, 72], [90, 115, fold], [101, 150], [97, 185, fold], [86, 222], [74, 222, fold], [48, 180, deep], [0, 172, deep]]), 8, paper, 0, 0, 0, flat), 0, Math.PI / 2);
  K.lathe(px([[40, KEN.axis + 40], [30, KEN.axis + 90], [13, KEN.axis + 170], [0, KEN.axis + 182]]), 8, paper, 0, 0, 0, flat);                                    // the spike, inside the ball
  const oval = (a, b, z, c) => K.face(Array.from({ length: 20 }, (_, i) => [a * Math.sin(-i * TAU / 20), b * Math.cos(i * TAU / 20), z]), c, { snow: 0 });
  K.in(0, 130 * u, 81 * 0.924 * u, 0, () => { oval(37 * u, 52 * u, 0.02, 0xb99a34); oval(32 * u, 46 * u, 0.03, 0x2b2622); K.in(0, 0, 0.04, 0, () => K.sign('\u5263\n\u7389', 38 * u, 68 * u, { bg: 0x2b2622, fg: '#e6d28c', font: '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif', line: false })); }, -0.09);
  // the string, slack: out from under the ball, across the front and round behind
  for (let j = 0; j < 3; j++) { const pts = [[-22, 62, 40], [-20, 30, 62], [-6, -14, 66], [22, -48, 62], [58, -66 - j * 5, 58], [92, -66, 10], [70, -30, -58]].map(([x, h, z]) => [(x + j * 5) * u, (KEN.axis + h - j * 4) * u, z * u]); for (let i = 0; i + 1 < pts.length; i++) K.rod(pts[i], pts[i + 1], 0.05, 0xf1ead8, 5, { snow: 0 }); }
}
function drawCup(T, bare) {
  const K = new Kit(71), y = T.y, [X, Z] = T.at;
  K.lathe([[T.r + 0.02, -0.55], [T.r + 0.02, 0.012], [T.r - 0.45, 0.014]], 40, 0xcabfa8);                                   // the square: rings of setts out from the middle, where the ball's shadow falls
  for (const q of T.ramps) K.in(q.x - X, 0, q.z - Z, q.a, () => { const f = q.y0 - q.y, w = q.hw; K.face([[-w, f, q.l], [w, f, q.l], [w, 0.012, 0], [-w, 0.012, 0]], 0xb39a78, { tex: SETT }); for (const s of [-1, 1]) { const e = [[s * w, f - 0.3, q.l], [s * w, f - 0.3, 0], [s * w, 0.012, 0], [s * w, f, q.l]]; K.face(s > 0 ? e : e.reverse(), 0xcabfa8); } });
  for (const [a, b, c, t] of [[0, 1.0, 0x9c4f3a, PAVER], [1.0, 1.35, CREAM, 0], [1.35, 6.2, 0xbfa987, SETT], [6.2, 6.5, 0x9c4f3a, PAVER], [6.5, T.r - 0.45, 0xb39a78, SETT]]) flatRing(K, a, b, 0.014, 40, c, { tex: t });
  for (const h of T.houses) K.in(h.x - X, 0, h.z - Z, h.a, () => {
    if (h.k === 'room') { openHouse(K, h, bare); return K.in(0, 2.5, ROOM.outer + 0.06, 0, () => K.sign('Come in and miss', 1.9, 0.34, { bg: 0x3a4a44 })); }
    cupHouse(K, h, bare);
    const S = (t, s, w = 2.2, o = {}) => K.in(0, 2.66, h.r * 0.95 + 0.1, 0, () => K.sign(t, w, s, o));
    if (h.k === 'bakery') { S('Lotte’s', 0.44, 1.7, { bg: 0x8c3b2e });      // a hatch in the wall beside the door, a shelf under it, and the day's bread
      K.in(Math.sin(-0.62) * 3.4, 0, Math.cos(-0.62) * 3.4, -0.62, () => { K.box(-0.7, 0.95, 0, 0.7, 1.02, 0.42, OAK, { skip: '' }); for (let i = 0; i < 5; i++) K.lathe([[0.07, 0], [0.11, 0.05], [0.07, 0.1], [0, 0.12]], 6, 0xc98a45, -0.5 + i * 0.25, 1.02, 0.2, { snow: 0 }); K.box(-0.8, 2.3, 0, 0.8, 2.36, 0.9, 0xc8553d, { skip: '' }); });
      K.in(2.3, 0, 3.55, 0.6, () => { K.box(-0.02, 0, -0.02, 0.02, 0.9, 0.02, DARK); K.in(0, 0.95, 0.03, 0, () => K.sign('Bread.\nHands up.', 0.7, 0.5, { bg: 0x2b2f2c, line: false })); }); }
    if (h.k === 'turner') { S('Turned here', 0.4);                                    // blanks stacked by the wall, a lathe under a lean-to with a big ken half out of its block, and the shavings nobody sweeps
      K.in(2.7, 0, 3.3, 0.5, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) K.in(-0.6 + i * 0.3 + j * 0.15, 0.14 + j * 0.25, 0, 0, () => K.lathe([[0, -0.35], [0.14, -0.35], [0.14, 0.35], [0, 0.35]], 6, [MAPLE, CHERRY, BEECH, WALNUT][(i + j) % 4], 0, 0, 0, { snow: 0 }), Math.PI / 2); });
      K.in(-2.75, 0, 3.4, -0.55, () => { K.box(-1.1, 0, -0.25, -0.8, 0.95, 0.25, 0x3f6b5c); K.box(0.8, 0, -0.25, 1.1, 0.95, 0.25, 0x3f6b5c); K.box(-1.1, 0.62, -0.18, 1.1, 0.72, 0.18, 0x3f6b5c, { skip: '' }); K.in(0, 1.05, 0, 0, () => K.lathe([[0, -0.75], [0.16, -0.75], [0.16, -0.25], [0.1, -0.2], [0.07, 0.1], [0.15, 0.3], [0.05, 0.42], [0.03, 0.75], [0, 0.75]], 9, CHERRY, 0, 0, 0, { snow: 0 }), 0, Math.PI / 2);
        for (let i = 0; i < 9; i++) K.lathe([[0.3 + 0.1 * (i % 3), 0], [0.18, 0.12], [0, 0.17]], 6, [MAPLE, 0xc98f62][i % 2], -0.8 + i * 0.2, 0, 0.35 + 0.18 * (i % 3), { turn: i * 0.3 }); }); }
    if (h.k === 'depot') { S('Kendama Depot', 0.44, 2.6, { bg: 0x23303a, fg: '#ffffff', font: 'Arial, sans-serif', weight: 700 }); for (const [x, z, w, q, d] of [[2.0, 3.35, 0.7, 0.45, 0.5], [2.1, 3.3, 0.45, 0.35, 0.4], [-2.1, 3.4, 0.8, 0.5, 0.55]]) K.put(w, q, d, 0xc49a66, x, x === 2.1 ? 0.45 : 0, z); K.box(-0.98, 0.8, 3.36, -0.78, 1.25, 3.5, 0x2f6f8f); }
    if (h.k === 'paint') { S('Second coat', 0.4, 2.2, { bg: 0x2f4f45 });                // yesterday's balls on their sticks, drying
      K.in(2.5, 0, 3.75, 0.62, () => { for (const x of [-0.85, 0.85]) K.box(x - 0.04, 0, -0.04, x + 0.04, 1.75, 0.04, DARK); for (let j = 0; j < 3; j++) { const v = 0.6 + j * 0.5; K.box(-0.9, v, -0.05, 0.9, v + 0.05, 0.05, OAK, { skip: '' }); for (let i = 0; i < 6; i++) { K.rod([-0.75 + i * 0.3, v + 0.05, 0], [-0.75 + i * 0.3, v + 0.18, 0], 0.012, OAK, 3); K.ball(0.1, -0.75 + i * 0.3, v + 0.25, 0, PAINT[(i * 3 + j * 5) % 8], { n: 8, snow: 0 }); } } });
      K.in(-2.3, 0, 3.4, 0, () => { for (const [x, z, c] of [[0, 0, 0xc8553d], [0.42, 0.12, 0x2f6f8f], [0.18, 0.42, 0xe3b23c]]) { K.lathe([[0.17, 0], [0.17, 0.34], [0.14, 0.34], [0.14, 0.28]], 9, 0xc9ccc6, x, 0, z); K.lathe([[0.145, 0.29], [0, 0.29]], 9, c, x, 0, z, { snow: 0 }); } }); }
  });
  K.in(T.ken.x - X, T.ken.y - y, T.ken.z - Z, KEN.a, () => kenStatue(K, -0.4));
  // the wall of strings: every colour there is, hung to be picked from
  K.in(T.strings.x - X, 0, T.strings.z - Z, T.strings.a, () => { const low = bare(T.strings.x, T.strings.z) - y - 0.1; for (const x of [-2.3, 0, 2.3]) K.lathe([[0.1, low], [0.08, 0.4], [0.06, 2.3], [0.11, 2.42], [0, 2.6]], 7, WALNUT, x, 0, 0); K.box(-2.3, 2.2, -0.05, 2.3, 2.3, 0.05, WALNUT, { skip: '' }); K.box(-2.5, 2.42, -0.32, 2.5, 2.48, 0.32, CHERRY, { skip: '' });
    const c = new THREE.Color(), n = 58; for (let i = 0; i < n; i++) { const x = -2.2 + 4.4 * (i + 0.5) / n; if (Math.abs(x) < 0.09) continue; c.setHSL((i / n) * 0.95, 0.72, 0.42); const L = 1.35 + 0.28 * Math.sin(i * 2.1), col = [c.r, c.g, c.b]; for (const s of [0, 1]) K.face(s ? [[x + 0.026, 2.2 - L, -0.01], [x - 0.026, 2.2 - L, -0.01], [x - 0.026, 2.2, -0.01], [x + 0.026, 2.2, -0.01]] : [[x - 0.026, 2.2 - L, 0.01], [x + 0.026, 2.2 - L, 0.01], [x + 0.026, 2.2, 0.01], [x - 0.026, 2.2, 0.01]], col, { snow: 0 }); K.ball(0.035, x, 2.2 - L, 0, col, { n: 4, snow: 0 }); } });
  K.in(T.chair.x - X, 0, T.chair.z - Z, T.chair.a, () => { const u = T.chair.up; for (const s of [-1, 1]) { K.rod([s * 0.5, 0, 0.5], [s * 0.32, u + 0.45, 0.2], 0.04, CREAM, 4); K.rod([s * 0.5, 0, -0.5], [s * 0.32, u + 1.1, -0.28], 0.04, CREAM, 4); K.box(s * 0.36 - 0.05, u + 0.68, -0.26, s * 0.36 + 0.05, u + 0.73, 0.26, CREAM, { skip: '' }); } for (let i = 0; i < 5; i++) K.rod([-0.48 + i * 0.03, 0.28 + i * 0.29, 0.46 - i * 0.055], [0.48 - i * 0.03, 0.28 + i * 0.29, 0.46 - i * 0.055], 0.028, CREAM, 4); K.box(-0.34, u + 0.37, -0.26, 0.34, u + 0.44, 0.26, 0xc8553d, { skip: '' }); K.box(-0.34, u + 0.6, -0.3, 0.34, u + 1.05, -0.25, 0xc8553d, { skip: '' }); });
  for (const b of T.benches) K.in(b.x - X, 0, b.z - Z, b.a, () => bench(K, CHERRY, WALNUT));
  for (const l of T.lamps) K.in(l.x - X, 0, l.z - Z, 0, () => { K.lathe([[0.2, 0], [0.09, 0.25], [0.055, 1.2], [0.05, 2.5]], 7, WALNUT); K.in(0, 2.42, 0, 0.4, () => K.lathe([[0.15, -0.26], [0.07, 0], [0.13, 0.22], [0, 0.18]], 7, WALNUT), 0, Math.PI / 2); K.lamp(WARM, () => K.ball(0.2, 0, 2.82, 0, 0xf8e8c4, { n: 9 })); });
  return K.finish();
}
// The statue's ball, about its own middle: gold paper in twelve sides, the string's knot on top.
function ballMesh() {
  const B = new Kit(72), R = KEN.ball, gold = [0xb8921a, 0xc49d1d, 0xd0a823, 0xbf9a20, 0xcfa826, 0xdab433, 0xe0bb3a];
  B.lathe([-90, -62, -37, -12, 12, 37, 62, 90].map((d, i) => { const a = d * TAU / 360; return [Math.abs(d) === 90 ? 0 : R * Math.cos(a), R * Math.sin(a), gold[i - 1]]; }), 12, gold[0]);
  B.rod([0, R - 0.05, 0], [0.03, R + 0.5, 0], 0.07, 0xf1ead8, 5, { snow: 0 }); B.ball(0.13, 0, R + 0.1, 0, 0xf1ead8, { n: 6, snow: 0 });
  B.in(0, -R - 0.004, 0, 0, () => flatRing(B, 0, 0.5, 0, 10, 0x2a1a14), Math.PI);
  return B.finish();
}

// ---- Topmount ----
function shed(K, q, bare) {
  const L = q.hw * 2, W = q.hd * 2, mid = q.porch / 2, d0 = -q.d / 2, d1 = q.d / 2, h = 2.5, wheels = [0xe08a3c, 0x3f8f8a, 0xc8553d][q.k === 'press' ? 0 : q.k === 'cafe' ? 1 : 2];
  // the floor is a deck on two trucks; what is under the low wheels is whatever was to hand
  K.in(0, 0, mid, 0, () => deck(K, L + 1.7, W, { kick: 0.045, grip: 0x35373a, under: q.color, thick: 0.13 }));
  for (const s of [-1, 1]) K.in(s * (L / 2 - 1.1), -0.13, mid, 0, () => truck(K, W / 2 + 0.1, 0.24, 0.34, 0.42, wheels));
  for (const s of [-1, 1]) for (const z of [mid - W / 2 + 0.1, mid + W / 2 - 0.1]) { const [x, w] = q.place(s * (L / 2 - 1.1), z), g = bare(x, w) - q.y, gap = -0.71 - g; for (let i = 0; i < Math.ceil(gap / 0.14); i++) K.box(s * (L / 2 - 1.1) - 0.5, -0.71 - (i + 1) * 0.14, z - 0.3, s * (L / 2 - 1.1) + 0.5, -0.73 - i * 0.14, z + 0.3, i % 2 ? OAK : 0x8f6b42, { skip: '' }); }
  if (q.k !== 'press') for (const s of [-1, 1]) for (const e of [-1, 1]) K.in(s * (L / 2 - 1.1) + e * 0.42, -0.71, mid + W / 2 - 0.12, 0, () => K.slab(e > 0 ? [[-0.12, 0], [0.24, 0], [-0.12, 0.3]] : [[-0.24, 0], [0.12, 0], [0.12, 0.3]], -0.18, 0.18, 0xf0c22a));       // the chocks
  // walls
  const w = q.w / 2, wall = (u0, u1, open, color = q.color) => K.wall(u0, 0, u1, h, color, CLAP, open), win = (u, wi = 1.2) => ({ u, y: 0.95, w: wi, h: 1.05, mx: 2, my: 1, head: 0, sill: 'wood' });
  if (q.open) {                                                                 // open in front: a workshop
    for (const s of [0, 1]) K.in(0, 0, s ? d0 + 0.16 : d0, s ? 0 : Math.PI, () => wall(-w, w, [])); for (const s of [-1, 1]) { K.in(s * w, 0, 0, s * Math.PI / 2, () => wall(d0, d1, [])); K.in(s * (w - 0.16), 0, 0, -s * Math.PI / 2, () => wall(d0, d1, [])); K.box(s * w - 0.1, 0, d1 - 0.1, s * w + 0.1, h, d1 + 0.02, CREAM); }
    K.box(-w, 2.2, d1 - 0.1, w, h, d1, q.color, { skip: '', tex: CLAP });
    K.sheltered(() => {
      K.box(-3.5, 0, d0 + 0.35, -0.3, 0.86, d0 + 1.15, 0x8f6b42); K.box(-3.6, 0.86, d0 + 0.25, -0.2, 0.94, d0 + 1.25, OAK, { skip: '' }); K.in(-2.5, 1.0, d0 + 0.72, 0, () => deck(K, 1.05, 0.25, { grip: MAPLE, under: MAPLE, thick: 0.014 })); K.box(-3.2, 0.94, d0 + 0.5, -3.1, 1.12, d0 + 0.95, STEEL); K.box(-1.95, 0.94, d0 + 0.5, -1.85, 1.12, d0 + 0.95, STEEL);     // the shaping bench, a blank in its clamps
      for (let i = 0; i < 5; i++) K.in(-3.1 + i * 0.62, 1.75, d0 + 0.21, 0, () => K.in(0, 0, 0, 0, () => deck(K, 0.98, 0.24, { under: [0xc8553d, 0x2f6f8f, 0xe3b23c, 0x5d8f5a, 0xe9dfc8][i], thick: 0.014 }), Math.PI / 2, Math.PI / 2));
      K.box(2.3, 0, -1.2, 2.9, 1.0, 0.8, 0x3f5f5c); K.in(2.6, 1.2, -0.2, 0, () => wheel(K, 0.34, 0.5, 0xd9c9a0, 14, STEEL)); K.rod([2.6, 1.2, -0.4], [2.6, 1.2, d0], 0.05, STEEL, 5);                            // the sander the big wheel turns
      K.lathe([[0.22, 0], [0.26, 0.4], [0.24, 0.4], [0.2, 0.1]], 10, 0xc9ccc6, 1.35, 0, 1.4); for (let i = 0; i < 9; i++) K.in(1.35 + 0.1 * Math.sin(i * 2.4), 0.36 + 0.03 * i, 1.4 + 0.1 * Math.cos(i * 2.4), i, () => K.box(-0.06, 0, -0.03, 0.06, 0.12, 0.03, [0x2b2d2f, 0x8a6236, 0x4a4d50][i % 3], { skip: '' }));       // gloves, worn through at the palm
      K.rod([0, h, 0.4], [0, 2.1, 0.4], 0.012, IRON, 3); K.lamp(WARM, () => K.lathe([[0.2, 1.98], [0.05, 2.12], [0, 2.12]], 8, 0xf0d9a0, 0, 0, 0.4)); K.in(1.35, 1.6, d0 + 0.18, 0, () => K.sign('One pair\na week', 0.9, 0.5, { bg: 0x2b2f2c, line: false }));
    });
  } else {
    const front = q.k === 'cafe' ? [{ u: -1.5, y: 0.95, w: 2.6, h: 1.15, mx: 4, my: 1, head: 0 }, { u: 2.1, y: 0, w: 1, h: 2.1, draw: (K, o) => door(K, 1, 2.1, 0xe3b23c, CREAM, 'cafe-door') }] : [win(-1.6), { u: 0.4, y: 0, w: 1, h: 2.1, draw: K => door(K, 1, 2.1, 0x2f4f5f, CREAM, `${q.k}-door`) }, win(2.1, 0.9)];
    K.in(0, 0, d1, 0, () => wall(-w, w, front)); K.in(0, 0, d0, Math.PI, () => wall(-w, w, [win(-1.8), win(1.8)])); for (const s of [-1, 1]) K.in(s * w, 0, 0, s * Math.PI / 2, () => wall(d0, d1, [win(0)]));
    if (q.k === 'cafe') { K.box(-2.9, 0.86, d1, -0.1, 0.93, d1 + 0.4, OAK, { skip: 'b' }); for (const x of [-2.4, -1.5, -0.6]) K.lathe([[0.16, 0], [0.04, 0.06], [0.04, 0.58], [0.17, 0.62], [0, 0.63]], 8, IRON, x, 0, d1 + 0.85); K.in(-1.5, 2.36, d1 + 0.07, 0, () => K.sign('CHOCKS', 1.7, 0.4, { bg: 0xe3b23c, fg: '#2b2f2c', font: 'Arial, sans-serif', weight: 800 })); for (let i = 0; i < 4; i++) K.lathe([[0.04, 0], [0.05, 0.1], [0, 0.1]], 6, CREAM, -2.5 + i * 0.16, 0.93, d1 + 0.24); }
    else { K.in(-1.6, 0.78, d1 + 0.02, 0, () => K.box(-0.7, -0.18, 0, 0.7, 0.05, 0.26, OAK)); for (let i = 0; i < 5; i++) K.bush(0.16, w * -1 + 1.1 + i * 0.26, 0.86, d1 + 0.16, 0x4f7a3c); }
  }
  // the ramp, and the roof: another deck, nose and tail turned up, on posts at the porch
  const rx = q.side * (q.hw - 1), z0 = mid + q.hd, [gx, gz] = q.place(rx, z0 + 3.4), gy = bare(gx, gz) + 0.02 - q.y; K.face([[rx - 0.8, gy, z0 + 3.4], [rx + 0.8, gy, z0 + 3.4], [rx + 0.8, 0, z0 - 0.02], [rx - 0.8, 0, z0 - 0.02]], OAK, { tex: BOARDS }); for (const s of [-1, 1]) { const a = [[rx + s * 0.8, gy - 0.1, z0 + 3.4], [rx + s * 0.8, gy - 0.4, z0], [rx + s * 0.8, 0, z0], [rx + s * 0.8, gy, z0 + 3.4]]; K.face(s > 0 ? a : a.reverse(), DARK); }
  if (!q.open) for (const s of [-1, 1]) K.box(s * (q.hw - 0.25) - 0.05, 0, mid + q.hd - 0.25, s * (q.hw - 0.25) + 0.05, h + 0.05, mid + q.hd - 0.15, CREAM);
  K.in(0, h + 0.2, mid, 0, () => { deck(K, L + 2.2, W + 0.5, { kick: 0.085, grip: 0x33363a, under: MAPLE, thick: 0.16, from: 0.16 }); for (const x of [-1, 1]) for (const [u, v] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]]) K.lathe([[0.09, 0], [0.09, 0.04], [0, 0.05]], 6, STEEL, x * (L / 2 - 1.1) + u, 0, v); });
  K.lamp(WARM, () => K.ball(0.09, q.side * (q.hw - 0.4), h - 0.12, mid + q.hd - 0.3, 0xf8e6bc, { n: 6 }));
}
function drawTop(T, bare) {
  const K = new Kit(75), [X, Z] = T.at, y = T.y;
  for (const q of T.sheds) K.in(q.x - X, q.y - y, q.z - Z, q.a, () => shed(K, q, bare));
  // what holds the big wheel: a truck's hanger stood on end, bolted to a slab. The step in front lets you put your ear to the bearing.
  const w = T.wheel; K.in(w.x - X, w.y - y, w.z - Z, 0, () => { const H = w.hub; K.box(-1.7, -0.3, -2.3, 1.7, 0.18, 0.7, 0xb7b1a4); K.slab([[-1.35, 0.18], [1.35, 0.18], [0.45, H - 0.3], [0.45, H + 0.45], [-0.45, H + 0.45], [-0.45, H - 0.3]], -2.05, -1.35, STEEL); for (const x of [-1.4, 1.4]) for (const z of [-2, 0.4]) K.lathe([[0.13, 0.18], [0.13, 0.27], [0, 0.3]], 6, 0x6a7072, x, 0, z);
    const a = w.step; K.box(-1.5, -0.2, 1.4, 1.5, a, 3.3, 0x8f6b42, { tex: BOARDS }); K.box(-1.55, a - 0.04, 1.36, 1.55, a + 0.005, 3.34, OAK, { skip: 'd' }); K.face([[-0.95, 0.02, 8.3], [0.95, 0.02, 8.3], [0.95, a, 3.3], [-0.95, a, 3.3]], OAK, { tex: BOARDS }); for (const s of [-1, 1]) { const f = [[s * 0.95, -0.2, 8.3], [s * 0.95, -0.2, 3.3], [s * 0.95, a, 3.3], [s * 0.95, 0.02, 8.3]]; K.face(s > 0 ? f : f.reverse(), 0x8f6b42); }
    K.rod([0.6, H, -1.9], [T.sheds[0].x - w.x - T.sheds[0].w / 2, H, -1.9], 0.06, STEEL, 6); });
  // a wall of wheels, softest at the top
  K.in(T.wall.x - X, T.wall.y - y, T.wall.z - Z, 0, () => { K.box(-2.1, -0.3, -0.12, 2.1, 2.3, 0, 0x5f4a36, { tex: BOARDS }); K.box(-2.2, 2.3, -0.25, 2.2, 2.38, 0.3, OAK, { skip: '' }); const c = new THREE.Color(); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { if (i > 2 && i < 6) continue; c.setHSL((0.02 + 0.9 * i / 9) % 1, 0.72, 0.52 - j * 0.05); K.in(-1.8 + i * 0.45, 0.35 + j * 0.42, 0.08, 0, () => wheel(K, 0.15, 0.14, [c.r, c.g, c.b], 8)); }
    // and decks down the middle of it, bellies out, for the shop (boardbench.js)
    [0xc8323a, 0x3f7f86, 0xc79a55, 0x8f4a5c, 0xd0783a, 0x5d7f8f].forEach((hue, i) => { const x = (i % 3 - 1) * 0.44, y = i < 3 ? 0.68 : 1.68, w = 0.12, h = 0.45, o = 0.07; K.face([[x - o, y - h, 0.05], [x + o, y - h, 0.05], [x + w, y - h + 0.12, 0.05], [x + w, y + h - 0.12, 0.05], [x + o, y + h, 0.05], [x - o, y + h, 0.05], [x - w, y + h - 0.12, 0.05], [x - w, y - h + 0.12, 0.05]], hue, { snow: 0 }); });
    K.in(0, 2.62, 0.02, 0, () => K.sign('Boards and wheels', 2.6, 0.42, { bg: 0x2b2f2c })); });
  for (const b of T.bales) K.in(b.x - X, b.y - y, b.z - Z, b.a, () => { for (let i = 0; i < b.n; i++) { const row = b.n > 3 ? (i < 3 ? 0 : i < 5 ? 1 : 2) : i < 2 ? 0 : 1, k = b.n > 3 ? i - [0, 3, 5][row] : i % 2, c = row ? [0, 2, 1][row] : b.n > 3 ? 3 : 2; K.put(0.98, 0.45, 0.5, i % 2 ? 0xd9b75c : 0xcfa94e, (k - (c - 1) / 2) * 1.03, row * 0.45 - (row ? 0 : 0.15), 0, { skip: '' }); } });
  K.in(T.bales[0].x - X + 2.1, T.bales[0].y - y, T.bales[0].z - Z + 0.2, 0.2, () => { K.box(-0.03, 0, -0.03, 0.03, 1.1, 0.03, DARK); K.in(0, 1.1, 0.04, 0, () => K.sign('Every corner\nhad one of us', 1.15, 0.56, { bg: 0x2b2f2c, line: false })); });
  return K.finish();
}
// The big wheel, turning about z at the frame's origin; old decks bolted round it for the wind to push.
function bigWheel(T) {
  const K = new Kit(76), r = T.wheel.r, w = 1.5; wheel(K, r, w, 0xe58a2f, 28, 0xf3ead6);
  K.in(0, 0, w * 0.4 + 0.01, 0, () => { const R = r * 0.44, ring = (a, b, z, c, n = 20) => { for (let i = 0; i < n; i++) { const p = (q, k) => [q * Math.cos(k * TAU / n), q * Math.sin(k * TAU / n), z]; K.face([p(a, i), p(b, i), p(b, i + 1), p(a, i + 1)], c, { snow: 0 }); } }; ring(R * 0.8, R, 0.05, STEEL); ring(R * 0.42, R * 0.8, 0.02, 0x596064); ring(R * 0.2, R * 0.42, 0.05, STEEL); ring(0, R * 0.2, 0.09, 0x6a7072, 6); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; K.ball(R * 0.15, R * 0.61 * Math.cos(a), R * 0.61 * Math.sin(a), 0.06, 0xd7dcde, { n: 6, snow: 0 }); } });
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; K.in(Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), -0.55, 0, () => K.in(0, 0, 0, 0.6, () => deck(K, 1.25, 0.34, { grip: 0x2a2c2e, under: PAINT[i], thick: 0.03 })), 0, a); }
  K.rod([0, 0, -1.6], [0, 0, -0.7], 0.16, STEEL, 8, { snow: 0 }); return K.finish();
}

// ---- Chains ----
function hut(K, h, i) {
  const n = 16, r = HUT.r, R = h.r, wood = [OAK, 0x8f6b42, 0xb08552, 0x9a7448][i], bark = 0x6b4c36, f = h.foot - h.y;
  // the deck is a disc too, right way up; the tree goes on through
  K.lathe([[R * 0.55, -0.5], [R - 0.12, -0.3], [R, -0.12], [R, 0], [0, 0]], 24, wood, 0, 0, 0, { tex: BOARDS }); K.sheltered(() => K.lathe([[0, -0.5], [R * 0.55, -0.5]], 24, DARK));
  K.lathe([[HUT.trunk * 1.5, f - 0.4], [HUT.trunk * 1.05, f + 0.9], [HUT.trunk * 0.95, -0.3], [HUT.trunk * 0.85, 4], [HUT.trunk * 0.5, 9]], 9, bark, 0, 0, 0, { turn: i * 0.3 }); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + i; K.rod([Math.sin(a) * 0.6, -2, Math.cos(a) * 0.6], [Math.sin(a) * R * 0.72, -0.4, Math.cos(a) * R * 0.72], 0.1, OAK, 4); }
  for (let k = 0; k < 4; k++) cone(K, 0, 6.2 + k * 2.1, 0, 3.4 - k * 0.7, 3.4, [0x3f6b48, 0x477650][k % 2], k * 0.4 + i);
  // the hut, round, its roof an upside-down disc with a stamp on it
  K.lathe([[r, 0], [r, 2.35]], n, wood, 0, 0, 0, { tex: SHINGLE }); K.lathe([[r + 0.05, 0], [r + 0.05, 0.22], [r, 0.26]], n, CREAM);
  const roof = [[r + 1.02, 2.2], [r + 1.08, 2.32], [r + 1.0, 2.55], [r + 0.5, 2.78], [r * 0.8, 2.95], [r * 0.72, 2.97, CREAM], [HUT.trunk * 0.8, 3.05]]; K.lathe(roof, 24, h.roof); K.sheltered(() => { K.lathe([[r * 0.95, 2.42], [r + 0.92, 2.42]], 24, CREAM); K.lathe([[r + 0.92, 2.42], [r + 1.02, 2.2]], 24, h.roof); });
  // which way it looks: between its ways on, windows on the other sides
  const ways = h.open.map(([x, z]) => Math.atan2(x, z)), gap = a => Math.min(...ways.map(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))));
  const face = ways[0]; K.in(Math.sin(face) * r, 0, Math.cos(face) * r, face, () => { door(K, 0.95, 1.95, h.roof === 0xe9e4d6 ? 0x35604e : h.roof, CREAM, `${h.k}-door`); }); for (let k = 1; k < 5; k++) { const a = face + k * TAU / 5; K.in(Math.sin(a) * r, 1.35, Math.cos(a) * r, a, () => porthole(K, 0.42, `${h.k}-${k}`)); }
  // the rail, open where a way comes to it, and a basket for a lamp by the door
  const N = 28, half = Math.asin(1.05 / (R - 0.1)), P = (a, y) => [Math.sin(a) * (R - 0.1), y, Math.cos(a) * (R - 0.1)]; for (let k = 0; k < N; k++) { const a = k * TAU / N, b = (k + 1) * TAU / N, open = gap((a + b) / 2) < half + 0.02; if (gap(a) >= half) K.rod(P(a, 0), P(a, RAIL + 0.05), 0.035, OAK, 4); if (open) continue; K.rod(P(a, RAIL), P(b, RAIL), 0.035, ROPE, 4); K.rod(P(a, RAIL * 0.5), P(b, RAIL * 0.5), 0.022, ROPE, 3); }
  const la = face + 0.62; K.in(Math.sin(la) * (r + 0.62), 1.0, Math.cos(la) * (r + 0.62), 0, () => basket(K, 0.72, { lit: true, pole: false })); K.rod([Math.sin(la) * (r + 0.62), 2.4, Math.cos(la) * (r + 0.62)], [Math.sin(la) * (r + 0.62), 2.0, Math.cos(la) * (r + 0.62)], 0.01, IRON, 3);
}
function planks(K, a, b, half, X, Y, Z) {                                       // boards across from a to b
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 0.36)), t = Math.atan2(b[0] - a[0], b[2] - a[2]), tip = Math.atan2(b[1] - a[1], L), len = Math.hypot(L, b[1] - a[1]);
  K.in(a[0] - X, a[1] - Y, a[2] - Z, t, () => { for (let i = 0; i < n; i++) K.box(-half, -0.07, (i + 0.08) * len / n, half, 0.005, (i + 0.92) * len / n, [OAK, 0x9a7448, 0xb48a56][(i * 7) % 3], { skip: 'd' }); }, -tip);
}
function drawChains(T, bare) {
  const K = new Kit(77), [X, Z] = T.at, Y = T.y, H = p => [p[0] - X, p[1] - Y, p[2] - Z], side = (p, u, v, s, up) => [p[0] - X + v * s, p[1] - Y + up, p[2] - Z - u * s];
  T.huts.forEach((h, i) => K.in(h.x - X, h.y - Y, h.z - Z, 0, () => hut(K, h, i)));
  const rails = (pts, ux, uz, half, post) => { for (const s of [-1, 1]) for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], at = (p, up) => side(p, ux, uz, s * half, up); K.rod(at(a, RAIL), at(b, RAIL), 0.035, ROPE, 4); K.rod(at(a, RAIL * 0.5), at(b, RAIL * 0.5), 0.02, ROPE, 3); if (post) K.rod(at(a, -0.1), at(a, RAIL + 0.06), 0.045, OAK, 4); else { K.rod(at(a, 0), at(a, RAIL), 0.018, ROPE, 3); K.rod(at(a, -0.06), at(b, -0.06), 0.04, ROPE, 4); } } };
  for (const b of T.bridges) { for (let k = 0; k + 1 < b.pts.length; k++) planks(K, b.pts[k], b.pts[k + 1], b.half, X, Y, Z); rails(b.pts, b.ux, b.uz, b.half); }
  for (const r of T.ramps) { planks(K, r.b, r.a, r.half, X, Y, Z); const n = 8, pts = Array.from({ length: n + 1 }, (_, i) => r.a.map((v, j) => v + (r.b[j] - v) * i / n)); rails(pts.slice(0, n), r.ux, r.uz, r.half, true); for (let i = 1; i < n; i++) { const p = pts[i], g = bare(p[0], p[2]) - p[1]; if (g > -0.35) continue; for (const s of [-0.8, 0.8]) { const [x, , z] = side(p, r.ux, r.uz, s, 0); K.rod([x, p[1] - Y + g - 0.2, z], [x, p[1] - Y - 0.05, z], 0.08, OAK, 5); } } }
  for (const [x, y, z, y0] of T.lamps) K.in(x - X, y0 - Y, z - Z, 0, () => { K.rod([0, -0.1, 0], [0, 2.05, 0], 0.035, OAK, 4); K.in(0, 0.72, 0, 0, () => basket(K, 0.85, { lit: true, pole: false, n: 8 })); });
  // the basket that wants a putt, its tee, and what it says on the post
  K.in(T.basket.x - X, T.basket.y - Y, T.basket.z - Z, 0, () => basket(K, 1, { n: 12 })); K.in(T.tee.x - X, T.tee.y - Y, T.tee.z - Z, T.tee.a, () => { K.box(-0.7, -0.2, -1.2, 0.7, 0.05, 0.5, 0xb9b4a8); K.box(1.0, 0, -0.04, 1.08, 1.35, 0.04, OAK); K.in(1.04, 1.3, -0.05, Math.PI, () => K.sign('Knock first', 1.05, 0.34, { bg: 0x35604e })); });
  { const g = T.gate; K.in(g.x - X, g.y - Y, g.z - Z, g.a, () => { const n = 14, P = (R, i, z) => { const a = i * Math.PI / n; return [R * Math.cos(a), 1.15 + R * Math.sin(a), z]; }; for (let i = 0; i < n; i++) for (const [z0, z1, s] of [[0.12, -0.12, 1]]) { K.face([P(1.02, i, z0), P(1.34, i, z0), P(1.34, i + 1, z0), P(1.02, i + 1, z0)], 0xd9603f); K.face([P(1.34, i, z1), P(1.02, i, z1), P(1.02, i + 1, z1), P(1.34, i + 1, z1)], 0xd9603f); K.face([P(1.34, i, z0), P(1.34, i, z1), P(1.34, i + 1, z1), P(1.34, i + 1, z0)], 0xd9603f); K.face([P(1.02, i, z1), P(1.02, i, z0), P(1.02, i + 1, z0), P(1.02, i + 1, z1)], CREAM); } for (const s of [-1, 1]) K.box(Math.min(s * 1.02, s * 1.34), -0.2, -0.12, Math.max(s * 1.02, s * 1.34), 1.15, 0.12, 0xd9603f, { skip: '' }); }); }
  // the wall of lost discs, a name on every one
  K.in(T.wall.x - X, T.wall.y - Y, T.wall.z - Z, 0, () => { for (const x of [-2.6, 2.6]) K.box(x - 0.07, -0.3, -0.07, x + 0.07, 2.5, 0.07, DARK); K.box(-2.6, 0.45, -0.06, 2.6, 2.3, 0, 0x5f4a36, { tex: BOARDS, skip: '' }); K.lathe([[0, 0]], 3, OAK); K.box(-2.8, 2.5, -0.3, 2.8, 2.57, 0.35, 0x35604e, { skip: '' });
    const c = new THREE.Color(); for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { const q = (i * 7 + j * 11) % 23; if (q === 5) continue; c.setHSL(((q * 0.137) + 0.02) % 1, 0.72, 0.36 + 0.07 * (q % 3)); K.in(-2.38 + i * 0.366 + (j % 2) * 0.05, 0.66 + j * 0.355, 0.05, 0, () => disc(K, 0.155, [c.r, c.g, c.b], CREAM, 9), Math.PI / 2 + 0.12); } });
  // the dyeing: tubs under the dye house, and the wet ones along a line
  { const h = T.huts[1]; K.in(h.x - X, h.foot - Y, h.z - Z, 0, () => { for (const [a, c] of [[0.5, 0xc84a8a], [1.2, 0x2f6fb0], [1.9, 0xe3b23c]]) { const x = Math.sin(a) * 2.6, z = Math.cos(a) * 2.6, y = bare(h.x + x, h.z + z) - h.foot; K.lathe([[0.42, y - 0.1], [0.48, y + 0.5], [0.44, y + 0.5], [0.4, y + 0.4]], 12, OAK, x, 0, z); K.lathe([[0.42, y + 0.42], [0, y + 0.42]], 12, c, x, 0, z, { snow: 0 }); } K.rod([-2.6, 1.9, 2.2], [2.6, 1.9, 3], 0.012, ROPE, 3); for (let i = 0; i < 9; i++) K.in(-2.3 + i * 0.57, 1.72, 2.25 + i * 0.09, 0.15, () => disc(K, 0.15, PAINT[(i * 3) % 8], PAINT[(i * 5 + 2) % 8], 10), Math.PI / 2); }); }
  for (const [x, z, a] of [[584.6, -80.6, 2.3], [592.4, -86.6, -0.9]]) K.in(x - X, bare(x, z) - Y, z - Z, a, () => bench(K, OAK, DARK));
  // the lift's gallows, out from the dye house's roof
  { const h = T.huts[1], L = T.lift, up = L.high - Y + 3.9; K.rod([h.x - X, up - 0.5, h.z - Z], [L.x - X, up, L.z - Z], 0.12, OAK, 5); K.in(L.x - X, up - 0.15, L.z - Z, 0, () => wheel(K, 0.3, 0.12, IRON, 12, STEEL)); }
  return K.finish();
}
function liftMesh() {
  const K = new Kit(78), r = LIFT.r, n = 14; K.lathe([[0, -0.16], [r, -0.12], [r, 0], [0, 0]], n, OAK, 0, 0, 0, { tex: BOARDS });
  for (let i = 0; i < n; i++) { const a = i * TAU / n, b = (i + 1) * TAU / n, P = (t, y, R = r) => [Math.sin(t) * R, y, Math.cos(t) * R]; if (Math.abs(Math.cos((a + b) / 2)) < 0.72) { K.rod(P(a, 0), P(a, RAIL), 0.02, STEEL, 3); K.rod(P(b, 0), P(b, RAIL), 0.02, STEEL, 3); for (const y of [RAIL * 0.33, RAIL * 0.66, RAIL]) K.rod(P(a, y), P(b, y), 0.022, STEEL, 3); } K.rod(P(a, 2.5), P(a, 3.3, 0.12), 0.014, 0xd5dade, 3); }
  K.lathe([[r - 0.06, 2.35], [r + 0.03, 2.35], [r + 0.03, 2.6], [r - 0.06, 2.6]], n, 0xf2c531); for (const t of [Math.PI / 2, -Math.PI / 2]) K.rod([Math.sin(t) * r, 0, 0], [Math.sin(t) * r, 2.4, 0], 0.035, STEEL, 4); K.lamp(WARM, () => K.ball(0.1, 0, 2.7, 0, 0xf8e6bc, { n: 6 })); return K.finish();
}
function leafMesh(s) { const K = new Kit(79 + s), n = 7, pts = [[0, 0]]; pts.push([s * 1.0, 0]); for (let i = 0; i <= n; i++) { const a = i * Math.PI / 2 / n; pts.push([s * 1.0 * Math.cos(a), 1.15 + 1.0 * Math.sin(a)]); } const q = s > 0 ? pts : pts.reverse(); K.in(-s * 1.0, 0, 0, 0, () => { K.slab(q, -0.04, 0.04, 0x35604e, { tex: BOARDS }); }); return K.finish(); }

// Everything, stood on the land. bare(x, z): the ground under any floor. Each town: { group, still (its own mesh), and what moves }.
export function drawHobbyTowns(HOBBY, bare) {
  const at = (g, x, y, z) => { g.position.set(x, y, z); return g; }, all = {};
  { const T = HOBBY.cup, group = new THREE.Group(), ball = at(ballMesh(), T.ball.x, T.ball.y, T.ball.z); group.add(at(drawCup(T, bare), T.at[0], T.y, T.at[1]), ball); all.cup = { group, ball, parts: [group.children[0], ball] }; }
  if (HOBBY.top) { const T = HOBBY.top, group = new THREE.Group(), w = at(bigWheel(T), T.wheel.x, T.wheel.y + T.wheel.hub, T.wheel.z); group.add(at(drawTop(T, bare), T.at[0], T.y, T.at[1]), w); all.top = { group, wheel: w, parts: [group.children[0], w] }; }
  if (HOBBY.chains) { const T = HOBBY.chains, group = new THREE.Group(), L = at(liftMesh(), T.lift.x, T.lift.low, T.lift.z), g = T.gate, gate = at(new THREE.Group(), g.x, g.y, g.z), leaves = [-1, 1].map(s => at(leafMesh(s), s * 1.0, 0, 0)); L.rotation.y = Math.atan2(T.lift.u[0], T.lift.u[1]); gate.rotation.y = g.a; gate.add(...leaves);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: ROPE })); group.add(at(drawChains(T, bare), T.at[0], T.y, T.at[1]), L, gate, cord); all.chains = { group, lift: L, gate, leaves, cord, parts: [group.children[0], L, ...leaves] }; }
  return all;
}
