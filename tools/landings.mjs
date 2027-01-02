// Works out src/landspots.js: how the land round each lift's landing is eased (src/landings.js). Run it again after a map with lifts on it is redrawn.
// It needs the finished game, which only a browser lays whole, so first dump it: open the game at ?test&map=<map> (and again in Story mode, ?test&year=..., or at ?hurry, for what only they put there),
// paste tools/landdump.js in the console, and save what it returns as <dir>/x-<map>.json (Explore), y-<map>.json (Story mode), h-<map>.json (No Hurry). Then:
//   node tools/landings.mjs <dir> [map ...]
// It says for each landing how steep the ground round it was and is, and what would not let it be eased more. <dir>/drawn-<map>.json, if it is there, is [x, z] of anything else that must keep its ground.
import fs from 'fs';
import { SPOTS as CROSSINGS } from '../src/crossings.js';
const [dir, ...some] = process.argv.slice(2), SRC = new URL('../src/', import.meta.url).pathname;
const MAPS = ['homespoke', 'wheelhouse', 'highflange', 'bridges', 'fourwinds', 'ridgegap', 'highland'];   // the islands the stories are told on that have landings on steep hillsides (Finn, 2027-01-02: "just ones in the stories")
const load = f => { try { return JSON.parse(fs.readFileSync(`${dir}/${f}`)); } catch { return null; } };
// Every pair of numbers written in a story's own files that is near a landing of an island it is told on: somebody may stand there.
function storySpots(map, lifts) {
  const on = { hurry: ['ridgegap', 'highland'], second: ['homespoke'], water: ['homespoke'], train: ['fourwinds'], night: ['fourwinds'], owners: ['bridges', 'fourwinds', 'wheelhouse'], year: ['homespoke', 'wheelhouse', 'highflange', 'bridges', 'fourwinds'] }, N = '(-?\\d{1,4}(?:\\.\\d+)?)', keep = [];
  for (const d in on) if (on[d].includes(map)) for (const f of fs.readdirSync(SRC + d, { recursive: true })) { if (!f.endsWith('.js') || /sheetart/.test(f)) continue; const t = fs.readFileSync(`${SRC}${d}/${f}`, 'utf8');
    for (const r of [`\\[${N}, ?${N}`, `x: ?${N}, (?:y: ?[-\\d.]+, )?z: ?${N}`]) for (const [, x, z] of t.matchAll(new RegExp(r, 'g'))) if (Math.hypot(x, z) > 45 && lifts.some(l => l.stops.some(s => { const e = Math.hypot(s.x - x, s.z - z); return e < 58 && e > 9; }))) keep.push([+x, +z, 3.5, `story ${d}/${f}`]); }
  return keep;
}
function solve(map) {
  const D = ['x', 'y', 'h'].map(k => load(`${k}-${map}.json`)).filter(Boolean), X = D[0];
  const FLAT = 12, TILT = 0.1, BANK = 0.6, R = 52, MOST = 12, S = 2;       // metres of near level ground beyond the deck; how much it may tilt; how steep its banks are; how far the work may reach; the most cut or filled
  // what keeps its ground: [x, z, metres round it]
  const SOFT = /CAPS|STASHES|DROP_SPOTS|LITTER|WEEDS|ROCKS|ROOTS|boxes\.js|GARDENS|PATCHES|LEFT_BARE|MOWN|QUIET|HUSHED|STILL|brass\.js:SPOTS|ALL_CENTERS|clubs\.js:SPOTS|crossings\.js:SPOTS|RUNS\.|BIOMES|catalogue|skishop|boardparts|SONG|smallPlaces|sky\.js|flight\.js|METRO\.lines|metro\.js:METRO\.lines|LIFTS|LIMBS|ART\.mown|PARTS|fishing|DEER|GEESE|CARRIERS\[\]\.P|PIECES|DRAWN\.|woods|riders\.js|game\.js|LAMPS\[\]$|crews|sightlines|MUD|FLOW\[\]\.berms|PUDDLES|LOGS|DEADFALL\[\]\.posts|WATERS|BERM_SPOTS|CATS|\.sight|\.look|DOMINO_SPOTS|biomes/;
  const keeps = [], lines = [];
  for (const j of D) {
    for (const [p, x, z, r, , n, d] of j.objs) { if (SOFT.test(p) || /FLOORS/.test(p) && (n === 'lift' || n === 'landing')) continue;
      let k = 1.5; if (/FLOORS|floors|BUILDINGS|houses|MOTELS\[\]$|WORKSHOPS\[\]$/.test(p)) k = Math.hypot(r ?? 4, d ?? r ?? 4) * (/FLOORS|floors/.test(p) ? 1 : 0.6) + 1; else if (/GLIDERS|CAMPSITES|DRONE|SUMMITS/.test(p)) k = 5; else if (/JUMPS/.test(p)) k = 5; else if (/tee|basket|SIGHTS|TOWERS|MACHINES/.test(p)) k = 2.5; else if (/HIKES\[\]\.pts|PARKS|TOP\.ways/.test(p)) k = /TOP/.test(p) ? 5 : 2;
      keeps.push([x, z, Math.min(k, 14), p + ' ' + (n ?? '')]); }
    for (const [p, a] of j.lines) { if (!/LATE\[\]\.pts|YARD_WAYS\[\]\.pts|PISTES|TOPWAYS|BERMS\[\]\.line|GRINDS|CARVED\[\]\.berms\[\]\.line|paved|BOARDWALKS/.test(p)) continue; if (/PISTES/.test(p)) continue; const st = /BOARDWALKS|TOPWAYS/.test(p) ? (/TOPWAYS/.test(p) ? 4 : 3) : 2; for (let i = 0; i + st + 1 < a.length; i += st) lines.push([a[i], a[i + 1], a[i + st], a[i + st + 1], /TOPWAYS|paved/.test(p) ? 5 : 1.8, p]); }
    for (const p of j.paths) for (let i = 0; i + 3 < p.pts.length; i += 2) lines.push([p.pts[i], p.pts[i + 1], p.pts[i + 2], p.pts[i + 3], p.half + 0.5, 'trail ' + p.n]);
    for (const l of j.lifts) for (const t of l.towers) if (!t.station) keeps.push([t.x, t.z, 1.5, 'tower']);
  }
  keeps.push(...storySpots(map, X.lifts), ...(load(`drawn-${map}.json`) ?? []).map(([x, z]) => [x, z, 1, 'drawn']));
  for (const l of X.lifts) if (l.look === 'rail') lines.push([...l.from, ...l.to, 3, 'rails ' + l.n]);
  for (const c of CROSSINGS[map] ?? []) lines.push([...c.a, ...c.b, 2, 'bridge ' + c.name]);   // (a broken one is a trail once it is mended)
  const H = (g, x, z) => { const u = x - g.x0, v = z - g.z0, i = Math.min(119, Math.max(0, Math.floor(u))), j = Math.min(119, Math.max(0, Math.floor(v))), a = u - i, b = v - j, q = g.h, k = j * 121 + i; return (q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + 121] * (1 - a) + q[k + 122] * a) * b; };
  const surf = (g, x, z) => g.s[Math.min(120, Math.max(0, Math.round(z - g.z0))) * 121 + Math.min(120, Math.max(0, Math.round(x - g.x0)))];
  const seg = (x, z, [ax, az, bx, bz]) => { const ex = bx - ax, ez = bz - az, q = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - ax - ex * q, z - az - ez * q); };
  const decks = X.lifts.flatMap(l => l.stops.map(s => ({ l, s, a: l.pad[0], b: l.pad[1] }))), off = (q, x, z) => { const dx = x - q.s.x, dz = z - q.s.z, u = dx * q.l.ux + dz * q.l.uz, v = dx * q.l.uz - dz * q.l.ux; return Math.hypot(Math.max(0, Math.abs(u) - q.b), Math.max(0, Math.abs(v) - q.a)); };
  const out = [], lift = (p, x, z) => { const u = (x - p.x0) / S, v = (z - p.z0) / S, n = p.N; if (u < 0 || v < 0 || u >= n - 1 || v >= n - 1) return 0; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i, d = p.del; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + n] * (1 - a) + d[k + n + 1] * a) * b; };
  // how steep it is round a landing: the slope within 8 m, how much within 14 m is steeper than 30%, the most it drops within 6 m, how much within 10 m is under 18%
  function measure(q, h, g) { let lev = 0, all = 0, sum = 0, c = 0, st = 0, m = 0, drop = 0; const G = (x, z) => Math.hypot(h(x + 1, z) - h(x - 1, z), h(x, z + 1) - h(x, z - 1)) / 2;
    for (let i = -11; i <= 11; i++) for (let j = -11; j <= 11; j++) { const u = i * 2, v = j * 2, x = q.s.x + q.l.ux * u + q.l.uz * v, z = q.s.z + q.l.uz * u - q.l.ux * v, d = Math.hypot(Math.max(0, Math.abs(u) - q.b), Math.max(0, Math.abs(v) - q.a)); if (d > 14 || surf(g, x, z) === 'water') continue; const s = G(x, z); if (d > 0 && d <= 10) { all++; if (s < 0.18) lev++; } if (d <= 8) { sum += s; c++; } m++; if (s > 0.3) st++; if (d <= 6) drop = Math.max(drop, Math.abs(h(x, z) - q.s.y)); }
    return [100 * sum / (c || 1), 100 * st / (m || 1), drop, 100 * lev / (all || 1)]; }
  const fails = ([a, b, c]) => a > 22 || b > 35 || c > 2.5, want = ([a, b, c]) => a > 14 || b > 25 || c > 2;
  const hangs = { chair: 4, gondola: 4.6, tbar: 2.4 }, low = { chair: 2.7, gondola: 3.9, tbar: 2.4 };
  for (const q of decks) {
    const g = X.grids.find(o => o.n === q.l.n && o.at === q.s.at), was = measure(q, (x, z) => H(g, x, z), g), before = (x, z) => out.reduce((y, p) => y + lift(p, x, z), 0), h0 = (x, z) => H(g, x, z) + before(x, z);
    if (!want(was)) continue;
    const near = keeps.filter(k => Math.hypot(k[0] - q.s.x, k[1] - q.s.z) < R * 1.42 + k[2]), ln = lines.filter(k => seg(q.s.x, q.s.z, k) < R * 1.42 + k[4]), x0 = Math.round(q.s.x / S) * S - R, z0 = Math.round(q.s.z / S) * S - R, N = 2 * R / S + 1;
    const allow = new Float64Array(N * N), del = new Float64Array(N * N), fix = new Uint8Array(N * N), up = new Float64Array(N * N).fill(99), T = q.l.towers;
    const cable = t => { let k = 0; while (k < T.length - 2 && t > T[k + 1].t) k++; const f = o => o.station ? (q.l.kind === 'gondola' ? 4.5 : q.l.kind === 'chair' ? 3.6 : 0) / q.l.len : 0, a = T[k], b = T[k + 1], t0 = a.t + f(a), t1 = b.t - f(b), u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0 || 1))); return (a.y + a.tall) * (1 - u) + (b.y + b.tall) * u - 0.1; };
    const dist = new Float64Array(N * N), why = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + i * S, z = z0 + j * S, k = j * N + i; let d = 99, w = '';
      for (const o of near) { const e = Math.hypot(x - o[0], z - o[1]) - o[2]; if (e < d) { d = e; w = o[3]; } } for (const o of ln) { const e = seg(x, z, o) - o[4]; if (e < d) { d = e; w = o[5]; } }
      for (const o of decks) { const e = off(o, x, z) - (o === q ? 0 : 1); if (e < d) { d = e; w = 'deck'; } }
      if (d > 1) for (let a = -4; a <= 4; a += 2) for (let b = -4; b <= 4; b += 2) if (surf(g, x + a, z + b) === 'water') d = Math.min(d, Math.hypot(a, b) - 1);
      dist[k] = d; why[k] = w; const mine = off(q, x, z), edge = Math.min(i, j, N - 1 - i, N - 1 - j) * S;
      allow[k] = Math.max(0, Math.min(MOST, 0.6 * Math.max(0, d - 0.8 - (w === 'deck' ? -0.8 : 0)), 0.45 * edge));
      for (const l of X.lifts) { const m = (x - l.stops[0].x) * l.ux + (z - l.stops[0].z) * l.uz + l.stops[0].t * l.len, v = (x - l.from[0]) * l.uz - (z - l.from[1]) * l.ux; if (l === q.l && Math.abs(v) < 5 && m > -8 && m < l.len + 8) { const ds = Math.min(...l.stops.map(s => Math.abs(s.t * l.len - m))); if (ds > 6) { const c = ((l.towers.length > 1) ? (() => { const TT = q.l.towers; return cable(Math.max(TT[0].t, Math.min(TT.at(-1).t, m / l.len))); })() : 1e9), hang = Math.min(hangs[l.kind], low[l.kind] + (ds - 6.5) * 0.15); up[k] = Math.max(0, c - hang - h0(x, z) - 0.35); } } }
      const turn = Math.atan2(z - q.s.z, x - q.s.x), flat = FLAT + 2 * Math.sin(2 * turn + q.s.x) + 1.5 * Math.sin(3 * turn + q.s.z), cone = TILT * Math.min(mine, flat) + BANK * Math.max(0, mine - flat), h = h0(x, z), t = Math.max(q.s.y - cone, Math.min(q.s.y + cone, h));
      del[k] = Math.max(-allow[k], Math.min(allow[k], up[k], t - h)); }
    // rounded off, without touching what has to keep its ground
    const clampAll = a => { for (let k = 0; k < a.length; k++) a[k] = Math.max(-allow[k], Math.min(allow[k], up[k], a[k])); };
    for (let n = 0; n < 3; n++) { const c = del.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i, x = x0 + i * S, z = z0 + j * S, m = off(q, x, z); if (m < FLAT - 2) continue; c[k] = (4 * del[k] + 2 * (del[k - 1] + del[k + 1] + del[k - N] + del[k + N]) + del[k - N - 1] + del[k - N + 1] + del[k + N - 1] + del[k + N + 1]) / 16; } clampAll(c); del.set(c); }
    for (let k = 0; k < del.length; k++) del[k] = Math.abs(del[k]) < 0.05 ? 0 : Math.round(del[k] * 20) / 20;
    const dl = (x, z) => { const u = (x - x0) / S, v = (z - z0) / S; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return 0; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * N + i; return (del[k] * (1 - a) + del[k + 1] * a) * (1 - b) + (del[k + N] * (1 - a) + del[k + N + 1] * a) * b; };
    const now = measure(q, (x, z) => h0(x, z) + dl(x, z), g), big = Math.max(...del.map(Math.abs));
    const count = {}; why.forEach((w, k) => { if (off(q, x0 + k % N * S, z0 + Math.floor(k / N) * S) < 12 && allow[k] < 1 && w !== 'deck') count[w] = (count[w] ?? 0) + 1; });
    const say = m => `${m[0].toFixed(0)}% ${m[1].toFixed(0)}% ${m[2].toFixed(1)}m lev ${m[3].toFixed(0)}%`; console.log(`${fails(was) ? '*' : ' '}>${fails(now) ? '*' : ' '} ${q.l.n} ${q.s.at}: ${say(was)} -> ${say(now)}  most moved ${big.toFixed(1)} m | held by ${Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w, n]) => `${w.trim()} ${n}`).join(', ')}`);
    if (now[3] - was[3] >= 5 || was[1] - now[1] >= 8)   // one that gains next to nothing is left as it was, and the next one is worked out without it
      out.push({ n: q.l.n, at: q.s.at, x0, z0, N, del: Array.from(del), was, now });
  }
  return out;
}
const before = fs.existsSync(SRC + 'landspots.js') ? (await import(SRC + 'landspots.js')).LAND_SPOTS : {}, text = ['// Written by tools/landings.mjs: change the tool, never this file. How much the land round each lift\'s landing is raised or cut (landings.js), by map: [lift, which station, the corner\'s x, z, how many', '// points across, how many down, 2 m apart, and what is added at each]: twentieths of a metre, ~n for n of nothing.', 'export const LAND_SPOTS = {'];
for (const m of MAPS) {
  text.push(`  ${m}: [`);
  if (some.length && !some.includes(m)) { for (const s of before[m] ?? []) text.push(`    [${s.map(v => typeof v === 'string' ? `'${v}'` : v).join(', ')}],`); text.push('  ],'); continue; }
  console.log(`== ${m}`);
  for (const r of solve(m)) {
    let n = r.N, i0 = n, i1 = 0, j0 = n, j1 = 0; r.del.forEach((v, k) => { if (v) { const i = k % n, j = Math.floor(k / n); i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); } }); i0--; j0--; i1++; j1++;
    const t = []; let z = 0; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const v = Math.round((i < 0 || j < 0 || i >= n || j >= n ? 0 : r.del[j * n + i]) * 20); if (!v) { z++; continue; } if (z) { t.push('~' + z); z = 0; } t.push(v); }
    text.push(`    ['${r.n}', '${r.at}', ${r.x0 + 2 * i0}, ${r.z0 + 2 * j0}, ${i1 - i0 + 1}, ${j1 - j0 + 1}, '${t.join(' ').replace(/ (?=[-~])/g, '')}'],`);
  }
  text.push('  ],');
}
fs.writeFileSync(SRC + 'landspots.js', text.join('\n') + '\n};\n');
