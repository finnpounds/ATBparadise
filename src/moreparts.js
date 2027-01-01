// Six more groupsets (Finn, 2026-12-28: "show me more groupsets"), each from a maker that had none of its own: purple machined ones from 1994, a Yorkshire twelve-speed, an Italian road group,
// a French touring one, a track group and a cheap good one. Same words as setparts.js and yearparts.js, which these come after. Looks: morelooks.js. No part is a copy of a real one; the
// numbers are guesses beside the nearest real part's.
const DUSK = { by: 'violet', house: 'dusk', color: 0x6b3fb4, grade: 4, year: 1994 };
const GRIT = { by: 'nobbut', house: 'grit', color: 0x2c5f9e, accent: 0xd3d6db, grade: 3, year: 2018 };
const VOL = { by: 'rondella', house: 'volata', color: 0xdfe2e7, grade: 4, year: 1986 };
const BLEU = { by: 'mirabelle', house: 'bleuet', color: 0xd2d4d4, accent: 0x2c56c8, grade: 3, year: 1958 };
const BANK = { by: 'haguruma', house: 'banked', color: 0xd8dbe0, grade: 3, year: 1977 };
const PLENTY = { by: 'goodenough', house: 'plenty', color: 0x34363a, accent: 0xeadfc6, grade: 1, year: 2021 };
export const MORE_PARTS = {
  // Tires for the sizes there were too few of (Finn, 2026-12-28, of skinny to fat: more variety; and "I do like the ultradynamico tanwell with grey tread (or red sometimes), and the vittoria looking grey wall tires.
  // have things that look like that in there"). knob is the only number that rides; the sizes are ones really sold. Treads: treads.js.
  tyres: [
    { by: 'supernormale', id: 'supernormale-bianco', name: 'Bianco', tubeless: true, year: 2022, knob: 0, wall: 'tan', grade: 2, fit: { '26': ['26 × 1.5', 38], '650b': ['650b × 38', 38], '700c': ['700 × 35', 35], '20': ['20 × 1.5', 38] }, says: 'Nothing on it at all. The poster for it was blank too.' },
    { by: 'supernormale', id: 'supernormale-americano', name: 'Americano', tubeless: true, year: 2023, knob: 0.3, wall: 'tan', grade: 2, fit: { '26': ['26 × 1.75', 44], '650b': ['650b × 50', 50], '700c': ['700 × 45', 45] }, says: 'Half of it is for the road and half is for after.' },
    { by: 'tasso', id: 'tasso-asfalto', name: 'Asfalto', tubeless: true, year: 2017, knob: 0.05, wall: 'grey', grade: 2, fit: { '700c': ['700 × 26', 26] }, says: 'Between two white roads there is sometimes a black one.' },
    { by: 'tasso', id: 'tasso-lepre', name: 'Lepre', tubeless: true, year: 2019, knob: 0.5, wall: 'grey', grade: 2, fit: { '26': ['26 × 1.95', 50], '650b': ['650b × 50', 50] }, says: 'Lepre is the hare. The badger has seen it, once, from behind.' },
    { by: 'tasso', id: 'tasso-istrice', name: 'Istrice', tubeless: true, year: 2021, knob: 0.92, wall: 'grey', grade: 3, fit: { '26': ['26 × 2.1', 54], '650b': ['27.5 × 2.2', 56], '700c': ['29 × 2.2', 56] }, says: 'A porcupine. It walks about at night leaving quills on the road, and so does this.' },
    { by: 'belleroute', id: 'belleroute-handkerchief-pass', name: 'Handkerchief Pass', year: 2015, knob: 0, wall: 'tan', grade: 3, fit: { '700c': ['700 × 25', 25] }, says: 'Folds up into a pocket. Feels like riding on a pocket.' },
    { by: 'kuma', id: 'kuma-kindling', name: 'Kindling', year: 1996, knob: 0.62, wall: 'tan', grade: 1, fit: { '26': ['26 × 1.95', 50] }, says: 'Small dry pieces, close together. It is how you start an Ember.' },
    { by: 'zugvogel', id: 'zugvogel-flotter-otto', name: 'Flotter Otto', year: 2004, knob: 0.1, wall: 'black', grade: 1, fit: { '26': ['26 × 1.25', 32], '700c': ['700 × 32', 32] }, says: 'Otto delivers letters. He has never been late, and he has never been anywhere else.' },
    { by: 'bigpickle', id: 'bigpickle-gherkin', name: 'Gherkin', year: 2012, knob: 0.05, wall: 'black', grade: 0, fit: { '20': ['20 × 1.5', 38], '700c': ['700 × 38', 38] }, says: 'The little one. It is on every folding bike in the shed at the ferry.' },
    { by: 'prickle', id: 'prickle-burr', name: 'Burr', year: 1991, knob: 0.9, wall: 'tan', grade: 2, fit: { '20': ['20 × 2.1', 54], '700c': ['29 × 2.1', 54] }, says: 'Comes home on your socks.' },
    // Big ones (Finn, 2026-12-28, 21:14Z: "more large tires because they're awesome"). Up to 2.6 for the ordinary bikes with room, plus sizes, and two for the snow and the beach.
    { by: 'kuma', id: 'kuma-hearth', name: 'Hearth', tubeless: true, year: 2016, knob: 0.94, wall: 'tan', grade: 2, fit: { '26': ['26 × 2.5', 63], '650b': ['27.5 × 2.6', 66], '700c': ['29 × 2.6', 66] }, says: 'An Ember that somebody sat up with all night.' },
    { by: 'supernormale', id: 'supernormale-doppio', name: 'Doppio', tubeless: true, year: 2024, knob: 0.35, wall: 'tan', grade: 2, fit: { '26': ['26 × 2.35', 60], '650b': ['27.5 × 2.4', 61], '700c': ['29 × 2.4', 61] }, says: 'The same thing twice. The poster folds out.' },
    { by: 'belleroute', id: 'belleroute-eiderdown-pass', name: 'Eiderdown Pass', tubeless: true, year: 2021, knob: 0, wall: 'tan', grade: 3, fit: { '26': ['26 × 2.6', 66], '650b': ['650b × 60', 60], '700c': ['700 × 60', 60] }, says: 'Eighteen pounds in the back, fifteen in the front, and do not tell the shop.' },
    { by: 'tasso', id: 'tasso-cinghiale', name: 'Cinghiale', tubeless: true, year: 2020, knob: 0.98, wall: 'grey', grade: 3, fit: { '26': ['26 × 2.6', 66], '650b': ['27.5 × 2.6', 66], '700c': ['29 × 2.6', 66] }, says: 'The wild boar. It does not go round things.' },
    { by: 'oxcart', id: 'oxcart-hay-wagon', name: 'Hay Wagon', tubeless: true, year: 2021, knob: 0.5, wall: 'tan', grade: 1, fit: { '650b': ['27.5 × 2.8', 71], '700c': ['29 × 2.8', 71] }, says: 'Slow to get going. After that you will need a field to stop in.' },
    { by: 'prickle', id: 'prickle-thicket', name: 'Thicket', year: 1994, knob: 1, wall: 'tan', grade: 2, fit: { '20': ['20 × 2.4', 61], '26': ['26 × 2.4', 61] }, says: 'They were told that nobody needed one that big. It was 1994. They were early.' },
    { by: 'zugvogel', id: 'zugvogel-runde-renate', name: 'Runde Renate', year: 2009, knob: 0.1, wall: 'cream', grade: 1, fit: { '20': ['20 × 2.35', 60], '26': ['26 × 2.5', 63], '700c': ['28 × 2.35', 60] }, says: 'Renate has been to the lake. Renate is going to the lake again.' },
    { by: 'pemberton', id: 'pemberton-balloon', name: 'Balloon', year: 1938, knob: 0.05, wall: 'cream', grade: 1, fit: { '26': ['26 × 2.125', 54], '700c': ['28 × 2.0', 50] }, says: 'Four of them held up a delivery bike, two hams and the boy.' },
    { by: 'trailmix', id: 'trailmix-boulder-pie', name: 'Boulder Pie', tubeless: true, year: 2016, knob: 1, wall: 'black', grade: 2, fit: { '26': ['26 × 2.8', 71], '650b': ['27.5 × 3.0', 76], '700c': ['29 × 3.0', 76] }, says: 'Chunky.' },
    { by: 'grumble', id: 'grumble-porridge', name: 'Porridge', tubeless: true, winter: true, year: 2013, knob: 0.5, wall: 'tan', grade: 2, fit: { '26': ['26 × 4.0', 101] }, says: 'Thick, warm, and it is what there is.' },
    { by: 'bigpickle', id: 'bigpickle-whole-jar', name: 'Whole Jar', tubeless: true, winter: true, year: 2015, knob: 0.15, wall: 'cream', grade: 2, fit: { '26': ['26 × 4.25', 105] }, says: 'For the beach. You will hear it on the pavement before you see it.' },
  ],
  cranks: [
    { ...DUSK, id: 'violet-dusk-cranks', name: 'Dusk crankset, 44/32/22', rings: [44, 32, 22], arms: 5, bcd: 94, inner: 58, saves: 110, says: 'Cut out of one bar by a machine that ran all night. You could hear it from the tattoo place.' },
    { ...GRIT, id: 'nobbut-gritstone-cranks', name: 'Gritstone crankset, 32', rings: [32], arms: 4, direct: true, spindle: 'external', nw: true, saves: 80, says: 'The lines are off the cutter. They could polish them out. They say why would they.' },
    { ...VOL, id: 'rondella-volata-cranks', name: 'Volata crankset, 52/42', rings: [52, 42], arms: 5, bcd: 135, saves: 60, says: 'Volata is the sprint at the end. It is also what the swifts do, over the square, at seven.' },
    { ...BLEU, id: 'mirabelle-bleuet-cranks', name: 'Bleuet crankset, 46/30', rings: [46, 30], arms: 5, bcd: 80, saves: 30, says: 'The rings go on with five small screws, so that you may change your mind about hills.' },
    { ...BANK, id: 'haguruma-banked-cranks', name: 'Banked track crankset, 48', rings: [48], arms: 5, bcd: 144, saves: 70, says: 'Stamped twice by an inspector, once on each arm. He is said to have had a very light hand.' },
    { ...PLENTY, id: 'goodenough-plenty-cranks', name: 'Plenty crankset, 32', rings: [32], arms: 4, bcd: 104, spindle: 'external', nw: true, saves: -60, says: 'It is a crank. It goes round.' },
  ],
  frontMech: [
    { ...DUSK, id: 'violet-dusk-fd', name: 'Dusk front derailleur', top: [42, 48], capacity: 22, says: 'Four were recalled. This was not one of the four.' },
    { ...VOL, id: 'rondella-volata-fd', name: 'Volata front derailleur', top: [48, 54], capacity: 15, says: 'Two rings, one flick. The flick is on you.' },
    { ...BLEU, id: 'mirabelle-bleuet-fd', name: 'Bleuet front derailleur', top: [44, 50], capacity: 18, says: 'Older ones worked by a lever at your knee. This is the modern one.' },
  ],
  rearMech: [
    { ...DUSK, id: 'violet-dusk-rd', name: 'Dusk rear derailleur', pull: 'shimano', maxCog: 40, capacity: 46, long: true, cage: 'long', shift: 0.8, saves: 70, says: 'They only ever wanted to make it purple. That it shifts was a surprise to everybody.' },
    { ...GRIT, id: 'nobbut-gritstone-rd', name: 'Gritstone rear derailleur, 12-speed', pull: 'nobbut12', maxCog: 52, capacity: 42, cage: 'shadow', shift: 0.94, saves: 10, says: 'Every pin in it comes out with one hex key. They send you the key.' },
    { ...VOL, id: 'rondella-volata-rd', name: 'Volata rear derailleur', pull: 'friction', maxCog: 28, capacity: 28, cage: 'medium', shift: 0.86, saves: 30, says: 'No bolts to be seen. They are round the back, being ashamed of themselves.' },
    { ...BLEU, id: 'mirabelle-bleuet-rd', name: 'Bleuet rear derailleur', pull: 'friction', maxCog: 30, capacity: 34, cage: 'long', shift: 0.7, saves: 20, says: 'A cornflower on each joint. One drop of oil under each flower, on Sundays.' },
    { ...PLENTY, id: 'goodenough-plenty-rd', name: 'Plenty rear derailleur, 10-speed', pull: 'advent', maxCog: 48, capacity: 37, cage: 'shadow', shift: 0.86, saves: -20, says: 'Ten is plenty.' },
  ],
  cassette: [
    { ...DUSK, id: 'violet-dusk-12-32', name: 'Dusk titanium 8-speed 12–32', kind: 'cassette', cogs: [12, 14, 16, 18, 21, 24, 28, 32], fits: ['hg'], color: 0xa39a90, big: 0x6b3fb4, saves: 90, says: 'The three big ones are purple underneath the dirt.' },
    { ...GRIT, id: 'nobbut-gritstone-10-52', name: 'Gritstone 12-speed 10–52', kind: 'cassette', cogs: [10, 12, 14, 16, 18, 21, 24, 28, 33, 39, 45, 52], fits: ['microspline'], color: 0xa9adb3, big: 0x2c5f9e, saves: 60, says: 'One lump of steel went in and this came out. The rest is in a skip behind the forge.' },
    { ...VOL, id: 'rondella-volata-13-26', name: 'Volata freewheel, 7-speed 13–26', kind: 'freewheel', cogs: [13, 14, 16, 18, 20, 23, 26], fits: ['freewheel'], points: 22, pitch: 3900, loud: 0.9, color: 0xc4c8cf, says: 'A straight sort of block, for people with strong legs or no imagination.' },
    { ...BLEU, id: 'mirabelle-bleuet-14-30', name: 'Bleuet freewheel, 5-speed 14–30', kind: 'freewheel', cogs: [14, 17, 20, 25, 30], fits: ['freewheel'], points: 14, pitch: 3200, loud: 0.8, color: 0xb0a998, says: 'Five gears, well spaced out, like a good lunch.' },
    { ...BANK, id: 'haguruma-banked-cog-16', name: 'Banked track cog, 16', kind: 'fixed', cogs: [16], fits: ['fixed'], color: 0xd8dbe0, says: 'You don\'t stop pedaling. It doesn\'t stop reminding you.' },
    { ...PLENTY, id: 'goodenough-plenty-11-46', name: 'Plenty 10-speed 11–46', kind: 'cassette', cogs: [11, 13, 15, 18, 21, 24, 28, 34, 40, 46], fits: ['hg'], color: 0x8d9096, saves: -40, says: 'Heavy, steel, and it will outlive the bike.' },
  ],
  chain: [
    { ...BANK, id: 'haguruma-banked-chain', name: 'Banked track chain', speeds: 1, color: 0xc2a25c, says: 'Half an inch by an eighth, and every link of it gold.' },
  ],
  shifters: [
    { ...DUSK, id: 'violet-dusk-shifters', name: 'Dusk thumb shifters, 8-speed', type: 'thumb', speeds: 8, front: 3, pull: 'shimano', friction: true, bar: 'flat', shift: 0.84, says: 'The fins are for cooling. Nobody has ever asked what.' },
    { ...GRIT, id: 'nobbut-gritstone-trigger', name: 'Gritstone trigger, 12-speed', type: 'trigger', speeds: 12, front: 0, pull: 'nobbut12', bar: 'flat', shift: 0.94, says: 'Sounds like a good gate shutting.' },
    { ...VOL, id: 'rondella-volata-downtube', name: 'Volata down tube shifters', type: 'downtube', speeds: 0, front: 2, friction: true, bar: 'any', shift: 0.88, says: 'Reach down, listen, and stop when it goes quiet.' },
    { ...BLEU, id: 'mirabelle-bleuet-downtube', name: 'Bleuet down tube shifters', type: 'downtube', speeds: 0, front: 2, friction: true, bar: 'any', band: true, shift: 0.74, says: 'A wing nut and a spring. It is all anybody needed.' },
    { ...PLENTY, id: 'goodenough-plenty-trigger', name: 'Plenty trigger, 10-speed', type: 'trigger', speeds: 10, front: 0, pull: 'advent', bar: 'flat', shift: 0.86, says: 'Works with gloves on, or with a sandwich.' },
    { ...PLENTY, id: 'goodenough-plenty-barend', name: 'Plenty bar-end shifter, 10-speed', type: 'barend', speeds: 10, front: 0, pull: 'advent', friction: true, bar: 'any', shift: 0.86, says: 'For people who wanted ten gears and curly bars, and were told to pick.' },
  ],
  brakes: [
    { ...DUSK, id: 'violet-dusk-cantis', name: 'Dusk cantilevers', type: 'canti', power: 6.6, says: 'Slowing down, but make it purple.' },
    { ...GRIT, id: 'nobbut-gritstone-disc', name: 'Gritstone 4-piston hydraulic disc', type: 'disc', hydraulic: true, hose: 'nobbut', caliper: 'post', pistons: 4, power: 10.8, says: 'The hill above the forge is one in four. That is the test. You ride down it.' },
    { ...VOL, id: 'rondella-volata-cantis', name: 'Volata cantilevers', type: 'canti', power: 6, says: 'Made for one wet race in Belgium. Rondella does not discuss how it went.' },
    { ...BLEU, id: 'mirabelle-bleuet-cantis', name: 'Bleuet cantilevers', type: 'canti', power: 5.7, says: 'They sing. It is a B flat, mostly.' },
    { ...PLENTY, id: 'goodenough-plenty-v', name: 'Plenty V-brakes', type: 'v', power: 7.2, says: 'Stops a bike for the price of a sandwich and a half.' },
  ],
  levers: [
    { ...DUSK, id: 'violet-dusk-levers', name: 'Dusk brake levers', type: 'mtb', bar: 'flat', pull: 'short', says: 'Slotted, so that you can feel the wind through them. That was in the brochure.' },
    { ...GRIT, id: 'nobbut-gritstone-levers', name: 'Gritstone levers', type: 'mtb', bar: 'flat', hose: 'nobbut', says: 'Three dimples, so that you know where your finger is without looking.' },
    { ...VOL, id: 'rondella-volata-levers', name: 'Volata road levers', type: 'road', bar: 'drop', pull: 'short', says: 'White hoods were extra. Everybody paid extra.' },
    { ...PLENTY, id: 'goodenough-plenty-levers', name: 'Plenty levers', type: 'mtb', bar: 'flat', pull: 'long', says: 'You pull them.' },
  ],
  rotors: [
    { ...GRIT, id: 'nobbut-gritstone-180', house: 'gritrotor', name: 'Gritstone rotor, 180', size: 180, mount: 'centerlock', style: 'round', color: 0xcfd2d7, says: 'Goes ting when it cools down. So does the kettle.' },
  ],
  hubs: [
    { ...DUSK, id: 'violet-dusk-hub', name: 'Dusk finned hub', points: 24, pitch: 4200, loud: 1.1, body: ['hg'], holes: [32], width: 135, flange: 0.029, saves: 60, says: 'Seven fins. Six was tried.' },
    { ...GRIT, id: 'nobbut-gritstone-hub', name: 'Gritstone disc hub', points: 88, pitch: 4300, loud: 1.5, body: ['hg', 'microspline'], holes: [28, 32], width: 135, disc: 'centerlock', flange: 0.029, says: 'You will not need a bell.' },
    { ...VOL, id: 'rondella-volata-hub', name: 'Volata low-flange hub', points: 0, pitch: 0, loud: 0, body: ['freewheel'], holes: [32, 36], width: 130, flange: 0.024, saves: 30, says: 'Spin it before lunch. Come back after.' },
    { ...BLEU, id: 'mirabelle-bleuet-hub', name: 'Bleuet high-flange hub', points: 0, pitch: 0, loud: 0, body: ['freewheel'], holes: [36], width: 130, flange: 0.034, says: 'Petals cut in the flange. They hum, going down, all twelve of them.' },
    { ...BANK, id: 'haguruma-banked-hub', name: 'Banked track hub', points: 0, pitch: 0, loud: 0, body: ['fixed', 'freewheel'], holes: [32, 36], width: 120, flange: 0.034, saves: 20, says: 'Rolls like a marble on a kitchen table.' },
    { ...PLENTY, id: 'goodenough-plenty-hub', name: 'Plenty hub', points: 24, pitch: 3400, loud: 0.8, body: ['hg'], holes: [32, 36], width: 135, flange: 0.027, saves: -40, says: 'Sealed bearings. Two dollars each. Get the good grease.' },
  ],
  headset: [
    { ...DUSK, id: 'violet-dusk-headset', name: 'Dusk headset, 1⅛"', cups: 'threadless', size: 1.125, style: 'plain', says: 'The one purple thing you can put on any bike without having to explain.' },
    { ...VOL, id: 'rondella-volata-headset', name: 'Volata headset, 1⅛"', cups: 'threaded', size: 1.125, style: 'plain', says: 'So smooth that the wheel turns to look at you.' },
  ],
  skewers: [
    { ...DUSK, id: 'violet-dusk-skewers', name: 'Dusk skewers', style: 'qr', says: 'Stolen more often than bikes.' },
    { ...VOL, id: 'rondella-volata-skewers', name: 'Volata skewers', style: 'qr', says: 'Curved to fit a thumb. The thumb was called Bruno.' },
  ],
};
const box = (made, id, name, parts) => ({ by: made.by, id, name, year: made.year, color: made.color, parts });
export const MORE_BOXES = [
  box(DUSK, 'violet-dusk', 'Dusk 3×8', { cranks: 'violet-dusk-cranks', frontMech: 'violet-dusk-fd', rearMech: 'violet-dusk-rd', cassette: 'violet-dusk-12-32', chain: 'kitamori-rainshadow-chain', shifters: 'violet-dusk-shifters' }),
  box(GRIT, 'nobbut-gritstone', 'Gritstone 1×12', { cranks: 'nobbut-gritstone-cranks', frontMech: 'none', rearMech: 'nobbut-gritstone-rd', cassette: 'nobbut-gritstone-10-52', chain: 'kitamori-rainshadow-19-chain', shifters: 'nobbut-gritstone-trigger' }),
  box(VOL, 'rondella-volata', 'Volata 2×7, friction', { cranks: 'rondella-volata-cranks', frontMech: 'rondella-volata-fd', rearMech: 'rondella-volata-rd', cassette: 'rondella-volata-13-26', chain: 'harukaze-kogarashi-chain', shifters: 'rondella-volata-downtube' }),
  box(BLEU, 'mirabelle-bleuet', 'Bleuet 2×5, friction', { cranks: 'mirabelle-bleuet-cranks', frontMech: 'mirabelle-bleuet-fd', rearMech: 'mirabelle-bleuet-rd', cassette: 'mirabelle-bleuet-14-30', chain: 'harukaze-kogarashi-chain', shifters: 'mirabelle-bleuet-downtube' }),
  box(BANK, 'haguruma-banked', 'Banked, fixed', { cranks: 'haguruma-banked-cranks', frontMech: 'none', rearMech: 'none', cassette: 'haguruma-banked-cog-16', chain: 'haguruma-banked-chain', shifters: 'none' }),
  box(PLENTY, 'goodenough-plenty', 'Plenty 1×10', { cranks: 'goodenough-plenty-cranks', frontMech: 'none', rearMech: 'goodenough-plenty-rd', cassette: 'goodenough-plenty-11-46', chain: 'kitamori-towpath-chain', shifters: 'goodenough-plenty-trigger' }),
];
// Tan walls under gray or red treads, and gray walls. The tread's gray and red are the ones the renamed tires have.
const GRAY = 0x8a8d90, RED = 0x963a38;
const TAN = { 'Tan wall': { wall: 'tan' }, 'Tan wall, gray tread': { wall: 'tan', tread: GRAY }, 'Tan wall, red tread': { wall: 'tan', tread: RED } };
const FOG = { 'Gray wall': { wall: 'grey' }, 'Gray wall, gray tread': { wall: 'grey', tread: GRAY }, Black: { wall: 'black' } };
const CREAM = { 'Cream wall': { wall: 'cream' }, 'Tan wall': { wall: 'tan' }, Black: { wall: 'black' } };
export const MORE_COLOURS = {
  'supernormale-bianco': ['Tan wall', TAN], 'supernormale-americano': ['Tan wall', TAN], 'prickle-burr': ['Tan wall', { 'Tan wall': TAN['Tan wall'], 'Tan wall, red tread': TAN['Tan wall, red tread'], Black: FOG.Black }],
  'supernormale-doppio': ['Tan wall', TAN], 'kuma-hearth': ['Tan wall', { 'Tan wall': TAN['Tan wall'], 'Tan wall, gray tread': TAN['Tan wall, gray tread'], Black: FOG.Black }], 'tasso-cinghiale': ['Gray wall', FOG],
  'prickle-thicket': ['Tan wall', { 'Tan wall': TAN['Tan wall'], 'Tan wall, red tread': TAN['Tan wall, red tread'], Black: FOG.Black }], 'grumble-porridge': ['Tan wall', { 'Tan wall': TAN['Tan wall'], Black: FOG.Black }],
  'zugvogel-runde-renate': ['Cream wall', CREAM], 'pemberton-balloon': ['Cream wall', { ...CREAM, 'All cream': { wall: 'cream', tread: 0xe0d6bc } }], 'bigpickle-whole-jar': ['Cream wall', CREAM],
  'kuma-kindling': ['Tan wall', { 'Tan wall': TAN['Tan wall'], 'Tan wall, gray tread': TAN['Tan wall, gray tread'], Black: FOG.Black }],
  'tasso-asfalto': ['Gray wall', FOG], 'tasso-lepre': ['Gray wall', FOG], 'tasso-istrice': ['Gray wall', FOG],
};
