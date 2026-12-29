// Rides the carved lines (src/swoops.js) from end to end as a steady hand does: it looks 6 m ahead, pedals up to `pace` m/s and never brakes
// for a bend. MAP=fourwinds node tools/swoopride.mjs prints each line at four paces, then what tools/slam.mjs makes of its banks (minutes; V=9 for one speed). check.mjs rides them too.
const DT = 1 / 60, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// { time, average, worst: farthest from the line (m), air: longest time off the ground (s), braked: share of the time, crash }
export function rideLine(world, P, { pts }, pace, { look = 6, gain = 2.5, feet = false } = {}) {
  const n = pts.length, h = Math.atan2(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]), b = P.createBike(...pts[0], h, world);
  b.vx = Math.sin(h) * 5; b.vz = Math.cos(h) * 5;
  let at = 0, t = 0, worst = 0, air = 0, longest = 0, braked = 0, far = 0, crash = null;
  while (at < n - 4 && t < n && !crash) {
    let near = Infinity, k = at;
    for (let i = at; i < Math.min(n, at + 14); i++) { const d = Math.hypot(pts[i][0] - b.x, pts[i][1] - b.z); if (d < near) { near = d; k = i; } }
    at = k; worst = Math.max(worst, near);
    if (near > 12) crash = `lost the line ${at * 2} m along`;
    const v = Math.hypot(b.vx, b.vz), to = pts[Math.min(n - 1, at + Math.round(look / 2))], err = wrap(Math.atan2(to[0] - b.x, to[1] - b.z) - b.heading), fast = v > pace + 3;
    if (feet) world.feetAt(b.y, b.x, b.z);                    // where one way goes over another, as main.js does
    P.stepBike(b, { pedal: v < pace ? 1 : 0, brake: fast ? 0.4 : 0, steer: Math.max(-1, Math.min(1, -err * gain)) }, DT, world);
    crash ??= b.crash ?? null;
    air = b.grounded ? 0 : air + DT; longest = Math.max(longest, air);
    if (fast) braked += DT;
    far += v * DT; t += DT;
  }
  return { time: t, average: far / t, worst, air: longest, braked: braked / t, crash: crash || (at < n - 4 ? 'never got there' : null) };
}

if (process.argv[1]?.endsWith('swoopride.mjs')) {
  const world = await import('../src/world.js'), P = await import('../src/physics.js'), { slamBerms, lightBerms, calmBerms, say } = await import('./slam.mjs');
  const { rangeGround } = await import('../src/venues.js'), { trailKeep } = await import('../src/trailkeep.js'), { trailStill } = await import('../src/trailstill.js'), { layFills } = await import('../src/fills.js'), { laySwoops } = await import('../src/swoops.js');
  world.layLateTrails(); world.openTrails(trailKeep(), trailStill()); world.benchTrails(rangeGround()); layFills();
  const lines = laySwoops();
  for (const l of lines.filter(l => l.path)) for (const pace of [5, 7, 9, 11]) {
    const r = rideLine(world, P, l, pace);
    console.log(`${l.name.padEnd(14)} ${l.pts.length * 2} m at ${pace} m/s: ${r.time.toFixed(0)} s, ${r.average.toFixed(1)} m/s, ${r.worst.toFixed(1)} m off at most, ${r.air.toFixed(2)} s of air, ${Math.round(r.braked * 100)}% braked${r.crash ? ', ' + r.crash : ''}`);
  }
  // (handed over as a list, never by changing world.BERMS: the bike finds its berms by their places in that)
  const banks = { ...world, BERMS: lines.flatMap(l => l.berms) };
  for (const v of process.env.V ? [+process.env.V] : [5, 7, 9, 11]) console.log(`${banks.BERMS.length} banks at ${v} m/s, stick right over: ${say(slamBerms(banks, P, v, 0))}\n   over the top with a light stick ${lightBerms(banks, P, v, 0.3).filter(r => r.over).length}, none ${lightBerms(banks, P, v, 0).filter(r => r.over).length}; swings a second with no stick ${Math.max(...calmBerms(banks, P, v))}`);
}
