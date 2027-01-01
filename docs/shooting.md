# Shooting and paintball

Slingshots, BB guns, clubs, skeet, archery, paintball, disc shops, the lone holes and stands in the woods, gear.

- Out in the woods (Finn, 2026-12-18: "a bunch of the little shooting courses in the woods, or ... an isolated disc golf hole ... if you
  make the par, you get an item"): on every map five lone disc golf holes and five shooting stands (three targets at 10-26 m, four
  stones), each just off a trail in the trees, placed at the end of venues.js with their own dice. Lone holes are `COURSES` entries with
  `wild: true` (played like any course; their line must have no hidden rise, or the disc can't get there); stands are `WILD_RANGES`,
  shot by the range's code (`startShooting(practice, range)`). Each has a `prize` part no stash holds: par on the hole, or every target
  down, gives it once (`state.wild[key]`, the found card via `award` in main.js). Both show on the maps; they are not fast-travel spots.
- Gear (Finn, 2026-12-17: "be able to find better slingshots and better discs"): four discs, putter to distance driver (Nuthatch, Beeline,
  Freckle, Icebreaker; renamed 2026-12-29, golf.md), and four slingshots (forked stick, Daisy B52, Wrist-Rocket, Black Widow). Two discs lie lost in the rough by
  the course (`LOST` in venues.js; ride over them), the B52 is the prize for the first clean five at the range, and the rest are sold
  at every other workshop. △ or 2 changes disc in disc golf. Slingshots fly as before; discs fly on their printed flight numbers (below).
  BB guns (Finn, 2026-12-18: "find different types of slingshots and bb guns and the like") share the slingshots' list (`SLINGS`,
  `state.gear.slings`), each with a `type` that sets how it shoots: `sling` draws, `lever` (Daisy Buck, Red Ryder) is cocked by one
  press and fired by the next, `pump` (Crosman 760) pumps while held (0.3 s a pump, sighted in at ten; fewer shoot low), `pistol`
  (Daisy Powerline 15XT, CO2) fires each press and sways more. BBs fly at the maker's fps with a steel BB's drag, much flatter than a
  stone, but each shot is thrown off the aim within the gun's `scatter`. △ or 2 at the range changes what is in hand (`state.gear.sling`;
  without it, the best slingshot). The Buck and the 15XT lie in the woods on every map (appended stashes, own dice); the Red Ryder and
  760 are sold with the other gear.
- Shooting clubs and disc shops (Finn, 2026-12-21: "in certain parts of the map are like disc shops, or ... BB gun slingshot stores. They
  just kind of look like gun stores ... a long distance rifle or two, maybe a bow and arrow ... skeet shooting"). Each map but Starling
  Island has one of each out in the country (🥏 and 🏹 on the maps, fast-travel spots). `layClubs(herds)` runs last, after `layMotels` (main.js and check.mjs,
  after the railway; the herds are found before it and handed in), with its own dice, so nothing placed moved: hashed on every map, only
  `BUILDINGS` (+2) and the trees, bushes, plants, rocks and a log in the lanes differ. After any map rebuild run `tools/clubspots.mjs`.
  Disc shop: eight more discs (`shop: true` in gear.js: sold only there; flight numbers from infinitediscs.com) and the ones workshops
  sell, each with its flight in words. Shooting shop: every slingshot and BB gun with a price, and two bows (Samick Sage, Bear Legit; type `bow`
  in `SLINGS`, so they work at the ranges, on foot and in the bag too). Rifles and shotguns (`RIFLES`, `SHOTGUNS`; owned ones in
  `state.gear.locker`): a CZ 457 .22, a Tikka T3x .308, a Remington 870, a Browning Citori, sold only there; the club lends the CZ and the 870 on its
  own ranges. Bought, they travel with you (Finn, the same day: "absolutely have the rifles travel with you too"), packed as `longguns` (about 3 kg
  each), on the hotbar, in the bag and on the Carried tab. On foot, any map: how they come up and what they hit is in the
  2026-12-25 entry at the end (until then a raised rifle set up steel plates of its own and turned you to them; `setUpSteel` is gone). A shotgun's small trap (`setUpTrap`)
  throws a clay per press of L2, now and then a pair. No end, no pay; best run in `state.club.run`.
  Four games, all first person: the long range (10 rounds through a scope at steel 50 to 300 m; marks for each plate, wind that drifts the
  round, the ring heard at the speed of sound; plates past the view distance are left out and it says so), archery (9 arrows, butts at 18, 30
  and 45 m, ten rings), pop-ups (45 s with whatever sling, BB gun or bow you carry; blue is a friend) and skeet (12 clays or the real 25
  round eight stations; press to pull, press to shoot, lead it; a miss says how far behind). The field is American skeet's (21 yard
  circle, houses, crossing point, from Wikipedia); the clays are drawn near twice life size and the pattern is a touch kind. First round pays 4
  caps, a new best 3, every plate rung 8 a club, 90 at archery 6, a straight 12 or 25 at skeet 8 or 20. Bests: `state.club` (rider save).
  `trigger()` in gear.js is what a pull does by type, shared with the slingshot range. Bullet speeds and drags are from general knowledge.
  Not felt or heard by Finn: aim speed, sway, the skeet lead, prices, the shots' sounds.
