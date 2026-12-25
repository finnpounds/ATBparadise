// The other houses on his street, no two alike: six kinds of small New England house, each made from a seed that picks its paint, trim,
// shutters, dormers, chimney, which way round it is, and what is lying about; the leaning power poles with a wire to every house; the street
// lamps. Built with homeMesh.js's Kit, so a house is one mesh (and its snow) and every window on the street can go green, or dark, one by one.
export const SIZES = {
  cottage: { w: 8, d: 9, h: 6.5 }, saltbox: { w: 9, d: 8, h: 7 }, cape: { w: 9, d: 8, h: 6 }, foursquare: { w: 9, d: 9, h: 8.5 }, duplex: { w: 13, d: 9, h: 8 }, lasthouse: { w: 9, d: 8, h: 6.5 },
  tripledecker: { w: 8.5, d: 13, h: 10.5 }, tripledecker_l: { w: 8.5, d: 13, h: 10.5 },
};
// What can be stood on, and what is solid, by kind: the same whatever the seed, and the same in a mirror (a seed may turn a house left for right).
const stairs = (x, z, w, y, n) => Array.from({ length: n }, (_, k) => ({ x, z: z + 0.15 + k * 0.3, w, d: 0.3, y: +(y * (n - k) / (n + 1)).toFixed(3) }));
const FLOORS = {
  cottage: [{ x: 0, z: 3.45, w: 7.2, d: 1.7, y: 0.48 }, ...stairs(0, 4.3, 1.5, 0.48, 2)],
  saltbox: [{ x: 0, z: 3.75, w: 1.9, d: 1.1, y: 0.42 }, ...stairs(0, 4.3, 1.9, 0.42, 1)],
  cape: [{ x: 0, z: 3.7, w: 1.8, d: 1.2, y: 0.42 }, ...stairs(0, 4.3, 1.8, 0.42, 1)],
  foursquare: [{ x: 0, z: 3.4, w: 8.2, d: 1.8, y: 0.62 }, ...stairs(0, 4.3, 1.7, 0.62, 3)],
  duplex: [-3.3, 3.3].flatMap(x => [{ x, z: 3.45, w: 4.6, d: 1.7, y: 0.48 }, ...stairs(x, 4.3, 1.4, 0.48, 2)]),
  lasthouse: [{ x: 0, z: 3.4, w: 3, d: 1.4, y: 0.48 }, ...stairs(0, 4.1, 1.5, 0.48, 2)],
  // Porches on the right as you face it, or the left: kinds of their own, since where the steps are must not hang on the seed.
  tripledecker: [{ x: 1.8, z: 5.55, w: 4.4, d: 1.9, y: 0.75 }, ...stairs(0.6, 6.5, 1.4, 0.75, 3)], tripledecker_l: [{ x: -1.8, z: 5.55, w: 4.4, d: 1.9, y: 0.75 }, ...stairs(-0.6, 6.5, 1.4, 0.75, 3)],
};
const SOLIDS = {
  cottage: [{ x: 0, z: -0.85, w: 7.2, d: 6.9, h: 6.4 }], saltbox: [{ x: 0, z: -0.3, w: 8.4, d: 7, h: 6.9 }], cape: [{ x: 0, z: -0.25, w: 8.4, d: 6.7, h: 5.7 }],
  foursquare: [{ x: 0, z: -0.9, w: 8.2, d: 6.8, h: 8.3 }], duplex: [{ x: 0, z: -0.8, w: 12.4, d: 6.8, h: 7.8 }], lasthouse: [{ x: 0, z: -0.45, w: 7.8, d: 6.3, h: 6.4 }],
  ...Object.fromEntries([['tripledecker', 1], ['tripledecker_l', -1]].map(([k, e]) => [k, [{ x: 0, z: -0.15, w: 8, d: 9.5, h: 10.2 }, { x: e * -2.2, z: 5.05, w: 3, d: 0.95, h: 9.9 }, { x: 0, z: -5.6, w: 4.6, d: 1.5, h: 9.6 }]])),
};

import * as THREE from 'three';
import { Kit, rgb, dice, WHITE, IRON, FLOWERS, bench, woodpile } from './homeMesh.js';

// Paint that has seen some winters: [walls, trim, shutters, door].
export const PAINT = [
  [0xd8cfb4, 0xf0ebdf, 0x35543a, 0x8c3b2e], [0x9a4a3c, 0xe6dfce, 0x2e3a3a, 0x3a4668], [0x8fa08a, 0xefe9da, 0x4a3f35, 0xc99a3a], [0x7d95a6, 0xeeeae0, 0x2b3c52, 0xb5503c], [0xe2dccb, 0xf4f1e8, 0x2b3c52, 0x35607a],
  [0xcfae62, 0xf0ebdf, 0x5a4a35, 0x3f6f74], [0x9b958a, 0xece7da, 0x7a3a30, 0x7a3a30], [0xb98d84, 0xf1ebe0, 0x4a4a52, 0x4a5f4a], [0x6f8584, 0xe9e3d4, 0xd8cfb4, 0xd0a53c], [0xb7bda2, 0xf0ebdf, 0x6a4632, 0x6a4632],
  [0x7b6a58, 0xe3dac6, 0x3f5a4a, 0xa5522f], [0xc3c8c6, 0xf4f1e8, 0x3f6f74, 0xc65a2e], [0xa98a5c, 0xece5d3, 0x35442f, 0x2f5d62], [0x5f7466, 0xe6dfce, 0xb9a06a, 0x9a4436],
];
export const ROOFS = [0x55504d, 0x6b5648, 0x4a5458, 0x5d6358, 0x7a5a4e, 0x4c4a52];
const LEAVES = [0x55713c, 0x6a8347, 0x4f6a3a, 0x7a8a4a];
export const CURTAINS = [0xe0d6bb, 0xb9c4c0, 0xcf9f8a, 0xd9b45a, 0x9fb0b4, 0xd8d2c2];
const pick = (r, list) => list[(r() * list.length) | 0];

