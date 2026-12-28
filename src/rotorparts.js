// Disc rotors by maker and year (Finn, 2026-12-28, 22:01Z: "more rotor patterns, take inspiration from real life"). How each is cut is in rotorlooks.js. Sizes are the ones really sold; a bigger one
// gives the caliper more leverage (tune.js) and weighs more. color is the steel's, or on a two piece one its alloy middle's. The numbers are guesses beside the nearest real part's.
const STEEL = 0xcfd2d7;
const each = (sizes, id, name, more) => sizes.map(size => ({ id: `${id}-${size}`, name: `${name} rotor, ${size}`, size, mount: '6-bolt', style: 'round', color: STEEL, ...more }));
export const ROTOR_PARTS = { rotors: [
  // 1996 to 2003: heavy, round, drilled.
  ...each([160], 'haltwell-dime', 'Dime', { by: 'haltwell', house: 'dime', year: 1998, grade: 0, saves: -30, says: 'Drilled one hole at a time by whoever was on the drill. Hold it up to a window.' }),
  ...each([160], 'violet-dusk-rotor', 'Dusk', { by: 'violet', house: 'duskrotor', color: 0x6b3fb4, year: 1996, grade: 4, saves: 15, says: 'They made discs for one year, for nobody, because nobody had disc brakes.' }),
  ...each([160], 'mostlyair-sieve', 'Sieve', { by: 'mostlyair', house: 'sieve', year: 1999, grade: 2, saves: 35, says: 'You can drain pasta in it. You should wash it first.' }),
  ...each([160, 180], 'haltwell-bake-sale', 'Bake Sale', { by: 'haltwell', house: 'bakesale', year: 2003, grade: 0, says: 'Three wide slices. It came free with the brake, and it outlived the brake.' }),
  ...each([160], 'dottie-paddlewheel', 'Paddlewheel', { by: 'dottie', house: 'paddle', color: 0x2a6a5e, year: 2002, grade: 3, saves: 10, says: 'Eight paddles, like the boat that does the tour of the lake. That boat also takes a while to stop.' }),
  // 2004 to 2012: lasers, waves, alloy middles.
  ...each([140, 160, 180], 'goodenough-rotor', 'Goodenough', { by: 'goodenough', house: 'goodrotor', year: 2005, grade: 0, says: 'It is round and it goes round.' }),
  ...each([180, 203], 'muckle-mill', 'Muckle Mill', { by: 'muckle', house: 'mucklewheel', color: 0x33363b, year: 2006, grade: 2, saves: -45, says: 'Off the drawing for a water wheel, only smaller. Only a bit smaller.' }),
  ...each([160, 180], 'kitamori-rainshadow-rotor', 'Rainshadow', { by: 'kitamori', house: 'rainrotor', color: 0x7f8c9b, mount: 'centerlock', year: 2007, grade: 3, saves: 25, says: 'Five arms, each one leaning into the next. It is quiet even when it is wet.' }),
  ...each([160], 'hobday-escapement', 'Escapement', { by: 'hobday', house: 'escapement', color: 0xb5924f, year: 2008, grade: 3, saves: -40, says: 'Thirty teeth, for the seconds, and a mark for every minute round the edge. Hobday could not think of it any other way.' }),
  ...each([160, 180], 'apiary-honeycomb', 'Honeycomb', { by: 'apiary', house: 'honeycomb', color: 0x26272b, year: 2010, grade: 3, saves: 20, says: 'Bees worked out the pattern. Apiary only worked out the bolts.' }),
  ...each([160, 180, 203], 'nobbut-cobble', 'Cobble', { by: 'nobbut', house: 'cobble', color: 0x2c5f9e, year: 2012, grade: 2, saves: 10, says: 'Goes over cobbles like it is one.' }),
  ...each([140, 160], 'nabenwerk-zettel', 'Zettel', { by: 'nabenwerk', house: 'zettel', year: 2011, grade: 2, saves: 30, says: 'The brochure is one page. It says: disc.' }),
  ...each([160], 'whetstone-grindstone', 'Grindstone', { by: 'whetstone', house: 'grindstone', color: 0xd3d6db, year: 2012, grade: 3, saves: 5, says: 'Al polished it, all but the part that does the work. That part Al had to be talked out of.' }),
  // 2013 on.
  ...each([160, 180], 'haguruma-nokogiri', 'Nokogiri', { by: 'haguruma', house: 'nokogiri', year: 2013, grade: 2, says: 'It means saw. The teeth are blunt, but nobody has ever checked twice.' }),
  ...each([160, 180], 'frostheave-first-flake', 'First Flake', { by: 'frostheave', house: 'snowflake', mount: 'centerlock', year: 2014, grade: 2, says: 'No two are alike. That is not true, they are cut by the same machine.' }),
  ...each([180, 203], 'grumble-pot-lid', 'Pot Lid', { by: 'grumble', house: 'potlid', year: 2015, grade: 1, saves: -40, says: 'For a big bike with a big load on a long hill. It will still be flat at the bottom.' }),
  ...each([160], 'marrow-rib', 'Rib', { by: 'marrow', house: 'rib', color: 0x9b9891, year: 2015, grade: 4, saves: 60, says: 'Nine thin ribs, each one welded at both ends. Marrow takes two days over it and sends it in a sock.' }),
  ...each([160], 'kiln-saucer', 'Saucer', { by: 'kilnstreet', house: 'saucer', color: 0xe9e2cf, year: 2016, grade: 2, saves: -15, says: 'The middle is enamel. The edge gets hot, and enamel does not mind hot, it has been in a kiln.' }),
  ...each([160, 180], 'knurl-hopscotch', 'Hopscotch', { by: 'knurl', house: 'hopscotch', year: 2017, grade: 1, says: 'One foot, two feet, one foot, two feet, stop.' }),
  ...each([140, 160], 'rondella-meridiana', 'Meridiana', { by: 'rondella', house: 'meridiana', color: 0xdfe2e7, mount: 'centerlock', year: 2018, grade: 3, saves: 25, says: 'The sundial on the square has twelve marks and no moving parts. They have improved on it.' }),
  ...each([160, 180], 'kitewright-facet', 'Facet', { by: 'kitewright', house: 'facet', color: 0x24262b, year: 2018, grade: 3, saves: 20, says: 'Not one curve that did not have to be one.' }),
  ...each([180, 203], 'haltwell-long-division', 'Long Division', { by: 'haltwell', house: 'division', year: 2019, grade: 1, saves: -20, says: 'Thicker, and painted down the arms so that the heat goes out that way. It does, too.' }),
  ...each([160, 180], 'kitamori-puddle', 'Puddle', { by: 'kitamori', house: 'puddle', mount: 'centerlock', year: 2009, grade: 1, says: 'The holes start small, get big, and get small again, like rain on a pond.' }),
  ...each([180, 203], 'kitamori-heron', 'Heron', { by: 'kitamori', house: 'heron', mount: 'centerlock', color: 0x1d1f23, year: 2021, grade: 3, saves: 15, says: 'Black wings inside, to carry the heat off. Long hill, cool bird.' }),
  ...each([140, 160], 'koronka-tatting', 'Tatting', { by: 'koronka', house: 'tatting', color: 0xd9dbde, year: 2022, grade: 4, saves: 55, says: 'Twelve threads, in pairs. It weighs what a letter weighs.' }),
] };
// Dyed middles. The steel stays steel.
const dyes = o => Object.fromEntries(Object.entries(o).map(([k, color]) => [k, { color }]));
const same = (ids, first, of) => Object.fromEntries(ids.map(id => [id, [first, dyes(of)]]));
export const ROTOR_COLOURS = {
  ...same(['nobbut-cobble-160', 'nobbut-cobble-180', 'nobbut-cobble-203'], 'Blue', { Blue: 0x2c5f9e, Black: 0x232428, Purple: 0x7b3fa0, Red: 0xb8302c, Orange: 0xd8652a, Silver: 0xd3d6db }),
  ...same(['dottie-paddlewheel-160'], 'Lake Green', { 'Lake Green': 0x2a6a5e, Polished: 0xd3d6db, Rust: 0xa8502c, 'Night Water': 0x26304a }),
  ...same(['apiary-honeycomb-160', 'apiary-honeycomb-180'], 'Black', { Black: 0x26272b, Pewter: 0x7b8087, Red: 0xa8262c, Navy: 0x26386a }),
  ...same(['kiln-saucer-160'], 'Cream', { Cream: 0xe9e2cf, 'Celadon': 0x8fb8a8, 'Cobalt': 0x2f4f9e, 'Tomato': 0xc8452f }),
  ...same(['kitewright-facet-160', 'kitewright-facet-180'], 'Black', { Black: 0x24262b, Raw: 0xc4c7cc, Teal: 0x2f7f86 }),
};
