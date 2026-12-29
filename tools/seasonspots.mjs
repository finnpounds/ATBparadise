// Finds where the season puddles (src/seasonPuddles.js) can lie: MAP=tutorial node tools/seasonspots.mjs prints three for the island, far from each other. A flat, open, grassy spot beside a named trail, with nothing placed on it.
import { land } from './lastland.mjs';
await land(); const world = await import('../src/world.js'), hikes = await import('../src/hikes.js'), { SIZE } = await import('../src/seasonPuddles.js'), id = process.env.MAP;
(await import('../src/horsecourse.js')).layHorsePlaces(world); hikes.layHikes(world); const boxes = (await import('../src/boxspots.js')).layBoxes(); (await import('../src/hobbyTowns.js')).layHobbyTowns(world);
const R = SIZE.a + 0.6, keep = [...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.SIGHTS, ...world.WORKSHOPS, ...boxes, ...hikes.HIKES.flatMap(h => h.pts)].map(p => Array.isArray(p) ? p : [p.x, p.z]).filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
const near = (L, x, z, r) => L.some(p => Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r && Math.hypot(p[0] - x, p[1] - z) < r), got = [], r1 = v => Math.round(v * 10) / 10;
for (const p of world.PATHS) if (p.name && !/Runway$|Cloud Walk/.test(p.name) && !p.bridge && !p.gap) for (let i = 2; i < p.pts.length - 2; i += 2) for (const side of [1, -1]) {
  const [x0, z0, x1, z1] = p.pts.slice(i, i + 4), l = Math.hypot(x1 - x0, z1 - z0) || 1, d = world.halfAt(p, i / 2) + R + 1.2, x = x0 + side * (z1 - z0) / l * d, z = z0 - side * (x1 - x0) / l * d; if (Math.hypot(x, z) < 1) continue;
  const [e, q, n] = world.nearestPath(x, z); if (!q || e - world.halfAt(q, n) < R || world.surfaceAt(x, z) !== 'grass') continue;
  let lo = 1e9, hi = -1e9, bad = false; for (let a = 0; a < 12 && !bad; a++) for (const k of [0, 0.5, 1]) { const X = x + k * R * Math.sin(a * 0.524), Z = z + k * R * Math.cos(a * 0.524), y = world.height(X, Z); lo = Math.min(lo, y); hi = Math.max(hi, y); if (world.blocked(X, Z) || world.surfaceAt(X, Z) !== 'grass') bad = true; }
  if (bad || hi - lo > 0.35 || near(world.TREES, x, z, R + 1.5) || near(world.ROCKS.map(o => Array.isArray(o) ? o : [o.x, o.z]), x, z, R + 0.8) || near(keep, x, z, 9)) continue;
  got.push([hi - lo - Math.min(6, world.TREES.filter(t => Math.hypot(t[0] - x, t[1] - z) < 22).length) * 0.05, r1(x), r1(z), p.name]);       // some trees about it, for its picture
}
const best = []; let apart = 0.5 * world.HALF; got.sort((a, b) => a[0] - b[0]); while (best.length < 3 && apart > 60) { best.length = 0; for (const q of got) if (best.length < 3 && best.every(b => Math.hypot(b[1] - q[1], b[2] - q[2]) > apart)) best.push(q); apart *= 0.85; }
console.log(`  ${id}: [${best.map(q => `[${q[1]}, ${q[2]}]`).join(', ')}],     // ${best.map(q => q[3]).join('; ')}  (${got.length})`);
