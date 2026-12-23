// The Big Ring's towns filled in after everything on the island has its place (Finn, 2026-12-23: "downtown Hollis and Big Ring needs to be
// brought up to the standard of Wrenchburg and the previous map ... in lots of places on the Big Ring"). By hand, with no dice, and clear of
// everything there is to find, talk to or ride: so nothing that was placed moves, and no save loses a thing. No rendering: townMesh.js,
// cityMesh.js and harbourMesh.js draw it, mainstreet.js has what the shops sell.
//
// What a building's `front` can say is in townMesh.js's header. STREET is what lies and stands about the streets: paved ground, kerbs, crossings,
// painted lines, lamps, tables, benches... each list as its drawing's header has it.
import * as world from './world.js';
import { MAP_ID } from './maps.js';

export const STREET = { paved: [], kerbs: [], crossings: [], lines: [], pits: [], fountains: [], posters: [], lamps: [], tables: [], benches: [], tubs: [], racks: [], clocks: [], bunting: [] };

const N = [0, 1], S = [0, -1];                               // on the north side of College Avenue, looking south at it; and the other way
const BRICK = 0x9c5140, DEEP = 0x84402f, ORANGE = 0xb0684a, BROWN = 0x7a5140, CREAM = 0xe6dcc4, SAGE = 0x8fa08a, SLATE = 0x6f7f8c, BUFF = 0xc9a77a;
const shop = (sign, awning, more = {}) => ({ sign, awning, brick: true, ...more });

