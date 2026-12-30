// The roads round Topmount (Finn, 2026-12-27: "There gotta be way more roads to skate near top mount ... all kind of artfully merge. Bridges and things like
// that. An interesting chance to experiment with a little bit more verticality"): exact paved ribbons, leant into their bends, that leave Long Spoke Road, cross
// over it and each other, and join it again. toproadspots.js says where they go (tools/toproads.py works out how high). Where one is near the land the land is
// graded to it; where it is well over the land it is a deck on piers, there only for whoever is up on it (world.js feetAt), so what is under goes on as before.
// Laid last of all with no dice (main.js, check.mjs): trees in the way go, nothing else moves. They are not among world.PATHS, so riders and races keep to the old
// ways. No drawing: toproadMesh.js.
import { TOP_WAYS } from './toproadspots.js';
import { plateauWays } from './plateaus.js';
import { MAP_ID } from './maps.js';

export const SHOULDER = 0.6, THICK = 0.55, RAIL = 0.85, PIER = 0.55;       // m: kerb outside the paint; a deck's slab; how high its rail stands; half a pier's width
const TILE = 8, HIGH = 2.2, SKIRT = 7, KEEP = 2.5, SPAN = 21, BELOW = 2.2;       // a road this far over the land is a deck; how far a bank runs out; how far off an old road its own ground is kept; between piers
const VERGE = 1.7;                                      // m: level ground past the kerb where the land stands higher: the land is drawn in 2 m squares, and a bank that began at the kerb leaned in over the road
// A road's points are 3 m apart, and its height went in a straight line from one to the next: at every point the grade changed at once, by up to 6 in 100, which at 35 mph is a knock from below
// ten times a second (Finn, 2026-12-30: "awesome in terms of steepness, but they're weirdly bumpy. smooth them out"). So it goes through them in a curve, whose slope at a point is that between its two neighbors.
export const through = (P, i, t, c) => { const b = P[i][c], d = P[i + 1][c], a = i ? P[i - 1][c] : 2 * b - d, e = i + 2 < P.length ? P[i + 2][c] : 2 * d - b; return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); };
// How high a road (its points P, the way it faces at each T) is `side` m to the right of its middle, t of the way from its point i to the next. A lane's own pieces are longer on the outside of a bend than on
// the inside, and one is not as long as the next where the bend tightens: the curve goes by how long they are there, or each lane would have a kink of its own at every point.
export function lieOf(w, i, t, side) {
  const { P, T } = w, last = P.length - 2, K = w.K?.P === P && w.K.T === T ? w.K : w.K = { P, T, l: P.map((a, k) => { const b = P[k + 1]; return b ? Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3 : 0; }), k: P.map((a, k) => { const b = P[k + 1]; if (!b) return 0; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3; return ((b[0] - a[0]) * (T[k][1] - T[k + 1][1]) + (b[1] - a[1]) * (T[k + 1][0] - T[k][0])) / l; }) };
  const long = k => Math.max(0.3, K.l[k] + side * K.k[k]), y = k => P[k][2] + P[k][3] * side, c = long(i), y0 = y(i), y1 = y(i + 1), d = (y1 - y0) / c;
  let m0 = d, m1 = d;
  if (i) { const b = long(i - 1), e = (y0 - y(i - 1)) / b; m0 = (e * c + d * b) / (b + c); }
  if (i < last) { const b = long(i + 1), e = (y(i + 2) - y1) / b; m1 = (e * c + d * b) / (b + c); }
  return y0 + t * c * (m0 + t * (3 * d - 2 * m0 - m1 + t * (m0 + m1 - 2 * d)));
}
const ease = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
export const TOP = { ways: [], piers: [], paved: [], bends: [], later: s => s, ramps: [] };   // paved: the stretches on the ground, as paths are given; ways: { n, half, P: [[x, z, y, lean]], T (the way it faces at each), S (metres along), deck, fill (0..1 how much the land comes up to it), up, open (one lane and no rails), dash (its middle line is broken), rails (a guard rail both sides all the way), skirt (how far out the land is graded to it) }; bends: Long Spoke Road's own, the same with `on`, from which of its points to which; later(s): how far along that road is now what was s metres along it before
const tiles = new Map(), key = (i, j) => i * 4096 + j, hits = Array.from({ length: 12 }, () => ({}));
let old = null;                                         // the old roads they join, by tile: [ax, az, bx, bz, half]

