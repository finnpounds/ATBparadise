# Sound

How sounds are made, how loud, Finn's verdicts.

- A bell that answers (Finn, 2026-12-24: "Bell answers are really good"; `bells.js`). Ring yours on a street (3 buildings within 45 m, any town, any island) and a second or two after you stop another answers from
  behind a building 32 to 85 m off, quieter, duller and mostly echo (`farBell` in sound.js). It gives back your last four strokes with your own gaps between them. Come within 26 m, or into its sight, and the next answer is from another corner: it is never found.
  Each stretch of street has a bell of its own pitch, never yours. The fourth answer is followed by a second bell farther off; the seventh is a slow good night, then nothing for 200 s. "Shave and a haircut" gets its two bits. One first ring in four nobody is in, never twice running.
  Not in a race, over 7 m/s, at the bar's party or in heavy rain. Nothing on screen says any of it, no caps, nothing saved: keep it so. T rings; on a controller R3, which puts the gears back to automatic, rings once they already are (it did nothing then). With a bell on, T sips coffee only with a cup going.
  Measured in the browser at 180 ft: about 10 dB under your own. All of it Claude's numbers; not heard by Finn.
- Sounds on foot (2026-12-19, from the list of next adds: "footsteps on gravel, leaves, wood; kickstand click; can crack"): made in
  sound.js, no new recordings. A footstep each stride on foot (`footstep(kind, run)`, louder running): gravel crunch, leaves rustling under
  the trees (`woodsAt`), hollow boards on a covered bridge or a skinny, a click on road, rock or ice, mud squelch, splash, snow crunch.
  The kickstand clicks down when the bike is stood on it and up when you get on; opening a beer cracks the can, lighting a cigarette
  strikes a lighter (`openOne` in activities.js). Measured with `sound.level()` (peaks 0.004 to 0.03, a coin 0.034); not heard.
