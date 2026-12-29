// Where one trail ran through another's hairpins (Finn, 2026-12-29, of The Big Ring: "some hairpin networks intersect others and make traversal and
// biek descents brutal"), it now goes along on the other's tread until the two part for good, so there is one set of bends and not two or three laid over
// each other. No rendering, no dice; openTrails in world.js uses it, before the corners are opened.
//   [trail, [x, z] where it leaves its old line, [x, z] where it is back on it, ...the way between]
// Each piece of the way is [another trail, [x, z] where it joins it, [x, z] where it leaves it] or points of its own, x, z, x, z. The trail keeps as many
// points as it had, in order: riders and sprints know them by number.
export const RELAID = {
  fourwinds: [
    ['Obergrat Trail', [-430, -790], [-336, -949], ['Hut Road', [-430, -790], [-332, -923]]],
    ['Grünbach Trail', [-318, -933], [-333, -836], ['Hut Road', [-331, -926], [-350, -836]]],
    ['Nordspitz Spur', [62, -880], [44, -911], ['Hut Road', [62, -880], [36, -880]], ['Stationsweg', [30, -883], [42, -914]]],
    ['Quarry Road', [899, -686], [816, -640], ['Alm Road', [893, -682], [826, -643]]],
    ['Quarry Road', [846, -620], [933, -480], ['Alm Road', [853, -625], [910, -475]]],
    ['Murmelweg', [1079, -802], [1282, -929], ['East Ridge Trail', [1080, -802], [1286, -925]]],
    ['Apfelstrudel', [586, -875], [781, -844], ['Kaiserschmarrn', [620, -875], [783, -838]]],
    ['Apfelstrudel', [541, -798], [658, -733], [549, -798, 558, -792, 565, -784, 572, -775], ['Kaiserschmarrn', [587, -770], [612, -734]], ['Alm Road', [622, -738], [655, -734]]],
    ['Edelweiss', [32, -543], [126, -498], ['Schnitzel', [8, -527], [112, -503]]],
    ['Seeblick', [-1005, -981], [-1036, -812], ['Coastal Trail', [-1014, -964], [-1025, -800]]],
    ['Westgratweg', [-569, -1191], [-584, -1208], ['Grat Trail', [-582, -1177], [-587, -1207]]],
    ['Knob Trail', [-659, 505], [-830, 471], ['Bald Knob Fire Road', [-676, 499], [-831, 471]]],
    ['Bluff Trail', [-1061, 751], [-951, 557], ['Seaward', [-1060, 743], [-951, 546]]],
  ],
};

// Jumps that stay as they are when the rest down a trail are spaced out (calmJumps in world.js), [x, z]: a dare is won off each (dares.js: Grace note, Skip a chapter, Make the news).
export const SPARED = { fourwinds: [[-731.6, -524.6], [-551.7, 1056], [-629.4, 1048.8]] };

// Footbridges and lift towers that stay where they were before the trails were smoothed (both are chosen by the lie of the land): the two ends of each bridge, [x, z, x, z],
// and the towers, [x, z]. A bridge two paces along put its stream's bed under a waterfall, and the fall was gone.
export const SPANS = {
  fourwinds: [[904.8, 235.4, 879.3, 228.6], [1012.4, -233, 1032.7, -239.4], [-306, -10.4, -296.53, -6.02], [136.5, 323.4, 146.6, 344.4], [-114.3, -598.4, -96.4, -597], [516.2, -1035.8, 491.9, -1024.2]],
  driftless: [[-536.2, -346.2, -541.8, -336.6]],
  ridgegap: [[113.1, -325, 103.4, -324.9], [-309.8, -43.2, -315.4, -19.4], [-616.4, 453.2, -589.6, 450.1]],
  paradise: [[248, 339, 256.8, 370.6]],
  bridges: [[514.9, -587, 497, -589.4]],
  highland: [[146.7, 250.4, 142.1, 254.3], [-15, 51.7, -25.2, 57.9]],
  redwood: [[-250.8, -305.9, -253.8, -312.5]],
  strade: [[-980.3, -275.8, -982.1, -269.8], [-387.9, 70.2, -400.4, 75], [591.9, -241.9, 582.71, -245.11]],
};
export const TOWERS_STAY = { fourwinds: [[1211.547, -871.043], [1208.491, -912.393]] };

