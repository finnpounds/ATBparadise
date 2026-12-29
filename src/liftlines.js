// The lines the lifts' cables take (Finn, 2026-12-22: the "bald knob chair makes you go straight through a mountain. So just make
// sure that the chairlift paths actually make sense"). No rendering: lifts.js draws the line and rides it.
//
// world.js's layLifts stands a tower every 40 m or so whatever the ground does between them, so a cable went through any brow it
// met and followed a gully down to its bottom and up again. fitLifts() goes over each line as an engineer would: a tower on each
// brow the cable (with a chair and a hung bike under it) would touch, and none down in a hollow that the cable can span. It runs last
// of all (main.js, check.mjs), on the finished ground, with no dice, so nothing placed moved: only towers come and go, and the
// trees whose crowns stand in the chairs' way.
import { plateauWays } from './plateaus.js';
import { TOP_WAYS } from './toproadspots.js';
import { MAP_ID } from './maps.js';
import * as world from './world.js';
import { RAIL, PLATFORM } from './railway.js';
import { COURSES } from './venues.js';

// What hangs under the cable, in metres, with room to spare: a chair's bike hangs 3.2 m down, a cabin 3.8 m, a T-bar's bar 2.3 m.
export const HANGS = { chair: 4, gondola: 4.6, tbar: 2.4 };
const LOW = { chair: 2.7, gondola: 3.9, tbar: 2.4 };   // the least of it, at the edge of a station's deck, where the cable comes down to the load line
const BEHIND = [[1.6, 2.58], [2, 2.38]];               // the bike hung behind a chair: how far back it reaches (and half a metre, for ground looked at by the metre) and how low. It is still over the deck when the chair has left it
const RAIL_HANGS = 4.1, RAIL_LOW = 3.7, RAIL_OVER = 6.7;   // a hill railway's car: its floor is 3.7 m under its "cable", on rails that may lie close to the ground, or on a trestle over a trail
const hangs = l => l.look === 'rail' ? RAIL_HANGS : HANGS[world.liftKind(l)];
const DECK = 6.5, OVER_PATH = 5.6;                     // half a deck's length; and over a trail, a rider and bike pass under a hung bike
const CLEAR = 0.02, KINK = 0.3, SPAN = 170;                          // a tower that bends the line up more than this (rise over run) stands in a hollow; the longest span left without one, but for a lift with a `span` of its own (Old Chainstay's gondola over the strait)
const STEEPEST = MAP_ID === 'fourwinds' ? 1.28 : Infinity, TALLEST = 24;             // the most a cable climbs, metre for metre, and how tall a tower may be made for it (guesses). The Big Ring's cliffs only: the other maps' lines were fitted without it

