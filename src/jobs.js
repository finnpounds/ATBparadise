// The mission book's words (Finn, 2026-12-22: "a better mission UI like ... Red Dead Redemption or something like that"): every open
// mission from main.js's missions(), with what its page says of it. Who asked and in their own words, what it takes, how far along it
// is, what it pays, and what came before it. And everything already done, read back off the save: nothing new is kept. No rendering,
// jobbook.js draws it. An order from the story's repairs (repairs.js `orderBook`) is handed in as `orders`.
import { SKILL, TEACHER, howTo, PAY as SKILL_PAY } from './skills.js';
import * as world from './world.js';
import { STORY, SIDES, CHALLENGES, learning } from './story.js';
import { locals, met, stamped, leadOf, progress, LEAD_PAY, STAMP_PAY } from './locals.js';
import { GROUP as MOVES_GROUP, MOVES, known, moveOf } from './moves.js';
import { DARES, PAY as DARE_PAY } from './dares.js';
import { MAP_ID, BARE } from './maps.js';
import { STEP_PAY, LAST_PAY } from './tours.js';
import { GROUP as HORSE_GROUP, JOBS as HORSE_JOBS, PAY as HORSE_PAY, FINDER } from './horsejobs.js';
import * as US from './units.js';

// The book's tabs, and which groups of missions go under each, in the order they are listed.
export const TABS = [
  ['story', 'Story', ['Racing now', 'Story', 'Work orders', 'Side quests', 'For your tree', 'Where your trees grow', 'If you like']],
  ['people', 'People', ['Errands', 'From the boards', 'Favours', 'The weekend', 'Locals', 'People who want a bike']],
  ['places', 'Places', ['Deliveries', 'Tips', 'Round the map', 'Dares near you', 'Legends', HORSE_GROUP]],
  ['challenges', 'Challenges', ['Skills to learn', 'Challenges', MOVES_GROUP]],
  ['done', 'Done', []],
];
// Explore, open: there is no story to have a tab for. What leads you round is the passport, so the locals are with it, on the first.
export function openTabs() { TABS[0].splice(1, 2, 'Quests', ['Racing now', 'Passport', 'No Hurry', 'Jobs', 'From the boards', 'Side quests', 'Locals']); }
export const tabOf = group => (TABS.find(t => t[2].includes(group)) ?? TABS[1])[0];

const call = (f, ...a) => typeof f === 'function' ? f(...a) : f;
const id2 = id => id.slice(id.indexOf(':') + 1);
// How far a challenge has got: [got, need, unit]. Those with no line here are done or not.
const HOW = {
  manual: (s, r) => [r.manual * US.FT, 100, 'ft'], wheelie: (s, r) => [r.wheelie * US.FT, 300, 'ft'], skid: (s, r) => [r.skid * US.FT, 100, 'ft'], air: (s, r) => [r.air, 2, 's'], speed: (s, r) => [r.speed * 1000 / US.MI, 35, 'mph'],
  km: (s, r, ride) => [ride.km * 1000 / US.MI, 12, 'miles'], climb: (s, r, ride) => [ride.climb * US.FT, 1300, 'ft'], golds: s => [s.golds.length, 3], summits: s => [s.summits.length, world.SUMMITS.length],
  stashes: s => [s.found.length, Math.min(25, world.STASHES.length)], plates: s => [s.plates.length, Math.min(5, world.PLATES.length)], parcels: s => [s.jobsDone.length, 10],
  helped: s => [s.helped || 0, 3], book: s => [s.book.length, 5], garage: s => [s.garage?.length ?? 0, 3], sold: s => [Object.keys(s.sold ?? {}).length, 3],
};
// How each is done, for its page.
const TELL = {
  manual: 'Coasting, lean back and hold the front wheel up. No pedalling.', wheelie: 'Lean back and pedal, and keep the front up. The back brake sets it down.', skid: 'All of the back brake, on dirt or gravel, going well.',
  air: 'Off anything big, wheels off the ground for two seconds.', speed: 'A long hill and no brakes.', km: 'From when you start playing until you stop.', climb: 'Every foot up counts, from when you start playing until you stop.',
  golds: 'A sprint starts at a wooden post with one white band. Get to the one with two before par.', summits: 'There is a cairn on each.', stashes: 'Old riders left parts in boxes at the places they rode to, and forgot.', plates: 'Old number plates, nailed to trees beside the trails.',
  parcels: "They are on the notice board, on any workshop's Shop tab.", helped: 'Stop by a rider with a bike upside down. Carry a tool roll.', book: 'The kinds are in the Book tab, on the parts screen.', garage: 'Keep them at home, whole.',
  sold: 'The people under People want one built. Keep it in your garage and ride it over.', iced: 'Four pieces, each hidden on some island. They glitter.', cat: "Start one from the co-op's Shop tab.",
};
const round = n => n < 10 ? Math.round(n * 10) / 10 : Math.round(n);

