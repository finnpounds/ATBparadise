// Two starter groupsets with one mark each that you can read. Looks only: ids, numbers and what fits stay. (Two others, Commons and Creek 95, had a picture painted down the arm for an evening; Finn, 2026-12-29: "cheap variations mostly".)
// These come after oldlooks.js and take the place of the houses of the same name. This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import { mark } from './yearlooks.js';

// A blade of grass: from its root, bending over sideways as it rises, w wide at the root and nothing at the tip.
const grass = ([x0, y0], [x1, y1], w, n = 9) => { const p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t * t, y0 + (y1 - y0) * t, w * (1 - t) ** 0.65 + 0.00012]; }); return [...p.map(([x, y, k]) => [x - k, y]), ...p.map(([x, y, k]) => [x + k, y]).reverse()]; };
const tuft = () => [[-0.5, -0.85, 1.35, 0.5], [-0.02, 0.62, 2, 0.17], [0.4, 0.98, 1.2, 0.15]].map(([x, tip, h], i) => grass([x, -0.95], [i ? tip : -0.95, -0.95 + h], 0.17, 8));

// Meadow 12 and Goodenough Ten are starters, plain on purpose (Finn, the same night: "There should be decent like generic options for starter, like relatively modern 1-by setups"): dark metal, and one
// mark you can read on the derailleur and the shifter. What dresses them up is in swapparts.js. Rainshadow 2019 is as it was.
const DUSK = 0x2b302e, BLADE = 0x9fcf86;
// ---- Goodenough Ten ---- Ten speeds, counted in chalk on slate: two bundles of five.
const SLATE = 0x46525b, CHALK = 0xf1ede1;
const tally = () => [-0.62, 0.62].flatMap(x => [...[-0.36, -0.12, 0.12, 0.36].map((q, i) => [[x + q - 0.055, -0.72 + (i % 2) * 0.08], [x + q + 0.055, -0.72], [x + q + 0.06, 0.7 - (i % 3) * 0.06], [x + q - 0.05, 0.72]]), [[x - 0.55, -0.42], [x - 0.5, -0.54], [x + 0.55, 0.42], [x + 0.5, 0.54]]]);
export const redone = old => ({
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
