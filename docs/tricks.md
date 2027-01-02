# Tricks, jumps and crashes

Manuals, whips, spins, fakie, stalls, flips, learning tricks, ragdoll crashes.

- **Tricks pay no caps** (Finn, 2027-01-01: "no caps for tricks. that makes it farmable"). Nothing landed on the bike, a board, skis, a horse, a boat with an engine or under the wing pays, nor a first time, a line, several in one jump, or a disc
  through a smoke ring. The card, the trick list, lines, dares and the awards' counts go on as they were. `trick`, `tricks` in main.js and `paraTrick`, `throughRing` in activities.js; check.mjs fails if one of them pays. So a beer and a joint no longer raise what tricks pay:
  a beer only shakes the aim now, a joint still doubles snacks. Left alone, as each pays only once: kendama's goals, entries off a rope swing, dares, and quests and awards that count tricks. "Paid" further down means counted.
- Moves (Finn approved 2026-12-17): a manual is lean back while coasting (balance about 25°, dies as speed runs out); a stoppie is
  the front brake alone pulled hard (or L2 with the stick forward), and steering while up on the front wheel nose-pivots (since 2027-01-01 as in the last entry of this file); holding stand
  in the air and steering lays the bike over (tabletop), and landing still laid over washes out; walking at speed is a dab, which drags
  speed and catches a slide; a slide crossed up past 22° for a little over half a second (0.55 s) washes out. Tricks are `b.trick`.
  Whips and skids (Finn, 2026-12-18: "throw a little whip skid... the controls aren't super intuitive"): steering in the air kicks
  the bike up to about 50° across its flight and letting go brings it back in line (it no longer turns the bike for good); landed
  crossed up it drifts out straight over about 0.8 s, scrubbing speed (`landDrift`), and past 57° it goes down. Skid kicks (Finn, 2026-12-19:
  "kick a skid out a little bit more... counter steer, but make it feel nice"): the back steps out about 37° seated, 48° standing, 24° weight back, on a
  spring with its own swing (`b.driftRate`, a little overshoot); stick centred it holds a moment and drags in; countersteered it is caught
  briskly and swings only a few degrees past straight; let go of the brake crossed up and it snaps in line (`b.letGo`), not a washout. A whip over 34° pays
  a cap. A skid throws the hips in about a quarter of a second. Dirt, gravel, grit or splash fly from a sliding back tyre, and
  leaves fall under the trees, lie on the trail and blow up as a bike goes through (`trailfx.js`, looks only).
