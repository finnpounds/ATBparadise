# Sculptures

Finn, 2026-12-28: "have cool sculptures throughout the landscape, like the decordova museum or the louisiana museum. artists in the game as npcs"; "npcs who like art"; "calder inspirations for mobiles etc"; "maybe some artfully placed mirrored things"; "just whatever would be lovely and on theme with light". The measure of it all: "just stuff that artfully accentuates the world and builds it into this beautiful dream", and "I want the world to be lovely at any pace of traversal". In the story: "some how weave it into the story well", "but casually", "not major plot just world building".

`src/art.js` is what there is of each kind and what of it is solid, `src/artSpots.js` where each stands (written by `tools/artspots.mjs`), `src/artMesh.js` how it looks, `src/artMirror.js` the mirrors, `src/artFolk.js` the people and what there is to do, `src/artFigures.js` who sat for the bronzes. All names, titles, people, works and lines are Claude's, made up: no real artist or work is copied or named, and none should be.

## What is there

- **Eight makers, a way of working each** (2026-12-28). Thora (rusted steel), Florian (things the wind turns), Ndidi (sticks), Odette (painted steel), Magnus (stone), Saskia (small bronzes), Fen (things that ring), Cyrus (polished steel). Each has a yard on one island, open shed, bench and lantern, and works there by day: a while at the piece, a few steps back to look at it, a while on the stump. The piece in the yard is further on every month of the year from March and begun again the next: it goes by the month the game shows, so a puddle's other side has it half a year behind.
- **27 kinds, about 120 works on 17 islands.** For every pace: big ones seen from the far end of a trail (`stack`, `arch`, `ribbon`, `sticks`, `vanes`), ones you ride through (`bend`, two plates beside the trail; `arch`), ones that come and go as you pass (`flock`, `blades`, `posts`), and small ones only a walk finds (`hare`, `queue`, `stair`). Each has a plate, and most a bench where the most country lies behind the piece. The bends and arches never touch the tread: check.mjs holds the trail through them open.
- **Moving ones** go by the game's own wind (`bike.wind`): every arm of a mobile has a pivot and a gust of its own. You can push one. They are still past 260 m.
- **Playing ones:** ride along the pipes and each sounds as you pass it. Bowls ring, the horn is listened to. The floating steel balls drift toward whoever sits on the bank, and lie still in ice.
- **People who like art** (`LOOKERS`): seventeen lots of them go round the islands, one on each every day, and Hester is always on The Big Ring. They sit, sketch, stand or argue at a piece, at another every two hours or so, and only move while you are away.
- Reading a plate the first time pays one cap (`quest(1)`) and puts the piece on the big map; `state.art` keeps it, with the rider. Nothing counts them for you, asks for them or is locked behind them.

## Mirrors

- What a polished piece shows is really there (artMirror.js, 2026-12-28). The country round it is drawn into the six sides of a cube, a side a frame, as you come within 75 m, and again only when the light has changed (a fifth of an hour of the game's clock, or cloud). You are drawn by yourself into a small picture every other frame within 16 m and laid over that. So by it there is no second picture of the world every frame, as a pond needs. At most two pieces have one at a time; farther off a mirror shows a plain sky over a plain land. The setting for reflections turns all of it off.
- The trees are only gathered for where the camera looks (gather.js, trees.js), so the cube's camera carries `userData.gathers` and has them gathered for itself.
- A mirror shows the season you are in and no other. Another season under your feet is what puddles are for (story-water.md), so mirrors stand up, or lean at the sky, and never lie on the ground.
- `dish` looks west: its bench is on the evening's side of it, so the sunset is in it. `willow` throws light: where the sun off each little mirror comes down is worked out for this land, and there is none under cloud or by night. No light shafts.

## Stories

- In Story mode everything stands where it does in Explore, on every island but Homespoke; the told stories have none of it (`layArt`'s `told`). People are about only while you are free to ride. No goal, no mark, no pay there.
- On Old Chainstay sits a small bronze by the water, "Day Off". Who sat for it is on no plate, map or list, and stays that way: ask in the story's thread before saying more.
- `layArt(world, told, off)`: `off` is a list of ids, `map:title`, that a story wants away. `tools/artkeep.mjs` is the ground the stories need clear; the finder keeps off it.

## Must not break

- Laid last, with no dice: nothing else moves for it. To move one, change the plan or the keep-out ground in the tools and run `node tools/artspots.mjs <island>`; never edit `artSpots.js`. An id is `map:title` and is in people's saves: a title already out stays with its place.
- One mesh a work, made one a frame as you come to it; what turns is a few more and only from near by.

## Guesses, not yet felt or seen by Finn

- All sizes and weights, how fast the arms turn, how far apart the works stand (260 ft on a small island, 620 ft on a big one), the pipes' notes (no sound was heard from here), and the lines.
