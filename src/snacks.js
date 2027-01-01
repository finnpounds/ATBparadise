// What you carry to eat, drink and smoke, by kind, and the corner store that sells it. No rendering.
// (Finn, 2026-12-20: "some bottles of different kinds of beer, maybe some different kinds of cigarettes ... weed ... find it
// growing or buy it at certain shops ... a convenience store ... beer and cigs and snacks and coffee ... a grinder and a rolling
// kit and pipes, papers, tips, and like you could roll your own cigarettes ... anywhere where you should be able to smoke a cig,
// you could also like have a snack or make coffee or drink a beer".)
//
// The counts the rest of the game already uses stay as they were: `state.beers` and `state.smokes` are how many cans or
// bottles and how many smokes are in the bag. `state.pantry.beer` and `.smoke` say which kinds some of them are; whatever
// they don't name is the house kind (Narragansett, Marlboro Reds), so old saves and the Unlimited setting need nothing new.
// A smoke kind can be a joint or a packed bowl. `state.now` is the kind of the can open (state.can) and the one lit
// (state.cig), and of the snack being eaten (state.bite) and the coffee being drunk (state.cup), each 0 to 1 left.
// Names are real, as text only.

import { withYou } from './athome.js';
import { FUN_STORE } from './pockets.js';
import { WATER_SNOW_STORE } from './winterKit.js';
import { WING_STORE } from './flight.js';
import { MAKINGS_STORE, dressMine } from './makings.js';
import { TAPES_STORE } from './tapes.js';
import { STOVES, SPOON, FIRESIDE_STORE, hasStove, giveStove, hasCarved, potLuck } from './fireside.js';
import { TRIP } from './glowcap.js';
import { ROASTS, ROAST_POTS, MILLS, MUGS, addBeans, useBeans, giveMug } from './roasts.js';
import { FILMS, EXPOSURES, addRoll } from './film.js';
import { AMMO, addAmmo } from './pouch.js';
import { freshGear } from './gear.js';

// Beer. abv scales the buzz a can gives (5% is the old can). A bottle is drawn as one; its empty sets up as a target too.
export const BEERS = {
  gansett:   { name: 'Salt Marsh Lager', short: 'Salt Marsh', abv: 5.0, body: 0xf1f1ee, band: 0xc62828, price: 7 },
  pbr:       { name: 'Honorable Mention', short: 'Mention', abv: 4.7, body: 0xf3f4f6, band: 0x1d4ed8, price: 6 },
  genny:     { name: 'Lock Keeper Cream Ale', short: 'Lock Keeper', abv: 5.1, body: 0x15803d, band: 0xf5f0e0, price: 6 },
  highlife:  { name: 'Penny Loafer', short: 'Penny Loafer', abv: 4.6, bottle: 'clear', body: 0xd9a441, band: 0xf5f0e6, price: 8 },
  samadams:  { name: 'Town Meeting Lager', short: 'Town Meeting', abv: 5.0, bottle: 'brown', body: 0x4a2a10, band: 0x1e3a8a, price: 9 },
  allagash:  { name: 'Sea Smoke White', short: 'Sea Smoke', abv: 5.2, bottle: 'brown', body: 0x4a2a10, band: 0xefe6cf, price: 10 },
  heady:     { name: 'Treeline Double', short: 'Treeline', abv: 8.0, body: 0xb8bec6, band: 0x111111, price: 14 },
  // More to drink (Finn, 2026-12-21: "add new beverages, like champagne etc"). A sparkling wine is a whole 750 ml bottle (pack 1,
  // `sips` 12), popped not cracked; glass is its colour, foil the wrap on its neck, big draws it bigger. Seltzer, hard tea and
  // cider come in six-packs of cans like the beers.
  veuve:     { name: 'La Veuve Pressée', short: 'Veuve', abv: 12, bottle: 'sparkling', glass: 0x1f3d22, band: 0xf2a900, foil: 0xf2a900, sips: 12, pack: 1, price: 24, fizz: true },
  andre:     { name: 'Gaston Brut', short: 'Gaston', abv: 10.5, bottle: 'sparkling', glass: 0x274d2c, band: 0xf3efe2, foil: 0xb91c1c, sips: 12, pack: 1, price: 5, fizz: true },
  prosecco:  { name: 'La Zia Prosecco', short: 'Zia', abv: 11, bottle: 'sparkling', glass: 0x5b7f3a, band: 0x8fd3e8, foil: 0x8fd3e8, sips: 12, pack: 1, price: 9, fizz: true },
  whiteclaw: { name: 'Cold Paw Black Cherry', short: 'Cold Paw', abv: 5.0, body: 0xf4f4f5, band: 0x7f1d3a, price: 8 },
  twisted:   { name: 'Porch Swing Hard Tea', short: 'Porch Swing', abv: 5.0, body: 0x1e3a8a, band: 0xd97706, price: 8 },
  // Brewed in Wrenchberg and sold only over the counter there (mainstreet.js).
  dropbar:   { name: 'Drop Bar House Lager', short: 'House Lager', abv: 4.8, body: 0x2f5d62, band: 0xf3ead6, price: 5, brewed: true, say: 'the one everybody has' },
  downtube:  { name: 'Down Tube Stout', short: 'Down Tube', abv: 6.4, body: 0x2b1d16, band: 0xc99a3a, price: 7, brewed: true, pour: { fed: 240 }, say: 'dark, and it counts as lunch' },
  tailwind:  { name: 'Tailwind Pale Ale', short: 'Tailwind', abv: 5.4, body: 0xe0a13a, band: 0x35543a, price: 6, brewed: true, say: 'gone before you know it' },
  downeast:  { name: 'Second Pressing cider', short: 'Second Pressing', abv: 5.1, body: 0xf5ecd7, band: 0x1f2937, price: 9 },
  // Eleven more (Finn, 2026-12-28: "a few more different kinds of beer"), each with one thing of its own: `pour`, what a whole one does besides the buzz (economy.js sip).
  //   legs: share of the sprint given back; boost, fed, steady: seconds of a coffee's lift, a snack's, a cigarette's calm; clear: seconds taken off an old buzz
  //   best: 'fire', 'sun' or 'company': there, the buzz and all of that count twice; any: it is one of the others, and you find out which
  // month: the only one it is sold in (0 is March); one: sold one at a time. Plain names: no maker's until Finn says which. Every number is a guess.
  pilsner:   { name: 'Pilsner', short: 'Pilsner', abv: 4.6, body: 0xf3ead2, band: 0x2f6fb0, price: 8, pour: { legs: 0.4 }, say: 'crisp: your legs come back sooner' },
  radler:    { name: 'Grapefruit radler', short: 'Radler', abv: 2.2, body: 0xf6a58a, band: 0xf7e9c8, price: 7, pour: { legs: 0.25, steady: 110 }, say: 'half soda: thirst first, no wobble' },
  wheat:     { name: 'Cloudy wheat', short: 'Cloudy wheat', abv: 4.9, bottle: 'brown', body: 0x4a2a10, band: 0xf6d34a, price: 9, pour: { legs: 0.15, best: 'sun' }, say: 'twice as good in the sun' },
  sour:      { name: 'Cherry sour', short: 'Cherry sour', abv: 4.4, body: 0xb3264a, band: 0xf7dfe0, price: 10, pour: { boost: 70, clear: 150 }, say: 'wakes you up, and clears some of the last one' },
  nobeer:    { name: 'Lager with no beer in it', short: 'No-beer beer', abv: 0, body: 0xdfe8ea, band: 0x3f8a7a, price: 6, pour: {}, say: 'all of the hanging out, none of the wobble' },
  nolabel:   { name: 'Bottle with no label', short: 'No label', abv: 5, bottle: 'brown', body: 0x4a2a10, band: 0x4a2a10, price: 1, one: true, pour: { any: true }, say: 'from the bottom of the ice chest: could be any of them' },
  farmhouse: { name: 'Farmhouse ale, a big one with a cork', short: 'Farmhouse', abv: 7, bottle: 'sparkling', glass: 0x3a2a14, band: 0xe9d9b0, foil: 0xe9d9b0, sips: 12, pack: 1, price: 9, fizz: true, pour: { fed: 120, best: 'company' }, say: 'does twice as much with company' },
  mild:      { name: 'Drop Bar Dark Mild', short: 'Dark mild', abv: 3, body: 0x3a2014, band: 0xe9c46a, price: 6, brewed: true, pour: { steady: 144, fed: 60 }, say: 'so gentle your aim never notices' },
  smoked:    { name: 'Drop Bar Smoked Lager', short: 'Smoked lager', abv: 5.2, body: 0x5a2a18, band: 0xe8b07a, price: 8, brewed: true, pour: { steady: 60, best: 'fire' }, say: 'ordinary here, twice the beer at a campfire' },
  barley:    { name: 'Drop Bar Barley Wine', short: 'Barley wine', abv: 11, bottle: 'brown', body: 0x4a2a10, band: 0x7a1f2a, price: 16, brewed: true, pour: { fed: 180 }, say: 'very strong, and warm all the way down' },
  harvest:   { name: 'Drop Bar Harvest Ale', short: 'Harvest ale', abv: 6.2, body: 0x5f8a3a, band: 0xf0d27a, price: 9, brewed: true, month: 6, pour: { legs: 0.2, boost: 60 }, say: 'fresh hops, sold in September only' },
  // The flask: three sips, and filled again at the corner store for a few caps (STORE). It leaves no empty.
  flask:     { name: 'Ten year old, in the flask', short: 'Flask', abv: 6, bottle: 'flask', body: 0x8a4a24, band: 0xc9ced3, sips: 3, flask: true, pour: { steady: 150, fed: 60, best: 'fire' }, say: 'three small sips that keep your hands steady, and twice that by a fire' },
};
// What a beer does besides the buzz. A bottle with no label is one of the others, the same all the way down.
const ANY = ['pilsner', 'radler', 'wheat', 'sour', 'mild', 'smoked', 'barley', 'harvest'];
export const pourOf = (state, id = state.now?.beer) => { const B = BEERS[id] ?? BEERS[HOUSE_BEER]; return B.pour?.any ? BEERS[ANY[(state.empties || 0) % ANY.length]] : B; };
// Is it sold this month (state.year is months since 1 March)?
export const inSeason = (state, id) => BEERS[id].month == null || BEERS[id].month === Math.floor(state.year ?? 7.5) % 12;
// A sparkling wine: the whole bottle in sips; anything else six sips a can (SIPS in economy.js).
export const sipsOf = id => BEERS[id]?.sips ?? 6;
// The colour of a bottle's glass: its own, else clear or brown.
export const bottleGlass = B => B.glass ?? (B.bottle === 'clear' ? 0xd9a441 : 0x4a2a10);
export const HOUSE_BEER = 'gansett';