// ---- what lies about: each stands at its own middle, its front to +z, no wider than a metre or so ----
export const THINGS = {
  barrel(k) { k.rod([0, 0, 0], [0, 0.42, 0], 0.24, 0.29, 9, 0x6b5a42, false); k.rod([0, 0.42, 0], [0, 0.86, 0], 0.29, 0.24, 9, 0x6b5a42); for (const y of [0.18, 0.68]) k.rod([0, y, 0], [0, y + 0.05, 0], 0.285, 0.29, 9, IRON, false); k.drift(0.4, 0.4, 0, 0.86, 0, 0.12); },
  bins(k) { for (const [x, c] of [[-0.3, 0x4a5a4a], [0.32, 0x3f5a7a]]) { k.rod([x, 0.03, 0], [x, 0.85, 0], 0.2, 0.25, 7, c); k.box(0.5, 0.06, 0.5, rgb(c, 1.2), x, 0.88, 0.02); k.drift(0.44, 0.44, x, 0.91, 0.02, 0.13); } },
  chair(k) {                                           // an Adirondack chair
    const c = pick(k.r, [0xd9604c, 0x4f8a8a, 0xe9e5da, 0xd0a53c, 0x7a9a5a]); for (let i = 0; i < 5; i++) k.bar([(i - 2) * 0.115, 0.3, -0.15], [(i - 2) * 0.135, 1 - Math.abs(i - 2) * 0.05, -0.42], 0.075, rgb(c, 0.94 + (i % 2) * 0.1), true);
    for (let i = 0; i < 4; i++) k.box(0.56, 0.03, 0.12, c, 0, 0.3 + i * 0.03, -0.12 + i * 0.13); for (const e of [-1, 1]) { k.bar([e * 0.27, 0.36, 0.34], [e * 0.27, 0.02, -0.45], 0.06, c, true); k.box(0.07, 0.56, 0.05, c, e * 0.33, 0.28, 0.3, 'd'); k.box(0.13, 0.03, 0.66, c, e * 0.35, 0.57, 0.02); } k.drift(0.5, 0.45, 0, 0.38, 0.05, 0.1);
  },
  birdbath(k) { k.rod([0, 0, 0], [0, 0.1, 0], 0.2, 0.17, 8, 0xa8a396); k.rod([0, 0.1, 0], [0, 0.66, 0], 0.07, 0.09, 7, 0xb3ae9f); k.rod([0, 0.66, 0], [0, 0.78, 0], 0.12, 0.33, 10, 0xb3ae9f); k.rod([0, 0.772, 0], [0, 0.785, 0], 0.27, 0.27, 10, 0x6f97a6); k.drift(0.5, 0.5, 0, 0.78, 0, 0.12); },
  gnome(k) { k.rod([0, 0, 0], [0, 0.2, 0], 0.12, 0.1, 7, 0x35607a); k.blob(0, 0.26, 0, 0.09, 0.09, 0xe0b08a, 0.05); k.rod([0, 0.3, 0], [0.02, 0.56, 0], 0.1, 0.005, 7, 0xb3261e); k.rod([0, 0.27, 0.06], [0, 0.13, 0.12], 0.075, 0.01, 5, 0xf2efe6); k.at(0.4, 0, 0.1, 0, () => { for (let i = 0; i < 3; i++) k.rod([i * 0.13, 0, i % 2 * 0.1], [i * 0.13, 0.08 + i * 0.03, i % 2 * 0.1], 0.02, 0.02, 5, 0xe9e5da); for (let i = 0; i < 3; i++) k.rod([i * 0.13, 0.07 + i * 0.03, i % 2 * 0.1], [i * 0.13, 0.13 + i * 0.03, i % 2 * 0.1], 0.07, 0.01, 7, 0xc9503c); }); },
  flamingos(k) { for (const [x, z, a] of [[-0.3, 0, 0.3], [0.3, 0.15, -0.6]]) k.at(x, 0, z, a, () => { for (const e of [-0.03, 0.05]) k.bar([e, 0, 0], [e, 0.45, 0], 0.012, IRON); k.blob(0, 0.54, 0, 0.17, 0.11, 0xe8899a, 0.08, 6); k.bar([0.12, 0.58, 0], [0.23, 0.76, 0], 0.035, 0xe8899a); k.bar([0.23, 0.76, 0], [0.17, 0.87, 0], 0.035, 0xe8899a); k.bar([0.17, 0.87, 0], [0.27, 0.86, 0], 0.045, 0xe8899a, true); k.box(0.05, 0.03, 0.03, IRON, 0.29, 0.845, 0); }); },
  bike(k) { k.at(0, 0, 0, 0, () => k.bike(pick(k.r, [0x3f7f78, 0xb5503c, 0xd0a53c, 0x6a5a8a, 0x4a6a9a]), { lite: true, side: k.flip ? -1 : 1, basket: k.r() < 0.5 }), 0.1); },
  barrow(k) { k.at(0, 0, 0, 0.4, () => { k.poly([[-0.35, 0.32, 0.26], [0.3, 0.32, 0.2], [0.45, 0.62, 0.3], [-0.42, 0.62, 0.34]], 0x4f7a5a); k.poly([[0.3, 0.32, -0.2], [-0.35, 0.32, -0.26], [-0.42, 0.62, -0.34], [0.45, 0.62, -0.3]], 0x4f7a5a); k.poly([[0.3, 0.32, 0.2], [0.3, 0.32, -0.2], [0.45, 0.62, -0.3], [0.45, 0.62, 0.3]], 0x456a4f); k.poly([[-0.35, 0.32, -0.26], [-0.35, 0.32, 0.26], [-0.42, 0.62, 0.34], [-0.42, 0.62, -0.34]], 0x456a4f); k.blob(0, 0.58, 0, 0.36, 0.14, 0x5a4632, 0.15); k.drift(0.6, 0.45, 0, 0.66, 0, 0.12); for (const e of [-1, 1]) { k.bar([0.55, 0.2, e * 0.05], [-0.95, 0.5, e * 0.27], 0.04, 0x9a7048, true); k.bar([-0.3, 0.32, e * 0.2], [-0.36, 0, e * 0.24], 0.035, IRON); } k.at(0.55, 0.19, 0, 0, () => k.ring(0.16, 0.06, 9, 0x2a2a2a, 0.07)); }); },
  pots(k) { for (const [x, z, r] of [[-0.2, 0, 0.2], [0.2, 0.1, 0.16], [0.02, 0.32, 0.12]]) { k.rod([x, 0, z], [x, r * 1.3, z], r * 0.6, r * 0.85, 8, 0xb5653f); k.blob(x, r * 1.9, z, r * 0.95, r * 0.9, 0x3f6a3c, 0.08, 7); } },   // clipped box, green all year: the pumpkins come with October (homeYards.js)
  canoe(k) {                                           // upside down on two sawhorses, along x
    for (const x of [-0.75, 0.75]) { k.box(0.07, 0.08, 0.8, 0x9a7a52, x, 0.6, 0); for (const e of [-1, 1]) for (const i of [-1, 1]) k.bar([x, 0.6, e * 0.3], [x + i * 0.18, 0, e * 0.36], 0.05, 0x9a7a52); }
    const at = [[-1.75, 0.03, 0.78], [-1.2, 0.27, 0.99], [0, 0.38, 1.04], [1.2, 0.27, 0.99], [1.75, 0.03, 0.78]], c = pick(k.r, [0x3f6a4a, 0xa5472f, 0x35607a]); for (let i = 1; i < 5; i++) { const [a, w, h] = at[i - 1], [b, v, g] = at[i]; for (const e of [1, -1]) { const s = [[a, 0.66, e * w], [b, 0.66, e * v], [b, g - 0.06, e * v * 0.6], [a, h - 0.06, e * w * 0.6]], t = [[a, h - 0.06, e * w * 0.6], [b, g - 0.06, e * v * 0.6], [b, g, 0], [a, h, 0]]; k.poly(e > 0 ? s : s.reverse(), c); k.poly(e > 0 ? t : t.reverse(), rgb(c, 1.15)); } } k.drift(2.2, 0.3, 0, 1, 0, 0.14);
  },
  ladder(k) { for (const e of [-0.2, 0.2]) k.bar([e, 0, 0.55], [e, 2.9, 0.02], 0.055, 0xb08a5c, true); for (let i = 1; i < 9; i++) k.bar([-0.2, i * 0.32, 0.55 - i * 0.058], [0.2, i * 0.32, 0.55 - i * 0.058], 0.035, 0xb08a5c); },
  tank(k) { for (const e of [-0.42, 0.42]) k.box(0.1, 0.3, 0.4, 0x8f8a7e, e, 0.15, 0); k.rod([-0.62, 0.55, 0], [0.62, 0.55, 0], 0.27, 0.27, 9, 0xdcd8cc); for (const e of [-1, 1]) k.rod([e * 0.62, 0.55, 0], [e * 0.74, 0.55, 0], 0.27, 0.13, 9, 0xdcd8cc); k.box(0.14, 0.12, 0.14, 0x8f9a94, 0, 0.86, 0); k.drift(1.1, 0.3, 0, 0.8, 0, 0.13); },
  wood(k) { woodpile(k, 1.5, 5); },
  sled(k) { k.at(0, 0.05, 0.1, 0.1, () => { for (const e of [-0.1, 0, 0.1]) k.box(0.08, 1.15, 0.02, 0xb08a5c, e, 0.6, 0.02); for (const y of [0.3, 0.85]) k.box(0.38, 0.05, 0.05, 0x9a4436, 0, y, 0); for (const e of [-0.17, 0.17]) k.bar([e, 0, -0.05], [e, 1.25, -0.05], 0.025, 0xb3261e, true); }, -0.2); },
  hoop(k) { k.rod([0, 0, -0.3], [0, 2.6, -0.3], 0.045, 0.04, 6, 0x5a6266); k.bar([0, 2.6, -0.3], [0, 2.8, 0], 0.06, 0x5a6266); k.box(1.05, 0.7, 0.04, 0xe9e5da, 0, 2.9, 0.02); k.box(0.36, 0.28, 0.02, 0xb5503c, 0, 2.8, 0.045); k.box(0.3, 0.22, 0.02, 0xe9e5da, 0, 2.8, 0.052); k.at(0, 2.62, 0.27, 0, () => k.ring(0.21, 0.025, 9, 0xd0622c), Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.bar([Math.cos(a) * 0.2, 2.6, 0.27 + Math.sin(a) * 0.2], [Math.cos(a + 0.5) * 0.12, 2.28, 0.27 + Math.sin(a + 0.5) * 0.12], 0.012, 0xe9e5da); } },
  trellis(k) { for (let i = 0; i < 5; i++) k.bar([(i - 2) * 0.2, 0, 0.06], [(i - 2) * 0.26, 2.3, 0.05], 0.03, 0xe9e5da); for (let i = 0; i < 6; i++) k.box(0.9 + i * 0.04, 0.03, 0.025, 0xe9e5da, 0, 0.35 + i * 0.36, 0.075); for (let i = 0; i < 11; i++) { const x = (k.r() - 0.5) * 0.9, y = 0.2 + k.r() * 2.1; k.blob(x, y, 0.13, 0.17, 0.15, pick(k.r, LEAVES), 0.3, 5); if (i % 2) k.blob(x + 0.07, y + 0.05, 0.27, 0.055, 0.05, 0xc9506a, 0.1, 4); } },
};
export const bush = (k, x, z, r, h) => { k.blob(x, h * 0.75, z, r, h, pick(k.r, LEAVES), 0.22, 7); k.drift(r * 1.1, r * 1.1, x, h * 1.45, z, 0.12); };
export const bed = (k, x0, x1, z) => {                        // flowers and low green along a wall, behind a row of stones
  k.box(x1 - x0, 0.1, 0.5, 0x4f3f30, (x0 + x1) / 2, 0.02, z, 'dk'); for (let x = x0; x < x1; x += 0.24) k.box(0.2, 0.12, 0.14, rgb(0x9a958a, 0.8 + k.r() * 0.35), x + 0.12, 0.05, z + 0.28, 'd');
  const c = pick(k.r, FLOWERS), e = pick(k.r, FLOWERS); for (let x = x0 + 0.15; x < x1 - 0.1; x += 0.27) { const h = 0.13 + k.r() * 0.16; k.blob(x, h, z + (k.r() - 0.5) * 0.2, 0.15, h, pick(k.r, LEAVES), 0.3, 5); k.blob(x + 0.04, h * 2, z + 0.03 + (k.r() - 0.5) * 0.2, 0.065, 0.06, k.r() < 0.6 ? c : e, 0.2, 4); }
};
export const dormer = (k, x, zf, y0, e, r, w, back, o, win) => {   // a small gable standing out of a slope, a window in it
  k.at(x, 0, 0, -Math.PI / 2, () => k.gable({ ...o, x0: back, x1: zf, z0: -w / 2, z1: w / 2, y0, e, r, over: 0.16, rake: 0.16, sides: 'fkr', foot: null, corners: false, rakes: 'r', seg: 99 }));
  for (const s of [-1, 1]) k.box(0.1, e - y0, 0.06, o.trim, x + s * (w / 2 - 0.05), (y0 + e) / 2, zf + 0.02, 'ud');
  k.at(x, 0, zf, 0, win);
};
export const portico = (k, z, y, w, out, top, o, look) => {   // over a front step: a gable on two posts, a flat hood on brackets, or a pent roof
  if (look === 0) { k.at(0, 0, 0, -Math.PI / 2, () => k.gable({ ...o, x0: z, x1: z + out, z0: -w / 2, z1: w / 2, y0: top, e: top + 0.05, r: top + 0.62, over: 0.12, rake: 0.12, sides: 'r', foot: null, corners: false, rakes: 'r', wall: o.trim, seg: 99 })); for (const e of [-1, 1]) { k.box(0.12, top - y, 0.12, o.trim, e * (w / 2 - 0.1), (top + y) / 2, z + out - 0.1, 'ud'); k.box(0.19, 0.08, 0.19, o.trim, e * (w / 2 - 0.1), y + 0.04, z + out - 0.1, 'd'); k.box(0.12, 0.13, out, o.trim, e * (w / 2 - 0.1), top - 0.02, z + out / 2); } k.box(w, 0.13, 0.12, o.trim, 0, top - 0.02, z + out - 0.1); }
  else if (look === 1) { k.box(w, 0.14, out * 0.8, o.trim, 0, top + 0.16, z + out * 0.4); k.box(w + 0.1, 0.06, out * 0.8 + 0.05, rgb(o.roof, 0.95), 0, top + 0.26, z + out * 0.4 + 0.02, 'd'); k.drift(w, out * 0.75, 0, top + 0.29, z + out * 0.4, 0.2); for (const e of [-1, 1]) { k.bar([e * (w / 2 - 0.16), top - 0.45, z + 0.04], [e * (w / 2 - 0.16), top + 0.1, z + out * 0.65], 0.08, o.trim); k.box(0.08, 0.6, 0.06, o.trim, e * (w / 2 - 0.16), top - 0.18, z + 0.04); } }
  else { k.at(0, top, z + out * 0.75, 0, () => k.slope(-w / 2, w / 2, out * 0.75, 0.5, 0.12, o.roof, { trim: o.trim, step: 0.25 })); for (const e of [-1, 1]) { k.poly(e > 0 ? [[w / 2 - 0.05, top, z + out * 0.75], [w / 2 - 0.05, top, z], [w / 2 - 0.05, top + 0.5, z]] : [[-w / 2 + 0.05, top, z], [-w / 2 + 0.05, top, z + out * 0.75], [-w / 2 + 0.05, top + 0.5, z]], o.trim); k.bar([e * (w / 2 - 0.12), top - 0.55, z + 0.04], [e * (w / 2 - 0.12), top, z + out * 0.65], 0.08, o.trim); } }
};
const slab = (k, z, w, d, y, c = 0x9a958a) => { k.box(w, y + 0.3, d, c, 0, y / 2 - 0.15, z + d / 2, 'dk'); k.box(w + 0.06, 0.07, d + 0.04, rgb(c, 1.1), 0, y - 0.03, z + d / 2, 'k'); k.drift(w, d, 0, y, z + d / 2, 0.12); k.box(w, y / 2 + 0.2, 0.3, rgb(c, 0.94), 0, y / 4 - 0.1, z + d + 0.15, 'dk'); k.drift(w, 0.28, 0, y / 2, z + d + 0.16, 0.1); };

