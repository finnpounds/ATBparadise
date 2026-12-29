// How a trail's line is opened up where it bends too sharply to ride (Finn, 2026-12-22: "the corners are like a little too sharp"). The
// maps' routers leave kinks: half the sharp bends on Four Winds' dirt turned on a radius of about 2 m. Each path keeps its points, as many and in the
// same order (riders.js and the sprints know them by number); the ones round a bend are eased apart until it turns on `radius` metres,
// so a corner is cut a little on the inside and a hairpin swells out at its end. No rendering, no dice; world.js's openTrails uses it.
const SPREAD = 220;                                    // passes over the points round a bend, at most

// pts: [x, z, x, z, ...]. limits: how far each point may move, m (0: it stays). Returns the points moved, and which bends they are in as
// [first, last] point numbers (`runs`). Given what it returned before (`last`) it only works the bends again that hold a point `redo` marks.
export function ease(pts, radius, limits, last = null, redo = null) {
  const n = pts.length / 2, rest = new Float64Array(n), give = Float64Array.from(limits, v => Math.min(1, v));
  for (let i = 1; i < n; i++) rest[i] = Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]);
  let runs = last?.runs;
  if (!runs) {                                          // the dozen points either side of a bend too tight
    runs = [];
    for (let i = 1; i < n - 1; i++) {
      const L = (rest[i] + rest[i + 1]) / 2, v = Math.hypot((pts[2 * i - 2] + pts[2 * i + 2]) / 2 - pts[2 * i], (pts[2 * i - 1] + pts[2 * i + 3]) / 2 - pts[2 * i + 1]);
      if (v <= L * L / (2 * radius) + 0.02) continue;
      const a = Math.max(1, i - 12), b = Math.min(n - 1, i + 12);
      if (runs.length && a <= runs.at(-1)[1] + 1) runs.at(-1)[1] = b; else runs.push([a, b]);
    }
  }
  const q = Float64Array.from(last?.q ?? pts), done = [];
  for (const run of runs) {
    const [from, to] = run;
    if (redo && !redo.subarray(from, to + 1).some(Boolean)) continue;
    done.push(run);
    for (let i = 2 * from; i <= 2 * to + 1; i++) q[i] = pts[i];
    for (let pass = 0; pass < SPREAD; pass++) {
      let most = 0;
      for (let i = from; i <= to && i < n - 1; i++) {
        const a = 2 * i - 2, b = 2 * i, c = 2 * i + 2, wa = i > from ? give[i - 1] : 0, wb = give[i], wc = i < to ? give[i + 1] : 0, W = (wa + wc) / 2 + 2 * wb;
        if (!W) continue;
        const la = Math.hypot(q[b] - q[a], q[b + 1] - q[a + 1]), lc = Math.hypot(q[c] - q[b], q[c + 1] - q[b + 1]), L = (la + lc) / 2;
        const vx = (q[a] + q[c]) / 2 - q[b], vz = (q[a + 1] + q[c + 1]) / 2 - q[b + 1], v = Math.hypot(vx, vz), room = L * L / (2 * radius);
        if (v <= room || v < 0.02) continue;           // it turns no tighter than it may
        const k = 0.7 * (1 - room / v) / W;
        q[a] -= vx * k * wa; q[a + 1] -= vz * k * wa; q[c] -= vx * k * wc; q[c + 1] -= vz * k * wc;
        q[b] += 2 * vx * k * wb; q[b + 1] += 2 * vz * k * wb;
        most = Math.max(most, v - room);
      }
      for (let i = from; i <= to; i++) {                // the points stay about as far apart as they were
        const a = 2 * i - 2, b = 2 * i, dx = q[b] - q[a], dz = q[b + 1] - q[a + 1], L = Math.hypot(dx, dz) || 1e-6, want = Math.max(rest[i], Math.min(rest[i] * 1.5, L)), wa = i > from ? give[i - 1] : 0, wb = give[i];
        if (want === L || !(wa + wb)) continue;
        const k = 0.5 * (want - L) / L / (wa + wb);
        q[a] -= dx * k * wa; q[a + 1] -= dz * k * wa; q[b] += dx * k * wb; q[b + 1] += dz * k * wb;
      }
      for (let i = from; i <= to; i++) {
        const dx = q[2 * i] - pts[2 * i], dz = q[2 * i + 1] - pts[2 * i + 1], d = Math.hypot(dx, dz);
        if (d > limits[i]) { q[2 * i] = pts[2 * i] + dx / d * limits[i]; q[2 * i + 1] = pts[2 * i + 1] + dz / d * limits[i]; }
      }
      if (most < 0.03) break;
    }
  }
  return { q, runs, done };
}

// The radius a line turns on at each of its points, over about 4 m either side (a straight: Infinity).
export function radii(q) {
  const n = q.length / 2, out = new Float32Array(n).fill(Infinity), REACH = 4;
  for (let i = 1; i < n - 1; i++) {
    let a = i, c = i, la = 0, lc = 0;
    while (a > 0 && la < REACH) { la += Math.hypot(q[2 * a] - q[2 * a - 2], q[2 * a + 1] - q[2 * a - 1]); a--; }
    while (c < n - 1 && lc < REACH) { lc += Math.hypot(q[2 * c + 2] - q[2 * c], q[2 * c + 3] - q[2 * c + 1]); c++; }
    const t = Math.atan2(q[2 * c] - q[2 * i], q[2 * c + 1] - q[2 * i + 1]) - Math.atan2(q[2 * i] - q[2 * a], q[2 * i + 1] - q[2 * a + 1]);
    out[i] = (la + lc) / 2 / Math.max(1e-4, Math.abs(Math.atan2(Math.sin(t), Math.cos(t))));
  }
  return out;
}

