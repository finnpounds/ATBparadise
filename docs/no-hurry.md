# No Hurry: the story that is all bikes

A preview, not in the game: only the address `?hurry` opens it (`HURRY` in `src/maps.js`), on a save of its own, on Clearanceville. Nothing leads to it, and nothing of it shows without that address. For node: `HURRY=1 MAP=ridgegap node ...`.

**Finn, 2026-12-31:** "really think about what shops stock what. and maybe take a few islands that aren't used in the big story and work them over for this story"; "various types of bike shops. some that only sell newer models and standard components. and some that are like that but sell fancier parts. full variety. some little boutiques, that sell collections of the small factory shops. like real life"; "feel free to just look at all the assets and pop them wherever ... it's fine if there are two apiary locations in explore". On pace, the same night: "more bike progression opportunities in no hurry. that progression is way too slow".

**Packing (2027-01-01).** Only here, trip gear with no space on the bike stays at your house: no tent packed, no camp. docs/finds-bags.md, "Pack".

## Shops (2026-12-31)

`src/hurry/shops.js`: `STOCK` is a kind of shop each, in the shape of `shopkinds.js`; `KEEPS` gives one to a workshop that was there already (`W.stock`, and `keeps(W)` reads it); `PLACES` are new shops, laid at the end of the island's list by `layTrade`. How many of each part is out is worked out from the catalogue (`laid`), so a new part is on the shelves the day it fits.

| Island | Shop | Keeps |
|---|---|---|
| Clearanceville | Gap Mills Cycle Works | used, before 2000, with the bins |
| | Main Street Cycles | new and standard |
| | Base Lodge Rentals | the old rental fleet |
| | The Bobbin Room (new, Alma) | nine small makers of the valley |
| | Good Clicks (a second one, Minna) | what shifts |
| | Whetstone | as it was, a maker's shed |
| Spindle Creek | Esofea Feed Mill | chains and small parts |
| | Norskedal Bicycle Works | racks, fenders, tall bars |
| | Ridgeville Implement | barn finds, before 1995 |
| | Hegg Ridge Harness Shop | leather |
| | Dead True (a second one, Ottoline) | wheels |
| | Grumble | as it was |
| Monte Cassetta | Marginal Gains (Lucio) | race parts from 2016 on, weighed |
| | Cicli del Corso (Fiamma) | nine small makers of the hills |
| | Officina Gino | silver race parts, 1950 to 1991 |
| | Bar La Piana | tires, tape, bottles, a pump |
| Tallstem | Tanbark Cyclery | hydraulic brakes, dropper posts, one ring up front, from 2012 on |
| | Goosepen Stump | tires of 50 mm and up, wide rims, pumps, in a hollow tree |
| | Big Tree Bike Co-op | klunkers: coaster hubs, 26 inch frames, cruiser bars, before 1990 |
| | Black Sands Surf & Cycle | six small makers of the coast, purple first |
| Loch Ring | Slow Boat Cycles (new, Merrin) | racks, lights, fenders, big quiet tires, on the deck of a ferry |
| | Kilbrae Bike Co-op | three-speeds and old saddles, before 1986 |
| | Camus Boat Shed | eight small makers, nearly all silver |
| | Balnain Smiddy (Rory) | forks, racks, fenders, trailers |
| | Birchall & Daughters (Orla) | as it was, saddles |
| | Apiary (a second one, Bertil) | hubs that hum |

Which shop has what, the prices, the names, the places and every line are Claude's. Finn has not played it or said yes to the route (Clearanceville, Spindle Creek, Monte Cassetta, Tallstem, Loch Ring).

**Must hold:** without `?hurry` every shelf in the game is what it was (compared on Clearanceville, every shop, the first delivery). New shops go at the end of `PLACES`, because saves count workshops by position.

## Finding out about the shops (2027-01-01)

**Finn, 2027-01-01:** "maybe like just more like interface for like discovering shops and like knowing what the shops specialize in and looking at their part. Yeah, I like the new view with all the parts at once ... a little more guiding, but like you're also free to just explore and find parts and build and stuff."

- **On the map** a tab, Shops, between Missions and Key: every shop here, nearest first, with its line. A shop's mark has its name and a few words (`GOOD`, hurry/guide.js). Picking either opens its page; travel is a button on that page, so a shop's mark no longer takes you there at one press.
- **Its page** (`src/shopguide.js`): how far, a line of its keeper's, and a picture and price of everything out today, what goes on your bike first, then frames, then the rest with why it doesn't go on. For looking only: you buy at the counter, which reads the same list (`src/onshelves.js`). Show the way puts the light on it.
- **Riding up to one** shows its name and line low in the middle, once in ten minutes.
- **A shop not found yet** (Goosepen Stump) is listed by what it keeps, with no name and no place.
- **Hank and Pinion** can name a shop: `tip(state, map, who)` takes something your bike lacks and the shop here with most of it, then shops you haven't been to. They say it in town, between schemes: after "Not now", and with a button of its own ("ask about shops") once the town's scheme is done, which is gone when there is nothing left to say (`hasTip`, hurry/crewplay.js). `specialty(name)` is a shop's line by name.

