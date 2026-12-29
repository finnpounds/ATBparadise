// Little Ringham's harbor made a whole ring (Finn, 2026-12-29, of the drawing: "these cities are good - honestly there could be more like this on the story islands overall", then "These are all awesome to do them."):
// a stone quay along the west side, which was a grass bank, with tall boathouses behind it, and two more on the east side (the gap by the bar is the bar's yard). So the way round the water is one lap: the promenade, the east quay, the drawbridge, the west quay.
// Data only; centers.js lays it, centersMesh.js draws it, centersfolk.js runs it. docs/centers.md. The names, the people and their words are Claude's, not judged by Finn. Metres; a way `a` looks along (sin a, cos a).
const E = Math.PI / 2, W = -Math.PI / 2, kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });

export const TOP = 10.72, EDGE = -174.5, BACK = -183.5, Z0 = 187.5, Z1 = 268;      // the west quay: level with the promenade, its edge over the water, and where the houses' fronts stand
const RAMP = { x: -181.8, hw: 3.5, z0: Z1, z1: 277, y1: 9.76 };                      // down its south end to the drawbridge
const SLIP = { x: EDGE + 1.2, hw: 1.2, z0: 254.4, z1: 238.4, y1: 7.72 };           // and down its face to the boats' dock (marinas.js, z 236), through a gap in the rail
const CREAM = 0xf4efe4, SLATE = 0x4a4f58, RUST = 0x7a4a3c, SEA = 0x3f5a66;
const west = (z, w, h, wall, roof, more) => ({ x: BACK - 4.25, z, a: E, w, d: 8.5, h, y: TOP, floors: 2, wall, trim: CREAM, roof, rise: 3.6, style: 'boat', ...more });
const east = (z, w, h, wall, roof, more) => ({ x: -78.25, z, a: W, w, d: 8.5, h, y: 10.7, floors: 2, wall, trim: CREAM, roof, rise: 3.4, style: 'boat', ...more });

