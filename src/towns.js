// The Big Ring's towns filled in after everything on the island has its place (Finn, 2026-12-23: "downtown Hollis and Big Ring needs to be
// brought up to the standard of Wrenchburg and the previous map ... in lots of places on the Big Ring"). By hand, with no dice, and clear of
// everything there is to find, talk to or ride: so nothing that was placed moves, and no save loses a thing. No rendering: townMesh.js,
// cityMesh.js and harbourMesh.js draw it, mainstreet.js has what the shops sell.
//
// What a building's `front` can say is in townMesh.js's header. STREET is what lies and stands about the streets: paved ground, kerbs, crossings,
// painted lines, lamps, tables, benches... each list as its drawing's header has it.
import { layAirfield } from './airfield.js';
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { MATT } from './bespoke.js';

export const STREET = { paved: [], kerbs: [], crossings: [], lines: [], pits: [], fountains: [], posters: [], lamps: [], tables: [], benches: [], tubs: [], racks: [], clocks: [], bunting: [], pots: [], props: [] };
// The same a town at a time, { name, buildings, street }, Hollis first: main.js draws each by itself. Empty on every other map.
export const TOWNS = [];
// The PROPS (countryMesh.js) big enough that a bike or a walker goes round them: half their width and half their depth.
const SOLID = { trough: [1.5, 0.5], maypole: [0.35, 0.35], woodpile: [1.7, 0.5], haycart: [0.85, 1.35], toro: [0.4, 0.4], vending: [0.55, 0.4], barrel: [0.35, 0.35], oven: [1, 1], dory: [0.7, 1.75], surfrack: [1.3, 0.25], skis: [1.2, 0.25], shrine: [0.8, 0.8] };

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
  [-95, 19, { face: S, color: SAGE, h: 9.6, roof: 'flat', porch: false, front: shop(MATT.brand, 0xd9483b, { color: 0x26323b, blade: 'CLOTHES' }) }],
  [100, -18, { face: N, color: BUFF, h: 9.6, roof: 'flat', porch: false, front: { kind: 'flats', house: true } }],
  [100, 19, { face: S, color: 0x8f9fae, h: 9.6, roof: 'flat', porch: false, front: { kind: 'flats', house: true } }],
  [-18, -62, { face: N, porch: false, color: 0xf2efe6, front: { kind: 'church' } }],
  [-18, -75, { face: N, color: 0xf2efe6, front: { kind: 'tower' } }],
  [14, -12, { face: N, color: 0x3f6b4f, roof: 'low', front: { kind: 'kiosk', sign: 'Hollis News' } }],
  [140, 22, { front: { house: true } }], [-135, 20, { front: { house: true } }], [35, 60, { front: { house: true } }], [-40, 62, { h: 3.6, front: { house: true } }],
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

