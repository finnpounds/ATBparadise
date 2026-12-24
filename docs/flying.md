# Flying

Hang glider, helicopter, paraglider.

- Hang gliders and the helicopter (Finn, 2026-12-20: "maybe even like a helicopter ... a hang glider kind of option would be really, really
  cool"; `src/flight.js` rules, `src/flying.js` drawing and running). A made-up map can give `places.gliders` (launches) and `places.helipad`;
  world.js, after the halts and with no dice, moves each launch to the clear spot within 75 m on the best brink (`brink`: the ground falling
  away over 15, 40 and 150 m; `world.GLIDERS` with `out`, the way off) and the helipad to clear ground by a path (`world.HELIPAD`). Four Winds
  has seven launches (Nordspitz, Ostgrat, Alm, Murmelsee, Fog Ridge, Bald Knob, and a mesa top only the helicopter reaches) and the Hollis
  Heliport south-east of the square. Enter at a launch flies: the bike slung under the keel, you prone, main.js's `flyFrame` instead of riding.
  The glider is a point with an airspeed off the stick (forward 68 km/h, centred 40, back 29), a bank that turns it, sink off a polar
  (`sinkAt`: 1.0 m/s at trim, about 11 to 1; 3.7 flat out) and ridge lift where the real wind blows up a slope (`ridgeLift`, up to 3 m/s,
  gone by 90 m over the ground). It lands wherever it comes down (in water, you are put on the nearest path); it is turned back at the map's
  edge; trees are flown through. Hands off in still air the Nordspitz gives 3.3 km and five minutes, the mesa a 17 s hop. Thermals (Finn,
  2026-12-20: "a few thermals where you can catch an updraft"; `createThermals` in flight.js): six columns round the glider, born on sunny open
  ground (rock and sand best, woods poor, never water), a 2-4.5 m/s core 60-100 m across with a ring of light sink, topping out 70-160 m over
  the launch, 3-6 minutes each, drifting downwind; one starts a short way ahead of the launch. Circling a 3 m/s core at a 26 degree bank climbs
  about 1.2 m/s. `thermalSun`: none before 9:00 or after 18:00, weak under grey or fog, none in rain. Each has a cumulus on top (fog-free,
  drawn within the camera's reach at the size it looks) and a ☁ on the minimap; a vario beeps faster and higher climbing (`sound.vario`).
  The bike rides strapped level under the harness, its pose the wing's (it used to dangle a metre lower, half banked). First flight 3 caps,
  landing within 25 m of the helipad 3 (`state.glides`, the map's save). Enter at the helipad lists the launches (a card and a jump) and, first, Fly it yourself
  (Finn, 2026-12-21: "fly the helicopter in very basic terms"; `HELI`, `createHeli`, `stepHeli` in flight.js, an arcade machine):
  the stick forward or back asks for a speed along the nose (162 km/h flat out), left and right turn it, R2 or Space climbs and L2 or
  Shift comes down, let go and it hovers; it sits on its skids on the ground and never crashes; the bike rides on a carrier outboard of
  the right skid. Set down, stopped, on dry land, the action button gets you out with the bike beside it (2 caps the first time); it
  stays parked there (🚁, `flying.parked()`, Enter by it flies again) until you are 700 m off, then it is back on the pad. (It had no rotor
  sound until 2026-12-24.) The glider was drawn banked out of its turns (Finn, 2026-12-21): a right bank now dips the right wing (`rotation.z = bank`),
  and touching down on land puts you on the bike at once at the glider's ground speed along its nose (`g.gx`, `g.gz`; about 40 km/h),
  set through the bike's state (`vx`, `vz`), not physics.js. On a chairlift the rider sits 7 cm higher and back against the rest
  (they sat in the cushion), and sits down and gets up over about half a second (`liftSeat` in activities.js, `meDo.sitK` in `poseMe`). 🪂 and 🚁 on the maps. No sound of its own, no first-person view, not felt by Finn yet.
- Fixing the helicopter (Finn, 2026-12-22: "I love using the helicopter, but you should have to fix it or explore some percentage of the island before being able to fix it and use it"; `src/helifix.js`): story games only, Explore is as it was.
  On the four islands with a helipad it stands grounded, cowl off, till a third of the island's land has cleared on the full map (`fog.share()`; a fifth on The Big Ring, four times the size), then it is mended there (no tool to buy, 6 caps) and flies for good
  (`state.glides.fixed`), up to stopped lifts too, which Finn likes. The prompt at the pad and the mission book say how far along you are; a card says once when it can be mended. An island you had been to before the rule came in keeps it flying (`settle`: rides up to a launch were never kept in the save, so it can't be told who had used it; Finn, 2026-12-23, back on Wrenchberg: "I can't use the heli anymore"). No repair needs it. The shares are Claude's; not felt by Finn.
  Sending it home (Finn, the same day: "if you want to leave the helicopter behind, there should be an option where it flies back to the helipad"): the card by a parked helicopter, on the bike or on foot, in story games and Explore, has Fly it
  and Send it back; the pad's own card can call it in. `flyHome` in flight.js flies it over whatever lies between and down onto its pad (`homing` in flying.js), on the maps as it goes. Left alone, it still goes back once you are 700 m off.
- Diving and swooping (Finn, 2026-12-23: "You should be able to dive and swoop back up in the flying modes"; flight.js). Where the glider, helicopter and paraglider entries differ, this wins. On the two wings speed and height are one store of energy (`g.path`, the slope it flies along): stick
  half forward is the old fast glide, right forward a dive, back a swoop up, or let go and it comes up more gently by itself; banked, a swoop carves round. Never as high as the dive began: check.mjs fails if pumping it beats gliding. Hang glider: a 4 s dive drops 155 ft to 65 mph and a swoop gives back 105 ft (65 let go); paraglider 90 ft
  to 48 mph, 50 ft back; back low down is still the soft landing. The helicopter keeps its simple controls: forward and down together dives (137 mph), back and up together at speed swoops. It never crashes; a wing flown into the ground lands and loses speed. Hands off, thermals, ridge lift and where the paraglider
  opens are as they were. The camera and the nose follow the path. Drag in a dive is kinder than real air, on purpose. Flown headless; not felt by Finn.
- Taking off and landing by hang glider (Finn, 2026-12-24, for the story: "an upgrade in ... all the playability and the animations"; "getting each thing right the first time"). Looks only; how it flies is as it was. You pick the wing up, run about 25 ft over the ramp (2.7 s), each step planted where the ground is,
  run on in the air for a stride, trail, and swing back to lie flat, one hand and then the other going down to the bar. The wing is drawn from where the run left it and eased onto the flight over `CATCH`. In turns your weight goes to that side, in a dive you pull in, in a swoop you push out. Coming in you get
  upright, push the bar out and settle onto the saddle as the wheels touch; let go, the wing sails up over the camera and lies behind you till you have ridden off. The camera comes down to the chase camera's own place, so there is no cut. You wear your own kit and hold your own can. The wing at a launch is the one you take: gone
  while you fly, back once you are 1,600 ft off. check.mjs tries every launch with three heights of rider: feet stay put, nothing jumps. Draw calls and triangles are about as before (headless count). Not felt by Finn, nor timed on a real GPU.
- Folding the hang glider in the air (Finn, 2026-12-24: "You should be able to hang glide from the balloon at any point. And ... just for fun, like cancel the hang glide at any point and then pop the glider back up"; freefall.js, flying.js). Circle, Space or the on-screen Fold / open button folds the wing onto your
  back in any hang glider flight, and pops it open again, as often as you like. Folded, you fall belly down with the bike on longer lines: forward goes head first (to about 160 mph), back spreads you out and slows you, left and right turn you. The body can slide you along but never holds you up, and opening keeps 80% of your
  speed (24 m/s at most), so folding never gains on gliding; check.mjs tries it. Claude's own idea, not Finn's words: it opens by itself in time, 50 to 165 ft up by how fast you fall, and lands as softly as ever; a stick still held forward is ignored then until let go. Too low to be caught (under about 55 ft) it won't fold,
  and says so. For anything you can leap from: `flying.jump({ x, y, z, heading, vx, vy, vz, name })`, feet at x, y, z, its own speed in vx, vy, vz: you leap, fall about a second, the wing opens by itself, and it is a flight like any other; the bike swings from wherever it was drawn onto its lines. False if already flying.
  Must not be broken: every change of pose goes through `settle` or `spring`, so that folding and opening in quick succession never jerks the body or the camera. No draw calls added: the wing's own two meshes are bent. The fall speeds but the 120 mph belly-down one, and the sounds, are guesses. Seen headless only; not felt or heard by Finn, nor timed on a real GPU.
- Calling the helicopter (Finn, 2026-12-24: "Once you unlock the helicopter in any kind of mission, you should be able to call it on your cell phone and have it come to you, and you can come ride it. Like if you get somewhat stuck
  in a part of the map you don't want to go to ... you could fly out, and then you could send it away"; `src/helicall.js` the rules, `src/heliMesh.js` the looks, `homing` in flying.js the running). Phone (bag on foot, pause menu riding), Call the helicopter: free.
  In a story game it comes once one island's has been mended (`state.heliCall`, the rider's save), on every island, those with no pad too; an island whose own is still grounded keeps its rule until that one is mended. Explore: always, everywhere.
  `landing` picks the spot, no dice: dry, 5.6 m clear of trunks and walls, near enough level, easy to walk to, 11 m or more off you; less fussy only if there is none. It comes from its pad or wherever it is parked; from over 850 m it starts already in the air that far out; with no pad it comes in off the
  sea and leaves the same way (`edgeFrom`). It is with you in 20 to 55 s, and the time it says is that flight flown ahead (`eta`). Move on and it follows; stand on its spot and it waits 7 m up. Sent away by its own card or the phone; left, it goes once you and your bike are 700 m off.
  You get your phone out, dial and put it to your ear on foot (`calling` in bodywork.js; the messenger's call too). Redrawn: a see-through bubble with you at the stick, blades that blur, dust or spray under it (`createWash`), a tilt to the lie of the ground, 7 draw calls where there were about 25.
  It has a rotor sound now (`rotorLoop`, `sound.rotor`): a soft low beat, about -48 dBFS close by, no hiss. Trees are still flown through. The numbers are Claude's; seen headless, not felt or heard by Finn.
- The paraglider (Finn, 2026-12-21: "jump off something and paraglide, or like set up the paraglider ... maybe it has something to do with wind ... it could just like
  pop up and then just catch and go ... buttons for like land on bike versus land on foot"). Everyone has one from the start, on every map: 🪂 on the hotbar and in the bag. R2, F or a
  click opens it: on the ground you run a few steps as the wing comes up, off an edge or a jump it catches at once. It is tried first by flying it (`tryPara`: five
  headings within 30 degrees, hands off): under five seconds in the air (`FLIES`) it says no and why, and the chip says when it would go. Still air wants about a 10% slope falling away ahead, a
  5 m/s headwind 8% and a bigger kick up. 37 km/h and 9 to 1 hands off; stick forward faster, back the brakes (a soft landing low down), left and right turn; the hang glider's ridge
  lift and thermals. △ or E lands on your feet, ◯ or B on the bike, which comes under you there and then, so you see which it will be; swap as often as you like. Landed on the bike it rolls on at the
  ground speed; on foot you run it out, and the bike stays where you left it. Riding, the action button (d-pad left/right, Enter) in the air off a jump opens it with the bike
  under you, if there are five seconds of air; not in a race. First flight 3 caps, then none; the longest is kept (`state.glides.para`, `paraFar`), and it counts as the day's glide. Nothing placed moved.
  Looks like flying but is `mode.kind === 'foot'` with `mode.para` set, so the parked bike, map, riders, sips and smokes go on as on foot; `footWorld` picks nothing up while it is out.
  The fallen wing folds ahead of you, not behind (the camera came in through it). Seen headless with keys and touch; not felt by Finn: how fast it turns, how fussy it is about slopes, the camera.
