// Racks, baskets and bags of the made-up makers' own (Finn, 2026-12-28, 20:37Z: "I want to go for the full parts and frames re-do"; the same morning: "the full blue lug equivalents of accessories and such"). The parts, and for each how it is
// trimmed: cargoMesh.js draws them. Carry, decks and weights are guesses in the range of the ones already there.
const by = (maker, grade, id, name, year, type, carry, color, says, more = {}) => ({ by: maker, grade, id: `${maker === 'mostlyair' ? 'air' : maker === 'kitewright' ? 'kite' : maker}-${id}`, name, year, type, carry, color, says, ...more });
const CHROME = 0xd6d9de, INDIGO = 0x2b3a5e, OLIVE = 0x5c6440, NAVY = 0x22304a, CREAM = 0xe6dcc2, RUST = 0xa8502c, TAN = 0xb98a56, BLACK = 0x1e1e21, TI = 0x9c9a94, PINE = 0x2d4a3c;
export const LUGGAGE = [
  // front racks
  by('tsuru', 3, 'half-moon-rack', 'Half Moon front rack', 1978, 'porteur', 2, CHROME, 'The loop at the back is one bend, done once. The ones that came out wrong hang in the plum tree.', { deck: [125, 205] }),
  by('packhorse', 2, 'hay-deck', 'Hay Deck front rack', 1998, 'porteur', 5, BLACK, 'Six boards of white oak. Oil them when you oil the chain, with something else.', { deck: [350, 290] }),
  by('kitewright', 3, 'launch-pad', 'Launch Pad front rack', 2019, 'porteur', 3, 0x9a9ea6, 'Cut from one plate. They sell what falls out as coasters.', { deck: [190, 250], accent: 0xe8562a }),
  by('marrow', 4, 'collarbone-rack', 'Collarbone front rack', 2006, 'porteur', 3, TI, 'Weighs what a sandwich does. Holds eighty sandwiches.', { deck: [150, 230] }),
  by('mostlyair', 1, 'cooling-rack', 'Cooling Rack', 1986, 'porteur', 2, CHROME, 'Also for cookies.', { deck: [190, 230] }),
  by('goodenough', 0, 'plenty-rack', 'Plenty front rack', 2020, 'porteur', 3, BLACK, 'It is flat and it is in front.', { deck: [230, 230] }),
  // baskets, and boxes in the same place
  by('thistledown', 2, 'peach-basket', 'Peach basket, willow', 1997, 'basket', 3, 0xb58a52, 'Holds a peck. Creaks along with your saddle.', { deck: [360, 260, 190] }),
  by('bushel', 1, 'half-bushel', 'Half Bushel, tall', 1948, 'basket', 3, 0xc9cdd3, 'The deep one. Nothing has ever bounced out.', { deck: [300, 240, 210] }),
  by('flatbed', 1, 'fruit-crate', 'Fruit crate', 2014, 'basket', 5, 0xc89b62, 'The label came with it. Nobody at Flatbed grows pears.', { deck: [420, 300, 175] }),
  by('thrupp', 3, 'postmistress-bag', 'Postmistress front box bag', 1949, 'basket', 3, PINE, 'The map goes under the window. Maureen sewed it so that you can turn the map without stopping. She does not say you should.', { deck: [270, 190, 210] }),
  by('wagtail', 2, 'lunch-hour', 'Lunch Hour box bag', 2013, 'basket', 3, RUST, 'The lining has a picnic on it.', { deck: [260, 180, 190] }),
  // rear racks
  by('tsuru', 3, 'long-legs-rack', 'Long Legs rear rack', 1981, 'rear', 4, CHROME, 'A crane, standing. Shine it and somebody will ask how old your bike is.'),
  by('packhorse', 2, 'hay-loft', 'Hay Loft rear rack', 1999, 'rear', 5, BLACK, 'Oak up top. A friend can sit on it. It says so on the box, with a drawing of the friend.'),
  by('kitewright', 3, 'tail-plane', 'Tail Plane rear rack', 2020, 'rear', 3, 0x9a9ea6, 'It does not make lift. They checked, and they were sad.', { accent: 0xe8562a }),
  by('marrow', 4, 'shoulder-blade-rack', 'Shoulder Blade rear rack', 2008, 'rear', 4, TI, 'You will write a letter, and wait, and it will come, and that will be a good day.'),
  by('thrupp', 3, 'shepherd-panniers', 'Shepherd panniers and rack', 1938, 'panniers', 8, 0x6a6a4a, 'The left one is for the dog.'),
  by('wagtail', 2, 'long-weekend-panniers', 'Long Weekend panniers and rack', 2016, 'panniers', 8, 0x3f6f78, 'Sized for three days and a book that you will not open.'),
  // under the saddle
  by('loonlake', 2, 'long-dive', 'Long Dive seat bag', 2012, 'seatpack', 3, 0x22262b, 'A loon stays down for five minutes. So will your socks.'),
  by('burnttoast', 2, 'burrito', 'Burrito seat bag', 2017, 'seatpack', 3, TAN, 'Everything you need, wrapped badly, held together by hope and foil.'),
  by('trocken', 2, 'otter-seat-bag', 'Otter seat bag', 2018, 'seatpack', 4, 0x4a7c8c, 'Two seams, both glued, both signed by an engineer.'),
  by('thrupp', 4, 'long-moor', 'Long Moor saddlebag', 1934, 'saddlebag', 4, 0x1f2023, 'Crosses a moor. Has crossed that one. Ask Maureen about the sheep.'),
  by('wagtail', 2, 'magpie', 'Magpie saddlebag', 2011, 'saddlebag', 3, CREAM, 'It will collect things.'),
  by('thistledown', 3, 'orchard-bag', 'Orchard saddlebag', 2001, 'saddlebag', 3, 0xb98a4a, 'Smells of wax, then of apples, then of whatever you forgot in it.'),
  by('redferrule', 2, 'indigo-tool-roll', 'Indigo tool roll', 2009, 'wedge', 1, INDIGO, 'Old work cloth, five pockets, one strap. The blue comes off on your hands until it is a better blue.'),
  by('swann', 4, 'spanner-case', 'Spanner case', 1936, 'wedge', 1, 0x7a4526, 'Hide, moulded over a block. Lined in green, like the box the fish knives came in.'),
  by('goodenough', 0, 'plenty-wedge', 'Plenty saddle wedge', 2020, 'wedge', 1, 0x34363a, 'A tube goes in it.'),
  // in the frame, on the bars, by the stem
  by('loonlake', 3, 'canoe-frame-bag', 'Canoe frame bag', 2014, 'framebag', 3, 0x7a2f2a, 'Red outside, like the good canoe. The pocket is for a map of a lake.'),
  by('drywash', 2, 'wash-day', 'Wash Day frame bag', 2018, 'framebag', 2, 0xb88f63, 'It was a darker color before the desert.'),
  by('sigil', 3, 'quartered-bag', 'Quartered frame bag', 2022, 'framebag', 2, NAVY, 'Azure and argent, a zipper rampant.'),
  by('loonlake', 2, 'bedtime-roll', 'Bedtime bar roll', 2013, 'barroll', 2, 0x3f7f7a, 'A sleeping bag goes in. You go in the sleeping bag. It is a good system.'),
  by('wagtail', 2, 'sausage-dog', 'Sausage Dog bar roll', 2015, 'barroll', 2, OLIVE, 'Long, low, and glad to be going.'),
  by('burnttoast', 1, 'sleepover-roll', 'Sleepover bar roll', 2019, 'barroll', 2, 0xe0a7a0, 'Pink. There were going to be other colors.'),
  by('wagtail', 1, 'crumb-bag', 'Crumb Bag', 2010, 'stembag', 1, OLIVE, 'You will never get to the bottom of it.'),
  by('loonlake', 2, 'nest', 'Nest stem bag', 2016, 'stembag', 1, 0xe0b354, 'For eggs. Or for a camera, if you have one instead.'),
  by('redferrule', 2, 'snack-pouch', 'Snack pouch, sashiko', 2014, 'stembag', 1, INDIGO, 'Stitched by hand, three hundred stitches. They put a rice cracker in it before they ship it.'),
  by('trocken', 1, 'dachs', 'Dachs top tube bag', 2015, 'toptube', 1, 0x2a2c2f, 'A badger lives low and keeps things dry.'),
  by('burnttoast', 1, 'toaster', 'Toaster top tube bag', 2018, 'toptube', 1, 0xd98a3d, 'Two slots.'),
];
// How each is trimmed. For cloth: panel (a second color on the body), web (its straps), base, accent, stripes (rings round it), flap, stripe (a line along a saddlebag's flap), strap, label, form (another shape). For racks: as FRONT and REAR in
// cargoMesh.js, with wood (boards for a deck) and plate (a cut sheet: 'kite' or 'holes').
export const LUGGAGE_TRIM = {
  'loonlake-long-dive': { panel: 0xe8e6dc, stripes: [0x22262b, 0x22262b, 0x22262b], accent: 0xb3261e }, 'burnttoast-burrito': { panel: 0xc9ccd0, base: 0x6d4a30, web: 0x7a2f2a }, 'trocken-otter-seat-bag': { base: 0x2a2c2e, slick: true, panel: 0xe0b354 },
  'thrupp-long-moor': { strap: 0x8a4a26, label: 0xe4dfd0, edge: 0x8a4a26, stripe: 0x8f2323 }, 'wagtail-magpie': { strap: 0x24262a, flap: 0x1d1f23, label: 0x2f6f9a, edge: 0x2f6f9a }, 'thistledown-orchard-bag': { strap: 0x5a3320, label: 0x4a6a3a, edge: 0x4a6a3a, flap: 0x8a9058 },
  'redferrule-indigo-tool-roll': { form: 'roll', strap: 0x9a5a30, panel: 0xe6e0d0 }, 'swann-spanner-case': { form: 'case', strap: 0x4a2a18, metal: 0xd6d9de }, 'goodenough-plenty-wedge': { zip: true, dot: 0xeadfc6 },
  'loonlake-canoe-frame-bag': { panel: 0xd9c7a2, accent: 0xe8e6dc, web: 0x4a2a20 }, 'drywash-wash-day': { panel: 0x8a5a3c, accent: 0x3f7f7a }, 'sigil-quartered-bag': { panel: 0xe6e6e2, quarter: true, accent: 0xc2a25c },
  'loonlake-bedtime-roll': { panel: 0xe8e2d0, base: 0x22262b, stripes: [0xd98a3d, 0xc23a2b] }, 'wagtail-sausage-dog': { base: 0x7a4a2c, web: 0x4a2f1f, panel: 0x7a4a2c }, 'burnttoast-sleepover-roll': { base: 0x7a2f2a, daisy: true, accent: 0xf0d9c8 },
  'wagtail-crumb-bag': { accent: 0x7a4a2c, band: 0xd9c7a2 }, 'loonlake-nest': { accent: 0x22262b, band: 0xe8e6dc }, 'redferrule-snack-pouch': { accent: 0x22304a, band: 0xe6e0d0, stitch: 0xe6e0d0 },
  'trocken-dachs': { panel: 0xe6e6e2 }, 'burnttoast-toaster': { panel: 0x7a4a2c, puller: 0xe6dcc2 },
  'thrupp-postmistress-bag': { form: 'box', strap: 0x8a4a26, lid: PINE, window: true }, 'wagtail-lunch-hour': { form: 'box', strap: 0x24262a, lid: 0xe0c79a, corner: 0x24262a }, 'thistledown-peach-basket': { form: 'wicker', dark: 0x7a5630 }, 'flatbed-fruit-crate': { form: 'crate', label: 0x2f6f5c },
  'thrupp-shepherd-panniers': { form: 'satchel', strap: 0x8a4a26, flap: 0x4c4f38 }, 'wagtail-long-weekend-panniers': { form: 'satchel', strap: 0x24262a, flap: 0xe0c79a },
};
export const LUGGAGE_FRONT = {
  'tsuru-half-moon-rack': { rungs: [0.3, 0.6], slats: 1, back: [0.12, 0.92], moon: true, legs: 'mid' }, 'packhorse-hay-deck': { rungs: [0.12, 0.5, 0.88], slats: 0, wood: 0xb98d58, rail: 0.035, legs: 'twin' },
  'kite-launch-pad': { rungs: [0.2, 0.8], slats: 0, plate: 'kite', legs: 'Y' }, 'marrow-collarbone-rack': { rungs: [0.25, 0.5, 0.75], slats: 1, back: [0.055, 0.55], legs: 'twin' }, 'air-cooling-rack': { rungs: [0.5], slats: 0, plate: 'holes', back: [0.05, 0.6], legs: 'mid' }, 'goodenough-plenty-rack': { rungs: [0.25, 0.5, 0.75], slats: 3, legs: 'mid' },
};
export const LUGGAGE_REAR = {
  'tsuru-long-legs-rack': { legs: [-0.45, 0.4], lip: 0.045, loop: 0.045, spine: true, rungs: [-0.6, -0.2, 0.2, 0.6], r: 0.0045 }, 'packhorse-hay-loft': { legs: [-0.55, 0.05, 0.55], loop: 0.06, wood: 0xb98d58, rungs: [-0.8, 0, 0.8], r: 0.005 },
  'kite-tail-plane': { legs: [], y: true, cut: 'kite', rungs: [-0.8, 0.8], r: 0.0042 }, 'marrow-shoulder-blade-rack': { legs: [-0.4, 0.5], lip: 0.03, loop: 0.07, spine: true, rungs: [-0.55, 0, 0.55], r: 0.0042 },
  'thrupp-shepherd-panniers': { legs: [-0.4, 0.45], lip: 0.02, loop: 0.085, spine: true, r: 0.005, color: BLACK }, 'wagtail-long-weekend-panniers': { legs: [-0.4, 0.45], lip: 0.02, loop: 0.085, spine: true, r: 0.005, color: CHROME },
};
export const LUGGAGE_COLOURS = {
  'wagtail-lunch-hour': ['Rust', { Rust: RUST, Olive: OLIVE, Slate: 0x4a545e }], 'wagtail-sausage-dog': ['Olive', { Olive: OLIVE, Slate: 0x4a545e, Brick: 0x8c3f30 }], 'wagtail-crumb-bag': ['Olive', { Olive: OLIVE, Slate: 0x4a545e, Brick: 0x8c3f30, Mustard: 0xc79a35 }],
  'loonlake-bedtime-roll': ['Lake', { Lake: 0x3f7f7a, Black: 0x26282c, Loden: 0x4d5a3c }], 'loonlake-nest': ['Yolk', { Yolk: 0xe0b354, Lake: 0x3f7f7a, Black: 0x26282c }], 'loonlake-canoe-frame-bag': ['Canoe red', { 'Canoe red': 0x7a2f2a, Lake: 0x3f7f7a, Black: 0x26282c }],
  'trocken-otter-seat-bag': ['Lake blue', { 'Lake blue': 0x4a7c8c, Black: 0x26282c, 'Signal red': 0xb5402f }], 'thistledown-orchard-bag': ['Wax tan', { 'Wax tan': 0xb98a4a, Green: 0x4c5a3a, Navy: NAVY }], 'thrupp-long-moor': ['Black', { Black: 0x1f2023, Green: PINE }],
};
