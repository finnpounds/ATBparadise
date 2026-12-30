// What the button does by a side mission in Story mode. Finn, 2026-12-30: "menus in the story sometimes conflict with areas where you can access them ... so you can go up to them and always press a button to access them".
// A side mission within reach comes before the train, a game, a bench or whoever else is there, with no card to pick it from; only with two of them as near as each other does a card ask. No drawing, so check.mjs can run it.
export const NEAR = 3.6, ROLL = 4.5;      // m between where a mission stands and an offer that is its own; m/s you may still be rolling at for one (both guesses)

export const wide = o => o.low || o.r < 3 ? o.r : Math.max(o.r, 5);      // m a side mission's own offer is good from: a table or a counter may be in the way. (One made small on purpose stays so)
const lately = new Map();                 // when each was last taken: with two from one person, the other is next
// list: [{ o: the offer, p: where it is, d: how far from you }], all within wide(o). sides: [{ title, at }]. me: where you are. goal: the story's own next place, or null. Gives the offers the button has, first first; one of a mission's has `side` and its title.
export function sideFirst(list, sides, me, goal = null) {
  const by = (p, at) => Math.hypot(p.x - at.x, p.z - at.z), side = p => sides.reduce((a, m) => { const d = by(p, m.at); return d < NEAR && (!a || d < a.d) ? { m, d } : a; }, null)?.m;
  const own = [], rest = [];
  for (const { o, p, d } of list) {
    const here = by(p, me) < 0.01, m = !o.low && !here && side(p);      // (here: wherever you are, as putting away what you hold up)
    if (m) own.push({ ...o, side: true, d, title: m.title, v: Math.max(o.v, ROLL), go: (...a) => { lately.set(o.words + m.title, performance.now()); return o.go(...a); } }); else if (d < o.r) rest.push({ o, here, goal: !o.low && goal && by(p, goal) < NEAR });
  }
  if (!own.length) return rest.map(q => q.o);
  const near = Math.min(...own.map(o => o.d)); own.splice(0, own.length, ...own.filter(o => o.d < near + 1));      // two missions side by side: the one you are nearer to by a stride, with no card
  own.sort((a, b) => (lately.get(a.words + a.title) ?? 0) - (lately.get(b.words + b.title) ?? 0));
  const said = new Set(), one = own.filter(o => !said.has(o.words) && said.add(o.words));
  return [...rest.filter(q => q.here && !q.o.low).map(q => q.o), ...one, ...rest.filter(q => q.goal && !q.here).map(q => q.o)];
}
