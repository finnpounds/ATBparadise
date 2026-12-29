# Wrenchberg's lakes, bogs and little bridges

The map `wheelhouse`, given more water on 2026-12-29. How the island was first made is in other-islands.md, its ski town in ski-town.md. Nothing here has been ridden by Finn yet.

- **What Finn asked for** (2026-12-29): Wrenchberg is "perfect for this with all its lakes"; "make anything that gets sunk cool. islands, etc. little bridges over bogs and woods like in new england"; "if you fall off it's fairly easy to ride back on with a bunny hop or something"; "more lifts, and more little things that bring you over the water", "maybe a road that goes out over a lake", "good trails over long lake in little land bridges and normal bridges"; the summit's roads were "crazy cluttered", so "maybe no roads on wrenchberg, just a couple that serve a reasonable purpose".
- **How it is made**: the data is in `tools/wheelhouse_water.mjs` (lakes, bogs, open channels, islets, land bridges, boards, lifts, the two roads; heights there are 14 m under the game's), laid by `node tools/build_wheelhouse.mjs` (about 80 s).
- **Water**: Steeple Water, Fern Arm, The Narrows, Long Lake and three beaver ponds; Cattail Bog, Strand Marsh and Peeper Swamp. What was drowned is `wetlands.js`.
- **Boards** over a bog are 8 in high with no rails, so a hop gets you back on anywhere; over open water they are higher, with a ramp out of the water at each end (`boardwalks.js`).
- **Two roads only**: Causeway Road from town over the lakes to the lighthouse, weaving and high enough to pass over the bridges it crosses, and Last Chair Road up to the ski town. `shore` on a way in `topways` puts it on piers wherever its edge would be water. How they skate is a guess.
- **Seven new lifts** (Beaver, Sundown, Fog, Red Leaf, South Shore and Skidder chairs, Steeple Gondola). They always run: the long story stops and mends only the first eight, and only those have a box to open (`told` in `machines.js`).
- **Bayou boats** lie at four banks (`AIRBOATS`), each facing the longest open water by it.
- **After the land changes**, find things again in this order, each on the land the last one left: horsespots, paintspots (`big`), skyspots, hikespots, artspots, lightspots, modernspots, wayspots, skiruns, brassspots. Then the full check.
- **Must not move**: the thaw's ride round the ski town, East Run (kept by hand when the ski runs are found again), the first eight lifts, the ironworks, the sled meadow, the station and its phone, the inn, Otto's two places, and Main Street, which stays a road.
