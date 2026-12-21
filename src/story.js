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
import { WORKSHOPS, SEGMENTS, SUMMITS, STASHES, PLATES, GARAGE } from './world.js';
import { PEOPLE, person } from './people.js';
import { BOOK } from './buildbook.js';
import { PARTS, resolve } from './catalogue.js';
import { MAP_ID, MAPS } from './maps.js';
import { STATION } from './venues.js';

const SHOP = WORKSHOPS.findIndex(w => w.kind === 'shop');
const coop = WORKSHOPS[0], shop = WORKSHOPS[SHOP], mo = person('mo');
const keeper = w => ({ x: w.keeper[0], z: w.keeper[1] });
// The sprint nearest the co-op: the first one Hal sends you down.
const first = SEGMENTS.filter(s => !s.lap).sort((a, b) => Math.hypot(a.pts[0] - coop.x, a.pts[1] - coop.z) - Math.hypot(b.pts[0] - coop.x, b.pts[1] - coop.z))[0];
const short = name => name.replace(/ sprint$/, '');

// The save's numbers that steps count from.
const tally = s => ({
  jobs: s.jobsDone.length, hidden: s.known.filter(i => WORKSHOPS[i].hidden).length, stashes: s.found.length, summits: s.summits.length,
  plates: s.plates.length, book: s.book.length, sold: Object.keys(s.sold ?? {}).length, tricks: s.tricks ?? 0, sprints: Object.keys(s.best).length,
  cats: s.alleycat?.won ?? 0,
});
// A count goal: so many more than at the start of the step, or as many as are left.
const more = (key, need, total) => (s, base) => {
  const left = total == null ? need : Math.min(need, total - base[key]);
  return { got: Math.min(left, tally(s)[key] - base[key]), need: left };
};

