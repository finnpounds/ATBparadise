# Story mode, start to end

Every scene of Story mode in the order it is played, with every line. Finn, 2026-12-31: "a story .md file that keeps everything-cutscenes and all-fully in order and organized".

**Don't edit this file.** The lines are pulled out of the game by `node tools/storybook.mjs`, and what is said about each scene is in `tools/storynotes.mjs`. Change either and run it again. It holds the end of the story.

- **[ ... ]** a title on the screen. ▸ *...* a button, and what it does. ◎ somewhere to go. "..." something else on the screen. Words with no name in front of them are yours.
- Where a scene can go two ways (you are seen, you miss, you lose), both ways are here, one after the other. Things said over a shop's counter, and what you choose to do besides, are left out.
- `dusk.lamps` and the like: the step's id, which finds it in the code and in a save.

## The story in one page

You take a job on Little Ringham because Wren, who had it, rode off one night in August. You mean to fix five islands' worth of things and go home. Wren also wrote a book, and all of it happened: Joan had the job on Homespoke, and was lost, and Wren went in and got her. In the book and out of it, a puddle is a promise nobody kept: say you’ll fix something and don’t, and there it is, half a year behind, and only you can get in. You fix the lamps, the lift, the signal, the drawbridge and fourteen ski lifts, and in puddles you keep seeing Wren, last summer, having a lovely time. What you mend dries up the puddle beside it, so by spring one way in is left: the last pothole on Wren's list, marked "not yet". You go in through it, find Wren before any of it happened, and then again at the fair, on the best day of the year, which Wren has now lived twice. Wren agrees to come home, but it takes a lot of rain and there has been none since April. So you stop fixing for a while, keep the last puddle alive with buckets, find out where the wind went and then the rain, and let it out. Wren gets on the last train. The two of you go back past your own first day, plant the book that brought you, and ride home through the last puddle. You fill it in together. Then there is a ticket home, good any day, and a loose board on the bridge.

## Who is in it

| Who | Wants | Why | Where you see the why | Where they end |
|---|---|---|---|---|
| You | To fix everything and go | Once it all works, nobody needs you, so you leave first. You did the same at home. You can tell Wren what there is to come home for, and still not have time for it yourself | `day.morning`, `ball.close`, `july.boat`, `before.window` | Nothing left to fix, and Pim wants to know about next Saturday |
| Wren | One more day of the best summer there was | The last pothole filled is the end of summer. “What if that was the best summer I’ll ever get?” And all of it is still there in the water | `ball.best`, `ball.aug1` | Home, on a day nobody has seen yet |
| Hal, station | To have said goodbye | Wren left one night without a word: "She never left me one" | `bridge.over`, `april.light` | Wants the goodbye back, and goes away till Sunday |
| Pim, 8 | You, on a Saturday | You fixed the bike. Wren said "when the list's done" too, and then was gone | `dusk.stand`, `march.ring` | Races you on a Saturday |
| Dana | Somebody to ride the bike she saved, and to know how they like to sit | A bike just wants to go out, and nobody had asked for one | `dusk.platform`, `dusk.bike` | "I SAID you would" |
| Dot | Her tulips, and a game that gets finished | It has been stuck since Tuesday; the drain keeps the water in and the shops out | `dusk.table`, `dusk.street` | "Don't start. They're racing" |
| Walt | His spot on the bridge | It is the one place where nothing moves | `dusk.yours`, `bridge.deck` | It was a six |
| Nell | Her boat out | She came in for bread in August | `bridge.deck` | Out |
| Edie | The lifts going | Frank was the champion, three times, and there is snow | `slope.down` | Hears him |
| Frank | One more run | It is snowing | `slope.fire` | Says "Go" |
| Ferris | His fire back | Without it he has nothing to do and no idea what month it is | `wren.fire` | Brings the fire |
| Dee | One more catch, and somebody to teach | It is the best day there is, and she has a spare | `day.lift`, `march.cups` | Ninety-one |
| Mo | To see it go IN | It goes IN | `march.throws` | "I make it forty" |
| Wim | The ball back up | He was sat there when it fell, and there is nothing to judge without it | `march.change`, `fair.axle` | The fair is open |
| Casper | To fish for the Fish, not to catch him | Nineteen years: "Hello, you" | `low.fish` | "Any minute" |
| Zelda | The house straight | Everybody else's is | `low.jobs` | It is |
| Olive | Water in the pump | No water, no coffee. No coffee, no town | `low.jobs` | On the house |
| Linnet | Her plane off the ground | She landed for lunch in May and the lake went | `low.jobs`, `sky.stuck` | Floating |
| Philo | Somebody for the other handle | It takes two, and everybody else went in out of the rain | `sky.valve` | The sun |
| Augusta and Leopold | To be right about the vane | The wind has stopped, and each of them knows why | `winds.still` | Rained on |
| Bea, in the book | Peas for the soup | It was December, and there they were in the puddle. “It’s only peas.” Nobody had told her the rule | `soup.ask` | Nowhere: there is only the Bea of that June |
| Emil, in the book | One more lunch with Bea | They only went in for peas, and nobody had told them the rule. He came out on his own | `soup.ask` | Has it, and lets the puddle be filled |
| Joan, in the book | To get everybody home | She digs the holes and lights them so people can find the way, and sat down in the snow putting the cones out | `real.found`, `flat.four` | Fetched home |
| Gail, in the book | Joan back, then the road closed | It is her crew | `real.heat`, `flat.gravel` | All but one |

## The rules of the water

1. A puddle shows the same place half a year earlier. A puddle in there goes back half a year more.
2. Say you’ll fix something and don’t, and you can get in. Nobody else can, unless you carry them. Everybody can see in.
3. You come home the way you went, before it dries up.
4. What you are holding comes with you.
5. Your past self is in there. Never catch your own eye.
6. Fix it, and it closes.

## The train

*October. The train to a new job.*

### 1. The seat by the window `out.seat`

Rain on the window. You read a letter that gives you the job, take out a book by Wren that was in the same envelope, open it and fall into it. In the front somebody has written “For whoever’s next.”

Sets up: who wrote that, and who put the book in the envelope; the two newspapers in the seat behind; “then you can go home”.

Written there: You start today, on / Little Ringham. / Wren had the job before / you. She left in August. / Fix what’s broken all / down the line. Then you / can go home.

Written there: My first day on the road / crew it rained, and I was / late. Nobody had told me / where the shed was.

> **[ October ]**  
> ▸ *Read the letter*  
> ▸ *Take out the book*  
> ▸ *Fold it up*  
> **You:** Fix everything, go home. Shouldn’t take long.  
> **You:** There was a book in the envelope, too.  
> **You:** It’s by Wren. It’s about this job.  
> ▸ *Open it*  
> ▸ *Read*


## Standing Water, chapter one

*Inside the book. You are Wren, in April, and it is October in the puddles.*

### 2. The first day `book.road`

You are Wren, late, on a bike in the rain. You learn to pedal and steer.

> ◎ The road crew’s shed

### 3. The jacket `book.shed`

A jacket, a list and a radio on three nails. You take all three.

Heard: Gail.

Sets up: the yellow jacket; Joan, who had the job before and is missing, as Wren is for you.

> **[ April ]**  
> **Gail:** It’s Gail, on the radio. You found the shed.  
> ▸ *Take the jacket*  
> **You:** It says Joan on it.  
> **Gail:** Joan had this job before you, Wren. She’s missing.  
> ▸ *Take the list*  
> ▸ *Fold it up*  
> **You:** Eight potholes in the road.  
> **Gail:** They’ve piled up since Joan.  
> **You:** I’ll fill them in.  
> **Gail:** That’s what Joan said.  
> ▸ *Take the radio*  
> **You:** Hello?  
> **Gail:** Copy.  
> **Gail:** Gravel’s by the pothole.

### 4. The first pothole `book.splash`

Somebody in a yellow jacket rides out of a puddle and soaks you.

Heard: Somebody, Gail.

Sets up: that people can ride out of puddles; the same thing happens to you tonight for real.

> ◎ The first pothole  
> **Somebody:** Sorry! You’ll dry off!  
> **You:** Somebody just rode out of that puddle.  
> **Gail:** They do that.

### 5. Gravel `book.fill`

You look in the first pothole, see last fall, and fill it with gravel.

Heard: Gail.

Sets up: the first rule: half a year behind.

> ▸ *Look in it*  
> **You:** That’s last fall in there.  
> **Gail:** Water’s slow. It’s half a year behind.  
> **You:** I’m not in it.  
> **Gail:** You weren’t here in October.  
> **Gail:** That’s one. Seven to go.

### 6. The second pothole `book.walt`

Emil sits by his pothole and won’t have it filled. His wife is in it.

Heard: Emil, Gail.

Sets up: Emil’s lunch (chapter three) and his pothole (chapter five).

> ◎ The second pothole  
> **You:** I have to fill that pothole.  
> **Emil:** Not this one.  
> ▸ *Look in it*  
> **You:** Who’s that in it?  
> **Emil:** My wife. Last fall.  
> **Gail:** Leave him that one. Do three.

### 7. Front and back `book.feel`

A ride down, learning front and back brakes.

> ◎ The hill

### 8. Up the hill `book.climb`

A climb, learning gears and hopping two planks.

> ◎ The third pothole

### 9. The third pothole `book.three`

You can’t see the bottom of this one. You said you’d fix it, so you can get in. You go through.

Heard: Gail.

Sets up: the rule: you get in if you said you’d fix it; Edie says it again in January, and you tell Pim in April.

> ▸ *Look in it*  
> **You:** There’s no bottom to this one.  
> **Gail:** You said you’d fix it. So you can get in.  
> **You:** Get IN?  
> ◎ Straight through the middle  
> ▸ *Get some speed. Don’t go round it*  
> **Gail:** In it. Not round it.

### 10. Whose jacket it is `book.meet`

October. Joan, not missing yet, says it is her jacket and that the puddle is drying.

Heard: Joan.

Sets up: come home before it dries; the jacket that goes round.

> **Joan:** That’s my jacket.  
> **You:** You’re Joan. You’re missing.  
> **Joan:** Not yet. It’s only October.  
> **Joan:** That puddle’s drying up. You’d better get home.  
> **You:** How?  
> **Joan:** Down the hill. Through every puddle there is.

### 11. All the way down `book.down`

Down the hill through every puddle, and home. Emil asks whether she was in the chair.

Heard: Emil.

Sets up: Emil and Bea.

> ▸ *Home is down. Through every one*  
> ▸ *A harder gear, for going down*  
> ◎ The puddle at the bottom  
> **Emil:** Was she in the chair?  
> **You:** Yes.


## The last stop

*Off the page and off the train.*

### 12. The last stop `in.stop`

The chapter ends. You draw the rules on the last page. Your boots are wet. Chris, across from you, says hello to somebody behind you, but there are only two newspapers. An orange.

Heard: Chris, Conductor.

Sets up: the two newspapers are you and Wren.

Written there: “Was she in the chair?” / he said. / I said yes.

> ▸ *Turn to the back*  
> ▸ *Shut the book*  
> ▸ *Get your bag*  
> **Chris:** You’re soaked.  
> **You:** I was reading. Then I was in the book.  
> **Chris:** Hello.  
> **You:** Who was that?  
> **Chris:** Two newspapers.  
> **Chris:** You were in the book?  
> **You:** I was Wren. I met Joan. She’s missing.  
> **Chris:** I’ll stick to knitting.  
> **Chris:** Have an orange.  
> ▸ *Take the orange*  
> **Conductor:** Little Ringham. Last stop.  
> **Conductor:** Mind the gap.


## Little Ringham

*Little Ringham, the first evening. October outside, April in the puddles.*

### 13. Hal `dusk.platform`

Hal meets you with Wren’s list. Nobody has fixed the lamps since August.

Heard: Hal.

Sets up: nobody minds that nothing is fixed; “five islands”.

Written there: Little Ringham / High Flange / Old Chainstay / Wrenchberg / The Big Ring

> **Hal:** You’re the new fix-it person.  
> **You:** That’s me. Where did Wren go?  
> **Hal:** Nobody knows. She rode off one night in August.  
> **Hal:** This was her list. Now it’s yours.  
> **Hal:** Five islands. That’s as far as the train goes.  
> **You:** Nobody’s fixed the lamps since August?  
> **Hal:** We go to bed earlier. It’s been lovely.  
> **Hal:** Start with those. Ride past one with your light on.  
> **You:** Ride what?  
> **Hal:** Dana’s been hoping somebody would ask.

### 14. Your bike `dusk.bike`

Dana gives you your own bike and you choose the bars, the rings and the click.

Heard: Dana.

> **Dana:** I’ve been saving this one.  
> ▸ *Pull off the sheet*  
> **Dana:** There.  
> **Dana:** Old mountain bike. Twenty-six inch wheels, fat tires.  
> **Dana:** Road, dirt, grass, it doesn’t mind. It just wants to go out.  
> **You:** And it all fits together?  
> **Dana:** You’d think they’d met.  
> **Dana:** Now. How do you like to sit?  
> **You:** I don’t mind.  
> **Dana:** You will.  
> **Dana:** Good. You looked at them the longest.  
> **Dana:** It came with three rings. You can have one, if you’d rather.  
> **Dana:** Last thing. Do you want it to click?  
> **Dana:** Push it till it goes quiet.  
> **Dana:** Go on. Click it.  
> ▸ *Click through three gears*  
> ▸ *Push the lever till it goes quiet*  
> **Dana:** Hear it rattle? A bit more. *(if you nearly do)*  
> **You:** What gear is that?  
> **Dana:** It doesn’t know. You do.  
> **Dana:** The one after the last one.  
> **You:** I don’t hear anything.  
> **Dana:** That’s it. That’s the sound.  
> **You:** It’s very sure of itself.  
> **Dana:** Isn’t it lovely?  
> **You:** Can I do it again?  
> **Dana:** All the way to the lamps, if you like.  
> **Dana:** There’s a headlamp in your bag. It gets dark early.  
> **You:** What do I owe you?  
> **Dana:** Come back and tell me how it went.  
> **Dana:** Wren had one just like it. It always came back wet.

### 15. The lamps `dusk.lamps`

You ride past six dead lamps and each comes on. Somebody in a yellow jacket rides out of a puddle: “Evening!”

Heard: Somebody.

Sets up: who that was: you, in April. Who said “Shh”: you again, in the grass with Wren, a year later.

Pays off: book.splash

> **You:** Nobody about. Good.  
> **You:** One of Wren’s drawings. Of here.  
> ◎ Lamp Lane  
> **Somebody:** Evening!  
> **You:** That’s the yellow jacket from the book!  
> **Somebody:** Shh.

### 16. Dominoes `dusk.table`

Dot and Walt are playing dominoes in the dark. You play Dot’s turn.

Heard: Dot, Walt.

Sets up: whether it was a six (homeward.saturday).

> **Dot:** Is that a six?  
> **Walt:** That’s a hole in the table.  
> **Walt:** It is a hole in the table.  
> **Dot:** You’re soaked. Sit down.  
> **You:** Somebody just rode out of a puddle.  
> **Dot:** Out of it?  
> **You:** In a yellow jacket.  
> **Dot:** Wren had a yellow jacket.  
> **Dot:** Have my go. We’ve been stuck since Tuesday.  
> **You:** I’m working.  
> **Dot:** So are we.  
> ▸ *Put down the … and …*  
> **Dot:** Lovely try.  
> **Walt:** That’s how I do it.  
> **Dot:** Oh, that’s good. Do you play?  
> **You:** No.  
> **Dot:** You do now.  
> **Dot:** You’re staying at the co-op house, up the lane.  
> **Dot:** There’s a bed and a fire. And somebody’s left you a bike to fix.

### 17. Make it go `dusk.stand`

Somebody has left you a bike to fix. You try three keys and straighten the bars. It is Pim’s. You are paid a marble.

Heard: Pim.

Sets up: Pim, who follows you all year.

Written there: Make it go / where I point it. / Pim

> ◎ The co-op house  
> ▸ *Read the note*  
> ▸ *Put it in your pocket*  
> **You:** Three keys. One of them fits.  
> ▸ *Try the … one*  
> **You:** Too small.  
> **You:** Too big.  
> ▸ *Point the bars where the wheel points*  
> **You:** Too tight.  
> **Pim:** Does it go where I point it?  
> **You:** Point it.  
> **Pim:** It DOES.  
> **Pim:** I’ve only got a marble.  
> **You:** That’ll do.  
> ▸ *Take the marble*  
> **Pim:** What’s next?  
> ▸ *Fold it up*

### 18. It comes with the job `dusk.tree`

Pim shows you the bare tree in your yard. Wren’s, in the puddle, is hung with things.

Heard: Pim.

Sets up: you learn a thing, it goes on the tree; “I’m only here to fix things”.

> ◎ April  
> **Pim:** That’s your tree. It comes with the job.  
> **You:** There’s nothing on it.  
> **Pim:** There was loads on Wren’s.  
> **You:** So there was.  
> **Pim:** You get something for everything you learn.  
> **You:** I’m only here to fix things.  
> **Pim:** I can teach you. You fixed my bike.

### 19. Between scenes `dusk.loose`

The evening is yours. There is a card for what else there is to do.

Sets up: the “cat” at the window: you, being followed (april.behind).

> **You:** Help somebody, and they’ll teach you what they know.  
> **You:** The drawbridge isn’t going anywhere. That’s what’s wrong with it.  
> ▸ *Blocked solid.*  
> ▸ *It’s not on the list.*  
> **You:** Hello? Is somebody there?  
> **You:** It’s only a cat.

### 20. The drawbridge `dusk.yours`

The drawbridge is stuck half up. Walt fishes off it. You need a welder, and he says where. You can share your orange.

Heard: Walt.

Sets up: the welder; the storm drain in the square.

> **Walt:** It’s been stuck since August.  
> **Walt:** Wren rode over it, and it’s never moved since.  
> **You:** Does nobody fix anything here?  
> **Walt:** I fixed my rod on Monday.  
> ▸ *Not tonight, then*  
> **You:** So I need a welder.  
> **Walt:** There’s one on Wrenchberg.  
> **You:** How do I get there?  
> **Walt:** By train, once somebody fixes the signal.  
> ▸ *Give Walt half the orange*  
> **Walt:** Oh, lovely.  
> **Walt:** Rain. That’s the square under water, then.  
> **You:** Does it always do that?  
> **Walt:** Since Wren left. Nobody’s cleared the drain.  
> **Walt:** Dot’s gone down in her boots. She could use a hand.

### 21. Rain `dusk.wet`

It rains, and the puddles in the town grow.

> ◎ Give Dot a hand in the square  
> **You:** That wasn’t there before.  
> **You:** They’re getting bigger.

### 22. April on the street `dusk.street`

The square is flooded, with last April in the water and a kid riding through it with a kite. You clear the drain and it goes. On the back of the envelope the job came in you write “Find Wren?”

Heard: Dot.

Sets up: mending a thing dries its puddle; you will be in that water yourself (april.street); the envelope (findwren.js), which gets a line an island.

> **Dot:** The whole square’s flooded! The drain’s backed up.  
> **Dot:** Come and look at it!  
> **You:** Wait. There’s somebody riding in the water.  
> ▸ *Stop by Dot*  
> **Dot:** No rush, dear. I’ve got my boots on.  
> **You:** Walt sent me. Why is it still light in there?  
> **Dot:** It’s April in there. The evenings are longer. I had tulips.  
> **Dot:** You get them where something’s broken.  
> **Dot:** We’d tell Wren, and it would be gone by Friday.  
> **Dot:** We’ve all been waiting on Wren.  
> **You:** I’ll fix it.  
> ▸ *Pull out the leaves*  
> ▸ *And some more*  
> ▸ *And the last of it*  
> **Dot:** Oh, good. I can get to the shops.  
> **Dot:** It’s a shame about the tulips.  
> **You:** Find Wren?  
> ▸ *Write it down*  
> ▸ *Put it in the book*