- Sending it is forgiven (Finn, 2026-12-26: "ragdoll impact should not be as strict if you're jumping down hills quickly ... if you like just clip a tree a little bit,
  it should be fine ... narrowing the hit boxes for the trees just a touch ... fall damage is 0, and then like sometimes ever so often you like break a rim or whatever, or ... a flat, but not super frequently").
  No landing throws the rider any more, however hard. A trunk is 13 cm narrower each side to a ridden bike (`TRUNK_ROOM` in world.js; `blocked`, which places things, is as it was). A trunk or boulder
  hit at over 3 m/s and less than `SQUARE` (0.8) head on is a clip (physics.js): the bike is pushed past it, bars still where the rider had them (turned, it wedged along a bridge wall), and keeps most of its speed, with a thump (riding.js), in every story and with the
  ragdoll setting off too. A crash takes 7 m/s into the thing and square on (`thrown` in ragdoll.js; it was 5 m/s at any angle, which at speed was nearly any touch). Landing sideways, half a flip,
  washing out still crashes (over the bars from the front brake is gone since 2027-01-01: skids-walls.md). A big landing breaks a spoke at most one time in 25 (`SPOKES`, breakdowns.js; it was one in six at 10 m/s) and knocks the wheels out of true no more than an
  8 m/s one does (`KNOCK_MOST`, economy.js); flats and the 8 km between breakdowns are as they were. "Break a rim" is that broken spoke and the bent wheel: there is no cracked rim. All numbers are guesses, not felt by Finn yet.
- Ragdoll crashes (Finn, 2026-12-18: "ragdoll crash physics if you hit a tree going really fast... something you can toggle"):
  a checkbox on the settings screen (`state.settings.ragdoll`), on by default since 2026-12-28 (Finn: "have ragdoll on by default"): every save from before is turned on once (`fallAsked`), since none says whether its off was chosen. On, the rider is thrown off when the bike goes into a
  trunk, rock or wall at over 7 m/s and square to it (about 25 km/h head-on; `b.hit` and `b.square` from physics.js),
  or crashes in any way physics.js already names (over the bars, looped out, washed out, landed sideways) above 2.5 m/s. Rider and bike
  tumble (ragdoll.js) until still (at most 2.6 s; Space or Circle gets up after 0.4 s; it was 4.5 and 1 until it came on for everybody), then the bike stands where it fell, stopped.
  The action button (Enter) gets up as Space does, and is let be while still being tapped (Finn, 2026-12-23: "you turn invisible": it hopped off mid-crash); `setRider` ends a crash first, so the bike is never put away with its rider hidden.
  physics.js only reports the hit; the setting itself changes nothing in how the bike rides.
- Tricks from the riding controls (Finn, 2026-12-20: "an extension of the controls that already exist that could control little jibs and
  tricks ... a bunny hop and leaning forward and stalling on something and then popping backwards and riding backwards and doing 180s and
  360s ... a really natural extension of the controls right now"). The design (no new buttons: the stick is the rider's weight at the pop
  and in the air, Circle held commits to a spin, landing backwards is riding fakie, stalls on logs and rocks) is a doc in the project;
  built so far is its first step, weight in the air, all in physics.js. A hop with the front already up or the stick back (`BUNNY`) leaves
  12% faster: 0.84 m against 0.67 m. In the air the stick back keeps the front up (`b.airTip`) and lands back wheel first, in a manual
  while it is held; the stick forward lands front wheel first and, kept forward with the brake off, rolls a nose manual (`rolling` in the
  stoppie's block; no drive while the back wheel is up; 8 m counts), also out of a stoppie. Forward counts only once the stick has
  been off forward since take-off (`b.airArmed`), so pedalling with the stick over a lip changes nothing. Rear pivot: the front up past
  17 degrees under 8 km/h, steering swings the bike round its back wheel (`b.swung`, counted at 80 degrees), the mirror of the nose-pivot.
  A hop with the stick centred, and every other riding number in check.mjs, is unchanged. Keys have no weight forward (Z only leans
  back). Step two, spins and fakie: in the air with the hop still held and the stick more than 80% over, the bike keeps turning at
  `SPIN_RATE` (4.6 rad/s: a held hop's 0.75 s is a 180; a 360 needs about 1.4 s of air) and, let go, settles to whichever of straight
  or backwards is nearer; a tapped hop with the same stick is still the whip. Landed within 28 degrees of backwards it rides fakie
  (`b.fakie`): to the physics the heading is the way it rolls, so steering, grip, brakes and the camera carry on, and the bike is drawn
  turned by `b.flip` (bikeMesh.js `face`; net.js sends the drawn facing). In fakie the pedals do nothing, the cranks wind backwards,
  steering is 0.7 as strong and the front brake is capped short of a stoppie. (Since 2026-12-31 a full pull of one brake swings you round: skids-walls.md.) It ends at a stop or a walk (the bike stays facing as it
  was), with a half cab (another 180), or a turnout: the stick back and to one side swings the front round. Rollback: stopped in a
  stoppie, the brake let go with the stick back rolls it away backwards at 9 km/h. Each counts (180!, Half cab!, 360!, 540!, Fakie!
  after 10 m, Fakie turnout!, Rollback!). Step three, stalls: landed from a hop on a log or rock of 15 cm or more (under the bike's middle
  or either wheel) with both brakes held and under 25 km/h, the bike stops there (`b.stall`, its name: Stall!, Front wheel stall!, Rear
  wheel stall!; with the weight thrown the other way in the air, Nose pick! or Back wheel stall!, the far wheel hanging) and balances
  as a track stand does, the stick holding it up; a hop pops off forwards (stick back: Fakie drop!, away backwards; stick held over:
  the spin), the brakes let go roll it off, past 17 degrees a foot goes down. Paid after 0.6 s held. Skinnies' decks are not stallable
  yet (only what `rockUnder` sees). Step four: Triangle (F) in the air takes a foot off (`b.footOut`, drawn; Foot off! if it is back
  on before the landing, a foot down if not). `src/tricklist.js`: the trick list (27, each with how it is done; Book tab, Tricks;
  `state.trickList`, rider save) and lines (tricks within 3 s of each other with no foot down, the
  clock stopped in the air, on one wheel, stalled, fakie or skidding; `state.trickLine`); a new
  paid trick must be added to `TRICKS` there (check.mjs reads physics.js's trick names and fails otherwise). Seen in a headless
  browser: fakie, the foot off, the list. Not checked: a 360 (no test has the air), a stall entered with real buttons in a browser.
  Not built: a lesson for any of it, stalls on skinnies. Not felt by anyone yet.
- Flips (Finn, 2026-12-22: "an option to do flips? like when you hold circle you can also go back and forward?"; physics.js, `FLIP_RATE`): in the air with Circle (Space) still held, the stick right back is a backflip and right forward a
  front flip; hard over to the side is still the spin. One starts only after 0.1 s of asking and only if the bike will stay up long enough to get round (`airFor`: about a second of air left), so a hop on the flat never flips, and forward counts only once
  the stick has been centred since take-off, as for the nose landing. Most park jumps have the air if you hop at the lip at 16 mph or more. Let go in the first 70 degrees and it comes back level; let go later it opens up and turns slower, and landed over 35 degrees short it is a crash
  ("not quite round!", "landed upside down!"). About two seconds of air held is a double; four lines in the trick list. Keys: Space held with Z back, W pressed forward. `b.flipOver` is how far over it is (+ back; never `b.over`, the corner's own timer): drawn about
  the middle of bike and rider (bikeMesh.js, ragdoll.js), sent to friends in the spare flag bits, and the first-person view goes round with it. Seen headless; not felt by Finn: the turning speed, how much air it asks for.
- Easy pedalling taught, tricks to learn, front flips fixed (Finn, 2026-12-23: "Gotta be things in the tutorial to teach people about like double X to ride indefinitely ... Maybe some of the tricks. Also, front flips don't seem to work"; `src/moves.js`). Where the First ride and Flips entries
  differ, this wins. The first-ride lessons are seven on a controller: the double tap of Cross comes second, and is left out on keys, on touch and with Easy pedalling off. The save keeps the lesson by id (`state.learnOn`, '' when done; `learn` was a count, carried over), so a lesson can be added without sending anyone back.
  Everything else is by choice: Learn tricks in the Book, on the pause menu, opens the mission book's Tricks to learn (Challenges tab): easy pedalling, stepping off rolling, calling the bike, wheelie, manual, 180, stall, whip, backflip, front flip. Pick one and its how-to shows; once done, the next is picked by itself. The ones that
  want air put the star on the nearest big tabletop. Anything done before counts, nothing opens by itself, and nothing is paid. A new trick to teach is a line in `MOVES`. Front flips: forward counted only once the stick had been centred in the air, so pushing at the lip never flipped (0 of 41 jumps on Paradise
  Valley; now 35). Now the stick must have gone forward within the last half second before take-off (`FRESH`, physics.js), or after it; held forward to pedal it still never flips, nor does a nose landing change. Which moves, and their words, are Claude's. Not felt by Finn.
- Whips need air (Finn, same day: "turn off a cap for whips unless they're over a certain airtime"): a whip counts as a trick only after `WHIP_AIR` (1 s, physics.js) off the ground; a held hop on the flat is about 0.75. Shorter ones still kick out and land the same, with no card
  and no place in a line. The second is Claude's pick.
- More jibs (Finn, 2026-12-25: "more tricks and better handling would be sweet. more jibs and stuff. more playable"; physics.js). The feel of the tricks there were is as it was (Finn, 2026-12-23: "the trick controls feel really good right now"). No new buttons:
  in the air there is no gear to change, so R1 (E) is a barspin and L1 (Q) a tailwhip (`b.twirl`, 0.42 and 0.56 s; press again for another), only where there is the air left for it, so neither can be crashed by asking late; a held flat hop has time for one. In a new Story mode game both, the manual, spins and flips wait for the bike's small tree (skill-tree.md, "The first moves").
  Triangle (F) held in the air with the stick back is a no-hander, forward a superman, to a side a can-can (`b.pose`); with the stick centred, the foot off as before. Hop at a tree or a wall and the wheels push off it: Bonk! (`BONK`). A short kicked skid let go is a Slash! (at most one every 4 s).
  Several in one jump all count, on one card with the big air ("Barspin + Big air, 1.8 s!") (`b.combo`; `tricks` in main.js). Landing any gives a little of the legs back (`REST`).
  More forgiving: a hop still goes 0.13 s after riding off a lip (`LATE`), is 10% stronger just after pressing stand (`PRELOAD`), a held spin stops by itself at the half turn when there is no air for the next and winds up quicker past it (a 360 in about 1.1 s of air),
  and a fresh push on the pedals rides out of fakie. Nine more on the trick list, four more under Learn tricks. Each is ridden in check.mjs ("livelier"), and the five in the air were looked at from behind and from the eyes. Not felt by Finn. Friends in a shared ride do not see the bars or the bike go round yet.
- Grinding (Finn, 2026-12-25: "you should probably also be able to grind rails"; "more jibs and stuff ... more playable"). Hop beside or over a
  rail, a log, a ledge, a dry stone wall or a footbridge's or quay's hand rail, going roughly its way, and it takes hold (`grind.js`; `b.grind` while it lasts,
  `b.grounded` false). No new button, and it holds you as a berm does: no balancing. From straight over it always; from up to 1.15 m beside it only
  steered or drifting toward it, so a hop past is still a hop. Along it is a pedal grind; whipped over 0.55 rad (full stick toward it does that) a chainring
  slide; backwards either is a fakie grind; 50 ft is a long one. Off again: hop (to the side the stick is), the stick right over 0.14 s once it has
  been let up, the end of it, or too slow (a foot's drop to the side). Both brakes stop on it in a stall. Six tricks, counted after 2 m, on the end of the trick list.
  `grindspots.js` lays the new ones last of all, no dice, off the edge of straight dirt and gravel, up to 14 an island by its size, some in lines;
  half near home, half spread out. On bridges and quays you come off the inside only. Must hold: a world with none near rides number for number
  as before (check.mjs), a rail stands in no trail, and nothing placed moves. A slide is not air, so it pays no Big air and offers no paraglider.
  Left out: split-rail fences (posts stick up above the rail), train tracks (too low), drawbridges, covered bridges, and the rope and hanging bridges over gaps (their sides are ropes and thin cables).
  "Grind a rail" is in Learn tricks (`rail: true`, the star on the nearest). All of `DRAG`, the reaches, heights and the scrape's loudness (about that of the
  tyres on dirt, by `level()`) are guesses; seen headless, not felt or heard by anyone. First to turn if it grabs too much or too little: REACH, LIFT, HIGH.
- Side to side in the air (Finn, 2026-12-29: "when you go in the air off a jump and you just go side to side on the controls, you like just lean side to side in a crazy way. That's a bug, I think"; physics.js, `TABLE_ASK`).
  Square (Shift) is standing and pumping on the ground and the tabletop in the air, so held on over a lip it turned the stick into a tabletop: up to 61° one way and the other at up to 545° a second, landing "sideways" on most jumps. Without Square the bike keeps whatever lean it left the ground with, however the stick is swung.
  Now a tabletop starts at once only if Square is pressed in the air. Held on from the ground it starts after the stick has been kept hard over for 0.35 s; until then the stick gives a lean of up to 9° and half a whip. The stick thrown to the other side
  ends a tabletop, and another wants a fresh press. Every other jump (no Square, Square let go at the lip, Square pressed in the air with the stick kept to one side) rides to the last digit as before: 1,500 random rides compared.
  The 0.35 s, the 9° and the half whip are guesses, not felt by Finn; that Square was down is worked out from the numbers, not seen.
- Every log bridge (Finn, 2026-12-29: "You gotta be able to grind all log bridges"). None could be: the skinnies were never in `GRINDS`, and bridges over gaps were left out of it. `layLogGrinds()` (grindspots.js) puts in, last of everything laid (boxes keep off
  what is in `GRINDS`, so any earlier and they would move), a line along the top of every log and ladder in `SKINNIES` (`deck`) and both hand rails of every log, trestle and bow bridge in `CROSSINGS` (`timber`; `RAILS` says how high each style's is, as crossingMesh.js
  draws it). It works from those lists, so a new one is in by itself; a new style of bridge fails the check until it has its line in `RAILS`. A broken bridge's are there once it is mended (`bridge.open`). The log bridges' sagging rope is a peeled pole now.
  The top of a log is for riding (Finn, 2026-12-29: "For the logs, you should still be able to ride on top of them. But if you like go to the side, you'll start grinding it and you can pop off"). `onDeck` in grind.js says what takes hold:
  steered off its edge (the stick 0.3 over that way as the wheels leave it, sideways under 2 m/s) the bike is let down onto that side and slides; hopped at from beside it; or hopped with the stick over to a side, or whipped. Hopped with the stick let be it lands on the top again.
  Wavering on top starts nothing, coming off with the stick straight or the other way drops you off as before, and a hop pops you off a grind. One hint says so, the first time you ride one (`logHint`, moves.js; `state.knows.log`; not in the told stories).
  Across it (a chainring slide) the wheels come up level at the end to roll down the ramp; along it you drop off beside. Going sideways over 0.8 m/s is hopping off. Uphill at 9 mph many stop short and put a foot down beside, as rails do. A bowed bridge's rail wants about 18 mph to get over the hump.
  Skis, boards and horses take the same list; a horse that hops a log by itself does not slide it. `tools/logcheck.mjs` (in check.mjs; alone, `MAP=redwood node tools/logcheck.mjs`) grinds every one from both ends at 9, 13 and 18 mph, straight and from each side, and steers off each edge from the top.
  Not felt by Finn. Guesses: `OFF_IT`, `OVER_IT`, `EDGE`, `SWERVE`, the extra reach up to a bridge's rail.
- **Up on the front wheel** (Finn, 2027-01-01: "nose pivots got to be honed in. Like if you like nose wheelie to a stop, like you should be able to do that little like nose pivot hop thing ... also like turning around corners in a stoppy, which should be lit"; `ENDO`, `b.endo` in physics.js).
  Before: with the brake eased or the stick held forward the back wheel sank before you stopped, the pivot turned like a turntable and stopped dead, a hop ended it, and a stoppie braked so hard that a corner got about a third of the way round.
  - **It stays up.** Once the back wheel is up, a light pull of L2 (15%) holds it, rolling or stopped. Or push the stick forward while L2 is in and let L2 go: it rolls on the front wheel to a stop and balances there 1.3 s. R2 sets it down.
    Stick forward all through the braking, or pushed after L2 is let go, is pedalling: the wheel drops and you ride off (sooner than before, when it hung at 7° with no drive).
  - **Nose pivot.** Stopped, the stick to a side swings the back round the front tyre, half a turn in about 0.8 s. It slows near 180° and, let go within 25° of it, settles on it. L2 can be let go as you flick. The stick still over once the wheel is down doesn't go on shuffling the bike round.
  - **Pivot hop** (`pivothop`). Circle there is a small hop on the front wheel, 9 inches, that turns faster; as many as you like.
  - **Stoppie turn** (`stoppieturn`, past 60°). Rolling, steering swings the back out (52° at most) and the way you go follows as fast as the front tyre holds. Steering takes up to half the brake off. 14 mph into a 90° corner comes out at about 6 mph, in 13 ft.
  - The chase camera looks where the bike does, and keeps up with a pivot. The maps' own rider (`LAID_WITH`) has none of it. Every number is a guess, not felt by Finn, not tried on a real controller.
- **Nollie** (Finn, 2027-01-02: "on the bike, you should be able to hit circle and jump out of a nose manual in a way that's like a nollie kind of, like if you like sort of brake and you're almost doing a stoppie, like you should be able to just like tap circle and jump and like spin out of that, because I think right now it locks you straight"; `NOLLIE`, `b.nollie` in physics.js).
  Before: a tap there was the small hop, 1 ft, and a spin wanted Circle held, so the stick turned the bike some 45° and it was pulled straight again. Now, rolling over 3.5 mph with the back wheel up or the front brake in past half, a tap is a whole hop (23 inches, 0.7 s) and the stick past half spins it, 180° in about 0.6 s, either before the tap or in the air; a 360 wants a drop or a lip. Out of a stoppie turn it goes on from where that had swung.
  Landed backwards you roll on fakie: L2 still in is no J-turn and the stick still over is no turn. Slower than 3.5 mph it is the pivot hop. Hardly up yet, the stick has to be right over. Id `nollie`, paid nothing, named with the 180 in one jump. Every number is a guess, not felt by Finn.
- **Barspins in a wheelie** (Finn, 2027-01-01: "You should be able to bar spin by tapping R1 when you wheelie"; having ridden it, the same night: "now you press R1 to bar spin, and you can't shift when you're doing the wheelie. So maybe a different button, even though that's tempting and it's fun"; `BAR_UP`, `barFloor`, `barsFree` in physics.js).
  With the front wheel up 9° or more, in a wheelie or a manual, **Triangle** (F, Walk on a phone) is a barspin, and R1 and L1 are gears: the same turn, 0.42 s, the same pay and the same place in the trick list as in the air, where it stays R1. Why Triangle: in the air it is already the hands-off button, and all it did in a wheelie was put a foot down, which R2 does better.
  That press puts no foot down however long it is held, is not the action button or stepping off, and easy pedalling goes on through it. Left alone: Circle (hop), Square (pumping a manual), L2 and R2, R3 (bell, automatic gears), L3 (a drag); R1 tapped twice would shift first, and both bumpers together would click a gear.
  Pressed again while the bars turn, a double. The front wheel can't drop below where it was (17° at most) nor loop out till the bars are back in the hands, also on lumps, on the brake or hopped mid-spin; then the balance is yours again, so pressing over and over doesn't hold a wheelie up for ever.
  Not in a reverse manual or a stall. In a new Story mode game it waits for the Barspin skill, as in the air; till then Triangle is a foot down. Finn called the spin fun; the button is not felt yet. Ridden in check.mjs ("in a wheelie").

## The trick chapters (2027-01-01)
Finn: "for biking, I'm imagining a longer arc to learning different tricks and moves, so learning all the button combos becomes more natural as the bike controls get more fleshed out." Then: "The trick chapters should be something that you can just sort of speed run at any point if you want. Like if you want to learn how to flip, it should be obvious that you can just go there and do it. If that's important to you, just off rip, you should be able to do it all on the first island, or the second island, or the third, or whatever."
- `src/chapters.js` (rules, words, places) and `src/trickbook.js` (the page, the bar). Seven chapters, one new idea for the hands in each, 24 moves: Legs, Sit back, Turn around, Front wheel, Hold on, Hands off, Upside down. **Nothing is locked and nothing waits for anything.**
- **Tricks on the pause menu**, in No Hurry (once you have a bike) and Explore. Not in Story mode or the other stories, which keep their own order. It took the place of Learn tricks in the notebook; the older list is still in the mission book in Explore.
- ✕ on a move and you are on the bike, rolling at the thing it wants. `spotFor` takes the nearest tabletop (0.9 m or higher), rail or log that a go at it, ridden by physics.js, lands from; for the rest, where you are if that is level and clear. Each island has all of them without any land changed. Found once, a place is kept.
- While you are at one: d-pad left again, right next, up the page, down done (keys 1, 2, 3, 4; or press the words). Those four are the gears', the lamp's and the swap's the rest of the time. Done puts you back where you were. Except in a run, nothing moves you on by itself.
- **Run them all** (△, R, or press it, on the page). Finn, 2027-01-01: "I feel like you should have it all down by spindle creek, and you can do it all at one point whenever you want." Every move in order against the clock: done, it goes on by itself after 1.3 s; missed, it puts you back for another go; d-pad right passes one over, and then the time is no best. The best is `state.arcRun`.
- What counts is in each move's `did`, a little easier than the trick list. Known: done here, on the trick list, shown by a friend, or an older lesson. Kept in `state.arc`, which goes with the rider.
- **A front brake on loan**: No Hurry's first bikes have only a coaster, so a stoppie could not be done. While at a move with `front`, `tuneNow` reads the build with a hand brake; the build itself is not changed.
- A move whose trick is not on the trick list is not on the page.
- Two clashes of buttons put right: a bumper pressed in the same moment as the hop, or while the wheels are still leaving, turns the bars or the tail and is not a gear (`shiftWait` in physics.js); and both brakes squeezed in the air are a stall's, not the slingshot's line (`gripPad`).
- **Tried** in the browser with a pretend controller: every move but skid 180, half cab, J-turn and stoppie turn, which were tried in physics.js only. **Not felt by Finn**: the speeds you are put down at, how far before, the words, the order. **Not built** from the plan: hints that fade as you get better.
