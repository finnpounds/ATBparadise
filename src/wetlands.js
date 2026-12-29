// What Wrenchberg's new water left standing (Finn, 2026-12-29: "make anything that gets sunk cool"): a village in Steeple Water with its church steeple out of the lake and its ridges just awash,
// lamps still lit down there at night; the beavers' dams and lodges on their three ponds; a cabin on the edge of Peeper Swamp. Places are Claude's. Data here; wetlandsMesh.js draws it. No dice.
import * as world from './world.js';
import { MAP_ID } from './maps.js';

export const WET = MAP_ID !== 'wheelhouse' || !world.BOARDWALKS.length ? null : {
  // [x, z, turn]. A house: how far its ridge stands over the water.
  church: [312, 204, 0.5], houses: [[296, 216, 0.5, 0.75], [300, 188, 0.62, 0.35], [326, 218, 0.42, 1.05], [333, 196, 0.5, 0.5]], street: [[288, 200], [303, 209], [318, 217], [332, 226]],
  lodges: [[588, -318], [530, -458], [652, -402]], dams: [[[600, -371], [612, -367], [624, -365], [636, -365], [650, -368]], [[644, -293], [653, -288], [661, -279]]],
  cabin: [607, 428, Math.PI / 2],
};
let done = false;
export function layWetlands() {
  if (!WET || done) return WET; done = true;
  const [x, z, a] = WET.cabin; world.addSolid(x, z, Math.sin(a), Math.cos(a), 2.3, 1.9);
  for (const [cx, cz, t] of [WET.church, ...WET.houses]) world.addSolid(cx, cz, Math.sin(t), Math.cos(t), 2, 2);
  return WET;
}
// For clearance.js: [x, z, turn, half across, half along, up].
export const wetBoxes = () => !WET ? [] : [[...WET.church, 3, 6, 14], ...WET.houses.map(([x, z, a]) => [x, z, a, 3, 4, 3]), ...WET.lodges.map(([x, z]) => [x, z, 0, 3, 3, 3]), [...WET.cabin, 3.6, 4.6, 6]];
