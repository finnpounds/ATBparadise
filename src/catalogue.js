// Real frames and components, by slot. Names, years and sizes describe real products; the other
// numbers are what the game needs to draw a simple version of each and to work out how it rides.
//
// Checked against a source on 2026-12-16: Shimano XTR and Deore XT generation years (Shimano's own
// history pages; where sources differ by a year the Shimano date is used), the V-brake arriving with
// XTR M950, and the bar numbers for the Bosco, Moth Bar (60° sweep is from one shop), Ron's Ortho
// (width only), Seine, B923 Bullmoose, PBJ and Towel Rack, plus the Billy Bonkers, DTH and Rat Trap
// Pass tyre sizes. The Fuji Sundance, Specialized Hardrock and Crust Romanceür are Finn's own bikes, from his photos:
// the Fuji and Hardrock years are guesses; the Romanceür is listed as a 650b frameset for 2022 (Bike Insights).
// The second batch of parts (Marin Pine Mountain onwards in each list) is from memory apart from the SnackBar,
// Losco and Osprey numbers and the Dart Classic size.
// Everything else is from memory and still wants checking: frame years, frame
// geometry (generic for the type, not from catalogues), frame colours, chainring and cog sizes,
// the other tyres, saddles, grips, pedals and racks. `back` on a bar (how far the grips sit behind the clamp, mm)
// is an estimate except on the Bosco.

const mtb = { wheel: '26', stack: 0.58, reach: 0.40, slope: 0, headAngle: 71, headTube: 0.12, chainstay: 0.43, bbDrop: 0.04, fat: 1 };

