// Where the places only a horse gets up stand (src/horsecourse.js): beside the fields the horses graze in, on open level ground nothing else has. `node tools/horsespots.mjs`
// looks on every island and writes src/horseplaces.js; `MAP=fourwinds node tools/horsespots.mjs` prints one island's and writes nothing. Four Winds gets one of each kind;
// the others one or two. Each is ridden up (tools/horseclimb.mjs) before it is kept. Run it again if check.mjs says one stands in something.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(import.meta.url), KEYS = ['hoist', 'stacks', 'tower'];

if (!process.env.MAP) {
  const { OPEN } = await import('../src/maps.js'), out = {}, todo = [...OPEN];
  const one = id => new Promise(done => execFile(process.execPath, [here], { env: { ...process.env, MAP: id, TURN: OPEN.indexOf(id) }, maxBuffer: 1e8 }, (e, text, err) => { if (e) { console.error(id, err); process.exit(1); } const said = text.trim().split('\n'); out[id] = JSON.parse(said.pop()); console.log(said.join('\n')); done(); }));
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (todo.length) await one(todo.shift()); }));
  writeFileSync(new URL('../src/horseplaces.js', import.meta.url), `// Where the places only a horse gets up stand on each island (horsecourse.js): kind, x, z, the way they face, and whether mirrored. Written by tools/horsespots.mjs: change that, not this.\nexport const PLACES = {\n${OPEN.filter(id => out[id].length).map(id => `  ${id}: [${out[id].map(p => `{ kind: '${p.kind}', x: ${p.x}, z: ${p.z}, a: ${p.a}, mirror: ${p.mirror} }`).join(', ')}],`).join('\n')}\n};\n`);
} else {
  const HERDS = await land(), world = await import('../src/world.js'), { KINDS, COURSES, frameOf, layHorsePlaces } = await import('../src/horsecourse.js'), { climb } = await import('./horseclimb.mjs');
  const { bigKeep } = await import('../src/golfkeep.js'), { PATCHES } = await import('../src/forage.js'), { BRASS } = await import('../src/brass.js'), { onRun } = await import('../src/pistes.js');
  const SQ = 16, held = new Map(), key = (i, j) => i * 65536 + j, hold = (x, z, r) => { if (Number.isFinite(x + z + r)) for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) { const k = key(i, j); held.has(k) ? held.get(k).push([x, z, r]) : held.set(k, [[x, z, r]]); } };
  for (const [x, z, r] of bigKeep([], HERDS.LAIRS)) hold(x, z, Math.min(r, 30));
  for (const h of HERDS) for (const [x, z] of h.animals) hold(x, z, 9);
  for (const [x, z, r] of [...world.QUIET, ...world.STILL]) hold(x, z, Math.min(r, 40));
  for (const q of [...world.ROCKS, ...world.LOGS]) hold(q[0], q[1], (q[2] || 1) + 1);
  for (const [x, z] of world.ROLLERS ?? []) hold(x, z, 9);
  for (const s of world.SKINNIES) for (const u of [0, 0.5, 1]) hold(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, 9);
  for (const m of [...world.PUDDLES, ...world.BERM_SPOTS, ...world.ROLL_SPOTS, ...world.DIGS, ...world.MUD, ...PATCHES, ...BRASS]) hold(m.x, m.z, 5);
  for (const b of world.BOGS) hold(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 3);
  for (const f of world.FLOORS) hold(f.x, f.z, (f.r ?? Math.hypot(f.hw, f.hd)) + 3);
  for (const g of world.GRINDS) for (const p of g.pts) hold(p[0], p[2], 4);
  const free = (x, z) => !(held.get(key(Math.floor(x / SQ), Math.floor(z / SQ))) ?? []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2]);
  const woods = new Map(); for (const [x, z] of world.TREES) { const k = key(Math.floor(x / 4), Math.floor(z / 4)); woods.set(k, (woods.get(k) ?? 0) + 1); }
  const cells = new Map(), look = (x, z) => {                          // the ground at a 2 m square: its height, or null where nothing may stand
    const i = Math.round(x / 2), j = Math.round(z / 2), k = key(i, j); if (cells.has(k)) return cells.get(k);
    x = i * 2; z = j * 2; let y = null;
    if (Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 15 && !['water', 'ice', 'road'].includes(world.surfaceAt(x, z)) && free(x, z) && !onRun(x, z) && !world.capAt(x, z)) { const [d, p, n] = world.nearestPath(x, z); if (d - world.halfAt(p, n) > 3 && !solid(x, z)) y = world.height(x, z, false); }
    cells.set(k, y); return y;
  };
  function solid(x, z) { const hit = world.blocked(x, z, 0, undefined, 1.2); return hit && !world.TREES.some(t => Math.abs(t[0] - x) < 3 && Math.abs(t[1] - z) < 3); }
  const dots = Object.fromEntries(KEYS.map(k => [k, KINDS[k].boxes.map(([u0, u1, v0, v1]) => { const out = []; for (let u = u0; u <= u1 + 0.1; u += (u1 - u0) / Math.ceil((u1 - u0) / 3)) for (let v = v0; v <= v1 + 0.1; v += (v1 - v0) / Math.ceil((v1 - v0) / 3)) out.push([u, v]); return out; })]));
  const herds = HERDS.filter(h => h.kind === 'horse'), kept = [], tried = [];
  function search(kind) {
    const best = [];
    for (const h of herds) for (let r = 34; r <= 130; r += 8) for (let b = 0; b < 6.28; b += 8 / r) for (let q = 0; q < 16; q++) for (const mirror of [false, true]) {
      if (kind === 'tower' && mirror) continue;
      const a = q * Math.PI / 8, p = { kind, x: Math.round(h.x + Math.sin(b) * r), z: Math.round(h.z + Math.cos(b) * r), a: Math.round(a * 1000) / 1000, mirror }, F = frameOf(p), K = KINDS[kind];
      if (tried.some(t => Math.hypot(t.x - p.x, t.z - p.z) < (t.kept ? 260 : 25))) continue;
      const y0 = look(...F.at(...K.decks[0])), ys = look(...F.at(...K.start)); if (y0 === null || ys === null || Math.abs(y0 - ys) > 0.55) continue;
      let bad = 0, trees = 0;
      for (let n = 0; n < dots[kind].length && bad < 1e8; n++) for (const [u, v] of dots[kind][n]) { const [x, z] = F.at(u, v), y = look(x, z); if (y === null || Math.abs(y - y0) > (n ? 2.4 : 1.5)) { bad = 1e9; break; } bad += Math.abs(y - y0); trees += woods.get(key(Math.floor(x / 4), Math.floor(z / 4))) ?? 0; }
      if (bad > 1e8 || trees > 60) continue;
      best.push({ p, h, trees, r, score: bad / dots[kind].flat().length * 6 + trees * 0.12 + Math.abs(r - 55) / 30 });
    }
    best.sort((a, b) => a.score - b.score);
    for (let n = 0; n < 6 && best.length; n++) {
      const { p, h, trees, r } = best[0]; COURSES.length = 0;
      const [c] = layHorsePlaces(world, [p]), got = climb(c, world); p.kept = got.ok; tried.push(p);
      console.log(`${process.env.MAP}: ${kind} at ${p.x}, ${p.z}, ${r} m from the ${h.name}s, ${trees} trees: ${got.ok ? `ridden up in ${got.t.toFixed(0)} s` : `not ridden up, ${got.why} at ${got.deck}`}`);
      if (got.ok) { kept.push(p); return true; }
      for (let i = best.length - 1; i >= 0; i--) if (Math.hypot(best[i].p.x - p.x, best[i].p.z - p.z) < 25) best.splice(i, 1);
    }
    console.log(`${process.env.MAP}: no ground for the ${kind}`); return false;
  }
  const turn = +(process.env.TURN ?? 0), want = process.env.MAP === 'fourwinds' ? 3 : herds.length > 2 ? 2 : 1, order = [0, 1, 2].map(i => KEYS[(turn + i) % 3]);
  for (const k of process.env.MAP === 'fourwinds' ? KEYS : order) if (kept.length < want) search(k);
  console.log(`${process.env.MAP}: ${herds.length} fields of horses`); console.log(JSON.stringify(kept));
}

