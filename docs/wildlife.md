# Birds, herds and flowers

Songbirds and birding, horses, cows, wildflowers. Legends are in awards-passport.md, frogs and turtles in water.md.

- Songbirds and birding (Finn, 2026-12-20: "various nice little birds flying around the game, chirping in various ways. Add that to the
  sound design. You could put a little birding in the game as well"): birds.js and songbirds.js. Twelve birds at a time live within 75 m of
  the camera, each a kind that suits the spot and the month (`kindsAt`: woods, edges, meadows, town, water, big water, high ground, rock;
  migrants only in their months; the barred owl only after dark, day birds never). They sit on a real limb of a real tree (`perchOn`
  repeats main.js's limbs, size, biome and turn), the downy on a trunk, or hop and peck on the ground; flush from a moving bike within
  their `shy` distance (closer on foot, a whirr of wings, `sound.flush`) in bounding arcs; gulls and ravens wheel overhead (three at most).
  Each kind sings its own song from oscillators in sound.js (`SONGS`: fee-bee, peter-peter, the robin's carol, cheer cheer, jay!, po-ta-to-chip,
  the song sparrow's notes and trill, conk-la-ree, the wood thrush's flute with its second voice, drumming, the junco's trill, the dove's coo,
  who-cooks-for-you; the owls take turns, one hoot every 40 to 90 s however many are about, `HOOTS`: Finn, 2026-12-22, "a little too frequent"), panned and dulled with distance; out of sight the woods' far songs are the kinds about here (`env.birds`). Birding:
  binoculars (`BINOCULARS` in gear.js; everyone has the Tasco 7x35, three better pairs sold where cameras are) from the bag on foot, a camera
  mode with two round fields (`glassFrame` in photo.js): hold a bird in the middle (`hold` seconds) and it is named with its field marks; a bird
  in a camera photo counts too; heard within 30 m while stopped or on foot counts by ear (1 cap); seen pays 2-4 caps; the whole list 15. Book
  tab: Birds. Levels from `tools/soundride.mjs` (now 81 s: each kind sings at 12 m): peaks -24 to -37 dBFS, under riding (-11 to -16). Cost:
  0.05 ms a frame (12 birds) and nine draw calls. Not heard by ear: Finn judges it.
- Horses, cows and wildflowers (Finn, 2026-12-20: "Add horses and cows"; "flowers in the spring and summer, I like the little mini
  biomes a lot"). Both looks only, found from the finished world with no dice of the world's, so nothing placed moved. `src/herds.js`
  (no rendering) searches each made-up map for herds: open grass out of the woods, no steeper than one in five, 7 to 70 m off a path,
  clear of town, lifts, games, deer and campsites, 230 m apart, the map's four quarters taking turns; 14 on Four Winds, 6 on a 2 km
  map, none on the Fells. Breeds go by biome: Braunvieh and Highland cows with bells and Haflingers on the alm, Angus, Herefords and
  bays on the Golden hills, paints in the desert, Jerseys and Holsteins in the fields. `src/livestock.js` draws each animal as two
  meshes (body; head and neck), made when the bike first comes within 190 m: they graze, amble, look up at a passing bike, horses
  canter off from one ridden at them, cows step aside. The bike passes through them; no sound. `src/flowers.js`: from mid-April to
  early September (`flowering(t)`, its own window; seasons.js's `flowers` is still unused) a near ground tile gets one more mesh of
  flowers in drifts on the grass (the woods' floor thinly, in spring only), each drift one kind, spring's kinds giving way to
  summer's patch by patch in June, by the biome's name (`COUNTRY`): gentian, edelweiss and alpenrose on the alm, poppies and lupine
  on the Golden hills, lavender spires, red poppies and sunflowers in their fields, desert marigold, irises and lilies in Momiji;
  elsewhere violets, bluets, dandelions, then daisies, black-eyed Susans, clover, chicory. About 800 clumps a tile on Four Winds
  (some 12,000 triangles), hidden past 160 m with the plants. Frame cost not measured on a real GPU; not seen by Finn.
