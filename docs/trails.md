# Trails and what is built on the land

Benching, width and corners, bike parks, pump tracks, flow zones, sprints, trail work, bridges, platforms, trees near buildings.

- Porches, hens and pizza (Finn, 2026-12-20: "the downtown will be cooler with all the stuff going on, the porches ... maybe have some
  chickens here and there ... there should probably be pizza"). A building can have `porch` (Four Winds' generator gives it to houses and
  shops, not halls, towers or sheds: 35): main.js draws a deck with a step, posts, a lean-to roof and a bench on the side toward the
  nearest path, baked into the walls and roofs (no more draw calls). Looks only: the bike passes through the posts. A building can have
  `hens: n` (seven houses out of town on Four Winds, two on Mango Cay): `src/chickens.js` keeps that many birds by it (five breeds' colours, a
  rooster in a flock of four or more), each one baked mesh, made when the bike first comes within 130 m: they peck, wander within 3 m of home,
  run flapping from a bike inside 5 m and walk back. Looks only, no sound. Pizza is two snacks (`slice`, `roni` in snacks.js, shape `slice`),
  sold at every corner store with the rest: 2 and 3 caps, four bites, the most filling snack short of camp food. No pizzeria building.
- Benched trails (Finn, 2026-12-20: "the trails are not leveled at all. if a trail (like a fire road) is along a semi steep hill, level
  it somewhat so it's not at a crazy slant. take inspiration from real life trail design"). On every map each path is cut into its
  hillside as a real one is (cut and fill): the tread, out to `half` + 0.6 m, takes the height of the trail's own centre line, tipped
  downhill by a fifth of the hill's slope and at most `OUTSLOPE` (road 2%, gravel 3%, dirt and rock 4.5%: a real tread's outslope); a
  cut bank above and a fill slope below, 2 to 7 m wide by how steep the hill is, ease back into the land. A trail's profile along its
  length is unchanged (its rollers, grade and pars; but smoothed on The Big Ring since 2026-12-29, descents.md), only the slant across goes. Treads that meet or run side by side share the ground
  by nearness; not under water or on a bridge, fading in over 10 m. `benchTrails()` in world.js switches it on, and main.js and
  check.mjs call it only once every module that places things as it loads (venues, hangouts, camp, people) has loaded, so nothing
  placed moved on any map (hashed); a new module that places things on load must be imported before that call in check.mjs too.
  `height()` adds `benchAt`: millimetres on a 1 m grid by 32 m square, made when a square is first asked for. Skinnies are stood on
  the benched tread again. How far treads tip across, mean, before and after: Four Winds road 22% to 4%, gravel 25% to 6%, dirt 29%
  to 5%; the Fells dirt 13% to 4%; Paradise dirt 15% to 3% (check.mjs prints and checks it). What is left is at hairpins and where
  two trails overlap at different heights. On Four Winds the generator also stopped laying trail twice: a path routed place to place
  used to come back up the way it went down to a place off to one side (2.7 km in all: Coastal Trail, Bald Knob Fire Road, a dozen
  more); `unspur` leaves both copies out, or keeps one as a branch where it leads to a lift's station (three). That rebuild moved
  Four Winds' stashes once more. Not done: the other made-up maps still have some doubled trail (Ridge and Gap about 800 m), and
  about 3.5 km of Four Winds trail lies along another path (more since 2026-12-29, on purpose: descents.md). Not felt by Finn yet.
  Merged with the lifts' stations (2026-12-21): the order in main.js and check.mjs is `clearLiftLines`, `benchTrails`, `layLifts`,
  `layFlow`. A rebuild of Four Winds rerolls what is placed, which showed three things, now fixed for every map: a shooting stand
  in the woods is tried with a real stone before it is placed (venues.js; a trunk beside the line passed `sight`); a station's
  level pad eases away from campsites (`layLifts(keep)`, `PAD_KEEP`; Paradise's summit camp was tipped by one, unseen because
  check.mjs loaded camp.js after the pads); and no campsite is picked within 18 m of a lift's end (camp.js). None of the three moved
  anything on the other four maps. Late lifts' ends are fixed coordinates on paths, so after any Four Winds rebuild check them.
