# High Flange's plateaus and its steeper roads

- **One and a half times as tall, and what ran into what (Finn, 2026-12-29)**
  Finn: "maybe make high flange steeper? and scale it all to that?"; then, having skated it, "there look like some areas of bad overlap where the map got steeper. fun though".
  - `TALL` in `tools/build_highflange.mjs` and `T` in `src/plateaus.js` (both 1.5) are the same number: the land, waters, railway, jibs and every road's heights go by it. Topmount is 610 ft over the sea; it was 405.
  - `land=1` in `tools/toproads.py` fits a road's heights to the land, no steeper than `gmax`; its line still comes from its corners. The land it reads is `tools/cache/highflange-land.json`, 1.5 times as tall too.
  - Where a trail comes out of a road's cutting or off its bank it slopes on to the land (`layRamps` in `src/toproads.js`); it used to meet a wall of up to 19 m.
  - A lift station levels itself to a trail within 25 m, but no longer to one 11 m or more over or under it: Crank Chair's foot stood on a mound 55 ft high. No other island has such a station.
  - Lifts hang over every road and keep their towers out of them (`src/liftlines.js`); a trail's berm no longer grabs a bike on a road above it (`onExactRoad` in `src/world.js`).
  - Downtube starts west of Topmount's café, between it and the bunk (2026-12-29: it was drawn through the café for an hour, which neither the bots nor the tool saw, since the towns are laid after the roads). The tool now lays the towns too, and check.mjs looks along every road once they stand.
  - The nine trails of `src/wayspots/highflange.js` store their own heights, from before the land was taller, so they lay in trenches 13 to 50 ft deep all over the island until 2026-12-29. Their heights went up by half too; Slack Tide's top was redrawn to come off Crank Puller. **Anything else that stores a height and not only a place has to go up with the land**: check.mjs compares these trails with the ground.
  - **The rider that tests the roads** (check.mjs) looks 0.6 s ahead since 2026-12-29 and slides to the side it has to turn now. Before, it wove off quick left-rights, and Fishmouth Road and Non-Drive Side looked unridable. Both boards now get down each road on at least 4 of 5 settings (slower to faster), all but a few on 5. A deck must clear a trail by 3.4 m (it was 4; Toe Clip has 3.5 over Two Cross).
  - Upper Tarn Road's hairpin was 30 ft in radius on 32%, straight out of a 35% chute, and threw the boards on 7 tries of 10; now about 43 ft on 21%, steep before and after it.
  - **Found again on the taller land** (2026-12-29, after the first full check): the footpaths (`tools/hikespots.mjs highflange`, which now lays the plateaus and keeps off the new roads: 26, more of them stairs, for 19), the brass targets (17 for 12), the town and fort paintball courses, two of the three camps (nudged 25 to 45 ft to level ground), Freehub Chair's top station (50 ft east, dug 8 m into the hill where it was). Limits in check.mjs that went up with the island: climbing and steepness of the late trails (by half), and two places to dig a jump are enough here.
  - Toe Clip starts round the West Shoulder launch: its ramp stood half in the road. A deck higher than a rider's feet is nothing to `world.blocked`, so the tool and check.mjs look for floors over a road too.
  - `tools/overlaps.mjs` finds such places. Left in its list on purpose: Derailleur's slot, and Downtube's and Fishmouth Road's walls in the north cliff. Where one road starts beside another it can report up to 1.4 m that is only the start.
  - A guess: how steep a trail may be where it leaves a road (27% and up, 60% at most).

- **Plateaus, lakes and pools (Finn, 2026-12-29)**
  Finn: "make things steeper with plateau formations maybe where needed"; aircraft "on high flange too, with some cool plateau style"; "lakes and poole" (read as pools); of the wall road, "carve through the rock for some fun turns. like a roller coaster almost. and easy access back to the top", "and guard rails lol"; "lake above the tarn needs some better road infrastructure". Picked "Build all four" from drawings.
  - The sea plateau (`BIG`, 88 m, 290 ft over the map's zero) off the north-west shore: Bidon Lake on it, 650 ft long, falling 257 ft into the sea; two stacks; a level run of 270 ft beside the lake that ends at a cliff, heading west by south. The Upper Tarn, falling 143 ft into the Tarn. The Spoke Pools in Long Spoke Road's loop. A flat top on the east shoulder. Six painted pads (`PADS`).
  - Five roads (`ROADS`): Bidon Road (across to the plateau), Derailleur (down through the rock: slots, three arches, 253 ft of fall), Upper Tarn Road, Spillway (over the top of the fall), Crank Puller (off the east shoulder). Guard rails all the way on each side. Chairs back up: Derailleur Chair, Crank Chair.
  - `layPlateaus` runs once everything the dice placed stands, just before the lifts get their stations, in `main.js` and `check.mjs` alike. One stash moved 7 ft; no other find, box or spot moved.
  - The map ends at 900 m, so the plateau stops at 884; land past the edge is a mirror of the map's own (`farland.js`), and rock raised out of the sea is left out of the mirror. The far mesh is kept back from a cliff over 20 m high, or it stands out of the rock.
  - The new lakes can't be fished: fishing's pieces of water are worked out when it loads, before these are poured.
  - Names, sizes and heights are Claude's. Nothing here has been judged by Finn yet.

- **Steeper, and no two corners alike (Finn, 2026-12-29)**
  Finn, having skated the roads at 20 to 25%: "I was just skating high flange and it isn't steep enough"; "hairpins are all too regular, I want some chicanes and dips and sweepers and stuff, maybe some back to back hairpins that just chain into eachother here and there"; "it's just hairpin, straight, hairpin"; "adjust on all roads".
  - A road can now be written corner by corner (`notes` in `tools/toproads.py`; `tools/roadnotes.py` says how), and `tools/corners.mjs` reads any road back.
  - Downtube is the first: 1,386 ft, 380 ft down, 27% on average, 39% at most (it was 1,921 ft at 20%, its last 500 ft nearly straight). Corners ease to 20 to 25%, because over about 27% a foot on the road no longer slows a board and it has to be slid.
  - check.mjs lets a road be 42% (it was 26%).
  - The board's own sums hold nothing back: measured from 7 mph, standing, 300 ft down a 28% straight takes 7.8 s and ends at 42 mph (47 tucked, 50 with no drag at all).
  - From the board thread, measured: tightest carve with no slide 28 ft at 20 mph, 70 at 30, 150 at 40; a slide uses 45 to 75 ft; a flick from side to side 20 ft at 20 mph, 52 at 40.
  - Redrawn the same way since: Short Spoke, The Threads, Bottom Bracket, The Steerer, Toe Clip. Not yet: Derailleur, Quarter Turn, Drive Side, Non-Drive Side, Fishmouth Road.
