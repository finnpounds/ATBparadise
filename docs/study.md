# Independent Study: a year at Harvard, a season to a chapter

The fourth story, beside [Second Best Day Ever](story.md) and [Seven Owners](owners.md), told by the same machinery ([second.md](second.md) says how a chapter is built; all of it holds here).
Finn, 2026-12-25: "you could be a Harvard student who gets a bike, and there could be a plot line with that. We could do another story, something like that." Then: "Seasons would also work beautifully."
What is Finn's: a Harvard student who gets a bike, and the seasons. **The title, the people, the places, the words and the ending are Claude's.** Finn has not played it.

## What happens (this gives the ending away)

You need a fourth class. The one that is left is Independent Study 0, instructor Staff. Staff is a person, in a cellar beside the library, under a pile of bikes. Every chapter is a problem set, one line on an index card, and each asks for another kind of riding.

1. September, `sept.js`: "Make it go." The Registrar's window (10:00 to 10:04), the cellar, one bike of three, its tires and chain; across the Yard at the hour everybody changes class; the Dean, a wild turkey.
2. October, `oct.js`: "Get lost." Out until the line at the top of the screen gives up too; a tour group more lost than you, on hired bikes, who all set off at once and each some other way: you round up nine of them on the ride back and take their picture at the statue.
3. Race day, `race.js`: "Keep up with something faster than you." The third seat overslept: six foot eight, on the back. Then the river path level with the eight, who row when you pedal.
4. November, `nov.js`: "Carry something bigger than you." A cello, up the hill in the wind. The way plays the Bach: as fast as you ride, and it stops when you do (`bach.js`, from memory of a piece long out of copyright).
5. December, `dec.js`: "Do it in the dark." The way under the Yard, by a lamp that goes when the wheels go, to turn the heat on. Midnight before the exams, when everybody screams, and Noor, who has saved her voice since September.
6. January, `jan.js`: "Stay where you are." Everybody has gone. One other track in the snow; grilled cheese; Staff is no more staff than you are.
7. April, `april.js`: "Teach it." Professor Lind wrote three volumes on why a bicycle stays up. You hold the saddle, and then you don't. Then `round` (2026-12-26): nobody has told him how to stop, so you chase him through the Yard and past the chess to the Pit, and the bowl stops him, in front of the band.
8. May, `final.js`: "Go to the end of the road." With her, from three in the morning. The book in the box, the first time her name is seen, the Registrar's window at four minutes past, folding chairs, the name tag. Then September again: "It just says Staff." "That's me."

## Rules for its words

- Nothing can be failed, and nobody ever says what the grade is. No scene explains a joke or the ending.
- "Staff" is all anybody calls her until the book in chapter 8. Her slip in January has a grease spot where the name is.
- January's track goes past a tree with a wheel to each side of it. **Nobody remarks on it.** (It is an old Charles Addams joke, as an aside, in our own words and drawing.)
- Your door says TBA, because your papers came late. It is what you sign.
- The statue "of three lies" and the scream before exams are real customs; every person is invented. No crest, no motto, no real person's name.
- Noor whispers until December. Her lines before it are small ones.

- **Say it once, in as few words as it takes** (Finn, 2026-12-26: "the dialogue is just much too long ... express everything that you are trying to express in fewer words and make it run a little quicker. I think the brevity would be excellent"; and not "punchy"). Same day: 319 spoken lines in scenes
  became 218, and the talking takes about 10 minutes where it took 17 and a half, the quicker pace counted. What went: questions there only to be answered, a joke told twice, whatever the picture already says. What stays whatever is cut: Staff, "Did it go?", the three lies on the statue, "Nearly", the radiators, "THANK YOU",
  "I'm a senior", the tick, "Nobody ever asked". A new line has to earn its place the same way. Finn has not read the short version.

## How it is told

