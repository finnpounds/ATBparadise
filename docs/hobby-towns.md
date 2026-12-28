# The hobby towns on High Flange

Finn, 2026-12-27: "the islands that go deep on the different hobbies should have all sorts of assets that are specific to the hobby. like a kendama town, skiing town, shooting town, disc town etc... all with their own fun architecture styles and quirky npc's"; of the plan with these three on High Flange: "Those sound good to me."
Of the story the same night: "for a video game, we need to rely more on showing." So everybody in these towns does one thing where you can see it, and says a few words at most.

`src/hobbyTowns.js` is where everything is and what of it is solid, `src/hobbyTownMesh.js` how it looks, `src/hobbyTown.js` what moves, who is about and what there is to do. In every game there is, Explore and the stories. All names, people and lines are Claude's.

## What is there

- **Big Cup** (kendama), between the town's ring and the railway's arches. Five houses, each a turned wooden cup with a ball sitting in it, round a brick square. By it the statue, 55 ft tall: a kendama folded from paper after the picture Finn sent (2026-12-27, "Kendama statue reference."), flat sided, the gold ball on its spike turning slowly with the wind, the string slack across the front, and the word kendama (剣玉) on the base in plain characters, not the maker's badge in the picture. Its proportions are read off that picture (`KEN` in hobbyTowns.js, `kenStatue`).
  The turner's, the depot ("Kendama Depot", as Finn calls the shop), the paint shop ("Second coat"), the bakery, and a round room you can walk into. A wall of strings by color. Wim, in the tall chair, holds up a card out of ten for a line of your kendama within sight, or your air on the bike, and never speaks. Lotte throws you a roll: catch it with the action button.
- **Topmount** (longboards), at the top of Long Spoke Road. Five sheds that are decks on trucks and wheels: the roof is the deck, kicked up at the ends. A giant orange wheel on a post, turned by the wind on old decks bolted round it, drives the shaft to the press shed. A wall of wheels, softest at the top. Straw bales.
  The wall of wheels is a shop for board parts (2026-12-28, [board-parts](board-parts.md)). Roz spins a wheel by her ear and listens. Ansel walks down the road looking at the pavement, and only ever down.
- **Chains** (discs), in the east woods by the disc course. Four round tree houses with disc roofs, joined by rope bridges you can walk or ride, lamps in little baskets, and a basket for a lift. Its front gate opens for good (`state.hobby.gate`) when you putt into the basket beside it; there is a ramp round the back that nobody mentions.
  Tilda looks for her own disc, finds everybody else's and hangs them on the wall ("Not mine."). Gil gives the way to your waypoint in throws (a drive is 280 ft, a midrange 180).

## For a story

`window.hobbyTowns` (null off High Flange), and `HOBBY` in hobbyTowns.js:

- `set('cup' | 'top' | 'chains', { whole, going })`: the town's big thing. Broken, the ball, 19 ft across, lies in the square (`HOBBY.cup.lain`), the wheel stands still, the lift hangs halfway. Nobody mends it by itself, and it isn't saved: a story sets it each time.
- `folk(false)` puts everybody away while a scene has the world; `talk(false)` leaves them with nothing to say or offer. `gate(yes)`. `FOLK` has their looks for people.js.
- Places: each town's `stage` (open ground, and the way to look), `HOBBY.cup.room` (13 by 16 ft inside with a table, `door`, `table`), `HOBBY.cup.arch` (level ground under the arches by the road, 25 ft across), `HOBBY.top.press` (where a bearing press goes, and `stand`, where you stand at it), `HOBBY.top.wheel.stand` (up at the hub).

## What must not break

- `layHobbyTowns(world)` is the last `lay...` call in main.js and check.mjs, after `layBoxes`, and throws no dice: nothing placed before it moves. What grew on its own ground is taken out.
- A town is one mesh and one draw call, plus one for each thing that moves; people beyond 95 m are not made. Keep it so. Measured headless from six places against the game without the towns (2026-12-27): 236 to 476 draw calls now, 234 to 521 before, no view dearer; the trees they stand in place of cost as much. Not timed on Finn's Mac.
- A hut stands over room to walk under: `addSolid`'s `foot` (world.js) is the height its underside is at. `treadWays` paints lanes on ground no trail or path has.
- The light of Big Cup's windows and lamps lies level with the square (`spills`), or it dips under the kerb in dark triangles.

## Guesses, and what Finn has not felt

The judge's numbers (`cardFor`), the roll's timing (`ROLL`), what a throw is worth (`THROWS`), whether riding the rope bridges is fun, and everything about how kendama and longboard people would really talk. Sounds are the game's own, not checked by ear.
Test: `?test&map=highflange`, then `hobbyTowns.HOBBY` in the console for where things are.
