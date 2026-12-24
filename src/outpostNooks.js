// The parts of Homespoke's outposts you would stop for (Finn, 2026-12-24: "the inside of the top hut ... a little campfire in front of the top hut and some chairs ...
// in like kind of just like a beautiful Studio Ghibli way"): what is in the hut's room, the fire and chairs in front of it, Ida's kitchen and her seat in half a boat
// behind the lighthouse, and the porch over the sea at the back of the Sunrise Shack. Drawn with countryBuildings.js's Kit into its meshes, in each building's own frame.
// `...Room` is small things, a mesh of their own that is drawn only from close by; the rest is seen from the trail.
const IRON = 0x2b3033, WOOD = 0x9a6d43, PALE = 0xb08b5e, TIMBER = 0x4e3726, BRASS = 0xc39a45, COPPER = 0xb8683a, WHITE = 0xf1ede2, CREAM = 0xeee2c6, STONE = 0x8d8a82, RED = 0xb23a2c, BLUE = 0x3a6b8a, MUSTARD = 0xd9a441, SAGE = 0x7d9470, ROSE = 0xcf8578;
const PATCH = [RED, CREAM, BLUE, MUSTARD, SAGE, ROSE];

// ---- Things there are several of. Each stands at (x, y, z) and looks along `yaw`.
// A slatted chair to lie back in, its seat 0.36 up. blanket: over one arm and the back.
function adirondack(k, x, y, z, yaw, color, blanket) {
  k.put(x, y, z, [0, yaw], () => {
    for (const e of [-1, 1]) { k.beam([e * 0.27, 0.36, 0.3], [e * 0.27, 0.1, -0.48], 0.035, 0.1, color, { no: 'u' }); k.box(0.05, 0.56, 0.09, color, e * 0.31, 0.28, 0.27, { no: 'tu' }); k.box(0.14, 0.03, 0.72, color, e * 0.35, 0.57, -0.02, { s: 0.09 }); k.box(0.05, 0.3, 0.07, color, e * 0.31, 0.42, -0.3, { no: 'tu' }); }
    for (let i = 0; i < 4; i++) k.box(0.56, 0.025, 0.12, color, 0, 0.385 - i * 0.043, 0.25 - i * 0.14, { r: [-0.31, 0, 0], no: 'b', by: 0.08 });
    for (let i = 0; i < 5; i++) { const u = i - 2; k.put(u * 0.115, 0.22, -0.24, [-0.36, 0, -u * 0.045], () => k.box(0.1, 0.84 - Math.abs(u) * 0.07, 0.025, color, 0, 0.42 - Math.abs(u) * 0.035, 0, { by: 0.08, no: 'u' })); }
    if (blanket) { k.put(0, 0.22, -0.24, [-0.36, 0, 0], () => quilt(k, -0.24, 0.24, 0.35, 0.9, 0.035, blanket)); k.box(0.17, 0.03, 0.36, blanket[0], 0.35, 0.595, -0.02); k.box(0.02, 0.24, 0.36, blanket[1] ?? blanket[0], 0.43, 0.48, -0.02); }
  });
}
// Squares sewn together, standing in the frame's x and y.
function quilt(k, x0, x1, y0, y1, z, colors, n = 3, m = 3) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, c = y0 + (y1 - y0) * j / m, d = y0 + (y1 - y0) * (j + 1) / m; k.quad([a, c, z], [b, c, z], [b, d, z], [a, d, z], k.tint(colors[(i + j * 2) % colors.length], 0.06)); } }
const lying = (k, x, y, z, yaw, draw) => k.put(x, y, z, [0, yaw], () => k.put(0, 0, 0, [-Math.PI / 2, 0], draw));       // so what stands in x and y lies flat, its top away from +z
const mug = (k, x, y, z, color = CREAM) => { k.tub(0.045, 0.038, 0.09, 6, color, x, y + 0.045, z, { end: 0x5a3520 }); k.box(0.012, 0.05, 0.035, color, x + 0.052, y + 0.045, z, { no: 'l' }); };
const kettle = (k, x, y, z, color = COPPER) => { k.tub(0.09, 0.14, 0.17, 8, color, x, y + 0.085, z, { under: true }); k.lump(0.03, IRON, x, y + 0.19, z); k.beam([x + 0.11, y + 0.08, z], [x + 0.22, y + 0.17, z], 0.035, 0.035, color); k.beam([x - 0.08, y + 0.17, z], [x, y + 0.28, z], 0.015, 0.015, IRON); k.beam([x, y + 0.28, z], [x + 0.08, y + 0.17, z], 0.015, 0.015, IRON); };
// A paper lantern with a candle in it, hung from (x, y, z) or stood there.
const paper = (k, x, y, z, r, color, id = 'lamps') => { k.glow(id, 1.05, () => { k.tub(r, r * 0.62, r * 0.62, 7, color, x, y - r * 0.95, z, { open: true, under: true }); k.tub(r * 0.62, r, r * 0.62, 7, color, x, y - r * 0.33, z, {}); }); k.tub(r * 0.3, r * 0.3, 0.02, 5, IRON, x, y, z); };
const star = (k, x, y, z, r, color, id) => k.glow(id, 1.1, () => { for (let i = 0; i < 5; i++) { const p = (a, q, w = 0) => [x + Math.sin(a) * q, y + Math.cos(a) * q, z + w], a = i * 1.2566, L = a - 0.628, R = a + 0.628; for (const w of [0.05, -0.05]) { const c = [x, y, z + w * r * 6]; if (w > 0) { k.tri(c, p(L, r * 0.42), p(a, r), color); k.tri(c, p(a, r), p(R, r * 0.42), color); } else { k.tri(c, p(a, r), p(L, r * 0.42), color); k.tri(c, p(R, r * 0.42), p(a, r), color); } } } });
const pot = (k, x, y, z, r, leaf, bloom) => { k.tub(r, r * 0.72, r * 1.5, 7, 0xb5623f, x, y + r * 0.75, z, { end: 0x3d2f24 }); k.lump(r * 1.25, leaf, x, y + r * 2.1, z, [1, 0.9, 1], 0.12); if (bloom) for (let i = 0; i < 5; i++) k.lump(r * 0.34, bloom, x + Math.sin(i * 1.26) * r * 0.85, y + r * (2.4 + 0.3 * (i % 2)), z + Math.cos(i * 1.26) * r * 0.85); };
// Clothes on a line from a to b: [how far along, a colour, stripe, how wide, how long]. They blow with the flags.
const washing = (k, a, b, list) => { const p = t => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? 0.6 * t * (1 - t) : 0)); for (let i = 0; i < 5; i++) k.beam(p(i / 5), p((i + 1) / 5), 0.015, 0.015, 0xd8d2c4, { no: 'fbt' }); const way = [b[0] - a[0], 0, b[2] - a[2]], L = Math.hypot(...way); for (const [t, color, stripe, w, h] of list) { const q = p(t); k.flag(q[0], q[1], q[2], [way[2] / L * 0.12, -1, -way[0] / L * 0.12], h, w, color, { stripe, n: 5, amp: 0.09 }); for (const e of [0, 1]) k.box(0.02, 0.07, 0.03, PALE, q[0] + way[0] / L * w * e, q[1] + 0.01, q[2] + way[2] / L * w * e); } };

