// The day book (Finn, 2026-12-21: "I like a page for each day"): one page for every day you ride, like a scrapbook. While the
// day goes on, `state.page` gathers what the page needs that nothing else keeps: the line ridden on each island, the trails,
// the climbing, the photos taken, the parts brought home. When the day closes (awards.js: asleep, or two hours on the go) it
// becomes a page in `state.daybook`, with the day's sheet (things done, awards, who you hung out with) folded in. Both are in
// the rider's save, so pages are kept small: the line is thinned and written as a short string. No rendering: daypage.js draws it.
import { ACT, STEPS, DAILY } from './awards.js';
import * as US from './units.js';

export const PAGES = 60;                 // pages kept, the oldest torn out first
const STEP = 10, JUMP = 60;              // metres between points of the line; farther apart than JUMP is a jump (a train, fast travel)
const RAW = 2400, POINTS = 300;          // points kept while riding before they are thinned; points on a finished page
const UNIT = 2;                          // metres to a step of the written line

const fresh = state => ({ year: state.year, from: state.settings?.daynight ? state.clock : null, legs: {}, trails: {}, climb: 0, top: 0, photos: [], finds: [], rain: false });
const pageOf = state => (state.page ??= fresh(state));

// ---- Gathering ----
// Where you are now, called every frame the world runs: a point every STEP metres, a new piece of line after a jump.
export function mark(state, map, x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return;
  const legs = pageOf(state).legs, line = legs[map] ??= [[Math.round(x), Math.round(z)]], piece = line[line.length - 1], n = piece.length;
  const d = Math.hypot(x - piece[n - 2], z - piece[n - 1]);
  if (d < STEP) return;
  if (d > JUMP) line.push([Math.round(x), Math.round(z)]);
  else piece.push(Math.round(x), Math.round(z));
  if (line.reduce((a, p) => a + p.length, 0) > RAW * 2) legs[map] = thinTo(line, RAW / 2);
}
// A stretch ridden: metres, metres climbed, the speed (km/h) and the trail it was on.
export function rode(state, { m = 0, climb = 0, kmh = 0, trail = null, rain = false }) {
  const p = pageOf(state);
  p.climb += climb; p.top = Math.max(p.top, kmh);
  if (rain) p.rain = true;
  if (trail && (p.trails[trail] || Object.keys(p.trails).length < 60)) p.trails[trail] = (p.trails[trail] || 0) + m;
}
export function photographed(state, id, caption, map, x, z) {
  const p = pageOf(state);
  p.photos.push([id, caption, map, Math.round(x), Math.round(z)]);
  if (p.photos.length > 24) p.photos.shift();
}
// Parts brought home: read off state.got (game.js take), whose entries are new objects for each part taken in.
let seen = null;
export function gathered(state) {
  const got = state.got ?? [];
  if (seen) for (const g of got) if (!seen.has(g)) { const p = pageOf(state); if (p.finds.length < 24) p.finds.push([g.slot, g.id]); }
  if (!seen || got.some(g => !seen.has(g))) seen = new WeakSet(got);
}

// ---- The line, thinned and written ----
// Ramer, Douglas and Peucker: only the points that matter by more than tol metres. pts is flat: x, z, x, z...
export function thin(pts, tol) {
  const n = pts.length / 2;
  if (n < 3) return pts;
  const keep = new Uint8Array(n), todo = [[0, n - 1]];
  keep[0] = keep[n - 1] = 1;
  while (todo.length) {
    const [a, b] = todo.pop(), ax = pts[a * 2], az = pts[a * 2 + 1], dx = pts[b * 2] - ax, dz = pts[b * 2 + 1] - az, L = dx * dx + dz * dz;
    let far = tol, at = -1;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i * 2] - ax, pz = pts[i * 2 + 1] - az, t = L ? Math.max(0, Math.min(1, (px * dx + pz * dz) / L)) : 0, d = Math.hypot(px - t * dx, pz - t * dz);
      if (d > far) { far = d; at = i; }
    }
    if (at > 0) { keep[at] = 1; todo.push([a, at], [at, b]); }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i * 2], pts[i * 2 + 1]);
  return out;
}
// Thinned harder and harder until it is at most `most` points (pieces of one point go first).
export function thinTo(line, most) {
  let out = line;
  for (let tol = 3; tol < 400; tol *= 1.5) {
    out = line.map(p => thin(p, tol));
    if (out.reduce((a, p) => a + p.length / 2, 0) <= most) return out;
    if (tol > 20) line = line.filter(p => p.length > 2);
  }
  return out.slice(-most);
}
// Pieces apart by |; in a piece the first point as it is, then each as the step from the last, in UNITs.
export const write = line => line.filter(p => p.length > 2).map(p => {
  let x = 0, z = 0; const out = [];
  for (let i = 0; i < p.length; i += 2) { const a = Math.round(p[i] / UNIT), b = Math.round(p[i + 1] / UNIT); out.push(a - x, b - z); x = a; z = b; }
  return out.join(' ');
}).join('|');
export const read = text => (text ? text.split('|') : []).map(piece => {
  const n = piece.split(' ').map(Number), out = [];
  let x = 0, z = 0;
  for (let i = 0; i + 1 < n.length; i += 2) { x += n[i]; z += n[i + 1]; out.push(x * UNIT, z * UNIT); }
  return out;
});

