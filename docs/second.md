# Second Best Day Ever: building a chapter

How the second story is put together, how to add a scene and how to look at it. What was decided about it is in [story.md](story.md).

## What it must feel like

- Grounded, chill, funny. Short scenes at home, then the game is the player's. One clear thing to do in each chapter.
- **Nobody explains anything.** When something small slips from one world to the other it gets no music, no close-up and no remark. The cat looks first.
- Real life's bikes are plain city bikes, and past the last house everything is shut. In the game it is all open and somebody is home.
- Nobody ever says who a player is at home. No scores, no failing. Whoever takes a long time is never hurried.
- What people type on screen is never carried out by any computer: the lines are fixed.
- Words, on screen and spoken, are short. Shown in feet and miles. Never a real person's name.
- Finn, 2026-12-24: "just spend more time on asset and animation and good gameplay... getting each thing right the first time". Look at every shot.

## The parts

`src/second/story.js` lists the parts in order. A part marked `soon` is not reached: take the mark off when it plays from its start to its end, on every step. The chapter's file is the only one you need to write, with as many beside it (`ch7crowd.js`) as you like. Shared files (outdoors.js, home.js, stage.js, cast.js, props.js, places.js): add, don't change what is there; what only you use stays in your own file.

- `kind: 'world'`: the file gives `steps(D)`, a list of `{ id, *run() }`, and may give `start(D, step)`, a place `{ x, z, face }` to be set down at.
- `kind: 'set'`: the file gives `play(how)`, a promise, on a canvas of its own (`openSet` in props.js; toy.js is one). Chapters 3 and 4 are these: the little world, grown.

A step is a generator: `const dt = yield` waits a frame. Each step sets its own scene (place, hour, who is there, black at the start and then `S.fade(0)`), because it can be begun at, and the one before can be skipped. A step that throws is logged and left.

## The stage, S

`S.wait(secs)`, `S.until(f, most)`, `S.par(gen)` (beside the step), `S.add(object)` and `S.later(f)` (both cleared up as the step ends), `S.shot([from, to, fov], [from, to, fov], secs)`, `S.look`, `S.fade(to, secs)`, `S.cut(change)`, `S.wide(true)`, `S.say(words)`, `yield* S.line(words)`, `yield* S.press('Pour')`, `yield* S.hold('Hold to pour', secs, each)`. `S.press` and `S.hold` are for held scenes.

## In the world, D

**Held**: the story has the camera and the buttons.
- `D.rideTo({ way: D.wayTo(place, before), name })`: he rides there. `D.place`, `D.park`, `D.show('ride' | 'stand' | 'none')`, `D.ride(dt)`, `D.chase(dt)`, `D.eyes(place)` (his own eyes), `D.cat`, `D.catTo`, `D.catSit`, `D.dress(parts)` (what he rides), `D.clock(hour)`.
- `const F = D.folk(who, x, z, face)`: somebody. `F.walk(x, z)`, `F.see(point)`, `F.do('wave')`, `F.want`, `F.tag('hedge')` (a player's name over the head), `F.still = true` (gone offline: stopped dead until false). `D.cyclist(who, CITY[0]).go(points)`.

**Free**: `yield* D.free(function* () { ... }, { hour, month, bike })`. The whole game runs, as in Explore, HUD, map, shops and all, and your generator watches. It ends, to black, when the generator returns.
- `D.goal('Find the pile', place)`: the line at the top, the arrow and the pin. `D.goal(null)` takes it away.
- `yield* D.reach(place, meters)`; `D.me()` is the player, riding or on foot.
- `yield* D.taken(place, 'mend the lamp', meters)` waits for the action button there. `D.offer(place, words, go)` is the same without waiting, for "in any order". A place may be a function, for somebody who walks.
- `yield* D.talk(F, ['line', 'line'])`; `S.say` works too. Don't use `S.press`: that button is the player's.
- `month` is 0 to 12 as in seasons.js (4.5 high summer, 10.5 deep winter). `bike` is a build to be riding; left out, it is the one the player has.
- `D.state` is the game's save for this story: caps, parts and all. It lasts from one chapter to the next (only chapter one starts it clean).

**At home, in the middle of it**: `yield* D.home(function* (H) { yield* H.prompt('what if you could fly', { lines: ['the line before'] }); }, { night: true, windows: 0x7be08a })`. The world waits. Afterward it is black: fade in yourself.
- `openHome` in home.js has every choice (`season`, `night`, `windows`, `cast`). `H.prompt` is the whole scene at the desk: he types, sends, it thinks, it's done, he picks up the controller. `first`: a line he types and takes back. `play: false`: he doesn't pick it up. For more than that, `H.deskThings()`, `H.typeLine`, `H.pickUp`, `H.S.shot` and the room's own numbers (top of home.js).
- What happens on his step, at the gate or in the street is held, in the world, on the real house.

`note('lighter', 'gone')` and `noted('lighter')` in save.js remember small things for later chapters. Used so far: none. List yours here.

Places by name: `D.P.square`. places.js holds them for each island. Homespoke's are the real ones; add yours there, from the map's list, and give The Big Ring a stand-in if you need one.

## Who is who

`cast.js`: `TOWN` (the street), `PLAYERS` (the same six in the game; each says who they `at` home, for you, never for the player), `MADE` (Murph and the outposts' people), `TRAVELER` (the one he gets forty of). Murph: tall, very serious, orange wool hat, no house. He asks everybody "What did you do yesterday?"

## Looking at it

- `?test&second=light` starts at a part, `?test&second=light.top` at a step. Each address has a save of its own, and goes on from where it got to: to start over, `localStorage.removeItem('altbike.second' + location.search)`.
- In the console `second` is the stage (`second.step`) and `day` is D.
- Headless: step frames by hand with the drawing off, and draw only the frame you look at. A frame of the world takes about a second to draw without a graphics card.
- Run `node check.mjs`: it looks over every place's ground on every island that has them, and is blind to the scenes. Those you have to play.
- Before a merge: your part from its first step to its last, with a controller's buttons and with the keyboard's; the part after it starts; `?test&map=fourwinds` still opens as ever.
