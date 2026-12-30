// Daily awards and trophies (Finn, 2026-12-21: "lots of fun challenges. Like perhaps the Matt Clifford Award, where you don't
// drink or smoke for a whole day. It gets you some caps. Activities per day awards. Like if you do every activity that's
// possible in the game in a day, you somehow get the super best day ever award ... diamond best day ever, true best day ever
// ... steps for that. Also just like, yeah, trophies for all the activities"). No rendering: main.js calls tick() a couple of
// times a second and shows what it says; the Book tab lists the day and the trophy case.
//
// A day, for these, is from waking up to going to sleep (by a fire, in a hammock or in your own bed, `slept()` from camp.js),
// or DAY_CAP of play if you never sleep, so it works the same with day and night on or off. Its sheet is `state.day`:
// what was done (`did`), whether a beer, a cigarette, a spliff or a joint was had (`vice`), the awards paid. The trophy case is
// `state.trophies`: how many times each thing was ever done (`n`), the trophies got, the days at each step, Clifford days.
// Both are in the rider's save, so a day carries over the train to another map.
//
// Most of it is read off the save as it changes (`SIGNALS`: tricks, fish, photos, coffee, a buzz...), so only the games with no
// counter of their own call `did(id)`: disc golf, mini golf, the cans, the biathlon, kendama, sprints, lifts, birds, camp.
//
// Everything done is also kept by map, the one record of things done that the passport reads too (`state.done`, rider save:
// { [map id]: { [activity id, or id:detail such as 'discgolf:Hollis Course']: { n, first, last } } }), written only by
// `logDone`. A new activity: an entry in ACTS, then either a did('id') where it happens or a reader in SIGNALS.
import { MAP_ID } from './maps.js';
import { LEGEND_TROPHIES } from './legends.js';
import * as US from './units.js';

export const DAY_CAP = 2 * 3600;          // seconds of play: a day with no sleep in it closes after two hours
export const CLIFFORD = { mins: 20, far: 2 * US.MI, pay: 8 };   // the Matt Clifford Award: a whole day clean, and a real day of it

