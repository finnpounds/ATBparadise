# AltBike

An open-world game about alt-cycling: ride a 90s mountain bike or gravel bike round an
archipelago of made-up islands (one of them the real Middlesex Fells made an island), find parts hidden in the woods, tune them up, and build bikes from real
frames and components. 3D, low-poly, runs in the browser. Finn's hobby project.

This file is loaded into every session, so it holds only what every change needs. What was decided about each subject, with Finn's own words, is in `docs/`.

## Run, check, test

- **Run:** the preview server `altbike` (in `Code Projects/.claude/launch.json`, port 5183). It must
  use `/opt/homebrew/bin/python3.13`; macOS blocks the Xcode python from reading Documents.
  There is no build step and no `node_modules`: Three.js is two files in `vendor/`.
- **Online:** `https://finnpounds.github.io/ATBparadise/` (the path is case-sensitive). `.github/workflows/pages.yml` publishes it on every push to
  `main`, after `node check.mjs` passes. Only `index.html`, `privacy.html`, `terms.html`, `src/`, `vendor/` and `sounds/` go up, so keep every path
  the game loads relative and inside those.
- **Check:** `node check.mjs` in this folder. It rides the physics without a browser and checks
  the map, collisions, every part on every frame, and each riding move, on every map there is to ride (Four Winds, then
  each other map in its own process; `MAP=paradise node check.mjs` checks one). Run it after any change to
  `world.js`, `physics.js`, `catalogue.js` or `tune.js`, and add a line when you add a mechanic.
- **Test in the browser at `http://localhost:5183/?test`** (`?test&map=paradise` for Paradise Valley: with no map picked it opens Four Winds, or Starling Island in a browser with no save at all; `?test&map=tutorial` for that). Anything after `?` uses a separate
  save, so Finn's real save (`localStorage['altbike.save']`) is never touched. Use a second tab,
  not the one he is playing in. Send key events to `document.body`. One script call may run 45 s.
- Finn's real controller also drives a background test tab. Before a test, set `navigator.getGamepads`
  to return nothing (or a fake pad), close the settings screen if it opened, and move the bike to open trail.
- The browser can serve a stale copy of a file that had not changed for a long time (it happened with
  `catalogue.js`: "does not provide an export"). Re-fetch the changed files with `fetch(url, { cache: 'reload' })`, then reload. Out on the web the page does this by itself, once a minute at most (`stale`, `afresh` in index.html).
- Sound cannot be checked by ear from here: measure `window.sound.level()` and say so.

## Before you change something

1. `node tools/notes.mjs physics.js` (a file, or a word such as `berm`) lists every entry about it, newest first. Read those, and the subject's file if it is a real piece of work.
2. Where two entries differ, the one with the later date wins. "Above" and "below" in an entry may mean one that is now in another file: search its title.
3. When you are done, put what you decided in the subject's file in `docs/`: Finn's words and the date, what it does now, what must not be broken, what is a guess or not yet felt by him.
   If it changes an older entry, correct that entry; don't leave the old numbers standing. A new source file gets a row in `docs/files.md`.
   These files are public with the rest of the repository; what is private, and how Finn likes to work, belongs in the project's memory.
   Only a rule that every session needs goes in this file. `node tools/notes.mjs` checks all this, and `check.mjs` runs it.

## The notes

