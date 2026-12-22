// Searches a map for its disc shop and shooting club (clubs.js) and prints its SPOTS line: MAP=highland node tools/clubspots.mjs
const { MAP_ID } = await import('../src/maps.js'), world = await import('../src/world.js'), venues = await import('../src/venues.js'), { CAMPSITES } = await import('../src/camp.js');
await import('../src/hangouts.js'); await import('../src/people.js');
const { layRail } = await import('../src/railway.js'), { findHerds, herdsKeepOff } = await import('../src/herds.js'), { layMotels } = await import('../src/motels.js'), { layClubs } = await import('../src/clubs.js');
world.clearLiftLines(); world.layLateTrails(); world.openTrails((await import('../src/trailkeep.js')).trailKeep(), (await import('../src/trailstill.js')).trailStill()); world.benchTrails(venues.rangeGround()); world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9])); await world.layFlow(); world.layFootbridges();
world.levelStands([...venues.COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 2.2], [...h.basket, 1.6]])), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z, 2])]);
layRail(venues.STATION, true);
const { biomeAt } = await import('../src/biomes.js'), herds = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
layMotels(herds);
const t = performance.now(), C = layClubs(herds, !process.env.KEPT), a = f => [f.x, f.z, +f.facing.toFixed(4)].join(', '), m = l => [...l.mat, +l.facing.toFixed(4)].join(', ');
console.log(`  ${MAP_ID}: { disc: [${C.disc?.box.x}, ${C.disc?.box.z}], course: ${JSON.stringify(C.disc?.course)}, shop: [${C.shop?.box.x}, ${C.shop?.box.z}], skeet: [${a(C.skeet)}], long: [${m(C.long)}], near: [${m(C.near)}] },`);
console.error(MAP_ID, `${Math.round(performance.now() - t)} ms, gongs ${C.long.gongs.map(g => g.dist).join(' ')}`);
