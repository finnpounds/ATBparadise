// Foraging: what grows by the trails that can be picked, where and when, and what is made of it. No rendering (foraging.js draws and picks).
// (Finn, 2026-12-24: "Maybe there were like mushrooms you could forage ... a nice deep dive into various little types of plants and like, you
// know, foraging, berries, mushrooms, fun stuff like that. Just like build that out completely in a delightful way".)
//
// A patch is a handful or more of one kind a step or two off a trail. It stays what it is through the year and has something on it in its own
// months. Each handful picked strips one plant (or, of a tree, a share of it), and the patch comes back once you have ridden REGROW metres.
// What can be eaten as it is goes in with the snacks (pantry.snack); what wants cooking goes in pantry.forage. Both travel with the rider;
// which patches were picked is the map's own (state.picked, by place, so that a patch laid later moves none of them).
//
// Months are counted from 1 March (0) as in seasons.js: 3 is June, 6 September, 9 December. Seasons, sizes and places are the real ones as
// far as a game goes; the handfuls, legs, distances and pay are guesses.
import * as world from './world.js';
import { LOW, TREES, FLOWERS, countryAt, treeOf, plantOf, BUSH } from './flora.js';
import { openGround } from './clearance.js';
import { SNACKS, COFFEES, pantry, addTo, setLarder } from './snacks.js';

export const REGROW = 6000, MOST = 20, REACH_FOOT = 1.7, REACH_BIKE = 3.6;   // metres ridden; the most of one kind carried; how near you have to be

