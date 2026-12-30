// The way there, over the roads and trails (Finn, 2026-12-30: "Add like basic navigation system on the map. Just like on the roads and trails, that'll
// roughly get you there"): a line on both maps from where you are to your waypoint, or to the ★ when you have set none. Rules only; main.js asks and the maps draw.
// The search runs outward from where you are going, over everything there is to ride, so it is done once for each place: wherever you turn off, the way on
// from there is known already and only has to be read. It goes a little at a time (step), so that no frame waits on it.
import { PATHS, BRIDGES, height, surfaceAt } from './world.js';
import { TOP } from './toproads.js';
import { DRAWS, severed } from './drawbridges.js';

const CELL = 8, REACH = 3, END = 2.5;                 // m: the squares points are looked up by; how near two trails join; how far past a road's edge a trail that stops at it still joins it
const CLIMB = 6;                                      // each metre up costs as much as this many along: a guess
const LIKE = { road: 0.9, gravel: 0.95, rock: 1.25 }; // a road before a trail, where it is much the same way
export const THERE = 30;                              // m: this close there is no line
const MOVED = 12, AGAIN = 2;                          // m somebody you follow goes before it is looked for again, and seconds between
const DASH = 10;                                      // m off the trails that is drawn, dashed
const PUSH = 15;                                      // m of dry open ground between two bits of trail that join nowhere nearer: you can push a bike over that
const SMALL = 40;                                     // points: a bit of trail joined to nothing is not somewhere you are held to

