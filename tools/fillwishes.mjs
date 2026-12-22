// What Four Winds' empty stretches get (tools/fillspots.mjs finds where each one fits and prints src/fills.js's lists): `t` the trail, `m`
// metres along it, `w` what: a sight (`k` its kind in sightMesh.js, `n`, `say`), or something in the tread. A sight with `gives` or `fix`
// is a stop (fills.js). Left quiet on purpose, one long stretch a side: Tanuki Trail in the east, the Coastal Trail along the bluffs
// by the lighthouse in the west, the top of Fog Ridge Fire Road in the north-west, the back of the Whaleback in the south.
export const WISHES = [
  // Alpine Road and the north
  { t: 'Alpine Road', m: 450, w: 'sight', k: 'library', room: 1.1, n: 'The Hairpin Library', say: 'A little free library on a post at the foot of the climb: two thrillers, a bird guide and a chain-wear gauge. Take one, leave one.' },
  { t: 'Alpine Road', m: 1035, w: 'sight', k: 'koi', room: 1.1, c: 1, n: 'The Climbers\' Flags', say: 'Old race numbers and jerseys strung up a pole by the sunflowers, one for everybody who said they would never ride this road again.' },
  { t: 'Alpine Road', m: 1570, w: 'sight', k: 'bigchair', view: 1, room: 2.2, n: 'Der Grosse Stuhl', say: 'A chair three metres tall, looking at the view. Built by a carpenter who was told to make a bench and had a point to make.' },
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
  { t: 'Coast Road', m: 900, w: 'sprint', len: 400 },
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
