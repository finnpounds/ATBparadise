// What is in No Hurry's boxes (docs/no-hurry.md, "What is in the boxes"; ?hurry only). The boxes, where they stand and how many things are in them are the game's own (boxspots.js); what the parts in them are is dealt here, over again.
// Finn, 2027-01-01, to a review of the loot: each island gets parts of its own, and of how many are the top two grades: "What about like 1 and 8?" (it was 31 in 100). Clothes, toolboxes, tubes, discs and the iced-out things stay as they were.
// Every part has one island of the five, so nothing in a box turns up on two. No drawing.
import { PARTS, colourway } from '../catalogue.js';
import { gradeOf } from '../brands.js';
import { kept } from '../resting.js';
import { suits } from '../drops.js';

export const ISLES = ['ridgegap', 'driftless', 'strade', 'redwood', 'highland'];
export const SHARE = [0.205, 0.37, 0.30, 0.10, 0.025];      // of an island's parts, by grade (makers.js GRADES): the last two make 1 in 8
const FRAMES = [1, 3, 5, 2, 1];                             // frames an island, by grade: one rides on the bike at a time, so 12 and not the 18 to 23 there were
const LAMPS = ['light', 'headlamp'];                        // one of each at least, everyday or good: it gets dark everywhere
// The kinds that lie in boxes. Racks and bags are one list under four names, and what only comes with something else is not here.
const KINDS = ['frame', 'tyres', 'hubs', 'rims', 'spokes', 'bars', 'grips', 'pedals', 'cranks', 'rings', 'frontMech', 'rearMech', 'cassette', 'chain', 'shifters', 'brakes', 'levers', 'saddle', 'cargo', 'light', 'headlamp', 'tail', 'bell', 'collar', 'skewers', 'kickstand', 'rotors', 'headset', 'stem', 'post', 'fenders', 'bottle', 'pump', 'fork', 'drivetrain'];
const wide = p => Math.max(0, ...Object.values(p.fit ?? {}).map(f => f[1])), is = (...l) => (p, s) => l.includes(s);
// What an island is known for: what its shops are about (shops.js), and what the next road asks for. Everything else turns up too, less often.
export const LEAN = {
  ridgegap: (p, s) => is('bars', 'pedals', 'rearMech', 'shifters', 'cassette', 'bell', 'bottle')(p, s) || s === 'brakes' && p.type !== 'disc' || s === 'frame' && p.year < 1995,      // stopping, sitting up, and gears
  driftless: (p, s) => is('rims', 'hubs', 'spokes', 'saddle', 'kickstand', 'skewers')(p, s) || s === 'tyres' && wide(p) >= 38 && wide(p) < 56 && !(p.knob > 0.5),               // wheels, something to sit on, and wide tires for white gravel
  strade: (p, s) => is('cranks', 'rings', 'frontMech', 'headset', 'stem', 'levers', 'chain')(p, s) || s === 'bars' && p.type === 'drop' || s === 'frame' && p.wheel === '700c',      // race things
  redwood: (p, s) => is('rotors', 'post', 'fork', 'grips')(p, s) || s === 'tyres' && wide(p) >= 56 || s === 'rims' && p.inner >= 27 || s === 'brakes' && !!p.hydraulic,           // fat tires, big brakes
  highland: (p, s) => is('light', 'headlamp', 'tail', 'fenders', 'cargo', 'pump', 'bottle')(p, s) || s === 'tyres' && !!p.studs,                                             // bad weather, and snow on the pass
};
const MORE = 5;                                             // how much oftener

