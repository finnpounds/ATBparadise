# How bikes are drawn

Making bikes and parts look like the real ones. Looks only, for the most part.

- Fit on the bike (Finn, 2026-12-20: pads "not properly contacting the rim", "the chain doesn't perfectly wrap", "headsets ... sit a
  little high", spacers "and their color"). Rim brakes sit on posts on the fork blades (as drawn, curved or swept) and on the back of the
  seat stays (`bossF`, `bossR`: the posts follow the stays in as they close toward the seat tube), turned to stand along them, 8 mm clear of them on longer posts (`STAND`; Finn, 2026-12-20: "a little farther from the fork and the seat stays"), so each pad
  meets the braking track square (`PAD_UP` from the post; `face` is the rim's wall); the rear brake faces back and is drawn mirrored (bake()
  turns mirrored triangles back round). The front straddle yoke hangs over the tyre in front of the crown, under the headset hanger. Rims are
  a solid box section with walls 4.5 mm proud of the bead seat, machined bright on rim-brake rims; the tyre's sidewalls come down into the
  hooks (a lathe, not a torus). The chain is one loop (`chainLoop` in partMesh.js) round the big ring, the smallest cog at its real place
  on the axle (`cogX`; a lone cog sits on the 45 mm chain line), and the jockeys or tensioner. The headset is drawn from its part (cups,
  locknut or cover, crown race). A threadless stem on a threadless fork stands on 10 mm spacers (a 5 when needed) on the headset's 14 mm top
  stack (`TOP_STACK`); the stem height is the stack (20 mm at 0, `SPACERS_AT`), and `fit.spacer` picks their colour (`SPACER_COLOURS`).
  Housing hangs in easy loops (`drape` in bikeMesh.js) whose length is the Cable slack row on the Fit tab (`fit.slack`, -5 short to +5
  long, 0.55x to 1.45x the loop; Finn, 2026-12-20: "how much slack the cables have and make them just sort of naturally overlap well").
  Runs that cross lie against each other, never through (`lay()`: points closer than the two radii pushed apart, ends kept in their
  stops, eased smooth; within the noise of a bike's build time).
  A cantilever's straddle yoke moves up or down with the Straddle height row on the Fit tab (`fit.straddle`, -20 to +40 mm, never below
  the arms' tips; shown only with cantis; Finn, 2026-12-20: "adjust the cantilever triangle height"). Looks only.
  The split-tube tubeless setup is `kind: 'split'` (saves' old name is carried over in game.js).
- Bikes truer to life (Finn, 2026-12-21, with a photo of a real Gus Boots-Willsen: "one more iteration more accurate overall to real life"; and two sites he
  liked, xbikebuild and backsweep.com, looked at for ideas only). Looks only. The Gus and the Wolbis have their swooped top tube (`swoop` in FRAMELOOK: how far up the
  seat tube it lands; anything hung on the top tube asks `onTop(t)` in bikeMesh.js), the model's name small in cream (`words`), painted lines (`line`); the
  Gus's factory colour is the photo's dark orange. Every bike: fork blades straight then one long rake, a round crown with sockets, stays full thickness
  until near the dropouts, bent tubes rounded (`rounded`), leather saddles lofted from the hide's outline, racks of bent rod, the seat binder in a steel frame's
  paint. Bars (`barShape`) are three straight runs and two bends, reaching a little ahead of the clamp, then a long straight tail; the hands did not move, so the
  ride numbers didn't. They are as fat as the stem's clamp in the middle and taper to 22.2 mm. Finn wants accurate parts, not reflections (a sky reflection on the paint was tried and taken out). The Klunker Bar is 45 degrees, 76 mm (its shops say so).
- Parts up to xbikebuild and backsweep, and stays that clear the tyre (Finn, 2026-12-22: "that's the standard that I want this to be roughly up to. It could be a bit
  simpler, but those do a good job of capturing the true spirit of the parts"; and the Ice Cream Truck's stays went through its tyre). Looks only but for five bars.
  `spread(frame)` (geometry.js) is how far apart things sit round the widest tyre a frame takes: dropouts at the frame's real axle spacing, fork blades, bottom bracket shell, and
  `wide`, how much farther out than on a 135 mm bike the cranks, rings, chain line, cassette, pedals and feet go. `stayLine` runs each stay as a taut string round that tyre, and
  bikeMesh.js bends the tube along it: anything hung on a stay asks `onCS(side, t)` or `onSS(side, t)` (0 the dropout, 1 the other end). check.mjs (`beside`) checks stays, blades and
  chain against every tyre and rim each frame allows. The chain on the bike you ride is drawn link by link (`fineLinks`, about 7,000 more triangles); every `lite` bike keeps
  the plain bars. Chainrings have pointed teeth, tabs out to the bolts and, direct-mount ones, five openings; arms are waisted; front derailleur cages follow the ring; the
  sidewall lettering lies on the casing.
- Chainrings clear the chain stays (Finn, 2026-12-22: "sometimes the front chainrings intersect the chainstays in the models. make this not happen"). Looks only. On about nine builds in ten a ring was in the stay or
  within 2 mm of it. A chain stay is now squeezed flat sideways between the tyre and the rings, as real ones are (`stayHalf` in geometry.js, `squeeze` in bikeMesh.js), and `crankOut` sits the cranks, rings,
  pedals, chain and front derailleur as much farther out as that frame and those rings still need (0 to about 18 mm, most 5 to 8). A lone ring in a material of its own used to stay behind when a crankset
  was moved out for a wide frame (`apart` in partMesh.js). The rear derailleur's cable runs under the stay and a rear disc's hose over it where the cranks go round. check.mjs turns every crankset, with every
  set of rings that fits it, on every frame. Anything new on a chain stay within 185 mm of the bottom bracket must go on top or underneath, not outside.
- Extractor caps on both arms (Finn, 2026-12-22: "some extractor caps are not showing with White Industries cranks"). Looks only. An external-bearing crank had a cap on the left arm only. White Industries' cranks now have one on
  each arm, with two pin holes round the bolt's hex and no pinch bolts (whiteind.com), and so does any such crank wearing extractor caps; a preload cap stays on the left. Anything set on an arm goes off `face` in `crankset`, which counts the bevel. check.mjs tries every cap on every crank.
- The Crumbworks Chunk's swoop (Finn, 2026-12-22, with two photos of real ones: "swoop on the tubes"). Looks only. Its top tube was bowed up; it sags: steep off the head tube, nearly level by the seat tube, and on past it in the
  same line as two thin stays down into the seat stays. A frame with `step` in FRAMELOOK is drawn so, the framebuilder's Step-through too; check.mjs keeps those stays off the widest tyre the frame takes. `slim` thins a frame's
  drawn tubes, `wordsAt` and `ink` place and colour its name (CHUNK, small, gold), and a fillet frame with a `sweptFork` has its blades' tops capped off beside a plain crown. By eye and measured off photos.
- The Rivendell Atlantis (Finn, 2026-12-22: "definitely add the Rivendell Atlantis and consider the frame geometry in the same way" as the Gus): the one sold now is
  `rivendell-atlantis-650b`, a new `late` frame (53 cm, numbers from Rivendell's own November 2026 chart, looks from its photos). The older 26" one keeps its id, `rivendell-atlantis`,
  so saves and stashes hold. Both wear `ATLANTIS` (partMesh.js): the classic greenish blue, cream head tube and seat-tube `band`, `windows` (cream triangles in the head lugs, a cream crown
  top, three dots a side) and the name in outlined serif letters (`serif`, the outline's colour). Every lugged frame's lugs now run out into points (`joint`).
- Beachcomber redrawn, Feral, Hunqapillar, Platypus (Finn, 2026-12-23: "Make the Stridzlin Beachcomber frame like a little better and more accurate to real life ... add the crust feral. The double top tube
  Hunqapillar 26. Also want the Rivendell platypus too"). Three new `late` frames; shapes by eye from makers' and shops' photos, numbers and guesses over them in catalogue.js. The Beachcomber is black with its yellow
  straight fork, full housing and steel dropouts. Rivendell put the Hunqapillar's second tube only on the 58 and 62 (700c): the 26" 51 has it here because Finn asked. New in FRAMELOOK, all looks: `twin` (a second top tube, kept clear of by housing and
  frame bags), `level` (a `step` whose tube runs straight, its low stays starting afresh), `crown` (a flat crown on a welded frame), `ends` (dropouts' colour), `nameAt`, `bosses.seat`, scheme `crackle` (one mesh). Bottle bosses on every
  bike's down tube now stand on top of it; they stuck out of its side. The Feral is the large since later that day (Finn: "The top tube is a lot flatter, and the triangle is pretty big"): the medium's top tube slopes twice as much.
- A big jump in part detail (Finn, 2026-12-22: "good high detail for the parts ... would like a big jump in that"). Looks only. partMesh.js has a switch, `fine(on, draw)` (`FINE`): on for the bike you
  ride, the parts screen, its tile pictures and parts.html, off for every `lite` bike and for parts lying at stashes. Fine, round things are rounder with their edges broken (`turned`, `barrel`; `put`
  does it to any plain cylinder over 3.5 mm), boxes are chamfered (`boxGeo`), and `loft` sweeps a rounded section through stations (levers, pads, stems). Extrusions get creased smooth normals
  (`creased`). Redrawn: dropouts and fork ends, grips, quill and four-bolt stems, brake and disc calipers, pads, levers, cassettes on spiders, padded saddles and rails, headset cups. A new builder should use these helpers and stay
  cheap when `FINE` is off. Your own bike went from about 106,000 triangles to 149,000, a `lite` one from 78,700 to 80,700; draw calls 139 to 144. Bars and racks take a part's `color`, a rear rack its `deck`,
  a crank with a `bcd` under 90 a small spider, a pedal `style: 'pierced'` round holes. Not measured on a real GPU.
- Every handlebar checked (Finn, 2026-12-22: "use as much of the information in there that's freely available as possible"; "make sure we're in the clear legally of any of
  Backsweep's policies"). backsweep.com's terms forbid copying or extracting its data, by hand or by script, or building another app on it: look at it for ideas, never take
  numbers from it. xbikebuild's facts are fine. Bar sizes come from the makers' and shops' pages (catalogue.js says which); drop bars now have their own `reach`, `drop`, `out` and
  `rise`; six bars added, all `late`. The bar called Surly Truck Stop was a riser: it is now the Surly Sunrise under its old id (`surly-truck-stop`), and the real Truck Stop,
  a drop bar, is `surly-truck-stop-drop`. Front racks and baskets are drawn at their real size (`deck`). Hub shells are turned by make (`SHELL`, `HUBLOOK`) with flat drilled flanges, tyre blocks
  taper, arrow treads and small-block treads have tables of their own (`TREAD`, from memory), the MKS Sylvan and Lambda wear amber reflectors, and the bike you ride has its rear
  derailleur's name on it as plain text.
- Derailleurs and Paul brakes (Finn, 2026-12-22: "derailleurs still need more detail"; "except for some of the Paul brakes"). Looks only. The rear derailleurs used to share one body; `RD` (partMesh.js)
  now has twelve families (classic, bow, sleek, suntour, sram, shadow, vgt, campy, jubilee, duopar, paul, jab), each its B-knuckle's arm, linkage, front knuckle, barrel and cage; a `LOOK` row's `rd` picks one
  and its `plate`, `body`, `cage` and `ink` colour it. A new derailleur needs only a row. `fd` picks a front one's kind (old, sleek, side, road). `rearMech` hands bikeMesh.js the barrel's place, and the
  shift housing loops round behind into it (it used to come in from the front). `PAUL` has the four rim brakes, `discCaliper` the Klamper with its orange dial. A canti's straddle yoke never hangs into the
  tyre. Shapes are by eye from makers' and shops' photos, not measured. Your own bike went from about 152,000 triangles to 168,000, a `lite` one from 84,600 to 86,600. Not measured on a real GPU.
- Stems (Finn, 2026-12-22: "A lot of them just like point way too far up and out. Look more at classic quill stems and new stems"). `rise` is degrees up from square to the
  steerer, which itself leans back about 19: Nittos, the Cinelli and the Velo Orange quill are -17 now (level), most 90s mountain bike stems 0, the T-Bone 10, the Dirt Drop 35 (a real one
  is that steep). Sources and guesses are over the stems in catalogue.js. `STEM` (partMesh.js) has each quill's make: forged, tube (Velo Orange) or welded (with its weld bead, Salsa's
  gold cap, the A.T.A.C.'s cable guide); threadless ones pinch square behind the steerer, with a solid or windowed faceplate. Grips moved with them: the stock bike's are 2 cm lower, so it leans you 2 degrees further and has 1.2% less air drag; at most 3.5% either way on any stem.
- Racks, baskets, bags and lights (Finn, 2026-12-22: "Racks, baskets, and bags probably need another pass to be better. Same with lights"). Looks only, by eye from makers' and shops' photos.
  cargoMesh.js: `FRONT` and `REAR` say each rack's hoop, rungs, rail and kind of legs; soft bags are a `sack` (stations along it, a rounded section) with straps, patches and flaps laid on by `skin` (t along it, a
  round it in turns), coloured by `TRIM`. A new rack or bag needs a row, or it gets the plain one. `lamp`'s `style` is now each light's own shape (halogen, pair, hid, block, drum, can, dynamo; band, stick, spot worn), and
  `tailLight`'s egg, block, strap, bar, bullet. A rear light goes on the back of a seat bag when there is one, and a `mount: 'rack'` one on the rear rack. The lens stays a mesh of its own (`userData.lens`,
  `tailLens`): main.js lights it. Parts for the four newer bag places had a red toolbox for a tile; they have their picture now. A bike with a basket, panniers, a frame bag and two lights: 175,000 triangles to 196,000, a `lite` one 89,000 to 96,000.
- Pedals out of the cranks (Finn, 2026-12-24: "The pedals sit kind of like in the cranks. Make sure they come out of the cranks properly"). Looks only. Every pedal's middle was 120 mm out whatever its width, so a wide
  one's inner end was as much as 2 cm inside the arm. A pedal is now placed from the arm's outer face (`eyeFace` and `pedalOut` in partMesh.js): a collar against the arm, bare axle, then the pedal, 5 mm of air at the least between
  its inner boss and the arm. Clip pedals sit 53 mm out from the arm to their middle. The feet follow the pedals, so the rider stands about 1.5 to 2.5 cm wider a side. check.mjs tries every pedal on every crank. The
  5 mm and 53 mm are guesses from how real ones look.
- Down tube shifters are shifted by hand (2026-12-25, Claude's, for [Seven Owners](owners.md), on every bike that has them): the hand comes off the bar, down to the lever and back, in three quarters of a second (`u.dip` in bikeMesh.js poseBike). Not in the air. Centerpull brakes and brake levers with the cable
  out of the top (`top`) are drawn too. Not seen by Finn.
- **Cages are as long as the gears ask** (Finn, 2026-12-28, 21:01Z: "different cage lengths proportional to their max chainring size"): `cageLen` in partMesh.js, from a derailleur's `maxCog` and `capacity` (the slack between big and small rings that it can take up), 2 to 3 5/8 in, on every
  derailleur, real ones too. Read by Claude as the gears at both ends, not the front ring alone: that way a road double has the shortest and a single ring with a cog of 52 the longest, as real ones do. It was as long as the bike's cogs asked, up to 5 in.
- **A tread a tire maker** (Claude's, 2026-12-28, the first of Finn's "full parts and frames re-do"): `src/treads.js`, a pattern for each of the fifteen; `knob` says how tall and how far apart. The table of real tires' block shapes (`TREAD`) is only for when a tire has no made-up maker.
  **Gray and red treads on tan walls, and gray walls** (Finn, the same day, 21:03Z: "I do like the ultradynamico tanwell with grey tread (or red sometimes), and the vittoria looking grey wall tires. have things that look like that in there"): colors of Supernormale's, Kuma's and
  Prickle's tires and all of Tasso's (`MORE_COLOURS`, moreparts.js); the red is on every Supernormale now (`UD_MORE`). **Ten more tires** where there were few (`MORE_PARTS.tyres`): slicks and file treads for 26, 650b and 20 in, a 25 and a 26 mm for the road, a 20 in knobby. No more fat ones. Five 26 x 2.1
  knobbies that rode exactly like another got a `knob` of their own (0.8 to 0.97). Nobody has ridden these.
  Knobs are a shade lighter than the casing, or they don't show. Slicks have theirs only close up (`isFine`). No more than about 7,000 triangles a tire, as before; one draw call.
- **Black saddles** (Finn, 2026-12-28, 21:37Z: "saddles and shifters and brakes look great. for saddles, I don't like sled, or stump splatter. I like the brooks/berthoud look a lot, and lots of these are good for that. make sure to have the classic black mtb and road seats too"): Sled and Stump are out (they were never live). Eight black ones are in, four for the road (Vigilia, Tornante, Cavalcata, Overpass) and four for the woods (Tailgate, Nap, Gritstone, Skidder), and Dusk comes in black. What tells them apart is the side view: `deep` (how tall the sides are), `scoop`, `kick`, `nose` and `relief` (a channel down the middle) in `src/holds.js`. No paint patterns and no chevrons on a saddle. The same evening (21:41Z: "the black saddles look good, make sure there are a few  good leather ones"): Sandpiper (skirt cut away), Grand Col (deep skirt laced underneath, flat steel rivets), Homestead (leaves tooled by hand), Chestnut and Persimmon; `cut`, `laced`, `deep` and flat rivets are new for leather.
- **Pedals, lamps and small hardware of our own** (Finn, 2026-12-28, 20:37Z, the full re-do): ten pedals, six lamps, spokes, nipples, ferrules, chainring bolts, crank caps, kickstands and five housings in `src/trimparts.js`; the pedals' and lamps' shapes in `src/trimshapes.js`. Two housings have skins of their own in partMesh.js (`woven`, `cane`). The rider's foot on the pedal: docs/rider-photos.md. Not seen by Finn on the move; lumens, weights and strengths are guesses.
- **Racks, baskets and bags of our own** (Finn, 2026-12-28, 20:37Z, the full re-do; that morning: "the full blue lug equivalents of accessories and such"): 37 in `src/luggage.js`, from eighteen makers, with a line each for its cloth, straps, panels and stripes. New shapes in cargoMesh.js: decks of boards or a cut sheet
  (`deck`), a willow basket, a crate, a canvas box with a map window (`FORMS`), canvas panniers, a tool roll and a hard leather case (`toolRoll`), pockets on a frame bag. They use the places and kinds that were there, so nothing about packing changed. Every frame bag was drawn inside out until then, you looked in at its far
  side: turned round. How much each carries is a guess.
- **Brake levers and triggers with bodies of their own** (Finn, 2026-12-28, 21:17Z: "trigger shifters and levers could get more detail and differentiation too"): `src/perches.js`. Every flat-bar lever had one body and every trigger one mold. `LEVERS` and `TRIGGERS` say for each
  its outline, clamp (strap, band, or a plate with bolts), barrel adjuster, reservoir on the hydraulic ones, and where the blade runs; the blade itself and the mark on top still come from the groupset's look, at the same place, so a body's top stays at 14 mm where a mark sits.
  Triggers have a lid, a gear window, and two paddles that differ. Real ones under made-up names are mapped by id (`LEVER_OF`, `TRIGGER_OF`); under their real names they look as before, and Paul's are always the old drawings. Looks only.
- **Softer cages** (Finn, 2026-12-28, 21:14Z: "the derailleurs are getting good but the super square cage only really works on the 1995 scree"; "change the purple one a little, it's close"; then 21:20Z: "derailleur cages are wonderful"): only the 1995 Scree is square. Keep it so. Dusk is an hourglass, inner plate and
  knuckle purple as well (`both` on a look).
- **Grips, tape, saddles and bars of our own** (Finn, 2026-12-28, 20:37Z, the full re-do): shapes in `src/holds.js`, the parts in `src/holdparts.js` (14 grips and tapes, 22 saddles, 10 bars). A grip is a skin function over a tube, a saddle an outline and its cover, a bar has rings, sleeve, grooves or a brace.
  Renamed real ones get these looks too, by id. Shown to Finn 21:29Z, no word yet; weights, prices and how the bars ride are guesses.
- **Big tires** (Finn, 2026-12-28, 21:14Z: "more large tires because they're awesome"): eleven more in `src/moreparts.js`, two of them for snow at 4.0 and 4.25 inches, some with cream walls. Their grip and speed are guesses.
- **No yellow rims** (Finn, 2026-12-28, 21:17Z: "yellow tub thumber rims are too yellow. make ones of varying depths"; 21:19Z: "no yellow rims. they look bad. silver and black is fine. the ones with the dots are great. maybe a pewter or a dull brownish bronze would be nice"): no rim is yellow or gold, old or new. Those whose
  id says gold keep the id and are bronze (`finish` inside a color renames it). The Tub Thumper is 24, 34, 44 and 56 mm deep; the drilled Colander, the one with the dots, 38 and 52. A new rim comes in silver, black, pewter, brown bronze.
- **Every made-up rear derailleur has a cage outline of its own** (Finn, 2026-12-28, 20:53Z, of the page with all of them: "they need more distinct cage profiles. then they're perfect", "the derailleurs (rear)"): `src/cages.js`, one a groupset, picked by `profile` in its `mech`:
  a horn, a leaf, a waisted girder, a swallow's tail, a horseshoe, a bone. Both plates are cut from it. A new groupset gets a new outline: you should know it by the cage alone. The real parts and the drilled ones keep `cage` and `loop`.
- **A derailleur of its own shape** (Finn, 2026-12-28, 20:40Z: "make a really good m950-looking derailleur model for the xtr-like groupset"): a set's `mech.form` (`cage`, `arm`, `knuckle`, `link`) draws that piece instead of the ordinary one, in `rearMech`, partMesh.js.
  Rainshadow 1995 uses all four: a slim S-shaped cage with a long slot, dark satin faces inside a bright edge, a round drum for a knuckle, the spring in sight. Drawn from what Claude knows of the real one, no photo opened; its other years keep their own shapes. `name` is how wide the name on the link is.
- **Derailleurs show their parallelogram** (Finn, 2026-12-28, 20:25Z: "Think about like including parallelograms in the derailleur."): every rear one is two link plates, one lower and further in than the other, on four pins between two knuckles,
  with the spring pulled corner to corner. On the old ones there is daylight between the plates and the cable's clamp hangs from the inner one; under a smooth cover or beside a clutch they are tucked up close (`open` on a shape in `RD`, or a maker's
  `mech`). The Jubilee keeps its own two thin rods. It is drawn over the smallest cog, where the chain is, and does not move when you shift: Claude left that out because the chain would have to be drawn again each time.
- **The front derailleur follows the big ring** (Finn, 2026-12-28, 20:27Z: "they should go like just slightly up and over the biggest ring ... dipping down over it in the front part of the derailleur doesn't look quite right. Match that contour."): the cage was
  tilted the wrong way, so its front dipped about 9 mm over the teeth. Its bottom edge now runs round the ring's own center, 1.6 mm clear of the teeth's tips from end to end, whatever the ring's size.
- **The saddle's clamp sits on its post again** (2026-12-28, seen while drawing seatposts): on every bike the head stood 2 cm behind the top of the post, since the post follows the seat tube's lean and the head was put straight under the saddle.
  `seatpostHead` (partMesh.js) now starts where the post ends and leans back to the rails, and its bolt is behind.