// A mushroom or a green that grows nowhere else in the game: described as flora.js describes its plants.
const M = (name, latin, cap, n, r, h, c, seen, note, more = {}) => ({ name, latin, shape: ['toadstools', { n, r, h, cap, ...(more.shape ?? {}) }], note, c, fixed: true, seen, stem: more.stem ?? 0xeee4d0, ...(more.spot && { spot: more.spot }) });
export const WILD = {
  chanterelle: M('Golden chanterelle', 'Cantharellus', 'funnel', 6, 0.07, 0.1, [0xf2ab26, 0xeba01e], [3.6, 7], 'Egg-yolk gold, blunt folds that run down the stem, a smell of apricots.', { stem: 0xf0b848 }),
  morel: M('Morel', 'Morchella', 'comb', 4, 0.06, 0.17, [0x9a7648, 0xb08a58], [0.9, 2.6], 'A sponge on a stalk, in apple-blossom time, by a dead elm. Hollow all the way down.', { stem: 0xeadfc6 }),
  bolete: M('Porcini', 'Boletus edulis', 'bun', 3, 0.12, 0.17, [0x8a5328, 0x9a6232], [4.6, 7.8], 'A bread roll on a fat white leg, sponge underneath instead of gills.', { stem: 0xeee2c8, spot: 0xe8dca8 }),
  trumpet: M('Black trumpet', 'Craterellus cornucopioides', 'funnel', 9, 0.05, 0.1, [0x3a3230, 0x4a403c], [4, 7.6], 'Little black holes in the moss. You see none, then one, then forty.', { stem: 0x5a504c }),
  hen: M('Hen of the woods', 'Grifola frondosa', 'fan', 2, 0.24, 0.24, [0x8f7a62, 0x9e8a70], [5.8, 8.2], 'Maitake: a grey ruffled hen, sat at the foot of the same old oak each fall.', { stem: 0xf0e8d8 }),
  chicken: M('Chicken of the woods', 'Laetiporus sulphureus', 'fan', 2, 0.24, 0.26, [0xf08a28, 0xf29a34], [3, 7.4], 'Orange shelves with a yellow edge. You can see it from the saddle at twenty miles an hour.', { stem: 0xf4cc50 }),
  oyster: M('Oyster mushroom', 'Pleurotus ostreatus', 'fan', 3, 0.15, 0.2, [0xcfc6ba, 0xbdb4aa], [6.4, 14.6], 'Grey fans on dead wood, all through the cold. Smells very faintly of anise.', { stem: 0xf4f0e8 }),
  lionsmane: M('Lion\'s mane', 'Hericium erinaceus', 'brain', 2, 0.14, 0.24, [0xf6f1e6, 0xefe8da], [5, 8.4], 'A white pompom of icicles on a wounded beech. Tastes like crab, honestly.'),
  puffball: M('Giant puffball', 'Calvatia gigantea', 'brain', 3, 0.17, 0.27, [0xf8f5ec], [5, 7.6], 'Somebody has left a volleyball in the field. White all through, or leave it.'),
  matsutake: M('Matsutake', 'Tricholoma', 'bun', 4, 0.09, 0.13, [0xc8a47a, 0xb89068], [6, 8.4], 'Pushing up the pine needles. Smells of cinnamon and old socks, and costs more than the bike.', { stem: 0xf0e6d4 }),
  velvetfoot: M('Velvet foot', 'Flammulina velutipes', 'dome', 9, 0.045, 0.09, [0xe08a28, 0xd67c20], [8, 13], 'Orange buttons on brown velvet legs, out in January with snow on their hats.', { stem: 0x5a3a24 }),
  hedgehogm: M('Hedgehog mushroom', 'Hydnum repandum', 'dome', 5, 0.08, 0.08, [0xecc490, 0xe4b880], [5, 8.8], 'Turn it over: teeth, not gills. Nothing nasty looks like it.', { stem: 0xf4ead8 }),
  hericot: M('Shaggy mane', 'Coprinus comatus', 'cone', 5, 0.05, 0.2, [0xf4efe4, 0xe8dfcc], [6, 8.4], 'Tall white wigs along the gravel. Eat them today: by tonight they are ink.'),
  woodear: M('Pepeiao', 'Auricularia cornea', 'fan', 3, 0.12, 0.17, [0x7a4c3c, 0x8a5a48], [-12, 24], 'Ears, on a log, listening. Crisp in soup.', { stem: 0x5a4636 }),
  truffle: M('Summer truffle', 'Tuber aestivum', 'brain', 4, 0.045, 0.05, [0x2e2622, 0x3a302a], [3, 6.6], 'A black lump under the oaks, where the ground has cracked. Follow your nose, or a dog.'),
  fiddlehead: M('Ostrich fern fiddleheads', 'Matteuccia struthiopteris', 'pipe', 9, 0.03, 0.15, [0x5f9a3c, 0x6aa646], [0.8, 2.2], 'The scroll at the top of a violin, eight days a year.', { stem: 0x5a9038 }),
  chestnuts: M('Sweet chestnuts', 'Castanea', 'brain', 9, 0.035, 0.045, [0x7a4020, 0xa8b048, 0x8a4a26], [6.6, 8.6], 'Shining in split green hedgehogs, all under the one tree. Tread the burr open with your shoe.'),
  walnuts: M('Black walnuts', 'Juglans nigra', 'brain', 8, 0.045, 0.055, [0x7a8a38, 0x4a3a24], [6.4, 8.8], 'Green tennis balls that stain your hands until Thanksgiving.'),
  hickorynuts: M('Shagbark hickory nuts', 'Carya ovata', 'brain', 9, 0.032, 0.04, [0xb09468, 0x5a4630], [6.4, 8.8], 'Pecan\'s country cousin, and it takes a hammer to hear about it.'),
  pinenuts: M('Pine nuts', 'Pinus', 'cone', 6, 0.06, 0.09, [0x8a5c34, 0x9a6a3e], [5.6, 9], 'Shake a cone and out they come, one splinter at a time.', { stem: 0x6a4628 }),
  coconuts: M('Coconuts, come down by themselves', 'Cocos nucifera', 'brain', 3, 0.1, 0.17, [0x7a5a34, 0x8a9a4a], [-12, 24], 'Already on the ground, which is the right place to meet one.'),
  mangoes: M('Windfall mangoes', 'Mangifera indica', 'brain', 6, 0.06, 0.09, [0xe8a030, 0xd8602c, 0x9ab040], [2, 6.6], 'The whole trail smells of them. Lean over when you bite.'),
  guava: { name: 'Strawberry guava', latin: 'Psidium cattleyanum', shape: ['small', { h: 2.3, r: 0.85, n: 5, stems: 4, dots: 18, big: 1.6 }], note: 'Waiawī. Far too much of it, so you are helping.', c: [0x3f7a38, 0x4a8640], ever: true, w: 0xa87a5c, fr: [0xc02a34, 0xe0b040], fm: [3, 9] },
  apple: { name: 'Wild apple', latin: 'Malus', shape: ['small', { h: 2.7, r: 1.05, n: 6, stems: 2, dots: 22, big: 1.7 }], note: 'Somebody\'s core, thrown from a wagon in 1890. Never the same apple twice.', c: [0x5f9040, 0x6a9a4a], a: [0xd0b048, 0xb8923c], w: 0x7a6a58, fl: [0xf8e8ec, 0xf6d4dc], ft: [1.6, 2.5], fr: [0xd03026, 0xe0b83a, 0xc8482c], fm: [5.6, 8.6] },
  pear: { name: 'Wild pear', latin: 'Pyrus', shape: ['small', { h: 2.8, r: 0.9, n: 6, stems: 1, dots: 18, big: 1.6 }], note: 'Hard as a hub, then one day in October, not.', c: [0x5a8a3e, 0x659648], a: [0xd86a30, 0xb84a34], w: 0x6a5c4e, fl: [0xf8f8f4], ft: [1.2, 2.1], fr: [0xc8b048, 0xb89a3c], fm: [5.6, 8.4] },
  nettle: { name: 'Stinging nettle', latin: 'Urtica dioica', shape: ['stalks', { n: 8, h: 0.55, leaf: 6, head: null, hs: 0, wide: 1.6 }], note: 'Gloves on, tops only. A minute in the pot and it forgets it was ever angry.', c: [0x4c8a3c, 0x569446], die: true },
  watercress: { name: 'Watercress', latin: 'Nasturtium officinale', shape: ['clover', { n: 16, r: 0.42, h: 0.13, dots: 0 }], note: 'Pepper, growing in cold clean water.', c: [0x3f8a3a, 0x4c9a46], ever: true },
  minto: { name: 'Wild mint', latin: 'Mentha', shape: ['tufts', { n: 9, h: 0.36, r: 0.36 }], note: 'You stand in it before you see it.', c: [0x5a9a4c, 0x64a456], die: true, fl: [0xb8a0d8], ft: [4, 6.4] },
  fennelwild: { name: 'Wild fennel', latin: 'Foeniculum vulgare', shape: LOW.fennel.shape, note: 'Licorice and dust, all down the white roads.', c: LOW.fennel.c, a: LOW.fennel.a, w: LOW.fennel.w, fl: LOW.fennel.fl, ft: LOW.fennel.ft, die: LOW.fennel.die, keep: LOW.fennel.keep },
};
const plant = id => WILD[id] ?? LOW[id];

