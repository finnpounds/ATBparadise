// Cinder Row, Braze Peak (Finn, 2026-12-29, of six main streets drawn: "and these cities are good - honestly there could be more like this"): a street down in an old lava channel. The lava came down off the mountain, ran under where Port Ember is now and left
// its bed: you drop into it off Harbour Street, painted shops stand along the foot of its walls with hot pools before them, two bridges cross overhead, and at the top it narrows to a winding half pipe that goes up to the Hot Plate trail.
// The shape of the ground is GROUND, asked by world.js for every spot in its box (world.setGround); the rest is data, as for the other centers (centers.js). cinderMesh.js draws the ground. docs/centers.md.
// The names, the people and their words are Claude's, not judged by Finn.
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, PI = Math.PI;
export const Z0 = 612, Z1 = 731, TOP = 652, FOOT = 704;                 // the box, from the top of the channel (north) to Harbour Street; the street lies between TOP and FOOT
export const mid = z => z >= FOOT ? 3 - 9 * ss(FOOT, 726, z) : z >= TOP ? 3 : 3 + 6 * Math.sin((TOP - z) / 34 * PI * 2) * ss(TOP, TOP - 8, z) + 7 * ss(TOP - 6, 618, z);      // where its middle is
export const wide = z => z >= FOOT ? 17 - 12 * ss(FOOT, 714, z) : 17 - 13.4 * ss(TOP, TOP - 9, z);                    // how far from that its floor goes
export const lie = z => z >= FOOT ? 8.6 + 3.85 * cl((z - FOOT) / 22) : z >= TOP ? 8.6 + 1.6 * (FOOT - z) / (FOOT - TOP) : 10.2 + 8.75 * cl((TOP - z) / 34);      // and how high it is
const rough = (x, z) => 0.55 * Math.sin(z * 0.9 + Math.sign(x) * 2) + 0.35 * Math.sin(z * 2.3 + x * 0.4);
export const edge = (x, z) => wide(z) + 1.7 + (z >= TOP ? 0 : 2.4 * ss(TOP, TOP - 9, z));                              // where its wall has come up to the land
export const SPANS = [{ z: 693, a: 12.62, b: 15.6 }, { z: 667, a: 14.0, b: 17.5 }], REACH = 19.4, HALF = 1.5;           // the bridges: how high at the west rim and at the east
export const spanY = (S, x) => S.a + (S.b - S.a) * cl((x - 3 + REACH) / (REACH * 2));
const inside = (x, z) => Math.abs(x - mid(z)) < edge(x, z) && z > Z0 + 1 && z < Z1;
export const GROUND = {
  box: [-24, Z0, 32, Z1],
  at(x, z, h) {
    const q = Math.abs(x - mid(z)), e = edge(x, z); if (q >= e) return h;
    const w = wide(z) + 0.3 * rough(x - mid(z), z), pipe = ss(TOP, TOP - 9, z), y = lie(z) + pipe * 1.5 * cl((q - 1.8) / 2.2) ** 2, k = ss(w, e, q), in0 = ss(Z0 + 1, 619, z) * ss(Z1, 726, z);      // a half pipe up top: its sides start from near the middle
    return h + (y + (h - y) * k - h) * in0;
  },
  deck(x, z, feet) { for (const S of SPANS) if (Math.abs(z - S.z) < HALF && Math.abs(x - 3) < REACH) { const y = spanY(S, x); return feet !== null && feet < y - 1.8 ? null : y; } return null; },
  surface(x, z) { if (!inside(x, z)) return null; const q = Math.abs(x - mid(z)); return z < TOP - 4 ? 'dirt' : q < wide(z) ? 'road' : 'rock'; },
  sunk(x, z, cell) { return Math.abs(x - mid(z)) < edge(x, z) - (cell > 1 ? cell * 1.1 : 0.6) + 0.5 && z > Z0 + 3 && z < Z1 - 2 ? 12 : 0; },
};

const kit = o => ({ head: 'none', socks: 'none', shoes: 'docs', ...o }), look = o => ({ skin: 4, hair: 'short', hairColor: 'black', beard: 'none', height: 172, ...o });
const PAINT = [0xf2c14e, 0xe8705a, 0x4fb3a5, 0xf6efe0, 0x5a8fd0, 0xe59ac0], CREAM = 0xf6efe0, FRONT = 11.4, D = 5.2;
let k = 0; const put = (side, z, more) => { const c = PAINT[k++ * 5 % 6], h = k % 3 === 1 ? 5.4 : 3.9; return { x: 3 + side * (FRONT + D / 2), z, a: -side * PI / 2, w: 8.7, d: D, h, y: lie(z) - 0.05, floors: h > 5 ? 2 : 1, wall: c, trim: CREAM, roof: c, rise: 1.9, style: 'vault', shop: true, board: 0x2a2322, ink: 0xffe6b0, awn: k % 2 ? 0xf6efe0 : 0xb0452c, ...more }; };
export const POOLS = [[3 + 8, 688.6, 2.1], [3 - 7.9, 678.6, 2.3], [3 + 7.9, 658.8, 2]];
const line = (x0, z0, x1, z1, over) => [x0, z0, x1, z1, over];

