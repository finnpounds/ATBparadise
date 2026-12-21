// Finds where a map's flow zones go (world.js layFlow, searching the whole north) and prints them as FLOW_SPOTS wants them.
// Run: MAP=fourwinds node tools/flowspots.mjs (about a minute). Paste the line into FLOW_SPOTS in src/world.js.
import { MAP_ID } from '../src/maps.js';
const world = await import('../src/world.js');
const zones = await world.layFlow({ search: true });
for (const f of zones) console.log(`${f.name}: ${f.loop.length * 2} m, ${f.berms.length} berms, ${f.kit.join(', ')}; lap ${f.ride.time.toFixed(1)} s, par ${f.lap.par} s`);
console.log(`  ${MAP_ID}: ${JSON.stringify(zones.map(f => f.spot))},`);
