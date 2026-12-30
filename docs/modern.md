# Concrete, glass and turf

Finn, 2026-12-28: "some brutalist buildings here and there, and eichler home style dwellings, and frank lloyd wright style stuff too"; of everything added that day: "just stuff that artfully accentuates the world and builds it into this beautiful dream", and "I want the world to be lovely at any pace of traversal".
Of the first pictures, the same day: "concrete umbrellas and eichler homes are good. frank lloyd wright is also too much of a ripoff. don't place houses totally randomly, build world"; "long low house is bag" / "bad"; of all the art: "be artistic about this. this ie a chance to express yourself artistically to some extent", "but don't break too much from the beautiful low-poly nature of the game".

So no house after a known building, and none without a reason to be there that you can see. A long brick house, a stone one hung over a brook, a library that widened as it went up and a round lookout were drawn, and all four were dropped. Don't bring them back.

`src/modern.js` is how big everything is, `src/modernspots.js` where they stand, `src/modernMesh.js` how they look, `src/modernLife.js` lamps, snow and who lives there. All designs, colors, sizes, names and lines are Claude's.

## What there is, and why it is where it is

- **umbrellas**: three concrete umbrellas on stems with benches round them, where people wait: the foot of a lift, a station, a shop, a ferry. Their path ends in under them.
- **atrium**, **butterfly** (glass): two or three side by side along a road at the edge of a town. In an atrium house the front door, court, living room and garden are in one line and open: ride straight through. The butterfly has a roof turned up at both edges, a wall of pierced blocks and a round pool.
- **works**: a slope of concrete and grass you ride up from the trail to a lookout. Water runs down a groove on one side to a basin; ripples are cast in its walls. Under its high end, behind glass, the pumps, and in front of that the water they pump. In a town the same building is the library (`use: 'library'`), with books behind the glass.
- **crescent**: a turf house in a half ring, stone and grass to the wind, crooked posts and glass inside, round a garden with a fire. A little way out of town, facing the sun. What whoever lives there does stands about in it (`use`): hives, a potter's shelves, a boat upside down, dyed wool on a line.
- Every house has a gravel way in, with a letterbox where it leaves the trail.

## Rules

- Laid after everything else (`layModern`, main.js and check.mjs), with no dice. What grows on its ground goes, and pebbles in its way in; nothing placed moves. Explore and Story mode (where `IN_STORY`, ways.js); never in a told story.
- In Story mode their people are out too (since 2026-12-30), and the search keeps 60 m from the middle of a scene and 30 m from a ride (`year/places.js`, `tools/waykeep.mjs`). Little Ringham has none.
- It keeps off footpaths and worn short cuts too, which are in no list of trails, and 60 m from a light room (`src/lightspots.js`, where there is one).
- Places are kept in a file, not looked for at run time: node and a browser round `Math.sin` differently. What an island gets is `WISH` in `tools/modernspots.mjs`; `node tools/modernspots.mjs <island>` looks again, and the number at the end of a wish picks another of its best. Whoever is on main first keeps the ground; the other searches again.
- A floor is level at the highest ground under it; every way off it is a ramp no steeper than 0.3 and up to 5.5 m long, or the place is no good.
- One draw call each, drawn within 1,300 m; with and without them a view on High Flange cost the same to within what the clouds and animals change. Two skins in publicMesh.js are theirs: `FORM` (board-marked concrete) and `LEDGE` (long thin stones).
- People: one an island, `FOLK` in modernLife.js, watering their garden. Two short lines each. Names were checked against every story.

## Not judged by Finn yet

Finn wrote "these drawings are great" minutes after pictures of the turf house, the waterworks and a street of glass houses (it isn't certain they were meant). Not judged: how riding up the one and through the glass houses feels, whether there are too many or too few, every place, the people's lines. Not timed on Finn's Mac.
