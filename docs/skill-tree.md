# The skill tree

An apple tree in your yard that teaches everything there is to do. Lessons on the bike at the start are in screens.md, Dana's bench in story.md.

- What it is (Finn, 2026-12-24: "what if there was like an actual skill tree in the game? How cool and fun would that be? And it could work with
  the quests and help you develop various things, and you could like learn how to do all the stuff in the game"; asked how much to build first,
  he took "All eight branches at once"). An apple trained flat on wires, five and a half meters wide, beside the shed on every island with a garage,
  so all of it reads from one spot. Eight branches of eight: Riding (Kai), Bikes (Dana), Kendama (Bea), Tricks (Remy),
  Camp (Ola), Aim (Sam), Slow days (June), Water and air (Dez) (`BOUGHS` in `src/skills.js`). A skill is a bud till it is done, a small green apple once it is, a big red one once it is
  down: by a lesson, or by doing it `enough` times on your own. Red and green differ in size as well, for whoever cannot tell the colors.
  Everything but his words is Claude's: the apple tree, the 64 skills, the teachers, all that is said, 15 caps a skill.
- What must not be broken: nothing on it locks or unlocks anything, and nothing of the rider's or the bike's changes with it, in Explore or a story.
  Nothing starts by itself. A save from before opens with what it can show already on the tree, unpaid. It goes with the rider (`skills` in `RIDER`),
  and an island without a thing (no glider, no berm) says so on its card; the next island may have it. Drinking and smoking are left off.
  It is not laid on the second story's days (`SECOND`).
- A lesson stays on the island you took it on (Finn, 2026-12-25, on Pinch Flats: "why am I getting a bike tutorial from kai on the fatbike island??").
  Until then one you had taken and not done moved to every island you came to, on purpose, so its teacher turned up by the nearest trail there.
  Now `place` (school.js) gives nothing on any island but `on.from`: no teacher, no star, and the mission book says which island they wait on. One already handed over
  still counts wherever you do it. To have it where you are, leave it on the tree and take it again. A lesson from before (no `stays`) is let go once, on loading (`letGo`).
- A lesson: picked on the tree, in the mission book (Skills to learn, in Challenges) or asked for where the teacher stands. Ride there; they say why, show it on
  their own bike or on foot with the camera theirs for it (`school.js` `eye`), and hand over; you do it `task` times, they say what is true about
  it, and the apple is red. Doing it before it is handed over does not end it. Your brakes are held while they talk and you aren't pedaling (you rolled off down
  the hill). What is shown is drawn by hand on the real ground (`schoolrides.js`), not ridden by the physics, so it always comes off. Boats, flying, camping and the
  like are told rather than shown.
- Counting (`tick`): `hit('id')` where a thing happens, or `read`, a number off the save that only grows. A new skill needs one of them, `ask`, `keep`,
  `how`, `task`, `enough` and a place in `HOW` (treespot.js), and goes in place of another: the drawing is made for eight by eight.
- Pumping counts by the press: each push of the legs is a pump once it has given 0.25 m/s (`rideSkills` in main.js). Counted by the stretch, as it was first,
  three dips pumped well ran together into one and the lesson could not be passed. Holding the button down counts nothing. Ridge and Gap has no
  rollers, so it is not taught there. Hopping a log counts once a second at most: the bounce on landing counted as a second hop.
- Where (`treespot.js`): the tree by search round the garage, set by hand on Homespoke (`BY_HAND`); lessons at the nearest of what they need. `lane` looks along
  the whole of a ride, over the thing, round and back on whichever hand is clear, before a spot is taken: teachers rode through trees on seven
  islands before it (2026-12-24). Laid by `layTree` just before `clearThings`, in main.js and check.mjs alike; it rolls no dice and moves nothing.
- Evenings: when a whole branch is red its teacher comes by one evening and hangs something on it. With all 64 red, everybody comes and there is a fire in the yard,
  once. One apple of a skill can be eaten a day, standing by the tree.
- Weight: the tree is 9,352 triangles bare; nobody but whoever is teaching is built for it. The party is eight riders and a fire, once.
- Not felt by Finn, all of it: how close the cameras stand, how long they talk, whether 15 caps is right, how many times is `enough` (guesses, every
  one). Tried in a browser with no graphics card and no sound: not on a real controller or phone, and nobody has heard it.
