// Whether a dare (src/dares.js) can be done: a computer rider on the stock bike and a disc thrown every way. check.mjs tries each dare with it;
// run by itself (`MAP=fourwinds node tools/dareride.mjs`, about a minute; a kind after it, `dash`, for just those) it prints them; `--sights` says how fast every landmark is passed flat out and how far its jumps throw you.
import { createBike, stepBike } from '../src/physics.js';
import { launch, step, release } from '../src/throws.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// The trails by (x, z): [path, metres along at the nearest point, metres off it], the nearest first.
const lines = new Map();
export function measure(p) {
  if (lines.has(p)) return lines.get(p);
  const d = [0];
  for (let i = 2; i < p.pts.length; i += 2) d.push(d.at(-1) + Math.hypot(p.pts[i] - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1]));
  const length = d.at(-1);
  const at = m => {
    m = Math.max(0, Math.min(length, m));
    let a = 0, b = d.length - 1;
    while (b - a > 1) { const c = (a + b) >> 1; if (d[c] <= m) a = c; else b = c; }
    const t = (m - d[a]) / (d[b] - d[a] || 1);
    return [p.pts[2 * a] + (p.pts[2 * b] - p.pts[2 * a]) * t, p.pts[2 * a + 1] + (p.pts[2 * b + 1] - p.pts[2 * a + 1]) * t];
  };
  const L = { p, d, length, at, hd: m => { const a = at(m - 2), b = at(m + 2); return Math.atan2(b[0] - a[0], b[1] - a[1]); } };
  lines.set(p, L);
  return L;
}
export function trailsBy(world, x, z, r) {
  const out = [];
  for (const p of world.PATHS) {
    let best = [Infinity, 0];
    const L = measure(p);
    for (let i = 0; i < p.pts.length - 2; i += 2) {
      const ax = p.pts[i], az = p.pts[i + 1], dx = p.pts[i + 2] - ax, dz = p.pts[i + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      const off = Math.hypot(ax + dx * t - x, az + dz * t - z);
      if (off < best[0]) best = [off, L.d[i / 2] + t * Math.hypot(dx, dz)];
    }
    if (best[0] < r) out.push([L, best[1], best[0]]);
  }
  return out.sort((a, b) => a[2] - b[2]);
}

// Flat out along a trail from `from` to `to` metres, easing off for bends it can't take: each step goes to see(b, m).
// `cap`: no faster than this (m/s). `hands`: how hard it steers for its line. Returns whether it got there on its wheels.
export function flatOut(world, L, from, to, see, cap = Infinity, hands = 3) {
  const dir = Math.sign(to - from), [x, z] = L.at(from), hd = L.hd(from) + (dir < 0 ? Math.PI : 0), b = createBike(x, z, hd, world);
  let m = from;
  const bend = q => Math.abs(wrap(L.hd(q + 5 * dir) - L.hd(q - 5 * dir))) / 10;   // 1/m
  for (let t = 0; t < 120; t += 1 / 60) {
    const v = Math.hypot(b.vx, b.vz), look = 4 + v * 0.35;
    while ((to - m) * dir > 0 && (L.at(m)[0] - b.x) * Math.sin(b.heading) + (L.at(m)[1] - b.z) * Math.cos(b.heading) < look && Math.hypot(L.at(m)[0] - b.x, L.at(m)[1] - b.z) < look + 6) m += dir * 0.5;
    if ((to - m) * dir <= 0) return true;
    let fast = cap;
    for (let a = 0; a < v * 2 + 6; a += 3) { const k = bend(m + a * dir); fast = Math.min(fast, Math.sqrt(4.5 / Math.max(k, 0.004) + 2 * 3 * a)); }
    const [ax, az] = L.at(m), want = wrap(Math.atan2(ax - b.x, az - b.z) - b.heading);
    stepBike(b, { pedal: v < fast ? 1 : 0, front: v > fast + 0.5 ? 0.5 : 0, rear: v > fast + 0.5 ? 0.3 : 0, steer: Math.max(-1, Math.min(1, -want * hands)) }, 1 / 60, world);
    see(b, m);
    if (b.crash || b.crashed || Math.hypot(ax - b.x, az - b.z) > 25) return false;
  }
  return false;
}
// The fastest a spot is passed within r metres, from 260 m either side along the trails by it: km/h.
export function fastest(world, x, z, r) {
  let best = 0, way = '';
  for (const [L, m] of trailsBy(world, x, z, r)) for (const dir of [1, -1]) {
    const from = Math.max(3, Math.min(L.length - 3, m - 260 * dir)), to = Math.max(3, Math.min(L.length - 3, m + (r + 6) * dir));
    if ((m - from) * dir < 40) continue;
    flatOut(world, L, from, to, b => { const v = Math.hypot(b.vx, b.vz) * 3.6; if (v > best && b.grounded && Math.hypot(b.x - x, b.z - z) < r) { best = v; way = L.p.name; } });
  }
  return [best, way];
}
// The farthest jump that takes off within r metres of a spot, ridden flat out (never hopped, though a hop counts) with easy hands and with quicker ones, which take a lip in a bend straighter: metres through the air.
export function longest(world, x, z, r) {
  let best = 0, way = '';
  for (const [L, m] of trailsBy(world, x, z, r)) for (const dir of [1, -1]) for (const hands of [3, 4.5]) {
    const from = Math.max(3, Math.min(L.length - 3, m - (120 + r) * dir)), to = Math.max(3, Math.min(L.length - 3, m + (r + 30) * dir));
    let off = null;
    flatOut(world, L, from, to, b => {
      if (!b.grounded) off ??= [b.x, b.z];
      else if (off) { const d = Math.hypot(b.x - off[0], b.z - off[1]); if (d > best && Math.hypot(off[0] - x, off[1] - z) < r) { best = d; way = L.p.name; } off = null; }
    }, Infinity, hands);
  }
  return [best, way];
}
// How long a dash is given: the par of a sprint (parFor in world.js: flat out along the way, braking for the bends, a sixth more) and a tenth again, by the
// paths (route: riders.js's routeBetween, null where they don't join) or, if it is quicker and dry, straight there with half again for the trees.
export function dashPar(world, d, route) {
  const along = at => { const pts = []; for (let i = 1; i < at.length; i++) { const [a, b] = [at[i - 1], at[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < n; k++) pts.push(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); } return [...pts, ...at.at(-1)]; };
  const from = [d.x, d.z], to = [d.to.x, d.to.z], line = along([from, to]);
  const dry = !line.some((_, i) => i % 2 === 0 && world.surfaceAt(line[i], line[i + 1]) === 'water');
  const by = route ? world.parFor(along([from, ...route.map(n => [n[0], n[1]]), to])) * 1.1 : Infinity, cut = dry ? world.parFor(line) * 1.5 : Infinity;
  return { par: Math.ceil(Math.min(by, cut) / 5) * 5, by, cut };
}
// Whether what a dare wants thrown can be: from places round the landmark a person can stand, the line looked for by aim, height and power.
// tools: [['disc' | 'stone', gear]...]. Stops at three it works from. Returns [those, places tried].
export function throwable(world, d, struck, tools) {
  let ok = 0, tried = 0;
  for (let i = 0; i < 16 && ok < 3; i++) for (const more of [1.5, 8]) {
    const a = i * 5 * Math.PI / 8, x = d.x + Math.sin(a) * (d.from + more), z = d.z + Math.cos(a) * (d.from + more);
    if (world.surfaceAt(x, z) === 'water' || world.walkBlocked(x, z)) continue;
    tried++;
    if (tools.some(([kind, g]) => hits(world, d, struck, kind, g, x, z))) ok++;
  }
  return [ok, tried];
}
function hits(world, d, struck, kind, g, x, z) {
  const want = Math.atan2(d.at[0] - x, d.at[2] - z), disc = kind === 'disc';
  if (!disc && d.kind !== 'hit') return false;
  for (let y = disc ? -0.3 : 0; y <= (disc ? 0.3 : 0); y += 0.05) for (let pitch = -0.2; pitch < 0.9; pitch += disc ? 0.06 : 0.015) for (const power of disc ? [0.35, 0.5, 0.7, 1] : [1]) {
    const yaw = want + y, [rx, rz, up] = disc ? release(x, z, yaw, 1, false, world) : [x, z, 1.6], h = world.height(x, z), p = launch(kind, rx, h + up, rz, yaw, pitch, power, g, disc ? { bank: 0, hand: 1, wind: [0, 0] } : undefined);
    for (let t = 0; t < 600 && !p.done; t++) {
      const was = [p.x, p.y, p.z];
      step(p, 1 / 90, world);
      if (d.kind !== 'near' && struck(d, was, [p.x, p.y, p.z])) return true;
    }
    if (d.kind === 'near' && p.done === 'ground' && Math.hypot(p.x - d.at[0], p.z - d.at[2]) < d.r) return true;
  }
  return false;
}
// Every dare on the map tried: [{ d, ok, say }]. rider: riders.js's routeBetween.
export function prove(world, dares, { struck, routeBetween, tools }) {
  return dares.map(d => {
    const by = trailsBy(world, d.x, d.z, d.reach)[0];
    if (d.kind === 'pace') { const [v, on] = fastest(world, d.x, d.z, 14); return { d, ok: d.kmh < v * 0.92, say: `${d.kmh} of ${v.toFixed(0)} km/h, ${on}` }; }
    if (d.kind === 'air') { const [m, on] = longest(world, d.x, d.z, d.reach); return { d, ok: d.m < m * 0.92, say: `${d.m} of ${m.toFixed(1)} m, ${on}` }; }
    if (d.at) { const [ok, of] = throwable(world, d, struck, tools); return { d, ok: ok >= 3, say: `from ${ok} of ${of} places` }; }
    if (d.kind === 'dash') {
      const { par, by, cut } = dashPar(world, d, routeBetween(d.x, d.z, d.to.x, d.to.z)), far = Math.hypot(d.to.x - d.x, d.to.z - d.z), secs = t => t === Infinity ? 'no way' : `${t.toFixed(0)} s`;
      return { d, ok: d.par >= par * 0.9 && d.par <= par * 1.3, say: `${d.par} s; wants ${par} s: by the paths ${secs(by)}, straight there (${far.toFixed(0)} m) ${secs(cut)}` };
    }
    if (d.kind === 'land') {                        // glided to from a launch: 8 metres along for each down
      const from = world.GLIDERS.filter(g => (world.height(g.x, g.z) - world.height(d.x, d.z)) * 8 > Math.hypot(g.x - d.x, g.z - d.z));
      return { d, ok: from.length > 0 && world.surfaceAt(d.x, d.z) !== 'water', say: `from ${from.map(g => g.n ?? g.name).join(', ') || 'nowhere'}` };
    }
    if (d.kind === 'trick' && d.tricks.some(t => t === 'skinny' || t === 'logride')) {
      const s = world.SKINNIES.filter(s => [s.a, s.b].every(e => Math.hypot(e[0] - d.x, e[1] - d.z) < d.reach) && d.tricks.includes(s.kind === 'log' ? 'logride' : 'skinny'));
      return { d, ok: s.length > 0, say: `${s.length} to ride` };
    }
    return { d, ok: !!by, say: by ? `${by[0].p.name || 'a path'}, ${by[2].toFixed(0)} m off` : 'no trail near' };
  });
}
if (process.argv[1]?.endsWith('dareride.mjs')) {
  const world = await import('../src/world.js'), { land } = await import('./quiet.mjs'), D = await import('../src/dares.js');
  await land({ fills: true });
  const { routeBetween } = await import('../src/riders.js'), { DISCS, SLINGS } = await import('../src/gear.js'), { MAP_ID } = await import('../src/maps.js');
  if (process.argv.includes('--sights')) for (const s of world.SIGHTS) {      // what every landmark could ask
    const [v, on] = fastest(world, s.x, s.z, 14), [j, by] = longest(world, s.x, s.z, 60);
    console.log(`${s.n} | ${v.toFixed(0)} km/h ${on || ''} | ${j.toFixed(1)} m ${by || ''}`);
  } else for (const { d, ok, say } of prove(world, D.layDares(world, MAP_ID).filter(d => !process.argv[2] || d.kind === process.argv[2]), { struck: D.struck, routeBetween, tools: [['disc', DISCS.buzzz], ['stone', SLINGS.stick]] })) console.log(`${ok ? '  ' : '✗ '}${d.kind.padEnd(6)}${d.id.padEnd(32)}${say}`);
}