// What passes over (x, z) within `reach` of a road's middle: each stretch by itself, so a road that comes round over itself is there twice. Returns how many of `hits`.
function find(x, z, reach) {
  const list = tiles.get(key(Math.floor(x / TILE), Math.floor(z / TILE))); if (!list) return 0;
  let n = 0, last = null, at = -9;
  for (const [w, i] of list) {
    // How far between the two points it is, by the way the road faces at each: square off the line at a point is the same spot for the stretch before and after,
    // so there is no step where they meet, on the inside of a bend either (a step of half an inch throws a board).
    const a = w.P[i], b = w.P[i + 1], A = w.T[i], B = w.T[i + 1], back = (x - a[0]) * A[0] + (z - a[1]) * A[1], on = (b[0] - x) * B[0] + (b[1] - z) * B[1];
    if (back < 0 || on < 0 || back + on < 1e-6) continue;
    const t = back / (back + on), dx = b[0] - a[0], dz = b[1] - a[1], ex = x - through(w.P, i, t, 0), ez = z - through(w.P, i, t, 1), d = Math.hypot(ex, ez), same = last && last.w === w && i - at < 4;
    if (d > w.half + reach || same && last.d <= d) { if (same) at = i; continue; }
    const o = same ? last : hits[n < hits.length ? n++ : n - 1];
    o.w = w; o.i = i; o.t = t; o.d = d; o.side = ex * -dz + ez * dx > 0 ? 1 : -1; o.nx = d ? ex / d : 0; o.nz = d ? ez / d : 0;
    o.y = lieOf(w, i, t, o.side * Math.min(d, w.half + SHOULDER));
    last = o; at = i;
  }
  return n;
}
// Where a trail comes out of a road's cutting or down off its bank it goes on at RAMP, steeper the longer that lasts and where the hill itself is steep, till it meets the land again, in a cut or on a bank of its own, and not at a wall (Finn, 2026-12-29: "some areas of
// bad overlap where the map got steeper"). By tile: [x, z, y, half] a metre apart.
const RAMP = 0.27, next1 = (L, i, step) => L[i + step] ?? L[i], ramps = new Map();
function ramped(x, z, h) {
  const list = ramps.get(key(Math.floor(x / TILE), Math.floor(z / TILE))); if (!list) return h;
  let sum = 0, all = 0, most = 0;
  for (const [a, b, y, half] of list) { const d = Math.hypot(a - x, b - z) - half, by = 1 - ease(d / Math.max(2, Math.min(7, Math.abs(y - h) * 0.9))); if (by <= 0) continue; const share = by ** 6 / (0.3 + Math.max(0, d + half) ** 2); most = Math.max(most, by); sum += share * y; all += share; }
  return all ? h + (sum / all - h) * most : h;
}
function layRamps(world, bare) {
  const on = (x, z) => { const n = find(x, z, SHOULDER + VERGE); for (let k = 0; k < n; k++) if (hits[k].w.fill[hits[k].i] > 0.9) return hits[k].y; return n ? NaN : null; }, clear = [];      // on a road that lies on the ground: how high; near a deck: NaN
  for (const p of world.PATHS) {
    if (p.surface === 'road' || p.surface === 'gravel') continue;
    const L = [];
    for (let i = 0; i + 3 < p.pts.length; i += 2) { const [ax, az, bx, bz] = p.pts.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az))); for (let k = 0; k < n; k++) L.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    const Y = L.map(q => on(...q));
    for (const step of [1, -1]) for (let i = 0; i < L.length; i++) { const y0 = Y[i], next = Y[i + step]; if (y0 === null || Number.isNaN(y0) || next !== null) continue;
      const at = [], sign = Math.sign(bare(...next1(L, i, step)) - y0); let y = y0, was = bare(...L[i]);
      for (let k = i + step, s = 0; L[k] && Y[k] === null && s < 90; k += step) { const d = Math.hypot(L[k][0] - L[k - step][0], L[k][1] - L[k - step][1]), g = bare(...L[k]), own = sign * (g - was) / (d || 1); s += d; y += sign * d * Math.max(RAMP + 0.006 * s, Math.min(0.6, own + 0.15)); was = g; if (sign * (g - y) <= 0.3) break; at.push([...L[k], y, (p.half ?? 0.8) + 0.5]); }
      for (const q of at) { const i0 = Math.floor((q[0] - 9) / TILE), i1 = Math.floor((q[0] + 9) / TILE), j0 = Math.floor((q[1] - 9) / TILE), j1 = Math.floor((q[1] + 9) / TILE); for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) { const k = key(a, b); ramps.has(k) ? ramps.get(k).push(q) : ramps.set(k, [q]); } }
      if (at.length) { clear.push(...at.slice(1).map((q, k) => [at[k][0], at[k][1], q[0], q[1], q[3] + 1.5])); TOP.ramps.push({ trail: p.name, x: at[0][0], z: at[0][1], long: at.length }); }
    }
  }
  return clear;
}
// A road's rail is open where a trail crosses it on the level (2026-12-29: Three Cross, Back of the Hub and Skip Tooth ran into a guard rail with no way through). `gaps` holds the stretches, by which side.
export const gapped = (w, i, side) => !!w.gaps?.has(i * side || side / 2);
function layGaps(world) {
  for (const p of world.PATHS) if (p.surface !== 'road') for (let q = 0; q + 3 < p.pts.length; q += 2) {
    const [ax, az, bx, bz] = p.pts.slice(q, q + 4), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) * 2));
    for (let k = 0; k < n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
      for (let m = 0, c = find(x, z, SHOULDER + 0.4); m < c; m++) { const { w, i, d, side, y } = hits[m]; if (d < w.half - 0.3 || Math.abs(world.height(x, z, false) - y) > 0.8) continue;
        for (let j = i; j >= 0 && w.S[i] - w.S[j] < (p.half ?? 0.8) + 1.8; j--) (w.gaps ??= new Set()).add(j * side || side / 2); for (let j = i; j < w.S.length - 1 && w.S[j] - w.S[i] < (p.half ?? 0.8) + 1.2; j++) (w.gaps ??= new Set()).add(j * side || side / 2); }
    }
  }
}
// How much of an old road's own ground is left alone at (x, z): 0 on it, 1 a little way off.
function clearOf(x, z, keep = KEEP, inner = 0) {
  let m = 1; const list = old.get(key(Math.floor(x / TILE), Math.floor(z / TILE))); if (!list) return 1;
  for (const [ax, az, bx, bz, half] of list) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, ease((Math.hypot(x - ax - dx * t, z - az - dz * t) - half + inner) / (keep + inner))); if (!m) return 0; }
  return m;
}
// A road that starts or ends on one of the map's own comes in over its first 10 ft there, where the two are one plane: its end is square across, and shows by the other's edge.
const begun = (w, o) => { const s = w.S[o.i] + (w.S[o.i + 1] - w.S[o.i]) * o.t, e = w.S.at(-1) - s; return w.on0 && s < 3 ? ease(s / 3) : w.on1 && e < 3 ? ease(e / 3) : 1; };
const roads = {
  // The land at (x, z), h without any of this, graded to whatever road lies on it.
  ground(x, z, h) {
    const n = find(x, z, SHOULDER + SKIRT); if (!n) return ramps.size ? ramped(x, z, h) : h;
    let sum = 0, all = 0, most = 0, near = 9;
    for (let k = 0; k < n; k++) {
      const o = hits[k], w = o.w; let f = w.fill[o.i] + (w.fill[o.i + 1] - w.fill[o.i]) * o.t; if (h > o.y - 1.5) f = Math.max(f, ease((h - o.y + 1.5) / 1.2)); if (!f) continue;     // (rock that stands higher than a deck is cut back from it as from a road on the ground)
      const deck = w.deck[o.i] && w.deck[o.i + 1], y = o.y - (deck ? THICK + 0.05 : 0), verge = VERGE * ease((h - y) / 0.5), out = o.d - w.half - SHOULDER - verge, run = Math.max(1.5, Math.min(w.skirt, Math.abs(y - h) * 2) - verge), by = f * (out <= 0 ? 1 : 1 - ease(out / run)) * begun(w, o);
      if (by <= 0) continue; near = Math.min(near, o.d - w.half - SHOULDER);
      const mid = o.d / (w.half + SHOULDER), share = by ** 8 * Math.max(0.05, 1.05 - mid * mid) * (0.05 + 0.95 * ease(1 - out / 1.5));   // where two run together, by how near the middle of each: no crease, for a crease throws a board
      most = Math.max(most, by); sum += share * y; all += share;
    }
    const y = all ? h + (sum / all - h) * most * clearOf(x, z, near <= 0 ? 0.9 : Math.min(KEEP, 0.9 + near), 1.5 * (1 - ease(near / 1.5)) * (1 - ease((Math.abs(sum / all - h) - 0.1) / 0.4))) : h;      // on the paving itself up to the old road's edge, from 5 ft inside it (two planes that part a little make no edge) where the two are about level: the land between the two stood through it
    return ramps.size && near > 0 ? y + (ramped(x, z, y) - y) * ease(near / 1.2) : y;      // a trail's way out goes on after the road's bank, which else pulled it down as well: 88% on Back of the Hub
  },
  // Whether one of them lies on the ground there: a trail's berm does not go on across it.
  paved(x, z) { for (let k = 0, n = find(x, z, SHOULDER); k < n; k++) if (!hits[k].w.deck[hits[k].i]) return true; return false; },
  // The deck there under feet at height `feet` (or whichever is nearest under them), or null. Nobody well below one has it, nor anybody who is somewhere else.
  deck(x, z, feet, fx, fz) {
    if (feet === null || fx !== null && Math.abs(x - fx) + Math.abs(z - fz) > 24) return null;
    let y = null, sum = 0, all = 0; const n = find(x, z, SHOULDER), on = o => (o.w.deck[o.i] || o.w.deck[o.i + 1]) && feet > o.y - BELOW;
    for (let k = 0; k < n; k++) { const o = hits[k]; if (on(o) && (y === null || o.y > y)) y = o.y; }
    if (y === null || n < 2) return y;
    for (let k = 0; k < n; k++) { const o = hits[k], mid = o.d / (o.w.half + SHOULDER), by = Math.max(0.001, 1 - mid * mid); if ((on(o) || !o.w.deck[o.i]) && Math.abs(y - o.y) < 0.5) { sum += by * o.y; all += by; } }      // where one leaves another, by how near the middle of each, as on the ground: one that is on the ground there with them, or there was an inch down at the deck's edge
    return sum / all;
  },
  // Up on a deck, its rail (none where another road leaves it); down under one, its piers: [nx, nz, how deep], as world.js `blocked` gives it.
  wall(x, z, y, body) {
    const n = find(x, z, SHOULDER + 0.5);
    for (let k = 0; k < n; k++) {
      const o = hits[k], w = o.w; if (gapped(w, o.i, o.side)) continue; if (!w.rails && (!w.deck[o.i] || !w.deck[o.i + 1]) || w.rails && !railed(w, o.i)) continue;
      const deep = o.d + body - w.half - SHOULDER + 0.12;
      if (deep > 0 && deep < body + 0.6 && y > o.y - 0.6 && y < o.y + RAIL && !hits.some((q, m) => m < n && q.w !== w && q.d < q.w.half + SHOULDER && Math.abs(q.y - o.y) < 0.8)) return [-o.nx, -o.nz, deep];
    }
    for (const p of TOP.piers) {
      const dx = x - p.x, dz = z - p.z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5 || y > p.y - THICK - 1) continue;
      const u = dx * p.ux + dz * p.uz, v = dx * p.uz - dz * p.ux, pu = PIER * 0.8 + body - Math.abs(u), pv = p.wide + body - Math.abs(v);
      if (pu > 0 && pv > 0) return pu < pv ? [p.ux * Math.sign(u || 1), p.uz * Math.sign(u || 1), pu] : [p.uz * Math.sign(v || 1), -p.ux * Math.sign(v || 1), pv];
    }
    return null;
  },
  // How far the land's own squares, `cell` metres wide, are drawn under the paving.
  sunk(x, z, cell) { const n = find(x, z, 0); for (let k = 0; k < n; k++) { const o = hits[k]; if (o.w.fill[o.i] > 0.5 && !o.w.deck[o.i] && o.d < o.w.half + SHOULDER - cell * 1.05) return 0.12 + cell * 0.04; } return 0; },
  // The road a spot is on, for its name on the screen: '' for none.
  name(x, z) { const n = find(x, z, 2); return n ? hits[0].w.n : ''; },
};

