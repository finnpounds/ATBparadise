// Many Hands' look (handparts.js): polished silver, dark blue enamel let into it, brass pins, and one mark on every piece: a blue roundel with five brass spokes that meet in the middle, one for each maker. (It was a ring of dots at first, which is a flag.)
// What you know it by from across a shop is the rear derailleur's cage, a harp (cages.js). All shapes are ours. Same words as setlooks.js and yearlooks.js, whose tools these use.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import { turned, put, discX, box, isFine } from './partMesh.js';
import * as THREE from 'three';
import { cut, circle, smooth } from './houses.js';
import { spider, armOf } from './setlooks.js';
import { forged, onKnuckle } from './yearlooks.js';

const TAU = Math.PI * 2, BLUE = 0x1f3767, BRASS = 0xc2a25c, STEEL = 0x8d9096;
// The mark: a brass rim, enamel inside it, five spokes and a hub. Each layer a little thicker than the one it stands on, so it shows from either side of its plane.
export const roundel = (g, M, size, plane, at, turn = 0) => {
  const f = isFine(), n = f ? 32 : 12;
  cut(g, M(BRASS), circle(0, 0, size, n), 0.0009, 0.0002, plane, at, [circle(0, 0, size * 0.84, n)]); cut(g, M(BLUE), circle(0, 0, size * 0.86, n), 0.0007, 0.0001, plane, at);
  if (!f) return;
  for (let k = 0; k < 5; k++) { const a = turn + (k + 0.25) / 5 * TAU, p = (r, q) => [(Math.cos(a) * r - Math.sin(a) * q) * size, (Math.sin(a) * r + Math.cos(a) * q) * size]; cut(g, M(BRASS), [p(0, -0.05), p(0.6, -0.12), p(0.71, -0.075), p(0.75, 0), p(0.71, 0.075), p(0.6, 0.12), p(0, 0.05)], 0.0011, 0.0002, plane, at); }
  cut(g, M(BRASS), circle(0, 0, size * 0.17, 12), 0.0013, 0.0002, plane, at);
};
const base = () => forged({ rows: c => [[0, 0.0192], [0.02, 0.0172], [0.05, 0.0132], [c * 0.58, 0.0112], [c * 0.86, 0.0112], [c, 0.0132]], deep: 0.0132, bev: 0.0032, flute: [0.066, 0.026, 0.0036], line: BLUE, sp: [0.0104, 0.0066, 0.0052, 0.0014, 0.66],
  badge: roundel, size: 0.0088, trim: BRASS, slim: 0.94, blades: [[0, 0.018, 0.007], [0.1, 0.0148, 0.0068], [0.36, 0.0106, 0.0058], [0.8, 0.0102, 0.0052], [0.95, 0.0128, 0.0058], [1, 0.0104, 0.005]], hub: { end: 0.016, mid: 0.0132 } });
