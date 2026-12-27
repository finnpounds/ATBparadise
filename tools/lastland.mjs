// The land as main.js lays it, to the last thing before the places only a horse gets up (tools/horsespots.mjs, tools/hikespots.mjs). Returns the herds, with the legends' lairs.
export async function land() {
  const from = name => import(`../src/${name}.js`), world = await from('world'), venues = await from('venues'), { CAMPSITES } = await from('camp'), { layLand } = await import('./golfland.mjs'), { golfKeep, paintKeep, bigKeep } = await from('golfkeep');
  const P = await from('paintball'), { biomeAt } = await from('biomes'), { findHerds, herdsKeepOff } = await from('herds');
  (await from('flora')).layUndergrowth(); await layLand(CAMPSITES);
  const HERDS = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
  venues.layGolf(golfKeep()); (await from('viewpoints')).openViews(golfKeep()); P.layField(paintKeep(HERDS));
  const LAIRS = HERDS.LAIRS = (await from('legends')).layLegends(world, biomeAt, [...golfKeep(), ...HERDS.map(h => [h.x, h.z, 40]), ...(P.PAINT ? [[P.PAINT.x, P.PAINT.z, 40]] : [])]);
  (await from('fills')).layFills(); P.layBig(bigKeep(HERDS, LAIRS)); (await from('sheepdog')).layTrials(); (await from('crossings')).layCrossings(null); (await from('drawbridges')).layDraws(); (await from('liftlines')).fitLifts(); world.sprintsOffLifts();
  (await from('railbike')).layRailbike(world); (await from('metro')).layMetro(); (await from('machines')).layMachines(); (await from('towns')).layTowns({ clock: true }); (await from('mainstreet')).layMainStreet(); world.layTowers();
  (await from('sinkwater')).sinkWaters(); (await from('cozyPlots')).layCozy(); (await from('swoops')).laySwoops(); (await from('treespot')).layTree(); (await from('clearance')).clearThings(LAIRS); (await from('floors')).layFloors();
  (await from('bogland')).layBogs(); (await from('forage')).layForage(); (await from('secrets')).layRing(); (await from('brass')).layBrass(); (await from('sightlines')).clearSights(process.env.MAP);
  (await from('grindspots')).layGrinds(bigKeep(HERDS, LAIRS)); (await from('pistes')).cutRuns(world);
  return HERDS;
}