### 23. Between scenes `dusk.after`

To bed.

> ◎ Bed at the co-op house, whenever you like


## The other side of the list

*Little Ringham, the next day.*

### 24. The other side `day.morning`

Hal wakes you, gives you wrenches and has you turn the list over. The last thing on it says “not yet”. Hal says to leave it: Wren said she’d do it herself.

Heard: Hal.

Sets up: the last pothole; the packed bag.

Written there: The little lift / Station signal / A pothole, Lamp Lane

Written there: not yet

> **Hal:** I knocked. Then I felt bad about it.  
> **Hal:** I could see your lamps from my bed. I’ve had to put up a curtain.  
> **Hal:** Your bag’s still packed.  
> **You:** I’m only here till the list’s done.  
> **Hal:** And then?  
> **You:** Then it all works. Nobody needs me.  
> **Hal:** Here. These came with the job.  
> ▸ *Take the wrenches*  
> **Hal:** Now turn your list over.  
> ▸ *Turn it back*  
> **You:** This pothole says “not yet”.  
> **Hal:** Wren said that every time I asked.  
> **Hal:** Leave that one. She said she’d do it herself.  
> **Hal:** Fix the signal and you can take a train to that welder.  
> **Hal:** But do the lift first. It finally stopped this morning, with Dee on it.

### 25. Between scenes `day.up`

You ride up to the lift, with Pim racing you to a corner nobody named.

Heard: Pim.

Sets up: the race.

> **Pim:** Race you to the corner!  
> **Pim:** Which corner?  
> ◎ Fix the little lift

### 26. The little lift `day.lift`

Dee is stuck at the top of the lift with a kendama. You free the big nut.

Heard: Dee.

Sets up: ninety catches, ninety-one on the last Saturday.

> **Dee:** Hello! Are you the fix-it person?  
> **Dee:** I’ve been up here since nine.  
> ▸ *Throw the breaker*  
> **Dee:** It’s the big nut, on the wheel!  
> ▸ *Put the biggest wrench on it*  
> ▸ *Pull*  
> ▸ *And again*  
> ▸ *Once more, for the paperwork*  
> **Dee:** Oh! I was just getting good at this.  
> **Dee:** Tell Mo I got to ninety.  
> **You:** Ninety what?  
> **Dee:** Catches. I’ve had all morning.

### 27. Between scenes `day.round`

Free, as far as the signal.

> ◎ Fix the station signal

### 28. The station signal `day.signal`

A bird has nested in the signal, in timetables. You move the nest and the light goes green. Ines gets off a train she has been on since August.

Heard: Hal, Ines.

Sets up: Wren was on the last train through.

> **Hal:** That’s the Wrenchberg line. Red since August.  
> **You:** Didn’t Wren fix it?  
> **Hal:** She was on the last train through.  
> **Hal:** Nothing comes or goes on it till it’s green.  
> ▸ *Put a wrench on it*  
> **You:** There’s a nest in it.  
> **You:** It’s made of timetables.  
> **Hal:** So that’s where winter went.  
> ▸ *Lift it out*  
> **Hal:** Put it up on the roof. They’ll want it in spring.  
> ▸ *Put it on the roof*  
> ▸ *Slide the green across*  
> **Hal:** It’s on time.  
> **Hal:** I’ve never had one of those.  
> **Ines:** I’ve been on that train since August.  
> **Hal:** That’s everything but the bridge.  
> **You:** And the welder’s on Wrenchberg.  
> **Hal:** Then that’s your train.  
> ▸ *Fold it up*

### 29. Between scenes `day.rest`

Free. The train goes once three things are on your tree.

Sets up: you can’t leave without learning something.

> **You:** The bridge needs a welder, and the welder is on Wrenchberg. The train’s in when you are.

### 30. Before the train `day.ask`

You tell Hal what you think: Wren rode into a puddle. Hal gives you a number to ring.

Heard: Hal.

Sets up: the calls to Hal; the timetable whose back becomes your page.

> **You:** In Wren’s book, Joan has the job, and she goes missing.  
> **Hal:** Like Wren did.  
> **You:** I saw somebody ride out of a puddle. I think Wren rode into one.  
> **Hal:** She did always come back wet.  
> **Hal:** Take a timetable. My number’s on it.  
> **Hal:** If you see any sign of her, ring me.  
> ▸ *Put it in the book*


## The second train

*November, and then all at once December.*

### 31. A little behind `over.late`

The train is so late that December arrives on the way. You read on.

Heard: Conductor.

Written there: Gail said there was another / shift. She said I’d know it / when I saw it. It would be / the one with a light on.

> **[ November ]**  
> **Conductor:** Wrenchberg. We’re running a little behind.  
> **You:** How far behind?  
> **Conductor:** December.  
> **[ December ]**  
> ▸ *Take out the book*  
> ▸ *Open it*  
> ▸ *Read*


## Standing Water, chapter two

*Inside the book. A night shift in October.*

### 32. You’ll see it `nights.light`

You are Wren. One pothole glows, and you ride in.

> **[ Night shift ]**  
> ◎ The fourth pothole  
> ▸ *Up to the light*  
> ▸ *If it’s glowing, it’s that one.*

### 33. The other shift `nights.shift`

October, at night. Joan has a list for you of holes to dig.

Heard: Joan.

Sets up: the potholes in the book were made on purpose, by Wren.

> **Joan:** You’re late. This is nights.  
> **Joan:** Here’s your list.  
> ▸ *Take the first one*  
> ▸ *Dig one.*  
> ▸ *Spoke St, by the pine.*  
> ▸ *new hire*  
> ▸ *Put it down*  
> **You:** I filled that pothole in April.  
> **Joan:** Then we’d better dig it.

### 34. By the pine `nights.dig`

You dig the hole you filled in April.

Heard: Joan.

> **Joan:** Same place. Same size.  
> **Joan:** Now it needs water. From the bridge.

### 35. The bucket `nights.bucket`

You carry a bucket of water back level.

Sets up: carrying water to the last puddle (carry.finn).

> ◎ The pothole by the pine  
> ▸ *Carry it level: easy in the turns, easy on the brakes*

### 36. Eight `nights.pour`

Joan asks how many holes you want. Eight. Seven is “not yet”. You sign for them.

Heard: Joan.

Sets up: “not yet”.

> **Joan:** How many do you want?  
> **You:** Eight.  
> **Joan:** Where’s seven?  
> **You:** Not yet.  
> **Joan:** Sign for them.  
> ▸ *Take the list*  
> ▸ *Give it back*  
> ▸ *Sign it*  
> **Joan:** Hold still.  
> **You:** What was that for?  
> **Joan:** Being late.  
> **You:** How do I get home?  
> **Joan:** The way you came. Go on, it’s drying up.

### 37. Before the sun `nights.sunrise`

Home through the pothole before the sun dries it.

> ◎ The fourth pothole, before the sun  
> ▸ *Home, before the sun dries it up*  
> ▸ *There’s still some in it.*


## December

*Off the page again.*

### 38. The old gap `arrive.old`

Wet again. You write what you know on the last page. The train stops at Wrenchberg.

Heard: Conductor.

Written there: “You only get in if you / said you’d fix it,” / Joan said. / “When did I say that?” / “You signed for them.”

> ▸ *Turn to the back*  
> ▸ *Shut the book*  
> **You:** My boots are wet.  
> **You:** Every time I read it, I end up in it.  
> **Conductor:** Wrenchberg. Mind the gap.  
> ▸ *Get your bag*


## Wrenchberg

*Wrenchberg, December. June in the puddles.*

### 39. Summer `wren.rain`

Rain, night, and one puddle with summer in it. Edie steps in it and gets a wet foot.

Heard: Edie.

Sets up: not everybody gets in; Edie walks you, all the way, to bed.

> ▸ *Look in it*  
> **You:** It’s summer in there.  
> **Edie:** Have you lost something?  
> **You:** There’s summer in that puddle.  
> **Edie:** So there is. And I’ve got a wet foot.  
> **Edie:** Wren used to go right in. Come on, I’ll walk you to the co-op house.

### 40. It snowed `wren.snow`

It has snowed. Edie wants the lifts fixed and you want a welder. A trade.

Heard: Edie.

Sets up: “We fixed the sleds.”

Written there: The gondola / All the other ones

> **[ December ]**  
> **Edie:** Good morning! Did you sleep?  
> **You:** Like a log. It’s just like the one in Little Ringham.  
> **Edie:** There’s a co-op house on every island.  
> **Edie:** A bed, a fire, and bikes. Stay as long as you like.  
> **Edie:** Frank has some news.  
> **Edie:** Give him time.  
> **You:** I’m here to borrow a welder.  
> **Edie:** Oh. We were hoping you’d fix the lifts.  
> **You:** And nobody’s fixed them?  
> **Edie:** We fixed the sleds.  
> **Edie:** Get the gondola going, and we’ll find you that welder.  
> **You:** I’ll fix it.

### 41. Between scenes `wren.out`

Down to the lake, to a motor that hums.

> ◎ Look at the gondola’s motor  
> ◎ Find Ferris at the ironworks  
> ◎ Take the gear back to the gondola

### 42. It hums `wren.hum`

The puddle by the motor has no bottom for you, who said you’d fix it. It has for Edie. You open the motor and take out a gear with a cracked tooth.

Heard: Edie.

Sets up: the rule, seen before it is said (slope.glove).

> **Edie:** Hear that? It wants to go.  
> ▸ *Go up to it*  
> **You:** There’s no bottom to it!  
> **Edie:** There is for me.  
> ▸ *Take the lid off*  
> **You:** One of the teeth is cracked.  
> **Edie:** Oh, good. We thought it was Frank.  
> ▸ *Take the gear out*  
> **Edie:** Ferris can weld that. Up the river, at the ironworks.

### 43. Between scenes `wren.carry`

Up the river to the ironworks, with the gear.

### 44. Good morning `wren.fire`

Ferris’s fire has been out for months. You pump the bellows slowly till it wakes, and weld the tooth.

Heard: Ferris.

Sets up: the welder.

> **Ferris:** The fire isn’t out. It’s resting.  
> **You:** Since when?  
> **Ferris:** What month is it?  
> **Ferris:** Slowly. You’re waking it up, not winning.  
> **Ferris:** That’s only smoke.  
> **Ferris:** Let it fill. It’s not a doorbell.  
> **Ferris:** That’s it. Down.  
> **Ferris:** And let it fill.  
> **Ferris:** It likes you.  
> **Ferris:** There. Good morning.  
> ▸ *Put the gear on the block*  
> **Ferris:** Follow the crack.  
> **Ferris:** That’s the table. *(if you miss)*  
> **Ferris:** Back on the crack. *(if you miss)*  
> **Ferris:** That’s the strongest part of it now.  
> **You:** Can I borrow the welder? There’s a drawbridge.  
> **Ferris:** Take it. I’ve got a fire now.

### 45. Between scenes `wren.back`

Back to the gondola.

### 46. Over the lake `wren.ride`

It goes. You ride over the lake in it with Edie and Frank. Frank says it snowed.

Heard: Edie, Frank.

Sets up: the weather comes off The Big Ring.

> ▸ *Put the gear back*  
> ▸ *Throw the breaker*  
> **Edie:** Frank. FRANK. Get your hat.  
> **Frank:** It snowed.  
> **Edie:** He’s been saving that all day.  
> **Edie:** It blew in off The Big Ring. All our weather does.  
> **You:** I should get back to that bridge.  
> **Edie:** The bridge will keep. Look out of the window.

### 47. Between scenes `wren.end`

Free, as far as the station. You have the welder.

> **You:** You’ve got a welder now, and Little Ringham has a drawbridge that wants one.

### 48. Half a year behind `wren.call`

You ring Hal and begin the page: October was April, December is June.

Heard: Hal.

Sets up: August is coming.

> **Hal:** Station.  
> **You:** I saw summer in a puddle.  
> **Hal:** Wren said they run half a year behind.  
> ▸ *Work it out*  
> **You:** It’s only June in there.  
> **Hal:** Wren left in August.  
> **You:** I’ll keep writing them down.  
> ▸ *Put it in the book*


## Midnight

*Little Ringham, New Year’s Eve at five in the afternoon. July in the puddles.*

### 49. Nearly midnight `bridge.race`

Pim runs you through the town. Midnight is at five.

Heard: Pim.

> **Pim:** You’re late! It’s nearly midnight!  
> **You:** It’s half past four.  
> **Pim:** We do midnight at five. I’ve got a bedtime.  
> ◎ Midnight  
> **Pim:** Come ON!

### 50. Half a bridge `bridge.deck`

The whole town is on half a bridge with lanterns. Nell’s boat has been shut in since August.

Heard: Hal, Nell, Walt, Dot.

> **Hal:** You’re back. Is that the welder?  
> **You:** That’s the welder.  
> **Hal:** I’d been telling people it was bigger.  
> **Nell:** That’s my boat. I came in for bread in August.  
> **Walt:** If you mend it, I’ll lose my spot.  
> **Nell:** There’s a spot on the back of the boat.  
> **Walt:** Does it move?  
> **Nell:** It’s about to.  
> **Dot:** Weld the crack, then wind it up. You’ve got eleven minutes.

### 51. Fireworks `bridge.weld`

You weld the crack. The sparks do for fireworks.

Heard: Pim, Everybody, Walt, Dot, Hal.

> **Pim:** Is it going to explode?  
> **You:** No.  
> **Pim:** Oh.  
> ▸ *Weld the crack*  
> **Everybody:** Ooh.  
> **Everybody:** Aah.  
> **Everybody:** Oooooh.  
> **Pim:** You missed! *(if you miss)*  
> **Walt:** That was the bit that worked. *(if you miss)*  
> ▸ *Once more, for Pim*  
> **Dot:** Best New Year’s we’ve had.  
> **Hal:** Last year it was a candle.

### 52. From ten `bridge.midnight`

You wind the bridge up to their counting. Nell sails out. Pim pays you a marble.

Heard: Dot, Walt, Nell, Hal, Pim.

> **Dot:** Right. You turn, we’ll count.  
> ▸ *Hold to wind it up*  
> **[ Ten! ]**  
> **[ Nine! ]**  
> **[ Eight! ]**  
> **[ Seven! ]**  
> **[ Six! ]**  
> **[ Five! ]**  
> **[ Four! ]**  
> **[ Three! ]**  
> **[ Two! ]**  
> **[ One! ]**  
> **Dot:** Don’t let go! It goes back!  
> **Walt:** I’ve got one! I’ve GOT one!  
> **Nell:** That’s the anchor.  
> **[ January ]**  
> **Dot:** Happy New Year.  
> **You:** It’s five o’clock.  
> **Dot:** Then we’ve got plenty of it left.  
> **Hal:** It doesn’t snow here.  
> **You:** I think it followed me.  
> **Pim:** That’s for the fireworks.  
> ▸ *Take the marble*

### 53. First across `bridge.over`

First across. There is a note from Wren for whoever mended it: keep reading. In the water you see the July fireworks, and Wren.

Heard: Hal, Pim.

Sets up: “So she’s in there.” From here you are looking for Wren.

Pays off: the drawbridge (dusk.yours).

Written there: To whoever mends this: / Keep reading. / Wren

> **Hal:** Go on, then. You mended it. You go first.  
> ◎ The other side  
> ▸ *Read the note*  
> ▸ *Put it in the book*  
> **You:** It’s from Wren.  
> **Hal:** She never left me one.  
> **Pim:** Look! In the water!  
> **Pim:** That’s the summer fireworks.  
> **Pim:** That’s Wren!  
> **You:** That was July.  
> **Hal:** Half a year behind.  
> **You:** So she’s in there.  
> ▸ *Write it down*

### 54. Between scenes `bridge.after`

To bed.

> ◎ Go to bed at the co-op house  
> ◎ It has been a long year  
> **You:** Happy New Year. That’s the whole list, but for one pothole.

### 55. Edie rang `bridge.rang`

January. Edie has rung about all the other lifts.

Heard: Hal.

> **[ January ]**  
> **Hal:** Edie rang. It’s the lifts.  
> **You:** Which ones?  
> **Hal:** She said, “All the other ones.”

### 56. Between scenes `bridge.go`

To the train.

> ◎ Take the train to Wrenchberg  
> ◎ Edie rang. All the other ones  
> **You:** The train’s in whenever you are.


## All the other ones

*Wrenchberg, January.*

### 57. The bread van `slope.van`

Edie and Frank fetch you in the bread van.

Heard: Edie.

> **Edie:** You came back!  
> **Edie:** Get in. Mind the rolls.

### 58. It takes two `slope.rope`

The lift’s rope is worn through. Frank opens it and you tuck the end in: it takes two.

Heard: Edie, Frank.

Sets up: things take two (the valve, the last pothole).

> **Edie:** Frank looks after the lifts.  
> **Frank:** I look at them.  
> **Edie:** The rope’s worn through! Mending one takes two!  
> **Frank:** I open it, you tuck it in.  
> ▸ *Tuck it in*  
> **Frank:** Not yet. *(too soon)*  
> **Frank:** Let it open. *(too soon)*  
> **Frank:** It knows when. *(too soon)*  
> **Frank:** That’s one.  
> **Frank:** It wants to be one rope.  
> **Frank:** That’s one.  
> **Frank:** It wants to be one rope.  
> **You:** Where’s the join?  
> **Frank:** Exactly.  
> **Frank:** 3 more.

### 59. All of them `slope.lifts`

Fourteen lifts, faster and faster, and then all of them at once.

Heard: Edie.

> **Edie:** FRANK! THEY GO!  
> **Edie:** Keep the kit. You’re better at it than Frank.

### 60. Wren’s skis `slope.up`

Up in a chair with Frank, on Wren’s skis. Frank taught Wren to ski backward.

Heard: Edie, Frank.

Sets up: one of the things Wren can do now (ball.close).

> **Edie:** These were Wren’s. She left them.  
> **Edie:** Frank’s kept them waxed.  
> ▸ *Take the skis*  
> **Edie:** You two go ahead.  
> **Frank:** Wren skied this one backward.  
> **Edie:** WHAT DID HE SAY?  
> **You:** HE SAID WREN SKIED IT BACKWARD!  
> **Edie:** HE TAUGHT HER THAT!  
> **Frank:** She’ll want those back.  
> **You:** I’ll bring them back.

### 61. Follow Frank `slope.down`

Your first run, behind Frank.

Heard: Edie.

Sets up: “Can we go again?” is the first thing you ask for that isn’t a tool.

> ◎ Follow Frank down  
> **Edie:** Have you done this before?  
> **You:** No.  
> **Edie:** Follow Frank.  
> **Edie:** Did I say he was the champion?  
> **Edie:** Three times!  
> **Edie:** He’ll wait. He’s had practice.  
> **Edie:** Look at you! You’re covered in it!  
> **You:** Can we go again?

### 62. One more `slope.fire`

A fire at dusk, and one more run by lantern.

Heard: Ferris, Edie, Frank.

> **Ferris:** I brought the fire.  
> **You:** My legs don’t work.  
> **Edie:** That’s how you know it was a good one.  
> **Frank:** One more?  
> ▸ *Light the lantern*  
> **Frank:** It’s snowing.

### 63. Lost gloves `slope.glove`

A tree of lost gloves. Wren’s is wet, with July under it. You drop it in and it comes back with a label: “Who’s this??”

Heard: Edie.

Sets up: things go both ways; why you can’t follow it in.

> **Edie:** People hang up the gloves they find.  
> ▸ *Take the yellow one*  
> **Edie:** That was Wren’s.  
> **You:** It’s wet. Everything else is frozen.  
> **You:** It’s July in there.  
> ▸ *Drop it in*  
> ▸ *Fish it out*  
> ▸ *Keep it*  
> **Edie:** That’s Wren’s writing.  
> ▸ *Reach in*  
> **You:** There’s a bottom to it.  
> **Edie:** Did you say you’d fix something here?  
> **You:** I fixed it.  
> **Edie:** Then it’s only a puddle.

