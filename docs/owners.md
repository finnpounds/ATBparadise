# Seven Owners: one bike, from 1974 to now

The third story, beside [Second Best Day Ever](story.md) and told by the same machinery ([second.md](second.md) says how a chapter is built; all of it holds here).
Finn, 2026-12-25, of a list of ideas: "seven owners sounds great. build that out." What Finn picked: one bike; each chapter you are whoever owned it then; every owner changes a part or leaves
a scratch, and you ride with all of it; in the last chapter it lands on your stand and you know things about it nobody could. **The owners, places, words, dates and the ending are Claude's.**

## The seven

1. Jo, 16, June 1974, Old Chainstay: a first tour. **Built.**
2. Dez, a messenger, October 1983, The Big Ring. **Built.** The cracked Simplex derailleur comes off and a SunTour goes on; upright bars.
3. Len, 1986 to 1997, one garage: **Built.** a hook, a drip of yellow paint, one lap at dusk.
4. Tess, 15, 1999, Fells Island: **Built.** 700c wheels, cyclocross tires, thumb shifters. Then it is stolen.
5. Arlo, July 2007, Wrenchberg at night: **Built.** a fixed gear, deep rims, flat black out of a can, under which the scratches still show.
6. A robin, spring 2015, back on Old Chainstay: no words. **Built.**
7. You, October 2026: whatever you make of it, from the whole parts bin. **Built.**

What later chapters have to agree with from chapter one: it has been at the bottom of a lake, so there is sand in the bottom bracket. A long scratch on the left of the top tube is from the rail of Hartwell Bridge.
A J is scratched under the cranks, where each owner adds a mark. Jo sold it from a card in a laundromat in 1979, for $60. Somebody in a cape sat out the rain in Mirror Brook Bridge beside a bike under a sheet:
red high-tops, "Jam and cheese. I'd forgotten that." **That is for chapter seven: show no more of them than chapter one does, and explain nothing before then.**

## The bike

A 1974 Raleigh Super Course in bronze green, with what Raleigh sold it with (the entry in [parts.md](parts.md) has the source and the guesses). `src/owners/bike.js` has it as each owner had it (`BIKES`): the real builds of the
real parts system, so each rides as its parts make it ride. `src/owners/marks.js` puts the scratches on: `mark(bike, ids)` finds the tube's surface by rays, so a mark fits whatever is bolted on, and gives back its strips in the order they are drawn.
A chapter's mark goes at the end of `ORDER`, and every later owner's bike has all the marks up to theirs (`marksOf`).

## The houses, and other things to look at

Finn, 2026-12-25, after playing it: "and work on assets for this story. the houses are a little blocky."

- `src/dressed.js` draws the plain buildings of the story's four islands (`ISLANDS`) as real ones: clapboard, windows, shutters, porches, dormers, chimneys, a white church, barns, cabins, the Bike Barn under a gambrel roof. **Explore has them too**: it is the same land.
- Looks only. Each stands in the box the map gives it, in its place, size and colour, solid where it always was; no dice of the map's are rolled. A porch keeps to the deck and step in `floors.js`, so change the two together.
- What a building is comes from what the map says of it (`kindOf`). A town shop with a `front` keeps that (`townMesh.js`) and gets only walls and a roof (`shell`). The other islands followed on 2026-12-26: [other-islands](other-islands.md), "Real houses on every island".
- The Bike Barn has its own door in the middle and a window 3.1 m to either side; chapters one and seven put up only the name it had that year (`front`), so its wall, 69.97 m south, must stay as wide and plain as it is. In Explore it has a name board of its own.
- Past 300 m a house is a box and a roof again, all of them in two draws. Its windows are lit at night and its roof whitens in snow, one house a frame.
- The covered bridges are `coveredMesh.js`, on every map that has one: you can see out through the lattice now, and the roof (`br.roof`) is one mesh that a story may hide.
- Also redrawn: the yard sale (`yardSale` in `things.js`), Len's garage outside and its back wall, the cars of 1983 (`parts` in `deztown.js`; the sizes `hit` goes by are the same).
- Colours, plans and what stands about are Claude's. Finn has not judged them.

## How it is told

