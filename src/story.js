// Story mode, missions and challenges (Finn, 2026-12-18: "I want to build out more missions and story mode. perhaps
// challenges?"). Nothing here draws: main.js calls tick() a few times a second, shows what it says, and marks the way.
//
// The story is a line of steps, told by Hal at the co-op, Dana at the bike shop and Mo out on the trails. Each step says
// something when it starts, has a goal, and is done when a test on the save comes true. Counting goals ("deliver two
// parcels") count from where the save stood when the step began (state.story.base), and are cut down to what is left
// to do on the map, so a save that has found every stash already isn't stuck.
// Challenges are one-off goals listed on the Book tab, each paying once. The alleycat is a race round four workshops in
// any order and back to the co-op inside a time, started from the co-op's Shop tab: the story's last step, then a
// challenge, and there to ride again whenever.
import { WORKSHOPS, SEGMENTS, SUMMITS, STASHES, PLATES, GARAGE, LITTER } from './world.js';
import * as world from './world.js';
import { PEOPLE, person } from './people.js';
import { BOOK } from './buildbook.js';
import { PARTS, resolve, fitOf } from './catalogue.js';
import { MAP_ID, MAPS } from './maps.js';
import { STATION, TABLES, KENDAMA, MINIGOLF, RANGE, COURSES, CATS } from './venues.js';
import { ACTS } from './awards.js';
import { openJobs } from './trailwork.js';
import { anglers } from './fishing.js';
import { launches } from './boats.js';
import { CAMPSITES } from './camp.js';
import { locals, next as nextLocal, stampsHere } from './locals.js';
import { LOCALS } from './localbook.js';
import * as repairs from './repairs.js';
import { FIRST_DAY } from './firstday.js';
import { prize } from './loot.js';
import * as US from './units.js';
import { LESSONS as BENCH, ALL_PAY, ALL_LUBE, ALL_SAID, AIR, apart } from './lessons.js';
import { quest, paid } from './pay.js';
import { placeOf } from './freight.js';

const SHOP = WORKSHOPS.findIndex(w => w.kind === 'shop');
const coop = WORKSHOPS[0], shop = WORKSHOPS[SHOP], mo = person('mo');
const keeper = w => w.keeper ? { x: w.keeper[0], z: w.keeper[1] } : { x: w.x, z: w.z };
// The sprint nearest the co-op: the first one Hal sends you down.
const first = SEGMENTS.filter(s => !s.lap).sort((a, b) => Math.hypot(a.pts[0] - coop.x, a.pts[1] - coop.z) - Math.hypot(b.pts[0] - coop.x, b.pts[1] - coop.z))[0];
const short = name => name.replace(/ sprint$/, '');

// The save's numbers that steps count from.
const tally = s => ({
  jobs: s.jobsDone.length, hidden: s.known.filter(i => WORKSHOPS[i].hidden).length, stashes: s.found.length, summits: s.summits.length,
  plates: s.plates.length, book: s.book.length, sold: Object.keys(s.sold ?? {}).length, tricks: s.tricks ?? 0, sprints: Object.keys(s.best).length,
  cats: s.alleycat?.won ?? 0, odo: s.odo ?? 0, litter: s.litter?.length ?? 0,
  // What awards.js has logged as done on this map (state.done): 'd:fishing', 'd:coffee', 'd:sprint:Pump track lap'...
  ...Object.fromEntries([...ACTS.map(a => a.id), 'sprint:Pump track lap'].map(id => [`d:${id}`, s.done?.[MAP_ID]?.[id]?.n ?? 0])),
});
// A step begun before a key was counted (a save from before it): count it from now.
const fill = (s, base) => { const t = tally(s); for (const k in t) base[k] ??= t[k]; return base; };
// A count goal: so many more than at the start of the step, or as many as are left.
const more = (key, need, total) => (s, base) => {
  const left = total == null ? need : Math.min(need, total - base[key]);
  return { got: Math.min(left, tally(s)[key] - base[key]), need: left };
};

// Done n more times on this map (awards.js ACTS ids).
const act = (id, need = 1) => { const count = more(`d:${id}`, need), per = ACTS.find(a => a.id === id)?.per; return per ? (s, base) => ({ ...count(s, base), per }) : count; };
// A count of things there are only so many of, cut down to what is still there to do: left(s) of them.
const upTo = (count, left) => (s, base) => { const c = count(s, base), need = Math.min(c.need, c.got + left(s)); return { ...c, got: Math.min(c.got, need), need }; };
// Stashes with a star to them (the grail frames, far out, have none), and trail jobs.
const plain = (q, i, s) => !q.grail && !s.found.includes(i);
const findStashes = need => upTo(more('stashes', need), s => STASHES.filter((q, i) => plain(q, i, s)).length);
const doJobs = need => upTo(act('trailwork', need), s => openJobs(s).length);
const asked = id => id === 'trailwork' ? doJobs(1) : act(id);
const soFar = c => c && c.need > 1 ? ` ${Math.round(c.got * (c.per ?? 1))}/${Math.round(c.need * (c.per ?? 1))}` : '';

// The passport's steps (locals.js): stamps from the locals of this island, counted from none, so any already in it count. The
// marker is the local, or the lead, nearest the co-op that is still open.
const areas = LOCALS[MAP_ID]?.length ?? 0;
const stamps = need => s => ({ got: Math.min(need, stampsHere(s)), need: Math.min(need, areas) });
const toLocal = (s, at) => { const n = nextLocal(s, at?.x ?? coop.x, at?.z ?? coop.z); return n && { x: n.x, z: n.z }; };
const localGoal = words => (s, at) => nextLocal(s, at?.x ?? coop.x, at?.z ?? coop.z)?.goal ?? words;

// who says it, where they are (for the marker), what they say, the goal, and the test: done(s, base, at) is true when
// the step is done, or count(s, base) gives { got, need }. at is the bike's position. pay is caps on finishing.
// Hal's story, on The Big Ring (Finn, 2026-12-25: "make the explore story better as well"). Hal rings you: nobody is ridden back to till the very end
// (`back1` and `back2` were only that), every step that is anywhere has a star, and none is a wall: Mo wants to see you near the par, not under it.
const BACK1 = { id: 'back1', who: 'Hal', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 5,
    say: `Not bad for a first go. Come back by when you're done, I've got work for you.` };