// The smaller towns, each built the way its country builds (countryMesh.js): `was` the buildings that were there, by where they stand, `now` the new
// ones, `street` what is laid and what stands about. `sign` is a shop of mainstreet.js's; one with no sign is a house.
const E = [1, 0], O = [-1, 0], cut = { porch: false };
const chalet = (sign, color) => ({ kind: 'chalet', ...(sign ? { sign, color } : { house: true }) });
const machiya = (sign, awning, color) => ({ kind: 'machiya', ...(sign && { sign, awning, color }) });
const adobe = (sign, color) => ({ kind: 'adobe', ...(sign && { sign, color }) });
const shingle = (sign, awning, color) => ({ kind: 'shingle', ...(sign ? { sign, awning, color } : { house: true }) });
const cay = (sign, color) => ({ kind: 'cay', ...(sign && { sign, color }) });
const SHAKE = 0x6b5138, TILES = 0x3c444e, SLATES = 0x6c6f6c, THATCH = 0xc9a254;
const LIME = 0xf1ecdf, BUTTER = 0xefdfb4, ROSE = 0xe9cdb8, PALE = 0xe9e1cd, SOOT = 0x6a5140, CLAY = 0xc98b5e, PINK = 0xd19a76, OCHRE = 0xd2a262;
const TOWNSHIPS = [
  { name: 'Obergrat', tiles: SHAKE,
    was: [[-431, -807, { ...cut, color: BUTTER, face: N, front: chalet('Gasthof Obergrat', 0x7a2030) }], [-413, -807, { ...cut, h: 5.8, color: LIME, face: N, front: chalet('Studs & Spikes', 0x24435a) }],
      [-431, -822, { ...cut, h: 5.6, color: LIME, face: N, front: chalet() }], [-416, -819, { ...cut, h: 5.4, color: ROSE, face: N, front: chalet() }]],
    now: [[-402.8, -808, 8, 9, 5.8, ROSE, N, chalet('The Wax Room', 0x35543a)], [-390, -807, 9, 10, 6, LIME, N, chalet()], [-401.6, -821, 9, 8, 5.6, BUTTER, N, chalet()], [-436.6, -773, 9, 8, 5.8, LIME, S, chalet()], [-452, -772, 9, 8, 5.6, ROSE, S, chalet()]],
    street: { paved: [[-438, -802.4, -405, -795.5, 'sett'], [-405, -803.4, -381, -800, 'sett']],
      lamps: [[-437, -796.2, -425.6, -796.2], [-416.4, -796.2, -405.8, -796.2]], tables: [[-435.4, -799.6, 0xd7263d], [-427, -799.6, 0xd7263d]], benches: [[-424.6, -801.4, 0], [-409, -800.6, 0], [-394.6, -801.2, 0]],
      tubs: [[-419.4, -801.6], [-404.4, -802.4], [-395.4, -802.6]], racks: [[-411.4, -796.6, 0], [-433, -796.4, 0]],
      props: [['maypole', -421, -798], ['trough', -397, -801, 0], ['skis', -418.6, -795.9, 0], ['woodpile', -420.4, -807, Math.PI / 2], ['haycart', -427, -785, 0.5]] } },
  { name: 'The Alm', tiles: SHAKE,
    was: [[67, -924, { ...cut, color: BUTTER, face: O, front: chalet('The Alm Hut', 0x35543a) }]],
    now: [[70, -936, 8, 9, 5.6, LIME, O, chalet('Snow Blind', 0x24435a)], [84, -922, 9, 8, 5.6, ROSE, N, chalet()], [84, -934, 9, 8, 5.4, LIME, N, chalet()]],
    street: { paved: [[55, -930, 60, -918.6, 'sett']], lamps: [[55.6, -929.2, 55.6, -919.4]], tables: [[57.4, -923.2, 0x35543a], [57.4, -926.6, 0x35543a]], benches: [], tubs: [[65.2, -931.4], [59.4, -923.4]], racks: [[62.4, -933.4, Math.PI / 2]],
      props: [['trough', 58, -929, Math.PI / 2], ['woodpile', 76.6, -929.4, 0], ['haycart', 77, -912, 0.8]] } },
  { name: 'Momiji', tiles: TILES,
    was: [[885, 72, { ...cut, color: PALE, face: N, front: machiya('Momiji Tea House', 0xb3402e, 0x3a2620) }], [867, 99, { ...cut, h: 4.8, color: 0xdfe3da, face: S, front: { ...machiya('Kasumi Sento', 0x2f5f8f, 0x24435a), top: 'flue' } }],
      [846, 63, { ...cut, h: 4.8, color: PALE, face: N, front: machiya('Furoshiki Bags', 0x6b4a8a, 0x3a2a4a) }], [837, 105, { ...cut, color: SOOT, face: S, front: machiya('Showa Cycle Parts', 0xd8a23a, 0x26323b) }]],
    now: [[889.4, 112.8, 9, 8, 4.8, PALE, S, machiya('Keirin Corner', 0x1f6a4a, 0x203a30)], [878, 113.4, 9, 8, 4.8, SOOT, S, machiya()], [906, 73, 9, 9, 4.8, SOOT, N, machiya()], [873, 44, 8, 9, 4.6, PALE, O, machiya()], [873, 33.5, 8, 9, 4.8, SOOT, O, machiya()], [851, 40, 9, 9, 4.6, PALE, E, machiya()]],
    street: { paved: [[878, 76.6, 892, 80.4, 'sett'], [862.4, 91, 871.6, 95.4, 'sett'], [826.4, 82.6, 835.6, 86.4, 'sett'], [830.4, 96, 843.4, 100.4, 'sett'], [884, 105.6, 893, 107.9, 'sett']],
      lamps: [[879, 78.6, 891, 78.6, 'paper'], [863.2, 92, 870.8, 92, 'paper'], [831.4, 96.6, 842.6, 96.6, 'paper']], tables: [], benches: [[835.4, 84.4, -Math.PI / 2 + 0.4], [842.8, 98.8, Math.PI]], tubs: [[884.8, 107.2]], racks: [[893.6, 78.6, Math.PI / 2], [861.6, 93.6, Math.PI / 2]],
      props: [['parasol', 889.8, 80, 0], ['parasol', 881.4, 80, 0], ['toro', 877.4, 77.4], ['toro', 892.8, 81.4], ['vending', 831, 99.8, Math.PI], ['vending', 895.4, 111.6, Math.PI], ['bamboo', 896, 71], ['bamboo', 873.4, 95.2], ['bamboo', 826, 83.4], ['toro', 873, 92], ['shrine', 902, 82, Math.PI]] } },
  { name: 'Shiosai', tiles: TILES,
    was: [[1294, 238, { ...cut, h: 4.8, color: PALE, face: N, front: machiya('Shiosai Shokudo', 0xb3402e, 0x26323b) }], [1312, 262, { ...cut, h: 4.8, color: 0x7f9298, face: S, front: machiya('Tide & Tackle', 0x2f5f8f, 0x24435a) }], [1282, 244, { ...cut, h: 4.8, color: PALE, face: N, front: machiya('Shaved Ice Shiosai', 0x3f9fc0, 0x2f5f8f) }]],
    now: [[1290, 220, 9, 8, 4.8, SOOT, N, machiya()], [1302.5, 220, 9, 8, 4.6, PALE, N, machiya()], [1324, 253, 9, 8, 4.8, PALE, O, machiya()], [1272, 245, 8, 9, 4.6, SOOT, E, machiya()]],
    street: { paved: [[1291.6, 245.1, 1302.4, 249, 'sett'], [1278.6, 247.1, 1285.4, 250.2, 'sett']], lamps: [[1292.2, 248.4, 1301.6, 248.4, 'paper']], tables: [], benches: [[1292.4, 247, Math.PI / 2 - 0.5]], tubs: [], racks: [[1303.6, 247, Math.PI / 2]],
      props: [['parasol', 1299.6, 247.6, 0], ['vending', 1286.6, 247.8, 0], ['floats', 1306.6, 258.6], ['dory', 1318.8, 262, 0.2], ['toro', 1290.6, 249.4], ['bamboo', 1303.4, 238], ['crates', 1316.8, 257.4, 0.2]] } },
  { name: 'Redrock', roof: 'flat', trim: 0xe0b48a,
    was: [[112, 860, { ...cut, h: 4.4, color: CLAY, face: E, front: adobe('Redrock Cantina', 0x8c2f26) }], [145, 851, { ...cut, h: 4.2, color: OCHRE, face: O, front: adobe('The Wide Brim', 0x24605c) }], [115, 845, { ...cut, h: 4.2, color: PINK, face: E, front: adobe('Loaded', 0x7a4a1f) }]],
    now: [[150, 835, 10, 8, 4, PINK, O, adobe()], [162, 852, 9, 9, 3.8, CLAY, O, adobe()], [115, 832, 8, 8, 3.8, OCHRE, E, adobe()]],
    street: { paved: [[118.1, 854, 123.4, 866, 'slab'], [119.1, 841, 123.6, 849, 'slab'], [135.5, 846, 140.4, 856, 'slab']], lamps: [[122.6, 855, 122.6, 865]], tables: [[121.4, 857.6, 0xe8742c], [121.4, 862.4, 0x2f9a95]], benches: [[137.8, 847.6, 0], [121.6, 847.8, Math.PI]], tubs: [], racks: [[121.8, 852, Math.PI / 2], [138, 857.4, 0]],
      props: [['cactus', 118.9, 866.6], ['cactus', 119, 853.4], ['cactus', 139.6, 845.4], ['cactus', 119.8, 840.2], ['wagonwheel', 119.2, 850.4, Math.PI / 2], ['barrel', 119.1, 851.8], ['hitch', 138.4, 860.6, Math.PI / 2], ['oven', 115.4, 868.4, Math.PI / 2], ['barrel', 140, 856.8], ['haycart', 156, 843, 0.7]] } },
  { name: 'Driftwood', tiles: SLATES,
    was: [[-961, 234, { ...cut, h: 5.4, color: 0xb9bcb0, face: N, front: shingle('The Chowder House', 0xd9604c, 0x7a2a26) }], [-970, 249, { ...cut, h: 4.8, color: 0x9fb8c0, face: E, front: shingle('Driftwood Tackle', 0x2f7fb8, 0x24435a) }], [-979, 237, { ...cut, h: 4.8, color: 0xc9b79a, face: E, front: shingle('Rust Never Sleeps', 0xc2682c, 0x6a3a22) }], [-973, 261, { ...cut, h: 4, color: 0xd8cfae, face: E, front: shingle() }]],
    now: [[-952.5, 219, 9, 7, 4, 0x9fb8c0, O, shingle()], [-965, 218.5, 7, 7, 5.4, 0xe2ddd0, S, shingle()], [-978, 226.5, 8, 7, 4, 0xb9c4a4, E, shingle()], [-984, 263, 8, 8, 5.4, 0xc9b79a, E, shingle()]],
    street: { paved: [[-965, 237.6, -957, 241, 'boards'], [-963.9, 245.6, -961, 252.4, 'boards'], [-974.4, 233, -970.5, 240.8, 'boards']], lamps: [[-964.6, 240.6, -957.4, 240.6]], tables: [[-962.6, 239.6, 0xd9604c], [-959, 239.6, 0x2f7fb8]], benches: [[-971.6, 243.4, Math.PI / 2]], tubs: [[-963.2, 253.4], [-973.8, 232.2]], racks: [[-955, 239, Math.PI / 2]], pots: [[-966.2, 237.8], [-966.4, 236.2], [-963.2, 254.8]],
      props: [['dory', -938, 254.6, 1.1], ['floats', -955.4, 236.4], ['floats', -963.2, 244.6], ['crates', -973.4, 242.2, Math.PI / 2], ['dory', -986, 243.6, 0.2], ['deckchair', -941.4, 253.4, 0.3], ['deckchair', -942.8, 253.6, 0.1]] } },
  { name: 'Mango Cay', tiles: THATCH,
    was: [[-1344, -334, { ...cut, h: 3.7, color: 0xf2c14e, face: O, front: cay('Mango Stand', 0xc8442c) }], [-1356, -334, { h: 3.7, color: 0x5fb8b0, face: O, front: cay('The Dry Towel', 0x24605c) }], [-1344, -346, { h: 3.6, color: 0xf09a86, face: O, front: cay() }]],
    now: [[-1374, -338.5, 8, 7, 3.6, 0x8fc7e0, E, cay()], [-1376, -329.5, 8, 7, 3.6, 0xf6d77a, E, cay()], [-1355.5, -346, 7, 6, 3.6, 0xb7d98a, O, cay()], [-1351, -326.5, 7, 6, 3.6, 0xf09a86, O, cay()], [-1321, -342, 8, 7, 3.6, 0x5fb8b0, O, cay()], [-1321, -324, 8, 7, 3.6, 0xf2c14e, O, cay()]],
    street: { paved: [[-1363, -337.4, -1359.1, -330.6, 'boards'], [-1351.6, -337.4, -1348.1, -331.4, 'boards']], lamps: [[-1362.6, -339, -1362.6, -329]], tables: [[-1351, -330.2, 0xf2a93b]], benches: [[-1361.8, -324.4, -Math.PI / 2]], tubs: [], racks: [[-1362.4, -341.4, Math.PI / 2]],
      props: [['torch', -1359.6, -338.4], ['torch', -1359.6, -329.6], ['torch', -1348.6, -338.6], ['torch', -1348.6, -330.4], ['surfrack', -1356, -328.6, 0], ['crates', -1348.8, -340.6, 0.3], ['deckchair', -1362, -320.6, -1.5], ['deckchair', -1362, -322.2, -1.4], ['dory', -1346, -323, 0.5], ['surfrack', -1326.6, -333.4, -Math.PI / 2]] } },
];

