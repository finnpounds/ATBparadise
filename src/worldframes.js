// Frames of the world's own (Finn, 2026-12-28: "a world of frames. Keeping inspiration from real life, but being imaginative"; and on the first try, "take inspiration from crust, stridsland, rune,
// rivendell ... the gimmicky ones are bad"). Only with the made-up makers on (makers.js BRANDS): catalogue.js adds them after its own. What was decided, and how to add one: docs/world-frames.md.
//
// Each has one good line and the stance to carry it. Its numbers are set beside real frames of its sort; its shape (`look`: partMesh.js frameLook, moretubes.js) is looks only, except `kg`, and
// `spring`, how much more or less than its tubing alone it gives (tune.js flex). Both are guesses.
// says: the line under its name. lore: what else there is to know, a line at a time (frame papers, shopkeepers). kit: how somebody who loved it would build it, sold as a whole bike (completes.js).
const F = (id, by, name, year, grade, rest) => ({ id: `w-${id}`, by, name, year, grade, late: true, fat: 1, ...rest });
const HILL = { wheel: '650b', size: '55 cm', stack: 0.603, reach: 0.4, seatTube: 0.525, seatAngle: 72, headAngle: 70.5, headTube: 0.185, drop: 0.036, chainstay: 0.5, bbDrop: 0.066, rake: 0.06 };
const ROAD = { wheel: '700c', size: '56 cm', stack: 0.583, reach: 0.386, seatTube: 0.545, seatAngle: 72.5, headAngle: 72, headTube: 0.148, drop: 0.03, chainstay: 0.445, bbDrop: 0.072, rake: 0.055 };
const SLIM = 0.88;                       // 28.6 mm top and seat tubes and a 31.8 mm down tube, as on a lugged steel frame
const SILVER = { frontMech: 'shimano-xt-m737-fd', cranks: 'rivendell-silver1-double', pedals: 'mks-sylvan-touring', stem: 'nitto-technomic', brakes: 'paul-touring-canti', rims: 'sun-cr18', levers: 'dia-compe-ss5', shifters: 'rivendell-silver2-thumb', saddle: 'brooks-b17', grips: 'cork' };

