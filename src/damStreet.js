// Spill Street, Old Chainstay (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."): Big Lake's straight edge is the top of a dam. The lake lies level with your wheels on one side; on the other the houses hang over a cliff that goes
// 165 ft down to the sea. Under the middle of the street the lake runs out over a water wheel, and there is a platform beside it to look down from. The Big Lake Loop runs through it.
// Data only; centers.js lays it, centersMesh.js and centersExtra.js draw it, centersfolk.js runs it. docs/centers.md. The names, the people and their words are Claude's, not judged by Finn.
const S = [690, -784], EX = 0.815, EZ = 0.5795, PI = Math.PI;                                  // along the lake's edge; out from it is to the right of that
export const A = Math.atan2(EX, EZ), at = (u, d) => [S[0] + EX * u + EZ * d, S[1] + EZ * u - EX * d], OUT = Math.atan2(EZ, -EX);
export const Y = 56.25, LAKE = 55.06, D0 = 1.6, D1 = 13.6, U0 = -33, U1 = 65, DEEP = 8;       // the street's height, the lake's, its two edges, its two ends, and how deep the houses are
export const WHEEL = { u: 5, d: 18.6, y: 49.7, r: 4.3, w: 2.2 }, LOOK = { u0: 10, u1: 15.2, d1: 20 };
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
const WHITE = 0xf1ebdc, SLATE = 0x4a4f58, RUST = 0x6f4a3c, BARN = 0x9b3b2c, TEAL = 0x5f8f8a;
const put = (u, w, h, wall, roof, more) => { const [x, z] = at(u, D1 + DEEP / 2); return { x, z, a: OUT + PI, w, d: DEEP, h, y: Y, floors: h > 5 ? 2 : 1, wall, trim: WHITE, roof, rise: 3.2, style: 'boat', shop: true, board: 0x23404d, hung: true, ...more }; };
const floor = (u, d, hu, hd, y, more) => { const [x, z] = at(u, d); return { x, z, s: Math.sin(A), c: Math.cos(A), hw: hd, hd: hu, y, fall: 0, deep: 1.5, color: 0x9d998b, ...more }; };
const over = pts => pts.map(p => at(...p)), rail = (a, b) => [...at(...a), ...at(...b)], MID = (U0 + U1) / 2;
export const JETTY = [-21, 47];                               // the two boat jetties, by how far along they are