// What can be picked: one (what a handful is called in the bag), plant (a name in WILD or LOW, its own if not said), when (its fruit's or its own
// months unless said), n (plants, so handfuls, in a patch), eat (as a snack: bites, legs, fed, colour), tags for the recipes, by: 'tree' at the
// foot of a trunk, 'wet' by water, else open ground.
const F = (one, tags, more = {}) => ({ one, tags: tags.split(' '), ...more });
const eat = (color, legs = 0.16, fed = 120, bites = 3) => ({ color, legs, fed, bites });
export const EDIBLE = {
  blueberry: F('Wild blueberries', 'berry blue', { n: 5, eat: eat(0x4a5fae, 0.2, 150) }),
  highbush: F('Highbush blueberries', 'berry blue', { n: 3, by: 'wet', eat: eat(0x4a62b0, 0.2, 150) }),
  huckleberry: F('Huckleberries', 'berry blue', { n: 4, eat: eat(0x2a2c48, 0.2, 150) }),
  everhuckleberry: F('Evergreen huckleberries', 'berry blue', { n: 3, eat: eat(0x1c1c2c, 0.2, 150) }),
  bilberry: F('Bilberries', 'berry blue', { n: 5, eat: eat(0x34386c, 0.2, 150) }),
  raspberry: F('Wild raspberries', 'berry bramble', { n: 4, eat: eat(0xd22a48, 0.2, 140) }),
  blackberry: F('Blackberries', 'berry bramble', { n: 4, eat: eat(0x2a1c34, 0.2, 150) }),
  thimbleberry: F('Thimbleberries', 'berry bramble', { n: 4, eat: eat(0xd62c36, 0.18, 120) }),
  salmonberry: F('Salmonberries', 'berry bramble', { n: 4, eat: eat(0xf08a2e, 0.15, 100) }),
  akala: F('ʻĀkala berries', 'berry bramble', { n: 4, eat: eat(0xb01c3c, 0.2, 140) }),
  ohelo: F('ʻŌhelo berries', 'berry', { n: 4, eat: eat(0xd8432c, 0.16, 120) }),
  wildstrawberry: F('Wild strawberries', 'berry', { n: 6, eat: eat(0xd9202a, 0.18, 110) }),
  cloudberry: F('Cloudberries', 'berry', { n: 5, by: 'wet', eat: eat(0xf0a030, 0.22, 160) }),
  serviceberry: F('Juneberries', 'berry blue', { n: 2, eat: eat(0x4a2c5a, 0.2, 150) }),
  currant: F('Golden currants', 'berry', { n: 3, eat: eat(0xd88a2a, 0.16, 120) }),
  salal: F('Salal berries', 'berry blue', { n: 3, eat: eat(0x3a2c4a, 0.16, 130) }),
  beachplum: F('Beach plums', 'berry sour', { n: 3, eat: eat(0x5a3468, 0.15, 110) }),
  strawberrytree: F('Corbezzoli', 'berry', { n: 2, eat: eat(0xe0451e, 0.15, 110) }),
  crowberry: F('Crowberries', 'berry', { n: 4, eat: eat(0x1a1a22, 0.12, 80) }),
  lingonberry: F('Lingonberries', 'sour', { n: 5 }), cranberry: F('Cranberries', 'sour', { n: 5, by: 'wet' }),
  elderberry: F('Elderberries', 'sour', { n: 2 }), myrtle: F('Myrtle berries', 'spice', { n: 3 }), juniperbush: F('Juniper berries', 'spice', { n: 3 }),
  beachrose: F('Rose hips', 'hip tea', { n: 3 }), hawthornbush: F('Dog rose hips', 'hip tea', { n: 3 }), sumac: F('Sumac torches', 'ade', { n: 2 }),
  wintergreen: F('Wintergreen', 'tea', { n: 6, when: [5, 14.5], eat: eat(0xd8302a, 0.06, 40, 2) }), minto: F('Wild mint', 'tea herb', { n: 4, by: 'wet', when: [1.6, 7.4] }), teabush: F('Tea, two leaves and a bud', 'tea', { n: 4, when: [1, 7] }),
  thyme: F('Wild thyme', 'herb', { n: 4 , when: [1.5, 8] }), rosemary: F('Rosemary', 'herb', { n: 3, when: [-12, 24] }), fennelwild: F('Wild fennel', 'herb', { n: 3, when: [2, 8] }),
  ramps: F('Ramps', 'onion green', { n: 6, when: [0.6, 2.6] }), wildgarlic: F('Wild garlic', 'onion green', { n: 6, when: [0.4, 2.8] }), nettle: F('Nettle tops', 'green', { n: 4, when: [0.6, 3.4] }),
  watercress: F('Watercress', 'green', { n: 4, by: 'wet', when: [0.4, 9] }), fiddlehead: F('Fiddleheads', 'green', { n: 4, by: 'wet' }), zenmai: F('Zenmai fiddleheads', 'green', { n: 4, plant: 'fiddlehead' }),
  chanterelle: F('Chanterelles', 'mushroom', { n: 4 }), morel: F('Morels', 'mushroom', { n: 4 }), bolete: F('Porcini', 'mushroom', { n: 3, by: 'tree' }), trumpet: F('Black trumpets', 'mushroom', { n: 4 }), hen: F('Hen of the woods', 'mushroom', { n: 2, by: 'tree' }),
  chicken: F('Chicken of the woods', 'mushroom', { n: 2, by: 'tree' }), oyster: F('Oyster mushrooms', 'mushroom', { n: 3, by: 'tree' }), lionsmane: F('Lion\'s mane', 'mushroom', { n: 2, by: 'tree' }), puffball: F('Giant puffball', 'mushroom', { n: 1 }),
  matsutake: F('Matsutake', 'mushroom', { n: 3, by: 'tree' }), velvetfoot: F('Velvet foot', 'mushroom', { n: 4, by: 'tree' }), hedgehogm: F('Hedgehog mushrooms', 'mushroom', { n: 4 }), hericot: F('Shaggy manes', 'mushroom', { n: 4 }),
  woodear: F('Pepeiao', 'mushroom', { n: 3, by: 'tree' }), truffle: F('Summer truffle', 'truffle', { n: 1, by: 'tree' }),
  hazelnut: F('Hazelnuts', 'nut', { n: 3, eat: eat(0xb08a50, 0.22, 240) }), hazelwood: F('Hazelnuts', 'nut', { n: 3, as: 'hazelnut' }), chestnuts: F('Chestnuts', 'chestnut', { n: 3, by: 'tree' }), walnuts: F('Black walnuts', 'nut', { n: 3, by: 'tree', eat: eat(0x8a6a44, 0.22, 260) }),
  hickorynuts: F('Hickory nuts', 'nut', { n: 3, by: 'tree', eat: eat(0xc0a070, 0.22, 260) }), pinenuts: F('Pine nuts', 'nut', { n: 3, by: 'tree', eat: eat(0xeee0c0, 0.2, 220) }),
  apple: F('Wild apples', 'apple', { n: 4, one1: true, eat: eat(0xd03026, 0.22, 160) }), pear: F('Wild pears', 'apple', { n: 4, one1: true, eat: eat(0xc8b048, 0.22, 160) }), wildplum: F('Wild plums', 'berry', { n: 3, one1: true, eat: eat(0xb8344c, 0.18, 130) }),
  fig: F('Wild figs', 'fig', { n: 3, one1: true, eat: eat(0x5a3a5c, 0.25, 180) }), pricklypear: F('Prickly pears', 'cactus', { n: 3, eat: eat(0xc02a5c, 0.2, 140) }), guava: F('Strawberry guavas', 'tropic', { n: 4, one1: true, eat: eat(0xc02a34, 0.22, 150) }),
  mangoes: F('Mangoes', 'tropic', { n: 3, by: 'tree', eat: eat(0xe8a030, 0.28, 200) }), coconuts: F('Coconut', 'tropic', { n: 2, by: 'tree', eat: eat(0xf6f2e8, 0.28, 240) }), banana: F('Apple bananas', 'tropic', { n: 3, one1: true, when: [-12, 24], eat: eat(0xf2d544, 0.25, 170) }),
};
for (const [id, E] of Object.entries(EDIBLE)) { E.id = E.as ?? id; E.plant ??= id; E.when ??= plant(E.plant).seen ?? plant(E.plant).fm; E.name = plant(E.plant).name; }
export const plantFor = id => plant(EDIBLE[id].plant);
for (const [id, E] of Object.entries(EDIBLE)) if (E.eat && !E.as) SNACKS[id] = { name: E.one, shape: 'handful', wrap: E.eat.color, price: 0, wild: true, ...E.eat, ...SNACKS[id], foraged: true };   // an apple is snacks.js's own, whole, in four bites

