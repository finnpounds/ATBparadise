// The Loop Line laid as a real railway (Finn, 2026-12-21: "trains all going into the center, but the infrastructure for the
// trains should be thought up kind of in a fun, intelligent way. Could be stops here and there"). No rendering: trains.js draws
// it and runs the trains and a ride.
//
// A line runs from Hollis Central, a high-level station over the town's station, out to each Loop Line halt (world.LOOP),
// straight as a surveyor would draw it, and its profile is found the way a railway's is: over a valley on a viaduct, through a
// hill in a tunnel, never steeper than the line's ruling grade. Lines too steep for a train's wheels are rack railways
// (Zahnradbahn), with a cog in a toothed rail, up to 48% (the Pilatusbahn's).
//
// Everything is laid at load, after every module has placed its things (main.js and check.mjs call `layRail` after the lifts and
// footbridges), so nothing placed on the map moved: the piers are solid (world.addSolid), the trees under the open line go
// (world.clearTrees, in the browser only, as the lifts' lines are cleared), and nothing else changes. The track itself is out of
// the bike's reach: at least 6 m over the ground wherever it is not in a tunnel, a cutting or on a platform's ramp.
//
// RAIL: { hub: { x, z, y, name }, lines: [{ halt, i (its index in world.LOOP), name, rack, grade, len, pts: [{ s, x, z, y, g
// (the ground), c (y - g), kind: 'via' | 'tun' | 'low' }], piers: [{ x, z, g, y }], portals: [{ s, x, z, y, out }], heading }] }.
import * as world from './world.js';
import { layViaduct } from './viaduct.js';

export const STEP = 4;                     // metres between the profile's samples
export const PLATFORM = 34;                // metres of level platform at each end
export const OVER = 6.5;                   // the deck's height over the ground at a platform (and the least over a road or trail)
export const SPEED = { train: 16, rack: 8 };   // m/s, as run (a ride is sped up three times)
const ADHESION = 0.08;                     // the steepest a train's wheels take; past it a line is a rack railway
export const HOUSE = { w: 7.2, d: 3.6, out: 2.1 }, FOOT = 6;   // a yard's station house, its middle `out` metres past the buffers; and the metres of stone footing under the deck
const SPAN = 24;                           // metres between piers
export const RAIL = { hub: null, lines: [] };

// The heights a straight line could take: a cost for every 4 m at every height, the cheapest profile within the grade found by
// running down it (dynamic programming), each height reached from those within a grade's step of it 4 m before.
export function profile(g, fixed, grade, cost) {
  const n = g.length, lo = Math.min(...g) - 80, hi = Math.max(...g) + 60, dy = 0.05, H = Math.ceil((hi - lo) / dy) + 1;
  const reach = Math.max(1, Math.floor(grade * STEP / dy + 1e-9));
  let prev = new Float64Array(H), next = new Float64Array(H);
  const from = [], q = new Int32Array(H);
  for (let h = 0; h < H; h++) prev[h] = fixed[0] !== null ? (Math.abs(lo + h * dy - fixed[0]) < dy / 2 ? 0 : Infinity) : cost(0, lo + h * dy);
  for (let i = 1; i < n; i++) {
    const back = new Int32Array(H).fill(-1);
    // The cheapest of prev within reach of each height, by a sliding window (a deque of rising costs).
    let qh = 0, qt = 0, k = 0;
    for (let h = 0; h < H; h++) {
      for (; k <= Math.min(H - 1, h + reach); k++) { while (qt > qh && prev[q[qt - 1]] >= prev[k]) qt--; q[qt++] = k; }
      while (q[qh] < h - reach) qh++;
      const y = lo + h * dy;
      if (fixed[i] !== null && Math.abs(y - fixed[i]) >= dy / 2) { next[h] = Infinity; continue; }
      const best = prev[q[qh]];
      if (best === Infinity) { next[h] = Infinity; continue; }
      const c = cost(i, y);
      next[h] = best + c; back[h] = q[qh];
    }
    from.push(back);
    [prev, next] = [next, prev];
  }
  let end = -1, best = Infinity;
  for (let h = 0; h < H; h++) if (prev[h] < best) { best = prev[h]; end = h; }
  if (end < 0) return null;
  const y = new Array(n);
  for (let i = n - 1; i >= 0; i--) { y[i] = lo + end * dy; if (i) end = from[i - 1][end]; }
  return { y, cost: best };
}

// The top of any building within 3 m of (x, z), plus 3 m: the deck goes over a roof, never through it.
const roofOver = (x, z) => {
  let top = -Infinity;
  for (const b of world.BUILDINGS) if (Math.abs(b.x - x) < b.w / 2 + 3 && Math.abs(b.z - z) < b.d / 2 + 3) top = Math.max(top, world.height(b.x, b.z) + (b.h || 5) + 3.5);
  return top;
};
const pathGap = (x, z) => { const [d, p] = world.nearestPath(x, z); return p ? d - p.half : Infinity; };

