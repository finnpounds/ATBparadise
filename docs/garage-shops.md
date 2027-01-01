# Garage, shops and building a bike

Workshops, shelves, parts runs, complete bikes, the stand and frame pile at home, frame papers, sharing, looking at other people's bikes.

- Found and bought parts go straight to the inventory; it opens anywhere. Nothing is hauled back.
- No more tune-ups (Finn, 2026-12-29: "just cut it if it's too much. It doesn't honestly add that much", then "I'm thinking about even just cutting the
  whole tune-up feature. Like, it feels somewhat unnecessary"). Parts don't wear as you ride and nothing needs a tune-up. Every part rides as new, on
  every save; `conditions()` gives `tuneFor` only how true the wheels are. The number in `owned[slot][id]` is how used a part was when you got it: it sets
  the price and the story's gray tier, and is shown as used or new, never as a percentage. Gone: tune-up kits (an old save's are paid back once, 8 caps
  each, `KIT_WORTH`), the full service, the condition bars, the Wear % box, the dry chain's sound. A toolbox found holds caps, in the same places.
  Kept: truing wheels, breakdowns, washing, recabling (for the color). Chain lube is worth 2% more push for about 4 miles (`LUBED_POWER`), and a chain
  snaps at 1 in 150 km of standing hard, worn or not. Hal's first job keeps its id, `chain`, and is now to oil the chain, with the bottle given.
  Don't rename that step: saves stand on it. The oil's push, the snap rate and the 8 caps are guesses, not felt by Finn.
