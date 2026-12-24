// The rooms you see into from Homespoke's streets: the library, the pharmacy, the station's hall, the bakery, the bar and the diner. Looks only, and only what shows
// through the glass. publicMesh.js draws the buildings and hands over its builder (`Kit`); everything here goes inside `K.room(id, lamps, fn)`, which makes
// it part of the building's own mesh, so a room is no draw call of its own, is left out from far off and never drawn for shadows. Nobody is ever in them:
// people come from the story. What is lying about is somebody's, so read who lives where (the second story's doc) before moving it.
const OAK = 0x9a7448, WOOD = 0x7a5638, DARK = 0x4a3020, WHITE = 0xf2efe6, CREAM = 0xf0e4c8, BRASS = 0xd0a548, IRON = 0x2e3a3a, STEEL = 0xb9bdbb, RED = 0xb8402f, GREEN = 0x2f5d4a;
const SPINES = [0x8c3b2e, 0x2f5d62, 0xc99a3a, 0x3d5a3c, 0x6a4a7a, 0xd9c6a4, 0x35507a, 0xb0683a], GLOW = { own: 0, w: 1.15 }, SHINE = { own: 2, w: 2.4 };          // GLOW: a lamp, as warm as the room; SHINE: a light in its own colour
const N = 'd', NB = 'db';                                                      // sides nobody sees: under, and under and behind

// A floor or a ceiling, in pieces; `cut`: what is past x + z = cut is left off, for a corner that is cut away.
function tiled(K, a, b, d, nu, nv, color, cut) {
  if (cut == null) return K.sheet(a, b, d, nu, nv, color);
  const P = (i, j) => a.map((v, k) => v + (b[k] - v) * i / nu + (d[k] - v) * j / nv), over = p => p[0] + p[2] - cut;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], out = [];
    q.forEach((p, k) => { const n = q[(k + 1) % 4], e = over(p), f = over(n); if (e <= 0) out.push(p); if (e * f < 0) out.push(p.map((v, c) => v + (n[c] - v) * e / (e - f))); });
    if (out.length > 2) K.face(out, typeof color === 'function' ? color(i, j) : color);
  }
}
// Floor, ceiling and walls, all facing in. sides: which walls (b back, l left, r right, f front); dado: the lower part of them, in another colour.
function shell(K, { x0, x1, y0 = 0.05, y1 = 3.3, z0, z1 = -0.12, floor, nx = 8, nz = 6, wall, dado, dh = 1, ceil = 0xe9dfc6, sides = 'blr', cut }) {
  tiled(K, [x0, y0 - 0.01, z1], [x1, y0 - 0.01, z1], [x0, y0 - 0.01, z0], nx, nz, floor, cut); tiled(K, [x0, y1, z0], [x1, y1, z0], [x0, y1, z1], 5, 4, ceil, cut);
  const W = { b: [[x0, z0], [x1, z0]], l: [[x0, z1], [x0, z0]], r: [[x1, z0], [x1, z1]], f: [[x1, z1], [x0, z1]] };
  for (const s of sides) {
    const [[a, c], [b, d]] = W[s], n = Math.max(3, Math.round(Math.hypot(b - a, d - c) / 1.3)), up = (p, q, col, m) => K.sheet([a, p, c], [b, p, d], [a, q, c], n, m, col);
    if (dado != null) { up(y0, y0 + dh, dado, 1); up(y0 + dh, y1, wall, 3); } else up(y0, y1, wall, 3);
  }
}
const boards = c => (i, j) => K_dim(c, 0.9 + ((i * 7 + j * 3) % 5) * 0.05), checks = (a, b) => (i, j) => ((i + j) % 2 ? a : b);
const K_dim = (hex, k) => { const f = v => Math.min(255, Math.round(v * k)); return f(hex >> 16) << 16 | f(hex >> 8 & 255) << 8 | f(hex & 255); };
// A lamp on a cord: its shade, and the lit underside you see from the street.
function pendant(K, x, y, z, top, color = GREEN, r = 0.22, n = 8) {
  K.rod([x, y + r * 0.8, z], [x, top, z], 0.012, IRON, 3); K.lathe([[r, 0], [r * 0.4, r * 0.7], [0, r * 0.85]], n, color, x, y, z);
  K.face(Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n; return [x + r * 0.95 * Math.cos(a), y + 0.02, z + r * 0.95 * Math.sin(a)]; }), WHITE, GLOW); K.ball(r * 0.3, x, y, z, WHITE, { ...GLOW, w: 1.4, n: 5 });
}
// Flat shapes seen from in front: a row of bottles or jars costs a few triangles each.
const bottle = (K, x, y, z, c, h = 0.3, w = 0.042) => K.face([[x - w, y, z], [x + w, y, z], [x + w, y + h * 0.58, z], [x + w * 0.4, y + h * 0.74, z], [x + w * 0.4, y + h, z], [x - w * 0.4, y + h, z], [x - w * 0.4, y + h * 0.74, z], [x - w, y + h * 0.58, z]], c);
const card = (K, x0, y0, x1, y1, z, c, o) => K.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c, o);
function books(K, x0, x1, y, room, z, gap = 0.1) {                             // one run of them standing on a shelf at y, facing +z, a few leaning gaps
  const r = K.rand; for (let x = x0; x < x1 - 0.08;) { const t = Math.min(x1 - x, 0.09 + 0.2 * r()); if (r() > gap) card(K, x, y, x + t - 0.012, y + room * (0.62 + 0.3 * r()), z, SPINES[r() * 8 | 0]); x += t; }
}
// A bookcase standing on y = 0 against z = 0, open to +z.
function bookcase(K, w, h, n, { wood = WOOD, deep = 0.32, foot = 0.12, cap = true } = {}) {
  const a = w / 2; card(K, -a, 0, a, h, 0.02, K_dim(wood, 0.6)); for (const s of [-1, 1]) K.box(s * a - 0.04, 0, 0, s * a + 0.04, h, deep, wood, { skip: 'db' });
  for (let j = 0; j < n; j++) { const y = foot + j * (h - foot) / n; K.box(-a, y - 0.04, 0, a, y, deep, wood, { skip: 'dblr' }); books(K, -a + 0.06, a - 0.05, y, (h - foot) / n - 0.05, deep - 0.05); }
  if (cap) K.box(-a - 0.09, h, 0, a + 0.09, h + 0.12, deep + 0.09, wood, { skip: 'b' });
}
function stool(K, x, z, c = RED, h = 0.72, y = 0.05) { K.post(0.025, h, STEEL, x, y, z, 4); K.lathe([[0.17, h], [0.18, h + 0.07], [0, h + 0.08]], 8, c, x, y, z); K.lathe([[0.18, 0], [0, 0.03]], 6, STEEL, x, y, z); }
function mug(K, x, y, z, c = WHITE) { K.lathe([[0.04, 0], [0.045, 0.1], [0, 0.085]], 6, c, x, y, z); }
function loaf(K, x, y, z, c, s = 1) { const w = 0.15 * s; K.slab([[x - w, y], [x + w, y], [x + w * 1.05, y + 0.08 * s], [x + w * 0.6, y + 0.14 * s], [x - w * 0.6, y + 0.14 * s], [x - w * 1.05, y + 0.08 * s]], z - 0.09, z + 0.09, c, { noBack: true, edges: [0, 1, 1, 1, 1, 1] }); }
const CRUST = [0xc98a45, 0xb0713a, 0xd9a35e, 0x9a5c2c];

