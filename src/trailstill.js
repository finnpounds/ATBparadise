// The ground where a trail stays just as it is, width and all (openTrails in world.js), and (world.STILL) no herd grazes: what is laid
// later at a spot stored for it (the small mini golf courses, the clubs, the paintball fields) measures its gap to the treads and would
// go looking for another place. [x, z, metres]. No rendering.
import { GOLF_COURSES } from './golfcourses.js';
import { SPOTS as CLUBS } from './clubs.js';
import { SPOTS as PAINT, BIG_SPOTS } from './paintball.js';
import { MAP_ID } from './maps.js';

// Bends that are to stay as sharp as they were drawn: Homespoke's one corner, and the road into it.
const STILL_SPOTS = { homespoke: [[355, -60, 24], [373, -70, 24], [391, -81, 24], [409, -91, 24], [360, -40, 22]] };

export function trailStill() {
  const c = CLUBS[MAP_ID], big = BIG_SPOTS[MAP_ID] ?? {}, lane = ([x, z, a], far) => Array.from({ length: Math.ceil(far / 15) + 1 }, (_, i) => [x + Math.sin(a) * i * 15, z + Math.cos(a) * i * 15, 14]);
  return [
    ...(STILL_SPOTS[MAP_ID] ?? []),
    ...Object.values(GOLF_COURSES).filter(g => g.at && g.map === MAP_ID).map(g => [g.at[0], g.at[1], 50]),
    ...(c ? [[...c.disc, 24], [...c.shop, 24], [c.skeet[0], c.skeet[1], 48], ...lane(c.long, 300), ...lane(c.near, 60)] : []),
    ...[[PAINT[MAP_ID], 34], [big.town, 40], [big.fort, 48]].filter(o => o[0]).map(([o, r]) => [o[0], o[1], r]),
  ];
}
