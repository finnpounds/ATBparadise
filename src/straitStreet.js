// The Long Room, Old Chainstay (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."): the covered bridge over the strait is the street. Shops hang off both sides of it over the water, their fronts under its roof, with open bays
// between them to look out of; and a boardwalk goes down one bank, under the shops along the water, and up the other side of the road. The bridge is where it was (world.BRIDGES, 'Strait Bridge'), wider, level and 2 ft higher.
// Data only; centers.js lays it, centersMesh.js and centersExtra.js draw it, centersfolk.js runs it. docs/centers.md. The names, the people and their words are Claude's, not judged by Finn.
const S = [64.6, 192.5], E = [114.3, 186.7], LEN = Math.hypot(E[0] - S[0], E[1] - S[1]), EX = (E[0] - S[0]) / LEN, EZ = (E[1] - S[1]) / LEN, PI = Math.PI;
export const A = Math.atan2(EX, EZ), at = (u, v) => [S[0] + EX * u + EZ * v, S[1] + EZ * u - EX * v];      // u along the bridge from its west end, v across it, + to the north
export const DECK = 8.6, HALF = 5.2, SPAN = LEN, EAVE = 3.7, WATER = 2.55;                                   // the deck, half its width, its length, how high its posts are, and the strait under it
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
const WHITE = 0xf1ebdc, SLATE = 0x54595e, BARN = 0x9b3b2c, face = side => A + side * PI / 2;                 // the way to look, across the bridge: 1 to the north. A house on the north side looks south
const put = (u, v, side, w, d, h, y, wall, more) => { const [x, z] = at(u, v); return { x, z, a: face(-side), w, d, h, y, floors: h > 5 ? 2 : 1, wall, trim: WHITE, roof: SLATE, rise: 2.3, style: 'boat', shop: true, board: 0x2b3a34, ...more }; };
export const HUNG = 5.6;                                      // how deep a shop on the bridge is
const hung = (u, side, wall, more) => put(u, side * (HALF + HUNG / 2), side, 9, HUNG, 4.05, DECK, wall, { hung: true, ...more });
const floor = (u, v, hu, hv, y, more) => { const [x, z] = at(u, v); return { x, z, s: Math.sin(A), c: Math.cos(A), hw: hv, hd: hu, y, fall: 0, deep: 1.2, color: 0x9d998b, ...more }; };

// The boardwalk: [u, v, height], down the west bank from the road, under the bridge between its shops, and up round the north side. A curve through these, laid in short lengths.
const WALK = [[-13, -11.6, 6.75], [-7, -13.3, 6.2], [1, -13.8, 5.2], [8.5, -12.4, 4.45], [14.2, -8.6, 4.15], [17, -3, 4.1], [17.4, 3, 4.2], [18.2, 9, 4.85], [19.8, 15, 5.95], [19.9, 20.8, 7.0], [17.8, 25.8, 8.1], [13.2, 28.6, 9.2]], WIDE = 1.5;
const curve = (P, n) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const p = k => P[Math.max(0, Math.min(P.length - 1, k))], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } out.push(P.at(-1)); return out; };
export const BOARDS = curve(WALK, 4).map(([u, v, y]) => [...at(u, v), y]);
const boards = BOARDS.slice(1).map((b, i) => { const a = BOARDS[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[0] - a[0], b[1] - a[1]), k = 0.3; return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, s: Math.sin(h), c: Math.cos(h), hw: WIDE, hd: l / 2 + k, y: (a[2] + b[2]) / 2, fall: (a[2] - b[2]) / l }; });
const edge = BOARDS.map(([x, z], i) => { const a = BOARDS[Math.max(0, i - 1)], b = BOARDS[Math.min(BOARDS.length - 1, i + 1)], h = Math.atan2(b[0] - a[0], b[1] - a[1]); return [x - Math.cos(h) * (WIDE - 0.12), z + Math.sin(h) * (WIDE - 0.12)]; });      // its outer side, where the climb has a rail
const over = pts => pts.map(p => at(...p)), under = BOARDS.map(([x, z]) => [x, z]);

