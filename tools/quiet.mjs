// The quiet stretches: how far the named trails run with nothing on them or beside them (`MAP=fourwinds node tools/quiet.mjs [metres]`, under a
// minute). Rides every named path 5 m at a time over the finished map and prints each run of `metres` (200 as it comes: half a
// minute at 25 km/h) or more with nothing in it, and how much of the riding that is. What counts is what a rider would notice every
// time: something to look at or do near the trail, or a feature in the tread. What is found once and gone (stashes, caps, litter,
// drops) does not, nor do plates, mailboxes, other riders or the lie of the land.
import * as world from '../src/world.js';
import * as V from '../src/venues.js';
import { CAMPSITES } from '../src/camp.js';
import { HUBS, WOODS } from '../src/hangouts.js';
import { PEOPLE } from '../src/people.js';
import { locals } from '../src/locals.js';
import { launches } from '../src/boats.js';
import { holes } from '../src/swim.js';
import { falls } from '../src/falls.js';
import { golfKeep, paintKeep } from '../src/golfkeep.js';
import { layField, PAINT } from '../src/paintball.js';
import { openViews, VIEWS } from '../src/viewpoints.js';
import { MOTELS } from '../src/motels.js';
import { clubGround } from '../src/clubs.js';
import { findHerds, herdsKeepOff } from '../src/herds.js';
import { biomeAt } from '../src/biomes.js';
import { layLand } from './golfland.mjs';
import { layFills } from '../src/fills.js';
import { fileURLToPath } from 'url';

// Every thing there is, as [x, z, how near the trail it has to be to count, what it is].
export async function land({ fills = true } = {}) {
  await layLand(CAMPSITES); V.layGolf(golfKeep()); openViews(golfKeep());
  layField(paintKeep(findHerds(world, biomeAt, herdsKeepOff(V, CAMPSITES)))); if (fills) layFills();
}
export function things() {
  const out = [], xz = o => Array.isArray(o) ? o : [o.x, o.z], add = (list, r, what) => { for (const o of list) if (o) { const [x, z] = xz(o); if (Number.isFinite(x) && Number.isFinite(z)) out.push([x, z, r, typeof what === 'function' ? what(o) : what]); } };
  for (const b of world.BUILDINGS) out.push([b.x, b.z, 32 + Math.max(b.w, b.d) / 2, `building ${b.n || ''}`]);
  add(world.SIGHTS, 32, s => `sight ${s.n}`); add(VIEWS, 25, 'viewpoint'); add(world.SUMMITS, 20, 'summit');
  for (const c of V.COURSES) for (const h of c.holes) { out.push([...h.tee, 30, 'disc golf'], [...h.basket, 30, 'disc golf']); }
  add([V.RANGE, ...V.WILD_RANGES].filter(Boolean).map(r => r.mat), 30, 'range'); add([V.KENDAMA, V.STATION, V.MINIGOLF, ...V.TABLES], 32, 'venue');
  add(V.GOLF_SITES, 35, 'mini golf'); add(CAMPSITES, 30, 'camp'); add([...HUBS, ...WOODS], 30, 'fire'); add([...PEOPLE, ...locals()], 25, 'someone');
  add(launches(), 28, 'canoe'); add(holes(), 30, 'rope swing'); add(falls(), 40, 'falls'); add(MOTELS, 35, 'motel'); add([PAINT], 45, 'paintball');
  for (const [x, z] of clubGround()) out.push([x, z, 20, 'club']);
  add(world.SEGMENTS.flatMap(s => [s.pts.slice(0, 2), s.pts.slice(-2)]), 22, 'sprint gate');
  add([...world.GLIDERS, ...world.LOOP, ...world.FAR, world.HELIPAD], 32, 'halt or launch');
  add(world.LIFTS.flatMap(l => [l.from, l.to, ...(l.mid ? [l.mid] : [])]), 30, 'lift');
  for (const b of world.BRIDGES) for (let u = 0; u <= 1; u += 0.25) out.push([b.a[0] + (b.b[0] - b.a[0]) * u, b.a[1] + (b.b[1] - b.a[1]) * u, 14, 'bridge']);
  add(findHerds(world, biomeAt, herdsKeepOff(V, CAMPSITES)), 65, 'herd');
  // Features in the tread, or right beside it.
  add(world.JUMPS, 10, 'jump'); for (const b of world.BERMS) for (let i = 0; i < b.p.length; i += 4) out.push([b.p[i], b.p[i + 1], 7, 'berm']);
  add([...world.DIGS, ...world.BERM_SPOTS, ...world.ROLL_SPOTS], 8, 'dig'); add(world.DEADFALL, 6, 'deadfall'); add(world.LOGS, 4, 'log');
  for (const s of world.SKINNIES) out.push([...s.a, 5, 'skinny'], [...s.b, 5, 'skinny']);
  add(world.ROCKS.filter((r, i) => world.nearestPath(r[0], r[1])[0] < 1.5).filter((r, i, all) => all.filter(q => Math.hypot(q[0] - r[0], q[1] - r[1]) < 7).length >= 3), 6, 'rock garden');
  for (const f of world.FLOW) out.push([f.x, f.z, 60, 'flow zone']);
  return out;
}
// Every run of a named path with nothing in it: { p (the path), n (its name), from, to (metres along), len, pts, x, z (its middle) }; and the total ridden.
export function quiet(least = 200, all = things()) {
  const T = 80, squares = new Map(), key = (x, z) => Math.floor(x / T) * 4096 + Math.floor(z / T), runs = [];
  for (const t of all) { const k = key(t[0], t[1]); squares.has(k) ? squares.get(k).push(t) : squares.set(k, [t]); }
  const busy = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of squares.get(key(x + i * T, z + j * T)) || []) if (Math.hypot(t[0] - x, t[1] - z) < t[2]) return true; return false; };
  let total = 0;
  for (const p of world.PATHS) {
    if (!p.name) continue;
    let run = null, at = 0, next = 0;
    const end = () => { if (run && run.to - run.from >= least) { const [x, z] = run.pts[run.pts.length >> 1]; runs.push({ ...run, p, n: p.name, len: run.to - run.from, x, z }); } run = null; };
    for (let i = 0; i < p.pts.length - 2; i += 2) {
      const [ax, az, bx, bz] = p.pts.slice(i, i + 4), L = Math.hypot(bx - ax, bz - az);
      for (; next < at + L; next += 5) {
        const t = (next - at) / L, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        if (busy(x, z)) end(); else { run ??= { from: next, pts: [] }; run.to = next + 5; run.pts.push([x, z]); }
      }
      at += L;
    }
    end(); total += at;
  }
  return { runs: runs.sort((a, b) => b.len - a.len), total };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await land();
  const least = +process.argv[2] || 200, { runs, total } = quiet(least), sum = runs.reduce((n, r) => n + r.len, 0);
  for (const r of runs) console.log(`${String(Math.round(r.len)).padStart(5)} m  ${r.p.surface.padEnd(6)} ${r.n.padEnd(26)} ${Math.round(r.from)}-${Math.round(r.to)}  middle ${Math.round(r.x)}, ${Math.round(r.z)}  ${biomeAt(r.x, r.z)[0]?.n ?? ''}`);
  console.log(`${runs.length} quiet stretches of ${least} m or more, ${(sum / 1000).toFixed(1)} of ${(total / 1000).toFixed(1)} km (${Math.round(sum / total * 100)}%); the longest ${Math.round(runs[0]?.len ?? 0)} m`);
}
