# The new town centers

Finn, 2026-12-29, of six main streets drawn as pictures: "and these cities are good - honestly there could be more like this on the story islands overall." Of eight more drawings for the five story islands, the same day: "These are all awesome to do them."
Each gives a town one strong idea of its own, because six islands had the same main street. The names, the people, their words and the layouts are Claude's, not yet judged by Finn in the game.

## How one is made

- **A file of data for each** (`src/ringhamRing.js`), listed in `ALL_CENTERS` in `src/centers.js`: houses, floors, treads, walls, rails, lamps, seats, people, strolls, and at least one lap that check.mjs rides both ways.
- `layCenters` is called after everything else is placed (after `layLeft`), in Explore and Story mode; the told stories were written without them. **It moves nothing already placed**: trees and bushes in the way come out, the rest stays, and the check fails if a house stands on something.
- `src/centersMesh.js` draws them: `house` is the tall gabled house, `rail` a white rail that follows the ground. All that stands still is one mesh. `src/centersfolk.js` runs the people and the shops (`CENTER_SHOPS` in mainstreet.js) through the hooks of Homespoke's cozy places.
- The whole group has to be on the `MIRROR` layer, not only its meshes, or the harbor does not show it.

- **All are laid** (Little Ringham's harbor ring since 2026-12-29, once Story mode had been replayed with it there). One drawn for land that isn't in the game yet waits in `NOT_YET` in `src/centers.js`.

- **Ground underfoot is plain** (Finn, 2026-12-29: "The like cobblestone ground in Cable Street by the gondola looks bad on the screen. Maybe just go for gray. It's kind of like too high detail. Apply this logic sort of throughout"). No small stones or bricks drawn on the ground: big slabs, about 13 ft, of nearly one tone (3% either way), gray for stone (`PAVED` in `src/centersMesh.js`), brick red for brick. The same in Hollis and the old towns (`cityMesh.js`), Half Step, Square Taper's walks and the public squares (`publicMesh.js`). Boards keep their planks. New ground follows this.

## Little Ringham's harbor ring

- The harbor was already a square basin with a quay on two sides and the drawbridge on the third. The west side was a grass bank. It now has a stone quay level with the promenade, nine tall boathouses, a café, a wool shop and a grill, and two more houses on the east side. The gap by the bar is the bar's yard: leave it open.
- **The lap** is about a quarter of a mile: promenade, east quay, drawbridge, west quay. The last 56 ft of the drawbridge's north rail are left out (`br.sides`) so the turn off the bridge is wide enough to ride.
- A ramp goes down the face of the quay to the boats' dock (marinas.js), which was there first and has not moved.
- Must not be broken: the square (x -184 to -106, z 143 to 177) stays dead level, since Story mode floods it; nothing of this stands on it. The story's ways on the east quay and over the drawbridge are clear.
- The flock of geese grazed where a house stands now, so critters.js moves a flock aside when its spot is built on.
- Cost: 11 to 23 more draw calls where it is in view, of about 450 to 650, software renderer. Not timed on Finn's Mac.
- Not felt by Finn: the turn off the bridge, the ramp to the dock (one in five), how full the quay feels.

## Cable Street, Wrenchberg

- The Lake Gondola's bottom station stood alone in a flat meadow at the end of Main Street. Ten houses over arcades now line both sides of the way out, the cabins climb past the upstairs windows, and leave through a gate with a clock and a room over the street (`src/cableStreet.js`; the gate and the flower bed are in `src/centersExtra.js`, where anything only one center has goes).
- The lift, its station and its towers have not moved. Main Street was joined to the station by the 33 ft it was short of. The bed of flowers lies where the cabins hang too low to ride under.
- Three shops: Cabin Fever (hot drinks), Warm Hands (knitwear), Melting Point (cheese). `house` got what this needed: `arcade`, the styles 'step' and 'chalet', windows round the back, and snow on the roofs (`drifts`), which shows once snow lies.
- **The lap** goes up one side, through the gate, round the first tower and back, and round the station.
- Not felt by Finn: riding under the cabins, whether ten houses are enough by themselves in that much meadow.

## Infield, High Flange

- Finn, of its first drawing: "For the velodrome on high flange, make some of the shops like start at sort of the top of the ramp, like play with the verticality well, like consider everything." A village round a banked track let down into the plain between Harbor Street and Big Cup, on four levels: the green (26 ft under the street) with a café tower; the track, whose banking comes 15 ft up to the street on both turns; the street, level with the plain, which on the straights runs over the roofs of the shops that open beside the track; and a terrace 16 ft over the street, with a gate and a ramp from it across the street and into the banking (`src/velodrome.js`).
- **Exact ground, laid late**: `world.setGround` takes a shape over a box, and may be called for several on one island if their boxes don't touch: `at` (the ground), `deck` (what goes over the tunnel, unless you are in it), `surface`, and `sunk` (how far the land's own mesh is drawn under it). `src/velodromeMesh.js` draws the same shape. `T.ground` in a center's data asks for it.
- A lane goes down from the south, under the street and the track, to the green. A rail with a fifth value is one that a way goes under. `rideLine` takes `feet: true` where one way crosses over another, and the reach in check.mjs counts levels.
- Three shops: Skid Patch (coffee), Tubulars (jerseys, beside the track), Bell Lap (bread).
- Ridden by a bot: the track, the street with its four slopes, and the tunnel, both ways at 8 and 11 mph; from the gate and from Skid Patch's door into the track without falling. From the gate at speed it flies the banking and lands on the green (1.2 s of air).
- Not felt by Finn: how the banking holds, the drop, whether the banking is steep enough. Its steepest is about 45 degrees at the lip (`W`, `TOP`).

