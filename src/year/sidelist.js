// What there is to do besides on the islands of Story mode, and when (docs/story-mode.md, "If you like"). Finn, 2026-12-27: "the story feels pretty railroaded overall so far, make it so there are lots of side quests
// that you can do before progressing in the main story", and "the side quests should be relatively optional, just make the world richer with more to do". So nothing in the story asks for one or waits for one.
// What is said is in words.js (SIDE); sides.js draws them. No browser in here: check.mjs looks that each place is clear ground and each has its words.
//
// at: [x, z, facing]: where it begins. open(c): whether it is there yet; c: { noted(name), done(id), told(id), tool(id), part, step }. Kept in state.sides[id]: { told, got: [which], done }, with the rider. An id is in people's saves: add, never rename.
const evening = c => c.part === 'dusk';
export const SIDES = {
  tutorial: [
    { id: 'sketches', open: () => true, spots: [[-292, 196, 1.96], [-40, 34, 1.96], [243, -39, 0.39], [-122, -206, 1.57], [186, 261, 5.11]] },
    { id: 'race', at: [-133, 146, 1.6], end: [-20, 12], open: c => c.step !== 'up' && !(c.done('race') && !evening(c)) },
    { id: 'signs', at: [-115.6, 69.4, 0.7], open: c => evening(c) || c.part === 'hole' && !c.done('signs') || c.told('signs') && !c.done('signs'),
      spots: [[-88, 166, -262, 226], [-24, 16, -96, 276], [168, 252, 112, 4]] },      // each with what it ought to point at
    { id: 'gull', at: [-70, 176, 0.6], open: c => !!c.noted('lift'), spots: [[-58, 190], [-10, 208], [52, 228], [-14, 200]] },
    { id: 'record', at: [226, -62, 2.4], end: [172, 248], secs: 90, open: c => !!c.noted('lift') },
    { id: 'mail', at: [-250, 214, 2.4], open: c => !!c.noted('signal'), spots: [[-43, -10], [156, 270], [342, -187], [243, -57]] },
    { id: 'flat', at: [-240, 20, 2.2], open: c => c.tool('pump') && !evening(c) && !(c.told('signs') && !c.done('signs')) && !(c.part === 'hole' && !c.done('signs')) },
    { id: 'kite', at: [7, 119, 3.6], open: c => c.done('race') && !evening(c) && c.step !== 'up' },
  ],
  wheelhouse: [
    { id: 'sketches2', words: 'sketches', open: () => true, spots: [[104, -16, 3.93], [-315, -131, 3.14], [225, -248, 5.11], [60, 265, 4.32], [-520, 275, 1.18]] },
    { id: 'bread', at: [-398, 47, 2.6], open: () => true, spots: [[-319, -210], [-158, -239], [-254.5, 119.7], [-407, -101]] },
    { id: 'hats', at: [-376, 45.6, 0], open: c => !!c.noted('gondola') && c.part !== 'thaw', spots: [[-151, -35], [-240, -13], [-60, 215]] },
    { id: 'wood', at: null, open: c => !!c.noted('ferris'), spots: [[-180, -159], [-364, -218], [-170, -200]] },      // at: the ironworks' own hammer (sides.js)
    { id: 'bells', at: [-128, 92, 0.8], open: c => !!c.noted('lifts'), spots: [[72, -94], [-54, -253], [-141, 98], [140, 112]] },
  ],
};
export const wordsOf = q => q.words ?? q.id;
export const ALL_SIDES = Object.values(SIDES).flat();
