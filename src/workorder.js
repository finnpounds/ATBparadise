// A work order told as a list of steps (repairs.js runs it, a chapter's file writes it: thetech.js), and the ground for people to stand on.
// No rendering, no dice.
//
// A step: { goal, where(s), label, job?, r?, foot?, say?, who?, head?, then?(s, p, ev), need?, skip?(s), near? }
//   goal, label, say, head and job may each be a function of the save, for the second wording a step has when something else was mended first.
//   need: a tool of the trade (TRADE). Without it the step first sends you to whoever has it, who hands it over: nobody is ever stuck for one.
//   bag (on the lender): the first time you ask them for one tool they hand over all of these, so nobody is ridden back to for the next.
//   skip: true when somebody a repair has moved on has already seen to it. A mended thing stays mended, so a step once skipped stays so.
//   ends: () => a list of places the step can be done at (either side of a bridge), instead of `where`; the star is on the nearest. One may
//     have a label and a job of its own.
//   kit: what stands open in front of you at a job with nothing of its own there to work on (repairMesh.js KITS), shut again once it is done.
//   near: metres; the step is only to get there (the ride up).
//   ride: work done by riding (rides.js): something to follow, catch, carry level or listen for on the way there.
import * as world from './world.js';
import * as rides from './rides.js';

export const TRADE = {
  spanners: { name: 'A set of Authority spanners', note: 'Every size but ten, which is under something. For anything that holds a lift together.' },
  pipe: { name: 'A pipe wrench', note: 'For springs, pumps, and anything else that would rather be somewhere else.' },
  cable: { name: 'A cable splicing kit', note: 'Two clamps, a spike and a lot of patience. The patience is sold separately; everybody has some.' },
  press: { name: 'A bearing press', note: 'Puts round things into round holes, slowly, and is always right.' },
  grinder: { name: 'An angle grinder', note: 'It is loud. It would like you to know that it is sorry about it.' },
  welder: { name: 'A welder', note: 'Ferris’s second best. Two bits of steel, one evening. For the day you build a frame of your own.' },
  truing: { name: 'A truing stand', note: 'Wrenchberg Cycles’ old one. For your shed: build your own wheels there, and get them round again.' },
  torch: { name: 'A miner’s torch', note: 'It lights what is in front of you. You bring the rest.' },
  fork: { name: 'A tuning fork', note: 'An A, more or less. For a bell that has been waiting for one.' },
  bar: { name: 'A pinch bar', note: 'It moves anything at all, by a hair. You would be surprised how much is only a hair out.' },
  comealong: { name: 'A come-along', note: 'You hook it to a thing, and the thing comes along.' },
  corkscrew: { name: 'Ugo’s corkscrew', note: 'For wine, for oil, and for anything else that has gone quiet.' },
  bflat: { name: 'Another tuning fork', note: 'B flat, off a piano that came ashore. Hit it on your knee. Everybody hits it on their knee.' },
  bender: { name: 'A tube bender', note: 'Straight in at one end, handlebars out of the other. Keep it in your shed; you’ll know when.' },
};
export const hasTrade = (s, id) => !!s.trade?.[id];
export function handOver(s, id, ev) {
  (s.trade ??= {})[id] = true;
  ev.push({ kind: 'find', name: TRADE[id].name, note: TRADE[id].note });
}
// Asked for one tool, a lender with a `bag` gives you the lot (the rides back for the next one were the story's longest: docs/story.md).
export function lend(s, lender, id, ev) {
  const rest = (lender.bag ?? []).filter(k => k !== id && !hasTrade(s, k));
  handOver(s, id, ev);
  if (!rest.length) return;
  for (const k of rest) s.trade[k] = true;
  ev.push({ kind: 'find', name: 'And the rest of the bag', note: `${lender.name} would sooner you had it all than came back: ${rest.map(k => TRADE[k].name.replace(/^An? /, m => m.toLowerCase())).join(', ')}.` });
}
// What turns a bolt is a wrench, not a hammer (and the wrench is worked another way: activities.js workFrame).
const TURNS = ['spanners', 'pipe', 'press', 'comealong', 'corkscrew'];
const told = (q, s, p) => typeof q === 'function' ? q(s, p) : q;
const nearest = (list, at) => at ? list.reduce((a, b) => Math.hypot(b.x - at.x, b.z - at.z) < Math.hypot(a.x - at.x, a.z - at.z) ? b : a) : list[0];
export const J = (strokes, doing, tool = 'hammer') => ({ tool, strokes, doing, pay: 0 });

