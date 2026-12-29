// The Tidewalk, Shiosai on The Big Ring (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."): a street of stairs from the town down to the sea, 33 ft in five terraces, with a paved line running smooth down the middle
// of it, tiled houses stepping down both sides under paper lanterns, across Maple Run and out on a jetty.
// The shape of the ground is TERRACES, asked by world.js for every spot in its box (world.setGround); the rest is data, as for the other centers (centers.js). stairMesh.js draws the stone. docs/centers.md.
// u is metres down the street from the top, v across it, + to the south-west. The names, the people and their words are Claude's, not judged by Finn.
const PI = Math.PI, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * cl(t);
const S = [1331, 263.5], EX = 0.87, EZ = 0.49305;
export const A = Math.atan2(EX, EZ), at = (u, v) => [S[0] + EX * u - EZ * v, S[1] + EZ * u + EX * v], way = (x, z) => [(x - S[0]) * EX + (z - S[1]) * EZ, (z - S[1]) * EX - (x - S[0]) * EZ];
export const TOP = 55.2, N = 5, U0 = 4, PITCH = 8.4, RISE = 2, FLIGHT = 3.6, END = U0 + N * PITCH, MID = 1.8, STAIR = 4.8, FRONT = 7, YARD = 15.4;      // five terraces, each with a flight at its upper end; the smooth line, the stairs beside it, the terrace before the doors, and the backs of the houses
export const terrace = i => TOP - RISE * i, line = u => TOP - RISE * N * cl((u - 1.6) / (N * PITCH));      // the smooth line is never more than 2 ft from the stairs beside it
const step = u => Math.floor((u - U0) / PITCH) + 1;
// The street without what is under or around it, by where across it you are.
export function street(u, v) {
  const a = Math.abs(v), i = Math.min(N, step(u)), flat = terrace(Math.max(0, i));
  if (a < MID) return line(u);
  const s = i < 1 ? TOP : terrace(i - 1) - RISE * cl((u - U0 - (i - 1) * PITCH) / FLIGHT);
  if (a < MID + 0.3) return mix(line(u), s, (a - MID) / 0.3);
  return a < STAIR ? s : a < STAIR + 0.1 ? mix(s, flat, (a - STAIR) / 0.1) : flat;
}
// How far out it reaches: short of Maple Run at the foot of its north side.
const reach = (u, v) => v < 0 && u > U0 + 4 * PITCH - 0.2 ? FRONT + 0.4 : YARD;
export const TERRACES = {
  box: [S[0] - 12, S[1] - 20, S[0] + 52, S[1] + 42],
  at(x, z, h) { const [u, v] = way(x, z), a = Math.abs(v), r = reach(u, v); if (u < 0 || u > END + 1 || a > r + 3) return h; const y = mix(street(u, v), h, (a - r) / (r < YARD ? 1.6 : 3)); return u < 1 ? mix(h, y, u) : u > END ? mix(y, h, u - END) : y; },
  deck: () => null,
  surface(x, z) { const [u, v] = way(x, z), a = Math.abs(v); return u < 0 || u > END + 0.6 || a > FRONT + 0.3 ? null : a < MID ? 'road' : 'rock'; },
  sunk(x, z, cell) { const [u, v] = way(x, z), e = cell > 1 ? cell * 1.1 : 0.7; return u > e + 0.6 && u < END + 0.8 - e && Math.abs(v) < FRONT + 1.2 - e ? 6 : 0; },
};

