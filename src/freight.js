// Parcels from shop to shop: who sends what where, and why (Finn, 2027-01-01: "the specialty shops could, you know, deliver to the shops that stock them, and just that rule could be true in general, and it could just
// kind of make sense, and you could help those shops out with those deliveries"; then "from the, like, disc golf locations or whatever, like, you could deliver to general stores that could have those things in them").
// No rendering: main.js has the counter, freightMesh.js the box, couriers.js the riders who carry some. docs/trade.md. Every word, weight and number is Claude's.
//
// A place is a number (a workshop, as in WORKSHOPS) or 'store' (the corner store), 'disc' (the disc golf shop), 'club' (the slingshot and bow shop): every island has one of each.
// A parcel in the save: { key, from, to, size, pay, slot, why, what, parts }. One from before 2027-01-01 has only { key, to, size, pay }, and is "a parcel".
import { WORKSHOPS, STORE } from './world.js';
import { BARE, HURRY } from './maps.js';
import { PARTS, TWIN } from './catalogue.js';
import { CLUB } from './clubs.js';
import { DISCS, SLINGS, sellsGear } from './gear.js';
import { keeps } from './shopkinds.js';
import { kept } from './resting.js';
import { quest } from './pay.js';
import { dice, restock, stocks, charge, KINDS } from './economy.js';

// What goes in a box: what it is called, and how big the box is (1 to 3).
export const GOODS = { frame: ['a frame', 3], tyres: ['tires', 2], rims: ['rims', 3], hubs: ['hubs', 1], spokes: ['spokes', 1], cranks: ['cranks', 2], rearMech: ['derailleurs', 1], shifters: ['shifters', 1], cassette: ['cogs', 1],
  chain: ['chains', 1], brakes: ['brakes', 1], levers: ['brake levers', 1], bars: ['handlebars', 3], stem: ['stems', 1], headset: ['headsets', 1], grips: ['grips', 1], saddle: ['saddles', 2], pedals: ['pedals', 2], post: ['seatposts', 1],
  bell: ['bells', 1], cargo: ['bags and racks', 3], fenders: ['fenders', 2], bottle: ['bottles', 1], pump: ['pumps', 1] };
const HOBBY = { disc: ['golf discs', 1], sling: ['slingshots', 1], snack: ['snacks', 2], coffee: ['coffee beans', 1] };

// What a shop that goes deep on something supplies the others with, by the kind it keeps (shopkinds.js, hurry/shops.js). A maker's shed supplies all it makes.
const DEEP = { touring: ['cargo', 'fenders', 'bell', 'bottle'], race: ['cassette', 'cranks', 'rearMech'], collector: ['rearMech', 'cranks', 'pedals'], colours: ['grips', 'bell', 'bars', 'stem'], wheels: ['rims', 'hubs', 'spokes', 'tyres'],
  points: ['bars', 'saddle', 'grips', 'pedals', 'stem'], clicks: ['rearMech', 'shifters', 'cassette', 'chain', 'cranks'], tires: ['tyres', 'pump'], frames: ['frame'],
  goodclicks: ['rearMech', 'shifters', 'cassette', 'chain', 'cranks'], deadtrue: ['rims', 'hubs', 'spokes'], slowboat: ['cargo', 'fenders', 'bell', 'tyres'], gains: ['cassette', 'cranks', 'rearMech'], gino: ['rearMech', 'cranks', 'brakes', 'hubs'],
  heggridge: ['saddle', 'grips', 'cargo'], norskedal: ['fenders', 'cargo', 'bars'], goosepen: ['tyres', 'pump'], lapiana: ['tyres', 'grips', 'bottle'], smiddy: ['cargo', 'fenders'], esofea: ['chain', 'spokes', 'pump'], ridgeville: ['frame', 'cranks'] };
