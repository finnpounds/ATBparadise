// The water's edge as small animals see it, with no drawing: the banks frogs sit on, and the fallen logs painted turtles sun
// on. Found from the finished world with no dice, so nothing placed moved. pondlife.js draws them; check.mjs looks at each log.
import * as world from './world.js';
import { BODIES } from './fishing.js';
import { launches } from './boats.js';
import { holes } from './swim.js';

const wet = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice'; };
export const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

export const isSea = b => b.area > 4e5 || /\b(bay|sea|sound|ocean)\b/i.test(b.name);
// The banks, looked up by 40 m square: { x, z, dx, dz (out over the water), y (the water), still }.
const CELL = 40, cellOf = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
export function banks() {
  const grid = new Map(), all = [];
  for (const body of BODIES) {
    if (isSea(body)) continue;                     // no frogs in salt water
    const still = body.kind !== 'brook' && body.kind !== 'river';
    for (const { p, y } of body.pieces) for (let i = 0, carry = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length, ex = p[j] - p[i], ez = p[j + 1] - p[i + 1], len = Math.hypot(ex, ez);
      for (carry += len; carry >= 4; carry -= 4) {
        const k = 1 - Math.min(1, (carry - 4) / len), x = p[i] + ex * k, z = p[i + 1] + ez * k, nx = -ez / len, nz = ex / len;
        const a = wet(x + nx * 1.6, z + nz * 1.6), b = wet(x - nx * 1.6, z - nz * 1.6);
        if (a === b) continue;                     // where two pieces of a stream meet, or no water by here after all
        const s = a ? 1 : -1, q = { x, z, dx: nx * s, dz: nz * s, y, still, body };
        all.push(q);
        const c = cellOf(x, z); grid.get(c)?.push(q) ?? grid.set(c, [q]);
      }
    }
  }
  return { all, near(x, z) { const out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...grid.get(cellOf(x + i * CELL, z + j * CELL)) ?? []); return out; } };
}
// The turtles' logs: fallen in off the bank, one about every 120 m of still shore, three on one water, sixteen a map at most.
export const LOGS = 16;
export function logs(all = banks().all) {
  const out = [], off = [...launches().map(l => [l.x, l.z, 18]), ...holes().map(h => [h.x, h.z, 24])];
  for (const q of all.filter(q => q.still).sort((a, b) => hash(a.x, a.z) - hash(b.x, b.z))) {
    if (out.length >= LOGS) break;
    if (out.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 120) || out.filter(o => o.body === q.body).length >= 3 || off.some(([x, z, r]) => Math.hypot(x - q.x, z - q.z) < r)) continue;
    const turn = (hash(q.z, q.x) - 0.5) * 1.1, dx = q.dx * Math.cos(turn) - q.dz * Math.sin(turn), dz = q.dx * Math.sin(turn) + q.dz * Math.cos(turn), len = 3.6 + 2 * hash(q.x + 1, q.z);
    if (![0.35, 0.7, 1.1].every(k => wet(q.x + dx * len * k, q.z + dz * len * k)) || world.nearestPath(q.x, q.z)[0] < 5) continue;
    out.push({ ...q, dx, dz, len, r: 0.17 + 0.07 * hash(q.x, q.z + 1) });
  }
  return out;
}
