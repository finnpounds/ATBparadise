// The world's own makers (Finn, 2026-12-28: "we make all new names for all items and use that to deepen the loot system ... maybe have different companies,
// like real life ... like a hyper real version of atb building"). On for everybody since Finn's "yes. go for it." (2026-12-28; docs/makers.md).
//
// A maker: [name, island (a map's id), the town or spot on it, founded, closed (0 if still going), what they make, their story, usual tier of their things].
// What each of them calls its parts is in partnames.js. A maker's new name is one line here. No imports: node and the page both read it first.
// Off only for node with REALNAMES=1, to compare with how things were before.
export const BRANDS = typeof process === 'undefined' || !process.env?.REALNAMES;

const M = (name, isle, town, from, to, makes, says, tier = 1) => ({ name, isle, town, from, to, makes, says, tier });
export const MAKERS = {
  // The big houses.
  kitamori: M('Kitamori', 'fourwinds', 'Momiji Corners', 1921, 0, 'Groupsets, hubs, brakes, everything', 'Began with one freewheel and a very good lathe. Now half the bikes on earth click because of them. Nobody loves them, everybody trusts them.'),
  harukaze: M('Harukaze', 'fourwinds', 'Momiji Corners', 1912, 1994, 'Derailleurs, shifters, grease ports', 'Invented the good derailleur, let the patent run out, and went under. If a mechanic goes quiet and says "ah", it is a Harukaze.', 2),
  knurl: M('Knurl', 'ridgegap', 'Clearanceville', 1987, 0, 'Twist shifters, big cassettes, loud brakes', 'Started by people who thought shifting should be like opening a jar.', 2),
  goodenough: M('Goodenough', 'fourwinds', 'The harbor sheds', 1983, 0, 'One of everything', 'The name is the promise. It is on more bikes than any other, and nobody has ever noticed.', 0),
  rondella: M('Rondella', 'strade', 'Castelbianco', 1933, 0, 'Road groups you polish', 'It wears in, they say. Everything else wears out.', 3),
  mirabelle: M('Mirabelle', 'strade', 'The old customs house', 1924, 1988, 'Brakes that sing, plastic derailleurs', 'Eight small French firms in one building who never agreed on a thread. All the parts are marvelous. None of them fit.'),
  rivoire: M('Rivoire', 'strade', 'The old customs house', 1931, 0, 'Rims', 'The only people in the customs house who measured twice.', 2),
  nabenwerk: M('Nabenwerk', 'fourwinds', 'Alm', 1934, 0, 'Hubs, spokes, locks, kickstands', 'The brochure is one page. It says: hub.', 2),
  // Small American shops.
  dottie: M('Dottie Rae Machine Works', 'wheelhouse', 'The boat shed on the lake', 1989, 0, 'Brakes, levers, small lovely clamps', 'Dottie makes the brake she wanted. Then she makes it in eleven colors.', 3),
  apiary: M('Apiary', 'bridges', 'Hartwell', 1976, 0, 'Hubs that hum, headsets that outlive you', 'You hear one coming. Their queen headset from 1978 is still in its third bike.', 3),
  whetstone: M('Whetstone Industries', 'ridgegap', 'Gap Iron Works', 1978, 0, 'Cranks, freewheels, hubs', 'Polished by a person called Al. If it is dull, Al was on vacation.', 3),
  perpetua: M('Perpetua Hub Co.', 'fourwinds', 'Hollis Square', 1971, 0, 'Hubs, one at a time', 'Every hub comes with a card that says see you in thirty years.', 3),
  tizzy: M('Tizzy & Hush', 'ridgegap', 'Gap Iron Works', 2005, 0, 'The loudest hub there is, and the quietest', 'Two sisters, one machine, no agreement.', 3),
  violet: M('Violet Hour', 'redwood', 'Under the tattoo place', 1991, 1997, 'Purple things', 'Six years, one color, eleven recalls. Collectors cry.', 4),
  cousins: M('Two Cousins Racing', 'dropout', 'Behind the skate shop', 1978, 1999, 'Cranks', 'Bent plenty of riders. Never a crank.', 4),
  bigtimber: M('Big Timber', 'redwood', 'Tanbark', 1984, 0, 'Stems, cranks, splatter paint', 'Built for woods with ladders in them. Everything is thicker than it needs to be, and then they were right.', 2),
  prickle: M('Prickle', 'dropout', 'Above the arcade', 1988, 1998, 'Bar ends, tires, bad ideas', 'Their tire hurt to hold. That was the ad.', 2),
  rebuttal: M('Rebuttal', 'dropout', 'Above the arcade', 1985, 2004, 'Light bars, light stems', 'A stem to every argument.'),
  plumbline: M('Plumbline', 'ridgegap', 'Clearanceville', 1990, 0, 'Straight things', 'Made aircraft parts till the aircraft people got boring.', 2),
  laurel: M('Laurel Fork', 'ridgegap', 'Clearanceville', 1974, 0, 'Headsets, titanium cranks', 'Half the bikes you see turn on one. The other half creak.'),
  overbite: M('Overbite', 'driftless', 'Coulee', 2012, 0, 'Chainrings, tall teeth', 'The chain stays on. That is the whole company.', 2),
  orchard: M('Orchard Works', 'bridges', 'Hartwell', 2009, 0, 'Cranks in odd lengths, springy derailleurs', 'Carl fits the crank to your leg, then asks about your mother.', 3),
  haltwell: M('Haltwell', 'fourwinds', 'The Nordkette road', 1990, 0, 'Cable discs, rotors', 'You can fix one with a dime and a red dial.'),
  noodle: M('Noodle Cable Co.', 'strade', 'Castelbianco', 1988, 0, 'Housing by the yard', 'Named for the bent bit. Then it got out of hand.'),
  whisk: M('Whisk', 'dropout', 'The beach road', 1997, 0, 'Pedals', 'Four wings and no top. Mud falls straight through.', 2),
  // Bags, racks, baskets, lamps, grips.
  loonlake: M('Loon Lake Sewing', 'wheelhouse', 'Over the laundromat', 2007, 0, 'Bags that strap to anything', 'First one was for a race across the ice and back. The loons are embroidered inside where nobody looks.', 2),
  wagtail: M('Wagtail Bags', 'redwood', 'Tanbark', 2008, 0, 'Waxed bags with nice buckles', 'You will buy it for the lining.', 2),
  thrupp: M('Thrupp & Moss', 'highland', 'Kilbrae', 1932, 0, 'Cotton saddlebags', 'Every bag is signed by who sewed it. Maureen has signed forty thousand.', 3),
  trocken: M('Trockensack', 'fourwinds', 'Alm', 1982, 0, 'Dry bags, tube racks', 'They tested it in the lake. The lake lost.', 2),
  packhorse: M('Packhorse', 'driftless', 'Norskedal', 1979, 0, 'Racks', 'If you can lift it, it goes on.'),
  bushel: M('Bushel', 'driftless', 'Norskedal', 1905, 0, 'Wire baskets', 'One machine, one wire, since before the war. Do not ask which war.'),
  owlight: M('Owlight', 'wheelhouse', 'Wrenchberg', 1984, 0, 'Lamps', 'The little red one has been flashing in a drawer since 1999.'),
  gluhwurm: M('Glühwurm', 'fourwinds', 'Alm', 1991, 0, 'Lamps that cost what a bike does', 'A deer once stopped and apologized.', 3),
  palmreader: M('Palm Reader Grip Co.', 'homespoke', 'Spoke Street', 1981, 0, 'Grips and tape', 'Hold still. You will go on a long ride.'),
  handsch: M('Handschmeichler', 'fourwinds', 'Alm', 1994, 0, 'Grips a doctor drew', 'It means hand flatterer. They do not think this is funny.', 1),
  porch: M('Porch Swing', 'driftless', 'Coulee', 2004, 0, 'Leather saddles with a slot', 'Broken in already. You are the one who needs time.', 3),
  birchall: M('Birchall & Daughters', 'highland', 'Kilbrae Forge', 1866, 0, 'Leather saddles', 'It hurts for four hundred miles and then never again. The daughters run it. They always did.', 2),
  nonna: M('Nonna', 'strade', 'Castelbianco', 1919, 0, 'Race saddles', 'You are too thin, sit down.', 2),
  manubrio: M('Fratelli Manubrio', 'strade', 'Castelbianco', 1946, 0, 'Stems and bars', 'Two brothers, one stem, not speaking since 1971.', 3),
  trailmix: M('Trailmix', 'redwood', 'The King Ridge road', 1982, 0, 'Tires, saddles, rims', 'Three friends in a garage with a hot knife and a bald tire.'),
  // Tires and rims.
  kuma: M('Kuma Rubber', 'fourwinds', 'Momiji Corners', 1948, 0, 'Tires', 'Red one in front, black one behind. Half of 1990 left those tracks.'),
  bigpickle: M('Big Pickle Rubber', 'fattire', 'Flotsam', 1967, 0, 'Tires', 'The smell in the shop is them.'),
  zugvogel: M('Zugvogel', 'fourwinds', 'The Nordkette road', 1973, 0, 'Tires with first names', 'The name meetings go on longer than the testing.'),
  belleroute: M('Belle Route', 'redwood', 'The old press house', 2003, 0, 'Soft tan tires named for passes', 'Lower. No, lower than that.', 3),
  supernormale: M('Supernormale', 'homespoke', 'Spoke Street', 2019, 0, 'Two people, four tires', 'Sold with a poster. Some people only buy the poster.', 2),
  tasso: M('Tasso', 'strade', 'The white roads', 1953, 0, 'Tires for white roads', 'A badger. Low, quick, in a bad mood.', 2),
  oxcart: M('Ox Cart', 'driftless', 'The ridge roads', 2017, 0, 'Gravel tires', 'Named after the towns on the way to nowhere much.'),
  frostheave: M('Frostheave', 'wheelhouse', 'North shore', 2011, 0, 'Studs and winter rubber', 'They open in October.', 2),
  roundabout: M('Roundabout Rim Co.', 'ridgegap', 'Clearanceville', 1981, 0, 'Rims', 'They go round.'),
  sealed: M('Sealed Fate', 'bridges', 'Hartwell', 2001, 0, 'Rims that need no tube', 'It was a tape and a bottle of goo, and everybody laughed.', 2),
  // The bike companies.
  threecorner: M('Threecorner', 'dropout', 'The hill', 1979, 0, 'Skinny frames, silver lugs', 'Named after the road outside.'),
  particular: M('Particular', 'wheelhouse', 'Wrenchberg', 1974, 0, 'Bikes, lots', 'The first mountain bike you could just go and buy. They have a lawyer who rides.'),
  amble: M('Amble', 'driftless', 'Coulee', 1976, 0, 'Sensible bikes', 'Began in a red barn. Nobody was ever fired for buying an Amble.'),
  archway: M('Archway', 'fourwinds', 'Momiji Corners', 1984, 1994, 'Steel bikes and a very good catalog', 'The catalog had a page on beeswax. They sold ten years of bikes to people who read it twice.', 2),
  drainpipe: M('Drainpipe', 'bridges', 'Hartwell', 1983, 0, 'Thin tubes, big paint', 'It rings if you knock on it.'),
  lavalamp: M('Lava Lamp Cycles', 'volcano', 'Lava Forge', 1988, 0, 'Steel hardtails that like it steep', 'Two people, a dog, and names off a map they were standing on.'),
  larry: M('Larry Angler', 'redwood', 'Tanbark', 1980, 2010, 'Bikes that pedal themselves up', 'Has invented the mountain bike at every party since 1980.'),
  fogline: M('Fogline', 'redwood', 'Tanbark', 1986, 0, 'Trail bikes named for the trails out back', 'The trails are real. The fog is real. The sasquatch is in the logo meeting.'),
  prairie: M('Prairie State', 'driftless', 'The big factory', 1895, 1993, 'Everybody\'s first bike', 'Ninety-eight years. Your aunt has one in the garage and it still rolls.', 0),
  rattletrap: M('Rattletrap', 'dropout', 'The hill', 1977, 0, 'BMX, then bigger', 'The bike does not. The name stuck.'),
  hibari: M('Hibari Cycle Works', 'fourwinds', 'Momiji Corners', 1899, 0, 'Lugged steel, splined tubes', 'The skylark. Made for people who ride to the mountain first.'),
  celestino: M('Celestino', 'strade', 'Castelbianco', 1885, 0, 'Track bikes in one color', 'The color is a secret. It is sky.', 2),
  pemberton: M('Pemberton', 'highland', 'Brae', 1887, 1980, 'Ten-speeds and three-speeds', 'The green one leaning on every wall in every old photograph.', 0),
  // The frame builders people whisper about.
  ferris: M('Ferris Dahl', 'redwood', 'The King Ridge road', 1972, 0, 'Fillet brazed frames, his own tubes', 'Dahl draws the tube, then the bike, then a line through anybody who asks for discs.', 3),
  longshot: M('Long Shot Cycles', 'fellsisland', 'The boiler room', 1982, 1994, 'Steel frames, drawn on a napkin', 'Nobody thought it would work, so that is what they called it. It won everything for three years.', 4),
  cryptid: M('Cryptid', 'wheelhouse', 'North shore', 1985, 0, 'Race frames in one bright color', 'F.R.B. is For Racing, Basically. Very few clear photographs.', 4),
  morgana: M('Morgana Titanium', 'fellsisland', 'The foundry', 1986, 2011, 'Titanium, bare', 'Welds like a stack of dimes. It has never had paint and never will.', 4),
  egret: M('Egret', 'redwood', 'The marsh', 1981, 0, 'Pretty brazing, prettier names', 'Every frame has a tiny bird somewhere. You stop looking, and then there it is.', 4),
  gross: M('Gross', 'ridgegap', 'Clearanceville', 1975, 2002, 'Paint you can fall into', 'The company is named after a person. Every one of the paint jobs says otherwise.', 4),
  kessler: M('Kessler', 'driftless', 'The big factory', 1980, 2014, 'Race frames by somebody who can do the maths', 'Strong, light, cheap: pick two. They sold it as a sticker.', 3),
  marblehill: M('Marble Hill Klunker Co.', 'redwood', 'The marsh', 1977, 0, 'The first ones', 'Ten were made. Eleven are for sale.', 4),
  // The new wave.
  thistledown: M('Thistledown Bicycle Works', 'homespoke', 'Up the back lane', 1994, 0, 'Lugged frames for un-racers', 'Put your bars up. Eat a peach. The newsletter is longer than the catalog.', 3),
  grumble: M('Grumble', 'driftless', 'Coulee', 1998, 0, 'Steel that takes a beating', 'Yes, that tire fits. Yes, that one too. Quit asking.'),
  burnttoast: M('Burnt Toast', 'dropout', 'The beach road', 2013, 0, 'Odd, beautiful, sold out', 'Started as a tee shirt. The bikes were a way to have somewhere to wear it.', 2),
  crouton: M('Crouton Works', 'homespoke', 'Up the back lane', 2019, 0, 'One frame, brazed by hand', 'One person, one torch, a two-year list. The Lump is the whole catalog.', 4),
  hotdish: M('Hotdish Cycles', 'driftless', 'Coulee', 1982, 0, 'Friendly bikes, clever clamps', 'There is always enough.'),
  nightbus: M('Night Bus', 'driftless', 'Coulee', 2008, 2024, 'City steel with silly good paint', 'The last one was the best one. That is how buses work.', 2),
  drywash: M('Dry Wash Bicycle Co.', 'fourwinds', 'Redrock', 2016, 0, 'Bikes for a month away', 'They answer email in about a month.', 2),
  oddduck: M('Odd Duck', 'redwood', 'The marsh', 2002, 0, 'One bike, one bar, both looped', 'You sit up, you go down things. They have thought about it more than you have.', 3),
  twodoor: M('Two Door', 'dropout', 'The hill', 2020, 0, 'One simple frame, two bars', 'It comes in one of two ways. That is the joke and the plan.', 2),
  pample: M('Pamplemousse', 'fellsisland', 'The canal', 2006, 0, 'French bits for people who are not French', 'Everything is silver and everything is a little bit on sale.'),
  rugbrod: M('Rugbrød', 'fattire', 'Flotsam', 2018, 0, 'Barges, dinghies, chainrings', 'Dense, dark, keeps for weeks.', 2),
  flatbed: M('Flatbed', 'fourwinds', 'The harbor sheds', 2012, 0, 'Bikes with a floor', 'Has moved more couches than vans have.', 2),
  sigil: M('Sigil', 'fellsisland', 'The boiler room', 2021, 0, 'Knightly all-roaders', 'Comes with a tiny flag.', 3),
  // Japan's small parts, and the shop that joins it all up.
  tsuru: M('Tsuru', 'fourwinds', 'Momiji Corners', 1923, 0, 'Bars, stems, racks, chromed', 'The crane. They bend a bar in one go and look at it for a while.', 2),
  fumi: M('Fumi', 'fourwinds', 'Momiji Corners', 1943, 0, 'Pedals', 'The bearings are better than they have any right to be. Spin one. See?'),
  haguruma: M('Haguruma', 'fourwinds', 'Momiji Corners', 1910, 0, 'Cranks, rings, track chain', 'Every ring is checked against one ring in a wooden box.', 2),
  tomare: M('Tomare', 'fourwinds', 'Momiji Corners', 1930, 0, 'Brakes and levers', 'It means stop.'),
  kasumi: M('Kasumi Tube & Wire', 'fourwinds', 'Momiji Corners', 1920, 0, 'Headsets, tubes, housing', 'Mist. You cannot see their work, it is inside.'),
  littletemple: M('Little Temple', 'fourwinds', 'The Torii path', 1926, 0, 'Bells', 'One note, forty seconds. They stop work to hear the end.', 2),
  redferrule: M('Red Ferrule', 'fourwinds', 'Momiji Corners', 2006, 0, 'The shop, and everything small and nice in it', 'A narrow shop with a coffee machine and four hundred kinds of small thing. They know every maker, and ask each of them for one in a color nobody else gets.', 2),
  // Loch Ring's machine shops.
  nobbut: M('Nobbut Engineering', 'highland', 'Kilbrae Forge', 1989, 0, 'Loud hubs, bright brakes', 'It is nobbut a bit of metal. They have a velodrome in the yard.', 2),
  muckle: M('Muckle', 'highland', 'Brae', 1995, 0, 'Pedals and bars, big', 'It means big. Everything is.'),
  // Three with a look you can name from across the room (houses.js); what they make is in makerparts.js.
  mostlyair: M('Mostly Air', 'dropout', 'One room behind the skate shop', 1979, 0, 'Everything, with holes in', 'One person and one drill press, and no way to stop. The holes are for sale too, by the jar.', 2),
  kitewright: M('Kitewright', 'ridgegap', 'Clearanceville', 2014, 0, 'Sharp things for soft bikes', 'Two people who used to cut parts for satellites. Put one on your oldest bike and stand back.', 2),
  swann: M('Swann & Spooner', 'highland', 'Kilbrae', 1861, 1958, 'Silver', 'They made teapots until 1946. Then everybody wanted a bicycle, and they made them the only way they knew.', 3),
  koronka: M('Koronka', 'wheelhouse', 'Behind the lace shop', 2009, 0, 'Whatever is left after cutting', 'It is the word for lace. The first machine they had was for curtains, and they never saw a reason to change the drawings.', 3),
  // Three who each do one thing (smallparts.js).
  kilnstreet: M('Kiln Street', 'harvard', 'A back yard with a chimney', 2010, 0, 'Enamel', 'Two potters and a wall of small jars. They will do your mugs as well, if you ask while it is hot.', 2),
  marrow: M('Marrow', 'ridgegap', 'Past the last mailbox', 1994, 0, 'Titanium tube, welded', 'One welder, one bench, no telephone. You write, and some time after that a box comes.', 3),
  hobday: M('Hobday', 'strade', 'The clock mender\'s, Castelbianco', 2003, 0, 'Brass', 'Mends clocks. Makes bicycle parts on the days that no clocks come in, which is most of them now.', 3),
  pellow: M('Pellow', 'driftless', 'The spring shop by the old creamery', 1911, 0, 'Springs, and what you can make out of them', 'They made the springs under the milk carts, so that it was still milk when it got there. Then the creamery bought a truck. The milkman kept his bicycle.', 3),
  tarbell: M('Tarbell Propeller', 'bridges', 'Slack Line, behind the smokehouse', 1948, 0, 'Bronze propellers, and bicycle parts in winter', 'Every propeller they sell comes back bent by the same rock. They have thought of moving the rock. They have also thought about it as a business.', 3),
  loomis: M('Loomis Wire', 'driftless', 'Coulee, behind the seed store', 1926, 0, 'Trellises, tomato cages, and bicycle parts bent the same way', 'Four generations of tomato cages. The youngest one bent a derailleur on a wet Tuesday, out of a single wire. The tomatoes have had to lean on things since.', 2),
  // The one-offs.
  shed: M('Shed Special', 'dropout', 'Anybody\'s shed', 0, 0, 'Things with stones on', 'No maker will admit to it.', 4),
};
export const makerOf = p => MAKERS[p.by];
// Whose a part really is, for rules that go by the maker: the name it had before it was given another one.
export const madeBy = p => p.real ?? p.brand;

// How good a thing is, and so what it costs, how often it turns up and how long it lasts (first guesses, nobody has played with them): cost and wear are
// shares of an everyday part's, often is out of 100 drops. It never changes what a part does: that is in its own numbers, as ever.
export const GRADES = [
  { name: 'Parts bin', colour: '#a9adb3', cost: 0.6, often: 24, wear: 1.3, caps: 0, says: 'It works. It came off something.' },
  { name: 'Everyday', colour: '#8fd18a', cost: 1, often: 41, wear: 1, caps: 0, says: 'What good bikes are mostly made of.' },
  { name: 'Good stuff', colour: '#5fb4ff', cost: 2, often: 25, wear: 0.8, caps: 2, says: 'You saved up, or you got lucky.' },
  { name: 'Heirloom', colour: '#cf86ff', cost: 4, often: 8, wear: 0.6, caps: 6, says: 'Made by somebody with a name. Outlives the bike.' },
  { name: 'Unicorn', colour: '#ffc24a', cost: 8, often: 2, wear: 0.5, caps: 15, says: 'Long gone, or one of ten. People will walk over to look.' },
];