export const PARTS = {
  frame: [
    { ...mtb, id: 'gt-karakoram-92', brand: 'GT', name: 'Karakoram', year: 1992, size: '20"', color: 0x3f4f2c, triple: true },
    { ...mtb, id: 'specialized-stumpjumper-92', brand: 'Specialized', name: 'Stumpjumper', year: 1992, size: '19"', color: 0xb3261e },
    { ...mtb, id: 'bridgestone-mb1-93', brand: 'Bridgestone', name: 'MB-1', year: 1993, size: '19"', color: 0x2a4d8f, slope: 0.02 },
    { ...mtb, id: 'trek-970-93', brand: 'Trek', name: '970', year: 1993, size: '19.5"', color: 0x4b2a6b },
    { ...mtb, id: 'kona-explosif-93', brand: 'Kona', name: 'Explosif', year: 1993, size: '19"', color: 0x1f6f78, slope: 0.08 },
    { ...mtb, id: 'fat-chance-yo-eddy-91', brand: 'Fat Chance', name: 'Yo Eddy!', year: 1991, size: '19"', color: 0xc7d32a, slope: 0.03 },
    { ...mtb, id: 'cannondale-m800-92', brand: 'Cannondale', name: 'M800', year: 1992, size: '20"', color: 0x2a6bd8, fat: 1.7 },
    { ...mtb, id: 'ritchey-p23-91', brand: 'Ritchey', name: 'P-23', year: 1991, size: '19"', color: 0xc8102e, slope: 0.02 },
    { ...mtb, id: 'fuji-sundance', brand: 'Fuji', name: 'Sundance', year: 1992, size: '19"', color: 0x1f5f3f },
    { ...mtb, id: 'specialized-hardrock', brand: 'Specialized', name: 'Hardrock', year: 1993, size: '18"', color: 0x6a4fa3, forkColor: 0xc23a5e },
    { ...mtb, id: 'crust-romanceur', brand: 'Crust', name: 'Romanceür', year: 2022, size: 'M', color: 0x9d8cc4, wheel: '650b', stack: 0.60, reach: 0.38, slope: 0.02, headAngle: 72, chainstay: 0.44, bbDrop: 0.06 },
    { ...mtb, id: 'crust-evasion', brand: 'Crust', name: 'Evasion', year: 2016, size: 'M', color: 0xd9c8a0, stack: 0.62, reach: 0.38, slope: 0.06, chainstay: 0.45 },
    { ...mtb, id: 'surly-long-haul-trucker', brand: 'Surly', name: 'Long Haul Trucker', year: 2004, size: '54 cm', color: 0x2b2b2e, stack: 0.60, reach: 0.38, slope: 0.02, chainstay: 0.46, bbDrop: 0.055 },
    { ...mtb, id: 'rivendell-clem-smith-jr', brand: 'Rivendell', name: 'Clem Smith Jr.', year: 2015, size: '52 cm', color: 0x3f6f9f, wheel: '650b', stack: 0.66, reach: 0.37, slope: 0.10, headAngle: 69, chainstay: 0.50, bbDrop: 0.06 },
    { ...mtb, id: 'black-mountain-monstercross', brand: 'Black Mountain Cycles', name: 'Monstercross', year: 2008, size: '56 cm', color: 0xe07b2a, wheel: '700c', stack: 0.58, reach: 0.38, headAngle: 72, chainstay: 0.44, bbDrop: 0.07 },
    { ...mtb, id: 'marin-pine-mountain-90', brand: 'Marin', name: 'Pine Mountain', year: 1990, size: '19"', color: 0x1d4e89 },
    { ...mtb, id: 'rocky-mountain-blizzard-92', brand: 'Rocky Mountain', name: 'Blizzard', year: 1992, size: '19"', color: 0xc8102e, slope: 0.03 },
    { ...mtb, id: 'schwinn-high-sierra-86', brand: 'Schwinn', name: 'High Sierra', year: 1986, size: '20"', color: 0x8a8d91, headAngle: 69, chainstay: 0.46 },
    { ...mtb, id: 'diamondback-apex-89', brand: 'Diamondback', name: 'Apex', year: 1989, size: '19"', color: 0x2f2f33 },
    { ...mtb, id: 'gary-fisher-hoo-koo-e-koo-92', brand: 'Gary Fisher', name: 'Hoo Koo E Koo', year: 1992, size: '19"', color: 0x0f7a6c, slope: 0.04 },
    { ...mtb, id: 'miyata-ridge-runner-87', brand: 'Miyata', name: 'Ridge Runner', year: 1987, size: '20"', color: 0x7d1f2a, headAngle: 70, chainstay: 0.45 },
    { ...mtb, id: 'klein-attitude-91', brand: 'Klein', name: 'Attitude', year: 1991, size: '19"', color: 0xd43a6a, fat: 1.8, slope: 0.05 },
    { ...mtb, id: 'univega-alpina-pro-90', brand: 'Univega', name: 'Alpina Pro', year: 1990, size: '19"', color: 0x3d6b4f },
    { ...mtb, id: 'surly-bridge-club', brand: 'Surly', name: 'Bridge Club', year: 2018, size: 'M', color: 0x2f4f7f, wheel: '650b', stack: 0.62, reach: 0.40, slope: 0.08, chainstay: 0.44, bbDrop: 0.06 },
    { ...mtb, id: 'tumbleweed-stargazer', brand: 'Tumbleweed', name: 'Stargazer', year: 2021, size: 'M', color: 0x6b7f5a, wheel: '700c', stack: 0.62, reach: 0.38, slope: 0.08, chainstay: 0.45, bbDrop: 0.07 },
  ],

  // fit: for each wheel size the tyre comes in, [size printed on the sidewall, width in mm].
  // knob: 0 is a slick, 1 is a full knobby.
  tyres: [
    { id: 'panaracer-smoke', brand: 'Panaracer', name: 'Smoke Classic', year: 1990, knob: 1, wall: 'tan', fit: { '26': ['26 × 2.1', 53] } },
    { id: 'specialized-ground-control', brand: 'Specialized', name: 'Ground Control', year: 1988, knob: 0.9, wall: 'black', fit: { '26': ['26 × 1.95', 50] } },
    { id: 'wtb-velociraptor', brand: 'WTB', name: 'VelociRaptor', year: 1994, knob: 1, wall: 'black', fit: { '26': ['26 × 2.1', 53] } },
    { id: 'schwalbe-billy-bonkers', brand: 'Schwalbe', name: 'Billy Bonkers', knob: 0.5, wall: 'tan', fit: { '26': ['26 × 2.1', 54] } },
    { id: 'maxxis-dth', brand: 'Maxxis', name: 'DTH', knob: 0.3, wall: 'tan', fit: { '26': ['26 × 2.15', 54] } },
    { id: 'rene-herse-rat-trap-pass', brand: 'Rene Herse', name: 'Rat Trap Pass', knob: 0.05, wall: 'tan', fit: { '26': ['26 × 2.3', 54] } },
    { id: 'schwalbe-big-apple', brand: 'Schwalbe', name: 'Big Apple', knob: 0.1, wall: 'black', fit: { '26': ['26 × 2.35', 60] } },
    { id: 'panaracer-gravelking-sk', brand: 'Panaracer', name: 'GravelKing SK', knob: 0.6, wall: 'tan', fit: { '26': ['26 × 2.1', 53], '650b': ['650b × 48', 48], '700c': ['700 × 43', 43] } },
    { id: 'ultradynamico-rose', brand: 'Ultradynamico', name: 'Rosé', knob: 0.7, wall: 'tan', fit: { '650b': ['650b × 47.99', 48], '700c': ['700 × 42', 42] } },
    { id: 'rene-herse-barlow-pass', brand: 'Rene Herse', name: 'Barlow Pass', knob: 0.05, wall: 'tan', fit: { '700c': ['700 × 38', 38] } },
    { id: 'irc-mythos-xc', brand: 'IRC', name: 'Mythos XC', year: 1993, knob: 0.95, wall: 'black', fit: { '26': ['26 × 2.1', 53] } },
    { id: 'ritchey-z-max', brand: 'Ritchey', name: 'Z-Max', year: 1992, knob: 0.9, wall: 'black', fit: { '26': ['26 × 2.1', 53] } },
    { id: 'panaracer-dart', brand: 'Panaracer', name: 'Dart Classic', year: 1990, knob: 0.9, wall: 'tan', fit: { '26': ['26 × 2.1', 53] } },
    { id: 'kenda-small-block-eight', brand: 'Kenda', name: 'Small Block Eight', knob: 0.55, wall: 'black', fit: { '26': ['26 × 2.1', 53] } },
    { id: 'schwalbe-fat-frank', brand: 'Schwalbe', name: 'Fat Frank', knob: 0.1, wall: 'tan', fit: { '26': ['26 × 2.35', 60] } },
    { id: 'ultradynamico-mars', brand: 'Ultradynamico', name: 'Mars', knob: 0.95, wall: 'tan', fit: { '650b': ['650b × 47.99', 48], '700c': ['700 × 42', 42] } },
    { id: 'teravail-sparwood', brand: 'Teravail', name: 'Sparwood', knob: 0.7, wall: 'tan', fit: { '650b': ['27.5 × 2.1', 53], '700c': ['29 × 2.2', 56] } },
  ],

  // points is how many clicks the freewheel makes in one turn of the wheel, pitch how bright each
  // click is (Hz) and loud how loud (0 is a silent clutch hub). Points are from memory; pitch and
  // loud are game numbers from each hub's reputation.
  hubs: [
    { id: 'shimano-fh-m550', brand: 'Shimano', name: 'Deore LX FH-M550', year: 1990, points: 16, pitch: 3000, loud: 0.7, color: 0xb9bdc4 },
    { id: 'shimano-fh-m730', brand: 'Shimano', name: 'Deore XT FH-M730', year: 1987, points: 16, pitch: 3200, loud: 0.65, color: 0xc9cdd3 },
    { id: 'shimano-fh-m950', brand: 'Shimano', name: 'XTR FH-M950', year: 1996, points: 16, pitch: 3500, loud: 0.55, color: 0x9a9ea6 },
    { id: 'suntour-xc-pro-hub', brand: 'SunTour', name: 'XC Pro Grease Guard', year: 1990, points: 20, pitch: 3900, loud: 1, color: 0x77797f },
    { id: 'white-industries-mi5', brand: 'White Industries', name: 'MI5', points: 24, pitch: 4300, loud: 1.1, color: 0xd8dbe0 },
    { id: 'dt-swiss-350', brand: 'DT Swiss', name: '350', points: 36, pitch: 4100, loud: 1, color: 0x26262a },
    { id: 'hope-pro-4', brand: 'Hope', name: 'Pro 4', year: 2016, points: 44, pitch: 4600, loud: 1.5, color: 0xc23a3a },
    { id: 'chris-king-classic', brand: 'Chris King', name: 'Classic', points: 72, pitch: 5200, loud: 1.2, color: 0x7b3fa0 },
    { id: 'onyx-vesper', brand: 'Onyx', name: 'Vesper', year: 2019, points: 0, pitch: 0, loud: 0, color: 0x1c1c1e },
  ],

  // width, rise and back in mm; sweep in degrees (which way the grips point: 0 straight across,
  // 90 straight back); stem is the stem length in mm that suits the bar.
  bars: [
    { id: 'answer-hyperlite', brand: 'Answer', name: 'Hyperlite', year: 1990, type: 'sweep', width: 580, rise: 0, sweep: 5, back: 15, stem: 120 },
    { id: 'nitto-b353-bosco', brand: 'Nitto', name: 'B353 Bosco', type: 'sweep', width: 580, rise: 100, sweep: 80, back: 240, stem: 110 },
    { id: 'nitto-b352-albatross', brand: 'Nitto', name: 'B352 Albatross', type: 'sweep', width: 550, rise: 65, sweep: 70, back: 170, stem: 100 },
    { id: 'magic-components-moth', brand: 'Magic Components', name: 'Moth Bar', type: 'sweep', width: 745, rise: 50, sweep: 60, back: 170, stem: 100 },
    { id: 'crust-rons-ortho', brand: 'Crust', name: "Ron's Ortho Bar", type: 'sweep', width: 690, rise: 30, sweep: 50, back: 150, stem: 120 },
    { id: 'velo-orange-seine', brand: 'Velo Orange', name: 'Seine Bar', type: 'sweep', width: 780, rise: 40, sweep: 35, back: 110, stem: 80 },
    { id: 'sklar-pbj', brand: 'Sklar', name: 'PBJ Bar', type: 'sweep', width: 795, rise: 40, sweep: 28, back: 95, stem: 60 },
    { id: 'fairweather-b923-bullmoose', brand: 'Fairweather', name: 'B923 Bullmoose', type: 'bullmoose', width: 750, rise: 40, sweep: 15, back: 50, stem: 90 },
    { id: 'nitto-noodle', brand: 'Nitto', name: 'Noodle Mod. 177', type: 'drop', width: 440, flare: 0, stem: 90 },
    { id: 'crust-towel-rack', brand: 'Crust', name: 'Towel Rack', type: 'drop', width: 555, flare: 25, stem: 70 },
    { id: 'jones-h-bar', brand: 'Jones', name: 'H-Bar', type: 'sweep', width: 710, rise: 0, sweep: 45, back: 150, stem: 100 },
    { id: 'nitto-losco', brand: 'Nitto', name: 'Losco', type: 'sweep', width: 600, rise: 32, sweep: 84, back: 240, stem: 120 },
    { id: 'soma-osprey', brand: 'Soma', name: 'Osprey', type: 'sweep', width: 710, rise: 20, sweep: 40, back: 120, stem: 90 },
    { id: 'leker-leks-snackbar', brand: 'Genosack × Leker Leks', name: 'SnackBar', type: 'sweep', width: 760, rise: 25, sweep: 42, back: 140, stem: 80 },
    { id: 'velo-orange-klunker', brand: 'Velo Orange', name: 'Klunker Bar', type: 'sweep', width: 680, rise: 75, sweep: 25, back: 90, stem: 80 },
    { id: 'tumbleweed-persuader', brand: 'Tumbleweed', name: 'Persuader', type: 'sweep', width: 800, rise: 20, sweep: 20, back: 75, stem: 60 },
    { id: 'ritchey-kyote', brand: 'Ritchey', name: 'Classic Kyote', type: 'sweep', width: 800, rise: 35, sweep: 27, back: 100, stem: 60 },
  ],

  // On drop bars the grip colour is the bar tape.
  grips: [
    { id: 'oury-black', brand: 'Oury', name: 'Mountain grips', color: 0x1c1c1e },
    { id: 'oury-olive', brand: 'Oury', name: 'Mountain grips, olive', color: 0x5d6b36 },
    { id: 'pdw-whiskey', brand: 'Portland Design Works', name: 'Whiskey leather grips', color: 0x8a5a2e },
    { id: 'esi-chunky-orange', brand: 'ESI', name: 'Chunky, orange', color: 0xe8742c },
    { id: 'cork', brand: '', name: 'Shellacked cork', color: 0xc9a26b },
    { id: 'odi-mushroom-red', brand: 'ODI', name: 'Mushroom, red', color: 0xb3261e },
    { id: 'ergon-gc1', brand: 'Ergon', name: 'GC1', color: 0x3a3a3a },
    { id: 'newbaums-yellow', brand: "Newbaum's", name: 'Cloth tape, yellow', color: 0xe2b93b },
  ],

  // size is [width, length] of the platform in metres.
  pedals: [
    { id: 'suntour-xc-ii', brand: 'SunTour', name: 'XC-II bear trap', year: 1985, size: [0.095, 0.075], color: 0x2a2a2e },
    { id: 'shimano-pd-m737', brand: 'Shimano', name: 'PD-M737 SPD', year: 1990, size: [0.055, 0.06], color: 0x3a3c42 },
    { id: 'mks-lambda', brand: 'MKS', name: 'Lambda', size: [0.07, 0.115], color: 0xc4c8cf },
    { id: 'mks-sylvan-touring', brand: 'MKS', name: 'Sylvan Touring', size: [0.095, 0.065], color: 0xc4c8cf },
    { id: 'shimano-pd-m324', brand: 'Shimano', name: 'PD-M324', size: [0.09, 0.08], color: 0x55585e },
    { id: 'mks-allways', brand: 'MKS', name: 'Allways', size: [0.1, 0.1], color: 0xc4c8cf },
    { id: 'wellgo-mg1', brand: 'Wellgo', name: 'MG-1', size: [0.1, 0.095], color: 0x1c1c1e },
  ],

  // rings and cogs are tooth counts: every chainring, then the smallest and largest cog.
  // shift is how crisply the group changes gear, 0 to 1 (a game score, from each group's reputation).
  drivetrain: [
    { id: 'shimano-deore-lx-m550', shift: 0.72, brand: 'Shimano', name: 'Deore LX M550', year: 1990, speeds: '3 × 7', rings: [46, 36, 24], cogs: [12, 28], color: 0xb9bdc4 },
    { id: 'shimano-xt-m730', shift: 0.62, brand: 'Shimano', name: 'Deore XT M730', year: 1986, speeds: '3 × 6', rings: [48, 38, 28], cogs: [13, 30], color: 0xc9cdd3 },
    { id: 'shimano-xt-m735', shift: 0.8, brand: 'Shimano', name: 'Deore XT M735', year: 1991, speeds: '3 × 7', rings: [46, 36, 24], cogs: [12, 28], color: 0xc9cdd3 },
    { id: 'shimano-xt-m737', shift: 0.85, brand: 'Shimano', name: 'Deore XT M737', year: 1994, speeds: '3 × 8', rings: [42, 32, 22], cogs: [11, 28], color: 0xaeb2b8 },
    { id: 'shimano-xt-m739', shift: 0.87, brand: 'Shimano', name: 'Deore XT M739', year: 1996, speeds: '3 × 8', rings: [42, 32, 22], cogs: [11, 30], color: 0xaeb2b8 },
    { id: 'shimano-xtr-m900', shift: 0.92, brand: 'Shimano', name: 'XTR M900', year: 1991, speeds: '3 × 8', rings: [46, 36, 26], cogs: [12, 32], color: 0x8b8f97 },
    { id: 'shimano-xtr-m950', shift: 0.95, brand: 'Shimano', name: 'XTR M950', year: 1996, speeds: '3 × 8', rings: [46, 34, 24], cogs: [11, 30], color: 0x9a9ea6 },
    { id: 'shimano-xtr-m952', shift: 0.96, brand: 'Shimano', name: 'XTR M952', year: 1999, speeds: '3 × 9', rings: [44, 32, 22], cogs: [11, 34], color: 0x9a9ea6 },
    { id: 'suntour-xc-pro', shift: 0.78, brand: 'SunTour', name: 'XC Pro MicroDrive', year: 1992, speeds: '3 × 7', rings: [42, 32, 20], cogs: [11, 28], color: 0x77797f },
    { id: 'microshift-advent-x', shift: 0.9, brand: 'microSHIFT', name: 'Advent X', year: 2020, speeds: '1 × 10', rings: [38], cogs: [11, 48], color: 0x26262a },
    { id: 'shimano-deore-dx-m650', shift: 0.76, brand: 'Shimano', name: 'Deore DX M650', year: 1990, speeds: '3 × 7', rings: [46, 36, 26], cogs: [12, 28], color: 0xc9cdd3 },
    { id: 'shimano-stx-rc-m370', shift: 0.7, brand: 'Shimano', name: 'STX-RC M370', year: 1995, speeds: '3 × 7', rings: [42, 32, 22], cogs: [11, 28], color: 0x8b8f97 },
    { id: 'shimano-xt-m750', shift: 0.9, brand: 'Shimano', name: 'Deore XT M750', year: 1999, speeds: '3 × 9', rings: [44, 32, 22], cogs: [11, 32], color: 0xaeb2b8 },
    { id: 'suntour-xc-comp', shift: 0.68, brand: 'SunTour', name: 'XC Comp', year: 1990, speeds: '3 × 7', rings: [46, 36, 24], cogs: [12, 28], color: 0xb9bdc4 },
    { id: 'sram-esp-9', shift: 0.82, brand: 'SRAM', name: 'ESP 9.0 Grip Shift', year: 1997, speeds: '3 × 8', rings: [42, 32, 22], cogs: [11, 30], color: 0x26262a },
    { id: 'shimano-cues-u6000', shift: 0.93, brand: 'Shimano', name: 'CUES U6000', year: 2023, speeds: '1 × 11', rings: [32], cogs: [11, 50], color: 0x26262a },
    { id: 'single-speed', shift: 1, brand: '', name: 'Single speed 36 × 18', speeds: '1 × 1', rings: [36], cogs: [18, 18], color: 0xc9cdd3 },
  ],

  // power is the hardest the brakes can slow the bike, in m/s².
  brakes: [
    { id: 'shimano-xt-m732-canti', brand: 'Shimano', name: 'Deore XT M732 cantilever', year: 1989, type: 'canti', power: 6, color: 0xc9cdd3 },
    { id: 'shimano-xtr-m950-v', brand: 'Shimano', name: 'XTR M950 V-Brake', year: 1996, type: 'v', power: 7.5, color: 0x9a9ea6 },
    { id: 'avid-single-digit-7', brand: 'Avid', name: 'Single Digit 7', year: 1999, type: 'v', power: 7.5, color: 0x26262a },
    { id: 'paul-neo-retro', brand: 'Paul Component', name: 'Neo-Retro cantilever', type: 'canti', power: 6.8, color: 0xd8dbe0 },
    { id: 'dia-compe-986', brand: 'Dia-Compe', name: '986 cantilever', year: 1988, type: 'canti', power: 6, color: 0xc9cdd3 },
    { id: 'tektro-cr720', brand: 'Tektro', name: 'CR720 cantilever', type: 'canti', power: 6.3, color: 0x26262a },
    { id: 'paul-motolite', brand: 'Paul Component', name: 'Motolite', type: 'v', power: 7.6, color: 0xd8dbe0 },
    { id: 'shimano-deore-lx-m570-v', brand: 'Shimano', name: 'Deore LX M570 V-Brake', year: 1999, type: 'v', power: 7.3, color: 0xaeb2b8 },
  ],

  // w is the width in metres; comfort is a game score out of 10.
  saddle: [
    { id: 'selle-italia-flite', brand: 'Selle Italia', name: 'Flite Titanium', year: 1990, color: 0x1c1c1e, w: 0.135, comfort: 5 },
    { id: 'wtb-sst', brand: 'WTB', name: 'SST', year: 1994, color: 0x2a2a30, w: 0.14, comfort: 6 },
    { id: 'brooks-b17', brand: 'Brooks', name: 'B17', color: 0xa8672c, w: 0.17, comfort: 8 },
    { id: 'brooks-b17-black', brand: 'Brooks', name: 'B17, black', color: 0x1c1c1e, w: 0.17, comfort: 8 },
    { id: 'brooks-c17', brand: 'Brooks', name: 'Cambium C17', color: 0x6f6a60, w: 0.162, comfort: 7 },
    { id: 'selle-italia-turbo', brand: 'Selle Italia', name: 'Turbo', year: 1980, color: 0x1c1c1e, w: 0.145, comfort: 6 },
    { id: 'brooks-b67', brand: 'Brooks', name: 'B67', color: 0xa8672c, w: 0.21, comfort: 9 },
    { id: 'wtb-rocket-v', brand: 'WTB', name: 'Rocket V', year: 1999, color: 0x2a2a30, w: 0.135, comfort: 6 },
    { id: 'selle-anatomica-x1', brand: 'Selle Anatomica', name: 'X1', color: 0x9a6a3a, w: 0.165, comfort: 9 },
  ],

  // carry is how many found parts fit, a game number.
  cargo: [
    { id: 'none', brand: '', name: 'Nothing', type: 'none', carry: 1 },
    { id: 'velo-orange-porteur', brand: 'Velo Orange', name: 'Porteur Rack', type: 'porteur', carry: 4 },
    { id: 'wald-137', brand: 'Wald', name: '137 Basket', type: 'basket', carry: 3 },
    { id: 'tubus-cargo', brand: 'Tubus', name: 'Cargo rear rack', type: 'rear', carry: 4 },
    { id: 'wald-139', brand: 'Wald', name: '139 Basket', type: 'basket', carry: 4 },
    { id: 'surly-8-pack', brand: 'Surly', name: '8-Pack Rack', type: 'porteur', carry: 3 },
    { id: 'jandd-expedition', brand: 'Jandd', name: 'Expedition rear rack', type: 'rear', carry: 5 },
  ],

  paint: [
    { id: 'factory', brand: '', name: 'Factory colour', color: null },
    { id: 'olive', brand: '', name: 'Olive', color: 0x4a5a2a },
    { id: 'forest', brand: '', name: 'Forest green', color: 0x1f5a3a },
    { id: 'teal', brand: '', name: 'Teal', color: 0x1f8a80 },
    { id: 'navy', brand: '', name: 'Navy', color: 0x22335f },
    { id: 'purple', brand: '', name: 'Purple', color: 0x5a2d82 },
    { id: 'red', brand: '', name: 'Red', color: 0xb3261e },
    { id: 'orange', brand: '', name: 'Orange', color: 0xe07b2a },
    { id: 'yellow', brand: '', name: 'Yellow', color: 0xe2b93b },
    { id: 'cream', brand: '', name: 'Cream', color: 0xe8dcc0 },
    { id: 'black', brand: '', name: 'Black', color: 0x232326 },
    { id: 'raw', brand: '', name: 'Raw steel', color: 0x8d9096 },
  ],
};

