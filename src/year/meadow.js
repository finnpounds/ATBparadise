// The meadow Bo races you down on Wrenchberg (snowjobs.js `sledding`): a line of its own from the top down, x, z, x, z. No drawing.
// It was the Meadow Run, a ski run that went when the island was redrawn (2026-12-29) and took the race with it: `runOf` found nothing and the story stopped there.
// The first line drawn after that ran through an open brook 110 m down; this one crosses no water, found by searching the land from the same start.
// So the race leans on nothing but this now, and check.mjs rides it. What grows on it comes out in Story mode only (main.js, after the ski runs are cut).
import { measured } from '../pistes.js';

const LINE = [24, 426, 21, 420.8, 17.5, 415.9, 13, 411.9, 8.6, 407.9, 4.1, 403.9, -0.4, 399.9, -4.4, 395.4, -7.4, 390.2, -9.2, 384.5, -11.1, 378.8, -12.3, 373, -12.3, 367, -12.3, 361, -11.7, 355, -10.5, 349.1, -9.2, 343.2, -6.8, 337.8, -3.8, 332.6, -0.2, 327.7, 3.3, 322.9, 6.8, 318, 10.3, 313.2, 13.9, 308.3, 17.4, 303.4, 20.9, 298.6, 24.4, 293.7, 28, 288.9, 31.5, 284, 35, 279.2, 39, 274.7, 43.1, 270.3, 47.1, 265.8, 51.1, 261.3, 55.1, 256.9, 59.1, 252.4, 63.1, 248, 67.6, 243.9, 72.4, 240.4, 77.3, 236.9];
const CLEAR = 5;                                     // m to each side: the race keeps within 2.1 of the middle, its camera with it
let own = null;
export const meadow = world => own ??= measured({ name: 'the meadow', half: 9, pts: Array.from({ length: LINE.length / 2 }, (_, i) => [LINE[2 * i], LINE[2 * i + 1]]) }, world);
export const layMeadow = world => world.clearLanes(Array.from({ length: LINE.length / 2 - 1 }, (_, i) => [...LINE.slice(2 * i, 2 * i + 4), CLEAR]));
