// Rides whole lines from one end to the other, bend into bend, the way different players do, and says how the banks treat them.
//   MAP=homespoke node tools/flowline.mjs "Halfpipe" "Sunny Side" ...   (no names: every line with a wide bank on it)
// The hands: `eyes` looks up the line and steers for it; `slam` holds the stick right over in every bend till the bike points out of it, and centers it between; `light` a third of the way
// over; `late` slams it half a second late. None of them brakes. Each starts at 5, 8 and 11 m/s, pedaling only below 5.
import * as world from '../src/world.js';
import { flow } from './slam.mjs';
import { rangeGround } from '../src/venues.js'; import '../src/hangouts.js'; import { CAMPSITES } from '../src/camp.js'; import '../src/people.js';
const { createBike, stepBike } = await import('../src/' + (process.env.PHYSICS ?? 'physics.js'));   // (another one, to compare)
world.layLateTrails(); world.openTrails((await import('../src/trailkeep.js')).trailKeep(), (await import('../src/trailstill.js')).trailStill()); world.benchTrails(rangeGround()); world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9])); await world.layFlow();
const P = { createBike, stepBike }, HANDS = ['eyes', 'slam', 'light', 'late'];
const names = process.argv.slice(2).filter(a => !a.startsWith('-')), wideOnes = world.PATHS.filter(p => p.name && world.BERMS.some(b => b.wide && p.pts.some((v, i) => i % 2 === 0 && Math.hypot(v - b.p[0], p.pts[i + 1] - b.p[1]) < 1.5)));
for (const p of names.length ? names.map(n => world.PATHS.find(p => p.name === n)) : wideOnes) {
  console.log(p.name);
  for (const hand of process.env.HAND ? [process.env.HAND] : HANDS) for (const v of process.env.V ? [+process.env.V] : [5, 8, 11]) {
    const r = flow(world, P, p.pts, v, hand, process.argv.includes('-j') ? 'j' : process.argv.includes('-t'));
    console.log(`  ${hand.padEnd(5)} from ${String(v).padStart(2)}: ${r.end}, ${r.t.toFixed(0)} s, ${r.least.toFixed(1)}/${r.mean.toFixed(1)}/${r.most.toFixed(1)} m/s (${Math.round(r.mean * 2.237)} mph), widest ${r.wide.toFixed(1)} m, air ${r.air.toFixed(1)} s, carried ${Math.round(r.held * 100)}% of the bends, jerks ${r.jolts} (most ${r.jolt.toFixed(0)})${r.hit > 1 ? ', HIT ' + r.hit.toFixed(1) : ''}`);
  }
}
