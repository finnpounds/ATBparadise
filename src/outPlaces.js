// Homespoke's small places (smallPlaces.js), put on the islands that were made without any (Finn, 2026-12-28: "just make the world richer with more to do"): a big swing, kites to borrow,
// a row of bells beside a trail, a step to float paper boats from. Laid late (main.js, check.mjs) on open ground nothing had, with no dice, so nothing placed moved; found by tools/outspots.mjs, picked by hand.
// Once laid they are world.PIECES like any other: ownBuildings.js draws them, smallPlay.js plays them.
import { MAP_ID } from './maps.js';
import { LAID, plotAt } from './homePlots.js';

// Ways of their own, down to a place: ways.js wears them into the grass.
const POOL_WAY = [64.3, 238.5, 62.5, 241.5, 60.7, 244.5, 59.5, 247.5, 58.5, 250.5, 58, 253.5, 58, 256.5, 58, 259.5, 58.2, 262.5, 59, 265.5, 59.5, 268.5];
export const WALKS = { tutorial: [POOL_WAY] };
export const OUT = {
  tutorial: [['bigSwing', 348, 30, 1.2, {}], ['kiteRack', 354, -210, 1, {}], ['boatStep', 74.8, 62, 3.6, {}], ['bellFence', 0, 0, 0, { along: 'Shore Road', from: 655, side: -1, at: [-250, -173] }],
    // What there is over the drawbridge: lanterns down to a hot pool on the beach.
    ['hotSpring', 60, 276, 0, {}], ['lanternWood', 0, 0, 0, { along: 'the pool', pts: POOL_WAY, half: 0.7, every: 7 }]],
  // On the clifftop where Barn Burner ends and the shelf down the Palisades begins; by Falls Brook, a third of the way down Seven Falls; on Loon Pond, across from the loon; by the quarry, for after a swim; and along the road into town.
  bridges: [['bigSwing', -14, -398, 0.4, {}], ['kiteRack', 107, -379, 0, {}], ['musicMill', 454, -368, 2.36, {}], ['boatStep', 556.9, 621.8, 2.8, {}], ['hotSpring', -206, 738, 0.8, {}], ['bellFence', 0, 0, 0, { along: 'Talus Traverse', from: 345, side: 1, at: [51, -324] }]],
  // Out on the headland; and by Kasumi Lake.
  fourwinds: [['bigSwing', -946, -22, 5.6, {}], ['kiteRack', -1024, 8, 4.7, {}], ['hotSpring', 674, -526, 0, {}], ['bellFence', 0, 0, 0, { along: 'Kasumi Lake Loop', from: 395, side: -1, at: [541, -485] }]],
  // The shore under Skip Tooth, which had nothing for over a mile: a pool, kites and paper boats, and a trail along to them.
  highflange: [['hotSpring', 510, -654, 2.4, {}], ['kiteRack', 531.5, -623.5, 0, {}], ['boatStep', 443, -706.2, 3.6, {}]],
  wheelhouse: [['bigSwing', 44, -286, 0, {}], ['hotSpring', 122, -226, 0, {}], ['kiteRack', 140, -640, 0, {}], ['boatStep', -56.4, 187, 1.6, {}], ['bellFence', 0, 0, 0, { along: 'Lake Loop', from: 305, side: -1, at: [33, -248] }]],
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
  world.clearLanes(list.flatMap(([k, x, z, a]) => LAID[k] ? [] : [[x, z, x + Math.sin(a) * (k === 'bigSwing' ? 7 : 1.5), z + Math.cos(a) * (k === 'bigSwing' ? 7 : 1.5), k === 'boatStep' ? 2.4 : k === 'hotSpring' ? 5 : 3.6]]));
  if (floors.length) world.setFloors(floors); world.feetAt(was);
  return list;
}
