// No Hurry's shops, found out about without going to them (Finn, 2027-01-01: "maybe like just more like interface for like discovering shops and like knowing what the shops specialize in and looking at their part ... a little more guiding, but
// like you're also free to just explore"): what each is good for in a few words, who has what for the bike you have, and what Bix or Hetty would say about it. Nothing here is a job, and nothing waits for it.
// Rules and words only, no page: ../shopguide.js draws it, main.js puts it on the map. Every word is Claude's. docs/no-hurry.md.
import { WORKSHOPS } from '../world.js';
import { PARTS, SLOTS, resolve, why } from '../catalogue.js';
import { MAKERS } from '../makers.js';
import { KINDS, BENTS, bentOf } from '../economy.js';
import { keeps } from '../shopkinds.js';
import { onShelves } from '../onshelves.js';
import { SHELF } from '../partsrun.js';
import { STOCK, KEEPS, PLACES } from './shops.js';

// What each is good for, as you would say it to somebody in the street.
export const GOOD = {
  gapmills: 'old parts, cheap', mainstreet: 'new and plain', baselodge: 'old rental parts', bobbin: 'small makers', goodclicks: 'gears',
  esofea: 'chains and bolts', norskedal: 'racks and fenders', ridgeville: 'old frames', heggridge: 'leather saddles', deadtrue: 'wheels',
  gains: 'the newest parts', corso: 'small makers', gino: 'old race parts', lapiana: 'tires and tape',
  tanbark: 'big brakes', goosepen: 'fat tires', bigtree: 'klunkers', blacksands: 'purple parts',
  slowboat: 'racks and lights', kilbrae: 'three-speeds', camus: 'silver parts', smiddy: 'forks and racks',
  coop: 'used parts, cheap', shop: 'a bit of everything', frames: 'steel frames',
};
const MADE = { whetstone: 'shiny cranks and hubs', grumble: 'tough frames', birchall: 'leather saddles', apiary: 'hubs that hum' };
const TABS = { tyres: 'tires', bars: 'bars', frame: 'frames', grips: 'grips', drivetrain: 'gears', brakes: 'brakes', saddle: 'saddles', pedals: 'pedals', cargo: 'racks' };
const makes = by => MAKERS[by] && `${MAKERS[by].makes}, made here`, named = Object.fromEntries(Object.values(PLACES).flat().map(P => [P.name, P]));

// The one line a shop's own door would have, by its name, on whichever island it is; '' for a name that is no shop of this story's.
export function specialty(name) {
  const P = named[name], k = KEEPS[name] ?? (P && P.kind !== 'maker' ? P.kind : null); if (k) return STOCK[k].blurb; if (P) return makes(P.by);
  const i = WORKSHOPS.findIndex(w => w.name === name); return i < 0 ? '' : lineOf(i);
}
const cap = s => s && s[0].toUpperCase() + s.slice(1);
export function lineOf(i) {
  const W = WORKSHOPS[i]; if (W.kind === 'maker') return makes(W.by); const K = KINDS[keeps(W)]; if (K) return K.blurb;
  return cap(`${W.sells.map(s => TABS[s] ?? (SLOTS[s] ?? s).toLowerCase()).join(', ')}: ${BENTS[bentOf(i)].blurb}`);
}
export const goodFor = i => { const W = WORKSHOPS[i]; return W.kind === 'maker' ? MADE[W.by] ?? makes(W.by) : GOOD[keeps(W)] ?? W.sells.slice(0, 2).map(s => TABS[s] ?? (SLOTS[s] ?? s).toLowerCase()).join(' and '); };
export const sayer = i => WORKSHOPS[i].who ?? '', hello = i => KINDS[keeps(WORKSHOPS[i])]?.hello?.[0] ?? '';

// Every shop on the island, the real ones first and then the sheds, nearest first; at the end those you haven't come across, which give away what they keep and not where they are.
// [{ shop, name, line, good, group, at: { x, z } | null, been }]
export const GROUPS = ['Bike shops', 'Sheds on the trails', 'Not found yet'];
export function shopsHere(state, at) {
  const been = state.hurry?.been ?? {}, far = q => q.at ? Math.hypot(q.at.x - at.x, q.at.z - at.z) : 0;
  const all = WORKSHOPS.map((W, i) => { const met = !W.hidden || state.known.includes(i), real = !!keeps(W); return !met && !real ? null : { shop: i, name: met ? W.name : 'One you haven’t found', line: lineOf(i), good: goodFor(i), group: GROUPS[!met ? 2 : real ? 0 : 1], at: met ? { x: W.x, z: W.z } : null, been: !!been[W.name] }; }).filter(Boolean);
  return all.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || far(a) - far(b));
}
// You have been up to it. True the first time.
export function visited(state, i) { const H = state.hurry, n = WORKSHOPS[i].name; if (!H || H.been?.[n]) return false; (H.been ??= {})[n] = 1; return true; }

