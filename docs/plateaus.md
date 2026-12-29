# High Flange's plateaus and its steeper roads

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
  - Not felt by Finn: whether this is steep enough. The other roads wait for that.
