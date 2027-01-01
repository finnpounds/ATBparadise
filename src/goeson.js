// What comes with a part, whether it works on a bike as well as goes on it, and how well a part does its job beside others of its kind (Finn, 2026-12-28: "are the
// compatibilities too intricate? or imbalanced? I want the world of parts to make sense", then "I like all your ideas"). The rules of what goes on what are why() and
// gearing() in catalogue.js, and are as they were: this only reads them. No rendering, no dice. docs/parts.md, "The world of parts makes sense".
import { PARTS, needs, withPart, resolve, gearing, samePull } from './catalogue.js';
import { gain } from './spares.js';

const partOf = (s, id) => PARTS[s]?.find(p => p.id === id), plain = s => PARTS[s].filter(p => p.id !== 'none' && !p.base);

// ---- What comes with it ----
// The small hardware nobody should have to hunt for: caps with a crankset, the quill adapters with a threadless stem, a plain headset with a frame or a fork. And hydraulic
// brakes are sold as a set, with their levers: the same maker's, in the same colour, of about the same year.
const near = (list, p) => list.sort((a, b) => (b.brand === p.brand && b.finish === p.finish) - (a.brand === p.brand && a.finish === p.finish) || (b.brand === p.brand) - (a.brand === p.brand) || Math.abs((a.year ?? 0) - (p.year ?? 0)) - Math.abs((b.year ?? 0) - (p.year ?? 0)))[0];
export function comesWith(slot, id) {
  const p = partOf(slot, id), out = [], add = (s, q) => q && out.push([s, q.id]);
  if (!p || id === 'none') return out;
  if (slot === 'cranks') add('crankCaps', plain('crankCaps').find(c => c.spindle === p.spindle));
  if (slot === 'stem' && p.kind === 'threadless') for (const quill of [1, 1.125]) add('adapter', plain('adapter').find(a => a.quill === quill && a.top === p.steerer));
  if (slot === 'frame' || slot === 'fork') add('headset', plain('headset').find(h => (h.cups === 'threaded') === !!p.threaded && h.size === p.steerer));
  if (slot === 'brakes' && p.hydraulic) add('levers', near(PARTS.levers.filter(l => l.hose === p.hose), p));
  return out;
}
// Hydraulic levers found by themselves are the whole brake: [slot, id] of what really lies there.
export function wholeSet(slot, id) {
  const p = partOf(slot, id), set = slot === 'levers' && p?.hose && near(PARTS.brakes.filter(b => b.hydraulic && b.hose === p.hose), p);
  return set ? ['brakes', set.id] : [slot, id];
}
// They go to your parts with it. A bike of its own keeps its headset and levers, so a second set goes to the duplicates; caps and adapters are never kept twice (garage.js SHARED).
const LOOSE = ['crankCaps', 'adapter'];
export function bring(state, slot, id, c) {
  if (state.free) return [];
  const got = comesWith(slot, id);
  for (const [s, q] of got) if (!LOOSE.includes(s)) gain(state, s, q, c); else state.owned[s][q] ??= 1;
  return got;
}
// A save from before parts came with these is given them once, for what it has: nothing twice.
export function settle(state) {
  if (state.boxed === 2) return;
  const slots = state.boxed ? ['fork'] : ['cranks', 'stem', 'frame', 'fork', 'brakes'];   // 1: given before forks could be swapped
  state.boxed = 2;
  for (const slot of slots) for (const id in state.owned[slot]) for (const [s, q] of comesWith(slot, id)) state.owned[s][q] ??= slot === 'brakes' ? state.owned[slot][id] : 1;
}

// ---- Whether it works ----
// What gearing() says that means it works badly, not only that it works differently.
const BAD = /can't reach|goes? unused|out of the front derailleur's reach|between cogs|drifts off|nothing to shift here|front shifts are rough|rubs|too wide for|sits in its top gear|one cog only|stuck on the|stays on the|bottom out|spongy|comes off/;
const said = new WeakMap(), saidOf = build => { if (!said.has(build)) said.set(build, gearing(resolve(build))); return said.get(build); };
export const grumbles = g => g.notes.filter(n => BAD.test(n));
const short = n => n.replace(/ \([^()]*\)/g, '');
// How a part that goes on would do on this build: { need: slots you have nothing for, but: what works badly, or '' }. has: owns(). Ask why() first: this is for one that goes on.
export function doing(build, slot, id, has) {
  const got = comesWith(slot, id), mine = (s, q) => (s === slot && q === id) || got.some(([t, u]) => t === s && u === q) || has(s, q);
  const need = needs(build, slot, id, mine);
  if (need.length || id === 'none') return { need, but: '' };
  const was = saidOf(build).notes, but = grumbles(gearing(resolve(withPart(build, slot, id, mine)))).find(n => !was.includes(n));
  return { need, but: but ? short(but) : '' };
}

