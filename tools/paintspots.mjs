// Searches a map for its paintball field (paintball.js) and prints its SPOTS line: MAP=highland node tools/paintspots.mjs
const { MAP_ID } = await import('../src/maps.js'), world = await import('../src/world.js'), venues = await import('../src/venues.js'), { CAMPSITES } = await import('../src/camp.js');
await import('../src/hangouts.js'); await import('../src/people.js');
const { layRail } = await import('../src/railway.js'), { findHerds, herdsKeepOff } = await import('../src/herds.js'), { layMotels } = await import('../src/motels.js'), { layClubs } = await import('../src/clubs.js');
world.clearLiftLines(); world.layLateTrails(); world.benchTrails(venues.rangeGround()); world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9])); await world.layFlow(); world.layFootbridges();
world.levelStands([...venues.COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 2.2], [...h.basket, 1.6]])), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z, 2])]);
layRail(venues.STATION, true);
const { biomeAt } = await import('../src/biomes.js'), herds = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
layMotels(herds); layClubs(herds);
const { golfKeep, paintKeep } = await import('../src/golfkeep.js'), { openViews } = await import('../src/viewpoints.js'), { findField } = await import('../src/paintball.js'), { CLUB } = await import('../src/clubs.js');
venues.layGolf(golfKeep()); openViews(golfKeep());
const near = CLUB.shop ?? world.SPAWN, f = findField(paintKeep(herds), near.x, near.z);
console.log(f ? `  ${MAP_ID}: [${f.x}, ${f.z}, ${+f.a.toFixed(4)}],` : `  // ${MAP_ID}: no room`);
if (f) console.error(MAP_ID, `${Math.round(f.r)} m from the shooting shop, falls ${f.fall.toFixed(1)} m across, ${f.trees} trees, ${Math.round(f.d)} m from a path`);