// What there is to pick in each country (flora.js), twice for what is common.
const NE = 'blueberry blueberry huckleberry raspberry blackberry blackberry wintergreen hazelnut hickorynuts apple morel chanterelle chanterelle trumpet bolete hen chicken oyster lionsmane velvetfoot ramps fiddlehead highbush hedgehogm sumac elderberry hericot nettle watercress';
const HERE = {
  newengland: NE, barrens: 'blueberry blueberry huckleberry blackberry beachplum beachplum beachrose beachrose cranberry wintergreen apple wildstrawberry bolete chanterelle oyster velvetfoot hericot fiddlehead fiddlehead ramps nettle minto', sprucewoods: 'blueberry lingonberry wintergreen wildstrawberry raspberry chanterelle chanterelle trumpet hedgehogm bolete oyster velvetfoot lionsmane ramps fiddlehead watercress',
  swamp: 'highbush highbush cranberry fiddlehead watercress minto elderberry oyster velvetfoot', midwest: 'raspberry raspberry blackberry wildstrawberry morel morel morel ramps ramps hen chicken walnuts hickorynuts hazelnut apple wildplum elderberry puffball oyster velvetfoot nettle watercress minto', prairie: 'wildstrawberry wildplum puffball blackberry hazelnut sumac morel hericot apple',
  rockies: 'raspberry thimbleberry serviceberry serviceberry currant wildstrawberry hawthornbush morel bolete chanterelle oyster velvetfoot juniperbush pinenuts watercress minto hericot', alps: 'bilberry bilberry lingonberry raspberry wildstrawberry elderberry hawthornbush chanterelle bolete bolete hedgehogm wildgarlic velvetfoot oyster juniperbush watercress nettle hazelwood', larches: 'bilberry lingonberry bolete chanterelle wildstrawberry velvetfoot juniperbush', high: 'lingonberry crowberry bilberry thyme juniperbush', snowline: 'lingonberry crowberry ohelo',
  japan: 'zenmai zenmai matsutake matsutake chestnuts velvetfoot velvetfoot oyster hericot chanterelle nettle watercress minto wildstrawberry teabush', birches: 'bolete chanterelle zenmai wildstrawberry velvetfoot oyster raspberry', sugi: 'zenmai watercress velvetfoot oyster chicken hen teabush', tea: 'teabush teabush teabush chestnuts zenmai minto velvetfoot',
  redwoods: 'everhuckleberry everhuckleberry thimbleberry thimbleberry salmonberry salmonberry salal blackberry chanterelle chanterelle trumpet hedgehogm oyster lionsmane velvetfoot nettle watercress matsutake', hills: 'blackberry blackberry elderberry chanterelle oyster fennelwild hericot apple puffball nettle hazelwood', bluff: 'wildstrawberry blackberry salal beachrose fennelwild hericot',
  desert: 'pricklypear pricklypear pinenuts pinenuts juniperbush currant puffball', wash: 'serviceberry currant pricklypear hericot minto watercress', oasis: 'watercress minto fig pricklypear currant',
  tuscany: 'fig fig blackberry rosemary rosemary thyme fennelwild fennelwild strawberrytree truffle truffle chestnuts bolete chanterelle myrtle elderberry hawthornbush oyster pear', groves: 'fig rosemary fennelwild thyme pear blackberry hawthornbush', pineta: 'pinenuts pinenuts myrtle strawberrytree rosemary blackberry bolete',
  moor: 'bilberry bilberry crowberry cloudberry thyme juniperbush hawthornbush blackberry puffball', pinewood: 'bilberry bilberry lingonberry raspberry chanterelle chanterelle bolete hedgehogm wildgarlic hazelwood nettle hawthornbush oyster velvetfoot', machair: 'thyme wildstrawberry hawthornbush crowberry puffball',
  slabs: 'pricklypear pricklypear pricklypear pinenuts juniperbush currant minto',
  sierra: 'pinenuts pinenuts thimbleberry thimbleberry currant bilberry wildstrawberry serviceberry bolete chanterelle morel chicken velvetfoot juniperbush watercress minto', treeline: 'bilberry lingonberry crowberry thyme juniperbush pinenuts', bog: 'cranberry cranberry cranberry highbush highbush cloudberry minto velvetfoot blueberry', deepwood: 'matsutake chanterelle trumpet hen lionsmane velvetfoot velvetfoot oyster zenmai wildstrawberry chestnuts wildgarlic nettle watercress apple',
  tropics: 'guava guava mangoes mangoes banana banana coconuts woodear woodear', rainforest: 'akala akala guava woodear woodear banana ohelo', lee: 'mangoes coconuts coconuts pricklypear guava', cinder: 'ohelo ohelo ohelo akala',
};
for (const k in HERE) HERE[k] = HERE[k].split(' ');
export const HERE_TO_PICK = HERE;

