// How often riders and their bikes are inside one another: the 28 riders and the hangouts run for `MIN` minutes by day and as long
// with a party on, and every pair that touches is counted, by what the two were doing. `MAP=paradise node tools/elbows.mjs`.
// check.mjs runs the same count (`count`).
import { bikeBox, touching, onBike, BODY } from '../src/elbows.js';

const doing = r => r.at ? r.at.roll ? 'ridden' : r.at.hub ? 'hub' : r.at.venue === 'hang' ? 'stopped' : 'game' : r.broken ? 'broken' : r.group ? 'group' : r.race ? 'race' : 'riding';
// Each rider as drawn: the bike's box, and where they stand if they are off it.
export function shapes(riders, dt) {
  return riders.map(r => {
    if (r.slide) { const d = Math.hypot(...r.slide), k = Math.max(0, 1 - 2.5 * dt / Math.max(d, 1e-6)); r.slide = d < 0.05 ? null : r.slide.map(v => v * k); }   // as drawRiders
    const [sx, sz] = r.slide ?? [0, 0], parked = r.at && !r.at.roll, [x, z] = parked ? r.at.bike : [r.x + sx, r.z + sz];
    const box = bikeBox(x, z, parked ? r.at.heading : r.heading, parked ? r.at.lie : !!r.broken);
    const body = parked && r.at.off >= 1 && !r.at.mount ? r.at.walk : null;
    return { r, box, body, kind: doing(r) + (r.slide ? ' (slide)' : '') };
  });
}
export function count(riders, dt, sums) {
  const S = shapes(riders, dt);
  sums.time += dt * S.length;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i], b = S[j], k = [a.kind, b.kind].sort().join(' + ');
    if (Math.abs(a.box.x - b.box.x) > 60 || Math.abs(a.box.z - b.box.z) > 60) continue;
    const add = (what, on) => { if (on) { const e = sums.by[`${what}: ${k}`] ??= { s: 0, n: 0, last: new Map() }, id = i * 100 + j; e.s += dt; if (sums.clock - (e.last.get(id) ?? -9) > 2) { e.n++; sums.where?.push([what, k, a.r.name, b.r.name, sums.clock.toFixed(1), a.box.x.toFixed(1), a.box.z.toFixed(1)]); } e.last.set(id, sums.clock); } };
    add('bikes', touching(a.box, b.box, -0.05));
    add('person in bike', (a.body && onBike(b.box, ...a.body, -0.1)) || (b.body && onBike(a.box, ...b.body, -0.1)));
    add('people', a.body && b.body && Math.hypot(a.body[0] - b.body[0], a.body[1] - b.body[1]) < BODY * 1.6);
  }
  sums.clock += dt;
}
export const tally = () => ({ time: 0, clock: 0, by: {} });
export async function run({ minutes = 30, dt = 0.05, hour = 15, party = false, seed = 7, sums = tally(), first = true } = {}) {
  const { createRiders } = await import('../src/riders.js'), { createHangouts } = await import('../src/hangouts.js');
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = createRiders(rand), hang = createHangouts(R, rand), far = { x: 1e5, z: 1e5, v: 0, heading: 0 };
  for (let t = 0; t < minutes * 60; t += dt) { R.step(dt, far); hang.step(dt, party && t > minutes * 48 ? 3 : hour, party && t <= minutes * 48, far); count(R.riders, dt, sums); }
  return { sums, R };
}
if (process.argv[1]?.endsWith('elbows.mjs')) {
  const minutes = +(process.env.MIN ?? 30), t0 = performance.now(), log = process.argv.includes('-w');
  for (const [name, o] of [['by day', {}], ['a party, and home from it', { hour: 23, party: true }]]) {
    const sums = tally(); if (log) sums.where = [];
    const { R } = await run({ minutes, ...o, sums }), rows = Object.entries(sums.by).sort((a, b) => b[1].s - a[1].s);
    console.log(`${process.env.MAP ?? 'fourwinds'}, ${name}, ${minutes} min: ${rows.reduce((s, [, e]) => s + e.s, 0).toFixed(0)} s of pairs touching, ${rows.reduce((s, [, e]) => s + e.n, 0)} times; km ridden ${(R.riders.reduce((s, r) => s + r.metres, 0) / 1000).toFixed(1)}`);
    for (const [k, e] of rows) console.log(`   ${k.padEnd(48)} ${e.s.toFixed(1).padStart(8)} s  ${String(e.n).padStart(4)} times`);
    if (log) for (const w of sums.where.slice(0, 60)) console.log('     ', ...w);
  }
  console.log(`(${((performance.now() - t0) / 1000).toFixed(0)} s)`);
}
