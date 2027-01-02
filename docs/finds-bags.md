# Finds and bags

Boxes and what is in them, fresh drops, the ruler, racks and bags, what you carry, one inventory, unlimited inventory.

- **Boxes at the places you ride to** (Finn, 2026-12-27: "the stuff that's positioned just off of a trail. It interrupts your flow ... loot should be positioned in
  destinations that you go to in the game for any sort of reason, like endpoints, like not necessarily the journeys between them ... you open up little chests or there's
  boxes ... sometimes a few different things or just one thing or two things, but have them not be distracting and then have them be hidden in a charming way, but also like
  not hidden ... fairly plentiful ... they get unlocked after quests, or people will mark them on your map"). What was found by riding near it is in a box now, one to three things
  in each, 51 to 106 boxes an island: on a lookout's deck, by a summit, a camp, a fire, a lift's top, a launch, a rope swing, the last basket, a landmark, behind a shop.
  - **Where** (`src/boxspots.js`, no dice): `places()` lists every place worth going to and how much of an end it is (`w`); `layBoxes()`, last of the land, finds each clear ground at
    its far side from the trail and never within 2.2 m of a tread, spreads the kinds out (`most`), then puts each find in the nearest box with room: rods by water, discs by a
    basket, grails at the places farthest from town. Half stand more than 14 to 21 m from any trail (a scattered find used to be 8 m from the middle of one, in the median).
  - **Saves hold**: `world.STASHES` has the same things in the same order and `state.found` counts by it; only `x`, `z` and `spot` are written over, so a rumour, a map or a story's star
    goes to the box by itself. Never add to a box by hand, and never put a find behind a lock: what is counted has to be reachable. The iced-out pieces kept their places, each in a jewelry box.
  - **Opening one**: stop within 3 m (2.4 on foot) and the action button opens it, before a shop, a bench or a hangout there, after a work order; the lid goes back, what is in it comes up out of it,
    and one card names it all. On a horse, skis or a board too. It stays there open. Shut ones glint now and then, the nearest three within 55 m, in the color of the best thing left
    (`RARITY`); nothing hangs in the air any more. On the minimap from 110 m, and only the near ones while you roll (`quiet.js`).
  - **Strongboxes** (`LOCKS` in boxes.js), 2 to 8 an island and extra to all there was: by each local, whose stamp is the key; at the bar after 3 favors; at the post office after 5 parcels. A frame, two
    good parts, two kits and 25 caps (`haul`, the same each time). Trying one says who has the key; it goes on the maps with a lock, then a key when it is yours. A lock can carry its own
    `{ who, open(state), say(state) }`, for a story. None in the told stories or Story mode. `state.tried`, `keysGot`, `unlocked`: per map.
  - **Marked for you**: a rider the first time you hang out, one you do a favor for, a shop at every second parcel, a rumour, a local whose trail you follow; the box maps shops sell mark the
    nearest five. `untold` picks the box and `reveal` marks it whole; both skip opened ones.
  - Guesses, not felt by Finn: how many, 1.6 things a box, 3 m, the glint, the locks' prices and pay. Left by the trails: caps, litter, race plates. A box is not solid.
  - Frame cost on The Big Ring, headless at 13 places: 0 to 25 draw calls fewer than the parts and markers they replace.
- More to find (Finn, 2026-12-17: "more of all of that"): about 45 more stashes per map, appended after the rest with their
  own dice (trail dead ends, banks by the water, scattered in the woods, three grail frames near the trails farthest from town),
  four found-only pieces of gear (Tree Ring, Big Moth, Riffle discs; Scout slingshot), and 12 race plates nailed to trees by the trails
  (`PLATES`, `state.plates`; 2 caps each, 20 for the set). Stashes have a rarity (`rarity()` in world.js): common gold, rare blue
  (frames, hubs, rims, gear, +2 caps), legendary violet (`GRAILS`, +10 caps), kits red. The Book tab counts each tier and the plates.
- Fresh drops and duplicates (Finn, 2026-12-20: "there probably also need to be like duplicate parts too ... what happens when you
  pick up something in the woods? Does it go away? There should be some kind of like randomized rotation for where stuff drops"):
  what is in the boxes goes for good once found. Besides them, 12 drops (`DROPS` in drops.js) lie out at once, each in a cardboard box (style `parcel`; the word is kept for what you carry for shops), at `world.DROP_SPOTS`
  (since 2026-12-27 filled again by `layBoxes` with 48 to 96 of the same sort of places as the boxes'). Each lies
  3 km ridden (`EVERY`) and they take turns, so one moves every 250 m to another of its own four to eight spots (shuffled laps, never back
  where it just was) with something new: any part (frames one in eight, a grail about one drop in 150), a kit or a tubeless spare.
  What lies where is a pure function of map, drop number and generation (from `state.odo`), so a shared world needs only the
  generation and the taken keys (`state.drops`, per map; `state.dropsGot` counts them on the Book tab). A part you already own,
  from a drop or a stash, keeps the better copy and pays the other's trade-in in caps (`handOver` in main.js).
  Since 2026-12-28 (Finn, of "half of finds suit a bike you own" and "fewer pumps and kickstands in the woods": "I like all your ideas") a drop that would not work on any of your bikes (the one you ride and three kept ones) is, half of the time, changed for another of its kind that does (`suited`), one you don't have where there is one.
  It is settled when the drop comes out, so its box does not change while it lies there. So what a drop holds no longer goes by its number alone: a friend may find something else in the same box. The boxes that are there for good hold what they always did.
- A mysterious ruler (Finn, 2026-12-20: "Put a mysterious ruler in the game somewhere"): a boxwood folding rule, thirteen inches
  to the foot, stood upright at the very middle of every map (`world.RULER`, placed last, no dice; no map shows it). It is the same
  ruler on every map: ride or walk into it and the pencil on its back says a little more each time (`PENCIL` in activities.js); the
  last map pays 13 caps. `state.ruler` (rider save) lists the maps; the Book tab shows it once found; one crowd rider mentions it.
- In world.js the finds are still first laid as they always were (50 scattered, then the chosen places, summits, spits of land, giant trees, each later kind after the last),
  because their order is their number and everything else was laid round them; the boxes take them up at the very end.
- **Pack: see-through bags on the bike** (Finn, 2027-01-01: "creatively reimagine the bike packing inventory system. Like make a cool visual menu ... you have things that you carry on your bike. And like, you should be
  able to equip them if they fit inside the certain like bags or racks"; picked from three drawn designs: "See-through bags on the bike"). The parts screen's Pack tab, where Carried was (`src/packview.js`; the slot is still
  named `carried`). It wins over the two entries after it.
  - **What you see.** Your bike, its bags drawn see-through with your gear in them (`src/tripgear.js`), a tag for each bag with its spaces and a line to it, a shelf of what is not on the bike, and a card with the four things a night out
    takes: shelter, bed, stove, water (`nightOut`; a bottle on the frame is water). Pick a thing up and each bag says it fits, is full, or how many spaces short it is (counts only in No Hurry since 2027-01-01: menus.md). ✕ picks up and puts in, △ packs it all, □ with a thing that
    fits nowhere makes room for it (`makeRoom` says first what would come out), □ otherwise opens the plain list (food, hobbies, lube: what Carried was). With panniers, shelter and bed lie on the rack and the rest is inside the bags, out riding too (`onTop`).
  - **Spaces.** A bag's `carry` is its whole spaces. Trip gear takes 1, a tent 2, a hot tent 3; pocket things and found parts take none. Bike parts are never packed: every one is always with you. The numbers are guesses.
  - **The rules** (`src/packing.js`). `packed()` places what you chose (`state.pack`) first, then the night out, parcels, the rest. `put` freezes everything else where it is, so nothing moves but the thing you moved. `stow` is `packed` plus
    tidying, called by main.js twice a second and by the screen. Changing bags lets what was waiting for room try again.
  - **No Hurry alone is strict** (`strict`, `src/athome.js`). What has no space waits at your house, can be packed there or at any bike shop, and can't be used meanwhile: no tent, no camp (`packed` in camp.js), and the same for the stove, chair, raft, Oru, rod.
    Tools, food and parcels go on your back instead. A bike with no bags has straps on the bars for one space. Explore and the stories have the same screen and the bottomless backpack, so nothing there can be refused. That split is Claude's pick.
  - Gone: leaving the camp kit at home by hand (`camp.left`, read from no save now), `kitRoom`, `otherSide`, the Move buttons. An old save's choices for a place it no longer has are passed over.
  - Tried headless only, with a pretend DualSense, keys, mouse and touch, on a phone both ways. Not felt by Finn.
- Racks, bags and packing (Finn, 2026-12-20: "a rack in the front and the back at the same time, or like a front rack and a rear saddle
  bag ... it's kind of annoying ... to find 3 cranksets and then be like so weighed down ... managed by the basket ... you got a little
  heavier ... see it in the bike, like stack up ... pack things in little bags"): five cargo slots share one list and one owned pile
  (`BAGS`, `TWIN` in catalogue.js, like the housing slots): `cargo` (front: porteur, basket, bar roll), `rack` (rear rack, panniers),
  `seatbag` (seat pack, saddlebag, wedge, a whole bikepacking set, which brings its own frame bag and bar roll), `framebag`, `stembag`
  (stem pouch, top tube bag). `normalise` moves a rack or bag named in the wrong slot to its own (old saves' rear racks as `cargo`).
  Parcels and the camp kit need room as before (`bagRoom`, the sum). Everything carried is packed (`packed` in packing.js): little
  things into the little bags or pockets, overflow into a backpack (how it is packed now: Pack, above). Parts found by the trail show there (`state.load`) until you
  stop at a workshop or home (`dropOff`); fitting one takes it off. They weigh nothing (2027-01-01, One inventory, below). What you carry weighs: mass + felt kg/90, steering slowed 1.5% a felt kg up front (only in No Hurry since 2027-01-01, menus.md), where `felt` is 8 x (1 - e^(-kg/16)), so 10 kg rides like 3.7 and no load like more than 8
  (Finn, 2026-12-20, loaded: "a little too slow climbing up the gravel"; 40 kg up 10% gravel went from 15.5 to 20.3 km/h, unloaded 21.2); none
  with unlimited inventory or free build. bikeMesh.js `packLoad` stacks it on open racks and baskets (frames and wheels flat on top,
  a bungee over the pile) and puts a backpack on the rider.
- Stem bags go on any bar (Finn, 2027-01-01: "the Loon Lake nosebags should work on most bars and stuff"). No rule ever said otherwise, but the phone's ads, the swap meet and the finds
  lying on trails hold racks and bags as one slot, `cargo`, and asked whether a nosebag goes on the front rack's place: always no, and the same for rear racks, seat bags and frame bags. Ask
  `why()` about `slotFor(slot, id)` (catalogue.js) wherever a part comes from such a list. In the stand a stem bag also goes on a bike whose other parts don't go together (`withOne` in
  stand.js), where every part used to be refused. check.mjs tries each on all the bars. Which screen Finn saw it on is a guess.
- On you or on the bike (Finn, 2026-12-21: "an option for just like on the person versus the bike. Like I should be able to look at my,
  camera and fishing rods and stuff like that"): the parts screen's Carried tab (after Kit; `carriedRows` in workshop.js) lists all that
  `packed()` carries, On you (pockets, backpack) and On the bike (each rack and bag, with its room), and lists under each thing what it holds (a plain list, Finn, 2026-12-21: "just go for like list format ... keep some emojis, keep some stats for the disks"; only two headings, each row saying which bag or pocket):
  (In Story mode only what you were given or bought there: `src/yours.js`, "What Story mode has you carrying", below.)
  every rod and every lure or fly with its count, every disc with its flight numbers, slingshots and BB guns, cameras, binoculars, the
  kendama, trail tools, found parts. It is the plain list behind the Pack tab now (□), and nothing is swapped from it; picking a rod, lure,
  disc, slingshot, camera or binoculars makes it the one you use (a lure for the other kind of rod picks a rod that throws it). Binoculars,
  the kendama and trail tools (saw, McLeod, axe) are now packed things with a weight (`things()`), and the camera counts before it has
  been taken out. Where a thing rides is still only its weight and look: nothing on the bike is out of reach on foot.
- **One inventory** (Finn, 2027-01-01: "the whole parts bin, leave parts at your house, mail parts home thing just is not super functional. Like, you just kind of have the parts in your
  inventory"). Every part you own is with you, always, in every mode. Gone: the parts bin at home, mailing parts home (the post office's window, the blue boxes, Jules the bike messenger, `mail.js`)
  and the weight of parts found by the trail. Where an older entry here or elsewhere describes one of those, this wins.
  - A part found still shows on the rack or in the basket (`state.load`, looks only, weighs nothing) until you stop at a shop or the house; then it goes from there without a word. It was yours from the moment you picked it up.
  - **Of frames, only the one you just found** is strapped on (Finn, 2027-01-01, of carrying frames: "now you just like shouldn't do that because it's this whole like inventory thing. But maybe that was a good part of the game that we cut";
    then picked "Only the one you just found" on a card): on a rack, or across your backpack with none. Find another and it takes its place (`oneFrame` in spares.js, on finding one and on every load); fit it, or stop at a shop or the house, and no frame shows. Other parts still pile up as above.
  - **An old save loses nothing.** `emptyBin` (spares.js, run on every load from game.js) moves what was in `state.bin` into your parts; where you had that part already, the worse copy is a duplicate. Keep it, and keep `bin` in `RIDER`: a save may come back after months. check.mjs holds this.
  - Kept: building piece by piece, several builds at once, wheelsets, kept bikes, and selling duplicates at any shop. A part on a kept bike is still on that bike.
  - Kept as places: the post office in each town and the blue boxes (`world.POST`, `world.MAILBOXES`). They are scenery; nothing may move. Parts ordered on the phone still come by post (on-foot.md).
  - No flag at the post office (Finn, 2026-12-30: "there don't need to be american flags on the shops"). Put no national flags on buildings.
  - Claude's reading, not Finn's words: that finds stop weighing you down, and that the messenger goes altogether. Seen headless; not felt by Finn.
- Unlimited inventory (Finn, 2026-12-19: "an unlimited inventory toggle in settings because, I mean, it is the best day ever after all"):
  a settings checkbox, off by default (`state.settings.unlimited`, `src/unlimited.js`). On, the bags hold anything (parcels and camp kit;
  `roomOf`) and beers, smokes, coffee beans, lube, the tool roll (and its tubes, patches, quick links, spokes, plugs) and
  nightcrawlers are topped up to 99 every frame (`stockUp`). Parts, frames and caps are untouched. Turning it on writes what you had to
  `settings.stockWas`; off puts it back.
- Hobby gear in the fresh drops (2026-12-28, from the drawn review of the hobby gear; Finn: "Continue just like cooking"): one box in four (one in three since film and ammo were added the same day, in boxes that had nothing: `LATE`) has something small tucked in beside what it always held (`src/tucked.js`): two of a lure,
  a bag of another island's coffee, a beer, a matchbook from another island, a cigar, or a disc in glow plastic. It is named at the end of the drop's card. Its own dice, so what each drop holds is as it was. How often, and the mix, are guesses.

## What Story mode has you carrying

- Finn, 2026-12-28, 8:47 pm: "I go to the carried menu, and I see a bunch of stuff that I don't have yet in the game. The kendama, the backpack, all sorts of stuff. The fork and stick and band, the fun saver. Why is that in there if it gets given to you by the NPCs who start the missions over time?" Every new save holds Explore's starter of each thing (a Nuthatch, the forked stick, a FunSaver, a Hi8, a Tasco pair, a Zebco, a kendama). The tool roll left them out; the parts screen's Carried page, the weight on the bike and the backpack on your back did not know to. Now all ask `yours(state, what)` and `hasKendama(state)`: a starter counts for nothing until the thing's own tree has been opened, and everything else counts from when it was pushed on the save, so a game under way loses nothing it was given. The save is not touched. Explore and the told stories are as they were.
- Shut with it, since a starter worked there: fishing from a boat, the slingshot range and the stands in the woods, "Shoot cans" and "Film some kendama" with a rider, and a rider's disc golf, biathlon or kendama game (`canPlay`). Photo mode (P on foot) is not a thing you carry and stays.
- A bought camera, pair of binoculars or kendama is now on the wheel and R1's round in Story mode; before, there was no way to hold one there. None of this is judged by Finn.
- Finn, 2026-12-28, 8:59 pm: "If you have a parcel for a shed, it should appear in missions, and you should be able to deliver it." The sheds' notice boards give parcels in Story mode as in Explore, and handing one over at the shed always worked, but Story mode's `missions()` is a list of its own and left them out, so nothing said where one went. Now `parcelMissions` in main.js is in both, after the Story group, and at the shed the prompt is "hand the parcel to ...".
