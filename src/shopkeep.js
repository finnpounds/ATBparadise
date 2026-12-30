// Shops as shops (Finn, 2026-12-22: "Start thinking about the shops as like I don't know, actual shops"): what the person behind
// the counter says and does, beside what economy.js puts on the shelf.
// Recabling (same message: "you can't really tune up cable housing. You kind of just have to get new cable housing. So like recable
// bike could be an option. From various shops, and shops could carry different colors of cable and brake housing"): every shop
// recables a bike with housing off its own spools; a tune-up kit does nothing for housing (tunable).
// Also the clip-in corner (pedals and the shoes for them, in every shop but the framebuilder's) and a full service at the town's
// two shops. No rendering, no dice of the world's; workshop.js shows it, check.mjs checks it.
import { PARTS, coloursOf, resolve, normalise } from './catalogue.js';
import { WORKSHOPS } from './world.js';
import { MAP_ID } from './maps.js';
import { PRIDE } from './localbook.js';
import { CLOTHES, clipless, remarkOn } from './apparel.js';
import { gain } from './spares.js';
import { ofLastNight } from './skytalk.js';
import { dice, restock, charge, NEW_FROM, OLD_BEFORE, LUBE_LASTS } from './economy.js';
import { BRANDS } from './makers.js';
import { MORE, remark } from './shopkinds.js';
import { madeIn } from './making.js';

const HOUSING = ['brakeHousing', 'shiftHousing'];
export const tunable = slot => !HOUSING.includes(slot);
const kindAt = shop => WORKSHOPS[shop].kind ?? (WORKSHOPS[shop].hidden ? 'hidden' : 'shed');
const some = (list, n, roll) => { const left = [...list], out = []; while (out.length < n && left.length) out.push(left.splice(Math.floor(roll() * left.length), 1)[0]); return out; };

