// Where one trail ran through another's hairpins (Finn, 2026-12-29, of The Big Ring: "some hairpin networks intersect others and make traversal and
// biek descents brutal"), it now goes along on the other's tread until the two part for good, so there is one set of bends and not two or three laid over
// each other. No rendering, no dice; openTrails in world.js uses it, before the corners are opened.
//   [trail, [x, z] where it leaves its old line, [x, z] where it is back on it, ...the way between]
// Each piece of the way is [another trail, [x, z] where it joins it, [x, z] where it leaves it] or points of its own, x, z, x, z. The trail keeps as many
// points as it had, in order: riders and sprints know them by number.
export const RELAID = {
  fourwinds: [
    ['Quarry Road', [841, -611], [745, -629], [837.5, -614.5, 832, -619.5, 825, -623.5, 812, -624, 798, -622, 785, -619.5, 772, -618.5, 760, -619, 751, -619.8, 744.5, -621.8, 742, -625.3]],
    ['Shiosai Lane', [1261.9, 200.1], [1256.9, 311.9], ['The Big Ring', [1261.9, 200.1], [1251.1, 312.7]]],
    ['Shiosai Lane', [1267, 291], [1277, 281], [1269.5, 287, 1273, 283.8]],
    ['Bamboo Loop', [1393, 73], [1402, 80], [1394.5, 75.8, 1397.5, 78.5]],
    ['Krampus', [-643, -1021], [-627, -975], ['Obergrat Trail', [-643, -1020], [-619, -990]], [-616.6, -987, -615.4, -983.5, -617, -980.6, -620.5, -978.4]],
    ['Grünbach Trail', [73, -857], [4, -812], ['Alm Road', [75, -858], [11, -826.5]], [9, -821, 8, -816]],
    ['Grünbach Trail', [-204, -911], [-217, -896], [-208, -910.5, -212, -908.5, -214.5, -905, -216, -901]],
    ['Grünbach Trail', [-205, -639], [-201, -630], [-207, -637.6, -207.2, -635, -205, -632]],
    ['Gooseneck', [943, 777], [935, 774], [942, 780.5, 939.8, 782, 937.3, 781, 936, 778]],
    ['Petrified Dunes', [941, 689], [933, 692], [941.5, 692, 940.5, 694.3, 938, 694.8]],
    ['Tea Garden Trail', [1135, 962], [1132, 956], [1134, 962.5, 1132, 963, 1130.4, 961.5, 1130.2, 959]],
    ['Whaleback', [1156, 954], [1160, 957], [1160, 952.3, 1163, 951.6, 1164.6, 953, 1163.6, 955]],
    ['Tea Garden Trail', [1138, 945], [1138, 938], [1140.5, 943.8, 1143, 942.2, 1144.3, 940, 1143.3, 937.8, 1140.8, 937.2]],
    ['Fog Ridge Fire Road', [-740.5, -285.1], [-821.7, -336.3], ['Headlands Road', [-739.2, -290.3], [-822, -331.7]]],
    ['Sunflower Road', [-526.5, 45.2], [-498.8, 13.7], ['Coast Road', [-521.3, 46.9], [-497.1, 19.3]]],
    ['Rimrock Road', [-864.4, 1147.6], [-803.4, 1213.2], ['The Big Ring', [-868.3, 1152.5], [-799.1, 1208.9]]],
    ['Grünbach Trail', [-271.5, -404.4], [-289.1, -376.4], ['Chemin des Vignes', [-269.9, -401.1], [-288.5, -379.2]]],
    ['Momiji Lane', [1316.1, 600.5], [1329.3, 694.1], ['The Big Ring', [1322, 598.9], [1323.8, 692.6]]],
    ['Petrified Dunes', [444.4, 618.7], [603.4, 618], ['Firefly Lane', [444.9, 614.8], [600.4, 617.7]]],
    ['Apple Cut', [547.2, 184.8], [537.3, 213.2], ['Lavender Lane', [543.2, 185.2], [534.7, 211.1]]],
    ['Poppy Line', [-652.4, -108.2], [-691.4, -111.2], ['Fog Ridge Fire Road', [-652.1, -111.6], [-691.4, -111.2]]],
    ['Poppy Line', [-390.2, -65.9], [-400.9, -75.1], ['Sunflower Road', [-388.5, -68.6], [-399.8, -76.5]]],
    ['Maple Run', [1267.1, 381.3], [1261.7, 404.7], ['The Big Ring', [1262.4, 382.1], [1266.6, 403.7]]],
    ['Fog Cove', [-970, 326.3], [-962.9, 353.7], ['Harbour Road', [-970, 326.3], [-959.8, 352.1]]],
    ['Olive Road', [-434.2, 75.6], [-446.7, 53.9], ['Coast Road', [-429.1, 72.4], [-443, 51.4]]],
    ['Snake Run', [565.8, 621.5], [600.4, 617.7], ['Petrified Dunes', [565.8, 617.7], [600.4, 617.7]]],
    ['Grat Trail', [-581.8, -1136], [-606.3, -1125.2], ['Summit Road', [-582.4, -1132.2], [-602.1, -1124.4]]],
    ['Obergrat Trail', [-377.2, -799], [-367.5, -826.9], ['Summit Road', [-377.2, -799], [-362.9, -825.3]]],
    ['Spiegelweg', [-369.7, -1107.5], [-333.7, -1024.3], ['Summit Road', [-367.4, -1112.1], [-333.7, -1024.2]]],
    ['Schnitzel', [95.5, -283.2], [78.8, -258.4], ['Edelweiss', [98.4, -281], [82.2, -256.9]]],
    ['Kaiserschmarrn', [461.3, -755.1], [503.8, -731.5], ['Alm Road', [461.6, -750], [504.6, -736.3]]],
    ['Fox Shrine Trail', [1205.6, -488.8], [1230.6, -489.8], ['Paddy Walls', [1205.7, -487.6], [1230.6, -489.8]]],
    ['Bamboo Loop', [1263.1, 277.6], [1259.9, 314.9], ['Shiosai Lane', [1263.6, 281.3], [1260.1, 313.7]]],
    ['Sakura Riverwalk', [1054.6, 106.2], [1051.7, 130.2], ['Momiji Lane', [1050.7, 107.3], [1055.8, 129.5]]],
    ['Sakura Riverwalk', [719, 275.5], [569.4, 285.1], ['Lavender Lane', [719.3, 279.8], [570.3, 280.9]]],
    ['Tea Garden Trail', [1287.3, 583.5], [1347.4, 658.1], ['Maple Run', [1285.9, 585.5], [1348.4, 656.9]]],
    ['Beach Steps', [1289.7, 498.8], [1270.9, 402.3], ['The Big Ring', [1289.7, 498.8], [1266.5, 403.2]]],
    ['Mill Race', [-953.5, 261.1], [-967.8, 328.4], ['Harbour Road', [-956.6, 260], [-969.3, 328.8]]],
    ['Whaleback', [1105.9, 1009.5], [1130.3, 967.8], ['Tea Garden Trail', [1105.1, 1006.5], [1130.8, 966.7]]],
    ['Red Ledge', [130, 850], [151, 899.8], ['Whaleback', [130, 850], [154.5, 898.7]]],
    ['Slickrock Loop', [47.8, 581.6], [-73.7, 612.9], ['Canyon Road', [47.8, 581.6], [-69.3, 615.9]]],
    ['Dry Wash', [-36.6, 599], [-3.1, 649.4], ['Canyon Road', [-35.4, 602.8], [-2.1, 644.5]]],
    ['Dry Wash', [-158.4, 649.6], [-188.4, 647.6], ['Slickrock Loop', [-159.1, 646.5], [-188.4, 647.5]]],
    ['Arroyo', [116.6, 567.8], [-9.1, 599.1], ['Canyon Road', [113.7, 566.2], [-10.6, 594.5]]],
    ['Arroyo', [263.2, 622.1], [348.4, 618.4], ['Petrified Dunes', [263.5, 619.2], [348.4, 618.4]]],
    ['Coconut Run', [-1330, -286.2], [-1336.8, -244.7], ['The Big Ring', [-1325, -284.7], [-1336.7, -244.7]]],
    ['Stairsteps', [-786.6, -204.3], [-805.7, -177.5], ['Fog Ridge Fire Road', [-784.7, -201.6], [-802.5, -177.9]]],
    ['Höhenweg', [-299.3, -616.7], [-198, -603.7], ['Grünbach Trail', [-298.9, -613.8], [-197.7, -606.5]]],
    ['Höhenweg', [60.7, -577.5], [98.7, -567.5], ['Schnitzel', [60.9, -579.9], [96.7, -566]]],
    ['Headlands Road', [-1033.5, -276.3], [-1037.2, -289.3], [-1031.2, -277.5, -1029.4, -279.5, -1028.6, -282, -1028.8, -284.7, -1030.1, -287, -1032.1, -288.7, -1034.6, -289.5]],
    ['Grünbach Trail', [-149.2, -921.2], [-143.8, -914.8], [-147.8, -922, -146.1, -922.2, -144.6, -921.7, -143.3, -920.7, -142.5, -919.3, -142.3, -917.6, -142.8, -916.1]],
    ['Grünbach Trail', [-176.8, -613], [-177.3, -605.2], [-175.3, -612.6, -174.1, -611.7, -173.4, -610.4, -173.2, -608.9, -173.5, -607.4, -174.5, -606.2, -175.8, -605.4]],
    ['Momiji Lane', [1054.8, 541.1], [1061.1, 551.3], [1053.1, 542.7, 1052.1, 544.8, 1052, 547.2, 1052.8, 549.4, 1054.4, 551.1, 1056.6, 552, 1058.9, 552.1]],
    ['Tea Garden Trail', [1188.4, 991.7], [1183.2, 987.7], [1187.4, 992.5, 1186.2, 993, 1184.9, 992.9, 1183.8, 992.3, 1183, 991.3, 1182.5, 990.1, 1182.6, 988.8]],
    ['Firefly Lane', [450.9, 588.6], [452.5, 600], [448.8, 589.3, 447.1, 590.8, 446.1, 592.9, 446, 595.1, 446.7, 597.2, 448.2, 598.9, 450.3, 599.9]],
    ['Firefly Lane', [458.5, 604.5], [461.2, 615.6], [456.5, 605.4, 455, 607.1, 454.2, 609.2, 454.3, 611.4, 455.2, 613.4, 456.9, 614.9, 459, 615.7]],
    ['Whaleback', [1156.9, 994.2], [1164.3, 996.1], [1157.5, 992.9, 1158.7, 991.9, 1160.1, 991.4, 1161.5, 991.5, 1162.9, 992.1, 1163.9, 993.2, 1164.4, 994.6]],
    ['Arroyo', [134.4, 557.3], [131.7, 564.8], [135.7, 558.1, 136.7, 559.4, 137, 560.9, 136.8, 562.4, 136, 563.7, 134.7, 564.7, 133.2, 565]],
  ],
};