const SWING = 5;                                       // points either side of a joint that it swings over in
const nearest = (P, x, z) => { let best = Infinity, k = 0; for (let i = 0; i < P.length; i += 2) { const d = (P[i] - x) ** 2 + (P[i + 1] - z) ** 2; if (d < best) { best = d; k = i / 2; } } return k; };
// The place on a line nearest (x, z): [piece, how far along the piece, metres off].
function foot(P, x, z, a = 0, b = P.length / 2 - 1) {
  let best = [a, 0, Infinity];
  for (let i = a; i < b; i++) {
    const dx = P[2 * i + 2] - P[2 * i], dz = P[2 * i + 3] - P[2 * i + 1], t = Math.max(0, Math.min(1, ((x - P[2 * i]) * dx + (z - P[2 * i + 1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(P[2 * i] + dx * t - x, P[2 * i + 1] + dz * t - z);
    if (d < best[2]) best = [i, t, d];
  }
  return best;
}
// Lays them on `paths` ({ name, pts }). Returns [{ p, old: its points before, from, to: the stretch, by number, on: for each point of it [trail, piece, along], or
// null where the way is its own }].
export function relay(paths, list) {
  const line = new Map(paths.map(p => [p, p.pts])), named = n => paths.filter(p => p.name === n).reduce((a, b) => b.pts.length > a.pts.length ? b : a), out = [];
  for (const [name, a, b, ...way] of list) {
    const p = named(name), old = line.get(p), i0 = nearest(old, ...a), i1 = nearest(old, ...b), from = Math.min(i0, i1), to = Math.max(i0, i1), pts = [[old[2 * i0], old[2 * i0 + 1], null, 0]];
    for (const w of way) {
      if (typeof w[0] !== 'string') { for (let i = 0; i < w.length; i += 2) pts.push([w[i], w[i + 1], null, 0]); continue; }
      const q = named(w[0]), Q = line.get(q), s = foot(Q, ...w[1]), e = foot(Q, ...w[2]), u = s[0] + s[1], v = e[0] + e[1], spot = t => { const i = Math.min(Q.length / 2 - 2, Math.floor(t)), f = t - i; return [Q[2 * i] + (Q[2 * i + 2] - Q[2 * i]) * f, Q[2 * i + 1] + (Q[2 * i + 3] - Q[2 * i + 1]) * f, q, t]; };
      pts.push(spot(u));
      if (v > u) for (let i = Math.floor(u) + 1; i < v; i++) pts.push(spot(i)); else for (let i = Math.ceil(u) - 1; i > v; i--) pts.push(spot(i));
      pts.push(spot(v));
    }
    pts.push([old[2 * i1], old[2 * i1 + 1], null, 0]);
    const run = [0]; for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const n = to - from, on = new Array(n + 1).fill(null), P = p.pts.slice();
    for (let k = 1, j = 1; k < n; k++) {
      const s = run.at(-1) * k / n; while (run[j] < s) j++;
      const A = pts[j - 1], B = pts[j], t = (s - run[j - 1]) / (run[j] - run[j - 1] || 1), i = (i0 < i1 ? k : n - k), at = from + i;
      P[2 * at] = A[0] + (B[0] - A[0]) * t; P[2 * at + 1] = A[1] + (B[1] - A[1]) * t;
      if (A[2] && A[2] === B[2]) on[i] = [A[2], A[3] + (B[3] - A[3]) * t];
    }
    // Where it comes off one line and on to another it swings over in a few metres, not on the spot.
    const joint = on.map((o, i) => i && (o?.[0] ?? null) !== (on[i - 1]?.[0] ?? null)), swing = new Set(), last = old.length / 2 - 1;
    joint.forEach((j, i) => { if (j) for (let k = -SWING; k < SWING; k++) if (from + i + k > 0 && from + i + k < last) swing.add(i + k); });
    for (const i of swing) if (i >= 0 && i <= n) on[i] = null;
    for (let pass = 0; pass < 10; pass++) { const was = P.slice(); for (const i of swing) for (const c of [0, 1]) { const at = 2 * (from + i) + c; P[at] = (was[at - 2] + was[at + 2]) / 4 + was[at] / 2; } }
    p.pts = P; out.push({ p, old, from, to, on });
  }
  return out;
}
// Once the other trails' corners have been opened, those that go along with them go where they went.
export function follow(relaid) {
  for (const { p, from, on } of relaid) {
    const P = p.pts.slice();
    on.forEach((o, i) => { if (!o) return; const Q = o[0].pts, k = Math.min(Q.length / 2 - 2, Math.floor(o[1])), t = o[1] - k; for (const c of [0, 1]) P[2 * (from + i) + c] = Math.round((Q[2 * k + c] + (Q[2 * k + 2 + c] - Q[2 * k + c]) * t) * 100) / 100; });
    p.pts = P;
  }
}
