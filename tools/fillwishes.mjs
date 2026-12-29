// What Four Winds' empty stretches get (tools/fillspots.mjs finds where each one fits and prints src/fills.js's lists): `t` the trail, `m`
// metres along it, `w` what: a sight (`k` its kind in sightMesh.js, `n`, `say`), or something in the tread. A sight with `gives` or `fix`
// is a stop (fills.js). Left quiet on purpose, one long stretch a side: Tanuki Trail in the east, the Coastal Trail along the bluffs
// by the lighthouse in the west, the top of Fog Ridge Fire Road in the north-west, the back of the Whaleback in the south.
export const WISHES = [
  // Alpine Road and the north
  { t: 'Alpine Road', m: 450, w: 'sight', k: 'library', room: 1.1, n: 'The Hairpin Library', say: 'A little free library on a post at the foot of the climb: two thrillers, a bird guide and a chain-wear gauge. Take one, leave one.' },
  { t: 'Alpine Road', m: 1035, w: 'sight', k: 'koi', room: 1.1, c: 1, n: 'The Climbers\' Flags', say: 'Old race numbers and jerseys strung up a pole by the sunflowers, one for everybody who said they would never ride this road again.' },
  { t: 'Alpine Road', m: 1570, w: 'sight', k: 'bigchair', view: 1, room: 2.2, n: 'Der Grosse Stuhl', say: 'A chair ten feet tall, looking at the view. Built by a carpenter who was told to make a bench and had a point to make.' },
  { t: 'Alpine Road', m: 2420, w: 'sight', k: 'fixit', room: 1.1, fix: 1, n: 'The Pump at Kehre Zwölf', say: 'A steel post with a pump and every tool on a cable. The tourist board put it in after counting the people walking down.' },
  { t: 'Alpine Road', m: 2680, w: 'sight', k: 'shelter', room: 2.2, n: 'The Postbus Stop', say: 'A shingled shelter with a timetable. The yellow bus comes Tuesdays, or did. Somebody waters the geraniums.' },
  { t: 'Alpine Road', m: 2940, w: 'sight', k: 'skifence', room: 2, n: 'The Ski Fence', say: 'A fence made of every pair of skis the Alm ever broke, tips up, in order of who did it.' },
  { t: 'Alm Road', m: 1590, w: 'sight', k: 'bell', room: 1.1, n: 'The Big Bell', say: 'A cowbell the size of a cow, hung in a frame. You are not supposed to ring it. The rope is worn smooth.' },
  { t: 'Alm Road', m: 2385, w: 'sight', k: 'library', room: 1.1, n: 'The Birch Library', say: 'A book box in the birches, painted like a little house. It is all cookbooks and one repair manual for a tandem.' },
  { t: 'Grünbach Trail', m: 1800, w: 'rolls' },
  { t: 'Quarry Road', m: 1040, w: 'bars' },
  // Momiji and the east
  { t: 'Kasumi Lake Road', m: 380, w: 'sight', k: 'koi', room: 1.1, n: 'The Carp Streamers', say: 'Three cloth carp on a tall bamboo pole, black, red and blue, swimming upstream into whatever wind there is.' },
  { t: 'Momiji Lane', m: 835, w: 'sight', k: 'vending', room: 1.1, gives: 'hotcan', n: 'The Last Vending Machine', say: 'A vending machine lit up at the edge of the fields with nothing round it at all. Hot coffee in a can. It has never been out of order.' },
  { t: 'Momiji Lane', m: 1200, w: 'sight', k: 'fixit', room: 1.1, fix: 1, c: 1, n: 'The Tea Terrace Stand', say: 'A repair stand in vermilion paint, with a pump, a chain tool and a small roof to keep the rain off your bearings.' },
  { t: 'East Road', m: 60, w: 'sprint', len: 320, n: 'East Road' },
  { t: 'Chemin des Vignes', m: 940, w: 'sight', k: 'boules', room: 3, n: 'The Boules Pitch', say: 'A strip of gravel under the vines, eight steel balls and a chalkboard of scores going back to spring. Gaston is winning.' },
  // The Slickrock
  { t: 'Canyon Road', m: 965, w: 'sight', k: 'stand', c: 3, gives: 'popsicle', n: 'The Solar Freezer', say: 'A chest freezer with a solar panel for a hat, a hundred yards from any shade. HELP YOURSELF, it says. PLEASE. THEY MELT.' },
  { t: 'Mesa Road', m: 1010, w: 'sight', k: 'petro', n: 'Newspaper Rock', say: 'A dark slab pecked with sheep, spirals and a man on what is, if you squint, a bicycle.' },
  { t: 'Juniper Flow', m: 850, w: 'table' },
  { t: 'Juniper Flow', m: 1050, w: 'berm' },
  // Olive groves and the Headlands
  { t: 'Olive Road', m: 220, w: 'sight', k: 'stand', gives: 'peach', n: 'The Peach Stand', say: 'Crates of peaches under a striped awning and an honesty box with a bell on it. Eat over the handlebars, they run.' },
  { t: 'Coast Road', m: 500, w: 'sprint', len: 400 },
  { t: 'Cove Trail', m: 110, w: 'rolls' },
  { t: 'Headlands Road', m: 1010, w: 'sight', k: 'stand', c: 1, gives: 'oysters', n: 'The Oyster Shack', say: 'A blue shack on the bluff, oysters on ice, lemons in a bucket, a knife on a chain. Whoever runs it is always out in the boat.' },
  { t: 'Fog Ridge Fire Road', m: 530, w: 'sight', k: 'van', room: 2.6, n: 'The Fog Ridge Van', say: 'A camper van the colour of a sunset, parked since 1979. There is a cat asleep on the dashboard and a surfboard growing moss.' },
  { t: 'Fog Ridge Fire Road', m: 785, w: 'bars' },
  { t: 'Fog Ridge Fire Road', m: 1550, w: 'bars' },
  { t: 'Coastal Trail', m: 2560, w: 'drop' },
  { t: 'Coastal Trail', m: 2730, w: 'skinny', kind: 'log' },
  { t: 'Bald Knob Fire Road', m: 1750, w: 'sight', k: 'fixit', room: 1.1, fix: 1, n: 'The Fire Road Pump', say: 'A pump, a stand and tools on cables, bolted down by the rangers. Scratched in the paint: THANK YOU, about forty times.' },
  { t: 'Bald Knob Fire Road', m: 2170, w: 'bars' },
  { t: 'Bald Knob Fire Road', m: 2400, w: 'sight', k: 'tyrefence', room: 2, n: 'The Tyre Fence', say: 'Dead tyres hung along a ranch fence, one for every flat anybody had on the fire road. You know at least two of these treads.' },
  { t: 'Bald Knob Fire Road', m: 2820, w: 'sight', k: 'bigchair', view: 1, c: 1, room: 2.2, n: 'The Sunset Chair', say: 'A beach chair built for a giant, painted red, facing the last of the sun. There is room for four and a cooler.' },
  { t: 'Bald Knob Fire Road', m: 3040, w: 'bars' },
  { t: 'Bluff Trail', m: 1230, w: 'skinny', kind: 'ladder' },
  // On stretches a sprint already runs through, or too steep or bent for the tread to change.
  { t: 'Alm Road', m: 980, reach: 170, w: 'sight', k: 'stand', c: 2, gives: 'cheese', n: 'The Alm Cheese Fridge', say: 'A little hut with a fridge in it, a tin for coins and nobody for a mile. Mountain cheese, bread, a knife on a string.' },
  { t: 'Slickrock Loop', m: 135, w: 'sight', k: 'petro', n: 'The Hand Slab', say: 'Forty red handprints on a slab, all sizes. The newest one is wearing a glove with the fingers cut off.' },
  { t: 'Juniper Flow', m: 455, w: 'sight', k: 'tyrefence', c: 1, room: 2, n: 'The Hubcap Fence', say: 'Hubcaps and chainrings wired to a fence at the end of the cottonwoods. At noon you can see it from the mesa.' },
  { t: 'Bluff Trail', m: 175, w: 'sight', k: 'spyglass', room: 1.1, n: 'The Coin Viewer', say: 'A coin-operated viewer pointed at the islands. It takes bottle caps, if you hit it.' },
  { t: 'Fog Ridge Fire Road', m: 205, w: 'sight', k: 'bell', c: 1, room: 1.1, n: 'The Fog Bell', say: 'A ship\'s bell in a frame at the bottom of the ridge. Ring it on the way up on a grey day and somebody at the top rings back.' },
  { t: 'Bald Knob Fire Road', m: 140, w: 'sight', k: 'library', c: 1, room: 1.1, n: 'The Tide Table Box', say: 'A book box with this year\'s tide tables, last year\'s tide tables, and every one of the others back to 1961.' },
  { t: 'Coastal Trail', m: 1250, w: 'skinny', kind: 'log' },
];

