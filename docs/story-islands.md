# Story mode past April

What holds for all of Story mode is in [story-mode.md](story-mode.md), the water's rules in [story-water.md](story-water.md).

**May: the fair on High Flange** (Claude, 2026-12-28, on Finn's "yes. keep going", "keep churning on the story" and "I don't want anything rushed"; not yet played by Finn)
- Parts `may` (the train), `twice` (chapter six of the book, `twice.js`), `hub` (the station) and `fair` (`fair.js`, nine scenes). `april.after` sends you to the train.
- **Three big things have stopped** and each is mended by hand: the wheel on Topmount (a bearing, and you keep the press: `tools.js`), the lift in the trees at Chains (a link), and the ball off Big Cup's statue. They stand still or go by `hobbyTown.js` `set()`, and the wheel and the lift may go in either order (`axle`, `towns`). What you mend is seen and heard working from then on.
- **Lifting the ball dries the puddle under it, so you go in first** (`ball`, `storm`): November, the night it fell. The dent it makes is a new puddle, and in that one it is May, last year (`before`). That is chapter six's rule: twice in is a whole year.
- **Wren is there**, and why is Finn's: "wren just loving life too much to want to go back and work" (2026-12-28). She was going to come home after the swimming; then it snowed; then there was this. Warm, never a trap, and nobody explains it. By now she can't: hers dried up behind her. "A list will keep. This won’t" is all she says about it. She asks for her list to stay open, and for rain; she'll be on Old Chainstay. The two Wrens never look at each other, and you never meet yourself. The letter nobody could deliver in the fall (`mail`) is handed over here if you did that job.
- `home`: back through both, each smaller than when you came. `lift`: the 4:10 pulls the ball up. `down`: the long road at dusk with four friends, who keep up however fast you go. `after`: the fair, open, to wander; `END` says what isn't built.
- **Nine things to do, any three for the next train** (`fairjobs.js`; the tins are `snowjobs.js`'s cans with discs), on the discs, arches and long road that were there already. The kendama is still not lent (Finn hasn't said the feel is right).
- People up high (Wim in the judge's chair, Mo on the lift) are put there with `F.y`; `F.want.y` is overwritten every frame.
- Every main scene looked at in pictures and all nine jobs done by a bot. The square with the whole fair up is 410 to 480 draw calls and 1.3 million triangles, no more than a steady ride on Four Winds. Not tried: a real controller, a phone, the sound. All the words are Claude's.
- **Read through** (2026-12-28): over the counter here it is the co-op's own keeper, not Hal, with other words once the fair is open (`FAIR.shop`, `FAIR.open`); and a side quest that says there is no fair needs other words for after it (`posters`: `late`, `came`), since all nine stay open.

**July: the dry summer on Old Chainstay, and the water carried home** (Claude, 2026-12-28, on Finn's "keep going all night on story" and "I don't want anything rushed"; not yet played by Finn)
- Parts `july` (train), `flat` (chapter seven of the book, `flat.js`), `halt` (train), `low` (`low.js`, twelve scenes), `tank` (the night train), `carry` (`carry.js`, back on Little Ringham). `fair.after` sends you to the train once three of nine are done. Every word is in `lowwords.js`, since `words.js` is long enough.
- **It is about staying too long because it is lovely.** Finn: "have the npc's love their days and stuff, almost hinting to the premise of wren just loving life too much to want to go back and work" (2026-12-28). Nobody says so. `summer` asks for "One more day" by button; `bag` turns up the paper boat, and it is Tuesday; `quay` is Saturday, without a word.
- **The lake goes down in Story mode only**: `world.dryLake('Big Lake')`, then `setLake(metres)` (`lakebed.js` LEVELS). Nothing placed moves and Explore's lake is as it was. `setLake` does nothing before `dryLake`. `WATERS[i].y` is live, so ask it, don't keep it.
- **Slack Line in a scene**: `window.slack` leans Mrs. Plumb's house, dries the town and hides its people. The town doesn't draw its people while a scene has the frames; `locals.js` has them by name, and `away()` takes one off the street while a scene or a job has them.
- **Nine things to do** (`lowjobs.js`), three of them on the lake bed: those are `dry: true` in `sidelist.js`, and check.mjs lets the water down before it looks at them.
- Two more people have an ability to show (Tunde the whistle up wind, Enid a star): docs/skill-tree.md, "Places and people".
- **What slops** (`spill.js`): the bath behind the bike goes by how hard you are thrown about; the buckets on Finn by speed over a trot and by landing. Neither is ever less than a third full, so nobody fails. A horse with `laden` set (`horse.js`) trots at a full stick and canters at a run, so that a keyboard can walk him too.
- **The last puddle** goes from a plate to a tray (`PLATE`, `TRAY`, `SAUCER` in `carry.js`, shares of its October size). July's puddle shows January: flakes on the `MIRROR` layer. The answer in the letter is Hal's to read, and it is hung under the sign. **It must not rain**, and nobody rides into this one. The sign by it went up in March.
- The room (`roomed()` in `low.js`) is the same one twice, in two paints; what people gave you is on its shelf, in the order you got it.
- The dominoes rival at Quarry Hill is Elmer, not Walt (Finn: "different names needed for different characters").
- Looked at in pictures, scene by scene, and all nine jobs done by a bot. Guesses: how far each bucket raises the puddle, what slops and how fast, how long each still of the summer stays. Not tried: a real controller, a phone, the sound, the whole of it in one go. All the words are Claude's.

## The first train, and the first evening, again (2026-12-28): the end
Two parts: `first` (`first(T, chris)` in `falltrain.js`) and `homeward` (`homeward.js`: `grass`, `through`, `two`, `pothole`, `ticket`, `after`). Hold all of it back from Finn: it is how the story ends.
- **Seen from behind.** The train is chapter one's, from the seat behind yours: Chris's first two words to you are the same, the water that ran out of the book runs down the floor to your boots, and there is an orange each. The lane is `dusk.js`'s, lamps and "Evening!" and all, from the grass. If either of those changes (the hour, where you ride, what is said), these change with it.
- **"How many of you are out tonight?" "Three."**: the you who came in October, the you from April in the yellow jacket (`april.js`, `into`), and you.
- **Why Wren can get home**: Lamp Lane is where she went in, and it was never filled in. It has rained up to the sign, so it is as deep as the train's, a whole year. Nobody says so.
- **Hal's letter** said goodbye, and Hal wants it back. Then the list's last line, mended by two people, and what was mended is ridden over by Pim.
- **The ticket home** is good any day, so it is a bookmark. Then there is one more thing on the list. Nobody says you are staying.
- After that Little Ringham is yours in October, with Wren riding along (`along` in `before.js`).
- Looked at in pictures from start to finish, played by a bot. Not tried: a real controller, a phone, sound, frame rate. All the words are Claude's.

## The last train, and the night before (2026-12-28)
Finn's idea, 2026-12-27: "the train goes through a big puddle ... the seasons change and all of a sudden you're alone on the train, or there's just one more person". Two parts: `last` (`last(T)` in `falltrain.js`) and `before` (`before.js`, on Homespoke: `line`, `ride`, `window`, `after`). Hold back from Finn: who the other person is, and all of `before`.
- **Under four times**: the train dips through the flood, and each time it comes up it is half a year or so earlier (the season `deep` in `train.js`), the pinwheel turns the other way, and there are fewer people aboard. Dot asks "Does anybody mind?" and nobody does: they all go home by it.
- **Homespoke, a year back.** `OCT` in `before.js` is 7.4: the months here run half a month ahead of the calendar (9.6 is December). Wren rides with you (`along`): in your tracks when far off, and beside you, never behind, when near, because behind you is where you look from.
- **The loop closes at the window.** The book you were given in chapter one is the one you put in your own envelope. You reach in only while the you inside is packing with his back turned; the rule is never let yourself see you. "It's only the cat." is what you said that night.
- The bench by the lake can be taken any number of times: `until` runs it as an aside inside the free stretch. An offer's `go` is a plain function; one that returns `D.aside(...)` does nothing at all.
- Looked at in pictures, played by a bot. Not tried: a real controller, a phone, sound, frame rate. All the words are Claude's.

## September on The Big Ring (2026-12-28)
Finn: "and keep building out the story", "I don't want anything rushed", "real world building". Two parts: `sept` (the train, `falltrain.js`) and `winds` (`winds.js`: `still`, `four`, `tower`, `rain`, `after`). Words in `fallwords.js`, props in `windthings.js`, the eleven people in `winders.js`. `carry.after` puts you on the train.
- **One plain thing**: no wind, so no rain. The vane on Hollis's clock tower has stopped, and four people, one in each corner of the island, each have something of their own that has stopped too: an alphorn in two halves (north, the Alm), a paper carp 43 feet long (east, Pine Beach), Keyhole Arch full of tumbleweed (south), a boat with her sails down (west). Any order. Then the vane, then the rain.
- **What you mend is seen working after**: each wind really blows from then on (`SKY` in `winds.js` sets speed and direction by how many are fetched), and the carp, the boat and the tumbleweeds are about in the free stretch. `D.sky('...', { wind })` is what moves grass and water.
- **They stay because they like it** (Finn's reason for Wren): "I only came for a week, you know." "I was going to move to the city once. Then it was evening." Nobody draws the line to Wren.
- **The rain**: `flood()` over College Avenue (`AVENUE`), and in it it is March, the way every puddle is half a year back: blossom and kites are `only()` in the water. Nobody says so.
- The train jumps from July to September with a title and one line, as `over` does from October to November. The pinwheel goes round for as long as the train does, and stops at the platform.
- Explore's own tours of the island (the gondola, Greta's card) are off in a story (`BARE` in `main.js`).
- `after` puts you on the last train. The train waits for nothing else: the nine things below are only for whoever likes them (`sends` in `sidelist.js`).
- **Nine things to do besides** (`septjobs.js`; words `septwords.js`, looks `septfolk.js`, places in `sidelist.js`), all open from the first minute: a sunflower that faces the wrong way, treading grapes with your tires, apple trees to bump, sitting still with Nobu, a seventh stone, cows home from the Alm, a skipped stone, the thousandth paper crane, the first leaves. Everybody in them has the day they want; nobody says so.
  - The cows walk where you rode, up to 19 mph; left more than 34 m behind they still come, slower. They never get lost, so it can't be failed.
  - What is put on open grass keeps the meadow down round it: `D.host.mow(x, z, r)` (`src/meadow.js`).
  - Each tried start to finish by a bot. Guesses: how hard a bump an apple tree takes, how the stone's swing and the skipping stone's meter are timed.
- **Water, for the horse** (`gallop` in `keepers.js`): a small tree on the beach on Little Ringham once July is over. Finn won't step in a puddle; ridden flat out at the sea he doesn't sink.
- Looked at in pictures, scene by scene, played by a bot. Guesses: how fast you must go through the arch (12 mph), how long the horn's three breaths take, the 1.3 s to pull on the rope. Not tried: a real controller, a phone, the sound, the frame rate in the rain. All the words are Claude's.
