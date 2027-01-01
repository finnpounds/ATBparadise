// Parts runs (Finn, 2026-12-22: "the shop should have just, like, generally some kind of common items. Like, if you're in town and
// you want to build a bike, and you have a bike in your stand, you should be able to pop over to the different shops and grab parts
// really quick and come back"). What the town's two shops always have, what the bike left half built in your stand still needs and
// where to get it, which parts go on it, and what each part of a bike does in plain words ("it should be accessible for someone
// just wanting to kind of play the game"). No rendering, no dice; workshop.js shows it, check.mjs checks it.
import { grumbles } from './goeson.js';
import { PARTS, BAGS, WIDE_PART, PLUS_MOST, BODY, resolve, gearing, wheelOf, mountsOf, mostOn650, slimTube, frameOn } from './catalogue.js';
import { room } from './geometry.js';
import { WORKSHOPS } from './world.js';
import { clipless } from './apparel.js';
import { charge, deptOf, NEW_FROM, WIDE_SHOPS } from './economy.js';
import { SHARED, onBike, pile } from './garage.js';
import { toFit, bare, bench, goesOn, alike, clashes, put, source, complete, waiting, builds, asideOf, asideFor, WITHOUT } from './stand.js';
import { gain, dupes } from './spares.js';
import { cut } from './loot.js';
import { wrongSize, wheelFor } from './sizes.js';

// ---- Plain words ----
export const PLAIN = {
  frame: 'The bike itself. Every other part bolts onto it, so it decides which ones fit.',
  headset: 'The bearings the fork and handlebar turn on. It has to match the frame.',
  stem: 'Holds the handlebar to the frame. Longer stretches you out, shorter sits you up and steers quicker.',
  adapter: 'Lets a threadless stem go on an old frame made for quill stems. No other bike needs one.',
  bars: 'What you hold and steer with. Swept back is upright and easy; drops are low and fast.',
  grips: 'What your hands are on. Any grips go on any bike.',
  bell: 'So people know you are there. Goes on anything.',
  fork: 'Holds the front wheel. A longer one tips the bike back, and how far it bends forward changes how quick it steers. It has to match the head tube, the wheel and the brakes.',
  brakes: 'What slows the wheels. Rim brakes squeeze the rim, disc brakes a disc in the middle; the frame takes one or the other.',
  levers: 'What you pull to brake. They go with the kind of brakes and the kind of handlebar.',
  rotors: 'The metal discs that disc brakes squeeze. Rim brakes need none.',
  hubs: 'The middle of each wheel: the axle, the bearings and the click when you coast.',
  spokes: 'The wires between hub and rim. Any spokes go in any wheel; thicker ones hold up better.',
  rims: 'The hoop the tire sits on. It has to be the wheel size of the frame.',
  tyres: 'Your grip and most of your comfort. Fat and knobbly for dirt, slimmer and smoother for road.',
  nipples: 'The little nuts on the ends of the spokes. Only for looks.',
  skewers: 'What holds the wheels in the frame. Only for looks.',
  cranks: 'The arms your pedals turn, with the front gears on them.',
  rings: 'Front gears by themselves, to change the ones on your cranks. Smaller is easier uphill.',
  pedals: 'What your feet push. Flat ones take any shoes; clip-in ones need shoes with cleats.',
  cassette: 'The stack of gears on the back wheel. The bigger its biggest, the easier the hills.',
  chain: 'Joins the cranks to the back wheel. It should have the same number of speeds as the back gears.',
  frontMech: 'Moves the chain between the front gears. With one front gear you need none.',
  rearMech: 'Moves the chain between the back gears. With one back gear you need none. The shape on its picture is on the shifters that click with it. A friction shifter, with the loop, works nearly any of them.',
  shifters: 'The right-hand shifter: it works the back gears. If it clicks, it should have as many speeds as you have cogs. The shape on its picture should be the same as on your back derailleur: it is green when it is. The loop is friction: no clicks, and it goes with nearly any derailleur and any number of cogs.',
  frontShifter: 'The left-hand shifter: it works the front derailleur. One chainring in front? You don\'t need one.',
  ringBolts: 'The bolts that hold the front gears on. Only for looks.', crankCaps: 'The covers in the middle of the cranks. Only for looks.',
  brakeHousing: 'The outer sleeves the brake cables run in. Worn ones drag.', shiftHousing: 'The outer sleeves the gear cables run in. Worn ones shift slowly.', ferrules: 'The end caps on the cables. Only for looks.',
  saddle: 'What you sit on. Any saddle goes on any bike.', collar: 'The clamp that holds the seatpost. Only for looks.',
  post: 'What the saddle stands on. A dropper goes down out of your way when you get off it, a sprung one takes the edge off the bumps.',
  fenders: 'Keep the mud and the wet off you and off your chain. They need room over the tire.', bottle: 'A drink on the way. Your legs come back sooner after a sprint.', pump: 'Pumps a flat up by the trail, tool roll or no tool roll.', trailer: 'Hauls whatever won\'t go on the bike. It follows a little late, and it doesn\'t like jumps.',
  cargo: 'Racks, baskets and bags, for carrying more.', rack: 'Carries things over the back wheel.', seatbag: 'Hangs behind the saddle.', framebag: 'Sits inside the frame.', stembag: 'A small bag by the handlebar, for snacks or a drink.',
  kickstand: 'So the bike stands up by itself.', light: 'Shows you the way at night.', headlamp: 'A light you wear, which points where you look.', tail: 'A red light behind, so others see you.',
  drivetrain: 'All the gear parts in one box, made to work together.',
};

