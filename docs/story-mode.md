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
- When something odd happens somebody says so, kindly and in few words.
- A running joke (Finn, 2026-12-26): "you keep asking people if they read, and they keep saying they've been too busy doing other things", "except a few".
- Something you can't mend yet says so on a card, "Requires ... Get one by ..." (Finn, 2026-12-26: "it will say "requires ___, get one by ____""), and never stands in the story's way. The drawbridge is the first (`LOCKS` in tools.js).
- Held scenes don't draw the island's repairs by themselves. `host.mended` (lendStage in main.js) lends them: `show` says what is broken, `frame()` draws lamps and the drawbridge, `coach()` is the carriage standing at the station, which is hidden so the train can leave.
- What you mend is seen working (Finn, 2026-12-26, of every repair: "when you fix something, nice little video of it running or being fixed after"): the lane with its last three lamps coming on (the start of `stand`), and the kid riding the bike round in front of your shed.
- The game's year begins in March: the middle of October is 7.6 (`OCT`).

**Guesses, and what nobody has judged**
- The hours (17:21 at the platform to 18:15 at the bridge) were picked from stills, for faces that can be read against the sunset. Two lights of the story's own help, a violet fill and one warm lamp.
- Nobody has heard the murmurs, the lamps' notes or the rain. Nobody has played it on a real controller or a phone. A bot played it whole.
- In a browser with no save at all the game opens straight on Little Ringham with no menu, so Story is first seen on the second visit.
- Not built: the next island, the next chapter, and the seven tools after the first: nobody hands them over yet.

**What Finn found playing the opening** (2026-12-26, 9:20 to 9:24 pm).
- "I'm trying to talk to hal (story mission, take the letter to hal) but it only lets me enter the shop": the older story's First Day had begun in this save too, and nothing there can finish it. Now `BARE` (maps.js) is true in Story mode: `repairs.begin` isn't called, `state.work` and `state.tracked` are taken out of saves that have them, and `missions()` lists only `window.yearMissions` (dusk.js `after`), which is the drawbridge. A new thing to do in Story mode goes there.
- "if you choose to read the book in the first scene does it skip showing the letter?": it did. The letter is now offered first and the book after it.
- "I have full inventory, I thought I was only going to get access to things like that as I went forward": there is only `POCKETS` (words.js). A disc, a slingshot and a rod show once you own more than every new save starts with; kendama, phone, camera and binoculars never do yet. `bareHands` and `bagPages` in activities.js.
- "the "do you read" is a little blunt and out of nowhere": nobody asks it any more ("Say it once, show the rest", below).
- "when you go to fix the birdge and needs the welder there's nothing on the map that points you there": the card says the next train goes there, and the bridge is in the mission book saying the same (both from `requires`).
- Over the co-op's counter afterwards Hal has three lines of his own (`HAL.shop`).
- The new lines are Claude's, not yet judged.

**The dialogue gone over** (Finn, 2026-12-26, 9:56 pm, having played to the drawbridge: "it's good until this drawbridge part", then "make next chapter and improve dialogue in this one").
- Every line was put to three questions: does it answer the one before, could only this person say it, would you miss it. The book's own few lines stayed.
- Chris's oranges and stories are gone since 2026-12-27 ("Say it once, show the rest", below).
- Each scene's last line sends you to the next: Dot and the customer at your shed, Pim and the bridge's sign that says NO.
- Claude's words, not yet judged by Finn, who named only "do you read" as weak.

**The tool roll and pockets** (2026-12-26)
Finn: "I like the idea of a much better inventory and picking up tools as you go, and they let you fix different things. maybe certain things unlock later when you have the tools to fix them. like it will say "requires ___, get one by ____"". And of the whole game: "the interface and everything is also just a little too complicated".
- One screen for all you have (`bag.js`), with no tabs: the roll of eight loops, and under it a row for each kind of thing (`pockets.js`), each there only once it has something in it. It takes the place of the bag and, away from a workbench or your shed, of the parts screen, which is its last row ("Your bike"). Only when `BARE`; Explore and the told stories never load it.
- It opens on Create or I on the bike, □, I or Tab on foot, Bag by touch. What can be done with a thing is what the bag does with it; on the bike those say to hop off.
- A tool you haven't got is a worn place in the canvas. Once a job has asked for it there is a tag on the loop, and the loop says "Requires a welder. Get one by helping Ferris at the ironworks on Wrenchberg."
- `tools.js` is the rules: `TOOLS`, `LOCKS`, `turnedAway(state, lock)` when something can't be mended (it returns the words for a card), `give(state, tool)` when one is handed over (it returns what that opens), `shut(state, lock)`. Kept in `state.roll`, `state.wants`, `state.eaten`, which go with the rider. To hand one over in a scene: `yearBag.open({ given: 'welder', done })`; the tool drops into its loop and the scene waits.
- A new job that wants a tool: a line in `LOCKS`, `turnedAway` where you meet it, and a thing to do there that opens the roll on that loop (`yearBag.open({ show: tool })`, as at the drawbridge).
- **Which eight tools, whose they are, what they open and all the words are Claude's.** Finn has not seen the screen.

