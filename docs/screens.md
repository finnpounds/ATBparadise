# HUD, maps and menus

Objective line, cards, subtitles, minimap and full map, mission book, pause menu, first ride, parts screen and bag, units.

- Objectives (Finn, 2026-12-20: "kind of hard to see what your objective is ... a little star on the map or a special symbol for your story
  objective, different symbols for the secondary objectives. Like make it not cluttered"): marks can have a `shape` (`drawShape` in
  minimap.js, shared with bigmap.js). A gold ★ is what you're on now (`followed()`: the tracked mission, else the story's step): it pulses,
  points from the minimap's rim when far, and the gold pin floats over it in the world. Other missions with a place are ◆ diamonds (gold
  for the story when you track something else, silver for the rest; on the minimap only within 140 m, `near`); stashes a bought map or a
  rider told you of are a ? in the stash's rarity colour. The pin and the objective line are kept up by `goalFrame` (main.js), which every way of
  getting about calls each frame: flying, boats, lifts and trains didn't, so the pin kept its size from take-off and filled the screen (Finn, 2026-12-22). A rider's stash tip is a mission of its own (`state.tips`, Tips group) and is
  tracked at once. The objective line sits top middle: ★, the goal, how far and which compass way, and an arrow
  turned to point at it from the camera's view (gone within 25 m).
- First ride (same batch): six lessons before the story (`LESSONS` in story.js: ride 100 m, stand 4 s, pump three times, hop twice, brake to a
  stop from 15 km/h, hop off and back on; 3 caps), on the objective line and the found card, counted by main.js (`learnEv`). Once per rider
  (`state.learn`, rider save); a rider with 300 m ridden when it came in skips them, and so does Skip on the pause menu.
- Pause menu (same batch): Esc or Options opens Paused (Resume, Map, Missions, Parts, Settings and controls, Stuck/Back to the bike, Skip the
  lessons), with the objective and a tally; the settings are its second card (Circle goes back to it). ↑ ↓ and Enter work on it too.
  The settings card is under headings (Riding, Controller, View and sound, Time and seasons, Parts and inventory, Map and save,
  Controls; it was one list of 25 settings five screens long); L1 and R1 jump between them. A new setting goes under its heading.
- Shop parts are tried on before buying (Finn, 2026-12-17): picking a part for sale or in the free bin (its row, or
  Cross) puts it on the bike on screen with its ride numbers; picking it again, or its Buy button, buys it. Changing
  tab or moving the highlight takes it off. Triangle tunes up the highlighted part, and says why when it can't.
- My parts opens with "Recently acquired" (Finn, 2026-12-17): the last eight parts found, bought or taken
  from a free bin, newest first, with how many km ago (`state.got`, written by `take()` in game.js).
- The minimap (ahead is up) has N E S W round its rim, turning with it; the full map (north up) has them
  on its edges. North is red.
- The parts screen has a Book tab: the build book (paid once per entry, not in free build), best scores off the bike,
  and the ride journal (each page load is one ride, last 20 kept).
