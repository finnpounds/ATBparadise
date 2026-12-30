# Disc golf, mini golf and dominoes

How discs fly and land, throwing, the mini golf ball and courses, the dominoes table.

- Dominoes (Finn, 2026-12-17: "you play dominoes, like based on the domino simulator that I made"): a table outside the café
  (the town's second building, on every map), against Dot, a café regular. Rules and bot are Finn's BoneSim
  (github.com/finnpounds/BoneSim): double-six, 7 each, highest double leads, draw until you can play, first out or whoever
  closes the line wins, a blocked game goes to fewer pips. Changes: a deal with no doubles is redealt, and Dot does not see
  your hand (her playouts deal the unseen tiles at random). A win pays 5 caps the first time, 2 after.
- **Dominoes for good** (Finn, 2026-12-28: "You got to be able to play dominoes after that light is fixed on little Ringham"). `bones.js`: the table by the sixth lamp stands there in every free stretch, whatever Dot and Walt are doing elsewhere, and "play dominoes" is on the button. It is Explore's own game (`dominoTable.js`), its caps and its count too; △ gets up. Dot's signs come first at that table while she has something to say about them. Nothing waits for a game. The first evening it is on the list and both sit there (Finn, 2026-12-29: "I played dominoes with dot and walt (they weren't at the table) and the game isn't completing the mission after a game"): one finished game, won, lost or drawn, crosses it off (`played` in bones.js). Walt is on the quay instead only while a rod of his is out. On later days they come when you sit. NOT JUDGED.
- Walls and rails have a top (2026-12-25; found playing Murph's round on Homespoke, not said by Finn). A stone wall, a split rail or a fence stopped a disc or a slingshot's
  stone at any height, up to 6 m, so from behind the rail by hole 3 nothing you threw got away. `floors.js` now gives each its height (`low`, 0.95 m for stone, 1.15 for
  rails) and `blocked()` lets anything higher over. Bikes, walkers and cameras ask with 0 or Infinity and are stopped as before. On every map.
- Disc golf (Finn, 2026-12-17: "Hone in the disc golf game. Take inspiration from Disc Golf Valley"; genre mechanics only, our own
  look). throws.js flies a disc on speed / glide / turn / fade with a bank angle (hyzer positive; turn rolls it anhyzer while fast,
  fade rolls it hyzer as it slows or comes down; airspeed, so wind changes both) and a skid on landing. Drag slows a disc by a
  third or more, so each one's flat full throw has its flight chart's shape (2026-12-18, "refine disc golf more": `AIR` in
  throws.js was fitted to it, check.mjs checks it): an S for the Freckle, a hook for the Icebreaker, a little finish left for a
  Nuthatch; changing disc says the shape in words. Each disc has its own colour and a stamp that shows the spin; each new hole
  opens with a flyover from the basket back to the tee, with its length and par (any input skips).
  The aiming view (Finn, 2026-12-18: "a closer third person with a target, not ... the flight prediction line. make that a toggle")
  is close over the shoulder with a gold crosshair fixed in the middle of the screen: every aiming view looks the way the disc leaves
  the hand (`aimLook`), so aiming up or down moves the view and the crosshair is the throw's direction (Finn, 2026-12-20: it used to
  jump to where the throw would land, which felt weird); the
  settings' "Disc golf flight line" box (`state.settings.discLine`, off by default) brings back the far view with the line and ring. A throw: aim, aim up/down (W S, stick,
  d-pad), release angle (Q E, L1 R1), backhand/forehand (R, Square), then the throw as in Disc Golf Valley (Finn, 2026-12-17):
  pull back (right stick down, or drag the mouse down) for power, tip it sideways to curve that way (adds up to 34° of hyzer or
  anhyzer), flick back to throw; easing the stick back, or dragging back to the start, puts it away. Space or Cross held still
  draws power, straight. A small random scatter grows with power. How hard you pull is the ring on the sign in the upper right ("The bag", below); the throw pad
  that drew it bottom left is gone ("One throw speed", below). A gold ring marks the landing and a faint ring the 10 m circle. With the line on, a gold line shows the flight in
  still air; for throws within 40 m a gold mark on that ring marks the power that reaches the chains. Within 20 m it is a putt
  (Finn asked for a putting view), with a view, a pull and a sign of its own ("Putting", below). Each hole's wind is the map's wind at its tee
  when the hole starts (wind.js, sheltered by the trees round the tee), held for the hole.
  Lining up round trees (Finn, 2026-12-21: "you should be able to take steps like side to side a little bit ... a few dashed lines for where the
  disk is going to go just out of the hand, not the full path ... Forehand and backhand ... should come from the different hands"). D-pad left/right (Z X; Step on
  touch) steps up to 1.5 m either side of the lie, square to the line to the basket (`sidestep`, `ASIDE`), the crosshair staying on what it was on
  (`keepAim`); the d-pad's left and right no longer aim. A backhand leaves the hand 45 cm to your left, a forehand 45 cm to your right and lower (`release` in throws.js; a putt
  from the middle), drawn with the right hand (the left if the right holds a drink), and the camera changes shoulder with it. The close view shows dashes for
  the first 10 m (two fifths of a putt), red with a dot on the trunk if it hits one, and the pad says how far out. The crosshair is now on the disc's own
  line as far off as the basket (it was up to a metre beside it), and a disc has its own width (`DISC_R`): it used to be given a
  bike's 0.55 m either side, so it hit trees it had cleared. Stones and BBs still are, since the shooting stands were placed with that. Seen headless; not felt by Finn.
  `basket()` catches, spits out (fast and off-centre; nothing goes through, "Putting" below) and knocks back off band, cage or pole. The scorecard, on paper,
  shows at the end of a round (after each hole too with friends; screens.md, "Words in a hobby"); `state.discHoles` keeps each hole's best.
  It goes however the game is left (`hideCard`, from `getOn` and `getOff`); a round's last card stays seven seconds. Left in the pause after the last hole, disc or mini golf, the round counts (Finn, 2026-12-22: scores "don't vanish after you finish").