- Sound overhaul (Finn, 2026-12-20: "a full kind of overhaul on the sound design ... search for really good bike riding, shifting sounds ...
  or generate sounds"): Freesound is reachable only from Finn's own browser, so the riding textures are made in `src/soundkit.js`
  instead; the dirt and gravel roll loops stay (the recorded shift click stayed too, until the shift below). New: crunch banks replace the live
  noise grains (gravel, dirt, slickrock, grass, mud, snow lying on the trail, ice), pavement and slickrock have a roll loop of their own
  (they used to be a band of noise), skids are stick-slip loops (ploughing loose ground, scrubbing hard), brake pads hiss on a rim
  (louder wet) or a rotor (with the rotor's holes buzzing, `tune.disc`; disc squeal is a higher, wavering howl), the chain is a real recording since 2026-12-24 (below), landings thump both tyres with the fork and spokes ringing,
  rim strikes tink, pedal strikes scrape (they used to be the missed-shift click), rocks and roots knock (`sound.rock(bike.rockHit)`),
  the shift is the bike's own shifter (Finn, 2026-12-20: "Make a better shift click"; it was one recorded click, `shift_5`, for every
  shifter, which now stands in only until the made ones are ready): `shifter` in soundkit.js by `tune.lever` (from `gearing`: trigger for
  Rapidfire and triggers, thumb, grip, barend, ratchet for SunTour Power Ratchet and Rivendell Silver, friction for a friction lever or an
  indexed one run in friction mode), pulling cable (a bigger cog, the big ring: pawl over the tooth, into the notch, paddle home) or letting
  it go (one lighter tick), the inner wire zipping through its housing; the chain then rides up the ramps onto a bigger cog or ring or
  drops onto a smaller one (`chainOn`; `b.shiftedUp` from physics.js says which), at the old click's loudness,
  the tyres pop as the bike leaves the ground, and wind buffets past about 25 km/h. Levels matched to the old mix by `tools/soundride.mjs`
  (pavement went from -43 to -37 dBFS, the rest within 2 dB); it makes fewer audio nodes than before (filters 11.5 a second to 2), and
  update() costs about 0.03 ms a frame more. Not heard by ear: Finn judges it.
- Tyres that don't loop (Finn, 2026-12-22: "The loop of the audio is kind of like jarring ... actually riding on dirt should sound satisfying and realistic"). Where older entries differ, this wins. Dirt was one 3 s clip of
  ride footage over and over, with nothing above 4.5 kHz. Now three real recordings of a mountain bike (dirt, gravel, road; 73 s, 860 KB, no more than the old three) are played by `src/tyres.js` in pieces of 1 to 2 s picked at
  random, melting into each other, one string for the front tyre and a quieter one for the back; two as loud blurred into a hiss. Every surface uses one of the three (`ROLL`), so the made-up pavement and slickrock loops
  are gone. A walk is a dull murmur with cracks in it, speed opens it up; it bites leaning, braking, sliding and in a dip, goes light over a crest, and every few metres is a little looser or smoother (`patch`). The 24 sharpest real
  cracks of dirt and of gravel took the place of soundkit's crunches, and go under feet, landings and skids. Loudness is within about 2 dB of before. Closest repeat in 19 s of steady dirt: 0.78 alike before (1 is the same), 0.05 now.
  The audio nodes went from 59 to 69 a second. Not heard by ear: Finn judges it.
- Riding sounds to have under your own music (Finn, 2026-12-22, of the tyres above: "a little too hissy, a little too crunchy, and a little too loud. Make it more like a nice background sound"; real tyres on "a nice, hard, smooth gravel road" are
  "just like delightful music"; wind "a very, very slight noise" that you hear "whipping when the wind is high or you're going into the wind"). Where older entries differ, this wins. Riding is 6 to 9 dB quieter and its peaks 12 dB lower: about -38 dBFS on dirt and gravel, peaks -22. The recordings play lower and
  darker (`ROLL`), their cracks are held down (`SOFT` in tyres.js), about a third as many loose cracks lie over them (`CRUNCHES`), and all the bike's sounds go through one shelf that takes the edge off (`mellow`). Birds and the woods go round it (`world`), a little quieter too.
  Wind is next to nothing on a still day at any speed (-60); into 16 mph it comes in swells of a fraction of a second (-49 to -36, `whips`), and with it behind you it goes. On an iPhone or iPad the game asks to play along with other audio (`audioSession`; not tried on one). Not heard by ear: Finn judges it.
  Then a step gentler (Finn, the same evening: "sound seems pretty good. Just make it a little more gentle"): all of it 2 to 3 dB quieter, the edge taken off a little more, a third fewer loose crunches. Dirt and gravel are about -40 dBFS, peaks -24.
  Then the wind in it (Finn, a little later: "still too much like wind kind of noise"): it was the tyres, 25 dB over any wind. A field recording has a steady rush under its pebbles, and that is what wind is. `still` in tools/make_rolls.py takes it out,
  so the three files are now the ground's own ticks and knocks with near silence between: the rush is 8 to 10 dB down, the peaks as they were, dirt and gravel about -44 dBFS. Brightness no longer wanders with `patch`. Wind is nothing at all on a still day and a third of what it was in a
  headwind; leaves and pines are under half. Don't let a steady band of noise back in under the riding. Not heard by ear.
  Then much quieter (Finn, the same night, with the volume at its lowest: "too loud with those rolling and stuff. It's mostly just the dirt sounds"): all that comes off the ground (tyres, crunches, skids, feet) is `GROUND` (0.45) of what it was, and the
  volume setting is squared (`loudness` in sound.js), so the usual 0.6 is 4 dB quieter for everything and the low end is really low; a slider set before keeps its place under the usual (`volSquared` in game.js). Steady dirt and gravel are about -55 dBFS, peaks -37. The character is as Finn liked it. Not heard by ear.
- A quieter, real chain (Finn, 2026-12-24: "make pedaling chain sound quieter, should be less loud than freehub maybe by a decent amount ... find a better sound for the chain while pedaling"). It is a public domain recording of a real chain going over its teeth (`sounds/chain_slow.mp3`, 28 links a second, and
  `chain_quick.mp3`, 50), played by tyres.js in random pieces like the tyres, faster or slower with your cadence and chainring (`CHAIN` in sound.js). A chain in good order is about 8 dB quieter than it was and 9 to 12 under an ordinary freehub; a worn-out one used to be louder than most freehubs and is now 13 dB
  down, 4 or more under the quietest hub that clicks, its squeak a quarter as strong. On dirt the tyres mostly cover it. Keep `CHAIN.LOUD` under the hubs. Finn on it, 2026-12-24: "after on chain is better", so keep its character.
- A real freehub (Finn, 2026-12-24: "improve freehub too"). It was a made-up click, and over about 70 clicks a second a plain saw-toothed tone faded in instead, so a Hope or a King turned to a hum and dropped 5 dB just when it should sing. Now every click is a real one, cut out of a
  public domain recording of a freewheel (`sounds/hub_tick.wav` for the quiet hubs, `hub_ratchet.wav`, closer and ringing longer, for those with `loud` 0.9 and up), and `src/freehub.js` lays them round the hub's own ratchet: each tooth keeps its click, loudness and place, so a slow wheel ticks a
  pattern that comes round every turn, and a fine-toothed hub runs together into its buzz by itself. The catalogue's `points`, `pitch` and `loud` still say how each hub sounds; `loud` alone now says how loud, and all get 1 to 2 dB louder with speed. Measured (dB, A-weighted, at 9 and 18 mph): XTR -74 and -73,
  LX -72 and -71, White Industries -69 and -68, Chris King -68 and -67 (was -73 and -72), Hope -66 and -65 (was -66 and -71); the chain is at -81. Made-up clicks stand in until the recording has loaded. Guesses: hubs with hundreds of points are heard by the tooth, not the pawl (`teeth`), and how far a click is
  pitched towards the hub's own (`rate`). Don't put a steady tone or noise back for speed. Finn on it, the same day: "New FreeHub sounds sound pretty good"; the levels here were changed at once, below.
- The freehubs balanced (Finn, 2026-12-24: "some hubs should be louder than others ... the really basic hubs ... are generally not super loud. They just have like a nice like clicking kind of shimmering thing ... make sure these aren't like way too loud. Make sure it's all balanced with the sound of the dirt and the wind").
  Basic hubs (`loud` under 0.9) are 3 to 4 dB quieter at a trail pace, and each click is softer at the front with a faint ring after it (`shimmer` in freehub.js), a little off the last one's, still going when the next lands. `STEEP` widens the gap: an LX is about 8 dB under a Hope (it was 7), an XTR 10. The loud ones came down 1 to 3 dB at a walk
  and trail pace. All climb more with speed (`QUICKER`), because the dirt does. Measured (dB, A-weighted, at 7, 13 and 22 mph): dirt -60, -58, -56; pavement -72, -67, -65; wind in the open about -70; Hope -69, -66, -64; Chris King -72, -69, -67; LX -76, -74, -72; XTR -79, -77, -75; the chain -81. So every hub is under the dirt, the basic ones
  about level with it in the high notes where a click is heard. The ring's pitches and length are guesses. Not heard by ear.