export const PATCHES = [];                                  // { id, x, z, key, plants: [[x, z, size]], at (its middle), said }
const CELL = 24, cells = new Map(), hash = (x, z) => { const s = Math.sin(x * 91.7 + z * 47.3) * 24634.6345; return s - Math.floor(s); };
const cellKey = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);
const within = (x, z, r) => { const out = []; for (let i = -Math.ceil(r / CELL); i <= Math.ceil(r / CELL); i++) for (let j = -Math.ceil(r / CELL); j <= Math.ceil(r / CELL); j++) for (const p of cells.get(cellKey(x + i * CELL, z + j * CELL)) ?? []) if (Math.hypot(p.x - x, p.z - z) < r) out.push(p); return out; };
export const patchesNear = (x, z, r) => within(x, z, r);

// A patch of `id` round a spot. Anybody may ask for one where a story wants it (`always`: it has something on it whatever the month); it comes
// up on open ground at the spot itself, so give one that is clear for a couple of metres round. Returns the patch; `leftAt(state, patch)` says what is on it.
export function placePatch(id, x, z, { always = false, size = 1, name } = {}) {
  const E = EDIBLE[id], S = plant(E.plant), wide = S.shape[1].w ?? S.shape[1].r ?? 0.4, plants = [];
  if (E.one1) plants.push([x, z, size]);
  else for (let i = 0; i < E.n; i++) { const a = hash(x, z) * 6.28 + i * 2.4, r = i ? (0.42 + Math.min(0.55, wide * 0.6)) * Math.sqrt(i) : 0; plants.push([+(x + Math.sin(a) * r).toFixed(2), +(z + Math.cos(a) * r).toFixed(2), size * (0.85 + 0.3 * hash(z + i, x))]); }
  const p = { id, x, z, key: `${Math.round(x)},${Math.round(z)}`, plants, always, ...(name && { name }) };
  PATCHES.push(p);
  const k = cellKey(x, z); (cells.get(k) ?? cells.set(k, []).get(k)).push(p);
  return p;
}