const lacks = (list, had) => (s, at) => { const [q] = list.map((q, i) => [q, i]).filter(([q, i]) => !q.grail && !had(s).includes(i)).map(([q]) => q).sort((a, b) => Math.hypot(a.x - (at?.x ?? 0), a.z - (at?.z ?? 0)) - Math.hypot(b.x - (at?.x ?? 0), b.z - (at?.z ?? 0))); return q && { x: q.x, z: q.z }; };
// A shed that is on no map: the star is a bit off it, on the co-op's side, so there is still something to find.
const shedNear = (s, at) => { const q = lacks(WORKSHOPS.map(w => w.hidden ? w : { ...w, grail: true }), v => v.known)(s, at); if (!q) return null; const d = Math.hypot(coop.x - q.x, coop.z - q.z) || 1; return { x: q.x + (coop.x - q.x) / d * 30, z: q.z + (coop.z - q.z) / d * 30 }; };
const NEAR_PAR = 1.15;
const TOWN_STORY = [
  { id: 'hello', who: '', chapter: 'New in town', goal: `Say hello at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), lube: 1,
    say: `You've moved to town with an old bike and not much else. The co-op on the main street is where everyone starts: Hal runs it.` },
  { id: 'chain', who: 'Hal', goal: 'Oil your chain',
    done: s => s.free || s.lubed > 0,
    say: `New in town? Welcome. That chain's as dry as toast. I've put a bottle of oil in your bag: press I, go to Carried, and it's there: Lube the chain. A drop a link.` },
  { id: 'sprint', who: 'Hal', goal: `Ride the ${short(first.name)} sprint to the end`, where: () => ({ x: first.pts[0], z: first.pts[1] }),
    done: (s, base) => tally(s).sprints > base.sprints || s.best[first.name] != null,   // ridden already, however long ago: a best time is kept once
    say: `Better. Now go and ride something. The ${short(first.name)} has a timed sprint: ride past the wooden post with one white band and keep going to the one with two. It's marked on your map.` },
  { id: 'stamp1', who: 'Hal', chapter: 'The passport', goal: 'Get your first passport stamp', hint: localGoal(''), where: toLocal, count: stamps(1), pay: 10,
    say: `Hal here, on the phone. Not bad for a first go, I could see the dust. Don't come back. Look in your bag: I put a passport in it while you were doing your chain. Every corner of these islands has somebody who knows it, and they'll send you to the good bits: what's hidden, who sells what, where to sit. See three things for one of them and they stamp it. Start with whoever's nearest, the star knows.` },

  { id: 'parcels', who: 'Hal', chapter: 'Odd jobs', goal: 'Deliver a parcel', count: more('jobs', 1),
    where: (s, at) => { const p = s.parcels?.[0], w = p ? placeOf(p.to) ?? WORKSHOPS[0] : [...WORKSHOPS].filter((w, i) => !w.hidden || s.known.includes(i)).sort((a, b) => Math.hypot(a.x - (at?.x ?? 0), a.z - (at?.z ?? 0)) - Math.hypot(b.x - (at?.x ?? 0), b.z - (at?.z ?? 0)))[0]; return keeper(w); },
    say: `Me again. Any shop has a parcel for some other shop. Ride up and they'll hand you one. The star's on the nearest shop, and then on whoever's waiting. It's how I got to know everybody. It's mostly how they got to know each other.` },
  { id: 'hidden', who: 'Hal', goal: 'Discover a hidden workshop', count: more('hidden', 1, WORKSHOPS.filter(w => w.hidden).length), where: shedNear, pay: 8,
    say: `Half the sheds out there aren't on any map. Old builders, hiding from their landlords. The landlords died years ago. Nobody's told them, because nobody can find them. I've put the star about where I'd look.` },

  { id: 'stamp2', who: 'Hal', chapter: 'Further out', goal: 'Get two stamps in the passport', hint: localGoal(''), where: toLocal, count: stamps(2), pay: 6,
    say: `You've one stamp, have you? One's a holiday. Go out to another corner and get talking. And listen when they tell you about a shed: some of those keepers have a room out the back, and they only open it if a friend sent you.` },
  { id: 'dana', who: 'Hal', chapter: 'Across the street', goal: `Meet Dana at ${shop.name}`, where: () => keeper(shop), near: () => keeper(shop),
    say: `If you're ever back in town: you've seen the new place across the street? ${shop.name}. Dana's all right, but it's shiny stuff in boxes over there. Go and say hi. Don't let her sell you carbon.` },
  { id: 'modern', who: 'Dana', goal: 'Fit a part made in 2005 or later', pay: 4,
    done: s => Object.values(resolve(s.build)).some(p => p?.year >= 2005 && p.id !== 'none'),
    say: `Hal's lovely, but his shelf is older than both of us. Put one part on that bike made this century. Just one. I won't tell him.` },
  { id: 'book', who: 'Hal', goal: 'Build a bike from the build book', where: () => ({ x: GARAGE.x, z: GARAGE.z }), count: more('book', 1, BOOK.length), pay: 6,
    say: `Saw what Dana put on you. Fine. Now build something with a bit of soul. The build book (I, then the Book tab) has kinds of bike worth building. Build any one of them. Your garage is a good place to think about it. So's anywhere.` },

  { id: 'garage', who: 'Hal', chapter: 'A garage of your own', goal: 'Keep a bike in your garage', where: () => ({ x: GARAGE.x, z: GARAGE.z }),
    done: s => (s.garage?.length ?? 0) > 0, pay: 5,
    say: `You've got more parts than the co-op now. The garage up the street is empty and the key's yours. Leave the bike you're on in it and ride out on your spare parts, or the other way round.` },
  { id: 'sell', who: 'Hal', goal: 'Sell a bike to someone who wants one', count: more('sold', 1, PEOPLE.filter(p => p.role === 'buyer').length), pay: 8,
    where: s => { const b = PEOPLE.filter(p => p.role === 'buyer' && !s.sold?.[p.id]); return b[0] && { x: b[0].x, z: b[0].z }; },
    say: `People keep asking me for bikes. There are riders out by the sprints who want one built: talk to them, build what they ask for, keep it in your garage and take their money.` },

  { id: 'stashes', who: 'Hal', chapter: 'Out in the woods', goal: 'Find two things hidden in boxes', count: findStashes(2), where: lacks(STASHES, s => s.found),
    say: `Every old rider on this island put parts by in a box somewhere, and forgot where. I did. They're at the ends of things: a lookout, a camp, the top of a lift. I've drawn you a star for the nearest. Two will do. Leave some for whoever's next.` },
  { id: 'summits', who: 'Hal', goal: 'Reach a summit', count: more('summits', 1, SUMMITS.length), pay: 6, where: lacks(SUMMITS, s => s.summits),
    say: `Now get up high. There's a cairn on the top. Put a stone on it, or take one off. I think it's meant to stay about the same.` },
  { id: 'stamp4', who: 'Hal', chapter: 'All four winds', goal: 'Get four stamps in the passport', hint: localGoal(''), where: toLocal, count: stamps(4), pay: 10,
    say: `From up there you can see how much you haven't been to. North, east, south, west: four stamps. Take the trains, take a boat, take your time.` },
  ...(mo ? [
    { id: 'mo', who: 'Hal', goal: `Find Mo at the ${short(mo.segment)}`, where: () => mo, near: () => mo,
      say: `Mo's been telling everyone nobody beats Mo's time on the ${short(mo.segment)}. Mo's down at the start of it most days. Go and introduce yourself.` },
    { id: 'gold', who: 'Mo', goal: `Ride the ${short(mo.segment)} close to par`, where: () => { const s = SEGMENTS.find(q => q.name === mo.segment); return { x: s.pts[0], z: s.pts[1] }; },
      done: s => s.golds.includes(mo.segment) || s.best?.[mo.segment] <= SEGMENTS.find(q => q.name === mo.segment).par * NEAR_PAR, pay: 6,
      say: `You? On that? Ride the ${short(mo.segment)} somewhere near par and then we'll talk. I'm not saying under. I'm not a monster. I've been under, though. I'll mention that again.` },
    { id: 'tricks', who: 'Mo', goal: 'Land five tricks, anywhere', count: more('tricks', 5),
      say: `Huh. Quick. But can you ride with any style? Five tricks, wherever you like: a wheelie, a manual, a skid, a whip, big air. A skid counts. A skid's just a trick that's given up.` },
  ] : []),
  { id: 'alleycat', who: mo ? 'Mo' : 'Hal', chapter: 'The alleycat', goal: `Win an alleycat: start it from ${coop.name}'s Shop tab`, where: () => keeper(coop),
    count: more('cats', 1),
    say: `Right. Hal runs an alleycat: four workshops for checkpoints, any order you like, then back to the co-op before the time's up. Start it from the co-op's Shop tab. See you out there.` },
  { id: 'end', who: 'Hal', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 49,
    say: `${mo ? 'You beat Mo! Mo is telling everyone it was a fluke.' : 'You did it!'} One last thing, and this one I can't do on the phone. Come back to the co-op.` },
];
// The town story as it was before the passport (2026-12-21): a save from then with no step id is moved to the same step.
const TOWN_WAS = ['hello', 'chain', 'sprint', 'back1', 'parcels', 'hidden', 'back2', 'dana', 'modern', 'book', 'garage', 'sell', 'stashes', 'summits', ...(mo ? ['mo', 'gold', 'tricks'] : []), 'alleycat', 'end'];
const TOWN_GONE = { back1: 'stamp1', back2: 'stamp2' };      // steps taken out on 2026-12-25: a save on one goes on to the one after it
// Every other island (Finn, 2026-12-21: "if you made your way to an area, if the people there had quests"): Hal's story is told once,
// at home on Four Winds. Out here the locals are the story: meet one, see their three things, and fill the island's page.
const here = MAPS[MAP_ID].name;
const VISIT_STORY = MAP_ID === 'fourwinds' || !areas ? null : [
  { id: 'meet', who: '', chapter: `A page for ${here}`, goal: 'Meet one of the locals', hint: localGoal(''), where: toLocal,
    done: s => locals().some(a => s.areas?.[a.id]?.met),
    say: `A new island, and an empty page in the passport. There are ${areas} corners to ${here}, each with somebody who knows it: they'll send you to what's worth seeing, then stamp your book. The star is on the nearest.` },
  { id: 'first', who: '', goal: `Get a stamp on ${here}`, hint: localGoal(''), where: toLocal, count: stamps(1), pay: 5,
    say: `Three things to see, one at a time, then back for the stamp. Whatever else you do on the way counts too: eight different things done on an island earns its own stamp.` },
  { id: 'half', who: '', goal: `Get two stamps on ${here}`, hint: localGoal(''), where: toLocal, count: stamps(2), pay: 5,
    say: `That's one corner known. Try the next. Sheds that nobody's put on a map sometimes keep a room out the back, for people a friend has sent.` },
  { id: 'all', who: '', chapter: 'The whole island', goal: `Every local's stamp on ${here}`, hint: localGoal(''), where: toLocal, count: stamps(99), pay: 10,
    say: `Halfway round, or near it. ${areas} stamps and you can call yourself no stranger here.` },
];
// Starling Island, the starting island (Finn, 2026-12-21: "a little starting island with a tutorial ... once some little story
// tutorial missions are complete, you can just like get a pass to take the train"). Then (same day: "the errands and the
// challenges and the exploration on this island ... should be like a story of sorts, and you complete something that sort of
// introduces you to each task as you go around the island. Those missions should be prompted ... main quests, side quests"):
// the story goes round the island, each step showing one thing the game is made of (a light bought and fitted before the first night
// comes, a coffee off the bike, a cat, stashes, a summit and a shed up there, a parcel, the hidden kiosk, a rider to hang out with),
// and ends with the rail pass. Side quests (ISLAND_SIDE, below) open as it goes, each from someone on the island, each the
// first go at one of the games and pastimes.
const home = MAPS.fourwinds.name;
// The words for a button: on a controller, on a phone's on-screen buttons, or on the keys.
const B = (pad, touch, p, t, k) => touch ? t : pad ? p : k;
const near = (list, p) => [...list].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
const hut = near(WORKSHOPS.filter(w => !w.kind && !w.hidden), SUMMITS.reduce((a, b) => (b.asl > a.asl ? b : a), SUMMITS[0] ?? { x: 0, z: 0, asl: 0 }) ?? coop);
const top = SUMMITS.length && hut ? near(SUMMITS, hut) : null;
const kiosk = WORKSHOPS.find(w => w.hidden);
const WALT = near(anglers(), keeper(coop)), walt = () => WALT;   // whoever fishes nearest the co-op when the map loads: he may move (repairs.js)
const isle = MAP_ID === 'tutorial';
const ISLAND_STORY = !isle ? [] : [
  ...TOWN_STORY.slice(0, 3),
  { ...BACK1, pay: 8 },        // enough for the light and the coffee after it
  { id: 'light', who: 'Hal', chapter: 'Before dark', goal: `Buy a light at ${coop.name} and fit it`, where: () => keeper(coop), pay: 3,
    hint: s => ['light', 'headlamp'].some(k => Object.keys(s.owned[k] ?? {}).some(id => id !== 'none')) ? 'Put your light on: Parts, then Bike, Accessories' : null,
    done: s => s.free || ['light', 'headlamp'].some(k => (s.build[k] ?? 'none') !== 'none'),
    say: (pad, touch) => `First thing, get yourself a light: there's two on my Shop tab, for the bars or for your head. Buy one, then under Bike, Accessories, ${B(pad, touch, 'Cross', 'tap', 'click')} it to put it on. Everything you find or buy goes on the bike like that.` },
  { id: 'coffee', who: 'Hal', chapter: 'Off the bike', goal: 'Get a coffee from the corner store and drink it', where: () => world.STORE, count: act('coffee'), pay: 2,
    say: (pad, touch) => `That's you set for later. Night will come round, it always does. You can take a room at the Harbour Inn, which washes the mud off you too, or sleep on the couch in your garage yard, or camp out, or stay up and ride: it's lovely out there with a light. Now, coffee. The corner store's just past the café. Stop at its door and ${B(pad, touch, 'tap Triangle', 'press Act', 'press Enter')} to shop: a coffee to go is cheap. Then, stopped, ${B(pad, touch, 'tap Triangle', 'Act', 'Enter')} again hops you off, and the bag (${B(pad, touch, 'Square', 'Bag', 'Tab')}) has it. Hold the sip to drink. Coffee puts a bit of go in your legs.` },
  { id: 'cat', who: 'Hal', goal: 'Say hello to a cat', where: () => CATS[0] && { x: CATS[0].x, z: CATS[0].z }, count: act('cat'),
    say: `Every building on the island has a cat, and they're nosy. Stop by one and wait a moment: it'll come and say hello. The corner store sells treats, if you want a friend for the ride.` },
  { id: 'stashes', who: 'Hal', chapter: 'Round the island', goal: 'Find two things hidden in boxes', count: findStashes(2),
    where: s => { const st = near(STASHES.filter((q, i) => !s.found.includes(i) && !q.grail), keeper(coop)); return st && { x: st.x, z: st.z }; },
    say: (pad, touch) => `Old riders put parts by in boxes all over this island and forgot where. Look at the ends of things: a lookout, a camp, the top of a lift. Stop by one, open it, and it's yours, in your parts (${B(pad, touch, 'tap Create', 'Parts, along the top', 'I')}) to put on. I've a fair idea where one is: follow the star. Find two.` },
  ...(top ? [{ id: 'summits', who: 'Hal', goal: 'Reach the top of Lookout Hill', where: () => top, done: (s, base) => tally(s).summits > base.summits || s.summits.includes(SUMMITS.indexOf(top)), pay: 3,
    say: (pad, touch) => `Now get up high. Lookout Hill is the big one: there's a chair up it, or a road round the back, and two good ways down. The map (${B(pad, touch, 'hold Create', 'Map, along the top', 'M')}) shows the way. If you pedal it, sit down and save your legs; stand for the steep bits.` }] : []),
  ...(hut ? [{ id: 'hut', who: 'Hal', goal: `Look in at ${hut.name}`, where: () => keeper(hut), near: () => keeper(hut), pay: 2,
    say: (pad, touch) => `While you're up there, ${hut.name} is just off the top. Every shed out on the trails sells something different, and their Shop tab has the weather coming. ${B(pad, touch, 'Triangle', 'Act', 'Enter')} by the shopkeeper.` }] : []),
  { id: 'parcels', who: 'Hal', goal: 'Deliver a parcel', count: more('jobs', 1),
    say: `Caps don't grow on trees. There's always a parcel at my counter for one of the shacks round the island. Take it, and the star shows you where it goes.` },
  ...(kiosk ? [{ id: 'hidden', who: 'Hal', chapter: 'Off the map', goal: 'Find the hidden kiosk on Ledge Point', count: more('hidden', 1, 1), pay: 4,
    where: () => ({ x: kiosk.x + (coop.x - kiosk.x) * 0.1, z: kiosk.z + (coop.z - kiosk.z) * 0.1 }),
    say: `Not every shed is on the map. There's a kiosk out on Ledge Point, on the slickrock, that sells hubs and brakes to whoever finds it. Ride round out there till you do.` }] : []),
  { id: 'hang', who: 'Hal', chapter: 'Locals', goal: 'Hang out with a rider', count: act('hangout'), pay: 3,
    say: (pad, touch) => `You'll have seen other riders about. Stopped, with one riding by, ${B(pad, touch, 'Triangle', 'Act', 'Enter')} calls them over: share a beer or a smoke, or just chat. Get to know them and they'll tell you where things are.` },
  { id: 'pass', who: 'Hal', chapter: 'The rail pass', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 5,
    then: s => { s.pass = true; },
    say: `That's the island done, near enough. Come back to the co-op: I've got something for you.` },
  ...(STATION ? [{ id: 'station', who: 'Hal', goal: `Ride to ${STATION.name}`, where: () => STATION, near: () => STATION,
    say: `Here: a rail pass. The train over the causeway goes to ${home}, the big island, and from there to all the others. The station's down by the harbour. Bring the bike. Anything you've not done here will keep.` }] : []),
];
// The island's story as it was first built (2026-12-21): a save from then is moved to the same step by its id.
const ISLAND_WAS = ['hello', 'chain', 'sprint', 'back1', 'stashes', 'summits', 'parcels', 'pass', 'station'];

// Side quests on Starling Island: each opens once the story (or another side quest) has got past `after`, is said by `who`
// (one opened every dozen seconds or so, so each can be read), sits on the map's Missions tab, and pays once.
const dana = () => keeper(shop);
const pump = SEGMENTS.find(q => q.lap);
const camp0 = () => CAMPSITES.length ? near(CAMPSITES, keeper(coop)) : null;
const dee = () => anglers().find(a => a !== walt());
const fernLaunch = () => { const w = walt(); return w && launches().length ? near(launches(), w) : null; };
const ISLAND_SIDE = !isle ? [] : [
  mo && { id: 'tricks', who: 'Mo', after: 'sprint', goal: 'Land five tricks', where: () => ({ x: mo.x, z: mo.z }), count: act('tricks', 5), pay: 3,
    say: (pad, touch) => `You're the new one? Mo. Hal sends everyone down this sprint. Show me some style: five tricks. Coast and lean back (${B(pad, touch, 'the stick back', 'Lean', 'Z')}) for a manual, ${B(pad, touch, 'Circle', 'Hop', 'Space')} to hop, the back brake hard for a skid, steer in the air for a whip.` },
  shop && { id: 'modern', who: 'Dana', after: 'back1', goal: 'Fit a part made in 2005 or later', where: dana, pay: 4,
    done: s => s.free || Object.values(resolve(s.build)).some(p => p?.year >= 2005 && p.id !== 'none'),
    say: `Hi! Dana, ${shop.name}, two doors along from Hal. His shelf is older than both of us. Put one part on that bike made this century: mine's the shelf with new stuff. I won't tell him.` },
  shop && { id: 'school', who: 'Dana', after: 'back1', goal: `Ask at Dana's bench how bikes work, if you like`, where: dana, pay: 2, done: s => !!s.side?.bench,
    say: `There's a bench at the side of my shop, and I'll show anybody anything on it. Tyres, brakes, why your gears won't click. Or buy a whole one off the floor and never think about it. It rides exactly the same.` },
  TABLES[0] && { id: 'dominoes', who: TABLES[0].rival, after: 'coffee', goal: `Play ${TABLES[0].rival} at dominoes`, where: () => TABLES[0], count: act('dominoes'), pay: 3,
    say: (pad, touch) => `New face! I'm ${TABLES[0].rival}, I'm outside the café most days with a box of bones. Sit down for a game: ${B(pad, touch, 'Triangle', 'Act', 'Enter')} by the table. Seven each, match the ends, first out wins.` },
  MINIGOLF && shop && { id: 'minigolf', who: 'Dana', after: 'cat', goal: 'Sink a hole of mini golf', where: () => MINIGOLF, count: act('minigolf'), pay: 2,
    say: (pad, touch) => `I do the mini golf by the harbour on my lunch. Six holes, felt and timber rails. Aim, ${B(pad, touch, 'Cross', 'Hit', 'Space')} starts the meter running, again to hit. Go and sink one.` },
  COURSES[0] && !COURSES[0].wild && { id: 'discgolf', who: 'Hal', after: 'stashes', goal: 'Play a hole of disc golf', where: () => ({ x: COURSES[0].holes[0].tee[0], z: COURSES[0].holes[0].tee[1] }), count: act('discgolf'), pay: 2,
    say: (pad, touch) => `There's a disc golf course out past the edge of town. ${B(pad, touch, 'Triangle', 'Act', 'Enter')} at the first tee. ${pad ? 'Pull the right stick back for power, tip it to curve, flick it forward to throw.' : touch ? 'Drag back for power and let go to throw.' : 'Drag the mouse back for power and flick it forward to throw.'} Into the chains.` },
  RANGE && mo && { id: 'range', who: 'Mo', after: 'stashes', goal: 'Knock a can down at the range', where: () => ({ x: RANGE.mat[0], z: RANGE.mat[1] }), count: act('shooting'), pay: 2,
    say: (pad, touch) => `Bet you can't shoot either. The slingshot range is by the sprints: ${B(pad, touch, 'Triangle', 'Act', 'Enter')} on the mat. Hold to draw, let go to shoot; the marks under the dot are for the far cans.` },
  RANGE && mo && { id: 'biathlon', who: 'Mo', after: 'range', goal: 'Race the biathlon', where: () => ({ x: RANGE.mat[0], z: RANGE.mat[1] }), count: act('biathlon'), pay: 3,
    say: `All right, you can shoot. Now do it out of breath: the biathlon. Ride round the red flag and back to the mat, then five stones at five cans. Every can left standing costs you.` },
  pump && mo && { id: 'pump', who: 'Mo', after: 'summits', goal: 'Ride a lap of the pump track', where: () => ({ x: pump.pts[0], z: pump.pts[1] }), count: act('sprint:Pump track lap'), pay: 3,
    say: (pad, touch) => `There's a pump track up on the Green, behind the shops. Don't pedal it: press ${B(pad, touch, 'Square', 'Pump', 'Shift')} into each dip and let go over each crest, and the bike goes faster on its own. One lap, past the post and round to it again.` },
  PLATES.length && mo && { id: 'plate', who: 'Mo', after: 'summits', goal: 'Find a race plate', count: more('plates', 1, PLATES.length), pay: 2,
    say: `The old Little Ringham Fat Tire Classic ran round here. They nailed the race plates to trees by the trails and never took them down. Ride slow through the woods and look. Find one.` },
  // Fishing was two steps of the story at first (Finn, 2026-12-21: it "should not be main story quest related ... at least on the
  // Starling Island"); nothing else waits for it.
  anglers().length && { id: 'fish', who: 'Hal', after: hut ? 'hut' : 'stashes', goal: `Land a fish: ${walt().name} knows where`, where: walt, count: act('fishing'), pay: 3,
    say: (pad, touch) => `If you fancy it, Walt's down by the water most days with a rod, and you've got that old push-button rod on the bike. Stop by the water and ${B(pad, touch, 'tap Triangle', 'press Act', 'press Enter')}: Go fishing. Hold ${B(pad, touch, 'Cross', 'Cast', 'Space')} to load the rod and let go to cast. When ${B(pad, touch, 'Square', 'Set', 'R')} comes up big in the middle, press it. Reel while it rests, not while it runs.` },
  KENDAMA && anglers().length && { id: 'kendama', who: () => walt().name, after: 'parcels', goal: 'Land a kendama trick at the bench', where: () => KENDAMA, count: act('kendama'), pay: 2,
    say: (pad, touch) => `When they're not biting I play kendama on the bench up the bank. ${B(pad, touch, 'Triangle', 'Act', 'Enter')} there. One button tosses it, the stick turns the ken to catch: centred the big cup, back the spike.` },
  fernLaunch() && { id: 'canoe', who: () => walt().name, after: 'parcels', goal: 'Paddle a canoe 650 ft', where: () => fernLaunch(), count: act('boat', 198), pay: 3,
    say: (pad, touch) => `There's a canoe upside down on the bank of the pond. Free to anyone. ${B(pad, touch, 'Triangle', 'Act', 'Enter')} by it and the bike goes across the thwarts. Paddle with the stick, a sweep turns you, and you can fish from it too.` },
  anglers().length && { id: 'litter', who: () => walt().name, after: kiosk ? 'hidden' : 'parcels', goal: 'Pick up five bits of litter', count: upTo(more('litter', 5), s => LITTER.length - (s.litter?.length ?? 0)), pay: 3,
    say: `People leave cans and wrappers by the trails and it breaks my heart. Ride or walk over them slow and they're yours. Pick up five: a beer can's an empty to shoot at, too.` },
  dee() && { id: 'birds', who: () => walt().name, after: 'hang', goal: 'Name a bird', where: dee, count: act('birds'), pay: 2,
    say: `My friend ${dee().name} fishes the other pond and knows every bird on the island. You've got binoculars in the bag: hop off, get them out and hold a bird in the middle till you know it. Or just stop and listen.` },
  dee() && { id: 'photo', who: () => dee().name, after: 'birds', goal: 'Take a photo', where: dee, count: act('photo'), pay: 2,
    say: `Nice! Now get a picture. The camera's in the bag on foot: a deer, a goose, a cat or the bike leant on a tree, whatever looks good. They go in your album, and on the garage wall if you like.` },
  openJobs({}).length && { id: 'trail', who: 'Hal', after: 'parcels', goal: 'Finish a trail job', where: s => { const o = openJobs(s), d = near(o.some(j => j.kind === 'deadfall') ? o.filter(j => j.kind === 'deadfall') : o, keeper(coop)); return d && { x: d.x, z: d.z }; }, count: doJobs(1), pay: 3,
    say: (pad, touch) => `A tree's come down across a trail. Buy a saw (any shop, under Supplies), ride up to the tree and ${B(pad, touch, 'Triangle', 'Act', 'Enter')}, then ${B(pad, touch, 'Cross', 'the button', 'Space')} to saw it out. There are mud holes to armour and jumps to dig too.` },
  camp0() && { id: 'camp', who: 'Hal', after: 'hang', goal: 'Make camp for the night', where: () => { const c = camp0(); return { x: c.x, z: c.z }; }, count: act('camp'), pay: 4,
    say: (pad, touch) => `Ever slept out? I sell a tarp or a tent and a sleeping bag. Pack them, ride out to a camp with a fire ring and, stopped on the grass, ${B(pad, touch, 'Triangle', 'Act', 'Enter')}: Make camp. Sit by the fire, sleep till morning, ride out rested.` },
].filter(Boolean);
export const SIDE = paid(ISLAND_SIDE);
// In a game on the first chapter (firstday.js) the work orders are the story, and what the older one led you through comes as side quests.
const ASKED = repairs.ASKS.map(q => q.count ? { ...q, count: asked(q.count === true ? 'sprint' : q.count) } : q);
const ORDER_SIDE = paid(MAP_ID !== FIRST_DAY.map ? ASKED : [...Object.entries(FIRST_DAY.sides).map(([id, after]) => ({ ...ISLAND_STORY.find(q => q.id === id), after })).filter(q => q.id), ...ISLAND_SIDE, ...ASKED].map(q => FIRST_DAY.sideSays[q.id] ? { ...q, say: FIRST_DAY.sideSays[q.id] } : q));
// What is learnt at Dana's bench (lessons.js) counts as side quests: a job there is open once you pick it, never by itself.
const TAUGHT = !isle || !shop ? [] : paid(BENCH).map(l => ({ ...l, who: 'Dana', goal: l.goal ?? l.name, where: () => l.home ? { x: GARAGE.x, z: GARAGE.z } : null }));
export const SIDES = [...SIDE, ...TAUGHT];
const sides = s => [...(repairs.on(s) ? ORDER_SIDE : SIDE), ...TAUGHT];
export const STORY = paid(MAP_ID === 'tutorial' ? ISLAND_STORY : VISIT_STORY ?? TOWN_STORY);
const ISLAND_LAST = { who: 'Hal', say: `Press Enter at the station for the train to ${home}. Come back and see us some time: anything you've not done here is on the map's Missions tab.` };
const VISIT_LAST = { who: '', say: `Every corner of ${here}, seen and stamped. Do eight different things here for the island's own stamp and the page is full. The next island is a ticket away at the station.` };
export const LAST = MAP_ID === 'tutorial' ? ISLAND_LAST : VISIT_STORY ? VISIT_LAST : { who: 'Hal', say: `That's the town won over. The caps are from all of us. And I found this behind the counter, when I moved the counter. It's a card. Have a look out in the yard.` };

// Challenges: one-off goals with a cap prize, on the Book tab. rec is state.records (the longest manual and so on),
// ride is this ride's journal entry.
export const CHALLENGES = paid([
  { id: 'manual', name: 'Manual 100 ft', pay: 5, test: (s, r) => r.manual >= 100 / US.FT },
  { id: 'wheelie', name: 'Wheelie 300 ft', pay: 5, test: (s, r) => r.wheelie >= 300 / US.FT },
  { id: 'skid', name: 'Skid 100 ft', pay: 3, test: (s, r) => r.skid >= 100 / US.FT },
  { id: 'air', name: 'Two seconds of air', pay: 5, test: (s, r) => r.air >= 2 },
  { id: 'speed', name: '35 mph with both wheels down', pay: 5, test: (s, r) => r.speed >= 35 * US.MI / 1000 },
  { id: 'km', name: '12 miles in one ride', pay: 8, test: (s, r, ride) => ride.km >= 12 * US.MI / 1000 },
  { id: 'climb', name: '1,300 ft climbed in one ride', pay: 8, test: (s, r, ride) => ride.climb >= 1300 / US.FT },
  { id: 'golds', name: 'Three sprints under par', pay: 6, test: s => s.golds.length >= 3 },
  { id: 'summits', name: 'Every summit', pay: 10, test: s => s.summits.length >= SUMMITS.length },
  { id: 'stashes', name: 'Twenty-five finds', pay: 8, test: s => s.found.length >= Math.min(25, STASHES.length) },
  { id: 'plates', name: 'Five race plates', pay: 5, test: s => s.plates.length >= Math.min(5, PLATES.length) },
  { id: 'parcels', name: 'Ten parcels delivered', pay: 8, test: s => s.jobsDone.length >= 10 },
  { id: 'helped', name: 'Help three riders broken down by the trail', pay: 6, test: s => (s.helped || 0) >= 3 },
  { id: 'book', name: 'Five kinds of bike in the build book', pay: 8, test: s => s.book.length >= 5 },
  { id: 'garage', name: 'Three bikes in the garage', pay: 5, test: s => (s.garage?.length ?? 0) >= 3 },
  { id: 'sold', name: 'Three bikes sold', pay: 10, test: s => Object.keys(s.sold ?? {}).length >= 3 },
  { id: 'cat', name: 'An alleycat with a minute to spare', pay: 10, test: s => s.alleycat?.spare >= 60 },
  // Iced out: the four bling pieces (world.ICED), from any maps. Owned in the rider's save, so it counts across maps.
  { id: 'iced', name: 'Iced out: the bust-down bike, the grill, the gold watch and the diamond socks', pay: 20,
    test: s => 'iced-out-bust-down' in (s.owned?.frame ?? {}) && ['grill', 'rolex', 'diamond-socks'].every(id => s.closet?.includes(id)) },
]);

// The first ride (Finn, 2026-12-20, from the next batch: "a first-ride tutorial"): six short lessons before the story starts,
// each a goal on the objective line, taught as you ride. They run once per rider (state.learnOn, the one you are on by its id, '' when
// done, in the rider's save; saves from before 2026-12-23 have state.learn, a count along LESSONS_WERE): a rider
// with more than 300 m on the odometer when this came in skips them, and the pause menu can skip them too.
// ev is what main.js has seen since the lesson began: { stood (s), kept (s), pumps, hops, stops, off, on }. pad: only with a controller. say(pad) picks the buttons.
// say(pad, touch): the words for a controller, for the on-screen buttons of a phone (touch.js), or for the keys.
export const LESSONS = paid([
  { id: 'ride', goal: 'Ride 300 ft down the street', test: (s, ev, base) => (s.odo ?? 0) - base.odo >= 300 / US.FT,
    say: (pad, touch) => (touch ? 'Push the stick at the bottom left up to pedal, and to the side to steer.'
      : pad ? 'Cross (or the left stick pushed forward) pedals, the left stick steers.' : 'W pedals, A and D steer.') + ' The bike leans into a turn the way a real one does: ease it over.' },
  { id: 'keep', pad: true, goal: 'Tap Cross twice and let go: keep rolling for 4 seconds', test: (s, ev) => ev.kept >= 4,
    say: () => 'Two quick taps of Cross and the pedals keep turning by themselves, so there is nothing to hold down. Cross once more stops them, and so does touching a brake.' },
  { id: 'stand', goal: 'Ride standing up for 4 seconds', test: (s, ev) => ev.stood >= 4,
    say: (pad, touch) => `Hold ${touch ? 'Pump' : pad ? 'Square' : 'Shift'} to stand on the pedals. Standing is the sprint: more power, but the legs bar over your speed empties fast. Sitting down saves them.` },
  { id: 'pump', goal: 'Pump three times', test: (s, ev) => ev.pumps >= 3,
    say: (pad, touch) => `Each tap of ${touch ? 'Pump' : pad ? 'Square' : 'Shift'} is one push of the legs into the bike. Tap it as you roll down into a dip and you gain speed for free; over a crest it costs you.` },
  { id: 'hop', goal: 'Hop twice', test: (s, ev) => ev.hops >= 2,
    say: (pad, touch) => `${touch ? 'Pump slid upward' : pad ? 'Circle' : 'Space'} hops: a tap for a small one, held for a big one. Hop over logs, roots and the smaller rocks.` },
  { id: 'stop', goal: 'Get up to 10 mph, then brake to a stop', test: (s, ev) => ev.stops >= 1,
    say: (pad, touch) => `${touch ? 'Front and Rear are the brake levers: the higher your finger on one, the harder it pulls' : pad ? 'L2 is the front brake, R2 the rear' : 'S pulls both brakes; C is the front alone, X the rear'}. Pull the rear hard and it locks into a skid. Stopped, a foot goes down.` },
  { id: 'off', goal: 'Hop off the bike, then get back on', test: (s, ev) => ev.off && ev.on, pay: 3,
    say: (pad, touch) => `Stopped, ${touch ? 'Act' : pad ? 'a tap of Triangle' : 'Enter'} gets you off to walk about: your bag, the camera, a beer, a game. The same button does whatever is in front of you on foot, and ${touch ? 'Hop' : pad ? 'Cross' : 'Space'} jumps. Walk back to the bike and ${touch ? 'Act' : pad ? 'Triangle or Circle' : 'E or Enter'} gets you on.` },
]);
const LESSONS_WERE = ['ride', 'stand', 'pump', 'hop', 'stop', 'off'];
let onPad = false;                          // a controller is in use, as tick() was last told
const lessonsFor = s => LESSONS.filter(l => !l.pad || l.id === s.learnOn || onPad && s.settings?.easyPedal !== false);
function lessonsDone(s) {
  s.learnOn ??= (s.learn ?? ((s.odo ?? 0) > 300 || (s.story?.step ?? 0) > 0 ? 99 : 0)) >= LESSONS_WERE.length ? '' : LESSONS_WERE[s.learn ?? 0];
  return !s.learnOn;
}
export const learning = s => !lessonsDone(s);
export function skipLessons(s) { s.learnOn = ''; s.learn = 99; }   // the count too, for a page of the game from before
// On to the lesson after this one, over any that is not for what you are holding.
function nextLesson(s) {
  const k = LESSONS.findIndex(l => l.id === s.learnOn), l = LESSONS.slice(k + 1).find(q => lessonsFor(s).includes(q));
  if (l) s.learnOn = l.id; else skipLessons(s);
}
const lessonAt = s => { const list = lessonsFor(s); return `${list.findIndex(l => l.id === s.learnOn) + 1}/${list.length}`; };

const whoOf = q => typeof q.who === 'function' ? q.who() : q.who;
const sayOf = (q, pad, touch, s) => typeof q.say === 'function' ? q.say(pad, touch, s) : q.say;
// The save's place in the story. A step is kept by its id too (st.id), so a story that gains steps keeps a save on the one it
// was on; a save from before that is placed by the island's first list.
function story(s) {
  const st = s.story ??= { step: 0, base: tally(s), said: -1 };
  st.id ??= (isle ? ISLAND_WAS : TOWN_WAS)[st.step] ?? (st.step > 0 ? '#done' : null);
  if (isle && st.id === 'fit') st.id = 'summits';   // a step the light's took the place of (2026-12-21)
  if (isle && (st.id === 'walt' || st.id === 'fish')) {   // on the fishing, a side quest since: on to the parcel
    st.id = 'parcels'; st.step = STORY.findIndex(q => q.id === 'parcels'); st.said = -1; st.base = tally(s);
  }
  if (!isle && TOWN_GONE[st.id]) { st.id = TOWN_GONE[st.id]; st.step = STORY.findIndex(q => q.id === st.id); st.said = -1; st.base = tally(s); }
  if (st.id && STORY[st.step]?.id !== st.id) {
    const k = st.id === '#done' ? STORY.length : STORY.findIndex(q => q.id === st.id);
    if (isle && k >= 0 && st.step > k) {                  // past the fishing when it was in the story: not asked for again
      const sd = s.side ??= { on: {}, done: [] };
      if (!sd.done.includes('fish')) sd.done.push('fish');
    }
    if (k >= 0) { st.step = k; st.said = k; }
    else { Object.assign(st, { step: 0, id: STORY[0].id, base: tally(s), said: -1 }); }   // a save in Hal's story on an island that now has its own
  }
  fill(s, st.base);
  return st;
}

// One step of the story, with its goal as words and its progress. null once the story is over.
export function current(s, at) {
  if (!lessonsDone(s)) { const l = LESSONS.find(q => q.id === s.learnOn); return { ...l, who: '', chapter: 'First ride', n: -1, progress: ` (${lessonAt(s)})`, target: null }; }
  if (repairs.on(s)) return repairs.current(s, at);
  const st = story(s);
  const step = STORY[st.step];
  if (!step) return null;
  const c = step.count?.(s, st.base);
  const hint = step.hint?.(s, at);            // a passport step's goal is the lead or the local it is on now
  return { ...step, goal: hint || step.goal, who: whoOf(step), n: st.step, progress: hint ? '' : soFar(c) || '', target: step.where?.(s, at) ?? null };
}

// Called a few times a second with the bike's position and this ride. Moves the story on and pays out, and returns
// what to show: [{ kind: 'say' | 'done' | 'challenge', who, text, goal, pay }].
export function tick(s, at, ride, ev = {}, pad = false, touch = false) {
  const out = repairs.letter(s);
  if (!lessonsDone(s)) {                    // the first ride's lessons, before the story begins
    onPad = pad && !touch;
    const l = LESSONS.find(q => q.id === s.learnOn), base = s.learnBase ??= { odo: s.odo ?? 0 };
    base.gone = onPad ? 0 : (base.gone ?? 0) + 1;                                              // the controller put down for a few seconds, not one frame
    if (l.pad && (base.gone > 10 || s.settings?.easyPedal === false)) { nextLesson(s); return out; }
    if (s.learnSaid !== l.id) { s.learnSaid = l.id; out.push({ kind: 'say', who: '', chapter: `First ride ${lessonAt(s)}`, text: l.say(pad, touch), goal: l.goal }); }
    if (l.test(s, ev, base)) {
      s.caps += l.pay ?? 0;
      out.push({ kind: 'done', goal: l.goal, pay: l.pay ?? 0 });
      nextLesson(s);
      if (lessonsDone(s)) out.push({ kind: 'say', who: '', chapter: 'First ride done', goal: 'That is all you need', text: 'Wheelies, spins and flips are under Learn tricks, in the notebook on the pause menu, whenever you feel like it.' + (s.roam ? ' Every island is open. The passport, on the pause menu, says what is on each and takes you there.' : '') });
      s.learnBase = { odo: s.odo ?? 0 };
      for (const k in ev) ev[k] = 0;        // the next lesson counts from here
    }
    if (sides(s).length) sidesDone(s, out);   // what you asked for at Dana's bench doesn't wait
    return out;                             // the story waits until they're done (challenges too: nothing to pay yet)
  }
  const orders = repairs.on(s), st = orders ? null : story(s);
  s.records ??= {};
  s.challenges ??= [];
  if (orders) out.push(...repairs.tick(s, at, pad, touch));
  else for (let guard = 0; guard < STORY.length; guard++) {
    const step = STORY[st.step];
    if (!step) break;
    if (st.said !== st.step) { st.said = st.step; out.push({ kind: 'say', who: whoOf(step), text: sayOf(step, pad, touch), goal: step.goal, chapter: step.chapter }); }
    const c = step.count?.(s, st.base), to = step.near?.();
    const done = to ? Math.hypot(to.x - at.x, to.z - at.z) < 4.5 : c ? c.got >= c.need : step.done(s, st.base);
    if (!done) break;
    s.caps += step.pay ?? 0;
    if (step.lube) s.lube = (s.lube || 0) + step.lube;
    step.then?.(s);
    out.push({ kind: 'done', goal: step.goal, pay: step.pay ?? 0 });
    st.step++;
    st.id = STORY[st.step]?.id ?? '#done';
    st.base = tally(s);
    if (!STORY[st.step]) out.push({ kind: 'say', who: LAST.who, text: LAST.say, goal: 'The story is done', chapter: 'The end' });
  }
  out.push(...sideTick(s, st, out.some(e => e.kind === 'say'), pad, touch));
  for (const c of CHALLENGES) if (!s.challenges.includes(c.id) && c.test(s, s.records, ride)) {
    s.challenges.push(c.id);
    s.caps += c.pay;
    out.push({ kind: 'challenge', goal: c.name, pay: c.pay });
  }
  return out;
}

// ---- Side quests ----
// state.side: { on: { id: the tally when it opened }, done: [ids] }. One opens at most every SIDE_GAP ticks (tick() runs about
// three times a second) and never on a tick the story speaks, so each is said on its own.
const SIDE_GAP = 40, ORDER_GAP = 240, HUSH = 60;   // slower on the work orders, which are the reason you are here, and never on the heels of what somebody has just said about one
let sideWait = 8;
const passed = (s, st, id) => repairs.on(s) ? repairs.passed(s, id) : (s.side?.done ?? []).includes(id) || (STORY.findIndex(q => q.id === id) >= 0 && STORY.findIndex(q => q.id === id) < st.step);
// The open ones that are done by now: paid, and what they come to said.
function sidesDone(s, out) {
  const sd = s.side ??= { on: {}, done: [] };
  for (const q of sides(s)) {
    const base = sd.on[q.id];
    if (!base || sd.done.includes(q.id)) continue;
    fill(s, base);
    const c = q.count?.(s, base);
    if (!(c ? c.got >= c.need : q.done(s, base))) continue;
    sd.done.push(q.id);
    delete sd.on[q.id];
    s.caps += q.pay ?? 0;
    out.push({ kind: 'side', goal: q.goal, pay: q.pay ?? 0 });
    if (repairs.on(s)) prize(s, q.id, out);
    if (q.learn) taught(s, q, out);
  }
}
function sideTick(s, st, spoke, pad, touch) {
  const list = sides(s), out = [];
  if (!list.length) return out;
  sidesDone(s, out);
  const sd = s.side;
  if (s.roam) {                              // Explore, open: every side quest is there to pick, and nobody calls out about one
    for (const q of list) if (q.after && !sd.on[q.id] && !sd.done.includes(q.id)) sd.on[q.id] = tally(s);
    return out;
  }
  if (spoke && !st) sideWait = Math.max(sideWait, HUSH);
  if (--sideWait > 0 || spoke) return out;
  const next = list.find(q => !sd.on[q.id] && !sd.done.includes(q.id) && q.after && passed(s, st, q.after));
  if (next) {
    sideWait = st ? SIDE_GAP : ORDER_GAP;
    sd.on[next.id] = tally(s);
    out.push({ kind: 'say', who: whoOf(next), text: sayOf(next, pad, touch), goal: next.goal, chapter: 'Side quest' });
  }
  return out;
}
// Someone who has moved asks for something when you talk to them (repairs.js wants): the side quest opens there and then.
export function ask(s, id, pad, touch) {
  const q = ORDER_SIDE.find(k => k.id === id), sd = s.side ??= { on: {}, done: [] };
  sd.on[id] = tally(s);
  return [{ kind: 'say', who: whoOf(q), text: sayOf(q, pad, touch, s), goal: q.goal, chapter: 'Side quest', now: true }];
}
// ---- Dana's bench ----
// What it comes to, in Dana's words, once a lesson is done; and something for doing the lot.
function taught(s, q, out) {
  if (!q.q) out.push({ kind: 'say', who: q.who, text: q.learn, goal: q.name, chapter: 'Dana’s bench', now: true });   // a question says it on its own card
  if (!TAUGHT.every(l => s.side.done.includes(l.id))) return;
  s.caps += quest(ALL_PAY);
  s.lube = (s.lube || 0) + ALL_LUBE;
  out.push({ kind: 'side', goal: 'Everything on Dana’s bench', pay: quest(ALL_PAY) }, { kind: 'say', who: q.who, text: ALL_SAID, goal: 'That’s the lot', chapter: 'Dana’s bench' });
}
export const hasBench = TAUGHT.length > 0;
// The bench as it is now: [{ ...lesson, state: 'done' | 'on' | '', no }], no being why a job can't be started yet.
export function bench(s) {
  const sd = s.side ??= { on: {}, done: [] };
  sd.bench = 1;
  return TAUGHT.map(l => ({ ...l, state: sd.done.includes(l.id) ? 'done' : sd.on[l.id] ? 'on' : '', no: l.can?.(s, !repairs.on(s) || repairs.fixed(s, 'shed')) || '' }));
}
// A job picked there: opened, or told again if it is open already.
export function startJob(s, id, pad, touch) {
  const q = TAUGHT.find(l => l.id === id), sd = s.side;
  if (!sd.on[id]) { const from = q.begin(s); sd.on[id] = { ...tally(s), ...from }; }
  return [{ kind: 'say', who: q.who, text: sayOf(q, pad, touch), goal: q.goal, chapter: 'Dana’s bench', now: true }];
}
// The world, and so tick(), waits while the parts screen is open: this looks on, so what is taken off and put back there is seen.
export function watchBench(s) { for (const q of TAUGHT) if (s.side?.on[q.id]) q.done(s, s.side.on[q.id]); }
// A question got right: done, and paid the first time.
export function answered(s, id) {
  const q = TAUGHT.find(l => l.id === id), sd = s.side, out = [];
  if (sd.done.includes(id)) return out;
  sd.done.push(id);
  s.caps += q.pay;
  out.push({ kind: 'side', goal: q.name, pay: q.pay });
  taught(s, q, out);
  return out;
}
// Dana's bench, the lessons of it done in the parts screen: what the screen has to know to show the way (skills.js benchNow is the tree's).
export function sideBench(s) {
  const on = id => s.side?.on?.[id] && !s.side.done.includes(id) ? s.side.on[id] : null, air = on('school-air'), oil = on('school-oil'), off = on('school-apart');
  if (air) { const clicks = Math.abs(fitOf(s.build).psi - air.psi), set = clicks >= AIR; return { id: 'air', clicks, set, done: set }; }
  if (oil) return { id: 'oil', done: s.lubed > 0 };
  if (off) { const a = apart(off, s); return { id: 'apart', ...a }; }
  return null;
}
// The side quests open now, for the map's Missions tab.
export function sideQuests(s) {
  const sd = s.side;
  if (!sd) return [];
  return sides(s).filter(q => sd.on[q.id] && !sd.done.includes(q.id)).map(q => {
    const c = q.count?.(s, fill(s, sd.on[q.id]));
    return { id: `side:${q.id}`, group: 'Side quests', title: `${q.now?.(s, sd.on[q.id]) ?? q.goal}${soFar(c) || ''}`, note: `${whoOf(q)} asked${q.pay ? ` · ${q.pay} caps` : ''}`, at: q.where?.(s) ?? null };
  });
}

// A record from the ride (main.js): the longest manual, wheelie or skid in metres, the longest air in seconds, the top
// speed on the ground in km/h.
export function record(s, what, value) {
  s.records ??= {};
  s.records[what] = Math.max(s.records[what] ?? 0, value);
}

// ---- The alleycat ----
// Four workshops (not the co-op or the bike shop; a hidden shed is a checkpoint too, and the race marks it) from the six
// nearest the co-op, picked fresh each time, any order, then back. The time allowed is the shortest way round them in straight
// lines at 4 m/s (14 km/h: trails wind, so it wants about 20 km/h on them) plus a minute. A guess, not yet ridden.
export const CHECK = 14;             // metres from a checkpoint's workshop that count as there
export function planAlleycat(s, roll = Math.random) {
  const far = i => Math.hypot(WORKSHOPS[i].x - coop.x, WORKSHOPS[i].z - coop.z);
  // The sheds only: not the co-op, the bike shop or the framebuilder, which are all in town.
  const pool = WORKSHOPS.map((w, i) => i).filter(i => !WORKSHOPS[i].kind).sort((a, b) => far(a) - far(b)).slice(0, 6);
  while (pool.length > 4) pool.splice(Math.floor(roll() * pool.length), 1);
  return { stops: pool, got: [], t: 0, par: Math.round(tour(pool) / 4 + 60) };
}
// The shortest closed way from the co-op round the stops and back, trying every order (four stops: 24 orders).
export function tour(stops) {
  const at = i => WORKSHOPS[i], d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  let best = Infinity;
  const go = (from, left, run) => {
    if (!left.length) { best = Math.min(best, run + d(from, coop)); return; }
    for (const i of left) go(at(i), left.filter(j => j !== i), run + d(from, at(i)));
  };
  go(coop, stops, 0);
  return best;
}
// A frame of the race: checkpoints taken as the bike passes. Returns 'stop' (a checkpoint taken), 'won', 'late' or ''.
export function alleycatFrame(s, race, at, dt) {
  race.t += dt;
  for (const i of race.stops) if (!race.got.includes(i) && Math.hypot(WORKSHOPS[i].x - at.x, WORKSHOPS[i].z - at.z) < CHECK) { race.got.push(i); return 'stop'; }
  if (race.got.length < race.stops.length || Math.hypot(coop.x - at.x, coop.z - at.z) > CHECK) return '';
  const rec = s.alleycat ??= { won: 0, rode: 0, best: null, spare: 0 };
  rec.rode++;
  if (race.t > race.par) return 'late';
  rec.won++;
  rec.best = Math.min(rec.best ?? Infinity, race.t);
  rec.spare = Math.max(rec.spare, race.par - race.t);
  return 'won';
}
export const ALLEYCAT_PAY = (s, first) => quest(first ? 15 : 6);
