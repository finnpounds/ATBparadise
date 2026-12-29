# Planes and parachutes

### Begun (Finn, 2026-12-29: "with seaplanes like porco rosso ... add seaplanes and airplanes and runways and jumping out of plane to parachute")
Nobody has flown any of it by hand yet: every number is a guess. Tried headless on Wrenchberg only.
- **How it flies** (`plane.js`, no rendering): an arcade aeroplane that is kind on purpose. Let go and it flies level. R2 or Space is power, L2 or Shift is power off and brakes, back climbs, forward dives. Off by itself
  at 44 mph after about 210 ft of water (170 ft of runway), 150 ft with the stick back. Power off, it comes down and rounds out by itself, touching at 1 mph down whatever the stick does, and stops in about 130 ft.
  Cruises at 76 mph, 116 flat out, turns in a circle 280 ft across. Circle or F loops (60 mph or more), or rolls with the stick over. It never crashes: woods, roofs and steep ground push it back up (`brush`).
- **What is under it** (`planeland.js`, `over(x, z, y)`): `water`, `land` or `rough`. Low under a bridge it sees the water. `planesky.js` is where a town in the sky says there is only sea below it.
- **Where they wait** (`planespots.js`, written by `tools/planespots.mjs`): drawn up on a bank with 670 ft of clear water straight out, or in a field with 560 ft of level ground.
- **How they look** (`planeMesh.js`): the Mudguard (a flying boat with two wings, its engine pushing) and the Tailwind (a high wing on fat tires). Ours, copied from nothing. Names are Claude's.
- **In the game** (`planes.js`): handed to flying.js by `flying.craft`, so all that asks `flying.on()` knows of it. Left behind, it is back at its mooring once you are 3,000 ft off. `planes.park(kind, { x, z, heading }, livery)` puts one anywhere (a story's).
- **The parachute** (`CHUTE` in flight.js, `chute` in flying.js `jump`): the action button above 150 ft jumps. You fall until you press Circle, or it opens by itself in time; then the canopy, a toggle in each hand, and down onto the bike rolling. The plane flies itself home.

Not done: no line in check.mjs; the engine and everything else unheard; winter ice, tides and the other islands not tried; the lines at the foot of the screen can sit on top of a held-button hint.