// ---- Cables and housing ----
// A line is a maker's brake and shift housing, always sold together (Finn, 2026-12-22: "housing should be sold in full sets of brake
// and shift"), whatever the bike runs; more is what one length of it costs over plain housing, in caps.
const LINES = {
  plain: { name: 'Kitamori housing', brake: 'shimano-brake-housing', shift: 'shimano-sis-sp', more: 0 },
  ends: { name: 'Hardware-store brake housing, Kitamori shift', brake: 'hardware-store', shift: 'shimano-sis-sp', more: -1 },
  jagwire: { name: 'Noodle Linguine and Spaghettini', brake: 'jagwire-keb-red', shift: 'jagwire-lex-red', more: 1 },
  simworks: { name: 'Red Ferrule × Kasumi', brake: 'simworks-nissen-brake', shift: 'simworks-nissen-shift', more: 3 },
  braided: { name: 'Braided stainless', brake: 'braided-housing', shift: 'braided-housing', more: 3 },
  nokon: { name: 'Nabenwerk Perlen beads', brake: 'nokon-silver', shift: 'nokon-silver', more: 5 },
  gore: { name: 'Noodle Ravioli, sealed', brake: 'gore-ride-on-brake', shift: 'gore-ride-on-shift', more: 3 },
  flak: { name: 'Haltwell Raincoat and Noodle Ravioli, sealed', brake: 'avid-flak-jacket', shift: 'gore-ride-on-shift', more: 3 },
  yokozuna: { name: 'Kasumi Ozeki', brake: 'yokozuna-reaction', shift: 'yokozuna-reaction', more: 2 },
  plenty: { name: 'Goodenough Plenty', brake: 'goodenough-plenty-housing', shift: 'goodenough-plenty-housing', more: 0 },
  cotton: { name: 'Noodle cotton', brake: 'noodle-cotton-brake', shift: 'noodle-cotton-shift', more: 3 },
  cane: { name: 'Red Ferrule candy cane', brake: 'redferrule-candy-cane-housing', shift: 'redferrule-candy-cane-housing', more: 3 },
  mist: { name: 'Kasumi Morning Mist', brake: 'kasumi-morning-housing', shift: 'kasumi-morning-housing', more: 5 },
};
const housing = id => PARTS.brakeHousing.find(p => p.id === id);
if (BRANDS) for (const L of Object.values(LINES)) L.name = [...new Set([L.brake, L.shift])].map(id => `${housing(id).brand} ${housing(id).name}`.trim()).join(' and ');
// Every colour of a line that both halves come in: [{ line, finish, brake, shift, more }].
const colours = line => {
  const L = LINES[line], shift = coloursOf('shiftHousing', housing(L.shift));
  return coloursOf('brakeHousing', housing(L.brake)).map(b => [b, shift.length > 1 ? shift.find(s => s.finish === b.finish) : shift[0]]).filter(([, s]) => s)
    .map(([b, s]) => ({ line, finish: b.finish, brake: b.id, shift: s.id, more: L.more }));
};
// The set a length of housing belongs to, in its colour: { brake, shift }. A half found by the trail comes with its other half too.
const PAIRS = [['jagwire-keb-blue', 'jagwire-lex-blue'], ['nokon-red', 'nokon-red']];   // colours from before the rest, with ids of their own
export function housingSet(id) {
  for (const line in LINES) { const set = colours(line).find(c => c.brake === id || c.shift === id); if (set) return set; }
  const old = PAIRS.find(q => q.includes(id));
  return old ? { brake: old[0], shift: old[1], more: moreOf(id) } : null;
}
export const LABOUR = 2;               // cutting it all to length and setting it up
// What each kind of shop keeps: [line, how many colours of it]. The co-op has the ends of old spools, the bike shop a wall of
// colours and the good stuff, the framebuilder what suits a hand-built frame, a shed black and a few colours, a hidden one something rarer.
const SPOOLS = {
  coop: () => [['ends', 1], ['jagwire', 3], ['plenty', 1]],
  shop: roll => [['jagwire', 6], ...some(['simworks', 'braided', 'nokon', 'gore', 'flak', 'yokozuna'], 3, roll).map(l => [l, 2]), ['mist', 1]],
  frames: () => [['simworks', 2], ['braided', 2], ['nokon', 1], ['cotton', 3], ['cane', 1]],
  shed: () => [['jagwire', 3]],
  hidden: roll => [['jagwire', 2], ...some(['simworks', 'braided', 'nokon'], 1, roll).map(l => [l, 2])],
  ...Object.fromEntries(Object.entries(MORE).map(([kind, K]) => [kind, K.spools ?? (() => [])])),
};
// Which housing a bike runs: none for hydraulic brakes or no brakes, none for no shifters.
export const cabled = p => [p.brakes.id !== 'none' && !p.brakes.hydraulic && 'brakeHousing', (p.shifters.id !== 'none' || p.frontShifter.id !== 'none') && 'shiftHousing'].filter(Boolean);
// The spools behind a shop's counter for this bike: [{ key, name, build, ids, on, price (fitted), loose (to take home) }]. ids is the
// whole set, on the slots of it this bike runs (none for a bike with no cables). First, what is on the bike now, new, once it has worn.
export function spools(shop, state) {
  const p = resolve(state.build), on = cabled(p), roll = dice(shop * 463 + restock(state) * 5051 + 19);
  const list = [...colours('plain'), ...SPOOLS[kindAt(shop)](roll).flatMap(([line, n]) => some(colours(line), n, roll))];
  const now = { brake: state.build.brakeHousing, shift: state.build.shiftHousing }, half = { brakeHousing: 'brake', shiftHousing: 'shift' };
  const worn = on.some(slot => (state.owned[slot][state.build[slot]] ?? 1) < 0.995), same = o => on.length > 0 && on.every(slot => o[half[slot]] === now[half[slot]]);
  if (worn) {
    const at = list.findIndex(same), was = at >= 0 ? list.splice(at, 1)[0] : null;
    const set = was ?? (on.length < HOUSING.length ? housingSet(now[half[on[0]]]) : null);   // one half in use: the set it is from
    list.unshift({ ...(set ?? { ...now, more: Math.max(0, ...on.map(slot => moreOf(now[half[slot]]))) }), again: true });
  }
  return list.filter(o => o.again || !same(o)).map(o => {
    const ids = Object.fromEntries(HOUSING.map(slot => [slot, o[half[slot]]])), metres = HOUSING.reduce((n, slot) => n + Math.max(1, charge(shop, slot, 1, undefined, ids[slot]) + o.more), 0);
    return { key: `spool-${shop}-${o.brake}-${o.shift}`, again: !!o.again, ids, on, name: o.line ? LINES[o.line].name + (o.finish ? `, ${o.finish.toLowerCase()}` : '') : 'The same as is on it now',
      build: { ...state.build, ...Object.fromEntries(on.map(slot => [slot, ids[slot]])) }, price: metres + LABOUR, loose: metres };
  });
}
const moreOf = id => { const base = housing(id)?.base ?? id; return Object.values(LINES).find(L => L.brake === base || L.shift === base)?.more ?? 0; };
// The bike recabled: new housing on, paid for. What came off, if it was something else, is yours still, as worn as it was.
// The half of the set a bike has no use for goes into your spares.
export function recable(state, o, owns) {
  state.caps -= o.price;
  const fitted = o.on.map(slot => o.ids[slot]);
  for (const slot of o.on) state.owned[slot][o.ids[slot]] = 1;
  for (const [slot, id] of Object.entries(o.ids)) if (!o.on.includes(slot) && !fitted.includes(id)) gain(state, slot, id, 1);
  state.build = normalise(o.build, owns);
  return state.build;
}