// ---- Behind a shop front: z = 0 is the wall on the street. A, B: the middles of the two windows, D the door's; y0: their sills; win: how wide ----
function front(K, { A, B, D, lobby, y0, win }, c, sill, deep = 0.85) {         // the sill the goods stand on, and the outside of the lobby
  for (const x of [A, B]) K.sheet([x - win / 2, y0, -0.02], [x + win / 2, y0, -0.02], [x - win / 2, y0, -deep], 3, 1, sill);
  const l = D - lobby / 2, r = D + lobby / 2, y = 3.3; K.face([[l, 0, -0.97], [l, 0, -0.02], [l, y, -0.02], [l, y, -0.97]], c); K.face([[r, 0, -0.02], [r, 0, -0.97], [r, y, -0.97], [r, y, -0.02]], c);
}
export const ROOMS = {
  // Bread & Butter. It opens at four, so the oven never quite goes out.
  bakery(K, s) {
    const { x0, x1, A, B, D, y0, win } = s, Z = -5.2, O = Math.abs(A - x0) < Math.abs(x1 - A) ? 1 : -1, ox = O > 0 ? x0 + 1.35 : x1 - 1.35, cx = (x0 + x1) / 2;
    K.room('shop', [[A, 2.5, -1.7, 4.2, 0.62], [B, 2.5, -1.7, 4.2, 0.62], [cx, 2.45, -3.5, 4.4, 0.7], [ox, 1.3, Z + 1.35, 1.7, 0.8]], () => {
      shell(K, { x0, x1, z0: Z, floor: checks(0xe9dcc0, 0xc58a72), nx: 12, nz: 7, wall: 0xf3dcb4, dado: 0xdfe6dc, dh: 1.25 }); front(K, s, 0xf0d9b0, OAK);
      // the oven: brick to the ceiling, its mouth red, a peel against it and tomorrow's wood under it
      K.in(ox, 0.05, Z, 0, () => {
        K.box(-1.05, 0, 0, 1.05, 3.25, 0.85, 0xa8573f, { skip: 'dbu' }); K.box(-1.12, 0.92, 0, 1.12, 1.02, 1.0, 0xcfc8b6, { skip: 'b' }); K.box(-1.1, 2.3, 0, 1.1, 2.42, 0.94, 0x7f3f30, { skip: 'b' });
        const arch = (r, y, sq) => [[-r, y], [r, y], ...Array.from({ length: 7 }, (_, i) => { const a = i * Math.PI / 6; return [r * Math.cos(a), y + sq + r * 0.8 * Math.sin(a)]; })];
        K.face(arch(0.68, 1.02, 0.28).map(([x, y]) => [x, y, 0.86]), 0x6b3428); K.face(arch(0.52, 1.02, 0.24).map(([x, y]) => [x, y, 0.87]), 0x1f120c); K.face(arch(0.42, 1.02, 0.1).map(([x, y]) => [x, y, 0.875]), 0xff7a2a, SHINE);
        for (const x of [-0.2, 0.18]) loaf(K, x, 1.03, 0.9, 0x5a3018, 0.9); card(K, -0.6, 0.1, 0.6, 0.78, 0.86, 0x2a1a12); for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) K.face(Array.from({ length: 6 }, (_, k) => [(i - (5 - j) / 2) * 0.19 + 0.09 * Math.cos(k * Math.PI / 3), 0.2 + j * 0.165 + 0.09 * Math.sin(k * Math.PI / 3), 0.87]), [0xb98a5a, 0xa87848][(i + j) % 2]);
        K.rod([O * 1.35, 0, 0.5], [O * 1.2, 2.1, 0.12], 0.02, OAK, 4); K.in(O * 1.19, 2.25, 0.14, 0, () => K.slab([[-0.17, -0.2], [0.17, -0.2], [0.17, 0.12], [0, 0.24], [-0.17, 0.12]], -0.01, 0.01, OAK), -0.15);
      });
      // bread on the back wall
      const bx = ox + O * 3.65, bw = 1.55; for (let j = 0; j < 4; j++) { const y = 1.12 + j * 0.47; K.box(bx - bw, y - 0.05, Z, bx + bw, y, Z + 0.36, OAK, { skip: 'b' }); for (let i = 0; i < 8; i++) if ((i * 5 + j * 3) % 7) loaf(K, bx - bw + 0.22 + i * 0.38, y, Z + 0.2, CRUST[(i + j) % 4], 0.8 + (i % 3) * 0.16); }
      for (const e of [-1, 1]) K.box(bx + e * bw - 0.04, 0.05, Z, bx + e * bw + 0.04, 2.95, Z + 0.36, WOOD, { skip: 'db' });
      // the counter: a glass case of buns, a cake under its dome, the scale, and paper on a roll
      const a = Math.min(ox + O * 1.9, ox + O * 5.6), b = Math.max(ox + O * 1.9, ox + O * 5.6), z = -3.15; K.box(a, 0.05, z - 0.55, b, 0.95, z, 0xe39a94, { skip: 'db' }); for (let x = a + 0.3; x < b - 0.2; x += 0.62) card(K, x, 0.2, x + 0.5, 0.82, z + 0.01, 0xf0b8b0); K.box(a - 0.05, 0.95, z - 0.6, b + 0.05, 1.01, z + 0.06, WHITE, { skip: N });
      const m = a + 1.75; card(K, a + 0.1, 1.01, m, 1.42, z - 0.5, 0xf6e6c4); for (const y of [1.02, 1.22]) { K.box(a + 0.1, y, z - 0.45, m, y + 0.02, z - 0.05, 0xdfe8e6, { skip: NB }); for (let x = a + 0.25, i = 0; x < m - 0.1; x += 0.21, i++) K.lathe([[0.075, 0], [0.08, 0.05], [0, 0.1]], 5, i % 3 ? CRUST[i % 4] : 0xe8a5a8, x, y + 0.02, z - 0.18); } K.box(a + 0.08, 1.42, z - 0.52, m + 0.02, 1.46, z, BRASS, { skip: N }); for (const x of [a + 0.1, m]) K.rod([x, 1.01, z - 0.02], [x, 1.42, z - 0.02], 0.014, BRASS, 3);
      K.lathe([[0.08, 0], [0.02, 0.05], [0.02, 0.15], [0.2, 0.17]], 7, WHITE, m + 0.45, 1.01, z - 0.25); K.lathe([[0.16, 0.17], [0.16, 0.3], [0, 0.31]], 8, 0x7a4a2c, m + 0.45, 1.01, z - 0.25); K.put(0.3, 0.3, 0.28, 0xb5503c, b - 0.45, 1.01, z - 0.3, { skip: NB }); card(K, b - 0.55, 1.16, b - 0.35, 1.26, z - 0.155, WHITE);
      for (const x of [A, B]) pendant(K, x, 2.42, -1.7, 3.3, 0xe8c9a0, 0.24); for (const x of [cx - 1.3, cx + 1.3]) pendant(K, x, 2.3, -3.2, 3.3, 0xe39a94, 0.22);
      // in the window by the door side: what is left today. In the other, somebody's table, and the crumbs of a roll.
      for (let j = 0; j < 2; j++) { const y = y0 + 0.05 + j * 0.3, zz = -0.22 - j * 0.28; K.box(A - win / 2 + 0.12, y - 0.04, zz - 0.15, A + win / 2 - 0.12, y, zz + 0.12, WHITE, { skip: NB }); for (let x = A - win / 2 + 0.36, i = j; x < A + win / 2 - 0.2; x += 0.38, i++) if (i % 4 < 3) loaf(K, x, y, zz, CRUST[i % 4], 1.05); }
      for (let i = 0; i < 3; i++) { K.lathe([[0.17, 0], [0.24, 0.22]], 8, 0xb98a55, B - 0.95 + i * 0.95, y0, -0.36); for (let k = 0; k < 5; k++) K.rod([B - 0.95 + i * 0.95 + (k - 2) * 0.07, y0 + 0.05, -0.36], [B - 0.95 + i * 0.95 + (k - 2) * 0.12, y0 + 0.62 + (k % 2) * 0.07, -0.42 + (k % 3) * 0.05], 0.035, CRUST[k % 3], 4); }
      K.in(B, 0.05, -1.9, 0.25, () => { K.things.table(K, 0, 0, WHITE); K.things.chair(K, -0.62, 0, Math.PI / 2, 0xe39a94); K.things.chair(K, 0.66, 0.1, -Math.PI / 2 - 0.4, 0xe39a94); mug(K, 0.1, 0.74, 0.1, 0x3f6f74); K.lathe([[0.1, 0], [0.12, 0.015], [0, 0.012]], 7, WHITE, -0.12, 0.74, 0); });
      for (let i = 0; i < 3; i++) K.lathe([[0.2, 0], [0.25, 0.2], [0.2, 0.5], [0.09, 0.56], [0.13, 0.66], [0, 0.62]], 6, 0xe6dcc4, (O > 0 ? x1 : x0) - O * (0.4 + 0.42 * i), 0.05, -2.5 + 0.2 * (i % 2));
    });
  },
  // The Good Enough: a long bar at the back, booths in the windows, a pike over the bottles, a jukebox.
  bar(K, s) {
    const { x0, x1, A, B, D, y0, win } = s, Z = -5.4, cx = (x0 + x1) / 2, w = x1 - x0, bar = -3.75;
    K.room('shop', [[A, 1.95, -1.15, 3.2, 0.85], [B, 1.95, -1.15, 3.2, 0.85], [cx - 1.9, 2.1, -3.6, 3.2, 0.75], [cx, 2.1, -3.6, 3.2, 0.75], [cx + 1.9, 2.1, -3.6, 3.2, 0.75], [x0 + 0.8, 1.1, -3.1, 1.3, 0.5]], () => {
      shell(K, { x0, x1, z0: Z, floor: boards(0x7a5236), nx: 10, nz: 7, wall: 0x7f8f6c, dado: 0x5f3b24, dh: 1.15, ceil: 0xb9a27c }); front(K, s, 0x5f3b24, 0x6a4228, 0.32);
      // behind the bar: a mirror, three shelves of bottles, and little bulbs along the top
      K.box(cx - 2.5, 0.9, Z, cx - 2.36, 2.75, Z + 0.3, DARK, { skip: 'b' }); K.box(cx + 2.36, 0.9, Z, cx + 2.5, 2.75, Z + 0.3, DARK, { skip: 'b' }); K.box(cx - 2.65, 2.7, Z, cx + 2.65, 2.86, Z + 0.4, 0x6a4228, { skip: 'b' }); K.sheet([cx - 2.36, 0.95, Z + 0.02], [cx + 2.36, 0.95, Z + 0.02], [cx - 2.36, 2.7, Z + 0.02], 4, 2, 0xb9ccc6);
      for (let j = 0; j < 3; j++) { const y = 1.12 + j * 0.52; K.box(cx - 2.36, y - 0.04, Z, cx + 2.36, y, Z + 0.24, 0x7a4c2c, { skip: 'blr' }); for (let i = 0; i < 25; i++) if ((i * 7 + j * 5) % 11) bottle(K, cx - 2.22 + i * 0.185, y, Z + 0.14, [0x9a5c1c, 0x3f7a3a, 0xd99a34, 0xa03a2c, 0xe6dfc6, 0x35607a][(i * 5 + j * 2) % 6], 0.29 + 0.05 * ((i + j) % 3), 0.045); }
      for (let i = 0; i < 12; i++) K.ball(0.035, cx - 2.4 + i * 0.436, 2.9 + 0.03 * (i % 2), Z + 0.42, WHITE, { ...GLOW, w: 1.3, n: 4 });
      K.in(cx, 3.02, Z + 0.12, 0, () => { K.slab([[-0.62, 0], [-0.3, -0.12], [0.35, -0.08], [0.55, 0], [0.35, 0.09], [-0.3, 0.12]], 0, 0.1, 0x6f8a52); K.face([[0.5, 0, 0.05], [0.8, -0.14, 0.05], [0.72, 0, 0.05], [0.8, 0.14, 0.05]], 0xb06a3a); K.ball(0.02, -0.48, 0.03, 0.11, 0x1a1a14, { n: 4 }); K.lathe([[0.12, 0], [0.09, 0.08], [0, 0.1]], 6, 0xd9702c, -0.34, 0.11, 0.05); });      // the pike, in somebody's hat
      // the bar itself, its rail, taps, glasses, and one stool pushed out
      const a = cx - 2.7, b = cx + 2.7; K.box(a, 0.05, bar - 0.5, b, 1.08, bar, 0x6a3f26, { skip: NB }); for (let i = 0; i < 6; i++) card(K, a + 0.14 + i * 0.88, 0.25, a + 0.88 + i * 0.88, 0.9, bar + 0.01, 0x7f5030); K.box(a - 0.08, 1.08, bar - 0.55, b + 0.08, 1.15, bar + 0.12, 0xa06a3c, { skip: N }); K.rod([a, 0.24, bar + 0.18], [b, 0.24, bar + 0.18], 0.025, BRASS, 4);
      K.box(cx - 0.55, 1.15, bar - 0.3, cx + 0.55, 1.62, bar - 0.16, BRASS, { skip: N }); for (let i = 0; i < 4; i++) K.lathe([[0.02, 0], [0.035, 0.24], [0, 0.26]], 5, [RED, 0x2f5d62, 0xe8b64a, WHITE][i], cx - 0.42 + i * 0.28, 1.62, bar - 0.2);
      for (const [x, c] of [[-1.9, 0xe0a030], [-1.65, 0xe0a030], [1.35, 0x7a3c18], [2.2, 0xe0a030]]) { K.lathe([[0.04, 0], [0.05, 0.13]], 6, c, cx + x, 1.15, bar - 0.12); K.lathe([[0.05, 0.13], [0.052, 0.17], [0, 0.18]], 6, WHITE, cx + x, 1.15, bar - 0.12); }
      for (let i = 0; i < 6; i++) stool(K, cx - 2.2 + i * 0.88 + (i === 4 ? 0.2 : 0), bar + 0.55 + (i === 4 ? 0.35 : 0), 0x9a3a2c, 0.76);
      for (const x of [-1.9, 0, 1.9]) pendant(K, cx + x, 2.2, bar, 3.3, 0xc9802c, 0.2);
      // two booths, high-backed, a lamp low over each; a hand of cards left as it was in one of them
      for (const [x, k] of [[A, 0], [B, 1]]) {
        for (const e of [-1, 1]) K.in(x + e * 1.02, 0.05, -1.15, e < 0 ? 0 : Math.PI, () => { K.box(-0.24, 0.42, -0.62, 0.3, 0.54, 0.62, 0x9a3a2c, { skip: 'dl' }); K.box(-0.3, 0, -0.66, -0.2, 1.32, 0.66, 0x6a3f26, { skip: 'd' }); K.face([[-0.195, 0.58, 0.58], [-0.195, 0.58, -0.58], [-0.195, 1.24, -0.58], [-0.195, 1.24, 0.58]], 0x9a3a2c); });
        K.box(x - 0.42, 0.76, -1.72, x + 0.42, 0.81, -0.56, 0x8a5a34, { skip: '' }); K.put(0.1, 0.72, 0.1, IRON, x, 0.05, -1.15, { skip: 'du' }); pendant(K, x, 1.92, -1.15, 3.3, k ? 0x9a3a2c : 0x3f6a4a, 0.25);
        if (k) { for (const [u, v, t] of [[-0.24, -1.0, 0.2], [-0.16, -0.96, 0], [-0.08, -0.98, -0.2], [0.2, -1.3, 2.8], [0.27, -1.26, 3], [0.02, -1.15, 1]]) K.in(x + u, 0.815, v, t, () => K.face([[-0.035, 0, 0.05], [0.035, 0, 0.05], [0.035, 0, -0.05], [-0.035, 0, -0.05]], WHITE)); } K.lathe([[0.04, 0], [0.05, 0.09]], 6, 0xe0a030, x + 0.24, 0.81, -0.85); K.lathe([[0.05, 0.09], [0.052, 0.12], [0, 0.125]], 6, WHITE, x + 0.24, 0.81, -0.85); mug(K, x - 0.25, 0.81, -1.4, 0xc99a3a);
      }
      // the jukebox in the corner, the dartboard, coats by the wall
      K.in(x0 + 0.5, 0.05, -3.2, 0.9, () => { K.slab([[-0.42, 0], [0.42, 0], [0.42, 1.05], [0.3, 1.34], [0, 1.46], [-0.3, 1.34], [-0.42, 1.05]], -0.3, 0.2, 0x7a3a20, { noBack: true }); K.slab([[-0.33, 0.62], [0.33, 0.62], [0.33, 1.02], [0.22, 1.24], [0, 1.34], [-0.22, 1.24], [-0.33, 1.02]], 0.2, 0.22, 0xff9422, { ...SHINE, w: 1.3, noBack: true }); for (const [x, c] of [[-0.38, 0xff5a4a], [0.38, 0x4ad0ff]]) K.box(x - 0.035, 0.08, 0.2, x + 0.035, 1.02, 0.25, c, { ...SHINE, skip: 'b' }); for (let i = 0; i < 5; i++) card(K, -0.26, 0.14 + i * 0.08, 0.26, 0.18 + i * 0.08, 0.21, BRASS); });
      K.in(x1 - 0.01, 1.75, -2.6, -Math.PI / 2, () => { K.lathe([[0.4, 0], [0.4, 0.03], [0, 0.031]], 10, 0x1f1a14); K.face(Array.from({ length: 10 }, (_, i) => [0.27 * Math.cos(i * Math.PI / 5), 0.27 * Math.sin(i * Math.PI / 5), 0.04]), 0xe0d2a8); K.face(Array.from({ length: 10 }, (_, i) => [0.16 * Math.cos(i * Math.PI / 5), 0.16 * Math.sin(i * Math.PI / 5), 0.045]), 0x3f7a4a); K.face(Array.from({ length: 6 }, (_, i) => [0.05 * Math.cos(i * Math.PI / 3), 0.05 * Math.sin(i * Math.PI / 3), 0.05]), RED); });
      for (const [i, c] of [0x35507a, 0xc99a3a, 0x3d5a3c].entries()) K.in(x1 - 0.06, 1.75, -3.5 - i * 0.42, -Math.PI / 2, () => K.slab([[-0.17, -0.85], [0.17, -0.85], [0.13, -0.08], [0, 0], [-0.13, -0.08]], -0.02, 0.09, c, { noBack: true }));
    });
  },
};

