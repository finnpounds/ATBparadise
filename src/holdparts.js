// Grips, tape, saddles and bars of the made-up makers' own (Finn, 2026-12-28: "the full parts and frames re-do"; and "more is better I love loot"). Looks: holds.js. Same words as makerparts.js.
// No part is a copy of a real one. Widths, sweeps and comforts are guesses beside the nearest real part's; saves is in grams beside an everyday part of the kind, a guess as well.
export const HOLD_PARTS = {
  grips: [
    { by: 'birchall', id: 'birchall-washer-grips', name: 'Offcut grips', year: 1978, color: 0x8a4f22, look: { grip: 'washers' }, grade: 3, says: 'What is left round the edge of a saddle, stamped into rings. Nothing is thrown away. It is not that sort of house.' },
    { by: 'thistledown', id: 'thistledown-twine-grips', name: 'Twine grips, shellacked', year: 1994, color: 0xc79a5a, look: { grip: 'twine' }, grade: 2, says: 'Forty feet of string and three coats. The third coat is patience.' },
    { by: 'tsuru', id: 'tsuru-cane-grips', name: 'Cane grips', year: 1971, color: 0xd2b06c, look: { grip: 'cane' }, grade: 3, says: 'Cut in the eleventh month, when the bamboo has stopped thinking about growing.' },
    { by: 'swann', id: 'swann-handle-grips', name: 'Coffee Pot grips', year: 1949, color: 0x2e1c14, look: { grip: 'handle' }, grade: 4, says: 'So that you would not burn your hand. Nobody has, on a bicycle, but they kept the wood.' },
    { by: 'mostlyair', id: 'air-colander-grips', name: 'Pepper Pot grips', year: 1984, color: 0x26262a, saves: 12, look: { grip: 'pepper' }, grade: 2, says: 'Eighty-one holes a side. Your palms come off looking like a golf ball.' },
    { by: 'kitewright', id: 'kite-facet-grips', name: 'Facet grips', year: 2017, color: 0x2a2c31, accent: 0xe8562a, look: { grip: 'facets' }, grade: 2, says: 'Forty-two flat places. Your hand picks the ones it likes.' },
    { by: 'violet', id: 'violet-dusk-grips', name: 'Dusk lock-ons', year: 1994, color: 0x1c1c1e, accent: 0x6b3fb4, look: { grip: 'fins' }, grade: 3, says: 'The rubber wore out in 1996. People kept the clamps.' },
    { by: 'kuma', id: 'kuma-paw-grips', name: 'Paw grips', year: 1991, color: 0x1c1c1e, look: { grip: 'paws' }, grade: 1, says: 'Same rubber as the tires, and the same bear.' },
    { by: 'trailmix', id: 'trailmix-gorp-grips', name: 'Gorp grips', year: 1989, color: 0x2c2c30, look: { grip: 'gorp' }, grade: 1, says: 'No two bumps alike. They ran out of the good ones and kept going.' },
    { by: 'haguruma', id: 'haguruma-banked-grips', name: 'Banked track grips', year: 1977, color: 0xc23a2b, look: { grip: 'track' }, grade: 2, says: 'Long and thin and very sticky. The keepers of the track say do not leave them in the sun.' },
    { by: 'goodenough', id: 'goodenough-plenty-grips', name: 'Plenty grips', year: 2021, color: 0x34363a, look: { grip: 'dot' }, grade: 0, says: 'Hold here.' },
    { by: 'manubrio', id: 'manubrio-nastro-tape', name: 'Nastro cork tape, white', year: 1986, color: 0xeceae2, look: { grip: 'tape' }, grade: 2, says: 'White for one day. After that it is yours.' },
    { by: 'mirabelle', id: 'mirabelle-bleuet-tape', name: 'Bleuet cotton tape', year: 1958, color: 0x2c56c8, look: { grip: 'tape' }, grade: 1, says: 'Cornflower blue, then sky blue, then whatever the weather was.' },
    { by: 'palmreader', id: 'palmreader-long-night-tape', name: 'Long Night padded tape', year: 2014, color: 0x4a4f57, look: { grip: 'tape' }, grade: 1, says: 'You will meet a stranger. They will ask what tape that is.' },
  ],
  saddle: [
    { by: 'birchall', id: 'birchall-wren-saddle', name: 'Wren', year: 1968, color: 0xa8672c, w: 0.172, comfort: 8, look: { saddle: 'wren' }, grade: 2, says: 'Shorter and rounder than the Curate. One of the daughters drew it, and it outsells his.' },
    { by: 'nonna', id: 'nonna-merenda-saddle', name: 'Merenda', year: 1982, color: 0x7a4a2a, w: 0.156, comfort: 8, look: { saddle: 'merenda' }, saves: -40, grade: 2, says: 'Merenda is what you have at four o\'clock. Sit. There is more.' },
    { by: 'porch', id: 'porch-glider-saddle', name: 'Glider', year: 2009, color: 0x8f5a30, w: 0.182, comfort: 9, look: { saddle: 'glider' }, saves: -160, grade: 3, says: 'Laced up the middle, sprung at the back. Goes quiet when you stop talking.' },
    { by: 'mirabelle', id: 'mirabelle-bleuet-saddle', name: 'Bleuet saddle', year: 1956, color: 0xd9c7a2, w: 0.158, comfort: 8, look: { saddle: 'bleuet' }, grade: 3, says: 'Three cornflowers. You sit on none of them. They were very careful about that.' },
    { by: 'pemberton', id: 'pemberton-parlour-saddle', name: 'Parlour mattress saddle', year: 1936, color: 0x4a2a26, w: 0.205, comfort: 9, look: { saddle: 'parlour' }, saves: -350, grade: 1, says: 'Six buttons, two springs, and it sighs when you get on.' },
    { by: 'thistledown', id: 'thistledown-meadow-saddle', name: 'Meadow, waxed cotton', year: 2003, color: 0x7f8a5c, w: 0.165, comfort: 8, look: { saddle: 'meadow' }, grade: 3, says: 'Wax it in spring. It smells of a tent, in a good year.' },
    { by: 'haguruma', id: 'haguruma-banked-saddle', name: 'Banked track saddle', year: 1977, color: 0x1c1c1e, w: 0.132, comfort: 4, look: { saddle: 'banked' }, saves: 60, grade: 2, says: 'Comfortable for four laps. A race is four laps.' },
    { by: 'goodenough', id: 'goodenough-plenty-saddle', name: 'Plenty saddle', year: 2021, color: 0x34363a, w: 0.15, comfort: 6, look: { saddle: 'plenty' }, saves: -30, grade: 0, says: 'The dot is where you sit.' },
    { by: 'kitewright', id: 'kite-sled-saddle', name: 'Sled', year: 2018, color: 0x2a2c31, accent: 0xe8562a, w: 0.142, comfort: 6, look: { saddle: 'sled' }, saves: 90, grade: 3, says: 'Points where you are going, in case you forget.' },
    { by: 'violet', id: 'violet-dusk-saddle', name: 'Dusk suede saddle', year: 1994, color: 0x5a35a0, w: 0.138, comfort: 5, look: { saddle: 'dusk' }, saves: 50, grade: 4, says: 'You will know who else has one. It comes off on your shorts.' },
    { by: 'bigtimber', id: 'bigtimber-stump-saddle', name: 'Stump, splatter', year: 1993, color: 0x26262a, w: 0.16, comfort: 7, look: { saddle: 'stump' }, saves: -50, grade: 1, says: 'They had the paint out anyway.' },
  ],
  // The words are the ones above the bars in catalogue.js. brace: a tube across, so many metres out along the bar; accent on one of those is its pad.
  bars: [
    { by: 'bigtimber', id: 'bigtimber-windfall-bar', name: 'Windfall braced bar', year: 1995, type: 'sweep', width: 760, rise: 95, sweep: 10, back: 40, stem: 60, brace: 0.17, color: 0x1c1c1e, accent: 0x3fa7a0, saves: -120, grade: 2, says: 'The bar across the middle is for strength. The pad on it is for your chest.' },
    { by: 'swann', id: 'swann-promenade-bar', name: 'Promenade bar', year: 1951, type: 'sweep', width: 540, rise: 45, sweep: 72, back: 195, stem: 100, color: 0xdfe2e7, saves: -40, grade: 4, says: 'Raise your hat on the left, ring on the right. There is no other way to hold it.' },
    { by: 'knurl', id: 'knurl-landslide-bar', name: 'Landslide carbon bar', year: 2019, type: 'sweep', width: 800, rise: 20, sweep: 8, back: 35, stem: 50, trim: 'bands', accent: 0xe8742c, color: 0x1c1c1e, saves: 110, grade: 3, says: 'Comes eight hundred wide. There is a line printed on it where everybody cuts it.' },
    { by: 'kitewright', id: 'kite-gull-bar', name: 'Gull bar', year: 2016, type: 'sweep', width: 770, rise: 55, sweep: 24, back: 85, stem: 60, trim: 'bands', accent: 0xe8562a, color: 0x9a9ea6, saves: 30, grade: 3, says: 'Look at it from the front, from a little way off, with your eyes half shut.' },
    { by: 'violet', id: 'violet-dusk-bar', name: 'Dusk flat bar', year: 1994, type: 'sweep', width: 570, rise: 0, sweep: 6, back: 18, stem: 120, trim: 'grooves', color: 0x6b3fb4, saves: 40, grade: 3, says: 'As wide as people were in 1994.' },
    { by: 'mostlyair', id: 'air-whistle-bar', name: 'Whistle bar', year: 1988, type: 'sweep', width: 560, rise: 0, sweep: 5, back: 14, stem: 120, trim: 'grooves', color: 0xd3d6db, saves: 90, grade: 2, says: 'Not drilled. Even they have a line. It is filed very thin, just short of the line.' },
    { by: 'lavalamp', id: 'lavalamp-ropey-bar', name: 'Pahoehoe bar', year: 2008, type: 'sweep', width: 740, rise: 60, sweep: 48, back: 165, stem: 80, trim: 'rings', color: 0x26262a, grade: 2, says: 'Named for the kind of lava that goes slowly and gets there.' },
    { by: 'goodenough', id: 'goodenough-plenty-bar', name: 'Plenty riser bar', year: 2021, type: 'sweep', width: 720, rise: 30, sweep: 9, back: 30, stem: 70, color: 0x34363a, saves: -80, grade: 0, says: 'It is the same bar as the good one, with less written on it.' },
    { by: 'haguruma', id: 'haguruma-banked-bar', name: 'Banked track drop bar', year: 1977, type: 'drop', width: 390, flare: 0, stem: 100, reach: 82, drop: 155, trim: 'sleeve', color: 0xd8dbe0, saves: -30, grade: 3, says: 'There is nowhere on it to put your hands and look about you. That is on purpose.' },
    { by: 'mirabelle', id: 'mirabelle-longue-route-bar', name: 'Longue Route drop bar', year: 1957, type: 'drop', width: 420, flare: 12, stem: 90, reach: 95, drop: 125, rise: 18, out: 6, trim: 'rings', color: 0xd2d4d4, grade: 3, says: 'Four places for your hands, for four times of night.' },
  ],
};
export const HOLD_COLOURS = {
  'kuma-paw-grips': ['Black', { Black: 0x1c1c1e, Red: 0xb3261e, Gray: 0x8a8d90 }], 'kite-facet-grips': ['Graphite', { Graphite: 0x2a2c31, Bone: 0xe6dfcd, Moss: 0x5d6b46 }],
  'haguruma-banked-grips': ['Red', { Red: 0xc23a2b, Blue: 0x2f5fb0, Clear: 0xdfe6e8, Yellow: 0xe2b93b }], 'thistledown-twine-grips': ['Amber', { Amber: 0xc79a5a, Natural: 0xe2d4b0, 'Moss and amber': 0x7a7a42 }],
  'palmreader-long-night-tape': ['Slate', { Slate: 0x4a4f57, Tan: 0xb98a56, Rust: 0xa0522d, 'Pine green': 0x3b5a45 }], 'trailmix-gorp-grips': ['Black', { Black: 0x2c2c30, Gum: 0xb07a45, Purple: 0x5c4a8a }],
  'birchall-wren-saddle': ['Honey', { Honey: 0xa8672c, Black: 0x1c1c1e, Green: 0x2d4a36 }], 'thistledown-meadow-saddle': ['Olive', { Olive: 0x7f8a5c, Slate: 0x5b6570, Rust: 0x9a4f30 }],
  'nonna-merenda-saddle': ['Brown', { Brown: 0x7a4a2a, Cream: 0xe8dcc0, Black: 0x1c1c1e }], 'bigtimber-stump-saddle': ['Black', { Black: 0x26262a, Teal: 0x1f5a5e }],
  'kite-gull-bar': ['Titanium gray', { 'Titanium gray': 0x9a9ea6, Black: 0x1c1c1e }],
};
