// Finds where a town's board (src/bounties.js) can stand, on the land as it is once all else is laid: MAP=dropout NEAR=-140,145,90 node tools/bountyspots.mjs. Level, dry, clear of everything, just off a street, facing it. Picked from by hand.
import { wholeLand } from './wholeland.mjs';
await wholeLand({ but: ['layBoards'] });
const world = await import('../src/world.js'), { clear, locals } = await import('../src/locals.js'), { BUILDINGS, WORKSHOPS, STASHES } = world;
const [cx, cz, R] = process.env.NEAR.split(',').map(Number), got = [];
const keep = [...WORKSHOPS.flatMap(w => [[...(w.keeper ?? [w.x, w.z]), 5], [...(w.door ?? [w.x, w.z]), 4]]), ...STASHES.map(s => [s.x, s.z, 4]), ...world.SIGHTS.map(s => [s.x, s.z, 5]), ...locals().map(a => [a.x, a.z, 5]), ...[world.STORE, world.BAR, world.POST].filter(Boolean).flatMap(p => [[p.x, p.z, 5], ...(p.door ? [[...p.door, 4]] : [])])];
for (let x = cx - R; x <= cx + R; x += 2) for (let z = cz - R; z <= cz + R; z += 2) {
  if (!clear(x, z, 1.6, 0.45) || keep.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2])) continue;
  const [d, p, i] = world.nearestPath(x, z), edge = d - (p ? world.halfAt(p, i) : 0); if (!p || edge < 1.2 || edge > 7) continue;
  let best = 1e9, px = 0, pz = 0; for (let j = 0; j + 3 < p.pts.length; j += 2) { const a = p.pts[j], b = p.pts[j + 1], ex = p.pts[j + 2] - a, ez = p.pts[j + 3] - b, t = Math.max(0, Math.min(1, ((x - a) * ex + (z - b) * ez) / (ex * ex + ez * ez || 1))), q = Math.hypot(a + ex * t - x, b + ez * t - z); if (q < best) { best = q; px = a + ex * t; pz = b + ez * t; } }
  const a = Math.atan2(px - x, pz - z), s = Math.sin(a), c = Math.cos(a); if (![[1.3, 0], [-1.3, 0], [0, 2.6], [1.2, 2], [-1.2, 2]].every(([u, v]) => { const X = x + c * u + s * v, Z = z - s * u + c * v; return !world.blocked(X, Z) && Math.abs(world.height(X, Z) - world.height(x, z)) < 0.6; })) continue;
  got.push([Math.hypot(x - cx, z - cz) * 0.05 + edge * 0.3 - p.half * 0.8, x, z, a, `${p.name ?? p.surface} edge ${edge.toFixed(1)}, on ${world.surfaceAt(x, z)}, ${Math.min(...BUILDINGS.map(b => Math.hypot(b.x - x, b.z - z))).toFixed(0)} m from a building`]);
}
const out = []; for (const g of got.sort((a, b) => a[0] - b[0])) if (out.length < 6 && out.every(o => Math.hypot(o[1] - g[1], o[2] - g[2]) > 12)) out.push(g);
for (const g of out) console.log(`[${g[1]}, ${g[2]}, ${g[3].toFixed(2)}]`, g[4]);
