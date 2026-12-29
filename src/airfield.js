// Long Reach's airfield on Old Chainstay (docs/other-islands.md): where its two hangars, its tower, its windsocks and the old planes in the grass stand, and what of them is solid. Laid with the towns (towns.js), with no dice;
// airfieldMesh.js draws it. Both runways' paint is there too. Places and names are Claude's.
import * as world from './world.js';
import { MAP_ID } from './maps.js';

const W = -Math.PI / 2;                                                              // facing west, to the runway
export const FIELD = MAP_ID !== 'bridges' || !world.RUNWAYS.length ? null : {
  hangars: [{ x: 1137, z: 694, a: W, name: 'LONG REACH', plane: 1 }, { x: 1137, z: 726, a: W, name: 'AIR REPAIR' }],   // `plane`: one in it, in pieces
  tower: { x: 1136, z: 662, a: W },
  socks: [[1096, 676], [1064, 1030], [1141, -1108]],
  hulks: [{ x: 1118, z: 934, a: 2.5, big: 1 }, { x: 1048, z: 640, a: 0.7 }, { x: 1112, z: 1000, a: -1.9, tail: 1 }],
};
export const HANGAR = { w: 18, d: 16, wall: 3.2 };
const at = (p, u, v) => [p.x + Math.cos(p.a) * u + Math.sin(p.a) * v, p.z - Math.sin(p.a) * u + Math.cos(p.a) * v];
let done = false;
export function layAirfield() {
  if (!FIELD || done) return FIELD; done = true;
  const solid = (p, u, v, hw, hd) => { const [x, z] = at(p, u, v); world.addSolid(x, z, Math.sin(p.a), Math.cos(p.a), hw, hd); };          // hw across, hd along
  for (const p of FIELD.hangars) { solid(p, -HANGAR.w / 2, 0, 0.2, HANGAR.d / 2); solid(p, HANGAR.w / 2, 0, 0.2, HANGAR.d / 2); solid(p, 0, -HANGAR.d / 2, HANGAR.w / 2, 0.2); if (p.plane) solid(p, 0, -1, 0.8, 3.4); }
  solid(FIELD.tower, 0, 0, 3, 3);
  for (const p of FIELD.hulks) solid(p, 0, p.big ? -1 : 0, p.big ? 1.3 : 0.7, p.big ? 7.4 : 3);
  return FIELD;
}
export const fieldBoxes = () => !FIELD ? [] : [...FIELD.hangars.map(p => [p.x, p.z, p.a, 11, 10, 9]), [FIELD.tower.x, FIELD.tower.z, 0, 5, 5, 16], ...FIELD.hulks.map(p => p.big ? [p.x, p.z, p.a, 14, 10, 5] : [p.x, p.z, p.a, 6, 5, 3]), ...FIELD.socks.map(([x, z]) => [x, z, 0, 1, 1, 8])];