// Through a station the cable runs level this far either side of its middle, so what hangs from it comes in and goes out over the deck and
// isn't down at the ground outside (Finn, 2026-12-22, of a gondola: "the actual gondola goes down onto the trail").
const FLAT = { chair: 3.6, gondola: 4.5, tbar: 0 };
export const flat = (l, q) => q.station ? FLAT[world.liftKind(l)] / l.len : 0;
// The cable's height t (0 bottom to 1 top) of the way up a lift: straight from tower to tower, level through a station.
export function cableY(l, t) {
  const T = l.towers;
  let k = 0;
  while (k < T.length - 2 && t > T[k + 1].t) k++;
  const a = T[k], b = T[k + 1], t0 = a.t + flat(l, a), t1 = b.t - flat(l, b), u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0 || 1)));
  return (a.y + a.tall) * (1 - u) + (b.y + b.tall) * u - 0.1;
}
// The rope's whole way round, `s` metres along it: up one side, round the top station's wheel, down the other, round the
// bottom's. at(s) is { x, y, z, heading } of a point on the cable; up(t) and down(t) are the s of a place t of the way up, on that side.
export function ropeOf(l) {
  if (l.look === 'rail') return trackOf(l);
  const R = world.lookOf(l).across, T = l.towers, m0 = T[0].t * l.len, m1 = T[T.length - 1].t * l.len, run = m1 - m0, bend = Math.PI * R, total = 2 * (run + bend);
  const spot = (m, v, heading) => { const [x, z] = onLine(l, m, v); return { x, y: cableY(l, Math.max(m0, Math.min(m1, m)) / l.len), z, heading }; };
  const at = s => {
    s = ((s % total) + total) % total;
    if (s <= run) return spot(m0 + s, R, l.heading);
    s -= run;
    if (s < bend) { const a = s / R; return spot(m1 + Math.sin(a) * R, Math.cos(a) * R, l.heading - a); }
    s -= bend;
    if (s <= run) return spot(m1 - s, -R, l.heading + Math.PI);
    const a = (s - run) / R;
    return spot(m0 - Math.sin(a) * R, -Math.cos(a) * R, l.heading + Math.PI - a);
  };
  return { total, at, up: t => t * l.len - m0, down: t => run + bend + m1 - t * l.len };
}
// Getting on (Finn, 2026-12-29: "when you're riding the lifts, you just pass through chairs, have the lifts like actually cycle up and down in a way that
// makes sense"): which of the `count` things on the rope, `gap` apart, you ride, and how the rope brings it. `phase` is how far round the first of them is,
// `s0` the place on the rope they are got on at, `v0` the rope's speed. Returns { i, d (how far short of you it is), arrive (seconds till it is there), left(f): how far it still
// has to come after f seconds, clear: when what stood in your way has gone by (0: nothing did) }. While you ride, the rope goes as you do, so nothing on it ever gains on anything else.
const ROLL = 0.8;                                       // seconds the bike takes to roll to the load line
export function loading(kind, count, gap, phase, s0, v0) {
  const least = kind === 'chair' ? 1.5 : 0.3;           // a chair closer behind you than this goes by, and the next is yours; a cabin is got into from beside it, and a T-bar comes over your head
  let i = 0, d = Infinity, ahead = Infinity;
  const total = count * gap;
  for (let k = 0; k < count; k++) {
    const far = (((s0 - phase - k * gap) % total) + total) % total;
    if (far >= least && far < d) { d = far; i = k; }
    const past = far < least ? -far : total - far;       // how far past the load line it is
    if (past < ahead) ahead = past;
  }
  const hold = d < 6, slip = hold ? 0.1 * v0 : 0;        // one close behind waits for you to be there
  const arrive = hold ? ROLL + Math.max(0.9, d / 4) : Math.max(1.8, d / (kind === 'gondola' ? 11 : 5.5));
  const left = f => {
    if (f >= arrive) return 0;
    if (hold) return f < ROLL ? d - slip * ease(f / 0.4) : (d - slip) * (1 - ease((f - ROLL) / (arrive - ROLL)));
    const t = f / arrive;                               // from the rope's own speed to a stop
    return d * (1 - ease(t)) - v0 * arrive * t * (1 - t) * (1 - t);
  };
  let clear = 0;
  if (kind === 'chair' && ahead < PAST) while (clear < arrive && d - left(clear) < PAST - ahead) clear += 0.05;
  return { i, d, arrive: Math.max(arrive, clear && clear + ROLL + 0.3), left, clear };
}
const PAST = 2.2;                                       // metres past the load line a chair, and the hook behind it, are out of your way
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
// Whether something hanging from the rope at p is about to run into somebody at (x, y, z): the lift waits for them, as its crew would have it do.
export function inTheWay(l, p, x, y, z) {
  const kind = world.liftKind(l), dx = x - p.x, dz = z - p.z;
  if (kind === 'tbar' || Math.abs(dx) + Math.abs(dz) > 5 || p.y - y > world.lookOf(l).end + 0.6 || y > p.y) return false;   // a T-bar goes by over your head, and so does everything out on the line
  const sh = Math.sin(p.heading), ch = Math.cos(p.heading), on = dx * sh + dz * ch;
  return on > -0.3 && on < (kind === 'gondola' ? 2.8 : 2.3) && Math.abs(dx * ch - dz * sh) < (kind === 'gondola' ? 1.35 : 1.05);
}
// A hill railway's has no way round: a track up and a track down beside it, and a car stops at the end of its own. `high(m)`: how high, m metres up from the bottom.
function trackOf(l) {
  const R = world.lookOf(l).across, run = l.towers.at(-1).t * l.len - l.towers[0].t * l.len, m0 = l.towers[0].t * l.len, down = 1e6;
  const high = m => cableY(l, (m0 + Math.max(0, Math.min(run, m))) / l.len);
  const at = s => {
    const back = s > down / 2, m = Math.max(0, Math.min(run, back ? run - (s - down) : s)), [x, z] = onLine(l, m0 + m, back ? -R : R);
    return { x, y: high(m), z, m, way: back ? -1 : 1, heading: back ? l.heading + Math.PI : l.heading };
  };
  return { total: 2 * run, run, at, high, up: t => t * l.len - m0, down: t => down + m0 + run - t * l.len };
}
const onLine = (l, m, v = 0) => [l.from[0] + l.ux * m + l.uz * v, l.from[1] + l.uz * m - l.ux * v];
// The lowest the cable may be, metre by metre up a lift: what is under it (ground, a roof, the railway's trains and the roof of its platform) and what
// hangs from it. -Infinity over the stations' own decks.
const topWays = () => [...(TOP_WAYS[MAP_ID] ?? []).filter(w => !w.on), ...plateauWays()];
export function floorOf(l) {
  const kind = world.liftKind(l), across = world.lookOf(l).across, wide = kind === 'gondola' ? 1.3 : 0.7, out = [];
  const roofs = world.BUILDINGS.filter(b => { const [m, v] = local(l, b.x, b.z), r = Math.hypot(b.w, b.d) / 2 + across + 1; return m > -r && m < l.len + r && Math.abs(v) < r; });
  const rails = RAIL.lines.flatMap(r => r.pts.filter(p => p.kind !== 'tun').map(p => [p.x, p.z, p.y + 3.6, across + (p.s > r.len - PLATFORM ? 5.5 : 3.5)])).filter(([x, z, , r]) => { const [m, v] = local(l, x, z); return m > -5 && m < l.len + 5 && Math.abs(v) < r; });
  const roads = kind === 'tbar' ? [] : topWays().flatMap(w => w.pts.flatMap((_, i) => i % 4 ? [] : [[...w.pts.slice(i, i + 3), w.half + across + 0.5]])).filter(([x, z, , r]) => { const [m, v] = local(l, x, z); return m > -5 && m < l.len + 5 && Math.abs(v) < r; });   // the exact roads, laid after this: 25 ft over them
  for (let m = 0; m <= l.len; m++) {
    const d = Math.min(...l.stops.map(s => Math.abs(s.t * l.len - m)));
    if (d < DECK) { out.push(-Infinity); continue; }
    const hang = Math.min(hangs(l), (l.look === 'rail' ? RAIL_LOW : LOW[kind]) + (d - DECK) * 0.15);
    let y = -Infinity;                                  // (a gondola's bike rack stands out past the cabin)
    for (const v of [-across - wide, -across, 0, across, across + wide]) {
      const [x, z] = onLine(l, m, v);
      y = Math.max(y, world.height(x, z) + hang);
      if (kind === 'chair') for (const [u, low] of BEHIND) for (const s of [-1, 1]) y = Math.max(y, world.height(...onLine(l, m + s * u, v)) + low);
      for (const b of roofs) if (Math.abs(x - b.x) < b.w / 2 + 0.5 && Math.abs(z - b.z) < b.d / 2 + 0.5) y = Math.max(y, world.height(b.x, b.z) + (b.h || 5) * 1.4 + hang);
    }
    const [x, z] = onLine(l, m), [gap, path] = world.nearestPath(x, z);
    if (kind !== 'tbar' && d > 14 && path && gap < path.half + across) y = Math.max(y, world.height(x, z) + (l.look === 'rail' ? RAIL_OVER : OVER_PATH));
    for (const [a, b, top, r] of roadsTo) if (Math.hypot(a - x, b - z) < r + across + 1.5) y = Math.max(y, top + OVER_ROAD);
    for (const [a, b, top, r] of rails) if (Math.hypot(a - x, b - z) < r) y = Math.max(y, top + hang);
    if (d > 14) for (const [a, b, top, r] of roads) if (Math.hypot(a - x, b - z) < r) y = Math.max(y, top + 7.7);
    out.push(y);
  }
  // A cabin is a metre long either way of where it hangs: on a steep bank its uphill end is what comes near the ground.
  return kind === 'gondola' ? out.map((y, m) => y === -Infinity ? y : Math.max(out[m - 1] ?? y, y, out[m + 1] ?? y)) : out;
}
// A map's own exact roads (world.TOPWAYS: Crown Race's four) come later than the lifts: every point of them, as [x, z, y, how far off its middle its kerb is].
const roadsTo = world.TOPWAYS?.flatMap(w => Array.from({ length: w.pts.length / 4 }, (_, i) => [w.pts[4 * i], w.pts[4 * i + 1], w.pts[4 * i + 2], w.half + 0.6])) ?? [];
const OVER_ROAD = 7.3;
function local(l, x, z) { const dx = x - l.from[0], dz = z - l.from[1]; return [dx * l.ux + dz * l.uz, dx * l.uz - dz * l.ux]; }

