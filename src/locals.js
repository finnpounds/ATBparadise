// Locals and the passport (Finn, 2026-12-21: "an exploration-focused story ... a structure that sends you kind of like around
// the map ... if the people there had quests and things that ... pointed you to nice things to do in that area, or cool things that
// are hidden"; "I do like the passport idea too"). Who they are and where they send you is localbook.js; this is where they
// stand, what a lead is, and the passport. No rendering: main.js draws them and calls these.
//
// Talk to a local and they give you a lead: somewhere to reach. The next comes the moment it is done, with no riding back; after the
// third, go back to them for the stamp. The passport has a page for each island: a stamp for each of its areas, and one more, the
// island's own, for doing LOCAL_ACTS different things there (read off awards.js's state.done). Little Ringham has nobody to stamp it: its first comes
// with the rail pass, and the island's own. A full page pays, and a full book is the point of the whole game.
//
// state.areas (the map's save): { [area id]: { n: leads done, base: the count an act lead started from, seen: told of them } },
// state.backs (the map's save): the workshops whose back rooms are open. state.passport (the rider's): { [map]: { [stamp]: when } }.
//
// Where they stand is worked out on first asking, not as this loads, so it is on the finished ground (benched trails, lift pads,
// stands) and nothing that places things ever sees them. No dice.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { STATION, TABLES, COURSES, MINIGOLF, KENDAMA, RANGE } from './venues.js';
import { CAMPSITES } from './camp.js';
import { HUBS } from './hangouts.js';
import { anglers } from './fishing.js';
import { launches } from './boats.js';
import { PEOPLE } from './people.js';
import { MOTELS } from './motels.js';
import { clubGround } from './clubs.js';
import { ACT, ACTS, doneOn } from './awards.js';
import { LOCALS, START_ISLE } from './localbook.js';
import { quest } from './pay.js';
import { ISLAND_FILLS } from './islandfills.js';   // its sights are laid last, after these are first asked for
import { bestFirst } from './isles.js';

export const TALK = 4.5;             // metres from a local at which the action button talks to them
export const MEET = 130;             // metres at which you are told there is someone to meet
export const FOUND = 4, WARM = 22;   // metres at which a hidden thing is found, and at which you are told you're close
export const HINT = 34;              // metres the star for a hidden thing stands from it
export const LEAD_PAY = quest(2), STAMP_PAY = quest(10), LOCAL_ACTS = 8, LOCAL_PAY = quest(15), PAGE_PAY = quest(25), BOOK_PAY = quest(250);

const { WORKSHOPS, SIGHTS, SUMMITS, PATHS, BUILDINGS, HALF, height, blocked, surfaceAt, nearestPath } = world;
const V = p => ({ x: p[0], z: p[1] });
// Trails Clearanceville no longer has (docs/old-line.md), each where its middle was: a card for a lost part, taken before, still says "near Flannel", and the part is there.
const GONE = MAP_ID !== 'ridgegap' ? {} : { 'Beaver Fever': [-102, 456.4], 'Spine Tickler': [-436.3, -540.5], Flannel: [-573.6, 463.3], 'Pancake Day': [275.3, 63.6], 'Empty Cellar': [-106.1, -10], 'Hog Heaven': [-145.3, -522.9] };