// What only they can mend: it comes to them from anybody who sells such things.
const MENDS = { frames: ['a cracked frame', 'frame', 3], wheels: ['a bent wheel', 'rims', 3], deadtrue: ['a bent wheel', 'rims', 3], clicks: ['a shifter that won’t click', 'shifters', 1], goodclicks: ['a shifter that won’t click', 'shifters', 1],
  dottie: ['brakes that howl', 'brakes', 1], birchall: ['a saddle to restitch', 'saddle', 2], whetstone: ['cranks to polish', 'cranks', 2], apiary: ['hubs that went quiet', 'hubs', 1], littletemple: ['a bell with no note', 'bell', 1],
  grumble: ['a bent frame', 'frame', 3], kitamori: ['a derailleur to take apart', 'rearMech', 1] };

const SHOPS = { store: () => STORE, disc: () => CLUB.disc, club: () => CLUB.shop };
// A place: { name, x, z, door, keeper }, or null where there is none (a parcel in an old save can be for somewhere that has gone).
export const placeOf = id => typeof id === 'number' ? WORKSHOPS[id] ?? null : SHOPS[id]?.() ?? null;
export const SPECIAL = BARE ? [] : Object.keys(SHOPS);           // Story mode gives you the hobbies in its own time
// The one of the three whose counter is here, or null.
export const specialAt = (x, z, r = 3.4) => SPECIAL.find(id => { const P = placeOf(id); return P && Math.hypot(P.x - x, P.z - z) < r; }) ?? null;
// A hidden shed you have not found isn't named before you take the parcel; the map shows where it is either way.
export const nameOf = (id, state) => { const P = placeOf(id); return !P ? 'somewhere' : P.hidden && !state.known.includes(id) ? 'a shed you haven’t found' : P.name; };
export const nameIt = q => q.what ?? 'a parcel';

const makes = {};                                                // what a maker makes, slot by slot
const made = by => makes[by] ??= Object.fromEntries(Object.keys(GOODS).map(s => [s, PARTS[s].filter(p => p.by === by && !p.base && !p.custom && !p.bling && p.id !== 'none' && kept(p))]));
const has = (shop, slot) => WORKSHOPS[shop].kind === 'maker' ? made(WORKSHOPS[shop].by)[slot] : stocks(shop, slot);
const both = (a, b, slot) => { const on = new Set(stocks(b, slot).map(p => p.id)); return on.size ? has(a, slot).filter(p => on.has(p.id)) : []; };

// Every parcel there could be from a place: [{ to, slot, what, size, why, w (how likely), from: parts to pick from }]. Worked out once for each.
const ways = new Map();
export function routes(from) {
  if (ways.has(from)) return ways.get(from);
  const out = [], put = (to, slot, [what, size], why, w, pick = []) => out.push({ to, slot, what, size, why, w, pick }), A = placeOf(from), open = i => i !== from && !(BARE && WORKSHOPS[i].late);
  const shops = [...WORKSHOPS.keys()].filter(open), special = SPECIAL.filter(id => id !== from && placeOf(id));
  if (typeof from === 'number') {
    const kind = keeps(A), maker = A.kind === 'maker', deep = maker ? Object.keys(GOODS) : DEEP[kind] ?? DEEP[A.kind] ?? [], shed = !A.kind;
    for (const to of shops) {
      const B = WORKSHOPS[to], fix = MENDS[B.kind === 'maker' ? B.by : keeps(B)] ?? MENDS[B.kind];
      if (fix && !maker && B.kind !== A.kind && has(from, fix[1]).length) put(to, fix[1], [fix[0], fix[2]], 'mend', 3);
      if (B.kind === 'frames' || B.kind === 'maker') continue;       // they buy nothing in
      const slots = Object.keys(GOODS).map(s => [s, both(from, to, s)]).filter(([, l]) => l.length), each = (list, why, w) => { for (const [s, l] of list) put(to, s, GOODS[s], why, w / list.length, l); };
      each(slots.filter(([s]) => deep.includes(s)), maker ? 'made' : 'deep', maker ? 8 : 6);
      const rest = slots.filter(([s]) => !deep.includes(s));
      if (A.kind === 'shop' && !B.kind) each(rest, 'train', 3);
      if (A.kind === 'coop' && !B.kind) each(rest, 'used', 3);
      if (shed && B.kind === 'coop') each(rest, 'bins', 2);
      if (shed && !B.kind) each(rest, 'swap', 1.5);
      if (!shed && !maker && B.kind && !['shop', 'coop'].includes(A.kind)) each(rest, 'swap', 0.5);
    }
  } else if (from === 'disc' || from === 'club') {
    const kind = from === 'disc' ? 'disc' : 'sling', all = from === 'disc' ? DISCS : SLINGS, pick = Object.keys(all).filter(id => all[id].price && (from === 'disc' || all[id].type === 'sling')).map(id => ({ id }));
    if (special.includes('store')) put('store', kind, HOBBY[kind], from, 6, pick);
    for (const to of shops) if (sellsGear(to) && !WORKSHOPS[to].late && WORKSHOPS[to].kind !== 'frames') put(to, kind, HOBBY[kind], from, 0.6);
  } else {
    for (const to of special) put(to, 'snack', HOBBY.snack, 'store', 2);
    for (const to of shops) if (!WORKSHOPS[to].late) put(to, WORKSHOPS[to].coffee ? 'coffee' : 'snack', HOBBY[WORKSHOPS[to].coffee ? 'coffee' : 'snack'], 'store', 1);
  }
  const far = o => { const B = placeOf(o.to); return Math.hypot(B.x - A.x, B.z - A.z); };
  for (const o of out) o.metres = far(o);
  ways.set(from, out);
  return out;
}

