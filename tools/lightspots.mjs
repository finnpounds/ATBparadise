// Finds where the light rooms of src/lightworks.js stand and writes src/lightspots.js: `node tools/lightspots.mjs` for every island (four at a time), `node tools/lightspots.mjs paradise homespoke` for those only,
// `MAP=x node tools/lightspots.mjs` prints one. It looks at the finished land for ground nothing has, near a trail, that suits each kind: a hillside for a niche, two shores for a gate, a straight stretch to ride
// past for a passage, high ground for a ring. No dice. Run by hand and not again without need: a room that moves keeps its name, and so whoever has sat in it. If check.mjs says something new stands in
// one, run it for that island only: it keeps every one that still stands clear and looks for the rest (FRESH=1 looks for them all).
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const OUT = new URL('../src/lightspots.js', import.meta.url), id = process.env.MAP;
// Which kinds an island has and what each is called, the most wanted first; `n` how many of them it gets.
const NAMES = {
  tutorial: { n: 4, room: 'Upstairs Window', way: 'The Long Blink', niche: 'The Pantry', gate: 'Night Light', ring: 'Flat on Your Back' },
  fourwinds: { n: 7, room: 'The Quiet Square', well: 'Bottom of the Sky', way: 'Colour Correction', field: 'No Corners', niche: 'Hold Still', gate: 'The Other Side', ring: 'Plate of Sky' },
  paradise: { n: 5, room: 'Six O’Clock Room', gate: 'Lake Door', field: 'Soft Edges', well: 'The Inkwell', ring: 'Mesa Bowl', way: 'Low Beam', niche: 'Ember Shelf' },
  ridgegap: { n: 5, well: 'The Dry Stack', way: 'Second Shift', room: 'Mill Ceiling', niche: 'Banked Fire', field: 'Lint', ring: 'Third Ridge Bowl', gate: 'Quarry Slot' },
  bridges: { n: 5, room: 'Meeting House', gate: 'Lamp Across the Water', way: 'Uncovered Bridge', well: 'Sugar Kettle', niche: 'Root Cellar', ring: 'Hay Ring', field: 'Whiteout' },
  driftless: { n: 5, well: 'The Empty Silo', room: 'Milk Room', way: 'Coulee Gate', field: 'Butter', niche: 'Spring House', ring: 'Pasture Bowl', gate: 'Trout Light' },
  fellsisland: { n: 5, room: 'Puddingstone Room', well: 'Standpipe', way: 'Rush Hour', niche: 'Glacier’s Pocket', gate: 'Reservoir Light', ring: 'Bear Bowl', field: 'Plain Air' },
  highland: { n: 5, room: 'The Shieling', well: 'Broch of the Sky', ring: 'Heather Bowl', niche: 'Peat Glow', gate: 'Lochlight', way: 'The Gloaming', field: 'Haar' },
  redwood: { n: 5, well: 'Heartwood', room: 'Fog Room', way: 'Understory', niche: 'Nurse Log', field: 'Marine Layer', ring: 'Bald Hill Bowl', gate: 'Lagoon Light' },
  volcano: { n: 5, ring: 'The Little Crater', field: 'Slow Lava', well: 'The Vent', room: 'Ash Room', niche: 'Hot Pocket', way: 'Lava Tube', gate: 'Steam Door' },
  strade: { n: 5, room: 'La Stanza', field: 'Tramonto', way: 'Galleria', niche: 'La Nicchia', well: 'Il Pozzo', ring: 'Threshing Floor', gate: 'La Porta' },
  fattire: { n: 5, field: 'Out in the Dune', room: 'Cabana Sky', well: 'Ice Hole', ring: 'Sand Dollar', way: 'Warm Front', niche: 'Conch', gate: 'Tide Door' },
  wheelhouse: { n: 5, room: 'Hub Room', gate: 'Far Shore', way: 'True North', well: 'Seat Tube', field: 'Neutral', niche: 'Dropout Glow', ring: 'Rim' },
  homespoke: { n: 5, room: 'The Spare Room', way: 'Walk Me Home', gate: 'Porch Light', field: 'Red Slab Red', niche: 'Hearth', well: 'The Deep End', ring: 'Saucer' },
  harvard: { n: 4, room: 'Reading Room', field: 'Blank Page', way: 'Reading Period', gate: 'River Lamp', well: 'Office Hours', niche: 'Carrel', ring: 'The Oval' },
  dropout: { n: 5, field: 'Golden Hour', way: 'Smooth Concrete', ring: 'Empty Pool', room: 'Beach Ceiling', well: 'Lighthouse, Inside Out', niche: 'Sun Pocket', gate: 'Jetty Light' },
  highflange: { n: 5, room: 'The Four O’Clock', way: 'Arch Light', well: 'Water Tower', niche: 'Ticket Window', ring: 'Turntable', gate: 'Signal', field: 'Steam' },
};
const LOOK = { tutorial: 'white', fourwinds: 'concrete', paradise: 'earth', ridgegap: 'brick', bridges: 'timber', driftless: 'stone', fellsisland: 'stone', highland: 'stone', redwood: 'timber', volcano: 'black', strade: 'earth', fattire: 'white', wheelhouse: 'concrete', homespoke: 'timber', harvard: 'brick', dropout: 'concrete', highflange: 'rust' };
const row = q => '{ ' + Object.entries(q).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') + ' }';
if (!id) {
  const was = (await import(OUT)).LIGHTS, ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(NAMES), queue = [...ids], got = { ...was };
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const m = queue.shift(); await new Promise(done => { let s = ''; const p = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, MAP: m } }); p.stdout.on('data', d => { s += d; }); p.stderr.pipe(process.stderr); p.on('close', () => { try { got[m] = JSON.parse(s.trim().split('\n').at(-1)); } catch { console.error(`${m}: failed`); } done(); }); }); } }));
  writeFileSync(OUT, `// Where the light rooms stand (lightworks.js says what each kind is), written by tools/lightspots.mjs: change the tool, not this.\n// k: the kind, n: its name, a: the way its door faces, plan and hole: its shape and its opening's, look: what it is built of, hue: its evening's colours, bench: where you see it from, p: the paths to it, [x, z, x, z...].\nexport const LIGHTS = {\n${Object.keys(NAMES).filter(m => got[m]).map(m => `  ${m}: [\n${got[m].map(q => `    ${row(q)},`).join('\n')}\n  ],`).join('\n')}\n};\n`);
  process.exit(0);
}
const say = (...a) => console.error(`${id}:`, ...a), t0 = Date.now(); console.log = () => {};
const { land } = await import('./lastland.mjs'), { holds } = await import('./holds.mjs'), { KEEP } = await import('./waykeep.mjs'), HERDS = await land(), from = n => import(`../src/${n}.js`), world = await from('world'), V = await from('venues'), hikes = await from('hikes');
(await from('horsecourse')).layHorsePlaces(world); hikes.layHikes(world); const boxes = (await from('boxspots')).layBoxes(); (await from('toproads')).layTopRoads(world); const towns = await from('hobbyTowns'); towns.layHobbyTowns(world); (await from('halfstep')).layHalfStep(world);
if (id === 'wheelhouse') (await from('lastchair')).layLastChair(); if (id === 'bridges') (await from('marinas')).layMarinas();
const out = (await from('outPlaces')).layOut(world), { bellsAlong } = await from('smallPlaces'), W = await from('ways'); W.layWays(world); (await from('discholes')).layDiscs(world, V); (await from('damaspots')).layDama(world, V, towns.HOBBY?.cup?.stage);
const H = await holds(world, HERDS), { HALF } = world, hyp = Math.hypot;
for (const h of hikes.HIKES) { for (const p of h.pts) H.hold(p[0], p[1], 2.5); if (h.deck) H.hold(h.deck.x, h.deck.z, 9); if (h.slide) for (const p of h.slide.pts) H.hold(p[0], p[2], 2.5); }
for (const b of boxes) H.hold(b.x, b.z, 4); for (const d of world.DROP_SPOTS) H.hold(d.x ?? d[0], d.z ?? d[1], 4); for (const w of [...W.SHORT, ...W.SPURS]) for (const q of w.pts) H.hold(q[0], q[1], 2);
for (const g of world.GRINDS) for (const p of g.pts) H.hold(p[0], p[2], 4);
for (const [k, x, z, , o] of out) if (k === 'bellFence') for (const b of bellsAlong(world, o.along, o)) H.hold(b.x, b.z, 1.6); else H.hold(x, z, 14);
for (const [x, z, r] of KEEP[id] ?? []) H.hold(x, z, r + 3);
for (const c of V.COURSES) for (const h of c.holes) for (let i = 0; i <= 8; i++) H.hold(h.tee[0] + (h.basket[0] - h.tee[0]) * i / 8, h.tee[1] + (h.basket[1] - h.tee[1]) * i / 8, 12);
for (const s of world.SEGMENTS ?? []) if (s.at) H.hold(s.at[0], s.at[1], 6);
{ const { PEOPLE } = await from('people'); for (const p of PEOPLE) H.hold(p.x, p.z, 6); }

