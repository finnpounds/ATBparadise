// Songbirds (Finn, 2026-12-20: "various nice little birds flying around the game, chirping in various ways ... a little birding
// in the game as well"). Sixteen real New England birds: who lives where (woods, edges, meadows, water, the shore, high rock), which
// months they are about, how each looks (for birdMesh.js) and what each sings (sound.js `song`). A handful at a time live round the
// eye: perched on a real branch of a real tree (the same limbs main.js draws), hopping and pecking on the ground, flying off in
// bounding arcs when a bike comes at them, gulls and ravens wheeling overhead. The life list (`state.birds`, rider save): a bird
// is seen through binoculars or in a photo, or heard singing close by while you are stopped. No rendering.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { biomeOf } from './biomes.js';
import { did } from './awards.js';
import { hit as skill } from './skills.js';
import { BODIES } from './fishing.js';

// The year's months as seasons.js counts them: 0 March ... 11 February. [first, last] months a bird is about, wrapping.
const ALL = [0, 11];
// Each kind. len: real length (m; drawn 1.5x so it reads at a distance). where: how much it likes each habitat. months: when it is
// here. ground: share of the time it spends on the ground. shy: how close a moving bike may come (m). sings: songs a minute.
// look: back, belly, head, wings, tail, beak, and an extra mark (cheek, crest, cap, shoulder, nape). winter: its winter dress.
// marks: what a birder looks for. song: how a field guide writes it. pay: caps for the first sighting.
export const SPECIES = {
  chickadee: { name: 'Black-capped chickadee', len: 0.13, where: { woods: 3, edge: 3, town: 1 }, months: ALL, ground: 0.05, shy: 4, sings: 5, pay: 2,
    look: [0x8a8a84, 0xeee8dc, 0x161616, 0x6e6e6a, 0x5e5e5a, 0x222222, ['cheek', 0xffffff]],
    marks: 'Black cap and bib, white cheeks, a grey back', song: 'fee-bee, and chick-a-dee-dee-dee' },
  titmouse: { name: 'Tufted titmouse', len: 0.15, where: { woods: 3, edge: 2, town: 1 }, months: ALL, ground: 0.05, shy: 5, sings: 4, pay: 2,
    look: [0x8e96a0, 0xeeeae4, 0x8e96a0, 0x7c848e, 0x7c848e, 0x2a2a2a, ['crest', 0x8e96a0]],
    marks: 'All grey above with a pointed crest and a big black eye', song: 'peter-peter-peter' },
  robin: { name: 'American robin', len: 0.25, where: { edge: 3, meadow: 3, town: 3, woods: 1 }, months: [0, 8], off: 0.25, ground: 0.65, shy: 7, sings: 4, pay: 2,
    look: [0x5a554e, 0xc8642c, 0x2a2a28, 0x55504a, 0x2e2c2a, 0xe0b030],
    marks: 'Brick-red breast, dark head, a yellow bill; runs and stops on the lawn', song: 'cheerily, cheer-up, cheerio' },
  cardinal: { name: 'Northern cardinal', len: 0.22, where: { edge: 3, town: 3, woods: 1 }, months: ALL, ground: 0.25, shy: 6, sings: 4, pay: 2,
    look: [0xb81c1c, 0xd42a24, 0xd42a24, 0xa81818, 0xa01616, 0xf08a4a, ['crest', 0xd42a24]],
    marks: 'All red with a crest and a thick orange bill', song: 'cheer, cheer, cheer, birdie-birdie-birdie' },
  bluejay: { name: 'Blue jay', len: 0.28, where: { woods: 3, edge: 2, town: 1 }, months: ALL, ground: 0.15, shy: 9, sings: 3, pay: 2,
    look: [0x3f7fc8, 0xeef0f2, 0x4a86cc, 0x2f6fc0, 0x3366b8, 0x1a1a1a, ['crest', 0x4a86cc]],
    marks: 'Bright blue above, white below, a crest and a black necklace', song: 'a loud jay! jay!' },
  goldfinch: { name: 'American goldfinch', len: 0.12, where: { meadow: 3, edge: 2 }, months: ALL, ground: 0.15, shy: 6, sings: 4, pay: 2,
    look: [0xf2d21a, 0xf6dc2a, 0xf2d21a, 0x1a1a1a, 0x1a1a1a, 0xf0a060, ['cap', 0x161616]],
    winter: [0xa89a5a, 0xc8c08a, 0xa89a5a],
    marks: 'Lemon yellow with black wings and cap (olive-drab in winter); flies in bounding loops', song: 'po-ta-to-chip, in flight' },
  songsparrow: { name: 'Song sparrow', len: 0.15, where: { edge: 3, meadow: 2, water: 2 }, months: [0, 9], off: 0.3, ground: 0.45, shy: 5, sings: 6, pay: 2,
    look: [0x7a5a3e, 0xe4dccc, 0x6e5038, 0x6a4a30, 0x6a4a30, 0x8a7a6a],
    marks: 'Brown and streaky, a dark spot in the middle of the breast; pumps its tail as it flies', song: 'three sweet notes, then a buzz and a trill' },
  redwing: { name: 'Red-winged blackbird', len: 0.22, where: { water: 4, meadow: 1 }, months: [0, 6], ground: 0.2, shy: 8, sings: 6, pay: 2,
    look: [0x141414, 0x141414, 0x141414, 0x141414, 0x141414, 0x1a1a1a, ['shoulder', 0xd8261c]],
    marks: 'Glossy black with red and yellow shoulders; by cattails and ponds', song: 'conk-la-reee' },
  woodthrush: { name: 'Wood thrush', len: 0.2, where: { woods: 4 }, months: [2, 6], ground: 0.4, shy: 6, sings: 3, pay: 4, dusk: true,
    look: [0x9a6a3a, 0xf2ece0, 0xa86a34, 0x8a5e34, 0x8a5e34, 0xc0a080],
    marks: 'Cinnamon back, white breast with bold dark spots; deep woods', song: 'ee-oh-lay, a fluted song with a trill behind it' },
  downy: { name: 'Downy woodpecker', len: 0.16, where: { woods: 3, edge: 2, town: 1 }, months: ALL, ground: 0, shy: 4, sings: 3, pay: 3, trunk: true,
    look: [0x1e1e1e, 0xf2f2f0, 0x1e1e1e, 0x262626, 0x1e1e1e, 0x333333, ['nape', 0xd02020]],
    marks: 'Black and white, a small bill, a red patch on the back of the head; on the trunks', song: 'a sharp pik, and a fast drumming' },
  junco: { name: 'Dark-eyed junco', len: 0.15, where: { woods: 3, edge: 3 }, months: [8, 1], off: 0.05, ground: 0.7, shy: 5, sings: 3, pay: 2,
    look: [0x4e5258, 0xf0f0f0, 0x4a4e54, 0x4a4e54, 0x3e4248, 0xe8c0c0],
    marks: 'Slate grey with a white belly and white edges to the tail, a pink bill; on the ground in winter', song: 'a dry trill on one note' },
  phoebe: { name: 'Eastern phoebe', len: 0.17, where: { water: 3, edge: 2, town: 2 }, months: [0, 7], ground: 0, shy: 6, sings: 4, pay: 3,
    look: [0x6a6658, 0xeeeadc, 0x4a463e, 0x5e5a4e, 0x4e4a40, 0x1a1a1a],
    marks: 'Grey-brown, darker head, wags its tail; by water and under bridges', song: 'a raspy fee-bee' },
  dove: { name: 'Mourning dove', len: 0.3, where: { edge: 3, meadow: 2, town: 3 }, months: ALL, ground: 0.6, shy: 7, sings: 2, pay: 2,
    look: [0xb09a84, 0xd8c0a8, 0xb8a490, 0xa48c76, 0xa48c76, 0x2a2a2a],
    marks: 'Soft tan with a small head and a long pointed tail; wings whistle as it takes off', song: 'a low, mournful coo-OO-oo, oo, oo' },
  bluebird: { name: 'Eastern bluebird', len: 0.17, where: { meadow: 2, edge: 0.5 }, months: [0, 8], ground: 0.3, shy: 7, sings: 3, pay: 3,
    look: [0x2e6cd0, 0xc0703a, 0x2e6cd0, 0x2a62c4, 0x2a62c4, 0x1a1a1a],
    marks: 'Sky blue above, rusty orange breast; in open fields', song: 'a soft warbled chur-lee, chur-lee' },
  gull: { name: 'Herring gull', len: 0.6, where: { big: 3, water: 0.5 }, months: ALL, ground: 0, shy: 12, sings: 2, pay: 2, soar: true,
    look: [0xb8c0c8, 0xffffff, 0xffffff, 0xb0b8c0, 0xffffff, 0xf0c030],
    marks: 'Pale grey back, white head and body, a yellow bill; wheels over big water', song: 'a laughing kyow-kyow-kyow' },
  raven: { name: 'Common raven', len: 0.62, where: { high: 4, rock: 3 }, months: ALL, ground: 0, shy: 15, sings: 2, pay: 4, soar: true,
    look: [0x121216, 0x16161a, 0x121216, 0x101014, 0x101014, 0x18181c],
    marks: 'Big and all black, a heavy bill and a wedge-shaped tail; soars over high ground and rock', song: 'a deep, croaking gronk' },
  owl: { name: 'Barred owl', len: 0.5, where: { woods: 4 }, months: ALL, ground: 0, shy: 6, sings: 1.5, pay: 4, night: true,
    look: [0x8a7058, 0xd8cab4, 0x8a7058, 0x7a6048, 0x7a6048, 0xe0c050],
    marks: 'Big, round-headed and brown-barred with dark eyes; calls after dark', song: 'who cooks for you, who cooks for you-all' },
};
export const IDS = Object.keys(SPECIES);   // the life list: the seventeen every island shares