let laid = false;
// station: venues.js STATION (the town's), whose platform the hub stands over. clear: take the trees out (the browser).
export function layRail(station, clear = false) {
  layViaduct(clear);                       // a map with a railway on arches of its own (viaduct.js) has it from here on
  if (laid) return RAIL;
  laid = true;
  if (!station || !world.LOOP.length) return RAIL;
  const hx = station.x, hz = station.z;
  // The hub's level: over the highest ground under its four platforms, so each line leaves it level.
  let top = world.height(hx, hz);
  for (const h of world.LOOP) {
    const [ex, ez] = h.end ?? h.track ?? [h.x, h.z], L = Math.hypot(ex - hx, ez - hz), ux = (ex - hx) / L, uz = (ez - hz) / L;
    for (let s = 0; s <= PLATFORM; s += 2) for (const v of [-3, 0, 3]) top = Math.max(top, world.height(hx + ux * s + uz * v, hz + uz * s - ux * v), roofOver(hx + ux * s, hz + uz * s) - OVER);
  }
  RAIL.hub = { x: hx, z: hz, y: Math.round((top + OVER) * 10) / 10, name: 'Hollis Central', facing: station.facing };
  for (const [i, h] of world.LOOP.entries()) {
    const [ex, ez] = h.end ?? h.track ?? [h.x, h.z];       // where the track ends: over the halt, or at its station house (a yard, world.js YARDS)
    const L = Math.hypot(ex - hx, ez - hz), ux = (ex - hx) / L, uz = (ez - hz) / L, n = Math.round(L / STEP), step = L / n;
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const s = k * step, x = hx + ux * s, z = hz + uz * s;
      pts.push({ s, x, z, g: world.height(x, z), wet: world.surfaceAt(x, z) === 'water', roof: roofOver(x, z), path: pathGap(x, z) < 3 });
    }
    // The halt's platform level: over the ground under it.
    let end = -Infinity;
    for (const p of pts) if (L - p.s <= PLATFORM) for (const v of [-3, 0, 3]) end = Math.max(end, world.height(p.x + uz * v, p.z - ux * v), p.roof - OVER);
    end = h.deck ?? Math.round((end + OVER) * 10) / 10;    // a yard's deck is level with its square
    const fixed = pts.map(p => p.s <= PLATFORM ? RAIL.hub.y : L - p.s <= PLATFORM ? end : null);
    // The ruling grade: a train's 8% where that gets there, else a rack railway at what it needs and a quarter more.
    const need = Math.abs(end - RAIL.hub.y) / Math.max(1, L - 2 * PLATFORM), rack = need * 1.25 > ADHESION, grade = rack ? Math.min(0.48, Math.max(0.25, need * 2)) : ADHESION;
    const cost = (k, y) => {
      const p = pts[k], c = y - p.g;
      if (y < p.roof) return Infinity;                     // over every roof
      if (p.wet && c < OVER) return Infinity;              // over the water on a viaduct, never under it
      if (c >= OVER) return 1 + 0.06 * (c - OVER);         // a viaduct, dearer the taller its piers
      if (c <= -6) return 2.4;                             // a tunnel
      if (p.path) return c >= 5 || c <= -4.5 ? 2.4 : Infinity;   // a trail crossing: over it on a bridge, or under it with the train's roof well down
      return 25;                                           // a cutting or a low bank: only going into a tunnel
    };
    const best = profile(pts.map(p => p.g), fixed, grade, cost);
    if (!best) continue;
    pts.forEach((p, k) => { p.y = best.y[k]; p.c = p.y - p.g; p.kind = p.c >= 4 ? 'via' : p.c <= -4 ? 'tun' : 'low'; delete p.wet; delete p.roof; });
    // Where it goes into a hill and comes out: a portal facing out of the hill.
    const portals = [];
    for (let k = 1; k < pts.length; k++) if ((pts[k].kind === 'tun') !== (pts[k - 1].kind === 'tun')) {
      const inn = pts[k].kind === 'tun', p = inn ? pts[k] : pts[k - 1];
      portals.push({ s: p.s, x: p.x, z: p.z, y: p.y, out: inn ? -1 : 1 });
    }
    // The piers: every SPAN metres under the open line, moved a little along it off any trail, building or stash.
    const piers = [];
    const pierAt = s => {
      const k = Math.min(pts.length - 2, Math.floor(s / step)), f = s / step - k, a = pts[k], b = pts[k + 1];
      const x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, y = a.y + (b.y - a.y) * f;
      return { x, z, y, g: world.height(x, z), kind: f < 0.5 ? a.kind : b.kind };
    };
    for (let s = SPAN / 2; s < L; s += SPAN) {
      let p = null;
      for (const o of [0, 3, -3, 6, -6, 9, -9]) {
        const q = pierAt(Math.max(1, Math.min(L - 1, s + o)));
        if (q.kind !== 'via' || q.y - q.g < 2.5) break;
        if (pathGap(q.x, q.z) > 1.4 && !world.BUILDINGS.some(b => Math.abs(b.x - q.x) < b.w / 2 + 1.5 && Math.abs(b.z - q.z) < b.d / 2 + 1.5) && !world.STASHES.some(t => Math.hypot(t.x - q.x, t.z - q.z) < 2.5)) { p = q; break; }
      }
      if (p) piers.push({ x: p.x, z: p.z, g: p.g, y: p.y });
    }
    // A yard's station house stands across the end of the track, and the deck behind it on a stone footing to where it is well off the ground.
    if (h.end) { world.addSolid(ex + ux * HOUSE.out, ez + uz * HOUSE.out, ux, uz, HOUSE.w / 2, HOUSE.d / 2); world.addSolid(ex - ux * FOOT / 2, ez - uz * FOOT / 2, ux, uz, HOUSE.w / 2, FOOT / 2); }
    for (const p of piers) if (world.surfaceAt(p.x, p.z) !== 'water') world.addSolid(p.x, p.z, ux, uz, 1.1, 0.7);
    const climb = (pts[pts.length - 1].y - pts[0].y), steep = Math.max(...pts.slice(1).map((p, k) => Math.abs(p.y - pts[k].y) / step));
    RAIL.lines.push({ halt: h.name, area: h.area, i, house: !!h.end, rack, grade: steep, climb, len: L, ux, uz, heading: Math.atan2(ux, uz), pts, piers, portals,
      name: rack ? `${h.area.replace(/^the /, '')} Rack Railway` : `${h.name.replace(/ Halt$/, '')} Line` });
  }
  if (clear) {
    // The trees under the open line and round the platforms go (in a tunnel the hill is over it).
    const segs = RAIL.lines.flatMap(l => l.pts.slice(1).map((p, k) => [l.pts[k], p]).filter(([a, b]) => a.kind !== 'tun' || b.kind !== 'tun'));
    const near = (x, z) => segs.some(([a, b]) => {
      const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < 4.5;
    });
    world.clearTrees((x, z) => Math.abs(x - hx) < 1600 && Math.abs(z - hz) < 1600 && near(x, z));
  }
  return RAIL;
}

