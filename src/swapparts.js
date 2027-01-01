// What you dress up a plain one-ring bike with: chainrings with a look of their own, and chainring bolts
// (Finn, 2026-12-29: "There should be decent like generic options for starter, like relatively modern 1-by setups ... But then yeah, like you could get some like a cool crank set and a cool ring and
// cool bolts if it's a bolt crank set, or it could be, I don't know, direct mount"). Looks: swaplooks.js. Same words as trimparts.js.
//
// spline: how a direct mount ring sits on its crank. As in life there are several that don't mix (Shimano's 12-speed one; SRAM's three bolts, which Cane Creek's cranks take too; Race Face's Cinch),
// and some makers' own that nobody else makes a ring for (those cranks have no `spline`, and keep the ring they came with). Which made-up maker has which follows the real part each was drawn from,
// but for the Lace crankset: its maker cuts Lace rings for three bolts, so that is its mount here (Finn, 2027-01-01, of Whetstone's: a maker's rings should go on its own cranks).
// Whetstone's cranks share one mount, and the spider lifts off it: every Whetstone ring comes with the spider for it (`mount` below, and why() in catalogue.js), besides going on its own bolt circle.
export const SPLINES = { kitamori: 'Kitamori spline', threebolt: 'three-bolt', timber: 'Big Timber spline', whetstone: 'Whetstone mount' };
export const SPLINE_OF = {
  'shimano-deore-m6100-cranks': 'kitamori', 'shimano-cues-u6000-cranks': 'kitamori', 'shimano-xt-m8100-cranks': 'kitamori', 'kitamori-rainshadow-19-cranks': 'kitamori',
  'sram-gx-eagle-cranks': 'threebolt', 'knurl-landslide-cranks': 'threebolt', 'cane-creek-eewings': 'threebolt', 'collab-dragonfly-dusk': 'threebolt', 'race-face-turbine-cinch': 'timber', 'koronka-crankset-32': 'threebolt',
  'white-industries-mr30': 'whetstone', 'white-industries-m30': 'whetstone', 'white-industries-vbc-46-30': 'whetstone', 'manyhands-cranks': 'whetstone',
};
const ring = (by, id, web, name, teeth, fit, more) => { const [bcd, arms] = Array.isArray(fit) ? fit : []; return { by, id, web, name: `${name}, ${bcd ? `${bcd} BCD${arms === 5 ? ' 5-bolt' : ''}` : SPLINES[fit]}, ${teeth}`, teeth: [teeth], nw: true, ...(bcd ? { bcd, arms } : { spline: fit }), ...more }; };
const lace = { year: 2018, color: 0x2f6fc4, grade: 3, saves: 20, says: 'Drawn from the edge of a tablecloth. The tablecloth is in the window; ask to see it.' };
const grass = { year: 2024, color: 0x5f8a5a, grade: 2, saves: 5, says: 'All of it leaning one way. Osamu says that is just which way the wind was.' };
const moons = { year: 1997, color: 0x6b3fb4, grade: 4, saves: 15, says: 'The moon all the way round, and back to new. Pedal, and it is next month.' };
const plain = { year: 2017, color: 0x26262a, grade: 1, says: 'The same teeth as always. No bolts to lose.' };
export const SWAP_PARTS = {
  rings: [
    ring('koronka', 'koronka-lace-104-36', 'lace', 'Lace chainring', 36, [104, 4], lace), ring('koronka', 'koronka-lace-110-42', 'lace', 'Lace chainring', 42, [110, 5], lace),
    ring('koronka', 'koronka-lace-kitamori-32', 'lace', 'Lace chainring', 32, 'kitamori', lace), ring('koronka', 'koronka-lace-threebolt-32', 'lace', 'Lace chainring', 32, 'threebolt', lace), ring('koronka', 'koronka-lace-timber-32', 'lace', 'Lace chainring', 32, 'timber', lace),
    ring('kitamori', 'kitamori-long-grass-32', 'grass', 'Long Grass chainring', 32, 'kitamori', grass), ring('kitamori', 'kitamori-long-grass-34', 'grass', 'Long Grass chainring', 34, 'kitamori', grass), ring('kitamori', 'kitamori-long-grass-104-36', 'grass', 'Long Grass chainring', 36, [104, 4], grass),
    ring('violet', 'violet-moons-threebolt-34', 'moons', 'Thirteen Moons chainring', 34, 'threebolt', moons), ring('violet', 'violet-moons-110-42', 'moons', 'Thirteen Moons chainring', 42, [110, 5], moons), ring('violet', 'violet-moons-104-38', 'moons', 'Thirteen Moons chainring', 38, [104, 4], moons),
    ring('whetstone', 'whetstone-sunday-104-38', 'rays', 'Sunday chainring', 38, [104, 4], { mount: 'whetstone', year: 1996, color: 0xdfe2e7, grade: 3, saves: 0, says: 'Al polishes these himself, on the day it says.' }),
    ring('whetstone', 'whetstone-sunday-110-42', 'rays', 'Sunday chainring', 42, [110, 5], { mount: 'whetstone', year: 1996, color: 0xdfe2e7, grade: 3, saves: 0, says: 'Al polishes these himself, on the day it says.' }),
    ring('overbite', 'overbite-snaggle-kitamori-32', null, 'Snaggle chainring', 32, 'kitamori', plain), ring('overbite', 'overbite-snaggle-threebolt-32', null, 'Snaggle chainring', 32, 'threebolt', plain), ring('overbite', 'overbite-snaggle-timber-32', null, 'Snaggle chainring', 32, 'timber', plain),
    // For makers whose rings went on none of their own cranks (2027-01-01).
    ring('bigtimber', 'bigtimber-knotty-timber-32', null, 'Knotty chainring', 32, 'timber', { year: 2014, color: 0x26262a, grade: 1, says: 'The same ring, with the bolts left out. They kept the bolts.' }),
    ring('violet', 'violet-moons-94-34', 'moons', 'Thirteen Moons chainring', 34, [94, 5], moons),
    { by: 'mirabelle', id: 'mirabelle-demi-lune-80-44-28', name: 'Demi-Lune chainrings, 80 BCD, 44/28', year: 2005, teeth: [44, 28], bcd: 80, arms: 5, color: 0xc9cdd3, grade: 2, says: 'Half a moon each. Together they get you home.' },
    { by: 'mirabelle', id: 'mirabelle-demi-lune-50-44-28', name: 'Demi-Lune chainrings, 50.4 BCD, 44/28', year: 1968, teeth: [44, 28], bcd: 50.4, arms: 5, color: 0xc9cdd3, grade: 2, says: 'For the crank with the little bolts. It is older than the other one, and it has better stories.' },
  ],
  // head: how the bolt's head is cut (swaplooks.js).
  ringBolts: [
    { by: 'goodenough', id: 'goodenough-plenty-bolts', name: 'Plenty chainring bolts', year: 2019, material: 'steel', color: 0x3a3c40, grade: 0, says: 'A bag of six. You need four, or five, or it will not help.' },
    { by: 'redferrule', id: 'redferrule-daisy-bolts', name: 'Daisy chainring bolts', year: 2014, material: 'alloy', color: 0xf2eee2, accent: 0xc2974a, head: 'daisy', grade: 2, says: 'She loves me, she loves me not, she loves me, she loves me not, she loves me.' },
    { by: 'hobday', id: 'hobday-clock-screw-bolts', name: 'Clock Screw chainring bolts', year: 2006, material: 'brass', color: 0xc2a05a, head: 'slot', grade: 3, says: 'Slotted, blued in the slot, and all lined up. He will show you how if you have an hour.' },
    { by: 'whetstone', id: 'whetstone-acorn-bolts', name: 'Acorn chainring bolts', year: 1994, material: 'steel', color: 0xe2e5ea, head: 'acorn', grade: 2, says: 'You can see your whole face in one. It is not flattering.' },
    { by: 'thistledown', id: 'thistledown-penny-bolts', name: 'Penny chainring bolts', year: 2009, material: 'copper', color: 0xb9693f, head: 'coin', grade: 1, says: 'They go green if you let them. Let them.' },
  ],
};
// The heads of the four that were there before, which were only a color.
export const HEAD_OF = { 'kiln-button-bolts': 'button', 'marrow-knuckle-bolts': 'acorn', 'redferrule-candy-bolts': 'candy', 'overbite-molar-bolts': 'molar' };
const LACE = { Cornflower: 0x2f6fc4, Poppy: 0xc8322c, Violet: 0x6f42b0, Meadow: 0x3f8f4c, Silver: 0xcfd3d9, Black: 0x26272b }, GREEN = { Grass: 0x5f8a5a, Hay: 0xa39a72, Moss: 0x3d4640, Pewter: 0xb4bbb2 }, SKY = { Violet: 0x6b3fb4, Midnight: 0x26304f, Moonlight: 0xd9dbe0 };
const each = (at, set) => Object.fromEntries(SWAP_PARTS.rings.filter(p => p.web === at).map(p => [p.id, [Object.keys(set)[0], set]]));
export const SWAP_COLOURS = {
  ...each('lace', LACE), ...each('grass', GREEN), ...each('moons', SKY),
  'bigtimber-knotty-timber-32': ['Black', { Black: 0x26262a, Red: 0xb3262e, Blue: 0x2a5bc0, Orange: 0xe8742a, Silver: 0xc4c8cf }],
  'redferrule-daisy-bolts': ['White', { White: 0xf2eee2, Pink: 0xe79ab0, Blue: 0x7fa6d8 }],
};
