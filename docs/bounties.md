# The towns' boards

Finn, 2026-12-28: "with all this world building and loot stuff, will it all be introduced well in the story? seems like there are more side quest opportunities. maybe bounty boards in the different little towns", then "bring that up to spec". Of the first jobs, the same day: "variety. never too hard. funny and short at first and then building to funny and medium for the higher level stuff a good mix of them."

Before this nothing in the game sent you to any maker's shed or special shop (trade.md). Everything below, the idea of keeping a part from each job, names and words are Claude's, and Finn has seen only pictures of the first board.

## What there is

A board in the main town of every island and in five towns on The Big Ring, 21 in all, in Explore only. On each:

- **Three short jobs.** Each has you carry, find or stand beside something made on the islands, and you keep a part of it. At least one sends you to the maker or shop on that island if there is one, or to one on another island by train. Every one of the fifteen sheds and special shops has at least two jobs that lead to it.
- **One medium job**, pinned up once two of the short ones are done: three or four steps of different kinds, a longer joke, an Heirloom or a Unicorn.
- **Something lost**, new with every delivery (`restock`): a part somewhere 150 to 700 m off, yours if you find it. Half are Everyday, 42 in 100 Good stuff, 8 in 100 Heirloom.
- **One for one**, once a delivery: a spare of yours for one of the same kind a grade better, up to Heirloom.

`src/bountybook.js` is the words, `src/bounties.js` the rules, `src/bountyMesh.js` the board and what lies about, `src/bountyCards.js` the papers close up (the start card's `pins` in activities.js), `src/bountyTown.js` puts them to work.

## Rules

- **Nothing can be failed.** Late, or broken by three hard landings (4.2 m/s, a guess), pays half the caps; the part is still yours. No step needs a part you may not have.
- A step is `go` (with `gentle`, `clock`, `stay`, `dark` or `map`), `find` or `act` (anything awards.js counts). A new kind goes in `tick`, and in the header of bountybook.js.
- Cards are read in seconds: a title of up to 32 characters, two short lines, a picture. What a place is like is said when you get there, not before.
- Vary them: some plain asks, some daft, not all an odd line and a dry answer.
- A job is kept by its name (`map/board/job`) in `state.bounty`, which goes with the rider. Don't rename one.
- Each job pays in a different part (checked). A part's name in a line is its made-up one, and its maker's.
- Boards are laid last of all (`layBoards`), solid, no dice. `MAP=... NEAR=x,z,r node tools/bountyspots.mjs` finds a place for one.
- `MAP=... node tools/bountycheck.mjs` plays every job by the rules, half a minute a map; check.mjs runs it too.

## Taking several

Finn, 2026-12-31: "make it so you can like accept them all. Just like click accept and scroll over, click accept, and then they go to your missions thing. You can scroll through them and target them."

- ✕ accepts and you stay at the board, on the same paper, marked "On your list". △ (2) goes to the mission book, at its "From the boards" list; ✕ on a job you have follows it or pins it back up.
- The first job taken is followed only if nothing else is. A step done on a job you don't follow leaves the star where it is. The followed one done, the star goes to the nearest other job you have.
- **A clock doesn't start with the job.** It starts once you follow that job and are away from the board, and then runs whatever you follow. Otherwise taking them all would make most of them late.
- Several fragile things can be carried at once: a hard landing hurts them all, and is told in one line.
- No Hurry's own jobs are on the same tab of the book as these. A job taken is listed even before the first lessons are over.
- Claude's calls, not yet felt by Finn: staying on the same paper and not moving on to the next; the clock's rule.

## In No Hurry, only the island you are on

Finn, 2026-12-31, sent from Clearanceville to Monte Cassetta: "there's a mission to go to Mount Caseta. I feel like it's not in the game."

- You ride from island to island there, so a board doesn't pin up a job for another one (`beyond` in bounties.js).
- One already taken waits: kept, its card says so, not in the mission book, and let go if it was followed. It is listed once you are on its island. So does one you left unfinished behind you. Everywhere else nothing changed.

## Not judged or felt by Finn yet

The words, the pay (15 to 50 caps), how fragile things are, the time allowed (4.4 m/s as the crow flies and 30 s), whether medium should open at two.