// ---- One bird of its own for every island (Finn, 2026-12-28: "continue with item analysis as well. guns and such, binoculars, cameras, etc etc"; the review found the desert had the same birds as the lake, and
// put this first). isle: the map it lives on, and nowhere else. They are a list of their own beside the seventeen above, so a life list that was finished stays finished. Which bird goes where, how often and
// what each does are Claude's. shape: neck, legs (against its body's length), bill [length, width], droop (the bill's bend, rad), fan (crest feathers), tilt (how upright it stands). size: how big it is drawn, where 1.5 times life is too much.
// open: never in a tree. bank: at the water's edge. runs, dances, hovers: what it does (createBirds).
export const LOCALS = {
  puffin: { isle: 'highland', name: 'Atlantic puffin', len: 0.27, where: { big: 14, water: 2 }, months: [1, 5], ground: 1, shy: 6, sings: 2, open: true, bank: true, shape: { legs: 0.14, bill: [1.1, 2.3], tilt: -0.6 },
    look: [0x1c1d22, 0xf4f4f0, 0x1c1d22, 0x24252b, 0x1c1d22, 0xe8662a, ['face', 0xe6e6e2], 0xe8662a],
    marks: 'Black and white with a pale face and a bright orange bill; stands about on the shore', song: 'a low growl, like a far-off chainsaw' },
  roadrunner: { isle: 'homespoke', name: 'Greater roadrunner', len: 0.36, where: { desert: 6 }, months: ALL, ground: 1, shy: 9, sings: 1.5, open: true, runs: true, shape: { legs: 0.38, bill: [2.1, 0.9], tail: 1.7, tilt: -0.12 },
    look: [0x9a8062, 0xe6dcc4, 0x7c6448, 0x806a50, 0x4a3c2e, 0x2e2a26, ['crest', 0x3a2c20], 0x9a8a74],
    marks: 'Streaky brown with a long tail and a rough crest; runs beside the bike for a bit, then wins', song: 'a slow, sad coo, falling' },
  steller: { isle: 'redwood', name: 'Steller’s jay', len: 0.3, where: { woods: 4, edge: 3 }, months: ALL, ground: 0.2, shy: 8, sings: 3, shape: { crest: 1.6 },
    look: [0x2456b8, 0x2f6fd0, 0x16181f, 0x1d4aa8, 0x1f4eb0, 0x14161a, ['crest', 0x16181f]],
    marks: 'Deep blue with a black head and a tall crest; high in the big trees', song: 'a harsh shook-shook-shook' },
  hoopoe: { isle: 'strade', name: 'Eurasian hoopoe', len: 0.27, where: { meadow: 4, edge: 3, town: 1 }, months: ALL, ground: 0.75, shy: 7, sings: 4, shape: { bill: [3.2, 0.7], droop: 0.22, fan: 4 },
    look: [0xd9a070, 0xe6b88e, 0xdb9d68, 0x24201f, 0x24201f, 0x2a2624, ['crest', 0xc98a52]],
    marks: 'Peach with black wings and a long bent bill; puts its crest up when it lands', song: 'oop-oop-oop' },
  crane: { isle: 'driftless', name: 'Sandhill crane', len: 1.1, size: 0.68, where: { meadow: 5 }, months: [0, 8], ground: 1, shy: 14, sings: 1.5, open: true, dances: true, shape: { legs: 0.8, neck: 0.62, bill: [2, 0.9] },
    look: [0x9a9c9e, 0xb8babc, 0xa8aaac, 0x8a8c8e, 0x808284, 0x3a3a3c, ['cap', 0xc8342c], 0x3a3634],
    marks: 'Tall and grey with a red crown; in the farm fields, two together, and sometimes they dance', song: 'a rolling bugle you can hear for a mile' },
  heron: { isle: 'bridges', name: 'Great blue heron', len: 1.2, size: 0.66, where: { water: 6 }, months: [0, 9], ground: 1, shy: 12, sings: 0.7, open: true, bank: true, still: true, shape: { legs: 0.75, neck: 0.62, bill: [2.6, 1], tuck: true },
    look: [0x7f93a6, 0xdfe4e6, 0xf0f2f2, 0x6f8498, 0x5c7084, 0xe0a83a, ['crest', 0x20242a], 0x4a4034],
    marks: 'Blue-grey and very tall; stands at the edge of the water until you get too close', song: 'one cross fraaank' },
  iiwi: { isle: 'volcano', name: 'ʻIʻiwi', len: 0.15, where: { woods: 5, edge: 3 }, months: ALL, ground: 0, shy: 5, sings: 4, shape: { bill: [2.4, 0.8], droop: 0.35 },
    look: [0xd42a1c, 0xe23a26, 0xd42a1c, 0x1c1818, 0x1c1818, 0xf08a5a],
    marks: 'Scarlet with black wings and a curved orange bill, made for one kind of flower', song: 'squeaks, whistles and a rusty hinge' },
  chough: { isle: 'wheelhouse', name: 'Alpine chough', len: 0.38, where: { high: 6, rock: 2 }, months: ALL, ground: 0.8, shy: 4, sings: 3, open: true, shape: { legs: 0.16 },
    look: [0x141419, 0x18181d, 0x141419, 0x101014, 0x101014, 0xf0c22e, null, 0xd8382a],
    marks: 'All black with a yellow bill and red legs; up by the top of the lifts, eyeing your lunch', song: 'a bright, zinging preep' },
  mtbluebird: { isle: 'paradise', name: 'Mountain bluebird', len: 0.18, where: { meadow: 5, edge: 1 }, months: [0, 8], ground: 0.3, shy: 7, sings: 3, hovers: true,
    look: [0x3fa4ea, 0xa8d4ea, 0x4cb0f2, 0x3496dc, 0x3090d4, 0x1c1c1c],
    marks: 'Bluer than the sky, with no red on it; hovers over the meadow, looking down', song: 'a soft, low chur, chur' },
  tanager: { isle: 'ridgegap', name: 'Scarlet tanager', len: 0.17, where: { woods: 4, edge: 2 }, months: [2, 6], ground: 0, shy: 6, sings: 4,
    look: [0xd8201c, 0xe22c22, 0xd8201c, 0x141414, 0x141414, 0xcabfa8], marks: 'Red all over with jet black wings; up in the oaks', song: 'like a robin with a sore throat' },
  oriole: { isle: 'fourwinds', name: 'Baltimore oriole', len: 0.2, where: { edge: 4, town: 2, woods: 1 }, months: [1, 6], ground: 0, shy: 6, sings: 4,
    look: [0xf28a1c, 0xf59a2c, 0x161616, 0x201e1c, 0xd8801e, 0x8a929a], marks: 'Flame orange with a black head and wings; in tall trees at the edge of a street', song: 'a few rich, clear whistles' },
  kingfisher: { isle: 'tutorial', name: 'Belted kingfisher', len: 0.3, where: { water: 8 }, months: ALL, ground: 0, shy: 11, sings: 3, shape: { bill: [2.4, 1.5], crest: 1.2 },
    look: [0x5a7f9c, 0xf2f2ee, 0x5a7f9c, 0x4e7290, 0x4e7290, 0x2a2c30, ['crest', 0x4a6c88]], marks: 'Slate blue with a big shaggy head and a dagger of a bill; on a branch by a pond', song: 'a long dry rattle' },
  towhee: { isle: 'fellsisland', name: 'Eastern towhee', len: 0.2, where: { woods: 3, edge: 4 }, months: [0, 8], ground: 0.7, shy: 5, sings: 5, shape: { tail: 1.2 },
    look: [0x18181a, 0xb85a2a, 0x18181a, 0x1c1c1e, 0x18181a, 0x2a2a2a, ['shoulder', 0xc0602c]], marks: 'Black hood and back, rusty sides; scratches about in the leaves', song: 'drink-your-teeeea' },
  plover: { isle: 'fattire', name: 'Piping plover', len: 0.18, where: { big: 6, water: 2 }, months: [0, 6], ground: 1, shy: 6, sings: 4, open: true, bank: true, shape: { legs: 0.3, bill: [0.7, 1] },
    look: [0xd8c8a8, 0xfaf6ee, 0xdccdb0, 0xcdbc9a, 0xb8a888, 0xf08a2a, ['nape', 0x2a2624], 0xf08a2a], marks: 'The color of dry sand, with orange legs; runs, stops, runs along the shore', song: 'peep-lo, two soft notes' },
  hawk: { isle: 'harvard', name: 'Red-tailed hawk', len: 0.5, where: { town: 3, edge: 3, meadow: 2 }, months: ALL, ground: 0, shy: 12, sings: 1, soar: true,
    look: [0x6a4a32, 0xf0e4d2, 0x5c4230, 0x7a5a40, 0xc05a2c, 0x3a3a3a], marks: 'Broad wings and a brick red tail; circles over the rooftops', song: 'a long, hoarse scream, falling' },
  killdeer: { isle: 'dropout', name: 'Killdeer', len: 0.25, where: { town: 5, meadow: 3 }, months: ALL, ground: 1, shy: 7, sings: 5, open: true, shape: { legs: 0.32, bill: [0.9, 0.9] },
    look: [0x8a6a4a, 0xf8f4ec, 0x86684a, 0x7c5e42, 0xc87a3a, 0x1e1e1e, ['shoulder', 0x1c1a18], 0xc8b090], marks: 'Brown above, white below, a black band at the breast; lives on parking lots and runs ahead of you', song: 'kill-deer, kill-deer' },
  pigeon: { isle: 'highflange', name: 'Rock pigeon', len: 0.33, where: { town: 5, rock: 2, meadow: 1 }, months: ALL, ground: 0.85, shy: 3, sings: 3, open: true, shape: { legs: 0.12 },
    look: [0x8c98a6, 0x9aa4b0, 0x4e5e6e, 0xa8b2bc, 0x5a6672, 0x4a4a4a, ['nape', 0x3f8a6a], 0xd05a5a], marks: 'Grey with a green and purple neck; struts about under the railway arches', song: 'a bubbling coo' },
};
export const LOCAL_IDS = Object.keys(LOCALS), LOCAL_PAY = 5, LOCAL_SET = 25;   // caps for each one seen, and for all of them
for (const id of LOCAL_IDS) SPECIES[id] = { pay: LOCAL_PAY, ...LOCALS[id] };