| Notes | What is in it |
|---|---|
| [files](docs/files.md) | Every source file and tool, a row each |
| [riding](docs/riding.md) | Handling, power, brakes, skids, berms as ridden, rocks, logs, wind, carrying, the standard rider and the strength sliders. |
| [tricks](docs/tricks.md) | Manuals, whips, spins, fakie, stalls, flips, learning tricks, ragdoll crashes. |
| [controls](docs/controls.md) | Controller, keyboard, touch and phone; the action button; rumble and triggers; getting unstuck. |
| [screens](docs/screens.md) | Objective line, cards, subtitles, minimap and full map, mission book, pause menu, first ride, parts screen and bag, units. |
| [archipelago](docs/archipelago.md) | Which maps there are, names, how they join up, one bike on all. |
| [islands](docs/islands.md) | What a new map needs; how Homespoke was made and what is on it. |
| [other-islands](docs/other-islands.md) | The same for every other map but Four Winds. |
| [square-taper](docs/square-taper.md) | The real Harvard Square's island: where its shapes come from, how it is drawn. |
| [dropout](docs/dropout.md) | The skate island: skateparks, ditch, paved downhills, ski runs, how exact shapes are laid on the land. |
| [earth-turn](docs/earth-turn.md) | The kendama mode. |
| [high-flange](docs/high-flange.md) | The hub island: its hill, the railway on arches, the nine drawn holes, ground for cutscenes. |
| [plateaus](docs/plateaus.md) | High Flange's sea plateau, lakes, pads and their roads; roads written corner by corner, and how steep. |
| [crews](docs/crews.md) | High Flange's crews: the lamps that slow the 4:10, how a crew is made, the first one (longboards, five missions). |
| [hobby-towns](docs/hobby-towns.md) | Kendama, board, disc towns. |
| [slack-line](docs/slack-line.md) | Old Chainstay's fishing town. |
| [half-step](docs/half-step.md) | Old Chainstay's square. |
| [homespoke-desert](docs/homespoke-desert.md) | The Slabs on Homespoke: linked banks, dry lake, mesa, rain hollows. |
| [four-winds](docs/four-winds.md) | The flagship map: its country, railway, station yards, towns, sights, what fills it, dares. |
| [trails](docs/trails.md) | Benching, width and corners, bike parks, pump tracks, flow zones, sprints, trail work, bridges, platforms, trees near buildings. |
| [lifts](docs/lifts.md) | Chairlifts, gondolas, T-bars. |
| [flying](docs/flying.md) | Hang glider, helicopter, paraglider. |
| [skiing](docs/skiing.md) | Skis in winter: how they ride, the runs beside the lifts, lifts on skis, sliding the game's rails, `?ski`. |
| [ski-town](docs/ski-town.md) | Last Chair, the ski town on Wrenchberg. |
| [modern](docs/modern.md) | Concrete, glass, turf. |
| [hikes](docs/hikes.md) | Footpaths, stairs, lookouts, slides. |
| [stations](docs/stations.md) | Railways. |
| [light-rooms](docs/light-rooms.md) | Light rooms, vaults. |
| [horses](docs/horses.md) | Riding them, where only they get up. |
| [old-line](docs/old-line.md) | Old railway; things left. |
| [railbike](docs/railbike.md) | The rail bike on Homespoke, its railway and quarry, and the echo (which the game never explains). |
| [weather-adventures](docs/weather-adventures.md) | Homespoke's low tide road, frozen lake, snow day, fireflies, morning cloud. |
| [cozy](docs/cozy.md) | Homespoke's sauna, balloon, market, rain bar, leaf piles, movie, Domino Street. |
| [gardens](docs/gardens.md) | Gardens. |
| [parts](docs/parts.md) | Frames and all parts, colours, framebuilding, paint: the rules and the catalogue. |
| [makers](docs/makers.md), [frames](docs/world-frames.md) | Bike makers. |
| [bike-looks](docs/bike-looks.md) | How bikes and parts look. |
| [garage-shops](docs/garage-shops.md) | Workshops, shelves, parts runs, complete bikes, stand and frame pile, frame papers, sharing. |
| [trade](docs/trade.md), [bounties](docs/bounties.md) | Shops, jobs. |
| [finds-bags](docs/finds-bags.md) | Stashes, drops, the ruler, racks and bags, what you carry, mail home, unlimited inventory. |
| [awards-passport](docs/awards-passport.md) | What keeps count of what you do, and what it pays. |
| [on-foot](docs/on-foot.md) | Walking, first person, using places on foot, towers, teleport disc, the first off-the-bike games. |
| [shooting](docs/shooting.md) | Slingshots, BB guns, clubs, skeet, archery, paintball, disc shops, the lone holes and stands in the woods, gear. |
| [golf](docs/golf.md) | How discs fly and land, throwing, the mini golf ball and courses, the dominoes table. |
| [kendama](docs/kendama.md) | States, grips, swaps, juggles, stalls; riders filming each other. The basics are in on-foot.md, "Off the bike". The glowcap mushroom. |
| [water](docs/water.md) | Fishing, canoes, the Oru, sailboats, rope swings, pond life, shop dog, ambient sound. |
| [drinks-smokes](docs/drinks-smokes.md) | Kinds, effects, rolling, sitting down with one, and how they are held and drawn. |
| [nights](docs/nights.md) | Camping, inns, sleeping, firelight, cooking. |
| [routines](docs/routines.md) | The rounds people make in a day. |
| [people](docs/people.md) | Riders, breakdowns, hangouts and the bar, seshing, favours, group rides, the weekend, how people move. |
| [rider-photos](docs/rider-photos.md) | What the rider wears; photo mode, replay, cameras. |
| [weather-seasons](docs/weather-seasons.md) | Day and night, rain and puddles, climates, months, snow, winter crews. |
| [art](docs/art.md) | Sculptures. |
| [scenery](docs/scenery.md) | Sky, clouds, far views, water, trees, plants, view distance, the headlamp. |
| [wildlife](docs/wildlife.md) | Songbirds, birding, horses, cows, wildflowers. Legends: awards-passport.md; frogs, turtles: water.md. |
| [speed](docs/speed.md) | Draw calls, triangles, what was measured, new props. |
| [sound](docs/sound.md) | How sounds are made, how loud. |
| [music](docs/music.md) | The little tunes: when they play, how one is written. |
| [skill-tree](docs/skill-tree.md) | The apple tree in the yard: its 64 skills, lessons, teachers, where each is taught. |
| [story](docs/story.md) | Chapters, cutscenes, loot, what opens when, Dana's bench. |
| [moments](docs/moments.md) | Scenes you play in the repairs' story when something is mended, the cups in the shed. |
| [rides](docs/rides.md) | Steps in the repairs' story that are done by riding: chasing, following, carrying level. |
| [keys](docs/keys.md) | The Seven Keys: the outer islands' chapters in the repairs' story, and how to add one. |
| [four-ten](docs/four-ten.md) | The 4:10: the suitcase that joins the stories; a told story's chapter from your own game. |
| [second](docs/second.md) | Second Best Day Ever, the other story: how its chapters are built, added to and tested. |
| [second-played](docs/second-played.md) | Finn playing it. |
| [owners](docs/owners.md) | Seven Owners, one bike from 1974 to now: its chapters, what they must agree on, its scratches. |
| [study](docs/study.md) | Independent Study, the Harvard student's year: chapters, rules for its words. |
| [water-story](docs/water-story.md) | Standing Water, the story in the reflections: how a puddle is made. |
| [story-mode](docs/story-mode.md), [arc](docs/story-arc.md), [first bike](docs/first-bike.md) | Story mode: chapters, side quests, talk. |
| [story-islands](docs/story-islands.md) | Past April. |
| [story-water](docs/story-water.md) | Its puddles. Read before any water scene. |
| [train](docs/train.md) | The 8:15, where the morning train is a horse: rules, chapters, riding the rails. |
| [night-train](docs/night-train.md) | A train to live aboard, Explore. |
| [saves-friends](docs/saves-friends.md) | Cloud saves, the main menu and three saves, rides and games with friends. |
| [longboard](docs/longboard.md) | Downhill longboarding (`?board`): the board's physics, slides, the hill. |
| [board-parts](docs/board-parts.md) | Board parts to buy, what each does. |
| [board-rider](docs/board-rider.md) | The longboard rider's body from real clips. |

