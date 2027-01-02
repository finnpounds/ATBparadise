# Time, weather and seasons

Day and night, rain and puddles, climates, months, snow, winter crews.

- Day and night (Finn, 2026-12-18: "night mode also with flashlight on the bike. You can get different bike lights and stuff.
  Make it like a toggle in settings that there's a day-night cycle"): a settings checkbox, off by default until 2026-12-21, on since (below); off, it is always just
  after noon and the lighting is exactly as before. On, a day takes 30 minutes, and its hours are not all as long (see How time goes by) (`state.clock`, hours, runs only while riding or
  playing); the sun rises in the east (+x), is south (+z) at noon, 54° up, and sets in the west; dusk turns the sky and clouds warm, night is
  moonlight, stars and a moon low in the north-west. `skyNow()` in main.js; the sun disc, moon, stars and clouds (Finn, 2026-12-18: "the
  moon and the sun in the sky and like pretty clouds") are drawn by `src/sky.js`, with the setting off too.
  `?night` starts at 22:00 with it on. Lights are a slot (`light`, under Accessories; sold where cockpit parts are; five lost in
  the woods per map, appended stashes with their own dice): bar, helmet or fork-crown dynamo mounts, lumens, beam width and tint.
  The beam is one shadow-casting SpotLight on the lens (`userData.beam` from bikeMesh), switched on only after dark; strength grows
  with lumens to the 0.45 power; a dynamo lights only while moving. `window.headlamp` for poking at it.
  Every workshop has a rack of two lights a restock (`lightRack` in economy.js; Finn, 2026-12-19: "most shops should sell lights ...
  certain shops should sell brighter lights"): the co-op up to 250 lumens, sheds 700, hidden sheds 1100, the bike shop anything (the
  3000-lumen Lupine only there). Deep in the night (Finn, same day: "at the darkest of night, maybe make render distance a little
  shorter, for the sake of the light") the fog comes in to 55% and the camera's far end to 60% at midnight (`deep` in `skyNow`).
- **Headlamps, easy to find** (Finn, 2026-12-29: "it needs to be kind of like easier to find the headlamp. Needs to be way easier to find headlamps."). Before, one or two shops an island had one, some islands none, and Story mode never gave you any.
  Now (`src/lamplight.js`): at the first dark, whoever owns none has the simplest one in their bag; in Story mode Dana says she put it there (docs/first-bike.md). After dark d-pad left, L, or a tap on the line that says so switches it on and off,
  riding and on foot (`lampTime`, `lampPress` in main.js); with none on your head the brightest you own goes there. The rest of d-pad left's work is on d-pad right as it always was, and by day it is as before. `state.lampOff` is the switch, kept with the rider.
  One line says which button, through howto.js, twice at most, only once it is properly dark (`nightNow` over 0.6), never with the lamp on. The old "Night has fallen" message is gone. A game you aim at, begun in the dark, puts it on by itself.
  Every shop with a light rack has at least one headlamp beside its two lights: the simplest if you have none, else a different one a shop (`lightRack`, no dice, so the rest of the stock is as it was).
  Claude's: the button, that the first one is free, the words. Tried headless with a pretend DualSense in Explore and on Story's first evening; not on a real one, a phone or Safari.
- Weather (`src/weather.js`, `state.weather`; Finn, 2026-12-19: "sometimes there's really short rain and sometimes it rains for a little
  longer ... a little weather forecast ... at certain places on the map"): a spell of rain is a passing shower (30-90 s, 45%, lighter
  rain drawn), a shower (2-4 min, 40%) or steady rain (6-12 min, 15%, wind up); dry spells 4-22 min (240 + 1080 x^1.3 s); rain about a
  fifth of the time, as before. Three spells are planned ahead (`W.plan`), so every workshop's Shop tab opens with a forecast that is
  right to the minute: the next half hour or so, and the wind (strength, from where, picking up or easing). Trails soak in 90 s and dry in 5 minutes.
  Puddles (Finn, 2026-12-19: "puddles when it rains and like they slow you down and splash"): `world.PUDDLES` (appended last, own dice)
  sit in the low spots of dirt, gravel, mud and grass trails (lower than the trail 4 m either way, level across) and the odd flat rut:
  291 on the Fells, 77-142 on the others. `W.puddles` fills with the rain (a passing shower to about a quarter, a full shower to the
  brim) and takes 15 minutes to dry. physics.js (`b.puddles`, `world.puddleAt`) adds drag `pud x (0.3 + 0.04 v²)` and takes up to a
  quarter of the grip: a full 4 m puddle costs about 3 km/h from 25. trailfx.js drapes each over the ground and throws water off both
  wheels (`throwWater`: a small splash rolling through, a big sheet of it off a skidding back wheel; Finn, 2026-12-22: "the little basic splash and skid splash"), and the tyres leave rings that ripple the reflection (`wakes` in sky.js); they mirror the sky (Finn, 2026-12-22: "water reflections in the puddles"; `puddle` in sky.js, one mesh and one material): its colours,
  clouds, the sun's and moon's glint, tree crowns overhead where trees stand round, rings in the rain, the wet ground showing where you look down into them; the nearest within 16 m also mirrors the trees, banks and you (looks.js `nearestPool`, under the Pond reflections setting, 0.8 to 1 ms a frame on the M3 while one shows); sound.js splashes as in shallow water. Wet costs grip
  on loose ground (knobby tyres keep more) and adds drag. `?rain` starts one. Paradise Valley's pump track is a timed lap (a segment with `lap: true`).
- Climates (Finn, 2026-12-21: "different climates and day-night cycles ... different intensities of seasons"; `src/climate.js`): one calendar and one
  clock for every island (rider save), read through the island's own climate, so a crossing in January goes from snow to summer. Driftless: more
  snow for longer. Highland Isle: a dusting of snow, no ice, cool summers, the northern lights oftener. Starling Island: no winter, rain rare and short. Redwood Coast, Strade Bianche: no snow or ice, mild wet
  winters. Volcano Isle: green all year, no northern lights. Every other map: New England's year as it was. `seasonAt(t, CLIMATE)`; `life` in it is the
  month frogs, fireflies, birds and flowers go by. Pond temperatures (`water`) set how fish feed. Looks and riding only: nothing placed reads
  the season on load. A new map with other weather wants an entry in `CLIMATES`. Not felt by Finn.
  Day length (same ask): with day and night on, the sun goes where it would at the island's latitude (`lat`) that month, noon at 12:00, no summer
  time. New England 15.1 h of day in June and 8.9 in December, Highland Isle 17.7 and 7.9 (its winter tilt is softened by `soft`; a real one is
  about 6.5 h) with a low noon sun in winter, Volcano Isle 13.2 and 10.8 and the sun nearly overhead. Going by the sun now, not the clock: morning mist, thermals
  and when fish feed (`sunHour`: sunrise is 6, sunset 18), bed time and waking (`nightHours`: an hour after sunset, 18:00 to 21:00; half an hour
  after sunrise, 5:00 at the earliest), the sunset ride, where the view turns at dawn when you sleep. Still by the clock: the party, bar hours,
  weekend meets, group rides, hatches. Settings shows the island's sunrise and sunset by the time slider. A new game starts at 7:00 (October's
  sunrise is 6:38). With day and night off nothing changed.
- Seasons (Finn, 2026-12-19: "Seasons are great"): the year turns while riding or playing, a month a day by default (it was one every 48 minutes; see How time goes by) (`state.year`,
  `seasons.js`); the settings screen can hold it at one season instead (`state.settings.seasons`); its Month row jumps to any month and its Time of day slider sets `state.clock` (and turns day and night on); Day length (6-96 min, `settings.dayMinutes`, default 30) and Month length (a third of a day, a season a day, up to 30 days; `settings.monthDays`, default 1) set the speeds (`dayMinutes`, `monthDays` in seasons.js); `?season=winter` or `?month=10.5`
  hold it for testing. A new save starts in mid-October, which looks exactly as the game always did. The land is redrawn a quarter
  month at a time (`look` in main.js; ground tiles one a frame, nearest first; trees all at once): leaves pale green in May, green in
  summer, turning from September, bare branches from November; leaf litter, grass and bushes follow; snow lies in January and February (a dusting in December) in
  patches as it comes and goes, packed on trails, slush on roads. In January and February the ponds (and streams) freeze:
  `world.setFrozen` makes their surface `ice` at the water's level, rideable, glass unless the tyres have `studs`. Snow (`b.snow` in
  physics.js) drags narrow tyres and costs grip; a fat tyre floats (`snowFloat` from its width); packed snow glazes pavement and rock,
  which studs bite into. Frozen, the trails' puddles are ice too (`b.puddleIce`: no drag or splash, slick unless studded), and snow doesn't fill them. The minimap and full map are repainted with the season (`minimap.paint`). Winter showers fall as snow and leave powder; April is mud season (a floor under `b.wet`); summer showers are
  rarer. Winter parts (`winter: true`, kept out of the older stash pickers): five studded tyres, three fat tyres, two fat rims and the
  Surly Pugsley (the only frame with `fatTyres`; tyres past 65 mm and fat rims need it), five hidden per map in appended stashes (seed 6600).
- How time goes by (Finn, 2026-12-22: "maybe 30 or 28"; "a month per day could be cool"; "the shorter nights overall are nice"; seasons "shown well, but ... never get in the way";
  `src/clock.js`). A day is 30 real minutes, whatever the month: about 19 of daylight, 6 with the sun low and 5 dark in spring and autumn on Four Winds (June 21, 6, 3; December
  14, 8, 8). An hour is longest while the sun is low, half as long after dark, a sixth in the small hours; at the party the night slows down. It goes by the island's own sun, so the far
  islands' days differ (a Hebridean June is 9 minutes of low sun); Starling, Wheelhouse and Four Winds share New England's, and there is one clock for all, so a crossing never changes the time.
  Use `minutesTo` for how long till an hour, never a share of the day. One month a day: it turns between 2:00 and 4:00 (`state.yearTo` is where it is going), asleep or awake, so a day is one
  month from morning to bed and nothing changes mid-ride; a line in the morning says what is new. A year is about six hours. Winter in New England is two days: deep snow and ice in January, bright and melting in February.
  With day and night off the year goes by evenly. A pace or season picked in the settings before this is kept. Not felt by Finn.
- Seasons by place inside a map (Finn, 2026-12-22: "there's more snow that sticks around longer in the north and, you know, doesn't stick around as long in the south"; and Wheelhouse Island
  "a much slighter sense"; `src/zones.js`). Four Winds: snow lies 5.4 months on the Nordkette (November to April, its lakes frozen December to March, leaves turned in September), 2.1 in town
  and east (New England's year, as it was), next to none in the Slickrock and on the Cays (green by April, leaves up into November). Wheelhouse: 3.2 months on the north hill, 2.1 in the middle, 1.8 on the south.
  It is one smooth field, colder with height and to the north, that never changes, so riding across redraws nothing. On these two maps the sea no longer freezes. Every other map has one season all over.
  In main.js `year` is the season where you are, `lookHere` what is drawn there, `look` the island's own; anything drawn at a place asks `look.at(x, z)`. Water: ask `world.iced(i)` for one of
  `WATERS`, or `surfaceAt`; `isFrozen()` only says that some of it is (`setFrozen` takes a flag for each). A new zoned map is an entry in `ZONES`. Nothing placed moved. How far the ends go is Claude's pick; not felt by Finn, nor run on a real GPU.
- Winter crews (Finn, 2026-12-21: "have like some trail crews or plows ... some roads that are salted ... easier to still get around.
  You don't have to make a build with snow tires"; he likes the snow on the trails and wants the snow builds to matter): while snow lies, every
  road is salted, every gravel road plowed and nearly every dirt and rock trail groomed; they keep `KEEP` (4, 8, 10%) of the season's snow.
  It was only the longest half of the dirt, and more snow left, until later that day (Finn: "the snow kind of makes everything almost unrideably
  slow. It would be nice if the trails were more cut out and regularly salted"). A tenth of a map's dirt at most (its shortest named trails of
  300 m or more, `DEEP`) is left deep for the fat bikes, and snow anywhere drags a stock tyre about four tenths less than it did (`sink` in physics.js), a fat one more still. In
  mid-January, flat out, stock bike: salted road 40 km/h (dry 40), plowed gravel 34 (35), groomed trail 36 (38), untouched trail 24 (it was 19; the Pugsley 31). Fresh
  snow lies thinly on the kept ways (`FRESH`) and is gone a minute after it stops (untouched: 10). Now and then (oftener with fresh snow) a plow truck (Bev) or a
  snowmobile with a drag (Lars) comes along the way you are on; behind it the fresh snow is off at once. It slows and pulls over for you; the
  bike passes through it, and it has no sound. Drawn: near-bare roads with a low snowbank in place of the ditch, the ground showing
  through on gravel and groomed trails, which are cut out between low banks (looks only). The trail sign, the full map's caption and the info line say plowed, groomed or not groomed. Nothing placed moved. Not felt by Finn.
- Sunsets, more weather, a moon that goes round and the big nights (Finn, 2026-12-24: "think about the weather in the game to just like have a bunch of nice variety in a way that makes sense"; sunsets "more dramatic and beautiful with various different
  types of clouds ... framed by the clouds and the angle of the sun ... and how a sunset evolves through the night"; "this over-the-top thing where ... the sunset's over the snow and there's the northern lights and the moon is somewhere and you can see the
  Milky Way ... the supercharged natural beauty moments are really wonderful. And don't overdo it"). Everything is on every island. Seen in stills by Claude only; the numbers are guesses until Finn has ridden it.
  - **Weather** (`src/weather.js`): each spell is chosen from the one before (`BRINGS`, `LEAVES`): high cloud and a halo come before steady rain, towers before thunder, clear air after it. New rains: drizzle, a sunshower (`sun`, with a rainbow all through),
    thunder (hot afternoons; stands on the horizon upwind about four minutes before, and downwind after). New skies: broken, mackerel, towers. Rain is still about a fifth of the time. The plan is made ahead and never changed, so the shops are right:
    `ahead()` gives the spells to come, `outlook()` (`src/outlook.js`) the lines, with snow called snow and a good sunset named.
  - **Sunsets** (`src/evening.js`): the evening's sky picks from plain, gold, ember, rose, slit (sun dropping under a grey deck), storm. About four in ten are plain, on purpose. Colour goes gold, orange, red, pink and leaves from the east; low
    cloud goes grey first, high cloud last. `lowSun` and sky.js `wlLow` are one sum written twice: change both. The evening's low sun runs a little slower (`PACE.sunset` 1.9, morning still 1.34), taken from the rest of the day.
  - **The moon** goes round in 8 days (`MOON`), rises and sets, and lights the land by how full it is. Stars come out from the sun 4 degrees down (they used to show before sunset). In the second story, cutscenes and with day and night off it is full and fixed as before.
  - **Big nights** (`src/bigsky.js`): one kind a season. Winter: red sunset held over snow, tall northern lights, moon, Milky Way. Spring: a comet. Summer: shooting stars and a far silent storm. Autumn: a huge harvest moon. Luck fills with bad weather ridden
    through and climbing, and it lands on an evening the plan already has dry: about one in seven days in `check.mjs`. Never rained off by a roll, never in the second story (its last sky is its own), never northern lights with mother-of-pearl cloud.
    Up to three riders near you stop and stand looking up (`gaze` in riders.js).
  - **The day after a big night** (Finn, 2026-12-24, on "people at the co-op ask if you saw it, and the ones who slept through it are sore about it": "love that idea"; `src/skytalk.js`). From 5 the next morning till midnight each rider you stop with says one thing about it, once, by whether they saw it (about four in ten slept, the same ones all day) and whether you did: 20 seconds out under it counts. One who stood looking up near you says so. The shops say it over the counter. Until 7 pm two of the crowd stand outside the co-op, one who saw it and one who slept, and have it out when you come within 9 m, once a day; they ride off when you have gone 120 m. They come from a hangout out of your sight if nobody is free. Not in Second Best Day Ever. The words, the share who slept and the times are Claude's; Finn has not heard them.
  - Under a sea of cloud it is grey and nearly sunless; above it is as before. `skyThings.seaTop` sets its height by hand.
- Rain stays out of covered bridges (2026-12-25, Claude's, for [Seven Owners](owners.md), true in Explore too): drops over a roof in `ROOFS` (main.js) are not drawn under it. Not seen by Finn.
- **Puddles that turn the year** (Finn, 2026-12-27: "maybe a few puddle portals here and there that change the season"; `src/seasonPuddles.js`, `src/seasonPools.js`). Three on every island, Explore only. Each lies on grass a little off a trail, full in any weather, and mirrors the place as it looks half a year on.
  Ride or walk through and it is half a year on (`across`), with a second's flash and the month's name; through it again and you are back. A season held in the settings is swapped for the opposite one. Not while riding with friends, since the year is shared.
  The land is redrawn a few milliseconds a frame, as at any change of season. Spots were found by `tools/seasonspots.mjs`; nothing placed knows of them, and `check.mjs` says if one ends up under a tree or on a slope. Ridden headless on Little Ringham and Wrenchberg; not seen by Finn, and how long the redraw shows on a real computer is not measured.
- **Your own sled, skates and snowshoes (2026-12-28).** From the same drawn page ("keep going, your ideas here are all the right ones", Finn). At the corner store, used out of the bag on any island with snow or ice (`winterKit.js` the rules, `winterPlay.js` you with them; they run as the small places do, so △ or E puts them away).
  - **Snowshoes**, 9 caps: they go on by themselves on foot where there is snow (0.25 of a season's, the skis' number) and come off where there isn't; picked in the bag they stay off. Up to a quarter quicker off the trail; walking without them is exactly as it was, since snow never slowed you and Finn hasn't asked for that. They leave prints.
  - **Wooden sled**, 8 caps: ✕ pushes off, lean to steer, back to brake, it jumps off what it is going fast enough to jump off, and □ gets up and pulls it back up the hill on its rope. A run is told when it ends. About 30 mph is the most a steep hill gives. Homespoke's snow day has its own sleds and its own run, untouched.
  - **Ice skates**, 14 caps: any water that has frozen. You skate the way the stick points, the edges turn you; ✕ hops, □ held spins, back stops. A thin white line stays on the ice behind you until you are 280 yards off or it thaws, so you can draw. A loop one way and then one the other is a figure eight, and the first pays 3.
  - Marks on the snow and the ice are one mesh each (`marks`), so a draw call apiece and only while there are any.
  - Guesses, not felt by Finn: every number, and whether the skates turn too slowly or too fast. The sounds have not been heard. Never tried on a real controller or a phone.
- **Time goes by at a hobby in the stories** (Finn, 2026-12-28, playing Story mode: "And time should pass when you're playing disc golf and things like that."; `src/storyhour.js`). In Explore the clock runs in every game off the bike. A told story holds the sky at its part's hour (`D.clock`, `D.free`), hobbies included, so there it stood still.
  Now, in a stretch that is yours, the hour moves on at the usual pace at a hobby (`HOBBIES`, and on a boat, a board, skis or in the air); riding and walking about still hold it.
  Must not break: a scene is played at the hour the story said, whatever you had played to, and your own hour is there again after it; the story's next `D.clock` always wins. A part set by day stops at gold light, 0.4 hours before sunset, and an evening at 22:30 (guesses): it is never dark before the story says so, but the next part may be earlier again than the hour you played to.
  Found with it: `activities.game()` said 'pitch' for any game with an aim up or down (discs, slingshots), so a phone showed the camp's buttons at the tee. Only setting up camp says so now. Seen headless in Story mode's second day; not felt by Finn.
- **Evening comes on by itself when a story waits on bed** (Finn, 2026-12-30, playing Story mode: "In some of the missions, it says go to bed, but like it's the day."). Four free stretches in Story mode end in bed, and two were in daylight: January on Wrenchberg at 16:00, and April on Little Ringham at 17:00, straight after a scene by lantern (now 19:00).
  `D.free(run, { hour, dusk })`: from `hour` the sky goes on by itself to `dusk`, 0.022 hours a second (about a minute and a half in January), whatever you are doing. `bedtime()` in `src/year/kit.js` words the goal by the sky: by daylight "Go in by the fire", after dark "Go to bed". Either ends the day, so nobody waits for the clock. New Year's Eve starts at dusk and gets darker the same way.
  Must not break: a stretch that ends in bed is after sunset or has a `dusk` that is; `check.mjs` reads every one. A trip to another island now keeps the hour you left at. "Before dark" is gone from Ride Finn home, which can be started after dark.
  Seen headless on all four. The pace and the hours are guesses, not felt by Finn.
- **Every story's scenes, checked against their months (2027-01-01;** Finn: "audit all story cutscenes for season accuracy."**).** Every step of every told story was opened by a bot, photographed, and looked at next to the month it says.
  - **Months are counted from March** (`state.year`: 0 is 1 March, 2.6 mid May, 7.6 mid October, 10.5 mid January). Three chapters of Seven Owners counted from January and were two months late. `check.mjs` now reads every number in `src/` that is called after a month (`OCT = 7.6`) and says so if it is in another one.
  - **Blossom turns too** on the far side of a puddle (`wlPetal`, sky.js): a white or pink crown in April stood white in the October woods of Wren's first chapter.
  - **A scene of the repairs that can't be in every month says which it can** (`months: [from, to]` on it, `monthFor` in seasons.js): fireflies June to August, frogs, tea and bees in the warm half, and anything afloat on a lake or canal when there is no ice on it. Outside them the land is redrawn in the nearest month that will do while the screen is black, and is as it was after. `sceneMonth` in main.js, never saved. Which months is Claude's guess.
  - **A town center's snow, lamps and month are set in its `near()`**, which a scene calls; they were set in `world()`, which no scene calls, so the squares bloomed in January. Window boxes (`flowers` in centersMesh.js) go under the snow as the beds do.
  - The last puddle in April (hole.js) says October and was drawn as dry August: `look: 1`.
  - **Story mode's rain comes on October 1** (2027-01-01; it was mid September, so the last train that night went from September to April, the one jump that wasn't half a year). `sky` and `wet` are in October (`OCT` in topcap.js and winds.js, 7.05), the train in and the four winds in September: Wren's last tag is September 30, and "Since yesterday" is the next day. The coordinator's pick in Finn's audit of the seasons, told to Finn, not yet judged by them. Home is mid October, so two weeks are loose there; no line shows it.
  - Out of season on purpose: every puddle in Story mode is half a year off; the snow in July in Second Best Day Ever; No Hurry's first snow on two hilltops.
