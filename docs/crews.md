# The crews of High Flange, and the lamps

Finn, 2026-12-26: "Hobby Island or something, and just like really having a story that ties everything in the game together ... people on the island who like are very into the different hobbies, and they all have their communities, and
there's some intersection"; "you can spec into any of the many, many fun things"; "you don't even have to touch the fishing". Asked whether "get the 4:10 to stop" is the main story, and whether High Flange opens right after Little Ringham:
"1. yes, 2 yes". Everything else here, the people and every word are Claude's, and **Finn has not played any of it yet**.

## How it fits together (`src/crews.js`, no drawing in it)

- The 4:10 goes over the arches every afternoon and never stops. Up there is a platform with no number: a clock stuck at ten past four, a blank board, eight hooks (`DEAD` in viaduct.js, drawn by `src/deadPlatform.js`; a stair goes up from the grass at 726 m along the line). It is there in Explore too, with nothing on it.
- Get in with a crew and it hangs a lamp on its hook. The 4:10 goes past at 58% of its speed for one lamp, 28% for two, and for any three it stops for 45 s and goes on (`past`, `STOPS`; `createFourTen` in viaductMesh.js). What happens when it stops is not built and not told here.
- A crew is a line in `CREWS`: its missions in order (counted in `state.crews[id].n`, so add at the end), its hook, its lamp's colour. A mission starts by itself on a stretch of road (`road`) or from the action button (`offer`). **Skipping one counts as doing it.** Every crew only
  ever counts once, and which three is up to you: no crew may be needed for the main story.
- `crewsHere` in main.js: never with friends riding along. They were story games' only till 2026-12-28; now they are met in Explore, open, too (archipelago.md).
- Nobody recruits you: they cross your path. A crew gives you its thing on every island, a lamp, and people who turn up in your days.

## The first: The Long Road (longboards)

Marit (thirty years on this road), Teo (films everything), Pip (nine, and faster than you), Duncan (here for the breakfast after). Scenes in `src/longroadMoments.js` (played by moments.js), the four of them about the island in `src/longroad.js`, riding along a road in `src/boardpack.js`.

1. **They go by.** On the bike anywhere on Long Spoke Road between 150 and 1050 m, by day: five boards go past, four people. Keep up with them to the quay, where the fifth rolls up to you. Whose it was is never said, and must not be.
2. **Stopping.** The foot down to a chalk line (from 1524 m to 1592), then a slide to another (1052 to 1150). They clap for the stopping. Three tries at each and it goes on anyway.
3. **The corner.** The tightest bend, 1262 m, until it is smooth (never fell, no foot down, on the road, speed kept, no sawing at it), five tries at most, the sun lower for each. Then you see it from where Teo stood, slowed down. The film is kept (`state.crews.road.clip`, about 100 samples) and Teo has it on him after that.
4. **Hand signals.** Third in the line: □ / Q left (somebody coming up), ◯ / E right (gravel), △ / F slow (somebody crossing). Pass on what you see and it goes down the line; wrong or late, and Pip and Duncan go wide, laughing. For the last one you are in front, and nobody shows you.
5. **First light.** The whole road from before sunrise, about 3 min 20 s, then the platform and the lamp, and ten past four.

After that a board is yours in story games wherever there is pavement (`mayBoard`), the four stand at the top from 3 to 7:30 in the afternoon (roll down with them) and on the quay before that, and come past you on the road every four minutes or so.

- Riding is the game's own: the scenes call `boardStep` and `boardView` in main.js, which Explore uses too. Only the lens is longer (`lens`), or the people ahead are too small to read. They ride to one side of you for the same reason (`beyond`).
- On a phone there is no way to slide, so the foot counts in both lessons, and the three signals are buttons.
- Fall by the edge or ride off the road and you are put back a few yards up it.
- **Tested** by a bot, on a stepped clock: every mission well, wide, never braking, always the wrong arm, and skipped. **Not felt:** all of it, first of all whether the board is ready to carry a story. Not checked: a real pad, touch, sound by ear.

## Testing

`?test&map=highflange` with a story save in chapter 2 or later, then in the console `state.crews = { road: { n: 2 } }; moments.play('corner')` (`by`, `stop`, `corner`, `hands`, `light`, `roll`, `clip`). A stage's `road` has the board, the pack and `at(s, side)`, for a bot.
