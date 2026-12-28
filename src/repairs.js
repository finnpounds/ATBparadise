// Repairs (Finn, 2026-12-22: "cook on a full cohesive story with the repair concept. chapters per island, starling first"): the
// machinery a chapter of the story runs on. A chapter is a list of work orders, each something broken on the island; mending one
// switches a piece of the game on. Any order can be done first; only the chapter's last one waits for the rest. Nothing here draws
// (repairMesh.js does) and nothing here is about one island: the words, places and rules of a chapter are its own file
// (firstday.js is Little Ringham's), and the ground gives the places (world.REPAIRS).
//
// state.work, in the map's save, is there only in a game that began with the chapter: { on, met, done: [ids], part: { id: {...} },
// said, end, murph, at, came, left, tidy, ... }. Without it everything is mended, so an older save and Explore are as they always were.
//
// An order: { id, name, say, goal(s, p), where(s, p), spots(s, p), done(s, p), frame?(s, p, at), last?, scene?: false (none when it is done), pay, on, page, theory, then?(s, ev) }
//   p is the order's own part of the save. spots are what can be done now: { id, x, z, r?, label, say?, job?, stand?, need?, do(s, p, ev) };
//   from: how many must be done before it is on the board at all (the board grows; whatever is done, there is always something on it).
//   needs: [ids] that must be done first, instead (a last order that waits for some, not all).
// A chapter's `pages` is how many of the logbook come before it: it is one book, all the islands long (nine on Little Ringham, the drawbridge's with them).
//   job is a trail job's shape (activities.js startWork: tool, strokes, doing); the hint while you work is "Tap ✕ to" and the spot's label, so a label starts with a verb. ev is the list of things for main.js to show.
//   leaf { where(), label }: the logbook's page is tucked into the mended thing, to be found (without one it comes with the job done). wall: the
//   card on the order wall. pamphlet: the title of Murph's theory. book: the day book's sentence. extra: not one the chapter waits for, and not
//   heard of till ready(s). by: { x, z }, where Murph stands about when the thing itself is out over the water.
// A chapter's other words: lines (ringhamlines.js; smalltalk.js picks), pairs [{ id, at(s), who, says }] overheard once a day by whoever is near,
// and finds [{ id, ok(s), where(), label, job?, stand?, near?, do(s, ev) }], things to come across that nobody lists (near: said once, close by).
import * as world from './world.js';
import * as rides from './rides.js';
import { MAP_ID } from './maps.js';
import { FIRST_DAY } from './firstday.js';
import { THE_TECH } from './thetech.js';
import { THE_CLOCK } from './theclock.js';
import { LOCH_RING } from './lochring.js';
import { OLD_CHAINSTAY } from './oldchainstay.js';
import { MONTE_CASSETTA } from './montecassetta.js';
import { TALLSTEM } from './tallstem.js';
import { BRAZE_PEAK } from './brazepeak.js';
import { SPINDLE_CREEK } from './spindlecreek.js';
import { PINCH_FLATS } from './pinchflats.js';
import { CLEARANCEVILLE } from './clearanceville.js';
import { PARADISE_KEY } from './paradisekey.js';
import { FELLS_KEY } from './fellskey.js';
import { locals } from './locals.js';
import { PEOPLE } from './people.js';
import { anglers } from './fishing.js';
import { sunHour } from './climate.js';
import { pick } from './smalltalk.js';
import { prize } from './loot.js';
import { quest } from './pay.js';
import * as wren from './wren.js';
import { TURNED } from './longway.js';
import { SMALL as TABLE_SMALL } from './keys.js';

export const PLACES = world.REPAIRS ?? null;
export const CHAPTERS = [FIRST_DAY, THE_TECH, THE_CLOCK, LOCH_RING, OLD_CHAINSTAY, MONTE_CASSETTA, TALLSTEM,
  BRAZE_PEAK, SPINDLE_CREEK, PINCH_FLATS, CLEARANCEVILLE, PARADISE_KEY, FELLS_KEY];   // the outer islands (keys.js), a line of their own
export const CHAPTER = CHAPTERS.find(c => c.map === MAP_ID && c.orders.length) ?? null;
// The islands the story is on now (map ids) besides this one: the stations put their lines first. A chapter can have several (longway.js), in
// any order; one that is told is in s.late. s.chapter goes 1, 2, 2.5 (the first fork: two islands, either first), 3, 4: `at` is where on it a chapter begins, if not
// at its number, and one of the long way round's can still be done any time after.
export const lookFor = s => on(s) ? wren.elsewhere(s) : null;   // and, all of them told, the one Wren is on
const from = c => c.at ?? c.n, now = (s, c) => c.n === 4 ? s.chapter >= from(c) && !s.late?.[c.map] && (!c.outer || c.map === MAP_ID || !!s.isles?.includes(c.map)) : s.chapter === from(c);   // outer (keys.js): once its boat or train runs
const rank = (s, c) => c.outer ? 2 : from(c) === s.chapter ? 0 : 1;       // the chapter you are up to, then one passed by, then the outer islands
export const outer = s => CHAPTERS.filter(c => c.outer && s.isles?.includes(c.map)).map(c => c.map);   // of the outer islands, the ones a boat or train goes to
export const headedFor = s => CHAPTERS.filter(c => now(s, c) && c.map !== MAP_ID).sort((a, b) => rank(s, a) - rank(s, b)).map(c => c.map);
const ORDERS = CHAPTER?.orders ?? [];