// ---- The page ----
// Somewhere you stopped only because it was nice there (a rope swing, a bench with a view): a plain line on the page.
export function stopped(state, where) { const p = pageOf(state); if (!(p.stops ??= []).includes(where)) p.stops.push(where); }
// Something put right for everybody (repairs.js), and who came because of it.
export function mended(state, name) { const p = pageOf(state); (p.mended ??= []).push(name[0].toLowerCase() + name.slice(1)); }
// Someone did something they couldn't before.
export function came(state, line) { const p = pageOf(state); (p.came ??= []).push(line); }
// The day so far as a page. sheet: awards.js's day ({ k, did, got, mates, t, odo }); more: { map, month, bike, who (a rider's id to
// a name), n, all, clifford, place (where you slept) }.
export function pageNow(state, sheet, more = {}) {
  const p = pageOf(state), who = more.who ?? (id => id);
  const legs = Object.entries(p.legs).map(([map, line]) => [map, line.reduce((a, q) => a + q.length, 0), line]).filter(l => l[1] > 4).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = legs.reduce((a, l) => a + l[1], 0) || 1;
  const step = [...STEPS].reverse().find(s => sheet.got?.includes(s.id));
  return {
    k: sheet.k, date: new Date().toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' }), month: more.month ?? '', map: legs[0]?.[0] ?? more.map,
    from: p.from, to: state.settings?.daynight ? (more.to ?? state.clock) : null,
    km: Math.round(((state.odo ?? 0) - sheet.odo) / 100) / 10, climb: Math.round(p.climb), top: Math.round(p.top), mins: Math.round(sheet.t / 60),
    step: step?.id ?? null, got: (sheet.got ?? []).filter(id => DAILY.some(a => a.id === id)).concat(more.clifford && !sheet.got?.includes('clifford') ? ['clifford'] : []),
    did: Object.fromEntries(Object.entries(sheet.did ?? {}).map(([id, n]) => [id, Math.round(n)])), n: more.n ?? 0, all: more.all ?? 0,
    with: (sheet.mates ?? []).map(who).filter(Boolean).slice(0, 12), bike: more.bike ?? '', place: more.place ?? null, rain: p.rain,
    trails: Object.entries(p.trails).filter(t => t[1] > 40).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, m]) => [name, Math.round(m)]),
    finds: p.finds.slice(0, 12), stops: (p.stops ?? []).slice(0, 3), mended: p.mended ?? [], came: p.came ?? [], photos: p.photos.slice(-8),
    legs: legs.map(([map, len, line]) => [map, write(thinTo(line, Math.max(40, Math.round(POINTS * len / total))))]),
  };
}
// Worth a page: a day with a bit of riding or anything at all done in it.
export const worth = page => page.km >= 0.3 || Object.keys(page.did).length > 0 || page.photos.length > 0;
// The day is over: its page goes in the book (null for a day with nothing in it), and a clean one is started.
export function closePage(state, sheet, more) {
  const page = pageNow(state, sheet, more);
  state.page = fresh(state);
  if (!worth(page)) return null;
  state.daybook = [...(state.daybook ?? []), page].slice(-PAGES);
  return page;
}

