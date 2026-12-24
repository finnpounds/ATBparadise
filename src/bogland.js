// Where the cranberry bogs lie, and the ground cleared for them. No rendering (bogs.js draws them and says what they are).
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { placePatch } from './forage.js';

// Beds on maps there already were: level open ground by a trail, found by looking for it (a turned rectangle all grass, nothing built within 3 m,
// under half a metre from its lowest corner to its highest). a: the way its long side runs, from +z towards +x.
const BEDS = {
  tutorial: [{ n: 'Shore Road bog', x: 106, z: -229, w: 22, d: 13, a: -1.82 }],
  bridges: [{ n: 'Corners bog', x: 840, z: -45, w: 22, d: 13, a: 2.47 }],
  ridgegap: [{ n: 'Beaver Meadow bog', x: -748, z: 411, w: 22, d: 13, a: 1.02 }],
};
// A bed's own ground: at(u, v) is the spot u metres along it and v across; level is where its vines lie, at the height of the highest ground in it.
export function bogFrame(B) {
  const s = Math.sin(B.a ?? 0), c = Math.cos(B.a ?? 0), at = (u, v) => [B.x + s * u + c * v, B.z + c * u - s * v];
  let level = -Infinity;
  for (let u = -B.w / 2; u <= B.w / 2; u++) for (let v = -B.d / 2; v <= B.d / 2; v++) level = Math.max(level, world.height(...at(u, v)));
  return { at, level: level + 0.1 };
}
export const bedOf = (x, z, more = 0) => world.BOGS.find(B => { const s = Math.sin(B.a ?? 0), c = Math.cos(B.a ?? 0), dx = x - B.x, dz = z - B.z; return Math.abs(dx * s + dz * c) < B.w / 2 + more && Math.abs(dx * c - dz * s) < B.d / 2 + more; });
let laid = false;
// After everything else stands: trees, bushes and plants come off the beds, and there are cranberries to pick along the bank.
export function layBogs() {
  if (laid) return;
  laid = true;
  world.BOGS.push(...(BEDS[MAP_ID] ?? []));
  if (!world.BOGS.length) return;
  world.clearTrees((x, z) => !!bedOf(x, z, 2.5));
  for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const p of list) if (!bedOf(p[0], p[1], 1.6)) list[n++] = p; list.length = n; }
  for (const B of world.BOGS) { const { at } = bogFrame(B); for (const [u, v] of [[-0.3, 0.5], [0.25, 0.5], [-0.1, -0.5], [0.38, -0.5]]) { const [x, z] = at(u * B.w, Math.sign(v) * (B.d / 2 + 1.9)); if (world.surfaceAt(x, z) === 'grass' && !world.blocked(x, z)) placePatch('cranberry', +x.toFixed(1), +z.toFixed(1)); } }
}
