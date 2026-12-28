// Finds where a shop or a factory of trade.js can stand: MAP=fourwinds W=11 D=9 node tools/tradespots.mjs prints the best places, picked from by hand (NEAR=x,z,r: only round there; WATER=14: with water within 14 m of its back wall).
// Level ground beside a road or trail that people come by, its front to it, clear of everything, on the land as it is once all else is laid.
import { land } from './lastland.mjs';
import { holds } from './holds.mjs';
import { KEEP } from './waykeep.mjs';
const id = process.env.MAP, HERDS = await land(), world = await import('../src/world.js'), hikes = await import('../src/hikes.js'), venues = await import('../src/venues.js');
(await import('../src/horsecourse.js')).layHorsePlaces(world); hikes.layHikes(world); const boxes = (await import('../src/boxspots.js')).layBoxes(); (await import('../src/hobbyTowns.js')).layHobbyTowns(world); (await import('../src/halfstep.js')).layHalfStep(world);
if (id === 'wheelhouse') (await import('../src/lastchair.js')).layLastChair();
(await import('../src/outPlaces.js')).layOut(world); const W = await import('../src/ways.js'); W.layWays(world);
(await import('../src/discholes.js')).layDiscs(world, venues, false); (await import('../src/damaspots.js')).layDama(world, venues, undefined, false); (await import('../src/shotspots.js')).layShots(world, venues, false); (await import('../src/beachspots.js')).layBeach(world, false); (await import('../src/campspots.js')).layCamps(world, false);
const H = await holds(world, HERDS); for (const h of hikes.HIKES) for (const p of h.pts) H.hold(p[0], p[1], 2); for (const b of boxes) H.hold(b.x, b.z, 3); for (const [x, z, r] of KEEP[id] ?? []) H.hold(x, z, r); for (const w of [...W.SHORT, ...W.SPURS]) for (const q of w.pts) H.hold(q[0], q[1], 1.5);
const w = +(process.env.W ?? 11), d = +(process.env.D ?? 9), front = +(process.env.F ?? 5), NEAR = process.env.NEAR?.split(',').map(Number), y = (x, z) => world.height(x, z, false), got = [];
const R = NEAR ? NEAR[2] : world.HALF - 20, cx = NEAR?.[0] ?? 0, cz = NEAR?.[1] ?? 0, step = NEAR ? 3 : 6;
for (let x = cx - R; x <= cx + R; x += step) for (let z = cz - R; z <= cz + R; z += step) {
  const [far, p, i] = world.nearestPath(x, z); if (!p) continue; const edge = far - world.halfAt(p, i); if (edge < d / 2 + 2.5 || edge > d / 2 + 12) continue;
  let px = p.pts[i * 2] ?? x, pz = p.pts[i * 2 + 1] ?? z; { let m = 1e9; for (let j = 0; j + 3 < p.pts.length; j += 2) { const a = p.pts[j], b = p.pts[j + 1], ex = p.pts[j + 2] - a, ez = p.pts[j + 3] - b, t = Math.max(0, Math.min(1, ((x - a) * ex + (z - b) * ez) / (ex * ex + ez * ez || 1))), q = Math.hypot(x - a - ex * t, z - b - ez * t); if (q < m) { m = q; px = a + ex * t; pz = b + ez * t; } } }
  const a = Math.atan2(px - x, pz - z), s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x + c * u + s * v, z - s * u + c * v]; let lo = 1e9, hi = -1e9, ok = true;
  for (let u = -w / 2 - 1.2; ok && u <= w / 2 + 1.21; u += (w + 2.4) / 6) for (let v = -d / 2 - 1; ok && v <= d / 2 + front; v += 1.7) { const q = at(u, v), on = world.surfaceAt(...q); const h = y(...q); lo = Math.min(lo, h); hi = Math.max(hi, h); ok = hi - lo < 1.3 && H.free(...q) && !venues.onGolf(...q, 2) && on !== 'water' && !H.solid(...q) && (() => { const [e, P, I] = world.nearestPath(...q); return !P || e - world.halfAt(P, I) > (v > d / 2 ? -9 : 1); })(); }
  if (!ok) continue;
  let wet = 0; if (process.env.WATER) { for (let v = 1; v <= +process.env.WATER && !wet; v++) if (world.surfaceAt(...at(0, -d / 2 - v)) === 'water') wet = v; if (!wet) continue; }
  let trees = 0; for (const t of world.TREES) if (Math.abs(t[0] - x) < w && Math.abs(t[1] - z) < w && Math.hypot(t[0] - x, t[1] - z) < w * 0.75) trees++;
  got.push([-(hi - lo) * 4 - trees * 0.7 + p.half * 1.5 - edge * 0.1, x, z, a, `${p.name ?? p.surface} (${p.half.toFixed(1)}), tips ${(hi - lo).toFixed(2)}, trees ${trees}, y ${y(x, z).toFixed(1)}, edge ${edge.toFixed(1)}${wet ? `, water ${wet} m behind` : ''}`]);
}
const out = []; for (const g of got.sort((a, b) => b[0] - a[0])) { if (out.length >= +(process.env.N ?? 24)) break; if (out.every(o => Math.hypot(o[1] - g[1], o[2] - g[2]) > (NEAR ? 9 : 60))) out.push(g); }
for (const g of out) console.log(g[0].toFixed(1), `x: ${g[1].toFixed(1)}, z: ${g[2].toFixed(1)}, a: ${g[3].toFixed(2)}`, g[4]);