// A road with a guard rail all the way down (plateaus.js) has none for its first and last few metres, where it meets another.
export const railed = (w, i) => w.S[i] > 9 && w.S[i] < w.S.at(-1) - 9;

// Two ways of High Flange's own bent round what stood in them (2026-12-29): The Rim ran through the Town Gondola's hall and into a post, and goes by its front, over the end of Station Road; Cross Thread ended under the side of
// the East Shoulder Launch's ramp, and goes round its foot and on to Radial. [which, from which of its points, how far to clear, the points]: as many as there were.
export const BENT = MAP_ID !== 'highflange' ? [] : [
  ['The Rim', 185, 2.3, [-10.1, -183.7, -7.8, -181.1, -5.5, -178.5, -3.1, -175.9, -0.5, -173.6, 2.5, -171.7, 5.7, -170.4, 9.1, -170, 12.6, -170.4, 15.8, -171.7, 18.8, -173.6, 21.7, -175.5]],
  ['Cross Thread', 0, 1.25, [356.1, -435.7, 355.3, -430.8, 353, -426.5, 348.9, -423.8, 344, -423.6, 339.4, -425.4, 334.8, -427.3, 330, -428.1, 325, -428]],
];

// And the short waves in what is stored, half an inch high and 20 to 60 ft long, are taken out: each point a mean of those by it, weighed, over some 40 ft. A steady grade stays what it is to the letter.
// Where it goes, too, is stored to 4 in, and that was enough to turn the way it faces by 2 degrees from point to point: on a steep road the outer lanes went up and down with it.
// What a mean takes off a crest or a bend is put back (twice the mean, less the mean of the mean), so neither the grades nor the line of the road change.
const mean = (v, n) => { for (let q = 0; q < n; q++) v = v.map((y, i) => i && i < v.length - 1 ? (v[i - 1] + 2 * y + v[i + 1]) / 4 : y); return v; };
function planed(P) {
  [8, 8, 12, 12].forEach((n, c) => { const once = mean(P.map(p => p[c]), n), twice = mean(once, n); P.forEach((p, i) => { p[c] = 2 * once[i] - twice[i]; }); });
  return P;
}

