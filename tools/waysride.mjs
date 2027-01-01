// Tries the ways of src/ways.js on the land as the game has it: each line ridden end to end both ways at four paces, each short cut ridden both ways at about 8 mph. MAP=tutorial node tools/waysride.mjs prints them; check.mjs runs the same.
import { rideLine } from './swoopride.mjs';
const DT = 1 / 60, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// Down (or up) a short cut on a bike: true when it comes out the far end, else where it stuck.
export function rideCut(world, P, pts, pace) {
  const n = pts.length, h = Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), b = P.createBike(...pts[0], h, world); b.vx = Math.sin(h) * 2.5; b.vz = Math.cos(h) * 2.5; let at = 0, t = 0;
  while (t < 20 + n * 2.5) {
    while (at < n - 1 && Math.hypot(pts[at][0] - b.x, pts[at][1] - b.z) < 2) at++;
    if (Math.hypot(pts[n - 1][0] - b.x, pts[n - 1][1] - b.z) < 2.2) return true;
    const err = wrap(Math.atan2(pts[at][0] - b.x, pts[at][1] - b.z) - b.heading), v = Math.hypot(b.vx, b.vz);
    P.stepBike(b, { pedal: v < pace ? 1 : 0, brake: v > pace + 1.5 ? 0.5 : 0, steer: Math.max(-1, Math.min(1, -err * 2.5)) }, DT, world); t += DT; if (b.crash) return `${b.crash} at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}`;
  }
  return `stuck at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}`;
}
// What share of the way a rider may brake: a shelf that drops more than one in eight all the way is braked on by a slow rider, and a long descent of one in twelve a little (Clearanceville's three, 2027-01-01: 11% at 11 mph, none at 20).
const falls = (world, { pts }) => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return Math.abs(world.height(...pts[0]) - world.height(...pts.at(-1))) / l; }, mayBrake = f => f > 0.125 ? 0.3 : f > 0.083 ? 0.15 : 0.06;
export function tryWays(world, P, { LINES, SHORT, SPURS }, paces = [5, 7, 9, 11]) {
  const bad = [], rode = [];
  for (const l of LINES) for (const back of [false, true]) for (const pace of paces) {
    const r = rideLine(world, P, back ? { pts: [...l.pts].reverse() } : l, pace); rode.push(r);
    if (r.crash || r.worst > 3.5 || r.air > 1.05 || r.braked > mayBrake(falls(world, l))) bad.push(`${l.name}${back ? ' back' : ''} at ${pace} m/s: ${r.crash ?? ''} ${r.worst.toFixed(1)} m off, ${r.air.toFixed(2)} s in the air, ${Math.round(r.braked * 100)}% braked`);
  }
  for (const w of SHORT) for (const back of [false, true]) { const p = back ? [...w.pts].reverse() : w.pts, got = rideCut(world, P, p, 3.5); if (got !== true && rideCut(world, P, p, 3.25) !== true) bad.push(`${w.n}${back ? ' back' : ''}: ${got}`); }   // twice: this rider never brakes for a bend, and one pace alone can catch a corner just wrong (The Fox’s Way, 2026-12-29)
  for (const w of SPURS) for (const [x, z] of w.pts.slice(1, -1)) if (world.walkBlocked(x, z, world.height(x, z))) { bad.push(`a spur is blocked at ${x.toFixed(0)}, ${z.toFixed(0)}`); break; }
  return { bad, rode };
}
if (process.argv[1]?.endsWith('waysride.mjs')) {
  const { land } = await import('./lastland.mjs'); await land(); const world = await import('../src/world.js'), P = await import('../src/physics.js'), W = await import('../src/ways.js');
  (await import('../src/horsecourse.js')).layHorsePlaces(world); (await import('../src/hikes.js')).layHikes(world); (await import('../src/boxspots.js')).layBoxes(); (await import('../src/toproads.js')).layTopRoads(world); (await import('../src/hobbyTowns.js')).layHobbyTowns(world); (await import('../src/outPlaces.js')).layOut(world);
  const trees = world.TREES.length, t = performance.now(); W.layWays(world); console.log(`${process.env.MAP}: ${W.LINES.length} lines, ${W.SHORT.length} cuts, ${W.SPURS.length} spurs laid in ${(performance.now() - t).toFixed(0)} ms, ${trees - world.TREES.length} of ${trees} trees`);
  const { bad, rode } = tryWays(world, P, W); console.log(`   ${rode.length} rides, at most ${Math.max(0, ...rode.map(r => r.worst)).toFixed(1)} m off, ${Math.max(0, ...rode.map(r => r.air)).toFixed(2)} s of air`); for (const b of bad) console.log('   ' + b);
}
