// Level ground to get off a lift on (Finn, 2027-01-02, of the best island's mock-up, where "you look like you get off some lifts and are just on a
// crazy hillside": "the gentler landings are excellent. make sure this is true for everywhere", then "just ones in the stories"). Where a station stood on a shelf
// cut into a steep hill, the shelf goes on some 40 ft past the deck and its banks are eased. How much each point is raised or cut is worked out by
// tools/landings.mjs on the finished game (landspots.js), which leaves the ground under every trail, road, building and story spot as it was.
import { MAP_ID } from './maps.js';
import { LAND_SPOTS } from './landspots.js';

export const STEP = 2;                                   // metres between the points
export const unpack = ([lift, at, x0, z0, across, down, s]) => {
  const by = new Float32Array(across * down); let k = 0;
  for (const [, none, n] of s.matchAll(/~(\d+)|(-?\d+)/g)) if (none) k += +none; else by[k++] = n / 20;
  return { lift, at, x0, z0, across, down, by };
};
// Last of all (main.js, check.mjs), so that nothing that looks for open or level ground finds any other than it did.
let laid = null;
export function layLandings(world) {
  if (!laid) { laid = (LAND_SPOTS[MAP_ID] ?? []).map(unpack); if (laid.length) world.easeLand(laid, STEP); }
  return laid;
}