- Inventory screens (Finn, 2026-12-22: "it looks a little ... out of place ... more kind of polished and video game-like with like really good
  control usability. Definitely have like a legend for Buttons"). The parts screen is one strip of tabs across the top, the list down the left, the bike's name over
  the bike, its numbers on the right and a legend across the whole foot; the bag on foot has the same look and legend. Dark glass, gold (`--gold`) for where you are,
  orange (`--orange`) for what is on the bike and the way out. The legend (`legend`, `caps` in pad.js; `showBar` in workshop.js) always keeps its order: what Cross does here
  first and bigger, then tabs, headings and the rest, Ride it last; what can't be done now is dimmed, not gone. It is worded for whatever was used last, controller, keys or
  fingers (`using`), and its entries can be clicked or tapped. Write its buttons with PlayStation names. Keys work the whole screen (`key` in workshop.js, sent from main.js):
  arrows or W A S D, Enter, Q E tabs, Z C headings, T, L, P, O, U, Esc. Resting on a part shows what it would do to the numbers, in green and red (`preview`). Cross
  picks a complete bike before it can buy one. Resting on a complete bike, a colour of housing or a part puts it on the stand by itself after a quarter of a second (`preview`,
  `previewOf`, `peek.rest`; Finn, 2026-12-22: "need like a preview option for the complete bikes ... as well as the parts"), after a move only, never for a list just opened or
  redrawn; it buys and fits nothing, Cross picks it, Cross again buys, and R3 goes straight to the part. Buttons stacked in a tile (Ride it out, Send it home) are chosen between with up and down once it is picked, and left and right go to the next tile (`stacked`; Finn, 2026-12-22). Tiles, headings and rows keep their old class names (`li.tile`, `li.head`, `item()`). Seen headless with a fake pad, keys, mouse and touch; not felt by Finn.
- A more even inventory (Finn, 2026-12-22: "I love having a ton of items, but scrolling through all of them is a little redundant ... a few trees of the inventory that are super deep and a few that are really shallow
  ... more balance and just intuitivity of navigating"). Where older entries name a Drivetrain, Wheels, Cockpit, Cargo, Paint, Fit, Frame, Kit or My parts tab, this wins. Tabs are Bike, Shop (at a shop), Garage (at home), Rider, Carried
  and Book. Bike is three steps: an area (`AREAS` in workshop.js: This bike, the shop's own aisles, Saved builds; L2 R2 or Z C), a board of the places there with what is on each and how many more of yours go on (+3), then
  one place (`openPlace`), where L2 R2 go from part to part and Circle or Esc is back (`up`), landing on the tile you came from. In a place a part is one tile whatever its colours, the ones that go on
  first, then "Yours, but not for this bike"; what you have not found is one row that opens (`unfoundRow`, or O). A tap on the bike opens that part's place. A new slot goes in `AREAS`. Garage, Rider and Book show a heading at a
  time (`PAGED`), so a new `head()` there is a new page. Trophies have a row a thing to do, not one a medal; the garage's spares to bin fold by area. Saved builds have pictures. The bag on foot is five pages (`BAG`, `bagPages` in activities.js: Gear, Food and smokes, Discs, Shooting, Camp; L1 R1 or Q E); it opens on Camp at night and sitting down.
  Discs and Shooting have subcategories (Finn, the same day: "inventory subcategories for disks and shooting"; L2 R2, Z C or a tap): putters, midranges, fairway and distance drivers; slingshots, BB guns, bows and blowguns, rifles, shotguns.
  They are `DISC_GROUPS` and `ARM_GROUPS` in gear.js, which the Carried tab and the disc shop's and shooting club's counters list by too; a new type of weapon must fall in one (check.mjs says so). Only groups you own something in show.
  Bike fit (saddle, bars, levers, tyre pressure; older entries' Fit tab) is an area of its own next to This bike, and a row at the top of This bike (Finn, 2026-12-23: "bike fit should be easier to find in the menu"); it was under Frames.
  Rims say their wheel size in the corners of their picture (Finn, 2026-12-23: "show their diameter, like 26, 650B, whatever"; `sizeMarks`): every size a rim is made in, or, on a bike, the size it is there (`pic`'s third argument, the frame).
  The longest parts list went from 31 screens to 4. The tree is Claude's design, not Finn's words. Seen headless with a fake pad and keys; not felt by Finn.
- What a job's button says (Finn, 2026-12-22: "tap x to fix" or "something more specific. x for each stroke has gotta go"): the hint names the job, "Tap ✕ to saw out the deadfall" (`workHelp` in activities.js: a repair's own `label`, a trail job's `verb`, else "fix it"), and no stroke counts are shown; the bar says how far along. So a new repair's `label` must start with a verb. The tapping itself is unchanged.
- The mission book (Finn, 2026-12-22: "a good way to keep track of missions ... a better mission UI like think like, you know, Red Dead Redemption"; how that works, none of its look or words): O, R3 on the map, or
  Missions on the pause menu. Five tabs: Story, People, Places, Challenges, Done. A mission has a page: who asked and their words, how far and which way, what it pays, how far along, the steps so far, and
  a pencil map of the ground between you and it. Cross or a click follows it (once more lets go), Square shows it on the full map. Following the story lets go of anything else. Done is read back off the save, so
  nothing new is kept. One thing at a time shows while riding, and Settings › View and sound › Objective line can fade it after 10 s or turn it off (a race's always shows). A new mission group needs a tab in `TABS`,
  a new challenge a line in `TELL` (check.mjs says so). The story's repairs come in through `orders` in main.js: a page with the whole island drawn, what is broken in pencil, what is mended inked in, and who
  moved where once you have seen them there. Pause, settings and the map's list wear the same dark glass and gold as the parts screen (`--gold`, `--orange`, `--dim`, `--cream` are on `:root`); the passport stays
  paper. Seen headless with a fake pad, keys and touch; not felt by Finn.
- The waypoint goes on (Finn, 2026-12-22: "when you complete a mission that you set a waypoint to, have the waypoint change to the next closest mission, or maybe just go away"; `carryOn` in jobs.js): a waypoint set to a mission
  keeps its name (`state.waypoint.for`) and follows it from step to step; the mission over, it goes to the nearest other one you can do now (`later` on a mission: not yet), a story repair to another repair first, or away if there is none.
  One put down by hand stays. A click on a mission's mark on the full map follows that mission. Story repairs carry `repair`, their order's id, since the one on the objective line is listed as `story`.
- Small cards at the top (Finn, 2026-12-22: "item found notifications are too big, have a way to adjust their size on screen"; then "mission notifications are still too big and stay on the screen too long. put them at the top"): one card
  (`#found`, `nextLine` in main.js) says finds, missions and what people tell you, all at one small size, at the very top in the objective line's place (a race's line stays, the card under it; on touch under the top row of buttons). It stays as long as it takes to
  read (`readTime`): 3 to 8 seconds, never more than was asked for, up to 10 for someone you are talking to or a logbook page; the mission book has a mission's words after. The toast, dare sign, trail sign and prompt move under it (`--cards`, where it ends).
  Settings › View and sound › Card size (`settings.cardSize`, 60 to 160%) scales it (`--card` in index.html), with a sample beside the slider. Headless only.
- Subtitles (Finn, 2026-12-23: "For dialogue, have it come up kind of like subtitles on the bottom of the screen. And then like mission added ... at the top ... it's hard to read the small text of what the people are actually saying. I just like want to be able to get that and
  then move on, but have it be smooth"; `src/subtitles.js`, the lanes in main.js). Where older entries say somebody's words are on a card, this wins. Speech is big along the bottom, with a name over it, two lines at a time, going on by itself (about 20 letters a second). The card at the top is
  only ever Mission added and its name, a find, a reward, a lesson, a page of the logbook. The two are up at once and wait only for their own kind. While there is more and you are by who you asked, or riding with nothing else to do, the action button goes on to the next piece (the
  words say "△ next"); the last piece never takes a press, so shops, lifts and menus are not held up. An answer you asked for cuts in, and what it cut short goes on after it from where it was. A person's words in a toast (`Name: “...”`, `Name does a thing. “...”`) become a subtitle by themselves, and are let go if somebody
  is already speaking. To have somebody say something: `speak`, `answer`, `mission` (they ask something of you) or a toast in that form; quoted words are speech, the rest goes on the card, `spoken: true` says all of it is. On the card you talk to people with, their line is a subtitle beside it. It stays over
  the prompt and the hotbar, hides with every screen (its time stops), and on a phone the speed goes away under it. Cutscenes' words are the same size. Settings › Subtitle size (`settings.saySize`). The pace, sizes and which button are Claude's. Seen headless; not felt by Finn.
- Bigger words (Finn, 2026-12-26: "make the text size a bit bigger for the dialogue. Maybe like the dialogue could just be more readable overall on the bottom of the screen"). One size for everything anybody says: `--words` in index.html, used by the subtitles, the older cutscenes
  (`#scene .say`), every told story and mended scene (`#second .say`, second/stage.js) and the film. 34 px on a 1440 by 820 window, 40 at most, 22 on a phone either way up (it was 28 and 24, and 16 to 18 on a phone). All of it now sits on the same dark backing, as wide as the words (`fitTo` in subtitles.js), in the same
  letters; the stories had only a shadow behind theirs, and a serif where the browser chose one. Subtitle size in Settings (`sayAt`) now works on all of them. A piece is 84 letters on a phone and 108 elsewhere. To change how big words are, change `--words` and nothing else. The sizes are Claude's.
- All imperial (Finn, 2026-12-22: "All units imperial"; and of parts sold in metric, "Keep the part sizes that are like that"; `src/units.js`): anything shown or said is in miles, feet, mph, pounds, ounces and °F, yards for shooting and
  archery. There is no metric option. Only what is shown changed: the riding, the maps, the saves and this document stay in metric, so put a number through `US.` as it is written out. Part sizes stay as sold (mm, a frame's cm, 700c), and so do a camera's mm and grams of weed.
  A goal with a number in it is a round imperial one, its test exactly that (`300 / US.FT`): a wheelie pays each 80 ft, a manual 50, a skid 30; the challenges are 100 ft, 300 ft, 35 mph, 12 miles, 1,300 ft. In dares.js write `25 * MPH`, `26 * FT`. An act counted in metres has `per` and
  `say` (awards.js). Spoken lines too. check.mjs reads every file in `src/` for metric words.
- Lifts on the map (Finn, 2026-12-22: "Put chairlifts on the map"): only their stations were marked, as loose icons among the boats and mailboxes. `drawLifts` (minimap.js) draws every lift's line on both maps as a ski map does, dark with a white edge and short bars across,
  over the fog, found or not. The full map has the icon and name at the bottom station and a dot at the middle and top; Lifts is a kind of its own in the key, which hides the lines too. A mark's `tag` is a short name drawn in place of its `label` (the card still says the label).
- Work orders on the maps (Finn, 2026-12-23: "work orders should have a special icon for them in the map"): a clipboard on both maps, in the Missions list and in the key as a kind of its own that can be hidden (`shape: 'order'`, `drawOrder` in minimap.js), not the other missions' diamond.
  The one you are on is a clipboard with the gold star on its paper, and pulses and points from the minimap's rim as the star does. A mission is a work order if it has `repair`. On the minimap the others show within 140 m, as diamonds do. Seen headless.
- A quieter minimap while you roll (Finn, 2026-12-25, "all. great calls" to "Little Ringham's is buried in icons. While you're rolling, it would show just the trails, your star and what's close"; `src/quiet.js`): from 4 mph the marks fade over 0.6 s to those within 45 m, going out by 60 m of the 140 m to the rim. All of them
  are back half a second after you drop under 2 mph, or once you walk the bike. Always there: whatever has `guide` (the star, your waypoint, a race's checkpoints) and `keep` (friends, the others in an alleycat). The land, trails, lift lines, lit routes, compass and wind are as they were. On foot, in the air, on
  the water, on lifts and trains, and on the full map, nothing changed. A stash you roll past still shows, as every scattered one is within 45 m of a trail (check.mjs); one deep in the woods now shows from the trail only when you stop. The speeds, distances and times are guesses. Seen headless; not felt by Finn.
