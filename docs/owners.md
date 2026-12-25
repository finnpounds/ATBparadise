# Seven Owners: one bike, from 1974 to now

The third story, beside [Second Best Day Ever](story.md) and told by the same machinery ([second.md](second.md) says how a chapter is built; all of it holds here).
Finn, 2026-12-25, of a list of ideas: "seven owners sounds great. build that out." What Finn picked: one bike; each chapter you are whoever owned it then; every owner changes a part or leaves
a scratch, and you ride with all of it; in the last chapter it lands on your stand and you know things about it nobody could. **The owners, places, words, dates and the ending are Claude's.**

## The seven

1. Jo, 16, June 1974, Old Chainstay: a first tour. **Built.**
2. Dez, a messenger, October 1983, The Big Ring. **Built.** The cracked Simplex derailleur comes off and a SunTour goes on; upright bars.
3. Len, 1986 to 1997, one garage: **Built.** a hook, a drip of yellow paint, one lap at dusk.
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

- **Every phone in Hollis rings as Dez goes by and it is always the dispatcher.** Nobody ever remarks on it. Leave it so. Between jobs the next one is a phone call in the black, so each ride starts somewhere new and it is always said where to.
- Dez's pronouns are never said, in the game or here.
- What Dez carries is what the ride is about. Envelope: a gust turns the bike a little, nothing is lost by it. Cake: how hard it is thrown sideways or braked adds up (`slop`), and the cake arrives straight, leaning or lying down, each with lines of its own. All three are a good ending.
- The Simplex breaks at the foot of the hill: from there one gear (40x14) and the story helps the legs along, so nobody has to walk. The V-GT is off a tandem and hangs from the axle on a claw, as nothing was drilled for one.
- The bars come off the driver's mother's Raleigh three-speed: `raleigh-north-road` with its grips and levers, new parts (docs/parts.md).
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