// The same number for the same words, 0 to 1.
const roll = words => { let h = 2166136261; for (let i = 0; i < words.length; i++) h = Math.imul(h ^ words.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const turn = (words, weight) => -Math.log(1 - roll(words)) / weight;      // the lower goes first: how a weighted draw is made without dice that a new part would throw off
const ok = (p, s) => p.id !== 'none' && !p.base && !p.bling && !p.custom && (!p.winter || s === 'tyres' && !!p.studs) && kept(p);
// The island a part belongs to. Studs are only for the last one.
export const homeOf = (p, s) => p.winter ? 'highland' : ISLES.map(m => [turn(`${m} ${s} ${p.id}`, LEAN[m](p, s) ? MORE : 1), m]).sort((a, b) => a[0] - b[0])[0][1];

let rest = [];                                              // this island's parts that are in no box: what one is changed for when it is opened
export const isPart = q => !!(q.slot && q.id && !q.bling && !q.gear && !q.cloth && !q.kits && !q.supply);
// Deals the island's parts to `stashes`. The best are likelier the farther out you go, and never within NEAR of where you begin (`from`: { x, z }). Called once, before any box is drawn.
const NEAR = 180;
export function deal(map, stashes, from) {
  if (!ISLES.includes(map)) return;
  const pool = KINDS.flatMap(s => { const all = (PARTS[s] ?? []).filter(p => ok(p, s)), often = 1 / Math.sqrt(all.length); return all.filter(p => homeOf(p, s) === map).map(p => ({ s, id: p.id, g: gradeOf(p.id), at: turn(`box ${p.id}`, often) })); }).sort((a, b) => a.at - b.at);
  const spots = stashes.map((q, i) => ({ q, i })).filter(o => isPart(o.q)), far = o => Math.hypot(o.q.x - from.x, o.q.z - from.z), most = Math.max(...spots.map(far), 1);
  spots.sort((a, b) => key(b) - key(a)); function key(o) { return roll(`${map} spot ${o.i}`) + far(o) / most - (far(o) < NEAR ? 9 : 0); }
  const n = SHARE.map(k => Math.round(k * spots.length)); n[1] += spots.length - n.reduce((a, b) => a + b);
  // One of the grade, or of the nearest on the same side of the line: a short pile never makes the best things commoner.
  const take = (g, fits) => { for (const k of (g > 2 ? [g, 7 - g] : [g, g - 1, g + 1, g - 2, g + 2]).filter(k => g > 2 || k >= 0 && k < 3)) { const i = pool.findIndex(o => o.g === k && fits(o)); if (i >= 0) return pool.splice(i, 1)[0]; } };
  const dealt = [], plain = q => q.s !== 'frame';
  for (let g = 4; g >= 0; g--) for (let k = 0; k < n[g]; k++) {
    const lamp = g === 1 && LAMPS[k], nth = k - (g === 1 ? LAMPS.length : 0), o = (lamp ? take(g, q => q.s === lamp) : nth < FRAMES[g] && take(g, q => q.s === 'frame')) || take(g, plain); if (o) dealt.push(o);
  }
  // The first places hold the best; the plain ones go about the rest as they come.
  const top = dealt.filter(o => o.g >= 3), low = dealt.filter(o => o.g < 3).sort((a, b) => roll(`low ${a.id}`) - roll(`low ${b.id}`));
  spots.forEach(({ q, i }, k) => { const o = [...top, ...low][k]; if (!o) return; const c = colourway(o.s, o.id, i * 7); Object.assign(q, { slot: o.s, id: gradeOf(c) === o.g ? c : o.id }); delete q.grail; });
  rest = pool;
}
// What a box gives up, seen by your bikes as it opens: every second part that won't go on one of them is another by the time you look, and so is the first if nothing in there would go on. No two of a kind either.
// The other is of the same grade, so the box's mark was right, out of what is left of the island's, will go on, and is one you haven't got. TRIES: asking is slow.
const TRIES = 24;
export function suited(list, bikes, has) {
  const good = q => suits(bikes, q.slot ?? q.s, q.id, has), all = list.map(q => isPart(q) && q.slot !== 'frame'), fine = list.map((q, k) => all[k] && good(q)), held = new Set();
  const out = list.map((q, k) => {
    const twice = all[k] && held.has(q.slot), swap = twice || all[k] && !fine[k] && (roll(`suit ${q.id}`) < 0.5 || !fine.includes(true)); if (!swap) { held.add(q.slot); return q; }
    const g = gradeOf(q.id), o = rest.filter(p => p.g === g && p.s !== 'frame' && !held.has(p.s) && !has(p.s, p.id)).slice(0, TRIES).find(good); held.add(o?.s ?? q.slot); if (!o) return q;
    fine[k] = true; rest.splice(rest.indexOf(o), 1); return { ...q, slot: o.s, id: o.id };
  });
  return out;
}
// Worth stopping to look at. The rest (spokes, a chain, a collar) is said in a line, as it always was.
const SMALL = ['spokes', 'chain', 'collar', 'skewers', 'headset', 'rotors', 'brakeHousing', 'shiftHousing', 'drivetrain'];
export const shown = q => isPart(q) && !SMALL.includes(q.slot);