// Jumps that stay as they are when the rest down a trail are spaced out (calmJumps in world.js), [x, z]: a dare is won off each (dares.js: Grace note, Skip a chapter, Make the news).
export const SPARED = { fourwinds: [] };

// Footbridges and lift towers that stay where they were before the trails were smoothed (both are chosen by the lie of the land): the two ends of each bridge, [x, z, x, z],
// and the towers, [x, z]. A bridge two paces along put its stream's bed under a waterfall, and the fall was gone.
export const SPANS = {
  fourwinds: [],
  driftless: [[-536.2, -346.2, -541.8, -336.6]],
  ridgegap: [[113.1, -325, 103.4, -324.9], [-309.8, -43.2, -315.4, -19.4], [-616.4, 453.2, -589.6, 450.1]],
  paradise: [[248, 339, 256.8, 370.6]],
  bridges: [[514.9, -587, 497, -589.4]],
  highland: [[146.7, 250.4, 142.1, 254.3], [-15, 51.7, -25.2, 57.9]],
  redwood: [[-250.8, -305.9, -253.8, -312.5]],
  strade: [[-980.3, -275.8, -982.1, -269.8], [-387.9, 70.2, -400.4, 75], [591.9, -241.9, 582.71, -245.11]],
};
export const TOWERS_STAY = { fourwinds: [] };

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
  const line = new Map(paths.map(p => [p, p.pts])), off = (p, at) => at.reduce((s, q) => s + foot(line.get(p), ...q)[2], 0),   // of a trail in several pieces, the piece that runs by both places
    named = (n, ...at) => paths.filter(p => p.name === n).reduce((a, b) => off(b, at) < off(a, at) - 0.5 || Math.abs(off(b, at) - off(a, at)) <= 0.5 && b.pts.length > a.pts.length ? b : a), out = [];
  for (const [name, a, b, ...way] of list) {
    const p = named(name, a, b), old = line.get(p), i0 = nearest(old, ...a), i1 = nearest(old, ...b), from = Math.min(i0, i1), to = Math.max(i0, i1), pts = [[old[2 * i0], old[2 * i0 + 1], null, 0]];
    for (const w of way) {
      if (typeof w[0] !== 'string') { for (let i = 0; i < w.length; i += 2) pts.push([w[i], w[i + 1], null, 0]); continue; }
      const q = named(w[0], w[1], w[2]), Q = line.get(q), s = foot(Q, ...w[1]), e = foot(Q, ...w[2]), u = s[0] + s[1], v = e[0] + e[1], spot = t => { const i = Math.min(Q.length / 2 - 2, Math.floor(t)), f = t - i; return [Q[2 * i] + (Q[2 * i + 2] - Q[2 * i]) * f, Q[2 * i + 1] + (Q[2 * i + 3] - Q[2 * i + 1]) * f, q, t]; };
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

// The Big Ring's coast road came down walls to bridges at the water (2026-12-29: 80 ft in 65 ft of road), so its bridges leave from the clifftops now (`raiseSpans` in world.js, before the corners are opened).
//   [where the bridge began, where it ended, where it begins now, where it ends now], [x, z] each; the new ends lie on the road.
export const HIGHER = {
  fourwinds: [
    [[-715.6, 1281.9], [-668.8, 1302], [-744.7, 1266.3], [-611.2, 1317.8]],
    [[1301.8, -746.5], [1284.9, -791.3], [1316, -713.4], [1267.3, -815.5]],
    [[687.5, -1332.8], [663.9, -1345.3], [770.3, -1297.7], [611.9, -1380.8]],
    [[399.4, -1426.7], [236.1, -1436.4], [447.2, -1422.8], [158.6, -1444.1]],
    [[-24.6, -1465.8], [-51.4, -1462.8], [2.2, -1468.7], [-87.1, -1458.4]],
    [[-842.4, -1193.4], [-862.8, -1175.6], [-813.9, -1215.3], [-918.5, -1126]],
    [[-1044.1, -946.3], [-1256.7, -932.4], [-1035.4, -947.2], [-1262.7, -932]],
    [[-1217.1, 1140.4], [-896.2, 1148.8], [-1217.1, 1140.4], [-882, 1149]],
  ],
};
// Stretches of road cut to one even grade through what stood in their way: [road, [x, z] it begins, [x, z] it ends]. The first is a rock 280 ft high across the coast road: it goes through in a cutting.
export const LEVELED = {
  fourwinds: [
    ['The Big Ring', [1155, -966], [1099, -1014]],
    ['The Big Ring', [-1012.3, -977.9], [-1035.4, -947.2]],
    ['The Big Ring', [1042.7, -1067.7], [1000.5, -1128.3]],
    ['The Big Ring', [990.2, -1139.2], [947.4, -1176]],
    ['The Big Ring', [69.5, -1455.2], [38.4, -1463.6]],
    ['Keyway Road', [343.4, -974.7], [340.4, -986]],
    ['Keyway Road', [324.4, -997.5], [308, -1006]],
    ['Keyway Road', [253.1, -1023.4], [244.5, -1051.8]],
    ['Bald Knob Fire Road', [-963.6, 515.1], [-943.6, 587.6]],
    ['Rimrock Road', [-881.6, 1130.5], [-825.1, 1186.1]],
    ['Hut Road', [-155.2, -932.7], [-201.5, -952.8]],
  ],
};