### 64. Between scenes `slope.rest`

To the telephone.

> ◎ Ring Hal from the station  
> **You:** Hal should hear about this. There’s a phone at the station.

### 65. In July `slope.ring`

Hal saw that glove in July. So it had already happened.

Heard: Hal.

Sets up: nothing you do in there changes anything: it already did.

> **Hal:** Station.  
> **You:** I dropped Wren’s glove in a puddle. She sent it back.  
> **Hal:** That was YOU?  
> **Hal:** She showed me that glove in July.  
> ▸ *Write it down*  
> **You:** So it had already happened.  
> **Hal:** And she never knew who it was.  
> **Hal:** Go and see if she’s all right.  
> ▸ *Hang up*

### 66. Between scenes `slope.after`

Free, till you go to bed in Edie’s cabin.

> **You:** The co-op house is a long way down. Edie lent me a cabin. It’s getting warm out.  
> ◎ Go to bed  
> ◎ Go in by the fire  
> ◎ The cabin by the fire is yours. It’s getting warm out

### 67. Where am I? `slope.sheet`

You can’t sleep. You lay your months over Wren’s, fold the paper along the water and hold it to the lamp. Tomorrow is the night she left.

Sets up: thaw.

> **[ Where am I? ]**  
> **You:** It’s dripping.  
> **You:** Hold on. Where am I?  
> ▸ *Unfold the timetable*  
> **You:** August. The night she left.  
> **You:** No. October had April in it.  
> **You:** No. December was June.  
> **You:** No. New Year’s was July.  
> **You:** No. January was July as well.  
> **You:** It’s the same all the way along.  
> ▸ *Write that down*  
> **You:** She’s right under me.  
> **You:** And that’s tomorrow.  
> ▸ *Put it in the book*


## The thaw

*Wrenchberg, February. August in the water.*

### 68. Rain in the night `thaw.rain`

Rain in the night. The snow goes, and every lamp.

> **[ February ]**

### 69. Wheel to wheel `thaw.out`

You ride on two inches of water, with last August’s street party lit up in it, and Wren riding where your reflection should be.

> ▸ *Ride on*

### 70. The other glove `thaw.two`

Wren looks down. You hold up her glove, and she is wearing the other one. Somebody calls and she goes.

Pays off: slope.glove

> ▸ *Hold up her glove*

### 71. Nothing but water `thaw.lights`

Only water, and northern lights in it. You ride from light to light.

### 72. They all saw `thaw.dry`

Morning. Everybody saw. It was the night she left: she had forgotten something.

Heard: Edie.

Sets up: what she forgot: one pothole (hole.look).

> **Edie:** That was Wren.  
> **You:** You saw her?  
> **Edie:** We all did.  
> **Edie:** That was the street party. The night she left.  
> **Edie:** She said she’d forgotten something.

### 73. Between scenes `thaw.rest`

To the telephone.

> **You:** Hal will want to know.  
> ◎ You saw her

### 74. Nearly spring `thaw.ring`

Hal works out her way home that night, and asks why she isn’t back. High Flange: she went every year.

Heard: Hal.

Sets up: why isn’t she back?

> **Hal:** Station.  
> **You:** I saw her. She waved.  
> **Hal:** How was she?  
> **You:** Happy. She had the other glove on.  
> **You:** She left the party. She’d forgotten something.  
> **Hal:** So she got the last train here, and rode over the bridge.  
> **Hal:** Then why isn’t she back?  
> **Hal:** High Flange. She went every year. I never asked who with.  
> ▸ *Hang up*

### 75. Between scenes `thaw.after`

To the train.

> ◎ Take the train to High Flange  
> ◎ Wren went there every year


## How long have we got?

*The train to High Flange.*

### 76. How long have we got? `aboard3.take3`

One chapter to go before High Flange. You read.

Heard: Conductor.

Written there: Emil was on his porch with / his umbrella up. He said it / was about his lunch. It was / about his lunch last year.

> **Conductor:** Next stop, High Flange.  
> **You:** How long have we got?  
> **Conductor:** One chapter.  
> ▸ *Take out the book*  
> ▸ *Open it*  
> ▸ *Read*


## Standing Water, chapter three

*Inside the book. May outside, last November in the puddle.*

### 77. Lunch `soup.ask`

Emil tells you how he lost Bea: she wanted peas for the soup, it was December, and there were peas in the puddle. Neither of them knew the rule. She looked at herself through her own window, and was gone. Now he tells you: you can’t look at yourself in there. He wants one more lunch with her, and there is a last November to have it in.

Heard: Emil, Bea.

Sets up: why you never catch your own eye; why nobody should stay.

Pays off: book.walt

> **Emil:** We went in together, for the peas.  
> **Emil:** I came out on my own.  
> **Emil:** Nobody told us you can’t look at yourself in there.  
> **Emil:** So I’m telling you.  
> **Emil:** Last November I came in for lunch. She said I’d already had it.  
> **You:** So who ate it?  
> **Emil:** Me. Today.  
> **Emil:** I want one more lunch.  
> **Emil:** You keep last fall’s me at the lake.  
> **You:** What if he sees you?  
> **Emil:** I’ve thought about it.  
> **Emil:** She knew it was me.  
> **Emil:** Home the way we came. Before it dries up.  
> **[ December ]**  
> **Bea:** I wanted peas for the soup.  
> **Bea:** Look. They’re up, in there.  
> **Emil:** I said I’d fill that in.  
> **Bea:** It’s only peas.  
> **[ June ]**  
> ▸ *Pick some peas*  
> **Bea:** Who’s that in my kitchen?  
> **Bea:** Emil. That’s me.  
> ▸ *Reach for her*  
> **Bea:** Emil? What’s the coat for?  
> **[ May ]**  
> **Emil:** We went in together, for the peas.  
> **Emil:** I came out on my own.  
> **Emil:** Nobody told us you can’t look at yourself in there.  
> **Emil:** So I’m telling you.  
> **Emil:** Last November I came in for lunch. She said I’d already had it.  
> **You:** So who ate it?  
> **Emil:** Me. Today.  
> **Emil:** I want one more lunch.  
> **Emil:** You keep last fall’s me at the lake.  
> **You:** What if he sees you?  
> **Emil:** I’ve thought about it.  
> ▸ *Let him on*

### 78. Emil on the back `soup.ride`

Emil on the back, through the puddle by the Mill Pond.

> ◎ The puddle by the Mill Pond  
> ▸ *Hop, with the umbrella up*

### 79. Something about Emil `soup.lake`

You keep last November’s Emil at the lake, skipping stones, so that May’s can have his lunch. He guesses, and lets him.

Heard: Emil.

> ◎ November  
> **[ Emil, from May ]**  
> **[ Emil, from November ]**  
> ▸ *Let it go when it’s flat*  
> **Emil:** I could eat.  
> **You:** Can you skip a stone?  
> **Emil:** Can I.  
> **Emil:** Six. You.  
> **Emil:** ….  
> **Emil:** I saw eleven once.  
> **Emil:** There’s somebody at my house.  
> **You:** Yes.  
> **Emil:** What’s he want?  
> **You:** Soup.  
> **Emil:** He can have mine.  
> **Emil:** Go on, then.  
> **Emil:** Eleven.

### 80. Two bowls `soup.window`

Through the window, Emil and Bea have lunch. She knows which one he is.

Heard: Emil, Bea.

> ◎ Emil  
> **Emil:** It wants salt.  
> **Bea:** It does not.  
> **Bea:** You were a long time at that lake.  
> **Emil:** I was.  
> **Bea:** Take the jar.

### 81. Once round `soup.home`

Home. “She knew it was me.”

Heard: Emil.

Sets up: peace, for Emil: he can let the pothole go.

> ◎ The puddle by Emil’s chair  
> ▸ *Lost you. Again, from the pine.*  
> **Emil:** Eleven. That was you.  
> **Emil:** She knew it was me.


## The last of the snow

*Off the page, and it is spring.*

### 82. The last of the snow `mild.snow`

The window goes from winter to spring. The conductor talks about the fair in May.

Heard: Conductor.

Sets up: the fair.

Written there: “She knew it was me,” / he said. / He looked very pleased / about it.

> ▸ *Turn to the back*  
> ▸ *Shut the book*  
> **Conductor:** That’s the last of the snow.  
> **You:** When does the rain start?  
> **Conductor:** Three weeks ago.  
> **Conductor:** Off to the fair?  
> **You:** What sort of fair?  
> **Conductor:** Every sort. It’s in May.  
> **Conductor:** High Flange. Mind the gap.  
> ▸ *Get your bag*


## Till ten past four

*High Flange, March. A day off.*

### 83. Between scenes `march.come`

Off the train at High Flange. It is too quiet.

### 84. You’re looking at it `march.change`

The town’s big ball has fallen off its statue into its own puddle. Wren came every May. It is March, and there is nothing on the list. Dee takes your hex key till four.

Heard: Wim, Dee, Mo.

Sets up: the ball; the fair; the train at ten past four.

> **You:** What happened here?  
> **Wim:** That goes on top.  
> **Wim:** No ball, no fair.  
> ▸ *Look in the puddle*  
> **You:** It’s still up, in there.  
> **Wim:** That’s September.  
> **Wim:** It fell in November. I was sat here.  
> **You:** Did Wren come here?  
> **Wim:** Every May. She never missed one.  
> **You:** It’s March.  
> **Wim:** Then you’re early.  
> **You:** When does it go back up?  
> **Wim:** May. It takes a lot of us.  
> **You:** I’ll help you fix it.  
> **Dee:** What’s on the list for here?  
> **You:** It’s blank.  
> **Dee:** Then it’s a day off.  
> **You:** When’s my train?  
> **Mo:** TEN PAST FOUR!  
> **Dee:** Hand it over.  
> **You:** Hand what over?  
> **Dee:** The hex key. It’s in your hand.  
> ▸ *Hand over the hex key*  
> **Dee:** You get it back at four.

### 85. A spare hand `march.cups`

Your first kendama, by the statue.

Heard: Dee, Mo.

Sets up: Wren learns the same trick from the same person (ball.best).

> **Dee:** Here. Have my spare.  
> **Dee:** Now you’ve got an empty hand.  
> ▸ *Take the kendama*  
> **Dee:** Close enough. *(if you nearly do)*  
> **Dee:** That’s one!  
> **Mo:** The LITTLE one!  
> **Dee:** And the bottom.  
> **Mo:** On the SPIKE!  
> **Dee:** Keep it. I like the one with the bad string.  
> **Mo:** Chains next! I’ve got discs!

### 86. Between scenes `march.east`

East, to Mo and the chains.

### 87. It goes in `march.throws`

Discs, at the chains.

Heard: Mo.

> **You:** That lift’s got a bad link in it.  
> **Mo:** That’s just how it goes.  
> **Mo:** Throw it at the chains.  
> **You:** What happens if it goes in?  
> **Mo:** It goes IN.  
> **Mo:** That’s a good tree. Everybody hits that one. *(if you miss)*  
> **Mo:** Closer’s allowed. *(if you miss)*  
> **Mo:** Again! *(if you miss)*  
> **Mo:** You’re smiling.  
> **You:** I’m squinting.

### 88. Between scenes `march.up`

Up to Topmount.

### 89. Sit down `march.sits`

Down the first of the long road sitting on a longboard behind Dee.

Heard: Dee.

> **You:** One of the balls in there is bad. Hear it?  
> **Dee:** No.  
> **Dee:** Sit down.  
> **You:** How do I stop?  
> **Dee:** It gets flat.  
> **Dee:** That’s the grass.  
> **Dee:** Now stand up.  
> **You:** On this?  
> **Dee:** Further down. It’s not so steep.

### 90. Stand up `march.stands`

Down it standing.

Heard: Dee.

Sets up: the long road, stood up, as Wren (ball.best) and with everybody (ball.down).

> ◎ Stop at the chalk  
> **Dee:** That was the chalk.  
> **Dee:** Foot down sooner.  
> **Dee:** It gets flat in the end.  
> **Dee:** That’s stopping.  
> **Dee:** Now from higher up.  
> ◎ Follow Dee down  
> **Dee:** Lean, and wait for it!  
> **Dee:** Foot down! Tight one!  
> **Dee:** Now let it go!  
> **Dee:** Again?  
> ▸ *Again?*  
> **Dee:** The board’s yours. I’ve got six.  
> **Dee:** Ten to four.  
> ▸ *It can’t be.*

### 91. Four `march.four`

It is four already. You mended nothing, and forgot about the key. You have missed your train.

Heard: Wim, Dee, Mo.

Sets up: you are changing.

> **Wim:** What did you mend?  
> **You:** Nothing.  
> **You:** Four?  
> **Wim:** You kept looking at the ball.  
> **Dee:** Here. Your key.  
> **You:** I forgot you had it.  
> **You:** Was that my train?  
> **Mo:** There’s always another.

### 92. Between scenes `march.rest`

To the telephone.

> ◎ She isn’t here till May

### 93. No puddles `march.ring`

Hal puts Pim on. Every puddle at home is dry but the one on your list. Pim asks if you are ever there on a Saturday.

Heard: Hal, Pim.

Sets up: mending dries them; the Saturday race.

> **Hal:** Station.  
> **You:** She only comes in May.  
> **Hal:** Hold on. Somebody wants you.  
> **Pim:** There aren’t any puddles at HOME!  
> **Pim:** You fix a thing, and the puddle by it dries up.  
> **Pim:** There’s ONE. It’s on your list.  
> **Pim:** Are you ever here on a Saturday?  
> **You:** When the list’s done.  
> **Pim:** Wren said that.  
> **Hal:** Come home. We’ll look.  
> ▸ *Hang up*

### 94. Between scenes `march.after`

To the train.

> **You:** One puddle left, and it’s on your list.  
> ◎ Take the train home  
> ◎ There’s one puddle left


## Not yet

*Little Ringham, the end of March. One puddle left.*

### 95. There’s one left `hole.home`

Off the train. Pim has counted: all dry. Every one of them dried because you mended what it stood by.

Heard: Pim, Hal.

Sets up: “I shut them” (hole.look).

Pays off: dusk.street: mending a thing dries its puddle.

> **[ April ]**  
> **Pim:** I looked again. They’re all dry.  
> **Pim:** That was the one by the shed.  
> **Pim:** That was the bridge’s.  
> **You:** I mended those.  
> **Pim:** You mended ALL of them.  
> **Hal:** There’s one left. It’s on your list.  
> **Hal:** Lamp Lane. She’d never let me fill it.

### 96. That’s dry `hole.lane`

After Pim, past where every puddle was.

Heard: Pim.

> ◎ The last puddle  
> **Pim:** That one’s dry.  
> **Pim:** Dry.  
> **Pim:** That was a GOOD one. Dry.

### 97. Not yet `hole.look`

The last pothole. October is in it, and Wren’s shovel. Hal has brought gravel: fill it and you can go home. It is the only way in, and the only way out. You write “not yet” and leave a light on.

Heard: Pim, Hal.

Sets up: the light that isn’t there in the morning.

Pays off: the pothole that says “not yet” (day.morning).

> **Pim:** Is she in there?  
> ▸ *Look in*  
> **You:** That’s October. That’s before I came.  
> **You:** She left her shovel.  
> **Pim:** So where is she?  
> **You:** She came to fill it. Then she looked in.  
> **Hal:** One pothole. So that’s what she’d forgotten.  
> **Hal:** I brought the gravel. Fill it, and you can go home.  
> **You:** It’s the only way in.  
> **Hal:** Then it’s the only way out.  
> **You:** There were more. I shut them.  
> **Hal:** You were mending things.  
> **You:** I’ll do this one, too.  
> **Hal:** When?  
> ▸ *Not yet*  
> **You:** Not yet.  
> **Hal:** That’s what she said.  
> ▸ *Leave a light on*  
> **You:** So she can find it.

### 98. Between scenes `hole.after`

To bed.

> “So far: a puddle dries up once what’s by it is mended, and this one is the only way back in”  
> **You:** The last puddle stays open. That’s the list, for tonight.


## April

*Little Ringham, April. Into October, and from there into the April before.*

### 99. Your light’s gone `april.light`

Your light has gone and the yellow jacket lies in its place. The night you came is in the water. Hal gives you a letter for Wren: goodbye. You never say it either.

Heard: Pim, Hal.

Sets up: the letter; saying goodbye (homeward.ticket).

Pays off: the jacket, the lamps, the “Evening!” of the first night.

> **[ April ]**  
> **Pim:** Your light’s gone.  
> **Pim:** THAT was here instead.  
> **Hal:** That’s Wren’s jacket.  
> ▸ *Look in*  
> **Pim:** It’s in THERE.  
> **Pim:** And that’s YOU.  
> **You:** That’s the night I came.  
> **You:** Somebody rode out of here that night. I never found out who.  
> **Hal:** Don’t let yourself see you. Wren made me promise. Twice.  
> **Pim:** Can’t you tell yourself stuff?  
> **You:** Nobody told me anything.  
> **Hal:** If you find Wren, that’s for her.  
> **You:** What is it?  
> **Hal:** Goodbye. I never got to say it.  
> “Take the letter”  
> **You:** I never say it.  
> **Hal:** Why not?  
> **You:** I’m usually on a train.  
> **Hal:** Hold on to it. What you’re holding goes with you.  
> **Pim:** Can I come?  
> **You:** Did you say you’d fix it?  
> **Pim:** No.  
> **You:** Then you’d only get wet.  
> **Pim:** How do you get home?  
> **You:** The way I went in. Before it dries up.  
> **Pim:** It was RAINING that night.  
> ▸ *Put the jacket on*

### 100. The night you came `april.in`

You ride out of the puddle, past yourself. “Evening!” That was you.

Pays off: dusk.lamps

> ◎ The night you came  
> **You:** Evening!  
> **You:** That was me.

### 101. Don’t let yourself see you `april.behind`

You follow yourself through the town without being seen.

Pays off: the “cat” (dusk.loose).

> **[ An hour later ]**  
> **You:** That’s you, going to see the bridge. When the light swings round, stop.  
> ◎ Don’t let yourself see you  
> **You:** Stop!  
> **You:** Hello?  
> **You:** Hello? Is somebody there?  
> **You:** I remember that. I thought it was a cat.  
> **You:** It rained, that night.

### 102. Further back `april.street`

Into the flooded square, and another half year back.

Sets up: two puddles is a whole year.

> **You:** A puddle in here goes back half a year more.  
> ◎ Across the green, and further back

### 103. Nice jacket `april.wren`

Last April. You meet Wren, months before she leaves, and give her the jacket and Hal’s letter.

Heard: Wren.

Sets up: the fair; where the jacket comes from.

Pays off: you have been looking for Wren since New Year.

> **[ April, last year ]**  
> **Wren:** Nice jacket.  
> **You:** It’s yours.  
> **Wren:** Is it? I haven’t got one.  
> ▸ *Give Wren the jacket*  
> **You:** I’m from next April.  
> **Wren:** What’s it like?  
> **You:** Quiet. You’re missing.  
> **Wren:** Since when?  
> **You:** August. You ride into a puddle.  
> **Wren:** I know about puddles. You just come home before they dry up.  
> **Wren:** I’ll be at the fair first. I’ve never missed one.  
> **You:** This is from Hal.  
> **Wren:** Hal’s right there.  
> **You:** It’s for later.  
> **Wren:** Then I’ll keep it till later.  
> **Wren:** Do you finish books?  
> **You:** I’m trying to finish yours.  
> **Wren:** Keep reading.

### 104. Before it dries up `april.back`

Home through both puddles before they dry, one of which you are about to drain yourself.

Heard: Dot.

Pays off: dusk.street

