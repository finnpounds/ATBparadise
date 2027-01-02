// The level ground round the lifts' landings (src/landings.js), looked at before and after it is laid: nothing moved, every trail, house and station as it was, nothing that hangs
// from a cable nearer the ground than it may be, and more level ground to get off on. check.mjs runs it last of all.
import { cableY, floorOf, ropeOf } from '../src/liftlines.js';
import { layLandings } from '../src/landings.js';
// How much of the ground within 10 m of a station's deck is near level (under 18%), and the most it rises or falls across the deck itself.
export function around(world, l, s) {
  const [a, b] = world.lookOf(l).pad, h = (x, z) => world.height(x, z, false); let level = 0, all = 0, lo = Infinity, hi = -Infinity;
  for (let u = -b - 10; u <= b + 10; u += 1) for (let v = -a - 10; v <= a + 10; v += 1) {
    const x = s.x + l.ux * u + l.uz * v, z = s.z + l.uz * u - l.ux * v, d = Math.hypot(Math.max(0, Math.abs(u) - b), Math.max(0, Math.abs(v) - a));
    if (Math.abs(u) < 4 && Math.abs(v) < 3) { const y = h(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if (!d || d > 10 || world.surfaceAt(x, z) === 'water') continue;
    all++; if (Math.hypot(h(x + 1, z) - h(x - 1, z), h(x, z + 1) - h(x, z - 1)) / 2 < 0.18) level++;
  }
  return { level: all ? level / all : 1, rough: hi - lo };
}
export function checkLandings(world) {
  const bad = [], feet = world.feetAt(null), lifts = world.LIFTS.filter(l => world.liftKind(l) !== 'cable'), h = (x, z) => world.height(x, z, false), y = o => h(o.x ?? o[0], o.z ?? o[1]);
  const tread = []; for (const p of world.PATHS) for (let i = 0; i + 3 < p.pts.length; i += 2) { const [ax, az, bx, bz] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2) || 1, L = Math.hypot(bx - ax, bz - az) || 1; for (let k = 0; k < n; k++) for (const s of [-0.8, 0, 0.8]) tread.push([ax + (bx - ax) * k / n - (bz - az) / L * s * p.half, az + (bz - az) * k / n + (bx - ax) / L * s * p.half, p.name || p.surface]); }
  const stood = [...tread, ...world.BUILDINGS.map(b => [b.x, b.z, `the building ${b.n ?? ''}`]), ...world.SIGHTS.map(s => [s.x, s.z, s.n]), ...lifts.flatMap(l => l.stops.map(s => [s.x, s.z, `${l.name}'s station`])), ...lifts.flatMap(l => l.towers.map(t => [t.x, t.z, `a tower of ${l.name}`])), ...world.WORKSHOPS.filter(w => w.door).map(w => [...(Array.isArray(w.door) ? w.door : [w.door.x, w.door.z]), 'a shop door'])];
  const low = () => lifts.map(l => Math.max(0, ...floorOf(l).map((f, m) => f - cableY(l, m / l.len))));
  const room = () => lifts.map(l => { if (world.liftKind(l) === 'tbar') return 9; const rope = ropeOf(l), hang = world.liftKind(l) === 'gondola' ? 3.8 : 2.55; let r = Infinity; for (let s = 0; s < rope.total; s += 1) { const p = rope.at(s); r = Math.min(r, p.y - hang - world.height(p.x, p.z)); } return r; });
  const was = stood.map(y), wasLow = low(), wasRoom = room(), before = lifts.map(l => l.stops.map(s => around(world, l, s)));
  const laid = layLandings(world); if (layLandings(world) !== laid) bad.push('laid twice');
  stood.forEach((o, i) => { const d = Math.abs(y(o) - was[i]); if (d > 0.1) bad.push(`${o[2]} is ${d.toFixed(2)} m off where it was at ${o[0].toFixed(0)}, ${o[1].toFixed(0)}`); });
  const nowLow = low(), nowRoom = room(), share = [];
  lifts.forEach((l, i) => {
    if (nowLow[i] > Math.max(0.05, wasLow[i] + 0.02)) bad.push(`${l.name}: its cable is ${nowLow[i].toFixed(2)} m too low`);
    if (nowRoom[i] < Math.min(0.04, wasRoom[i] - 0.02)) bad.push(`${l.name}: what hangs from it is ${nowRoom[i].toFixed(2)} m off the ground`);
    l.stops.forEach((s, k) => { const q = around(world, l, s), p = laid.find(o => o.lift === l.name && o.at === s.at); if (q.rough > Math.max(0.05, before[i][k].rough + 0.01)) bad.push(`${l.name}: the deck at ${s.at} is not level`); if (p) { share.push([before[i][k].level, q.level]); if (q.level < before[i][k].level - 0.02) bad.push(`${l.name}: less level ground at ${s.at} than there was`); } });
  });
  for (const p of laid) if (!lifts.some(l => l.name === p.lift && l.stops.some(s => s.at === p.at && s.x > p.x0 - 30 && s.x < p.x0 + 2 * p.across + 30 && s.z > p.z0 - 30 && s.z < p.z0 + 2 * p.down + 30))) bad.push(`${p.lift}'s ${p.at} is not where its land was eased: run tools/landings.mjs again`);
  world.feetAt(feet); const mean = k => Math.round(100 * share.reduce((n, q) => n + q[k], 0) / (share.length || 1));
  return { bad, n: laid.length, was: mean(0), now: mean(1) };
}
