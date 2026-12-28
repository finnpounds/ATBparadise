// Parts that were never sold by anybody: the made-up makers' own (Finn, 2026-12-28: "more is better I love loot", "maybe even add some cool new parts",
// "one bike brand that's all drillium parts would be crazy"). Unlike the parts brands.js renames, these have a made-up maker from the start, `by` (makers.js), so
// they are in the game with or without ?brands, and wear and cost by their grade either way. Data only; catalogue.js puts them at the end of each slot, so
// nothing that was there moves. house: whose hand draws it (houses.js). says: what is known about it, shown when you find it and on its card in the parts screen.
// No part here is a copy of a real one. Every number is a guess, set beside the nearest real part's.
const AIR = { by: 'mostlyair', house: 'air', drilled: true, color: 0xd8dbe0, grade: 2 };
const KITE = { by: 'kitewright', house: 'kite', color: 0xc3c7cd, accent: 0xe8562a, grade: 2 };
const SWANN = { by: 'swann', house: 'swann', color: 0xdfe2e6, grade: 3 };
export const MAKER_PARTS = {
  cranks: [
    { ...AIR, id: 'air-colander-cranks', name: 'Colander crankset, 46/30', year: 1984, rings: [46, 30], arms: 5, bcd: 110, inner: 74, saves: 100, grade: 3, says: 'It drained pasta once, for a bet. It drains it well.' },
    { ...KITE, id: 'kite-delta-cranks', name: 'Delta crankset, 38', year: 2019, rings: [38], arms: 4, direct: true, spindle: 'external', nw: true, saves: 60, grade: 3, says: 'Milled from one block in forty minutes. The other thirty-one ounces go back in the bin and come out as pedals.' },
    { ...SWANN, id: 'swann-ladle-cranks', name: 'Ladle crankset, 42', year: 1951, rings: [42], arms: 5, direct: true, saves: -90, says: 'The dies were for serving spoons. Nobody at the works saw a reason to make new ones.' },
  ],
  rings: [
    { ...AIR, id: 'air-sieve-ring-40', name: 'Sieve chainring, 110 BCD, 40', year: 1988, teeth: [40], bcd: 110, arms: 5, saves: 30, says: 'Two hundred and four holes. Somebody counted while they waited for a train.' },
    { ...AIR, id: 'air-sieve-rings-44-30', name: 'Sieve chainrings, 110/74, 44/30', year: 1988, teeth: [44, 30], bcd: 110, inner: 74, arms: 5, saves: 45, says: 'More hole than ring. The teeth are the only part that was spared.' },
  ],
  stem: [
    { ...AIR, id: 'air-lattice-quill', name: 'Lattice quill, 1⅛"', year: 1986, kind: 'quill', steerer: 1.125, clamp: 25.4, length: 110, rise: -17, saves: 55, says: 'You can see the road through it, which is a strange thing to be able to say about a stem.' },
    { ...AIR, id: 'air-lattice-quill-1', name: 'Lattice quill, 1"', year: 1979, kind: 'quill', steerer: 1, clamp: 25.4, length: 100, rise: -17, saves: 50, says: 'The first thing the drill press ever touched. It was supposed to be one hole.' },
    { ...KITE, id: 'kite-spar-stem', name: 'Spar stem', year: 2017, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 60, rise: 0, angles: [0, 10], saves: 20, says: 'Look at it on an old silver bike. It shouldn\'t work. It is the best thing on there.' },
    { ...KITE, id: 'kite-spar-stem-254', name: 'Spar stem, old bars', year: 2021, kind: 'threadless', steerer: 1.125, clamp: 25.4, length: 80, rise: 10, angles: [10, 0], says: 'Made after forty people wrote in, all with the same bar.' },
    { ...SWANN, id: 'swann-cygnet-quill', name: 'Cygnet quill, 1⅛"', year: 1948, kind: 'quill', steerer: 1.125, clamp: 25.4, length: 90, rise: 6, tall: 45, saves: -40, says: 'One bar bent over a wooden form, the way the spouts were. Nobody has ever found the join.' },
    { ...SWANN, id: 'swann-cygnet-quill-1', name: 'Cygnet quill, 1"', year: 1948, kind: 'quill', steerer: 1, clamp: 25.4, length: 90, rise: 6, tall: 45, saves: -40, says: 'Drawn by the person who did the spouts.' },
  ],
  headset: [
    { ...AIR, id: 'air-crumpet-headset', name: 'Crumpet headset, 1⅛"', year: 1987, cups: 'threaded', size: 1.125, style: 'plain', saves: 15, says: 'Grease goes in the holes. Grease comes out of the holes. It evens out.' },
    { ...KITE, id: 'kite-swivel-headset', name: 'Swivel headset', year: 2018, cups: 'threadless', size: 1.125, style: 'plain', says: 'Eight sides outside, perfectly round inside. The round part took longer.' },
    { ...KITE, id: 'kite-swivel-headset-threaded', name: 'Swivel headset, threaded', year: 2021, cups: 'threaded', size: 1.125, style: 'plain', says: 'For the bike it will look best on.' },
    { ...SWANN, id: 'swann-saucer-headset', name: 'Saucer headset, 1⅛"', year: 1949, cups: 'threaded', size: 1.125, style: 'plain', says: 'Ninety-six beads, every one rolled on. The bearings are very good too, if anybody asks.' },
    { ...SWANN, id: 'swann-saucer-headset-1', name: 'Saucer headset, 1"', year: 1949, cups: 'threaded', size: 1, style: 'plain', says: 'The size it was drawn for.' },
  ],
  pedals: [
    { ...AIR, id: 'air-grater-pedals', name: 'Grater pedals', year: 1985, size: [0.096, 0.09], saves: 70, says: 'Grips like nothing else. Do not ride it in socks. Do not grate cheese on it either, there is a notice.' },
    { ...KITE, id: 'kite-sled-pedals', name: 'Sled pedals', year: 2020, size: [0.1, 0.102], saves: 30, says: 'Cut from what is left over when they make cranks.' },
    { ...SWANN, id: 'swann-toast-rack-pedals', name: 'Toast Rack pedals', year: 1953, size: [0.092, 0.084], saves: -20, grade: 4, says: 'Six hoops of silver wire, brazed by one person who did nothing else for eleven years.' },
  ],
  hubs: [
    { ...AIR, id: 'air-dotted-line-hub', name: 'Dotted Line hub', year: 1989, points: 18, pitch: 3300, loud: 0.8, body: ['hg'], holes: [28, 32, 36], width: 135, flange: 0.034, saves: 45, says: 'The shell is mostly a suggestion of where a hub would be.' },
    { ...KITE, id: 'kite-box-hub', name: 'Box Kite hub', year: 2016, points: 60, pitch: 5400, loud: 1.4, body: ['hg', 'microspline'], holes: [28, 32], width: 135, flange: 0.031, saves: 40, grade: 3, says: 'Six sides, so it never rolls off the bench. That is honestly why.' },
    { ...KITE, id: 'kite-box-disc-hub', name: 'Box Kite disc hub', year: 2018, points: 60, pitch: 5400, loud: 1.4, body: ['hg', 'microspline'], holes: [28, 32], width: 135, disc: '6-bolt', flange: 0.031, saves: 25, grade: 3, says: 'The same hub, with somewhere to put your brakes.' },
    { ...SWANN, id: 'swann-second-cup-hub', name: 'Second Cup hub', year: 1950, points: 0, pitch: 0, loud: 0, body: ['hg7', 'hg'], holes: [32, 36], width: 135, flange: 0.032, saves: -80, grade: 4, says: 'Rollers instead of clicks, so that you can hear somebody offer you more tea.' },
  ],
  brakes: [
    { ...AIR, id: 'air-moth-cantis', name: 'Moth cantilevers', year: 1987, type: 'canti', power: 5.6, saves: 55, says: 'Looks like something has been at it. Something has.' },
    { ...KITE, id: 'kite-gust-cantis', name: 'Gust cantilevers', year: 2015, type: 'canti', power: 7, saves: 15, grade: 3, says: 'You will take them off and hold them up to the light at least once.' },
    { ...SWANN, id: 'swann-sugar-tong-cantis', name: 'Sugar Tong cantilevers', year: 1952, type: 'canti', power: 5.9, saves: -20, says: 'One lump or two, says the box. It is the only joke they ever printed.' },
  ],
  levers: [
    { ...AIR, id: 'air-flute-levers', name: 'Penny Whistle levers', year: 1986, type: 'mtb', bar: 'flat', pull: 'short', saves: 40, says: 'Seven holes. If you blow across the third one it is very nearly a D.' },
    { ...KITE, id: 'kite-bridle-levers', name: 'Bridle levers', year: 2015, type: 'mtb', bar: 'flat', pull: 'short', saves: 10, says: 'All edges, and somehow not one of them touches your finger.' },
    { ...KITE, id: 'kite-bridle-levers-long', name: 'Bridle levers, long pull', year: 2016, type: 'mtb', bar: 'flat', pull: 'long', saves: 10, says: 'For linear brakes and cable discs. The kite is a little fatter, so you can tell.' },
    { ...SWANN, id: 'swann-dessert-spoon-levers', name: 'Dessert Spoon levers', year: 1951, type: 'mtb', bar: 'flat', pull: 'short', saves: -15, says: 'Your finger goes in the bowl. Everybody understands them at once.' },
  ],
  saddle: [
    { ...AIR, id: 'air-pepper-pot-saddle', name: 'Pepper Pot saddle', year: 1983, color: 0x26262a, w: 0.145, comfort: 5, saves: 60, says: 'Cool in summer. In the rain it is a different conversation.' },
    { ...SWANN, id: 'swann-drawing-room-saddle', name: 'Drawing Room saddle', year: 1954, color: 0x5b2a2e, w: 0.18, comfort: 9, saves: -70, says: 'Thirty silver tacks and a hide the color of the good chairs.' },
  ],
  collar: [
    { ...AIR, id: 'air-hole-collar', name: 'Buttonhole seat collar', year: 1986, style: 'bolt', saves: 6, says: 'Saves a fifth of an ounce. They wrote it on the box, in large letters.' },
    { ...KITE, id: 'kite-toggle-collar', name: 'Toggle seat collar', year: 2016, style: 'bolt', says: 'The cheapest way to have one. Plenty of people never get any further, and are happy.' },
    { ...SWANN, id: 'swann-napkin-ring-collar', name: 'Napkin Ring seat collar', year: 1950, style: 'binder', says: 'It is one. They sell them in sixes as well.' },
  ],
  skewers: [
    { ...AIR, id: 'air-lace-skewers', name: 'Bootlace skewers', year: 1988, style: 'qr', saves: 18, says: 'Hold tight, or tight enough.' },
    { ...KITE, id: 'kite-keel-skewers', name: 'Keel skewers', year: 2016, style: 'qr', says: 'Points at the ground when it is shut. That is the whole manual.' },
    { ...SWANN, id: 'swann-teaspoon-skewers', name: 'Teaspoon skewers', year: 1950, style: 'qr', says: 'Every so often one comes back to the works, having been used for the other thing.' },
  ],
  bell: [
    { ...AIR, id: 'air-strainer-bell', name: 'Tea Strainer bell', year: 1987, style: 'dome', pitch: 3300, saves: 5, says: 'Rings thin and high, and a good deal of it gets out through the holes.' },
    { ...KITE, id: 'kite-ping-bell', name: 'Ping', year: 2019, style: 'dome', pitch: 3700, says: 'It says what it is.' },
    { ...SWANN, id: 'swann-lid-bell', name: 'Lid bell', year: 1947, style: 'dome', pitch: 2100, grade: 4, says: 'The last teapot they ever made has no lid. This is why.' },
  ],
  rearMech: [
    { ...AIR, id: 'air-sprinkle-rd', name: 'Sprinkle rear derailleur', year: 1986, pull: 'friction', maxCog: 32, capacity: 34, cage: 'long', shift: 0.42, saves: 45, says: 'Shifts beautifully, drilled or not. Nobody has the heart to say so.' },
  ],
  frontMech: [
    { ...AIR, id: 'air-sprinkle-fd', name: 'Sprinkle front derailleur', year: 1986, top: [42, 50], capacity: 20, saves: 14, says: 'The cage is a row of holes with a chain going through one of them.' },
  ],
  cassette: [
    { ...AIR, id: 'air-track-cog-18', name: 'Peephole track cog, 18', year: 1990, kind: 'fixed', cogs: [18], fits: ['fixed'], saves: 14, says: 'For riders who already took everything else off.' },
  ],
};
// Kitewright cuts everything in one metal and puts a color down inside it.
const KITES = { Ember: { accent: 0xe8562a }, Lagoon: { accent: 0x1fa3a8 }, Violet: { accent: 0x7b4fd0 }, Lemon: { accent: 0xe8c52a }, Rose: { accent: 0xe2668f }, 'Black, lime': { color: 0x26272b, accent: 0x9bd13a }, 'Black, ember': { color: 0x26272b, accent: 0xe8562a } };
export const MAKER_COLOURS = Object.fromEntries(Object.values(MAKER_PARTS).flat().filter(p => p.house === 'kite').map(p => [p.id, ['Ember', KITES]]));
