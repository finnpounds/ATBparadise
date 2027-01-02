// Rides the hanging rock (src/hangingrock.js, docs/stacked-land.md) on the bike's own physics: over a bridge onto it, round its trail, off the other one; under it on the fire road; and through its hole. MAP=fourwinds node tools/rockcheck.mjs
import * as world from '../src/world.js';
import { createBike, stepBike } from '../src/physics.js';
import { layRock, LOOP, SPANS, HOLE, ROCK, onRock, under } from '../src/hangingrock.js';
let bad = 0; const say = (ok, s) => { console.log(ok ? 'ok  ' : 'BAD ', s); if (!ok) bad++; }, ft = m => Math.round(m * 3.281), H = (x, z) => world.height(x, z, false);
{ let t = performance.now(), s = 0; for (let i = 0; i < 2e5; i++) s += world.height(-1000 + i % 140, 530 + i / 140 % 140); const a = performance.now() - t; layRock(); t = performance.now(); for (let i = 0; i < 2e5; i++) s -= world.height(-1000 + i % 140, 530 + i / 140 % 140); const b = performance.now() - t;
  world.feetAt(110, -960, 600); t = performance.now(); for (let i = 0; i < 2e5; i++) world.height(-1000 + i % 140, 530 + i / 140 % 140); const c = performance.now() - t; world.feetAt(155, -960, 600); t = performance.now(); for (let i = 0; i < 2e5; i++) world.height(-1000 + i % 140, 530 + i / 140 % 140); const d = performance.now() - t; world.feetAt(null);
  say(Math.abs(s) < 1e-6, `with nobody's height told the land there is as it was (200,000 spots); microseconds a question: before ${(a / 200).toFixed(2)}, with the rock ${(b / 200).toFixed(2)}, asked from below ${(c / 200).toFixed(2)}, from on top ${(d / 200).toFixed(2)}`); }
