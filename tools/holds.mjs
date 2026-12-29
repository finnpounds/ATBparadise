// What a path laid late keeps off (tools/hikespots.mjs, tools/wayspots.mjs): everything placed, by 16 m square, on the land lastland.mjs has laid.
import { bigKeep } from '../src/golfkeep.js';
import { COURSES } from '../src/horsecourse.js';
import { PATCHES } from '../src/forage.js';
import { BRASS } from '../src/brass.js';
import { TOP_WAYS } from '../src/toproadspots.js';
import { plateauWays } from '../src/plateaus.js';
import { MAP_ID } from '../src/maps.js';
export async function holds(world, HERDS) {
  const SQ = 16, held = new Map(), hold = (x, z, r) => { if (Number.isFinite(x + z + r)) for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) { const k = i * 65536 + j; held.has(k) ? held.get(k).push([x, z, r]) : held.set(k, [[x, z, r]]); } };
  for (const [x, z, r] of bigKeep([], HERDS.LAIRS)) hold(x, z, r > 30 ? r * 0.8 : Math.min(r, 10));
  for (const h of HERDS) for (const [x, z] of h.animals) hold(x, z, 6);
  for (const c of world.CROSSINGS) for (let u = 0; u <= c.len; u += 3) hold(c.a[0] + Math.sin(c.heading) * u, c.a[1] + Math.cos(c.heading) * u, c.w / 2 + 3);   // (a gap's bridge, also one that is still down: mended, it hangs over whatever ran below)
  { const D = await import('../src/sheepdog.js'); if (D.FIELD) hold(...D.toWorld(0, D.DEEP / 2), D.HALF + 12); }   // (and the sheepdog trials' field)
  for (const [x, z, r] of [...world.QUIET, ...world.STILL]) hold(x, z, Math.min(r, 40));
  for (const [x, z, r] of world.ROCKS) hold(x, z, r + 1); for (const q of world.LOGS) hold(q[0], q[1], (q[2] || 1) + 1.5);
  for (const [x, z] of world.ROLLERS ?? []) hold(x, z, 7);
  for (const s of world.SKINNIES) for (const u of [0, 0.5, 1]) hold(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, 7);
  for (const m of [...world.PUDDLES, ...world.BERM_SPOTS, ...world.ROLL_SPOTS, ...world.DIGS, ...world.MUD, ...PATCHES, ...BRASS]) hold(m.x, m.z, 4);
  for (const b of world.BOGS) hold(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 2);
  for (const f of world.FLOORS) hold(f.x, f.z, (f.r ?? Math.hypot(f.hw, f.hd)) + 2.5);
  for (const g of world.GRINDS) for (const p of g.pts) hold(p[0], p[2], 3);
  for (const c of COURSES) hold(c.x, c.z, 40);
  for (const p of world.PLATES) hold(p.x, p.z, 4);
  for (const w of TOP_WAYS[MAP_ID] ? [...TOP_WAYS[MAP_ID], ...plateauWays()] : []) for (let i = 0; i < w.pts.length; i += 4) hold(w.pts[i], w.pts[i + 1], w.half + 7);      // (Topmount's roads, laid after the paths are)
  const free = (x, z) => !(held.get(Math.floor(x / SQ) * 65536 + Math.floor(z / SQ)) ?? []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2]);
  const trunks = new Map(); for (const [x, z] of world.TREES) { const k = Math.floor(x / 4) * 65536 + Math.floor(z / 4); trunks.has(k) ? trunks.get(k).push([x, z]) : trunks.set(k, [[x, z]]); }
  const byTree = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (trunks.get((Math.floor(x / 4) + i) * 65536 + Math.floor(z / 4) + j)?.some(t => Math.hypot(t[0] - x, t[1] - z) < r)) return true; return false; };
  const solid = (x, z) => world.blocked(x, z, 0, undefined, 1.1) && !byTree(x, z, 2.6);
  return { hold, free, byTree, solid, all: () => new Set([...held.values()].flat()) };
}
