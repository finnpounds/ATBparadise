// Where the cranberry bogs lie, and the ground cleared for them. No rendering (bogs.js draws them and says what they are).
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { placePatch } from './forage.js';

// Beds on maps there already were: level open ground by a trail, found by looking for it (a turned rectangle all grass, nothing built within 3 m,
// under half a metre from its lowest corner to its highest). a: the way its long side runs, from +z towards +x.
const BEDS = {
  tutorial: [{ n: 'Shore Road bog', x: 106, z: -229, w: 22, d: 13, a: -1.82, wild: true }],
  bridges: [{ n: 'Corners bog', x: 840, z: -45, w: 22, d: 13, a: 2.47 }],
  ridgegap: [{ n: 'Beaver Meadow bog', x: -748, z: 411, w: 22, d: 13, a: 1.02, wild: true }],
};
// A wild one (`wild`) has no straight side: its edge wanders in and out inside the same rectangle, never the same twice. rim(t) is its edge at the angle t.
// The rest are a farm's, square.
const wander = (B, t) => { const p = B.x * 0.7 + B.z * 1.3; return 0.8 + 0.09 * Math.sin(2 * t + p) + 0.06 * Math.sin(3 * t + p * 1.7) + 0.05 * Math.sin(5 * t + p * 2.3); };
export const rim = (B, t, more = 0) => { const k = wander(B, t); return [Math.sin(t) * (B.w / 2 * k + more), Math.cos(t) * (B.d / 2 * k * 1.06 + more)]; };
// A bed's own ground: at(u, v) is the spot u metres along it and v across; level is where its vines lie, at the height of the highest ground in it.
export function bogFrame(B) {
  const s = Math.sin(B.a ?? 0), c = Math.cos(B.a ?? 0), at = (u, v) => [B.x + s * u + c * v, B.z + c * u - s * v];
  let level = -Infinity;
  for (let u = -B.w / 2; u <= B.w / 2; u++) for (let v = -B.d / 2; v <= B.d / 2; v++) if (!B.wild || Math.hypot(u, v) < Math.hypot(...rim(B, Math.atan2(u / B.w, v / B.d)))) level = Math.max(level, world.height(...at(u, v)));
  return { at, level: level + (B.wild ? 0.04 : 0.1) };
}
export const bedOf = (x, z, more = 0) => world.BOGS.find(B => {
  const s = Math.sin(B.a ?? 0), c = Math.cos(B.a ?? 0), dx = x - B.x, dz = z - B.z, u = dx * s + dz * c, v = dx * c - dz * s;
  if (Math.abs(u) >= B.w / 2 + more || Math.abs(v) >= B.d / 2 + more) return false;
  return !B.wild || Math.hypot(u, v) < Math.hypot(...rim(B, Math.atan2(u / B.w, v / B.d), more));
});
let laid = false;
// After everything else stands: trees, bushes and plants come off the beds, and there are cranberries to pick along the bank.
export function layBogs() {
  if (laid) return;
  laid = true;
  world.BOGS.push(...(BEDS[MAP_ID] ?? []));
  if (!world.BOGS.length) return;
  world.clearTrees((x, z) => !!bedOf(x, z, 2.5));
  for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const p of list) if (!bedOf(p[0], p[1], 1.6)) list[n++] = p; list.length = n; }
  for (const B of world.BOGS) {
    const { at } = bogFrame(B), clear = (x, z) => world.surfaceAt(x, z) === 'grass' && !world.blocked(x, z), round = x => +x.toFixed(1);
    const banks = B.wild ? [0.5, 1.9, 3.3, 5.2].map(t => rim(B, t, 1.9)) : [[-0.3, 0.5], [0.25, 0.5], [-0.1, -0.5], [0.38, -0.5]].map(([u, v]) => [u * B.w, Math.sign(v) * (B.d / 2 + 1.9)]);
    for (const [u, v] of banks) { const [x, z] = at(u, v); if (clear(x, z)) placePatch('cranberry', round(x), round(z)); }
    // Reeds and sedges stand in clumps round a wild one, half in it.
    if (B.wild) for (let i = 0; i < 26; i++) {
      const t = i * 2.4 + 0.5 * Math.sin(i * 7), [x, z] = at(...rim(B, t, 0.3 + 0.9 * Math.sin(i * 3.7) ** 2));
      if (Math.sin(t * 3 + B.x) > -0.45 && clear(x, z)) world.PLANTS.push([x, z, 0.7 + 0.35 * Math.sin(i * 5.1) ** 2, world.PLANT_KINDS.indexOf(i % 5 === 0 ? 'swampshrub' : i % 3 ? 'sedge' : 'cattail')]);
    }
  }
}
