# The longboard rider's body, from real clips

The board itself is in [longboard](longboard.md).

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
  the clips, so the chest and arms turn back toward the way you are going by half the difference. Goofy and switch are mirrored. In a 180, in the air, pushing or with a foot out, the stances by eye show as before. No riding changed. It reads only plain fields of the
  board, so the slow motion replay shows it too. Its moments and rates are guesses; Finn has not ridden it.
- Heelside with a glove down (Finn, 2026-12-27: "imagine I just put my front hand down with a puck on the ground and kick out with that rear leg and knee cocked
  forward"; "Both knees are very much bent, but you're down in the turn very much in a way that is represented in some of that Opus ascertainment"): the deepest
  moment of Finn's own heelside (2.4 s in), let down on to the front hand. `HEELDOWN` in boardmoves.js holds what was set by eye for it; the way out is the clip's.
  The hand is held on the road however the deck tips. "Knee" was read as the rear one.
- Finn on that film (2026-12-27): "That's good for popping it out straight to 90 degrees, but you want to be able to do it from that compacted stance in the turn",
  with eight photos of slides (looked at for form; not kept here). The board already slid out of a carve and held the turn; it was the body that rose: the tuck and
  the carve eased off as the wheels let go, before the slide's body came in. Now the stance you had at that moment (`look.entry` in boardlook.js) is held till the
  slide's has taken over. Out of a tuck or a hard carve a hands-up slide uses only the low part of its clip (`HEELLOW`, `TOELOW`); begun stood up it is the whole clip.
- Toeside with a glove down, from two of those photos: `TOEDOWN`, the crouch at the end of Finn's toeside let down on to the back hand, which is the one over the toes
  there, the chest low past the toe edge, the back knee dropped, the front hand on the deck by its foot. That it is the back hand is read off one photo and the way
  the chest faces in the clip. Not yet seen by Finn. The stances by eye (`toeGlove`, `heelGlove`, `toeUp`, `heelUp`) now show only in 180s and small slips.
- After a 180 the rider's hands and feet were swapped end for end as well as turned round, which crossed the arms and legs all the time you rode switch.
  Mended (2026-12-27): F is the leading hand and foot, the stance is mirrored along the board, and the hand-over at the turn takes a quarter of a second.
- A tracked body's back foot can come up on its toes (`heelB`, metres, from retarget.mjs). Since 2026-12-28 every stance plants its shoes, below.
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

## Feet that stay put, and a real push

- Finn, 2026-12-28: "keep the feet on the board better for the skating. better pushing animations as well. same for skate skiing". Read as the longboards everywhere
  (nobody skates in Standing Water). For the skis see [skiing](skiing.md), "A real skating push". Not yet seen or felt by Finn.
- **Why they looked loose.** The feet were in the right places, but poseRagdoll drew each shoe square to its shin and pointed by its knee. So in every stance the toes
  or the heels were 3 to 6 inches down in the deck, and in a slide a shoe swiveled 5 inches in one frame. Only the tracked slides planted theirs.
- **Now the feet own their places** (`onDeck` in boardlook.js): the ball of each foot at a fixed spot, one way for the toes to point (`TOES`), the sole flat on the deck
  however it tips, flips or turns. The legs follow, and hips too far off are brought down to the feet. What still moves on purpose: the back foot up on its toes in a tuck,
  the front foot turning on its ball to point ahead in a push, and on the Cruiser and the park board the back foot stepping to the kicktail for a pop or a manual.
  Fallen, the shoe goes with the shin as before. The downhill board has no tail, so its ollie tips it less.
- `node tools/feetcheck.mjs` (check.mjs runs it) holds all of that: every board, every move. Before: every one of them failed. After: 0.0 inches into the deck, no slip in riding,
  carves or slides, half an inch a frame at most stepping to the tail.
- **The push** (`pushAt`, and the stances `pushPlant` to `pushAhead`), read off slow motion side-on film of a push (MelonenKacke, "How to Push with both legs on a Longboard",
  youtube.com/watch?v=IBlSIqnep7w, 128 to 152 s; looked at for form, nothing kept). The front foot points ahead; the pushing foot lands beside it; the front knee bends and the chest goes
  down over it; the foot stays on the road and goes back at the road's own speed; the leg ends long behind with the foot up about hip high; it swings through under a body stood up again.
  The arms go against the legs.
- That needs time, so a push is 0.9 s (`PUSH` in board.js; it was 0.62) and gives 2.18 m/s (it was 1.5; 3.0 since 2026-12-29, controls.md "Harder pushes"). Held down, it gained speed as before, 18 mph at most (28 now). **One tap alone now gives
  about 45% more**, and the shove comes about a tenth of a second after the press. Both are Claude's choice and unfelt.

## Arms that swing

- Finn, of the film of the pushes above (2026-12-28): "better, make the arms better". Read as every move in it, the longboard push first.
  On the film of these arms, the same day: "it all looks great". Seen on film, not yet ridden.
- **What was wrong.** A stance said where each hand was, as a point in the air, and the arm folded to reach it; between two stances the hand went in a straight line. So the elbows sat at right angles
  as if carrying a tray, both hands were up like goalposts in an ollie, and a swing bent in the middle and stopped at every key pose.
- **Now** an arm that holds on to nothing is said as two directions, upper arm and forearm (`arms` in `S`, boardlook.js), so it turns round its shoulder. The tuck, a hand down, the tracked slides and a hand signal still go to a point.
- **It has weight** (`swing` in poseAll): it follows a little late, goes a little past, and is left behind when the shoulders drop or rise. The numbers are guesses. In a push the swing is started 0.07 s early to allow for it.
- **The push**, off the same film as the legs, moment by moment (`ARMS`, degrees). The arm over the standing foot goes with the pushing leg: straight down past the knee as the foot lands, back nearly
  straight to shoulder height as the leg trails, past the hip, and up in front bent about 60. The other goes against it, lower and less. One curve through them all, with no stops.
- **The ollie**, off a slow motion one from the side ("Ollie (Slow Motion)", Brad Jensen, youtube.com/watch?v=vlUzHIVdYEQ; form only, nothing kept): hands low in the crouch, thrown out wide as you jump, dropped to the hips by the top. Rolling and carving are by eye.
- `node tools/feetcheck.mjs` also holds that no hand moves over 6 inches in a frame (3.9 in a push, 4.6 going into a slide).
