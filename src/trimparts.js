// Pedals, lamps and the small hardware of the made-up makers' own (Finn, 2026-12-28, 20:37Z: "I want to go for the full parts and frames re-do"; that morning: "lots of stuff for every item class"). Shapes: trimshapes.js. Weights, lumens, strengths and drags
// are guesses in the range of the ones already there.
const REDS = { Red: 0xc02a24 };
const flatPins = [[-0.72, 0.88], [-0.24, 0.92], [0.24, 0.92], [0.72, 0.88]];
export const TRIM_PARTS = {
  pedals: [
    { by: 'rondella', id: 'rondella-cavalcata-pedals', name: 'Cavalcata pedals, clips and straps', year: 1979, size: [0.09, 0.062], color: 0xd9dce1, look: { pedal: 'clips' }, strap: 0x8a4a26, saves: -30, grade: 3, says: 'You put your foot in a stirrup. That was the idea.' },
    { by: 'haguruma', id: 'haguruma-banked-pedals', name: 'Banked track pedals, clips and straps', year: 1977, size: [0.086, 0.058], color: 0xd3d6db, look: { pedal: 'clips', slim: true }, strap: 0xb3261e, saves: 20, grade: 3, says: 'Pull the strap. Now you are going until they say you can stop.' },
    { by: 'pemberton', id: 'pemberton-parlour-pedals', name: 'Parlour rubber pedals', year: 1938, size: [0.096, 0.082], color: 0xc4c8cf, look: { pedal: 'rubber' }, saves: -120, grade: 1, says: 'Kind to good shoes. Reflectors came in 1947, after a cow.' },
    { by: 'hobday', id: 'hobday-doorstep-pedals', name: 'Doorstep pedals', year: 2009, size: [0.098, 0.074], color: 0xc2a05a, look: { pedal: 'bars' }, saves: -180, grade: 4, says: 'Wears down in the middle, the way a good step does.' },
    { by: 'kilnstreet', id: 'kiln-saucer-pedals', name: 'Saucer pedals', year: 2015, size: [0.104, 0.104], color: 0xefe6cf, accent: 0x5fb5ad, look: { pedal: 'disc' }, saves: -60, grade: 3, says: 'Round. There is no wrong way to put your foot on a circle.' },
    { by: 'bigtimber', id: 'bigtimber-log-end-pedals', name: 'Log End pedals', year: 1996, size: [0.112, 0.112], color: 0x26262a, accent: 0x3fa7a0, look: { pedal: 'disc', pins: true }, saves: -150, grade: 2, says: 'They rode a lot of logs. They wanted something to stand on after.' },
    { by: 'knurl', id: 'knurl-landslide-pedals', name: 'Landslide pedals', year: 2020, size: [0.112, 0.108], color: 0x232428, thin: { k: 0.022, waist: 0.12, ribs: 2, edge: 0.0088, mid: 0.0125, pins: [...flatPins, [0.9, 0.5]] }, saves: 40, grade: 2, says: 'Ten pins a side. Shin guards sold separately, by a different company, that they also own.' },
    { by: 'nobbut', id: 'nobbut-gritstone-pedals', name: 'Gritstone pedals', year: 2016, size: [0.106, 0.102], color: 0x2a5fa8, thin: { k: 0.015, waist: 0.0, ribs: 4, edge: 0.0125, mid: 0.0165, pins: [...flatPins, [0.92, 0.45]] }, saves: 5, grade: 3, says: 'They stay where they are put. So do you.' },
    { by: 'goodenough', id: 'goodenough-plenty-pedals', name: 'Plenty plastic pedals', year: 2021, size: [0.104, 0.104], color: 0x34363a, thin: { k: 0.02, waist: 0.0, ribs: 2, edge: 0.015, mid: 0.019, pins: flatPins }, saves: 10, grade: 0, says: 'Plastic. It does not hurt as much, and it does not cost as much, and they float.' },
    { by: 'muckle', id: 'muckle-doormat-pedals', name: 'Doormat pedals', year: 2012, size: [0.122, 0.12], color: 0x5f6b3a, thin: { k: 0.012, waist: 0.0, ribs: 3, edge: 0.0105, mid: 0.0145, pins: [...flatPins, [0.92, 0.5]] }, saves: -40, grade: 1, says: 'For feet. Any feet. Bring the lot.' },
  ],
  light: [
    { by: 'pample', id: 'pample-obus-lamp', name: 'Obus dynamo lamp', year: 2012, lumens: 180, beam: 22, tint: 0xffe6c0, mount: 'crown', power: 'dynamo', style: 'bullet', color: 0xdfe2e7, grade: 2, says: 'A chrome drop. Inside it is quite modern and will not talk about it.' },
    { by: 'owlight', id: 'owlight-storm-lantern', name: 'Storm Lantern', year: 1986, lumens: 90, beam: 60, tint: 0xffc983, mount: 'bar', power: 'battery', style: 'lantern', color: 0x7a2f2a, grade: 1, says: 'Lights your hands, your wheel, and both sides of the path. Everything likes to be seen by it.' },
    { by: 'gluhwurm', id: 'gluhwurm-two-suns', name: 'Two Suns', year: 2021, lumens: 2400, beam: 36, tint: 0xf8f8ff, mount: 'bar', power: 'battery', style: 'suns', color: 0x2a2c31, grade: 3, says: 'The manual has a page about moths and a page about pilots.' },
    { by: 'kitewright', id: 'kite-headland-lamp', name: 'Headland lamp', year: 2019, lumens: 900, beam: 24, tint: 0xf2f5ff, mount: 'bar', power: 'battery', style: 'kite', color: 0x9a9ea6, accent: 0xe8562a, grade: 3, says: 'You see it, then you see the road, then you see why.' },
    { by: 'hobday', id: 'hobday-carriage-lamp', name: 'Carriage lamp', year: 2006, lumens: 60, beam: 42, tint: 0xffbf72, mount: 'bar', power: 'battery', style: 'carriage', color: 0xc2a05a, grade: 4, says: 'Off a cart, he says. Which cart, he does not say.' },
    { by: 'goodenough', id: 'goodenough-plenty-light', name: 'Plenty light', year: 2022, lumens: 300, beam: 26, tint: 0xf4f6ff, mount: 'bar', power: 'battery', style: 'puck', color: 0x34363a, accent: 0xeadfc6, grade: 0, says: 'On. Off.' },
  ],
  spokes: [
    { by: 'nabenwerk', id: 'nabenwerk-one-page-spokes', name: 'One Page spokes', year: 1986, gauge: [2, 1.8], strength: 1.3, color: 0xc9cdd3, grade: 2, says: 'The brochure says: spoke.' },
    { by: 'marrow', id: 'marrow-harp-spokes', name: 'Harp spokes, titanium', year: 2003, gauge: [2, 1.6], strength: 1.15, color: 0x9c9a94, grade: 4, says: 'Pluck one. They come tuned to G.' },
    { by: 'violet', id: 'violet-dusk-spokes', name: 'Dusk spokes, purple', year: 1995, gauge: [2, 1.8], strength: 0.95, color: 0x6b3fb4, grade: 3, says: 'Thirty-two in a wheel. Count them, some of them are holding on out of loyalty.' },
    { by: 'goodenough', id: 'goodenough-plenty-spokes', name: 'Plenty black spokes', year: 2019, gauge: [2, 2], strength: 1, color: 0x26272b, grade: 0, says: 'Thirty-two of them, most days.' },
  ],
  nipples: [
    { by: 'hobday', id: 'hobday-pin-nipples', name: 'Pin brass nipples', year: 2007, color: 0xb8924c, grade: 2, says: 'Turned from the same rod as the hands of a hall clock.' },
    { by: 'kilnstreet', id: 'kiln-seed-nipples', name: 'Seed nipples, enamel', year: 2016, color: 0x5fb5ad, grade: 3, says: 'Sixty-four tiny jobs. They put one potter on it, who asked for it.' },
    { by: 'redferrule', id: 'redferrule-berry-nipples', name: 'Berry nipples', year: 2010, color: 0xb5283a, grade: 1, says: 'Sold in a paper bag. There are always sixty-five.' },
  ],
  ferrules: [
    { by: 'redferrule', id: 'redferrule-the-ferrule', name: 'The red ferrule', year: 2006, color: 0xc8202a, end: 0xc8202a, grade: 2, says: 'The one the shop is named for. Nobody can explain why it makes the bike better. It makes the bike better.' },
    { by: 'hobday', id: 'hobday-collar-stud-ferrules', name: 'Collar Stud ferrules', year: 2008, color: 0xc2a05a, end: 0xc2a05a, grade: 3, says: 'He turned them for a shirt first.' },
    { by: 'kitewright', id: 'kite-tail-ferrules', name: 'Tail ferrules and ends', year: 2019, color: 0x9a9ea6, end: 0xe8562a, grade: 2, says: 'Gray at the frame, orange at the very end, so that you know where the cable stops.' },
    { by: 'kilnstreet', id: 'kiln-bead-ferrules', name: 'Bead ferrules, enamel', year: 2014, color: 0xefe6cf, end: 0x5fb5ad, grade: 3, says: 'Chips if you drop one. They send a spare.' },
  ],
  ringBolts: [
    { by: 'kilnstreet', id: 'kiln-button-bolts', name: 'Button chainring bolts, enamel', year: 2013, material: 'steel', color: 0xefe6cf, grade: 3, says: 'Four buttons and one that does not match. On purpose, they say.' },
    { by: 'marrow', id: 'marrow-knuckle-bolts', name: 'Knuckle chainring bolts, titanium', year: 2001, material: 'titanium', color: 0xa3a19b, grade: 3, says: 'In a matchbox, in cotton wool.' },
    { by: 'redferrule', id: 'redferrule-candy-bolts', name: 'Candy chainring bolts', year: 2011, material: 'alloy', color: 0xc8202a, grade: 1, says: 'Do not over-tighten. Do not eat.' },
    { by: 'overbite', id: 'overbite-molar-bolts', name: 'Molar chainring bolts', year: 2016, material: 'steel', color: 0x2f3136, grade: 1, says: 'Five at the back where nobody looks.' },
  ],
  crankCaps: [
    { by: 'kilnstreet', id: 'kiln-petit-four-caps', name: 'Petit Four crank caps, enamel', year: 2012, spindle: 'square', style: 'dust', color: 0x5fb5ad, grade: 3, says: 'Two to a box. The box is nicer than it has to be as well.' },
    { by: 'hobday', id: 'hobday-escutcheon-caps', name: 'Escutcheon crank caps', year: 2005, spindle: 'square', style: 'dust', color: 0xc2a05a, grade: 3, says: 'It is the little plate that goes round a keyhole. There is no keyhole.' },
    { by: 'swann', id: 'swann-tea-caddy-caps', name: 'Caddy crank caps', year: 1951, spindle: 'square', style: 'dust', color: 0xe2e5ea, grade: 4, says: 'Off the lid of the smallest caddy. You could still get tea in there.' },
    { by: 'whetstone', id: 'whetstone-puller-caps', name: 'Self-pulling crank bolts', year: 1992, spindle: 'square', style: 'extractor', color: 0xd3d6db, grade: 2, says: 'One wrench, on and off, for ever. Al keeps his in his shirt.' },
    { by: 'kitewright', id: 'kite-spinner-cap', name: 'Spinner preload cap', year: 2018, spindle: 'external', style: 'bolt', color: 0xe8562a, grade: 2, says: 'Finger tight. A small finger.' },
    { by: 'koronka', id: 'koronka-thimble-cap', name: 'Thimble preload cap', year: 2017, spindle: 'external', style: 'bolt', color: 0x2f6fc4, grade: 2, says: 'Weighs nothing and does one thing once.' },
  ],
  kickstand: [
    { by: 'nabenwerk', id: 'nabenwerk-stork', name: 'Stork', year: 1968, mount: 'center', weight: 270, color: 0xd6d9de, grade: 2, says: 'The brochure says: leg.' },
    { by: 'packhorse', id: 'packhorse-mule-stand', name: 'Mule Stand, two legs', year: 2004, mount: 'double', weight: 640, color: 0x2a2b2e, grade: 1, says: 'You can load it, unload it, and shout at it, and it will not move.' },
    { by: 'thistledown', id: 'thistledown-picnic-stand', name: 'Picnic stand', year: 1998, mount: 'rear', weight: 290, color: 0xb9bdc4, grade: 1, says: 'So the bike can look at the view as well.' },
  ],
  brakeHousing: [
    { by: 'noodle', id: 'noodle-cotton-brake', name: 'Cotton brake housing', year: 1996, kind: 'brake', drag: 0.2, skin: 'woven', color: 0xc89a4e, grade: 2, says: 'Woven over the top, like the cord on an old lamp.' },
    { by: 'noodle', id: 'noodle-cotton-shift', name: 'Cotton shift housing', year: 1996, kind: 'shift', drag: 0.16, skin: 'woven', color: 0xc89a4e, grade: 2, says: 'The same cord, thinner. Someone at the mill does shoelaces as well.' },
    { by: 'redferrule', id: 'redferrule-candy-cane-housing', name: 'Candy cane housing', year: 2009, kind: 'both', drag: 0.14, skin: 'cane', color: 0xf0ece4, grade: 2, says: 'One stripe, all the way round, all the way down. You will follow it with your eye.' },
    { by: 'kasumi', id: 'kasumi-morning-housing', name: 'Morning Mist housing', year: 2003, kind: 'both', drag: 0.09, skin: 'clear', color: 0x8fa9b8, grade: 3, says: 'You can see their work, for once.' },
    { by: 'goodenough', id: 'goodenough-plenty-housing', name: 'Plenty housing', year: 2020, kind: 'both', drag: 0.34, color: 0x3a3c40, grade: 0, says: 'It has a cable in it.' },
  ],
};
export const TRIM_COLOURS = {
  'kiln-saucer-pedals': ['Cream', { Cream: 0xefe6cf, 'Duck Egg': 0x9fc6bf, 'Pan Blue': 0x2f5f9e, Tomato: 0xc4402f }], 'nobbut-gritstone-pedals': ['Blue', { Blue: 0x2a5fa8, Black: 0x26272b, Silver: 0xc4c8cf, ...REDS }],
  'muckle-doormat-pedals': ['Moss', { Moss: 0x5f6b3a, Black: 0x26272b, Slate: 0x5b6570 }], 'goodenough-plenty-pedals': ['Charcoal', { Charcoal: 0x34363a, Mint: 0x9fd0bc, Bone: 0xe6dfcd, Rust: 0xa8502c }],
  'owlight-storm-lantern': ['Barn Red', { 'Barn Red': 0x7a2f2a, Green: 0x2d4a3c, Tin: 0xa9adb3 }], 'kiln-seed-nipples': ['Duck Egg', { 'Duck Egg': 0x5fb5ad, Cream: 0xefe6cf, Tomato: 0xc4402f, 'Pan Blue': 0x2f5f9e }],
  'kiln-button-bolts': ['Cream', { Cream: 0xefe6cf, 'Duck Egg': 0x5fb5ad, Tomato: 0xc4402f, 'Pan Blue': 0x2f5f9e }], 'kiln-petit-four-caps': ['Duck Egg', { 'Duck Egg': 0x5fb5ad, Cream: 0xefe6cf, Tomato: 0xc4402f, 'Pan Blue': 0x2f5f9e }],
  'noodle-cotton-brake': ['Amber', { Amber: 0xc89a4e, Black: 0x35363a, Green: 0x3f5f4a, Rust: 0xa8502c, Sky: 0x7fa3bd }], 'noodle-cotton-shift': ['Amber', { Amber: 0xc89a4e, Black: 0x35363a, Green: 0x3f5f4a, Rust: 0xa8502c, Sky: 0x7fa3bd }],
  'koronka-thimble-cap': ['Cornflower', { Cornflower: 0x2f6fc4, Poppy: 0xc8322c, Violet: 0x6f42b0, Meadow: 0x3f8f4c, Black: 0x26272b }],
};