// What a ref in localbook.js names on this map: { x, z, r? (how near counts), name, shop? }, or null.
// Where several share a name (a road's bridges), the nearest to `from`.
export function place(ref, from = { x: 0, z: 0 }) {
  const i = ref.indexOf(':'), kind = i < 0 ? ref : ref.slice(0, i), name = i < 0 ? '' : ref.slice(i + 1);
  const by = (list, key = 'name') => list.find(q => q[key] === name);
  if (kind === 'shop') { const k = WORKSHOPS.findIndex(w => w.name === name), w = WORKSHOPS[k]; return w ? { ...V(w.keeper), r: 6, name, shop: k } : null; }
  if (kind === 'sight') { const s = by(SIGHTS, 'n') ?? by(ISLAND_FILLS[MAP_ID]?.sights ?? [], 'n'); return s ? { x: s.x, z: s.z, r: s.r + 3, name } : null; }
  if (kind === 'trail') {
    const p = PATHS.filter(q => q.name === name).sort((a, b) => b.pts.length - a.pts.length)[0];
    return p ? { ...V(p.pts.slice((p.pts.length >> 2) * 2)), r: 14, name } : GONE[name] ? { ...V(GONE[name]), r: 14, name } : null;
  }
  if (kind === 'camp' || kind === 'summit' || kind === 'angler') { const q = { camp: CAMPSITES, summit: SUMMITS, angler: anglers() }[kind][+name]; return q ? { x: q.x, z: q.z, r: 12, name: q.name } : null; }
  if (kind === 'fire') { const h = by(HUBS); return h ? { x: h.x, z: h.z, r: 12, name } : null; }
  if (kind === 'canoe') { const l = by(launches()); return l ? { x: l.x, z: l.z, r: 12, name } : null; }
  if (kind === 'bothy') { const b = by(world.BOTHIES, 'n'); return b ? { x: b.x, z: b.z, r: 10, name } : null; }
  if (kind === 'bridge') { return world.BRIDGES.filter(b => b.name === name).map(b => ({ x: (b.a[0] + b.b[0]) / 2, z: (b.a[1] + b.b[1]) / 2, r: 9, name })).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z))[0] ?? null; }
  if (kind === 'course') { const c = by(COURSES); return c ? { ...V(c.holes[0].tee), r: 10, name } : null; }
  if (kind === 'at') { const [x, z, r] = name.split(',').map(Number); return { x, z, r, name: '' }; }   // a spot with no name of its own: at:x,z,r
  if (kind === 'store') return world.STORE ? { x: world.STORE.x, z: world.STORE.z, r: 10, name: world.STORE.name } : null;
  return null;
}

// ---- Where they stand ----
const dry = (x, z) => surfaceAt(x, z) !== 'water';
const RING = [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]];
// Clear, dry ground with nothing in it, r metres of room, falling no more than `fall` across it.
export function clear(x, z, r, fall) {
  if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 16) return false;
  let lo = Infinity, hi = -Infinity;
  for (const [ox, oz] of RING) {
    const px = x + ox * r / 1.4, pz = z + oz * r / 1.4;
    if (!dry(px, pz) || blocked(px, pz)) return false;
    const h = height(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  return hi - lo < fall && !BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + r + 0.8 && Math.abs(b.z - z) < b.d / 2 + r + 0.8);
}
export const edge = (x, z) => { const [d, p] = nearestPath(x, z); return d - p.half; };
// Everything on the map a local, their board or a curio must not stand on top of: [x, z, room].
let busy = null;
function crowded(x, z, r) {
  busy ??= [
    ...WORKSHOPS.map(w => [...w.keeper, 5.5]), ...SIGHTS.map(s => [s.x, s.z, 3.5]), ...PEOPLE.map(p => [p.x, p.z, 7]), ...anglers().map(a => [a.x, a.z, 7]),
    ...world.STASHES.map(s => [s.x, s.z, 5]), ...world.DROP_SPOTS.map(s => [s.x, s.z, 3]), ...HUBS.map(h => [h.x, h.z, 7]), ...CAMPSITES.map(c => [c.x, c.z, 7]),
    ...TABLES.map(t => [t.x, t.z, 6]), ...launches().map(l => [l.x, l.z, 6]), ...COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 5], [...h.basket, 4]])),
    ...world.liftsWere().flatMap(l => [l.from, l.to, l.mid].filter(Boolean).map(p => [...p, 14])), ...world.LOOP.map(h => [h.x, h.z, 9]), ...world.FAR.map(h => [h.x, h.z, 9]),
    ...world.GLIDERS.map(h => [h.x, h.z, 8]), ...(world.HELIPAD ? [[world.HELIPAD.x, world.HELIPAD.z, 12]] : []), ...world.MAILBOXES.map(m => [m.x, m.z, 3]),
    ...[world.STORE, world.POST, world.BAR, STATION, MINIGOLF, KENDAMA].filter(Boolean).map(p => [p.x, p.z, 7]), ...(RANGE ? [[...RANGE.mat, 6]] : []), ...world.BOTHIES.map(b => [b.x, b.z, 6]),
    ...world.PLATES.map(p => [p.x, p.z, 3]), ...MOTELS.map(m => [m.x, m.z, 7]), ...clubGround(),
  ].filter(b => Number.isFinite(b[0]) && Number.isFinite(b[1]));
  return busy.some(([bx, bz, br]) => Math.hypot(bx - x, bz - z) < br + r);
}
// The nearest place to (x, z), from r0 to r1 metres away, that ok(x, z) likes.
function search(x, z, r0, r1, ok) {
  for (let r = r0; r <= r1; r += 1.5) for (let a = 0, n = Math.max(6, Math.round(r * 1.6)); a < n; a++) {
    const px = Math.round((x + r * Math.sin(a / n * 6.283)) * 10) / 10, pz = Math.round((z + r * Math.cos(a / n * 6.283)) * 10) / 10;
    if (ok(px, pz)) return [px, pz];
  }
  return null;
}
const LOOKS = { shirts: [0xb4541c, 0x2f5d8a, 0x3f6b3a, 0xc9a227, 0x7a3b6b, 0x1f8a70, 0xa32626, 0xe6dcc4, 0x4a5a6a], legs: [0x33363a, 0x5a4632, 0x2b3a55, 0x4d5138, 0x6b6257],
  skin: [0xf1c9a5, 0xd9a47a, 0xa86b45, 0x8d5a3b, 0x6b4226, 0xe0b090], hair: [0x1a1a1a, 0x5b3a1e, 0x9ca3af, 0xe5e7eb, 0xc08a3e, 0x7c2d12], hats: [null, null, 0xc9a227, 0x2f5d8a, 0x7c2d12, 0xe6dcc4, 0x3f6b3a] };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ h >>> 13) >>> 0; };
