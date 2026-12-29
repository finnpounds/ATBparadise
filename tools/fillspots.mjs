// Finds the exact places for what fills a map's empty stretches (src/fills.js, laid last of all, so nothing there already moves):
// `MAP=fourwinds node tools/fillspots.mjs` (about a minute) goes through the wishes below, each something for one trail about so many metres
// along it, tries spots outward from there on the finished map, and prints them as they stand in fills.js. A thing in the tread is
// kept off every sprint's timed stretch (its par and ghosts stay true), off rocks, logs, roots and puddles, and ridden on the physics
// first; a sight stands on level ground beside the trail. A wish that finds no place is said so.
// `--more west` or `--more south` does one of the later lists on top of what is there.
// The story islands' wishes are in islandwishes.mjs and go to islandfills.js.
// `node tools/quiet.mjs` says which stretches are empty.
const world = await import('../src/world.js');
const { land, things } = await import('./quiet.mjs');
const { RAIL, along } = await import('../src/railway.js');
const { golfKeep } = await import('../src/golfkeep.js');
const { createBike, stepBike } = await import('../src/physics.js');
const { BIG_SPOTS, COURSES, PAINT } = await import('../src/paintball.js'), { MAP_ID } = await import('../src/maps.js');
const V = await import('../src/venues.js'), { CAMPSITES } = await import('../src/camp.js');
const { layLegends } = await import('../src/legends.js'), { biomeAt } = await import('../src/biomes.js'), { findHerds, herdsKeepOff } = await import('../src/herds.js');
import { WISHES as HOME, MORE } from './fillwishes.mjs';
import { WISHES as ISLANDS } from './islandwishes.mjs';
const WISHES = MAP_ID === 'fourwinds' ? HOME : ISLANDS[MAP_ID] ?? [];
const more = process.argv[2] === '--more';              // a later lot of wishes, found room for round what fills.js already has: prints only the new ones
await land({ fills: more });

// The street thread's ground (tools/islandwishes.mjs has nothing on it): Strait Bridge's shops and the street on Big Lake's straight edge.
const TOWNS = { bridges: [[46, 185, 40], [77, 185, 40], [108, 185, 40], [680, -782, 40], [707, -782, 40], [734, -782, 40]] };
const keep = [...TOWNS[MAP_ID] ?? [], ...golfKeep(), ...[...world.DIGS, ...world.BERM_SPOTS, ...world.ROLL_SPOTS, ...world.MUD].map(d => [d.x, d.z, 22]), ...world.SKINNIES.flatMap(s => [[...s.a, 18], [...s.b, 18]]),
  ...world.JUMPS.map(j => [j[0], j[1], j[3] / 2 + 15]), ...world.BERMS.map(b => [b.p[0], b.p[1], 14]), ...world.BUILDINGS.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 6]),
  // The legends' own ground, and where the bigger paintball courses go after this: a thing on one would send it off the map.
  ...layLegends(world, biomeAt, [...golfKeep(), ...findHerds(world, biomeAt, herdsKeepOff(V, CAMPSITES)).map(h => [h.x, h.z, 40]), ...(PAINT ? [[PAINT.x, PAINT.z, 40]] : [])]).map(l => [l.x, l.z, 28]),
  ...Object.entries(BIG_SPOTS[MAP_ID] ?? {}).map(([id, [x, z]]) => [x, z, Math.hypot(COURSES[id].hx, COURSES[id].hz) + 16])];