// ---- Aisles ----
// The part of the shop each slot is sold in, and what its shelf is called there.
export const AISLES = [
  ['extras', 'Accessories', ['light', 'headlamp', 'tail', 'bell', 'bottle', 'pump', 'fenders', 'kickstand', 'cargo', 'rack', 'seatbag', 'framebag', 'stembag', 'trailer']],
  ['frame', 'Frames and forks', ['frame', 'fork']], ['wheels', 'Wheels and tires', ['tyres', 'rims', 'hubs', 'spokes', 'nipples', 'skewers']],
  ['gears', 'Gears and chain', ['drivetrain', 'cranks', 'rings', 'cassette', 'chain', 'rearMech', 'frontMech', 'shifters', 'frontShifter', 'ringBolts', 'crankCaps']],
  ['brakes', 'Brakes', ['brakes', 'levers', 'rotors', 'ferrules']], ['bars', 'Bars and stems', ['bars', 'stem', 'adapter', 'headset', 'grips']],
  ['seat', 'Saddles and pedals', ['saddle', 'post', 'pedals', 'collar']],
];
export const SHELF = { frame: 'Frames', fork: 'Forks', bars: 'Handlebars', stem: 'Stems', adapter: 'Stem adapters', headset: 'Headsets', cranks: 'Cranks', cassette: 'Back gears', chain: 'Chains', frontMech: 'Front derailleurs', rearMech: 'Rear derailleurs', shifters: 'Rear shifters', frontShifter: 'Front shifters', saddle: 'Saddles',
  light: 'Bike lights', headlamp: 'Headlamps', tail: 'Rear lights', bell: 'Bells', drivetrain: 'Whole groupsets', cargo: 'Front racks and bags', rack: 'Rear racks', kickstand: 'Kickstands', collar: 'Seatpost clamps', post: 'Seatposts', fenders: 'Fenders', bottle: 'Bottles and cages', pump: 'Frame pumps', trailer: 'Trailers' };

