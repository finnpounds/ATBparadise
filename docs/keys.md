# The Seven Keys: the outer islands in the long story

Finn, 2026-12-25: "Continue full speed with the Explore story. More islands, more quests, more detail." Earlier that day, of the same story: "feel free to use existing islands and just refine them", "also think about playability and fun", "I like the size of the game, with all the maps and stuff".
Read as: the six islands with nothing to mend on them get a chapter each. **That reading, the keys, the chairs, every word and every repair are Claude's**; Finn has played none of it.

- **What it is** (`src/keys.js`). Braze Peak, Spindle Creek, Pinch Flats, Clearanceville, Paradise Valley and Fells Island open one by one as The Big Ring's repairs get their boats and trains going (`OPENS` in isles.js). The first time you get off at one its chapter begins: four repairs in any order, a scene to play and a cup for each
  (docs/moments.md), four people who move and ask something, and a last step. They can be done during The Big Ring or any time after. None is needed to find Wren, and the objective line only names them once the chapters before are told (`rank` in repairs.js).
- **The thread.** Hal finds seven keys in the drawer under the drawer, six with an island's name on the tag (`found`, once, `state.keys`). The last step on an island is the door its key fits. Behind it is somewhere to sit (`CHAIRS`), and that comes home to a table in the yard on Little Ringham (`src/keysMesh.js`): a gap for each still to come,
  and one chair over, cream with a yellow stripe, as the cup is. Not said anywhere, and must not be: whose that one is, who had the doors, and what the seventh key is for. Once all six are home there is supper at it (below).
- **A chapter is `n: 4` with `outer: true`** (`SHARE`), so what runs and checks the long way round's islands runs these: `state.late[map]` when told, one paper at the end (`door` in place of `postcard`). What gives and takes is in `PRIZES[5]`. Ids of repairs and of what people ask must differ from every other island's, and so must a cup's.
- **How to add one.** `src/<island>.js`, written as lochring.js is, with `...SHARE` and `door(...)` in `after`; its line in `CHAPTERS` (repairs.js); what stands broken and mended in `src/<island>Mesh.js`, a function taken into `ISLANDS` (longwayMesh.js); `src/<island>Moments.js` and its line in moments.js; four cups; eight lines in `PRIZES[5]`; a row in docs/files.md
  and an entry here. Then `ALONE=1 MAP=<id> node check.mjs`, and every scene played through and looked at. The people who live there talk as they do in localbook.js. A chapter's own people (`cast`) must not have the name of a rider, a visitor or a local.
- **Tone.** As the rest: dry, short, nobody nags, thanks anybody or explains anything odd. Murph has a wrong theory for each repair, always ending on the cats. Each scene has one thing to do with your hands that no other has (docs/moments.md lists what has been used), holds under 4 seconds, nothing to fail, and a last shot that is of the place.

## Supper at the table (2026-12-25)

`src/tableMoment.js`, begun from `src/keys.js`. **Everything in it is Claude's**, played by a bot and looked at in stills; Finn has not seen it.

