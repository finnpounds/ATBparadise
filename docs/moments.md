# Moments: scenes you play in the story of the repairs

Finn, 2026-12-25, after playing the other two stories: "I love how good and fleshed out the stories have been. can we add that level of detail and charm to explore mode? the long story?" Of the plan (people with lives of
their own, scenes you play and not only watch, small moments nobody asked for, Little Ringham first and then every other island): "that sounds great. I like the size of the game, with all the maps and stuff". So nothing is
trimmed; the islands get charm instead. **Which scenes there are, every word, the cups and who does what are Claude's**, and nobody has judged feel, sound or pace.

- **What one is** (`src/moments.js`). Mend something in the repairs' story and, where the island has a scene for that order, 30 to 60 seconds with somebody in it plays in place of the short cutscene (`src/scenes.js`, which can still be watched from the settings).
  It is on the stage the other stories use (`playWorld` in second/outdoors.js, told who you are by its second argument), in your own game: your clothes, your bike, the island as it is. The game's own riders near the bike or the camera are hidden meanwhile,
  and so is the island's own figure of whoever is in the scene. The scene for the signal is the tea before the train, and the train's cutscene follows it.
- **Must not be broken:** what you mended is mended, saved and paid for before the scene starts, and nothing in the save waits on one. It can be skipped (pause, "Skip this scene"). Nothing in it can be failed. The hour, weather, wind, camera and bike are
  put back at the end; only `K.leave(x, z, heading)` moves the bike, for a scene that takes you somewhere (the lift). None in Explore, nor while riding with friends. Nobody says thank you on a card, nobody explains the extra cup, nobody is told a deadline.
- **Little Ringham's eight** (`src/ringhamMoments.js`): the shed (Hal, a kettle and one cup between two), the repair stand (Rosa and a bolt she has carried about), the path lamps (Priya on the back of your bike, reading a sentence a lamp, so ride slowly),
  the trail signs (Mo runs where your sign points), the footbridge (Walt throws nails, you catch and drive them), the little lift (up with Dee and half a sandwich, and it stops), the phone box (somebody rings and asks after the last two things you mended),
  the signal (tea for everybody on the platform, one cup over). Who rang is not said, and must not be.
- **The cups** (`src/cups.js`; drawn by `cupsOut` in repairMesh.js): whoever has tea with you leaves the cup in your shed. They stand on a shelf over the milk crates in the order things were mended, and there is always one more than there have been
  people: cream with a yellow stripe. It is the thread through all the islands. Nobody remarks on it.
- **How to write one.** An island's file exports `MOMENTS = { orderId: { name, *run(D, K) {...} } }` and has a line in `MOMENTS` in moments.js (`load`, `has`). `D` is second.md's outdoors stage, `K` is owners/scene.js's hands and holds with the helpers at the end of moments.js:
  `K.who(id, x, z, face)` somebody of the island, `K.hand()` your own hand in your own sleeve, `K.sun(h)` the hour by the sun (6 rises, 18 sets, any month), `K.choose([..])` things to say, `K.move(secs, f)`, `K.note(k, v)` kept in `state.work`, `K.show` what of the repair stands
  or moves meanwhile (repairMesh.js). Small things to hold are in `src/momentThings.js`. One small thing to do with your hands in each, that no other has; a person who wants something of their own; a last shot that is of the place. Holds under 4 s; the button named, and what it is for.
- **Looking at one:** `?test&map=tutorial`, then `moments.play('lamps')` in the console. `check.mjs` checks each order of the first chapter has a scene and a cup; it cannot play them. Played headless start to finish with a pad's buttons and two of them with the keys, by mending each thing in turn in a real chapter,
  from the bike and on foot, and skipped. Not tried by touch, on a graphics card or by ear.
