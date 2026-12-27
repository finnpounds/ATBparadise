# Story mode: a train, a book and a new job

A story of its own on the main menu, between Explore and Stories. Not one of the told stories, and not Explore's repairs. Only the opening is built: about a quarter of an hour, then the island is free for that evening.
Finn, 2026-12-26: "I'm imagining an actual story mode, not stories or explore. something else you can pick from the main menu." You are on the train to a new job as "the island fix it guy", and you read a book on the way.
How it should be to play (Finn, 2026-12-26): "make gameplay and chatting with characters more intuitive and easy as a game, like okami or something. make sure to consider camera angle for cutscenes, don't have unintentional blockers. keep dialogue short and excellent. memorable. whole thing should have a bit of a ghibli/wes andersen/murakami vibe". And: "not too much strangeness that nobody remarks on. more just fun world details and the magic realism".
**Everybody's words, the names (Hal and Walt were here already), the list of repairs, the order of scenes and the numbers are Claude's.** Built 2026-12-26; Finn has not played it yet. What the whole year is to be is on the plan page, not here.

**What there is** (`src/year/`, told by the machinery in `src/second/`; [second.md](second.md) says how a chapter is built)
- `out`: the carriage in the rain. The letter, the book, and somebody knitting across from you.
- `book`: chapter one of Standing Water, cut down and made to teach riding: pedal and steer, brake, an easier gear, a hop, then all the way down. Its places are Standing Water's own (`WATER_PLACES`), so a change there changes this.
- `in`: the last stop, and the one person who isn't surprised.
- `dusk`: Little Ringham. `platform` (Hal and the list), `lamps` (they come on as you pass), `table` (dominoes under the fifth), `stand` (a kid's bike with its bars crooked), `yours` (the drawbridge), `after` (free, for good).

**What must not be broken**
- Explore, the Stories menu and games under way are as they were. The save is the told stories' kind, under the id `year`; ids of parts and steps are in people's saves, so add and never rename.
- Every spoken word is in `src/year/words.js`, so they can be swapped without touching a scene.
- Nobody can fail or get stuck. A domino or a key that doesn't fit goes back and is no longer the first one offered; there is always a button on screen, or somebody is speaking.
- Talk is one thing everywhere (`talk` in dusk.js): your eyes go to whoever speaks, they look at you, any button is the next line, and each has a murmur of their own under the words.
- When something odd happens somebody says so, kindly. Finn, 2026-12-26: Chris "couldn't get out of portugal for a week", and another says "oh yeah that's chris, he has some crazy stories".
- A running joke (Finn, 2026-12-26): "you keep asking people if they read, and they keep saying they've been too busy doing other things", "except a few".
- Something you can't mend yet says so on a card, "Requires ... Get one by ..." (Finn, 2026-12-26: "it will say "requires ___, get one by ____""), and never stands in the story's way. The drawbridge is the first (`LOCKED`).
- Held scenes don't draw the island's repairs by themselves. `host.mended` (lendStage in main.js) lends them: `show` says what is broken, `frame()` draws lamps and the drawbridge, `coach()` is the carriage standing at the station, which is hidden so the train can leave.
- What you mend is seen working (Finn, 2026-12-26, of every repair: "when you fix something, nice little video of it running or being fixed after"): the lane with its last three lamps coming on (the start of `stand`), and the kid riding the bike round in front of your shed.
- The game's year begins in March: the middle of October is 7.6 (`OCT`).

**Guesses, and what nobody has judged**
- The hours (17:21 at the platform to 18:15 at the bridge) were picked from stills, for faces that can be read against the sunset. Two lights of the story's own help, a violet fill and one warm lamp.
- Nobody has heard the murmurs, the lamps' notes or the rain. Nobody has played it on a real controller or a phone. A bot played it whole.
- In a browser with no save at all the game opens straight on Little Ringham with no menu, so Story is first seen on the second visit.
- Not built: the bag of tools (the roll is found, and has no screen), the next island, the next chapter.

**Testing.** `?test&year=PART.STEP`, as `?test&year=dusk.table`. `check.mjs` holds the tables against the files and rides the ways.
