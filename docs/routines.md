# People's days

The rounds people make: locals between a few places, walkers right over the island, the riders with names at their hours. Where they go, how they get there, what they do and say, and what you get for coming along.

- What Finn asked for (2026-12-28): "think up and implement ideas for the npc's to have some routines or loops that they do in the game to varying degrees of traversal"; "and have the npc's love
  their days and stuff, almost hinting to the premise of wren just loving life too much to want to go back and work"; "I want the world to be lovely at any pace of traversal". Every place, act,
  line and number below is Claude's; none of it felt by Finn yet.
- **The rule for the words.** Nobody explains it, and nobody mentions Wren. It is in what they do: they stay for one more, take the long way, are late since May and don't mind. A line is one or two
  short sentences about the thing in front of them. No line says "I love my life", and none is sad.

## Who, and how far they go

- **On the spot.** Shopkeepers, buyers by the trails and anglers have small habits (`habit` in `goingabout.js`): a cup of coffee, a hand over the eyes, a stretch, a few steps to see round the
  corner. Only past about 9 m or once you have stood about 5 s: near you, they are yours.
- **Round their own part of the island.** Every local with a stamp (83, on 16 islands) has a day in `DAYS` (`routinebook.js`): four to six stops by the hour, home first and last, all named places
  of that map. They walk at 1.3 m/s.
- **Over the island.** Six regulars (`REGULARS`) are on every island, as the riders are: Femke runs, Osgood walks Dumpling (a dog), Hettie keeps the trails, Alastair watches birds, Imke paints,
  Teodor came for a weekend. Their stops are kinds of place (`KINDS` in `routines.js`), found on whichever map it is. They turn in at night, once you aren't looking.
- **On a bike.** Kai, June, Dez, Ola, Remy, Bea and Sam keep hours (`RIDER_DAYS`, `rounds.js`): Kai up a hill at dawn, June at the café by seven, Dez by a fire at night. Between them they ride about as
  before. A quest, a group ride, a race, a breakdown or your company comes first.

## How it works

- The hour says where they are off to next; they get there at the pace they walk, however late (a daylight hour is about 75 s). A regular goes on to the next stop, never past one. With day and night
  off, the hour runs from 6:30 to 21:00 by itself, for them alone (`goingHour` in main.js).
- `routines.js` draws nothing. It looks for a spot to stand, then a way there (2 m squares up to 360 m, else over the trails with a bit of ground at each end), under a millisecond a frame. Nothing is
  placed and no dice are rolled: with `ON` off everybody stands where `locals.js` put them.
- Nobody is seen to jump. They are put somewhere only when the clock has jumped, or to turn in, and only out of sight (45 to 60 m on foot, 260 m for a rider who is late).
- A local's `area.x` and `area.z` move with them, so talking to them, the marks and the map all lead to where they are now. Nothing may keep a copy of where a local stands.
- Staying in (`still`): with the long story on (`repairs.on`), or for a local a chapter has moved, they stand at home as before. In the told stories the whole of it is off.
  `goingAbout.set(false)` sends everybody home the same quiet way, and `true` lets them out.
- Whoever is worked out while you are already standing there never pops up: a local sets off from home, a walker waits till you are 60 m from where they would be.
- `routines.add({ id, name, stops: [{ h, x, z, face, act, say, name }] })` makes one more walker, for anything that wants its own.

## In Story mode

Finn, 2026-12-28: "Will all of this stuff be live by tomorrow if I start the story anew? Like skill trees, people running around, art installations, world building, etc."

- The six walkers are about on every island, and Wrenchberg's locals, whenever the island is yours (`D.free`). The named riders are not. On High Flange its own people stay at home until the fair is up
  in their square (`noted('fair-chains')`).
- A scene has none of them: `lendStage().game(false)` calls `goingAbout.away()` and puts the locals away too, so every scene, and every small one in the middle of a stretch (`D.aside`), starts without them. They are back
  with the game. Nothing in a chapter needs to say so.
- Nobody stops within 5 m of anything a chapter or a side job uses, nor within 4 m of a way it has you ride: `src/year/keepclear.js` reads `places.js` and `sidelist.js` (a `KEEPERS` there too, and an `r` on a spot for more
  room). They may walk across one. What the story offers you comes before talking to them in any case.
