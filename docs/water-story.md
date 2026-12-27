# Standing Water: the town in the puddles

The fifth story, beside [the repairs' story](story.md), [Second Best Day Ever](second.md), [Seven Owners](owners.md) and [Independent Study](study.md), told by the same machinery ([second.md](second.md) says how a chapter is built; all of it holds here).
Finn, 2026-12-26: "another story idea: the other world from reflections. can there be a story about the reflected world in ponds/puddles/etc?"
What is Finn's: a story about the reflected world. **The title, the people, the rules, the words and the ending are Claude's.** Chapter one went on the menu 2026-12-26 and Finn played it: "just played episode 1 of standing water. exceptional. continue with the rest", and "feel free to reset the bar as much as you wish. very happy about this and I know you can do incredible work". Chapters two to eight were built on that, the same day; Finn has not played those.

**Nobody is sent back twice.** Finn, 2026-12-26, at Walt's hole in the ice: "you get trapped in a loop ... I just arrived there. It says there's one hole in that lake. That was it. And then you reset 220 feet away. What's up with that?" Only the middle of a hole counted, only above walking pace, and the arrow and the feet at the top led to a point 50 feet past it. Now the way shown stops in the hole (`Q.into`), the hole a ride is for takes you at any speed, and after one miss just passing it counts. On the ice it counts anywhere within 16 m the first time, the yellow arrows lie on top of the ice (they were on the lake's bed, laid before it froze: `floor` of `D.rideTo`), and Walt's chair and a lamp stand by it. Ridden wide, slow and braking by a bot in every scene that puts you back. A new one goes through `Q.into`.

**Half the words again.** Finn, 2026-12-26, after the first cut: "the puddle story needs serious condensing ... there's a lot that could be said even better with fewer words". From about 1,680 spoken words to about 880, chapter one from 211 to 133 (Finn likes how that one plays, so its scenes and pace are as they were). What went: anything the picture shows, a second joke after the first, questions asked only so that somebody can answer, and most of the talk on rides, which are now quiet but for a line. What stays has a job: it says what to do, it comes back later ("You'll dry!", "same as two", "till they're home", "it wants salt", "not yet", "eleven", the radio in the jacket), or it is the one thing the scene is for. **A new line has to replace one.** Two scenes are shorter with it: two rounds of stones at the lake before the last throw, not three, and three pods of peas, not four. In chapter 6 you no longer turn round in February by yourself (the loop led through a garden and into a house): the ride fades and you come back down the street. Not judged by Finn yet.

**Few words.** Finn, 2026-12-26, of this story and the student's: the dialogue is "much too long ... express everything that you are trying to express in fewer words and make it run a little quicker. I think the brevity would be excellent". So all eight chapters were cut the same day, from about 2,700 words to 1,700, and lines and pauses go by quicker (`BRISK`, `upFor` in kit.js). Whatever is added: one or two lines where four would come to mind, nobody says what the picture shows, and only the sentences that come back later are said in full ("You'll dry!", "same as two", "till they're home", "not yet").

**Played through again after the cut** (2026-12-26, a bot, a picture every few seconds): `Q.dark(hole)` lays a dark sheet under a puddle on pale ground (lunch in 4, the last one in 8), or the ground drowns the picture; a light with nothing burning at it is `Q.light(..., true)`, no halo, since the halo's card cuts the ground in a hard line; Walt stays in the picture at the lake, and the last shots of 5 and 7 are clear of a bush and a pole. Finn has not judged any of it.

## The rules of the water

1. Water is slow: what is in it is half a year behind. April here, October there. ("It hasn't heard yet.")
2. It is the other way round: signs read backward, the chain is on the left. Something written there can be read here.
3. You have to ride in. Whoever steps in gets a wet foot.
4. What you see in it is where it goes. You are not in it: you weren't in town half a year ago. **Nobody ever explains that.**
5. Rain opens it, sun closes it. A hole filled with gravel is a door gone.

## Chapter 1, `src/water/holes.js`: Eight holes

First day on the road crew. `shed` a jacket with somebody else's name on it, and a list that says you asked for it. `splash` somebody in the same yellow jacket rides through hole one, over you: "You'll dry!" (who it is comes back at the end of the story; there is only the one jacket, so the hat hides the face). `fill` October in the puddle; then shovel and tamper, moved with the stick. `walt` hole two belongs to a man under an umbrella, one chair here, two in the water. `three` stepping in, then riding in. `dee` who had the job before you, and a work order that reads backward till you are home. `down` 770 yards from the top of the gondola, the year turning over at every puddle, to Walt's.
Gail, on the radio, always answers as if nothing were strange. Nothing can be failed.

## Chapters 2 to 8

One idea of the water's each, and one thing to do that is not in any other. They are told in the order of the year, April to October. **Each keeps the rules above and what was already seen**: somebody met on one side is met half a year later, or earlier, on the other.