// The parcels waiting at a place: two each delivery (restock), the first for somewhere in the nearer half. A workshop's keys are what the notice board's always were, so one taken or done in an old save stays so.
const posted = new Map();
export function jobs(from, state) {
  const n = restock(state), memo = `${from}|${n}`;
  if (!posted.has(memo)) { if (posted.size > 200) posted.clear(); posted.set(memo, post(from, n)); }
  return posted.get(memo).filter(j => !state.jobsDone.includes(j.key) && !state.parcels.some(p => p.key === j.key));
}
const SEED = { store: 901, disc: 911, club: 919 };
function post(from, n) {
  const all = routes(from), roll = dice((SEED[from] ?? from) * 613 + n * 4099 + 1), out = []; if (!all.length) return out;
  const mid = [...all].sort((a, b) => a.metres - b.metres)[all.length >> 1].metres;
  for (let k = 0; k < 2; k++) {
    const list = all.filter(o => (k || o.metres <= mid) && !out.some(q => q.to === o.to)); if (!list.length) break;
    out.push(boxed(from, pick(list, roll), `${n}-${from}-${k}`, roll));
  }
  return out;
}
const pick = (list, roll) => { let at = roll() * list.reduce((t, o) => t + o.w, 0); return list.find(o => (at -= o.w) <= 0) ?? list.at(-1); };
// In No Hurry a parcel pays about what one of its own jobs does, 11 to 56 caps, or they would be worth ten times all the rest: there are 36 waiting at a time on Clearanceville (docs/no-hurry.md, "Money").
const LEVEL = HURRY ? 0.4 : 1;
function boxed(from, o, key, roll) {
  const from2 = [...o.pick], parts = []; while (from2.length && parts.length < 2) parts.push([o.slot, from2.splice(Math.floor(roll() * from2.length), 1)[0].id]);
  return { key, from, to: o.to, size: o.size, metres: o.metres, slot: o.slot, why: o.why, what: o.what, parts, pay: quest((5 + o.metres / 90) * (0.7 + 0.3 * o.size) * LEVEL) };
}
// One for a rider to carry, of no account to you (couriers.js): between places near (x, z) if there are any.
export function errand(roll, near = () => 0) {
  const places = [...WORKSHOPS.keys(), ...SPECIAL].filter(id => placeOf(id) && !(BARE && WORKSHOPS[id]?.late)).sort((a, b) => near(placeOf(a)) - near(placeOf(b))).slice(0, 5), from = places[Math.floor(roll() * places.length)];
  const list = from === undefined ? [] : routes(from).filter(o => o.metres > 120); return list.length ? boxed(from, pick(list, roll), `ride-${Math.floor(roll() * 1e9)}`, roll) : null;
}