// Things to do in a day. need: how many in a day count (in the activity's units, metres for boat: per turns one into what is shown, say words them); trophy: [bronze, silver, gold] in all time,
// with each tier's name. unit names the count on the Book tab.
export const ACTS = [
  { id: 'sprint', icon: '⏱️', name: 'Ride a sprint', how: 'From the post with one white band to the post with two', unit: 'sprints', trophy: [[1, 'Off the line'], [25, 'Post haste'], [100, 'Segment hunter']] },
  { id: 'tricks', icon: '🤸', name: 'Land five tricks', need: 5, how: 'Wheelies, manuals, skids, whips, hops, spins', unit: 'tricks', trophy: [[25, 'Show-off'], [250, 'Style points'], [2000, 'Trick machine']] },
  { id: 'discgolf', icon: '🥏', name: 'Play a hole of disc golf', how: 'Any tee, any course, or a lone hole in the woods', unit: 'holes', trophy: [[1, 'Chains rattled'], [50, 'Hyzer flip'], [250, 'Disc golf dad']] },
  { id: 'minigolf', icon: '⛳', name: 'Sink a hole of mini golf', how: 'The felt holes near town', unit: 'holes', trophy: [[1, 'Putt putt'], [50, 'Windmill whisperer'], [250, 'Felt legend']] },
  { id: 'shooting', icon: '🎯', name: 'Knock a can down', how: 'A slingshot or BB gun at the range, a stand in the woods or your own empties', unit: 'cans', trophy: [[1, 'Ping'], [100, 'Plinker'], [500, 'Dead eye']] },
  { id: 'biathlon', icon: '🚩', name: 'Race the biathlon', how: 'Round the red flag and back, then five cans', unit: 'races', trophy: [[1, 'Flag runner'], [10, 'Ski-less biathlete'], [50, 'Ride and shoot']] },
  { id: 'kendama', icon: '🪀', name: 'Land a kendama trick', how: 'At the bench by the water, or anywhere you carry one', unit: 'catches', trophy: [[10, 'Big cup'], [250, 'Moshikame'], [2500, 'Ken master']] },
  { id: 'fishing', icon: '🎣', name: 'Land a fish', how: 'Any water with a rod', unit: 'fish', trophy: [[1, 'First fish'], [25, 'Tight lines'], [100, 'Old salt']] },
  { id: 'dominoes', icon: '🁫', name: 'Play a game of dominoes', how: 'The table outside the café, or a porch', unit: 'games', trophy: [[1, 'Bones'], [10, 'Café regular'], [50, 'Shut the line']] },
  { id: 'hangout', icon: '🍻', name: 'Hang out with a rider', how: 'Call one over as they ride by, or walk up to them', unit: 'hangs', trophy: [[1, 'Hey, nice bike'], [25, 'Part of the crew'], [100, 'Mayor of the trails']] },
  { id: 'coffee', icon: '☕', name: 'Have a coffee', how: 'A break, a cup to go, the stove or the kitchen', unit: 'coffees', trophy: [[1, 'Coffee outside'], [25, 'Pour-over'], [100, 'Bean counter']] },
  { id: 'birds', icon: '🐦', name: 'Name a bird', how: 'Through the binoculars or in a photo', unit: 'birds named', trophy: [[1, 'Twitcher'], [25, 'Field marks'], [100, 'Big year']] },
  { id: 'photo', icon: '📷', name: 'Take a photo', how: 'The camera from the bag on foot', unit: 'photos', trophy: [[1, 'Snapshot'], [25, 'Roll of film'], [200, 'Contact sheet']] },
  { id: 'find', icon: '🎁', name: 'Open a box', how: 'They stand at the places you ride to', unit: 'finds', trophy: [[1, 'Finders keepers'], [50, 'Picker'], [200, 'Dumpster diver']] },
  { id: 'errand', icon: '📦', name: 'Run an errand', how: 'Deliver a parcel, help a rider broken down, or do a favour', unit: 'errands', trophy: [[1, 'Good egg'], [25, 'Trail angel'], [100, 'Pillar of the community']] },
  { id: 'cat', icon: '🐈', name: 'Say hello to a cat', how: 'Stop by any building: its cat comes over', unit: 'cats', trophy: [[1, 'Psst psst'], [25, 'Cat person'], [100, 'Cat whisperer']] },
  { id: 'boat', icon: '🛶', name: 'Paddle or sail 650 ft', need: 198, per: US.FT, say: m => `${US.far(m).replace('.0 ', ' ')} afloat`, how: 'A canoe at a launch, the folding kayak, or a sailboat', unit: 'm afloat', trophy: [[US.MI / 2, 'Put-in'], [6 * US.MI, 'Paddle on'], [30 * US.MI, 'Old man and the sea']] },
  { id: 'lift', icon: '🚡', name: 'Ride a lift up', how: 'A chair, a gondola, a T-bar or a bike lift', unit: 'lifts', can: 'lifts', trophy: [[1, 'Lift line'], [25, 'Laps'], [100, 'Season pass']] },
  { id: 'glide', icon: '🪂', name: 'Fly a hang glider', how: 'Enter at a launch', unit: 'flights', can: 'gliders', trophy: [[1, 'Leap of faith'], [10, 'Ridge lift'], [50, 'Cloud base']] },
  { id: 'trailwork', icon: '🪓', name: 'Finish a trail job', how: 'Saw out deadfall, armour mud, dig a jump, a berm or rollers', unit: 'jobs', can: 'jobs', trophy: [[1, 'Volunteer'], [10, 'Trail crew'], [30, 'Builder']] },
  { id: 'camp', icon: '⛺', name: 'Make camp', how: 'Pitch the shelter out of town, or hang the hammock', unit: 'camps', trophy: [[1, 'Under the stars'], [10, 'Overnighter'], [30, 'Dirtbag']] },
];
export const ACT = Object.fromEntries(ACTS.map(a => [a.id, a]));
const needOf = a => a.need ?? 1;

