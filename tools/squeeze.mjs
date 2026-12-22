// Draws a map's plan in closer (Finn, 2026-12-22: Paradise Valley and Ridge and Gap down from 2 km to 1.5 km across). Both maps were laid
// out on a 2 km plan, and their generators still are: a place is where the plan says, and `at` says where that is on the ground.
// The knots are [plan, ground] pairs, west to east or north to south, joined by a smooth line that never turns back, so the dull ground between
// places can be drawn in more than the places are. The land itself is read back through `plan`, so its hills come in with it.
export function squeeze(xKnots, zKnots) {
  const X = curve(xKnots), Z = curve(zKnots), unX = inverse(X, xKnots), unZ = inverse(Z, zKnots);
  return { at: ([x, z, ...rest]) => [X(x), Z(z), ...rest], plan: (x, z) => [unX(x), unZ(z)] };
}
// A monotone cubic through the knots (Fritsch and Carlson's slopes, by harmonic means); straight on past either end.
function curve(k) {
  const n = k.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return v => {
    if (v <= k[0][0]) return k[0][1] + (v - k[0][0]) * m[0];
    if (v >= k[n - 1][0]) return k[n - 1][1] + (v - k[n - 1][0]) * m[n - 1];
    let i = 0;
    while (k[i + 1][0] < v) i++;
    const h = k[i + 1][0] - k[i][0], t = (v - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
// The way back, off a table every half metre of plan.
function inverse(f, k) {
  const from = k[0][0] - 400, step = 0.5, n = Math.ceil((k[k.length - 1][0] + 400 - from) / step), table = Float64Array.from({ length: n + 1 }, (_, i) => f(from + i * step));
  return g => {
    let lo = 0, hi = n;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; table[mid] <= g ? lo = mid : hi = mid; }
    return from + (lo + (g - table[lo]) / (table[hi] - table[lo])) * step;
  };
}
