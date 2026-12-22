// Repairs (Finn, 2026-12-22: "cook on a full cohesive story with the repair concept. chapters per island, starling first"): the
// machinery a chapter of the story runs on. A chapter is a list of work orders, each something broken on the island; mending one
// switches a piece of the game on. Any order can be done first; only the chapter's last one waits for the rest. Nothing here draws
// (repairMesh.js does) and nothing here is about one island: the words, places and rules of a chapter are its own file
// (firstday.js is Starling Island's), and the ground gives the places (world.REPAIRS).
//
// state.work, in the map's save, is there only in a game that began with the chapter: { on, met, done: [ids], part: { id: {...} },
// said, end, murph, ... }. Without it everything is mended, so an older save and Explore are as they always were.
//
// An order: { id, name, say, goal(s, p), where(s, p), spots(s, p), done(s, p), frame?(s, p, at), last?, pay, on, page, theory, then?(s, ev) }
//   p is the order's own part of the save. spots are what can be done now: { id, x, z, r?, label, say?, job?, stand?, need?, do(s, p, ev) };
//   job is a trail job's shape (activities.js startWork: tool, strokes, doing). ev is the list of things for main.js to show.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { FIRST_DAY } from './firstday.js';

export const PLACES = world.REPAIRS ?? null;
export const CHAPTER = PLACES && MAP_ID === FIRST_DAY.map ? FIRST_DAY : null;
const ORDERS = CHAPTER?.orders ?? [];

// A game with nothing in it yet starts on the chapter. Called once, on load, before anything reads the save.
export function begin(s) {
  if (CHAPTER && s.work === undefined && !s.story && !s.pass && (s.odo ?? 0) < 300) s.work = { on: true, met: false, done: [], part: {}, said: null, end: 0 };
  return on(s);
}
export const on = s => !!(CHAPTER && s.work?.on);
// Is this thing working? Always, but in a game on the chapter with its order still open.
export const fixed = (s, id) => !on(s) || s.work.done.includes(id) || !ORDERS.some(o => o.id === id);
// Standing still for want of mending: a lift, until its order lets it run (its last step is the ride up).
export const liftStopped = (s, l) => l.name === CHAPTER?.lift && !fixed(s, 'lift') && partOf(s, 'lift').step !== 3;
export const partOf = (s, id) => (s.work.part[id] ??= {});
export const over = s => on(s) && s.work.end >= CHAPTER.after.length;
const rest = s => ORDERS.filter(o => !o.last && !s.work.done.includes(o.id));
const open = s => s.work.met ? ORDERS.filter(o => !s.work.done.includes(o.id) && (!o.last || !rest(s).length)) : [];
export const isOpen = (s, id) => on(s) && open(s).some(o => o.id === id);

// The step the objective line is on, in the shape story.js current() gives. null once the chapter is over.
function step(s, at) {
  const w = s.work, C = CHAPTER;
  if (!w.met) return { ...C.meet, key: 'meet' };
  const o = open(s)[0];
  if (o) { const p = partOf(s, o.id); return { key: o.id, who: o.who ?? C.who, chapter: `Work order ${ORDERS.indexOf(o) + 1} of ${ORDERS.length}: ${o.name}`, goal: o.goal(s, p, at), say: o.say, where: () => o.where(s, p, at) }; }
  const e = C.after[w.end];
  return e ? { ...e, key: e.id } : null;
}
export function current(s, at) {
  const q = step(s, at);
  return q && { id: q.key, who: q.who, chapter: q.chapter ?? CHAPTER.name, say: q.say, goal: q.goal, n: -1, progress: '', target: q.where?.(s) ?? null };
}
// The orders still open besides the one on the objective line, for the map's Missions tab.
export function missions(s) {
  if (!on(s)) return [];
  return open(s).slice(1).map(o => { const p = partOf(s, o.id); return { id: `work:${o.id}`, group: 'Work orders', title: o.goal(s, p), note: `${o.name} · any order you like`, at: o.where(s, p) }; });
}
// The order book, for the shed's wall and the Book tab: [{ n, name, done, on, page }].
export const orderBook = s => !on(s) ? [] : ORDERS.map((o, i) => ({ n: i + 1, id: o.id, name: o.name, done: s.work.done.includes(o.id), on: o.on, page: o.page }));