// ---- The clip-in corner ----
// (Finn, 2026-12-22: "the clip pedals like SPDs should be more widely available. Same with SPD, like shoes and stuff".) The co-op has
// the old ones used, the bike shop every one still made, new; a shed has one pair of each. Pedals and shoes you have are left out.
export function clipIns(shop, state) {
  const kind = kindAt(shop), roll = dice(shop * 727 + restock(state) * 3931 + 29), town = kind === 'coop' || kind === 'shop';
  if (kind === 'frames' || MORE[kind] && !MORE[kind].clip) return { pedals: [], shoes: [] };
  const era = q => kind === 'coop' ? !(q.year >= OLD_BEFORE) : kind === 'shop' ? q.year == null || q.year >= NEW_FROM : true;
  const key = (slot, id) => `${restock(state)}-${shop}-${slot}-${id}`, open = k => !state.bought.includes(k);
  const cond = () => kind === 'shop' ? 1 : Math.round((kind === 'coop' ? 0.4 + roll() * 0.4 : 0.6 + roll() * 0.4) * 100) / 100;
  const pedals = some(PARTS.pedals.filter(q => !q.base && clipless(q) && era(q)), town ? 4 : 1, roll).map(q => { const c = cond(); return { key: key('pedals', q.id), slot: 'pedals', id: q.id, condition: c, price: charge(shop, 'pedals', c, undefined, q.id) }; });
  const all = CLOTHES.filter(c => c.slot === 'cleats' && !c.bling), mark = { coop: 0.6, shop: 1.3 }[kind] ?? 0.8;
  const shoes = some(town && all.some(era) ? all.filter(era) : all, town ? 4 : 1, roll).map(c => ({ key: key('cloth', c.id), id: c.id, price: Math.max(1, Math.round(c.price * mark)) }));
  return { pedals: pedals.filter(o => open(o.key) && !(o.id in state.owned.pedals)), shoes: shoes.filter(o => open(o.key) && !state.closet?.includes(o.id)) };
}

// ---- A full service ----
// At the co-op and the bike shop: everything a mechanic can put right on the bike at once: the drivetrain and brakes as new, the
// wheels true, the chain lubed. Not rubber, rims or housing, which are replaced. null where there is no mechanic or nothing to do.
const SERVICED = ['chain', 'cassette', 'cranks', 'rearMech', 'brakes', 'rotors'], SERVICE_LABOUR = 5;
export function service(shop, state) {
  if (state.free || !['coop', 'shop'].includes(kindAt(shop))) return null;
  const parts = SERVICED.filter(slot => state.build[slot] !== 'none' && (state.owned[slot][state.build[slot]] ?? 1) < 0.95), bent = (state.true ?? 1) < 0.95;
  if (!parts.length && !bent) return null;
  const worth = parts.reduce((n, slot) => n + charge(shop, slot, 1, 1, state.build[slot]) - charge(shop, slot, state.owned[slot][state.build[slot]], 1, state.build[slot]), 0);
  return { parts, bent, price: Math.max(1, Math.round((worth + SERVICE_LABOUR) * (kindAt(shop) === 'shop' ? 1.5 : 1))) };
}
export function serviced(state, o) {
  state.caps -= o.price;
  for (const slot of o.parts) state.owned[slot][state.build[slot]] = 1;
  state.true = 1;
  state.lubed = Math.max(state.lubed ?? 0, LUBE_LASTS);
}