- Shops (Finn, 2026-12-16: "build everything in with the co-ops and shops, perhaps even make more of
  them"): nine workshops, each selling parts from its own specialty, with a free bin, supplies (lube,
  coffee at some, stash maps at some), a notice board of parcel deliveries and trade-in. Shelves,
  bins and jobs restock every 4 km ridden. Only parcels take saddlebag room (the cargo part's carry
  number). Repaints cost caps at a workshop.
  Saves refer to workshops by position in `WORKSHOPS`, so add new ones at the end. A parcel can go to any workshop but the
  framebuilder, found or not (Finn, 2026-12-20: "Parcel jobs should even point to places you haven't found"), and one taken is
  tracked at once (who sends what since 2027-01-01: [deliveries](deliveries.md)): a Deliveries mission (`parcel:<key>`) marked at the workshop itself, so the ★, the objective line and the pin lead there.
  Fog of war (same message: "a slight fog of war on the map"): `src/fog.js`. The full map is cut into 40 m squares, each cleared once
  the bike has been within 130 m (`state.seen`, the map's save, a hex bitset); the rest wears a soft grey haze under the marks.
  A save from before it starts with the town, the workshops on the map, found stashes and reached summits cleared. Not on the minimap.
- Fuller shops (Finn, 2026-12-20: the town's bike shops "should have like pretty much everything you need there to build a bike in
  different various categories ... more fleshed out inventory" at the others; `shelf` in economy.js). The co-op and the bike shop lay
  their shelf out by department (`DEPTS`: Frames, Wheels and tyres, Drivetrain, Brakes, Cockpit, Saddles and pedals, Bags and racks;
  the Shop tab's aisles are partsrun.js's now, below) and stock by `FLOOR` (bike shop about 130 parts, co-op 86): a slot's first
  part is picked to go on a house bike built from the ones before it (`why`), its second on a second house bike round the second
  frame, each drivetrain from one groupset where it can, so one of everything on the floor builds a bike (check.mjs builds it). The
  bike shop sells new parts (2005 on) and the undated classics still made (Nitto, Brooks, MKS: it used to have no bars, grips,
  saddles or pedals at all). A shed stocks seven (hidden eight) round each of its specialties in turn, small hardware less, four in
  five in its bent (`BENTS`, `bentOf`, from its name: vintage, nineties, classic, modern or mixed, each with its own wear and mark-up;
  the bent must have three parts in each specialty), said on its For sale heading.
- Shops as shops (Finn, 2026-12-22: "you can't really tune up cable housing ... recable bike could be an option. From various shops, and shops could carry
  different colors of cable and brake housing"; "the clip pedals like SPDs should be more widely available. Same with SPD, like shoes"; "Start thinking about
  the shops as like I don't know, actual shops"; `src/shopkeep.js`). Housing is for its color: it doesn't wear. Every shop's Cables and housing
  has its own rolls, new colours a restock (co-op plain Shimano, hardware-store ends and three Jagwire colours; bike shop six Jagwire and six of the
  dear ones; framebuilder SimWorks, braided, Nokon; sheds three), each a matched brake and shift pair tried on by picking it: Recable fits it while you
  wait, Buy set is the housing alone. Always the full set at one price, whatever the bike runs (Finn, 2026-12-22: "housing should be sold in full sets of brake
  and shift"): the half it has no use for goes in your spares, housing found by the trail brings its other half (`housingSet`), and brake and shift can still be two colours. Housing is off the shelves and out of the free bins.
  Clip-in pedals and shoes have a heading of their own at every shop but the framebuilder's, never on the shelves or clothes racks as well; a new clip-in pedal has to match
  `clipless` in apparel.js. The rest was Claude's pick: the shopkeeper opens the Shop tab with what they notice about your bike; Service comes
  next (repairs, truing, wash);
  the bike shop and framebuilder sell no beer or cigarettes. Nothing placed moved. Prices not felt by Finn.
- Shop aisles and parts runs (Finn, 2026-12-22: "more clear sections of, like, oh, this is the headset section ... common items ... you have a bike in your stand, you should be able to pop over to the
  different shops and grab parts really quick and come back"; and "accessible for someone just wanting to kind of play the game"; `src/partsrun.js`). The Shop tab is walked an aisle at a time (the
  strip on top; L2 R2, Z C or a click): Counter, Your build, Complete bikes, the part aisles (Bars and stems holds headsets, and so on), Cables, Clothes, Supplies, Sell. Each kind of part has its heading and one plain sentence, on the ordinary
  part tabs too. The co-op and the bike shop always have the same common items (`staples`, never sold out, on top of the shelf that changes); a part the bike in your stand needs that nobody keeps is got in for it.
  With a half-built bike in your stand a shop opens on Your build: that bike is the one on screen, Grab buys all it needs there at one press (as far as the caps go), and the other shops' share is listed. In the part aisles every part says ★ The one
  to get, ✓ Goes on, or ✗ and why; Shopping for switches to the bike you ride. Bought parts are kept for that bike (`got` on it); at home Fit the rest puts them on. It is an Errands mission until
  the bike is whole. A new slot needs a line in `PLAIN` and a place in `AISLES`; check.mjs builds every frame from the two town shops. Prices and which items are common are Claude's picks, not felt by Finn.
- What a frame needs (Finn, 2026-12-22: "click into frames that you don't have the necessary components for and see which ones you need, like what standards the bike requires that you don't have"; `frameNeeds`, `standards`
  in partsrun.js, `needRows` in workshop.js). A frame you can't finish opens a page in place of the list: from the garage's frame pile, Bike › Frame (one not found yet too) and any frame for sale (What it needs). Missing first, each with what the
  frame takes in gold (rear spacing, headset, steerer, brake kind, wheel size and widest tyre), why yours won't go on, and the part in town that does with its price and shop; then what is on another bike, and what you have. Circle, Esc or ‹ Back is
  back to the same tile. It reads the same rules as the stand and changes nothing; check.mjs asks it of every frame. The game has no bottom bracket or seatpost rule, so it names none. A new rule in `why()` wants its words in `standards`. Seen headless; not felt by Finn.
- Complete bikes (Finn, 2026-12-21: "there should probably also be stores that sell like complete bikes too. Some like full builds";
  `src/completes.js`): top of the Shop tab's sales. A restock, the co-op has three (old, used; about 85 to 130 caps), the bike shop four (new;
  about 195 to 285), the framebuilder two full builds, and a shed that sells frames one in its bent. Priced as a share of the parts' price
  (`FLOOR_BIKES`; a full build 1.1x), always under what the parts cost loose there and over their trade-in; never one on a frame you have. Picking
  one tries it on; Ride it out leaves on it and the bike you came on goes home to your garage whole (its lights come along if the new one has none), Send
  it home puts the new one there. The seatpost is set for your height and the frame gets papers. The first two for sale stand in the shop's yard,
  as they were when you rode up. Racks and bags in the four newer places had no price (NaN), which also broke what a buyer paid for a racked
  bike: they now cost as cargo. Nothing placed moved. Prices not felt by Finn.
- Each workshop has a yard on its trail side: a bearded shopkeeper holding a tyre, a bike in a repair
  stand, a bike on the wall. Within 4.5 m, Enter or d-pad left/right opens the Shop tab; I opens parts anywhere, and the Shop tab is on them only here (screens.md, 2027-01-01).
- Shops, people and story (Finn, 2026-12-18: "missions and story mode... challenges... a bike shop where you can buy newer parts and
  groupsets, a bike co-op with old parts... more NPC's... ones who want bikes... your own garage"). The town's workshop (`WORKSHOPS[0]`)
  is a co-op (`kind: 'coop'`): eight used parts from before 2000 (or undated), cheap. A bike shop (`kind: 'shop'`, appended after the
  sheds) sits in the town's third building on every map: six new parts from 2005 on at 1.5x, and two boxed groupsets (`groupsets()`).
  The town's fourth building is your garage (`world.GARAGE`): up to six whole bikes kept with their parts (`state.garage`); storing one
  needs a whole second bike in spare parts (housing, chainring bolts and crank caps are shared). Eight people (`people.js`) stand by
  sprint starts; six want a build-book kind of bike and buy it from your garage at 0.7x its parts' new worth plus a bonus. The story
  (`story.js`, 19 steps, 6 chapters) runs by itself from the first load: goals top right, the place marked on the minimap, lines on the
  found card; counting goals count from the step's start and shrink to what is left on the map. The alleycat (from the co-op's Shop
  tab): four workshops nearest the co-op (hidden ones too), any order, back inside the straight-line tour at 4 m/s plus a minute.
- Swapping parts between bikes, undo, wear (Finn, 2026-12-20: "I left this bike light on this one bike. I need to grab it off that
  bike"; "an option to like undo"; "show wear percentages"; "a this bike tab"; "build wheel sets just like independently"). On the
  Garage tab each kept bike has Parts: take any part but the frame off into My parts (`takeOff` in garage.js), leaving a gap (`missing`),
  or put back the part it had or another spare that goes on (`putOn`). Ridden out, a gap is made up from your best spare that fits, or
  left empty where the slot can be; a bike with a gap is not `whole`, so no buyer takes it. Wheelsets (`state.wheelsets`, rider save, up
  to 8): Keep them on the Wheels tab puts the bike's rims, spokes, hubs and tyres (with lacing, wheel size, trueness and tubeless setup)
  on the rack and builds the bike wheels from spares (at a workshop for `BUILD_PRICE`, free at home); Put on swaps a kept pair with the
  bike's anywhere; Take apart returns the parts. Undo (button, Ctrl/Cmd+Z or U, the touchpad or View held on a pad) steps back any
  change to the bike, the garage or the rack made while the parts screen is open; a
  part bought, sold or found since stops it (`undos` in workshop.js). This bike lists every part on the bike.
  The wear percentages went with the tune-ups (2026-12-29).
- The big garage (Finn, 2026-12-20: "pick out a frame, put the frame in the stand ... fully build the bike at your stand ... unlimited
  inventory for the workshop garage ... selling duplicates at the stores ... all the frames you have not found yet are hidden"; "leave many
  [bikes], and they should all be like nicely sort of there, displayed ... default take your lights off"; "make the home shop like way
  chiller"). No limit on kept bikes or wheelsets (`ROOM`, `WHEELSETS` are Infinity). Frame pile (`framePile`, `buildPlan`, `buildUp` in
  garage.js; top of the Garage tab): every owned frame not on the bike; Build it up keeps the bike you rode and makes
  the frame up from spares, and where they run out from the bike just kept, which is left with gaps; `swap` likewise
  takes a missing part off the bike going in. Duplicates (`src/spares.js`: `gain`, `lose`, `state.dupes`, rider save): a second copy of a
  part is no longer turned into caps on the spot; the worse copy goes to Duplicates, takes your copy's place when that goes onto a kept bike or
  wheelset, and any workshop's Shop tab buys them (Sell, Sell all) at trade-in. Every place a part joins or leaves `state.owned` should
  use `gain`/`lose`. Lights (`LIGHTS`: light, tail) come off a bike left at home and go onto the one ridden out where it has none.
  Frames not found yet are hidden on the Frame tab unless `settings.hideFrames` is false (Settings › Hide frames not found yet, on by
  default). The yard (`buildShed`): the newest kept bike in the stand, the seven before it in a row beside the building
  (`GARAGE.shed.park(k)`), five spare frames in a rack (`shed.frames`), a rug, spool table, camp chair, boombox, plants, dartboard,
  bunting, tyre stack, bird house, flamingo and embers in the drum after dark; all its boxes are baked into one mesh. The garage's map
  mark is a house icon. Not done: parts on other kept bikes are not used by Build it up.
- The stand at home (Finn, 2026-12-20: "instead of the menu view, it should be on your stand and you can look around it and it's like
  illuminated"; "go hit the menu, get a bike frame, put it in the stand, and then put it all in"): the parts screen opened at home (the
  garage's Enter card or the workbench on foot) draws the inside of your garage instead of the studio backdrop (`room`, `setHome` in
  workshop.js): plank walls, a workbench and pegboard, shelves of tyres, wheels on the wall, a mat, the bike up in the repair stand
  (`buildStand`, raised `CLAMP.y`; on the Kit tab it stands on the floor for the rider) under a hanging work lamp (a shadowed SpotLight)
  and two dim shop tubes. Looking closer (Finn, 2026-12-21: "zoom in in the home workbench setting ... look around at the bike more,
  look at certain things a little closer"; `view`, `now`, `setLook`, `steerLook` in workshop.js, on every parts screen): the camera goes round a
  point on the bike, down to 32 cm from it. Drag goes round and over, the wheel or a pinch zooms where it points, a right-drag or two
  fingers move across, a click or tap on a part goes to it and names it (off the bike, the whole bike again). The Look closer button or
  R3 puts the list and numbers away; then the right stick goes round, the left moves across, R2 L2 zoom, L1 R1 step from part to part
  (`STOPS`), Triangle is the next rig, and R3, Circle, Options or Esc goes back to the list. On the Garage tab each pile frame has Bare
  (piece by piece, below) and Built up (all on at once, as before). A walk-in garage on foot was looked at and left out: the shoulder camera sits 2-3 m back with nothing keeping it out
  of walls, the building is solid in `blocked`, and the stand screen is that room already.
- Piece by piece (Finn, 2026-12-21: "it starts with the blank frame and you put everything in it piece by piece? I'd like it to be that way.
  And have an option to like take parts off and put them in your parts bin or something"; `src/stand.js`, no rendering; the bin went on 2027-01-01, "One inventory" in finds-bags.md). Bare puts the empty
  frame in the stand and keeps the bike you came on, whole (`rode: true` on it). `state.off` (rider save) lists the empty places; `state.build`
  keeps stand-in parts there so every rule still reads a whole build, so anything that looks at `state.build` for what is really on the bike
  must ask `onBike` (garage.js) or skip while `state.off` has entries (`checkBook` in main.js does). This bike lists the empty places (Pick one
  opens that part's tab; derailleurs and shifters can be gone without) and, under them, what is on, each with Take off (into My parts). Order matters only where a part hangs on another (`HANGS`: bars on the stem, tyres on the rims): taking one off takes what hangs on it
  off too, into My parts. Parts in My parts and on kept bikes are all in reach at home. Small hardware (housing, ring bolts, caps, clamp, skewers,
  nipples, ferrules) comes and goes with its part. Any whole bike can be taken apart the same way at home. Only a whole bike is ridden: leaving
  with one unfinished keeps it in the garage (the yard draws it as far as it has got) and puts you on the bike
  you came on (Finn, 2026-12-22: "put a few parts on it and pause and still ride your same normal bike out of there"). Its parts are in reach
  like any other bike's (they were not until Several builds, below), last in line, and leaving puts back what you took, or a spare. Go back to the build from Carry on, first on
  the shed's card and on the Garage tab. A page loaded mid-build does the same (`heal`). Fit the
  rest for me fills what is left. Undo steps through all of it. Rigs, Play build, sharing and wheelset keeping wait until it is whole.
- Several builds at once (Finn, 2026-12-23: "you should totally be able to have several builds going at once"; "make it easy to grab parts off other bikes and things if you're working at your shop ... multiple stands or something. Or like you can
  buy them"). Where older entries say the one bike in your stand, this wins. Each half-built bike holds a repair stand (`stand` on it, the rode bike has none): one to start, more 15 caps each at the co-op and the bike shop (Supplies; `state.stands`, rider save).
  With none free, Bare is off and says why; Carry on always works, and builds from before got stands free (`countStands`). A part is on one bike only. In a place, "On your other bikes" lists what would go on and whose it is; an empty place offers "Take the X off the Y". Take
  apart puts a build's parts in My parts and frees its stand. Shops, `plan` and the Errands missions go build by build (`runFor`; Shopping for picks one, or the bike you ride, which has a page of its own there: what is on it, what is sold here for each place), and what you grab is set aside for that build (`state.aside`): the other builds' lists don't
  count on it and Sell all leaves it, but you can still fit it anywhere. The stand rule, price and setting aside are Claude's. Seen headless; not felt by Finn.
- The garage as a grid (Finn, 2026-12-23, of the Garage tab: "I don't like this interface. make them scrollable in the standard 3x grid with sub-options for each to do the various things"). Where older entries describe rows and buttons on the Garage tab, this wins. Your builds, Your garage (the bike you are on first),
  Frame pile and Test loop are plain tiles, three across, with no buttons on them; picking one opens a page of its own (`openPage` in workshop.js: `{ bike }`, `{ frame }`, `{ loop }`): the bike itself on screen with its numbers against yours, then what can be done (Ride it, Carry on, Into the stand, Test loop, Take apart), then its parts.
  Circle, Esc or ‹ Back is back to the same tile. A new thing to do with a kept bike goes on `bikePage`. A kept bike's tile picture leaves out what is not on it. Seen headless; not felt by Finn.
- Home shed (Finn, 2026-12-19: "a little home shed where you can dump parts ... a place you can chill"): the garage's front wall has a
  yard (`GARAGE.shed` in world.js, drawn by `buildShed` in main.js): workbench and pegboard, milk crates showing your newest duplicates, a repair
  stand with the bike stored last, a couch, cooler, fire drum and string lights that glow from dusk. Enter there opens a card: work on
  your bikes (the Garage tab, now with a Workbench, free truing, lube, breakdown fixes and wheel builds at home), sit on
  the couch (camp's evening, `mode.home` in activities.js: a beer or free coffee, sleep in your own bed, always a full night, `sleepHome`
  in camp.js), or off the bike. There is no parts bin (2027-01-01). Walkable on foot (2026-12-19): walk up to the
  workbench, stand or crates and ✕/Space opens the Garage tab (`openShed`); to the couch, drum or cooler and it sits you down by the fire.
- Sharing builds (2026-12-19: "Export your bike as a link or a picture card friends can load"; `src/share.js`): Share on the parts
  screen (by the rigs) copies a link, `…/ATBparadise/#bike=<code>` (the parts that differ from `STOCK`, the fit, lacing, wheel, frame
  work and the rig's name, as base64url JSON; in the hash, so the friend's own save is used), shows it to copy, and downloads a 1200 × 630
  picture card (the bike side on from thumbs.js, its parts and ride numbers). Opening a link puts the build in the rigs as "Shared: name"
  and offers to ride it now in free build. Unknown part ids load as the stock part.
- Frame provenance (Finn, 2026-12-19: "I really like frame provenance"): every frame you own has papers (`state.papers[id] =
  { seed, how, date }`, written by `take()` the first time a frame comes to you; old saves get them on load). provenance.js makes the
  serial, what the years left on it and up to four owners before you from the seed, ending with how it came to you (found where and
  near which trail, bought where, a free bin, a prize). People, prices and serials are made up; places and events are real and only
  appear inside the years they ran (Repack, the 1990 Durango worlds, the Kamikaze, Canaan, Kingdom Trails, D2R2, Tour Divide,
  Rasputitsa). Grails keep original decals and their first owner gets a race story. Papers show on frame tiles' card, the found card
  and the Book tab; they are story only and change no numbers. The garage tab has a photo wall (`state.wall`, last 24): a build
  book entry and a bike sold go up by themselves, Hang it adds the bike on the stand, thumbs.js draws each photo as its whole bike.
- Checking out other people's bikes (Finn, 2026-12-23: "should totally be an option to check out other peoples builds too"; `checkOut` in workshop.js and main.js): anyone's bike on the parts screen at full detail, every part listed by area, its numbers against yours (both as if new), Look
  closer and Play build. Only to look at: nothing in there changes them, your bike or the save (`guest`; anything new on the parts screen that changes a build must do nothing while it is set). From the card of whoever you are talking to, playing or helping, and the bike show's; from the action button by a bike standing about
  (a rider's, a person's by the trail, a shop yard's two, a friend's on your ride); on foot when you are nearer it than anyone to talk to. `bikeBy` in main.js is every such bike: a new one that stands about goes there. Looking only, with no taking parts or copying the build, is Claude's reading. Seen headless with keys, a fake pad and touch; not felt by Finn.
- A shed keeps to its bent (2026-12-25, Claude's): never more than half of its shelf is from outside it, however the dice fall (`strays`, economy.js). About one restock in 200 used to break that, and any new part in the catalogue could bring it up, as the 1974 Raleigh's did.
- A town shop's two house bikes never start from a frame with no derailleur hanger (2026-12-28, `shelf` in economy.js): the box of parts on its floor has a derailleur in it, so the floor did not make a bike. New parts in the catalogue move the dice and brought it up on three maps.

- **A cassette is finished where it is sold (2026-12-31).** Finn, in No Hurry: "a lot of 12-speed cassettes, and then not a lot of derailleurs that fit them that are available. At least in the first island. Maybe that's intentional." It wasn't. Counted over eight deliveries, 9-speed and up cassettes that could be made to click from the same shop: 19% on Clearanceville in No Hurry, 14% at Spindle Creek
  (which had a 12-speed cassette most days and never a 12-speed derailleur), about 55% in Explore. Now every shop that keeps cassettes, derailleurs and shifters puts out a pair that clicks for each cassette, and a chain (end of `shelf` in economy.js, `src/gearmatch.js`): all of them in the town shops. By feel only where nothing the shop keeps would click. A shed's seven things are as they fall, and the feed mill at Spindle Creek keeps 8 speeds and under.
  A cassette's card says what shifts it here, or which shop has that, unless your bike shifts it already. Not yet judged by Finn.
- **What you buy leaves a gap; fuller shelves (2026-12-31).** Finn: "breaks, break levers, everything, they only show 5, and when you buy something, a new one appears. Is that a glitch?" It was: shelves were dealt from what you don't own, so a part bought (or found, or sold) dealt them again.
  Now every shelf, rack, bin and street counter goes by what you had when the restock came in (`had` in economy.js, `state.stocked`, which goes with the rider) and leaves out what you have got since (`gone`). The next restock (2.5 miles) fills the gaps. Anything new that deals from unowned parts must use both; `check.mjs` buys six parts in each shop and compares.
  The town bike shop has about 130 parts on its floor (was about 65) and the co-op 86: brakes went from 9 to 14, levers the same. `FLOOR`, and brakes and levers in shopkinds.js. How many of each is a guess; sheds keep their seven. The common items never sell out. Not yet judged by Finn.
- **Rims and tires in sizes (2027-01-01).** Finn: "for the tires and the wheels ... have the tire widths and stuff, like the same way the rims have their sizes"; of rims "saying like 4 different things on them. Like what that mean?"; then "different shops should have them in like different sizes ... you should be able to select it and like look through what sizes they got".
  - On a picture: a tire as it is sold (26 × 2.1), a rim's wheel and its inside width, a hub's width. **One size, the one for the bike on screen**, in red if it isn't to be had in it (`sizeMarks` in workshop.js). A cargo bike's small front wheel is added with a +.
  - A shop has some of the sizes a rim or tire is made in, its own each delivery (`sizesAt`, sizes.js, dice of their own, so no shelf changed). Each leans to one wheel size. Bins, seconds and the free bin have one. What is always in stock, got in for your build or made to order comes in all, so nobody is stuck.
  - Picked, it has a Buy button for each size here, yours first. With none in yours it says so, and who else on the island has it (never a hidden shed). Main street's tire counters open a list of sizes the same way (`more`, mainstreet.js). No Hurry's shops use the same screen.
  - **The size you buy is the one you own**: `state.sized['slot|id']`, in `RIDER`. No entry means any size: everything owned before this, found, swapped, posted or on a complete bike. Ask `wrongSize` where a part goes on a bike; a place that forgets lets it on, and `settleSizes` then counts it as that size. Never make it fail the other way.
  - Each tire still has one width to a wheel size. The shares (`LEAN`, `HALF`) are guesses. Seen headless; not felt by Finn.
### The co-op house (2026-12-30)

Finn: "just like somehow make it clear that your house is your little house, or it's just a safe house, or like the co-op house where you can stay or sleep. And there's all the bikes and the fire and the chilling space on like all the islands". The yard was already on every map (`world.GARAGE`); it was called your shed, your garage and home by turns.

- `coop()` in main.js: in Explore, No Hurry and Story mode it is **the co-op house**, on the map, on the card, on the parts screen, by the fire and on a board over the door. With the long story on, and in the told stories, it is still your shed. The place in the parts screen where your bikes are kept is still the Garage.
- With fewer than three of your own in the row, the house's own bikes fill it up to three (`HOUSE_BIKES`; a guess). Looks only: nobody can take one out. They are solid to other riders like yours are (`houseRow`).
- Where there is a porch (The Big Ring) the board stands on the edge of its roof. High Flange's was the only front with no door; it has one drawn now.
- The legends' pictures hang 6 inches higher, over the board.
- **It says what it is, once** (Finn, 2027-01-01: "your whole house thing isn't explained, and like you just have that one in every map. It's interesting"; `meetHouse` in main.js). The first time you come within 26 feet of it, a card: "A bed, a fire, and a stand to build bikes on. Riders put one on every island, so nobody has to ride home in the dark. Stay as long as you like."
  On the second island: "There's one on every island. Same key, same couch.", and if you keep bikes, "Your bikes came over on the early boat." Never again after that (`settings.told.house`, `house2`).
  - With the long story on it is your shed, once it is mended, and on the second island "The Authority put one on every island. It only ever had the one plan." Not in the told stories or Story mode, where Dot and Edie say it, nor during the first lessons.
  - **Ask `coop()`, never `repairs.on`, which house it is.** Open Explore counts as `on` wherever an island has a chapter, so until 2027-01-01 the house was "your shed", with no board, on those islands in Explore and No Hurry, and the co-op house on the rest. Likely much of what was confusing.
  - The words are Claude's, shown to Finn. Seen headless; not felt by Finn.