- `STORY_ID` in `src/maps.js` says which of the two stories a page is telling; keys, saves, scenes and names all follow from it (`tellStory` is for the menu, which is in neither). `OWNERS_ON` has it on the menu.
- `OWNERS_MAPS` has the island each part is on: the page loads again between two that differ. A test tab: `?test&owners=jo` or `?test&owners=jo.STEP`.
- `src/owners/story.js` lists the chapters and their steps, `places.js` where things happen, island by island, `jo.js` chapter one, `things.js` its props. check.mjs holds the tables against the chapters and rides along the ways.
- A chapter is its own person: `rider` in its file gives who, the bike and its marks.
- `D.sawn(way)` clears fallen trees off a way the story sends you down. `rideTo({ set: false })` rides on from where the bike is.

## Chapter one, for whoever builds the next

Eleven steps: the shop, the first ride, packing, a race with a kid brother as far as the last mailbox, the rain, the hill, the radio, the long way down, the dock, a letter, the card. About ten minutes (a bot's time; a person looks round more).

- No two steps are the same thing to do, none rides back the way it came, and each ride has its one lesson or its one surprise.
- Nothing can be failed: the race is close whatever you do, the dial finds the song by itself after 25 seconds, holds are under four seconds.
- She shifts by hand, as the bike does: a hand comes off the bars to the down tube.
- The dock, its jump and the dive are the story's own movement, not the physics: no island has a dock there.
- The song on the radio is Claude's own, eight bars.

Not yet judged by Finn: any of it. Seen headless only: how it feels on a controller, how it sounds, and whether the jokes land are open. Phones have their own words on the buttons, and nobody has played it on one.

## Chapter two: Dez, October 1983, Hollis (Finn's go 2026-12-25; every choice is Claude's)

Eleven steps, one week, from a Tuesday to the Tuesday after, November 1: the phone by the newsstand; an envelope that must not bend, down East Road in gusts; a cake up Church Street; the curb outside Hollis Square Cycles;
the fish, and the cats that come with it; a ring, down to the church; up the aisle; a wagon's door; the cellar; the jam; the rent.

- **The phones in Hollis ring as Dez goes by and it is always the dispatcher.** Nobody ever remarks on it. Leave it so. But seldom (Finn, 2026-12-25: "all the phone booths ring too much"): on a ride each booth rings once, softer the farther off, and never two within 20 s (`QUIET`); one waiting to be picked up rings every 5 s (`AGAIN`). It was every 2.4 s for as long as a booth was within 20 m, at full volume; now it is one ring, as Dez comes within 15 m. The numbers are guesses, not yet heard by Finn. Between jobs the next one is a phone call in the black, so each ride starts somewhere new and it is always said where to.
- Dez's pronouns are never said, in the game or here.
- What Dez carries is what the ride is about. Envelope: a gust turns the bike a little, nothing is lost by it. Cake: how hard it is thrown sideways or braked adds up (`slop`), and the cake arrives straight, leaning or lying down, each with lines of its own. All three are a good ending.
- The Simplex breaks at the foot of the hill: from there one gear (40x14) and the story helps the legs along, so nobody has to walk. The V-GT is off a tandem and hangs from the axle on a claw, as nothing was drilled for one.
- The bars come off the driver's mother's Raleigh three-speed: `raleigh-north-road` with its grips and levers, new parts (docs/parts.md). The brake cables come off with the old bars and go on with the new
  (Finn, 2026-12-25: "The cabling looks weird when he puts on the new bars": the old ones' cables had been left hanging in the air). `hung(g)` in `dez.js` is their housing; `bent` bends it with the bars.
- The church and the cellar are sets, high over the town (`deztown.js`). Up the aisle the story moves the bike: the floor is not the land's.
- The jam: `cars()` is one mesh for the whole avenue; `hit(b)` pushes the bike off whichever it is into. The way winds, and the cars are set down either side of it, so there is always a gap; touch one and you are eased back to it. What stopped them is the cats, waiting for Tuesday's fish.
- It ends as "one bicycle", for October and November, to Mr. Ferrante, whose sister on Fells Island is having a yard sale.

## Chapter three: Len, 1986 to 1997, Fells Island

Ten steps in one garage on Harbour Street (`garage.js`, the story's own, beside the yellow house). The door goes up once a year on another season: a crib, leaves, snow, a tent, paint, how tall, a power cut, boxes, an offer, a night he nearly does it, and June 1997.

- "This weekend" is what he says every year. Pressing it is the joke.
- **He spins the back wheel in 1987 and it is still turning in 1997**, till he stops it with his hand. Nobody ever remarks on it. Leave it so. Its ticking is in every scene.
- Tess is born in 1984. Her heights go up the board beside the door from 1987; in 1992 he draws the line for when she can ride it, at 163 cm, and in 1997 she is under it. `LEN(year)` and `TESS(year)` in `len.js` dress them for any year.
- The wheel's shadow in the power cut is drawn, not cast: a ring and spokes on the wall that keep pace with the wheel. No real shadow from the flashlight, for the frame rate.
- The bike gets a yellow drip on the left of the top tube (1991), an L under the cranks (1996) and eleven years in its tires (`psi: -10`). One lap at dusk, in two ways end to end, so the end cannot be ridden to from the start.
- `garage(D, { x, z, face, year, light })` gives `door(0 to 1)`, `lamp(0 to 1)`, `pane(color)`, `lines(year)`, `hang(bike)`, `off(ahead, left, up)`, for a later chapter to use.

What chapters two and three share is in `scene.js` (`handy(D)`): the bike leaned or upside down, eyes with a hand to them, things put down, taken and passed.
Not yet judged by Finn: any of it. Played by a bot and looked at headless only: the gusts, the one gear, the gaps in the jam and the soft tires are unfelt, and nothing has been heard.

## Chapter four: Tess, September to November 1999, Fells Island (Finn's go 2026-12-25; every choice is Claude's)

Eight steps: the wheels off a thrown-out hybrid, two logs and three strangers, following Maya up, a bad light at night, off the front of Boojum Rock, the hose, two minutes in the store, the light in the garage. `tess.js`; the two in Len's garage are `tessShed.js`.

- Why 700c: the rim is 622 mm across against 630, so 4 mm lower all round. The pads slide down to it (you do it, by ear) and a cyclocross tire fits where a 27 inch never would. The shifters go up on the bars, because "you have to let go to shift", which is what Len told her in chapter three.
- What an owner changed is felt in the next ride: the first thing she meets is a log to hop. Rolling over it is as good an ending as hopping it; the others say something for each.
- **Somebody answers her light from across the reservoir at night.** Arlo sees one from across a lake in chapter five and answers it the same way: once, twice, three times. Nobody ever remarks on it. Leave it so.
- The mud and the paint of chapter five are `coat.js`: a shader laid over the bike as it is drawn, thicker or thinner in each place, dabbed on or off. It can be laid twice.
- Under the mud she finds J, D and L. Len doesn't say it at first. Her T goes beside them.
- It is stolen in front of you and you can't do anything about it. The rider is not told off and nothing is chased.
- The last scene is Len's garage with the light on, 1999, 2000, 2002 and 2005. It isn't said what the light is for.

## Chapter five: Arlo, July 2007, Wrenchberg at night and Old Chainstay by day

Two parts under one name, because they are on two islands: `arlo.js` (seven steps, one night) and `hills.js` (three, a day in the same month). Mina's bike gets the SunTour he takes off, and passes him with it on the hill.

- Eighty dollars off somebody who got it from a guy, everything but the frame, the headset and one brake into a box, flat black out of a can. The older marks show through as grooves: `blacked(g, last)` in `marks.js` draws them so, keeps the A and what comes after it bright, and hides the rear brake. **Whoever shows this bike after 2007 uses `blacked`, not `mark`.**
- Fixed: the bike's own parts do it. The legs go round as long as it rolls, the rear lever is his legs pushing back, all the way is a skid; a track stand is the game's own.
- The alleycat: five stops in any order, each a different thing to do (stop for noodles, bring them unspilled, a fifteen foot skid, three seconds with no feet down, a hand to slap at speed). The arrow goes to the nearest one left, along the streets. The other four ride an order of their own; any place is a good ending. A bot takes about two and a half minutes.
- The alleycat's finish (Finn, 2026-12-25: "when you get to the end of the alleycat the fountain thing is broken", "the arrow just keeps leading me around and around but the objective says fountain"). The finish had been a point in the road, 40 ft from the Wheel Fountain, with only 26 ft round it that counted: whoever rode up to the real one got nothing. Now `fountain` in `places.js` is the real one (`check.mjs` holds it to `SIGHTS`), 39 ft round it counts, the arrow (straight across the grass for the last 65 ft) and the feet are to it, a lantern stands by it, and the scene after is beside it (`after`). A bot that follows the arrow could not find this: **where a goal has the name of a thing you can see, the goal is that thing.**
- The climb is Notch Road, where Jo sang in chapter one, and he says her words without knowing it. One gear: sitting he can only just turn it, standing he can until his legs go (`change` in `rideTo`).
- He leaves it at the apple tree in the meadow with FREE on it. The bike's middle there is x -846, z -6, heading east, leaned about 0.1: chapter six counts on it.

What the two share is `scenes.js`. In the shared machinery (`src/second/outdoors.js`) `rideTo` got `clear: false` (ride the way as given, over a log, not round it) and `change(i)` (what the legs do, before the bike hears of it);
and whoever gets lost, or rides into water, is now set down a little way back on the way, not at its start.
Marks under the cranks, left to right as they are read: A, T, L, D, J.
Not yet judged by Finn: any of it. Played by a bot and looked at headless only: the climb's effort, the skid, the track stand and the slap are unfelt, and nothing has been heard.

## Chapter six: a robin, spring 2015 (2026-12-25; all of it Claude's)

The bike has stood against an apple tree since 2007 (`orchard.js`; its place is `tree` in `places.js`). Nine steps: a look round, dry grass, yellow cloth tape, mud, three eggs and a storm, worms, the first flights, the river in the evening, four years going by.

- **Nobody says a word in it**, and the hints are only what is on the button. Keep it so.
- Flying (`fly` in `robin.js`) is the hang glider's (Finn, 2026-12-25: "the bird controls should be the same as the glider controls -- invert going up and down on the stick and flight movement"). It runs `stepGlide` of `flight.js` with a wing her size (`WING`): the stick banks
  her, forward dives and gains speed, back swoops up and spends it. A change to how the glider flies changes her too. What is hers besides: she holds her height hands off, goes on climbing slowly while the stick is back, and a press is a burst of wings.
  Left alone, or 7 s after the last light, she makes for the next by herself, and close to one she helps. She cannot crash and nothing can be failed. The numbers are guesses, not felt by Finn. `D.bird` is her, for tests.
- The bike comes out of it with a foot scratched under the cranks (`foot` in `marks.js`). The nest stays, with a strand of the tape in it, and is there in 2026.
- **Her months were two late until 2027-01-01** (so were chapters one and seven): they had been counted from January, and `host.month` counts from March. April 2015 was the end of June, the orchard in blossom with the woods in full leaf; October 2026 was December, bare with snow on it. Now the tree (`dressOf` in `orchard.js`) and the land go by the same count.
- In the last step the month changes about eight times a second, not every frame: every frame is far too much for the land to be dressed again.

## Chapter seven: you, October 2026 (2026-12-25; all of it Claude's)

Eight steps: finding it, rubbing the black off, building it up, the bridge rail, somebody who stops to look at it, Mirror Brook Bridge in the rain, your own mark, the long way home. **It tells the ending**, so keep that out of cards, menus and trailers.

- You are who you are in Explore, on what you ride there. That save is only ever read. You never speak: what you say is picked from three (`pick`), and what is right is what happened in the chapters before.
- The tree keeps the front wheel. So the bike is built with one wheel more than it was found with.
- The black is a mask painted by the rag (`black` in `you.js`): it goes over whatever the frame is made of, green under it, marks and all. A mark rubbed clean tells its line of `TOLD` in `marks.js` (below); a new mark needs one.
- Building it is the game's own parts screen, opened by the story (`host.parts`), with every part to be had for that while. The frame and its green stay whatever is picked. What was built is the note `built`; what you scratched is the note `mine`.
- What Jo asks (`ASKS`) goes by the marks there are. She is the one in the cape. The words in the bridge are chapter one's, from the other side: **change one and change both** (`rain` in `jo.js`, `bridge` in `you.js`).
- It is June out of the end of that bridge from the moment the kid rides in, until the kid has gone. Finn, 2026-12-25, of the whole scene: "ah the end with the hooded guy is awesome"; but asked whether it was clear that the hooded one is Jo
  at 68 and the kid is Jo in 1974: "no, make it clearer". So it says so now: "Jo, 68" in the corner as she rides off on it, "Jo, 16, June 1974" when the kid has come in, "I'm Jo, by the way." "So am I." (in chapter one too), and a last look at her with the
  hood down by the same bike: "Go on, Jo." The rest is as Finn liked it. The new words are Claude's, not yet seen by Finn.
- **The marks tell you what you tell her** (Finn, 2026-12-25: "in the end of the story how does the person know all this?", then "marks maybe"). `TOLD` in `marks.js`: each one lights up as it is rubbed clean, with who and when and what they did, and what
  was said. Whatever `ASKS` asks has to be told there. She asks how you know, too. The letters under the cranks used to say nothing: a comment had swallowed the line that made them.
- What you build gets a shifter if it has a derailleur and none (`geared` in `you.js`). The bike is found with one gear, so a derailleur put on it hung there with no cable or housing (Finn, 2026-12-25: "shift housing doesn't appear on the bike"). It is done when the
  bike is drawn, so a save from before is put right too. That this is what Finn had is read off a photograph, not off the save.
- The shops' yards and your own shed are the game's, and it puts them up while you build. `yardsOut` in `main.js` hides them whenever a scene of Seven Owners has the picture: the Bike Barn's sale bike stood in front of the lens in `jo` (Finn: "other bike in the way").
  Starting at a step does not show this: play on from `build`.
- Under the cranks: A at x -34 to -26, T -24 to -13, L -11 to -2.5, the foot inside the corner of the L, D 2.5 to 12.5, J 16 to 30 (mm). Two cable guides cross it at z 12 and -12.

Finn played the whole story on 2026-12-25; what Finn said of seven is above, and of six nothing yet. A phone has not been tried, and the sound has not been checked by ear from here.

## The second pass (Finn, 2026-12-26: "everything done? improve all stories further")

Every scene was timed as it is played: how much of it is riding, how much is a button to press, how much is watching. The flattest were ones where a press did a thing the player could have done, so in five of them the hand is yours now. Which five, and what
they are, is Claude's choice; no two are the same thing to do, and none can be failed. Finn has not played them.

- **Teddy's wagon** (`pack`): the bag has room for one more thing, and you pick: the dictionary, Dad's bowling trophy or beans. It is the note `packed`, and it is beside the radio at the lake that night (`camp`) with a line or two of its own. A save without the note has nothing there.
- **The power cut, 1993** (`dark`): you point the flashlight. You are sent to look for the candles, and going over the back wall you pass the shadow of the wheel; Tess says to go back. The shadow is drawn on the wall in one place and shows as far as the light is on it: by rights it would fall on the side wall.
  The candles were there on the floor all along, and she knew. After 14 seconds of no luck the light drifts there by itself.
- **The brake pads** (`bench` in `tessShed.js`): slid up or down with the stick, by ear. On the tire they rasp and slow the wheel, past the rim they tick on the spokes, on the rim it runs. Half a millimeter either way is right; it settles by itself after 14 seconds.
- **Less** (`strip`): the parts come off in any order, and Mina goes on talking while you pull the next. The derailleur is still last: the scene is about it.
- **Across the lake** (`lake`): the light is dark as long as you hold your hand over it. It still goes once, twice; and then whatever you send comes back, as long and as short as you sent it, up to four times. Still nobody says anything about it.
- `choose` in `scene.js` is the picking: left and right, the hand goes to it, the hint says what it would be. `E.still = true` holds the eyes where the scene puts them.
- Left long on purpose: the two minutes in the store window (`known`) and the evening under the apple tree (`tree`).
- The rag in 7 (2026-12-26): you are 0.84 m from the bike with a wide view (72°), and shift along with your hand, so a real arm reaches all of it; it was 1.6 m away, with a tube for an arm. Arms: second.md, "Your own arms". Seen in stills, not felt.

**Smoothed (2026-12-26).** Finn, 2026-12-26: "If there's any opportunities to just do that throughout the rest of the game, please do." Not judged by Finn.
- **Dez's five calls are seen** (`call(n, ...)` in `dez.js`): Dez stands in one of the island's phone booths, `P.phones[n]`, with the receiver up. They were words on black for about 15 s each. A booth in tall grass or behind a tree is no use: photograph a new one.
- Holds go by `S.tapped()` (second-played.md, "Smoothed").