// ---- The library: x, y and z are the building's own. F, Bk: the walls it stands between; the floor is at y ----
export function libraryRoom(K, { W, F, Bk, y, top }) {
  const x1 = W - 0.3, x0 = -x1, z0 = Bk + 0.8, z1 = F - 0.3, back = z0 + 0.02, cold = [-5.6, -1.9, 1.9, 5.6];
  K.room('reading', [...[-5.4, -1.9, 1.9, 5.4].map(x => [x, 4.5, -0.6, 4.6, 0.62]), ...[-5.75, 5.75].map(x => [x, y + 1.25, 1.2, 2.1, 0.7]), [0, y + 1.4, 0.4, 2, 0.45]], () => {
    shell(K, { x0, x1, y0: y, y1: top, z0, z1, floor: boards(0x9a6c44), nx: 9, nz: 5, wall: 0xe6cf9c, ceil: 0xf0e2c0, sides: 'bf' });
    for (const s of [-1, 1]) K.in(s * x1, 0, (z0 + z1) / 2, -s * Math.PI / 2, () => K.wall(-(z1 - z0) / 2, y, (z1 - z0) / 2, top, 0xe6cf9c, undefined, [-3.1, 0, 3.1].map(u => ({ u: u + s * ((F + Bk) / 2 - (z0 + z1) / 2), y: 2, w: 1.36, h: 2.9, draw() {} }))));
    // books from the floor to over your head right along the back, a walk in front of the upper ones, and a ladder
    for (const x of [-5.75, -3.45, -1.15, 1.15, 3.45, 5.75]) K.in(x, y, back, 0, () => bookcase(K, 2.22, 2.3, 4, { cap: false, wood: 0x7f5232 })); K.box(x0, y + 2.3, back, x1, y + 2.4, back + 0.95, 0x8a5c38, { skip: 'blr' });
    for (const x of [-5.75, -3.45, 3.45, 5.75]) K.in(x, y + 2.4, back, 0, () => bookcase(K, 2.22, 1.95, 3, { wood: 0x7f5232, foot: 0.08 }));
    K.rod([x0, y + 3.15, back + 0.9], [x1, y + 3.15, back + 0.9], 0.03, BRASS, 4); for (let i = 0; i < 27; i++) K.rod([x0 + 0.2 + i * 0.576, y + 2.4, back + 0.9], [x0 + 0.2 + i * 0.576, y + 3.15, back + 0.9], 0.012, IRON, 3);
    K.in(2.7, y, back + 1.0, 0, () => { for (const e of [-0.2, 0.2]) K.rod([e, 0, 0.55], [e, 2.95, 0], 0.028, OAK, 4); for (let i = 1; i < 9; i++) K.rod([-0.2, i * 0.32, 0.55 - i * 0.06], [0.2, i * 0.32, 0.55 - i * 0.06], 0.018, OAK, 3); });
    // over the middle of it, every bird on the island: rows of them on one big sheet, and one square with nobody in it
    K.in(0, y + 3.45, back + 0.03, 0, () => { K.box(-1.62, -0.92, 0, 1.62, 0.92, 0.05, 0x6a4228, { skip: 'b' }); card(K, -1.54, -0.84, 1.54, 0.84, 0.055, 0xf4ead0); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const u = -1.27 + i * 0.508, v = 0.54 - j * 0.54; if (i === 3 && j === 1) { K.in(u, v, 0.06, 0, () => { for (const [a, b, c, d] of [[-0.2, -0.2, 0.2, -0.185], [-0.2, 0.185, 0.2, 0.2], [-0.2, -0.2, -0.185, 0.2], [0.185, -0.2, 0.2, 0.2]]) card(K, a, b, c, d, 0, 0x8a7a5a); }); continue; } const c = [0x5a7a9a, 0xa8573f, 0xc99a3a, 0x5a5048, 0x6a8a4a, 0x8a4a5a, 0x3a4a5a][(i * 3 + j * 5) % 7], e = (i + j) % 2 ? 1 : -1, bit = (l, hue, z) => { const q = l.map(([a, b]) => [u + a * e, v + b, z]); K.face(e > 0 ? q : q.reverse(), hue); }; bit([[-0.09, -0.03], [0.0, -0.09], [0.08, -0.05], [0.11, 0.04], [0.02, 0.05]], c, 0.06); bit([[0.03, 0.04], [0.1, 0.01], [0.14, 0.07], [0.09, 0.13], [0.04, 0.11]], c, 0.062); bit([[0.135, 0.06], [0.19, 0.07], [0.13, 0.095]], 0xd99a34, 0.061); bit([[-0.2, -0.1], [-0.16, -0.12], [-0.06, -0.03], [-0.08, 0]], K_dim(c, 0.7), 0.061); bit([[-0.07, -0.03], [0.03, -0.04], [0.04, 0.03]], K_dim(c, 0.7), 0.064); } });
    // two rows of stacks standing out in the room, seen end on and over the sills
    for (const x of [-2.75, 2.75]) K.in(x, y, -0.55, 0, () => { for (const t of [0, Math.PI]) K.in(0, 0, 0, t, () => bookcase(K, 2.1, 1.95, 3, { wood: 0x8a5c38 })); });
    // a long table in each bay with green lamps on it; a book left open, and somebody's hat
    for (const s of [-1, 1]) K.in(s * 5.75, y, 1.15, 0, () => {
      K.box(-1.25, 0.7, -0.45, 1.25, 0.77, 0.45, 0x9a6438); for (const a of [-1.1, 1.1]) K.box(a - 0.05, 0, -0.38, a + 0.05, 0.7, 0.38, 0x7f5232, { skip: 'ud' }); for (const a of [-0.7, 0.7]) { K.rod([a, 0.77, 0], [a, 1.2, 0], 0.018, BRASS, 4); K.lathe([[0.09, 0], [0, 0.03]], 6, BRASS, a, 0.77, 0); K.slab([[a - 0.24, 1.16], [a + 0.24, 1.16], [a + 0.17, 1.32], [a - 0.17, 1.32]], -0.1, 0.1, 0x2f9a62, { ...SHINE, w: 1.7 }); card(K, a - 0.22, 1.13, a + 0.22, 1.165, 0.095, WHITE, GLOW); }
      for (const a of [-0.62, 0.62]) for (const e of [-1, 1]) K.in(a, 0, e * 0.72, e > 0 ? Math.PI : 0, () => K.things.chair(K, 0, 0, 0, 0x7f5232)); for (const e of [-1, 1]) { const q = [[0, 0.79, 0.12], [e * 0.17, 0.8, 0.12], [e * 0.17, 0.8, -0.12], [0, 0.79, -0.12]]; K.face(e > 0 ? q : q.reverse(), 0xf4ead0); }
      if (s < 0) { K.lathe([[0.17, 0], [0.17, 0.015], [0.1, 0.02], [0.09, 0.12], [0, 0.13]], 8, 0x6a5a48, -1.0, 0.77, 0.15); } else { K.lathe([[0, 0.02], [0.13, 0.13], [0.16, 0.26], [0.12, 0.39], [0, 0.44]], 9, 0x4f7f9a, 1.0, 0.8, 0.1); K.lathe([[0.11, 0], [0.02, 0.05]], 6, BRASS, 1.0, 0.77, 0.1); }
    });
    // the desk that faces the door: a stamp, returned books, a bell, and the binoculars she leaves there on weekdays
    K.in(0, y, -0.2, 0, () => { K.box(-1.1, 0, -0.35, 1.1, 1.0, 0.35, 0x7f5232, { skip: NB }); for (const a of [-0.55, 0.55]) card(K, a - 0.45, 0.15, a + 0.45, 0.85, 0.36, 0x9a6438); K.box(-1.18, 1.0, -0.42, 1.18, 1.06, 0.42, 0xa87848, { skip: N }); for (let i = 0; i < 4; i++) K.box(-0.98, 1.06 + i * 0.055, -0.15, -0.62 + (i % 2) * 0.05, 1.11 + i * 0.055, 0.12, SPINES[i * 3 % 8], { skip: 'db' }); for (const e of [-0.055, 0.055]) K.lathe([[0.04, 0], [0.032, 0.14], [0.045, 0.2], [0, 0.2]], 6, 0x23282a, 0.45 + e, 1.06, 0.1); K.lathe([[0.05, 0], [0.04, 0.04], [0, 0.06]], 7, BRASS, 0.05, 1.06, 0.22); K.rod([0.85, 1.06, 0], [0.85, 1.42, 0], 0.018, BRASS, 4); K.slab([[0.6, 1.4], [1.1, 1.4], [1.02, 1.56], [0.68, 1.56]], -0.1, 0.1, 0x2f9a62, { ...SHINE, w: 1.7 }); });
    for (const x of cold.map(v => v * 0.96)) { K.rod([x, 4.75, -0.6], [x, top, -0.6], 0.014, BRASS, 3); K.lathe([[0, 0], [0.24, 0.05], [0.36, 0.2], [0.37, 0.27]], 9, 0xf7e8c4, x, 4.45, -0.6, { ...GLOW, w: 1.1 }); K.lathe([[0.38, 0.25], [0.38, 0.29], [0.05, 0.42]], 9, BRASS, x, 4.45, -0.6); }
  });
}