// Beer and cigarettes: the co-op's fridge and the sheds'. The bike shop and the framebuilder sell neither; the corner store has the lot.
export const fridge = shop => !['shop', 'frames'].includes(kindAt(shop)) && !MORE[kindAt(shop)];

// ---- What they say ----
// The first thing worth pointing out on the bike you rolled in on, else something of the shop's own.
const HELLO = {
  coop: ['Everything here has been on somebody else\'s bike first. Dig around.', 'Free bin\'s by the door. Take one thing, leave one thing, or don\'t.', 'Bring back what you don\'t use. It\'ll go on someone\'s commuter by Friday.'],
  shop: ['All new, all in boxes, all in your size if I look hard enough.', 'Try it on the bike first. If it looks wrong, it is wrong.', 'Housing\'s on the wall there. People never change the colour, and they should.'],
  frames: ['Steel, silver and a lot of filing. What are we making?', 'If it\'s steel I can move it. If it\'s aluminium, I\'m sorry for you.'],
  shed: ['Didn\'t hear you come up. Kettle\'s on.', 'It\'s not much of a shop, but it\'s nearer than the other one.', 'Have a look round. Prices are on the bits I remembered to price.'],
  hidden: ['You found it, then. Most people ride straight past.', 'Keep it to yourself, will you? I like it quiet.'],
};
export function hello(shop, state) {
  const p = resolve(state.build), c = slot => state.build[slot] === 'none' ? 1 : state.owned[slot]?.[state.build[slot]] ?? 1, mech = ['coop', 'shop'].includes(kindAt(shop));
  if (!state.free) {
    if (state.trouble) return 'That doesn\'t look right. Lean it here, I\'ll sort it.';
    const cable = cabled(p).find(slot => c(slot) < 0.6);
    if (cable) return `Your ${cable === 'brakeHousing' ? 'brake' : 'shift'} cables are dragging. You can't tune housing up, it wants replacing. I'll recable it while you wait: pick a colour.`;
    if ((state.true ?? 1) < 0.85) return 'I could hear that wheel rubbing from the road. Let me true it.';
    if (mech && ['chain', 'cassette', 'brakes'].some(slot => c(slot) < 0.5)) return 'When was this last looked at? Leave it with me for a full service.';
  }
  if (clipless(p.pedals) && !state.closet?.some(id => CLOTHES.some(q => q.id === id && q.slot === 'cleats')) && clipIns(shop, state).shoes.length) return 'Clip-in pedals, and those shoes? I\'ve a pair with cleats on.';
  const c1 = state.work?.counter;                 // the story's people say their own (repairs.js chat), picked as you walk up
  if (c1?.shop === shop && c1.text) return c1.text;
  const sky = state.week && ofLastNight(state, state.week.n, `shop ${shop}`);   // a big night, the day after
  if (sky) return sky;
  const shed = madeIn(shop); if (shed) return shed.says[(WORKSHOPS[shop].turn ?? restock(state)) % shed.says.length];
  const bike = !state.free && remark(kindAt(shop), state.build, restock(state)); if (bike) return bike;
  const worn = (shop + restock(state)) % 2 === 0 && remarkOn(state, restock(state));   // every other restock, what you have on
  if (worn) return worn;
  const told = p.frame.lore, turn = Math.floor(shop + restock(state));       // one of the world's own frames under you (worldframes.js): something about it, one visit in three
  if (told && turn % 3 === 0) return `${p.frame.name}! ${told[turn % told.length]}`;
  if (MORE[kindAt(shop)]) { const L = MORE[kindAt(shop)].hello; return L[(WORKSHOPS[shop].turn ?? restock(state)) % L.length]; }
  const own = PRIDE[MAP_ID], lines = !own ? HELLO[kindAt(shop)] : /Screw/.test(WORKSHOPS[shop].name) ? own.hardware : [...own.counter, ...HELLO[kindAt(shop)]];
  return lines[(shop + restock(state)) % lines.length];
}