// ---- How well it does its job ----
// Apart from how rare it is: one to five, beside every other part of its kind. Only for the places where a number in the game says so.
const JOB = { rearMech: ['Shifting', 'shift'], shifters: ['Shifting', 'shift'], brakes: ['Stopping', 'power'], rims: ['Strength', 'strength'], spokes: ['Strength', 'strength'], saddle: ['Comfort', 'comfort'] }, ranked = {};
export function works(slot, p) {
  const [name, key] = JOB[slot] ?? [];
  if (!name || p.id === 'none' || !(p[key] > 0)) return '';
  const all = ranked[slot] ??= plain(slot).map(q => q[key]).filter(v => v > 0).sort((a, b) => a - b), under = all.filter(v => v < p[key]).length, upTo = all.filter(v => v <= p[key]).length;
  const n = Math.min(5, 1 + Math.floor(5 * (under + upTo) / 2 / all.length));
  return `${name} ${'●'.repeat(n)}${'○'.repeat(5 - n)}`;
}

// ---- What clicks with what ----
// A shape for each amount of cable a clicking shifter pulls: the rear derailleur with the same shape moves one cog a click. A friction lever goes with all of them: its mark is ANY, a
// loop with no end, and with one on your bike every derailleur's shape is filled in. A derailleur from before clicks has none. Two shapes that mix (samePull in catalogue.js) fill in too. (The number of cogs must still match.) Drawn in a 20 × 20 box.
const SHAPE = {
  shimano: '<circle cx="10" cy="10" r="8"/>', suntour: '<path d="M10 1 19 18H1Z"/>', sram: '<path d="M2 2H18V18H2Z"/>', advent: '<path d="M10 0 20 10 10 20 0 10Z"/>',
  cues: '<path d="M7 1h6v6h6v6h-6v6H7v-6H1V7h6Z"/>', shimano12: '<path d="M10 0l2.9 6.6 7.1.7-5.4 4.7 1.6 7L10 15.3 3.8 19l1.6-7L0 7.3l7.1-.7Z"/>', dynasys: '<path d="M5 1.5H15L20 10 15 18.5H5L0 10Z"/>',
  dynasys11: '<path d="M10 19C-6 8 4-2 10 5 16-2 26 8 10 19Z"/>', road11: '<path d="M13 1A9 9 0 1 0 19 14 8 8 0 0 1 13 1Z"/>', nobbut12: '<path d="M12 0 3 11.5H9L7 20 17 8H11Z"/>', knurl12: '<path d="M10 0C16 8 17 10 17 13A7 7 0 0 1 3 13C3 10 4 8 10 0Z"/>',
};
const ANY = yes => { const loop = (ink, w) => `<path d="M10 10C7 4 0 3 0 10S7 16 10 10 20 3 20 10 13 16 10 10Z" style="fill:none;stroke:var(--${ink});stroke-width:${w}"/>`; return loop('lit', 7) + loop(yes ? 'yes' : 'ink', 3.4); };
const free = p => !!p?.friction && !p.speeds;      // no clicks at all
const clicks = (slot, p) => (slot === 'rearMech' || (slot === 'shifters' && p?.speeds)) && SHAPE[p?.pull] ? p.pull : '';
// The mark for a part's picture, or ''. other: the part at the far end of the cable on your bike; the mark is filled in when the two go together.
export function mark(slot, p, other) {
  const any = slot === 'shifters' ? free(p) : free(other), k = clicks(slot, p); if (!k && !any) return '';
  if (any) { const rd = slot === 'shifters' ? other : p; if (slot !== 'shifters' && !rd?.pull) return ''; return `<svg class="clicks${slot === 'shifters' || !k ? ' any' : ''}${rd?.pull ? ' yes' : ''}" viewBox="${slot === 'shifters' || !k ? '-4 -2 28 24' : '-2 -2 24 24'}" aria-label="Friction: goes with nearly any derailleur">${slot === 'shifters' || !k ? ANY(!!rd?.pull) : SHAPE[k]}</svg>`; }
  const far = other && clicks(slot === 'shifters' ? 'rearMech' : 'shifters', other), yes = far && samePull(k, far);
  return `<svg class="clicks${yes ? ' yes' : ''}" viewBox="-2 -2 24 24" aria-label="${yes ? 'Clicks with yours' : 'Clicks with parts that have this shape'}">${SHAPE[k]}</svg>`;
}
export const shapes = Object.keys(SHAPE);
