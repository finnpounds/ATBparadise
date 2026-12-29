// Finds where Bunty's jobs and the paraglider's go (src/skyjobs.js) and writes them down in src/skyspots.js: `node tools/skyspots.mjs` does every map, four at a time, about two minutes; `MAP=redwood node tools/skyspots.mjs`
// prints one. Searched for on the land as it is when the last thing is laid. In the game it took up to 0.7 s an island, a hitch, and node and the browser can give different answers.
// Run it again if the land under one of them changes (check.mjs says so).
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
if (!process.env.MAP) {
  const { MAPS } = await import('../src/maps.js'), ids = Object.keys(MAPS), got = {}, me = new URL(import.meta.url).pathname;
  const one = id => new Promise(done => { let s = ''; const p = spawn(process.execPath, [me], { env: { ...process.env, MAP: id }, stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', d => { s += d; }); p.on('close', () => { got[id] = s.trim().split('\n').pop(); done(); }); });
  const line = [...ids]; await Promise.all([0, 1, 2, 3].map(async () => { while (line.length) await one(line.shift()); }));
  writeFileSync(new URL('../src/skyspots.js', import.meta.url), `// Written by tools/skyspots.mjs: change that, never this. Where Bunty the pilot stands and what the jobs in the air need (skyjobs.js), a line a map. [x, z] or [x, z, way]; heights are the land's own.\nexport const SPOTS = {\n${ids.map(id => `  ${id}: ${got[id]},`).join('\n')}\n};\n`);
  process.exit();
}
const { land } = await import('./lastland.mjs'), world = await import('../src/world.js');
const log = console.log; console.log = () => {};
await land(); (await import('../src/horsecourse.js')).layHorsePlaces(world); (await import('../src/hikes.js')).layHikes(world); (await import('../src/boxspots.js')).layBoxes(); (await import('../src/toproads.js')).layTopRoads(world); (await import('../src/hobbyTowns.js')).layHobbyTowns(world);
(await import('../src/halfstep.js')).layHalfStep(world); (await import('../src/outPlaces.js')).layOut(world); (await import('../src/ways.js')).layWays(world);
const { landing } = await import('../src/helicall.js'), { tryPara, createGlide, stepGlide, paraKick, PARA } = await import('../src/flight.js'), { dice } = await import('../src/herds.js'), { WASH, LUNCH, GEESE, SOW, waterTop } = await import('../src/skyjobs.js');
const { HALF, height, surfaceAt, blocked } = world, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PAD = world.HELIPAD, once = make => { let v; return () => v === undefined ? (v = make() ?? null) : v; };
const wet = (x, z) => surfaceAt(x, z) === 'water', paved = (x, z) => surfaceAt(x, z) === 'road', inside = (x, z, m = 90) => Math.max(Math.abs(x), Math.abs(z)) < HALF - m;
const houses = (x, z, r = 34) => { let n = 0; for (const b of world.BUILDINGS) if (Math.abs(b.x - x) < r && Math.abs(b.z - z) < r) n++; return n; };   // a street is paved right up to them
// What stands about that nobody wants a rug, a pool or a piano put down in: the lifts' ends, sights, workshops, ramps, shops; and, for some, the trail itself.
let standing = null;
const busy = (x, z, r, trail = 0) => {
  standing ??= [...(world.LIFTS ?? []).flatMap(l => [l.from, l.to, l.mid].filter(Boolean).map(p => [p[0], p[1], 20])), ...[...(world.SIGHTS ?? []), ...(world.SUMMITS ?? [])].map(p => [p.x, p.z, 9]), ...[...world.WORKSHOPS, ...world.GLIDERS, ...world.MOTELS ?? [], world.STORE, world.POST, world.BAR, world.HELIPAD, world.RULER].filter(p => p && isFinite(p.x)).map(p => [p.x, p.z, 12]), ...world.BOGS.map(b => [b.x, b.z, Math.max(b.w, b.d) / 2 + 2])];
  return standing.some(p => hyp(p[0] - x, p[1] - z) < p[2] + r) || houses(x, z, r + 9) > 0 || trail > 0 && world.nearestPath(x, z)[0] < trail;
};
const cells = new Map();
let hashed = false;
const treesBy = (x, z, r) => {
  if (!hashed) { hashed = true; for (const t of world.TREES) { const k = `${Math.floor(t[0] / 12)},${Math.floor(t[1] / 12)}`; cells.get(k)?.push(t) ?? cells.set(k, [t]); } }
  let n = 0; for (let i = Math.floor((x - r) / 12); i <= Math.floor((x + r) / 12); i++) for (let j = Math.floor((z - r) / 12); j <= Math.floor((z + r) / 12); j++) for (const t of cells.get(`${i},${j}`) ?? []) if (hyp(t[0] - x, t[1] - z) < r) n++;
  return n;
};
const rough = (x, z, r) => { let a = Infinity, b = -Infinity; for (let k = 0; k < 8; k++) { const y = height(x + r * Math.sin(k * 0.785), z + r * Math.cos(k * 0.785)); a = Math.min(a, y); b = Math.max(b, y); } return b - a; };
const open = (x, z, r) => { if (!inside(x, z) || wet(x, z) || paved(x, z)) return false; for (let q = r; q > 0; q -= 2.5) for (let k = 0; k < 8; k++) { const a = x + q * Math.sin(k * 0.785), b = z + q * Math.cos(k * 0.785); if (wet(a, b) || paved(a, b) || blocked(a, b, 0, undefined, 0.3)) return false; } return !blocked(x, z, 0, undefined, 0.3); };
// Every point of a ring of rings round (x, z), least by `score` (null: no good).
function best(x, z, from, to, step, score) {
  let top = null, least = Infinity;
  for (let r = from; r <= to; r += step) for (let k = 0, n = Math.max(8, Math.round(r * 6.283 / step)); k < n; k++) {
    const a = k / n * 6.2832, px = x + r * Math.sin(a), pz = z + r * Math.cos(a), s = inside(px, pz) ? score(px, pz, r) : null;
    if (s !== null && s < least) { least = s; top = { x: px, z: pz }; }
  }
  return top && { ...top, y: height(top.x, top.z), score: least };
}
// How much open water there is round a point, m, up to `most`.
const waterRound = (x, z, most) => { let r = 0; while (r < most) { for (let k = 0; k < 8; k++) if (!wet(x + (r + 4) * Math.sin(k * 0.785), z + (r + 4) * Math.cos(k * 0.785))) return r; r += 4; } return r; };
const lawn = (x, z, r, apart = []) => best(x, z, 0, 160, 8, (a, b, d) => apart.some(p => hyp(p.x - a, p.z - b) < 26) || !open(a, b, r) ? null : d + 12 * treesBy(a, b, r + 2) + 14 * rough(a, b, r));
// Where Bunty stands, by the pad, out of the way of where you get on.
const buntyAt = once(() => PAD && best(PAD.x, PAD.z, 3.5, 9, 0.7, (x, z, r) => wet(x, z) || blocked(x, z, 0, undefined, 0.5) || Math.abs(height(x, z) - height(PAD.x, PAD.z)) > 0.6 ? null : Math.abs(r - 4.5)));
// The hunt: a fence post near the pad, a scarecrow farther on, and the field with the sheep in it, each a short ride from the last and by a path.
const hatSpots = once(() => {
  if (!PAD) return null;
  const by = (p, from, to, apart) => {
    let top = null, least = Infinity;
    for (const q of world.PATHS) if (!q.gap) for (let i = 4; i < q.pts.length - 4; i += 4) {
      const x = q.pts[i], z = q.pts[i + 1], d = hyp(x - p.x, z - p.z); if (d < from || d > to || !inside(x, z)) continue;
      const a = Math.atan2(q.pts[i + 2] - q.pts[i - 2], q.pts[i + 3] - q.pts[i - 1]), out = world.halfAt(q, i) + 3.5;
      for (const s of [1, -1]) { const sx = x + Math.cos(a) * out * s, sz = z - Math.sin(a) * out * s; if (apart.some(o => hyp(o.x - sx, o.z - sz) < 110) || !open(sx, sz, 7) || busy(sx, sz, 6) || Math.abs(height(sx, sz) - height(x, z)) > 1.2) continue;
        const much = Math.abs(d - (from + to) / 2) * 0.1 + 6 * treesBy(sx, sz, 6) + 1.2 * treesBy(sx, sz, 18) + 5 * rough(sx, sz, 5) + 9 * houses(sx, sz); if (much < least) { least = much; top = { x: sx, z: sz, y: height(sx, sz), yaw: a + (s > 0 ? -1.57 : 1.57) }; } }
    }
    return top;
  };
  const post = by(PAD, 90, 220, [PAD]), crow = post && by(post, 130, 330, [PAD, post]), sheep = crow && by(crow, 130, 330, [PAD, post, crow]);
  return sheep && { post, scarecrow: crow, sheep };
});
const ballSpots = once(() => {
  let top = null, least = Infinity;
  for (let r = 110; r <= 420; r += 45) for (let k = 0; k < 14; k++) {
    const x = PAD.x + r * Math.sin(k * 0.449), z = PAD.z + r * Math.cos(k * 0.449); if (!open(x, z, 10) || busy(x, z, 4)) continue;
    for (let j = 0; j < 12; j++) { const s = Math.sin(j * 0.5236), c = Math.cos(j * 0.5236), L = 125, ex = x + s * L, ez = z + c * L; if (!open(ex, ez, 9) || busy(ex, ez, 6, 9)) continue;
      let bad = r * 0.03 + 4 * rough(ex, ez, 8), y = height(x, z); for (let d = 0; d <= L; d += 9) { const px = x + s * d, pz = z + c * d, q = height(px, pz); if (wet(px, pz) || blocked(px, pz, 0, undefined, 3)) bad += 25; bad += 2.5 * treesBy(px, pz, 8) + 1.2 * treesBy(px, pz, 17) + Math.max(0, Math.abs(q - y) - 0.8) * 5; y = q; }
      if (bad < least) { least = bad; top = { from: { x, z, y: height(x, z) }, to: { x: ex, z: ez, y: height(ex, ez) } }; } }
  }
  return top;
});
const pianoSpots = once(() => {
  const from = landing(PAD.x + 30, PAD.z + 30, [[PAD.x, PAD.z]]) ?? landing(PAD.x, PAD.z, [[PAD.x, PAD.z]]); if (!from) return null;
  let tops = [];
  for (let x = -HALF + 110; x < HALF - 110; x += 45) for (let z = -HALF + 110; z < HALF - 110; z += 45) { const d = hyp(x - PAD.x, z - PAD.z); if (d < 320 || d > 1000 || wet(x, z)) continue; tops.push({ x, z, s: height(x, z) - Math.abs(d - 600) * 0.03 - 25 * rough(x, z, 5) / 5 }); }
  tops.sort((a, b) => b.s - a.s);
  for (const q of tops.slice(0, 90)) { const to = landing(q.x, q.z); if (to && !busy(to.x, to.z, 7, 6) && open(to.x, to.z, 9) && hyp(to.x - q.x, to.z - q.z) < 45 && to.y > height(q.x, q.z) - 14) return { from, to }; }
  return null;
});
const washSpots = once(() => { const line = lawn(PAD.x, PAD.z + 60, 5, [PAD]) ?? { x: PAD.x, z: PAD.z, y: height(PAD.x, PAD.z) }; return { line, bits: WASH.kinds.map((name, i) => {
  for (let k = 0; k < 20; k++) { const a = (i + 0.35 * dice(i, 31) + k * 0.31) * 2.4, r = 70 + 26 * i + 12 * dice(i, 32), x = line.x + r * Math.sin(a), z = line.z + r * Math.cos(a); if (inside(x, z, 100)) return { name, i, x, z, up: 45 + 100 * dice(i, 33) }; } return { name, i, x: line.x + 20 * i, z: line.z, up: 60 }; }) }; });
const lunchSpots = once(() => {
  const out = [];
  let lake = null, wide = 0; for (let r = 80; r <= Math.min(1100, HALF); r += 40) for (let k = 0, n = Math.round(r * 6.283 / 40); k < n; k++) { const x = PAD.x + r * Math.sin(k / n * 6.283), z = PAD.z + r * Math.cos(k / n * 6.283); if (!inside(x, z, 110) || !wet(x, z)) continue; const w = waterRound(x, z, 28) - r * 0.012; if (w > wide) { wide = w; lake = { x, z, y: waterTop(x, z) }; } }
  if (lake && wide > 6) out.push({ kind: 'raft', ...lake });
  const far = (x, z) => out.every(o => hyp(o.x - x, o.z - z) > 220) && hyp(PAD.x - x, PAD.z - z) > 150;
  const pick = (kind, score) => { const c = []; for (let x = -HALF + 110; x < HALF - 110; x += 34) for (let z = -HALF + 110; z < HALF - 110; z += 34) if (hyp(x - PAD.x, z - PAD.z) < 950 && far(x, z) && !wet(x, z) && !busy(x, z, 4, 5) && open(x, z, 2.5)) { const s = score(x, z); if (s !== null) c.push([s, x, z]); }
    c.sort((a, b) => a[0] - b[0]); for (const [, x, z] of c.slice(0, 40)) { if (rough(x, z, 1.5) > 0.9) continue; const l = landing(x, z, [[x, z]]); const d = l && hyp(l.x - x, l.z - z); if (l && d > LUNCH.near + 1 && d < LUNCH.far - 3) return out.push({ kind, x, z, y: height(x, z) }); } };
  pick('crag', (x, z) => { let drop = 0; for (let k = 0; k < 8; k++) drop += height(x, z) - height(x + 30 * Math.sin(k * 0.785), z + 30 * Math.cos(k * 0.785)); return drop < 20 ? null : -drop; });
  pick('woods', (x, z) => { const a = treesBy(x, z, 34), b = treesBy(x, z, 5); return a < 12 || b ? null : -a; });
  while (out.length < 3 && pick('meadow', (x, z) => rough(x, z, 6) + treesBy(x, z, 8)));
  return out.length === 3 ? out : null;
});
// A round hill, near enough, with room between the trees for flowers and nobody's house on it.
const sowSpots = once(() => {
  let top = null, least = Infinity;
  for (let r = 160; r <= 640; r += 40) for (let k = 0, n = Math.round(r * 6.283 / 40); k < n; k++) { const x = PAD.x + r * Math.sin(k / n * 6.283), z = PAD.z + r * Math.cos(k / n * 6.283); if (!inside(x, z, 170) || wet(x, z) || busy(x, z, 26) || houses(x, z, 60)) continue;
    let out = 0, drop = 0, bad = false; for (let j = 0; j < 12 && !bad; j++) for (const q of [0.5, 1]) { const px = x + q * SOW.r * Math.sin(j * 0.524), pz = z + q * SOW.r * Math.cos(j * 0.524); if (wet(px, pz)) bad = true; if (paved(px, pz)) out += 3; const down = height(x, z) - height(px, pz); if (Math.abs(down) > 20 * q || rough(px, pz, 4) > 4.5) bad = true; if (q === 1) drop += down; } if (bad) continue;
    const s = 1.1 * treesBy(x, z, SOW.r) + out + r * 0.02 - Math.min(8, drop / 12) * 3; if (s < least) { least = s; top = { x, z }; } }
  return top;
});
const geeseSpots = once(() => {
  let lake = null, wide = 0; for (let r = 200; r <= Math.min(1200, HALF * 1.2); r += 50) for (let k = 0, n = Math.round(r * 6.283 / 50); k < n; k++) { const x = PAD.x + r * Math.sin(k / n * 6.283), z = PAD.z + r * Math.cos(k / n * 6.283); if (!inside(x, z, 120) || !wet(x, z)) continue; const w = waterRound(x, z, 60) - Math.abs(r - 550) * 0.02; if (w > wide) { wide = w; lake = { x, z, y: waterTop(x, z) }; } }
  if (!lake || wide < 6) return null;
  const birds = [], a0 = Math.atan2(lake.x - PAD.x, lake.z - PAD.z);
  for (let i = 0; i < GEESE.n; i++) { const a = a0 + 2.2 + i * 0.75, r = 240 + 60 * (i % 3); const q = [1, 0.8, 0.6, 0.45].map(k => lawn(clamp(PAD.x + r * k * Math.sin(a), 130 - HALF, HALF - 130), clamp(PAD.z + r * k * Math.cos(a), 130 - HALF, HALF - 130), 3, birds)).find(Boolean) ?? lawn(PAD.x, PAD.z, 3, birds); if (!q) return null; birds.push(q); }
  return { lake, birds };
});
const glideFrom = (q, heading, roll = 0) => { const g = createGlide(q.x, q.z, height(q.x, q.z), heading, PARA); g.v = PARA.trim; g.vy = paraKick([0, 0], heading); const way = []; for (let t = 0; t < 180 && !g.landed; t += 0.1) { stepGlide(g, 0.1, { roll: t > 2 && t < 5 ? roll : 0 }, [0, 0], height, HALF); way.push([g.x, g.z, g.y]); } return { g, way, t: g.t }; };
const wingSite = once(() => {
  const c = [];
  for (let x = -HALF + 130; x < HALF - 130; x += 55) for (let z = -HALF + 130; z < HALF - 130; z += 55) if (open(x, z, 3) && rough(x, z, 3) < 2.4 && !busy(x, z, 3, 3)) c.push([height(x, z) - 3 * treesBy(x, z, 10), x, z]);
  c.sort((a, b) => b[0] - a[0]);
  let top = null, most = 24;                           // a minute and a half is about right: longer and you have forgotten the teapot
  for (const [, x, z] of c.slice(0, 70)) for (let k = 0; k < 12; k++) { const a = k * 0.5236, q = { x, z }; if (tryPara(x, z, height(x, z), a, [0, 0], height, { up: paraKick([0, 0], a), half: HALF }).t < 5) continue;
    const f = glideFrom(q, a); const worth = (f.t < 95 ? f.t : 190 - f.t) - 2 * treesBy(x, z, 14); if (worth <= most || wet(f.g.x, f.g.z) || !inside(f.g.x, f.g.z, 100)) continue;
    const end = f.way[Math.floor(f.way.length * 0.86)], rug = best(end[0], end[1], 0, 40, 6, (a, b, d) => !open(a, b, 4) || busy(a, b, 4, 5) || treesBy(a, b, 4) || rough(a, b, 3) > 1.6 ? null : d * 0.4 + 3 * treesBy(a, b, 14) + 14 * rough(a, b, 3)); if (!rug) continue; most = worth; top = { x, z, y: height(x, z), out: a, rug, secs: Math.round(f.t) }; }
  return top;
});
const r = v => Math.round(v * 10) / 10, at = (p, way) => p && [r(p.x), r(p.z), ...(way === undefined ? [] : [Math.round(way * 100) / 100])], out = {}, w = wingSite();
if (PAD) {
  const h = hatSpots(), g = geeseSpots(), b = ballSpots(), l = lunchSpots(), c = washSpots(), p = pianoSpots(); out.bunty = at(buntyAt());
  if (h) out.hat = [h.post, h.scarecrow, h.sheep].map(q => at(q, q.yaw)); if (g) out.geese = [at(g.lake), ...g.birds.map(q => at(q))]; const s = sowSpots(); if (s) out.sow = [at(s)]; if (b) out.ball = [at(b.from), at(b.to)];
  if (l) out.lunch = l.map(q => [q.kind, ...at(q)]); if (c) out.wash = [at(c.line), ...c.bits.map(q => at(q, q.up))]; if (p) out.piano = [at(p.from, p.from.heading), at(p.to)];
}
if (w) out.wing = [at(w, w.out), at(w.rug), w.secs];
log(JSON.stringify(out)); process.exit();