// A game with nothing in it yet starts on the first chapter; a later one begins the first time you get off on its island with the one
// before it done (s.chapter, the rider's save). Called once, on load, before anything reads the save.
// Come early, with the chapter before still going, the island is as it is in Explore, and `early` (the map's save) lets its own begin when its turn comes.
const newWork = () => ({ on: true, met: false, done: [], part: {}, said: null, end: 0 });
export function begin(s) {
  if (CHAPTER && from(CHAPTER) > s.chapter && s.work === undefined && !s.story) s.early = true;
  if (CHAPTER && s.work === undefined && (!s.story || s.early) && (CHAPTER.n ? now(s, CHAPTER) : !s.pass && (s.odo ?? 0) < 300)) s.work = newWork();
  return on(s);
}
export const on = s => !!(CHAPTER && s.work?.on);
// ---- Explore, open (Finn, 2026-12-28: "it should probably just be full archipelago access ... all lifts running and everything") ----
// The island as it is when its chapter is over: every order done, everybody it lets move out and about with what they ask. The game's own work is put by whole in
// state.workWas and comes back as it was with the long story (Settings), so nothing done in either is lost. Called on every load, before anything reads the save.
export function openUp(s) {
  const first = !!CHAPTER && !CHAPTER.n && !s.story && !s.pass && (s.odo ?? 0) < 300;   // a brand new game
  const had = s.pass;
  s.roam = s.pass = true;                                  // the rail pass too: every island from the start
  if (!CHAPTER) return;
  if (!s.work?.open) {
    const w = s.work ?? (first ? newWork() : null);
    if (!w && !s.story) s.early = true;                    // its chapter can still begin, when the long story is on and gets to it
    s.workWas = w; s.passWas = had ?? null;
    s.work = { on: true, open: true, part: JSON.parse(JSON.stringify(w?.part ?? {})), came: { ...w?.came }, talk: w?.talk, cup: w?.cup };
  }
  const all = ORDERS.map(o => o.id);                       // again each time: an order added since is done too
  Object.assign(s.work, { met: true, done: all, end: CHAPTER.after.length, said: 'over', letter: true, arrived: true, train: true, drawer: true, pages: all, tracts: all, noticed: (CHAPTER.finds ?? []).map(f => f.id) });
}
export function closeUp(s) {
  delete s.roam;
  if (!s.work?.open) return;
  const asks = Object.entries(s.work.part).filter(([k]) => k.startsWith('ask:')), was = s.workWas;
  if (was) { for (const [k, p] of asks) was.part[k] = p; s.work = was; } else delete s.work;
  if (s.passWas == null) delete s.pass; else s.pass = s.passWas;
  delete s.workWas; delete s.passWas;
}
// What has truly been mended in a save, whichever way it is being played.
export const mended = s => (s?.work?.open ? s.workWas : s?.work)?.done ?? [];
// Is this thing working? Always, but in a game on the chapter with its order still open.
export const fixed = (s, id) => !on(s) || s.work.done.includes(id) || !ORDERS.some(o => o.id === id);
// Standing still for want of mending: a lift, until its order lets it run (its last step is the ride up).
export const liftStopped = (s, l) => { const id = l.name === CHAPTER?.lift ? 'lift' : CHAPTER?.lifts?.[l.name]; return !!id && !fixed(s, id) && !(id === 'lift' ? partOf(s, id).step === 3 : partOf(s, id).runs?.includes(l.name)); };
// And a railway line (railway.js), until its order sets it off; and a lift that goes, but can't be got on or off half way.
const waits = (s, id, name) => !!id && !fixed(s, id) && !partOf(s, id).runs?.includes(name);
export const lineStopped = (s, l) => waits(s, CHAPTER?.rails?.[l.name], l.name);
export const middleShut = (s, l) => waits(s, CHAPTER?.middle?.[l.name], l.name);
// A bridge that will not be hurried over (CHAPTER.slow), until its order is done: (x, z) to b is the bit just ridden. Over the middle faster than
// its pace, this is what to say as it hands you back; otherwise null.
export function sentBack(s, x, z, b) {
  const w = CHAPTER?.slow, br = w && !fixed(s, w.order) && world.BRIDGES.find(q => q.name === w.bridge);
  if (!br || Math.hypot(b.vx, b.vz) < w.pace) return null;
  const c = Math.sin(br.heading), d = Math.cos(br.heading), u = (p, q) => (p - br.a[0]) * c + (q - br.a[1]) * d - br.len / 2, off = (b.x - br.a[0]) * d - (b.z - br.a[1]) * c;
  if (Math.abs(off) > br.w / 2 || Math.abs(u(x, z)) > 3 || u(x, z) * u(b.x, b.z) > 0) return null;
  const p = partOf(s, w.order), n = p.sent = (p.sent ?? 0) + 1;
  return w.say[Math.min(n, w.say.length) - 1];
}
// The same for a machine of Wrenchberg's (machines.js asks): a lift by its line, anything else by the order it belongs to.
export const machineWorks = (s, id) => { const l = Object.keys(CHAPTER?.lifts ?? {}).find(n => n.toLowerCase().replace(/ /g, '-') === id); return l ? !liftStopped(s, { name: l }) : fixed(s, CHAPTER?.machines?.[id]) || !!partOf(s, CHAPTER.machines[id]).runs?.includes(id); };
export const partOf = (s, id) => (s.work.part[id] ??= {});
export const over = s => on(s) && s.work.end >= CHAPTER.after.length;
const heardOf = (s, o) => !o.extra || !!o.ready?.(s) || s.work.done.includes(o.id);
const rest = s => ORDERS.filter(o => !o.last && !o.extra && !s.work.done.includes(o.id));
const open = s => s.work.met ? ORDERS.filter(o => !s.work.done.includes(o.id) && heardOf(s, o) && (o.needs ? o.needs.every(id => s.work.done.includes(id)) : o.last && o.from === undefined ? !rest(s).length : s.work.done.length >= (o.from ?? 0))) : [];
const main = s => open(s).filter(o => !o.extra);
// The one on the objective line: the next in the list, but for a chapter that says which comes `first` (one near its board). Only what is
// suggested: any can be done in any order.
const lead = s => { const m = main(s), said = s.work.said, f = CHAPTER.first; return f && (!said || said === 'meet' || said === f) && m.find(o => o.id === f) || m.find(o => o.id === s.work.next) || m[0]; };
// Which that is, once one is done: the one you have begun, or else the nearest to where you are (it was the next in the list, which sent you from one end
// of an island to the other and back). Kept in the map's save as state.work.next, so it doesn't change as you ride. The first day keeps its order: it teaches in it.
function choose(s, at) {
  const w = s.work, m = CHAPTER.n && w.met ? main(s) : [];
  if (!m.length || m.some(o => o.id === w.next)) return;
  const begun = o => { const p = w.part[o.id]; return !!p && ((p.step ?? 0) > 0 || !!p.runs); }, far = o => { const q = o.where(s, partOf(s, o.id), at); return q ? Math.hypot(q.x - at.x, q.z - at.z) : 1e9; };
  const some = [m.filter(o => o.id === w.said), m.filter(begun), m.filter(o => !o.last), m].find(q => q.length);
  w.next = some.map(o => [far(o), o.id]).sort((a, b) => a[0] - b[0])[0][1];
}
// ---- A lift back (Finn, 2026-12-24, of the other story: what bored was riding back to where you had just been) ----
// Bev has the plow in winter and a van the rest of the year. Where a step of an order sends you back to somewhere that order has already had you,
// farther than this, she is there and going that way. Nobody has to: ride off and she goes. p.been is where an order has been worked at.
const FAR = 450, BEV = [
  ['It’s on my way', 'It’s an island. Everything’s on my way. I just go round till I’ve been there.'],
  ['Mind the eggs', 'Mind the eggs. No, those are door handles. Mind them anyway.'],
  ['The radio or the heater', 'You can have the radio or you can have the heater. There’s one knob.'],
  ['Not fast', 'I don’t go fast. In winter I’m a plow, and it stays with you.'],
  ['Share with the dog', 'That’s the dog’s seat. He’s not here today. It’s still his seat.'],
  ['Nothing to pay', 'Nothing to pay. You mended the last thing I was going to complain about.'],
  ['The long story', 'I was going to tell you a story, but we’re here. It’s a good one. It’s a longer road that one.'],
];
function been(s, o, q, ev) {
  const p = partOf(s, o.id), w = s.work;
  w.van = null;
  (p.been ??= []).push([Math.round(q.x), Math.round(q.z)]);
  if (s.work.done.includes(o.id) || !CHAPTER.n || o.ride?.(s, p)) return;      // (nor where the way back is itself the work: rides.js)
  const to = o.where(s, p, q), back = to && p.been.some(([x, z]) => Math.hypot(x - to.x, z - to.z) < 40);
  if (back && Math.hypot(to.x - q.x, to.z - q.z) > FAR) { w.van = { order: o.id, from: [q.x, q.z], to: [to.x, to.z] }; ev.push({ kind: 'van' }); }
}
// Is she here? { x, z } she takes you to, and to(s) gets in: what she says, [head, words].
export function vanAt(s, x, z) {
  const v = on(s) && s.work.van;
  if (!v || Math.hypot(v.from[0] - x, v.from[1] - z) > 12) return null;
  return { x: v.to[0], z: v.to[1], order: ORDERS.find(o => o.id === v.order)?.name, go() { s.work.van = null; const n = s.work.vans = (s.work.vans ?? 0) + 1; return BEV[(n - 1) % BEV.length]; } };
}
export const isOpen = (s, id) => on(s) && open(s).some(o => o.id === id);

