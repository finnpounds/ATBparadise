# Skiing

- **Skis in winter (2026-12-26).** Finn: "Another big hobby I forgot to mention. skiing, it becomes winter and the trails look perfect. you know what to do. it works great with the longboard map. rails should work for everything." And of
  the boards, the same night: "nice handling dynamics that let you express the satisfying sensations of the activity with intuitive controls". Finn skis for fun and has not felt or heard any of this yet; every number is Claude's.
  - **Where.** Wherever snow lies (0.25 of a season's or more) on an island with ski runs: a rack of skis at every lift station (not the bike lifts), at each shop and at your shed. The action button puts them on, and takes them off again when you stand still
    away from a lift; the lift crew minds the bike and it is there where you take them off. Not offered in Second Best Day Ever and the stories like it. `?ski`, the start menu's "Ski Four Winds", is Explore on a save of its own, held in winter, at the top of the Sakura Run.
  - **Controls** are the bike's hands (`ridehands.js`): the stick or A and D lean, ✕ or W skates and then tucks, L2 or R2 or S brakes (skis across: a hockey stop), ◯ or Space held loads a jump and let go pops it, □ or Shift soaks up bumps and grabs in the air.
    In the air the stick spins you, and with ◯ held it flips you. Landing backwards is switch, and you ski on that way.
  - **How they ride** (`ski.js`). Lean falls into the turn and is thrown across from edge to edge. A turn as wide as the ski's own cut is carved and costs little speed; asked for tighter than that, or steered hard, the skis smear and it costs a lot. So the shape of your
    turns is your speed: on a 30% hill about 46 mph straight, 56 tucked, and under 10 in full tight turns. Half the stick at 22 mph is a clean arc of about 50 ft. A hockey stop from 27 mph takes about 40 ft on the flat, 60 on 30%.
    Friction (0.04 and up) and carving radius (sidecut times the cosine of the edge) are from Komissarov, "Dynamics of carving runs in alpine skiing" (2020); the rest is guessed and tried on made-up hills. Legs pushed at the right moment over rollers gain speed, as on the bike.
  - **Falls** are short: under-rotated, far too big a landing, sideways at speed, or into something hard. About two seconds, no harm done, nothing lost.
  - **The runs.** 44 of them on nine islands, 17 on Four Winds, one beside nearly every lift, 60 ft wide with combed snow and bamboo poles, marked as in America by their steepest 100 ft (over 70% is black, over 45% blue). `tools/skiruns.mjs` finds them; the
    game only reads `skiruns.js`. The trees within 26 ft of the middle are felled (`cutRuns`, last of the lay calls), all year round, as under the lifts: 1 to 2% of an island's trees, and nothing else moves. Rocks stay, and the combing goes round them.
    So Explore has open swaths beside its lifts in summer too; not in the stories, whose scenes were framed with those trees. No plowed bank is drawn across a run (`onRun`). A map can bring its own instead: `places.pistes`, `[{ n, w, pts: [x, z, ...] }]`, from the top down.
    The Bald Knob Chair and Coast Gondola on Four Winds, the East Upland Chair and the Lake Gondola have none: hills, cliffs or water in the way.
  - **The combed snow** is laid on the very points the near ground is drawn by (`nearSteps`, a metre apart). Change that grid and it will flicker or sink. Pieces are made one a frame within 190 m.
  - **Lifts on skis**: you sit on the chair with them on, stand them in the gondola's rack, and are towed standing by the T-bar (`skis` in lifts.js). At the top you slide off.
  - **Rails.** Skis slide every rail, log, ledge and wall in `world.GRINDS`, the same set as the bike (`railslide.js`): hop on, stick to one side to turn across it, hop or run off the end.
  - **One frame.** `skiFrame` in main.js, and `bike` is where the skier is, so the map, the riders, picking things up and saving all go on as they were. The bike itself is never stepped (`check.mjs` fails if anything but riding.js does). A run's best time, the fastest
    and the count are `state.ski`, which goes with the rider. No caps for a run; tricks pay as the bike's do.
  - Photographed headless; the sound was measured only (a hockey stop is the loudest thing, about three times a clean carve). check.mjs "Skiing" rides every run and rail.
  - Not built: moguls and a terrain park of its own (the skate island will have one), other skiers, choosing skis, ski clothes, touring up.
