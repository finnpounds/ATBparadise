# Drinks, smokes and snacks

Kinds, effects, rolling, sitting down with one, and how they are held and drawn.

- Sat down: smoking in your own eyes, and plain words (Finn, 2026-12-29: "should be able to smoke in first person. also make sure the UI isn't slop menus").
  At every seat in either view: benches, chairs, the couch, all the light rooms, a night's camp (which took no L3 at all before). In your own eyes the lit cigarette or the
  drink stays in sight low at the side between drags (`seatHand` in activities.js), and what you lift, the breath and the cloud go with where you look, also straight up at a room's sky
  (`tip` in `poseMe` and in handheld.js's `pose`). By a camp fire with a drink up, the smoke is in the other hand. Sat down, d-pad ↑ ↓ picks among all you have on you, opened when you take some.
  Words: `seatWords` says at most four plain things (L3 Smoke, what the place offers, R3 the other view, Get up) for `SEAT_TOLD` 9 s after you sit, and no box; only somebody's offer stays.
  The meter shows while you take some and 3 s after. Outside a hobby `#offpanel` has no dark box any more (screens.css): rolling, brewing, repairs, camp. The bag's card is as it was.
  Seen headless with a pretend DualSense and with keys; times, words and where the hand rests are guesses, not felt by Finn. Touch not tried.

- Beer and cigarettes (Finn, 2026-12-18: "smoking cigarettes makes you more dialed at the mini games... beers give you more points
  for doing skids and wheelies... the cigarettes decrease your stamina... a little stamina bar for sprinting"): sold at the co-op, the sheds and the corner store
  (a six-pack, a pack of ten; `state.beers`, `state.smokes`), had stopped (Enter: the "Off the bike" card, which also holds coffee; start
  cards with up to three options put them on Space/1, 2, 3 or Cross, Triangle, Square; more than three are a list, d-pad or W S to move, Cross or Space picks) or from the saddlebag list, and a smoke is offered on the range, tee and
  mini golf cards. A beer (`state.buzz`, 4 min a can, up to 10) doubles every trick's caps and makes the aim wobble (x1.6); a cigarette
  (`state.steady`, 5 min) halves the slingshot drift and disc scatter and slows the mini golf meter, and takes 20% of the sprint reserve
  (`state.lungs`, up to half, back over 5 min of riding each; `b.lungs` in physics.js). Timers run only while riding (and, since 2026-12-26, on a horse, skis or a board; there they stood still). Skids now pay a cap
  per 10 m (up to 3). The legs bar over the speed (`#legs`) is the sprint reserve; its dark end is what the cigarettes took. Rules in economy.js.
  Sips and drags (Finn, 2026-12-19: "a button where you take a drag or take a sip and a little capacity meter"; "smoke and drink when you
  play dominoes and golf and disc golf"): a break no longer runs itself: ✕/Space takes a sip (a can is `SIPS` 6) or a drag (a cigarette is
  `DRAGS` 8), each worth its share; a meter (bottom right) shows what is left; Esc/◯ keeps the rest (`state.can`, `state.cig`) for next
  time; △/2 opens another once done. A held cigarette burns away in two minutes. In disc golf, mini golf, dominoes and shooting, V sips
  and N drags; on a controller L3 takes one of whichever is in hand, d-pad up and down pick which (`sideFrame` in activities.js).
  Switching (Finn, 2026-12-21: "up and down on the D-pad to change between consumables ... Active ones"; the double L3 click had kept taking sips): d-pad up and
  down step through what is open (`nextHand`), sipping and opening nothing; anything not open comes out of the bag; L3 only consumes, open things
  first (`handNow`). On foot, up and down do nothing else; in a game they aim until two things are open. Riding, they are always the front gears,
  and L3 clicked twice switches (Finn, the same night: "just go with the double click on L3"; `rideClick`): with two open, a click takes nothing until it is
  held 0.26 s or let go with no second one inside 0.4 s. In the air and afloat both work.
  Held (Finn, 2026-12-20: "instead of tapping to take a drag, it should be hold ... smoke the whole cig in one drag or do the whole sip in one
  beer"): every sip, drag or bite (on foot, sitting, in the games, on a break and riding) goes on while its button is held, a sip's worth every
  `MOUTH[what]` seconds at the lips, one at the least, so a tap is as before (`stepTake`, `takeLift`); a long drag is breathed out bigger.
  In the hand (Finn, 2026-12-19: "the cigarette should like come up and like be in the hand of the dude ... When you're drinking beers
  by the fire, you should see it. It should be animated"): the can, a cigarette (riderMesh.js, burnt down with `state.cig`) or a mug rides
  in the right hand on foot and comes up to the lips for each sip or drag (`poseMe`, `meDo.lift`); smoke wisps off the lit end and is
  breathed out after a drag (`smokeFrom`). By the fire or on the home couch you sit in your clothes; □/3 is a beer or coffee taken in
  five slow pulls. Riding (Finn: "need to be able to smoke cigarettes while riding the bike"): N, or L3 on a controller (free on
  the bike since photos went on foot), lights one and takes a drag; it rides between two fingers of the left hand on the bar, the
  hand comes up to the mouth for each drag (`b.smoke` from `activities.rideSmoke`, drawn by bikeMesh.js) and it burns down as you
  ride. One going on foot rides on when you get on, and the other way round.
- Drinking and smoking, second pass (Finn, 2026-12-22: "do another pass on like the drinking and smoking animation mechanics. Like they could be better for sure"; `src/handheld.js`, `src/smoke.js`). Where older entries
  differ, this wins. Each place used to have its own can and cigarette stuck to a fist. Now there is one set of objects and one way of holding them, for you on foot, sitting, riding, afloat, flying and at paintball,
  for the people you meet and for friends on your ride: fingers round it, the elbow leading, the lip of the can meeting the mouth and the can tipping further the emptier it is, a cigarette between two fingers that burns down and glows on the drag.
  Opening a can and lighting up are two-handed. Smoke is soft puffs that thin out down the wind (it was hard balls); a long drag, a joint and a vape breathe out more. What a friend has in hand goes over the wire in spare bits
  of the flags number (`pack`), so an older page just doesn't see it. A rider holding the bottle or joint you passed no longer offers you one of theirs till it comes back. Buttons, amounts and what they do to you are as they were.
  Nothing placed moved. A party's frame measured the same as before headless. check.mjs lifts every kind. Not measured on a real GPU, nor felt by Finn.
- Drinks and smokes while building (Finn, 2026-12-22: "should be able to drink and smoke while building"; `src/benchhand.js`): on every parts screen, at home, in a shop, at the framebuilder and by the trail. V a sip (a coffee if that is
  what is open; T is the tune-up there), N a drag, Y a bite; on a controller L3, as everywhere else, held for more, twice to switch. L3 used to be Owned only: that is the box, the "Not found yet" row and O now. The legend's Sip or Drag can be
  tapped, and is there only when you have something. Your hand is a little picture of its own drawn over the finished one, by the bike's right, out of sight between sips; its smoke is thinner and goes off to the right, so the bike stays in view.
  What was open riding or on foot goes on there and back again (`benchHand`, `benchDone` in activities.js). Seen headless with keys and a fake pad; not felt by Finn.
- Drinks and smokes on the train and the metro (Finn, 2026-12-22: "gotta be able to drink and smoke on the train"): V, N, Y, T or L3, as riding (`railHand`, `railInput` in main.js). The Loop Line train you ride
  has its windows down (`trainMesh(rack, true)` in trains.js) and you sit in it with the bike across from you, all the ride (`SEAT`, `activities.liftSeat`); a sip or a drag brings the view in to your window for six seconds, then it goes back
  out. On the metro it is your own hand coming up in front of you (`holdUp` in metroMesh.js), on layer `BELOW` like all that is drawn down there. `smoke.carry` moves the smoke along with the car. On touch both have a layout of their own (`rail` in touch.js).
  Ferries have no ride to sit through: a jump on the map, or a loading screen. Seen headless with keys; not felt by Finn.
- Kinds of beer, smokes, snacks and coffee (same ask: "different kinds of beer ... cigarettes ... a convenience store ... snacks and
  coffee ... weed ... roll your own"; `src/snacks.js`): Narragansett and Marlboro Reds are the house kinds (what the workshops sell),
  six more beers (bottles and cans, a stronger one buzzes more), four more cigarette brands, eight snacks (bites give back the sprint legs
  and a little power while fed, `FED_POWER`), three coffees to go. `state.pantry` holds the named kinds, `state.now` the one open; the bag has
  a tile per kind. A corner store (`world.STORE`, appended to `BUILDINGS` last, so nothing else moved) by every town sells all of it, plus
  papers, Drum tobacco, tips, a grinder and a glass pipe. Weed grows wild in six spots a map (`world.WEEDS`, picked once a restock) and the
  hidden workshops sell an eighth: roll a joint or pack a bowl in the bag (a grinder makes a joint quicker). A spliff (Finn, 2026-12-20) is
  a quarter gram and tobacco in a paper, the tobacco from the pouch or one of your bought cigarettes split open; it gets you half as high
  as a joint and steadies you like most of a cigarette. Rolling one is shown step by step (Finn, 2026-12-20: "rolling a spliff has to be a
  better animation"; `rollPose` in activities.js): grinding or picking the bud apart, a cigarette split open for a spliff, a paper out and
  creased, filled a pinch at a time, a tip in, rolled between the thumbs, licked, the end twisted; a bowl is ground, packed and pressed down.
  The paper and the rest are drawn half again as big as life (the fists hid them), the camera comes in close, the panel names the step.
  Rolling is among the smokes (Finn, 2026-12-23, of White Nightmare: it "doesn't give me options to actually like do the things with it"; then "in smokes, the options for roll a spliff and all that should be there if you have the right items"): the bag's Food and
  smokes page has groups (Drinks, Food, Smokes), and Smokes lists what can be rolled, then the weed, tobacco, papers, tips, grinder and pipe; picking any of those opens `rollCard`, every way there is, one that can't be done saying why. The Carried tab's rows for them have a Roll
  button to the same card (`openRoll`), off the bike if you were on it. Papers come in three sizes (`PAPERS`: single wide, 1¼, king size slim; `paperCard` asks which): a spliff of 9, 13 or 18 drags, a joint of 10, 14 or 20, out of that much more weed and tobacco, drawn longer (`long`). Each is a kind of its own in
  `SMOKES` with a `base`; `pantry.papers` is still the single wides. No tile
  in the bag is silent: a new one with no `go` says its `note` when picked. Camp food and kept fish are on Food and smokes too (picked standing, you sit down to cook), and the Carried tab has a Food and smokes heading, a row a kind, had in your
  own hand there (`larder` in workshop.js, `want` in activities.js); its old Drink and Smoke rows swallowed one whole. Seen headless with a fake pad, keys and mouse; not felt by Finn.
  Strains (Finn, 2026-12-20: "Gotta be some just outrageous weed strain names"; his thirteen, from Silver Headband Kush to Khalifa Kush, and
  twenty-one more in the same spirit, `STRAINS` in snacks.js): the bag's weed is the strain got last (`pantry.strain`); each wild plant and each
  hidden shed has a strain of its own a restock, and `kick` scales how high a drag gets you (Mids 0.5, Couch Lock 3000 1.8). A joint gets you high
  (`state.high`): tricks pay 1.5x and snacks count double; less steady than tobacco. Snacks and coffee are had anywhere a beer is: Y bites,
  T sips (on a pad, L3 takes one of what's in hand). A sip, drag or bite pressed mid-take is kept for after.
- Bubbly and vapes (Finn, 2026-12-21: "add new beverages, like champagne etc ... and vapes lol, like a geek bar and a crave and stuff").
  More `BEERS` in snacks.js: three sparkling wines (Veuve Clicquot, André, La Marca; `fizz`, a whole bottle, `sips` 12, `pack` 1, sold
  one at a time under Bubbly at the corner store; popped, `sound.cork`; drawn as a bigger dark green bottle with foil, `bottleGlass`) and
  White Claw, Twisted Tea and Downeast cider in six-packs. A bottle's buzz is about two and a half cans'. Vapes are `SMOKES` kinds with
  `vape: true` (Geek Bar Pulse, Elf Bar BC5000, a mango Crave, the Crave Max in Clear 3% (Finn, 2026-12-22: "the crave is good. add the Clear 3%"; its size is real, its white a guess), JUUL; a disposable is `pack` sessions of `drags` hits, `burn` 0 so it never burns
  away held, steadies a little less than a cigarette and costs the legs about two fifths as much); never split for a spliff. In the
  hand they are a box or a stick (handheld.js), with no
  lit end: no wisp, a bigger cloud breathed out. Seshing: anyone who drinks takes bubbly as their favourite, you can pass the bottle
  (a couple of swigs) or the vape (a couple of hits) as you pass a joint (`passJoint(v, what)`), every fourth smoking crowd rider vapes
  and every sixth drinker has a seltzer, hard tea or cider. Works sat down, in the hot tubs and on the couch like any drink. Not felt by Finn.
- Sitting (Finn, 2026-12-20: "when you are walking around, you should be able to just like sit. There should be packable chairs ... hit the
  menu and like pull out a few things ... have the cig and have the beer ... at the same time. Put the camp stove out, cook food, make coffee"):
  on foot C or R3 sits you down where you stand (`mode.seat`, still the foot mode, so sips, drags, bites and the bag work), in your camp chair
  (`CHAIRS` in camp.js: Helinox Chair One, REI Flexlite Air, Crazy Creek Hex 2.0; `camp(state).chair`, sold under Camping, packed small) or on
  the ground; either stick looks round; Space or ✕ gets up, and C or R3 (View on touch) is first person and back while you sit
  (`mode.seat.first`; it starts as you last had it at a seat, below). Third person stands 5.5 m back (`SEAT_BACK`; the couch 4.2), nearer where something is in the way (Finn, 2026-12-22: benches
  "more zoomed out from third person, and then have the option to pop into first person"). You sit 13 cm forward on a bench (`BENCH_OUT`), clear of its back rest. The bag is the sitting menu: set out the stove, brew a pot of beans into a mug
  (`COFFEES.stove`; since 2026-12-24 `BREWERS`, see Coffee setups below) or cook camp food (`MEALS` in snacks.js, `pantry.meal`: Top Ramen, oatmeal, Annie's, Hormel chili; the corner
  store sells them and a stove), eaten from the pot in bites (`cook`, `canCook`). On foot a smoke goes in the left hand while the right holds a
  beer, coffee or a bite (`second`, `inHand` in activities.js; `meDo.left`, `liftL` in poseMe), each lifted on its own key.
- The first sip sat down (Finn, 2026-12-29, in Perennial: "the drinking animation does not work", then "I somehow just got an awesome animation. It just stalled for a second"). Two things. A drink is opened first, for 0.6 s, and in your own eyes at a seat that went on below the view: the button did nothing you could see.
  Now the can waits low at the side where it always does (`inSight` in `poseMe`) and your other hand cracks it there. And the browser built what draws a drink, a lit end and smoke at the first one of each; `toFoot` has it built as you step off the bike. The sip itself and the meter are as they were.
  Must not break: at a seat nothing in hand goes to the lap while it is opened in first person. Seen headless; how long the building took on Finn's Mac was not measured.
- First person from any seat (Finn, 2026-12-29: "For sit down and look in the various benches and nice spots, there should be a button for going to first person"). R3 did it since 2026-12-22, but only the end of a long line said so. Now every seat (bench, chair, ground, couch, tub, picnic, camp) shows "R3 First person · ✕ Get up" low in the view (`SEAT_TOLD`, 9 s; back when you
  press △, □ or R3), and the line at the top leaves both out. A quick camp or a night's camp has R3 as well (`campEyes`; not on the way to bed, asleep, or where the view stays in front of a wall). The next seat starts the way you left the last one (`settings.viewSeat`, `seatFirst` in views.js; that and the 9 s are Claude's picks); standing up goes back to View off the bike.
  Must not break: `fp()` is the one answer to "whose eyes", seat and camp included; `seatEyes` puts the camera where the sat head is. Not felt by Finn.
- Drink and smoke anywhere (Finn, 2026-12-20: "do everything from the couch, like probably like roll spliffs and have beers"; "smoke and
  drink on the hang gliders and in the boats"; "the stem bags, so you can put like a beer or something in that on the ride"). The couch in
  the shed yard is now sitting on foot (`sitOnCouch` in activities.js, `mode.seat.couch`), so the whole bag works from it (two hands,
  rolling, the stove, snacks); the bag adds Coffee from the kitchen (free) and Sleep in your own bed (camp's night, `startHome` then
  `goToSleep`); △ held lets the evening go by; the camera stays out in the yard. Rolling now keeps you sat where you were (`resit`).
  Flying and afloat, N V Y T or L3 work as riding: main.js's `flyFrame`/`boatFrame` call `activities.rideSmoke` and pass what it says as
  `input.hand`; flying.js and boating.js bring the pilot's or paddler's hand up with the cigarette or can (`makeSipArm` in
  handheld.js; the bike has `makeSide`). A beer or coffee open while riding sits in a stem bag between sips (`bike.bagCan` from
  `activities.openDrink`, `userData.stemCan` in bikeMesh.js), and the hand goes down to the bag for it. Not felt by Finn yet.
- In the hand, first person (same ask: "can should come up to the face ... like POV ... more smoke ... the direction of the wind"): a can
  or bottle tips right up into the view, the cigarette's lit end tips up into the bottom of it, an iced coffee's straw comes up; while it is
  close the camera's near end comes in to 2.5 cm (`nearFor`). Smoke rises off the lit end and each drag is breathed out in a stream that
  drifts downwind (`smokeFrom`, `windAt`); a joint's is bigger.
- Coffee setups (Finn, 2026-12-24: "put an AeroPress in the game in addition to that mocha pot that you have now. And, like, maybe a pour over, just like other coffee setups. That could be kind of fun"; `BREWERS` in snacks.js, `src/brewing.js`). Three ways to make a pot of beans into a mug, sat
  down with the camp stove. The moka pot comes with the stove (it was a plain pot; now it is drawn as one, and the plain pot is for food): 15 s by itself, six sips. The AeroPress (12 caps): 14 s, four strong sips. The pour over, a Hario V60 (10 caps): 26 s, eight sips, the longest lift.
  Both are bought once (`pantry.aeropress`, `pantry.pourover`) at the corner store's Coffee aisle or a workshop with coffee, and each has a tile in the bag's Camp and Food and smokes pages; picked standing, you sit down first. Your hands do the work: the kettle off the stove, the water in, a stir and
  the plunger pressed down, or a bloom and slow circles; the panel names the step. What was in hand is put by while they are at it (`handBrew` in activities.js, `meDo.brew` in poseMe). In third person the camera comes round in front, the stick still looks about; in first person you look down at it, and up
  again after. The steps are the makers' and the AeroPress's size is from aeropress.com; the V60's size, all the times (theirs are a minute and three), sips, kicks and prices are guesses. The quick pot standing up (`startBrew`), a night's morning coffee and the kitchen's are as they were.
  A new brewer goes last in `COFFEES` (`kindNumber`), in `BREWERS`, and in brewing.js. Nothing placed moved. Seen headless on a chair, the ground and the home couch, third and first person; the pouring and the hiss not heard, nothing felt by Finn.
- Smoke tricks (Finn, 2026-12-24: "it's like sick when the character does like blows little O's or does smoke tricks. Like, when does that happen? Is there a button for that?"; `src/smoketricks.js` the rules, `src/smoke.js` the look). While a drag is held (L3 or N, everywhere but the
  parts screen), □ or R goes through six: Little O's (one a drag held, up to five), The big O, O through an O, The ghost, French inhale, The dragon, then none; letting go of the drag blows it. The one done last comes first, so one tap is your favourite. The meter by the
  cigarette says so while you hold; on a touch screen you tap the meter. □ is the tricks' only when it is pressed during a drag, till it is let go (`createPicker`, `trickKey`): never also the bag, the stand or R's Unstick. Agreed with the thread on quick on-foot controls. First and third person, sat, riding, on lifts
  and in the games; riding, a trick is blown ahead at the bike's own speed, so you ride through it. With none picked, a long drag stood still still goes out in three O's by itself (first person too now). People stood about blow O's one drag in five.
  `state.smokeTricks` (RIDER): how many times each was done, the last one, discs through a ring. Listed on the Book tab.
  A disc through a ring (Finn, 2026-12-24: "throw the disc through the smoke ring is cool"): a big O takes the whole breath, opens to about 16 in across the middle and hangs seven seconds, hardly minding the wind. `smoke.through(a, b)`, asked for every step of your own disc in `flyOn`, says 'through' or
  'clip' and breaks it up along the way the disc went. Pays 5 caps the first time, 1 after, 2 for a second ring with the same disc. The numbers are guesses.
  A disc thrown walking (Quick hands on foot, on-foot.md) leaves the right hand and only meets the crosshair about 14 m out, so it went wide of the ring: looked at through a ring, it is thrown at that spot instead (`smoke.ringOn`, in `discHand`).
- Steam and light (Finn, 2026-12-24: "Maybe just have the steam happen in the pour over. Steam is a lovely little concept. Smoke and steam and things like that catching the light ... maybe that's too computationally intensive"). Steam is puffs of smoke.js's now (`steam`), so it goes off down the wind: off the pour over's cone once the
  water is on, off anything else on the camp stove (it was eight balls, eight draw calls), and faintly off a mug you have just made for 75 s. Smoke and steam catch the light in the one draw call there was: gold with a low sun behind them, dark in a trunk's shadow (looked up in the sun's shadow map per corner,
  not per pixel), orange by a fire, picked out by a headlamp (`smoke.lit`, set by `smokeNow` in main.js). No light shafts. 480 puffs, the most there can be, take 0.05 ms of script headless; the real GPU was not measured. Seen headless; not felt by Finn.
- On skis and on boards (Finn, 2026-12-26: "also drinking and smoking while, skiing and longboarding and all skating and all that good stuff"; `src/sidehand.js`). As on the bike and the horse: L3 (held for longer, twice for the other one), or V a sip, N a drag, Y a bite, T a coffee, in the left hand
  (`railHand` in main.js, which now also takes whether the hand is free). It works at any speed, in a tuck and in the air; smoke tricks work too.
  - `createSideHand` puts handheld.js's `makeSide` on any body posed from joints in the world (bikeMesh.js `buildRagdoll`): it finds the mouth from the head as it is turned, lays the left arm again over the pose, and lets the elbow hang. Call it after the pose. A new way of getting about with such a body needs only that and `railHand`.
  - Skis (`skiMesh.js`): the pole hangs from the wrist by its strap while the hand is off it. Put away while you are down or hold the nose of a ski. Works on a T-bar; chairs and cabins had it already. Friends see the hand and what is in it.
  - Boards in the main game (`skating.js`): put away with a glove on the road or in a fall. In first person, where nothing else of you is drawn, the arm comes up from below the picture. Friends don't see you on a board at all yet.
  - The longboard page (`?board`, `src/boardhand.js`): that page has no bag and must never write your save, so it is on the house: the beer and the smoke you had last, or a Narragansett and a Marlboro, and a new one when it is done. No buzz, no snacks, no coffee there.
  - On a touch screen skis and boards have a grid of their own now (`ski`, `skate` in touch.js), with Sip, Drag and Bite on it.
  - Left out: the short scenes on Homespoke that ride you along by themselves (the rope boat, the sled). Nothing about how skis or boards ride changed. Claude's own choices, all seen headless only and not felt by Finn: the dangling pole, free ones on the hill, which buttons the touch grids have.
- Drinks that each do something, a flask, pipes, cigars and matchbooks (Finn, 2026-12-28, of a drawn review of the hobby gear: "Continue just like cooking. Like I want everything that's in the
  game now to port over. Some things can be thinned, of course, but the categories should all be there. Like the rolling is kind of fun. And a few more different kinds of beer"). Nothing was thinned.
  **Beers:** eleven more in `BEERS` (snacks.js), each with a `pour`, what the whole can gives besides its buzz, a sip at a time (`sip` in economy.js): `legs` (back in the sprint reserve), `steady`,
  `boost` and `fed` (seconds of a cigarette's calm, a coffee's power, a meal's strength), `clear` (seconds of buzz it takes away). `best` is where it is worth double: by a fire, in the sun, or handed round in company
  (`whereNow` in activities.js); `any` counts everywhere. The bag says it in `say`. The stout feeds you too now; the older beers are as they were. Four (`brewed`) are poured only at the Drop Bar, and the
  harvest ale only in September (`month: 6`, `inSeason`). Names are plain on purpose: no made-up makers until Finn has said yes to them.
  **Flask:** a hip flask, bought once and full, three sips, filled again at the corner store for 4 caps when it is empty. It leaves no can, and can be handed to somebody by a hangout like a bottle of bubbly.
  **Pipes and cigars:** a cob and a briar (`tobacco: true`), bought once and packed a pinch at a time from the tobacco pouch, on the rolling screen; cigars come three in a tin. `calm` lets them steady you past a cigarette's five
  minutes: 8 for the cob, 10 for a cigar, 15 for the briar. Nothing smoked or drunk after shortens what is left of it (`Math.max` in `drag` and `sip`: keep it). The rolling is as it was. Leavitt & Peirce sells all three.
  **Matchbooks** (matchbooks.js): one free, once, from each inn you sleep at, each island's bar, and each street shop with `pours`, with a cover made from its name. They are in the bag, under smokes, with the month.
  They do nothing, and the count never says how many there are. A renamed place gives a new one and the old stays.
  Guesses, not felt by Finn: every price, every number in a `pour`, how long the pipes last, which shops give matchbooks. check.mjs drinks and smokes them all.
- Beans, a mill and mugs (Finn, 2026-12-28: "Continue just like cooking ... show me the different coffee stuff"; the drawn page of it came first). `roasts.js`. `state.beans` still counts every pot, so old saves
  hold house blend; `pantry.roasts` says how many are something else. Dark lasts 1.8 times as long at 0.7 of the lift, light 0.6 as long at 1.6, decaf does nothing, and each island's own (sold only at its workshops
  that make coffee) is 1.25 and 1.2. The lift is the usual 12% times that (`coffeeLift`, used by `tuneNow` in main.js and by nothing else). Anything drunk ready made is as it was. A hand mill grinds before each pot (brewing.js
  `grind`: your hands do it) and a cup lasts a quarter longer; the brass one at the Lantern Works does it in five turns. Mugs are looks: only what you brew goes in yours. A cafe with coffee in a mug sells its own color, and the carved
  birch cup is never sold: the first friend to reach the top level gives it. An instant coffee is a drink like the others.
  Guesses, not felt by Finn: every number and price. Not built from the page: French press, percolator, cold brew, pocket espresso, the sand coffee, the thermos and the box mill at home.
- **Food you do something with, and a tin of soup (2026-12-28).** From the drawn page ("what's missing is food you do something with"), of which Finn said "keep going, your ideas here are all the right ones". `src/makings.js` has the rules, `firesideMesh.js` draws it, the seat's `work` in activities.js does it; all sold at the corner store ("To make yourself", and the soup with the camp food).
  Corn lies on the coals and you turn it: four sides, each gold after 3.5 s and black after 8, and once all four are gold the same button takes it off. A sandwich is built from what the makings hold (5 breads, 7 fillings, up to three of 7 things on top), picked as the ukulele's chords are; what you built last is "the usual", made again with one tile, and the bag lets you name it.
  In the hand it is the one kind `SNACKS.mine`, whose name and colors are set as it is made (`dressMine`), so there is only ever one in hand and none in the bag. A whole pie is eight slices: one to you, one each to whoever is by you, the rest in the bag; a ragdoll crash squashes it and it feeds the same. Anything cooked feeds half as long again when the night's low is under about 36 °F (`HOT`, `setCold`).
  Guesses, not felt by Finn: every time, price and number.
- **A copper pot in hot sand, and a steel cooler** (Finn, 2026-12-28, of the drawn pages: "keep going, your ideas here are all the right ones"). `BREWERS.copper`, 24 caps, sold and used on Homespoke only, sat out on the Slabs by day with beans and no stove (`setSand` in snacks.js; activities.js says where): worked down into the sand, the foam comes up, poured. Three strong sips.
  The cooler (20 caps, the store): beer takes no room in the bags, and on a warm day an iced or canned drink lasts half as long again (`COLD`). It is not drawn on the bike. Guesses, not felt by Finn: all the numbers. Seen headless (the pot).
- **Seven cigarette brands of our own** (Finn, 2026-12-28: "I like a few more cigarette brands, with npc's sometimes having preferences"; made-up names only, the coordinator's reading). At the end of `SMOKES`: Tall Loons (extra long, a green ring), Quarry Hands (short, strong, no filter), Slow Tuesdays (the mildest), Snow Goose Menthols, Tin Lantern Cloves (brown paper), Night Herons (black paper, a gold tip, the dearest at 11 caps) and Postmarks (3 caps, gone fast). A pack of ten at the corner store, next to the others; nothing old was taken out.
  Each comes from an island of its own (Finn, 2026-12-29: "Maybe each island has a cigarette brand", "some people are like, oh, I only smoke cigs from Wrencham"; Finn first thought four would do, then: "The 7 brands are really good"): `home` in snacks.js. Tin Lanterns Wrenchberg, Quarry Hands Clearanceville, Snow Goose The Big Ring, Slow Tuesdays Homespoke, Postmarks Little Ringham, Tall Loons Old Chainstay, Night Herons Square Taper. Which is whose is a guess.
  Every store sells all seven and says where each is from; the island's own is first on the shelf.
  Three new looks on a cigarette: `long`, `band` (a ring where the tip ends) and `bare` (no filter), in the hand and in the corner meter. The names were looked for in one state's list of the brands sold there and are not on it; that is no trademark check. Who likes which is in `likes.js`, by another thread.
  New kinds go at the end of `LATER` in snacks.js, by id, so a friend on an older page still sees the right thing in your hand; check.mjs now holds the old numbers. Guesses, not felt by Finn: every number and price.