function house(kind, o = {}) {
  const seed = o.seed ?? 1, r = dice(seed * 31 + kind.length * 7), last = kind === 'lasthouse', P = PAINT[(seed * 5 + kind.length) % PAINT.length], k = new Kit(seed * 17 + 3, last ? false : r() < 0.5);
  const paint = last ? [0xe6e4dc, 0xf3f1ea, 0x3a4a44, 0x3a4a44] : P, wall = o.color ?? paint[0], trim = o.trim ?? paint[1], roof = o.roof ?? (last ? 0x5a5a5c : ROOFS[(seed * 3 + kind.length) % ROOFS.length]), door = paint[3];
  const shut = last ? null : r() < 0.55 ? paint[2] : null, cur = pick(r, CURTAINS), upper = r() < 0.35 && !last ? rgb(rgb(wall), 0.72) : null, tint = h => upper ? y => y > h ? upper : wall : wall, sash = !last && r() < 0.25 ? paint[2] : trim;
  const base = { trim, roof, gutter: r() < 0.6, over: 0.34, rake: 0.26, foot: pick(r, [0x8f8a7e, 0x9a8478, 0x7d7a74]) }, brickC = pick(r, [0x8a4a3a, 0x7d4438, 0x9a6a54, 0x8f8a80]);
  const chairIn = o.chair ?? (!last && r() < 0.4), over = pick(r, [1, 1, 2]);
  const W = (id, x, y, w, h, more = {}) => k.window(id, x, y, w, h, { trim, sash, over, curtain: r() < 0.72 ? cur : null, shade: r() < 0.25 ? 0.3 : 0, ...more });
  // A row of windows on a side or the back: [id, along, up, w, h], seen from outside.
  const on = (side, half, list, more) => k.at(side === 'l' ? -half : side === 'r' ? half : 0, 0, side === 'k' ? -half : 0, side === 'l' ? -Math.PI / 2 : side === 'r' ? Math.PI / 2 : Math.PI, () => list.forEach(([id, x, y, w, h]) => W(id, x, y, w, h, more)));
  const box = !last && r() < 0.35 ? 0x6b4a32 : null, porchLamp = (x, y, z = 0) => { k.box(0.05, 0.05, 0.13, IRON, x, y + 0.18, z + 0.06); k.lamp(x, y, z + 0.16, { size: 0.11, tall: 0.17, reach: last ? 4.5 : 3.4, power: last ? 1.2 : 0.8 }); };
  const wreath = z => { if (!last && r() < 0.3) k.at(0, 0, z, 0, () => { k.ring(0.17, 0.075, 9, 0x4a6a3a, 0.06); k.box(0.12, 0.08, 0.04, 0xb3261e, 0, -0.17, 0.04); }); };
  let front, body, bedAt = [], hx;                    // where the front wall is, the half width of the body, and where flowers can go
  if (kind === 'cottage') {
    front = 2.6; body = 3.6; const e = 3.25, off = r() < 0.5;
    k.at(0, 0, 0, -Math.PI / 2, () => k.gable({ ...base, x0: -4.3, x1: front, z0: -body, z1: body, e, r: 6.3, wall: tint(3.2) }));
    k.at(0, 0, front, 0, () => {
      const dx = off ? -1.9 : 0; k.door(dx, 0.48, 0.92, 2.02, door, { trim, glass: r() < 0.6 ? 'half' : 'top' }); k.at(dx, 1.95, 0.09, 0, () => wreath(0));
      if (off) { W('f1', 0.35, 1.65, 1.05, 1.4, { shut: null }); W('f2', 2.2, 1.65, 1.05, 1.4, { shut: null, chair: chairIn }); } else { W('f1', -2.1, 1.65, 1.1, 1.4, { shut }); W('f2', 2.1, 1.65, 1.1, 1.4, { shut, chair: chairIn }); }
      if (seed % 2) { W('u1', -0.62, 4.45, 0.85, 1.15); W('u2', 0.62, 4.45, 0.85, 1.15); } else W('u1', 0, 4.4, 1.1, 1.3, { shut });
      k.at(0, 5.72, 0, 0, () => { for (let i = 0; i < 4; i++) k.box(0.42, 0.04, 0.05, rgb(trim, 0.8), 0, -0.14 + i * 0.09, 0.05); for (const s of [-1, 1]) k.box(0.05, 0.42, 0.07, trim, s * 0.23, 0, 0.04); k.box(0.52, 0.05, 0.07, trim, 0, 0.22, 0.04); });
      k.porch({ x0: -3.6, x1: 3.6, out: 1.7, y: 0.48, hi: 3.3, lo: 2.7, posts: seed % 3 ? [-3.46, -0.95, 0.95, 3.46] : [-3.46, -1.2, 1.2, 3.46], gap: [-0.95, 0.95], stepW: 1.5, trim, roof, fancy: r() < 0.6, post: pick(r, [0.12, 0.16]) });
      porchLamp(dx + 0.75, 2.05); if (r() < 0.6) k.at(-2.55, 0.48, 0.4, 0.1, () => bench(k, pick(r, [0x4f7a74, 0x9a7048, 0xb5503c]), 1.1)); else k.at(2.5, 0.48, 0.7, -0.25, () => THINGS.chair(k));
    });
    on('l', body, [['l1', 1.1, 1.75, 0.95, 1.3], ['l2', -2.4, 1.75, 0.95, 1.3]]); on('r', body, [['r1', -1.1, 1.75, 0.95, 1.3], ['r2', 2.4, 1.75, 0.8, 1.1]]); on('k', 4.3, [['b1', -1.9, 1.75, 0.95, 1.2], ['b2', 1.9, 1.75, 0.95, 1.2], ['b3', 0, 4.5, 0.9, 1.1]]);
    if (r() < 0.75) k.chimney(pick(r, [-1.5, 1.5]), -1.8, 0.62, 0.62, 4.6, 6.9, brickC); else k.rod([1.6, 4.4, -2], [1.6, 6.5, -2], 0.09, 0.09, 7, 0x6a6e70);
  } else if (kind === 'saltbox') {
    front = 3.2; body = 4.2;
    k.gable({ ...base, x0: -body, x1: body, z0: -3.8, z1: front, e: 5, eb: 2.75, r: 6.85, zr: 1.1, wall });
    k.at(0, 0, front, 0, () => {
      k.door(0, 0.42, 0.95, 2.05, door, { trim, glass: 'top' }); k.at(0, 1.75, 0.09, 0, () => wreath(0)); porchLamp(0.8, 1.95);
      for (const x of [-3.1, 3.1]) W(x < 0 ? 'f1' : 'f2', x, 1.75, 0.95, 1.4, { shut, box, chair: x > 0 && chairIn }); if (shut == null) for (const x of [-1.65, 1.65]) W(x < 0 ? 'f3' : 'f4', x, 1.75, 0.85, 1.4, { box });
      for (const [i, x] of [-3.1, 0, 3.1].entries()) W(`u${i + 1}`, x, 4.12, 0.9, 1.15, { shut });
    });
    slab(k, front, 1.9, 1.1, 0.42); portico(k, front, 0.42, 1.8, 1.05, 2.72, { ...base, wall }, (seed + 1) % 3); bedAt = [[-4, -1.1], [1.1, 4]];
    on('l', body, [['l1', 1.7, 1.75, 0.9, 1.3], ['l2', -1.6, 1.75, 0.9, 1.3], ['l3', 1.5, 4.2, 0.85, 1.1]]); on('r', body, [['r1', -1.7, 1.75, 0.9, 1.3], ['r2', 1.6, 1.75, 0.9, 1.3], ['r3', -1.5, 4.2, 0.85, 1.1]]); on('k', 3.8, [['b1', -2.4, 1.6, 0.95, 1.1], ['b2', 0.4, 1.6, 0.95, 1.1]]);
    k.chimney(pick(r, [0, 0, 1.9]), 0.7, 1, 0.7, 6, 7.5, brickC);
  } else if (kind === 'cape') {
    front = 3.1; body = 4.2; const e = 2.95, top = 5.65, n = r() < 0.7 ? 2 : 3;
    k.gable({ ...base, x0: -body, x1: body, z0: -3.6, z1: front, e, r: top, wall });
    k.at(0, 0, front, 0, () => {
      k.door(0, 0.42, 0.95, 2.02, door, { trim, glass: r() < 0.5 ? 'half' : 'top' }); k.at(0, 1.9, 0.09, 0, () => wreath(0)); porchLamp(-0.8, 1.95);
      for (const x of [-2.55, 2.55]) if (seed % 2) { const id = x < 0 ? 'f1' : 'f2'; W(id, x - 0.48, 1.72, 0.86, 1.35, { curtain: null, shut: null }); W(id, x + 0.48, 1.72, 0.86, 1.35, { curtain: null, chair: x > 0 && chairIn }); } else W(x < 0 ? 'f1' : 'f2', x, 1.72, 1.15, 1.4, { shut, box, chair: x > 0 && chairIn });
    });
    for (let i = 0; i < n; i++) { const x = n === 2 ? (i ? 2.1 : -2.1) : (i - 1) * 2.6; dormer(k, x, 2.35, 3.4, 4.62, 5.2, 1.35, 0.2, { ...base, wall }, () => W(`u${i + 1}`, 0, 4.1, 0.75, 0.95)); }
    slab(k, front, 1.8, 1.2, 0.42); portico(k, front, 0.42, 1.8, 1.15, 2.62, { ...base, wall }, seed % 3); bedAt = [[-4, -1], [1, 4]];
    on('l', body, [['l1', 1.3, 1.75, 0.9, 1.25], ['l2', -1.8, 1.75, 0.9, 1.25], ['l3', -0.2, 4.1, 0.8, 1]]); on('r', body, [['r1', -1.3, 1.75, 0.9, 1.25], ['r2', 1.8, 1.75, 0.9, 1.25], ['r3', 0.2, 4.1, 0.8, 1]]); on('k', 3.6, [['b1', -2.4, 1.72, 0.95, 1.1], ['b2', 0, 1.72, 0.95, 1.1], ['b3', 2.4, 1.72, 0.95, 1.1]]);
    if (r() < 0.5) k.chimney(0, -0.4, 0.95, 0.65, 4.9, 6.35, brickC); else { k.chimney(4.42, -0.3, 0.42, 1, -0.3, 2.7, brickC); k.chimney(4.4, -0.3, 0.38, 0.66, 2.7, 6.3, brickC); }
  } else if (kind === 'foursquare') {
    front = 2.5; body = 4.1; const e = 5.95, side = r() < 0.5, cap = tint(3.4);
    k.gable({ ...base, x0: -body, x1: body, z0: -4.3, z1: front, y0: 0.56, e, r: e + 0.001, wall: cap, sides: 'fklr', ridge: false, snow: false, roof: trim, over: 0.01, rake: 0.01, gutter: false });
    k.box(2 * body + 0.16, 0.16, 6.96, trim, 0, 3.42, -0.9, 'ud');
    k.hip({ x0: -body, x1: body, z0: -4.3, z1: front, e, r: 8.2, over: 0.55, roof, trim, gutter: base.gutter });
    dormer(k, 0, 1.6, 6.3, 7.18, 7.85, 1.9, -0.6, { ...base, wall: upper ?? wall }, () => W('a1', 0, 6.86, 1.15, 0.6, { shade: 0, curtain: null }));
    k.at(0, 0, front, 0, () => {
      const dx = side ? -2 : 0; k.door(dx, 0.62, 1, 2.08, door, { trim }); k.at(dx, 2.05, 0.09, 0, () => wreath(0)); porchLamp(dx + 0.8, 2.2);
      if (side) { W('f1', 0.95, 1.85, 1.1, 1.5); W('f2', 2.15, 1.85, 1.1, 1.5, { chair: chairIn }); } else { W('f1', -2.4, 1.85, 1.3, 1.5); W('f2', 2.4, 1.85, 1.3, 1.5, { chair: chairIn }); }
      W('u1', -2.4, 4.75, 1.05, 1.4, { shut }); W('u2', 2.4, 4.75, 1.05, 1.4, { shut }); if (seed % 2) W('u3', 0, 4.95, 0.7, 0.9);
      k.porch({ x0: -4.1, x1: 4.1, out: 1.8, y: 0.62, hi: 3.55, lo: 2.95, posts: [-3.92, -1.15, 1.15, 3.92], gap: [-1.15, 1.15], stepW: 1.7, trim, roof, fancy: false, post: 0.2, deck: 0x857d72 });
      if (r() < 0.5) k.at(side ? 2.2 : -2.5, 0.62, 0.75, 0, () => { bench(k, 0x9a7048, 1.2); for (const s of [-0.5, 0.5]) k.bar([s, 0.6, 0], [s * 1.04, 2.33, 0], 0.012, IRON); }); else k.at(2.6, 0.62, 0.7, -0.3, () => THINGS.chair(k));
    });
    for (const s of ['l', 'r']) on(s, body, [[s + '1', 1.6, 1.9, 1, 1.4], [s + '2', -1.8, 1.9, 1, 1.4], [s + '3', 1.6, 4.75, 0.95, 1.3], [s + '4', -1.8, 4.75, 0.95, 1.3]]); on('k', 4.3, [['b1', -2.3, 1.9, 1, 1.3], ['b2', 0.6, 1.9, 1, 1.3], ['b3', -2.3, 4.75, 0.95, 1.3], ['b4', 2.3, 4.75, 0.95, 1.3]]);
    k.chimney(2.3, -1.6, 0.6, 0.6, 6.5, 8.95, brickC);
  } else if (kind === 'duplex') {
    // the biggest of them: wider boards, and plain windows round the back, keep it to what the others cost
    front = 2.6; body = 6.2; base.step = 0.34;  const e = 5.25, two = r() < 0.5 ? PAINT[(seed * 5 + 9) % PAINT.length] : null, w2 = two ? two[0] : wall;      // some neighbours could not agree on a colour
    k.gable({ ...base, x0: -body, x1: 0, z0: -4.2, z1: front, e, r: 7.6, wall: tint(3.3), sides: 'fkl', rake: [0.24, 0], rakes: 'l', corners: true }); k.gable({ ...base, x0: 0, x1: body, z0: -4.2, z1: front, e, r: 7.6, wall: two ? w2 : tint(3.3), sides: 'fkr', rakes: 'r', rake: [0, 0.24] });
    k.box(0.16, e - 0.45, 0.1, trim, 0, (e + 0.45) / 2, front + 0.02, 'ud');
    for (const s of [-1, 1]) {
      const cc = s < 0 ? cur : pick(r, CURTAINS), id = s < 0 ? 'a' : 'b', sh = s < 0 ? shut : two ? two[2] : shut;
      k.at(s * 3.3, 0, 0, -Math.PI / 2, () => k.gable({ ...base, x0: -0.8, x1: front + 0.04, z0: -1.75, z1: 1.75, y0: 5.2, e: 5.24, r: 6.95, wall: s < 0 ? upper ?? wall : two ? w2 : upper ?? wall, sides: 'r', foot: null, corners: false, rakes: 'r', over: 0.3 }));
      k.at(s * 3.3, 0, front, 0, () => {
        k.door(s * -1.25, 0.48, 0.9, 2.02, s < 0 ? door : (two ?? paint)[two ? 3 : 2], { trim, id: id + 'door' }); W(id + 'f1', s * 0.9, 1.7, 1.5, 1.45, { curtain: cc, over: 2, chair: chairIn && s > 0 }); W(id + 'u1', -0.72, 4.35, 0.95, 1.3, { curtain: cc, shut: null }); W(id + 'u2', 0.72, 4.35, 0.95, 1.3, { curtain: cc }); W(id + 'a1', 0, 6, 0.55, 0.6, { shade: 0, curtain: null });
        k.porch({ x0: -2.3, x1: 2.3, out: 1.7, y: 0.48, hi: 3.3, lo: 2.7, posts: [-2.18, -0.78, 0.78, 2.18], gap: [-0.78, 0.78], stepW: 1.4, trim, roof, fancy: r() < 0.6 }); porchLamp(s * -0.55, 2.05); if (r() < 0.6) k.at(s * 1.55, 0.48, 0.8, -s * 0.3, () => THINGS[pick(r, ['chair', 'pots', 'gnome'])](k));
      });
    }
    for (const s of ['l', 'r']) on(s, body, [[s + '1', 1.4, 1.75, 0.95, 1.3], [s + '2', -2, 1.75, 0.95, 1.3], [s + '3', 1.4, 4.35, 0.9, 1.2], [s + '4', -2, 4.35, 0.9, 1.2]], { over: 1, head: false }); on('k', 4.2, [-4.7, -1.8, 1.8, 4.7].flatMap((x, i) => [[`b${i}`, x, 1.75, 0.95, 1.2], [`c${i}`, x, 4.35, 0.9, 1.2]]), { head: false, bars: false });
    for (const s of [-1, 1]) k.chimney(s * 0.42, -0.9, 0.55, 0.7, 6.9, 8.3, brickC);
  } else {                                             // the last one: white, plain, one lamp by the door and one window lit
    front = 2.7; body = 3.9; const e = 4.5;
    k.gable({ ...base, x0: -body, x1: body, z0: -3.6, z1: front, e, r: 6.35, wall, gutter: true });
    k.at(0, 0, front, 0, () => {
      k.door(0, 0.48, 0.95, 2.02, door, { trim, glass: 'half' }); porchLamp(0.78, 2.05);
      W('f1', -2.45, 1.75, 1.05, 1.45, { curtain: 0xe0c98a, shade: 0, over: 1, spill: 2 }); W('f2', 2.45, 1.75, 1.05, 1.45, { over: 1, shade: 0.4, chair: !!o.chair }); for (const [i, x] of [-2.45, 0, 2.45].entries()) W(`u${i + 1}`, x, 3.75, 0.9, 1.05, { over: 1, shade: 0.4 });
      k.porch({ x0: -1.5, x1: 1.5, out: 1.4, y: 0.48, hi: 3.05, lo: 2.65, posts: [-1.38, 1.38], gap: [-0.95, 0.95], stepW: 1.5, trim, roof, fancy: false, ceil: 0xb9c9c4 }); 
    });
    k.at(-1.05, 0.48, front + 0.55, 0.9, () => k.at(0, 0, 0, 0, () => { k.box(0.44, 0.04, 0.42, 0x6a5a48, 0, 0.42, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.04, b < 0 ? 1 : 0.6, 0.04, 0x6a5a48, a * 0.2, b < 0 ? 0.5 : 0.3, b * 0.19); for (let i = 0; i < 3; i++) k.box(0.38, 0.07, 0.025, 0x6a5a48, 0, 0.62 + i * 0.15, -0.19); }));
    on('l', body, [['l1', 1.1, 1.75, 0.95, 1.3], ['l2', -1.9, 1.75, 0.95, 1.3], ['l3', -0.4, 3.75, 0.85, 1]]); on('r', body, [['r1', -1.1, 1.75, 0.95, 1.3], ['r2', 1.9, 1.75, 0.95, 1.3], ['r3', 0.4, 3.75, 0.85, 1]]); on('k', 3.6, [['b1', -2.2, 1.75, 0.95, 1.2], ['b2', 1.4, 1.75, 0.95, 1.2]]);
    k.chimney(2.2, -0.45, 0.65, 0.65, 5.6, 7.05, 0x8a4a3a); bush(k, -3.5, front + 0.6, 0.45, 0.42); bush(k, 3.5, front + 0.6, 0.42, 0.38);
    k.at(3, 0, 4.9, 0, () => { k.box(0.1, 1.1, 0.1, 0xe9e5da, 0, 0.5, 0); k.box(0.24, 0.24, 0.5, 0x8d9496, 0, 1.18, 0.05); k.box(0.03, 0.18, 0.05, 0xb3261e, 0.14, 1.32, -0.05); k.drift(0.24, 0.5, 0, 1.3, 0.05, 0.12); });
    k.at(-4.6, 0, -1.4, Math.PI / 2, () => woodpile(k, 2.4, 6));
  }
  hx = SIZES[kind].w / 2;
  // Downpipes, the bulkhead to the cellar, the meter, something on the roof.
  if (base.gutter && kind !== 'cottage' && kind !== 'foursquare') k.at(0, 0, front, 0, () => k.downpipe(-body + 0.12, 0, (kind === 'cape' ? 2.95 : kind === 'duplex' ? 5.25 : kind === 'saltbox' ? 5 : 4.5) - 0.12, trim, -1));
  const low = /cape|cottage|saltbox/.test(kind), back = { cottage: -4.3, saltbox: -3.8, cape: -3.6, foursquare: -4.3, duplex: -4.2, lasthouse: -3.6 }[kind];
  k.at(body * 0.72, 0, back, Math.PI, () => { const c = last ? 0x5a6a62 : paint[2]; for (const e of [-1, 1]) { k.poly(e > 0 ? [[0.72, 0, 1.2], [0.72, 0, 0], [0.72, 0.75, 0], [0.72, 0.16, 1.2]] : [[-0.72, 0, 0], [-0.72, 0, 1.2], [-0.72, 0.16, 1.2], [-0.72, 0.75, 0]], 0x8f8a7e); k.quad([e < 0 ? -0.72 : 0.02, 0.17, 1.22], [e < 0 ? -0.02 : 0.72, 0.17, 1.22], [e < 0 ? -0.02 : 0.72, 0.77, 0], [e < 0 ? -0.72 : 0.02, 0.77, 0], rgb(c, e < 0 ? 1 : 0.9)); k.bar([e * 0.1, 0.45, 0.68], [e * 0.1, 0.55, 0.48], 0.03, IRON, true); } k.quad([-0.72, 0, 1.21], [0.72, 0, 1.21], [0.72, 0.16, 1.21], [-0.72, 0.16, 1.21], 0x8f8a7e); });
  k.at(body, 0, back + 1.2, Math.PI / 2, () => { k.box(0.2, 0.3, 0.12, 0x8b8f8c, 0, 1.5, 0.08, 'k'); k.rod([0, 1.52, 0.14], [0, 1.52, 0.2], 0.08, 0.07, 7, 0xb9c4c8); k.bar([0, 1.65, 0.06], [0, low ? 2.6 : 4.2, 0.06], 0.04, 0x8b8f8c); });
  if (!last) {
    if (r() < 0.3) k.at(-body - 0.02, low ? 2.45 : 4.9, back + 0.6, -Math.PI / 2, () => { k.bar([0, 0, 0], [0, 0.1, 0.35], 0.04, 0x8b8f8c); k.rod([0, 0.12, 0.38], [0.08, 0.2, 0.46], 0.06, 0.3, 9, 0xb9bcbd); });
    // Under the front windows: a flower bed or bushes; by the walk and down the sides, two or three of the THINGS.
    for (const [a, b] of bedAt) { const t = r(); if (t < 0.5) bed(k, a, b, front + 0.3); else for (let i = 0; i < 3; i++) bush(k, a + 0.45 + i * (b - a - 0.9) / 2, front + 0.5, 0.36 + r() * 0.16, 0.32 + r() * 0.18); }
    const porched = !bedAt.length, sx = Math.min(hx, body) + 0.75, names = Object.keys(THINGS), used = new Set(), one = list => { const q = list.filter(n => !used.has(n)), n = pick(r, q.length ? q : names); used.add(n); return THINGS[n]; };
    if (porched) for (const e of [-1, 1]) if (r() < 0.8) { const gx = kind === 'duplex' ? 5.1 : 2.6; if (r() < 0.5) bed(k, e * gx - 1, e * gx + 1, 4.65); else { bush(k, e * (gx - 0.55), 4.75, 0.4, 0.34); bush(k, e * (gx + 0.5), 4.7, 0.46, 0.4); } }
    k.at((r() < 0.5 ? -1 : 1) * (kind === 'duplex' ? 1.0 : hx - 0.9), 0, SIZES[kind].d / 2 + 0.95, r() * 0.8 - 0.4, () => { if (kind === 'duplex') k.at(r() < 0.5 ? 0.2 : -0.6, 0, 0, 0, () => one(['gnome', 'birdbath', 'pots'])(k)); else one(['gnome', 'flamingos', 'birdbath', 'pots', 'chair', 'bike'])(k); });
    k.at(-sx + 0.15, 0, -0.2 - r() * 1.4, -Math.PI / 2, () => one(['canoe', 'tank', 'wood', 'barrow', 'bike', 'bins'])(k)); k.at(sx - 0.25, 0, 0.8, Math.PI / 2, () => one(['bins', 'barrel', 'wood', 'bike', 'hoop', 'chair'])(k));
    k.at(body + 0.02, 0, -2.6, Math.PI / 2, () => one(['ladder', 'trellis', 'sled', 'barrel'])(k)); if (r() < 0.5) k.at(-body - 0.02, 0, 1.4, -Math.PI / 2, () => one(['trellis', 'sled', 'ladder'])(k));
    if (r() < 0.35) k.at(body - 0.3, 3.1, front + (porched ? 1.62 : 0.05), 0, () => { k.bar([0, 0, 0], [0.1, 0.6, 0.85], 0.03, 0xe9e5da, true); const c = pick(r, [[0x35607a, 0xe8b64a], [0x3f6b4f, 0xf2efe6], [0xb5503c, 0xe0c98a]]); for (let i = 0; i < 3; i++) { const a = [0.03 + i * 0.022, 0.15 + i * 0.14, 0.24 + i * 0.2], b = [0.03 + (i + 1) * 0.022, 0.15 + (i + 1) * 0.14, 0.24 + (i + 1) * 0.2]; for (const s of [0, 1]) { const q = [[a[0], a[1] - 0.6, a[2]], [b[0], b[1] - 0.6, b[2]], b, a]; k.quad(...(s ? q : q.reverse()), c[i % 2]); } } });
  }
  // Of an evening some of its windows are lit, the ones downstairs more often; the last house has just the one.
  for (const w of k.windows) w.evening = last ? (w.id === 'f1' ? 1 : 0) : /door/.test(w.id) ? (r() < 0.4 ? 0.7 : 0) : r() < (/f\d/.test(w.id) ? 0.72 : 0.34) ? 0.72 + r() * 0.28 : 0;
  const wire = k.where(body - 0.3, { cottage: 3.05, saltbox: 4.75, cape: 2.75, foursquare: 5.55, duplex: 5, lasthouse: 4.25 }[kind], front + (kind === 'cottage' ? 0.05 : 0.12));
  k.at(body - 0.3, wire.y, front, 0, () => { k.bar([0, -0.04, 0], [0, 0, 0.12], 0.05, 0x8b8f8c, true); k.rod([0, 0, 0.1], [0, 0.09, 0.12], 0.035, 0.03, 6, 0x8fa8a0); });
  const g = k.build({ userData: { wire: { x: wire.x, y: wire.y, z: wire.z } } }), cw = k.windows.find(w => w.id === (kind === 'duplex' ? 'bf1' : 'f2'));
  g.userData.chair = (chairIn || o.chair) && cw ? { id: cw.id, x: cw.x, y: cw.y, z: cw.z } : null; return g;
}