// ---------- what stands there ----------
const kit = o => ({ head: 'none', socks: 'none', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'black', beard: 'none', height: 168, ...o });
const WALL = [0xf3ead6, 0xefe3cb, 0xe6d6b8, 0xf5efe0], CLOTH = [0x3f5a78, 0xb84a38, 0x6f8a5a, 0x7a5a86, 0xd9a03c]; let k = 0;
const house = (i, side, more) => { const u = U0 + (i - 0.5) * PITCH + 0.1, [x, z] = at(u, side * (FRONT + 3.8)), n = k++; return { x, z, a: A + (side > 0 ? 1 : -1) * PI / 2, w: 7.1, d: 7.6, h: 3.5, up: n % 2 ? 0 : 2.5, y: terrace(i) + 0.05, floors: 1, wall: WALL[n % 4], trim: 0x4a3328, roof: 0x3a4650, rise: 0, style: 'machiya', shop: true, board: 0x3f5a78, cloth: CLOTH[n % 5], skirt: 2.6, ...more }; };
const houses = [
  house(1, -1), house(2, -1, { name: 'FLIGHT OF TEA', under: 'mind the step', board: 0x4f6a48 }), house(3, -1, { h: 3.8 }), house(4, -1, { name: 'RICE TO SEA YOU', under: 'soup, fish, rice', board: 0xa84232 }),
  house(1, 1, { up: 0, name: 'TREAD LIGHTLY', under: 'shoes off, new ones on' }), house(2, 1, { up: 2.6, h: 3.7 }), house(3, 1, { up: 0 }), house(4, 1, { up: 2.4 }), house(5, 1, { up: 0, h: 3.7 }),
];
const rails = [], solids = [], edge = (u0, v0, u1, v1) => rails.push([...at(u0, v0), ...at(u1, v1)]);
for (let i = 0; i < N; i++) for (const s of [-1, 1]) {
  const u = U0 + i * PITCH; edge(u - 0.2, s * (STAIR + 0.1), u - 0.2, s * (FRONT + 0.3)); edge(u - 0.2, s * (STAIR - 0.12), u + FLIGHT, s * (STAIR - 0.12));      // the edge of each terrace, and down each flight
  if (s > 0 || i < 4) { const [x, z] = at(u + 0.25, s * (STAIR + YARD) / 2); solids.push({ x, z, a: A, w: YARD - STAIR, d: 0.3, top: terrace(i) - 0.3 }); }      // the wall under it
}
export const GATE = 1.4, JETTY = [72.5, 99, 40.55], BELVEDERE = at(U0 + 4.5 * PITCH + 0.6, -6.1);
for (const s of [-1, 1]) { const [x, z] = at(GATE, s * 5.2); solids.push({ x, z, a: A, w: 0.5, d: 0.5 }); }
const deck = (u0, u1, v0, v1, y) => { const [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2); return { x, z, s: EX, c: EZ, hw: (v1 - v0) / 2, hd: (u1 - u0) / 2, y, fall: 0, deep: 0.3, color: 0x8a6a48 }; };
const lanes = [-1, 1].map(s => [at(-6, 1.6), at(0, s * 2.4), at(4, s * 3.3), at(25, s * 3.3), at(46, s * 3.2), at(49, s * 1), at(54, 0), at(62, 0)]);
export const TIDEWALK = {
  id: 'tidewalk', map: 'fourwinds', name: 'The Tidewalk', mid: at(24, 0), r: 66, icon: '🏮', color: '#c9502f', mark: at(29, 0), ground: TERRACES, railColor: 0x6b2f26,
  floors: [deck(...JETTY.slice(0, 2), -1.9, 1.9, JETTY[2]), deck(JETTY[1], JETTY[1] + 5, -4.2, 4.2, JETTY[2])], rails, solids, houses,
  treads: [{ surface: 'gravel', half: 1.5, pts: [1300, 250, ...at(-22, 1.9), ...at(-10, 1.7), ...at(0.8, 0)] }, { surface: 'gravel', half: 1.5, pts: [...at(46.6, 0), ...at(56, 0), ...at(65, 0), ...at(73.5, 0)] }],
  clear: [[...at(-24, 1.8), ...at(0, 0), 1.6], [...at(6, 0), ...at(33, 0), 16], [...at(33, 8), ...at(43, 8), 8.4], [...at(33, 0), ...at(47, 0), 9], [...at(47, 0), ...at(74, 0), 2.2]],
  lamps: [at(-3, -2.8), at(47.6, 3.4), at(71.4, -2.6), at(JETTY[1] + 4.4, 3.6)],
  seats: [[...at(U0 + 4.5 * PITCH - 0.6, -6.5), A + PI / 2 * 0], [...at(JETTY[1] + 4.2, 0), A], [...at(-1.4, 6.4), A]],
  harbour: null,
  laps: [
    { name: 'down the middle of the stairs, to the sea', pts: [at(-20, 1.9), at(-10, 1.7), at(0, 0), at(12, 0), at(24, 0), at(36, 0), at(46, 0), at(56, 0), at(65, 0), at(74, 0), at(86, 0), at(98, 0)] },
    { name: 'down the stairs, on the left', down: true, pts: lanes[0] }, { name: 'down the stairs, on the right', down: true, pts: lanes[1] },
  ],
  folk: [
    { id: 'harue', n: 'Harue', x: at(U0 + 1.5 * PITCH + 2.6, -6)[0], z: at(U0 + 1.5 * PITCH + 2.6, -6)[1], a: A - PI / 2 * 0.4, sign: 'Flight of Tea', kit: kit({ top: 'fair-isle', bottoms: 'work-pants' }), look: look({ hair: 'bun', hairColor: 'grey', height: 154 }), say: ['Sixty steps. I count them for you, it’s free.', 'Down is one cup. Up is two.'] },
    { id: 'kenta', n: 'Kenta', x: at(U0 + 3.5 * PITCH + 2.6, -6)[0], z: at(U0 + 3.5 * PITCH + 2.6, -6)[1], a: A - PI / 2 * 0.4, sign: 'Rice to Sea You', kit: kit({ head: 'bandana', top: 'tee-cream', bottoms: 'jeans-rolled' }), look: look({ skin: 3, beard: 'stubble', height: 174 }), say: ['The fish climbs up here every morning. Well, I do.', 'Eat now or it goes cold. Then eat it cold.'] },
    { id: 'sumire', n: 'Sumire', x: at(U0 + 0.5 * PITCH + 2.6, 6)[0], z: at(U0 + 0.5 * PITCH + 2.6, 6)[1], a: A + PI / 2 * 0.4, sign: 'Tread Lightly', kit: kit({ top: 'tee-cream', bottoms: 'overalls', eyes: 'wire-specs' }), look: look({ hair: 'long', height: 163 }), say: ['You came down on that? In those shoes?', 'I light the lanterns. The one at the bottom is always out by nine.'] },
  ],
  strolls: [[at(U0 + 2.4 * PITCH, 3.4), at(U0 + 2.9 * PITCH, 5.4), at(U0 + 2.9 * PITCH, 3)], [at(-9, 4.8), at(-3, 4.2), at(-2, -4.6)], [at(75, 1), at(88, -1), at(101, 2)]],
};
