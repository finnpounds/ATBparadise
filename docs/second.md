# Second Best Day Ever: building a chapter

How the second story is put together, how to add a scene and how to look at it. What was decided about it is in [story.md](story.md).

## What it must feel like

- **"Something between Studio Ghibli and a Haruki Murakami novel"** (Finn, 2026-12-24), with "traces of California, Vermont, Massachusetts, specifically Somerville, Cambridge... the triple-deckers are awesome. And the Alps." Small household things done with care: water, coffee, shoes by a door, weather. Something impossible sits in the room and people go on with their soup.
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

Put each step in `STEPS` in seen.js, with a name if it is a scene worth watching again, and each new `note()` in `WRITES` there: check.mjs fails otherwise. A scene watched again is over when the step after it is kept (saves-friends.md).

A step is a generator: `const dt = yield` waits a frame. Each step sets its own scene (place, hour, who is there, black at the start and then `S.fade(0)`), because it can be begun at, and the one before can be skipped. A step that throws is logged and left.

## The stage, S

`S.line(words)` (up for 1.3 s and 0.048 a letter; since 2026-12-26, Finn: "make it run a little quicker", it was 1.6 and 0.055; and a press goes on to the next line, unless a button is asked for something else or you are on the bike; every told story), `S.wait(secs)`, `S.until(f, most)`, `S.par(gen)` (beside the step), `S.add(object)` and `S.later(f)` (both cleared up as the step ends), `S.shot([from, to, fov], [from, to, fov], secs)`, `S.look`, `S.fade(to, secs)`, `S.cut(change)`, `S.wide(true)`, `S.say(words)`, `yield* S.line(words)`, `yield* S.press('Pour')`, `yield* S.hold('Hold to pour', secs, each)`. `S.press` and `S.hold` are for held scenes.

A black that lifts (`S.dark` from 1) waits by itself till all there is to see is ready (readying.js; docs/speed.md): put what a scene needs in the world before `S.fade(0)`, not after.

## In the world, D

