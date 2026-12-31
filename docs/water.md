# Fishing, boats and swimming

Fishing, canoes, the Oru, sailboats, rope swings, pond life, the shop dog, ambient sound.

- Fishing (Finn, 2026-12-19: "Fly rods, spin rods, lures, different kinds of fish ... pull out your fishing rod same way you can pull
  out your kendama ... in first person"): stopped within 14 m of water with a rod, the hop-off card offers Go fishing first. You stand on the
  bank in first person. Hold ✕/Space to load the rod and let go to cast (a gold ring shows where); a fly rod false-casts while held, one
  stroke a second, each adding 3.2 m of line, and let go on the back stroke it piles up and spooks the fish. Then fish it the lure's way
  (`how`): a worm sits under a bobber, spinners are reeled (hold), poppers and minnows twitched (□), streamers stripped (tap ✕), dry flies
  and nymphs drift with a stream's current. A take: nibbles then the bobber under, a knock on the rod, or a rise; then a big □
  comes up in the middle and there are 2.5 s to press it (`HOOK_TIME`; Finn, 2026-12-21: "The timing on fishing is brutal ... Just have square
  come up and you can press square"). Pressed early does nothing, and a missed bite never costs the worm. The fight (`createFight`): reel while it rests, not on its runs; the drag gives at 0.7 of the
  line, so a line parts only when you reel into a run or a jump; lean the stick against the run to tire it; two seconds slack and it falls
  off. Tenkara has no drag or reel and breaks on big fish. Seven rods (Zebco 33 to start; Featherlight, Ugly Stik, Redington 4wt and a surf rod sold at
  odd-numbered workshops; Fenglass 7wt and Tenkara Hane lie by the water on each map), 22 lures, baits and flies, nightcrawlers at every shop.
  Every fish goes back: 2 caps for a first of its kind, 1 for a personal best, 3 for a trophy, 10 for the map's lunker (one bite in 40 of
  its kind in its water). Bites at noon about every 20-30 s fished right, faster at dawn and dusk and in rain. `state.fishing`; Book tab.
  Ice fishing (with seasons): stopped on frozen water at least 0.7 m deep (`iceAt`), the card offers fishing on the ice. Hold ✕ to drill
  (about 3 s; holes stay open while you are there), then ✕ drops it down: bait (worms, shiners) goes on a tip-up whose flag springs up on
  a take; anything else is jigged on the rod, □ lifting it, and bites mostly come as it flutters back down (`presentation(..., { ice })`).
  `WINTER` in fishing.js says how much each fish feeds under the ice: perch, pickerel, crappie and trout keep on, bass hardly; nothing
  takes a floating lure. The fight is straight down the hole, no jumps, the fish showing as it comes up. Two lures were added for it,
  sold with the rest: a Swedish Pimple jigging spoon and shiners. check.mjs: a jig fished right gets a bite in 17-40 s through the ice.
  Fish you can see (Finn, 2026-12-20: "polarized sunglasses to see the fish under the water ... when you reel in ... intersect them and they
  get attracted to your lure if it's the right one. And NPCs tell you advice on like what lures to use by the river"): a school (`createSchool`,
  4-8 fish of the water's kinds) cruises in front of the bank; a lure that has sunk to where it swims, passing within `NOTICE` (3.5 m) of one,
  draws it by how keen it is (`keenness`: its biters() rate over a fish that is everywhere, so lure, how it is fished, hour and weather count);
  it follows, bursts the last metre and takes (`stepSchool`); the wrong lure, a stop, or reeling away from it and it gives up. Unseen fish still
  bite at 0.35 of the old rate. check.mjs: a Mepps reeled across a lake brings a fish in about 20 s of reeling, a dry fly dragged in none.
  Polarized glasses (`polar` in apparel.js: Flying Fisherman, Costa Del Mar Fantail; `tackle: true` keeps them out of racks, woods and riders)
  are sold with the tackle; worn, the water's glare and mirror drop within about 30 m (sky.js `polar`) and the school is drawn under the surface.
  Tackle is now sold at every other workshop and at the co-op, the bike shop and any shop with bait in its name (Finn couldn't buy fly rods:
  the town's shops and Four Winds' bait shop had none). Anglers (`anglers()`, up to three a map, rivers and brooks first; placed last, no dice)
  stand on banks with a rod; talking to one gives `advice()`: what's in that water and a spin lure and a fly for now, the next best each time.
  Reading the water (Finn, 2026-12-21: "the fishing simulator, like just put some real work into that"; all in fishing.js and angling.js):
  each bank has cover in front of it (`coverFor`: lily pads, weed beds, a fallen tree, boulders, by the kind of water), made from a hash of
  the bank's place (the same every visit) and drawn only while fishing, so nothing on the map moved. Most of the school holds by it, a lure
  fished by it gets up to 1.8x the bites and bigger fish (`coverBoost`), weeds and pads snag what isn't weedless or on top (`coverSnag`;
  the trick worm is weedless, and a new lure, the Booyah frog, walks over pads), and a hooked fish near cover runs for it: let it run in
  without leaning the rod against it and it wraps the line (`weeded`: □ pulls it out, more likely with a tired fish, or it breaks off).
  The season counts in open water: each fish has a temperature band (`LIKES_TEMP`) against the month's water (`WATER_TEMP`, streams
  cooler in summer), so trout are on in spring and autumn and bass in summer (`seasonFactor`, 0.35 to 1.25). Hatches (`HATCHES`,
  `hatchOdds`): Hendricksons in spring afternoons, caddis and sulphurs on summer evenings, Tricos on August mornings, likeliest on
  streams; rolled on arrival and every 90 s, lasting a few minutes; bugs dance over the water, trout and sunfish rise, a dry fly gets up
  to 3x the bites and one put down within 2 m of a fresh rise draws that fish. The drag is set in a fight (W S, the d-pad or the stick
  up and down; `DRAGS` 50-90%, `state.fishing.drag`, 70% as before): light takes longer, tight turns a fish but a big one's head shakes
  can part the line. With a controller, the take, the runs, the head shakes, jumps and a parted line rumble. Your hands are drawn on
  the rod (the left one cranks as you reel) and under a fish held up, and a fish let go swims off. Not felt by Finn yet.
