# Downhill longboarding

Kingpin Pass and Easy Street: one paved hill and one flat street, three boards with their own physics, slides and ollies. A first try, on a page of its own (`?board`, or "Kingpin Pass" on the start menu).

- What Finn asked for (2026-12-26): "just like prototype me a downhill longboarding mini game"; "I used to be sponsored and dedicated years of myself to
  this, it kinda makes sense for something in a game about all my hobbies"; "nice handling dynamics that let you express the satisfying sensations of
  the activity with intuitive controls"; "180's, glove down and hands up slides"; "checks and 180's". He is the judge of the feel: every feel number
  below is a guess he has not ridden yet, unless it says where it is from.
- Finn's board (2026-12-26): "regular, probably 27\" wheelbase, 165 trucks, split angle but likely 46/46 split, maybe have 44 calibers and paris 50's
  and stuff like that, probably no serious board customization yet". So: regular, 0.686 m wheelbase, 165 mm hangers, 46/46, and the menu turns each
  truck's angle (front 30 to 52, rear 20 to 52). Goofy is in the menu.
- Three boards (Finn, 2026-12-26: "having a comet cruiser and being able to ollie and stuff would be super chill"; "maybe a little park board and skate 3
  esque controls for some bits"), picked in the menu, each `BOARD` with some numbers changed (`BOARDS` in board.js):
  the downhill topmount above; the Comet Cruiser (Comet's page: 33 inches, a wheelbase "six inches longer than common boards", split-angle wedges, a
  kicktail for kick-turns on which ollies and kickflips "have been done"; here 20 inch wheelbase, 50/35, soft 65 mm wheels); a park board (the common 32
  inch popsicle, 14.25 inch wheelbase, 54 mm 99a wheels: least grip, most rolling drag). How each rides is a guess. Stood up on 16% the wobbles show at
  30 mph on the park board, 36 on the cruiser, and never on the downhill board (25, 29 and 35 until Finn rode it: see "Finn's second ride").
- Leaving the ground (`lift` in board.js): the right stick pulled back is a crouch, flicked forward from there is the pop; how far back is how high.
  Flicked off to one side the board flips (toward your heels a kickflip, toward your toes a heelflip); pulled back to one side first, it is a shove-it
  (the board lands tail first, and is drawn so); both together is both. The left stick in the air turns you and the board: half a turn lands switch.
  Keys: K held and let go, with J or L to flip, with Shift to shove. Slides keep the stick's left and right: they are off while it is back or you are up.
  A full pop lifts the wheels 31 inches on the park board and 20 on the cruiser (20 and 12 until Finn, 2026-12-27: "ollies should be higher on all boards too"; guesses: a simulated best ollie on a popsicle is 0.88 m and a longboard
  31% less, Heinen and others, Sports Engineering 2023; an everyday one is far under that). The downhill board has no tail and does not pop.
  A flip takes 0.40 s and a shove-it 0.36: down before it is round and you are off (`flip`), so a flip needs height; since the ollies were raised even a pop with no crouch in it brings one round.
  Landing is the wheels' business: come down across the way you are going and they bite or slide by the same law as any slide.
- Easy Street (`makeStreet` in boardhill.js; "Where" in the menu, which reloads the page): 350 m of straight at 2.5% with things on it, each a box
  along the road in `STREET_THINGS`: cones (they go over, no fall), a 5 inch parking block, a 6 inch manual pad, a 12 inch ledge, two pads with a gap,
  an 18 inch box, a step of two. Rolling into an edge higher than 1.4 inches is a fall (`kerb`); rolling off an end is a drop; over 5 ft down is a slam.
  The cruiser just makes the ledge and cannot make the box. L1 R1 start a push away from each.
- For the park board to come (Finn, 2026-12-26: "rails should work for everything"): grinds must use the game's one set of rails (`src/grind*.js`), not
  rails of the board's own. Not built: grinds, manuals, nollies, transitions. The skate island (another piece of work) brings parks: its ground will
  come from `createParks(data).at(x, z, land)`, and the board today reads only a road (`hill.at`, `hill.find`) and boxes on it.
- **The bike is not touched.** `src/board.js` shares nothing with physics.js, tune.js or world.js, and the page loads none of them. Must stay so.
- The page: `index.html` loads `src/boarding.js` in place of the game when the address has `?board`, so no island is loaded (it does load the rider's drawing code, about 60 files). Its settings are in `localStorage['altbike.board']` (with `?test`, a key of its own). The rider is the game's own, dressed from
  `altbike.rider` (read, never written), in a Pro-Tec.
- The hill (`src/boardhill.js`): a list of stretches, each a length, a turn in degrees and a grade. 1.17 miles line to line, 730 ft down, a mean of 11.8%,
  the steepest 16% (a third steeper since 2026-12-26, the line from above unchanged; it was 556 ft and 9%); 20 ft of road (23 ft until 2026-12-27) with a 20 inch shoulder, then grass; hay bales outside every bend. Four hairpins and a long right; legs come no nearer
  than 94 ft. Gates: the top, and a run-up to each named bend over 60 degrees (L1 R1, or the menu). △ starts the same gate again at once.
- The board (`src/board.js`): a deck on two trucks. Tipping the deck steers both axles (tan steer = tan pivot angle x sin lean: Várszegi and Takács's
  paper on the skateboard). Each axle's wheels push only along the axle, by slip angle: up to a peak, then falling to the sliding figure over `ease`.
  The front lets go 6% later than the rear would (`SOFT`), so a carve pushes wide before it spins. The left stick asks for a side force in g, the same
  at any speed: quick when slow, calm when fast. Right over it asks for nine tenths of what the wheels hold up to 10 mph, easing to 0.55 from 40 mph (`hold`), and the deck gets there with a speed of its own (`TURN`): see "The ride itself".
- Speed is the hill's. Drag areas (guesses between a skier upright in a wind tunnel at 0.41 m2 and the 91 mph record needing under 0.2): tuck 0.19,
  stood 0.56, glove down 0.38; rolling 0.010; 84 kg. Top speed measured, tucked / stood: 5% 38 / 22 mph, 8% 50 / 29, 10% 57 / 33, 12% 63 / 37.
  Pushes only under 17 mph, 1.5 m/s each, 18 mph on the flat. (Before Finn's second ride: 0.24, 0.62, 0.013, and 12% gave 55 / 34.)
- Finn's first verdict, 2026-12-26, after riding the first build: "totally on the right track with mechanics, refine more"; furthest from real was
  "sliding overall, make 180's a little easier, hills steeper, more grip on the wheels". What was changed for it is in the next four entries; the
  numbers before it were freeride 0.80 g and race 1.02 g, a stick whose angle was linear to 112 degrees, and a 180 only if the deck was past square.
- Sliding: the right stick is the rider's hips. It twists the board toward an angle, with a small unweight as it goes. The stick is not the angle: its
  first half is most of the way round (`far`), right over is 96 degrees, so a slide is held with the stick well over and trimmed at its end. Easing it
  home brings the board back. A 180: flick the stick right over (past nine tenths) and let go at once, or let go with the deck past square, and you
  drive it all the way round and ride switch (the lean then works the same way on screen). A slide under 1.3 s and 65 degrees is a check. R2 held in a
  slide puts the gloves down: more drag, far harder to fall. Toeside twists 16% less and reaches 8% less far (guess).
- Staying on: the body expects the push it had a moment ago. Wheels that hook up faster than the body follows throw you over the top (a highside);
  the measure is `b.off` against `stays` (0.38 standing). Eased home, you are with the board until it is straight (`b.with`); only stick let go
  faster than 2.2 a second counts as dumped. Gloves down or soft wheels keep you on too. Dumping the stick from four fifths on race wheels at 47 mph
  stood up is one and a half times as rough as easing it home, and since Finn's dials (third ride) you ride it out; with staying on at 70% it puts you down. Nothing is rolled on dice.
- Wheels, guesses fitted to what shops say (round lip and stone ground lets go early and smoothly; square lip grips and snaps): freeride grip 1.29,
  sliding 0.73, peak 8 degrees, ease 2.4; race 1.60, 0.99, 5.5, 0.9; cruiser 1.20, 0.78; park 0.87, 0.52 (each 1.4 and 1.3 times what it was before Finn's dials, third ride). Four fifths of the lean stick carves at 0.82 g and 1.03 g. A held stand-up slide
  from 34 mph for 1.2 s: freeride 53 ft and 20 mph off, race 45 ft and 30 mph off; a check 34 ft and 6 mph.
- The feet (Finn, 2026-12-26: "bug with the longboarders foot being off the board"): a foot in the stance table is its ankle, and the rig draws the
  shoe's sole 5 cm under that with the toe out the way the knee points. So `poseAll` stands every ankle 5 cm over the deck and 4.5 cm back toward the
  heel rail when the shoe lies across the board; before, soles were in the deck and toes over the rail, and the tuck's back foot went down through it
  (it is now up on its toes). Body form (Finn, 2026-12-26: "watch byron essert youtube videos for form"): one video was watched frame by frame that day, "Blood Orange: Byron
  Essert Raw Run" on YouTube (seen from a car behind, so mostly his back), and the stances in `POSE` set by eye against it. What it shows and what is now drawn:
  the tuck from behind is a narrow column, chest flat, both gloves together on the small of the back (it was already so); standing, even fast, the arms
  hang by the hips, and air-braking they are spread wide across the road (they were held up over the head); a stood-up heelside slide (3:51) is the whole
  body a plank leant back up the hill on near-straight legs, back arm thrown up and behind, front arm out toward where he is going, upright again as it
  hooks up (it was a crouch with both hands forward); a stood-up toeside slide (5:22) leans over the toes on near-straight legs, head leading, arms hanging
  low; a hand-down slide (2:05) is sat almost on the board with the other arm up over the head. Not taken from it: which rail that hand-down slide was on
  (not clear from behind, drawn on the heelside one), the toeside hand-down slide (none in it), and a low stood-up drift with both arms out wide (1:11),
  which the game has no stance for. Only this one video; his others, and any view from the front or side, are still to look at.
- Speed wobble: an oscillator at 3.4 Hz that feeds itself past a speed: 72 mph stood up on 46 degree rear trucks (34 at first, 54 after Finn's second ride, then his dial of 135%), twice that tucked (weight
  forward), sooner with a foot down or switch, later with a lower rear truck (by the root of the tangents; the size is a guess). Stood on a 16% hill the
  downhill board now never gets there (43 mph is all standing gives); the park board shows it at 38 mph and is not thrown; the cruiser never gets there; tucking cures it. The same every time.
- Foot brake (□ since 2026-12-27, was L2): 0.27 g, stops from 16 mph in 31 ft. Grass throws you over 8 mph. Falls are light: a slide on the gloves, up again in two seconds.
- Controls: left stick lean, L2 tuck (gloves in a slide), R2 slide by its travel, □ foot, right stick left and right slide, ✕ push, △ again, L1 R1 gate, L3 a sip or a drag (V, N; drinks-smokes.md), Options menu,
  d-pad the feel dials while riding (grip, sliding grip, how it comes back, how easily you stay on, quickness, wobble speed, drag; "Copy my settings
  as text" for sending them). Keys: A D, W, S, J L (Shift for right over), Space. Touch zones exist, untried on a phone.
- Seen and heard: thane lines in the wheels' colour, a chase camera that follows the way you travel, wider and shakier with speed; `boardsound.js`
  makes roll, wind, the slide's howl by slip, puck and shoe scrape from noise. About -46 dBFS at 17 mph, -42 at 30: measured, never heard. Rumble
  for the break, the slide, the hook-up and the wobbles: the calls are made, never felt.
- The check: `node tools/boardcheck.mjs` (check.mjs runs it) rides all of the above and a computer rider down the whole hill on both wheels without
  falling (freeride 2:06, race 1:57, 54 mph at the fastest; it slides a touch short of square, and allows for the time the lean takes or it weaves). In a browser: `?board&test`, `window.boarding.advance(seconds, { lean, tuck, slide, brake, push })`,
  `?board&demo` to watch the computer ride.
- Frame time on Finn's M3, 2026-12-26, on battery, 2048x1536, frames stepped by hand in the Claude app's browser: 3.4 ms at the top, 3.7 on the way to
  Righty at 34 mph, 2.7 by the harbour; 200 to 370 draw calls, 70,000 to 172,000 triangles. The bike game's islands are 9 to 13 ms.
- **Boards on open ground, and in the game (2026-12-26).** Asked for by the coordinator while Finn looked at the stances; Finn's own words for it are
  "maybe another map with skateparks and hills", "being able to ollie and stuff would be super chill" and "rails should work for everything".
  - `boardground.js` `makeGround(world)` gives board.js a hill with `free: true`: no road, only `world.height`. The pull is the ground's true slope,
    and how hard the ground pushes back (`load`) goes up in the bottom of a transition and down over a crest, which is all a bowl needs: let go from
    3 ft up one wall of a half pipe the board comes 31 inches up the other. Wheels leave the ground where it falls away faster than they can follow
    (a lip, a drop, a coping) and come down by the same hardness rule as an ollie, measured square to the slope, so a landing on a bank is soft.
    A step steeper than about 65 degrees in the next 4 cm is a kerb: it stops a slow board and throws a fast one. Off the pavement at speed you fall.
  - Rails are the game's own (`world.GRINDS`, through railslide.js). An ollie that comes down within 2.5 ft of one is on it, with no steering asked.
    Board along the rail is a 50-50, turned more than about 37 degrees in the air it is a boardslide; ✕ or an ollie pops off.
  - `skating.js` puts it in the main game the way ski.js puts skis there. On an island with skateparks (`world.PARKS`: Dropout), stopped on pavement,
    the action button offers the board you last rode; the menu there has all three. Left stick leans, right stick slides and (back, then forward)
    ollies, L2 tucks, R2 slides, □ drags a foot, ✕ pushes. The same button gets you off. Which board, and counts of tricks, slides and grinds, are `skate` in the rider's save.
  - Guesses, none felt: the 2.5 ft rail catch, the kerb steepness, how much ground must fall away before the wheels leave it (more at speed, or a
    50 mph road with a kink in it throws you), the slam at 5.6 m/s square to the ground. Rolling straight off a coping at more than about 9 mph
    is a slam about one time in five; a real skater drops in or ollies in.
  - **Bowls, later the same day** (the coordinator's ask, from the rough spots first reported; Finn asleep, none of it felt):
    - Pumping. Standing up (L2 let go, or the right stick let forward from a crouch) while the ground presses you into a curve turns into speed, crouching
      there takes it away, and over a crest it is the other way round: `PUMP` (0.8) of the work of lifting your middle 35 cm against the extra load.
      In a 2.4 m half pipe from 8 mph: 8.8 mph after four passes pumped, 4.5 after three stood still. Both numbers are guesses.
    - Off the top of a wall steeper than about 42 degrees (`WALL`) you go up, not out: the speed that would carry you over the deck goes into
      height and you come down a foot inside the lip (`wallAir`). On real vert the ramp does that; on Dropout's 50 degree walls it is help, the kind
      Skate gives. What runs along the lip is kept. You come down going backwards unless you turn the board in the air.
    - A landing keeps what you had along the ground, so coming down on a wall you roll away down it (before, all the fall was thrown away).
    - Under 16 mph (`ROLL_IN`) a coping is rolled in over, not flown off; a sheer drop is still a drop. Rolling into every park from all sides
      at 9 mph, slams went from 38 in 188 to 9.
    - A park's concrete has 0.45 of a street's rolling drag (`SMOOTH`, guess). In the air nothing under you pulls or grips.
    - Wheels that let go by themselves (on a wall, a bad landing) are no longer named and paid as a slide: the slide stick has to have been in it (`meant`).
    - Seen in the game: rolled into Halfway Bowl at 6 mph, pumped once, 33 inches over the far deck, back in and away at 13 mph.
    - On a board the chase camera keeps 2.6 m over its own ground (1 m on the bike, unchanged: `clear` in riding.js `chase`), so it sees over a lip into the bowl.
  - Not built: manuals, the tops of ledges as ground, friends seeing your board, awards for board tricks, the frame cost on Finn's Mac.
  - Checked: `tools/boardcheck.mjs` (half pipe, lip, kerb, bank, grass, rail both ways) and `check.mjs` on any map with parks (a board holds the
    first paved road for half a minute with its wheels down; a park board ollies on to at least 70% of the parks' rails and ledges: 15 of 15 on Dropout).
- **Finn's second ride (2026-12-26):** "longboarding needs a touch more work. more research on longboard mechanics. it feels too slow, unstable at speed,
  the character leans too much out of tuck, the foot position after pushing is still broken". He did not say which board or place; all of this is in
  board.js and boardlook.js, so it holds on the pass and on Dropout, for all three boards.
  - The foot, at the root. The first fix (ankles over the deck) was to where the feet stand; the push itself was never looked at frame by frame. Its
    sweep ended beside the board at road height and the next frame the foot was on the deck: a jump of 10 to 22 inches in one frame, and 14 more
    forward when the button was held. Now the foot steps off to the road beside the front foot, sweeps, swings up and back on to where it stands, or
    straight on to the next push if ✕ is still down (`chain`); and whatever a push leaves it doing, it is eased home over a sixth of a second. The
    biggest move in a frame is 5 inches, measured on all three boards on the pass and on Dropout (`skating.posed()`). Stood up, the back foot now
    lies square across the deck, not turned toward the tail.
  - Faster: the numbers above. The page's camera comes lower and closer at speed and its view opens to 85 degrees (78 before).
  - Steady: what was read says a wobble starts with weight too far back and a loose or steep rear truck, which is a beginner's fall, not his. So the
    downhill board's speed is out of reach on this hill, and the other two boards keep theirs, a little higher. Past 20 mph the middle of the lean
    stick asks for less (`CALM`: by 50 mph four fifths of the stick gives about 0.1 g less than it does slow) and the deck follows a third slower.
  - Lean: stood up, the body leans a little over half as far as in a tuck for the same turn, and it comes on over a fifth of a second.
  - Read for it: Guinness and Red Bull on the record runs (89 to 91 mph and more in a tuck), Motion Boardshop and Vandem on wobbles and race set-ups.
    Nobody publishes a rolling drag figure for urethane; 0.010 is still a guess.
  - Guesses, unfelt: all of it. Open: whether "too slow" was the board, the hill (Kingpin Pass is a mean 11.8%) or the sense of speed.
- **Finn's third ride (2026-12-27).** "My longboard feel (Comet Cruiser, Cruiser wheels, regular, trucks 46/40): Wheel grip 140%, Slide bite 130%,
  Bring-back 130%, Staying on 145%, Lean quickness 60%, Truck stability 135%. The rest at 100%. too snappy in turns, weird body position of the rider.
  https://lifesarisk.itch.io/justdownhill look to this for inspiration"; and "ollies should be higher on all boards too".
  - His dials are the standard, on every board and wheel (he rode only the cruiser; the rest is a guess that they share it): the numbers above are
    already multiplied. A feel saved before then is divided by the same once (`SETTLED`, `settled` in boarding.js), so his come out at 100%.
    Grip was at the top of its dial, so he may want more still. The trucks in the menu (his 46/40) only ever turned the downhill board's: the cruiser is 50/35 whatever they say. Not changed.
  - Snappy: the deck used to set off toward the stick at its fastest at once, so turning quickness down made a turn slower and no less sudden.
    Now the lean has a speed (a spring damped not to overshoot, `TURN` 7.5 a second then, 9 since "The ride itself"; less in a tuck and at speed), the first of the stick asks for less
    (`MID` 0.45, was 0.55; 0.7 since "The ride itself") and right over asked for 1.1 of the grip, not 1.25 (that was a 1.5 g turn, round in ten feet at 15 mph, once grip went up).
    Measured, half stick on the cruiser at 15 mph, as he rode it against now: a tenth of the turn in 0.05 s / 0.11 s, half in 0.19 / 0.29, nine tenths
    in 0.46 / 0.58; the fastest it builds 1.5 g a second / 0.9. Right over: 4.5 / 3.1. `TURN` 6.5 is gentler still, but the computer rider then runs off the hill: its steering wants work first.
  - The body: standing was straight legs and stiff arms, the same in a carve as rolling. Now knees bent and chest opened toward the nose; a carve
    has its own body each way, mixed in by the sideways push (`carveToe`, `carveHeel`; down into the knees and in over the toes, or sat back with the arms forward); stood up at speed
    is lower with the arms a little out, not bolt upright with both straight out; in a tuck the hands are behind the back; stand-up slides have bent knees.
  - Just Downhill cannot be played from here (a paid Windows download). Looked at: its four screenshots and its 46 second trailer, frame by frame. Taken from
    it: the lean of a carve builds over most of a second, the whole body goes over with the arms spread, a tuck has the chest on the front thigh and
    the hands behind. Nothing of its art, names or numbers is used.
  - Guesses, unfelt: all of it.
- **One scheme for boards and skis (2026-12-27).** Finn: "if you nose butter off things you should catch air. also do research on the most intuitive
  ski and skate game controls and implement them. sliding control and grip/slip stuff being fun and intuitive is crucial".
  - Read: EA on Flick-It (the left stick steers, the right stick is the board, the triggers grab; it is back in the new skate. because it is "the
    FEELING of skateboarding"), a guide to the new skate.'s powerslide (a stick held, ended by letting go), Skater XL's makers (each stick a foot, no
    canned tricks, "the controls [are] not the challenge"), Riders Republic's two schemes (tricks on buttons with a free camera, or on the right stick
    with a camera that follows), Shredders (you carve and pop, spins are wound up first). Their sites gave little on slides; what Steep, SSX and
    Lonely Mountains do is from memory, not read. What they share: one stick steers and nothing else; what the feet do is on the other stick;
    wind up, then let go; a slide is something held, and how you let go of it is the skill.
  - The scheme, the same on skis (docs/skiing.md has their side): left stick steers and leans. Right stick is the feet: across throws the tail out,
    the angle follows the stick, held is held; let go with the left stick centred and it straightens to the way you are going; let go while steering
    the way the nose points and the wheels bite (`bite`, under `BITE` 42 degrees: the feet hold the board where it points and the wheels bring you
    round to it); right over and let go at once is a 180; back is a crouch and flicked forward the pop. L1 presses the tail, R1 the nose (`press`
    in the input; Z and X on the keys in the game and on the page): a manual or a nose manual, all the weight on that truck, and the lean stick then pivots the board (`PIVOT`): a butter.
    A press held as the ground ends springs you up (`butter()`, `BUTTER` 0.55 of an ollie, a little on a board with no tail), off a kerb too, and
    you do not roll in over a coping while pressed. L2 the plain brake, R2 the tuck and low in a slide (changed the same night: R2 slides, L2 tucks, □ brakes; see "The ride itself"). ✕ pushes. ○ is a full pop. On the page L1 and R1 still move you between starts, but only stood still.
  - Measured (boardcheck): a manual held 2.2 s, 36 ft; half the stick for 1.2 s turns the park board 35 degrees rolling, 129 in a nose press; off
    a 20 inch ledge pressed, 17 in up on the park board, 11 on the cruiser, 5 on the downhill board, and nothing with no press; off a 6 inch kerb 17 in.
    A slide let go at 29 degrees and 29 mph: stick centred you go on 24 degrees round with 86% of the speed; bitten, 41 degrees with 76%, and it is never rough enough to throw you.
  - Guesses, unfelt: all of it. Not built: balance in a manual (you cannot fall out of one), presses on touch, a hand on the snow's twin for boards.
- **Shoulders, and the slide stick under the thumb (2026-12-27).** Finn: "shoulders are still crazy... watch YouTube trailers and take screenshots", and of
  the ride with his dials: "It just overall felt a little twitchy where it shouldn't be twitchy. Like twitchy where it should be stable, and stable where
  I want it to be twitchy and have skill expression in the keys. So yeah, think about controls more."
  - Shoulders: 21 frames of the Just Downhill trailer, from behind. There the chest is opened to the road, the arms are out to each side at the waist, and
    the line of the shoulders banks with the body. Here that line lay flat in the board's plane whatever the spine did, so the chest was drawn at one angle
    and the arms hung from another; it is now square to the spine (boardlook.js). `stand`, the two carves and `air` are opened to 0.6 to 0.7 with a hand out
    each side, elbows hang down and a little out (they pointed back, which folded an arm held out to the side like a wing), the head no longer cranes
    forward stood up, and the stood up heelside slide has its arms low in front of it, not straight out. Photographed on all three boards.
  - The stick: measured at 30 mph, the first fifth of the slide stick was a 30 degree slide at a full g that took 9 mph and turned you 33 degrees off your
    line, and the top two fifths all did the same thing (72, 86, 90 degrees; 14.7, 15.3, 15.4 mph). `hips()` in board.js is now between the thumb and
    `slide`: a brush of the stick is nothing, a third over is about 20 degrees, half 39, four fifths 72, right over square. Keys and the computer rider are as they were.
  - Guesses, unfelt: the power 1.3; all the arm shapes. Not known: whether he rode with the controller or keys, and where it felt twitchy (asked).
- Not felt by Finn, so open: every number above; whether stick-right is the right way round for a slide; whether easing home is too strict or too kind;
  the poses, though they are now set against video; sound. The steeper hill and grippier wheels have not been ridden by him yet.
- Later ideas: pumping, manuals, nollies, airs that come back in; more hills; racing a ghost of your best run; rain; cones
  to slalom; standies judged by angle and length; other riders; wearing wheels down to cores; shops and boards as things you own.
- **In story games (2026-12-26, docs/crews.md).** The board there is one somebody holds out to you on High Flange, and from the end of that crew's missions it goes on any island's pavement, not only where there is a park (`mayBoard` in crews.js). Explore is as it was. A mission rides the board through the same
  `boardStep` and `boardView` (main.js) as the game. `b.sign` ('left', 'right', 'slow') puts an arm out to that side or straight up (boardlook.js): looks only, and it does not touch the balance.

## The ride itself, R2, and bodies from real runs (2026-12-27, later)

Finn: "the riding is not super fluid or steezy at all, and the boards feel like twitchy and weird and kind of out of control. Some of the sliding feels
better now"; "Study how downhill skaters do hands down heel side and toe side slides in like fast situations"; "even a little r2 to slide could be nice,
with slight presses working out to small slides"; his references https://youtu.be/apgZff7FG0s and https://youtu.be/bHgGzDgKcgE ("byron essert and norman plante").

- **What was wrong with plain riding** (measured, `tools/boardcheck.mjs` "the lean stick alone"). Half the lean stick was 0.36 g and took 0.7 to 1 s to
  come; right over asked for 1.1 of the grip at every speed, so from 25 mph the wheels let go, the board went 12 to 25 degrees sideways and left the road.
  Everything happened in the outer half of the stick. Going straight was never the trouble (shake 0.005 to 0.08 g).
- **Now.** Right over is a share of the grip that falls with speed (`hold`: 0.9 to 10 mph, 0.55 from 40), the stick is nearer straight (`MID` 0.7), and the
  deck answers sooner (`TURN` 9). Right over, held: cruiser 0.96 g in 0.45 s at 12 mph, 0.86 g at 25, 0.68 g at 40, 0.63 g at 55; the wheels never let go
  on the lean stick alone. Letting go is the slide controls' job. The computer rider was taught the same limit (`gripAt`, 0.8 of `hold`).
- **R2 is the slide** (`trigger` in board.js): its travel is how far round, from 12 degrees at the first of it (19 at a fifth, 32 at 0.4, 57 at 0.7, 85 right in,
  never a 180), to the side you lean as the squeeze starts, heelside with the stick centred; the side is kept till R2 is let go. The right stick still slides.
  L2 tucks (with a slide it is hands down). □ on the ground is the foot. Skis took the same (skiing.md), without the □ brake.
- **A slide goes where you lean** (`KEEP` 0.3, a game's rule, guess). Left to the wheels, a board held 20 degrees out is a 1 g corner: the lightest squeeze
  on a straight left a 20 ft road within a second. Now the part of the wheels' push that turns your way is kept by how far you lean into the slide: three
  tenths with the stick centred, all of it at six tenths over. R2 at 0.4 for a second turns your way 10 degrees centred, 32 leaned in. What throws you is
  still judged on the whole push. The computer rider leans its slides by the turn it needs.
- **Bodies, from frames taken five a second** of "SantaGnarbara: Byron Essert Full Run" (Finn's second link), "Raw Run: Zak Maytum" and "Tuna Canyon Raw
  Run: Dexter Manning" (form only; nothing of theirs is in the game). Timings seen: down into a squat 0.4 to 0.8 s before the kick; the board out in
  about 0.2 s; held 0.8 to 1.4 s; hooked up in 0.2 s; then low on the board for 0.4 s and more before standing. Heelside hands down: hung off the heel
  edge on a straight front arm, hips low between hand and board, the other hand by the knee (`heelGlove`; it had that arm over the head). Toeside: knees
  driven down, hips past the toe edge, chest low over one hand ahead, the other arm trailing up (`toeGlove`; it was a squat with both hands down). Hard carves
  are deep crouches with the front arm long into the turn. Out of a slide the body stays low a third of a second, then stands over half of one (`look.hook`).
- **Unfelt and guessed:** every number here. Not seen: any run named as Norman Plante's (neither link is his by its title); the first link was watched in an
  earlier round only from behind. The stood-up heelside slide is still the stance trusted least. Not checked by Finn: whether R2's side should follow the lean
  through a slide rather than be kept, and whether three tenths is the right share for a slide with the stick centred.

## Looking fast (2026-12-27, later still)

Finn, on the clip of the work above: "The longboarding is just kind of not looking awesome. Just like brainstorm a bunch of ways to make longboarding
better. And implement the most obvious ones. R2 seems good." R2 stays. The ranked list went to him in the thread; built first, on the board's own page:

- **Camera** (`moveCamera` in boarding.js). It was level, centred and far back. Now about 8 ft back and 3 ft up at speed (it was 11.5 and 4), rolling up to
  10 degrees with the carve (it was 4), looking a little into the turn (`cam.lead`), and in a slide coming lower and round to the side the chest faces
  (`cam.low`, `cam.round`, 0.7 rad at a full slide), easing back over about a second. The view widens to 82 degrees at speed. The slide's chatter shakes it.
- **Slide drama** (`src/boardfx.js`): pale smoke off the sliding wheels (26 puffs a second at most, 90 alive) and grit off a glove on the road (48), two
  draws in all, nothing made after the start. Thane lines are stronger (0.8, was 0.55).
- Not built yet from the list: a looser rider between moves, wind streaks and things close to the road, the road itself, sound, plain clothes, replay,
  things to do. The main game's board camera (Dropout) is the bike's `riding.chase` and is unchanged, and has no smoke.
- All guesses, unfelt. Frame cost on the Mac not measured (two more draws, up to 138 small instances).

- 2026-12-27: Finn, "call comet cruiser just the cruiser". The board is shown as "Cruiser" (`BOARDS.cruiser.name`); its numbers still come from the maker's page.

## Corner entry, wet patches, a looser rider, wind (2026-12-27, night)

Finn, on the list: "now and next seems good. Later is correctly named."; then "corner entry please, and wet patches."

- **Wet patches** (`wet`, `wetAt` in boardhill.js; `WET` 0.38 in board.js). Five on Kingpin Pass, laid by rule with no dice (the first 190 m past the start
  line, then every 251 to 373 m), 24 to 36 m long, one lane each by turns, so there is always a dry line; none on Easy Street or the islands. On one the
  wheels hold 38% less, gripping or sliding: the lean stick right over at 13 mph is 1.03 g in the dry, and on a patch 0.79 g with the wheels letting go.
  Drawn as a pale sheen, one mesh. The computer rider looks ahead for them. One lies in the 46 ft hairpin near 1160 m. (Where and how much: guesses.)
  The first spacing tried (233 m) put a patch where the computer rider slides into a bend and it ran off: its line there is fragile, check after moving them.
- **Corner entry** (`cornerEntry` in boarding.js). For the next bend tighter than 150 ft within 560 ft, the speed it can be carved at is taken as 0.62 of
  the wheels' grip, and a yellow bar across the road with a board each side stands where, at your speed now, a 0.43 g slide has to start to get down
  to it. It moves toward the bend as you slow and goes when you are slow enough; orange within 0.8 s, red and just ahead when it is already late.
  "Braking marks" in the menu turns it off (`marks` in the page's save). The boards are there because the bar alone hid behind crests.
- **A looser rider** (boardlook.js): hands drift a little and drop in a carve, the knees breathe, and the road buzzes up through the legs with speed; less
  in a tuck, none in a slide. Stood at speed the arms are back down (they had been put out at shoulder height earlier the same day, and looked stiff).
- **Wind** (boardfx.js): up to 26 thin streaks past the camera from 27 mph, full by 49. The view now widens to 75 degrees, not 82: wider made the rider tiny.
- Unfelt, all of it. Not built from "now": things standing close to the road. Not measured: frame cost on the Mac (three draws more than before the day began).

## Close to the road, banking, gloves (2026-12-27, late night)

The rest of the list Finn approved ("now and next seems good"), as far as it went:

- **Close to the road** (boarding.js, after the trees): guardrail round the outside of every bend tighter than 360 ft that the hay does not line, trees 5 to
  14 ft off the white line in drifts, and rock where the land stands 5 ft or more over the road. Dice of their own, so nothing placed before moved. Looks
  only: nothing of it is hit (past the shoulder is still grass, which throws you). Five more kinds of instanced mesh, drawn by patch like the rest.
- **Banking** was taken to 8% here (it was 6%) and the road left at 23 ft, because the computer rider ran off anything narrower. Both were finished the
  same night: see "A 20 ft road" below, which holds now (10%, 20 ft).
- **Gloves**: bare hands get leather work gloves under the pucks on the board's page (the pucks were always there).
- **Sound**: wind drops 45% and lower in a tuck (it was 25%), and a wet patch hisses a little. Measured only by reading the numbers; unheard. The wheels'
  roar by speed, the slide takes and howl by slip, and the puck were already there.
- **Replay** (`tape`, `record`, `playReplay`, `startReplay` in boarding.js). Every frame of each slide is kept as it was (a copy of the board's numbers),
  with 0.75 s before and 0.9 s after. The best of the run (feet, times 1.3 for a glove down, times how far round) plays 2.4 s after the finish at three
  tenths speed, from a camera stood at the edge of the road with a long lens that keeps you the same size as you pass; smoke and grit are made again,
  the marks are the ones already on the road. ✕ or Space skips it, a restart ends it. Not in the demo. Nothing is ridden again, so it cannot differ
  from what happened. Seen in headless stills only; unfelt. About 45 small copies a second are made while riding: cost on the Mac not measured.

## A 20 ft road, the computer rider's line, a full-face (2026-12-27, late night)

The two things left over from the list Finn approved ("now and next seems good"): "narrower road with banked hairpins" and "helmet and gloves".

- **The road** on Kingpin Pass is 20 ft between the white lines (`HALF` 3.0 in boardhill.js; it was 3.5) and its bends bank up to 10% (`laid` in
  `makeHill`, `[2.4, 0.1]`). The skate island was set down from this same road with 6% banking, so `tools/build_dropout.mjs` asks `makeHill` for
  `[1.4, 0.06]`: run again, it writes the same `src/dropout.js`, byte for byte (checked). Never change that pair.
- **The computer rider** (`autopilot` in board.js) ran off a narrower road for three reasons, each found by tracing it, each fixed where it was:
  - It moved out wide for a bend under two seconds before its slide, and went into the slide still heading for the grass (a slide keeps its line). It now
    moves out as soon as a bend ahead wants any slowing (`WIDE_AT` 0.04 of a slide's worth, was 0.12), to 6 ft inside the white line (`WIDE_IN`).
  - On race wheels it came into the hairpins about 4 mph too fast: the slowing needed sat just under what made it slide, and standing up was not enough.
    It slides for anything over `ST` 0.28 of what a slide takes off (was 0.45). More, shorter slides: 11 on freeride wheels (was 9), 8 on race (was 7).
  - Through a hairpin it drifted out to the far edge with lean in hand. In a bend it now pulls 2 m/s2 harder for each metre it is outside its line (`KP`).
  - Measured: 2:14.1 on freeride wheels, 2:07.9 on race, 52 and 53 mph, never down, never nearer than 2.5 ft to the white line. The same numbers keep it
    on roads of 18 ft and 17 ft, so there is room. `tools/boardcheck.mjs` now fails if it comes within 16 inches of the line.
  - All six numbers are found by running it, not from anything real. It is slower than it was by about 3 s on freeride wheels.
- **Full-face helmet**: a new head piece, `tsg-pass` (TSG Pass, white, kind `fullface`, `late`, last in its list in apparel.js; the year 2013 is from
  memory, a guess). Drawn in `hat` in riderMesh.js by eye: shell round head and jaw, dark visor, chin bar with a breath slot, a stripe over the top. Worn
  down Kingpin Pass on the board's page; Easy Street and the skate island keep the Pro-Tec lid. It is in the clothes like any hat, so it can be found and worn anywhere.
- Unfelt by Finn: whether 20 ft is the right width to ride (it is 3 ft less to slide in), and how the helmet looks to somebody who has worn one.

## Real motion from clips

- Finn (2026-12-27), of matching real footage: "just to make the rider sort of, I don't know, look much smoother on the board", and "potentially similar
  stuff with like skiing ... and maybe even kendama too". So a clip's own motion, not only its look, is to be put on the rider. First: one heelside slide,
  shown beside the stances as they were. Finn's own two slides were the first (2026-12-27): see "by eye" and "In the game" below.
- Finn (2026-12-27): "I want to use like the most easily obtainable open source good thing for this that I can", and "I'm even kind of curious just what
  Opus itself could do, even with low frame rate."
- The easy way: `tools/mocap/track_easy.ipynb` on Google Colab, one cell, RTMW3D through rtmlib (both Apache 2.0, no account). It gives each point's
  place in the picture and its depth from the hips; `lift` in track_easy.py finds how far off the rider is from the length of the bones. Tried only with
  a stand-in for the tracker (within 4 cm on average, 14 at the worst, with noise, lost frames and wrong points put in): **not yet run on a GPU.**
- By eye: Opus marked the joints on 38 stills of a heelside and a toeside (30 frames a second, 1080p, the rider 280 to 520 pixels tall), and a fit put them
  back in 3D: bones of one length, feet on the deck, near a rough guess of the stance where the picture can't say which hand is nearer. The marks and the
  fitted body agree within 1.2 cm at the middle, 15 at the worst. That says it fits the picture, not that the depth is right. Beside it, the game's stances
  stand too tall, keep the hands too close and, on a toeside, leave the back knee up: on the clip it goes down to the deck.
- Second pass (Finn, 2026-12-27: "it gets some things right but has to guess where the front leg is a lot and goes for the spaghetti legs. the back leg tuck
  knee thing is correct though"). The cause: in many stills what was marked as the front knee was only where the shin comes out from under the shorts, so the
  knee was put too low and swung about. Now that point only gives the line of the shin; the wheels (found by their green) say how far round the board is; and
  a leg may only bend as one does: the knee over its own toes, never back past the ankle, ahead of the hip, the knees never crossed. The toeside tuck of
  the back leg is left as seen. The most a front knee swings in one frame went from 18 degrees to 3 (heelside) and 13 to 7 (toeside). Hidden joints are
  still worked out, not seen. Finn on it (2026-12-27): "the new Opus run is really, really good. The front leg Looks really good."
- Third pass (Finn, 2026-12-27: "the front arm. Like after the slide, when it loses it, it makes it bend in this kind of weird, unrealistic way. But with that and
  the shoulders and back posture all figured out, I think we have a really good hillside slide to work off of, and then we can do this for toe side in a few
  passes as well, and then put those into the game"). The front hand had been put behind its elbow. An elbow now only folds toward the front of the chest, the
  chest and hips turn smoothly and near one another, and the trunk can round (`back` in the pose, metres; `roundBack` in bikeMesh.js bends it). A nearly
  straight limb takes the way it bends from the frames round it (retarget.mjs). How round the back is was judged by eye from behind. The toeside's front knee
  is mostly hidden by the back leg, and stands a few inches further out than it may have.
- **In the game** (2026-12-27): both slides are what the rider does in a slide with the hands off the road, on every board and on Dropout. `src/boardmoves.js` finds the
  moment of the clip from the board's own numbers: the kick-out follows how far the board has come round, the hold runs on at the clip's speed and then breathes,
  the ride-out starts when the wheels hook up and fades into standing after half a second. The board comes round about 85 degrees in the game and 45 to 55 in
  the clips, so the chest and arms turn back toward the way you are going by half the difference. Goofy and switch are mirrored. With a glove down toeside,
  in a 180, in the air, pushing or with a foot out, the stances by eye show as before. No riding changed. It reads only plain fields of the
  board, so the slow motion replay shows it too. Its moments and rates are guesses; Finn has not ridden it.
- Heelside with a glove down (Finn, 2026-12-27: "imagine I just put my front hand down with a puck on the ground and kick out with that rear leg and knee cocked
  forward"; "Both knees are very much bent, but you're down in the turn very much in a way that is represented in some of that Opus ascertainment"): the deepest
  moment of Finn's own heelside (2.4 s in), let down on to the front hand. `HEELDOWN` in boardmoves.js holds what was set by eye for it; the way out is the clip's.
  The hand is held on the road however the deck tips. "Knee" was read as the rear one. Not yet seen by Finn.
- After a 180 the rider's hands and feet were swapped end for end as well as turned round, which crossed the arms and legs all the time you rode switch.
  Mended (2026-12-27): F is the leading hand and foot, the stance is mirrored along the board, and the hand-over at the turn takes a quarter of a second.
- A tracked body's shoes stay planted and point one way (`soles` in poseRagdoll, bikeMesh.js), and the back one can come up on its toes (`heelB`, metres,
  from retarget.mjs). The game's own stances still turn the shoe with the knee, square to the shin.
- MediaPipe's pose model, tried on the same clips, lost the rider in 3 frames of 10 and often had the legs wrong.
- The most exact way: `tools/mocap/track_rider.ipynb` on Google Colab gives a file of numbers and a film with the bones drawn on it; `node tools/mocap/retarget.mjs
  clip.motion.json clip.poses.json` puts that body on the deck (says heelside or toeside, how far round, when); `node tools/mocap/film.mjs clip.poses.json
  out.mp4` films it beside the rider as it is now. `node tools/mocap/retarget_check.mjs` tries the middle step on made-up riders: a body shaken by 1.2 cm
  and thrown off in three places comes back within 2 cm on average, 9 at the worst.
- In the game: `rider.userData.motion = { pose, w }` in boardlook.js stands a tracked body in for the stance (w 0 to 1). The filming
  tools set it; in the game the slides come from boardmoves.js, and `motion`, when set, goes before them. `film.mjs --alone` films only the tracked body.
- That one's tracker is SAM 3D Body (Meta's SAM License, which allows this), the road's slope from Depth Anything V2 Metric Outdoor Small (Apache 2.0). Not
  GVHMR or anything on SMPL (its license is for non-commercial research), and not MoGe's weights (non-commercial).
- The tracker does not see the board. Where it points comes from the two ankles, so both feet must be on it, and its angle is measured from where it
  pointed at the start (or from `ahead` in the file, if it says), seen by a camera that follows: a camera that swings on its own puts that angle off.
- Clips and the films made from them stay out of this repository: it is public, and they show people.
