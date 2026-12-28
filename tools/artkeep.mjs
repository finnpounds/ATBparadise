// Ground the sculptures keep off that tools/artspots.mjs can't see for itself: [x, z, metres], by island. What a story needs clear (its places, its side jobs, the ground kept for its scenes), and what is laid beside them.
import { existsSync } from 'node:fs';
const pts = [];
const walk = (v, r) => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { if (typeof v[0] === 'number' && typeof v[1] === 'number') pts.push([v[0], v[1], r]); else for (const q of v) walk(q, r); return; } if (typeof v.x === 'number' && typeof v.z === 'number') pts.push([v.x, v.z, r]); for (const q of Object.values(v)) walk(q, r); };
const BY = {
  highland: [[-683, 640, 28]], highflange: [[120, 235, 21], [22.5, -602, 13], [633, -90, 13]],                                                                              // the gardens: a glasshouse, a round one
  tutorial: [[-220, 115, 23], [123, 233, 17], [-108, 95, 16], [-114, 101, 16], [-283, -36, 11], [-124, 52, 11], [-100, 18, 11], [-352, -36, 11], [-98, 277, 11], [-255, 222, 32], [-126, 113, 26], [-116, 69, 26], [-140, 142, 24], [-93, 274, 34], [-91, 165, 26], [-196, 284, 26]],            // the station's front, Lamp Lane, the green, the harbor and both ends of the drawbridge
  wheelhouse: [[-347, -22, 13], [-342, -213, 13], [20, 410, 13], [-374, 95, 13], [58, -433, 65], [-380, 60, 46], [-128, 92, 26], [60, 150, 130]],                                                                             // the main street, and the lake in winter
  // Old Chainstay's dry summer: the big lake and its shore, the square, the station, the ice house, Notch Road, the flat shore, the Blue Hole's rim, the covered bridges, and where somebody draws.
  bridges: [[517, -725, 260], [-40, 5, 110], [-22, -3, 40], [160, 180, 15], [-362, -255, 35], [-248, 791, 30], [-11, 52, 25], [-450, -170, 25], [-632, -102, 25], [-62, -36, 6], [6, 28, 6], [408, -300, 6], [330, -560, 6], [-112, 772, 6], ...line([160, 180], [-40, 5], 12), ...line([420, -585], [404, -463], 12), ...line([404, -463], [450, 198], 12), ...line([-450, -170], [-632, -102], 12)],
};
function line([ax, az], [bx, bz], r) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / r); return Array.from({ length: n + 1 }, (_, i) => [ax + (bx - ax) * i / n, az + (bz - az) * i / n, r]); }
export async function avoidArt(id) {
  pts.length = 0; pts.push(...BY[id] ?? []);
  const { YEAR_PLACES } = await import('../src/year/places.js'), { SIDES } = await import('../src/year/sidelist.js'), world = await import('../src/world.js');
  walk(YEAR_PLACES[id], 9); walk((SIDES[id] ?? []).map(s => [s.at && [s.at], s.end && [s.end], s.ice && [s.ice], s.home && [s.home], s.spots]), 9);
  for (const s of world.STAGES) { pts.push([s.x, s.z, s.r + 6]); for (let d = s.r; d < s.far; d += 8) { const a = Math.atan2(s.look[1] - s.z, s.look[0] - s.x); pts.push([s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, d * Math.tan(s.half * Math.PI / 180) + 7]); } }
  if (id === 'highflange') { const { HOBBY } = await import('../src/hobbyTowns.js'); if (HOBBY.cup?.at) pts.push([...HOBBY.cup.at.slice(0, 2), 60]); for (const p of world.PATHS) if (p.name === 'Long Spoke Road') for (let i = 0; i < p.pts.length; i += 8) pts.push([p.pts[i], p.pts[i + 1], 14]); }
  // The modern houses and the light rooms, once they are there.
  if (existsSync(new URL('../src/modernspots.js', import.meta.url))) { const m = await import('../src/modernspots.js'); for (const v of Object.values(m)) { walk(v?.[id], 30); for (const b of v?.[id] ?? []) for (let i = 0; i < (b.lane?.length ?? 0); i += 2) pts.push([b.lane[i], b.lane[i + 1], 6]); } }
  // The light rooms keep 200 feet to themselves, and their paths and rides a little.
  const rooms = existsSync(new URL('../src/lightspots.js', import.meta.url)) ? '../src/lightspots.js' : process.env.LIGHTSPOTS; if (rooms) for (const l of (await import(rooms)).LIGHTS[id] ?? []) { if (l.x !== undefined) pts.push([l.x, l.z, 60]); for (const L of [...(l.p ?? []), l.at ?? []]) for (let i = 0; i < L.length; i += 4) pts.push([L[i], L[i + 1], l.at ? 12 : 5]); }
  return pts;
}
