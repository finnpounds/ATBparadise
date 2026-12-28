// How Last Chair looks (lastchair.js says where everything is): steep little houses whose roofs come down to the snow, in faded ski-poster colours with candy-striped edges and round windows,
// each with a February door upstairs for when the snow is up to it; a cocoa hatch that is a mug; a room for drying boots; and what a ski town leaves lying about. Looks only.
// Drawn with countryBuildings.js's Kit, a few neighbours to a mesh: a whole clump of houses is one draw call, and one more for its snow while any lies.
import * as THREE from 'three';
import { Kit, smokes } from './countryBuildings.js';
import { PLACES, SEATS, FIRE, TOW, FENCES, POLES, WIRES, RUN_WAY } from './lastchair.js';

const CREAM = 0xf3e7cf, SALMON = 0xd98872, MUSTARD = 0xd6a040, POWDER = 0x8fb4c4, ROSE = 0xb4473c, TEAL = 0x33595c, NAVY = 0x2c4058, BLUE = 0x3f74a8, RED = 0xb93f36, WOOD = 0x9a744c, DARK = 0x4a3526, OLD = 0x8f887b, IRON = 0x2b3033, STEEL = 0x9aa0a6, GLASS = 0x4c6573, SKYLIT = 0x8fa9b5, PINK = 0xe2a9a0, COCOA = 0x5a3423;
const SKIS = [0xc9472f, 0x3f74a8, 0xd6a040, 0x3b7d58, 0xf3e7cf, 0x8a4a5e, 0x2c4058];
const { sin, cos, PI } = Math;

// ---- The town's own shapes, in a Kit.
// A round window in a wall's frame: a ring, glass, a cross of bars.
function round(k, id, u, v, r, trim, { bars = true, z = 0.03 } = {}) {
  const n = 14, p = (i, q, d) => [u + cos(i / n * 2 * PI) * q, v + sin(i / n * 2 * PI) * q, d];
  for (let i = 0; i < n; i++) {
    k.quad(p(i, r, z + 0.05), p(i, r + 0.13, z + 0.05), p(i + 1, r + 0.13, z + 0.05), p(i + 1, r, z + 0.05), trim);
    k.quad(p(i, r + 0.13, z + 0.05), p(i, r + 0.13, 0), p(i + 1, r + 0.13, 0), p(i + 1, r + 0.13, z + 0.05), trim);
    if (!id) k.tri([u, v, z], p(i, r, z), p(i + 1, r, z), CREAM);
  }
  if (id) k.glass(u - r, u + r, v - r, v + r, () => k.glow(id, 0.95, () => { for (let i = 0; i < n; i++) k.tri([u, v, z], p(i, r, z), p(i + 1, r, z), i < n / 2 ? SKYLIT : GLASS); }, true));
  if (bars) { k.box(0.05, r * 2, 0.04, trim, u, v, z + 0.03, { no: 'btu' }); k.box(r * 2, 0.05, 0.04, trim, u, v, z + 0.032, { no: 'blr' }); }
  if (id) { const a = k.at([u, v, 0.05]), w = k.f[2]; k.window1(id, a, r * 1.7, r * 1.7, Math.atan2(w[0], w[2])); }
}
// One ski, stood up: its foot at (x, y, z), leaning by `lean` and `roll`.
function ski(k, x, y, z, len, color, { yaw = 0, lean = 0, roll = 0 } = {}) {
  k.put(x, y, z, [lean, yaw, roll], () => { k.box(0.085, len, 0.022, color, 0, len / 2, 0, { by: 0.06 }); k.box(0.075, 0.2, 0.022, color, 0, len + 0.08, -0.035, { r: [-0.42, 0, 0], by: 0.02 }); k.box(0.075, 0.3, 0.06, 0x2b2f35, 0, len * 0.46, 0.03, { no: 'b' }); });
}
const pair = (k, x, y, z, len, c, o = {}) => { ski(k, x - 0.05, y, z, len, c, { ...o, roll: 0.02 }); ski(k, x + 0.05, y, z, len, c, { ...o, roll: -0.02 }); };
// Striped boards up the two edges of a gable, with crossed skis on the point.
function candy(k, w, eave, peak, z, a, b, out = 0.35) {
  const m = (peak - eave) / (w / 2), n = Math.round(Math.hypot(w / 2 + out, peak - eave) / 0.42), p = (e, t) => [e * (w / 2 + out) * (1 - t), eave - m * out + 0.1 + (peak - eave + m * out) * t, z];
  for (const e of [-1, 1]) for (let i = 0; i < n; i++) k.beam(p(e, i / n), p(e, (i + 1) / n), 0.07, 0.34, i % 2 ? a : b, { by: 0.02, no: 'fb' });
  for (const e of [-1, 1]) k.put(0, peak + 0.05, z, [0, 0, e * 0.42], () => ski(k, 0, -0.5, 0.03 * e, 1.5, e < 0 ? a : b));
}
// A house that is nearly all roof. front(L): draws on its front wall, in that wall's frame; holes in it as Kit.face has them.
function steep(k, { w, d, eave, peak, over = 0.5, wall, roof, stripes, holes = [], back = 0.3 }, front) {
  k.box(w - 0.1, 1.2, d - 0.1, 0x6f6c65, 0, -0.55, 0, { no: 'u' });
  k.gable({ x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, along: 'z', eave, peak, out: 0.35, ends: [back, over], lift: 0.12, color: roof, kind: 'shingle', course: 0.55, piece: 1.1, trim: stripes[0], under: 0xb99a72, deep: 0.34, icicles: true });
  const G = [[0, eave], [w / 2, peak], [w, eave]];
  k.wall([-w / 2, d / 2], [w / 2, d / 2], 0, L => { k.face(L, 0, G, 'board', wall, holes, { dv: 0.42 }); front(L); });
  k.wall([w / 2, -d / 2], [-w / 2, -d / 2], 0, L => { k.face(L, 0, G, 'board', wall, [], { dv: 0.6 }); round(k, `${k.n++}b`, L / 2, peak * 0.45, Math.min(0.5, w * 0.1), stripes[0]); });
  candy(k, w, eave, peak, d / 2 + over + 0.03, ...stripes);
}
// A hole in a front with somebody's room behind it: always lit while anybody is in. u0..u1, v0..v1 of the hole, `deep` in.
function room(k, id, u0, u1, v0, v1, deep, color, draw) {
  const a = u0 - 0.35, b = u1 + 0.35, c = v1 + 0.25;
  k.glow(id, 0.52, () => {
    k.quad([a, 0, -deep], [b, 0, -deep], [b, c, -deep], [a, c, -deep], color);
    k.quad([a, 0, -0.05], [a, 0, -deep], [a, c, -deep], [a, c, -0.05], color); k.quad([b, 0, -deep], [b, 0, -0.05], [b, c, -0.05], [b, c, -deep], color);
    k.quad([a, c, -deep], [b, c, -deep], [b, c, -0.05], [a, c, -0.05], CREAM); k.quad([a, 0.02, -0.05], [b, 0.02, -0.05], [b, 0.02, -deep], [a, 0.02, -deep], WOOD);
    draw?.(-deep);
  });
  const p = k.at([(u0 + u1) / 2, (v0 + v1) / 2, 0.05]), n = k.f[2]; k.window1(id, p, u1 - u0, v1 - v0, Math.atan2(n[0], n[2])); Object.assign(k.windows.find(q => q.id === id), { shop: true });
}
// A door, set a little proud of the battens, dark behind its planks.
function door(k, u, v, w, h, color, o) { k.put(0, 0, 0.045, [], () => { k.box(w, h, 0.02, IRON, u, v + h / 2, -0.012, { no: 'btu' }); k.door(u, v, w, h, color, o); }); }
// The upstairs door, a ladder to it, and its month.
function february(k, u, v, color, trim, { h = 1.35, w = 0.62, side = 0.75 } = {}) {
  door(k, u, v, w, h, color, { trim, planks: 3 }); k.box(w + 0.5, 0.06, 0.4, trim, u, v - 0.02, 0.2, { s: 0.14 });
  const L = Math.hypot(v, 0.75), x = u + side; for (const e of [-0.2, 0.2]) k.beam([x + e, 0, 0.95], [x + e, v + 0.5, 0.12], 0.05, 0.07, WOOD);
  for (let i = 1; i < (v + 0.4) / 0.34; i++) { const t = i * 0.34 / (v + 0.5); k.box(0.42, 0.04, 0.05, WOOD, x, i * 0.34, 0.95 - 0.83 * t); }
  k.board('FEBRUARY', u, v + h + 0.36, 0.05, 0.92, 0.22, CREAM, trim, { tall: 0.13 });
}
// A chair off a lift, two people wide, its seat's top at y, looking along +z. hung: from a bar that high. Or on runners.
function chair(k, x, y, z, yaw, { hung = 0, color = ROSE } = {}) {
  k.put(x, y, z, [0, yaw], () => {
    for (let i = 0; i < 4; i++) k.box(1.24, 0.03, 0.095, color, 0, -0.02, 0.18 - i * 0.115, { by: 0.08, s: i === 1 && !hung ? 0.05 : 0 });
    for (let i = 0; i < 4; i++) k.box(1.24, 0.1, 0.03, color, 0, 0.14 + i * 0.125, -0.25 - i * 0.035, { r: [-0.25, 0, 0], by: 0.08, s: i === 3 && !hung ? 0.1 : 0 });
    for (const e of [-0.66, 0.66]) { k.beam([e, -0.05, 0.26], [e, -0.05, -0.26], 0.045, 0.045, STEEL); k.beam([e, -0.05, -0.26], [e, 0.66, -0.42], 0.045, 0.045, STEEL); k.beam([e, 0.25, -0.3], [e, 0.25, 0.2], 0.04, 0.04, STEEL); }
    if (hung) { for (const e of [-0.66, 0.66]) k.beam([e, 0.66, -0.42], [e * 0.2, 1.15, -0.2], 0.045, 0.045, STEEL); k.beam([-0.14, 1.15, -0.2], [0.14, 1.15, -0.2], 0.05, 0.05, STEEL); k.beam([0, 1.15, -0.2], [0, hung - y, 0], 0.055, 0.055, STEEL); k.box(0.1, 0.12, 0.34, IRON, 0, hung - y, 0); }
    else for (const e of [-0.6, 0.6]) { for (const q of [-0.2, 0.2]) k.beam([e, -0.05, q], [e, -y + 0.05, q], 0.05, 0.05, WOOD); k.beam([e, -y + 0.04, -0.5], [e, -y + 0.04, 0.5], 0.08, 0.06, WOOD); }
  });
}
function lantern(k, x, y, z, s = 1.3) { k.lamp(x, y, z, s, IRON); }
const post = (k, x, z, h, c = WOOD, w = 0.12) => k.box(w, h + 0.5, w, c, x, h / 2 - 0.25, z, { no: 'u', s: 0.1 });