export const CINDER = {
  id: 'cinder', map: 'volcano', name: 'Cinder Row', mid: [3, 680], r: 66, icon: '🌋', color: '#c2452f', mark: [3, 690], ground: GROUND,
  floors: [], treads: [{ surface: 'road', half: 15, pts: [3, 660, 3, 696] }, { surface: 'road', half: 4.5, pts: [3, 700, -5.6, 722] }, { surface: 'dirt', half: 4, pts: Array.from({ length: 12 }, (_, i) => { const z = 652 - i * 3; return [mid(z), z]; }).flat() }, ...SPANS.flatMap(S => [-1, 1].map(s => ({ surface: 'dirt', half: 1.2, pts: [3 + s * REACH, S.z, 3 + s * (REACH + 5), S.z] })))],
  clear: [[3, 650, 3, 706, 20.5], [3, 704, -6, 728, 9], ...Array.from({ length: 12 }, (_, i) => { const z = 652 - i * 3; return [mid(z), z, mid(z - 3), z - 3, 8]; }), ...SPANS.map(S => [3 - REACH - 4, S.z, 3 + REACH + 4, S.z, 3])],
  rails: SPANS.flatMap(S => [-1, 1].map(s => line(3 - REACH + 0.6, S.z + s * (HALF - 0.12), 3 + REACH - 0.6, S.z + s * (HALF - 0.12), 1))),
  solids: POOLS.map(([x, z, r]) => ({ x, z, a: PI / 4, w: r * 1.75, d: r * 1.75, h: 0.55 })),
  houses: [put(-1, 700.4), put(-1, 687.6, { name: 'HOT BUNS', under: 'out of the ground at six' }), put(-1, 674.6), put(-1, 660.9, { name: 'ASH & OATS', under: 'porridge, coffee' }), put(1, 700.4), put(1, 687.6), put(1, 674.6, { name: 'COLD FLOW', under: 'shave ice' }), put(1, 660.9)],
  lamps: [[-7.2, 694], [13.2, 694], [-7.2, 667.6], [13.2, 668]],
  seats: [[3 + 5.2, 688.6, PI / 2], [3 - 4.9, 678.6, -PI / 2], [3 + 5.2, 658.8, PI / 2]],                          // by each pool, looking at it
  harbour: null,
  laps: [
    { name: 'down into Cinder Row', pts: [[-6, 734], [-6, 727], [-5.4, 721], [-2.6, 714], [1.6, 707], [3, 700], [2, 690], [3.4, 675], [3, 662], [3, 654], ...Array.from({ length: 16 }, (_, i) => { const z = 650 - i * 2.2; return [mid(z), z]; }), [10.4, 611], [10.8, 605]] },
    { name: 'over the first bridge', pts: [[-28, 692], [-22, 692.8], [-15, 693], [3, 693], [21, 693], [26, 693], [32, 692]] },
  ],
  folk: [
    { id: 'kalena', n: 'Kalena', x: 3 - 10.2, z: 690, a: PI / 2, sign: 'Hot Buns', kit: kit({ head: 'bandana', top: 'tee-cream', bottoms: 'overalls' }), look: look({ hair: 'bun', height: 165 }), say: ['The oven’s a hole. It’s a good hole.', 'Eat it on the edge of a pool. Feet in.'] },
    { id: 'ingram', n: 'Ingram', x: 3 - 10.2, z: 663.4, a: PI / 2, sign: 'Ash & Oats', kit: kit({ top: 'tee-rust', bottoms: 'work-pants', eyes: 'wire-specs' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 181 }), say: ['It last ran in 1822. We open at seven.', 'Rode the pipe down? Sit. Your knees are going.'] },
    { id: 'ozzie', n: 'Ozzie', x: 3 + 10.2, z: 677.2, a: -PI / 2, sign: 'Cold Flow', kit: kit({ head: 'bucket', top: 'tee-mustard', bottoms: 'baggies-navy' }), look: look({ skin: 5, hair: 'curly', height: 176 }), say: ['Hot pool, cold ice. That’s the whole idea.', 'Red one stains. Everyone picks the red one.'] },
  ],
  strolls: [[[-0.4, 690.2], [-0.8, 671]], [[6.4, 671.4], [6.2, 690.4]]],                     // between the bridges: under one they would be taken to be on it
};