**The second day** (2026-12-26; Finn: "it's good until this drawbridge part", "make next chapter"). `src/year/day.js`; what every part on an island shares is in `src/year/kit.js`.
- The first evening ends when you go home to bed (`after` in dusk.js), so a save that was left at the drawbridge goes on by itself. This part isn't `fresh`: what you own stays.
- `morning`: Hal, the Authority wrenches (`give(state, 'wrench')`), the other side of the list. `up`: yours, with the lift as the goal and Pim along as far as the corner. `lift`: Dee has been stuck on a chair since nine. `round`: yours, with the signal as the goal. `signal`: a nest made of timetables, a green light, the train on time, and Ines, who has read the book. `rest`: the island, with the train to Wrenchberg in at the station for when you are done with it.
- **Mo and Walt lend you a disc and a rod** and are in nobody's way. Mo stands at the first tee; once a hole is made it is yours, with a pump and tire levers. Walt is at the drawbridge; once a fish is landed the rod is yours. `lender` in day.js; done is `note('mo')` and `note('walt')`. They ask whatever you have already (Finn, 2026-12-27: "I don't think I can tell Mo about the 90 yet": with a second disc from anywhere Mo had never offered to talk), nobody mentions Dee before you have met her, and once told the list says what is left to do (`moTold`, `waltTold`). Whichever you stop for first (Finn: "you have to buy a disc and learn disc, same with kendama fishing"). Nobody lends a kendama yet: that waits for Finn's word on how it feels.
- What is broken is shown by `host.mended.show`: `lift` holds the chairs still, `breaker` (new) is the step its lever and lamp are at, `signal` red or green. `town()` sets them for scenes and for the free stretches.
- Dee keeps a kendama here as in Explore, and got to ninety.
- Every word, the nest and Ines are Claude's; Finn hasn't seen them. Not heard by anybody, nor tried on a real controller or a phone.

**The second train, chapter two and Wrenchberg** (2026-12-27; Finn: "great. full steam", "Very excited for the next chapter"). Parts `over`, `nights`, `arrive` (`train.js`, `nights.js`) and `wren` (`wren.js`).
- `over`: October gets on and December gets off, because the train is running a little behind; the window goes gray while you look. The scarf is finished and the sleeping man is wearing it. `arrive`: your boots are wet, in a pool on the floor, and you say what the book does.
- `nights` is Standing Water's own chapter two (`src/water/night.js`), asked for scene by scene by its ids, so a change there is a change here. Its first scene in daylight is left out. Not `fresh`: that would empty your roll and pockets.
- The rules of the water (docs/water-story.md) hold on Wrenchberg too: half a year behind December is June. `rain`: a puddle on the station road with a tree in leaf and the sun in it, which stands in the picture only (`june`, layer `MIRROR`). When Edie looks it is a puddle. This is Finn's "maybe you see something in a puddle after not having slept for hours and getting off the train at a rainy station".
- `snow`: overnight it has snowed. Edie runs the lifts and Frank doesn't say anything until the end of the day. `hum`: the gondola has one cracked tooth. `fire`: Ferris's fire is breathed awake, the crack is welded by following it with the stick (left alone, the torch finds its own way in the end), and the welder is yours. `ride`: the gear goes back, and the three of you go over the lake (Finn: "when you fix something, nice little video of it running or being fixed after"). `out`, `carry`, `back` and `end` are yours to ride about in, with a goal: the last one's is the train back.
- Every other lift stands still until its own chapter: `D.stopped`, and `ask` in machines.js. `D.turned = { name: meters }` holds a lift where a scene wants it. In a held scene the lifts and the ironworks' smoke move only if `D.host.lifts()` is called.
- The month is the last days of December (9.95), because the snow lies thin before that; the night you arrive is early in it (9.2), when it still rains.
- The words, Edie and Frank's jokes, the puddle's tree and the weld are Claude's; Finn hasn't seen them. Not heard, nor tried on a real controller or a phone.

