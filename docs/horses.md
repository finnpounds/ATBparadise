# Horses

- **Riding the horses (2026-12-26).** Finn: "You should also be able to ride the horses." Then: "some kind of like platforming game where you just like are riding the horse and you can jump and wall run and like flip and like do all that sort of fun, like magical
  horse activity". And after that, which settles it: "The horse should just be like normal horse though, from the game. ... there should be horse fields near these like platforming objectives. And you should be able to use them to like get up to some like crazy thing, you
  know, or like you might have to use one to access something to get a lift going, something like that." So there is no mode and no special horse. Finn has not felt or heard any of it yet; every speed, height and time is Claude's guess.
  - **Getting on.** Any grown horse of any herd (`herds.js`), from the bike stopped beside it or on foot, by the action button. Come up slowly and it stands and looks; ride at it fast and it canters off. The bike lies where you got on. △, E or Enter gets you down
    beside it, on foot, once it has all but stopped; ◯ or B then calls the bike as always. A horse you leave stays there, on a roof too, till you are about 430 ft away, and is then back in its field. In Explore and the long story; not in Second Best Day Ever and the
    stories like it, nor before the first lessons are over.
  - **Controls** are those on foot: the left stick or W A S D go where you look (a little is a walk, all of it a canter), L1 (until you stop) or Shift or R2 gallops, ✕ or Space jumps, the right stick, the mouse or a finger looks. A button held as you get on
    counts only once it is let go. First or third person by the setting for the bike.
  - **How it goes** (`horse.js`). Walk 4 mph, trot 9, canter 16, gallop 27, a few percent more or less from horse to horse. A jump held is about 9 ft high, tapped 3; pressed again in the air it is a flip (forward, back or a barrel roll, by the stick) and about 16 ft
    in all. A horse clears a log in its way by itself. Jumped along a flat wall, leaning a little its way, it is drawn over from up to 5 ft (`WALL.reach`) and runs along it for up to 1.9 s; a jump off it kicks away. Any wall will do, a barn's or a bridge's. It never falls or throws you.
    A flip, a wall run or a rail slid, landed, pays a cap, like the bike's tricks.
  - **Rails (2026-12-26).** Finn: "you should be able to grind rails on the horse somehow". Every rail, log, ledge and hand rail the bike and the skis slide (`world.GRINDS`, `railslide.js`). Come down on one going roughly its way and it slides to the end, all four feet in a line, with sparks off
    steel. Steered to with the stick it catches from about 6 ft to the side (`RAIL.reach`, wider than on skis: a horse is harder to aim). ✕ jumps off, to the side the stick is over to. Tried at a canter from both ends of every rail in check.mjs.
- **The places only a horse gets up** (`horsecourse.js`, `horseplaces.js`): 20 on 14 islands, each within about 430 ft of a field of horses; none on Starling Island or Driftless, which have no horses. A golden horseshoe stands on top of each and pays once (`quest(4)`, 20 caps).
  - **The Old Hoist**: three decks, two wall runs and a flip. On top is a lever. Thrown once, on the horse or on foot, the hoist runs for good and takes you and your bike up; a long ramp is the way down. Stood on before that, it says where its lever is. No lift that was there before is
    locked: Explore stays as it is.
  - **The Bell Tower**: round and up a barn's tower by five wall runs, to a bell that can be rung.
  - **The Stacks**: six stone pillars, higher and farther apart as they go.
  - `tools/horsespots.mjs` finds them (about 5 minutes): level open ground off every path, building, find and run. A bot (`tools/horseclimb.mjs`) rides each to its top there, and again in check.mjs, which also takes a bike up the hoist and down the ramp. If check.mjs says one can't
    be climbed, something new stands in it: run the tool again.
  - They are laid last (`layHorsePlaces`, main.js and check.mjs), no dice; only trees, bushes and plants in their way go. Their tops are floors (`floors.js`); a solid may now have a `top` (`world.addSolid`), over which nothing is stopped, so you can stand on what blocks you below.
  - `state.horse` (rider's save): `rides`, `far`, `flips`, `wall`, `shoes` and `hoists` by the place's id. The id holds the island, the kind and x: moving a place loses its horseshoe.
- **How it is drawn and heard.** `horseMesh.js`: one skinned mesh a horse, one draw call, its legs put where the gait's footfalls say. The herds use the same, so nothing changes as you get on. A place is about three draw calls. `horsesound.js` makes hoofbeats foot by foot from noise and tones, by
  ground, with snorts, landings and the bell: only measured, never listened to. The scrape along a rail dies away by itself within a second when a menu or a scene takes over (`fed`; it used to go on, 2026-12-26).
- **While you ride, `bike` is where you are** to the rest of the game, as on skis (`horseback.js` `write`), and the real one's place comes back when you get down.
- **Friends see you on it (2026-12-26).** On a ride together your friends see you on the very horse in their own field, with its gaits, jumps, flips, wall runs and rails, and where you leave it. Both have the same herds, so only which horse and 20 numbers go over (`pack` and `friend` in
  livestock.js, field `o` in showing.js), about 14 KB a second with you on its back; sent as things of its own it was 30 and stood beside its double. A horse a friend is on can't be got on. A new way for a horse to be posed must go in `pack`. Tried with two headless browsers, not over a real connection.
- **Not built:** no jumping course against the clock, no feeding or brushing, no horses in the other stories.