// Where one road leaves another or runs into it, it lies in that one's own plane for as long as the two are side by side, and eases to its own height from there: they were up to 6 in apart, and the
// land got from the one to the other in 5 ft. `by`: the roads there before it, each { P, half, T }. Not where the two part by more than JOIN (one goes down over an edge the other stays on).
const JOIN = 0.45, LAST = 14, PAST = 9;
const planeOf = (o, x, z) => {      // the nearest stretch of road o: how far its middle is, how high its plane is at (x, z), and how that rises along x and z. Its last piece goes on PAST m over its end
  let m = 1e9, k = 0; o.P.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) { m = d; k = i; } });
  for (const i of [k, k - 1]) {
    const a = o.P[i], b = o.P[i + 1]; if (!a || !b) continue;
    const A = o.T[i], B = o.T[i + 1], back = (x - a[0]) * A[0] + (z - a[1]) * A[1], on = (b[0] - x) * B[0] + (b[1] - z) * B[1]; if (back < (i ? -1e-9 : -PAST) || on < (i < o.P.length - 2 ? -1e-9 : -PAST) || back + on < 1e-6) continue;
    const t = back / (back + on), q = Math.max(0, Math.min(1, t)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, over = (t - q) * l, side = (x - through(o.P, i, q, 0) - over * ux) * -uz + (z - through(o.P, i, q, 1) - over * uz) * ux;
    const t0 = Math.max(0, q - 0.05), t1 = Math.min(1, q + 0.05), g = (lieOf(o, i, t1, side) - lieOf(o, i, t0, side)) / (t1 - t0) / l, lean = lieOf(o, i, q, side + 0.5) - lieOf(o, i, q, side - 0.5);
    return { d: Math.abs(side), y: lieOf(o, i, q, side) + g * over, gx: g * ux - lean * uz, gz: g * uz + lean * ux };
  }
  return null;
};
function joined(w, by, bare) {
  const { P, T, half } = w, n = P.length;
  for (const order of [i => i, i => n - 1 - i]) {
    const first = P[order(0)], o = by.find(o => { const q = planeOf(o, first[0], first[1]); return q && q.d < o.half + 1 && Math.abs(q.y - first[2]) < 1; });
    let k = 0, dy = 0, dl = 0, goes = [0, 0];      // goes: how fast what it is lifted by was growing where the two part, which dies away over a few steps, or there is a corner in the grade there
    if (!o) for (let y = null, up = 0; k < n; k++) {      // onto a road of the map's own: its ground, and on as it goes till it is clear of its edge (Crown Race's fell 18 in at the rim of the ring)
      const p = P[order(k)], c = clearOf(p[0], p[1]); if (c >= 1) break;
      const to = c && k ? y + up : bare(p[0], p[1]); if (Math.abs(to - p[2]) > 1.3) break;
      if (y !== null) up = to - y; if (k) goes = [to - p[2] - dy, 0]; y = to; dy = to - p[2]; p[2] = to;
    }
    else for (; k < n; k++) { const p = P[order(k)], f = T[order(k)], q = planeOf(o, p[0], p[1]); if (!q || q.d > o.half + half + SHOULDER || Math.abs(q.y - p[2]) > JOIN) break; const y1 = q.y - p[2], l1 = q.gx * -f[1] + q.gz * f[0] - p[3]; if (k) goes = [y1 - dy, l1 - dl]; dy = y1; dl = l1; p[2] += dy; p[3] += dl; }
    if (globalThis.JOINLOG) if (!o) k && console.log(w.n, 'on old', order(0), 'held', k, dy.toFixed(2)); else o && console.log(w.n, '<', o.n, 'end', order(0), 'held', k, 'dy', dy.toFixed(3), 'dlean', dl.toFixed(3), (() => { const p = P[order(k)], q = p && planeOf(o, p[0], p[1]); return q ? `next d ${q.d.toFixed(1)} off ${(q.y - p[2]).toFixed(2)}` : ''; })());
    for (let i = k; k && i < Math.min(n, k + LAST); i++) { const p = P[order(i)], r = i - k + 1, by = 1 - ease(r / LAST), on = r < 6 ? r * (1 - r / 6) ** 2 : 0; p[2] += dy * by + on * goes[0]; p[3] += dl * by + on * goes[1]; }
  }
}