## The Long Room, Old Chainstay

- The covered bridge over the strait on South Road is the street: six shops hang off it over the water, their fronts under its roof, with open bays and benches between them, and six houses stand on the banks (`src/straitStreet.js`). A boardwalk goes down the west bank, under the bridge and up the other side, so there is a lap over and under.
- `T.bridge` makes a bridge already there into a center's own: its width and height, `under` (you can be below it, as with a high bridge) and `own` (main.js leaves drawing it to the center). It was 21 ft wide, now 34 ft, level, and 2 ft higher so the banks stay under its floor. The told stories never lay the centers, so there it is the plain covered bridge.
- `T.room` lights the inside of a roofed room after dark: warm, nearer the lanterns more, in the mesh's own shader, so it costs no lights and no draw calls. People in there are not lit by it.
- People stand and stroll as seen from above (`feetAt(null)` in centersfolk.js), or whoever keeps a shop falls in the water when you ride under.
- Three shops: Lattice Eat (pie), Bait & Switches (lures), Cover Story (hats).
- The middle of the strait stays open for boats. The boardwalk's climb is about one in five, with a rail on its outer side: without it the bot rode off at 11 mph.
- Not felt by Finn: riding through with people about, the climb, whether the houses on the banks are wanted.

## Spill Street, Old Chainstay

- Big Lake's straight edge is the top of a dam: 98 m of street level with the water, eight houses on the outer side hung over a cliff 165 ft above the sea, two jetties, and a platform to look down from. The lake runs out under the middle of it over a water wheel and down the cliff (`src/damStreet.js`). Big Lake Loop is the street here.
- The wheel turns and the water slides through `frame` in `src/centersExtra.js`; `still()` on a center's mesh stops both, for when the lake has run dry in Story mode. Nothing calls it yet: the July scenes should.
- The hung houses stand on stone feet built up off the rock (Finn, 2026-12-29, of the white one on two thin poles, with the lake trail then painted down the cliff beside it: "I'm detecting a little bit of slop here. Why does that trail do that?").
- `hung` on a house: no back door, back windows lit at night, and its walls count only for whoever is up at its height.
- Three shops: Best Dam Coffee, Sluice Juice (cold drinks), High Waters (trousers).
- Not felt by Finn: how close the lake is to the wheels (there is no rail on that side), the platform.

## Cinder Row, Braze Peak

- A street in the bed of an old lava channel north of Harbour Street: eight round-roofed painted shops along the foot of black walls, three hot pools, two bridges overhead, and above the shops a winding half pipe up to the Hot Plate trail (`src/cinderRow.js`; its shape is `GROUND` there, drawn by `src/cinderMesh.js`). The house style 'vault' is its own.
- It drops 13 ft from Harbour Street and climbs 33 ft to the trail, about one in five.
- The Harbour Anchor and the locked box beside it were there first: the way in bends round them.
- A stroll must not pass under a bridge: people are placed from above and would pop up onto it.
- Three shops: Hot Buns (bakery), Ash & Oats (coffee), Cold Flow (shave ice).
- Not felt by Finn: riding down the half pipe, whether it wants to be steeper at the sides. You can't bathe in the pools yet, only sit by them.

## Keel Street, Pinch Flats

- A street of sand east of Flotsam's road runs down the beach into the sea between two boardwalks on stilts; the eight houses on them are roofed with boats, keel up (house style 'hull'). The boardwalks meet in a pier head with benches, a rope bridge crosses halfway, and a ramp comes down to the sand (`src/keelStreet.js`).
- The boards are level with the beach at the top and 13 ft over the sea bed at the pier; you can ride under the houses, further out at low tide.
- Boards of a center's floor over sand ride as dirt (`surfaceAt` in world.js): on sand the bot washed out turning onto the rope bridge.
- Three shops: Hull of a Lunch (fish), Shore Thing (shorts and shirts), Tide Tables (coffee).
- Not felt by Finn: the turn onto the rope bridge.

