# The Big Ring's descents

Riding down: no steps in the ground, one set of hairpins at a time, room between the jumps. How trails are cut and opened at all is in trails.md.

- **Smoothed, untangled, spaced (2026-12-29).** Finn: "need a bit of an audit on the big ring. the bike descents are too bumpy and some hairpin networks intersect others and
  make traversal and biek descents brutal", and of the jumps: "you soar now", "you just often are cooking down a trail and get air into the next jump. maybe airtime or something".
  Four parts; the first is for every island, the rest for The Big Ring only (`SMOOTHED` in world.js, `RELAID` in relaid.js).
  (The Big Ring's second draft, the same day, has new trails: `RELAID` is empty there now, so the stretches named below are the first draft's. The smoothing still works on it.)
  - **The step at every joint** (`benchTile` in world.js). A trail's ground was the mean of all its pieces within reach of a spot, each held at its nearest end: flat round every
    joint and a drop between, up to 5 inches every 15 to 25 ft, on every benched trail since the benching came in. Now each time a trail comes nearest it counts once, there. This was
    the biggest cause of the bumps. Don't go back to averaging pieces of one trail.
  - **Smooth along its length** (`planed` in trailshape.js, in `benchTrails`): the 15 to 80 ft bumps come out of every dirt, gravel and road tread there, by about 3 ft at most; long rises stay. Rock
    trails and Redrock's carved lines are not touched. Where treads cross, touch or join they come to one height, faded out over 80 ft (`meetLevel`, `lifted`). A bike park's nameless dirt
    pads no longer make ground of their own where they lie on a trail (`bench.paint`).
  - **One tread where two or three were laid over each other** (`src/relaid.js`): thirteen stretches, on Obergrat Trail, Grünbach Trail, Nordspitz Spur, Quarry Road (two), Murmelweg, Apfelstrudel (two),
    Edelweiss, Seeblick, Westgratweg, Knob Trail and Bluff Trail, now go along on the other trail until the two part. `openTrails` moves them before it opens the corners; each keeps as many
    points as it had, since riders and sprints know them by number. Their old lines are grass, and the jumps and berms on them are gone (8 berms). Lines of their own were looked for and
    not found: those hillsides are 50 to 60% steep. Single crossings stay, with no jump on them.
  - **Room between jumps** (`calmJumps` in world.js, last thing in `layFills`; the rules are `spaced` in trailshape.js): down a hill, 18 m of clear trail past the landing of every table and drop and 8 m before the
    next; rows of short humps became fewer long ones (12 m long, 0.5 m high, 15 m apart) that hold a bike down to about 26 mph and can still be pumped. 718 jumps are now 584. No table or drop was
    made lower: how far a bike flies is physics.js. Flat trails and pump tracks keep their humps.
- **Bridges and lift towers stay too** (`SPANS`, `TOWERS_STAY` in relaid.js): a footbridge takes the best pair of banks by their height, so nineteen on eight islands had moved a few feet; on Spindle Creek one put its stream's bed under a
  waterfall, and the fall was gone. Eighteen are held; the one on Old Chainstay's Corners Loop ends 6 ft from where it did, as its old bank no longer clears. Compare with `falls()` and `FOOTBRIDGES` as well as the finds.
- **What nothing may undo:** finds, drops, caps, plates and buildings are where they were on every island (compared with main, 2026-12-29). A few places are chosen by the lie of the land and would have gone
  elsewhere, so their old spots are stored: `STAYS` and `WEIGHED` in boxspots.js, `KEPT` in swim.js and viewpoints.js, `put` in motels.js. That is a patch: any change to the ground can tip another one, so compare again.
- **One drop on Homespoke is flat** (Fresh Bread, by -130, -191): something levels the ground there after it is laid, and did before this. `check.mjs` had passed it only because a step in the run-in threw the bike;
  it now lets one levelled drop a map by. Mending or removing it is left undone.
- **In `check.mjs`:** no more than 12% of the ground along a map's trails may be a step off its line (Dropout's paved downhills are left out: parks.js gives them their own shape). Coming out of a berm, the least the bike must turn
  went from 20 to 19 degrees: smoother ground took Dropout's middle berm from 20.2 to 19.9, while its worst few got better. That line was loosened, not mended.
- **What the moved stretches left** (`LEFT_BEHIND` in world.js, their old lines): some 40 caps, a drop and a few pieces of litter lie along them in the grass, up to 55 ft from the trail; the check knows. Seeblick's sprint now meets the mud hole
  at -982, -923, and Alm Road's has points 36 ft apart. Tanuki Trail's last 150 ft were turned to reach Alm Road, because the Quarry Road it ended on had moved. Three jumps are kept as they were for dares (`SPARED` in relaid.js): thinning had taken
  "Grace note", "Skip a chapter" and "Make the news" away. "Stars to the sea" got 45 s, not 40, and "No time to sit" asks 20 mph, not 22.
- **Measured** with `tools/descents.mjs`, a bot going down every trail at up to 26 mph. Times it left the ground where nothing was built, a mile, before and after: dirt 32 and 10, bike parks 17 and 2, gravel 17 and 7. Off built
  jumps in the bike parks: 36 and 14. What is left on dirt is mostly logs, roots and stones.
- **Guesses, and not felt by Finn yet:** all of it. The numbers for length, height and room between jumps are Claude's. Still poor lines: Wurzelweg, Obergrat Trail, Westgratweg and East Ridge Trail are steep with tight
  bends, and Harbour Road's hairpin at (-950, 367) is squeezed against Bald Knob Fire Road.
