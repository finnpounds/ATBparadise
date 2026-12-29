// The ski runs beside the lifts (Finn, 2026-12-26), found on the finished land and written to src/skiruns.js: `node tools/skiruns.mjs` does every island where snow lies
// and prints what it found (a process each, some seconds); `MAP=fourwinds node tools/skiruns.mjs` prints one island's and writes nothing. Run it again after a lift, a
// building or a rock moves (check.mjs says when a run is blocked).
//
// Beside the runs, for each lift, a powder line too (Finn, 2026-12-26: "ski some powder and pillows"): the same search, asked to stay clear of the run and the lift and to like it steep.
// The snow and the pillows on it are powder.js's; only the middle of it is written here.
//
// How one is found: a grid down the lift's line and WIDE to both sides of it, and the cheapest way down it. Rocks, buildings, water, roads, cliffs, side slopes and going
// uphill cost a lot; trees a little, since they can be felled (pistes.js cutRuns). Then it is evened out and moved to the middle of the room there is. The costs are guesses.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';

const STEP = 6, WIDE = 96, HALF = 9, AWAY = 11, LEAST = 2.6;     // m: the grid; how far from the line; half a run (60 ft in all: a narrow one, as in New England); clear of the towers; the least room to a side
const POW = { half: 7, off: 24, steep: 0.24, long: 70 };   // half a powder line; how far from the middle of a run; the least it falls, as a slope; the least long
const here = fileURLToPath(import.meta.url);