const L = await from('lightworks'), now = (await from('lightspots')).LIGHTS[id] ?? [], WANT = NAMES[id], y = (x, z) => world.height(x, z, false), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const wet = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice' || world.waterAt(x, z) >= 0; }, rideable = q => !q.gap && !q.bridge && !(KEEP.shut ?? []).includes(q.name);
const trail = (x, z) => { const [d, p, i] = world.nearestPath(x, z, rideable); if (!p) return null; let best = null; for (let j = Math.max(0, i - 4); j + 3 < p.pts.length && j <= i + 4; j += 2) { const ax = p.pts[j], az = p.pts[j + 1], dx = p.pts[j + 2] - ax, dz = p.pts[j + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), q = [ax + dx * t, az + dz * t], e = hyp(q[0] - x, q[1] - z); if (!best || e < best.d) best = { d: e, x: q[0], z: q[1], a: Math.atan2(dx, dz), half: world.halfAt(p, j), p }; } return best; };
const off = (x, z) => { const [d, p, i] = world.nearestPath(x, z); return p ? d - world.halfAt(p, i) : 99; };
const T = new Map(), key = (x, z) => Math.floor(x / 10) * 9973 + Math.floor(z / 10); for (const t of world.TREES) { const k = key(t[0], t[1]); T.has(k) ? T.get(k).push(t) : T.set(k, [t]); }
const trees = (x, z, r) => { let n = 0; const m = Math.ceil(r / 10); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (const t of T.get(key(x + i * 10, z + j * 10)) ?? []) if (hyp(t[0] - x, t[1] - z) < r) n++; return n; };
const houses = (x, z) => { let d = 120; for (const b of world.BUILDINGS) d = Math.min(d, hyp(b.x - x, b.z - z) - hyp(b.w, b.d) / 2); return d; };
const taken = [];
// Is all of its ground its own? And the room before a field or a niche.
const clear = (o, more = 1) => {
  const F = L.frameOf(o), [w, d] = L.sizeOf(o);
  for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) for (let j = -Math.ceil(d); j <= Math.ceil(d); j++) { const u = Math.sign(i) * Math.min(Math.abs(i), w) * (1 + more / w), v = Math.sign(j) * Math.min(Math.abs(j), d) * (1 + more / d), [x, z] = F.out(u, v); if (Math.abs(x) > HALF - 12 || Math.abs(z) > HALF - 12 || !H.free(x, z) || wet(x, z) || off(x, z) < 1.8 || H.solid(x, z)) return false; }
  if (o.k === 'field' || o.k === 'niche') for (let n = 1; n < 8; n++) { const [x, z] = F.out(0, d + n); if (wet(x, z) || world.blocked(x, z) && !H.byTree(x, z, 2.6) || y(x, z) > o.y + 1) return false; }
  return true;
};
// The path from (x, z), leaving the way `a` faces, to the nearest trail; null if there is no fair way.
function path(x, z, a, most = 62) {
  const q = trail(x + Math.sin(a) * 6, z + Math.cos(a) * 6); if (!q || hyp(q.x - x, q.z - z) > most) return null;
  const l = hyp(q.x - x, q.z - z), m = Math.min(7, l * 0.45), c = [x + Math.sin(a) * m, z + Math.cos(a) * m], n = Math.max(3, Math.round(l / 1.6)), P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, bend = Math.sin(t * Math.PI) * Math.min(2.2, l * 0.06) * (Math.round(x + z) % 2 ? 1 : -1), e = [(1 - t) ** 2 * x + 2 * t * (1 - t) * c[0] + t * t * q.x, (1 - t) ** 2 * z + 2 * t * (1 - t) * c[1] + t * t * q.z]; P.push([e[0] + (q.z - z) / l * bend * (t > 0.3 ? 1 : 0) * Math.min(1, (t - 0.3) * 4), e[1] - (q.x - x) / l * bend * (t > 0.3 ? 1 : 0) * Math.min(1, (t - 0.3) * 4)]); }
  for (let i = 0; i < P.length; i++) { const [X, Z] = P[i], g = off(X, Z); if (wet(X, Z) || (g > 1 && !H.free(X, Z)) || (g > 0.5 && world.blocked(X, Z, 0, undefined, 0.6) && !H.byTree(X, Z, 1.6)) || H.solid(X, Z) && g > 0.5) return null; if (i && Math.abs(y(X, Z) - y(...P[i - 1])) > 0.33 * hyp(X - P[i - 1][0], Z - P[i - 1][1]) + 0.05) return null; if (g < -0.3) { P.length = i + 1; break; } }
  return P.length > 1 ? P.flat().map(r1) : null;
}
// It, with its door's paths, if it can stand there.
function fit(o) {
  o.x = r1(o.x); o.z = r1(o.z); o.a = r2(o.a);
  { const F = L.frameOf(o), [w, d] = L.sizeOf(o); let lo = 1e9, hi = -1e9; for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1]]) { const [x, z] = F.out(i * w, j * d); if (!H.free(x, z) || off(x, z) < 1.8) return null; const h = y(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > (o.k === 'way' ? 3.2 : 1.8)) return null; }      // (the quick look, first)
  const S = L.stood(world, o); if (S.bad) return null; const K = L.KINDS[o.k];
  if (S.lift > { ring: 1.5, niche: 1.1, way: 1, well: 1.3, gate: 0.9 }[o.k] || S.lift > 1.5 || (!{ ring: 1, niche: 1, way: 1, well: 1, gate: 1 }[o.k] && S.lift > 1) || Math.abs(S.fall) > 0.075) return null;
  if (!clear({ ...o, y: S.y })) return null; if (K.shut) return { ...o, S };
  const F = L.frameOf(o), D = L.sizeOf(o)[1], p = []; for (const s of K.both ? [1, -1] : [1]) { const l = S.ramps.find(r => r.s === s)?.L ?? 0, w = path(...F.out(0, s * (D + l + 0.4)), s > 0 ? o.a : o.a + Math.PI); if (!w) return null; p.push(w); }
  return { ...o, p, S };
}
const STEP = Math.max(7, HALF / 70), best = { room: [], well: [], ring: [], field: [], niche: [], gate: [], way: [] }, put = (k, score, o) => best[k].push({ score, o }), mid = [...world.PATHS].length;
const base = k => ({ k, plan: Object.keys(L.KINDS[k].loop)[0] }), hs = []; for (let i = 0; i < 400; i++) { const p = world.PATHS[i * 7 % mid]; hs.push(y(p.pts[0], p.pts[1])); } hs.sort((a, b) => a - b); const rank = h => hs.findIndex(v => v > h) < 0 ? 1 : hs.findIndex(v => v > h) / hs.length;
for (let x = -HALF + 20; x < HALF - 20; x += STEP) for (let z = -HALF + 20; z < HALF - 20; z += STEP) {
  const d = off(x, z); if (d < 5 || d > 52 || !H.free(x, z) || wet(x, z)) continue;
  const Y = y(x, z), g = [y(x + 3, z) - y(x - 3, z), y(x, z + 3) - y(x, z - 3)].map(v => v / 6), slope = hyp(...g); if (slope > 0.42) continue;
  const q = trail(x, z); if (!q) continue; const toward = Math.atan2(q.x - x, q.z - z), near = houses(x, z); if (near < 14) continue; const calm = Math.min(60, near) / 30, wood = trees(x, z, 22), here = trees(x, z, 5), far = d > 12 ? 1 : 0.4;
  if (slope < 0.17) for (const da of [0, 0.6, -0.6]) {
    const a = toward + da; let o;
    if (here < 7 && (o = fit({ ...base('room'), x, z, a }))) put('room', 3 + calm + far - slope * 6 - here * 0.2 - Math.abs(wood - 14) * 0.04, o);
    if (here < 8 && (o = fit({ ...base('well'), x, z, a }))) put('well', 3 + calm + far + Math.min(1.5, wood * 0.06) - slope * 6 - here * 0.15, o);
    if (d > 9 && wood < 14 && (o = fit({ ...base('ring'), x, z, a }))) put('ring', 3 + calm + far + 2 * rank(Y) - slope * 6 - wood * 0.12, o);
    if (wood < 24 && (o = fit({ ...base('field'), x, z, a }))) { const s = Math.sin(a), c = Math.cos(a); put('field', 4 + calm + far - slope * 5 - trees(x + s * 14, z + c * 14, 9) * 0.35 - here * 0.2, o); }
  } else { const a = Math.atan2(-g[0], -g[1]); if (Math.cos(a - toward) > 0.2) { const o = fit({ ...base('niche'), x, z, a }); if (o) put('niche', 4 + calm + slope * 5 - here * 0.3 - trees(x + Math.sin(a) * 7, z + Math.cos(a) * 7, 5) * 0.3, o); } }
}
for (const p of world.PATHS) if (rideable(p)) { let l = 0; for (let i = 0; i + 3 < p.pts.length; i += 2) { l += hyp(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]); if (l < STEP * 1.6) continue; l = 0; const a = Math.atan2(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]);
  for (const side of [1, -1]) for (const w of [6.5, 9, 12]) for (const da of [0, 0.18, -0.18]) { const x = p.pts[i] + Math.cos(a) * side * (w + p.half), z = p.pts[i + 1] - Math.sin(a) * side * (w + p.half); if (!H.free(x, z) || wet(x, z) || Math.abs(x) > HALF - 30 || Math.abs(z) > HALF - 30) continue; const near = houses(x, z); if (near < 16) continue; const o = fit({ ...base('way'), x, z, a: a + da }); if (o) { const here = trees(x, z, 13); put('way', 4 + Math.min(60, near) / 40 - Math.abs(o.S.fall) * 12 - o.S.lift - here * 0.08 - (p.surface === 'road' ? 1.5 : 0), o); } } } }