export const lookOf = who => ['shirts', 'legs', 'skin', 'hair', 'hats'].map(k => LOOKS[k][hash(who + k) % LOOKS[k].length]);

const FACES_WEST = ['armchair', 'moai'];    // the way the locals say these look
let made = null;
// Everyone on this map: the area as localbook.js has it, and x, z, facing, look, board ({ x, z, facing }, beside them, where their
// collection stands), and each lead's place: spot ({ x, z, r, shop? }) and, for a hidden thing, curio ({ kind, x, z }).
export function locals() {
  if (made) return made;
  made = [];
  for (const area of LOCALS[MAP_ID] ?? []) {
    const at = place(area.at);
    if (!at) continue;
    const apart = (x, z) => made.every(o => Math.hypot(o.x - x, o.z - z) > 14);
    const faceTo = (x, z) => { const [, p, i] = nearestPath(x, z); return Math.atan2(p.pts[i] - x, p.pts[i + 1] - z); };
    // The board stands 2.4 m to the local's side, a metre back.
    const beside = (x, z, side) => { const f = faceTo(x, z), s = Math.sin(f), c = Math.cos(f); return [x + c * 2.4 * side - s * 0.9, z - s * 2.4 * side - c * 0.9]; };
    let side = 0;
    const ok = strict => (x, z) => {
      const gap = edge(x, z);
      if (gap < 1 || gap > (strict ? 14 : 40) || !clear(x, z, 1.4, strict ? 0.6 : 1.1) || crowded(x, z, 0.5) || !apart(x, z)) return false;
      side = area.show ? [1, -1].find(k => { const [bx, bz] = beside(x, z, k); return edge(bx, bz) > 0.8 && clear(bx, bz, 1.3, strict ? 0.7 : 1.2) && !crowded(bx, bz, 0); }) ?? 0 : 1;
      return !!side;
    };
    const spot = search(at.x, at.z, 5, 45, ok(true)) ?? search(at.x, at.z, 5, 80, ok(false));
    if (!spot) continue;
    const [x, z] = spot, facing = faceTo(x, z);
    const me = { ...area, x, z, y: height(x, z), facing, look: lookOf(area.who), board: null };
    if (area.show) { ok(false)(x, z); const [bx, bz] = beside(x, z, side || 1); me.board = { x: bx, z: bz, facing }; }
    made.push(me);
  }
  for (const me of made) me.leads = me.leads.map(l => {
    const at = place(l.at, me);
    if (!at) return { ...l, spot: null };
    if (!l.hide) return { ...l, spot: at };
    // A hidden thing: off every trail, 18 to 70 m from the place it is said to be near, with a tree or two about if there are any.
    const hid = woody => (x, z) => { const g = edge(x, z); return g > 9 && g < 45 && clear(x, z, 0.9, 1) && !crowded(x, z, 2) && (!woody || world.woodsAt(x, z)); };
    const c = search(at.x, at.z, 20, 60, hid(true)) ?? search(at.x, at.z, 18, 80, hid(false));
    if (!c) return { ...l, spot: null };
    // The star stands HINT metres short of it, on the side the place it is near is.
    const d = Math.hypot(at.x - c[0], at.z - c[1]), k = Math.min(1, HINT / d);
    return { ...l, curio: { kind: l.hide, x: c[0], z: c[1], y: height(...c), turn: l.face ? (f => Math.atan2(f.x - c[0], f.z - c[1]))(place(l.face)) : FACES_WEST.includes(l.hide) ? -Math.PI / 2 : hash(me.id) % 628 / 100 }, spot: { x: c[0] + (at.x - c[0]) * k, z: c[1] + (at.z - c[1]) * k, r: FOUND } };
  });
  return made;
}
export const localBy = id => locals().find(a => a.id === id) ?? null;
export const nearLocal = (x, z) => locals().find(a => Math.hypot(a.x - x, a.z - z) < TALK) ?? null;

