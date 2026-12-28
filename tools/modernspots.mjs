// Looks for where the concrete, glass and turf buildings stand (src/modern.js). `node tools/modernspots.mjs` looks on every island and writes src/modernspots.js; with ids after it only those are
// looked for again; `MAP=paradise node tools/modernspots.mjs` prints one island's best few for each and writes nothing. Each island's list (WISH) is by hand; `take` is which of its best was the one to
// have, picked by looking at them in the game. Run an island again only when check.mjs says something new is in the way of one: the rest of the world is looked at round them.
//   Every one is beside a trail, front to it, on ground nothing has, with a level way in.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(import.meta.url);
// Why each is where it is (Finn, 2026-12-28: "don't place houses totally randomly, build world"):
//   street: glass houses side by side along a road at the edge of a town, [kind, colour] each
//   stop:   umbrellas where people wait: the foot of a lift, a station, a shop
//   works:  the waterworks, by the water it pumps; books: the same building as a town's library
//   home:   a turf house a little way out of town, facing the sun; what is after it is what they do there
// The number at the end is which of its best places to have.
export const WISH = {
  paradise: [['street', [['atrium', 1], ['butterfly', 0]], 0], ['works', 3], ['home', 'pots', 0, 0]], ridgegap: [['works', 0], ['home', 'wool', 1, 0]], bridges: [['home', 'boat', 0, 0], ['stop', 0]],
  fourwinds: [['street', [['atrium', 0], ['butterfly', 1], ['atrium', 2]], 0], ['books', 0], ['stop', 0], ['home', 'bees', 0, 0], ['works', 0]], driftless: [['home', 'bees', 1, 0]],
  fellsisland: [['works', 0], ['home', 'pots', 1, 0]], highland: [['home', 'wool', 1, 0], ['works', 0]], redwood: [['street', [['atrium', 0], ['atrium', 1]], 0], ['home', 'pots', 2, 0]], volcano: [['street', [['butterfly', 0], ['butterfly', 2]], 0], ['stop', 0]],
  strade: [['stop', 0], ['home', 'pots', 0, 0]], fattire: [['stop', 0]], wheelhouse: [['books', 0], ['stop', 0], ['home', 'boat', 2, 0]], homespoke: [['home', 'wool', 2, 0]],
  harvard: [['stop', 0]], dropout: [['street', [['atrium', 1], ['butterfly', 0], ['atrium', 2]], 0], ['stop', 0]], highflange: [['street', [['butterfly', 1], ['atrium', 2]], 0], ['home', 'bees', 0, 0]],
};
const APART = 85;                                                  // m between two of them, where there is the room
if (!process.env.MAP) {
  const { MODERN_SPOTS } = await import('../src/modernspots.js'), out = { ...MODERN_SPOTS }, todo = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(WISH);
  const one = id => new Promise(done => execFile(process.execPath, [here], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, text, err) => { if (e) { console.error(id, err); process.exit(1); } const said = text.trim().split('\n'); out[id] = JSON.parse(said.pop()); console.log(said.join('\n')); done(); }));
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (todo.length) await one(todo.shift()); }));
  writeFileSync(new URL('../src/modernspots.js', import.meta.url), `// Where the buildings of modern.js stand: kind, middle, the way it faces, colour, what it is used for, and the way to it from its trail. Written by tools/modernspots.mjs: change that, not this.\nexport const MODERN_SPOTS = {\n${Object.keys(WISH).filter(id => out[id]?.length).map(id => `  ${id}: [\n${out[id].map(h => `    ${JSON.stringify(h)},`).join('\n')}\n  ],`).join('\n')}\n};\n`);
} else {
  const ID = process.env.MAP, { wholeLand } = await import('./wholeland.mjs'), { world, HERDS, LAIRS } = await wholeLand({ but: ['layModern'] }); HERDS.LAIRS ??= LAIRS;
  const { KIND, placed } = await import('../src/modern.js'), { holds } = await import('./holds.mjs'), { onRun } = await import('../src/pistes.js'), { YEAR_PLACES } = await import('../src/year/places.js'), { KEEP } = await import('./waykeep.mjs');
  const H = await holds(world, HERDS), say = (...a) => console.log(`${ID}:`, ...a); world.feetAt(null);
  // The footpaths and the short cuts worn in the grass, which are only drawn and so are in no list of trails.
  const worn = [...(await import('../src/hikes.js')).treads(), ...(await import('../src/ways.js')).wayTreads(), ...(await import('../src/hobbyTowns.js')).hobbyWays(), ...(await import('../src/toproads.js')).topWays()]; for (const { half, pts } of worn) for (let i = 0; i + 1 < pts.length; i += 2) H.hold(pts[i], pts[i + 1], half + 1.4);
  // Story mode's own places: nothing of ours within sight of a scene's middle, or right by a ride.
  const story = [...Object.values(YEAR_PLACES[ID] ?? {}).flatMap(r => r.route ? r.route.map(([x, z]) => [x, z, 30]) : Number.isFinite(r.x) ? [[r.x, r.z, 60]] : []), ...(KEEP[ID] ?? []).map(([x, z, r]) => [x, z, r + 30])].filter(q => q.every(Number.isFinite));
  // And the light rooms (lightspots.js), which want the country round them empty; the rides through them less so.
  const LIGHTS = await import('../src/lightspots.js').then(q => q.LIGHTS, () => ({})); for (const l of LIGHTS[ID] ?? []) if (l.at) { for (let i = 0; i + 1 < l.at.length; i += 8) story.push([l.at[i], l.at[i + 1], 25]); } else story.push([l.x, l.z, 60]);
  const C = 2, N = Math.ceil(2 * world.HALF / C), memo = new Int8Array(N * N);          // one square: 1 free, 2 not
  const free = (x, z) => {
    const i = Math.floor((x + world.HALF) / C), j = Math.floor((z + world.HALF) / C); if (i < 8 || j < 8 || i >= N - 8 || j >= N - 8) return false; const k = j * N + i;
    if (!memo[k]) { const X = (i + 0.5) * C - world.HALF, Z = (j + 0.5) * C - world.HALF, on = world.surfaceAt(X, Z); let ok = on !== 'water' && on !== 'ice' && on !== 'road' && world.waterAt(X, Z) < 0 && H.free(X, Z) && !H.solid(X, Z) && !onRun(X, Z) && !(world.capAt(X, Z) > 0.3) && !world.CITY?.blocked(X, Z, 1.2);
      if (ok) { const [d, p, n] = world.nearestPath(X, Z); ok = d - (p ? world.halfAt(p, n) : 0) > 2.6; } memo[k] = ok ? 1 : 2; }
    return memo[k] === 1;
  };
  const cables = world.LIFTS.map(l => [...l.from, ...l.to]);
  const offLine = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  const bare = (x, z) => world.height(x, z, false), sees = (x0, z0, y0, x1, z1, y1) => { for (let t = 0.08; t < 0.93; t += 0.07) if (bare(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) > y0 + (y1 - y0) * t) return false; return true; };
  const trunks = new Map(); for (const t of world.TREES) { const k = Math.floor(t[0] / 8) * 65536 + Math.floor(t[1] / 8); trunks.has(k) ? trunks.get(k).push(t) : trunks.set(k, [t]); }
  const treesIn = (x, z, r) => { let n = 0; for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) for (const t of trunks.get(i * 65536 + j) ?? []) if (Math.hypot(t[0] - x, t[1] - z) < r) n++; return n; };
  const kept = [], V = await import('../src/venues.js'), near = (x, z) => world.BUILDINGS.reduce((n, b) => n + (Math.hypot(b.x - x, b.z - z) < 150 ? 1 : 0), 0);
  // Where people wait: [x, z, what it is, how good a place].
  const WAIT = [...world.LIFTS.map(l => [...l.from, `the foot of ${l.name}`, 2]), ...(V.STATION ? [[V.STATION.x, V.STATION.z, 'the station', 3]] : []), ...world.WORKSHOPS.filter(w => !w.hidden).map(w => [w.x, w.z, w.name, 0.5]), ...world.FERRIES.map(f => [...f.a, 'the ferry', 2])];
  // One building of kind k, its way in straight out from the trail at (tx, tz) along (nx, nz), `gap` from the tread's edge; null if there is no room for it. along: the trail's corners either way of it.
  function fit(k, n, p, i, side, gap, twist, more = {}) {
    const S = KIND[k], way = S.ways[0], [cu, cv] = S.off, dx = p.pts[i + 2] - p.pts[i], dz = p.pts[i + 3] - p.pts[i + 1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * side, nz = dx / l * side, half = world.halfAt(p, i), t0 = more.t ?? 0, tx = p.pts[i] + dx * t0, tz = p.pts[i + 1] + dz * t0;
    const a = Math.atan2(-nx, -nz) + twist, s = Math.sin(a), c = Math.cos(a), wu = way?.at[0] ?? 0, wv = way ? way.at[1] : S.d / 2 + cv, ex = tx + nx * (half + gap), ez = tz + nz * (half + gap), x = ex - (c * wu + s * wv), z = ez - (-s * wu + c * wv), at = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    const [mx, mz] = at(cu, cv), R = Math.hypot(S.w, S.d) / 2;
    if (!free(mx, mz) || kept.some(q => Math.hypot(q.x - x, q.z - z) < APART) || story.some(q => Math.hypot(q[0] - mx, q[1] - mz) < q[2] + R) || cables.some(q => offLine(mx, mz, q) < R + 10)) return null;
    let low = Infinity, high = -Infinity;
    for (let u = -S.w / 2 - 1.5; u <= S.w / 2 + 1.5; u += 1.8) for (let v = -S.d / 2 - 1.5; v <= S.d / 2 + 1.5; v += 1.8) { const q = at(cu + u, cv + v); if (!free(...q)) return null; const y = bare(...q); low = Math.min(low, y); high = Math.max(high, y); if (high - low > S.fall[1]) return null; }
    // The way to it: straight from the tread, level enough to ride, with nothing in it.
    const lane = []; let steep = 0, last = null;
    if (way) {
      const w0 = at(way.at[0] + way.out[0] * 1.2, way.at[1] + way.out[1] * 1.2), q1 = [tx + nx * half * 0.4, tz + nz * half * 0.4], long = Math.hypot(w0[0] - q1[0], w0[1] - q1[1]), m = Math.ceil(long / 2.5);
      for (let q = 0; q <= m; q++) { const X = q1[0] + (w0[0] - q1[0]) * q / m, Z = q1[1] + (w0[1] - q1[1]) * q / m, h = bare(X, Z); if (Math.hypot(X - tx, Z - tz) > half + 3.4 && q < m - 1 && !free(X, Z)) return null; if (last !== null) steep = Math.max(steep, Math.abs(h - last) / (long / m)); last = h; lane.push(Math.round(X * 10) / 10, Math.round(Z * 10) / 10); }
      if (steep > 0.2) return null;
    } else {      // (umbrellas have no floor to come up onto: theirs ends in under the three of them)
      const q0 = [tx + nx * half * 0.4, tz + nz * half * 0.4], q1 = at(-2.4, -1), m = Math.ceil(Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / 2.5); for (let q = 0; q <= m; q++) lane.push(Math.round((q0[0] + (q1[0] - q0[0]) * q / m) * 10) / 10, Math.round((q0[1] + (q1[1] - q0[1]) * q / m) * 10) / 10);
    }
    const M = placed(world, { k, x, z, a, n }); if (M.ways.some(w => w.drop > w.L * 0.32 + 0.05 || w.L > 5.5)) return null;       // (every way off it comes down to the ground)
    // How good: seen from along the trail, a view of its own, few trees to come out but some behind it.
    let seen = 0; for (const far of [40, 80, 130, 190]) for (const dir of [-1, 1]) { let j = i, g = 0; while (g < far && j + dir * 2 >= 0 && j + dir * 2 + 1 < p.pts.length) { g += Math.hypot(p.pts[j + dir * 2] - p.pts[j], p.pts[j + dir * 2 + 1] - p.pts[j + 1]); j += dir * 2; } if (g >= far * 0.8 && sees(p.pts[j], p.pts[j + 1], bare(p.pts[j], p.pts[j + 1]) + 1.7, mx, mz, M.y + 3)) { let trees = 0; const X = p.pts[j], Z = p.pts[j + 1]; for (let t = 0.1; t < 0.9; t += Math.min(0.15, 6 / far)) trees += treesIn(X + (mx - X) * t, Z + (mz - Z) * t, 2.5); seen += Math.max(0, 1 - trees / 5); } }
    const trees = treesIn(mx, mz, R); let home = Infinity; for (const b of world.BUILDINGS) home = Math.min(home, Math.hypot(b.x - mx, b.z - mz)); if (home < R + 9) return null;
    const round = treesIn(mx, mz, R + 20) - trees;
    return { k, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, a: Math.round(a * 1000) / 1000, n, lane, mx, mz, at, y: M.y, p: p.name, seen, home, trees, fall: high - low, good: seen * 0.5 - trees * 0.12 + Math.min(round, 8) * 0.12 - (high - low) * 0.6 - steep * 4 - gap * 0.02 + (/road|gravel|paved|brick/.test(p.surface) ? 0.6 : 0) };
  }
  const view = (at, y) => { let sum = 0; for (let t = -1; t <= 1.01; t += 0.5) for (const far of [35, 80, 160]) sum += Math.max(-0.5, Math.min(1, (y + 1.6 - bare(...at(Math.sin(t) * far, -Math.cos(t) * far))) / far * 5)); return sum / 15; };
  // Every place along every trail, a step apart.
  function* along(each = 10) { for (const p of world.PATHS) { if (KEEP.shut.includes(p.name) || p.gap) continue; let g = each; for (let i = 0; i + 3 < p.pts.length; i += 2) { const l = Math.hypot(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]); g += l; if (g < each) continue; g = 0; yield [p, i]; } } }
  const LOOK = {
    street(kinds) {
      const out = [];
      for (const [p, i] of along(12)) { if (world.halfAt(p, i) < 1.1 || near(p.pts[i], p.pts[i + 1]) < 3) continue;
        for (const side of [-1, 1]) for (const gap of [8, 12]) {
          const row = []; let j = i, t = 0;
          for (const [k, n] of kinds) {      // each next lot 21.5 m on along the road
            if (row.length) { let go = 21.5; while (go > 0 && j + 3 < p.pts.length) { const l = Math.hypot(p.pts[j + 2] - p.pts[j], p.pts[j + 3] - p.pts[j + 1]), left = l * (1 - t); if (left > go) { t += go / l; go = 0; } else { go -= left; j += 2; t = 0; } } if (go > 0) break; }
            const f = fit(k, n, p, j, side, gap, 0, { t }); if (!f || row.some(q => Math.hypot(q.mx - f.mx, q.mz - f.mz) < 19.5)) break; row.push(f);
          }
          if (row.length === kinds.length) { const h = Math.min(...row.map(f => f.home)); if (h < 110) out.push({ score: row.reduce((q, f) => q + f.good, 0) / row.length + Math.min(near(row[0].mx, row[0].mz), 14) * 0.2 - Math.max(0, h - 45) / 25, row, why: `${near(row[0].mx, row[0].mz)} houses near, the nearest ${h.toFixed(0)} m` }); }
        } }
      return out;
    },
    stop() { const out = []; for (const [p, i] of along(5)) { const w = WAIT.filter(q => Math.hypot(q[0] - p.pts[i], q[1] - p.pts[i + 1]) < 55); if (w.length) for (const side of [-1, 1]) for (const gap of [2.5, 5, 9]) for (const tw of [0, 0.5, -0.5]) { const f = fit('umbrellas', 0, p, i, side, gap, tw); if (f) { const [d, q] = w.map(q => [Math.hypot(q[0] - f.mx, q[1] - f.mz) - q[3] * 8, q]).sort((a, b) => a[0] - b[0])[0]; out.push({ score: f.good + q[3] - Math.max(0, d - 14) / 8, row: [f], why: `${(d + q[3] * 8).toFixed(0)} m from ${q[2]}` }); } } } return out; },
    works(use = 'pumps') { const out = []; for (const [p, i] of along()) for (const side of [-1, 1]) for (const gap of [6, 10, 15, 22]) for (const tw of [0, 0.4, -0.4]) { const f = fit('works', 0, p, i, side, gap, tw); if (!f) continue; let wet = 0, first = 99; for (let v = 10; v < 60; v += 3) for (const u of [-12, 0, 12]) if (world.waterAt(...f.at(u, -v)) >= 0) { wet++; first = Math.min(first, v); } if (!wet) continue; f.use = use; out.push({ score: f.good + view(f.at, f.y + 3.8) * 1.5 + wet * 0.09 - Math.max(0, first - 14) / 7, row: [f], why: `water ${first} m behind it` }); } return out; },
    books() { const out = []; for (const [p, i] of along()) { if (world.halfAt(p, i) < 1.1 || near(p.pts[i], p.pts[i + 1]) < 5) continue; for (const side of [-1, 1]) for (const gap of [6, 10, 15]) for (const tw of [0, 0.3, -0.3]) { const f = fit('works', 0, p, i, side, gap, tw); if (f) { f.use = 'library'; out.push({ score: f.good + Math.min(near(f.mx, f.mz), 20) * 0.18 - Math.max(0, f.home - 35) / 18, row: [f], why: `${near(f.mx, f.mz)} houses near, the nearest ${f.home.toFixed(0)} m` }); } } } return out; },
    home(use, n) { const out = []; for (const [p, i] of along()) for (const side of [-1, 1]) for (const gap of [10, 16, 24]) for (const tw of [0, 0.5, -0.5]) { const f = fit('crescent', n, p, i, side, gap, tw); if (!f || f.home < 45 || f.home > 420) continue; f.use = use; let wet = 99; for (let q = 0; q < 24; q++) for (const r of [20, 35, 50]) if (world.waterAt(f.mx + Math.sin(q * 0.262) * r, f.mz + Math.cos(q * 0.262) * r) >= 0) wet = Math.min(wet, r); out.push({ score: f.good + Math.cos(f.a) * 1.2 - Math.abs(f.home - 140) / 90 + (use === 'boat' ? (99 - wet) / 15 : wet < 99 ? 0.8 : 0), row: [f], why: `facing ${Math.cos(f.a) > 0.5 ? 'the sun' : 'away'}, the next house ${f.home.toFixed(0)} m off${wet < 99 ? `, water ${wet} m` : ''}` }); } return out; },
  };
  for (const [what, ...w] of WISH[ID]) {
    const take = w.at(-1), found = LOOK[what](...w.slice(0, -1)).sort((a, b) => b.score - a.score), best = []; for (const f of found) if (!best.some(b => Math.hypot(b.row[0].x - f.row[0].x, b.row[0].z - f.row[0].z) < 60)) { best.push(f); if (best.length > 5) break; }
    if (!best.length) { say(what, 'NOWHERE'); continue; }
    best.forEach((f, i) => say(`${what} ${i === take ? '*' : ' '}${i} ${f.score.toFixed(1)} at ${f.row[0].x}, ${f.row[0].z} by ${f.row[0].p}: seen ${f.row[0].seen.toFixed(1)}, trees ${f.row[0].trees}, fall ${f.row[0].fall.toFixed(1)}; ${f.why}`));
    for (const { k, x, z, a, n, lane, use } of best[Math.min(take, best.length - 1)].row) kept.push({ k, x, z, a, n, ...(use && { use }), ...(lane && { lane }) });
  }
  console.log(JSON.stringify(kept));
}