export const STRAIT = {
  id: 'strait', map: 'bridges', name: 'The Long Room', mid: at(22, 2), r: 72, icon: '🌉', color: '#9b3b2c', mark: at(25, 0),
  bridge: { name: 'Strait Bridge', w: HALF * 2, y: DECK },     // the bridge that is the street, as centers.js makes it: what goes under it goes on as it was
  room: { x: S[0], y: DECK, z: S[1], a: A, half: HALF + 0.2, len: SPAN, high: EAVE + HALF * 0.66 + 0.1, every: SPAN / 8 },      // its inside, lit by lanterns after dark
  floors: [
    floor(-3, 3, 3.1, 8.2, DECK), floor(-10.5, -0.2, 4.6, 3.3, 8.16, { fall: -0.095, deep: 0.9 }),            // stone before the west end, and the way up to it from the gravel
    floor(SPAN + 2.5, 0.4, 2.6, 6, DECK), floor(SPAN + 9.4, 1, 4.6, 3.4, 8.37, { fall: 0.05, deep: 0.9 }), ...boards,
  ],
  treads: [{ surface: 'road', half: 2.6, pts: [...at(-22, 0), ...at(-6, 0)] }, { surface: 'road', half: 2.6, pts: [...at(SPAN + 4, 0.6), ...at(SPAN + 22, 1.2)] }, { surface: 'dirt', half: 1.3, pts: [...at(-25, -1.5), ...at(-19, -8), ...at(-13, -11.4)] }, { surface: 'dirt', half: 1.3, pts: over([[13.6, 28.4], [7, 27.6], [0, 22], [-5, 15], [-8, 10]]).flat() }],
  clear: [[...at(-24, 0), ...at(-1, 0), 6], [...at(SPAN, 0), ...at(SPAN + 24, 0), 7], [...at(-26, -2), ...at(-13, -11.6), 2.6], ...under.slice(1).map((p, i) => [...under[i], ...p, 2.8]), [...at(14, 28.6), ...at(7, 27), 2.6], [...at(7, 27), ...at(-5, 15), 2.6], [...at(-5, 15), ...at(-8, 9), 2.6]],
  rails: edge.slice(1).map((p, i) => [...edge[i], ...p]).slice(29),
  solids: [],
  houses: [
    hung(9.5, 1, 0xe6c069, { name: 'LATTICE EAT', under: 'pie, mostly' }), hung(25, 1, 0x7fb0a8), hung(40.5, 1, 0xd98f6a, { name: 'COVER STORY', under: 'hats' }),
    hung(9.5, -1, 0x9db36b), hung(25, -1, 0xf1ebdc, { name: 'BAIT & SWITCHES', under: 'worms and small electricals' }), hung(40.5, -1, 0xb9c7d6),
    put(-22, 17.6, 1, 9, 8, 6, 8.1, BARN, { rise: 3.2 }), put(-33, 17.4, 1, 9.4, 8, 5.6, 7.9, 0xe6c069, { rise: 3.2 }), put(-31, -9.6, -1, 9, 8, 5.4, 7.05, WHITE, { rise: 3.2 }), put(-42, -9.4, -1, 9.4, 8, 6, 7.8, 0xb9c7d6, { rise: 3.2 }),
    put(SPAN + 16, 11.4, 1, 9, 8, 5.6, 7.75, WHITE, { rise: 3.2 }), put(SPAN + 14, -9.6, -1, 9, 8, 6, 8.75, BARN, { rise: 3.2 }),
  ],
  lamps: [at(-7.4, -4.6), at(-7.4, 5), at(-17, -4.4), at(-26, 11.6), at(SPAN + 6, -5), at(SPAN + 6, 6), at(SPAN + 20, 5.4)],
  seats: [17.2, 32.8].flatMap(u => [[...at(u, HALF - 0.75), face(1)], [...at(u, -HALF + 0.75), face(-1)]]),      // in the open bays, looking out over the water
  harbour: null,
  laps: [
    { name: 'through the Long Room', pts: over([[-26, 0], [-14, 0], [-4, 0], [10, -1.2], [25, 1.2], [40, -1.2], [52, 0], [60, 1], [72, 1]]) },
    { name: 'under the Long Room', pts: [...over([[-29, 0], [-25, -1.5], [-19, -8]]), ...under, ...over([[7, 27], [0, 22], [-5, 15], [-7.5, 9], [-11, 3], [-18, 0.4], [-26, 0]])] },
  ],
  folk: [
    { id: 'thea', n: 'Thea', x: at(9.5, 3.9)[0], z: at(9.5, 3.9)[1], a: face(-1), sign: 'Lattice Eat', kit: kit({ head: 'bandana', top: 'tee-mustard', bottoms: 'overalls' }), look: look({ skin: 4, hair: 'curly', hairColor: 'black', height: 168 }), say: ['Best pie on the bridge. It’s a short bridge.', 'Pick a side. The view’s the same water twice.'] },
    { id: 'mabry', n: 'Mabry', x: at(25, -3.9)[0], z: at(25, -3.9)[1], a: face(1), sign: 'Bait & Switches', kit: kit({ head: 'bucket', top: 'flannel-green', bottoms: 'work-pants' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 179 }), say: ['Trapdoor’s in the back. Drop a line while you think.', 'Worms on the left. Don’t mix them up.'] },
    { id: 'dell', n: 'Dell', x: at(40.5, 3.9)[0], z: at(40.5, 3.9)[1], a: face(-1), sign: 'Cover Story', kit: kit({ head: 'mill-cap', top: 'breton', bottoms: 'jeans-rolled', eyes: 'wire-specs' }), look: look({ skin: 5, hair: 'buzz', hairColor: 'black', height: 174 }), say: ['Nobody needs a hat in here. That’s the trouble.', 'Wind took it? I’ve got a net down there.'] },
  ],
  strolls: [over([[3, -4], [16, -3.6], [30, -3.7]]), over([[47, 3.7], [31, 3.6], [18, 3.7]])],
};
