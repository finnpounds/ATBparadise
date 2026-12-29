# The new town centers

Finn, 2026-12-29, of six main streets drawn as pictures: "and these cities are good - honestly there could be more like this on the story islands overall." Of eight more drawings for the five story islands, the same day: "These are all awesome to do them."
Each gives a town one strong idea of its own, because six islands had the same main street. The names, the people, their words and the layouts are Claude's, not yet judged by Finn in the game.

## How one is made

- **A file of data for each** (`src/ringhamRing.js`), listed in `ALL_CENTERS` in `src/centers.js`: houses, floors, treads, walls, rails, lamps, seats, people, strolls, and at least one lap that check.mjs rides both ways.
- `layCenters` is called after everything else is placed (after `layLeft`), in Explore and Story mode; the told stories were written without them. **It moves nothing already placed**: trees and bushes in the way come out, the rest stays, and the check fails if a house stands on something.
- `src/centersMesh.js` draws them: `house` is the tall gabled house, `rail` a white rail that follows the ground. All that stands still is one mesh. `src/centersfolk.js` runs the people and the shops (`CENTER_SHOPS` in mainstreet.js) through the hooks of Homespoke's cozy places.
- The whole group has to be on the `MIRROR` layer, not only its meshes, or the harbor does not show it.

## Little Ringham's harbor ring

- The harbor was already a square basin with a quay on two sides and the drawbridge on the third. The west side was a grass bank. It now has a stone quay level with the promenade, nine tall boathouses, a café, a wool shop and a grill, and two more houses on the east side. The gap by the bar is the bar's yard: leave it open.
- **The lap** is about a quarter of a mile: promenade, east quay, drawbridge, west quay. The last 56 ft of the drawbridge's north rail are left out (`br.sides`) so the turn off the bridge is wide enough to ride.
- A ramp goes down the face of the quay to the boats' dock (marinas.js), which was there first and has not moved.
- Must not be broken: the square (x -184 to -106, z 143 to 177) stays dead level, since Story mode floods it; nothing of this stands on it. The story's ways on the east quay and over the drawbridge are clear.
- The flock of geese grazed where a house stands now, so critters.js moves a flock aside when its spot is built on.
- Cost: 11 to 23 more draw calls where it is in view, of about 450 to 650, software renderer. Not timed on Finn's Mac.
- Not felt by Finn: the turn off the bridge, the ramp to the dock (one in five), how full the quay feels.
