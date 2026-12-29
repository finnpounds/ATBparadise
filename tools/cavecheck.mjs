// Rides the cave on the cave page (src/cavern.js) on the bike's own physics, top to bottom, with nobody watching: is the floor always there,
// does the way stay open, how steep, and how much room is there for a camera. node tools/cavecheck.mjs
import { TRAIL, carve, plant, rails, world, rock, onTrail, clearTo, under } from '../src/cavern.js';
import { createBike, stepBike } from '../src/physics.js';
let t0 = performance.now(); carve(); plant(); rails(); console.log(`carved in ${Math.round(performance.now() - t0)} ms, ${Math.round(TRAIL.at(-1).s * 3.281)} ft of trail`);
let bad = 0; const say = (ok, s) => { console.log(ok ? 'ok  ' : 'BAD ', s); if (!ok) bad++; };
let low = 99, lowAt = 0, steep = 0, gap = 0, gapAt = 0;
for (const [i, p] of TRAIL.entries()) {
  let up = 0.8; while (up < 40 && rock(p.x, p.y + up, p.z) < 0) up += 0.25;
  if (up < low) { low = up; lowAt = p.s; }
  if (i > 8) steep = Math.max(steep, (TRAIL[i - 8].y - p.y) / (p.s - TRAIL[i - 8].s));
  const e = Math.abs(under(p.x, p.y + 1.5, p.z) - world.height((world.y = p.y, p.x), p.z)); if (e > gap) { gap = e; gapAt = p.s; }
}
say(low > 3, `headroom never under ${low.toFixed(1)} m (at ${Math.round(lowAt)} m along)`); say(gap < 0.5, `the grid's floor and the trail's agree to ${gap.toFixed(2)} m (at ${Math.round(gapAt)})`); console.log('     steepest', Math.round(steep * 100) + '%');
for (const [top, from] of [[5, 2], [7, 2], [9, 250]]) {                    // the fastest from inside the mouth: the first bends outside are too tight for this rider at that
  const a = TRAIL[from], b = createBike(a.x, a.z, Math.atan2(a.tx, a.tz), world); world.y = b.y = a.y;
  let i = from, t = 0, hits = 0, off = 0, close = 0, n = 0, worst = 0, first = '';
  while (t < 300 && i < TRAIL.length - 6) {
    const v = Math.hypot(b.vx, b.vz); while (i < TRAIL.length - 1 && (TRAIL[i].x - b.x) * TRAIL[i].tx + (TRAIL[i].z - b.z) * TRAIL[i].tz < 0) i++;
    const q = TRAIL[Math.min(TRAIL.length - 1, i + 3 + Math.round(v * 0.6))]; let turn = Math.atan2(q.x - b.x, q.z - b.z) - b.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const m = TRAIL[Math.min(TRAIL.length - 1, i + 4)], e = TRAIL[Math.min(TRAIL.length - 1, i + 16)], bend = Math.abs(m.tx * e.tz - m.tz * e.tx) / 12, go = Math.min(top, Math.sqrt(4.5 / Math.max(bend, 0.001)));   // slower for a bend, as anybody would be
    world.y = b.y; stepBike(b, { pedal: v < go ? 1 : 0, front: v > go + 1 ? 0.35 : 0, rear: v > go + 1 ? 0.5 : 0, steer: Math.max(-1, Math.min(1, -turn * 3)), lean: 0, back: 0 }, 1 / 60, world); t += 1 / 60;
    if (b.hit > 1) hits++; if (!onTrail(b.x, b.y, b.z, 0.5)) { if (!off++) first = `${Math.round(TRAIL[i].s)} m, at ${Math.round(b.x)},${b.y.toFixed(1)},${Math.round(b.z)}`; } n++;
    const back = 5.6, k = clearTo({ x: b.x, y: b.y + 1.4, z: b.z }, { x: b.x - Math.sin(b.heading) * back, y: b.y + 2.8, z: b.z - Math.cos(b.heading) * back }); if (k < 0.6) close++; worst = Math.max(worst, 1 - k);
  }
  say(i >= TRAIL.length - 6, `at ${Math.round(top * 2.237)} mph: got to ${Math.round(TRAIL[i].s)} of ${Math.round(TRAIL.at(-1).s)} m in ${Math.round(t)} s; walls hit ${hits}, off the trail ${(100 * off / n).toFixed(1)}% of the time${first && ` (first ${first})`}, camera pulled well in ${(100 * close / n).toFixed(1)}%`);
}
process.exit(bad ? 1 : 0);
