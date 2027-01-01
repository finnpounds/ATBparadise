# On foot

Walking, first person, using places on foot, towers, teleport disc, and the first off-the-bike games' shared rules.

- Off the bike (Finn approved 2026-12-17): Enter or d-pad left/right at a tee, the range's mat, the kendama bench (within 5 m, at up to
  6 m/s) opens a start card (`openMenu` in activities.js; options are `{ label, note, go }`, picked with
  Space/1 or Cross, 2 or Triangle; Esc or Circle closes it).
  On foot (Finn, 2026-12-19: "hop off the bike and sort of access your inventory... walk around when you get off a bike... lean your
  bike up on a tree... add option for kickstand"): stopped away from any game, or pushing or carrying the bike under 2.5 m/s (Finn:
  "shouldered walking the bike... put the bike down somewhere"), the action button (or H) puts you on your feet
  (`mode.kind === 'foot'`, `afoot`). The bike is leaned on the nearest trunk within 2.6 m (moved alongside it, `lean` ±0.27 towards
  it), else stood on its kickstand (`b.onStand`; a single leg leans it 0.12 left, a double stands it upright), else laid down drive
  side up (`lean` -1.45); `parkPose` in main.js puts it back as it was when you get on. How you move and which button does what:
  see On foot like an adventure game, below. With "Walk back to it" picked, 150 m from the bike at most; else B, or L2 with nothing in hand that aims (Quick hands on foot, below), held half a second brings the bike to where you stand and puts you on it (Finn, 2026-12-20: "a button to teleport your bike to you", `bikeHere`). You walk back to get on (Finn, 2026-12-19): △, E, Circle or Esc within 2.2 m of the bike; away from it,
  Esc or Options opens the settings, whose "Stuck? Back to a path" button reads "Back to the bike" on foot (`backToBike`) and puts you on it. The bag (Square,
  Tab, I or R) is a grid of tiles, four across: coffee, beer, cigarettes, each disc, each slingshot or gun, the kendama, empties;
  greyed with what it takes when you have none. Whatever is picked starts where you stand (`place()`) and ends back on foot.
  A disc, slingshot or gun, or the kendama can be carried (Finn, 2026-12-19: "equip it as your thing that you use when you're off the
  bike"): △ or F on its tile (`gear.hand`, and `gear.disc`/`gear.sling`); using a tile carries it too. R2, a click or F uses what is in hand. A beer or a cigarette from the bag is opened and carried as you walk (no break screen): V or N
  (L3 on a controller) takes a sip or a drag, the can drawn in hand ('foot' is one of `SIDE_GAMES`); Set up camp and Quick camp are tiles too (docs/nights.md, "Set up camp by hand").
  Kickstands are a slot (`kickstand`, Cargo tab: Greenfield, Pletscher Comp and Multi, Ursus Jumbo), three lost in the woods per map
  (appended stashes, own dice), sold where cargo parts are.
  The leg folds back along the stay when you ride off. Its pivots (`kick`) must be kept out of the bake at the end of `buildBike`, as the pedals
  are: until 2026-12-24 they weren't, and the leg stayed down on every bike. One more draw call on your own bike (two for a double).
  Hopping off anywhere (Finn, 2026-12-19: "hop off the bike and choose from your discs or guns... throw or shoot... same with kendama"):
  from the bag on foot: throw a disc, set up some cans and shoot, play kendama, or coffee, a beer or a smoke. A disc is thrown
  from where you stand as in disc golf, for as long as you like (`mode.field`): each throw says how far, and the longest with each
  disc is kept (`state.fieldBest`). Cans: `setUpCans` in venues.js stakes two to four targets out, the nearest at 10 m, straight ahead
  or swung round to open ground, never towards a shopkeeper or a dominoes player, and only where every slingshot and gun can hit each
  with its mark (check.mjs: room at most trail corners on every map); they stand back up each time all are down, with no count of shots.
  Kendama is played where you stand (you carry one); goals and bests are the same as at the bench.
  Empties and litter (Finn, 2026-12-19: "when you have beer cans, you should be able to set them up in the forest and shoot them... pick
  up cans and stuff, and that gives you points"): a beer drunk leaves an empty can in the bag (`state.empties`, in `drink()`), and with
  any empties the cans you set up are your beer cans (they go back in the bag). `LITTER` in world.js: 60 cans, bottles and wrappers per
  map just off the trails (own dice, appended last); ride or walk over one under 5 m/s to pick it up (`state.litter`): a cap every
  fifth, 10 more for the lot, and a picked-up beer can is another empty. Shown on the minimap within 40 m; counted on the Book tab. The range offers practice (five cans now, no clock) or the biathlon race.
  Shooting (Finn, 2026-12-17: "make the can shooting better") is first person with a reticle. The five targets stand on posts at
  10, 14, 18, 24 and 30 m (2026-12-18, "have the targets be at different distances"): cans, a paint tin, steel plates that ring
  (`LAYOUTS`/`TARGETS` in venues.js; RANGE.cans are target centres). The slingshot is sighted in at 10 m (`sightIn`) and the reticle
  has a mark under the dot for each farther target (`holdover` in throws.js); check.mjs checks every mark with every slingshot. Hold to draw (0.7 s, the view
  closes in), let go to shoot; the aim drifts a little (less with a better slingshot, more after 1.5 s at full draw). Mouse aims once
  the view is clicked (pointer lock); R2 or the right stick pulled down (as in disc golf) draws too. Each miss says how far high/low/left/right; hit cans tumble,
  bounce and rattle; the last one goes in slow motion.
  The same button gives up the race being ridden (a sprint or the biathlon); a sprint given up starts again only when you ride through its gate again. Aim with A D W S or the left stick, hold Space or
  Cross to draw the power (it rises and falls), Esc or Circle to get back on. The bike waits while you are off it.
  Kendama by the water: a bench (`KENDAMA` in venues.js), after Finn's kendama projects (Trick Space ids, states, lines). First
  person since 2026-12-18 (Finn: "first-person kendama... a button for throwing the thing up... pull the stick back, it'll put spike
  up... forward, base cup up... left, small cup"): one button tosses; the stick is the wrist (centred big cup, back spike, forward base
  cup, left small cup) and turns the ken only while the tama is off it, in `TURN` (0.2 s); whatever is up catches it once the ken is
  most of the way round (check.mjs: a pass is 350 ms in the air and the stick can move as late as about 150 ms before the catch).
  A toss pressed up to 0.15 s before a landing is kept, so moshikame is a rhythm. The juggle button (□ / R) tosses high and kenflips
  the ken (again in the air for a double). On the spike the hole has to be down (a swinging tama misses); off the spike it spins once
  (earth turn). Tama grip: toss for a lighthouse (balance with the stick), stick forward for an airplane, toss from a lighthouse to fall
  in. Lines (Around Japan, Around the World) are called out, moshikame counted, 12 goals pay once (`state.kendamaDone`; old saves
  keep theirs). A ring on the cup coming up shows green once it will catch; first-visit cues run until four passes (`state.kendamaFP`).
  Places to play show on both maps as icons in white discs (`icon` on a mark).
  While playing, the controls for it (keyboard or controller, whichever is in use) sit along the bottom. The race being
  ridden lights up on the minimap: the sprint ahead (blue), the biathlon's way to the flag (red), the line to the basket (yellow).
- First person (Finn, 2026-12-19: "an option ... for first person mode on the bike ... and when you're doing the activities ... I like the
  third person as well"): two settings since 2026-12-21, View on the bike and View off the bike
  (`settings.viewRide`, `viewFoot`; src/views.js), both third person by default; the old single box (`firstPerson`) counts for both until one is picked. On the bike it is a helmet camera (Finn, 2026-12-19: "a little
  farther back ... see the handlebars and ... your knees just a little tiny bit, like a first-person cycling video on YouTube"):
  `userData.eye` in bikeMesh.js sits 35 cm over and 34 cm behind the head, riding on the body (standing and soaking bumps move it), looking
  the chase camera's way 29° down (`FP` in main.js, `window.fp`), tipped with the slope and rolled with a third of the lean, 90° tall. Head
  and cap are hidden (`userData.hide`), and so is the torso (`userData.torso`: chest, hips, collar and the rest of the body group but the
  limbs; Finn, 2026-12-20: "the belly of the rider is kind of in the way ... you should just see the knees and the hands"): the bars, hands,
  arms and the knees at the top of the stroke show at the bottom of the view, and the figure's arms (`list.cut` in `bone2`: the top third,
  since 2026-12-26 all of it, see below; Finn, same day: "the shoulders still look like they're a little bit in the way ... just the arms").
  Your arms since 2026-12-26 (Finn: "no floating arms, no nonsense ... something I want to fix across the game"): the camera is over and behind the head, so the figure's upper arms ended in mid-air. `seenByYou` in bikeMesh.js
  puts ownarm.js arms in their place, which go back past the elbow and out of the bottom of the picture, and a real hand (`makeOwnHand`) when one is off the bar for a wave or a sip. On the bike the legs end in the whole of
  your shorts and a plain middle in your shirt's color, which runs to a point straight under your eyes (`makeMiddle` in ownarm.js, `underEyes` in bikeMesh.js; Finn, 2027-01-01: "legs need to extend down a little bit more in first person
  mode. It's still disembodied legs effect"). Before, they were cut off at the saddle, which showed whenever the front wheel came up. It is below the picture on level ground (check.mjs), so the belly is still not in the way. Your upper arms come from there
  too with the front wheel well up or when you look round to a side. Its width is a guess; seen in stills only. On foot `ownLimb` in activities.js does the same over the figure's own pose. Seen in stills only. On foot only the head is hidden.
  Each hand has two fingers on the brake lever, pulled in with that brake (`b.pull`, set by main.js: right hand rear, left front), and a
  thumb that flicks at each shift (right rear, left front); looks only, in third person too. Off the bike: disc golf from
  your eyes (watching the disc from where you threw), mini golf crouched 1.6 m behind the ball, coffee and breaks from your eyes.
  On foot you are drawn by riderMesh.js's `dressRider`, as on the bike (Finn: "the character should just be rendered like significantly
  better, so you can like look at the outfit"): your clothes, hair and height, rebuilt when they change; only the head is hidden in first
  person, and the camera is fixed to the eye (no lag, which showed the shoulders). Arms on and off the bike bend at an elbow (`joint`,
  `bone2`). Shooting, kendama and dominoes were first person already; crashes are still watched from behind.
- On foot, better (Finn, 2026-12-20: "walk around like a third-person game ... hit a button to shoot ... just put cans down"): the
  camera rides over the right shoulder; a click locks the mouse to look round (Esc lets it go), J L I K or the right stick too.
  (Its buttons and camera were done again on 2026-12-21, next entry.) Whatever is in hand is used with R2, a click or F, without a card: a disc throws from where you stand
  (power held, the real wind), and since 2026-12-24 without stopping (Quick hands on foot, below), as does a slingshot or BB gun. With cans in hand
  (off the wheel, since 2026-12-28; it was R1 tapped) that puts one of your empties (or an old tin) down where you stand, or picks it up; they stay put till you ride off.
- Your body on foot (Finn, 2026-12-24, for the story: "an upgrade in, like, you know, all the playability and the animations and doing things in the game"; `src/bodywork.js`). It floated off the bike bolt upright, stood frozen, sat and stood in one frame, and put a can down without moving. Now a leg swings over the back wheel,
  a foot goes down first and the bike is held till you are off it, then laid down clear of your feet; getting on is the same backwards, from either side, the bike stood up as you do. Standing you breathe, shift your weight and look where the view looks. Sitting and getting up take about 0.4 s, with a step to a bench. You bend down for cans, finds,
  litter and fires (`reachDown(fn)`: fn as the hand gets there), throw a disc off your feet, and work with your whole body, both hands on an axe or a McLeod. In first person your eyes dip instead, with the hand reaching out. Anything new done by hand near the ground should call `reachDown`. No button is slower: you walk the moment you are off, and
  the jump is as it was. Nothing placed moved. Seen headless; not felt by Finn.
- Hands, knees and bedtime (Finn, 2026-12-24, the same ask as Your body on foot: "this good of a story deserves those refinements"; `src/aimhands.js`, more in bodywork.js). Everything you aim in first person is held in your own two hands, in your sleeves and gloves: raised from below, drawn, reloaded, cocked, pumped, kicked back. Lighting a fire you
  go down on one knee and it catches slowly; sat by it you toss a log on. Eating, you lean in to bite, tear it off and chew. Going to bed you walk to it, get in and lie down (tent, bag, hammock, a heap of leaves with no bag), and get up again in the morning; anything that opens by itself then waits for `activities.rising()`. Lying is `lying(s, k)`. New snack
  `sandwich` (`wild`: no shop sells it; the story hands it out), held in both hands (`both`). No action is longer in the buttons, but bedtime and waking take a few seconds more. Nothing placed moved. Seen headless; not felt by Finn, nor measured on a real GPU.
- On foot like an adventure game (Finn, 2026-12-21: "the transition from on and off the bike to be like incredibly smooth and intuitive ... just like
  really good intuitive third person adventure games ... Ratchet and Clank or Sly Cooper ... theoretically you could just like walk around the whole
  game with no bike"; "make all of that also translate equally well to playing in first person, including ... what the arms do ... arms and the
  fingers"). Wherever another entry says ✕/Space does something on foot, it is △ or E (Enter too) since this.
  Buttons: △/E does what is in front of you (the chip says it), ✕/Space only ever jumps, R2/click/F uses what is in hand, L1 (until you stop) or Shift held runs, d-pad or the
  wheel picks what is in hand (or its number on the keys, 1 to 9, 0 and -, shown on the hotbar while no controller is connected: `hotKey`; Finn, 2026-12-23), □/Tab the bag, R1/X held the wheel, tapped what you held before ("The wheel" below), R3/C sits (sat down: first person and back), ◯/B the bike (gets on, or calls it). Create, the touchpad and Options are as on the
  bike, and the maps follow you, not the bike. Shooting and throwing as you walk: Quick hands on foot, below. On touch there is an Act button and Hop.
  Moving (footwork.js): the stick strolls (1.7 m/s) up to a jog (4.2), L1 runs (6.4), with a little weight; a jump is 0.96 m held, less tapped, goes up to
  0.12 s after an edge or 0.14 s before landing. Rocks, logs and deadfall are stood on; a step of 0.45 m is walked up. `world.walkBlocked` is your own
  body (0.28 m), not the bike's. The camera follows from behind and swings gently round as you go, comes in at trunks, walls and banks, and is never in them.
  Off and on: stopped, one △; rolling, △ twice (or H) steps off at speed, the bike rolling on and lying down by itself and you running it out. Getting
  on is a short hop up (`mountUp`, `mode.mount`). The view glides between the two with no cut, and your bike's meshes are kept, not rebuilt, so there is no hitch.
  First person: arms swing with the stride, rise in a jump, and hold what is in hand with fingers round it (`makeHand`, `setHand` in riderMesh.js).
  Tours' steps now count on foot. check.mjs runs trails, charges trunks and walls, and tries the camera on every map. Seen headless with keys, a fake pad and
  touch; not felt by Finn: speeds, jump, how hard the camera follows. A walking lesson on Starling Island waits until Finn says this feels right.
- Places on foot (Finn, 2026-12-20: "you gotta be able to interact with shops etc from on foot"): walked up to a shopkeeper, someone by
  the trail, a broken-down rider, the bar's door, a lift's bottom or mid station, the station, a Loop Line halt, a glider launch, the
  helipad or a canoe, ✕/Space does what Enter does there on the bike, ahead of getting on a bike leant close by (`placeOnFoot` in main.js,
  fed through activities.js's `nearby` with `place: true`; the panel says what). What carries the bike (lift, ferry, train, railcar,
  helicopter, glider, canoe) first brings it to you and puts you on it (`activities.bring`, as L2 held does), then goes. The parts
  screen opened on foot is the shop of the workshop you walked up to (`openParts` reads `activities.standing()`).
  Everything else too (Finn, 2026-12-21: "can you interact with everything that you can interact with on the bike, just on foot"):
  a disc golf tee or lone hole, a mini golf tee, the kendama bench, the range, a shooting stand, a dominoes table (`venueAt` in
  activities.js, shared with the bike's `action()`), the group ride gathering or its halfway stop, a rider playing a game, a favour
  (a bonked rider's snack; Kai's climb brings the bike), a cat (petted since 2026-12-28: wildlife.md, "Petting the cats"), and a trail job. A game walked up to starts there and ends
  with you on foot, and leaves the bike where you left it (`park` is skipped while afoot); the biathlon brings the bike. While you walk,
  the world goes on as when riding (`footWorld` in main.js: riders, hangouts, the group ride, favours, animals, birds,
  yards built as you near them), and caps, litter, plates, summits, Pete's bag, hidden workshops and the map's fog
  are picked up or cleared where you walk (`collect`, shared with riding). A start card on foot whose choice starts nothing leaves you
  standing.
- Lookout towers to climb (Finn, 2026-12-23: "make the lookout towers have little stairs that you can walk up as the player. You get off your bike and walk up the lookout tower. Or maybe a little ladder or something"): all six, by walking, no button: the fire towers on
  Wrenchberg, Fells Island and Tallstem (stairs round the inside of the legs, 43 ft), Wright's Tower and the Torre di Guardia (stone steps winding up the outside, 32 ft), and Clearanceville's Ledge Ridge Fire Tower (stairs and a gallery round its walls, 46 ft).
  About 10 seconds up at a jog. Rails hold you, a jump goes over them (falls never hurt), and the paraglider opens off the top. Up there everything on foot works at that height (`ground` in activities.js asks `towerFloor`), what is on the grass is out of reach, and the
  bike called comes to the foot of the stairs. The stairs start on whichever side the ground meets the first step. `layTowers()` runs after `layMainStreet`, before `clearThings`, and only `standOn` and `walkBlocked` know of a tower, so nothing placed moved and the bike rides past as before.
  A new `firetower` or `stonetower` sight is climbable by itself. Lighthouses, steeples and silos are not. Seen headless; not felt by Finn.
- On foot, fleshed out, and nights anywhere (Finn, 2026-12-21: "a full comb over the first person interface ... like Minecraft ... you
  logically would get off your bike and be able to do something"; "teleport your bike back to you, like Skate 3 style ... turn on and off
  in settings"; "anytime it's the night ... the tent ... make a fire ... an axe ... firewood ... cook some fish"). On foot a hotbar sits
  at the bottom (`hotEl` in activities.js: hands free, each disc, slingshot or gun, the kendama, the axe, camera, binoculars, rod; d-pad
  left/right or the mouse wheel moves it, a click or tap picks), a chip under the middle says what △ and R2 do here, and first person has
  a dot in the middle. The bike comes to you (`settings.bikeCall`, Riding heading, "Bike comes to you"): Skate style (the default: Circle,
  or B tapped, anywhere on foot, no distance limit), Held (B held, or L2 with nothing in hand that aims) or Walk back to it (150 m leash, no call). The axe
  (Gränsfors Bruk Small Forest Axe, a trail tool, 10 caps) is carried from the hotbar: R2 or a click by a wild tree (`fellable` in camp.js:
  pine or broadleaf, not planted, not in town) swings it (`fellStrokes`), the tree falls away from you and leaves `state.wood` armfuls
  (`fellWood`, at most `WOOD_MAX` 12, rider save). Felling is for this visit only: `world.fellTree` takes it out of the collision buckets and
  main.js's `fellTreeMesh` zeroes its instances, so nothing placed moves and it stands again next load. Pick up sticks (bag, under the
  trees) gives 2. Make a fire (bag, `FIRE_WOOD` 3, `fireable`: not water, road or town) lights your own (`ownFire`, a ring and flames),
  `BURN` 80 s an armful, stoked with Put wood on, out when you ride off or walk 60 m away. At night (day and night on) the bag opens with
  Quick camp (Make camp until 2026-12-28; shelter pitched by your fire), Sleep under the stars (`STARS` in camp.js: rest 0.6, 0.75 with a sleeping bag; no shelter
  needed) and the fire tiles. Fishing: △/2 on a landed fish keeps it (`SNACKS.fish`, `pantry.meal.fish`, `CREEL` 4; a lunker always goes
  back); sat by your fire or at camp, the fish tile roasts it on a stick (no stove needed, `canCook(..., { fire })`), six bites.
  Headless only; not felt by Finn: swing count, fire length, hotbar size, the call's whoosh.
- Teleport disc (Finn, 2026-12-22: "works like the ender pearl ... in explore mode you should just always have one in your bag"; "throw a normal disk first ... and then commit to the same line
  with the teleport disk"; "have a button to switch on teleport mode for disks for traversal"; `src/teleport.js`). It is a mode of the discs you have, not another disc: on foot with one in hand, R1 (tapped), X or
  Swap switches it (`gear.warp`; with anything else in hand it is what you held before, "The wheel" below), and the bag has a tile. Off, a throw is the scout and its line is kept (`scout` in activities.js, scatter and wind too). On, thrown from within 2.5 m
  of there and looking the same way, one press sends it down that very line; from anywhere else you aim and draw as usual. The camera goes along behind the disc and you are walking where it stops, or the nearest clear
  spot (`landAt`); in deep water you swim, and may throw again from there. Off the map, or past the leash of "Walk back to it", the disc comes back and you stay. The bike is called as ever (◯, B). A disc thrown on foot flies up to
  40 s (`FLIES`), so one off a summit gets down. No caps, and no longest-throw record. Since 2026-12-28 Explore opens it with one 150 ft throw, on the disc's own small tree (docs/skill-tree.md); `hasTeleport` is the one gate, open in the stories. check.mjs throws it on every map. Seen headless with keys and a fake pad; not felt by Finn.
  Since 2026-12-25 guns do it too: R1 or X while aiming one (docs/shooting.md, "Brass out in the country").
- Quick hands on foot (Finn, 2026-12-24: "I also really like the first person shooter controls. It'd be cool to ... have something like that for just the third person or the first person off the map experience. Like if you're able to shoot
  and throw and smoke and do all that stuff, like much easier"; `src/quickhands.js` has the sums and the wheel, `handsFirst`, `handsThen`, `discHand` and `discsFly` in activities.js run it). Paintball's controls everywhere on foot, the same in third and first person: what is in hand works while you walk, with no mode to go into or come out of.
  R2, a click or F: a slingshot or bow draws held and shoots let go, a gun fires (a lever, pump or crossbow works itself), a disc charges and is thrown let go (0.3 of full power for a tap, all of it at 0.75 s, flat, backhand, up to four in the air), and a beer, smoke, snack or coffee picked in the hotbar is sipped, smoked or eaten for as
  long as it is held. L2, the right mouse button or Q held: down the sights over the shoulder or from your eyes, at half pace; with a disc it is the old careful throw, till you let go. While aiming, △ takes the next one you own (on the keys, the number of what is already in hand). R1 held is the wheel ("The wheel" below).
  What moved: L2 called the bike and now does only with nothing in hand that aims (◯ and B still do); R1's teleport switch goes as it is let go (its can moved into the hand, 2026-12-28); the right mouse button aims instead of firing; Q no longer runs; ◯ no longer lowers a slingshot, since nothing is raised. Your own rifle and shotgun still have their own view (docs/shooting.md).
  A shot goes where the crosshair is, whatever the view: the eye is turned onto what the camera sees (`crosshairOn`, `shotAt`), cans you put down and a dare's bell count from close by, and check.mjs shoots every one of them. A can can be knocked over with a disc too. With the flight line setting off, a charge shows only the dashes out of the hand, as in disc golf.
  Must not break: a drag held keeps □ and L3 for the smoke tricks; a drink at the lips keeps the hands from shooting; things in the air go on through the bag and a seat (`discsFly` is stepped first in `footFrame`); the ranges, matches with riders and "set up cans" still use `shootFrame`. On a touch screen a disc still takes the whole view to throw.
  Guesses: the charge time, how long it stays up (`HOT`), scatter from the hip, half pace, how much the stick slows by a can (0.55), the zoom. Played headless with a fake pad, keys and mouse, in both views; not felt by Finn.
- R1 swaps (Finn, 2026-12-28: "make it so that on foot tapping r1 quick cycles between things"; and "but when you have the disc r1 is teleport on/off"). A tap of R1 (X on the keys, Swap on a touch screen) puts something else in your hands at once, with a small sign of what it is and what the next tap brings (`swapHand`, `swapSay` in activities.js). Since the wheel (below) that is the thing you held before; with nothing held before, the next of the round.
  The round is empty hands, disc, slingshot, rifle, shotgun, kendama, rod, as far as you own them (`ROUND`, `nextInHand` in quickhands.js, checked in check.mjs). The axe, camera, binoculars, phone, glider, drinks and cans are on the wheel, the d-pad and the number keys only, to keep it short; from one of those the round starts at empty hands. With none of the round to hold, it goes round what there is.
  With a disc that teleports, a tap is still the teleport switch. The way on from it is R1 held: the wheel. Aiming a gun or slingshot, a tap is still the teleport shots switch once you have it. In a kendama game R1 is the stall as before; the tap is only while you walk about.
  Cans were on that tap. They are now something to hold ("Cans", last on the wheel): R2 puts one down, picks one up or stands it up, as the chip says.
  Guesses, not judged by Finn: what is in the round and its order, the sign's 1.6 s (`SWAP_SHOWN`), cans on the wheel. Played headless with a fake pad, keys and touch.
- The phone: Wheels and parts by post (Finn, 2026-12-24: "when you pull out the phone in the game, you can scroll reels ... maybe not exactly Instagram Reels for the name ... Just making like a bunch of
  silly little videos could be a fun little project to be watched on the phone screen, so that you can like post up and sit at a sunset and scroll reels, or like order bike parts online and just like drink and smoke and chill").
  On foot or sat down: G, d-pad left when sat, the hotbar's 📱 (R2, click, F) or the bag. It is held up at the right of the screen (the left on a touch screen, clear of the buttons) with the world going on beside it. From the saddle
  it is still a card (`phone()` in main.js); its two new rows get you off first. Its pages: Wheels, Long Tail Parts, Calls (`calls()`: the helicopter; the messenger and mailbox rows went on 2027-01-01; dead until the story's phone box is mended;
  Wheels and the shop work without it), and sound on or off.
  Buttons with it out (`cell.frame` takes them and hands back the rest): stick, d-pad, arrows, wheel or swipe for the next; ✕ or Space likes, or picks; △ or F the comments; ◯ or Esc back. Looking round (right stick), R3, L3 and V N Y T
  still work, so you sip and smoke with it out. □ and L3 held together stay the smoke tricks'. It lies in the free hand (`cellHeld`, posed as `calling` when dialling): with a drink and a smoke both going the smoke is only drawn coming up for a drag.
  In first person only the phone on the screen is drawn.
  26 videos, an advert every seventh for something the shop has now, and once, twelve in with the sun going down, one that tells you to look up. Every one comes once before any comes again; liking brings its kind forward. One is your own bike being
  reviewed, one is you, from behind, scrolling. To add one: a line in `REELS` and a scene of the same id; everything in a scene follows from t.
  Drawing: only the one showing is drawn (two mid-swipe): 7 to 119 draw calls and 400 to 175,000 triangles, most of it bikes; the next is made a third of a second after you land on one, which costs a slow frame when it has a bike in it.
  Its materials are copies (`copyOf`), or the world's would be set up for both sets of lights every frame.
  Long Tail Parts: ten or so parts, changing when the shops' shelves do, never one you own, no better than a story game has reached (`cut`). Worth x 1.15 + 2 caps, four parcels at once at most, four minutes of play or a night to your shelf at home. All guesses.
  Saved: `state.wheels`, `state.mailorder` (both in `RIDER`). Seen headless with keys, a made-up pad and made-up touches. Not felt by Finn; the tunes and noises (plain tones, quiet) have not been heard; not measured on a real GPU.
- **One button to change what you hold** (Finn, 2026-12-29: "throwing discs from on foot feels a little clunky. Like, being able to throw them the normal way and then the aiming way comes up ... it could just be R1, like holding R1 to swap the thing. Could be the button reserved for just swapping the mode that you're in. And then the other buttons could be freed up for other things"). For a day it was a look down into your bag; it is the wheel since.
  What there is to go through (`rowOf`): discs, slingshots and bows, rifles, shotguns, the beers, smokes, snacks and coffees you carry (picking one is what is opened next: `now.want`, as in the bag's own page), the lures and flies your rod throws, your kendamas. With a controller the row of pictures along the bottom is gone in Explore too; it is there for the number keys, 4 s after a change. The d-pad still steps through it, with the small sign.
  Must not break: a throw in the air lives through the change of view (`walkOff`, `loosed`). Guesses, not felt by Finn: all the times.
- **The wheel** (Finn, 2026-12-29: "the R1 menu of looking into your bag is well-intentioned, but way too much. I think just like a nice-looking hot select wheel. And maybe it could just be... No, a triangle wouldn't make sense because it's triangle to interact. But yeah, I don't know, think about these button mappings").
  R1 held (X on the keys, Swap on a touch screen) puts up a bicycle wheel (`src/pickwheel.js`; its look is in screens.css, `#pickwheel`). A slot for each kind of thing you have, always in the same order (`WHEEL` and `slotsOf` in quickhands.js): empty hands at the bottom, then clockwise smokes, food and drink, kendama, discs, what shoots, the rod, what you ride (boards, skis, glider), the whistle for Story mode's horse or Explore's flaming steed (let go and it comes), tools (camera, binoculars, axe, phone). A kind you have nothing of has no slot.
  The right stick points, and stays where it was pointed when it springs back; the left stick goes on walking. D-pad ◀ ▶ is which one of that kind, shown in the hub with how many are left. Let go and it is yours. □ from the wheel is the whole bag; ◯ closes it with nothing changed. On the keys the mouse points and Q E or the mouse wheel pick which one; on a touch screen a finger touches a slot, or the middle for which one. The buttons are said under it the first three times (`told.wheel`).
  R1 tapped is what you held before (`handBefore`), so two things swap with one button. Claude's choice, in place of going round them all ("quick cycles between things", 12-28). With a disc that teleports a tap is still that switch, as Finn asked. △ was left alone, as Finn says. Sat down nothing changed: □ is the bag there, which Finn called "awesome". On the bike R1 is the gears.
  The pictures are the things' own models (`bagThing`), each drawn once to a see-through image by `cutOut` in thumbs.js while you walk about, one at a time, and again when its look changes (`picKey`). At a tee: docs/golf.md, "Picking a disc".
  Must not break: the world and your feet go on while it is up; one thing owned says so instead of opening; Mo's lesson keeps it shut. The slots and the pointing are checked in check.mjs. Played headless with a fake pad, keys and mouse, and a touch screen, in Explore and in a free hour of Story mode: 16.7 ms a frame with it up, two frames of 33 ms in the 8 s it first draws its pictures. Not felt by Finn.
- **What the buttons do is said once and goes** (Finn, the same message: "the button interfaces could be displayed on screen much better. Like, they pop up at first when you select it and then disappear. And then you could turn that option off in settings"). For 4 s after you pick a thing up (`HAND_SAID`), with no box. In a hobby it is the tips of `whisper.js`, each told twice and then never. Settings, "Button hints" (`settings.hints`, on unless turned off) silences both and the lessons of `howto.js`; turned on again they all start over (`settings.told` is emptied).
- **The dot goes when you get on** (Finn, 2027-01-01: "the little white dot from off the bike activities carries over back into the bike"). In Story mode and on a touch screen the dot is up without the hotbar, and just after a throw or a shot it has no words under it; `footUI` only put it away with one of those, so getting on then left it there for the ride. It now looks at the dot itself. Tried in the browser with a disc and a slingshot, back onto the bike straight after a throw.