// lender: { name, where() }, who has the tools.
export const steps = lender => ({ list, ...order }) => {
  const now = (s, p) => { let k = p.step ?? 0; while (k < list.length && list[k].skip?.(s)) k++; return k; };
  const wants = (s, q) => q?.need && !hasTrade(s, q.need) ? q.need : null;
  const target = (s, q, at) => q && (wants(s, q) ? lender.where(s) : q.ends ? nearest(q.ends(), at) : q.where(s));
  const tell = (s, p, q, ev) => { q.then?.(s, p, ev); if (q.say) ev.push({ kind: 'say', who: told(q.who, s) ?? '', chapter: '', goal: told(q.head, s, p) ?? order.name, text: told(q.say, s, p) }); };
  const live = (s, p) => { const q = list[now(s, p)]; return q?.ride && !wants(s, q) ? rides.LIVE.get(order.id) : null; };
  return {
    ...order, list,
    // The ride this order is on just now, for main.js to run: from where its last step was.
    ride(s, p) { const k = now(s, p), q = list[k]; return q?.ride && !wants(s, q) && (k || q.ride.from) ? { key: order.id, q, p, k, from: () => q.ride.from?.(s) ?? target(s, list[k - 1]), to: () => q.ride.to?.(s) ?? target(s, q) } : null; },
    goal(s, p) { const q = list[now(s, p)], t = wants(s, q), L = live(s, p); return L ? rides.words(L) : !q ? order.name : t ? `Ask ${lender.name} for ${TRADE[t].name.replace(/^An? /, m => m.toLowerCase())}` : told(q.goal, s); },
    where(s, p, at) { const L = live(s, p); return L && rides.whole(L.q) ? rides.star(L) : target(s, list[now(s, p)] ?? list.at(-1), at); },
    hidden: (s, p, at) => { const L = live(s, p); return !!L && !rides.star(L, at); }, star: (s, p, at) => { const L = live(s, p); return L && rides.star(L, at); },
    spots(s, p) {
      const k = now(s, p), q = list[k], t = wants(s, q);
      if (!q) return [];
      if (t) return [{ id: `${order.id}:${t}`, ...lender.where(s), r: 4.5, label: `ask ${lender.name} for ${TRADE[t].name.replace(/^An? /, m => m.toLowerCase())}`, do: (s, p, ev) => lend(s, lender, t, ev) }];
      if (q.near || rides.whole(q)) return [];
      const made = told(q.job, s), job = made?.tool === 'hammer' && TURNS.includes(q.need) ? { ...made, tool: 'wrench' } : made;
      return (q.ends?.() ?? [q.where(s)]).map((at, i) => ({ id: `${order.id}:${k}${i || ''}`, r: 4.5, ...at, ...(q.r && { r: q.r }), foot: q.foot, label: at.label ?? told(q.label, s), ...(job && { job: at.job ?? job, stand: at.stand }), do(s, p, ev) {
        p.step = k + 1;
        tell(s, p, q, ev);
      } }));
    },
    kits: (s, p, over) => list.flatMap((q, k) => !q.kit ? [] : (q.ends?.() ?? [q.where(s)]).map(({ stand: [x, z, a] }, i) => ({ id: `${order.id}:${k}${i || ''}`, kind: q.kit, x: x + Math.sin(a) * 0.85, z: z + Math.cos(a) * 0.85, a: a + Math.PI, open: !over && k >= (p.step ?? 0) }))),
    frame(s, p, at, ev) {
      const k = now(s, p), q = list[k];
      if (rides.whole(q) && rides.over(q, p, k)) { p.step = k + 1; return tell(s, p, q, ev); }
      const to = at && q?.near && !wants(s, q) && q.where(s);
      if (!to || Math.hypot(to.x - at.x, to.z - at.z) > q.near) return;
      p.step = k + 1;
      tell(s, p, q, ev);
    },
    done: (s, p) => now(s, p) >= list.length,
  };
};

export const offDeck = (x, z) => !world.onDeck(x, z);
// Clear, level, dry ground r0 to r1 m from (x, z), off the trails if it can be, looking at it: { x, z, stand: [x, z, yaw] }, or null.
export function clear(x, z, r0 = 0, r1 = 14, ok = () => true) {
  const dry = (u, v) => !world.blocked(u, v) && !['water', 'ice'].includes(world.surfaceAt(u, v));
  for (const grass of [true, false]) for (let r = r0; r <= r1; r += 0.5) for (let k = 0; k < 24; k++) {
    const a = k * 2.4, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r, y = world.height(u, v);
    if (grass && world.surfaceAt(u, v) !== 'grass' && !world.wasGrass(u, v)) continue;
    if ([[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([i, j]) => dry(u + i, v + j) && Math.abs(world.height(u + i, v + j) - y) < 0.45) && ok(u, v)) return { x: u, z: v, stand: [u, v, Math.atan2(x - u, z - v)] };
  }
  return null;
}
