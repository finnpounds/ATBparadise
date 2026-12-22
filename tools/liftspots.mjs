// Where each lift's stations ought to stand (Finn, 2026-12-22: "take a look at any area with a gondola or something like that and just
// make sure. It's on a flat section that actually makes sense"): beside a trail, on ground that is already near level with it, not cut
// into a hillside, clear of everything there is. `MAP=fourwinds node tools/liftspots.mjs` (a minute or two) prints the map's lines for
// LIFT_MOVES in world.js, and how much ground each station moves before and after.
import * as world from '../src/world.js';
import { CAMPSITES } from '../src/camp.js';
import { layLand } from './golfland.mjs';
import * as venues from '../src/venues.js';
import { golfKeep, paintKeep, bigKeep } from '../src/golfkeep.js';
import { openViews } from '../src/viewpoints.js';
import { layField, layBig, PAINT, FIELDS } from '../src/paintball.js';
import { layLegends } from '../src/legends.js';
import { layFills } from '../src/fills.js';
import { findHerds, herdsKeepOff } from '../src/herds.js';
import { biomeAt } from '../src/biomes.js';
import { MAP_ID } from '../src/maps.js';

await layLand(CAMPSITES);
const HERDS = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
venues.layGolf(golfKeep()); openViews(golfKeep()); layField(paintKeep(HERDS));
const LAIRS = layLegends(world, biomeAt, [...golfKeep(), ...HERDS.map(h => [h.x, h.z, 40]), ...(PAINT ? [[PAINT.x, PAINT.z, 40]] : [])]);
layFills(); layBig(bigKeep(HERDS, LAIRS));

const lifts = [...world.LIFTS]; world.LIFTS.length = 0;       // (the lists of what to keep off leave the lifts themselves out)
const list = bigKeep(HERDS, LAIRS); world.LIFTS.push(...lifts);
const keep = [...list.map(([x, z, r]) => [x, z, r * 0.5 + 9]), ...world.FLOW.map(f => [f.x, f.z, 75]), ...world.BUILDINGS.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 10]),
  ...FIELDS.map(f => [f.x, f.z, 75]), ...world.JUMPS.map(j => [j[0], j[1], 13]),
  ...['DIGS', 'BERM_SPOTS', 'ROLL_SPOTS', 'MUD', 'DEADFALL'].flatMap(k => world[k].map(d => [d.x ?? d.p?.[0] ?? d[0], d.z ?? d.p?.[1] ?? d[1], 24]))].filter(k => k.every(Number.isFinite));
const near = new Map(), K = 50, cellOf = v => Math.floor(v / K);
for (const k of keep) for (let i = cellOf(k[0] - k[2]); i <= cellOf(k[0] + k[2]); i++) for (let j = cellOf(k[1] - k[2]); j <= cellOf(k[1] + k[2]); j++) { const c = i + ',' + j; near.has(c) ? near.get(c).push(k) : near.set(c, [k]); }
const clear = (x, z) => !near.get(cellOf(x) + ',' + cellOf(z))?.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] ** 2);
const N = world.landUnder, FAR = 45;                          // (metres moved that weigh as much as about 0.7 m of cut)
const REACH = +(process.env.REACH || 130), ONLY = process.env.LIFT;   // how far a station may move; one lift alone

