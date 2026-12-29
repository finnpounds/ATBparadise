// Keel Street, Pinch Flats (Finn, 2026-12-29, of six main streets drawn: "and these cities are good - honestly there could be more like this"): a street of sand that goes down the beach into the sea, between two boardwalks on stilts. The houses on them are roofed with
// old boats, keel up. The boardwalks meet in a pier head past the last house, a rope bridge crosses halfway, and a ramp comes back down from the pier to the sand; at low tide you can ride on under the houses.
// Data only; centers.js lays it, centersMesh.js and centersExtra.js draw it, centersfolk.js runs it. docs/centers.md. The names, the people and their words are Claude's, not judged by Finn.
const PI = Math.PI;
export const X = 8, Y = 12.6, Z0 = 468.5, Z1 = 522, Z2 = 532, IN = 5.2, OUT = 17.6, ROPE = 495, SAG = 0.2;      // the middle of the street, the boards' height, where they start, where the pier head starts and ends, their two edges, and the rope bridge
const kit = o => ({ head: 'none', socks: 'none', shoes: 'docs', ...o }), look = o => ({ skin: 4, hair: 'short', hairColor: 'black', beard: 'none', height: 172, ...o });
const HULLS = [0xc2452f, 0x2f7f9a, 0xf0b93a, 0x3f8f6a, 0xf4efe4, 0xe8825a], WALLS = [0xf6efe0, 0xf2d79a, 0xbfe0d8, 0xf3c3b0], WOOD = 0xb08a5c;
let k = 0; const put = (side, z, more) => ({ x: X + side * 12.6, z, a: -side * PI / 2, w: 8.8, d: 7.6, h: 3.5, y: Y, floors: 1, wall: WALLS[k * 3 % 4], trim: 0xf6efe0, roof: HULLS[k++ % 6], rise: 2.5, style: 'hull', shop: true, board: 0x2a4a55, skirt: 0.3, hung: true, ...more });
const deck = (x, z, hw, hd, y = Y, fall = 0, more) => ({ x, z, s: 0, c: 1, hw, hd, y, fall, deep: 0.26, color: WOOD, ...more }), RAMP = { z0: Z1, z1: 499.6, y1: 9.3 };
const HOUSES = [477, 489, 501, 513], rail = (x0, z0, x1, z1) => [x0, z0, x1, z1];