// What is out there today, what goes on your bike first: [{ key, slot, id, condition, price, part, no }], no: why it won't go on, or ''.
export function lookOver(i, state) {
  return onShelves(i, state).filter(o => o.price > 0).map(o => ({ ...o, part: PARTS[o.slot].find(p => p.id === o.id), no: o.slot === 'frame' ? '' : why(o.slot, PARTS[o.slot].find(p => p.id === o.id), state.build) || '' })).filter((o, k, all) => o.part && all.findIndex(q => q.slot === o.slot && q.id === o.id) === k)
    .sort((a, b) => !!a.no - !!b.no);
}
export const shelfName = s => SHELF[s] ?? SLOTS[s] ?? s;

// What your bike could do with, and what is said of it. want(part, bike): whether a part on a shelf would be that; the shop with most of them that go on your bike is the one they name.
const width = p => Math.max(0, ...Object.values(p?.fit ?? {}).map(q => q[1]));
const WANTS = [
  { id: 'brakes', slots: ['brakes'], if: b => b.brakes.id === 'none', want: () => true, Bix: 'You stop with your feet! {shop} has brakes.', Hetty: 'You’ll want a brake before you want a hill. {shop}.' },
  { id: 'gears', slots: ['cassette', 'rearMech'], any: true, if: b => b.cassette.cogs.length < 2, want: p => p.id !== 'none' && (p.cogs?.length ?? 2) > 1, Bix: 'One gear! Try {shop}. They have loads of gears.', Hetty: 'One gear is fine until it goes up. {shop} has more.' },
  { id: 'tires', slots: ['tyres'], if: b => width(b.tyres) < 42, want: (p, b) => width(p) > width(b.tyres) + 3, Bix: 'Those tires are skinny! {shop} has {n} fatter ones that’ll fit.', Hetty: 'Your tires are thin for gravel. {shop} has {n} wider that go on.' },
  { id: 'rack', slots: ['cargo', 'rack'], if: b => [b.rack, b.cargo].every(q => !q || q.id === 'none'), want: () => true, Bix: 'Where do your sandwiches go? {shop} has racks.', Hetty: 'You’ve nowhere to put anything. {shop} has racks and bags.' },
  { id: 'light', slots: ['light'], if: b => !b.light || b.light.id === 'none', want: () => true, Bix: 'It gets dark! Every day! {shop} has lights.', Hetty: 'You’ve no light. {shop} has a few.' },
  { id: 'saddle', slots: ['saddle'], if: b => (b.saddle.comfort ?? 9) < 6, want: (p, b) => (p.comfort ?? 0) > (b.saddle.comfort ?? 0) + 1, Bix: 'You keep standing up. Is it the saddle? {shop} has {n} softer.', Hetty: 'That saddle looks sore. {shop} has {n} kinder ones.' },
];
// { id, shop, n } of each thing your bike could do with that some shop you know of here has.
export function needs(state) {
  const b = resolve(state.build), out = [], open = WORKSHOPS.map((W, i) => i).filter(i => keeps(WORKSHOPS[i]) && (!WORKSHOPS[i].hidden || state.known.includes(i))); let stock = null;
  for (const w of WANTS) if (w.if(b)) {
    stock ??= open.map(i => [i, onShelves(i, state)]);
    const best = stock.map(([i, l]) => ({ id: w.id, shop: i, n: new Set(l.filter(o => w.slots.includes(o.slot)).filter(o => { const p = PARTS[o.slot].find(q => q.id === o.id); return p && p.id !== 'none' && w.want(p, b) && (w.any || !why(o.slot, p, state.build)); }).map(o => o.id)).size })).sort((x, y) => y.n - x.n)[0];
    if (best?.n >= 2) out.push(best);
  }
  return out;
}
// What Bix or Hetty would say when they have nothing else for you: something your bike could do with and who has it, a different one each time, and after those a shop you haven't been to. [what, words] or null. Nothing is noted.
function next(state, told, who) {
  const n = needs(state).find(q => !told.includes(q.id)); if (n) return [n.id, WANTS.find(w => w.id === n.id)[who].replace('{shop}', WORKSHOPS[n.shop].name).replace('{n}', n.n)];
  const q = shopsHere(state, { x: 0, z: 0 }).find(s => s.group === GROUPS[0] && !s.been && !told.includes(s.name)); return q ? [q.name, who === 'Bix' ? `Have you been to ${q.name}? ${cap(q.good)}!` : `${q.name} is worth a look. ${cap(q.good)}.`] : null;
}
const able = (state, who) => !!state.hurry && (who === 'Bix' || who === 'Hetty'), toldOn = (state, map) => state.hurry.tipped?.[map] ?? [];
// Said: [who, words] or null, and not said again on this island.
export function tip(state, map, who) {
  const q = able(state, who) && next(state, toldOn(state, map), who); if (!q) return null;
  ((state.hurry.tipped ??= {})[map] ??= []).push(q[0]); return [who, q[1]];
}
// Whether there is anything to say, for a button asked about every frame: worked out again only when your bike, what has been said or the shops you know have changed.
let asked = '', any = false;
export function hasTip(state, map, who) {
  if (!able(state, who)) return false; const k = JSON.stringify([map, state.build, toldOn(state, map), state.known, Object.keys(state.hurry.been ?? {}).length]);
  if (k !== asked) { asked = k; any = !!next(state, toldOn(state, map), who); } return any;
}
