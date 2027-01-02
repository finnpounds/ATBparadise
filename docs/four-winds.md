# Four Winds (The Big Ring)

The flagship map: its country, railway, station yards, towns, sights, what fills it, dares.

- Four Winds (Finn, 2026-12-20: "a charming little city in the middle ... Harvard Square ... to the north ... mountains ... a gondola,
  some chairlifts, cool bike park ... Innsbruck ... to the south ... slick rock ... to the east ... New England and Japan ... covered bridges
  ... to the west ... coastal ... fire roads ... Bridge off to some chill little islands ... a little boat") is the fifth map, and the first
  3 km square (the others are 2 km): Hollis Square (brick, a college hall and clock tower) in the middle; the Nordkette north (up to 500 m,
  the Hollis Gondola from town, `kind: 'gondola'` draws red cabins, the Nordspitz and Ostgrat chairs, the Nordkette Bike Park, Grünsee and
  Blausee up high, Obergrat's chalets); the Slickrock south (rock trails, the Hidden Oasis); Momiji east (the Sakura River with covered
  bridges, Kasumi Lake, Lily Pond, planted cherries); the Headlands west (grass hills, fire roads, bluffs and beaches, open type `beach`
  is gravel), the ocean ("the Bay", round two islands by seams), the Headlands Bridge (`style: 'span'`, an open red span with towers) to
  Mango Cay, and the Driftwood Ferry (`places.ferries`, `world.FERRIES`: a boat taken either way from a dock, run as a lift in main.js) to
  Driftwood Cay. Palms are tree kind 2. Map size costs load time and memory, not frame rate (only what is in view is drawn): it loads in
  about 19 s in node against 10 s for a 2 km map. world.js scales its fixed tree, bush, boulder and plant tries by area (`AREA`, 1 on a
  2 km map, so nothing there moved), so the woods are as thick.
  More trails (Finn, 2026-12-20: "more trails, a little more just like density of cool stuff ... on the ride there should be more little
  fun side single track things to do"; "that is going to be like the map"): 44 more, laid after the first ones in `PATHS_SPEC` so the old
  lines kept theirs (dirt 46 to 82 km). A singletrack either side of each road out of town (Mill Race, Hedgerow, Orchard Line with tables,
  Arroyo, Dry Wash, Poppy Line, Creekside); Riverside Park south of the square with Riverside Jumps (three tables and a drop, ridden west)
  and a pump track (its rollers are jump kind `'pump'`, which world.js times as the lap; the trails' own are `'roll'`); the Höhenweg, a
  balcony trail across the front of the range; Kaiserschmarrn and Apfelstrudel under the Ostgrat Chair, Fog Chute and Seaward (park
  lines with no lift) off Fog Ridge and Bald Knob; Firefly Lane, a gravel lane from Momiji to the Slickrock over its own covered bridge;
  more rock trails (Hoodoo Alley, Gooseneck, Sunset Rim); a trail across each island. As with any new path on a made-up map, this
  reshuffled Four Winds' stashes, caps and plates (the other maps' did not move). Rock gardens keep 30 m clear of lift ends and docks.
  Load time: `height()` now looks up sites and built jumps by 64 m square (`tiles`), and path searches skip paths whose box is too far
  (`boxGap`); same answers on every map (checked by hashing stashes, trees, venues and heights), and Four Winds loads in about 22 s in
  node where it took 35 before the new trails.
  Quicker again (Finn, 2026-12-20: "see if just like there are ways to make the game run better"): `blocked()` looks up buildings by
  32 m square (`housesAt`, in building order, so the first hit is the same) and skips trunks out of reach before the square root,
  `bermLift` looks up berms by square, and the dead-end, puddle, plant and disc golf searches reject by box first. Every placed thing,
  and height, surface and `blocked` on a 7 m grid, hash the same on all five maps. In node Four Winds' world builds in about 12 s
  (it was 27 with the later additions), the 2 km maps in 5 to 6 s (6 to 10). Changes to these searches must keep the answers:
  hash the exports of world.js and venues.js before and after.
  The biggest find: world.js and venues.js wait at the top (`await stage`), and V8 never compiles loops at the top of such a module
  fast, so the height smoothing alone took 1.5 s. Every top-level block in them is now a function called on the spot (`(() => { ... })();`),
  and the hot bare loops are wrapped the same way: same code, same answers (hashed), Four Winds' world in about 6 s in node and the
  2 km maps in 2 to 3 s. Keep heavy loops in these two files inside a function.
  Quicker still (2026-12-21, with the islands, since every crossing is a load): `nearestPath` looks path corners up by 32 m square
  (`NEAR`, ring by ring, ties to the earlier path and corner as before; `indexPath` for paths added later, as `layFlow` does), the
  bar's search looks up what must be clear of its yard by 8 m square (it walked every tree for every cell: 5 s on Paradise), and
  `dropTrees` keeps the trees in one pass instead of splicing each out. Every export of world.js and venues.js, 20,000
  `nearestPath` answers and heights hash the same on all six maps; world and venues load in node 2 to 3 times quicker
  (Four Winds 27 s to 11 s, Paradise 10.7 to 4.7, on a busy box).
  Gentler, with more lifts (Finn, 2026-12-20: "The islands are also like way too steep"; "dial down the steepness overall of everything.
  Like, still have some fun, like, steep sections you can skid down"; "add more like lifts ... ski lifts with mid-load stations ... going
  up any big climb with switchbacks"): the range is about three quarters as tall (393 m of relief), the hills and slickrock domes about two
  thirds, the islands low with a level beach all round. Paths are held to a grade by kind (`GRADE`: road 6%, gravel 8.5%, dirt 11%, rock
  12%) unless marked `steep` (Summit Descent, Stairsteps, Steinbock, Red Ledge, Seeblick, Wurzelweg) or a park line. Dirt steeper than 12%
  went from 39% of its length to 17%, land steeper than 30% from 43% to 30% (the generator prints these). Seven lifts: the gondola (now
  with a Mittelstation on the Höhenweg), Nordspitz and Ostgrat as before, and the Obergrat Chair beside Alpine Road's hairpins (mid station
  on the Höhenweg), the Kasumi Chair from Momiji up to the Ostgrat Chair's bottom, and the Fog Ridge and Bald Knob Chairs from the Coast
  Road. A lift can have `mid` (a point on its line where you can also get on for the top) and `top` (what the prompt calls the top); lifts
  show on the maps (🚡). main.js draws each lift's towers as one mesh and its chairs as one InstancedMesh (they were three meshes a chair).
  This reshuffled Four Winds' stashes once more; the other maps are unchanged (hashed). The generator now hands world.js each workshop's
  trail point (`besideAt`), so a workshop can't land on a re-routed trail, by water or at a lift's end.
  Biomes (Finn, 2026-12-20: "Consider little biomes and transitions between those biomes, make each place even more distinctive"):
  `BIOMES` in the generator, 16 on Four Winds, looks only (src/biomes.js), so nothing placed moved. Each gives its trees' colours and
  shape (`tall`, `wide`; trunks collide as before), `evergreen` broadleaves, `larch` conifers (gold in autumn, bare in winter) and the
  meadow and forest-floor colours. North: dark spruce low (Fichtenwald), a larch belt from 200 m, stunted pines and tundra over 285 m
  (Hochalm). East: scarlet Momiji hills, Birch flats, Tea terraces, the Sugi grove's tall cedars at the Fox Shrine. South: Cottonwood
  wash on the way, Juniper flats on red sand, the Hidden Oasis green all year. West: Golden hills with wide dark live oaks, the Fog
  forest's redwoods on Fog Ridge, grey Bluff scrub. The cays are green all year; Orchards lie between town and Momiji. Near a rim trees
  are dealt to one side or the other one by one, and the ground's colour fades across. The maps don't show biomes yet.
  Area by area (Finn, 2026-12-20: north "rows of rolling building mountains ... lifts connecting all the stuff, and high alpine lakes and
  ... Krumholtz"; slickrock "a giant flow skate park just carved into the rock ... arches and plateaus ... a few cactuses"; east "quarries
  ... the Japan shoreline ... nice beaches"; foothills "rolling and scenic and sort of chill, almost kind of like the south of France ...
  make those like gravel roads pretty good"; islands "flatter, beachier"). One rebuild, so Four Winds' stashes moved once more (other maps
  untouched: only the generator, main.js's trees and sightMesh.js changed). North: the range climbs in rows 300 m apart (`rowsAt`), a
  pitch, then a bench or hollow; Spiegelsee and Murmelsee in the high hollow, each with a loop; four more chairs (Spiegelsee and Westgrat
  from Obergrat up to the Grat, Sakura and Murmel from Momiji up to its east end), eleven lifts in all; a Krummholz biome (knee-high dark
  pine, 255-315 m) under the Hochalm. South: five mesas (`MESAS`: level tops, 12-17 m cliffs), three half pipes (`pipe: metres` on a rock
  trail: The Halfpipe, Snake Run, Toilet Bowl; the rock is worn into a U along the trail, walls following its bends, not near its ends,
  other paths or mesas), `flow: true` rock trails get berms from bikepark.mjs with no jumps or dirt pads, four more arches (`big` on an
  arch sight scales it; pipe arches stand on the walls) and 130 saguaros (planted tree kind 3, drawn by main.js as `cacti`, all crown).
  East: Shiosai Bay (`BAY`, a second sea at the east edge, 30 m of level sand, Pine Beach's path and black pines, the Floating Gate, a
  torii standing in the water, the hamlet of Shiosai), Ishikiri Quarry (flooded, a rim trail) and the Bench Cut (dry, the Gooseneck
  rides down its benches), both as on Covered Bridge Country. Foothills: easy swells in a ring round town and a gravel road right round
  it in four quarters (Chemin des Vignes, Lavender Lane, Olive Road, Sunflower Road) lined with cypress pairs, through four field biomes
  (vines, lavender's purple ground, olives, sunflowers), over three more covered bridges (Vineyard, Lavender, Olive Mill). To the path router a stream is wet all along its line (`seam`): pools
  laid end to end leave slivers the water grid calls dry. Islands: 22 m of level beach and a 3.6 m rise.
- The Loop Line and the tours (Finn, 2026-12-20: "missions in the town that point you towards each kind of like area ... a train that
  runs in a loop around ... the outside edge ... of the map, that gets you from ... the north, the south, the east, and the west ... easily").
  A made-up map can give `places.loop` (halts `{ name, area, x, z }`) and `places.tours` (`{ id, name, from, steps: [{ go, say, r, x, z | sight }] }`);
  world.js, last of all and with no dice, moves each halt to clear, fairly level ground 3-14 m off a path (`world.LOOP`, with `face`) and gives
  sight steps their sight's place (`world.TOURS`). Four Winds has four halts (Alm, Shiosai, Hoodoo, Driftwood): a platform, a sign and a red and
  cream railcar, one mesh each. Enter at a halt, or at the town's station (the same card as the trains to the other maps), rides to any other
  stop at once; 🚃 on the maps. Since the railway (Finn, 2026-12-21: trains "all going into the center ... the infrastructure for the trains should be thought up kind of in a fun, intelligent way"):
  `layRail` (railway.js; main.js calls it last, after `levelStands`, so nothing placed moved) lays a straight line from Hollis Central, an elevated
  station over `STATION`, out to each halt. Its height is a search along the line (4 m steps): both ends level for a 34 m platform 6.5 m up,
  viaduct where the land falls away (cheapest), tunnel where it rises (portals drawn), low track costly and never within 3 m of a trail (over
  it by 5 m or under it by 4.5), never under a roof, only viaduct over water. A line that needs more than 8% (adhesion) is a rack railway (green
  car, rack rail, up to 48%): the Nordkette Rack Railway (918 m, 45%) and the Headlands Rack Railway (1128 m, 25%); the Shiosai Line (1336 m, 224 m
  in tunnel) and Hoodoo Line (1359 m) are red and cream two-car trains. Piers every 24 m, nudged off paths, buildings and stashes, are solid
  (`world.addSolid`); trees within 4.5 m of the track are cleared in the browser only (`world.clearTrees`). A shuttle runs each line (16 m/s,
  rack 8, 25 s at each end). The halt card now rides it: in to Hollis Central and out, four times sped up (Space hurries, Q or ◯ is there at
  once), the camera free round the train; drawn on the minimap in dark red, tunnels dashed. A halt with a line has no railcar or ground rails.
  Since 2026-12-28 Hollis Central is a round hall of iron and glass with a clock tower, the piers iron arches, and each halt in its town's style (`loopMesh.js`; docs/stations.md, which has the other maps' railways too). Seen headless; not ridden by Finn. Not built: the outer ring, a train map, stops between.
  **No more tunnels (Finn, 2026-12-30, riding it in Story mode: "Trains going through mountains from Hoodoo to Hollis").** The new land put a 135 m tunnel on the Hoodoo Line. The land has no hole in it for one, so the train
  and the bike sank into the hillside with the camera out on top. `layRail` now looks for a way over the hills in the open first (`OPEN`: 8%, then 10% on wheels; a rack railway at up to 48%), a meter or more over the
  land and the bank either side, and gives a line a tunnel only where there is none; no line has one today. The Hoodoo Line leaves Hollis at 10%, clears the ridge and crosses the canyon about 60 m up. The Headlands line
  dipped 2 m into a bank near Driftwood and goes over it too. check.mjs fails if a rail, or the ground 1.5 m either side of it, is inside the land. The other two lines did not move. A pier keeps
  off the Underhang's road (`NO_PIER`): towns are laid after the railway, so it can't see them. The ride's camera was never cut off by the land,
  tried from sixteen sides at three distances. Not ridden by Finn since.
  Tours (`src/tours.js`, `state.tours`, the map's save): four, one to each country, three steps each, one step open at a time in the Missions
  tab's Round the map group; coming within a step's reach on the bike pays 2 caps, the last 6, all four 15 more. On the bike or on foot.
- Station yards (Finn, 2026-12-21, off the train at Alm Halt: "a little cluttered ... a little flat plateau there or something. Just paths that make
  sense when you get to the train station"). `YARDS` in world.js, by hand, a halt at a time: where the halt stands, where its track ends (`end`, `deck`),
  a gravel square, a signpost (`signs`) and new paths out of it (`ways`, each cut to its own even grade: `wayGround`, last in `height()`). `layYards()` runs inside
  `layLateTrails`, so nothing placed moves. Alm Halt was on a slope under the gondola's cable by Alm Road's hairpins; it is now on the meadow over the
  gondola's top station: a timber station house at the end of the viaduct (trains.js `houseBoxes`), a square on the Nordspitz Spur, and the Stationsweg (49 m, 7 m
  down, 19% at most) to the gondola, Hut Road and the bike park trails. You get off facing the signpost. Shiosai (level) and Driftwood (falls about 2 m across) have none;
  Hoodoo's is below. Not felt by Finn.
- Hoodoo Halt's yard (Finn, 2026-12-22: "when you get off the train in hoodoo, it's so empty"): the halt stood on bare rock among the viaduct's piers; it is now a level gravel yard 17 m on (`YARDS`, with `track`, where the
  line still ends, so the railway did not move; `level`, a round stand; `bare`, gravel over rock; `shelter`, a shade roof instead of a station house, drawn by `shadeYard` in main.js). A signpost, bike stands, flags, cactus tubs. To do there: a cold
  cream soda (the Thirst Depot, a stop), the Hoodoo Tank to ring from 60 ft and a race to the Late Gerald (dares; new sight kinds `watertower` and `handcar`). In chapter three Cleo, who does the announcements, is there from the first day and points you
  to Professor Lim in town. Nothing placed moved. What is there and all the words are Claude's. Seen headless; not felt by Finn.
- Hollis built up (Finn, 2026-12-23: "downtown Hollis and Big Ring needs to be brought up to the standard of Wrenchburg ... in lots of places on the Big Ring"): College Avenue is brick blocks two and three floors high, triple-deckers at each end, the college behind
  columns, a picture house; brick sidewalks, a square of setts round the Founder with a fountain, 13 benches you can sit on. Sixteen small shops open (`HOLLIS` in mainstreet.js), one kind of thing each and none the same as Wrenchberg's. The generator was not run and
  `land` not raised, as Finn was playing here: all of it is laid late, and every export, every height and every story spot was compared with before; only buildings, paving and the plants under them differ. A spot the story looks for on grass still counts late paving as grass
  (`world.wasGrass`). A building's `face` says which side its front is on; anything that asks goes through `world.facing(b)`. `roof: 'flat'`. Draw calls are as before, triangles in town 5 to 8% up. Which shops, names and words are Claude's. Seen headless; not felt by Finn.
- The Big Ring's seven smaller towns (Finn, the same day: "see if you can do that in lots of places on the Big Ring"): Obergrat and the Alm are painted chalets round a maypole, Momiji and Shiosai dark timber with paper lanterns, Redrock adobe with vigas and a boot rail, Driftwood grey
  shingle and lobster floats, Mango Cay painted boards. 21 more shops open (`COUNTRY` in mainstreet.js), each selling one kind of thing, most of it food or parts of its own country (`wild` in snacks.js, sold nowhere else); a soak at Kasumi Sento washes your kit. Laid late like Hollis: no generator run, `land` not raised, only
  buildings, paving and the plants under them differ from before. Which shops, names, words and prices are Claude's. A new building must keep clear of the paths and what is there to find (check.mjs says so); one of these five kinds may stand on ground falling up to 0.7 m, since it has a foot. A town's view costs at most 22 more draw calls and 3 to 4% more triangles than before. Seen headless; not felt by Finn.
- Sights (Finn, 2026-12-20: "a little more just like density of cool stuff going on ... think about the areas of the map a little bit
  more"): a made-up map can give `places.sights`, named landmarks found once by riding or walking within reach (`world.SIGHTS`, placed
  last with no dice so nothing moved; `state.sights`, per map, by name; a cap each, 15 for the set; Book tab). Four Winds had 31 at first (69 since map pass two, below): the
  Founder on his high wheel and a fountain in town; summit crosses, cairns and a wayside shrine on the Nordkette; Senbon Torii (nine red
  gates over Fox Shrine Trail), the Fox Shrine, gates and stone lanterns in Momiji; Keyhole Arch and the Eye of the Whale over rock
  trails, hoodoos; Point Hollis Light, the wreck of the Driftwood Queen, anchors, benches. `src/sightMesh.js` draws each as one mesh
  with vertex colours (one shared material). Looks only: nothing about a sight is solid. A sight that is `on` a trail is a gate ridden
  through; the others are moved by world.js to the nearest clear, fairly level spot.
  Mango Cay's workshop is Desmond's Beach Bar & Bikes (it was a hidden "Rum Shack"; Finn, 2026-12-20: "You got to have a better one
  than that"): on the map, more stock, coffee and maps, and a thatched bar beside it (a sight).
- Spring blossom (same ask: "cherry blossoms and flowers ... fall in the wind"): `bloom` in seasons.js (mid-April to mid-May). Planted
  cherries (a fifth tree field) flower pink, one broadleaf in twenty anywhere (`isCherry` in main.js) white; petals fall round them and
  drift down the wind (trailfx.js `cherries`).
- Empty stretches filled (Finn, 2026-12-21: "do 1", fill the dead stretches on Four Winds, keeping a few quiet on purpose; `src/fills.js`): something about every
  half minute of riding. `tools/quiet.mjs` counted 48 stretches of 200 m or more with nothing by them (15.2 of 109.6 km of named trail, the longest 920 m of Alpine Road);
  there are 19 now (5.4 km, the longest 590 m). Each got one thing of its country's: 26 sights (95 in all), 23 humps, rolling dips, a table and a step-down, a berm, three
  skinnies, two sprints (East Road 320 m, Coast Road 400 m). Eight of the sights are stops: Enter (or ✕ on foot) takes one thing free a restock
  (cheese at the Alm, a hot can of coffee from the Last Vending Machine, a popsicle, a peach, oysters; `wild` in snacks.js: no shop sells them), and three repair stands
  mend any breakdown and lube the chain, free; `state.stops`, the map's save; on the full map once found. Quiet on purpose: Tanuki Trail, the Coastal Trail along the bluffs, the top of Fog Ridge
  Fire Road, the back of the Whaleback. Left empty for want of room: Alm Road by the station, the foot of Headlands Road, Harbour Road. Humps keep off every older sprint.
  Laid last with no dice, so nothing moved: only bushes and plants in front of a new sight are gone. After a Four Winds rebuild rerun fillspots.
  Not felt by Finn. Another island's empties: write its wishes, run the tool, add a `FILLS` entry.
- More in the west of Four Winds (Finn, 2026-12-22, riding west: "too spaced out, not enough stuff going on"; then of shrinking it, "maybe just putting more in it is a better one", "Yeah, awesome. Put
  more in it"): the map keeps its size. Four winding trails (`LATE_TRAILS` with `newer: true`: Lantern Wood, The Dawdle, Saltgrass, Last Light; 1.7 km), shaped like the climb Finn
  liked ("corners and straights ... the right sort of distance"), and in fills.js 28 sights, 22 humps, five berms, two skinnies. Five are landmarks to spot from Bald Knob and ride to: a windmill, a tethered
  balloon, a ten metre bicycle wheel, an observatory, a stone ring to the sunset. In sightMesh.js the kinds in `FAR` are drawn as far as the land is; a sight's `size` scales it. Time on the
  west's trails spent more than 20 s from the next thing went from 53% to 41% (north 39, east 37, south 35). Nothing placed moved (hashed): herds don't see `newer` trails when they look for a
  field (herds.js). Never raise Four Winds' `land` in maps.js for this. Slow riding there is the hills, not the grass: 38% of straight-line time is on climbs over 12%. Not felt by Finn.
  Then the Slickrock (Finn, the same day: "Slickrock sections in 4 winds feel a bit empty"): five rock trails (Lizard Line, Desert Varnish, Moonwalk, Sidewinder, Fossil Alley; 2.2 km), 28 sights, 37
  humps, a drop and six berms. To spot across the slabs: a balanced rock, a pink concrete dinosaur, a crashed saucer, a drive-in's screen. An `over` wish stands a sight across its trail (an arch, the giant's
  ribs), ridden through. The south's trails: 35% to 25% of the time over 20 s from the next thing. The Whaleback's back is still quiet on purpose, and no hump goes on a sprint. Not felt by Finn.
- The story islands filled (Finn, 2026-12-21, on the map check: "go ahead with all of it"), one at a time, as Four Winds was: `ISLAND_FILLS`, laid last with no dice, nothing placed moved.
  Share of named trail in empty stretches of 200 m or more, before and after: Redwood Coast 32% to 7% (Bluff Road's longest was 1960 m; 355 m is now the longest anywhere): 28 sights, 9 runs of
  rollers and a table, a skinny, a sprint (Bluff Road, 330 m), five stops (huckleberry pie, smoked salmon, a popsicle, two repair stands). Quiet on purpose there: the top of Lookout Fire Road, Sea Lion Rocks.
  Covered Bridge Country, which had no landmarks at all, 19% to 2% (longest 935 m to 265 m): 32 sights (the village green's soldier, bandstand and cannon, the Moonlight Drive-In, Harold the Moose...), five runs of
  rollers, a sprint (South Road, 300 m), four stops (cider doughnuts, maple candy, two repair stands). Quiet on purpose: the Corners Loop, the Bald Hill Descent.
  Strade Bianche 26% to 6% (640 m to 325 m): 31 sights (sector stones, the Three Escapees, two giant fiaschi...), no humps (they are white roads), a sprint (La Piana, 320 m), four stops (schiacciata, espresso, two
  repair stands). Quiet: the end of Pieve a Salti, the middle of Lucignano d'Asso. Highland Isle 14% to 4% (700 m to 275 m): 18 sights (passing places, a nessie, whisky casks, a caber...), one run of rollers, a sprint
  (Coast Road, 300 m), three stops (shortbread, two repair stands). Quiet: Tarsuinn Shore, the Heather Loop.
  To do another: wishes, `fillspots.mjs`, its lists into islandfills.js, then fillmoved.mjs and quiet.mjs. Seen headless; not felt by Finn.
- Dares (Finn, 2026-12-22: "instead of things to look at I want things to do. it's getting close in four winds"): 79 of Four Winds' landmarks ask for something, with what the game already
  had; no new sights, nothing placed moved (hooks only). Pass it at a speed (17, about 84% of flat out on the stock bike), jump so far near it (11), a trick or a line there (15), ring or hit it with a disc,
  slingshot, BB gun or bow (10), a disc through it (3) or stopped by it (2), fly down to it (2), a coffee, photo, fish, kendama catch or bird there (5), and 14 races on to another landmark, any line (the action button starts one, and gives it up;
  six of them join up in the west). Always on and no menu: near one, a purple sign under the objective line says what it wants and how close you came. 3 caps each once, 15 more for a side (north, east, south,
  west). The nearest five are missions; found landmarks carry a 🚩 on the full map; Book tab. `state.dares` (the map's save) by the landmark's name. A done target still rings when hit; a race can be ridden again for a best.
  A new dare is a line in `DARES`; `at` is in the sight's own metres as sightMesh.js draws it. A renamed sight needs its dare renamed. check.mjs fails if one can't be done. Seen headless (riding past, a race, a slingshot, a disc thrown); not felt by Finn: speeds, distances, race times.
- Footbridges, links and trail signs (Finn, 2026-12-20: audits "to make 4 winds like the best thing ever ... the map is kind of the
  whole game just as much as the handling"). The audit of Four Winds as ridden found named trails cut at streams in 11 places (a wade
  of 6 to 35 m, water drags like mud) and Lily Pond Loop joined to nothing. `world.layFootbridges()` (the end of world.js; main.js and
  check.mjs call it last, after `layFlow`, so nothing placed moved) works on every made-up map: where a named dirt or rock trail's end
  has water between it and another trail end (34 m) or path (36 m), it lays a plank footbridge (`BRIDGES` entry with `style: 'foot'`,
  also in `FOOTBRIDGES`; 2.6 m wide, at most 30%, deck clear of the water, off buildings, trail work, stashes, sights and skinnies) and a
  path piece over it (`bridge: true`); then any group of paths with 150 m or more of named trail that joins nothing gets one dry link
  of at most 60 m (`link: true`, `LINKS`). Trees, plants, rocks and roots on the new lines are taken out. Four Winds has 10 footbridges
  (vermilion rails east of x 550, timber elsewhere) and 2 links, Ridge and Gap 6, Paradise 3, Covered Bridge 2; the Fells none.
  main.js draws each as one mesh, on trestle legs to the stream bed (`height(x, z, false)` gives the bed under a footbridge).
  check.mjs rides each both ways. riders.js made its path graph before, so other riders don't use them. A trail sign
  (`trailSign` in main.js, `#trailsign`) names a trail a second after you roll onto it, with a ski-map grade and its length and jumps
  (`world.trailInfo(name)`: the share steeper than 12% over 12 m; ● easy, ■ over a tenth, ◆ over three tenths, ◆◆ over half), once in
  90 s a trail, not during a sprint; the full map's caption gives the same for the trail under the cursor. Found and not fixed:
  the Kasumi Chair (87 m up) has no trail down, only gravel road; laps off the Bald Knob and Mesa Chairs and the Headlands T-bar climb
  about 48 m on the way down; some streams lie in slots 15 to 20 m deep. Not felt by Finn.
- Map pass two: level ground and more to see (Finn, 2026-12-21: after the lifts "some things are just not in, you know, flat places or
  logical little areas"; "almost just a little bit too much like empty space, but some areas have like the perfect amount of density
  ... variety should be kind of key"). Three causes, three fixes, nothing placed moved but the sights (hashed against main: only
  `SIGHTS`, and `TOURS`, whose steps follow them). 1. A lift station's easing (16 m round its pad) tilted what already stood there
  (a lookout building 2.4 m across, the Alm Halt, a launch, a camp): `layLifts` now keeps the ground of every building, sight, halt,
  launch, helipad, workshop yard and mailbox near a pad, as it did the campsites' (`PAD_KEEP`); only the easing gives way, a deck stays
  level. 2. A sight's place only asked for a fall under a half of its width, 1.5 m off the path, so benches and cairns stood on banks
  and, since the trails were benched, on the cut itself: `SIGHTS` now looks first, 8 m farther, for a spot falling under a fifth of
  its width and 5.5 m off the path (found from 9 m, was 7), and takes the old rule only when there is none. 3. `world.levelStands(list)`
  (the end of world.js; main.js and check.mjs call it last, after the footbridges) cuts a small level stand (`STANDS`, eased out over
  3.5 m, applied last in `height()`) under each disc golf tee, basket and sight still on ground steeper than about one in eight,
  unless it is by a path, on a lift's pad, a bridge or a flow zone, or the bank is too steep: 60 on Four Winds, 1 to 8 elsewhere.
  Sights on fairly level ground: 54 of 59 (five have no level room: Whale Watch, the Queen's Anchor, Stadtblick, two summit marks).
  More to see: the 28 emptiest stretches of named trail (190 to 280 m from any building, sight, game, lift, bridge or herd) each got a
  sight of their country's (69 in all), in eleven new kinds drawn by sightMesh.js: bee hives, a horned skull on a post, a fingerpost,
  a soaking tub, six jizo, a freight wagon and an ore cart, a log trough, a picnic table, a windpump, a hay hut, a scarecrow. They are
  `put(...)` lines at the end of the generator's sights, so a rebuild changes only `places.sights`. Disc golf tees beside a trail are
  still on the slope. Seen headless: the meshes draw with no errors; not looked at closely, and not seen by Finn.
- A way down from the Kasumi Chair, tees by the trail, hot tubs (2026-12-21; the first two from the audit's open list, the third
  Finn: "You got to be able to chill in the hot tubs"). `world.layLateTrails()` (main.js and check.mjs call it just before
  `benchTrails`, so a late trail is benched too) lays `LATE_TRAILS`: trails routed offline by `tools/latetrail.mjs` on the finished
  map, keeping off water, buildings, stations, flow zones, the games and everything there is to find, so nothing placed moved
  (hashed: only `PATHS`, the trees, bushes, plants and seven rocks on the line, and one tower's foot height). Four Winds has one,
  (Gone since the second draft.) Tanuki Trail: 945 m of dirt from the Höhenweg 60 m from the chair's top station, west along the hillside, round a switchback
  that touches the Höhenweg again, and down to Quarry Road 140 m east of the bottom station; 71 m down, 4 m of climbing, 20% at its
  steepest over 12 m (■ on its sign). The face under the chair itself is a wall, so no route under 13% reaches the lake and none
  comes out at the station. Where it meets the Höhenweg and Quarry Road their treads moved by up to 10 cm. On the maps and the trail
  sign like any path; riders.js made its graph before, so other riders don't use it. `levelStands`: a tee, basket or sight beside
  a trail now gets its stand too, which fades out before the tread and its 0.6 m shoulder (`offTread`; check.mjs: no tread point
  near a stand moved a millimetre), and stands whose flats are a metre apart share the ground between by weight (a tee by the last
  hole's basket used to go without). A stand's gap to a tread is now measured to the trail's line, not its corners: on the Fells,
  whose corners can be 30 m apart, stands had cut up to 0.8 m into treads. Four Winds 80 stands (was 60); tees, baskets and sights still on a slope 22 to 9. A sight of
  kind `tub` (Four Winds: the Hot Spring Tub in the Slickrock, the Cedar Bath in Momiji) is a seat: walked up to on foot, ✕/Space
  gets you in (`soak` in activities.js, `mode.seat.tub`), sat on its floor with the water to your chest; it is sitting on foot, so
  the whole bag works (a beer and a smoke at once, rolling, snacks), and the soak rinses your kit (`state.dirt`). You sit on a bench 36 cm up (`TUB_Y`; Finn, 2026-12-21: "gotta be able to drink and smoke in the hot tubs"), so shoulders, arms and the can or cigarette are out of the water. Not from the
  bike (hop off first), no steam, no sound. Seen headless: the trail sign, the prompt and the soak; not felt by Finn.
- Redrock's carved lines (Finn, 2026-12-24, of the Slickrock: "super like swoopy and fun with lots of banked turns with the banking mechanics just
  absolutely perfectly dialed. Just like much more like the Slick Rock riding in Moab, Utah ... The big flat sections are cool as well ... lots of
  cactuses, and like have that be almost like merged with Joshua Tree a little bit. Or like the Badlands a little bit", and "just absolutely go for it").
  Four new rock lines through slabs that had nothing on them (src/swoops.js): Slipstream (922 m, 32 m down, from Moonwalk to a spiral under the
  railway), Coriolis (666 m, from the road by the Toilet Bowl), Roadrunner (386 m, Gooseneck to Fossil Alley) and Cinnamon Roll (408 m, Moonwalk to
  Desert Varnish). The names, and where they go, are Claude's.
  - A line is linked bends of 12 to 18 m radius, 80 to 130 degrees round, eased in and out, one straight into the next, at 3 to 5% on the whole:
    rock coasts at about 9 m/s on 5%. `carveRock` in world.js cuts the ground level across at the line's own smoothed height (`flowRaster`, as a
    flow zone's is), puts a berm outside every bend, and sweeps the rock up past the berm's shoulder (SWEEP) before easing back into the hill,
    so a bend is a hollow and not a wall. Its banks are `wide` 1.5 (WIDE): half as broad and tall again as a dirt berm, 1.5 m at the top and no steeper, and
    ridden by the rules physics.js keeps for those alone. 24 bends of the older rock trails with room round them are banked the same way (`on` rows).
  - It is laid after everything, with no dice, and nothing placed moved: main and this were hashed against each other, and the ground under every
    stash, cap, sight, shop, tee and house is within 25 cm of what it was. Its berms are not in `BERMS` (a list the saves and tools go by) but in
    `CARVED`; the bike finds them by square like any other. A line crossing a trail leaves that trail's tread alone.
  - Measured by tools/swoopride.mjs, not felt by Finn: a steady hand stays within 1.8 m of the line at 5, 7, 9 and 11 m/s with no brake to speak of and
    at most a quarter second of air. Coasting in at 5, 8 or 11 m/s, a third of the stick (`flow` in tools/slam.mjs)
    gets down every line, 5.8 m off at worst. Come into any of the 80 banks at 5 to 11 m/s with the stick right over, half over, a third over or let go, and none goes over
    the top; check.mjs holds the first of these. (An early count said dozens did: it had emptied `BERMS` to look at these alone, and the bike finds its berms by their
    places in that list. Hand the tools a copy of `world` with another list instead.)
  - The look: `strata` on the Juniper flats biome (biomes.js) stripes the mesas and cliffs, which were grey ledges, and swirls the slickrock
    faintly; a carved line is worn pale down its middle with a red and a cream stripe round each bank (`slickrock` in main.js). The ground is
    drawn from a point a metre, so a stripe narrower than 2 m or with a hard edge comes out as a saw. 236 saguaros and 334 Joshua trees
    (a fifth field, 'joshua', flora.js) stand in groves beside the lines.
  - 34 piles of round granite (homeDesert.js's `boulderPile`, drawn by piles.js), a mesh of some 3,000 triangles each, at least 11 m from any line and gone past 420 m.
    PILES in swoopLines.js holds what of each is solid; a pile whose size or seed changes needs its blocks worked out again with `pileSolids`.

- **The second draft** (Finn, 2026-12-29: "I fear big ring is now lacking"; caves "inside the giant mountains", "light coming through all sorts of cool passageways", "things that carve in and out",
  "a gondola that goes in there", "cave lakes you can land in with seaplane", "little hideaway coves"; on the drawing, "looks really good. could be a little rounder
  in parts. mountains look promising, and have the goosenecks cut through up through the desert more, with a few bridges over it. like a canyon situation"). The land, roads and trails are built; the caves
  are not in it yet (the trial below is a page of its own). Not yet ridden by Finn. Where an entry above disagrees about ground, trails or places, this one wins.
  Kept to the inch: Hollis, its streets, station, green and gate, Momiji Corners, and what the stories stand on. The heights in the file are still measured from 39 m under the sea (`lo` in the tool),
  so everything laid by hand on the first draft's heights is at the right level.
  The land (`tools/build_fourwinds.mjs`): a round coast (`inland`, `outline`); a wall of mountains along the north to 730 m (`alps`, `HORNS`); a sea inlet cut into them (the Keyway); a canyon of linked
  goosenecks through the whole desert (`NECKS`, `CANYON`, `SLOT`); six coves; a chain of ten cays off the west; a wide lake below town (the Basin); room levelled for three towns still to come
  (Redrock in the canyon wall, Shiosai's slope, Obergrat's gorge).
  The roads (`tools/roadwork.mjs`): Summit Road, 3.9 km from 722 m down to town at about 18%; Keyway Road down to the inlet; The Big Ring, a 9.7 km road right round the coast and out over the cays on its own
  bridges; three high bridges over the canyon (`spanOver`). `drawn` in a spec draws a curve and fits it to the land, `cut` cuts it into a face; a later road leaves an earlier one's bed as it was (`LAID`).
  Went: Alpine Road, Cove Trail, Tanuki Trail, Seaward, the Föhn Trail and the ground under half the late trails. What stood by them was found again with each thing's own tool, so the finds, stamps and best times
  of the first draft start over here (Finn is fine with that). `SPARED`, `SPANS` and `TOWERS_STAY` in relaid.js are empty for this map: their spots belonged to the old trails. The nine winding trails, Redrock's four carved lines (by the same names),
  the gully bridges (now Grünbach, Alm, Grünsee, Red Ledge and Keyway), and the mini golf, paintball, shooting club and horse courses are all in new places. The Hoodoo train ran through a tunnel and out
  over the canyon, till 2026-12-30 (below). The tree line went up with the mountains (`BIOMES`: larch from 235 m, stunted pine from 340, bare from 430).
  **Put right before it went live** (2026-12-29; Finn that day: "some hairpin networks intersect others and make traversal and biek descents brutal"), none of it felt by him yet. `RELAID` has 58 stretches where a trail folded back
  on itself or ran on another's tread; a trail with the same name in several pieces is found by both ends of the stretch. The Big Ring climbed an 85 m fin of rock in the northeast and dropped at up to 180% to eight bridges at the
  water: `HIGHER` moves those bridges' ends up onto the clifftops, and `LEVELED` cuts the road through the fin and evens out ten more short pitches (both in relaid.js, laid by `raiseSpans` at the end of `layLateTrails`; no road has more or
  fewer points). No road is now over 41% for 12 m but Summit Road's own 46%. Seven ways that stopped in the grass are joined up (end of `LATE_TRAILS.fourwinds`), the ring road has one sprint where the same one was made twenty times, the Hot Spring
  Tub stands on the canyon rim by its footpath (it was under a cliff), and the Postbus Stop beside Alm Road. The road is no longer painted on the cliffs under and beside the high bridges (`tidyLand`, docs/trails.md), and each leg of a bridge tower reaches the rock under it. Up a cliff a lift's tower is made taller so the cable climbs at 128% at most (`STEEPEST` in liftlines.js, this map only).
  The three high bridges (`SPANS`: Redrock Bridge 66 m, Rimrock Bridge 169 m, Slot Bridge 75 m) stand on level ends given by hand, and are not warped with the roads. The Nordspitz (715 m over the sea) has a level top 40 m
  across for the cross, the chair and the hang glider, with ribs of rock round it: without them it looked like a tree stump. Its chair comes along the ridge from the west (`LIFT_MOVES.fourwinds`), because the south
  face is too steep for a cable, so it no longer starts at the Alm. Bare rock in the mountains is gray (`rock` in the biomes; it was drawn red). Also new: launches at the Ostgrat, Murmelsee and the Mesa, six flow
  zones (three before), Fog Cove and its short trail. The Headlands' line climbs gently now but is still called and run as a rack railway, because a mended railway is saved by its name.
  The seasons go by height here, so at a cliff they jumped: `even: 2` in zones.js evens the map of them out over the ground round about, twice. Where a box stands is by rule again (`STAYS` and `WEIGHED` in boxspots.js
  were the first draft's answers); a lookout with a tree through its corner has none (Hairpin Library Lookout). Lobster boats are in Fog Cove only: Shiosai is too near the edge of the map to lay traps.
  The helicopter ignores its ceiling while it flies itself home, or it would not clear the range (`flight.js`). Last Light runs from Headlands Road to the sea; Stationsweg from the Nordkette's halt out to Hut Road.
  27 dares ask something else, or less, than they did (`dares.js`): the jumps and logs they hung on are gone. check.mjs allows more on this map in two places only: benching moves up to 9 m, and a high bridge need not have water under it.
  Guesses, not felt: every grade, the size of the canyon, the ring road's length, the tree line. Known weak spots: tangled trails near (1150, 1000), Hut Road and Harbour Road; from the summit the far land shows as coarse triangles.
- **The cave trial** (2026-12-29, `http://localhost:5184/cave.html`; not published, not in the game, not yet felt by Finn). Everywhere else the land is one height a spot, so it can't have a roof.
  Here rock is a yes or no in space (`dens`), worked out once on a 6.5 ft grid. The mesh, the walls, the seeping daylight and the camera (`clearTo`) all read that grid, so they can't disagree. The bike's
  physics are the game's own and unchanged: they still ask for "the height at x, z", and the answer goes by how high the bike is (`world.y`, set before each step), so one trail passes over and under itself.
  - What is there: 2,270 ft of trail from the hilltop, down round the outside, in at a mouth, along a gallery with windows, out on a cliff ledge, in again, round a shelf in a chamber 315 ft long and 175 ft high
    with a lake at sea level and a hole in its roof, and out to a cove under the ledge. A gondola goes from the lake up through the hole (stop by it, △). △ anywhere else puts you back on top.
  - Daylight: the sun with real shadows, and light shared out from the openings over a 13 ft lattice, baked on the rock's corners. No beams are drawn (Finn: no light shafts).
  - Cost: about 1.5 s to make, 130,000 triangles, two draw calls for all of the rock and what stands on it, one for the water. The shadow map draws them once more each frame. Frame time on a real graphics card is not measured.
  - Checked by `node tools/cavecheck.mjs`: ridden at 11, 16 and 20 mph with no wall hit and the camera clear. Every size, colour and slope is a guess.
  - For the island: a cave like this is a box of its own, made when you come near, and world.js needs asking with a height there. Nothing of that is written yet.
- **Hollis Field** (Finn, 2027-01-01: "hollis could have a little airstrip with all that extra land around it"): a red hangar, a gravel strip and a windsock in the meadow north of town, where the trail from town comes out of the woods; docs/planes.md, "The airstrips".
- 2027-01-02: the house at -40, 62 in Hollis is one floor, for the railway ran through its roof; Obergrat's hay cart stands on the green, out of the stream; a pier's foot goes down to the lowest ground under it (`footUnder`, world.js; High Flange's road piers too).