- Fishing, how it looks and moves (Finn, 2026-12-24, for the story: "an upgrade in, like, you know, all the playability and the animations and doing things in the game"; `src/tackleMesh.js`, "How it all moves" in angling.js). Where older entries differ, this wins; the rules, bite times, buttons and pay are as they were.
  You have two whole arms in your own sleeves. The rod loads behind you and the lure goes off its bending tip, the bobber goes under with a gulp, a trout rolls over a dry fly, the rod bends and pumps in the fight and the left hand turns that reel's own handle or holds the fly line, a hooked fish jumps clear of the rod to its left, and a landed one
  swings up on the line into both hands, kicks now and then, and swims off when let go. On the ice a cranked auger drills the hole. Far fish are drawn up to 2.6 times life size (`farOff`), or nobody would see one jump at 60 ft. The cast, splashes, gulp, reel and drag are made in soundkit.js, quiet (`tackle()` has them made as the rod comes out).
  check.mjs plays an outing with every rod and fails if a hand, the rod's tip or the fish jumps between frames. Nothing placed moved. Seen headless; not felt or heard by Finn, nor measured on a real GPU.
- Salt water (Finn, 2026-12-28, of the review that proposed it: "The fishing update seems really good. I like everything that I saw in that note"). The sea was a lake to the
  fish: largemouth bass in the Pacific, on 13 islands of 17. A body now has `fish` beside `kind`: 'sea' for a sea, bay or sound (`isSea`, now in fishing.js), else its kind.
  `kind` is still 'lake' for the sea, since boats, swimming holes and the shore were placed by it: ask for `fish` when it is about fishing, and change neither. Nothing placed moved.
  Six fish live there and nowhere else: striped bass (dusk to dawn, `hours: 'dark'`), bluefish (`pack`: one landed and the rest bite 4 times as readily for 45 s; `teeth`: one in five
  bites the line through unless the lure is `metal`), mackerel (a pack too), black sea bass and fluke (`from`: they keep to deeper water, so cast far or go out in a boat), scup.
  They follow the tide (`tideAt`, high at 1 and 1 o'clock as main.js moves the water; 1.3 times the bites at high, 0.8 at low; `tideWord` says it as you arrive), on every
  island with a sea, also where the water isn't seen to move. The sea warms and cools half as much as a pond. No hatches. The lunker of those islands is now a striper, by its old name.
  For it: a Penn Battalion surf rod (34 caps, casts 144 ft), Spro bucktail, Kastmaster (`cast` 1.25, metal), Gibbs pencil popper, rubber eel (`night`: four times better after dark), clam strips,
  and a Lefty's Deceiver for the fly rod, sold wherever tackle is. The worms, shiners, Mepps and some others take a few sea fish, so nobody has to buy anything to fish there.
  Names are real for now and follow whatever is decided for the made-up ones (makers.md). Lengths, weights, trophies, bite rates and the teeth are guesses, not felt by Finn. Not built: a landing net.
- Fish of some islands (Finn, 2026-12-28: "more birds and fish if it makes sense"). Every island had the same 20 fish. Now 17 more (`SOME` in fishing.js, `isles` says where), one to five an island: tautog on the rocky home shores; lake trout, burbot, pike, walleye and channel catfish in the colder and slower
  lakes; Atlantic salmon, Arctic char and pollack on Loch Ring; cutthroat, coho and redtail surfperch out west; American shad; gilthead bream at Monte Cassetta; peacock bass, bonefish and bluefin trevally on the two warm islands. Salmon, coho and shad come only in their `run` of months.
  They bite what is already sold, so no new lure. `lives` is empty on an island where a fish isn't, so everything that asks where a fish lives needs no other test; ask `isIn(f, month)` for the season.
  Must not break: `EVERYWHERE` is still the 20, and the list, the count and what they pay go by it; the 17 have a line of their own in the Book, with what is still to catch where you are. A lesson's fish is never one with a run. Each lure must still win somewhere, so the pencil popper's gain on its day went from 2.3 to 2.6 and the beetle spin's from 2.1 to 2.3.
  check.mjs fishes for each on its island: at best 12 s (peacock bass) to 101 s (burbot on Spindle Creek) a bite. The Kastmaster is now never the very best on eight islands; its use is distance and `metal`. Guesses: every rate, size and trophy, and the liking for each lure. Seen headless, a pike caught by real casts on Loch Ring; not felt by Finn.
- Learning to fish (Finn, 2026-12-25, at the Captain's harbor in the second story: "it's really hard to catch fish by that pier ... on your first cast, like no matter what, you should catch a fish. Or like those first few ... should always bite. And then it walks you through how to reel the fish in").
  Your first three fish (`LESSONS` in fishing.js, by `state.fishing.total`) bite 2.5 s after any cast lands, whatever is tied on; a learner's cast goes to the nearest water, nothing snags, the bobber stays under until □ is pressed. The first can't be lost (`createFight`'s `sure`: long rests, no parted line, no thrown hook), about 20 s of reeling. Worn out it takes no more line (2026-12-29: barely reeled, one saltwater fish in ten took over two minutes, one five and a half; now 89 s at the most of 200).
  A card at the left says one step at a time (`step` in angling.js), the button and what to do: hold, let go, wait, "Let go!" while it runs or jumps, hold to reel with the feet to go, let it go. `window.fishing.teach()` starts the lesson over for somebody who has fished before, and hands over worms if there is nothing to tie on: the Captain does. Everywhere, not only in the story; after three it is as it was.
  Why that pier was hard: `bankNear` looks at the nearest water, which beside the Captain was the quay's corner with the shore 6 ft behind it, so casts landed on the bank. `faceWater` turns you to the most open water and steps you to the edge when what is in front is short, on every map; a lure no longer lands in the water under boards (`castable`). By the Captain △ is "drop a line in" until there is a fish; it was only "talk to the Captain" before. `bankNear` itself is as it was, since anglers and boats are placed by it.
  Fixed with it: facing some ways (a yaw past half a turn), a hooked fish was always held at the edge of the view, as its angle and yours were a full turn apart (`bearing`).
  Played headless with a controller's buttons; the pace of the lesson is a guess, not yet felt by Finn.
- Calling off a cast (Finn, 2026-12-27: "For fishing, there should be a button to cancel cast. Like, pull back the rod and then not cast"): with the rod back,
  ◯ / Esc / Menu eases it down again with the lure still on it (`back` in angling.js). It used to pack up the whole outing. It also works for 0.4 s after letting
  go, since the thumb that holds ✕ is the one that reaches for ◯, and a second press within 0.6 s doesn't pack up, as in golf. Both times are guesses, not yet felt by Finn.
- Boats (Finn, 2026-12-20: "hop in a canoe with your bike and maybe fish from the canoe or take it downstream ... Should be some boats
  sailing around. And you should be able to get in them. Maybe even like a folding kayak, like the Oru kayak ... find some high alpine lake
  and pop that thing in and boat around and like fly fish ... and then camp"): `src/boats.js` (rules) and `src/boating.js` (drawing,
  running). Canoes lie upside down on the bank at launches (`launches()`: the bigger lakes, ponds and quarries, and both ends of each river,
  where a trail comes nearest; not on water 120 m or more over the map's lowest, which is for the Oru; up to eight a map), free: Enter there
  puts one in, the bike laid across the thwarts, you at the stern. Paddle with W S or the stick (✕ full), turn with A D or the stick
  (a sweep turns it on the spot): 1.75 m/s flat out (the Oru 2.4), a stream's current carries you (fishing's flow x `CURRENT` 1.6), the wind
  drifts you a little, the bank stops you. Stream pieces don't quite meet at bends and roads cross them, so `afloat` is the land's water, a
  metre either side of it, the water's outline, or a ring where two pieces of a stream come within 6 m (`JOINS`); check.mjs paddles a canoe
  down each river from its upper put-in to its lower. The Oru Inlet (`ORU`, 45 caps, sold with the tackle; `state.boats.oru`, rider save) rides
  on the bike as a folded box (9.1 kg, packing.js kind `oru`; drawn at 0.7 of its real size: Finn, 2026-12-22, "should be a little smaller") and launches from the hop-off card wherever fishing's `bankNear` finds water
  (alpine lakes too), the bike lashed on its bow. Sailboats (`fleet()`: a daysailer on each lake of 2.5 ha or more, two on a big bay, four a
  map at most) sail rounds of marks on open water, heeling and easing their booms by the real wind; paddle alongside one and Enter climbs
  aboard: your boat is towed behind, you take the tiller and sail it on `sailing()` (nothing within 40 degrees of the wind, fastest on a beam
  reach, a little slower running; 0.8 + 0.6 x wind m/s at best), Enter again and you're back in your boat. Shift or □ afloat fishes from the
  boat (angling.js with `spot.seat`, the eye at the water's level; done fishing you're still afloat). Enter by a dry bank lands: the bike is
  set down ashore, a canoe left pulled up on the bank (gone once you're 300 m off), the Oru folded back onto the bike; then camp as anywhere.
  Fast travel, the train or back to a path puts the boat away (`abandon`). The paddle's sound (Finn, 2026-12-21: it "seems kind of annoying and not good"; it was a sine sliding up an octave
  twice a stroke) is made in soundkit.js as water makes it, bubbles ringing at their size's pitch over low churning noise:
  `paddleCatch` (the blade going in, then the pull's swirl), `paddleLift` (the blade coming out and its drips), and
  `hullLoop` (water along the hull, up with the boat's speed, a faint lapping when still); `sound.paddle(part, side,
  effort)` and `sound.hull(speed)`, from boating.js. tools/soundride.mjs ends with paddling as it was and as it is now
  (RMS -41 dBFS both, peak -20 to -23). Not heard by ear. Map marks 🛶 and ⛵. Frame rate: a boat is a handful of meshes,
  the sailboats are moved along their marks with no search, and the bank is looked for a few times a second.
  Dry inside (Finn, 2026-12-21: "water in the bottom of the canoe"): the pond's sheet runs through a hull, so each hull afloat has an
  unseen lid (`keepDry` in boating.js) that only sets the depth, drawn just before the water; a new boat's hull needs one too.
  The flow fix that came with it: a stream piece at the same level as its nearest neighbour took its current's direction from it and ran
  uphill (the top piece of Covered Bridge's Wild Branch); now the nearest piece at another level decides.
- Boats once a water freezes (Finn, 2026-12-30: "Sailboats still run on ice lakes"). A sailboat went round its marks whatever the season. Now, when its water is ice, it lies up on the bank near its round with the sails off, a canvas cover over
  the boom and stands under it (`berthFor` in boats.js finds the place, `layUp` in boating.js puts it there; solid, and off the map), and goes back to its round when the ice goes. Each water by itself: the Sound off Wrenchberg stays open and is sailed all winter.
  `fleet()` is looked for inside `world.asLaidOut`: opened in January, a game used to have no sailboats till it was loaded again. Canoes are not offered on ice. Out in a canoe, a sailboat or a motorboat when it freezes, you are
  put ashore, or back at the dock. Motorboats are gone in winter as before, and the bayou boat still goes over ice. How the covered boats look is Claude's; not yet seen by Finn.
- Boats and a water level that moves (Finn, 2026-12-31: "there's still a sailboat floating around in the dry sea area"). A sailboat kept the height its water had when the game opened. Now it goes down and up with it (the tide too), and when a lake has gone
  so low that its keel would touch somewhere on its round (`low` in boating.js, 0.9 m, a guess) it lies on the bank under its cover as for ice, till the water is back. `lakeTo` in main.js asks for that at once (`settle`), since the boats have no frame of their own in a scene. No canoe is offered on a dry bed.
  Boats with engines that are hidden, or more than 0.5 m off their water, are put on it at once (motoring.js): they rose 5 cm a second and could be under a filled lake for over a minute.
- The Oru, quicker and hands off (Finn, 2026-12-23: "double tap on the kayak to continue pedaling. Kayak speed should be a little faster. I'm talking about the Oru"): flat out 5.1 mph where it was 4.1. Cross twice keeps it paddling flat out, on the bike's own easy pedalling (`cruise` in `readPad`, the same setting);
  Cross again, a brake, the stick back, fishing or landing stops it. The canoes are as they were. Not felt by Finn.
- More life in the world (Finn, 2026-12-21: "just focus on ambient sound being nice in the game. I really like the idea of the fireflies
  and the frogs and stuff. Maybe add some turtles ... the shop dog would be nice. Yeah, do all of that"). Swimming holes: one to four rope
  swings on every map (🏊 on the maps). On foot at the rope, ✕/Space takes it and swings, ✕ again lets go; the stick back or forward in the
  air tucks a flip. The first swing at each pays 2 caps, each new kind of entry 1 to 8, all of a map's 10. Walking into water over your depth
  swims; frozen or cold water says no. Not in the day's 21 things (`ACTS`): it is shut in winter, which would break True Best Day Ever.
  Pond life: green frogs and bullfrogs on the banks near you (April to October) plop in when you come within 3 m and call on summer nights;
  painted turtles sun on 1 to 11 logs a map (mid-April to October, by day, dry) and slide off when you come close; a box turtle crosses a woods
  trail every 5 to 12 minutes of riding, and stopped by it Enter (or ✕ on foot) carries it over for a cap; fireflies from late May to early
  August, dusk to after midnight, dry, thickest over open grass. All but the fireflies go in the photo field guide, and the dog too.
  The shop dog (`DOGS` in dog.js names one a map: Ziggy on Four Winds): stop by the bike shop and it comes to say hello (a cap a restock);
  ride off and it follows the line you rode at up to 38 km/h, sits when you stop (✕ on foot pats it), and heads home after 1.8 km or seven
  minutes, or if you drop it by 100 m.
  Ambient sound: leaves, pines, lapping, brook, surf, rain (there was none), rain on water, crickets, katydids and peepers are loops made in
  soundkit.js, mixed by where the camera is and going on in every mode (off the bike the world used to fall silent). About 0.05 ms a frame for
  the animals. Seen headless; not heard, felt or run on a real GPU by anyone yet.
- Water in its banks (`src/sinkwater.js`; Finn, 2026-12-25: "Ponds also seem to like float out of the water. Same with rivers. Just like sink them
  a little bit"). The land is a coarse grid, so the bed cut for a stream pulls its banks down with it, and the water was left standing over the ground
  beside it: 0.75 m the length of the Ironwood River, 0.6 m on Wrenchberg's Town River. `sinkWaters()` runs late in main.js, once all that keeps off
  the water is placed and before layCozy, whose sauna dock is laid to the lake: waters of one name go down together until 19 of 20 spots on the bank
  stand 15 cm over the surface, at most 1.2 m and never so far that the usual bank is over 0.6 m. Tidal water stays, a stream stays over what it
  runs into, and a waterfall stays one. `w.y` itself changes, so the sheet, bed, ice, boats and fish agree; anything new that keeps a water's level
  from before then must be put right there, as the launches, rope swings, footbridges and falls are.
  Where a pond's low side still hung over (Mill Pond, Starling Pond) the ground is raised to a low bank (`world.raiseBanks`, up to 1.5 m, by whole
  metres, added last in `height`), clear of trails, bridges, buildings and finds. Left as they are: a waterfall's sides at its lip, and ground more
  than about 2 m under the water (the outlet of Maple Lake). check.mjs, "Water in its banks". The numbers were picked by eye from pictures; not yet seen by Finn.
- Where a canoe is put in (`launches()`), its height is that of the water under it. It was the height found from the bank, which on the Sakura River's lower launch was the top pool's, so the canoe began about 700 ft up in the air (2026-12-26). `check.mjs` compares the two on every map.
  The bank there is about 17 ft over the water, more than a boat lands on (2.5 m), so `landing()` also lets you out at any launch within 8 m, the way you put in.
- Boats with engines (`src/motors.js` rules, `src/marinas.js` where, `src/motorMesh.js` looks, `src/motoring.js` driving and everything aboard; Finn, 2026-12-27: "if there's a fishing
  town there need to be boats with motors on the back. maybe some of those, a bayou boat, and a jetski? maybe lobster boats that people chill on. boarding and swimming and such should
  all be fully fleshed out"). "Bayou boat" was read as an airboat: a flat hull with a fan in a cage. An outboard skiff (19 mph), the bayou boat (29, and over mud, flats, ice and low banks), a jet ski
  (38) and a 34 ft lobster boat (11). They are at docks on 17 islands (`PLACES`), every one there is to go to, and in Explore and the repairs' story, not the second one.
  - **The bayou boat, 2026-12-29** (Finn: "have some hovercraft style things for the swamp regions", "like bayou boats"; "cleaner prettier plane colors" for all that is drawn this way). Redrawn as the aircraft are (docs/planes.md): planked deck, two leather
    seats up high, a wooden airscrew in an eight-sided brass cage ("put the propeller in an octagon, not a circle"; of the colours, "these look wonderful"), two cloth rudders; one colour each and white. It goes over mud, reeds, any bank less than 3 ft over the water it was last on (`BANK`, `m.wl` in motors.js) and boardwalks (floors with `k: 'boards'`), lying along what is under it; docks still stop it.
    It slides: at full lock its nose points 50 to 60° off the way it goes and stays there, since the wind of going swings its tail round. A map puts them in its swamps with `AIRBOATS` in world.js, `[{ x, z, heading, n }]`, bow to the water, no dock (marinas.js). Not felt by Finn: the slide, the speed (29 mph), how it takes a bank.
  - The bayou boat backs up twice as hard as it did (`back` 0.25, was 0.12; Claude, 2026-12-29): nosed against a tree in Peeper Swamp it took five seconds to come 13 ft away. Not felt by Finn.
  - Driving: R2 / W ahead, L2 / S slows and backs up, left stick steers, right stick looks, ◯ hops the jet ski, □ fishes from the small ones once slow, L3 sips, △ does what is best there. The bike
    comes along lying in the skiff, the bayou boat or the lobster boat; the jet ski leaves it on the dock. Boats go home once you are 300 m off.
  - Lobster boats have two made-up people aboard each. You hop on from the dock or out of the water, walk the deck, sit, talk, are handed one beer, take the wheel, and haul traps by the orange floats
    (3 caps a keeper; two keepers get you a lobster roll). The pay, the 6 minutes a trap soaks and all their words are Claude's.
  - In and out of the water: off any deck, dock or boat you fall in with a splash and go under for a moment; △ climbs aboard a boat within 1.9 m or up on a dock. Thrown off the jet ski by hitting something
    hard or landing a hop sideways. Ridden off a dock (`dunk`), you go in and the bike is put back where it was last dry. ◯ does not bring the bike while you swim.
  - With the tide out a dock stands up to 7 ft over the water: whatever looks for one from down there goes through `fromAbove` in motors.js (world.js leaves out floors far over your head).
  - What must not be broken: `layMarinas()` runs last, with no dice, inside `world.asLaidOut` (high water, no ice), or an island opened in January gets no dock and one opened at low tide another. A deck
    that moves is `world.setDecks`, asked by `towerFloor` and `walkBlocked`. Off a dock the sea bed can be 10 ft down, so on foot `bed()` in activities.js holds your feet 0.6 m under the surface.
  - `check.mjs`, "Boats with engines": every dock dry, level and clear, every boat out and stopped again with a way off, a way up out of the water, every seat walked to, nothing moved.
  - Guesses: all handling, how high the jet ski hops, the wakes, camera distances. The engine sounds are made in soundkit.js and have only been measured, not heard. Not felt by Finn yet.
- A swimming beach on each of the story's six islands (Finn, 2026-12-28, about Story mode: "details and hobbies and all that, like are disc courses thought about? there are so many hobbies and that could add real richness to the game"). The rope swings and canoes
  were put wherever a search found deep water. Now one rope swing an island, the one nearest a canoe or a town, has a beach: a dock you walk out on and step off, a striped changing hut, two chairs you can sit in, towels, a line, a sign. Heron Pond Beach, The Swimming Hole,
  Tension Pond Beach, Mirror Lake Beach, Spiegelsee Lido, Long Look Beach. People come from 9 in the morning until dark, once the water is 54 °F or warmer; they stand on the dock and the bank.
  `src/beachspots.js` holds which swing and how far along the bank the dock is (`BEACHES`), and finds the first free place for each thing; `src/beachMesh.js` draws it all as one mesh. Laid by `layBeach`, no dice; a told story has none. The swings and canoes did not move.
  Must not break: the dock keeps 18 ft clear of where the swing lets go; the floors are set after the search for the bank (a floor hides the water); they are `marina: true`, or you stand in the shallows beside the dock and don't swim; a place on the dock has a fourth number, `via`, the dock's foot, so that riders walk round by land (riders.js).
  Guesses, not felt by Finn: names, colours, the hours, the temperature, how many come.
- Each lure has a day (Finn, 2026-12-28, of the drawn review of the fishing: "The fishing update seems really good. I like everything that I saw in that note"). Counted over 288 waters, months and hours, ten of the sixteen
  fresh water lures were never the best one to have on. Thirteen lures now have a time or a place of their own (`DAYS` in fishing.js) where they get `gain` times the bites: the Rapala in rain, the Trick Worm in the middle of a hot day, the
  Dardevle in late autumn, the frog over lily pads or weeds, the Hula Popper on warm evenings, the shiners in early spring, the pencil popper at first light and dusk in the sea, the bucktail beside sunken rocks. Anywhere else each fishes as it did.
  The tackle shop's line says it, and the first bite on its day says so once. `check.mjs` fishes every lure through everything and wants each one to win somewhere and the fastest bite to stay slower than 3.5 s.
  Guesses: every gain, set so that each only just comes out on top, and the times themselves (common angling lore, not measured). Not felt by Finn.
- **A raft and an inner tube (2026-12-28).** From the drawn page of things you carry, of which Finn said "keep going, your ideas here are all the right ones". Both at the corner store (aisle "Water, snow and air", `winterKit.js`), both boats like the others (`BOATS.raft`, `BOATS.tube`; `state.boats.raft`, `.tube`), offered by
  the action button wherever the Oru is. On moving water the raft and the tube are offered first, on a lake the kayak (`offer` in boating.js returns the first, the rest in `more`).
  - The packraft, 40 caps: slower than the Oru (4.3 mph against 5.4), turns on a coin, pushed about more by the wind. The bike goes on the bow. Rolled up it is half a bag, where the Oru is a suitcase (`packing.js`).
  - The inner tube, 4 caps: no paddle, only your hands, so it goes where the river goes. The bike rides behind in a tube of its own (`TOW`). A drink or a smoke works as in any boat. Its speed on screen is over the ground, since it hardly moves through the water.
  - Guesses, not felt by Finn: every number.