// ---- The bar: the big one in the middle.
function bar(k) {
  const W = 11, D = 8.5, peak = 10.4, eave = 0.5, u0 = 2.9, u1 = 8.1;
  steep(k, { w: W, d: D, eave, peak, over: 1.9, wall: SALMON, roof: TEAL, stripes: [CREAM, ROSE], holes: [[u0, 1.1, u1, 2.75]] }, L => {
    const m = L / 2;
    room(k, 'bar', u0, u1, 1.1, 2.75, 3.2, 0xc9854f, z => {
      for (const y of [1.35, 1.85, 2.35]) { k.box(4.6, 0.05, 0.24, DARK, m, y, z + 0.13); for (let i = 0; i < 19; i++) if (k.dice() < 0.85) { const h = 0.2 + k.dice() * 0.14; k.tub(0.022, 0.05, h, 5, [0x3f6f4a, 0xc98a3c, 0xb93f36, 0xe9d9b0, 0x3f74a8][(k.dice() * 5) | 0], m - 2.15 + i * 0.24, y + 0.03 + h / 2, z + 0.13); } }
      k.box(5, 0.9, 0.5, DARK, m, 0.45, -0.75, { by: 0.02 });
    });
    k.box(u1 - u0 + 0.5, 0.09, 0.62, WOOD, m, 1.1, 0.16); k.box(u1 - u0 + 0.3, 0.16, 0.12, CREAM, m, 2.83, 0.05);
    for (const e of [-1, 1]) k.box(0.14, 1.75, 0.12, CREAM, e < 0 ? u0 - 0.07 : u1 + 0.07, 1.95, 0.05);
    for (let i = 0; i < 9; i++) k.box(0.56, 0.95, 0.05, i % 2 ? CREAM : ROSE, u0 + (i + 0.5) * (u1 - u0) / 9, 0.55, 0.03, { no: 'btu', by: 0.03 });
    for (let i = 0; i < 5; i++) { const x = m - 1.9 + i * 0.95; if (i !== 2) k.tub(0.045, 0.04, 0.13, 7, [0xe9c46a, CREAM][i % 2], x, 1.21, 0.2); }
    for (const [u, word] of [[1.72, 'IN'], [L - 1.72, 'OUT']]) { door(k, u, 0, 0.86, 1.92, TEAL, { trim: CREAM, planks: 3, light: 'bar2' }); k.board(word, u, 2.32, 0.07, 0.5, 0.2, CREAM, TEAL, { tall: 0.13 }); }
    k.board('LAST CHAIR', m, 3.62, 0.09, 4.6, 0.82, CREAM, ROSE, { tall: 0.5 });
    round(k, 'bar3', m, 5.35, 0.78, CREAM);
    // The clock: two skis for hands. It says ten past four, when the last chair goes.
    round(k, null, m, 7.55, 0.52, ROSE, { bars: false }); for (let i = 0; i < 12; i++) k.box(0.03, 0.09, 0.02, IRON, m + sin(i * PI / 6) * 0.43, 7.55 + cos(i * PI / 6) * 0.43, 0.05, { r: [0, 0, -i * PI / 6] });
    k.put(m, 7.55, 0.07, [0, 0, -2.18], () => ski(k, 0, -0.05, 0, 0.2, NAVY)); k.put(m, 7.55, 0.09, [0, 0, -1.05], () => ski(k, 0, -0.05, 0, 0.32, RED));
    for (const e of [-1, 1]) round(k, `bar${e}`, m + e * 1.75, 5.05, 0.34, CREAM);
  });
  // The beam under the overhang, off which hang four seats of the old lift.
  k.beam([-3.75, 3.0, D / 2 + 1.05], [3.75, 3.0, D / 2 + 1.05], 0.16, 0.2, DARK);
  for (const e of [-1, 1]) { k.beam([e * 3.4, 2.95, D / 2 + 1.05], [e * 3.4, 3.7, D / 2 + 0.02], 0.1, 0.1, DARK); chair(k, e * 1.4, 0.62, D / 2 + 1.05, PI, { hung: 2.95 }); lantern(k, e * 3, 2.55, D / 2 + 1.05); }
  k.box(0.7, 2.6, 0.7, 0x8d8a82, 1.9, 9, -1.8, { s: 0.2 }); k.box(0.86, 0.14, 0.86, CREAM, 1.9, 10.2, -1.8);
  k.smoke.push({ x: 1.9, y: 10.5, z: -1.8 });
}
// The two sisters' sheds: one drawing, two colours each way round.
function waxShed(k, name, own, other, flip) {
  steep(k, { w: 3.6, d: 4.2, eave: 0.4, peak: 6.4, over: 0.75, wall: own, roof: other, stripes: [CREAM, other], holes: [[1.05, 1.05, 2.55, 1.95]] }, L => {
    const m = L / 2, id = `wax${name}`;
    room(k, id, 1.05, 2.55, 1.05, 1.95, 2, 0xd9b98a, z => { for (const y of [1.2, 1.6]) for (let i = 0; i < 7; i++) k.tub(0.09, 0.09, 0.1, 8, own, m - 0.75 + i * 0.25, y, z + 0.14); });
    k.box(1.75, 0.08, 0.5, WOOD, m, 1.03, 0.2); for (const e of [-1, 1]) k.box(0.12, 1.02, 0.1, CREAM, m + e * 0.81, 1.5, 0.05); k.box(1.74, 0.12, 0.12, CREAM, m, 2.02, 0.05);
    for (let i = 0; i < 5; i++) k.box(0.33, 0.9, 0.04, i % 2 ? CREAM : other, m + (i - 2) * 0.34, 0.5, 0.02, { no: 'btu', by: 0.02 });
    k.board(name, m, 2.42, 0.08, 1.5, 0.42, CREAM, own, { tall: 0.27 });
    february(k, m, 3.05, other, CREAM, { h: 1.05, w: 0.5, side: flip * 1.0 });
    k.tub(0.07, 0.07, 0.07, 8, own, m + flip * 0.45, 1.12, 0.24); k.box(0.16, 0.07, 0.1, STEEL, m - flip * 0.35, 1.12, 0.25); k.box(0.03, 0.05, 0.16, DARK, m - flip * 0.35, 1.2, 0.25);
  });
  // A tin of it, the size of a drum, on a post.
  k.put(flip * 2.35, 0, 2.5, [0, 0, 0], () => { post(k, 0, 0, 1.5, CREAM); k.tub(0.46, 0.46, 0.34, 16, own, 0, 1.78, 0.1, { lie: true, end: own }); k.tub(0.37, 0.37, 0.03, 16, CREAM, 0, 1.78, 0.28, { lie: true, end: CREAM }); k.text('WAX', 0, 1.78, 0.31, 0.24, own); });
  pair(k, -flip * 1.55, 0, 2.42, 1.75, other, { lean: -0.12 });
}
function hut(k) {
  steep(k, { w: 6, d: 5, eave: 0.6, peak: 8, over: 0.8, wall: MUSTARD, roof: NAVY, stripes: [CREAM, NAVY], holes: [[0.95, 1.05, 2.15, 1.88]] }, L => {
    const m = L / 2;
    room(k, 'hut', 0.95, 2.15, 1.05, 1.88, 2.2, 0xcfa468, z => { for (let i = 0; i < 8; i++) pair(k, 0.5 + i * 0.22, 0.1, z + 0.1, 1.6 + 0.1 * (i % 3), SKIS[i % 7]); });
    k.box(1.4, 0.08, 0.5, WOOD, 1.55, 1.03, 0.2); for (const e of [-1, 1]) k.box(0.1, 0.95, 0.1, CREAM, 1.55 + e * 0.64, 1.46, 0.05); k.box(1.38, 0.11, 0.12, CREAM, 1.55, 1.93, 0.05); k.board('SKIS LENT', 1.55, 0.62, 0.05, 1.15, 0.26, NAVY, CREAM, { tall: 0.14 });
    door(k, m, 0, 0.95, 2.05, NAVY, { trim: CREAM, light: 'hut2' });
    k.board('SKI SHOP', m, 2.85, 0.08, 2.1, 0.55, CREAM, NAVY, { tall: 0.34 }); k.text('ALL SIZES. MOSTLY.', m, 3.42, 0.05, 0.13, CREAM);
    february(k, m, 4.0, ROSE, CREAM, { side: 1.3 }); round(k, 'hut3', m, 6.35, 0.3, CREAM);
  });
  // The rack against the wall, and a bench beyond the corner.
  k.put(1.95, 0, 2.62, [], () => { for (const y of [0.35, 1.25]) k.box(1.7, 0.07, 0.09, WOOD, 0, y, 0.12, { s: 0.05 }); for (const e of [-0.82, 0.82]) k.box(0.08, 1.4, 0.3, WOOD, e, 0.7, 0.06); for (let i = 0; i < 6; i++) pair(k, -0.66 + i * 0.264, 0.05, 0.36, 1.6 + 0.12 * ((i * 5) % 4), SKIS[(i * 3) % 7], { lean: -0.13 }); });
  k.bench(4.15, 0, 2.42, 1.7, 0, { back: true, color: MUSTARD, legs: NAVY, s: 0.1 });
}
// Boots, drying: rows of them on pegs over hot pipes.
function boot(k, x, y, z, color, s = 1) { k.box(0.11 * s, 0.09 * s, 0.27 * s, color, x, y, z + 0.05 * s, { by: 0.05 }); k.box(0.11 * s, 0.24 * s, 0.13 * s, color, x, y + 0.15 * s, z - 0.03 * s, { r: [0.14, 0, 0], by: 0.05 }); k.box(0.12 * s, 0.025 * s, 0.05 * s, STEEL, x, y + 0.13 * s, z + 0.035 * s); k.box(0.12 * s, 0.025 * s, 0.05 * s, STEEL, x, y + 0.2 * s, z + 0.035 * s); }
function boots(k) {
  const W = 6.4, D = 4.6, F = 0.14, lo = 2.3, hi = 5.0;
  k.box(W, 1.2, D, 0x6f6c65, 0, F - 0.63, 0, { no: 'ut' }); k.boards(-W / 2, W / 2, -D / 2, D / 2, F, WOOD);
  // Inside it is warm: the walls glow, the pipes glow more.
  k.glow('boots', 0.42, () => {
    k.wall([-W / 2 + 0.1, -D / 2 + 0.12], [W / 2 - 0.1, -D / 2 + 0.12], F, L => k.face(L, 0, 2.5, 'board', MUSTARD, [], { dv: 0.4 }));
    k.wall([-W / 2 + 0.12, D / 2], [-W / 2 + 0.12, -D / 2], F, L => k.face(L, 0, [[0, 2.75], [L * 0.42, 4.3], [L, 2.5]], 'board', MUSTARD, [], { dv: 0.46 })); k.wall([W / 2 - 0.12, -D / 2], [W / 2 - 0.12, D / 2], F, L => k.face(L, 0, [[0, 2.5], [L * 0.58, 4.3], [L, 2.75]], 'board', MUSTARD, [], { dv: 0.46 }));
    for (const [y, n] of [[1.4, 13], [1.98, 13]]) { k.box(5.8, 0.05, 0.1, DARK, 0, F + y - 0.1, -D / 2 + 0.2); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.43; for (const e of [-0.075, 0.075]) boot(k, x + e, F + y, -D / 2 + 0.34, [RED, BLUE, 0x23272c, CREAM, 0x3b7d58, MUSTARD, 0x8a4a5e][(i * 3 + n + (y > 2 ? 2 : 0)) % 7]); } }
  });
  k.glow('pipes', 1, () => { for (const y of [0.28, 0.52, 0.76, 1.0]) k.tub(0.045, 0.045, 5.7, 6, 0xf0793a, 0, F + y, -D / 2 + 0.24, { r: [0, 0, PI / 2] }); });
  for (const e of [-1, 1]) k.tub(0.07, 0.07, 1.15, 6, ROSE, e * 2.85, F + 0.6, -D / 2 + 0.24);
  k.window1('boots', [0, 1.4, D / 2], 5.6, 2, 0); Object.assign(k.windows.find(w => w.id === 'boots'), { shop: true }); k.window1('pipes', [0, 1, 0], 0.1, 0.1, 0);
  // Outside: board walls, one long roof that comes down to the snow at the back, posts and stripes along the front.
  const over = 1.2, G = [[0, lo + 0.9], [D * 0.42, hi - 0.3], [D, 2.6]];
  k.wall([W / 2, D / 2], [W / 2, -D / 2], 0, L => k.face(L, 0, G, 'board', PINK, [], { dv: 0.46 })); k.wall([-W / 2, -D / 2], [-W / 2, D / 2], 0, L => k.face(L, 0, G.map(([u, v]) => [D - u, v]).reverse(), 'board', PINK, [], { dv: 0.46 }));
  k.wall([W / 2, -D / 2], [-W / 2, -D / 2], 0, L => k.face(L, 0, 2.7, 'board', PINK, [], { dv: 0.6 }));
  const rz = D / 2 - D * 0.42, y1 = hi - 0.16, o = { color: ROSE, kind: 'shingle', course: 0.5, piece: 1.1, trim: CREAM, under: 0xb99a72, deep: 0.34, icicles: true }, x = W / 2 + 0.4, f = D / 2 + over, yf = lo + 1.04 - over * (hi - 1.2 - lo) / (D * 0.42);
  k.slope([-x, yf, f], [x, yf, f], [x, y1, rz], [-x, y1, rz], o); k.slope([x, 2.45, -D / 2 - 0.5], [-x, 2.45, -D / 2 - 0.5], [-x, y1, rz], [x, y1, rz], o); k.beam([-x, y1 + 0.03, rz], [x, y1 + 0.03, rz], 0.24, 0.1, CREAM);
  for (const e of [-1, 1]) { k.box(0.16, yf + 0.3, 0.16, CREAM, e * (W / 2 - 0.05), (yf + 0.3) / 2, D / 2 + 0.05); lantern(k, e * (W / 2 - 0.05), yf - 0.35, D / 2 + 0.28); }
  for (let i = 0; i < 16; i++) k.box((W + 0.8) / 16, 0.26, 0.05, i % 2 ? CREAM : ROSE, -x + (i + 0.5) * (W + 0.8) / 16, yf - 0.17, f + 0.04, { by: 0.02 });
  k.put(0, yf + 0.62, f - 0.05, [], () => k.board('BOOT ROOM', 0, 0, 0, 3, 0.55, CREAM, ROSE, { tall: 0.34 }));
  // A bench down the middle, lids of slats, and one odd boot under it.
  k.put(0, F, -1.15, [], () => { for (let i = 0; i < 3; i++) k.box(5.2, 0.05, 0.13, WOOD, 0, 0.44, -0.16 + i * 0.15); for (const u of [-2.3, 0, 2.3]) k.box(0.1, 0.42, 0.4, DARK, u, 0.21, 0); boot(k, 1.35, 0.05, 0.05, RED, 1.05); });
  // The pipe up through the roof, and the steam off it all.
  k.tub(0.16, 0.16, 2.2, 8, STEEL, -2, 4.7, -0.7); k.tub(0.05, 0.27, 0.2, 8, STEEL, -2, 5.9, -0.7, { s: 0.08 }); k.smoke.push({ x: -2, y: 6, z: -0.7 });
}
// The cocoa hatch. The builder heard "mug".
function mug(k) {
  const n = 18, R = 1.32, H = 2.5, p = (i, r, y) => [sin(i / n * 2 * PI) * r, y, cos(i / n * 2 * PI) * r];
  for (let i = 0; i < n; i++) {
    const open = i === 0 || i === n - 1 || i === 1 || i === n - 2;                                           // the hatch looks along +z
    const band = (y0, y1, c, r0 = R, r1 = R) => k.quad(p(i, r0, y0), p(i + 1, r0, y0), p(i + 1, r1, y1), p(i, r1, y1), c);
    band(-0.6, 0, 0x6f6c65); band(0, 0.35, ROSE, R * 0.95, R); if (!open) band(0.35, 1.05, CREAM), band(1.05, 1.95, CREAM); else band(0.35, 1.05, CREAM);
    band(1.95, 2.2, ROSE); band(2.2, H, CREAM); band(H, H + 0.07, CREAM, R, R + 0.09); k.quad(p(i, R + 0.09, H + 0.07), p(i + 1, R + 0.09, H + 0.07), p(i + 1, R - 0.05, H + 0.07), p(i, R - 0.05, H + 0.07), CREAM); k.tri([0, H - 0.04, 0], p(i, R, H - 0.04), p(i + 1, R, H - 0.04), COCOA);
    if (!open) { const q = R * 0.94; k.glow('mug', 0.5, () => { k.quad(p(i + 1, q, 0), p(i, q, 0), p(i, q, 1.95), p(i + 1, q, 1.95), 0xd9b98a); }); }
    k.glow('mug', 0.5, () => { k.tri([0, 1.94, 0], p(i + 1, R, 1.94), p(i, R, 1.94), CREAM); k.tri([0, 0.03, 0], p(i, R, 0.03), p(i + 1, R, 0.03), WOOD); });
  }
  k.window1('mug', [0, 1.5, R], 1.6, 0.9, 0); Object.assign(k.windows.find(w => w.id === 'mug'), { shop: true });
  k.box(1.75, 0.08, 0.5, WOOD, 0, 1.05, R + 0.08); for (let i = 0; i < 3; i++) k.tub(0.05, 0.045, 0.1, 7, [ROSE, CREAM, MUSTARD][i], 0.35 + i * 0.16, 1.14, R + 0.14);
  // The cream, the handle, a spoon, and what it is called.
  for (const [x, y, z, s] of [[-0.45, 0, 0.3, 0.72], [0.5, 0, 0.35, 0.68], [0.1, 0.02, -0.5, 0.75], [0, 0.42, 0.05, 0.62], [0.12, 0.82, 0.02, 0.36]]) k.lump(s, 0xfbf5e8, x, H + 0.12 + y, z, [1, 0.8, 1], 0.015);
  k.put(0.05, H + 1.2, 0.02, [0, 0, 0.2], () => k.lump(0.2, RED, 0, 0, 0));
  for (let i = 0; i < 9; i++) { const a = -1.35 + i * 0.3, b = a + 0.31, q = t => [-R - 0.02 - cos(t) * 0.68, 1.35 + sin(t) * 0.78, -0.1]; k.beam(q(a), q(b), 0.24, 0.24, CREAM); }
  k.beam([0.75, H, -0.55], [1.3, H + 1.7, -0.95], 0.09, 0.09, STEEL); k.lump(0.24, STEEL, 1.36, H + 1.85, -1, [1, 1.3, 0.5]);
  k.board('COCOA DEPOT', 0, 2.24, R + 0.09, 2, 0.3, CREAM, COCOA, { tall: 0.18 });
}
// Rope: what a lift hangs from. A shed that is mostly spools.
function spool(k, x, y, z, r, w, yaw) { k.put(x, y, z, [0, yaw, 0], () => { for (const e of [-1, 1]) k.tub(r, r, 0.07, 14, WOOD, 0, r, e * w / 2, { lie: true }); k.tub(r * 0.74, r * 0.74, w, 14, STEEL, 0, r, 0, { lie: true, uneven: 0.12 }); k.tub(0.09, 0.09, w + 0.16, 8, IRON, 0, r, 0, { lie: true }); }); }
function ropes(k) {
  const W = 4.4, D = 3.2;
  k.box(W, 1.1, D, 0x6f6c65, 0, -0.53, 0, { no: 'u' }); for (const x of [-2.1, 2.1]) for (const z of [-1.45, 1.45]) k.box(0.18, z > 0 ? 3.1 : 2.3, 0.18, DARK, x, z > 0 ? 1.55 : 1.15, z);
  k.wall([W / 2, -1.55], [-W / 2, -1.55], 0, L => k.face(L, 0, 2.4, 'board', OLD)); k.wall([-W / 2, -1.45], [W / 2, -1.45], 0, L => k.face(L, 0, 2.4, 'board', 0x7d7468));
  for (const [a, b] of [[[W / 2, D / 2], [W / 2, -D / 2]], [[-W / 2, -D / 2], [-W / 2, D / 2]]]) k.wall(a, b, 0, L => { const G = a[0] > 0 ? [[0, 3.0], [L, 2.35]] : [[0, 2.35], [L, 3.0]]; k.face(L, 0, G, 'board', OLD); }), k.wall(b, a, 0, L => { const G = a[0] > 0 ? [[0, 2.35], [L, 3.0]] : [[0, 3.0], [L, 2.35]]; k.put(0, 0, 0.06, [], () => k.face(L, 0, G, 'board', 0x7d7468)); });
  k.slope([-2.6, 3.0, 2.3], [2.6, 3.0, 2.3], [2.6, 2.3, -2.0], [-2.6, 2.3, -2.0].map(v => v), { color: 0x7f8a86, rust: 0x9a6a4a, kind: 'tin', trim: DARK, deep: 0.3, icicles: true });
  spool(k, -1.2, 0.02, -0.55, 0.72, 0.8, PI / 2); spool(k, 1.35, 0.02, -0.75, 0.45, 0.6, 0.2);
  for (const [x, r] of [[0.05, 0.3], [0.8, 0.24], [1.5, 0.28]]) for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, b = (i + 1) / 10 * 2 * PI; k.beam([x + cos(a) * r, 1.75 + sin(a) * r, -1.36], [x + cos(b) * r, 1.75 + sin(b) * r, -1.36], 0.07, 0.07, i % 2 ? 0xc9b48a : 0xb9a47a, { no: 'fb' }); }
  for (const u of [-0.45, 0.45]) k.box(0.07, 0.6, 0.07, DARK, u, 3.3, 2.14); k.board('ROPE', 0, 3.62, 2.2, 1.3, 0.36, CREAM, DARK, { tall: 0.22 }); lantern(k, 1.9, 2.55, 1.75);
  // The splicing bench: two trestles, a plank, two clamps, and a rope over it with its end undone.
  k.put(0, 0, 2.7, [], () => { k.box(2.5, 0.08, 0.6, WOOD, 0, 0.86, 0); for (const e of [-0.95, 0.95]) for (const q of [-1, 1]) k.beam([e, 0.84, q * 0.08], [e + 0.05, 0, q * 0.3], 0.07, 0.07, DARK); for (const e of [-0.55, 0.55]) k.box(0.16, 0.16, 0.2, IRON, e, 0.97, 0);
    k.beam([-1.6, 0.5, 0.1], [-1.1, 0.99, 0], 0.05, 0.05, STEEL); k.beam([-1.1, 0.99, 0], [0.62, 0.99, 0], 0.05, 0.05, STEEL); for (let i = 0; i < 6; i++) k.beam([0.62, 0.99, 0], [1.0 + 0.05 * (i % 2), 0.93 + 0.04 * (i % 3), -0.2 + i * 0.08], 0.018, 0.018, STEEL); });
}
// The groomer, parked where a bus would.
function groomer(k) {
  const K = 0xc9472f;
  for (const e of [-1, 1]) { k.box(0.78, 0.72, 4.1, 0x26282a, e * 1.12, 0.46, 0, { by: 0.02, s: 0 }); for (const z of [-2.05, 2.05]) k.tub(0.36, 0.36, 0.78, 10, 0x26282a, e * 1.12, 0.46, z, { r: [0, 0, PI / 2], under: true }); for (let i = 0; i < 15; i++) k.box(0.84, 0.05, 0.07, STEEL, e * 1.12, 0.84, -1.95 + i * 0.28); }
  k.box(1.5, 0.42, 4.4, K, 0, 0.85, 0); k.box(2.3, 0.14, 4.0, K, 0, 1.0, 0); k.box(2.34, 0.07, 4.04, CREAM, 0, 0.93, 0);
  // The cab, its windows open; behind it two seats somebody has bolted on.
  k.box(1.9, 0.5, 0.12, K, 0, 1.3, 1.7); k.box(1.9, 0.12, 1.7, CREAM, 0, 2.52, 0.9, { s: 0.16 }); k.box(1.9, 0.75, 0.1, K, 0, 1.42, 0.05); for (const x of [-0.9, 0.9]) { for (const [z, y] of [[1.7, 1.5], [0.05, 1.5]]) k.box(0.09, 1.5, 0.09, K, x, y + 0.24, z); k.box(0.07, 0.42, 1.6, K, x, 1.27, 0.88); }
  k.box(1.6, 0.12, 0.5, IRON, 0, 1.38, 0.62); k.box(1.6, 0.5, 0.1, IRON, 0, 1.68, 0.32); k.box(1.5, 0.12, 0.3, IRON, 0, 1.6, 1.5); k.tub(0.17, 0.17, 0.03, 10, IRON, 0.42, 1.72, 1.32, { r: [1.0, 0, 0] });
  for (let i = 0; i < 2; i++) { k.box(1.5, 0.08, 0.42, TEAL, 0, 1.42, -0.55 - i * 0.85); k.box(1.5, 0.5, 0.07, TEAL, 0, 1.7, -0.8 - i * 0.85, { r: [-0.1, 0, 0], s: 0.05 }); }
  for (const x of [-0.7, 0.7]) { k.glow('lamps', 1.2, () => k.tub(0.11, 0.11, 0.08, 8, 0xffe3a6, x, 2.68, 1.7, { lie: true })); k.tub(0.13, 0.13, 0.12, 8, IRON, x, 2.68, 1.62, { lie: true }); }
  // Its blade in front, its comb behind.
  k.put(0, 0.1, 3.0, [-0.12, 0, 0], () => { k.box(3.0, 0.8, 0.09, CREAM, 0, 0.42, 0); for (const e of [-1, 1]) k.put(e * 1.45, 0.42, 0, [0, -e * 0.5, 0], () => k.box(0.9, 0.8, 0.09, ROSE, e * 0.4, 0, 0)); }); for (const e of [-0.6, 0.6]) k.beam([e, 0.7, 2.1], [e, 0.45, 2.95], 0.12, 0.14, IRON);
  k.box(3.7, 0.34, 0.4, IRON, 0, 0.36, -2.85); for (let i = 0; i < 24; i++) k.box(0.05, 0.24, 0.3, STEEL, -1.75 + i * 0.152, 0.14, -3.1, { r: [0.4, 0, 0] }); for (const e of [-0.5, 0.5]) k.beam([e, 0.7, -2.1], [e, 0.45, -2.8], 0.1, 0.12, IRON);
}
function stop(k) {
  k.bench(0, 0, 0, 1.8, 0, { back: true, color: POWDER, legs: IRON, s: 0.06 });
  k.put(-1.7, 0, 0.1, [], () => { k.box(0.07, 3.1, 0.07, STEEL, 0, 1.3, 0); k.tub(0.34, 0.34, 0.05, 14, ROSE, 0, 2.55, 0.05, { lie: true, end: ROSE }); k.text('BUS', 0, 2.55, 0.09, 0.2, CREAM); k.board('SOON', 0, 2.02, 0.05, 0.56, 0.2, CREAM, IRON, { tall: 0.12 }); });
}
// The mountain, painted by somebody who loves it.
function map(k) {
  for (const e of [-1.45, 1.45]) post(k, e, 0, 2.7, DARK, 0.14); k.box(3.1, 1.9, 0.08, CREAM, 0, 1.75, 0.02); k.box(3.3, 0.1, 0.4, ROSE, 0, 2.78, 0.05, { s: 0.16 });
  const z = 0.07, t = (a, b, c, col, d = 0) => k.tri([...a, z + d], [...b, z + d], [...c, z + d], col); k.quad([-1.45, 0.88, z], [1.45, 0.88, z], [1.45, 2.62, z], [-1.45, 2.62, z], 0x9fc0cc, 0xe8d9c0);
  t([-1.45, 0.88], [0.2, 0.88], [-0.6, 2.05], 0x6f94a6, 0.004); t([0.1, 0.88], [1.45, 0.88], [0.85, 2.15], 0x6f94a6, 0.004); t([-0.95, 0.88], [1.05, 0.88], [0.05, 2.48], 0x3f6377, 0.008); t([-0.42, 1.73], [0.52, 1.73], [0.05, 2.48], 0xffffff, 0.012);
  for (const [c, pts] of [[0x8fc0e8, [[0.05, 2.4], [-0.2, 1.9], [0.05, 1.5], [-0.25, 1.05]]], [0xe8a23c, [[0.07, 2.4], [0.3, 1.8], [0.25, 1.4], [0.45, 1.05]]], [0x7ac98a, [[0.35, 1.7], [0.1, 1.3], [0.2, 1.05]]]]) for (let i = 1; i < pts.length; i++) k.beam([...pts[i - 1], z + 0.02], [...pts[i], z + 0.02], 0.012, 0.035, c, { no: 'fb' });
  k.lump(0.06, RED, 0.12, 1.0, z + 0.03); k.text('YOU ARE HERE', 0.72, 1.0, z + 0.02, 0.09, RED); k.text('SO IS EVERYBODY', -0.78, 0.96, z + 0.02, 0.06, NAVY);
  k.beam([-0.02, 2.5, z + 0.02], [0.2, 2.56, z + 0.02], 0.012, 0.03, 0x3b7d58); k.beam([0.2, 2.56, z + 0.02], [0.3, 2.48, z + 0.02], 0.012, 0.045, 0x3b7d58);     // the dragon
}
function gloves(k) {
  post(k, 0, 0, 1.6, DARK, 0.2); const tips = [];
  for (let i = 0; i < 11; i++) { const a = i * 2.4, y = 1.1 + i * 0.17, r = 1.15 - i * 0.075, b = [sin(a) * r, y + 0.35, cos(a) * r]; k.beam([0, y, 0], b, 0.06, 0.06, DARK); tips.push(b, [b[0] * 0.6, y + 0.21, b[2] * 0.6]); }
  k.beam([0, 1.3, 0], [0, 3.3, 0], 0.13, 0.13, DARK);
  tips.forEach(([x, y, z], i) => k.put(x, y - 0.06, z, [0, i * 1.7, 0], () => { const c = [RED, BLUE, MUSTARD, 0x3b7d58, CREAM, 0x23272c, PINK, 0x8a4a5e][i % 8], s = i % 5 === 4 ? 0.6 : 1; k.box(0.11 * s, 0.05, 0.05, CREAM, 0, 0, 0); k.box(0.12 * s, 0.13 * s, 0.045, c, 0, -0.09 * s, 0); k.box(0.1 * s, 0.07 * s, 0.04, c, 0, -0.18 * s, 0); k.box(0.035 * s, 0.09 * s, 0.04, c, 0.075 * s, -0.09 * s, 0, { r: [0, 0, -0.4] }); }));
}
function stake(k) {
  for (let i = 0; i < 20; i++) k.box(0.13, 0.305, 0.13, i % 2 ? CREAM : ROSE, 0, 0.1525 + i * 0.305, 0, { by: 0.01, no: 'u' });      // a foot to a band
  for (const [ft, words] of [[11, 'LAST YEAR'], [19, 'THAT ONE TIME']]) k.board(words, 0.62, ft * 0.305, 0, 1.05, 0.2, CREAM, NAVY, { tall: 0.1 });
}
function cabin(k, wall, roof, n) {
  steep(k, { w: 4, d: 5, eave: 0.4, peak: 6.9, over: 0.8, wall, roof, stripes: [CREAM, roof] }, L => {
    const m = L / 2; door(k, m, 0, 0.82, 1.85, roof, { trim: CREAM, planks: 3 }); round(k, `cab${n}`, m, 2.65, 0.36, CREAM); february(k, m, 3.7, roof, CREAM, { h: 1.1, w: 0.5, side: 0.95 });
  });
  pair(k, -1.45, 0, 2.7, 1.7, SKIS[n], { lean: -0.12 }); pair(k, -1.15, 0, 2.7, 1.45, SKIS[n + 3], { lean: -0.12 }); lantern(k, -0.7, 2.15, 2.75);
  k.logs(0.0 + 1.55, 0, -2.6, 0, 0); k.box(0.3, 1.5, 0.3, 0x8d8a82, 0.7, 6.3, -1.2, { s: 0.12 }); if (n === 1) k.smoke.push({ x: 0.7, y: 7.2, z: -1.2 });
}
// The tow: a post and a wheel at each end, and the rope both ways. Its handles go round by themselves (createTow).
function tow(k, base) {
  const [x0, z0] = TOW.from, [x1, z1] = TOW.to;
  for (const [x, z, e] of [[x0, z0, -1], [x1, z1, 1]]) k.put(x - base.x, 0, z - base.z, [], () => { k.box(0.22, 3, 0.22, ROSE, 0, 1.2, 0, { no: 'u' }); k.beam([0, 0.1, 0], [-e * -0.9, 1.7, 0], 0.12, 0.12, ROSE); k.tub(0.62, 0.62, 0.1, 14, STEEL, 0, 2.3, 0.18, { lie: true, end: IRON }); k.box(0.7, 0.16, 0.7, CREAM, 0, 2.95, 0.08, { s: 0.12 }); });
  for (const y of [1.7, 2.9]) k.beam([x0 - base.x, y, z0 - base.z + 0.18], [x1 - base.x, y, z1 - base.z + 0.18], 0.03, 0.03, IRON, { no: 'fb' });
  k.put(x0 - base.x - 1.1, 0, z0 - base.z + 0.9, [0, -0.5 + PI / 2, 0], () => { post(k, -0.7, 0, 1.75, WOOD); post(k, 0.7, 0, 1.75, WOOD); k.board('THE FLAT TOW', 0, 1.5, 0.08, 1.7, 0.34, CREAM, ROSE, { tall: 0.2 }); k.board('VERTICAL 0 FEET', 0, 1.1, 0.08, 1.7, 0.22, CREAM, NAVY, { tall: 0.12 }); });
}
function fence(k, base, ground, [x0, z0, x1, z1], seed) {
  const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.3), a = Math.atan2(x1 - x0, z1 - z0) + PI / 2; const P = i => { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; return [x - base.x, ground(x, z) - base.y, z - base.z]; };
  for (let i = 0; i <= n; i++) { const [x, y, z] = P(i); ski(k, x, y - 0.25, z, 1.2 + 0.28 * k.dice(), SKIS[(i * 3 + seed) % 7], { yaw: a, roll: (k.dice() - 0.5) * 0.1 }); }
  for (const h of [0.42, 0.85]) { const a = P(0), b = P(n); k.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.04, 0.06, OLD); }
}
// Kick sleds: a chair on two long runners.
function kicksled(k, x, z, yaw, color) { k.put(x, 0, z, [0, yaw, 0], () => { for (const e of [-0.2, 0.2]) { k.beam([e, 0.04, -1.0], [e, 0.04, 0.75], 0.03, 0.05, IRON); k.beam([e, 0.04, 0.75], [e, 0.32, 0.95], 0.03, 0.04, IRON); k.beam([e, 0.05, 0.1], [e, 0.95, -0.1], 0.04, 0.04, color); k.beam([e, 0.05, 0.5], [e, 0.42, 0.42], 0.04, 0.04, color); } for (let i = 0; i < 4; i++) k.box(0.44, 0.03, 0.09, color, 0, 0.42, 0.08 + i * 0.11, { s: i ? 0 : 0.03 }); k.box(0.56, 0.04, 0.04, DARK, 0, 0.96, -0.1); }); }