// Smokes: a cigarette's drags steady the aim and cost the legs; a joint or a bowl gets you high instead (HIGH_LASTS).
// drags: how many it is; burn: how fast it burns away held (1 is two minutes); filter and paper are colours to draw.
export const SMOKES = {
  marlboro:  { name: 'Rodeo Reds', one: 'a Rodeo', drags: 8, steady: 1, lungs: 1, burn: 1, filter: 0xc98a4a, paper: 0xf2efe6, price: 6 },
  camel:     { name: 'Dromedary Filters', one: 'a Dromedary', drags: 8, steady: 1, lungs: 1, burn: 1, filter: 0xc98a4a, paper: 0xf2efe6, price: 6 },
  spirit:    { name: 'Plain Speakers', one: 'a Plain Speaker', drags: 9, steady: 1.1, lungs: 0.9, burn: 0.75, filter: 0xdcc8a0, paper: 0xf2efe6, price: 8 },
  parliament:{ name: 'Upper House Lights', one: 'an Upper House', drags: 7, steady: 0.8, lungs: 0.7, burn: 1, filter: 0xf4f4f4, paper: 0xf7f7f5, price: 7 },
  newport:   { name: 'Harbor Light Menthols', one: 'a Harbor Light', drags: 8, steady: 0.9, lungs: 1, burn: 1, filter: 0xc98a4a, paper: 0xf4f6f4, price: 6 },
  rollie:    { name: 'Rolled cigarettes', one: 'a rollie', drags: 7, steady: 1, lungs: 1, burn: 1.3, filter: 0xf2efe6, paper: 0xece4cc, rolled: true },
  spliff:    { name: 'Spliffs', one: 'a spliff', drags: 9, steady: 0.7, lungs: 0.7, high: 0.5, burn: 1.2, filter: 0xe8e0c8, paper: 0xf3ecd8, rolled: true, weed: true },
  joint:     { name: 'Joints', one: 'a joint', drags: 10, steady: 0.3, lungs: 0.4, high: 1, burn: 1.2, filter: 0xe8e0c8, paper: 0xf3ecd8, rolled: true, weed: true },
  bowl:      { name: 'Packed bowls', one: 'a bowl', drags: 3, steady: 0.2, lungs: 0.3, high: 1, burn: 0.5, pipe: true, weed: true },
  // Vapes (Finn, 2026-12-21: "and vapes lol, like a geek bar and a crave and stuff"): disposables, so nothing is lit and nothing
  // burns away held (burn 0); one in the bag is a session of `drags` hits, and a disposable bought is `pack` sessions. Nicotine
  // steadies a little less than a cigarette and costs the legs less; a big sweet cloud and no wisp off the end. shape: 'box' (a
  // Geek Bar or Elf Bar's flat body) 'stick' (the mango Crave or a JUUL) or 'slab' (a Crave Max, 121 x 27 x 13 mm); paper is the body's colour, filter the mouthpiece's.
  geekbar:   { name: 'Cloud Nerd, Blue Razz Ice', one: 'the Cloud Nerd', drags: 12, steady: 0.7, lungs: 0.4, burn: 0, vape: true, shape: 'box', paper: 0x2563eb, filter: 0x111827, pack: 10, price: 8, flavour: 'blue razz' },
  elfbar:    { name: 'Gnome Bar, Watermelon Ice', one: 'the Gnome Bar', drags: 12, steady: 0.7, lungs: 0.4, burn: 0, vape: true, shape: 'box', paper: 0xec4899, filter: 0xf5f5f5, pack: 10, price: 7, flavour: 'watermelon' },
  krave:     { name: 'Yearn disposable, Mango', one: 'the Yearn', drags: 10, steady: 0.7, lungs: 0.4, burn: 0, vape: true, shape: 'stick', paper: 0xf59e0b, filter: 0x1f2937, pack: 6, price: 4, flavour: 'mango' },
  // Finn, 2026-12-22: "the crave is good. add the Clear 3%". Size from a review's table; its white is a guess (no photo could be opened).
  craveclear: { name: 'Yearn Max, Clear 3%', one: 'the Yearn Clear', drags: 10, steady: 0.6, lungs: 0.3, burn: 0, vape: true, shape: 'slab', paper: 0xf1f5f9, filter: 0xcbd5e1, pack: 6, price: 4, flavour: 'unflavoured' },
  juul:      { name: 'Flint, Mint pods', one: 'the Flint', drags: 12, steady: 0.8, lungs: 0.5, burn: 0, vape: true, shape: 'stick', paper: 0x3f3f46, filter: 0x111111, pack: 8, price: 7, flavour: 'mint', unit: 'the pen and a pack of pods' },
  // Rolled in the longer papers (PAPERS below; Finn, 2026-12-23: "Add different sizes of papers for the spliffs"). size: which paper.
  spliffmid: { name: '1¼ spliffs', one: 'a 1¼ spliff', base: 'spliff', size: 'mid', drags: 13, steady: 1, lungs: 1, high: 0.7, burn: 0.85, filter: 0xe8e0c8, paper: 0xf3ecd8, rolled: true, weed: true, long: 1.11 },
  spliffking:{ name: 'King size spliffs', one: 'a king size spliff', base: 'spliff', size: 'king', drags: 18, steady: 1.4, lungs: 1.4, high: 1, burn: 0.6, filter: 0xe8e0c8, paper: 0xdcc9a0, rolled: true, weed: true, long: 1.55 },
  jointmid:  { name: '1¼ joints', one: 'a 1¼ joint', base: 'joint', size: 'mid', drags: 14, steady: 0.4, lungs: 0.55, high: 1.4, burn: 0.85, filter: 0xe8e0c8, paper: 0xf3ecd8, rolled: true, weed: true, long: 1.11 },
  // Slow ones (Finn, 2026-12-28): a cigar, and a pipe that is packed from the tobacco pouch (roll below). calm: how far past a cigarette's five minutes they can steady you, in times that. bowl: the pipe's colour.
  cigar:     { name: 'Cigars', one: 'a cigar', drags: 26, steady: 2.4, lungs: 0.8, burn: 0.25, calm: 2, filter: 0x5a3a22, paper: 0x6b4528, rolled: true, bought: true, thick: 2.1, long: 1.35 },
  cob:       { name: 'Cob pipe, packed', one: 'the cob pipe', drags: 12, steady: 1.5, lungs: 0.5, burn: 0.35, calm: 1.6, pipe: true, tobacco: true, bowl: 0xd9b45e, stem: 0x1c1a18 },
  briar:     { name: 'Briar pipe, packed', one: 'the briar', drags: 16, steady: 3, lungs: 0.5, burn: 0.25, calm: 3, pipe: true, tobacco: true, bowl: 0x5a2616, stem: 0x141312 },
  jointking: { name: 'King size joints', one: 'a king size joint', base: 'joint', size: 'king', drags: 20, steady: 0.6, lungs: 0.8, high: 2, burn: 0.6, filter: 0xe8e0c8, paper: 0xdcc9a0, rolled: true, weed: true, long: 1.55 },
  // Brands of our own (Finn, 2026-12-28: "I like a few more cigarette brands, with npc's sometimes having preferences"). No real brand has these names: looked for in a state's list of the brands
  // sold there. Each is different to look at and to smoke; all the numbers are guesses. long: against a plain one; band: a ring where the tip ends; bare: no filter at all; say: what the store says; home: the island it comes from (a map's id: its shown name is MAPS[home].name).
  loons:     { name: 'Tall Loons', home: 'bridges', one: 'a Tall Loon', drags: 11, steady: 1.1, lungs: 1.2, burn: 0.8, filter: 0xf4f1e8, paper: 0xf4f1e8, band: 0x2c6e63, long: 1.35, price: 7, say: 'extra long, with a green ring: made for a dock and nothing to do' },
  quarry:    { name: 'Quarry Hands', home: 'ridgegap', one: 'a Quarry Hand', drags: 6, steady: 1.5, lungs: 1.6, burn: 1.1, filter: 0xe9e2cf, paper: 0xe9e2cf, bare: true, long: 0.85, price: 5, say: 'short, strong and no filter: steadies the most, and your legs will know' },
  tuesdays:  { name: 'Slow Tuesdays', home: 'homespoke', one: 'a Slow Tuesday', drags: 9, steady: 0.6, lungs: 0.5, burn: 0.7, filter: 0xfbfbfa, paper: 0xfbfbfa, band: 0xe7a6b4, price: 7, say: 'the mildest there is: steadies a little, and hardly touches your legs' },
  geese:     { name: 'Snow Goose Menthols', home: 'fourwinds', one: 'a Snow Goose', drags: 8, steady: 0.9, lungs: 0.8, burn: 1, filter: 0xdcebf2, paper: 0xf6f9fa, band: 0x4f8fb3, price: 7, say: 'menthol, cold as a creek' },
  lanterns:  { name: 'Tin Lantern Cloves', home: 'wheelhouse', one: 'a Tin Lantern', drags: 10, steady: 1.2, lungs: 1, burn: 0.65, filter: 0xb98a3c, paper: 0x5a3520, band: 0xe2b13c, long: 1.1, price: 9, say: 'clove, in brown paper: sweet, slow, and it smells like December' },
  herons:    { name: 'Night Herons', home: 'harvard', one: 'a Night Heron', drags: 9, steady: 1.3, lungs: 0.9, burn: 0.8, filter: 0xd2a645, paper: 0x1d1f24, long: 1.15, price: 11, say: 'black paper and a gold tip: for a party, or for looking out to sea' },
  postmarks: { name: 'Postmarks', home: 'tutorial', one: 'a Postmark', drags: 7, steady: 0.9, lungs: 1.1, burn: 1.35, filter: 0xc98a4a, paper: 0xece6d6, band: 0xb3412f, price: 3, say: 'the cheap ones: they burn fast, and everybody has one to spare' },
};
export const HOUSE_SMOKE = 'marlboro';
export const PACK = 10;                                   // cigarettes in a pack
export const VAPES = Object.keys(SMOKES).filter(id => SMOKES[id].vape);
// What you do to start one: a cigarette is lit, a vape just taken out.
export const lightWord = K => K?.vape ? 'Took out' : 'Lit';