// ---- More birds (Finn, 2026-12-28: "more birds and fish if it makes sense"). Counted first: nothing swam on any water, after dark there was the one owl, winter and the sea were thin, and Loch Ring and the warm islands had
// New England's birds and little else. So each of these fills one of those, on the islands (`isles`) whose country it really lives in. A third list in the Book, for the same reason as the one above.
// swims: on the water. under: dives to feed, and out of your way. fresh, salt: which water. low: swoops about close to the ground. plunges: drops on a fish. most: how many at once. mates: come together, this many.
// shape also has wing: [span, depth] against the plain wing, in the air; perch: how upright it sits on a limb. Which island, how often, sizes and habits are Claude's, from the field guides' ranges.
const EAST = ['ridgegap', 'bridges', 'fourwinds', 'tutorial', 'fellsisland', 'harvard', 'highflange', 'driftless', 'homespoke'], WEST = ['paradise', 'redwood', 'dropout'], EUROPE = ['highland', 'strade', 'wheelhouse'], WARM = ['volcano', 'fattire'];
const MORE = {
  mallard: { isles: [...EAST, ...WEST, ...EUROPE], name: 'Mallard', len: 0.55, size: 0.62, where: { water: 2.2, big: 0.8 }, months: ALL, ground: 0, shy: 7, sings: 2, swims: true, fresh: true, mates: 3, most: 3, shape: { bill: [1.2, 1.7], neck: 0.1 },
    look: [0x9a8a76, 0xc9c2b4, 0x1f6b45, 0x8a7c6a, 0x2a2624, 0xe0b72e, ['collar', 0xf4f4f0]], marks: 'A green head, a white collar and a yellow bill; tips up, tail in the air, to feed', song: 'quack, quack-quack, as if at a joke' },
  loon: { isles: ['bridges', 'ridgegap', 'fourwinds', 'fellsisland', 'homespoke', 'paradise', 'highland', 'wheelhouse'], name: 'Common loon', len: 0.8, size: 0.78, where: { water: 1.2, big: 3 }, months: [1, 7], ground: 0, shy: 10, sings: 1, dusk: true, swims: true, under: true, fresh: true, mates: 2, most: 2, shape: { bill: [1.7, 1.3], neck: 0.08 },
    look: [0x1a1c20, 0xf2f2ee, 0x15181c, 0x6a7078, 0x15181c, 0x1c1c1e, ['collar', 0xe8e8e4]], marks: 'Black and white, low in the water, a dagger of a bill; it dives, and comes up where you aren’t looking', song: 'a long wail over the lake, best at dusk' },
  eider: { isles: ['tutorial', 'fellsisland', 'harvard', 'highflange', 'homespoke', 'fourwinds', 'highland'], name: 'Common eider', len: 0.6, size: 0.66, where: { big: 1.8 }, months: [7, 1], ground: 0, shy: 10, sings: 1.5, swims: true, under: true, salt: true, mates: 3, most: 3, shape: { bill: [1.4, 1.6], neck: 0.06 },
    look: [0xf4f4f0, 0x17181a, 0xf0f0ea, 0xeaeae4, 0x17181a, 0x9aa070, ['cap', 0x17181a]], marks: 'White above, black below, a black cap; rides the winter sea off the shore in little rafts', song: 'ah-OOO, like somebody hearing gossip' },
  swallow: { isles: [...EAST, ...WEST, ...EUROPE], name: 'Barn swallow', len: 0.17, size: 0.3, where: { meadow: 2.2, water: 1, town: 1.5 }, months: [1, 5], ground: 0, shy: 0, sings: 3, soar: true, low: true, most: 3, shape: { wing: [1.35, 0.6], tail: 1.7 },
    look: [0x23407c, 0xe6b98a, 0x23407c, 0x1c3468, 0x1a2f60, 0x1a1a1a, ['face', 0xb8502a]], marks: 'Dark blue with a rusty throat and a long forked tail; skims the fields and the water, never still', song: 'a quick, happy twitter with a creak in it' },
  osprey: { isles: ['bridges', 'fourwinds', 'tutorial', 'fellsisland', 'homespoke', 'highflange', 'paradise', 'redwood', 'dropout', 'highland'], name: 'Osprey', len: 0.58, size: 0.8, where: { big: 1.8, water: 0.6 }, months: [0, 6], ground: 0, shy: 12, sings: 2, soar: true, plunges: true, most: 1, shape: { wing: [1.7, 0.95] },
    look: [0x4a3a2c, 0xf6f4ee, 0xf2f0ea, 0x54422f, 0x6a5844, 0x2a2a2a, ['cap', 0x4a3a2c]], marks: 'Brown above, white below, on long bent wings; circles over the water, then falls on a fish feet first', song: 'a string of thin, high chirps' },
  pelican: { isles: ['dropout', 'redwood'], name: 'Brown pelican', len: 1.2, size: 0.95, where: { big: 4 }, months: ALL, ground: 0, shy: 12, sings: 0.1, soar: true, plunges: true, salt: true, most: 2, shape: { wing: [1.8, 1.05], bill: [3, 1.6], neck: 0.12, tuck: true },
    look: [0x6a6058, 0x4c443e, 0xf0e8d0, 0x5c534b, 0x5c534b, 0xb89a6a], marks: 'Big, brown and prehistoric; glides along the coast, folds up and drops in like a dropped umbrella', song: 'nothing, or a small grunt' },
  goldeneagle: { isles: ['highland', 'strade', 'wheelhouse', 'paradise'], name: 'Golden eagle', len: 0.85, size: 0.95, where: { high: 4, rock: 2, meadow: 0.35 }, months: ALL, ground: 0, shy: 16, sings: 0.6, soar: true, most: 1, shape: { wing: [1.8, 1.15] },
    look: [0x4a3322, 0x3e2b1e, 0xa8783a, 0x44301f, 0x33251a, 0x3a3630], marks: 'Huge and dark with a golden neck; long, wide wings held in a shallow V over the high ground', song: 'a weak little yelp, for its size' },
  frigatebird: { isles: WARM, name: 'Great frigatebird', len: 0.95, size: 0.9, where: { big: 4 }, months: ALL, ground: 0, shy: 12, sings: 0.3, soar: true, salt: true, most: 2, shape: { wing: [2.1, 0.7], tail: 1.7, bill: [2.2, 1] },
    look: [0x17181c, 0x1c1d22, 0x17181c, 0x141519, 0x141519, 0x6a6a6c, ['throat', 0xc8242a]], marks: 'All black on long, thin, crooked wings, a red pouch at the throat; hangs over the sea and never gets wet', song: 'a dry rattle, close to' },
  tropicbird: { isles: WARM, name: 'White-tailed tropicbird', len: 0.4, size: 0.6, where: { big: 2, high: 3, rock: 2 }, months: ALL, ground: 0, shy: 10, sings: 1.5, soar: true, most: 2, shape: { wing: [1.4, 0.8], tail: 3.2 },
    look: [0xfafaf6, 0xffffff, 0xfafaf6, 0xf0f0ec, 0xffffff, 0xf0b83a], marks: 'Pure white, trailing a tail longer than it is; along the cliffs and out over the sea', song: 'a sharp kek-kek' },
  whippoorwill: { isles: ['ridgegap', 'bridges', 'fourwinds', 'fellsisland', 'driftless', 'homespoke', 'tutorial'], name: 'Eastern whip-poor-will', len: 0.25, where: { edge: 4, woods: 2 }, months: [1, 5], ground: 0.8, shy: 4, sings: 1.5, night: true, most: 1, shape: { bill: [0.4, 1], perch: -0.1 },
    look: [0x6a5a48, 0x8a7a64, 0x64543f, 0x5c4c3a, 0x5c4c3a, 0x2a2420, ['collar', 0xe8e0d0]], marks: 'The color of dead leaves, sitting on them; after dark on summer nights', song: 'whip-poor-WILL, over and over' },
  nightingale: { isles: ['strade'], name: 'Common nightingale', len: 0.17, where: { edge: 5, woods: 3 }, months: [1, 4], ground: 0, shy: 4, sings: 2, night: true, most: 1, shape: { perch: -0.3 },
    look: [0x8a5c38, 0xe0d4c0, 0x8a5c38, 0x7c5230, 0xa85f30, 0x5a4a3a], marks: 'A plain brown bird in a dark bush; you would never guess', song: 'slow, rising whistles, then everything it knows' },
  hornedowl: { isles: ['paradise', 'redwood', 'dropout', 'driftless', 'homespoke', 'harvard'], name: 'Great horned owl', len: 0.55, where: { woods: 2, edge: 3, desert: 3 }, months: ALL, ground: 0, shy: 7, sings: 1.2, night: true, most: 1, shape: { fan: 2 },
    look: [0x6e5a42, 0xb09878, 0x7a6248, 0x5e4c38, 0x5e4c38, 0x2a2622, ['crest', 0x4a3a2a]], marks: 'Very big, with two tufts like ears; watches you go by from a limb', song: 'who’s awake? me too' },
  turkey: { isles: ['ridgegap', 'bridges', 'fourwinds', 'fellsisland', 'harvard', 'driftless', 'highflange'], name: 'Wild turkey', len: 1.05, size: 0.85, where: { edge: 2.5, woods: 1, meadow: 1, town: 2 }, months: ALL, ground: 1, shy: 7, sings: 1.5, open: true, mates: 3, most: 3, shape: { legs: 0.34, neck: 0.32, tail: 1.3 },
    look: [0x3c2c20, 0x4a3626, 0x8fa2b4, 0x5a4632, 0x6e4a2c, 0xc8b090, ['throat', 0xc03a34], 0xb07a6a], marks: 'Tall, dark and in no hurry, with a bare blue head; walks about in threes, in the woods and down the street', song: 'gobble-obble-obble' },
  quail: { isles: ['dropout', 'redwood', 'homespoke'], name: 'California quail', len: 0.25, where: { edge: 3, meadow: 2.5, desert: 2 }, months: ALL, ground: 1, shy: 7, sings: 3, open: true, mates: 4, most: 4, shape: { legs: 0.16, crest: 1.5 },
    look: [0x6e7680, 0xa89a80, 0x5a4a40, 0x68604e, 0x5a6068, 0x2a2a2a, ['crest', 0x16161a]], marks: 'Round and grey with a black plume that nods as it runs; always a family of them', song: 'chi-CA-go' },
  hummingbird: { isles: EAST, name: 'Ruby-throated hummingbird', len: 0.09, size: 0.2, where: { meadow: 1.8, edge: 1.8, town: 1.5 }, months: [2, 6], ground: 0, shy: 2, sings: 2, hovers: true, most: 1, shape: { bill: [2.6, 0.6], wing: [0.9, 0.6] },
    look: [0x2f8a4a, 0xe8ece4, 0x2f8a4a, 0x4a5a52, 0x24402e, 0x1a1a1a, ['throat', 0xd01c3a]], marks: 'Tiny and green with a red throat; hangs in the air in front of a flower, then isn’t there', song: 'a hum, and a squeak' },
  waxwing: { isles: [...EAST, 'paradise', 'redwood'], name: 'Cedar waxwing', len: 0.16, where: { edge: 2.5, woods: 1, town: 1.5 }, months: ALL, ground: 0, shy: 5, sings: 3, mates: 3, most: 3,
    look: [0xb08a62, 0xe8d88a, 0xb88e62, 0x7a7a80, 0xe8c832, 0x1c1c1c, ['crest', 0xb08458]], marks: 'Smooth and tan, a swept back crest and a yellow tip to the tail; in company, after berries, winter too', song: 'a very high, thin sreee' },
  snowbunting: { isles: ['tutorial', 'fourwinds', 'ridgegap', 'bridges', 'fellsisland', 'harvard', 'driftless', 'highflange', 'highland', 'wheelhouse', 'homespoke', 'paradise'], name: 'Snow bunting', len: 0.17, where: { meadow: 2.5, high: 3, rock: 2 }, months: [8, 11], ground: 1, shy: 7, sings: 3, open: true, mates: 4, most: 4,
    look: [0xe6d8c4, 0xffffff, 0xf0dfc8, 0x26262a, 0x2a2a2e, 0xe0a850], marks: 'White with a little rust and black wingtips; blows across the winter fields like bits of paper', song: 'a rippling tew, and a rattle' },
  sanderling: { isles: ['tutorial', 'fourwinds', 'fellsisland', 'harvard', 'highflange', 'homespoke', 'dropout', 'redwood', 'highland', 'strade', ...WARM], name: 'Sanderling', len: 0.19, where: { big: 1.8 }, months: [5, 2], ground: 1, shy: 6, sings: 2.5, open: true, bank: true, salt: true, mates: 3, most: 3, shape: { legs: 0.26, bill: [1.7, 0.7] },
    look: [0xc4c8ca, 0xffffff, 0xd4d8da, 0x9aa0a4, 0x8a9094, 0x17181a, null, 0x17181a], marks: 'Pale as the sand on quick black legs; chases each wave out and runs from the next', song: 'a soft twick' },
  curlew: { isles: ['highland'], name: 'Eurasian curlew', len: 0.55, size: 0.6, where: { meadow: 5, water: 1 }, months: [0, 5], ground: 1, shy: 14, sings: 2.5, open: true, most: 2, shape: { legs: 0.42, neck: 0.22, bill: [4.4, 0.8], droop: 0.3 },
    look: [0x9a8464, 0xe0d4bc, 0xa48e6c, 0x86704f, 0x8e7856, 0x4a3a30, null, 0x7a8a8c], marks: 'Streaky brown on long legs, with a bill that bends down and goes on and on; out on the moor', song: 'cur-LEE, rising to a long bubble' },
  redbreast: { isles: EUROPE, name: 'European robin', len: 0.14, where: { woods: 2.5, edge: 3.5, town: 2 }, months: ALL, ground: 0.45, shy: 2.5, sings: 4,
    look: [0x7a6a4e, 0xe88a50, 0x74644a, 0x6e5f46, 0x6e5f46, 0x2a2420, ['face', 0xe0662a]], marks: 'Small and round with an orange face and breast; comes to see what you’re doing', song: 'a thin, silvery trickle, all winter as well' },
  nene: { isles: ['volcano'], name: 'Nēnē', len: 0.6, size: 0.66, where: { meadow: 3, high: 3, rock: 3 }, months: ALL, ground: 1, shy: 4, sings: 1.5, open: true, mates: 2, most: 2, shape: { legs: 0.24, neck: 0.36, bill: [0.9, 1.4] },
    look: [0x7c6a56, 0xb8a68c, 0x1c1a18, 0x6a5a48, 0x2a2420, 0x1a1a1a, ['cheek', 0xd8b47a], 0x2a2826], marks: 'A goose that gave up on water: buff cheeks, a furrowed neck; walks about on the lava in pairs', song: 'a low, moody nay-nay' },
};
export const MORE_IDS = Object.keys(MORE), MORE_PAY = 3, MORE_SET = 25;     // caps for each one seen, and for all of them
for (const id of MORE_IDS) SPECIES[id] = { pay: MORE_PAY, ...MORE[id] };
const HERE = [...LOCAL_IDS.filter(id => LOCALS[id].isle === MAP_ID), ...MORE_IDS.filter(id => MORE[id].isles.includes(MAP_ID))];
const listOf = id => SPECIES[id].isle ? LOCAL_IDS : SPECIES[id].isles ? MORE_IDS : IDS;
export { aBird } from './lens.js';
export const LIST_SET = 15;       // caps for the whole life list
export const HEARD_PAY = 1;       // caps for the first of a kind heard (seen pays its own)
export const HEAR = 30;           // metres within which a song is close enough to put a bird on the list by ear

