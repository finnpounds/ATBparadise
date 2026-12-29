// The long weekend (Finn, 2026-12-21: "Add the Sunday swap meet. More to do with people. I love all of those"): things the riders
// do together, one a day, round and round: Friday a crew dig, Saturday the bike show, Sunday the swap meet, the last two in the
// bar's yard (hangouts.js has their hubs). Also the alleycat raced against other riders, and a local's favourite trail. The rules,
// no rendering: meetups.js runs them in the game, weekendMesh.js draws the stalls and the show, check.mjs checks them.
import * as world from './world.js';
import { PARTS, PRESETS, STOCK, resolve, colourway, title, BAGS } from './catalogue.js';
import { kept } from './resting.js';
import { price } from './economy.js';
import { spares } from './garage.js';
import { dupes, lose } from './spares.js';
import { level } from './sesh.js';
import { raceSpeed, routeBetween, VENUES } from './riders.js';
import { HUBS, WOODS } from './hangouts.js';
import { JOBS, isDone } from './trailwork.js';
import { MAPS, MAP_ID } from './maps.js';
import * as US from './units.js';
import { quest } from './pay.js';
import { madeBy } from './makers.js';

const MAP_NO = Object.keys(MAPS).indexOf(MAP_ID);
function dice(seed) {
  let s = seed | 0;
  return () => {
    let t = s += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const from = (list, roll) => list[Math.floor(roll() * list.length)];

// ---- The calendar. With day and night on, a day is one event, from and to in hours. The day counts on when the clock drops back
// (midnight, or a night slept through). With it off, one comes round every EVERY seconds of riding and stays OPEN seconds.
// state.week = { n: days gone by, clock: the hour last seen, in: seconds to the next one (day and night off), said: the last one announced }.
export const EVENTS = [
  { id: 'dig', day: 'Friday', name: 'Crew dig', from: 11, to: 18 },
  { id: 'show', day: 'Saturday', name: 'Bike show', from: 11, to: 18 },
  { id: 'swap', day: 'Sunday', name: 'Swap meet', from: 10, to: 17 },
];
export const EVERY = 14 * 60, OPEN = 7 * 60;
export const week = state => state.week ??= { n: 2, clock: state.clock ?? 9, in: 180, said: -1 };   // the first day is a Sunday
export function tick(state, dt) {
  const w = week(state);
  if (state.settings?.daynight) {
    if (state.clock < w.clock - 6) w.n++;
    w.clock = state.clock;
  } else {
    w.clock = state.clock;
    if ((w.in -= dt) < -OPEN) { w.in = EVERY; w.n++; }
  }
}
// What is on now: { ...event, n, left: seconds (day and night off) or game hours }, or null.
export function onNow(state) {
  const w = week(state), e = EVENTS[w.n % EVENTS.length];
  if (state.settings?.daynight) return state.clock >= e.from && state.clock < e.to ? { ...e, n: w.n, left: e.to - state.clock } : null;
  return w.in <= 0 ? { ...e, n: w.n, left: OPEN + w.in } : null;
}
// The next few to come, for the notice board: [{ ...event, n, when }].
export function ahead(state) {
  const w = week(state), dn = state.settings?.daynight, now = EVENTS[w.n % EVENTS.length], out = [];
  for (let k = 0; out.length < EVENTS.length; k++) {
    const e = EVENTS[(w.n + k) % EVENTS.length];
    if (k === 0 && dn && state.clock >= e.to) continue;
    const on = k === 0 && (dn ? state.clock >= now.from : w.in <= 0);
    out.push({ ...e, n: w.n + k, when: on ? 'on now' : dn ? `${k === 0 ? 'today' : k === 1 ? 'tomorrow' : `in ${k} days`}, ${e.from}:00` : `in ${Math.max(1, Math.ceil((w.in + k * (EVERY + OPEN)) / 60))} min` });
  }
  return out;
}

// ---- The swap meet: SELLERS riders with a blanket each and a few parts on it. Part for part, no caps. A part is worth what the
// shops' books say for its kind and shape, more for a grail or an odd colour; a seller gives half as much again for what they're after.
export const SELLERS = 6, FAIR = 0.8, WANT = 1.5;
const GOODS = ['tyres', 'bars', 'cranks', 'saddle', 'hubs', 'rearMech', 'pedals', 'rims', 'stem', 'brakes', 'grips', 'shifters', 'cassette', 'levers', 'headset', 'light', 'frontMech', 'bell', 'rings', 'frontShifter'];
const sellable = q => q.id !== 'none' && !q.base && !q.bling && !q.custom && kept(q);
const POOL = Object.fromEntries(GOODS.map(s => [s, PARTS[s].filter(sellable)]));
const part = (slot, id) => PARTS[slot].find(p => p.id === id);
export const worth = (slot, id, c) => {
  const p = part(slot, id);
  return price(slot, c, id) * (world.GRAILS.includes(id) ? 2 : p?.base ? 1.25 : 1);
};
const WANTS = [['saddle', 'grips'], ['cranks', 'rings'], ['tyres', 'rims'], ['hubs', 'spokes'], ['brakes', 'levers'], ['bars', 'stem'], ['rearMech', 'cassette'], ['pedals', 'cranks'], ['shifters', 'frontShifter'], ['light', 'tyres']];
export const wants = (n, i) => WANTS[(n * 3 + i) % WANTS.length];   // the kinds rider i is after at meet n
// What rider i brings to meet n on this map: four parts, the first seller's the one to see (a frame, one meet in four a grail).
// Parts you don't have come up first, so there is something to swap for.
export function stall(state, n, i, first = false) {
  const roll = dice(n * 7919 + i * 271 + MAP_NO * 104729 + 3), out = [], skip = wants(n, i);
  const c = () => Math.round((0.45 + roll() * 0.5) * 100) / 100;
  if (first) {
    const id = roll() < 0.25 ? from(world.GRAILS, roll) : colourway('frame', from(PARTS.frame.filter(f => sellable(f) && !world.GRAILS.includes(f.id)), roll).id, roll() * 97);
    out.push({ slot: 'frame', id, c: c() });
  }
  for (let tries = 0; out.length < 4 && tries < 200; tries++) {
    const slot = from(GOODS, roll), id = colourway(slot, from(POOL[slot], roll).id, roll() * 97);
    if (skip.includes(slot) || out.some(o => o.slot === slot) || (tries < 60 && id in (state.owned[slot] ?? {}))) continue;
    out.push({ slot, id, c: c() });
  }
  return out.map((o, place) => ({ ...o, place }));       // place: where on the blanket
}
// This meet's book in the map's save: { n, stalls: { rider id: [parts left] }, free: a part from the free box or null, entered, swaps }.
export function meet(state, n) {
  if (state.meet?.n !== n) state.meet = { n, stalls: {}, free: undefined, swaps: 0 };
  const m = state.meet;
  if (m.free === undefined) { const roll = dice(n * 331 + MAP_NO * 17 + 9), slot = from(['grips', 'pedals', 'stem', 'chain', 'cassette', 'saddle', 'frontMech'], roll); m.free = { slot, id: from(PARTS[slot].filter(sellable), roll).id, c: Math.round((0.25 + roll() * 0.3) * 100) / 100 }; }
  return m;
}
export const stallOf = (state, n, r, first) => meet(state, n).stalls[r.id] ??= stall(state, n, r.i, first);
// What you could put on the blanket: the duplicates pile first, then spares off the bike. [{ slot, id, c, dupe }]
export const yours = state => state.free ? [] : [...dupes(state).map(([slot, id, c]) => ({ slot, id, c, dupe: true })), ...spares(state).map(([slot, id, c]) => ({ slot, id, c, dupe: false }))];
const offered = (o, w) => worth(o.slot, o.id, o.c) * (w.includes(o.slot) ? WANT : 1);
// The swaps rider r would take for `item`: single parts, duplicates first and the least that will do first; where no one part
// reaches, two or three together. [{ give: [parts], over }], at most `most`. A mate lets it go for a little less.
export function deals(state, n, r, item, most = 8) {
  const w = wants(n, r.i), need = worth(item.slot, item.id, item.c) * (FAIR - 0.05 * Math.max(0, level(state, r.id) - 1));
  const mine = yours(state).filter(o => !(o.slot === item.slot && o.id === item.id)).map(o => ({ ...o, v: offered(o, w) })).sort((a, b) => (b.dupe - a.dupe) || a.v - b.v);
  const out = mine.filter(o => o.v >= need).slice(0, most).map(o => ({ give: [o] }));
  if (out.length < 3) {                               // a few smaller things together: the best of what is left, each used in one offer
    const small = mine.filter(o => o.v < need).sort((a, b) => (b.dupe - a.dupe) || b.v - a.v);
    while (small.length && out.length < Math.min(most, 4)) {
      const give = []; let sum = 0;
      while (small.length && give.length < 3 && sum < need) { const o = small.shift(); give.push(o); sum += o.v; }
      if (sum >= need) out.push({ give }); else if (give.length < 3) break;
    }
  }
  return out;
}
// Your side of a swap handed over (main.js takes theirs in with game.js `take`). False if a part has gone since.
export function handOver(state, n, r, item, give) {
  const left = meet(state, n).stalls[r.id], k = left?.indexOf(item) ?? -1;
  if (k < 0) return false;
  for (const o of give) if (o.dupe ? !dupes(state).some(([s, id, c]) => s === o.slot && id === o.id && c === o.c) : !(o.id in state.owned[o.slot]) || state.build[o.slot] === o.id) return false;
  for (const o of give) {
    if (o.dupe) dupes(state).splice(dupes(state).findIndex(([s, id, c]) => s === o.slot && id === o.id && c === o.c), 1);
    else lose(state, o.slot, o.id);
  }
  left.splice(k, 1);
  state.meet.swaps++;
  state.swaps = (state.swaps ?? 0) + 1;
  return true;
}
export const named = o => title(part(o.slot, o.id));

// ---- The bike show: a theme a week, five riders' bikes and yours, three judges off the crowd. A judge gives up to 10: four for how
// well the bike answers the theme, the rest for how it has been kept, how far it is from the bike everyone starts on, and their own taste.
const parts = p => Object.entries(p).filter(([s, q]) => q && typeof q === 'object' && q.id && q.id !== 'none' && PARTS[s]).map(([, q]) => q);
const share = (list, ok) => list.length ? list.filter(ok).length / list.length : 0;
const clamp = v => Math.max(0, Math.min(1, v));
// A colour's name if it has one: grey, black and silver have none.
export function hue(c) {
  if (c == null) return null;
  const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b);
  if (hi - lo < 45 || hi < 60) return null;
  const h = hi === r ? ((g - b) / (hi - lo) + 6) % 6 : hi === g ? (b - r) / (hi - lo) + 2 : (r - g) / (hi - lo) + 4;
  return ['red', 'orange', 'gold', 'green', 'green', 'green', 'blue', 'blue', 'blue', 'purple', 'purple', 'red'][Math.floor(h * 2) % 12];
}
const SMALL = ['hubs', 'headset', 'adapter', 'ringBolts', 'crankCaps', 'brakes', 'levers', 'brakeHousing', 'shiftHousing', 'collar', 'skewers', 'ferrules', 'nipples', 'grips', 'pedals', 'saddle', 'rings', 'bell', 'stem'];
const bits = p => { const by = {}; for (const s of SMALL) { const h = hue(p[s]?.color); if (h) by[h] = (by[h] ?? 0) + 1; } return Math.max(0, ...Object.values(by)); };
const LEATHER = ['Brooks', 'Selle Anatomica', 'Gilles Berthoud'];
export const THEMES = [
  { id: 'nineties', name: 'Made in the nineties', want: 'A frame and parts dated 1988 to 1999, the more of them the better.',
    fit: p => { const y = parts(p).map(q => q.year).filter(Boolean); return 0.4 * (p.frame.year >= 1988 && p.frame.year <= 1999) + 0.6 * clamp(share(y, k => k >= 1986 && k <= 1999) * 1.1); } },
  { id: 'errand', name: 'Best errand bike', want: 'Something to carry things on front and back, swept bars, flat pedals, a bell.',
    fit: p => clamp(0.4 * (p.cargo.id !== 'none') + 0.2 * BAGS.some(s => s !== 'cargo' && p[s] && p[s].id !== 'none') + 0.2 * (p.bars.type === 'sweep' && p.bars.sweep >= 20) + 0.1 * !/SPD|clip-in/.test(p.pedals.name) + 0.1 * (p.bell.id !== 'none')) },
  { id: 'matchy', name: 'Matchy matchy', want: 'Small parts in one colour: hubs, headset, bolts, caps, housing, clamps, grips. Six is a full house.',
    fit: p => clamp(bits(p) / 6) },
  { id: 'oneandonly', name: 'One gear is plenty', want: 'Fixed or single speed, and nothing on it that a bike can do without.',
    fit: p => clamp(0.7 * (p.cassette.cogs.length === 1) + 0.15 * (p.frontMech.id === 'none') + 0.15 * BAGS.every(s => !p[s] || p[s].id === 'none')) },
  { id: 'drops', name: 'Drop bars in the dirt', want: 'Drop bars, with tyres wide enough to mean it (50 mm is plenty).',
    fit: p => clamp(0.6 * (p.bars.type === 'drop') + 0.4 * clamp(((p.tyres.width ?? 40) - 30) / 20)) },
  { id: 'klunker', name: 'Klunkers and cruisers', want: 'An old frame, balloon tyres, high or swept bars and a sprung or leather saddle.',
    fit: p => clamp(0.3 * clamp((1996 - (p.frame.year ?? 2010)) / 12) + 0.25 * clamp(((p.tyres.width ?? 40) - 40) / 15) + 0.25 * (p.bars.type === 'bullmoose' || (p.bars.sweep ?? 0) >= 25 || (p.bars.rise ?? 0) >= 50) + 0.2 * (p.saddle.comfort >= 8 || LEATHER.includes(madeBy(p.saddle)))) },
  { id: 'leather', name: 'Steel and leather', want: 'A steel frame, a leather saddle, silver cranks and undated classics on it.',
    fit: p => clamp(0.35 * (p.frame.metal === 'steel') + 0.35 * LEATHER.includes(madeBy(p.saddle)) + 0.15 * (p.cranks.color != null && !hue(p.cranks.color) && (p.cranks.color >> 8 & 255) > 130) + 0.15 * clamp(share(parts(p), q => !q.year) * 2)) },
  { id: 'mixtape', name: 'Parts-bin special', want: 'As many makers on one bike as you can manage. Twenty is showing off.',
    fit: p => clamp((new Set(parts(p).map(q => q.brand).filter(Boolean)).size - 8) / 12) },
];
export const theme = n => THEMES[(Math.floor(n / EVENTS.length) * 3 + 5 + MAP_NO * 3) % THEMES.length];   // the theme of the show on day n
// What a judge likes besides the theme, by their place in the roster, and what they say.
const TASTES = [
  { like: 'a steel frame', ok: p => p.frame.metal === 'steel', yes: 'Steel. Good.', no: "It'd ride nicer in steel." },
  { like: 'something to carry snacks on', ok: p => BAGS.some(s => p[s] && p[s].id !== 'none'), yes: 'Room for snacks. Full marks from me.', no: 'Where do the snacks go?' },
  { like: 'a real leather saddle', ok: p => LEATHER.includes(madeBy(p.saddle)), yes: 'That saddle is a proper one.', no: 'Needs a leather saddle.' },
  { like: 'fat tyres', ok: p => (p.tyres.width ?? 0) >= 50, yes: 'Look at those tyres.', no: 'Fatter tyres, please.' },
  { like: 'a bit of colour', ok: p => bits(p) >= 2 || hue(p.frame.color), yes: "That colour's lovely.", no: "Could do with some colour." },
  { like: 'an old frame', ok: p => (p.frame.year ?? 2020) < 1998, yes: 'They knew how to build them back then.', no: 'Bit new for my taste.' },
  { like: 'friction or thumb shifters', ok: p => ['thumb', 'friction', 'barend', 'downtube'].includes(p.shifters.type) || p.shifters.id === 'none', yes: 'Simple shifting. Yes.', no: 'Too many clicks in that shifter.' },
];
export const taste = i => TASTES[i % TASTES.length];
// One judge's mark for a build: to the half point. care: 0 to 1, how well kept. The bike you were given doesn't win by being given.
const START = resolve(STOCK);
export function judge(i, p, th, care) {
  const like = taste(i).ok(p);
  const work = clamp(Object.keys(PARTS).filter(s => p[s] && p[s].id !== START[s]?.id).length / 14);   // how far from the bike everyone starts on
  return { mark: Math.round(2 * (1 + 4 * th.fit(p) + 1.5 * clamp(care) + 1.5 * (like ? 1 : 0.35) + 2 * work)) / 2, like };
}
// Your bike's shape: the mean condition of the parts on it.
export const care = state => { const c = Object.entries(state.build).filter(([s, id]) => typeof id === 'string' && state.owned[s]?.[id] !== undefined).map(([s, id]) => state.owned[s][id]); return state.free || !c.length ? 0.8 : c.reduce((a, b) => a + b, 0) / c.length; };
// The show judged: judges [rider indices], field [riders], your build or null. [{ r | you, marks, total }] best first; a tie goes to you.
export function results(state, n, judges, field, you = true) {
  const th = theme(n), roll = dice(n * 53 + 7), row = (p, c) => { const marks = judges.map(i => judge(i, p, th, c).mark); return { marks, total: marks.reduce((a, b) => a + b, 0) }; };
  const out = field.map(r => ({ r, ...row(resolve(PRESETS[r.rig]), 0.55 + 0.4 * dice(n * 97 + r.i)()) }));
  if (you) out.push({ you: true, ...row(resolve(state.build), care(state)) });
  return out.sort((a, b) => b.total - a.total || (b.you ? 1 : 0) - (a.you ? 1 : 0));
}
export const SHOW_PAY = [12, 6, 3, 1].map(quest);             // first, second, third, and something for turning up

// ---- The crew dig: some of the riders at a job nobody has done yet, not far from town. With them it takes half the strokes and
// needs no tool of your own. Null once a map has nothing left to dig.
export const CREW = 4, DIG_PAY = quest(3);
const SPOTS = [['dig', world.DIGS], ['berm', world.BERM_SPOTS], ['rollers', world.ROLL_SPOTS], ['mud', world.MUD]];
export function digSpot(state, n) {
  const town = world.BAR ?? world.SPAWN, out = [];
  for (const [kind, list] of SPOTS) list.forEach((g, i) => { const d = Math.hypot(g.x - town.x, g.z - town.z); if (!isDone(state, kind, i) && d > 120) out.push({ kind, i, at: [g.x, g.z], trail: g.trail, d: d * (kind === 'mud' ? 2 : 1) }); });
  out.sort((a, b) => a.d - b.d);
  return out.length ? out[Math.floor(n / EVENTS.length) % Math.min(3, out.length)] : null;
}
export const crewJob = kind => ({ ...JOBS[kind], strokes: Math.ceil(JOBS[kind].strokes / 2), tool: 'mcleod', pay: JOBS[kind].pay + DIG_PAY });
// Where the crew stand round a job: clear ground 2.5 to 7 m off its middle, facing it.
export function crewStands([x, z], clear = 2.4) {
  const out = [];
  for (let k = 0; out.length < CREW && k < 80; k++) {
    const a = k * 2.399, r = clear + 0.4 + (k % 9) * 0.5, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (world.blocked(px, pz) || world.surfaceAt(px, pz) === 'water' || world.nearestPath(px, pz)[0] < 2 || out.some(([ox, oz]) => Math.hypot(ox - px, oz - pz) < 2)) continue;
    out.push([px, pz, Math.atan2(x - px, z - pz)]);
  }
  return out;
}

// ---- The alleycat against riders: three checkpoints within about 700 m of the co-op (sheds, summits, the games, fires in the woods),
// picked so the paths go fairly straight between them (the riders keep to the paths; you needn't) and the round is about 2.4 km, and
// FIELD riders after them, the quick ones the best way round and the others a worse one. Beaten by being back at the co-op first.
export const FIELD = 5, FIELD_PAY = [12, 6, 3].map(quest);
export const legs = (n, won = 0) => 3.6 + 3.6 * n + 0.25 * Math.min(6, won);   // watts a kilo for a skill of n; they try harder each time you win
const long = pts => { let d = 0; for (let k = 1; k < pts.length; k++) d += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); return d; };
// How long a way takes at `wkg`, as riders.js rides it.
export function rideTime(pts, wkg) {
  let t = 0, v = 0;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k], len = Math.max(0.5, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const want = raceSpeed(wkg, (world.height(b[0], b[1]) - world.height(a[0], a[1])) / len, a[2]);
    v = v < want ? Math.min(want, Math.sqrt(v * v + 4 * len)) : want;
    t += len / Math.max(0.5, v);
  }
  return t;
}
const orders = list => list.length < 2 ? [list] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map(o => [x, ...o]));
// The race planned: { stops: [{ name, x, z }], got: [indices], t, length, air, field: [{ r, pts, marks, wkg, time }] }, or null if the paths
// join no three places to the co-op. places: [{ name, x, z }] to pick from (meetups.js); ways(places) is riders.js's.
export const ROUND = 2400, CHECK = 14;
// What can be a checkpoint: sheds you've found, fires and campsites, summits, the games, where the sprints start.
const GAME = { disc: 'the first tee', golf: 'the mini golf', range: 'the range', kendama: 'the kendama bench' };
export const places = state => [
  ...world.WORKSHOPS.filter((w, i) => !w.kind && state.known.includes(i)), ...WOODS, ...HUBS.filter(h => h.kind === 'camp' || h.kind === 'porch'),
  ...world.SUMMITS.map(s => ({ name: `the ${US.feet(s.asl)} summit`, x: s.x, z: s.z })),
  ...Object.keys(GAME).filter(v => VENUES[v]).map(v => ({ name: GAME[v], x: VENUES[v].spots[0][0], z: VENUES[v].spots[0][1] })),
  ...world.SEGMENTS.map(s => ({ name: `the start of the ${s.name.replace(/^The /, '')}`, x: s.pts[0], z: s.pts[1] }))];