// The last order done and its words not all said: they come first, before anything still on the board (a later chapter's last order can be
// done with others still open).
const closing = s => ORDERS.some(o => o.last && s.work.done.includes(o.id)) && s.work.end < CHAPTER.after.length;
// The step the objective line is on, in the shape story.js current() gives. null once the chapter is over.
function step(s, at) {
  const w = s.work, C = CHAPTER;
  if (!w.met) return { ...C.meet, key: 'meet' };
  const o = !closing(s) && lead(s);
  if (o) { const p = partOf(s, o.id); return { key: o.id, who: o.who ?? C.who, chapter: `Work order: ${o.name}`, goal: o.goal(s, p, at), say: o.say, where: () => o.hidden?.(s, p, at) ? null : o.star?.(s, p, at) ?? o.where(s, p, at) }; }
  const e = C.after[w.end] ?? (!s.roam && wren.here(s) && !wren.found(s) ? wren.STEP : null);      // the last island of all has one more: Wren
  return e ? { ...e, key: e.id } : null;
}
export function current(s, at) {
  const q = step(s, at);
  return q && { id: q.key, who: q.who, chapter: q.chapter ?? CHAPTER.name, say: q.say, goal: q.goal, n: -1, progress: '', target: q.where?.(s) ?? null };
}
// The orders still open besides the one on the objective line, for the map's Missions tab.
export function missions(s) {
  if (!on(s)) return [];
  return open(s).filter(o => o !== (!closing(s) && lead(s))).map(o => { const p = partOf(s, o.id); return { id: `work:${o.id}`, repair: o.id, group: 'Work orders', title: o.goal(s, p), note: `${o.name} · any order you like`, at: o.where(s, p) }; });
}
// The order book, for the shed's wall, the Book tab and any other screen: one entry an order. state is 'shut' (waits for the others), 'open'
// or 'done'; count [done, of] where it comes in parts; at where it is now; opened who it let move: { who, order, came: [x, z, yaw] | null, ask, asked: null | 'on' | 'done' }.
export const orderBook = s => !on(s) || s.roam ? [] : ORDERS.filter(o => heardOf(s, o)).map((o, i) => {
  const done = s.work.done.includes(o.id), p = s.work.part[o.id] ?? {}, m = MOVES.find(q => q.order === o.id);
  return { n: i + 1, id: o.id, name: o.name, who: o.who ?? CHAPTER.who, done, state: done ? 'done' : isOpen(s, o.id) ? 'open' : 'shut', count: o.count?.(p) ?? null, at: o.where(s, p), on: o.on, say: o.say, wall: o.wall ?? null, page: done && (!o.leaf || s.work.pages?.includes(o.id)) ? o.page : null,
    tract: s.work.tracts?.includes(o.id) ? { title: o.pamphlet ?? o.name, text: o.theory } : null,
    opened: m ? { who: called(folk(m)) ?? m.new?.name ?? m.who, order: o.id, came: s.work.came?.[o.id] ?? null, ask: m.ask?.id ?? null, asked: s.side?.done?.includes(m.ask?.id) ? 'done' : s.side?.on?.[m.ask?.id] ? 'on' : null } : null };
});