export const SPILL = {
  id: 'spill', map: 'bridges', name: 'Spill Street', mid: at(MID, 8), r: 78, icon: '💧', color: '#3f7f8f', mark: at(5, 8),
  floors: [
    floor(MID, (D0 + D1) / 2, (U1 - U0) / 2, (D1 - D0) / 2, Y, { deep: 2.4 }), floor(U0 - 4, (D0 + D1) / 2, 4.1, (D1 - D0) / 2, Y - 0.24, { fall: -0.06 }), floor(U1 + 4, (D0 + D1) / 2, 4.1, (D1 - D0) / 2, Y - 0.24, { fall: 0.06 }),
    floor((LOOK.u0 + LOOK.u1) / 2, (D1 + LOOK.d1) / 2, (LOOK.u1 - LOOK.u0) / 2, (LOOK.d1 - D1) / 2 + 0.02, Y, { deep: 0.3, color: 0x8a6a48 }),
    ...JETTY.flatMap(u => { const [x, z] = at(u, -0.1); return [{ x, z, s: Math.sin(OUT), c: Math.cos(OUT), hw: 1.3, hd: 1.8, y: Y - 0.36, fall: -0.2, deep: 0.2, color: 0x8a6a48 }, floor(u, -6.8, 1.3, 5, Y - 0.72, { deep: 0.2, color: 0x8a6a48 })]; }),
  ],
  paving: { x: at(MID, 0)[0] + EZ * (D0 + D1) / 2, z: at(MID, 0)[1] - EX * (D0 + D1) / 2, a: A, hw: (D1 - D0) / 2, hd: (U1 - U0) / 2, y: Y },
  treads: [...[2.8, 5.2, 7.6, 10, 12.4].map(d => ({ surface: 'road', half: 1.25, pts: [...at(U0, d), ...at(U1, d)] })), { surface: 'dirt', half: 1.5, pts: over([[-60, 20], [-50, 13], [-41, 8]]).flat() }, { surface: 'dirt', half: 1.5, pts: over([[73, 8], [80, 11], [87, 9.5]]).flat() }],
  clear: [[...at(-44, 7.6), ...at(76, 7.6), 8.5], [...at(U0, 18), ...at(U1, 18), 6.5], [...at(-60, 20), ...at(-41, 8), 3], [...at(73, 8), ...at(87, 9), 3], [...at(5, 24), ...at(5, 40), 3.5]],
  rails: [rail([U0, D1 - 0.12], [-32.4, D1 - 0.12]), rail([-2.7, D1 - 0.12], [LOOK.u0, D1 - 0.12]), rail([LOOK.u0 + 0.12, D1], [LOOK.u0 + 0.12, LOOK.d1 - 0.12]), rail([LOOK.u0 + 0.12, LOOK.d1 - 0.12], [LOOK.u1 - 0.12, LOOK.d1 - 0.12]), rail([LOOK.u1 - 0.12, LOOK.d1 - 0.12], [LOOK.u1 - 0.12, D1])],
  houses: [
    put(-27.6, 9.4, 7.4, BARN, SLATE), put(-17.8, 9.2, 6.2, 0xe6c069, RUST), put(-7.6, 9.4, 7.8, WHITE, SLATE, { name: 'BEST DAM COFFEE', under: 'there is only one dam', awn: 0xc2452f }),
    put(20.4, 9.6, 6.6, TEAL, RUST, { name: 'SLUICE JUICE', under: 'pressed by the wheel', awn: 0xe6b04a }), put(30.4, 9.4, 7.6, 0xe2a13c, SLATE), put(40.4, 9.4, 6.4, 0xb9c7d6, RUST, { name: 'HIGH WATERS', under: 'trousers, already rolled' }), put(50.3, 9.2, 7.8, 0xd98f6a, SLATE), put(60, 9, 6.4, 0x9db36b, RUST),
  ],
  lamps: [-30, -13, 3, 19, 35, 56].map(u => at(u, 2.3)),
  seats: [-25.5, -8, 12, 27, 41, 61].map(u => [...at(u, 2.7), OUT + PI]),                      // facing the lake
  harbour: null,
  laps: [{ name: 'along Spill Street', pts: over([[-58, 19], [-50, 13], [-42, 8.6], [-34, 7], [-10, 6.4], [20, 6], [50, 6.6], [66, 7.4], [74, 8.4], [82, 10.6]]) }],
  folk: [
    { id: 'corliss', n: 'Corliss', x: at(-5, 12.2)[0], z: at(-5, 12.2)[1], a: OUT + PI, sign: 'Best Dam Coffee', kit: kit({ top: 'tee-cream', bottoms: 'overalls', eyes: 'wire-specs' }), look: look({ skin: 3, hair: 'bun', hairColor: 'grey', height: 166 }), say: ['It’s a hundred and sixty feet. The floor’s fine.', 'Sit out back. Don’t drop the cup.'] },
    { id: 'bastien', n: 'Bastien', x: at(23, 12.2)[0], z: at(23, 12.2)[1], a: OUT + PI, sign: 'Sluice Juice', kit: kit({ head: 'straw-hat', top: 'tee-rust', bottoms: 'baggies-navy' }), look: look({ skin: 5, hair: 'curly', hairColor: 'black', beard: 'moustache', height: 183 }), say: ['The lake does the pressing. I do the lids.', 'Lean over and look. Everybody does it once.'] },
    { id: 'tillie', n: 'Tillie', x: at(43, 12.2)[0], z: at(43, 12.2)[1], a: OUT + PI, sign: 'High Waters', kit: kit({ head: 'mill-cap', top: 'breton', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 170 }), say: ['They’re not short. They’re ready.', 'Which leg’s your chain side?'] },
  ],
  strolls: [over([[-30, 4.4], [-12, 4.2], [8, 4.4]]), over([[62, 10.6], [44, 10.4], [28, 10.4]]), over([[24, 4.4], [46, 4.2], [60, 4.4]])],
};