// Snacks: eaten in bites. A whole one gives back `legs` of the sprint reserve (a share of it) and a little extra power for
// `fed` seconds of riding. High, a snack counts double (the munchies).
export const SNACKS = {
  clif:     { name: 'Ledge Bar', bites: 4, legs: 0.35, fed: 300, color: 0xd8b26a, wrap: 0x1f5130, shape: 'bar', price: 3 },
  snickers: { name: 'Big Nougat', bites: 3, legs: 0.3, fed: 180, color: 0x6b3e1e, wrap: 0x4a2a14, shape: 'bar', price: 2 },
  jerky:    { name: 'Beef jerky', bites: 5, legs: 0.25, fed: 360, color: 0x5b2a17, wrap: 0x8a1c1c, shape: 'bag', price: 4 },
  trailmix: { name: 'Trail mix', bites: 6, legs: 0.3, fed: 300, color: 0xb98d55, wrap: 0x2f6f4f, shape: 'bag', price: 3 },
  chips:    { name: 'Sandbar potato chips', bites: 6, legs: 0.15, fed: 120, color: 0xe8c46a, wrap: 0xc2272d, shape: 'bag', price: 3 },
  whoopie:  { name: 'Whoopie pie', bites: 3, legs: 0.3, fed: 200, color: 0x3a2214, wrap: 0xf5f0e6, shape: 'round', price: 3 },
  donut:    { name: 'Cider donut', bites: 3, legs: 0.2, fed: 180, color: 0xc08a4e, wrap: 0xc08a4e, shape: 'ring', price: 2 },
  // Pizza (Finn, 2026-12-20: "there should probably be pizza"): a slice from the hot case, the most filling thing short of camp food.
  slice:    { name: 'Slice of cheese pizza', bites: 4, legs: 0.4, fed: 420, color: 0xe9b949, wrap: 0xd9442e, shape: 'slice', price: 2 },
  roni:     { name: 'Slice of pepperoni pizza', bites: 4, legs: 0.45, fed: 480, color: 0xe9b949, wrap: 0xb3261e, shape: 'slice', dots: true, price: 3 },
  banana:   { name: 'Banana', bites: 3, legs: 0.25, fed: 150, color: 0xf2d544, wrap: 0xf2d544, shape: 'banana', price: 1 },
  // Sold nowhere (wild): from the stands by Four Winds' trails (fills.js).
  peach:    { name: 'Peach', bites: 3, legs: 0.3, fed: 200, color: 0xf0a35a, wrap: 0xe07b5a, shape: 'round', price: 0, wild: true },
  cheese:   { name: 'Mountain cheese and bread', bites: 5, legs: 0.45, fed: 480, color: 0xe8c860, wrap: 0xa9824f, shape: 'slice', price: 0, wild: true },
  oysters:  { name: 'Half a dozen oysters', bites: 6, legs: 0.35, fed: 300, color: 0xbfc6bf, wrap: 0x8a9189, shape: 'round', price: 0, wild: true },
  bun:      { name: 'Cinnamon bun', bites: 4, legs: 0.35, fed: 360, color: 0xc98a4a, wrap: 0xf1eee6, shape: 'round', price: 0, wild: true },
  melon:    { name: 'Slice of watermelon', bites: 4, legs: 0.3, fed: 220, color: 0xe5485a, wrap: 0x3f7f3a, shape: 'slice', price: 0, wild: true },
  popsicle: { name: 'Cherry popsicle', bites: 4, legs: 0.3, fed: 150, color: 0xd7263d, wrap: 0xd7263d, shape: 'bar', price: 0, wild: true },
  pie:      { name: 'Slice of huckleberry pie', bites: 5, legs: 0.45, fed: 480, color: 0x4b3a86, wrap: 0xd9a860, shape: 'slice', price: 0, wild: true },   // the islands' stalls (islandfills.js)
  salmon:   { name: 'Smoked salmon strip', bites: 4, legs: 0.4, fed: 480, color: 0xe07a4a, wrap: 0xa9824f, shape: 'bar', price: 0, wild: true },
  maple:    { name: 'Maple sugar candy', bites: 3, legs: 0.5, fed: 240, color: 0xc98a3c, wrap: 0xf1eee6, shape: 'bar', price: 0, wild: true },
  focaccia: { name: 'Schiacciata with ham', bites: 6, legs: 0.5, fed: 540, color: 0xd9a860, wrap: 0xf1eee6, shape: 'slice', price: 0, wild: true },
  popcorn:  { name: 'Bag of popcorn', bites: 6, legs: 0.3, fed: 300, color: 0xf6e9b8, wrap: 0xb3312f, shape: 'pot', price: 0, wild: true },   // the drive-in's
  sandwich: { name: 'Ham and cheese sandwich', bites: 6, legs: 0.5, fed: 600, color: 0xf3e6c8, wrap: 0xb9793a, shape: 'sandwich', both: true, price: 0, wild: true },   // packed at home; the story hands it out
  // From Wrenchberg's bakery, tea room and noodle counter (mainstreet.js).
  croissant: { name: 'Croissant', bites: 3, legs: 0.3, fed: 240, color: 0xd09a4e, wrap: 0xf1eee6, shape: 'round', price: 2, wild: true },
  baguette: { name: 'Half a baguette with butter', bites: 6, legs: 0.45, fed: 480, color: 0xd9a860, wrap: 0xf1eee6, shape: 'bar', price: 3, wild: true },
  scone:    { name: 'Scone and jam', bites: 3, legs: 0.3, fed: 260, color: 0xe0b878, wrap: 0xb3312f, shape: 'round', price: 2, wild: true },
  shoyu:    { name: 'Shoyu ramen to go', bites: 7, legs: 0.6, fed: 720, color: 0xc98a3c, wrap: 0xb3261e, shape: 'pot', price: 5, wild: true },
  udon:     { name: 'Curry udon to go', bites: 7, legs: 0.6, fed: 720, color: 0xc9862a, wrap: 0x2f4a78, shape: 'pot', price: 5, wild: true },
  dandan:   { name: 'Dan dan noodles to go', bites: 6, legs: 0.55, fed: 660, color: 0xb5452a, wrap: 0x26221f, shape: 'pot', price: 5, wild: true },
  gyoza:    { name: 'Six gyoza', bites: 6, legs: 0.35, fed: 360, color: 0xe6cf9c, wrap: 0xf1eee6, shape: 'round', price: 3, wild: true },
  // Hollis: the bagel shop's, the ice cream shop's and the pizza counter's (mainstreet.js).
  everything: { name: 'Everything bagel, toasted', bites: 4, legs: 0.35, fed: 420, color: 0xc9944e, wrap: 0xf1eee6, shape: 'ring', price: 2, wild: true },
  sesame:   { name: 'Sesame bagel with scallion', bites: 5, legs: 0.42, fed: 480, color: 0xd9ac62, wrap: 0xf1eee6, shape: 'ring', price: 3, wild: true },
  lox:      { name: 'Bagel and lox, the works', bites: 6, legs: 0.55, fed: 660, color: 0xe58a5e, wrap: 0xf1eee6, shape: 'ring', price: 5, wild: true },
  caramel:  { name: 'Burnt caramel, two scoops', bites: 6, legs: 0.4, fed: 360, color: 0xb5712f, wrap: 0xf1eee6, shape: 'pot', price: 3, wild: true },
  grapenut: { name: 'Nutty barley ice cream', bites: 6, legs: 0.42, fed: 420, color: 0xe6d3a8, wrap: 0x7a4a2a, shape: 'pot', price: 3, wild: true },
  blackberry: { name: 'Blackberry sorbet', bites: 5, legs: 0.35, fed: 240, color: 0x6a2f5a, wrap: 0xf1eee6, shape: 'pot', price: 2, wild: true },
  whitepie: { name: 'Slice of white pie, garlic', bites: 5, legs: 0.45, fed: 540, color: 0xf0e2bb, wrap: 0xf1eee6, shape: 'slice', price: 3, wild: true },
  shortbread: { name: 'Shortbread', bites: 3, legs: 0.35, fed: 300, color: 0xd9c08a, wrap: 0x2f4a78, shape: 'bar', price: 0, wild: true },
  // Over the counters of The Big Ring's smaller towns (mainstreet.js, COUNTRY).
  schmarrn: { name: 'Kaiserschmarrn with plum sauce', bites: 7, legs: 0.6, fed: 720, color: 0xe3b45c, wrap: 0x3a3f44, shape: 'pot', price: 5, wild: true },
  knodel:   { name: 'Dumpling soup', bites: 6, legs: 0.5, fed: 660, color: 0xd9b678, wrap: 0xf1eee6, shape: 'pot', price: 4, wild: true },
  strudel:  { name: 'Apple strudel, warm', bites: 5, legs: 0.45, fed: 480, color: 0xd6a253, wrap: 0xf1eee6, shape: 'slice', price: 3, wild: true },
  dango:    { name: 'Three dango on a stick', bites: 3, legs: 0.3, fed: 300, color: 0xe7a9b8, wrap: 0x7fae55, shape: 'bar', price: 2, wild: true },
  taiyaki:  { name: 'Taiyaki, red bean', bites: 4, legs: 0.35, fed: 420, color: 0xc98f45, wrap: 0xf1eee6, shape: 'round', price: 3, wild: true },
  onigiri:  { name: 'Salmon onigiri', bites: 4, legs: 0.4, fed: 480, color: 0xf4f1e8, wrap: 0x23322a, shape: 'slice', price: 2, wild: true },
  squid:    { name: 'Grilled squid on a stick', bites: 4, legs: 0.4, fed: 420, color: 0xb5653f, wrap: 0xc9a77a, shape: 'bar', price: 3, wild: true },
  kakigori: { name: 'Shaved ice, melon', bites: 6, legs: 0.35, fed: 150, color: 0x9fd98a, wrap: 0xf1eee6, shape: 'pot', price: 2, wild: true },
  kakiberry: { name: 'Shaved ice, strawberry and milk', bites: 6, legs: 0.35, fed: 180, color: 0xf0a3b0, wrap: 0xf1eee6, shape: 'pot', price: 3, wild: true },
  tacos:    { name: 'Two tacos al pastor', bites: 5, legs: 0.5, fed: 540, color: 0xd9853b, wrap: 0xe9d8a6, shape: 'slice', price: 4, wild: true },
  burrito:  { name: 'Green chile burrito', bites: 8, legs: 0.6, fed: 840, color: 0xe6d3a3, wrap: 0xc9cdd2, shape: 'bar', price: 5, wild: true },
  chowder:  { name: 'Clam chowder', bites: 6, legs: 0.5, fed: 660, color: 0xf0e6cc, wrap: 0xf1eee6, shape: 'pot', price: 4, wild: true },
  lobster:  { name: 'Lobster roll', bites: 6, legs: 0.55, fed: 600, color: 0xe06a4a, wrap: 0xe3b86a, shape: 'bar', price: 7, wild: true },
  taffy:    { name: 'Salt water taffy', bites: 3, legs: 0.3, fed: 180, color: 0xf2b6c6, wrap: 0xf1eee6, shape: 'bag', price: 1, wild: true },
  mango:    { name: 'Mango on a stick, chili and lime', bites: 4, legs: 0.4, fed: 240, color: 0xf2a93b, wrap: 0xd9b678, shape: 'bar', price: 2, wild: true },
  fishtaco: { name: 'Fish taco', bites: 4, legs: 0.45, fed: 480, color: 0xe6c07a, wrap: 0xe9d8a6, shape: 'slice', price: 3, wild: true },
  // Found in the woods and nowhere else (glowcap.js): it does something to the kendama, the sky and the trees (`trip`).
  glowcap:  { name: 'Glowcap', bites: 3, legs: 0.06, fed: 60, color: 0x37c9bd, wrap: 0xe9efe2, shape: 'mushroom', price: 0, wild: true, trip: true },
  // Camp food (Finn, 2026-12-20: "Put the camp stove out, cook food, make coffee"): kept apart in `pantry.meal`, cooked on the
  // stove sat down (cook), then eaten from the pot in bites like a snack: a meal's worth of legs and fed.
  ramen:    { name: 'Brick Ramen', bites: 6, legs: 0.5, fed: 600, color: 0xe9c46a, wrap: 0x9aa0a6, shape: 'pot', price: 1, meal: true, cook: 8 },
  oats:     { name: 'Plain Friend instant oatmeal', bites: 5, legs: 0.45, fed: 540, color: 0xcaa472, wrap: 0x9aa0a6, shape: 'pot', price: 1, meal: true, cook: 6 },
  mac:      { name: "Nellie's mac and cheese", bites: 7, legs: 0.5, fed: 660, color: 0xf2a541, wrap: 0x9aa0a6, shape: 'pot', price: 2, meal: true, cook: 12 },
  chili:    { name: 'Cookhouse chili, a can', bites: 7, legs: 0.55, fed: 720, color: 0x7a2e1a, wrap: 0x9aa0a6, shape: 'pot', price: 3, meal: true, cook: 8 },
  // A fish you kept (angling.js: △ on a landed fish), cooked on a stick over any fire that is going (fire: true) or in the stove's pot.
  // Not sold anywhere (wild).
  fish:     { name: 'A fish you caught', bites: 6, legs: 0.55, fed: 720, color: 0xd9a066, wrap: 0x9aa0a6, shape: 'pot', meal: true, wild: true, fire: true, cook: 12 },
  // Somebody hands you one (second/ch6posts.js). Not sold anywhere.
  apple:    { name: 'An apple', bites: 4, legs: 0.3, fed: 180, color: 0xc8402f, wrap: 0xc8402f, shape: 'round', price: 0, wild: true },
  // Made by the fire (fireside.js): a marshmallow toasted pale, gold or black between crackers, a bowl from the stew pot, a fish out of the skillet.
  smorepale: { name: "S'more, a pale one", bites: 3, legs: 0.2, fed: 180, color: 0xf6f1e4, wrap: 0xc68d4c, shape: 'smore', price: 0, wild: true },
  smore:    { name: "S'more, golden", bites: 3, legs: 0.35, fed: 360, color: 0xe0a65a, wrap: 0xc68d4c, shape: 'smore', price: 0, wild: true },
  smoreburnt: { name: "S'more, black outside", bites: 3, legs: 0.25, fed: 240, color: 0x2a1c16, wrap: 0xc68d4c, shape: 'smore', price: 0, wild: true },
  stew:     { name: 'Bowl of stew', bites: 6, legs: 0.55, fed: 840, color: 0x9a5a2c, wrap: 0x8a5f3a, shape: 'pot', price: 0, wild: true, fire: true, cook: 20 },
  panfish:  { name: 'Fish from the skillet', bites: 6, legs: 0.6, fed: 1080, color: 0xc98a3c, wrap: 0x2a2c30, shape: 'pot', price: 0, wild: true },
  // Food you do something with (makings.js), and a tin of soup, over any fire or the stove. mine: the sandwich you built, its name and looks set as it is made.
  cornpale: { name: 'Ear of corn, hardly warm', bites: 5, legs: 0.3, fed: 300, color: 0xf6e6a0, wrap: 0x8fae5a, shape: 'cob', price: 0, wild: true },
  corn:     { name: 'Corn off the coals', bites: 5, legs: 0.45, fed: 560, color: 0xf0b93a, wrap: 0x8fae5a, shape: 'cob', price: 0, wild: true },
  cornblack: { name: 'Corn, black on two sides', bites: 5, legs: 0.35, fed: 400, color: 0x6e4a1c, wrap: 0x8fae5a, shape: 'cob', price: 0, wild: true },
  mine:     { name: 'A sandwich you built', bites: 6, legs: 0.55, fed: 660, color: 0xf3e6c8, wrap: 0xb9793a, shape: 'sandwich', price: 0, wild: true },
  soup:     { name: 'Chicken noodle soup, a tin', bites: 6, legs: 0.45, fed: 600, color: 0xe6c26a, wrap: 0x9aa0a6, shape: 'pot', price: 2, meal: true, fire: true, cook: 7 },
};
export const CREEL = 4;                                   // fish kept at once (pantry.meal.fish)
export const MEALS = Object.fromEntries(Object.entries(SNACKS).filter(([, k]) => k.meal));
export const FED_POWER = 1.04;                            // a fed rider's power, against hungry