// The west again (Finn, 2026-12-22, out there: "too spaced out, not enough stuff going on"; then "Put more in it"): run on top of what is
// already laid with `MAP=fourwinds node tools/fillspots.mjs --more` (take the west's own lines out of fills.js first), so nothing before it moves. Five things big enough to spot from
// the hilltops (`far` in sightMesh.js), what the four winding trails carry, and the long gaps. Still quiet: the Coastal Trail along the
// bluffs and the top of Fog Ridge Fire Road.
export const MORE = { west: [
  // To spot from Bald Knob and Fog Ridge, and ride to
  { t: 'Saltgrass', m: 150, w: 'sight', k: 'mill', bare: 1, tall: 1, reach: 130, room: 4, size: 1.4, r: 18, n: 'The Headlands Mill', say: 'It ground barley for the whole coast until 1931. The sails are patched every spring by people who no longer remember why, and would not dream of stopping.' },
  { t: 'Olive Road', m: 130, w: 'sight', k: 'balloon', bare: 1, tall: 1, reach: 260, room: 3, r: 14, size: 1.5, n: 'The Marmalade', say: 'A hot air balloon on three ropes. The pilot has gone for sandwiches. The pilot went for sandwiches in August.' },
  { t: 'Coast Road', m: 499, w: 'sight', k: 'bigwheel', bare: 1, tall: 1, reach: 40, room: 2.6, r: 14, n: 'The Big Wheel', say: 'A bicycle wheel thirty-three feet across, thirty-two spokes short of true. It was meant to have a bicycle. The council saw the first invoice.' },
  { t: 'Fog Ridge Fire Road', m: 1480, w: 'sight', k: 'dome', bare: 1, tall: 1, reach: 260, room: 3.6, r: 15, n: 'Fog Ridge Observatory', say: 'The only observatory ever built on a hill named for its fog. On the forty clear nights a year it is the best place on the island.' },
  { t: 'Seaward', m: 165, w: 'sight', k: 'sungate', bare: 1, tall: 1, reach: 100, room: 3, r: 13, a: -1.571, n: 'The Sun Gate', say: 'A ring of cut stone stood on end, facing dead west. Ride out to it at the end of the day and see what it was built to hold.' },
  // Lantern Wood
  { t: 'Lantern Wood', m: 190, w: 'rolls', n: 2, reach: 170 },
  { t: 'Lantern Wood', m: 150, w: 'sight', k: 'lantern', room: 0.9, n: 'The First Lantern', say: 'A stone lantern where the trees close over. Somebody keeps it swept.' },
  { t: 'Lantern Wood', m: 215, w: 'berm' },
  { t: 'Lantern Wood', m: 300, w: 'sight', k: 'piano', room: 1.1, n: 'The Wood\'s Piano', say: 'An upright piano with ferns growing out of the lid. One key is missing. The rest are nearly in tune with each other.' },
  // The Dawdle
  { t: 'The Dawdle', m: 70, w: 'sight', k: 'bottletree', room: 1.2, n: 'The Bottle Tree', say: 'A dead tree with a bottle on every branch. When the wind is in the west it hums, about a quarter tone flat.' },
  { t: 'The Dawdle', m: 145, w: 'rolls', n: 4 },
  { t: 'The Dawdle', m: 215, w: 'sight', k: 'stand', gives: 'bun', room: 1.5, n: 'The Honesty Bakery', say: 'A counter in the middle of the woods, a cloth over a tray, still warm. There is no house. There is no road. Best not to ask.' },
  { t: 'The Dawdle', m: 290, w: 'skinny', kind: 'log' },
  { t: 'The Dawdle', m: 360, w: 'berm' },
  // Saltgrass
  { t: 'Saltgrass', m: 210, w: 'rolls', n: 3, reach: 200 },
  { t: 'Saltgrass', m: 260, w: 'sight', k: 'whalebone', room: 1.8, view: 1, n: 'The Jawbones', say: 'Two whale jawbones set up as an arch by sailors who came home, for the ones who were still out. The vertebrae are for sitting on.' },
  { t: 'Saltgrass', m: 330, w: 'berm', reach: 90 },
  // Last Light
  { t: 'Last Light', m: 70, w: 'sight', k: 'hives', room: 1.2, n: 'The Night Shift', say: 'Four hives painted black, for bees that prefer the evening. The honey is very dark and nobody can say why.' },
  { t: 'Last Light', m: 150, w: 'rolls', n: 4 },
  { t: 'Last Light', m: 235, w: 'berm' },
  { t: 'Last Light', m: 320, w: 'skinny', kind: 'ladder' },
  // The long gaps
  { t: 'Oak Hollow', m: 500, w: 'sight', k: 'plantbike', room: 1.1, n: 'The Geranium Express', say: 'A delivery bike painted white from bars to tyres, geraniums fore and aft. It has not moved in years and has never looked better.' },
  { t: 'Oak Hollow', m: 590, w: 'sight', k: 'koi', c: 1, room: 1.1, n: 'The Laundry Line', say: 'Jerseys pegged out along a string in the oaks, every one of them clean and none of them claimed.' },
  { t: 'Headlands Road', m: 190, reach: 190, w: 'sight', k: 'tyrefence', c: 1, room: 2, n: 'Hubcap Corner', say: 'Every hubcap the bend has ever claimed, polished and hung up in order. There is an empty nail at the end.' },
  { t: 'Bald Knob Fire Road', m: 2500, w: 'sight', k: 'windpump', bare: 1, tall: 1, reach: 500, room: 1.6, n: 'The Knob Windpump', say: 'It pumps water up for cows that moved to the other hill years ago. They come back to visit it.' },
  { t: 'Bald Knob Fire Road', m: 720, w: 'sight', k: 'spyglass', room: 1.1, a: 0.07, n: 'The Mill Glass', say: 'A brass telescope on a post, set by somebody on the white mill across the valley.' },
  { t: 'Bald Knob Fire Road', m: 1690, w: 'waves', n: 3 },
  { t: 'Bald Knob Fire Road', m: 2280, w: 'berm' },
  { t: 'Bluff Trail', m: 480, w: 'sight', k: 'anchor', room: 1.4, n: 'The Uphill Anchor', say: 'An anchor, four hundred and sixty feet above the sea. Whoever dropped it was being very careful.' },
  { t: 'Bluff Trail', m: 1700, w: 'sight', k: 'bench', room: 1.2, view: 1, n: 'Second Breakfast', say: 'A bench out of the wind with a view of the islands and crumbs from at least three kinds of pastry.' },
  { t: 'Bluff Trail', m: 1820, w: 'drop' },
  { t: 'Harbour Road', m: 165, w: 'sight', k: 'phonebox', room: 1, reach: 120, n: 'The Harbour Phone', say: 'A red phone box. Pick it up and it plays the shipping forecast, and then the shipping forecast asks how you are.' },
  { t: 'Poppy Line', m: 380, w: 'sight', k: 'bench', view: 1, room: 1.2, n: 'The Halfway Bench', say: 'Carved along the back: you are exactly as far from the top as you were from the bottom. Somebody has added: ish.' },
  { t: 'Coast Road', m: 640, w: 'sight', k: 'signpost', room: 1.1, n: 'The Optimist\'s Signpost', say: 'Eleven boards, eleven places, and every distance crossed out and made shorter.' },
  { t: 'Coast Road', m: 1395, w: 'bars', n: 2 },
  { t: 'Mill Race', m: 450, w: 'sight', k: 'trough', room: 1.2, n: 'The Mill Trough', say: 'Cold water from the hill into a hollow log. Good for bottles, faces and hot rims.' },
  { t: 'Sunflower Road', m: 530, w: 'sight', k: 'table', room: 1.6, n: 'The Long Lunch', say: 'A picnic table in the sunflowers. A card says reserved, the ink so faded it may have been reserved for you.' },
  { t: 'Fog Ridge Fire Road', m: 330, w: 'sight', k: 'hayhut', room: 2.4, n: 'The Shepherd\'s Nap', say: 'A log hut, half full of hay. The shape of a sleeping person is still in it, and a second, smaller shape, probably the dog.' },
  { t: 'Föhn Trail', m: 470, w: 'sight', k: 'cairn', room: 1.2, n: 'The Warm Wind Cairn', say: 'One stone for every hat the Föhn has taken off somebody on this corner.' },
  { t: 'Stairsteps', m: 320, w: 'sight', k: 'fixit', fix: 1, room: 1.1, n: 'The Stairsteps Stand', say: 'A pump and tools on cables at the place where, on average, things come loose.' },
  { t: 'Knob Trail', m: 310, w: 'sight', k: 'bottletree', room: 1.2, n: 'The Other Bottle Tree', say: 'Tuned, they say, to go with the one in the big wood. On a windy night you can nearly hear them agree.' },
  { t: 'Alpine Road', m: 2560, w: 'bars' },
  { t: 'Alpine Road', m: 2850, w: 'sight', k: 'shelter', room: 1.8, n: 'The Last Bus', say: 'A bus shelter with a timetable for a route that was cancelled before the road was finished. People still wait. It is a good place to.' },
], south: [
  // The Slickrock (Finn, 2026-12-22: "Slickrock sections in 4 winds feel a bit empty"). To spot across the slabs, and ride to
  { t: 'Desert Varnish', m: 190, w: 'sight', k: 'balanced', bare: 1, tall: 1, reach: 130, room: 4, size: 1.5, r: 16, n: 'The Undecided Rock', say: 'Three hundred tons on a stalk of stone. It has leaned both ways in living memory and will not be drawn on which it prefers.' },
  { t: 'Lizard Line', m: 220, w: 'sight', k: 'dino', bare: 1, tall: 1, reach: 150, room: 3.4, size: 1.3, r: 15, n: 'Brenda', say: 'A concrete brontosaurus, built to sell petrol on a road that was never finished. The pink was meant to be temporary.' },
  { t: 'Moonwalk', m: 270, w: 'sight', k: 'saucer', bare: 1, tall: 1, reach: 180, room: 4, size: 1.25, r: 15, n: 'The Weather Balloon', say: 'The official word is weather balloon. Most weather balloons do without a ladder.' },
  { t: 'Sidewinder', m: 300, w: 'sight', k: 'redscreen', bare: 1, tall: 1, reach: 200, room: 4, size: 1.2, r: 15, n: 'The Red Rock Drive-In', say: 'One screen, no cars. Tonight and every night: the sunset, in colour, two showings if you climb the mesa after the first.' },
  // Lizard Line
  { t: 'Lizard Line', m: 70, w: 'waves', n: 4 },
  { t: 'Lizard Line', m: 140, w: 'berm' },
  { t: 'Lizard Line', m: 330, w: 'rolls', n: 4 },
  { t: 'Lizard Line', m: 375, w: 'sight', k: 'tinaja', room: 1.6, n: 'The Lizard\'s Bath', say: 'A pothole of old rain. The lizard on the rim was here first and does several press-ups to make the point.' },
  // Desert Varnish
  { t: 'Desert Varnish', m: 60, w: 'bars', n: 2, reach: 170 },
  { t: 'Desert Varnish', m: 120, w: 'berm' },
  { t: 'Desert Varnish', m: 320, w: 'over', k: 'arch', n: 'The Letterbox', say: 'A low arch over the trail, just wide enough for handlebars and good news.' },
  // Moonwalk
  { t: 'Moonwalk', m: 60, w: 'waves', n: 5 },
  { t: 'Desert Varnish', m: 260, w: 'sight', k: 'tracks', room: 1.6, n: 'The Morning Commute', say: 'Something with three toes walked across here when it was mud, in no hurry, and about a hundred and ninety million years later it still looks sure of the way.' },
  { t: 'Moonwalk', m: 200, w: 'berm' },
  { t: 'Moonwalk', m: 420, w: 'waves', n: 2, reach: 110 },
  { t: 'Moonwalk', m: 490, w: 'sight', k: 'hoodoo', room: 2.4, n: 'The Committee', say: 'A ring of stone figures with flat hats, leaning in. Whatever they are deciding, they have not decided it yet.' },
  // Sidewinder
  { t: 'Sidewinder', m: 55, w: 'bars', n: 2, reach: 120 },
  { t: 'Sidewinder', m: 130, w: 'sight', k: 'tinaja', room: 1.6, n: 'Cloud Storage', say: 'A round pool in the bare slab. On a good day it has more sky in it than the sky does.' },
  { t: 'Sidewinder', m: 190, w: 'berm' },
  { t: 'Sidewinder', m: 370, w: 'waves', n: 2, reach: 130 },
  { t: 'Sidewinder', m: 430, w: 'berm' },
  { t: 'Sidewinder', m: 480, w: 'over', k: 'arch', big: 1.3, n: 'The Yawn', say: 'It opened a little wider every winter for a million winters, and it is still not finished.' },
  // Fossil Alley
  { t: 'Fossil Alley', m: 160, w: 'over', k: 'ribs', wide: 2.4, n: 'The Late Gerald', say: 'Ribs taller than a house door, standing where he lay down. The trail goes straight through. He would probably have liked the company.' },
  { t: 'Fossil Alley', m: 60, w: 'bars', n: 2, reach: 90 },
  { t: 'Fossil Alley', m: 230, w: 'berm' },
  { t: 'Fossil Alley', m: 280, w: 'sight', k: 'tracks', room: 1.6, n: 'The Turnaround', say: 'Big tracks going out along the slab, and the same big tracks coming back. It forgot something.' },
  // The long gaps on the older trails
  { t: 'Juniper Flow', m: 770, w: 'sight', k: 'signpost', room: 1.1, n: 'Three Ways to Nowhere', say: 'Three boards, three names, one of them spelled four different ways by four different people with four different knives.' },
  { t: 'Juniper Flow', m: 940, w: 'waves', n: 3 },
  { t: 'Juniper Flow', m: 1000, w: 'sight', k: 'windpump', bare: 1, room: 1.6, tall: 1, n: 'The Dry Pump', say: 'It turns, it creaks, it brings up nothing at all. The man who dug the well moved to the coast and became a fisherman.' },
  { t: 'Juniper Flow', m: 1290, w: 'sight', k: 'piano', room: 1.1, n: 'The Desert Upright', say: 'Every string is a semitone sharp with the heat. It suits a slow tune.' },
  { t: 'Whaleback', m: 200, w: 'sight', k: 'cairn', room: 1.2, n: 'The Wrong Way Cairn', say: 'It marks a turning that everybody agrees was a mistake. Everybody also agrees the view was good.' },
  { t: 'Whaleback', m: 450, w: 'sight', k: 'bigchair', room: 1.7, view: 1, n: 'The Lifeguard\'s Mistake', say: 'A chair ten feet tall, looking out over a sea that left in the Jurassic. Still on duty.' },
  { t: 'Canyon Road', m: 310, w: 'sight', k: 'wagon', room: 1.8, n: 'The Late Freight', say: 'A freight wagon with one wheel off, due in Hollis in 1889. The driver walked on to get help and opened a bakery.' },
  { t: 'Canyon Road', m: 530, w: 'sight', k: 'stand', c: 4, gives: 'melon', room: 1.6, n: 'Melon Honesty', say: 'Cold slices under a wet cloth and a box for coins with a pebble in it, so it always sounds like somebody paid.' },
  { t: 'Canyon Road', m: 720, w: 'sight', k: 'phonebox', room: 1, n: 'The Collect Call', say: 'It rings now and then. It is always for whoever picks it up.' },
  { t: 'Mesa Road', m: 110, w: 'sight', k: 'skull', room: 1, n: 'The Doorman', say: 'A steer\'s skull on a post at the edge of town. It has seen everybody go out and is keeping count of who comes back.' },
  { t: 'Mesa Road', m: 540, w: 'sight', k: 'van', room: 2.2, n: 'The Permanent Camper', say: 'Came for a weekend. The awning has been up so long that something has nested in it, twice.' },
  { t: 'Mesa Road', m: 800, w: 'bars', n: 2 },
  { t: 'Mesa Road', m: 940, w: 'sight', k: 'library', room: 1, n: 'The Dry Read', say: 'A book box. Three westerns, a bird guide and a manual for a boat.' },
  { t: 'Arroyo', m: 250, w: 'sight', k: 'bottletree', room: 1.2, n: 'The Cottonwood Choir', say: 'Bottles on a dead cottonwood. They only know one note but they know it very well.' },
  { t: 'Slickrock Loop', m: 340, w: 'sight', k: 'spyglass', room: 1.1, a: 2.2, n: 'The Lizard Glass', say: 'A brass telescope looking over the slabs. Somebody has worn the brass bright pointing it at something large and pink.' },
  { t: 'Slickrock Loop', m: 730, w: 'drop' },
  { t: 'The Halfpipe', m: 90, w: 'sight', k: 'fixit', fix: 1, room: 1.1, n: 'The Pit Lane', say: 'A stand, a pump and a tyre lever on a cable, at the mouth of the pipe. Convenient, and a little pointed.' },
  { t: 'Red Ledge', m: 1070, w: 'sight', k: 'bench', room: 1.2, view: 1, n: 'Ledge Seats', say: 'A plank on two rocks at the lip of everything. Unreserved.' },
  { t: 'Hoodoo Alley', m: 730, w: 'sight', k: 'boules', room: 2.6, n: 'The Alley Court', say: 'Boules on red gravel, a chalk score on the rock behind. It is 11 to 12 and has been since spring.' },
  { t: 'Gooseneck', m: 780, w: 'rolls', n: 5 },
  { t: 'Sunset Rim', m: 65, w: 'waves', n: 4 },
], highland: [
  // Loch Ring's four ways down (Finn, 2026-12-27: "There's not enough going on"). The Long Dram, off Sgùrr Mòr
  { t: 'The Long Dram', m: 60, w: 'sight', k: 'casks', room: 1.8, reach: 60, n: 'The Top Shelf', say: 'Three casks at the top of the line, kept for best. Nobody has said what best is. They get turned a quarter every Sunday, just in case.' },
  { t: 'The Long Dram', m: 180, w: 'berm' }, { t: 'The Long Dram', m: 330, w: 'waves', n: 4, steep: 0.2 }, { t: 'The Long Dram', m: 480, w: 'berm' },
  { t: 'The Long Dram', m: 620, w: 'table', steep: 0.2 }, { t: 'The Long Dram', m: 760, w: 'berm' },
  { t: 'The Long Dram', m: 860, w: 'sight', k: 'bench', room: 1.2, view: 1, n: 'The Halfway Seat', say: 'Halfway down, or halfway up, depending on the queue for the casks. The plaque says SIT DOWN BEFORE YOU LOOK.' },
  { t: 'The Long Dram', m: 1000, w: 'sprint', len: 420 }, { t: 'The Long Dram', m: 1520, w: 'waves', n: 5, steep: 0.2 }, { t: 'The Long Dram', m: 1650, w: 'table', steep: 0.2 },
  { t: 'The Long Dram', m: 1780, w: 'sight', k: 'stall', c: 6, gives: 'shortbread', room: 1.7, n: 'The Last Biscuit', say: 'A tin and a jar, at the bottom of a very long hill. There is only ever one biscuit in it. When you take it there is another one.' },
  // Back to the Boats, off Beinn Ruadh to Camus
  { t: 'Back to the Boats', m: 90, w: 'berm' }, { t: 'Back to the Boats', m: 210, w: 'table', steep: 0.2 }, { t: 'Back to the Boats', m: 330, w: 'waves', n: 4, steep: 0.2 },
  { t: 'Back to the Boats', m: 520, w: 'sight', k: 'crabpots', room: 1.5, reach: 260, n: 'The Highest Creels', say: 'Lobster pots, five hundred feet up a hill. They came up on the chair by mistake and nobody has gone back for them. One of them has a grouse in it. The grouse can leave.' },
  { t: 'Back to the Boats', m: 590, w: 'berm' }, { t: 'Back to the Boats', m: 700, w: 'table', steep: 0.2 }, { t: 'Back to the Boats', m: 820, w: 'rolls', n: 4, steep: 0.2 },
  // Fergie's Field, under the tractor
  { t: "Fergie's Field", m: 60, w: 'sight', k: 'spyglass', room: 1.1, n: 'The Weather Glass', say: 'For seeing what the weather is going to do. If you can see Skye it is going to rain. If you can’t, it is.' },
  { t: "Fergie's Field", m: 120, w: 'berm' }, { t: "Fergie's Field", m: 230, w: 'waves', n: 4, steep: 0.2 }, { t: "Fergie's Field", m: 330, w: 'table', steep: 0.2 }, { t: "Fergie's Field", m: 440, w: 'berm' },
  { t: "Fergie's Field", m: 560, w: 'sight', k: 'bales', room: 2, n: 'The Spare Tractor', say: 'Hay, in case the tractor stops and they have to go back to the horse. The horse has asked them to look after the tractor.' },
  { t: "Fergie's Field", m: 660, w: 'waves', n: 3, steep: 0.2 },
  // The Red Thread, steep, from the railway
  { t: 'The Red Thread', m: 150, w: 'berm' }, { t: 'The Red Thread', m: 260, w: 'table', steep: 0.2 }, { t: 'The Red Thread', m: 380, w: 'berm' }, { t: 'The Red Thread', m: 520, w: 'rolls', n: 5, steep: 0.2 },
  { t: 'The Red Thread', m: 700, w: 'sight', k: 'fixit', fix: 1, room: 1.1, n: 'The Brake Stop', say: 'A pump, a stand and a bucket of loch water for your discs. It hisses. It is a good place to be told about somebody else’s brakes.' },
  { t: 'The Red Thread', m: 780, w: 'berm' }, { t: 'The Red Thread', m: 880, w: 'table', steep: 0.2 },
  // and two places the quiet roads can be raced from
  { t: 'Achadh Track', m: 120, w: 'bars' },
] };