**Must hold:** nothing in it is a job, a count or a gate. A new kind in `STOCK` needs its words in `GOOD`. No row on the pause menu (kept at nine, with Finn's yes). Only with `?hurry`.

Every word and the order of the page are Claude's. Seen headless with keys, a made-up controller and phone sizes; not yet felt by Finn.

## Money (2027-01-01)

**Finn, 2027-01-01:** "you get money at kind of the correct rate at first"; then "I just immediately had $3,000 caps. After playing for a half hour or something, and I could just buy almost anything that I wanted." And before, 2026-12-31: jobs "plentiful and silly and simple", and a progression that isn't "way too slow".

- **The fault:** Odie's kite is a job done by riding past, looked for on every frame, and the frames go on while its scene plays. Each asked for the scene again, so each paid: 25 caps a frame, 3,000 in two seconds at 60 a second. Now it asks once, and `finish` in `leg.js` lets any job pay once only.
- **The other half:** parcels (deliveries.md) paid 28 to 140 caps, and 36 wait at a time on Clearanceville: 2,200 caps, new every 2.5 miles. In No Hurry they pay 0.4 of that (`LEVEL` in `freight.js`), 11 to 56, mostly about 24. In Explore they are as they were. One already taken keeps its pay.
- **Where it is now, on Clearanceville:** you start with 20, out of your friends' pockets (`hurry.chip`; 15 before the plane). The four jobs pay 20 to 40, 105 to 115 in all; the board's pay 15 to 45, 120 in all with what is lost. Half an hour of nothing but parcels, worked out and not ridden, is 270 to 420. On the shelves half the parts are 11 caps or less, an Heirloom is mostly about 47, a Unicorn about 125, up to 432.
- **Must hold:** a job that is done by riding somewhere, and not by the button, must mark itself before it starts a scene.
- **Guesses, not felt by Finn:** the 0.4.

## How it begins (2027-01-01)

**Finn, having played it:** "It's pretty awesome being in the world and having your bike and having those initial choices of bike parts"; "there should be a little cutscene where your friends are we're going bikepacking, come along, and you don't have a bike, but you agree, and you go get a bike ... and then you do chill little bike jobs and find things and whatever, and then you need to get a few items, some little sleeping setup and this and that. And then you go and you camp". And earlier the same night: "on par with the main story where there's like a tutorial, you know, maybe parts of the tutorial are skippable, and you know, the skill trees I guess like do exist, but they don't have to be quite as many. Hobbies ... It's just like little like Easter egg things."

1. **On the plane** (`open` in films.js; see "The crew" below. It was "Asked along" for a day: you came down the street on foot and said yes): your bike falls off, you land in Clearanceville without one, and your friends turn out their pockets. Then the frame and the three parts, as before. Their bikes have bags on from the start (`loaded` in leg.js), never on the one you borrow.
2. **Round the block** (`lap.js`, drawn in play.js; `hurry.lap`: 'ask', 'on', 'done'): offered after Pinion's list, and "Skip it" is one press. 0.32 mi, by the road and back by the gravel: pedal and steer, sprint Hank to the town sign, hop a hose, stop on a chalk line, change any one thing on the bike. The hint for each is at the foot of the picture until it is done (`coachNow` in main.js). Nothing in it can be failed: what you ride past is passed, and 230 ft from both of them it is over. Cut short by a reload, it is offered again. The chalk line is there again at the very end.
3. **Getting ready** (`ready.js`; `hurry.ready`, what you have been told you have): a roof, a bed, and room on the bike for both, whichever kinds, from any bike shop's Camping shelf. It reads `camp(state)` and `packed()` in camp.js and keeps nothing of its own. What there is no room for stays at your house (finds-bags.md, "Pack"), and then it isn't at the camp either. What you bought is pitched at the first camp. Nothing is locked: without it Hank has half a tent.

**Skill trees** (`story.small` in switches.js, `findTrees` in thingtrees.js): the bike's is there from the start. Another comes when you have lit two skills on it, or one that gives something, and a card says so once. The apple tree, its lessons and its eight teachers are not in No Hurry (`school` is null).

**Must hold:** a save from before this has neither `lap` nor `ready`: it is never offered the ride, and never sent shopping. Such a save keeps every tree it has anything in, and nothing it has earned or switched on goes. `check.mjs` rides the block both well and badly, and checks the list and the trees.

**Guesses:** every line and place, Hank at 21 mph in the sprint (you do that sitting down, so you have to stand), two skills for a tree. Ridden by a bot with a pretend controller, not by hand.

**Friends show you (2027-01-01).** Finn: "what about tutorials for no hurry?", "and how does progression with learning tricks go?", and "yeah" to both of these. Rules and words in `show.js`, drawn by `pals.js`, no menu and no lesson to take.

- **Tricks:** skid, wheelie, manual, bunny hop and 180 on the first island; stoppie (on a bike with a front brake), wheelie barspin and barspin from Spindle Creek. Finn, 2027-01-01: "I feel like you should have it all down by spindle creek, and you can do it all at one point whenever you want" (`leg` in `SHOWS`, `legOf`). Hank or Pinion says "watch", does it, and the button is at the foot of the picture for 24 s, while they do it again every 6.5 s. A little of it is enough to count. One you know (`known` in chapters.js) is never shown, and no one more than twice. They come by every 2.5 minutes of riding. With no more to show from Spindle Creek on, Hank says once that flips want a big jump and where to find one; after the first Pinion says once where the Tricks page is. The tailwhip went (2027-01-01): a flat hop leaves under 0.2 s to press L1. The hints are the chapters' own. All guesses, none felt by Finn.
- **The Tricks page** is where all of them can be done at any time, on any island: docs/tricks.md, "The trick chapters". It marks the chapter they would do next: the first four on the first island, all seven from Spindle Creek, never a lock. While you are off at one, `hurry.frame` is not called, so the trip waits where you left it.
- **When:** twice on each ride down (`AT`): whoever it is drops back to 26 ft ahead and a little to one side first. And while you ride about by yourself, the first after a minute and then every 2.5 minutes of riding: one of them comes up from behind, passes, shows you, and rides on. Not within 560 ft of where they stand in town or the camp.
- **Hobbies:** the first time you pick up the kendama, a disc, the mini golf putter, a rod or the slingshot, one of them walks over and says the one thing that matters (`hurry.taught`), unless you have done it before. The buttons already come up one at a time in each (whisper.js). Skis, boards, horses and motor boats have the coach's line (coach.js), and nobody walks over.
- **Must hold:** nothing waits for any of it. Whoever is beside you is not also standing in town (`guest` in `stand`).
- **Guesses, not felt by Finn:** every line, time and distance. A bot rode a visit to its end and landed the manual; the rest were looked at as poses.

**Which way it goes (Finn, 2027-01-01, a little later; wins over anything above or below that reads as plot):** "the best realization of the initial dream before too much story was introduced. Just like make the world fun and have the story gently guide you through it ... this one should just be chill and kind of about going around and upgrading your bike and being immersed in this fun world. So you should have some things that you can just like discover. For transport, maybe one night you and your crew camp on a lake and you like steal a seaplane and fly to some other island". So: no mystery, no backstories, no gates; what a road wants of a bike is a friend's tip.

- **Taken out for it:** the stump at every camp and the violet parts on it, who was leaving them (Lyle), the scene with the older man at the end, and the `later` film. Finn had played the first camp: the part exchange "is ... just weak". An older save with `H.stump` or `H.gave` in it goes on; nothing reads them.
- **The way across, five of them:** over a pass and down, through a tunnel, asleep on a boat, by seaplane (`sea.js`), and home over a ridge in the first snow.
- **The seaplane** (`sea.js`, `leg4.js`): you camp by Elk Lagoon on Tallstem beside a seaplane with a note on it ("Back Thursday. Please don't."). You wake where you slept (`NIGHTS.redwood.stay`), leave a note, and fly it with your friends sitting on the lower wing and the bikes on the top one. Past the edge of the map, over water, is a big cloud, and out of it you are in the air over Loch Ring (`arrive`). Land on the water by Kilbrae, or anywhere: within 230 ft of the town's end, off the plane and slow, and you have arrived. It is moored there afterward. It is one of the game's own planes (`planes.park`) and flies as they all do.
- **Snow on the tops** (`snow.js`, `setSnowline` in world.js, `topSnow` in zones.js): on Loch Ring's high pass always in this story, and on Hogback Ridge on the morning you come home. Physics, ground, trees, roofs and the minimap all have it, through `capAt`. Studded tires are sold at Slow Boat. Never a gate: you can slither or push. It is set after the land is laid, so nothing placed hangs on it.
- **The month** (`monthOn` in snow.js, held by `heldYear` in main.js; 2027-01-01): September as you build the bike, mid October the morning you come home, by where you are on the trip and not by the nights you sleep. Left to the calendar it went on a month a night, and home with its first snow and its leaves came in March. A season chosen in the settings still wins. An older save goes back to fall. The months are guesses.
- **The co-op house** (`HOUSE` in leg.js; `hurry.house`, the islands where you have looked in): the first goal on each new island, 16 to 210 ft from where you ride in. Finn, 2027-01-01: "on every island there's like a, you know, the safe house ... your bikes are always transferred between them". Come within 30 ft, one of them says a line, and the goal is the next camp. An older save gets it on the island it is staying on. Nothing waits for it.
- **Boxes of parts** (`box.js`, `boxes.js`): a little house on a post beside a trail, two on each island. Take one; after that, leave one before you take another. What you leave stays in it. They are on no map or list, and nobody tells of them.
- **What is in the boxes** (`loot.js`; 2027-01-01). Finn asked for "a game developer's look at loot", chose the first fixes, and wanted top finds not too scarce: "What about like 1 and 8?" (read as 1 in 8). The game's own boxes stand where they did, with as many things in each; the parts in them are dealt again. The top two grades were 31 in 100 and are 1 in 8 (`SHARE`), likelier far from where you begin and never within 600 ft of it. Each part belongs to one island (`homeOf`), so nothing in a box turns up on two; an island leans to what its shops and next road are about (`LEAN`). Loose frames went from 18 to 23 an island to 12 at most. Clothes, toolboxes, tubes, discs, the iced-out things and the fresh drops are as they were.
  - **As a box opens** (`suited`), about half of what won't go on your bikes is changed for something of the same grade that will, and so is one thing if nothing in the box would.
  - **A find is shown, not read out** (`finds` in play.js): the big turning part, your bike with it on, and it goes on or into the bag. It is yours already whatever you press. Small things (`SMALL`), duplicates, and finds made during a race or a ride with your friends are still a card.
  - **Strongboxes**: the ones a local has the key of are gone, since nobody in this story counts what you do for locals. The bar's and the post office's stay, and now say when you have the key.
  - Guesses: the leanings, 12 frames, 600 ft, which things are small. A new part in the catalogue can change what is in boxes not opened yet.
- **Guesses, not seen or felt by Finn:** all of it: the places, the heights the snow starts at, what is in the boxes, the words. The plane was flown across by a bot; the last stretch down to the water and the step ashore were done in pieces, not in one go.

## Hank and Pinion (2027-01-02)
Finn: "instead of bix and hetty have Hank, who always second guesses everything and can never decide what to do, but has some good suggestions, and Pinion, who is always very simple but never lets a decision take too long".

- **Hank** (was Bix) thinks out loud, both ways, and is often right: questions, "or", "no, wait". **Pinion** (was Hetty) ends it in a word or two: "Road." "Cow." "No." A line for either should sound wrong in the other's mouth.
- Claude's choice which of the two became which, and that Hank is the lift technician. Hank has long hair, a red bandana and a big beard since the same night (no tie-dye: apparel.js `LOUD`).
- **The Echelon.** Finn, later that night: "a crew of absolute stoner hippie types who are like 'have you heard about the echelon man'", and you "doubt it the most ... but you're along for the ride". The island has that name now, and "You" says a line here and there: in the opening, at the first fire, in the mornings. They mean it, and they turn out to be right; never a joke on them.
- **One bike each, all the way** (`kit.js`; Finn: "they both love drivetrains"). **Pinion's gears** change: one; two rings and one cog, which is Hank's idea; one ring and a 14–34 freewheel for the climbs; one ring and twelve, "clicking one way for easier, clicking the other for harder". A 3x1 is only said. **Hank's bars** change: cruisers, drops, wide drops, big swept-back ones, the same cruisers again, and no tape on any (`bare` on a build: drawn without grips). On the island he is to wrap them, and that is why he can go. His friction triple, 3x9, never changes. check.mjs puts every one of them together. Before this each had another bike on every island, and they swapped on the last.
- **What each can fix:** Hank is slow careful adjusting (wheels, bearings), Pinion is the quick roadside kind (the flat is mended before Hank hears of it). Said on the rides down, never needed.
- **The forks** (`forks.js`; Finn, 2027-01-02, of the friends at a fork: "Yeah, these are good."). One on each long ride down: they stop, Hank lists the ways, Pinion picks before he is done, both turn to you. On Spindle Creek you shrug and go Pinion's way, unless you ride the other; on Monte Cassetta and Tallstem you pick; on the way home they swap, once, and nobody says so (Hank: "Let's just go." Pinion: "Hang on. Look at this."). Whichever way you ride, they come too, also when you change your mind. No wrong way: each has something good on it and a line there. Loch Ring's ride is half a street and has none. At Old Chainstay nobody is to ask. check.mjs rides both ways of each; the words are Claude's, and how long they wait is a guess.
- An older save's `lent`, `swap` and `asked` are renamed as it opens (`turn` in leg.js).
- Hank was three other people. The rider in the crowd is Floyd now (the id stays `hank`, which saves hold), the driver in motoring.js is Hoyt, and the dominoes rival at Mill Flat is Burt.

## The dream road (2027-01-02)
Finn, the same night: "maybe you play short scenes in dreams, and there's someone in your dream from there who leads you around and you keep asking how to get there"; "what if you get clues from every town on how to get there"; that running out of ways and waking up there "is weak"; and "yes" to riding the road from the dreams as the way in.

- **Every night**, between "Go to sleep" and the morning, one of the three rides a road over the clouds, behind somebody who won't say how to get there. Finn: "maybe each of you has, like, a dream. You play as each of them. And it happens to Hank and Pinion first". Pinion has nights one and three (the split rock), Hank two and four (the little bridge), you the fifth (the bend), each further along than before; nobody has the whole of it alone (`NIGHTS` in dreamroad.js). You are drawn as them on their bike (`asDrawn` in main.js), and it rides as your own does. In the morning whoever dreamed tells it, and by the last one: "Oh my god. It's real." "Wake up" is on the button all the way, and nothing in the save waits on it.
- **What you learn it by:** left at the split rock, the little red bridge, don't brake on the last bend. Right at the rock is "Not that one" and back a little way. You can't ride off its edge.
- **How:** it hangs 320 m over the camp through `setRoads` in world.js, the door Topmount's decks use, so physics.js rides it like any road; no No Hurry island has roads of that kind. The cloud under it is the game's own sea of cloud (`dreaming` in main.js, `skyNow`). Made when a night begins, thrown away after.
- **The clues** (`ASKED` in leg.js): one in each town, which is how you go next, and is always wrong. "Is this it?" "No."
- **Not built:** the island, and leaving it. Finn said "that's perfect" to the three reasons: Hank decides something without second-guessing it, Pinion has stayed longer than anywhere before and is happy to go, and you want to find the next person who doesn't believe it and tell them.
- **Guesses:** all the words, the shape, how long each night is, the sunrise, her clothes. Ridden by a bot that steers down the middle, not by hand.

### The corner you know (2027-01-02)

`leg6.js`, `corner.js`. Finn: "maybe a stop in old chainstay before that", "yes" to riding the dream road for real, and of waking up there, "weak". After the last scene at home nobody is looking any more: Hank and Pinion take you on a train to Old Chainstay "for no reason" (`end` leads on, so older saves do too).

- **The ride** is 1,050 yd, Hartwell to Fern Gully. Where the gully bends, fog comes down and the road is there, the dream's own shape (`laid` in dreamroad.js). Nobody asks; they come wherever you go.
- **On it** each goes in front for the stretch they dreamed (`LEADS`): Pinion to the split rock, Hank over the little bridge, you round the bend. The land stops 222 yd along, at a sea cliff, and the road doesn't.
- **The place** was searched for: of every trail on the island, the one where the road lies 1 to 9 ft above the land as far as the cliff, with no tree on it, and over open sea after.
- **For now** the fog goes white at the end, a card says the island isn't finished, and you are back by the corner (`echelon`). Come back to it from 130 yd off and the road is there again: that is the way back Finn asked for.
- **Must hold:** the roads an island has already stay (`under`). `check.mjs` rides it end to end.
- **Guesses, not felt by Finn:** the words, the speed, the fog, who rides where. Ridden by a bot.

## The stolen plane (2027-01-02)

**Finn, 2027-01-02:** "a little team that sets off to find this mythical land (last island) but people claim it doesn't exist (except a few) and you get little glimpses if it in your dreams ... you all quit your jobs and set off on this quest. you still start on the airplane, which you all stole. it crashes, and you're all totally fine because you paraglide off the plane. you land and make your way to the first town, where you get a bike and do odd jobs. you ride someone else's bike with your other friend on the bars or the back"; "the second you run out of ways to get there, you're there"; "what if you get clues from every town on how to get there"; and, of a longer plan, "I think the bikepacking story is getting too complicated".

So keep it small: three friends, one clue a town, which is the way tried next, a short dream a night. **Built so far is only the beginning;** the island is not.

`src/hurry/arrive.js` has the places, words and rules; `src/hurry/arriving.js` runs and draws it. `hurry.air`: 'down' (never kept), 'tow', 'in'.

1. **On the plane** (`open` in films.js, 24 s): nobody is flying it, your bike goes off the top wing, and then all three of you go. The camera rides along: a shot's `from` and `look` are written each frame, in `each`.
2. **Under the wing:** yours to fly (`wingUp` in activities.js, with a height, and `bare`: no bike to land on), Hank and Pinion beside you. About 35 s hands off. Wherever you come down it goes on from Mr. Purcell's bus stop (`lend`).
3. **Three on one bike,** 0.26 mi by the river bridge: his bike (`H.lent`, as any borrowed one), Pinion on the bars, Hank behind. It rides as it would with only you. A visit cut short starts again at the stop.
4. **In town** (`pockets`) he has his bike back, they turn out their pockets, and you pick a frame as before.

**Must hold:** `check.mjs` flies the line to the stop over the ground, rides the way in, and sees the lent bike whole and given back. The clock goes to 11:18 as you let go: until 10:30 the valley can be under mist and you would land blind.

**Guesses, not felt by Finn:** every word, the bus stop, Mr. Purcell lending the bike, where they sit, how long each part takes. A bot flew and rode it; nobody has by hand.

## The crew (2027-01-01)

**Finn, the evening of 2027-01-01 (UTC):** "better intro for the bike packing story. You just start off like on the plane and you're flying and ... your bike falls off the plane ... in like the second island you go to or something. And you just like keep flying ... and you just like get another bike and some supplies, and your friends give you some like coins, but you all like do jobs and stuff. Like sometimes you do jobs together. You got a little crew ... do deliveries with someone or go like forage and sell things with someone ... Make a little coffee pop up in the woods or something ... There's all sorts of little schemes. Something you could work in a shop for a second ... super wholesome Sly Cooper style plot, but just with bike packing"; "a little more guiding, but like you're also free to just explore and find parts and build and stuff"; "maybe one of your friends is a lift technician".

- **The opening** was a mail plane with the three of you on its wing; since 2027-01-02 it is the stolen plane, next.
- **Your first bike** (`LOST` in crew.js; `hurry.lost`: 'gone', 'found'): w-marmalade, in the hay outside Spindle Creek, the first goal there. It goes in the garage, and you may ride it at once. A save from before this has no `lost`, so no hay.
- **The schemes** (`SCHEMES` in crew.js, no drawing; `crewplay.js` draws them), one in each town: Hank's chairlift on Clearanceville (Hank is a lift technician), Pinion's mushrooms on Spindle Creek, minding Cicli del Corso on Monte Cassetta, coffee in the woods on Tallstem, three parcels with wet labels on Loch Ring. Each is a list of beats: a goal, a place, a button, and words or a pick. Talk to whoever has it: "Not now" keeps it. While it is on they are where it is, not in town, and nobody shows you tricks. `hurry.jobs[id]` is undefined, 'later', 'on' or 'done'; `hurry.crew[id]` how many beats are behind you. They pay 40 to 45 (`quest`).
- **What the line at the top says:** the house, then the scheme until you have said yes or not now, then the way on. The mission book lists the scheme either way.
- **Must hold:** nothing waits for a scheme. A wrong pick is a joke and another go. `check.mjs` plays all five, and wants every place clear and within 45 m of a path.
- **Guesses, not felt by Finn:** all of it: that Spindle Creek is the island it falls on, that "the tunnel" is the railway tunnel out of it, the words, the places, the pay. A bot played every scheme with the right answers.

## The first leg (2026-12-31)

**Finn, 2026-12-31:** "make the jobs to get money plentiful and silly and simple. I want to move from island to island working on the bike and doing little quests. or like you go over a mountain pass that's on the far top of one map, sleep, and then the next map is over the pass and you ride downhill"; and earlier, "I like the friends idea."

`src/hurry/leg.js` has who, where, the words and the rules; `src/hurry/play.js` draws it. `state.hurry.step` goes through `STEPS`:

1. **Frame, pile.** Eight frames by a fence in Clearanceville ("Picking a thing by looking at it" below), then three things off a pile of seven, each seen going on (the view stands beside the bike). One gear, a coaster brake.
2. **Town.** Nothing has to be done. Four jobs: a wedding cake that loses a layer with each hard landing, a kite that needs you past at 18 mph, a cat choosing a saddle, a race with Mr. Purcell, who takes the bus. None can be failed. What they pay goes through `quest()`. Three old bikes lean in the woods on the way up: one thing off each, or the frame.
3. **Camp**, by the fire tower on Ledge Ridge. Sitting down brings the evening on. Swap bikes for the morning or don't; what you bought is pitched, or Hank has half a tent.
4. **Wake** over Spindle Creek at 10:36 on a fair morning, tents and all. The night is the change of map (`chooseMap('driftless')`), on a dark loading page. Two mornings in five the valley is under thick mist until about 10:30 and you can't see the town, so you sleep in until it is off.
5. **Down**, 1.4 mi, Hank and Pinion ahead of you (`rides.js`, as in the repairs), then the bike goes back to whoever's it is.

**Must hold:** `check.mjs` builds all 280 first bikes (eight frames, every three of the seven) and each friend's and old bike. A borrowed bike is never in `owned`: `H.mine` keeps your own, the parts screen stays shut while you are on it, and a load puts the borrowed build back. `d.menu` while the view is lent wants `{ talk: {} }`, which puts the card at the left.

**Guesses, not felt by Finn:** all of it: the jobs, the words, the names, 18 mph, Mr. Purcell's pace, the pay, how fast friends ride down. Tried only by a bot that was carried between places: nobody has ridden it by hand.

## The second leg (2026-12-31)

Finn asked how it was coming ("progress on bike story?", 2026-12-31) and had said "okay nice, keep going with it all" of the shops and the route. `src/hurry/leg2.js` has who, where and the words, `src/hurry/creek.js` the jobs; the nights and mornings of every leg are tables in `leg.js` (`NIGHTS`, `DAWNS`, by map), which `play.js` runs alike. The step `done` is the stay at Spindle Creek, so a save from the first leg goes on by itself (`turn` starts each night clean).

1. **Spindle Creek**, four jobs, none of which can be failed. Twelve ducks to herd back to the creek: they walk away from you, a little toward the water, and your bell brings them back over. Two wheels of cheese that roll 0.3 mi down Sugar Bush Trail: they wait for you at the top and stop at the bottom, and riding alongside catches one. Standing still for 18 s where the scarecrow was. A bike to build for Arvid: frame, tires, bars, saddle, basket, seen going together, and then he rides away on it.
2. **Camp** at the west mouth of Tunnel No. 3. Hank has put drops on his bike, and given Pinion a second ring. Arvid is there on yours if you built it, lends it, and rides down with you.
3. **Wake** at "the other end", a stone mouth in a bank high on Monte Cassetta (drawn by `play.js` at 540, -672, on that map only with `?hurry`), then a mile down the white road and up to the hill town.
4. **Monte Cassetta**, one job: carry five messages between Lucio and Fiamma, who don't speak. They have supper in the alley afterwards.

**Must hold:** `check.mjs` builds every bike Arvid could get, and both friends' second bikes. "It's Behind the Fence" stands at 545, -640: the tunnel's mouth keeps clear of it. The long grass is kept short where things stand in it (`MOWN` in `shops.js`).

**Guesses, not felt by Finn:** all of it, and most of all how the ducks steer and how fast the cheese goes (caught at 16 mph after about 0.1 and 0.2 mi by the bot). No sound was made for any of it. Tried by a bot, carried between places.

## The third leg (2026-12-31)

On the same word from Finn ("keep going with it all"), without notes yet on the first two. `src/hurry/leg3.js` has who, where and the words, `src/hurry/woods.js` the jobs. `done2` is the stay on Monte Cassetta, so a save from the second leg goes on.

1. **Monte Cassetta**, two more jobs. A long ladder up the Corso on your shoulder: it goes through three lines of washing and takes it along, and then the cat it was for gets on. Skid on a floor of grapes near the south shore: any 52 feet of skidding does it, and what is under the wheel goes flat.
2. **Camp** on the south beach by the lobster boat at the Tyrrhenian dock, with Ilde, who goes out at four. New bikes again: fat tires for Hank, a small front wheel for Pinion. You sleep aboard.
3. **Wake** at Tallstem's crab dock at 8, her boat going out again, and 0.7 mi in under the big trees to Tanbark.
4. **Tallstem**, three jobs, from when you have ridden in. A sweater for a tree: six times round it with the wool tied to your bike, a stripe each time. A bell for a boat lost in the fog (the job brings the fog, and lends you a bell if you have none): about five rings. And the big one, Lettie, who has been up in the King Ridge lookout for four years because her bike has no brakes: pick her some, and ride the 1.75 mi down with her.
5. Two old bikes in the woods on each of Spindle Creek, Monte Cassetta and Tallstem, as on Clearanceville: one thing off each, or the frame.

**Must hold:** `check.mjs` builds everybody's third bikes, Lettie's with each brake, and the old bikes. Two seaplanes wait on that beach at -220, 660 and -205, 660: the camp is east of them. A trunk is drawn wider than what you bump into, so the sweater is measured to the drawing.

**Guesses, not felt by Finn:** all of it: how many rings, laps and feet of skid, the pay, how fast Lettie comes down, how thick the fog is. The bot skidded by having the bike's skid switched on; nobody has skidded there by hand. No sound was made for any of it but the boat's horn, which the game had.

## The fourth leg (2026-12-31)

On the same word from Finn. `src/hurry/leg4.js` has who, where and the words, `src/hurry/glen.js` the jobs. `done3` is the stay on Tallstem, so a save from the third leg goes on.

1. **Camp** by Elk Lagoon on Tallstem, beside the seaplane ("Which way it goes", above). New bikes: a loud one for Hank, a very long one for Pinion. Until 2027-01-01 this was the King Ridge lookout in fog.
2. **Morning** at the same camp, late enough that the mist is off, and then the flight to Loch Ring.
3. **Loch Ring**, five jobs, from when you have ridden in. Be the loch's monster: 148 ft along Kilbrae's sand under 9 mph with a neck on the bike. Ride Bran the wet dog dry: 1,476 ft at 14 mph or more, and he puffs up till you can't see round him. A fork from the smith that was meant for a pie, and one bent for your own bike. Flora the cow, who comes only to a clicking wheel, so only while you coast. And the big one, Una, who has been leaving to ride round the world for two years: a hub picked by its sound (`sound.spinHub`), five things of eight to pack, and the ride to the corner.
4. Two old bikes in the woods.

**Must hold:** `check.mjs` builds everybody's bikes, Una's with each hub, and Rory's forks for the first bikes. On a morning on a hill the bike is kept in its place, brakes held, until you first pedal: brakes alone slid 110 ft down Loch Ring's wet grass (`holding`, asked by main.js beside the school's own), or you roll off while waking.

**Guesses, not felt by Finn:** all of it: the speeds, how far, the pay, how thick the fog is, how big Bran gets. The hubs were not heard by anybody. The bot was carried along the roads; nobody rode it by hand.

## The last leg (2026-12-31; this gives the ending away)

On the same word from Finn. `src/hurry/leg5.js` has who, where and the words, `src/hurry/shed.js` the end. `done4` is the stay on Loch Ring, so a save from the fourth leg goes on.

1. **Camp** on Loch Ring's high pass, 635 ft up. Hank has his first bars back on. Una is there if you got her off: a mile and a half round the world, stopped for lunch. There is snow on it.
2. **Wake** at 10:48 by the top of the Hogback Double, over home, late enough that the mist is off the town. 0.74 mi down the ski trails to the street.
3. **Outside the store**, where the pile was, a kid called Tilly has a bike made of what you left in it on the first morning: a frame, and the parts you didn't pick (`tillys`, from `H.pile` and `H.picks`). What doesn't fit she is saving.
4. **Tilly can't stop.** You ride at 10 mph or more and stop on a chalk line, three times, up and down Main Street, and each time she tries it after you: into the leaves, then nowhere near, then right on it, sideways. It can't be failed. "Where are you going next?" "No hurry." The step is then `end`, and everything stays open.

**Must hold:** `check.mjs` builds Tilly's bike from every frame and several picks. On Clearanceville the morning's things are only drawn from `wake5` on, or the first day would have beds up on the ridge.

**Guesses, not felt by Finn:** all of it: how near the chalk is near enough (15 ft), the speed, the order of the lines. The bot was carried; nobody has braked there by hand.

## Picking a thing by looking at it (2026-12-31)

**Finn, 2026-12-31:** "We're going to need some more cutscenes, and the pick a frame thing. You should be able to actually like scroll between the frames and see them and stuff."

`src/hurry/shelf.js` draws it: the real frame, part or whole bike, big and turning, the ones before and after it smaller at the sides, over the game darkened down. The card under it is `openMenu`'s in `src/activities.js` with `flip`: left stick, d-pad, A D, L1 R1 or the card's arrows go along, the right stick turns it, and △ (2) changes between the thing alone and the thing on a bike. Going back leaves everything as it was.

- **Where:** the eight frames (built up: with the parts your first bike gets), the pile (on your bike), the cat's saddles, the old bikes in the woods, whose bike to ride, what is in a box of parts, Arvid's bike, Rory's forks, Lettie's brakes. Shops keep the game's own parts screen.
- **Must hold:** it is drawn after the world, in both places `main.js` renders (a menu has its own), with a scene and lights of its own. What `still()` has made one mesh can't be measured: a thing carries `userData.size`.
- **Guesses:** how fast it turns, how dark the world goes, which five frames came in beside the first three and what is said of them. Tried by a bot with keys and a pretend controller; not in the hand, and not on a phone.

## Its cutscenes (2026-12-31; the last of them is the end)

On the same words. `src/hurry/films.js` has them as data, in the shape `src/scenes.js` has; `src/hurry/filmcast.js` puts the people, bikes and things in and takes them away again; `src/cutscene.js` plays them. Any button skips one, nothing in the save waits on them, and what happens next happens either way.

- **Once:** `open` (the plane, and your bike falling off it), `built` (your bike put together a part at a time, then where you'll camp), `kite`, `race`, `last`.
- **`open` plays on every load until a frame is picked** (Finn, 2026-12-31: "when I load hurry, it doesn't show that first cutscene"). It used to play on a new save only, so a second visit never had it. Settings has "Start No Hurry over", and `?hurry` alone comes back to the island you were last on (maps.js). The opening and the mornings wait at "Click to start" (soundgate.js) where the browser holds the sound back (Finn, the same evening: "prompts you to click the screen to turn the sound on before the cutscene happens"); that press doesn't skip the scene.
- **Each camp:** `camp`, sitting down as the sun goes.
- **Each morning:** `dawn`, the island's name over its town, then your friends.
- **In the towns** (Finn, 2026-12-31, evening ET: "scene at every camp and morning is nice, maybe some in the towns? just to keep the story going"), three on each of the four islands after Clearanceville:
  - `town`: you all ride in and stop, at the end of the ride down.
  - `asked`: Hank and Pinion ask somebody what the next road is like, and what to ride on it (`ASKED` in leg.js): a tip about your bike, never a rule. It comes 7.5 s after your second favor there, once you have slowed down; a favor with a scene of its own doesn't bring it on. If that never happened, it comes as you sit down at the camp. Once an island: `H.heard`.
  - A favor paying off: `arvid`, `notes` (eight o'clock that evening, and then it is your own time again), `lookout`, `una`. The pay comes after.
- A shopkeeper who has come out of the shop for a scene is taken from behind the counter with `C.keeper(name)`, or there are two.
- **A shot with `far: true`** is somewhere else on the map: it stays black until the land there is made (about 0.6 s of work here, 4 s at most), or the town is seen to pop up.
- **`airy`** thins the mist for the shot with the name only, in the mornings and in the opening. The fog on the lost boat's job is meant and is there when you ride.
- **Must hold:** `check.mjs` flies every camera on the five maps. Your own bike is hidden in `camp`, or there are two of you.
- **Guesses, not seen by Finn:** all of it: the words, how long each is, the town scenes below. No sound was heard, only asked for.

## Its islands (2027-01-01)

- Finn: "full audit out on all the islands for that story and make sure they're all good and sorted". The roads and trails of Spindle Creek, Monte Cassetta, Tallstem and Loch Ring were drawn again so they stop lying over each other; every camp, shop, job and box of parts is where it was and can be reached. What changed: docs/trails.md, "No Hurry's islands drawn again"; Clearanceville: docs/old-line.md.
