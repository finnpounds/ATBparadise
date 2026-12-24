# Homespoke's cozy places

- **Homespoke's cozy places (2026-12-24).** The ideas are Claude's; Finn: "all of it. That's so good" (sauna, balloon, market), "The rain bar is super nice. A phone box on the downs is pretty good for the next day's weather. That's charming", "I know exactly what to do with
  the leaf piles. Hell yeah", and of the first stills "you should definitely be able to smoke and drink" at all of them. Sizes and rules in `cozyPlots.js`, the playing in `cozy.js`; `window.cozy.open(kind, yes)` shuts or opens one (the second story does, `src/second/outdoors.js`).
  - Sauna (170, 346), always open: heat comes by itself and with water on the stones, then the run down the dock, the jump, the swim, and lying on the dock. On a clear night from September to April the northern lights come out for whoever lies there (`cozy.lights()`).
  - Balloon (-170, 290): the first still morning after a proper rain, from an hour before sunrise till an hour and a quarter after it; then it leaves without you. Hold for the burner; the wind turns as you climb, which is all the steering there is.
    The pilot will not come down in water or trees and takes the last 80 ft gently. △ over 45 ft up jumps with the glider (`flying.jump`). Morning mist is kept thin that day (`cozy.mist()`), so you rise out of it. With day and night off it goes two minutes after the rain.
  - Night market (the square): warm dry evenings, May to September. Noodles, three tables that swap parts by the weekend's own rules (`weekend.js`, meets numbered from 5000), a paper lantern to let go. Built only while it is on and you are near: the square is as heavy as it may get.
  - Rain bar (-109, 85): only in rain, not snow. Its room is 40 m under the alley (`DOWN`), lit by the hemisphere light alone. Four records, made up, made in code. You may stay when the rain stops.
  - Phone box (64, 604): rings about every other day as you come by. What it says of tomorrow is read off the weather's own plan and then kept (`keepWord`), also when a night's sleep changed it. Never explain it, never name the voice. While chapter 9 has a `day.forecast` it says that instead, and that is not kept:
    the one time it is wrong.
  - Leaf piles: seven, on Spoke Street, September to November; one ride or walk through each a day, raked up again by morning.
  - Smoke and drink work in all of them but the run, the lake and the phone (`cozy.holds()`, then `activities.rideSmoke` as on a lift), first person too (C or R3); the pianist, the reader and some of the market do as well.
  - No timers, counts or pay. Warm light on people is sky.js's three fires (`glow`), no lamps of three's. Must not break: with `cozy.on()` nothing else may read the keys (`openParts` waits).
  - Not felt by Finn: heat's pace (half a minute alone, or three ladles), the balloon's weight, the records. Nobody has heard any of the sound.
