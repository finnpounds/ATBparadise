// Long Reach's airfield on Old Chainstay (docs/other-islands.md): where its two hangars, its tower, its windsocks and the old planes in the grass stand, and what of them is solid. Laid with the towns (towns.js), with no dice;
// airfieldMesh.js draws it. Both runways' paint is there too. Places and names are Claude's.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { STRIPS } from './planespots.js';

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
export const fieldBoxes = () => laid ? [[STRIP.x, STRIP.z, STRIP.a, SHED.w / 2 + 0.5, SHED.d / 2 + 0.5, 6], [...STRIP.sock, 0, 1, 1, 7]] : !FIELD ? [] : [...FIELD.hangars.map(p => [p.x, p.z, p.a, 11, 10, 9]), [FIELD.tower.x, FIELD.tower.z, 0, 5, 5, 16], ...FIELD.hulks.map(p => p.big ? [p.x, p.z, p.a, 14, 10, 5] : [p.x, p.z, p.a, 6, 5, 3]), ...FIELD.socks.map(([x, z]) => [x, z, 0, 1, 1, 8])];


// The other islands' small airstrips (Finn, 2027-01-01: "like hollis could have a little airstrip with all that extra land around it. maybe small town airstrips or basic infrastructure for them that's well built into everything else"): a hangar the size of a barn, a gravel strip
// with mown grass and white stones down both sides, a windsock, and a lane to the nearest trail or road. An island with no level ground long enough has the hangar and the windsock. Found by tools/planespots.mjs, laid late with no dice. docs/planes.md, "Where they wait".
const NAME = { fourwinds: 'HOLLIS FIELD', paradise: 'LAKE ROAD AIRSTRIP', ridgegap: 'NOTCH FIELD', tutorial: 'RINGHAM FLYERS', driftless: 'RIDGEVILLE FIELD', fellsisland: 'SHEEPFOLD FIELD', highland: 'RUBHA AIRSTRIP', redwood: 'ELK MEADOW FIELD', volcano: 'RED CONE FIELD',
  strade: 'CAMPO SAN GIMIGNELLO', fattire: 'MORAINE FIELD', wheelhouse: 'GOLDEN HOUR FLYERS', homespoke: 'LOW TIDE FIELD', harvard: 'GARDEN STREET FIELD', dropout: 'EUCALYPTUS FIELD', highflange: 'LONG SPOKE FIELD' };      // after the town or the road beside it
export const SHED = { w: 12, d: 10 };
const spot = STRIPS[MAP_ID];
export const STRIP = !spot ? null : { ...spot, a: spot.h, name: NAME[MAP_ID] ?? 'AIRFIELD', sock: null, pump: null, half: 4.2 };
const on = (u, v) => [STRIP.strip[0] + Math.sin(STRIP.strip[2]) * u + Math.cos(STRIP.strip[2]) * v, STRIP.strip[1] + Math.cos(STRIP.strip[2]) * u - Math.sin(STRIP.strip[2]) * v];      // u along the strip, v across
if (STRIP) { STRIP.sock = at(STRIP, -SHED.w / 2 - 2.6, 3); STRIP.pump = at(STRIP, SHED.w / 2 + 1.6, 3.2); if (STRIP.strip) STRIP.on = on; }
// The strip, the way onto it and the lane, as the ground is told of them.
export function stripWays() {
  if (!STRIP) return [];
  const out = [{ surface: 'gravel', half: 2.6, pts: [...at(STRIP, -2.6, 6), ...at(STRIP, 2.6, 6)] }, ...[-3.4, 0, 3.4].map(u => ({ surface: 'gravel', half: 2.4, pts: [...at(STRIP, u, -2.8), ...at(STRIP, u, 4.5)] }))];      // (the last three: its floor) if (STRIP.lane) out.push({ surface: 'gravel', half: 1.5, pts: STRIP.lane });
  if (STRIP.strip) { const [x, z, , L] = STRIP.strip, [fx, fz] = at(STRIP, 0, 7), s = Math.sin(STRIP.strip[2]), c = Math.cos(STRIP.strip[2]), u = Math.max(4, Math.min(L - 4, (fx - x) * s + (fz - z) * c)); out.push({ surface: 'gravel', half: STRIP.half, pts: [...on(-8, 0), ...on(L, 0)] }, { surface: 'gravel', half: 2.6, pts: [fx, fz, ...on(u, 0)] }); }
  return out;
}
let laid = false;
export function layStrips(w, off) {
  if (!STRIP || off || laid) return STRIP; laid = true;
  const was = w.feetAt(null), solid = (u, v, hw, hd) => { const [x, z] = at(STRIP, u, v); w.addSolid(x, z, Math.sin(STRIP.a), Math.cos(STRIP.a), hw, hd); }, W = SHED.w / 2, D = SHED.d / 2, lanes = [[...at(STRIP, 0, -3), ...at(STRIP, 0, 7), 8]];
  for (const q of stripWays()) for (let i = 0; i + 3 < q.pts.length; i += 2) lanes.push([...q.pts.slice(i, i + 4), q.half + (q.half > 3 ? 3 : 0.5)]);
  w.clearLanes(lanes); w.treadWays(stripWays());
  for (const [ax, az, bx, bz, r] of lanes) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4); for (let i = 0; i <= n; i++) w.MOWN.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, r]); }
  solid(-W, 0, 0.2, D); solid(W, 0, 0.2, D); solid(0, -D, W, 0.2); { const [x, z] = STRIP.pump; w.addSolid(x, z, Math.sin(STRIP.a), Math.cos(STRIP.a), 0.5, 0.35); }
  w.feetAt(was); return STRIP;
}