- **When.** Once all six chairs are home (`due`). A letter from Hal, once, when you are next on Little Ringham (`state.keys` goes from `true` to `'asked'`); the goal line says so on any island with nothing else of the story left. You walk to the table and sit down: no hour to keep, no deadline. It pays nothing. `state.supper` (the rider's) is set before it starts.
- **What happens.** Dusk. You go round with a lit taper, your other hand to the side the wind is on, and for every candle you light somebody comes in out of the dusk and sits down to it: Clem, Terry, Hattie, Signe, Duke, Dorothea, one from each island and nobody in their own chair. Hal has two crates. A dish goes round and there is one left, whatever you do.
  The seventh key goes down the table. Then the last candle is lit, and there is a bell out on the road.
- **Nothing can be got wrong.** Blown out, the taper is lit again off the last candle. A wick doesn't take in a gust with no hand to it, so shielding it is quicker, not needed.
- **Not said, and must not be:** whose the chair over is, who lit the last candle, who rang, and what the seventh key is for.
- **Afterwards** the candles stay on the table and are lit at night, with one plate at the end (`createTable`'s `evening`), and counting the chairs says other things.
- **A scene that is no repair's** is on an island's line in moments.js as `also`: played by name, with no order and no cup. Looks are given in the file, because a chapter's own people are only made on their island: if somebody's look changes there, change it here.

## Pinch Flats (2026-12-25)

`src/pinchflats.js`, map id `fattire`. **Everything in it is Claude's**, played by a bot and looked at in stills; Finn has not seen it. Terry has the board by the anchor in Flotsam and lends the pinch bar and the come-along; Mr. Quill is purser of the Tubby Ann.

- **The repairs.** The tide post that has said HIGH since June (`gauge`), the Glacier Chair with its top wheel frozen (`thaw`; the lift is really stopped until then), the ship's wheel that Zuri took for a 36er (`tubby`), and the drip in F (`drip`). In three of the four the trouble is an ice cold coconut. Terry is sure they grow in ice.
  Where they come from is not said, and must not be.
- **Who goes where.** Pete to Middle Key without his shoes (the Snowman of Windward Key has them on), Rosa to the Snowline Bench to sell ices off its cold end, Priya to the ship's library (one book due in 1927), Mo to Meltwater to hold the paper.
- **The door.** A striped bathing hut that has come down inside the glacier and out by the Blue Room: a towel, a coconut with a straw, the deckchair with runners, and two lines up the ice. You can see its stripes in the ice from the start. Nobody says whose it was.
- **The sea in a scene.** `D.host.tide(0 to 1)` puts the tide where a scene wants it (`sceneTide` in main.js); `null` gives it back to the clock, and moments.js does that at the end of every scene. No word about the tide is shown meanwhile.

## Braze Peak (2026-12-25)

`src/brazepeak.js`, map id `volcano`. **Everything in it is Claude's**, played by a bot and looked at in stills; Finn has not seen it. Duke has the list, on the back of a coaster at the Lava Lounge.

- **The repairs.** The jukebox that has been stuck on one song's first half since 1980 (`jukebox`; everybody at the bar has had half a sentence in their mouth since), the ninth stem on Ignacio's board (`grip`; the Ember Chair stands until then), the pump at Red Cone, by which everything has gone orange (`cinder`), the warm loop's bell post, for whoever is in the steam (`bells`).
- **Who goes where.** Pete to the bar, Arlo to the Cauldron, Theo to the cinder field, Mo into the white, with a bike that has gone that color too.
- **The door.** Behind the bar, a small one.
- **Not said, and must not be:** who has the other light on the far rim, which way the ship on the rug is really going, and who is still in the white when everybody has been counted.

## Spindle Creek (2026-12-25)

`src/spindlecreek.js`, map id `driftless`. **Everything in it is Claude's**, played by a bot and looked at in stills; Finn has not seen it. Signe has the board, by Bessie in Norskedal, and there is coffee first.

- **The repairs.** The third Bessie, a fibreglass cow who mooed the hours and has stopped (`moo`), the Hegg Windmill, tied down by a kite Birdie let go of when she was nine (`gust`; water comes out of it afterwards), Delmar's curds, which don't squeak because his brother no longer rides the bike that stirs the vat (`curds`), and the Corn Bishop, who has gone thin, so that
  seven crows sit with their backs to him (`bishop`; then they are on his arms). Bessie's block was drawn across her with two feet hanging over; it lies along her now.
- **Who goes where.** Gus to the cow, Ines to the windmill, Rosa to the cheese, Priya to the oats. What they ask leaves something on the island: rows of hats below the Bluff Top Cairn, a light by the barn, porridge at the Root Cellar.
- **The door.** Under the cow. A milking stool with three legs, and a very small pair of boots.
- **Not said, and must not be:** whose the boots are, who sorts the hats, who flies the green kite, who sends the tune back, and that Verlyn ever says anything but “Yep”. The two effigy mounds are real people's and old: nothing here is about them.

## Clearanceville (2026-12-25)

`src/clearanceville.js`, map id `ridgegap`. **Everything in it is Claude's**, played by a bot and looked at in stills; Finn has not seen it. Alma has the board outside the mill in Gap Mills, lends the pipe wrench, and is sure the gap between the hills is closing; Amos has the sugar shack; Peggy, at the Quarry Shed, was Mission Control in 1969, aged nine.

- **The repairs.** The last loom in the valley, stopped half way through a blanket (`loom`; its belt has been the children's rope tow), a sap line that somebody has tied in a bow (`sap`), the robot by the river camp, which wants its valve (`robot`), and a beaver dam that is a bit too good (`lodgers`).
- **Who goes where.** Rosa to the loom (the blanket goes to whoever is coldest, and flies on Long Mountain after), Theo to the sugar shack (his pancake is on the rocket's nose), Peggy up to the rocket (the countdown stopped at four, for supper), Pete to the beaver ponds (how many: the wall in the lean-to says).
- **The door.** A little room behind the bottom of the Hogback Double: a lift chair on four wooden legs in front of a window up the line, a red and cream blanket, and a tally of UP with none of DOWN. Nobody says whose.
- **Not said, and must not be:** who ties the bow and licks the bucket clean, who wrote PLEASE STOP on the lean-to's wall.
- **Drawn only in a game on the chapter** (`clearancevilleMesh.js`): nothing the island had has moved. The robot and the rocket are the curios it always had (localMesh.js); the chapter adds the valve and the pancake.

## Paradise Valley (2026-12-25, `src/paradisekey.js`, Claude's words; not played by Finn)

- **The four.** The kiosk's freezer (unplugged for a heat lamp on a goose's egg; Winnie, the local at the lake, calls the goose a heron), the sign over Main Street (it said PARIS for two years; the A, the D and the E had blown into the Farm Stand's field, which has sold LEMONADE since), the telescope on Old Baldy (stuck for nine
  years on one kitchen window), the frogs of Cattail Marsh (Silas put up QUIET PLEASE and they could read). The board is Hattie's, the depot master. Colette, who came for Paris with a small suitcase, stands under the sign.
- **Who moves.** Priya to the lake (an ice cream for Dee, a drink by the time it gets there), Colette to a table at the café (a card home), Pete up Old Baldy (tell the man at the sink about the blue plate), Gus to the marsh (sit with him and say nothing: a `sit` step).
- **The door** is on the tall gray thing in town, a building with no windows that everybody gives directions by. Behind it, a rocking chair, rocking. Not said, and must not be: what the building is for, who was in the chair, who is at the other telescope on the mesa.
- **The sign** stands over the street at x = 22, clear of a rider by 18 feet, readable both ways, eight letters with a mesh each so they can go on and off (`show.lit`). By day the words are plain; at night two soft sprites light it. No light is cast.
- **The scenes** (docs/moments.md): turn an ice cream before it drips on your wrist; eight switches that make other words out of PARADISE (24 of them get an answer; four are enough); focus a telescope on four things; conduct the frogs with a cattail and bring them off.
  Through the telescope your eyes really are put near what you look at, with the ground loaded there, and put back.
- Winnie's `known` line in localbook.js is there because her first one says the freezer is dead.

## Fells Island (2026-12-25, `src/fellskey.js`, Claude's words; not played by Finn)

- **The four.** The Bellevue bees, whom nobody has told anything since 1988 (thirty-eight years of the Harbour Bee, from the library); the cairn on Melrose Ledge, which Mo has been carrying to Boojum Rock a stone a lap to count with (411; a chain on a post counts now);
  the map at Fells Post 28, fifteen years old, with a tea shop on it (Walter P. has drawn a new one every spring); and the harbor ferry, which nobody has tied on since July. The board is the library's: Dorothea has it, under Miscellaneous.
- **Who moves.** Theo to the hives (a honey loaf for Isadora, who paints it), Mo to Melrose Ledge (show Mo how to sit down: a `sit` step), Pete to Post 28 (see about the tea shop: you put a kettle on the Sheepfold table and stand up a card), Gus to the harbor (find out which island it is. It's this one).
- **The door** is a steel locker at the foot of Bear Hill Fire Tower, with Walter's sandwiches on it. In it, the lookout's stool with glass feet. SIT. WAIT. COUNT.
- **There is no bear.** Walter P. says so, and so does everybody. What is in the trees at the end of the maps' scene is not said, and must not be, there or anywhere else.
- **Drawn over what stood there.** The cairns of the island are its own sights and stay as they were; the taller heaps go round them (`heap`, `stones`), on Boojum Rock until the chain is hung and on Melrose Ledge once the order is done. Nothing on the map has moved: Seven Owners uses this island too.
- **The ferry** goes round a point off the shore, 5 m each way, until it is tied on; then it lies 14 m off the bollard. The water there is only 2 feet deep, which nobody has remarked on.
