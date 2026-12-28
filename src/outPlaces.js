// Homespoke's small places (smallPlaces.js), put on the islands that were made without any (Finn, 2026-12-28: "just make the world richer with more to do"): a big swing, kites to borrow,
// a row of bells beside a trail, a step to float paper boats from. Laid late (main.js, check.mjs) on open ground nothing had, with no dice, so nothing placed moved; found by tools/outspots.mjs, picked by hand.
// Once laid they are world.PIECES like any other: ownBuildings.js draws them, smallPlay.js plays them.
import { MAP_ID } from './maps.js';
import { plotAt } from './homePlots.js';

export const OUT = {
  tutorial: [['bigSwing', 348, 30, 1.2, {}], ['kiteRack', 354, -210, 1, {}], ['boatStep', 74.8, 62, 3.6, {}], ['bellFence', 0, 0, 0, { along: 'Shore Road', from: 655, side: -1, at: [-250, -173] }]],
  wheelhouse: [['bigSwing', 44, -286, 0, {}], ['kiteRack', 140, -640, 0, {}], ['boatStep', -56.4, 187, 1.6, {}], ['bellFence', 0, 0, 0, { along: 'Lake Loop', from: 295, side: -1, at: [33, -248] }]],
};
let done = false;
export function layOut(world) {
  const list = OUT[MAP_ID] ?? []; if (done || !list.length) return list; done = true;
  const was = world.feetAt(null), floors = [];
  for (const [k, x, z, a, o] of list) {
    world.PIECES.push([k, x, z, a, o]); const s = Math.sin(a), c = Math.cos(a), y = world.height(x, z, false);        // (plotAt stands its boxes)
    for (const f of plotAt(world, k, x, z, a, o).size.floors) floors.push({ k, x: x + f.x * c + f.z * s, z: z - f.x * s + f.z * c, s, c, hw: f.w / 2, hd: f.d / 2, y: y + f.y, fall: 0, rail: 0 });
  }
  // Bushes that stood there make way, and out in front of the swing.
  world.clearLanes(list.flatMap(([k, x, z, a]) => k === 'bellFence' ? [] : [[x, z, x + Math.sin(a) * (k === 'bigSwing' ? 7 : 1.5), z + Math.cos(a) * (k === 'bigSwing' ? 7 : 1.5), k === 'boatStep' ? 2.4 : 3.6]]));
  if (floors.length) world.setFloors(floors); world.feetAt(was);
  return list;
}