**The train back, chapter three and the drawbridge** (2026-12-27). Parts `home`, `soup`, `eve` (`train.js`, `soup.js`) and `bridge` (`bridge.js`). All of it, and every word, is Claude's; Finn hasn't seen it.
- `home`: December 31, and the train may be early. `eve`: the stone you skipped in chapter three falls out of the book onto the table, and you keep it.
- `soup` is Standing Water's own chapter three (`src/water/soup.js`), whole, asked for by its ids.
- `bridge` is New Year's Eve, with midnight at five because of Pim's bedtime. `race`: after Pim through the town, past people with lanterns. `deck`: everybody is out on the half of the bridge there is. Nell's boat, the Half Tide, has been shut in since August; Walt has a spot there and gets one on the back of the boat. `weld`: the crack, as Ferris's gear is welded (`weld.js` is shared), and the sparks are the fireworks. `midnight`: hold to wind the bridge up, and they count as fast as you wind; the boat sails with Walt on it, and it snows. `over`: the bridge comes down and you ride over it first. `after` is yours to ride about in.
- The bridge and boat are the game's own. A scene holds them with `stageDraw` every frame, or leaves them to `stepDraws` (`span.free`); nothing else moves them in a held scene. `drawn` in the story's notes is what mends the bridge for good: the mission, the offer and the locked line in kit.js go by it.
- The month is 9.6, not the last of December: Little Ringham's trees are green again by 9.97 (climate.js). They are still in fall color, which is as wintry as the island gets.
- Not heard by anybody, nor tried on a real controller or a phone.
- Next: Wrenchberg's other lifts, or the next island. A save left in `bridge.after` must go on from there by itself.

**Say it once, show the rest** (Finn, 2026-12-27, having played it: "Can you shut that with Chris and his book? The Chris character is now a little too on the nose. And the fact that he's on every train ride is a little weird. The plot itself, though, it does not come through clearly. Make there be some moments where it is just like pretty clearly presented what is going on, like clarifying questions, stuff like that. Right now it's way too wordy and quite vague. Like, it would be readable on a page, but for a video game, we need to rely more on showing. It feels like we're 80-20 telling, showing right now in the story, even though the showing is so good. And the telling is pretty bad with decent bits here and there.")
- **The rule for every scene from now on.** At most three or four lines in a row. Each scene says one plain thing, and no more than one: who you are, what is broken, what it needs, or where to go next. What the picture shows nobody says. A joke stays only if it is about what is in the picture. A new line replaces one.
- The plain moments, in order: the letter (you are the fix-it person, every island, about a year, then home); "I was reading. Then I was in the book."; Hal's list; "That's the yellow jacket from the book!"; Walt, by the drawbridge (a welder, on Wrenchberg, by train, once the signal is fixed); Hal the next morning, who says the same as an order of work; "I'm here to borrow a welder"; "Every time I read it, I end up in it"; the stone that comes back; Dot (weld the crack, then wind it up).
- Chris is on the first train and no other, knits, gives you an orange and has no book. Nobody else has a book that does anything, and nobody is asked whether they read.
- What the book does to you is seen on the train: water runs out of it, then your boots stand in a pool, then a stone falls out.
- Chapters of the book say some lines more plainly here than Standing Water does, or leave them out: `PLAIN` in words.js, put in by `retold.js` while a step runs. That story's own words are untouched. A line changed in `src/water/` has to be changed in `PLAIN` too, or it is said here as it stands there (check.mjs looks).
- The words are Claude's and Finn hasn't seen them. "Where did Wren go?" is the question that runs through it all: see the next entry.