// Whether two stretches of one line cross between points i0 and i1: the first point where they do, or -1.
export function crossing(q, i0, i1) {
  const side = (ax, az, bx, bz, x, z) => Math.sign((bx - ax) * (z - az) - (bz - az) * (x - ax));
  for (let i = i0; i < i1; i++) for (let j = i + 2; j < i1; j++) {
    const a = [q[2 * i], q[2 * i + 1]], b = [q[2 * i + 2], q[2 * i + 3]], c = [q[2 * j], q[2 * j + 1]], d = [q[2 * j + 2], q[2 * j + 3]];
    if (side(...a, ...b, ...c) !== side(...a, ...b, ...d) && side(...c, ...d, ...a) !== side(...c, ...d, ...b)) return i;
  }
  return -1;
}

// A profile (heights y at points `gaps[i]` metres on from the one before) with its creases eased out, by `cap` metres at most, wherever
// `on(i)` says; the rest, and its ends, hold.
export function graded(y, gaps, on, cap, passes = 14) {
  const land = y, out = y.slice(), n = y.length;
  for (let k = 0; k < passes; k++) {
    let was = out[0];
    for (let i = 1; i < n - 1; i++) { const here = out[i]; if (on(i)) { const a = gaps[i] || 0.01, b = gaps[i + 1] || 0.01; out[i] = here / 2 + (was * b + out[i + 1] * a) / (a + b) / 2; } was = here; }
  }
  for (let i = 0; i < n; i++) out[i] = Math.max(land[i] - cap, Math.min(land[i] + cap, out[i]));
  return out;
}

// The Big Ring's trails, smoothed along their length (Finn, 2026-12-29: its descents "are too bumpy"): the 5 to 25 m bumps that throw a bike at speed come
// out, by `cap` metres at most, and the long rises and dips stay. The cap is worn smooth afterwards, so it leaves no crease of its own.
export function planed(y, gaps, on, cap, passes) {
  return graded(graded(y, gaps, on, cap, passes), gaps, on, cap + 0.3, 8);
}
// How treads that share ground come to one height: `meets` is [i, metres to raise it] for some of a line's points (gaps[i] metres on from the one
// before), and the change fades out along the line over `reach` metres either side of them.
export function lifted(n, gaps, meets, reach) {
  const out = new Float32Array(n), W = new Float32Array(n);
  const by = new Map(meets), side = dir => { let last = null, d = 0; for (let k = 0, i = dir > 0 ? 0 : n - 1; k < n; k++, i += dir) { d += k ? gaps[dir > 0 ? i : i + 1] : 0; if (by.has(i)) { last = by.get(i); d = 0; } else if (last !== null && d < reach) { const t = 1 - d / reach, w = t * t * (3 - 2 * t); out[i] += w * last; W[i] += w; } } };
  side(1); side(-1);
  for (let i = 0; i < n; i++) if (by.has(i)) out[i] = by.get(i); else if (W[i] > 1) out[i] /= W[i];
  return out;
}

// Room between the jumps down a trail. list: { s: metres along, len, roll, down: 1 or -1 (which way is downhill), cross: another trail runs over it }.
// Returns [it, where it goes, its length], where being null for one that goes.
//   short humps one after another, each of which threw a bike at any speed over 11 mph, become fewer long ones: LONG metres each, STEP from top to top,
//   which hold a bike on the ground up to some 26 mph and can still be pumped;
//   after a table or a drop there are CLEAR metres past its landing before anything else, and BEFORE metres of plain trail ahead of the next one.
const LONG = 12, STEP = 15, CLEAR = 18, BEFORE = 8;
export function spaced(list) {
  const way = Math.sign(list.reduce((a, o) => a + o.down, 0)) || 1, at = new Map(), all = list.filter(o => !o.cross).sort((a, b) => way * (a.s - b.s)), kept = [];
  const from = o => way * o.at - o.long / 2, to = o => way * o.at + o.long / 2;
  for (const o of all) if (!o.roll) { o.at = o.s; o.long = o.len; if (!kept.length || from(o) - to(kept.at(-1)) >= CLEAR) kept.push(o); }
  const big = kept.slice();
  let last = null;
  for (const o of all) if (o.roll) {
    o.at = o.s; o.long = Math.max(o.len, LONG);
    if (last && way * (o.at - last.at) < STEP) { if (way * (o.s - last.s0) < 7) continue; o.at = last.at + way * STEP; }   // it moves on along the trail, as far as it takes
    if (Math.abs(o.at - o.s) > 9 || big.some(b => from(o) < to(b) + CLEAR && to(o) > from(b) - BEFORE)) continue;
    o.s0 = o.s; last = o; kept.push(o);
  }
  for (const o of kept) at.set(o, o);
  return list.map(o => at.has(o) ? [o, o.at, o.long] : [o, null, 0]);
}