// Old Chainstay's two new towns (Finn, 2026-12-29: "a nice town square island and a few canals. and topcap for sure"; "a harvard style square", "floating island town"): nothing stood there before, so `was` is empty.
// Grommet: a brick square open to its harbor, shops on three sides, painted houses along both quays, triple-deckers down Ferrule Street. Topcap: chalets along Updraft Street, a gap in the middle where the valve stands.
const PAINTS = [0xd9604c, 0xe8b64a, 0x5f8fa8, 0xf0e4c8, 0x7fa08a, 0xc98b9a, 0x3f6f8c, 0xe0a070];
const quay = (x, z, i, face, sign, awning, color) => [x, z, 10, 8.4, [10.4, 9.2, 10.4, 7.6][i % 4], PAINTS[i % 8], face, sign ? shop(sign, awning, { color }) : { brick: true, house: true }];
const decker = (x, z, i, face) => [x, z, 8.6, 10, 9.6, [0xc98a6a, 0xe0cf9a, 0xb5705a, 0x9fb0a0, 0xd9b48a, 0x8f9fae][i % 6], face, flats];
const EYELETS = [
  { name: 'Grommet', roof: 'flat', was: [],
    now: [
      [977, 32, 10, 9, 10.4, BRICK, E, shop('Stack & Reach Books', 0x35543a, { color: 0x22402e, blade: 'BOOKS', top: 'chimneys' })], [977, 41.2, 10, 9, 7.4, CREAM, E, shop('Double Crown Espresso', 0x8c3b2e, { color: 0x5a2f28, blade: 'COFFEE' })],
      [977, 50.4, 10, 9, 10.4, DEEP, E, shop('The Eyelet Shoe Co.', 0xe8b64a, { color: 0x8a5a1f, blade: 'SHOES', top: 'tank' })], [977, 59.6, 10, 9, 7.6, SAGE, E, shop('Cork & Bar', 0x7a4b2a, { color: 0x3a4a3a })], [977, 68.8, 10, 9, 10.4, ORANGE, E, shop('Mizzen & Mast Clothing', 0x2f5d8a, { color: 0x1f3f63, top: 'stairs' })],
      [1053, 32, 10, 9, 7.6, BUFF, O, shop('Preload Pastries', 0xd98a9a, { color: 0x7a4a2a, blade: 'CAKES' })], [1053, 41.2, 10, 9, 10.4, BROWN, O, shop('Barrel Adjuster', 0xe8b64a, { color: 0x26323b, blade: 'BIKES', top: 'tank' })],
      [1053, 54.6, 10, 17, 9, 0xc9b08a, O, { kind: 'cinema', sign: 'The Slack Tide', bill: ['TWO SHOWS A DAY', 'THE BAKER RIDES'] }], [1053, 68.4, 10, 9.6, 10.4, BRICK, O, shop('The Taffy Pull', 0xc85a8a, { color: 0x7a2a4a, top: 'chimneys' })],
      [989, 80, 10, 9, 10.4, DEEP, S, { brick: true, house: true, top: 'tank' }], [999.4, 80, 10, 9, 7.6, 0x8f9fae, S, shop('Net Loft Bags', 0x2f7fb8, { color: 0x24435a })],
      [1022.6, 80, 5.4, 5.4, 21, BRICK, S, { kind: 'tower', clock: true }], [1036, 81.4, 20, 11, 10, 0xa05a45, S, { kind: 'hall', sign: 'GROMMET HALL' }],
      quay(960, -8, 0, E, 'The Salted Hub', 0x2f5d8a, 0x24435a), quay(960, -17, 1, E), quay(960, -26, 2, E, 'Harbor Office', 0xd7263d, 0x7a2030), quay(960, -35, 3, E), quay(960, -44, 5, E),
      quay(1070, -8, 6, O), quay(1070, -17, 3, O), quay(1070, -26, 4, O), quay(1070, -35, 7, O), quay(1070, -44, 1, O),
      decker(964, 80, 0, N), decker(954, 80, 1, N), decker(944, 80, 2, N), ...[1003, 993, 983, 973, 963, 953, 943].map((x, i) => decker(x, 101, i + 3, S)),
      [1038, 106, 9.6, 15, 8, 0xf2efe6, S, { kind: 'church' }], [1038, 116.2, 4.6, 4.6, 15, 0xf2efe6, S, { kind: 'tower' }],
    ],
    street: { sea: 2.55,
      paved: [[982.4, 24, 1011.8, 74.6], [1018.2, 24, 1026, 74.6], [1040, 24, 1047.6, 74.6], [1026, 24, 1040, 45], [1026, 59, 1040, 74.6], [1011.8, 40, 1018.2, 56, 'sett'], [1026, 45, 1040, 59, 'sett'], [975.4, 3.4, 1054.6, 11, 'sett'], [988, 11, 1042, 15, 'sett'], [965.4, -50, 974.6, 3.4, 'sett'], [1055.4, -50, 1064.6, 3.4, 'sett'], [938, 84.8, 1010, 87.2], [938, 92.8, 1010, 95.6], [1018.2, 74.6, 1047, 77.4, 'sett']],
      kerbs: [[1011.7, 24, 1011.7, 74.6], [1018.3, 24, 1018.3, 74.6]], crossings: [[1015, 26], [1015, 72]], lines: [[1015, 28, 1015, 39], [1015, 57, 1015, 70]],
      fountains: [[1033, 52, 2.2]], posters: [[1007.6, 27.2], [1022.4, 27.2]], clocks: [[1009.6, 48]],
      lamps: [[1010.6, 31, 1019.4, 31], [1010.6, 64, 1019.4, 64], [985, 38, 1009, 38], [985, 58, 1009, 58], [1024, 43, 1045, 43], [1024, 61, 1045, 61], [973.4, -12, 966.6, -12], [973.4, -38, 966.6, -38], [1056.6, -12, 1063.4, -12], [1056.6, -38, 1063.4, -38], [985, 9.6, 1012, 9.6], [1018, 9.6, 1045, 9.6]],
      tables: [[985.4, 38.8, 0x8c3b2e], [985.4, 43.4, 0x8c3b2e], [988.8, 41, 0x8c3b2e], [1044.4, 29.8, 0xd98a9a], [1044.4, 34.4, 0xd98a9a], [968, -5.4, 0x2f5d8a], [968, -10.2, 0x2f5d8a], [971.2, -8, 0x2f5d8a]],
      benches: [[1033, 47.4, Math.PI], [1033, 56.6, 0], [1028.4, 52, -Math.PI / 2], [1037.6, 52, Math.PI / 2], [990, 6.4, Math.PI], [1015, 6.4, Math.PI], [1040, 6.4, Math.PI], [998, 47, 0], [998, 51, Math.PI], [1058, -22, -Math.PI / 2]],
      tubs: [[1027, 46], [1039, 46], [1027, 58], [1039, 58], [983.6, 36.6], [983.6, 45.8], [983.6, 55], [1046.4, 36.6], [1046.4, 45.4], [993, 45], [1003, 45], [993, 53], [1003, 53]],
      racks: [[1009.4, 34, Math.PI / 2], [1020.6, 36, Math.PI / 2], [1046, 40.4, Math.PI / 2], [1009.4, 68, Math.PI / 2], [980, 6.6, 0]], pots: [[972.6, -20], [972.6, -30], [1057.4, -30], [1050, 6]], bunting: [[984, 26, 1010, 26], [1020, 26, 1046, 26]],
      props: [['floats', 966.6, -20], ['crates', 972.8, -42, 0.2], ['crates', 1057.4, -7, 1.2], ['dory', 1060.6, -46, 0.3], ['barrel', 1063.8, -28], ['floats', 1056.8, -18], ['haycart', 990, 66, 0.4], ['haycart', 1002, 63.4, 1.2], ['barrel', 992.6, 68.4], ['crates', 1004, 66.6, 0.4]],
      boats: [[978.6, -14, 0, 0xc8442c, 7.5], [978.6, -26, 0, 0x2f7fb8, 8, true], [978.6, -42, Math.PI, 0x3aa39a, 7], [1051.4, -10, Math.PI, 0xe8b64a, 7.5], [1051.4, -32, 0, 0xf2efe6, 9, true], [1051.4, -46, 0, 0x7a2030, 7]] } },
  { name: 'Topcap', tiles: 0x5b6b7e, was: [],
    now: [
      [1024, -1000, 9, 9, 5.8, LIME, N, chalet('The Thin Air', 0x24435a)], [1012, -1000, 9, 9, 5.4, ROSE, N, chalet()], [1000, -1000, 9, 9, 5.8, BUTTER, N, chalet('Cloud Cover', 0x7a4b8a)], [988, -1000, 9, 9, 5.4, 0xcfdde2, N, chalet()], [976, -1000, 9, 9, 5.8, LIME, N, chalet()], [964, -1000, 9, 9, 5.4, BUTTER, N, chalet()],
      [1056, -1000, 9, 9, 5.8, BUTTER, N, chalet('Pressure Drop', 0x8c3b2e)], [1068, -1000, 9, 9, 5.4, 0xcfdde2, N, chalet()], [1080, -1000, 9, 9, 5.8, ROSE, N, chalet('The Valve Cap', 0x8a5a1f)], [1092, -1000, 9, 9, 5.4, LIME, N, chalet()], [1104, -1000, 9, 9, 5.8, 0xcfdde2, N, chalet()], [1116, -1000, 9, 9, 5.4, ROSE, N, chalet()],
      ...[1026, 1012, 998, 984, 970, 1056, 1070, 1084, 1098, 1112].map((x, i) => [x, -977.5, 9, 8, i % 2 ? 5.4 : 5.8, [ROSE, LIME, 0xcfdde2, BUTTER][i % 4], S, chalet()]),
    ],
    street: { paved: [[1029, -1040, 1051, -992.4, 'sett'], [958, -995.4, 1029, -992.4, 'sett'], [1051, -995.4, 1122, -992.4, 'sett'], [964, -985.6, 1036, -981.6, 'sett'], [1044, -985.6, 1118, -981.6, 'sett']],
      lamps: [[1018, -993.6, 1018, -984.4], [994, -993.6, 994, -984.4], [970, -993.6, 970, -984.4], [1062, -993.6, 1062, -984.4], [1086, -993.6, 1086, -984.4], [1110, -993.6, 1110, -984.4], [1030.4, -1006, 1049.6, -1006]],
      tables: [[1027.6, -993.8, 0x24435a], [1021, -993.8, 0x24435a]], benches: [[1031, -1012, Math.PI / 2], [1049, -1012, -Math.PI / 2], [1031, -1032, Math.PI / 2], [1049, -1032, -Math.PI / 2], [1074, -983.4, 0], [1005, -983.4, 0]],
      tubs: [[1006, -993.8], [982, -993.8], [1062, -995], [1074, -993.8], [1098, -993.8], [1030.4, -996], [1049.6, -996], [1019, -983], [1063, -983]], racks: [[1052, -994, 0], [1033, -983.4, 0]],
      props: [['trough', 1049.4, -1000, Math.PI / 2], ['maypole', 1031.4, -1000.6], ['woodpile', 958.4, -1000, Math.PI / 2], ['haycart', 1123.6, -998, 0.3], ['skis', 1010, -993.4, 0]] } },
];

