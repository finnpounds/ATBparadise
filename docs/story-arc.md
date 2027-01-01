# Story mode: your own arc, and what each chapter asks

Beside docs/story-mode.md, which has how the scenes are built. Read before writing a line you say.

**An arc of your own** (Finn, 2026-12-28: "the character is just a business-only fix-it person who has no real hobbies, and learns them in the world, and then falls in love with the world he was missing out on. Maybe make him critique the islands "nobody fixes anything" but then you start to realize why." Asked "would it work?"; told yes, with the four rules below; "I like your suggestions here a lot".)
- **The rules.** People do mend things: what a good day needs (a rod, sleds, soup, each other), and they let the rest go. So the job matters and nobody is helpless. The hobbies carry it: you say no because you're working, and are handed the thing anyway. By summer what tempted Wren tempts you. **Nobody ever says the lesson.**
- October: "Fix everything, go home. Shouldn't take long." (`LETTER.then`). You ask Hal why nobody fixed the lamps, and Walt whether nobody fixes anything here ("I fixed my rod on Monday"). "I'm working", "I've got a list to do", "I'm only here to fix things", to Dot, Mo and Pim. Your lines on Little Ringham in October are short and about the job.
- **The bag** (`bag` in kit.js, `bag` in lowthings.js when it opens; one look). It stands packed by your shed the first morning, and Hal says so, once (`MORNING.bag`). In January it is still there and nobody says a word (`bridge.rang`). In July it is unpacked (`low.unpack`) and then hung on a nail (`carry.nail`).
- The rule about the train is where you give in: "I'm going to have to get a hobby." (`TICKET.say`)
- December: "We fixed the sleds." On the gondola you think you should get back, and Edie says the bridge will keep (`CABIN.end`; Wren says the same of her list in May). January: "Can we go again?" is the first thing you ask for that isn't a tool (`SLOPE.bottom`).
- March: Hal says out loud that you could fill it and go home (`HOLE.fill`), and you don't. From then on nobody mentions your going home till the ticket.
- The far end answers the near one: `BEFORE.here` ("Busy."), `HOME2.who` ("Are you in a hurry?" "I was.").
- For new words: you loosen a little each island, and after July you start things without being asked. Don't let anybody explain it, and don't have you regret anything. The words are Claude's and Finn hasn't judged them.