// Coffee to go: drunk in sips like a beer, each a share of a coffee's lift (COFFEE_LASTS in economy.js).
export const COFFEES = {
  dunkin:   { name: "Dipper's iced coffee", sips: 6, kick: 1, cup: 'iced', color: 0xf5f0e6, band: 0xf26b21, price: 3 },
  colombe:  { name: 'Pigeon draft latte', sips: 5, kick: 0.9, cup: 'can', color: 0x2b2b2b, band: 0xe9e4d6, price: 4 },
  coldbrew: { name: 'Cold brew', sips: 5, kick: 1.2, cup: 'can', color: 0x1e3a5f, band: 0xd4a373, price: 4 },
  stove:    { name: 'Stove coffee', sips: 6, kick: 1.25, cup: 'mug', color: 0xe8e2d4, band: 0x3b2414, price: 0, brewed: true },   // a pot of beans, brewed sat down
  creamsoda: { name: 'Cold cream soda', sips: 5, kick: 0.6, cup: 'can', color: 0xe9d8a6, band: 0xc8553d, price: 0, wild: true },   // from the ice box at Hoodoo Halt (fills.js)
  hotcan:   { name: 'Hot coffee in a can', sips: 5, kick: 1.1, cup: 'can', color: 0x4a2a18, band: 0xe9d8a6, price: 0, wild: true },   // from the vending machine on Momiji Lane (fills.js)
  // Tea, from the Tandem Tea Room in Wrenchberg.
  assam:    { name: 'Assam with milk', sips: 6, kick: 0.9, cup: 'mug', color: 0xf1eee6, band: 0xa8643a, price: 2, wild: true, say: 'Six sips · strong enough to stand a spoke in' },
  sencha:   { name: 'Sencha', sips: 6, kick: 0.7, cup: 'mug', color: 0xdfe6d2, band: 0x6f8f4a, price: 2, wild: true, say: 'Six sips · quiet' },
  chai:     { name: 'Masala chai', sips: 5, kick: 1, cup: 'mug', color: 0xe8d3b0, band: 0x8a4a1c, price: 3, wild: true, say: 'Five sips · ginger, cardamom, a kick' },
  mint:     { name: 'Fresh mint tea', sips: 6, kick: 0.5, cup: 'mug', color: 0xe9f0e2, band: 0x3f7f4a, price: 2, wild: true, say: 'Six sips · a whole garden in a glass' },
  // Hollis: the espresso bar, and the picture house's fountain.
  cortado:  { name: 'Cortado', sips: 3, kick: 1.1, cup: 'mug', color: 0xe8d9c0, band: 0x3a241c, price: 3, wild: true, say: 'Three sips · small, serious' },
  doppio:   { name: 'Double espresso', sips: 2, kick: 1.3, cup: 'mug', color: 0xf1eee6, band: 0x3a241c, price: 2, wild: true, say: 'Two sips · gone before the change' },
  tonic:    { name: 'Espresso tonic', sips: 5, kick: 1.2, cup: 'iced', color: 0xc98a4a, band: 0xf1eee6, price: 4, wild: true, say: 'Five sips · do not stir it' },
  lime:     { name: 'Lime rickey', sips: 5, kick: 0.6, cup: 'iced', color: 0xcfe6a0, band: 0xd7263d, price: 2, wild: true, say: 'Five sips · a small lift, a lot of lime' },
  choc:     { name: 'Hot chocolate, with cream', sips: 6, kick: 0.6, cup: 'mug', color: 0xf1eee6, band: 0x5a3020, price: 3, wild: true, say: 'Six sips · you will wear some of it' },
  hojicha:  { name: 'Roasted hojicha', sips: 6, kick: 0.7, cup: 'mug', color: 0xc9a77a, band: 0x7a4a2a, price: 2, wild: true, say: 'Six sips · smells like the hillside in October' },
  milk:     { name: 'Cold milk in a glass bottle', sips: 4, kick: 0.5, cup: 'can', color: 0xf7f4ea, band: 0x2f7fb8, price: 1, wild: true, say: 'Four sips · one hand on your hip, as is the custom' },
  horchata: { name: 'Horchata', sips: 6, kick: 0.6, cup: 'iced', color: 0xefe3cb, band: 0xb5653f, price: 2, wild: true, say: 'Six sips · rice, cinnamon, shade' },
  coconut:  { name: 'Coconut water', sips: 5, kick: 0.6, cup: 'iced', color: 0xf4f1e6, band: 0x6b4a32, price: 2, wild: true, say: 'Five sips · opened while you watch' },
  espresso: { name: 'Espresso at the roadside bar', sips: 2, kick: 1.2, cup: 'mug', color: 0xf1eee6, band: 0x7a2f2a, price: 0, wild: true },
  // Made by hand sat down, from a pot's worth of beans (BREWERS). A friend's page knows a kind by its number (kindNumber).
  aeropress: { name: 'Air press coffee', sips: 4, kick: 1.4, cup: 'mug', color: 0xe8e2d4, band: 0x3b2414, price: 0, brewed: true },
  pourover: { name: 'Pour over coffee', sips: 8, kick: 1.6, cup: 'mug', color: 0xe8e2d4, band: 0x3b2414, price: 0, brewed: true },
  sachet:   { name: 'Instant coffee, in a tin cup', sips: 4, kick: 0.6, cup: 'mug', color: 0xaeb4ba, band: 0x6b4a2c, price: 1 },   // a stick and hot water, drunk standing up
  sandpot:  { name: 'Coffee from the hot sand', sips: 3, kick: 2.4, cup: 'mug', color: 0xf3ead6, band: 0xb3602c, price: 0, brewed: true },   // small, thick and strong
};
// Ways to make coffee, sat down with the camp stove (Finn, 2026-12-24: "put an AeroPress in the game in addition to that mocha pot that
// you have now. And, like, maybe a pour over, just like other coffee setups"). Each makes one pot of beans into a mug of its own kind.
// The moka pot comes with the stove and looks after itself; the other two are bought once (`pantry[id]`) and your hands do the work,
// in steps: [step, its share of the time, what the panel says]. The steps are the makers'; the times are cut down from their minute
// (AeroPress) and three (the V60), and with the sips, the kick and the prices are guesses. The quick one is four strong sips, the slow one eight.
export const BREWERS = {
  coffee:    { name: 'Moka pot', makes: 'stove', time: 15, icon: '☕', steps: [['brew', 1, 'bubbling up']] },
  aeropress: { name: 'Air press', makes: 'aeropress', time: 14, icon: '☕', price: 12, hands: true, buy: 'Air press, with papers and a kettle',
    steps: [['heat', 0.24, 'heating the water'], ['pour', 0.24, 'pouring the water in'], ['stir', 0.14, 'giving it a stir'], ['steep', 0.14, 'the plunger in, steeping'], ['press', 0.24, 'pressing it down']] },
  pourover:  { name: 'Pour over', makes: 'pourover', time: 26, icon: '🫖', price: 10, hands: true, buy: 'Glass cone for pour overs, with papers and a kettle',
    steps: [['heat', 0.16, 'heating the water'], ['bloom', 0.24, 'wetting the grounds, letting them bloom'], ['pour', 0.44, 'pouring, round and round'], ['drip', 0.16, 'dripping through']] },
  // No stove (Finn, 2026-12-28, of the drawn page: "Homespoke only, out on the Slabs. The sand does the cooking"): worked down into hot sand till the foam comes up. sand: only where setSand says.
  copper: { name: 'Copper pot', makes: 'sandpot', time: 20, icon: '🏜️', price: 24, hands: true, sand: true, buy: 'Long-handled copper pot, for the hot sand',
    steps: [['bury', 0.35, 'working it down into the hot sand'], ['rise', 0.45, 'the foam coming up'], ['lift', 0.2, 'lifted out, just before it boils over']] },
};
let sandHere = () => 'It wants hot sand: the Slabs, on Homespoke, by day';
export const setSand = f => { sandHere = f; };
export const hasBrewer = (state, id) => !BREWERS[id].price || !!pantry(state)[id];
// Where a brew is: its step and how far through that (0 to 1), from how far through the whole.
export function brewStep(id, u) {
  const { steps } = BREWERS[id];
  let at = 0;
  for (const [name, share] of steps) { if (u < at + share) return [name, Math.max(0, (u - at) / share)]; at += share; }
  return [steps[steps.length - 1][0], 1];
}