// The steps of a day, by how many of the day's things were done. The last is every one that can be done on the map you're on.
export const STEPS = [
  { id: 'good', name: 'Good day', need: 4, pay: 3, medal: '🥉' },
  { id: 'great', name: 'Great day', need: 8, pay: 6, medal: '🥈' },
  { id: 'best', name: 'Best day ever', need: 12, pay: 12, medal: '🥇' },
  { id: 'true', name: 'True Best Day Ever', need: Infinity, pay: 50, medal: '💎' },
];
// Other things a day can be (once a day each).
export const DAILY = [
  { id: 'clifford', name: 'The Matt Clifford Award', how: `A whole day with no beer, cigarette, spliff or joint (at least ${CLIFFORD.mins} min of it and ${US.miles(CLIFFORD.far, 0)} miles ridden)`, pay: CLIFFORD.pay },
  { id: 'far', name: 'Big day out', how: 'Ride 10 miles in a day', pay: 5, test: (d, s) => (s.odo ?? 0) - d.odo >= 10 * US.MI },
  { id: 'social', name: 'Social butterfly', how: 'Hang out with three different riders in a day', pay: 4, test: d => d.mates.length >= 3 },
  { id: 'litter', name: 'Leave no trace', how: 'Pick up five bits of litter in a day', pay: 3, test: d => (d.litter ?? 0) >= 5 },
  { id: 'cats', name: 'Crazy cat lady', how: 'Say hello to three cats in a day', pay: 3, test: d => (d.did.cat ?? 0) >= 3 },
];
export const MEDAL = ['🥉', '🥈', '🥇'], TIER = ['Bronze', 'Silver', 'Gold'], TROPHY_PAY = [2, 6, 15];
// Trophies for the days themselves and for Clifford days, besides one per activity per tier.
export const DAY_TROPHIES = [
  ...STEPS.map(st => ({ id: `day:${st.id}`, name: st.name, how: st.id === 'true' ? 'Every thing on the map in one day' : `${st.need} things in one day`, medal: st.medal, pay: st.id === 'true' ? 50 : 0, test: t => (t.days[st.id] ?? 0) >= 1 })),
  ...[[1, 'Sober curious'], [7, 'Clean week'], [30, 'Straight edge']].map(([n, name], k) => ({ id: `clifford:${k}`, name, how: `${n === 1 ? 'A' : n} Matt Clifford day${n > 1 ? 's' : ''}`, medal: MEDAL[k], pay: TROPHY_PAY[k], test: t => (t.clifford ?? 0) >= n })),
];
export const trophyList = () => [
  ...ACTS.flatMap(a => a.trophy.map(([n, name], k) => ({ id: `${a.id}:${k}`, act: a.id, name, how: `${a.name.replace(/^./, c => c.toLowerCase()).replace(/ (five tricks|650 ft)$/, '')}: ${a.say?.(n) ?? `${n.toLocaleString('en')} ${a.unit}`}`, medal: MEDAL[k], pay: TROPHY_PAY[k], need: n, test: t => (t.n[a.id] ?? 0) >= n }))),
  ...DAY_TROPHIES,
  ...LEGEND_TROPHIES,
];
const TROPHIES = trophyList();
export const TROPHY_COUNT = TROPHIES.length;
export const trophyCount = state => (state.trophies?.got ?? []).length;   // for the passport and the like

// ---- Reading the save as it changes ----
const sum = o => Object.values(o ?? {}).reduce((a, v) => a + (Array.isArray(v) ? v.length : +v || 0), 0);
// Each a number off the save that only grows when the thing is done (or, for vices and coffee, when one is had).
const SIGNALS = {
  tricks: s => s.tricks ?? 0,
  fishing: s => s.fishing?.total ?? 0,
  dominoes: s => s.dominoes ? s.dominoes.won + s.dominoes.lost + s.dominoes.drawn : 0,
  photo: s => s.photos ?? 0,
  glide: s => s.glides?.n ?? 0,
  find: s => (s.found?.length ?? 0) + (s.dropsGot ?? 0),
  errand: s => (s.jobsDone?.length ?? 0) + (s.helped ?? 0) + sum(s.quests?.done),
  trailwork: s => sum(s.trail),
  cat: s => s.hellos ?? s.catsMet?.length ?? 0,
  boat: s => Math.floor((s.boats?.paddled ?? 0) + (s.boats?.sailed ?? 0)),
  litter: s => s.litter?.length ?? 0,
  coffee: s => s.coffeeHad ?? 0,
  buzz: s => s.buzz ?? 0, steady: s => s.steady ?? 0, high: s => s.high ?? 0, lungs: s => s.lungs ?? 0, trip: s => s.trip ?? 0,
};
// A cat came over to say hello (animals.js). Every hello counts (`hellos`), so a quest for one can always be done; true when it pays too: once a cat each
// time the shops restock (`key`). catsMet keeps the last 200 of those keys, so it is no count of anything.
export function hello(state, key) {
  const met = state.catsMet ??= [];
  state.hellos = (state.hellos ?? met.length) + 1;
  if (met.includes(key)) return false;
  met.push(key);
  if (met.length > 200) met.shift();
  return true;
}
const VICE = ['buzz', 'steady', 'high', 'lungs', 'trip'];