function finish(s, o, ev) {
  const had = new Set(open(s).map(q => q.id));
  s.work.done.push(o.id);
  const pay = quest(o.pay ?? 0);
  s.caps += pay;
  if (o.scene !== false) ev.push({ kind: 'scene', id: o.id });      // its cutscene, if it has one (scenes.js): what is said comes after it
  ev.push({ kind: 'done', goal: `${o.name}`, pay }, { kind: 'page', n: (CHAPTER.pages ?? 0) + s.work.done.length, id: o.id, order: o.name, on: o.on, book: o.book, text: o.leaf ? null : o.page });
  (s.work.at ??= {})[o.id] = [s.odo ?? 0, s.day?.k ?? 0];
  o.then?.(s, ev);
  prize(s, o.id, ev);
  const more = open(s).filter(q => (q.from || q.needs) && !had.has(q.id)).map(q => q.name);
  if (more.length) ev.push({ kind: 'board', names: more });
  const spot = o.theory && murphSpot(o.by ?? o.where(s, partOf(s, o.id)));
  if (spot) s.work.murph = { id: o.id, at: spot };
}
function check(s, ev, at) {
  for (const o of open(s)) { const p = partOf(s, o.id); o.frame?.(s, p, at, ev); if (o.done(s, p, at)) finish(s, o, ev); }
}
// A few times a second, with where the rider is. Events: 'say', 'done' as story.js's, and 'page' (a logbook page), 'refit' (the bike
// has changed), 'reveal' { x, z, r }, 'tip' { x, z, who, title }, 'mend' { crossing }, 'ring', 'train', 'scene' { id } (scenes.js).
// Come to somebody: near them, or stopped (or on foot) as far off as their shop's own button reaches. That button came up first and there was no other (Finn, 2026-12-26).
const metAt = (k, at, r = 4.5) => { const d = Math.hypot(k.x - at.x, k.z - at.z); return d < r || r === 4.5 && (at.vx === undefined ? d < 7 : d < 12 && Math.hypot(at.vx, at.vz) < 1.2); };
export function tick(s, at, pad, touch) {
  const ev = [], w = s.work;
  wren.keep(s);
  if (!w.met) {
    const k = CHAPTER.meet.where();
    if (metAt(k, at)) {
      w.met = true;
      const pay = quest(CHAPTER.meet.pay);
      s.caps += pay;
      ev.push({ kind: 'done', goal: CHAPTER.meet.goal, pay });
      CHAPTER.meet.then?.(s, ev);
    }
  } else check(s, ev, at);
  if (w.van && Math.hypot(w.van.from[0] - at.x, w.van.from[1] - at.z) > 60) w.van = null;
  choose(s, at);
  // An order you have come to by yourself, not by way of the objective line, is told as you get there (but where the board is: there you'd be told all of them).
  const board = CHAPTER.meet.where();
  if (w.met && CHAPTER.n && Math.hypot(board.x - at.x, board.z - at.z) > 40) for (const o of open(s).filter(q => q !== lead(s))) {
    const p = partOf(s, o.id), to = !p.told && o.where(s, p, at);
    if (to && Math.hypot(to.x - at.x, to.z - at.z) < 25) { p.told = true; ev.push({ kind: 'say', who: o.who ?? CHAPTER.who, chapter: o.name, goal: o.goal(s, p, at), text: typeof o.say === 'function' ? o.say(pad, touch, s) : o.say }); break; }
  }
  moves(s, at, ev);
  about(s, at, ev);
  const e = w.met && (closing(s) || !main(s).length) && CHAPTER.after[w.end];
  if (e && w.said === e.id && e.near && metAt(e.near(), at, e.reach)) {
    const pay = quest(e.pay ?? 0);
    s.caps += pay;
    ev.push({ kind: 'done', goal: e.goal, pay });
    e.then?.(s, ev);
    w.end++;
  }
  if (sitting !== null && performance.now() - sitting > 1100) {                 // sat down by Wren, all the way
    sitting = null;
    if (wren.here(s) && !wren.found(s)) { w.said = 'over'; w.card = 'due'; wren.meet(s, ev); return ev; }
  }
  if (w.card === 'due' && Math.hypot(wren.SPOT.x - at.x, wren.SPOT.z - at.z) > 120) { w.card = 'read'; ev.push({ kind: 'say', ...wren.LAST }); }
  const q = step(s, at), key = q?.key ?? 'over';
  if (key === 'wren' && w.said !== key) {
    const { say, ...of } = wren.letter(w.said === 'over' ? null : CHAPTER.last);
    w.said = key;
    ev.push({ kind: 'say', ...of, text: say });
    return ev;
  }
  if (w.said !== key && !(key === 'over' && CHAPTER.train?.stops && !w.train)) {   // the last words wait for the train, where it stops
    w.said = key;
    const p = q && CHAPTER.n && ORDERS.some(o => o.id === key) && partOf(s, key);
    if (p?.told) return ev;                               // told already, when you came by it
    if (p) p.told = true;
    if (q) ev.push({ kind: 'say', who: q.who, chapter: q.chapter, goal: q.goal, text: typeof q.say === 'function' ? q.say(pad, touch, s) : q.say });
    else ev.push({ kind: 'say', who: CHAPTER.last.who, chapter: CHAPTER.last.chapter ?? 'The end of the first day', goal: CHAPTER.last.goal, text: addressed(s, CHAPTER.last.say) + (w.turned ? ` ${TURNED}` : '') });
  }
  return ev;
}
// A chapter with a place of its own to come in at (`arrive`: { from, port, x, z, heading }): what it is, the first time you cross from
// an island before it (`from`, a list) with the board not yet found, wherever you left from and even if you had been before it had one. The letter is said (again), after the scene.
export function arrival(s, from) {
  const a = CHAPTER?.arrive;
  if (!on(s) || !a?.from.includes(from) || s.work.met || s.work.arrived) return null;
  s.work.arrived = true; s.work.letter = false;
  return a;
}
// What Hal calls you in a letter: Chief from the end of The Big Ring on.
const addressed = (s, words) => s.chapter >= 4 ? words : words?.replace('Dear Chief', 'Dear Tech');
export const opens = s => on(s) && !s.work.letter && !(CHAPTER.arrive && !s.work.arrived);   // the island's opening scene is about to play, by itself (soundgate.js)
// The letter you arrive with: said once, before the first ride's lessons.
export function letter(s) {
  if (!on(s) || s.work.letter) return [];
  s.work.letter = true;
  return [...(CHAPTER.arrive && !s.work.arrived ? [] : [{ kind: 'scene', id: 'arrive' }]), { kind: 'say', ...CHAPTER.letter, text: addressed(s, CHAPTER.letter.text) }];
}

