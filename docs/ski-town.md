# Last Chair, the ski town on Wrenchberg

Finn, 2026-12-26: "the islands that go deep on the different hobbies should have all sorts of assets that are specific to the hobby. like a kendama town, skiing town, shooting town, disc town etc... all with their own fun architecture styles and quirky npc's."
2026-12-27: "for a video game, we need to rely more on showing. It feels like we're 80-20 telling, showing right now". The name, the place, the houses, the people and every word are Claude's, and **Finn has not judged any of it**.

## What it is (`src/lastchair.js`, no drawing in it)

- On the level ground between the bottoms of the Summit Chair, the East Chair and the gondola, round (70, -428) on `wheelhouse`. It is there in Explore and in Story mode.
- Its own way of building: tall A-frames that stand on their eaves, striped bargeboards, crossed ski tips on the ridge, round windows, a second door high up for February's snow, with a ladder. Nothing else in the game has them; keep them off the other towns.
- Everything in it is made of ski things: bar stools off the old lift, a fence of skis, a mug you buy cocoa from, a tree of lost gloves, a snow stake, a groomer, a boot room, a rope shed.
- The jokes are to be seen first. Two sisters sell the same wax across the street from each other, one in red and one in blue, and the tin says so underneath. Sixten can't get the boots off. Ulla waits at a bus stop for a bus that is Nils's groomer. The bar has a door for in and a door for out. The Flat Tow has no hill.
- The people (`FOLK`): one to three lines each for snow, one or two without, one for the night, none over 90 letters. They never say whether the lifts work, as the story decides that.

## Things to do

- Talk; cocoa, a bun, a whoopie pie; a beer, cheese, pie; buy skis at Berit's ski shop, the first pair free (docs/skiing.md, "The ski shop"), or borrow a pair in ski season (the same as the lift's offer); sit at the fire, the bar, the boot room and the stop. It is `activities.menu` and the talk card, nothing new to learn.
- **Wax**, 3 caps while snow lies: a fifth less friction for two miles on snow (`WAX`; both guesses, not felt by Finn). It is `state.ski.wax`, worn off in skiing.js while the skis are on the snow.
- **The Flat Tow**, on a bike: eight seconds along the street at 6 mph, and it lets go at exactly the same height.
- At the bar and the stop a seat is offered only within 0.55 m of it. Wider, and it was offered in place of the person: nobody could talk to Pelle or Ulla on foot.
- On the bike the card is given `talk: {}`: down the left, so that you see who it is, and the camera stays the bike's (the turning view is for on foot, and looked at nothing).

## For the story (`src/year/`, another thread's)

- `SPOTS` is where to stand and which way to face at each place; `PLACES` the houses; `window.lastChair` has `show(on)` (the townspeople away or back), `fire(on)`, `folk`.
- **Keep clear:** the last 60 m of the East Run, 8 m round the East Chair's bottom, and the view from the fire up the run, which the gap between the seats looks along. `check.mjs` looks at the view.
- Edie, Frank and Wendell are the story's. The hut has room for Frank before it (`SPOTS.frank`), the rope shed for Wendell and you at the bench.

## What must not break

- `layLastChair()` comes after everything else that is laid (after the marinas and the boxes), in main.js and check.mjs alike. It uses no dice and moves nothing: only solids, one floor (the boot room) and what grew under the houses change. Hashed against main without it, 2026-12-27.
- It is drawn as four baked clumps with their snow and their lit windows (`lastchairMesh.js`), and people only within 85 m. Measured at the square, heaviest of 8 directions, winter: 564 calls and 1.24 M triangles by day against 537 and 1.13 M without it; at dusk 594 and 1.22 M against 568 and 1.13 M. Not timed on Finn's Mac or on a phone.
- Not in: the houses on the minimap, sounds of its own, going indoors.