**Held**: the story has the camera and the buttons.
- `D.rideTo({ way: D.wayTo(place, before), name })`: he rides there, with the way shown (`D.guide`, below). Always give `name`: it is what the player reads. In water, 200 ft off the way, or four seconds pedaling and going nowhere, he is put back a little way behind. `D.place`, `D.park`, `D.show('ride' | 'stand' | 'none')`, `D.ride(dt)`, `D.chase(dt)`, `D.eyes(place)` (his own eyes), `D.cat`, `D.catTo`, `D.catSit`, `D.dress(parts)` (what he rides), `D.clock(hour)`.
- **`D.ride` and `D.chase` are Explore's own riding** (Finn, 2026-12-26: "import all bike handling adjustments to the independent study thing. Like, the riding doesn't feel exactly the same"). Until then every told story left out your Rider strength, the feel card's sliders, the ground's snow, wet and puddles, a hop asked for just before landing, the knocks and rumble of rocks and rails, the legs on the right stick and R3 back to automatic gears, and had a stiffer camera of its own. Now they go through `host.riding` (`yourRide` and `rideView` in main.js, over `src/riding.js` and `src/ridehands.js`), which the game's own frame calls too, so **a new riding setting belongs in those, not in the frame** (docs/riding.md, "One riding"). Measured on the same bike and road with the same settings: the same line, speeds within about 3% (the bag Explore carries). Since later that day the wind a scene sets (`D.sky`, in mph) blows on the bike as well as the trees, and First person is there when View on the bike asks for it; his head goes back on as soon as a scene takes the camera. `D.chase(dt, far, up)` with a distance is still a scene's own camera, so use it for a picture, never for a ride. The little and toy rides (`littleRiding` in little.js) go through riding.js too, in third person and with no wind. The pedaling that Seven Owners scripts (Jo, the hills, Arlo) stays scripted. The lamps ride in the repairs' story lost its 12.5 mph cap: Priya still asks you to slow down. Not felt by Finn yet.
- `D.cyclist(who, parts)` rides a line (`go`), or goes where a scene sends him: `to(dt, x, z, v, lift)`.
- `const F = D.folk(who, x, z, face)`: somebody. `F.walk(x, z)`, `F.see(point)`, `F.do('wave')`, `F.want`, `F.tag('hedge')` (a player's name over the head), `F.still = true` (gone offline: stopped dead until false). `D.cyclist(who, CITY[0]).go(points)`.

**Free**: `yield* D.free(function* () { ... }, { hour, month, bike })`. The whole game runs, as in Explore, HUD, map, shops and all, and your generator watches. It ends, to black, when the generator returns. After chapter four the bench he mended is there too, with somebody new on it each time you come back (samebench.js); `bench: false` leaves it out, for a scene in real life.
- `D.goal('Find the pile', place)`: the line at the top, the arrow and the pin. `D.goal(null)` takes it away.
- `yield* D.reach(place, meters)`; `D.me()` is the player, riding or on foot.
- `yield* D.taken(place, 'mend the lamp', meters)` waits for the action button there. `D.offer(place, words, go)` is the same without waiting, for "in any order". A place may be a function, for somebody who walks.
- `yield* D.talk(F, ['line', 'line'])`; `S.say` works too. Don't use `S.press`: that button is the player's.
- `month` is 0 to 12 as in seasons.js (4.5 high summer, 10.5 deep winter). `bike` is a build to be riding; left out, it is the one the player has.
- `D.state` is the game's save for this story: caps, parts and all. It lasts from one chapter to the next (only chapter one starts it clean).

**People who stop dead** (statues.js, for any chapter): `const F = statue(D, PLAYERS.hedge, x, z, face, { pose: 'sandwich' })` is somebody gone offline halfway through it; poses are sandwich, watch, wave, shrug, laugh, cheer, stretch, crouch, stride, hold, folded, hips, pockets, stand. `wake(F)`, `stop(F)`. `put(F, 'coat', { color })` hangs something on them and gives it back with `off()`: coat, umbrella, scarf, cone, snow (`grow(k)`), sandwich. `cast(F)` is his cast on a figure seen whole. `says(F, 'brb')` is what a player types, over the head, in small letters; computer people speak in subtitles (`S.line`). `yield* hop(F)` is how a player says hello.

**Also there** (from 5 and 6): `const picture = yield* D.picture(from, to, fov)` is a still of the world for his screen: `H.prompt(words, { screen: { picture } })`. `D.host.dark()` is how dark it is, 0 to 1. `D.host.activities.takePicture()` gets the camera out, `.pitch()` puts a tent up whatever the bags hold. For a clock that runs by itself in `D.free`, set `D.state.clock` in the generator and call `clock(null)`. Somebody on a seat: `D.folk(who, x, z, face, { sit: 1, seat: 0.49, feet: [0, 0.42] })`, seat and feet in meters above the ground and out in front. Explore's own riders are left out of this story: nobody is there who isn't yours.

**At home, in the middle of it**: `yield* D.home(function* (H) { yield* H.prompt('what if you could fly', { lines: ['the line before'] }); }, { night: true, windows: 0x7be08a })`. The world waits. Afterward it is black: fade in yourself.
- `openHome` in home.js has every choice (`season`, `night`, `windows`, `cast`). `H.prompt` is the whole scene at the desk: he types, sends, it thinks, it's done, he picks up the controller. `first`: a line he types and takes back. `play: false`: he doesn't pick it up. For more than that, `H.deskThings()`, `H.typeLine`, `H.pickUp`, `H.S.shot` and the room's own numbers (top of home.js).
- What happens on his step, at the gate or in the street is held, in the world, on the real house.

`note('lighter', 'gone')` and `noted('lighter')` in save.js remember small things for later chapters. Used so far: `lighter` is `'step'` from chapter 4 on, left on the porch rail. List yours here.
`note('lighter', 'gone')` and `noted('lighter')` in save.js remember small things for later chapters. Used in 5 and 6: `cap: 'pocket'` (the bottle cap from the street, off his desk), `lighter: 'gone'` (then it lies on the mended bench in the game), `apple: 'his'` (Murph gives him one after three holes), `core: { x, z }` (where he threw it, for chapter 12's tree; missing if he never ate it), `did-disc`, `did-lure`, `did-camera`, `did-tent`, `did-glider`, `crossed` (the cat has walked behind his screen and out into the game), `captain` (his log, six lines at most).
`note('lighter', 'gone')` and `noted('lighter')` in save.js remember small things for later chapters. List yours here.
The thrown core falls by `appletree.tick`, which in story play is called from `awardsNow` in main.js, before it turns back for the story. Without it the core never lands and `core` is never noted (it was so on 2026-12-24). Murph follows you round the three holes and walks on to the last basket; once the disc is put away he comes to you with the apple (within 90 m, else he waits there).
Only one walk may move a person at a time: a hole done quickly started a second and they pulled him both ways, so he never arrived. The tent's place is the campsite nearest to where the kites go up, not the highest: camps come and go when the woods change.
Holes and nights in the tent are counted there too, by `tally` in awards.js, because the story never reaches the awards themselves. Chapter 6 waits on those two counts, and stopped at the disc round for a real player until 2026-12-24. A test that plays the story must never raise `state.trophies.n`, `state.fishing.total` or `state.glides.n` itself: that is what hid it.
- Chapter 8: `ch8` ({ done: ids of what is mended, at: the one in hand }), `gate` ('squeaks', then 'quiet'), `baker` ({ late, thing: 'oven', asleep: names, crust: 'cat', 'him' or null if skipped }, for chapter 9), `murph` ('squeak').

Places by name: `D.P.square`. places.js holds them for each island. Homespoke's are the real ones; add yours there, from the map's list, and give The Big Ring a stand-in if you need one.

## Who is who

`cast.js`: `TOWN` (the street), `PLAYERS` (the same six in the game; each says who they `at` home, for you, never for the player), `MADE` (Murph and the outposts' people), `TRAVELER` (the one he gets forty of). Murph: tall, very serious, orange wool hat, no house. He asks everybody "What did you do yesterday?"

## What carries over

Several people write these chapters, so this is where one leaves off and the next begins. Each step still sets its own hour, month, sky, bike and cat (`D.clock`, `D.host.month`, `D.sky`, `D.place`, `D.cat.on`): a step can be started by itself. Notes are save.js `note()`.

| | At home | In the game | Him, the bike, the cat | Met by the end | Leaves for later |
|---|---|---|---|---|---|
| 1 | Late October (7.8), 8am to 7am next day | | The green city bike, cat in the basket until the corner, then on foot. The cap and the kendama in his pocket, the lighter goes into it | The street; the friend | The crash at the corner, his right hand |
| 2 | First snow, late November | The little world, noon | On foot, then a crude bike. Cat on the desk. The cast is on from here | Nobody | |
| 3 | Early December, day, snowing | Noon, by the pile | His own mountain bike, built, ends up on the stand in his room | Nobody | |
| 4 | A week on, clear, cold, low sun; ends at night | Noon, the first evening, noon, one low summer sun | On foot. Cat in the box town | Murph, Pell, the Captain, the clerk, Otto, Ida, Bev, Dot | `lighter: 'step'`; lamp, door and bench mended |
| 5 | December dusk on the back step; ends at night, snowing | The first July morning (4.5) to dusk | The bike the player has | The same, where they live | |
| 6 | Round New Year, by day | July | A tent, a sleeping bag, a fish | The same | `cap: 'pocket'`, `lighter: 'gone'`, `captain`, `did-…` |
| 7 | Early January (10.2): night, dusk, a bright 10:02 | July, 7pm, then days | Bike and pockets untouched. Cat asleep on the bed | onTime_44, hedge, kenlord9000, Guest 7, quiet_please, as names over heads | `ida`, `kendama`, `chickadee`, `face`, `bag` |
| 8 | Mid January (10.3), clear, very cold, 7:33 | July, the loose sky; ends 8:36am, fair | The same. Cat on the hedge at home | wrongshoes | `gate: 'quiet'`, `murph: 'squeak'`, `ch8` |
| 9 | Late January (10.5), gray, then the sunset | July midday, then January for good | He puts on the coat he chose | | `coat` (what he took off the rack), `nine` (how far he is), `tea`; the four lifts turn |
| 10 | The next night, the storm; next morning | The same night, then the ride home at 9:36pm, then a clear morning, deep snow | No coat and no cast: what he has on at the desk. On foot by his house, bike there. Cat in the street | | `track`, `STORM.left` |
| 11 | A Wednesday in late March (0.7), early; ends that evening | The same hour, the same fog | He stops at the top of the corner and logs off there | | `statue: [x, z, face]`, a scarf on it |
| 12 | Thursday, 10:40, then the first warm day of April (1.6) | Shut | The green city bike off the wall, cat in the basket, the cap in his pocket. The cast comes off | | Everything open; no Murph |

- **The swaps** (something goes out, something of his comes in) are never remarked on, never close up, never scored.
- **The lost glove** (Finn, 2026-12-24: "have the glove just like move between the two worlds whenever there's a transition... quite subtle. Maybe not super subtle, but like not obvious that it does. It's just like a little Easter egg"; `src/second/glove.js`). One glove, a right hand's, always on the side he has just come to. `openHome` lays it on his desk and `D.free` puts it on a post near where you start; a scene with a better place names it (`glove:`) or says false and puts out its own `lostGlove()`. It is not a swap and nothing depends on it.
- **Two neighbors.** The pharmacist (hedge) and the man who sweeps his step (Guest 7) live next door to each other and have never spoken: side by side with their backs turned in 1, a picnic every evening in the game from 7, the same laugh at the same moment through two windows in 12. Finn's: "these two people are hanging out in the game instead of in real life... it would be hilarious". Nobody ever points it out.
- **The side things** on Homespoke (the movie, the radio, the sauna and the rest, the weather's adventures) are off whenever the story has the frames. `D.free(run, { extras: { weather: true, movie: true, radio: true, domino: true, cozy: ['sauna'] } })` turns on what a free stretch wants; `extras: 'all'` is for after the end. Nobody calls their switches anywhere else.
- `D.free` and the extras: none in 1 to 4, never people in the empty town, from 7 the movie and the radio, nothing in 10 to 12.

**"What did you do yesterday?"** (Finn on the baker, 2026-12-24: "a go. That sounds nice.") is asked four times and means something new each time; always those words, on a plain press, no music, nobody remarks on it.
4: he asks the baker, who has no past ("Yesterday? The bread comes out at six."). 6: on the bench he is asked, "Everything." "Who with?", and he has no answer. 8: the baker brings the late loaf up to the station roof at sunrise; `note('baker', …)` keeps what
really happened. 9: he asks the baker again, and there is a real morning in it, with him: "It came out late. We ate it on the station roof. It was still hot.", and yesterday's bread is on the table, marked down. 12: Murph asks him, in the real world, and that is the last line.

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
| 8 | Clear, very cold, ordinary | **The sky has come loose.** Days go by in a minute or two and the seasons run with them: noon in summer, snow by dusk, on one road. The sun comes up in the north, rolls along the hills and goes down where it came up. One small cloud rains on one spot and won't leave. The mend is his, typed at the desk: a day, a year, and now (since 2026-12-25; it was a bolt and a wrench). Then one clean sunrise from the station roof, slow, from the east | As far apart as they ever are |
| 9 | January, gray and still, clearing for the sunset | He types seasons and doesn't say which. January: blue, deep snow, no wind | **The sunset, cloud for cloud.** Then the same dark bank over the hills |
| 10 | The storm | It starts a few minutes after it does at home. Nobody typed it | **Exact.** One storm: the same wind, flakes, hour, lightning. The last flake falls in both as he touches the glass |
| 11 | Late March: thaw, dripping gutters, mist, and at the end, over a street where everybody is indoors, the first of **the last sky** | The same thaw, the same drip. He types "make it sunny". It stays gray | Exact, and he isn't the one doing it. Then the real one does something no game has |
| 12 | The first warm day of April. It is the July morning he typed in chapter 5: that wind, those clouds, and no fog on the mountains. In the evening, at the corner, **the last sky**, all of it | Shut | It got out |

- **The last sky** (Finn, 2026-12-24, for 11 and 12: "something outside of human natural beauty that could still exist on this earth somehow... a special Northern Lights or something... jaw-dropping with the color palette that would be jaw-dropping in real life"). It is only ever over the real world, and chapter 5's average sunset is what it pays off, so no sky before it may be this good. `src/second/lastsky.js`; nobody else uses it.
- Months are as seasons.js has them, from 0 on March 1: late October 7.8, mid January 10.5, the thaw 0.7, the warm day 1.6, July 4.5.
- `D.dry({ x, z, face, w, front, back, top })`: a room, in which no rain or snow falls till the step ends, though it goes on outside its door (Finn, 2026-12-26: "It's raining inside in a cutscene"). Every room put up over the land needs it: the cellar and the garage call it themselves. And a `D.sky` without `ease` starts and stops the rain at once; it used to thin out over half a minute, into whatever room came next.
- `D.sky(kind, { wind, from, ease })`: 'clear', 'fair', 'high', 'grey', 'fog', 'rain', 'shower', 'storm', 'broken', 'mackerel', 'towers', 'drizzle', 'sunshower', 'thunder', or 'snow' in any month. wind in mph, 0 for dead still. ease: come over slowly. It stays until changed; `D.sky()` gives it back to the game.
- `D.sunset(name)`: 'plain', 'gold', 'ember', 'rose', 'slit' (with sky 'grey') or 'storm', evening or morning, until `D.sunset()`. Left alone, the clouds decide. Big nights never come in this story.
- `D.rush({ hours, months, hour, month, on })`: the hours and months running, that many to a second; on() from 0 to 1 is how fast just now. `D.sun(f)`: the sun where f says. Both end with the step. A new month repaints the woods a little at a time, so months run at 0.1 a second at most; a guess, not measured on Finn's Mac.
- `D.sky(kind, { wind, from, ease })`: 'clear', 'fair', 'high', 'grey', 'fog', 'rain', 'shower', 'storm', or 'snow' in any month. wind in mph, 0 for dead still. ease: come over slowly. It stays until changed; `D.sky()` gives it back to the game.
- `D.rush({ hours, months, hour, month, on })`: the hours and months running, that many to a second; on() from 0 to 1 is how fast just now. `D.sun(f)`: the sun where f says. Both end with the step. A new month repaints the woods a little at a time, so keep months to 0.1 a second while he rides. Measured headless on Homespoke (the script's time only, no graphics card; median and 95th percentile of a frame): standing still 3.4 and 3.6 ms, 0.1 months a second 7 and 14 ms, 0.25: 10 and 16, 0.5: 13 and 21, 1: 14 and 20, with a frame of 31 to 38 ms at each quarter month. A held shot can take 0.5 to 0.75. Not measured on Finn's Mac.
- For the exact matches in 9 to 11 the two sides are drawn by different code (home.js's window, the game's sky): keep one small table of the storm's numbers (hour, wind, how thick the snow, when the lightning) and let both read it.
- When he is only playing, between missions, the sky wanders by itself as in Explore up to chapter 8. From 9 it is held to what it is at home.

## The friend he lives with

Finn, 2026-12-24: "you should have, like, a guy that you live with who's your best friend." He is the friend in the wrong shoes from the first day (`TOWN.friend`): clogs, on a bike. They were lime green, over argyle socks to the knee, until 2026-12-27; now plain taupe ones with gray wool socks (docs/rider-photos.md, "Calmer clothes"). He has the other room, behind the door in the wall behind the desk chair. He is the one person who never plays all day long; he goes outside. He never explains anything and is never there in the power cut.

You mostly don't see him: you see where he has been. `openHome({ friend: { shoes, door, lamp, note } })`, or `H.his({...})` in the middle of a scene: shoes 'in' (his clogs by the front door, so he's out in his boots), 'out' (boots there, he's in his clogs somewhere) or 'both' (home, in bed); his door 0 to 1; his light on under it; a yellow note on the window frame, three short lines at most, `\n` between. `S.folk(who, x, y, z, face)` stands somebody in the room or on the porch. Notes are his whole voice; one a chapter, never about the game being strange.

| Chapter | Him |
|---|---|
| 1 | In the doorway with a coffee: "Where are you going?" "Come up later. It's a walk." Then, at the cans, "You said it was a walk." Home before dark |
| 2 | Clogs by the door. "soup is / on the / stove". He has written on the cast what he said when he saw the crash coming: DID YOU SEE THAT |
| 3 | "whose / bike / is that" |
| 4 | "there is / a sun / outside too". His light on under the door |
| 5 | "you need / to eat / something" |
| 6 | "i fixed / the gate". He hasn't: it still squeaks |
| 7 | "trash / is / thursday". It gets him out of the house |
| 8 | "where is / the good / mug" |
| 9 | "going up / saturday. / come" |
| 10 | His door open, boots gone: out in the storm, for fun |
| 11 | On the fridge, with the appointment: "cast off! / thurs / 10:40" |
| 12 | "at the / lake. / bring chips" |

He is a player too, now and then (`wrongshoes`), from a phone, badly.
His look is `FRIEND` in cast.js, and no chapter dresses him itself (Finn, 2026-12-24: the Klättermusen jacket "at all times", "Patagonia baggies in purple in the summer with a PDOX shirt", "a super sick crust romancier"): `TOWN.friend` is the cold weather, `{ ...TOWN.friend, kit: FRIEND.warm }` a warm day (the jacket round his waist), `PLAYERS.wrongshoes` the game, `FRIEND.bike` his Romanceür, which is in the game only.

## The cast

Finn, 2026-12-24: "The cast should just like fully go over the fingers and everything too. It should just be like very obvious that it's a cast." So `createArm({ cast: true })` is plaster from below the elbow over the whole hand, thumb and all; curl does nothing. He types with the left hand, and the controller lies on the plaster. In 10 the hand coming off the bars bare is seen in first person, and at the window the whole cast on the desk moves with his hand on the glass. On a whole figure: `cast(F)` in statues.js.

## His hands (Finn, 2026-12-25)

Finn: "in all the cutscenes, grabbing things and like using the left hand is kind of brutal. Like anytime you pick something up, it's like the hand is inverted and picks it up a weird way."
It was: a flat hand was turned by the world's x axis, so facing the other way turned it over; a grip bent the wrist up to 88 degrees sideways to lay the fingers square across; the forearm ran into the middle of the palm.

- `createArm` in `props.js` is every first-person hand in the story. `set(palm, elbow, curl, flat)` lays a hand by which side of the forearm is outward, so it works whichever way he faces. `grip(at, elbow, axis, r, curl)` closes it round a stick of radius `r`.
- With the kendama (`createDama`) the hand is laid by `hold(palm, elbow)`, as `poseKen` in kenMesh.js has it turned, mirrored for the left (2026-12-25). `grip` round the handle alone was a penguin's hold on a base cup, and jumped to the handle's other side mid turn.
- A grip never bends the wrist sideways past `BEND` (0.42): beyond that the stick lies slanted in the palm, up to `SLANT` (0.7). If the thumb would be round underneath, the hand takes it the other way round, and which way `axis` points no longer matters much. Give it the middle of the thing and an elbow where an elbow could be: most of what still looked odd was an elbow.
- The forearm ends at the heel of the hand. The thumb closes round the near side, by `r`.
- A controller: `holdController`, his left thumb on the stick, the right handle on the plaster. A phone lies in his palm: `inPalm` in `ch12.js`. Something carried by a strap on top: `over: true` in `ch6things.js`, the arm comes from above.
- The hand itself is `makeOwnHand` in `riderMesh.js` (2026-12-26): a rounded palm, the ball of the thumb and jointed round fingers, 1,360 triangles, for hands seen from his own eyes only (these scenes, aiming, the rod, the kendama). People seen from outside keep the plain `makeHand`; both have the same parts, so `setHand` moves either. The arm behind it is the next section's.
- `check.mjs` ("His hands in the scenes") holds things every way round, facing every way, both hands, and fails if one is inside out, bent or off its arm.
- `BEND`, `SLANT`, the thumb and the elbows are by eye. Every pick-up was looked at in stills of the scenes played headless; the movement between them has not been judged by Finn.

## Your own arms (Finn, 2026-12-26)

Finn, of September's tire pump in Independent Study: "pump on the ground, 2 arms pumping. Make the arms actually look like legitimate first-person point of view, no floating arms, no nonsense. And then that's actually kind of something I want to fix across the game ... look at this long tube arm". Then: "The oiling the chain too."
It was: the forearm was one cylinder from the hand to wherever the scene said the elbow was, however far that was.

- `src/ownarm.js` is every arm seen from its owner's eyes, in all four stories and in Explore (aiming, the rod, the kendama, what you hold on foot, your arms on the bars). An upper arm of 0.3 m and a forearm of 0.265 m that never stretch, one skin round the bend of the elbow, a sleeve with a hem, from a shoulder beside and behind the eyes.
- What a scene gives as the elbow is only a hint of which way it bends. `createArm` finds the shoulder from the last `S.look`.
- A hand further off than an easy reach (0.47 m from the shoulder) is leaned after: the picture itself moves, up to 0.75 m (`MOST`), and back when the hand is done (`eyes.step`, in stage.js's `frame`). A hand moving about by less than 7 cm does not take the head along, and a kendama does not at all. Scenes need do nothing; one that sets the camera by itself, without `S.look`, gets no lean.
- Further than that the hand is not drawn out there by itself: it waits down by your side till the picture has got there (the cast on the desk, as the shot comes across the room). So put what is handed over within about 1.3 m of the eyes. Teddy stands nearer in `pack` for that.
- `stay: true` is for a picture that has to stay framed as it is while the hand goes all over it (the rag in chapter 7 of Seven Owners): no lean, only the shoulder goes.
- `other: true` is for an arm that is not yours, seen from outside: the cast on him at the desk (`plastered` in bikeMesh.js hides the figure's own forearm). Both scenes that use it, the window in 10 and the sunset in 9, had stopped with an error at that line until 2026-12-26.
- check.mjs measures the bones, the shoulder and the lean, near and far. Lengths, how far you lean and how fast are guesses, seen in stills only: the leaning has not been felt by Finn.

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

## The crude world wins him over

Finn, 2026-12-24, instead of "This is so bad. I love it.": "wow, I thought AI was better than this. And then ... honestly, it's pretty fun, though. Or, wait, this is chill. Like, doing, like, little tricks and stuff with the bike. You know, 180 or a backflip or something."
So (toy.js): "Wow." "I thought AI was better than this." with the hand; then the ramp stands on the path right on the way, tall enough (1.75 m) that a hop off it at an easy 7 m/s is time for a backflip or a 360, and the hint says how. The first trick landed gets "Honestly, it’s pretty fun, though.", the second
"Wait. This is chill." Whoever does none hears the first of those when the three kendama tricks are done. Ridden by script on 2026-12-24: a backflip and a 360 both land. Not felt by Finn yet.

## January, and the power cut

Chapters nine and ten (2026-12-24). Finn's: seasons, a helicopter to mend and lifts to start; the shared sunset ("fantastic"); the power cut ("so awesome", the moment the story builds to): "I'm on the bike, no cast, it's snowing. Awesome, alright", the hand looked at in first person, and himself seen through the window. Words, shots and numbers are Claude's. Finn has not played either yet.

- **Nine** (`ch9.js`, `ch9lifts.js`, `ch9sunset.js`): he asks for the seasons back, slower, and goes for a beer; six months go by on the laptop with only the cat to see it, and it stops in January. Steps `ask`, `january`, `lifts`, `up`, `sunset`. `lifts` is one free stretch: a coat from Murph's rack, bread from the baker's sled, the helicopter dug out (there is a patch of July under it), mended and flown, then four lifts, one job each. How far he is is kept in `note('nine', { coat, bread, dug, fixed, n })`, so it goes on from there.
- `D.stopped` is a set of lift names standing still (main.js asks it); `helifix.hold(true)` keeps the helicopter from being flown, `buried()` says so to flying.js. Both are let go as the step ends.
- **The sunset** is drawn once: the game's picture is on the laptop, and the same canvas is the window over his bed (`window2`), with his own street's roofs in front. So it is the same cloud for cloud. He never turns round. It is meant to be lovely and no more: the best sky is chapter twelve's.
- **The wrong forecast**: `D.forecast` is what the phone box says all through nine, the day before the storm, and the only time it is wrong. Chapter ten clears it. Nobody remarks on it. The box is shut in every other chapter; the two free parts of nine ask for it (`extras: { cozy: ['phone'] }`), and it rings as he comes by. Played headless 2026-12-24: it rings, and says those words.
- **Ten** (`ch10.js`, `ch10ride.js`, `ch10after.js`): `night`, `cut`, `ride`, `window`, `wake`, `smoke`, `morning`. One storm for both sides: `STORM` in `storm.js` (hour, month, wind, how thick, when the last flake falls); the snow, the wind and the lightning there are used by the room, the street and the ride alike. `lightsOut(D)` puts out every lamp and window in the world for as long as the step lasts.
- On the ride there is no way to fail or be late: the cat waits, the map has only home on it, and being lost sets him back on the road. In his red sweatshirt, not the coat: it is what the one asleep at the desk has on.
- The last of the way he really rode is kept as `note('track', points)`, and lies in the snow to his window that night and next morning. `blanket` and `track` in ch10after.js draw it.
- The lost glove in ten: on the windowsill at home, in the snow by his gate while he is in the game.
- What a free stretch's people say sits higher on the screen in nine (`over()` in ch9lifts.js), clear of the game's own prompts.

What Finn ran into while playing it, and what was done, chapter by chapter: [second-played.md](second-played.md).
