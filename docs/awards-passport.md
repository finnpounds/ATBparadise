# Awards, passport, legends, day book, pay

What keeps count of what you do, and what it pays.

- **The passport leads Explore** (Finn, 2026-12-28: "maybe the passport style thing could be good"; archipelago.md, "Explore, open"). It and the Skill tree are the first rows of the Book, on the pause menu (menus.md). Each page has a line on the island and "Go to", which takes you there from anywhere; pages turn with L1 and R1 and are in the order of `BEST` (isles.js). Little Ringham's page has a second stamp, its own, for eight different things done there, like the other islands' (its page pays when full, so a book filled before has one more to get). Not judged by Finn.
- Daily awards and trophies (Finn, 2026-12-21: "the Matt Clifford Award, where you don't drink or smoke for a whole day ... if you do every
  activity that's possible in the game in a day ... true best day ever ... steps for that. Also ... trophies for all the activities"; `src/awards.js`).
  A day is from waking to sleeping (a camp, the hammock, your own bed: `slept()` from camp.js) or two hours of play with no sleep, with day
  and night on or off. `ACTS` lists 21 things (sprint, five tricks, a disc golf hole, a mini golf hole, a can down, the biathlon, a kendama
  catch, a fish, dominoes, hanging out, a coffee, naming a bird, a photo, a find, an errand, a cat, 200 m afloat, a lift, a glide, a trail
  job, making camp); lifts, gliders and trail jobs drop out where the map has none left. Steps: Good day 4 (3 caps), Great day 8 (6), Best
  day ever 12 (12), True Best Day Ever every one (50, 💎). The Matt Clifford Award: no beer, cigarette, spliff or joint all day (read off a
  rise in buzz, steady, high or lungs), at least 20 min and 3 km, paid at bedtime, 8 caps. Daily extras: Big day out (15 km), Social
  butterfly (three riders), Leave no trace (five litter), Crazy cat lady (three cats). Trophies: bronze, silver, gold for each thing by
  all-time count, the four steps and Clifford days (70); a save from before starts its case from what it already shows (tricks, fish,
  photos, finds, nights...). Most things are read off the save as it changes (`SIGNALS`); the games with no counter call `did(id, n,
  detail)`. A new activity: an entry in `ACTS` and a `did()` or a `SIGNALS` reader. Today's sheet and the case are on the Book tab, today's
  count on the pause menu. Not felt by Finn; the day's length and the steps' numbers are guesses.
- The legends (Finn, 2026-12-21: "a few special animals ... when you see the horse, you should know that horse has like aura ... take a photograph
  of the horse and ... it puts a secondary objective to ... take that photo back and like put it up in your house ... some kind of like bonus or a
  trophy"; big cats, very small cats, cool birds, a Highland cow, reindeer). Four Winds has Zephyr the stallion, Kaiser the ibex, Kumo the
  crane and the Colonel, a very big cat; Fat Tire Island has a white reindeer on its glacier (`want: 'snow'`); the rest are one to three an island. Each stays by its own spot near a trail (small cats in town), 420 m from the
  next, built within 220 m. A glow in the material's edge, a halo and motes (no lights, no shafts); about 14 to 24 draw calls and 3,000 to 11,000 triangles near
  one, shadows included. Hoofed ones run off a little from a fast bike, and each has a party piece (rears, bugles, fans). A toast says a glow is off to the NE
  within 170 m; in view within 75 m (small ones 32) it is seen: its card, a shimmer (`sound.aura`), and a Legends mission. A photograph with it at
  least `GOOD_FILL` of the frame high (the camera or photo mode; smaller is refused with a word) makes "Hang Zephyr's photo at home" a ◆ at the
  garage on whichever island; Enter there (first on Your shed's card), or ✕ on foot by the door, bench or couch, hangs every one waiting: 25 caps each, 250 more for all 28, a trophy
  each and four for how many. They hang in gold frames across the garage's front and on the wall inside (the parts screen at home). Book tab: Legends. The picture is
  a 320 px JPEG in the save, 10 to 12 kB each. Nothing placed moved. Seen headless; caps and distances not felt, the shimmer not heard, by Finn.
- The locals and the passport (Finn, 2026-12-21: "an exploration-focused story ... a structure that sends you kind of like around the map ...
  if the people there had quests ... pointed you to nice things to do in that area, or cool things that are hidden ... an old workshop up on
  a hill with this guy who sells crazy old parts, or this person has an awesome collection"; "I do like the passport idea"). Every island but
  Starling has four to six areas, each with a local by the trail (51 in all, 153 leads). Within 130 m you are told they're about; talk to them
  (Enter, or on foot) and they send you to three things one at a time, the next coming the moment one is done, no riding back: a sight, a shed, a fire,
  something to do (`act`, counted by awards.js), or something hidden (a gnome, a television in the woods: the star stands 34 m short, "you're
  close" at 22 m, found within 4). Then back to them for their stamp. Talking to one tracks them (the star follows the lead). A lead with `back` opens that
  shop's back room (`backRoom` in economy.js: six parts of its one kind a restock, on its Shop tab, only for someone sent). Twelve locals show a collection on a board, real parts, looks only.
  Pay: 2 caps a lead, 10 a stamp, 25 a page, 250 the book. Passport (in the Book, on the pause menu): a page an island, a stamp for each local,
  one for eight different things done on the island (`state.done`), and Starling's with the rail pass; 63 on 12 pages. `state.passport` is the rider's save; `state.areas` (not `state.locals`, which is whose trail you've followed), `backs`, `curios` the map's.
  Story: on Four Winds three of Hal's steps now ask for one, two and four stamps; every other island's story is its own page (`VISIT_STORY`: meet
  one, one stamp, two, all) instead of Hal's town story again. Story over, the objective line goes on to the nearest lead (`next`).
  Nothing placed moved (hashed on all twelve). A new map needs its areas in `LOCALS` and an `INK`; check.mjs plays every lead. Seen headless on three islands; not played by Finn: pay, wording and how far apart leads are are guesses.
- The day book, and day and night on by default (Finn, 2026-12-21: "I like a page for each day"; "definitely turn day and night on by
  default"). A day ends as in awards.js (asleep, or two hours of play with no sleep); its 'day' event carries the sheet and where you
  slept (`slept(place)` from camp.js), and main.js's `awardsNow` closes the page (`closePage`). After a sleep it opens by itself in the
  morning; otherwise the card says it is in the day book. Pause menu › Day book: today so far and every page before it (← →, S saves a
  PNG or opens a phone's share sheet, Esc; d-pad, □, ◯). A page: the map with the line ridden (up to three islands), numbers, a few
  sentences, who you hung out with, finds, awards, what was done, up to four photos numbered on the map. Photos are looked up in the
  album by id, so one deleted, or taken on another device, is left out; so is the chart of an island this browser has not kept (after 20 s
  on it). A day under 300 m with nothing done leaves no page. A new thing to do needs a word in daybook.js's `LABELS` (or its unit is used).
  The Fells and Fells Island pages carry the OpenStreetMap credit. Day and night: on in new saves, and turned on once in old ones
  (`settings.dayAsked`; they had it off only as the default), said in a toast; turned off again it stays off. The stock bike has no light,
  so on the starting island the first morning waits for a light (Starling Island, above; `clockOn` in isles.js).
  so on the starting island the clock holds at 16:30 until the rail pass (`LATE` in main.js; camping still brings the night).
- Quests pay five times as much (Finn, 2026-12-23: "make the quests give you way more caps"; `src/pay.js`): everything the mission book lists, so the story and its repairs, side quests, parcels, favours, trail work, dares, locals and the passport, tours, helping riders,
  the weekend, group rides, challenges, the first lessons and Dana's bench. Older entries here give what those paid before: times five. Any new one goes through `quest()` where its number is made, so what is shown is what is paid. Tricks, sprints, minigames, birds, photos, finds, litter,
  awards and legends pay as they did, and shop prices did not move. Five is Claude's pick; not felt by Finn.