export const KEEL = {
  id: 'keel', map: 'fattire', name: 'Keel Street', mid: [X, 498], r: 62, icon: '⛵', color: '#2f7f9a', mark: [X, 490],
  floors: [
    ...[-1, 1].map(s => deck(X + s * (IN + OUT) / 2, (Z0 + Z1) / 2, (OUT - IN) / 2, (Z1 - Z0) / 2)), deck(X, (Z1 + Z2) / 2, OUT, (Z2 - Z1) / 2),
    deck(X, (RAMP.z0 + RAMP.z1) / 2, 1.5, (RAMP.z0 - RAMP.z1) / 2, (Y + RAMP.y1) / 2, -(Y - RAMP.y1) / (RAMP.z0 - RAMP.z1)),
    ...[-1, 1].map(s => deck(X + s * (IN - 0.7), ROPE, 0.72, 4.4)),                                     // a landing at each end of the rope bridge, wide enough to swing round on
    ...[-1, 1].map(s => ({ x: X + s * 2.6, z: ROPE, s: 1, c: 0, hw: 2.3, hd: 1.15, y: Y - SAG / 2, fall: -s * SAG / 2.3 })), { x: X, z: ROPE, s: 1, c: 0, hw: 2.3, hd: 1.5, y: Y - SAG, fall: 0 },      // the rope bridge: down, along, up
  ],
  treads: [{ surface: 'sand', half: 2.4, pts: [-27, 457, -14, 460, 0, 462.5, X, 466, X, 474] }, { surface: 'sand', half: 1.5, pts: [0, 462.5, 0.8, 469] }, { surface: 'sand', half: 1.5, pts: [X, 465, 15.2, 469] }],
  clear: [[X - 11.4, 466, X - 11.4, 500, 8], [X + 11.4, 466, X + 11.4, 500, 8], [X, 464, X, 500, 6], [-27, 457, 0, 462.5, 4], [0, 462.5, 16, 466, 4]],
  rails: [...[-1, 1].flatMap(s => { const a = X + s * (IN + 0.12), b = X + s * (OUT - 0.12); return [rail(a, 473, a, ROPE - 4.5), rail(a - s * 1.4, ROPE - 4.3, a, ROPE - 4.3), rail(a - s * 1.4, ROPE + 4.3, a, ROPE + 4.3), rail(a - s * 1.4, ROPE - 4.3, a - s * 1.4, ROPE - 2.2), rail(a - s * 1.4, ROPE + 2.2, a - s * 1.4, ROPE + 4.3), rail(a, ROPE + 4.5, a, Z1 + 0.12), rail(b, Z0 + 0.4, b, Z2 - 0.12), rail(a, Z1 + 0.12, X + s * 1.6, Z1 + 0.12)]; }), rail(X - OUT + 0.12, Z2 - 0.12, X + OUT - 0.12, Z2 - 0.12), ...[-1, 1].map(s => [X - 3.8, ROPE + s * 2.2, X + 3.8, ROPE + s * 2.2, 1])],
  houses: [put(-1, HOUSES[0]), put(-1, HOUSES[1], { name: 'HULL OF A LUNCH', under: 'whatever came in' }), put(-1, HOUSES[2]), put(-1, HOUSES[3]), put(1, HOUSES[0], { name: 'SHORE THING', under: 'shorts, shirts' }), put(1, HOUSES[1]), put(1, HOUSES[2]), put(1, HOUSES[3], { name: 'TIDE TABLES', under: 'coffee, twice a day' })],
  lamps: [[X - 5.7, 471.4], [X + 5.7, 471.4], [X - 16.8, 530.8], [X + 16.8, 530.8], [X - 5.7, 508], [X + 5.7, 483]],
  seats: [[X - 11, 530.9, 0], [X - 4, 530.9, 0], [X + 4, 530.9, 0], [X + 11, 530.9, 0]],                          // along the pier head, looking out to sea
  harbour: null,
  laps: [
    { name: 'down one side of Keel Street and up the sand', pts: [[-24, 457.6], [-10, 460.6], [-2, 463], [0.9, 468], [1.1, 476], [1.1, 500], [1.1, 518], [2, 523.6], [5, 527], [7.4, 526], [X, 521], [X, 510], [X, 499], [X, 485], [X, 470], [X, 462], [X, 454]] },
    { name: 'over the rope bridge', pts: [[1.1, 472], [0.5, 484], [0.5, 489], [1.2, 491.8], [2.9, 494.2], [5, 495], [8, 495], [11, 495], [13.1, 495.8], [14.8, 498.2], [15.5, 501], [15.5, 506], [15.4, 517], [14.6, 523.6], [11, 527], [2, 527]] },
  ],
  folk: [
    { id: 'keahi', n: 'Keahi', x: X - 7.6, z: 491.8, a: PI / 2, sign: 'Hull of a Lunch', kit: kit({ head: 'straw-hat', top: 'tee-mustard', bottoms: 'baggies-navy' }), look: look({ hair: 'long', beard: 'full', height: 186 }), say: ['That roof did forty years of tuna.', 'If it rains, listen to it. Best roof there is.'] },
    { id: 'tavi', n: 'Tavi', x: X + 7.6, z: 479.8, a: -PI / 2, sign: 'Shore Thing', kit: kit({ top: 'ringer-red', bottoms: 'jorts-knee' }), look: look({ skin: 3, hair: 'curly', height: 166 }), say: ['Everything’s pre-faded. The sun does it for free.', 'Fat tires? Go right on in. The sand’s hard at the edge.'] },
    { id: 'verity', n: 'Verity', x: X + 7.6, z: 515.8, a: -PI / 2, sign: 'Tide Tables', kit: kit({ head: 'bandana', top: 'breton', bottoms: 'shortalls' }), look: look({ skin: 1, hair: 'bun', hairColor: 'auburn', height: 171 }), say: ['High water, you hear it under the floor.', 'Low water, you ride under the floor.'] },
  ],
  strolls: [[[X - 6.6, 499], [X - 6.5, 520]], [[X + 6.6, 486], [X + 6.5, 474]], [[X - 12, 526], [X + 12, 526.4]]],
};