// ---- The pharmacy: the soda fountain across the front, the chemist's counter behind it. F: the front wall; cx, cz: the cut corner ----
export function pharmacyRoom(K, { W, F, Bk, cx, cz }) {
  const x0 = -3.55, x1 = W - 0.2, z0 = Bk + 0.9, z1 = F - 0.12, y = 0.14, top = 3.38, col = 0x2c6b5c, mid = 0.35;
  K.room('shop', [[-1.95, 2.45, 2.7, 3.6, 0.7], [1.25, 2.45, 2.7, 3.6, 0.7], [3.7, 2.5, 0.75, 3.4, 0.6], [0.6, 2.5, -1.9, 4.2, 0.7]], () => {
    shell(K, { x0, x1, y0: y, y1: top, z0, z1, floor: checks(0xefe9d8, 0x3f5a54), nx: 16, nz: 14, wall: 0xdfe6cf, dado: 0xf2efe6, dh: 1.1, ceil: 0xf2ead2, sides: 'bl', cut: cx + F - 0.15 });
    for (const [[u, v], [p, q]] of [[[x1, z0], [x1, cz]], [[x1, cz], [cx, z1]], [[cx, z1], [x0, z1]]]) K.sheet([u, y, v], [p, y, q], [u, top, v], 4, 3, 0xdfe6cf);   // the walls to the street, seen from the other window
    // the fountain: marble on green, seven stools, taps like swans, and a wall of mirror and glasses behind it
    const a = x0 + 0.15, b = 2.35, z = 1.95; K.box(a, y, z - 0.6, b, 1.06, z, col, { skip: NB }); for (let x = a + 0.12; x < b - 0.3; x += 0.62) card(K, x, y + 0.16, x + 0.5, 0.94, z + 0.01, 0x3f8472); K.box(a - 0.05, 1.06, z - 0.65, b + 0.07, 1.13, z + 0.14, WHITE, { skip: N }); K.rod([a, 0.36, z + 0.2], [b, 0.36, z + 0.2], 0.025, STEEL, 4);
    for (let i = 0; i < 7; i++) stool(K, a + 0.45 + i * 0.84, z + 0.62, RED, 0.68, y);
    K.box(a, y, mid - 0.15, b, 2.95, mid, 0x24574b, { skip: 'dbu' }); K.sheet([a + 0.3, 1.2, mid + 0.02], [b - 0.3, 1.2, mid + 0.02], [a + 0.3, 2.62, mid + 0.02], 4, 2, 0xc6dad6); K.box(a - 0.05, 2.8, mid - 0.15, b + 0.05, 2.98, mid + 0.14, 0xf0e4c8, { skip: 'b' }); for (const x of [a + 0.22, (a + b) / 2, b - 0.22]) K.box(x - 0.07, 1.1, mid, x + 0.07, 2.8, mid + 0.08, BRASS, { skip: 'dbu' });
    for (let j = 0; j < 2; j++) { const q = 1.45 + j * 0.42; K.box(a + 0.3, q - 0.03, mid, b - 0.3, q, mid + 0.22, 0xe6efec, { skip: NB }); for (let i = 0; i < 19; i++) if ((i + j * 2) % 9) { const x = a + 0.48 + i * 0.27; K.face([[x - 0.035, q, mid + 0.14], [x + 0.035, q, mid + 0.14], [x + 0.06, q + 0.24, mid + 0.14], [x - 0.06, q + 0.24, mid + 0.14]], [0xf6f2e6, 0xe8a5a8, 0xf6f2e6, 0x8a5a3a, 0xbfe0d0][(i + j) % 5]); } }
    K.in((a + b) / 2, 2.5, mid + 0.1, 0, () => K.sign('Egg creams · Floats · Phosphates', 3.3, 0.26, { bg: 0x24574b, line: false }));
    for (const x of [a + 1.6, a + 4.1]) { K.rod([x, 1.13, z - 0.4], [x, 1.58, z - 0.4], 0.03, STEEL, 5); K.rod([x, 1.58, z - 0.4], [x, 1.5, z - 0.14], 0.026, STEEL, 5); K.ball(0.055, x, 1.63, z - 0.4, RED, { n: 5 }); } K.lathe([[0.15, 0], [0.17, 0.1], [0.12, 0.3], [0, 0.34]], 8, 0xdfe9e6, a + 2.85, 1.13, z - 0.3); for (let i = 0; i < 4; i++) K.ball(0.05, a + 2.8 + (i % 2) * 0.1, 1.18 + (i >> 1) * 0.09, z - 0.2, RED, { n: 4 });
    for (const [x, c] of [[a + 0.9, 0xe8a5a8], [a + 3.45, 0x8a5a3a]]) { K.lathe([[0.04, 0], [0.045, 0.04], [0.07, 0.21]], 6, c, x, 1.13, z - 0.05); K.ball(0.065, x, 1.37, z - 0.05, WHITE, { n: 5 }); K.ball(0.024, x, 1.45, z - 0.05, RED, { n: 4 }); K.rod([x + 0.02, 1.35, z - 0.05], [x + 0.07, 1.55, z - 0.05], 0.008, RED, 3); }
    for (const x of [-1.95, 1.25]) for (const e of [-0.75, 0.75]) { K.rod([x + e, 2.7, 2.7], [x + e, top, 2.7], 0.014, BRASS, 3); K.ball(0.16, x + e, 2.56, 2.7, 0xf7efdc, { ...GLOW, w: 1.15, n: 7 }); K.lathe([[0.09, 0], [0.03, 0.08]], 6, BRASS, x + e, 2.68, 2.7); }
    // the chemist's end: drawers to the ceiling, jars, scales, a white coat on its hook
    K.in(0, y, z0, 0, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const x = -3.2 + i * 0.66, v = 0.12 + j * 0.25; card(K, x, v, x + 0.6, v + 0.2, 0.42, [0x9a6438, 0xa8713f][(i + j) % 2]); card(K, x + 0.26, v + 0.08, x + 0.34, v + 0.12, 0.43, BRASS); } K.box(-3.3, 1.14, 0, 4.7, 1.2, 0.5, 0x7f5232, { skip: 'b' }); for (let j = 0; j < 3; j++) { const v = 1.2 + j * 0.48; if (j) K.box(-3.3, v - 0.04, 0, 4.7, v, 0.26, 0x7f5232, { skip: 'b' }); for (let i = 0; i < 30; i++) if ((i * 5 + j) % 13) bottle(K, -3.1 + i * 0.262, v, 0.16, [WHITE, 0x9a5c1c, 0x35607a, WHITE, 0x3f7a5a][(i * 3 + j) % 5], 0.31, 0.07); } });
    K.box(0.2, y, -1.75, x1 - 0.7, 1.08, -1.2, 0x9a6438, { skip: 'd' }); K.box(0.12, 1.08, -1.82, x1 - 0.62, 1.14, -1.12, WHITE, { skip: N }); K.rod([2.9, 1.14, -1.4], [2.9, 1.56, -1.4], 0.02, BRASS, 4); K.rod([2.62, 1.55, -1.4], [3.18, 1.5, -1.4], 0.014, BRASS, 4); for (const [x, v] of [[2.64, 1.3], [3.16, 1.25]]) { K.rod([x, v, -1.4], [x, v + 0.24, -1.4], 0.006, BRASS, 3); K.lathe([[0.03, 0], [0.12, 0.03]], 7, BRASS, x, v, -1.4); } K.lathe([[0.07, 0], [0.11, 0.14]], 7, WHITE, 1.5, 1.14, -1.45); K.rod([1.5, 1.18, -1.45], [1.62, 1.42, -1.42], 0.02, WHITE, 4);
    K.in(b + 0.02, 1.95, 0.27, Math.PI / 2, () => K.slab([[-0.2, -0.95], [0.2, -0.95], [0.16, -0.08], [0, 0], [-0.16, -0.08]], 0, 0.1, 0xf6f4ec, { noBack: true })); pendant(K, 0.6, 2.42, -1.5, top, col, 0.24); pendant(K, 3.7, 2.45, -0.4, top, col, 0.24);
    // in the side window: the three big bottles, and something she is practising on, clipped flat, with a cup on it
    K.in(W, 0.62, 0.75, Math.PI / 2, () => {
      K.sheet([-1.35, 0, -0.03], [1.35, 0, -0.03], [-1.35, 0, -0.85], 3, 1, OAK); [[-0.95, 0xc0392b], [-0.38, 0x2f8f6c], [0.2, 0x3a6fb0]].forEach(([x, c]) => { K.lathe([[0.1, 0], [0.12, 0.06], [0.22, 0.28], [0.19, 0.48], [0.055, 0.62], [0.06, 0.76]], 8, c, x, 0, -0.4, { w: 1.9 }); K.ball(0.075, x, 0.86, -0.4, 0xdfe8e6, { n: 5 }); });
      K.box(0.62, 0, -0.62, 1.2, 0.2, -0.2, 0xb0603f, { skip: 'db' }); K.box(0.6, 0.2, -0.65, 1.22, 0.66, -0.17, 0x4a7a3c, { skip: N }); K.lathe([[0.08, 0], [0.09, 0.012], [0, 0.01]], 7, WHITE, 0.9, 0.665, -0.4); mug(K, 0.9, 0.675, -0.4); K.rod([1.27, 0.02, -0.5], [1.27, 0.03, -0.12], 0.02, RED, 4);
    });
  });
}