// The rider's sheets, made when first wanted. Started fresh, the trophy case counts what the save already shows was done
// (tricks, fish, photos, finds, nights out...), so a long-ridden save gets its trophies at once.
export function trophies(state) {
  if (state.trophies) return state.trophies;
  const n = {};
  for (const id of ['tricks', 'fishing', 'dominoes', 'photo', 'glide', 'find', 'errand', 'trailwork', 'cat', 'boat']) n[id] = SIGNALS[id](state);
  n.camp = state.camp?.nights ?? 0;
  n.sprint = Object.keys(state.best ?? {}).length;
  n.biathlon = state.biathlonBest != null ? 1 : 0;
  n.discgolf = Object.keys(state.discHoles ?? {}).length;
  n.minigolf = Math.max(Object.keys(state.golfHoles ?? {}).length, Object.values(state.golf ?? {}).reduce((a, c) => a + Object.keys(c.holes).length, 0));
  n.kendama = (state.kendamaDone ?? []).length;
  n.hangout = Object.values(state.mates ?? {}).reduce((a, m) => a + (m.met || 0), 0);
  n.birds = Object.values(state.birds ?? {}).filter(e => e.seen).length;
  return state.trophies = { n, got: [], days: {}, clifford: 0, past: [], seeded: true };
}
export function today(state) {
  return state.day ??= freshDay(state, 1);
}
const freshDay = (state, k) => ({ k, t: 0, odo: state.odo ?? 0, did: {}, vice: false, got: [], mates: [], litter: 0 });

// ---- What the games call ----
const queue = [];
let sleeping = false, sleptAt = null;
// Something done: did('discgolf'), did('boat', 35), did('discgolf', 1, 'Hollis Course'). Read on the next tick.
export function did(id, n = 1, detail = null) { if (ACT[id] && queue.length < 200) queue.push([id, n, detail]); }
// The second story keeps no day sheet and pays no trophies, but its outposts wait on how often a thing was done
// (second/ch6posts.js: the disc round, the tent). So there what was done is only counted.
export function tally(state) {
  const T = trophies(state);
  while (queue.length) { const [id, n] = queue.shift(); T.n[id] = (T.n[id] ?? 0) + n; }
}
// The record of things done by map (the passport reads it): n times, the first and last date. detail adds a second
// entry for that particular place or course as well as the activity's own.
export function logDone(state, id, n = 1, detail = null, map = MAP_ID) {
  const m = (state.done ??= {})[map] ??= {}, date = new Date().toISOString().slice(0, 10);
  for (const key of detail ? [id, `${id}:${detail}`] : [id]) {
    const e = m[key] ??= { n: 0, first: date };
    e.n += n; e.last = date;
  }
}
export const doneOn = (state, map, key) => state.done?.[map]?.[key] ?? null;
// Gone to sleep: the day closes on the next tick.
// place: where, for the day book's page (a campsite's name, 'home', or nothing).
export function slept(place = null) { sleeping = true; sleptAt = place; }