// What there is to do where you stand: the nearest open spot in reach (`more`: so many metres past it), or null.
export function spotAt(s, x, z, more = 0) {
  if (!on(s)) return null;
  let best = null, far = Infinity;
  const look = (q, by) => { const d = Math.hypot(q.x - x, q.z - z); if (d < (q.r ?? 3.6) + more && d < far) { far = d; best = { ...q, ...by }; } };
  for (const o of open(s)) for (const q of o.spots(s, partOf(s, o.id))) look(q, { order: o.id });
  for (const f of findable(s)) look({ ...f, ...f.where() }, { find: f });
  for (const m of MOVES) { const q = askStep(s, m); if (q?.label) look({ ...q, ...q.where(s) }, { ask: m }); }
  return best;
}
// What stands opened up where a job wants something to be done to (workorder.js `kit`), shut again once it is done.
export const kits = s => !on(s) ? [] : ORDERS.flatMap(o => o.kits?.(s, partOf(s, o.id), s.work.done.includes(o.id)) ?? []);
// Done there (the strokes put in, if it wanted any): what happened, as events.
export function act(s, q) {
  if (q.ask) return stepDone(s, q.ask);
  if (q.find) { const got = []; q.find.do(s, got); return got; }
  const o = ORDERS.find(k => k.id === q.order), ev = [];
  if (!o || !isOpen(s, o.id)) return ev;
  const p = partOf(s, o.id);
  q.do(s, p, ev);
  if (o.done(s, p)) finish(s, o, ev);
  been(s, o, q, ev);
  return ev;
}

// What is lying about to be found: the logbook's pages, each in the thing it is about once that works, and the chapter's own finds.
const LEAVES = ORDERS.filter(o => o.leaf).map(o => ({ id: `leaf:${o.id}`, prop: 'page', r: 2.8, ...o.leaf, ok: s => s.work.done.includes(o.id) && !s.work.pages?.includes(o.id),
  do(s, ev) { (s.work.pages ??= []).push(o.id); ev.push({ kind: 'leaf', id: o.id, n: s.work.pages.length, order: o.name, text: o.page }); } }));
const FINDS = [...LEAVES, ...(CHAPTER?.finds ?? [])];
const findable = s => FINDS.filter(f => f.ok(s));
// What goes on round you: a find that makes itself heard, two people talking, and Murph off to somewhere with a theory still to tell.
function about(s, at, ev) {
  const w = s.work, k = s.day?.k ?? 0, by = (q, r) => q && Math.hypot(q.x - at.x, q.z - at.z) < r;
  for (const f of CHAPTER.finds ?? []) if (f.near && !w.noticed?.includes(f.id) && f.ok(s) && by(f.where(), 7)) { (w.noticed ??= []).push(f.id); ev.push({ kind: 'notice', text: f.near }); }
  for (const p of CHAPTER.pairs ?? []) if (w.overheard?.[p.id] !== k && by(p.at(s), 10)) { (w.overheard ??= {})[p.id] = k; ev.push({ kind: 'say', who: '', chapter: '', goal: p.who, text: p.says, now: p.now ?? true }); }
  if (w.murph) return;
  const o = ORDERS.find(q => q.theory && w.done.includes(q.id) && !w.tracts?.includes(q.id));
  if (!o || !clearOf(at, o.where(s, partOf(s, o.id)).x, o.where(s, partOf(s, o.id)).z)) return;
  const to = murphSpot(o.by ?? o.where(s, partOf(s, o.id)));
  if (to) w.murph = { id: o.id, at: to }; else (w.tracts ??= []).push(o.id);
}
// What someone has to say for themselves (smalltalk.js), or null. often: they have other business to talk about as well.
export function chat(s, name, often = false) {
  let L = on(s) && CHAPTER.lines?.[name];
  if (!L) return null;
  const p = PEOPLE.find(q => q.name === name && q.role === 'visitor'), own = typeof p?.line === 'function' ? p.line(s) : p?.line;   // someone the chapter brought has a line of their own as well
  if (own) L = { ...L, subject: [own, ...(L.subject ?? [])] };
  const has = id => s.work.done.includes(id) ? 'done' : ORDERS.some(o => o.id === id) ? 'open' : null, h = s.settings?.daynight === false ? 12.5 : sunHour(s.clock ?? 12.5, s.year);
  return pick(s, name, L, has, { h, wet: !!s.weather?.raining, day: s.day?.k ?? 0 }, { often, met: !MOVES.some(m => s.work.came?.[m.order] && (called(folk(m)) ?? m.who) === name) });
}