// ---- The station's hall, seen right through from the street to the line. W, D: half its width and depth; y: the platform; top: the ceiling ----
export function stationRoom(K, { W, D, y, top, front, back, ends }) {
  const x1 = W - 0.12, x0 = -7.3 - 1.2, z = D - 0.1, wall = 0xe3c78c, dado = 0x3f6f58, office = -3.55, holes = l => l.map(([u, v, w, h]) => ({ u, y: v, w, h, draw() {} }));
  K.room('hall', [...[-1.9, 1.9, 5.7].map(x => [x, 3.2, 0, 4.4, 0.8]), [-4.7, 2.2, 1.2, 2.2, 0.8], [-7.7, 3.2, 0, 3.8, 0.7], [3.95, 1, -1.2, 1.2, 0.4]], () => {
    K.sheet([-x1, y, z], [x1, y, z], [-x1, y, -z], 14, 4, boards(0xa87c50)); K.sheet([-x1, top, -z], [x1, top, -z], [-x1, top, z], 9, 2, 0xd9c08a);
    // walls you can see in by from one side and out by from the other
    K.in(0, 0, -z, 0, () => K.wall(-x1, y, x1, top, wall, undefined, holes(back.map(([u, ...r]) => [-u, ...r])))); K.in(0, 0, z, Math.PI, () => K.wall(-x1, y, x1, top, wall, undefined, holes(front.map(([u, ...r]) => [-u, ...r])))); K.in(x1, 0, 0, -Math.PI / 2, () => K.wall(-z, y, z, top, wall, undefined, holes(ends))); K.in(-x1, 0, 0, Math.PI / 2, () => K.sheet([-z, y, 0], [z, y, 0], [-z, top, 0], 3, 3, wall));
    for (const [a, b] of [[-x1, -0.95], [0.95, x1]]) { card(K, a, y, b, y + 1.05, -z + 0.015, dado); K.box(a, y + 1.05, -z, b, y + 1.11, -z + 0.05, 0x2f5444, { skip: 'b' }); }
    // the ticket office: a counter behind the bars, pigeonholes, a lamp, the stamp, and a clerk's cushion worn flat
    for (const x of [office, -5.95]) { K.box(x - 0.05, y, -z, x + 0.05, top, z, 0xcfae6a, { skip: 'dufb' }); }
    K.box(-5.9, y, z - 0.75, office - 0.05, y + 1.05, z - 0.02, 0x7f5232, { skip: 'd' }); K.in(-4.72, y + 1.25, -0.5, 0, () => { K.box(-1.1, -1.2, -0.3, 1.1, 1.75, 0, 0x8a5c38, { skip: NB }); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const u = -0.98 + i * 0.22, v = 0.05 + j * 0.3; card(K, u, v, u + 0.19, v + 0.25, 0.005, 0x4a3020); if ((i * 7 + j * 3) % 5) card(K, u + 0.03, v, u + 0.16, v + 0.1 + 0.03 * ((i + j) % 4), 0.01, [WHITE, 0xe8c9a0, 0xb9d0c8, 0xe3b0a0][(i * 2 + j) % 4]); } });
    pendant(K, -4.7, y + 2.05, 1.2, top, 0x2f7a5a, 0.24); K.lathe([[0.045, 0], [0.045, 0.04], [0.018, 0.06], [0.03, 0.14], [0, 0.16]], 6, 0x5a3018, -4.35, y + 1.05, z - 0.4); mug(K, -5.1, y + 1.05, z - 0.45, 0x35607a); K.box(-4.85, y + 1.05, z - 0.55, -4.55, y + 1.08, z - 0.3, WHITE, { skip: N });
    // the hall: two long settles back to back, a stove, trunks, and the board with its one train
    for (const x of [3.6, 6.6]) K.in(x, y, 0.1, 0, () => { K.box(-1.35, 0, -0.04, 1.35, 1.25, 0.04, 0x7f5232, { skip: 'd' }); K.box(-1.4, 1.25, -0.08, 1.4, 1.31, 0.08, 0x9a6438); for (const e of [-1, 1]) { K.box(-1.35, 0.4, e > 0 ? 0.04 : -0.5, 1.35, 0.46, e > 0 ? 0.5 : -0.04, 0x9a6438); for (const u of [-1.3, 0, 1.3]) K.box(u - 0.04, 0, e > 0 ? 0.04 : -0.5, u + 0.04, 0.64, e > 0 ? 0.5 : -0.04, 0x7f5232, { skip: 'd' }); } });
    K.put(0.62, 0.42, 0.3, 0x7a3b2c, 4.3, y + 0.46, 0.32); K.put(0.3, 0.02, 0.2, WHITE, 3.1, y + 0.46, 0.28); K.in(3.95, y, -1.75, 0, () => { K.lathe([[0.3, 0.1], [0.38, 0.45], [0.3, 0.85], [0.12, 0.95]], 9, 0x33393a); K.rod([0, 0.9, 0], [0, top - y, 0], 0.075, 0x2a2f30, 6); K.box(-0.13, 0.32, 0.28, 0.13, 0.55, 0.385, 0x1c1c1a); card(K, -0.09, 0.36, 0.09, 0.5, 0.39, 0xff7a2a, SHINE); for (const a of [-0.2, 0.2]) K.box(a - 0.03, 0, -0.2, a + 0.03, 0.14, 0.2, 0x2a2f30, { skip: 'u' }); K.lathe([[0.11, 0], [0.12, 0.12], [0.05, 0.19], [0, 0.21]], 7, 0x35607a, 0.05, 0.95, 0.1); });
    K.in(-1.4, y + 2.05, -z + 0.05, 0, () => { K.box(-0.5, -0.5, 0, 0.5, 0.5, 0.06, 0x23322d, { skip: 'b' }); K.in(0, 0, 0.066, 0, () => K.sign('Trains today:\nOne', 0.92, 0.84, { bg: 0x23322d, line: false })); });
    // at the far end, what people left behind: umbrellas, one glove, and a bus timetable worn white at 44
    K.in(-7.7, y, -z, 0, () => { K.box(-1.4, 0.95, 0, 1.4, 1.0, 0.4, OAK, { skip: 'b' }); K.box(-1.4, 1.5, 0, 1.4, 1.55, 0.4, OAK, { skip: 'b' }); for (const [x, c] of [[-1.1, 0x35507a], [-0.95, 0x8c3b2e], [-0.8, 0x23282a]]) K.rod([x, 0, 0.32], [x + 0.05, 0.92, 0.1], 0.035, c, 5); for (const [x, w, h, c, v] of [[-0.9, 0.5, 0.34, 0xc99a3a, 1], [-0.2, 0.36, 0.24, 0x6a4a7a, 1], [0.5, 0.6, 0.38, 0x7a3b2c, 1], [-0.7, 0.4, 0.26, 0x3f7a6a, 1.55], [0.35, 0.3, 0.2, 0xd9604c, 1.55]]) K.put(w, h, 0.28, c, x, v, 0.2, { skip: NB }); });
    for (const x of [-1.9, 1.9, 5.7]) pendant(K, x, 3.05, 0, top, GREEN, 0.3); pendant(K, -7.7, 3.05, 0, top, GREEN, 0.3);
  });
}

