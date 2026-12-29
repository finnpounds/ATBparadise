// Every log bridge can be ground (Finn, 2026-12-29: "You gotta be able to grind all log bridges"): each log or ladder beside a trail (world.SKINNIES) and each timber bridge over a gap (world.CROSSINGS)
// is hopped onto as a rider would, from both ends, straight and from each side, at three paces, slid to its end and come off on the wheels. Ridden along with no hop, by every number, it is as if there were nothing to grind.
// And the top of a log is for riding ("you should still be able to ride on top of them. But if you like go to the side, you'll start grinding it and you can pop off"): a hop with the stick let be comes down on it again,
// wavering on it starts nothing, steered to its edge it is slid along that side, and a hop pops off it.
// check.mjs runs it, so a new one that can't be ground stops a release; alone: MAP=redwood node tools/logcheck.mjs
import { fileURLToPath } from 'node:url';
const DT = 1 / 60, NOT = ['rope', 'cable', 'river'];       // the bridges whose sides are ropes, or a city's stone
export async function checkLogs(world) {
  const { stepBike, createBike } = await import('../src/physics.js'), { layLogGrinds, RAILS } = await import('../src/grindspots.js'), { at, DRAG } = await import('../src/grind.js');
  const bad = [], slid = [], was = world.feetAt(null), t0 = performance.now(); let short = 0, edges = 0;
  for (const c of world.CROSSINGS) if (!RAILS[c.style] && !NOT.includes(c.style)) bad.push(`${c.name} is a ${c.style} bridge: how high are its rails (RAILS, grindspots.js)?`);
  layLogGrinds();
  const logs = world.GRINDS.filter(g => g.deck), rails = world.GRINDS.filter(g => g.timber), bare = { ...world, GRINDS: [] };
  for (const s of world.SKINNIES) if (logs.filter(g => g.deck === s).length !== 1) bad.push(`the ${s.kind} on ${s.trail} is not there to grind`);
  for (const c of world.CROSSINGS) if (RAILS[c.style] && rails.filter(g => g.bridge === c).length !== 2) bad.push(`${c.name} is not there to grind`);
  // Ride at a line from `back` metres before its end, `side` metres to the right of it as you go; hop at `when` metres along it, the stick toward it by `steer` till it holds.
  const ride = (g, way, { v, back, side = 0, steer = 0, when = null, w = world, pedal = 0, wild = false, tap = false, veer = 0, edge = 0, pop = 0 }) => {
    world.feetAt(null);
    const [x, , z, ux, uz] = at(g, way > 0 ? 0 : g.len), dx = ux * way, dz = uz * way, b = createBike(x - dx * back - dz * side, z - dz * back + dx * side, Math.atan2(dx, dz), w), o = { b, run: 0, on: false, hit: 0, crash: '', u: 0, track: [], down: 0, off: '', from: 0, v: 0 };
    b.vx = dx * v; b.vz = dz * v; let hopped = false;
    for (let t = 0; t < 14; t += DT) {      // (to 10 m past its end; 16 where the ground there rolls and the wheels leave it once more)
      o.u = (b.x - x) * dx + (b.z - z) * dz; const go = when !== null && !hopped && o.u >= when && b.grounded; hopped ||= go;
      if (go && veer) { const c = Math.cos(veer), s = Math.sin(veer); [b.vx, b.vz] = [b.vx * c + b.vz * s, b.vz * c - b.vx * s]; b.heading += veer; }
      world.feetAt(b.y, b.x, b.z);
      stepBike(b, { pedal: hopped ? 0 : wild ? pedal : Math.hypot(b.vx, b.vz) < v ? 1 : 0, brake: 0, steer: edge && !o.on && b.grounded && o.u > 2.5 ? edge : b.grind || o.on || !hopped ? wild ? 0.1 * Math.sin(t * 5) : 0 : steer, stand: wild && t % 1 < 0.3 ? 1 : 0, hop: go || pop && b.grind?.run > pop ? 1 : 0, hopHeld: hopped && !o.on && !(tap && b.vy < 3) ? 1 : 0 }, DT, w);
      if (wild) o.track.push(b.x, b.y, b.z, b.vx, b.vz, b.heading, b.lean);
      if (!o.on && b.grounded && o.u > 0 && world.onSkinny(b.x, b.z)?.skinny === g.deck) { o.last = o.u; o.top ||= hopped; }
      if (b.grind) { o.side = Math.sign(b.grind.side) * way; o.kind = b.grind.kind; if (b.grind.g !== g) { o.off = 'took hold of something else'; } if (!o.on) { o.from = b.grind.dir > 0 ? b.grind.s : g.len - b.grind.s; o.v = b.grind.v; } o.on = true; o.run = b.grind.run; } else if (o.on) o.down += b.grounded ? DT : 0;
      if (o.u < g.len + 1.5) o.hit = Math.max(o.hit, b.hit); if (b.looped) { o.crash = b.crash || 'fell'; break; }
      if (o.down > 0.25 || o.u > g.len + (o.on && o.down < 0.2 ? 16 : 10) || hopped && !o.on && b.grounded && o.u > when + 9) break;
    }
    return o;
  };
  const tried = (what, g, way, how) => {
    // As far as its speed takes it over the ups and downs of it, or to the end. It may take hold a hop's length on, no later.
    let r = ride(g, way, how); for (const d of [-0.8, 0.8]) if (!r.on) r = ride(g, way, { ...how, when: how.when + d });   // (come down on the very foot of it: hopped a stride sooner, or later)
    const late = Math.max(0, how.when) + how.v * 1.2, all = g.len - r.from; let can = 0, e = r.v ** 2 / 2; slid.push(r.run / all || 0);
    for (; can < all && e > 0.6; can += 0.1) { const s = r.from + can; e -= 0.98 * (at(g, way > 0 ? s : g.len - s)[5] * way + DRAG[g.kind]); }
    if (can < all) short++;
    if (!r.on || r.from > late || r.run < Math.min(all - 0.2, can * 0.85 - 0.3) || r.crash || r.hit > 2 || r.off || r.down < 0.2) bad.push(`${what}, way ${way}, ${how.v} m/s, hopped at ${how.when.toFixed(1)} from ${how.side ?? 0} m to the side: ${r.on ? `on at ${r.from.toFixed(1)}, ` : ''}slid ${r.run.toFixed(1)} of ${g.len.toFixed(1)} m${r.crash && `, ${r.crash}`}${r.hit > 2 ? `, hit something at ${r.hit.toFixed(1)}` : ''}${r.off && `, ${r.off}`}${r.on && r.down < 0.2 ? ', never came down' : ''}`);
  };
  for (const g of logs) for (const way of [1, -1]) {
    const s = g.deck, what = `the ${s.kind} on ${s.trail} at ${s.a.map(Math.round)}`;
    for (const v of [4, 6, 8]) {
      tried(what, g, way, { v, back: s.ramp + 5, when: -0.35 * v, steer: 0.5 * way });                                  // straight at it
      for (const side of [0.6, -0.6]) tried(what, g, way, { v, back: 6, side, steer: -Math.sign(side) * 0.6, when: -0.35 * v });   // from the tread beside it, and the other way
      if (v < 6 || g.len > 10) tried(what, g, way, { v, back: s.ramp + 5, when: 2, tap: v > 6, steer: -0.5 });       // and riding along it already (a full hop at 18 mph goes clean over a short one)
    }
    for (const v of [4, 6]) if (g.len > 7) { const r = ride(g, way, { v, back: s.ramp + 5, when: 1, tap: true }); if (r.on || !r.top || r.crash) bad.push(`${what}, way ${way}, ${v} m/s: hopped on its top with the stick let be, it ${r.on ? 'takes hold' : 'does not land there'}`); }
    for (const v of [3, 5, 8]) for (const edge of [0.5, -0.5, 1, -1]) {                                 // steered to its edge from the top
      const r = ride(g, way, { v, back: s.ramp + 5, edge }), q = ride(g, way, { v, back: s.ramp + 5, edge, pop: 1 }), how = `${what}, way ${way}, ${v} m/s, steered ${edge} off its edge`;
      if (!r.on && r.last > g.len - 1.5) continue;                                                     // (a steep ramp threw it most of the way along: it ran out of log)
      edges++; if (!r.on || r.from > 2.5 + v * 0.9 || r.side !== Math.sign(edge) || r.kind !== 'Pedal grind' || r.crash || r.hit > 3.5 || r.down < 0.2) bad.push(`${how}: ${r.on ? `on at ${r.from.toFixed(1)}, side ${r.side}, slid ${r.run.toFixed(1)} of ${g.len.toFixed(1)}, hit ${r.hit.toFixed(1)}` : 'rides off'} ${r.crash}`);
      if (q.on && (q.crash || q.hit > 3.5 || q.down < 0.2)) bad.push(`${how}, popped off: ${q.crash || (q.hit > 3.5 ? `hit ${q.hit.toFixed(1)}` : 'never came down')}`);
    }
    for (const veer of [0.25, -0.25]) if (ride(g, way, { v: 6, back: s.ramp + 5, when: 2, veer }).on) bad.push(`${what}: hopped off to the side, it takes hold`);
    if (s.kind === 'log') for (const side of [0.3, -0.3]) tried(what, g, way, { v: 6, back: 6, side, when: -2.1 });              // near enough straight over it, the stick let be (a ladder can be higher than its side lets you over so)
    for (const [v, pedal] of [[3, 1], [6, 0], [8, 1]]) { const how = { v, pedal, back: s.ramp + 5, wild: true }, a = ride(g, way, how), b = ride(g, way, { ...how, w: bare }); if (a.on || a.track.join() !== b.track.join()) bad.push(`${what}: only ridden along at ${v} m/s it is not as it was`); }
  }
  for (const g of rails) {
    const c = g.bridge;
    if (!c.open) { const r = ride(g, 1, { v: 6, back: 5, when: -2 }); if (r.on) bad.push(`${c.name}'s rail is there while it is broken`); world.mendCrossing(world.CROSSINGS.indexOf(c)); }
    for (const way of [1, -1]) {
      for (const v of [4, 6, 8]) tried(c.name, g, way, { v, back: 0, side: g.inner * way * 0.7, steer: -g.inner * way * 0.6, when: 0.4 });
      for (const side of [0.7, c.w / 2]) for (const [v, pedal] of [[3, 1], [7, 0]]) { const how = { v, pedal, back: 0, side: g.inner * way * side, wild: true }, a = ride(g, way, how), b = ride(g, way, { ...how, w: bare }); if (a.on || a.track.join() !== b.track.join()) bad.push(`${c.name}: only ridden over at ${v} m/s it is not as it was`); }
    }
  }
  // On skis and on a horse, whose own rules take the same list (railslide.js): straight at each log from both ends, with a hop. They need not catch every one, but most.
  const { newSkier, stepSki } = await import('../src/ski.js'), { newHorse, stepHorse } = await import('../src/horse.js'), others = { skis: [0, 0], horse: [0, 0] };
  for (const g of logs) for (const way of [1, -1]) {
    const [x, , z, ux, uz] = at(g, way > 0 ? 0 : g.len), dx = ux * way, dz = uz * way, face = Math.atan2(dx, dz), got = (who, run) => { others[who][1]++; if (run > g.len * 0.4) others[who][0]++; };
    world.feetAt(null); const s = newSkier(x - dx * 8, z - dz * 8, face, world); s.vx = dx * 7; s.vz = dz * 7; s.still = false; let run = 0;
    for (let t = 0; t < 5 && (s.x - x) * dx + (s.z - z) * dz < g.len; t += DT) { stepSki(s, { hop: (s.x - x) * dx + (s.z - z) * dz < -1.9 }, DT, world); if (s.rail) run = s.rail.run; } got('skis', run);
    const h = newHorse(x - dx * 14, z - dz * 14, face, world); run = 0;
    for (let t = 0; t < 6; t += DT) { const u = (h.x - x) * dx + (h.z - z) * dz; if (u > g.len + 1) break; const ax = x + dx * (u + 6) - h.x, az = z + dz * (u + 6) - h.z, l = Math.hypot(ax, az) || 1; stepHorse(h, { dx: ax / l, dz: az / l, m: 1, run: false, jump: u > -5.5 && u < -3.5 }, DT, world); if (h.rail) run = h.rail.run; } got('horse', run);
  }
  for (const [who, [n, of]] of Object.entries(others)) if (n < of * 0.7) bad.push(`${who}: only ${n} of ${of} logs slid`);
  world.feetAt(was);
  return { others, bad: [...new Set(bad)], logs: logs.length, bridges: rails.length / 2, tries: slid.length, edges, short, ms: performance.now() - t0, slid: slid.reduce((a, r) => a + r, 0) / (slid.length || 1) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { land } = await import('./lastland.mjs'), say = console.log; console.log = () => {}; await land(); console.log = say;
  const r = await checkLogs(await import('../src/world.js')); console.log(process.env.MAP, `${r.logs} logs and ladders, ${r.bridges} timber bridges, ${r.tries} grinds, ${r.edges} off the edge, ${(r.slid * 100).toFixed(0)}% slid on average, ${r.short} too slow to reach the end, ${(r.ms / 1000).toFixed(1)} s, ${JSON.stringify(r.others)}, ${r.bad.length} bad`); console.log(r.bad.slice(0, +(process.env.FAILS || 12)).join('\n')); process.exitCode = r.bad.length ? 1 : 0;
}