// ---- Common items ----
// The plain parts each town shop always has, the likeliest first: used and old at the co-op, new at the bike shop. Between them there is one
// of every part for nearly any bike. They never sell out, and you can buy one you have already.
const STAPLES = {
  coop: {
    headset: ['tange-passage', 'tange-levin', 'dia-compe-aheadset-1'], stem: ['kalloy-quill', 'kalloy-quill-1'], adapter: ['origin8-adapter-118', 'origin8-adapter-1'], bars: ['answer-hyperlite'], grips: ['grab-on-foam'],
    brakes: ['dia-compe-986', 'shimano-deore-lx-m570-v'], levers: ['dia-compe-ss5', 'shimano-lx-m570-levers'],
    hubs: ['shimano-fh-m550', 'shimano-deore-freewheel-hub'], spokes: ['plain-14g'], rims: ['mavic-m231', 'sun-rhyno-lite'], tyres: ['panaracer-smoke', 'specialized-ground-control'],
    cranks: ['shimano-stx-rc-cranks'], pedals: ['suntour-xc-ii'], cassette: ['shimano-hg-7-11-28', 'shimano-hg-8-11-30', 'suntour-7-freewheel-13-28'], chain: ['shimano-hg-chain'],
    frontMech: ['shimano-stx-rc-fd'], rearMech: ['shimano-stx-rc-rd'], shifters: ['shimano-stx-rc-shifters', 'shimano-xt-m739-shifters'], frontShifter: ['shimano-stx-rc-shifters-front'], saddle: ['wtb-sst'],
  },
  shop: {
    headset: ['cane-creek-40', 'velo-orange-grand-cru-threaded'], stem: ['velo-orange-threadless', 'salsa-guide', 'velo-orange-threadless-26', 'velo-orange-quill-31', 'nitto-dirt-drop', 'nitto-technomic', 'nitto-technomic-26', 'velo-orange-threadless-1'],
    adapter: ['velo-orange-stem-adapter', 'profile-design-adapter', 'origin8-adapter-1'],
    bars: ['velo-orange-tourist', 'surly-truck-stop', 'nitto-noodle', 'salsa-cowchipper'], grips: ['oury-black', 'newbaums-yellow'],
    brakes: ['tektro-oryx', 'tektro-926al', 'avid-bb7-mtb', 'avid-bb7-road', 'shimano-mt200'], levers: ['dia-compe-ss7', 'avid-speed-dial-7', 'tektro-rl340', 'tektro-rl520', 'shimano-mt200-levers'],
    rotors: ['shimano-sm-rt56-160', 'shimano-sm-rt64-160'], hubs: ['shimano-fh-m770', 'shimano-fh-m525', 'formula-flip-flop', 'shimano-xt-m8010-boost'], spokes: ['dt-swiss-champion'],
    rims: ['sun-cr18', 'velocity-cliffhanger', 'velocity-dyad', 'stans-arch-mk4'], tyres: ['panaracer-pasela', 'panaracer-gravelking-sk', 'schwalbe-big-apple', 'maxxis-ardent', 'wtb-ranger-plus'],
    cranks: ['single-ring-36', 'sugino-xd2', 'shimano-deore-m6000-2x-cranks'], pedals: ['mks-sylvan-touring', 'mks-lambda'],
    cassette: ['shimano-hg50-10-11-36', 'shimano-megarange-7', 'single-cog-18', 'dicta-freewheel-16', 'surly-track-cog-17'], chain: ['kmc-x10', 'kmc-x9', 'kmc-x11', 'kmc-z1'],
    frontMech: ['shimano-deore-m6025-fd'], rearMech: ['shimano-deore-m6000-rd', 'shimano-xt-m772-rd', 'surly-singleator'], shifters: ['shimano-deore-m6000-shifters', 'rivendell-silver2-thumb', 'rivendell-silver2-barend'],
    frontShifter: ['rivendell-silver2-thumb-front', 'rivendell-silver2-barend-front', 'shimano-deore-m6000-shifters-front'], saddle: ['brooks-c17', 'brooks-b17'],
    cargo: ['tumbleweed-t-rack', 'omm-elkhorn'], rack: ['tumbleweed-t-rack-rear', 'omm-elkhorn-rear'],
  },
};
const partOf = (slot, id) => PARTS[slot].find(p => p.id === id), here = (slot, id) => !WIDE_SHOPS || !WIDE_PART[slot] || WIDE_PART[slot](partOf(slot, id));
const offer = (shop, slot, id) => { const c = WORKSHOPS[shop].kind === 'coop' ? 0.75 : 1; return { key: `always-${shop}-${slot}-${id}`, always: true, slot, id, condition: c, price: charge(shop, slot, c, undefined, id), dept: deptOf(slot) }; };
const TOWN = ['coop', 'shop'].map(kind => WORKSHOPS.findIndex(w => w.kind === kind)).filter(i => i >= 0);
const common = TOWN.map(() => null);
// Nobody needs a rack to finish a bike, so in a story game (state given) those wait their turn like the rest of the shelves (loot.js).
export function staples(shop, state) {
  const k = TOWN.indexOf(shop);
  if (k < 0) return [];
  common[k] ??= Object.entries(STAPLES[WORKSHOPS[shop].kind]).flatMap(([slot, ids]) => ids.filter(id => here(slot, id)).map(id => offer(shop, slot, id)));
  return state ? common[k].filter(o => !BAGS.includes(o.slot) || cut(state, shop, o.slot, [partOf(o.slot, o.id)]).length) : common[k];
}