> ◎ April, last year  
> ◎ April  
> **You:** I’m about to clear that drain.  
> ◎ Home, before it dries up  
> **Dot:** Go on. Pull.  
> **You:** There goes the green.

### 105. Who bought it? `april.jacket`

Then who bought the jacket? Hal asks if she wants to come home. You couldn’t ask: she hasn’t left yet. Then ask her.

Heard: Hal, Pim.

Sets up: you have to find Wren after August, not before.

> **Hal:** Where’s the jacket?  
> **You:** I gave it back to Wren.  
> **Pim:** Where did SHE get it?  
> **You:** From me.  
> **Pim:** Where did YOU get it?  
> **You:** From her.  
> **Pim:** Then who BOUGHT it?  
> **Hal:** Where was she, before August?  
> **You:** At the fair. She’s never missed one.  
> **Hal:** And the letter?  
> **You:** She’s keeping it till later.  
> **Hal:** That’s Wren. Does she want to come home?  
> **You:** I couldn’t ask. She hasn’t left yet.  
> **Hal:** Then ask her.

### 106. Between scenes `april.after`

To the train.

> **You:** It’s nearly May. There’s a train to High Flange.


## No ball, no fair

*High Flange, May, and nothing is happening.*

### 107. No fair `fair.axle`

May on High Flange. Wim is up in the judge’s chair with an empty ring to judge: no ball, no fair. The puddle under the ball has November in it.

Heard: Wim, Dee, Mo.

Sets up: your way to Wren.

> **[ High Flange ]**  
> **You:** What are you judging?  
> **Wim:** Nothing. Since November.  
> **Wim:** No ball, no fair.  
> ▸ *Look in the puddle*  
> **You:** It’s dark in there.  
> **Wim:** That’s November. The day it fell.  
> **Dee:** What else is broken?  
> **Wim:** The wheel up the hill. The lift in the trees.  
> **Dee:** I’ll have the wheel.  
> **Mo:** I’ll have the trees.

### 108. Three towns `fair.towns`

You mend the wheel with Dee and the lift with Mo. The rope for the ball is too short.

Heard: Dee, Wim, Mo.

Sets up: the long rope.

Pays off: the bad bearing and the bad link you noticed in March.

> ◎ Help Dee with the wheel  
> ◎ Help Mo with the lift  
> ◎ Back to the ball  
> ◎ At the top of the hill, in Topmount  
> ◎ In the east woods, up in the trees at Chains  
> ◎ Everybody’s in Big Cup, to pull  
> ▸ *help Dee*  
> ▸ *help Mo*  
> ▸ *help with the ball*  
> ◎ … of 2  
> **Dee:** That won’t reach.  
> **Wim:** It’s the short rope.  
> **Wim:** The long one’s on Old Chainstay.  
> **You:** What’s it doing there?  
> **Wim:** Swimming.  
> **You:** I’ll go and get it.  
> **Wim:** There’s a train now.  
> **Dee:** Listen to that.  
> **You:** That’s the one I heard.  
> **Dee:** It’s the brown one.  
> ▸ *Knock it out*  
> ▸ *Push a new one in*  
> ▸ *Give it a push*  
> **Dee:** Hear that?  
> **You:** No.  
> **Dee:** Nor me.  
> **Dee:** Roz says keep the bearing press.  
> **Mo:** It was the link.  
> **You:** Can you get down?  
> **Mo:** I haven’t looked.  
> ▸ *Pick up the chain*  
> ▸ *Push the pin in*  
> **Mo:** It’s going!  
> **Mo:** It’s going UP.


## One chapter

*The train to Old Chainstay.*

### 109. One chapter `aboard4.take4`

You read on, to Old Chainstay.

Heard: Conductor.

Written there: It was ninety-six, and they / were all in the lake. Gail / said to take the jacket off. / It had the radio on it.

> **Conductor:** One chapter.  
> **Conductor:** Next stop, Old Chainstay.  
> **You:** One chapter?  
> ▸ *Take out the book*  
> ▸ *Open it*  
> ▸ *Read*


## Standing Water, chapter four

*Inside the book. July outside, January in the pothole.*

### 110. Ninety-six `real.heat`

July, and ninety-six. Gail sends you out for Joan, who went missing in January. It is snowing out of a pothole.

Heard: Gail.

> **[ July ]**  
> **Gail:** It’s ninety-six. Take the jacket off.  
> **You:** It’s got the radio on it.  
> **Gail:** It’s January over there.  
> **Gail:** That’s when she went missing.  
> **You:** Gail. It’s snowing.  
> **Gail:** Take the jacket. She hasn’t got one.  
> ▸ *Get on the bike*

### 111. Snow, coming up `real.up`

Up to where the snow comes from, and in.

> ◎ Where the snow comes from  
> ▸ *Follow the snow*  
> ▸ *It’s blowing out of it. Go in.*

### 112. Her cones `real.cones`

A white road, from cone to cone.

> ◎ Her cones  
> ▸ *Cone to cone*

### 113. Sitting down for a minute `real.found`

Joan is sitting in the snow. You put the jacket on her.

Heard: Joan.

Sets up: somebody went and got her: what you do for Wren.

> **You:** Joan?  
> **Joan:** I came to put the cones out. Then I sat down for a minute.  
> **Joan:** You came in after me.  
> **You:** Where’s your coat?  
> **Joan:** You’ve got it on.  
> ▸ *Take off the jacket*  
> ▸ *Put it on her*  
> **Joan:** It’s warm.  
> **You:** It’s July’s.  
> **Joan:** What’s that light?  
> ▸ *Look round*  
> **You:** That’s July.  
> **Joan:** It looks nice.  
> **You:** Is there a way in?  
> **Joan:** Through the ice. Out by the raft.  
> **You:** Get on the back.

### 114. Over the ice `real.ice`

Over the ice, with Joan on the back, to the gap with July in it.

Heard: Gail.

> ◎ The gap in the ice  
> ▸ *Over the top of them*  
> ▸ *It’s by the lamp.*  
> ▸ *Radio check*  
> **Gail:** Keep her talking.

### 115. Late `real.july`

Out. “So that’s where I went.”

Heard: Joan, Gail.

Pays off: Joan, missing (book.shed).

> **Joan:** I can feel my feet. They’re furious.  
> **Gail:** Have you got her?  
> **You:** Yes.  
> **Joan:** So that’s where I went.  
> **Gail:** I’ll put her down as late.  
> **Joan:** Here.  
> **You:** It’s ninety-six.  
> **Joan:** It’s got the radio on it.  
> ▸ *Take the jacket*


## The long rope

*Old Chainstay, May. The lake is full.*

### 116. To the brim `lake.full`

A lake up to the boards. Casper, Zelda, and somebody fishing for the Fish.

Heard: Casper, Zelda.

Sets up: how much water there is, before it goes.

> **[ May ]**  
> **You:** That’s a lot of lake.  
> ◎ Out along the plank  
> **You:** Any luck?  
> **Casper:** Any minute.  
> **You:** The fair needs a long rope.  
> **Casper:** End of the pier.  
> **Zelda:** It’s the LONGEST!

### 117. Out to the end of it `lake.rope`

The rope for the fair is the one Wren swims to the end of. You haul it in. A seaplane lands, and there is a town in the sky.

Heard: Zelda, Linnet.

Sets up: the long swim; Linnet’s plane; Topcap.

> **Zelda:** That’s Wren’s! She swims out to the end of it and back!  
> **You:** When?  
> **Zelda:** After the fair! Every year!  
> **You:** We need it for the ball.  
> ▸ *Pick up the rope*  
> ▸ *Haul it in*  
> **Linnet:** Is this lake always here?  
> **Zelda:** It’s never been anywhere ELSE!  
> **Linnet:** And that?  
> **Zelda:** That’s TOPCAP! It’s a whole TOWN!  
> **You:** There’s a W cut in it.

### 118. Between scenes `lake.after`

Back to the train with the rope.

> ◎ Take the rope to High Flange  
> ◎ Everybody’s in Big Cup, and now there’s a rope  
> **You:** That’s the rope. No rush. They can’t start without it.


## The fair

*High Flange, May: into November, then into last May, and home.*

### 119. All together `ball.ball`

Everybody pulls, and the puddle starts to go. If the ball goes up you lose your way to Wren. They hold it.

Heard: Dee, Wim, Mo.

Pays off: mending a thing dries its puddle.

> **Dee:** Everybody got some rope?  
> **Wim:** Pull.  
> ▸ *Pull*  
> **Mo:** The puddle’s going.  
> **You:** Put it down! If the ball goes up, it dries up!  
> **You:** That’s my way to Wren.  
> **Dee:** She’s in NOVEMBER?  
> **You:** Further. Last May, two puddles back. She never missed a fair.  
> **Dee:** Go on, then. We’ll hold it.

### 120. The night it came down `ball.storm`

Last November, in the storm that brings the ball down behind you. In its dent is a second puddle, with the fair in it.

Heard: Dee, Roz.

> **Dee:** Go on! We’ve got it!  
> ◎ Into last November  
> **Roz:** Everybody in!  
> **You:** What’s that noise?  
> **You:** It’s the ball.  
> **You:** There’s a new one.  
> **You:** That’s last May. That’s her fair.  
> ◎ Into last May, to Wren

### 121. The whole fair `ball.before`

Last May, and the whole fair going. You find Wren, with another Wren a little way off. You ask why she went in, and she only meant to look.

Heard: Wren.

Sets up: why did she go in? You are about to see (ball.aug1).

Pays off: Hal’s letter.

> **[ Last May ]**  
> **You:** There she is.  
> ◎ Go after Wren  
> **You:** Wren!  
> **Wren:** Quiet. I’m over there.  
> **You:** That’s you?  
> **Wren:** The first time I was here. Don’t wave.  
> **You:** Why did you go in?  
> **Wren:** I only meant to look.  
> **Wren:** I read Hal’s letter.  
> **You:** Then come home.  
> **Wren:** I was going to. After the swimming.  
> **Wren:** Then there was this.  
> **Wren:** A list will keep. This won’t.

### 122. The best day ever `ball.best`

You are Wren, last summer: she takes the spike from Dee.

Heard: Dee, Wren.

Pays off: what you learned here yourself in March.

> **[ The first time ]**  
> **Dee:** You’ve never SPIKED one?  
> **Wren:** I fix doors.  
> **Dee:** Not today you don’t.  
> ▸ *Take the kendama*  
> **Dee:** She’s GOT it!  
> **Dee:** You’ll have it by tonight. *(if you nearly do)*

### 123. August `ball.aug1`

Wren, that August, with a shovel, at the last pothole on her list. Filled, that is the end of summer, and it might be the best she ever gets. She looks in. It is snowing, and the whole summer is still to come. She puts the shovel down and rides in.

Heard: Wren.

Sets up: the shovel is where you found it (hole.look).

Pays off: why did she go in?

> **[ August ]**  
> **Wren:** The last one on the list.  
> **Wren:** Then that’s summer.  
> **Wren:** What if that was the best summer I’ll ever get?  
> **Wren:** And it’s all uphill from here?  
> ▸ *Look in*  
> **Wren:** It’s snowing.  
> **Wren:** It’s all still to come.  
> ▸ *Put the shovel down*  
> ▸ *Ride in*

### 124. The second time `ball.second`

The same day at the fair, and her first self is there, learning the spike. So this time it’s a disc, from Mo.

Heard: Wren, Mo.

> **[ The second time ]**  
> **Wren:** That’s me, learning the spike.  
> **Mo:** Ever thrown one?  
> **Wren:** No.  
> ▸ *Throw it*  
> **Mo:** You’ve done this before!  
> **Wren:** I’ve done TODAY before.

### 125. Between scenes `ball.aug2`

Nothing. (There was a second August here while there were three of her. The id stays, for saves.)

### 126. All the way down `ball.third`

Still the second time: the long road, stood up.

Heard: Roz, Wren.

Pays off: march.stands

> ◎ Roz  
> ◎ The long road  
> **Roz:** You’re standing UP!  
> **Wren:** I could do this forever.

### 127. Two of her `ball.close`

Everything she can do now. Then one of the others comes close and she starts to go thin. She knows why: Emil told her about Bea. You ask what happens next, and she knows all of it. There is a summer she has never seen, and what if it’s all uphill from here? You talk her round with what might be out there. What does it is Pim, who is getting fast. She promised Pim a Saturday, and has had a dozen since, from February to May over again. She will come, when it rains.

Heard: Wren, Edie.

Sets up: it has to rain, a lot; Pim, getting fast (july.boat; homeward.saturday).

Pays off: Bea (soup.ask); “Wren said that” (march.ring).

> **Wren:** And that’s only the fair.  
> ▸ *Give it back*  
> **You:** You learned all that in one summer?  
> **Wren:** It’s always the same one.  
> **Wren:** Is somebody there?  
> ▸ *Pull Wren out of sight*  
> **Edie:** Who is it?  
> **Wren:** Nobody. I thought I knew them.  
> **You:** I can see through you.  
> **Wren:** It does that when I’m close.  
> **You:** That’s what happened to Bea.  
> **Wren:** I know. Emil told me.  
> **Wren:** She only looked once.  
> **You:** There are two of you here. Next time it’s three.  
> **You:** You’ll lose yourself in here, Wren.  
> **Wren:** It’s the best day I ever had.  
> **You:** What happens next?  
> **Wren:** The train. Then Walt drops his pie.  
> **You:** And after that?  
> **Wren:** I know all of it.  
> **You:** There’s a summer out there you’ve never seen.  
> **Wren:** What if it’s all uphill from here?  
> **You:** Have you tried the new Fennimore hubs?  
> **Wren:** What new hubs?  
> **You:** They came out this spring.  
> **You:** What if there’s airplane racing on the next island?  
> **Wren:** I’ve never done that.  
> **You:** There’s disc golf on every island I’ve been to.  
> **You:** Do you ever get sick of the same courses?  
> **Wren:** You only get your first ace on a course once.  
> **Wren:** I haven’t had a first in a while.  
> **You:** You should race Pim. Pim’s getting fast.  
> **Wren:** How fast?  
> **You:** Come and find out.  
> **Wren:** I promised Pim a Saturday.  
> **Wren:** I’ve had a dozen since.  
> **You:** Get on the back. Come home now.  
> **Wren:** Let me finish this summer first.  
> **Wren:** Is my list done?  
> **You:** All but one.  
> **Wren:** Leave it open. That’s my way home.  
> **Wren:** It has to rain first. A lot.  
> **Wren:** When it does, I’ll be on Old Chainstay.  
> **Wren:** Is yours drying up?  
> **You:** Oh.

### 128. Before they dry `ball.home`

Home by both puddles before they dry.

> ◎ May  
> ◎ Back to November, before it dries up  
> ◎ Round the ball, and home to May

### 129. The 4:10 `ball.lift`

They pull again. It sticks, and the 4:10 does the rest.

Heard: Dee, Wim, Mo.

Pays off: the train at ten past four.

> **Dee:** Did you find her?  
> **You:** She’s coming home. When it rains.  
> **Wim:** It hasn’t rained in five weeks.  
> **Dee:** Can it go up now?  
> **You:** It can go up now.  
> ▸ *Pull*  
> **Dee:** It won’t go any higher.  
> **Mo:** We need somebody stronger.  
> **Wim:** That’s the ten past four.  
> **Dee:** The TRAIN’s stronger!  
> **Dee:** Hook the rope on. It goes, the ball goes up!  
> ▸ *Throw the rope on the train*  
> **Wim:** Ten.  
> **Dee:** Lanterns! Top of the hill! Everybody!

### 130. The long road `ball.down`

Everybody, down the long road by lantern.

Heard: Mo.

Pays off: march.stands

> **[ That evening ]**  
> ◎ The long road, all of you  
> **Mo:** Last one down buys the cocoa!  
> **[ The fair’s open. ]**

### 131. Between scenes `ball.after`

The fair is on, for as long as you like. Then the train.

> **You:** Wren said Old Chainstay. When it rains.


## Saturday

*July. The train to a dry lake.*

### 132. Saturday `july.boat`

Pim is fast now and wants a race. You want to finish the job first, so you say Saturday, and Pim gives you a paper boat for it. The land outside goes brown.

Heard: Pim, Conductor.

Sets up: the Saturday you miss.

Pays off: ball.close: what you told Wren to come home for.

> **[ July ]**  
> **Pim:** I’m FAST now! Race me!  
> **You:** Let me finish this job first. Saturday?  
> **Pim:** SATURDAY!  
> ▸ *Take the boat*  
> **You:** It hasn’t rained since April.  
> **Conductor:** Ice?  
> ▸ *Take some ice*  
> **You:** That’s the best thing that’s ever happened to me.  
> **Conductor:** Old Chainstay. Mind the gap.  
> ▸ *Put the boat in your bag*


## Old Chainstay

*Old Chainstay, July. The lake is gone.*

### 133. Thirteen feet up `low.stilts`

A fishing town thirteen feet up with nothing under it. The Fish goes round in what is left. The rain is all in one cloud.

Heard: Casper, Zelda.

Sets up: the wind and the cloud.

> **[ July ]**  
> **You:** Any luck?  
> **Casper:** Any minute.  
> ▸ *Look down the hole*  
> **You:** That’s a very big fish.  
> **Zelda:** It’s RIGHT THERE.  
> **Casper:** Don’t stare at him.  
> **You:** Where’s the lake?  
> **Casper:** It went out in June. No wind off The Big Ring, no rain.  
> **You:** What about that cloud?  
> **Casper:** Been there since April. It keeps it to itself.  
> **Zelda:** There’s a jar down there. On a brick.  
> **You:** I’ll go.

### 134. A jar on a brick `low.jar`

In a jar on the lake bed is a drawing from Wren: her on top of the lake, you at the bottom, a year apart.

Pays off: she said she would be on Old Chainstay.

> ◎ Down the ramp, and under the town  
> ▸ *Open the jar*  
> ▸ *Keep it*  
> **You:** She’s right up there. Last July.

### 135. Good plates `low.jobs`

You put a foot on Casper’s leaning house and prime the pump.

Heard: Linnet, Casper, Zelda, Olive.

Sets up: the pump, for the water you take home.

> ▸ *talk to Linnet*  
> ▸ *You landed in May.*  
> **Linnet:** I went for lunch.  
> ▸ *Can’t you take off?*  
> **Linnet:** She wants water. Or a wind.  
> **Linnet:** The wind brings the rain. No wind, no rain.  
> ▸ *look at the leg*  
> ▸ *look at the pump*  
> ◎ Casper’s house, from underneath  
> ◎ The pump by the station  
> ◎ … of 2  
> **Casper:** That leg’s always been short.  
> **You:** Are those plates?  
> **Casper:** Good plates.  
> ▸ *Shout “Pull!”*  
> **Zelda:** Is it STRAIGHT?  
> **Casper:** How would I know?  
> ▸ *Take the plates out*  
> ▸ *Slide the foot in*  
> ▸ *Shout “Let go!”*  
> **Casper:** Well, look at that.  
> **Casper:** Supper’s at eight. I’ve got my plates back.  
> **Casper:** Hang on to that winch.  
> **Zelda:** Everybody ELSE does!  
> **Olive:** No water, no coffee.  
> **Olive:** No coffee, no town.  
> ▸ *Loosen the top*  
> **Olive:** You have to give it some first.  
> **You:** Is that the last of it?  
> **Olive:** That’s the last of it.  
> ▸ *Pour it in*  
> ▸ *Pump*  
> **Olive:** The kettle!  
> **Olive:** On the house!  
> ◎ It has leaned for years. The bottom of it was always under the lake  
> ◎ The only water in Half Step comes out of it, and it doesn’t

### 136. There goes the Fish `low.fish`

Everybody carries the Fish to a lake that still has water, in a bath.

Heard: Casper, Zelda.

