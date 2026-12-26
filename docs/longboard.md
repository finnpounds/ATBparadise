# Downhill longboarding

Kingpin Pass: one paved hill, a board with its own physics, slides. A first try, on a page of its own (`?board`, or "Kingpin Pass" on the start menu).

- What Finn asked for (2026-12-26): "just like prototype me a downhill longboarding mini game"; "I used to be sponsored and dedicated years of myself to
  this, it kinda makes sense for something in a game about all my hobbies"; "nice handling dynamics that let you express the satisfying sensations of
  the activity with intuitive controls"; "180's, glove down and hands up slides"; "checks and 180's". He is the judge of the feel: every feel number
  below is a guess he has not ridden yet, unless it says where it is from.
- Finn's board (2026-12-26): "regular, probably 27\" wheelbase, 165 trucks, split angle but likely 46/46 split, maybe have 44 calibers and paris 50's
  and stuff like that, probably no serious board customization yet". So: regular, 0.686 m wheelbase, 165 mm hangers, 46/46, and the menu turns each
  truck's angle (front 30 to 52, rear 20 to 52). Goofy is in the menu.
- Wanted next, not built (Finn, 2026-12-26): "having a comet cruiser and being able to ollie and stuff would be super chill"; "maybe a little park board
  and skate 3 esque controls for some bits"; "maybe another map with skateparks and hills ... but it's also the full functionality of the best day
  ever game" (that island is another piece of work). The right stick's flick up and down is kept free for ollies: slides use only its left and right.
- **The bike is not touched.** `src/board.js` shares nothing with physics.js, tune.js or world.js, and the page loads none of them. Must stay so.
- The page: `index.html` loads `src/boarding.js` in place of the game when the address has `?board`, so no island is loaded (it does load the rider's drawing code, about 60 files). Its settings are in `localStorage['altbike.board']` (with `?test`, a key of its own). The rider is the game's own, dressed from
  `altbike.rider` (read, never written), in a Pro-Tec.
- The hill (`src/boardhill.js`): a list of stretches, each a length, a turn in degrees and a grade. 1.17 miles line to line, 556 ft down, a mean of 9%,
  the steepest 12%; 23 ft of road with a 20 inch shoulder, then grass; hay bales outside every bend. Four hairpins and a long right; legs come no nearer
  than 94 ft. Gates: the top, and a run-up to each named bend over 60 degrees (L1 R1, or the menu). △ starts the same gate again at once.
- The board (`src/board.js`): a deck on two trucks. Tipping the deck steers both axles (tan steer = tan pivot angle x sin lean: Várszegi and Takács's
  paper on the skateboard). Each axle's wheels push only along the axle, by slip angle: up to a peak, then falling to the sliding figure over `ease`.
  The front lets go 6% later than the rear would (`SOFT`), so a carve pushes wide before it spins. The left stick asks for a side force in g, the same
  at any speed: quick when slow, calm when fast.
- Speed is the hill's. Drag areas (guesses between a skier upright in a wind tunnel at 0.41 m2 and the 91 mph record needing under 0.2): tuck 0.24,
  stood 0.62, glove down 0.40; rolling 0.013; 84 kg. Top speed measured, tucked / stood: 5% 33 / 20 mph, 8% 44 / 27, 10% 50 / 31, 12% 55 / 34.
  Pushes only under 15 mph.
- Sliding: the right stick is the rider's hips. It twists the board toward an angle (right over is 112 degrees, past square), with a small unweight as
  it goes; easing it home brings the board back. Past square and let go, it comes round to 180 and you ride switch (the lean then works the same way
  on screen). A slide under 1.3 s and 65 degrees is a check. R2 held in a slide puts the gloves down: more drag, far harder to fall. Toeside twists 16%
  less and reaches 8% less far (guess).
- Staying on: the body expects the push it had a moment ago. Wheels that hook up faster than the body follows throw you over the top (a highside);
  the measure is `b.off` against `stays`. Easing the stick home, gloves down, or soft wheels keep you on. Dumping the stick on race wheels at 47 mph
  stood up puts you down; the same on freeride wheels does not. Nothing is rolled on dice.
- Wheels, guesses fitted to what shops say (round lip and stone ground lets go early and smoothly; square lip grips and snaps): freeride grip 0.80,
  sliding 0.50, peak 8 degrees, ease 2.4; race 1.02, 0.70, 5.5, 0.9. A held stand-up slide from 34 mph for 1.2 s: freeride 64 ft and 14 mph off,
  race 59 ft and 22 mph off; a check 39 ft and 4 mph.
- Speed wobble: an oscillator at 3.4 Hz that feeds itself past a speed: 34 mph stood up on 46 degree rear trucks, 1.75 times that tucked (weight
  forward), sooner with a foot down or switch, later with a lower rear truck (by the root of the tangents; the size is a guess). Stood on a 16% hill it
  shows at 35 mph and has you off at 40; tucking cures it. The same every time.
- Foot brake (L2): 0.27 g, stops from 16 mph in 31 ft. Grass throws you over 8 mph. Falls are light: a slide on the gloves, up again in two seconds.
- Controls: left stick lean, R2 tuck (gloves in a slide), L2 foot, right stick left and right slide, ✕ push, △ again, L1 R1 gate, Options menu,
  d-pad the feel dials while riding (grip, sliding grip, how it comes back, how easily you stay on, quickness, wobble speed, drag; "Copy my settings
  as text" for sending them). Keys: A D, W, S, J L (Shift for right over), Space. Touch zones exist, untried on a phone.
- Seen and heard: thane lines in the wheels' colour, a chase camera that follows the way you travel, wider and shakier with speed; `boardsound.js`
  makes roll, wind, the slide's howl by slip, puck and shoe scrape from noise. About -46 dBFS at 17 mph, -42 at 30: measured, never heard. Rumble
  for the break, the slide, the hook-up and the wobbles: the calls are made, never felt.
- The check: `node tools/boardcheck.mjs` (check.mjs runs it) rides all of the above and a computer rider down the whole hill on both wheels without
  falling (freeride 2:28, race 2:21). In a browser: `?board&test`, `window.boarding.advance(seconds, { lean, tuck, slide, brake, push })`,
  `?board&demo` to watch the computer ride.
- Frame time on Finn's M3, 2026-12-26, on battery, 2048x1536, frames stepped by hand in the Claude app's browser: 3.4 ms at the top, 3.7 on the way to
  Righty at 34 mph, 2.7 by the harbour; 200 to 370 draw calls, 70,000 to 172,000 triangles. The bike game's islands are 9 to 13 ms.
- Not felt by Finn, so open: every number above; whether stick-right is the right way round for a slide; whether easing home is too strict or too kind;
  the poses (the heelside glove hand does not clearly reach the road); sound.
- Later ideas: a Comet cruiser, ollies and a park board with flick controls; more hills and a skate island; racing a ghost of your best run; rain; cones
  to slalom; standies judged by angle and length; other riders; wearing wheels down to cores; shops and boards as things you own.
