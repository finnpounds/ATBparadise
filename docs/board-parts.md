# Parts for the boards

Decks, trucks, wheels and bearings you buy with caps and put on your boards. The bench, the shop, the parts, what each one changes, and where its numbers come from.

## Boards and wheels you can buy (2026-12-28)

Finn, 2026-12-28: "have boards and wheels and stuff you can buy". Before that, 2026-12-26, of a real board: "regular, probably 27" wheelbase, 165 trucks, split angle but likely 46/46 split, maybe have 44 calibers and paris 50's and stuff like that".

**What it does.**
- `src/boardparts.js` holds every part and the rules: seven decks, eight trucks, eight wheels, two bearings. A part says which of the three boards it goes on.
- Each board has five places: deck, front truck, rear truck, wheels, bearings. What it came with is always yours. A truck is bought as a pair; the other end gets one too unless you have put something there yourself, so 50 in front and 44 behind is two buys.
- `src/boardbench.js` is the screen. It is opened from the action button: "look at boards and wheels" at the wall of wheels in Topmount, at Roz's shed beside it, and at any shop's counter on an island with a skatepark (High Flange, Dropout); "set up your board" anywhere while you stand on one, with only what is yours. L1 R1 picks the board, left and right the place, up and down the part, ✕ buys it and puts it on.
- The board on the screen has the part you are looking at on it. The bars run against the board as it came (the middle), green for more and orange for less than what is on it now.
- Kept in `state.boardParts` { own, on }, which goes with the rider to every island. Kingpin Pass (`?board`) reads it from the same save and rides it; "Your parts" in its menu turns it off. Wheels of your own have a best time of their own there.
- The first time you open it at a counter you are given your first three boards, in the bag from then on (docs/skiing.md, "The ski shop, and your first pair").
- In a story game it is there when a board is (`mayBoard` in `src/crews.js`). Not in the told stories.

**What a part may change.** Agreed with the longboard's thread the same day, because Finn found the downhill board "a little twitchy":
- Every number is a share of the board as it came, so tuning `board.js` moves the parts too. Nothing bought means the standard's own objects, so the ride is the same to the last digit (`tools/boardcheck.mjs` holds that).
- Wheels: grip, slide, how gently they let go and hook up (`ease`), roll. Inside the span of the four stock sets: ease 0.9 to 2.8, peak 5.5 to 9 degrees, grip 0.87 to 1.6, slide 0.52 to 1.0 and no more than 0.65 of the grip.
- Decks: wheelbase, ollie height, when it wobbles, and `snap`, how readily it is thrown into a slide. Never how it comes home.
- Trucks: angles, when it wobbles, and with the wheelbase how fast it turns when slow (`turn`): 7% more at most on the downhill board, 18% on the Cruiser. `swing` keeps that out of hook-ups.
- Bearings and big wheels: roll, never under 0.0085.
- Never: the lean's speed, the stick's curve, the feel dials, the twist's strength.

**Measured** (2026-12-28, by script with that night's calmer hook-ups in, not felt by anybody): R2 at half for a second from 30 mph slides 54 ft on stock wheels, 49 on Cuei Killers. Right over, a slide takes off 18 mph on stock and 23 on the Cueis. Rolling from 13 mph goes 354 ft on stock, 389 on Bronsons. Kingpin Pass takes the computer rider 133 s as it came, 125 on Cueis, 136 on Snakes. The Libido is sideways 25 to 35 thousandths of a second sooner. A Dinghy on 50s wobbles stood up at 36 mph.

**What must not be broken.** A part's `id` never changes: saves hold them. The computer rider's two runs in boardcheck stay on standard parts. The price of a new part is a quarter of its price in dollars.

**Guesses, and what Finn has not judged.** The list itself, and whether each part rides the way the real one does: Finn is the expert. Every share in `PARTS`; the pages say which way a part goes, never how far. The prices marked `~`. The Evo's width, drop and wedges. Hanger widths on the Cruiser (150 mm) and the park board. Colours are by eye.
Left out on purpose: bushings, risers and slide gloves with pucks.

## Where the parts' facts come from (2026-12-28)

Read on the day. Text only, no logos.
- Caliber II, stokedrideshop.com: 184 mm hanger, 10 inch axle, 44 or 50 degrees, 89A bushings, $54.95 a pair.
- Paris V3, skatepro.com and longboardsusa.com: 165 mm, 43 or 50 degrees, 90A, about $60 a pair; loadedboards.com for the 150.
- Rogue Precision, fullcircledistribution.com: 50, 43, 30 or 15 degrees, $221.50 a truck.
- Orangatang Stimulus and Fat Free, loadedboards.com: 70 x 49 mm with a 42 mm patch, $68; 65 x 45 mm, 37 mm patch, $63. Kegel, hamboards.com: 80 x 56 mm, sharp lips, $78.
- Powell Peralta Snakes and Dragons, powell-peralta.com: 69 x 48 mm, 75a, "slide easier" and hook up "more smoothly"; 54 x 32 mm, 93a, for rough and smooth. No price read.
- Seismic Speed Vent, stokedrideshop.com: sharp lips, "pure grip", $64. The 73 mm in 78.5a is from a shop listing's title.
- Cuei Killers, motionboardshop.com: 74 x 65.5 mm, square lips, 77a, $87.90, stops faster and slides less smoothly.
- Spitfire Formula Four 101a: only listings' titles were seen. How it rides is a guess.
- Rayne Darkside and Libido, longboardsusa.com: 36 x 9.25 inches, wheelbase 23.5 to 24.5 (the page disagrees with itself), $239.95; 31 x 9, 20.5 to 22.5, two foot pockets, $239.92.
- Landyachtz Evo, landyachtz.com: 36 inches, 27.75 wheelbase, ten plies of maple, wedged nose and de-wedged tail, no angle or price given. Tugboat, concretewaves.com: 30 x 9, wheelbase 15. Dinghy: 28.5 x 8, 14.5.
- Powell Flight and Candy Cane, powell-peralta.com: 31.95 x 8.25, wheelbase 14.25; $119.95 for the Flight, no price read for the other.
- Independent 149 Stage 11 and Forged Titanium, tactics.com: $59.95 and $103.95 a pair.
- Bronson G3, evo.com: $27.95. Zealous: built-in spacers and speed rings, no price read.