// The month (0 March ... 11 February) from state.year.
export const monthOf = year => ((Math.floor(year ?? 7.5) % 12) + 12) % 12;
// How much a bird is about in a month: 1 in its months, its `off` share outside them.
export function about(sp, month) {
  const [a, b] = sp.months, inside = a <= b ? month >= a && month <= b : month >= a || month <= b;
  return inside ? 1 : sp.off ?? 0;
}

// ---- Where: what kind of country a spot is, each habitat 0 to 1 ----
let lowHigh = null;   // the map's lowest and highest ground, for "high"
function heights() {
  if (lowHigh) return lowHigh;
  let lo = Infinity, hi = -Infinity;
  for (let x = -world.HALF; x < world.HALF; x += 100) for (let z = -world.HALF; z < world.HALF; z += 100) {
    if (world.surfaceAt(x, z) === 'water') continue;
    const h = world.height(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  return lowHigh = [lo, hi];
}
// Which of the map's waters are the sea (fishing.js isSea), by their place in WATERS.
let seas = null;
const salty = (x, z) => { seas ??= new Set(BODIES.filter(b => b.fish === 'sea').flatMap(b => b.pieces.map(p => p.i))); return seas.has(world.waterAt(x, z)); };
const water = s => s === 'water' || s === 'ice', DRY = /desert|slab|mesa|redrock/i;
export function habitat(x, z) {
  const [lo, hi] = heights(), h = world.height(x, z);
  let wet = 0, big = 0, trees = 0, salt = 0;
  for (let a = 0; a < 8; a++) {
    const c = Math.cos(a * 0.785), s = Math.sin(a * 0.785);
    if (water(world.surfaceAt(x + c * 14, z + s * 14))) wet++;
    if (water(world.surfaceAt(x + c * 45, z + s * 45))) { big++; if (salty(x + c * 45, z + s * 45)) salt++; }
    if (world.woodsAt(x + c * 22, z + s * 22)) trees++;
  }
  const woods = world.woodsAt(x, z) ? 1 : 0, open = world.openAt(x, z) ? 1 : 0, surface = world.surfaceAt(x, z);
  return {
    woods: woods * (0.4 + 0.6 * trees / 8),
    edge: woods ? (trees < 6 ? 0.8 : 0.2) : trees ? Math.min(1, 0.3 + trees / 6) : 0,
    meadow: open && !woods ? 1 - trees / 10 : surface === 'grass' ? 0.6 : 0,
    town: surface === 'road' || surface === 'paved' ? 0.6 : 0,
    water: Math.min(1, wet / 3),
    big: big >= 5 ? 1 : 0, salt: big ? salt / big : 0,
    high: hi - lo > 60 ? Math.max(0, (h - lo) / (hi - lo) - 0.6) * 2.5 : 0,
    rock: surface === 'rock' ? 1 : 0,
    desert: DRY.test(biomeOf(x, z, h)?.n ?? '') && !wet ? 1 : 0,
  };
}
// Which kinds are about at a spot now: [[id, weight]], best first. hour: 0-24; dark: 0 day to 1 night.
export function kindsAt(x, z, month, dark = 0, hab = habitat(x, z)) {
  const out = [];
  for (const id of [...IDS, ...HERE]) {
    const sp = SPECIES[id];
    if ((sp.salt && !(hab.salt > 0.5)) || (sp.fresh && hab.salt > 0.5)) continue;
    let w = 0;
    for (const k in sp.where) w += sp.where[k] * (hab[k] ?? 0);
    w *= about(sp, month) * (sp.night ? (dark > 0.6 ? 3 : 0) : Math.max(0, 1 - 1.15 * dark));
    if (w > 0.05) out.push([id, w]);
  }
  return out.sort((a, b) => b[1] - a[1]);
}
const pick = (list, r) => { let t = r * list.reduce((n, [, w]) => n + w, 0); for (const [id, w] of list) if ((t -= w) <= 0) return id; return list.at(-1)?.[0]; };

// ---- Perches: a real limb of a broadleaf tree (main.js's five bare limbs), the outside of a pine, or a trunk ----
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };   // as main.js
const CELL = 24;
let treeGrid = null;
function trees() {
  if (treeGrid) return treeGrid;
  treeGrid = new Map();
  world.TREES.forEach((t, i) => {
    if (t[3] === 2 || t[3] === 4) return;   // no songbirds in the palms or the cypresses
    const k = `${Math.floor(t[0] / CELL)},${Math.floor(t[1] / CELL)}`;
    (treeGrid.get(k) ?? treeGrid.set(k, []).get(k)).push(i);
  });
  return treeGrid;
}
// Trees within r of (x, z): their indices in world.TREES.
export function treesNear(x, z, r) {
  const g = trees(), out = [];
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++)
    for (const n of g.get(`${i},${j}`) ?? []) { const t = world.TREES[n]; if (Math.hypot(t[0] - x, t[1] - z) <= r) out.push(n); }
  return out;
}
// Where on tree n a bird sits: { x, y, z, yaw (facing out) }. limb: which of the five limbs (or round the pine, or trunk side).
export function perchOn(n, limb, trunk = false) {
  const [x, z, size, kind] = world.TREES[n], y0 = world.height(x, z), bio = biomeOf(x, z, y0);
  const wide = size * (bio?.wide ?? 1), tall = size * (0.85 + 0.4 * speckle(z, x)) * (bio?.tall ?? 1), turn = x + z;
  let lx, ly, lz, out;
  if (trunk) {                                  // clinging to the trunk, 1.5 to 4 m up
    const a = limb * 1.9, r = world.treeRadius(size) * 0.8 + 0.04;   // the trunk tapers a little by then
    return { x: x + Math.sin(a) * r, y: y0 - 0.15 + 1.5 + (limb % 4) * 0.7, z: z + Math.cos(a) * r, yaw: a + Math.PI };
  }
  if (kind) {                                   // broadleaf: two metres out along one of the low limbs, as main.js lays them
    const k = limb % 3, a = k * 1.257 + 0.3, tilt = 0.75 + 0.12 * (k % 3), d = 1.9;
    lx = -Math.sin(tilt) * d * Math.cos(a); lz = Math.sin(tilt) * d * Math.sin(a); ly = 4.6 + 0.35 * k + Math.cos(tilt) * d + 0.03;
    out = Math.atan2(lx, lz);
  } else {                                      // a pine: on the outside of the cone, a third of the way up
    const a = limb * 2.4, ly0 = 3.6 + (limb % 3) * 0.6, r = 1.5 * (9.1 - ly0) / 6.4;
    lx = Math.sin(a) * r; lz = Math.cos(a) * r; ly = ly0; out = a;
  }
  const c = Math.cos(turn), s = Math.sin(turn);   // the tree's own turn (main.js: rotation.y = x + z)
  const wx = (lx * c + lz * s) * wide, wz = (-lx * s + lz * c) * wide;
  return { x: x + wx, y: y0 - 0.15 + ly * tall, z: z + wz, yaw: out + turn };
}