// ---- A tick: a couple of times a second, with the seconds of play since the last one ----
// can: { lifts, gliders, jobs } true where the map has them (false leaves that thing out of the True Best Day Ever).
// Returns what to show: [{ kind: 'did' | 'step' | 'daily' | 'trophy' | 'lost' | 'day', ... }].
let last = null, coffeeGap = Infinity;
export function tick(state, dt, can = {}) {
  const out = [], T = trophies(state);
  let d = today(state);
  d.mates ??= []; d.did ??= {}; d.got ??= [];
  // The first tick after a load only takes the save's readings.
  const now = Object.fromEntries(Object.entries(SIGNALS).map(([k, f]) => [k, f(state)]));
  const mates = Object.fromEntries(Object.entries(state.mates ?? {}).map(([id, m]) => [id, m.met || 0]));
  if (!last) { last = { now, mates }; if (T.seeded) { T.seeded = false; out.push(...trophyCheck(state, true)); } return out; }
  d.t += dt;
  const up = k => Math.max(0, now[k] - last.now[k]);
  for (const k of ['tricks', 'fishing', 'dominoes', 'photo', 'glide', 'find', 'errand', 'trailwork', 'cat', 'boat']) if (up(k) > 0 && up(k) < 1e5) queue.push([k, up(k)]);
  coffeeGap += dt;
  if (up('coffee') > 5 && coffeeGap > 90) { queue.push(['coffee', 1]); coffeeGap = 0; }   // each sip tops it up: a cup is one coffee
  d.litter += up('litter');
  for (const [id, n] of Object.entries(mates)) if (n > (last.mates[id] ?? 0)) { queue.push(['hangout', n - (last.mates[id] ?? 0)]); if (!d.mates.includes(id)) d.mates.push(id); }
  if (!d.vice && VICE.some(k => up(k) > 0.5)) {
    d.vice = true;
    if (d.t > 60) out.push({ kind: 'lost', text: 'That\'s the Matt Clifford Award gone for today.' });
  }
  last = { now, mates };
  // What was done.
  const can$ = a => !a.can || can[a.can] !== false;
  const doneToday = () => ACTS.filter(a => can$(a) && (d.did[a.id] ?? 0) >= needOf(a)).length;
  const all = ACTS.filter(can$).length;
  while (queue.length) {
    const [id, n, detail] = queue.shift(), a = ACT[id], was = d.did[id] ?? 0;
    T.n[id] = (T.n[id] ?? 0) + n;
    logDone(state, id, n, detail);
    d.did[id] = was + n;
    if (was < needOf(a) && d.did[id] >= needOf(a)) out.push({ kind: 'did', act: a, n: doneToday(), all });
  }
  // The day's steps, as they come.
  const n = doneToday();
  for (const st of STEPS) if (!d.got.includes(st.id) && n >= Math.min(st.need, all)) {
    d.got.push(st.id);
    T.days[st.id] = (T.days[st.id] ?? 0) + 1;
    state.caps += st.pay;
    out.push({ kind: 'step', step: st, pay: st.pay, n, all });
  }
  for (const a of DAILY) if (a.test && !d.got.includes(a.id) && a.test(d, state)) {
    d.got.push(a.id); state.caps += a.pay; out.push({ kind: 'daily', award: a, pay: a.pay });
  }
  // The end of the day: asleep, or two hours of play with none.
  if (sleeping || d.t >= DAY_CAP) {
    const why = sleeping ? 'sleep' : 'long';
    sleeping = false;
    const clean = !d.vice && d.t >= CLIFFORD.mins * 60 && (state.odo ?? 0) - d.odo >= CLIFFORD.far;
    if (clean) { d.got.push('clifford'); T.clifford = (T.clifford ?? 0) + 1; state.caps += CLIFFORD.pay; }
    const step = [...STEPS].reverse().find(st => d.got.includes(st.id));
    T.past = [{ k: d.k, n, all, step: step?.id ?? null, clifford: clean, km: Math.round(((state.odo ?? 0) - d.odo) / 100) / 10, mins: Math.round(d.t / 60) }, ...(T.past ?? [])].slice(0, 7);
    out.push({ kind: 'day', sheet: d, place: why === 'sleep' ? sleptAt : null, day: d.k, n, all, step, clifford: clean, pay: clean ? CLIFFORD.pay : 0, why });
    d = state.day = freshDay(state, d.k + 1);
  }
  out.push(...trophyCheck(state));
  return out;
}

// Trophies newly earned: paid and listed. quiet: the case opening on an old save, said as one line.
function trophyCheck(state, quiet = false) {
  const T = trophies(state), got = [];
  for (const t of TROPHIES) if (!T.got.includes(t.id) && t.test(T, state)) { T.got.push(t.id); state.caps += t.pay; got.push(t); }
  if (!got.length) return [];
  if (quiet) return [{ kind: 'case', n: got.length, pay: got.reduce((a, t) => a + t.pay, 0) }];
  return got.map(t => ({ kind: 'trophy', trophy: t, pay: t.pay }));
}

// For the Book tab and the pause menu: the day so far.
export function summary(state, can = {}) {
  const d = today(state), can$ = a => !a.can || can[a.can] !== false;
  const acts = ACTS.filter(can$).map(a => ({ ...a, got: Math.min(d.did[a.id] ?? 0, needOf(a)), done: (d.did[a.id] ?? 0) >= needOf(a) }));
  const n = acts.filter(a => a.done).length, all = acts.length;
  const next = STEPS.find(st => !d.got?.includes(st.id));
  const rode = (state.odo ?? 0) - d.odo;
  const clifford = d.vice ? 'gone' : d.t >= CLIFFORD.mins * 60 && rode >= CLIFFORD.far ? 'earned at bedtime' : 'on';
  return { day: d.k, n, all, acts, next, nextNeed: next ? Math.min(next.need, all) : null, mins: d.t / 60, rode, clifford, got: d.got ?? [], left: Math.max(0, DAY_CAP - d.t) };
}

// For check.mjs: forget the readings, as a page load does.
export function reset() { last = null; coffeeGap = Infinity; queue.length = 0; sleeping = false; sleptAt = null; }
