// The cups in your shed. Whoever has a cup of tea with you when something is mended leaves the cup behind (moments.js, ringhamMoments.js): they stand on a little
// shelf over the milk crates, one more for each repair, and there is always one more than there have been people. Nobody mentions it. No rendering: repairMesh.js draws them.
export const CUPS = {
  shed: { who: 'Hal', color: 0x9fb4c4, rim: 0x2c3034 }, stand: { who: 'rosa', color: 0xc2552c }, lamps: { who: 'priya', color: 0xc9588a }, signs: { who: 'mo', color: 0xf2c531 },
  bridge: { who: 'Walt', color: 0xe9ecec, rim: 0x2f5d8a }, lift: { who: 'Dee', color: 0x5f86a8 }, phone: { who: 'pete', color: 0x5b6672 }, signal: { who: 'juno', color: 0xe9d8a6, rim: 0x3a6ea5 },
  gondola: { who: 'edie', color: 0x9a4a6a, rim: 0xf0e6cc }, spring: { who: 'maud', color: 0xb5653a }, mill: { who: 'greta', color: 0xf0e6cc, rim: 0xb9793a }, meadow: { who: 'posy', color: 0xe8a06a, band: 0x64853f }, canal: { who: 'hugo', color: 0x25406b, rim: 0xb8442f },
  swing: { who: 'cass', color: 0xe0c040, rim: 0x24405a }, works: { who: 'ferris', color: 0x3a3f46, band: 0xb8442f }, farm: { who: 'sunny', color: 0x8fb35a }, metro: { who: 'odile', color: 0xc8553d, rim: 0xf0e6cc }, north: { who: 'oona', color: 0x3f77a8, band: 0xd0452f },
  lantern: { who: 'ambrose', color: 0x7a4f8f, rim: 0xe9d8a6 }, maple: { who: 'fitz', color: 0xb8442f, band: 0xf2c531 }, sides: { who: 'kip', color: 0xd97a1e }, summit: { who: 'anselm', color: 0x4a6a5a, rim: 0xe8e4d8 }, light: { who: 'bram', color: 0x24405a, band: 0xe9ecec },
  wheel: { who: 'iain', color: 0x2c4a6b, rim: 0xc9b48a }, stove: { who: 'hamish', color: 0x3d5a40, band: 0xb5532a }, stone: { who: 'ines', color: 0x8a8d92, rim: 0x26262a }, bus: { who: 'gus', color: 0x2f6f9a, band: 0xf2c531 },
  walk: { who: 'opal', color: 0x4b3a86, rim: 0xe0b878 }, roof: { who: 'everett', color: 0x9b3b2c, rim: 0x5a4a40 }, reel: { who: 'rosa', color: 0x17171a, band: 0xf0ead8 }, line: { who: 'priya', color: 0xf4efe0, band: 0x1d1f21 },
  radio: { who: 'odile', color: 0x55604a, rim: 0xc23a2c }, first: { who: 'Loretta', color: 0x3f7a4e, rim: 0xc9a24a }, horn: { who: 'Lupe', color: 0xc23a2c, band: 0xf0e6cc }, vote: { who: 'Juniper', color: 0xf0d060, band: 0xc8372d },
  rack: { who: 'Resi', color: 0xf4f1e6, band: 0x3a6a4a }, middle: { who: 'isla', color: 0x4a86b8, rim: 0xf0e6cc }, lake: { who: 'priya', color: 0x9fd0d8, rim: 0x1d3a4a }, rope: { who: 'Aiko', color: 0xd4602e, rim: 0xf4efe0 }, tunnel: { who: 'the driver', color: 0x26282c, band: 0xd9a441 },
  tea: { who: 'noriko', color: 0x6f8f4a, rim: 0x2c3a20 }, mesa: { who: 'Cruz', color: 0xc8683a, band: 0x5fa8a0 }, trestle: { who: 'theo', color: 0xa9714a, rim: 0x3a2a1c }, pump: { who: 'arlo', color: 0xe3c87a, band: 0xb8372b }, point: { who: 'Marnie', color: 0xf3f0e4, band: 0xb4372f },
  bay: { who: 'noor', color: 0x2f5d4a, band: 0xd0305a }, ferry: { who: 'ines', color: 0xe07a5a, rim: 0x2f6f73 }, board: { who: 'pete', color: 0x24453a, band: 0xf4efdc }, gnome: { who: 'Professor Lim', color: 0x6a4a3a, rim: 0xc9a24a }, clock: { who: 'rosa', color: 0x1d2a44, rim: 0xe2c25a },
  freezer: { who: 'Winnie', color: 0xbfe0d2, rim: 0x8a5a3a }, neon: { who: 'colette', color: 0x26364f, band: 0xff8cc4 }, scope: { who: 'Gretchen', color: 0x5f8078, band: 0xd9ad55 }, frogs: { who: 'Silas', color: 0x7aa23a, rim: 0xf0ecc8 },
  bees: { who: 'Tobias', color: 0xe8b84a, rim: 0x3a2c20 }, cairn: { who: 'mo', color: 0x8d948f, band: 0xc8553d }, maps: { who: 'Walter P.', color: 0xf2ecd8, band: 0x3c5a4a }, mooring: { who: 'Nan', color: 0x24405a, rim: 0xd9c79a },
  cork: { who: 'ugo', color: 0xc49a6a, rim: 0x3a2a1c }, red: { who: 'Donatella', color: 0x7a1730, rim: 0xd5dade }, eight: { who: 'Franca', color: 0xe58fa6, rim: 0xf0e6cc }, lunch: { who: 'Amedeo', color: 0x4d6b2c, band: 0xf6f3ea },
  jukebox: { who: 'Duke', color: 0xe9c46a, rim: 0xc2321a }, grip: { who: 'Ignacio', color: 0x8f979d, band: 0x26262a }, cinder: { who: 'Keoni', color: 0xe0762a }, bells: { who: 'Pilar', color: 0xf4f6f6, rim: 0x5b9a8a },
  moo: { who: 'Solveig', color: 0xf4f1ea, band: 0x1c1c1c }, gust: { who: 'Birdie', color: 0xc8372d, rim: 0xaeb4b8 }, curds: { who: 'Delmar', color: 0xf0c050 }, bishop: { who: 'Verlyn', color: 0x3f6f3a, rim: 0xe9c53a },
  gauge: { who: 'Captain Dewey', color: 0x24405a, band: 0xf2efe6 }, thaw: { who: 'Marisol', color: 0xe8553c, rim: 0xbfe6f2 }, tubby: { who: 'quill', color: 0xf2efe6, band: 0x24304a }, drip: { who: 'Hollis Ann', color: 0x8fc6d6, rim: 0x3a4a52 },
  loom: { who: 'Bridget', color: 0xf0e6cc, band: 0xb8372b }, sap: { who: 'amos', color: 0x9a5a22, rim: 0xf0e6cc }, robot: { who: 'peggy', color: 0x8a9096, band: 0xe07a2c }, lodgers: { who: 'Opal', color: 0x4a6a48, rim: 0xc9ae82 },
};
const JAR = { who: 'Hal', color: 0xcfe0da, tall: true };   // Hal's, if you took the only cup (state.work.cup)
export const EXTRA = { color: 0xf1ead8, band: 0xe2b93b };   // the one over: cream, with a yellow stripe
// What stands on the shelf, left to right, for the repairs done, in the order they were done.
export const shelf = (done, cup, far = []) => done.some(id => CUPS[id]) ? [EXTRA, ...[...done, ...far.filter(id => !done.includes(id))].filter(id => CUPS[id]).map(id => id === 'shed' && cup ? JAR : CUPS[id])] : [];
// Cups from the other islands come home with the rider: which orders' (state.cups, a list that travels in the save). `has`: whether this island has a scene for an order.
// Two islands have an order called `light`: The Big Ring's cup goes by `point`.
export const cupOf = (map, id) => map === 'fourwinds' && id === 'light' ? 'point' : id;
export function bringCups(state, has, map) {
  for (const id of (state.work?.open ? state.workWas : state.work)?.done ?? []) { const c = cupOf(map, id); if (CUPS[c] && has(id) && !state.cups?.includes(c)) (state.cups ??= []).push(c); }
}
