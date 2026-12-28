// Tries the two gardens (src/gardens.js) on the land as the game has it: ridden through and round at four paces, both ways, walked into, sat in; and that what is planted is a plant and is out when its bed says.
// MAP=highland node tools/gardenwalk.mjs prints it; check.mjs runs the same.
import { walkHike } from './hikewalk.mjs';
import { rideLine } from './swoopride.mjs';
export async function tryGardens(world, P, G) {
  const bad = [], { hull: H, ring: O } = G.GARDENS, { LOW } = await import('../src/flora.js'), { inMonths } = await import('../src/plants.js').catch(() => ({ inMonths: (t, m) => !!m && [t - 12, t, t + 12].some(v => v >= m[0] && v < m[1]) }));
  const every2 = pts => { const out = [pts[0]]; let l = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let q = 2 - l; while (q <= d) { out.push([a[0] + (b[0] - a[0]) * q / d, a[1] + (b[1] - a[1]) * q / d]); q += 2; } l = (l + d) % 2; } return out; }, pairs = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2], p[i * 2 + 1]]);
  const ride = (n, pts, paces, off) => { for (const back of [false, true]) for (const pace of paces) { const r = rideLine(world, P, { pts: back ? [...pts].reverse() : pts }, pace); if (r.crash || r.worst > off || r.air > 0.6) bad.push(`${n} ridden${back ? ' back' : ''} at ${pace} m/s: ${r.crash ?? ''} ${r.worst.toFixed(1)} m off, ${r.air.toFixed(2)} s in the air`); } };
  const walk = (n, pts) => { const e = walkHike({ pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }] }, world); if (e) bad.push(`${n}: ${e}`); }, known = id => G.GROWN[id] ?? LOW[id];
  const joins = (n, p) => { const [x, z] = p.slice(-2), [d, q] = world.nearestPath(x, z); if (!q || d > q.half + 1) bad.push(`${n} ends ${d.toFixed(1)} m from a trail`); };
  if (H) {
    const at = G.hullAt, way = v => pairs(v < 0 ? H.ways[0] : H.ways[1]), through = [...way(-1).reverse(), at(0, -13), at(0, 0), at(0, 13), ...way(1)], mid = []; for (let v = -17; v <= 17; v += 2) mid.push(at(0, v));
    ride('Perennial', mid, [4, 6, 8], 1.3); walk('Perennial', through); walk('its bench', [at(0, -13), at(0, 0), at(2.8, 0)]); H.ways.forEach(p => joins('the way to Perennial', p));
    for (let i = 0; i < 12; i++) for (const e of [-1, 1]) { const [u, , v] = G.skin((i + 0.5) / 12, 0, e); if (!world.walkBlocked(...at(u, v), H.y)) bad.push(`you can walk through its glass at ${u.toFixed(1)}, ${v.toFixed(1)}`); }
    for (const t of world.TREES) { const [u, v] = G.hullIn(t[0], t[1]); if (Math.abs(u) < 6 && Math.abs(v) < 13) bad.push('a tree stands in Perennial'); }
    G.BEDS.forEach((B, i) => { for (const [u, v, , id] of G.potted(i)) { if (!known(id)) bad.push(`no such plant as ${id}`); if (B.s * u < G.HULL.way || Math.abs(u) > G.widthAt((v + 12) / 24) || v < B.v0 || v > B.v1) bad.push(`${id} grows out of its bed`); } });
    for (let v = -12; v <= 12; v++) if (world.height(...at(0, v), false) > H.y) bad.push('the ground comes up through its floor');
  }
  if (O) {
    const lap = []; for (let i = 0; i <= 80; i++) lap.push(G.ringAt(O.a0 + i / 40 * Math.PI * 2, G.R.path)); ride('Once Around', every2(lap), [4, 6, 8], G.R.half + 0.3); for (const p of O.ways) { walk('the way in', [...pairs(p).reverse(), G.ringAt(O.a0, G.R.path), G.ringAt(O.a0, 3)]); joins('the way in', p); }
    for (const t of world.TREES) if (Math.hypot(t[0] - O.x, t[1] - O.z) < G.R.edge) bad.push('a tree stands in Once Around');
    G.YEAR.forEach((B, i) => { const list = G.planted(i); for (const [, , , id] of list) if (!known(id)) bad.push(`no such plant as ${id}`); for (const [n, ids] of Object.entries(B)) { const out = ids.filter(id => inMonths(i + 0.5, known(id).ft) || known(id).fr && inMonths(i + 0.5, known(id).fm)); if (out.length < 2) bad.push(`month ${i} (from March) has only ${out.join(', ') || 'nothing'} out in its ${n} bed`); } });
  }
  for (const [k, n] of [['hoops', 'Hoops'], ['thaw', 'First to Thaw'], ['wood', 'Blue Floor']]) {
    const o = G.GARDENS[k]; if (!o) continue; o.ways.forEach(p => joins(`the way to ${n}`, p)); for (const [, , , id] of G.smallPlants(k)) if (!known(id)) bad.push(`no such plant as ${id}`);
    const [a, b] = o.ways.map(pairs); if (k === 'thaw') { walk(n, [...a.reverse(), o.at(0, 0), o.at(0, -4.6)]); for (let i = -5; i <= 5; i++) { const t = Math.PI + i * 0.3; if (!world.walkBlocked(...o.at(Math.sin(t) * G.THAW.r, Math.cos(t) * G.THAW.r), o.y)) bad.push('you can walk through its wall'); } continue; }
    const L = k === 'hoops' ? [-13, -11, -9, -7, -5, -3, -1, 1, 3, 5, 7, 9, 11, 13].map(v => o.at(0, v)) : every2(o.path); walk(n, [...a.reverse(), ...L.slice(1, -1), ...b]); ride(n, L, k === 'hoops' ? [4, 7, 10] : [4, 6, 8], 1.4); if (k === 'hoops') for (const t of world.TREES) if (Math.hypot(t[0] - o.x, t[1] - o.z) < 3) bad.push('a tree stands in Hoops');
  }
  return [...new Set(bad)];
}
if (process.argv[1]?.endsWith('gardenwalk.mjs')) {
  const { land } = await import('./lastland.mjs'); const say = console.log; console.log = () => {}; await land(); const from = n => import(`../src/${n}.js`), world = await from('world'), V = await from('venues');
  (await from('horsecourse')).layHorsePlaces(world); (await from('hikes')).layHikes(world); (await from('boxspots')).layBoxes(); (await from('toproads')).layTopRoads(world); const T = await from('hobbyTowns'); T.layHobbyTowns(world); (await from('halfstep')).layHalfStep(world);
  if (process.env.MAP === 'wheelhouse') (await from('lastchair')).layLastChair(); (await from('outPlaces')).layOut(world); (await from('ways')).layWays(world); (await from('discholes')).layDiscs(world, V); (await from('damaspots')).layDama(world, V, T.HOBBY?.cup?.stage); (await from('shotspots')).layShots(world, V); (await from('beachspots')).layBeach(world); (await from('campspots')).layCamps(world);
  const G = await from('gardens'), had = world.TREES.length; G.layGardens(world); console.log = say; console.log(`${process.env.MAP}: ${Object.keys(G.GARDENS).filter(k => G.GARDENS[k])}, ${had - world.TREES.length} trees out, ramps ${JSON.stringify(G.GARDENS.hull?.ramps)}`); for (const b of await tryGardens(world, await from('physics'), G)) console.log('   ' + b);
}
