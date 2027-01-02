# Controls

Controller, keyboard, touch and phone; the action button; rumble and triggers; getting unstuck.

- Steering is left and right, not toward the camera. The camera follows the bike's path. The right stick back looks up into the sky (Finn, 2026-12-20: looking up at night "blocks the moon"): the chase
  camera drops and tips its gaze up to about 27 degrees, first person to about 45 (they stopped near level, and the moon is 24 degrees up). How hard it swings back behind the bike is the
  Camera follow setting (Finn, 2026-12-20: "a little strong. Maybe it should modulate with how fast you're going"; `FOLLOW` in main.js):
  Soft by default (2.4 a second at 29 km/h and over, 40% of that at a standstill), Loose (1.6, 35%), Firm (the old 3.5 at every speed).
- Controller (PlayStation): L2 front brake, R2 rear brake, L1/R1 rear derailleur (in the air a tailwhip and a barspin, since 2026-12-25; with the front wheel up they are gears, and Triangle is the barspin, since 2027-01-01), d-pad up/down
  front derailleur, Cross (full power) or left stick forward (as hard as it is pushed) pedal, Circle hop, Square stand, Triangle walk, left
  stick steer, back on it leans back (wheelie) or, when stopped, waddles the bike backwards (1 m/s),
  right stick camera, Options settings, touchpad map, Create parts. Xbox pads and the DualShock 4 use the same standard layout (Finn, 2026-12-20);
  an Xbox pad has no touchpad, so View tapped opens the parts and View held (0.4 s) the map (`readPad` in main.js), and the hints show its names (`src/pad.js`). Keyboard and controller both
  work at once; the settings screen (`src/settings.js`) lists both. There is no key help on screen (Finn, 2026-12-21: "get rid of the white text with the controls ... a little cleaner");
  the settings screen's Controls heading lists them. The HUD is hidden under the full map. Every screen works from the controller
  (2026-12-17): Options closes whatever is open, and the settings screen has Map, Parts and "Back to a path"
  buttons (the touchpad is not seen by every browser). Menus move with the d-pad or left stick, repeating
  when held; Circle closes. The parts list is a grid of picture tiles (Finn, 2026-12-18: "little boxes of the items... like
  Borderlands"), three across; headings, notes, lacing, sliders, supplies and jobs span the width. Pictures are drawn once
  per part by `src/thumbs.js` (frames side on, as the bike draws them) a few a frame, nearest the highlight first; a card
  under the grid gives the highlighted or hovered tile's whole name and notes. The d-pad moves round the grid, L1/R1 change
  tab, L2/R2 jump between a tab's subcategories (shown as a strip under the tabs; landing on the fitted part), left/right
  move along a row of choices (lacing) for Cross to pick, Triangle tunes up, Square plays the build, R3 looks closer (below; the next
  rig is Triangle there). Free build is a checkbox on the settings screen (and in the panel). The legend
  along the bottom says what each button does for the highlighted row (Inventory screens, below).
  The list glides to keep the highlight centred; held d-pad repeats quicken; the right stick scrolls the list smoothly and leaves the highlight where it is, and the next d-pad move starts from what shows (Finn, 2026-12-20: "one stick should just be to like clean scroll on the menus, and the other one should be to like move between items"; `glide` and `inView` in pad.js, also on the settings screen, the start card and the bag; the full map keeps the right stick for the missions, since its left stick is the cursor);
  the card shows the row's place (12 / 149); O or the Owned only box hides parts not found yet.
  Naming a rig still needs the keyboard; the This bike tab has a Save this build as a rig row that names it after the bike (`rigName` in workshop.js).
  The map: a cursor on the left stick, L1/R1 jump between places, Cross travels or sets a waypoint.
  The full map zooms (Finn, 2026-12-19), 1x to 8x: mouse wheel about the pointer, + and - about the bike, drag to pan, R2/L2 about
  the cursor on a controller (the view follows the cursor to its edges). A key down its side (Finn, 2026-12-19: "a lot of things are overlapping ... make like a
  lexicon or a key"; `KINDS` in bigmap.js, every mark has a `kind`) counts each kind and hides or shows it on a click
  (`state.settings.mapHide`; goals can't be hidden). Marks are placed most important first; one that would sit on another shrinks to a
  small dot until zoom parts them; names show for workshops from the start and for everything from 2.5x, never overlapping; the
  mark under the pointer or the controller's cursor always gets a card with its whole name. Beside the key, a Missions tab (Finn, 2026-12-19: "a menu where
  you can view missions and highlight them and get map waypoints"; `missions()` in main.js): the story's step, Pete, Mo's sprint,
  the buyers, broken-down riders and open challenges, grouped, with distances. Clicking one tracks it (`state.tracked`, per map):
  it becomes the waypoint, the map goes to it, and the goal line and gold pin follow it instead of the story; clicking it again lets
  go. The list scrolls (Finn, 2026-12-20: "scroll through missions"): the mouse wheel over it, ↑ ↓ (PageUp/PageDown by five) or the right stick move a highlight through it and Enter or Square tracks the highlighted one; on a controller, Square with nothing highlighted tracks the next mission with a place, and Triangle swaps Missions and Key. With the Key showing, the same keys and stick move a highlight through its kinds and Enter or Square hides or shows the one highlighted (`ksel`, `toggleKind` in bigmap.js). The story's next place has a gold map pin over it in the
  world (Finn, 2026-12-19: "a little map marker that you go towards"), drawn through fog, growing with distance, gone within 25 m (but in a story game a small one stays over the thing itself till you are at it: docs/story.md, "Little Ringham, polished"). A step says where its pin floats with `mark: [x, z, up]`; `up` lifts it, in meters, over something tall such as a bridge's board (`pin()` in longway.js).
- Controller layout review (Finn, 2026-12-20: "I like change number 4 ... make sip or drag L3 everywhere ... change 1 is good ... change 6 is
  good ... Change dab to foot down"). Triangle is the off-the-bike button: going (over 2.5 m/s) it is a foot down at once; stopped or slow a
  tap (under 0.25 s) is the action button (`doAction`, but never giving up a race, which stays on the d-pad) and held it walks the bike.
  D-pad left/right still do the action. Create tapped opens the parts and held 0.4 s the map on every pad (only Chrome reports the
  touchpad, which opens the map too). L3 is the sip or drag everywhere; on foot L1 starts a run (until you stop). Two settings: Easy
  pedalling (on unless turned off, since Finn's "Add the XX tap for just forward ride", 2026-12-20; `settings.easyPedal`: Cross tapped twice keeps the pedals turning until a brake is touched at all, or a walk; Finn, 2026-12-20: "it only gets disrupted if you like tap the brakes at all"; since 2026-12-21 also "pressing X again cancels it": a third press pedals while held, then lets go of the lock; and since 2026-12-22 landing a 180, or rolling fakie any other way, lets go of it too; and since 2026-12-21 it holds a pace, not full power (`cruisePedal` in physics.js; Finn: "Make the flat pace like nice and high ... faster than the group for sure ... like 25 miles an hour"): 40 km/h asked for on the flat, never more than the all-day legs (`POWER`, never the reserve), so the stock bike holds 38.6 on the road and 35.6 on dirt, 24 up 5% and 16 up 10% (`1 - 6 x grade`), rolling free downhill; the stick or Cross still push harder) and, off by default, Swap
  brake levers (`settings.swapBrakes`: front on R2). All in `readPad` in main.js and `ridehands.js`. The words on screen say "foot down", not "dab".
- One button, several things (Finn, 2026-12-21: the evening ride's zone "is too large ... I can't select going to the shops"; by a canoe or
  someone to talk to "I just want to get off my bike"). `offersHere()` in main.js lists everything the action button could do where the bike is,
  shops first; the prompt and the button both read it, so a new thing to do on the bike is one `add(...)` there (it used to be two long
  chains kept in step by hand, first match wins). One place you came to (`card`, `direct`: a shop, a tee, a lift, the train) opens as before,
  its card with Hop off added; more than one thing, or a person, a canoe, a glider launch, fishing, asks first. Hop off is second (last in a long list)
  and always on Triangle or 2 (`withHop`, `alt` in activities.js), so Triangle twice, however quick, is off the bike; H still does it in one. Lifts and
  a shopkeeper alone act at once. Someone riding by or a cat (`small`) is on the card but never makes a shop ask. Rolling (over 1.5 m/s) or
  racing, only the first counts. The group ride is joined within 6 m of its gathering (was 15), its stop within 6 m of any of them. On foot
  the corner store's door comes before whoever is standing by it. Checked headless with keys and a fake pad.
- Controls that forgive and tell (Finn, 2026-12-20: "possible intuitive control updates ... cutting edge ... from ergonomics and control
  intuitivity"; all in main.js, nothing in physics.js). Legs on the right stick (`settings.legStick`, off by default, Controller heading):
  rolling over 1.5 m/s or in the air, the right stick down is Square held, let up is Square let go, and a flick from down to up inside
  0.22 s is a Circle press, held while the stick stays up; left and right still swing the camera, whose tilt waits until stopped. It only
  feeds `stand`, `hop` and `hopHeld` in `ridehands.js`, so every move works from the stick or the buttons. A hop pressed in the last 0.12 s
  of a flight is kept and goes as the wheels touch down (`hopKept`; it used to be lost). With rumble on, a locked back wheel buzzes
  lightly and a sideways slide rumbles harder as it nears a washout (`b.slide` over its 0.45 s). Checked headless with a fake pad and
  drawing off (60 frames a second); not felt on a real controller.
- Stick sliders, the front tyre's limit, phone brake strips (Finn picked proposals 2, 3 and 7 of the control updates, 2026-12-21).
  Settings › Controller: Stick dead zone (`settings.stickDead`, 4 to 30%, 12% as it came) and Stick response (`settings.stickCurve`, the
  power of the curve, 1 linear to 2.4, 1.6 as it came), read by `curve` in `ridehands.js`; d-pad left and right move them. physics.js reports
  `b.frontEdge` (the front brake's force over the grip the front tyre has, 0 below 85% to 1 at all of it; nothing reads it there);
  main.js's `frontEdge` is that or the back wheel coming up (`b.nose`), and past 0.6 the front lever pulses: the adaptive trigger's buzz
  with Brake lever feel on, and a `trigger-rumble` on pads whose triggers have motors (Xbox pads in Chrome and Edge; a DualSense has
  none of that without Brake lever feel). On touch, riding has its own layout (`.ride` in touch.js; the nine-button grid is now only for
  the games off the bike): Front and Rear are strips, the finger's height the pull (8% at the bottom, all of it four fifths up;
  `touch.brakes()`), Pump held is Shift and slid up 26 px is Space as well (a hop), with Lean, Gear + and −, Walk and Act beside them.
  Checked headless: sliders and the pulse with a fake pad, the strips and the hop with made-up pointer events. Not felt on a real pad or phone.
- Brake levers you can feel (Finn, 2026-12-20: "make R2 and L2 have some kind of like resistance? Like they feel like brakes";
  `src/triggers.js`): the Brake lever feel setting (`settings.leverFeel`, off by default) drives the DualSense's adaptive triggers over
  WebHID, which only Chrome, Edge and Opera have; the box must be ticked with the mouse once so the browser can ask which controller
  (`ask()`), after which `start()` finds it on every load. Riding a bike with brakes, both triggers get resistance by zone (`LEVER`:
  free play, the bite, firmer to the end, never full strength); a locked back wheel buzzes its lever; in menus, games and on foot they go
  slack. Reports are sent only on a change, with only the trigger flags set (lights and rumble untouched), USB or Bluetooth (CRC-32).
  `window.triggers.feel = [ten strengths 0-8]` to try another feel. Written from the Linux driver's layout and the community's trigger
  notes and checked only against a fake device: nobody has felt it yet.
- Touch and phone play (2026-12-19, from the list of next adds: "On-screen controls, so people without a controller can try it";
  `src/touch.js`): shown from the first touch (or `?touch`), hidden by a real key. A thumb stick bottom left steers smoothly (`steer()`,
  read in main.js) and pedals pushed up; past a third of the way it also holds W A S D, so walking, aiming and menus work. Nine buttons
  bottom right (gears, Act = Enter, front and rear brake, Lean, Walk, Pump = Shift, Hop = Space) and six along the top (Map, Parts,
  Off bike, Bag, Unstick, Menu = Esc) are sent as those keys, so every screen that reads keys works unchanged. `body.touching` moves the
  minimap, HUD and prompt clear of them and hides the keyboard help. A controller hides them too (Finn, 2026-12-20: a DualShock on a phone or iPad): iOS and
  iPadOS Safari read a Bluetooth DualShock 4 or DualSense through the Gamepad API, so the first button press (`gamepadconnected`, or
  `touch.padUsed()` from `readPad`) puts the controller UI up, and on a touch screen `body.padTouch` keeps the keyboard help hidden.
  On touch the first-ride lessons and the action prompt name the on-screen buttons (`say(pad, touch)` in story.js; "Act: hop off"); most
  other hints still name keys. A phone on its side (under 480 px tall): the yellow
  card is narrower and higher. The buttons are hidden under the parts screen (Ride it closes it), the stick and grid under the map, and
  all of the top row but Menu under the pause card, and the stick and grid under the pause and settings cards too. On foot a finger dragged across the view looks round (and aims a slingshot): activities.js feeds it to the mouse look, and `body.touching` has `touch-action: none` (lists scroll all the same, being scrollers of their own); the on-foot and sitting hints name the on-screen buttons (a third entry in `CONTROLS`, `fingers()`; the grid on foot is Sit, Can, Use, Run, Hop). A start card's rows can be tapped or clicked (`tapped` in activities.js; on touch they say Tap, since there is no 2 or 3), the card is written only when its words change and lies over the found card; in a game off the bike the objective line is hidden on touch (`body.in-game`). The bag's tiles can be tapped or clicked too: once picks a tile, again uses it (`bagTap`), and Close, top right, shuts it (on a phone the bag lies over the Bag button). In a game off the bike the grid is that game's own buttons (`GAMES` in touch.js, `touch.layout(activities.game())` from main.js: disc golf Tilt ◀ ▶, Fore / back, Disc, Throw; mini golf Fine, Look, Guide, Behind, Hit; kendama Grip, Kenflip, Toss; the range Change, Fire; Sip and Drag, which are V and N; also dominoes, trail work, a break and camp; on foot Sip, Drag, Bite, Sit, Can, Use, Run, Hop, with the top row kept), the top row is only Menu, the games' hints name those buttons (`CONTROLS[kind][2]`) and go after twelve seconds, a disc's pull-back and mini golf's look-round follow their own finger (the other thumb may be on the stick), and a tap never locks the mouse. Headless touch only. The parts screen on a phone on its side (`max-height: 480px` in index.html): no rig row, the tabs in one row that scrolls sideways, smaller ride numbers, Play build beside Ride it.
- A phone held upright (Finn, 2026-12-25: "make it so you don't have to play landscape on the phone. vertical works a little better honestly"). Upright
  and sideways are both whole ways to play: the "Turn your phone sideways" screen is gone, and neither full screen (`src/screen.js`) nor the home-screen
  app (`manifest.webmanifest`) holds the screen one way. **The view** (`src/upright.js`): `camera.fov` is up and down, so upright you looked down a slot
  about 31° wide; `tallView(camera)` widens it by the camera's `zoom` whenever the screen is taller than wide (about 46° across and 80° up and down, riding, on a screen twice as tall as wide).
  `camera.fov` stays what the game set, so to turn an angle into pixels use `camera.getEffectiveFOV()`, never `camera.fov`. Looking through something
  (viewfinder, binoculars, a rifle's scope) sets `camera.frame`, its share of the screen's height, and is as strong as sideways. Any new camera that
  fills the screen wants `tallView` round it. **The layout** (`max-width: 600px` and `orientation: portrait`: the end of the styles in index.html, the end of touch.js's,
  one line in second/stage.js; `tallPhone()` for code): the little map top right with the objective, cards and a game's line beside it, prompts under
  it; the stick and buttons side by side along the bottom with words and hints over them; the hotbar the width of the screen; the missions and key
  under the big map; the bike over the parts list with its numbers as chips; a legend scrolls with its way out always in view. Anything new hung
  from the middle (`left: 50%`) needs `width: max-content` and a `max-width`, or it is half a phone wide. Checked in headless Chromium at 390 × 664 and
  390 × 780, touch and a made-up pad; sideways and on a desk every box is where it was. Guesses: how much wider the view is (`HOW`, `MOST`), and all of the feel. Not tried
  on a real iPhone. A home-screen app put there before this may need adding again to turn. Photo mode's hints on touch still name keys.
  Found on the way: a room of the second story opened from the world (chapter 12's) had the riding buttons lying over it on touch, both ways up; it hid and took away the world's buttons for its own (`touch.root` in second/props.js).
- A phone on its side with a controller (Finn, 2026-12-21: "just the phone with the DualShock 5, that's kind of fun. So make it,
  like, good to play full screen sideways"). The parts screen's backdrop is where you paused, blurred (`pausedStill` in main.js: the
  frame drawn once more and copied out small; at home it is still the garage), the panel a frosted pane and the tiles solid cards. Tile
  pictures are drawn by the game's own renderer in a corner of its canvas and copied out (`useRenderer` in thumbs.js): a second WebGL
  context is too many for an iPhone. Under 480 px tall and sideways (`max-height: 480px` and `orientation: landscape` in index.html)
  the parts list sits beside the bike with the tabs and button bar in one scrolling line each, the ride numbers are chips under the
  bike's name, and the pause card's buttons are in two columns. Full screen:
  `src/screen.js` (an iPhone's Safari can't, so Add to Home Screen, which keeps a save of its own). The menu froze on Finn's iPhone:
  `inView` in pad.js used to start a held d-pad's next move from the row in the middle whenever the highlight was half out of a small
  list, which it always is while the list is still gliding to the last move, so the highlight went back and forth; it now does that
  only after the right stick has scrolled the list. Not tried on a real iPhone from here.
  A controller that drops out (Finn, 2026-12-21, an iPad and a DualSense on USB-C: "disconnecting ... freezing"; `pickPad`
  in main.js): the pad used last is kept by its id; gone for a third of a second, every held button is let go (`padRelease`),
  the ride pauses and a note asks for a button press once it is back; hiding the page lets go too. Rumble is one effect at a
  time, 0.12 s apart at least (the slide and chatter asked for up to 14 a second), faint buzzes skipped on an iPad or iPhone,
  and given up for the visit after three refusals. Checked with a fake pad in headless Chromium, not on an iPad.
- **Shifts you can feel** (Finn, 2026-12-28: "a little controller haptic feedback when you shift could be nice. just a little"). A gear you change yourself is one short tick in the controller as the chain moves:
  0.38 for 35 ms on a shifter with clicks, 0.3 for 28 ms a cog on a friction lever (it was 0.22 for 24), and a little deeper for the front (`SHIFT_FELT`, riding.js, so in every story too). Clicked while coasting or stopped, it comes as the lever moves, with the lever's sound (sound.md), and not again when the chain goes over. The automatic is silent. The tick holds the controller only for its own length (`brief` in `createRumble`), not the usual 0.12 s, so a landing just after a shift is still felt; on an iPad or iPhone the usual gap stays.
  Goes with the Controller rumble setting. The strengths are guesses, not felt by Finn; tried with a made-up pad only.
- Stuck (in a pond, in the trees, under a bank): R, or Options › Back to a path, puts the bike on the
  nearest dry, clear path corner (`world.rescue`). A prompt offers it after 3 s in water or going nowhere.
- Carried by something (the bug audit, 2026-12-26): on a lift, a train, the metro, in a boat or a glider there is no bike under you to get off. △, Enter and d-pad down do nothing on a lift or a train (`doAction`), and H or the phone's "Off bike" (`stepOff`)
  does what that ride's own action button does, or nothing. Before, Enter on a moving train put you down beside the line with the train still carrying you, and H on a chair dropped you off it. A new thing that carries you needs a place in both lines.
- **Talking and the shop are two buttons** (Finn, 2026-12-26: "also the multiple buttons for "talk to hal" and "shop" would be nice"). Beside whoever is outside a workshop,
  on the bike or on foot, the action button really talks (`talkAtCounter` in main.js: a story's own person says their own line, anybody else says shopkeep.js `hello`), and what opens the parts
  or the bag anywhere else (Square, I, Bag on foot by touch) opens the shop. On the bike the second one is a yellow button in the prompt that can be tapped or clicked (`promptSays`). Before, "talk to Hal" opened
  the shop and nobody spoke. With something wrong with the bike the action button still goes straight to getting it sorted. A card with more than one thing on it has both as rows. Parcels are handed over either way.
  Meeting somebody in the repairs' story now happens as far off as this prompt does (`metAt` in repairs.js), not only within 4.5 m rolling. Not yet felt by Finn; tried by a bot with a controller only.

## The longboard's lean stick: slow, it is a rate of turn (2026-12-28)

longboard.md is full, so later entries on how the board's stick steers are here. The board itself is in [longboard.md](longboard.md).

Finn, 2026-12-28, a fourth time: "longboarding feels too twitchy, but the body mechanics are much better". He did not say when. He plays on a DualSense.

- **Found.** The lean stick asks for a sideways g. The same g is a far faster turn when you are slow, and a slide makes you slow in a second. Measured on
  the Cruiser: the stick eight tenths over was 22 degrees a second at 29 mph; held there through an R2 slide it was 129 a second as the wheels came back
  into line at 10 mph, then 90 to 117 for as long as it was held, winding tighter as the board slowed. Right over at 8 mph was 167 degrees a second, and a
  flick of 0.15 s turned you 25 degrees. So the same thumb did five times as much out of every slide, and at pushing speed.
- **Now** (`round` on each board in board.js): the stick never asks for a faster turn than `round`: 60 degrees a second on the downhill board (69 since 2026-12-31), 74 on the
  Cruiser, 137 on the park board (which is as it was, near enough). Under about 18 mph the stick is so a rate of turn, the same at 6, 10 and 15 mph;
  over it nothing has changed. And a slide never swings your way round faster than that either (`HOOK` 1), so a hook-up at 10 mph is 75 degrees a
  second at most. The same slide as above: 23 degrees a second before, never over 75 after. A flick at 8 mph turns you 11 degrees.
- **What it costs.** At 12 mph right over is 0.71 g on the Cruiser where it was 0.96, so the tightest turn at walking pace is about 11 ft across and a
  wet patch no longer lets go under the stick alone below about 18 mph. The tightest hairpin on Kingpin Pass wants 44 degrees a second.
- The computer rider is unchanged in time (2:16.1 and 2:08.3) and falls nowhere. `tools/boardcheck.mjs` holds the rate at three speeds and the 85 degree a
  second limit after a slide; its older lines for the stick were moved from 12 and 18 mph to 21 and 22, where the stick is still a g.
- **Guesses, unfelt:** `round` and `HOOK`, and whether this was the twitch he meant. Not touched: how fast the deck follows the stick (0.45 to 0.9 s to
  nine tenths), which at 40 mph is slow enough that a rider could over-correct and weave. If he says it is at speed, look there next.

## The longboard: calmer hook-ups, slides that keep more speed (2026-12-28)

Finn, having ridden the build from before the entry above went live: "the downhill topmount still handles a little twitchy and the hookups out of slides
should chill out a bit, they change your direction too much a little"; "the localhost copy feels pretty great honestly"; "you should keep more speed on
the roads on the board too, like the slides feel like they slow you down too much and the straightaways are often too long". Small touches, then.

- **Hook-ups**, downhill board from 30 mph, a slide held a second and let go; how far your direction turns from letting go until the wheels have gripped:
  - lean stick centred: 7 to 12 degrees (it was 11 to 16). A centred slide keeps 0.15 of its own turning, not 0.3 (`KEEP`), so R2 at 0.4 for a second
    with the stick centred turns your way 5 degrees where it was 10.
  - a small slide let go while steering with the nose (the bite): 24 to 31 degrees at no more than 60 a second (it was 50 to 58 at 107). The bite now
    takes your way `NOSE` 0.4 of the way round to the nose, not all of it, and is held to the same fastest turn as everything else.
  - a big slide with the lean held: 29 to 43 degrees (37 to 43 before the entry above, or it never stopped turning). That is the lean stick's own turn
    for those 0.8 s, not the hook-up. Lowering `HOOK` to 0.7 was tried: the wheels took twice as long to grip and it turned further. Left at 1.
  - **The frame the wheels grip in (later the same day, found by the board parts thread).** The limit above held only while the wheels slid. On the race
    wheels the frame they gripped in still threw your way round at 74 to 113 degrees a second (435 before this entry's changes), because all the
    wheels' force came back at once. The limit now holds for `SETTLE` 0.35 s after they grip. Letting go of a full R2 slide from 30 mph, the fastest
    swing is 55 to 60 degrees a second on race and freeride wheels alike (75 on the Cruiser, its own `round`); how far you turn is unchanged.
    `boardcheck.mjs` has a line. `SETTLE` is a guess; unfelt.
- **Speed kept.** What a slide takes off is cut by how far round the deck is: `SCRUB` 0.45 of the wheels' drag with the deck barely out, all of it from 75
  degrees. A second of slide from 30 mph: 20 degrees takes 5 mph (was 7), 34 takes 7 (was 10), 49 takes 9 (was 12), 72 takes 13 (was 14); square across
  is as it was. The computer rider reckons its slides at 0.7 of the wheels' slide grip, not 0.8, or it ran to within 5 inches of the white line.
- **The twitch on the downhill board at speed: nothing found.** At 25, 40 and 50 mph it and the Cruiser answer a step, a flick and a left-right of the
  stick within a tenth of each other; a full flick at 40 mph moves you 4 ft sideways and turns you 3 degrees. Slow, before the entry above, it was the
  livelier of the two (183 degrees a second at 8 mph), which may be what he felt. Nothing changed for it here.
- Not done: Kingpin Pass's straights (150 and 170 m, about 7 s each). The skate island is laid from the same list of stretches, so shortening them
  moves its land. Top speeds are unchanged: tucked 57 mph on 10%, 71 on 15%, 83 on 20%; stood up 33, 41, 48.
- All guesses, unfelt: `NOSE`, `SCRUB`, the new `KEEP`.

## The downhill board: a low ollie, and manuals steered at speed (2026-12-28)

Finn, 2026-12-28: "option to ollie and manual on longboard. think about tuna canyon road" (the road is the hobby towns thread's).

- **Ollie.** The downhill board had `pop` 0 ("no tail to pop"). It is now 0.2 m: a full pop lifts the wheels 8 inches for 0.40 s, at any speed
  (measured clean at 10, 40 and 55 mph). Right stick back then forward, or ○, as on the other boards. `tricks: false` on it: a flick or a scoop is
  still a plain ollie, because a kickflip takes 0.40 s and it is not up that long. 8 inches is a guess for a flat deck with no tail.
- **Manual.** It was already there on every board (L1 the tail, R1 the nose, `press` in `board.js`), and straight it held at any speed. But the
  feet's twist in a press (`PIVOT`, what makes a butter) was the same at every speed: with half the lean stick a manual turned you 121 degrees in
  2.5 s at 25 mph, and at 40 and 55 mph it threw you off (a hook). The twist is now whole under 16 mph and gone from 25 mph, on all three boards.
  At 40 mph on the downhill board, half the stick in a manual turns you 10 degrees in 2.5 s (23 rolling) and you stay on; at 55 mph the same.
  Butters at park speeds are as they were (the park board at 12 mph: 128 degrees in a nose press against 37 rolling).
- **Must not break:** `boardcheck.mjs`: the downhill ollie between 5 and 11 inches, flicked and still an ollie at 10, 40 and 55 mph; a steered
  manual at 40 mph stays on. The lines on butters and presses off edges.
- **Guesses, unfelt:** the height; where the twist fades (16 to 25 mph); that the rider's ollie on this board is drawn as the park board's (tail
  down, nose up), which a deck with no tail cannot quite do. Nothing counts or pays a manual on Kingpin Pass yet (on Dropout it is named past 12 ft).

## The longboard on island roads: joins, a glove down, low, bluntslides (2026-12-29)

Finn, 2026-12-29, after skating High Flange: "longboarding still feels a little twitchy, it's hard to hit corners well. maybe make a button so you can
put a glove down in a slide. like a button to tuck, a button to get low, and a button to put a glove down. so you can be in a tuck, and then press a
button to put a glove down, and then that makes you corner harder"; "and you can kick out a little from there if needed"; "little carving and stuff
should feel chill"; "big upgrades otherwise though"; "you should also be able to bluntslide, like manual and slide at the same time".

- **The twitch was in the ground, not the stick.** `boardground.js` read how the ground curves over 3 cm. An island road is laid in straight pieces
  about 10 ft long; where two meet at another grade (6% at some joins on Fishmouth Road) that reading was huge for a frame, so the wheels carried
  nothing, or four times your weight, about four times a second at any speed over 15 mph. Kingpin Pass on `?board` is a smooth curve and never had it,
  which is why nothing tuned there showed it. Now the wheels' load takes the gentler of that reading and one over `SPAN` 0.8 m each way, and nothing
  where the two disagree in sign. What pulls the board along the ground still uses the sharp one (the bowls need it to keep speed right). Measured on
  Fishmouth Road with a simple follower held near 25 mph: load 0.00 to 3.96 before, 0.64 to 1.67 after; sudden changes in the rate of turn down by
  two thirds. The stick's own curve and speed were measured again and left alone: no overshoot, 0.15 of the stick is 2 to 7 degrees a second.
- **Glove down** (`hand` in `board.js`): the push button (✕, Space) while L2 is held past 0.3, or leaning at over 28 mph (until 2026-12-31 at any lean), over 9 mph.
  The hand goes down on the side you turn to. The stick then asks for `HAND` 0.25 more of the wheels' grip (never over 0.97 of it) and the slow rate of
  turn is a quarter faster: right over at 40 mph is 1.03 g against 0.71, a 105 ft bend against 150; at 55 mph 1.03 against 0.71; it does not slide by
  itself. A quarter of R2 from there is a 21 degree drift for 1.2 s that hooks up with the hand still down. The puck drags a little (0.04 g).
- **Low** is not a button of its own: L2 is analogue, part of it is a low stance and all of it the tuck. (Finn asked for three buttons; L1 and R1
  are the presses and are wanted for bluntslides, so this is my choice and his to overrule.)
- **Bluntslide:** L1 (tail) or R1 (nose) held through a slide. It is drawn with the other end up and named ("bluntslide", "noseblunt"; `blunt` on the
  `hooked` event). It slides exactly as the same slide without the press: the rules do not yet know two wheels from four.
- **Stances** `heelHand` and `toeHand` in `boardlook.js`: the two carves with a hand reached to the road, on the inside of the turn, changing
  with the turn. Heelside it is the front hand; toeside the back one (Finn, 2026-12-29, having ridden the first try, which had the front hand down
  on both: "for toeside carves with a glove down, you put your back hand down, not your front"). Measured regular and goofy. Drawn by eye, no clip yet.
- **Must not break:** `boardcheck.mjs`: a road of 10 ft pieces keeps the load between 0.3 and 1.8 (it fails on the old reading, 0.00 to 3.98); the
  glove carve over 1.25 times the plain one and holding at 40 and 55 mph; the kick-out under 30 degrees and hooked up; ✕ at 10 mph stood up still
  pushes; a pressed slide is a bluntslide.
- **Guesses, unfelt:** `SPAN`, `HAND`, the two stances, that ✕ is the right button for the glove. Nothing found on the board that holds speed back
  on steep roads: tucked it settles at 57, 71 and 83 mph on 10, 15 and 20%.

## Harder pushes (2026-12-29)

Finn, 2026-12-29: "make it so you can push even harder in the game, up to a much higher speed. hands are okay" (the hands: the glove carve's).

(Newer: docs/getting-about.md, 2026-12-31. A push is 3.4 m/s, it never quite stops working, and over 28 mph ✕ is the glove only while you lean.)

- A push gave 3.0 m/s (`push`, was 2.18) and worked up to 28 mph on the downhill board (`pushTop` 12.5 m/s, was 7.6: 17 mph), 26 on the Cruiser, 24 on
  the park board. ✕ held from a stop on the flat: 14 mph in 2 s, 24 in 4, 27 in 6, 28 at most (it was 10, 16, 18 and 18). Each push is still 0.9 s.
- The glove is still ✕ with L2 held, so there is no clash under 28 mph: no L2, ✕ pushes.
- **Guesses, unfelt:** both numbers. A strong skater pushes to the low 20s on the flat; 28 is the game's.

## The longboard: the right stick is your shoulders, and more turn (2026-12-31)
- Finn, having ridden the downhill topmount: "your left stick ... is kind of like your feet and hips. So you can sort of just like do chill little carves back and forth if you just do the left stick. But then the right stick is like your shoulders ... you should be able to use the shoulders type stick to like, I don't know, do 180s or something. I think that the current thing is good ... but it's like a little bit of redundancy in the controls somehow, and like you don't feel like you have a ton of control. Like I think the wheels should have just a touch more grip. And it should like turn you more. And the hookup, yeah, I don't know."
- **The redundancy** was the right stick across and R2 doing the same slide. Now R2 is the slide and the right stick is the shoulders (`shoulders` in board.js, read by skating.js and boarding.js; `i.round` and `i.shoulder` for `step`):
  - **In a slide (R2 held):** turned the slide's way they bring the board on round, right over is a 180 you drive and ride away from switch; turned back they take up to `BACK` 0.6 off its angle (R2 at 0.6: 48 degrees, 20 turned back).
  - **In a carve (no R2):** turned the way you lean they wind you in: the stick asks `WIND` 0.2 more of the wheels' grip and `round` is `WOUND` 0.3 faster. At 30 mph the lean stick right over is 0.92 g, wound in 1.12; at 9 mph 0.49 and 0.61. By themselves they turn you a little (`ALONE`, 0.17 g). They never break the wheels loose.
  - **Thrown right over alone** (past `THROWN` 0.85) they still take the board round, the old flick 180, and that slide lasts until the stick is nearly home. So the right stick held part way no longer slides: that is R2's.
  - The keys (J, L), touch, the skis and the computer rider are as they were.
- **More turn.** `hold` is 0.92 easing to 0.60 from 40 mph (0.9 to 0.55), `round` on the downhill board 1.2 rad/s (1.05). Lean right over at 30 mph: 0.92 g (0.86); at 40, 0.82 (0.71); slow, 69 degrees a second (60). Hook-ups keep the old limit (`swing` 1.05 on the board; the Cruiser's and park board's are their `round` as before).
- **Grip:** first left alone, since 4% more made let-go slides on race and freeride wheels throw you; raised the same night, below.
- **Not changed:** the hook-up ("I don't know"). Guesses, unfelt: every size here; whether the shoulders should wind a carve or only work in slides.

## The longboard: slide to a stop, more grip, harder to be thrown (2026-12-31)
- Finn, of the entry above: "Maybe then change the tolerance for getting thrown. Like, I just want the slides to ... slow you down a little more sometimes ... I want to be able to do those quick little 180s. But also, like, slide to a stop."
- **Found:** a held slide was already a hard brake on the flat (R2 right in, 30 mph to 3 mph in 1.7 s and 45 ft) and a flicked 180 kept 75% of the speed. But a slide let go by itself under 5 mph (2.2 m/s), so down 20% the board rolled off again, slid again, and hung between 1 and 5 mph for as long as R2 was held. You could not slide to a stop on a hill.
- **Now** (`want`, `STAND` 9 in board.js): once sliding, a held slide goes down to nothing and stands you across the hill: from 30 mph, stopped in 1.9, 2.3 and 3.6 s down 10, 20 and 30%. Let go there and the board is stepped round to the way you were going (`b.way`) and rolls off. Starting a slide still needs 5 mph. A flicked 180 still keeps 75%.
- **Grip:** every wheel's `grip` is 4% up (freeride 1.34, cruiser 1.25, park 0.90, race 1.66); what they hold sliding is unchanged. **Thrown:** `STAYS` 0.44 (0.38) is how much of a sudden push you ride out stood up, so the harder hook-ups do not throw you; boardcheck's let-go slides at 47 mph on race wheels pass as before.
- Guesses, unfelt: all three numbers; the step round at a standstill is a snap, not drawn as a move.

## The longboard: a pendy (2027-01-02)
- Finn: "for the longboarding, you should be able to do a pendy. So you should be able to slide like over 90 degrees and start sort of like sliding back the other way."
- **Before:** a slide let go past square always went on round to a 180, so the only way back was to ease the shoulders home with R2 still held.
- **Now** (`PENDY` 150 degrees, board.js): past square it goes on round only if the shoulders are still turned that way as R2 is let go (over 0.3 of the stick), or it is already past `PENDY`. Otherwise it swings back the way it went. So: R2 with the shoulders part over takes it past square; bring them back, or let everything go, and it comes back. Hold the shoulders through and it is the 180. A slide that went past 100 degrees and came back is named a heelside or toeside pendy on the card (`kind: 'pendy'`).
- Measured on the flat at 30 mph, R2 at 0.8 and the shoulders 0.55 over for 0.8 s: the deck goes 120 degrees round and comes back, you are not thrown (nor at 45 mph), and it takes about two thirds of your speed. The stick thrown right over alone and let go is still the flick 180.
- Unfelt, guesses: `PENDY`, the 0.3, how much speed it costs. The rider's body has no pose of its own past square.

## Side missions: a mark you can see, a button that always works (2026-12-30)

Finn, playing Story mode: "menus in the story sometimes conflict with areas where you can access them. make markers for every side mission that exist in the world, so you can see them. so you can go up to them and always press a button to access them".

- **The mark** (`sidemarks.js`): a small ivory diamond over each one, as on the maps, green where a small tree grows; a dark edge, faint behind trees and houses; three draw calls in all. Seen from 690 ft. One nobody has told you of yet only from 150 ft, so the first evening still sends you to two people.
  The one you follow has the gold pin from far off, and its mark from 80 ft. None in scenes, in a sprint or in photo mode. `yearSides()` (year/kit.js) is the list: whatever is on it has a mark.
- **The button** (`year/sidefirst.js`, no drawing; check.mjs runs it): within reach of a mission its own comes first, with no card: before the train (good all over a station), a bench, a friend, a game, a box on the ground. On foot, on the bike, on a horse, skis or a board.
  Rolling under 10 mph is slow enough. Of two missions side by side it is the one you are nearer to by a stride. Only two just as near, or the story's own next thing beside one, give a card. Its reach is 16 ft at least, for a table may be in the way (Dot's signs could not be reached on foot).
- **While somebody there is talking** the button goes on to the next line (`S.saying`, `S.goOn`, stage.js). Before, a press halfway through opened the train's menu, or took you off the bike. In main.js the stage is `second.S`, not `second`.
- One of Wren's drawings held up on the bike could not be ridden away from for 14 s (`D.me()` is the bike itself, not where it was): it is put away 16 ft on, as on foot.
- Guesses: every distance, the size, the colors. Tried headless at the free stretches, on the bike and on foot; not with a real controller. Not yet seen by Finn.

## A circle round what you can use (2026-12-30)
Finn: "even like anything you do in the world, like for just use the phone or anything like that, like the little phone box should have a little glowing thing around it and just a circle around it where that's an option in terms of selectability."
- **What you see** (`buttonring.js`): a thin line of light on the ground with a soft glow either side, ivory, gold round a side mission. It comes up from 33 ft off and is full once you are in it. One at a time: the one the button would take. On a deck or a platform it lies on that.
- **How wide** (`buttonreach.js`, no drawing): exactly as wide as the button works, because it asks the button. `pressAt(x, z)` in main.js says what the button would do if you stood there (`offersHere` on the bike, `activities.pressAt` on foot, a story's own on a horse, skis or a board), and the edge is found by asking again and again, seven times a frame.
  So nothing is listed: a new thing offered by the button has its circle by itself. **Don't draw a ring of your own.** What changes in the order `footFrame` takes things on foot has to change in `activities.pressAt` too.
  Fishing and launching a kayak, raft or tube are not asked about (2026-12-30): a shore is no place, and looking for one that often was the lag on Spoke Bridge (docs/speed.md).
- **None** round what reaches past 43 ft from its middle (`WIDEST`), what is good anywhere or is only a passer-by (`NO_PLACE`), or somebody walking (it lets go in about a second); nor in scenes, races, rides aboard something, menus and photo mode.
- The edge is asked again three times a second, only the ways that read cleanly (`sure`): at the corners where two circles lie over each other it misread, and the circle went out for 3 s.
- While it asks about somewhere else, `D.me()` says you are there (`asIf`, main.js): the train is told of wherever you stand at a station, and on foot its circle followed you about.
- It is one draw call; frames measured the same with and without (drawing stubbed).
- Tested headless by standing 14 in inside and outside the drawn line and reading the prompt: Story mode on Wrenchberg 44 of 44 spots on the bike and 44 of 44 on foot. In Explore on Homespoke and Wrenchberg the few that differed stand by walls.
- Guesses: color, brightness, how near it comes up. Finn has seen two pictures, not the game.