// A gate: from a trail's side of some water straight over it.
for (const p of world.PATHS) if (rideable(p)) { let l = STEP * 1.3; for (let i = 0; i + 3 < p.pts.length; i += 2) { l += hyp(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]); if (l < STEP * 1.3) continue; l = 0;
  for (let q = 0; q < 24; q++) { const a = q * Math.PI / 12, s = Math.sin(a), c = Math.cos(a), at = n => [p.pts[i] + s * n, p.pts[i + 1] + c * n]; let n = 0; while (n < 34 && !wet(...at(n))) n++; if (n >= 34 || n < p.half + 4) continue; let m = n; while (m < n + 130 && wet(...at(m))) m++; const wide = m - n; if (wide < 16 || wide > 115) continue;
    const seat = at(n - 2.4), [gx, gz] = at(m + 2.2); if (off(...seat) < 1.5 || !H.free(...seat) || world.blocked(...seat, 0, undefined, 1) && !H.byTree(...seat, 2) || houses(gx, gz) < 12) continue; if (Math.abs(y(...at(n - 1.2)) - y(...seat)) > 0.6) continue;
    const o = fit({ ...base('gate'), x: gx, z: gz, a: a + Math.PI }); if (!o) continue; const w = path(seat[0] - s * 1.2, seat[1] - c * 1.2, a + Math.PI, 40); if (!w) continue; put('gate', 5 - Math.abs(wide - 38) * 0.035 - trees(gx - s * 4, gz - c * 4, 4) * 0.4 - (o.S.y > y(...seat) + 5 ? 2 : 0), { ...o, bench: seat.map(r1), p: [w] }); } } }