2. `night.js`, Night shift (April). `light` up the loop road as it gets dark, to a lantern in a hole. `shift` whoever asks for the holes. `dig` one, with a spade. `bucket` a bucket of water on the bars the length of Spoke Street: what is spilled lies there as small puddles, and those are what `since` finds in April. `pour` how a list gets written. `sunrise` down off the hill in front of the sunrise.
3. `soup.js`, Soup (May). Walt on the back with his umbrella, which takes some of the weight in the air. `lake` stones skipped off a lake: each skip opens it a moment on the other half of the year. `window` two bowls. `home` once round and in by the front.
4. `asked.js`, Requests (June, and the week before Christmas). `both` the road down is shut on both sides, in different places: ask Dee (the action button) and there is a hole ahead of you. `lunch` what goes into the water on one side comes up out of it on the other.
5. `real.js`, A real one (July, and a night in January). `up` snow coming up out of a hole on a hot evening. `cones` her cones with lamps in them, round the lake in a snowstorm. `ice` over the lake with July under it and people swimming there, answering the radio so that she stays awake.
6. `twice.js`, Twice (a dry August). Through once is half a year, so through twice is one. A can of water, peas, a kettle, and rain.
7. `flat.js`, Fill (September). Four holes closed, each in its own way: `five` by what it sounds like, `three` with a foot in it, `four` after dark, `mine` till it is flat enough for a chair.
8. `eight.js`, Eight (October). The list's last hole, the ride in the rain down Spoke Street, and the lean-to again. **Rule 4 has its one exception here, at the very end; nobody explains that either.** Who rode over you in chapter one is seen in `last`, from the other side: `splash` in holes.js and `last` must go on matching (the hat, the jacket, the two words, the place).

## How the other side is made

- **It is the same land.** `LIGHT.wlOther` (sky.js), 0 to 1, turns greens to gold in the last step of every material's color: crowns further than grass, needles (a bluer green) not at all. One test a pixel when it is off, nothing rebuilt, so it can change from one frame to the next. The month stays April's: April's sun and October's stand equally high.
- **The other way round** is the canvas flipped by CSS (`scaleX(-1)`), so words on the screen stay readable. `input.mirror` swaps left and right for the bars, the eyes, a finger and the arrow at the top. Left and right in the sound are not swapped.
- **A hole shows the side you are not on:** `BELOW.shows` (looks.js) is what `wlOther` is while a mirror picture is drawn, and the puddle's own sky comes from its uniforms `beyond` and `beyondGold`. The water itself never turns (`WL_PLAIN`).
- `src/water/kit.js` has it all as `water(D)`: `set({ hour, side })`, `side(there)`, `hole(place)`, `through()` for a ride's `during`, `on(thing, { here, there })` for somebody who is only on one side (layers: 0 is what the eye sees, 3 what water sees), `mirrored(place)` for the houses round a hole, which a puddle otherwise leaves out, `gail(...)`.
- Holes are lent to the physics (`lendPuddle`, world.js) and to the mirror's list for the length of a scene; `PUDDLES` is never touched. A story scene draws no reflection of your own bike, which is rule 4 for nothing.
- `wlOther` is a number of a look, not only on or off: 0 as the month is, 1 October, 2 winter (snow lies on what faces up; the road stays dark), 3 November and March, 4 a dry August, 5 spring. One of kit.js's `SIDE`s is a look, a weather, an hour, a wetness, the color of its sky in a puddle, whether it is flipped and which side its holes lead to; a chapter gives its own, as many as it likes (six and eight have three). Snow does not settle on the rider (`wlOwn`) nor on what has `WL_PLAIN`.
- The crew's own hands: `fill` and `tamp`, `chairs`, `aboard` (somebody on the back), `lantern`, `uprain` (what falls into the other side comes up out of this one), `flat` (gravel lying in a hole).
- The hole by the lean-to is on the square's paving, which is laid over the land: it is raised 6 cm and has a dark sheet under it, or pale stone drowns the picture. You are seen in it as a figure on layer 3 only, tipped over the water under your own eyes.
- An odd number of holes on `down`, counting Walt's, so that the street is reached from October. Whoever misses one finds a spare in the street; whoever misses Walt's is set down before it again.
- Found on the way: a puddle's picture had only layer 0 until the first pond had been drawn (looks.js, set for both now).

## What it costs

Finn's M3 on battery, 2048x1536, 2026-12-26, the story and ordinary Homespoke open side by side and timed in turns at the same spots: Spoke Street 16.7 ms a frame in the story, 18.9 in the ordinary game; at Walt's puddle 16.7 against 18.1.
So the puddles add nothing that shows. Rain or none, and the puddle's picture on or off, made no difference either. The gold of October costs about half a millisecond.
The Mac's own speed on battery drifts (the same ordinary street was 11.9 ms half an hour before), so only what is timed in turns can be compared. Not measured plugged in.
The later chapters, the same way and the same day, plugged in, against an ordinary Homespoke street of 16 to 17 ms: the snowstorm by the lake (`cones`) 12 to 14, the lit ice 15.6 to 17, chapter four's way down 14, October's street in `last` 16.5 to 18. None costs more than the ordinary game.
While a chapter's file is on its way the picture is black now, in every story (outdoors.js); a bare street could show for a moment.

## Not known

How any of it feels on a controller: left and right changing places at speed, the bucket, Walt's weight, a stone let go, the tamper. All its sound, the hole filling up in `five` above all (made here, not heard). A phone. Whether the later chapters are paced as well as the first.
Test: `?test&water=CHAPTER.STEP` (`src/water/story.js` lists them).
