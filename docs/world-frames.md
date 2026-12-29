# A world of frames

Frames of our own, in the game for everybody like the makers who sell them (docs/makers.md).

- **Our own frames** (Finn, 2026-12-28: "some of your own bent frames or like triple triangle frames, it's just like anything, or like extra top tube. Yeah, cool, good geometry that looks good and nice, like a world of frames. Keeping
  inspiration from real life, but being imaginative within what sort of the magical world of building bikes entails for the sensations of like, oh, I'm getting this part, I'm getting that part, and learning some of the lore behind some
  of the bike stuff, just being part of the universe"). Of the first twelve pictures, the same day: "try again with the frames, take inspiration from crust, stridsland, rune, rivendell. the pemberton curlew is nicely stanced. the egret is
  cool. hibari rope bridge is cool. and the dry wash. but the gimmicky ones are bad."
  - **The rule from that**: one good line and the stance to carry it. No jokes made of tubes: rings, plates full of holes, toast racks, organ pipes and trusses were all drawn and are all gone. Don't bring them back.
  - **Then two more** (Finn, 2026-12-28, of the eight: "more frames! these are cool, let me see one that's a 26\" vintage looking, flat toptube, etc with clearance for 2.8\" tires. and then a 27.5\" x  2.6\" build"): Long Acre (26", level
    top tube, lugs) and Open Face (27.5", bowed down tube and stays, discs). Both are `plus`, or tires that wide are refused. Of the first drawings, the same day: "I like the long acre. I think
    that it could be a little bit of a bigger frame. And then for the open face, make it so the top tube is flatter again. Just make the fork less long. There's clearance for it." So the Long Acre is a 23", the Open Face's top tube is
    nearly level, and both forks stop closer over the tire (a longer head tube, not a lower one).
  - **What Finn likes** (the same message): "the Egret Stoop and the Pemberton Curlew and the Hibari and the Thistledown bikes are pretty cool. And the Burnt Toasts are alright too. Just need like some bigger tire options."
  - **No wavy stays** (Finn, the same day: "the wavy chainstays and seatstays aren't hitting for me"): stays are straight. The Curlew's curve is in its fork now, and the code that curled stays is gone. The Stoop keeps the slight
    bow (`bow`) its arch runs into, because Finn called the Egret "great" a minute later; Claude's call.
  - **Six more** ("more examples. those first two are awesome. netty appletree is great, and the egret too."): Slow Heron, Wendell Quince, Night Mail, Dry Creek, Porch Light, Mud Season. Of these and the rest, the same day:
    "The frames are getting good. I like them all now. Show me more." Nobody has ridden one.
  - **Seven more** (after that): King Ridge (fillet brazed, yellow stripes), Giorno di Festa (Italian, lugs, white roads), First Frost (bare titanium, discs), Blurry Photo (a nineties fade, straight fork), Warm Stone (27.5 x 2.8", the slackest one), Last Stop (one gear, purple and pink) and Petit Matin (a mixte with fenders and a rack). Each from a maker that had no frame here yet. Finn has not answered on these.
  - **Not only big tires** (Finn, 2026-12-28, while these were being checked: "I like big tires but also variety is nice. deep dish rims."): the kits run from 25 mm to 2.8", with tan, black and gray sidewalls. Last Stop has deep
    rims. Keep it mixed: a new frame's kit should not reach for the same tan tire as the one before it.
  - **Tires**: `WORLD_TYRES`, beside the frames: Long Grass (smooth), Sunday Best (2.4"), Pie Town (2.6"), First Furrow (2.8"), all tan. The kits wear them, and the frames with room for more than 65 mm are `plus`.
  - **The first eight**, in `src/worldframes.js`: Finn's four, Curlew, Stoop, Rope Bridge and Siesta, and four redrawn or new, Barnaby Threepenny (a second top tube), Netty Appletree (a low swoop), Paper Route (a klunker with two slim
    rails) and Marmalade (two thin top tubes that run on as the stays). Nobody has ridden one.
  - **What makes one look right**, from photos of real Rivendell, Crust and Rune bikes (Stridsland's site would not open): slim tubes (`slim` 0.88 is 28.6 and 31.8 mm), a long head tube, long stays, a low raked fork, tan tires, silver
    parts, a tall quill stem, swept bars above the saddle.
  - **How one is drawn** (`look`, on the entry): `wave`, `glide`, `mixte` and `doubled` are read in bikeMesh.js's frame section, where each is explained; `more` is a list of extra tubes (`moretubes.js`). They are looks: the ride
    goes by the geometry numbers, and the ends of every bent tube stay where those put them. Cable housing keeps out of the extra tubes.
  - **What a shape does to the ride**: `spring` multiplies the frame's flex in tune.js (0.92 to 1.15) and `kg` is its weight. Both are guesses, unfelt. The geometry is set by eye beside a real frame of its sort and year.
  - **No frame bag** where the triangle has tubes in it (`why` in catalogue.js; `look.corner`, a tube across the front corner only, lets a shorter bag in).
  - **Whole bikes**: `kit` is how somebody who loved the frame would build it. completes.js sells each one that way, as a full build.
  - **Lore comes a line at a time**: `says` under the name on its tile, in a shop and when it is found; one of its two `lore` lines in its papers (provenance.js, by the papers' seed); the other sooner or later from whoever is behind a
    counter you roll up to on it (`hello` in shopkeep.js, one visit in three). Nobody on the trail talks about them yet. All the words are Claude's.
  - **Four cruisers** (Finn, the same day: "there needs to be a few more cruisers like the old gus boots and chunk. I like those a lot"): Hattie Marigold, Dumpling, Taffy Pier and Low Tide. What makes one: a tall head tube, a top tube that
    sags off it (`swoop`, or `step` with `lowStays` when it runs on to the back wheel), long stays, fat tan tires and swept bars. The first redraw had given the Gus and the Chunk a rise instead of the sag Finn liked; the sag is back on both. Finn on all six: "these are all wonderful".
    No real frame's name on any of them (Finn, the same day: "No more real frame names in the game"): a first name, Boardwalk, went because it is a real folding bike's.
  - **To add one**: a line in worldframes.js with a new id at the end of the list, a maker that exists (one that is not in `MAKERS` leaves the frame out), `says`, two `lore` and a `kit`. check.mjs asks for the words, a name of its own and
    room for a tire, and puts the kit together.
- **The full re-do** (Finn, 2026-12-28: "I think I want to go for the full parts and frames re-do. keep all the old models and their (real life) names somewhere on this computer so I can use them if I want."): the 104 frames that came from
  real bikes are drawn again as their made-up makers' own, with the makers on. The old models, their numbers and real names are saved on Finn's Mac, and here they are what is drawn with the makers off.
  - **One style a maker** (`HOUSE` in `src/ownframes.js`): Threecorner's silver lugs, Archway's arch over the back tire, Ferris Dahl's stripes, Grumble's straight fork and throat brace, Fogline's paint going pale at the top,
    Thistledown's long stays and cream panels, Dry Wash's bent down tube, and so on. A frame's own line (`OWN`) has its color and what it does differently; what is said of it is in `src/frametales.js`.
  - **Shape**: flat top tubes and short forks, as Finn asked of the Open Face. The seat tube follows from how flat the top tube is, and the head tube is as long as the widest tire lets it be.
  - **No big tubes** (Finn, the same day, of Drainpipe's fat aluminum tubes: "these all look really ugly to me, I think the big tubes just aren't my thing", and of Threecorner's extra triangle: "same with threecorner. they can be cut", "or
    fixed"): `THIN` caps every redrawn frame's tubes, the fat bikes' and the two paint shops' too, and both makers are now slim steel-looking bikes with curved forks. The Rain Barrel is gone. The aluminum ones ride a little softer for it. The
    Threecorner then got a small tube back, in the other corner (Finn, the same day: "for threecorner, put that little thing in the middle of the frame between the toptube and seattube, and bend that towards the sear collar a bit. that would
    look nice"): from the top tube to the seat tube, 15 mm thick, bowed toward the seat collar (`more` with `bend`, `moretubes.js`). A frame bag starts ahead of it. Finn has not seen it drawn yet.
    measure is Thistledown: "the thistledown frames look really good" (lugs, `slim` 0.88, cream panels, long stays).
  - **Fork crowns and fork types** (Finn, 2026-12-28: "think more about fork crowns and fork types"): three crowns and three blade shapes did for 131 frames, 97 of them with the same rounded crown. Now nine crowns: flat, sloping, twin plate, biplane,
    box, round, segmented (no crown, cut and welded at the shoulder; `look.fork`, drawn by `src/forkcrown.js`), the unicrown (`uni`) and the rounded one, which only Thistledown keeps, because Finn likes theirs as they are. Blades: `sweptFork`,
    `straightFork`, the plain curve, `oval` (wide fore and aft at the top, round at the foot, on old lugged ones) and `hook` (straight, then a short bend near the axle). Truss rods were tried and left out: they go through the cantilever arms.
    Each maker has the one its kind of bike would have had, and frames that were twins now differ there. Lugged makers' crowns are in the lugs' color. Looks only: they ride as before. Crown sizes are by eye. No suspension forks: not asked for. (Two more crowns came with the forks below.)
    A crown keeps off the widest tire the frame takes (check.mjs measures it). Finn on seeing them: "wonderful".
  - **Forks to swap** (Finn, the same day, asked whether forks should be parts: "sure, sounds good! for swappable forks. and then you can repaint your bike. make a fork shop? or have forks in the shops maybe"): `PARTS.fork`, 25 of them in
    `src/forks.js`. `none` is the frame's own fork, so no bike anybody owns changed. `frameOn(frame, build)` in catalogue.js is the frame as it stands with its fork in: `forked` tips the whole frame about the back axle
    until both wheels touch, so a long fork slackens it and lifts the bottom bracket, and its rake changes the trail. The fork also brings its tire room, brake mounts, weight and a little give (`give`, a guess).
    `whyFork`: the wheel, the steerer's width (1" or 1⅛"), the brake that is on, at most 26 mm longer and 22 mm shorter than the frame's own (guesses). The threading is the fork's: a threadless one wants a new headset and stem.
    Not on cargo bikes, nor on frames whose brakes bolt through the crown. A bike's fork is drawn into the `fork` slot always, its own one too.
    `forkRack` in economy.js hangs nine a restock at the framebuilder and some in other shops (docs/trade.md, "Fork racks"), with dice of its own; they also turn up in co-op bins and drops. How good each is (`GRADE`: price and wear) is a guess: 16 caps for the plain ones, about 130 for the two old Unicorns.
    Paint: `coat.fork` is `maker` (as it came), `match` (with the frame) or any paint; the row is in the Paint tab for the frame's own fork too.
  - **Two crowns Finn asked for** (the same day: "have those 90's mtb straight blade forks where the forks clamp into the crown too. and something like the stridsland barnacle fork."): `clamp`, an aluminum block that grips straight blades
    with pinch bolts (Four Bolts, Loosen Up, Second Opinion; from photos of Tange's Switchblade), and `yoke`, two sloping tubes between blades that stand up past them with flat tops, over plate ends that carry the axle forward (`plateFork`;
    Burr and Teasel, by Rugbrød; from photos of the Barnacle: 400 mm long, 43 mm of rake, room for 3"). The plate's shape, the bolts' number and the names are ours. Finn has not ridden any of them.
  - **Fat bikes' back tires** (Finn, the same day: "fat bike rear tire clearance is too tight"): in slotted dropouts the wheel was drawn as far forward as it would go, 3 mm off the seat tube. A fat or plus bike's is now pulled back for 18 mm more
    (`BACK` in geometry.js), with chainstays long enough for it (`BEHIND` in ownframes.js, a centimeter or two), and a fat bike's stays and fork stand 9 mm off the knobs, not 3 (`FAT_AIR`). The sizes are by eye.
  - **Four more Threecorners** (Finn, the same day, of the silver Quartzite: "that threecorner is epic now. make a few more like that from threecorner"): Puddingstone (26", 2.8" tires, level), Gneiss Day (26", bare metal, clamped straight fork), Soapstone (700c,
    basket) and Erratic (650b, disc). All have the small curved tube (`CURL` in worldframes.js, the same numbers as Threecorner's in ownframes.js), silver lugs and thin tubes. Shapes and ride numbers are guesses.
  - **Some top tubes slope** (Finn, the same day: "and the fatbikes can have a sloping toptube. make one or two flat. and a longer axle to crown on the fork. and some older mtb's can also have a slightly sloping toptube. nice variety but keep my
    preferences in mind"): `slope` in `OWN` (ownframes.js) is degrees down to the seat. Snowplow flat; Tuesday 7, Long Johns 9, Popsicle Van 11. Fifteen old mountain bikes now slope 3 to 6; the other old ones (Archway, Hibari, Ferris Dahl, Prairie State, Thistledown
    among them) stay level. `long` is mm of fork past what the tire needs: the fat forks are 466 to 489 mm, were 443 to 453, with the same steering, bars and widest tire (`widest`), so the extra is air. The Snowdrift fork is 474 mm to match. Degrees and lengths are by eye.
  - **Deep rims** (Finn, the same day: "deep dish rims"): on four of our own bikes as they are sold, each a different one: the Last Stop (cream), Giorno di Festa (polished, a blue line), Blurry Photo (brown bronze; it was yellow: "no yellow rims. they look bad") and Paper Route (silver, drilled).
    The rims are the parts thread's (`src/setparts.js`). The other kits keep ordinary ones, for variety.
  - **What must not break**: ids, wheel size, brakes, axle spacing and steerer are as they were, and every tire and rim that went on a frame before still goes on, and more besides (about 30,000 pairs compared, old against new, 2026-12-28). A bike somebody
    owns looks and rides differently; it does not come apart.
  - **Each steers as it did**: the first redraw made a third of them quicker or calmer, and the starting bike (the Cordillera) twitchy. `redraw` now keeps every frame's trail and lets the head angle follow the new fork, with at most 10 mm more
    rake than before (Thistledown's keep their long curve). Two of 104 steer more than a tenth differently, both Thistledowns, a little calmer. check.mjs's test loop is what caught it.
  - **More room for tires** (Finn, the same day: "more large tires because they're awesome. a little more clearance on old frames (or have the option to bend frame/dimple chainstays)"; both): every redrawn frame that isn't a plus or fat bike
    takes 5 mm more than the real one did (`MORE`), up to 76 mm of fork, and a 26" frame on 650b wheels takes 47 mm, not 43. A framebuilder dimples a steel frame's chainstays (`mods.dimple`, `dimpled` in catalogue.js, 6 caps, kept with the
    build): it is then a plus frame, so 2.6" and 2.8" tires go on, and 54 mm on 650b. The stays are pressed flat beside the tire as a plus frame's are. Aluminum and titanium can't. Not offered where it would gain nothing.
  - **The saddle still gets low enough**: a flat top tube makes a tall frame, and the first redraw left four Thistledowns too tall for the 5'10" rider the game starts with. `LOWEST` slopes a top tube just enough (the Slugstone 9 degrees, most
    under 3) for anybody from 5'7" up. Below that, 30 of the 104 leave the saddle high; before the redraw it was from 5'5" down.
  - **A guess, unfelt**: the lengths. Longer stays climb and turn a little differently.
  - Cargo bikes, 20" bikes and the iced-out one keep their old geometry, with new paint. The two-maker frames (`COLLABS` in brands.js) are copies of the new ones.
- **Resting frames** (Finn, 2026-12-29, of an overview that put near twins side by side: "I agree - stop handing out the suggested 26ers. keep the high plains. stop handing out the suggested modern trail bikepacking bikes. same with gravel and all
  road ones."): 18 frames are in no shop, stash, drop, locked box, mail order, swap meet, bounty or prize any more: Vertex, Alpenglow Pro, Otter Valley, Switchback Grade, Smolder, Ash Cloud, Heat Lightning, Trail Two, Trail Three, Alloy, Composure,
  Tapioca, Troglodyte, Gremlin, Headlock, Thunderclap, Nightcap and Riptide. The list and each one's twin are in `src/resting.js`.
  - **What must not break**: they stay in `PARTS` for good. A bike somebody owns, a rider's bike (the Troglodyte is still ridden about) and every old save load as before, and free build has them all. The parts screen lists one only if it is yours.
  - A stash or prize that held one holds its twin, in the same place; if the twin is a grail or is hidden on that island already, the next frame that is neither. `was` on the stash is what the dice put there, so nothing else moved (compared on all 18 maps).
  - **A new way to hand out frames** has to ask `kept`. check.mjs looks through sixty deliveries on every map.
- **Eleven that ride unlike their neighbors** (Claude's pick from the overview, 2026-12-29; Finn has seen the list and not judged it, so any may go back): in `OWN` (ownframes.js), `calm`, `longer`, `lift`, `chainstay`, `kg` and `spring`.
  Pebblehopper short and quick; No Regrets light and lively, with a bowed top tube; Blue Plate long behind and steady, for a load; Whiteout long in front, short behind and steep at the seat, for climbs;
  Night Raid the longest of the old ones, with a second top tube; Pronghorn upright and calm, and sold with fenders; F.R.B. shortest and lightest of the old steel ones, quick; One Thing with a short back end (it still
  takes gears); Hoarder steady where it was twitchy; Sou'wester slack and long; Champ Champ 1.1 lb lighter with its cranks 11 mm higher.
  - **What must not break**: everything that went on one of them still does (every part on each frame compared with before). The Bedrock and the Moondance were on the list too and stay as they were: they are drawn from Finn's own real bikes (catalogue.js, top).
  - **Unfelt**: all of it. Steering went from 0.92 to 1.08 across the old ones to 0.84 to 1.25 (`quick` in tune.js, the Cordillera's parts on each).