// ---- The net: a point every few metres along each path, and what each joins ----
let net = null;
const stateOf = () => `${PATHS.length} ${BRIDGES.length} ${TOP.ways.length} ${DRAWS.map(D => +!!D.br.cut)}`;
function* build() {
  const key = stateOf(), lines = [...PATHS.map(p => ({ pts: p.pts, half: p.half, like: LIKE[p.surface] ?? 1, over: !!p.gap })), ...TOP.ways.map(w => ({ pts: w.P.flatMap(q => [q[0], q[1]]), up: w.P, half: w.half, like: LIKE.road })),
    ...BRIDGES.filter(b => b.a && b.b).map(b => ({ pts: [...b.a, ...b.b], half: (b.w ?? 2) / 2, like: 1, over: true }))];
  yield;
  const n = lines.reduce((s, l) => s + l.pts.length / 2, 0), X = new Float32Array(n), Z = new Float32Array(n), Y = new Float32Array(n), line = new Uint16Array(n), joins = Array.from({ length: n }, () => []), cells = new Map(), at = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);
  let i = 0, turns = 0;
  for (const [l, o] of lines.entries()) {
    o.from = i;
    for (let k = 0; k < o.pts.length; k += 2, i++) {
      X[i] = o.pts[k]; Z[i] = o.pts[k + 1]; Y[i] = o.up ? o.up[k / 2][2] : height(X[i], Z[i]); line[i] = l;
      const c = at(X[i], Z[i]); (cells.get(c) ?? cells.set(c, []).get(c)).push(i);
      if (++turns % 300 === 0) yield;
    }
    o.to = i - 1;
  }
  const cut = DRAWS.some(D => D.br.cut), shut = (a, b) => cut && severed(X[a], Z[a], X[b], Z[b]);
  const join = (a, b) => { if (a !== b && !joins[a].includes(b) && !shut(a, b)) { joins[a].push(b); joins[b].push(a); } };
  for (const o of lines) for (let a = o.from; a <= o.to; a++) {
    if (++turns % 150 === 0) yield;
    if (a < o.to) join(a, a + 1);
    const end = a === o.from || a === o.to;
    if (o.over && !end) continue;                     // up on a bridge over a gap: joined at its two ends
    // The nearest point of each other line here, if it is on the same level; and a loop's own other end.
    const best = new Map(), cx = Math.floor(X[a] / CELL), cz = Math.floor(Z[a] / CELL);
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const b of cells.get((cx + u) * 65536 + cz + v) ?? []) {
      const q = lines[line[b]], own = q === o; if (own && (!end || Math.abs(b - a) < 4) || q.over && b !== q.from && b !== q.to) continue;
      const d = Math.hypot(X[a] - X[b], Z[a] - Z[b]), reach = end ? Math.max(REACH, q.half + END) : REACH;
      if (d < reach && Math.abs(Y[a] - Y[b]) < 1.5 + d * 0.4 && d < (best.get(q)?.[0] ?? Infinity)) best.set(q, [d, b]);
    }
    for (const [, b] of best.values()) join(a, b);
  }
  // Which piece of the net each point is on, and how big that is.
  let piece, sizes;
  const pieces = function* () {
    piece = new Int32Array(n).fill(-1); sizes = [];
    for (let s = 0; s < n; s++) if (piece[s] < 0) {
      const next = [s], id = sizes.length; piece[s] = id; let size = 0;
      while (next.length) { size++; for (const m of joins[next.pop()]) if (piece[m] < 0) { piece[m] = id; next.push(m); } if (++turns % 600 === 0) yield; }
      sizes.push(size);
    }
  };
  yield* pieces();
  // A piece that stops just short of the rest is joined to it where they are nearest.
  if (sizes.length > 1) {
    const main = sizes.indexOf(Math.max(...sizes)), best = sizes.map(() => [PUSH, -1, -1]), R = Math.ceil(PUSH / CELL);
    for (let a = 0; a < n; a++) if (piece[a] !== main) {
      const cx = Math.floor(X[a] / CELL), cz = Math.floor(Z[a] / CELL), o = best[piece[a]];
      for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) for (const b of cells.get((cx + u) * 65536 + cz + v) ?? []) if (piece[b] !== piece[a]) { const d = Math.hypot(X[a] - X[b], Z[a] - Z[b]); if (d < o[0] && Math.abs(Y[a] - Y[b]) < 3 && [0.25, 0.5, 0.75].every(k => surfaceAt(X[a] + (X[b] - X[a]) * k, Z[a] + (Z[b] - Z[a]) * k) !== 'water')) best[piece[a]] = [o[0] = d, a, b]; }
      if (++turns % 60 === 0) yield;
    }
    for (const [, a, b] of best) if (a >= 0) join(a, b);
    yield* pieces();
  }
  return { key, n, X, Z, Y, line, lines, joins, cells, piece, sizes };
}
// The nearest point to (x, z), of those that will do: [point, how far], or [-1, Infinity]. In rings of squares out from it.
function nearest(N, x, z, ok = () => true, far = 1200) {
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let best = -1, d = Infinity;
  for (let r = 0; r * CELL < far && d > (r - 1) * CELL; r++) for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v += Math.abs(u) === r || !r ? 1 : 2 * r)
    for (const i of N.cells.get((cx + u) * 65536 + cz + v) ?? []) { const e = Math.hypot(N.X[i] - x, N.Z[i] - z); if (e < d && ok(i)) { d = e; best = i; } }
  return [best, d];
}
// Where on the net to go for a place, from where you are: the point nearest it, or where that is on a piece you can't get to, the nearest you can.
function goalFor(N, from, to) {
  const [g] = nearest(N, to.x, to.z), [m, d] = nearest(N, from.x, from.z); if (g < 0 || m < 0) return -1;
  if (N.piece[g] === N.piece[m]) return g;
  const [, e] = nearest(N, from.x, from.z, i => N.piece[i] === N.piece[g]);
  if (e < d + 60 && N.sizes[N.piece[g]] >= SMALL) return g;
  const mine = N.sizes[N.piece[m]] >= SMALL ? N.piece[m] : N.piece[nearest(N, from.x, from.z, i => N.sizes[N.piece[i]] >= SMALL)[0]] ?? N.piece[m];
  return nearest(N, to.x, to.z, i => N.piece[i] === mine)[0];
}
// From a point out to all of its piece: for each, the next one on the way back to it, and what is left from there.
function* search(N, goal) {
  const left = new Float32Array(N.n).fill(Infinity), next = new Int32Array(N.n).fill(-1), done = new Uint8Array(N.n), H = [[0, goal]]; left[goal] = 0;
  const push = e => { let i = H.push(e) - 1; while (i) { const j = (i - 1) >> 1; if (H[j][0] <= e[0]) break; H[i] = H[j]; i = j; } H[i] = e; };
  const pop = () => { const top = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let m = 2 * i + 1; if (m >= H.length) break; if (m + 1 < H.length && H[m + 1][0] < H[m][0]) m++; if (H[m][0] >= e[0]) break; H[i] = H[m]; i = m; } H[i] = e; } return top; };
  for (let turns = 1; H.length; turns++) {
    const a = pop()[1]; if (turns % 200 === 0) yield;
    if (done[a]) continue; done[a] = 1;
    for (const b of N.joins[a]) {                      // you would come from b to a
      const c = left[a] + Math.hypot(N.X[a] - N.X[b], N.Z[a] - N.Z[b]) * N.lines[N.line[b]].like + CLIMB * Math.max(0, N.Y[a] - N.Y[b]);
      if (c < left[b]) { left[b] = c; next[b] = a; push([c, b]); }
    }
  }
  return { goal, left, next };
}