// Weed and the rolling kit, in `state.pantry`: weed in grams; papers (a count for each size, PAPERS), tips (filter tips) and tobacco (pouches, each good
// for TOBACCO_ROLLS) are counts; a grinder and a pipe are had or not.
// Strains (Finn, 2026-12-20: "Gotta be some just outrageous weed strain names in the game", and his first thirteen). The weed in
// the bag is one pile (`pantry.weed`, grams) of the strain got last (`pantry.strain`); `kick` scales how high a drag gets you.
export const STRAINS = [
  { name: 'Silver Headband Kush', kick: 1.1 }, { name: 'Gorilla Nuke', kick: 1.5 }, { name: 'Wheelchair', kick: 1.6 },
  { name: 'Platinum OG Cookies', kick: 1.2 }, { name: 'Silver Fire', kick: 1.1 }, { name: 'White Nightmare', kick: 1.3 },
  { name: 'Tropical Tundra Oblivion', kick: 1.7 }, { name: "Piss on 'Em #5", kick: 1.2 }, { name: 'Roti OG', kick: 1 },
  { name: 'Christmas OG', kick: 1.1 }, { name: "Grandpa's Foot", kick: 0.9 }, { name: 'Mids', kick: 0.5 }, { name: 'Khalifa Kush', kick: 1.2 },
  // ...and more in the same spirit.
  { name: 'Derailleur Haze', kick: 1 }, { name: 'Granny Gear Purple', kick: 0.8 }, { name: 'Chainsuck Cheese', kick: 1.1 },
  { name: 'Bottom Bracket Bubba', kick: 1.3 }, { name: 'Endo Kush', kick: 1.4 }, { name: 'Sasquatch Toenail', kick: 1.3 },
  { name: 'Swamp Thing OG', kick: 1.2 }, { name: 'Moose Knuckle', kick: 1.1 }, { name: 'Frost Heave Haze', kick: 1 },
  { name: "Grandma's Couch", kick: 1.5 }, { name: "Uncle Gary's Basement", kick: 1.2 }, { name: 'Dumpster Lemonade', kick: 0.9 },
  { name: 'Leaf Peeper', kick: 0.8 }, { name: 'Mud Season Dank', kick: 1 }, { name: 'Lugged Steel Lemon', kick: 1.1 },
  { name: 'Cantilever Squeal', kick: 1.2 }, { name: 'Bonk Juice', kick: 1.3 }, { name: 'Free Bin Ditchweed', kick: 0.4 },
  { name: "Dad's Tackle Box", kick: 1 }, { name: 'Thruster Skunk', kick: 1.1 }, { name: 'Couch Lock 3000', kick: 1.8 },
];
export const strainOf = state => STRAINS.find(t => t.name === pantry(state).strain) ?? STRAINS[11];   // Mids, if it isn't known
// Weed into the bag: n grams of the strain at `k` in STRAINS (any whole number; it wraps round).
export function addWeed(state, g, k) {
  const p = pantry(state), t = STRAINS[((k % STRAINS.length) + STRAINS.length) % STRAINS.length];
  p.weed = (p.weed || 0) + g; p.strain = t.name;
  return t;
}
export const SPLIFF_G = 0.25;                            // a spliff is half weed, half tobacco (Finn, 2026-12-20)
export const JOINT_G = 0.5, BOWL_G = 0.25, TOBACCO_ROLLS = 20;
// Papers by size (real ones: 70, 78 and 108 mm long): where they are counted in the pantry, how much goes in against a single
// wide, and the rolls of tobacco a spliff takes. `papers` was the only kind before there were sizes.
export const PAPERS = {
  single: { name: 'Single wide', mm: 70, at: 'papers', k: 1, tobacco: 1, leaves: 32, price: 2, box: 'Switchback papers, single wide' },
  mid:    { name: '1¼', mm: 78, at: 'papersMid', k: 1.4, tobacco: 1, leaves: 32, price: 3, box: 'Switchback papers, 1¼' },
  king:   { name: 'King size slim', mm: 108, at: 'papersKing', k: 2, tobacco: 2, leaves: 32, price: 4, box: 'Unbleached Truth papers, king size slim' },
};
export const HIGH_LASTS = 420, HIGH_MOST = 900;          // seconds of riding a whole joint's worth keeps you high, at most
export const GROW_G = 3.5;                               // what a plant growing wild gives, once each restock
export const EIGHTH = { g: 3.5, price: 14 };             // sold at the hidden workshops
export const ROLL_TIME = 5, ROLL_TIME_HAND = 9;           // seconds to roll one (a joint without a grinder is picked apart by hand)

