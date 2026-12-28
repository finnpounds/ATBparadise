# Nights out and fires

Camping, inns, sleeping, firelight, cooking.

- Bikepacking overnighters (Finn, 2026-12-19: "bike packing overnighters ... packing a tent and making fires at night"): a shelter
  (Big Agnes Copper Spur UL1 tent, 2 room; MLD Grace tarp or OR Helium bivy, 1) and a sleeping bag and pad (1) are sold under Camping at the
  co-op, the bike shop and the workshops with coffee (`state.camp`). The kit rides in the bags and takes their room like a parcel, or is left at
  any workshop to free it (`left`). Bikepacking bags are cargo parts (seat pack, bar roll, frame bag, or all three as `bikepacking`; a
  Carradice `saddlebag`), drawn by bikeMesh. Stopped on flat grass out of town (`campable`), Enter offered Make camp (since 2026-12-28 Quick camp, in the bag; "Set up camp by hand" below): the shelter goes up
  beside the bike, a fire if there is wood under the trees near (`firewood`), and you sit by it. ✕/1 sleeps from 19:00 to 04:00 (any
  time with day and night off) and the night plays as a time-lapse to 06:30; hold △/2 to let the evening go by; □/3 a beer or coffee;
  ◯/Esc packs up. Hammocks (Finn, 2026-12-20: "pitch a hammock between two trees of your choice from the walking position"): the ENO
  DoubleNest is a fourth shelter (`hang: true`). On foot the bag's Hang the hammock lets you walk up to a tree and tie a strap with ✕/Space,
  then a second tree `HANG` 3 to 5.5 m from it (`hangable` in camp.js: not in town, over water or across a trail); it hangs between them
  (`hangHammock` in activities.js), a fire goes beside it, and asleep you lie in it. A night: rested (6% more power for up to 15 min of riding, less in rain under a tarp or bivy), buzz and calm gone, coffee
  if you carry beans; it rains in the night a quarter of the time. Four campsites per map (`CAMPSITES`: far out, flat, off a trail, by water
  or up high; a ring, benches and a woodpile) pay 5 caps the first night, the first night out 3 more. The Book tab counts nights.
- Inns and motels (Finn, 2026-12-21: "little like motels or hotels or something where you can go to them and like sleep through the night
  for, you know, some caps, and it also like washes you off and makes you not muddy"; `src/motels.js`): an inn by every town (6 caps) and
  three motels out along the roads (4 caps; four on Four Winds, one to each country; none on Starling Island). Enter at the office door, or
  ✕ on foot, opens the card: a room till morning (any hour: checked into by day you sleep on to 6:30), or just the shower (1 cap). A room is a
  full night's rest as at home, cleans the kit (`sleepRoom` in camp.js, `state.dirt`) and gives a coffee in the lobby; you wake at the door, on
  the bike or on foot as you came. It ends the day for the awards, but is not camping. `layMotels(herds)` is called after
  `layRail` in main.js and check.mjs, and keeps clear of everything placed and of the herds, which are now found just before it; the plot
  is a level stand (`world.putUp`), and only on Fells Island, too wooded for any other spot, are the trees on two plots felled. Nothing placed
  moved on any map (exports, treads and herds compared before and after). 🛏️ on the maps. Only the building is solid. A new map wants a
  line in `NAMES`. Seen headless; prices and the night's length not felt by Finn.
- Firelight (Finn, same message: "make the fire ... like a light source of its own in a nice way. You can see firelight through the trees"): up to
  three fires (hubs', your own, the camp's, the drum at home) light the ground, trees and people within 30 m, in sky.js's shader patch (`setFires`,
  `LIGHT.wlFire`), not by three's lights, so none recompiles a material and with none near it costs one test a pixel. It casts no shadows. hubMesh.js
  gives each a glow that trunks cut off (seen from 230 m at night), sparks and a flicker, from `firesNow` in main.js, in every mode; by day only a
  little close by. Not measured on a real GPU.