// A building as a town's table gives it: the look of its country's roofs with it.
const house = (t, now) => ({ roof: t.roof ?? 'gable', tiles: t.tiles, trim: t.trim, ...now });

export function layTowns({ clock = true } = {}) {
  for (const k in STREET) STREET[k].length = 0;
  TOWNS.length = 0;
  const HOLLIS_HERE = MAP_ID === 'fourwinds', here = HOLLIS_HERE ? TOWNSHIPS : MAP_ID === 'bridges' ? EYELETS : null;
  if (!here) return;
  const at = (x, z) => world.BUILDINGS.find(b => b.x === x && b.z === z);
  const level = ([x, z, w, d]) => { const h = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => world.height(x + a * w / 2, z + b * d / 2)); return Math.max(...h) - Math.min(...h) < 2.5; };   // the island was redrawn under some of the small towns (docs/four-winds.md, "The second draft"): what has no ground left is not built
  if (HOLLIS_HERE) for (const [x, z, now] of HOLLIS_WAS(clock)) Object.assign(at(x, z), now);
  const laid = (HOLLIS_HERE ? HOLLIS_NEW : []).map(([x, z, w, d, h, color, face, front]) => ({ x, z, w, d, h, color, face, roof: 'flat', front }));
  const small = here.map(t => {
    const was = t.was.filter(([x, z]) => at(x, z));
    for (const [x, z, now] of was) Object.assign(at(x, z), house(t, now));
    const added = t.now.filter(level).map(([x, z, w, d, h, color, face, front]) => house(t, { x, z, w, d, h, color, face, front }));
    laid.push(...added);
    return { name: t.name, buildings: [...was.map(([x, z]) => at(x, z)), ...added], street: t.street };
  });
  world.BUILDINGS.push(...laid);
  TOWNS.push({ name: HOLLIS_HERE ? 'Hollis' : 'the rest', buildings: world.BUILDINGS.filter(b => !small.some(t => t.buildings.includes(b))), street: HOLLIS_HERE ? HOLLIS : {} }, ...small);
  const blank = () => Object.fromEntries(Object.keys(STREET).map(k => [k, []]));
  for (const t of TOWNS) {
    t.street = { ...blank(), ...t.street, pits: [] };
    for (const [x0, z0, x1, z1] of t.street.paved) {
      world.pave(x0, z0, x1, z1);
      for (const [x, z] of world.TREES) if (x > x0 && x < x1 && z > z0 && z < z1) t.street.pits.push([x, z]);
    }
    for (const k in STREET) STREET[k].push(...t.street[k]);
  }
  for (const list of [world.PLANTS, world.BUSHES]) {          // no goldenrod up through the bricks or the shop floors
    const keep = list.filter(p => !world.pavedAt(p[0], p[1]) && !laid.some(b => Math.abs(p[0] - b.x) < b.w / 2 + 0.6 && Math.abs(p[1] - b.z) < b.d / 2 + 0.6) && !STREET.props.some(q => Math.abs(p[0] - q[1]) < 1.6 && Math.hypot(p[0] - q[1], p[1] - q[2]) < 1.6));
    if (keep.length < list.length) { list.length = 0; for (const p of keep) list.push(p); }
  }
  if (HOLLIS_HERE) for (const [[x, z], hw] of [[MATT.table, 0.65], [MATT.rail, 0.8]]) world.addSolid(x, z, 0, 1, hw, 0.32);   // Matt's sewing table and his rail
  for (const [x, z, r] of STREET.fountains) world.addSolid(x, z, 0, 1, r * 0.85, r * 0.85);
  for (const [x, z] of STREET.posters) world.addSolid(x, z, 0, 1, 0.5, 0.5);
  for (const [kind, x, z, yaw = 0] of STREET.props) if (SOLID[kind]) world.addSolid(x, z, Math.sin(yaw), Math.cos(yaw), ...SOLID[kind]);
  layAirfield();
}