- The sky's hour is held there, so theirs goes on from it and back again (`during`): 8:00 to 16:30 by day, 16:30 to 21:00 by evening.
- Talked to, they say what they are at and that is all: no leads, no stamps. Going along with somebody pays as it does in Explore.

## What you get out of it

- At speed: a wave from up to 48 m, once in 75 s from each; somebody's shape against the sky.
- Alongside: go with somebody for most of a way of 45 m or more, and they laugh, say something about the place, and it pays 2 caps times the quest rate, once a stop.
- Standing still: each says a line at each stop, asked, or now and then as you go by. Seen at every one of their stops (11 m), it pays 6 times the rate, once a person. `state.days` keeps both, and goes
  with the rider.
- A local's hello, their leads and their stamp come before any of this in talking to them.

## The acts

Twenty-two in `routineMesh.js` (`ACTS`), each a pose over time and what is in the hand; `before` sets it, `after` puts the thing in the hand. Imke's picture grows while she stays. A new act: add it to
`ACTS` and `before`, and look at it close up.

## Checked, and what it costs

- `check.mjs`, "People's days": a whole day on every map. Every place in the book is real, dry and can be walked to; nobody jumps, stands in water or goes nowhere; names are nobody else's; told to stay in,
  they are home; the riders reach at least 60% of their places (it is 19 to 21 of 21).
- About half of a day is spent on the way somewhere, 4 to 8 miles between everybody on an island.
- 10 µs a step for all of them, and 0.2 to 0.4 ms of script a frame with some near (headless). Past 170 m they are numbers along a line.
- `walkOver`, `onTheNetwork` and `readyWay` in `riders.js` do their looking a bit at a time: a way to a new place was 50 ms at once on The Big Ring. Some riders start on trails that join up with nothing and never got
  anywhere; those with hours are now brought over when nobody is near.
- Guesses: all the paces and distances, how often they wave (75 s), how long a pause on the way is (3.5 to 7.5 s about every 200 ft).
- Not done: sitting on benches (they sit beside them), two people meeting on purpose, anything of theirs in rain or snow.

## The people behind the newest things (`newfolk.js`)

- Finn, 2026-12-29: "definitely add people for the new things", to an offer of people for the planes, airboats, drone lift and Kettle, and of locals who remember the drowned village. In Story mode too since 2026-12-30, each from when it has room (docs/story-islands.md, "What came over from Explore").
  Seven, each with a look, a day (`day`, walked by `routines.js` like the regulars), a line for each stop and one short job:
  - **Linnet** flies the mail, on every island with a plane at a mooring and three or more mailboxes: three bags to three boxes. □ or G lets a bag go from any plane. It lands about 60 ft on, and within 80 ft of a box counts. Walked or
    ridden to the box works too. Linnet is the same person in Story mode, so keep the look here and there the same.
  - **Mudge** by Peeper Swamp's airboats: bump five floating pumpkins. **Cornelia**, captain of the Kettle: hold ✕ or Space to stoke; the green makes golden toast, too much burns it, none leaves it pale, and all three count.
    Stay aboard and the captain does too. **Fitch**, who built the drone lift: two flips on it.
  - **Euphemia, Abner, Gwendolyn**, by Steeple Water: a pub sign off a chimney, a knock on a red door, a pull on the bell, by canoe or swimming. When you have done one, the village's lamps come on for a while.
- **Why the village is under water:** the beavers built a very good dam and it would have been rude to say anything. Everybody moved uphill and took the good doors. Nobody is missing or sad, and it has nothing to do with
  the puddles or anybody's repairs. Keep it so.
- Nothing is placed by hand: each stands by the thing itself (`MOORINGS`, `AIRBOATS`, `PLACES_CARRIERS`, `RUNS`, `WET`), so an island drawn again takes them along. No dice, nothing laid on the land.
- `state.newfolk` (the rider's) keeps who has been helped. Talking starts the job and puts it on the map; nothing is timed. It pays `quest(5)` the first time; four of them ask again now and then for `quest(1)`.
- Every name, line and number is Claude's, not felt by Finn. Played headless only: no real controller, no touch, nothing heard.