## Where things are

`src/world.js` is the land as data and maths, `src/physics.js` the bike, `src/catalogue.js` and `src/tune.js` the parts and how a build rides, `src/bikeMesh.js` and `src/partMesh.js` how they look,
`src/main.js` the game loop, input and HUD, `src/activities.js` everything off the bike, `src/workshop.js` the parts screen, `src/story.js` and `src/repairs.js` the story, `src/maps.js` the list of maps.
Rules with no drawing are kept in files of their own so `check.mjs` can run them; what draws them is beside them (`boats.js`, `boating.js`).
A map's own file (`src/paradise.js` and the rest) is written by its `tools/build_*.mjs`: change the tool, never the file.

## Rules that hold everywhere

- 3D low-poly in the browser; no physics engine; no build step. Real brand and part names, as text only, no logos.
- **Nothing already placed may move.** Stashes, caps, venues and saves hang on the order dice are rolled in. New things go last, with dice of their own or none; new parts and clothes are `late: true`;
  saves count by position, so add to the end of `WORKSHOPS`, `MAPS` and the like and never take a line out. Prove it by hashing what world.js and venues.js export before and after, on every map.
- What is laid on the finished land is laid in one order, the `lay...` calls near the top of `src/main.js`. `check.mjs` makes the same calls: keep the two alike.
- Heavy loops in world.js and venues.js belong inside a function (docs/four-winds.md says why: loading is far slower otherwise).
- Anything built that people or bikes stand on needs a line in `floors.js`; anything built near trees needs its box in `clearance.js`.
- A new field in the save that goes with the rider, not the map, goes in `RIDER` in `src/saves.js`.
- How riding feels is changed in `physics.js`, `riding.js`, `ridehands.js` (and `feel.js`, `strength.js`), never in `main.js` or a story: Explore and all the stories then ride the same (docs/riding.md, "One riding").
- Explore is open (docs/archipelago.md): what the long story breaks or locks is only with it on.
- Shown names of islands come from `MAPS[id].name`. For anything that lists or counts maps use `OPEN`, not `MAPS`.
- Everything shown or said is imperial, through `src/units.js`; the code and these notes are metric. Bike part sizes stay as sold (31.8 mm, 700c).
- Buttons in hints are written with their PlayStation names (`pad.js` turns them into Xbox ones). Somebody speaking is a subtitle; the card at the top is for news.
- What a quest pays goes through `quest()` in `src/pay.js`.
- Frame rate is crucial (Finn, 2026-12-20). Props that never move go through `bakeFlat` or `still`; measure draw calls. No light shafts.
- Take facts from makers' pages, never data from backsweep.com, and no art, sound or names from Tiki Golf. Say in a comment which numbers are guesses.
- Finn likes lumpy, varied trails and more extreme terrain, "within reason". He judges feel himself:
  report numbers, and say what you could not feel or hear.

