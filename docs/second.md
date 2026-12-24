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

**People who stop dead** (statues.js, for any chapter): `const F = statue(D, PLAYERS.hedge, x, z, face, { pose: 'sandwich' })` is somebody gone offline halfway through it; poses are sandwich, watch, wave, shrug, laugh, cheer, stretch, crouch, stride, hold, folded, hips, pockets, stand. `wake(F)`, `stop(F)`. `put(F, 'coat', { color })` hangs something on them and gives it back with `off()`: coat, umbrella, scarf, cone, snow (`grow(k)`), sandwich. `cast(F)` is his cast on a figure seen whole. `says(F, 'brb')` is what a player types, over the head, in small letters; computer people speak in subtitles (`S.line`). `yield* hop(F)` is how a player says hello.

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

## Seasons and weather, in both worlds

The story's central theme. Finn, 2026-12-24: "It's like at first you're controlling it, and then some days it lines up with the real life weather. Maybe that's the thing that, like, merges the two worlds, is when the weather becomes exactly the same". And: "run 100% with the weather... the weather runs really fast or something for a little while, and the seasons run fast. Or one day, like, the sun is on a crazy declination angle that could never happen... the beauty of the world is that, like, the central element that I was chasing developing the game". Which chapter gets what is Claude's; the exact match at the power cut Finn has seen and gone on from.

Four movements: there is no weather (2 to 4). He orders it (5, 6). It does things on its own (7, 8). It is the same as outside (9, 10), and then it's no longer his (11, 12).

**Nobody ever says any of this.** No remark, no music, no close-up on a match: it is there in the window behind him, and the cat looks first. People do talk about weather as people do ("Cold for July."), never about why. The real window always shows the real weather, in every scene at the desk.

| | At home | In the game | Together |
|---|---|---|---|
| 1 | Late October, gold, a light west wind. Sunset by the fire, first light | | The best weather there is. All of it comes back |
| 2 | First snow | No weather at all: one flat white noon, no wind, no shadows, fog at 150 ft | Nothing |
| 3 | Snow past the window while he builds | The same noon. The first thing that ever falls from its sky is bike parts | Nothing |
| 4 | Clear, cold, dark by four | Permanent noon with a kid's drawn sun. The mended lamp comes on and nobody could tell, so he drags the sun down himself: the first evening. Forty of the same man have forty shadows pointing forty ways. The real town gets one low sun and one direction, and still no wind, no clouds, no grass and the fog close: those are chapter 5's | Nothing |
| 5 | December dusk, thin cloud, an average sunset. Snow by the time he looks up | The first weather ever: one perfect July morning, wind in the grass, the fog lifting off the lake, the Landing, then the mountains. At the top the day runs down to dusk while you sit and every outpost lights up | Summer against snow |
| 6 | Deep winter, a day of each | He orders it, a kind for each thing: wind for the disc, rain for the lure, a golden hour that waits for the camera, a clear night for the tent, tall clouds for the glider | He typed rain; the snow on the real window has turned to rain. Once, small |
| 7 | Snow when he takes the trash out. A plain gray dusk. A bright still morning | July. The same gold evening at the pond, 8:44, because it's the only one he made. The first rain he didn't order (6 has the first there is), and coats for the ones standing still. A minute of thin snow, in July. One long sunset he had no part in | The snow. The still morning he sleeps till ten |
| 8 | Clear, very cold, ordinary | **The sky has come loose.** Days go by in a minute or two and the seasons run with them: noon in summer, snow by dusk, on one road. The sun comes up in the north, rolls along the hills and goes down where it came up. One small cloud rains on one spot and won't leave. The mend is his: a big bolt in the square that turns the day and the year under the wrench till summer clicks home. Then one clean sunrise from the station roof, slow, from the east | As far apart as they ever are |
| 9 | January, gray and still, clearing for the sunset | He types seasons and doesn't say which. January: blue, deep snow, no wind | **The sunset, cloud for cloud.** Then the same dark bank over the hills |
| 10 | The storm | It starts a few minutes after it does at home. Nobody typed it | **Exact.** One storm: the same wind, flakes, hour, lightning. The last flake falls in both as he touches the glass |
| 11 | Late March: thaw, dripping gutters, mist, first light | The same thaw, the same drip. He types "make it sunny". It stays gray | Exact, and he isn't the one doing it |
| 12 | The first warm day of April. It is the July morning he typed in chapter 5: that wind, those clouds, and no fog on the mountains | Shut | It got out. At the corner the light is chapter 1's |

- Months are as seasons.js has them, from 0 on March 1: late October 7.8, mid January 10.5, the thaw 0.7, the warm day 1.6, July 4.5.
- `D.sky(kind, { wind, from, ease })`: 'clear', 'fair', 'high', 'grey', 'fog', 'rain', 'shower', 'storm', or 'snow' in any month. wind in mph, 0 for dead still. ease: come over slowly. It stays until changed; `D.sky()` gives it back to the game.
- `D.rush({ hours, months, hour, month, on })`: the hours and months running, that many to a second; on() from 0 to 1 is how fast just now. `D.sun(f)`: the sun where f says. Both end with the step. A new month repaints the woods a little at a time, so months run at 0.1 a second at most; a guess, not measured on Finn's Mac.
- For the exact matches in 9 to 11 the two sides are drawn by different code (home.js's window, the game's sky): keep one small table of the storm's numbers (hour, wind, how thick the snow, when the lightning) and let both read it.
- When he is only playing, between missions, the sky wanders by itself as in Explore up to chapter 8. From 9 it is held to what it is at home.

## Wandering off

Finn, 2026-12-24: "it's, like, fun that you can just get distracted in the game if you want for a bit before doing a kind of story mission, because that's the whole point". So:

- **Nothing hurries him.** No timers, no "come back", nobody waiting by the road. A goal that needs an hour ("the pond, tomorrow night") offers to sit till then once he is there, and is just as good a week later.
- The goal line and its arrow are the story's only push. Somebody with a small job says so if you stop by them, and it has no marker until you say yes.
- A small job belongs to somebody who lives there, is about one thing you'd have ridden past anyway, and leaves something you can see later. One at a time, two or three stops, ends sitting down. It never opens or blocks a chapter.

| From | Who | What | What it leaves |
|---|---|---|---|
| 6 | Pell, the mill | Blueberries from the ledges. Pell has only read about them. One muffin for you, one for Guest 7's step | A fish on Pell's sill the next day |
| 6 | The Captain, the harbor | About to leave, wants to know the wind up on Kite Hill first. Ride up, look, ride back. "Too much." Another day: "Not enough." | A new line in the Captain's log for each kind of weather you bring |
| 5 to 9 | Otto, the top hut | The fondue wants one more thing: chanterelles, then ramps, then thyme, each on the way up | He serves it, in January |
| 7 | Ida, the lighthouse | One name in her book has no face. Find who is standing still in Lantern Wood | A coat on that statue, and yours in the book |
| 7 | The clerk, the station | Left luggage: a bag nobody typed. Take it round the outposts till somebody says it's theirs | Murph takes it. He doesn't say what's in it |
| 9 | Bev, the Landing | The coffee pot has died, once the lifts are turning. Wintergreen and rose hips at the wood's edge, a flask up to the hut | Tea on the hatch's board |

Picking plants is another thread's (kneel, a handful at a time): call its function, don't build one. Whoever has the chapter in the first column builds that row; 7 has the bag and the book, 5 and 6 the Captain, 9 Otto and Bev.