// One open mission with what its page says: { ...m, tab, who, where, say, count: [got, need, unit], pay, steps: [[words, 'done' | 'now' | 'later']] }.
export function entry(m, { state: s, ride = {}, pad = false, touch = false, orders = [] }) {
  const out = { ...m, tab: tabOf(m.group), who: '', where: '', say: '', steps: [] }, id = id2(m.id);
  if (m.id === 'story' && !BARE) {
    if (orders.length) Object.assign(out, { who: m.who || '', say: call(m.say, pad, touch) || '' });
    const k = learning(s) ? -1 : s.story?.step ?? -1, q = STORY[k];
    if (q && (m.group === 'Story' || m.group === 'Passport') && !orders.length) {
      let from = k;                                       // the chapter's steps so far: a chapter is named on its first step
      while (from > 0 && !call(STORY[from].chapter, s)) from--;
      out.where = call(STORY[from].chapter, s) ?? '';
      out.steps = [...STORY.slice(from, k).map(p => [call(p.goal, s), 'done']), [call(q.goal, s), 'now']];
      Object.assign(out, { who: call(q.who, s) || '', say: call(q.say, pad, touch), pay: q.pay, along: `Step ${k + 1} of ${STORY.length}` });
    }
  } else if (m.id.startsWith('side:')) {
    const q = SIDES.find(p => p.id === id);
    if (q) Object.assign(out, { who: call(q.who, s), say: call(q.say, pad, touch), pay: q.pay });
  } else if (m.id.startsWith('work:')) {
    const o = orders.find(p => p.id === id);
    if (o) Object.assign(out, { order: o, along: o.name, count: o.count && [...o.count, 'done'], opens: o.on, note: o.done ? '' : 'Any order you like' });   // no number: nothing here comes first
  } else if (m.id.startsWith('local:')) {
    const a = locals().find(p => p.id === id);
    if (a) {
      const known = met(s, a), l = leadOf(s, a), p = progress(s, a), n = l ? a.leads.indexOf(l) : known ? a.leads.length : -1;
      Object.assign(out, { who: known ? a.who : '', where: a.name, pay: l ? LEAD_PAY : known ? STAMP_PAY : 0,
        say: !known ? '' : l ? l.say : a.bye, count: p && [p.got, p.need],
        steps: known ? [...a.leads.map((q, i) => i < n ? [q.go, 'done'] : i === n ? [q.go, 'now'] : ['Something else to see', 'later']), [`Back to ${a.who} for the stamp`, l ? 'later' : 'now']] : [] });
    }
  } else if (m.id.startsWith('tour:')) {
    const t = world.TOURS.find(p => p.id === id), k = s.tours?.[id] ?? 0;
    if (t) Object.assign(out, { who: t.from, where: t.name, say: t.steps[k].say ?? '', pay: k === t.steps.length - 1 ? LAST_PAY : STEP_PAY,
      steps: t.steps.map((q, i) => i < k ? [q.go, 'done'] : i === k ? [q.go, 'now'] : ['The next place', 'later']) });
  } else if (m.id.startsWith('skill:') && SKILL[id]) {      // a lesson off the skill tree (skills.js)
    const q = SKILL[id], on = s.skills?.on, trying = on?.step === 'try';
    Object.assign(out, { who: TEACHER[q.bough.who], where: q.bough.name, say: trying ? howTo(q, pad, touch, s) : q.ask, pay: s.skills?.taught?.includes(id) ? 0 : SKILL_PAY, count: trying && q.task[0] > 1 ? [on.got, q.task[0]] : null,
      steps: [[`Meet ${TEACHER[q.bough.who]}`, trying ? 'done' : 'now'], [q.task[1], trying ? 'now' : 'later']] });
  } else if (m.id.startsWith('bounty:')) Object.assign(out, m.page);   // a job off a town's board (bounties.js)
  else if (m.id.startsWith('dare:')) Object.assign(out, { pay: DARE_PAY, named: id });
  else if (m.id.startsWith('buyer:')) {                    // what they are after, in a sentence, then what to do about it
    const cut = m.note.indexOf(' Build one and keep');
    if (cut > 0) Object.assign(out, { say: m.note.slice(0, cut), note: m.note.slice(cut + 1) });
  } else if (m.id.startsWith('legend:') && !m.at) {        // four rumours in a row read alike: name each by where it is told of
    const near = m.note.match(/ Look near (.+)\.$/);
    if (near) Object.assign(out, { title: `A rumour from ${near[1]}`, say: m.note.replace(near[0], ''), note: 'Go and look' });
  }
  else if (m.id.startsWith('horse:')) { const n = Object.keys(s.horse?.jobs?.done ?? {}).length; Object.assign(out, { pay: HORSE_PAY, say: HORSE_JOBS.find(j => j.id === id).say, count: n < FINDER ? [n, FINDER, 'for the horse finder'] : null }); out.note = m.note.replace(/ · \d+ more horse mission.*$/, '').replace(/ · \d+ caps$/, ''); }
  else if (m.id.startsWith('move:')) out.say = moveOf(m.id).say(pad, touch, s);
  else if (m.id.startsWith('challenge:')) {
    const c = CHALLENGES.find(p => p.id === id), h = HOW[id]?.(s, { manual: 0, wheelie: 0, skid: 0, air: 0, speed: 0, ...s.records }, { km: 0, climb: 0, ...ride });
    Object.assign(out, { pay: c?.pay, say: TELL[id] ?? '', count: h && [round(Math.min(h[0], h[1])), h[1], h[2]], note: ['km', 'climb'].includes(id) ? 'In one ride, anywhere' : HOW[id] ? 'Anywhere, any time' : m.note.replace(/ · .*/, '') });
  }
  if (out.pay) out.note = /^(challenge|horse):/.test(m.id) ? out.note : m.note.replace(new RegExp(` · ${out.pay} caps.*$`), '');
  return out;
}