let fitted = null;
// Fits every line; returns { added, gone, felled } (counts). A lift it can't fit keeps what it could do, and check.mjs says so.
export function fitLifts() {
  if (fitted) return fitted;
  fitted = { added: 0, gone: 0, felled: 0 };
  if (!world.LIFTS.length) return fitted;
  const at = o => Array.isArray(o) ? o : [o.x, o.z];
  const things = [...[world.STASHES, world.CAPS, world.PLATES, world.LITTER, world.DROP_SPOTS, world.WEEDS, world.MAILBOXES, world.DEADFALL].flat().map(o => [...at(o).slice(0, 2), 2]),
    ...world.SIGHTS.map(s => [s.x, s.z, 4]), ...world.ROCKS.map(r => [r[0], r[1], 0.4 + r[2]]), ...COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 4], [...h.basket, 4]])),
    ...world.FLOW.flatMap(f => f.loop.map(p => [...at(p).slice(0, 2), 4])), ...world.BUILDINGS.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 1.5]), ...RAIL.lines.flatMap(r => r.pts.slice(0, -1).map(p => [p.x, p.z, 3]))];
  const ways = topWays().flatMap(w => w.pts.flatMap((_, i) => i % 4 ? [] : [[w.pts[i], w.pts[i + 1], w.half + 2.4]])), paved = (x, z) => ways.some(([a, b, r]) => Math.hypot(a - x, b - z) < r); things.push(...ways);   // the exact roads, laid after this
  for (const l of world.LIFTS) {
    const kind = world.liftKind(l);
    if (kind === 'cable') continue;
    const look = world.lookOf(l), floor = floorOf(l), T = l.towers, was = new Set(T);
    const near = things.filter(([x, z, r]) => { const [m, v] = local(l, x, z); return m > -r && m < l.len + r && Math.abs(v) < r; });
    const room = m => {
      const [x, z] = onLine(l, m), [gap, path] = world.nearestPath(x, z);
      return (!path || gap - path.half > 1.5) && world.surfaceAt(x, z) !== 'water' && !near.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) && !roadsTo.some(([a, b, , r]) => Math.hypot(a - x, b - z) < r + 1.8);
    };
    for (let i = T.length - 2; i > 0; i--) if (!T[i].station && (world.surfaceAt(...onLine(l, T[i].t * l.len)) === 'water' || paved(...onLine(l, T[i].t * l.len)) || roadsTo.some(([a, b, , r]) => Math.hypot(a - T[i].x, b - T[i].z) < r + 1.8))) T.splice(i, 1);   // none out in a lake, or on one of those roads
    for (const t of T) { const [x, z] = onLine(l, t.t * l.len); if (!t.station) t.y = world.height(x, z); }
    // How far under its floor the line is at worst between towers a and b (0: clear), and where.
    const short = (a, b) => {
      const m0 = (a.t + flat(l, a)) * l.len, m1 = (b.t - flat(l, b)) * l.len, y0 = a.y + a.tall - 0.1, y1 = b.y + b.tall - 0.1;
      let worst = 0, where = 0;
      for (let m = Math.ceil(m0); m <= m1; m++) { const lack = floor[m] - (y0 + (y1 - y0) * (m - m0) / (m1 - m0)); if (lack > worst) { worst = lack; where = m; } }
      return [worst, where];
    };
    const top = q => q.y + q.tall;
    // A tower down in a hollow goes, the deepest first, once the line is clear without it.
    const dropHollows = () => {
      for (;;) {
        let most = KINK, k = -1;
        for (let i = 1; i < T.length - 1; i++) {
          const a = T[i - 1], c = T[i], b = T[i + 1];
          if (c.station || kind === 'tbar' || (b.t - a.t) * l.len > (l.span ?? SPAN)) continue;
          const bend = ((top(b) - top(c)) / (b.t - c.t) - (top(c) - top(a)) / (c.t - a.t)) / l.len;
          if (bend > most && short(a, b)[0] <= CLEAR) { most = bend; k = i; }
        }
        if (k < 0) return;
        T.splice(k, 1);
      }
    };
    // As tall as the others out on the line, lower by a station, where the cable is coming down to its deck.
    const plain = m => Math.min(look.tall, look.end + 1 + (Math.min(...l.stops.map(s => Math.abs(s.t * l.len - m))) - DECK) * 0.25);
    for (let go = 0; go < 60; go++) {
      dropHollows();
      let worst = CLEAR, where = 0, k = -1;
      for (let i = 0; i < T.length - 1; i++) { const [w, m] = short(T[i], T[i + 1]); if (w > worst) { worst = w; where = m; k = i; } }
      if (k < 0) break;
      const a = T[k], b = T[k + 1], m0 = a.t * l.len, m1 = b.t * l.len;
      const spot = Array.from({ length: 41 }, (_, i) => where + (i % 2 ? 1 : -1) * Math.ceil(i / 2)).find(m => m - m0 >= (a.station ? 8.5 : 6) && m1 - m >= (b.station ? 8.5 : 6) && room(m));
      if (spot !== undefined) {
        const [x, z] = onLine(l, spot), y = world.height(x, z);
        T.splice(k + 1, 0, { t: spot / l.len, x, z, y, tall: Math.max(floor[spot] - y + 0.5, plain(spot)) });
      } else {                                          // nowhere to stand one: the nearer tower that isn't a station's is made taller
        const c = a.station ? b : b.station || where - m0 < m1 - where ? a : b;
        if (c.station) break;
        const share = c === a ? (m1 - where) / (m1 - m0) : (where - m0) / (m1 - m0);
        c.tall += worst / Math.max(0.3, share) + 0.05;
      }
    }
    // One that others put in later made needless goes, if it stands close by one of them.
    for (let i = T.length - 2; i > 0; i--) if (!T[i].station && Math.min(T[i].t - T[i - 1].t, T[i + 1].t - T[i].t) * l.len < 15 && (T[i + 1].t - T[i - 1].t) * l.len < (l.span ?? SPAN) && short(T[i - 1], T[i + 1])[0] <= CLEAR) T.splice(i, 1);
    // And one made taller than it turned out to need comes down again.
    T.forEach((c, i) => {
      if (c.station) return;
      const least = plain(c.t * l.len);
      while (c.tall > least) { const h = c.tall; c.tall = Math.max(least, h - 0.25); if (short(T[i - 1], c)[0] > CLEAR || short(c, T[i + 1])[0] > CLEAR) { c.tall = h; break; } }
    });
    // Up a cliff the tower at its foot is made taller, so that no stretch of the cable is steeper than STEEPEST.
    for (let i = 1; i < T.length - 1; i++) if (!T[i].station) T[i].tall = Math.max(T[i].tall, Math.min(TALLEST, top(T[i + 1]) - STEEPEST * (T[i + 1].t - T[i].t) * l.len - T[i].y));
    for (const t of T) if (!was.has(t)) { world.addSolid(t.x, t.z, l.ux, l.uz, 0.25, 0.25); fitted.added++; }
    for (const t of was) if (!T.includes(t)) { world.dropSolid(t.x, t.z); fitted.gone++; }
  }
  for (const l of world.LIFTS) if (l.look === 'rail') standTrack(l);
  // Trees that reach up into the chairs, or stand where a new tower does. One with a race plate on it stays.
  const lines = world.LIFTS.filter(l => world.liftKind(l) !== 'cable').map(l => ({ l, half: world.lookOf(l).across + 0.7, hang: hangs(l) }));
  fitted.felled = world.clearTrees((x, z, t) => lines.some(({ l, half, hang }) => {
    const [m, v] = local(l, x, z);
    if (m < 0 || m > l.len || Math.abs(v) > half + 6) return false;
    const hit = Math.abs(v) < half + CROWN[t[3]] * t[2] && world.height(x, z) + TALL * t[2] > cableY(l, m / l.len) - hang || l.towers.some(q => Math.hypot(q.x - x, q.z - z) < 0.8);
    return hit && !world.PLATES.some(p => Math.hypot(p.x - x, p.z - z) < 1.5);
  }));
  return fitted;
}
// A railway's trestles: a pair of legs under each track every 4 m wherever the ground is more than half a metre under it, and none on a trail.
function standTrack(l) {
  l.bents = [];
  const half = world.lookOf(l).across;
  for (let m = DECK + 1; m < l.len - DECK - 1; m += 4) for (const v of [-half, half]) {
    const [x, z] = onLine(l, m, v), foot = Math.min(...[-0.55, 0.55].map(o => world.height(...onLine(l, m, v + o)))), [gap, path] = world.nearestPath(x, z);
    if (cableY(l, m / l.len) - 3.95 - foot < 0.5 || (path && gap < path.half + 1.2)) continue;
    l.bents.push({ m, v, foot });
    world.addSolid(x, z, l.ux, l.uz, 0.1, 0.6);
  }
}
const CROWN = [1.5, 2.5, 2.6, 1.2, 0.9], TALL = 10;    // how wide each kind of tree (world.TREES) reaches and how tall it stands, at size 1
