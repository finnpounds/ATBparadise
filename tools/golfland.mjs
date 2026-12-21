// The late changes to the land in main.js's order (lines cleared, trails benched, stations, flow zones, footbridges, stands, railway), for tools that
// need the map as it is ridden.
import * as world from '../src/world.js';
import * as venues from '../src/venues.js';
import { layRail } from '../src/railway.js';
export async function layLand(camps) {
  world.clearLiftLines(); world.layLateTrails(); world.benchTrails(venues.rangeGround());
  world.layLifts(camps.map(c => [c.x, c.z, 9]));
  await world.layFlow(); world.layFootbridges();
  world.levelStands([...venues.COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 2.2], [...h.basket, 1.6]])), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z, 2])]);
  layRail(venues.STATION, true);
}