// Where the waypoint goes (Finn, 2026-12-22: "when you complete a mission that you set a waypoint to, have the waypoint change to the next
// closest mission, or maybe just go away"). One set to a mission keeps its name (`for`) and goes along as its place changes; that mission
// over, it goes to the nearest other with a place, a story repair to another first, or away if there is none. One put down by hand stays.
// An order goes by its own name, on the objective line (`story`) or off it. `was` is the list before this one: a mission not in either has only
// not been heard of yet, just after a load. `later` on a mission: you can't do it yet. Returns { waypoint, tracked }, the same waypoint if nothing changed.
const nameOf = m => m.repair ? `work:${m.repair}` : m.id;
export function carryOn(w, tracked, list, was, at) {
  const on = list.find(m => m.id === tracked), far = m => Math.hypot(m.at.x - at.x, m.at.z - at.z);
  if (w && !w.for && on?.at && Math.hypot(w.x - on.at.x, w.z - on.at.z) < 1) w.for = nameOf(on);
  const asIs = { waypoint: w, tracked: on ? tracked : null };
  if (!w?.for) return asIs;
  let m = list.find(q => nameOf(q) === w.for);
  if (!m) {
    if (!was.some(q => nameOf(q) === w.for)) return asIs;
    const open = list.filter(q => q.at && !q.later), story = list.find(q => q.id === 'story'), work = open.filter(q => q.repair || q.id.startsWith('work:'));
    m = !/^(work:|story$)/.test(w.for) ? null : story?.at && !story.repair ? story : work.sort((a, b) => far(a) - far(b))[0];
    m ??= open.sort((a, b) => far(a) - far(b))[0];
  }
  // What the star follows goes with it, unless that is something else (a meet that is on, a challenge).
  const mine = tracked && (!on || nameOf(on) === w.for || on.id === 'story' || on.id.startsWith('work:'));
  if (mine) tracked = m?.id ?? null;
  if (!m?.at) return { waypoint: null, tracked };
  const name = nameOf(m);
  return { waypoint: name === w.for && m.at.x === w.x && m.at.z === w.z ? w : { x: m.at.x, z: m.at.z, for: name }, tracked };
}