> **Casper:** There isn’t room for him now.  
> **Zelda:** There’s your BATH!  
> ▸ *Lift him*  
> **Zelda:** He’s HEAVY!  
> **Casper:** Nineteen years.  
> **Casper:** Hello, you.  
> ◎ Down to Mirror Lake. Keep the water in  
> ◎ Nearly there  
> ▸ *Tip the bath*  
> **Zelda:** There goes the Fish.  
> **You:** Any luck?  
> **Casper:** Any minute.

### 137. For Hal `low.pool`

Where the Fish was is a letter for Hal. You don’t read it.

Heard: Zelda.

Sets up: carry.pour

> **Zelda:** There’s ANOTHER one.  
> ▸ *Pick it up*  
> **You:** It’s for Hal.  
> ▸ *Put it in your pocket*  
> **Zelda:** Aren’t you going to read it?

### 138. Just tonight `low.summer`

“Just tonight, then.” Days go by: supper, swimming, one more day.

Heard: Casper, Olive, Zelda.

Sets up: you, doing what Wren did.

Pays off: the bag; “I’m only here till the list’s done”.

> **Casper:** There’s a spare room. It’s straight now.  
> **You:** Just tonight, then.  
> ▸ *One more day*  
> **Olive:** Who hasn’t had thirds?  
> **Casper:** Nine seconds.  
> **Zelda:** TEN!  
> **Casper:** Look at that.

### 139. The bottom of the bag `low.bag`

You unpack your bag to the bottom, for the first time.

Heard: Casper.

Pays off: the packed bag (day.morning).

> ▸ *Dot’s jam*  
> ▸ *Walt’s soup jar*  
> ▸ *Frank’s mitten*  
> ▸ *Dee’s disc*  
> ▸ *Wim’s scorecard*  
> ▸ *The book*  
> ▸ *What’s that at the bottom?*  
> ▸ *Fold it up again*  
> **You:** What day is it?  
> **Casper:** Tuesday.

### 140. Between scenes `low.quay`

Another morning.

### 141. A dinner plate `low.call`

Hal rings. The last puddle is down to a dinner plate. If it dries up, Wren can’t get home.

Heard: Hal.

Sets up: the one thing that can still be lost.

> **Hal:** It’s Lamp Lane. It’s down to a dinner plate.  
> **You:** And if it dries up?  
> **Hal:** Then that’s Wren’s way home gone.  
> ▸ *Hang up*

### 142. Two buckets `low.buckets`

Out in the middle of the dry lake are two buckets, weighed down with stones: Wren’s, left for you.

> **You:** What’s that, out there?  
> ◎ Out to the middle of the lake  
> ▸ *Tip the stones out*  
> **You:** Oh.

### 143. Kettles, everybody `low.fill`

Kettles, everybody. The whole town fills a tank on a train.

Heard: Olive, Casper.

> **Olive:** How much do you need?  
> **You:** All of it.  
> **Olive:** Kettles, everybody!  
> ▸ *Pump*  
> **Casper:** By rail. We’ve never tried that.

### 144. Between scenes `low.after`

To the train, with a lake on the back.

Heard: Linnet.

> **You:** The train’s in, and it has a tank on the back.  
> ◎ Take the water home to Little Ringham


## A chapter and a bit

*The train home.*

### 145. A chapter and a bit `aboard5.take5`

The last chapter there is.

Heard: Conductor.

Written there: Joan was home. Gail said to / fill them in, all of them. / She’d sent for the gravel.

> **You:** One chapter?  
> **Conductor:** Next stop, Little Ringham.  
> **Conductor:** One and a bit. We’re going slow.  
> ▸ *Take out the book*  
> ▸ *Open it*  
> ▸ *Read*


## Standing Water, chapter five

*Inside the book, its last chapter.*

### 146. Fill them in `flat.gravel`

Joan is home, so the potholes can go. You fill them together.

> **[ September ]**  
> ◎ The fifth pothole, with gravel  
> ▸ *Go with Joan*

### 147. The loud one `flat.five`

The fifth, full of birds.

Heard: Joan.

> **Joan:** Turn it down.  
> **You:** I can’t hear anything.  
> **Joan:** That’s birds.

### 148. Just stood in it `flat.three`

Joan stands in one for once.

Heard: Joan, Gail.

> **Joan:** I never just stood in one.  
> **Joan:** Oh, that’s horrible.  
> **Joan:** I like it.  
> **Gail:** Did you step in it?

### 149. After dark `flat.four`

The fourth, after dark. Leave it a bit open, somebody might want to find it.

Heard: Joan.

> **Joan:** I kept the lamp on the edge so you’d see it.  
> **You:** I saw it.  
> **Joan:** Tamp it.  
> **Joan:** Leave it.  
> **Joan:** Somebody might want to find it.

### 150. The middle of the road `flat.mine`

Emil’s. There is one chair in it now, and he says do mine. He moves the chairs into the road. The seventh stays open: somebody might want it.

Heard: Gail, Emil.

Sets up: the last pothole, watered.

Pays off: book.walt; soup.home.

> **Gail:** That leaves Emil’s.  
> **Emil:** Who’s in it?  
> ▸ *Look in it*  
> **You:** One chair.  
> **Emil:** Do mine, then.  
> **Emil:** One.  
> **Emil:** Go on.  
> **You:** That’s the middle of the road.  
> **Emil:** They’ll go round.  
> **Emil:** Bring that one.  
> **You:** Isn’t it hers?  
> **Emil:** It’s a chair.  
> ▸ *Bring the other chair*  
> **Gail:** That’s all but one.  
> **You:** Leave that one. Somebody might want it.  
> **Gail:** Then somebody had better water it.  
> **Emil:** There’s soup.  
> **You:** Does it want salt?  
> **Emil:** It does not.


## The slow train

*The slow train home, with a lake on the back.*

### 151. Go easy `tank.night`

Home at a walk, so as not to slop.

Heard: Conductor.

> **Conductor:** This is as fast as she goes. She slops.  
> **You:** That’s most of a lake back there.  
> **Conductor:** It’s been asking when we get in.  
> **Conductor:** Little Ringham. Go easy.


## Two buckets

*Little Ringham, July. The last puddle is the size of a plate.*

### 152. A dinner plate `carry.plate`

The puddle is a plate. January is in it.

Heard: Hal.

> **Hal:** It was a bath on Monday.  
> ▸ *Look in*  
> **You:** That’s January.  
> **Hal:** How much did you bring?  
> **You:** Most of a lake.

### 153. Two buckets of lake `carry.finn`

Finn the horse carries two buckets up to Lamp Lane at a walk, and the whole road comes out with kettles.

Pays off: nights.bucket

> ◎ Get on Finn  
> ◎ Take the water to Lamp Lane  
> ◎ …%  
> **You:** He’ll walk it. Run, and it slops.  
> **You:** Easy, Finn.

### 154. From a plate to a tray `carry.pour`

Everybody pours. Hal reads Wren’s letter: “Not yet.”

Heard: Pim.

Pays off: low.pool

Written there: Not yet.

> ▸ *Pour*  
> **Pim:** Where’s it all GOING?  
> **You:** January.  
> ▸ *Give Hal the letter*

### 155. It was Saturday `carry.race`

You said Saturday, and you missed it. You and Pim blow two paper boats across the puddle. Pim has got faster without you.

Heard: Pim.

Sets up: the real race.

Pays off: july.boat

> **Pim:** You said Saturday.  
> **You:** I know.  
> **Pim:** That’s how you get puddles.  
> **You:** Are you still fast?  
> **Pim:** FASTER.  
> ▸ *Blow*  
> **Pim:** Again.

### 156. The bag `carry.nail`

Your bag is empty. You hang it up.

Pays off: the packed bag.

> ▸ *Hang it up*

### 157. The curb `carry.stop`

Evening. Everybody you have met sits on the curb round a wet place in the road, looking up.

### 158. Between scenes `carry.after`

To the island with the winds.

> **You:** Wren can’t come home until it rains.  
> **You:** Rain blows in off The Big Ring. And there’s no wind.  
> **You:** I’d better go and see why.


## Only us

*September. The train to the island the weather comes from.*

### 159. Only us `sept.pin`

Nothing moves outside. A paper pinwheel in the window turns only because the train does.

Heard: Conductor.

Sets up: no wind anywhere.

> **[ September ]**  
> **You:** All of August, and not a drop.  
> **Conductor:** Somebody left this. In March.  
> ▸ *Take it*  
> ▸ *Stick it in the window*  
> **You:** It works!  
> **Conductor:** That’s only us.  
> **Conductor:** The Big Ring. Hold on to nothing.


## Four winds

*The Big Ring, September. No wind since April.*

### 160. Not a breath `winds.still`

Augusta and Leopold argue whether the vane stopped the wind or the wind the vane. The wind comes from four places and all four have stopped.

Heard: Augusta, Leopold.

Sets up: four winds; the vane.

> **[ September ]**  
> **[ The Big Ring ]**  
> **Augusta:** It isn’t pointing at anything.  
> **Leopold:** It’s pointing at me.  
> **You:** What does it usually do?  
> **Augusta:** Goes round.  
> **Leopold:** The vane stopped, so the wind stopped.  
> **Augusta:** The wind stopped, so the vane stopped.  
> **You:** When was this?  
> **Augusta:** April. It hasn’t rained since, either.  
> **You:** It has to rain. Or Wren can’t come home.  
> **Augusta:** Then you want the wind back. It brings the rain.  
> **You:** Where does the wind come from?  
> **Augusta:** Four places.  
> **You:** North. There’s a horn.  
> **You:** East. There’s a fish.  
> **You:** South. There’s a keyhole.  
> **You:** West. There’s a boat.  
> **You:** Are they all broken?  
> **Augusta:** I’ve been meaning to write to somebody.  
> **You:** I think it’s me.  
> **Augusta:** Any order you like, dear. The train goes to all of them.

### 161. Four winds `winds.four`

In any order: a horn forty feet long with Frank and Edie, a paper fish the size of a bus with Dee and Mo, a keyhole full of tumbleweed with Dot and Walt, a boat with Casper and Zelda. Each blows for good, and at each there is a yellow tag of Wren’s, dated last September.

Heard: Edie, Frank, Dee, Mo, Dot, Walt, Casper, Zelda, Everybody.

Sets up: she didn’t go back in (homeward.round), and is looking for the rain that gets her home.

Written there: W. / September 2 / Looking for rain / W. / September 9 / Sweater on! / W. / September 17 / LEAVES / W. / September 30 / Never been this late

> ◎ The north wind, at the Alm  
> ◎ The east wind, on Pine Beach  
> ◎ The south wind, at Keyhole Arch  
> ◎ The west wind, on the beach below Driftwood  
> ◎ Frank and Edie came to hear a horn forty feet long. It’s in two pieces  
> ◎ Dee and Mo have a paper fish the size of a bus, lying down  
> ◎ Walt is sitting on a rock, looking at five months of tumbleweed  
> ◎ Casper and Zelda have a boat, and nothing to blow her along  
> ◎ Back to Hollis, under the clock tower  
> ◎ All four of them are blowing  
> **You:** The north wind’s blowing  
> **You:** The east wind’s blowing  
> **You:** The south wind’s blowing  
> **You:** The west wind’s blowing  
> **You:** The north wind, at the Alm  
> **You:** The east wind, on Pine Beach  
> **You:** The south wind, at Keyhole Arch  
> **You:** The west wind, on the beach below Driftwood  
> **You:** The station’s down the road. There’s a train to each.  
> ▸ *talk to Edie and Frank*  
> ▸ *talk to Dee and Mo*  
> ▸ *talk to Dot and Walt*  
> ▸ *talk to Casper and Zelda*  
> ◎ 3 of 4  
> ▸ *Read the tag*  
> ▸ *Leave it there*  
> **You:** That’s Wren.  
> **You:** In SEPTEMBER?  
> **You:** Her again. A week later.  
> **You:** She’s still here.  
> **You:** She didn’t go back in!  
> **You:** That’s the north wind.  
> **You:** That’s the east wind.  
> **You:** That’s the south wind.  
> **You:** That’s the west wind.  
> **You:** All four. I ought to see what the vane makes of it.  
> **Edie:** We came all this way to hear the horn!  
> **Edie:** Not a PEEP since April!  
> **Frank:** It’s in two pieces.  
> **Edie:** WHAT DID HE SAY?  
> **You:** IT’S IN TWO PIECES!  
> ▸ *Pull the strap tight*  
> ▸ *Take a breath. Let go to blow*  
> ▸ *A bigger one*  
> ▸ *All the breath you’ve got*  
> **Frank:** That’s how everybody starts.  
> **Frank:** She heard you.  
> **Frank:** Wait for it.  
> **Edie:** I HEARD THAT!  
> **Dee:** He’s supposed to be in the SKY!  
> **You:** How do you get him up?  
> **Dee:** You RUN! I’ve done it nine times!  
> **Mo:** I make it two.  
> ▸ *Tie him on*  
> **You:** Down the beach, as fast as you like  
> ◎ Down the beach, as fast as you like  
> **Dee:** LET HIM GO!  
> **Dee:** FASTER!  
> ▸ *Let him go*  
> **Dee:** The gate! He’s going through the GATE!  
> **You:** Where’s he going?  
> **Mo:** He’ll be back for supper.  
> **Dot:** The wind lives behind there.  
> **Dot:** You can hear it knocking.  
> **You:** How long have you been sitting here?  
> **Walt:** It’s a very good rock.  
> **Dot:** That one’s Gerald.  
> **You:** Straight at it. Don’t brake  
> **You:** Aim for the tumbleweed  
> **You:** Try that again, faster  
> **Walt:** You braked.  
> **Dot:** Get DOWN!  
> **Dot:** Bye, Gerald!  
> **Casper:** No lake at home. So I borrowed a boat.  
> **Zelda:** The sails weigh a TON!  
> **You:** How many have you got to pull?  
> **Zelda:** SIX! Seven with you!  
> ▸ *Take the end of the rope*  
> **Casper:** And… HEAVE!  
> ▸ *Pull*  
> **Casper:** Together!  
> **Casper:** Now we wait.  
> **Everybody:** OH!  
> **You:** Where are you going?  
> **Casper:** Fishing!

### 162. Which way it points `winds.tower`

Up on the tower. It was only the nut. The vane points at a cloud, over Old Chainstay.

Heard: Augusta, Leopold.

> **Augusta:** It’s pointing at everything.  
> **Leopold:** It’s SHOWING OFF.  
> **You:** It’s only the nut.  
> **Leopold:** So it was the vane.  
> “Loosen it”  
> ▸ *And let it go*  
> **You:** What’s it pointing at?  
> **Leopold:** That’s a cloud.  
> **Augusta:** It’s been there since April.  
> **You:** I know that one. It’s over Old Chainstay.  
> **Augusta:** Well, tell it to come here.

### 163. Between scenes `winds.out`

To the train.

> **You:** All the rain there is, in one cloud.


## Where the rain went

*Old Chainstay, September. All the rain there is, in one cloud.*

### 164. Shut since April `sky.stuck`

Linnet’s plane is stuck on the dry lake, under the one cloud. You dig it out.

Heard: Linnet.

Sets up: parachute under the seat.

> **[ September ]**  
> **Linnet:** There’s a gap in that. Since yesterday.  
> **You:** That was me.  
> **Linnet:** It’s been raining in there since April.  
> **You:** Can we get in?  
> **Linnet:** I can’t. I’m stuck.  
> **You:** Is that all?  
> **Linnet:** You fly it. I get airsick.  
> **You:** You’re a pilot.  
> **Linnet:** I look straight ahead.  
> **Linnet:** Parachute’s under the seat.  
> **You:** What for?  
> **Linnet:** Getting home.

### 165. Between scenes `sky.up`

You fly up through a gap in the cloud and land on a town.

> ◎ Fly the seaplane up to Topcap  
> ◎ Straight ahead, up, and in through the gap in the cloud  
> ◎ In through the gap in the cloud  
> ◎ Land on Topcap  
> **You:** There’s a runway. Slow down, and down.  
> **You:** Back by the seaplane. Try that again.

### 166. It takes two `sky.valve`

Philo is the only one outdoors. It has rained there since April. You open the valve together, and jump.

Heard: Philo.

Pays off: it takes two (slope.rope).

> **Philo:** You’re dry.  
> **You:** Everybody is.  
> **Philo:** Everybody who?  
> **You:** It hasn’t rained down there since April.  
> **Philo:** It hasn’t stopped.  
> **You:** What does that do?  
> **Philo:** Lets it out. It takes two.  
> **You:** How many of you are there?  
> **Philo:** Everybody else went in. It’s raining.  
> ▸ *Take the other end*  
> **Philo:** What’s that?  
> **You:** That’s the sun.  
> **Philo:** Where’s it all going?  
> **You:** Down.  
> **You:** How do I get down?  
> **Philo:** Same way.  
> ▸ *Jump*

### 167. Between scenes `sky.down`

Down with the rain, under a parachute.

> ◎ Down to the lake  
> **You:** It’s raining.  
> ◎ Topcap

### 168. Any minute `sky.full`

The lake comes back and the plane floats. Casper has not moved.

Heard: Linnet, Casper.

Pays off: “Any luck?” “Any minute.”

> **Linnet:** You got it on my plane.  
> **Linnet:** Oh!  
> **Linnet:** She’s FLOATING!  
> **You:** Any luck?  
> **Casper:** Any minute.  
> **You:** She said she’d be here when it rained.

### 169. Between scenes `sky.after`

To the train.

> **You:** Augusta said to tell it to come. It’s on its way.


## The rain

*The Big Ring, and it rains.*

### 170. A wet thing `wet.drop`

The first drop hits Leopold.

Heard: Augusta, Leopold.

> **You:** I told it.  
> **Augusta:** Told what?  
> **Leopold:** Something hit me.  
> **Augusta:** Leopold.  
> **Augusta:** Get my big hat.

### 171. The rain `wet.rain`

It pours, and everybody is out in it. Hal rings: it is up to the sign on Lamp Lane. There is one more train.

Heard: Dot, Pim, Walt, Hal.

> **Dot:** I’m KEEPING this one!  
> **Pim:** It’s going in my BOOTS!  
> **Walt:** I’ll never say a word against it.  
> **You:** Hal’s on the phone.  
> ▸ *Pick it up*  
> **Hal:** It’s raining on Lamp Lane.  
> **You:** How deep is it?  
> **Hal:** It’s up to the sign.  
> **You:** Then she can get home.  
> **Hal:** There’s one more train tonight.

### 172. Our share `wet.ebb`

The Big Ring has had its share. The wind takes the rain on.

Heard: Augusta, Leopold.

> **Augusta:** That’s our share. The wind’s taking it on to Little Ringham.  
> **You:** And all this?  
> **Augusta:** Leopold. You’re on the drain.  
> **Leopold:** I wondered why it was pulling.

### 173. Between scenes `wet.after`

To the last train.

> **You:** There’s one more train tonight.


## The last train

*The last train of the night.*

### 174. Does anybody mind? `last.under`

The line goes under water twice, half a year each time: up into April, and into last October. Everybody else is gone. You stop at a lamp, and Wren gets on. You cross her off the envelope. She has a copy of the book on her lap, and nobody mentions it.

Heard: Conductor, Pim, Wren.

Pays off: ball.close: “when it rains”; “Find Wren?” (dusk.street).

> **[ The last train ]**  
> **Conductor:** The line’s under water.  
> **Conductor:** Does anybody mind?  
> **Pim:** No.  
> ▸ *Look out*  
> **You:** Hello?  
> ▸ *Wave*  
> **Wren:** You said when it rains.  
> **You:** YOU said when it rains.  
> **Wren:** Is there nobody else on this?  
> **You:** There was.  
> **You:** I’m the one who said I’d find you.  
> **Wren:** I lost one of those.  
> **Wren:** Where’s it going?  
> **You:** The end of the line. Then home.  
> **You:** Find Wren?  
> ▸ *Write it down*  
> ▸ *Put it in the book*  
> ▸ *Cross it off*