// ---- Leads ----
const book = s => s.areas ??= {};
export const met = (s, a) => !!book(s)[a.id]?.met;
export const stamped = (s, a) => !!s.passport?.[MAP_ID]?.[a.id];
// The lead a local has you on now, or null (not met, or all three done).
export const leadOf = (s, a) => met(s, a) ? a.leads[book(s)[a.id].n] ?? null : null;
const count = (s, l) => doneOn(s, MAP_ID, l.act)?.n ?? 0;
const begin = (s, a) => { const b = book(s)[a.id], l = a.leads[b.n]; if (l?.act) b.base = count(s, l); };
// How far along an act lead is: { got, need }, as shown (feet for a boat).
const per = l => ACT[l.act]?.per ?? 1;
export function progress(s, a) {
  const l = leadOf(s, a);
  return l?.act && (l.n ?? 1) > 1 ? { got: Math.round(Math.min(l.n, Math.floor(count(s, l) - (book(s)[a.id].base ?? 0))) * per(l)), need: Math.round(l.n * per(l)) } : null;
}
// Where a local wants you now: { x, z, goal }. Not met: them. Leads done and no stamp: them again. Stamped: null.
export function want(s, a) {
  if (stamped(s, a)) return null;
  const l = leadOf(s, a), p = progress(s, a);
  if (l) return { x: l.spot?.x, z: l.spot?.z, goal: l.go + (p ? ` ${p.got}/${p.need}` : ''), lead: l };
  return { x: a.x, z: a.z, goal: met(s, a) ? `Back to ${a.who} for your stamp` : `Talk to ${a.who} of ${a.name}`, back: met(s, a) };
}
// What to do next here, nearest first: someone you're partway with before someone new. { area, ...want } or null.
export function next(s, x, z) {
  const open = locals().map(area => ({ area, ...want(s, area) })).filter(w => w.goal && w.x !== undefined);
  const d = w => Math.hypot(w.x - x, w.z - z) - (met(s, w.area) ? 1e5 : 0);
  return open.sort((a, b) => d(a) - d(b))[0] ?? null;
}

// Talking to a local: what they say, and the lead or the stamp that comes with it. { text, goal, stamp?, pay?, gift? }
export function talk(s, a) {
  const b = book(s)[a.id] ??= { n: 0 };
  if (stamped(s, a)) return { text: `Look who it is. You know your way round ${a.name} as well as I do now.`, goal: '' };
  if (!b.met) {
    b.met = 1; b.seen = 1;
    begin(s, a);
    return { text: `${s.work?.done?.length && a.known || a.hi} ${a.leads[0].say}`, goal: a.leads[0].go, first: true };
  }
  const l = leadOf(s, a);
  if (l) return { text: l.say, goal: want(s, a).goal };
  const out = stamp(s, MAP_ID, a.id, STAMP_PAY);
  return { text: a.bye, goal: `${a.name}, stamped`, ...out };
}