// ---- The top hut. F is its floor.
// How bright each spot in it is: the fire, a lamp over either end of the tables, the one up in the loft, and dark corners.
export const hutLight = F => (x, y, z) => {
  const near = (a, b, c, r) => 1 / (1 + ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / (r * r)), fire = near(0, F + 0.6, -3.3, 2.1), lamp = [-4.6, -2.2, 2.2, 4.6].reduce((m, u) => m + near(u, F + 1.6, 2.6, 1.15), 0) * 0.42 + near(-6.1, L0 + 0.6, -2.3, 1.0) * 0.8;
  const k = 0.5 + 1.15 * fire + 1.05 * lamp; return [k + 0.1 * fire, k, k - 0.12 * fire + 0.03];
};
// In the room, from close by: a fire with a kettle over it, a dog asleep on the rug, a bed up in the loft, everybody's wet socks.
export function hutRoom(k, F) {
  const Z = -4.3, glow = (s, f) => k.glow('room', s, f);
  k.dim = 0.72;
  glow(0.95, () => {
    // The rug, plaited out of rags, and the dog, who has been asleep since before the lifts stopped.
    const N = 14, ring = (r0, r1, c) => { for (let i = 0; i < N; i++) { const p = (r, j) => [Math.sin(j / N * 6.2832) * r * 1.35, F + 0.02, -2.0 + Math.cos(j / N * 6.2832) * r], q = k.tint(c, 0.08); if (r0) k.quad(p(r1, i), p(r1, i + 1), p(r0, i + 1), p(r0, i), q); else k.tri(p(r1, i), p(r1, i + 1), p(0, 0), q); } };
    [RED, CREAM, BLUE, MUSTARD, RED].forEach((c, i) => ring(i * 0.24, (i + 1) * 0.24, c));
    for (const e of [-1, 1]) {                                                              // an armchair each side of the fire, turned a little to each other
      k.put(e * 2.35, F, -2.5, [0, e * -2.2], () => {
        const c = e < 0 ? 0x5f7d6a : 0x9c4f3c; k.box(0.86, 0.3, 0.8, c, 0, 0.3, 0); k.box(0.62, 0.14, 0.62, c, 0, 0.5, 0.06, { by: 0.1 }); k.box(0.86, 0.72, 0.2, c, 0, 0.8, -0.36, { r: [-0.14, 0, 0] }); for (const s of [-1, 1]) { k.box(0.17, 0.3, 0.76, c, s * 0.4, 0.58, 0.02); k.box(0.07, 0.15, 0.07, TIMBER, s * 0.36, 0.08, 0.33); }
        k.put(0, 0.8, -0.24, [-0.14, 0], () => quilt(k, -0.36, 0.36, -0.2, 0.42, 0.02, PATCH, 4, 3));
      });
    }
    k.tub(0.24, 0.05, 0.03, 8, WOOD, 3.15, F + 0.55, -1.7); k.tub(0.04, 0.14, 0.53, 6, TIMBER, 3.15, F + 0.27, -1.7); mug(k, 3.2, F + 0.565, -1.64, BLUE); k.box(0.2, 0.05, 0.15, RED, 3.05, F + 0.59, -1.78, { r: [0, 0.5, 0] });
    // On the mantel: a clock with a small roof, candles, a jug of dried flowers. Under it a line of socks, and boots in a row to dry.
    k.box(0.34, 0.4, 0.2, WOOD, 0, F + 3.1, Z + 0.52); for (const e of [-1, 1]) k.box(0.32, 0.04, 0.28, RED, e * 0.12, F + 3.36, Z + 0.54, { r: [0, 0, e * -0.7] }); k.tub(0.12, 0.12, 0.02, 10, CREAM, 0, F + 3.1, Z + 0.63, { lie: true }); k.beam([0, F + 3.1, Z + 0.65], [0.05, F + 3.16, Z + 0.65], 0.012, 0.012, IRON); k.beam([0, F + 3.1, Z + 0.65], [-0.02, F + 3.02, Z + 0.65], 0.012, 0.012, IRON); for (const x of [-0.07, 0.07]) k.beam([x, F + 2.9, Z + 0.55], [x, F + 2.5 - x, Z + 0.55], 0.01, 0.01, IRON), k.tub(0.02, 0.03, 0.09, 5, BRASS, x, F + 2.47 - x, Z + 0.55);
    k.tub(0.05, 0.08, 0.2, 6, BLUE, 1.25, F + 1.89, Z + 0.4); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.beam([1.25, F + 1.96, Z + 0.4], [1.25 + Math.sin(a) * 0.12, F + 2.25 + 0.05 * (i % 2), Z + 0.4 + Math.cos(a) * 0.1], 0.01, 0.01, SAGE, { no: 'fb' }); k.lump(0.035, [MUSTARD, ROSE, CREAM][i % 3], 1.25 + Math.sin(a) * 0.12, F + 2.27 + 0.05 * (i % 2), Z + 0.4 + Math.cos(a) * 0.1); }
    k.beam([-1.4, F + 1.62, Z + 0.84], [1.4, F + 1.62, Z + 0.84], 0.012, 0.012, CREAM, { no: 'fb' }); for (let i = 0; i < 9; i++) { const x = -1.25 + i * 0.31, c = [RED, BLUE, CREAM, MUSTARD, SAGE][(i * 2 + (i > 5)) % 5]; k.box(0.09, 0.2, 0.03, c, x, F + 1.51, Z + 0.85); k.box(0.14, 0.075, 0.03, c, x + 0.03, F + 1.4, Z + 0.85); k.box(0.09, 0.03, 0.035, CREAM, x, F + 1.57, Z + 0.853, { no: 'b' }); }
    for (let i = 0; i < 5; i++) for (const e of [0, 0.13]) { const x = (i < 3 ? -1.62 + i * 0.36 : 0.98 + (i - 3) * 0.36) + e, c = [0x5a3a26, 0x3d3a36, 0x7a4a2a][i % 3]; k.box(0.1, 0.24, 0.1, c, x, F + 0.13, Z + 0.9); k.box(0.1, 0.09, 0.22, c, x, F + 0.055, Z + 0.98); }
    // Otto's counter along the right: a cheese as big as a wheel, bread, a copper pan, and the mugs on their hooks.
    k.box(0.75, 0.95, 3.2, WOOD, 6.3, F + 0.475, -1.4); k.box(0.9, 0.07, 3.35, PALE, 6.28, F + 0.98, -1.4); k.tub(0.34, 0.34, 0.2, 12, MUSTARD, 6.25, F + 1.115, -2.5); k.put(6.25, F + 1.22, -2.5, [0, -0.9], () => k.box(0.18, 0.03, 0.36, 0xf6e2a0, 0, 0, 0.16)); k.tub(0.24, 0.24, 0.16, 10, 0xe6c26a, 6.25, F + 1.3, -2.5); for (const [z, r] of [[-1.75, 0.3], [-1.5, -0.2]]) k.lump(0.17, 0xc08040, 6.2, F + 1.1, z, [1.7, 0.8, 0.8]); kettle(k, 6.2, F + 1.015, -0.6); for (let i = 0; i < 6; i++) mug(k, 6.66, F + 1.55, -2.7 + i * 0.46, [CREAM, BLUE, RED][i % 3]); k.box(0.06, 0.08, 3, TIMBER, 6.76, F + 1.7, -1.5);
    for (const y of [2.05, 2.5]) { k.box(0.24, 0.04, 3.1, PALE, 6.66, F + y, -1.4); for (let i = 0; i < 12; i++) k.tub(0.065, 0.07, 0.2, 6, [0xb8462e, 0xd9a441, 0x6f7f3a, 0x7a2f3f, 0xe8c98a][(i * 3 + (y > 2.2 ? 1 : 0)) % 5], 6.65, F + y + 0.12, -2.8 + i * 0.255, { end: CREAM }); }
    // From the beam over it, pans, onions in plaits and herbs to dry.
    for (let i = 0; i < 9; i++) { const x = 1.5 + i * 0.52, y = 3.0; if (i % 3 === 0) { k.beam([x, y, -2.05], [x, y - 0.3, -2.05], 0.012, 0.012, IRON); k.tub(0.17, 0.12, 0.1, 9, COPPER, x, y - 0.42, -2.05, { r: [1.4, 0, 0], under: true, end: 0x7a3c22 }); } else if (i % 3 === 1) for (let j = 0; j < 5; j++) k.lump(0.055, 0xc9822e, x + (j % 2 ? 0.035 : -0.035), y - 0.14 - j * 0.085, -2.05); else { k.beam([x, y, -2.05], [x, y - 0.18, -2.05], 0.02, 0.02, CREAM); k.lump(0.12, [SAGE, 0x8a7a9c][(i / 3 | 0) % 2], x, y - 0.33, -2.05, [0.7, 1.5, 0.7], 0.15); } }
    // The loft on the left: a ladder, a bed under a quilt, a shelf of paperbacks, a small round lamp somebody is still reading by.
    const L = 3.05; k.box(4.3, 0.12, 2.9, WOOD, -4.6, L, -2.85); k.beam([-2.5, L, -1.42], [-6.75, L, -1.42], 0.2, 0.18, TIMBER); for (const e of [-0.24, 0.24]) k.beam([-3.2 + e, F, -0.65], [-3.2 + e, L + 0.7, -1.35], 0.06, 0.07, PALE); for (let i = 0; i < 9; i++) { const t = (i + 0.6) / 10.4; k.beam([-3.44, F + t * 3.2, -0.65 - t * 0.7], [-2.96, F + t * 3.2, -0.65 - t * 0.7], 0.045, 0.045, PALE); }
    k.box(2.1, 0.26, 1.15, PALE, -4.9, L + 0.2, -2.35); lying(k, -4.9, L + 0.39, -2.35, 0, () => quilt(k, -0.72, 1.06, -0.6, 0.6, 0, PATCH, 7, 5)); k.quad([-5.62, L + 0.12, -1.75], [-3.84, L + 0.12, -1.75], [-3.84, L + 0.39, -1.76], [-5.62, L + 0.39, -1.76], RED); k.lump(0.26, WHITE, -5.72, L + 0.46, -2.35, [0.7, 0.5, 1.5], 0.02);
    // Pictures, a pair of snowshoes and a mountain somebody painted.
    k.box(1.0, 0.7, 0.05, BRASS, 4.4, F + 2.45, Z + 0.06); k.quad([3.95, F + 2.15, Z + 0.1], [4.85, F + 2.15, Z + 0.1], [4.85, F + 2.75, Z + 0.1], [3.95, F + 2.75, Z + 0.1], 0xe9a77a, 0x7fa6c4); k.tri([4.0, F + 2.15, Z + 0.11], [4.7, F + 2.15, Z + 0.11], [4.3, F + 2.62, Z + 0.11], 0x5b6f8a); k.tri([4.18, F + 2.48, Z + 0.115], [4.42, F + 2.48, Z + 0.115], [4.3, F + 2.62, Z + 0.115], WHITE);
    // A cloth down each table, a candle in a bottle, and the fork somebody has put down.
    for (const x of [-3.35, 3.35]) { lying(k, x, F + 0.826, 2.6, 0, () => { for (let i = 0; i < 13; i++) k.quad([-1.95 + i * 0.3, -0.16, 0], [-1.65 + i * 0.3, -0.16, 0], [-1.65 + i * 0.3, 0.16, 0], [-1.95 + i * 0.3, 0.16, 0], i % 2 ? RED : CREAM); }); for (const e of [-0.85, 0.75]) { k.tub(0.02, 0.05, 0.2, 6, 0x3f6b4a, x + e, F + 0.93, 2.6); k.tub(0.018, 0.018, 0.1, 5, CREAM, x + e, F + 1.07, 2.6); } }
  });
  const dog = k.pos.length / 3;
  glow(0.95, () => { const w = 0xf2e8d8, b = 0xa9683a, y = F + 0.02; k.lump(0.46, b, 0.12, y + 0.2, -1.75, [1.2, 0.62, 0.72], 0.03); k.lump(0.3, w, -0.2, y + 0.17, -1.68, [0.9, 0.75, 0.95], 0.03); });
  const dogEnd = k.pos.length / 3;
  glow(0.95, () => { const w = 0xf2e8d8, b = 0xa9683a, y = F + 0.02; k.lump(0.21, w, -0.56, y + 0.15, -1.62, [1.1, 0.9, 0.9], 0.03); for (const e of [-1, 1]) k.lump(0.1, 0x6e4022, -0.52, y + 0.2, -1.62 + e * 0.17, [1, 1.3, 0.5], 0.05); k.lump(0.06, IRON, -0.77, y + 0.13, -1.62); for (const e of [-1, 1]) k.lump(0.11, b, -0.55, y + 0.24, -1.62 + e * 0.1, [1.2, 0.8, 0.8], 0.03); for (const [x, z] of [[-0.35, -1.36], [0.42, -1.36]]) k.lump(0.12, w, x, y + 0.07, z, [1.7, 0.7, 0.9], 0.03); k.lump(0.1, b, 0.78, y + 0.08, -1.6, [1.9, 0.6, 0.7]); });
  // The fire itself, with a kettle on a hook over it, and the small flames.
  k.dim = 1;
  glow(1.35, () => { for (const [x, h, c] of [[-0.24, 0.42, 0xff8a2a], [0.02, 0.62, 0xffb23e], [0.26, 0.38, 0xff8a2a], [0.08, 0.36, 0xffe08a]]) k.tub(0.001, 0.13, h, 5, c, x, F + 0.24 + h / 2, Z + 0.78 + (c === 0xffe08a ? 0.05 : 0)); for (const x of [-4.2, -2.6, 2.5, 4.1]) k.tub(0.001, 0.018, 0.06, 4, 0xffe9a8, x, F + 1.15, 2.6); k.lump(0.09, 0xffe3a0, -6.1, L0 + 0.62, -2.3); for (const x of [-1.3, 0.55]) k.tub(0.001, 0.02, 0.07, 4, 0xffe9a8, x, F + 2.02, Z + 0.42); });
  for (let i = 0; i < 3; i++) k.tub(0.05, 0.06, 0.75, 5, 0x3a2618, -0.1 + i * 0.1, F + 0.22 + (i % 2) * 0.09, Z + 0.78, { r: [0, 0, 1.45 + i * 0.12] });
  k.beam([-0.6, F + 1.2, Z + 0.8], [0, F + 1.2, Z + 0.8], 0.03, 0.03, IRON); k.beam([0, F + 1.2, Z + 0.8], [0, F + 1.08, Z + 0.8], 0.02, 0.02, IRON); k.glow('room', 0.5, () => kettle(k, 0, F + 0.82, Z + 0.8, 0x3c3a38));
  return [dog, dogEnd];
}
const L0 = 3.05;