// who says it, where they are (for the marker), what they say, the goal, and the test: done(s, base, at) is true when
// the step is done, or count(s, base) gives { got, need }. at is the bike's position. pay is caps on finishing.
const TOWN_STORY = [
  { id: 'hello', who: '', chapter: 'New in town', goal: `Say hello at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop),
    say: `You've moved to town with an old bike and not much else. The co-op on the main street is where everyone starts: Hal runs it.` },
  { id: 'chain', who: 'Hal', goal: 'Get the chain on your bike above 90%',
    done: s => s.free || (s.owned.chain[s.build.chain] ?? 1) >= 0.9,
    say: `New in town? Welcome. That chain's stretched like taffy. You've got a tune-up kit: press I, find the chain on the Drivetrain tab and tune it up. Or buy one off my shelf.` },
  { id: 'sprint', who: 'Hal', goal: `Ride the ${short(first.name)} sprint to the end`, where: () => ({ x: first.pts[0], z: first.pts[1] }),
    done: (s, base) => tally(s).sprints > base.sprints,
    say: `Better. Now go and ride something. The ${short(first.name)} has a timed sprint: ride through the green gate and keep going to the red one. It's marked on your map.` },
  { id: 'back1', who: 'Hal', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 5,
    say: `Not bad for a first go. Come back by when you're done, I've got work for you.` },

  { id: 'parcels', who: 'Hal', chapter: 'Odd jobs', goal: 'Deliver two parcels', count: more('jobs', 2),
    say: `Caps don't grow on trees. The notice board on the Shop tab has parcels that want taking to other workshops. Do two for me.` },
  { id: 'hidden', who: 'Hal', goal: 'Discover a hidden workshop', count: more('hidden', 1, WORKSHOPS.filter(w => w.hidden).length),
    say: `Half the sheds out there you won't find on any map. Old builders hiding from their landlords. Go and find one.` },
  { id: 'back2', who: 'Hal', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 8,
    say: `Good. That's the job, mostly: riding stuff about and knowing where things are. Come back, there's someone you should meet.` },

  { id: 'dana', who: 'Hal', chapter: 'Across the street', goal: `Meet Dana at ${shop.name}`, where: () => keeper(shop), near: () => keeper(shop),
    say: `You've seen the new place across the street? ${shop.name}. Dana's all right, but it's shiny stuff in boxes over there. Go and say hi. Don't let her sell you carbon.` },
  { id: 'modern', who: 'Dana', goal: 'Fit a part made in 2005 or later', pay: 4,
    done: s => Object.values(resolve(s.build)).some(p => p?.year >= 2005 && p.id !== 'none'),
    say: `Hal's lovely, but his shelf is older than both of us. Put one part on that bike made this century. Just one. I won't tell him.` },
  { id: 'book', who: 'Hal', goal: 'Build a bike from the build book', count: more('book', 1, BOOK.length), pay: 6,
    say: `Saw what Dana put on you. Fine. Now build something with a bit of soul. The build book (I, then the Book tab) has kinds of bike worth building. Build any one of them.` },

  { id: 'garage', who: 'Hal', chapter: 'A garage of your own', goal: 'Keep a bike in your garage', where: () => ({ x: GARAGE.x, z: GARAGE.z }),
    done: s => (s.garage?.length ?? 0) > 0, pay: 5,
    say: `You've got more parts than the co-op now. The garage up the street is empty and the key's yours. Leave the bike you're on in it and ride out on your spare parts, or the other way round.` },
  { id: 'sell', who: 'Hal', goal: 'Sell a bike to someone who wants one', count: more('sold', 1, PEOPLE.filter(p => p.role === 'buyer').length), pay: 8,
    where: s => { const b = PEOPLE.filter(p => p.role === 'buyer' && !s.sold?.[p.id]); return b[0] && { x: b[0].x, z: b[0].z }; },
    say: `People keep asking me for bikes. There are riders out by the sprints who want one built: talk to them, build what they ask for, keep it in your garage and take their money.` },

  { id: 'stashes', who: 'Hal', chapter: 'Out in the woods', goal: 'Find three stashes', count: more('stashes', 3, STASHES.length),
    say: `Every old rider in this valley hid parts in the woods once and forgot where. Go and find three.` },
  { id: 'summits', who: 'Hal', goal: 'Reach two summits', count: more('summits', 2, SUMMITS.length), pay: 6,
    say: `Now get up high. Two summits. There's a cairn on each.` },
  ...(mo ? [
    { id: 'mo', who: 'Hal', goal: `Find Mo at the ${short(mo.segment)}`, where: () => mo, near: () => mo,
      say: `Mo's been telling everyone nobody beats Mo's time on the ${short(mo.segment)}. Mo's down at the start of it most days. Go and introduce yourself.` },
    { id: 'gold', who: 'Mo', goal: `Ride the ${short(mo.segment)} under par`, where: () => { const s = SEGMENTS.find(q => q.name === mo.segment); return { x: s.pts[0], z: s.pts[1] }; },
      done: s => s.golds.includes(mo.segment), pay: 6,
      say: `You? On that? Ride the ${short(mo.segment)} under par and then we'll talk.` },
    { id: 'tricks', who: 'Mo', goal: 'Land ten tricks', count: more('tricks', 10),
      say: `Huh. Quick. But can you ride with any style? Land ten tricks: wheelies, manuals, skids, whips, tabletops, big air.` },
  ] : []),
  { id: 'alleycat', who: mo ? 'Mo' : 'Hal', chapter: 'The alleycat', goal: `Win an alleycat: start it from ${coop.name}'s Shop tab`, where: () => keeper(coop),
    count: more('cats', 1),
    say: `Right. Hal runs an alleycat: four workshops for checkpoints, any order you like, then back to the co-op before the time's up. Start it from the co-op's Shop tab. See you out there.` },
  { id: 'end', who: 'Hal', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 25, kits: 3,
    say: `${mo ? 'You beat Mo! Mo is telling everyone it was a fluke.' : 'You did it!'} Come back to the co-op, I want to shake your hand.` },
];
// Starling Island, the starting island (Finn, 2026-12-21: "a little starting island with a tutorial ... once some little story
// tutorial missions are complete, you can just like get a pass to take the train"): Hal's first four steps, then a short run of
// the things the big islands are made of, and the rail pass. The last step sends you to the station.
const home = MAPS.fourwinds.name;
const ISLAND_STORY = [
  ...TOWN_STORY.slice(0, 4),
  { id: 'stashes', who: 'Hal', chapter: 'Round the island', goal: 'Find two stashes', count: more('stashes', 2, STASHES.length),
    say: `Old riders hid parts all over this island and forgot where. The gold markers in the woods: ride up to one and it's yours. Find two.` },
  { id: 'summits', who: 'Hal', goal: 'Reach a summit', count: more('summits', 1, SUMMITS.length), pay: 3,
    say: `Now get up high. Lookout Hill is the big one, but any top with a cairn counts. They're on your map.` },
  { id: 'parcels', who: 'Hal', goal: 'Deliver a parcel', count: more('jobs', 1),
    say: `Caps don't grow on trees. The notice board on my Shop tab has parcels for the shacks round the island. Take one.` },
  { id: 'pass', who: 'Hal', chapter: 'The rail pass', goal: `Back to Hal at ${coop.name}`, where: () => keeper(coop), near: () => keeper(coop), pay: 5,
    then: s => { s.pass = true; },
    say: `That's the island done, near enough. Come back to the co-op: I've got something for you.` },
  ...(STATION ? [{ id: 'station', who: 'Hal', goal: `Ride to ${STATION.name}`, where: () => STATION, near: () => STATION,
    say: `Here: a rail pass. The train over the causeway goes to ${home}, the big island, and from there to all the others. The station's down by the harbour. Bring the bike.` }] : []),
];
export const STORY = MAP_ID === 'tutorial' ? ISLAND_STORY : TOWN_STORY;
const ISLAND_LAST = { who: 'Hal', say: `Press Enter at the station for the train to ${home}. Come back and see us some time.` };
export const LAST = MAP_ID === 'tutorial' ? ISLAND_LAST : { who: 'Hal', say: `That's the town won over. Three tune-up kits for you, on the house. There's always another alleycat, and people out there still want bikes.` };

// Challenges: one-off goals with a cap prize, on the Book tab. rec is state.records (the longest manual and so on),
// ride is this ride's journal entry.
export const CHALLENGES = [
  { id: 'manual', name: 'Manual 30 m', pay: 5, test: (s, r) => r.manual >= 30 },
  { id: 'wheelie', name: 'Wheelie 100 m', pay: 5, test: (s, r) => r.wheelie >= 100 },
  { id: 'skid', name: 'Skid 30 m', pay: 3, test: (s, r) => r.skid >= 30 },
  { id: 'air', name: 'Two seconds of air', pay: 5, test: (s, r) => r.air >= 2 },
  { id: 'speed', name: '55 km/h with both wheels down', pay: 5, test: (s, r) => r.speed >= 55 },
  { id: 'km', name: '20 km in one ride', pay: 8, test: (s, r, ride) => ride.km >= 20 },
  { id: 'climb', name: '400 m climbed in one ride', pay: 8, test: (s, r, ride) => ride.climb >= 400 },
  { id: 'golds', name: 'Three sprints under par', pay: 6, test: s => s.golds.length >= 3 },
  { id: 'summits', name: 'Every summit', pay: 10, test: s => s.summits.length >= SUMMITS.length },
  { id: 'stashes', name: 'Twenty-five stashes', pay: 8, test: s => s.found.length >= Math.min(25, STASHES.length) },
  { id: 'plates', name: 'Five race plates', pay: 5, test: s => s.plates.length >= Math.min(5, PLATES.length) },
  { id: 'parcels', name: 'Ten parcels delivered', pay: 8, test: s => s.jobsDone.length >= 10 },
  { id: 'helped', name: 'Help three riders broken down by the trail', pay: 6, test: s => (s.helped || 0) >= 3 },
  { id: 'book', name: 'Five kinds of bike in the build book', pay: 8, test: s => s.book.length >= 5 },
  { id: 'garage', name: 'Three bikes in the garage', pay: 5, test: s => (s.garage?.length ?? 0) >= 3 },
  { id: 'sold', name: 'Three bikes sold', pay: 10, test: s => Object.keys(s.sold ?? {}).length >= 3 },
  { id: 'cat', name: 'An alleycat with a minute to spare', pay: 10, test: s => s.alleycat?.spare >= 60 },
  // Iced out: the four bling pieces (world.ICED), from any maps. Owned in the rider's save, so it counts across maps.
  { id: 'iced', name: 'Iced out: the bust-down bike, the grill, the Rolex and the diamond socks', pay: 20,
    test: s => 'iced-out-bust-down' in (s.owned?.frame ?? {}) && ['grill', 'rolex', 'diamond-socks'].every(id => s.closet?.includes(id)) },
];

// The first ride (Finn, 2026-12-20, from the next batch: "a first-ride tutorial"): six short lessons before the story starts,
// each a goal on the objective line, taught as you ride. They run once per rider (state.learn, in the rider's save): a rider
// with more than 300 m on the odometer when this came in skips them, and the pause menu can skip them too.
// ev is what main.js has seen since the lesson began: { stood (s), pumps, hops, stops, off, on }. say(pad) picks the buttons.
// say(pad, touch): the words for a controller, for the on-screen buttons of a phone (touch.js), or for the keys.
export const LESSONS = [
  { id: 'ride', goal: 'Ride 100 m down the street', test: (s, ev, base) => (s.odo ?? 0) - base.odo >= 100,
    say: (pad, touch) => (touch ? 'Push the stick at the bottom left up to pedal, and to the side to steer.'
      : pad ? 'Cross (or the left stick pushed forward) pedals, the left stick steers.' : 'W pedals, A and D steer.') + ' The bike leans into a turn the way a real one does: ease it over.' },
  { id: 'stand', goal: 'Ride standing up for 4 seconds', test: (s, ev) => ev.stood >= 4,
    say: (pad, touch) => `Hold ${touch ? 'Pump' : pad ? 'Square' : 'Shift'} to stand on the pedals. Standing is the sprint: more power, but the legs bar over your speed empties fast. Sitting down saves them.` },
  { id: 'pump', goal: 'Pump three times', test: (s, ev) => ev.pumps >= 3,
    say: (pad, touch) => `Each tap of ${touch ? 'Pump' : pad ? 'Square' : 'Shift'} is one push of the legs into the bike. Tap it as you roll down into a dip and you gain speed for free; over a crest it costs you.` },
  { id: 'hop', goal: 'Hop twice', test: (s, ev) => ev.hops >= 2,
    say: (pad, touch) => `${touch ? 'Pump slid upward' : pad ? 'Circle' : 'Space'} hops: a tap for a small one, held for a big one. Hop over logs, roots and the smaller rocks.` },
  { id: 'stop', goal: 'Get up to 15 km/h, then brake to a stop', test: (s, ev) => ev.stops >= 1,
    say: (pad, touch) => `${touch ? 'Front and Rear are the brake levers: the higher your finger on one, the harder it pulls' : pad ? 'L2 is the front brake, R2 the rear' : 'S pulls both brakes; C is the front alone, X the rear'}. Pull the rear hard and it locks into a skid. Stopped, a foot goes down.` },
  { id: 'off', goal: 'Hop off the bike, then get back on', test: (s, ev) => ev.off && ev.on, pay: 3,
    say: (pad, touch) => `Stopped, ${touch ? 'Act' : pad ? 'a tap of Triangle' : 'Enter'} gets you off to walk about: your bag, the camera, a beer, a game. Walk back to the bike and ${touch ? 'Hop' : pad ? 'Cross' : 'Space'} gets you on.` },
];
const lessonsDone = s => (s.learn ??= (s.odo ?? 0) > 300 || (s.story?.step ?? 0) > 0 ? LESSONS.length : 0) >= LESSONS.length;
export const learning = s => !lessonsDone(s);
export function skipLessons(s) { s.learn = LESSONS.length; }

// One step of the story, with its goal as words and its progress. null once the story is over.
export function current(s) {
  if (!lessonsDone(s)) { const l = LESSONS[s.learn]; return { ...l, who: '', chapter: 'First ride', n: -1, progress: ` (${s.learn + 1}/${LESSONS.length})`, target: null }; }
  const st = s.story ??= { step: 0, base: tally(s), said: -1 };
  const step = STORY[st.step];
  if (!step) return null;
  const c = step.count?.(s, st.base);
  return { ...step, n: st.step, progress: c && c.need > 1 ? ` ${c.got}/${c.need}` : '', target: step.where?.(s) ?? null };
}

// Called a few times a second with the bike's position and this ride. Moves the story on and pays out, and returns
// what to show: [{ kind: 'say' | 'done' | 'challenge', who, text, goal, pay }].
export function tick(s, at, ride, ev = {}, pad = false, touch = false) {
  const out = [];
  if (!lessonsDone(s)) {                    // the first ride's lessons, before the story begins
    const l = LESSONS[s.learn], base = s.learnBase ??= { odo: s.odo ?? 0 };
    if (s.learnSaid !== s.learn) { s.learnSaid = s.learn; out.push({ kind: 'say', who: '', chapter: `First ride ${s.learn + 1}/${LESSONS.length}`, text: l.say(pad, touch), goal: l.goal }); }
    if (l.test(s, ev, base)) {
      s.caps += l.pay ?? 0;
      out.push({ kind: 'done', goal: l.goal, pay: l.pay ?? 0 });
      s.learn++;
      s.learnBase = { odo: s.odo ?? 0 };
      for (const k in ev) ev[k] = 0;        // the next lesson counts from here
    }
    return out;                             // the story waits until they're done (challenges too: nothing to pay yet)
  }
  const st = s.story ??= { step: 0, base: tally(s), said: -1 };
  s.records ??= {};
  s.challenges ??= [];
  for (let guard = 0; guard < STORY.length; guard++) {
    const step = STORY[st.step];
    if (!step) break;
    if (st.said !== st.step) { st.said = st.step; out.push({ kind: 'say', who: step.who, text: step.say, goal: step.goal, chapter: step.chapter }); }
    const c = step.count?.(s, st.base), to = step.near?.();
    const done = to ? Math.hypot(to.x - at.x, to.z - at.z) < 4.5 : c ? c.got >= c.need : step.done(s, st.base);
    if (!done) break;
    s.caps += step.pay ?? 0;
    s.kits += step.kits ?? 0;
    step.then?.(s);
    out.push({ kind: 'done', goal: step.goal, pay: step.pay ?? 0 });
    st.step++;
    st.base = tally(s);
    if (!STORY[st.step]) out.push({ kind: 'say', who: LAST.who, text: LAST.say, goal: 'The story is done', chapter: 'The end' });
  }
  for (const c of CHALLENGES) if (!s.challenges.includes(c.id) && c.test(s, s.records, ride)) {
    s.challenges.push(c.id);
    s.caps += c.pay;
    out.push({ kind: 'challenge', goal: c.name, pay: c.pay });
  }
  return out;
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
export const ALLEYCAT_PAY = (s, first) => first ? 15 : 6;