// ---- The diner, booths in the glass, the counter behind them. W, F: half its width, and its front wall ----
export function dinerRoom(K, { W, F, y, top }) {
  const x1 = W - 0.1, x0 = -x1, z0 = -0.4, z1 = F - 0.12, red = 0xb3282e, bar = 1.35;
  K.room('shop', [[-2.6, 2.4, 3.4, 3.2, 0.85], [2.6, 2.4, 3.4, 3.2, 0.85], ...[-3, 0, 3].map(x => [x, 2.5, 0.9, 3.4, 0.7])], () => {
    shell(K, { x0, x1, y0: y, y1: top, z0, z1, floor: checks(0xf2efe6, 0xb3282e), nx: 16, nz: 8, wall: 0xf4ecd8, dado: 0x7fb8b4, dh: 1.0, ceil: 0xf6ecd4, sides: 'blrf' });
    // behind the counter: a steel back with the grill's hood, the menu, coffee, and cups in rows
    K.box(x0, y, z0, x1, 1.05, z0 + 0.45, STEEL, { skip: 'dblr' }); K.box(-3.6, 2.2, z0, -1.6, 2.75, z0 + 0.6, 0xd8dcda, { skip: 'b' }); for (const x of [-0.95, 0.15]) K.in(x, 2.35, z0 + 0.03, 0, () => K.sign(x < 0 ? 'Eggs  1.25\nHash  .90\nBoth  2' : 'Pie  .75\nCoffee  .10\nRefill  0', 1.0, 0.75, { bg: 0x23322d, line: false }));
    for (const v of [1.65, 2.05]) { K.box(1.0, v - 0.03, z0, 3.9, v, z0 + 0.24, 0xd8dcda, { skip: 'blr' }); for (let i = 0; i < 13; i++) if ((i * 5 + v * 20 | 0) % 7) mug(K, 1.15 + i * 0.21, v, z0 + 0.13, i % 4 ? WHITE : red); }
    for (const x of [1.4, 1.9]) { K.lathe([[0.17, 0], [0.17, 0.42], [0.08, 0.5], [0, 0.53]], 8, 0xdfe5e6, x, 1.05, z0 + 0.24); K.box(x - 0.03, 1.12, z0 + 0.4, x + 0.03, 1.18, z0 + 0.48, IRON); }
    // the counter, stools along it, a pie under glass, and a plate somebody has nearly finished
    K.box(-3.7, y, bar - 0.55, 3.7, 1.06, bar, 0x7fb8b4, { skip: 'db' }); for (const v of [0.42, 0.62, 0.82]) card(K, -3.7, v, 3.7, v + 0.05, bar + 0.01, 0xe4e9ea); K.box(-3.78, 1.06, bar - 0.6, 3.78, 1.13, bar + 0.14, 0xe4e9ea, { skip: N }); K.sheet([-3.76, 1.135, bar + 0.12], [3.76, 1.135, bar + 0.12], [-3.76, 1.135, bar - 0.58], 6, 1, red);
    for (let i = 0; i < 8; i++) stool(K, -3.3 + i * 0.94, bar + 0.55, red, 0.68, y);
    K.lathe([[0.1, 0], [0.03, 0.05], [0.03, 0.12], [0.22, 0.14]], 8, WHITE, 0.55, 1.13, bar - 0.2); K.lathe([[0.19, 0.14], [0.2, 0.22], [0, 0.26]], 9, 0xc98a45, 0.55, 1.13, bar - 0.2); K.lathe([[0.13, 0], [0.15, 0.015], [0, 0.012]], 8, WHITE, -1.4, 1.136, bar - 0.08); K.ball(0.05, -1.38, 1.16, bar - 0.08, 0xf0b830, { n: 5 }); mug(K, -1.1, 1.136, bar - 0.12);
    for (const [x, c] of [[-2.9, 0xc0392b], [-2.8, 0xe8b64a], [1.7, 0xc0392b], [1.8, 0xe8b64a]]) bottle(K, x, 1.136, bar - 0.1, c, 0.22, 0.03);
    // the booths, two to a window, back to back
    for (const s of [-1, 1]) for (const [k, x] of [1.45, 2.6, 3.75].entries()) { K.box(s * x - 0.09, y, 2.7, s * x + 0.09, 1.28, 4.1, red, { skip: 'd' }); for (const e of [-1, 1]) if (!(k === 0 && e < 0) && !(k === 2 && e > 0)) K.box(s * x + s * e * 0.24 - 0.17, y, 2.72, s * x + s * e * 0.24 + 0.17, 0.62, 4.08, 0xd9454a, { skip: 'd' }); }
    for (const s of [-1, 1]) for (const x of [2.02, 3.18]) { K.box(s * x - 0.24, 0.86, 2.85, s * x + 0.24, 0.91, 4.1, 0xf2efe6, { skip: '' }); K.post(0.04, 0.7, STEEL, s * x, y, 3.3, 4); bottle(K, s * x - 0.05, 0.91, 3.9, 0xc0392b, 0.2, 0.028); bottle(K, s * x + 0.05, 0.91, 3.9, 0xe8b64a, 0.2, 0.028); }
    mug(K, 2.05, 0.91, 3.4); mug(K, -3.2, 0.91, 3.2); for (const x of [-3.18, -2.02, 2.02, 3.18]) pendant(K, x, 2.25, 3.4, top, red, 0.19); for (const x of [-3, -1, 1, 3]) pendant(K, x, 2.45, bar - 0.2, top, 0x7fb8b4, 0.19);
  });
}