// What a station at (x, z) facing (ux, uz) asks of the ground: metres cut or filled at most under its deck (e) and 7 m round it (ring), how
// steep its trail is there, and how the trail lies by it. Null where it can't stand.
const taken = new Map(lifts.map(l => [l, l.stops.map(s => [s.x, s.z])]));   // each lift's stations, the new ones once they are picked
function ground(l, x, z, ux, uz, strict = true) {
  const [a, b] = world.LIFT_LOOK[world.liftKind(l)].pad, P = (u, v) => [x + ux * u + uz * v, z + uz * u - ux * v];
  const [d, p, i] = world.nearestPath(x, z, q => !q.link);
  if (!p) return null;
  const px = p.pts[i], pz = p.pts[i + 1], y = N(px, pz);
  let e = 0, ring = 0, over = Infinity;
  for (let u = -b - 7; u <= b + 7; u += 2.5) for (let v = -a - 7; v <= a + 7; v += 2.5) {
    const [qx, qz] = P(u, v), out = Math.hypot(Math.max(0, Math.abs(u) - b), Math.max(0, Math.abs(v) - a));
    if (strict && out < 5 && world.surfaceAt(qx, qz) === 'water') return null;
    const g = Math.abs(N(qx, qz) - y);
    if (out < 2) e = Math.max(e, g); else if (out < 7.5) ring = Math.max(ring, g);
    if (out === 0) { const [dd, pp] = world.nearestPath(qx, qz); over = Math.min(over, dd - pp.half); }
  }
  const pts = p.pts, j = Math.max(0, i - 4), k = Math.min(pts.length - 2, i + 4), run = Math.hypot(pts[k] - pts[j], pts[k + 1] - pts[j + 1]) || 1;
  const grade = Math.abs(N(pts[k], pts[k + 1]) - N(pts[j], pts[j + 1])) / run;
  if (strict && (over < 0.3 || over > 6 || p.bridge)) return null;
  return { e, ring, grade, over, y, path: p.name || p.surface, cost: Math.max(0, e - 0.4) * 1.4 + ring * 0.5 + grade * 8 + (over < 0 ? 3 : over > 6 ? 0.6 + (over - 6) * 0.1 : 0) };
}
const say = g => g ? `cut or fill ${g.e.toFixed(1)}, round it ${g.ring.toFixed(1)}, trail ${(g.grade * 100).toFixed(0)}%, ${g.over.toFixed(1)} m off ${g.path}` : 'nowhere';
const lines = [];
for (const l of lifts) {
  if (world.liftKind(l) === 'cable' || ONLY && !new RegExp(ONLY).test(l.name)) continue;
  const S = Object.fromEntries(l.stops.map(s => [s.at, s])), climb = N(S.to.x, S.to.z) - N(S.from.x, S.from.z);
  // The trails that start at the top (where the generator put it) should still start at the top.
  const top0 = (l.was ?? l).to;
  const starts = world.PATHS.filter(p => p.name && (p.surface === 'dirt' || p.surface === 'rock') && Math.hypot(p.pts[0] - top0[0], p.pts[1] - top0[1]) < 45);
  const lost = t => starts.reduce((n, p) => n + Math.max(0, Math.hypot(p.pts[0] - t.x, p.pts[1] - t.z) - 36) / 6, 0);
  // Places for an end: by every trail within 130 m, either side.
  const places = (s, other) => {
    const out = [], h = Math.hypot(other.x - s.x, other.z - s.z), hx = (other.x - s.x) / h, hz = (other.z - s.z) / h, now = ground(l, s.x, s.z, hx, hz, false);
    if (now) out.push({ x: s.x, z: s.z, g: now, cost: now.cost, stay: true });   // (where it is now, always tried)
    for (const p of world.PATHS) {
      if (p.link || p.bridge) continue;
      const pts = p.pts; let last = -9, run = 0;
      for (let i = 2; i < pts.length - 2; i += 2) {
        const dx = pts[i] - pts[i - 2], dz = pts[i + 1] - pts[i - 1], q = Math.hypot(dx, dz) || 1; run += q;
        if (run - last < 4 || Math.hypot(pts[i] - s.x, pts[i + 1] - s.z) > REACH + 15) continue;
        last = run;
        for (const side of [1, -1]) for (let o = p.half + 5; o < p.half + 14; o += 1.5) {
          const x = pts[i] + dz / q * o * side, z = pts[i + 1] - dx / q * o * side, moved = Math.hypot(x - s.x, z - s.z);
          if (moved > REACH || !clear(x, z) || Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 30) continue;
          if (lifts.some(m => m !== l && taken.get(m).some(t => Math.hypot(t[0] - x, t[1] - z) < 26))) continue;
          const g = ground(l, x, z, hx, hz);
          if (g) out.push({ x, z, g, cost: g.cost + moved / FAR + (s === S.to ? lost({ x, z }) : 0) });
        }
      }
    }
    const best = [];
    for (const c of out.sort((a, b) => a.cost - b.cost)) if (c.stay || best.length < 14 && !best.some(b => Math.hypot(b.x - c.x, b.z - c.z) < 7)) best.push(c);
    return best;
  };
  // Metres of line running along over a trail, where no tower could stand.
  const along = (f, ux, uz, len) => { let run = 0, sum = 0; for (let m = 16; m < len - 16; m += 4) { const [d, p] = world.nearestPath(f.x + ux * m, f.z + uz * m); run = d < p.half + 1.5 ? run + 4 : 0; if (run > 16) sum += 4; } return sum; };
  const mids = !!l.mid; let best = null;
  for (const f of places(S.from, S.to)) for (const t of places(S.to, S.from)) {
    const len = Math.hypot(t.x - f.x, t.z - f.z), ux = (t.x - f.x) / len, uz = (t.z - f.z) / len, up = N(t.x, t.z) - N(f.x, f.z);
    if (up < climb * 0.72 || len < l.len * 0.62) continue;
    const gf = ground(l, f.x, f.z, ux, uz, !f.stay), gt = ground(l, t.x, t.z, ux, uz, !t.stay);
    if (!gf || !gt) continue;
    let cost = gf.cost + gt.cost + Math.hypot(f.x - S.from.x, f.z - S.from.z) / FAR + Math.hypot(t.x - S.to.x, t.z - S.to.z) / FAR + lost(t) + Math.max(0, 1 - up / climb) * 4, m = null;
    if (best && cost > best.cost) continue;
    cost += along(f, ux, uz, len) / 8 + (f.stay && !clear(f.x, f.z) ? 6 : 0) + (t.stay && !clear(t.x, t.z) ? 6 : 0);
    if (mids) {
      for (let r = 0.3; r <= 0.72; r += 3 / len) {
        const x = f.x + ux * len * r, z = f.z + uz * len * r, [d, p] = world.nearestPath(x, z);
        if (d - p.half > 14 || !clear(x, z) || N(t.x, t.z) - N(x, z) < 26) continue;
        const g = ground(l, x, z, ux, uz, false);
        if (g) g.cost += Math.hypot(x - S.mid.x, z - S.mid.z) / FAR / 2;
        if (g && (!m || g.cost < m.g.cost)) m = { x, z, g };
      }
      cost += m ? m.g.cost * 0.8 : 5;
    }
    if (!best || cost < best.cost) best = { cost, f: { ...f, g: gf }, t: { ...t, g: gt }, m, up, len };
  }
  const h = ground(l, S.from.x, S.from.z, l.ux, l.uz, false), t = ground(l, S.to.x, S.to.z, l.ux, l.uz, false), m = S.mid && ground(l, S.mid.x, S.mid.z, l.ux, l.uz, false);
  console.log(`${l.name}: up ${climb.toFixed(0)} m, now ${best?.up.toFixed(0)}`);
  for (const [at, was, now, s] of [['bottom', h, best?.f, S.from], ['middle', m, best?.m, S.mid], ['top', t, best?.t, S.to]]) if (was || now) console.log(`  ${at}: ${say(was)}\n     -> ${now ? `${Math.hypot(now.x - (s?.x ?? 0), now.z - (s?.z ?? 0)).toFixed(0)} m away: ${say(now.g)}` : 'none'}`);
  if (!best) continue;
  taken.set(l, [best.f, best.t, ...(best.m ? [best.m] : [])].map(q => [q.x, q.z]));
  const r = q => [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10];
  if (!best.f.stay || !best.t.stay || mids) lines.push(`    '${l.name}': { from: ${JSON.stringify(r(best.f))}, to: ${JSON.stringify(r(best.t))}${mids ? `, mid: ${best.m && best.m.g.cost < 7 ? JSON.stringify(r(best.m)) : null}` : ''} },`);
}
console.log(`  ${MAP_ID}: {\n${lines.join('\n')}\n  },`);
