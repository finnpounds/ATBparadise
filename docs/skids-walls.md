# Skids, corners that hook up, walls, and brakes in fakie

Finn, 2026-12-31, on riding the live game. All of it is in `physics.js`, so every story and island has it. **None of it felt by Finn yet**; the numbers are Claude's guesses.
The rider the maps are laid out with (`LAID_WITH`) rides as before to the last digit, so nothing placed moves: keep new feel behind `F.play`.

## Skids

- "the skid is just a touch low friction. It should somewhat depend on the ground that you're skidding on." Every ground has its own drag and swing (`SLIDES`).
- "much more of a difference. Between like holding square to skid with your, your weight forward, and like skidding with your weight back", then "much more might be too much, but different."
  `b.poise` is where the weight is (`POISE`). Forward (Square held, more with the stick forward): a long slide, the back swings wide, the front bites and turns. Back: it stops short and runs nearly straight.
- From 29 km/h, seated / standing / weight back, metres (what it was): dirt 7.4 / 11.5 / 5.4 (7.7 / 11 / 6.2). Seated on the rest: rock 5.7, road 6.1, gravel 7.5, grass 10.2. The back swings 48° out standing on dirt, 24° with the weight back (46 and 37).
  A standing skid was first made shorter than before; that was put back, since Finn likes "being able to skid far" (2026-12-20).

## Corners

- "it feels good now, but you kind of have to skid around like every corner ... a little more grip, a little more progressive, like grippy turns sometimes ... It's such a tough balance." `HOOK`: hold a lean and over about half a second the tyres bite, more grip and a tighter line.
  It is strongest at part stick, less at full: at 29 km/h on dirt the tightest circle at 60, 80 and 100% stick is 14.4, 8.9 and 6.4 m (17.4, 11.9, 7.4). A tap or a flick stays calm. Off on a berm that carries you, and in fakie.
- On Paradise Valley's bends held without skidding: 29 km/h 38% to 47%, 21 km/h 58% to 66%. Too much grip: lower `HOOK.turn` first.

## Walls

- "a lot of steep walls on the sides of trails, and it should be more fun to sort of ride up and down them with little banks and things." The land is as it was; the bike changed. A steep side slope met from gentler ground is a wall for a couple of seconds (`WALL`, `b.wall`):
  the legs take part of the climb, the tyres stay on, and steering back down is banked and tighter. After that it is a hillside like any other.
- 0.9 m up and back onto gentle ground is a Wall ride (`wallride`). Turning back down takes about a third less time, and the bike no longer flies off the top while you turn.
- Little Ringham has almost no trailside wall. Good ones: High Flange's Skip Tooth (87, -747) and Wheelhouse's Lake Loop (417, 67).

## Brakes in fakie

- "when you are going backwards, you should be able to like pull the front brake, like L2, and skid the front ... the little J-turn", and "hit the right brake, you could like start that little like half cab situation" (`SWING`).
  L2 past 0.6 slides the front tyre round to straight in about 0.7 s and rolls on (`J-turn!`, id `jturn`). R2 past 0.6 swings the bike round its planted back wheel with the front up, 0.9 s (`Half cab!`); a hop on the way takes the turn into the air.
- The stick picks the side. Let go in the first 57° or so and it swings back. A half pull, or both together, still just stops you, facing backwards. A lever still held as it comes round doesn't grab the brake.
- Rolling back down a hill faster than 1.4 m/s off the pedals is fakie too (`ROLLBACK`), not on a fixed gear.
- The front tyre leaves its own mark, dirt, sound and rumble (`b.scuff`). Tried in the browser with C and X; not on a real controller.

## Reverse manual and pop around

- Finn, the same night: "it should be able to like 180 sort of like into like reverse manual for a second to do that like pop around thing" (`REVERSE`, `SWING.pop`, `b.rev`).
  The stick back as a 180 lands, or while rolling fakie, holds the front wheel up about 23° for 1.3 s, then it sinks. The stick to a side pops the bike round its back wheel to forwards. Ids `reversemanual`, `poparound`.
- With the stick held back and over all the way from the spin it hangs 0.45 s and then pops round by itself, 1.2 s from landing to forwards, 13 mph in and 10 out. R2 or a hop out of it is still the half cab.
- It is an extra, never in the way: "you should still be able to ... just pop the 180 normally. But yeah, if you want to land in a manual or something, you should probably be able to". Without the stick a third of the way back, a 180 rolls on fakie as before. Back and over at once from flat fakie is still the turnout.
- Not felt by Finn, not tried on a real controller.