export const SLOTS = { frame: 'Frame', tyres: 'Wheels', hubs: 'Hubs', bars: 'Cockpit', grips: 'Grips', drivetrain: 'Drivetrain', brakes: 'Brakes',
  saddle: 'Saddle', pedals: 'Pedals', cargo: 'Cargo', paint: 'Paint' };

// A build is one part id per slot.
export const STOCK = { frame: 'gt-karakoram-92', tyres: 'panaracer-smoke', bars: 'answer-hyperlite', drivetrain: 'shimano-deore-lx-m550',
  brakes: 'shimano-xt-m732-canti', saddle: 'selle-italia-flite', cargo: 'none', paint: 'factory', grips: 'oury-black', pedals: 'suntour-xc-ii', hubs: 'shimano-fh-m550' };

// The three "My ..." rigs are read off Finn's photos; parts that couldn't be made out are the closest match.
export const PRESETS = {
  'My Fuji Sundance': { frame: 'fuji-sundance', tyres: 'specialized-ground-control', bars: 'nitto-b352-albatross', grips: 'oury-black',
    drivetrain: 'shimano-deore-lx-m550', brakes: 'shimano-xt-m732-canti', saddle: 'brooks-b17-black', pedals: 'mks-sylvan-touring', cargo: 'wald-137', paint: 'factory' },
  'My Hardrock': { frame: 'specialized-hardrock', tyres: 'panaracer-smoke', bars: 'answer-hyperlite', grips: 'oury-black',
    drivetrain: 'shimano-deore-lx-m550', brakes: 'shimano-xt-m732-canti', saddle: 'selle-italia-flite', pedals: 'suntour-xc-ii', cargo: 'none', paint: 'factory' },
  'My Crust Romanceür': { frame: 'crust-romanceur', tyres: 'panaracer-gravelking-sk', bars: 'nitto-noodle', grips: 'pdw-whiskey',
    drivetrain: 'shimano-deore-lx-m550', brakes: 'shimano-xt-m732-canti', saddle: 'selle-italia-flite', pedals: 'suntour-xc-ii', cargo: 'none', paint: 'factory' },
  "Stock '92 Karakoram": STOCK,
  'Basket bike': { frame: 'bridgestone-mb1-93', tyres: 'maxxis-dth', bars: 'magic-components-moth', drivetrain: 'shimano-xt-m735',
    brakes: 'paul-neo-retro', saddle: 'brooks-b17', cargo: 'wald-137', paint: 'factory', grips: 'oury-olive', pedals: 'mks-lambda' },
  'XTR race bike': { frame: 'fat-chance-yo-eddy-91', tyres: 'wtb-velociraptor', bars: 'answer-hyperlite', drivetrain: 'shimano-xtr-m950',
    brakes: 'shimano-xtr-m950-v', saddle: 'selle-italia-flite', cargo: 'none', paint: 'factory', grips: 'oury-black', pedals: 'shimano-pd-m737' },
  'Drop-bar tourer': { frame: 'crust-evasion', tyres: 'rene-herse-rat-trap-pass', bars: 'crust-towel-rack', drivetrain: 'microshift-advent-x',
    brakes: 'paul-neo-retro', saddle: 'brooks-c17', cargo: 'tubus-cargo', paint: 'factory', grips: 'cork', pedals: 'mks-sylvan-touring' },
};