- **Things in place of apples** (Finn, 2026-12-27: "that beats apples"): `things: true` in createSchool, passed on to the tree close up. An empty loop, then bare wood, then in color (`treethings.js`, a thing for each skill by its id). On in Story mode, off everywhere else so far. A new skill needs a thing; check.mjs looks.
- `story` in createSchool: who the teachers are, how they look, why a branch is shut (`src/year/teachers.js`).
- **A small tree for each thing you use** (Finn, 2026-12-28: "skill trees for individual items"; "with enough horse progression you should unlock like a flaming steed"; "disc you should unlock teleport (maybe not after
  a ton of play)"; of the picture of eight of them: "skill trees look great. for kendama no moshikame. more skills even. cool abilities. I love hoverboard. some for the bike as well"). Read as one tree for each kind of thing, not for each single disc.
  Rules in `src/thingtrees.js`, one page of the skill tree screen in `src/thingview.js` (△ or T on the apple tree; "Disc skills" in the bag; L1 and R1 from thing to thing). A tree is data: `{ id, name, icon, color, magic, skills }`, twelve skills at most, each with what
  to do, what it grows from (`needs`) and `got(state)`, read off the save. Earned by doing, never bought, and what a save holds already counts, said on one card the first time (`state.things`). A skill with `gives` unlocks an ability and is drawn big.
  So the apple tree teaches and locks nothing, and these are where something is unlocked. Explore, and Story mode once it opens one (below, Switches); the other told stories have no such page.
  The disc is the first: a throw of 150 ft opens teleport (guns' teleport shots with it), and the top lets the stick bend the disc in the air on teleport, the camera coming round behind it (`steer` in teleport.js).
  The steps, the steering and every number are Claude's; not felt by Finn. A save that only ever threw on teleport has no longest throw kept, so it has to throw one 150 ft first.
- **The bike's small tree** (Finn, 2026-12-28: "some for the bike as well"; "skill tree for bike as well"; "cool abilities"): eleven skills, all counted by riding that was already kept (`records`, `trickList`, `trickLine`, `odo`). Four give you something:
  flowers behind your wheels (3 miles), a second hop in the air (1.4 s of air), water that holds you up over 13 mph (35 mph), and at the top a second hop kept held that lays a road of light for 3 s. What they do is `src/bikemagic.js`, how they look `src/bikemagicMesh.js`.
  They sit on top of the riding: physics.js is untouched, and the bike sees a world (`magic.world`) that differs only on water, while you skim it. Off in a sprint, an alleycat, a race, a dare and on the rail bike; a trail ridden with one in it isn't timed, and air with a second hop in it is no record.
  Each can be switched off on its page (✕ or Enter; `flick`). Must hold: with none unlocked nothing changes. Every number, and which skill gives what, is Claude's guess. Ridden headless with a fake pad on Homespoke; not felt or heard.
- **Switches** (`thingtrees.js`): `uses(state, tree, skill)` is what anything magic asks before it does it: unlocked, not switched off, nothing holding it. `hold(true)` turns all of them off and puts away what is drawn (scenes, puddles, timed races), `hold('skips')` only what skips distance or time (a side job),
  `hold(false)` lets go; never saved. In Story mode every tree is shut till `openTree(state, id, skill)`, which is safe to call twice and can light one skill, with those under it. The other told stories have no trees. Until Story mode opens the disc's, teleport there is open as it always was.
- **The horse's** is `TREE` in `horsetree.js`, on the same page; it announces its own (`own`). A save that meets a tree with skills already earned gets one card for all of them, once (`news`, `had`).
- **The board's small tree and the hoverboard** (Finn, 2026-12-28: "I love hoverboard"): nine skills off `state.skate`, for all three boards. The hoverboard is in the middle, after five tricks, five slides and 20 mph; the top makes a held push go on pushing, uphill too, to 45 mph.
  Hovering is `ground.lift` in boardground.js: the ground it rides is a hand's width over the land or the water, whichever is higher, with small lumps ironed out, and all of it counts as pavement. So it carves, slides, pops and grinds as on its wheels, and can be got on anywhere dry. Getting off over water puts you back on the last dry ground.
  The wheels turn flat and shine (`hover` in boardlook.js); a line of light is laid behind (`board` in bikemagicMesh.js). No rolling sound while it hovers. Must hold: with `lift` 0 nothing about the boards changes. Must not: feel the step where water meets the land (`ROUND`), which threw it 20 ft up. Ridden headless along Homespoke's shore; not felt by Finn.
- **The kendama's small tree** (Finn, 2026-12-28: "for kendama no moshikame. more skills even. cool abilities"): eleven skills off `kendamaDone` and the longest line, no moshikame anywhere. It gives a tail of light (`comet`), a moon round the ball for each move in the line (`moons`), and at the top moon gravity: the ball keeps 55% of its pace in the air.
  `src/kendamaMagic.js`, stepped by `kendamaFrame` in activities.js; kendama.js knows nothing of it, so what catches and what scores is the same. Off in a game with friends and while you watch somebody. The order and the numbers are guesses; how it plays with moon gravity is for Finn, who knows kendama, to say.
- **The skis', rod's, paraglider's and slingshot's small trees** (Claude's, 2026-12-28, under the same words of Finn's; Finn saw the first four of these in the picture and said "skill trees look great"). Which skills, how many of each and every number are guesses; none of it has been felt by Finn.
  - *Skis* (`skiMagic.js`, skiing.js): **summer snow** in the middle: with it `lies` is true anywhere but on water, so the skis come out of the bag in any month, and where no real snow lies they run on snow 0.7 deep laid ahead of the tips, which melts after 24 s. `season()` still asks for real snow, so racks and lifts are as they were. At the top, a held hop in the air comes down at 5 mph (`FLAKE`); that air is not counted for the tree. `state.ski` now counts `tricks` and the longest `air`.
  - *Rod* (`starfish.js`, angling.js): after dark (by the sun) the **lure glows** and bites come twice as often; at the top a **star falls** near your lure every 7 to 16 s with a line in, takes it, fights as a fish of that water would, and goes back up when let go. It is not in the log or `caught`; `fishing.stars` and `fishing.night` count.
  - *Paraglider* (paraglide.js, `whistleUp`): **R2, F or a click whistles** and warm air climbs with you at about 7 mph for 7 s, then 14 s before the next; at the top it lasts as long as you hold it. It fades out by 1,050 ft above the ground. The button that opened the wing has to be let go first.
  - *Slingshot* (activities.js, `mark` and `bend`; also BB guns, bows and rifles on foot): **teleport shots** moved here from the disc's tree, for six hits. They were open to everybody, so a save that had ever switched them keeps them (`gear.warpShot` set). At the top a shot within 20 degrees of a target bends to it over its last 20 yards; not at the ranges, in a match or a race. `gear.marks` counts hits, the farthest and the most in a row.
  - Found on the way: on Homespoke, the one map with a tide, 92% of the water took no cast (`decked` in fishing.js measured the boards of a quay from the drawn sea bed). Fixed, with a line in check.mjs.
