// What you dress up a plain one-ring bike with: chainrings with a look of their own, chainring bolts, and two cranksets that each come both ways, for a direct mount ring and for a bolted one
// (Finn, 2026-12-29: "There should be decent like generic options for starter, like relatively modern 1-by setups ... But then yeah, like you could get some like a cool crank set and a cool ring and
// cool bolts if it's a bolt crank set, or it could be, I don't know, direct mount"). Looks: swaplooks.js. Same words as trimparts.js.
//
// spline: how a direct mount ring sits on its crank. As in life there are several that don't mix (Shimano's 12-speed one; SRAM's three bolts, which Cane Creek's cranks take too; Race Face's Cinch),
// and some makers' own that nobody else makes a ring for (those cranks have no `spline`, and keep the ring they came with). Which made-up maker has which follows the real part each was drawn from.
export const SPLINES = { kitamori: 'Kitamori spline', threebolt: 'three-bolt', timber: 'Big Timber spline' };
export const SPLINE_OF = {
  'shimano-deore-m6100-cranks': 'kitamori', 'shimano-cues-u6000-cranks': 'kitamori', 'shimano-xt-m8100-cranks': 'kitamori', 'kitamori-rainshadow-19-cranks': 'kitamori',
  'sram-gx-eagle-cranks': 'threebolt', 'knurl-landslide-cranks': 'threebolt', 'cane-creek-eewings': 'threebolt', 'collab-dragonfly-dusk': 'threebolt', 'race-face-turbine-cinch': 'timber',
};
const GRASS = { by: 'kitamori', house: 'longgrass', year: 2024, rings: [32], arms: 4, color: 0x3d4640, grade: 3, saves: 40 }, MOON = { by: 'violet', house: 'moonrise', year: 1998, arms: 5, color: 0x2c2645, grade: 4, saves: 60 };
const ring = (by, id, web, name, teeth, fit, more) => { const [bcd, arms] = Array.isArray(fit) ? fit : []; return { by, id, web, name: `${name}, ${bcd ? `${bcd} BCD${arms === 5 ? ' 5-bolt' : ''}` : SPLINES[fit]}, ${teeth}`, teeth: [teeth], nw: true, ...(bcd ? { bcd, arms } : { spline: fit }), ...more }; };
const lace = { year: 2018, color: 0x2f6fc4, grade: 3, saves: 20, says: 'Drawn from the edge of a tablecloth. The tablecloth is in the window; ask to see it.' };
const grass = { year: 2024, color: 0x5f8a5a, grade: 2, saves: 5, says: 'All of it leaning one way. Osamu says that is just which way the wind was.' };
const moons = { year: 1997, color: 0x6b3fb4, grade: 4, saves: 15, says: 'The moon all the way round, and back to new. Pedal, and it is next month.' };
const pennant = { year: 2020, color: 0xe8562a, grade: 2, saves: 15, says: 'Bunting, for a bicycle. It is always somebody\'s birthday.' };
const growth = { year: 2003, color: 0xa8683a, grade: 2, saves: 0, says: 'Thirty-one rings in the ring. They cut the thirty-second to make the teeth.' };
const plain = { year: 2017, color: 0x26262a, grade: 1, says: 'The same teeth as always. No bolts to lose.' };
export const SWAP_PARTS = {
  cranks: [
    { ...GRASS, id: 'kitamori-long-grass-cranks', name: 'Long Grass crankset, 32', direct: true, spindle: 'external', spline: 'kitamori', says: 'Osamu drew it lying down in a field. The rest of the design office was told that he was out measuring.' },
    { ...GRASS, id: 'kitamori-long-grass-spider', name: 'Long Grass crankset, 104 spider, 34', rings: [34], bcd: 104, spindle: 'external', says: 'The same field, with four bolts in it, for people who like to change their minds.' },
    { ...MOON, id: 'violet-moonrise-cranks', name: 'Moonrise crankset, 32', rings: [32], arms: 4, direct: true, spindle: 'external', spline: 'threebolt', says: 'New moon at your shoe and full at the axle. It takes two weeks or half a turn.' },
    { ...MOON, id: 'violet-moonrise-spider', name: 'Moonrise crankset, 110 5-bolt, 40', rings: [40], bcd: 110, spindle: 'square', says: 'Five arms, so five more bolts to be particular about.' },
  ],
  rings: [
    ring('koronka', 'koronka-lace-104-36', 'lace', 'Lace chainring', 36, [104, 4], lace), ring('koronka', 'koronka-lace-110-42', 'lace', 'Lace chainring', 42, [110, 5], lace),
    ring('koronka', 'koronka-lace-kitamori-32', 'lace', 'Lace chainring', 32, 'kitamori', lace), ring('koronka', 'koronka-lace-threebolt-32', 'lace', 'Lace chainring', 32, 'threebolt', lace), ring('koronka', 'koronka-lace-timber-32', 'lace', 'Lace chainring', 32, 'timber', lace),
    ring('kitamori', 'kitamori-long-grass-32', 'grass', 'Long Grass chainring', 32, 'kitamori', grass), ring('kitamori', 'kitamori-long-grass-34', 'grass', 'Long Grass chainring', 34, 'kitamori', grass), ring('kitamori', 'kitamori-long-grass-104-36', 'grass', 'Long Grass chainring', 36, [104, 4], grass),
    ring('violet', 'violet-moons-threebolt-34', 'moons', 'Thirteen Moons chainring', 34, 'threebolt', moons), ring('violet', 'violet-moons-110-42', 'moons', 'Thirteen Moons chainring', 42, [110, 5], moons), ring('violet', 'violet-moons-104-38', 'moons', 'Thirteen Moons chainring', 38, [104, 4], moons),
    ring('kitewright', 'kite-pennant-104-36', 'pennant', 'Pennant chainring', 36, [104, 4], pennant), ring('kitewright', 'kite-pennant-110-40', 'pennant', 'Pennant chainring', 40, [110, 5], pennant), ring('kitewright', 'kite-pennant-timber-32', 'pennant', 'Pennant chainring', 32, 'timber', pennant),
    ring('bigtimber', 'bigtimber-growth-30', 'growth', 'Growth chainring', 30, 'timber', growth), ring('bigtimber', 'bigtimber-growth-34', 'growth', 'Growth chainring', 34, 'timber', growth), ring('bigtimber', 'bigtimber-growth-104-36', 'growth', 'Growth chainring', 36, [104, 4], growth),
    ring('whetstone', 'whetstone-sunday-104-38', 'rays', 'Sunday chainring', 38, [104, 4], { year: 1996, color: 0xdfe2e7, grade: 3, saves: 0, says: 'Al polishes these himself, on the day it says.' }),
    ring('whetstone', 'whetstone-sunday-110-42', 'rays', 'Sunday chainring', 42, [110, 5], { year: 1996, color: 0xdfe2e7, grade: 3, saves: 0, says: 'Al polishes these himself, on the day it says.' }),
    ring('overbite', 'overbite-snaggle-kitamori-32', null, 'Snaggle chainring', 32, 'kitamori', plain), ring('overbite', 'overbite-snaggle-threebolt-32', null, 'Snaggle chainring', 32, 'threebolt', plain), ring('overbite', 'overbite-snaggle-timber-32', null, 'Snaggle chainring', 32, 'timber', plain),
  ],
  // head: how the bolt's head is cut (swaplooks.js).
  ringBolts: [
    { by: 'goodenough', id: 'goodenough-plenty-bolts', name: 'Plenty chainring bolts', year: 2019, material: 'steel', color: 0x3a3c40, grade: 0, says: 'A bag of six. You need four, or five, or it will not help.' },
    { by: 'redferrule', id: 'redferrule-daisy-bolts', name: 'Daisy chainring bolts', year: 2014, material: 'alloy', color: 0xf2eee2, accent: 0xc2974a, head: 'daisy', grade: 2, says: 'She loves me, she loves me not, she loves me, she loves me not, she loves me.' },
    { by: 'violet', id: 'violet-phase-bolts', name: 'Phase chainring bolts', year: 1998, material: 'titanium', color: 0xe6e3d8, accent: 0x2c2645, head: 'phase', grade: 4, says: 'Every one is different. If you put them in out of order nothing happens, but you will know.' },
    { by: 'hobday', id: 'hobday-clock-screw-bolts', name: 'Clock Screw chainring bolts', year: 2006, material: 'brass', color: 0xc2a05a, head: 'slot', grade: 3, says: 'Slotted, blued in the slot, and all lined up. He will show you how if you have an hour.' },
    { by: 'kitewright', id: 'kite-tail-bolts', name: 'Bowtie chainring bolts', year: 2020, material: 'alloy', color: 0xe8562a, accent: 0x2b2d31, head: 'bow', grade: 2, says: 'The bits of rag on the string. They were always the best part of the kite.' },
    { by: 'whetstone', id: 'whetstone-acorn-bolts', name: 'Acorn chainring bolts', year: 1994, material: 'steel', color: 0xe2e5ea, head: 'acorn', grade: 2, says: 'You can see your whole face in one. It is not flattering.' },
    { by: 'mostlyair', id: 'mostlyair-straw-bolts', name: 'Straw chainring bolts, titanium', year: 1986, material: 'titanium', color: 0xa3a5a8, head: 'tube', grade: 3, says: 'Hollow all the way through. On a windy day, they claim, a note.' },
    { by: 'thistledown', id: 'thistledown-penny-bolts', name: 'Penny chainring bolts', year: 2009, material: 'copper', color: 0xb9693f, head: 'coin', grade: 1, says: 'They go green if you let them. Let them.' },
  ],
};
// The heads of the four that were there before, which were only a color.
export const HEAD_OF = { 'kiln-button-bolts': 'button', 'marrow-knuckle-bolts': 'acorn', 'redferrule-candy-bolts': 'candy', 'overbite-molar-bolts': 'molar' };
const LACE = { Cornflower: 0x2f6fc4, Poppy: 0xc8322c, Violet: 0x6f42b0, Meadow: 0x3f8f4c, Silver: 0xcfd3d9, Black: 0x26272b }, GREEN = { Grass: 0x5f8a5a, Hay: 0xa39a72, Moss: 0x3d4640, Pewter: 0xb4bbb2 }, SKY = { Violet: 0x6b3fb4, Midnight: 0x26304f, Moonlight: 0xd9dbe0 },
  FLAGS = { Ember: 0xe8562a, Lagoon: 0x1f9aa6, Rose: 0xd9517c, Lime: 0x8fbf3a, Black: 0x26272b }, WOOD = { Cedar: 0xa8683a, Bark: 0x4a3a30, Spruce: 0x2f5d4a, Birch: 0xd8d2c4 };
const each = (at, set) => Object.fromEntries(SWAP_PARTS.rings.filter(p => p.web === at).map(p => [p.id, [Object.keys(set)[0], set]]));
export const SWAP_COLOURS = {
  ...each('lace', LACE), ...each('grass', GREEN), ...each('moons', SKY), ...each('pennant', FLAGS), ...each('growth', WOOD),
  'kite-tail-bolts': ['Ember', FLAGS], 'redferrule-daisy-bolts': ['White', { White: 0xf2eee2, Pink: 0xe79ab0, Blue: 0x7fa6d8 }],
};