**Not too little said, either** (Finn, 2026-12-28: "For show/tell balance the simplifications earlier on are good, but maybe now too heavy handed. it needs to not lose people.")
- "Say it once, show the rest" (docs/story-mode.md) stands. What went back is what a new player could not have worked out, each by changing a line: whose the book is and that you are Wren while you read it (`BOOK.found`, `CHRIS.leak`); that Gail is a voice on a radio (`PLAIN.book`); that it is October out here and April in there, and that a thing left broken is what makes such a puddle (`STREET.dot`, which March then says outright); which line of the list says "not yet" and who said so (`MORNING.after`); why you think Wren is in a puddle, and what Hal wants from you (`ASK`: ring if you see any sign of her).
- Wren and Joan (Finn playing, 2026-12-28: "Who is Joan, and why does it say Joan went missing? I thought Wren was the one who went missing."): Joan is missing in the book, Wren is missing for real, and in the book you are Wren. Said at the jacket, with both names in one line (`PLAIN.book`); when you meet Joan (`MEET`: "You're Joan. You're missing." "Not yet. It's only October.", which was chapter two's opening); on the train back (`CHRIS.leak`); on the page shown while each chapter loads, "Wren's book, chapter 1" (story.js); and by you to Hal, who draws the likeness (`ASK.think`). Never "she" for either of them the first time in a scene.
- The bike at your shed is Pim's, to mend (`TABLE.home`; Finn, 2026-12-28, took "Somebody's left you a bike" for a present).
- Test for a line taken out: does the next scene still make sense to somebody who missed it?

**Failing a little** (Finn, 2026-12-28: "I like the little button prompt scenes, and I don't want them to ever be that annoying. you should probably be able to fail though, a little".)
- **The rule.** A miss shows, somebody says one line about it, and you go on from where you are. Never a restart, never the same line twice, and after two misses it lets you through whatever you do.
- `snug` in kit.js: held till it is tight, let go in the green; held past the end it slips back, once ("Too tight."). On Pim's bars, the first thing you ever tighten.
- `weld` (weld.js) spits when you push right off the crack ("That's the table."). Three quick pushes at the bellows make only smoke (wren.js `fire`). Tuck the rope too soon and your hand is pushed back out (slope.js `rope`). Let go of the drawbridge's wheel and it winds back, never past the last number they counted (bridge.js `midnight`).
- Already there before: the wrong domino and the wrong key, the horn, the ten-person rope and the brake at Keyhole Arch (winds.js), water that slops (carry.js).
- Pressing once to do a thing stays as it is: Finn likes those. The numbers (68% of the bar, a third of a second off the crack) are guesses.

**A question for every chapter** (Finn, 2026-12-28, "okay good. do that", to: February to May keep their length and all four chapters, and each gets a question of its own, where all four used to end by sending you on after Wren.)
- February: is she all right? Hal asks it in January (`JULY.so`), and you tell him in `THAW.hello`.
- March: then why isn't she back? Asked at the end of February (`THAW.so`), answered at the pothole (`HOLE.where`): she came to fill it, looked in, and never filled it.
- April: who rode out of the puddle on your first night? Asked as you look in (`APRIL.you`), answered by riding.
- May: does she want to come home? Asked at the end of April (`APRIL.end`), answered by Wren (`FAIR.letter`, `FAIR.stay`).
- The book's chapter seven no longer ends on March's "Not yet": Gail says the one that is left had better be watered, which is what July is about (`PLAIN.flat`).
- Nothing was cut from the story or the book.

**A calmer first evening** (2026-12-28. Finn, of a page that said the evening hands you nearly everything at once: "I agree with everything in that artifact. full steam on these corrections".)
- That evening only Finn the horse and the dominoes call out to you. `spoken()` in sidelist.js has when each thing on Little Ringham is first spoken of: on the list of missions, so on the map, on the card by your bed, and by whoever would send you (Dana, to Hobday). Riding up to the others works all the same, and once begun they are on the list.
- The second day brings the rest a few at a time: Mo, Walt and Wren's drawings on the way to the lift; Pim's race, the hat, the record and the tree in your wheel after it; the signs, the letters, Hobday, the kite and the flat by the evening. Which goes when is Claude's guess.
- Dot's signs are the exception: not there at all that evening, because she would be asked for two things at one table, and that is for the dominoes.
- The big tree has the first evening to itself. The small one in your back wheel (`sprout.js`) waits for the second day, after the lift.
- The lessons for the missions list and the tool roll wait for the second day (`window.yearEvening`); the map's doesn't.
- Wren's first drawing is pinned on Harbour Street, before the lamps (`lamps` in dusk.js), and held up at the side as you ride by: no button and no stopping. It was by the station. The other four are where they were, and all five are still told in Wren's order.
- The makers no longer count themselves out loud ("Many Hands · 1 of 5 makers"): the parts on your bike show it.
- Left alone, as the page says: the puddles, the horse, the dominoes, the packed bag, click or no click, and the small jokes. Dee's kendama waits till Finn is happy with how it feels (below).
- Not felt by Finn. The drawing is made in the middle of a ride: how long that holds up a frame wasn't measured on a real machine.

## Where and when (2026-12-29)
(Finn, 10:23 pm ET 2026-12-28, of the month that stayed at the foot of the screen: "maybe just like every time you pop on a train or arrive somewhere, it just like tells you the time of day and the year.")
- One quiet line at the top left as you arrive, for five seconds, drawn with no box: the island or "On the train", then the month, the time of day and whose year. `src/year/when.js` holds it. The month and hour no longer stand at the foot of the screen in Story mode; Explore keeps them.
- Whose year: the story has no numbered one, and the two that get mixed up are Wren's and yours. So it is "Wren's year" up to the October you come, and "Your year" from then on. That wording is Claude's; Finn asked for "the year".
- It says it on the first step of every part, not each time a scene is opened. It takes the place of the part's own opening title, where that was the month. On a train that opens with the book in your hands it waits till you put it down.
- Through a puddle the month comes up as before, now with the time of day in there and whose year under it. Where a scene's own words say it ("April, last year") nothing is added.
- `last`, `before`, `first` and `homeward` say nothing: those scenes tell you themselves.
- A new train needs a line in `TRAINS`; a part whose month is set for the snow or the light and not for the day (the thaw, New Year's Eve) needs one in `NAMED`.
- Not judged by Finn.

## Dee's kendama (2026-12-29): written, shut
(The page Finn agreed to in whole, 10:38 pm ET 2026-12-28: "Dee lends you theirs, right after you fix the lift. This waits for you to say the kendama feels right.")
- **Since 2026-12-30 Dee gives you their spare on High Flange**, in March, with four basic tricks to land (`cups`, dayoff.js; docs/story-islands.md, "The day off is yours to do"), at Finn's asking. So this one on Little Ringham stays shut, or they would give it twice.
- `src/year/deeken.js`, with `OPEN = false`: nothing of it shows. Open it only on Finn's word that the kendama feels right.
- Open, it is this: Dee stands at the top of the little lift, where the race down begins (`record` in sidelist.js), and speaks of the kendama first: three lines, and you have their spare. The first catch, whenever and wherever it comes, makes it yours. Nothing waits for it, and the race is asked for next. Dee's "I had the ball in the other one!" was there already.
- To do as it opens: the kendama branch's card on the tree (`TREE.kendama` in words.js) still sends you to High Flange, and `TEACH.kendama` in learn.js has nobody teaching it.
- Played once with it open: being lent it, the catch (set by hand, not caught), and the race after. Not judged by Finn.

## Wren's story adds up (2026-12-29)
(Finn, 12:22 am ET, of a plot audit: "everything else looks good".)
- **Nobody says February before the thaw.** Hal's calls and New Year's Eve stop a step short (`CALL.so`, `EVE.gone`, `JULY.so`), so it's worked out on your own page (sheet.js), which grows from December's call on. Don't write a line that does the sum for them.
- The back page of Wren's book says how the water works and no longer has a calendar: its puddles are "Here", "Before" and "Before that" (`RULES.places`).
- **The book is true, all of it** (Finn, 2026-12-31: "The book should also just be true. It's confusing to have parts of it be made up"; this replaces "partially autobiographical, but not wholly"). It is the year before Wren came to Little Ringham, on Homespoke: Joan had the job and was lost, Wren went in and got her, and you do the same for Wren. You lived on that street and never noticed (`BEFORE.street`). Emil goes by there on his evening walk (`emil` in before.js). Dates hold: in chapter one Wren gives Joan her jacket back, so has none here; nobody on the other islands has met Joan. Claude's words.
- **How the book reaches you** (Finn, 2026-12-31, of the first two: "that's perfect"). There are two copies. Wren has a clean one on her lap on the last train (`last` in falltrain.js). At your window she writes "For whoever's next." in the front (`BOOK.front`, `sign` in train.js), holds on to it a moment, and lets go; those words are in the front of yours from the first train on. She says "It isn't finished": on the last Saturday she writes the last page in yours, in one shot with no words (`lastPage` in homeward.js). That last shot is Claude's idea and Finn hasn't said yes to it; it comes out by taking away that function and its one call.
- **What she'd forgotten** (`THAW.left`) was the last pothole on her list: Hal says so in March (`HOLE.forgot`). And there is her shovel, still stood where she left it in August (`HOLE.where`; until 2026-12-31 you said she had been back in September and gone in again, which is not what she tells you at the fair). It used to say the summer dried the water up behind her.
- The letter says "all down the line", not "every island": the story has five.
- The words are Claude's. Not decided, so not built: whether new rain on a dried-up puddle starts its half year again, and a puddle that is only a puddle once you've finished there.

**From Finn's first play of it** (2026-12-29: "Overall, this is really playable and nice, though"; what is below is built, and not yet seen again by Finn)
- **The bellows are pumped** (Finn: "instead of ... hold to breathe in, hold to breathe out, it should be like, you know, pump the ... bellows"), in Story mode and on Explore's Wrenchberg alike: `pump` in momentThings.js. A full push heats most, short ones little. Seven or so full ones light it; how fast it fills is a guess.
- **"My boots are wet"** shows your lap, legs and boots, not boots alone (Finn: "It's just disembodied legs"; `old` in train.js).
- **The summer behind the lamp on Wrenchberg's hill has an edge** (Finn: "make sure that the quests and stuff aren't active ... once you get outside of a certain little zone, it just teleports you back and tells you to shut the door somehow"; `lamp` in snowjobs.js). 98 feet off you hear the little door; at 157 feet it fades and you are by the lamp, on the bike. Both are guesses. `D.apart` leaves only the lamp's own prompts and its one mission while you are through.
- **New Year's bridge** (Finn: "think about like continuity and when the bridge is up and the bridge is down"): half up on the deck, wound up at the countdown, and up in every shot till it comes down in `over`; it used to shut by itself under "January" (`span.up` in bridge.js). The evening's clock only goes forward. In a scene set in the October you came it stands half up, even after you have mended it: `ask(f, true)` in drawbridges.js moves it with nothing seen.
- **Fireworks**: Finn asked if the talk of them holds together. It didn't: Dot called New Year's the best fireworks they'd had, minutes before you see July's. Now it is the best New Year's; last New Year's was a candle.
- **The evening by the fire in January** (`fire` in slope.js; Finn, 2026-12-30, of "Who are all those people?" and "They've been walking up it since August": "just does not make any sense ... could be replaced by something way better, like just about how the skiing was fun that day"). The whole island coming down behind you with lights is gone, and nothing later leaned on it. Now your legs don't work, that's how you know it was a good one, and Frank wants one more: you light the lantern, and the three of you go down (Wendell isn't in it since 2026-12-31). The step keeps its id, so a save standing on it carries on.
- **The co-op house** (Finn, 2026-12-30, of Edie at your door on Wrenchberg: "makes 0 sense"; and "make it clear that your house is ... like the co-op house where you can stay or sleep. And there's all the bikes and the fire and the chilling space on like all the islands"). One idea, told the same way everywhere (garage-shops.md, "The co-op house"). Dot says you are staying there, the first evening; Edie walks you to Wrenchberg's, and in the morning says there is one on every island while you look over at the couch, the fire and the bikes. In `snow` (wren.js) the yard was never drawn, only a bare wall, because it goes up where the bike has been: a scene set there calls `D.host.yard(GARAGE)` each frame. Frank's news waits till the gondola as before; that the weather comes off The Big Ring is said there now, after it. The cabin in January is the one other bed, and says why: the thaw starts beside it. The words are Claude's; not yet seen by Finn.

## Fewer people (2026-12-31)

Finn, 2026-12-31, of the whole story: "definitely too many people". Shown who would take whose lines, Finn picked "Merge them all". Who speaks in the main story now:
- **Old Chainstay is Casper, Zelda and Olive.** The leaning house is Casper's (`low.leg`; it says PLUMB on it, so that is the rest of his name, and Mrs. Plumb is out of the way while you mend it, `HIS` in low.js), with Zelda on the winch. Olive has the pump alone. Casper has the spare room, the bath the Fish goes in, and "Tuesday."; Zelda has Lottie's lines in May (`LAKE`) and stands by the phone. The card said Olive would have the house; she can't be under it and at the pump in one afternoon, so it went to Casper.
- **Wrenchberg: Frank opens the rope and you tuck it in** (`SLOPE.worn`), and Edie does the talking. Round the fire and down by lantern it is Edie, Frank and you.
- **The four winds have two people each whom you know**: Frank and Edie at the horn (she hears it), Dee and Mo with the paper fish (nine times; "I make it two."), Walt on his rock with Dot, Casper and Zelda with a borrowed boat, because their lake is dry; Casper sails off in it, fishing. The other four on the rope, and whoever stands about in a crowd, say nothing.
- Everybody else on those islands is still in town, or has a thing to do besides. Wim, Ferris, Linnet, Philo, Augusta and Leopold keep their scenes. A new scene gets somebody from this list before it gets somebody new.

**The puddle rules, said just before they are needed** (Finn, 2026-12-31: "some well-placed redundancy on the puddle rules would be good"). January: "You only get in if you've left something there.", as your hand stops on the bottom (`GLOVE.only`). April, before you ride in: what you're holding goes with you (`APRIL.hold`), Pim can't come, having left nothing in there (`APRIL.way`), and home is the way you went in, before it dries up (`APRIL.home2`); in there, that a puddle in it goes back half a year more (`APRIL.more`). July, on the phone: if Lamp Lane dries up, Wren's way home is gone (`LOW.call`). March (Pim) and May (the ball) had theirs. Nobody says two of them in a row anywhere else.

**The side quests' openings** (Finn, 2026-12-31, of varying them: "yes, that's all correct"). About half were the same joke: an odd line, your short question, a deadpan answer. Fourteen of those open another way now: you speak first, or nobody asks anything. Keep that shape for one in four at most.

## Wren's loop (2026-12-31)

Finn, 2026-12-31, 2:05 am ET: "what is wren's full arc? how does she stay in the past ... does she keep going through the puddle over and over again in the fall? this is a little weak but it's on the right track. so you move on, and never enjoy anything, and the puddles lead you through a story where you learn to over time." Then "yes. do it" to what follows, and "Build all seven" on the audit's card.
- **She can't let a day end; you never let one start.** She has had three summers: the real one, and two more by riding into the last pothole each August. She goes in twice. The third August she goes round it, and has the first fall she has had in two years; in October you fetch her on the last train. It is all one line of time, and nothing you did changed anything.
- **You see those three nights as her** (`august.js`, words `AUGUST`): `ball.aug1` and `ball.aug2` between the three times she has the same day at the fair (which are now steps of their own: `best`, `second`, `third`), and `homeward.round` before the first evening. Each August there is one more of her about. "I know all of it" is why she goes round; "I don't KNOW! I've never had this one!" (`race.now`) is the same thing, glad.
- Finn, 2026-12-31: "can't you check wren's lines?" At the fair she no longer tells you what you are about to play: asked why she went in, she says only "I only meant to look" (`FAIR` `why`), and the first August shows the rest. "I went in twice" stays, since it is why it takes a lot of rain, and "I know all of it" is said twice on purpose.
- They are played on the island you are on, since a scene can't change maps: the first two on a gravel path on High Flange (`LANE` in best.js) made up like the lane at home, close in, at night.
- **Goodbyes.** Hal's letter says goodbye because Hal never got to; you say you never do (`APRIL.never`), and nobody saw you off (`BEFORE.off`). At the end the ticket is there and back, Hal has one too, till Sunday, and the two of you say it (`HOME2.bye`).
- **At each of the four winds is a yellow tag of Wren's**, dated in last September, read once that wind is back (`tagged` in winds.js; `WINDS.tags`, in the order you go, whichever that is). It is how you find out she didn't go back in.
- Pim has outgrown the bike you mended (`race.knees`), and you raise the saddle about an inch.
- May opens on Wim up in the judge's chair over an empty ring (`FAIR.where`), so it isn't March's scene over again.
- Claude's: all the words, the dates, where, how long. Not seen by Finn.

## Find Wren (2026-12-31)

Finn, 2026-12-31: "there should be better notes you take on "where is wren" and maybe one of your tasks when you get to the island is find wren? but that might not make sense with the plot? or maybe it does."
- You start it at the end of the first evening, once you have seen her in the square: the back of the envelope the job came in, in your own hand (`findwren.js`, `FIND` in words.js). Each line is written once the step it comes from is behind you (`after`), and crossed out once the step that shows it was wrong is (`not`). In your pockets, on the list of missions with the last thing you still believe, and ticked on the last train.
- A new line is written where you can see it, small and to the right, when you next have the island to yourself and nobody has spoken for six seconds. The first and the last are held up in the middle, with a button.
- The list and the search pull against each other: every repair dries a way in to her, and you find that out in March ("I shut all the others").
- It doesn't take the place of your page of months (sheet.js): that is when, this is where. Neither says February before the thaw.
- A save from before it has the lines it ought to at its next free stretch, all at once.

## Everybody's why (2026-12-31)

Finn, 2026-12-31: "every character needs to have a why for their motivations, is that clear now?" It was for most. The whole list, with the scene each is seen in, is at the front of STORY.md (written in `HEAD`, tools/storynotes.mjs): a new person needs a row there, with a scene in the last column but one.
- **You** had no why at all. Now: once it all works nobody needs you, so you go first (`MORNING.bag`); you left home the same way (`BEFORE.off`, "There was nothing left to fix."); and at the very end there is nothing left to fix, and Pim wants to know about next Saturday (`HOME2.none`). The loose board comes after that, not instead of it.
- **Pim** asks about Saturday because Wren said "when the list's done" as well, and went (`march.ring`).
- **Joan**, in the book, was putting the cones out in the snow, and sat down for a minute (`PLAIN.real`; Standing Water itself is as it was).
- **Wren** is on The Big Ring that September looking for the rain that gets her home (the first of `WINDS.tags`).
- **Wren is scared of what comes next** (Finn, 2026-12-31: "Wren represents someone who like just wants to live in the past and have the same summer over and over again, and is sort of like scared of moving forward"). Said once, over the last pothole: "What if that was the good one?" (`AUGUST.last`). October answers it with "I've never had this one!"
- **How Wren knows the rule** (the same message: "it's never, like, said how Wren figures that out"): "Emil told me." (`BEST.bea`). Bea's own why: story-water.md, "Emil and Bea".
- Claude's words, not yet seen by Finn.