// ---- All of it, a clump of neighbours to a mesh. ground(x, z): the land under any floor. Gives [{ g, x, z }], as ownBuildings.js's.
export function drawTown(ground) {
  const clumps = [];
  const clump = (x, z, seed, draw) => {
    const k = new Kit(seed), base = { x, y: ground(x, z), z }; k.n = 0;
    const at = (P, go) => k.put(P.x - x, ground(P.x, P.z) - base.y, P.z - z, [0, P.a, 0], () => go(k));
    draw(k, at, base);
    const g = k.done('lastchair', {}, { keep: ['bar', 'waxINGE', 'waxTUVA', 'hut', 'boots', 'pipes', 'mug'] }); g.position.set(x, base.y, z); g.updateMatrixWorld(true);
    g.userData.b = { x, z }; g.userData.also = f => f({ open: true }); for (const s of k.smoke) smokes(g, s); delete g.userData.also;
    g.userData.night(0); clumps.push({ g, x, z });
  };
  const own = (k, P, go) => { const b = k.smoke.length; go(); for (let i = b; i < k.smoke.length; i++) { const s = k.smoke[i], c = cos(P.a), n = sin(P.a); k.smoke[i] = { x: P.dx + s.x * c + s.z * n, y: s.y, z: P.dz - s.x * n + s.z * c }; } };      // a chimney's place, out of its house's frame
  const house = (k, at, base, id, draw) => { const P = PLACES[id]; own(k, { a: P.a, dx: P.x - base.x, dz: P.z - base.z }, () => at(P, draw)); };
  clump(58.5, -412, 5, (k, at, b) => { house(k, at, b, 'bar', bar); house(k, at, b, 'inge', q => waxShed(q, 'INGE', BLUE, RED, 1)); house(k, at, b, 'tuva', q => waxShed(q, 'TUVA', RED, BLUE, -1)); });
  clump(50.5, -431, 6, (k, at, b) => { for (const [id, f] of [['boots', boots], ['mug', mug], ['ropes', ropes], ['map', map]]) house(k, at, b, id, f); fence(k, b, ground, FENCES[0], 0); kicksled(k, 52.9 - b.x, -430.3 - b.z, 1.9, ROSE); kicksled(k, 53.1 - b.x, -435 - b.z, 1.2, POWDER); });
  clump(80, -422, 7, (k, at, b) => {
    for (const [id, f] of [['hut', hut], ['groomer', groomer], ['stop', stop], ['gloves', gloves], ['stake', stake]]) house(k, at, b, id, f); fence(k, b, ground, FENCES[1], 2);
    const seen = SEATS.filter(s => s.k === 'fire'); for (let i = 0; i < seen.length; i += 2) { const p = seen[i], q = seen[i + 1], x = (p.x + q.x) / 2, z = (p.z + q.z) / 2; chair(k, x - b.x, ground(x, z) - b.y + p.y, z - b.z, p.a, { color: [ROSE, MUSTARD, POWDER, TEAL][i / 2] }); }
    const fx = FIRE.x - b.x, fz = FIRE.z - b.z, fy = ground(FIRE.x, FIRE.z) - b.y; for (let i = 0; i < 11; i++) k.stone(0.24, 0.2, 0.2, 0x8d8a82, fx + sin(i * 0.571) * 0.62, fy + 0.08, fz + cos(i * 0.571) * 0.62, i * 0.571); for (let i = 0; i < 4; i++) k.beam([fx + sin(i * 1.57) * 0.36, fy + 0.05, fz + cos(i * 1.57) * 0.36], [fx - sin(i * 1.57) * 0.05, fy + 0.42, fz - cos(i * 1.57) * 0.05], 0.09, 0.09, DARK);
    POLES.forEach(([x, z, h]) => k.put(x - b.x, ground(x, z) - b.y, z - b.z, [], () => { k.box(0.1, h + 0.4, 0.1, CREAM, 0, h / 2 - 0.2, 0, { no: 'u' }); k.lump(0.12, ROSE, 0, h + 0.05, 0); }));
    const end = e => typeof e === 'number' ? [POLES[e][0] - b.x, ground(POLES[e][0], POLES[e][1]) - b.y + POLES[e][2] - 0.1, POLES[e][1] - b.z] : [e[0] - b.x, ground(e[0], e[2]) - b.y + e[1], e[2] - b.z];
    for (const [p, q] of WIRES) { const a = end(p), c = end(q); k.string(a, c, 0.32, Math.max(6, Math.round(Math.hypot(a[0] - c[0], a[2] - c[2]) / 1.1)), 'bulbs'); }
  });
  clump(20, -428, 8, (k, at, b) => { ['cabin1', 'cabin2', 'cabin3'].forEach((id, i) => house(k, at, b, id, q => cabin(q, [POWDER, SALMON, MUSTARD][i], [ROSE, NAVY, TEAL][i], i + 1))); fence(k, b, ground, FENCES[2], 4); tow(k, b); });
  return clumps;
}
// The tow's handles, going round. frame(dt).
export function createTow(ground) {
  const [x0, z0] = TOW.from, L = TOW.to[0] - x0, n = 9, geo = new THREE.CylinderGeometry(0.02, 0.02, 0.62, 5).translate(0, -0.31, 0), bar = new THREE.CylinderGeometry(0.028, 0.028, 0.4, 5).rotateX(PI / 2).translate(0, -0.62, 0);
  const parts = [geo, bar].map((g, i) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: i ? ROSE : IRON }), n); m.frustumCulled = false; return m; }), M = new THREE.Matrix4(), y0 = ground(x0, z0); let t = 0;
  const g = new THREE.Group(); g.add(...parts);
  return { g, get t() { return t; }, frame(dt) { t = (t + dt * TOW.pace) % (2 * L); for (let i = 0; i < n; i++) { const s = (t + i * 2 * L / n) % (2 * L), out = s < L; M.makeTranslation(out ? x0 + s : x0 + 2 * L - s, y0 + (out ? 1.7 : 2.9), z0 + 0.18); for (const p of parts) p.setMatrixAt(i, M); } for (const p of parts) p.instanceMatrix.needsUpdate = true; } };
}
