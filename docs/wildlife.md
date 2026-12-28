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
- The farther birds (Finn, 2026-12-28: "more birds and fish if it makes sense"). Read as: fill what was thin, with what really lives there, not for the number. Counted first on every island: nothing swam on any water, there was next to nothing after dark or in
  the snow, and Loch Ring had five to seven kinds. So 21 more (`MORE` in birds.js, `isles` says where): mallard, loon and eider on the water; barn swallow, osprey, brown pelican, golden eagle, frigatebird and tropicbird over it; whip-poor-will, nightingale and great horned owl
  at night; turkey, quail, hummingbird, waxwing, snow bunting, sanderling, curlew, European robin and nene. Three to twelve an island, each in its months.
  A third list in the Book, 3 caps a bird and 25 for all of them; the 17 of the first list and the island's own birds are as they were, so a finished list stays finished.
  New ways to be: `swim` (on open water at its level; the mallard tips up, the loon and eider dive and come up elsewhere, all fly from a boat or a bike), `plunges` (osprey and pelican fall on a fish, with a splash and rings), `low` (the swallow's figures of eight, close over field or water), `mates` (a covey, a raft, a flock put down together).
  Must not break: the farther birds hold at most half the twelve places, and an island's own bird is three times as likely while none is about, or ducks, who always find room, crowd out the songbirds. The kingfisher's liking for water went from 5 to 8 for the same reason; it is still
  about a little less often than before (5 of 40 places that suit it, was 11). All night singers share the owls' one clock of 40 to 90 s. A swallow's whole loop is looked over before it is put there (`clearLoop`).
  Cost: 0.02 ms a frame against 0.01 (birds.js alone, node), the same nine draw calls. Guesses: months and islands from field guides as remembered, how common each is, sizes as drawn (small ones a little big). The songs are made in sound.js and were heard by nobody; Finn hasn't seen or heard any of it.
- Horses, cows and wildflowers (Finn, 2026-12-20: "Add horses and cows"; "flowers in the spring and summer, I like the little mini
  biomes a lot"). The horses can be ridden since 2026-12-26 (horses.md); the rest is looks only. All found from the finished world with no dice of the world's, so nothing placed moved. `src/herds.js`
  (no rendering) searches each made-up map for herds: open grass out of the woods, no steeper than one in five, 7 to 70 m off a path,
  clear of town, lifts, games, deer and campsites, 230 m apart, the map's four quarters taking turns; 14 on Four Winds, 6 on a 2 km
  map, none on the Fells. Breeds go by biome: Braunvieh and Highland cows with bells and Haflingers on the alm, Angus, Herefords and
  bays on the Golden hills, paints in the desert, Jerseys and Holsteins in the fields. `src/livestock.js` draws a cow as two
  meshes (body; head and neck) and a horse as one in a skin (horseMesh.js), made when the bike first comes within 190 m: they graze, amble, look up at a passing bike, horses
  canter off from one ridden at them, cows step aside. The bike passes through them; no sound but the ridden horse's. `src/flowers.js`: from mid-April to
  early September (`flowering(t)`, its own window; seasons.js's `flowers` is still unused) a near ground tile gets one more mesh of
  flowers in drifts on the grass (the woods' floor thinly, in spring only), each drift one kind, spring's kinds giving way to
  summer's patch by patch in June, by the biome's name (`COUNTRY`): gentian, edelweiss and alpenrose on the alm, poppies and lupine
  on the Golden hills, lavender spires, red poppies and sunflowers in their fields, desert marigold, irises and lilies in Momiji;
  elsewhere violets, bluets, dandelions, then daisies, black-eyed Susans, clover, chicory. About 800 clumps a tile on Four Winds
  (some 12,000 triangles), hidden past 160 m with the plants. Frame cost not measured on a real GPU; not seen by Finn.

- **Petting the cats (2026-12-28, `src/petting.js`).** Finn: "also you should be abke to interact with the cats on foot". Off the bike, the cats, deer and rabbits went on minding the bike wherever it lay (a cat came to it, not to you, and was not
  drawn 230 ft from it). Now they mind you (`you` in animals.js): stand still and a cat within 18 ft comes over; only a run past one (over 11 mph) makes it scoot; deer let you stroll up to about 20 ft and go from a jog.
  - △ or E by any cat, sat, washing or asleep, gets you down on a knee beside it, your right hand down its back three times and then between its ears, over and over, in third person (the view comes in and down) and from your own eyes. What the hand held is put away meanwhile. It pushes up into the hand, lies down for it
    after 7 seconds, and one in three rolls on its side, belly to you. It purrs, and so does the controller. The stick, a jump, ◯ or △ gets up. After 24 to 48 seconds it has had enough and walks off; one that was asleep never has.
  - With treats, △ while you pet it gives one: up on your shoulders, always, on foot (it used to go in the basket, however far off the bike was). Bending down no longer shakes it off. In Explore the bag's Gear page has "Let ... down".
  - The cat you look at comes before the shop it lives by; one round your feet comes last, after the shop, the bike and the bench, so it never takes a button you wanted. Must not break: `kitty`, `puss` and `by` in footFrame.
  - The one on its rounds on Homespoke can be petted while it sits, and waits for you. The prompt says only "Pet the cat": nothing about the rounds, as below.
  - Pays as before: a hello, and a cap once a cat each time the shops restock. Two pettings in a row are one hello. No new field in the save. The told stories' own cats, played by their scenes, are not in it.
  - Guesses: every time and distance, the strength of the purr in the hands. Seen headless with a fake pad and keys; not felt or heard by Finn.
- **The cat's rounds (2026-12-24, `src/catround.js`, `src/catwalk.js`).** Finn, of four small ideas put to him: "Add all 4 small ideas. Those are wonderful." This one: "Follow the cat for a whole day and it takes you past every secret on the island, in order." On Homespoke his ginger cat is out from 6 to 22, goes round 18 of
  the island's hidden things in about 5 miles, and sleeps at his gate. With nobody after it, it is wherever the hour has it, so you may just run into it. Come within 45 ft and it looks at you, meows and goes on, 30 ft ahead at whatever speed you do (28 ft/s at most); fall 90 ft behind and it sits down and looks back. At a stop it looks
  at the thing, then at you, then goes. At the Sundown bench it waits for the sun if you are early. Lose it and it goes about its day. Where a trail brushes a rock (the old quarry's stones did, at -111, 271) it steps round it. **Nothing on screen says any of this**: no marker, no line in the mission book, no hint, and none should be added.
  - A new secret is one line in `STOPS`, put where it comes along the way: `{ id, see: [x, z] }`, with `look`, `r`, `does`, `stay`, `hour` or `when` if it wants them (top of the file). The way there, the hours and the check follow by themselves. Never rename an id. Far off the round makes the day too long: a rider at 15 mph now gets to the bench as the sun goes down.
    Not on it for that reason: Kite Hill and the south shore, the harbour, and everything above Number Nine Treehouse.
  - What you have been shown is kept (`state.rounds.seen`), over as many days as you like. The first time you have seen them all and it gets home with you, it leaves something on the step: 100 caps, and `note('rounds')` in the second story.
  - The second story says when it is out: `window.rounds.on(yes)`; the free parts of chapters 6, 7 and 9, and for good after the ending. It is never there while the story's own cat is about (`D.cat.on`), nor while it is in the helicopter (flying.md). With the clock stopped it starts from the gate and stays at each stop till somebody comes.
  - One cat, 11 draw calls or fewer, drawn within 300 ft. The way is worked out once, in about 40 ms. Claude's guesses: every speed, distance, wait and hour, the pay, and which secrets. Seen headless at eight stops and on the trail; not ridden or heard by Finn.
- A bird of its own for every island (2026-12-28; Finn: "continue with item analysis as well. guns and such, binoculars, cameras, etc etc", then "keep churning on all of this"; the coordinator had it built before Finn judged the drawn page,
  additions only). `LOCALS` in birds.js, one an open island (`isle`): puffin on Loch Ring's shore (April to August), roadrunner on the Slabs, Steller's jay on Tallstem, hoopoe on Monte Cassetta, sandhill crane on Spindle Creek, great blue heron on
  Old Chainstay, ʻiʻiwi on Braze Peak, Alpine chough on Wrenchberg's heights, mountain bluebird in Paradise Valley, scarlet tanager on Clearanceville, Baltimore oriole on The Big Ring, belted kingfisher on Little Ringham, eastern towhee on
  Fells Island, piping plover on Pinch Flats, red-tailed hawk over Square Taper, killdeer on Dropout, pigeon on High Flange. Two at most about at once (`PAIR`).
  - What some do: the roadrunner runs beside a bike going 3 to 20 mph for about five seconds, a little faster than it, then peels off (`runs`); two cranes stand together and dance (`dances`); the bluebird hovers (`hovers`); the hoopoe's crest goes
    up when it lands; the heron stands still at the water's edge (`still`, `bank`).
  - They are a list of their own in the Book, 5 caps each and 25 for all. The life list is still the seventeen, so nobody's finished list came undone: `IDS` must stay the seventeen, `LOCAL_IDS` the rest.
  - Drawn with the same parts, bent by `shape` (legs, neck, bill, crest), plus two instanced meshes (neck, leg) that are hidden on an island that has none. Legs and necks are for these only.
  - Guesses, not seen or heard by Finn: which bird is where, how often, the sizes (crane and heron are drawn near life size, the small ones 1.5 times), every song (made from memory of the real ones, not measured or heard).
