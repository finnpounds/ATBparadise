# Parts and what fits

Frames, wheels, drivetrain, brakes, cables, stems, tyres, colours, framebuilding, paint: the rules and the catalogue.

- A build carries a fit: seatpost (-80 to +200 mm, and no lower than the frame's seat tube allows: `lowestPost` in geometry.js), stem height (-20 to +60 mm), bar roll (±30°), saddle tilt (±15°, nose up positive, turning the post's cradle with it) and brake lever angle
  (-20 to +50° from as built, down positive; on drop bars it rolls the hoods), set on the Fit tab; those are looks only.
  **Where the seatpost starts** (Finn, 2026-12-29: "a lot of them, the seat post is just slammed straight to the frame"; then, of frames drawn smaller with sloping tubes, "too much seatpost, not flat enough toptube", and "Maybe just put the
  seats up a little higher on the originals for the most part. And make the rider a little taller. mostly the same with a little more seat post is fine"): `setPost` (geometry.js), by frame and height. About 3" shows on tall frames (under 1" before), 5" on small
  old mountain bikes (4"), never above road height (`postFor`). It holds until you move the saddle, and a new frame is set up afresh (`reframed`). Other people's bikes are set for their own height. No frame was changed for it: don't redraw them smaller.
  The rider is 183 cm, 6'0" (`TALL`; it was 178). Old saves are changed once (`saddlesUp`, game.js): a rider at 178, saddles at exactly 0. Both are only drawn: the ride's numbers are those
  of a 178 cm rider, and count the seatpost from where the bike is set up (`rideLean`, tune.js), so nothing rides differently. Guesses by eye, unfelt.
  The fit also holds tyre pressure (`psi`, -10 soft to +10 firm around a middle pressure for the tyre's width, `psiFor`), which does change
  the ride: firm is quicker on pavement, soft grips and rolls better off-road and shakes less, but bottoms the rim out on hard landings.
- Frame sizes (Finn, 2026-12-18: "make them all large or medium"): every frame is its maker's medium or large; the catalogue header says
  where each upsized frame's numbers came from.
- Frame geometry (stack, reach, seat tube, angles, head tube, chainstay, BB drop, fork rake) comes from Bike Insights where it has the frame (Finn, 2026-12-17); the catalogue header lists which. Drawn wheelbases match the site's within a few mm.
- Frame geometry audit (Finn, 2026-12-23: "I feel like the crust evasion has a flatter top tube. I just want to start like a full bike geometry audit"): every real frame's top tube was held against its published chart, where one was found (about 25 frames have none). Top tubes were all drawn meeting the head tube 2 cm
  from its top, where many real ones meet it 3 to 5 cm down, so they were too steep: 38 frames redrawn. `drop` and `above` on a frame (catalogue.js; its header has the sources, what is worked back and what has no chart) say where the top tube meets the head tube and how far the seat tube runs on.
  The Evasion is now the L (5 degrees, it was the M drawn at 10.5). Few numbers that ride changed: the Evasion's, MB-1's, MB-2's, MB-3's and M800's. No part that fitted a frame stopped fitting. For a new frame, set `drop` so the drawn slope is the chart's. Not seen by Finn.
- Parts from The Radavist (Finn, 2026-12-22: "adding more parts to the game ... the radivist.com would be a nice spot to look"): 46 parts and their colours, all `late`
  (Sunliner and Dualist frames, Rene Herse, T.A., Kooka, Grafton, Appleman and Ingrid cranks, Jab, Powerglide, Duopar and V-GT derailleurs, Maven, Equal and Spyke
  brakes...). The site gave names only: no photos or text copied; numbers are from makers' and shops' pages. The RADAVIST note in catalogue.js's header says which are guesses.
- Stem angles, flipped stems and the quill adapter (Finn, 2026-12-22: "The stems should have angles, and you should be able to have them flipped versus not"; "the threadless ones. not the quill ones, of course. Maybe also have the option to be able to buy the
  adapter"). A threadless stem has `angles`, the ones it is made in, `rise` being the one it comes as; `fit.angle` picks one and `fit.flip` turns it over, on the Stem place and Bike fit, free and anywhere like the rest of the fit. The grips move for real (6° to 17° flipped on a Velo Orange: 35 mm
  lower). `resolve()` puts the angle in use in `stem.rise` (`riseOf`), so nothing else needs to know. Quills and Bullmoose bars have neither. A threadless stem on a threaded steerer now needs a quill adapter, a slot of its own (`adapter`; five, all `late`, about 3 caps; the co-op, the bike shop and the Loose
  Screw Depot always have one for either steerer): `quill` is the steerer it goes in, `top` the stem it takes, and only a 1" top wants a shim. It is small hardware (`SHARED`): it comes and goes with the stem, and an old save already riding such a stem is given one. Which angles are guesses: the note over the stems in
  catalogue.js. Spacers came in orange and burnt orange the same day, and their row is on the Stem place too. Seen headless; not felt by Finn.
- Racks for both ends (Finn, 2026-12-23: the Old Man Mountain and Tumbleweed racks "should just have front and rear equivalents in the store"): the T-Rack and the Elkhorn are each a front and a rear part (`-rear`, both `late`), drawn alike (`yLeg` in cargoMesh.js). Each is really one rack sold for either end.
  The bike shop always has all four; in a story game each waits for its tier (`staples(shop, state)`). A rack or bag for sale is shown and bought in its own place (`inPlace` in workshop.js): rear racks used to be listed with the front ones as not fitting. Prices and room are Claude's.
- Pedals and SPD shoes (Finn, 2026-12-22: "add a few more pedals. I like the bear trap pedals a lot ... chill mountain bike platform pedals, low profile ... clip pedals like
  SPDs ... SPD, like shoes and stuff"): 14 pedals, all `late` (three bear traps, five platforms, six to clip into) and six pairs of clipless shoes. Bear traps are rows in `TRAP`, platforms you can see
  through rows in `THIN` (partMesh.js). A clip pedal has `clip: true`, which `clipless()` reads; new clothes are `late` too, so neither the woods nor the other riders' outfits pick them. All SPD
  bindings and all clipless shoes were redrawn (`cycling` in riderMesh.js; `close`, `lace` and `sole` on a shoe). Which sizes and years are guesses: the PEDALS note in catalogue.js's header.
- Cargo bikes and mini velos (Finn, 2026-12-22: "add mini velos and cargo bikes. I'd like some omniums, some playable omniums in the game"): four frames, all `late`:
  Omnium Cargo V3 and Mini-Max V3, Stridsland Boom Boat, Velo Orange Neutrino; geometry and wheelbases from the makers. Two things are new to a frame. `wheel: '20'` (ISO 406; tyres and rims with a
  `'20'` fit), and `bed` with `wheelF: '20'`: a load bed ahead of the bars over a little front wheel. `layout()` then gives `Rf`, `rimF` and `cargo` (the front head tube and the bed); on any other bike `Rf`
  is `R` and `cargo` null, so code about the front wheel must use `Rf`. Rims and tyres on an Omnium must come in both sizes. In bikeMesh.js the fork is a group of its own (`steerF`), turned with the bars
  by `turnBars` and joined by a rod; anything on the fork goes in `fg` with `relF`. The bed takes the front rack's place (`cargo`): room 10 and 7 (a basket is 3 or 4), what is
  carried is strapped on it, weight there slows the steering four tenths as much as on the bars, and a cat rides on it. The bikes weigh their real 9 to 10 kg of frame, the front is hard to lift
  (`lift` 0.6), and 20" wheels meet a rock steeper and turn quicker; gears are worked out for the wheel (`T.radius`). In completes.js; the bike shop always has the Omnium Cargo until you own one (`always`).
  Two rigs, and a few of the crowd ride them. Guesses: tyre widths on 20" rims, trail's floor of 60 mm on the Omniums, loads. Not felt by Finn.
- Tyre clearance (Finn, 2026-12-20: a fat tyre drawn through an Appaloosa's fork crown and down tube, "make some rules that make it
  so that this will always work on all bikes"): the fork is as long as the frame's numbers make it, so `room(frame, wheel)` in geometry.js
  is the widest tyre a frame takes: 6 mm under the crown's underside (`CROWN`, 37 mm down the steering axis from the head tube, which
  bikeMesh.js draws to) and off the down tube, 3 mm off the seat tube, and in horizontal or track dropouts the axle slides back up to
  20 mm (`SLOT`; layout() does it for a big tyre, as a real one would). `why()` locks a wider tyre (at its width on that rim) and a rim
  every tyre of which is too wide; check.mjs builds every frame (and the framebuilder's kinds, sizes and head angles) with every tyre
  on every rim width it allows and checks the gaps on the drawn layout. Most rooms match the makers' (Pista 25, Steamroller 33, Lightning
  Bolt 52, Hillborne 57, Cross-Check 58). The Appaloosa's head tube (not on the site) was 203 mm, which left its fork 40 mm short of any
  tyre: it is 160 mm, so it takes the site's 55 mm tyres. The Pugsley has rear-entry horizontal ends (from memory) so its Nates clear.
  A new frame whose room comes out small has a wrong number: usually the head tube.
  Makers' own figures (Finn, 2026-12-22, of Crust's and Stridsland's frames: "consider their tire clearance as well for larger tires. Should be like the WTB Ranger 2.8s in there"):
  `TAKES` in catalogue.js is the widest tyre a maker says a frame takes, by wheel size, and `why()` holds to it as well as to `room()`; over 65 mm it makes the frame a plus frame. The Nor'Easter,
  Evasion, Scapegoat, Wombat (tight), Beachcomber (on 26s) and Barge take the new Ranger 2.8 (`wtb-ranger-28`, 26 and 27.5); the Romanceur, Bombora, Lightning Bolt, Malocchio and Dreamer don't. The Wombat is a
  27.5" frame (it was 26). `mostOn650` lets a 26" frame's maker allow more on 650b than the 47 mm of a conversion. The Evasion takes disc or rim brakes here so old builds keep theirs; the real one is disc.
- Hubs are a part slot and set the freewheel sound (clicks per turn, pitch, loudness).
- Wheels (Finn, 2026-12-17, "you can find rims and spokes and hubs... take them to a wheel builder"): the
  Wheels tab holds tyres, rims, spokes, hub and lacing (3-cross, 2-cross, radial front). Rims, spokes, hub and
  lacing change only at a workshop, 4 caps a build; tyres change anywhere. Locked: a rim not made in the frame's
  wheel size, disc-only rims, a hub whose drilling (28/32/36) no rim shares, a tyre outside the rim width's
  range (`tyreRange`), a hub more than 5 mm off the frame's rear spacing (or any mismatch on aluminium or titanium).
  Landings over 4.5 m/s knock the wheels out of true (`knock`, by `wheelStrength`); under 85% true they rub the
  pads (drag, squeal, weaker brakes, a brushing sound once a turn). Workshops true wheels (1 cap) and cold-set
  steel frames to 126/130/135 mm (5 caps, kept in `build.cold`). Braking wears rims, much faster in mud.
- Fixies and single speeds (Finn, 2026-12-19: "Add like fixies and single speeds and stuff"). A cassette of `kind: 'fixed'` is a
  track cog: it needs a hub with a `fixed` body (track hubs, 120 mm, and Surly's 135 mm fixed/free) and no rear derailleur or tensioner
  (both lock each other out). On a fixed gear (`tune.fixed`) the cranks turn whenever the wheel does, coasting too (`b.cranksTurning`:
  pedals strike in corners, the animation follows); the rear brake input adds the legs' back-pressure (2.2 m/s² at full); past about
  140 rpm the legs fight the cranks (`b.spunOut`), so it tops out near 49 km/h down 10% on 48×17; the stick back from a stop pedals it
  backwards at 2 m/s (a cap per 10 m, up to 3). It is silent: no freewheel. Single-speed freewheels click with their own `points`.
  Frames have `dropout` ('vertical', 'horizontal', 'track'); a bike with no rear derailleur in vertical dropouts, without a tensioner
  (rear mech `kind: 'tensioner'`, drawn as one jockey wheel pushing up into the chain) or an eccentric hub, runs a slack chain
  (`tune.slack`): it comes off on a landing over 2.5 m/s and gives no drive for 2 s. Build book: Fixed gear, Single speed. No road
  caliper brakes yet: track frames wear the rim brakes the game has.
  Brakeless (Finn, 2026-12-19: "the option to not run brakes... R2 is your pedalling force, and L2 is your reverse pedalling force...
  slam on L2, it'll lock up... only when the pedals are flat"): brakes and levers 'No brakes' (`id: 'none'`, only with a fixed cog;
  `tune.brakeless`). Then R2 (or X) pedals, L2 (or C, or S) pushes back on the pedals (3 m/s² at full), and at a stop pushes it backwards;
  L2 past 90% locks the back wheel into a skid only once the cranks are within 15° of level (`b.skidWait` until then, `b.skidLock`).
- Colourways (Finn, 2026-12-19: "Chris King hubs come in all sorts of anodization colors. Same with the Paul ones ... Simworks
  cable housing"): `COLOURWAYS` in catalogue.js lists a part's real colours, by the maker's names (sources in the comment over it):
  Chris King hubs and headsets, Paul brakes, levers and Boxcar, Hope hubs, Tech 3 brakes and levers, White Industries hubs, the Phil
  Wood track hub, SimWorks by Nissen brake and shift housing (new), and tyres, whose colours set `tread` and `wall`: Ultradynamico's
  four casings (JFF, Race grey tread, Rozzo, Robusto) on Rosé, Mars, Cava and Brut, and Vittoria's anthracite (grey) walls (Terreno
  Dry/Mix/Wet, Mezcal, Barzo; `wall: 'grey'`). Each colour after the first is a part of its own (id plus the
  colour, `finish`, `base`), identical but for `color`, so saves, rules and wear need nothing new; partMesh.js keys its look tables by
  `base`. Stashes, shelves and free bins pick a part by its first colour, then a colour (`colourway`). The parts screen shows one
  tile a part (the colour fitted or owned) and a Colour row of the fitted part's colours over the slot, greyed where not found.
  Red treads (Finn, 2026-12-23: "and the red tread?"): Ultradynamico makes red only as the Mars in 26 and 27.5 x 2.2 and the Cava in 26 x 2.1, and green with a black middle (`stripe`) only as the Cava 700 x 33, so those are three `late` tyres of their own
  with those colours; a colour can't have its own sizes. The Rosé and Brut come in grey only.
  More colours (Finn, 2026-12-20: "more colors of parts, like blue chainring bolts ... Greens and golds and oranges"): a COLOURWAYS
  entry's third field lists colours added later; they are `late`, and the stashes' pickers call `colourway(..., old = true)`, which
  skips them, so every stash holds what it held (check.mjs checks). Shops, free bins and drops offer them all. 584 colour variants
  (was 354): Wolf Tooth ring bolts, Jagwire LEX and KEB, Nokon, Velocity rims, Oury grips, King, Hope, White Industries, Paul, Salsa,
  anodised caps, rings, ferrules and nipples in more colours (`MORE`: olive, teal, copper, bronze, lime, sky blue, yellow), 14 more
  paints, King's 1" GripNut and Cane Creek's 110 in colours. Housing has a `skin` (partMesh.js `housingMat`, `housingTube`): SimWorks
  by Nissen's Clear colours show the coil (brake) or strands (shift) through a tinted jacket, and Braided stainless housing a
  cross-hatch, from a canvas texture laid a few mm a repeat. Cable end caps (same ask): every bare wire's tail past its clamp bolt
  (front and rear derailleurs, a canti's straddle yoke, a V-brake's arm, a cable disc's arm) gets a crimped cap (`cableEnd`,
  `wireTail`) in the ferrules part's `end` colour; ferrules have a shoulder and a nose. New ferrule sets: SimWorks brass, Nissen chrome,
  and silver ferrules with anodised end caps in every colour.
- Framebuilder and 650b (Finn, 2026-12-19: "a metalworking shop that ... does the frame bending ... adding disc brake mount posts to old
  90s mountain bikes ... run like 650B wheels ... depending on ... brake situation and clearance"): one framebuilder per map (`kind: 'frames'`,
  the last of `WORKSHOPS`, a grey shed placed by a search at the very end of world.js so nothing else moved; no parcels go to it, it is
  no alleycat checkpoint). It alone cold-sets (other workshops point to it), brazes disc tabs on a steel rim-brake frame and fork
  (`build.mods[frame].disc`: mounts become 'both') and moves a steel 26" frame's brake posts up 12.5 mm (`mods.posts`); its shelf is
  steel frames. Any 26" frame can run 650b wheels (`build.wheel`, the Wheel size row on the Wheels tab, a wheel build): tyres up to 47 mm (43 until 2026-12-28, when old frames got 5 mm more room)
  (`CLEAR_26` 56 less `LIFT_650` 12.5; Babyshoe Pass and Pari-Moto 650b × 42 added), cantilevers reach but bite 10% weaker unless the
  posts are moved, V-brakes need the posts moved (and then can't reach a 26" rim), discs don't care. `wheelOf`, `mountsOf`, `modsOf` in catalogue.js.
- Paint jobs and frame building (Finn, 2026-12-20: "add the option to add like fades and different layers of color and decals"; "an option
  to build frames as well"). `build.coat` (`coatOf` in catalogue.js; kept only when it isn't `COAT`, the default) lays a paint job over the base
  colour (`build.paint`): scheme (`SCHEMES`: as it came, solid, fade up, fade back, panels, two-tone stays and fork, 80s bands, splatter), a
  second colour, lugs and joints in an accent, decals (`DECALS`: as it came, names, none, retro outlined, your own words) and their colour.
  'As it came' with factory paint is exactly the old look. Looks only (check.mjs). On the Paint tab; a workshop charges `PAINT_PRICE` once a
  visit (`booth` in workshop.js), decals alone `DECAL_PRICE`. The framebuilder's Shop tab has a drawing board (`src/framebuild.js`): kind,
  size, head angle, chainstays, tubing (fat 0.9/1/1.15, so flex and weight follow), joints, brake mounts, dropouts, steerer, bosses, colour;
  each pick puts the drawing (`own-draft`) on the bike on screen; Build it (45 caps, fillets +10, lugs +15) makes `own-<n>-...`, takes it
  (papers: "had it built new at ..."), and fits it.
  Max tire clearance (Finn, 2026-12-22: "under 'kind' just have that be 'max tire clearance'") took the place of Kind: eight sizes from 26 × 2.35 to 29 × 3.0 (`TIRES`), each settling the wheel, the starting numbers and the name.
  The frame takes that tyre whatever else is picked (`clear` lengthens the stays, else the fork, until `room()` has it) and nothing wider (`takes`); check.mjs draws all 576. No fat bikes: they want a 177 or 197 mm rear end. `KINDS` stays for links
  to frames drawn before, whose `design` has a `kind` and no `tire`; frames already built are kept whole in the save.
  Bends and lugs (Finn, 2026-12-22: "put like bend in the tubes and stuff, and pick the lug style"): top tube straight, arched, swooped or step-through, down tube arched,
  seat stays bowed, fork blades raked, swept or straight; lugs pointed, spearpoint, plain, scalloped or windowed (`LUGS` in partMesh.js; the row shows only on a lugged frame). Looks only,
  3 caps a bend, 3 to 6 for the finer lugs. `shapes` (framebuild.js) turns them into look fields (`hump`, `swoop`, `step`, `arc`, `bow`, `sweptFork`, `straightFork`, `lugs`) any frame in FRAMELOOK can have too.
  In bikeMesh.js anything on the down tube asks `onDT(t)`, as the top tube's asks `onTop(t)`. The down tube arches away from the front tyre, so `room()` still holds. check.mjs builds them all for housing. Built frames are `custom`: kept out of stashes, shelves, bins and prizes, appended to
  the end of `PARTS.frame` so nothing placed in the world moves; a share link carries the frame's drawing.
- More parts (Finn, 2026-12-20, from the big ramble): Brooks B17, Swift and C17 colours (Racing Green), Paul two-tones with Pewter, anodised
  extractor and preload caps, Middleburn RS7 and RS8 X-Type, Rivendell Silver, White Industries M30 and MR30 (CNC arms with a groove), modern
  hollow MTB cranks (XT M8100, GX Eagle, Turbine Cinch, Hope Evo, eeWings), and new hydraulic discs (XT M8120, Level, Code, MT5, Trail EVO,
  Dominion A4, Tech 4) with their levers. New parts are `late: true`, which every older stash and prize picker skips, so nothing found moved.
  Chainrings are a slot (`rings`, Drivetrain tab; 'none' is the crank's own): a ring goes on when its `bcd`, `arms` and (for doubles and triples)
  `inner` match the crank's (BCD table in catalogue.js: 110/74, 104/64, 94/58, 112/68, 94/56, 96/64, VBC; direct-mount and X-Type take none); `resolve`
  puts its teeth on the crank, and `normalise` takes it off when a new crank can't hold it. Stridsland narrow-wide 104 rings in eight anodised
  colours. More slots: `tail` (rear lights on the post or a stay, glowing after dark, some blinking), `bell` (T rings it, `sound.bell`),
  `collar` (seatpost clamps), `skewers`, `ferrules` (brass, alloy colours with cable-end crimps) and `nipples` (spoke nipple colours); the last
  four are small hardware shared between garage bikes (`SHARED`). The bike shop has a brake counter (`brakeRack`, economy.js): two hydraulic disc
  brakes a restock, each with its maker's levers. Headlamps (Petzl Tikka, Exposure Joystick, Black Diamond Spot) are worn, a slot of their own (`headlamp`, under Accessories, "Headlamp (worn)"; Finn,
  2026-12-20: "wear the headlamp on your guy ... point in the direction your camera is facing. And then the bike light goes on the bike"):
  drawn on the hat (hidden in first person, on foot too; on foot it rides on the head itself, `me.userData.head`, so it stays put when you sit or crouch), lit by a second spot, `wornLamp` in main.js, with no shadow, from the head along the
  camera's look, riding or walking; the bike light stays on the bike. Old saves move a headlamp worn as the light over (game.js, `normalise`);
  the lost lights keep their old order so no stash changed. "Hide parts not found
  yet" on the settings screen (`settings.ownedOnly`, on unless false) is the parts screen's Owned only box, kept. No light has a battery drawn on
  the frame (Finn, 2026-12-22: "I don't like the batteries being on the frames for any of these"). Jones H, Loop H and Surly
  Moloko bars are drawn with their extra loops (`shape` on the bar, `extra` lines in `barShape`).
- Drillium (Finn, 2026-12-21: "add some drillium components"): 18 parts drilled out for lightness, 1970s style: Campagnolo Super Record,
  XT M730 and Sugino 75 cranks, four chainring sets, a four-hole Record front mech, Huret Jubilee and Super Record rear mechs, a track cog, Mafac and
  Dia-Compe 986 cantis, two road and two flat levers, a Cinelli 1A. Some were sold that way, the ones named "drilled out" are somebody's drill press; the
  header over them in catalogue.js gives sources. A drilled part has `drilled: true` (partMesh.js cuts real holes through it), `saves` (grams, off
  `mass` in tune.js: guesses, and too few to feel) and maybe `looks` (the id whose looks it borrows). All are `late`, so no stash moved; shops, bins
  and drops have them. No drilled seatpost: the game has no seatpost slot.
- Stems (Finn, 2026-12-17: "Why don't I get some stems in there?") are a slot on the Cockpit tab. Frames have a
  steerer (1" or 1⅛", threaded or threadless, by era); a quill needs a threaded steerer of its own size, a threadless
  stem fits a threaded one on an adapter, a 1⅛" threadless stem a 1" steerer with a shim, and a bar must not be fatter
  than the stem's clamp (25.4, 26.0, 31.8). Length and rise move the grips (`layout`); a short stem quickens the steering.
  A Bullmoose bar is its own stem.
- Cables: brake housing and shift housing are two slots sharing one list and one pile of owned housing
  (`state.owned.shiftHousing` is the same object as `brakeHousing`). Both cable tabs show both slots (Drivetrain: Shift then Brake housing; Brakes:
  Brake then Shift housing; `tabSlots` in workshop.js), and My parts shows shift housing under Shift housing. Shift (compressionless) housing is locked off
  the brakes; coiled brake housing on indexed gears shifts vaguely; drag slows shifts and softens brakes; grit
  wears unsealed cables. Housing is drawn on the bike in its colour, with bare wire between frame stops.
  Routing follows the frame's era (`routing` in catalogue.js, looks only): 'top' for 26" frames from 1988 to 1999 (all three
  cables along the top tube, rear derailleur down the drive-side seat stay, top-pull front derailleur), 'down' otherwise
  (gear cables under the down tube, round a guide under the bottom bracket, rear along the chain stay), 'internal' for the Klein.
  'full' (the Crumbworks Chunk, from photos): every line in housing from the bars to the brake or derailleur, under the down tube and a
  chain stay in brazed tube guides, the front brake down the back of the fork blade; ferrules only at the ends. A frame's odd shape
  (step-through top tube, extra stays, swept fork, badge) is in partMesh.js's FRAMELOOK, drawn by bikeMesh.js.
  Runs on the frame (Finn, 2026-12-22: "making sure that it takes the right path. And doesn't have any crazy sharp bends"; the bar end he likes, leave it; since 2026-12-25 `clear` also keeps it out of the bar itself, `barTube`, which on swept bars it ran through: within about 3 mm of clear, right by the lever, on the most swept): `flow` bends
  housing through stations that each have a direction, `loop` is the rear derailleur's (out behind the dropout, round and forward into the barrel, from a stop
  a hand from the axle). Rear brake housing passes the left of the seat tube and turns down behind it once; a top-pull front derailleur's stop is on the back of the seat
  tube; a rear disc's line goes down the down tube and along the left chain stay, up into the caliper from in front (`below` in `discCaliper`, which says where its line goes in). `lay()`
  also keeps housing out of the tubes. check.mjs builds 119 bikes and fails on a bend under 18 mm or a run through a tube (`userData.housed`).
  A front disc's line (Finn, 2026-12-22: "front cable housing should go down the fork for the disk brakes") comes down beside the head tube, onto the rotor-side leg under the crown and round to its back, held by guides, and into the caliper
  from above (`downFork`). A cable disc's caliper sits farther round behind the leg than a hydraulic one, or its barrel would be inside it. check.mjs measures each (`housed.fork`).
  Every housing end has a ferrule; stops and guides are brazed on in frame paint; front cantis end at a headset hanger, rear
  ones at a hanger on the seat-stay bridge. Rear brakes stand square to the seat stays, front ones upright.
- The drivetrain is six slots (crankset, front and rear derailleur, cassette, chain, shifters) and brakes
  have a levers slot (2026-12-17). Groupsets still exist as found boxes and rig shorthand (`drivetrain:`);
  they unpack into parts, and old saves are unpacked on load. A part that physically can't go on is locked
  with the reason (tyre wheel size, cassette vs hub fitting, levers and shifters vs flat or drop bars);
  a part that goes on but doesn't suit the rest is allowed, and `gearing()` says what it costs (lost gears,
  slower or jumpy shifts, weak brakes). Friction shifters work with anything.
- Front and rear shifters, down tube shifters, and what really works together (Finn, 2026-12-23: "there should be a front shifter and a rear shifter for the ones that go on the handlebars"; "do your 11 speed in the back and your 2x or 3x in the
  front"; "3x1 or a 2x1 if you're really into that"; "There should also be down tube shifters"; "another pass on drivetrain compatibility"). Where older entries differ, this wins. `shifters` is the rear one, `frontShifter` the front; each front one is half of a real pair (`pair`, `frontOf(id)`,
  id + `-front`), made from the pairs, so a new pair of shifters needs only its own row. normalise() gives a build that names only the rear one its partner; found or won shifters bring both, shops sell each alone, old saves were given theirs (game.js). A state for a test starts from `normalise(STOCK)`, not `STOCK`.
  Rear: number of clicks against cogs, and cable pull against derailleur (`pull`: Dyna-Sys 10 and mountain 11 are their own; 7 and 8 speed nearly mix), cog spacing (CUES is its own). Front: rings, and road against mountain derailleurs, only where the shifter clicks. More than one ring over one cog needs a derailleur or the Paul Melvin
  for the slack. Track frames have no `hanger`. Road 11-speed cassettes need the longer `hg11` body. Down tube shifters (four pairs, `type: 'downtube'`) go on slim steel tubes only (`slimTube`), with any bars, and their gear cables run bare along the down tube whatever the frame's own routing.
  Why something won't go on is `why()`, what it costs once on is `gearing().notes`. Sources and guesses: SHIFTING in catalogue.js's header. The game still has no bottom bracket. Seen headless; not felt by Finn.
- Disc brakes, doubles and hardware (Finn, 2026-12-17: "Add disc brakes ... a 2x situation ... extractor caps and chainring
  bolts"). Brakes of `type: 'disc'` need frame `mounts` of 'disc' or 'both' (rim brakes need 'rim' or 'both'), a hub with a
  `disc` mount and a rotor (the Rotors slot, on the Brakes tab; Center Lock rotors only on Center Lock hubs). Hydraulic brakes
  need their own maker's levers (`hose`) and flat bars; cable discs have a lever pull like rim brakes. Discs don't rub on a
  bent wheel, wear rotors instead of rims, and keep their bite in the wet (`wetBrake`). Doubles are cranks with two rings and
  2x front derailleurs (small `capacity`). Headset (Cockpit tab) matches the steerer; chainring bolts and crank caps (Drivetrain
  tab; caps match the crank's `spindle`) are looks only.
- The 1974 Raleigh Super Course and its parts (Finn, 2026-12-25: "seven owners sounds great. build that out"; the bike and every number are Claude's): a frame and thirteen parts for the story [Seven Owners](owners.md), all `late`, and in Explore like any other.
  Two new rules. 27-inch rims and tires (`bead: 27`, 630 mm) take only each other: 700c is 8 mm smaller round. Centerpull brakes (`center: true`) go on a frame drilled through the crown (`mounts: 'bolt'`) and on no other, and that frame takes nothing else yet.
  Source: sheldonbrown.com/retroraleighs/supercourse.html for what it came with; the frame's shape, the freewheel's cogs, the bolt circle and the weights are guesses, marked in catalogue.js. How it rides is not felt by Finn.
  Three more for its second owner (2026-12-25, `late`): `raleigh-north-road` bars, `raleigh-sports-grips` and `raleigh-sports-levers`, off a Raleigh three-speed; their sizes are guesses, marked in catalogue.js.
  Three more for its fourth and fifth (2026-12-25, `late`): `ritchey-speedmax-cross`, a cyclocross tire; `answer-hyperlite-cut`, a flat bar sawn to 14 inches, a guess at a common cut and nobody's product; `cateye-hl-el530`, a light. Their years and numbers are from memory, not from makers' pages.
- **New kinds of parts** (Finn, 2026-12-28, of the list hub gears and coaster brakes, droppers, sprung posts and stems, fenders, bottle cages and frame pumps: "Yes, please add all those. The whole kinds of parts I'd add is just pure gold").
  All are made-up makers' parts, in `src/makerparts.js`, all `late`. **Every number is a guess**, and so is how much each changes the ride. Not ridden by Finn.
  - **Gears in the hub** (`gears` on a hub, a share of the wheel's turn each; body `hubgear`): take a one-cog `sprocket`, no rear derailleur, and a shifter of `kind: 'hub'` from the same maker. They change without the cranks turning, and wait
    for you to ease off if you are stamping. They are counted (2nd of 3), not named by teeth (`geardial.js`), and cost a little power (`eff`). With no shifter the hub stays in one gear. The Kehrwieder is a two-speed you change with a kick back.
  - **Coaster brakes** (`coaster` on a hub): the back brake is in the hub, so a bike may have `brakes: 'none'` and still stop. How it rides is in [riding](riding.md).
  - **Seatposts** (slot `post`; 'none' is the plain one a frame always had). A dropper (`drop`, m) goes no lower than its frame leaves room for (`dropOf`, geometry.js); one worked by a lever under the saddle is slower than one with a remote.
    A sprung or linkage post has `perch`, what it takes off the bumps while you sit; a sprung stem has `cush`. Both cost a touch of power.
  - **Fenders** (slot `fenders`, `keeps`): that share of the mud and wet stays off you (`soil`, apparel.js) and the grit off your chain (economy.js). Full ones need 5 mm of room beyond the tire (`OVER`) and a tire of 66 mm or less (`FENDER_MOST`,
    catalogue.js); the clip-on scoops go on anything. `src/fitments.js` lays them round the tire that is on the bike.
  - **Bottle cages** (slot `bottle`, `drink`): your legs come back 12 to 20% sooner. **Frame pumps** (slot `pump`): do a floor pump's work at the roadside, quicker than the tool roll's. Neither fits with a frame bag in the way.
  - The four new slots are last in `SLOTS` and a build without them is as it was. They are not among the fresh drops in the woods yet: `SLOTS` in drops.js would have to grow at its end.
- **Friction shifters, trailers, and more at the top** (Finn, 2026-12-28: "Yes, please add all those", of friction shifters listed as their own thing where you find the gear by feel, a trailer to haul your board, skis or a cat, and the
  tiers that were thin). Made-up makers' parts in `src/makerparts.js`, all `late`; every number a guess, and none ridden by Finn.
  - **Friction shifters**: six more with no clicks (`speeds: 0`), under a heading of their own in the parts screen ("Friction: no clicks, you find it by feel"). Any derailleur, any number of cogs. How they shift is in [riding](riding.md). The lever is
    the maker's own, the one on its quick releases (`handle` in houses.js), or a plain one as wide as `paddle` (`feelLever`, partMesh.js).
  - **Trailers** (slot `trailer`, last in `SLOTS`): a flatbed on two wheels, a long low one on one wheel that leans with the bike, and a willow cart with a cushion, which is where a cat sits if it rides along. Room for 6 to 10, so what you carry goes
    there before your backpack. Skis and a board you own are lashed on top (`lashed`, packing.js): looks only, they still come out of your bag anywhere. `src/towing.js` says where it goes, `trailer` in fitments.js draws it.
    Twice the price since 2027-01-01 (Finn: "Make the trailer more expensive."; how much is Claude's guess): `BASE.trailer` in economy.js is 60, was 30. New at a town bike shop the flatbed and the one-wheeler are 180 caps, the willow cart 90.
  - **The top grade** had no hubs, bars, saddles or pedals: two hubs, three bars, two saddles, two pedals. Three more tail lights, three bells, two headlamps.
- **The world of parts makes sense** (Finn, 2026-12-28: "are the compatibilities too intricate? or imbalanced? I want the world of parts to make sense"; of the seven fixes offered: "I like all your ideas"). `src/goeson.js`. The rules of what fits are
  as they were: joining most of the clicking standards gained a tenth of a percent. What changed is around them:
  - A crankset comes with crank caps, a threadless stem with quill adapters, a frame or a swapped fork with a plain headset, and hydraulic brakes with their levers, however they come to you (`take` in game.js calls it). A second headset or pair of levers is a duplicate; caps and adapters are never kept twice.
    Hydraulic levers in a box are the whole brake (`wholeSet`). A save from before is given the same once (`boxed` in the save).
  - The shop and the parts lists say "Goes on, but not well" and why, or "Goes on, but needs ...", when a part would work badly or needs another you lack (`doing`; for the bike in the stand, `badly` in partsrun.js). `BAD` picks gearing()'s notes that mean badly, by their words: a new note that does needs its words there. Going over a rear derailleur's chain capacity is not one of them (Finn, 2027-01-01: "More slack than the derailleur can take up is a little excessive, I think, for an error."): it costs nothing, and the bike's own list says quietly that the chain hangs a little loose in the small ring with the smallest cogs.
  - A shape on the picture of a clicking shifter and a rear derailleur: the same shape clicks one cog at a time, and it is green when it goes with your bike's. One shape for each `pull`; a new `pull` needs one in `SHAPE`, and check.mjs says so. Friction shifters have none, and the number of cogs must still match.
  - **Cassettes and derailleurs go together a little more often** (Finn, 2027-01-01: "there should be more comparability with cassettes and derailleurs, but not too much more"). A derailleur reaches `PAST` = 4 teeth over its rated biggest cog (it was 2), and Kitamori's mountain 10, 11 and 12 speed clicks mix one generation over (`samePull`: 10 with 11, 11 with 12, not 10 with 12), as riders mix the real ones; the mark on the picture turns green for those too. The shifter must still have as many clicks as there are cogs, and all the other pulls stay apart. Of 2,184 pairs of derailleur and cassette, 598 now have a clicking shifter that works them both (530 before). Anything that asks whether a shifter goes with a derailleur should ask `samePull`, not compare `pull`. The 4 is a guess, not felt by Finn.
  - **Friction goes with nearly anything** (Finn, 2027-01-01: "I more so want the friction shifters to have wider compatibility with derailleurs than their indexed click shift equivalents"). Pull and number of cogs never stopped a friction lever; the biggest cog did. With one (or a clicking thumb or bar-end shifter turned to friction) a derailleur reaches `FEEL` = 6 teeth past its biggest cog, where clicks get `PAST` = 4: hung that low it is too far from the cogs to click well, but a hand can trim it. Of the 2,184 pairs any friction lever now works 1,714 (1,637 before); a shifter that only clicks works 35 as a rule, 170 at best. In front, a friction lever takes big rings up to `TRIM` = 6 teeth outside what the cage is shaped for, and no longer runs out of positions on a triple: 1,098 of 1,666 pairs of front derailleur and crankset, where clicks have 785. The teeth between rings (`capacity`) still stop both. Seen in the lists: friction shifters carry a loop with no end (`ANY` in goeson.js), green with any derailleur, every derailleur's shape is green with one on the bike, and their facts say "nearly any derailleur". Of 8 teeth Finn said it "is even a little much" (2027-01-01); 6 is the coordinator's pick.
  - **Five picky rules softened** (Finn, 2027-01-01: "soften all 5"). A tire up to `GIVE` = 3 mm off what the rim wants, and one wider than the frame's maker says that still clears, go on with a quiet word; only what rubs stops (a frame you drew keeps to what you drew it for). Clicking front shifters take a big ring `NEAR` = 2 teeth off the cage's shape. A small ring `STEP` = 4 teeth past the front derailleur's span shifts, slower. 7- and 8-speed mixed is "a little vague toward the ends". Parts that go on by themselves (`normalise`) still pick the ones inside everybody's numbers (`neat`), so no bike changed. Clicks in front work 1,190 of 1,666 (785 before), friction 1,354. All the numbers are guesses, not felt.
  - **Longer rear derailleurs** (Finn, the same day: "I feel like derailleurs should have just like longer cages overall ... just like a lot of higher capacity derailleurs. So just like bump a few of them up"). Eighteen have `long: true`, 36 to 46 teeth where they had 30 to 36; short road and race ones, Many Hands, Milk Round, Longhand and the plain starters stay. Each has a long cage of its own ([bike looks](bike-looks.md)). Of the 42 cassettes a friction lever works 34 on the typical derailleur (31 before) and 1,779 of the 2,184 pairs; clicks 603 (598), since what stops them is the click standard, not the cage.
  - Five dots for how well a part does its job (`works`: shifting, stopping, strength of rims and spokes, comfort of saddles), beside the grade, which is how rare it is. They are its rank among its kind.
  - Half of the fresh drops suit a bike of yours, and the kinds turn up by the square root of how many there are of them (drops.js; docs/finds-bags.md).
  - Measured on 62 whole bikes: a drop goes on and works 73 times in 100 with one bike (59 before), 85 with three (75 before). Which shapes, the words, the half and the square root are Claude's; none of it is judged by Finn yet.
- **Dressing up a 1x** (Finn, 2026-12-29: "you could get some like a cool crank set and a cool ring and cool bolts if it's a bolt crank set, or it could be, I don't know, direct mount, whatever. Maybe just bolts. Ah, the direct mount would be cool though."). `src/swapparts.js`, drawn in `src/swaplooks.js`: sixteen chainrings (Lace, Long Grass, Thirteen Moons, Sunday, and a plain direct mount Snaggle), most in several colors; five sets of chainring bolts. For a crankset, Pellow's Milk Round (docs/makers.md) is bolted, one ring. The direct mount one is Tarbell's Headway, a propeller; the two drawn before it were only a picture on a plain arm (Finn, the same night: "cheap variations mostly").
  **What fits:** a direct mount ring has a `spline`, one of `SPLINES`, and goes only on a crank with the same (`SPLINE_OF`); a bolted ring goes only on its bolt circle, as before. As in life: Shimano's 12-speed mount, SRAM's three bolts (Cane Creek's cranks take the same rings, which a ring maker's page confirms) and Race Face's Cinch don't mix. Which crank has which is by the real part it was drawn from; for CUES it is a guess. A direct mount crank with no `spline` keeps the ring it came with, since nobody else makes one for it (Hope, Middleburn, and most of our own makers' cranks).
  **A maker's rings go on its own cranks** (Finn, 2027-01-01: "The whetstone cranks should just be compatible with whetstone chain rings as well, probably. Seems like a gap."). Every Whetstone crank shares one mount, and every Whetstone ring has `mount: 'whetstone'`: it comes with the spider for it, so it goes on all of them, and a bolted one still goes on any crank with its bolt circle. In life White Industries' cranks take direct mount rings, two-ring sets and a bolt-on spider (Wolf Tooth's) on one spline; the square taper ones have another spline, which is left out here. Four more makers sold rings that went on none of their cranks: the Lace crankset now takes three-bolt rings (the real one it is drawn from has Cannondale's mount), and there are new rings for the others, a 32-tooth Knotty for the Sawmill's spline, Thirteen Moons in 94 BCD, and Demi-Lune in 80 and 50.4. check.mjs fails if a maker's rings go on none of its own cranks. The new rings' weights, years and words are guesses.
  **Drawing:** a ring's `web` names the windows cut in it (`WEBS`: from an inner to an outer radius, so one drawing does for both kinds). A bolt's `head` names its shape (`boltHead`). The bolts' heads now sit on top of the spider, measured where it is; before, most of our own spiders hid them, so colored bolts did nothing. New bolts go in the same places the old ones are found and sold.
  Guesses: every price, weight and year. Finn has not seen them on a bike in the game yet.