function finish(s, o, ev) {
  s.work.done.push(o.id);
  s.caps += o.pay ?? 0;
  ev.push({ kind: 'done', goal: `${o.name}`, pay: o.pay ?? 0 }, { kind: 'page', n: s.work.done.length, order: o.name, on: o.on, text: o.page });
  o.then?.(s, ev);
  if (o.theory) s.work.murph = { id: o.id, at: murphSpot(o.where(s, partOf(s, o.id))) };
}
function check(s, ev, at) {
  for (const o of open(s)) { const p = partOf(s, o.id); o.frame?.(s, p, at, ev); if (o.done(s, p, at)) finish(s, o, ev); }
}
// A few times a second, with where the rider is. Events: 'say', 'done' as story.js's, and 'page' (a logbook page), 'refit' (the bike
// has changed), 'reveal' { x, z, r }, 'tip' { x, z, who, title }, 'mend' { crossing }, 'ring', 'train'.
export function tick(s, at, pad, touch) {
  const ev = [], w = s.work;
  if (!w.met) {
    const k = CHAPTER.meet.where();
    if (Math.hypot(k.x - at.x, k.z - at.z) < 4.5) {
      w.met = true;
      s.caps += CHAPTER.meet.pay;
      ev.push({ kind: 'done', goal: CHAPTER.meet.goal, pay: CHAPTER.meet.pay });
      CHAPTER.meet.then?.(s, ev);
    }
  } else check(s, ev, at);
  const e = w.met && !open(s).length && CHAPTER.after[w.end];
  if (e && w.said === e.id && e.near && Math.hypot(e.near().x - at.x, e.near().z - at.z) < (e.reach ?? 4.5)) {
    s.caps += e.pay ?? 0;
    ev.push({ kind: 'done', goal: e.goal, pay: e.pay ?? 0 });
    e.then?.(s, ev);
    w.end++;
  }
  const q = step(s, at), key = q?.key ?? 'over';
  if (w.said !== key) {
    w.said = key;
    if (q) ev.push({ kind: 'say', who: q.who, chapter: q.chapter, goal: q.goal, text: typeof q.say === 'function' ? q.say(pad, touch) : q.say });
    else ev.push({ kind: 'say', who: CHAPTER.last.who, chapter: 'The end of the first day', goal: CHAPTER.last.goal, text: CHAPTER.last.say });
  }
  return ev;
}
// The letter you arrive with: said once, before the first ride's lessons.
export function letter(s) {
  if (!on(s) || s.work.letter) return [];
  s.work.letter = true;
  return [{ kind: 'say', ...CHAPTER.letter }];
}

// What there is to do where you stand: the nearest open spot in reach, or null.
export function spotAt(s, x, z) {
  if (!on(s)) return null;
  let best = null, far = Infinity;
  for (const o of open(s)) for (const q of o.spots(s, partOf(s, o.id))) {
    const d = Math.hypot(q.x - x, q.z - z);
    if (d < (q.r ?? 3.6) && d < far) { far = d; best = { ...q, order: o.id }; }
  }
  return best;
}
// Done there (the strokes put in, if it wanted any): what happened, as events.
export function act(s, q) {
  const o = ORDERS.find(k => k.id === q.order), ev = [];
  if (!o || !isOpen(s, o.id)) return ev;
  const p = partOf(s, o.id);
  q.do(s, p, ev);
  if (o.done(s, p)) finish(s, o, ev);
  return ev;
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
  s.caps++;
  s.work.heard = (s.work.heard ?? 0) + 1;
  return o.theory;
}

// Has a side quest's `after` been reached? The chapter's own table turns the older story's steps into its orders.
export const passed = (s, id) => s.work.done.includes(CHAPTER.after4side[id] ?? id) || (s.side?.done ?? []).includes(id);
