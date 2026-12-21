// Finds where a map's extra mini golf courses go (layGolf in venues.js, searching round each one's `near`) and prints each `at` for
// golfcourses.js. Run: MAP=fourwinds node tools/golfspots.mjs (about half a minute).
import { CAMPSITES } from '../src/camp.js';
import { layLand } from './golfland.mjs';
await layLand(CAMPSITES);
const { layGolf, GOLF_SITES } = await import('../src/venues.js'), { golfKeep } = await import('../src/golfkeep.js'), world = await import('../src/world.js');
layGolf(golfKeep(), true);
for (const s of GOLF_SITES.slice(1)) {
  const ys = s.holes.map(h => h.low), [far, p] = world.nearestPath(s.x, s.z);
  console.log(`${s.course.id}: at: [${s.x}, ${s.z}, ${+s.yaw.toFixed(4)}],   // ${s.width.toFixed(1)} x ${s.length.toFixed(1)} m, ${far.toFixed(0)} m off ${p.name || p.surface}, holes ${Math.min(...ys).toFixed(1)} to ${Math.max(...s.holes.map(h => h.y)).toFixed(1)} m`);
}