## Outcrop, Fells Island

- Nine granite houses either side of a street that comes off Nanepashemet Road and runs down across the meadow north of Fells Harbour to a quay, a wharf 140 ft long and a light on a rock (`src/graniteStreet.js`; its shape is `GROUND` there, drawn by `src/graniteMesh.js`).
- Up the middle lies a back of bare rock. You ride up onto it at the top; it stays level while the street goes down on both sides, and it ends in four steps of about 2 ft. A bot rides over it and off the end at 8 and 11 mph without falling.
- `down: true` on a lap: check.mjs rides it one way only.
- The gap in the south row is for the crescent house (modern.js), which was there first: it looks out through it.
- Three shops: Taken for Granite (work clothes), Bowl Over (chowder), What a Foghorn (coffee).
- Not felt by Finn: the steps, how much of the street the rock takes.

## Tumbledown, Paradise Valley

- A dirt street south off Main Street between the Dirt Lab Line and the Flowtrain: five rollers down the middle, 26 ft from top to top and about 2 ft 4 in high, six shops with false fronts on two boardwalks under a porch, then a ring with a 6 ft 6 in bank round an old cottonwood, three more houses, and a way out to the Pump Track (`src/dirtStreet.js`; its shape is `GROUND` there, drawn by `src/dirtMesh.js`). House style 'false'.
- The cottonwood is drawn here, not one of the island's trees: they are too thin at that size. `year(look)` on a center's mesh is called once a game minute with the island's season (`d.look`), and turns, thins and bares its crown.
- Three shops: Tubes & Tacos, Hat Trick (hats), The Long Roots (cold drinks).
- Not felt by Finn: whether the rollers can be pumped, the bank, whether the boardwalk is wide enough to ride past people.

## The Underhang, Redrock

- Seven mud houses on the canyon's floor, 184 ft below the rim and the town, four of them under a brow of rock (`src/cliffStreet.js`; its shape is `GROUND` there, drawn by `src/cliffMesh.js`; house style 'adobe'). The way down is a road cut into the wall round a bend of the canyon in three legs, about 1 in 5; the lowest leg is the top of the brow, so you ride down over the roofs, land by the river and turn back to find the houses under you.
- The railway's viaduct crosses the canyon here: one of its piers (261.9, 835) stands just past the foot of the road, which lands short of it. Move neither.
- The brass target that stood on this wall (brass.js) stood where the road turns now: it is 38 ft further out, on the rim, rung from the same spot.
- A surface that throws a shadow on itself comes out striped, so only the brow's underside throws one.
- Three shops: Rock Bottom (coffee), Sedimental Value (old clothes), Chile Reception. A spring and a cottonwood by the river.
- Not felt by Finn: the two turns, the drop beside the road, how dark it is under the brow.

## The Tidewalk, Shiosai

- A street of stairs from the end of Shiosai Lane down to Pine Beach: five terraces, 33 ft in all, nine tiled houses stepping down both sides (house style 'machiya'), paper lanterns on lines over it, across Maple Run and out on a jetty (`src/stairStreet.js`; its shape is `TERRACES` there, drawn by `src/stairMesh.js`).
- **A paved line runs smooth down the middle**, 12 ft wide and about 1 in 4, never more than 2 ft above or below the stairs beside it. The stairs ride too, downhill.
- The north side has no fifth house: Maple Run comes by there. The two old houses at the top and the stashes have not moved.
- Three shops: Flight of Tea, Rice to Sea You, Tread Lightly (shoes). The maples turn red with the year.
- Not felt by Finn: riding back up the middle, whether the edge of the paved line trips you.

## Bothsides, Obergrat

- The gorge at the end of the village street was a ditch nobody crossed. Its walls are now stone and stand up straight, 49 to 79 ft down to a stream; seven chalets face each other over it, and three bridges tie the sides together: stone, rope, stone (`src/gorgeStreet.js`; its shape is `GORGE` there, drawn by `src/gorgeMesh.js`). The stream goes over the edge into a pool in the valley below.
- Each bridge widens where it lands (`LAND`, `NECK`): with square ends the bot caught the rail on every turn.
- The hay cart of towns.js was at the bottom of the ditch and is still there, so the south bridge stands at z -779, clear of it.
- The rope bridge does not sway or sag: its boards are a flat floor.
- Three shops: High Strung (rope, knitwear), Gorge Yourself (dumplings), Gap Year (coffee).
- Not felt by Finn: the turns on and off the bridges, the height of the rails.