// Out in front: the ring of stones, seats that look over the fire at the town and the sun going down, and what people have left.
export const HUT_FIRE = [5.2, 16.6];
const G = 0, LOOK = 0.46;                                                               // what stands on the land is drawn as if it were level (Kit.drape); the way the view is
const by = (a, r) => [HUT_FIRE[0] + Math.sin(LOOK + Math.PI + a) * r, HUT_FIRE[1] + Math.cos(LOOK + Math.PI + a) * r];
const CIRCLE = [[-1.3, 1.95, RED], [-0.46, 2.0, 0x4f8a8b], [0.42, 2.0, MUSTARD], [1.24, 1.95, 0xe8e0cc]].map(([a, r, color]) => { const [x, z] = by(a, r); return { x, z, color, yaw: LOOK - a * 0.62 }; });
const SWING = (() => { const [x, z] = by(-0.1, 4.0); return { x, z, yaw: LOOK }; })();
export const HUT_SEATS = [
  ...CIRCLE.map(c => ({ x: c.x - Math.sin(c.yaw) * 0.06, y: G + 0.25, z: c.z - Math.cos(c.yaw) * 0.06, face: c.yaw, name: 'By the fire at the top hut', open: 1, low: 1 })),
  ...[-0.36, 0.36].map(e => ({ x: SWING.x + Math.cos(SWING.yaw) * e, y: G + 0.52, z: SWING.z - Math.sin(SWING.yaw) * e, face: SWING.yaw, name: 'The old lift chair at the top hut', open: 1, low: 1 })),
];
export function hutFront(k) {
  const [fx, fz] = HUT_FIRE;
  k.drape(() => {
    // Always there: the stones, black in the middle, and a row of small cairns, one for everybody who got up here.
    for (let i = 0; i < 11; i++) { const a = i * 0.5712; k.stone(0.27, 0.2, 0.2, STONE, fx + Math.sin(a) * 0.62, G + 0.06, fz + Math.cos(a) * 0.62, a, 0.12); }
    k.tub(0.55, 0.6, 0.06, 9, 0x2a2521, fx, G + 0.02, fz); for (let i = 0; i < 3; i++) k.tub(0.05, 0.055, 0.7, 5, 0x3d2a1c, fx, G + 0.13 + i * 0.03, fz, { r: [1.35, i * 1.05, 0] });
    for (let i = 0; i < 7; i++) { const x = -5.6 + i * 1.0 + 0.3 * Math.sin(i * 4), z = 20.6 + 0.4 * Math.sin(i * 2.3), n = 3 + (i * 5) % 3; let y = G - 0.04; for (let j = 0; j < n; j++) { const s = 0.36 - j * 0.066, h = 0.11 - j * 0.008; k.stone(s, h, s * 0.8, STONE, x + 0.02 * Math.sin(j * 3 + i), y + h / 2, z, i + j * 1.3, 0.1); y += h; } k.cap(0.16, 0.14, x, y, z, 0.06); }
    // The old chair off the first lift, hung from a frame of logs behind the others.
    k.put(SWING.x, G, SWING.z, [0, SWING.yaw], () => {
      for (const e of [-1, 1]) { k.beam([e * 1.02, 0, 0.34], [e * 0.95, 2.05, 0], 0.13, 0.13, PALE, { no: 'fb' }); k.beam([e * 1.02, 0, -0.42], [e * 0.95, 2.05, 0], 0.13, 0.13, PALE, { no: 'fb' }); }
      k.beam([-1.2, 2.08, 0], [1.2, 2.08, 0], 0.15, 0.15, PALE, { s: 0.1 }); k.box(0.5, 0.2, 0.04, 0xe8dcc0, 0, 2.02, 0.1); k.text('No 1', 0, 2.02, 0.125, 0.12, RED, { max: 0.4 });
      const c = 0x2f6d8c; for (const e of [-1, 1]) { k.beam([e * 0.66, 2.05, 0], [e * 0.66, 0.56, 0], 0.035, 0.035, IRON, { no: 'fb' }); k.beam([e * 0.66, 0.56, 0.2], [e * 0.66, 0.5, -0.2], 0.04, 0.04, IRON); k.beam([e * 0.66, 0.76, 0.22], [e * 0.66, 0.76, -0.24], 0.04, 0.04, IRON); }
      for (let i = 0; i < 4; i++) k.box(1.36, 0.035, 0.105, c, 0, 0.5, 0.18 - i * 0.12, { by: 0.08, s: i ? 0 : 0.09 }); for (let i = 0; i < 3; i++) k.box(1.36, 0.11, 0.03, c, 0, 0.66 + i * 0.14, -0.25 - i * 0.03, { by: 0.08, s: i === 2 ? 0.06 : 0 });
      k.only(1, () => { lying(k, -0.32, 0.53, 0, 0, () => quilt(k, -0.26, 0.26, -0.2, 0.2, 0, PATCH, 4, 3)); k.put(-0.32, 0.6, -0.225, [-0.1, 0], () => quilt(k, -0.26, 0.26, 0, 0.42, 0.02, PATCH, 4, 3)); });
    });
    k.only(1, () => {
      CIRCLE.forEach((c, i) => adirondack(k, c.x, G, c.z, c.yaw, c.color, [null, [CREAM, RED], null, [BLUE, CREAM]][i]));
      // A kettle on three poles, a stump for a table, wood split and stacked, and the axe left in the block.
      const top = [fx, G + 1.72, fz]; for (let i = 0; i < 3; i++) { const a = LOOK + 0.55 + i * 2.0944; k.beam([fx + Math.sin(a) * 0.86, G, fz + Math.cos(a) * 0.86], [top[0] - Math.sin(a) * 0.07, top[1] + 0.12, top[2] - Math.cos(a) * 0.07], 0.045, 0.045, PALE, { no: 'b' }); } k.beam(top, [fx, G + 1.36, fz], 0.012, 0.012, IRON); kettle(k, fx, G + 1.07, fz, BLUE);
      const stump = (x, z, r, h) => { k.tub(r, r * 1.1, h, 8, 0x6b4c33, x, G + h / 2, z, { end: 0xc79f6a, s: 0.1 }); };
      { const [x, z] = by(-0.9, 2.35); stump(x, z, 0.19, 0.42); mug(k, x - 0.05, G + 0.42, z, RED); mug(k, x + 0.07, G + 0.42, z + 0.06, CREAM); } { const [x, z] = by(0.84, 2.35); stump(x, z, 0.18, 0.4); k.lump(0.1, 0xc08040, x, G + 0.45, z, [1.6, 0.8, 0.9]); k.box(0.24, 0.015, 0.16, WOOD, x, G + 0.41, z); }
      { const [x, z] = by(2.0, 3.3); k.logs(x, G, z, 9, 5, LOOK + 1.2); stump(x + 0.9, z + 1.1, 0.24, 0.36); k.put(x + 0.9, G + 0.36, z + 1.1, [0.5, 0.8], () => { k.box(0.035, 0.62, 0.045, PALE, 0, 0.3, 0); k.box(0.03, 0.15, 0.2, 0x8a9094, 0, 0.03, 0.05); }); }
      for (const [a, r] of [[0.02, 0.8], [0.12, 0.85]]) { const [x, z] = by(a, r); k.beam([x, G + 0.25, z], [fx + 0.1, G + 0.75, fz], 0.014, 0.014, PALE); }          // sticks with dough on the end
      // Old skis for a fence on the windy side, in all the colours skis used to be.
      for (let i = 0; i < 13; i++) { const a = 1.35 + i * 0.075, [x, z] = by(a, 5.2), h = 1.35 + 0.22 * Math.sin(i * 2.7), c = [RED, CREAM, BLUE, MUSTARD, 0x4f8a8b, 0xc2572f, SAGE][(i * 3) % 7]; k.put(x, G - 0.05, z, [0.04 * Math.sin(i * 5), LOOK - a, 0.05 * Math.sin(i * 3.1)], () => { k.box(0.1, h, 0.03, c, 0, h / 2, 0, { no: 'u' }); k.box(0.1, 0.2, 0.03, c, 0, h + 0.08, 0.035, { r: [0.4, 0, 0], no: 'u' }); k.box(0.1, 0.09, 0.032, CREAM, 0, h * 0.66, 0.001, { no: 'btulr' }); }); }
      { const p = a => { const [x, z] = by(a, 5.18); return [x, G + 0.85, z]; }; k.beam(p(1.3), p(1.8), 0.05, 0.07, TIMBER); k.beam(p(1.8), p(2.3), 0.05, 0.07, TIMBER); }
      // Stones to step on from the deck, a paper lantern by every other one, and lanterns on a line from the hut's corner post to a pole.
      for (let i = 0; i < 6; i++) { const t = (i + 0.7) / 6.3, x = 1.2 + (fx - 0.6 - 1.2) * t * t, z = 11 + (fz - 3.9 - 11) * t + 1.4 * t * t; k.stone(0.56, 0.08, 0.44, STONE, x, G + 0.01, z, i * 0.9, 0.06); if (i % 2 === 0) { const s = i % 4 ? 1 : -1; k.box(0.05, 0.42, 0.05, TIMBER, x + s * 0.62, G + 0.21, z); paper(k, x + s * 0.62, G + 0.66, z, 0.13, 0xffd9a0); } }
      const post = [9.3, G + 3.1, 14.4], from = [6.9, 3.8, 9.9], far = [7.6, G + 2.9, 20.0]; for (const q of [post, far]) { k.box(0.1, q[1] + 0.3, 0.1, PALE, q[0], q[1] / 2 - 0.15, q[2], { s: 0.1 }); }
      for (const [a, b] of [[from, post], [post, far]]) { const n = 5, p = t => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? 1.5 * t * (1 - t) : 0)); for (let i = 0; i < n; i++) { k.beam(p(i / n), p((i + 1) / n), 0.016, 0.016, IRON, { no: 'fbt' }); if (i) { const q = p(i / n); paper(k, q[0], q[1] - 0.05, q[2], 0.15 + 0.03 * (i % 2), [0xffc98a, 0xffe2ae, 0xf7a58a, 0xffd9a0][i % 4]); } } }
    });
  });
  k.only(1, () => {
    // On the deck: fleeces along the benches, pots by the steps, a lantern each side of the door.
    for (const e of [-1, 1]) { for (const u of [3.4, 5.2]) k.box(0.62, 0.05, 0.42, 0xefe8d8, e * u, 1.025, 8.72, { by: 0.02 }); pot(k, e * 3.0, 0.55, 9.6, 0.19, 0x4f7a4a, e > 0 ? 0xd8453a : 0xf0d9c0); paper(k, e * 1.75, 0.98, 4.95, 0.17, 0xffd9a0); }
    // Paper stars in the high window.
    for (const [x, y, r, c] of [[-1.5, 4.0, 0.3, 0xffe2a0], [0.2, 4.35, 0.36, 0xffc07a], [1.7, 3.85, 0.26, 0xffe9c0], [-3.0, 3.55, 0.2, 0xffc07a], [3.1, 3.5, 0.2, 0xffe2a0]]) star(k, x, y, 4.12, r, c, 'room');
  });
}
const WARMTH = 0xffa84e;
// What falls out of the glass: over the deck, down its edge and out on the grass toward the fire.
export const hutSpill = () => [
  ...[-3.65, 3.65].map(u => ({ at: [u, 4.55], w: 4.0, d: 9.5, turn: 0, spread: 1.25, color: WARMTH, gain: 0.85, cols: 3 })),
  { at: [0, 4.6], w: 1.8, d: 11, turn: 0, spread: 1.7, color: 0xffb866, gain: 0.8 },
  ...[[7.1, 2.6], [7.1, -2.6]].map(at => ({ at, w: 1.4, d: 3.6, turn: Math.PI / 2, color: WARMTH, gain: 0.5, cols: 2 })), ...[[-7.1, 2.6], [-7.1, -2.6]].map(at => ({ at, w: 1.4, d: 3.6, turn: -Math.PI / 2, color: WARMTH, gain: 0.5, cols: 2 })),
  { at: [0, 13.4], r: 2.6, color: 0xffb866, gain: 0.35 }, { at: [9.0, 14.4], r: 2.0, color: 0xffa050, gain: 0.16 },
];

