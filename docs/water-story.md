# Standing Water: the town in the puddles

The fifth story, beside [the repairs' story](story.md), [Second Best Day Ever](second.md), [Seven Owners](owners.md) and [Independent Study](study.md), told by the same machinery ([second.md](second.md) says how a chapter is built; all of it holds here).
Finn, 2026-12-26: "another story idea: the other world from reflections. can there be a story about the reflected world in ponds/puddles/etc?"
What is Finn's: a story about the reflected world. **The title, the people, the rules, the words and the ending are Claude's.** Chapter one is built, on the menu since 2026-12-26; Finn has not played it. The other seven are only written up, and wait for what Finn says of the first.

## The rules of the water

1. Water is slow: what is in it is half a year behind. April here, October there. ("It hasn't heard yet.")
2. It is the other way round: signs read backward, the chain is on the left. Something written there can be read here.
3. You have to ride in. Whoever steps in gets a wet foot.
4. What you see in it is where it goes. You are not in it: you weren't in town half a year ago. **Nobody ever explains that.**
5. Rain opens it, sun closes it. A hole filled with gravel is a door gone.

## Chapter 1, `src/water/holes.js`: Eight holes

First day on the road crew. `shed` a jacket with somebody else's name on it, and a list that says you asked for it. `splash` somebody in the same yellow jacket rides through hole one, over you: "You'll dry!" (who it is comes back at the end of the story; there is only the one jacket, so the hat hides the face). `fill` October in the puddle; then shovel and tamper, moved with the stick. `walt` hole two belongs to a man under an umbrella, one chair here, two in the water. `three` stepping in, then riding in. `dee` who had the job before you, and a work order that reads backward till you are home. `down` 770 yards from the top of the gondola, the year turning over at every puddle, to Walt's.
Gail, on the radio, always answers as if nothing were strange. Nothing can be failed.

## How the other side is made

- **It is the same land.** `LIGHT.wlOther` (sky.js), 0 to 1, turns greens to gold in the last step of every material's color: crowns further than grass, needles (a bluer green) not at all. One test a pixel when it is off, nothing rebuilt, so it can change from one frame to the next. The month stays April's: April's sun and October's stand equally high.
- **The other way round** is the canvas flipped by CSS (`scaleX(-1)`), so words on the screen stay readable. `input.mirror` swaps left and right for the bars, the eyes, a finger and the arrow at the top. Left and right in the sound are not swapped.
- **A hole shows the side you are not on:** `BELOW.shows` (looks.js) is what `wlOther` is while a mirror picture is drawn, and the puddle's own sky comes from its uniforms `beyond` and `beyondGold`. The water itself never turns (`WL_PLAIN`).
- `src/water/kit.js` has it all as `water(D)`: `set({ hour, side })`, `side(there)`, `hole(place)`, `through()` for a ride's `during`, `on(thing, { here, there })` for somebody who is only on one side (layers: 0 is what the eye sees, 3 what water sees), `mirrored(place)` for the houses round a hole, which a puddle otherwise leaves out, `gail(...)`.
- Holes are lent to the physics (`lendPuddle`, world.js) and to the mirror's list for the length of a scene; `PUDDLES` is never touched. A story scene draws no reflection of your own bike, which is rule 4 for nothing.
- An odd number of holes on `down`, counting Walt's, so that the street is reached from October. Whoever misses one finds a spare in the street; whoever misses Walt's is set down before it again.
- Found on the way: a puddle's picture had only layer 0 until the first pond had been drawn (looks.js, set for both now).

## What it costs

Finn's M3 on battery, 2048x1536, 2026-12-26: Spoke Street in the rain 15.8 ms a frame, at Walt's puddle 15.6, October 14.2 (13.7 with the gold switched off). Longest frame 21 ms. Not measured plugged in.
Ordinary Homespoke in the dry, same evening, same spots: Spoke Street 11.9, Walt's 11.5, the gondola road 13.5. So October adds under 1 ms and April's street about 4. The street draws as much as the ordinary one (707 calls against 647, 1.36 M triangles against 1.33) with no puddle in the picture,
so it is probably the rain (the drops, the wet ground, the gray sky) and not the water's other side; ordinary Homespoke in the rain has not been timed. Walt's picture in the puddle costs 59 calls and 0.33 M triangles.
While a chapter's file is on its way the picture is black now, in every story (outdoors.js); a bare street could show for a moment.

## Not known

How it feels to have left and right change places at speed, on a controller. The sound of going through (a splash and a low thump, made here, not heard). A phone.
Test: `?test&water=holes.STEP`.
