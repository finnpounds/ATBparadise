// How a railway finds its way up and down over the land, as heights alone: railway.js's lines from Hollis and stations.js's from every other island's station. It knows no map, so that a station can be
// drawn where there is no land loaded at all (the night train, src/night/).
export const STEP = 4;                     // metres between the profile's samples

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