// ---- The bike in your stand ----
// Whether you have a copy of a part to spare for the bike on this frame: in My parts and not on the bike you ride (or a second copy),
// and not set aside for another build.
const spare = (state, s, id, frame) => { const from = source(state, s, id)?.from; return !asideFor(state, s, id, frame) && from === 'mine' && (!onBike(state).some(([t, u]) => pile(t) === pile(s) && u === id) || dupes(state).some(([t, u]) => t === pile(s) && u === id)); };
// { bike, at } for one of your builds, or null. at is the bike with the parts set aside for it counted as on, so the next one you pick goes with those.
export function runFor(state, bike = waiting(state)) {
  if (!bike) return null;
  const frame = bike.build.frame;
  let at = bench(bike);
  for (const [, s, id] of asideOf(state, frame)) if (at.off.includes(s) && spare(state, s, id, frame)) at = put(at, s, id) ?? at;
  return { bike, at };
}
// Whether a part for sale goes on it: '' or why not. A boxed groupset goes on if its parts do.
const kept = { of: '', no: new Map() };
export function misfit(at, slot, id) {
  const of = JSON.stringify([at.build, at.off]), k = slot === 'drivetrain' ? id : alike(slot, id);
  if (kept.of !== of) { kept.of = of; kept.no = new Map(); }
  if (!kept.no.has(k)) kept.no.set(k, slot === 'drivetrain' ? boxed(at, id) ? '' : 'some of its parts don\'t go on it' : clashes(at, slot, id));
  return kept.no.get(k);
}
export const boxed = (at, id) => Object.entries(partOf('drivetrain', id).parts).reduce((b, [s, q]) => b && (q === 'none' ? b : put(b, s, q)), at);