## Turning on the spot with a brake held

- Finn, 2027-01-01: "when you hold the rear brake and you're stopped and you turn, there's some glitchy behavior there". What it looked like wasn't said; these were found by measuring, and the result is not yet felt by Finn.
- The big one: with the stick partly back as well as over, the bike stepped backwards against the locked wheel. Past 1 mph that counted as a skid, 180° crossed up, and the skid's spring flung it round at up to 10 rad/s and off at any speed (381 mph in the worst test).
  Now a lever in (over 10%) means no stepping back, and `b.skid` is only ever forwards. The stick back with no brake backs up as before.
- A skid turned to a stop brought the back in again just before it stopped, then the turn on the spot took it out the other way. The back now stays out where it got to (`hips`, under 7 mph), and the chest straightens over a moment (`u.aside`, bikeMesh.js).
- The turn on the spot (`b.shuffle`) is still 1.5 rad/s, but comes in over about 0.1 s. At a crawl the bars stay where the hands have them: they used to jump to 77° as it began to roll. The rider takes little steps round, where a planted foot used to skate.
- The same fling came of holding S (both brakes) as a wall stopped you: 7 m/s in, and away backwards at far more.
- In first person the view turns with the bike at a stop (riding.js `chase`): it lagged 71° behind, now 6°. Third person is as it was.

## The front brake down a hill

- Finn, 2027-01-01: "the front brake needs a little work, like that hard stop situation. When you just hit it going down the hill, you should maybe like front skid a bit, but it should slow you down a lot. Maybe a lot more than the rear."
- The hard stop: all of L2 on anything over 22%, faster than 11 mph, was over the bars, 70% of the speed gone in one step. Nobody who plays goes over the bars from the brake now; only the maps' own rider (`LAID_WITH`) does.
- Now past 85% of the lever, on a slope over 13%, from 8 mph up, the front tyre skids (`PLOUGH`, `b.plough`): its own mark, dirt, sound and buzz (`b.scuff` 1), both wheels down. It bites again at 5 mph and stops you with the wheels down.
  From 20 mph on dirt: down 20% about 21 ft (back brake 99), down 30% about 23 ft (back brake 150 or more). Gentler hills, the flat and a part pull are as they were.
- The stick is usually still forward from pedalling as L2 goes in: the pedals do nothing until the lever is let go (`b.braced`), or you would pedal against the locked wheel.
- Stoppies: push the stick forward after L2 is in and the back wheel comes up as before; so does a part pull, or the stick to a side once stopped. Under 13% L2 alone still does it.
- A hard braked turn to a stop snapped the bike 35° round in one step as the back wheel came up; it comes round over a moment (`slid` in the `ENDO` turning).

## Skid 180

- Finn, the same message: "you should be able to like skid 180 if you're skidding going straight with holding R2 and then whip the stick around". Having ridden it: "the skid 180 needs some fine tuning", then, 2027-01-02: "the 180 skid feels bad. it's hard to initiate, and I sometimes do it by accident".
- Both had one cause. It was the stick thrown hard to one side out of a straight skid, and that is also how a skid turn begins. Of 300 made-up thumb movements of each kind, sent through `ridehands.js`, a plain push to the side set it off 37% of the time and one that came round from the front 79%.
- Now it has a movement of its own (`whipped()`, `ROUND` in physics.js): R2 skidding, and the stick taken about half way round its rim within half a second, from wherever it is; the bike goes the way the thumb does. Or flicked one way and straight across to the other, which is how keys (A tapped, then D held) and the glass do it, and the bike goes to the second side.
  The same 300 each: 99 to 100% of the meant ones start it, none of the pushes, the turns from the front or the caught skids. A quick weave from side to side with R2 held does about 1 time in 20, being nearly the flick.
- The skid needn't be straight or long any more; over 4.5 mph, and the whip may come up to 0.15 s before the wheel locks. Once started it goes by itself in about 0.7 s, swings some 10° past and settles, and you roll on fakie, 15 mph in and about 9 out. Id `skid180`.
- R2 still held doesn't start the half cab (`leverHeld`); pulled again it does, so the two make a 360. The lever is no brake for 0.9 s and the stick still over is no turn for 1 s. The stick left at the back by the whip is no reverse manual: let go and pull back again for one. Hopped on the way round it is a spin. Not on a fixed gear.
- Every number is a guess; the new movement is not yet felt by Finn, nor tried on a real controller.
