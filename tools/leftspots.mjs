// Finds where what people left could be (src/leftThings.js): MAP=redwood node tools/leftspots.mjs. Prints the best few of each kind for one island, on the land as it is when everything else is laid; the picks are copied by hand
// into AT there, so nothing is looked for while the game loads. A bench wants a long view and not much company; a boot a fence beside a trail; a doorway a level bit of ground back in the trees that you can see from the trail.
const from = name => import(`../src/${name}.js`);

// Whether nothing is within r of a place: every trail, footpath, building, rock, tree, find, camp, green and person there is.
export async function emptyGround() {
  const world = await from('world'), venues = await from('venues'), { MAP_ID } = await from('maps'), { HIKES } = await from('hikes'), { SHORT, SPURS } = await from('ways'), { HUBS, WOODS } = await from('hangouts'), { CAMPSITES } = await from('camp'), { PEOPLE } = await from('people'), { golfKeep, paintKeep } = await from('golfkeep'), { SIDES } = await from('year/sidelist'), { CAMPS } = await from('campspots'), { OLD } = await from('oldline'), { built } = await from('clearance'), { ART } = await from('art');
  const xz = o => Array.isArray(o) ? [o[0], o[1]] : [o.x, o.z], trod = [...HIKES, ...SHORT, ...SPURS].flatMap(h => h.pts.slice(1).flatMap((q, i) => { const p = h.pts[i], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])); return Array.from({ length: n + 1 }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }));
  const things = [...world.STASHES, ...world.DROP_SPOTS, ...world.PLATES, ...world.CAPS].map(xz), sights = [...world.SIGHTS, ...world.WORKSHOPS, ...HUBS, ...WOODS, ...CAMPSITES, ...PEOPLE].filter(o => Number.isFinite(o.x)).map(xz), greens = [...golfKeep(), ...paintKeep([])].filter(g => Number.isFinite(g?.[0]));
  const told = []; for (const s of SIDES[MAP_ID] ?? []) for (const q of [s.at, s.end, s.ice, s.home, s.pen, s.loose, s.pole, ...(s.spots ?? [])]) if (q) told.push([q[0], q[1], 30]);
  const art = ART.all.flatMap(o => [[o.x, o.z, o.K.r + 9], ...(o.on ?? []).map(q => [q[0], q[1], 3]), ...[o.bench, o.plate].filter(Boolean).map(q => [q.x, q.z, 3])]);
  if (MAP_ID === 'tutorial') told.push([-108, 95, 30], [-114, 101, 30], [-283, -36, 45], [-98, 277, 40]);
  const near = (list, x, z, r) => list.some(q => Math.hypot(q[0] - x, q[1] - z) < r + (q[2] ?? 0)), boxes = built();
  return { world, MAP_ID, why(x, z, r, { alone = 0, trees = true, solid = true } = {}) {
    const [d, p] = world.nearestPath(x, z); if (d < p.half + r + 0.4) return p.name || 'a trail';
    for (let a = 0; a < 8; a++) { const X = x + Math.sin(a * Math.PI / 4) * r, Z = z + Math.cos(a * Math.PI / 4) * r; if (['water', 'ice', 'road'].includes(world.surfaceAt(X, Z))) return 'water or road'; if (world.onFloor(X, Z)) return 'a floor'; }
    if (solid && world.solidsBy(x, z, r + 0.4).length) return 'something solid'; if (near(trod, x, z, r + 0.9)) return 'a footpath'; if (near(things, x, z, r + 1.2)) return 'a find'; if (near(sights, x, z, r + 6 + alone)) return 'a sight or people'; if (near(greens, x, z, r + 1)) return 'a green'; if (near(told, x, z, 0)) return 'the story'; if (near(art, x, z, r)) return 'a sculpture';
    if (world.BUILDINGS.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.w, b.d) / 2 + r + 1.5 + alone)) return 'a building'; if (world.ROCKS.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + 0.3)) return 'a rock'; if (trees && world.TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < r + 0.7)) return 'a tree';
    if (boxes.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.hw, b.hd) + r + 0.5)) return 'a building'; if (world.GRINDS.some(g => { const [x0, z0] = g.a ?? [g.x, g.z], [x1, z1] = g.b ?? [x0, z0], t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2 || 1))); return Math.hypot(x - x0 - (x1 - x0) * t, z - z0 - (z1 - z0) * t) < r + 1.5; })) return 'a rail'; return null;
  } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { wholeLand } = await import('./wholeland.mjs'); await wholeLand({ but: ['layLeft('] });
  const { world, MAP_ID, why } = await emptyGround(), bare = (x, z) => world.height(x, z, false), TAU = Math.PI * 2; world.feetAt(null);
  const cell = 12, grid = new Map(); for (const t of world.TREES) { const k = `${Math.floor(t[0] / cell)},${Math.floor(t[1] / cell)}`; (grid.get(k) ?? grid.set(k, []).get(k)).push(t); }
  const woods = (x, z, r) => { let n = 0; for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) for (const t of grid.get(`${i},${j}`) ?? []) if (Math.hypot(t[0] - x, t[1] - z) < r) n++; return n; };
  const slope = (x, z, r) => { const h = [0, 1, 2, 3, 4, 5, 6, 7].map(a => bare(x + Math.sin(a * TAU / 8) * r, z + Math.cos(a * TAU / 8) * r)); return Math.max(...h) - Math.min(...h); };
  // How far you see from sitting there: along 5 lines in a 50 degree fan, how low the land lies, what trees stand close, how much of it is the sea.
  const view = (x, z, a) => { const y = bare(x, z) + 1.25; let s = 0, sea = 0; for (const da of [-0.42, -0.2, 0, 0.2, 0.42]) { const sn = Math.sin(a + da), cs = Math.cos(a + da); let up = -1, seen = 0; for (let d = 5; d < 700; d *= 1.22) { const X = x + sn * d, Z = z + cs * d, h = Math.max(0, bare(X, Z)), e = (h - y) / d; if (e >= up) { up = e; seen = d; if (h < 0.3 && d > 40) sea++; } if (d < 60 && woods(X, Z, 1.6 + d * 0.05)) { s -= d < 25 ? 1.2 : 0.5; } } s += Math.min(1, seen / 400) - Math.max(0, up) * 6; } return { s: s + Math.min(sea, 12) * 0.12 + Math.min(1, (y - 1) / 60), sea }; };
  const found = { bench: [], boot: [], door: [], board: [] };
  for (const p of world.PATHS) { if (p.gap || p.bridge) continue; let gone = 0;
    for (let i = 0; i + 3 < p.pts.length; i += 2) { const x0 = p.pts[i], z0 = p.pts[i + 1], dx = p.pts[i + 2] - x0, dz = p.pts[i + 3] - z0, L = Math.hypot(dx, dz) || 1; gone += L; if (gone < 9) continue; gone = 0;
      for (const side of [-1, 1]) { const nx = dz / L * side, nz = -dx / L * side, at = o => [x0 + nx * (p.half + o), z0 + nz * (p.half + o)], along = Math.atan2(dx, dz);
        { const [x, z] = at(2.6); if (slope(x, z, 0.9) < 0.42 && !why(x, z, 1.05, { alone: 25 })) { let best = null; for (let k = 0; k < 16; k++) { const a = k * TAU / 16, out = Math.sin(a) * nx + Math.cos(a) * nz; if (out < 0.2) continue; const v = view(x, z, a); if (!best || v.s > best.s) best = { ...v, a }; } if (best) found.bench.push({ s: best.s, sea: best.sea, x, z, a: best.a, by: p.name }); } }
        { const [x, z] = at(1.9), g = world.surfaceAt(x, z); if (g !== 'rock' && slope(x, z, 1.6) < 0.7 && [-1.9, 0, 1.9].every(o => !why(x + Math.sin(along) * o, z + Math.cos(along) * o, 0.35, { alone: 15 }))) { const v = view(x, z, Math.atan2(nx, nz)); found.boot.push({ s: v.s * 0.5 - slope(x, z, 1.6) - woods(x, z, 7) * 0.4, x, z, a: Math.atan2(-nx, -nz), by: p.name }); } }
        for (const o of [11, 16]) { const [x, z] = at(o), s = slope(x, z, 3); if (s < 0.9 && !why(x, z, 3.4, { alone: 30 }) && world.surfaceAt(x, z) !== 'rock') { const n = woods(x, z, 22), clear = [0.2, 0.4, 0.6, 0.8].every(t => !woods(x - nx * o * t, z - nz * o * t, 1.4)); found.door.push({ s: Math.min(n, 14) * 0.15 - s * 1.5 + (clear ? 1.5 : 0) + (n > 3 ? 0.5 : 0), x, z, a: Math.atan2(-nx, -nz), by: p.name }); } }
        { const [x, z] = at(4.5), s = slope(x, z, 1.4); if (s < 0.3 && !why(x, z, 1.5, { alone: 20 })) { const n = woods(x, z, 12); found.board.push({ s: Math.min(n, 5) * 0.3 - s * 3 + view(x, z, Math.atan2(nx, nz)).s * 0.2, x, z, a: Math.atan2(-nx, -nz), by: p.name }); } }
      } } }
  console.log(`== ${MAP_ID}`); for (const [k, L] of Object.entries(found)) { L.sort((a, b) => b.s - a.s); const out = []; for (const q of L) if (out.length < 5 && out.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 90)) out.push(q); console.log(`${k} (${L.length}): ${out.map(q => `[${q.x.toFixed(1)}, ${q.z.toFixed(1)}, ${q.a.toFixed(2)}] ${q.s.toFixed(1)}${q.sea ? ` sea ${q.sea}` : ''} ${q.by ?? ''}`).join(' | ')}`); }
}