// Laid once everything else is, by place and with no dice: every 55 m or so of trail one side or the other gets one, a step off the edge.
const EVERY = 55, APART = 38;
export function layForage() {
  const trees = new Map(), tk = (x, z) => Math.floor(x / 8) * 100003 + Math.floor(z / 8);
  for (const t of world.TREES) (trees.get(tk(t[0], t[1])) ?? trees.set(tk(t[0], t[1]), []).get(tk(t[0], t[1]))).push(t);
  const nearTrees = (x, z) => { const out = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) out.push(...(trees.get(tk(x + i * 8, z + j * 8)) ?? [])); return out; };
  const open = openGround(3.5), town = [...world.WORKSHOPS.map(w => [w.x, w.z, 18]), [world.SPAWN.x, world.SPAWN.z, 14], ...world.LEFT_BARE];
  const clear = (x, z, r) => { if (town.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) || !open(x, z)) return false; for (let i = 0; i < 8; i++) { const a = i * 0.785, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (world.surfaceAt(u, v) !== 'grass' || world.underFloor(u, v)) return false; } return world.surfaceAt(x, z) === 'grass' && world.capAt(x, z) < 0.05 && !world.blocked(x, z) && !world.underFloor(x, z); };
  const level = (x, z) => Math.abs(world.height(x + 1, z) - world.height(x - 1, z)) + Math.abs(world.height(x, z + 1) - world.height(x, z - 1)) < 2.4;
  const wet = (x, z) => [[6, 0], [-6, 0], [0, 6], [0, -6], [4, 4], [-4, 4], [4, -4], [-4, -4]].some(([i, j]) => ['water', 'ice', 'mud'].includes(world.surfaceAt(x + i, z + j)));
  for (const path of world.PATHS) {
    let run = EVERY * hash(path.pts[0], path.pts[1]);
    for (let i = 0; i + 3 < path.pts.length; i += 2) {
      const [ax, az, bx, bz] = [path.pts[i], path.pts[i + 1], path.pts[i + 2], path.pts[i + 3]], L = Math.hypot(bx - ax, bz - az);
      if (!L) continue;
      for (; run < L; run += EVERY) {
        const mx = ax + (bx - ax) * run / L, mz = az + (bz - az) * run / L, h = hash(mx, mz), first = h < 0.5 ? 1 : -1, nx = -(bz - az) / L, nz = (bx - ax) / L;
        if (within(mx, mz, APART).length) continue;
        for (const [s, out] of [[first, 2.4], [-first, 2.4], [first, 3.6], [-first, 3.6]]) {
          let x = +(mx + nx * s * (path.half + out)).toFixed(1), z = +(mz + nz * s * (path.half + out)).toFixed(1);
          if (!clear(x, z, 1.3) || !level(x, z)) continue;
          const isWet = wet(x, z), list = HERE[countryAt(x, z)].filter(id => EDIBLE[id].by !== 'wet' || isWet);
          const id = list[Math.floor(hash(z, x) * list.length)];
          if (EDIBLE[id].by === 'tree') {                             // at the foot of a tree, if there is one by
            const t = nearTrees(x, z).map(t => [Math.hypot(t[0] - x, t[1] - z), t]).filter(([d]) => d < 6).sort((a, b) => a[0] - b[0])[0]?.[1];
            if (!t) continue;
            const d = Math.hypot(mx - t[0], mz - t[1]) || 1, q = 1.15, u = +(t[0] + (mx - t[0]) / d * q).toFixed(1), v = +(t[1] + (mz - t[1]) / d * q).toFixed(1);
            if (!clear(u, v, 0.7)) continue;
            x = u; z = v;
          }
          placePatch(id, x, z);
          break;
        }
      }
      run -= L;
    }
  }
  return PATCHES.length;
}

// ---- Picking ----
const inMonths = (t, m) => [t - 12, t, t + 12].some(v => v >= m[0] && v < m[1]);
export const inSeason = (p, t) => p.always || inMonths(t, EDIBLE[p.id].when);
const takenAt = (state, p) => { const e = state.picked?.[p.key]; return e && (state.odo ?? 0) - e[1] < REGROW && (state.odo ?? 0) >= e[1] ? e[0] : 0; };
export const leftAt = (state, p) => Math.max(0, EDIBLE[p.id].n - takenAt(state, p));
const keep = id => EDIBLE[id].as ?? id;
export const have = (state, id) => (EDIBLE[id]?.eat ? pantry(state).snack[id] : (pantry(state).forage ??= {})[id]) || 0;
const put = (state, id, n) => { if (EDIBLE[id].eat) addTo(state, 'snack', id, n); else { const f = pantry(state).forage ??= {}; f[id] = (f[id] || 0) + n; } };
// One handful from a patch. { id, name, left, have, first (never picked before), full }, or null with nothing to pick.
export function pickFrom(state, p, t) {
  const left = leftAt(state, p), id = keep(p.id), E = EDIBLE[id];
  if (!left || !inSeason(p, t)) return null;
  if (have(state, id) >= MOST) return { id, name: E.one, left, have: MOST, full: true };
  (state.picked ??= {})[p.key] = [EDIBLE[p.id].n - left + 1, Math.round(state.odo ?? 0)];
  put(state, id, 1);
  const got = state.foraged ??= {}, first = !got[id];
  got[id] = (got[id] || 0) + 1;
  return { id, name: E.one, left: left - 1, have: have(state, id), first };
}

