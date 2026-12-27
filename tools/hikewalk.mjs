// Somebody on foot sent along a footpath (src/hikes.js), both ways, by the rules they walk by in the game (src/footwork.js). Used by tools/hikespots.mjs, which keeps
// only the ones that can be walked, and by check.mjs. Returns what went wrong, '' if nothing.
import { stepWalker, createWalker } from '../src/footwork.js';
export function walkHike(h, world, DT = 1 / 60) {
  const land = { stand: world.standOn, blocked: world.walkBlocked }, line = [];
  for (const p of h.parts) for (const q of p.k === 'deck' ? p.knots : h.pts.slice(p.a, p.b + 1)) line.push(q);
  for (const list of [line, [...line].reverse()]) {
    const [x, z] = list[0], me = createWalker(x, world.height(x, z), z); let best = Infinity, still = 0;
    for (let i = 1; i < list.length;) {
      const dx = list[i][0] - me.x, dz = list[i][1] - me.z, d = Math.hypot(dx, dz); if (d < 0.5) { i++; best = Infinity; still = 0; continue; }
      if (d < best - 0.01) { best = d; still = 0; } else if (++still > 90) return `stuck at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}, ${(me.y - world.height(me.x, me.z, false)).toFixed(1)} m up, going ${(dx / d).toFixed(1)}, ${(dz / d).toFixed(1)}, held by ${JSON.stringify(world.walkBlocked(me.x + dx / d * 0.3, me.z + dz / d * 0.3, me.y))} on ${JSON.stringify(world.FLOORS.filter(f => Math.hypot(f.x - me.x, f.z - me.z) < 5).map(f => ({ ...f, k: undefined })))}`;
      stepWalker(me, { dx: dx / d, dz: dz / d, m: 1, run: list !== line, jump: false }, DT, land);
      if (me.y < world.height(me.x, me.z) - 0.05) return `under the ground at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`;
      if (world.surfaceAt(me.x, me.z) === 'water') return `in the water at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`;
    }
  }
  return '';
}