// Sugar cubes (Finn, 2026-12-26: "similar to how you have to give cats cat treats, you should have to give horses sugar cubes. And then they're like your friend ... at least for a little bit"): one, and a horse is
// your friend for PAL seconds (livestock.js). Everybody has a few in a pocket to begin with. The price and the time are guesses.
export const SUGAR = { name: 'Dapple sugar cubes', n: 10, price: 2, first: 3 }, PAL = 600;
// Cat treats (Finn, 2026-12-20: "you have to buy cat treats, and you can use one cat treat to get the cat to jump in your basket or
// ride on your shoulders"): a bag at the corner store and every workshop; one is used each time a cat is taken along (animals.js).
export const TREATS = { name: 'Good Behavior cat treats', n: 10, price: 3 };

// The corner store's counter, in order: { key, name, note, price, give(state) }.
export const STORE = [
  ...Object.entries(BEERS).filter(([, b]) => !b.fizz && !b.brewed && !b.flask).map(([id, b]) => ({ key: `beer.${id}`, group: 'Beer', name: b.one ? b.name : `${b.name}, a six-pack of ${b.bottle ? 'bottles' : 'cans'}`, note: `${b.abv}% · ${b.say ?? (b.abv >= 7 ? 'a strong one: more buzz a can' : 'tricks pay double while buzzed')}`, price: b.price, give: s => addBeer(s, id, b.one ? 1 : 6) })),
  ...Object.entries(BEERS).filter(([, b]) => b.fizz).map(([id, b]) => ({ key: `beer.${id}`, group: 'Bubbly', name: `${b.name}, a bottle`, note: `${b.abv}% · ${b.sips} sips, popped, not cracked · ${b.say ?? "a bottle's buzz is two or three cans"}`, price: b.price, give: s => addBeer(s, id, 1) })),
  { key: 'flask', group: 'Flask', name: 'Hip flask, leather and steel', note: 'Holds three sips of a ten year old. Full when you buy it', price: 14, once: s => s.pantry?.flask, give: s => { pantry(s).flask = true; addBeer(s, 'flask', 1); } },
  { key: 'fill', group: 'Flask', name: 'Fill the flask', note: 'Three more sips of the ten year old', price: 4, once: s => !s.pantry?.flask || s.pantry.beer?.flask > 0 || s.can > 0 && s.now?.beer === 'flask', give: s => addBeer(s, 'flask', 1) },
  ...Object.entries(SMOKES).filter(([, k]) => !k.rolled && !k.pipe && !k.vape).map(([id, k]) => ({ key: `smoke.${id}`, group: 'Cigarettes', name: `${k.name}, a pack of ${PACK}`, note: k.say ?? `${k.steady > 1 ? 'steadies more, burns slow' : k.steady < 1 ? 'lighter: steadies less, costs the legs less' : 'a steadier aim; costs a little sprint'}`, price: k.price, home: k.home, give: s => addSmoke(s, id, PACK) })),
  ...Object.entries(SMOKES).filter(([, k]) => k.vape).map(([id, k]) => ({ key: `smoke.${id}`, group: 'Vapes', name: `${k.name}, ${k.unit ?? 'a disposable'}`, note: `${k.pack} sessions of ${k.drags} hits · steadies the aim a little, costs the legs less than a cigarette, a big ${k.flavour} cloud`, price: k.price, give: s => addSmoke(s, id, k.pack) })),
  { key: 'cigar', group: 'Pipes and cigars', name: 'Cigars, three in a tin', note: `${SMOKES.cigar.drags} drags each: one lasts a whole hangout, and steadies the aim for up to ${5 * SMOKES.cigar.calm} minutes`, price: 9, give: s => addSmoke(s, 'cigar', 3) },
  { key: 'cob', group: 'Pipes and cigars', name: 'Cob pipe', note: `Packed from a pouch of tobacco, a pinch a time · steadies the aim for up to ${5 * SMOKES.cob.calm} minutes`, price: 3, once: s => s.pantry?.cob, give: s => { pantry(s).cob = true; } },
  { key: 'briar', group: 'Pipes and cigars', name: 'Briar pipe', note: `Slower, and the steadiest aim there is: up to ${5 * SMOKES.briar.calm} minutes`, price: 28, once: s => s.pantry?.briar, give: s => { pantry(s).briar = true; } },
  { key: 'tobacco', group: 'Roll your own', name: 'Pouch of Night Ferry rolling tobacco', note: `About ${TOBACCO_ROLLS} cigarettes, rolled in the bag with papers`, price: 6, give: s => { s.pantry.tobacco = (s.pantry.tobacco || 0) + TOBACCO_ROLLS; s.pantry.shag = false; } },
  ...Object.entries(PAPERS).map(([size, k]) => ({ key: size === 'single' ? 'papers' : `papers.${size}`, group: 'Roll your own', name: `${k.box}, a booklet`,
    note: `${k.leaves} leaves, ${k.mm} mm long · a spliff of ${SMOKES[rolledAs('spliff', size)].drags} drags or a joint of ${SMOKES[rolledAs('joint', size)].drags}`, price: k.price, give: s => { s.pantry[k.at] = (s.pantry[k.at] || 0) + k.leaves; } })),
  { key: 'tips', group: 'Roll your own', name: 'Unbleached Truth filter tips', note: '50 tips: a rollie or a joint with a tip smokes cooler', price: 2, give: s => { s.pantry.tips = (s.pantry.tips || 0) + 50; } },
  { key: 'grinder', group: 'Roll your own', name: 'Four-piece grinder', note: 'Rolls a joint in half the time', price: 10, once: s => s.pantry?.grinder, give: s => { s.pantry.grinder = true; } },
  { key: 'pipe', group: 'Roll your own', name: 'Glass spoon pipe', note: `Packs a bowl from ${BOWL_G} g`, price: 12, once: s => s.pantry?.pipe, give: s => { s.pantry.pipe = true; } },
  ...Object.entries(SNACKS).filter(([, k]) => !k.meal && !k.wild).map(([id, k]) => ({ key: `snack.${id}`, group: 'Snacks', name: k.name, note: `${k.bites} bites · back ${Math.round(k.legs * 100)}% of the sprint legs, a little more power for ${Math.round(k.fed / 60)} min`, price: k.price, give: s => addTo(s, 'snack', id, 1) })),
  ...Object.entries(MEALS).filter(([, k]) => !k.wild).map(([id, k]) => ({ key: `meal.${id}`, group: 'Camp food', name: k.name, note: `Cooked on the camp stove, sat down · ${k.bites} bites · back ${Math.round(k.legs * 100)}% of the sprint legs, fed for ${Math.round(k.fed / 60)} min`, price: k.price, give: s => addTo(s, 'meal', id, 1) })),
  { key: 'stove', group: 'Camp food', name: 'Camp stove, pot and moka pot', note: 'Coffee and camp food wherever you sit down', price: STOVES.gas.price, once: s => hasStove(s, 'gas'), give: s => giveStove(s, 'gas') },
  ...Object.entries(COFFEES).filter(([, k]) => !k.brewed && !k.wild).map(([id, k]) => ({ key: `coffee.${id}`, group: 'Coffee', name: k.name, note: `${k.sips} sips · more power for a few minutes, sipped anywhere`, price: k.price, give: s => addTo(s, 'coffee', id, 1) })),
  { key: 'cooler', group: 'For the evening', name: 'Steel cooler, red and cream', get note() { return COOLER.note; }, get price() { return COOLER.price; }, once: s => s.pantry?.cooler, give: s => { pantry(s).cooler = true; } },
  { key: 'barrow', group: 'For the evening', name: 'Wheelbarrow, one squeak', note: 'Pushed on foot, from the bag. The whole camp goes in it whatever your bags hold, and 36 armfuls of wood', price: 18, once: s => s.pantry?.barrow, give: s => { pantry(s).barrow = true; } },
  { key: 'beans', group: 'Coffee', name: 'Bag of coffee beans', note: 'Three pots on the camp stove', price: 5, give: s => { s.beans = (s.beans || 0) + 3; } },
  ...['dark', 'light', 'decaf'].map(id => ({ key: `beans.${id}`, group: 'Coffee', name: `${ROASTS[id].name} beans`, note: `${ROAST_POTS} pots · ${ROASTS[id].note}`, price: ROASTS[id].price, give: s => addBeans(s, id) })),
  { key: 'mill', group: 'Coffee', name: MILLS.mill.name, note: MILLS.mill.note, price: MILLS.mill.price, once: s => s.pantry?.mill, give: s => { pantry(s).mill = 'mill'; } },
  { key: 'mug.enamel', group: 'Coffee', name: MUGS.enamel.name, note: MUGS.enamel.note, price: MUGS.enamel.price, once: s => s.pantry?.mugs?.includes('enamel'), give: s => { pantry(s); giveMug(s, 'enamel'); } },
  ...Object.entries(BREWERS).filter(([, k]) => k.price).map(([id, k]) => ({ key: `brewer.${id}`, group: 'Coffee', name: k.buy, note: brewerSays(id), price: k.price, once: s => s.pantry?.[id] || k.sand && !desert(), give: s => { pantry(s)[id] = true; } })),
  { key: 'treats', group: 'For the cats', name: `${TREATS.name}, a bag`, note: `${TREATS.n} treats: one gets a cat into your basket, or up on your shoulders with no basket`, price: TREATS.price, give: s => { s.treats = (s.treats || 0) + TREATS.n; } },
  { key: 'sugar', group: 'For the horses', name: `${SUGAR.name}, a box`, note: `${SUGAR.n} cubes: a horse given one is your friend for a while, comes along and lets you ride`, price: SUGAR.price, give: s => { s.sugar = (s.sugar || 0) + SUGAR.n; } },
  ...Object.entries(FILMS).filter(([, f]) => f.price).map(([id, f]) => ({ key: `film.${id}`, group: 'Film', name: `${f.name}, a roll of ${EXPOSURES}`, note: f.note, price: f.price, give: s => addRoll(s, id) })),
  ...Object.entries(AMMO).map(([id, a]) => ({ key: `ammo.${id}`, group: 'For the slingshot', name: `${a.name}, ${a.n} in a pouch`, note: a.note, price: a.price, give: s => { const g = s.gear ??= freshGear(); addAmmo(g, id); g.pouch = id; } })),
  ...FIRESIDE_STORE,
  ...FUN_STORE,
  ...WATER_SNOW_STORE,
  ...WING_STORE,
  ...MAKINGS_STORE,
  ...TAPES_STORE,
  { key: 'board', group: 'For the evening', name: 'Sign and paint', note: 'A board, a post and a pot of paint: your own words, put up where you like', price: 4, icon: '🪧', give: s => { pantry(s).boards = (s.pantry.boards ?? 0) + 1; } },
];