// The land as main.js lays it, to the last thing before the horses' places.
async function land() {
  const from = name => import(`../src/${name}.js`), world = await from('world'), venues = await from('venues'), { CAMPSITES } = await from('camp'), { layLand } = await import('./golfland.mjs'), { golfKeep, paintKeep, bigKeep } = await from('golfkeep');
  const P = await from('paintball'), { biomeAt } = await from('biomes'), { findHerds, herdsKeepOff } = await from('herds');
  (await from('flora')).layUndergrowth(); await layLand(CAMPSITES);
  const HERDS = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
  venues.layGolf(golfKeep()); (await from('viewpoints')).openViews(golfKeep()); P.layField(paintKeep(HERDS));
  const LAIRS = HERDS.LAIRS = (await from('legends')).layLegends(world, biomeAt, [...golfKeep(), ...HERDS.map(h => [h.x, h.z, 40]), ...(P.PAINT ? [[P.PAINT.x, P.PAINT.z, 40]] : [])]);
  (await from('fills')).layFills(); P.layBig(bigKeep(HERDS, LAIRS)); (await from('crossings')).layCrossings(null); (await from('drawbridges')).layDraws(); (await from('liftlines')).fitLifts(); world.sprintsOffLifts();
  (await from('railbike')).layRailbike(world); (await from('metro')).layMetro(); (await from('machines')).layMachines(); (await from('towns')).layTowns({ clock: true }); (await from('mainstreet')).layMainStreet(); world.layTowers();
  (await from('sinkwater')).sinkWaters(); (await from('cozyPlots')).layCozy(); (await from('swoops')).laySwoops(); (await from('treespot')).layTree(); (await from('clearance')).clearThings(LAIRS); (await from('floors')).layFloors();
  (await from('bogland')).layBogs(); (await from('forage')).layForage(); (await from('secrets')).layRing(); (await from('brass')).layBrass(); (await from('sightlines')).clearSights(process.env.MAP);
  (await from('grindspots')).layGrinds(bigKeep(HERDS, LAIRS)); (await from('pistes')).cutRuns(world);
  return HERDS;
}
