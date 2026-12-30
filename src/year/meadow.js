// The meadow Bo races you down on Wrenchberg (snowjobs.js `sledding`): a line of its own from the top down, x, z, x, z. No drawing.
// It was the Meadow Run, a ski run that went when the island was redrawn (2026-12-29) and took the race with it: `runOf` found nothing and the story stopped there.
// So the race leans on nothing but this now, and check.mjs rides it. What grows on it comes out in Story mode only (main.js, after the ski runs are cut).
import { measured } from '../pistes.js';

const LINE = [24, 426, 20.5, 421, 16.9, 416, 13.4, 411, 9.8, 406, 6.3, 401, 2.6, 396.2, -1.4, 391.5, -5.5, 387.1, -9.6, 382.6, -13.7, 378.2, -17.9, 373.8, -22.1, 369.5, -26.4, 365.3, -30.6, 361, -35, 356.9, -39.3, 352.7, -43.7, 348.6, -48.1, 344.6, -52.6, 340.6, -57.1, 336.6, -61.6, 332.6, -66.1, 328.7, -70.7, 324.8, -75.2, 320.9, -79.8, 316.9, -84.3, 313, -88.9, 309.1, -93.4, 305.2, -97.9, 301.3, -102.5, 297.3, -107, 293.4, -111.5, 289.5, -116, 285.5, -120.5, 281.5, -125, 277.6, -129.5, 273.6, -134, 269.6, -138.5, 265.6, -143, 261.7, -147.5, 257.7, -152, 253.7, -156.5, 249.8, -161.1, 245.9];
const CLEAR = 5;                                     // m to each side: the race keeps within 2.1 of the middle, its camera with it
let own = null;
export const meadow = world => own ??= measured({ name: 'the meadow', half: 9, pts: Array.from({ length: LINE.length / 2 }, (_, i) => [LINE[2 * i], LINE[2 * i + 1]]) }, world);
export const layMeadow = world => world.clearLanes(Array.from({ length: LINE.length / 2 - 1 }, (_, i) => [...LINE.slice(2 * i, 2 * i + 4), CLEAR]));