export const RING = {
  id: 'ring', map: 'tutorial', name: 'Harbor Ring', mid: [-139, 236], r: 110, icon: '⚓', color: '#2f6f8f', mark: [-179, 232],
  floors: [
    { x: (EDGE + BACK) / 2, z: (Z0 + Z1) / 2, s: 0, c: 1, hw: (EDGE - BACK) / 2, hd: (Z1 - Z0) / 2, y: TOP, fall: 0, deep: 5, color: 0x9d998b },
    { x: RAMP.x, z: (RAMP.z0 + RAMP.z1) / 2, s: 0, c: 1, hw: RAMP.hw, hd: (RAMP.z1 - RAMP.z0) / 2, y: (TOP + RAMP.y1) / 2, fall: (TOP - RAMP.y1) / (RAMP.z1 - RAMP.z0), deep: 4, color: 0x9d998b },
    { x: -181.25, z: 280.7, s: 0, c: 1, hw: 9.75, hd: 3.7, y: RAMP.y1, fall: 0, deep: 3, color: 0x9d998b },
    { x: SLIP.x, z: SLIP.z0 + 1.4, s: 0, c: 1, hw: SLIP.hw, hd: 1.4, y: TOP, fall: 0, deep: 5, color: 0xa9a596 },
    { x: SLIP.x, z: (SLIP.z0 + SLIP.z1) / 2, s: 0, c: 1, hw: SLIP.hw, hd: (SLIP.z0 - SLIP.z1) / 2, y: (TOP + SLIP.y1) / 2, fall: -(TOP - SLIP.y1) / (SLIP.z0 - SLIP.z1), deep: 4, color: 0xa9a596 },
    { x: SLIP.x, z: 236.4, s: 0, c: 1, hw: SLIP.hw, hd: 2, y: SLIP.y1, fall: 0, deep: 3, color: 0xa9a596 },
  ],
  openings: [{ bridge: 'Harbour Drawbridge', side: -1, from: 0, to: 73 }],       // the last of the drawbridge's rail on this side is left out, so the lap runs straight on to it
  // Once round the water, as check.mjs rides it both ways.
  laps: [{ name: 'the lap of the harbor', pts: [[-140, 183.6], [-172, 183.9], [-177, 186], [-178.4, 191], [-178.3, 210], [-178.2, 235], [-178.4, 262], [-180.4, 269], [-181.9, 277], [-181.4, 280], [-179.8, 283], [-177, 285.2], [-173.9, 286], [-150, 286], [-120, 286], [-99.5, 286.2], [-96.2, 285.9], [-93.6, 283.8], [-92.6, 280], [-92.6, 274], [-93, 262], [-95.5, 240], [-96, 215], [-96.4, 196], [-97.4, 191], [-100.5, 187], [-105, 185.2], [-112, 184.6], [-140, 183.6], [-150, 183.6]] }],
  paving: { x0: BACK, x1: EDGE, z0: Z0, z1: Z1, y: TOP },
  // (the first four are not the harbor's: trails that stopped in the grass a few metres short of the next one, 2026-12-29)
  treads: [...[[-146, 86, -144.8, 98], [-305.4, 6.7, -310.7, 8.2], [289, -199.6, 287.8, -193.9], [-293.3, 16.1, -306.7, 20]].map(pts => ({ surface: 'dirt', half: 1, pts })), { surface: 'road', half: 1, pts: [SLIP.x, SLIP.z0 + 2, SLIP.x, 235.6] }, ...[0, 1, 2, 3, 4].map(i => ({ surface: 'road', half: 1, pts: [BACK + 0.9 + i * 1.8, Z0, BACK + 0.9 + i * 1.8, Z1] })), { surface: 'road', half: 3, pts: [RAMP.x, Z1, RAMP.x, 280.8, -188, 280.8] }, { surface: 'road', half: 3, pts: [RAMP.x, 280.8, -174.6, 280.8] }, { surface: 'road', half: 2.2, pts: [-179, 188, -178, 184.2, -151, 183.6] }],
  clear: [[-179, 186, -179, 270, 5.4], [-187.8, 188, -187.8, 268, 6.2], [-183, 268, -183, 284, 3.6], [-191, 281, -173, 281, 3.6], [-79, 234, -79, 249, 5]],
  walls: [[EDGE, Z0 + 1, EDGE, SLIP.z0], [EDGE, SLIP.z0 + 2.8, EDGE, Z1], [EDGE, Z1, RAMP.x + RAMP.hw, Z1]],             // a rail on a stone face, as the east quay's (harbourMesh.js)
  rails: [[SLIP.x + SLIP.hw, SLIP.z1 + 0.4, SLIP.x + SLIP.hw, SLIP.z0], [SLIP.x + SLIP.hw, SLIP.z0, SLIP.x + SLIP.hw, SLIP.z0 + 2.8], [EDGE, SLIP.z0 + 2.8, SLIP.x + SLIP.hw, SLIP.z0 + 2.8], [RAMP.x + RAMP.hw, Z1, RAMP.x + RAMP.hw, RAMP.z1], [RAMP.x + RAMP.hw, RAMP.z1, -171.6, RAMP.z1], [-171.6, RAMP.z1, -171.6, 284.2]],
  houses: [
    west(193.6, 8, 6.6, 0xe2a13c, SLATE), west(201.7, 8, 7.6, 0x3d6b96, RUST, { shop: true, name: 'THE LOW TIDE CAFÉ', under: 'fills up twice a day', board: 0x23404d, awn: 0xf6f1e4 }), west(210, 8.4, 6.8, CREAM, SEA, { x: BACK - 3.2, d: 6.4 }), west(218.4, 8.2, 7.9, 0xc2452f, SLATE, { shop: true, name: 'LOOSE ENDS', under: 'rope, wool and what is left', board: 0xf4efe4, ink: 0x7c2418 }),
    west(231.6, 8.2, 7.2, 0x7fb0a8, RUST), west(239.9, 8.2, 8, 0xf1cdb0, SLATE, { shop: true, name: 'BUOY MEETS GRILL', under: 'fish, mostly', board: 0x2f4a5a, awn: 0xc2452f }), west(248.2, 8.2, 6.7, 0x9db36b, SEA), west(256.4, 8, 7.7, 0xf4efe4, RUST), west(264, 7, 6.6, 0xd98f6a, SLATE),
    east(237.3, 7.6, 6.8, 0xe2a13c, SLATE), east(244.8, 7, 7.6, CREAM, RUST),
  ],
  harbour: {
    boats: [[-170.6, 214, Math.PI, 0xe2a13c, 7.5, 1], [-171.2, 223.5, 0, 0x3d6b96, 6], [-171.6, 263, 0, 0x5a8f6a, 6.6]],
    tables: [[-180.2, 199.6, 0x2f7fb8], [-180.2, 204, 0xf2c531], [-180, 238, 0xc2452f], [-180, 242.2, 0xf2efe6]],
    benches: [[-176.1, 208, E], [-176.1, 222, E], [-176.1, 234.6, E], [-176.1, 250, E], [-176.1, 260, E]],
    tubs: [[-182.5, 197.4], [-182.5, 206], [-182.5, 222.9], [-182.5, 227.2], [-182.5, 244.4], [-182.5, 252.2]],
    pots: [[-176.4, 194, 0], [-176.4, 242, 1], [-181.6, 260.4, 0]],
    bunting: [[-176, 205.6, -182.6, 214], [-176, 236, -182.6, 244.3]],
  },
  lamps: [[-175.7, 197], [-175.7, 215.5], [-175.7, 229.5], [-175.7, 246.8], [-175.7, 264]],
  seats: [[-176.1, 208, E], [-176.1, 222, E], [-176.1, 234.6, E], [-176.1, 250, E], [-176.1, 260, E]],
  folk: [
    { id: 'merrick', n: 'Merrick', x: -181.9, z: 203.3, a: E, sign: 'The Low Tide Café', kit: kit({ head: 'beanie', top: 'breton', bottoms: 'jeans-rolled' }), look: look({ skin: 4, hairColor: 'grey', beard: 'full', height: 180 }), say: ['Tide’s in. Kettle’s on.', 'You did the lap? Do it the other way.'] },
    { id: 'tolly', n: 'Tolly', x: -181.9, z: 220.2, a: E, sign: 'Loose Ends', kit: kit({ top: 'fair-isle', bottoms: 'overalls', eyes: 'wire-specs' }), look: look({ skin: 1, hair: 'curly', hairColor: 'auburn', height: 165 }), say: ['It’s all one piece of string, really.', 'I only sell the middles.'] },
    { id: 'osk', n: 'Osk', x: -181.9, z: 241.7, a: E, sign: 'Buoy Meets Grill', kit: kit({ head: 'bandana', top: 'tee-rust', over: 'fishing-vest', bottoms: 'work-pants' }), look: look({ skin: 5, hair: 'buzz', hairColor: 'black', height: 176 }), say: ['The sign was my sister’s idea.', 'Mind the gulls. They’ve learned.'] },
    { id: 'corin', n: 'Corin', x: -177.2, z: 255.4, a: E, kit: kit({ head: 'straw-hat', top: 'thermal', bottoms: 'work-pants' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'dark', height: 170 }), say: ['Fourth coat this year. She’s mostly paint.', 'Quarter of a mile round. I’ve measured it in biscuits.'] },
  ],
  strolls: [[[-179, 191], [-178.4, 208], [-178.4, 226], [-178.8, 246], [-179, 263]], [[-178.2, 258], [-178, 232], [-178.6, 212], [-178.4, 196]]],
};