// Called a few times a second with where you are. Returns what happened: { kind: 'hello', area } the first time you come near someone,
// { kind: 'warm', area, lead } close to a hidden thing, { kind: 'lead', area, lead, next (or null), pay } when one is done,
// { kind: 'local', ...stamp } when the island's own stamp is earned.
export function tick(s, x, z) {
  const out = [];
  for (const a of locals()) {
    if (stamped(s, a)) continue;
    const b = book(s)[a.id];
    if (!b?.met) { if (!b?.seen && Math.hypot(a.x - x, a.z - z) < MEET) { book(s)[a.id] = { n: 0, seen: 1 }; out.push({ kind: 'hello', area: a }); } continue; }
    const l = a.leads[b.n];
    if (!l) continue;
    const at = l.curio ?? l.spot, d = at ? Math.hypot(at.x - x, at.z - z) : 0;
    if (l.curio && d < WARM && b.warm !== b.n) { b.warm = b.n; if (d >= FOUND) out.push({ kind: 'warm', area: a, lead: l }); }
    if (l.act ? count(s, l) - (b.base ?? 0) < (l.n ?? 1) - 1e-6 : at && d >= (l.curio ? FOUND : at.r)) continue;
    if (l.back && l.spot) (s.backs ??= []).includes(l.spot.shop) || s.backs.push(l.spot.shop);
    if (l.hide) (s.curios ??= []).push(a.id);
    s.caps += LEAD_PAY;
    b.n++;
    begin(s, a);
    out.push({ kind: 'lead', area: a, lead: l, next: a.leads[b.n] ?? null, pay: LEAD_PAY });
  }
  if ((LOCALS[MAP_ID] || MAP_ID === START_ISLE) && !s.passport?.[MAP_ID]?.local && actsHere(s).length >= LOCAL_ACTS) out.push({ kind: 'local', ...stamp(s, MAP_ID, 'local', LOCAL_PAY) });
  return out;
}

// ---- The passport ----
// The different things done on an island (awards.js ACTS).
export const actsHere = (s, map = MAP_ID) => ACTS.filter(a => doneOn(s, map, a.id)?.n > 0).map(a => a.id);
// Every page: [{ map, name, stamps: [{ id, name, who?, at (when, or undefined) }], got, full }], the best islands first (isles.js BEST).
// A retired map's page is only the stamps already in it, a keepsake: nothing on it is left to get.
export function pages(s) {
  const order = bestFirst(Object.keys(MAPS));
  return order.filter(m => m === START_ISLE || LOCALS[m]).map(map => {
    const has = s.passport?.[map] ?? {};
    const list = [...(map === START_ISLE ? [{ id: 'pass', name: 'Rail pass' }] : LOCALS[map].map(a => ({ id: a.id, name: a.name, who: a.who }))), { id: 'local', name: `${MAPS[map].name} local` }];
    const stamps = list.map(q => ({ ...q, at: has[q.id] })).filter(q => q.at || !MAPS[map].retired), got = stamps.filter(q => q.at).length;
    return { map, name: MAPS[map].name, stamps, got, full: got === stamps.length };
  }).filter(p => p.stamps.length);
}
export const total = s => { const p = pages(s); return { got: p.reduce((n, q) => n + q.got, 0), of: p.reduce((n, q) => n + q.stamps.length, 0), pages: p.filter(q => q.full).length, all: p.length }; };
export const stampsHere = s => locals().filter(a => stamped(s, a)).length;
// Put a stamp in. Pays, more when it fills its page, and most of all when it fills the book. { stamp, map, pay, page, book }
export function stamp(s, map, id, pay = 0) {
  const p = (s.passport ??= {})[map] ??= {};
  if (p[id]) return { stamp: null, pay: 0 };
  p[id] = Date.now();
  const all = pages(s), page = all.find(q => q.map === map), whole = all.every(q => q.full);
  const sum = pay + (page.full ? PAGE_PAY : 0) + (whole ? BOOK_PAY : 0);
  s.caps += sum;
  return { stamp: page.stamps.find(q => q.id === id)?.name, map, pay: sum, page: page.full, book: whole };
}
// The start island's stamp comes with the rail pass; a rider who has the pass from before the passport gets it too.
export function passStamp(s) { return s.pass && !s.passport?.[START_ISLE]?.pass ? stamp(s, START_ISLE, 'pass') : null; }
