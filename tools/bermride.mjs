// Rides every berm on a map the way a player does: comes in along the trail, slams the stick over somewhere near the start of
// the bend and holds it there until the bike points out of it. MAP=paradise node tools/bermride.mjs [physics file]
import * as world from '../src/world.js';
import { rangeGround } from '../src/venues.js'; import '../src/hangouts.js'; import { CAMPSITES } from '../src/camp.js'; import '../src/people.js';
import { slamBerms, slamCorners, say } from './slam.mjs';
world.layLateTrails(); world.openTrails((await import('../src/trailkeep.js')).trailKeep(), (await import('../src/trailstill.js')).trailStill()); world.benchTrails(rangeGround()); world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9])); await world.layFlow();
for (const f of process.argv.length > 2 ? process.argv.slice(2) : ['physics.js']) {
  const P = await import('../src/' + f);
  console.log(f);
  for (const v of [5, 7, 9, 11]) for (const skid of [0, 1]) {
    const all = slamBerms(world, P, v, skid), kinked = r => r.kink > 0.8;   // a bend that turns 46 degrees or more at one point is a kink, not a curve
    console.log(`  berms ${v} m/s${skid ? ' skid' : ''}: ` + say(all.filter(r => !kinked(r))));
    if (all.some(kinked)) console.log(`      kinked ones: ` + say(all.filter(kinked)));
  }
  for (const v of [4, 5.5, 7, 9]) console.log(`  corners ${v} m/s: ` + say(slamCorners(world, P, v)));
}
