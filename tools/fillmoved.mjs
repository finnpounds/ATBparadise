// Did what fills a map's empty stretches move anything that was there? `MAP=redwood node tools/fillmoved.mjs` builds the finished map twice, with the
// fills and without, and compares everything placed, one list at a time (about 20 s). Bushes, plants and trees may differ: a few are taken out round a new thing.
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const me = fileURLToPath(import.meta.url);
if (process.argv[2]) {
  const { land } = await import('./quiet.mjs'), world = await import('../src/world.js'), V = await import('../src/venues.js'), B = await import('../src/paintball.js');
  const { golfKeep, paintKeep, bigKeep } = await import('../src/golfkeep.js'), { layLegends } = await import('../src/legends.js'), { layFills, FILLS } = await import('../src/fills.js');
  const { CAMPSITES } = await import('../src/camp.js'), { findHerds, herdsKeepOff } = await import('../src/herds.js'), { biomeAt } = await import('../src/biomes.js'), { MAP_ID } = await import('../src/maps.js');
  await land({ fills: false });   // everything up to the paintball field, then the last three as main.js has them
  const herds = findHerds(world, biomeAt, herdsKeepOff(V, CAMPSITES)), was = { sights: world.SIGHTS.length, jumps: world.JUMPS.length, berms: world.BERMS.length, skinnies: world.SKINNIES.length, segments: world.SEGMENTS.length, stands: world.STANDS.length };
  const lairs = layLegends(world, biomeAt, [...golfKeep(), ...herds.map(h => [h.x, h.z, 40]), ...(B.PAINT ? [[B.PAINT.x, B.PAINT.z, 40]] : [])]);
  if (process.argv[2] === 'with') layFills();
  B.layBig(bigKeep(herds, lairs));
  const out = { herds, lairs, fields: B.FIELDS.map(f => [f.x, f.z]), camps: CAMPSITES };
  for (const [k, v] of Object.entries({ ...world, ...Object.fromEntries(Object.entries(V).map(([k, v]) => [`venues.${k}`, v])) })) if (typeof v !== 'function' && !['TREES', 'BUSHES', 'PLANTS'].includes(k)) out[k] = v;
  for (const [k, n] of [['SIGHTS', was.sights], ['JUMPS', was.jumps], ['BERMS', was.berms], ['SKINNIES', was.skinnies], ['SEGMENTS', was.segments], ['STANDS', was.stands]]) out[k] = out[k].slice(0, n);
  for (const [file, name] of [['locals', 'locals'], ['boats', 'launches'], ['boats', 'fleet'], ['swim', 'holes'], ['falls', 'falls'], ['motels', 'MOTELS'], ['clubs', 'clubGround'], ['people', 'PEOPLE'], ['hangouts', 'HUBS'], ['hangouts', 'WOODS'], ['viewpoints', 'VIEWS']]) {
    const it = (await import(`../src/${file}.js`))[name]; out[`${file}.${name}`] = typeof it === 'function' ? it() : it;
  }
  // (a stream's pieces point back at their stream: `body`)
  const { createHash } = await import('crypto'), hashes = {};
  for (const [k, v] of Object.entries(out)) hashes[k] = createHash('md5').update(JSON.stringify(v, (key, x) => key === 'body' ? undefined : x) ?? '').digest('hex');
  console.log(JSON.stringify({ hashes, trees: world.TREES.length, stashes: world.STASHES.length, fills: FILLS[MAP_ID]?.sights.length ?? 0 }));
} else {
  const [a, b] = ['without', 'with'].map(w => JSON.parse(execFileSync(process.execPath, [me, w], { env: process.env, encoding: 'utf8', maxBuffer: 1 << 26 }).trim().split('\n').at(-1)));
  const moved = Object.keys(a.hashes).filter(k => a.hashes[k] !== b.hashes[k]);
  console.log(`${Object.keys(a.hashes).length} lists compared, ${b.fills} new sights, ${a.trees - b.trees} trees taken out. ${moved.length ? `CHANGED: ${moved.join(', ')}` : 'Nothing moved.'}`);
}