- `STORY_ID === 'study'`; saves, keys and scenes follow from it. `STUDY_ON` in `src/maps.js` puts it on the menu (since 2026-12-26, once `sept.first` and `race.row` were timed on Finn's Mac at 2048x1536: 8 to 10 ms a frame, 95th percentile 13; no other scene has been timed), `STUDY_MAP` is the island. A test tab: `?test&study=1`, or `?test&study=dec.tunnel`.
- `story.js` lists chapters and steps, `places.js` where they happen. The island's own tool writes its places to `MAP.places.study`; Four Winds stands in for any it lacks, so a scene can be tried there.
- `kit.js` (`study(D, { month, wear })`) is what every chapter sets a scene with: the season, the cellar with Staff in it, a card held up to be read, a crowd that is crossing, the Dean. `things.js` has the props, `cast.js` the people and the three bikes. The one you pick is kept as the note `bike`, a number: don't reorder `PICKS`.
- Rooms (the cellar, the hall, the corridors) are built 150 to 190 m over their own doors, as in the other two.
- The corridors in December are not ridden on the game's physics: the pedals, steering and brakes are yours, the movement is the scene's own. The same goes for running beside the professor.
- The clock in the last ride goes by how far you have come, not by the second: it is always four minutes past when you get there.
- The heap in the cellar is 22 bikes drawn from four shapes, every corner rounded to half an inch (`whole` in things.js): 2.7 million triangles a frame before, 0.9 now, and you can't tell. Look at that number before adding to the room.
- The city's streets are longer than some scenes want: `places.js` cuts them (`last`, `past`) and says where. The river ends short of a bridge whose wall stands across the path.
- Finn, 2026-12-26: "improve all stories further". What the Square does by itself (`squareLife.js`: the band, chess, the tour) is stepped by the game's own frame, which a told scene never reaches, so a scene that wants it says `set({ town: true })`, or `town: 11` for what goes on at that hour. September opens on the band (one black breath first, over the slowest frames), April ends on it; the first ride and the last rush have it round them. Its flock of turkeys stays out: here there is one, the Dean.
- The repair in September (`fix`; Finn, 2026-12-26: "Like, pump on the ground, 2 arms pumping", "The oiling the chain too"): a floor pump stands by the bike, its hose on the valve, both hands on its wooden handle, five strokes a tire with your body going down on it, and it is carried round to the other wheel. To oil, the left hand turns a pedal while the right holds the can over the chain. The small frame pump in things.js is for the last ride, not for here. Arms: docs/second.md, "Your own arms".
- In `round` the professor keeps about 9 m ahead whatever you do, as fast as you ride, up to 13 m/s. In the Pit he is a bead on a wire: gravity down the bowl's own slope at 0.62, and drag, both guesses set by eye.
- **No speed limits** (Finn, 2026-12-26: "the riding doesn't feel exactly the same"). November, the river path, the ride to the river, the professor and the last rides each held you to between 10 and 16 mph; January's snow cut the pedals. All gone: what rides or rows with you follows your speed. Don't put one back; docs/second.md has the rest of what was different.
- **October's ride home** (Finn, 2026-12-26, of the version on foot: "kind of underwhelming and slow"). It crawled at walking pace for 250 yards; it is now the whole 480 yards at your own speed. Each tourist dithers by the way till you are 24 m off, then rides on at 4.2 m/s; come within 4.2 m, or go by, and they are yours, so none can be missed. Four ride about you, the rest behind the camera (`spot`), on the line you rode; they hop when you hop, 0.16 s apart. The numbers are set by eye.
- **Leaves on November's hill** were placed about the bike, so they swung with the steering (Finn, 2026-12-26: "when you move left and right, the leaves move with you"). They have places on the hill now. Anything loose in the air belongs to the world, never to the bike. (The game's own leaves, rain and snow, trailfx.js and `fallNow`, already did it right.)
- **The cellar's stairs** go up through the wall to the back of the hatch (Finn, 2026-12-26: "stairs to nowhere"), with the window's color in the crack between its leaves.
- **Rain in a room** (Finn, 2026-12-26: "It's raining inside in a cutscene"): see `D.dry` in docs/second.md.
- check.mjs holds the tables against the chapters and rides along the ways of its island.

Not judged by Finn: any of it. Looked at headless only: how it feels on a controller, how it sounds (the cello above all) and whether the jokes land are open. Nobody has played it on a phone.

**Smoothed (2026-12-26,** Finn's words in second-played.md, "Smoothed"**).** In December's tunnel "Pedal" comes back when you stand still. The crew after the race stands clear of the bushes (`lawn` in `places.js`). Known and left: in April the camera is inside a wall for a moment if you hug it.
