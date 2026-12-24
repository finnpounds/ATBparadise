# Finds, bags and mail

Stashes, drops, the ruler, racks and bags, what you carry, mail home, unlimited inventory.

- More to find (Finn, 2026-12-17: "more of all of that"): about 45 more stashes per map, appended after the rest with their
  own dice (trail dead ends, banks by the water, scattered in the woods, three grail frames near the trails farthest from town),
  four found-only pieces of gear (Zone, Roc3, River discs; Scout slingshot), and 12 race plates nailed to trees by the trails
  (`PLATES`, `state.plates`; 2 caps each, 20 for the set). Stashes have a rarity (`rarity()` in world.js): common gold, rare blue
  (frames, hubs, rims, gear, +2 caps), legendary violet (`GRAILS`, +10 caps), kits red. The Book tab counts each tier and the plates.
- Fresh drops and duplicates (Finn, 2026-12-20: "there probably also need to be like duplicate parts too ... what happens when you
  pick up something in the woods? Does it go away? There should be some kind of like randomized rotation for where stuff drops"):
  stashes still go for good once found. Besides them, 12 drops (`DROPS` in drops.js) lie out at once at spots from `world.DROP_SPOTS`
  (96 per map, 5-14 m off a trail, clear of the stashes, placed last with their own dice, not stashes, so nothing moved). Each lies
  3 km ridden (`EVERY`) and they take turns, so one moves every 250 m to another of its own eight spots (shuffled laps, never back
  where it just was) with something new: any part (frames one in eight, a grail about one drop in 150), a kit or a tubeless spare.
  What lies where is a pure function of map, drop number and generation (from `state.odo`), so a shared world needs only the
  generation and the taken keys (`state.drops`, per map; `state.dropsGot` counts them on the Book tab). A part you already own,
  from a drop or a stash, keeps the better copy and pays the other's trade-in in caps (`handOver` in main.js).
- A mysterious ruler (Finn, 2026-12-20: "Put a mysterious ruler in the game somewhere"): a boxwood folding rule, thirteen inches
  to the foot, stood upright at the very middle of every map (`world.RULER`, placed last, no dice; no map shows it). It is the same
  ruler on every map: ride or walk into it and the pencil on its back says a little more each time (`PENCIL` in activities.js); the
  last map pays 13 caps. `state.ruler` (rider save) lists the maps; the Book tab shows it once found; one crowd rider mentions it.
- Stashes show the part itself (small ones on a stump) under a hovering marker; picking one up shows a
  card naming it. 50 are scattered; 19 more sit in chosen places (summits, spits of land, deep woods,
  giant trees, behind town buildings) and are added after the scattered ones so stash numbers hold.
- Racks, bags and packing (Finn, 2026-12-20: "a rack in the front and the back at the same time, or like a front rack and a rear saddle
  bag ... it's kind of annoying ... to find 3 cranksets and then be like so weighed down ... managed by the basket ... you got a little
  heavier ... see it in the bike, like stack up ... pack things in little bags"): five cargo slots share one list and one owned pile
  (`BAGS`, `TWIN` in catalogue.js, like the housing slots): `cargo` (front: porteur, basket, bar roll), `rack` (rear rack, panniers),
  `seatbag` (seat pack, saddlebag, wedge, a whole bikepacking set, which brings its own frame bag and bar roll), `framebag`, `stembag`
  (stem pouch, top tube bag). `normalise` moves a rack or bag named in the wrong slot to its own (old saves' rear racks as `cargo`).
  Parcels and the camp kit need room as before (`bagRoom`, the sum). Everything carried is packed (`packed` in packing.js): little
  things into the little bags or pockets, the rest into the bag with most room left, overflow into a backpack (never a limit); the
  Cargo tab's Packing list moves a thing to the next place (`state.pack`). Parts found by the trail ride along (`state.load`) until you
  stop at a workshop or home (`dropOff`); fitting one takes it off. It weighs: mass + felt kg/90, steering slowed 1.5% a felt kg up front, where `felt` is 8 x (1 - e^(-kg/16)), so 10 kg rides like 3.7 and no load like more than 8
  (Finn, 2026-12-20, loaded: "a little too slow climbing up the gravel"; 40 kg up 10% gravel went from 15.5 to 20.3 km/h, unloaded 21.2); none
  with unlimited inventory or free build. bikeMesh.js `packLoad` stacks it on open racks and baskets (frames and wheels flat on top,
  a bungee over the pile) and puts a backpack on the rider.
- On you or on the bike (Finn, 2026-12-21: "an option for just like on the person versus the bike. Like I should be able to look at my,
  camera and fishing rods and stuff like that"): the parts screen's Carried tab (after Kit; `carriedRows` in workshop.js) lists all that
  `packed()` carries, On you (pockets, backpack) and On the bike (each rack and bag, with its room), and lists under each thing what it holds (a plain list, Finn, 2026-12-21: "just go for like list format ... keep some emojis, keep some stats for the disks"; only two headings, each row saying which bag or pocket):
  every rod and every lure or fly with its count, every disc with its flight numbers, slingshots and BB guns, cameras, binoculars, the
  kendama, trail tools, found parts. A thing's button (or Cross) swaps it between you and the bike (`otherSide` in packing.js: onto you a
  pocket if it is small and there is room, else the backpack; onto the bike the bag with room, little bags first); picking a rod, lure,
  disc, slingshot, camera or binoculars makes it the one you use (a lure for the other kind of rod picks a rod that throws it). Binoculars,
  the kendama and trail tools (saw, McLeod, axe) are now packed things with a weight (`things()`), and the camera counts before it has
  been taken out. Where a thing rides is still only its weight and look: nothing on the bike is out of reach on foot.
- Mail home (Finn, 2026-12-20: "bring up a little cell phone and have a bike messenger come and pick up your stuff ... a post office in
  every town where you can like mail your stuff back to your house. They should just be throughout the map also"; `src/mail.js`): the found
  parts riding along (`state.load`) can go home three more ways, besides stopping at a workshop or the garage. The post office (`world.POST`,
  a building searched for at the end of world.js, after everything else, on level ground near town; it got a cat) is free at its window;
  ten blue boxes a map (`world.MAILBOXES`, own dice, looks only, never in the way) take them for 1 cap; and the Phone (a pause menu button and
  a tile in the bag on foot) calls Jules of Spoke & Satchel Couriers, who rides in on a track bike over the paths from about 300 m
  (`inbound` in riders.js), stops beside where you called, takes the lot for 3 caps once you're within 7 m, and rides off. Leave the spot by
  200 m or keep them waiting two minutes and they go with no charge. The phone also points the way to the nearest box or the post office.
  The parts are in My parts the whole time; only the weight goes.
  On foot the phone is now in your hand, with Calls as one of its pages (2026-12-24, "The phone: Wheels and parts by post" in on-foot.md).
- Unlimited inventory (Finn, 2026-12-19: "an unlimited inventory toggle in settings because, I mean, it is the best day ever after all"):
  a settings checkbox, off by default (`state.settings.unlimited`, `src/unlimited.js`). On, the bags hold anything (parcels and camp kit;
  `roomOf`) and beers, smokes, coffee beans, tune-up kits, lube, the tool roll (and its tubes, patches, quick links, spokes, plugs) and
  nightcrawlers are topped up to 99 every frame (`stockUp`). Parts, frames and caps are untouched. Turning it on writes what you had to
  `settings.stockWas`; off puts it back.
