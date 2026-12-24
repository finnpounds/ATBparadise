# Each island

How each map but Four Winds was made and what is on it.

**What a new map needs besides its own file** (gathered 2026-12-24 from what names Volcano Isle in the code; `check.mjs` catches many of these, not all): a line at the end of `MAPS` (maps.js), its generator in `tools/`;
how you get there and when the story opens it (`ISLES`, `OPENS` in isles.js, the crossing in index.html, `FACES` in farland.js); its climate (climate.js); locals and an `INK` (localbook.js); a legend (legends.js); names for its
inns (motels.js), clubs (clubs.js, spots from `tools/clubspots.mjs`) and paintball (paintball.js, spots from `tools/paintspots.mjs`); a mini golf course (golfcourses.js, pars from `tools/golfpar.mjs`); a shop dog (dog.js);
gap bridges (crossings.js); a tee and a piece of clothing (apparel.js); lift places if it has lifts (`LIFT_MOVES` in world.js, from `tools/liftspots.mjs`). Then fill its empty stretches: `docs/four-winds.md`, "Empty stretches filled".

- Paradise Valley (Finn, 2026-12-17: "how would you make the most fun possible map for this game?") is a
  second, made-up map beside the Fells, picked on the settings screen. Each map has its own save of what was found and done there
  (`altbike.save` stays the Fells'; others are `altbike.save.<map>`); the rider's part is shared (below). A made-up map brings its own
  places (town, workshops, sprints with par speeds, hides) in `MAP.places`; without them world.js uses
  the Fells'. Its paths are routed by a search that keeps each kind under a grade and charges for turns,
  so roads switchback. Extras a map can carry: `jumps` (tables, drops, pump-track rollers, added in
  `height()`), `rocks`, `trees`, groomed paths (`c: 1`, no rocks, logs or mud), open land of type
  `sparse`, `slickrock` or `marsh`.
- Ridge and Gap (Finn picked it 2026-12-17 from five pitched worlds) is the third map: made-up New England mill
  country with three east-west ridges, fewer and bigger places and quiet woods between. A rail trail held to 1.2%
  (cuts and the High Fill), the Water Gap, a ski hill whose chairlift you ride up (`MAP.places.lifts`; Enter or
  d-pad left/right at the bottom station sets you down at the top; towers and chairs are looks only), a flooded
  quarry, beaver ponds, stone walls (rows of low rocks to hop). Paradise Valley (the Baldy Express, Baldy Road to Old Baldy's top, 145 m up) and Covered
  Bridge Country (the Palisades Double, Talus Traverse over the cliff to the upland's top, 63 m up) got lifts too (Finn,
  2026-12-18: "a ski lift where you can get up the big mountain"); a meadow ribbon keeps trees off each line (the later ones: see More lifts, below). The Fells has none:
  its highest ground is 85 m and it is real land. A made-up map's buildings outside the town's flat
  ground get their own level plot in world.js.
- Paradise Valley and Ridge and Gap made smaller (Finn, 2026-12-21, of the map check: "go ahead with all of it"): both are 1.5 km across (they were 2). Nothing was
  cropped: the places are drawn in closer together (`tools/squeeze.mjs`; coordinates in the two generators are still the 2 km plan's, put through `at`) and what is built (town,
  jumps, pump track, lifts' stations) keeps its size; hills are 0.85 and 0.8 as tall. `snug` is 0.75 on both. Trail with nothing by it: Paradise 8.0 of 30.6 km before,
  6.0 of 24.4 after; Ridge and Gap 11.4 of 34.6, 6.3 of 26.0. `land` is 2 for both, so an old save lets go of what it had found on those two and nothing else. After a rebuild
  run clubspots and paintspots for the map, and read its leads in localbook.js against where the camps, summits and fires came out (they are named by number or name).
  A brook's pools now step down with its bed (a pool ends after a 2 m drop): the top one used to lie in a slot up to 50 m deep.
  Ridge and Gap's steep woods were drawn as plain grey rock by the rule for the Fells' low ledges: a map in `HOMES` (biomes.js) can have a `ledge` of its own (colour, and the
  slopes bare rock starts from, uneven), and only this one does. Seen headless; not ridden by Finn.
- Covered Bridge Country (Finn, 2026-12-18: "another New England paradise ... covered bridges, lakes, quarries, cliffs,
  rolling fun single track trails, lots of little communities and sheds", and the games spread about rather than one of each)
  is the fourth map: the Wild Branch valley with the village of Hartwell, the Palisades (a 10-26 m cliff along the upland's edge,
  dropping into Mirror Lake; the Notch is the gap Falls Brook comes down from Big Lake), Loon and Kettle Ponds, the Blue Hole
  (flooded quarry) and the Bench Quarry (dry, in 3.5 m steps), six hamlets and 18 trailside sheds. Every road or gravel crossing of
  flowing water is a covered bridge (`places.bridges`: `world.height` rides a straight deck from end a to end b, the walls are solid in
  `blocked`, main.js draws it and draws the terrain under it with `height(x, z, false)`). A made-up map can also give
  `places.dominoes` (porch tables, each with its own regular: Earl, Marge, Walt, June) and `places.courses` (more disc golf courses,
  laid out by venues.js round a spot; ones beyond the first must have room 4 m either side of each throw). `COURSES` lists every course;
  `HOLES`/`COURSE_PAR` are live bindings to the one being played (`useCourse`); the first course's bests stay in `state.discHoles` and
  `discBest`, others' in `state.discCourses[name]`. Buildings can have `roof: 'gable'`.
- Starling redrawn (Finn, 2026-12-22: "go for a redraw. more fun town and starting zone"; "absolutely optimized for the early game and teaching all the mechanics ... always just pretty much be nice there. Like
  the winter should be really short or not exist"; "yes build new sterling, make it awesome"). Where the older Starling entries differ, this wins. The generator is new: level squares first (`LEVEL`), then trails held to a grade between
  them, then the ground fitted to both. 6.4 km of trail, gentle but for one 20 m hill, which the Lookout Chair climbs; First Air (tables) and Easy Does It come down it. Harbour Square in the south-west: the co-op, café, Harbour Street
  Cycles, your garage, corner store, post office, the Harbour Inn, mini golf, the bar on the quay, houses in Cat Alley. The Green behind it has the pump track and a practice line; Starling Pond and Heron Pond in the middle with
  brooks, five small falls and the Footbridge; Ledge Point's slickrock north-east, the station west. `land` 3, so an old save lets go of what it had found there and nothing else.
  New for any map: open ground of type `plaza` (an upright box, stone, ridden as road; `pavedAt`); `places.quays` and `quayY` (a harbour wall with a solid rail), `places.harbour` (moored boats, tables, benches, tubs,
  pots, bunting), both drawn by harbourMesh.js; a building's `front` (townMesh.js); `storeNear`, `postNear`, `barNear`, `golfNear`, `innNear` say where those are looked for; `mud` its share. `places.repairs` (`world.REPAIRS`) is where the
  story's broken things stand. Climate `tutorial`: no snow, ice or steady rain, buds by January. The other eleven maps hash the same. Seen headless; not ridden by Finn.
- Little Ringham (Finn, 2026-12-22: "Little Ringham is awesome") is what Starling Island is called now; older entries here say Starling. The map id is still `tutorial`, and the name is written in `MAPS` (maps.js) and
  build_tutorial.mjs's `NAME` only. "have lots of depots, that's a bit of an inside joke": the Loose Screw Depot is a hardware store you can shop in (a shed with a building of its own, the last field of a `places.sheds` row),
  the corner store is the Snack Depot, the post office the Parcel Depot, the bar the Last Depot, the station Little Ringham Depot. Everyone there knows people call it the starting area and is proud of it anyway: `PRIDE` in localbook.js,
  said by riders you talk to and over the counters.
  Fuller town (same day, "rich as possible"; looks only): every wall of a building with a `front` has windows (townMesh.js `sides`), porch houses have a door, and `gardens` in harbourMesh.js lays flagstones,
  flower beds, picket fences and, beside a house with room, washing, a vegetable patch or a woodpile. Worked out from the buildings, so nothing is listed in the generator.
  The station has a forecourt (`stones`, `luggage`, `racks`, `clocks` in `places.harbour`, a pair of `places.lamps`; looks only).
- Driftless (Finn, 2026-12-21, picking two of six pitched island maps: "build first 2 maps but they all sound awesome"): made-up
  Wisconsin coulee country, a 2 km island off Four Winds' north-west (`ISLES`: by train). Flat-topped ridges of farm fields, steep wooded
  coulees with trout creeks, limestone bluffs (small slickrock patches on the faces), gravel farm roads everywhere (20 km gravel, 6.6 road,
  15 dirt). Norskedal, the town, on Main Street east of Norway Creek: the Driftless Bike Co-op, café, Norskedal Bicycle Works, your garage,
  a cheese co-op, a white church and steeple, the Sons of Norway hall, a feed mill and silo, the old mill; the Uff Da Tap (Arlene), the
  Norskedal Mercantile, post office and the Norskedal Depot. Hamlets (Ridgeville, Esofea, Timber Coulee, Coon Prairie, Hegg) with porch
  dominoes (Olaf, Ingrid, Gunnar, Bernice), 16 farms. A building can be `round: 'silo'` or `round: 'barn'` (main.js: a stave cylinder with
  a dome or a cone roof and cupola). Every road crossing a creek is an iron truss (`style: 'truss'` on a bridge, drawn in main.js; only
  where the span is under 40 m and there is water under it). The Bluestem Rail Trail runs through Tunnel No. 3 (a sight that is ridden
  through). The Snowflake Chair climbs 64 m from the Bluestem to Snowflake Hill, a ski jump on top, two park lines (Ski Jump, Uff Da) down.
  New sight kinds in sightMesh.js: tunnel, skijump, bigcow (Bessie, the fibreglass Holstein in town), effigy (bear and bird mounds).
  Biomes: Maple slopes, Ridgetop fields, River bottoms, Hemlock coulee, Coon Prairie savanna. herds.js puts dairy herds (mostly Holsteins)
  over twice as thick on this map only; flowers.js has prairie kinds. `PLACES.framesNear` tells world.js where to look for the
  framebuilder's site (other maps: as before). Nothing on the other maps moved (hashed against main). Seen headless; not ridden by Finn.
- Fells Island (Finn, 2026-12-21: "take the fells and take it's structure and make it awesome"; built from the pitch: ledgy rock-garden
  woods, reservoirs, carriage roads, a fire tower, Rock Circuit-style blazed loops, an edge town): map id `fellsisland`, last in `MAPS`,
  a ferry island off the north-west (`ISLES`; its far station on Four Winds is the archipelago's to add). `tools/build_fellsisland.mjs`
  reads `fells.js`: the real ground at 0.85 scale, 1.25 times as tall (97 m of relief), inside a wobbly oval shore with a harbour bay to
  the west; South and Middle Reservoirs (clipped inside the shore, the land laid back from them no steeper than a cone so every bank
  can be fished); the real dirt paths and carriage roads, graded along their length (gravel 12%, dirt 22%, at most 3 m of cut or fill:
  standing the land taller had made walls of them; steepness now about the real Fells map's); puddingstone ledges in 1.8 m steps on the
  high ground, kept off the trails and the water. New: Fells Harbour (co-op, diner, bike shop, garage, library), the quarry by town
  with Quarry Line's tables and a pump track, the Rock Circuit (white-blazed slickrock, ledge top to ledge top, the ground eased under
  it), Bear Hill, Pine Hill and Cross Fells Trails, the Bluff Trail right round the island, 27 sights (Bear Hill Fire Tower, Wright's
  Tower, gatehouses, Fells Head Light, the wreck of the Medford Belle, numbered trail posts at junctions; sightMesh.js kinds `firetower`,
  `stonetower`, `gatehouse`, `trailpost`), five biomes (hemlock ravine, pitch pine ledges, red maple swamp, bluff heath, harbour
  lindens). Three fixes it showed, for every map, that moved nothing placed (hashed on the other six): `benchTrails(keep)` leaves the
  shooting ranges' lines of fire as they were (`rangeGround()` in venues.js; a bench bank in front of a mat stopped every stone),
  a rider arriving at a game whose path point is a trail's dead end turns round (riders.js `arrive`; it rode off the end into NaN),
  and deadfall is not laid on a climb steeper than 25% (sawn out, a bike could not get up past it). Not felt by Finn.
- Highland Isle (Finn, 2026-12-21: "keep developing new ones from that list"; the pitch: "Scotland-style heather moors, a bothy to
  sleep in, singletrack over passes, a distillery village, and sheep on the road"): map id `highland`, last in `MAPS`, ISLES `{ by:
  'helicopter', at: 'the far north' }` (it is to share the Murmelsee Helipad; until the archipelago gives it `via` the crossing reads
  as a ferry). `tools/build_highland.mjs` (seed and shapes its own, router and pools copied from build_driftless.mjs): a 2 km island
  squared off toward the map's corners (stashes need the land: a round island left no room for the lights and clothes), heather moor
  and hill grass, the Sgùrr's crags down the east (195 m), Loch Tarsuinn and the River Brae down the glen to Kilbrae, the distillery
  village at the head of the sea loch (co-op, Brae Cycles, Kilbrae Forge, Kilbrae Stores and post office, The Stag (Fiona), Kilbrae
  Pier station), four hamlets, ten crofts, six lochans with a stand of pines each, about 40 clumps of Scots pine on the moor, birch shaws
  along three low trails, Caledonian pinewood and Forestry spruce. Burns are steps of little pools (a pool ends after 110 m or a 1 m
  drop: a long pool buried the water under the ground). Roads cross a burn on a stone bridge (`style: 'stone'`, drawn in main.js: an arch
  under a gravel deck, parapets with cope stones; Corrie Track Bridge, 18 m) and never run along one. The router's lines are despiked
  (a point where a dirt route doubles back is taken out: 2.7 km of out-and-back spurs went) and unkinked (no turn over 0.7 rad in 3 m),
  so berm spots follow their bends. A building's level plot keeps 30 m off a bridge's end (it tipped the bank into a wall). Bothies
  (`places.bothies`, `world.BOTHIES`: Corrie Bothy and the Shepherd's Bothy): Enter there, or ✕ on foot, stays the night with no kit
  (`activities.bothy`, camp.js `BOTHY`: shelter 'bothy', full rest, dry, a fire by the door). Sheep (herds.js `SHEEP`: Blackface,
  Cheviot, Hebridean; livestock.js draws fleece, horns and a paint mark; they trot off from a bike within 7 m): on this map only
  (`MAP_ID === 'highland'`) herds are 2.2 times as thick, mostly sheep, and up to nine flocks stand on the single-track roads
  (`roadFlocks`, `road: true`), with Highland cows and garrons (Highland ponies) on the hill. Sight kinds `stones` (a ring of eleven),
  `broch`, `phonebox` in sightMesh.js. The other seven maps hash identical to main (world, venues, hangouts, camp, people, herds and a
  7 m grid of height, surface and `blocked`). World and venues load in about 8.3 s in node against Driftless's 5.9 (the bar's search
  runs 66 m out before it finds level ground). Seen headless only; not ridden, felt or heard by Finn.
- Redwood Coast (Finn, 2026-12-21: "merge and deploy new maps and keep developing new ones from that list"; the pitch: "old-growth
  giants, fern gullies, foggy fire roads up to a ridge lookout, and a lost coast beach"): map id `redwood`, after `highland` in
  `MAPS`, a ferry island off Four Winds' west, past Fog Ridge (`ISLES`; its far station, a dock on the Headlands shore, is the
  archipelago's to add). 2 km. King Ridge runs north and south down the west side (Lookout Peak 164 m, the King Ridge Lookout on
  it, a `firetower`), falling steeply to the Lost Coast: a beach the length of the island, no road, only the Lost Coast Trail, the
  wreck of the Fannie Hare, Cathedral Stack and the Sisters standing in the surf (sights with `afloat`). East of the ridge the Elk
  River valley, Tanbark (the town: Big Tree Bike Co-op, Tanbark Cyclery, Tanbark General, The Sawdust Tap with Merle, Tanbark
  Landing station), Big Tree, Bear, Mill and Fern Canyon Creeks in their gullies, the Bald Hills and coastal prairie with elk
  meadows, Dune Lake, the lagoon, Punta Niebla Light. Fire roads (Lookout, King Crest, Wilder Ridge, Bald Hills, Elkhorn Ridge,
  Bluff) climb into the fog; Banana Slug is a flow line off the Huckleberry Traverse. Every road crossing is a covered bridge.
  Groves of old-growth giants (planted trees 2.8-3.8, with fairy rings). New sight kinds in sightMesh.js: `drivethru` (the
  Chandelier Tree, ridden through), `seastack`, `bigslug` (Sluggo), `stumphouse`. Biomes: Fir and tanoak, Old-growth redwood,
  Fern gully, Alder bottoms, Coastal prairie, Bald Hills. Fog: weather.js gives a map its own sky odds (`SKY_ODDS`; Redwood
  fog 35% of dry spells, grey 20%), read in `skyFor`, so other maps' skies are unchanged. In the generator every piece of path
  the rest can't be ridden to (a lone loop, a trail end that missed, a stretch cut off between fords) gets a dry spur to it,
  since riders.js's way over the paths is worked out before the footbridges. Four fixes it showed, for every map, that moved
  nothing placed (hashed on the other nine): birds never perch on a limb more than 20 m up or under the ground (`perchable` in
  birds.js; the giants' limbs), no deadfall comes down on a piece of litter (world.js, tested along the trunk after its dice),
  a campsite is tested for room at the tenth of a metre it is kept to (camp.js; rounding put one just inside a trunk), and the
  lost lights get 1500 tries for a spot (300 ran out; the older maps stop at the same try). Seen headless; not ridden by Finn.
- Volcano Isle (Finn, 2026-12-21: "do those and then make the next two as well", from the pitch "black sand, lava-rock trails, hot
  springs to soak in, and a caldera rim ride"): map id `volcano`, last in `MAPS` (after `redwood`), a ferry island to the far east (a dock at Pine Beach on Shiosai Bay is planned)
  (`ISLES`; its far station on Four Winds is the archipelago's to add). `tools/build_volcano.mjs` (seed 1783; noise, router and path
  laying copied from the Starling generator): Mount Ember, a cone 122 m high with a caldera 190 m across, breached to the south-east,
  Cauldron Lake on its floor; three lava flows (Ropy, Westside, North) down the flanks as slickrock with rock trails along them, the
  Clinker (aa rock field), three cinder cones (Red Cone, Little Ember, Ash Cone), a black sand beach right round (open `beach`), Port
  Ember on the south shore. 7 km gravel (Coast Road round the island, Summit Road up), 12 km dirt, 3.5 km rock; the Caldera Rim Trail is
  a rock loop on the crest. The Ember Chair climbs 71 m to the rim, two park lines (Lava Chute, Ember Jumps) down. Three hot springs
  are `tub` sights with `spring: 1` (sightMesh.js draws a rock-ringed pool; soaked in as the hot tubs are), the Ember Lava Tube is a
  tunnel sight with `lava: 1` (heaped black rock, no built portals). Biomes may now colour the trails too: `gravel`, `rock`, `dirt`
  keys (main.js `tileSteps`; only Volcano Isle's biomes have them, so other maps look as before), giving black sand, black lava and red
  cinder. Glider launches on the north rim and Red Cone, the Cauldron Helipad on the caldera floor. Seen headless; not ridden by Finn.
- Strade Bianche (Finn, 2026-12-21: "do those and then make the next two as well", the next of the pitched island maps: "Tuscan white
  gravel roads, cypress lanes, hill towns with espresso stops, and vineyards"): map id `strade`, last in `MAPS`, an island off Four Winds'
  south-west reached by the causeway train (`ISLES`: `{ by: 'train', at: 'the south-west' }`; the far station is the archipelago's to add).
  `tools/build_strade.mjs` (Driftless's machinery, seed 2007): rolling crete with nine hills, the Arbia River, two creeks and Lago di Vento,
  the Tyrrhenian Sea along the south (a beach, cliffs east of x 600, a pineta of umbrella pines behind the sand), Castelbianco (Via del
  Corso: the Ciclofficina, café, Cicli del Corso, your garage, a duomo and bell tower, the Enoteca del Corso with Marisa) and seven borghi
  with porch dominoes (Nonna Rosa, Beppe, Franca, Gino), 16 casali with cypress avenues, vineyards, olive groves, sunflower and wheat
  fields as `meadow` patches with their own biomes (`Tuscan Vineyards` and the rest; `Tuscan` biomes get Chianina oxen in herds.js and
  poppies in flowers.js). Gravel (16 km) is named after the race's sectors (Monte Sante Marie, Lucignano d'Asso, Colle Pinzuto, Le Tolfe...);
  11 km of singletrack, a sunken Etruscan via cava, Le Balze Bianche (travertine slickrock). New in the game for it, looks only: planted
  tree kind 4, the cypress (main.js draws its flame-shaped crown, no biome, not felled, no birds perch), a building's `tiles` (its roof's
  own colour) and `roof: 'low'` (a tower's shallow pyramid), bridge `style: 'arch'` (a tall stone arch with parapets, lighter stone than Highland's `'stone'`; only where the span is 12 m
  or more: the game smooths the ground near a trail, which closes a narrower slot under the deck), sight kinds `chapel`, `tomb`, `ape`.
  Hidden frames never pick a frame added later (`late`, world.js `frame()`): Strade, last in `MAPS`, landed on one; no other map moved.
  Nothing on the other maps moved (world and venues exports and a 7 m grid hashed against main on all eleven). Seen headless; not felt by Finn.
- Fat Tire Island (Finn, 2026-12-21: "all the shops pretty much sell like super plus size tire builds ... not all fat bikes, but like stuff up to
  like, 2.8, 3 ... tropical island with lots of beaches and dunes and like, some chill island hopping with bridges and ... maybe even the tide
  ... Canoes on the islands if you get stuck ... a glacier or something"): map id `fattire`, last in `MAPS`, a ferry island off Four Winds' south-east from
  Pine Beach Pier (it shares Volcano Isle's launch). `tools/build_fattire.mjs`: one big island (Flotsam the town, the Big Dunes west, jungle, the Ice Cap in
  the middle with the Glacier Chair and a bike park under it, Meltwater north) and five keys, three joined by boardwalk bridges (`style: 'boardwalk'`) and a
  span. `snug` 0.8. After any change to the generator run `MAP=fattire node tools/clubspots.mjs` and paste its line.
  Sand: two surfaces, `sand` (loose: a 2.1" tyre sinks, 20 km/h flat out where a 29+ does 26 and a fat bike 28) and `wetsand` (the tide flats: firm, 37 to 39). Deep snow:
  17, 21, 22. `snowFloat` (tune.js, by tyre width) floats both. The parts screen shows Loose sand and Deep snow there.
  Tide: a water with `tide` is `tidal`; the world is laid out at high water and only the running game lowers it, `world.setTide(drop)` from main.js's `tideNow`: two highs
  and two lows a day, low at 7:00 and 19:00, high at 1:00 and 13:00 (with day and night off it keeps that pace by itself), 1.2 m, about 43 ha of flats. Two keys
  have no bridge: ridden to over the flats at low water, by canoe at high (a canoe lies on every key, `places.canoes`). `surfaceAt` and `height` follow the tide,
  so anything that looks for land or water once must do it at high water. The surf (waterMesh.js `ebb`) goes down with the water and is hidden by the sand at low tide;
  from far off (past the near ground tiles) the flats are not drawn.
  Glacier: `world.capAt` (0 to 1) is snow that never melts, under snowAt, the ground's colours, trees (none on it) and the physics. Its trails are left as powder tracks
  (`powder` in plows.js) but for the bike park's, which are groomed. The Blue Room is a cave through its edge (sight `tunnel` with `ice`). Winter brings snow to the whole
  island (climate.js), palms and all.
  Parts: five frames (Ice Cream Truck, Wednesday, Mukluk; Jones Plus LWB, Tumbleweed Prospector), 14 tyres, 6 hubs, 4 rims, all `late`. A frame is `plus` (tyres to 84 mm) or
  `fatTyres`. `WIDE` (catalogue.js) is six whole bikes: completes.js sells only those there and nowhere else, and the riders ride them. `WIDE_SHOPS` (economy.js) keeps
  narrow frames, tyres, rims and hubs off that island's shelves. A new frame must be `late`, and world.js leaves `late` frames out of the stashes' list (`COUNTED` are the two that
  were in before): the list's length decides what lies in every map's stashes. Nothing on the other twelve maps moved (hashed). Seen headless; not felt by Finn: float on sand and snow, the tide's pace, prices.
- Wrenchberg (Finn, 2026-12-22, of the drawn plan: "that looks phenomenal"; the brief: a medium island between Starling and Four Winds, "an absolute bike utopia. Like a little downtown
  city", hills north and south, "a bunch of fun flat stuff" through the middle, lakes, waterfalls, lifts that fork, no long climbs): map id `wheelhouse`, last in `MAPS`; the name is Finn's ("Call the medium map wrenchberg"); the id stays `wheelhouse` so saves keep working. The first map laid out
  mechanics first: level squares (`SQ`) for every station, junction and town, then lifts, then trails held to a grade between them, then the ground fitted to all of it at once, so no station stands on a slope. By train from Alm Halt.
  Town west, Big Lake with a little hill in it (four ways down) in the middle, the High Meadow east; each hill has a level junction half way up where lifts fork (three north, two south), eight lifts in all.
  `places.lowLifts` lets lifts be shorter than check.mjs otherwise asks. Two trails over a stream at one spot must share a bridge (`cross()`), and no building may stand within 40 m of a bridge (its level plot tips the deck's ends).
  Every shop on Main Street opens (mainstreet.js); the brewery and the farm are shut while their machine is stopped, and their windows dark. The town clock tells the day's time, ten past ten when stopped. The depots out on the island (keg, peach, canoe, chair, book, bench, Depot Depot) are fills (islandfills.js). The five windmills (Finn: "Windmills would be an amazing addition") turn with the wind at them, as Four Winds' Headlands Mill now
  does: `mill` in sightMesh.js hands its sails over as `userData.sails`, `turnMills` in activities.js turns them. An `arch` or `torii` sight needs `w` and `on`, or it is drawn as nothing. Four gaps below waterfalls
  carry crossings.js bridges (`GORGES`, written to `places.crossings`; the generator ends the trails at their lips, and `layFootbridges` leaves those alone): Moss Falls Log and Maple Falls Trestle are broken. The metro (Finn: trains "partly underground" with a camera that works there): five stations, ridden from inside the car's
  front window; deep down only layer `BELOW` is drawn (about 45 draw calls), so no hillside shows through. A stopped machine (`machines.js`): chairs run down and hang still and can't be got on,
  sails stand, a station is shuttered and dark. Finn likes depots, a joke of his that is never explained: Loose Screw Depot is the hardware store. Not built: the story there.
  After a rebuild: clubspots, paintspots, golfpar, and read its leads in localbook.js. Nothing on the other maps moved (hashed). Seen headless; not ridden by Finn.
- Homespoke (Finn, 2026-12-24: "a brand new map. I think this story deserves it. Take inspiration from all the best parts of the other maps", "premier map, better than anything yet", "perfect terrain, rideable
  and awesome everywhere", "a beautiful developed town and little other outposts") is the map of "Second Best Day Ever": 1.8 km across, a town in the middle, his house up Spoke Street, The Long Look south-east of it,
  Kite Hill south, the range north, THE CORNER east. The name is Claude's. It is `alone` in maps.js: in no menu, station or passport; open it with `?test&map=homespoke`.
  - What must not move: every spot in `STORY` in the tool (the story's scenes stand on them) and THE CORNER, laid just as it is drawn: 62 m at one in ten, then 106 degrees left at 5 m. Autopilot keeps to the road up to 15 mph and is
    6 m wide at 20; the wall stops whoever comes in at 24. `trailstill.js` holds it, `trailkeep` does not know it.
  - The range is a crest nobody rides (`CREST`, up to 460 m) cut into flat faces: `crags` is a net of corners 11 m apart, and the ground itself is cut to it, so you stand on what you see. The far land's mesh is sunk under
    it (`inRock`), or its slopes stand out through the faces. Grass, snow and beds of darker stone are by face (crags.js).
  - A map can now also have `ledge` (as `HOMES` in biomes.js), `verge` (how dark a road's ditch is cut; 0.75 elsewhere) and `places.mown` (short grass), `places.quiet` (nothing grows or lies there).
  - An outpost that can be shut or open lights its own windows; every other house is lit by `evening` in ownBuildings.js, a shop until it shuts.
  - On a map with `crags` the smoothing of the land (`SMOOTH`) skips a neighbour more than 4.5 m higher or lower, or a cliff tips the road beside it. `places.bare`: nothing grows there, but finds may lie in it. `HUSHED` also keeps
    lone holes and stands away. `places.framesOwn`: the map's own frame shop is drawn by ownBuildings.js. Lost gear never falls in a `quiet` place (2026-12-24: one did, was taken out again, and the map was a gun short).
  - Pieces and buildings change with the year: `userData.season(look)`, `look.t` in months from 1 March, `snow(k)`, `night(k)`. Pieces far away are not drawn.
  - After any change of land, buildings or trees, place the ranges again: `tools/clubspots.mjs` and `tools/paintspots.mjs`.
  - Seen and ridden headless only: not felt by Finn, and frame times not measured on his Mac. The heaviest of eight ways round, midsummer, 2 pm: square 699 draw calls and 1.26 million triangles, his street 690 and 1.26,
    THE CORNER 692 and 1.27, Lantern Wood 385 and 0.90, the top 370 and 0.94; the middle of The Big Ring's town is 623 to 806 and 1.34 to 1.67.
- **Homespoke's outposts have two looks, shut and open (2026-12-24, `src/countryBuildings.js`; Claude's design, not ridden by Finn yet).** Finn's story needs places that come alive as he fixes them. The top hut, the lighthouse and the
  Sunrise Shack each start shut. `ownTown.of('tophut')[0].g.userData` has `open(0|1)`, `isOpen`, and `light(null|0|1)`: `null` and the big light follows `open`; `0` and nothing there is lit, the windows too (the power cut); `1` and the big light burns though the place is shut.
  Both looks are in one mesh, sorted so that a draw range shows one or the other: one draw call (the open hut about 11,000 triangles, the light 6,600, the shack 5,500). Open adds one mesh of smoke (hut and lighthouse) and one sprite, `beacon`, the light seen from afar.
  The beacons are marked `far` so farland.js doesn't cull them. They keep a least size on the screen, and seen from above they skip the last 180 m before the lamp, because trees and a low rise stand between the top and the shack. A hill nearer the eye still hides one. After the mountains or the outposts move, look again from the hut at dusk.
  The windows of a shut place are always dark, whatever the evening in ownBuildings.js says. The ledger by the lighthouse door (open) and the boat (shut) stand a little outside its solids. The Landing's lift hut and the mill have no beacon. Guesses: the 180 m, the beacons' sizes, the lamp's turn. Seen headless by day, dusk and in snow; not measured on Finn's Mac.

- **What there is to stop for at the outposts (2026-12-24, `src/outpostNooks.js`).** Finn, 2:47am: "the inside of the top hut ... Maybe a little campfire in front of the top hut and some chairs ... get really imaginative for the world. In like kind of just like a beautiful Studio Ghibli way." What is there is Claude's.
  - Top hut: a room (dog asleep by the hearth, loft bed, socks drying), a campfire with four chairs, the first lift's old chair on a frame, a fence of skis. Lighthouse: Ida's kitchen through the open door, half a boat stood on end with a seat in it, a garden, washing. Sunrise Shack: a porch over the sand facing the sunrise, reached by boards along the side with the surfboards.
  - Small things in a room are a mesh of their own (`nook`), shown only while the place is open and the eye is within 60 m (45 at the light). Whole cost of the hut open against shut, from in front at dusk in snow: 9 more draw calls, 9,000 more triangles.
  - `Kit.drape`: what stands on the land is drawn as if it were level and let down onto it when the building is placed (`userData.drape(height)`), so the ground may change under it. A seat or fire marked `low` goes with it. The lighthouse's things all lie within 27 ft of its middle.
  - Seats: a seat in `SIZES` with a `name` can be sat on (△, or C or R3), through `ownTown.seatBy`; `open: 1` only while the place is open. Drinking and smoking work there as on any bench. `SIZES.tophut.table` is twelve places at the tables inside, for people to be put at.
  - The campfire (`fires`) burns while the place is open, a power cut or not; `light(0)` puts out everything else, the hearth too.
  - Mist closes the view over the sea on about two mornings in five (`thick` in main.js), and a story morning at the shack wants a clear one: `state.week.n` decides.
- **Light painted out of windows (2026-12-24, `src/spill.js`).** Finn: "How crazy would it be to make light from the various establishments like stream out onto streets and things? ... I'm down to not do it if it is." Flat shapes laid on the ground, a mesh for each 160 m, off by day and past 210 m; no lights and no beams. A building hands over `userData.spill`; the file's head says how. Snow gives most of it back, wet ground some. Measured in triangles and calls only, not on Finn's Mac.

**Homespoke: the rooms behind its windows (2026-12-24).** Finn: "full steam on making absolutely everything about the story". The library, the pharmacy, the station's hall, the bakery and the bar have real rooms in them
  (`townRooms.js`), and the diner has since, seen through the shop windows, the doors and, in the station, right through to the line. The Rialto is a cinema now, with a canopy; it, and the other shops, have a window display a metre deep, no room.
  - A room is part of its building's own mesh, so no draw call: `K.room(id, lamps, fn)` in publicMesh.js. Its lamps are worked into it once, when it is built. The mesh is kept in three runs, rooms, building, flat glass: from within about 78 m you get
    the first two, from farther the last two, and the shadow map only the building. The flat glass glows as bright as the room does on the whole, so the change does not show. Measured in eight directions from the square at dusk: the same draw calls
    or up to four fewer, and about 1% fewer triangles than before.
  - A room is lit as long as any window or door on it is, by the last one set, so a chapter that sets one window sets the room: `lit`, `dark`, `green`, `candle`, `screen` all work.
  - What a shop is goes by its sign (`TRADES`): "Bread & Butter" is a bakery, "The Good Enough" a bar. `shop:` still wins. `HOURS`, handed on as `userData.shut` and `opens`, says when its lights go out: the bar at 2, the bakery up at 4, the pharmacy at 8.
  - Six shops for the rows round the square (asked for by the map's thread, 2026-12-24), each to be known from across it without reading its sign: Second Story Books (a shelf of giant books along the roof, books in every window upstairs),
    B-Side Records (a 3 m record in a neon ring over the roof line), Short Back & Sides (two poles whose stripes turn, in the shader by `TIME`, so nothing is rewritten), Nuts & Bolts Hardware (a spanner on the roof),
    The Upstairs Inn (cream brick, INN down a lit blade), Cup & Saucer Diner (a railway car with a room of its own, `diner()`, on a shopwood plot). One mesh each, 2,802 to 4,872 triangles. A `tint` on the building would paint over what tells them apart.
  - The Frame Shop (`own: 'frameshop'`, `frameShop()`; asked for by the map's thread, 2026-12-24): the framebuilder's old tin workshop, 8 x 6 m like the plain box it replaces, its gable to the square with a 2.4 m frame on it. In its window hang bare and painted frames,
    and one stands in the jig with its head joint red hot and the torch burning beside it. Flame and joint waver by the `TORCH` pattern in the shader, so nothing is rewritten; they go out with the room's lights, at 11. 3,607 triangles, one mesh.
    All the town's signs share one painted sheet, `SHEET`: it was full, and signs past its end came out black, so it is 2048 square now.
  - **Triple-deckers (2026-12-24).** Finn, on what Homespoke should feel like: "traces of, California, Vermont, Massachusetts, specifically, Somerville, Cambridge, which is, the triple-deckers are awesome". `own: 'tripledecker'` (porches on the right as you face it) and
    `'tripledecker_l'` (on the left), `tripleDecker()` in townhouses.js: two kinds, since where the steps are must not hang on the seed. 8.5 x 13 x 10.5 m, for lots about 9.2 m apart. A bay up through all three floors beside three porches, a flat tar roof with brackets under it, three more porches behind with washing out,
    three bells, three gas meters. `with: { color }` is one of `DECKERS` (cream, sage, mustard, barn, slate, rose, pine), else the seed picks. The seed deals three of six households (`HOMES`: gardener, cyclist, couch, lights, family, reader; or `homes: [...]`, bottom first), each with its own curtains and
    colour of lamplight (`w.tone`), and each floor goes to bed at its own hour (`w.flat`, ownBuildings.js). 7,030 to 7,584 triangles and one draw call, a second with about 750 when there is snow: a little over the 7,000 asked for. The households are Claude's.
  - **Light on the street (2026-12-24).** Finn: "How crazy would it be to make light from the various establishments like stream out onto streets", if it is not "a ton of computer power"; "Yeah, paint that light on for sure." Painted, not lit: spill.js lays flat shapes on
    the ground, one draw call for each 160 m of map, only after dark. `spillOf` in ownBuildings.js makes one for every ground-floor window and door, out past whatever porch it looks over; a shop's reaches the middle of the street (8.5 m at most). Color and brightness are the window's own
    (`w.tint`, `w.on`), told to the street by `userData.told`, so shutting time, bedtime and a story's `set('green')` need nothing more. `poolsOf` is the round one under each street lamp. More on snow, a little more on wet ground. No lights, shadows or beams.
    Laid over a blue evening the lamps' own color came out white, so it is pulled to amber (`AMBER`). The fade is steeper than looks right on paper, for the screen lifts what is faint: anything gentler ended in a line across a dark road. Strengths and reaches are Claude's.
  - Nobody is drawn inside: they would stand frozen, and in chapter 4 nobody is home. What is lying about is somebody's, from who lives where in the story: the librarian's binoculars and her sheet of birds with one square empty, the
    pharmacist's hedge clipped flat enough for a cup, one train on the board. All of it Claude's choice, and the film titles too; not seen by Finn yet.
  - The town hall went from 7,399 triangles to 6,231 and the duplex from about 7,400 to 6,700, a good part of that its porches and what stands in its yard. `hubMesh.js` no longer hangs its plain sign, door and windows on a bar that is a building of its own.
  - Must not break: goods keep `good = 1` and lamps `own` (0 the window's tint, 2 a colour of its own); `K.lamp` inside a room would glow with the room dark.
- Homespoke's country details (2026-12-24; the brief is Claude's, for the second story): seven kinds in `src/homeCountry.js` (drawn) and `src/homePlots.js` (sizes, no rendering), put down as `places.pieces` by kind name.
  floors.js, clearance.js, meadow.js and flowers.js know them by `PLOTS`, so a pool has no ferns in it and a bench no haystack before it; no other map has such a piece, and nothing moved there (hashed).
  Lanterns are hung when the map loads, along the trail `along` names, from the trees that stand there (a tall post where none does): rebuild the land and they still fit. The lowest hangs 2.4 m over the trail (measured), over a rider stood on the pedals.
  `userData.out(k)` puts them out one by one from the start of the trail, `all(on)`, `set(i, on)`; they light by themselves at dusk, each in its own time. All of them are one mesh, with the light on the ground and the halos one each, there only when lit.
  `userData.show(yes)` takes a thing away with its solid boxes (`plotAt`'s `stand`): the bench and the lanterns are not there in real life. The spring's `set('found')` is the bare pool, `set('open')` has the towels, the lantern and the duck.
  The garden's crops follow the season (four looks, each made the first time it is due), the hedge's top is dead level whatever the ground does, with a cup on it; `rustle()` is for the disc that goes in it.
  A gate stands where a wall crosses a trail, open unless `shut`; a stile fills a 1.8 m gap in a wall (`wall: 1`) or a rail (`kind: 'ladder'`). Both want near-level ground (0.1 m or so over 3 m), or check.mjs finds a step too high. Stone walls and split rails must have a gap for each trail: their boxes run from point to point.
  Claude's guesses: every look, colour and number. Seen headless in four seasons; not ridden or judged by Finn. Nothing sits on the seats yet: that is the story's to wire.
- Homespoke's small places to do something at (2026-12-24; Finn: "get really imaginative for the world. In like kind of just like a beautiful Studio Ghibli way"; the five are Claude's): `src/smallPlaces.js` (rules), `src/smallPlacesMesh.js` (drawn), `src/smallPlay.js` (you at them). Put down as `places.pieces` by kind name; each stirs, takes snow and lights up at dusk by itself.
  - `bigSwing`: a great oak on a slope toward the sea, facing along +z. Stick forward on the way out and back on the way in; about ten swings to full. Let go anywhere on the way out. A red peg stands at `SWING.far` (24 ft), 3 caps the first time past it. `open` keeps bushes off the landing. It needs a slope of about 1 in 3 below it.
  - `kiteRack`: three kites. The stick steers and lets out line, ✕ tugs, held over it loops; △ winds in, □ (or R2) ties it to the post, and it stays up, through a save, until you take it again. The words sit low while a kite is up, since what you watch is at the top. Called away in the middle, it is tied for you.
  - `bellFence`, laid along a trail with `{ along, from, side }`: 51 bike bells spaced as the notes of Daisy Bell (1892, out of copyright) are, so an even pace is an even tune, at any speed. All of them in one go pays, in time (0.9) pays, and backwards pays. No prompt: you just ride by.
  - `boatStep`, on the shore facing the water: a paper boat with a candle a go, up to 14, then the oldest sinks. They drift with the wind, stay off the shore and are kept in the save. Nothing on ice.
  - `musicMill`, by a stream: the lever lets the water on and three drums take turns (a waltz of Claude's own, Frère Jacques as a round, Greensleeves). Frozen, it won't.
  - What they keep is in the map's own save, `state.small`. Prizes are 2 to 5 caps, once each.
  - `smallKit.meDo` is a getter on purpose: activities.js makes a new meDo each time you get on or off, and a copy kept from before poses nobody.
  - About 5 to 11 draw calls and 4,000 to 25,000 triangles each when you stand at it, nothing much from elsewhere.
  - Guesses, not felt by Finn: how hard the swing pumps, how a kite steers, how loud the bells and the mill are (never heard, only measured), whether the prompts are clear. Never played on a real controller.
- **Homespoke: the outdoor movie and the tiny radio (2026-12-24).** Finn: "I love the outdoor movie and the tiny radio. Those are so good", and of the fun in general, "keep it going, but reasonable. You know, don't load up the game." What each looks like, says and
  plays is Claude's; he has not seen or heard either in the game yet. Both exist only on a map with a library and a Rialto of our own (`src/townNights.js`), and only in the game world: the story turns them off with `window.movie.on(false)` and
  `window.radio.on(false)` (or `radio.on('dark')`: the sets stand there and say nothing, for a power cut), and on again with `true`. It hears that they are ready by an `extras` event on `window`.
  - **The movie.** June to August, clear or fair, no rain: chairs come out at 20:00, it is dark enough at 20:45, the last reel starts before 23:15. A bedsheet on the back wall of the Rialto, because the wall has windows; a projector on a card table; eight townspeople who
    come round by the alley with a folding chair each, open it, sit, and take it home after. Three chairs are left empty: walk up and △ sits you down (`activities.seats`, the same as a bench). The film waits until you are within 45 m, lasts 82 s like its piano, and is your
    day: the line you rode, up to five photos out of the album, and a paper scene with a card for each kind of thing you did (`DEEDS` in filmnight.js). After it come short pictures of their own ("The Cat Who Went to the Lake", "The Bicycle That Waited"),
    which are also what is shown to somebody who did nothing at all that day. A new activity wants a line in `DEEDS`, a scene in filmpaper.js and lines in `NEWS`.
  - **What it costs.** Nothing on any other night, more than 85 m away, or from the square (only the chalk board at the mouth of the alley): it is built the first time it is wanted and hidden after. On: about 25 draw calls with shadows, a 640 x 360 picture painted twelve times a second (movie.frame 0.06 ms a frame on average here, 0.3 ms when it paints; the upload to the card not measured). No light is added; the sheet's glow on the grass and bricks is painted.
  - **The radio.** One person in the library attic (a dormer with a lamp on, an aerial with a red light). **Who it is stays nobody**: no name, never met, and no hint that it is the librarian, who plays the game too. They never mention the cast, the corner or anything of real life;
    check.mjs reads every line for it. Six songs, all written for the game as notes and played by `radiomusic.js`; between two of them, now and then, what you really did today, always as "somebody". Each thing is told once and a second time only as "again"; with nothing to tell
    they say something small every fourth song or so. A set is one draw call, drawn within 40 m. It is on eight crates by doors, and one can be borrowed from the box beside the library steps for the bars of your bike (`state.radio.borrowed`). Settings, "The tiny radio": off, about town, or on the bike too.
    The programme moves only while you can hear it, so nothing is said to nobody.
  - **How loud** (measured, not heard by ear): about -45 dBFS beside a set, -48 from the bars, where riding on dirt is -55; the movie's piano about -39 from the chairs. `LOUD` and `ONBIKE` in radioset.js, `LOUD` in filmlot.js. The radio goes quiet by itself near the movie.
  - The radio's own words on screen are marked `air`, so that they never take the action button (`moreSaid` in main.js) and never talk over anybody.
- Domino Street (Finn, 2026-12-24: "yeah, Domino Street sounds cool"; `dominoStreet.js`): 562 dominoes a metre tall along the north edge of Spoke Street from near his house, through the square, eleven of them growing to 2.5 m, and the last one rings the town hall's bell, 61 seconds later. Riding along beside them takes about 11 mph.
  Going into one knocks it over (on foot, on the bike, a thrown disc, a BB): they stop nobody. It falls the way it was pushed, so from the middle it can go back up the street. Where a road is crossed a rubber hose carries it over (`strip`), so other riders and the bus have the road.
  Three lie flat beside the line at first (one or two later): the run stops at the gap, by the sizes, until you stand that one up with the action button. When you have been 130 m from all of it for 45 seconds they stand again, and nobody says who does it. The first time every one is down it pays 25 caps, once (`state.dominoStreet`).
  After the town bell, nine bike bells answer from round corners (`corner` in bells.js). Nothing on screen explains any of it but the 25 caps.
  - Cost, the same view with and without it, heaviest of eight ways round: 5 draw calls, and up to 62,000 triangles at the square and 39,000 on the street, shadows included. Each line is its own instanced mesh; pips are drawn only within 30 m of the line, never into shadows, and nothing of a line past 260 m.
  - In the second story it is not there in any scene the story holds (`away`, main.js). A chapter where he rides the REAL street himself must call `dominoStreet.show(false)`, and `show(true)` after.
  - If Spoke Street, the square's fountain or its benches move, look again: check.mjs only knows what is solid, and benches are not. A new map gets a line in `RUNS`.
  - Speed, colours, the hoses, the pay and the missing ones are Claude's. Seen headless only; not felt or heard by Finn.