// ---- The lighthouse. Ida's door stands open while she is in; round the back, out of the wind, half a boat stood on end with a seat in it.
export const BOAT = { x: -4.9, z: -5.2, yaw: Math.PI - 0.12 };
const inBoat = (u, y, v) => ({ x: BOAT.x + Math.cos(BOAT.yaw) * u + Math.sin(BOAT.yaw) * v, y, z: BOAT.z - Math.sin(BOAT.yaw) * u + Math.cos(BOAT.yaw) * v });
export const LIGHT_SEATS = [-0.27, 0.27].map(e => ({ ...inBoat(e, 0.47, -0.02), face: BOAT.yaw, name: 'Half a boat, out of the wind', low: 1 }));
export function lightSpot(k) {
  k.drape(() => k.put(BOAT.x, -0.05, BOAT.z, [0, BOAT.yaw], () => {
    // The shell: ribs of planks from the ground to where the bow comes together overhead.
    const n = 7, wide = t => 0.78 * (1 - t ** 2.6) + 0.02, deep = t => 0.62 * (1 - t ** 3) + 0.05, H = 2.55, ring = i => { const t = i / n, w = wide(t), d = deep(t), y = t * H, lean = 0.34 * t * t; return [[w, y, 0.2 + lean], [w * 0.9, y, -d * 0.55 + lean], [w * 0.4, y, -d + lean], [-w * 0.4, y, -d + lean], [-w * 0.9, y, -d * 0.55 + lean], [-w, y, 0.2 + lean]]; };
    for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1), c = i === 5 ? WHITE : 0x3f7f8c; for (let j = 0; j < 5; j++) { k.quad(a[j], a[j + 1], b[j + 1], b[j], k.tint(0xb58c5c, 0.07)); k.quad(a[j + 1], a[j], b[j], b[j + 1], k.tint(c, 0.05)); } for (const e of [0, 5]) k.beam(a[e], b[e], 0.06, 0.07, PALE, { no: 'fb' }); }
    for (let q = 0; q < 3; q++) k.box(1.36 - q * 0.05, 0.05, 0.17, PALE, 0, 0.44, 0.1 - q * 0.18, { by: 0.08 }); k.box(1.3, 0.4, 0.04, 0x8b6a44, 0, 0.22, 0.12, { no: 'b' });
    k.cap(0.3, 0.3, 0, H - 0.1, 0.32, 0.12);
    k.only(1, () => { for (const [x, c, d] of [[-0.42, RED, CREAM], [0.4, MUSTARD, BLUE]]) { k.box(0.4, 0.36, 0.12, c, x, 0.68, -0.27, { r: [-0.25, 0, 0.12 * Math.sign(x)] }); k.box(0.41, 0.05, 0.125, d, x, 0.68, -0.268, { r: [-0.25, 0, 0.12 * Math.sign(x)], no: 'b' }); } k.box(1.22, 0.07, 0.46, 0x5f7d6a, 0, 0.49, -0.06, { by: 0.06 }); k.beam([0, 2.05, 0], [0, 1.86, 0], 0.012, 0.012, IRON); k.lamp(0, 1.72, 0, 1.3, BRASS); });
  }));
  k.only(1, () => {
    k.drape(() => {
      // A tea table made of a crate, a spyglass on legs, and a jar of what the tide leaves.
      const t = inBoat(-1.05, 0, 0.5); k.box(0.5, 0.42, 0.42, PALE, t.x, 0.05, t.z, { r: [0, 0.3, 0] }); k.tub(0.085, 0.1, 0.14, 8, BLUE, t.x - 0.1, 0.33, t.z); k.beam([t.x - 0.02, 0.33, t.z], [t.x + 0.07, 0.39, t.z], 0.03, 0.03, BLUE); k.lump(0.02, CREAM, t.x - 0.1, 0.42, t.z); mug(k, t.x + 0.14, 0.26, t.z + 0.08, CREAM); mug(k, t.x + 0.1, 0.26, t.z - 0.12, CREAM);
      const s = inBoat(1.3, 0, 1.0); for (let i = 0; i < 3; i++) k.beam([s.x + Math.sin(i * 2.1) * 0.36, -0.16, s.z + Math.cos(i * 2.1) * 0.36], [s.x, 1.18, s.z], 0.03, 0.03, TIMBER, { no: 'fb' }); k.put(s.x, 1.24, s.z, [-0.05, Math.PI - 0.4], () => { k.tub(0.05, 0.05, 0.5, 8, BRASS, 0, 0, 0.05, { lie: true }); k.tub(0.036, 0.036, 0.32, 8, 0x5a3a26, 0, 0, -0.32, { lie: true }); });
    });
    // The washing: she only has jumpers with stripes.
    k.box(0.08, 2.1, 0.08, PALE, 7.4, 1.0, 1.2, { s: 0.06 }); k.beam([7.4, 1.98, 0.9], [7.4, 1.98, 1.5], 0.05, 0.05, PALE);
    washing(k, [3.5, 2.1, 1.0], [7.4, 1.95, 1.2], [[0.12, WHITE, 0x2f4f7a, 0.6, 0.62], [0.36, RED, null, 0.18, 0.4], [0.44, RED, null, 0.18, 0.4], [0.56, WHITE, RED, 0.6, 0.62], [0.8, MUSTARD, null, 0.5, 0.85]]);
    k.drape(() => {
      // A garden the size of a door, edged with floats and white stones.
      k.box(1.7, 0.12, 2.6, 0x4a3626, -4.7, 0.05, 2.0, { no: 'u' }); for (let i = 0; i < 12; i++) { const r = i % 3, q = (i / 3) | 0; if (r < 2) { k.lump(0.17, [0x7fa06a, 0x8f6f8f][r], -5.2 + r * 0.45, 0.2, 1.0 + q * 0.62, [1, 0.75, 1], 0.1); k.lump(0.1, 0xa9c48a, -5.2 + r * 0.45, 0.27, 1.0 + q * 0.62); } else { k.beam([-4.2, 0.1, 1.0 + q * 0.62], [-4.2, 1.35, 1.1 + q * 0.5], 0.025, 0.025, PALE, { no: 'fb' }); for (let j = 0; j < 4; j++) k.lump(0.11, 0x5f8a4a, -4.2 + 0.05 * Math.sin(j * 3 + i), 0.3 + j * 0.27, 1.02 + q * 0.6 + 0.05 * Math.cos(j * 2), [1, 0.8, 1], 0.12); k.lump(0.045, RED, -4.12, 0.7, 1.08 + q * 0.6); } }
      for (let i = 0; i < 9; i++) { const u = i < 5 ? [-5.7 + i * 0.5, 3.42] : [-3.76, 3.1 - (i - 5) * 0.62]; k.lump(0.13, i % 3 === 1 ? 0xf08a3c : WHITE, u[0], 0.1, u[1], [1, 0.85, 1], 0.04); }
    });
    // Glass floats in a net on the wall, green as the sea.
    for (const [x, y, r, c] of [[0.28, 1.05, 0.13, 0x6fb0a0], [0.42, 0.84, 0.12, 0x5a96b0], [0.2, 0.8, 0.11, 0x9cc48a]]) k.glow('lamps', 0.35, () => k.lump(r, c, x, y, 3.66, [], 0.03)); k.beam([0.3, 1.55, 3.56], [0.3, 1.1, 3.62], 0.02, 0.02, PALE, { no: 'fb' });
    pot(k, 2.75, 0, 4.15, 0.15, 0x4f7a4a, MUSTARD); pot(k, 3.15, 0, 4.1, 0.12, 0x6d8f5a, ROSE);
    paper(k, 0.95, 0.72, 4.35, 0.13, 0xffd9a0); k.box(0.05, 0.6, 0.05, TIMBER, 0.95, 0.28, 4.35);
  });
}
// Ida's kitchen, through the open door: x0..x1 and z0..z1 are its walls.
export function idaRoom(k, x0, x1, z0, z1) {
  const F = 0.2, E = 2.3, a = x0 + 0.08, b = x1 - 0.08, back = z0 + 1.6, front = z1 - 0.06, m = (x0 + x1) / 2;
  k.dim = 0.75;
  k.glow('keeper', 1, () => {
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const w = (b - a) / 5, d = (front - back) / 4; k.quad([a + i * w, F, back + (j + 1) * d], [a + (i + 1) * w, F, back + (j + 1) * d], [a + (i + 1) * w, F, back + j * d], [a + i * w, F, back + j * d], (i + j) % 2 ? 0x4f7f8a : CREAM); }
    k.quad([a, F, back], [b, F, back], [b, E, back], [a, E, back], 0xe6c98e); k.quad([a, F, back + 0.01], [b, F, back + 0.01], [b, 1.05, back + 0.01], [a, 1.05, back + 0.01], 0x6fa0a0); k.quad([a, F, front], [a, F, back], [a, E, back], [a, E, front], 0xdcbd80); k.quad([b, F, back], [b, F, front], [b, E, front], [b, E, back], 0xdcbd80); k.quad([a, E, back], [b, E, back], [b, E, front], [a, E, front], 0xb99a6a);
    // The stove with a pan on it, the table laid for whoever comes, and every year's book of names on the shelf.
    k.box(0.72, 0.8, 0.55, 0x3a4144, m - 0.55, F + 0.4, back + 0.32); k.tub(0.07, 0.07, 1.4, 6, 0x3a4144, m - 0.75, F + 1.4, back + 0.2); kettle(k, m - 0.42, F + 0.8, back + 0.34, RED);
    k.box(0.9, 0.05, 0.6, PALE, m + 0.6, F + 0.74, back + 0.75); for (const e of [-0.36, 0.36]) k.box(0.05, 0.72, 0.5, WOOD, m + 0.6 + e, F + 0.36, back + 0.75); mug(k, m + 0.4, F + 0.765, back + 0.85, BLUE); mug(k, m + 0.72, F + 0.765, back + 0.62, RED); k.lump(0.12, 0xc08040, m + 0.56, F + 0.82, back + 0.66, [1.5, 0.8, 1]);
    for (const y of [1.45, 1.85]) { k.box(1.5, 0.04, 0.2, PALE, m + 0.35, y, back + 0.12); for (let i = 0; i < 11; i++) k.box(0.09, 0.24 + 0.03 * (i % 3), 0.15, [0x2f4f7a, RED, 0x3f6b4a, MUSTARD, 0x6e4022][(i * 2 + (y > 1.6 ? 1 : 0)) % 5], m - 0.3 + i * 0.12, y + 0.15, back + 0.13); }
    k.put(a + 0.05, 1.7, front - 0.55, [0, Math.PI / 2], () => { k.box(0.8, 0.06, 0.03, TIMBER, 0, 0.1, 0); k.box(0.36, 0.75, 0.1, 0xe3b23c, -0.18, -0.32, 0.07); k.tub(0.13, 0.17, 0.1, 7, 0xe3b23c, 0.24, 0.02, 0.1); });
  });
  k.dim = 1;
  k.glow('keeper', 1.3, () => { k.box(0.34, 0.2, 0.02, 0xff8a34, m - 0.55, F + 0.42, back + 0.605); k.tub(0.04, 0.1, 0.12, 6, 0xffe6ae, m + 0.4, 1.86 + 0.12, back + 0.8, { under: true }); });
}
export const lightSpill = () => [
  { at: [1.75, 3.65], w: 0.95, d: 5.2, turn: 0, spread: 2.0, color: 0xffb866, gain: 1 },
  ...[[3.6, 2.3], [3.6, 0.35]].map(at => ({ at, w: 0.9, d: 3.4, turn: Math.PI / 2, color: WARMTH, gain: 0.7, cols: 2, rows: 2 })), { at: [0.95, 4.35], r: 1.3, color: WARMTH, gain: 0.4 },
  { at: [inBoat(0, 0, 0.9).x, inBoat(0, 0, 0.9).z], r: 1.9, color: WARMTH, gain: 0.5 },
];

