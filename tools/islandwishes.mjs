// What the story islands' empty stretches get, in fillwishes.mjs's own words (`by`: [x, z] picks the path of that name passing there, where
// a road has two). tools/fillspots.mjs finds where each fits and prints the lists for src/islandfills.js.
const hump = (t, m, w, o) => ({ t, m, w, ...o }), sight = (t, m, k, n, say, o) => ({ t, m, w: 'sight', k, n, say, ...o });
export const WISHES = {
  // Left quiet on purpose: the last climb of Lookout Fire Road up through the fog, and Sea Lion Rocks, where the sea is enough.
  redwood: [
    // Bluff Road, nearly 2 km with nothing on it
    sight('Bluff Road', 235, 'crabpots', 'The Crab Pots', 'Pots stacked three high and a post of buoys, every boat its own colours. The season opens when it opens, says a note.', { room: 1.6 }),
    sight('Bluff Road', 1190, 'carving', 'The Welcome Bear', 'A bear cut out of a stump with a chain saw, one paw up. His sign says WELCOME, and under that, smaller, SLOW DOWN.', { room: 1.2 }),
    hump('Bluff Road', 1330, 'bars'),
    sight('Bluff Road', 1500, 'van', 'The Bluff Road Van', 'A camper van facing the sea. The curtains are open, the kettle is on, and nobody has seen who lives in it.', { room: 2.6 }),
    sight('Bluff Road', 1690, 'bigchair', 'The Whale Chair', 'A chair three metres tall for watching whales go by. Tally scratched on the arm: 41 grey, 2 blue, 1 maybe a log.', { room: 2.2, view: 1 }),
    hump('Bluff Road', 1850, 'sprint', { len: 330 }),
    sight('Bluff Road', 2030, 'stall', 'The Pie Hut', 'Huckleberry pie by the slice, still warm, and a box for your conscience. The baker watches from the trees, or that may be an elk.', { c: 0, gives: 'pie', room: 1.7 }),
    sight('Bluff Road', 2250, 'mystery', 'The Mystery Spot', 'Water runs uphill here, says the sign. The shack leans one way, you lean the other, and the ball at the bottom rolls to the top.', { room: 2.6 }),
    hump('Bluff Road', 2420, 'bars'),
    sight('Bluff Road', 2570, 'fixit', 'The Bluff Road Pump', 'A repair stand on the windy side of the island. The pump handle has a knitted cover. Someone minds about your hands.', { fix: 1, room: 1.1 }),
    sight('Bluff Road', 2760, 'slab', 'The Big Slice', 'A slice through a giant, with flags in the rings. The outermost says FELL 1953. The one near the middle says LEIF ERIKSON, MAYBE.', { room: 2 }),
    sight('Bluff Road', 2930, 'library', 'The Driftwood Library', 'A book box made of planks off the beach. Every book in it has been dropped in the bath, or the sea.', { room: 1.1 }),
    // King Crest Fire Road
    sight('King Crest Fire Road', 250, 'treehouse', 'The Crow\'s Nest', 'Somebody cut the top off a dead giant and put a cabin on it. The light is on. The ladder is up, which means they are home.', { room: 2.6 }),
    hump('King Crest Fire Road', 420, 'bars'),
    sight('King Crest Fire Road', 580, 'tyrefence', 'The Ridge Tyre Fence', 'A fence hung with tyres that died on the climb. The knobbly one with the bite out of it met Gerald the elk.', { room: 2 }),
    sight('King Crest Fire Road', 760, 'bench', 'The Second Wind Bench', 'A bench exactly where you would want one. Carved in the back: NOT FAR NOW. It has been there forty years and it has never been true.', { room: 1.3, view: 1 }),
    hump('King Crest Fire Road', 930, 'bars'),
    sight('King Crest Fire Road', 1090, 'koi', 'The Quitters\' Flags', 'Race numbers and jerseys on strings, left by everybody who turned round here. The sea is right there. They could smell it.', { room: 1.1, c: 1 }),
    hump('King Crest Fire Road', 1640, 'waves'),
    sight('King Crest Fire Road', 230, 'carving', 'The Tall Fellow', 'Eight feet of him, waving, cut from one trunk. The town says he is not based on anybody. The town says it very quickly.', { by: [-416, 186], c: 1, room: 1.2 }),
    hump('King Crest Fire Road', 900, 'bars', { by: [-416, 186] }),
    // Elkhorn Ridge Road
    sight('Elkhorn Ridge Road', 410, 'table', 'The Loggers\' Lunch', 'A table made of one plank, four metres long. They ate twice a day and never sat down for less than six thousand calories.', { room: 2 }),
    sight('Elkhorn Ridge Road', 960, 'donkey', 'The Steam Donkey', 'A boiler and a winch on a log sled, left where the work stopped. It pulled giants up this hill, then itself. It got this far.', { room: 2.4 }),
    hump('Elkhorn Ridge Road', 1100, 'bars'),
    sight('Elkhorn Ridge Road', 1270, 'axe', 'The Logger\'s Axe', 'An axe twice your height, stuck in a log. The logger is said to be coming back for it, so the town keeps it oiled.', { room: 1.6 }),
    // Wilder Ridge Road
    sight('Wilder Ridge Road', 800, 'cairn', 'The Banana Slug Cairn', 'A stack of stones for the banana slug who lives at the bottom of it. He set off for the top at dawn. You can still see him.', { room: 1 }),
    sight('Wilder Ridge Road', 1000, 'stand', 'The Lemonade Freezer', 'A chest freezer with a solar panel for a hat, in the one patch of sun on the ridge. Popsicles. HELP YOURSELF. NOT YOU, GERALD.', { c: 3, gives: 'popsicle', room: 1.6 }),
    sight('Wilder Ridge Road', 1810, 'spyglass', 'The Coin Viewer at Wilder Ridge', 'Put in a bottle cap and look west: fog. Put in another and look east: the same fog, from the back.', { room: 1.1 }),
    sight('Wilder Ridge Road', 2420, 'bell', 'The Fog Bell of Wilder Ridge', 'A ship\'s bell in white posts. Ring it in the fog so the people coming up know there are people coming down.', { c: 1, room: 1.3 }),
    hump('Wilder Ridge Road', 2700, 'bars'),
    // Bald Hills Road, Lookout Fire Road
    sight('Bald Hills Road', 250, 'boules', 'The Horseshoe Pitch', 'A strip of gravel, eight steel balls and a chalkboard. It was horseshoes until the horse wanted them back.', { room: 3 }),
    sight('Lookout Fire Road', 950, 'shelter', 'The School Bus Stop', 'A shingled shelter at the foot of the fire road. One child used it, for eleven years. Her initials go up the post with her height.', { room: 2.2 }),
    hump('Lookout Fire Road', 1550, 'bars'),
    sight('Lookout Fire Road', 1880, 'fixit', 'The Lookout Road Stand', 'A stand, a pump and tools on cables, halfway up. Halvard from the fire station checks the tyre levers on Sundays.', { fix: 1, room: 1.1 }),
    // Elk River Road
    sight('Elk River Road', 980, 'stall', 'The Smokehouse', 'Salmon out of the Elk River, smoked over alder since breakfast. Take a strip, leave a cap. The cat has already had hers.', { by: [478, 755], c: 1, gives: 'salmon', room: 1.7 }),
    sight('Elk River Road', 215, 'windpump', 'The River Windmill', 'A wind pump filling a tank for some cows who moved away in the eighties. The frogs would like it left on.', { by: [345, 216], room: 2 }),
    sight('Elk River Road', 555, 'carving', 'The Jumping Salmon', 'A salmon taller than you, leaping out of a stump. In November the real ones come up the river to look at it.', { c: 2, room: 1.2 }),
    sight('Elk River Road', 1800, 'hives', 'The Alder Hives', 'A row of painted hives in the alders. The bees do the blackberries in July, and in the fog they stay in and complain.', { room: 1.8 }),
    // The dirt trails by the east shore
    hump('Spruce Bluff Trail', 330, 'skinny', { by: [778, 555], kind: 'ladder' }),
    hump('Spruce Creek Trail', 150, 'rolls'),
    hump('Lupine Trail', 780, 'table'),
  ],
};
