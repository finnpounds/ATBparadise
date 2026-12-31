// What there is to do besides on the islands of Story mode, and when (docs/story-mode.md, "If you like"). Finn, 2026-12-27: "the story feels pretty railroaded overall so far, make it so there are lots of side quests
// that you can do before progressing in the main story", and "the side quests should be relatively optional, just make the world richer with more to do". So nothing in the story asks for one, but that any three of an island's nine send the train on (NINE).
// What is said is in words.js (SIDE); sides.js draws them. No browser in here: check.mjs looks that each place is clear ground and each has its words.
//
// at: [x, z, facing]: where it begins. open(c): whether it is there yet; c: { noted(name), done(id), told(id), tool(id), part, step }. Kept in state.sides[id]: { told, got: [which], done }, with the rider. An id is in people's saves: add, never rename.
const evening = c => c.part === 'dusk';
// When each thing on the first island is first spoken of: on the list of missions and so on the map, on the card by your bed, and by whoever would send you to it. Before that it is there all the same for anybody who rides up to it, and once
// begun it is on the list. Finn, 2026-12-28, of a page that said the first evening was too full ("That evening, only Finn the horse and dominoes call out to you. The rest get introduced the next day"): "I agree with everything in that artifact".
// The evening has the horse and the dominoes; the second day the rest, a few at each of its free stretches. sprout: the small tree in your back wheel (sprout.js).
const DAY2 = ['morning', 'up', 'lift', 'round', 'signal', 'rest', 'ask'], FROM = { finn: 'dusk', bones: 'dusk', mo: 'up', walt: 'up', sketches: 'up', race: 'round', gull: 'round', record: 'round', sprout: 'round' };      // (and whatever isn't here: rest)
export const spoken = (id, c) => FROM[id] === 'dusk' || !!c.told(id) || !evening(c) && (c.part !== 'day' || DAY2.indexOf(c.step) >= DAY2.indexOf(FROM[id] ?? 'rest'));
export const SIDES = {
  tutorial: [
    { id: 'sketches', open: () => true, spots: [[-162, 157, 1.57], [-40, 34, 1.96], [243, -39, 0.39], [-122, -206, 1.57], [186, 261, 5.11]] },
    { id: 'race', at: [-133, 146, 1.6], end: [-20, 12], open: c => c.step !== 'up' && !(c.done('race') && !evening(c)) },
    { id: 'signs', at: [-115.6, 69.4, 0.7], open: c => (c.step === 'rest' || ['hole', 'april'].includes(c.part)) && !c.done('signs') || c.told('signs') && !c.done('signs'),
      spots: [[-88, 166, -262, 226], [-24, 16, -96, 276], [168, 252, 112, 4]] },      // each with what it ought to point at
    { id: 'gull', at: [-70, 176, 0.6], open: c => !!c.noted('lift'), spots: [[-58, 190], [-10, 208], [52, 228], [-14, 200]] },
    { id: 'record', at: [226, -62, 2.4], end: [172, 248], way: 'Easy Does It', secs: 90, open: c => !!c.noted('lift') },
    { id: 'mail', at: [-250, 214, 2.4], open: c => !!c.noted('signal'), spots: [[-43, -10], [156, 270], [342, -187], [243, -57]] },
    { id: 'finn', at: [-262.5, 219, -0.35], home: [-283, -36, -1.571], open: () => true },      // home: his stable, which way its front looks
    { id: 'flat', at: [-240, 20, 2.2], open: c => c.tool('pump') && !evening(c) && !(c.told('signs') && !c.done('signs')) && !((c.step === 'rest' || ['hole', 'april'].includes(c.part)) && !c.done('signs')) },
    { id: 'kite', at: [7, 119, 3.6], open: c => c.done('race') && !evening(c) && c.step !== 'up' },
  ],
  wheelhouse: [
    { id: 'sketches2', words: 'sketches', open: () => true, spots: [[104, -16, 3.93], [-315, -131, 3.14], [225, -248, 5.11], [60, 265, 4.32], [-520, 275, 1.18]] },
    { id: 'bread', at: [-398, 47, 2.6], open: () => true, spots: [[-319, -210], [-158, -239], [-254.5, 119.7], [-407, -101]] },
    { id: 'hats', at: [-376, 45.6, 0], open: c => !!c.noted('gondola') && c.part !== 'thaw', spots: [[-151, -35], [-240, -13], [-60, 215]] },
    { id: 'wood', at: null, open: c => !!c.noted('ferris'), spots: [[-180, -159], [-364, -218], [-170, -200]] },      // at: the ironworks' own hammer (sides.js)
    { id: 'bells', at: [-128, 92, 0.8], open: c => !!c.noted('lifts'), spots: [[72, -94], [-54, -253], [-141, 98], [140, 112]] },
    { id: 'lamp', at: [-128, 92, 0.8], open: c => c.part !== 'thaw', spots: [[111, -8.2, -0.24]] },      // (Wendell again, where he stands for the bells)
    { id: 'sled', at: [18.4, 414.8, 3.8], open: c => c.part !== 'thaw' },
    { id: 'cans', at: [96, -249.6, 0.3], open: c => c.part !== 'thaw', spots: [[114, -256.6], [136.9, -258.2], [159.8, -255.7], [181.9, -250.8], [200.5, -238.8], [215.3, -218.8]] },
    { id: 'fish', at: [60, 150, 0.6], frozen: true, open: c => c.part === 'slope' },      // (frozen: out on the lake, and only open while that is ice)
    { id: 'cocoa', at: [128, 30, 2.4], end: [130, 122.6], ice: [60, 150], open: c => c.part !== 'thaw' },      // to Otto: on the shore till the lake freezes, and then out on it (fish)
  ],
  highflange: [
    { id: 'sketches3', words: 'sketches', open: () => true, spots: [[62, 8, 5.2], [38, -592, 2.6], [-70, -300, 0.4], [330, 150, 4.6], [612, -62, 4]] },
    { id: 'posters', at: [30, -12, 0.4], open: () => true, spots: [[-52, 8, 2.4], [64, 20, 4.4], [4, -44, 0.2], [30, 150, 3.6], [-300, 90, 1.7]] },
    { id: 'lost', at: [600, -96, 5.2], open: () => true, spots: [[575, -62], [545, -75], [565, -120], [612, -52], [628, -108]] },
    { id: 'road', words: 'road', at: [38, -592, 0.6], end: [335, -271], way: 'Long Spoke Road', secs: 115, open: () => true },
    { id: 'cones', at: [5, -6, 0.4], first: [-3, -14], step: [0.2, -8.5], n: 9, open: () => true },
    { id: 'pig', at: [66, 34, 3.8], pen: [74, 24, 1.83], loose: [122, 11], open: () => true },
    { id: 'maypole', at: [15, 68, 3.9], pole: [4, 60], open: () => true },
    { id: 'express', at: [-486, 162, 2], open: () => true },
    { id: 'throws', at: [603, -192.5, 0.6], disc: true, open: () => true, spots: [[608.3, -167.9], [624.5, -156.6], [633.6, -140.8], [626.9, -123.6], [642, -120], [651.8, -99.6]] },
    { id: 'rolls', at: [40, -62, 0], open: () => true },
  ],
  // (dry: out on the bed of the lake, which is only there in the story's July)
  // (may: there in May as well, with the lake still full: lake.js)
  bridges: [
    { id: 'sketches4', words: 'sketches', may: true, open: () => true, spots: [[-62, -36, 1.2], [6, 28, 0.2], [408, -300, 4.4], [330, -560, 2.2], [-112, 772, 4.6]] },
    { id: 'museum', dry: true, at: [416, -652, 0.5], open: () => true, spots: [[398, -648], [406, -674], [449, -684], [492, -678], [470, -634]] },
    { id: 'buoys', dry: true, at: [470, -672, 2.6], v: 5.4, open: () => true, spots: [[492, -686], [532, -690], [550, -726], [514, -754], [474, -742], [458, -710]] },
    { id: 'sail', dry: true, at: [344, -700, 1.6], end: [618, -726], open: () => true },
    { id: 'ups', at: [446.5, -615.5, 0.3], open: () => true },
    { id: 'ducks', at: [-78, -34, 0.6], end: [-34, 42.5], out: [-36, 53], open: () => true },
    { id: 'ice', at: [160, 179, 5.4], end: [-4, -12, 3.4], melt: 0.0085, open: () => true },
    { id: 'owls', may: true, at: [-19, 31, 2.4], bridges: ['Hartwell Bridge', 'Mirror Brook Bridge', 'West Branch Bridge'], open: () => true },
    { id: 'tow', at: [-112, -14, 0.6], boat: [-117, -7, 0.5], horse: [-104, -18, 1.2], end: [-79, 41], moored: [-72, 52, 1.4], open: () => true },
    { id: 'quarry', may: true, at: [-251, 789, 1.57], edge: [-240, 793, 1.57], end: [-243, 793], mid: [-181, 792], open: () => true },
  ],
  // (early: there in July as well, when the island can be looked at and has no wind: about.js)
  // September, and all of them out in the four corners of it, as the winds are (septjobs.js). Nothing here sends a train: that island's leaves by itself.
  fourwinds: [
    { id: 'sunny', early: true, at: [-328.6, 167.2, -2.2], odd: [-332, 172], end: [-402, 172], open: () => true },
    { id: 'grapes', at: [314.8, -238.6, 1.6], end: [322, -238], open: () => true },
    { id: 'apples', at: [533, 262, 1.6], spots: [[540, 256], [542, 265], [535, 271]], open: () => true },
    { id: 'sit', early: true, at: [1168, 781, 3], open: () => true },
    { id: 'stones', early: true, at: [394.4, 983.2, -1.05], end: [392, 984, 0], open: () => true },
    { id: 'cows', at: [-178.5, -962, 1.6], pen: [-180, -954], end: [43, -934, -0.44], open: () => true },
    { id: 'skips', early: true, at: [-1027.6, 503.1, -0.2], end: [-1028, 505, -1.8], open: () => true },
    { id: 'cranes', early: true, at: [1298, 264.9, 0], end: [1298, 266, 0], open: () => true },
    { id: 'leaf', at: [1194.6, 108, -2.1], end: [1190, 105], open: () => true },
  ],
};
// The makers, one on each island (makerjobs.js), and on Little Ringham at the very end whoever you missed, along Harbour Street (`came`: the same quest, in the same place in the save). Not among anybody's nine.
const missed = (id, at) => ({ id, at, came: true, open: c => c.part === 'homeward' && !c.done(id) });
export const MAKER_SIDES = {
  tutorial: [{ id: 'hobday', at: [-238, 205, 2.2], open: () => true }, missed('rae', [-259, 208, 1.6]), missed('al', [-250, 193, 1.6]), missed('bertil', [-247, 182, 1.6]), missed('osamu', [-250, 172, 1.6])],
  wheelhouse: [{ id: 'rae', at: [-124.4, 66.9, -1.81], open: c => c.part !== 'thaw' }],
  highflange: [{ id: 'al', at: [18, 11, 1.2], open: () => true }],
  bridges: [{ id: 'bertil', at: [120.7, -55.6, 3.11], open: () => true }],
  fourwinds: [{ id: 'osamu', at: [859.7, 120.3, 2.26], open: () => true }],
};
for (const [map, l] of Object.entries(MAKER_SIDES)) SIDES[map].push(...l);
// What falls out of the sky (skyfall.js; docs/story-islands.md): Topcap's lost things, one on each island, and on Topcap, once the storm round it has gone, two more. Not among anybody's nine.
const afterSky = c => c.part === 'sky' ? c.step === 'after' : ['wet', 'last', 'before', 'first', 'homeward'].includes(c.part);
export const SKYFALL_SIDES = {
  tutorial: [{ id: 'cup', at: [-160, 20, 0.6], drift: [[8, -5], [-7, 9]], open: c => !evening(c) }],
  wheelhouse: [{ id: 'door', at: [-331, 65, 0.9], open: c => c.part !== 'wren' }],
  highflange: [{ id: 'cloud', at: [-62, 42, 2.6], cloud: [-82, -66], open: c => c.part !== 'march', spots: [[-68, 36, 0.4], [-58, 33, -0.2], [-52, 41, -1.2]] }],
  bridges: [{ id: 'basket', dry: true, at: [688, -776, -1.8], post: [684, -780], end: [520, -780], open: () => true },
    { id: 'storm', at: [1052, -1012, -2.4], open: afterSky, spots: [[976, -993.6, 0], [1068, -993.6, 0], [1104, -993.6, 0], [1026, -983.4, Math.PI]] },
    { id: 'dropped', at: [944, -978, 2.2], house: [988, -995.3, 0], open: afterSky, spots: [[1024, -993.6], [988, -993.4], [1000, -993.6], [1070, -983.4], [1080, -993.6]] }],
  fourwinds: [{ id: 'brollies', at: [-9, 132, -1.57], mid: [-48, 146], r: 38, open: c => c.part !== 'winds' || c.noted('winds')?.length > 0 }],
};
for (const [map, l] of Object.entries(SKYFALL_SIDES)) SIDES[map].push(...l);
// Where the small trees grow (Finn, 2026-12-28: "in the story there are people who teach you all these? ... maybe places to go on the map to unpack skills could be cool"; docs/skill-tree.md, "Places and people"): each at a
// place of its own, looked after by somebody who loves that thing. They do the first ability with you, and the tree opens with it lit. In nobody's way: nothing in the story asks for one. tree, skill: which (thingtrees.js);
// at: where the tree is, and which way its keeper looks; who: null and nobody is there but you. open(c), as above, and c.lit(tree, skill), c.tree(tree). Words: KEEP in words.js; played in keepers.js. An id is never kept in a save.
const dotFree = c => !evening(c) && !(c.step === 'rest' || ['hole', 'april'].includes(c.part)) || c.done('signs');      // (she is at her table with the signs else)
export const KEEPERS = {
  tutorial: [
    { id: 'fall', tree: 'you', skill: 'up', who: 'Dot', at: [-108, 95, -2.2], r: 15, heap: [-114, 101], open: c => dotFree(c) && !evening(c) },
    { id: 'hop', tree: 'bike', skill: 'hop2', who: 'Dot', at: [-108, 95, -2.2], open: c => c.part === 'carry' && c.step === 'after' && dotFree(c) && c.lit('you', 'up') && c.tree('bike') },
    { id: 'catch', tree: 'horse', skill: 'trick', who: null, at: [-287.2, -31.8, -1.571], open: c => c.done('finn') && !evening(c) },
    { id: 'line', tree: 'sling', skill: 'row', who: 'Mo', at: [-104, 23, 2.2], hang: [-100.37, 18.5], open: c => c.part === 'april' },
    { id: 'skim', tree: 'bike', skill: 'skim', who: null, at: [-352, -36, -1.571], open: c => c.part === 'carry' && c.step === 'after' && c.tree('bike') },
    { id: 'gallop', tree: 'horse', skill: 'water', who: null, at: [-352, 25, -1.571], open: c => c.done('finn') && c.part === 'homeward' },
  ],
  wheelhouse: [
    { id: 'puff', tree: 'bike', skill: 'sprint', who: 'Ferris', at: [-342, -213, 2.6], open: c => c.part === 'slope' && c.done('wood') && c.tree('bike') },
    { id: 'plank', tree: 'you', skill: 'bones', who: 'Junie', at: [24, 409, -2.4], plank: [17, 408, 2.6], open: c => c.part === 'slope' },
    { id: 'snow', tree: 'ski', skill: 'snow', who: 'Frank', at: [-374, 95, 0.9], open: c => c.part === 'slope' && ['rest', 'after'].includes(c.step) },
  ],
  highflange: [
    { id: 'hover', tree: 'board', skill: 'hover', who: 'Roz', at: [22.5, -602, 0.6], open: c => !!c.noted('fair-top') },
    { id: 'warp', tree: 'disc', skill: 'warp', who: 'Gil', at: [633, -90, 1.9], open: c => !!c.noted('fair-chains') },
  ],
  bridges: [
    { id: 'gone', tree: 'wing', skill: 'wind', who: 'Tunde', dry: true, at: [372, -727, 2.6], open: c => c.part === 'low' },
    { id: 'late', tree: 'rod', skill: 'star', who: 'Enid', at: [-359.6, -253.4, -1.82], open: c => c.part === 'low' && c.step === 'after' },      // (once the Fish is in there)
  ],
};
// Small missions that each teach a newer riding move, if you like (Finn, 2026-12-30; docs/skill-tree.md, "Learn a move"), in nobody's nine and over and above the small trees. step: which of pace.js's steps it is there from, and on every visit after; skill: what
// it lights on the bike's tree, if you haven't, so that it can be done; tricks: which on the trick list count (tricklist.js); at, who: as above; end: where you do it. Words: DRILL in words.js; played in drills.js. Done is kept (state.things.drills): add, never rename.
export const DRILLS = {
  tutorial: [{ id: 'candle', step: 1, who: 'Nell', at: [-95.6, 199.5, 1.6], end: [-92.5, 203], candle: [-93.4, 190.4], tricks: ['grind', 'slide', 'longgrind', 'fakiegrind'] },
    { id: 'kettle', step: 2, who: 'Dee', at: [138.7, -56.5, -2.41], end: [143.4, -66.2], tricks: ['jturn', 'halfcab'] }],
  wheelhouse: [{ id: 'snowman', step: 2, who: null, at: [-300.7, 45, 3.14], end: [-300.7, 40], skill: 'bar', tricks: ['barspin', 'doublebar'] }],
  highflange: [{ id: 'pancake', step: 3, who: 'Otto', at: [-29, -581, 1.5], end: [-12.3, -580.3], skill: 'over', tricks: ['backflip', 'frontflip', 'doubleback', 'doublefront'] },
    { id: 'noroad', step: 3, who: null, at: [79, -745, -1.57], end: [87, -747], tricks: ['wallride'] }],
  fourwinds: [{ id: 'going', step: 4, who: 'Tunde', at: [54.1, -861.7, -2.6], end: [57.6, -865.8] }],
};
// Any THREE of an island's nine send the train on (Finn, 2026-12-27: "make it so that maybe you only have to fill out like 3 things on the tree, but there are 9 to do or something. and they're all really good and you can
// do them all if you want"). Mo's disc and Walt's rod are two of them (lenders.js: note()d, not kept here). Wren's drawings and Dot's flat are over and above.
export const THREE_OF = 3, NINE = {
  tutorial: ['race', 'signs', 'gull', 'record', 'mail', 'kite', 'mo', 'walt', 'finn'],
  wheelhouse: ['bread', 'hats', 'wood', 'lamp', 'sled', 'cans', 'fish', 'cocoa', 'bells'],      // (the bells and the fish are January's; the rest are open by the time the train is)
  highflange: ['posters', 'lost', 'road', 'cones', 'pig', 'maypole', 'express', 'throws', 'rolls'],
  bridges: ['museum', 'buoys', 'sail', 'ups', 'ducks', 'ice', 'owls', 'tow', 'quarry'],
  fourwinds: ['sunny', 'grapes', 'apples', 'sit', 'stones', 'cows', 'skips', 'cranes', 'leaf'],
};
export const sends = map => map !== 'fourwinds';      // whether three of them send the train on: September's has its own way of leaving (winds.js)
export const isDone = (id, state, noted) => id === 'mo' || id === 'walt' ? !!noted(id) : !!state.sides?.[id]?.done;
export const hung = (map, state, noted) => (NINE[map] ?? []).filter(id => isDone(id, state, noted));
export const wordsOf = q => q.words ?? q.id;
export const ALL_SIDES = Object.values(SIDES).flat().filter(q => !q.came);