// What the gears have to say against it: the fewer the better. Gear parts not on yet are left out of it, and one lonely cog is for a bike that can take nothing else.
const GEARS = ['stem', 'cranks', 'cassette', 'chain', 'levers', ...WITHOUT];
const MISSING = { frontMech: /^No front derailleur/, frontShifter: /^No front shifter/, shifters: /^No rear shifter/, rearMech: /^No rear derailleur|^Vertical/, chain: /chain is too wide/ };
const notes = at => {
  const p = resolve({ ...at.build, ...Object.fromEntries(WITHOUT.filter(s => at.off.includes(s)).map(s => [s, 'none'])) }); const said = gearing(p).notes.filter(n => !at.off.some(s => MISSING[s]?.test(n)));
  return said.length + said.filter(n => /between cogs/.test(n)).length + (p.cassette.cogs.length > 1 ? 0 : 5);
};
// What goes badly once a part that goes on it is on ('' if nothing does): said before you buy.
export function badly(at, slot, id) {
  const next = slot === 'drivetrain' ? null : put(at, slot, id); if (!next) return '';
  const said = b => grumbles(gearing(resolve({ ...b.build, ...Object.fromEntries(WITHOUT.filter(s => b.off.includes(s)).map(s => [s, 'none'])) }))).filter(n => !b.off.some(s => MISSING[s]?.test(n)));
  const was = said(at); return said(next).find(n => !was.includes(n)) ?? '';
}
// Everything still to fit, in order, and where each comes from: [{ slot, have: id }] for a spare of yours, or [{ slot, offer, shop }] for one to buy, at
// the shop you are in where it has one that is as good. Each goes with the ones before it, so bought together they all go on. A place
// no common item suits (a fat bike's wheels, say) is met by the bike shop, which has the plainest part that does go on got in (here for you).
const planned = new Map();   // the last few answers: one for each build you have going, and each shop
export function plan(state, at, shop = -1) {
  const of = JSON.stringify([at.build, at.off, shop, state.owned, state.build, state.dupes ?? 0, state.aside ?? 0, state.sized ?? 0, (state.garage ?? []).map(b => [b.build.frame, b.parts.length, b.rode])]);
  if (planned.has(of)) return planned.get(of);
  const list = [], done = new Set();
  const town = [...TOWN].sort((a, b) => (b === shop) - (a === shop));
  for (let s; (s = toFit(at).find(q => !done.has(q)));) {
    done.add(s);
    const fits = id => goesOn(at, s, id), best = (all, id) => all.map(o => ({ o, at: put(at, s, id(o)) })).filter(q => q.at).map((q, i) => ({ ...q, n: GEARS.includes(s) ? notes(q.at) : 0, i })).sort((x, y) => x.n - y.n || x.i - y.i)[0];
    const mine = PARTS[s].filter(p => p.id !== 'none' && spare(state, s, p.id, at.build.frame) && !wrongSize(state, s, p.id, wheelFor(at.build))).sort((x, y) => (y.id === at.build[s]) - (x.id === at.build[s]) || (state.owned[s][y.id] ?? 0) - (state.owned[s][x.id] ?? 0));
    const have = best(mine, p => p.id);
    if (have) { list.push({ slot: s, have: have.o.id }); at = have.at; continue; }
    let buy = best(town.flatMap(i => staples(i).filter(o => o.slot === s).map(o => ({ ...o, shop: i }))), o => o.id);
    if (!buy) {                              // one the town shops would have on another island (Fat Tire's lean to wide wheels) comes first
      const i = TOWN.at(-1), known = [...(STAPLES.shop[s] ?? []), ...(STAPLES.coop[s] ?? [])].filter(id => !here(s, id));
      if (i !== undefined) buy = best(known.map(id => ({ ...offer(i, s, id), gotIn: true, shop: i })), o => o.id);
    }
    if (!buy) {
      const p = PARTS[s].filter(q => q.id !== 'none' && !q.base && !q.bling && !q.custom && !(s === 'pedals' && clipless(q))).sort((x, y) => (y.year == null || y.year >= NEW_FROM) - (x.year == null || x.year >= NEW_FROM)).find(q => fits(q.id)), i = TOWN.at(-1);
      if (p && i !== undefined) buy = { o: { ...offer(i, s, p.id), gotIn: true, shop: i }, at: put(at, s, p.id) };
    }
    if (!buy) { list.push({ slot: s }); continue; }
    list.push({ slot: s, offer: buy.o, shop: buy.o.shop });
    at = buy.at;
  }
  if (planned.size > 30) planned.clear();
  planned.set(of, list);
  return list;
}
// What the bike shop has got in for your builds, besides what it always has.
export const gotIn = (state, shop) => shop !== TOWN.at(-1) ? [] : builds(state).flatMap(b => plan(state, runFor(state, b).at, shop)).filter(q => q.offer?.gotIn).map(q => q.offer).filter((o, i, all) => all.findIndex(q => q.key === o.key) === i);

// Bought for one of your builds: it is yours, and the bike counts on it from now on. The small hardware it goes on with (crank
// caps, say) comes with it where you have none.
export function buyFor(state, slot, id, bike = waiting(state)) {
  const run = runFor(state, bike);
  if (!run || slot === 'frame') return false;
  let at = run.at;
  const parts = slot === 'drivetrain' ? Object.entries(partOf('drivetrain', id).parts).filter(([, q]) => q !== 'none') : [[slot, id]], frame = run.bike.build.frame, got = asideOf(state, frame).map(([, s]) => s);
  const wanted = parts.filter(([s]) => at.off.includes(s) || got.includes(s));
  for (const [s, q] of wanted) { const next = put(at, s, q); if (!next) return false; at = next; }
  if (!wanted.length) return false;
  const loose = new Set([...at.off, ...SHARED.filter(s => s !== 'headlamp')]), mine = (s, q) => !SHARED.includes(s) || q === 'none' || q in state.owned[s];
  const next = complete(at.build, loose, mine) ?? at.build;
  for (const s of SHARED) if (next[s] !== 'none' && !(next[s] in state.owned[s])) gain(state, s, next[s], 1);
  run.bike.build = next;
  state.aside = [...(state.aside ?? []).filter(([f, s]) => f !== frame || !wanted.some(([t]) => t === s)), ...wanted.map(([s, q]) => [frame, s, q])];
  return true;
}