// The best of each, well apart; the kinds with the fewest places first.
const PLANS = [['square', 'square'], ['round', 'round'], ['long', 'slot'], ['round', 'oval'], ['square', 'round']], no = Object.keys(NAMES).indexOf(id), done = [], apart0 = Math.max(75, HALF * 0.3);
if (!process.env.FRESH) for (const q of now) { const o = { ...q }, S = L.stood(world, o); if (!S.bad && clear({ ...o, y: S.y }, 0.3)) { done.push(q); taken.push([q.x, q.z]); } else say(`${q.n} no longer stands clear`); }
const order = Object.keys(WANT).filter(k => k !== 'n' && !done.some(q => q.k === k)); say(Object.entries(best).map(([k, l]) => `${k} ${l.length}`).join(', '));
for (const l of Object.values(best)) l.sort((a, b) => b.score - a.score);
for (const k of order) { if (done.length >= WANT.n) break; let got = null; for (const apart of [apart0, apart0 * 0.6, 40]) if (!got) got = best[k].find(({ o }) => taken.every(t => hyp(t[0] - o.x, t[1] - o.z) > apart && (!o.bench || hyp(t[0] - o.bench[0], t[1] - o.bench[1]) > 25))); if (!got) { say(`nowhere for a ${k}`); continue; }
  const { S, ...o } = got.o, i = done.length; taken.push([o.x, o.z]); if (k === 'room') [o.plan, o.hole] = PLANS[no % PLANS.length]; if (k === 'well') o.hole = 'eye'; if (o.plan === 'long') { const f = fit({ ...o }); if (!f) { [o.plan, o.hole] = PLANS[0]; } else o.p = f.p; }
  if (o.plan === 'round' && k === 'room') { const f = fit({ ...o }); if (!f) [o.plan, o.hole] = PLANS[0]; else o.p = f.p; }
  done.push({ k, n: WANT[k], x: o.x, z: o.z, a: o.a, plan: o.plan, ...(o.hole && { hole: o.hole }), look: LOOK[id], hue: (i + no) % L.PALETTES, ...(o.bench && { bench: o.bench }), p: o.p }); say(`   ${WANT[k]} (${k}) at ${o.x}, ${o.z}: score ${got.score.toFixed(1)}, lift ${S.lift.toFixed(2)}, off ${trail(o.x, o.z).p.name}`); }
say(`${done.length} in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.stdout.write('\n' + JSON.stringify(done) + '\n'); process.exit(0);