// In Story mode it doesn't move on, it goes (Finn, 2026-12-28: "Waypoints and purple columns should go away after you complete the mission"): a mission's waypoint and the star both, once
// the mission is off the list. A mission can drop off for a moment between two of its steps, and is only heard of a little while after a load, so it has to be gone for GONE seconds,
// or UNHEARD for one not seen since the load. `seen` is kept from call to call: { id: { t, on } }. t: seconds. A waypoint of your own has no `for`, and stays.
const GONE = 1, UNHEARD = 12;
export function overWith(w, tracked, list, seen, t) {
  const on = list.find(m => m.id === tracked);
  if (w && !w.for && !w.mine && on?.at && Math.hypot(w.x - on.at.x, w.z - on.at.z) < 1) w.for = on.id;
  const over = id => { const S = seen[id] ??= { t, on: false }; if (list.some(m => m.id === id)) { S.t = t; S.on = true; return false; } return t - S.t >= (S.on ? GONE : UNHEARD); };
  if (tracked && over(tracked)) tracked = null;
  if (!w?.for) return { waypoint: w, tracked };
  const m = list.find(q => q.id === w.for);
  if (!m) return { waypoint: over(w.for) ? null : w, tracked };
  over(w.for);
  return { waypoint: !m.at ? null : m.at.x === w.x && m.at.z === w.z ? w : { x: m.at.x, z: m.at.z, for: m.id }, tracked };
}

// What is done on this map, newest kinds first: [{ id, group, title, note }].
export function finished(s, orders = []) {
  if (BARE) return (globalThis.window?.yearDone?.() ?? []).map(q => ({ ...q, tab: 'done', at: null, steps: [], done: true }));      // Story mode's own (year/sides.js)
  const out = [], add = (group, id, title, note = '') => out.push({ id: `done:${id}`, tab: 'done', group, title, note, at: null, steps: [], done: true });
  for (const o of orders) if (o.done) add('Repairs', `work:${o.id}`, o.name, o.on);
  const upto = Math.min(STORY.length, s.story?.step ?? 0), over = upto >= STORY.length;
  if (!orders.length) {
    let chapter = null;                                    // the story by chapter, not a line for every step of it
    STORY.slice(0, upto).forEach((q, i) => {
      const c = call(q.chapter, s);
      if (c || !chapter) out.push(chapter = { id: `done:story:${q.id}`, tab: 'done', group: 'Story', title: c || 'The start', note: '', at: null, steps: [], done: true });
      chapter.steps.push([call(q.goal, s), 'done']);
      if (i === upto - 1 && !over && !call(STORY[upto]?.chapter, s)) out.splice(out.indexOf(chapter), 1);   // the one you are in the middle of is on the Story tab
    });
  }
  for (const id of s.side?.done ?? []) { const q = SIDES.find(p => p.id === id); if (q) add('Side quests', `side:${id}`, call(q.goal, s), `For ${call(q.who, s)}`); if (q?.learn) Object.assign(out.at(-1), { who: q.who, say: q.learn }); }
  for (const a of locals()) if (stamped(s, a)) { add('Locals', `local:${a.id}`, a.name, `${a.who} stamped your passport`); out.at(-1).steps = a.leads.map(l => [l.go, 'done']); }
  for (const t of world.TOURS ?? []) if ((s.tours?.[t.id] ?? 0) >= t.steps.length) { add('Round the map', `tour:${t.id}`, t.name, `${t.from} sent you`); out.at(-1).steps = t.steps.map(q => [q.go, 'done']); }
  for (const c of CHALLENGES) if (s.challenges?.includes(c.id)) add('Challenges', `challenge:${c.id}`, c.name);
  for (const v of MOVES) if (known(s, v)) add(MOVES_GROUP, `move:${v.id}`, v.name);
  for (const j of HORSE_JOBS) if (s.horse?.jobs?.done[j.id]) add(HORSE_GROUP, `horse:${j.id}`, j.name);
  for (const d of DARES[MAP_ID] ?? []) if (s.dares?.[d[0]]) add('Dares', `dare:${d[0]}`, d[2], `At ${d[0].replace(/^The /, 'the ')}`);
  return out;
}