const find = (slot, id) => PARTS[slot].find(p => p.id === id);

// The parts that can go in a slot on this build: tyres must come in the frame's wheel size.
export const options = (slot, build) => slot === 'tyres'
  ? PARTS.tyres.filter(t => find('frame', build.frame).wheel in t.fit)
  : PARTS[slot];

// Fill any missing or unknown part with the stock one, and swap tyres that don't fit the frame.
// How the bike is set up for its rider: seatpost up or down (mm), spacers under the stem (mm), and
// the bars rolled in the stem (degrees, positive tips them up and back). Limits are [low, high].
export const FIT = { post: [-80, 40], stem: [-20, 60], bars: [-30, 30] };
export const fitOf = build => Object.fromEntries(Object.entries(FIT).map(([k, [lo, hi]]) => [k, Math.max(lo, Math.min(hi, +build?.fit?.[k] || 0))]));

export function normalise(build) {
  const out = { fit: fitOf(build) };
  for (const slot in SLOTS) out[slot] = find(slot, build?.[slot]) ? build[slot] : STOCK[slot];
  if (!options('tyres', out).some(t => t.id === out.tyres)) out.tyres = options('tyres', out)[0].id;
  return out;
}

export const withPart = (build, slot, id) => normalise({ ...build, [slot]: id });