export function planField(racers, ways, places, roll = Math.random, won = 0) {
  const coop = world.WORKSHOPS[0], pool = places.filter(p => { const d = Math.hypot(p.x - coop.x, p.z - coop.z); return d > 150 && d < 700; }), at = [coop];
  while (at.length < 12 && pool.length) { const p = pool.splice(Math.floor(roll() * pool.length), 1)[0]; if (at.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 150)) at.push(p); }
  const W = ways(at.map(p => [p.x, p.z]), 40), D = W.map(row => row.map(p => p ? long(p) : Infinity));
  const air = (a, b) => Math.hypot(at[a].x - at[b].x, at[a].z - at[b].z), round = (o, f) => [...o, 0].reduce(([s, k], j) => [s + f(k, j), j], [0, 0])[0];
  const trios = [];
  for (let a = 1; a < at.length; a++) for (let b = a + 1; b < at.length; b++) for (let c = b + 1; c < at.length; c++) {
    const all = orders([a, b, c]).map(o => ({ o, d: round(o, (i, j) => D[i][j]), air: round(o, air) })).sort((p, q) => p.d - q.d);
    if (all[0].d < Infinity) trios.push({ all, cost: all[0].d / Math.min(...all.map(o => o.air)) + 4 * Math.abs(all[0].d - ROUND) / ROUND });
  }
  if (!trios.length) return null;
  const { all } = trios.sort((a, b) => a.cost - b.cost)[Math.floor(roll() * Math.min(3, trios.length))];
  return { stops: all[0].o.map(k => at[k]), got: [], t: 0, length: all[0].d, air: Math.min(...all.map(o => o.air)), field: racers.map(r => {
    const way = [0, ...all[Math.floor(roll() * (r.skill > 0.7 ? 2 : r.skill > 0.5 ? 4 : 6))].o, 0], pts = [];
    const marks = [];                               // which of pts are checkpoints, for who is where in the race
    for (let k = 1; k < way.length; k++) { pts.push(...W[way[k - 1]][way[k]].slice(k > 1 ? 1 : 0)); marks.push(pts.length - 1); }
    const wkg = legs(r.skill, won) * (0.94 + 0.12 * roll());
    return { r, pts, marks, wkg, time: rideTime(pts, wkg) };
  }) };
}

