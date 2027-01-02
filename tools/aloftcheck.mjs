// Rides a map in two layers (src/plates.js, docs/stacked-land.md) on the bike's own physics: every way its file lists (`ways`), on the land, over the bridges and across what hangs; then each island from on top and from beneath. MAP=echelon node tools/aloftcheck.mjs [part of a name]
import * as world from '../src/world.js';
import { createBike, stepBike } from '../src/physics.js';
import { MAPS, MAP_ID } from '../src/maps.js';
import { offEdge, topOf } from '../src/plates.js';
const { default: MAP } = await import('../src/' + MAPS[MAP_ID].file.slice(2)), ft = m => Math.round(m * 3.281), S = world.ALOFT, only = process.argv[2]; let bad = 0; const say = (ok, s) => { if (!ok || only) console.log(ok ? 'ok  ' : 'BAD ', s); if (!ok) bad++; };
const dense = p => { const out = []; for (let i = 0; i + 5 < p.length; i += 3) { const [x, z, y, u, w, v] = p.slice(i, i + 6), L = Math.hypot(u - x, w - z), n = Math.max(1, Math.round(L)); for (let k = 0; k < n; k++) out.push([x + (u - x) * k / n, z + (w - z) * k / n, y + (v - y) * k / n]); } out.push(p.slice(-3)); return out; };
function ride(line, most) {
  const [a] = line, q = line[3] ?? line.at(-1), b = createBike(a[0], a[1], Math.atan2(q[0] - a[0], q[1] - a[1]), world); b.y = a[2] + 0.5; let i = 0, t = 0, hits = 0, off = 0, apart = 0, far = null, still = 0, N = line.length - 4;
  while (t < line.length / 2 + 30 && i < N && still < 6) {
    while (i < N && (line[i + 1][0] - line[i][0]) * (b.x - line[i][0]) + (line[i + 1][1] - line[i][1]) * (b.z - line[i][1]) > (line[i + 1][0] - line[i][0]) ** 2 + (line[i + 1][1] - line[i][1]) ** 2) i++;
    const v = Math.hypot(b.vx, b.vz), g = line[Math.min(N + 3, i + 2 + Math.round(v * 0.45))]; let turn = Math.atan2(g[0] - b.x, g[1] - b.z) - b.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const m = line[Math.min(N + 3, i + 3)], e = line[Math.min(N + 3, i + 9)], h = line[i], bend = Math.abs(Math.atan2((m[0] - h[0]) * (e[1] - m[1]) - (m[1] - h[1]) * (e[0] - m[0]), (m[0] - h[0]) * (e[0] - m[0]) + (m[1] - h[1]) * (e[1] - m[1]))) / 5, top = Math.min(most, Math.sqrt(4 / Math.max(bend, 0.001)));
    world.feetAt(b.y, b.x, b.z); stepBike(b, { pedal: v < top ? 1 : 0, front: v > top + 1 ? 0.3 : 0, rear: v > top + 1 ? 0.4 : 0, steer: Math.max(-1, Math.min(1, -turn * 3)), lean: 0, back: 0 }, 1 / 60, world); t += 1 / 60; still = v < 0.3 ? still + 1 / 60 : 0;
    if (b.hit > 1) hits++; const o = Math.hypot(b.x - h[0], b.z - h[1]); if (o > off) off = o; const d = Math.abs(b.y - h[2]); if (d > apart) { apart = d; far = [b.x, b.z, b.y, h[2]].map(Math.round); } if (apart > 15 || off > 25) break;
  }
  world.feetAt(null); return { done: i >= N, t, hits, off, apart, far, at: line[i].map(Math.round) };
}
world.DEADFALL.forEach((d, i) => world.clearDeadfall(i));   // the trees down across the trails are the game's own, to be sawn: not the draft's fault
let good = 0, run = 0, hits = 0; const list = (MAP.ways ?? []).filter(w => !only || w.n.includes(only)), W0 = performance.now();
for (const w of list) {
  const L = dense(w.p); if (L.length < 12) continue; const down = L[0][2] >= L.at(-1)[2], r = ride(down ? L : L.reverse(), 6), ok = r.done && r.apart < 4; run++; good += ok; hits += r.hits;
  say(ok, `${w.n} (${ft(L.length)} ft): ${r.done ? 'ridden' : 'stopped at ' + r.at}${r.apart >= 4 ? `, ${ft(r.apart)} ft over or under its line at ${r.far}` : ''}, ${r.hits} hits, never more than ${ft(r.off)} ft off it`);
}
console.log(`${good} of ${run} ways ridden end to end, ${hits} hits, ${Math.round((performance.now() - W0) / 1000)} s`);
// Each island that hangs: on top of it, and beneath it.
if (S && !only) {
  const wet = world.surfaceAt, sea = world.WATERS.at(-1).y; let n = 0, t0 = performance.now();
  for (const h of S.hung) { const x = h.p.filter((_, i) => !(i % 2)).reduce((a, b) => a + b) / h.p.length * 2, z = h.p.filter((_, i) => i % 2).reduce((a, b) => a + b) / h.p.length * 2; world.feetAt(null); const top = world.height(x, z, false); world.feetAt(top + 0.3, x, z); const on = world.height(x, z), s1 = wet(x, z); world.feetAt(sea + 1, x, z); const low = world.height(x, z), s2 = wet(x, z), i = world.waterAt(x, z); world.feetAt(null);
    if (offEdge(h.p, x, z) > 4 && top > h.low) { n++; if (Math.abs(on - top) > 0.3 || s1 === 'water') say(false, `${h.n}: on top of it isn't its top`); if (s2 !== 'water' || low > sea || i < 0) say(false, `${h.n}: beneath it is no sea (${s2}, ${low.toFixed(1)})`); } }
  for (const p of S.plates) { let most = 0, c = 0; for (let j = 1; j < p.rows - 1; j += 5) for (let i = 1; i < p.cols - 1; i += 5) { const x = p.x + i * p.cell, z = p.z + j * p.cell, y = p.y[j * p.cols + i] / 10; if (y < 0) continue; world.feetAt(null); const land = world.height(x, z, false); world.feetAt(y + 0.2, x, z); const a = world.height(x, z); world.feetAt(land + 0.2, x, z); const b = world.height(x, z); world.feetAt(null); if (Math.abs(b - land) < 0.01 || b < p.low) c++; else most = Math.max(most, b - land); if (a < y - 0.3 && topOf(S.plates.find(q => q.n === p.n), x, z) !== null) say(false, `${p.n}: on top of it at ${x}, ${z} you stand at ${a.toFixed(1)}, not ${y.toFixed(1)}`); } n++; if (most > 0) say(false, `${p.n}: beneath it somebody is lifted ${most.toFixed(1)} m`); }
  console.log(`${n} islands stood on and under`);
  const spots = Array.from({ length: 2e5 }, (_, i) => [-1500 + i % 3000, -1500 + (i * 7919) % 3000]); for (const [name, y] of [['nobody told', null], ['down low', 20], ['up high', 250]]) { world.feetAt(y, 0, 0); const t = performance.now(); let s = 0; for (const [x, z] of spots) s += world.height(x, z); console.log(`${name}: ${((performance.now() - t) / 200).toFixed(2)} microseconds a question`); } world.feetAt(null);
}
process.exit(bad ? 1 : 0);