export function layTopRoads(world) {
  const list = TOP_WAYS[MAP_ID] ? [...TOP_WAYS[MAP_ID], ...plateauWays()] : world.TOPWAYS; if (!list || TOP.ways.length) return TOP;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false);
  // Long Spoke Road's own bends: the road goes there, point for point. It is one of the island's exact shapes (parks.js), which grades the land to it and draws it, so all that is done here is to move it.
  const long = world.PATHS.find(p => p.name === 'Long Spoke Road'), oldAt = long ? metres(long.pts) : [0, 1];
  const paved = TOP.paved, clear = [];
  for (const { n, half, pts, on } of list) if (on) {
    const way = world.PARKS.ways.find(w => w.n === n), P = evenly(pts, on[1] - on[0]).map((q, i, all) => { const was = way.P[on[0] + i], k = Math.min(1, i / 5, (all.length - 1 - i) / 5); return [q[0], q[1], q[2], was[3] + (q[3] - was[3]) * k]; });
    world.PARKS.move(way, on[0], P); world.moveRoad(long, on[0], P.flatMap(q => [q[0], q[1]]));
    P.forEach((a, i) => { const b = P[i + 1]; if (b) clear.push([a[0], a[1], b[0], b[1], half + 3]); });
    TOP.bends.push({ n, half, on, P, S: along(P), T: facing(P), up: P.map(() => 0), deck: P.map(() => false), fill: P.map(() => 1) });
  }
  for (const [n, from, half, pts] of BENT) { const p = world.PATHS.find(p => p.name === n && Math.hypot(p.pts[2 * from] - pts[0], p.pts[2 * from + 1] - pts[1]) < 11); if (p) { world.moveRoad(p, from, pts); for (let i = 0; i + 3 < pts.length; i += 2) clear.push([...pts.slice(i, i + 4), half + 1]); } }
  const newAt = long ? metres(long.pts) : oldAt; TOP.later = s => { let i = 1; while (i < oldAt.length - 1 && oldAt[i] < s) i++; return newAt[i - 1] + (newAt[i] - newAt[i - 1]) * Math.min(1, (s - oldAt[i - 1]) / (oldAt[i] - oldAt[i - 1])); };
  old = new Map();
  for (const p of world.PATHS) if (p.surface === 'road' || p.surface === 'gravel') for (let i = 0; i + 3 < p.pts.length; i += 2) spread(old, p.pts[i], p.pts[i + 1], p.pts[i + 2], p.pts[i + 3], p.half + KEEP + 1, [p.pts[i], p.pts[i + 1], p.pts[i + 2], p.pts[i + 3], p.half]);
  const main = long && world.PARKS.ways.find(w => w.n === long.name), before = [];
  if (main) { main.curve = (i, t, x, z) => { const ex = x - through(main.P, i, t, 0), ez = z - through(main.P, i, t, 1), a = main.P[i], b = main.P[i + 1], d = Math.hypot(ex, ez), side = ex * -(b[1] - a[1]) + ez * (b[0] - a[0]) > 0 ? 1 : -1; return [lieOf(main, i, t, side * Math.min(d, main.half + 0.8)), d]; }; planed(main.P); main.T = facing(main.P); before.push(main); }
  const made = new Map(list.filter(r => !r.on).map(r => { const P = []; for (let i = 0; i < r.pts.length; i += 4) P.push(r.pts.slice(i, i + 4)); const w = { n: r.n, half: r.half, P: planed(P) }; w.T = facing(P); joined(w, before, bare); before.push(w); return [r, w]; }));
  for (const r of list) if (!r.on) {
    const { n, half, pts, high = HIGH, bare: open, dash, rails, skirt = SKIRT, shore } = r;
    let P = []; for (let i = 0; i < pts.length; i += 4) P.push(pts.slice(i, i + 4));      // (what is a deck, and which trees are in the way, by the heights as stored)
    const S = along(P), up = P.map(([x, z, y]) => y - bare(x, z)), F = facing(P), deck = up.map((u, i) => u > high || !!shore && [-1, 1].some(k => world.waterAt(P[i][0] - F[i][1] * k * (half + 0.6), P[i][1] + F[i][0] * k * (half + 0.6)) >= 0));   // shore: along the edge of a lake it stands on piers too, or its outer wheel track would be water
    for (let i = 0; i < deck.length;) { let j = i; while (j < deck.length && deck[j] === deck[i]) j++; if (j - i < 5 && i && j < deck.length) { if (shore && deck[i]) while (j - i < 5) { deck[--i] = true; if (j < deck.length) deck[j++] = true; } else for (let k = i; k < j; k++) deck[k] = deck[i - 1]; } i = j; }   // no deck or bank of a few steps; but over a corner of a pond the deck is made longer
    const fill = deck.map((d, i) => { if (!d) return 1; let k = 0; while (k < 4 && deck[i - k] && deck[i + k]) k++; return deck[i - k] === false || deck[i + k] === false ? [1, 0.75, 0.35, 0.08][Math.max(0, k - 1)] : 0; });
    P = made.get(r).P; const w = { n, half, open, dash, rails, skirt, P, T: facing(P), S, up, deck, fill, on0: clearOf(...P[0]) === 0, on1: clearOf(...P.at(-1)) === 0 }; TOP.ways.push(w);
    P.forEach((a, i) => { const b = P[i + 1]; if (!b) return; spread(tiles, a[0], a[1], b[0], b[1], half + SHOULDER + SKIRT, [w, i]); if (up[i] < 17) clear.push([a[0], a[1], b[0], b[1], half + (up[i] > 4 ? 4.5 : 3)]); });
    for (let i = 0; i < P.length;) { if (deck[i]) { i++; continue; } let j = i; while (j + 1 < P.length && !deck[j + 1]) j++; if (j > i) paved.push({ surface: 'road', half: half + 0.2, pts: P.slice(i, j + 1).flatMap(p => [p[0], p[1]]) }); i = j + 1; }
  }
  layPiers(world, bare); clear.push(...layRamps(world, bare));
  world.clearLanes(clear); world.treadWays(paved); world.setRoads(roads); layGaps(world); world.feetAt(was);
  return TOP;
}
// How far along a line each of its points is, which way it faces there, and n + 1 points evenly along it, whatever else each holds going from one to the next with it.
const along = P => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return s; };
const facing = P => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
const metres = pts => along(Array.from({ length: pts.length / 2 }, (_, i) => [pts[2 * i], pts[2 * i + 1]]));
function evenly(pts, n) {
  const P = [], out = []; for (let i = 0; i < pts.length; i += 4) P.push(pts.slice(i, i + 4)); const s = along(P);
  for (let k = 0, i = 1; k <= n; k++) { const m = s.at(-1) * k / n; while (i < s.length - 1 && s[i] < m) i++; const t = (m - s[i - 1]) / (s[i] - s[i - 1]); out.push(P[i].map((v, c) => P[i - 1][c] + (v - P[i - 1][c]) * t)); }
  return out;
}
// Those stretches, for whatever colours the ground beside a road (main.js).
export const topWays = () => TOP.paved;
function spread(map, ax, az, bx, bz, by, what) {
  for (let i = Math.floor((Math.min(ax, bx) - by) / TILE); i <= Math.floor((Math.max(ax, bx) + by) / TILE); i++) for (let j = Math.floor((Math.min(az, bz) - by) / TILE); j <= Math.floor((Math.max(az, bz) + by) / TILE); j++) { const k = key(i, j); map.has(k) ? map.get(k).push(what) : map.set(k, [what]); }
}
// The point of a road nearest (x, z), among those by its point `by`, for an arm to reach to.
function nearestOn(w, x, z, by) {
  let best = null; for (let i = Math.max(1, by - 6); i <= Math.min(w.P.length - 2, by + 6); i++) { const d = Math.hypot(w.P[i][0] - x, w.P[i][1] - z); if (!best || d < best.d) best = { d, i }; }
  const a = w.P[best.i - 1], b = w.P[best.i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return best.d < w.half + 2.6 && best.d > w.half + SHOULDER + 0.5 ? { at: best.i, y: w.P[best.i][2], ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l, wide: 0.6 } : null;
}
// A pier about every SPAN metres, off every trail, road and deck there is below.
function layPiers(world, bare) {
  for (const w of TOP.ways) for (let i = 0; i < w.P.length;) {
    if (!w.deck[i]) { i++; continue; }
    let j = i; while (j + 1 < w.P.length && w.deck[j + 1]) j++;
    const spans = Math.max(1, Math.round((w.S[j] - w.S[i]) / SPAN)), used = new Set();
    for (let k = 1; k < spans || k === 1 && w.S[j] - w.S[i] > 14; k++) {
      const want = i + Math.round((j - i) * k / Math.max(2, spans)); let best = null;
      for (let q = -4; q <= 4; q++) {
        const at = want + q; if (at <= i + 1 || at >= j - 1 || used.has(at)) continue;
        const [x, z, y] = w.P[at], a = w.P[at - 1], b = w.P[at + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, wide = 1.5, g = bare(x, z);
        const [d, p, m] = world.nearestPath(x, z); if (d < world.halfAt(p, m) + wide + 1.4 || world.surfaceAt(x, z) !== 'grass' && world.surfaceAt(x, z) !== 'water' && world.surfaceAt(x, z) !== 'rock') continue;
        if (y - g < THICK + 1.2 || TOP.ways.some(o => o.P.some((c, m) => (o !== w || Math.abs(m - at) > 12) && c[2] < y - 1 && Math.hypot(c[0] - x, c[1] - z) < o.half + wide + 1.4))) continue;   // (one that would come down through a deck below is left out)
        if (world.solidsBy(x, z, 2.4).length) continue;
        if (!best || Math.abs(q) < Math.abs(best.q)) best = { q, at, x, z, y, g, ux, uz, wide, way: w };
      }
      if (best) { used.add(best.at); TOP.piers.push(best); continue; }
      // Over a road or itself: a column stands beside it instead, with an arm in under the slab; where the road comes round again the same column holds that too.
      for (let q = -4; q <= 4 && !best; q++) for (const side of [1, -1]) {
        const at = want + q; if (best || at <= i + 1 || at >= j - 1) continue;
        const [x0, z0, y] = w.P[at], a = w.P[at - 1], b = w.P[at + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, off = side * (w.half + SHOULDER + 0.95), x = x0 - uz * off, z = z0 + ux * off, g = bare(x, z);
        const near = TOP.piers.find(p => p.arm && Math.hypot(p.x - x, p.z - z) < 7 && Math.abs(p.y - y) > 4); if (near && q === 0) { const c = nearestOn(w, near.x, near.z, at); if (c) { best = { ...c, q, arm: true, on: near, x: near.x, z: near.z, g: near.g, way: w }; near.y = Math.max(near.y, c.y); continue; } }
        const [d, p, m] = world.nearestPath(x, z); if (d < world.halfAt(p, m) + 1.6 || world.solidsBy(x, z, 1.4).length || y - g < 3) continue;
        if (TOP.ways.some(o => o.P.some((c, m) => (o !== w || Math.abs(m - at) > 12) && Math.hypot(c[0] - x, c[1] - z) < o.half + SHOULDER + 0.75))) continue;
        best = { q, at, x, z, y, g, ux, uz, wide: 0.6, way: w, arm: true };
      }
      if (best) TOP.piers.push(best);
    }
    i = j + 1;
  }
}
