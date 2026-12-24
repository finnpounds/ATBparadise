# Shooting and paintball

Slingshots, BB guns, clubs, skeet, archery, paintball, disc shops, the lone holes and stands in the woods, gear.

- Out in the woods (Finn, 2026-12-18: "a bunch of the little shooting courses in the woods, or ... an isolated disc golf hole ... if you
  make the par, you get an item"): on every map five lone disc golf holes and five shooting stands (three targets at 10-26 m, four
  stones), each just off a trail in the trees, placed at the end of venues.js with their own dice. Lone holes are `COURSES` entries with
  `wild: true` (played like any course; their line must have no hidden rise, or the disc can't get there); stands are `WILD_RANGES`,
  shot by the range's code (`startShooting(practice, range)`). Each has a `prize` part no stash holds: par on the hole, or every target
  down, gives it once (`state.wild[key]`, the found card via `award` in main.js). Both show on the maps; they are not fast-travel spots.
- Gear (Finn, 2026-12-17: "be able to find better slingshots and better discs"): four discs, putter to distance driver (Aviar, Buzzz,
  Leopard, Destroyer), and four slingshots (forked stick, Daisy B52, Wrist-Rocket, Black Widow). Two discs lie lost in the rough by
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
  each), on the hotbar, in the bag and on the Carried tab. On foot, any map: a rifle raised sets up to five steel plates 40 to 220 m out, the clearest way near
  where you look (since 2026-12-24 L2 takes it out as R2 does, the right stick or the mouse aims, L2 or the right button zooms, and pushing the left stick puts it away and walks on) (`setUpSteel` shoots each with both rifles first; never toward a building or a person), and any cans you put down count too; a
  shotgun sets down a small trap (`setUpTrap`) that throws a clay per press, now and then a pair. No end, no pay; best run in `state.club.run`.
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
  touch; not felt by Finn: aim speed, how hard the riders are, match length, the power-ups' size, the sounds.
  Bigger courses (Finn, 2026-12-22: "Paintball is awesome so far. I think options for slightly bigger maps"): three on every map but Starling Island. `COURSES`: the
  Yard (the first, 26 x 40 m, six players), Ghost Town (34 x 50, eight: plywood houses with doors and windows, no roofs) and the Fort (42 x 62, ten: a stockade round a
  tower climbed by steps). A piece of cover can have `y` (overhead: stops paint, not you) or `step` (walked up onto). `layBig(bigKeep(HERDS, LAIRS))` lays the two at
  `BIG_SPOTS`, the very last thing in main.js and check.mjs, no dice, so nothing placed moved. Any sign's card goes to the others, bike and all. `FIELDS` is all of them; `PAINT` the Yard.
  Records are kept by course (`recKey`). The first win at Ghost Town gives the Peacemaker, at the Fort the Recruit. Riders now turn up with one of two guns by style.
- New weapons (Finn, same message: "various different weapons that could be just applied throughout the rest of the game"): nine, all sold at the shooting clubs, used on foot,
  at the ranges and pop-ups, and in paint. `SLINGS`: M1A1 (type `auto`), Peacemaker revolver, Barnett Recruit (`crossbow`: a press spans it, the next looses), Cold Steel blowgun (`blow`;
  in paintball `quiet`, so a near miss scares nobody). `RIFLES` (`action`): Henry Golden Boy, Ruger 10/22, Shiloh Sharps. `SHOTGUNS`: Stoeger Coach Gun, Benelli M2. A new type needs `trigger`,
  `slingNote` (gear.js), `shootHelp` and `buildGun` (activities.js), `hold` (clubgames.js), `gunShape` (paintgame.js) and `paintGun`. All are `shop: true` or outside SLINGS, so nothing in the woods
  moved. Speeds are printed ones or guesses (the gear.js notes say). Not felt by Finn: prices, how each shoots, the bigger courses' pace.
