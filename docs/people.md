# Other people

Riders, breakdowns, hangouts and the bar, seshing, favours, group rides, the weekend, how people move.

- **Where trails meet (2027-01-02).** riders.js found the junctions as it loaded, by point number, before the trails were opened out or drawn again, so the same numbers lay elsewhere: a rider turning from one trail on to another
  could jump, up to 600 ft on Clearanceville and 270 ft on The Big Ring. `relink()` looks again once the land is finished (main.js, and check.mjs): points within 2 m, what met before and still passes within 12 m, and a trail that stops within 9 m of another comes out on it. Trails laid later stay nobody's way.
  check.mjs says how far across the widest junction is (under 17 m) and how much of the trails is one network.

- Breakdowns and other riders (Finn, 2026-12-19: "possible, but also kind of a sparse occurrence" since the game is a best day ever;
  "other just like NPC riders whipping around ... broken down on the side of the trail, and you can like fix their stuff if you have the
  right materials"; "You should also be able to have tubeless"). `breakdowns.js`: a flat (a thorn, about one in 200 km, more on gravel and
  rock and on perished tyres; or a pinch flat on one in 25 of the rim strikes 1.5 m/s or more past the tyre's limit: Finn, 2026-12-21, "Make rear flats happen less"; ridden hard on Four Winds,
  a flat every 100 km or so where it was 9), a snapped chain (1 in 150 km of standing hard),
  a loose stem (shaking ground), a broken spoke (huge landings, knocks the wheel to 55% true). Never two within 8 km of the last being fixed, none in a new save's
  first 8 km, none in free build; a settings checkbox (`breakdowns`, on by default) turns them off. `state.trouble`; `troubled()` changes the
  tune (a flat drags and squirms, `snapped` in physics.js drives nothing so pedalling scoots at a walk, a loose stem slows `quick`). Fixed
  stopped, with the action button, from the tool roll (`state.toolkit`: roll once, tubes, patches, quick links, spokes, plugs; sold at every
  workshop) or at any workshop's Repairs row for a few caps. Tubeless (`state.tubeless`, tied to the fitted rims and tyres): no pinch
  flats, sealant seals 85% of thorns for 60 km, plugs keep it tubeless, a tube by the trail ends it. Real setups (Finn, 2026-12-19: "make
  it so you gotta get sealant or find it. same with stems. be able to have a spare tube as well"): rims and tyres carry the catalogue's
  own `tubeless` (4 rims, 24 tyres; no 90s part); a ready pair needs a bottle of sealant and a pair of tubeless valves
  (`toolkit.sealant`, `toolkit.valves`), anything else is the split-tube setup (sealant only, the tube's own valve) that burps
  more. Set up at a workshop (3 or 2 caps) or free on the home workbench (`setUp` in breakdowns.js); a bottle tops it up there or by the
  trail from the bag with the tool roll (`topUp`). Sealant is sold at every workshop, valves at the co-op, bike shop and framebuilder; on
  every map 4 bottles, 3 valve pairs and 3 spare tubes lie by the trails (`SUPPLIES`, stashes `{ supply, n }` appended after the
  iced-out pieces, own dice; camp.js ignores them so campsites didn't move). When the setup goes, its valves come back to the roll. `riders.js`: seven riders (`ROSTER`) on
  rigs from `PRESETS` ride the paths (and since 2026-12-19 21 more, the crowd, made from lists in riders.js: 28 in all; past about 70 m
  each is one simple mesh in one draw call, `simpleRider` in main.js, and a whole bike and rider inside 60 m), choosing at junctions by the surfaces they like, keep right, swing round you, and say hello going by.
  Every 4 to 9 minutes one of them, out of sight, breaks down (needs a tube or patch, a quick link or a spare chain, a tyre for their wheel
  size or a patch to boot it, or a multitool) and waits 9 minutes, orange on the minimap within 300 m; helping pays caps and sometimes a beer
  or a part (`state.helped`, a challenge at three).
  Riders at the games (Finn, 2026-12-19: "other riders in the map riding around, like doing these basic activities? And you could
  like play with them in mini games"): every so often (2-7 min) a rider rides to one of the games they like (`does`: disc golf, mini golf,
  the range, kendama, coffee at the café; `VENUES` in riders.js, routed over the path graph), leans the bike, walks to the tee or mat and
  plays a while, hole to hole, then rides on. Green on the minimap. Within 6 m, Enter plays against them (`activities.playWith`): the rest
  of the round from their hole (their scores are par plus or minus by `skill`, `rivalHoles`), the biathlon against their time, or kendama
  against their moshikame; a coffee with them is a free coffee. Joined, they wait and walk with you hole to hole; a win pays 3-6 caps.
  Hanging out (Finn, 2026-12-19: "It's fun when you find someone in the woods ... just chill and smoke a cig with them, have a beer"):
  stopped, with a rider riding by within 15 m, Enter calls them over (`riders.hang`, `activities.hangWith`). They lean the bike and stand
  facing you. Share a smoke or a beer (a beer or smoke break; each rider's `has` says what they carry, and they hand you one if you have
  none) or just chat; they talk (`chat`, a line every 10 s) until you're done, then ride on. The first time with each rider on a map
  (`state.hung`) they mark a stash 60-700 m away as the waypoint. Not offered again by the same rider for 3 minutes.
  On foot (walk-around mode), a rider going by within 6 m shows on the panel and ✕/Space hangs out with no card (`hangOnFoot`): they
  stop in front of you and chat, handing you a smoke or a beer you're out of (it goes in the bag); walk 10 m off or get on and they ride on.
- With nothing to fix it with (Finn, 2026-12-29: "it just keeps appending this thing into the top message bar. So just have something more clear for that"), the button says it once: what you need, where it is sold, what the nearest shop asks. It goes on the list as "Get the broken front spoke fixed" with the star to that shop (`troubleMission` in main.js, `lacking` in breakdowns.js, `state.trouble.told`), and the button is free for other things until you have what it takes. NOT JUDGED.
- Room for everyone (Finn, 2026-12-25: "there's a lot of like riders in the game and their bikes just like overlapping into each other. Just make
  sure they have their space"). `elbows.js` knows how much ground a bike (standing or laid down) and a person take. Before, in half an hour with
  a party on The Big Ring pairs of them were inside one another for 35 minutes added up; now for about 12 seconds, nearly all of it brushing by as 21
  people leave the party at once, and about 2 seconds in half an hour by day (`node tools/elbows.mjs`, `-w` for who and where; `check.mjs` counts it).
  Parked: the bar's patio, fire pit, party and meets shared one list of bike spots and each filled it from the top; now a spot counts as taken by where
  bikes really are (`room` in hangouts.js), and every bike put anywhere goes to the nearest place clear of other bikes, people, trees and water
  (`parking` in riders.js; yours, the shops' and the people's by the trails are given to it by `riders.about` in main.js). Stopping at a game or to talk
  they roll off the trail first. Leaving, they ride over the grass to a point on the trail they can reach in a straight line, wait for a gap and
  join it (`a.to`), up to 40 m (`ROLLS`); it was a sideways slide, or a jump past 15 m. On foot they go round bikes and people (`stepTo`).
  Riding (`among`): both keep right when they meet, a slower one is passed on the clear side or followed, where trails cross whoever is there first
  goes first, bikes and people in the way are ridden round, and you are still given a wide berth. Group rides now ride on the right too (they were on
  the left, into everyone coming), and racers line up side by side (all five stood on one spot). Guesses not yet felt by Finn: 0.95 m to pass,
  3 m to follow, how long they wait. Not covered: the plow crews and friends' bikes online.
- Hangouts and the bar (Finn, 2026-12-20: "a little bar in the town, just small little third spaces that the NPCs chill in sometimes ... at
  nighttime ... a little dance party ... everyone leaves their bikes around and there's like lights ... people hanging out around a fire";
  "those little like chilling hubs can just work as like nodes that the little riders go between ... a few of them can just like be free
  roaming ... the sense of like all the riders are in this community"). Every map has a bar (`world.BAR`: The Sheepfold Tap, The Lucky Spoke,
  The Gap Tavern, The Kingpost, The Four Winds Tap), a clapboard building with a gable roof by town, found last of all (`findBar`, called at
  the very end of venues.js clear of every place to play, so nothing placed moved; on the Fells, where nothing near town is that level, on a
  levelled site). Its yard has picnic tables, a fire pit with log benches and string lights on four poles that glow after dusk. Hubs
  (`HUBS` in hangouts.js): the bar's patio (shut 2:00 to 11:00) and fire pit, every campsite's ring, the dominoes porches, and five fires and
  lean-tos in the woods per map (`WOODS`, own dice, looks only), each with stands and bike spots. The 21 crowd riders go hub to hub over
  the paths (`headFor`, `settle`, `leave` in riders.js), stay 4-10 minutes and pick the next by how much it wants people at this hour and how
  far it is; the seven named riders roam as before. Out of sight (150 m) a hub starts with its people already there. Bikes are leant or laid
  down; flames burn at a hub fire while anyone is there. Past 40 m a hub rider is two simple meshes (`simpleHub` in main.js).
  Party nights (`PARTY`, `partyOn`): with day and night on, at 14:00 a roll (two nights in three, `state.partyTonight`) says whether there is a
  party in the bar's yard from 21:00 to 1:30: everyone not near you comes (the party takes people from the other hubs too), 12 dance on the
  floor, bikes lie all round, the bulbs change colour on the beat, four coloured beams sweep from the far poles, a DJ table with speakers,
  and a little house beat made in sound.js (`party(vol)`, 116 a minute, heard from about 140 m; not heard by ear here). `?party` starts one.
  Stopped (or on foot) by the party, Enter opens its card (`hubMenu`; at other hubs you stand straight in with them, below): Dance at the party (on foot; knees on the beat, an arm
  up; walking off stops it, `activities.dance`), hang out with the nearest one (a smoke or beer, as with a rider called over; they stay
  at the hub after), or ride with two of them to the disc golf course, mini golf, the kendama bench or the range: they ride there, the place
  is tracked (an Errands mission, `outing`) and Enter by them there plays them as at any game. The bar and the woods' fires you've been near
  are on the maps (Hangouts in the key; 🍺, 🎶 on a party night, 🔥) with who's there now. Group-ride riders waiting at the co-op used to be
  sent off at once (they were `joined`, which main.js ends when no game is on); they now wait.
- The weekend and the riders (Finn, 2026-12-21: "Add the Sunday swap meet. More to do with people. I love all of those"; `src/weekend.js`,
  `src/meetups.js`). The days go round Friday, Saturday, Sunday (`state.week`, rider save), one meet each: with day and night on, a crew dig 11:00 to
  18:00, the bike show 11:00 to 18:00, the swap meet 10:00 to 17:00; with it off, one every 14 minutes of riding, open 7. Announced once, a mission (The
  weekend) and a mark on the maps, and pinned up on the co-op's Shop tab under What's on. None on Starling Island or during the first-ride lessons.
  `?swap`, `?show` or `?dig` starts one for testing. The swap meet and show are hubs in the bar's yard (`kind: 'meet'`, `MEET.on` in hangouts.js) filled like a
  party. Swap meet: six riders with four parts each on a blanket (the first has a frame, one meet in four a grail), part for part, no caps: your duplicates are
  offered first, then spares; a swap must be worth 80% of theirs (`FAIR`, less for a mate), half as much again for the two kinds each seller is after; a
  free box, one thing a meet. Bike show: eight themes by turns (nineties, errand bike, matchy, one gear, drop bars, klunker, steel and leather, parts-bin), five
  riders' rigs and yours, three judges each with a taste: out of 10, four for the theme, the rest for upkeep, their taste and how far it is from
  the starting bike; 12, 6, 3, 1 caps, ribbons (`state.ribbons`), the winner on the garage wall. Crew dig: four riders at a trail job near town
  (`digSpot`), half the strokes with their McLeod, 3 caps more, then beers with them. Alleycat against other riders (the co-op's
  Shop tab, second row): three checkpoints within 700 m, about 2.4 km round by the paths, five riders really racing it at 4.7 to 6.8 W/kg and
  0.25 more each time you win (about 4 to 8 minutes); your place shows on the info line; first three paid 12, 6, 3; any line you like. Follow a local: on the card of anyone
  you meet, down their favourite trail (`favourite`, by what they like and what is near); they wait at the top, then set the pace; the first time
  with each pays 3 caps and sometimes a stash tip (`state.locals`, the map's save). Nothing of the world moved: no world.js or venues.js changes. Played through in a headless
  browser; not felt by Finn: the race's pace, the swap values, the marks.
- Seshing (Finn, 2026-12-21: "smoking and drinking with npc's should have them smoking and drinking as well, and option to pass and trade
  brews smokes spliffs etc. make chilling and seshing well developed ... offer spliff, offer cigarette, offer beer ... compete at can
  shooting ... Develop the players a little bit more"; `src/sesh.js` rules). Every rider has a profile
  (`profile`: the seven named ones written out, with where they're from, what they're into, their beer, smoke, weed, snack and coffee,
  what they turn down, how well they shoot and a keepsake part; what each likes is since 2026-12-28 in likes.js, last entry here) and carries a few of their own a
  restock (`stock`). Riders stood about (hangs, hubs, the woods' fires) hold their own can, cigarette, joint or snack in a hand of their
  own (peopleMesh.js) and lift it to the mouth (`sip`), smoke puffing off it
  (smoke.js). On foot with a rider (✕/Space), the sesh card: pass a joint (puff, puff, pass: they take two and hand it
  back), offer any beer, smoke, spliff or snack you have (a favourite pleases them more, some turn things down), ask for one of theirs
  (once you've met), swap, shoot cans (`MATCH_SHOTS` 8 each, they go first, their stones knock cans down at `hitChance`; most down wins),
  sit down with them, or ask about them. Riders also hand theirs round unasked, now and then (`handRound`). How well you know them
  (`state.mates[id]`, rider save; `bond`): Met, Friend at 6, Good friend at 14, Best mates at 28; a best mate gives you their keepsake
  part once. Friends ride over to your campfire of an evening (`campVisit` in main.js) and sit with you, bringing their own. The Book tab lists Riders you know. Riders off the bike are now stepped and drawn while you are
  on foot or in a game off the bike (they used to freeze). Played in a headless browser (hang, offer, pass, a whole can match); not felt.
  At the fires (Finn, 2026-12-21: "instead of sit down by the fire, just do hang out by the fire ... stand near where the other people are
  standing"; "camera control instead of it panning 360"; "maybe they just like offer you stuff when you're there ... going on rides ... talk to the
  people"): Enter by a hangout with people (not a party or a meet, which keep their cards) stands you in among them with no card (`joinHub` in
  main.js, `beside` in hangouts.js, `standSoon` in activities.js). Someone holds something out 3 to 5 s after you come (20 s if you were just
  there), then every 25 to 45 s; they talk among themselves between; ✕ takes it (`seshTick`). ✕ looking at anyone near talks to them
  (`talkWith`, `seshCard`): a card down the left, the view turned to them, with what they just said (`talk` in sesh.js), Keep talking, Go for a
  ride (`rideOptions` in main.js: their favourite trail, or a game with them and one more), Shoot cans, and Offer and Ask as cards of their own.
  Only who you're talking to or looking at turns to you (`eyeing`). A rider called over from the bike is the same, on foot. On a break, brewing
  and by the camp fire the view stays where you leave it (`lookRound`: either stick, J L I K, the mouse, a finger). Not felt by Finn: the pacing.
- People who move (Finn, 2026-12-22: interacting with people "is getting pretty good, like bike and off the bike. But making that just like really good with like solid animations and stuff"; `src/peopleMesh.js`).
  Everyone you meet was a stiff figure that turned on the spot; now each has knees, elbows, a neck and fingers in one skinned mesh (one draw call and its shadow, about 4 microseconds a frame to pose). They breathe, shift their weight, fold their
  arms, walk with a stride, turn head first, look at whoever is talking (you, when it is you) and talk with their hands. Things change hands by hand: a beer, a joint or a trade is held out, you reach (`handOver` in activities.js, in first person too) and it is taken; an offer is held out
  until you answer. Riders ride the last few metres to a fire, swing off and walk over, and walk right up to the bike to go; one riding by waves from the bars. Keepers, locals and people by the trail wave once as you come up; a broken-down rider crouches at the bike, then stands and waves you in.
  In a can match they really draw and shoot the slingshot. `toast` tells it who is speaking (`talked`), so a line must keep its "Name: ..." form. Hands are in the person's own space in metres (`want.hands`, [right, left]). Nothing placed moved.
  A full party measured the same as before headless (1,540 to 1,650 draw calls against 1,690 to 1,790; script within the noise). check.mjs rides one up, off, on and away and fails on a jump over 12 cm. Not measured on a real GPU, nor felt by Finn.
- People who sit (Finn, 2026-12-24: "NPCs should have picnics"; `want.sit` in `src/peopleMesh.js`, one way for everybody, joined from three the story's chapters had made). A word is the ground: 'cross', 'out' (legs out, leaning
  back on the hands), 'knees', 'side'; 'edge' is a wall, a roof or a dock, `y` its top, the feet hanging. `want.glide` is somebody carried along (a sled, a boat, skates): the legs stay still. A number, 0 to 1, is a seat `want.seat` high (0.45 m) with the feet at `want.feet` [up from y, ahead]. Whoever is first seen sitting is sitting already; anybody else
  goes down over about a second. Gestures, talking and reaching work sitting; `want.hands` are as low as they are. Whoever doesn't ask for it stands exactly as before (every bone the same number). Not seen by Finn in play.
- Favours (Finn, 2026-12-20: "Brainstorm more NPC quests"; he picked nine of ten, all but walking a newbie round; `src/quests.js`, `state.quests` per map):
  Enter at the bar's door (`barMenu` in main.js; on foot too) lists what's going, things to hand in first and the crowd in the yard last. The bartender
  (`BARKEEP`: Sal, Dottie, Hal, Mags, Lefty) sells a rumour for a beer (or 2 caps): the best stash not found or marked, a grail first, as a tip. A
  regular needs a real part (`wantedPart`, half the time one you have spare; pays 3 + 2 × its trade-in, left behind the bar) or a camera photo of a
  deer, goose, rabbit, squirrel, cat or Kai (`PHOTO`; photo.js calls `shot`). Lend a whole kept bike (`state.lent`, rider save): back in the garage
  after 4 km of your riding, with a gift. With day and night on: the sunset ride (12:00 to 17:24; two riders wait on the
  highest top you can reach by 18:00) and, on a party night from 15:00, the party run (ice and a six-pack from the corner store, or the DJ's speaker
  from the post office, picked up by stopping there, back before 21:00). The board's lost and found: a kendama or disc lies 1.6 m off a named trail
  300-1100 m away, the star within 40 m of it. Kai's hill climb: from the lowest point in the last 1.8 km of the way from the bar to the top with the
  most climb; Kai waits at the foot, Enter there counts down, he rides it (`riders.race`, power over gravity, rolling and air, `raceSpeed`) on
  `KAI_WKG` (8.6 W/kg first, +0.6 a win; about 20 km/h up 10% where the game's rider holds 22 seated), first within 15 m of the top wins. Bonk
  rescue: every 10-20 min of riding a crowd rider texts from a summit 350-1600 m off (followed at once); Enter by them gives a snack. Each one on is
  a Favours mission. `r.quest` and `r.race` keep the hubs, breakdowns and group rides off riders in a quest. Kai's pace and the timings not felt.
- Group rides (Finn, 2026-12-19, from the list of next adds: "Riders who invite you on a Sunday loop at a set time, with a coffee
  or beer stop"; `src/groupride.js` rules, riders.js `groupRoute`/`startGroup`): the Sunday coffee loop (9:00) and the evening beer ride
  (17:30) gather four of the crowd in the co-op's yard, bikes leant, for a game hour either side of the time; with day and night off one
  gathers every 12 minutes of riding and waits 2½ minutes (`state.groupIn`, `groupN`). Enter there joins. The route goes out about a
  kilometre by the paths the group likes and back another way where the paths allow (`groupRoute`: the way out costs four times coming
  back), about 3-4 km. They ride nose to tail 4 m apart at about 20 km/h, ease off when you drop back, wait when you're far behind, come
  with you when you're on the front; halfway they pull over (Enter by them: coffee brewed for everyone, or a beer, through `hangWith`),
  and go on after two minutes if you ride past. Back at the co-op it pays 4 caps (10 the first time, `state.groupRides`). Leave them 500 m
  for a minute and they ride on without you. On the Missions tab while it's on.
- Picnics (Finn, 2026-12-24: "NPCs should have picnics. Maybe even people playing the game should be able to be like having picnics in the game ... these two people are hanging out in the game instead of in real life, doing this thing that they would not do in real life"; "feel free to be hilarious").
  `src/picnic.js` is the blanket, the food and the hands that eat it; `src/picnics.js` is who has one. Every 2.5 to 4 minutes, dry, light and out of the snow, two riders are having one on the grass 90 to 160 m off beside a path that is no road, with room for two more: △ sits you down. Yours is a tile on the bag's Camp page,
  "Have a picnic", free, on near-level ground; while you sit there somebody rides over after nine seconds and somebody else after that, up to three. They talk in pairs (`WORDS`), never to explain anything. The bag has bread and cheese from any blanket. It is packed up when you do it, or are 230 m gone.
  One at a time of each, so at most two blankets (two meshes each) are out. Nothing is saved, nothing pays. Second Best Day Ever has its own, so these are not in it. Times, words and what is in the basket are Claude's; Finn hasn't seen them in play.
- What each person likes (Finn, 2026-12-28: "I like a few more cigarette brands, with npc's sometimes having preferences", then "more personality like that"). One place for it, `src/likes.js`:
  a line each for the 28 riders, the 85 locals and the six who walk the islands: a drink and a smoke (or none), a snack they'd cross the island for, one they always turn down, what they say to each,
  what they say the next time about what you gave them, and one small thing about them. It replaces the crowd's shared lists of beers, smokes, snacks and lines; `profile` (sesh.js) lays a rider's over the rest.
  - Giving: talk to a local or a walker with something in the bag, and for a minute the button gives them something (`folkOffer`, `giveCard`; loose weed isn't listed). Taken, it is in their hand and they
    have it, a sip or a bite at a time. Sat down after eleven they have something of their own, a drink or a smoke from late afternoon (`inHandAt`). Asked twice at one stop, they say the small thing.
  - Remembering: another day, or a mile and a half further on, they say so once; and once ever, after you brought them their favorite, they have one for you. `state.gifts` (the rider's), by a rider's or
    walker's id, or `map:id` for a local, whose ids are only unique on their island. It pays no caps.
  - Seen, then written: the Book tab says what somebody loves or never has only once you have seen it, or, for a rider, once you are friends.
  - A new brand is given to somebody by its id in likes.js. No line names a brand; makers named in one are the game’s own. check.mjs: everybody has a line, no two like the same three things or say the
    same thing. Every like and every line is Claude's, not judged by Finn. Not in the told stories, which have none of these people out; in Story mode's free stretches they are.
  - Cigarettes (Finn, 2026-12-29: "Maybe each island has a cigarette brand", "some people are like, oh, I only smoke cigs from Wrencham", then "The 7 brands are really good"): everybody who smokes a packet cigarette smokes one of
    the seven made-up ones. Eleven are fussy (`only`): they turn down any other tobacco and name the island theirs is from, which is `home` in SMOKES, by its shown name; the Book then says so.
- Asked along (Finn, 2026-12-29: "have some of the NPCs, like, if you talk to them, be like, I'm going to go play paintball, or I'm going to go play, like, horse paintball ... come with, and then it'll mark it on the mini-map,
  just so people can, like, discover stuff through the people who go around in the game"). `src/comealong.js`: 21 kinds of thing (`KINDS`), the places taken from what each game already knows of itself, so a new island needs nothing.
  - Talk to a rider off the bike, a walker, or a local you know, and now and then that is what they say. A rider's card gets "Go with" at the top; for the others the button is "go with" for 45 seconds. Doing nothing is a no.
    The first is a minute and a half into play at the soonest, then five minutes at least between, and half the chats that could be one are only chats. Nobody asks twice in 25 minutes.
  - What they pick: something of theirs (`does`, `into`, the acts of their day, `OWN` for the thirteen on every island), then what you have never done, then what is near: 1,500 m on a bike, 420 m on foot. Outdoor games only by day,
    swimming only in the warm months, no boats on ice. The spot and the way there are found before they ask, so nobody asks to a place they can't get to.
  - A rider asks to nothing more than 2,000 m off by the trails (2026-12-29: on Tallstem and Paradise Valley 1,000 m as the crow flies can be 3,600 m round, over 10 minutes), and after 7 minutes with nobody by to see they are there.
  - They really go: a rider rides (`rounds.send`), the rest walk (`routines.trip`, a last stop with no hour), and you can go with them. If you are quicker, and they are 90 m or more from you, they are there as you come up. At disc golf, mini golf,
    kendama and the range they play and the button plays them, as ever; at paintball whoever asked is in the match; elsewhere the place's own sign or person starts it. They stay about three minutes.
  - Horse paintball (2026-12-29, horsering.js): where the island has the match, that is the horse field they mean. Come up to it on your own and whoever asked is one of the four on a horse (`ring.expect`, from 320 m off, if they are
    90 m or more from you) and nowhere else on the island (`elsewhere`, `back`), and is the one who calls out to you. Ride there beside them and they stand by the spare horse and watch: they can't get up on one in front of you. Not once
    it is dark, when nobody plays. On Fat Tire Island (`fattire`) no rider asks, since the field's trails join up with none of the others.
  - One at a time, one ringed picture on the map (`big`), gone as you arrive, or after 15 minutes. It doesn't touch the star or the waypoint. `state.along.been` (the rider's) is where you have been that way. It pays nothing.
  - Story mode: walkers and locals only, while the island is yours, never in the first evening (`dusk`), and only `story: 1` kinds: fishing, a view, a walk, a light room, a sight. Not in the told stories.
  - Every line, distance and time is Claude's; not felt by Finn. check.mjs has five people on foot and four riders on each island ask, go, be met and go home.