// ---- What main.js asks ----
export function createWay() {
  let to = null, found = null, job = null, since = 0, had = null;
  function* look(from, place) {
    if (net?.key !== stateOf()) net = yield* build();
    const g = goalFor(net, from, place); if (g < 0) return null;
    return { ...(yield* search(net, g)), N: net, x: place.x, z: place.z };
  }
  return {
    // Once a frame: from and to are { x, z }, or to null for nowhere. ms: how long it may take over it.
    step(from, place, dt, ms = 1.5) {
      since += dt;
      if (!place) { to = found = job = had = null; return; }
      const fresh = !to || Math.hypot(place.x - to.x, place.z - to.z) > MOVED, far = to && Math.hypot(place.x - to.x, place.z - to.z) > 80;
      if (far) { found = had = null; job = null; }     // somewhere else altogether
      if (!job && (fresh || found && found.N.key !== stateOf()) && (!to || far || since > AGAIN)) { to = { x: place.x, z: place.z }; since = 0; job = look({ x: from.x, z: from.z }, to); }
      if (job) for (const t0 = performance.now(); ;) { const n = job.next(); if (n.done) { found = n.value; job = null; had = null; break; } if (performance.now() - t0 > ms) break; }
    },
    ready: () => !!found && !job,
    // The way on from `from` to `place`: { pts: [x, z, ...], out: how far to the trails' first point, off: from their last to the place, long: metres in all }, or null when it is
    // not known yet or you are as good as there. Read again a few times a second; between them only its start goes along with you.
    from(from, place, now = performance.now()) {
      if (!found || !place || Math.hypot(place.x - from.x, place.z - from.z) < THERE) return null;
      if (had && now - had.at < 250 && now >= had.at) { had.way.pts[0] = from.x; had.way.pts[1] = from.z; return had.way; }
      const { N, left, next } = found, ok = i => left[i] < Infinity, [m, d] = nearest(N, from.x, from.z, ok); if (m < 0) return null;
      // Of the points about as near as that one, the one that leaves the least to ride: no line back to the bend you have just cut.
      let a = m, least = d * 1.5 + left[m]; const R = Math.min(3, Math.ceil((d + 10) / CELL)), cx = Math.floor(from.x / CELL), cz = Math.floor(from.z / CELL);
      for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) for (const i of N.cells.get((cx + u) * 65536 + cz + v) ?? []) { const e = Math.hypot(N.X[i] - from.x, N.Z[i] - from.z); if (e < d + 10 && ok(i) && Math.abs(N.Y[i] - N.Y[m]) < 3 && e * 1.5 + left[i] < least) { least = e * 1.5 + left[i]; a = i; } }
      const pts = [from.x, from.z], out = Math.hypot(N.X[a] - from.x, N.Z[a] - from.z); let long = out;
      for (let i = a; i >= 0; i = next[i]) { const k = pts.length; if (i !== a) long += Math.hypot(N.X[i] - pts[k - 2], N.Z[i] - pts[k - 1]); pts.push(N.X[i], N.Z[i]); }
      const off = Math.hypot(place.x - pts.at(-2), place.z - pts.at(-1)); pts.push(place.x, place.z); long += off;
      had = { at: now, way: { pts, out, off, long } };
      return had.way;
    },
    net: () => net,
  };
}
// The same as lines for the maps: along the trails whole, and dashed where it leaves them.
export function lines(way, color) {
  const { pts, out, off } = way, n = pts.length, a = out > DASH ? 2 : 0, b = off > DASH ? n - 2 : n;
  return [b - a > 2 && { pts: pts.slice(a, b), color, thin: true }, a && { pts: pts.slice(0, 4), color, thin: true, dash: true }, b < n && { pts: pts.slice(n - 4), color, thin: true, dash: true }].filter(Boolean);
}
// A named road or trail from near one place on it to near another, as [x, z, ...]: the course somebody sets you down it.
export function stretch(name, a, b) {
  const { pts } = PATHS.filter(p => p.name === name).sort((p, q) => q.pts.length - p.pts.length)[0];
  const by = ([x, z]) => { let k = 0, d = Infinity; for (let i = 0; i < pts.length; i += 2) { const e = Math.hypot(pts[i] - x, pts[i + 1] - z); if (e < d) { d = e; k = i; } } return k; }, i = by(a), j = by(b);
  const out = []; for (let k = i; i < j ? k <= j : k >= j; k += i < j ? 2 : -2) out.push(pts[k], pts[k + 1]);
  return out;
}