// A perch a songbird would use and you could see it on: over dry ground, above it, and no more than 20 m up (Redwood Coast's
// giants reach far higher, and a limb on a steep bank or out over a creek can hang below the ground or the water beside it).
const perchable = p => { const g = world.height(p.x, p.z); return p.y > g - 0.1 && p.y < g + 20 && !water(world.surfaceAt(p.x, p.z)); };

// ---- The birds round the eye ----
// A few at a time (N), within ROOM metres of where you are; one that falls behind is moved ahead to somewhere that suits its kind.
// step() returns what happened this frame: [{ sing: bird }, { flush: bird }].
const DROP = 4.6;   // s an osprey takes over a dive, from the top to the top
export const N = 12, ROOM = 75, PAIR = 2;   // PAIR: the most of an island's own bird about at once
// Dry ground at the water's edge near (x, z), or null: for a heron or a puffin to stand on.
function bank(x, z, r = 34) {
  for (let d = 0; d <= r; d += 3) for (let i = 0; i < 10; i++) {
    const a = i * 0.628 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (Math.abs(px) > world.HALF - 5 || Math.abs(pz) > world.HALF - 5 || water(world.surfaceAt(px, pz))) continue;
    for (let k = 0; k < 6; k++) { const c = px + Math.sin(k * 1.047) * 2, s = pz + Math.cos(k * 1.047) * 2; if (world.surfaceAt(c, s) === 'water') return [px, pz, k * 1.047]; }
  }
  return null;
}
// Open water near (x, z) for a bird to swim on, or null: not frozen, and `room` metres of it all round.
const level = (x, z) => { const i = world.waterAt(x, z); return i < 0 ? null : world.WATERS[i].y; };
const open = (x, z, room) => { for (let k = 0; k < 6; k++) if (world.surfaceAt(x + Math.sin(k * 1.047) * room, z + Math.cos(k * 1.047) * room) !== 'water') return false; return world.surfaceAt(x, z) === 'water' && level(x, z) != null; };
const wetFor = (sp, x, z) => open(x, z, sp.under ? 5 : 2) && !(sp.fresh && salty(x, z)) && !(sp.salt && !salty(x, z));
function afloat(sp, x, z, r = 36) {
  for (let d = 0; d <= r; d += 4) for (let i = 0; i < 8; i++) {
    const a = i * 0.785 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (Math.abs(px) < world.HALF - 12 && Math.abs(pz) < world.HALF - 12 && wetFor(sp, px, pz)) return [px, pz];
  }
  return null;
}
// Where a swallow is on its loop (a figure of eight) at a: [x, z], and whether all of it is clear of trees and walls.
const loop = (b, a) => [b.cx + Math.sin(a) * b.r, b.cz + Math.sin(a * 2) * b.r * 0.55];
const clearLoop = b => { for (let a = 0; a < 6.28; a += 0.03) { const [x, z] = loop(b, a);   // a wing's room each way, so a thin post between two looks is not missed
  if (world.woodsAt(x, z) || world.blocked(x, z) || world.blocked(x + 0.35, z + 0.35) || world.blocked(x - 0.35, z - 0.35) || world.blocked(x + 0.35, z - 0.35) || world.blocked(x - 0.35, z + 0.35)) return false; } return true; };