// The counter's aisles (Finn, 2026-12-21: "categories, so it's not just like all the items at once"; then "have the aisles be
// beverages, smokes, food, coffee, and cats, and then maybe also like a fishing section"): the store opens on these, each a list
// of its own. Every `group` above is in one. Fishing's things (bait, lures and flies) come from fishing.js, which needs the map,
// so activities.js puts them in (`tackle`).
export const AISLES = [
  { name: 'Beverages', groups: ['Beer', 'Bubbly', 'Flask'] },
  { name: 'Smokes', groups: ['Cigarettes', 'Vapes', 'Pipes and cigars', 'Roll your own'] },
  { name: 'Food', groups: ['Snacks', 'Camp food', 'To make yourself'] },
  { name: 'Coffee', groups: ['Coffee'] },
  { name: 'Cats and horses', groups: ['For the cats', 'For the horses'] },
  { name: 'Fishing', groups: ['Bait', 'Lures', 'Flies'], tackle: true },
  { name: 'Kendamas', groups: ['Kendamas'], tackle: true },
  { name: 'Discs and slingshots', groups: ['Discs', 'Slingshots'], tackle: true },   // what has come over from the shops of those (freight.js): not there while there are none
  { name: 'Film and marbles', groups: ['Film', 'For the slingshot'] },
  { name: 'Round the fire', groups: ['For the evening', 'Stoves and pans', 'Lights for the camp'] },
  { name: 'Water, snow and air', groups: ['On the water', 'On the snow', 'In the air'] },
];

// What one is good for, for the counters.
export function brewerSays(id) { const K = COFFEES[BREWERS[id].makes]; return BREWERS[id].sand ? `Three small strong sips. No stove: it cooks in the hot sand of Homespoke’s desert, and nowhere else` : `Sat down with the camp stove and beans: ${K.sips} sips, ${id === 'aeropress' ? 'quick and strong' : 'slow, and it lasts the longest'}`; }   // hoisted: STORE asks as the file loads

export const pantry = state => {
  const p = state.pantry ??= {};
  p.beer ??= {}; p.smoke ??= {}; p.snack ??= {}; p.coffee ??= {}; p.meal ??= {};
  state.now ??= {};
  return p;
};
export const addTo = (state, what, id, n) => { const p = pantry(state)[what]; p[id] = (p[id] || 0) + n; };
export function addBeer(state, id, n) { state.beers = (state.beers || 0) + n; if (id !== HOUSE_BEER) addTo(state, 'beer', id, n); }
export function addSmoke(state, id, n) { state.smokes = (state.smokes || 0) + n; if (id !== HOUSE_SMOKE) addTo(state, 'smoke', id, n); }

// How many of each kind are in the bag: the named kinds, and the house kind for whatever is left over.
export function kinds(state, what) {
  const p = pantry(state);
  if (what === 'snack' || what === 'coffee') return Object.entries(p[what]).filter(([, n]) => n > 0);
  const total = (what === 'beer' ? state.beers : state.smokes) || 0, house = what === 'beer' ? HOUSE_BEER : HOUSE_SMOKE;
  let named = 0;
  const out = Object.entries(p[what]).filter(([, n]) => n > 0).map(([id, n]) => { n = Math.min(n, total - named); named += n; return [id, n]; }).filter(([, n]) => n > 0);
  if (total > named) out.unshift([house, total - named]);
  return out;
}
export const count = (state, what) => what === 'beer' ? state.beers || 0 : what === 'smoke' ? state.smokes || 0 : kinds(state, what).reduce((a, [, n]) => a + n, 0);
// The kind opened next: the one picked in the bag (state.now.want[what]) if there is one, else the first there is.
export function pick(state, what) {
  const list = kinds(state, what), want = pantry(state) && state.now.want?.[what];
  return (list.find(([id]) => id === want) ?? list.find(([id]) => !SNACKS[id]?.trip) ?? list[0])?.[0] ?? null;   // a glowcap is not eaten by mistake for lunch
}
// Takes one of a kind out of the bag (the house kind just from the total).
export function takeOne(state, what, id) {
  const p = pantry(state)[what];
  if (what === 'beer') state.beers--; else if (what === 'smoke') state.smokes--;
  if (p[id] > 0) p[id]--;
}

// Hot food keeps you going longer when it is cold out: anything cooked, half as long again (activities.js says when it is cold).
export const HOT = 1.5;
let coldOut = () => false;
export const setCold = f => { coldOut = f; };
// And a cold drink keeps you going longer when it is warm out, if it was still cold: a steel cooler strapped on (Finn, 2026-12-28, of the drawn page: "Everything in it stays cold for the ride home"). The beer
// and the drinks ride in it, not in your bags (packing.js). COLD: how much longer. Guesses.
export const COOLER = { name: 'Steel cooler', price: 20, note: 'Your drinks ride in it and take no room in the bags. On a warm day a cold one lasts half as long again' };
export const COLD = 1.5;
let warmOut = () => false, desert = () => false;
export const setWarm = f => { warmOut = f; }, setDesert = f => { desert = f; };
const cold = K => K.cup === 'iced' || K.cup === 'can';
const hot = K => !!(K.meal || K.fire || K.cook);
// A snack: open one, take a bite. A bite gives its share of the legs back (`bike.reserve`, through `legs`) and of `fed`.
export function openSnack(state) {
  if (state.bite > 0) return true;
  const id = pick(state, 'snack');
  if (!id) return false;
  takeOne(state, 'snack', id);
  state.now.snack = id; state.bite = 1;
  return true;
}
export function bite(state, n = 1) {             // n: bites' worth (a bite held at the mouth goes on)
  if (!(state.bite > 0)) return 0;
  const K = SNACKS[state.now.snack] ?? SNACKS.clif, part = Math.min(state.bite, n / K.bites), x = state.high > 0 ? 2 : 1;
  state.bite = state.bite - part < 1e-6 ? 0 : state.bite - part;
  const spoon = (K.shape === 'pot' && hasCarved(state, 'spoon') ? SPOON : 1) * (hot(K) && coldOut() ? HOT : 1);      // eaten with the spoon you carved (fireside.js)
  state.fed = Math.min(Math.max(900, K.fed * spoon, state.fed || 0), (state.fed || 0) + K.fed * part * x * spoon);
  if (K.trip) state.trip = Math.min(TRIP.most, (state.trip || 0) + TRIP.lasts * part);
  return K.legs * part * x;                               // the share of the reserve it gives back
}
// Coffee to go.
export function openCoffee(state) {
  if (state.cup > 0) return true;
  const id = pick(state, 'coffee');
  if (!id) return false;
  takeOne(state, 'coffee', id);
  state.now.coffee = id; state.cup = 1; state.now.pot = null;
  return true;
}
// Coffee drunk any other way: `secs` of it. `boost` runs down and is held to a most, so a cup on top of another may not move it; `coffeeHad` only grows, and is
// what counts a coffee as had (awards.js, skills.js).
const PLAIN = { long: 1, power: 1 };
export const COFFEE_LIFT = 0.12;
// How much more power the coffee in you is worth now.
export const coffeeLift = state => state.boost > 0 ? COFFEE_LIFT * (state.now?.lift ?? 1) : 0;
export function hadCoffee(state, secs, pot = PLAIN) {
  state.boost = Math.max(state.boost || 0, secs * pot.long);
  if (state.now && pot.long) state.now.lift = pot.power;
  state.coffeeHad = (state.coffeeHad ?? 0) + secs;
}
export function sipCoffee(state, lasts, n = 1) {
  if (!(state.cup > 0)) return false;
  const K = COFFEES[state.now.coffee] ?? COFFEES.dunkin, part = Math.min(state.cup, n / K.sips);
  state.cup = state.cup - part < 1e-6 ? 0 : state.cup - part;
  // A pot of your own has its beans and its grind in it (roasts.js); what is had last says how strong the lift is (coffeeLift).
  const B = K.brewed && state.now.pot || PLAIN; if (state.pantry?.cooler && cold(K) && warmOut()) lasts *= COLD;
  state.boost = Math.max(state.boost || 0, Math.min(lasts * 2, (state.boost || 0) + lasts * K.kick * part * B.long));
  if (B.long) state.now.lift = B.power;
  state.coffeeHad = (state.coffeeHad ?? 0) + lasts * K.kick * part;
  return true;
}