// ---- What is made of it ----
// Meals cooked on the stove, or over any fire going (fire). needs: [what, how many handfuls], what being a tag above, one kind, or a camp food out
// of the bag ('meal.ramen'). They are had like any meal, and are not in the bag till they are made.
const R = (name, needs, cook, more) => ({ name, needs, cook, bites: 6, price: 0, meal: true, wild: true, shape: 'pot', wrap: 0x9aa0a6, ...more });
export const RECIPES = {
  pancakes: R('Wild blueberry pancakes', [['blue', 2]], 10, { legs: 0.6, fed: 780, color: 0xd9a35c, say: 'Purple in the middle. The first one goes to the stove, as always.' }),
  berryoats: R('Oatmeal with a handful of berries', [['berry', 1], ['meal.oats', 1]], 6, { legs: 0.6, fed: 720, color: 0xb58aa0, say: 'The oatmeal has never looked so good.' }),
  crumble: R('Bramble crumble', [['bramble', 2], ['nut', 1]], 12, { legs: 0.65, fed: 840, color: 0x7a2444, say: 'Nuts on top, burnt a little at one edge.' }),
  jam: R('Sour berry jam on bread', [['sour', 2]], 10, { legs: 0.5, fed: 660, color: 0xa81c30, say: 'It sets on the walk home.' }),
  bakedapple: R('Baked apples', [['apple', 2]], 10, { fire: true, legs: 0.55, fed: 660, color: 0xb0602c, say: 'In the coals until the skin gives up.' }),
  roastchestnuts: R('Roast chestnuts', [['chestnut', 2]], 10, { fire: true, legs: 0.55, fed: 720, color: 0x8a4a26, shape: 'bag', wrap: 0xd9c7a0, say: 'Cut a cross in each first, or they go off like caps.' }),
  toast: R('Mushrooms on toast', [['mushroom', 2]], 8, { legs: 0.55, fed: 720, color: 0x9a7448, say: 'Butter, salt, and nobody talking.' }),
  chanterelleeggs: R('Chanterelles and eggs', [['chanterelle', 2], ['onion', 1]], 8, { legs: 0.65, fed: 840, color: 0xf0b840, say: 'Two yellows. It tastes of apricots and October.' }),
  morelcream: R('Morels in cream', [['morel', 2]], 8, { legs: 0.7, fed: 900, color: 0xd9c49a, say: 'People have moved house for this.' }),
  risotto: R('Porcini risotto', [['bolete', 2], ['herb', 1]], 14, { legs: 0.75, fed: 900, color: 0xd9bd8a, say: 'Stir. Keep stirring. No, still stirring.' }),
  truffleeggs: R('Truffle shaved over eggs', [['truffle', 1]], 6, { legs: 0.7, fed: 900, color: 0xf0d060, say: 'You could have bought a wheelset.' }),
  matsutakerice: R('Matsutake rice', [['matsutake', 2]], 14, { legs: 0.7, fed: 900, color: 0xe6d8b4, say: 'Lift the lid and the whole hillside comes out.' }),
  forestramen: R('Brick Ramen, forest style', [['mushroom', 1], ['meal.ramen', 1], ['green', 1]], 8, { legs: 0.7, fed: 840, color: 0xc89a4c, say: 'The best thing that has ever happened to that packet.' }),
  nettlesoup: R('Nettle soup', [['nettle', 2]], 8, { legs: 0.5, fed: 660, color: 0x4f8a3a, say: 'Greener than anything has a right to be.' }),
  greens: R('Spring greens in butter', [['green', 2]], 6, { legs: 0.45, fed: 600, color: 0x6aa646, say: 'They squeak. That is how you know.' }),
  trout: R('Your fish, stuffed with wild greens', [['meal.fish', 1], ['green herb', 1]], 12, { fire: true, legs: 0.75, fed: 900, color: 0xd9a066, say: 'Caught it, picked it, cooked it, all before dark.' }),
  figs: R('Hot figs and pine nuts', [['fig', 1], ['nut', 1]], 6, { fire: true, legs: 0.6, fed: 720, color: 0x7a3a5c, say: 'Split, so they jam themselves.' }),
  luau: R('Fried fruit, beach style', [['tropic', 2]], 8, { legs: 0.6, fed: 720, color: 0xe8b04a, say: 'Sticky to the elbows.' }),
};
// And what is brewed: into the mug, drunk like a coffee.
const T = (name, needs, sips, kick, band, say) => ({ name, needs, sips, kick, cup: 'mug', color: 0xe8e2d4, band, price: 0, brewed: true, brew: 8, say });
export const TEAS = {
  wildtea: T('Wintergreen and rose hip tea', [['wintergreen', 1], ['hip', 1]], 6, 0.9, 0xb0402c, 'Pink, sharp, and warm to the toes.'),
  hiptea: T('Rose hip tea', [['hip', 1]], 6, 0.7, 0xc8502c, 'More vitamin C than the rider who sold you the bike.'),
  hilltea: T('Tea from the hillside', [['tea', 1]], 6, 0.7, 0x8aa04a, 'Whatever smelled right, in hot water.'),
  sumacade: T('Sumac lemonade', [['ade', 1]], 6, 0.5, 0xe0708a, 'No lemons were involved.'),
};
for (const id in RECIPES) SNACKS[id] = RECIPES[id];
for (const id in TEAS) COFFEES[id] = TEAS[id];
const isIt = (what, id) => what === id || what.split(' ').some(w => EDIBLE[id].tags.includes(w));
// What a recipe would take out of the bag, as [kind, how many] (the kind there is most of first), or null if something is short.
export function takes(state, needs) {
  const out = [], left = id => have(state, id) - out.reduce((a, [k, n]) => a + (k === id ? n : 0), 0);
  for (const [what, n] of needs) {
    if (what.startsWith('meal.')) { if (!(pantry(state).meal[what.slice(5)] >= n)) return null; out.push([what, n]); continue; }
    let want = n;
    for (const id of Object.keys(EDIBLE).filter(id => !EDIBLE[id].as && isIt(what, id) && left(id) > 0).sort((a, b) => left(b) - left(a))) { const k = Math.min(want, left(id)); out.push([id, k]); if (!(want -= k)) break; }
    if (want) return null;
  }
  return out;
}
export const recipesWith = id => [...Object.values(RECIPES), ...Object.values(TEAS)].filter(r => r.needs.some(([what]) => !what.startsWith('meal.') && isIt(what, id)));
export const recipeOf = what => RECIPES[what] ?? TEAS[what] ?? null;
export function useUp(state, needs) {
  const list = takes(state, needs);
  if (!list) return false;
  for (const [id, n] of list) if (id.startsWith('meal.')) pantry(state).meal[id.slice(5)] -= n; else if (EDIBLE[id].eat) pantry(state).snack[id] -= n; else pantry(state).forage[id] -= n;
  return true;
}
const TAG = { berry: 'any berries', blue: 'blueberries or the like', bramble: 'raspberries or the like', sour: 'cranberries, lingonberries or elderberries', nut: 'nuts', apple: 'wild apples or pears', chestnut: 'chestnuts', mushroom: 'any good mushrooms', onion: 'ramps or wild garlic', herb: 'a wild herb', green: 'spring greens', 'green herb': 'wild greens or a herb', tropic: 'mango, guava, banana or coconut', hip: 'rose hips', tea: 'mint, wintergreen or tea leaves', ade: 'sumac', fig: 'figs', truffle: 'a truffle' };
export const needWords = needs => needs.map(([what, n]) => { const w = what.startsWith('meal.') ? { oats: 'oatmeal', ramen: 'Brick Ramen', fish: 'a fish you caught' }[what.slice(5)] : TAG[what] ?? EDIBLE[what].one.toLowerCase(); return n > 1 ? `${n} handfuls of ${w.replace(/^any /, '')}` : w; }).join(' and ');
setLarder({ takes, useUp, words: needWords, edible: id => !!EDIBLE[id] });
export const cookable = state => [...Object.entries(RECIPES), ...Object.entries(TEAS)].filter(([, r]) => takes(state, r.needs));

