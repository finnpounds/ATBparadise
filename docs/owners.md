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
6. A robin, spring 2015, back on Old Chainstay: no words.
7. You, 2026: whatever you make of it, from the whole parts bin.

What later chapters have to agree with from chapter one: it has been at the bottom of a lake, so there is sand in the bottom bracket. A long scratch on the left of the top tube is from the rail of Hartwell Bridge.
A J is scratched under the cranks, where each owner adds a mark. Jo sold it from a card in a laundromat in 1979, for $60. Somebody in a cape sat out the rain in Notch Bridge beside a bike under a sheet:
red high-tops, "Jam and cheese. I'd forgotten that." **That is for chapter seven: show no more of them than chapter one does, and explain nothing before then.**

## The bike

A 1974 Raleigh Super Course in bronze green, with what Raleigh sold it with (the entry in [parts.md](parts.md) has the source and the guesses). `src/owners/bike.js` has it as each owner had it (`BIKES`): the real builds of the
real parts system, so each rides as its parts make it ride. `src/owners/marks.js` puts the scratches on: `mark(bike, ids)` finds the tube's surface by rays, so a mark fits whatever is bolted on, and gives back its strips in the order they are drawn.
A chapter's mark goes at the end of `ORDER`, and every later owner's bike has all the marks up to theirs (`marksOf`).

## How it is told

- `STORY_ID` in `src/maps.js` says which of the two stories a page is telling; keys, saves, scenes and names all follow from it (`tellStory` is for the menu, which is in neither). `OWNERS_ON` puts it on the menu.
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