const over = (x, z) => Math.max(world.height(x, z), level(x, z) ?? -Infinity);
export function createBirds({ rnd = Math.random, n = N } = {}) {
  const birds = [], HALF = Math.floor(n / 2), farther = b => birds.filter(q => q.on && q !== b && q.sp?.isles).length;
  let wait = 0;
  // A spot for a new bird 20-60 m from (x, z), ahead more often than behind: its kind, how it sits and where.
  function place(b, x, z, heading, month, dark, off = true) {
    for (let tries = 0; tries < 6; tries++) {
      const a = heading + (rnd() - 0.5) * (rnd() < 0.7 ? 2.4 : 6.28), r = off ? 20 + rnd() * 40 : 6 + rnd() * 30;
      const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      if (Math.abs(px) > world.HALF - 5 || Math.abs(pz) > world.HALF - 5) continue;
      const soaring = birds.filter(q => q.on && q !== b && q.sp?.soar && !q.sp.low).length;   // three wheeling overhead at most
      let kinds = kindsAt(px, pz, month, dark).filter(([id]) => { const q = SPECIES[id], most = q.most ?? (q.isle ? PAIR : 99); return (soaring < 3 || !q.soar || q.low) && birds.filter(o => o.on && o !== b && o.id === id).length < most; });
      // The farther birds have half the places at most, so that ducks (who always find room) don't crowd out the songbirds, who need a tree; and the island's own bird comes first when there is none about.
      const far = farther(b) >= HALF;
      for (const k of kinds) if (SPECIES[k[0]].isles && far) k[1] = 0; else if (SPECIES[k[0]].isle && !birds.some(o => o.on && o !== b && o.id === k[0])) k[1] *= 3;
      kinds = kinds.filter(([, w]) => w > 0);
      if (!kinds.length) continue;
      const id = pick(kinds, rnd()), sp = SPECIES[id];
      Object.assign(b, { id, sp, on: true, t: rnd() * 5, sing: 2 + rnd() * 60 / sp.sings, move: 8 + rnd() * 30, fly: null, hop: 0, peck: 0, look: 0, flap: 0, up: 0, dance: 0, run: null, rest: 0, under: 0, plunge: 0, pitch: 0, top: 0, bank: 0 });
      if (sp.swims) {
        const at = afloat(sp, px, pz);
        if (!at) continue;
        Object.assign(b, { state: 'swim', x: at[0], z: at[1], y: level(at[0], at[1]), yaw: rnd() * 6.28, turn: 0 });
        return company(b, (x, z) => wetFor(sp, x, z), level);
      }
      if (sp.low) {
        Object.assign(b, { state: 'soar', cx: px, cz: pz, r: 9 + rnd() * 9, a: rnd() * 6.28, dir: 1, x: px, z: pz, y: over(px, pz) + 2 });
        if (!clearLoop(b)) continue;
        return b;
      }
      if (sp.bank) {
        const at = bank(px, pz);
        if (!at) continue;
        return company(Object.assign(b, { state: 'ground', x: at[0], z: at[1], y: world.height(at[0], at[1]), yaw: at[2] }));
      }
      if (sp.soar) {
        const over = water(world.surfaceAt(px, pz)) ? 18 : 25;
        return Object.assign(b, { state: 'soar', cx: px, cz: pz, r: 18 + rnd() * 25, a: rnd() * 6.28, dir: rnd() < 0.5 ? 1 : -1, x: px, z: pz, y: world.height(px, pz) + over + rnd() * 20 });
      }
      if (rnd() < sp.ground && !water(world.surfaceAt(px, pz))) {
        if (sp.dances) {                          // two of them
          const m = birds.find(q => q !== b && !q.on), mx = px + 1.7, mz = pz + 0.8;
          if (m && !water(world.surfaceAt(mx, mz))) Object.assign(m, b, { state: 'ground', x: mx, z: mz, y: world.height(mx, mz), yaw: rnd() * 6.28, sing: 20 });
        }
        return company(Object.assign(b, { state: 'ground', x: px, z: pz, y: world.height(px, pz), yaw: rnd() * 6.28 }));
      }
      const near = sp.open ? [] : treesNear(px, pz, 14);
      if (!near.length) {
        if (water(world.surfaceAt(px, pz)) || !sp.ground) continue;
        return Object.assign(b, { state: 'ground', x: px, z: pz, y: world.height(px, pz), yaw: rnd() * 6.28 });
      }
      const p = perchOn(near[Math.floor(rnd() * near.length)], Math.floor(rnd() * 6), !!sp.trunk);
      if (!perchable(p)) continue;
      return company(Object.assign(b, { state: 'perch', ...p }), null, null, near);
    }
    b.on = false;
    return b;
  }
  // The rest of a party (`mates`), put down with it in whatever places are free: beside it, or on other limbs round about.
  function company(b, ok = (x, z) => !water(world.surfaceAt(x, z)) && !world.blocked(x, z), floor = world.height, trees = null) {
    const sp = b.sp;
    let left = Math.min(Math.min(sp.mates ?? 1, sp.most ?? 9) - birds.filter(q => q.on && q.id === b.id).length, HALF - farther(null));
    for (const m of birds) {
      if (left <= 0) break;
      if (m === b || m.on) continue;
      const a = rnd() * 6.28, d = 0.8 + rnd() * 2.6, x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d;
      const at = trees ? perchOn(trees[Math.floor(rnd() * trees.length)], Math.floor(rnd() * 6)) : { x, z, y: 0, yaw: b.yaw + (rnd() - 0.5) * 1.6 };
      if (trees ? !perchable(at) || birds.some(q => q.on && Math.hypot(q.x - at.x, q.z - at.z) < 0.3) : !ok(x, z)) continue;
      if (!trees) at.y = floor(x, z);
      Object.assign(m, b, at, { t: rnd() * 5, sing: 5 + rnd() * 60 / sp.sings, move: b.move + rnd() * 6, look: rnd(), hop: rnd() });
      left--;
    }
    return b;
  }
  // Off to somewhere new: a perch 12-40 m away, away from what scared it (ax, az), or down onto the ground.
  function flyOff(b, ax, az, month) {
    const away = ax == null ? b.yaw ?? 0 : Math.atan2(b.x - ax, b.z - az);
    let to = null;
    for (let tries = 0; tries < 5 && !to; tries++) {
      const a = away + (rnd() - 0.5) * 1.8, r = 12 + rnd() * 28, px = b.x + Math.sin(a) * r, pz = b.z + Math.cos(a) * r;
      if (Math.abs(px) > world.HALF - 5 || Math.abs(pz) > world.HALF - 5) continue;
      if (b.sp.swims) { const at = afloat(b.sp, px, pz, 16); if (at) { to = { x: at[0], y: level(at[0], at[1]), z: at[1], yaw: a, state: 'swim' }; break; } continue; }
      if (b.sp.bank) { const at = bank(px, pz, 20); if (at) { to = { x: at[0], y: world.height(at[0], at[1]), z: at[1], yaw: at[2], state: 'ground' }; break; } continue; }
      if ((ax == null || b.sp.open) && b.sp.ground > rnd() && !water(world.surfaceAt(px, pz))) { to = { x: px, y: world.height(px, pz), z: pz, yaw: a, state: 'ground' }; break; }
      const near = b.sp.open ? [] : treesNear(px, pz, 10);
      const p = near.length && perchOn(near[Math.floor(rnd() * near.length)], Math.floor(rnd() * 6), !!b.sp.trunk);
      if (p && perchable(p)) to = { ...p, state: 'perch' };
    }
    if (!to) { const a = away, px = b.x + Math.sin(a) * 50, pz = b.z + Math.cos(a) * 50; to = { x: px, y: world.height(px, pz) + 25, z: pz, yaw: a, state: 'gone' }; }
    const d = Math.hypot(to.x - b.x, to.z - b.z);
    b.fly = { from: [b.x, b.y, b.z], to, t: 0, len: Math.max(0.6, d / (b.sp.len > 0.4 ? 9 : 7.5)), arc: 1.5 + d * 0.12 };
    b.state = 'fly';
    b.yaw = Math.atan2(to.x - b.x, to.z - b.z);
  }
  return {
    birds,
    // eye: { x, z, heading } where the view is; threats: [{ x, z, v }] (the bike, you on foot); month; dark 0-1; hush 0-1 (fewer songs).
    step(dt, { eye, threats = [], month = 7, dark = 0 }) {
      const ev = [];
      while (birds.length < n) birds.push({ on: false });
      // Fill one gap at a time, a few times a second, so a new map's first frame does no searching.
      if ((wait -= dt) <= 0) {
        wait = 0.25;
        const b = birds.find(q => !q.on || Math.hypot(q.x - eye.x, q.z - eye.z) > ROOM || (q.sp.night ? dark < 0.5 : dark > 0.85 && !q.sp.soar));
        if (b) place(b, eye.x, eye.z, eye.heading ?? 0, month, dark, b.on);
      }
      for (const b of birds) {
        if (!b.on) continue;
        b.t += dt;
        if (b.state === 'swim') {                // on the water: paddles about, tips up or dives, turns back from the bank
          const here = level(b.x, b.z);
          if (here == null || world.surfaceAt(b.x, b.z) !== 'water') { b.on = false; continue; }   // frozen, or the tide has gone out
          b.y = here; b.flap = 0; b.bank = 0;
          if ((b.look -= dt) <= 0) { b.look = 1.5 + rnd() * 3; b.turn = (rnd() - 0.5) * 1.2; b.veer = (rnd() - 0.5) * 0.7; }
          b.yaw += (b.veer ?? 0) * dt;
          const v = b.under > 0 ? 1.5 : 0.28, ahead = v * dt + 1.2, nx = b.x + Math.sin(b.yaw), nz = b.z + Math.cos(b.yaw);
          if (open(b.x + (nx - b.x) * ahead, b.z + (nz - b.z) * ahead, 0.8)) { b.x += Math.sin(b.yaw) * v * dt; b.z += Math.cos(b.yaw) * v * dt; }
          else b.yaw += dt * (b.under > 0 ? 3 : 1.4) * ((b.veer ?? 0) < 0 ? -1 : 1);
          b.y = level(b.x, b.z) ?? b.y;
          if (b.under > 0) { if ((b.under -= dt) <= 0) { b.under = 0; ev.push({ dip: b }); } }
          else if ((b.hop -= dt) <= 0) { b.hop = 9 + rnd() * 20; if (b.sp.under) { b.under = 6 + rnd() * 9; ev.push({ dip: b }); } else b.peck = 3; }
          b.peck = Math.max(0, b.peck - dt);
          if (!b.under && (b.sing -= dt) <= 0) { b.sing = (8 + rnd() * 50) / b.sp.sings / (b.sp.dusk ? 1 + 2 * Math.max(0, 1 - Math.abs(dark - 0.4) * 3) : 1); ev.push({ sing: b }); }
          for (const t of b.under ? [] : threats) if (Math.hypot(t.x - b.x, t.z - b.z) < (t.v > 1.5 ? b.sp.shy : b.sp.shy * 0.35)) {
            if (b.sp.under) { b.under = 8 + rnd() * 6; b.yaw = Math.atan2(b.x - t.x, b.z - t.z); ev.push({ dip: b }); } else { b.peck = 0; flyOff(b, t.x, t.z, month); }
            ev.push({ flush: b }); break;
          }
        } else if (b.sp.low && b.state === 'soar') {   // a swallow: figures of eight close over the field or the water
          const [px, pz] = loop(b, b.a);
          b.a += dt * 8.5 / (b.r * (0.75 + 0.5 * Math.abs(Math.cos(b.a))));
          [b.x, b.z] = loop(b, b.a);
          const to = Math.atan2(b.x - px, b.z - pz), by = Math.atan2(Math.sin(to - b.yaw), Math.cos(to - b.yaw));
          b.yaw = to; b.bank = (b.bank ?? 0) + (Math.max(-0.9, Math.min(0.9, -by / Math.max(dt, 1e-3) * 0.35)) - (b.bank ?? 0)) * Math.min(1, dt * 6);
          b.y += (over(b.x, b.z) + 1.5 + 1.3 * (1 + Math.sin(b.t * 0.7)) - b.y) * Math.min(1, dt * 5);
          b.y = Math.max(b.y, over(b.x, b.z) + 0.7);
          b.flap = Math.sin(b.t * 2.3) > -0.2 ? b.t * 24 : 0.4;
          if ((b.sing -= dt) <= 0) { b.sing = (8 + rnd() * 50) / b.sp.sings; ev.push({ sing: b }); }
        } else if (b.state === 'soar') {                // wheeling: a slow circle, drifting
          b.a += b.dir * dt * 9 / b.r;
          b.x = b.cx + Math.sin(b.a) * b.r; b.z = b.cz + Math.cos(b.a) * b.r;
          b.yaw = b.a + b.dir * Math.PI / 2; b.bank = b.dir * 0.35; b.flap = (b.t % 6) < 1.2 ? b.t * 14 : 0.4;
          if (!b.plunge) b.y = Math.max(b.y, over(b.x, b.z) + 5);     // up and over a hill in the way
          if (b.sp.isles) {                      // the ones above only call when they fly off; these call as they go round
            if (!b.plunge) b.top = b.y;
            if ((b.sing -= dt) <= 0) { b.sing = (8 + rnd() * 50) / b.sp.sings; ev.push({ sing: b }); }
          }
          if (b.sp.plunges) {                    // over water, down onto a fish and up again, shaking it off
            if (b.plunge > 0) {
              const k = 1 - (b.plunge -= dt) / DROP, was = b.wetted;
              b.y = b.at + (b.top - b.at) * (k < 0.35 ? 1 - (k / 0.35) ** 2 : Math.max(0, (k - 0.42) / 0.58) ** 1.3); b.pitch = k < 0.35 ? 1.1 * Math.min(1, k * 8) : 0; b.bank = 0;
              b.x = b.dx + Math.sin(b.a) * b.r * 0.15; b.z = b.dz + Math.cos(b.a) * b.r * 0.15; b.flap = k < 0.35 ? 0.4 : b.t * 16;
              if (k >= 0.35 && !was) { b.wetted = true; ev.push({ dip: b, big: true }); }
              if (b.plunge <= 0) { b.plunge = 0; b.pitch = 0; b.y = b.top; b.cx = b.x - Math.sin(b.a) * b.r; b.cz = b.z - Math.cos(b.a) * b.r; b.move = 25 + rnd() * 40; }
            } else if ((b.move -= dt) <= 0) {
              b.move = 4;
              if (open(b.x, b.z, 4) && b.r * 0.15 < 7) { b.plunge = DROP; b.wetted = false; b.dx = b.x - Math.sin(b.a) * b.r * 0.15; b.dz = b.z - Math.cos(b.a) * b.r * 0.15; b.at = level(b.x, b.z) + 0.1; }
            }
          }
        } else if (b.state === 'fly') {           // a bounding arc: flaps in bursts, the wings folded between
          const f = b.fly, k = Math.min(1, (f.t += dt) / f.len), e = k * k * (3 - 2 * k);
          b.x = f.from[0] + (f.to.x - f.from[0]) * e; b.z = f.from[2] + (f.to.z - f.from[2]) * e;
          const small = b.sp.len < 0.2, bound = small ? Math.abs(Math.sin(b.t * 9)) * 0.25 : 0;
          b.y = Math.max(f.from[1] + (f.to.y - f.from[1]) * e + Math.sin(k * Math.PI) * f.arc + bound, k < 0.97 ? world.height(b.x, b.z) + 0.4 : -Infinity);
          b.flap = small && Math.sin(b.t * 4.5) < 0 ? 0.4 : b.t * (small ? 26 : 13);
          b.bank = 0;
          if (k >= 1) {
            if (f.to.state === 'gone') { b.on = false; continue; }
            Object.assign(b, { x: f.to.x, y: f.to.y, z: f.to.z, yaw: f.to.yaw ?? b.yaw, state: f.to.state, fly: null, flap: 0, up: 2.5, move: 6 + rnd() * 25, sing: 1 + rnd() * 30 / b.sp.sings });
          }
        } else if (b.state === 'run') {           // the roadrunner: beside the bike for a while, a little faster than it, then off to one side
          const r = b.run, t = threats[0] ?? { vx: 0, vz: 0, v: 0 };
          r.t += dt;
          if (r.t < 5 && t.v > 1.5) { const want = Math.atan2(t.vx ?? 0, t.vz ?? 0); r.dir += Math.atan2(Math.sin(want - r.dir), Math.cos(want - r.dir)) * Math.min(1, dt * 3); } else r.dir += r.side * dt * 0.7;
          const v = Math.min(8.5, Math.max(4, t.v + 0.9)), nx = b.x + Math.sin(r.dir) * v * dt, nz = b.z + Math.cos(r.dir) * v * dt;
          b.flap = 0; b.bank = 0;
          if (r.t > 8 || water(world.surfaceAt(nx, nz)) || world.blocked(nx, nz) || Math.abs(nx) > world.HALF - 5 || Math.abs(nz) > world.HALF - 5) { b.state = 'ground'; b.run = null; b.rest = 25; b.move = 8 + rnd() * 20; }
          else { b.x = nx; b.z = nz; b.y = world.height(nx, nz); b.yaw = r.dir; }
        } else if (b.state === 'hover') {         // held up on the air over one spot, looking down, then back to where it was
          const h = b.hov, k = (h.t += dt) / h.len;
          b.y = h.y + Math.sin(Math.min(1, k) * Math.PI) ** 0.5 * 3; b.flap = b.t * 30; b.bank = 0;
          if (k >= 1) { b.state = h.was; b.y = h.y; b.flap = 0; b.move = 5 + rnd() * 20; }
        } else {                                  // perched or on the ground: looks about, hops and pecks, sings, moves on
          b.flap = 0; b.bank = 0;
          if ((b.look -= dt) <= 0) { b.look = 0.4 + rnd() * 1.8; b.turn = (rnd() - 0.5) * 1.6; }
          b.up = Math.max(0, (b.up ?? 0) - dt); b.rest = Math.max(0, (b.rest ?? 0) - dt); b.dance = Math.max(0, (b.dance ?? 0) - dt);
          if (b.sp.dances && !b.dance && rnd() < dt / 25) for (const q of birds) if (q.on && q.id === b.id && q.state === 'ground' && Math.hypot(q.x - b.x, q.z - b.z) < 6) q.dance = 5;   // both at once
          if (b.state === 'ground' && !b.sp.still && !b.dance) {
            if ((b.hop -= dt) <= 0) {
              b.hop = 0.3 + rnd() * 1.2;
              if (rnd() < 0.6) {
                const a = b.yaw + (rnd() - 0.5) * 1.5, s = b.sp.len * (b.id === 'robin' || b.id === 'dove' ? 2.2 : 1.4);
                const nx = b.x + Math.sin(a) * s, nz = b.z + Math.cos(a) * s;
                if (!water(world.surfaceAt(nx, nz))) { b.x = nx; b.z = nz; b.yaw = a; b.y = world.height(nx, nz); b.hopT = 0.15; }
              } else b.peck = 0.35;
            }
            b.peck = Math.max(0, b.peck - dt); b.hopT = Math.max(0, (b.hopT ?? 0) - dt);
          }
          if ((b.sing -= dt) <= 0) {
            const dawn = b.sp.dusk ? 1 + 2 * Math.max(0, 1 - Math.abs(dark - 0.4) * 3) : 1;
            b.sing = (8 + rnd() * 50) / b.sp.sings / dawn;
            ev.push({ sing: b });
          }
          if ((b.move -= dt) <= 0 && !b.sp.night) { b.move = 10 + rnd() * 35;
            if (b.sp.hovers && rnd() < 0.6) { b.hov = { t: 0, len: 3 + rnd() * 3, y: b.y, was: b.state }; b.state = 'hover'; } else flyOff(b, null, null, month); }
        }
        // Flushed: something coming at it (a moving bike within its distance, someone walking right up).
        if (b.state === 'perch' || b.state === 'ground') {
          for (const t of threats) {
            const d = Math.hypot(t.x - b.x, t.z - b.z, (t.y ?? b.y) - b.y);
            if (d < (t.v > 1.5 ? b.sp.shy : t.v > 0.4 ? b.sp.shy * 0.45 : b.sp.shy * 0.2)) {
              if (b.sp.runs && b.state === 'ground' && t.v > 1.5 && t.v < 9 && t.vx != null && !b.rest) { b.state = 'run'; b.run = { t: 0, dir: b.yaw, side: rnd() < 0.5 ? 1 : -1 }; ev.push({ flush: b }); break; }
              flyOff(b, t.x, t.z, month); ev.push({ flush: b }); break; }
          }
        }
      }
      return ev;
    },
    // A squeaker twisted at (x, z) (fieldkit.js): up to three of those near enough to hear come to a branch, or the ground, a few metres off to see what it is. How many did.
    call(x, z) {
      let n = 0;
      for (const b of birds.filter(q => q.on && (q.state === 'perch' || q.state === 'ground') && !q.sp.bank && !q.sp.soar).map(q => [Math.hypot(q.x - x, q.z - z), q]).filter(([d]) => d > 11 && d < 70).sort((p, q) => p[0] - q[0]).map(q => q[1])) {
        const from = Math.atan2(b.x - x, b.z - z);
        let to = null;
        for (let k = 0; k < 10 && !to; k++) {
          const a = from + (k % 2 ? 1 : -1) * k * 0.12, r = 5.5 + (k % 3) * 1.6, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
          const near = b.sp.open ? [] : treesNear(px, pz, 4), p = near.length && perchOn(near[k % near.length], k % 6, !!b.sp.trunk);
          if (p && perchable(p) && Math.hypot(p.x - x, p.z - z) > 3) to = { ...p, state: 'perch' };
          else if (k > 5 && !b.sp.trunk && !water(world.surfaceAt(px, pz)) && !world.blocked(px, pz)) to = { x: px, y: world.height(px, pz), z: pz, yaw: a + Math.PI, state: 'ground' };
        }
        if (!to) continue;
        const d = Math.hypot(to.x - b.x, to.z - b.z);
        b.fly = { from: [b.x, b.y, b.z], to, t: 0, len: Math.max(0.6, d / 8), arc: 1.5 + d * 0.12 };
        b.state = 'fly'; b.yaw = Math.atan2(to.x - b.x, to.z - b.z); b.move = 20 + 10 * n; b.hop = 1;
        if (++n >= 3) break;
      }
      return n;
    },
    // A bird to the eye, for checks: drop it right here (id, state).
    put(id, x, z, state = 'ground', i = 0) {
      while (birds.length < n) birds.push({ on: false });
      const b = birds[i], sp = SPECIES[id];
      Object.assign(b, { id, sp, on: true, t: 0, sing: 99, move: 99, hop: 99, peck: 0, look: 0, flap: 0, up: 0, dance: 0, run: null, rest: 0, under: 0, plunge: 0, top: 0, state, x, z, y: world.height(x, z), yaw: 0, fly: null });
      if (state === 'swim') b.y = level(x, z);
      if (state === 'soar') Object.assign(b, { cx: x, cz: z, r: 14, a: 0, dir: 1, y: over(x, z) + (sp.low ? 2 : 18) });
      return b;
    },
  };
}