// A frame of it: a checkpoint taken gives its index, back at the co-op with all of them 'home', else null.
export function raceFrame(race, at, dt) {
  race.t += dt;
  const k = race.stops.findIndex((p, i) => !race.got.includes(i) && Math.hypot(p.x - at.x, p.z - at.z) < CHECK);
  if (k >= 0) { race.got.push(k); return k; }
  const coop = world.WORKSHOPS[0];
  return race.got.length === race.stops.length && Math.hypot(coop.x - at.x, coop.z - at.z) < CHECK ? 'home' : null;
}

// ---- A local's favourite trail: one of the four each rider likes best of the named trails, whichever is nearest (or another they like, when those are far off), ridden from its
// higher end. { name, pts: [[x, z]...] from where they are to its far end, stop: where the trail itself starts, length, away, drop } or null.
const NAMED = world.PATHS.map((p, i) => ({ p, i })).filter(({ p }) => p.name && ['dirt', 'rock', 'gravel'].includes(p.surface) && p.pts.length >= 12).map(({ p, i }) => {
  const pts = []; for (let k = 0; k < p.pts.length; k += 2) pts.push([p.pts[k], p.pts[k + 1]]);
  const drop = world.height(...pts[0]) - world.height(...pts[pts.length - 1]);
  if (drop < 0) pts.reverse();
  return { name: p.name, i, surface: p.surface, pts, len: long(pts), drop: Math.abs(drop) };
}).filter(t => t.len >= 250 && t.len <= 1400);
function likings(r) {
  const roll = dice(r.i * 911 + MAP_NO * 37 + 1), seen = new Set();
  return NAMED.map(t => ({ t, w: (r.likes[t.surface] ?? 1) * (0.5 + Math.min(1.5, t.drop / 25)) * (0.2 + 1.6 * roll()) })).sort((a, b) => b.w - a.w)
    .filter(({ t }) => !seen.has(t.name) && seen.add(t.name)).map(o => o.t);
}
export function favourite(r, x, z) {
  const near = list => list.map(t => ({ t, d: Math.hypot(t.pts[0][0] - x, t.pts[0][1] - z) })).filter(o => o.d < 1300).sort((a, b) => a.d - b.d).slice(0, 4), all = likings(r);
  for (const { t } of [...near(all.slice(0, 4)), ...near(all.slice(4))]) {   // their top four first, then whatever they like that is near
    const way = routeBetween(x, z, ...t.pts[0]);
    if (!way) continue;
    const there = [[x, z], ...way.map(p => [p[0], p[1]])], away = long(there);
    if (away > 1900) continue;
    return { name: t.name, surface: t.surface, drop: t.drop, length: t.len, away, stop: there.length, pts: [...there, ...t.pts] };
  }
  return null;
}
export const TRAIL_PAY = quest(3);
