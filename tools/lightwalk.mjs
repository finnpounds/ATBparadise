// Tries the light rooms (src/lightworks.js) on the land as the game has it: somebody walks from the trail in at each door and out again, the walls stop you, what a room looks out at is open; and each ride is ridden both ways at four paces. MAP=paradise node tools/lightwalk.mjs prints it; check.mjs runs the same.
import { walkHike } from './hikewalk.mjs';
import { rideLine } from './swoopride.mjs';
export function tryLights(world, P, L, list = L.WORKS) {
  const bad = [];
  for (const o of list) {
    const say = t => bad.push(`${o.n}: ${t}`);
    if (o.k === 'ride') {
      const pts = []; for (let i = 0; i < o.at.length; i += 2) pts.push([o.at[i], o.at[i + 1]]);
      for (const back of [false, true]) for (const pace of [5, 7, 9, 11]) { const r = rideLine(world, P, { pts: back ? [...pts].reverse() : pts }, pace); if (r.crash || r.worst > 3 || r.air > 0.7) say(`ridden${back ? ' back' : ''} at ${pace} m/s: ${r.crash ?? ''} ${r.worst.toFixed(1)} m off, ${r.air.toFixed(2)} s in the air`); }
      const own = world.nearestPath(o.x, o.z)[1]; for (const q of o.S) { for (const [k, e] of [[0, -1], [1, 1]]) { if (q.g[k] - q.y > 2.6) say('the land is high in its wall'); if (world.waterAt(...L.beside(q, e * q.w[k])) >= 0) say('its wall is in water'); } for (const t of world.TREES) if (Math.abs(t[0] - q.x) < 5.2 && Math.hypot(t[0] - q.x, t[1] - q.z) < 5.2) say('a tree stands in it'); const [d, p] = world.nearestPath(q.x, q.z, p => p !== own); if (p && d < p.half + 5) say(`${p.name || 'a trail'} runs into its side`); }
      for (const m of [6, o.S.length - 7]) { const q = o.S[m]; for (const e of [-1, 1]) { const w = q.w[e > 0 ? 1 : 0]; if (!world.blocked(...L.beside(q, e * (w + 0.2)), 0, q.y)) say('you can ride through its wall'); } }
      continue;
    }
    const K = L.KINDS[o.k], D = o.D, out = (u, v) => o.F.out(u, v), path = []; for (let i = 0; i < o.p[0].length; i += 2) path.push([o.p[0][i], o.p[0][i + 1]]);
    for (const t of world.TREES) { const [u, v] = o.F.in(t[0], t[1]); if (Math.abs(u) < o.W + 0.3 && Math.abs(v) < D + 0.3 && (L.planOf(o).length < 5 || Math.hypot(u, v) < o.W + 0.3)) say('a tree stands in it'); }
    { const [d, p] = world.nearestPath(...path.at(-1)); if (!p || d > p.half + 1.6) say(`its path ends ${d.toFixed(1)} m from a trail`); }
    const s = K.in, r = o.ramps[0]?.L ?? 0, pts = [...path.reverse(), out(0, s * (D + r + 0.2)), out(0, s * (D - 0.2)), out(0, { room: 0.6, well: 0.4, ring: 1, court: 2.4, lookout: -0.6, shore: -0.6, nest: -2.9, sieve: 0.4, lamps: 0 }[o.k])], e = walkHike({ pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }] }, world); if (e) say(e);
    for (const q of L.wallsOf(o)) if (!q.door || q.door.sill) { const p = out((q.a[0] + q.b[0] + q.A[0] + q.B[0]) / 4, (q.a[1] + q.b[1] + q.A[1] + q.B[1]) / 4); if (!world.walkBlocked(...p, o.y)) { say('you can walk through a wall'); break; } }
    if (Math.abs(world.height(...out(...o.seat)) - o.y) > 0.05) say('its seat has no floor under it');
    if (L.roomAt(...out(...o.seat), o.y) !== o) say('sat in it, the game does not know you are in there');
    for (const v of K.through ? [1, -1] : [K.in]) { const q = L.doorstep(world, o, ...out(0, v)), off = Math.hypot(q.x - o.x, q.z - o.z), gone = Math.hypot(q.x + Math.sin(q.heading) - o.x, q.z + Math.cos(q.heading) - o.z); if (world.bikeBlocked(q.x, q.z, 0, world.height(q.x, q.z)) || world.surfaceAt(q.x, q.z) === 'water') say('no room for your bike by its door'); if (L.roomAt(q.x, q.z, null, 1.7) || off > 26) say(`your bike waits ${off.toFixed(1)} m from its middle`); if (gone < off) say('your bike by its door points at it'); }
    if (K.through) { const n = i => o.D + (o.ramps.find(r => r.s === i)?.L ?? 0) + 1, pts = []; for (let v = n(1); v > -n(-1); v -= 1.5) pts.push(out(0, v)); const e = walkHike({ pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }] }, world); if (e) say(`through it: ${e}`); const r = rideLine(world, P, { pts }, 5); if (r.crash || r.worst > 1.2) say(`ridden through: ${r.crash ?? ''} ${r.worst.toFixed(1)} m off`); }
    if (o.k === 'lookout' || o.k === 'shore' || o.k === 'nest') { const eye = o.y + 1.1; for (let n = 1; n < 40; n++) { const [x, z] = out(0, D + n), h = world.height(x, z, false); if (h > eye + n * 0.06) { say('the land stands in front of its window'); break; } } let wet = 0; for (let n = 1; n < 30; n++) if (world.waterAt(...out(0, D + n)) >= 0) wet++; if (o.k === 'shore' && wet < 14) say(`only ${wet} m of water before it`); }
  }
  return bad;
}
if (process.argv[1]?.endsWith('lightwalk.mjs')) {
  const { land } = await import('./lastland.mjs'); const say = console.log; console.log = () => {}; await land(); const from = n => import(`../src/${n}.js`), world = await from('world'), V = await from('venues'), id = process.env.MAP;
  (await from('horsecourse')).layHorsePlaces(world); (await from('hikes')).layHikes(world); (await from('boxspots')).layBoxes(); (await from('toproads')).layTopRoads(world); const T = await from('hobbyTowns'); T.layHobbyTowns(world); (await from('halfstep')).layHalfStep(world);
  if (id === 'wheelhouse') (await from('lastchair')).layLastChair(); if (id === 'bridges') (await from('marinas')).layMarinas(); (await from('outPlaces')).layOut(world); (await from('ways')).layWays(world); (await from('discholes')).layDiscs(world, V); (await from('damaspots')).layDama(world, V, T.HOBBY?.cup?.stage);
  (await from('shotspots')).layShots(world, V); (await from('beachspots')).layBeach(world); (await from('campspots')).layCamps(world); (await from('modern')).layModern(world); (await from('gardens')).layGardens(world); (await from('art')).layArt(world); (await from('trade')).layTrade(false, true);
  const L = await from('lightworks'), gardens = Object.values((await from('gardens')).GARDENS).filter(Boolean), trees = world.TREES.length, t = performance.now(); L.layLights(world); console.log = say; console.log(`${id}: ${L.WORKS.length} laid in ${(performance.now() - t).toFixed(0)} ms, ${trees - world.TREES.length} of ${trees} trees`); for (const g of gardens) for (const o of L.WORKS) if (Math.hypot(g.x - o.x, g.z - o.z) < 45) console.log(`   ${o.n} is ${Math.hypot(g.x - o.x, g.z - o.z).toFixed(0)} m from a garden`); for (const b of tryLights(world, await from('physics'), L)) console.log('   ' + b);
}
