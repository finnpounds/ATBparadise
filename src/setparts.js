// Six groupsets of our own, each with the brakes, hubs and small things that go with it (Finn, 2026-12-28; his words are in docs/makers.md). Looks: setlooks.js. Data
// only, in the same words as makerparts.js, which these come after. No part here is a copy of a real one; the numbers are guesses set beside the nearest real part's.
// `pull` is whose shifters move whose derailleurs: Kitamori's is the one half the world uses, so its sets mix with the old parts that share it.
const ROW = { by: 'dottie', house: 'rowlock', color: 0xd3d6db, accent: 0x1f5c52, grade: 3 };
const LACE = { by: 'koronka', house: 'lace', color: 0x2f6fc4, grade: 3 };
const RAIN = { by: 'kitamori', house: 'pewter', color: 0x7f8c9b, grade: 3, year: 1995 };
const SEROW = { by: 'kitamori', house: 'serow', color: 0xd9dce1, grade: 4, year: 1982 };
const SLIDE = { by: 'knurl', house: 'landslide', color: 0x232428, accent: 0xc8733a, grade: 3 };
const TOW = { by: 'kitamori', house: 'towpath', color: 0x35373b, accent: 0x9aa09c, grade: 2, year: 2020 };
export const SET_PARTS = {
  // Deep dish rims (Finn, 2026-12-28: "deep dish rims"). deep: from the bead to where the spokes go in, in mm (partMesh.js, rims); band: a stripe round the wall; ink: the words on it; painted: no bright braking track.
  rims: [
    { by: 'goodenough', grade: 0, id: 'goodenough-soup-bowl', name: 'Soup Bowl 30', year: 2008, sizes: ['26', '700c'], holes: [32, 36], inner: 14, deep: 30, painted: true, weight: 620, strength: 1.2, color: 0xe9e6dc, says: 'Two hundred thousand fixed gears, one summer. There is a pair under every porch.' },
    { by: 'roundabout', grade: 2, id: 'roundabout-deep-end-43', name: 'Deeper End 43', year: 2011, sizes: ['26', '650b', '700c'], holes: [28, 32, 36], inner: 14, deep: 43, weight: 680, strength: 1.45, color: 0x1e1f22, says: 'You could keep fish in it.' },
    { by: 'rondella', grade: 3, id: 'rondella-catino-36', name: 'Catino 36', year: 1989, sizes: ['650b', '700c'], holes: [28, 32, 36], inner: 15, deep: 36, nose: 11, weight: 530, strength: 1.2, color: 0xdadde2, band: 0x2f4f9a, says: 'A basin. Polished inside as well, where the tube goes, because somebody would know.' },
    { by: 'prickle', grade: 2, id: 'prickle-tub-thumper', name: 'Tub Thumper', year: 1994, sizes: ['20', '26'], holes: [36], inner: 24, deep: 34, nose: 13, painted: true, weight: 720, strength: 1.4, color: 0xc4c8ce, says: 'For landing on. The ad was a bathtub going off a roof.' },
    { by: 'mostlyair', grade: 2, id: 'mostlyair-colander', name: 'Colander 38', year: 1985, sizes: ['20', '26', '650b', '700c'], holes: [32, 36], inner: 17, deep: 38, holed: true, weight: 505, strength: 1.05, color: 0xc9cdd3, says: 'Drains itself. In a crosswind it says one long word.' },
    { by: 'knurl', grade: 3, id: 'knurl-overburden-45', name: 'Overburden 45 (disc only)', tubeless: true, year: 2021, sizes: ['650b', '700c'], holes: [28, 32], inner: 25, deep: 45, nose: 12, weight: 455, strength: 1.3, track: false, color: 0x26272b, ink: '#8f939a', says: 'What is on top of the thing you are digging for. Rolls like it is downhill until you ask it to turn.' },
    // The Tub Thumper again, shallower and deeper (Finn, 2026-12-28, 21:17Z: "yellow tub thumber rims are too yellow. make ones of varying depths"; 21:19Z: "no yellow rims. they look bad. silver and black is fine. the ones
    // with the dots are great. maybe a pewter or a dull brownish bronze would be nice"): no rim is yellow or gold. Weights and strengths are guesses.
    { by: 'mostlyair', grade: 3, id: 'mostlyair-colander-52', name: 'Colander 52', year: 1987, sizes: ['26', '650b', '700c'], holes: [32, 36], inner: 17, deep: 52, holed: true, weight: 585, strength: 1.15, color: 0xc9cdd3, says: 'For more pasta.' },
    { by: 'prickle', grade: 1, id: 'prickle-tub-thumper-24', name: 'Tub Thumper 24', year: 1993, sizes: ['20', '26', '650b', '700c'], holes: [32, 36], inner: 24, deep: 24, nose: 15, painted: true, weight: 610, strength: 1.25, color: 0xc4c8ce, says: 'For the shallow end. Read the sign.' },
    { by: 'prickle', grade: 2, id: 'prickle-tub-thumper-44', name: 'Tub Thumper 44', year: 1995, sizes: ['20', '26', '650b', '700c'], holes: [32, 36], inner: 24, deep: 44, nose: 12, painted: true, weight: 830, strength: 1.5, color: 0xc4c8ce, says: 'Somebody asked if it could go off a higher roof.' },
    { by: 'prickle', grade: 3, id: 'prickle-tub-thumper-56', name: 'Tub Thumper 56', year: 1996, sizes: ['20', '26', '650b', '700c'], holes: [32, 36], inner: 24, deep: 56, nose: 11, painted: true, weight: 960, strength: 1.6, color: 0xc4c8ce, says: 'The last ad was only the roof.' },
  ],
  cranks: [
    { ...ROW, id: 'dottie-oar-cranks', name: 'Oar crankset, 38', year: 1996, rings: [38], arms: 5, direct: true, spindle: 'external', nw: true, saves: 20, says: 'Pull on one end and the boat goes. She has never seen why a bicycle should be explained any other way.' },
    { ...LACE, id: 'koronka-crankset-32', name: 'Lace crankset, 32', year: 2018, rings: [32], arms: 4, direct: true, spindle: 'external', nw: true, saves: 150, says: 'Drawn by somebody whose grandmother made tablecloths. She checked the corners.' },
    { ...RAIN, id: 'kitamori-rainshadow-cranks', name: 'Rainshadow crankset, 44/32/22', rings: [44, 32, 22], arms: 4, bcd: 104, inner: 64, saves: 90, says: 'Hollow, and it took them nine years to say how. They still haven\'t, quite.' },
    { ...SEROW, id: 'kitamori-kamoshika-cranks', name: 'Kamoshika crankset, 46/36/26', rings: [46, 36, 26], arms: 5, bcd: 110, inner: 74, saves: -20, says: 'The first ones made for dirt. The head on the arm wears off where your shoe rubs, and people are proud of that.' },
    { ...SLIDE, id: 'knurl-landslide-cranks', name: 'Landslide crankset, 32', year: 2019, rings: [32], arms: 4, direct: true, spindle: 'external', nw: true, saves: 70, says: 'Two slabs and a gap. The gap is the expensive part.' },
    { ...TOW, id: 'kitamori-towpath-cranks', name: 'Towpath crankset, 46/30', rings: [46, 30], arms: 4, bcd: 110, inner: 80, spindle: 'external', saves: 40, says: 'Set a hair wider than a road one, so your tires can be too.' },
  ],
  frontMech: [
    { ...RAIN, id: 'kitamori-rainshadow-fd', name: 'Rainshadow front derailleur', top: [42, 48], capacity: 22, says: 'You think about changing ring, and it has.' },
    { ...SEROW, id: 'kitamori-kamoshika-fd', name: 'Kamoshika front derailleur', top: [44, 50], capacity: 24, says: 'Two plates and a push. Forty years on there is still nothing in it to break.' },
    { ...TOW, id: 'kitamori-towpath-fd', road: true, name: 'Towpath front derailleur', top: [46, 50], capacity: 17, says: 'Clears a tire that has no business being on this sort of bike.' },
  ],
  rearMech: [
    { ...ROW, id: 'dottie-rowlock-rd', name: 'Rowlock rear derailleur', year: 1995, pull: 'shimano', maxCog: 42, capacity: 44, long: true, cage: 'long', shift: 0.9, saves: 5, says: 'Six months to draw, and one week to sell all of them. She made more. She complained about it.' },
    { ...LACE, id: 'koronka-lace-rd', name: 'Lace rear derailleur, 12-speed', year: 2021, pull: 'shimano12', maxCog: 52, capacity: 42, cage: 'shadow', shift: 0.93, saves: 60, says: 'Mud goes in one side and out the other.' },
    { ...RAIN, id: 'kitamori-rainshadow-rd', name: 'Rainshadow rear derailleur', pull: 'shimano', maxCog: 32, capacity: 43, cage: 'medium', shift: 0.96, saves: 55, says: 'The one the others were measured against. Quietest thing on any bike it was ever on.' },
    { ...SEROW, id: 'kitamori-kamoshika-rd', name: 'Kamoshika rear derailleur', pull: 'friction', maxCog: 40, capacity: 44, long: true, cage: 'long', shift: 0.66, saves: 10, says: 'A serow is a goat that thinks it is an antelope. It goes up things for no reason. They chose well.' },
    { ...SLIDE, id: 'knurl-landslide-rd', name: 'Landslide rear derailleur, 12-speed', year: 2019, pull: 'knurl12', maxCog: 52, capacity: 42, cage: 'shadow', shift: 0.95, saves: 20, says: 'Clacks like a garden gate. You will miss it when you ride something quieter.' },
    { ...TOW, id: 'kitamori-towpath-rd', name: 'Towpath rear derailleur', pull: 'road11', maxCog: 42, capacity: 46, long: true, cage: 'shadow', shift: 0.93, saves: 25, says: 'Has a little switch on it that stops the chain slapping. Leave it on. Everybody asks.' },
  ],
  cassette: [
    { ...LACE, id: 'koronka-lace-10-52', name: 'Lace 12-speed 10–52', year: 2020, kind: 'cassette', cogs: [10, 12, 14, 16, 18, 21, 24, 28, 33, 39, 45, 52], fits: ['microspline'], saves: 150, says: 'A nine pound block goes in. This comes out. The shavings are sold by weight.' },
    { ...RAIN, id: 'kitamori-rainshadow-11-30', name: 'Rainshadow 8-speed 11–30', kind: 'cassette', cogs: [11, 13, 15, 17, 20, 23, 26, 30], fits: ['hg'], color: 0x98a4b1, saves: 45, says: 'The three big ones are titanium. You are not going to see it, but you know.' },
    { ...SEROW, id: 'kitamori-kamoshika-14-30', name: 'Kamoshika freewheel, 6-speed 14–30', kind: 'freewheel', cogs: [14, 16, 19, 22, 26, 30], fits: ['freewheel'], points: 16, pitch: 3100, loud: 0.8, color: 0xb9a06a, says: 'Gold colored, for no reason they ever wrote down.' },
    { ...SLIDE, id: 'knurl-landslide-10-52', name: 'Landslide 12-speed 10–52', year: 2020, kind: 'cassette', cogs: [10, 12, 14, 16, 18, 21, 24, 28, 32, 36, 42, 52], fits: ['microspline'], color: 0x2b2c30, big: 0xc07238, saves: 40, says: 'Black, and then the last three are copper. You can see from behind who has run out of gears.' },
    { ...TOW, id: 'kitamori-towpath-11-34', name: 'Towpath 11-speed 11–34', kind: 'cassette', cogs: [11, 13, 15, 17, 19, 21, 23, 25, 27, 30, 34], fits: ['hg11', 'hg'], color: 0x7d8186, says: 'Small steps. You find the one you wanted and stay in it for an hour.' },
  ],
  chain: [
    { ...LACE, id: 'koronka-thread-chain', name: 'Thread chain, 12-speed', year: 2021, speeds: 12, color: 0xc9a24a, says: 'Every plate has a window in it.' },
    { ...RAIN, id: 'kitamori-rainshadow-chain', name: 'Rainshadow chain, 8-speed', speeds: 8, color: 0x98a4b1, says: 'Gray pins. That is how you tell.' },
    { ...SLIDE, id: 'knurl-landslide-chain', name: 'Landslide chain, 12-speed', year: 2020, speeds: 12, color: 0x3a3c40, says: 'Black to start with. After a month it is chain colored, like all of them.' },
    { ...TOW, id: 'kitamori-towpath-chain', name: 'Towpath chain, 11-speed', speeds: 11, color: 0x85898e, says: 'Runs dry for longer than you should let it.' },
  ],
  shifters: [
    { ...ROW, id: 'dottie-belay-thumb', name: 'Belay thumb shifters', year: 1995, type: 'thumb', speeds: 0, front: 3, friction: true, ratchet: true, bar: 'flat', shift: 0.92, says: 'Make fast with one thumb. It will hold till you say otherwise.' },
    { ...LACE, id: 'koronka-picot-trigger', name: 'Picot trigger, 12-speed', year: 2021, type: 'trigger', speeds: 12, front: 0, pull: 'shimano12', bar: 'flat', shift: 0.94, says: 'A picot is the little loop along the edge of lace. So is this.' },
    { ...RAIN, id: 'kitamori-rainshadow-shifters', name: 'Rainshadow Rapid shifters', type: 'rapidfire', speeds: 8, front: 3, pull: 'shimano', bar: 'flat', shift: 0.96, says: 'Two clicks, both of them soft. Somebody was paid only to work on the sound.' },
    { ...SEROW, id: 'kitamori-kamoshika-shifters', name: 'Kamoshika thumb shifters', type: 'thumb', speeds: 0, front: 3, friction: true, bar: 'flat', shift: 0.8, says: 'Before these, you took a hand off the bar and hoped.' },
    { ...SLIDE, id: 'knurl-landslide-trigger', name: 'Landslide trigger, 12-speed', year: 2019, type: 'trigger', speeds: 12, front: 0, pull: 'knurl12', bar: 'flat', shift: 0.95, says: 'You can hear which gear your friend is in from across the valley.' },
    { ...TOW, id: 'kitamori-towpath-paddles', name: 'Towpath paddle shifters', type: 'dual', speeds: 11, front: 2, pull: 'road11', bar: 'drop', shift: 0.94, says: 'They bolt in behind the brake lever, any brake lever, so your hands never leave the hoods.' },
  ],
  brakes: [
    { ...ROW, id: 'dottie-cleat-cantis', name: 'Cleat cantilevers', year: 1994, type: 'canti', power: 6.8, says: 'Named for what you tie the boat to. That is the job.' },
    { ...RAIN, id: 'kitamori-rainshadow-v', name: 'Rainshadow V-brakes', type: 'v', power: 7.6, saves: 15, says: 'One finger. People went over the bars all that summer, learning it.' },
    { ...SEROW, id: 'kitamori-kamoshika-cantis', name: 'Kamoshika cantilevers', type: 'canti', power: 5.8, says: 'There is a head on each arm, four to a bike, all of them facing you.' },
    { ...SLIDE, id: 'knurl-landslide-disc', name: 'Landslide 4-piston hydraulic disc', year: 2020, type: 'disc', hydraulic: true, hose: 'knurl', caliper: 'post', pistons: 4, power: 10.6, says: 'Three copper bars on each side, for the heat. They get warm. It is quite nice in winter.' },
    { ...TOW, id: 'kitamori-towpath-disc', name: 'Towpath hydraulic disc', type: 'disc', hydraulic: true, hose: 'towpath', caliper: 'flat', power: 9.2, says: 'Works the same in the wet as in the dry. On this side of the ring that is most of the year.' },
  ],
  levers: [
    { ...ROW, id: 'dottie-tholepin-levers', name: 'Tholepin levers', year: 1994, type: 'mtb', bar: 'flat', pull: 'short', says: 'The pin an oar leans on. Your finger is the oar.' },
    { ...ROW, id: 'dottie-tholepin-levers-long', name: 'Tholepin levers, long pull', year: 1998, type: 'mtb', bar: 'flat', pull: 'long', says: 'The same, for brakes that want more rope.' },
    { ...RAIN, id: 'kitamori-rainshadow-levers', name: 'Rainshadow brake levers', type: 'mtb', bar: 'flat', pull: 'long', says: 'Cold in the morning and warm by the first climb, like everything that is really metal.' },
    { ...SEROW, id: 'kitamori-kamoshika-levers', name: 'Kamoshika brake levers', type: 'mtb', bar: 'flat', pull: 'short', says: 'Long enough for four fingers and a motorbike glove. That is who bought them first.' },
    { ...SLIDE, id: 'knurl-landslide-levers', name: 'Landslide levers', year: 2020, type: 'mtb', bar: 'flat', hose: 'knurl', says: 'Bites late and then all at once.' },
    { ...TOW, id: 'kitamori-towpath-levers', name: 'Towpath hydraulic hoods', type: 'road', bar: 'drop', hose: 'towpath', says: 'The horn is that tall because the oil is in it. It also gives your hands somewhere to be all day.' },
  ],
  rotors: [
    { ...LACE, id: 'koronka-doily-160', house: 'doily', name: 'Doily rotor, 160', year: 2020, size: 160, mount: '6-bolt', style: 'round', color: 0xcfd2d7, says: 'They call it that at the works too.' },
    { ...SLIDE, id: 'knurl-landslide-180', house: 'sliderotor', name: 'Landslide rotor, 180', year: 2020, size: 180, mount: 'centerlock', style: 'round', color: 0xcfd2d7, says: 'Sings a little when it is wet, one long note going down.' },
    { ...TOW, id: 'kitamori-towpath-160', house: 'towrotor', name: 'Towpath rotor, 160', size: 160, mount: 'centerlock', style: 'round', color: 0xcfd2d7, says: 'Round, flat, and stops the bike.' },
  ],
  hubs: [
    { ...ROW, id: 'dottie-capstan-hub', name: 'Capstan hub', year: 1997, points: 32, pitch: 3500, loud: 0.9, body: ['hg'], holes: [32, 36], width: 135, flange: 0.033, saves: 10, says: 'Has a green band round its middle, so you can find it again when it has been in the lake.' },
    { ...LACE, id: 'koronka-spindle-hub', name: 'Spindle disc hub', year: 2020, points: 54, pitch: 4900, loud: 1.15, body: ['hg', 'microspline'], holes: [28, 32], width: 135, disc: '6-bolt', flange: 0.032, saves: 70, says: 'Holds its spokes with what is left.' },
    { ...RAIN, id: 'kitamori-rainshadow-hub', name: 'Rainshadow hub', points: 16, pitch: 3400, loud: 0.5, body: ['hg'], holes: [32, 36], width: 135, flange: 0.027, saves: 40, says: 'Cup and cone, ground so fine that the wheel turns itself to put the valve at the bottom.' },
    { ...SEROW, id: 'kitamori-kamoshika-hub', name: 'Kamoshika hub', points: 0, pitch: 0, loud: 0, body: ['freewheel'], holes: [36], width: 130, flange: 0.03, saves: -10, says: 'Sealed against mud with two rubber rings and good intentions.' },
    { ...SLIDE, id: 'knurl-landslide-hub', name: 'Landslide disc hub', year: 2020, points: 66, pitch: 4600, loud: 1.3, body: ['hg', 'microspline'], holes: [28, 32], width: 135, disc: 'centerlock', flange: 0.029, says: 'Gravel in a tin. On purpose.' },
    { ...TOW, id: 'kitamori-towpath-hub', name: 'Towpath disc hub', points: 24, pitch: 3600, loud: 0.55, body: ['hg', 'hg11'], holes: [28, 32], width: 135, disc: 'centerlock', flange: 0.028, says: 'You will never once think about it. They consider that a compliment.' },
  ],
  stem: [
    { ...ROW, id: 'dottie-thwart-stem', name: 'Thwart stem', year: 1997, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 70, rise: 0, angles: [0, 10], says: 'The thwart is the bench you sit on in a rowing boat. It is also what holds the two sides apart.' },
    { ...ROW, id: 'dottie-thwart-stem-254', name: 'Thwart stem, old bars', year: 1997, kind: 'threadless', steerer: 1.125, clamp: 25.4, length: 80, rise: 6, angles: [6], says: 'Same bench, narrower boat.' },
    { ...LACE, id: 'koronka-bracket-stem', name: 'Bridge stem', year: 2019, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 50, rise: 0, angles: [0, 10], saves: 55, says: 'In lace, a bridge is the bit of thread between two flowers. It is what holds everything up.' },
  ],
  headset: [
    { ...RAIN, id: 'kitamori-rainshadow-headset', name: 'Rainshadow headset', cups: 'threadless', size: 1.125, style: 'plain', says: 'One pale line round each cup, so you can see that it is turning.' },
    { ...SEROW, id: 'kitamori-kamoshika-headset', name: 'Kamoshika headset, 1⅛"', cups: 'threaded', size: 1.125, style: 'plain', says: 'Rare even among the rare. Half of them are holding up garden gates.' },
  ],
  post: [
    { ...ROW, id: 'dottie-mast-post', name: 'Boathook seatpost', year: 1996, says: 'Long, straight, and exactly as strong as it looks.' },
  ],
  collar: [
    { ...ROW, id: 'dottie-bowline-collar', name: 'Bowline seat collar', year: 1994, style: 'bolt', says: 'Doesn\'t slip, and comes undone when you ask.' },
    { ...LACE, id: 'koronka-garter-collar', name: 'Garter seat collar', year: 2018, style: 'bolt', saves: 8, says: 'Yes, they know.' },
  ],
  skewers: [
    { ...ROW, id: 'dottie-latchpin-skewers', name: 'Latchpin skewers', year: 1996, style: 'qr', says: 'The green dot goes outside. That is how you know you did it.' },
    { ...LACE, id: 'koronka-hairpin-skewers', name: 'Hairpin skewers', year: 2019, style: 'qr', saves: 20, says: 'Less than half an ounce a side, and three triangles in each.' },
    { ...RAIN, id: 'kitamori-rainshadow-skewers', name: 'Rainshadow skewers', style: 'qr', says: 'Closes with a push of the palm and a feeling of having done it properly.' },
    { ...SEROW, id: 'kitamori-kamoshika-skewers', name: 'Kamoshika skewers', style: 'qr', says: 'The same pair has been through five bikes. So will these.' },
  ],
  pedals: [
    { ...RAIN, id: 'kitamori-rainshadow-pedals', name: 'Rainshadow clip-in pedals', size: [0.074, 0.072], saves: 25, says: 'Click. There is a second click, for letting go. Learn that one first.' },
    { ...SEROW, id: 'kitamori-kamoshika-pedals', name: 'Kamoshika pedals', size: [0.1, 0.082], color: 0x2a2c30, says: 'A cage with teeth. Every shin of 1983 knew it by name.' },
  ],
};
// The boxed sets: what goes in each (PARTS.drivetrain). frontShifter is worked out from the pair.
export const SET_BOXES = [
  { by: 'dottie', id: 'dottie-rowlock', name: 'Rowlock 1×8, friction', year: 1995, color: 0xd3d6db, parts: { cranks: 'dottie-oar-cranks', frontMech: 'none', rearMech: 'dottie-rowlock-rd', cassette: 'kitamori-rainshadow-11-30', chain: 'kitamori-rainshadow-chain', shifters: 'dottie-belay-thumb' } },
  { by: 'koronka', id: 'koronka-lace', name: 'Lace 1×12', year: 2021, color: 0x2f6fc4, parts: { cranks: 'koronka-crankset-32', frontMech: 'none', rearMech: 'koronka-lace-rd', cassette: 'koronka-lace-10-52', chain: 'koronka-thread-chain', shifters: 'koronka-picot-trigger' } },
  { by: 'kitamori', id: 'kitamori-rainshadow', name: 'Rainshadow 3×8', year: 1995, color: 0x7f8c9b, parts: { cranks: 'kitamori-rainshadow-cranks', frontMech: 'kitamori-rainshadow-fd', rearMech: 'kitamori-rainshadow-rd', cassette: 'kitamori-rainshadow-11-30', chain: 'kitamori-rainshadow-chain', shifters: 'kitamori-rainshadow-shifters' } },
  { by: 'kitamori', id: 'kitamori-kamoshika', name: 'Kamoshika 3×6, friction', year: 1982, color: 0xd9dce1, parts: { cranks: 'kitamori-kamoshika-cranks', frontMech: 'kitamori-kamoshika-fd', rearMech: 'kitamori-kamoshika-rd', cassette: 'kitamori-kamoshika-14-30', chain: 'kitamori-rainshadow-chain', shifters: 'kitamori-kamoshika-shifters' } },
  { by: 'knurl', id: 'knurl-landslide', name: 'Landslide 1×12', year: 2020, color: 0x232428, parts: { cranks: 'knurl-landslide-cranks', frontMech: 'none', rearMech: 'knurl-landslide-rd', cassette: 'knurl-landslide-10-52', chain: 'knurl-landslide-chain', shifters: 'knurl-landslide-trigger' } },
  { by: 'kitamori', id: 'kitamori-towpath', name: 'Towpath 2×11, for drop bars', year: 2020, color: 0x35373b, parts: { cranks: 'kitamori-towpath-cranks', frontMech: 'kitamori-towpath-fd', rearMech: 'kitamori-towpath-rd', cassette: 'kitamori-towpath-11-34', chain: 'kitamori-towpath-chain', shifters: 'kitamori-towpath-paddles' } },
];
// Dottie does everything in eleven colors, and these are five; Koronka dyes theirs.
const ROWS = { Polished: { color: 0xd3d6db, accent: 0x1f5c52 }, 'Lake Green': { color: 0x2a6a5e, accent: 0xe2e5ea }, Rust: { color: 0xa8502c, accent: 0xe2e5ea }, 'Night Water': { color: 0x26304a, accent: 0xc9a24a }, Black: { color: 0x26272b, accent: 0xc9a24a } };
const LACES = { Cornflower: { color: 0x2f6fc4 }, Poppy: { color: 0xc8322c }, Rye: { color: 0xc9a24a }, Violet: { color: 0x6f42b0 }, Meadow: { color: 0x3f8f4c }, Black: { color: 0x26272b } };
const BOWL = { Cream: 0xe9e6dc, 'Hot Pink': 0xe8488f, Mint: 0x8fd0b4, Orange: 0xe8702a, 'Sky Blue': 0x6fb1dc, Black: 0x1e1f22 }, DEEP = { Black: 0x1e1f22, Silver: 0xc9cdd3, 'Pool Blue': 0x2f86b8, 'Lane Rope Red': 0xc22d2e, Pewter: 0x7b8087, 'Diving Gold': { color: 0x81684f, finish: 'Diving Bronze' } }, TUB = { Silver: 0xc4c8ce, Black: 0x1e1f22, Pewter: 0x7b8087, 'Brown Bronze': 0x81684f, White: 0xeeeeea, 'Hazard Orange': 0xee5a24, Violet: 0x6b3fa0 }, HOLED = { Silver: 0xc9cdd3, Black: 0x1e1f22, Pewter: 0x7b8087, 'Brown Bronze': 0x81684f };
export const SET_COLOURS = { 'goodenough-soup-bowl': ['Cream', BOWL], 'roundabout-deep-end-43': ['Black', DEEP], ...Object.fromEntries(['', '-24', '-44', '-56'].map(d => [`prickle-tub-thumper${d}`, ['Silver', TUB]])), 'mostlyair-colander': ['Silver', HOLED], 'mostlyair-colander-52': ['Silver', HOLED], ...Object.fromEntries(Object.entries(SET_PARTS).filter(([slot]) => !['chain', 'rotors'].includes(slot)).flatMap(([, list]) => list).flatMap(p => p.house === 'rowlock' ? [[p.id, ['Polished', ROWS]]] : p.house === 'lace' ? [[p.id, ['Cornflower', LACES]]] : [])) };