## The night before

*Homespoke, a year ago, the night before you left.*

### 175. The night before you came `before.line`

Homespoke, a year ago, the night before you left. You are in there, packing. Somebody put the book in your envelope, and that is tonight. The book is true, all of it, and it was your own street.

Heard: Wren.

Sets up: the book.

> **[ Homespoke ]**  
> **[ October, last year ]**  
> **Wren:** I know this one.  
> **You:** This was home. I haven’t left yet. I’m in there, packing.  
> **Wren:** What are you like?  
> **You:** Busy.  
> **You:** Somebody put your book in my envelope.  
> **Wren:** I never did.  
> **You:** No. That’s tonight.  
> **You:** Is it true, the book?  
> **Wren:** All of it.  
> **You:** And Joan?  
> **Wren:** I went in and got her.  
> **You:** I lived on that street.  
> **Wren:** The first one was outside your window.  
> **You:** I never noticed.  
> **Wren:** Nobody does. They go round.

### 176. In no hurry `before.ride`

You show Wren where you lived. She had a bike just like yours, and what you say depends on what you have changed. Emil from the book goes by on his evening walk. You can sit by the lake.

Heard: Emil, Wren.

Pays off: dusk.bike: “Wren had one just like it.”

> “One line left on the list”  
> **Emil:** Evening, Wren.  
> **Wren:** Evening, Emil.  
> **You:** THAT’S Emil?  
> **Wren:** I said. All of it.  
> ◎ Go home, to your old house on Spoke Street  
> **You:** Come on. I’ll show you where I lived.  
> **Wren:** I had one just like that.  
> **You:** Not any more. I’ve changed a few things.  
> **Wren:** Did it hurt?  
> **You:** Only the first one.  
> **You:** Dana said it always came back wet.  
> **Wren:** Did yours?  
> **You:** Every time.  
> ▸ *sit by the lake with Wren*  
> **Wren:** It’s a good lake.  
> **Wren:** I only stayed for one more swim.  
> **You:** How many was that?  
> **Wren:** All of them.  
> “look in at your own window”  
> ◎ You’re in there, a year ago, packing for Little Ringham

### 177. It’s only the cat `before.window`

You watch yourself fold socks. Wren has a clean copy of the book. She writes “For whoever’s next.” in the front, and holds on to it a moment before she lets go. You slip it into the envelope when you aren’t looking. “Meow.”

Heard: Wren.

Sets up: the last page (homeward.saturday).

Pays off: out.seat: how the book got there, and who wrote in the front of it.

> **Wren:** You fold your socks?  
> **You:** I did then.  
> **Wren:** It isn’t finished.  
> **You:** It’s how I found you.  
> ▸ *Take the book*  
> ▸ *Put it in the envelope*  
> **You:** Hello? Is somebody there?  
> ▸ *Meow*  
> **You:** Meow.  
> **You:** It’s only the cat.  
> **Wren:** You’ve got a cat?  
> **You:** No. I looked for it for an hour.  
> **Wren:** Who’s seeing you off?  
> **You:** Nobody. I didn’t tell anybody.  
> **Wren:** Why not?  
> **You:** There was nothing left to fix.

### 178. Between scenes `before.after`

To the first train.

Heard: Emil, Wren.

> **You:** The first train’s yours. It’s tomorrow at noon, and Wren’s in no hurry.  
> ◎ The first train  
> ◎ You’ll be on it. Sit behind yourself


## The first train

*The train of the first chapter, from the seat behind.*

### 179. Two newspapers `first.papers`

The first train again, from the seat behind yourself, behind two newspapers.

Heard: Wren, Chris, You, Conductor.

Pays off: in.stop: every line of it.

> **[ The first train ]**  
> **Wren:** It’s upside down.  
> ▸ *Turn it round*  
> ▸ *Look over the top*  
> **Wren:** That’s you?  
> **You:** That’s me.  
> **Wren:** You look dry.  
> **You:** Give it a minute.  
> **Wren:** That’ll be the hill.  
> **Chris:** You’re soaked.  
> **You:** I was reading. Then I was in the book.  
> **Chris:** Hello.  
> ▸ *Paper up!*  
> **You:** Who was that?  
> **Chris:** Two newspapers.  
> **Chris:** One each.  
> ▸ *Take the orange*  
> **Wren:** I like Chris.  
> **Conductor:** Mind the gap.  
> **Wren:** After you.  
> **You:** I’ve just gone.


## The first evening

*Little Ringham: last October, and then this one.*

### 180. Round it `homeward.round`

Wren, that August night again. Her first self rides in. She knows all of it, so she goes round it, and catches the first red leaf she has seen in a while.

Heard: Wren.

Sets up: why there is one Wren to fetch on the last train.

Pays off: the summer she has never seen past (ball.close).

> **[ August, again ]**  
> **Wren:** There I go.  
> **Wren:** I know all of it.  
> ▸ *Go round it*  
> **[ September ]**  
> ▸ *Catch it*  
> **Wren:** They go RED.  
> **Wren:** I’d forgotten.

### 181. From the grass `homeward.grass`

The first evening again, from the long grass. You put the lamps on. You ride out of the puddle. It is empty now, and it is the way home: April is in it, and home is the one after.

Heard: Wren, Somebody.

Pays off: dusk.lamps; the “Shh”.

> **[ The first evening ]**  
> **Wren:** The lamps are out.  
> **You:** Wait.  
> **Wren:** Who’s doing that?  
> **You:** Me.  
> **Wren:** Are you in a hurry?  
> **You:** I was.  
> **Somebody:** Evening!  
> **Wren:** That’s my jacket.  
> **You:** Shh.  
> **You:** That’s me as well.  
> **Wren:** How many of you are out tonight?  
> **You:** Three.  
> ▸ *Go to the puddle*  
> **Wren:** It’s raining in there.  
> **You:** That’s April. Home’s the one after.  
> **Wren:** Have you got room?  
> **You:** Get on the back.  
> ▸ *Get on*

### 182. Two on a bike `homeward.through`

Two on a bike, and two puddles: up into April, and in again, home.

> ◎ Home

### 183. You’re late `homeward.two`

Everybody who carried water is there. “You’re late.” Hal wants the goodbye back.

Heard: Pim, Hal, Wren.

Pays off: Hal’s letter.

> **Pim:** THERE’S TWO! THERE’S TWO OF THEM!  
> **Hal:** You’re late.  
> **Wren:** I stopped for a swim.  
> **Hal:** Did you get my letter?  
> **Wren:** It says goodbye.  
> **Hal:** I’d like it back.

### 184. One pothole `homeward.pothole`

You and Wren fill the last pothole, turn about. The water only shows who is standing there.

Heard: Wren, Hal, Pim.

Pays off: “not yet”; it takes two.

> **[ The next morning ]**  
> **Wren:** One pothole left. The first one.  
> ◎ Fill the first pothole  
> **You:** It’s the last thing on your list.  
> **Hal:** It only takes one.  
> **Wren:** Two’s quicker.  
> ▸ *Look in*  
> **Pim:** Is there another you in there?  
> **You:** No. That’s just us.  
> **Wren:** Then we’re all home.  
> **Hal:** That was the last way in.  
> **Wren:** I was the last one out.  
> **Pim:** I didn’t feel ANYTHING.  
> **Pim:** Where do I splash?  
> **Hal:** It’ll rain.

### 185. Saturday `homeward.saturday`

Pim has grown, and you raise the saddle. Dana asks again how you like to sit, and this time you know: it goes by the bars on your bike. Then you race Pim to the harbor past everybody you have met, each with their own last line. Afterward, on the quay, Wren writes the last page in your copy of the book. Nobody says anything.

Heard: Pim, Dana, Walt, Dot, Edie, Frank, Dee, Mo, Hal, Wren.

Pays off: “It isn’t finished” (before.window); the Saturday; the six; ninety; Frank; dusk.bike: “I don’t mind.” “You will.”

> **[ Saturday ]**  
> **Pim:** My knees keep hitting.  
> **You:** You’ve grown.  
> **Pim:** I haven’t.  
> ▸ *Undo the bolt*  
> ▸ *Do it up*  
> **Pim:** How much is that?  
> **You:** About an inch.  
> **Pim:** Since WHEN?  
> **You:** Since October.  
> **Dana:** Well? How do you like to sit?  
> **You:** Not how I started.  
> **You:** Up. So I can see things.  
> **You:** Like it’s an armchair.  
> **You:** Low down. I like the road there.  
> **You:** Low and wide.  
> **You:** Like this. Exactly like this.  
> **Dana:** I SAID you would.  
> **Pim:** It’s SATURDAY. And the list’s DONE.  
> **Walt:** It WAS a six.  
> **Dot:** Don’t start. They’re racing.  
> **Edie:** Frank’s going to say it.  
> **Frank:** Go.  
> **Edie:** WHAT DID HE SAY?  
> **Dee:** NINETY-ONE!  
> **Mo:** I make it forty.  
> **Hal:** Come on! COME ON!  
> ◎ Race Pim to the harbor  
> **Pim:** I WON! On a SATURDAY! *(if you lose)*  
> **You:** Best of three? *(if you lose)*  
> **Pim:** Best of THREE! *(if you win)*  
> **You:** Next Saturday. *(if you win)*  
> **You:** What happens now?  
> **Wren:** I don’t KNOW! I’ve never had this one!

### 186. Good any day `homeward.ticket`

A ticket there and back, good any day. It makes a good bookmark. Wren asks about a jungle. Hal is off to Wrenchberg till Sunday, and you say goodbye to each other. There is a loose board on the bridge. “When?” “Now.” The two of you go and look.

Heard: Hal, Wren.

Pays off: “not yet”; “then you can go home”; goodbye (april.light).

> **Hal:** That’s the list. This is yours.  
> ▸ *It makes a good bookmark*  
> **You:** Any day?  
> **Hal:** That’s what it says.  
> **Wren:** Does it go anywhere with a jungle?  
> **Hal:** You’ll have to find out.  
> **You:** There’s nothing left to fix.  
> **Hal:** No. Pim wants to know about next Saturday.  
> **You:** Where are you going?  
> **Hal:** Wrenchberg. Frank says it’ll snow.  
> **You:** When are you back?  
> **Hal:** Sunday.  
> ▸ *Go and look*  
> **You:** That wasn’t there before.  
> **Hal:** On the bridge. It’s come loose.  
> **You:** I’ll fix it.  
> **Hal:** When?  
> **You:** Now.  
> **Wren:** I’ll hold the other end.  
> **You:** Goodbye, Hal.  
> **Hal:** Goodbye. Oh. That’s not so bad.  
> **[ The end ]**

### 187. Between scenes `homeward.after`

It is yours.

> **You:** That’s the story. It’s October, and nobody’s in a hurry.


## Beside the story

*If you like. Nothing in the story asks for one, except that the train goes once three things are on your tree.*

### Little Ringham

**Wren’s drawings** `sketches`

> ◎ She pinned them up where she drew them  
> ▸ *look at the drawing*  
> **You:** Leave it there  
> **You:** One of Wren’s drawings. Of here.  
> **You:** Wren’s drawings  
> **You:** 3 of 5  
> **You:** That’s all five.  
> Wren drew, April: Nobody about. Good.  
> Wren drew, May: Walt waved. I waved back.  
> Wren drew, June: I keep coming up here.  
> Wren drew, July: Fixed nothing today.  
> Wren drew, August: I’d stay, if it stayed.

**Race Pim to the pond** `race`

> ◎ Pim is by the co-op house, on the bike you fixed  
> ▸ *talk to Pim*  
> **You:** race Pim  
> ◎ Beat Pim to the pond  
> **Pim:** Race you to the pond.  
> **Pim:** Three!  
> **Pim:** Two!  
> **Pim:** Go!  
> **Pim:** Best of three! *(if you lose)*  
> **Pim:** You’ve got longer legs.  
> **Pim:** Here. It’s my second best one.  
> **Pim:** Best of five?  
> **You:** Pim’s second best marble

**Turn the signs round** `signs`

> ◎ Dot is at the table. Walt isn’t  
> ◎ Three signs point the wrong way  
> ▸ *talk to Dot*  
> **You:** turn the sign  
> ◎ Turn the signs round  
> **You:** Where’s Walt?  
> **Dot:** Late. He follows the signs.  
> **Dot:** The wind’s been at them. Straight in off The Big Ring.  
> **You:** That’s the way.  
> **You:** That’s all of them.  
> **You:** STATION  
> **You:** HARBOR  
> **You:** LIFT  
> **Dot:** He was on time! I’d only just sat down.  
> **Dot:** Have the double six. It never helped me.  
> **Dot:** He’s early now. It’s worse.  
> **You:** The double six

**Get Hal’s hat back** `gull`

> ◎ Hal is on the shore road, looking up  
> ◎ A gull has it  
> ▸ *talk to Hal*  
> ◎ Get the hat off the gull  
> ◎ Take Hal his hat  
> **Hal:** A gull’s got my hat.  
> **You:** Which gull?  
> **Hal:** The one in the hat.  
> **You:** He’s off again.  
> **You:** Still got it.  
> **You:** He dropped it!  
> **Hal:** It’s been to sea.  
> **Hal:** He left you a feather.  
> **Hal:** I hold on to it now.  
> **You:** A gull’s feather

**Beat Dee’s time** `record`

> ◎ Easy Does It, from the top of the little lift  
> ▸ *talk to Dee*  
> ◎ Down Easy Does It  
> **Dee:** Easy Does It in 3! ONE HAND!  
> **Dee:** I had the ball in the other one! You go! GO!  
> **You:** It starts when you do.  
> **You:** Too slow. Dee’s still up there.  
> **Dee:** HOW LONG?  
> **Dee:** I CAN’T HEAR YOU!  
> **Dee:** I’ve started using both hands.  
> **You:** Dee’s egg timer

**Deliver the mail** `mail`

> ◎ Ines is outside the station with a bag  
> ◎ Four huts, four letters  
> ▸ *talk to Ines*  
> **You:** post it  
> ◎ Deliver the mail · 3 of 4  
> **Ines:** I wasn’t the only one on that train.  
> **Ines:** This is August’s mail.  
> **You:** “Come swimming Saturday.”  
> **You:** “The boat is ready. Come before September.”  
> **You:** “Sorry I missed your birthday. Which one was it?”  
> **You:** “To the fix-it person. My gate still squeaks.”  
> **You:** There’s nowhere to post that one.  
> **You:** Oh. That’s me.  
> **Ines:** Somebody went swimming Saturday. In a coat.  
> **You:** A letter for the fix-it person

**Ride Finn home** `finn`

> ◎ There’s a horse on the station platform  
> ▸ *say hello to him*  
> ◎ Ride Finn home  
> **Hal:** That’s Finn. He’s met every train since August.  
> **You:** Who’s he waiting for?  
> **Hal:** He won’t say. The cat’s Roti.  
> **Hal:** Take him home. He likes to run it.  
> **You:** There’s a tag on him.  
> **You:** “FINN. He meets the trains. Please ride him home.”  
> **You:** Hold L2 in a corner and he drifts.  
> **You:** Hold Q in a corner and he drifts.  
> **You:** Hold Drift in a corner and he drifts.  
> **You:** FINN  
> **You:** Trains met   71  
> **You:** On time   71  
> **You:** Seventy-one trains, and he was on time for all of them.  
> **You:** He’ll come if you whistle now. It’s in your pocket.  
> **You:** A whistle  
> **You:** Finn comes when he hears it. He won’t step in a puddle  
> **You:** Here he comes.  
> **You:** He met my train.  
> **You:** Finn’s old shoe

**Help Dot with a flat** `flat`

> ◎ On the way up to the woods. You’ve got a pump now  
> ▸ *help Dot*  
> **You:** pump  
> **You:** and once more  
> **Dot:** It’s only flat at the bottom.  
> **Dot:** Oh, it’s round! It’s been years.  
> **Dot:** Take the bell. I shout.  
> **You:** Dot’s bell

**Get Pim’s kite up** `kite`

> ◎ Pim is on the grass by the pond  
> ▸ *take the string*  
> ◎ Ride fast enough to get it up  
> **Pim:** It won’t go up.  
> **Pim:** I’ve asked it.  
> **Pim:** Tie it on your bike and GO.  
> **You:** Faster!  
> **Pim:** It’s UP! IT’S UP!  
> **Pim:** Topcap can see THAT! The town in the SKY!  
> **Pim:** How do I get it down?  
> **Pim:** I live here now.  
> **You:** A bow off Pim’s kite

**Lend Hobday a minute** `hobday`

> ◎ Hobday is by Harbour Street, with a clock in eleven pieces  
> ◎ Ride off, and come back when it’s been a minute  
> ▸ *talk to Hobday*  
> ◎ It’s been a minute  
> ◎ Come back in exactly a minute  
> **Hobday:** It’s Hal’s clock. It was four minutes slow. Now it’s in pieces.  
> **You:** What do you need?  
> **Hobday:** A minute. I’ve nothing here to count one with.  
> **Hobday:** Ride off, and come back when it’s been one.  
> **Hobday:** Starting... now.  
> **Hobday:** 3 seconds. You’re in a hurry.  
> **Hobday:** 3. You stopped to look at something.  
> **Hobday:** Once more. Starting... now.  
> **Hobday:** 3. We’ll call that a minute.  
> **Hobday:** 3! That’s a minute, near enough.  
> **Hobday:** Hear that? It’s going.  
> **Hobday:** There was some spring left over. I made you these.  
> **Hobday:** I wind it on Mondays.  
> **Hobday:** I start looking forward to it on Wednesday.  
> **You:** The old minute hand

**Stop on Rae’s line** `rae`

> ◎ Rae makes brakes in the boat shed, east over the lake  
> ◎ Fast, and then stopped, with your front wheel on yellow  
> ▸ *talk to Rae*  
> ◎ Go fast, and stop on the yellow line  
> **Rae:** A bike! Hold still.  
> **You:** What are you doing?  
> **Rae:** Giving you my brakes. There. Go fast, and stop on the yellow line.  
> **Rae:** You never came by the shed, so I came by yours.  
> **Rae:** Hold still. There. Go fast, and stop on the yellow line.  
> **Rae:** FASTER than that!  
> **Rae:** Short! They’re better than you think.  
> **Rae:** Long! Squeeze like you mean it.  
> **Rae:** Close enough. I’ll move the line.  
> **Rae:** ON the line!  
> **Rae:** Thirty years, and I still clap.  
> **Rae:** I’m working on a slower one.  
> **Rae:** For when there’s something to look at.  
> **You:** Rae’s yellow brush

**Bend Al’s crank** `al`

> ◎ Al is by Platform Lane, with a crank and a rope  
> ◎ Keep pedaling. Al won’t let go  
> ▸ *talk to Al*  
> **You:** try to bend it  
> ◎ Pull Al along · 3 of 40 ft  
> **Al:** I make cranks. They don’t bend.  
> **You:** They all bend.  
> **Al:** Right. Mine’s going on your bike. You pedal, I’ll hold on to the back.  
> **Al:** Go on. BEND it.  
> **Al:** I’ve brought you a crank. It doesn’t bend.  
> **Al:** You pedal, I’ll hold on to the back. Go on. BEND it.  
> **Al:** Pedal!  
> **Al:** I’m digging my heels in!  
> **Al:** My HEELS!  
> **Al:** I hadn’t even leaned yet. Again!  
> **Al:** Look at that! Straight as a ruler.  
> **You:** Are you all right?  
> **Al:** These were new shoes. Keep the crank.  
> **Al:** Is it still straight?  
> **Al:** Mine too. I check at lunch.  
> **You:** The cloth Al polished it with

**What’s that hum?** `bertil`

