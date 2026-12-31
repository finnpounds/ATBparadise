# The archipelago

Which maps there are, their names, how islands join up, one bike on every map.

- **Explore, open** (Finn, 2026-12-28: "I know there's a story right now but it should probably just be full archipelago access with honed in UI and you can do all the skills and there are side quests on the islands, maybe the passport style thing could be good. all lifts running and everything. focus on best islands"). Where an older entry says what Explore is, this wins. The plot is Story mode's.
  - Every game in Explore opens with every island open, the rail pass, every lift, line and bridge running, every shop's parts on its shelves, and everybody the repairs would have moved standing where they went, with their favor to ask. `openUp` in repairs.js does it at each load: `state.roam`, and a `state.work` in which all is done, so what asks `fixed()` needed no change. `story(s)` (loot.js) is false.
  - **The long story is put by, not lost.** Its true work is in `state.workWas` (and the pass as it was in `passWas`); Settings, "The long story in Explore" (`settings.longStory`), calls `closeUp`, which puts it back exactly as it was left, and favors done meanwhile stay done. A new game's story starts at its start. Ask `mended(s)` what is truly mended, never `work.done`. A game from before is told once, on a card (`settings.openTold`).
  - In a test the address needs `&long` (or `&chapter=`) for the repairs: `?test&map=wheelhouse&long`.
  - The passport is the way round (awards-passport.md); the gold line under it is the next stamp on this island, or the next of the best islands from the station. The book's first tab is Quests (`openTabs` in jobs.js): racing now, passport, side quests, locals. High Flange's crews can be met.
  - `BEST` in isles.js is the order islands are put forward in (passport pages, station card, Settings' Map): The Big Ring, Wrenchberg, High Flange, Homespoke, Little Ringham, Dropout. They have the most to do and the most work in them; the choice is Claude's, not judged by Finn. The rest follow, as open. None is taken away.
  - Not to be broken: `check.mjs`, "Explore, open", on every map: nothing stands still, every asker has a place, the story comes back identical. Seen headless; not played by Finn.
- **Story mode's chart** (Finn, 2026-12-29: "in the story you should only see the basic archipelago of the five islands in the zoomed out map"). The same chart, corner picture and buttons, with only the islands Story mode's trains stop at (`FIVE` in chart.js), closer in (`STORY_SHEET`), the others painted out of the picture in the browser.
  To look at: names, how far, where you are. Nothing flies, since the story goes by train, and the line about getting off an island stays Explore's. Where Story mode is on an island that isn't one of them there is no chart, and nothing says so. A new stop on its trains goes in `FIVE`; check.mjs compares the two. Looking without flying is Claude's reading.
- **Getting to the chart** (Finn, 2026-12-29, on Loch Ring: "I literally can't get off. I mean, I just don't know where the helicopter is"; then, having found it: "Oh, you can just click the map in the big map. ... That makes perfect sense. Doesn't need train stations then. That's super chill."). It was only behind zooming out past the whole island.
  Now the full map has all the islands, small, in its bottom right corner (`drawSmall` in bigmap.js; the left one while you are under it): press it, or L3 (E on the keys, "Every island" along the foot) from any zoom, and again to come back. L2 at the widest still goes there. Explore, and Story mode with its own five islands (above).
  One line says so while you ride, until you have been there, twice at most (`isles` in howto.js; unlike the others it is for old saves too). `openChart()` in main.js opens it from anywhere. The flight never asks whether you have the helicopter: nobody can be stranded.
  New stations, boats and ridden crossings between the islands were drawn on the chart and are **not** to be built. The corner, the button and the words are Claude's, not yet felt by Finn on a controller.
- The chart (Finn, 2026-12-28: "construct the little archipelago in a bigger map too, all the islands. they're not all in a row ... give me an idea of that for the giant explore world. that way different ends of
  each map lead to other maps well. and there is the helicopter for travel to wherever"; then "that's okay for explore, I like the lower right corner most, more graph variety"). Zoom out past the whole
  island on the full map and it is every island there is. Point at one for how far it is and what it is like; the first press picks it, a second flies there by helicopter, set down at that island's station.
  Zoom in, or press your own island, for its map again. Explore only: a story game and the told stories have no chart (their islands open as they go). A game with the long story switched on counts as a story game.
  Where each island lies is `LAY` in `src/chart.js` (km from The Big Ring), nowhere else; the other islands on the horizon stand the same way (`farland.js`), and `at` in isles.js says it in words, so
  change all three together. The told stories keep the horizon they had (`WAS` in farland.js).
  The picture (`chart.webp`, one for the corner, the chart and Story mode's five) was left behind when the islands were redrawn (Finn, 2026-12-30: "I think it's also showing the old map version of Old Chains Day"). Now check.mjs fails when more than one in twenty of an island's
  100 m squares have changed since it was drawn (`tools/chart/prints.json`), and `python3 tools/chart/chart.py` draws it again, all 17 islands, in about a minute (needs scipy). The one in twenty is Claude's guess.
  The arrangement is Claude's: uneven, with loners and close groups, after the lower right corner Finn liked. Tried headless with a mouse, a phone and a made-up controller; not played by Finn.
  Not built: the ends of each island that lead to its neighbours (28 crossings are drawn on the page Finn saw, eight of them run today, some to other islands than the page has them), and the puddles that change the season ("maybe a few puddle portals here and there").
- The original Fells is retired (Finn, 2026-12-22: "The original Fells map can get cut"): `retired: true` in `MAPS`. Its line stays there because a
  map's number in `MAPS` seeds what is placed on it, so never take one out. `OPEN` (maps.js) is the maps there are to ride: use it, not `MAPS`,
  for anything that lists or counts them. No menu, station, address (`?map=fells`) or friend's ride goes there; a save last on it opens on Four
  Winds and says so once. Its save (`altbike.save`) is kept and still exported, stamps already got there stay in the passport as a page of their own,
  and its two legends moved to Fells Island. `src/fells.js` stays for Fells Island's generator. `MAP=fells` still loads it in node, unchecked.
- The islands' names (Finn, 2026-12-22): Four Winds is The Big Ring, `ridgegap` Clearanceville, `bridges` Old Chainstay, `driftless` Spindle Creek, `highland` Loch Ring, `redwood` Tallstem,
  `volcano` Braze Peak, `strade` Monte Cassetta, `fattire` Pinch Flats; Paradise Valley and Fells Island kept theirs. Shown names only: map ids, files, saves, code comments and this document keep the old ones. A shown
  name is written once, `name` in `MAPS` (maps.js); any words a player reads say `${MAPS[id].name}`, never the name itself. Towns, trails and landmarks keep their names. "The four winds" lives on as what riders
  call The Big Ring's weather (`talk` in sesh.js), and in the Four Winds Tap, Frameworks and Paintball. The `name` and `credit` inside each generated map file are not shown.
- The world was first real Fells land with a made-up town (on the Sheepfold meadow), workshops and stashes.
  The OpenStreetMap credit must stay on screen, on Fells Island: one small line in the bottom right corner, under the
  minimap. The other maps show no text there (Finn, 2026-12-21: "tuck that away in the corner ... otherwise, I don't need that text").
- Four Winds is the map the game opens on (Finn, 2026-12-20: "make Four Winds the default map ... It's the flagship after all"):
  `MAP_ID` in maps.js, when no map was picked or asked for, in every browser (Finn, 2026-12-20: "again make four winds the default
  map"; a browser holding an old Fells save used to stay on the Fells). A map picked on the settings screen is kept; node (check.mjs,
  the tools) starts with it too. The made-up maps show no credit.
- The archipelago (Finn, 2026-12-21: Four Winds "should ultimately just like be an island", the other maps islands round it, "the train
  is good ... public transport", a starting island where a rail pass is earned; plan in the project's scope doc). `src/isles.js`: each map
  is an island (`ISLES`), reached by ferry or by train over a causeway (`crossingBy`: train only when both ends have a line). The
  station's card is "trains and ferries" to every other island; on Four Winds the ferries to Paradise and Covered Bridge also sail
  from the harbours at Driftwood and Shiosai Halts (`port`), and come back in there. Far stations (Finn, 2026-12-21: "rough outer islands with the far train stations that go to the other islands"; then "a way to get to each of the other islands off of the ... north, south, east, west areas in 4 winds ... a ferry or a helicopter or a train across the water"): every island has a `port` on its side of Four Winds, whose card lists its line as well as the station's: north, Alm Halt, Ridge and Gap by the mountain railway (`via: 'tunnel'`: through the Nordkette and out over a trestle); north-east, the Murmelsee Helipad, Highland Isle by helicopter (`via: 'heli'`; a far station that is no halt, `FAR_PADS` in isles.js, placed by world.js as `world.FAR` like the helipad, last and with no dice, drawn in main.js with a parked helicopter); east, Shiosai Halt, Covered Bridge by ferry; west, Driftwood Halt, Paradise by ferry; south, Hoodoo Halt, Starling and (south-west) Strade Bianche by the causeway train; north-west, the Steamboat Landing on Mango Cay's north shore, Driftless by sternwheeler (`via: 'steamer'`, a `FAR_PADS` entry of `kind: 'dock'`: a ticket booth and sign where you stand, and in main.js's `dock` a landing stage on piles out over the nearest water and a white sternwheeler moored at its head, looks only; check.mjs wants water within 40 m); far west, Long Wharf on Driftwood Cay's far shore, Fells Island by the harbour commuter ferry (`via: 'harbour'`, a dock with `boat: 'ferry'`: a blue and white catamaran with a bike rack astern). A port can serve more than one island: its card lists every island whose `port` it is. The only sea is west (round the Cays) and east (Shiosai Bay); west, Fog Cove Landing on the Headlands shore by Harbour Road, the Redwood Coast by a crab boat (`via: 'trawler'`, a dock with `boat: 'trawler'`: a dark green fishing boat with a wheelhouse, a boom and crab pots; the crossing goes out through a fog bank). The Headlands shore by Headlands Road is a 20 m bluff, no good for a dock: clearSpot needs under 2 m of fall over 14 m, so the only level mainland coast is by Harbour Road (about -1010, 460) and the Bald Knob Fire Road (-950, 430); the islands' loops have more, and Pine Beach's south end on Shiosai Bay is Pine Beach Pier, Volcano Isle's far station (`via: 'launch'`, a dock with `boat: 'launch'`: an open island launch under a red and white striped awning; the crossing shows the volcano smoking). Leaving Four Winds keeps where from (`sessionStorage 'altbike.back'`), so the way home lands you there (the town's station, or the far station); with no note, at the far station. index.html draws each crossing: the ferry, the train on its trestle, the railcar out of (or into) a tunnel portal, the helicopter over the sea, the sternwheeler with its paddle wheel turning, the commuter ferry past a lighthouse. Arriving says how you came (`offBy` in main.js), on any island. Leaving writes a ticket (`sessionStorage
  'altbike.train'`, JSON; an old bare map id still reads), and index.html draws the crossing as the loading screen: the sea, the
  island ahead, the boat or railcar moving with the bar (waves and bob on the compositor). The rail pass (`state.pass`, rider save) is
  asked for only on the starting island (`PASS_NEEDED`); anyone loading another island, or with 300 m ridden, has it. Still one island
  in memory at a time; nothing placed moved. Not built yet: the starting island, the world map, a sea round the older maps, a moving train.
  Starling Island (same day: "a little starting island with a tutorial ... once some little story tutorial missions are complete,
  you can just like get a pass to take the train ... to the main Four Winds island"): a browser with no save at all starts there
  (`first` in maps.js, kept as `altbike.map`). Its story (`ISLAND_STORY` in story.js) is Hal's first four steps, two stashes, a
  summit and a parcel, then the rail pass (a step's `then`) and a ride to the station; the station card says "Rail pass needed"
  until then. The island's story since (Finn, 2026-12-21: "it should be like a story of sorts, and you complete something that sort of
  introduces you to each task as you go around the island. Those missions should be prompted ... main quests, side quests"): 15 steps
  round the island, each showing one thing (a coffee from the corner store drunk off the bike, a cat, stashes and fitting what you find
  on the parts screen, Lookout Hill and its hut, a parcel, the hidden kiosk, hanging out with a rider), then
  the pass. Steps count what awards.js logs as done on the map (`act(id)` reads `state.done`), and the story keeps its step by id
  (`state.story.id`; saves from the first island list are moved by `ISLAND_WAS`). Side quests (`SIDE`, island only, `state.side`, map
  save): 17 (landing a fish is one since 2026-12-21, Finn: fishing "should not be main story quest related ... at least on the Starling Island";
  `story()` moves saves that were on it), each from someone there (Mo, Dana, Dot, Walt, Dee, Hal), opening once the story or another side quest gets past its
  `after`, one about every 12 s so each card is read, on the map's Missions tab (Side quests) and paid once. check.mjs plays both
  through on the island. Words name the controller's, the phone's or the keys' buttons (`B()`). Seen headless; not played by Finn.
  A save from before the islands gets the pass on load (`grantPass`: only while `pass` is unset), and so does loading any
  other island. The island: a harbour village, a gravel road round the shore, Lookout Hill, Fern and Heron Ponds, Ledge Point's
  slickrock, a practice jump line and pump track, four shacks. Finn (3:39 the same night): Four Winds is not to
  grow much; rough outer islands at its edges with far stations, the crossings as loading screens.
  Made small (Finn, 2026-12-21: "a little too big. Like, I wish everything was more compacted in ... just be able to do the quests and
  things quickly there and get on with it"): about 740 m across (it was 1.8 km), the main story 4.1 km of riding where it was 12.7, about
  21 minutes with the stops where it was 52 (`tools/storytime.mjs`: a learner at an easy effort; the stops are a guess). `PLACES.snug` (0.5
  here, `SNUG` in world.js, 1 on every other map) is a small map's share: gaps in metres between placed things times it, and counts through
  `many(n)`, in world.js, venues.js, camp.js, hangouts.js and riders.js's `groupRoute`; check.mjs's minimums follow. At 1 nothing changes
  (the other 11 maps hash the same). New placement code should use both. Stashes 79 (137), six plates, 30 pieces of litter, two campsites.
  `land` in maps.js says which drawing of a map this is: a save from an earlier one lets go of what it kept by place and keeps
  the story, side quests and the rider (`relaid` in saves.js); put it up by one whenever a map is redrawn. Seen headless; not ridden by Finn.
  The first morning (Finn, 2026-12-21: "the day should start in the morning ... a little after sunrise ... one of the first ones you should do
  should be like purchase a bike light or a headlamp ... then day night can be turned on"): a new game starts at 7:00, and on the island the
  clock waits at 7:45 (`MORNING`, `clockOn` in isles.js) until a light is on the bike or a headlamp on your head. The story's fifth step
  (`light`, after Hal's first four) is to buy one at the co-op and fit it; Hal then says night will come: sleep on your couch, camp, or
  ride on. It took the place of the step that had you fit a found part.
- One bike across every map (Finn, 2026-12-19: "the one bike across all 4 maps idea. The train station in each town is a great
  call"). The save is two parts (`saves.js`): the rider's (`altbike.rider`, fields in `RIDER`: bike, parts, garage, caps, kits,
  supplies, gear, records, build book, settings, clock, weather) and each map's own (stashes, workshops, sprints, story, people,
  parcels, which lost discs were picked up). The first load after this merged every old map save into one rider: parts at their
  best copy, caps and supplies summed, every garage's bikes, the bike from the most-ridden map. Every map has a train stop near
  town (`STATION` in venues.js; Ridge and Gap's is its old depot, `places.station`): Enter there offers the other three maps,
  and you get off at that map's stop. A test tab's train keeps `?test` and says the map in the address, not in `altbike.map`.

## The boats at the far landings (Finn, 2026-12-30)
Finn, with a picture of Pine Beach Pier: "unfinished boat here". Every piece of the four moored boats (`dock` in main.js: launch, ferry, crab boat, sternwheeler) was turned a quarter where it stood, so awnings, windows and wheelhouses hung crossways off the hull, in Explore and the stories alike. They lie along the hull now; the launch, ferry and crab boat have pointed bows (`bow`) and bikes with wheels on deck (`bikeOn`), and the launch and crab boat lie closer in (`off`), since the crab boat was half up the far bank at Fog Cove. Looks only: the landings, their stages and what they offer are where they were. Not yet seen by Finn.