// Hollis. The buildings that were there, by where they stand, and what they are now.
const HOLLIS_WAS = clock => [
  [-60, -18, { face: N, color: BRICK, h: 7.6, roof: 'flat', porch: false, front: shop(world.WORKSHOPS[0].name, 0xe8742c, { color: 0x2f5d3a, top: 'tank' }) }],
  [-33, -17, { face: N, color: CREAM, h: 7.4, roof: 'flat', porch: false, front: shop('Double Six Café', 0x8c3b2e, { color: 0x5a2f28, blade: 'COFFEE' }) }],
  [-60, 19, { face: S, color: DEEP, h: 10.4, roof: 'flat', porch: false, front: shop('Hollis Square Cycles', 0x2f5d8a, { color: 0x1f3f63, blade: 'BIKES', top: 'stairs' }) }],
  [62, -26, { face: N, color: 0xa05a45, porch: false, front: { kind: 'hall', sign: 'HOLLIS COLLEGE' } }],
  [62, -38, { face: N, color: 0xa05a45, front: { kind: 'tower', clock } }],
  [31, -17, { face: N, color: SLATE, h: 7.4, roof: 'flat', porch: false, front: shop('The Jockey Wheel', 0xe8b64a, { color: 0x26323b }) }],
  [30, 18, { face: S, color: ORANGE, h: 7.6, roof: 'flat', porch: false, front: shop('Bottom Bracket Pizza', 0xb3312f, { color: 0x7a2030, blade: 'PIZZA' }) }],
  [62, 20, { face: S, color: BUFF, h: 9, roof: 'flat', porch: false, front: { kind: 'cinema', sign: 'The Repack', bill: ['ALL SEATS TODAY', 'COASTER BRAKES ON FIRE'] } }],
  [-95, -18, { face: N, color: ORANGE, h: 10.4, roof: 'flat', porch: false, front: shop('The Garment Rack', 0x7a4b8a, { color: 0x4a2f5a, top: 'tank' }) }],
  [-95, 19, { face: S, color: SAGE, h: 9.6, roof: 'flat', porch: false, front: { kind: 'flats', house: true } }],
  [100, -18, { face: N, color: BUFF, h: 9.6, roof: 'flat', porch: false, front: { kind: 'flats', house: true } }],
  [100, 19, { face: S, color: 0x8f9fae, h: 9.6, roof: 'flat', porch: false, front: { kind: 'flats', house: true } }],
  [-18, -62, { face: N, porch: false, color: 0xf2efe6, front: { kind: 'church' } }],
  [-18, -75, { face: N, color: 0xf2efe6, front: { kind: 'tower' } }],
  [14, -12, { face: N, color: 0x3f6b4f, roof: 'low', front: { kind: 'kiosk', sign: 'Hollis News' } }],
  [140, 22, { front: { house: true } }], [-135, 20, { front: { house: true } }], [35, 60, { front: { house: true } }], [-40, 62, { front: { house: true } }],
];
// And the ones in the gaps between them: [x, z, w, d, h, colour, which way it looks, front].
const flats = { kind: 'flats', house: true };
const HOLLIS_NEW = [
  [-84.3, -16.5, 7, 9, 7.4, CREAM, N, shop('Bar Tape Records', 0x26323b, { color: 0x26323b })],
  [-45.5, -17, 9, 10, 10.4, DEEP, N, shop('The Other Big Ring', 0xe8b64a, { color: 0x8a5a1f, blade: 'BAGELS', top: 'chimneys' })],
  [-20.5, -17, 8, 10, 7.4, 0xe0b9a4, N, shop('Burnt Caramel', 0xd98a9a, { color: 0x7a4a2a, blade: 'ICES' })],
  [15, -25, 12, 8, 7.6, BROWN, N, shop('Big Ring Books', 0x35543a, { color: 0x22402e, blade: 'BOOKS', top: 'stairs' })],
  [42.4, -16.5, 8, 9, 10.4, BRICK, N, shop('Granny Gear', 0xc8553d, { color: 0x5a2f28 })],
  [81.5, -17, 8, 10, 7.6, SAGE, N, shop('Flat & Clipped', 0x2f7fb8, { color: 0x24435a })],
  [90, -17, 6.4, 10, 10.4, DEEP, N, shop('Cable Pull', 0x8c3b2e, { color: 0x3a241c, blade: 'ESPRESSO' })],
  [-81.5, 18, 9, 10, 10.4, BRICK, S, shop('Hoods & Drops', 0x3a4668, { color: 0x26304a, top: 'chimneys' })],
  [-72, 18, 7, 10, 7.4, CREAM, S, shop('Round & True', 0x3aa35a, { color: 0x22402e })],
  [40.5, 18, 8, 10, 10.4, BROWN, S, shop('The Stopping Place', 0xd7263d, { color: 0x7a2030, top: 'tank' })],
  [49, 18, 7, 10, 7.4, SLATE, S, shop('Thumbshifter & Sons', 0xe8b64a, { color: 0x26323b })],
  [76, 18.5, 8, 11, 9.6, 0xc98a6a, S, flats], [87, 18.5, 8.6, 11, 9.6, 0xe0cf9a, S, flats],
  [-108.5, 18.5, 8.6, 11, 9.6, 0xc9a08a, S, flats], [-119.5, 18.5, 8.6, 11, 9.6, 0xd9cf9a, S, flats], [114, 18.5, 8.6, 11, 9.6, 0xb5705a, S, flats], [125.5, 18.5, 8.6, 11, 9.6, 0xdccaa0, S, flats],
  [14, -46, 10, 9, 9.6, 0x9fb0a0, [-1, 0], flats], [14, -58, 10, 9, 9.6, 0xd9b48a, [-1, 0], flats],
];
const HOLLIS = {
  paved: [
    [-106, -12, -3.4, -3.5], [3.4, -12, 106, -3.5], [-125, 3.5, -3.4, 13], [3.4, 3.5, 131, 13],                      // College Avenue's sidewalks
    [3.4, 13, 25, 28, 'sett'], [3.4, -21, 25.4, -12, 'sett'], [48, -18, 76, -12, 'sett'],                             // the square, the newsstand's corner, the college's steps
    [-6.6, 13, -3.4, 50], [3.4, 28, 9.4, 44], [-6.6, -70, -3.4, -12], [3.4, -66, 6.6, -21], [-23, -54, -6.6, -50.5],   // and Church Street's, with the church's path
  ],
  kerbs: [[-106, -3.55, -5, -3.55], [5, -3.55, 106, -3.55], [-125, 3.55, -5, 3.55], [5, 3.55, 131, 3.55], [-3.4, 5, -3.4, 50], [3.4, 5, 3.4, 44], [-3.4, -70, -3.4, -5], [3.4, -66, 3.4, -5]],
  crossings: [[-5.4, 0, true], [5.4, 0, true], [0, -5.4], [0, 7.4], [-52, 0, true], [62, 0, true]],
  lines: [[-104, 0, -58, 0], [-46, 0, -8, 0], [8, 0, 58, 0], [66, 0, 104, 0]],
  fountains: [[20.6, 24, 1.9]],
  posters: [[6, -14.5], [6.4, 14.6]],
  lamps: [[-97, -5, -97, 5], [-69, -5, -69, 5], [-41, -5, -41, 5], [-27, -5, -27, 5], [15, -5, 15, 5], [43, -5, 43, 5], [71, -5, 71, 5], [99, -5, 99, 5], [-4.6, 30, 4.6, 30], [-4.6, -22, 4.6, -22], [-4.6, -44, 4.6, -44], [8, 14.4, 23.6, 21]],
  tables: [[-47.6, -9.8, 0xe8b64a], [-43.4, -9.8, 0xe8b64a], [-37.4, -9.9, 0x8c3b2e], [-28.8, -9.9, 0x8c3b2e], [-22.4, -9.9, 0xd98a9a], [27, 10.6, 0xb3312f], [33, 10.6, 0xb3312f], [88.4, -9.9, 0x8c3b2e], [21.6, 16.4, 0x35543a], [22.6, -18.2, 0x35543a]],
  benches: [[8.4, 19, Math.PI / 2], [8.4, 23.4, Math.PI / 2], [14.6, 26.6, Math.PI], [20.6, 20.6, 0], [10.2, -17.4, Math.PI / 4], [56, -10, 0], [70, -10, 0], [-66, 6, Math.PI], [-26.6, 5.9, Math.PI], [80, 6, Math.PI], [46, -6, 0], [-5.2, 38, Math.PI / 2], [5.2, -34, -Math.PI / 2]],
  tubs: [[5.2, 13.8], [23.8, 13.8], [4.6, 27], [24, 27.2], [50, -13], [54, -13], [70, -13], [74, -13], [-90, -11], [-80, -11], [-50, -11], [36.8, -11], [47, -11], [94, -11], [-86.6, 12], [-77, 12], [-67.8, 12], [36.6, 12], [45, 12], [53, 12], [10, -20], [20, -20]],
  racks: [[-70, -5.6, 0], [-48, 6, 0], [-56, 6, 0], [36, -6, 0], [6.2, 22, Math.PI / 2], [92, 6, 0], [-88, 6, 0], [57, 6, 0]],
  clocks: [[5.4, 5.6]],
  bunting: [],
};

