// The new town centers (Finn, 2026-12-29: "honestly there could be more like this on the story islands overall"; of the eight drawings, "These are all awesome to do them."): one an island, or two or three.
// Each is a file of data; here is the laying of them, the same for all: floors, solids, ground paved and cleared. No rendering, no dice. centersMesh.js draws them, centersfolk.js runs them. docs/centers.md.
// Laid last by main.js and check.mjs, so nothing placed before them moves. Metres; a way `a` looks along (sin a, cos a), as everywhere.
import { MAP_ID } from './maps.js';
import { RING } from './ringhamRing.js';

export const ALL_CENTERS = [RING], CENTERS = [];      // all there are, and the ones on this island once they are laid

export function layCenters(world) {
  if (CENTERS.length) return CENTERS;
  for (const T of ALL_CENTERS) {
    if (T.map !== MAP_ID) continue;
    CENTERS.push(T);
    const box = (x, z, a, w, d, h, y) => world.addSolid(x, z, Math.sin(a), Math.cos(a), w / 2, d / 2, h, h === undefined ? undefined : y + h);
    world.clearLanes(T.clear);
    world.setFloors(T.floors.map(({ deep, color, ...f }) => ({ k: 'center', ...f })));
    for (const h of T.houses) box(h.x, h.z, h.a, h.w, h.d);
    for (const [x0, z0, x1, z1] of [...T.walls ?? [], ...T.rails ?? []]) {      // a rail's solid in lengths of 3 m, for one down a slope is no higher than itself at either end
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 3)), ux = (x1 - x0) / l, uz = (z1 - z0) / l;
      for (let k = 0; k < n; k++) { const at = e => world.height(x0 + ux * l * (k + e) / n, z0 + uz * l * (k + e) / n), m = (k + 0.5) / n; world.addSolid(x0 + ux * l * m, z0 + uz * l * m, uz, -ux, l / n / 2, 0.15, Infinity, Math.max(at(0.02), at(0.5), at(0.98)) + 1.1); }
    }
    for (const [x, z] of T.harbour?.tables ?? []) box(x, z, 0, 0.9, 0.9, 0.8, world.height(x, z));
    for (const [x, z, a] of T.seats ?? []) box(x, z, a, 1.8, 0.45, 0.5, world.height(x, z));
    for (const [x, z] of T.lamps ?? []) box(x, z, 0, 0.18, 0.18);
    for (const o of T.openings ?? []) { const br = world.BRIDGES.find(b => b.name === o.bridge); br.sides = { '-1': [0, br.len], 1: [0, br.len], ...br.sides, [o.side]: [o.from, o.to] }; }
    world.treadWays(T.treads);
  }
  return CENTERS;
}
// Its paving, as whatever grows is told of it: none comes up through it.
export const centerWays = () => CENTERS.flatMap(T => T.treads);