// ---- What the page says ----
// The day's name, from what stood out in it: the first that fits, one of its few by the day's number.
const NAMES = [
  [p => p.step === 'true', ['The True Best Day Ever']],
  [p => p.step === 'best', ['Best day ever', 'Did a bit of everything']],
  [p => p.km >= 25, ['The long way round', 'All the roads there are']],
  [p => (p.did.fishing ?? 0) >= 4, ['Gone fishing', 'The fish were on']],
  [p => p.with.length >= 4, ['Everybody was out', 'The whole crew']],
  [p => (p.did.glide ?? 0) >= 1, ['Off the edge', 'A day with wings']],
  [p => (p.did.boat ?? 0) >= 1500, ['Mostly water', 'Messing about in boats']],
  [p => (p.did.trailwork ?? 0) >= 2, ['Dig day', 'Dirt under the nails']],
  [p => (p.did.birds ?? 0) >= 4, ['One for the birds']],
  [p => (p.did.discgolf ?? 0) >= 9, ['Chains all day', 'Eighteen and a cold one']],
  [p => p.finds.length >= 5, ['A good day for picking', 'Full saddlebags']],
  [p => p.climb >= 700, ['Up, and up again', 'All the hills']],
  [p => p.photos.length >= 4, ['A roll of film']],
  [p => p.with.length >= 2, ['Good company', 'Out with friends']],
  [p => p.got.includes('clifford'), ['Clear head, good legs']],
  [p => p.rain, ['Wet socks', 'Rode it anyway']],
  [p => p.km >= 12, ['A proper ride', 'Good long day out']],
  [p => (p.did.cat ?? 0) >= 2, ['Mostly cats']],
  [() => true, ['An easy one', 'Out for a spin', 'Nowhere to be', 'Just riding about']],
];
export const nameOf = page => { const names = NAMES.find(([fits]) => fits(page))[1]; return names[page.k % names.length]; };
const and = list => list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
const hhmm = h => { const m = Math.floor(h * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const PLACES = { home: 'in your own bed' };
// A few sentences for it. mapName gives an island's name, partName a part's.
export function words(page, { mapName = id => id, partName = (slot, id) => id } = {}) {
  const out = [], isles = page.legs.map(l => mapName(l[0]));
  out.push(`${US.miles(page.km * 1000)} miles round ${and(isles.length ? isles : [mapName(page.map)])}${page.from !== null && page.to !== null ? `, out at ${hhmm(page.from)}` : ''}${page.bike ? `, on the ${page.bike}` : ''}.`);
  if (page.trails.length) out.push(`Mostly ${and(page.trails.slice(0, 3).map(t => t[0]))}.`);
  if (page.with.length) out.push(`Hung out with ${and(page.with.slice(0, 5))}${page.with.length > 5 ? ' and more' : ''}.`);
  if (page.finds.length) out.push(`Brought home ${and(page.finds.slice(0, 3).map(f => partName(...f)))}${page.finds.length > 3 ? ` and ${page.finds.length - 3} more` : ''}.`);
  if (page.mended?.length) out.push(`Fixed ${and(page.mended)}.`);
  if (page.came?.length) out.push(...page.came);
  if (page.stops?.length) out.push(`Stopped at ${and(page.stops)}.`);
  if (page.rain) out.push('It rained for some of it.');
  if (page.place) out.push(`Slept ${PLACES[page.place] ?? `at ${page.place}`}.`);
  return out;
}
// The things done, as [icon, words, count].
const LABELS = { sprint: 'sprint', tricks: 'trick', discgolf: 'hole of disc golf|holes of disc golf', minigolf: 'hole of mini golf|holes of mini golf', shooting: 'can down|cans down', biathlon: 'biathlon', kendama: 'kendama catch|kendama catches', fishing: 'fish|fish',
  dominoes: 'game of dominoes|games of dominoes', hangout: 'hang', coffee: 'coffee', birds: 'bird named|birds named', photo: 'photo', find: 'find', errand: 'errand', cat: 'cat', lift: 'lift up|lifts up', glide: 'flight', trailwork: 'trail job', camp: 'camp' };
export const deeds = page => Object.entries(page.did).filter(([id, n]) => ACT[id] && n > 0).map(([id, n]) => {
  const [one, many] = (LABELS[id] ?? ACT[id].unit).split('|');
  return [ACT[id].icon, ACT[id].say?.(n) ?? `${n.toLocaleString('en')} ${n === 1 ? one : many ?? `${one}s`}`, n];
});
export const medals = page => [...(page.step ? [STEPS.find(s => s.id === page.step)].map(s => `${s.medal} ${s.name}`) : []), ...page.got.map(id => `✨ ${DAILY.find(a => a.id === id)?.name ?? id}`)];
