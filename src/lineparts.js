// Loomis Wire's Longhand: a groupset bent out of wire (Finn, 2026-12-29: "I'm gonna make a few more group sets like these"). Two rings, seven cogs, friction, for drop bars.
// Looks: linelooks.js. Same words as setparts.js, which these come after. No part is a copy of a real one; every number is a guess.
const LINE = { by: 'loomis', house: 'longhand', color: 0xd9dce0, accent: 0x2b6350, grade: 2, year: 1978 };
export const LINE_PARTS = {
  cranks: [{ ...LINE, id: 'loomis-longhand-cranks', name: 'Longhand crankset, 46/30', rings: [46, 30], arms: 5, bcd: 110, inner: 74, saves: 10, says: 'Start at any bolt and follow it round with your finger. You come back to the same bolt.' }],
  frontMech: [{ ...LINE, id: 'loomis-longhand-fd', name: 'Longhand front derailleur', top: [44, 50], capacity: 18, says: 'Plain. They know when to stop.' }],
  rearMech: [{ ...LINE, id: 'loomis-longhand-rd', name: 'Longhand rear derailleur', pull: 'friction', maxCog: 34, capacity: 38, cage: 'long', shift: 0.86, saves: 20, says: 'An eight. Or it is lying down and it is forever. They say eight.' }],
  cassette: [{ ...LINE, id: 'loomis-longhand-13-32', name: 'Longhand 7-speed 13–32', kind: 'cassette', cogs: [13, 15, 17, 20, 24, 28, 32], fits: ['hg'], color: 0xb6bac0, saves: 15, says: 'Look between the big ones, going slowly. It is all loops.' }],
  shifters: [{ ...LINE, id: 'loomis-longhand-barends', name: 'Longhand bar-end shifters', type: 'barend', speeds: 0, front: 2, friction: true, ratchet: true, bar: 'any', shift: 0.86, says: 'Bent first try. The box under the bench says otherwise.' }],
  brakes: [{ ...LINE, id: 'loomis-longhand-cantis', name: 'Longhand cantilevers', type: 'canti', power: 6.4, says: 'There is a spring in it because it is one. Same wire, wound twice round.' }],
  levers: [{ ...LINE, id: 'loomis-longhand-levers', name: 'Longhand road levers', type: 'road', bar: 'drop', pull: 'short', top: true, says: 'Narrow, and just right by the second hill.' }],
  hubs: [{ ...LINE, id: 'loomis-longhand-hub', name: 'Longhand hub', points: 20, pitch: 2300, loud: 0.6, body: ['hg'], holes: [32, 36], width: 135, flange: 0.03, saves: 0, says: 'One turn of wire round the middle. They could not help it.' }],
  pedals: [{ ...LINE, id: 'loomis-longhand-pedals', name: 'Longhand pedals', size: [0.1, 0.088], look: { pedal: 'line' }, saves: 25, says: 'A wire round the edge, top and bottom, so there is no wrong way up.' }],
};
export const LINE_BOXES = [{ by: 'loomis', id: 'loomis-longhand', name: 'Longhand 2×7, friction', year: 1978, color: LINE.color, parts: { cranks: 'loomis-longhand-cranks', frontMech: 'loomis-longhand-fd', rearMech: 'loomis-longhand-rd', cassette: 'loomis-longhand-13-32', chain: 'kitamori-rainshadow-chain', shifters: 'loomis-longhand-barends' } }];
