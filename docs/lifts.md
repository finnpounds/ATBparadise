# Lifts

Chairlifts, gondolas, T-bars, bike lifts: stations, lines, riding one.

- Gentler landings (Finn, 2027-01-02, first of the best island's mock-up, where "you look like you get off some lifts and are just on a crazy hillside"; then "the gentler
  landings are excellent. make sure this is true for everywhere", and, asked which of the live game's lifts, "just ones in the stories"). `src/landings.js` `layLandings()` is the last
  thing laid (main.js after `layGolfLate`, check.mjs the same) and raises or cuts the land round 52 of the 147 landings on the story islands, on seven of them: Homespoke, Wrenchberg, High Flange, Old
  Chainstay, The Big Ring, Clearanceville and Loch Ring. The level shelf a station stands on goes on about 12 m past the deck (tilting 10% at most), then a bank of 60% to the old hillside, 12 m of cut or fill at
  most. Within 10 m of those decks, ground under 18% steep went from about half to about 70% of it.
  How much at each point is in `src/landspots.js`, worked out by `tools/landings.mjs` from the finished game (`tools/landdump.js`); **run it again after an island with lifts is redrawn**.
  - Nothing placed moves: it runs after everything is placed, and trails, roads, buildings, docks, sights, lift towers, a hill railway's track, water's edge and every spot a story's files name keep their ground. So about
    half of them still have something steep beside a level way off: the road or trail there is cut into that hill. Left as they were, squeezed between a road and a cliff: Bidon Chair's foot, and the tops of Star Nut, Strait, Compression and Ostgrat.
    Every landing already had a way to its trail of 2% or less in the median, 25% at worst.
  - `tools/landcheck.mjs` (run last in check.mjs) fails if a trail, building or station's ground moved over 10 cm, a cable or what hangs on it comes too low, a deck tilts, or a landing has less level ground than before.
  - Guesses: the 12 m, the 60%, the 18%. Everything drawn near them was compared with the game before in a browser, nothing left floating or buried. Not felt by Finn. Not done: islands no story is told on.
- Lifts before sprints (Finn, 2026-12-22, at the Hollis Gondola's top: "keep getting Alm Road Sprint when I'm near the gondola. And I just want to do the
  gondola"). On four maps 19 sprints started in or by a lift's station, some on the deck itself. `world.sprintsOffLifts()` (main.js calls it after
  `fitLifts`; check.mjs too) moves such a start down its own trail to 16 m clear (`OFF_LIFT`) of every station and load line, its par worked out again (an
  old best stands, from the longer course). A sprint starts only as the bike crosses its start line between the posts, going the sprint's way
  (`crossesStart`; it was anywhere within 5 m). In a station the lift is first in `offersHere()` and Triangle takes it even with a sprint running (since 2026-12-25 one runs only if asked for: trails.md, "Timed as you ride"); fishing
  and the like aren't offered there. On foot the lift comes before cats, the dog and the turtle. Checked headless; not felt by Finn.
- More lifts and their stations (same day: "more chairlifts for hills, maybe chairlifts, gondolas, etc.. there should be little
  loading/unloading stations for the gondolas"). Eleven more, `late: true` in the generators, from a path at the foot of a big climb to
  a path at its top: Paradise (Westside Chair up Baldy's west face, Skyline Gondola, Cathedral Chair), Ridge and Gap (Gap Gondola to
  Hogback Ridge, Long Mountain Chair, Ledge Ridge Chair), Covered Bridge (Ledge Gondola, Pinnacle Chair, East Upland Chair), Four Winds
  (Coast Gondola up to Obergrat, Mesa Chair). A late lift has no meadow ribbon (that moved every tree, and so every stash, sprint and
  venue): `world.clearLiftLines()`, called by main.js once every module has placed its things, takes the trees within 6.5 m of a chair's
  line (8 m of a gondola's) out of `TREES` and the collision buckets; in node they stay. Hashed: only `LIFTS` changed on any map. Every
  lift end has a station (`station()` in main.js, boxes in the lift's one mesh, looks only): a chair's plank deck with yellow load lines,
  a roof on posts over the bull wheel and the operator's hut; a gondola's terminal shed open at both ends with the wheel house under its
  roof. End towers are low (chairs 2.9 m, gondolas 4.2 m) so chairs and cabins come in at the deck. check.mjs keeps stations off buildings.
- Lifts reworked (Finn, 2026-12-20: stations "don't have collision boxes in a way that makes intuitive sense to ride over, and they
  don't exist on flat ground for the dropoff always ... make more of them around hills, and things like them. bike elevators ... short
  T-bars or mid-load stations ... the ski chair lift should have little hooks for the bike ... when you get on the chairlift, you like
  actually kind of get on it ... a reasonably sped up overview ... you can pan around during it"). `world.layLifts()` (called by main.js
  after `clearLiftLines`, and by check.mjs before its lift checks, so nothing placed moved: hashed) lays every lift out on every map:
  each station stands on a level pad (`PADS`, applied last in `height()`, easing back into the hillside over `PAD_BLEND` 16 m; on a pad
  exactly its level, two pads' rims blended), levelled to its trail's height when a path is within 25 m, with a level way across to it,
  so you ride off the trail straight onto the deck; an end station whose deck would reach into water moves up to 14 m along its line;
  no tree, rock, log or root stays on a deck. What stands up is solid and nothing else (`SOLIDS` in `blocked()`): the hut (placed where
  no path runs), a chair station's four roof posts, a gondola terminal's walls (a doorway in each side), a T-bar's post, every tower
  (moved along the line off paths). No pole stands in the middle of a deck any more. A long chair or gondola with no mid station gets
  one where a trail crosses near its middle (`autoMid`: Ostgrat, Sakura, Coast Gondola, Baldy Express, Westside, Gap Gondola). Kinds
  (`liftKind`, `LIFT_LOOK`): chair, gondola, `tbar` (you stay on the bike, pulled by a T-bar behind the saddle) and `cable` (a bike
  lift after Trondheim's Trampe: a rail in a steep road, your foot on a plate). Four Winds got six T-bars (Headlands, Wasserfall,
  Juniper, Tea Garden, Sea Lion, Föhn; found by a search for straight, steadily rising lines between paths 25 m or more apart in
  height) and two bike lifts (Bald Knob Fire Road, 18%; Headlands Road, 14%), all `late`. Riding one (`src/lifts.js`): the bike rolls
  to the load line; on a chair you step off, the chair comes round behind you, you sit and the bike is lifted onto the hook behind the
  back rest (every chair has one); a gondola takes the bike on its side rack; then the line up at about 10 + length/45 seconds (at most
  28; T-bars 6 + length/40, bike lifts 4 + length/30), ✕ / Space / Enter held hurries it threefold; the camera circles on the right
  stick, J L I K or a mouse drag, the wheel in and out; at the top you get off, the bike comes down and you are back on it on the deck
  (a T-bar or bike lift lets you go rolling). Ferries are still a jump. Not felt by Finn; no sound of the chairs yet.
- Lift lines and riding both ways (Finn, 2026-12-22: the "bald knob chair makes you go straight through a mountain ... make sure that the
  chairlift paths actually make sense"; "I can't get on it going both ways"). Towers used to stand every 40 m whatever the ground did, so on eight lifts the
  cable went underground and on more a chair brushed the hill. `fitLifts()` (main.js and check.mjs, after `layBig`, no dice) fits every line to
  the finished ground, roofs, trails under it and the railway's trains: on Four Winds 29 towers in, 15 out. Stations and lines did not move.
  Every lift is got on at the bottom, the top or a mid station, and a mid station's card asks up or down. `l.boards` each have `up`; `l.exit` is `{ up, down }`. A ride down
  is the same ride along the line turned round (`start` in lifts.js), T-bars and bike lifts too. Top stations are on both maps. check.mjs fails if a
  cable is too low anywhere or an end can't be got on. Seen headless; not ridden by Finn.
- Pick your stop (Finn, 2026-12-22: "Gondolas need better options for the mid-load stations. Like select which station you want to go to"): on any lift with a middle station (gondolas and chairs), its card lists every station
  ahead of you, the end of the line first, each with the trail it is by and how far up or down. From the bottom that is the top or the middle; from the top, the bottom or the middle; you used to go straight past the middle. `world.stopsFrom(l, board)` says which, `s.off.up` and `s.off.down` on a
  stop are where you are set down, `liftsNear` in main.js makes the rows. A lift with no middle station still starts at once. On foot the card used to leave you standing (`bikeHere` puts the on-foot mode back before getting on). More than one ride from where you are always asks, rolling in or racing too. A middle station a story has shut (`middleShut`) isn't offered. Nothing placed moved. Seen headless; not felt by Finn.
- Lift stations and drinks on the way up (Finn, 2026-12-22: "the actual gondola goes down onto the trail. The loading zone's not inside the physical station"; "Sometimes the
  chairlifts like drag the bike in the ground"; "Got to be able to drink and smoke on the chairlifts"). The cable is level all through a station (`FLAT` in liftlines.js) and the chairs
  and cabins go round both end wheels on one loop (`ropeOf`): yours comes in, stops inside the building and leaves. You get on anywhere in a gondola's building or on a chair's
  deck, and nowhere else (`world.atStop`), and get off in there too. The hook is higher and a hung bike is held clear of the ground; check.mjs tries it all round every rope. V, N, Y, T or L3
  work on every lift as riding (`liftFrame`): from your own hands on a chair or stood in the cabin, whose windows are down (`OPEN_CABIN`), on the bike on T-bars and bike lifts. No grass, flowers or ferns
  through a station's floor (`world.onDeck`). Nothing placed moved. Seen headless; not felt by Finn.
- Lift stations on level ground (Finn, 2026-12-22: "any area with a gondola or something like that ... make sure. It's on a flat section that actually makes sense. It seems like the
  map was developed and then the gondolas were put in"). About half stood on 20 to 60% hillsides, dug in up to 15 m, with trails bent over their pads (the humps on Alm Road and Headlands
  Road). `LIFT_MOVES` (world.js, by map and lift) says where they stand now: level spots beside a trail found by `tools/liftspots.mjs`. `clearLiftLines()` applies it once everything is placed, so
  no stash, find, shop or game moved; the generators still have the old places, and whatever keeps off lifts while placing things asks `liftsWere()`. A trail that passes a pad keeps its own
  ground (`p.by`), and a deeper pad eases out farther (`p.blend`). The middle station is now cut under 1 m into the land. Still dug in about 5 m for want of a better spot: the Mesa Chair's and the
  Sea Lion T-bar's bottoms. Bike lifts have no stations and did not move. check.mjs calls `clearLiftLines()` too and fails on a station dug in over 7 m or a flow zone pushed out. After a rebuild of a map
  with lifts, run the tool again. Seen headless; not felt by Finn.
- Lifts go on while you are off the bike (Finn, 2026-12-24: "lifts freeze on the off bike mode btw"). Every kind of frame in main.js draws and returns by itself, and each has to call `moveChairs`
  (lifts, ferries, trains, the metro, Wrenchberg's machines). The one for everything off the bike never did, nor did a ragdoll crash; both do now. A new kind of frame needs the call too.
- The camera on a lift follows the chair a little late, so a bank between it and where it was going could be over its head (seen 6 ft under on Homespoke, 2026-12-26). It is now kept 0.8 m over the ground where it is, not only where it is going.
- With a horse (Finn, 2026-12-26: "the horse sits on the chairlift with you"): [horses](horses.md), "On the lifts". What rides instead of the bike is `skis()` in lifts.js: skiing.js, or the horse, which also has `sits`.
- Lifts with a look of their own (2026-12-27, for Loch Ring; Finn: "not enough lifts, not enough like ways to get up things in general"). A lift's `look` changes what it wears, not how it rides: `cask`, `creel`, `tractor` and `rail`, drawn in `src/liftlooks.js` (`LOOKS`: the shape hung, the one ridden
  in, the station's paint). What hangs keeps the plain kind's floor, seat, hook and rack heights, since lifts.js puts the rider and the bike by those. `rail` is a hill railway made of a gondola: `world.lookOf(l)` (use it, not `LIFT_LOOK[liftKind(l)]`) gives its lower stations; `ropeOf` gives it a
  track up and a track down and no way round, so its two cars shuttle, one up as the other comes down (`carsAt`), and while you ride one the other goes against it; `standTrack` in liftlines.js stands its trestles, which are solid, and keeps them off trails. A car is sheared, not tipped, to the slope.
  A lift in `NEW_LIFTS` (world.js) is `newer`: added after everything is placed, so `liftsWere()` leaves it out. To add one: `tools/liftspots.mjs` for its stations, then `FROM=x,z TO=x,z node tools/latetrail.mjs` for a way down. Checked and ridden headless, not felt by Finn.
- One rope (Finn, 2026-12-29: "when you're riding the lifts, you just pass through chairs, have the lifts like actually cycle up and down in a way that makes sense"). The ride went up at
  its own 8 to 30 m/s beside a rope still going round at 2.5, so you overtook every chair on it, each hidden as you came to it. Now you ride one of the chairs that go round: `loading`
  (liftlines.js) picks the next one due where you get on and says how the rope brings it; while you ride, lifts.js winds the rope (`wind`, `l.wound`), all of it at your pace, so nothing on it gains on anything
  else; main.js `moveLift` leaves out only that one (`liftRide.riding(l)`), and it goes on round in its place when you get off. Held Cross hurries the whole rope. Rides take as long as before, but for the wait
  (at most 4.5 s, a gondola's). T-bars too, the bar 2 m ahead (`LEAD`). Red Hill Railway's car comes from where it is on its own track, and both wait at the ends with somebody within 40 m of a station.
  You step off to the side, not in front of the chair. With the bike or you stood where a chair or cabin is coming in, the lift stops short of you till you move (`inTheWay`, `l.held`; Claude's idea, not Finn's).
  Scenes that turn a lift themselves (`repairMesh.show.lift`, `second.turned`) are as they were. check.mjs tries `loading` from every board. Ridden headless on every island; not felt by Finn. Bike lifts have no rope and did not change.
- **Up a cliff (2026-12-29).** The Westgrat Chair on the new Big Ring climbs a rock face at 141%. In `fitLifts` (liftlines.js) the tower at the foot of a face is now made taller, up to 24 m, so that no stretch
  of cable is steeper than 1.28 (both guesses). It only acts on a line steeper than that; no other island had one, so theirs are unchanged.
- **Two from the west wind's beach (2026-12-30).** Finn: "more chairlifts up from the place where you fixed the boat for the west wind." The beach under Fog Harbor had no lift, only Fog Cove down to it. In `NEW_LIFTS`: the Fog Cove Chair
  goes from the river end of that beach over the river's mouth to the top of Bald Knob (about 450 ft up), the Headland Chair from beside it, east of the town's roofs, to the top of Fog Ridge (420 ft up). Both feet stand 200 ft or more from the
  story's spot by the boat (`WIND_SPOTS.west`), behind where its views look. Down from Bald Knob: Halyard, new (`LATE_TRAILS`, 1,040 ft, round the top and out along the rim over the sea to Knob Road), or Bald Knob Fire Road; then Harbour
  Road over the bridge and Fog Cove to the beach. Down from Fog Ridge: Stairsteps, Fog Chute or Last Light, as they were, and Fog Cove from the town. Ridden both ways headless; not felt by Finn. Names are Claude's.
