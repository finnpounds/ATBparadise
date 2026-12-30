# How riding feels

Handling, power, brakes, skids, berms as ridden, rocks, logs, wind, carrying, the standard rider and the strength sliders.

- **One riding** (Finn, 2026-12-26: "bike changes in main game should be consistent throughout the other stories"). A bike a player rides is stepped in one place,
  `src/riding.js`, and what the hands ask of it is read in one place, `src/ridehands.js`: Explore, the repairs' scenes, Second Best Day Ever (its flat little game worlds too), Seven
  Owners, Independent Study and Standing Water. So change riding there, or in `physics.js`, `feel.js`, `strength.js`, and every story has it; in `main.js` belongs only what Explore does *with*
  a ride (caps, wear, breakdowns, the thrown rider). `check.mjs` fails if any other file steps a bike. Explore itself was not changed by the move: the same 15 s of steering,
  braking and hopping before and after ended within a hundredth of a foot. What the stories got with it, none of it felt by Finn yet: the wind on the bike, First person (View on the
  bike), skid marks, sparks, Brake lever feel, the kept rumble spacing, and in the little worlds your strength, feel sliders and the chase camera.
  On purpose still different in a story: no walking off the bike, no ragdoll or wear in the middle of a scene, the little worlds stay in third person (they are a game he looks at, with no wind in it),
  and Arlo's climb in Seven Owners tires your legs by hand.