// The camp stove, sat down: a meal from the bag cooked in the pot, or a pot of beans brewed into a mug (what: a brewer, BREWERS). Each is then had in
// bites or sips like a snack or a coffee to go. '' if it can be done, or why not.
export const meals = state => Object.entries(pantry(state).meal).filter(([, n]) => n > 0);
// A recipe of foraged things (forage.js) has `needs`, looked up through `larder`, which forage.js gives.
let larder = null;
export const setLarder = l => { larder = l; };
export function canCook(state, what, { fire = false } = {}) {
  if (!(state.stove && withYou('coffee')) && !BREWERS[what]?.sand && !(fire && SNACKS[what]?.fire)) return state.stove ? 'Your stove is at your house: there was no room on the bike' : 'No camp stove: the corner store and the workshops with coffee sell one';
  if (what === 'stew') return state.bite > 0 ? `Finish the ${(SNACKS[state.now.snack] ?? SNACKS.clif).name} first` : !state.pantry?.stewpot ? 'No stew pot: the corner store sells one' : potLuck(state, larder?.edible) ? '' : 'It takes two things from the bag: fish, camp food, or what you have picked';
  const R = SNACKS[what]?.needs ?? COFFEES[what]?.needs;
  if (R && COFFEES[what]) return state.cup > 0 ? `Finish the ${(COFFEES[state.now.coffee] ?? COFFEES.dunkin).name.toLowerCase()} first` : larder.takes(state, R) ? '' : `It takes ${larder.words(R)}`;
  if (R && !(state.bite > 0)) return larder.takes(state, R) ? '' : `It takes ${larder.words(R)}`;
  if (BREWERS[what] && !hasBrewer(state, what)) return `No ${BREWERS[what].name === 'Air press' ? 'Air press' : 'Glass cone'}: the corner store and the workshops with coffee sell one`;
  if (BREWERS[what]?.sand && sandHere()) return sandHere();
  if (BREWERS[what]) return state.cup > 0 ? 'Finish the coffee you have first' : !(state.beans > 0) ? 'Out of coffee beans' : '';
  return state.bite > 0 ? `Finish the ${(SNACKS[state.now.snack] ?? SNACKS.clif).name} first` : !(pantry(state).meal[what] > 0) ? 'None of that in the bag' : '';
}
export function cook(state, what, opts) {
  if (canCook(state, what, opts)) return false;
  pantry(state);                                          // a save that has had nothing yet has no `now`
  if (what === 'stew') { for (const [box, id] of potLuck(state, larder?.edible)) box[id]--; state.now.snack = 'stew'; state.bite = 1; return true; }   // the other three bowls: stewOut
  const R = SNACKS[what]?.needs ?? COFFEES[what]?.needs;
  if (R) { larder.useUp(state, R); if (COFFEES[what]) { state.now.coffee = what; state.cup = 1; } else { state.now.snack = what; state.bite = 1; } }
  else if (BREWERS[what]) { state.now.pot = useBeans(state); state.now.coffee = BREWERS[what].makes; state.cup = 1; }
  else { pantry(state).meal[what]--; state.now.snack = what === 'fish' && state.pantry.skillet ? 'panfish' : what; state.bite = 1; }
  return true;
}
export const cookTime = what => BREWERS[what]?.time ?? SNACKS[what]?.cook ?? COFFEES[what]?.brew ?? 8;

// Rolling: a cigarette from tobacco and a paper (a tip if there is one), a joint from weed and a paper, a bowl from
// weed in the pipe, a spliff from weed and tobacco in a paper (the tobacco from the pouch, or a cigarette of yours split
// open). Returns what is missing, in words, or null when it can be done.
// A cigarette that can be split for its tobacco: a bought one (not rolled), the house kind first.
const splittable = (state, n) => kinds(state, 'smoke').find(([id, have]) => have >= n && !SMOKES[id]?.rolled && !SMOKES[id]?.pipe && !SMOKES[id]?.vape)?.[0] ?? null;
export const spliffTobacco = (state, n = 1) => pantry(state).tobacco >= n ? 'pouch' : splittable(state, n);
// What one takes in a paper of that size: grams of weed, and rolls of tobacco (or cigarettes split open).
export const weedFor = (what, size) => what === 'bowl' ? BOWL_G : what === 'rollie' || SMOKES[what]?.tobacco ? 0 : Math.round((what === 'spliff' ? SPLIFF_G : JOINT_G) * PAPERS[size].k * 100) / 100;
export const papersOf = (state, size) => pantry(state)[PAPERS[size].at] || 0;
const smallest = state => Object.keys(PAPERS).find(z => papersOf(state, z) > 0);
// Which kind of smoke (SMOKES) it comes out as. A cigarette is the same in any paper.
export function rolledAs(what, size = 'single') { return Object.keys(SMOKES).find(id => SMOKES[id].base === what && SMOKES[id].size === size) ?? what; }   // hoisted: STORE asks as the file loads
// size: which paper; left out, the smallest you have.
export function canRoll(state, what, size = smallest(state)) {
  const p = pantry(state);
  if (SMOKES[what]?.tobacco) return !p[what] ? 'No pipe: the corner store sells them' : !(p.tobacco > 0) ? 'No tobacco: a pouch at the corner store' : null;
  if (what === 'bowl' && !p.pipe) return 'No pipe: the corner store sells glass ones';
  if (what !== 'bowl' && !(size && papersOf(state, size) > 0)) return size && smallest(state) ? `None of these: the corner store sells them, ${PAPERS[size].price} caps a booklet` : 'No papers: the corner store sells them';
  if (what === 'rollie') return !(p.tobacco > 0) ? 'No tobacco: a pouch at the corner store' : null;
  const g = weedFor(what, size), n = PAPERS[size]?.tobacco;
  if (!((p.weed || 0) >= g - 1e-9)) return p.weed > 0 ? `Only ${grams(p.weed)} left: it takes ${g} g` : 'No weed: it grows wild here and there, and the hidden workshops sell it';
  return what === 'spliff' && !spliffTobacco(state, n) ? `${n > 1 ? 'Not enough tobacco' : 'No tobacco'}: a pouch, or ${n > 1 ? `${n} cigarettes` : 'a pack of cigarettes to split one open'}` : null;
}
export const rollTime = (state, what) => (what === 'joint' || what === 'spliff') && !pantry(state).grinder ? ROLL_TIME_HAND : what === 'bowl' || SMOKES[what]?.pipe ? 2 : ROLL_TIME;
export function roll(state, what, size = smallest(state)) {
  if (canRoll(state, what, size)) return false;
  const p = pantry(state);
  if (SMOKES[what]?.tobacco) { p.tobacco--; addSmoke(state, what, 1); return true; }
  if (what === 'spliff') {
    const n = PAPERS[size].tobacco, t = spliffTobacco(state, n);
    if (t === 'pouch') p.tobacco -= n; else for (let i = 0; i < n; i++) takeOne(state, 'smoke', t);
  }
  if (what === 'rollie') p.tobacco--; else p.weed = Math.max(0, p.weed - weedFor(what, size));
  if (what !== 'bowl') { p[PAPERS[size].at]--; if (p.tips > 0) p.tips--; }
  addSmoke(state, rolledAs(what, size), 1);
  return true;
}
export const grams = g => `${Math.round(g * 100) / 100} g`;

// Seconds of riding go by: high and fed wear off (economy.js wearOff does the beer and cigarettes).
export function wearOffMore(state, dt) {
  state.high = Math.max(0, (state.high || 0) - dt);
  state.fed = Math.max(0, (state.fed || 0) - dt);
}

// Every kind there is as a small number (1 up; 0 is nothing), for a friend's page (net.js).
// Added after pages were already talking to each other: numbered last, so an older page still sees every older kind right. New ones go on the end of this line.
const LATER = ['pilsner', 'radler', 'wheat', 'sour', 'nobeer', 'nolabel', 'farmhouse', 'mild', 'smoked', 'barley', 'harvest', 'flask', 'cigar', 'cob', 'briar', 'sachet', 'cornpale', 'corn', 'cornblack', 'mine', 'soup', 'sandpot', 'loons', 'quarry', 'tuesdays', 'geese', 'lanterns', 'herons', 'postmarks'];
const KINDS = [['beer', BEERS], ['smoke', SMOKES], ['snack', SNACKS], ['coffee', COFFEES]].flatMap(([what, list]) => Object.keys(list).map(id => ({ what, id }))).sort((a, b) => LATER.indexOf(a.id) - LATER.indexOf(b.id));
export const kindNumber = (what, id) => KINDS.findIndex(q => q.what === (what === 'joint' ? 'smoke' : what) && q.id === id) + 1;
export const kindAt = n => KINDS[n - 1] ?? null;
