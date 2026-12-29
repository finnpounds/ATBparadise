// Cable Street, Wrenchberg (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."): the gondola comes down the middle of a street. The Lake Gondola left the end of Main Street over 200 ft of empty meadow, flat as a table;
// now there are houses over arcades down both sides of it, the cabins climb past the upstairs windows, and out over the lake through a gate. The lift, its station and its tower are where they were (world.LIFTS).
// Data only; centers.js lays it, centersMesh.js and centersExtra.js draw it, centersfolk.js runs it. docs/centers.md. The names, the people and their words are Claude's, not judged by Finn.
const S = [-196, 36], EX = 0.99543, EZ = -0.09549;           // where the cable starts, and the way it goes
export const A = Math.atan2(EX, EZ), at = (v, u) => [S[0] + EX * v - EZ * u, S[1] + EZ * v + EX * u];      // v along the street from the station, u across it, + to the south (toward +z)
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
export const Y = 21.06, V0 = 9, V1 = 66, WIDE = 12, GATE = 61.4;      // the paving, and where the gate is
const CREAM = 0xf1e6cf, BROWN = 0x5a4a42, SLATE = 0x4a4f58, RED = 0x7a4238, FRONT = 8.4, D = 9;
const put = (v, side, w, h, wall, roof, style, more) => { const [x, z] = at(v, side * (FRONT + D / 2)); return { x, z, a: A + (side > 0 ? 1 : -1) * Math.PI / 2, w, d: D, h, y: Y, floors: h > 8.6 ? 3 : 2, wall, trim: CREAM, roof, rise: style === 'step' ? 4.4 : 3.8, style, arcade: 2.8, shop: true, board: 0x3a2a22, ...more }; };
const lane = u => ({ surface: 'road', half: 1.15, pts: [...at(V0, u), ...at(V1, u)] });
export const CABLE = {
  id: 'cable', map: 'wheelhouse', name: 'Cable Street', mid: at(38, 0), r: 62, icon: '🚠', color: '#b84a38', mark: at(40, 6.5),
  floors: [{ x: at((V0 + V1) / 2, 0)[0], z: at((V0 + V1) / 2, 0)[1], s: Math.sin(A), c: Math.cos(A), hw: WIDE, hd: (V1 - V0) / 2, y: Y, fall: 0, deep: 1.4, color: 0x9d998b }],
  paving: { x: at((V0 + V1) / 2, 0)[0], z: at((V0 + V1) / 2, 0)[1], a: A, hw: WIDE, hd: (V1 - V0) / 2, y: Y },
  treads: [...[-10.8, -8.6, -6.4, -4.2, -2, 0, 2, 4.2, 6.4, 8.6, 10.8].map(lane), ...[-1, 1].map(s => ({ surface: 'road', half: 1.8, pts: [...at(-9, s * 2), ...at(-5, s * 7.4), ...at(4, s * 7.6), ...at(V0, s * 6.8)] })), { surface: 'road', half: 2.7, pts: [-216, 37, ...at(-6, 0)] }, { surface: 'road', half: 2.4, pts: [...at(V1 - 1, 0), ...at(71.5, 0)] }],
  clear: [[...at(-6, -11), ...at(68, -11), 9], [...at(-6, 11), ...at(68, 11), 9], [...at(-6, 0), ...at(70, 0), 9]],
  solids: [{ x: at(16, 0)[0], z: at(16, 0)[1], a: A, w: 8.4, d: 12, h: 0.55 }, ...[-1, 1].map(s => ({ x: at(GATE, s * 7.6)[0], z: at(GATE, s * 7.6)[1], a: A, w: 2.4, d: 3 }))],
  houses: [
    put(15.4, -1, 9, 7.4, 0xe6b04a, BROWN, 'chalet', { name: 'CABIN FEVER', under: 'hot things, quickly' }), put(24.9, -1, 9.2, 9.6, 0xb84a38, SLATE, 'step'), put(34.4, -1, 9, 7.6, 0x4f7f9f, BROWN, 'chalet'), put(43.9, -1, 9.2, 8.2, 0xf1dcb4, RED, 'step', { name: 'WARM HANDS', under: 'mittens and so on' }), put(53.2, -1, 8.6, 9.8, 0x6f9a6a, SLATE, 'chalet'),
    put(15.4, 1, 9, 8.2, 0xd98a62, SLATE, 'step'), put(24.9, 1, 9.2, 7.4, 0xf1e6cf, RED, 'chalet', { name: 'MELTING POINT', under: 'cheese, warm' }), put(34.4, 1, 9, 9.8, 0x8a6fa8, BROWN, 'step'), put(43.9, 1, 9.2, 7.6, 0xc9a24a, SLATE, 'chalet'), put(53.2, 1, 8.6, 8.3, 0x5f8f95, RED, 'step'),
  ],
  lamps: [18, 32, 46].flatMap(v => [at(v + 2, -6.9), at(v + 2, 6.9)]),
  seats: [[...at(29.6, -6.7), A + Math.PI / 2 - Math.PI], [...at(39, 6.7), A - Math.PI / 2 + Math.PI], [...at(48.6, -6.7), A + Math.PI / 2 - Math.PI]],
  harbour: null,
  laps: [{ name: 'up and down Cable Street', pts: [at(-10, 1), at(-5.5, 6.4), at(2, 7.2), at(9, 6), at(18, 5.7), at(40, 5.6), at(56, 5.2), at(61, 4.6), at(66, 3.4), at(69.4, 0), at(66, -3.4), at(61, -4.6), at(56, -5.2), at(40, -5.6), at(18, -5.7), at(9, -6), at(2, -7.2), at(-5.5, -6.4), at(-10, -1)] }],
  folk: [
    { id: 'joost', n: 'Joost', x: at(15.4, -7.6)[0], z: at(15.4, -7.6)[1], a: A + Math.PI / 2, sign: 'Cabin Fever', kit: kit({ head: 'pom-beanie', top: 'wool-sweater', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hairColor: 'blond', beard: 'moustache', height: 186 }), say: ['Next one’s in a minute. It always is.', 'I wave at every cabin. Some wave back.'] },
    { id: 'katrijn', n: 'Katrijn', x: at(43.9, -7.6)[0], z: at(43.9, -7.6)[1], a: A + Math.PI / 2, sign: 'Warm Hands', kit: kit({ top: 'fair-isle', bottoms: 'work-pants', eyes: 'wire-specs' }), look: look({ skin: 3, hair: 'bun', hairColor: 'grey', height: 163 }), say: ['People drop one from the cabin. Always the left.', 'Hold still. Yes. Medium.'] },
    { id: 'ruben', n: 'Ruben', x: at(24.9, 7.6)[0], z: at(24.9, 7.6)[1], a: A - Math.PI / 2, sign: 'Melting Point', kit: kit({ head: 'bandana', top: 'tee-cream', bottoms: 'overalls' }), look: look({ skin: 5, hair: 'curly', hairColor: 'black', height: 178 }), say: ['Fondue’s just soup that tries harder.', 'Dropped your bread? House rules. You sing.'] },
  ],
  strolls: [[at(12, 10), at(30, 9.9), at(57, 9.9)], [at(57, -9.9), at(34, -9.9), at(12, -10)], [at(27, 5.2), at(45, 5), at(56, 4.4)]],
};
