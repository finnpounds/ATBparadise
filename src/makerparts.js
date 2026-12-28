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
    { ...SWANN, id: 'swann-ladle-cranks', name: 'Ladle crankset, 42', year: 1951, rings: [42], arms: 5, direct: true, saves: -90, says: 'Forged on the hammer that made the serving spoons. Nobody at the works saw a reason to buy another.' },
  ],
  rings: [
    { ...AIR, id: 'air-sieve-ring-40', name: 'Sieve chainring, 110 BCD, 40', year: 1988, teeth: [40], bcd: 110, arms: 5, saves: 30, says: 'Two hundred and four holes. Somebody counted while they waited for a train.' },
    { ...AIR, id: 'air-sieve-rings-44-30', name: 'Sieve chainrings, 110/74, 44/30', year: 1988, teeth: [44, 30], bcd: 110, inner: 74, arms: 5, saves: 45, says: 'More hole than ring. The teeth are the only part that was spared.' },
  ],
  stem: [
    { ...AIR, id: 'air-lattice-quill', name: 'Lattice quill, 1⅛"', year: 1986, kind: 'quill', steerer: 1.125, clamp: 25.4, length: 110, rise: -17, saves: 55, says: 'You can see the road through it, which is a strange thing to be able to say about a stem.' },
    { ...AIR, id: 'air-lattice-quill-1', name: 'Lattice quill, 1"', year: 1979, kind: 'quill', steerer: 1, clamp: 25.4, length: 100, rise: -17, saves: 50, says: 'The first thing the drill press ever touched. It was supposed to be one hole.' },
    { ...KITE, id: 'kite-spar-stem', name: 'Spar stem', year: 2017, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 60, rise: 0, angles: [0, 10], saves: 20, says: 'Look at it on an old silver bike. It shouldn\'t work. It is the best thing on there.' },
    { ...KITE, id: 'kite-spar-stem-254', name: 'Spar stem, old bars', year: 2021, kind: 'threadless', steerer: 1.125, clamp: 25.4, length: 80, rise: 10, angles: [10], says: 'Made after forty people wrote in, all with the same bar.' },
    // Two with some give in them (cush: how much of the front wheel's rattle they take before your hands do, 0 to 1).
    { by: 'rebuttal', id: 'rebuttal-nod-quill', name: 'Nod sprung quill, 1⅛"', year: 1991, kind: 'quill', steerer: 1.125, clamp: 25.4, length: 120, rise: 0, color: 0x222326, accent: 0xd23a2e, cush: 0.35, saves: -160, grade: 2, says: 'A hinge and a red rubber block. It agrees with every rock you meet.' },
    { by: 'hotdish', id: 'hotdish-easy-chair-stem', name: 'Easy Chair sprung stem', year: 2020, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 90, rise: 6, angles: [6], color: 0x2a2b2f, accent: 0xb9442e, cush: 0.5, saves: -190, grade: 3, says: 'For anybody who has ever said their hands went to sleep before they did.' },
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
    { ...SWANN, id: 'swann-toast-rack-pedals', name: 'Fish Knife pedals', year: 1953, size: [0.092, 0.08], saves: -20, grade: 4, says: 'The teeth are the ones off their fish knives. They bite about as hard, which is to say politely.' },
    { by: 'fumi', id: 'fumi-still-water-pedals', name: 'Still Water pedals', year: 1999, size: [0.1, 0.104], color: 0xe3e6ea, thin: { k: 0.02, waist: 0.1, ribs: 1, edge: 0.0088, mid: 0.0165, pins: [[-0.7, 0.88], [-0.24, 0.93], [0.24, 0.93], [0.7, 0.88]] }, saves: 20, grade: 4, says: 'Spin one and go and put the kettle on.' },
    { by: 'violet', id: 'violet-last-batch-pedals', name: 'Last Batch pedals', year: 1997, size: [0.098, 0.1], color: 0x7a3fb8, thin: { k: 0.012, waist: 0.03, ribs: 3, edge: 0.0098, mid: 0.0135, pins: [[-0.84, 0.88], [-0.3, 0.92], [0.3, 0.92], [0.84, 0.88], [0.92, 0.5]] }, saves: 45, grade: 4, says: 'Recalled in the spring of 1997. Not one person sent theirs back.' },
  ],
  hubs: [
    { ...AIR, id: 'air-dotted-line-hub', name: 'Dotted Line hub', year: 1989, points: 18, pitch: 3300, loud: 0.8, body: ['hg'], holes: [28, 32, 36], width: 135, flange: 0.034, saves: 45, says: 'The shell is mostly a suggestion of where a hub would be.' },
    { ...KITE, id: 'kite-box-hub', name: 'Box Kite hub', year: 2016, points: 60, pitch: 5400, loud: 1.4, body: ['hg', 'microspline'], holes: [28, 32], width: 135, flange: 0.031, saves: 40, grade: 3, says: 'Six sides, so it never rolls off the bench. That is honestly why.' },
    { ...KITE, id: 'kite-box-disc-hub', name: 'Box Kite disc hub', year: 2018, points: 60, pitch: 5400, loud: 1.4, body: ['hg', 'microspline'], holes: [28, 32], width: 135, disc: '6-bolt', flange: 0.031, saves: 25, grade: 3, says: 'The same hub, with somewhere to put your brakes.' },
    { ...SWANN, id: 'swann-second-cup-hub', name: 'Second Cup hub', year: 1950, points: 0, pitch: 0, loud: 0, body: ['hg7', 'hg'], holes: [32, 36], width: 135, flange: 0.032, saves: -80, grade: 4, says: 'Rollers instead of clicks, so that you can hear somebody offer you more tea.' },
    // Gears inside the hub (gears: how far each turns the wheel for one turn of the sprocket, easiest first), and brakes inside it (coaster: push back on the
    // pedals; kick: a flick back changes gear, no shifter). The ratios are the usual ones for hubs of three, eight and fourteen; the rest are guesses.
    { by: 'nabenwerk', id: 'nabenwerk-feierabend', name: 'Feierabend coaster hub', year: 1934, points: 0, pitch: 0, loud: 0, color: 0xc9cdd3, body: ['hubgear'], holes: [32, 36], width: 130, coaster: true, saves: -250, grade: 1, says: 'It means the end of the working day. Push back on the pedals and that is what you get.' },
    { by: 'nabenwerk', id: 'nabenwerk-kehrwieder-2', name: 'Kehrwieder kickback hub, 2-speed', year: 1966, points: 14, pitch: 1500, loud: 0.45, color: 0xc4c8cf, body: ['hubgear'], holes: [32, 36], width: 130, gears: [1, 1.36], kick: true, coaster: true, eff: 0.97, saves: -330, grade: 2, says: 'Two gears, one brake, no cables at all. A small kick back changes gear. A bigger one stops you. You learn the difference once.' },
    { by: 'pemberton', id: 'pemberton-lamplighter-3', name: 'Lamplighter 3-speed hub', year: 1936, points: 12, pitch: 1300, loud: 0.55, color: 0xc9cdd3, body: ['hubgear'], holes: [32, 36], width: 130, gears: [0.75, 1, 1.333], eff: 0.965, saves: -380, grade: 2, says: 'Tick, tick, tick. For about fifty years that was the sound of somebody getting home.' },
    { by: 'pemberton', id: 'pemberton-lamplighter-3c', name: 'Lamplighter 3-speed coaster hub', year: 1952, points: 12, pitch: 1300, loud: 0.55, color: 0xc9cdd3, body: ['hubgear'], holes: [32, 36], width: 130, gears: [0.75, 1, 1.333], coaster: true, eff: 0.955, saves: -520, grade: 2, says: 'The same three gears with a brake in there too. One drop of oil a month, says the cap, and it means it.' },
    { by: 'kitamori', id: 'kitamori-errand-8', name: 'Errand 8-speed hub', year: 2003, points: 20, pitch: 2200, loud: 0.3, color: 0x9a9ea6, body: ['hubgear'], holes: [32, 36], width: 135, disc: 'centerlock', gears: [0.527, 0.644, 0.748, 0.851, 1, 1.223, 1.419, 1.615], eff: 0.94, saves: -700, grade: 2, says: 'Shift at a red light. Shift in the rain. Shift with a cake on the front. It does not care.' },
    { by: 'nabenwerk', id: 'nabenwerk-uhrwerk-14', name: 'Uhrwerk 14-speed hub', year: 1998, points: 30, pitch: 2600, loud: 0.5, color: 0xb3261e, body: ['hubgear'], holes: [32, 36], width: 135, disc: '6-bolt', gears: [0.279, 0.316, 0.36, 0.409, 0.464, 0.528, 0.6, 0.682, 0.774, 0.881, 1, 1.135, 1.292, 1.467], eff: 0.955, saves: -750, grade: 4, says: 'Clockwork, in a bath of oil. Every gear is the same step from the last. One of them has been round the world five times and was sent back for a new sticker.' },
    { by: 'perpetua', id: 'perpetua-hand-me-down-hub', name: 'Hand-Me-Down hub, brass', year: 1996, points: 40, pitch: 3700, loud: 1, color: 0xc19a4b, body: ['hg'], holes: [32, 36], width: 135, shell: 'waist', flange: 0.0325, saves: -140, grade: 4, says: 'The card in the box says see you in forty years. They haven\'t had anybody back yet.' },
    { by: 'tizzy', id: 'tizzy-last-word-hub', name: 'Last Word hub, silent', year: 2018, points: 0, pitch: 0, loud: 0, color: 0x2f6f8f, body: ['hg', 'microspline'], holes: [28, 32], width: 135, shell: 'waist', disc: '6-bolt', flange: 0.029, saves: 30, grade: 4, says: 'One sister spent ten years making the loudest hub there is. This is what the other one was doing.' },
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
    { by: 'birchall', id: 'birchall-first-hide-saddle', name: 'First Hide saddle', year: 1966, color: 0x8a4a22, w: 0.168, comfort: 9, look: { shape: 'leather', rivets: 'big' }, saves: -60, grade: 4, says: 'Made for their hundredth birthday, one hide, twelve saddles. Eleven are accounted for.' },
    { by: 'nonna', id: 'nonna-domenica-saddle', name: 'Domenica saddle', year: 1978, color: 0xece4d0, w: 0.142, comfort: 7, look: { shape: 'padded', thin: true, kick: 0.18 }, saves: 80, grade: 4, says: 'The white one, for Sundays. She will know if you wore it on a Tuesday.' },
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
    { by: 'littletemple', id: 'littletemple-long-note-bell', name: 'Long Note bell', year: 1958, style: 'deep', pitch: 1450, color: 0xb98d3e, grade: 4, says: 'Struck once at the top of the hill, it is still going at the bottom.' },
    { by: 'pemberton', id: 'pemberton-good-morning-bell', name: 'Good Morning bell', year: 1937, style: 'big', pitch: 1800, color: 0xd6d9de, grade: 3, says: 'Two notes, up and then down. In Brae you answer it by saying it back.' },
    { by: 'nobbut', id: 'nobbut-owdo-bell', name: 'Owdo bell', year: 2014, style: 'spur', pitch: 2800, color: 0xe07b28, grade: 2, says: 'A small bell with no manners at all.' },
  ],
  rearMech: [
    { ...AIR, id: 'air-sprinkle-rd', name: 'Sprinkle rear derailleur', year: 1986, pull: 'friction', maxCog: 32, capacity: 34, cage: 'long', shift: 0.42, saves: 45, says: 'Shifts beautifully, drilled or not. Nobody has the heart to say so.' },
  ],
  frontMech: [
    { ...AIR, id: 'air-sprinkle-fd', name: 'Sprinkle front derailleur', year: 1986, top: [42, 50], capacity: 20, saves: 14, says: 'The cage is a row of holes with a chain going through one of them.' },
  ],
  cassette: [
    { ...AIR, id: 'air-track-cog-18', name: 'Peephole track cog, 18', year: 1990, kind: 'fixed', cogs: [18], fits: ['fixed'], saves: 14, says: 'For riders who already took everything else off.' },
    { by: 'pemberton', id: 'pemberton-sprocket-18', name: 'hub gear sprocket, 18', year: 1936, kind: 'sprocket', cogs: [18], fits: ['hubgear'], color: 0xc9cdd3, grade: 1, says: 'Three dogs and a ring of wire hold it on. The wire is the part you will drop.' },
    { by: 'pemberton', id: 'pemberton-sprocket-22', name: 'hub gear sprocket, 22', year: 1936, kind: 'sprocket', cogs: [22], fits: ['hubgear'], color: 0xc9cdd3, grade: 1, says: 'What you fit when you move somewhere with hills.' },
    { by: 'nabenwerk', id: 'nabenwerk-sprocket-16', name: 'hub gear sprocket, 16', year: 1998, kind: 'sprocket', cogs: [16], fits: ['hubgear'], color: 0x9a9ea6, grade: 1, says: 'Turn it round when the teeth wear, and it is new again.' },
  ],
  shifters: [
    { by: 'pemberton', id: 'pemberton-latch-trigger', name: 'Latch 3-speed trigger', year: 1938, type: 'thumb', speeds: 3, pull: 'hub', bar: 'flat', shift: 0.93, color: 0xc9cdd3, grade: 2, says: 'One little lever, three clicks. Everybody\'s aunt could work it without looking.' },
    { by: 'kitamori', id: 'kitamori-errand-twist-8', name: 'Errand twist shifter, 8-speed hub', year: 2003, type: 'grip', speeds: 8, pull: 'hub', bar: 'flat', shift: 0.95, color: 0x26262a, grade: 1, says: 'There is a small window with a drawing of a hill in it. The hill gets steeper as you turn.' },
    { by: 'nabenwerk', id: 'nabenwerk-uhrwerk-twist', name: 'Uhrwerk twist shifter, 14-speed hub', year: 1998, type: 'grip', speeds: 14, pull: 'hub', bar: 'flat', shift: 0.95, color: 0x1c1c1e, grade: 3, says: 'All fourteen in one turn of the wrist, standing still if you like.' },
    // Friction shifters: no clicks in them at all (speeds: 0). Hold the shift and the lever keeps going, cog after cog; each gear is settled by feel (physics.js byFeel).
    { by: 'goodenough', id: 'goodenough-thumb', name: 'Good Thumb shifters', year: 1986, type: 'thumb', speeds: 0, front: 3, friction: true, bar: 'flat', shift: 0.7, paddle: 0.015, color: 0x2b2c30, grade: 1, says: 'No clicks, no numbers, nothing to go wrong. Most of them are still going.' },
    { by: 'hotdish', id: 'hotdish-mitten-thumb', name: 'Mitten thumb shifters', year: 1998, type: 'thumb', speeds: 0, front: 3, friction: true, ratchet: true, bar: 'flat', shift: 0.76, paddle: 0.025, color: 0x34363c, accent: 0xd9a441, grade: 2, says: 'The paddle is that wide so you can find it in mittens. It was twenty below when they thought of it.' },
    { ...KITE, id: 'kite-rudder-thumb', name: 'Rudder thumb shifters', year: 2016, type: 'thumb', speeds: 0, front: 3, friction: true, ratchet: true, bar: 'flat', shift: 0.9, grade: 3, says: 'Moves any derailleur ever made. They tried it with a box of them, over a winter.' },
    { by: 'dottie', id: 'dottie-tiller-barend', name: 'Tiller bar-end shifters', year: 1994, type: 'barend', speeds: 0, front: 3, friction: true, ratchet: true, bar: 'any', shift: 0.88, paddle: 0.012, color: 0xd3d6db, accent: 0x1f5c52, grade: 3, says: 'Dottie sails. You push it the way you don\'t want to go, and after a week you stop thinking about it.' },
    { ...SWANN, id: 'swann-sugar-spoon-downtube', name: 'Sugar Spoon down tube shifters', year: 1949, type: 'downtube', band: true, speeds: 0, front: 2, friction: true, bar: 'any', shift: 0.66, says: 'Cast in the spoon molds, on a slow week. The bowl is where your fingertip goes.' },
    { ...AIR, id: 'air-whisper-downtube', name: 'Whisper down tube shifters', year: 1984, type: 'downtube', band: true, speeds: 0, front: 3, friction: true, bar: 'any', shift: 0.72, saves: 14, says: 'Five holes a lever. You steer with one hand for a second and find the gear with the other.' },
  ],
  bars: [
    { by: 'morgana', id: 'morgana-heron-bar', name: 'Heron titanium bar', year: 1998, type: 'sweep', width: 780, rise: 22, sweep: 24, back: 85, stem: 70, color: 0x9d9c97, saves: 70, grade: 4, says: 'Bent cold, one at a time, by somebody who then went and lay down.' },
    { by: 'tsuru', id: 'tsuru-moon-viewing-bar', name: 'Moon Viewing bar', year: 1989, type: 'sweep', width: 690, rise: 40, sweep: 52, back: 160, stem: 90, color: 0xe4e7eb, saves: -60, grade: 4, says: 'They bent forty shapes and rode each one home. This was the only one where nobody looked at the road.' },
    { by: 'manubrio', id: 'manubrio-ultima-bar', name: 'Ultima drop bar', year: 1971, type: 'drop', width: 430, flare: 6, stem: 90, reach: 85, drop: 130, color: 0xdadde2, saves: 30, grade: 4, says: 'The last thing the two brothers made together. Each of them says the other one spoiled it.' },
  ],
  tail: [
    { by: 'pample', id: 'pample-cerise-tail', name: 'Cerise tail light', year: 2011, mount: 'stay', blink: false, style: 'jewel', color: 0xd8dbe0, grade: 2, says: 'A glass cherry in a chrome cup. It goes on the way a candle does.' },
    { ...KITE, id: 'kite-tail-light', name: 'Tail light', year: 2020, mount: 'post', blink: true, style: 'kite', grade: 3, says: 'They had the name before they had the light.' },
    { by: 'gluhwurm', id: 'gluhwurm-abendrot-tail', name: 'Abendrot tail light', year: 2015, mount: 'rack', blink: false, style: 'dusk', color: 0xb9bdc4, grade: 3, says: 'Sunset red, and it took four tries. The drivers all say they saw you and then say what a nice light.' },
  ],
  headlamp: [
    { by: 'owlight', id: 'owlight-porch-light', name: 'Porch Light headlamp', year: 2009, lumens: 180, beam: 44, tint: 0xffdcae, mount: 'head', power: 'battery', style: 'porch', color: 0x7a4a2a, grade: 1, says: 'Warm, wide and not very bright. Moths love it, and so will you.' },
    { by: 'gluhwurm', id: 'gluhwurm-second-moon', name: 'Second Moon headlamp', year: 2019, lumens: 900, beam: 30, tint: 0xf6f3ea, mount: 'head', power: 'battery', style: 'moon', color: 0xb9bdc4, grade: 3, says: 'Owls have complained.' },
  ],
  // Behind it (towing.js; drawn in fitments.js). len: metres from the bike's back axle to the trailer's; carry: room, as on a rack; weight in `saves` (grams, less than nothing). Guesses.
  trailer: [
    { by: 'flatbed', id: 'flatbed-wee-lorry', name: 'Wee Lorry flatbed trailer', year: 2013, style: 'flat', len: 0.98, wide: 0.46, long: 0.82, carry: 10, color: 0x2f5d50, wood: 0xcfa36a, saves: -8500, grade: 2, says: 'Has moved a piano, in two trips. The second trip was the stool.' },
    { by: 'rugbrod', id: 'rugbrod-dinghy', name: 'Dinghy one-wheel trailer', year: 2019, style: 'single', len: 1.3, carry: 6, color: 0x3b4a5c, accent: 0xe8a33a, saves: -6200, grade: 2, says: 'A dinghy follows the boat. This one follows you down singletrack, and only complains on stairs.' },
    { by: 'bushel', id: 'bushel-market-cart', name: 'Market Cart trailer', year: 1931, style: 'basket', len: 0.9, wide: 0.44, long: 0.6, carry: 7, color: 0x2b2b2e, saves: -9000, grade: 1, says: 'Sold for cabbages. The cushion was added by somebody with a cat, and then every one had a cushion.' },
  ],
  // Under the saddle. kind: 'dropper' (drop: metres the saddle goes down when you get off it: physics.js), 'sprung' or 'linkage' (perch: how much of the trail's
  // rattle it takes before you do, 0 to 1), and the rest are a tube. 27.2 mm across, all of them.
  post: [
    { ...AIR, id: 'air-recorder-post', name: 'Recorder seatpost', year: 1985, saves: 60, says: 'Twelve rows of holes. In a side wind it plays one note, and it isn\'t in any key.' },
    { ...KITE, id: 'kite-mast-post', name: 'Mast seatpost', year: 2018, saves: 40, grade: 3, says: 'Eight sides and a row of kites up each flank. Most of it goes inside the frame, where only you will know.' },
    { ...SWANN, id: 'swann-candlestick-post', name: 'Candlestick seatpost', year: 1952, saves: -30, says: 'Fluted all the way down, including the part nobody sees. They were asked about that. They didn\'t follow the question.' },
    { by: 'tsuru', id: 'tsuru-long-neck-post', name: 'Long Neck seatpost', year: 1988, color: 0xdadde2, saves: 10, grade: 2, says: 'Forged, then polished by hand till the person doing it could see to comb their hair.' },
    { by: 'morgana', id: 'morgana-reed-post', name: 'Reed titanium seatpost', year: 1994, color: 0x9d9c97, saves: 110, perch: 0.18, grade: 4, says: 'Gives a little, the way a reed does. You never notice it until you ride something else.' },
    { by: 'porch', id: 'porch-screen-door-post', name: 'Screen Door sprung seatpost', year: 1996, color: 0x2a2a2d, kind: 'sprung', perch: 0.42, saves: -230, grade: 1, says: 'A spring in a tube. It creaks like the thing it is named for, and you\'ll miss it if it stops.' },
    { by: 'hotdish', id: 'hotdish-second-helping-post', name: 'Second Helping linkage seatpost', year: 2016, color: 0x2a2b2f, accent: 0xb9442e, kind: 'linkage', perch: 0.62, saves: -260, grade: 3, says: 'Goes back as well as down, so your knees don\'t get involved. There is always enough.' },
    { by: 'goodenough', id: 'goodenough-dropper-100', name: 'dropper seatpost, 100 mm', year: 2014, color: 0x1f1f22, kind: 'dropper', drop: 0.1, remote: false, saves: -280, grade: 0, says: 'The lever is under the saddle, so you have to want it. It goes down. It nearly always comes back up.' },
    { by: 'plumbline', id: 'plumbline-trapdoor-125', name: 'Trapdoor dropper seatpost, 125 mm', year: 2017, color: 0x1c1c1f, accent: 0x4a4d52, kind: 'dropper', drop: 0.125, remote: true, saves: -310, grade: 2, says: 'Made by people who used to make landing gear. They say it is the same job.' },
    { by: 'bigtimber', id: 'bigtimber-timber-150', name: 'Timberrr dropper seatpost, 150 mm', year: 2021, color: 0x1c1c1f, accent: 0xd8a531, kind: 'dropper', drop: 0.15, remote: true, saves: -350, grade: 3, says: 'You are supposed to shout it. Nobody will make you.' },
  ],
  // Fenders. keeps: how much of the mud and the wet they catch, 0 to 1 (apparel.js soil, economy.js). A full pair wants room over the tire (catalogue.js why).
  fenders: [
    { by: 'goodenough', id: 'goodenough-fenders', name: 'plastic fenders', year: 1978, style: 'round', color: 0x1d1d20, keeps: 0.85, weight: 480, grade: 0, says: 'They rattle a bit. So does everybody by the end of a wet week.' },
    { by: 'pample', id: 'pample-ecorce-fenders', name: 'Écorce hammered fenders', year: 2009, style: 'hammered', color: 0xd9dce1, flap: 0x7a4a26, keeps: 0.95, weight: 560, grade: 2, says: 'The dimples are for strength, they say. They are for looking at.' },
    { by: 'tsuru', id: 'tsuru-rain-crane-fenders', name: 'Rain Crane fluted fenders', year: 1964, style: 'fluted', color: 0xe3e6ea, flap: 0x3a2418, keeps: 1, weight: 520, grade: 3, says: 'Rolled one at a time on a machine older than the person who runs it. People buy a rainy country to go with them.' },
    { by: 'rugbrod', id: 'rugbrod-crust-fenders', name: 'Crust birch fenders', year: 2019, style: 'wood', color: 0xb98552, under: 0x8a5e36, stay: 0xb8924a, keeps: 0.85, weight: 610, grade: 3, says: 'Seven skins of birch, steamed and bent and oiled. They smell faintly of toast when the sun is out.' },
    { by: 'kitewright', id: 'kite-crease-fenders', name: 'Crease folded fenders', year: 2020, style: 'crease', color: 0xc3c7cd, accent: 0xe8562a, keeps: 0.9, weight: 430, grade: 3, says: 'Three folds and a stripe. The stripe is the only curved thing in the building.' },
    { by: 'fogline', id: 'fogline-drizzle-guard', name: 'Drizzle Guards', year: 1997, style: 'scoop', color: 0x1f2022, keeps: 0.45, weight: 190, grade: 1, says: 'Two scoops and three straps. They go on anything, and stop about half of it.' },
  ],
  // A bottle in its cage, on the down tube. drink: how much sooner the legs come back after a sprint (physics.js). bottle, cap, band: colors.
  bottle: [
    { by: 'goodenough', id: 'goodenough-cage', name: 'alloy cage and a free bottle', year: 1981, cage: 'tube', color: 0xb4b8be, bottle: 0xf1efe8, cap: 0x2a4a8c, band: 0x2a4a8c, drink: 0.12, grade: 0, says: 'The bottle came with a bank account. The bank is gone.' },
    { by: 'tsuru', id: 'tsuru-nest-cage', name: 'Nest wire cage and bottle', year: 1976, cage: 'wire', color: 0xe3e6ea, bottle: 0xf4f2ea, cap: 0x1c1c1e, band: 0xb8322a, drink: 0.15, grade: 2, says: 'One piece of wire, eleven bends, no welds you can find. Never once dropped a bottle.' },
    { by: 'mostlyair', drilled: true, id: 'air-colander-cage', name: 'Sprinkler cage and bottle', year: 1984, cage: 'drilled', color: 0xd8dbe0, bottle: 0xd9e2ea, cap: 0x1c1c1e, saves: 18, drink: 0.13, grade: 2, says: 'The cage is full of holes. The bottle isn\'t, after a meeting about it.' },
    { by: 'kitewright', id: 'kite-perch-cage', name: 'Perch cage and bottle', year: 2019, cage: 'facet', color: 0xc3c7cd, accent: 0xe8562a, bottle: 0x2a2b2f, cap: 0xe8562a, saves: 8, drink: 0.15, grade: 3, says: 'Folded from one flat sheet, like a paper bird. It clicks when the bottle is home.' },
    { by: 'morgana', id: 'morgana-dew-cage', name: 'Dew titanium cage and bottle', year: 1996, cage: 'wire', color: 0x9d9c97, bottle: 0xf4f2ea, cap: 0x5a5d62, saves: 25, drink: 0.15, grade: 4, says: 'Bent from what was left of the frames. There was never much left.' },
    { by: 'thrupp', id: 'thrupp-elevenses-cage', name: 'Elevenses cage and steel flask', year: 1958, cage: 'tube', color: 0x2a2a2d, bottle: 0x3f6a52, cap: 0xc9cdd3, flask: true, drink: 0.2, grade: 3, says: 'Tea at eleven, still hot. Maureen has never said how.' },
  ],
  // A full-size pump, held under the top tube. With one you can pump a tire up with no tool roll, in half the time (breakdowns.js).
  pump: [
    { by: 'mirabelle', id: 'mirabelle-poumon-pump', name: 'Poumon frame pump', year: 1971, color: 0x2f5fa8, accent: 0xe9e6dc, weight: 210, grade: 1, says: 'It means lung. It comes in seven colors, and all of them match somebody.' },
    { by: 'tsuru', id: 'tsuru-breath-pump', name: 'Long Breath frame pump', year: 1983, color: 0xe3e6ea, accent: 0x1c1c1e, weight: 260, grade: 2, says: 'Forty strokes a tire. They have counted, in all weathers.' },
    { by: 'swann', house: 'swann', id: 'swann-flute-pump', name: 'Flute frame pump', year: 1950, color: 0xdfe2e6, accent: 0xc9a24a, weight: 340, grade: 3, says: 'Fluted silver with a brass end. It was once played, briefly, at a wedding.' },
    { by: 'mostlyair', house: 'air', drilled: true, saves: 10, id: 'air-outer-pump', name: 'Second Skin frame pump', year: 1988, color: 0xd8dbe0, accent: 0x1c1c1e, weight: 170, grade: 2, says: 'There is a pump inside it with no holes in. They tried it the other way first.' },
  ],
};
// Kitewright cuts everything in one metal and puts a color down inside it.
const KITES = { Ember: { accent: 0xe8562a }, Lagoon: { accent: 0x1fa3a8 }, Violet: { accent: 0x7b4fd0 }, Lemon: { accent: 0xe8c52a }, Rose: { accent: 0xe2668f }, 'Black, lime': { color: 0x26272b, accent: 0x9bd13a }, 'Black, ember': { color: 0x26272b, accent: 0xe8562a } };
export const MAKER_COLOURS = Object.fromEntries(Object.values(MAKER_PARTS).flat().filter(p => p.house === 'kite').map(p => [p.id, ['Ember', KITES]]));