// Whether there is room for one more: the first always goes (in the basket, on the rack, or on your back), after that what the bags hold.
export const roomFor = (state, j, room) => !state.parcels.length || state.parcels.reduce((t, q) => t + q.size, 0) + j.size <= room;
export const aboard = (state, j) => { const { metres, ...q } = j; state.parcels.push(q); return q; };

// What a place has had brought to it, and has out: state.brought[place] = [[slot, id, parcel's key]...], the newest six. Kept with the island.
const KEEP = 6;
export function arrived(state, q) { if (q.parts?.length) (state.brought ??= {})[q.to] = [...q.parts.map(([s, id]) => [s, id, q.key]), ...state.brought[q.to] ?? []].slice(0, KEEP); }
export function broughtIn(shop, state) {
  const roll = dice(shop * 71 + 9), K = KINDS[keeps(WORKSHOPS[shop])];
  return (state.brought?.[shop] ?? []).filter(([s, id]) => GOODS[s] && PARTS[s].some(p => p.id === id)).map(([slot, id, key]) => { const condition = K ? Math.round(K.condition(roll) * 100) / 100 : 0.9; return { key: `in-${key}-${slot}-${id}`, slot, id, condition, brought: true, price: charge(shop, slot, condition, undefined, id) }; })
    .filter(o => !state.bought.includes(o.key));
}
// The corner store's two hobby shelves: [[kind, id]...], only what has been brought there and you have not got.
export const hobbyShelf = state => (state.brought?.store ?? []).filter(([k, id], i, all) => (k === 'disc' ? DISCS : SLINGS)[id] && !(k === 'disc' ? state.gear.discs : state.gear.slings).includes(id) && all.findIndex(q => q[0] === k && q[1] === id) === i).map(([k, id]) => [k, id]);

// What they say as it changes hands: the box, who it is for, and one line of why.
const up = s => s[0].toUpperCase() + s.slice(1);
const GIVE = { made: ['Still warm.', 'They sold the last lot in a week.', 'I counted them twice. Count them again.'], deep: ['They keep a few. I keep the rest.', 'They asked for two. I put in three.', 'Tell them these are the good ones.'],
  train: ['Came in on the morning train.', 'Wrong shop on the label. It happens.', 'They ordered these a month ago. Look surprised.'], used: ['Cleaned, mostly.', 'Somebody loved these already.', 'They’ll say they’re worn. They are.'],
  bins: ['For the bins. Somebody will want them.', 'They’ve been in my way since spring.', 'No use to me. Somebody’s treasure.'], swap: ['They’re out. I’m drowning in them.', 'I owe them from last time.', 'They send me the ones I need back.'],
  mend: ['They’re the only ones who can.', 'I tried. Don’t tell them I tried.', 'No rush. Well. A bit of a rush.'], disc: ['They fly off the shelf there. Sorry.', 'Keep them flat.', 'For anybody who lost one today. So, everybody.'],
  club: ['For the shelf by the door.', 'Mind the elastic.', 'Cans only, tell them.'], store: ['Don’t open it. I’ll know.', 'They never leave the place. Feed them.', 'Still counts as a delivery if it’s lunch.'] };
const GOT = { mend: ['Oh dear. Leave it with me.', 'They tried to fix it, didn’t they.', 'I’ve seen worse. Not often.'], store: ['You’re a hero.', 'Lunch! I mean, stock.', 'Is there any left? There is.'],
  any: ['Just in time. I had one left.', 'Straight on the shelf with those.', 'Perfect. Somebody was asking this morning.', 'You rode all that way? Thank you.'] };
const line = (list, q) => { let h = 7; for (const c of q.key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length]; };
export const givenWords = (q, state) => `“${up(nameIt(q))}, for ${nameOf(q.to, state)}. ${line(GIVE[q.why] ?? GIVE.swap, q)}”`;
export const gotWords = q => `“${line(GOT[q.why] ?? GOT.any, q)}”`;
// A rider with one aboard, going by.
export const ridingWords = (q, n = 0) => [`${up(nameIt(q))} for ${placeOf(q.to).name}!`, 'Delivery! Can’t stop. Well, I could.', `${up(nameIt(q))}, coming through.`][n % 3];