// ---- The field guide ----
// Whatever you stand still by on foot goes in it, and whatever you pick: state.flora = { [key]: [metres ridden, map, month from March] }. key: t.redoak, p.hayfern
// (a plant of LOW, or of WILD), f.violet (a wildflower of flowers.js).
export const GUIDE_STEP = 25, GUIDE_PAY = 20;             // each so many kinds, so many caps
export const GUIDE = [
  { name: 'Trees', keys: Object.keys(TREES).map(k => `t.${k}`) },
  { name: 'Shrubs, ferns and flowers', keys: [...Object.keys(LOW).filter(k => !LOW[k].fixed || k === 'ghostpipe').map(k => `p.${k}`), ...Object.keys(WILD).filter(k => !WILD[k].fixed).map(k => `p.${k}`)] },
  { name: 'Mushrooms, and what falls off trees', keys: [...Object.keys(LOW).filter(k => LOW[k].fixed && k !== 'ghostpipe').map(k => `p.${k}`), ...Object.keys(WILD).filter(k => WILD[k].fixed).map(k => `p.${k}`)] },
  { name: 'Wildflowers', keys: Object.keys(FLOWERS).map(k => `f.${k}`) },
];
export const GUIDE_KEYS = GUIDE.flatMap(g => g.keys);
export function entry(key) {
  const [w, id] = [key[0], key.slice(2)];
  if (w === 'f') return FLOWERS[id] && { name: FLOWERS[id][0], latin: FLOWERS[id][1], note: '' };
  return w === 't' ? TREES[id] : plant(id);
}
export const known = state => GUIDE_KEYS.filter(k => state.flora?.[k]).length;
// Puts a kind in the guide: null if it was there, else { entry, pay, n }.
export function learn(state, key, map, month) {
  const e = entry(key), book = state.flora ??= {};
  if (!e || book[key]) return null;
  book[key] = [Math.round(state.odo ?? 0), map, ...(month === undefined ? [] : [Math.floor((month % 12 + 12) % 12)])];
  const n = known(state), pay = n % GUIDE_STEP === 0 ? GUIDE_PAY : 0;
  if (pay) state.caps = (state.caps || 0) + pay;
  return { entry: e, pay, n };
}
export const keyOf = p => `p.${EDIBLE[p.id].plant}`;