// ---- the triple-decker: Somerville's and Cambridge's own house, three flats one on another, each with its porch front and back ----
// [walls, trim, the dark colour of its sashes and roof edge, the front door]
const DECKERS = { cream: [0xe6d9b4, 0xf6f1e2, 0x4a5f4a, 0x8c3b2e], sage: [0x93a584, 0xf0ebdb, 0x5a3f33, 0xc9782e], mustard: [0xcf9f45, 0xf3ead0, 0x35543a, 0x2f5d62], barn: [0x9a4438, 0xeee4cf, 0x2e3a3a, 0xd9b45a], slate: [0x6b859b, 0xf0eee4, 0x2b3c52, 0xc0503c], rose: [0xc99a8c, 0xf4ecdf, 0x5a3f4a, 0x3f6f74], pine: [0x5b7a68, 0xeae2cc, 0xb0693a, 0xe0b04a] };
// Three households, no two in a house alike. Each has its curtains, the colour of its lamps, and what has ended up on its porch: that is called at the
// porch's floor by the house's wall, x along the free half of it (-1.4 to 1.4), z out to the rail at 1.7.
const LAMPS = [[1, 0.56, 0.2], [1, 0.66, 0.34], [1, 0.45, 0.16], [0.95, 0.72, 0.5], [1, 0.5, 0.32]];
const pot = (k, x, z, h, c, tall = 1) => { k.rod([x, 0, z], [x, h, z], h * 0.42, h * 0.55, 6, c); k.blob(x, h + 0.16 * tall, z, 0.17, 0.2 * tall, pick(k.r, LEAVES), 0.3, 5); };
const HOMES = {
  gardener(k, rail) { for (let i = 0; i < 4; i++) pot(k, -1.2 + i * 0.62, 1.42, 0.2 + k.r() * 0.12, pick(k.r, [0xb5673f, 0x35607a, 0xc98a5a]), 0.8 + k.r() * 0.9); k.box(1.5, 0.17, 0.18, 0x6b4a32, 0.3, rail - 0.06, 1.92); for (let i = 0; i < 6; i++) k.blob(-0.32 + i * 0.25, rail + 0.09, 1.92, 0.14, 0.12, i % 2 ? pick(k.r, FLOWERS) : pick(k.r, LEAVES), 0.3, 4); k.at(1.05, 0, 0.4, -0.5, () => THINGS.chair(k)); },
  cyclist(k) { k.at(0.3, 0, 1.36, 0, () => k.bike(pick(k.r, [0x3f7f78, 0xb5503c, 0xd0a53c, 0x6a5a8a]), { lite: true, side: -1 }), 0.12); k.at(-1.0, 1.55, 0.06, 0, () => { k.ring(0.31, 0.04, 9, 0x232323); k.rod([0, 0, -0.03], [0, 0, 0.05], 0.03, 0.03, 5, 0xb9bcbd); }); k.box(0.5, 0.34, 0.3, 0xa5472f, 1.15, 0.17, 0.3); k.box(0.54, 0.05, 0.34, 0x8b8f8c, 1.15, 0.36, 0.3); },
  couch(k) { const c = pick(k.r, [0x8a4a4a, 0x7a6a3a, 0x4a6a6a, 0xa5673f]); k.box(1.7, 0.26, 0.7, c, 0.2, 0.25, 0.42, 'd'); k.box(1.7, 0.55, 0.2, rgb(c, 0.9), 0.2, 0.55, 0.16); for (const e of [-1, 1]) { k.box(0.2, 0.34, 0.7, rgb(c, 1.1), 0.2 + e * 0.83, 0.42, 0.42); k.box(0.68, 0.12, 0.5, rgb(c, 1.18), 0.2 + e * 0.36, 0.43, 0.5); } k.box(0.34, 0.3, 0.08, 0xe8b64a, -0.3, 0.6, 0.38); k.rod([1.25, 0, 1.2], [1.25, 0.42, 1.2], 0.2, 0.2, 7, 0x9a7048); k.rod([1.25, 0.42, 1.2], [1.25, 0.52, 1.2], 0.045, 0.04, 6, 0xe9e5da); k.drift(1.5, 0.3, 0.2, 0.5, 0.6, 0.06); },
  lights(k, rail, top) {                               // a string of bulbs, in loops under the ceiling, and a chair for sitting under them
    const at = [], N = 9, y = t => top - 0.12 - 0.2 * Math.abs(Math.sin(t * Math.PI * 3)); for (let i = 0; i <= N; i++) at.push([-2.6 + i / N * 4.1, y(i / N), 1.62]); for (let i = 0; i < N; i++) k.rod(at[i], at[i + 1], 0.008, 0.008, 3, 0x2a2a2a, false);
    const from = k.P.length / 3; for (const [x, v, z] of at) k.box(0.08, 0.11, 0.08, 0xffe9b8, x, v - 0.07, z, 'ud'); const n = k.P.length / 3 - from; (k.lamps ??= []).push({ from, to: from + n, weigh: Array(n).fill(1.5), at: k.where(-0.5, top - 0.4, 1.2), dir: null, reach: 2.9, power: 0.85, color: LAMPS[1], id: 'string' });
    k.at(0.6, 0, 0.7, -0.35, () => THINGS.chair(k)); k.box(0.9, 0.05, 0.6, 0xa5472f, -0.7, 0.02, 0.8, 'd'); k.rod([-0.6, 0, 0.8], [-0.6, 0.42, 0.8], 0.22, 0.22, 7, 0x4f8a8a);
  },
  family(k) { k.at(-0.9, 0, 0.9, 0.5, () => THINGS.pots(k)); k.at(0.7, 0, 1.05, 0.5, () => { k.at(0.27, 0.17, 0, 0, () => k.ring(0.14, 0.05, 7, 0x232323)); for (const e of [-0.17, 0.17]) k.at(-0.25, 0.1, e, 0, () => k.ring(0.075, 0.05, 6, 0x232323)); k.bar([0.27, 0.17, 0], [0.18, 0.52, 0], 0.045, 0xc0392b); k.bar([0.22, 0.34, 0], [-0.25, 0.12, 0], 0.05, 0xc0392b); k.bar([0.18, 0.52, -0.16], [0.18, 0.52, 0.16], 0.03, 0xe9e5da, true); k.box(0.18, 0.04, 0.15, 0xe9e5da, -0.12, 0.3, 0); }); k.at(-0.2, 0, 0.1, 0.05, () => THINGS.sled(k)); },
  reader(k, rail, top) { k.at(0.4, 0, 0.55, -0.15, () => { bench(k, pick(k.r, [0x4f7a74, 0xd0a53c, 0xb5503c]), 1.35); for (const e of [-0.6, 0.6]) k.bar([e, 0.66, 0], [e, top, 0], 0.012, IRON); k.box(0.2, 0.05, 0.15, 0x35607a, 0.3, 0.5, 0.05); k.box(0.18, 0.04, 0.14, 0xc0503c, 0.31, 0.545, 0.05); }); pot(k, -1.1, 1.35, 0.32, 0x35607a, 2.2); },
};
const washing = (k, a, b, seed) => {                    // a line from a to b, pegged full: shirts, a towel, one long thing
  const n = 7, at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.16 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; k.under(() => { for (let i = 0; i < 5; i++) k.rod(at(i / 5), at((i + 1) / 5), 0.008, 0.008, 3, 0xd8d2c2, false); });
  for (let i = 0; i < n; i++) { const [x, y, z] = at((i + 0.7) / (n + 0.5)), w = 0.2 + k.r() * 0.16, h = [0.42, 0.62, 0.36, 0.8][(i + seed) % 4], c = pick(k.r, [0xf2efe6, 0x7d95a6, 0xd9604c, 0xe8b64a, 0x93a584, 0xf2efe6, 0x4a5f7a]), s = (k.r() - 0.5) * 0.14, q = [[x - w / 2, y - h, z + s], [x + w / 2, y - h, z + s], [x + w / 2, y - 0.01, z], [x - w / 2, y - 0.01, z]]; k.quad(...q, c); k.quad(...q.slice().reverse(), rgb(c, 0.85)); if ((i + seed) % 4 === 0) for (const e of [-1, 1]) { const u = [[x + e * w / 2, y - 0.16, z + 0.004], [x + e * (w / 2 + 0.11), y - 0.22, z + 0.004], [x + e * (w / 2 + 0.05), y - 0.03, z + 0.004]]; k.poly(e > 0 ? u : u.reverse(), c); k.poly(e > 0 ? u.slice().reverse() : u, c); } }
};
function tripleDecker(o = {}, left) {
  const seed = o.seed ?? 1, k = new Kit(seed * 23 + 11, left), r = dice(seed * 41 + 5), names = Object.keys(DECKERS), P = DECKERS[o.color] ?? DECKERS[names[(seed * 3 + 1) % names.length]], wall = typeof o.color === 'number' ? o.color : P[0], trim = o.trim ?? P[1], dark = P[2], door = P[3];
  const W = 4, F = 4.6, B = -4.9, Y = [0.75, 3.7, 6.65], E = 9.55, step = 0.34, shingled = r() < 0.4, band = r() < 0.45 ? rgb(rgb(wall), 0.8) : null, turned = r() < 0.6, canted = r() < 0.6, foot = pick(r, [0x8f8a7e, 0x8a5a4a, 0x7d7a74]), px0 = -0.4, px1 = 4, out = 1.9, dx = 0.6;
  // Shingles below and boards above, or boards all the way; the bays' panels and a belt between floors in another shade.
  const tone = y => band && y < Y[1] - 0.25 ? band : wall, face = (span, h = E, y0 = 0.5, more) => k.courses(y0, h, step, 0.03, tone, { span: () => span, low: 0.86, mix: shingled ? 0.075 : 0.03, seg: shingled ? 1.3 : 99, ...more });
  k.at(0, 0, F, 0, () => { face([-W, -3.7]); face([-0.7, W]); }); k.at(0, 0, B, Math.PI, () => face([-W, W], E, 0.5, { seg: 99 })); for (const e of [-1, 1]) k.at(e * W, 0, 0, e * Math.PI / 2, () => face(e > 0 ? [-F, -B] : [B, F], E, 0.5, { seg: 99 }));
  k.box(2 * W - 0.06, 1.2, F - B - 0.06, foot, 0, -0.1, (F + B) / 2, 'ud'); for (const x of [-W, W]) for (const z of [F, B]) k.box(0.17, E - 0.5, 0.17, trim, x - Math.sign(x) * 0.04, (E + 0.5) / 2, z - Math.sign(z) * 0.04, 'ud');
  // Who lives on each floor, from the bottom up.
  const homes = Object.keys(HOMES), who = []; while (who.length < 3) { const n = pick(r, homes); if (!who.includes(n)) who.push(n); } if (o.homes) o.homes.forEach((h, i) => { if (HOMES[h]) who[i] = h; });
  const curtains = [0, 1, 2].map(i => CURTAINS[(seed + i * 2 + 1) % CURTAINS.length]), tints = [0, 1, 2].map(i => LAMPS[(seed * 2 + i * 3) % LAMPS.length]);
  const win = (f, id, x, y, w, h, more) => k.window('abc'[f] + id, x, y, w, h, { trim, sash: r() < 0.12 ? dark : trim, curtain: r() < 0.7 ? curtains[f] : null, shade: r() < 0.3 ? 0.3 : 0, ...more }), plain = { head: false, bars: false };
  // The bay, up through all three: square, or with its sides turned out.
  const bx = -2.2, bw = canted ? 1.75 : 2.7, wide = 2.9, bd = 0.9, faces = canted ? [[0, 0, bd, 0, bw], ...[-1, 1].map(e => { const w = Math.hypot((wide - bw) / 2, bd); return [e * (wide + bw) / 4, 0, bd / 2, e * Math.atan2(bd, (wide - bw) / 2), w]; })] : [[0, 0, bd, 0, bw], ...[-1, 1].map(e => [e * bw / 2, 0, bd / 2, e * Math.PI / 2, bd])];
  k.at(bx, 0, F, 0, () => {
    faces.forEach(([x, , z, yaw, w], i) => k.at(x, 0, z, yaw, () => {
      k.courses(0.5, E, step, 0.03, tone, { span: () => [-w / 2, w / 2], low: 0.86, mix: 0.03 }); for (const e of i ? [] : [-1, 1]) k.box(0.13, E - 0.5, 0.1, trim, e * (w / 2 - 0.02), (E + 0.5) / 2, 0, 'udk'); k.box(w, 1, 0.04, foot, 0, 0, -0.03, 'udk');
      Y.forEach((y, f) => { const u = y + 1.55; if (i) win(f, 'w' + i, 0, u, canted ? 0.62 : 0.5, 1.55, plain); else if (canted) win(f, 'w0', 0, u, 1.25, 1.55, { over: 1, chair: f === seed % 3 }); else for (const e of [-1, 1]) win(f, 'w0', e * 0.62, u, 0.95, 1.55, { head: false }); if (f) { k.box(w + 0.06, 0.12, 0.09, trim, 0, y - 0.28, 0.03, 'k'); k.box(w - 0.3, 0.42, 0.03, rgb(rgb(wall), 0.86), 0, y + 0.24, 0.035, 'k'); } });
    }));
  });
  // The front porches: a floor, three posts, rails, a pale blue ceiling, and somebody's things.
  const rail = (x, z, L, y, yaw, gap, h = 0.95) => k.at(x, y, z, yaw, () => { k.box(L, 0.06, 0.1, trim, 0, h, 0, 'lr'); k.box(L, 0.05, 0.05, trim, 0, 0.12, 0, 'lr'); k.drift(L, 0.1, 0, h + 0.03, 0, 0.09); const m = Math.round(L / gap); for (let i = 1; i < m; i++) k.box(0.04, h - 0.18, 0.04, trim, -L / 2 + L * i / m, h / 2 + 0.05, 0, yaw || gap > 0.25 ? 'udlr' : 'udk'); });
  const post = (x, z, y, top) => { if (turned) { k.box(0.17, 1.02, 0.17, trim, x, y + 0.51, z, 'ud'); k.rod([x, y + 1.02, z], [x, top - 0.3, z], 0.095, 0.06, 6, trim, false); k.box(0.17, 0.3, 0.17, trim, x, top - 0.15, z, 'u'); } else { k.box(0.2, top - y, 0.2, trim, x, (y + top) / 2, z, 'ud'); k.box(0.28, 0.1, 0.28, trim, x, top - 0.16, z); } };
  const deck = (x0, x1, z0, z1, y, last) => { const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; k.box(w, 0.22, d, trim, x, y - 0.13, z, 'ud'); for (let i = 0; i < 4; i++) k.quad([x0 + w * i / 4, y, z1], [x0 + w * (i + 1) / 4, y, z1], [x0 + w * (i + 1) / 4, y, z0], [x0 + w * i / 4, y, z0], rgb(0x8d8478, 0.9 + (i * 7 % 4) * 0.06)); if (!last) k.quad([x0, y - 0.24, z0], [x1, y - 0.24, z0], [x1, y - 0.24, z1], [x0, y - 0.24, z1], 0xa9c9c8); };
  Y.forEach((y, f) => {
    const top = (Y[f + 1] ?? E + 0.02) - 0.24, zp = F + out - 0.14;
    deck(px0, px1, F, F + out, y, !f); k.drift(px1 - px0, 0.45, (px0 + px1) / 2, y, F + out - 0.28, 0.07);
    for (const x of [px0 + 0.12, 1.45, px1 - 0.12]) post(x, zp, y, top); for (const x of [px0 + 0.12, px1 - 0.12]) k.box(0.13, top - y, 0.08, trim, x, (y + top) / 2, F + 0.03, 'udk');
    if (f) rail((px0 + 1.57) / 2, zp, 1.55, y, 0, 0.2); rail(2.66, zp, 2.3, y, 0, 0.2); rail(px1 - 0.12, F + out / 2 - 0.05, out - 0.3, y, Math.PI / 2, 0.21); rail(px0 + 0.12, F + out / 2 - 0.05, out - 0.3, y, Math.PI / 2, 0.3);
    if (turned) for (const [x, e] of [[px0 + 0.12, 1], [1.45, -1], [1.45, 1], [px1 - 0.12, -1]]) k.poly([[x + e * 0.08, top - 0.5, zp], [x + e * 0.5, top, zp], [x + e * 0.08, top, zp]][e > 0 ? 'slice' : 'reverse'](), trim);
    k.at(0, 0, F, 0, () => {
      k.door(dx, y, 0.92, 2.05, f ? trim : door, { trim, glass: f ? 'half' : 'top', id: 'abc'[f] + 'door' }); win(f, 'f', 2.65, y + 1.5, 1.05, 1.5, { over: 1 });
      if (!f || r() < 0.5) { k.box(0.05, 0.05, 0.13, IRON, dx + 0.85, y + 2.2, 0.06); k.lamp(dx + 0.85, y + 2.02, 0.16, { size: 0.11, tall: 0.17, reach: 3.2, power: 0.75 }); k.lamps.at(-1).on = 1; }
    });
    k.at(2.45, y, F, 0, () => HOMES[who[f]](k, 0.95, top - y));
  });
  // Three bells, three boxes for the post, the number; steps down to the sidewalk with a rail each side.
  k.at(dx - 0.72, 2.0, F + 0.05, 0, () => { for (let i = 0; i < 3; i++) { k.box(0.17, 0.24, 0.08, [dark, 0x33393a, 0x8b8f8c][i], 0, 0.28 - i * 0.29, 0.03, 'k'); k.box(0.1, 0.02, 0.01, 0xe9e5da, 0, 0.32 - i * 0.29, 0.075, 'k'); } });
  k.steps(dx, 0.75, F + out, 1.4, 0x8d8478, trim); for (const e of [-1, 1]) { const x = dx + e * 0.72; k.bar([x, 1.66, F + out - 0.1], [x, 1.0, F + out + 0.95], 0.055, trim); k.box(0.1, 1.1, 0.1, trim, x, 0.52, F + out + 0.95); for (let i = 1; i < 4; i++) k.box(0.035, 0.72, 0.035, trim, x, 1.12 - i * 0.17, F + out - 0.1 + i * 0.25, 'ud'); }
  for (let x = px0 + 0.1; x < px1; x += 0.3) if (Math.abs(x - dx) > 0.72) k.box(0.17, 0.6, 0.03, rgb(trim, 0.84), x, 0.26, F + out - 0.08, 'kud'); k.box(0.03, 0.6, out - 0.1, rgb(trim, 0.84), px1 - 0.06, 0.26, F + out / 2, 'kud');
  // The top: a frieze, brackets under a deep cornice, round over the bay and the porches; a flat tar roof behind.
  const cap = (x0, x1, z0, z1, no) => { k.box(x1 - x0 + 0.1, 0.34, z1 - z0 + 0.1, trim, (x0 + x1) / 2, E + 0.05, (z0 + z1) / 2, 'ud' + no); k.box(x1 - x0 + 0.66, 0.16, z1 - z0 + 0.66, trim, (x0 + x1) / 2, E + 0.36, (z0 + z1) / 2, no); k.box(x1 - x0 + 0.78, 0.09, z1 - z0 + 0.78, rgb(dark, 1.1), (x0 + x1) / 2, E + 0.48, (z0 + z1) / 2, 'd' + no); };
  cap(-W, W, B, F, ''); cap(bx - wide / 2, bx + wide / 2, F - 0.4, F + bd, 'k'); cap(px0, px1, F - 0.4, F + out, 'k');
  const bracket = (x, z, yaw) => k.at(x, E + 0.28, z, yaw, () => { k.box(0.11, 0.12, 0.26, trim, 0, -0.06, 0.13, 'uk'); if (!yaw) k.box(0.11, 0.26, 0.12, trim, 0, -0.24, 0.06, 'uk'); });
  for (let i = 0; i < 5; i++) bracket(bx - 1.3 + i * 0.65, F + bd + 0.05, 0); for (let i = 0; i < 7; i++) bracket(px0 + 0.1 + i * 0.7, F + out + 0.05, 0); for (const e of [-1, 1]) for (let i = 0; i < 5; i++) bracket(e * (W + 0.05), B + 0.6 + i * 2.05, e * Math.PI / 2);
  k.box(2 * W + 0.3, 0.03, F - B + 0.3, 0x4c4a4c, 0, E + 0.535, (F + B) / 2, 'd'); k.drift(2 * W + 0.6, F - B + 0.6, 0, E + 0.53, (F + B) / 2, 0.26); k.drift(wide + 0.6, bd + 0.3, bx, E + 0.53, F + bd / 2 + 0.33, 0.24); k.drift(px1 - px0 + 0.6, out + 0.3, (px0 + px1) / 2, E + 0.53, F + out / 2 + 0.33, 0.24);
  k.chimney(-1.4, -1.2, 0.6, 0.9, E + 0.4, E + 1.5, pick(r, [0x8a4a3a, 0x7d4438])); k.rod([1.9, E + 0.5, -2.6], [1.9, E + 1.1, -2.6], 0.07, 0.07, 6, 0x6a6e70);
  if (r() < 0.6) k.at(2.4, E + 0.54, 1.2, 0.4, () => { k.bar([0, 0, 0], [0, 1.7, 0], 0.04, 0x8b8f8c); k.bar([-0.5, 1.6, 0], [0.5, 1.6, 0], 0.025, 0x8b8f8c); for (let i = 0; i < 5; i++) k.bar([-0.4 + i * 0.2, 1.6, -0.3 + i * 0.03], [-0.4 + i * 0.2, 1.6, 0.3 - i * 0.03], 0.016, 0x8b8f8c); }); else k.at(1.6, E + 0.54, 2.2, 0.6, () => THINGS.chair(k));      // somebody goes up there
  // Down the sides, a hand's reach from the neighbours: a window for each room, the gas for three, the bins.
  for (const e of [-1, 1]) k.at(e * W, 0, 0, e * Math.PI / 2, () => Y.forEach((y, f) => { for (const [i, z] of [2.7, -0.2, -3.1].entries()) if (i !== 1 || e > 0 && f === seed % 3) win(f, (e < 0 ? 'l' : 'r') + i, e > 0 ? -z : z, y + 1.55, i === 1 ? 0.7 : 0.9, i === 1 ? 0.95 : 1.4, plain); }));
  k.at(W, 0, 1.2, Math.PI / 2, () => { for (let i = 0; i < 3; i++) { k.box(0.22, 0.26, 0.14, 0x9aa09c, -0.45 + i * 0.42, 1.0, 0.12, 'k'); k.bar([-0.45 + i * 0.42, 0.87, 0.12], [-0.45 + i * 0.42, 0.42, 0.12], 0.035, 0x8b8f8c); } k.bar([-0.55, 0.42, 0.12], [0.5, 0.42, 0.12], 0.045, 0x8b8f8c, true); });
  k.at(-W - 0.02, 0, -2.6, -Math.PI / 2, () => k.downpipe(0, 0, E - 0.1, trim));
  // The back: three smaller porches, somebody's washing on two of them, a way in at the bottom.
  const bx0 = -2.3, bz = 1.5;
  k.at(0, 0, B, Math.PI, () => {
    Y.forEach((y, f) => { const top = (Y[f + 1] ?? E) - 0.24; deck(bx0, -bx0, 0, bz, y, !f); for (const e of [-1, 1]) { k.box(0.13, top - y + 0.22, 0.13, trim, e * 2.2, (y + top) / 2 - 0.1, bz - 0.1, 'ud'); rail(e * 2.2, bz / 2 - 0.05, bz - 0.2, y, Math.PI / 2, 0.42); } rail(0, bz - 0.1, 4.2, y, 0, 0.32); k.box(1.1, 2.12, 0.05, trim, -1.1, y + 1.06, 0.03, 'kd'); k.at(-1.1, y, 0.04, 0, () => k.leaf(0.85, 2, dark, { glass: 'half', id: 'abc'[f] + 'back', knob: 0xc9a24a })); win(f, 'k0', 0.9, y + 1.6, 0.9, 1.1, plain); win(f, 'k1', 3.15, y + 1.55, 0.8, 1.35, plain); if (f !== seed % 3) washing(k, [-2.05, top - 0.12, bz + 0.1], [2.05, top - 0.12, bz + 0.1], seed + f); });
    deck(bx0, -bx0, 0, bz, E, false); k.box(5, 0.08, bz + 0.3, 0x4c4a4c, 0, E + 0.03, bz / 2, 'k'); k.drift(4.8, bz, 0, E + 0.07, bz / 2, 0.2); for (const e of [-1, 1]) k.box(0.13, 0.75, 0.13, trim, e * 2.2, 0.3, bz - 0.1, 'ud'); k.steps(-1.1, 0.75, bz, 1, 0x8d8478, trim); k.at(2.7, 0, 0.45, 0, () => THINGS.bins(k));
  });
  // The strip of ground in front of the bay is somebody's pride.
  if (r() < 0.55) bed(k, bx - 1.35, bx + 1.35, F + bd + 0.3); else for (let i = 0; i < 3; i++) bush(k, bx - 1 + i, F + bd + 0.45, 0.38 + r() * 0.12, 0.34 + r() * 0.16);
  for (const w of k.windows) { const f = 'abc'.indexOf(w.id[0]); w.flat = f + 1; w.tone = tints[f]; w.evening = /door|back/.test(w.id) ? (r() < 0.3 ? 0.6 : 0) : r() < 0.55 ? 0.72 + r() * 0.28 : 0; }
  const up = k.where(W, 8.9, 2.4); k.at(W, 8.9, 2.4, Math.PI / 2, () => { k.bar([0, -0.04, 0], [0, 0, 0.14], 0.05, 0x8b8f8c, true); k.rod([0, 0, 0.12], [0, 0.09, 0.14], 0.035, 0.03, 6, 0x8fa8a0); });
  return k.build({ userData: { wire: { x: up.x, y: up.y, z: up.z }, who } });
}
export const OWN = Object.fromEntries(Object.keys(SIZES).map(kind => [kind, { ...SIZES[kind], floors: FLOORS[kind], solids: SOLIDS[kind], draw: o => /^triple/.test(kind) ? tripleDecker(o, kind.endsWith('_l')) : house(kind, o) }]));

