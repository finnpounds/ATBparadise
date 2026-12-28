# Sculptures

Finn, 2026-12-28: "have cool sculptures throughout the landscape ... artists in the game as npcs"; "npcs who like art"; "just stuff that artfully accentuates the world and builds it into this beautiful dream"; "I want the world to be lovely at any pace of traversal". In the story: "some how weave it into the story well", "but casually", "not major plot just world building".

The first set (moving arms, bent plates, stick nests) was thrown out the same morning: "some of these ... are straight ripoffs", "balanced stones are great". What stands now goes by Finn's words after that, and they are the rules for any new piece:

- "cook some of your own art installations ... really take inspiration from the land and stylistic vibe of my whole thing here. love for light, and nice shapes ... forms". No real work or artist is copied or named.
- "pieces should be geared for their light path that goes over them"; "most should look nice all times of day but be especially good at some"; "things that cast and catch light nicely".
- "maybe some artfully placed mirrored things"; "art installations that work with reflections ... on water and mirrors".
- "don't break too much from the beautiful low-poly nature of the game": flat facets, flat color, simple bands.
- "artists could have their territories somewhat", "but the especially good stuff ... is throughout".
- "don't place houses totally randomly, build world": the same for these. Each stands where it does for a reason.
- Finn saw eight of the new ones and said "love them all. the alabaster sphere could be slightly translucent. it's the weakest of all", and asked for "some diffraction and prisms".

`src/art.js` is what there is of each kind, whose it is, its best hour and what of it is solid; `src/artSpots.js` where each stands (written by `tools/artspots.mjs`); `src/artWorks.js` draws them; `src/artStone.js` what they are made of; `src/artMirror.js` the mirrors; `src/artMesh.js` brings them in as you come; `src/artFolk.js` the people and what there is to do; `src/artFigures.js` who sat for the bronzes. All names, titles, people and lines are Claude's.

## What is there

- **Eight makers, each with a home, a second island or two, and one thing they are after** (`ARTISTS`). Thora: steel and wind. Florian: the sun going over. Ndidi: wood to lean on. Odette: paint, and where you stand. Magnus: stone. Saskia: small bronzes. Fen: glass, and what it does to the ground. Cyrus: mirrors in the woods. Magnus's stones go everywhere. Each has a yard with an open shed and works there by day; the piece in it is further on every month from March and begun again the next year, by the month the game shows.
- **Each island's own stone** (`native`): one polished form cut from that island's rock, a different form and figure on each (`OWNFORM`, `ROCK`), the rough block behind it. Darker and shinier in rain.
- **Light through:** `lens` (an alabaster disc; some light comes through at any hour, a low sun behind it lights it up), `wash` (glass sheets on a line, their colors on the grass), `floats`, `bells` (ring and light as you ride by), `prism` (three bars, a ribbon of color each).
- **Light off:** `spill` (every flat of it puts a piece of sun on the ground), `gap` (a fallen tree with a mirror for a middle), `dew` (mirror beads on wires, faces the sunrise), `ruled` (a disc ruled like a compact disc: its colors go by where you are).
- **Shadow and time:** `nearly` (a steel hoop whose shadow closes a half ring of stone at 3:12 in the middle of September and of March, and nearly does on other afternoons), `day` (twelve suns by a trail, lit one after another at dusk), `shade`, `swell`, `ripple` (light runs out over it, all the time in rain), `grass`.
- **After dark:** `ember` (from dusk), `moon` (lit as tonight's real moon is), `camp`. `ember` is the one that saves itself for its hour.
- **Made for a pond:** `half`: a ring, a sun or a row of leaves, half of it above the water. **A joke about mirrors:** `through`, a frame with two of everything and no glass in it.
- **From where you stand:** `stand` (boards that close up into a sun over the sea from the bench), `both` (red one way, blue the other), `skyline` (a dry stone wall whose top is the hills behind it, from the bench: worked out from the land in `layArt`).
- **Small bronzes:** `jacket`, `bather`, `camp`, `climb`. And `poise`, the balanced stones.
- **People who like art** (`LOOKERS`): seventeen lots of them go round the islands, one on each every day, and Hester is always on The Big Ring. They sit, sketch, stand or argue at a piece, another one every two hours or so, and only move while you are away.
- **A second helping on the first islands** (Finn, 2026-12-28: "also more stuff like that in the early maps in the story"): `MORE` in `tools/artspots.mjs`, 14 more on Little Ringham, Wrenchberg and High Flange, laid after the rest and nearer together. `MORE=1 node tools/artspots.mjs tutorial` looks for only these again.
- **The sign** (Finn, 2026-12-28: "the art installations should have little signs"): `signFor` in `src/artSign.js`, 20 inches wide on a low post, tipped back: title, maker, what it is made of, one short line (from the kind's `what`, split at its first full stop). The light rooms use the same one. Drawn within 75 m only.
- Reading a plate the first time pays one cap (`quest(1)`) and puts the piece on the big map; `state.art` keeps it, with the rider. Nothing asks for them or is locked behind them.

## Where they stand

The tool follows the sun as the game has it (`climate.js sunAt`) over each place, with the hills and trees in its way, and weighs the hours the piece was made for three times. What wants a low sun behind it has its bench to the east over open country; what the sun shines through has its bench to the north, so the color comes to you. The long grass is kept down round each (`ART.mown`), so that light has somewhere to land.

## How the light is done

- What a piece throws on the ground is a few flat faces laid on the real land where that light would come down (`thrown`): one draw call, worked out again as the sun moves, and only while there is sun. Glass throws its color, a mirror's flat throws a patch, a prism bends each color a little farther down than the last. No light shafts, no refraction of the view.
- The prism's spread of color is several times a real one's, so you can see it. That is a choice.
- The mirrors: the country round a piece is drawn once into the six small sides of a cube, a side a frame, as you come within 75 m, and again only when the light has changed. Each facet looks its one color up. Two pieces at most have one at a time; farther off it is plain sky over plain land. The setting for reflections turns it off. The cube's camera carries `userData.gathers`, or the trees are only there where you look.
- A mirror shows the season you are in and no other: another season is what puddles are for (story-water.md).

## Stories

- In Story mode everything stands where it does in Explore, on every island but Homespoke; the told stories have none of it (`layArt`'s `told`). People are about only while you are free to ride. No goal, no mark, no pay there.
- On Old Chainstay sits a small bronze by the water, "Day Off". Who sat for it is on no plate, map or list, and stays that way: ask in the story's thread before saying more.
- `layArt(world, told, off)`: `off` is a list of ids, `map:title`, that a story wants away. `tools/artkeep.mjs` is the ground the stories, light rooms and gardens need clear.

## Must not break

- Laid last, with no dice: nothing else moves for it. To move one, change the plan or the keep-out ground in the tools and run `node tools/artspots.mjs <island>`; never edit `artSpots.js`. An id is `map:title` and is in people's saves.
- Made one a frame as you come to it, a few draw calls each; what moves or throws light is stepped only from near by, and only drawn in the ponds' pictures within 130 m.

## Guesses, not yet felt by Finn

- Sizes, how fast the glass swings, how strong the colors on the ground are, how far apart the works stand (260 ft on a small island, 620 ft on a big one), the bells' notes (no sound was heard from here), and the lines.