// A point on a line `s` metres out from the hub: { x, y, z, heading (out from the hub), pitch (up positive) }.
export function along(line, s) {
  const pts = line.pts, step = line.len / (pts.length - 1), q = Math.max(0, Math.min(line.len, s));
  const k = Math.min(pts.length - 2, Math.floor(q / step)), f = q / step - k, a = pts[k], b = pts[k + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, heading: line.heading, pitch: Math.atan2(b.y - a.y, step), kind: f < 0.5 ? a.kind : b.kind };
}

// The legs of a ride between two stops (-1 is Hollis Central, else a halt's index in world.LOOP): in to the hub, then out.
export function legs(from, to) {
  const line = i => RAIL.lines.find(l => l.i === i);
  const out = [];
  if (from >= 0 && line(from)) out.push({ line: line(from), from: line(from).len, to: 0 });
  if (to >= 0 && line(to)) out.push({ line: line(to), from: 0, to: line(to).len });
  return out;
}

// Where the line's own train is at time t (seconds): it shuttles out and back, standing DWELL at each end.
export const DWELL = 25;
export function shuttle(line, t) {
  const v = SPEED[line.rack ? 'rack' : 'train'], run = line.len / v, lap = 2 * (run + DWELL), k = ((t + line.i * 41) % lap + lap) % lap;
  // pulling away and slowing to a stand over the first and last tenth of the run
  const go = f => { const a = 0.1; return f < a ? (f * f) / (2 * a * (1 - a)) : f > 1 - a ? 1 - ((1 - f) * (1 - f)) / (2 * a * (1 - a)) : (f - a / 2) / (1 - a); };
  if (k < DWELL) return { s: 0, dir: 1, stood: true };
  if (k < DWELL + run) return { s: line.len * go((k - DWELL) / run), dir: 1 };
  if (k < 2 * DWELL + run) return { s: line.len, dir: -1, stood: true };
  return { s: line.len * (1 - go((k - 2 * DWELL - run) / run)), dir: -1 };
}