- Paintball (Finn, 2026-12-21: "you can use all the various weapons you get in the game, but they just all switch to, paint"; "I don't think
  that the CPUs have to be like that sophisticated, just enough to be fun"). Step one of three: one course, free-for-all (first to 12, 4 minutes)
  and team deathmatch (three on three, first to 20, 5 minutes) against five riders; not built: capture the flag, domination, more courses, friends,
  bikes on the course. A 26 x 40 m field on every map but Starling Island (🎨 on the maps), the same course each time: a bus in the middle, bales,
  crates, barrels and plywood, the same from both ends. `layField(paintKeep(herds))` runs after `openViews` in main.js and check.mjs, at a
  stored spot, no dice: nothing placed moved (hashed on the eleven there were; only plants and a few trees and rocks inside it went). After any map rebuild
  run `tools/paintspots.mjs`. One hit and you're out for 2.2 s. The rental marker (Tippmann 98) is always there; every slingshot, BB gun, bow, rifle and
  shotgun you own can be used (balloons, single balls, paint-tipped arrows, a cloud of paint). Run, sprint (five seconds of legs), hop, duck, slide. The riders
  run a loop: pick cover, run there, duck, look out and shoot; five styles; they get sharper as you win (`skillFor`). Beer, cigarettes and
  spliffs lie about the course, and yours come along: picked up they only go in the bag; drunk or smoked (V, N, L3, no shooting meanwhile) a beer makes you
  faster with a looser aim, a cigarette steadies you and shortens the sprint, a spliff only pays a cap a hit, `HIT_CAPS` 10 a match (the
  limit is Claude's, not Finn's). Records in `state.club.paint` (rider save). check.mjs plays matches on every map. Seen headless with keys, a fake pad and
  Jumping to a field from the full map puts you down by its sign, facing it (`spotOf` in paintball.js). It had no heading until 2026-12-26, and a bike put down with none is nowhere: it vanished and every screen and sound after it failed until a reload. Anything in `activities.spots()` needs x, z and heading; check.mjs looks at the fields.
  touch; not felt by Finn: aim speed, how hard the riders are, match length, the power-ups' size, the sounds.
  Bigger courses (Finn, 2026-12-22: "Paintball is awesome so far. I think options for slightly bigger maps"): three on every map but Starling Island. `COURSES`: the
  Yard (the first, 26 x 40 m, six players), Ghost Town (34 x 50, eight: plywood houses with doors and windows, no roofs) and the Fort (42 x 62, ten: a stockade round a
  tower climbed by steps). A piece of cover can have `y` (overhead: stops paint, not you) or `step` (walked up onto). `layBig(bigKeep(HERDS, LAIRS))` lays the two at
  `BIG_SPOTS`, the very last thing in main.js and check.mjs, no dice, so nothing placed moved. Any sign's card goes to the others, bike and all. `FIELDS` is all of them; `PAINT` the Yard.
  Records are kept by course (`recKey`). The first win at Ghost Town gives the Peacemaker, at the Fort the Recruit. Riders now turn up with one of two guns by style.
- New weapons (Finn, same message: "various different weapons that could be just applied throughout the rest of the game"): nine, all sold at the shooting clubs, used on foot,
  at the ranges and pop-ups, and in paint. `SLINGS`: M1A1 (type `auto`), Peacemaker revolver, Barnett Recruit (`crossbow`: a press spans it, the next looses), Cold Steel blowgun (`blow`;
  in paintball `quiet`, so a near miss scares nobody). `RIFLES` (`action`): Henry Golden Boy, Ruger 10/22, Shiloh Sharps. `SHOTGUNS`: Stoeger Coach Gun, Benelli M2. A new type needs `trigger`,
  `slingNote` (gear.js), `shootHelp` (activities.js), `buildHeld` (heldgun.js), `gunShape` (gunshapes.js) and `paintGun`. All are `shop: true` or outside SLINGS, so nothing in the woods
  moved. Speeds are printed ones or guesses (the gear.js notes say). Not felt by Finn: prices, how each shoots, the bigger courses' pace.
- Brass out in the country, and teleport shots (Finn, 2026-12-25: "also maybe teleport with guns. and when you hit r2 with the sniper it points you straight at a target-- I don't like the target range automatically popping up either.
  if you see a brass target in the distance you should be able to shoot at it"). A rifle or shotgun now comes up looking where you were looking (`takeAim` in activities.js; a view tipped at the dirt just ahead comes up level), and
  nothing is set up. R2 fires, the marks in the scope are for 50 to 400 yards whatever is out there, and what is under the crosshair is named with its distance. Clays off a trap come only when asked for: L2, the right button or Zoom with a shotgun up.
  Brass plates hang from pipe stands on every island (`src/brass.js`, 11 to 30 a map, stored spots found by `tools/brassspots.mjs`), each in sight of a trail 55 m or more off, and glint in the distance (`src/brassMesh.js`, three draw calls for all of them, only those within sight; a plate more than 40 m off is turned square to you, since one seen edge on was a line two pixels wide).
  Anything that shoots rings them, from anywhere: rifles, BB guns, slings, bows, the shotgun close by. Each first ring is counted ("1 of 23 on this island") in `state.club.brass`, by its place in the list: add to the end of `SPOTS`, never take one out.
  No caps for it. The targets at the ranges and the woods stands, and cans, can be shot from outside too; what is knocked over there rights itself after 25 s. The ranges and games at the club are as they were, and the second story has no brass (`layBrass`).
  Teleport shots are the disc's teleport with a gun (`gear.warpShot`, off until switched on): R1 or X while aiming, or the tile in the bag. You land where the shot stops, by the same rules as the disc (`arrive` is shared: nearest clear spot, not off the map, not past the leash).
  A shotgun doesn't. In story mode `hasTeleport` holds it back as it does the disc.
  `layBrass` runs just before `clearSights`, in main.js and check.mjs, with no dice; it takes out bushes and low plants round a plate and on its line from the trail, no trees. The search runs at high tide with the broken bridges still down, so check.mjs, which mends them, is what tells you one stands in the way. check.mjs rings every plate from its trail with every rifle.
  Guesses, not felt or heard by Finn: how many there are and how big, how strong the glint is, no caps, teleport off by default.
- Shooting as you ride (Finn, 2026-12-26: "You should probably be able to shoot also from like boats, like kayaks, canoes. You should be able to shoot while skiing, while riding a horse, while flying, all sorts of things"). One way for all of them:
  horse, skis, skateboard, canoe, Oru, sailboat, the boats with engines and the jet ski (R2 fires then, so the throttle is Cross or the stick), hang glider, paraglider (on foot or on the bike), helicopter (from the open door, always your own eyes) and the bike. R3 or G brings up what you last used there and puts it away; on the bike R3 is held
  (a tap is still the gears and the bell) and G does it once the gears are automatic; a touch screen has Aim in its top row, and buttons of its own while it is up. Right stick, mouse, I J K L or a finger aims; R2, a click or F fires; L2, the right button or Q
  steadies, and on a horse L2 or Q in a turn drifts (docs/horses.md, "Drifting"); Triangle or 2 goes to the next thing you own (`state.gear.mount`). Slingshots, BB guns, bows, rifles and shotguns all work. The mount is ridden with everything else meanwhile. The horse then goes by its own way, not the camera's; the helicopter climbs on R1
  and comes down on L1; steering, tucking, paddling and jumping are as they were. What carries you is asked every frame (`mountNow` in main.js): a new mount needs only `{ kind, eye, facing, speed, hold, look }` there and a line in `SEATS`.
  The trigger, the flight and the hits are quick hands' (`handsThen` in activities.js, told by `mountHands`), so brass, cans and dares count from up there; `mounted.set({ marks, gun })` is for runs that bring their own targets. A shot doesn't take the mount's speed with it: it goes where the
  crosshair is. Teleport shots stay off from a mount. A shotgun counts as one shot as wide as its pellets have spread. Nothing in the other stories (`SECOND`), nor on lifts, trains, or fishing.
  Must not break: riding with nothing up is as it was, and R3 and G on the bike. Guesses, not felt or heard by Finn: the camera's place, stick speed, how much speed loosens the aim, holding R3 on the bike.
- Target runs, and paintball on whatever you ride (Finn, same message: "that could just like give so many good shooting-based challenges ... paintball is so awesome. what about boat paintball, horse paintball, flying paintball, etc etc / or target runs on skis, biathalon style challenges
  with more disciplines"). Five runs: Balloon ride (horse), Duck run (boat), Biathlon run (skis), Sky balloons (hang glider or paraglider), Pie tin sprint (bike). Up to two of each on a map, where the map has the ground: `courses` in src/mountruns.js finds them from the horse fields,
  canoe launches, ski runs, glider launches and sprints already there, the same every time, and lays nothing solid, so nothing placed moves. A checkered flag marks each start and the full map shows them. Ride up to the flag and bring something up: a count of three, then go. Triangle or 2 during the
  count changes what it is: the run, a paint match on the same mount, or The Everything Biathlon (every mount the map has, one after another, put on each, the clock stopped between). Putting the thing away or riding off calls it off.
  A run is time plus seconds for each target left; gold, silver, bronze against a par by length. Records are the rider's, `state.club.mounts`. Pays 5 or 3 the first time and 3 for a best; the long one 15, then 6. Needs three kinds on the map.
  Paint matches are you and four riders, everybody for themselves, first to eight or three minutes; in the air, whoever is ahead when you land; on skis, at the foot of the run. Out for two seconds, and you ride on. First win pays 10, later ones 3. Your own thing in hand shoots the paint there.
  On horses this is no longer at the flag where the island has an open match: that one is ridden into, first to five (2026-12-29, docs/horses.md, "Horse paintball in the open").
  Must not break: a course's id is its place among its kind (records hang on it), and a run never starts itself again beside its flag until what you hold has been put away. Not in the other stories, nor before the first lessons are done.
  Guesses, not felt or heard by Finn: every number (`KIND`, `MATCH`): pars, spacing, how good the riders are, match length, how low scores run in the air. Only played by a bot in a headless browser.
- Five things to shoot that go with them (same message: "a charming little variety of shooting devices"): the Samick SKB horse bow, Super Soaker 50, Wham-O Snowball Blaster, Orion flare gun and Nerf Strongarm. The first medal on the horse, boat, ski, air and bike run gives you its own one (`PRIZE`);
  the shooting shops sell them too. They work everywhere slingshots do, and in paintball. `toy: true` lists them under Toys and flares; `hue`, `big` and `bright` are what flies out; `says` is the shop's line; `sound` the noise. They are the same shape in first person as from outside (`gunShape`), drawn thinner when long. The toys
  shoot harder than the real ones so that they reach. All `shop: true`. Guesses: every number, prices, which goes with which run.
- Shooting stands drawn by hand on the story's six islands (Finn, 2026-12-28, about Story mode: "details and hobbies and all that, like are disc courses thought about? there are so many hobbies and that could add real richness to the game"). All 25 stands
  were a mat and three posts in one of three layouts. Each is now one of nine scenes: The Old Truck, The Kitchen (pans on a beam), The Long Fence, Stump Stairs, Dry Dock (boats on blocks), The Last Wall, Harvest Home (bales), Wash Day, Ten Barrels; no island has the same one twice.
  Five targets, near to far, two stones over, a sign with the distances, a plank table and a log. The range near town keeps its posts (the biathlon needs them) and gets bales, flags, the table and the sign.
  `src/shotspots.js` holds the scenes and which stand has which (`AT`), `src/shotMesh.js` draws one mesh a stand. Laid last by `layShots`, no dice; a told story keeps the plain posts. `[scene, x, z, facing]` in `AT` moves a stand: six were, for they shot across a trail,
  stood in a stone wall or a fence, or (Wrenchberg, off Milk Run) aimed straight over a campfire with people round it. Keys, prizes and saves are as they were.
  Must not break: a target hangs or stands at least 0.55 m clear of anything solid beside it (that is how wide a stone is taken to be), and check.mjs keeps trails, footpaths, camps and people out of the line of fire.
  Guesses, not felt by Finn: the names, the distances, five targets to seven stones. A bot shot one can on Wrenchberg; nobody has cleared a whole stand yet.
- What goes in the pouch, and things to stake out (2026-12-28; Finn: "continue with item analysis as well. guns and such"; the review's answer was not more guns but better things to shoot, and to shoot at). `src/pouch.js`, `src/stakeMesh.js`.
  - Stones are free and for ever. Clay balls (burst in a puff where they hit), marbles (straighter, and shot flat they skip on water, up to four times) and steel balls (22% faster, they ring) come in pouches from the club's counter and the corner store,
    are picked in the bag beside the slingshots, and go one a shot. Only walking about: ranges, matches and clubs use their own stones, so no best there is changed.
  - Bought once at the club, set up from the bag about 30 ft in front of you, packed up the same way or when you are 270 yards off: six cans on a plank (the fewest shots is kept), four spinners (a full hit goes right round the bar), five plates on a rail
    (timed from the first to the last). They stand themselves up again after 5 s. Any gun, bow or slingshot counts, as with cans.
  - Seen in a headless game: each set up, hit and drawn, and one shot of each ammo fired. Guesses, not felt by Finn: all the numbers and prices.
- **A target pistol, a ski rifle and a pump paint marker (2026-12-28).** From the same drawn page ("keep going, your ideas here are all the right ones", Finn; the guns stay sport and targets). All at the shooting shops, last in their lists. The target pistol: one shot at a time, 1.3 s between, truer than any other pistol, for paper. The ski rifle: a .22
  whose bolt goes back with one finger, 0.32 s, steady to hold, for the biathlon. The marker: one ball a pump where the rentals spray, straight where you point it; on foot it throws paint at whatever you like. In paintball all three shoot paint as everything you own does (`paintGun`). Not built from the page: the shepherd's sling, which wants a throw of its own.
  Guesses, not felt by Finn: every number.
- **The shepherd's sling** (Finn, 2026-12-28, of the drawn pages: "keep going, your ideas here are all the right ones"). `SLINGS.shepherd` in gear.js, 12 caps at the shooting shops. Hold to whirl it round your head (`whirl`, 0.62 s a turn, up to speed in three); let go as it comes round to the front and the stone flies true, early or late and it goes wide to that side
  (`slip`, `SLIP`: a tenth of a turn is forgiven). A rush of air marks each pass. About 1250 ft against the best slingshot's 780. It is a `type: 'sling'`, so pouches, cans and friends' cans take it as they take a slingshot. Seen headless; the timing is a guess nobody has felt, and nobody has heard it.
- **A rifle looks like a rifle in your own hands** (Finn, 2027-01-01: "first person perspective with the gun. If you do a rifle, like it changes into a pistol for first person"). Two causes. Every gun was carried as the same long one, so a pistol was a rifle until it came up; and a long gun raised was a short receiver and a stub of barrel seen from
  straight behind, which read as a pistol. Now each gun is carried as the one it is, in both views and in the bag (`lookOf`, `carryGun` in activities.js, by `paintGun`'s look), and `src/heldgun.js` draws every gun before the camera, for quick hands, the cans, mounts and the clubs alike: butt, grip, receiver, fore-end, barrel, sights, and the lever, pump or slide.
  From the hip a long gun is held low and to the right with its side to you (`LOWERED`); L2 brings it up under your eye. The clubs' and your own shotgun have your two hands on them now, the left one working the pump. Your own rifle still goes straight to its scope. Paintball draws its own (paintgame.js), as before.
  Must not break: shots still go where the crosshair is; only the drawing moved. Guesses, not felt by Finn: `LOWERED`, and barrels drawn a little longer than life, since from behind they look short.