- Discs that bounce, slide and roll (Finn, 2026-12-23: "the disk should like bounce, and you know, sometimes like struggle to come to a stop on steep things. Not too crazy though"; `touch` and `along` in throws.js). Where older entries say a disc stops or skids where it lands, this
  wins. It bounces off the slope it lands on, lower each time, skips towards its low side, then skids; a slope pulls it on. Landed well tipped over on ground falling away, about one in three stands up and rolls, curving. It always stops: the ground holds it harder the longer it is down (`TIRED`, `SPENT`). On every hole of every
  map, thrown at the basket: it runs on 13 to 20 ft (it was 0 to 10), nine in ten under 36 ft, the farthest 195 ft down Paradise Valley's rock; still in 6.4 s at most; next to no more end in the water. Best play still makes every par. No dice, and the game steps a disc by a fixed `TICK` whatever the frame rate, or a teleport throw and a
  friend's screen would stop somewhere else: anything new here must keep to both. `GROUND` is each surface's grip and spring. The aim's line and shape are of the flight, up to where it lands. Not felt by Finn.
  A disc that is down and still going 6 s after its time (12 s, or `last`) stops where it is (2026-12-29): between the walls of a gully on Tallstem one bounced for good, and a teleport throw never ended.
- Mini golf (Finn, 2026-12-18: "take a look at the tiki minigolf folder on my computer and build mini golf into the game"): nine
  original holes on felt lanes with timber rails, side by side on a plot near town on every map (`MINIGOLF` in venues.js), par 24.
  From Tiki Golf (Finn's rebuild of a GameCube minigame, `Code Projects/Games/TikiGolf`) only the mechanics and ball numbers were
  taken: constant rolling drag, 0.76 of the slope's pull, 0.9 kept off a rail, bumpers kicking 1.25x, a wide cup that takes any ball, the swing meter,
  water a stroke, picked up at par + 3. None of its ripped art, sound, names or holes: they are another company's and must not go in
  this public repo. A hole in one pays 3 caps, under par 1; bests are in `state.golf[course id]` (the Fells' start from the older
  `state.golfHoles`, `golfBest`).
  Played as the original is (Finn, 2026-12-22: "exactly the controls and functionality of the actual Madagascar Tiki Mini Golf game ...
  even L2 to center yourself to the line of the camera ... but then still zoomed out to show the character"; "having it show the line is
  probably not ideal", so the shot guide is gone): the stick, A D or the d-pad (1° steps; L1 or Q fine) turn a green arrow at the ball while
  the view stays put; the right stick, J L I K or a drag move the view (R1 with the stick, U O or the wheel zoom); L2, R3 or C swings it in
  behind the arrow, as it does by itself at each new lie. ✕ starts the swing, a meter on the left that fills and falls (1.0 s each way since 2026-12-24,
  Finn: "minigolf shot thing should go up and down faster"; the original's is 1.55 s; 1.0 is a guess he has not felt yet, `METER_SWEEP`)
  with its number under it and a notch at the last power; ✕ again hits; ◯/Esc puts the club down (no stroke), and otherwise gives up the
  round on a second press. △/2 previews the hole. The prompts along the bottom say only what works now (`golfHelp`). A putt strays a little:
  2% in strength, and in line by up to 0.75° over half power, 1.5° over three quarters, 3° over nine tenths (`STRAY`; the original strays too,
  but these amounts are a guess). Right on the stick turns the aim right (it went left until then).
  A ball rests wherever the felt's drag beats the slope's pull (Finn, 2026-12-22: "froze near the hole on hoodoo putt"; it used to lock the
  next shot for up to 30 s). Not felt by Finn.
  The ball is Tiki Golf's now (Finn, 2026-12-23: "try to match the ball physics in mini golf more to like Tiki mini golf. Right now the greens feel a little bit slow"): every speed, drag and
  pull is its own number times one scale, our ball over its ball (`TIKI` in minigolf.js, about a third), so a shot takes as long as it does there. Before and after: a full hit 4.6 to 5.9 m/s, 17 to 30 m of flat roll, 7.4 to 10 s;
  slopes pull 7.0 to 6.0; a tyre kicks at least 1.3, now 2.6; a landing bounces 0.35, now 0.45; it slows in the air as on the felt; the cup is 10 cm in radius (6) and takes it at any speed (it lipped out over 1.55 m/s). Tune one by changing Tiki's number, not
  ours. Pars were set again with golfpar.mjs. Water behind a kicker starts at its lip: a ball could stop on the strip between and never get off it. Not felt by Finn.
  Harder shot, slower greens (Finn, the same night, with the above live: "I think the solution is harder shot and slower greens"): where the entry above differs, this wins. Two numbers are no longer Tiki's: a full hit is 1.2 of its speed (7.1 m/s, 16 mph) and the felt drags 1.8 times as
  hard (1.06 m/s²; in the air as before), so flat out it rolls 24 m in 6.7 s where it rolled 30 in 10. Slopes, tyres, bounce and cup are as they were; a ball now rests on slopes up to about 18%. Pars set again, all holes finishable by golfpar.mjs. Not felt by Finn.
  A course for every place (Finn, 2026-12-21: "some variety of courses from place to place ... holes that are a little bigger or
  something. Cool little features, this and that"): the nine holes above stay on the Fells; every other map has its own course on the
  same plot near town (`GOLF_COURSES`, 6 to 9 holes, felt and rails in its own colours, lava for water on Volcano Isle), and Four Winds
  four more of five holes, one a country: Alm Minigolf by Grünsee, Hoodoo Putt in the Slickrock, Momiji Garden Golf, Point Hollis Putt.
  Bigger holes: greens up to 5 m wide, switchback lanes that climb, a spiral up a tower, The Grand Tour (par 5). Features: the clock
  tower's door, windmills, lifts that carry the ball (gondola, chair, ferry), a loop, jumps over water, conveyor belts, things that walk
  across, gates, banked bends, bowls. A new hole goes in golfcourses.js; run golfpar.mjs on it. The course must be no larger than the
  `CLASSIC` plot, which every map's plot was searched with. The small courses are laid by `venues.layGolf(golfKeep())`, called by
  main.js and check.mjs last of all (after the railway, the motels and the clubs), at stored places (`at`), so nothing placed moved (hashed on all twelve maps);
  only ferns and bushes on a plot are taken out. After a Four Winds rebuild run golfspots.mjs again. The camera lifts over a raised lane
  between it and the ball. check.mjs plays the map's own courses. Bikes still ride through the decks. Not felt by Finn: how hard the
  holes are for a person is a guess from a shaky computer player.
- Mini golf courses are mown (Finn, 2026-12-23: "Make sure the tall grass doesn't get drawn where the mini golf courses are"): `onGolf(x, z, m)` in venues.js says what is on any course. No meadow grass within 3 m of one, no wildflowers within 1.5. Anything else drawn growing should ask it. Nothing placed moved.
- Courses drawn by hand (Finn, 2026-12-28, of Story mode's islands: "like are disc courses thought about? there are so many hobbies and that could add real richness to the game"). They were not: but for High Flange's nine, every course came
  from one search (`layCourse` in venues.js), six holes of 45 to 85 m zigzagging over an open field, and of the 30 by the towns one had a tree within 8 m of its line. Now one course on each of the story's six islands is drawn a hole at a time in `discholes.js` (`DRAWN`):
  Six to the Pond (Little Ringham), Once Round the Lake (Wrenchberg), The Sundown Six (Homespoke), The Rim Nine (High Flange, its nine tees and baskets where they were), Lakeview Links (Old Chainstay) and The Punchbowl (The Big Ring, in Redrock; `at` says which of the map's courses it takes the place of).
  The rule for one: it goes from somewhere people are to somewhere people are; each hole asks for one thing and can be thrown more than one way; the ground it is on gives it its look; and no two on a course are alike. A hole has a name, a line its flyover says, `ways` (the lines kept open), `woods` (planted to make
  the bend) and `things` in the way (hay, boats, rocks, walls, hoodoos, an oak).
  - `layDiscs` runs last of all, after the hobby towns, with no dice. The search still runs first and everything is still placed clear of its holes, so nothing placed moved; then the new holes go into the same list (`HOLES` is it too). So whatever is laid before it sees the old holes. A told story (`SECOND` and not Story mode) keeps the old course: Murph's round is walked on it.
  - A redrawn course has a card of its own (`scoresOf`, under `Name*`): its hole 1 is not the old hole 1. The old scores stay in the save, and `state.discHoles` still counts for awards, skills and Mo.
  - Trunks stop a disc up to 6 m; crowns do not. So a wood is a wall you can throw over, which is the risky way round every corner.
  - Looks are discMesh.js: a course is one draw call and its signs one more (it was a loose band and chains a basket), the sign shows the hole as it is thrown, the board by hole 1 the whole course, and an arrow at each basket points to the next tee.
  - Pars: 4 only where the steady computer player (yaw off by 3 degrees, power by 6%) needs over 3 or the hole is over 330 ft; that player takes 2.1 to 3.4 a hole. check.mjs plays each in par, wants more than one line off every par 3's tee, no tree on an open line and no long walk between holes.
  - Ground agreed with other threads: Wrenchberg's course stays west of x 5 (the ski town), High Flange's west of x 345. All names and words are Claude's. Not felt by Finn. The other courses on Old Chainstay and The Big Ring, and every other island's, are still the search's.
- A disc that finishes right, and three plastics (Finn, 2026-12-28, of the drawn review of the discs: "I love the briefing on the items. Continue just like cooking"). Every long disc finished left. The Late Bird (then called by its real name; 9 / 5 / -4 / 1, 15 caps,
  at the disc shops) goes 317 ft and lands 13 ft right. The disc shops also sell a disc you own again in another plastic (`PLASTICS` in gear.js): soft sits down where it lands, and beats in at 40, 110 and 220 throws (`SOFT`), turning more and
  fading less each time, so three of the same disc end up flying three ways; hard skips on; glow is lit up at night. The disc as you first had it never changes.
  How: each is a disc of its own, `buzzz~glow`, in `DISCS` but not enumerable, so nothing that lists or counts the discs sees it; a soft one becomes `buzzz~soft1` in the bag as it beats in (`threw`, counted in `state.gear.beat`), and takes its longest throw with it.
  `slick` multiplies the ground's grip in throws.js. Must not break: `Object.keys(DISCS)` stays the plain ones; mini golf and the teleport disc use none of this.
  Guesses: the prices, the throws to each step, the slick numbers, the Late Bird's flight numbers (from memory). Not felt by Finn.
- **Dyed discs** (the same day): Tilda at the disc town dyes a disc you own for 14 caps (`DYE`, `dyeDisc`, `inksOf` in gear.js; `state.gear.dyes`): four inks swirled out of a number of its own, so no two are alike. Looks only, it flies the same. Not felt by Finn.
- **The tour stamp** (the same day): a whole round finished while a weekend meet is on (`onNow` in weekend.js) stamps the disc in your hand with the year's color, one a year (`giveStamp`, `state.gear.stamps`). Looks only. Not tried in play.
- A basket is a basket (Finn, 2026-12-29: "Make it so disks can go in the baskets. You know, just even if you're not playing disc golf"). A disc thrown on foot, or in the field from beside the bike, flew straight through every basket: only the hole being played had one. Now any basket on the island catches
  (`src/baskets.js`, by the same `basket()` as in a round: chains, spit out, band, cage, pole), the town of Chains' gate too on foot. It says how far it was, and the disc lies in the tray until you take it out: on foot with the button, on the bike by riding past within 6 ft.
  You never run out: the one in the basket is one of a stack, as discs have always come back to your hand. A basket shows six, the oldest goes first, and they are gone when the game is loaded again. A 30 ft one counts for the putt in the tree, and any at all for Mo (`state.things.chains`), but none for a hole's score.
  A teleport disc takes you to the basket and nothing stays in it. In a round only the hole's own basket catches, as before.
- Mo's lesson (Finn, 2026-12-29: "Get a little disc golf tutorial going at the Mo thing" and "make the lessons a little bit better"), in Story mode on Little Ringham (`src/year/disclesson.js` the rules, `lenders.js` the saying, `MO.lesson` in words.js the words). The first time you play from hole 1's tee after talking to Mo,
  there are four throws with a line before each: look at the chains, pull all the way back, tip it as you pull, and a short one pulled into the gold. Each is met by doing it, or let go after a second try; the putt comes from 20, then 16, then 13 ft until it drops. No box comes up: `mode.taught` keeps the round's own words quiet. △ (2, or Disc) skips it and the round begins.
  Nothing counts until it is over: no throws, no score. Whoever had one in before there was a lesson gets it by talking to Mo again. Nothing but the four throws' order is kept (`noted('discTaught')`), and walking off begins it again next time. Mo's old line said to aim left of the basket: a backhand finishes left, so it says right now.
- The tree's three disc lessons (the same day): the teacher threw a pretend disc that stopped in the air at a third of the way. Now it is a real throw by throws.js, down the first fairway and round any tree, a forehand bends the other way, and the putt goes into the chains. The putt is taught 33 ft from the first basket and not at the tee.
  While you are on one, whoever teaches it says the one thing to change after a throw that didn't do it, with how far it went (`threwSay` in skills.js). The putt's words asked for the nose kept flat, which nothing here does; they say to pull into the gold.
  Not felt by Finn. Guesses: the words, how far off counts as off, how close the putt comes, two tries a throw.
- **Putting** (Finn, 2026-12-29: "I just threw straight through a basket in disc golf"; "the dual menu is not the worst thing ... like the top one, just with a more intuitive sort of read for putting, like all of it merged"; "The disk doesn't go where the target goes ... you can just shoot straight at the basket with it, and it just doesn't go when you're super close. So maybe some kind of like a putting view").
  Both were rules, not bad throws. The target showed the way the disc left the hand, so its drop and bend were still to come: pointed straight at the chains from 10 to 26 ft, most pulls fell short, hit the cage or sailed over. And `basket()` let anything over 36 mph through, which was half a pull or more.
  Now within `PUTT` (65 ft) of a basket the target is where the disc arrives (`sight` in `src/putting.js`: it finds the line and loft, with the lean and the wind counted in). How hard is yours: the right pull is in the same place from any distance (`MARK`), and about 0.34 to 1 of a pull goes in from 16 ft, 0.46 to 0.74 from 26, 0.58 to 0.64 from 65. Less drops short, more sails long.
  Chains stop every disc: caught, or spat out when it is fast and off the middle. A caught one is seen to hit them and slide into the tray (`dropIn`).
  The view is from your eyes, the disc held at the bottom of it; it comes nearer as you pull and leans as you tip. It comes up in a round, and in the field when you face a basket. No line and no dashes there. The target is white, gold on the chains, green while the pull is right.
  The sign has it all (`drawPutt` in discsign.js): the disc on a cord you pull down into the gold, beside it the basket from the side with this pull's flight, and a word (In, Short, Too hard, Not on the chains).
  Must not break: nothing in throws.js uses dice, and friends see the same putt since the solved line is what is sent. A putt points as far down as you like: nothing went below 11 degrees before, so a basket close by and downhill couldn't be pointed at at all. It starts at the height of the chains (`atChains`), in a round, in the field and in Mo's lesson; which way is yours. On a very steep hill the line to the middle of the chains meets the band, so there it starts lower (`startAt`). check.mjs putts at every basket from 6 to 64 ft.
  Guesses, not felt by Finn: `MARK`, the pace (`paceFor`), how wide the gold is, counting the wind in for you, how fast is too fast for the chains. Touch wasn't tried.
- On foot a tap of R2 threw a disc 85 ft at the least, so nobody could drop one in a basket. Facing a basket within 65 ft (17 degrees either side), a tap is now a putt that gets there and holding it throws harder; looked at to within a couple of feet, two thirds of what is left is made up. Away from a basket a tap is the lob it was. The help is for a toss as you walk by: a round has none.
- **The discs' own names** (Finn, 2026-12-29: "disc is still the buzzz, is that supposed to be different from the Buzz"; and before it, 2026-12-28, "all new names for all items"). It was meant to change: discs had been left on the list of what stays real (makers.md). All 16 have names of our own now, and so do the four who make them:
  Pie Tin, Crockery, Two Tone and Northerly (`by` and `mold` in gear.js; `name` is the two together). `mold` is what the sign, the bag and the stamp say. Each was named for the picture already on it, so the drawings stay: a bee is a Beeline, a ghost a Bedsheet.
  Must not break: the ids are the old ones (`buzzz`, `buzzz~soft1`), since saves, dyes, stamps and longest throws hang on them. The game says none of the real ones, and check.mjs looks. Flight numbers, prices and colors did not change.
  All the names are Claude's guesses. They were looked for in part of the PDGA's list of approved discs and on the web, and not found; that is no trademark search. Finn hasn't judged them.
- **One throw speed** (Finn, 2026-12-29: "in disc golf I like the new shot speed thing in the upper right, and the one of the lower left is redundant"). The throw pad in the lower left is gone everywhere, for putts and in Mo's lesson too. The sign had the same things on it: power is the ring, the power that reaches the chains is the gold mark on it (a putt has its own, "Putting"), and the tilt and the bend are the disc and its line.
  Words that said "the gold line" say "the gold mark". A mouse drag still draws its own line where you drag.
- **Choosing a disc** (Finn, 2026-12-29: "Better animations and menu interface for choosing disks and things like that"; "there's like some buttons that do nothing on the controller, and they could ... switch disk, and the disk could have a better little icon for how it flies and the power, etc. Be up in the corner of the screen"; "you should be able to ... switch discs from some kind of menu when you're in that ... it could just be R1, like holding R1 to swap the thing").
  The look down into your own bag that came of this is gone (Finn, 2026-12-29: "well-intentioned, but way too much"). **Picking a disc** is the wheel (docs/on-foot.md, "The wheel"). At a tee, R1 held (F on the keys): up to ten discs have a slot each, slowest first; with more, a slot for each kind and one for teleport, the d-pad (Q E, the mouse wheel) for which one (`slotsNow`). Either stick points. The corner shows the flight of the one you are on. `src/flick.js` is the row (pressed, held), `src/discModel.js` the discs, each with a picture of its own.
  The corner (`src/discsign.js`): the disc from the side, as you have it tipped, with the one before and after it; round it a ring that fills as you draw, with a gold tick where the power goes in; and its flight from above, worked out by throws.js itself (`flightOf`), sideways drawn 1.7 times too wide or a fade would not show. A few words say what it does for the hand you throw with (`plainly`).
  At a tee: left stick aims; right stick pulls and flicks, or ✕ or R2 held; R1 held the wheel, tapped the disc you had before; △ the next disc; □ the other hand; d-pad ◀ ▶ a step, ▲ ▼ tilt; L2 a closer look; L1 the hole from above again; ◯ away.
  Must not break: the teleport disc is the last in the row (`discRow`) and a tap on foot still switches to it; Mo's lesson keeps the wheel shut; the row and the words are checked in check.mjs ("Choosing a disc").
  Guesses, not felt by Finn: how fast it flicks (0.3 s, then 0.085 s), the pictures, the words, the order. Played headless with a fake pad, with 6 discs and with 16.
