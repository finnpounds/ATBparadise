// Searches a map for its paintball fields (paintball.js) and prints their SPOTS and BIG_SPOTS lines: MAP=highland node tools/paintspots.mjs
// `big` after it keeps the Yard where it is stored and looks for the two bigger courses only.
import { layLand } from './golfland.mjs';
const { MAP_ID } = await import('../src/maps.js'), world = await import('../src/world.js'), venues = await import('../src/venues.js'), { CAMPSITES } = await import('../src/camp.js');
await import('../src/hangouts.js'); await import('../src/people.js');
const { golfKeep, paintKeep, bigKeep } = await import('../src/golfkeep.js'), { openViews } = await import('../src/viewpoints.js'), { CLUB } = await import('../src/clubs.js'), B = await import('../src/paintball.js');
const { findHerds, herdsKeepOff } = await import('../src/herds.js'), { biomeAt } = await import('../src/biomes.js'), { layLegends } = await import('../src/legends.js'), { layFills } = await import('../src/fills.js');
await layLand(CAMPSITES);
const herds = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
venues.layGolf(golfKeep()); openViews(golfKeep());
const at = process.env.NEAR?.split(',').map(Number), near = at ? { x: at[0], z: at[1] } : CLUB.shop ?? world.SPAWN,          // NEAR=x,z looks out from there, not from the shooting shop
  tell = (f, what) => f && console.error(MAP_ID, `${what}: ${Math.round(f.r)} m away, falls ${f.fall.toFixed(1)} m across, ${f.trees} trees, ${Math.round(f.d)} m from a path`), line = f => `[${f.x}, ${f.z}, ${+f.a.toFixed(4)}]`;
if (!process.argv.includes('big')) {
  const f = B.findField(paintKeep(herds), near.x, near.z);
  console.log(f ? `  ${MAP_ID}: ${line(f)},` : `  // ${MAP_ID}: no room`); tell(f, 'the Yard, from the shooting shop');
}
const Y = B.layField(paintKeep(herds)), from = at ? near : Y;
if (Y) {
  const lairs = layLegends(world, biomeAt, [...golfKeep(), ...herds.map(h => [h.x, h.z, 40]), [Y.x, Y.z, 40]]);
  layFills();
  // The small trails, short cuts and footpaths are laid after the fields: kept off here (a field stood across one, 2026-12-29).
  const { WAYS } = await import('../src/ways.js'), { HIKE_SPOTS } = await import('../src/hikespots.js').then(m => ({ HIKE_SPOTS: Object.values(m)[0] })), ways = [];
  for (const l of WAYS?.lines ?? []) for (let i = 0; i < l.at.length; i += 2) ways.push([l.at[i] / 10, l.at[i + 1] / 10, 3]);
  const thread = p => { for (let i = 2; i < p.length; i += 2) for (let k = 0, n = Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 4); k <= n; k++) ways.push([p[i - 2] + (p[i] - p[i - 2]) * k / n, p[i - 1] + (p[i + 1] - p[i - 1]) * k / n, 2.5]); };
  for (const c of WAYS?.cuts ?? []) thread(c.p); for (const h of Object.values(HIKE_SPOTS[MAP_ID] ?? {}).flat()) if (h?.p) thread(h.p);
  if (MAP_ID === 'highflange') ways.push([-70, 260, 66]);      // the velodrome's
  for (const g of world.STAGES) { const a = Math.atan2(g.look[1] - g.z, g.look[0] - g.x); for (let d = 0; d < g.far; d += 8) ways.push([g.x + d * Math.cos(a), g.z + d * Math.sin(a), Math.max(d ? 0 : g.r, d * Math.tan(g.half * Math.PI / 180))]); }   // and off what a cutscene looks at
  const { viaductFloors } = await import('../src/viaduct.js');
  const keep = [...bigKeep(herds, lairs), ...(world.VIADUCT ? viaductFloors() : []).map(f => [f.x, f.z, 6]), ...ways], clear = (F, c) => [F.x, F.z, Math.hypot(c.hx, c.hz) + 6], found = [];
  keep.push(clear(Y, Y.c));
  for (const s of (await import('../src/trade.js')).SPOTS[MAP_ID] ?? []) keep.push([s.x, s.z, 13]);      // nor on a shop laid after it
  for (const [x, z] of (await import('../src/stations.js')).LINES[MAP_ID]?.way.slice(0, 3) ?? []) keep.push([x, z, 34]);   // off the railway's way out
  for (const id of ['town', 'fort']) { const c = B.COURSES[id], f = B.findField(keep, from.x, from.z, c, 3000); tell(f, `${c.name}, from the Yard`); if (f) { found.push(`${id}: ${line(f)}`); keep.push(clear(f, c)); } else console.error(MAP_ID, `${c.name}: no room`); }
  console.log(`  ${MAP_ID}: { ${found.join(', ')} },`);
}
