// What STORY.md says that can't be read off the code (tools/storybook.mjs): in each step, what happens and what you do; what it sets up; what it pays off; and what is written on paper in it (reads: where in words.js).
// Written by hand. Change it in the same commit as the scene. A step that has no name in the game is a stretch between two scenes, ridden as you like.
export const HEAD = `# Story mode, start to end

Every scene of Story mode in the order it is played, with every line. Finn, 2026-12-31: "a story .md file that keeps everything-cutscenes and all-fully in order and organized".

**Don't edit this file.** The lines are pulled out of the game by \`node tools/storybook.mjs\`, and what is said about each scene is in \`tools/storynotes.mjs\`. Change either and run it again. It holds the end of the story.

- **[ ... ]** a title on the screen. ▸ *...* a button, and what it does. ◎ somewhere to go. "..." something else on the screen. Words with no name in front of them are yours.
- Where a scene can go two ways (you are seen, you miss, you lose), both ways are here, one after the other. Things said over a shop's counter, and what you choose to do besides, are left out.
- \`dusk.lamps\` and the like: the step's id, which finds it in the code and in a save.

## The story in one page

You take a job on Little Ringham because Wren, who had it, rode off one night in August. You mean to fix five islands' worth of things and go home. Wren also wrote a book, and all of it happened: Joan had the job on Homespoke, and was lost, and Wren went in and got her. In the book and out of it, a puddle is a promise nobody kept: say you’ll fix something and don’t, and there it is, half a year behind, and only you can get in. You fix the lamps, the lift, the signal, the drawbridge and fourteen ski lifts, and in puddles you keep seeing Wren, last summer, having a lovely time. What you mend dries up the puddle beside it, so by spring one way in is left: the last pothole on Wren's list, marked "not yet". You go in through it, and find out who it was in the yellow jacket on your first night: you. Then you find Wren, two puddles down, at last year's fair, on the best day of the year, which Wren has now lived twice. Wren can't just wait for you: nobody has seen Wren this year, so that isn't what happened. Wren agrees to come home, but it takes a lot of rain and there has been none since April. So you stop fixing for a while, keep the last puddle alive with buckets, find out where the wind went and then the rain, and let it out. Wren gets on the last train. The two of you go back past your own first day, plant the book that brought you, and ride home through the last puddle. You fill it in together. Then there is a ticket home, good any day, and a loose board on the bridge.

## Who is in it

| Who | Wants | Why | Where you see the why | Where they end |
|---|---|---|---|---|
| You | To fix everything and go | Once it all works, nobody needs you, so you leave first. You did the same at home. You can tell Wren what there is to come home for, and still not have time for it yourself | \`day.morning\`, \`ball.close\`, \`july.boat\`, \`before.window\` | Nothing left to fix, and Pim wants to know about next Saturday |
| Wren | One more day of the best summer there was | The last pothole filled is the end of summer. “What if that was the best summer I’ll ever get?” And all of it is still there in the water | \`ball.best\`, \`ball.aug1\` | Home, on a day nobody has seen yet |
| Hal, station | To have said goodbye | Wren left one night without a word: "She never left me one" | \`bridge.over\`, \`april.light\` | Wants the goodbye back, and goes away till Sunday |
| Pim, 8 | You, on a Saturday | You fixed the bike. Wren said "when the list's done" too, and then was gone | \`dusk.stand\`, \`march.ring\` | Races you on a Saturday |
| Dana | Somebody to ride the bike she saved, and to know how they like to sit | A bike just wants to go out, and nobody had asked for one | \`dusk.platform\`, \`dusk.bike\` | "I SAID you would" |
| Dot | Her tulips, and a game that gets finished | It has been stuck since Tuesday; the drain keeps the water in and the shops out | \`dusk.table\`, \`dusk.street\` | "Don't start. They're racing" |
| Walt | His spot on the bridge | It is the one place where nothing moves | \`dusk.yours\`, \`bridge.deck\` | It was a six |
| Nell | Her boat out | She came in for bread in August | \`bridge.deck\` | Out |
| Edie | The lifts going | Frank was the champion, three times, and there is snow | \`slope.down\` | Hears him |
| Frank | One more run | It is snowing | \`slope.fire\` | Snow, and nobody gets up |
| Ferris | His fire back | Without it he has nothing to do and no idea what month it is | \`wren.fire\` | Brings the fire |
| Dee | One more catch, and somebody to teach | It is the best day there is, and she has a spare | \`day.lift\`, \`march.cups\` | Ninety-one |
| Mo | To see it go IN | It goes IN | \`march.throws\` | "I make it forty" |
| Wim | The ball back up | He was sat there when it fell, and there is nothing to judge without it | \`march.change\`, \`fair.axle\` | The fair is open |
| Casper | To fish for the Fish, not to catch him | Nineteen years: "Hello, you" | \`low.fish\` | "Any minute" |
| Zelda | The house straight | Everybody else's is | \`low.jobs\` | It is |
| Olive | Water in the pump | No water, no coffee. No coffee, no town | \`low.jobs\` | On the house |
| Linnet | Her plane off the ground | She landed for lunch in May and the lake went | \`low.jobs\`, \`sky.stuck\` | Floating |
| Philo | Somebody for the other handle | It takes two, and everybody else went in out of the rain | \`sky.valve\` | The sun |
| Augusta and Leopold | To be right about the vane | The wind has stopped, and each of them knows why | \`winds.still\` | Rained on |
| Bea, in the book | Peas for the soup | It was December, and there they were in the puddle. “It’s only peas.” Nobody had told her the rule | \`soup.ask\` | Nowhere: there is only the Bea of that June |
| Emil, in the book | One more lunch with Bea | They only went in for peas, and nobody had told them the rule. He came out on his own | \`soup.ask\` | Has it, and lets the puddle be filled |
| Joan, in the book | To get everybody home | She digs the holes and lights them so people can find the way, and sat down in the snow putting the cones out | \`real.found\`, \`flat.four\` | Fetched home |
| Gail, in the book | Joan back, then the road closed | It is her crew | \`real.heat\`, \`flat.gravel\` | All but one |

## The rules of the water

1. A puddle shows the same place half a year earlier. A puddle in there goes back half a year more.
2. Say you’ll fix something and don’t, and you can get in. Nobody else can, unless you carry them. Everybody can see in.
3. You come home the way you went, before it dries up.
4. What you are holding comes with you.
5. Your past self is in there. Never catch your own eye.
6. Fix it, and it closes.
`;
export const PARTS = {
  out: 'October. The train to a new job.', book: 'Inside the book. You are Wren, in April, and it is October in the puddles.', in: 'Off the page and off the train.', dusk: 'Little Ringham, the first evening. October outside, April in the puddles.', day: 'Little Ringham, the next day.', over: 'November, and then all at once December.', nights: 'Inside the book. A night shift in October.', arrive: 'Off the page again.',
  wren: 'Wrenchberg, December. June in the puddles.', bridge: 'Little Ringham, New Year’s Eve at five in the afternoon. July in the puddles.', slope: 'Wrenchberg, January.', thaw: 'Wrenchberg, February. August in the water.', aboard3: 'The train to High Flange.', soup: 'Inside the book. May outside, last November in the puddle.', mild: 'Off the page, and it is spring.', march: 'High Flange, March. A day off.', hole: 'Little Ringham, April. One puddle left.',
  april: 'Little Ringham, April. Into last October, and home.', fair: 'High Flange, May, and nothing is happening.', aboard4: 'The train to Old Chainstay.', real: 'Inside the book. July outside, January in the pothole.', lake: 'Old Chainstay, May. The lake is full.', ball: 'High Flange, May: into November, then into last May, and home.', july: 'July. The train to a dry lake.', low: 'Old Chainstay, July. The lake is gone.', aboard5: 'The train home.', flat: 'Inside the book, its last chapter.', tank: 'The slow train home, with a lake on the back.', carry: 'Little Ringham, July. The last puddle is the size of a plate.', sept: 'September. The train to the island the weather comes from.',
  winds: 'The Big Ring, September. No wind since April.', sky: 'Old Chainstay, October 1. All the rain there is, in one cloud.', wet: 'The Big Ring, the same day, and it rains.', last: 'The last train of the night.', before: 'Homespoke, a year ago, the night before you left.', first: 'The train of the first chapter, from the seat behind.', homeward: 'Little Ringham: last October, and then this one.',
};
const R = (doing, sets, pays, reads) => ({ do: doing, ...sets && { sets }, ...pays && { pays }, ...reads && { reads } });
export const NOTES = {
  'out.seat': R('Rain on the window. You read a letter that gives you the job, take out a book by Wren that was in the same envelope, open it and fall into it. In the front somebody has written “For whoever’s next.”', 'who wrote that, and who put the book in the envelope; the two newspapers in the seat behind; “then you can go home”.', '', ['LETTER.lines', 'BOOK.first']),
  'book.road': R('You are Wren, late, on a bike in the rain. You learn to pedal and steer.'),
  'book.shed': R('A jacket, a list and a radio on three nails. You take all three.', 'the yellow jacket; Joan, who had the job before and is missing, as Wren is for you.'),
  'book.splash': R('Somebody in a yellow jacket rides out of a puddle and soaks you.', 'that people can ride out of puddles; the same thing happens to you tonight for real.'),
  'book.fill': R('You look in the first pothole, see last fall, and fill it with gravel.', 'the first rule: half a year behind.'),
  'book.walt': R('Emil sits by his pothole and won’t have it filled. His wife is in it.', 'Emil’s lunch (chapter three) and his pothole (chapter five).'),
  'book.feel': R('A ride down, learning front and back brakes.'),
  'book.climb': R('Two planks to hop on the flat, then the hill in an easier gear, up to a pothole with water in it.'),
  'book.three': R('You can’t see the bottom of this one. You said you’d fix it, so you can get in. You go through.', 'the rule: you get in if you said you’d fix it; Edie says it again in January, and you tell Pim in April.'),
  'book.meet': R('October. Joan, not missing yet, says it is her jacket and that the puddle is drying.', 'come home before it dries.'),
  'book.down': R('Down the hill through every puddle, and home. Emil asks whether she was in the chair.', 'Emil and Bea.'),
  'in.stop': R('The chapter ends. You draw the rules on the last page. Your boots are wet. Chris, across from you, says hello to somebody behind you, but there are only two newspapers. An orange.', 'the two newspapers are you and Wren.', '', ['BOOK.last']),
  'dusk.platform': R('Hal meets you with Wren’s list. Nobody has fixed the lamps since August.', 'nobody minds that nothing is fixed; “five islands”.', '', ['LIST.rows']),
  'dusk.bike': R('Dana gives you your own bike and you choose the bars, the rings and the click.'),
  'dusk.lamps': R('You ride past six dead lamps and each comes on. Somebody in a yellow jacket rides out of a puddle: “Evening!”', 'who that was: you, in April. Who said “Shh”: you again, in the grass with Wren, a year later.', 'book.splash'),
  'dusk.table': R('Dot and Walt are playing dominoes in the dark. You play Dot’s turn.', 'whether it was a six (homeward.saturday).'),
  'dusk.stand': R('Somebody has left you a bike to fix. You try three keys and straighten the bars. It is Pim’s. You are paid a marble.', 'Pim, who follows you all year.', '', ['NOTE']),
  'dusk.tree': R('Pim shows you the bare tree in your yard. Wren’s, in the puddle, is hung with things.', 'you learn a thing, it goes on the tree; “I’m only here to fix things”.'),
  'dusk.loose': R('The evening is yours. There is a card for what else there is to do.', 'the “cat” at the window: you, being followed (april.behind).'),
  'dusk.yours': R('The drawbridge is stuck half up. Walt fishes off it. You need a welder, and he says where. You can share your orange.', 'the welder; the storm drain in the square.'),
  'dusk.wet': R('It rains, and the puddles in the town grow.'),
  'dusk.street': R('The square is flooded, with last April in the water and a kid riding through it with a kite. You clear the drain and it goes. On the back of the envelope the job came in you write “Find Wren?”', 'mending a thing dries its puddle; the envelope (findwren.js), which gets a line an island.'),
  'dusk.after': R('To bed.'),
  'day.morning': R('Hal wakes you, gives you wrenches and has you turn the list over. The last thing on it says “not yet”. Hal says to leave it: Wren said she’d do it herself.', 'the last pothole; the packed bag.', '', ['LIST2.rows', 'LIST2.foot']),
  'day.up': R('You ride up to the lift, with Pim racing you to a corner nobody named.', 'the race.'),
  'day.lift': R('Dee is stuck at the top of the lift with a kendama. You free the big nut.', 'ninety catches, ninety-one on the last Saturday.'),
  'day.round': R('Free, as far as the signal.'),
  'day.signal': R('A bird has nested in the signal, in timetables. You move the nest and the light goes green. Ines gets off a train she has been on since August.', 'Wren was on the last train through.'),
  'day.rest': R('Free. The train goes once three things are on your tree.', 'you can’t leave without learning something.'),
  'day.ask': R('You tell Hal what you think: Wren rode into a puddle. Hal gives you a number to ring.', 'the calls to Hal; the timetable whose back becomes your page.'),
  'over.late': R('The train is so late that December arrives on the way. You read on.', '', '', ['BOOK2.first']),
  'nights.light': R('You are Wren. One pothole glows, and you ride in.'),
  'nights.shift': R('October, at night. Joan has a list for you of holes to dig.', 'the potholes in the book were made on purpose, by Wren.'),
  'nights.dig': R('You dig the hole you filled in April.'),
  'nights.bucket': R('You carry a bucket of water back level.', 'carrying water to the last puddle (carry.finn).'),
  'nights.pour': R('Joan asks how many holes you want. Eight. Seven is “not yet”. You sign for them.', '“not yet”.'),
  'nights.sunrise': R('Home through the pothole before the sun dries it.'),
  'arrive.old': R('Wet again. You write what you know on the last page. The train stops at Wrenchberg.', '', '', ['BOOK2.last']),
  'wren.rain': R('Rain, night, and one puddle with summer in it. Edie steps in it and gets a wet foot.', 'not everybody gets in; Edie walks you, all the way, to bed.'),
  'wren.snow': R('It has snowed. Edie wants the lifts fixed and you want a welder. A trade.', '“I’ll fix it.”', '', ['LIST3.rows']),
  'wren.out': R('Down to the lake, to a motor that hums.'),
  'wren.hum': R('The puddle by the motor has no bottom for you, who said you’d fix it. It has for Edie. You open the motor and take out a gear with a cracked tooth.', 'the rule, seen before it is said aloud (slope.glove).'),
  'wren.carry': R('Up the river to the ironworks, with the gear.'),
  'wren.fire': R('Ferris’s fire has been out for months. You pump the bellows slowly till it wakes, and weld the tooth.', 'the welder.'),
  'wren.back': R('Back to the gondola.'),
  'wren.ride': R('It goes. You ride over the lake in it with Edie and Frank. Frank says it snowed.', 'the weather comes off The Big Ring.'),
  'wren.end': R('Free, as far as the station. You have the welder.'),
  'wren.call': R('You ring Hal and begin the page: October was April, December is June.', 'August is coming.'),
  'bridge.race': R('Pim runs you through the town. Midnight is at five.'),
  'bridge.deck': R('The whole town is on half a bridge with lanterns. Nell’s boat has been shut in since August.'),
  'bridge.weld': R('You weld the crack. The sparks do for fireworks.'),
  'bridge.midnight': R('You wind the bridge up to their counting. Nell sails out. Pim pays you a marble.'),
  'bridge.over': R('First across. There is a note from Wren for whoever mended it: keep reading. In the water you see the July fireworks, and Wren.', '“So she’s in there.” From here you are looking for Wren.', 'the drawbridge (dusk.yours).', ['EVE.note']),
  'bridge.after': R('To bed.'),
  'bridge.rang': R('January. Edie has rung about all the other lifts.'),
  'bridge.go': R('To the train.'),
  'slope.van': R('Edie and Frank fetch you in the bread van.'),
  'slope.rope': R('The lift’s rope is worn through. Frank opens it and you tuck the end in: it takes two.', 'things take two (the valve, the last pothole).'),
  'slope.lifts': R('Fourteen lifts, faster and faster, and then all of them at once.'),
  'slope.up': R('Up in a chair with Frank, on Wren’s skis. Frank taught Wren to ski backward.', 'one of the things Wren can do now (ball.close).'),
  'slope.down': R('Your first run, behind Frank.', '“Can we go again?” is the first thing you ask for that isn’t a tool.'),
  'slope.fire': R('A fire at dusk. Your legs are done, Frank wants one more, and it starts to snow.'),
  'slope.glove': R('A tree of lost gloves, and a branch of it Wren said she’d fix and never did. So the puddle under it is hers, with July in it. You give her glove back. She has two on already: it comes up again with a label, “Who’s this??”, and you keep it. You tie up the branch, and the puddle goes.', 'the rule about puddles, start to end; why you can’t follow her in.'),
  'slope.rest': R('To the telephone.'),
  'slope.ring': R('Wren told Hal about that glove in July. So it had already happened.', 'nothing you do in there changes anything: it already did.'),
  'slope.after': R('Free, till you go to bed in Edie’s cabin.'),
  'slope.sheet': R('You can’t sleep. You lay your months over Wren’s, fold the paper along the water and hold it to the lamp. Tomorrow is the night she left.', 'thaw.'),
  'thaw.rain': R('Rain in the night. The snow goes, the water it was comes up over the street, and every lamp goes out.'),
  'thaw.out': R('You ride on two inches of water, with last August’s street party lit up in it, and Wren riding where your reflection should be.'),
  'thaw.two': R('Wren looks down. You hold up the glove you kept, and she is wearing the other one. Somebody calls and she goes.', '', 'slope.glove'),
  'thaw.lights': R('Only water, and northern lights in it. You ride from light to light.'),
  'thaw.dry': R('Morning. Everybody saw. It was the night she left: she had forgotten something.', 'what she forgot: one pothole (hole.look).'),
  'thaw.rest': R('To the telephone.'),
  'thaw.ring': R('Hal works out her way home that night, and asks why she isn’t back. High Flange: she went every year.', 'why isn’t she back?'),
  'thaw.after': R('To the train.'),
  'aboard3.take3': R('One chapter to go before High Flange. You read.', '', '', ['BOOK3.first']),
  'soup.ask': R('Emil tells you how he lost Bea: she wanted peas for the soup, it was December, and there were peas in the puddle. Neither of them knew the rule. She looked at herself through her own window, and was gone. Now he tells you: you can’t look at yourself in there. He wants one more lunch with her, and there is a last November to have it in.', 'why you never catch your own eye; why nobody should stay.', 'book.walt'),
  'soup.ride': R('Emil on the back, through the puddle by the Mill Pond.'),
  'soup.lake': R('You keep last November’s Emil at the lake, skipping stones, so that May’s can have his lunch. He guesses, and lets him.'),
  'soup.window': R('Through the window, Emil and Bea have lunch. She knows which one he is.'),
  'soup.home': R('Home. “She knew it was me.”', 'peace, for Emil: he can let the pothole go.'),
  'mild.snow': R('The window goes from winter to spring. The conductor talks about the fair in May.', 'the fair.', '', ['BOOK3.last']),
  'march.come': R('Off the train at High Flange. It is too quiet.'),
  'march.change': R('The town’s big ball has fallen off its statue into its own puddle. Wren came every May. It is March, and there is nothing on the list. Dee takes your hex key till four.', 'the ball; the fair; the train at ten past four.'),
  'march.cups': R('Your first kendama, by the statue.', 'Wren learns the same trick from the same person (ball.best).'),
  'march.east': R('East, to Mo and the chains.'),
  'march.throws': R('Discs, at the chains.'),
  'march.up': R('Up to Topmount.'),
  'march.sits': R('A few seconds down the long road sitting on a longboard behind Dee. Then Dee gives you the board.'),
  'march.stands': R('Down it standing.', 'the long road, stood up, as Wren (ball.best) and with everybody (ball.down).'),
  'march.four': R('It is four already. You mended nothing, and forgot about the key. You have missed your train.', 'you are changing.'),
  'march.rest': R('To the telephone.'),
  'march.ring': R('Hal puts Pim on. Every puddle at home is dry but the one on your list. Pim asks if you are ever there on a Saturday.', 'mending dries them; the Saturday race.'),
  'march.after': R('To the train.'),
  'hole.home': R('Off the train. Pim has counted: all dry. Every one of them dried because you mended what it stood by.', '“I shut them” (hole.look).', 'dusk.street: mending a thing dries its puddle.'),
  'hole.lane': R('After Pim, past where every puddle was.'),
  'hole.look': R('The last pothole. October is in it, and Wren’s shovel. Hal has brought gravel: fill it and you can go home. It is the only way in, and the only way out. You write “not yet” and leave a light on.', 'the light that isn’t there in the morning.', 'the pothole that says “not yet” (day.morning).'),
  'hole.after': R('To bed.'),
  'april.light': R('Your light has gone and the yellow jacket lies in its place. The night you came is in the water, with you in it. Hal gives you a letter for Wren: goodbye. You never say it either.', 'who took the light and left the jacket (homeward.through); the letter (ball.before); saying goodbye (homeward.ticket).', 'the jacket, the lamps, the “Evening!” of the first night.'),
  'april.in': R('You ride out of the puddle, past yourself. “Evening!” That was you.', '', 'dusk.lamps'),
  'april.behind': R('You follow yourself through the town without being seen.', '', 'the “cat” (dusk.loose).'),
  'april.street': R('Nothing. (Until 2027-01-02 you went on from here to the April before, and met Wren. The id stays, for saves.)'),
  'april.wren': R('Nothing. (The same.)'),
  'april.back': R('Home through the same puddle, before it dries.'),
  'april.jacket': R('Wet through. It was you. Wren wasn’t in there: by October Wren had gone. Before August Wren was at the fair. Hal hangs the jacket up, and you keep the letter.', 'ball.before; the dry jacket (homeward.two).', 'dusk.lamps'),
  'april.after': R('To the train.'),
  'fair.axle': R('May on High Flange. Wim is up in the judge’s chair with an empty ring to judge: no ball, no fair. The puddle under the ball has November in it.', 'your way to Wren.'),
  'fair.towns': R('You mend the wheel with Dee and the lift with Mo. The rope for the ball is too short.', 'the long rope.', 'the bad bearing and the bad link you noticed in March.'),
  'aboard4.take4': R('You read on, to Old Chainstay.', '', '', ['BOOK4.first']),
  'real.heat': R('July, and ninety-six. Gail sends you out for Joan, who went missing in January. It is snowing out of a pothole.'),
  'real.up': R('Up to where the snow comes from, and in.'),
  'real.cones': R('A white road, from cone to cone.'),
  'real.found': R('Joan is sitting in the snow. You put the jacket on her.', 'somebody went and got her: what you do for Wren.'),
  'real.ice': R('Over the ice, with Joan on the back, to the gap with July in it.'),
  'real.july': R('Out. “So that’s where I went.”', '', 'Joan, missing (book.shed).'),
  'lake.full': R('A lake up to the boards. Casper, Zelda, and somebody fishing for the Fish.', 'how much water there is, before it goes.'),
  'lake.rope': R('The rope for the fair is the one Wren swims to the end of. You haul it in. A seaplane lands, and there is a town in the sky.', 'the long swim; Linnet’s plane; Topcap.'),
  'lake.after': R('Back to the train with the rope.'),
  'ball.ball': R('Everybody pulls, and the puddle starts to go. If the ball goes up you lose your way to Wren. They hold it.', '', 'mending a thing dries its puddle.'),
  'ball.storm': R('Last November, in the storm that brings the ball down behind you. In its dent is a second puddle, with the fair in it.'),
  'ball.before': R('Last May, and the whole fair going. You find Wren for the first time, with another Wren a little way off. You ask why she went in, and she only meant to look. You give her Hal’s letter.', 'why did she go in? You are about to see (ball.aug1). The letter (homeward.two).', 'Hal’s letter (april.light).'),
  'ball.best': R('You are Wren, last summer: she takes the spike from Dee.', '', 'what you learned here yourself in March.'),
  'ball.aug1': R('Wren, that August, with a shovel, at the last pothole on her list. Filled, that is the end of summer, and it might be the best she ever gets. She looks in. It is snowing, and the whole summer is still to come. She puts the shovel down and rides in.', 'the shovel is where you found it (hole.look).', 'why did she go in?'),
  'ball.second': R('The same day at the fair, and her first self is there, learning the spike. So this time it’s a disc, from Mo.'),
  'ball.aug2': R('Nothing. (There was a second August here while there were three of her. The id stays, for saves.)'),
  'ball.third': R('Still the second time: the long road, stood up.', '', 'march.stands'),
  'ball.close': R('Everything she can do now. Then one of the others comes close and she starts to go thin. She knows why: Emil told her about Bea. You ask what happens next, and she knows all of it. There is a summer she has never seen, and what if it’s all uphill from here? You talk her round with what might be out there. What does it is Pim, who is getting fast. She promised Pim a Saturday, and has had a dozen since, from February to May over again. You ask her just to wait for you, and she can’t: nobody has seen her this year, so she didn’t. She will come, when it rains.', 'it has to rain, a lot; Pim, getting fast (july.boat; homeward.saturday).', 'Bea (soup.ask); “Wren said that” (march.ring).'),
  'ball.home': R('Home by both puddles before they dry.'),
  'ball.lift': R('They pull again. It sticks, and the 4:10 does the rest.', '', 'the train at ten past four.'),
  'ball.down': R('Everybody, down the long road by lantern.', '', 'march.stands'),
  'ball.after': R('The fair is on, for as long as you like. Then the train.'),
  'july.boat': R('Pim is fast now and wants a race. You want to finish the job first, so you say Saturday, and Pim gives you a paper boat for it. The land outside goes brown.', 'the Saturday you miss.', 'ball.close: what you told Wren to come home for.'),
  'low.stilts': R('A fishing town thirteen feet up with nothing under it. The Fish goes round in what is left. The rain is all in one cloud.', 'the wind and the cloud.'),
  'low.jar': R('In a jar on the lake bed is a drawing from Wren: her on top of the lake, you at the bottom, a year apart.', '', 'she said she would be on Old Chainstay.'),
  'low.jobs': R('You put a foot on Casper’s leaning house and prime the pump.', 'the pump, for the water you take home.'),
  'low.fish': R('Everybody carries the Fish to a lake that still has water, in a bath.'),
  'low.pool': R('Where the Fish was is a letter for Hal. You don’t read it.', 'carry.pour'),
  'low.summer': R('“Just tonight, then.” Days go by: supper, swimming, one more day.', 'you, doing what Wren did.', 'the bag; “I’m only here till the list’s done”.'),
  'low.bag': R('You unpack your bag to the bottom, for the first time.', '', 'the packed bag (day.morning).'),
  'low.quay': R('Another morning.'),
  'low.call': R('Hal rings. The last puddle is down to a dinner plate. If it dries up, Wren can’t get home.', 'the one thing that can still be lost.'),
  'low.buckets': R('Out in the middle of the dry lake are two buckets, weighed down with stones: Wren’s, left for you.'),
  'low.fill': R('Kettles, everybody. The whole town fills a tank on a train.'),
  'low.after': R('To the train, with a lake on the back.'),
  'aboard5.take5': R('The last chapter there is.', '', '', ['BOOK5.first']),
  'flat.gravel': R('Joan is home, so the potholes can go. You fill them together.'),
  'flat.five': R('The fifth, full of birds.'),
  'flat.three': R('Joan stands in one for once.'),
  'flat.four': R('The fourth, after dark. Leave it a bit open, somebody might want to find it.'),
  'flat.mine': R('Emil’s. There is one chair in it now, and he says do mine. He moves the chairs into the road. The seventh stays open: somebody might want it.', 'the last pothole, watered.', 'book.walt; soup.home.'),
  'tank.night': R('Home at a walk, so as not to slop.'),
  'carry.plate': R('The puddle is a plate. January is in it.'),
  'carry.finn': R('Finn the horse carries two buckets up to Lamp Lane at a walk, and the whole road comes out with kettles.', '', 'nights.bucket'),
  'carry.pour': R('Everybody pours. Hal reads Wren’s letter: “Not yet.”', '', 'low.pool', ['CARRY.letter']),
  'carry.race': R('You said Saturday, and you missed it. You and Pim blow two paper boats across the puddle. Pim has got faster without you.', 'the real race.', 'july.boat'),
  'carry.nail': R('Your bag is empty. You hang it up.', '', 'the packed bag.'),
  'carry.stop': R('Evening. Everybody you have met sits on the curb round a wet place in the road, looking up.'),
  'carry.after': R('To the island with the winds.'),
  'sept.pin': R('Nothing moves outside. A paper pinwheel in the window turns only because the train does.', 'no wind anywhere.'),
  'winds.still': R('Augusta and Leopold argue whether the vane stopped the wind or the wind the vane. The wind comes from four places and all four have stopped.', 'four winds; the vane.'),
  'winds.four': R('In any order: a horn forty feet long with Frank and Edie, a paper fish the size of a bus with Dee and Mo, a keyhole full of tumbleweed with Dot and Walt, a boat with Casper and Zelda. Each blows for good, and at each there is a yellow tag of Wren’s, dated last September.', 'she didn’t go back in (winds.round), and is looking for the rain that gets her home.', '', ['WINDS.tags']),
  'winds.round': R('Wren, that August night again. Her first self rides in. She knows all of it, so she goes round it, and catches the first red leaf she has seen in a while.', 'why there is one Wren to fetch on the last train.', 'the tags; the summer she has never seen past (ball.close).'),
  'winds.back': R('Back to Augusta, with the wind up.'),
  'winds.tower': R('Up on the tower. It was only the nut. The vane points at a cloud, over Old Chainstay.'),
  'winds.out': R('To the train.'),
  'sky.stuck': R('Linnet’s plane is stuck on the dry lake, under the one cloud. You dig it out.', 'parachute under the seat.'),
  'sky.up': R('You fly up through a gap in the cloud and land on a town.'),
  'sky.valve': R('Philo is the only one outdoors. It has rained there since April. You open the valve together, and jump.', '', 'it takes two (slope.rope).'),
  'sky.down': R('Down with the rain, under a parachute.'),
  'sky.full': R('The lake comes back and the plane floats. Casper has not moved.', '', '“Any luck?” “Any minute.”'),
  'sky.after': R('To the train.'),
  'wet.drop': R('The first drop hits Leopold.'),
  'wet.rain': R('It pours, and everybody is out in it. Hal rings: it is up to the sign on Lamp Lane. There is one more train.'),
  'wet.ebb': R('The Big Ring has had its share. The wind takes the rain on.'),
  'wet.after': R('To the last train.'),
  'last.under': R('The line goes under water twice, half a year each time: up into April, and into last October. Everybody else is gone. You stop at a lamp, and Wren gets on. You cross her off the envelope. She has a copy of the book on her lap, and nobody mentions it.', '', 'ball.close: “when it rains”; “Find Wren?” (dusk.street).'),
  'before.line': R('Homespoke, a year ago, the night before you left. You are in there, packing. Somebody put the book in your envelope, and that is tonight. The book is true, all of it, and it was your own street.', 'the book.'),
  'before.ride': R('You show Wren where you lived. She had a bike just like yours, and what you say depends on what you have changed. Emil from the book goes by on his evening walk. You can sit by the lake.', '', 'dusk.bike: “Wren had one just like it.”'),
  'before.window': R('You watch yourself fold socks. Wren has a clean copy of the book. She writes “For whoever’s next.” in the front, and holds on to it a moment before she lets go. You slip it into the envelope when you aren’t looking. “Meow.”', 'the last page (homeward.saturday).', 'out.seat: how the book got there, and who wrote in the front of it.'),
  'before.after': R('To the first train.'),
  'first.papers': R('The first train again, from the seat behind yourself, behind two newspapers.', '', 'in.stop: every line of it.'),
  'homeward.round': R('Nothing. (It is winds.round since 2027-01-02. The id stays, for saves.)'),
  'homeward.grass': R('The first evening again, from the long grass. You put the lamps on. You ride out of the puddle. It is empty now, and it is the way home: April is in it, and home is the one after.', '', 'dusk.lamps; the “Shh”.'),
  'homeward.through': R('Two on a bike, and two puddles. Up into April, the night you left a light by it: Wren takes the light, leaves the yellow jacket in its place, and you ride in again, home.', '', 'april.light: your light’s gone, and THAT was here instead.'),
  'homeward.two': R('Everybody who carried water is there. “You’re late.” Hal has kept the jacket dry, and wants the goodbye back.', '', 'Hal’s letter; the jacket on its hook (april.jacket).'),
  'homeward.pothole': R('You and Wren fill the last pothole, turn about. The water only shows who is standing there.', '', '“not yet”; it takes two.'),
  'homeward.saturday': R('Pim has grown, and you raise the saddle. Dana asks again how you like to sit, and this time you know: it goes by the bars on your bike. Then you race Pim to the harbor past everybody you have met, each with their own last line. Afterward, on the quay, Wren writes the last page in your copy of the book. Nobody says anything.', '', '“It isn’t finished” (before.window); the Saturday; the six; ninety; Frank; dusk.bike: “I don’t mind.” “You will.”'),
  'homeward.ticket': R('A ticket there and back, good any day. It makes a good bookmark. Wren asks about a jungle. Hal is off to Wrenchberg till Sunday, and you say goodbye to each other. There is a loose board on the bridge. “When?” “Now.” The two of you go and look.', '', '“not yet”; “then you can go home”; goodbye (april.light).'),
  'homeward.after': R('It is yours.'),
};
