// The planes' flying, without the game (`node tools/planecheck.mjs`; check.mjs runs it): each one up, round, over and down again, over flat ground and water, and the drone up a hill by itself.
import { CRAFT, createPlane, stepPlane, carry } from '../src/plane.js';
export function checkPlanes(say = () => {}) {
  const bad = [];
  for (const [kind, C] of Object.entries(CRAFT)) {
    const on = C.water ? 'water' : 'land', over = () => ({ y: 0, kind: on }), p = createPlane(0, 0, 0, 0, on, kind), got = new Set();
    const fly = (secs, input) => { for (let i = 0; i < secs * 60; i++) { stepPlane(p, 1 / 60, typeof input === 'function' ? input(i / 60) : input, over); for (const e of p.events) got.add(e); if (![p.x, p.y, p.z, ...p.q].every(Number.isFinite) || p.y < -0.5) { bad.push(`${C.name} is nowhere: ${p.y}`); return; } } };
    fly(C.hover ? 4 : 14, C.hover ? { power: 1 } : { power: 1, pitch: -0.3 }); if (p.on || p.y < 3) bad.push(`${C.name} does not get up (${p.y.toFixed(1)} m)`);
    if (C.drone) { fly(3, { power: 1 }); fly(1.2, { roll: 1, free: true }); if (!got.has('flip')) bad.push(`${C.name} does not flip`); }
    else {
      if (C.hover) { fly(1 / 60, { swap: true }); fly(5, {}); if (p.mode !== 'wing') bad.push(`${C.name} does not go on to its wings`); }
      fly(9, { pitch: -1, power: 1 }); fly(3, {}); if (p.y < 60) bad.push(`${C.name} climbs to ${p.y.toFixed(0)} m only`);
      const h = p.heading; fly(2, { roll: 1 }); if (Math.sin(p.heading - h) > -0.3) bad.push(`${C.name} does not turn right with the stick right`);
      fly(3, {}); fly(0.2 + Math.PI * 2 / C.roll, { roll: 1, free: true }); fly(2, {}); if (!got.has('barrel')) bad.push(`${C.name} does not roll`);
      let done = false; got.delete('loop'); fly(9, () => { done ||= got.has('loop'); return done ? {} : { pitch: -0.6, free: true, power: 1 }; }); if (!got.has('loop')) bad.push(`${C.name} does not loop`);
      if (C.vector > 0.5) { fly(6, { pitch: -0.5, power: 1 }); fly(3, {}); fly(2.6, { side: 1, free: true, power: -1 }); fly(2, {}); if (!got.has('spin')) bad.push(`${C.name} does not spin flat`); }
      fly(3, {}); if (Math.abs(p.bank) > 0.1 || Math.abs(p.nose) > 0.15) bad.push(`${C.name} does not find level let go of`);
      let low = Infinity; fly(16, () => { low = Math.min(low, p.y); return { pitch: 1 }; }); if (low < 0.5) bad.push(`${C.name} dives into the ground (${low.toFixed(1)} m)`);
      if (C.hover) { fly(1 / 60, { swap: true }); fly(4, {}); }
    }
    fly(90, { power: -1 }); fly(3, {}); if (p.on !== on || Math.abs(p.v) > 1) bad.push(`${C.name} does not come down and stop (${p.on} ${p.y.toFixed(1)} m, ${p.v.toFixed(1)} m/s)`);
    say(`${C.name}: ${[...got].join(', ')}`);
  }
  // Up 80 m of hill over 400, with a wood on it 12 m high.
  const hill = (x, z) => { const y = 80 * Math.max(0, Math.min(1, z / 400)); return z > 150 && z < 250 ? { y: y + 12, kind: 'rough', low: y } : { y, kind: 'land' }; }, d = createPlane(0, 0, 0, 1, 'land', 'flatpedal'), to = { x: 20, z: 420 };
  let t = 0, there = false, least = Infinity; for (; t < 90 && !there; t += 1 / 60) { there = carry(d, 1 / 60, to, hill); if (d.z > 10 && d.z < 400) least = Math.min(least, d.y - hill(d.x, d.z).y); }
  if (!there || Math.hypot(d.x - to.x, d.z - to.z) > 4) bad.push('the drone does not take you up a hill'); if (least < 1) bad.push(`the drone brushes the woods on its way up (${least.toFixed(1)} m)`);
  say(`the drone, 440 yards and 260 ft up: ${t.toFixed(0)} s`);
  return bad;
}
if (process.argv[1]?.endsWith('planecheck.mjs')) { const bad = checkPlanes(console.log); console.log(bad.join('\n') || 'fine'); process.exit(bad.length ? 1 : 0); }
