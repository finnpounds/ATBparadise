# The 8:15: the morning train is a horse

The sixth story, beside [Second Best Day Ever](second.md), [Seven Owners](owners.md), [Independent Study](study.md) and [Standing Water](water-story.md), told by the same machinery ([second.md](second.md) says how a chapter is built).
Finn, 2026-12-26: "now that there are all these new mechanics (you should be able to grind rails on the horse somehow) imagine new stories". Then, of everything: "keep going full blast ... finish some stories". What is Finn's: new stories out of the new mechanics, the horse on the rails, and the rules for telling below.
**The title, the people, the words, the island, the rules and the ending are Claude's.** Built 2026-12-26; Finn has not played any of it yet.

**Few words, one easy thing at a time.** Finn, 2026-12-26: "making everything like easy, doable, quick ... so the game moves along nicely", dialogue "in fewer words". So nobody says what the picture shows, no scene can be failed, and most lines are under six words.

## The rules

1. The train on The Big Ring is a horse. He slides the rails. Nobody finds this odd, and nobody ever explains it.
2. He has no name but the 8:15, and wears it on a plate. He is never on time. He never says anything.
3. You are the new conductor. You don't steer him so much as ask.
4. Odile runs the station at Hollis. She is not surprised by anything.
5. The railway is the real one (`src/railway.js`). Nothing of it is changed in Explore: a story lays its own pieces over a line for the length of a scene.

## The chapters

Six, April to April. One idea each, and one thing to do that is in no other.

1. `ontime.js`, On time (April). The cap, the first ride to Shiosai, the tunnel, 8:17.
2. `obstruction.js`, Obstruction (May). Tickets to punch, then the Hoodoo line with everything on it: a cow, a painter, 65 ft of track that is missing beside a hoarding ("Ride the wall").
3. `quiet.js`, The quiet car (a night late in May; it was April until 2027-01-01, before the chapter it comes after). A sleeping passenger behind you. Loud landings wake them; the ride goes on whatever you do.
4. `turn.js`, His turn (July). He rides, in the cheese cart, and you have the brake.
5. `snow.js`, Snow on the line (January). Bread for Resi. Where the rails stop there are skis, and rails that he finds for himself.
6. `instead.js`, The replacement (April). The company has bought a train. **This is the ending: don't tell it in a message to Finn.** An empty train leaves at 8:15 exactly, and everybody goes on waiting. On your day off he knocks at your gate. You ride in over the fences and roofs of Hollis, and get there at 8:21; they look at the clock, and at him, and nobody says a word but "Morning". Then a foal comes in behind him with 8:16 on its plate. The note `whistle` is left in `late`.

## How it is made

- `line.js` has the rules with no drawing, so check.mjs runs them: `track(points)` and `stepRun`. The horse can't come off: what isn't jumped he hops, slower; where there are no rails he clears the hole by himself. Jumps are the horse's own (`JUMP`, horse.js).
- `kit.js` is `rails(D)`. `Q.line(halt, { gaps, from, to, back, whole })` lays a story's line over the real one, `Q.horse(...)` is him with you on (`along`: somebody behind you, `createRiderOn` in horseMesh.js; `k`: how big; `plate`), `Q.ride` a ride with the hands on it, `Q.goes` one without, `Q.item` a thing in the way, a gap or a wall, `Q.mail` something held out, `Q.train` the railway's own train, `Q.ways` long boxes in one mesh.
- **Left and right:** a thing laid along the line (`Q.lay`) has its own +x to the left of the way he goes, while `u` is + to the right. `crane`, `perch` and `hoarding` (things.js) take the side as the rider sees it.
- The way over Hollis is `WAY` in instead.js, a point a roof, written from the buildings of four-winds. If a building in Hollis's two rows ever changes height, that list has to follow.
- `trains.js` gives out `boxes`, `lineBoxes` and `trainMesh`; `lineBoxes` can leave out a piece of track, a pier or the station house (`open`). In the running game it is called as before.

## Not known

How any of it feels or sounds: the time to change rails, the size of the jumps, the brake and its lever, the passenger's sleep, the skis, every sound (made here, not heard). Frame times on Finn's Mac. A phone. All speeds and times are guesses.
Test: `?test&train=CHAPTER.STEP` (`src/train/story.js` lists them). A bot has played every scene to its end, and pictures were looked at from each.

**Smoothed (2026-12-26,** Finn's words in second-played.md, "Smoothed"**).** The passenger waits on the left, where the horse does not hide them. The last leg fades out while still rolling (`quit` in `turn.js`), not in a field past the station. On the climb in the snow the camera sits lower (`low` in `H.cam`) and stays under the station's roof going out. Not judged by Finn.