> ◎ It comes from a workshop east of Half Step  
> ◎ Coast past the workshop. No pedaling  
> ▸ *talk to Bertil*  
> ◎ Coast past Bertil without pedaling  
> **You:** Coast past once more, and listen  
> **You:** What’s that hum?  
> **Bertil:** Forty hubs, all running. I make them.  
> **Bertil:** Yours isn’t humming. Coast past, and I’ll listen.  
> **Bertil:** I could hear you from Old Chainstay. You squeak.  
> **Bertil:** Coast past, and I’ll listen.  
> **Bertil:** That was pedaling.  
> **You:** Shh. He’s listening.  
> **Bertil:** Sand. The lake’s in everybody’s, this year.  
> **Bertil:** I’ll just be a minute.  
> **Bertil:** That’s one of mine. Go on, coast.  
> **You:** It HUMS!  
> **Bertil:** It does, doesn’t it.  
> **Bertil:** No honey, mind. People do ask.  
> **Bertil:** Another letter about honey.  
> **Bertil:** They sound so hopeful.  
> **You:** A jar that says NOT HONEY

**Change gear for Osamu** `osamu`

> ◎ Osamu is outside the big workshop in Momiji, listening  
> ◎ Up and down outside, through your gears  
> ▸ *talk to Osamu*  
> ◎ Change gear near Osamu · 3 of undefined  
> **You:** Can I help with anything?  
> **Osamu:** I listen to gears. It’s my whole job.  
> **Osamu:** Ride up and down, and change. I’d love to hear yours.  
> **Osamu:** I took the train. I counted every joint in the track.  
> **Osamu:** Ride up and down for me, and change gear.  
> **Osamu:** Mm.  
> **Osamu:** Mm!  
> **Osamu:** Ah.  
> **Osamu:** Oh.  
> **Osamu:** That one’s sad.  
> **Osamu:** One of yours is sad. I’ve given you mine.  
> **Osamu:** I’ve listened to every tooth.  
> **Osamu:** I took Sunday off, and listened to a river.  
> **Osamu:** Very good gears.  
> **You:** The sad tooth

**A teacup on a parachute** `cup`

> ◎ It’s on the grass northeast of the station. It wasn’t there yesterday  
> ◎ It has a label on it  
> ▸ *pick it up*  
> ◎ Throw it back up  
> ▸ *throw it back up*  
> **You:** throw it higher  
> **You:** A teacup. On a parachute.  
> **You:** “Topcap, the town in the sky. If found, please throw back up.”  
> **You:** All right.  
> ◎ It’s coming back.  
> ◎ It’s coming back again.  
> **You:** Got it.  
> **You:** pick it up  
> **You:** I’ll hang on to it.  
> **You:** I’ll drop it in, if I’m ever passing.  
> **You:** A teacup from the sky

### Wrenchberg

**Wren’s drawings** `sketches2`

> ◎ She pinned them up where she drew them  
> ▸ *look at the drawing*  
> **You:** Leave it there  
> **You:** One of Wren’s drawings. Of here.  
> **You:** Wren’s drawings  
> **You:** 3 of 5  
> **You:** That’s all five.  
> Wren drew, December: Frank says it will snow.  
> Wren drew, January: It snowed.  
> Wren drew, January: Skied this backward.  
> Wren drew, February: It’s melting.  
> Wren drew, February: There’s summer in the puddles.

**Take the rolls round** `bread`

> ◎ Edie is outside with a tray  
> ◎ Four doors. They like them hot  
> ▸ *talk to Edie*  
> **You:** knock  
> ◎ Take the rolls round · 3 of 4  
> **Edie:** Four doors. They like them hot.  
> **Edie:** Frank does it, but he arrives with two.  
> **You:** “Is that Edie’s? Is that HOT?”  
> **You:** “We thought you were Frank.”  
> **You:** “Just the one? Oh, well.”  
> **You:** “Shh. I’m not sharing it.”  
> **You:** Four. I didn’t eat any.  
> **You:** I might have eaten one.  
> **Edie:** They’ve asked for you. By name. They called you Not Frank.  
> **You:** Edie’s tin

**Find the snowmen’s hats** `hats`

> ◎ Frank is looking at three snowmen  
> ◎ The wind took them down to the lake  
> ▸ *talk to Frank*  
> **You:** pick up the hat  
> ◎ Find the hats · 3 of 3  
> ◎ Take the hats to Frank  
> **You:** give Frank the hats  
> **Frank:** Somebody’s had the hats off my snowmen.  
> **Frank:** I’m not cross. They’re cold.  
> **Frank:** Better.  
> **Frank:** Snowed.  
> **You:** A very small hat

**Bring Ferris some wood** `wood`

> ◎ Ferris is at the ironworks, with a small fire  
> ◎ Three piles, in the woods round about  
> ▸ *talk to Ferris*  
> **You:** pick up the wood  
> ◎ Bring Ferris some wood · 3 of 3  
> ◎ Take the wood to Ferris  
> **You:** put it on the fire  
> **Ferris:** I can’t leave the fire. It sulks.  
> **Ferris:** Could you bring me some birch? It likes birch.  
> **Ferris:** Listen to that. That’s it purring.  
> **Ferris:** Made you something.  
> **Ferris:** It’s asked after you.  
> **You:** An iron leaf

**Free the storm bells** `bells`

> ◎ Wendell is by the bridge over the lake  
> ◎ Four of them, round the lake  
> ▸ *talk to Wendell*  
> **You:** knock the ice off  
> **You:** and again  
> **You:** ring it  
> ◎ Free the storm bells · 3 of 4  
> **Wendell:** When you can’t see, you ride to the bells.  
> **Wendell:** They’ve frozen up. I haven’t heard one all week.  
> **You:** They can hear each other.  
> **Wendell:** I leave the window open now.  
> **You:** A small bell

**Light the lamp on the hill** `lamp`

> ◎ Wendell is by the bridge over the lake  
> ◎ It’s up on the island, in the middle of the lake  
> ▸ *talk to Wendell*  
> ◎ Light the lamp on the hill  
> **Wendell:** That lamp went out in June.  
> **You:** Nobody lit it?  
> **Wendell:** Everybody thought somebody had.  
> **You:** It’s rusted shut. And there’s a puddle.  
> **You:** It’s summer in the puddle by it  
> **You:** Summer. It only just went out.  
> **You:** Shut its little door  
> **You:** shut the little door  
> **You:** light it  
> ◎ Back through the puddle  
> **You:** The puddle’s getting smaller.  
> **You:** Winter again.  
> **You:** That little door’s banging.  
> **You:** The puddle’s behind me.  
> **You:** It’s still banging. Shut the door first.  
> **You:** It’s summer out there. The puddle’s this way.  
> **You:** Tell Wendell  
> **You:** It’s lit.  
> **You:** It’s been lit since summer.  
> **Wendell:** That one? Never goes out.  
> **You:** You said it went out in June.  
> **Wendell:** Did I? Lovely lamp, that.  
> **Wendell:** I steer by it. Everybody does.  
> **You:** One burnt match

**Race Bo down the meadow** `sled`

> ◎ Bo is at the top of the meadow, with two sleds  
> ◎ Two sleds, at the top of the meadow  
> ▸ *talk to Bo*  
> **You:** race Bo  
> ◎ Beat Bo down the meadow  
> **Bo:** That one’s yours! Hold the rope! LEAN!  
> **You:** We haven’t started.  
> **Bo:** That’s why you’re losing!  
> **Bo:** Three!  
> **Bo:** Two!  
> **Bo:** Go!  
> **Bo:** AAAAAAA!  
> **You:** Left stick steers, forward tucks you in, back digs your heels in  
> **You:** A D steer, W tucks you in, S digs your heels in  
> **You:** Steer, up to tuck in, down to dig your heels in  
> **Bo:** You have to lean! *(if you lose)*  
> **Bo:** You leaned.  
> **Bo:** It’s only a tray, you know. Mine.  
> **You:** A piece of sled rope

**Knock off Junie’s cans** `cans`

> ◎ Junie is on the lake road, with a pile of snowballs  
> ◎ Six cans, on six posts  
> ▸ *talk to Junie*  
> ▸ *throw a snowball*  
> ◎ Knock off the cans  
> ◎ Tell Junie  
> **Junie:** Six cans.  
> **Junie:** I can do it without stopping.  
> **You:** One.  
> **You:** That’s two.  
> **You:** Three.  
> **You:** Four!  
> **You:** One more.  
> **You:** Rolling, you have to throw early.  
> **You:** All six. 3 snowballs.  
> **Junie:** I heard clanking.  
> **Junie:** And a lot of not clanking.  
> **Junie:** I’m putting them further apart.  
> **You:** The lid of a can

**Catch one with Otto** `fish`

> ◎ Otto is sitting in the middle of the lake  
> ◎ Drill a hole anywhere on the ice  
> ▸ *talk to Otto*  
> ◎ Catch a fish through the ice  
> ◎ Show Otto  
> **You:** How long have you been here?  
> **Otto:** Tuesday.  
> **Otto:** Take the other rod. It’s luckier.  
> **You:** Stop anywhere on the ice and drill. Lift the lure, and let it drop.  
> **Otto:** They can hear you hoping.  
> **Otto:** Put it back. It’s got a week ahead of it.  
> **Otto:** Keep the rod. I only like the sitting.  
> **Otto:** Is it still Tuesday?  
> **You:** Otto’s spare lure

**Take Otto his cocoa** `cocoa`

> ◎ Tove is on the island hill, with a kettle on  
> ◎ Down the hill to the lake. Don’t spill it  
> ▸ *talk to Tove*  
> **You:** fill the cup again  
> **You:** Back to Tove for more  
> ◎ Take Otto his cocoa  
> **Tove:** Would you run this down to Otto? He forgets he’s cold.  
> **Tove:** I’ve lost the lid. Sorry.  
> **Tove:** He drank it that fast?  
> **Otto:** Is there a cup under this cup?  
> **Otto:** It’s a lovely cup.  
> **Otto:** Most of it’s here.  
> **Otto:** You’re wearing the rest.  
> **Tove:** I found the lid. It was on the pot.  
> **You:** Tove’s second best mug

**Stop on Rae’s line** `rae`

> ◎ Rae makes brakes in the boat shed, east over the lake  
> ◎ Fast, and then stopped, with your front wheel on yellow  
> ▸ *talk to Rae*  
> ◎ Go fast, and stop on the yellow line  
> **Rae:** A bike! Hold still.  
> **You:** What are you doing?  
> **Rae:** Giving you my brakes. There. Go fast, and stop on the yellow line.  
> **Rae:** You never came by the shed, so I came by yours.  
> **Rae:** Hold still. There. Go fast, and stop on the yellow line.  
> **Rae:** FASTER than that!  
> **Rae:** Short! They’re better than you think.  
> **Rae:** Long! Squeeze like you mean it.  
> **Rae:** Close enough. I’ll move the line.  
> **Rae:** ON the line!  
> **Rae:** Thirty years, and I still clap.  
> **Rae:** I’m working on a slower one.  
> **Rae:** For when there’s something to look at.  
> **You:** Rae’s yellow brush

**A front door** `door`

> ◎ It’s standing on its own behind The Slipped Chain. There’s no house  
> ◎ It’s open now  
> ▸ *knock*  
> ◎ Go in  
> **You:** Nobody’s in.  
> **You:** There’s no in.  
> **You:** That’s round it.  
> **You:** There’s a label on the back.  
> **You:** “14 Updraft Street, Topcap. Mind the step.”  
> **You:** I’ll take the key. In case I’m ever passing.  
> **You:** The key to 14 Updraft Street

### High Flange

**Wren’s drawings** `sketches3`

> ◎ She pinned them up where she drew them  
> ▸ *look at the drawing*  
> **You:** Leave it there  
> **You:** One of Wren’s drawings. Of here.  
> **You:** Wren’s drawings  
> **You:** 3 of 5  
> **You:** That’s all five.  
> Wren drew, May: You can hear all three towns from here.  
> Wren drew, May: Top of the long road. Don’t look down.  
> Wren drew, May: I could live up here.  
> Wren drew, May: Same fair. Same rain. Same me.  
> Wren drew, May: Next year I’ll stay longer.

**Put the posters up** `posters`

> ◎ Ines is outside the station with a roll of paper  
> ◎ Five boards, with last year’s still on them  
> ▸ *talk to Ines*  
> **You:** put it up  
> ◎ Put the posters up · 3 of undefined  
> ◎ Back to Ines  
> **Ines:** The fair’s on Saturday.  
> **You:** There isn’t one.  
> **Ines:** Then nobody’s told the posters.  
> **Ines:** These say there’s going to be a fair.  
> **You:** There is one. It’s on.  
> **Ines:** Then we’d better hurry.  
> **Ines:** Everybody’s here already.  
> **Ines:** Now they know why.  
> **You:** HOBBY  
> **You:** FAIR  
> **You:** THIS MAY  
> **You:** LAST MAY  
> **You:** Last year’s. There are two yellow jackets in it.  
> **Ines:** People are packing already.  
> **Ines:** Now there has to be one.  
> **Ines:** Somebody asked me which day is best. I said both.  
> **You:** A rolled up poster

**Find the lost discs** `lost`

> ◎ Junie is in the woods by Chains, looking up  
> ◎ Five of them, in the woods round Chains  
> ▸ *talk to Junie*  
> ◎ Find the lost discs · 3 of undefined  
> ◎ Take them to Junie  
> **Junie:** Where do lost discs go?  
> **You:** I don’t know.  
> **Junie:** Nobody does. That’s why there are so many.  
> **You:** A blue one. It says TILDA on it.  
> **Junie:** That’s Tilda’s! She lost it eleven years ago.  
> **Junie:** She’s been looking on the wrong side of the path.  
> **Junie:** She’s thrown it again. She’s looking now.  
> **You:** Tilda’s blue disc

**Beat Nell down the long road** `road`

> **You:** Nell  
> ◎ Nell is at the top of the hill, stretching  
> ◎ It starts when you leave the top  
> ▸ *talk to Nell*  
> ◎ Down Long Spoke Road  
> **Nell:** 3, top to bottom.  
> **You:** I could do that.  
> **Nell:** Everybody can, up here.  
> **You:** It starts when you do.  
> **You:** Too slow. Nell’s time still stands.  
> **Nell:** Who measured it?  
> **You:** I did.  
> **Nell:** Hm.  
> **Nell:** I had a headwind.  
> **You:** Nell’s sweatband

**Round Bo’s cones** `cones`

> ◎ Bo is on the grass north of town, with nine cones  
> ◎ Pass each on the side its arrow points  
> ▸ *talk to Bo*  
> ◎ Tell Bo  
> **Bo:** This side, that side, this side, THAT side!  
> **Bo:** I put them all out BY MYSELF!  
> **You:** That was a cone.  
> **You:** Wrong side of it. *(if you miss)*  
> **Bo:** 3 seconds!  
> **Bo:** It takes me that long to put them out.  
> **Bo:** I found another cone.  
> **You:** A very small cone

**Get Walt’s pig home** `pig`

> ◎ Walt is by an empty pen, east of town  
> ◎ It runs away from you. Get round behind it  
> ▸ *talk to Walt*  
> ◎ Get the pig into its pen  
> ◎ Tell Walt  
> **You:** A pig just went by.  
> **Walt:** That’s MY pig!  
> **You:** It runs away from you. Get round behind it.  
> **You:** She’s in.  
> **Walt:** Best in show.  
> **You:** It’s the only pig.  
> **Walt:** And look at her.  
> **Walt:** I had second as well, but it was me.  
> **You:** A blue ribbon

**Ride round the maypole** `maypole`

> ◎ Dot is by the pole in the middle of town  
> ◎ Six times round, with a ribbon on your bike  
> ▸ *talk to Dot*  
> **Dot:** Hold this ribbon a minute, would you?  
> **Dot:** Lovely. Now ride round and round.  
> **You:** Round it, and stay close.  
> **You:** The other way! The ribbon’s coming off.  
> **You:** The ribbon came off. Go round again.  
> **Dot:** Oh, look at it.  
> **Dot:** Now somebody has to undo it.  
> **Dot:** I tried to undo it. I’m in it, somewhere.  
> **You:** A red ribbon

**Beat the train across** `express`

> ◎ Frank is at the west end of the arches, listening  
> ◎ Along the top of the arches, all the way over town  
> ▸ *talk to Frank*  
> ▸ *Up on to the arches*  
> ◎ Over the arches, ahead of the train  
> **Frank:** Train.  
> **You:** Where?  
> **Frank:** Behind you.  
> **You:** Go!  
> **You:** It’s behind you. It’s very polite about it.  
> **You:** You’re off the line. It goes by.  
> **You:** You beat it. The whole island, end to end.  
> **You:** There’s nobody here to tell.  
> **Frank:** Fast.  
> **You:** A flat penny

**Knock off Tove’s tins** `throws`

> **You:** Tove  
> ◎ Tove is at the edge of Chains, with a stack of discs  
> ◎ Six tins, on six posts  
> ▸ *talk to Tove*  
> ▸ *throw a disc*  
> ◎ Knock off the tins  
> ◎ Tell Tove  
> **You:** What’s in the tins?  
> **Tove:** Wasps! Don’t stop pedaling!  
> **You:** One.  
> **You:** That’s two.  
> **You:** Three.  
> **You:** Four!  
> **You:** One more.  
> **You:** Rolling, you have to throw early.  
> **You:** That took 3 discs.  
> **You:** Were there really wasps?  
> **Tove:** There were peaches. You pedaled, though.  
> **Tove:** Next year, wasps.  
> **You:** A tin of peaches

**Catch Edie’s rolls** `rolls`

> ◎ Edie is on the grass north of town, with a basket  
> ◎ Ride round, and be under them  
> ▸ *talk to Edie*  
> **Edie:** Lotte throws them across the street.  
> **Edie:** I throw them across the field.  
> **You:** Get under the ring.  
> **You:** For the birds.  
> ◎ Back to Edie  
> **You:** Edie’s got more. Edie’s always got more. *(if you lose)*  
> **Edie:** Five! Frank only ever got one.  
> **Edie:** He was looking the other way.  
> **Edie:** The birds have started a line.  
> **You:** A slightly dusty roll

**Bend Al’s crank** `al`

> ◎ Al is by Platform Lane, with a crank and a rope  
> ◎ Keep pedaling. Al won’t let go  
> ▸ *talk to Al*  
> **You:** try to bend it  
> ◎ Pull Al along · 3 of 40 ft  
> **Al:** I make cranks. They don’t bend.  
> **You:** They all bend.  
> **Al:** Right. Mine’s going on your bike. You pedal, I’ll hold on to the back.  
> **Al:** Go on. BEND it.  
> **Al:** I’ve brought you a crank. It doesn’t bend.  
> **Al:** You pedal, I’ll hold on to the back. Go on. BEND it.  
> **Al:** Pedal!  
> **Al:** I’m digging my heels in!  
> **Al:** My HEELS!  
> **Al:** I hadn’t even leaned yet. Again!  
> **Al:** Look at that! Straight as a ruler.  
> **You:** Are you all right?  
> **Al:** These were new shoes. Keep the crank.  
> **Al:** Is it still straight?  
> **Al:** Mine too. I check at lunch.  
> **You:** The cloth Al polished it with

**A drink for the tulips** `cloud`

> ◎ Hyacinth is on the grass west of Big Cup, with a watering can  
> ◎ There’s a small cloud out past the houses  
> ▸ *talk to Hyacinth*  
> ◎ Find the small cloud  
> **You:** Take the cloud over the tulips · 3 of 3  
> **Hyacinth:** My tulips want a drink.  
> **You:** It’s raining over there.  
> **Hyacinth:** That’s a small one. It won’t come to me. I shout.  
> **Hyacinth:** Nothing since April. My tulips want a drink.  
> **You:** It’s coming with me.  
> **You:** It keeps up if you don’t hurry  
> **You:** It doesn’t like to be rushed.  
> **You:** There they go.  
> **You:** And those.  
> **You:** All of them.  
> **Hyacinth:** WELL DONE! Sorry. Well done.  
> **You:** It’s got a collar on.  
> **You:** “Nimbus. If lost, please call Topcap.”  
> **Hyacinth:** He’s no trouble. He leaks.  
> **You:** A tulip, still wet

