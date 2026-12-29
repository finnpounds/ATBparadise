// Groupsets drawn again to the standard Many Hands set (Finn, 2026-12-29: "It would be kind of nice, like, yeah, if that was just the standard"). Looks only: ids, numbers and what fits stay.
// The standard, as docs/makers.md has it: one idea told by every piece; a body, a plate and one color, each with its own job; the color let into the metal, never over it; a mark you can read
// from the saddle; a cassette and a hub that belong. No enamel, brass or wheel marks here: those are Many Hands' own. Rear cages keep the outlines they had (Finn: "derailleur cages are wonderful").
// These come after oldlooks.js and take the place of the houses of the same name. This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import { turned, isFine } from './partMesh.js';
import { cut, smooth, circle } from './houses.js';
import { armOf } from './setlooks.js';
import { mark } from './yearlooks.js';

const TAU = Math.PI * 2, at2 = (a, r, q = 0) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q];
// A blade of grass: from its root, bending over sideways as it rises, w wide at the root and nothing at the tip.
const grass = ([x0, y0], [x1, y1], w, n = 9) => { const p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t * t, y0 + (y1 - y0) * t, w * (1 - t) ** 0.65 + 0.00012]; }); return [...p.map(([x, y, k]) => [x - k, y]), ...p.map(([x, y, k]) => [x + k, y]).reverse()]; };
const tuft = () => [[-0.5, -0.85, 1.35, 0.5], [-0.02, 0.62, 2, 0.17], [0.4, 0.98, 1.2, 0.15]].map(([x, tip, h], i) => grass([x, -0.95], [i ? tip : -0.95, -0.95 + h], 0.17, 8));

