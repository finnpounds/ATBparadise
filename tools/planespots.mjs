// Finds where a plane waits on each island (`node tools/planespots.mjs` writes src/planespots.js, about 5 minutes; `MAP=fourwinds node tools/planespots.mjs one` prints one). On the finished land, with everything that is laid on it: the seaplanes on the bank, nose to
// 200 m or more of clear water, beside a trail but off it; the Tailwind at the head of a level strip out of town; the ones that go straight up in a row along it, or in an open field where there is no strip. None within 45 m of a house or 60 m of a garden.
// A seaplane or a strip that still passes stays where it is.
import { execFile } from 'child_process';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
const me = fileURLToPath(import.meta.url), root = me.replace(/tools\/[^/]*$/, '');
if (process.argv[2] !== 'one') {
  const { OPEN } = await import('../src/maps.js'), got = {}, todo = [...OPEN];
  await Promise.all([0, 1, 2, 3].map(async () => { for (let id; (id = todo.shift());) got[id] = await new Promise((yes, no) => execFile('node', [me, 'one', process.argv[2] ?? ''], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, o, err) => e ? no(new Error(id + err)) : yes(JSON.parse(o.trim().split('\n').at(-1))))); }));
  writeFileSync(root + 'src/planespots.js', `// Written by tools/planespots.mjs: change that, never this. Where the planes wait, an island a line: [x, z, heading], and what for (planeland.js).\n// What they stand by (airfield.js), none on Old Chainstay, which has an airfield: the hangar's place and heading; the strip it looks over, [x, z, heading, length], or null; the lane, corner by corner.\nconst at = (kind, n, x, z, heading) => ({ kind, n, x, z, heading });\nexport const PLANES = {\n${OPEN.map(id => `  ${id}: [${got[id].filter(p => p.kind !== 'field').map(p => `at('${p.kind}', ${JSON.stringify(p.n)}, ${p.x}, ${p.z}, ${p.h})`).join(', ')}],`).join('\n')}\n};\nexport const STRIPS = {\n${OPEN.flatMap(id => got[id].filter(p => p.kind === 'field').map(({ x, z, h, strip, lane }) => `  ${id}: ${JSON.stringify({ x, z, h, strip, lane }).replace(/"/g, '').replace(/([:,])/g, '$1 ')},`)).join('\n')}\n};\n`);
  for (const id of OPEN) console.log(id, got[id].map(p => `${p.kind} ${p.n} ${p.x},${p.z} run ${p.run ?? '-'} m, trail ${p.trail ?? '-'} m, shop ${p.shop ?? '-'} m, house ${p.wall} m`).join(' | ') || 'NONE');
} else {
  const { land: lay } = await import('./lastland.mjs'), say = console.log; console.log = () => {}; const HERDS = await lay(), from = n => import(`../src/${n}.js`), world = await from('world'), V = await from('venues'), id = process.env.MAP;
  // The land to its very end, as main.js lays it: it looked at half of it once, and planes stood behind the houses of streets laid later (Finn, 2026-12-30).
  (await from('horsecourse')).layHorsePlaces(world); const hikes = await from('hikes'); hikes.layHikes(world); (await from('boxspots')).layBoxes(); (await from('toproads')).layTopRoads(world); const towns = await from('hobbyTowns'); towns.layHobbyTowns(world); (await from('halfstep')).layHalfStep(world);
  const out0 = (await from('outPlaces')).layOut(world); (await from('ways')).layWays(world); (await from('discholes')).layDiscs(world, V); (await from('damaspots')).layDama(world, V, towns.HOBBY?.cup?.stage);
  const shots = (await from('shotspots')).layShots(world, V), beach = (await from('beachspots')).layBeach(world).spot, camps = (await from('campspots')).layCamps(world).list, modern = (await from('modern')).layModern(world).list, { layGardens, GARDENS } = await from('gardens'); layGardens(world); const { layArt, ART } = await from('art'); layArt(world); const sheds = (await from('trade')).layTrade(false, true);
  const rooms = (await from('lightworks')).layLights(world); (await from('oldline')).layOldLine(world); (await from('leftThings')).layLeft(world); const streets = (await from('centers')).layCenters(world); (await from('stations')).layStations(world, V.STATION, false); if (id === 'wheelhouse') (await from('lastchair')).layLastChair(); (await from('marinas')).layMarinas();
  const Q = await import('./quiet.mjs'), { over } = await from('planeland'), { built } = await from('clearance'), { keepClear } = await from('year/keepclear'), H = world.HALF, D = 5, out = [], hyp = Math.hypot;
  // Everything with walls: a plane is kept 45 m from any of it, so that none is behind a house; and 60 m from a garden.
  const xz = o => [o.x ?? o[0], o.z ?? o[1]], walls = [...built().filter(b => b.hw > 1.4 && b.hd > 1.4 && b.y1 - b.y0 > 3.2 && !/chair|wire|tower|railway|bridge|viaduct|pole/.test(b.k)).map(b => [b.x, b.z, Math.min(b.hw, b.hd)]),
    ...streets.flatMap(T => T.houses.map(h => [h.x, h.z, Math.min(h.w, h.d) / 2])), ...modern.map(b => [b.x, b.z, b.r]), ...rooms.map(o => [o.x, o.z, 5]), ...[...world.WORKSHOPS, ...sheds].map(w => [...xz(w), 4]), ...(id === 'wheelhouse' ? Object.values((await from('lastchair')).PLACES).map(p => [p.x, p.z, 3]) : [])];
  const beds = Object.values(GARDENS).filter(g => g?.x).map(g => [g.x, g.z, 0]), chairs = built().filter(b => /chair|wire/.test(b.k)).map(b => [b.x, b.z, 0]), least = (list, x, z) => { let d = Infinity; for (const q of list) d = Math.min(d, hyp(q[0] - x, q[1] - z) - (q[2] ?? 0)); return d; };
  const story = ['tutorial', 'wheelhouse', 'highflange', 'bridges', 'fourwinds'].includes(id) ? keepClear(id) : [], out1 = (x, z, wall = 45) => least(walls, x, z) >= wall && least(beds, x, z) >= 60 && story.every(q => hyp(q[0] - x, q[1] - z) > q[2] + 6);
  // How far out of town a flying field is, tried in turn: metres from a wall, from a shop.
  let far = [100, 200]; const REACH = id === 'bridges' ? { x0: 1040, z0: 480, x1: 1150, z1: 1080 } : null, field = (x, z) => REACH ? x > REACH.x0 && x < REACH.x1 && z > REACH.z0 && z < REACH.z1 && out1(x, z, 16) : out1(x, z, far[0]) && near(shops, x, z) >= far[1];      // (Old Chainstay has an airfield: Long Reach, hangars and all)
  const things = [...Q.things(), ...world.STASHES.map(s => [s.x, s.z, 6]), ...world.CAPS.map(c => [...xz(c), 3]), ...hikes.HIKES.flatMap(h => h.pts.map(p => [p[0], p[1], 4])), ...out0.map(o => [o[1], o[2], 14]), ...ART.all.map(s => [s.x, s.z, 14]), ...camps.map(c => [c.x, c.z, 6]), ...[...shots.stands, shots.range].filter(Boolean).flatMap(r => [0, 12, 24, 36].map(n => [r.mat[0] + Math.sin(r.facing) * n, r.mat[1] + Math.cos(r.facing) * n, 8])), ...world.DROP_SPOTS.map(d => [...xz(d), 4]), ...(await from('forage')).PATCHES.flatMap(p => p.plants.map(q => [q[0], q[1], 2])), ...(beach?.things ?? []).map(t => [t.x, t.z, 6])].filter(t => Number.isFinite(t[0] + t[1]));
  const paths = []; for (const p of [...world.PATHS, ...towns.hobbyWays()]) for (let i = 0; i + 3 < p.pts.length; i += 2) { const [a, b, c, d] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(c - a, d - b) / 6); for (let k = 0; k < n; k++) paths.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const near = (list, x, z) => { let d = Infinity; for (const q of list) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d; }, shops = world.WORKSHOPS.map(w => [w.x, w.z]);
  const TC = 20, wood = new Map(); for (const t of world.TREES) { const x = t.x ?? t[0], z = t.z ?? t[1], k = Math.floor(x / TC) * 10007 + Math.floor(z / TC); wood.has(k) ? wood.get(k).push([x, z]) : wood.set(k, [[x, z]]); }
  const trunk = (x, z, r) => { const i = Math.floor(x / TC), j = Math.floor(z / TC); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of wood.get((i + a) * 10007 + j + b) ?? []) if (Math.hypot(t[0] - x, t[1] - z) < r) return true; return false; };      // lone trees, which over() does not know of
  const kind = (x, z) => over(x, z).kind, land = (x, z, r) => { for (let k = 0; k < 12; k++) if (kind(x + Math.sin(k * 0.5236) * r, z + Math.cos(k * 0.5236) * r) === 'rough') return false; return true; };
  const level = (x, z) => { let lo = Infinity, hi = -Infinity; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const y = world.height(x + i * 3, z + j * 3); lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi - lo; };
  // Where one stays if it is well there: the seaplanes and the strip already found (`node tools/planespots.mjs new` looks for all of them again).
  // How many: one seaplane, one that wants a strip, and two more, not the same two on every island (Finn, 2027-01-01: "make the airplanes more sparse in the maps in general").
  const old = process.argv[3] === 'new' ? [] : ((await from('planespots')).PLANES[id] ?? []).map(p => ({ ...p, h: p.heading })), T = Math.PI / 6;
  const lakes = id === 'bridges' ? 2 : id === 'ridgegap' || id === 'driftless' ? 0 : 1;      // Old Chainstay's harbor and the tarn on Topcap
  const bank = p => out1(p.x, p.z, 45), seas = old.filter(p => p.kind === 'sea' && p.n !== 'Big Lake' && bank(p)), pick = old.filter(p => seas.slice(0, lakes).includes(p) || p.kind === 'land' && (p.n !== 'strip' || runs(p.x, p.z, p.h)));
  function runs(x, z, a) {                               // a strip: 170 m of level land, no trunk and no lift's chairs over the first 100, no house beside it
    const s = Math.sin(a), c = Math.cos(a); let was = null;
    for (let t = 0; t <= 170; t += 5) for (const o of [-6, 0, 6]) { const g = over(x + s * t + c * o, z + c * t - s * o); if (g.kind !== 'land') return false; if (o === 0) { const y = g.y; if (was !== null && Math.abs(y - was) > 0.7) return false; was = y; } }
    for (let t = 0; t <= 100; t += 5) if (trunk(x + s * t, z + c * t, 6) || t < 100 && t > 10 && near(things, x + s * t, z + c * t) < 7) return false;
    for (let t = 0; t <= 120; t += 20) if (least(chairs, x + s * t, z + c * t) < 22) return false;
    return field(x, z) && !things.some(t => hyp(t[0] - x, t[1] - z) < 14);
  }
  if (pick.filter(p => p.kind === 'sea').length < lakes) for (const easy of [false, true]) if (!out.length) for (let x = -H + 95; x < H - 95; x += D) for (let z = -H + 95; z < H - 95; z += D) {      // a second go, less fussy, where nowhere is just right
    if (world.waterAt(x, z) >= 0) continue;
    const wet = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; if (world.waterAt(x + Math.sin(a) * 10, z + Math.cos(a) * 10) >= 0) wet.push(a); }
    if (wet.length < (easy ? 3 : 4) || kind(x, z) !== 'land' || !land(x, z, 3) || !land(x, z, 6) || level(x, z) > (easy ? 2.8 : 1.7) || trunk(x, z, 5)) continue;
    let best = 0, way = 0, name = '';
    for (const a of wet) { const s = Math.sin(a), c = Math.cos(a); let run = 0, bad = false;
      for (let t = 6; t < 420 && !bad; t += 6) { for (const o of [-8, 0, 8]) { const q = kind(x + s * t + c * o, z + c * t - s * o); if (t < 16 ? q === 'rough' : q !== 'water') bad = true; } if (!bad) run = t; }
      if (run > best) { best = run; way = a; name = world.WATERS[world.waterAt(x + s * 30, z + c * 30)]?.name; } }
    if (best < 205 || !out1(x, z, 60)) continue;
    const trail = near(paths, x, z), shop = near(shops, x, z);
    if (trail < 8 || trail > (easy ? 160 : 60) || things.some(t => hyp(t[0] - x, t[1] - z) < 9 + Math.min(8, t[2] ?? 4))) continue;
    out.push({ kind: 'sea', n: name, x, z, h: +way.toFixed(3), run: best, trail: Math.round(trail), shop: Math.round(shop), score: Math.abs(shop - 250) + trail * 4 - Math.min(best, 300) * 0.6 });
  }
  out.sort((a, b) => a.score - b.score); for (const p of out) { if (pick.filter(q => q.kind === 'sea').length >= lakes) break; if (pick.every(q => hyp(p.x - q.x, p.z - q.z) > 500)) pick.push(p); }
  const C = 50, cells = new Map(), cell = (i, j) => i * 10007 + j; for (const q of paths) { const k = cell(Math.floor(q[0] / C), Math.floor(q[1] / C)); cells.has(k) ? cells.get(k).push(q) : cells.set(k, [q]); }
  const trailTo = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C); let d = 99; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) d = Math.min(d, near(cells.get(cell(i + a, j + b)) ?? [], x, z)); return d; };
  const open = (x, z, r) => { for (let q = 2.5; q <= r; q += 2.5) for (let k = 0; k < 12; k++) if (kind(x + Math.sin(k * T) * q, z + Math.cos(k * T) * q) === 'rough') return false; return true; };
  const known = new Map(), free = (x, z, r = 7) => { const k = Math.round(x * 2) * 100003 + Math.round(z * 2); if (!known.has(k)) known.set(k, trailTo(x, z) >= 7 && kind(x, z) === 'land' && level(x, z) < 1.3 && open(x, z, r) && !trunk(x, z, 6) && (r < 7 ? out1(x, z) : field(x, z)) && least(chairs, x, z) >= 18 && !things.some(t => hyp(t[0] - x, t[1] - z) < 9)); return known.get(k); };
  const apart = (x, z, list, d) => list.every(q => hyp(q.x - x, q.z - z) >= d);
  // The ones that go straight up are kept as planes are, in a row along a flying field, noses to it: beside the strip where there is one, else on the levellest open ground that is out of town, 45 m and more from any house (Finn, 2026-12-30: "all like parked behind the
  // buildings ... make sure they're in places that make more sense"). High Flange's have pads of their own up on the plateaus (planeland.js UP), but for the Flat Pedal; Little Ringham is small, and has two.
  const TWO = { paradise: ['whip', 'brevet'], ridgegap: ['quill', 'adjuster'], bridges: ['whip', 'brevet'], fourwinds: ['quill', 'flatpedal'], tutorial: ['quill'], driftless: ['brevet', 'flatpedal'], fellsisland: ['adjuster', 'dropper'], highland: ['quill', 'dropper'], redwood: ['whip', 'adjuster'], volcano: ['flatpedal', 'dropper'],
    strade: ['quill', 'brevet'], fattire: ['whip', 'flatpedal'], wheelhouse: ['brevet', 'flatpedal'], homespoke: ['quill', 'dropper'], harvard: ['brevet', 'adjuster'], dropout: ['whip', 'flatpedal'], highflange: ['flatpedal'] }[id];
  const crew = [...id === 'bridges' ? [] : ['field'], ...TWO.filter(k => k !== 'dropper')], GAP = 16;
  const flat = (x, z) => { let lo = Infinity, hi = -Infinity; for (let i = -6; i <= 6; i += 3) for (let j = -6; j <= 6; j += 3) { const y = world.height(x + i, z + j); lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi - lo < 1.2; };      // a hangar's floor
  const row = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a), got = []; for (let i = 0, gone = 0; i < 9 && got.length < crew.length; i++) { const px = x + s * GAP * i, pz = z + c * GAP * i; if (free(px, pz) && (crew[got.length] !== 'field' || flat(px, pz) && story.every(q => hyp(q[0] - px, q[1] - pz) > q[2] + 14)) && apart(px, pz, pick, 20)) { got.push([px, pz]); gone = 0; } else if (++gone > 1 && got.length) break; } return got; };      // one gap at a time is let by
  const beside = P => { let best = { got: [] }; const s = Math.sin(P.h), c = Math.cos(P.h), end = P.n === 'strip' ? 100 : 500;
    for (const e of [1, -1]) for (let o = 20; o <= 44; o += 3) for (let t = -10; t < end; t += 8) { const got = row(P.x + s * t + c * e * o, P.z + c * t - s * e * o, P.h); if (got.length > best.got.length) best = { got, h: P.h - e * Math.PI / 2 }; } return best; };
  // A strip with its hangar beside it first, further out of town before nearer; where no strip has room for one, a field of their own, and the Tailwind at the strip there is.
  const TIERS = [[100, 200], [70, 120], [45, 60]], was = pick.find(p => p.kind === 'land'); let strip = was, club = { got: [] };
  const seek = least => { let top = -1e9, best = null; for (let x = -H + 120; x < H - 120; x += 10) for (let z = -H + 120; z < H - 120; z += 10) { if (kind(x, z) !== 'land') continue; const trail = trailTo(x, z); if (trail > 60 || trail < 9) continue;
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; if (!runs(x, z, a) || !apart(x, z, pick, 60)) continue; let on = 0; for (let t = 0; t <= 170; t += 10) if (trailTo(x + Math.sin(a) * t, z + Math.cos(a) * t) < 8) on++; if (on > 3) continue;
      const p = { kind: 'land', n: 'strip', x, z, h: +a.toFixed(3), run: 170, trail: Math.round(trail), shop: Math.round(near(shops, x, z)) }, c = beside(p), score = c.got.length * 200 - Math.max(0, p.shop - 200) * 0.4 - p.trail * 2; if (c.got.length >= least && score > top) { top = score; best = [p, c]; } } }
    return best; };
  const take = b => { if (!b) return false; if (strip) pick.splice(pick.indexOf(strip), 1); [strip, club] = b; pick.push(strip); return true; };
  if (strip) for (far of TIERS) { known.clear(); const c = beside(strip); if (c.got.length > club.got.length) club = c; if (club.got.length) break; }
  // (none on Wrenchberg: the only level ground long enough is the town's own lawn, and Finn had seen too many planes in that town)
  const room = id !== 'wheelhouse'; if (!club.got.length && room) for (far of TIERS) { known.clear(); if (strip) pick.splice(pick.indexOf(strip), 1); const b = seek(Math.min(2, crew.length)); if (strip) pick.push(strip); if (take(b)) break; }
  if (!club.got.length) for (far of TIERS) { if (club.got.length === crew.length) break; known.clear(); if (!strip && room) take(seek(0));
    let top = club.got.length * 200 - 200;
    for (let x = -H + 60; x < H - 60; x += 8) for (let z = -H + 60; z < H - 60; z += 8) { if (!free(x, z)) continue; const trail = trailTo(x, z); if (trail > 45) continue; const shop = near(shops, x, z);
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, got = row(x, z, a), score = got.length * 200 - shop * 0.4 - trail * 2; if (!got.length || score <= top) continue; top = score; const m = got[got.length >> 1], long = h => { let t = 6; while (t < 90 && kind(m[0] + Math.sin(h) * t, m[1] + Math.cos(h) * t) !== 'rough') t += 4; return t; }, l = a + Math.PI / 2, r = a - Math.PI / 2; club = { got, h: long(l) >= long(r) ? l : r }; } }
  }
  const put = (kind, x, z, h, n) => pick.push({ kind, n, x: Math.round(x), z: Math.round(z), h: +Math.atan2(Math.sin(h), Math.cos(h)).toFixed(3), run: 0, trail: Math.round(trailTo(x, z)), shop: Math.round(near(shops, x, z)) });
  // The Dropper waits on the bank by a seaplane.
  club.got.forEach(([x, z], i) => put(crew[i], x, z, club.h, 'field'));
  // One there was no room for in the row stands by itself along the strip, either side.
  if (strip) for (const k of crew.slice(club.got.length)) { const s = Math.sin(strip.h), c = Math.cos(strip.h); let best = null; for (const e of [1, -1]) for (let o = 14; o <= 40; o += 2) for (let t = 0; t <= 130; t += 5) { const x = strip.x + s * t + c * e * o, z = strip.z + c * t - s * e * o, d = o + hyp(x - club.got[0]?.[0], z - club.got[0]?.[1]) * 0.5; if ((!best || d < best.d) && free(x, z) && apart(x, z, pick, 15)) best = { x, z, d, h: strip.h - e * Math.PI / 2 }; } if (best) put(k, best.x, best.z, best.h, 'field'); }
  if (TWO.includes('dropper')) { let best = null; for (const sea of pick.filter(p => p.kind === 'sea')) for (let r = 15; r < 70 && !best; r += 3) for (let k = 0; k < 24 && !best; k++) { const x = Math.round(sea.x + Math.sin(k * T / 2) * r), z = Math.round(sea.z + Math.cos(k * T / 2) * r); if (free(x, z, 6) && apart(x, z, pick, 15)) best = [x, z, sea.h]; } if (best) put('dropper', ...best, 'bank'); }
  // The hangar's strip and its lane: to the nearest trail or road it can go straight to, off the strip.
  const hut = pick.find(p => p.kind === 'field'); if (hut) {
    const on = strip && hyp(strip.x - hut.x, strip.z - hut.z) < 200 ? strip : null, s = Math.sin(hut.h), c = Math.cos(hut.h), a = [hut.x + s * 9, hut.z + c * 9], S = on && [Math.sin(on.h), Math.cos(on.h)], LONG = 120;
    hut.strip = on && [on.x, on.z, on.h, LONG]; hut.lane = null;
    const off = (x, z) => { if (!on) return true; const u = (x - on.x) * S[0] + (z - on.z) * S[1], v = (x - on.x) * S[1] - (z - on.z) * S[0]; return u < -14 || u > LONG + 4 || Math.abs(v) > 7.5; }, clear = (x0, z0, x1, z1) => { const n = Math.ceil(hyp(x1 - x0, z1 - z0) / 2); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (i < n - 3 && kind(x, z) !== 'land' || !off(x, z) || trunk(x, z, 1.6) || near(things, x, z) < 4 || pick.some(p => p !== hut && hyp(p.x - x, p.z - z) < 6) || hyp(hut.x - x, hut.z - z) < 8.5) return false; } return true; };
    // From the hangar's door if that is open, or round its corner; or from the strip's own edge, whichever is shortest.
    let least = 1e9; const from = [[a, 0], ...on ? Array.from({ length: 28 }, (_, i) => { const u = (i >> 1) * 10, e = i % 2 ? 7.8 : -7.8; return [[on.x + S[0] * u + S[1] * e, on.z + S[1] * u - S[0] * e], 15]; }) : [-1, 1].map(e => [[hut.x + c * 11 * e + s * 7, hut.z - s * 11 * e + c * 7], 10, a])];
    for (const [f, more, via] of from) for (const q of paths) { const d = hyp(q[0] - f[0], q[1] - f[1]) + more; if (d < least && d < 150 && clear(...f, q[0], q[1])) { least = d; hut.lane = [...via ?? [], ...f, q[0], q[1]]; } }
    hut.lane &&= hut.lane.map(v => Math.round(v * 10) / 10);
  }
  say(JSON.stringify(pick.map(p => ({ ...p, wall: Math.round(least(walls, p.x, p.z)) }))));
}
