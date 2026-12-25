# Seven Owners: one bike, from 1974 to now

The third story, beside [Second Best Day Ever](story.md) and told by the same machinery ([second.md](second.md) says how a chapter is built; all of it holds here).
Finn, 2026-12-25, of a list of ideas: "seven owners sounds great. build that out." What Finn picked: one bike; each chapter you are whoever owned it then; every owner changes a part or leaves
a scratch, and you ride with all of it; in the last chapter it lands on your stand and you know things about it nobody could. **The owners, places, words, dates and the ending are Claude's.**

## The seven

1. Jo, 16, June 1974, Old Chainstay: a first tour. **Built.**
2. Dez, a messenger, October 1983, The Big Ring. The cracked Simplex derailleur comes off and a SunTour goes on; upright bars.
3. Len, 1986 to 1997, one garage: a hook, a drip of yellow paint, one lap at dusk.
4. Tess, 15, 1999, Fells Island: 700c wheels, cyclocross tires, thumb shifters. Then it is stolen.
5. Arlo, July 2007, Wrenchberg at night: a fixed gear, deep rims, flat black out of a can, under which the scratches still show.
6. A robin, spring 2015, back on Old Chainstay: no words. **Built.**
7. You, October 2026: whatever you make of it, from the whole parts bin. **Built.**

What later chapters have to agree with from chapter one: it has been at the bottom of a lake, so there is sand in the bottom bracket. A long scratch on the left of the top tube is from the rail of Hartwell Bridge.
A J is scratched under the cranks, where each owner adds a mark. Jo sold it from a card in a laundromat in 1979, for $60. Somebody in a cape sat out the rain in Notch Bridge beside a bike under a sheet:
red high-tops, "Jam and cheese. I'd forgotten that." **That is for chapter seven: show no more of them than chapter one does, and explain nothing before then.**

## The bike

A 1974 Raleigh Super Course in bronze green, with what Raleigh sold it with (the entry in [parts.md](parts.md) has the source and the guesses). `src/owners/bike.js` has it as each owner had it (`BIKES`): the real builds of the
real parts system, so each rides as its parts make it ride. `src/owners/marks.js` puts the scratches on: `mark(bike, ids)` finds the tube's surface by rays, so a mark fits whatever is bolted on, and gives back its strips in the order they are drawn.
A chapter's mark goes at the end of `ORDER`, and every later owner's bike has all the marks up to theirs (`marksOf`).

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

## Chapter six: a robin, spring 2015 (2026-12-25; all of it Claude's)

The bike has stood against an apple tree since 2007 (`orchard.js`; its place is `tree` in `places.js`). Nine steps: a look round, dry grass, yellow cloth tape, mud, three eggs and a storm, worms, the first flights, the river in the evening, four years going by.

- **Nobody says a word in it**, and the hints are only what is on the button. Keep it so.
- Flying (`fly` in `robin.js`): the stick turns her and takes her up and down, a press is a burst of wings, and left alone she makes for the light she is after. She cannot crash and nothing can be failed. `D.bird` is her, for tests.
- The bike comes out of it with a foot scratched under the cranks (`foot` in `marks.js`). The nest stays, with a strand of the tape in it, and is there in 2026.
- In the last step the month changes about eight times a second, not every frame: every frame is far too much for the land to be dressed again.

## Chapter seven: you, October 2026 (2026-12-25; all of it Claude's)

Eight steps: finding it, rubbing the black off, building it up, the bridge rail, somebody who stops to look at it, Notch Bridge in the rain, your own mark, the long way home. **It tells the ending**, so keep that out of cards, menus and trailers.

- You are who you are in Explore, on what you ride there. That save is only ever read. You never speak: what you say is picked from three (`pick`), and what is right is what happened in the chapters before.
- The tree keeps the front wheel. So the bike is built with one wheel more than it was found with.
- The black is a mask painted by the rag (`black` in `you.js`): it goes over whatever the frame is made of, green under it, marks and all. A mark rubbed clean says its line from `SAID` in `marks.js`; a new mark needs one.
- Building it is the game's own parts screen, opened by the story (`host.parts`), with every part to be had for that while. The frame and its green stay whatever is picked. What was built is the note `built`; what you scratched is the note `mine`.
- What Jo asks (`ASKS`) goes by the marks there are. She is the one in the cape. The words in the bridge are chapter one's, from the other side: **change one and change both** (`rain` in `jo.js`, `bridge` in `you.js`).
- It is June out of the end of that bridge from the moment the kid rides in, and nobody remarks on it.
- Under the cranks: A at x -34 to -26, T -24 to -13, L -11 to -2.5, the foot in the middle, D 2.5 to 12.5, J 16 to 30 (mm). Two cable guides cross it at z 12 and -12.

Neither has been judged by Finn. A bot has played both from start to end; a real controller, a phone and the sound have not been tried.
