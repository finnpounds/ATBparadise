# Light, sky and scenery

Sky, clouds, far views, water, trees, plants, view distance, the headlamp.

- Light (Finn, 2026-12-19: "one of my favorite things about being outside is how the light hits things... make it beautiful"):
  the sky is a gradient dome whose horizon is the fog's colour; the haze and the horizon glow toward the sun (gold to orange
  at sunset) and stay blue away from it, by the same sum in the dome and the fog; soft cloud shadows (about 30% of the land,
  80-200 m patches, the sun down to 40% inside) drift downwind by day (`state.wind`); the sky fill is a little blue so shade is cool.
  Heaps light pink and gold from below at sunset and have silver edges against the sun. No light shafts (Finn, 2026-12-17).
  In software GL it costs about 13% of the frame rate; draw calls are unchanged.
  Ponds (Finn, 2026-12-19: "continue along that track, just making it nice to look at") mirror the dome (deep blue-green
  looking down, the sky toward the far shore), ripple downwind (stronger in wind and rain) and glitter under the sun or moon
  (`water` from sky.js). Materials with the `LEAFY` define (tree crowns, bushes, plants) let the light through: backlit
  crowns glow gold-green at the edges and on their shaded side.
  Wonders (Finn, 2026-12-20: "Aurora Borealis in the winter time, shooting stars in the sky in the summertime ... rainbows ...
  lightning, all that thunder"; keep them cheap, frame rate is crucial): all in sky.js, driven from `skyNow`. The northern lights
  (three curtains low in the north, one additive mesh, drawn only when out) on seven winter nights in ten (a roll each dusk), mid-November
  to February, with drifting patches that blush purple and violet tops (Finn, 2026-12-20: "some little hues of purple"). Shooting stars on clear nights: one in five minutes most of the year, about one a minute in summer, five a minute round
  mid-August. A rainbow (`wlRainbow`, in the dome, the far haze and the ponds) for two to three minutes as a shower clears with the sun
  out; it sits as if the sun were no more than 24° up, so the always-afternoon sun still gets one. Lightning in steady rain and in summer
  showers: a bolt 0.5-3.7 km off, the world lit in two or three flickers (`FLASH` in main.js), thunder from sound.js (`thunder`: since 2026-12-27 a generated one, near or far, sound.md; the stand-in is made
  there, no recordings) a second for every 343 m later. `sky.wonder('aurora' | 'bow' | 'strike' | 'meteor')` in the console for testing.
  Cost in software GL: within the noise (36 against 37 frames in 10 s; aurora night 33 against 34).
  Skies (Finn, 2026-12-20: "different cloud types and fog ... just better weather"): each dry spell has a sky (`SKIES`, `skyFor` in
  weather.js; since 2026-12-24 chosen when the spell is planned, eight kinds, see weather-seasons.md): clear (a few small heaps), fair (as it
  always was, and an old save's), high thin cloud (more cirrus, a pale veil and a 22° halo round the sun), grey overcast (a lumpy grey
  deck over the whole sky, `deck` in sky.js, which hides sun, moon, stars and aurora; soft light, no cloud shadows) or fog (the view
  closes in to about 100 m, the camera's far end with it, so fog draws faster). Workshops forecast it ("dry again, foggy"). In main.js
  `SKY_LOOKS` gives each [cover, heaps, high, fog], eased over a minute; heaps grow out of their bases (`grow` attribute); in the last
  two and a half minutes before rain the heaps build and the grey comes over; with day and night on, mornings are misty (more after
  rain). `weatherSky('fog')` in the console to try one. Cost in software GL: within the noise (fair 33-34 frames in 10 s against
  30-37 on main, grey 33-35, fog 41-45).
- Striped lakes (Finn, 2026-12-30, with a photo of Bidon Lake on High Flange: "some bodies of water are still glitched like this"). Two faults, both older than the lake; a lake
  this far above the sea is what showed them. The picture of the shore was made for the sea 387 ft underneath, since only the distance on the map was counted: now the
  drop to the water counts too (`reflections` in looks.js). And the shader looked the picture up by a place 30 m off, which on water at another level ran past its top edge and
  drew that edge down the lake in stripes: now it goes by direction alone, so water at any level lands inside the picture (`REFLECT` in sky.js). On water at the picture's own level
  that comes to the same dot as before. Water at a very different level from it fades to the sky alone (`reflY`; how fast is a guess). One picture a frame, as before.
- Cheap looks (Finn, 2026-12-19, after testing graphics techniques for beauty against frame time: "frame rate is crucial. implement the 5
  that are close to free"; the measurements are in project files, graphics-tests/): Neutral tone mapping (exposure 1.15; AgX washed the
  colours out); rocks are a dodecahedron pushed about by noise (36 triangles; looks only, same size); plants
  are Poisson-disc spaced (`crowded` in world.js: none within 0.45 of the two sizes of another, cattails 0.25; about 5% fewer, the dice
  unchanged so nothing else moved); ponds mirror their shores (`reflections`, the Pond reflections setting, on by default): only a pond
  within 160 m and in view, drawn at a third size, out to 340 m on a clear day (then the far land), 220 m in fog or rain (then the water's own sky), the same frame's shadows, and only
  what is on layer `MIRROR` (ground tiles, trees, buildings, bridges, the far land, so mountains show in the lakes; lights must be on it too). On Finn's M3 at 2048x1536 (render only, synced):
  ground detail and tone mapping under 0.5 ms; the reflection about 3.3 ms by a pond (11.6 to 14.9 ms), drawn every other frame
  for a while, every frame again since 2026-12-21 (Finn: reflections "still a little strange sometimes"): the old one slid back and forth as
  you rode, used the nearest water's level for all the water in view (a lake by its outlet, a river's pools, showed smeared or missing
  shores), and drew all that lay past `REACH` unseen. Now the picture is made for the water that fills most of the view, the shader looks it up
  by the reflection's direction, far things are left out by hand (a mirror's triangles down 70-90% by lakes and rivers), its edges are smooth, it
  fades in and out, and buildings and bridges are in it (layer `MIRROR`; bare branches too once the leaves are down). Lighter since later that day (Finn: "strategically simplify pond
  reflections that retains qualities essential to natural beauty"): the mirror draws near ground in 2 m squares and trunks without end caps
  (`plainer` in looks.js, a second index over the same corners), and three is handed only what it shows; about 40% fewer triangles, the same
  picture (0.2% of pixels differ at most), 1.2 ms to 0.85 on Finn's M3 at 2048x1536. Procedural ground detail
  was tried and taken out (Finn, 2026-12-20: "they just look a little weird"). Tried and left out for frame
  rate: branching (fractal) trees, alpha-masked leaf cards, VSM soft shadows, height mist; Finn still says no light shafts.
- Plants (Finn, 2026-12-18: "research local shrubs and plants and add more detail to the landscape"): `PLANTS` in world.js, appended
  last with their own dice, after the Fells' own surveys (DCR's Middlesex Fells Resource Management Plan, the state's mixed-oak forest
  description): blueberry and huckleberry mats and mountain laurel thickets under the oaks (more on high ground), ferns in low and damp
  ground, witch hazel, Pennsylvania sedge, shrub swamp and cattails round every pond, scrub oak on the tops, goldenrod and little
  bluestem in meadows. Patches come from value noise, and the trail edges get extra tries. Late-October colours. Looks only:
  nothing blocks the bike; check.mjs keeps them off paths and water. The old green `BUSHES` blobs are still there.
- Scenery (Finn, 2026-12-21: "increase natural beauty and compelling landscape"; of seven pitched ideas "Go for all of it"). Looks only,
  nothing placed moves. Far views (`src/farland.js`, the Far views setting, on by default): the haze used to be solid at 392 m, which hid
  85 to 99% of the land in sight of a summit. On a clear day the camera's far end is now `FAR` (8 km) and the fog is the blue of distance
  (`LIGHT.wlFar` in sky.js), but three still draws only what is within `CULL.reach` (the old far end) unless its `userData.far` is set (the far
  land, waters over 2500 m²), so code that asked `camera.far` how far things are drawn asks `CULL.reach`. The far land is 20 m cells, 22 m
  down near the camera, its woods rising as the real trees shrink away over the last fifth. A map with dry edges goes on past them and comes
  down to a shore; the other islands (`FACES`) stand where isles.js says. Fog, rain and deep night close in as before, and then it isn't drawn.
  Sway: materials with the `WL_SWAY` define (tree crowns and trunks with `WL_TREE` too, plants by their `swayUp`) lean and rock in the
  vertex shader with wind.js's own gusts (`LIGHT.wlWind`); shadows don't. Shade: out in the world (`USE_FOG`) the tone mapping's toe is
  half as deep and the sky fill brighter and bluer, since shade under trees went to near-black; every tree's colour differs a little; the
  four older made-up maps have colours of their own (`HOMES` in biomes.js, asked by main.js only, through `groundAt` and `HOME`).
  Viewpoints (same ask; `src/viewpoints.js`): at each `SUMMITS` top with something worth seeing, the seat within 40 m that sees most land and
  sea past 200 m gets a bench facing it, and the trees standing up into a 50 degree fan of that view are taken out as far as 200 m, but for
  one in nine and any with a race plate. In the browser only and after everything is placed (`clearTrees`), so nothing moves. On foot, ✕/Space
  by any bench (these and the `bench` sights) sits you on it looking its way (`sitOnBench` in activities.js, `mode.seat.bench`; sitting on foot, so the bag works).
  A sea of cloud (Finn, 2026-12-21: "having some fog sometimes ... maybe even be able to pop above the clouds"): fog now has a top. In a foggy
  spell, and on misty mornings (two in five of them thick, gone by half past ten), cloud lies in the valleys: under its top the view closes in as fog always did
  (`fogAmt` from the camera's height), out of it the sky is clear and the hills stand out of the cloud. `wlSeaAt` in sky.js adds it to the fog
  of everything drawn, worked out rather than marched, and only while there is some (`LIGHT.wlSea`: top, lumps, thickness); `SEA` in main.js puts the top 18
  to 45% of the way from the low land to the highest top, so every island has somewhere above it. Dry spells also differ in how far you see
  (`W.see` in weather.js: the blue of distance 1.1 to 4.5 km thick).
  Waterfalls and shores (same ask, idea 5; `src/falls.js`, `src/waterMesh.js`): where one piece of a stream meets the next with 1.2 m or more between them, water
  falls (found from the finished world, no dice; about 140 over the maps, 61 m the tallest, on Four Winds): a sheet from the lip thrown out as falling water goes, or down the rock where that is in
  the way, streaks that stretch as they speed up, foam on the pool (no spray: soft curtains of it cost 3 to 6 ms up close on the M3; falls and shores without it under 1 ms), frozen white in winter, and the brook's sound heard from 30 to 125 m. Lakes and the sea have
  pale shallows, and the sea waves that run in with a wash up the sand. One mesh a fall and one a 250 m square of shore, two materials. Two things to know for any see-through two-sided
  material of our own: set `forceSinglePass` (three draws the back faces apart and turns their normals over), and a `customProgramCacheKey` when two materials share one `onBeforeCompile` function.
  Meadow grass (same ask, idea 7; `src/meadow.js`): open grass within 42 m of the camera stands up in thick patches with short turf between, tufts of three wide blades in
  the ground's own colour with some straw at the tips, swaying with the gusts. Squares of 12 m are made one a frame (2 to 5 ms each); blades sink into the ground as they get far, so none pop. It keeps
  off trails, buildings, games and everything there is to find (`golfKeep`), and goes under the snow. 63,000 triangles at most; 0.2 to 0.8 ms a frame on the M3 at 2048 x 1536. No dice, nothing placed moves.
  Better trees (same ask, idea 4; `src/trees.js`; since 2026-12-24 each has its species' form, see "Native plants everywhere"): within `NEAR` 75 m a pine is five or six tiers of ragged boughs, a broadleaf crown several lumps with its limbs going up into it,
  some broadleaves are white birches (`formOf`: by biome or map; aspens on Paradise Valley), and conifers in redwood, fog forest and Sugi biomes have tall red trunks. Farther off main.js's plain cone or ball
  is drawn, and all shadows come from those. sky.js (`WL_LOD`) hides the one where the other is drawn, and a full tree's points slide onto the plain shape over its last third, so none pops. Only the trees in
  view are gathered (0.1 to 0.6 ms, every 10 m or a turn; now and then 10). Plain trunks lost their unseen end caps, which pays for it: slightly fewer triangles a frame than before, 0.1 to 0.9 ms more on the M3 at 2048 x 1536 in thick woods.
- The heaps flickered (Finn, 2026-12-24: "the clouds are flickering", on the first ride through town in Second Best Day Ever; any map with far views had it). The camera's far end is 8 km and its near one 10 cm, and the heaps are
  drawn near the far end, where depth goes in steps of 15 to 50 m: lumps grown into each other tore along their seams, differently at every move. Now they are drawn first of all that is solid, with the depth range to themselves (`heapShape(true)` in
  sky.js), that depth is wiped (`onAfterRender`), and they go in once more as depth alone (`cloudDepth`), which the sun and moon hide behind. So nothing solid may have a `renderOrder` under -1: its depth would be wiped too. One draw call more. Between two
  frames a hand's breadth apart 500 to 3,000 dots of cloud changed, of 920,000; now none to two. A heap that has only just begun is not drawn (it was a white speck). Measured headless; Finn hasn't seen the fix yet.
- Mist on everything (Finn, 2026-12-25: "Stone walls and fences render in before the fog and look like they're floating"). Homespoke's country buildings, stone walls and rail fences, their
  chimney smoke, the rail bike's grass and fish have shaders of their own that never got the island's light (`LIGHT`, sky.js), so no mist, haze or cloud shadow fell on them while the ground under them
  faded. A material with its own `onBeforeCompile` must call `THREE.Material.prototype.onBeforeCompile` first or take in `LIGHT`; check.mjs reads the source for it. Only the clubs' gongs and
  clays stay out of the haze, on purpose. On a clear day nothing was seen floating past the near ground.
- Cliffs from afar (2026-12-29, Claude's): the far land (`farland.js`) has a corner every 20 m, so The Big Ring's canyon showed as pointed green cones standing in the river from about 100 m off. Where the land falls
  more than 34 m across a cell, or bends 6 m or more off it, or drops into water, that cell is now drawn by 5 m ones, its edge kept to a coarse neighbour's so there is no crack; a wall of layered rock wears its layers
  (`landTint` with `steep`). 2,818 cells on The Big Ring (85,000 triangles more, no draw call more), 48 on Wrenchberg, 12 on High Flange. Not measured on Finn's Mac.
- **The scenic view, a trial on The Big Ring** (Finn, 2027-01-02: "The thing about the short render distance is that flying misses out on some beauty. So I wonder if, like, when you're flying, there could be a different sort of like filtering protocol, and like everything, like all the small objects that are high detail get like super smoothed out, but you preserve some of the stuff that's essential for an experience like flying", and "Same with like trains, I think, and chairlifts sometimes"). `src/scenic.js`. While something carries you (wings, a plane, a train, a lift) the island goes on past the near land:
  each tree is 3 or 7 triangles in its own place and color, and houses, streets, bridges, railways and lifts are plain copies with corners melted to 1.1 m and nothing under 1.6 m across. Roads and trails are painted on the far land, and after dark there is a dot of light for windows and street lamps. It rises over 3 s, stays 12 s after you are set down and sinks over 6.
  What pays for it: the near land stops at 448 m while it is on, whatever the setting. Deep night doesn't draw it in by 40% then, and the far land stays at night; on a bike, night is as it was. Fog, rain, and Far views off shut it out.
  Counted on a cloud machine at Normal, before and after, draw calls and triangles: plane by day 374 / 1.08 million and 319 / 1.20; gondola 660 / 2.15 and 571 / 2.16; train 510 / 1.33 and 472 / 1.38; plane at night 291 / 0.72 and 323 / 1.20, because there was nothing to see before. A view that was nearly empty before (out to sea) costs up to twice the triangles, still less than a town by day. Renderer's script about the same. The copies are made 2 to 4 ms at a time once the game has begun, with a few steps of 9 to 21 ms there.
  Not timed on Finn's Mac or in Safari, and not yet seen by Finn. Guesses: every number at the top of scenic.js. `?test&scenic` tries it on any island (only The Big Ring has been looked at), `?test&noscenic` shows how it was, `scenicAlways = true` in the console has it on from the ground.
  Must hold: a thing that stands still for good and can be seen from far off is marked `scenery(...)` in main.js (a lift or railway by its own file), or it ends where the near land does. A copy hides inside the reach by the thing's middle (`userData.home`), as the thing itself hides outside it, so the two never show at once.
- View distance (Finn, 2026-12-24: "increase the render distance by a bunch ... for people who have crazy PCs, add some options ... if there's above a certain
  number of bikes in the area, don't do it ... increase render distance and make everything chill"; first asked for 2026-12-17). `src/reach.js`, rules only, checked in check.mjs:
  Near, Normal, Far, Farther, Farthest draw trees, trails and buildings to 240, 704, 1,024, 1,536 and 2,400 m (Normal was 448, Far 640). Fog, rain and night still pull it in by the same shares.
  It comes in to 448 m with a crowd of bikes in the picture (`CROWD`, coarse.js) and for 8 s after, and in steps when frames average over 19.2 ms (21 until later on 2026-12-24), trying again after a minute, then two, and so on. It is never
  past the ground that is made (`groundTo`): tiles are made 70 m ahead of the view, 3 ms a frame, with the far land showing till then, so from the helicopter nothing pops. High up the fine ground
  under you is left out. Cells: 1 m within 200 m, 4 m to 700, 10 m past that.
  What pays for it: past 230 m a tree is a shape of 8 to 13 triangles in place of 24 to 30 (gather.js `far`, main.js), gathered only every 40 m; bushes, rocks, logs and roots stop at 450 m (`userData.low`);
  anything under about two and a half dots across is left out (`SPECK`, farland.js). Headless, triangles for trees are as before at Normal and draw calls up 0 to 20%; Farthest draws up to about twice the triangles.
  In the air at 36 m/s script time was as before.
  On Finn's M3 at 2048 x 1536 in The Big Ring, the Mac busy with other work, so only side by side in one session: town at 448 m 16.1 ms a frame, Normal 17.5, Far 20.2, Farthest 22.3; a summit 15.1, 16.3, 16.0, 27.8. The distances and times are Claude's guesses, not felt by Finn.
  The story asks for more with `D.host.see(k)`, the times in `VIEWS` (5 fills Homespoke's far hills), and `D.host.see(null)` lets go; in the console `seeing.wish(5)`.
  Sharpness (same screen; `settings.sharp`, `SHARP` and `sharpen()` in main.js): Full draws at the screen's own pixel ratio up to 2 (as always), Balanced at 1.5,
  Fast at 1: on a Retina screen or a phone that is about half or a quarter of the dots, the one setting that eases every part of the GPU's frame. Not measured on a real GPU.
- Headlamp in the games, and a sky and weather pass (Finn, 2026-12-21: "The headlamp should be on your character when you're doing
  all mini games and activities ... shooting also, the headlamp should factor into that"; "a second pass on glitchiness with like weather
  and camera and looking to the sky"). `activities.lampFrom()` says where the worn headlamp shines from off the bike: you as drawn (the
  lamp on your head, now in every game seen from behind too), 'eye' in first person (the camera, along the aim), 'off' asleep, null on
  the bike; off the bike the bike's own light is off. Shooting after dark with no headlamp, the aim wanders up to 1.6x (`inTheDark`),
  and a toast says so. Fixed: `skyNow` now updates the camera's matrix when it moves the far end (only the riding frame did, so in the
  games, on foot, lifts, flights, boats and waking at sunrise the dome, sun and stars were cut off and the sky went flat); rain and snow
  stay put in the world as you move (they rode along with the camera), blow with `bike.wind`, and a drop's streak leans with the wind
  and back as you ride into it; a lightning flash lights the dome's, clouds' and water's horizon as main.js lights the fog's (a dark band
  showed between). Not felt or seen on a real GPU by Finn.
- Golden hour, night sky, shade in the woods, snow on the boughs (Finn, 2026-12-22, for "more beautiful at the lowest cost", keeping the low-poly look: "1-4 sound great for the beautification"). Looks only, nothing placed moved, no more
  triangles. A low sun is gold, its shade violet, with pink over blue on the horizon opposite (`wlHaze` in sky.js, `skyNow`); clear nights have a Milky Way and 1,700 stars of all sizes that twinkle, and are a little brighter. The ground's fourth colour
  channel is how open it is to the sky (`openness` in main.js), so woods are shady past where shadows are drawn; less so at night (`wlShady`). Snow lies on top of each tree's boughs, as much as falls where it stands: it rides in the
  crown's own red in steps of 2 (`dress`), so anything else that reads a crown's `instanceColor` must take `r % 2`. Offered and not picked: a wet sheen on the ground, patchy meadows. Sparkle on snow looked like dots.
- Native plants everywhere (Finn, 2026-12-24: "all sorts of different types of native plants to the spots ... lots of different types of kind of like low poly trees and bushes and things like that. Just like an awesome variety of them. Like try to go big with this").
  Looks only, and nothing already placed moved (world.js and venues.js export the same as before on every map). `src/flora.js` is the data: 90 trees (`TREES`), 196 low plants (`LOW`), and `COUNTRIES`, which say for each kind of country which
  tree stands where the map has a conifer, a broadleaf or a broadleaf by water, and what each of world.PLANTS' kinds and a bush of world.BUSHES is there. A biome says its country with `flora: 'name'`; one that doesn't goes by its name (`BY_NAME`), then by the map (`BY_MAP`). A new
  map should give `flora`. Kinds stand in patches of a few dozen metres (`inStands`), by place, no dice. A tree placed as [x, z, size, 0 or 1, 'joshua'] is that tree wherever it stands.
  `src/treeshapes.js` has the 28 forms the 90 trees are made of, `src/plants.js` the 26 builders of the low ones, each with leaves, flowers and fruit in their own months. `plants.html` (not published) shows them all: `?trees`, `?t=7&from=0&n=60`.
  `layUndergrowth()` adds small trees, the forest floor, toadstools and drifts of ferns beside what already stands, and sows the deserts; it runs before everything else that is laid, so all of that clears it. It keeps off `places.quiet`, `places.bare` and `places.mown`
  ([x, z, r]), and `places.desert` ({ x, z, r, k: 'joshua' | 'cactus' | 'scrub' }) says where a map's desert plants stand instead of all over. `REACH` in flora.js is how far a form reaches: check.mjs holds the shapes to it, since clearance.js keeps trees off houses by it.
  What it costs: a tile's plants are one mesh and one draw call however many kinds are in it; past 130 m from the tile only what stands tall is drawn, and past 58 m a shrub is a blob. Must not be broken: colours and species are by place, so `treeOf` and `plantOf` have to stay free of dice.
  Which species, their colours and how thick they stand are Claude's picks from what grows in the real places; not felt by Finn, and frame time not measured on a real GPU.
- Cranberry bogs (Finn, 2026-12-24: "There should be some chill little like swamps and bogs and stuff as well, here and there, maybe. If it makes sense. It could be cranberry bogs."; then, of the first stills: "The cranberry bogs are good, but they should be a
  little bit more freeform, and the color should be toned down ... Maybe the farm ones are cool in some places for sure"). `src/bogs.js` draws them, `src/bogland.js` says where: a map's own `places.bogs` ({ n, x, z, w, d, a }, the long side w along heading a, `wild: true` for a wandering edge inside that same
  rectangle, else a farm's square bed with a sluice), and one bed each let into Little Ringham and Clearanceville (wild) and Old Chainstay (a farm's), on level ground nothing else wanted. Green in summer, wine red from October, under water from the middle of October to early November, iced over in a snowy winter. A farm's berries
  float inside a boom; a wild one's lie in drifts among the vines, with reeds round it and an eye of open water. The berries are six dull reds and a pale one, never one bright one. Looks only: you ride through the bank. The country 'bog' is a wild peat bog, 'swamp' a red maple one. Seen headless; the second look not yet seen by Finn.
- Joshua trees far off are four fists on a stem (`FISTS` in treeshapes.js), a kind of set of their own (`joshuas`) in main.js: with the flat crown the other flat-topped trees share, a grove of them read as acacias.
- Crisp ground (Finn, 2026-12-25, of four ideas with a mock-up picture: "all. great calls. more work on the ground"): `src/groundlook.js`, filled by `nearSteps` in main.js, on the near
  tiles only (1 m squares, out to 200 m; the 4 m and 10 m tiles and the far land are as they were). A colour a metre made every edge a smear with a saw's teeth. Now each point holds, for
  six layers (meadow, bare ground, ledge, trail, gravel, road, over the woods' floor), a colour and how far inside the layer's edge it is, and the shader draws the edge there, a pixel soft.
  Where two paths meet the later layer wins, so a road's edge runs clean past a trail's mouth. Paths go by their true distance (`createGaps`); meadow, sand, bare rock and steep ledge by
  how much of it lies round about. Edges wander a little (most on meadow, a road's next to nothing), paths have a dark lip, and roads and trails are lit by the smoothed lie of the land so
  they are not quilted. Steep rock is in beds, each broken in blocks of its own lengths, lit by the lie of the whole bank; the edge of the rock goes by the blocks. No texture, no noise on
  flat ground: Finn had an earlier one taken out ("they just look a little weird").
  Beside a path over a beach or slickrock the map has a strip of grass that used to be blurred away: `besideAt` draws what lies past it. A new surface that lies about by itself belongs in `lies`.
  Fixed with it: tiles were counted from the map's edge, so on a map whose half is not whole hundreds (Paradise Valley and Ridge and Gap: 750 m) they shifted by half a tile as the edge came in range, and coarse
  ground lay over roads and trails. `scanTiles` counts in whole hundreds now.
  Looks only: `world.height` and `surfaceAt` are untouched. All the numbers in the shader were picked by eye on stills of all 14 maps; Finn has not ridden it yet.
- Coloured dots in the glows (Finn, 2026-12-26: "a bunch of little kind of bokeh RGB reflective dots in any kind of strong light source", with a photo of a lamp in the snow): Safari, not the game's light. How a
  nudged pixel loses its red, green or blue is told at the top of `src/unspeckle.js`, which sends every canvas round it, in Safari only. In the photo most dots lack just one colour, which is that fault's mark; played
  through in a headless Chrome made to upload as Safari does, a lamp glow in the snow came out with the same dots, and without them with the fix. Not run in a real Safari from here, and what it costs there for the
  canvases painted again as they play (the outdoor movie, a phone) is not measured. A new page with a WebGL renderer of its own must import `unspeckle.js` first. For a new soft glow, a `DataTexture` is safe anywhere.