// ---- The life list: state.birds = { [id]: { seen?: { t, map }, heard?: { t, map } } } ----
export const lifeList = state => (state.birds ??= {});
// A bird put on the list (how: 'seen' or 'heard'): the caps it pays (0 if it was already there that way) and whether the list is done.
export function logBird(state, id, how, map) {
  if (how === 'seen') { did('birds', 1, id); skill('name'); }         // awards.js: naming one counts every time, new or not
  const list = lifeList(state), e = list[id] ??= {};
  if (e[how] || !SPECIES[id]) return { pay: 0 };
  const first = !e.seen && !e.heard;
  e[how] = { t: Math.round(state.odo ?? 0), map };
  let pay = how === 'seen' ? SPECIES[id].pay : first ? HEARD_PAY : 0;
  const list0 = listOf(id), done = first && list0.every(k => list[k]?.seen || list[k]?.heard);
  if (done) pay += list0 === IDS ? LIST_SET : list0 === LOCAL_IDS ? LOCAL_SET : MORE_SET;
  return { pay, first, done };
}
const countOf = (state, ids) => ids.filter(k => lifeList(state)[k]?.seen || lifeList(state)[k]?.heard).length;
export const localCount = state => countOf(state, LOCAL_IDS), moreCount = state => countOf(state, MORE_IDS);
// Where the count stands after bird id: "(12/17)", or for an island's own, which island and how many of those.
export const tally = (state, id) => SPECIES[id].isle ? `(only on ${MAPS[SPECIES[id].isle].name}; ${localCount(state)}/${LOCAL_IDS.length} islands' own birds)` : SPECIES[id].isles ? `(${moreCount(state)}/${MORE_IDS.length} of the farther birds)` : `(${listCount(state)}/${IDS.length})`;
export const listCount = state => IDS.filter(k => lifeList(state)[k]?.seen || lifeList(state)[k]?.heard).length;