- Road edges (Finn, 2026-12-20: "all of the roads are like right at the exact same height as the surrounding stuff ... a clear edge to it
  could be kind of cool"): on every map, on near ground tiles (1 m cells), the grass within 0.3 to 1.7 m of a road or gravel road's edge is
  drawn 20 cm lower and as dark cut earth, a shallow ditch either side (`DITCH` in main.js's `nearSteps`). Looks only: the bike
  rides `world.height`. It reads clearly across open grass and faintly on the woods' brown floor. Far tiles (4 m cells) have none.
- No race gates (Finn, 2026-12-29: "those like race gates on the islands need to go. They just like look terrible"). The green and red gates that stood across the
  trail at every sprint are gone, on every island and in every story. A short wooden post beside the trail marks each end instead: one white band at the start, two at
  the end, one post for a lap (`sprintPosts` in runs.js finds the ground, main.js draws them as one mesh). The sprints themselves stay, with their places, times, pars,
  ghosts, caps and awards: keeping them was Claude's choice. Words say "post", never gate. `clearance.js` still keeps the old gates' air clear, or trees would come
  back. The post is not solid. Not judged by Finn: the post's look, and whether the start is easy enough to see. The arch and banner on Kingpin Pass (`?board`) stay (Finn, 2026-12-29: "the longboard run is fine").
- Timed as you ride (Finn, 2026-12-25, "all. great calls", to the offer of "sprints that don't grab you ... I'd time you quietly instead, and every named trail
  would remember your fastest and cleanest runs"; `src/runs.js`). Riding past a sprint's start starts nothing you see or hear. The run is timed all the same: at the
  end its time shows on the trail sign for six seconds, and best, par's gold, ghost, caps, awards and story steps count as they did. **A race** (go, clock,
  ghost, its end as the objective) starts there only if you meant it (`meantTo` in main.js): you picked Race on the action button (offered stopped within 14 m
  before the line or 3 m past), your star or a waypoint is on that start, the map took you there, or you are following somebody's ask to ride a sprint.
  **Every named trail but roads** (80 m or longer, by its longest piece) is timed end to end, each way on its own, between lines 10 m in from its ends; a loop is a
  lap from wherever you came onto it. A run is let go if you get off, stand 20 s, are 12 m off the trail for 5 s, cut between its bends, or are put somewhere else.
  A trail that its sprint runs the whole of (85%) goes by the sprint's time that way. **Fastest and cleanest** are kept apart: cleanest is fewest pulls on the brakes
  plus feet down (a dab, a walk, a crash), then the quicker; a cut sprint is never the cleanest. Kept in `state.runs`, a map each. Shown on the trail's sign as you
  roll onto it, on the full map's caption, and under Trail times in the records. Trail runs pay nothing. While racing anything, or in the second story, runs are
  kept and not said. How far a sprint has got is now measured in metres, not by its points' number, which had called clean runs of two of Loch Ring's sprints cut.
  Guesses, not felt by Finn: every distance and time above, and a brush of a lever under 15% not counting as braking.
- Sprints are won at their end (Finn, 2026-12-21: "you should be able to just ride straight up the mountain and like not do the
  switchbacks and not have it take you out of the race ... the objective is get through the gate, not stay on the course"; it was
  2026-12-20's "cushy tolerance for the corners" before): a sprint ends only at its end post (within 9 m, once you have been 20 m from
  it) or when given up; leaving the course never ends it. Your place on the course (the minimap's line) is the nearest point of what is
  left of it within 45 m. A shortcut still sets a time and a best, but par's gold needs the course: a run that got along it more than an
  eighth of its length (60 m at least) farther than you rode is "cutting the course" and gets no under par (straight lines beat most
  pars: Westgratweg's 651 m are 98 m as the crow flies). A lap (the pump track) keeps the point-by-point rule and 45 m off for four
  seconds still ends it. In runs.js (`stepSprint`); pars are unchanged.
- Bike parks (Finn, 2026-12-19: "like Whistler Mountain Bike Park with some big berms and jumps"): each made-up map's lift hill has
  lift-served trails laid last in its generator with `park: 'jump'|'flow'|'berms'` (Paradise: Huckleberry, Roller Derby; Ridge and Gap:
  Freight Train, plus berms on the Lift Line; Covered Bridge: Barn Burner, Covered Wagon). `tools/bikepark.mjs` swings hairpins out wide,
  berms every turn (`MAP.berms`, `bermLift` in world.js; gentler since 2026-12-22, see Chill berms) and puts
  tables, step-downs and rollers (`'wave'`) on the straights, from its own dice. physics.js lets a berm's bank add to grip,
  (grip + bank) / (1 - grip x bank), coming in as the stick goes over; off berms nothing changes. The Fells has no park (real land, no lift).
  Adding the trails reshuffled the made-up maps' stashes, caps and plates (the new paths change the tree loop's draws); the Fells' did not move.
- Skinnies (Finn, 2026-12-19): up to 10 per map (7 on the Fells) on straight woodland singletrack, placed after and round the rocks, logs and roots, set to one side (`SKINNIES`, `onSkinny` in world.js, own dice):
  'log' (0.4 m wide, low) or 'ladder' (0.5 m plank bridge on posts, up to about 0.9 m). Ramps at both ends; a bike below the deck is
  pushed off its side (`blocked` takes the bike's y), so it can't be ridden onto from the side. A clean end-to-end run pays a cap.
- Slickrock is its own surface (`rock`): fast and grippy, ridden like pavement by the tyres. Rock trails
  are marked with white painted dashes, since they wear no line.
- Wider trails, rounder corners (Finn, 2026-12-22: the trails are "all sort of narrow and the corners are like a little too sharp"; "kind of like lumpy ... goes for most corners in the game. at least
  switchback ones"): `world.openTrails(trailKeep(), trailStill())`, on every map, between `layLateTrails` and `benchTrails` in main.js, check.mjs and the tools. Singletrack is 3 m wide (it was 2), gravel 0.6 m
  and bike park lines 0.7 m wider, with more round a bend. Bends tighter than `TURN` (dirt 6.5 m, gravel 8, park lines and roads 9) are eased out, at most 8 m from where they ran: switchbacks stay
  switchbacks. On Four Winds the tightest point of a dirt bend went from about 2.1 m to 5. The ground through every bend under 16 m is planed along the line. Nothing there is to find moved: a line gives way to it (`holds`), so a corner by a
  station, a sprint's end, a bridge, water, a steep bank or another trail may still be tight. A path keeps its number of points (`p.eased` says which moved, `p.wide` the half width at each: ask
  `world.halfAt(p, i)`, not `p.half`). Anything new laid on or by a trail before this must be in `holds` or go along with the line (`shifted`). Not felt by Finn.
- Flow zones by the lifts (Finn, 2026-12-20: "little fun lappable jib sections ... flowy, chill ... some berms, some little jumps and
  rollers, things that are predictable, nothing too spammy ... a nice kind of variety"): six on Four Winds' north side (`FLOW`, `layFlow`
  at the end of world.js; other maps have none). Each is a groomed dirt loop of about 190 m by a lift (Westgrat, Nordspitz, Sakura, Coast,
  Kasumi, Hollis Flow): down a straight, an S of two banked turns, a second straight, a berm round the bottom, a straight back up with
  low pump rollers on some, and a berm round the top; the two downhill straights carry a different pair from rollers, doubles, a 0.75 m
  table and a 0.6 m step-down per zone. A short spur joins it to the nearest named trail; it is a timed lap ("X Flow lap", par 1.1x the
  autopilot's). Under the chairs the land is 30-45%, so the loops sit on benches and hollows within 220 m of a lift line. Laid at load by
  `world.layFlow()`, which main.js calls (and check.mjs) once every module has placed its things, so nothing placed moved: the ground is
  graded by a raster per zone (`flowRaster`, read by `height()`: level across within 2.2 m, eased out by 5 m), berms go into BERMS'
  tiles, trees, bushes, plants, rocks and roots on the line are taken out. Spots are stored (`FLOW_SPOTS`; a spot that no longer fits is
  looked for again within 60 m), so it takes about 0.5 s; `node tools/flowspots.mjs` searches afresh. check.mjs rides each lap at 14 to
  34 km/h on the physics (clean, within 2.5 m of the line, air off the features), and checks grades along (under 15%) and across. Not felt by Finn.
- Pump tracks, berms and more digging (Finn, 2026-12-20: "a lot of the pump tracks are just like bumps ... Make like square for
  standing up and sitting down, like work partially for pumping ... pop a wheelie through a few of the pumps and make sure there's like
  berms ... Digging missions could be kind of cool too, like just like adding berms and logs and cool features on trails"). The stand
  button is the legs both ways (physics.js): the press is the push (all of a dip's weight; over a crest it costs a third of what it
  did), letting go is the legs sucked up (`b.suck`: over a crest it gains six tenths as much), standing held takes three tenths of
  every dip and a manual seven tenths, and all three soak up chatter. Twelve pump-track rollers entered at 6 m/s: seated leaves 0.6 m/s,
  standing held 4.5, pressed into each dip and let go over each crest 6.3 (and as much tapped late, or in no rhythm at all), a manual
  held 6.2 with the front up all the way. Before, only a press inside about 80 ms kept the speed. The pump track's ring gets a 1.1 m berm
  round each tight end (tighter than 22 m; a gap where a named path comes in), added at the very end of world.js, so nothing placed moved.
  Trail work has two more jobs for the McLeod (`BERM_SPOTS`, `ROLL_SPOTS`, at the end of world.js, own dice; `state.trail.bermed`,
  `rolled`): build a berm on a flagged bend (five a map, bends of 35 to 125 degrees with room outside; they may be on a sprint, whose par
  is from the trail as it was; 30 strokes, 5 caps) and dig three rollers on a flagged straight (up to four a map, 4.5 m long, 0.45 m
  high, 6.5 m apart, tried with the physics on load; 26 strokes, 4 caps). No log jobs yet: logs are built into the collision tables on load.
- Trail work (Finn, 2026-12-19: "Trail work is phenomenal"): on every map, 8 trees down across trails (`DEADFALL`: a trunk 0.62 m high,
  ridden into it stops you, walked or hopped it can be crossed, root plate and crown can't), every mud hole on a trail (`MUD`) and 5 straight
  runs flagged for a jump (`DIGS`), placed last in world.js with their own dice, never on a sprint's timed stretch or a groomed path, each tried
  with the physics on load (deadfall must stop a bike, a dug jump must give air). Stopped by one, Enter or d-pad left/right opens its card; the
  work is a stroke per press of ✕/Space (held, one every 0.45 s): 16 to saw out deadfall (a Silky Pocketboy saw), 22 to armour a mud hole
  with stone (a McLeod; the tread becomes `rock`), 36 to dig a 12 m, 1 m table (`digJump`, drawn by rebuilding the ground tiles). Tools are
  supplies at every workshop, bought once (`state.tools`); jobs pay 3, 2 and 5 caps once and stay done (`state.trail`). Book tab counts them.
- **A bridge's side is as high as it is drawn (2026-12-28).** Finn: "the collision boxes on bridge railings are far too high". They were solid to the sky. Now (`SIDES`, `sideOf`, world.js) a footbridge, a span, a bridge over a gap and a moving bridge stop you up to about 3 ft 8 in, stone and brick parapets 3 ft 2 in, a boardwalk's
  rope 3 ft 4 in, an iron truss 9 ft; a covered bridge's boarded sides still to the roof and over. The harbour quay's rail the same, 3 ft 7 in. The bike, a horse, feet and whatever flies all go by it, and the camera; asked about with no height, a side is solid as before, so nothing placed moves. `check.mjs` rides a bike and a horse into every bridge at speed.
  High enough over one you do come off it: a bike needs 3 ft 8 in of air for that. If a bridge is drawn differently, change its line in `SIDES`.
- Nothing below a deck is in the way on top of it (2026-12-26, found while making crashes forgiving). Rocks, logs and roots were measured from the deck over them, so a river's boulders
  stopped or lifted a bike up on five bridges (two on Homespoke, two on Little Ringham, one on Wrenchberg). `below` in world.js: what stands on its own ground with its top under the boards is
  not there to the wheels (`bikeBlocked`, `rockUnder`) or the feet (`walkBlocked`, `standOn`); one that comes up through them is, as the 46 cm one in sight on the end of Pond Loop Bridge. `blocked`, which places
  things, is as it was. check.mjs looks over every deck.
- Bridges over the gaps, and repairing them (Finn, 2026-12-22, under a waterfall in a deep gully: "you should be able to repair bridges. And there should be little rope bridges and various
  just cool types of bridges across any gap like this, where there's a trail that could cross it. Like a few of them"). 36 on the twelve maps, one to five each: 14 rope, 8 trestles, 6 logs, 4 hanging, 4 bowed.
  Each has a short new trail from its ends to the trails near (cut to one even grade, `lip` ways in `wayGround`). Half are broken: boards across both ends, planks missing, 🔨 on the maps. Mending one is a trail
  job (`bridge` in trailwork.js: 28 strokes with an Estwing hammer, 9 caps at any workshop, 6 caps pay, `state.trail.bridged`); it can be done from either end, and stays mended. Starling Island's one is whole.
  `layCrossings()` runs after `layBig` and before `fitLifts` (main.js, check.mjs), no dice, so nothing placed moved; some trees and a few rocks and roots on the new lines went. The gully under a bridge is still
  there to ride or walk: `world.feetAt(y)`, set each frame, says how high you are, and a deck more than 2.2 m over you isn't there. A bridge in `BRIDGES` with `high` is one of these; anything that asks
  `height` with no `feetAt` set gets the deck, and `surfaceAt` the ground under it. A berm by a bridge's end doesn't take hold of a bike on the deck. Add new ones at the end of a map's list (saves count
  them) and after any map rebuild see that check.mjs still rides them all. Other riders don't use them (their path graph is made before). Seen headless, one mended and ridden; not felt by Finn: the strokes, the pay, the sway.
- No trees through buildings (Finn, 2026-12-22: "some trees are growing through buildings and stations and such"): everything kept clear of trunks by a few metres, but a big crown reaches 6 m out, and what is laid late (stations, viaducts, bridges,
  sights, paintball) stood among trees already there. `clearThings()` (main.js after `layMainStreet`, check.mjs too) goes over the map last of all and takes out any tree whose trunk or crown, as drawn there, comes within 25 cm of something built: 134 of 103,000 on
  Four Winds, 9 to 77 elsewhere. A tree with a race plate stays; nothing else moves. Anything new that is built needs its box in `built()`, and a sight bigger than 2.4 m out and 3.4 m up a row in `SIGHT`; check.mjs only knows what is there. Story-only builds (repairMesh.js, longwayMesh.js) aren't in it.
- And none over lights, wires, walls or finds (Finn, 2026-12-25: "there's a lot of overlap with like game assets, like a light or something being covered by a tree. Just like make sure, do another pass to make sure all that's in the right place"). Every mesh drawn, on all 14 maps, was measured
  against every tree as drawn. The first sweep's list had left out what later work put up, so `built()` now also has: street lights with their poles and wires, strung lamps, walls and rails, town furniture, the swept way of lift chairs, the drawbridge's cables, the rail bike's rails and its quarry's walls, waterfalls, mill sails, and stashes and drops
  up to the marker that turns over them. `clearThings(LAIRS)` also keeps the legends' spots clear, takes out a tree whose trunk comes up through a boulder (one leaning on it stays), and goes over once more for what finds its place by the trees left: Lantern Wood's lanterns (the trees that hold them stay) and the canoes.
  A race plate keeps only the tree it is nailed to, and hangs lower, or out at the tips of the branches (`plateAt`), where that tree's leaves came down over it. Trees out on top of the first sweep's: 15 on Little Ringham, 25 to 182 on most, 272 on Old Chainstay, 318 on Four Winds (of 103,754). check.mjs allows 1%. Nothing placed moved but one thing: Homespoke's pumpkin cart stood on the rail bike's track, and `layRailbike` puts it beside it.
  A few plants to pick grow in other places than before (forage.js asks for open ground after this); they are saved by place. Guesses: how wide a chair swings, how big a marker is. Seen headless only; story-only builds still aren't in it.
- Standing on platforms, not in them (Finn, 2026-12-23: "For anything with like a platform that people or bikes stand on, like porches and train stations and stuff, they sit in the platform. So just make like that be fixed always"; `src/floors.js`). They were drawn only, and everyone stood on the ground
  inside them. Now one list of floors is part of `world.height`, so wheels, feet, parked bikes, story people, other riders and animals all stand on top without knowing it. Anything new to stand on, over 3 cm up, needs a line in floors.js at the size it is drawn (a town front with steps: `FRONTS`; a landmark: `SIGHTS`), and what draws it
  asks `height(x, z, false)`, the bare ground (`bareAt` in main.js), or it stands on top of itself. A side of half a metre or less is ridden and walked up, a higher one is solid. Floors come last of all, so nothing placed moved. Docks start clear of a trail that passes, with a gangway up; the helipad turns to level ground off the
  paths. Where older entries say a porch or platform is looks only, this wins (posts still are). check.mjs rides and walks onto every kind on every map. Seen headless; not felt by Finn.
- Bridges that raise and lower (Finn, 2026-12-22: "automatic bridges, like bridges that raise and lower. Should be part of the story somehow too"): five, four of them a moving span in a long bridge the map already had, so nothing placed
  moved: Wheelhouse's Long Bridge (lift) and South Bridge (swing), Four Winds' Headlands Bridge (two tipping leaves), Fat Tire's Flotsam Bridge (Dutch). A tall boat comes down its lane every few minutes (sooner when you first come
  near): bell and lamps, the barriers come down once nobody is between them (you, riders, friends, winter crews), up, through, down; about 40 s. Never while you race, nor with the water frozen. It opens for a sailboat you sail, whose mast
  no longer goes under a low deck (`lowDeck` in boats.js). Other riders wait at a barrier and plan round a bridge stuck open (`replan` in riders.js). The Headlands Bridge starts stuck down with two schooners waiting: job `draw` in trailwork.js,
  24 strokes, 8 caps, a Bahco wrench (9 caps at any workshop). Wheelhouse's two have an `id` and work in Explore; a story holds them stuck with `ask(id => mended?)`: only a plain false does, and no two that cut a road. A map's own (`places.drawbridges`) can be a new bridge with its own ends and link trails, put up by `layCrossings`: Little Ringham's Harbour Drawbridge (white timber, 90 m, the harbour's mouth, from the quay round to the station). In First Day it is stuck half up (`up: 0.5`), nothing over it or through it, `id` `bascule`, with a wheel to crank (`crank`); in Explore it works.
  `layDraws()` runs after `layCrossings`, no dice. While a span is up, `br.hole` and `br.shut` are what world.js goes by, and `setGaps` makes the gap water. With friends each screen runs its own. Seen headless; not felt or heard by Finn.
- **More ways through the country: new trails, short cuts, worn paths** (Finn, 2026-12-28: "the maps still could use a little more detail and world building, more trails, desire paths, etc", "just make the world richer with more to do"). `src/ways.js`, `src/wayspots/<map>.js` (each island loads only its own), `src/wayMesh.js`, on all 17 islands. The names, the pay and how many are Claude's; none of it is ridden by Finn yet.
  - *New trails* (119, 35 mi): dirt, 9.8 ft wide, linked bends with a bank round each, rollers or a table where they run straight, through ground that had nothing. Trails like any other (`world.PATHS`, `newer: true`, a sprint each). Cut by `carveRock` with `surface: 'dirt'`: a built bank that the woods come close behind, where Redrock's rock sweeps on up. Riders don't go on them: their graph is made before.
  - *Short cuts* (308): the narrow worn line where people would long since have cut the corner. On no map and with no sign; come out of the far end of one (on a bike, a horse or foot) and it is yours: 5 caps, its painted board goes up at both ends, it is on the full map; every one on an island pays 55. `state.ways`, the rider's own. They go round the trees and are never over about 1 in 4.
  - *Worn paths* (325): from the nearest trail to a landmark, a camp, a boat, a rope swing, a view that nobody had made a path to. No name, nothing to find.
  - Laid last of all (`layOut`, `layWays`, after the hobby towns), with no dice. Nothing placed moves and the ground under every find stays as it was (`keep` in `carveRock`); trees on a trail's own tread go (2 to 9% of an island's).
  - Found by `MAP=x node tools/wayspots.mjs` (a minute or so), named by hand, tried by `tools/waysride.mjs`; check.mjs rides them all both ways. **Never find an island's again without need:** a cut that moves is a new one to whoever had found it. `tools/waykeep.mjs` holds what a story needs left alone.
  - Not on Square Taper: no new trails there, only short cuts, for its streets are real ones.
  - In Story mode too on every island but Homespoke (`IN_STORY`), and so are those islands' footpaths. Not in the told stories, whose ground is their own.
- **Busy pockets on the story's islands, which keep their size** (Finn, 2026-12-28: "everything feels a little big and spaced out. more variety in that with the map"; of the choices given, Finn picked "Keep sizes, build pockets"). A pocket is several things to do seconds apart, with a real open stretch left before the next. Which things and where are Claude's; none is played by Finn yet.
  - *Little Ringham*: lanterns down from Shore Road to a hot pool on the beach east of town (60, 276), by the stone bridge. Nothing was added past the drawbridge: ask whoever has Story mode first.
  - *Wrenchberg*: a hot pool (122, -226) by the lake, near the swing and the bells. The disc golf's ground west of there is left alone.
  - *High Flange*: the shore under Skip Tooth was 6000 ft with nothing beside it. Slack Tide (1050 ft of trail), a hot pool with kites a path away along the water, and paper boats, near The Sound's rope swing.
  - *Old Chainstay* (Finn: "Feels like it's lacking"): Window Ledge, a shelf 710 ft long that drops 110 ft across the Palisades cliff, from the end of Barn Burner to Talus Traverse, so the chairlift there has a lap; a swing and kites at its top, bells below; a music mill and paper boats by a covered bridge; a hot pool by the quarry.
  - *The Big Ring*: a swing and kites on the west headland; a hot pool and bells by Kasumi Lake.
  - Homespoke is dense already and got none.
  - The hot pool and the bench can be sat in (`SIT` in homeCountry.js). `smallPlay.js` plays only the first of each kind on an island, so a second swing there does nothing.
  - Finding more: `POCKETS="x,z;..."` or, for a line drawn by hand, `VIA="x,z;x,z,height|..."` with `CUTS=0` to `tools/wayspots.mjs`. A line drawn by hand once ran 5 ft from a lift tower: check.mjs now asks for 10. `tools/outspots.mjs` looks at the land with the ways laid, for a trail's bank reaches well past its tread (three places stood in one); `NEAR=x,z,r` gives more spots round one place.
- **A swing, kites, bells and paper boats on Little Ringham and Wrenchberg** (Finn, the same day). Homespoke's small places (docs/cozy.md) put on two islands made without any: `src/outPlaces.js`, spots found by `tools/outspots.mjs` and picked by hand. The bells run beside Shore Road and Lake Loop. A trail made of several pieces with one name needs `at: [x, z]` in a `bellFence`, or the bells go to its first piece, wherever that is (they stood in the sea once). They, the swing, kites, mill, boat step and hot pools are only drawn within 520 to 1380 ft (`far` in ownBuildings.js): on Little Ringham eight views took 23 more draw calls on average before that (466, was 443), and 410 with it, on a newer main.
- **A trail of your own** (Finn, 2026-12-28, of the drawn page: "keep going, your ideas here are all the right ones"). `src/ownTrail.js` (rules), `src/ownTrailMesh.js` (looks).
  - *Spade* (8 caps, the workshops): "Dig a kicker" in the bag, ahead of you the way you face. Three sizes, three of them an island; each is a flagged jump's shape in `world.OWN_JUMPS`, which `height()` adds, so everybody rides it. A dirt skin over it shows where it is. Stand by it to fill it in: the ground goes back as it was.
    check.mjs digs and rides them on every map: about 0.55 s in the air off the small one at 13 mph, 0.75 off the middling one at 17, 0.9 off the big one at 20. `noKicker` says why not (steep, uphill, rock, road, a building, a jump near).
    Where the ground is kept level (a station's yard) a kicker would be flattened: refused since 2026-12-29 (`noKicker`), it used to take the digging and leave nothing.
  - *Sign* ("Sign and paint", 4 caps, the store): 22 letters of your own, six an island, up and down as you like; the board comes back.
  - *Loppers* (7 caps): up to 14 branches an island hang into the dirt trails and brush you as you go by (they never stop or slow you). Seven strokes cuts one back for good; it is trail work like the rest and pays through `quest()`. Only offered once you own the loppers. No dice. They are laid last of all (`layLimbs`), since the trails’ own lines move as they are opened out: laid as the file loaded, some hung inside a tree beside the trail (six islands, found by the check).
  - Kept in the map's `state.trail` (`mine`, `signs`, `lopped`). Friends neither see your sign nor ride your kicker yet: on a friend's screen you jump off flat ground.
  - Guesses: every size, price and number of strokes. Seen headless; not felt by Finn. Not tried: a pad or a phone for the sign's words.
- **Ways with something built across them (2026-12-29).** Found by the audit of all the islands (Finn: "also full audit of the quality of all 17 or so islands"), not reported by Finn; clearing them was the coordinator's pick. A bot rode the named ways; most of where it stopped were `DEADFALL` trees, which are meant to be sawn. These were not:
  - Tallstem: the railway's log tunnel lay along Bald Hills Road and Prairie Creek Trail at 403,20. The line now bends south, over Main Street once, into the hill at 393,-35 (stations.md, `LINES`).
  - Square Taper: the City's fences over Holyoke, Plympton and South Streets, and two river bridges' ends over the paths there (square-taper.md).
  - Spindle Creek: Coon Prairie Road and Oxbow Trail ran into the sides of two truss bridges. `openTrusses` in world.js starts a truss's side past a way that crosses the end of its deck (within 5 m of the end, ground within 1 m of the deck all along the opening, `br.sides`); `blocked` and main.js's drawing both read it. The bridge's own road never counts.
  - Homespoke: a boulder in the middle of Birch Way at 280,-30 is now beside it, at 286,-33.
  - `check.mjs` ("ways that were blocked") rides each both ways, last of the laying, since the openings are made in `layFootbridges`. Add a spot there when one is found.
  - Nothing placed moved but these and a few plants and rocks beside them (hashed on all 17 maps). Not ridden by Finn. Wrenchberg, Old Chainstay and High Flange were left to the threads redrawing them.

## Nothing left behind under a bridge

- Finn, 2026-12-29, of Spill Street: "it seems like stuff was built on top of it, and the world was bent, and then certain old things stayed". A path is painted along all of its line, so below every high bridge its tread also ran down the rock and into the water.
- `tidyLand()` (`src/boardwalks.js`), laid last, on every map since the same day: it goes along each way as it is ridden, and where what carries it is over 1.1 m above the ground the tread below goes (`untread` in `src/world.js`). Up on the deck it is still what it was, for whoever's feet are that high. A way that treads the ground there keeps its own, so a trail under a bridge stays. Worst was The Big Ring's new land: 3,079 m of tread under its bridges, 76 m now, at their ends. On The Big Ring the cliff that stands beside a deck, over 2.2 m above it, is no road either.
- The ground is drawn from two things, the surface at a point and how far off the nearest line it is (`gapsAt` in `src/main.js`): both ask `untrod`. Fixing one alone changes nothing you can see.
- It also takes out trees on the steepest rock, on the islands whose land was redrawn (`SHEER`): over 52 degrees on Old Chainstay (3,055) and Wrenchberg (311), over 58 on High Flange (858) and The Big Ring (about 4,700). The angles are guesses by eye. Looking at every tree is most of what it costs: 0.1 s to load on a small island, 2.2 s on The Big Ring on a slow cloud machine.
- And boulders left hanging (Finn, 2027-01-02: "make sure it's not hanging off an edge or overlapping anything"): on every island a rock goes, from the drawing and from what you ride into (`dropRocks` in `src/world.js`), where the ground at its edge falls away by more than it is deep and steeper than about 55 degrees (`hangs`), or where a house was built over it. About 850 went: 434 of 6,540 on The Big Ring, 266 in Monte Cassetta's quarry, 31 on Old Chainstay, under 25 anywhere else. The angle is by eye. Nothing else is moved by it, for it is done when all is laid.
- A deck nothing in `deckNear` knows (High Flange's road viaducts, `setRoads`) is not looked at: no trail there runs over one of its own. `check.mjs` tests all of this.

## One road where there were two

- Finn, 2026-12-29, riding Wrenchberg: "middle island in the gondola access point ... a few roads and trails that are just like intersecting in weird ways. There might just be one thing written over another"; north of the old town "the paved road and the old road seem to be going over each other. I think I want a general audit for roads that have been added and then go over other roads. Kind of charming though".
- `src/oneroad.js`, laid first of what `layTopRoads` lays. Two kinds of mending: `BENDS` (a way drawn again round what stood in it) and `SHARES` (a trail that lay half on a road joins its tread, shares it, and leaves again, by `relay` in `relaid.js`). A way keeps as many points as it had; nothing to find moved on any map (hashed, boxes and all). What lay in a new line (some rocks, roots, six old logs, seventeen trees) is out.
- **Wrenchberg.** Last Chair Road, paved later, wove over Lake Loop five times; the loop now keeps beside it and crosses once. On the middle island's top Corkscrew, Big Easy, Straight Shot, Easy Up and Island Yard ran through each other and past the gondola: one ring goes round the station, and each leaves it at its own spot.
- **Everywhere else**: all 17 maps searched for stretches where one way's edge lies inside another's for longer than a crossing takes. 40 mended on 11 islands, Spindle Creek and Clearanceville most (Clearanceville's are replaced since 2027-01-01 by the whole network drawn again: old-line.md). Homespoke, Dropout, Square Taper and the Fells had next to none.
- **Left, because they are the charm or do a job:** short overlaps, crossings, jumps, banked corners, bridges, The Big Ring's hairpins (descents.md), High Flange's ramps on and off its roads.
- **Two bridges, one across the other (2026-12-30).** Finn, of Old Chainstay's canal: "these birdges overlap". Bow Street ran down the bank on a brick bridge of its own and into the side of Ferrule Street's, up to 2 ft lower. It crossed no water. It isn't built now (`UNBUILT` in `src/oneroad.js`, asked by `layBoards`), and Bow Street is a road over the grass to Ferrule Street, just before its bridge.
  It stays in the map's own data: moving a way there rolls every find on the island again. The same search on all 17 islands found no other pair; `check.mjs` looks on every map.
- A bot rode every named trail both ways before and after: none got worse. Not ridden by Finn. How long a shared stretch may be before it feels like one trail lost is a guess (the longest is some 600 ft).

## Roads and trails that don't get along

- Finn, 2026-12-30, playing The Big Ring: "There's a lot of instances of the map having a change and a road or a trail overlapping another older one, and just sort of having it all be messed up, like down like near Alm Hut or Alm Halt ... There's that hairpin road, and there's also some trails, and they just like don't get along." Read as every island; Alm Halt first.
- **What the first pass above got wrong.** It moved the lines and left the ground shaped for the old ones: a trail ran across the shelf cut for where it used to be. It also left alone whatever crossed twice, folded over itself or met at a sharp slant. And eleven timed sprints stayed on the old line, up to 30 ft beside their trail.
- **Now, whenever a way moves (`layWays` in `src/oneroad.js`):** its ground is cut again and brought level with what it crosses (`benchAgain`), the old tread is painted over with what lay round it (`paintTouched`), leveled stretches move on to their road (`fitLeveled`), and mud holes, sprints (par by the new length) and bends flagged for a berm go along. The ground keeps its height at the ends of footbridges and round footpath steps (`PINS`). `MOVED` lists what moved, and `check.mjs` lets nothing else.
- **The third list, `AGAINS`:** some 160 moves on 13 islands, found by a solver and then looked at from above, one by one, the worst drawn by hand. In order: each is laid on what the last one left. The number after the points of a bend is the steepest it may climb, no more than 3 points over what it was: without it, rounded hairpins went from 8% to 28%.
  - The Big Ring: Alm Road's two hairpins are round, with no trail across them and Kaiserschmarrn sharing one; Rimrock Road and The Big Ring are one road where they lay on each other; Whaleback goes round Tea Garden Trail's hook with it; Stairsteps keeps west of Fog Ridge Fire Road.
  - Old Chainstay's Quarry, River and Tower Roads, Paradise Valley's Westside Road and Spindle Creek's County Road NN (drawn again since, below) no longer cross themselves; High Flange's Cross Thread is off Long Spoke Road.
- **To look for them:** `MAP=fourwinds node tools/tangles.mjs`. `check.mjs` runs the same search against a count for each island, so a new road over an old trail fails it. From some 270 places to about 75, and some 45 more where a trail only tips where it meets a road's bank (fewer since No Hurry's islands were drawn again, below).
- **Left on purpose:** crossings that are jumps or banked corners (Canyon Road and Arroyo, Edelweiss and Höhenweg, Paddy Walls, Paradise Valley's jump lines), Rimrock Road's turning loop, boardwalks over trails on Wrenchberg, all of Square Taper (real city streets).
- Nothing to find moved (every list world.js and venues.js export, before and after, on all 17 maps). A bot rode every named trail both ways before and after: nothing newly blocked. A new line has to keep off stairs too (Spine Road ran into the foot of Spine Steps). Not ridden by Finn.

## No Hurry's islands drawn again (2027-01-01)

- Finn: "just like full audit out on all the islands for that story and make sure they're all good and sorted and, you know, like overlap trails are fixed and things are just sort of lovely and nice there." That story is No Hurry. Clearanceville had been drawn again the day before (old-line.md) and was left alone.
- **The audit.** The router that made these maps laid every way for itself, so they wove over each other. Every place where two ways cross, on the finished land, before and after: Spindle Creek 177 to 37, Monte Cassetta 76 to 31, Tallstem 114 to 26, Loch Ring 107 to 33. Places `tools/tangles.mjs` calls bad: 14, 12, 13 and 15 down to 6, 4, 11 and 4; `check.mjs` allows no more.
- **The rule:** one way has one job and its own ground. Two that ran together for a while are beside each other now, or meet once at a clean junction. What is left is a four-way, a footpath over a road, or a bridge.
- **Where it is.** `src/redrawn/driftless.js`, `strade.js`, `redwood.js` and `highland.js`, laid LAST in `src/oneroad.js`, after every bend and share above, each stretch with as many points as it had. So nothing to find, no shop, box, sight or story place moved (every list world.js and venues.js export was hashed, with No Hurry and without; only the ways and what lies on them changed: mud, rocks, roots, logs, banks, trees cleared). The maps' own files are never made again: that would roll every find anew.
  No named trail was taken out, so nothing was needed in `GONE`. Jumps, rollers, skinnies and fallen trees are still on their trails: the new lines are held to them.
- **Ends that hung loose** were carried on to the new lines: short cuts and spurs in `src/wayspots/`, six footpaths in `src/hikespots.js`. Damp Matches now runs on past The Crab Pots to Bald Hills Road.
- **Mended on the way:** Timber Coulee Road had the end of a log bridge lying in it; Strada del Lago ran under the trestle bridge twice and into its legs; Bagnaia crossed its bridge and came straight back.
- **Steeper than before, for a few yards:** Loch Ring's Coast Road by (178, 711), 27% against 21; Spindle Creek's Bluff Trail, 43% against 29; Tallstem's Bluff Road, 26% against 20.
- **Creeks are deep slots at their heads** on these maps (up to 55 ft beside a road on Spindle Creek, more in Tallstem's canyons). Look for the water, not only the land, before moving a way near one.
- A bot rode every named trail both ways on both lands: nothing newly blocked, nine places mended. Looked at from the air and at the story's stops. Not ridden by Finn, and where each way goes is Claude's.
