# Half Step Square, in Hartwell on Old Chainstay

Finn, 2026-12-28: "old chainstay should have a harvard square type bit"; the same day, "How good is old chainstay? Feels like it's lacking". The name, the people, their words and what it pays are Claude's, not yet judged by Finn.
It is this island's own square, not a copy: the real Harvard Square is on Square Taper (square-taper.md). The joke that holds it together is halves. Keep to that when adding to it.

## The place (`src/halfstep.js`, no drawing)

- Brick from x -6 to 26, z -29 to 2, at the train station, with the church at its head. The ground falls away under its south-east corner, so the brick is a floor (`setFloors`) on a stone base.
- `layHalfStep` is called after `layHobbyTowns`, in Explore and Story mode; the told stories were written without it and don't have it. **It moves nothing already placed.** The ways on it are 12 narrow strips of road (`halfStepWays`), so bikes ride on brick and not on grass.
- The mysterious ruler stands at the middle of every map, and here that is on the brick, near the bookshop. Leave it.

## What there is to do (`src/halfstepfolk.js`, drawn by `src/halfstepMesh.js`)

- **Four buskers**, a cap each, once. Each plays one part, and none sounds like much alone. With all four going it is one song (`PARTS`). Measured with `sound.level()`, never heard.
- **Mate in one**: Ottoline has eight boards (`MATES`), and you pick the move from the menu. `node tools/matecheck.mjs` proves that each has just one move that mates; run it when you change one.
- **First Half and Second Half**: one bookshop sawn down the middle. Fern sells books up to the middle, Vern from there on.
- Hester's paper stand has papers that mention you. The café and the sandwich shop are ordinary shops (`HALFSTEPS` in mainstreet.js).
- The clock tower has four clocks and they disagree. The one toward the square is right.

## Cost and traps

- 13 to 40 more draw calls where it is in view, against 526 to 662 before, software renderer, 2026-12-28. Not timed on Finn's Mac.
- check.mjs has a section, "Half Step Square": the brick is level, everybody can be reached, nothing stands in a way.
- `?test&map=bridges&noon` starts at noon, for pictures.
- Lamplight on the brick needs its `polygonOffset`, or it sinks under the bricks.