if (!process.env.MAP) {
  const { OPEN } = await import('../src/maps.js'), out = {}, todo = [...OPEN];
  const one = id => new Promise(done => execFile(process.execPath, [here], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, text, err) => { if (e) { console.error(id, err); process.exit(1); } const [json, ...said] = text.trim().split('\n').reverse(); if (said.length) console.log(said.reverse().join('\n')); out[id] = JSON.parse(json); done(); }));
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (todo.length) await one(todo.shift()); }));
  const text = kind => OPEN.filter(id => out[id][kind].length).map(id => `  ${id}: [\n${out[id][kind].map(r => `    { n: ${JSON.stringify(r.n)}, w: ${r.w}, pts: [${r.pts.join(', ')}] },`).join('\n')}\n  ],`);
  writeFileSync(new URL('../src/skiruns.js', import.meta.url), `// The ski runs beside the lifts, from the top down: name, half its width (m) and the middle of it as x, z, x, z. Written by tools/skiruns.mjs: change that, not this.\nexport const RUNS = {\n${text('runs').join('\n')}\n};\n// And the powder lines (powder.js), the same way.\nexport const LINES = {\n${text('lines').join('\n')}\n};\n`);
} else {
  const world = await import('../src/world.js'), venues = await import('../src/venues.js');
  const { CAMPSITES } = await import('../src/camp.js'), { layLand } = await import('./golfland.mjs'), { golfKeep, paintKeep, bigKeep } = await import('../src/golfkeep.js'), { openViews } = await import('../src/viewpoints.js');
  const { layField, layBig, PAINT } = await import('../src/paintball.js'), { layLegends } = await import('../src/legends.js'), { layFills } = await import('../src/fills.js'), { findHerds, herdsKeepOff } = await import('../src/herds.js');
  const { biomeAt } = await import('../src/biomes.js'), { fitLifts } = await import('../src/liftlines.js'), { seasonAt } = await import('../src/seasons.js'), { CLIMATE } = await import('../src/climate.js'), { seasonHere } = await import('../src/zones.js');
  const white = pts => { const i = pts.length >> 1; let m = 0; for (let t = 0; t < 12; t += 0.25) m = Math.max(m, seasonHere(t, ...pts[i]).snow); return m; };   // the most snow that ever lies half way down: Four Winds' south has none to speak of
  let snow = 0; for (let t = 0; t < 12; t += 0.25) snow = Math.max(snow, seasonAt(t, CLIMATE).snow);
  const { PLATEAUS } = await import('../src/plateaus.js');      // High Flange has three of its own and chairs without one
  const lifts = world.LIFTS.filter(l => !l.boat && l.kind !== 'cable'), runs = [], lines = [];
  if (snow > 0.5 && lifts.length) {
    await layLand(CAMPSITES); lifts.splice(0, 99, ...world.LIFTS.filter(l => !l.boat && l.kind !== 'cable'));                             // the land as main.js lays it
    const HERDS = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
    venues.layGolf(golfKeep()); openViews(golfKeep()); layField(paintKeep(HERDS));
    const LAIRS = layLegends(world, biomeAt, [...golfKeep(), ...HERDS.map(h => [h.x, h.z, 40]), ...(PAINT ? [[PAINT.x, PAINT.z, 40]] : [])]);
    layFills(); layBig(bigKeep(HERDS, LAIRS)); fitLifts();
    const woods = new Map(), W = 6, wood = (x, z) => Math.round(x / W) * 100003 + Math.round(z / W);
    for (const [x, z] of world.TREES) woods.set(wood(x, z), (woods.get(wood(x, z)) ?? 0) + 1);
    world.clearTrees(() => true);
    const trees = (x, z) => woods.get(wood(x, z)) ?? 0;
    const own = (world.PISTES ?? []).map(p => ({ pts: p.pts, own: true }));             // an island with runs of its own (the skate island) keeps them
    runs.push(...own); for (const l of lifts) { if (own.length && (!PLATEAUS.laid || own.some(p => l.stops.some(q => Math.hypot(p.pts[0] - q.x, p.pts[1] - q.z) < 45)))) continue; const r = search(l, trees); if (r) runs.push(r); }
    for (const l of lifts) { const r = search(l, trees, true); if (r) lines.push(r); }
  }
  const NOT = { highflange: ['Derailleur Run', 'Derailleur Pillows', 'Town Run', 'Freehub Run', 'Crank Run'] }[world.MAP_ID ?? process.env.MAP] ?? [];   // skied by check.mjs's skier into the road's slot in the rock, into something in town, off the sea cliff at 60 degrees, and down 50 degrees into a chair's hut
  console.log(JSON.stringify({ runs: runs.filter(r => !r.own && !NOT.includes(r.n)), lines: lines.filter(r => !NOT.includes(r.n)) }));

  // Everything of the runs and the lines so far, and how far (x, z) is from it.
  function beside(x, z) { let d = 1e9; for (const r of [...runs, ...lines]) for (let i = 0; i < r.pts.length; i += 2) d = Math.min(d, Math.hypot(r.pts[i] - x, r.pts[i + 1] - z)); return d; }
  function search(l, trees, pow = false) {
    const HALF = pow ? POW.half : 9;
    const a = l.stops?.[0], b = l.stops?.at(-1); if (!a || a === b) return null;
    const [lo, hi] = world.height(b.x, b.z) > world.height(a.x, a.z) ? [a, b] : [b, a];
    const len = Math.hypot(hi.x - lo.x, hi.z - lo.z); if (len < 90) return null;
    const ux = (lo.x - hi.x) / len, uz = (lo.z - hi.z) / len, N = Math.round(len / STEP), M = Math.round(WIDE / STEP), W = 2 * M + 1;
    const at = (i, j) => [hi.x + ux * i * STEP - uz * (j - M) * STEP, hi.z + uz * i * STEP + ux * (j - M) * STEP], stuck = (x, z, body) => !!world.blocked(x, z, 0.3, undefined, body);
    const H = new Float32Array((N + 1) * W), bad = new Float32Array((N + 1) * W);
    for (let i = 0; i <= N; i++) for (let j = 0; j < W; j++) {
      const [x, z] = at(i, j), k = i * W + j; H[k] = world.height(x, z);
      const ends = Math.min(i, N - i) * STEP, v = Math.abs(j - M) * STEP; let c = ends > 24 && v < AWAY ? 14 : 0;
      if (Math.abs(x) > world.HALF - 20 || Math.abs(z) > world.HALF - 20) c += 1e4;
      const s = world.surfaceAt(x, z);
      if (s === 'water' || s === 'ice') c += 900; else if (s === 'road') c += 25;
      c += Math.min(6, trees(x, z) * (pow ? 0.4 : 1.5));
      if (pow && ends > 18) c += 9 * Math.max(0, 1 - beside(x, z) / POW.off) * 6 + (v < 20 ? 8 : 0);
      if (stuck(x, z, 3.2)) c += 60; for (let q = 0; q < 8; q++) if (stuck(x + Math.cos(q * Math.PI / 4) * 5.5, z + Math.sin(q * Math.PI / 4) * 5.5, 2)) c += 7;
      bad[k] = c;
    }
    // How lumpy and how steep across: the ground beside each point.
    const rough = (i, j) => { const k = i * W + j, n = i > 0 ? H[k - W] : H[k], m = i < N ? H[k + W] : H[k], p = j > 0 ? H[k - 1] : H[k], q = j < W - 1 ? H[k + 1] : H[k]; return [Math.abs(n + m - 2 * H[k]) / STEP, Math.abs(q - p) / (2 * STEP), Math.abs(p + q - 2 * H[k]) / STEP]; };
    for (let i = 1; i < N; i++) for (let j = 1; j < W - 1; j++) { const [lump, side, ridge] = rough(i, j); bad[i * W + j] += pow ? 12 * Math.max(0, lump - 0.3) + 16 * Math.max(0, side - 0.25) : 26 * Math.max(0, lump - 0.12) + 30 * Math.max(0, side - 0.16) + 14 * Math.max(0, ridge - 0.15); }
    const cost = new Float32Array(bad.length).fill(1e9), from = new Int32Array(bad.length).fill(-1); cost[M] = 0;
    // Down the line row by row, any of five columns to the next: a run never turns back up, so one pass finds the cheapest.
    for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) {
      const k = i * W + j; if (cost[k] > 1e8) continue;
      for (let d = -2; d <= 2; d++) {
        const q = j + d; if (q < 0 || q >= W) continue;
        const to = k + W + d, run = STEP * Math.hypot(1, d), fall = (H[k] - H[to]) / run, was = from[k] >= 0 ? k - W - from[k] : 0;   // how the last step went across
        const c = cost[k] + run * 0.25 + bad[to] + 45 * Math.max(0, -fall) + 40 * Math.max(0, fall - (pow ? 0.8 : 0.42)) + (pow ? 14 * Math.max(0, 0.45 - fall) : 6 * Math.max(0, 0.08 - fall)) + 2.2 * (d + was) ** 2;
        if (c < cost[to]) { cost[to] = c; from[to] = k; }
      }
    }
    let k = N * W + M, pts = [];
    while (k >= 0) { pts.unshift(at(Math.floor(k / W), k % W)); k = from[k]; }
    const even = n => { while (n--) pts = pts.map((p, i) => i && i < pts.length - 1 ? [0, 1].map(k => (pts[i - 1][k] + 2 * p[k] + pts[i + 1][k]) / 4) : p); };
    even(10);
    // Into the middle of the room there is, with what still stands left to one side.
    const side = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const room = (p, [sx, sz], k) => { let v = 0; while (v < HALF && !stuck(p[0] + sx * k * v, p[1] + sz * k * v, 1.1)) v += 0.75; return v; };
    for (let n = 0; n < 70; n++) {
      pts = pts.map((p, i) => { if (i < 3 || i > pts.length - 4) return p; const s = side(i); let r = room(p, s, 1), l = room(p, s, -1), d = (r - l) * 0.2; if (!r && !l) { const hit = world.blocked(p[0], p[1], 0.3, undefined, 3); d = hit ? 1.5 * Math.sign(hit[0] * s[0] + hit[1] * s[1] || 1) : 0; } return [p[0] + s[0] * d, p[1] + s[1] * d]; });
      even(1);
    }
    if (pow) pts = steepest(pts); if (!pts) return null;
    const wide = pts.map((p, i) => { const s = side(i); return [room(p, s, 1), room(p, s, -1)]; }).slice(3, -3), drop = world.height(...pts[0]) - world.height(...pts.at(-1)), sum = wide.map(w => w[0] + w[1]).sort((a, b) => a - b);
    let long = 0, up = 0, was = null, roads = 0; for (let i = 1; i < pts.length; i++) { long += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); up += Math.max(0, world.height(...pts[i]) - world.height(...pts[i - 1])); const wet = world.surfaceAt(...pts[i]); if (wet === 'road') roads++; if (wet === 'water') was = 'water'; }
    const why = drop < 12 ? 'no drop' : was ? 'water' : Math.min(...wide.flat()) < LEAST ? 'blocked' : up > drop * 0.25 ? 'too much uphill' : roads > pts.length * 0.12 ? 'along a road' : white(pts) < 0.4 ? 'no snow' : pow && drop > long * 0.72 ? 'a cliff' : '';
    console.log(`${world.MAP_ID ?? process.env.MAP} ${l.name}${pow ? ', powder' : ''}: ${Math.round(long)} m, ${Math.round(drop)} m down, ${up.toFixed(1)} m up, width least ${sum[0]?.toFixed(1)} middle ${sum[sum.length >> 1]?.toFixed(1)}${why ? ` LEFT OUT: ${why}` : ''}`);
    return why ? null : { n: `${l.name.replace(/ (Express|Gondola|Chair|T-bar)$/, '')} ${pow ? 'Pillows' : 'Run'}`, w: HALF, pts: pts.flat().map(v => Math.round(v * 10) / 10) };
  }
  // The longest piece of it that is steep all along, clear of the runs and with room: what comes before and after is skied through the woods.
  function steepest(pts) {
    const ok = pts.map((p, i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return (world.height(...a) - world.height(...b)) / d > POW.steep && beside(...p) > POW.off - 6 && !world.blocked(p[0], p[1], 0.3, undefined, 2.8) && !['road', 'water', 'ice'].includes(world.surfaceAt(...p)); });
    let best = [0, 0]; for (let i = 0; i < pts.length; i++) { let j = i, miss = 0; while (j < pts.length && (ok[j] || ++miss < 3 && ok[j + 1])) j++; if (j - i > best[1] - best[0]) best = [i, j]; }
    const cut = pts.slice(...best); let long = 0; for (let i = 1; i < cut.length; i++) long += Math.hypot(cut[i][0] - cut[i - 1][0], cut[i][1] - cut[i - 1][1]);
    return long < POW.long ? null : cut;
  }
}