### Old Chainstay

**Wren’s drawings** `sketches4`

> ◎ She pinned them up where she drew them  
> ▸ *look at the drawing*  
> **You:** Leave it there  
> **You:** One of Wren’s drawings. Of here.  
> **You:** Wren’s drawings  
> **You:** 3 of 5  
> **You:** That’s all five.  
> Wren drew, July: Two days, for a pump.  
> Wren drew, July: Swam before breakfast.  
> Wren drew, July: Going home tomorrow. After the swimming.  
> Wren drew, August: Nobody here owns a clock.  
> Wren drew, August: One more day.

**Things for the museum** `museum`

> ◎ Dorrit is on the lake bed, under her museum  
> ◎ Five of them, lying in the mud  
> ▸ *talk to Dorrit*  
> ◎ Things for the museum · 3 of undefined  
> ◎ Take them to Dorrit  
> **Dorrit:** Nineteen years, things have gone off that deck.  
> **Dorrit:** And now I can SEE them.  
> **You:** An anchor!  
> **You:** One left boot.  
> **You:** A teapot. With tea in it.  
> **You:** That’s a tuba.  
> **You:** An oar. There’s a W cut in it.  
> **Dorrit:** That’s five more than this morning!  
> **You:** Whose is the oar?  
> **Dorrit:** Somebody who kept saying she’d only the one day.  
> **Dorrit:** I’ve opened a second room. It’s mostly tuba.  
> **You:** The lid of a teapot

**Race round the buoys** `buoys`

> ◎ Bo and Junie are out on the lake bed  
> ◎ Six buoys, all lying down  
> ▸ *talk to Bo*  
> ▸ *line up with Junie*  
> ◎ Round the buoys, ahead of Junie  
> **You:** Those buoys are lying down.  
> **Bo:** They’re having a rest! You go ROUND them!  
> **You:** Three.  
> **You:** Two.  
> **You:** One.  
> **Bo:** Junie won! AGAIN! *(if you lose)*  
> **Bo:** Do it again! *(if you lose)*  
> **Bo:** 3 seconds! You won!  
> **Bo:** Can we do it again tomorrow?  
> **Bo:** Junie says best of a hundred.  
> **You:** The top of a buoy

**Sail Lottie’s sail** `sail`

> ◎ Lottie is at the west end of the lake bed  
> ◎ To the red flag. It’s the only place the breeze goes  
> ▸ *talk to Lottie*  
> ▸ *put the sail up*  
> ◎ To the red flag  
> **Lottie:** There’s ONE breeze left! It goes from here to that flag! So I put a sail on a bike!  
> **Lottie:** I’ve been across four times! Take it! Take it!  
> **You:** Point it at the flag.  
> **You:** Out of the breeze. Back to the start.  
> **You:** 3 miles an hour!  
> **You:** I didn’t even pedal.  
> **Lottie:** I’m supposed to be the lifeguard.  
> **You:** A strip of sailcloth

**Throw the post up** `ups`

> ◎ Vesna is on the bank by the ramp  
> ◎ Five baskets, thirteen feet up now. Ride under and throw  
> ▸ *talk to Vesna*  
> ▸ *throw it up*  
> ◎ Throw the post up · 3 of undefined  
> ◎ Tell Vesna  
> **Vesna:** We used to cast it down to the baskets.  
> **Vesna:** Now look where they are.  
> **You:** The red house.  
> **You:** The white house.  
> **You:** The blue house.  
> **You:** The rowboat.  
> **You:** The water tower!  
> **Vesna:** The tower! Nobody gets the tower.  
> **Vesna:** I’m never going back to an office.  
> **Vesna:** The red house wrote back. They threw it down.  
> **You:** A stamp with a fish on it

**Walk the ducks to the water** `ducks`

> ◎ A duck and seven ducklings, west of Half Step  
> ◎ They follow you, if you’re not in a hurry  
> ▸ *say hello to the duck*  
> ◎ To the water, slowly  
> **You:** One, two, three, four, five, six, seven.  
> **You:** You’re a long way from water.  
> **You:** Too fast. They’ve got short legs.  
> **You:** They’re waiting for you.  
> **You:** Seven. All in.  
> **You:** A very small feather

**Get the ice to Olive** `ice`

> ◎ Hob is at the ice house, down the road east  
> ◎ It’s smaller all the way  
> ▸ *talk to Hob*  
> ▸ *load another block*  
> **You:** Back to Hob for another  
> ◎ Ice, to Half Step Square  
> ◎ Ice  
> **Hob:** That’s January, that is.  
> **You:** You kept it?  
> **Hob:** In sawdust. I go in and visit it.  
> **You:** My back’s wet.  
> **You:** That was ice.  
> **Olive:** Half a block. That’s how we do things here.  
> **Olive:** Lemonade in the square. Tell EVERYBODY.  
> **Hob:** There’s one block I’m not selling. We’re friends.  
> **You:** Hob’s ice tongs, the small ones

**Don’t wake the owls** `owls`

> ◎ Ottoline is by Hartwell Bridge, whispering  
> ◎ Three covered bridges. Roll through slowly  
> ▸ *talk to Ottoline*  
> ◎ Don’t wake the owls · 3 of undefined  
> ◎ Tell Ottoline, quietly  
> **You:** Shh  
> **Ottoline:** There’s one in every bridge.  
> **You:** One what?  
> **Ottoline:** Shh.  
> **Owl:** Who?  
> **You:** Still asleep.  
> **You:** Not a feather.  
> **You:** Sweet dreams.  
> **Ottoline:** All three?  
> **Ottoline:** I come here every evening just to not wake them.  
> **Ottoline:** One of them snores. I won’t say which.  
> **You:** An owl’s feather

**Get Vern’s boat to the water** `tow`

> ◎ Vern is in a boat’s worth of grass, west of Half Step  
> ◎ There’s a horse, and a rope  
> ▸ *talk to Vern*  
> ▸ *Get on Biscuit*  
> ▸ *Ride Biscuit to the boat*  
> ◎ Tow it to the water  
> ◎ Tell Vern  
> **You:** Shall I take that to the water for you?  
> **Vern:** It floated here in April.  
> **Vern:** Take Biscuit. He’s stronger than he lets on.  
> **You:** Gently, Biscuit.  
> **You:** The rope’s come off.  
> **You:** It floats!  
> **Vern:** I’m going to sit in it.  
> **You:** Where will you go?  
> **Vern:** Oh, I shouldn’t think I’ll go anywhere.  
> **Vern:** Fern’s bringing lunch down. And then supper.  
> **You:** A bit of good rope

**Jump into the Blue Hole** `quarry`

> ◎ Zelda is on the high side of the old quarry  
> ◎ It’s as deep as ever. Ride in off the high side  
> ▸ *talk to Zelda*  
> ◎ Off the high side, into the Blue Hole  
> **Zelda:** FORTY FEET! And then forty feet MORE, down!  
> **You:** I’m going in.  
> **Zelda:** Off the HIGH side!  
> **You:** Zelda wants the HIGH side.  
> **Zelda:** 3 feet! TEN out of ten!  
> **Zelda:** I’m going again. I’m always going again.  
> **Zelda:** Fourteen times today. My ears are full.  
> **You:** A blue stone from the bottom

**What’s that hum?** `bertil`

> ◎ It comes from a workshop east of Half Step  
> ◎ Coast past the workshop. No pedaling  
> ▸ *talk to Bertil*  
> ◎ Coast past Bertil without pedaling  
> **You:** Coast past once more, and listen  
> **You:** What’s that hum?  
> **Bertil:** Forty hubs, all running. I make them.  
> **Bertil:** Yours isn’t humming. Coast past, and I’ll listen.  
> **Bertil:** I could hear you from Old Chainstay. You squeak.  
> **Bertil:** Coast past, and I’ll listen.  
> **Bertil:** That was pedaling.  
> **You:** Shh. He’s listening.  
> **Bertil:** Sand. The lake’s in everybody’s, this year.  
> **Bertil:** I’ll just be a minute.  
> **Bertil:** That’s one of mine. Go on, coast.  
> **You:** It HUMS!  
> **Bertil:** It does, doesn’t it.  
> **Bertil:** No honey, mind. People do ask.  
> **Bertil:** Another letter about honey.  
> **Bertil:** They sound so hopeful.  
> **You:** A jar that says NOT HONEY

**Bread for upstairs** `basket`

> ◎ Horace is at the east end of the lake bed, with a very long rope  
> ◎ Ride away from the post, and up it goes  
> ▸ *talk to Horace*  
> **You:** tie the rope on  
> ◎ Ride away, and up it goes  
> ◎ Now bring it down  
> **You:** Ride back to the post, and down it comes  
> **Horace:** It’s Tuesday. Bread for upstairs.  
> **You:** Upstairs?  
> **Horace:** Topcap. I’ve never met them. Lovely handwriting.  
> **Horace:** Tie on, and ride that way.  
> **You:** There’s somebody up there.  
> **You:** The rope’s come off.  
> **Horace:** What did they send?  
> **You:** A sock. It’s soaking.  
> **Horace:** That’s a tip.  
> **Horace:** There’s a note in the sock. “More butter.”  
> **You:** A wet sock, from the sky

**Tell them it’s gone** `storm`

> ◎ Philo is by the valve, up on Topcap  
> ◎ Four doors on Updraft Street  
> ▸ *talk to Philo*  
> **You:** knock  
> ◎ Tell them it’s gone · 3 of 4  
> **Philo:** The storm’s gone, and nobody will come out.  
> **Philo:** I’ve told them. They said, “What storm?”  
> **You:** “We’re waiting for it to pass.” It’s passed. “Since when?”  
> **You:** “Is it still blowing?” No. “How do you mean, no?”  
> **You:** “No, thank you. We’ve got an umbrella.”  
> **You:** “Gone? We’d only just got used to it.”  
> **Philo:** That’s everybody!  
> **You:** That’s four people.  
> **Philo:** How many do you need?  
> **Philo:** They’ve met the neighbors. They’d never met the neighbors.  
> **You:** A postcard of Topcap, all gray

**Topcap’s lost and found** `dropped`

> ◎ Cuthbert has a desk at the west end of Updraft Street, up on Topcap  
> ◎ Five things went over the edge  
> ▸ *talk to Cuthbert*  
> **Cuthbert:** Things go over the edge. There’s a form.  
> **Cuthbert:** I’ve run out of forms.  
> **You:** give it back  
> ◎ Take it all home · 3 of undefined  
> **You:** Still down there: 3, on undefined  
> **You:** You can bring it up another day  
> ◎ Tell Cuthbert  
> **You:** a teacup  
> **You:** Little Ringham  
> **You:** a front door  
> **You:** Wrenchberg  
> **You:** a small cloud  
> **You:** High Flange  
> **You:** a sock  
> **You:** Old Chainstay  
> **You:** six umbrellas  
> **You:** The Big Ring  
> **You:** “My cup! I only put it down for a minute.”  
> **You:** “Oh, good. There’s been a draft since January.”  
> **You:** “He’s watering TULIPS? He never does a thing up here.”  
> **You:** “That’s the one! Now where’s the other one?”  
> **You:** “All six! What do we do with them?”  
> **Cuthbert:** That’s the whole form!  
> **You:** What happens now?  
> **Cuthbert:** Somebody drops something.  
> **Cuthbert:** Two spoons and a piano. Since lunch.  
> **You:** A cloud in a jar

### The Big Ring

**The one looking the other way** `sunny`

> ◎ Fenno is by the Coast Road, counting sunflowers  
> ◎ The way it’s looking  
> ▸ *talk to Fenno*  
> ◎ Go and see what it’s looking at  
> ◎ Tell Fenno  
> **Fenno:** They all look east, once they’re grown.  
> **You:** That one isn’t.  
> **Fenno:** No. What’s it looking AT?  
> **You:** Oh. Hello.  
> **You:** It’s another one. It’s looking back.  
> **Fenno:** All summer?  
> **Fenno:** Well. I’m not moving either of them.  
> **Fenno:** I’ve put a bench in the middle. For whoever.  
> **You:** A sunflower seed

**Tread the grapes** `grapes`

> ◎ Ghislaine is in the meadow northeast of town, with a very big tub  
> ◎ Round and round in the tub  
> ▸ *talk to Ghislaine*  
> ◎ Ride round in the tub  
> **Ghislaine:** You’re meant to use your feet.  
> **You:** I’ve got tires.  
> **Ghislaine:** Knobby ones?  
> **Ghislaine:** Get IN.  
> **Ghislaine:** That’s the whole hill, in one go!  
> **Ghislaine:** You’ll be purple till Christmas.  
> **Ghislaine:** It’s asleep now. You have to whisper.  
> **You:** A cork

**Bump the apple trees** `apples`

> ◎ Wilf is in the orchard, holding a sheet  
> ◎ Ride into the trunk. Gently  
> ▸ *talk to Wilf*  
> ◎ Bump the apple trees · 3 of undefined  
> ◎ Tell Wilf  
> **Wilf:** When they’re ripe, they only want a bump.  
> **You:** How big a bump?  
> **Wilf:** Polite.  
> **You:** Thank you.  
> **You:** Sorry. Thank you.  
> **You:** That’s the last one.  
> **Wilf:** POLITE!  
> **Wilf:** One landed on my head.  
> **You:** Did you think of anything?  
> **Wilf:** Pie.  
> **Wilf:** There’s pie.  
> **You:** Is there?  
> **Wilf:** There was pie.  
> **You:** The first apple

**Sit with Nobu** `sit`

> ◎ Nobu is on a log by Lily Pond  
> ◎ Whoever moves first has lost  
> ▸ *sit with Nobu*  
> **Nobu:** Whoever moves first loses.  
> **You:** When do we start?  
> **Nobu:** You’ve lost.  
> **You:** Don’t press anything  
> **Nobu:** Ha.  
> **Nobu:** You nearly had me.  
> **Nobu:** It was the frog, wasn’t it.  
> **Nobu:** My nose itches.  
> **You:** Did I win?  
> **Nobu:** Did you like it?  
> **You:** Yes.  
> **Nobu:** Then you won.  
> **Nobu:** I beat a heron on Tuesday.  
> **You:** A dragonfly’s wing

**Seven stones** `stones`

> ◎ Sverre is out on the slickrock, not breathing  
> ◎ Three up, four to go  
> ▸ *help Sverre*  
> **You:** Let go of it  
> **Sverre:** Shh. Take this one. Flat side down.  
> **Sverre:** I’ve never got to seven.  
> **You:** Four.  
> **You:** Five.  
> **You:** Six.  
> **You:** SEVEN.  
> **Sverre:** It didn’t want to.  
> **Sverre:** That one never does.  
> **Sverre:** Again.  
> **You:** What happens now?  
> **Sverre:** This.  
> **Sverre:** Isn’t it good?  
> **Sverre:** A bird sat on it. It held.  
> **Sverre:** So I’ve started another.  
> **You:** The eighth stone

**Bring the cows home** `cows`

> ◎ Burgi is up on Hut Road, putting flowers on a cow  
> ◎ They’ll follow you. They’re in no hurry  
> ▸ *talk to Burgi*  
> ◎ Lead the cows along to the Alm  
> **You:** Moo.  
> **Burgi:** It’s September. They come home in their hats.  
> **You:** Do they know the way?  
> **Burgi:** Of course. They like to be asked.  
> **Burgi:** Lightning, Small, and Butter.  
> **You:** Lightning. Small. Butter.  
> **You:** Butter’s eaten her hat.  
> **Burgi:** I’ve got nobody to talk to up here now.  
> **Burgi:** It’s wonderful.  
> **You:** A cowbell

**Skip a stone** `skips`

> ◎ Moira is on the west beach, looking for a flat one  
> ◎ Five skips  
> ▸ *talk to Moira*  
> **You:** Hold, and let go at the top  
> **Moira:** I’ve been looking for this one for a week.  
> **You:** It’s a stone.  
> **Moira:** It’s FLAT.  
> **Moira:** You throw it. I’d only worry.  
> **You:** Plop.  
> **Moira:** Here’s another. It’s not as good.  
> **Moira:** Try this one. It’s nearly flat.  
> **Moira:** Lower. You want to whisper to it.  
> **Moira:** 3!  
> **Moira:** Now I’ve got to find another one.  
> **Moira:** Oh, GOOD.  
> **Moira:** This one’s flat on one side. I’m not telling the other side.  
> **You:** A nearly flat stone

**One more paper crane** `cranes`

> ◎ Kiyo is at a table in Shiosai, with a lot of string  
> ◎ Four folds  
> ▸ *talk to Kiyo*  
> **Kiyo:** Nine hundred and ninety-nine.  
> **You:** What happens at a thousand?  
> **Kiyo:** You get a wish.  
> **Kiyo:** Here. My hands are asleep.  
> **You:** Fold it in half  
> **You:** And in half again  
> **You:** Pull the wings out  
> **You:** Bend his neck  
> **You:** A thousand.  
> **You:** What did you wish for?  
> **Kiyo:** More paper.  
> **Kiyo:** Three.  
> **You:** A red paper crane

**The first leaves** `leaf`

> ◎ Aki is under a red maple by the shrine, looking up  
> ◎ Be underneath when they come down  
> ▸ *talk to Aki*  
> ◎ Catch the first leaves · 3 of 3  
> **You:** What are we looking at?  
> **Aki:** Nothing yet. I’ve been here since Thursday.  
> **Aki:** They start today. Catch one, and it’s lucky.  
> **You:** One.  
> **You:** Two!  
> **You:** Three!  
> **You:** It landed. *(if you miss)*  
> **You:** So close. *(if you miss)*  
> **You:** The grass got that one. *(if you miss)*  
> **Aki:** That’s all the luck there is, up to Christmas.  
> **You:** Do you want one?  
> **Aki:** Oh, I’ve got a hatful.  
> **Aki:** There are forty thousand to go.  
> **Aki:** I’ve brought sandwiches.  
> **You:** The first leaf

**Change gear for Osamu** `osamu`

> ◎ Osamu is outside the big workshop in Momiji, listening  
> ◎ Up and down outside, through your gears  
> ▸ *talk to Osamu*  
> ◎ Change gear near Osamu · 3 of undefined  
> **You:** Can I help with anything?  
> **Osamu:** I listen to gears. It’s my whole job.  
> **Osamu:** Ride up and down, and change. I’d love to hear yours.  
> **Osamu:** I took the train. I counted every joint in the track.  
> **Osamu:** Ride up and down for me, and change gear.  
> **Osamu:** Mm.  
> **Osamu:** Mm!  
> **Osamu:** Ah.  
> **Osamu:** Oh.  
> **Osamu:** That one’s sad.  
> **Osamu:** One of yours is sad. I’ve given you mine.  
> **Osamu:** I’ve listened to every tooth.  
> **Osamu:** I took Sunday off, and listened to a river.  
> **Osamu:** Very good gears.  
> **You:** The sad tooth

**Runaway umbrellas** `brollies`

> ◎ Prudence is beside the road south of Hollis, behind a desk  
> ◎ Six of them, going round and round  
> ▸ *talk to Prudence*  
> ◎ Catch the umbrellas · 3 of 6  
> ◎ Back to Prudence  
> **Prudence:** Lost property. Whatever the wind takes, it brings here.  
> **Prudence:** And now the wind’s back!  
> **You:** It says Topcap on the handle.  
> **You:** So does this one.  
> **You:** And this one.  
> **You:** One more.  
> **Prudence:** They’re all from Topcap. They always are.  
> **You:** They lose a lot of umbrellas.  
> **Prudence:** They will keep opening them.  
> **Prudence:** I’ve put a brick on everything.  
> **You:** A bent umbrella
