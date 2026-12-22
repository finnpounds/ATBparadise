// How a trail's line is opened up where it bends too sharply to ride (Finn, 2026-12-22: "the corners are like a little too sharp"). The
// maps' routers leave kinks: half the sharp bends on Four Winds' dirt turned on a radius of about 2 m. Each path keeps its points, as many and in the
// same order (riders.js and the sprints know them by number); the ones round a bend are eased apart until it turns on `radius` metres,
// so a corner is cut a little on the inside and a hairpin swells out at its end. No rendering, no dice; world.js's openTrails uses it.
const SPREAD = 300;                                    // passes over the points round a bend, at most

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
