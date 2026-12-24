# The rail bike and the echo

- **The rail bike (2026-12-24).** Finn, on the ideas for Homespoke: "the rail bike is cool. The rail bike is super fun. The Echo is wonderful", and of all of it "keep it going, but reasonable. You know, don't load up the game". An old quarry railway,
  435 m through empty woods north of the town: from the stop by the clearing between the two legs of The Long Way Up, over a 144 m timber trestle below Kettle Falls, into an old granite quarry. A cart stands on it that you bolt your own bike to.
  - The places and every number are Claude's: the line, the quarry and the path up to it are `tools/homespoke_rail.mjs`, called from `tools/build_homespoke.mjs`; what the game reads is `places.railbike`. `settle` (railbike.js) then lays the rails on the ground as the game
    smooths it, so rebuild the land and they still fit. No other map has one, and there nothing of it is loaded.
  - Riding: `ride` stands in for `stepBike` in the ordinary riding frame, so the gears, the legs, the power bar, the camera, first person and photo mode are the ones you know. Inside it stepBike rides your bike on a smooth road that rises and falls as the rails do;
    the cart takes half of what that gives (`MASS`) and has drag of its own. About 15 mph all day, 8 to 9 in the lowest gear, a slow start in a tall one. The line falls 7 m to the quarry, so it rolls well going in and wants a lower gear coming home.
  - The action button bolts you on (within 5 m), takes you off when stopped, and turns the cart round on its jack; against the buffers it offers the turn first. Not on the trestle. Hop, or T, rings the bell; a bike without one has the brass one on the cart.
    The tyres don't wear, nothing breaks down and there is no steering aboard.
  - The cart stays where you leave it. With you more than 90 m from it and from the end nearest you, it waits at that end, facing out (`wait`); it is never moved in sight.
  - Looks: the cart is one mesh and nine small moving parts (wheels, drums, brake lever, flag, lantern); the track is one mesh a 48 m stretch and its grass one instanced mesh, which leans over as the cart goes by (in the shader). Lantern light is painted, no real lamp.
    Trees come out within 3.4 m of the line, 4.6 m on the trestle.
  - Not felt or seen moving by Finn: speed, sway, how long bolting on takes. He has been sent four stills.
- **The echo (2026-12-24).** In the quarry a bell comes back twice, softer and duller, 0.95 and 1.75 s later. Some evenings (about one in three, from 5:30 to 10 pm), stopped in there without having rung, you hear it first; your ring after that gets no answer.
  - **Never explained, anywhere in the game**: no toast, no hint, no line from anybody, no award. Keep it so.
  - The bell on the quarry's post works too, on foot or on the bike. All of it is made of `sound.tone` (its `soft` is a slow start, for what is far off). Measured offline: the bell peaks at -29 dBFS, the echo at -39, the wheels over a joint at -40. Nobody has heard it yet.
  - Must not break: `echo.owed`. The ring that was answered early is never answered again.