export function layTowns({ clock = true } = {}) {
  for (const k in STREET) STREET[k].length = 0;
  if (MAP_ID !== 'fourwinds') return;
  for (const [x, z, now] of HOLLIS_WAS(clock)) Object.assign(world.BUILDINGS.find(b => b.x === x && b.z === z), now);
  for (const [x, z, w, d, h, color, face, front] of HOLLIS_NEW) world.BUILDINGS.push({ x, z, w, d, h, color, face, roof: 'flat', front });
  for (const k in HOLLIS) STREET[k].push(...HOLLIS[k]);
  for (const [x0, z0, x1, z1] of STREET.paved) world.pave(x0, z0, x1, z1);
  for (const t of world.TREES) if (world.pavedAt(t[0], t[1])) STREET.pits.push([t[0], t[1]]);
  for (const list of [world.PLANTS, world.BUSHES]) {          // no goldenrod up through the bricks or the shop floors
    const keep = list.filter(p => !world.pavedAt(p[0], p[1]) && !HOLLIS_NEW.some(([x, z, w, d]) => Math.abs(p[0] - x) < w / 2 + 0.6 && Math.abs(p[1] - z) < d / 2 + 0.6));
    if (keep.length < list.length) { list.length = 0; for (const p of keep) list.push(p); }
  }
  for (const [x, z, r] of STREET.fountains) world.addSolid(x, z, 0, 1, r * 0.85, r * 0.85);
  for (const [x, z] of STREET.posters) world.addSolid(x, z, 0, 1, 0.5, 0.5);
}