- Sleeping till morning (Finn, 2026-12-20: "it pans up to the sky and then just fast forwards to the morning, like to the sunrise. And you
  should be able to look around"): by the fire or at home, the view comes down to where you lie (at home, out in the yard), tips up to the
  stars, the night runs on, slowly then fast, and the view turns east and down to the sunrise; the stick or W A S D looks round all along
  (`sleepView`). With day and night off it is still a fade to black.
- Any fire cooks (Finn, 2026-12-23: "You should be able to cook fish at the other fires too, just like the ones in the woods. that other people hang out at"): a kept fish goes on a stick over any fire that is going within 10 ft, with no stove: your own, one riders are gathered at
  (campsites, the bar's yard and its parties, the fires in the woods), and the drum at home from the couch. A hangout's fire is going while anyone is there (`burning`, `fireBy` in hangouts.js, which hubMesh.js draws by too); `anyFire` in activities.js is the one question to ask. One put on goes on cooking if they leave. Putting wood on and putting out are still your own
  fire's only, and Quick camp's evening screen still has no cooking (sat in a camp set up by hand the bag is open to you, cooking and all). Seen headless; not felt by Finn.
- Foraging (Finn, 2026-12-24: "Maybe there were like mushrooms you could forage ... foraging, berries, mushrooms, fun stuff like that. Just like build that out completely in a delightful way and add it to the game"). The rules are `src/forage.js`, doing it is `src/foraging.js`.
  68 kinds, each in its country and its own months, in patches a step or two off the trails (one about every 55 m, `layForage`, laid last of all by place) and on any wild plant in the undergrowth that has its fruit on it. On foot △ or E picks a handful, held it goes on; stopped on the bike the action button does. It comes back after `REGROW` 6 km ridden; at most `MOST` 20
  handfuls of a kind are carried. What can be eaten raw goes in with the snacks, the rest in `pantry.forage`; 18 meals and 4 teas (`RECIPES`, `TEAS`) show in the bag under Food when there is enough for them, cooked on the stove, some over a fire. A patch once picked is marked on the map. `state.picked` is the map's, `foraged` and `flora` the rider's.
  The field guide (the Book): stand still on foot by anything growing and you learn its name, one each time you stop; every 25 kinds pays 20 caps. Poisonous ones are named as such and can't be picked, and the guide says not to eat anything real on its word.
  For a story: `placePatch(id, x, z, { always, name })` puts a patch at a spot (`always`: whatever the month) and returns it; `leftAt(state, patch)` is what is on it, `have(state, id)` what is in the bag, `state.foraged[id]` how many handfuls ever. Handfuls, legs, distances and pay are guesses, not felt by Finn; the picking sound was not heard.
- Four quiet things that come of foraging (Finn, 2026-12-24, of the ideas put to him: "I also love the apple tree nobody planted, the mushroom stranger, the pressed flowers, and the fairy ring. Super cool stuff."). None of them is announced, marked on a map or on any list, and nothing should start doing so.
  The fairy ring (`src/secrets.js`, drawn by `src/fairyring.js`): fly agarics in a circle in Homespoke's Lantern Wood, there all year. Sit on the ground inside it and all sound fades out over 3.5 s; get up and it is back in just over a second (`sound.hush`, over the volume setting).
  The apple tree (`src/secrets.js`, `src/appletree.js`): finish an apple, on foot or riding, and the core flies off into the grass. In Explore the first core on each map is kept (`state.core`) and 40 km of riding later there is a sapling with three apples on that spot (`GROWN`). Nobody ever mentions it. In the story it is the story's to do: `window.appletree.throwCore(from, onLand)` and `window.appletree.on(spot)`.
  The mushroom stranger (`src/stranger.js`): one on every map, stood in the woods by something to pick, some 230 m from the start. Hold out what you have picked and they name it, right, in one word (`WORD`), a kind they have not named yet if you have one; that is their whole conversation, so give them no more lines. A new kind in forage.js needs a word there.
  Pressed flowers (`src/pressed.js`): a page of the Book with the first of each thing you picked and each wildflower you learned, flat on old paper, with the island and the month. The month is the third number in `state.flora[key]`.
  Seen and tried headless: the ring's hush measured on its way down, not heard; the core, its landing, the stranger's word and the page all work. The distances, the fade and the 40 km are guesses, not felt by Finn.
- The camps of the story's six islands have names and something somebody built there (Finn, 2026-12-28, about Story mode: "details and hobbies and all that, like are disc courses thought about? there are so many hobbies and that could add real richness to the game"). All 19 were a ring of stones and two logs. Each now has one thing:
  a lean-to with a bed roll, a canvas wall tent, a boat on its side with a bench under it, a long table with a lantern, a swing for two, or two thrones of piled stone. You can sit at every one. A swing and thrones face the view, the rest face the fire. No island has the same one twice.
  `src/campspots.js` holds which camp has what (`HAS`) and finds it room round the fire, clear of trails, footpaths, tents, houses and people; `src/campMesh.js` draws one mesh a camp. Laid last by `layCamps`, no dice; a told story keeps the plain camps. Names are `NAMED` in camp.js.
  High Flange's three camps are stored (`KEPT` in camp.js): browsers and node round `Math.sin` differently in the last digit, and there the search came out with other camps in the browser than in check.mjs. The stored ones are the browser's. The other five islands gave the same camps in both.
  Guesses, not felt by Finn: the names and which camp has which thing.
- Set up camp by hand (Finn, 2026-12-28: "more of a nice interface for camping. setting up tent, etc. good chill controls and animations. you should be able to set up your camp where and how you want it, if you want. the chill campsites should be chill.").
  On foot, the bag's Camp page has Set up camp, on every map and in Story mode's free stretches. You walk about with the piece in front of you as a see-through one, which lies on the slope as it will and says in a few words why it can't go somewhere. R2 (F, click) puts it down, L1 R1 (Z X) turn it, the d-pad, wheel or numbers choose: bed, fire, two log seats, blanket, two lanterns, and a chair if you own one.
  Until you turn it, a seat or a tent's door faces the fire by itself. The bed is the shelter you own, else the sleeping bag, else a bed of leaves, so anybody can camp. Then you put it up yourself, squeezing R2: roll the tent out, push in four stakes, raise it (let go and it sinks back); set the stones round, lean the sticks in, light it; shake the blanket out. R1 (X) does the rest of a piece by itself.
  △ (E) by a piece picks it up again, or goes on with one half up. Nothing is timed, nothing can go wrong, and walking away leaves it as it stands. ◯ (Esc) is done.
  The camp stays up, where it was left, over reloads and other islands, until you pack it up (the bag, or the strip's last tile). One camp at a time: starting another packs the old one. It is a 🏕️ on the map, you walk round what is solid, its fire and lanterns light the ground, and the fire never burns down while you are there.
  Sat in it (△ by a seat, the fire or the tent): △ held lets the evening go by, at bed time △ turns in, □ is the whole bag, ✕ gets up. The line that says so goes after 7 seconds and comes back at bed time. In the morning you are sat by the fire with the camp still up, and ✕ gets up.
  The campsites are the other end of it: ride in, "sit by the fire at Maple Lake Camp", and that is all there is to do. The fire is lit for you, at bed time △ turns in and nothing needs packing up. Quick camp is the old Make camp, for those who only want to sleep: it needs the kit in the bags, as before. By hand it need not fit in the bags.
  The rules are `src/pitch.js`, run by check.mjs; `src/pitching.js` draws and has the buttons. A new thing to put down is a line in `PIECES`, a look in `LOOKS` and a drawing in `DRAW`. The save is `state.camp.pitched`, the rider's.
  Not to be broken: no meter, no timer, nothing lost; a quick camp and the second story's lent tent must leave the standing camp alone or pack it, never half of it.
  Guesses, not felt by Finn: every time in `LOOKS`, how far in front the piece floats, how fast it turns, the camera's step back, the distances between things. Seen headless with a pad, the keyboard, third and first person; no sound of it was heard, and touch was not tried on a phone.