// ---- What a frame needs ----
// (Finn, 2026-12-22: "You should be able to click into frames that you don't have the necessary components for and see which ones you
// need, like what standards the bike requires that you don't have.") Any frame, yours or not. The sizes and kinds a frame settles, by
// place, in the sizes parts are sold in; the rules themselves are why() in catalogue.js. A place that isn't here takes any part.
export function standards({ build }) {
  const f = frameOn(partOf('frame', build.frame), build), wheel = wheelOf(f, build), name = w => w === '26' || w === '20' ? `${w}"` : w, mounts = mountsOf(f, build), rear = +build.cold?.[f.id] || f.rear;
  const steerer = f.steerer === 1 ? '1"' : '1⅛"', wheels = f.wheelF ? `${name(wheel)} behind and ${name(f.wheelF)} in front` : name(wheel);
  const most = Math.floor(Math.min(room(f, wheel), (f.design && f.takes?.[wheel]) ?? Infinity, f.fatTyres ? Infinity : f.plus ? PLUS_MOST : 65));
  return {
    headset: `${steerer} ${f.threaded ? 'threaded' : 'threadless'}`,
    stem: f.threaded ? `${steerer} quill, or a threadless one on an adapter` : `${steerer} threadless`,
    brakes: { rim: 'Rim brakes', disc: 'Disc brakes', both: 'Rim or disc brakes' }[mounts],
    ...(mounts !== 'rim' && { rotors: 'With disc brakes only' }),
    hubs: `${rear} mm rear${f.metal === 'steel' ? ', or within 5 mm of it: steel gives a little' : `, no other: ${f.metal} can't be bent to fit`}${mounts === 'disc' ? '. With a rotor mount' : ''}`,
    rims: `${wheels}${mounts === 'rim' ? ', with a braking surface' : ''}`,
    tyres: `${wheels}, up to ${most} mm wide${f.wheel === '26' && wheel === '26' && !f.fatTyres ? `. Or 650b wheels, up to ${mostOn650(f)} mm` : ''}`,
    ...(f.dropout === 'vertical' && { rearMech: 'A derailleur, or a tensioner for one gear' }),
    ...(slimTube(f) && { shifters: 'On the bars, or on the down tube' }),
  };
}
// Every place on it: [{ slot, takes, have: id }] for a spare of yours that goes on, { on: { id, bike } } for one on a bike of yours, else what
// is missing: { offer, shop } if a shop in town has one, { no } why none of your spares will do. spare: whether it can be left off.
export function frameNeeds(state, frame) {
  let at = bare(state, frame);
  const takes = standards(at), on = [['the bike you ride', onBike(state)], ...(state.garage ?? []).map(b => [`the ${b.name}`, b.parts])];
  return plan(state, at).map(q => {
    const s = q.slot, out = { ...q, takes: takes[s] ?? '', spare: WITHOUT.includes(s) };
    if (s === 'cassette' && !at.off.includes('hubs')) out.takes = `For a ${[partOf('hubs', at.build.hubs).body].flat().map(b => BODY[b] ?? b).join(' or ')} hub`;
    if (!q.have) {
      for (const [bike, parts] of on) { const p = parts.find(([t, id]) => t === s && id !== 'none' && goesOn(at, s, id)); if (p) { out.on = { id: p[1], bike }; break; } }
      const mine = PARTS[s].filter(p => p.id !== 'none' && spare(state, s, p.id, frame));
      if (!out.on && mine.length) out.no = clashes(at, s, mine[0].id);
    }
    at = put(at, s, q.have ?? out.on?.id ?? q.offer?.id) ?? at;
    return out;
  });
}