// ---- the wires ----
// Leaning wooden poles at points [x, y, z] along a street, three wires over a crossarm and a fatter one lower down, and from that one a drop
// to each house, at [x, y, z] (a house's userData.wire, put in the world's frame). One mesh. userData.path(i, from) is the way along the wires to
// house i from pole `from`, as points a metre or so apart: for a light that runs down them to the desk's window.
export function poles(points, houses = [], { seed = 9, tall = 8.6 } = {}) {
  const k = new Kit(seed), n = points.length, at = points.map(([x, y, z], i) => { const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], yaw = n > 1 ? Math.atan2(-(b[2] - a[2]), b[0] - a[0]) : 0; return { x, y, z, yaw, tilt: (k.r() - 0.5) * 0.1, roll: (k.r() - 0.5) * 0.08, h: tall * (0.96 + k.r() * 0.08) }; }), can = Math.min(n - 1, Math.max(0, Math.round((n - 1) * 0.4))), WOODEN = 0x6a5a48;
  for (const [i, p] of at.entries()) k.at(p.x, p.y, p.z, p.yaw, () => {                    // x along the street, the arm across it
    k.rod([0, -0.6, 0], [0, 3, 0], 0.17, 0.15, 7, WOODEN, false); k.rod([0, 3, 0], [0, p.h, 0], 0.15, 0.11, 7, rgb(WOODEN, 1.08)); k.rod([0, p.h, 0], [0, p.h + 0.05, 0], 0.13, 0.1, 7, 0x8b8f8c); k.drift(0.2, 0.2, 0, p.h + 0.04, 0, 0.12);
    const Y = p.h - 0.55; k.box(0.11, 0.13, 2.3, rgb(WOODEN, 0.9), 0.13, Y, 0); k.drift(0.1, 2.2, 0.13, Y + 0.065, 0, 0.09); for (const e of [-1, 1]) k.bar([0.17, Y - 0.02, e * 0.75], [0.14, Y - 0.6, e * 0.08], 0.035, 0x7a7e7c);
    p.pins = [-1.02, 0.42, 1.02].map(z => { k.rod([0.13, Y + 0.06, z], [0.13, Y + 0.17, z], 0.02, 0.02, 5, IRON); k.rod([0.13, Y + 0.13, z], [0.13, Y + 0.27, z], 0.065, 0.04, 6, 0x7fa39a); return k.where(0.13, Y + 0.26, z); });
    k.rod([0, 6.32, 0.13], [0, 6.42, 0.13], 0.05, 0.05, 6, 0x7fa39a); p.low = k.where(0, 6.38, 0.19); k.box(0.3, 0.02, 0.004, 0xc9c4b4, 0, 1.7, 0.158, 'k');
    if (i === can) { k.rod([0.02, 5.5, -0.42], [0.02, 6.45, -0.42], 0.26, 0.26, 9, 0x8f9896); k.rod([0.02, 6.45, -0.42], [0.02, 6.53, -0.42], 0.28, 0.2, 9, 0x7f8886); k.drift(0.4, 0.4, 0.02, 6.52, -0.42, 0.14); for (const y of [5.7, 6.25]) k.box(0.1, 0.06, 0.2, IRON, 0, y, -0.18); for (const e of [-0.1, 0.12]) { k.rod([e, 6.5, -0.42], [e, 6.72, -0.42], 0.035, 0.025, 5, 0x9a6a4c); k.bar([e, 6.7, -0.42], [0.13, Y, e * 3], 0.014, 0x26282a); } }
    else if (k.r() < 0.4) for (let q = 0; q < 5; q++) k.box(0.26, 0.025, 0.03, 0x7a7e7c, 0, 2.6 + q * 0.42, q % 2 ? 0.17 : -0.17);                  // steps for whoever climbs it
    if (k.r() < 0.5) k.box(0.2, 0.26, 0.01, pick(k.r, [0xe9e5da, 0xe8b64a, 0x9fc0cf]), 0.02, 1.35, 0.168, 'k');                                        // a lost cat
  }, p.tilt, p.roll);
  const hang = (a, b, sag, N) => Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return a.clone().lerp(b, t).setY(a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t)); });
  const wire = (pts, t, c = 0x1f2122) => k.under(() => { for (let i = 1; i < pts.length; i++) k.rod(pts[i - 1].toArray(), pts[i].toArray(), t, t, 3, c, false); });      // no shadows: too thin for the sun's map, they fell as dots
  const spans = []; for (let i = 1; i < n; i++) { const a = at[i - 1], b = at[i], L = a.low.distanceTo(b.low), N = Math.max(5, Math.round(L / 3)); for (let q = 0; q < 3; q++) wire(hang(a.pins[q], b.pins[q], L * (0.022 + k.r() * 0.012), N), 0.014); const low = hang(a.low, b.low, L * 0.034, N); wire(low, 0.03); spans.push(low); }
  const drops = houses.map(h => { const [x, y, z] = Array.isArray(h) ? h : [h.x, h.y, h.z], to = new THREE.Vector3(x, y, z); let p = 0; at.forEach((q, i) => { if (q.low.distanceTo(to) < at[p].low.distanceTo(to)) p = i; }); const L = at[p].low.distanceTo(to), pts = hang(at[p].low, to, L * 0.03 + 0.1, Math.max(4, Math.round(L / 2.5))); wire(pts, 0.019); return { pole: p, pts }; });
  const g = k.build(); g.userData.path = (i, from = 0) => { const d = drops[i], out = [], s = Math.sign(d.pole - from); for (let p = from; p !== d.pole; p += s) { const q = s > 0 ? spans[p] : spans[p - 1].slice().reverse(); out.push(...q.slice(out.length ? 1 : 0)); } out.push(...d.pts.slice(out.length ? 1 : 0)); return out; };
  g.userData.poles = at.map(p => ({ x: p.x, y: p.y, z: p.z, low: p.low })); return g;
}
// Street lamps at points [x, y, z, yaw]: an iron post with a lantern hung off a bent arm, toward +z before yaw. night(k) lights them with the
// evening; set(i, true or false) holds one lit or dark whatever the hour, set(i) gives it back; all(on) the lot.
export function lampposts(points, { seed = 4, color = 0x33433f } = {}) {
  const k = new Kit(seed);
  for (const [x, y, z, yaw = 0] of points) k.at(x, y, z, yaw, () => {
    k.box(0.4, 0.5, 0.4, 0x8f8a7e, 0, -0.17, 0, 'd'); k.rod([0, 0.08, 0], [0, 0.5, 0], 0.13, 0.09, 8, color); k.rod([0, 0.5, 0], [0, 3.55, 0], 0.06, 0.045, 7, color, false); for (const h of [0.55, 1.1, 3.2]) k.rod([0, h, 0], [0, h + 0.05, 0], 0.085, 0.085, 8, color);
    const arc = [[3.5, 0], [3.86, 0.06], [4.06, 0.26], [4.06, 0.5], [3.93, 0.62]]; for (let i = 1; i < arc.length; i++) k.rod([0, ...arc[i - 1]], [0, ...arc[i]], 0.03, 0.03, 6, color, false);
    k.bar([0, 3.3, 0.02], [0, 3.95, 0.5], 0.018, color); k.rod([0, 3.94, 0.62], [0, 3.72, 0.62], 0.05, 0.25, 9, color, false); k.rod([0, 3.72, 0.62], [0, 3.94, 0.62], 0.24, 0.04, 9, 0xd8d2c2, false); k.drift(0.3, 0.3, 0, 3.8, 0.62, 0.16);
    k.lamp(0, 3.68, 0.62, { size: 0.15, tall: 0.16, reach: 4.2, power: 1, hang: false }); k.quad([-0.075, 3.6, 0.545], [0.075, 3.6, 0.545], [0.075, 3.6, 0.695], [-0.075, 3.6, 0.695], 0xf3e6c0); k.lamps.at(-1).to += 6; k.lamps.at(-1).weigh.push(1.3, 1.3, 1.3, 1.3, 1.3, 1.3);
  }, 0, (k.r() - 0.5) * 0.02);
  const g = k.build(), L = g.userData.lamps; g.userData.set = (i, on) => { if (!L[i]) return; L[i].force = on == null ? undefined : +on; g.userData.apply(); }; g.userData.all = on => { for (const l of L) l.force = on == null ? undefined : +on; g.userData.apply(); };
  return g;
}