export const hands = () => { const F = base(); return {
  manyhands: {
    ...F, face: 0.0074, boss: 0.0078, look: { fd: 'old', plate: BLUE, ink: '#e8d9ae', body: 0xdcdfe4, cage: 0xdcdfe4 },
    mech: { profile: 'harp', both: true, arm: [[0, 39, 12], [-10, 33, 9.4], [-19, 23, 8.8], [-23, 12, 8.8]], link: [[-21, 13, 9], [-2, 13, 10.4], [17, 9, 8.6]], barrel: [[-29, 15], [-44, 16], 4.4], plain: true, tongue: [[-4, 5, 5], [-3, -8, 4.4]], p: { strap: [[19, 9, 10], [21, -4, 11]] }, pbolt: [20.5, -2], cage: [15.5, 9, 17], loop: 3.4 },
    more(g, o) { onKnuckle(roundel)(g, o); for (const [z, y] of [o.e0, o.e1]) discX(g, o.M(BRASS), 0.0044, 0.0018, o.X - 0.0006, y, z, 18); },
    spider(g, o) { spider(g, o.alloy, o, 0.0104, 0.0066, 0.0052, 0.0014, 0.66); turned(g, o.alloy, [[o.x - 0.0036, 0.012], [o.x - 0.003, 0.0205], [o.x + 0.0066, 0.0225]], [0, 0, 0], 26); },
    arm(g, o) {                                                              // the enamel down the flute, and the five pins standing in it
      F.arm(g, o); const a = 0.076, b = o.crank - 0.036; if (isFine()) for (let k = 0; k < 5; k++) discX(g, o.M(BRASS), 0.0018, 0.0012, 0.0045, a + (b - a) * k / 4, 0, 12);
    },
    hub(g, { M, c, flangeX: f, fr }) {
      const n = isFine() ? 32 : 16; turned(g, c, [[-f * 0.94, 0.016], [-f * 0.72, 0.0134], [f * 0.72, 0.0134], [f * 0.94, 0.016]], [0, 0, 0], n);
      turned(g, M(BLUE), [[-0.0062, 0.0134], [-0.0058, 0.0144], [0.0058, 0.0144], [0.0062, 0.0134]], [0, 0, 0], n); for (const s of [-1, 1]) turned(g, M(BRASS), [[-0.0008, 0.0134], [-0.0006, 0.0149], [0.0006, 0.0149], [0.0008, 0.0134]], [s * 0.0068, 0, 0], n);
      if (isFine()) for (let k = 0; k < 5; k++) { const q = k / 5 * TAU; put(g, new THREE.CylinderGeometry(0.0014, 0.0014, 0.0012, 10), M(BRASS), [0, Math.cos(q) * 0.0146, Math.sin(q) * 0.0146], [q, 0, 0]); }
      for (const x of [-f, f]) cut(g, c, circle(0, 0, fr, n + 4), 0.0034, 0.0008, 'yz', [x, 0, 0], Array.from({ length: 10 }, (_, k) => { const a = (k + 0.5) / 10 * TAU, r = (fr + 0.016) / 2 - 0.0018; return circle(Math.cos(a) * r, Math.sin(a) * r, (fr - 0.016) * 0.24, 12); }));
    },
    cog(g, { M, color, teeth, x, TOOTH }) {                                  // ten windows round each big one
      const r1 = teeth * TOOTH - 0.0118, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
      cut(g, M(color), circle(0, 0, r1 + 0.0004, 44), 0.0017, 0.0002, 'yz', [x, 0, 0], [circle(0, 0, 0.0165, 18), ...Array.from({ length: 10 }, (_, k) => { const a = k / 10 * TAU, w = TAU / 10 * 0.37; return [at(a - w * 0.5, 0.0215), at(a + w * 0.5, 0.0215), at(a + w, r1 - 0.0045), at(a + w * 0.7, r1 - 0.0018), at(a - w * 0.7, r1 - 0.0018), at(a - w, r1 - 0.0045)]; })]);
    },
    // The lever of a bar-end shifter: forged like the crank arm, enamel down its flute, and the mark where your palm goes.
    handle(o, { M, m }) {
      const row = [[0, 0.0084], [0.02, 0.0066], [0.042, 0.0064], [0.056, 0.0106], [0.062, 0.0112]], hole = [[0, 0.013], [0.0026, 0.018], [0.0024, 0.036], [0, 0.041], [-0.0024, 0.036], [-0.0026, 0.018]];
      armOf(o, m, smooth(row), 0.0056, 0.0018, 1, [hole]); cut(o, M(BLUE), hole, 0.0036, 0.0002, 'yz'); if (isFine()) for (const y of [0.018, 0.0225, 0.027, 0.0315, 0.036]) discX(o, M(BRASS), 0.0008, 0.0046, 0, y, 0, 10);
      roundel(o, M, 0.0082, 'yz', [0.0029, 0.059, 0]); roundel(o, M, 0.0082, 'yz', [-0.0029, 0.059, 0]);
    },
    // A road lever's hood: the mark on both sides, over brass pivots.
    hoods(g, { M }) { for (const s of [-1, 1]) { roundel(g, M, 0.0076, 'yz', [s * 0.0118, 0.0105, 0.019]); discX(g, M(BRASS), 0.0034, 0.0014, s * 0.0148, 0.002, 0.046, 16); } },
    caliper(k, { M, y }) { roundel(k, M, 0.0086, 'yz', [0.0205, y, -0.006]); },                                                              // on the dial that sets the pads
  },
}; };
// The pedal: two thin polished plates, bowed and toothed, on ends that curve in; the enamel mark on the outer end. (trimshapes.js draws its others in the same words.)
export function handsPedal(g, { M, c, w, l, s }) {
  const a = w / 2, b = l / 2, h = 0.021, n = 7, f = isFine(), steel = M(STEEL), top = Array.from({ length: n * 2 + 1 }, (_, i) => { const t = i / (n * 2), bow = 0.0022 * Math.cos((t - 0.5) * Math.PI); return [-a + w * t, h / 2 - 0.002 + bow - (i % 2 ? 0.0026 : 0)]; });
  for (const z of [-1, 1]) cut(g, c, [...top, ...top.map(([x, y]) => [x, -y]).reverse()], 0.0026, 0.0005, 'xy', [0, 0, z * (b - 0.0013)], f ? [-0.33, -0.11, 0.11, 0.33].map(k => circle(k * w, 0, 0.0046, 14)) : []);
  for (const e of [-1, 1]) {
    const x = e * (a - 0.0022), side = [[-b + 0.001, -0.0062], [-b * 0.4, -0.0086], [0, -0.0112], [b * 0.4, -0.0086], [b - 0.001, -0.0062]];
    cut(g, c, [...side, ...side.map(([z, y]) => [z, -y]).reverse()], 0.0036, 0.0009, 'yz', [x, 0, 0], f ? [circle(-b * 0.55, 0, 0.0044, 12), circle(b * 0.55, 0, 0.0044, 12)] : []);
    for (const z of [-1, 1]) discX(g, M(BRASS), 0.0026, 0.0012, e * (a + 0.0001), 0, z * (b - 0.006), 6);
  }
  turned(g, c, [[-a, 0.0098], [-a * 0.55, 0.0084], [0, 0.0078], [a * 0.55, 0.0084], [a, 0.0098]], [0, 0, 0], f ? 24 : 10); box(g, c, [w * 0.94, 0.0036, 0.022], [0, 0, 0]);
  discX(g, c, 0.0104, 0.0052, s * (a + 0.002), 0, 0, f ? 26 : 12); roundel(g, M, 0.0086, 'yz', [s * (a + 0.0048), 0, 0]);
}