- In the ride footage, clip 082 is a kendama being played: its clicks are not bike sounds. Check what is on screen before cutting a sample.
- Samples in `sounds/` come from Finn's ride footage and were picked to hold no voices. Finn cleared them
  for publishing on 2026-12-16 ("Sound samples are totally fine. This can be public."). New samples cut
  from footage with other people in it still need his OK before they are pushed.
- `AutoEdit/` is another project. Read its footage; never write there.
- This folder is its own git repository, public on GitHub as `finnpounds/ATBparadise` (remote `origin`, since 2026-12-16).
  Commit and push only when Finn asks, and only your own files by path. Everything pushed is public.
  Project threads have his standing word since 2026-12-21 ("just merge and deploy everything as it goes"): merge your own pull request once `node check.mjs` passes.
- `tools/cache/` is ignored by git: it holds downloads the map tool can fetch again.

## Not built yet

A deeper parts stage (Finn, 2026-12-16: "might be fun in the future... but right now, the simplicity of it
is pretty fun"; drivetrain and brake-lever compatibility, wheels and cables came 2026-12-17): more of the bike drawn
and choosable: lugged frames, cantilever hangers, front hubs. Not now.
Falling off without the ragdoll setting (Finn, 2026-12-16: "eventually the guy should be able to fall, but for now it's fine that he can't"),
flats and tubes, jobs other than deliveries (find-a-part requests, rumours),
more of the Fells, menus that work from the controller.