// Murph, who has a theory: by the last thing mended, till heard. Where: clear, level, dry ground 8 to 14 m off it.
function murphSpot(to) {
  for (let r = 8; r <= 16; r += 2) for (let k = 0; k < 16; k++) {
    const a = k * 2.4, x = to.x + Math.sin(a) * r, z = to.z + Math.cos(a) * r, y = world.height(x, z);
    if ([[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([u, v]) => !world.blocked(x + u, z + v) && !['water', 'ice'].includes(world.surfaceAt(x + u, z + v)) && Math.abs(world.height(x + u, z + v) - y) < 0.35)) return [x, z, Math.atan2(to.x - x, to.z - z)];
  }
  return null;
}
export const murph = s => on(s) && s.work.murph?.at ? s.work.murph : null;
export function murphSays(s) {
  const o = ORDERS.find(k => k.id === s.work.murph?.id);
  s.work.murph = null;
  if (!o) return null;
  (s.work.tracts ??= []).push(o.id);
  s.caps++;
  s.work.heard = (s.work.heard ?? 0) + 1;
  return s.work.heard === 1 && CHAPTER.murph ? `${CHAPTER.murph} ${o.theory}` : o.theory;
}

// Has a side quest's `after` been reached? The chapter's own table turns the older story's steps into its orders.
export const passed = (s, id) => { const k = CHAPTER.after4side?.[id] ?? id; return s.work.done.includes(k) || (s.side?.done ?? []).some(q => q === id || q === k); };

// ---- Who moves ----
// The point of the whole thing (Finn, 2026-12-22: "fixing things lets people do things, and changes the world ... new side quests when
// people move as well"). A chapter's `moves`: someone who, once an order is done, goes and does what it was stopping them doing.
//   { order, who (a person's id, an angler's name or a local's id), new? (someone not on the island before), spot(s) [x, z, yaw], line (the day book's words),
//     ask: the side quest they open when you talk to them where they are now { id, goal, pay, say, steps | count }, leaves: what lies about there
//     from the next time you are away (repairMesh.js draws it), litter: [[kind, right, ahead]] }
//   A step: { where(s), label, job?, say?, prop? (drawn there until it is done) } done with the action button, or { where, sit: true }, done by
//   sitting down there.
// They go the next day, or once you have ridden on a bit, and never while you could see it. Nobody tells you: you come by and there they are.
// state.work.came[order] is where they went, so it is the same after a load.
const MOVES = CHAPTER?.moves ?? [], AWAY = 60, SOON = 350, LATER = 700;
// CHAPTER.cast: people the chapter brings with it, there from its first day: { id, name, look, line (a string, or of the save), home(s) }.
export const folk = m => PEOPLE.find(p => p.id === m.who) ?? anglers().find(a => a.name === m.who) ?? locals().find(a => a.id === m.who);
const called = p => p?.who ?? p?.name;                    // a local's own name is `who` (localbook.js); `name` is their area's
const ago = (s, t, far) => !!t && ((s.odo ?? 0) - t[0] > far || (s.day?.k ?? 0) > t[1]);
const clearOf = (at, x, z) => Math.hypot(at.x - x, at.z - z) > AWAY;
function put(s, m) {
  const [x, z, yaw] = s.work.now?.[m.who]?.at ?? s.work.came[m.order];
  let p = folk(m);
  if (!p && m.new) PEOPLE.push(p = { ...m.new, id: m.who, role: 'visitor' });
  if (!p) return;
  const sides = [1.4, -1.4].map(k => [x + Math.cos(yaw) * k, z - Math.sin(yaw) * k]).filter(q => !world.blocked(...q) && world.surfaceAt(...q) !== 'water'), free = sides.find(q => world.surfaceAt(...q) === 'grass') ?? sides[0];   // off the trail
  const pal = m.with && PEOPLE.find(q => q.id === m.with), by = pal && sides[0];                   // and whoever goes with them, beside them
  if (by) Object.assign(pal, { x: by[0], z: by[1], y: world.height(...by), facing: yaw });
  Object.assign(p, { x, z, y: world.height(x, z), facing: yaw, moved: m, ...(p.bikeAt && { bikeAt: free ?? p.bikeAt, along: yaw + 0.3 }) });
}
// On load, once everything is placed: those who have moved are where they went.
export function settle(s) {
  if (!on(s)) return;
  for (const c of CHAPTER.cast ?? []) { const q = !PEOPLE.some(p => p.id === c.id) && c.home(s); if (q) PEOPLE.push({ ...c, role: 'visitor', x: q.x, z: q.z, y: world.height(q.x, q.z), facing: q.stand[2] }); }
  if (s.roam) for (const m of MOVES) if (!s.work.came[m.order]) { const at = (folk(m) || m.new) && m.spot(s); if (at) s.work.came[m.order] = at; }
  for (const m of MOVES) if (s.work.came?.[m.order]) put(s, m);
}
function moves(s, at, ev) {
  const w = s.work;
  for (const m of MOVES) {
    if (!w.came?.[m.order]) {
      if (!ago(s, w.at?.[m.order], SOON)) continue;
      const p = folk(m), to = (p || m.new) && m.spot(s);
      if (!to || !clearOf(at, to[0], to[1]) || p && !clearOf(at, p.x, p.z)) continue;
      (w.came ??= {})[m.order] = to;
      put(s, m);
      ev.push({ kind: 'came', who: m.who, line: m.line });
      if (m.with) ev.push({ kind: 'came', who: m.with });
    } else if (!w.left?.[m.order] && ago(s, w.at?.[m.order], LATER) && clearOf(at, ...w.came[m.order])) { (w.left ??= {})[m.order] = true; ev.push({ kind: 'left' }); }
    if (w.came?.[m.order]) keepHours(s, m, at, ev);
  }
}
// Where someone who has moved would be just now: a chapter's `hours` (firstday.js says how they are written), null for where they moved to.
// Only once what they asked is done, so nobody is looked for in vain. They go when you are nowhere near either place.
const settled = (s, m) => !m.ask || !!s.side?.done?.includes(m.ask.id);
export function placeFor(s, m) {
  const h = s.settings?.daynight === false ? 12.5 : sunHour(s.clock ?? 12.5, s.year);
  return settled(s, m) && CHAPTER.hours?.[m.who]?.places.find(q => (!q.needs || s.work.came?.[q.needs]) && q.when(h, !!s.weather?.raining)) || null;
}
function keepHours(s, m, at, ev) {
  const w = s.work, q = placeFor(s, m), was = w.now?.[m.who];
  if ((was?.id ?? null) === (q?.id ?? null)) return;
  const p = folk(m), to = q ? q.spot(s) : w.came[m.order];
  if (!to || !clearOf(at, to[0], to[1]) || !clearOf(at, p.x, p.z)) return;
  (w.now ??= {})[m.who] = q && { id: q.id, at: to };
  put(s, m);
  ev.push({ kind: 'came', who: m.who });
}
// What they are full of today, there: said once a day, before anything else they have to say. null when it has been.
export function remark(s, p) {
  const m = on(s) && p.moved, H = m && settled(s, m) && CHAPTER.hours?.[m.who];
  if (!H) {                                    // someone the chapter brought, the second time you talk: what they think of where you came from (`about`), once
    const n = on(s) && p.about ? (s.work.spoke ??= {})[`${p.id}:about`] ?? 0 : 2;
    if (n < 2) s.work.spoke[`${p.id}:about`] = n + 1;
    return n === 1 ? p.about : null;
  }
  const now = s.work.now?.[m.who]?.id, say = now ? H.places.find(q => q.id === now)?.say : H.home, key = `${m.who}:${now ?? 'home'}`, was = (s.work.spoke ??= {})[key], k = s.day?.k ?? 0;
  if (!say?.length || was?.[1] === k) return pointer(s, m.who);
  s.work.spoke[key] = [(was?.[0] ?? -1) + 1, k];
  return say[s.work.spoke[key][0] % say.length];
}
// And then, once each, a word about somebody else's order (a chapter's `hints`: { who: [order, not done yet, done already] }).
function pointer(s, who) {
  const [id, open, done] = CHAPTER.hints?.[who] ?? [], k = !id ? null : s.work.done.includes(id) ? 'done' : isOpen(s, id) ? 'open' : null, key = `${who}:hint:${k}`;
  if (!k || s.work.spoke[key]) return null;
  s.work.spoke[key] = 1;
  return k === 'done' ? done : open;
}
// Small things to do that nobody asks for (a chapter's `small`), there in every game on its island. smalls(): each with its place, for
// repairMesh.js too; worked out on first asking, once the benches, bridges and level ground are laid.
let SMALL = null;
const BY_WREN = { id: 'wrenchat', label: 'talk to Wren', r: 1.7, ok: s => on(s) && wren.here(s), where: () => wren.HERS,
  do: s => wren.found(s) ? ['Wren', wren.words(s)] : ['Wren', '“That one’s yours,” she says. She means the chair.'] };
export const smalls = () => SMALL ??= [...(CHAPTER?.small ?? []), ...TABLE_SMALL, ...(CHAPTER?.n === 4 && wren.SPOT ? [BY_WREN] : [])].map(q => ({ ...q, at: q.where() })).filter(q => q.at);
export function smallAt(s, x, z) {
  const k = s.day?.k ?? 0;
  return smalls().find(q => Math.hypot(q.at.x - x, q.at.z - z) < (q.r ?? 2) && (!q.ok || q.ok(s, id => fixed(s, id))) && !(q.daily && s.small?.[q.id]?.[1] === k)) ?? null;
}
// One that comes before everything else on offer there: you are right up to it, or it is only there once a day (then what it hides is back).
export function smallFirst(s, x, z) {
  const q = smallAt(s, x, z);
  return q && (q.daily || Math.hypot(q.at.x - x, q.at.z - z) < 1) ? q : null;
}
export function doSmall(s, q) {
  const n = (s.small ??= {})[q.id]?.[0] ?? 0;
  s.small[q.id] = [n + 1, s.day?.k ?? 0];
  return q.do ? q.do(s, n) : q.say(n, s);
}
// The side quests people ask where they have moved to, for story.js to keep with the rest (opened by talking, not by the clock).
export const ASKS = MOVES.filter(m => m.ask).map(m => ({ ...m.ask, move: m, now: s => { const L = askStep(s, m)?.ride && rides.LIVE.get(`ask:${m.ask.id}`); return L ? rides.words(L) : null; }, who: () => called(folk(m)) ?? m.who, after: null,
  where: s => { const L = askStep(s, m)?.ride && rides.LIVE.get(`ask:${m.ask.id}`); return L ? rides.star(L) : askStep(s, m)?.where(s) ?? folk(m); }, ...(m.ask.steps && { done: s => (partOf(s, `ask:${m.ask.id}`).step ?? 0) >= m.ask.steps.length }) }));
const asking = (s, m) => !!(m.ask && s.side?.on?.[m.ask.id]);
function askStep(s, m) { return asking(s, m) ? m.ask.steps?.[partOf(s, `ask:${m.ask.id}`).step ?? 0] ?? null : null; }
// The rides that are on just now (rides.js), an order's or a favor's: { key, q, p, k, from(), to() }, for main.js to run a frame at a time; and one that is over and done with no button.
export const ridesOn = s => !on(s) || !s.work.met ? [] : [...open(s).map(o => o.ride?.(s, partOf(s, o.id))), ...MOVES.map(m => {
  const q = askStep(s, m), p = q?.ride && partOf(s, `ask:${m.ask.id}`), k = p?.step ?? 0;
  return q?.ride ? { key: `ask:${m.ask.id}`, q, p, k, from: () => q.ride.from?.(s) ?? (k ? m.ask.steps[k - 1].where(s) : folk(m)), to: () => q.ride.to?.(s) ?? q.where(s) } : null;
})].filter(Boolean);
export const rideOver = (s, key) => { const m = MOVES.find(q => q.ask && key === `ask:${q.ask.id}`); return m && rides.whole(askStep(s, m)) ? stepDone(s, m) : []; };
function stepDone(s, m) {
  const p = partOf(s, `ask:${m.ask.id}`), q = m.ask.steps[p.step ?? 0];
  p.step = (p.step ?? 0) + 1;
  const ev = [];
  q.then?.(s, ev);
  return q.say ? [...ev, { kind: 'say', who: q.who ?? called(folk(m)) ?? m.who, chapter: '', goal: q.head ?? m.ask.goal, text: typeof q.say === 'function' ? q.say(s, p) : q.say, now: true }] : ev;
}
// Sat down somewhere nice at (x, z): the step of a side quest that asks no more than that.
let sitting = null;                                     // when you sat down in the chair by Wren (wren.js)
export function sat(s, x, z) {
  if (on(s) && wren.here(s) && Math.hypot(wren.YOURS.x - x, wren.YOURS.z - z) < 0.5) {
    if (wren.found(s)) return [{ kind: 'say', who: '', chapter: '', goal: '', text: wren.words(s), now: true }];
    sitting = performance.now();
  }
  for (const m of on(s) ? MOVES : []) { const q = askStep(s, m), t = q?.sit && q.where(s); if (t && Math.hypot(t.x - x, t.z - z) < 4) return stepDone(s, m); }
  return [];
}
// Something nice a mended thing leaves out for whoever comes by (CHAPTER.stops: { order, n, gives, where() }), a stop as fills.js has them.
export const stopNear = (s, x, z, r = 5) => on(s) ? (CHAPTER.stops ?? []).filter(q => fixed(s, q.order)).map(q => ({ ...q, ...q.where() })).find(q => Math.hypot(q.x - x, q.z - z) < r) ?? null : null;
// Talking to someone who has moved: the side quest they have not asked yet, or null (they talk as they always have).
export const wants = (s, p) => on(s) && p.moved?.ask && !s.side?.on?.[p.moved.ask.id] && !s.side?.done?.includes(p.moved.ask.id) ? p.moved.ask.id : null;
// The things a side quest wants fetched, lying where they are until they are: [{ prop, x, z }]; from the day whoever lost it arrives.
export const props = s => !on(s) ? [] : findable(s).filter(f => f.prop).map(f => ({ prop: f.prop, id: f.id, ...f.where() })).concat(MOVES.filter(m => m.ask?.steps && s.work.came?.[m.order] && !s.side?.done?.includes(m.ask.id)).flatMap(m => {
  const k = s.work.part[`ask:${m.ask.id}`]?.step ?? 0, q = m.ask.steps[k];
  return q?.prop ? [{ prop: q.prop, id: q.prop, ...q.where(s) }] : [];
}));
// What a good time leaves behind: the nice things stay ({ leaves, at }); rubbish is picked up like any other, and a spot left tidy pays a cap.
export const leavings = s => !on(s) ? [] : MOVES.filter(m => s.work.came?.[m.order]).map(m => ({ id: m.order, leaves: m.leaves, at: s.work.came[m.order] }));
export const rubbish = s => !on(s) ? [] : MOVES.filter(m => m.litter && s.work.left?.[m.order]).flatMap(m => {
  const [x, z, a] = s.work.came[m.order];
  return m.litter.map(([kind, r, f], i) => ({ id: `${m.order}:${i}`, kind, x: x + Math.cos(a) * r + Math.sin(a) * f, z: z - Math.sin(a) * r + Math.cos(a) * f, yaw: i * 2.1 })).filter(l => !s.work.tidy?.includes(l.id));
});
export function pickUp(s, l) {
  (s.work.tidy ??= []).push(l.id);
  if (l.kind === 'can') s.empties = (s.empties ?? 0) + 1;
  const tidy = !rubbish(s).some(q => q.id.split(':')[0] === l.id.split(':')[0]);
  if (tidy) s.caps++;
  return tidy;
}