// ---- The Sunrise Shack. Behind it a porch on stilts looks straight out to sea, for the one hour a day it is for. Y is its boards.
const Y = 0.22;
export const SHACK_PORCH = { z0: -5.3, z1: -2.5, x: 3.0 };
export const SHACK_WALK = { x: -3.75, w: 1.3, z0: -5.3, z1: 4.9 };
const SLINGS = [{ x: -1.75, z: -4.2, yaw: Math.PI + 0.14, c: [0xe0774c, CREAM] }, { x: -0.65, z: -4.1, yaw: Math.PI, c: [0x3aa39a, CREAM] }], BENCH = { x: 1.55, z: -3.75 };
export const SHACK_SEATS = [...SLINGS.map(s => ({ x: s.x, y: Y + 0.3, z: s.z, face: s.yaw, name: 'The porch at the Sunrise Shack', open: 1 })), ...[-0.36, 0.36].map(e => ({ x: BENCH.x + e, y: Y + 0.5, z: BENCH.z, face: Math.PI, name: 'The porch swing at the Sunrise Shack', open: 1 }))];
export function shackPorch(k) {
  const { z0, z1, x: X } = SHACK_PORCH;
  k.boards(-X, X, z0, z1, Y, 0xa58a68, { edge: 0.2, trim: 0x7d6547, ragged: 0.05 });
  // The way round to it from the front, past the surfboards: boards on posts, a rope to hold.
  const W = SHACK_WALK, a = W.x - W.w / 2, b = W.x + W.w / 2;
  k.boards(a, b, W.z0, W.z1, Y, 0xa58a68, { edge: 0.2, trim: 0x7d6547, ragged: 0.05 });
  for (let i = 0; i < 6; i++) { const z = W.z0 + 0.1 + i * (W.z1 - W.z0 - 0.2) / 5; k.box(0.12, 2.2, 0.12, 0x6b5a45, a + 0.06, -0.95, z, { no: 'tu' }); k.box(0.09, 0.95, 0.09, WHITE, a + 0.06, Y + 0.47, z, { no: 'u', s: 0.06 }); if (i) for (let j = 0; j < 4; j++) { const p = t => [a + 0.06, Y + 0.84 - 0.5 * t * (1 - t), z - (1 - t) * (W.z1 - W.z0 - 0.2) / 5]; k.beam(p(j / 4), p((j + 1) / 4), 0.035, 0.035, 0xd9c9a0, { no: 'fb' }); } }
  k.cap(W.w - 0.1, W.z1 - W.z0 - 0.1, W.x, Y + 0.002, (W.z0 + W.z1) / 2, 0.11);
  for (const x of [-2.85, 0, 2.85]) for (const z of [z0 + 0.15, -3.2]) k.box(0.15, 2.2, 0.15, 0x6b5a45, x, -0.95, z, { no: 'tu' });
  for (const x of [-2.9, 2.9]) k.box(0.11, 2.45, 0.11, WHITE, x, Y + 1.22, z0 + 0.15, { no: 'u', s: 0.07 });
  k.beam([-3.0, Y + 2.42, z0 + 0.15], [3.0, Y + 2.42, z0 + 0.15], 0.1, 0.12, WHITE); for (const x of [-2.9, 0.65, 2.45, 2.9]) k.beam([x, Y + 2.48, z0], [x, Y + 2.3, z1 + 0.05], 0.07, 0.09, WHITE, { no: 'fb' });
  // A sun coming up over the back wall, painted by somebody up a ladder: rays, then waves.
  const w = z1 - 0.025, sun = (r, i, n) => [Math.cos(i / n * Math.PI) * r, Y + 0.72 + Math.sin(i / n * Math.PI) * r, w];
  for (let i = 0; i < 11; i++) if (i % 2 === 0) { const r = i % 4 ? 1.35 : 1.62; k.quad(sun(0.64, i + 0.1, 11), sun(0.64, i + 0.9, 11), sun(r, i + 0.95, 11), sun(r, i + 0.05, 11), 0xf4f0dc, 0xf08a5a); }
  for (let i = 0; i < 10; i++) k.tri([0, Y + 0.72, w - 0.01], [sun(0.54, i + 1, 10)[0], sun(0.54, i + 1, 10)[1], w - 0.01], [sun(0.54, i, 10)[0], sun(0.54, i, 10)[1], w - 0.01], 0xf6803c);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const a = 2.9 - i * 0.483, b = a - 0.483, y = Y + 0.2 + j * 0.2, h = i % 2 ? 0.06 : 0, g = i % 2 ? 0 : 0.06; k.quad([a, y - 0.12, w - 0.015 + j * 0.003], [b, y - 0.12, w - 0.015 + j * 0.003], [b, y + 0.1 + g, w - 0.015 + j * 0.003], [a, y + 0.1 + h, w - 0.015 + j * 0.003], k.tint([0x2f6f86, 0x3f8f9c, 0x74b8b0][j], 0.04)); }
  for (const x of [-1.95, 1.95]) k.cap(1.7, 2.4, x, Y + 0.002, -3.95, 0.11);
  k.only(1, () => {
    // Striped canvas over it, two slings, the swing, and breakfast on a cable drum.
    for (let i = 0; i < 12; i++) { const a = -3 + i * 0.5, b = a + 0.5, c = i % 2 ? CREAM : 0xe08a4a; k.both([b, Y + 2.5, z0 - 0.1], [a, Y + 2.5, z0 - 0.1], [a, 2.56, z1], [b, 2.56, z1], c, c); k.both([a, Y + 2.3, z0 - 0.12], [b, Y + 2.3, z0 - 0.12], [b, Y + 2.5, z0 - 0.1], [a, Y + 2.5, z0 - 0.1], c, c); }
    for (const s of SLINGS) k.put(s.x, Y, s.z, [0, s.yaw], () => { for (const e of [-0.3, 0.3]) { k.beam([e, 0, 0.45], [e, 0.92, -0.52], 0.035, 0.045, PALE, { no: 'fb' }); k.beam([e, 0, -0.5], [e, 0.46, 0.42], 0.035, 0.045, PALE, { no: 'fb' }); } const p = t => [0, 0.46 - 0.92 * t + 1.38 * t * t, 0.42 - 0.94 * t]; for (let i = 0; i < 6; i++) { const a = p(i / 6), b = p((i + 1) / 6); for (let j = 0; j < 4; j++) { const u = -0.27 + j * 0.135; k.both([u, a[1], a[2]], [u + 0.135, a[1], a[2]], [u + 0.135, b[1], b[2]], [u, b[1], b[2]], s.c[j % 2], s.c[j % 2]); } } });
    k.put(BENCH.x, Y, BENCH.z, [0, Math.PI], () => { for (let i = 0; i < 4; i++) k.box(1.5, 0.035, 0.11, 0x86b8b2, 0, 0.44, 0.2 - i * 0.13, { by: 0.06 }); for (let i = 0; i < 3; i++) k.box(1.5, 0.1, 0.03, 0x86b8b2, 0, 0.6 + i * 0.15, -0.26 - i * 0.03, { by: 0.06 }); for (const e of [-1, 1]) { k.box(0.05, 0.05, 0.52, WHITE, e * 0.74, 0.66, -0.02); k.beam([e * 0.74, 0.45, 0.2], [e * 0.9, 2.36, 0], 0.016, 0.016, IRON, { no: 'fb' }); k.beam([e * 0.74, 0.45, -0.2], [e * 0.9, 2.36, 0], 0.016, 0.016, IRON, { no: 'fb' }); } k.box(0.38, 0.32, 0.11, MUSTARD, -0.5, 0.64, -0.17, { r: [-0.2, 0, 0.1] }); lying(k, 0.3, 0.465, 0, 0, () => quilt(k, -0.35, 0.35, -0.22, 0.24, 0, [CREAM, 0xe0774c, 0x3aa39a, MUSTARD], 5, 3)); });
    k.tub(0.34, 0.34, 0.05, 10, PALE, 0.2, Y + 0.45, -4.5); k.tub(0.15, 0.15, 0.42, 7, WOOD, 0.2, Y + 0.22, -4.5); k.tub(0.34, 0.34, 0.04, 10, PALE, 0.2, Y + 0.02, -4.5); mug(k, 0.08, Y + 0.475, -4.42, CREAM); mug(k, 0.36, Y + 0.475, -4.55, 0x3aa39a); k.lump(0.09, 0xd9a05a, 0.2, Y + 0.51, -4.64, [1.2, 0.7, 1.2]); k.box(0.15, 0.02, 0.15, 0xf6d04a, 0.2, Y + 0.505, -4.64);
    // Lanterns and strings of shells along the beam.
    for (const [i, x] of [-2.3, -1.2, 0.0, 2.7].entries()) paper(k, x, Y + 2.24, z0 + 0.15, 0.15, [0xffc98a, 0xffe2ae, 0xf7a58a, 0xffd9a0][i]); for (const x of [-1.75, -0.6, 0.55]) { k.beam([x, Y + 2.36, z0 + 0.15], [x, Y + 1.72, z0 + 0.15], 0.01, 0.01, CREAM, { no: 'fb' }); for (let j = 0; j < 4; j++) k.lump(0.05, [CREAM, ROSE, 0xe8b89a, WHITE][j], x, Y + 1.72 + j * 0.15, z0 + 0.15, [1, 0.8, 0.5]); }
    pot(k, 2.65, Y, -2.85, 0.16, 0x4f7a4a, 0xf0885a); pot(k, -2.65, Y, -5.0, 0.15, 0x7d9470, null);
  });
}
export const shackSpill = () => [
  { at: [-0.7, 2.6], w: 3.4, d: 5.6, turn: 0, spread: 1.4, color: 0xffb866, gain: 1 }, { at: [2.05, 2.6], w: 0.6, d: 2.6, turn: 0, color: WARMTH, gain: 0.5 }, { at: [3.1, 0.1], w: 1.4, d: 2.8, turn: Math.PI / 2, color: WARMTH, gain: 0.5, cols: 2 },
  { at: [-1.2, -4.1], r: 1.7, y: Y, color: 0xffa050, gain: 0.5 }, { at: [1.6, -4.1], r: 1.5, y: Y, color: 0xffa050, gain: 0.4 },
];