// ---- The framebuilder's: a jig by the window with a frame in it and the torch on its rest, frames in the raw overhead ----
export function frameRoom(K, { W, F, Bk, top }) {
  const x0 = 0.12 - W, x1 = -x0, z0 = Bk + 0.5, z1 = F - 0.14, raw = 0xaab2b4, dull = 0x4c5a60, T = K.TORCH, jx = -1.5, jz = 0.9;
  K.room('shop', [[-1.6, 2.5, 0.4, 3.6, 0.6], [1.9, 2.5, 0.2, 3.4, 0.6], [jx + 0.42, 1.3, jz, 2.2, 0.75], [2.9, 0.8, -1.7, 1.5, 0.5]], () => {
    shell(K, { x0, x1, y1: top, z0, z1, floor: 0x9a938a, nx: 8, nz: 5, wall: 0xcfc0a0, dado: 0x5f7a78, dh: 0.9, ceil: 0xc9b48c, sides: 'blrf' });
    // the back wall: pegboard with every tool in its own outline, a bench under it, a vise, and drawers of lugs
    K.sheet([x0 + 0.25, 1.25, z0 + 0.03], [1.9, 1.25, z0 + 0.03], [x0 + 0.25, 2.45, z0 + 0.03], 6, 2, 0xb98a55, { tex: T }); K.box(x0, 0.85, z0, 2.0, 0.95, z0 + 0.62, OAK, { skip: 'bl' }); for (const x of [x0 + 0.1, -0.9, 1.85]) K.box(x - 0.06, 0.05, z0 + 0.45, x + 0.06, 0.85, z0 + 0.57, WOOD, { skip: 'du' });
    for (let i = 0; i < 12; i++) { const x = x0 + 0.5 + i * 0.42, L = [0.5, 0.34, 0.62, 0.42][i % 4], v = 2.32; card(K, x - 0.022, v - L, x + 0.022, v, z0 + 0.045, [0x8a5a30, 0x4a5254, 0xc0392b][i % 3]); card(K, x - 0.07, v - L - 0.12, x + 0.07, v - L + 0.02, z0 + 0.05, [0xc9ced0, 0x6a7276, 0xc9ced0, 0xe8b64a][i % 4]); }
    K.box(-0.4, 0.95, z0 + 0.32, -0.05, 1.18, z0 + 0.6, 0x35607a); K.rod([-0.22, 1.02, z0 + 0.6], [-0.22, 1.02, z0 + 0.82], 0.02, STEEL, 4); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { card(K, x0 + 0.3 + i * 0.34, 0.45 + j * 0.2, x0 + 0.6 + i * 0.34, 0.62 + j * 0.2, z0 + 0.63, 0x4f7a5a); card(K, x0 + 0.42 + i * 0.34, 0.52 + j * 0.2, x0 + 0.48 + i * 0.34, 0.56 + j * 0.2, z0 + 0.635, BRASS); }
    mug(K, 0.6, 0.95, z0 + 0.4, 0xc99a3a); K.lathe([[0.09, 0], [0.09, 0.2]], 6, 0xc0392b, 1.1, 0.95, z0 + 0.3); for (let i = 0; i < 5; i++) K.rod([1.1 + (i - 2) * 0.03, 1.1, z0 + 0.3], [1.1 + (i - 2) * 0.07, 1.4 + 0.05 * (i % 2), z0 + 0.3], 0.012, [WOOD, STEEL][i % 2], 3);
    // frames along two rails under the roof, most of them bare steel, one in primer, three painted
    for (const [z, y, list] of [[1.75, 2.28, [dull, 0xc9782e, dull]], [-0.9, 2.28, [0x8a4a3c, dull, 0x2f7f7a, dull, 0xd9a02a]]]) { K.rod([x0, y + 0.42, z], [x1, y + 0.42, z], 0.025, IRON, 4); list.forEach((c, i) => K.in(x0 + 0.85 + i * (x1 - x0 - 1.7) / (list.length - 1), y, z, 0.25 - (i % 3) * 0.25, () => { K.rod([0, 0.24, 0], [0, 0.42, 0], 0.01, IRON, 3); K.things.frame(K, c, { w: 0.026, fork: i % 2 === 0 }); }, 0, 0.1 * ((i % 3) - 1))); }
    // the jig: a steel post and a beam, the frame clamped in it, its head joint still cherry red, and the torch burning on its rest
    K.in(jx, 0.05, jz, 0.12, () => {
      K.lathe([[0.34, 0], [0.3, 0.06], [0.06, 0.1], [0.055, 0.86]], 8, 0x35607a); K.box(-0.78, 0.84, -0.13, 0.72, 0.92, -0.05, 0x35607a, { skip: '' }); for (const x of [-0.6, -0.08, 0.5]) K.box(x - 0.035, 0.86, -0.1, x + 0.035, x < -0.3 ? 1.0 : x < 0.2 ? 0.98 : 1.4, -0.03, STEEL); K.in(0, 1.25, 0, 0, () => K.things.frame(K, raw, { n: 5, w: 0.024, fork: false }));
      K.ball(0.06, 0.385, 1.47, 0, 0xff5a1a, { ...SHINE, w: 1.9, n: 6, tex: T }); K.rod([0.33, 1.49, 0], [0.24, 1.49, 0], 0.034, 0xd94a18, 5, { ...SHINE, w: 1.0, tex: T });
      K.rod([1.05, 0, 0.05], [1.05, 1.42, 0.05], 0.02, IRON, 4); K.lathe([[0.2, 0], [0, 0.03]], 6, IRON, 1.05, 0, 0.05); K.rod([1.12, 1.36, 0.05], [0.8, 1.46, 0.03], 0.02, BRASS, 5); K.rod([0.8, 1.46, 0.03], [0.68, 1.47, 0.02], 0.01, 0xd8a060, 4);
      K.in(0.68, 1.47, 0.02, 0, () => { K.lathe([[0.026, 0], [0.044, 0.06], [0, 0.27]], 6, 0x5ab4ff, 0, 0, 0, { ...SHINE, w: 3, tex: T }); }, 0, Math.PI / 2);
    });
    // the gas: two bottles on a trolley, their hoses going over to it; tubes by the length in a rack; the stove at the back, going
    for (const [x, c, h] of [[0.55, 0x3f7a4a, 1.25], [0.86, 0xa8322a, 1.0]]) { K.lathe([[0.13, 0], [0.13, h], [0.05, h + 0.13], [0.05, h + 0.24], [0, h + 0.25]], 8, c, x, 0.1, 0.35); K.ball(0.05, x + 0.06, h + 0.3, 0.42, BRASS, { n: 5 }); } K.box(0.38, 0.05, 0.18, 1.03, 0.1, 0.52, IRON);
    { const H = [[0.6, 1.42, 0.42], [0.2, 0.7, 0.8], [-0.1, 0.35, 0.95], [-0.38, 1.36, 0.85]]; for (let i = 0; i < 3; i++) K.rod(H[i], H[i + 1], 0.013, 0xa8322a, 3); }
    for (let i = 0; i < 12; i++) K.rod([x1 - 0.12 - (i % 3) * 0.09, 0.06, -0.6 + i * 0.13], [x1 - 0.06 - (i % 3) * 0.05, 1.75 + (i * 5 % 4) * 0.15, -0.6 + i * 0.13], 0.02, [raw, 0x8f979a, 0xc9ced0][i % 3], 4); for (const y of [0.6, 1.5]) K.box(x1 - 0.36, y, -0.72, x1 - 0.3, y + 0.06, 0.98, WOOD);
    K.lathe([[0.24, 0.12], [0.3, 0.4], [0.24, 0.75], [0.09, 0.82]], 8, 0x33393a, 2.95, 0.05, -1.75); K.rod([2.95, 0.85, -1.75], [2.95, top, -1.75], 0.07, 0x2a2f30, 6); card(K, 2.86, 0.4, 3.04, 0.56, -1.44, 0xff7a2a, SHINE);
    stool(K, -0.65, 1.55, WOOD, 0.55); pendant(K, -1.6, 2.28, 0.4, top, 0x2f5d62, 0.26); pendant(K, 1.9, 2.28, 0.2, top, 0x2f5d62, 0.26);
  });
}