**Where did Wren go** (Finn, 2026-12-27, of the plan at https://claude.ai/artifact/CaAdAKMtRNEJo9N9GD4shB: "I mostly agree"; but no "very well developed why on the puddles being a time thing", the two storylines "just develop in parallel without any kind of like developing connection", and wanted "some type of conversations that just confirm through the story like what is kind of going on". And: "There should be some arcs to the story too ... going pretty well, getting a little weird, and then ... whoa, what's up with this?")
- Wren had your job, and rode off one night in August. Said in the letter, by Hal, and on the list, which was hers; the book has her name on it; Dot remembers the yellow jacket; the drawbridge stuck behind her.
- **Why the water is about time:** it runs half a year behind, so in February every puddle shows August, the night she left. That is the story's clock, and it is written down where you can see it: `timetable` in kit.js, in your own pencil, in `wren.call`.
- **Hal is who you talk it through with,** before each train: what happened, what it means, what to do next, in under a minute. `day.ask` on the platform (Hal gives you a timetable with a number on it), `wren.call` from the phone at Wrenchberg's station. Do one at the end of every island from here on.
- **The first big strange thing** is at New Year (`bridge.over`): a note of Wren's on the first post across the bridge, and last summer's fireworks in the harbor, in the water only, with Wren in the boat they go up from. Pim sees it and knows it, and so does Hal, so it is not only in your head. `harbor.js`: everything is on the mirror's layer (`MIRROR`), and the sea's own reflection does the rest; the ripples are calmed for it. The boat is twice its size and 28 m out, because the sea mirrors best what is about 30 m along and looked at low.
- The arc from there: February is the thaw, the biggest one; then she is gone from the water, a dry summer with no way in, and rain in the fall.
- **Walt's soup** (Finn, 2026-12-27: "I really don't get the Walt soup thing. Can you, like, lay that out super, super clearly for me?"): it was never said that his wife had died, nor shown that there are two of him. Here Walt says both that Bea died in December and that he wants one more lunch (`PLAIN.soup`), and each Walt is seen in turn with his name over him, "Walt, from May" and "Walt, from November" (`TWO`, soup.js). Standing Water itself is as it was.
- All the words, the fireworks and the phone are Claude's; Finn hasn't seen them. Not heard, nor tried on a real controller or a phone.

**How the water works** (Finn, 2026-12-27, of the soup laid out step by step: "It makes so much more sense when it's all laid out like that. If there were things that made that all a little bit more clear, that would set the story up really, really well"; then asked for "a little diagram on just like how you jump forward and backward in time with the puddles", which is `/mnt/project-files/story-mode/map/wet-and-dry.png`)
- **Every puddle is one step of half a year.** In dry, a step back; in wet, a step forward, never past today; at home either way goes back. So from a year behind it is two puddles in a row without drying off. This is as Standing Water has it (`kettle` in twice.js: last August, February, home), only said more exactly than "wet takes you home".
- **The last page of the book is where you keep it.** After each chapter you turn to the back, and draw that chapter's part: `rulesPage` in rules.js, words in `RULES`. Three so far: half a year back; dry back and wet forward; two of you in there. A new chapter adds to `ADDS`; the bag's note on the book says the same.
- **Never catch your own eye.** Finn: "there also has to be some why for like why you keep Walt's past double who's at the lake busy ... some like caution around the collision of the past self and the real self", and then: "you just like merge into your past self". So: if you and your past self see each other, there is one of you, and it is the past one who goes on, having forgotten all since; the other never comes home. Walt says it in `soup.ask`; it is why Wren hides from herself in that summer. The words are Claude's.

**Taking a train** (Finn, 2026-12-27: "The area where you press triangle to take the train at Little Ringham Depot to go to Wrenchburg needs to be bigger. I just spent some time like walking around the platform looking for the button to pop up")
- It was a circle of 5 m round `P.gate`, on the road 10 m behind the platform, and the pin was there too. Now `board` in kit.js does it for every train: the pin is on the platform, and the button is there all over the station (`AT_STATION`), on foot or on the bike. Use it for the next train as well.

**What is in your hands** (Finn, 2026-12-27, of the row of held things along the bottom on foot: "For story, I don't think we need this menu anymore. If we have R1 for the select thing, and just like maybe build in some lesson in the game where you have to learn that")
- No row in Story mode (`BARE`); Explore and the told stories keep theirs. R1 held is the wheel as before, D-pad left and right and the number keys still change it.
- The lesson is one line where the row was, "Hold R1 to choose what's in your hands", from the first time you walk about with something to hold until you have picked something that way once (`unlearned`, `learned` in activities.js; `state.wheelKnown`, which goes with the rider). So it reaches games already under way, and is not tied to a scene.
- Whoever hands you something puts it in your pocket, not your hand: taking it out is the lesson. Mo's disc is usually the first.
- The words are Claude's.

**Testing.** `?test&year=PART.STEP`, as `?test&year=dusk.table`. `check.mjs` holds the tables against the files and rides the ways.