function ride(line, most) {                                      // along a line of [x, z], as fast as its bends let anybody
  const [a, q] = line, b = createBike(a[0], a[1], Math.atan2(q[0] - a[0], q[1] - a[1]), world); b.y = a[2] ?? H(a[0], a[1]); let i = 0, t = 0, hits = 0, off = 0, drop = 0, n = 0, air = 0, last = b.y, low = 1e9, high = -1e9;
  while (t < 200 && i < line.length - 3) {
    while (i < line.length - 2 && (line[i + 1][0] - line[i][0]) * (b.x - line[i][0]) + (line[i + 1][1] - line[i][1]) * (b.z - line[i][1]) > Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) ** 2) i++;
    const v = Math.hypot(b.vx, b.vz), g = line[Math.min(line.length - 1, i + 2 + Math.round(v * 0.45))]; let turn = Math.atan2(g[0] - b.x, g[1] - b.z) - b.heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const m = line[Math.min(line.length - 1, i + 3)], e = line[Math.min(line.length - 1, i + 9)], h = line[i], bend = Math.abs(Math.atan2((m[0] - h[0]) * (e[1] - m[1]) - (m[1] - h[1]) * (e[0] - m[0]), (m[0] - h[0]) * (e[0] - m[0]) + (m[1] - h[1]) * (e[1] - m[1]))) / 5, top = Math.min(most, Math.sqrt(4 / Math.max(bend, 0.001)));      // slower for a bend
    world.feetAt(b.y, b.x, b.z); stepBike(b, { pedal: v < top ? 1 : 0, front: v > top + 1 ? 0.3 : 0, rear: v > top + 1 ? 0.4 : 0, steer: Math.max(-1, Math.min(1, -turn * 3)), lean: 0, back: 0 }, 1 / 60, world); t += 1 / 60; n++;
    if (b.hit > 1) hits++; off = Math.max(off, Math.hypot(b.x - line[i][0], b.z - line[i][1])); if (!b.grounded) air++; drop = Math.max(drop, Math.abs(b.y - last)); last = b.y; low = Math.min(low, b.y); high = Math.max(high, b.y);
  }
  world.feetAt(null); return { done: i >= line.length - 3, t, hits, off, drop, air: air / 60, low, high, b };
}
const seg = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); return Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
const [A, B] = SPANS, N = LOOP.length, by = p => LOOP.reduce((m, q, i) => Math.hypot(q.x - p[0], q.z - p[1]) < Math.hypot(LOOP[m].x - p[0], LOOP[m].z - p[1]) ? i : m, 0), i0 = (by(A.a) + N - 7) % N, i1 = (by(B.a) + 7) % N, L = [];
for (let i = i0; ; i = (i + N - 1) % N) { L.push([LOOP[i].x, LOOP[i].z]); if (i === i1 && L.length > 20) break; }      // the long way round
const round = l => { for (let k = 0; k < 40; k++) l = l.map((p, i) => i && i < l.length - 1 ? [(l[i - 1][0] + p[0] * 2 + l[i + 1][0]) / 4, (l[i - 1][1] + p[1] * 2 + l[i + 1][1]) / 4] : p); return l; };
const over = round([...seg([A.b[0] + A.s * 10, A.b[1] + A.c * 10], A.a), ...seg(A.a, L[0]), ...L, ...seg(L.at(-1), B.a), ...seg(B.a, [B.b[0] + B.s * 10, B.b[1] + B.c * 10])]);
for (const v of [4, 6, 8]) { const r = ride(over, v); say(r.done && r.off < 5 && r.drop < 0.5, `over the top at ${Math.round(v * 2.237)} mph: ${r.done ? 'hill to rock to hill' : 'stopped'} in ${Math.round(r.t)} s, ${ft(r.low)} to ${ft(r.high)} ft up, ${r.air.toFixed(1)} s in the air, hits ${r.hits}${r.done ? '' : `, at ${r.b.x.toFixed(0)},${r.b.y.toFixed(0)},${r.b.z.toFixed(0)}`}, never more than ${ft(r.off)} ft off the line`); }
const road = world.PATHS.filter(p => p.name === 'Bald Knob Fire Road' && p.pts.some((x, i) => !(i % 2) && onRock(x, p.pts[i + 1])))[0], R = []; for (let i = 0; i < road.pts.length - 3; i += 2) { const x = road.pts[i], z = road.pts[i + 1]; if (Math.hypot(x - ROCK.x, z - ROCK.z) < 90) R.push(...seg([x, z], [road.pts[i + 2], road.pts[i + 3]])); }
let room = 1e9; for (const [x, z] of R) if (onRock(x, z)) room = Math.min(room, under(x, z) - H(x, z));
for (const v of [5, 8]) { const r = ride(R, v); say(r.done && r.high < ROCK.split && r.drop < 0.5, `underneath on the fire road at ${Math.round(v * 2.237)} mph: ${r.done ? 'through' : 'stopped'} in ${Math.round(r.t)} s, never on the wrong floor, ${ft(room)} ft of air overhead at the least`); }
{ const b = createBike(HOLE.x + 20, HOLE.z, -Math.PI / 2, world); world.feetAt(160, b.x, b.z); b.y = world.height(b.x, b.z); b.vx = -4; let t = 0, y0 = b.y, big = 0; while (t < 6) { const y = b.y; world.feetAt(b.y, b.x, b.z); stepBike(b, { pedal: 0, front: 0, rear: 0, steer: 0, lean: 0, back: 0 }, 1 / 60, world); big = Math.max(big, Math.abs(b.y - y)); t += 1 / 60; }
  world.feetAt(null); say(Math.abs(b.y - H(b.x, b.z)) < 0.6, `into the hole: fell ${ft(y0 - b.y)} ft and landed on the land below (most in one frame ${big.toFixed(2)} m)`); }
process.exit(bad ? 1 : 0);