const free = (x, z, r = 0) => keep.every(([kx, kz, kr]) => Math.abs(kx - x) > kr + r || Math.abs(kz - z) > kr + r || Math.hypot(kx - x, kz - z) > kr + r);
const sprinted = [];
for (const s of world.SEGMENTS) for (let i = 0; i < s.pts.length; i += 4) sprinted.push([s.pts[i], s.pts[i + 1]]);
const timed = (x, z) => sprinted.some(([a, b]) => Math.hypot(a - x, b - z) < 14);
const litter = [...world.ROCKS.map(r => [r[0], r[1], r[2] + 1.4]), ...world.LOGS.map(l => [l[0], l[1], 3]), ...world.DEADFALL.map(d => [d.x, d.z, 5]), ...world.ROOTS.map(r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 2]), ...world.PUDDLES.map(p => [p.x ?? p[0], p.z ?? p[1], 3])];
const clean = (x, z) => litter.every(([a, b, r]) => Math.abs(a - x) > r || Math.abs(b - z) > r) && !world.blocked(x, z) && world.surfaceAt(x, z) !== 'water';
// Something tall keeps 25 m off a lift's line and the railway's.
const overhead = [...world.LIFTS.map(l => [...l.from, ...l.to]), ...RAIL.lines.map(l => { const a = along(l, 0), b = along(l, l.len); return [a.x, a.z, b.x, b.z]; })];
const under = (x, z) => overhead.some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(ax + dx * t - x, az + dz * t - z) < 25; });
const r1 = v => Math.round(v * 10) / 10, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// The longest path of a name (or, with `by`: [x, z], the one of that name passing nearest there), as a point and heading at so many metres along it.
function line(name, by) {
  const off = p => { let d = Infinity; for (let i = 0; i < p.pts.length; i += 2) d = Math.min(d, Math.hypot(p.pts[i] - by[0], p.pts[i + 1] - by[1])); return d; };
  let best = null;
  for (const p of world.PATHS) if (p.name === name) {
    const d = [0];
    for (let i = 2; i < p.pts.length; i += 2) d.push(d.at(-1) + Math.hypot(p.pts[i] - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1]));
    const o = by ? off(p) : 0;
    if (!best || (by ? o < best.o : d.at(-1) > best.length)) best = { p, d, length: d.at(-1), o };
  }
  const { p, d, length } = best, at = m => { let i = d.findIndex(v => v >= m); if (i < 1) i = 1; const t = (m - d[i - 1]) / (d[i] - d[i - 1] || 1); return [p.pts[2 * i - 2] + (p.pts[2 * i] - p.pts[2 * i - 2]) * t, p.pts[2 * i - 1] + (p.pts[2 * i + 1] - p.pts[2 * i - 1]) * t]; };
  return { p, length, at, hd: (m, r = 4) => { const a = at(Math.max(0, m - r)), b = at(Math.min(length, m + r)); return Math.atan2(b[0] - a[0], b[1] - a[1]); } };
}
// Is the trail straight, clean, off the sprints and clear of everything from a to b metres along?
const straight = (L, a, b, bend = 0.7) => {
  if (a < 5 || b > L.length - 5) return false;
  const p = L.at(a), q = L.at(b), len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  for (let m = a; m <= b; m += 1.5) { const [x, z] = L.at(m); if (Math.abs((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / len > bend) { why('bend'); return false; } if (timed(x, z)) { why('sprint'); return false; } if (!clean(x, z)) { why('in the tread'); return false; } }
  return true;
};
// Ridden through with the bike let roll at `speed`, pedalling back up to it: { ok, air (seconds, the longest), down (did it crash?) }.
function ride(L, from, to, dir, speed) {
  const [x, z] = L.at(from), hd = L.hd(from) + (dir < 0 ? Math.PI : 0), b = createBike(x, z, hd, world);
  b.vx = Math.sin(hd) * speed; b.vz = Math.cos(hd) * speed;
  let air = 0, most = 0, m = from, off = 0, fell = false;
  for (let t = 0; t < 40 && (to - m) * dir > 0; t += 1 / 60) {
    while ((to - m) * dir > 0 && ((L.at(m)[0] - b.x) * Math.sin(b.heading) + (L.at(m)[1] - b.z) * Math.cos(b.heading)) < 5) m += dir * 0.5;
    const [ax, az] = L.at(m), v = Math.hypot(b.vx, b.vz), want = wrap(Math.atan2(ax - b.x, az - b.z) - b.heading);
    stepBike(b, { pedal: v < speed ? 1 : 0, rear: v > speed + 1.5 ? 0.5 : 0, brake: 0, steer: Math.max(-1, Math.min(1, -want * 3 * SIGN)) }, 1 / 60, world);
    air = b.grounded ? 0 : air + 1 / 60; most = Math.max(most, air); off = Math.max(off, world.nearestPath(b.x, b.z)[0]); fell ||= !!(b.crashed || b.crash);
  }
  return { ok: (to - m) * dir <= 0 && !fell, air: most, off };
}
let SIGN = 1;
{ const flat = { ...world, height: () => 0, blocked: () => null, bikeBlocked: () => null, rockUnder: () => [0, 0], surfaceAt: () => 'gravel' }, b = createBike(0, 0, 0, flat); b.vz = 5; for (let i = 0; i < 30; i++) stepBike(b, { pedal: 0, steer: 1 }, 1 / 60, flat); SIGN = b.heading > 0 ? -1 : 1; }

const out = { jumps: [], berms: [], skinnies: [], sprints: [], sights: [] }, print = [];
let whys = {};
const why = r => { whys[r] = (whys[r] || 0) + 1; };
const spots = (m, reach) => Array.from({ length: Math.floor(reach / 2) * 2 + 1 }, (_, k) => m + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2);
const kinds = {
  // Built features, ridden the way the trail falls (either way where it is level).
  jump(w, L, kind, len, h, count, gap, wide) {
    const whole = (count - 1) * gap;
    for (const m of spots(w.m, w.reach ?? 80)) {
      const run = whole / 2 + len / 2;
      // Each one on a straight bit of its own (all in one, where they run close together), and nothing in the tread between them.
      const each = Array.from({ length: count }, (_, i) => m - whole / 2 + i * gap), near = gap < 12;
      if (!(near ? straight(L, m - run - 6, m + run + 9, 0.7 + whole / 25) : each.every(at => straight(L, at - len / 2 - 5, at + len / 2 + 5)))) continue;
      if (!each.every(at => free(...L.at(at)))) { why('near something'); continue; }
      const fall = world.height(...L.at(m - run)) - world.height(...L.at(m + run)), dir = fall >= 0 ? 1 : -1, grade = Math.abs(fall) / (2 * run);
      if (grade > (w.steep ?? 0.13) || (kind !== 'roll' && grade < 0.015)) { why(`grade ${Math.round(grade * 100)}%`); continue; }
      const jumps = Array.from({ length: count }, (_, i) => { const at = m - whole / 2 + i * gap, [jx, jz] = L.at(at); return [r1(jx), r1(jz), +(L.hd(at) + (dir < 0 ? Math.PI : 0)).toFixed(3), len, h, kind, wide]; });
      world.addFills({ jumps });
      const tries = [5, 8, 11].map(v => ride(L, m - dir * (run + 8), m + dir * (run + 10), dir, v)), back = ride(L, m + dir * (run + 8), m - dir * (run + 10), -dir, 4);
      if (tries.every(t => t.ok) && back.ok && (kind === 'roll' || tries[1].air > 0.15 || tries[2].air > 0.25)) { out.jumps.push(...jumps); return `${m} m along, ${(grade * 100).toFixed(0)}% down, air ${tries.map(t => t.air.toFixed(2)).join('/')}`; }
      why(`ride ${tries.map(t => +t.ok).join('')}${+back.ok}`);
      for (const j of jumps) j[4] = 0;                       // no good here: flat again
    }
  },
  table(w, L) { return kinds.jump(w, L, 'table', 11, w.h ?? 0.8, 1, 0, 1); },
  drop(w, L) { return kinds.jump(w, L, 'drop', 8, 0.55, 1, 0, 1); },
  rolls(w, L) { return kinds.jump(w, L, 'roll', 4.5, 0.42, w.n ?? 3, 6.5, 1); },
  bars(w, L) { return kinds.jump(w, L, 'roll', 7, 0.42, w.n ?? 3, 21, 1.5); },   // rolling dips: the humps that turn the rain off a fire road
  waves(w, L) { return kinds.jump(w, L, 'roll', 9, 0.6, w.n ?? 4, 9.5, 1.3); },
  berm(w, L) {
    for (const m of spots(w.m, w.reach ?? 90)) {
      const turn = wrap(L.hd(m + 9, 3) - L.hd(m - 9, 3)), [x, z] = L.at(m);
      if (Math.abs(turn) < 0.5 || Math.abs(turn) > 2.3 || !free(x, z)) { why('bend'); continue; }
      const pts = [];
      let good = true;
      for (let d = -11; d <= 11 && good; d += 2) { const [px, pz] = L.at(m + d), hd = L.hd(m + d), s = turn > 0 ? 1 : -1; good = clean(px, pz) && !timed(px, pz) && !world.blocked(px - Math.cos(hd) * 2.4 * -s * -1, pz + Math.sin(hd) * 2.4 * -s * -1); pts.push(r1(px), r1(pz)); }
      if (!good) { why('no room'); continue; }
      const b = [turn > 0 ? 1 : -1, 0.9, ...pts];
      out.berms.push(b); world.addFills({ berms: [b] });
      return `${m} m along, a ${Math.round(Math.abs(turn) * 57)} degree bend`;
    }
  },
  skinny(w, L) {
    const len = w.kind === 'log' ? 10 : 14;
    for (const m of spots(w.m, w.reach ?? 90)) {
      if (!straight(L, m - 5, m + len + 5, 0.45) || !free(...L.at(m + len / 2))) continue;
      const A = L.at(m), B = L.at(m + len), hd = Math.atan2(B[0] - A[0], B[1] - A[1]);
      for (const side of [1, -1]) {
        const off = side * Math.min(0.5, L.p.half * 0.45), a = [r1(A[0] + Math.cos(hd) * off), r1(A[1] - Math.sin(hd) * off)], b = [r1(B[0] + Math.cos(hd) * off), r1(B[1] - Math.sin(hd) * off)], ramp = w.kind === 'log' ? 1.6 : 2.4;
        const at = u => world.height(a[0] + Math.sin(hd) * u, a[1] + Math.cos(hd) * u, false), ya = at(ramp), yb = at(len - ramp), want = w.kind === 'log' ? 0.38 : 0.6;
        let H = want;
        for (let u = ramp; u <= len - ramp; u += 0.5) H = Math.max(H, at(u) + 0.2 - (ya + (yb - ya) * (u - ramp) / (len - 2 * ramp)));
        if (H > want + 0.25 || Math.abs(yb - ya) / len > 0.12 || at(0) - ya > 0.35 || at(len) - yb > 0.35) continue;
        const s = { kind: w.kind, a, b, H: +H.toFixed(2), trail: w.t };
        out.skinnies.push(s); world.addFills({ skinnies: [s] });
        return `${m} m along`;
      }
    }
  },
  sprint(w, L) {
    for (const m of spots(w.m, 60)) {
      const a = L.at(m), b = L.at(m + w.len);
      if (![a, b].every(q => free(...q, 2) && !world.blocked(...q) && !timed(...q))) continue;
      const s = { name: `${w.n ?? w.t} sprint`, trail: w.t, at: a.map(r1), length: w.len };
      out.sprints.push(s); world.addFills({ sprints: [s] });
      for (let i = 0; i < world.SEGMENTS.at(-1).pts.length; i += 4) sprinted.push(world.SEGMENTS.at(-1).pts.slice(i, i + 2));
      return `${m} m along, ${w.len} m, par ${world.SEGMENTS.at(-1).par.toFixed(1)} s`;
    }
  },
  // One ridden through: over the trail, square to it, on a straight bit with nothing in the tread.
  over(w, L) {
    for (const m of spots(w.m, w.reach ?? 80)) {
      if (!straight(L, m - 7, m + 7, 1) || !free(...L.at(m))) continue;
      const { t, by, m: _, w: __, reach, ...rest } = w, [x, z] = L.at(m).map(r1), s = { k: w.k, n: w.n, x, z, a: +L.hd(m).toFixed(3), r: 8, on: 1, w: +(2 * L.p.half + (w.wide ?? 1.6)).toFixed(1), ...rest };
      delete s.wide; out.sights.push(s); world.addFills({ sights: [s] }); keep.push([x, z, 16]);
      return `${m} m along at ${x}, ${z}`;
    }
  },
  // A sight on level ground beside the trail (`hold`: a small level stand is cut for it), `room` metres clear round it, facing the trail.
  sight(w, L) {
    const room = w.room ?? 1.6, ring = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [room * Math.sin(i * 0.785), room * Math.cos(i * 0.785)]);
    let best = null;
    for (const m of spots(w.m, w.reach ?? 80).filter(m => m > 0 && m < L.length)) for (const side of [1, -1]) for (let out = L.p.half + 2 + room; out < L.p.half + 9 + room; out += 1) {
      const [px, pz] = L.at(m), hd = L.hd(m), x = r1(px + Math.cos(hd) * side * out), z = r1(pz - Math.sin(hd) * side * out), y = world.height(x, z);
      const all = [[0, 0], ...ring].map(([a, b]) => [x + a, z + b]), [near, path] = world.nearestPath(x, z);
      if (!all.every(([a, b]) => world.surfaceAt(a, b) !== 'water' && !world.blocked(a, b)) || near - path.half < 1.4 + room * 0.6) { why('wet, solid or path'); continue; }
      if (w.tall && under(x, z)) { why('under a lift or by the railway'); continue; }
      if (!free(x, z, -5)) { why('near something'); continue; }
      if (world.TREES.some(t => Math.abs(t[0] - x) < room + 0.9 && Math.abs(t[1] - z) < room + 0.9) || (w.bare && world.woodsAt(x, z))) { why('trees'); continue; }
      const tilt = Math.max(...all.map(([a, b]) => Math.abs(world.height(a, b) - y))) / room, down = Math.abs(world.height(px, pz) - y), cost = tilt * 60 + down * 3 + out * 0.7 + Math.abs(m - w.m) * 0.06;
      if (tilt > 0.6 || down > 2.6) { why('steep'); continue; }
      if (!best || cost < best.cost) best = { cost, m, tilt, x, z, hold: tilt > 0.12 ? +(room + 0.4).toFixed(1) : undefined, a: +Math.atan2(px - x, pz - z).toFixed(3) };
    }
    if (!best) return;
    const { t, m, by, w: what, reach, room: _, bare, view, tall, ...rest } = w;
    if (view) { let low = Infinity; for (let a = 0; a < 6.28; a += 0.2) { const y = world.height(best.x + Math.sin(a) * 40, best.z + Math.cos(a) * 40); if (y < low) { low = y; best.a = +a.toFixed(3); } } }   // facing down the hill
    const s = { k: w.k, n: w.n, x: best.x, z: best.z, a: best.a, r: 10, ...(best.hold && { hold: best.hold }), ...rest };
    out.sights.push(s); world.addFills({ sights: [s] }); keep.push([s.x, s.z, 16]);
    return `${best.m} m along at ${s.x}, ${s.z}, tilt ${(best.tilt * 100).toFixed(0)}%`;
  },
};
let missed = 0, spared = 0;
const SPARE = ['Knob Road', 'Hut Road', 'Quarry Road', 'Kaiserschmarrn', 'Rimrock Road', 'Obergrat Trail', 'Krampus', 'East Ridge Trail', 'Canyon Road', 'Slickrock Loop', 'Tea Garden Trail'];      // where a sight goes whose own way is too steep for it now
const GONE = MAP_ID === 'fourwinds' ? { 'Alpine Road': 'Summit Road', 'Cove Trail': 'Coastal Trail', Seaward: 'Bluff Trail', 'Föhn Trail': 'Fog Chute' } : {};
const only = more ? null : process.argv[2];                            // a trail's name: just its wishes
for (const w of more ? MORE[process.argv[3]] : WISHES) {
  if (only && w.t !== only) continue;
  whys = {};
  // The Big Ring's trails were drawn again on 2026-12-29: a wish for one that went is granted on the one that goes that way now, and one from further along than a trail is long starts again from its near end.
  const L = line(GONE[w.t] ?? w.t, w.by); if (!w.by && w.m > L.length - 15) w.m = 25 + w.m % Math.max(1, L.length - 50);
  let got = kinds[w.w](w, L);
  if (!got && w.w === 'sight' && MAP_ID === 'fourwinds') for (const f of [0.55, 0.25, 0.85]) for (let i = 0; i < SPARE.length; i++) if (!got) { const t = SPARE[(i + spared) % SPARE.length]; const S = line(t); got = kinds.sight({ ...w, m: S.length * f }, S); if (got) { got = `on ${t}: ${got}`; spared = (i + spared + 1) % SPARE.length; } }
  if (!got) missed++;
  print.push(`${got ? '  ' : '✗ '}${w.w.padEnd(7)} ${w.t.padEnd(22)} ${String(w.m).padStart(5)}  ${got ?? `NO PLACE ${JSON.stringify(whys)}`}${w.say ? `  (${w.n})` : ''}`);
}
console.error(print.join('\n') + `\n${missed} without a place`);
const lines = (name, list) => `    ${name}: [\n${list.map(o => `      ${Array.isArray(o) ? JSON.stringify(o).replace(/,/g, ', ') : `{ ${Object.entries(o).map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : JSON.stringify(v).replace(/,/g, ', ')}`).join(', ')} }`},`).join('\n')}\n    ],`;
console.log(Object.entries(out).map(([k, v]) => lines(k, v)).join('\n'));