// Meadow 12 and Goodenough Ten are starters, plain on purpose (Finn, the same night: "There should be decent like generic options for starter, like relatively modern 1-by setups"): dark metal, and one
// mark you can read on the derailleur and the shifter. What dresses them up is in swapparts.js. Rainshadow 2019 is as it was.
const DUSK = 0x2b302e, BLADE = 0x9fcf86;
// ---- Commons ---- Land everyone in the village has a strip of, seen from above: long strips in sage, straw and clay with dark hedges between, down the arm, round the hub, on every cover.
const LOAM = 0x33322f, STONE = 0xcfc6ae, FIELD = [0x8fae78, 0xd8c793, 0xb9694a], strips = () => [-0.75, -0.25, 0.25, 0.75].map((x, i) => [[x - 0.19 - 0.12, -0.8 + (i % 2) * 0.14], [x + 0.19 - 0.12, -0.8 + (i % 2) * 0.14], [x + 0.19 + 0.12, 0.8 - (i > 1) * 0.16], [x - 0.19 + 0.12, 0.8 - (i > 1) * 0.16]]), allStrips = mark(strips, ...FIELD);
// ---- Creek 95 ---- One creek, from the axle to the pedal: two bends of it let into polished gray, light where it runs fast.
const PEBBLE = 0xc9ced5, WATER = 0x2f7f92, FOAM = 0xbfe3e6;
const stream = (c, w, off = 0) => { const n = 40, p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = 0.034 + t * (c - 0.06); return [0.0044 * Math.sin(t * TAU * 1.6) * (0.5 + t * 0.6) + off, a, w * (0.6 + 0.5 * t) * Math.min(1, t * 9 + 0.15, (1 - t) * 9 + 0.15)]; }); return [...p.map(([x, y, k]) => [x - k, y]), ...p.map(([x, y, k]) => [x + k, y]).reverse()]; };
const waves = () => [0.56, 0, -0.56].map((y, j) => { const n = 18, p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [-1.1 + t * 2.2, y + 0.24 * Math.sin(t * TAU * 1.25 + j * 0.5), 0.17 * Math.sin(Math.PI * (0.08 + t * 0.84)) ** 0.6]; }); return [...p.map(([x, a, k]) => [x, a + k]), ...p.map(([x, a, k]) => [x, a - k]).reverse()]; });
// ---- Goodenough Ten ---- Ten speeds, counted in chalk on slate: two bundles of five.
const SLATE = 0x46525b, CHALK = 0xf1ede1;
const tally = () => [-0.62, 0.62].flatMap(x => [...[-0.36, -0.12, 0.12, 0.36].map((q, i) => [[x + q - 0.055, -0.72 + (i % 2) * 0.08], [x + q + 0.055, -0.72], [x + q + 0.06, 0.7 - (i % 3) * 0.06], [x + q - 0.05, 0.72]]), [[x - 0.55, -0.42], [x - 0.5, -0.54], [x + 0.55, 0.42], [x + 0.5, 0.54]]]);
export const redone = old => ({
  commons: {
    ...old.commons, shell: LOAM, boss: 0.0084, big: [0x7d9169, 0x57614c, 0x45463f], look: { ...old.commons.look, body: LOAM, plate: STONE, cage: LOAM },
    more(g, { M, X, mid, tilt }) { allStrips(g, M, 0.0078, 'yz', [X - 0.0004, mid[1] + 0.0004, mid[0]], tilt); },
    seal(g, M, y) { allStrips(g, M, 0.0112, 'xz', [0, y + 0.0002, 0.0212]); },
    star(g, { M, x, r, from }) {
      const m = M(LOAM); cut(g, m, circle(0, 0, r + 0.0046, isFine() ? 72 : 30), 0.0058, 0.001, 'yz', [x - 0.0032, 0, 0], Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU, i = k % 3 * 0.0026; return [at2(a, 0.0268 + i, 0.0044), at2(a, r - 0.0018, 0.0064), at2(a, r - 0.0018, -0.0064), at2(a, 0.0268 + i, -0.0044)]; }));
      turned(g, m, [[from, 0.0175], [from + (x - from) * 0.65, 0.0196], [x - 0.0008, 0.0242]], [0, 0, 0], 28);
    },
    arm(g, { M, crank: c }) {
      armOf(g, M(LOAM), smooth([[0, 0.0202], [0.03, 0.0186], [0.07, 0.016], [c * 0.62, 0.014], [c, 0.0144]]), 0.0132, 0.0026);
      const a = 0.032, b = c - 0.024, n = 6, h = (b - a) / n; for (let i = 0; i < n; i++) { const y0 = a + i * h + 0.0011, y1 = y0 + h - 0.0022, k = 0.0034, w = 0.0112 - i * 0.0004; for (const e of [-1, 1]) if (i % 2 || e > 0) cut(g, M(FIELD[(i + (e > 0)) % 3]), i % 2 ? [[e * 0.0008, y0 + e * k * 0.07], [e * w, y0 + e * k], [e * w, y1 + e * k], [e * 0.0008, y1 + e * k * 0.07]] : [[-w, y0 - k], [w, y0 + k], [w, y1 + k], [-w, y1 - k]], 0.0135, 0.0002, 'yz'); }
      turned(g, M(STONE), [[0.0074, 0.0166], [0.0086, 0.0158], [0.0086, 0.0134], [0.0074, 0.0128]], [0, 0, 0], 28);
    },
    hub(g, { M, flangeX: f, fr }) {
      const n = isFine() ? 32 : 14; turned(g, M(LOAM), [[-f * 0.94, 0.0178], [-f * 0.7, 0.0146], [f * 0.7, 0.0146], [f * 0.94, 0.0178]], [0, 0, 0], n);
      FIELD.forEach((q, i) => turned(g, M(q), [[-0.0026, 0.0146], [-0.0024, 0.0152], [0.0024, 0.0152], [0.0026, 0.0146]], [(i - 1) * 0.0062, 0, 0], n)); for (const x of [-f, f]) cut(g, M(STONE), circle(0, 0, fr, n + 4), 0.0032, 0.0008, 'yz', [x, 0, 0]);
    },
  },
  creek95: {
    ...old.creek95, shell: 0x5d656e, look: { ...old.creek95.look, body: PEBBLE, plate: 0xe2e6ea, cage: PEBBLE },
    more(g, { M, X, mid, tilt }) { mark(waves, WATER)(g, M, 0.0078, 'yz', [X - 0.0004, mid[1] + 0.0002, mid[0]], tilt); },
    seal(g, M, y) { mark(waves, WATER)(g, M, 0.0092, 'xz', [0, y + 0.0002, 0.02]); },
    spider(g, o) { old.creek95.spider(g, { ...o, alloy: o.M(PEBBLE) }); },
    arm(g, { M, crank: c }) {
      armOf(g, M(PEBBLE), smooth([[0, 0.0184], [0.03, 0.017], [0.07, 0.0148], [c - 0.03, 0.0134], [c, 0.0138]]), 0.0132, 0.0024); cut(g, M(WATER), stream(c, 0.0034), 0.0135, 0.0002, 'yz'); cut(g, M(FOAM), stream(c, 0.0007, -0.0008), 0.0141, 0.0001, 'yz');
      turned(g, M(0xe2e5ea), [[0.0078, 0.0158], [0.0092, 0.0152], [0.0092, 0.0132], [0.0078, 0.0128]], [0, 0, 0], 28);
    },
  },
  ten: {
    ...old.ten, look: { ...old.ten.look, plate: SLATE },
    more(g, { M, X, mid, tilt }) { mark(tally, CHALK)(g, M, 0.0082, 'yz', [X - 0.0004, mid[1] + 0.0004, mid[0]], tilt); },
    seal(g, M, y) { mark(tally, CHALK)(g, M, 0.0104, 'xz', [-0.0004, y + 0.0002, 0.021]); },
  },
  mead12: {
    ...old.mead12, shell: DUSK, look: { ...old.mead12.look, body: DUSK, plate: 0x4a5550 },
    more(g, { M, X, mid, tilt }) { mark(tuft, BLADE)(g, M, 0.0066, 'yz', [X - 0.0004, mid[1] + 0.0004, mid[0]], tilt); },
    seal(g, M, y) { mark(tuft, BLADE)(g, M, 0.0084, 'xz', [0.0006, y + 0.0002, 0.0205]); },
  },
});
