# Kendama and filming it

States, grips, swaps, juggles, stalls; riders filming each other. The basics are in on-foot.md, "Off the bike".

- Kendama, more (same ask): kenflip (was "juggle") can't run past a double and a miss or catch leaves the ken square (it could stay drawn
  sideways, flipping). Lunar: in tama grip, the stick left or right pulls the ken up onto its side across the tama, held up like a lighthouse;
  toss from it to turn in onto the spike (Lunar, in). Freestyle: a line scores a point a move, two more each kenflip, one more for each
  move new to the line, kept as `kendamaBest.score` when put down clean (△/F). Goals added: Lunar, Lunar in, Double kenflip, five
  different moves in a line.
- Kendama, seshable (Finn, 2026-12-21: small cup "keep the same grip on it, same as base cup, and turn the wrist around, kind of like
  you're punching out a fist"; "incorporating juggles and lunars and swaps ... make it a little more seshable ... triangle for sara grip ...
  a grip switch button"; facts from his kendama-trick-space GROUND_TRUTH.md). Small cup is the fist rolled half a turn about the forearm
  (`FOREARM` in kendama.js), so the spike ends up pointing sideways, away from the arm, small cup up (it used to roll about the ken's own
  barrel, spike still forward); the drawing rolls it that way, spike lifting over. △/F is the grip button: while it hangs, ken grip, sara
  grip (the sarado held like a pen, spike down: centred base cup, forward big cup, back small cup; `sbase`, `sbig`, `ssmall` poses with
  `hold`, the point in the hand), tama grip, round again; with something in the air it changes hands (a swap: let go of the ken and catch
  the tama, the ken landing on it by the stick, or the other way); tapped on a cup, a toss onto the tama; tapped on a lighthouse, lunar or
  airplane, a trade (stick back: Trade spike); held 0.45 s on a cup or stall it puts it down and banks the line. Toss again while a kenflip
  turns is a juggle (the tama caught and thrown up again; □ after it flips again); a kenflip off the spike back onto it is a whirlwind;
  in tama grip □ turns the ken a whole turn more (1 turn lighthouse, lighthouse flip, lunar flip, jumping stick). Lighthouses settle in
  0.9 s (was 1.5). One trick at a time is called out on the panel with how it's done (`CALLS`), landing it pays 3 more points; points are a
  move each, two a flip or turn, three a juggle, two a swap, one for a move new to the line. 24 goals (8 new). check.mjs lands each.
  The hand eases to the part it catches in a swap (`handOff`). Not felt by Finn.
- Kendama, more tricks and calm stalls (Finn, 2026-12-21: it "should be in the player's right hand"; lighthouse "works kind of, but it's just not
  quite"; "swaps and juggles and stalls and lunars and ... lunar flips and have that be kind of chill ... barrels ... 1, 2, 3 flips ... around
  lunar, around bird ... not like crazy intensive"; names and landings from GROUND_TRUTH.md). Where older entries differ, this wins. The hand's frame had
  R pointing left, so all was mirrored; it is your right hand now, small cup's spike pointing left. Stalls sit by themselves: landed within 0.3 rad of
  straight they rock and stand for good (0.25 s counts); farther off they tip slowly and the stick saves them. A stick held over from the
  landing counts as centred until it moves (`k.stale`). Ken grip: the stick's right side is stalls: right bird, slanted back little bird, slanted forward
  handlestall. Tama grip: centred lighthouse, forward airplane, left lunar, back inward lunar, right stilt, and the same from stall to stall, centred
  being "in". The kenflip button on a stall: centred a flip, left a barrel roll, right a tre flip, forward a flip in; pressed again on the way up,
  double and triple (in ken grip too; the flight is stretched to fit, `roomFor`). `KEN_SPOTS` says how the ken sits on the held tama; the drawing works from it.
  Named lines match on what was landed (`LINES`: Around Japan, the World, Europe, the USA, Whirlwind, Bird, Little Bird, Handlestall, Lighthouse, Airplane,
  Lunar, Inward Lunar, Stilt), and a 1-2-3 is the same trick once, twice, three times; five points each. 40 goals, 52 called tricks; check.mjs does every
  one as its hint says, so a new `CALLS` line needs one in its `HOW`. Seen headless, not felt by Finn.
- Kendama, one set of rules for swaps, juggles, stalls and taps (Finn, 2026-12-23: "hit X to throw up Tama from Big Cup or something, and then hit triangle, and that would be like just a single swap. And if you hold triangle, it's a multi-turn swap. And then if you hit triangle again from
  there, that's like a juggle"; "flip inward and regular"; for stalls "maybe like another button even"; "just tap a button to do the taps"). Where older entries differ, this wins; it is the same from every cup, grip and stall. ✕ throws. △ in the air swaps hands; held, two turns, then three; again, a juggle, and on: odd is a
  swap, even a juggle. (✕ in a kenflip no longer juggles.) □ flips, again adds a turn. L1 or Q held turns that flip or swap inward. R1 or E is the stall for where you are, at rest or in the air, and back again (`STALLED` in kendama.js): big cup bird, small cup nightingale (it was called little bird; ids unchanged), base cup handlestall, lighthouse
  airplane, lunar stilt, inward lunar inward stilt (new); held, every catch is a stall. In tama grip ✕ again while the ken flies is a tap, up to three (six since 2026-12-25): single, double, triple tap jumping stick. On touch, Inward and Stall buttons. 80 called tricks, 47 goals. With friends the two new buttons go over the wire, so everyone on a ride needs
  the same page. Axes, cliffhangers and underbird left out: Finn, "might not need to be that elaborate". A new called trick needs its line in check.mjs's `HOW`. In tama grip the cups always lie front to back, toward and away from you, in every hold and flip (Finn, the same day, of the lighthouse and airplane: "the cups are oriented the wrong way. They're oriented like crossways"; `face` in `KEN_SPOTS`). Which buttons, the names and points are Claude's. Seen headless; not felt by Finn.
- Kendama, chains, taps anywhere and two stalls put right (Finn, 2026-12-24: "nightingale should be the same orientation of ken as bird, but with the tama on the far side. handlestall is wrong, tama should actually be on the handlestall. swaps need to be a touch cleaner"; "hit square from the
  start and pullup kenflip into juggle"; "tap from juggle, or swap"). Where the entry above differs, this wins. Kenflips, swaps, juggles and taps go in any order in one flight, and the name says them in order (`k.did`, `chain`: Kenflip juggle spike, Swap double tap airplane); what is pressed while something is still coming round waits its turn (`k.todo`).
  ✕ after a change of hands is a tap whichever part is in the hand. Handlestall: the ken level, the tama on the side of the base cup, held a little farther out (`reach`). At a swap both parts go on from just where they were drawn (`carry` in kenMesh.js; they used to jump 3 to 6 inches and half a turn in a frame), and the tama sits hole down. 90 called tricks, 49 goals. Seen headless; not felt by Finn.
- Kendama, as Finn's own clips have it (Finn, 2026-12-25: "a video processing study with the intention of improving kendama in the game greatly"; of the game's base cup: "it's penguin base cup, not real base cup. and it glitches a little"). Where older entries differ, this wins. Measured from Finn's
  clips, which are private: never put them, their frames or their reports in this repository.
  Tempo, all in `TEMPO` in kendama.js, there to be tuned: a kenflip turns in 0.19 s, 0.14 s a turn for a double, 0.115 for a triple (it was 0.25 whatever the count; a triple's flight was 0.8 s, now 0.53); taps 0.18 s apart (were 0.35), up to six in a row (`TAPS`, were three), each knocking the ken back half a turn. A press during a
  tap counts for the next one. A flip or a swap is caught up to a quarter turn early (`early`), and the wrist finishes it in 0.1 s. A goal for six taps in a row.
  Base cup: palm up under the ken, base cup up, spike down, the big cup out to the right on the thumb's side. It was the ken tipped straight forward from big cup, the back of the hand up, which is a penguin. The forearm rolls it there: anything to or from base cup goes by way of big cup (`turned` in kenMesh.js), so from small
  cup the spike comes up, over and away, as in the clip. The glitch: spike to base cup was an exact half turn left to a slerp, which has no shortest way, so it went over the front or the back depending on which way you faced (small cup to handlestall and the two outer sara cups too). Never leave half a turn to a slerp; check.mjs turns every
  pose to every other at 24 facings. Changing the stick partway through a turn goes on from where the wrist had got to (`wOff`); it used to lurch.
  A real hand (makeHand) in place of the ball, rolled with the forearm (`HOLD` in kenMesh.js), open and a little below while a kenflip spins; the second story's rooms use the same one, where the hand used to jump to the other side of the handle mid turn. The hand's angles are guesses by eye from the clips.
  A catch gives (`GIVE` in kenMesh.js): the hand is already going down with the tama as it lands, sinks about 3 inches in 0.15 s and comes up over half a second (it was 1 inch and back in a quarter), as in the clips, where it goes on down for 10 to 20 frames, half a ken's length or more. Your eyes go down with it by a third
  of that, for the knees (nobody's knees are in the clips: a guess). It is one spring for throws and catches, so a quick moshikame never jumps. The tama rolls home in a cup instead of snapping straight. Looks only: what catches, and when, is as it was.
  Not done yet: fast hands, down spike (Finn in the clip: "I don't know if these need to even be included"), pressure. Seen headless; not felt by Finn.
- Juggles, wrist and stuntplane from the clips (2026-12-25; Finn in the second clip: "But what I want to work on is things like juggles"; "Additional things you can do. Stuntplane"; "you should also be able to like pull up to lunar"). In a juggle you have the ken about 0.13 s after throwing the tama up, whatever the turns (`TEMPO.back`; the clips
  0.05 to 0.12; it was 0.2 and more), the wrist finishing it. A double or triple swap turns the ken in 0.15 s a turn (`swap`, was 0.19). A swap to a lunar or a stilt goes higher, 0.6 s in the air (`SWAP_LUNAR`), to a lighthouse 0.46 as before. How long you hold the tama is still yours. The routes Finn names are called tricks now: Juggle small cup,
  Inward juggle small cup, Double flip juggle base cup, Triple flip juggle small cup, Swap lunar. Pulling up to a lunar was there already: tama grip, toss, stick left.
  The wrist takes its own time by route (`TEMPO.wrists`): big to base 0.12 s, big to small 0.14, small to base 0.21, small to big 0.22 (0.24 in the clips); the rest `TURN`.
  Stuntplane: a fourth grip, after tama grip on the grip button, so there is one more press to get round to ken grip. The tama is held from above, hole down. Toss lifts the ken straight up with no turn; the hand goes up with it, just clear of the spike, and presses down over the last 0.135 s (`PRESS` in kenMesh.js). 0.42 s (0.49 in the clip: the hand would have had
  to go higher). It misses only when the ken was still swinging. On it, toss (or a tap of the grip button) lets the locked kendama go and the hand goes round and catches it by the ken, on the spike (`k.locked`). No kenflips, taps or swaps out of it. 99 called tricks, 52 goals. Seen headless; not felt by Finn.
- Filming kendama (Finn, 2026-12-22: "maybe have npc's filming eachother playing kendama, and filming is a small chill minigame with video camera options. consider cameras and lenses and focus and stuff"). At a fire one rider plays and another films, close by where you can see it;
  they swap after two lands and sometimes ask you to take the camera. Talk to anyone and Film some kendama: you film them (they go for a trick, miss a few, land it), or they film you while you play, and you watch it back together. No score: they say how it looked (`verdict`). The first clip with each rider pays
  2 caps and a little friendship. Four cameras: a Sony Hi8 to start with (the date burnt in, slow autofocus that hunts), then a Canon 514XL (Super 8, 18 frames a second, focus by hand), a VX1000 with a Century fisheye and a GH5 with three lenses, sold where the other cameras are (`state.gear.vids`, `vid`); a rider lends you theirs.
  ✕ or R2 records, L1 R1 zoom, d-pad focus and height, △ autofocus, □ lens. The green mark on the ring is where they are.
  A clip is not a video: it is where everything was, 30 times a second (about 100 kB), drawn again (`shoot`, `clipAt`), kept only until the card is closed. Played back, whoever is in it is put back where they stood (`spot`), with nothing in the other hand. The picture goes through one more pass (bend of a fisheye, blur by depth, each camera's look) only while you hold a camera or watch a clip; the target is
  marked `isXRRenderTarget` so no material is compiled again, and its `internalFormat` must stay `RGBA8` or the picture is black. Nothing placed moved. Seen headless with keys; not felt by Finn, nor measured on a real GPU.
- The kendama circle (Finn, 2026-12-24: "The kendama circle is really, really good", of the idea: start playing near people and one by one they
  join in, all in rhythm; and before that, "jamming and flowing" matters, not harder). Hold the kendama on foot and play. Two catches in (or
  8 s of standing there) somebody comes over, then one more every 3.5 to 6 s, sooner the more you land, up to six. Who: riders at the hangout within
  52 ft, locals and people standing about (no shopkeepers or anglers), then up to two passers-by, who pull over from within 130 ft. They walk
  round the ring, never through it or the fire, and stand where they are if that is already in it. You turn to face them, and look up a little.
  - The beat is yours (circle.js): it eases to the gaps between your catches, 0.42 to 0.82 s a beat, so nobody can be off it for playing
    slow. At a party the music keeps it instead (`sound.partyBeat`). They know how long each move takes (`timed`, the same kendama.js rules as
    yours, played through once) and press that much early, so catches land on the beat. One in five plays between the beats. About one
    move in 80 slips; they laugh and sit out a bar.
  - The answer: land anything with some show to it and all of them do it back at once, on the start of a bar. It is your own buttons
    played over, so whatever you can land they can. Then two bars' rest. Fists go up when they get it.
  - Nothing is scored and nothing fails: "together" counts your catches near the beat, a miss only starts it again. `kendamaBest.circle` keeps the
    most people; the first circle of two or more pays 3 caps, once. Twenty seconds with a rider in it counts as having met them.
  - The panel is two lines in a circle, so it isn't in front of their faces. Riders and hangouts carry on while you play (they stood
    still before, and the party's music stopped).
  - Not with friends, a challenge, or while you're being filmed: those have their own turns. Somebody being filmed puts that down to come.
  - Must not break: `wayTo` returns the list it keeps, so copy it before taking from it. The kendamas are hidden in `fresh` only if nobody drew them since the last frame, because
    locals are posed before riders. A kendama is 3 draw calls; six people playing cost no more time in script than walking about did, in a
    headless browser. Real frame time isn't measured.
  - Guesses, not felt or heard by Finn: every time and distance above, how loud their clacks are, how much the knees go.
- The glowcap (Finn, 2026-12-24: "There should also be a mushroom that you eat in the game that makes Kendama go slow motion ... some visuals in the sky for a little bit ... some warping of the screen, some diffeomorphisms in the middle ... cool effects with the
  trees ... the same thing with the spliff as well, just like to a very slight extent ... just kind of an Easter egg"; `src/glowcap.js`, `src/glowcapView.js`): a made-up glowing mushroom, on purpose no real species. One clump on every island, 9 to 26 m off a trail in the thick of the
  woods (`findGlowcap`: dice of its own, read off the finished land and laid on nothing, so nothing placed moved); on Homespoke just outside the fairy ring. No map or person tells of it. Ridden or walked up to it gives three, once a restock (4 km, `state.glowcapAt`). It is the snack `glowcap`
  (`trip: true`), three bites, never picked for a bite while there is another snack unless chosen in the bag. `state.trip` is seconds left: 180 for a whole one, 360 at most, real ones, on the bike and off; it comes on over 14 s and goes over 40.
  In the air the kendama goes at 40% (in the hand 85%), its clack lower; never in a game with friends, whose clocks have to agree. The sky gets soft bands and an eight-petalled flower overhead, over the clouds, nothing at the horizon. The picture swirls and swells in the middle and
  breathes by where each point looks in the world, so trees bend and stay bent as you turn; `warp` is a true diffeomorphism that holds the screen's edges, and check.mjs takes its Jacobian. It is in two places, `warp` and the GLSL `WARP`: keep them alike. Being high from anything smoked gives 16% of the
  bending, a fifth of the sky and 92% in the air. A cutscene shows none of it, nor does the second story's last sky. Settings, "Let the view bend" (`settings.bending`), holds the picture still for whoever gets motion sick; the sky and the slow motion stay.
  Cost: off, nothing is drawn. On, one copy of the finished frame and two screen-wide triangles: 10 to 25% on the software renderer here, not measured on a real GPU. Every number is a guess; seen headless with keys, not felt by Finn.