export const WORLD_FRAMES = [
  F('curlew', 'pemberton', 'Curlew', 1937, 4, { ...ROAD, stack: 0.56, reach: 0.392, headTube: 0.128, seatAngle: 72, headAngle: 71, rake: 0.074, chainstay: 0.452, bbDrop: 0.068, rear: 120, dropout: 'horizontal', color: 0x23402f, fat: 0.94, spring: 1.12,
    look: { slim: 0.93, joins: 'lugs', lugs: 'fancy', lug: 0xc8b26a, scheme: 'panels', second: 0xe8dcb8, band: [0.5, 0.72], ink: 0xc8b26a, sweptFork: true },
    says: 'The fork is curved like the bird\'s beak. Some say for comfort, some say so you could tell it from across a field.',
    lore: ['Racers were not allowed the maker\'s name on the tubes that year. So Pemberton put it in the fork.', 'The bending jig was melted for the war. Nobody has got the curl quite right since.'],
    kit: { ...SILVER, cranks: 'sugino-75-track', hubs: 'formula-flip-flop', cassette: 'white-industries-eno-freewheel-18', chain: 'izumi-standard-track', frontMech: 'none', rearMech: 'none', shifters: 'none', frontShifter: 'none', bars: 'raleigh-north-road', saddle: 'brooks-team-pro', tyres: 'world-long-grass' } }),
  F('stoop', 'egret', 'Stoop', 2003, 4, { ...HILL, threaded: true, steerer: 1, plus: true, color: 0xe9e6da, spring: 1.15, look: { slim: SLIM, joins: 'fillet', glide: 0.03, bow: 0.022, badge: 0xc9a24a, sweptFork: true, ink: 0x3b4a4c, nameAt: 0.6 },
    says: 'One line from the head tube to the axle, the way a bird comes down.',
    lore: ['The tubes were bent round a barrel in the yard. The barrel is not for sale either.', 'The tiny bird is under the bottom bracket. You did not hear it here.'],
    kit: { ...SILVER, hubs: 'phil-wood-touring-135', bars: 'rivendell-billie', tyres: 'world-sunday-best', saddle: 'brooks-b17' } }),
  F('rope-bridge', 'hibari', 'Rope Bridge', 1976, 3, { ...ROAD, wheel: '650b', stack: 0.575, reach: 0.38, headTube: 0.165, chainstay: 0.465, bbDrop: 0.06, dropout: 'horizontal', color: 0x7fb3c9, fat: 0.95, spring: 1.1,
    look: { slim: 0.92, joins: 'lugs', step: 0.5, level: true, lowStays: 0.13, mixte: true, scheme: 'panels', second: 0xf3efe2, band: null, ink: 0xf3efe2, words: ['HIBARI'], wordsAt: 0.55 },
    says: 'Two thin tubes from the front of the bike to the back, with you in the middle.',
    lore: ['Made for a town with a rope bridge and a dress code.', 'Shopkeepers rode them. Then everyone\'s mother. Then everyone.'],
    kit: { ...SILVER, hubs: 'shimano-deore-freewheel-hub', cassette: 'suntour-winner-pro-6', bars: 'nitto-b352-albatross', tyres: 'world-long-grass', saddle: 'brooks-b67', cargo: 'wald-137' } }),
  F('siesta', 'drywash', 'Siesta', 2020, 3, { ...ROAD, stack: 0.615, reach: 0.402, seatTube: 0.5, headTube: 0.165, headAngle: 69.5, rake: 0.055, chainstay: 0.458, bbDrop: 0.068, mounts: 'disc', plus: true, color: 0xd8a45a, spring: 1.1,
    look: { slim: 0.95, crown: true, wave: [[0.25, -0.032], [0.5, -0.044], [0.75, -0.03]], bosses: { down: 2, fork: 3 }, ink: 0x6a2e1c },
    says: 'The top tube hangs like a hammock. So will you.',
    lore: ['The dip was measured off a real one, with a real person in it, who did not wake up.', 'It gives a little on washboard. That is the hammock too.'],
    kit: { ...SILVER, hubs: 'hope-pro-2-evo-silver', frontMech: 'none', frontShifter: 'none', levers: 'paul-love-lever', rotors: 'shimano-sm-rt56-160', bars: 'crust-jungle-runner', stem: 'thomson-elite-x4', cranks: 'white-industries-mr30-polished-silver', brakes: 'paul-klamper', tyres: 'rene-herse-snoqualmie-pass', grips: 'newbaums-yellow', saddle: 'brooks-c17' } }),
  F('threepenny', 'thistledown', 'Barnaby Threepenny', 2019, 3, { ...HILL, size: '59 cm', stack: 0.655, reach: 0.415, seatTube: 0.56, headTube: 0.236, chainstay: 0.53, threaded: true, steerer: 1, plus: true, color: 0x8a3b2e, kg: 2.6, spring: 0.92,
    look: { slim: SLIM, joins: 'lugs', scheme: 'panels', second: 0xeadfbe, band: [0.5, 0.68], ink: 0xeadfbe, more: [{ a: ['ht', 0.6], b: ['st', 0.8], r: 11.5 }], words: ['THREEPENNY'], wordsAt: 0.6 },
    says: 'A second top tube, for a big frame and a loaded week. The gap is one mitten wide.',
    lore: ['Every lug is filed by hand. There are ten, and you can hear the builder sigh at eight.', 'The two tubes run side by side and never meet. The newsletter had a poem about it.'],
    kit: { ...SILVER, hubs: 'phil-wood-touring-135', bars: 'nitto-b353-bosco', tyres: 'world-pie-town', rims: 'velocity-cliffhanger-silver', cargo: 'wald-137', seatbag: 'carradice-camper' } }),
  F('low-gate', 'thistledown', 'Netty Appletree', 2016, 3, { ...HILL, stack: 0.625, reach: 0.415, headTube: 0.205, chainstay: 0.52, threaded: true, steerer: 1, plus: true, color: 0x6f9a86, spring: 1.1,
    look: { slim: SLIM, joins: 'lugs', step: 0.45, lowStays: 0.16, arc: 0.016, scheme: 'panels', second: 0xeadfbe, band: [0.56, 0.74], ink: 0xeadfbe, words: ['NETTY APPLETREE'], wordsAt: 0.55 },
    says: 'Low in the middle, so you can get off and look at things.',
    lore: ['The two long tubes are bent on the same wheel, one after the other, so they always agree.', 'Netty picks the color each year from whatever is out in the orchard.'],
    kit: { ...SILVER, hubs: 'phil-wood-touring-135', bars: 'nitto-b352-albatross', tyres: 'world-sunday-best', cargo: 'wald-139', saddle: 'brooks-b67' } }),
  F('paper-route', 'marblehill', 'Paper Route', 1978, 4, { ...HILL, wheel: '26', size: '19"', stack: 0.56, reach: 0.4, seatTube: 0.475, seatAngle: 70.5, headAngle: 68.5, headTube: 0.15, chainstay: 0.465, bbDrop: 0.03, rake: 0.055, dropout: 'horizontal', color: 0xa92a22, kg: 3.0, spring: 1.05,
    look: { slim: 0.92, joins: 'fillet', glide: 0.03, ink: 0xf0e4c4, more: [{ rail: ['ht', 0.56], to: 0.12, r: 7.5, bow: 0.04 }] },
    says: 'Copied from a paperboy\'s bike, because the paperboy\'s was the only one still in one piece.',
    lore: ['The two lower bars held the paper bag up. On the mountain they turned out to hold up everything else.', 'The rust under the paint is original. They will show you a letter.'],
    kit: { ...SILVER, hubs: 'shimano-deore-freewheel-hub', cassette: 'suntour-winner-pro-6', bars: 'velo-orange-klunker', tyres: 'schwalbe-fat-frank', saddle: 'brooks-b67', rims: 'velocity-cliffhanger-silver' } }),
  F('marmalade', 'burnttoast', 'Marmalade', 2021, 3, { ...ROAD, wheel: '650b', stack: 0.6, reach: 0.385, bbDrop: 0.064, headAngle: 72, headTube: 0.172, seatTube: 0.55, chainstay: 0.45, rake: 0.062, threaded: true, steerer: 1, plus: true, color: 0xe58a3a, spring: 1.1,
    look: { slim: SLIM, joins: 'fillet', crown: true, scheme: 'fade', second: 0xe9cfa0, doubled: true, bosses: { down: 2, fork: 3 }, ink: 0x6a2a14 },
    says: 'Two thin top tubes, side by side, that go past the seat and down to the wheel without stopping.',
    lore: ['The first batch sold out in nine minutes. Nobody at the shop got one.', 'It shipped with a jar of marmalade. The marmalade is worth more now.'],
    kit: { ...SILVER, hubs: 'phil-wood-touring-135', bars: 'crust-rons-ortho', stem: 'nitto-technomic-26', tyres: 'world-sunday-best', cargo: 'velo-orange-porteur', grips: 'newbaums-yellow' } }),
  // Finn, 2026-12-28: "one that's a 26" vintage looking, flat toptube, etc with clearance for 2.8" tires. and then a 27.5" x 2.6" build".
  F('long-acre', 'prairie', 'Long Acre', 1983, 3, { ...HILL, wheel: '26', size: '23"', stack: 0.582, reach: 0.418, seatTube: 0.563, seatAngle: 70.5, headAngle: 68.5, headTube: 0.212, drop: 0.056, chainstay: 0.475, bbDrop: 0.022, rake: 0.062, rear: 130, threaded: true, steerer: 1, plus: true, color: 0x1f4a50, kg: 2.9, spring: 1.05,
    look: { slim: 0.9, joins: 'lugs', scheme: 'panels', second: 0xeadfbe, band: [0.5, 0.7], ink: 0xeadfbe, sweptFork: true, words: ['LONG ACRE'], wordsAt: 0.6 },
    says: 'A top tube as flat as the county it comes from, and room under it for a very fat tire.',
    lore: ['The welder checked every top tube with the level from his kitchen shelf. The shelf is crooked. The bikes are not.', 'It was sold for riding the fence line. Nobody ever saw one near a fence.'],
    kit: { ...SILVER, hubs: 'shimano-fh-m730', frontMech: 'none', frontShifter: 'none', bars: 'velo-orange-klunker', tyres: 'world-first-furrow', rims: 'velocity-cliffhanger-silver', cranks: 'swann-ladle-cranks', saddle: 'brooks-b67' } }),
  F('open-face', 'rugbrod', 'Open Face', 2022, 3, { ...HILL, size: 'L', stack: 0.6, reach: 0.445, seatTube: 0.575, seatAngle: 72.5, headAngle: 68, headTube: 0.182, drop: 0.036, chainstay: 0.45, bbDrop: 0.06, rake: 0.05, mounts: 'disc', plus: true, color: 0x7d2f4c, kg: 2.5, spring: 1.1,
    look: { slim: 0.95, joins: 'fillet', arc: 0.026, crown: true, bosses: { down: 2, fork: 3 }, ink: 0xf0dcc0, words: ['OPEN FACE'], wordsAt: 0.6 },
    says: 'The down tube bows out of the way of the front tire. Everything else is straight.',
    lore: ['The color is pickled beet. They sent the painter a jar.', 'You are supposed to eat lunch on it. The top tube is one sandwich wide.'],
    kit: { ...SILVER, hubs: 'kite-box-disc-hub', frontMech: 'none', frontShifter: 'none', levers: 'paul-love-lever', rotors: 'shimano-sm-rt56-160', bars: 'tumbleweed-persuader', stem: 'kite-spar-stem', cranks: 'white-industries-mr30-polished-silver', brakes: 'paul-klamper', rims: 'velocity-cliffhanger-silver', tyres: 'world-pie-town', grips: 'cork' } }),
  // Finn, 2026-12-28, of the Long Acre, Open Face, Netty Appletree and Stoop: "more examples. those first two are awesome. netty appletree is great, and the egret too".
  F('slow-heron', 'egret', 'Slow Heron', 2018, 4, { ...HILL, wheel: '700c', size: 'L', stack: 0.645, reach: 0.43, seatTube: 0.54, seatAngle: 72.5, headAngle: 69, headTube: 0.15, chainstay: 0.475, bbDrop: 0.076, rake: 0.057, mounts: 'disc', plus: true, color: 0x6d8796, kg: 2.6, spring: 1.12,
    look: { slim: 0.93, joins: 'fillet', crown: true, glide: 0.024, badge: 0xc9a24a, bosses: { down: 2, fork: 3 }, ink: 0xf0ecdf, nameAt: 0.6 },
    says: 'The Stoop, grown up and in no hurry.',
    lore: ['It stands in the shop window on one leg of the stand. They will not say if that is on purpose.', 'The tiny bird is inside the fork crown. You have to take the wheel out to say hello.'],
    kit: { ...SILVER, hubs: 'hope-pro-2-evo-silver', frontMech: 'none', frontShifter: 'none', levers: 'paul-love-lever', rotors: 'shimano-sm-rt56-160', bars: 'tumbleweed-persuader', stem: 'thomson-elite-x4', cranks: 'white-industries-mr30-polished-silver', brakes: 'paul-klamper', rims: 'velocity-cliffhanger-silver', tyres: 'world-pie-town' } }),
  F('quince', 'thistledown', 'Wendell Quince', 2020, 3, { ...HILL, wheel: '700c', size: '58 cm', stack: 0.64, reach: 0.42, seatTube: 0.585, seatAngle: 72, headAngle: 70, headTube: 0.18, chainstay: 0.52, bbDrop: 0.076, rake: 0.062, threaded: true, steerer: 1, plus: true, color: 0xb98a2c, kg: 2.6, spring: 1.02,
    look: { slim: SLIM, joins: 'lugs', scheme: 'panels', second: 0xf0e6c8, band: [0.52, 0.72], ink: 0xf0e6c8, sweptFork: true, words: ['WENDELL QUINCE'], wordsAt: 0.6 },
    says: 'Long behind, tall in front, and nearly level in between. A sofa with lugs.',
    lore: ['A quince is hard and sour until you give it a whole afternoon. So was Wendell.', 'The back wheel is so far behind you that it arrives a little later.'],
    kit: { ...SILVER, hubs: 'phil-wood-touring-135', bars: 'nitto-b352-albatross', tyres: 'world-sunday-best', seatbag: 'carradice-camper' } }),
  F('night-mail', 'hibari', 'Night Mail', 1978, 4, { ...ROAD, wheel: '650b', size: '57 cm', stack: 0.578, reach: 0.386, seatTube: 0.573, headTube: 0.165, drop: 0.032, chainstay: 0.462, bbDrop: 0.062, rake: 0.066, rear: 130, threaded: true, steerer: 1, color: 0x1d2a45, spring: 1.1,
    look: { slim: SLIM, joins: 'lugs', lugs: 'fancy', lug: 0xc9cdd2, scheme: 'panels', second: 0xe9e2cd, band: [0.55, 0.72], ink: 0xe9e2cd, sweptFork: true, words: ['NIGHT MAIL'], wordsAt: 0.6 },
    says: 'A flat top tube, a big low fork and long fenders. It gets there before the paper does.',
    lore: ['Built for a post office that had missed the last train eleven nights running.', 'The rack carried one sack. The other sack was the rider\'s lunch.'],
    kit: { ...SILVER, hubs: 'shimano-fh-m730', bars: 'raleigh-north-road', tyres: 'world-long-grass', cargo: 'velo-orange-porteur', fenders: 'tsuru-rain-crane-fenders' } }),
  F('dry-creek', 'longshot', 'Dry Creek', 1985, 4, { ...HILL, wheel: '26', size: '21"', stack: 0.56, reach: 0.415, seatTube: 0.541, seatAngle: 71, headAngle: 69, headTube: 0.182, drop: 0.052, chainstay: 0.45, bbDrop: 0.024, rake: 0.056, rear: 130, threaded: true, steerer: 1, plus: true, color: 0xe4dcc4, kg: 2.7, spring: 1.05,
    look: { slim: 0.92, joins: 'fillet', scheme: 'panels', second: 0xb8432c, band: [0.42, 0.66], ink: 0xb8432c, sweptFork: true, words: ['DRY CREEK'], wordsAt: 0.6 },
    says: 'Flat on top, fat underneath, and one red stripe so they could find it in the dust.',
    lore: ['It won the Dry Creek race the year the creek was not dry.', 'The builder filed every joint until you could not find it, then forgot where they were too.'],
    kit: { ...SILVER, hubs: 'shimano-fh-m730', bars: 'velo-orange-klunker', tyres: 'world-pie-town', rims: 'velocity-cliffhanger-silver', saddle: 'brooks-b17' } }),
  F('porch-light', 'rattletrap', 'Porch Light', 1986, 3, { ...HILL, wheel: '26', size: '19"', stack: 0.57, reach: 0.4, seatTube: 0.5, seatAngle: 70.5, headAngle: 69, headTube: 0.19, chainstay: 0.475, bbDrop: 0.026, rake: 0.06, rear: 130, threaded: true, steerer: 1, plus: true, color: 0xcf8f86, spring: 1.1,
    look: { slim: 0.92, joins: 'fillet', step: 0.5, lowStays: 0.14, arc: 0.014, scheme: 'panels', second: 0xf3e9d2, band: [0.6, 0.78], ink: 0xf3e9d2, sweptFork: true, words: ['PORCH LIGHT'], wordsAt: 0.55 },
    says: 'Easy to get on, easy to get off, and somebody always left the light on for it.',
    lore: ['The catalog called the color Salmon. The factory called it Tuesday.', 'More of these were lent than sold. Most came back with a full basket.'],
    kit: { ...SILVER, hubs: 'shimano-fh-m730', bars: 'velo-orange-tourist', tyres: 'world-sunday-best', saddle: 'brooks-b67', cargo: 'wald-139' } }),
  F('mud-season', 'oddduck', 'Mud Season', 2021, 3, { ...HILL, wheel: '700c', size: 'L', stack: 0.635, reach: 0.445, seatTube: 0.6, seatAngle: 73, headAngle: 68, headTube: 0.15, drop: 0.036, chainstay: 0.47, bbDrop: 0.074, rake: 0.058, mounts: 'disc', plus: true, color: 0x66693a, kg: 2.7, spring: 1.02,
    look: { slim: 0.95, joins: 'fillet', crown: true, arc: 0.03, bosses: { down: 2, fork: 3 }, ink: 0xe9dfbf, words: ['MUD SEASON'], wordsAt: 0.6 },
    says: 'Flat on top and hollow in front. It is happiest between March and the first dry day.',
    lore: ['The color was mixed to match the road outside. They have to change it every April.', 'There is room for the tire and for what the tire brings home.'],
    kit: { ...SILVER, hubs: 'hope-pro-2-evo-silver', frontMech: 'none', frontShifter: 'none', levers: 'paul-love-lever', rotors: 'shimano-sm-rt56-160', bars: 'jones-loop-h-bar', stem: 'thomson-elite-x4', cranks: 'white-industries-mr30-polished-silver', brakes: 'paul-klamper', rims: 'velocity-cliffhanger-silver', tyres: 'world-pie-town' } }),
];
// Tires to go with them (Finn, 2026-12-28: "Just need like some bigger tire options"), all with tan walls, in the sizes nobody else here makes: a smooth one, a file tread, a low knob and
// a balloon. Tread and wear are guesses.
const tire = (id, by, name, year, knob, fit) => ({ id: `world-${id}`, by, name, year, grade: 2, late: true, knob, wall: 'tan', ...(year > 2000 ? { tubeless: true } : {}), fit });
export const WORLD_TYRES = [
  tire('first-furrow', 'kuma', 'First Furrow', 1983, 0.5, { '26': ['26 × 2.8', 70], '650b': ['27.5 × 2.8', 70] }),
  tire('pie-town', 'oxcart', 'Pie Town', 2021, 0.6, { '26': ['26 × 2.6', 66], '650b': ['27.5 × 2.6', 66], '700c': ['29 × 2.6', 66] }),
  tire('sunday-best', 'supernormale', 'Sunday Best', 2019, 0.35, { '26': ['26 × 2.4', 61], '650b': ['27.5 × 2.4', 61], '700c': ['29 × 2.4', 61] }),
  tire('long-grass', 'belleroute', 'Long Grass', 2015, 0.05, { '26': ['26 × 2.3', 58], '650b': ['650b × 55', 55], '700c': ['700c × 50', 50] }),
];