- Rocks and roots (Finn, 2026-12-19: weave between rocks, "bump up and over" small ones, easier de-weighting; "root clusters near
  trees"). Rocks up to `ROLLABLE` (28 cm) are ridden over: `rockUnder` lifts the bike over a dome (the wheel rounds it off), the
  strike costs speed by (height / wheel radius)², 30% as much with the front light (a stand press in the 0.35 s before, a manual or
  wheelie) and 60% standing; over 17 cm at walking pace the front wheel stops. A rock's lift is soaked up, not a launch. Low rocks
  (under 0.5 m) block only the tyres (22 cm), so the bike weaves past; boulders still need its whole width (`bikeBlocked`, physics only).
  Two in five trail rocks are small, and a third of trail rock spots are gardens of three staggered side to side. Root clusters (2-5
  roots, 4-12 cm, `ROOTS`) cross dirt trails in the woods. Gardens, small rocks and roots use dice of their own and `blocked()` still
  sees the rocks as first made (`LAID`), so stashes, venues and everything else placed round them did not move.
  Big rocks (Finn, 2026-12-19: "monster truck up over rocks"): from 28 cm to `CLIMBABLE` (50 cm) a rock is climbed front wheel
  first. Reaching its face with the front up (manual, wheelie, even from a standstill against it) sets `b.climb` and `bikeBlocked`
  lets the bike onto it; hit square over 3 m/s, up to 36 cm bounces the front up anyway at a cost; otherwise the front stops against
  it, rider still on. The back wheel meets it a wheelbase later (`b.rearDue`): a stand press or a hop then makes it light; seated, slow
  and tall, it hangs up and the pedals grind it over at a walk.
- Stopping (Finn, 2026-12-19): stopped, a foot goes down (`b.foot`, the side the bike leant, bike tipped 7° that way, drawn planted
  beside it) and the bike stays put on the flat; brakes held at a stop hold it still (only the stick back, or S, backs it up).
  Stand held while stopped is a track stand (`b.track`): the bike tips like an upside-down pendulum (slowed to about half a second)
  with a little wobble of its own, the stick throws the weight against it (tipping left, push right), past 17° the foot comes down;
  5 s pays a cap. The on-the-spot turn (stick, stopped) turns about the bike's middle, not round the back wheel (that swing scooted it).
  The hands ease the stick in (`STEER_EASE`, about 0.2 s at a walk, quicker with speed), so flicking the stick is a wiggle, not a wobble.
- Handling (2026-12-17, "improve the riding dynamics"): steering is leaning. The input asks for a lean, the rider tips the bike at up to
  `ROLL` rad/s (scaled by the frame's `quick`, from trail and wheelbase), and the lean sets the turn. Braking and cornering share one
  grip budget. Landings keep the speed along the ground and lose the part into it (downslope landings are fast, flat ones hurt, cased
  ones lose speed). Pumping: each press of stand is one push of the legs, which gains speed in dips and costs it over crests.
  Chatter: bumps cost a seated rider speed and shake the camera; standing and fat, soft tyres soak most of it up. Short chainstays lift the front easier (`lift`).
  Progressive steering (Finn, 2026-12-19: "the front wheel really starts the turn"): half the turn asked for comes from the bars at once,
  before the lean catches up; the lean itself comes in on a spring (see Tipping, below); in a gentle
  weave the rider's upper body stays quieter than the bike. A held steering key eases in over 0.25 s. In the air the nose follows the
  arc only at jump speeds; a hop comes down level, and falling, the bike points at the ground it will land on (`hopTip`, `hopped`).
  The wheels track apart (Finn, 2026-12-19, after the game Cranked's trailer): the bike swings round its back wheel, so in a
  turn the back tyre runs inside the front's line; tyre tracks in loose ground draw both lines (`trailfx.js`). How much of a
  turn comes from the bars grows with the frame's `quick` (0.5 x quick^1.2, at most 0.7), so a steep, low-trail frame answers the
  bars at once and a slack, long one waits for the lean. Finn's direction for handling: chill Grant Petersen hillibike riding, each
  old bike handling its own way, "immaculate handling that just is fun and intuitive is maybe the cornerstone of the game".
- Each frame's own feel (Finn, 2026-12-19: "Tune every frame so it rides differently: steering quickness, flex, how it climbs. Then
  add a test ride loop where you can compare two bikes back to back"). Besides `quick` and `lift`, tune.js gives every frame `flex`
  (steel 1, titanium 0.75, aluminium 0.3, over fat²: a fat Klein is 0.09), `frameKg` (steel 2.3 × fat^0.6, aluminium 1.7, titanium 1.5)
  and `mass` (on a 90 kg rider and bike), `nervous` (a quick front, darty at speed over rough ground) and `wander` (short stays and a
  slack seat angle: the front goes light on steep seated climbs), and `bite` (short stays dig the back tyre in climbing). physics.js: a
  flexy frame loses 5% of a standing stomp (1.5% seated), drive is over `mass`, stiff frames pass on more chatter (`soft`), and two small
  pushes on the lean, made from the distance ridden (no dice), give the dartiness and the climbing wander. The Klein sprints 200 m about
  0.3 s quicker than the Karakoram and shakes you about a third more. The parts screen says it in words (`feelOf`: Frame, At speed,
  Climbing). The test loop (`testLoop`, `LOOP` in tune.js) rides a build round five sections on the physics (a 200 m standing sprint, a
  flick from full lean to full lean at 20 km/h, 150 m of 12% seated, 300 m of rough 8% descent coasting, a gravel hairpin); the garage tab
  compares the bike you ride with a kept one, section by section. Ride it there to feel the other one back to back.
- Power (2026-12-18, "more enjoyable and true to life"): the rider is a strong amateur, 6.2 W/kg all day plus a 4 W/kg surge
  from a 100 J/kg reserve (about 25 s flat out, refilling while riding easy; "legs burning" on the HUD when low), with real air drag.
  Cadence is about
  95 rpm (`SPIN`); spinning faster loses power (`spun`: 90% at 110 rpm, 73% at 120, none at 141), and the automatic shifts only
  to a gear that gives 4% more. A power bar over the legs bar (Finn, 2026-12-18: "a little bar that shows power so you kinda know
  when to shift") shows `b.gearPower`, this gear against the best: amber too hard, blue past 110 rpm, with an arrow the same color on the gear picture over it (docs/screens.md, "The gears from above"). Sprint pars come from the physics (`parFor` in world.js: the plain bike flat out along the trail's profile,
  braking for tight bends, plus a sixth); the made-up maps' `pace` numbers are no longer used.
  Seated vs standing (Finn, 2026-12-19: "make the stamina decrease way slower for riding, but for standing up it's pretty solid"):
  seated, the rider uses half the surge at half the cost (`SEATED_SURGE`, `SEATED_DRAIN`), so the legs bar falls a quarter as fast
  (70 of 100 J/kg left after 30 s flat out); standing is the sprint, full surge, empty in about 20 s.
- Wind (Finn, 2026-12-19: "a huge fan of wind and carrying the bike"): one breeze over the map (`state.wind`, `src/wind.js`), from the
  west-ish, a new goal strength every 4-10 minutes (0.5 + 5.5x² m/s over open ground, so mostly light; showers blow harder), easing in
  over a minute or two and veering slowly. Gusts (0.6-1.4x) roll downwind across the land. The woods round about cut it to about a third,
  ridges and summits catch up to 1.4x (`exposure`, looked up every 2 m). physics.js takes `b.wind` ([x, z] m/s) and puts the air drag on
  the speed through the air: flat out on dirt 36.8 km/h in still air, 28.5 into 5 m/s, 46.1 with it behind; a tailwind carries a rolling
  bike but never starts a stopped one. Air drag now acts in flight too (a jump is about 1% shorter; an 8 m/s crosswind drifts a 1 s
  jump 13 cm). The minimap shows the wind at the bike as an arrow with its speed; the wind sound is the speed through the air; falling
  leaves drift with it; clouds go round faster on a blowy day.
- Carrying (same ask): walking, a press of stand (Shift / Square) puts the bike on the right shoulder, cyclocross style; another
  press, or getting back on, puts it down (`b.carry`). Pushing is 1.8 m/s on the flat but slows hard uphill (÷ 1 + 3 x grade), in mud
  (x0.55) and water (x0.5); carried it is 1.5 m/s, ÷ 1 + 1.2 x grade, mud x0.8, water x0.7, so carrying wins past about 17% and in mud
  and water. Carried, the rider steps over anything up to 1.1 m (pushing: 0.7). bikeMesh.js `carryPose` stands the rider up, walks the
  legs and lifts the bike, blended in over about a sixth of a second.
- The bike stays "on the ground" until it has floated 6 cm clear (`HUG` in physics.js). Without that
  every crease in the 2 m height grid launched it: 15 take-offs per 100 m, now about 1. Real crests still launch.
- Frame feel, stronger (same batch): each frame's steering differs from the stock Karakoram's 1.7x as much as its geometry alone says
  (`FEEL`, `QUICK_STOCK` in tune.js; the Karakoram is unchanged, a typical 90s frame went from 0.96 to 1.07), the darty and wandering
  pushes are 1.5x, a flexy frame loses 8% of a standing stomp (was 5%) and 2% seated (1.5%), and stiff frames pass on more chatter.
- Riding feel, closer to real (Finn, 2026-12-20, after a review of the physics against real riding: "do all of this", and "the rider's got
  to be a little bit stronger and the momentum has to carry a little bit better"). Momentum: rolling drag off-road is about half what it
  was (`SURFACES` roll: dirt 0.2 m/s², gravel 0.28, grass 0.5, rock 0.15, road 0.1; dirt used to be a 4% grade's worth, so a 5% descent
  hardly rolled) and `POWER` is 6.6 W/kg. Stock bike on dirt: 43 km/h flat (was 37), 23 up 10% (20), coasting 31 down 5% (3) and 53 down
  10% (45), 88 m of coasting from 25 km/h (51). `PUMP` is 0.36 (the lower drag made 0.45 too strong). Skids: a locked back wheel no
  longer brakes like a turning one on top of sliding; it slides on the weight it carries (0.42 x grip, 0.26 standing; 0.47 and 0.29 since the brakes pass below), so a skid from
  30 km/h on dirt runs 10 m seated, 15 standing (was 5 and 6) and the front brake is the stopper (6 m). The edge of grip: asked for more
  turn than the tyres hold, the turn opens out to what the ground gives and the bike runs wide at a few degrees of slide (full stick on
  grass at 25 km/h: 6 degrees, no crash; it used to wash out in 2.6 s); grip thrown away on the brakes mid-corner still washes out.
  Light and heavy: `b.load` (speed² x the ground's curve, eased) scales turning, braking and drive grip between a half and a third extra,
  so the bike hooks up in a dip and lets go over a crest. Camber: `b.camber`, the slope across the bike, pulls it downhill at `CAMBER`
  (0.6) of its worth, so off-camber turns have less grip and turns into the slope more (berms keep their own rule). Sprint pars follow
  by themselves (`parFor`). The stick forward sets how hard the legs push across its travel (15% to the rim); Cross is full power.
- Bouncy tyres, and stronger where it is hard (Finn, 2026-12-22: "a little faster up steep hills"; "the sand also feels a bit too slow. The snow feels
  too slow ... increase rider torque ... a little more power"; "make tires more kind of fun and bouncy and chill and tire-like with the logs and bumps and rocks").
  `POWER` 6.2, `PUSH` 4.9, and `heavyLegs`: the more a hill, sand, snow or mud takes, the harder the legs dig, up to 38% more by the drag of about a 15% climb, none
  of it from the reserve. Sand and snow drag less, wide tyres least. Easy pedalling asks for 42 km/h. The automatic only takes a harder gear
  that is still better at the speed the shift leaves (`harder`), or it hunts on climbs. Kai and the alleycat's riders got the same legs (`RACE_LEGS`), the group ride did not.
  `give` (tune.js; 0 a hard 28 mm tyre, 0.33 stock, 1 a fat one) is how far the tyre gives: a wide soft one loses less over rocks and logs, rolls up taller ones at a walk, and pops a hop a little higher
  off a squashed tyre (`b.stored`). The bounce itself is drawn only (tyrespring.js): the front wheel goes up a log, then the back; the camera stays level (`b.perch`); fat tyres
  thump lower and buzz less. Nothing placed moved. Not felt by Finn. Steepest islands by share of path over 12%: Fells Island 42%, the Fells 31%, Volcano Isle 27%, Ridge and Gap 22%.
- Calmer camera on rough descents (Finn, 2026-12-22: "a little too much camera shake going down bumpy terrain"): most of the shake was the gaze copying the bike's pitch over every lump, not the random jitter.
  Both riding views now go by `camSlope` (main.js), the pitch eased over a sixth of a second; the jitter is half, a rock's knock six tenths, a landing's as it was; the chase camera's knock no longer doubles at 120 frames a second.
  The bike, the rider and the rumble move as before. Not felt by Finn.
- Less air at speed (Finn, 2026-12-29, on The Big Ring: "you shouldn't fly quite as high off jumps", "you just often are cooking down a trail and get air into the next jump"). The jumps threw no harder than on 2026-12-24 (the same to the last digit); the length of a flight goes with the
  square of the speed, so at 20 mph and over you flew past the landing. `SOAK` (physics.js): as the wheels leave, how fast the lip throws you up off the trail's own slope (read 12 m either way) counts whole up to 2.4 m/s and past that by 0.4, by 0.7 while pumping, never more than 2 m/s taken, never from a hop's own part and never off a kicker you dug yourself (`OWN_JUMPS`: a big one has to be worth digging). So little jumps and slow riding are about as they were, and faster is still more air
  (a share that grew with the speed was tried first: some tables gave less air the faster they were hit, and Monte Cassetta's smallest gave next to none at 20 mph).
  Ridden down 28 of the island's descents by a bot, before and after: median flight 0.58 s and 2.6 ft up, now 0.53 and 2.1; one in ten was over 1.27 s and 7.8 ft, now 0.98 and 5.0; flights over a second 70, now 31; built jumps flown past their landing 92 of 192, now 65 of 203. The dash "Never mind the road" on Loch Ring is 40 s (was 50): straight down is quicker with less time in the air. "Temporary flyer" on The Big Ring is 25 ft of air (was 30). `LAID_WITH` has none of it, so nothing placed moves. Numbers are guesses, not felt by Finn.
- Hopping logs (Finn, the same day: "but you should be able to bunny hop logs well"). A log cleared in the air was met all the same, and cost about a quarter of the speed however high over it you were: now it costs nothing (`over`), and a hop that only gets the wheels partway up costs a third of what it did (`hopKnock`).
  Over the island's 128 logs at 8 to 20 mph, a held hop pressed 0.15 to 0.55 s before the log keeps over four fifths of the speed 89 to 100 times in 100 (it was 0 to 16). Not hopped at all, a log slows you as before.
- No more launches off small edges (Finn, 2026-12-22: "getting thrown in the air Off the covered bridges, just going through them", "sharp bumps that would cause you to
  fly up in the air"). A step of a few cm was read in the one physics step that crossed it as a wall: 13 cm at a bridge's end threw the bike 2 m up at 30 km/h. `lipOf` (physics.js) counts
  a sudden edge for no more than its rise over a wheelbase; a real lip or crest throws as before. In world.js, nothing placed moved: every deck meets the road as the land ended up
  (the end of `layFootbridges`) and the last 10 m up to a bridge come in on the deck's line (`approach`); a map's own berms stop short of a road's or gravel road's tread (`offRoad`),
  but for one that follows that road; roads and gravel are smoothed along their length by at most 0.35 m (`GRADED` in `benchTrails`); no footbridge's deck cuts across a road.
  check.mjs rides edges of 5 to 22 cm, and every road bridge both ways at 30 and 45 km/h. Left as they are: humps where a lift station's pad meets a road (Alm Road, Headlands Road),
  dirt trails' own bumps, built jumps. Not felt by Finn.
- Freer grass (Finn, 2026-12-22: "slowed down a little too much by grass ... a little stick in the muddy", without more torque, which would spoil slow handling; he said yes to
  this): grass rolls at 0.36 m/s² (was 0.5), the woods' `FLOOR` is 0.009 (was 0.014). Stock bike, easy pedalling: flat grass 33.3 km/h (29.6; dirt 37.5), up 10% 19.1 (18.1), coasting from
  30 km/h 68 m (53), the woods' floor 22.6 (20.6). Straight across the west of Four Winds it is only 3% quicker: steep open ground is what slows you there. Nothing placed moved, no sprint's par changed; one dare's (Twelve down to nine) went from 35 s to 30. Not felt by Finn.
- Tipping, progressive (Finn, 2026-12-20: throwing the stick back and forth gave "a glitchy, quick tilting ... make that way more
  progressive"; it also calms the first-person camera): the lean follows what is asked on a spring with no overshoot (`LEAN` 7 a second,
  `b.leanRate`, `ROLL` now 2.8 rad/s at most), so the tipping itself builds and dies away. A full stick lays the bike over in about
  0.55 s (was 0.25); the stick thrown side to side every 0.15 s at 25 km/h rocks it 7° (was 16°), a 0.12 s tap 12° (25°); the fastest
  tipping is about 90-160°/s (was 240). The bars still start the turn at once: 20° of turn in the first half second at 25 km/h (was 25°).
  A pedal strike kicks the lean up instead of jumping it.
- Skid marks go (Finn, 2026-12-29: "skid marks should eventually vanish"): each stays a minute and a half, then fades over half a minute, and tyre tracks in loose ground the same (`createStrips`, trailfx.js). Both times are guesses, not seen by Finn. The lines a longboard's wheels leave still stay.
- Brakes, getaway, skids (Finn, 2026-12-20: "the breaks don't really work well enough", "front brake modulation should work a little
  better", "skidding should make you slow down a little bit more ... just a little more. I like being able to skid far", "getting up to
  speed a little bit faster from a standstill ... you get stuck and you have to shift down a bunch"). A lever bites early (`bite` in
  physics.js: x(1.5 - 0.5x), so half a pull is five eighths of the brake); the back brake short of locking is 0.6 of the front (was 0.5);
  every brake is 12% stronger (tune.js), worn pads lose at most 28% (was 40%) and wet rims 30% (was 40%). Stock bike from 30 km/h on
  dirt: front a quarter pull 12.8 m (was 16.9), half 7.4 m (9.2), all of it 4.8 m (the tyre's limit, unchanged); rear at 80% 8.8 m
  (11.4); a worn-out Karakoram 6.5 m (8.0); XT V-brakes soaked 6.1 m (7.9). Braking in a corner keeps more grip to turn with (at least
  55% of it, was 45%; hard front braking on loose ground 75%, was 60%). A skid from 30 km/h runs 8.3 m seated, 12.8 standing (9.3, 14.1).
  From a standstill the first shove is 60% harder, fading by 11 km/h (`SHOVE`), and a seated rider uses the whole surge, easing to the
  seated half by 22 km/h: 0-25 km/h seated 3.1 s (3.3). Stopped in top gear with the gears by hand: 10 km/h in 1.0 s after one shift (1.4 s
  after several). Full lean and the stoppie are as they were.
- Less power, skids that bite, the woods' floor (Finn, 2026-12-21: on a group ride "much stronger than all the other group riders ...
  a touch overpowered ... on flats", but "ride hard up hills if I want to"; skids "skid a little too far ... make some certain things
  conditional or more intuitive"; trails with "clearer boundaries ... but some bikes should be able to ride out"). `POWER` 6.6 to 4.9
  W/kg; seated, the surge is only `CLIMB_DIG` (a fifth) of its seated share on the flat and all of it from a 5% climb, which also drains
  the reserve a little slower. A locked back wheel drags by `skidBite`: 0.5 seated, 0.32 standing,
  more with the stick a little back (weight on it), and on loose ground more again kicked out sideways and as it slows (it digs in);
  on pavement and rock it just slides. Dirt from 30 km/h: 8.9 m seated (10), 12.9 standing (14.9), 7.9 weight back, a skid turn 5.8.
  Off a trail under the trees (`world.woodsAt`, grass there) the floor drags by speed (`FLOOR`, times `T.soft`²) and rattles
  (`b.chatter`), with a little less grip: stock 19 km/h flat out (open grass 27), thin hard tyres 15.5; `b.offTrail`. main.js draws the
  ground just beside a trail as a darker trodden lip (since 2026-12-25 in groundlook.js's shader, see "Crisp ground" in scenery.md; looks only). The group ride
  climbs at `1 - 3.2 x grade` of its pace (13 km/h up 10%, was 10). Not felt by Finn.
  Then, the same night (Finn: "25 miles an hour" on the flat, "up to 30 if you like really sprint ... rare", "max 40 miles an hour down
  hills", "fast through the woods is like 18 to 22"): `POWER` 5.8. Coasting 52 km/h down 10% dirt, 66 down 15%, 77 down 20% (air drag only).
- Berms that carry you, and committing to a corner (Finn, 2026-12-22: "berms don't exactly work"; "not being able to turn sharp enough at the right time ... some maybe progressiveness of
  turn"; "slam sideways on the stick and almost always kind of like, get around it ... a little sticky to the path ... And you can skid in it"). Berms: with the stick into the turn, the bike is steered
  round the berm's own line (`bermLine`, `bermPoint` in world.js, `BERMS[i].p`), higher up the bank the faster it goes; none of it at a light touch, all from three quarters over (`b.rail`).
  The bank holds up to 3 g (`RAIL_G`), the tyres stay on it (a hop still leaves it), a skid is carried round too, and a stick still held at the end eases back in over half a second.
  Slammed over at 18 to 40 km/h, 87 to 95% of Four Winds' curved berms are got round where 16 to 26% were (skidding 68 to 87%, was 11 to 22%). A berm whose line turns 46 degrees or
  more at one point is a kink and still loses about a third. So a berm's points must move with its trail. Everywhere: the stick held over for 0.1 to 0.3 s is a commitment (`b.commit`), and the bars carry more of the
  turn, it is asked for half as hard again and loose ground holds 40% more: 90 degrees at 29 km/h on dirt in 1.4 s (1.9), 6.8 m of road (9.2). The bike tips no faster (`LEAN`, `ROLL` as they were), so a
  tap or a stick thrown side to side is as calm as before. Not felt by Finn.
- Chill berms (Finn, 2026-12-22, on the berms above: the turning "feels really good", but one "somehow didn't grab enough and launched me over the edge", and berms "should just be like more
  chill ... now they're kind of like lumpy and too sharp"). Where older entries differ, this wins. From the benching on a berm is 0.8 to 1 m high (they were 1 to 3.2), rises over 4.2 m to about 20 degrees (40 to 50),
  has a level shoulder and a 4 m back slope where it had a knife edge, and its line is rounded (`bermShape`, `shape`, `b.line`, `b.high` in world.js). A map's own, a fill's or a dug one is also graded
  (`gradeBerm`: it stands on its line's height, smoothed, not on the bumps beside it). `bermLift` before the benching is still the old shape, since things were placed round it: nothing placed moved but three to five trees by a flow zone.
  Up the bank the berm takes hold by itself (`grab` in physics.js), whatever the stick asks, unless it is steered out over the top. At 36 km/h with a light touch on the stick Four Winds' berms threw 69% of
  rides in the air, now 13%, those on kinked lines or falling ground; check.mjs fails if more than 15% of curved ones do.
  A little skid in one (Finn, the same day: "kick out a little skid, have it kick some dirt off the berm, and then proceed with the speed and stuff"; `b.bankKick`, `b.skidFor` in physics.js): locked for up to
  about half a second it drags a third as hard and snaps back in line in 0.33 s, so half a second of it keeps about 93% of the speed (0.9 s: 85%); held on and on it stops, in 10 to 17 m from 29 km/h; a burst of dirt goes out over the bank (trailfx.js).
  A berm dug by hand (`b.dug`) stands whole whatever is beside it. Not felt by Finn.
- No more waddle on berms (Finn, 2026-12-23: after a hop, when you don't turn, "you just like waddle side to side or like lean side to side very quickly"): come onto a bank with nothing on the stick, the berm's hold let go and grabbed again several times a
  second, its strength flickered every frame, and near two berms it swapped between them. Now a berm that has hold keeps it evenly (`HELD`, `b.railHeld`, physics.js) till you steer out or it ends, one berm at a time (`bermLine`'s `keep`), and its pull eases in (`EASE`). Over a berm's last 20 ft a bike it is only keeping is no longer pressed to the ground (`pressed`), so a jump built right after it still throws. With the stick over, berms measure as before (since 2026-12-25 the stick also picks the line: next entry but one). Hopped onto
  every berm with the stick centred, most rides used to twitch the bars five times or more a second, now about one in a hundred; check.mjs fails over one in twenty. Not felt by Finn.
- Logs (Finn, 2026-12-20: "monster truck over a log ... bunny hop over them easier. The hitboxes are just like crazy, and then they stall
  you"): to the bike a log is as wide as it looks (it used to stop the tyres 22 cm either side), a hop of 20 cm carries over (a tap is
  enough; it used to need 34 cm for the whole 0.8 m), and `rockUnder` sees a log as a 34 cm ridge, so the big-rock rules ride it: front
  up (Cross held with the stick back, a manual, a hop coming down onto it) goes over cheaply, hit square over 3 m/s it bounces over at
  about half speed, and stopped against it, pedalling with the stick back lifts the front onto it (a wheelie now starts from a stop
  against something). Only `bikeBlocked` and `rockUnder` changed, so nothing placed round logs moved. Deadfall is as before.
- The hop leaves the ground on the press; holding Circle makes it a bigger one. Finn likes this (2026-12-16).
- A locked rear wheel (a skid) cancels pedalling: no drive, cranks still, and the bike stops rather than creeping.
- A shift only happens while pedalling. Clicked while coasting, it waits and lands on the next pedal stroke (2026-12-18: on a
  controller the d-pad front shifts sit under the thumb that pedals with the stick, so they never landed). Stopped, each lever goes one click from the gear you are in,
  front and rear, however often it is pressed (Finn, 2026-12-27: "you should be able to shift like just one left or right on your front and rear derailleur when you're not moving.
  And then when you start pedaling, it shifts into that"); rolling, as many as you click. No bike in the game has a hub gear, which would really shift at a standstill. The rule below still
  applies after it: on the flat, of the 21 gears of a 24/36/46 by 12-28, only 46×13 and 46×12 are too hard to start in and drop to 46×15. A bike stalled in too hard a gear (one whose first shove gives under 3.5 m/s² on this slope) shifts itself, in one sweep after a fifth of a second, down.
- The feel card (Finn, 2026-12-25, to sliders for "corner speed, berm steering and the speed camera while you ride, and your settings become the standard": "great calls"; `src/feel.js`, `src/feelcard.js`): Pause › Tune the feel as you ride puts nine
  sliders on a card at the left, there only while riding. While it shows the d-pad is its own (no front gears, no action button; L1 R1 still shift, Triangle still acts); `[ ]` and `- =` on the keys, or the mouse. "Riding with" flips between his settings and how it came. Settings has Copy my settings as text (a line to paste to us) and Back to how it came. Esc, Options or the card's × puts it away.
  Whether it is open is never saved: it was at first, so once opened it came up with the game every time (Finn, 2026-12-26: "somehow these controls are stuck on my screen when I open the app"). Only the dials are kept.
  Each is a share of the numbers in physics.js (`AS_IT_FEELS`, `b.feel`, your bike only) or of the chase camera's in main.js: speed out of corners (`burst`), corner grip (grip sideways and `CORNER`), lean quickness (`LEAN`, `ROLL`), berm hold (`HELD`), up and down the berm (`LOW`, `HIGH`), let go for the exit (`LEAVE`), camera drops in, view opens out, how soon it starts.
  Must not be broken: at 100% the ride is the same to the last digit, and `LAID_FEEL` (the maps' own rider) stays all 1s. Measured from least to most: 20 mph in 7.9 to 3.5 s (4.2 as it came), a second of full stick turns 34 to 91 degrees (57), the stick moves the bike 0.1 to 2.3 m up and down a berm (1.7).
  Below 100% the berm hold brings back the twitch of 2026-12-23 (25 of 93 rides at 50%, 2 as it came), so its card says so. The ranges are guesses. When Finn sends his numbers: multiply them into `AS_IT_FEELS` and the camera's numbers, and turn his saved dials back to 100% once, as `settleLegs` did (saves.js), or he gets them twice.
- Rider strength (Finn, 2026-12-23: "Add things in settings to tune various aspects of rider strength"; `src/strength.js`): Settings › Rider strength has eight sliders, each a share of the rider as he came: Power, Climbing, Torque, Sprint, Stamina, Recovery,
  Hop height, Pumping. At 100% the riding is bit for bit what it was. They live in `state.settings.strength`, and main.js puts them on your bike alone (`b.strength` in physics.js, `AS_IT_CAME` on every other), so sprint pars, dares, other riders, Kai and the parts screen's
  numbers keep the standard rider. Easy pedalling asks for a pace to match the legs. The line over the sliders is measured on the bike you are on. A hop made higher is landed softer to match, or each would knock the wheels out of true. More Torque only tells in too hard a gear. A new number for the legs in physics.js should
  go through `b.strength` if a dial names it. Which dials, and how far they go, are Claude's picks.
- Finn's rider is the standard one (Finn, 2026-12-23, of his own dials: "this is feeling much better", then yes to making them everybody's). Where older entries give speeds, climbs, sprints or hops, this wins. `AS_IT_CAME` (physics.js) is the one place: power 1.5, climbing 1.5, torque 1.6 (1.3, 1.2, 1.4 until 2026-12-29, below), sprint 1.3,
  stamina 0.8, recovery 1.6, hop 1 (0.9 until 2026-12-29, below), pumping 1, each a share of the numbers above it there. The settings' 100% is this rider and a dial multiplies him, so anything that is to make the rider fitter over time multiplies him too. Stock bike on dirt, before and after: flat out seated 24 mph, 27; up 10% for the first 15 s 16, 20; easy pedalling 23, 26, and 13, 16 up 10%.
  Sprint pars and flow laps follow by themselves (pars about 8% quicker on average; golds already won are kept). `RACE_LEGS` goes by him, with the races' top speed on the flat up from 23.5 to 26 mph (27.5 since 2026-12-29), so Kai and the alleycat's riders are as close to the standard rider as they were. Fourteen dares' race times are shorter. The group ride keeps its pace.
  Old saves are turned over once (`settleLegs` in saves.js, `settings.legs`): his own dials become none set, the same ride to the bit; any other dial that was set keeps the legs it gave; one never touched is the standard rider. world.js tries fallen trees and dug jumps with `LAID_WITH`, the rider the maps were laid out with, so nothing placed moved: a new test ride made while the world loads must use it too.
  Stronger again (Finn, 2026-12-29: "we could make the bike rider, just a little bit stronger too, because the bike just feels like super slow compared to everything in the game now. A little more power makes the climbs a little more fun"): power 1.3 to 1.5, climbing 1.2 to 1.5, torque 1.4 to 1.6, most of it felt uphill. Sprint, stamina, handling and `LAID_WITH` are as they were, so nothing placed moves.
  Stock bike on dirt, before and after, held: flat 26.9 mph, 28.2; up 10% 19.4, 22.0; up 15% 16.7, 17.8; up 20% 13.6, 16.6; down 10% 38.0, 38.4. (With the stock parts, `tuneFor(STOCK)`. Up 15% they sit between two gears, so it gains least there; the plain bike of `createBike` with no parts goes 17.7 to 20.6 up it.) Easy pedalling 26 to 27, and 16 to 18.5 up 10%. Whole climbs on Homespoke, ridden by a computer that brakes for bends: 5 to 7% less time (Old Friend 95 s to 89, Fernway 96 to 90).
  Sand and snow give way a little more too (deep snow on the stock bike 21 mph to 22). Seven of The Big Ring's dash dares are 5 to 20 s shorter. The numbers are Claude's pick, not yet felt by Finn.
  "And then starting there and getting even stronger on the bike if you want": that is the legs' branch of the bike's small tree (docs/skill-tree.md), which multiplies this rider: with all of it 27 mph up 10%, 31 on the flat, and those climbs in 80 s. Nothing was added to it.
  The hop (Finn, 2026-12-29: "also make bunny hop a little higher overall. just a touch"): 0.9 to 1 in `AS_IT_CAME`, 11% higher everywhere, a dial or a small-tree skill on top as before. On the flat, held: 23.6 in, now 26.3; with the stick back 29.8, now 33.1; a tap 7.3, now 8.0. `HOP` and `LAID_WITH` stay, so nothing placed moves. How big a touch is Claude's pick, not yet felt by Finn.
  Found by it: a bike an inch or two off the ground from a root met a log as a dead stop, at some speeds, for the old rider too; it is ridden over now (`flying` in physics.js).
- **Leverage** (Finn, 2026-12-29: "the gears just need to have better leverage. Like right now, you can just rip a 42 in the front and a small gear in the back and just kind of go anywhere. Maybe we need to remove the kind of center for those"; small gears to accelerate and climb,
  big ones "for the power", middle ones, "slightly on the big end", for anything). The "center" is read as this: the legs gave all their power from about 40 rpm to 95, so every gear in that wide middle climbed alike.
  Now a big gear turned slowly loses its shove (`LUG`, `lugged` in physics.js; `lug` 0.6 in `LIVELY`): nothing under a ratio of 1.4, all of it by 3.4; nothing from about 80 rpm up, all of it under about 30. `AS_IT_CAME` and every gear's speed once it is turning are as they were. The automatic, the stall rule, the power bar and the parts screen's steepest climb go by it. The maps' own rider has none (`LAID`), so nothing placed moves.
  Stock bike, dirt, one gear, before and after. 0 to 15 mph: 36x20 1.6 s, 1.7; 42x17 2.1, 2.8; 42x15 2.4, 3.6; 42x13 2.8, 5.5; 42x11 3.4, 8.2. Rolling into 10% at 15 mph: 42x11 22 mph, now it bogs to a crawl; 42x13 and easier the same as before. Into 15%: 42x13 still 20.5. Into 20%: 42x13 17.6, now bogs; 42x15 the same. Automatic: 28 mph flat, 22 up 10%, 16.6 up 20%, as before.
  A stalled rider sweeps down to a lower gear than before. One-geared bikes: a ratio of 2 hardly changes; 2.7 is slow up 20% unless you stand; 3 (and the Brakeless fixie's 3.27) will not start up 15% seated. 0.6 is Claude's pick (at 0.45 42x11 climbs 10%), not yet felt by Finn. The dial: `lug`.
- Linked banks, `wide` (Finn, 2026-12-24, of Homespoke's desert: "lots of banked turns with the banking mechanics just absolutely perfectly dialed"): a map's `banks`, or any berm given a `wide`, is a berm `wide` times as high and as broad (Homespoke 1.5), so no steeper, and bermLine reaches as much farther.
  For these alone physics.js does two things more. The bike makes for a line at most 0.3 m (`OUT`) farther up the bank than it is now, where a dirt berm sends it straight for the riding line: coming off the last bank it is on the inside of the next, and it used to lean 22 degrees the wrong way first. And the bank never turns it against its own bend.
  A wide bank also ends where it ends. A dirt berm still answers up to 2.6 m past its end (bermLine), a jerk of the bars on one exit in seven. Taking that away from all berms was tried and put back: rides that came off on the inside went from 3% to 8% on The Big Ring.
  Berms without `wide` ride as before to the last digit: `tools/bermride.mjs` gave the same output on all the maps with berms. `tools/flowline.mjs` rides whole lines as four kinds of rider, and check.mjs rides every line with wide banks (`flow` in tools/slam.mjs).
  Not good: someone who slams the stick half a second late in every bend leaves the line on 5 rides of 12, onto open rock. Finn has not felt any of this.
- Steering in a berm and out of it (Finn, 2026-12-25: "I really like how they hold you in there, but they just aren't super playable otherwise"; "getting out of the berm, it's like hard to turn in the direction that you want to go. Getting in feels pretty natural ... You should be able to steer up and down like
  a little bit while you're in the berm, but it should hold you"). Where older berm entries differ, this wins. In the berm the stick used to change nothing: any stick into the turn rode the same line, and a quarter stick the other way dropped the bike over the top. Now it picks the line: right over rides 0.9 m lower (`LOW`), eased out up to 1.1 m higher (`HIGH`), about
  5 ft of bank between them, held all the while; only past 65% out (`OVER`) does it steer off over the top. A berm takes hold as readily as before, and one that has carried you keeps hold low on the bank too.
  Over the last 0.6 s or so (`LEAVE`) moving the stick by a fifth (`MOVED`) is the rider choosing the way out, and the berm lets go at once (`b.railFree`): pushed over harder near the end the bike used to turn 0 to 4 degrees in 0.6 s, now about 27 at 18 mph, what it does off a berm. The bike also stands up and tips the other way quicker for 0.3 s after (`AFTER`, `b.railQuick`): thrown the other way it has turned 8 degrees after 0.3 s where it had 6.
  The line follows the stick over a third of a second (`CLIMB`) and a berm lets go over a tenth (`LET`, `b.railLet`): all at once, someone late in every bend on Redrock's linked banks had twice the jerks on the bars. Now about as many as before.
  A stick held over all the way and never moved still goes out straight, easing back in over 0.3 s (it was half a second): do not take that away, or slammed berms dive off the inside. Slammed over, berms are got round as often as before or more (Four Winds 95 to 99%). check.mjs guards the line and the way out (`lineBerms`, `leaveBerms` in tools/slam.mjs). All the numbers are Claude's; not felt by Finn.
- Berms grip with speed (Finn, 2026-12-27: "make it the amount that berms grip you somehow proportional to your speed"). Where older berm entries differ, this wins. A berm took over the same share of the turn at any speed: 60% with nothing on the stick, all of it from three quarters over, at 7 mph as at 25.
  Now that share is in proportion to speed (`firm` in physics.js), as it was at 18 mph (`RAIL_V`, 8 m/s), fading in from a walk. With nothing on the stick: about 22% at 7 mph, 45% at 13, 60% at 18, 90% at 27. Slower, the rest of the turn is the rider's own, and steering out takes less stick and is no longer swallowed (`b.railFull`). Faster, half a stick or none does what most of a stick did.
  The 3 g limit, the riding line, letting go for the exit and the feel card's dials are as they were. The rider the maps were laid out with keeps the old even hold, so nothing placed can move. check.mjs guards the proportion (`holdBerms` in tools/slam.mjs).
  Measured on a third of Four Winds' berms: slammed over, all got round from 9 to 25 mph as before; at 7 mph about one in eight now cuts inside, since a stick held right over turns that tight by itself. Must not be broken: the bike is held up the bank at speed. 18 mph as the middle is a guess; not felt by Finn. Slow berms too loose or fast ones too sticky: `RAIL_V` moves all of it at once.
- Livelier (Finn, 2026-12-25: "another pass on tricks and bike handling and speed and stuff overall, still feels a little slow ... better handling would be sweet ... more playable"; `LIVELY` in physics.js).
  Measured first, a computer rider on real trails with the stock bike: it averaged 18 to 21 mph where the bike can do 27, and every bend or lump cost 4 s of getting back from 15 to 20 mph. Turning itself costs next to nothing.
  So the top speeds stay and the way back up to them is short. `burst`: more power on the flat and downhill, free (not from the reserve), for easy pedalling too; gone by a 9% climb, by 27 mph, in a gear spun out, and on
  ground that drags (sand, snow, mud, a flat tyre), so climbs, the right gear and the right tyre still tell. Chatter 0.006 and rock knocks at 0.7. Before and after, dirt:
  | | before | now |
  |---|---|---|
  | seated, 0 to 15 / 20 / 25 mph | 3.7 / 7.8 / 17.3 s | 2.3 / 4.2 / 8.7 s |
  | standing, 0 to 20 / 25 / 28 mph | 5.0 / 8.5 / 12.2 s | 3.7 / 6.5 / 10.0 s |
  | flat out | 26.9 mph | 26.9 mph |
  | up 10% | 19.1 mph | 19.1 mph |
  | trails, on average: Four Winds, Homespoke, Wrenchberg | 18, 21, 20 mph | 19.6, 22.5, 21.2 mph |
  Handling: pressing stand in a leaned-over turn drives out of it (`CARVE`, once a turn); a slide washes out after 0.55 s, not 0.45; a berm that has hold takes a firmer one gently (`RAIL_FIRM`), as at the new speeds the kinks in its line had begun to twitch the bars.
  The rider the maps were laid with (`LAID_WITH`) has none of this, so nothing placed moved (hashed on every map). Rivals in races are 7% quicker off the climbs (`LIVELIER`, riders.js), a guess at as close as before; the timed dares were left, about 5% easier.
  Speed camera: faster, the camera comes 5 ft closer and 2.5 ft lower behind you, the view opens 12 degrees wider and tips a little into turns (`camRush`, main.js; Settings, Speed camera, on by default; from the eyes only a little wider). It never shakes. Draws nothing more.
  Not felt by Finn. Too quick off the corners: `burst`. Camera too much: `camRush`'s 1.5, 0.75 and 12.
- **Coaster brakes, hub gears, droppers and springs** (Finn, 2026-12-28: "Yes, please add all those"; all in physics.js, so every story rides the same; every number a guess, none felt by Finn; the parts are in [parts](parts.md)).
  - **Coaster brake**: the back-brake trigger pushes back on the pedals, so you can't pedal while it is on. It slows you about as a back hand brake does (`COASTER`), hardly less in the wet, and locks into a skid sooner (0.78 of the pull, a hand
    brake 0.9). The heat all goes into one small hub: held 40 s down a 15% hill it is about 45% hot, at full heat it is worth under half, past 60% it steams, and it cools in a minute or two. With no hand brakes on the bike both triggers ask for it.
  - **Dropper**: down when you stand and aren't pedaling, or are in the air; up when you sit. All the way down on a 150 mm one: 3.5% more grip leaned over, 12% more from pumping, softer legs. No button of its own.
  - **Sprung posts and stems**: less `chatter`, the post only while you sit. Chatter is what slows you on rough ground, so they are worth most where it is roughest.
  - `check.mjs`, "Hub gears, coaster brakes", measures all of it.
- **Friction shifting and trailers** (Finn, 2026-12-28: "Yes, please add all those"; guesses, not felt by Finn).
  - **Friction** (`byFeel` in tune.js: any back shifter with no clicks, or run in friction mode): a tap is one cog, as ever. Held 0.32 s the lever runs on, a cog every 0.13 s, so the whole cassette goes by in one push (`SWEEP`, physics.js). Then the thumb
    settles it: for up to a second of pedaling the chain rustles (sound.js) and the bike loses up to 6% (`trim`), less with a fine ratchet. The controller ticks once a cog ("Shifts you can feel", controls.md). Holding does nothing with shifters that click.
  - **A trailer** (towing.js, called by riding.js after the physics, so every story has it): its wheels are dragged along by the back axle, so it cuts corners, comes round late and folds up if you back into it. It adds its weight, takes 16% off a hop, and
    rules out tailwhips and flips.
