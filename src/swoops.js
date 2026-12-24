// Redrock's swoopy lines (Finn, 2026-12-24: "super like swoopy and fun with lots of banked turns with the banking mechanics just absolutely
// perfectly dialed. Just like much more like the Slick Rock riding in Moab ... just absolutely go for it"): long runs of linked bends
// carved into the bare slickrock, each bend banked. Drawn offline by tools/swooplines.mjs (swoopLines.js) through ground nothing else has,
// and laid by main.js and check.mjs once everything on the map is placed, so nothing placed moved. docs/four-winds.md has the rest.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { LINES, PLANTED, PILES as SPOTS } from './swoopLines.js';

export const PILES = [];         // the boulder piles beside them, once laid: { x, y, z, yaw, size, seed, boxes: [[x, z, width, depth, yaw], ...] } (piles.js draws them, clearance.js keeps trees out)
let done = false;
export function laySwoops() {
  if (done || !LINES[MAP_ID]) return world.CARVED;
  done = true;
  world.carveRock(LINES[MAP_ID].map(({ name, on, at, y }) => ({ name: name ?? on, path: !on, pts: y.map((_, i) => [at[2 * i] / 10, at[2 * i + 1] / 10]), T: y.map(v => v / 100) })));
  // Finn, the same day: "lots of cactuses ... almost like merged with Joshua Tree a little bit".
  const p = PLANTED[MAP_ID];
  world.plantTrees(Array.from({ length: p.length / 4 }, (_, i) => p.slice(4 * i, 4 * i + 4)).map(([x, z, size, joshua]) => joshua ? [x / 10, z / 10, size / 100, 0, 'joshua'] : [x / 10, z / 10, size / 100, 3]));
  // And its piles of boulders: solid, each standing at the lowest ground under it.
  SPOTS[MAP_ID].forEach(([x, z, size, yaw, boxes], i) => {
    const y = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(k => world.height(x + 3 * size * Math.cos(k * 0.785), z + 3 * size * Math.sin(k * 0.785), false)), world.height(x, z, false));
    PILES.push({ x, y, z, yaw, size, seed: i + 1, boxes });
    for (const [bx, bz, w, d, a] of boxes) world.addSolid(bx, bz, Math.sin(a), Math.cos(a), w / 2, d / 2);
  });
  world.addFills({ sprints: world.CARVED.filter(l => l.path).map(({ name, pts }) => ({ name: `${name} run`, trail: name, at: pts[4], length: 2 * (pts.length - 12) })) });   // each is timed, all but its first and last few metres
  return world.CARVED;
}