// The actual part objects for a build. Tyres come back with the size and width for this frame.
export function resolve(build) {
  const p = { fit: fitOf(build) };
  for (const slot in SLOTS) p[slot] = find(slot, build[slot]) ?? find(slot, STOCK[slot]);   // a rig saved before a slot existed gets the stock part
  const [size, width] = p.tyres.fit[p.frame.wheel];
  p.tyres = { ...p.tyres, size, width };
  return p;
}

export const title = p => `${p.brand} ${p.name}`.trim();

// One line of detail for the parts list.
export function detail(slot, p, build) {
  const bits = {
    frame: () => [p.year, p.size, `${p.wheel === '26' ? '26"' : p.wheel} wheels`],
    tyres: () => [p.fit[find('frame', build.frame).wheel][0], p.wall === 'tan' ? 'tan wall' : 'black wall'],
    bars: () => p.type === 'drop' ? [`${p.width} mm drop bar`, p.flare ? `${p.flare}° flare` : null]
      : [`${p.width} mm`, `${p.rise} mm rise`, `${p.sweep}° sweep`],
    drivetrain: () => [p.year, p.speeds, `${[...p.rings].reverse().join('/')} × ${p.cogs[0]}–${p.cogs[1]}`],
    brakes: () => [p.year, p.type === 'v' ? 'V-brake' : 'cantilever'],
    saddle: () => [p.year],
    grips: () => [],
    hubs: () => [p.year, p.points ? `${p.points} clicks a turn` : 'silent'],
    pedals: () => [p.year],
    cargo: () => [{ none: null, porteur: 'front rack', basket: 'front basket', rear: 'rear rack' }[p.type]],
    paint: () => [],
  }[slot]();
  return bits.filter(Boolean).join(' · ');
}
