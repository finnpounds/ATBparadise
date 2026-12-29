// The new town centers (Finn, 2026-12-29: "honestly there could be more like this on the story islands overall"; of the eight drawings, "These are all awesome to do them."): one an island, or two or three.
// Each is a file of data; here is the laying of them, the same for all: floors, solids, ground paved and cleared. No rendering, no dice. centersMesh.js draws them, centersfolk.js runs them. docs/centers.md.
// Laid last by main.js and check.mjs, so nothing placed before them moves. Metres; a way `a` looks along (sin a, cos a), as everywhere.
import { MAP_ID } from './maps.js';
import { RING } from './ringhamRing.js';
import { CABLE } from './cableStreet.js';
import { INFIELD } from './velodrome.js';
import { STRAIT } from './straitStreet.js';
import { SPILL } from './damStreet.js';
import { CINDER } from './cinderRow.js';
import { KEEL } from './keelStreet.js';
import { OUTCROP } from './graniteStreet.js';
import { TUMBLE } from './dirtStreet.js';
import { UNDERHANG } from './cliffStreet.js';
import { TIDEWALK } from './stairStreet.js';
import { BOTHSIDES } from './gorgeStreet.js';

// NOT_YET: Little Ringham's waits until Story mode has been played with it there; the other four are drawn for new land of their islands that is not in the game yet, and move up into ALL_CENTERS with it.
export const NOT_YET = [RING, CABLE, INFIELD, STRAIT, SPILL], ALL_CENTERS = [CINDER, KEEL, OUTCROP, TUMBLE, UNDERHANG, TIDEWALK, BOTHSIDES], CENTERS = [];      // all there are, and the ones on this island once they are laid

export function layCenters(world) {
  if (CENTERS.length) return CENTERS;
  for (const T of ALL_CENTERS) {
    if (T.map !== MAP_ID) continue;
    CENTERS.push(T);
    const box = (x, z, a, w, d, h, y) => world.addSolid(x, z, Math.sin(a), Math.cos(a), w / 2, d / 2, h, h === undefined ? undefined : y + h, T.bridge ? y : undefined);      // over a bridge's lower way, nothing on it goes down to the ground
    if (T.ground) world.setGround(T.ground);
    if (T.bridge) Object.assign(world.BRIDGES.find(b => b.name === T.bridge.name), { w: T.bridge.w, ya: T.bridge.y, yb: T.bridge.y, under: true, own: T.id });      // a covered bridge that is a street: drawn with the rest of it
    world.clearLanes(T.clear);
    world.setFloors(T.floors.map(({ deep, color, ...f }) => ({ k: 'center', ...f })));
    for (const h of T.houses) { const k = h.arcade ?? 0, s = Math.sin(h.a), c = Math.cos(h.a); h.top ? world.addSolid(h.x, h.z, s, c, h.w / 2, h.d / 2, Infinity, h.top) : world.addSolid(h.x - s * k / 2, h.z - c * k / 2, s, c, h.w / 2, (h.d - k) / 2, Infinity, Infinity, T.ground || h.hung ? h.y : undefined);
      if (k) for (let i = 0, m = Math.max(2, Math.round(h.w / 2.9)); i <= m; i++) { const u = -h.w / 2 + 0.25 + i * (h.w - 0.5) / m, v = h.d / 2 - 0.28; box(h.x + c * u + s * v, h.z - s * u + c * v, h.a, 0.5, 0.5); } }      // the pillars of its arcade
    for (const q of T.solids ?? []) if (q.top) world.addSolid(q.x, q.z, Math.sin(q.a), Math.cos(q.a), q.w / 2, q.d / 2, Infinity, q.top); else box(q.x, q.z, q.a, q.w, q.d, q.h, q.h === undefined ? 0 : world.height(q.x, q.z));
    for (const [x0, z0, x1, z1, over] of [...T.walls ?? [], ...T.rails ?? []]) {      // a rail's solid in lengths of 3 m, for one down a slope is no higher than itself at either end
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 3)), ux = (x1 - x0) / l, uz = (z1 - z0) / l;
      for (let k = 0; k < n; k++) { const at = e => world.height(x0 + ux * l * (k + e) / n, z0 + uz * l * (k + e) / n), m = (k + 0.5) / n; world.addSolid(x0 + ux * l * m, z0 + uz * l * m, uz, -ux, l / n / 2, 0.15, Infinity, Math.max(at(0.02), at(0.5), at(0.98)) + 1.1, over ? Math.min(at(0.02), at(0.98)) - 0.3 : undefined); }      // over: one goes under it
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
