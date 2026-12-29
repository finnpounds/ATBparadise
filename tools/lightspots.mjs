// Finds where the light rooms of src/lightworks.js stand and writes src/lightspots.js: `node tools/lightspots.mjs` for every island (four at a time), `node tools/lightspots.mjs paradise homespoke` for those only,
// `MAP=x node tools/lightspots.mjs` prints one. It looks at the finished land for ground nothing has, near a trail, that suits each kind: a hillside with a long view for a lookout, a bank before wide water for a shore, high
// ground for a ring, and for a ride a stretch of trail that bends both ways, with banks and rollers in it. What looks out looks to where the sun goes down, if it can. No dice. Run by hand and not again without need: a room that moves keeps its name, and so whoever has sat in it. If check.mjs says something new stands in
// one, run it for that island only: it keeps every one that still stands clear and looks for the rest (FRESH=1 looks for them all).
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const OUT = new URL('../src/lightspots.js', import.meta.url), id = process.env.MAP;
// Which kinds an island has and what each is called, the most wanted first; `n` how many of them it gets, and its rides besides.
const NAMES = {
  tutorial: { n: 3, rides: ['The Long Blink'], nest: 'Down the Hall', sieve: 'Pinholes', room: 'Upstairs Window', lookout: 'The Good Chair', shore: 'Night Light', ring: 'Flat on Your Back', court: 'Clean Sheet' },
  fourwinds: { n: 6, rides: ['Colour Correction', 'Eleven Minutes Past'], nest: 'Five O’Clock Shadow', sieve: 'Colander', lamps: 'The Undersky', room: 'The Quiet Square', shore: 'The Other Side', well: 'Bottom of the Sky', lookout: 'Hold Still', court: 'No Corners', ring: 'Plate of Sky' },
  paradise: { n: 4, rides: ['Low Beam', 'Peach Pit'], nest: 'Spyglass Hill', sieve: 'Day Stars', shore: 'Lake Room', room: 'Six O’Clock Room', lookout: 'Ember Shelf', well: 'The Inkwell', ring: 'Mesa Bowl', court: 'Soft Edges' },
  ridgegap: { n: 4, rides: ['Second Shift', 'Bobbin'], nest: 'Drift Mine', sieve: 'Thread Count', lookout: 'Third Ridge', well: 'The Dry Stack', room: 'Mill Ceiling', shore: 'Quarry Room', court: 'Lint', ring: 'Third Ridge Bowl' },
  bridges: { n: 4, rides: ['Uncovered Bridge', 'Mud Season'], nest: 'Four Farms Deep', sieve: 'Woodpecker', shore: 'Ice House', room: 'Meeting House', lookout: 'Hayloft Door', well: 'Sugar Kettle', ring: 'Hay Ring', court: 'Whiteout' },
  driftless: { n: 4, rides: ['Coulee Run', 'Second Cutting'], nest: 'Barn Door', sieve: 'Corn Crib', lookout: 'Party Line', well: 'The Empty Silo', room: 'Milk Room', shore: 'Spring House', court: 'Butter', ring: 'Pasture Bowl' },
  fellsisland: { n: 4, rides: ['Rush Hour', 'Orange Line'], nest: 'Cut Granite', sieve: 'Acorn Cap', shore: 'Reservoir Light', room: 'Puddingstone Room', lookout: 'Glacier’s Pocket', well: 'Standpipe', ring: 'Bear Bowl', court: 'Plain Air' },
  highland: { n: 4, rides: ['The Gloaming', 'Last Orders'], nest: 'Wee Hours', sieve: 'Midges', lamps: 'The Night Cairn', shore: 'Lochlight', lookout: 'Peat Glow', room: 'The Shieling', well: 'Broch of the Sky', ring: 'Heather Bowl', court: 'Haar' },
  redwood: { n: 4, rides: ['Understory', 'Growth Ring'], nest: 'Knothole', sieve: 'Root Cellar', well: 'Heartwood', lookout: 'Nurse Log', shore: 'Lagoon Light', room: 'Fog Room', court: 'Marine Layer', ring: 'Bald Hill Bowl' },
  volcano: { n: 4, rides: ['Lava Tube', 'Slow Lava'], nest: 'Magma Chamber', sieve: 'Pumice', ring: 'The Little Crater', lookout: 'Hot Pocket', shore: 'Steam Room', well: 'The Vent', room: 'Ash Room', court: 'Ash Wall' },
  strade: { n: 4, rides: ['Galleria', 'Controluce'], nest: 'Cannocchiale', sieve: 'Colapasta', lookout: 'La Loggia', court: 'Tramonto', room: 'La Stanza', shore: 'La Riva', well: 'Il Pozzo', ring: 'L’Aia' },
  fattire: { n: 4, rides: ['Warm Front', 'Sno Cone'], nest: 'Undertow', sieve: 'Sandpiper', shore: 'Tide Room', court: 'Out in the Dune', room: 'Cabana Sky', lookout: 'Conch', well: 'Ice Hole', ring: 'Sand Dollar' },
  wheelhouse: { n: 4, rides: ['True North', 'Chain Reaction'], nest: 'Four Stages', sieve: 'Spoke Holes', shore: 'Far Shore', room: 'Hub Room', lookout: 'Saddle Up', well: 'Seat Tube', court: 'Neutral', ring: 'Rim' },
  homespoke: { n: 4, rides: ['Walk Me Home', 'Hallway Light'], nest: 'Long Exposure', sieve: 'Salt Shaker', lookout: 'The Porch', shore: 'Bath Night', room: 'The Spare Room', well: 'The Deep End', court: 'Red Slab Red', ring: 'Saucer' },
  harvard: { n: 3, rides: ['Reading Period'], nest: 'Tenure Track', sieve: 'Card Catalogue', room: 'Reading Room', shore: 'River Room', court: 'Blank Page', lookout: 'Carrel', well: 'Office Hours', ring: 'The Oval' },
  dropout: { n: 4, rides: ['Smooth Concrete', 'Coping'], nest: 'Telephoto', sieve: 'Drain Cover', ring: 'Empty Pool', shore: 'Sun Pocket', lookout: 'Lifeguard Chair', room: 'Beach Ceiling', well: 'Lighthouse, Inside Out', court: 'Golden Hour' },
  highflange: { n: 4, rides: ['Arch Light', 'Night Train'], nest: 'Light at the End', sieve: 'Punched Ticket', well: 'Water Tower', lookout: 'Signal Box', room: 'The Four O’Clock', shore: 'Waiting Room', ring: 'Turntable', court: 'Steam' },
};
const LOOK = { tutorial: 'white', fourwinds: 'concrete', paradise: 'earth', ridgegap: 'brick', bridges: 'timber', driftless: 'stone', fellsisland: 'stone', highland: 'stone', redwood: 'timber', volcano: 'black', strade: 'earth', fattire: 'white', wheelhouse: 'concrete', homespoke: 'timber', harvard: 'brick', dropout: 'concrete', highflange: 'rust' };
const BANKS = new URL('../src/lightbanks.js', import.meta.url), row = q => '{ ' + Object.entries(q).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') + ' }';
// BANKS=1: where there is room for a bank of earth up to each one's roof, to ride up it (lightroofs.js), on the land as it is with the rooms where they are; writes src/lightbanks.js instead.
if (!id && process.env.BANKS) {
  const got = { ...(await import(BANKS)).BANKS }, ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(NAMES), queue = [...ids]; for (const k of Object.keys(got)) if (ids.includes(k.split(':')[0])) delete got[k];
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const m = queue.shift(); await new Promise(done => { let s = ''; const p = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, MAP: m } }); p.stdout.on('data', d => { s += d; }); p.stderr.pipe(process.stderr); p.on('close', () => { try { Object.assign(got, JSON.parse(s.trim().split('\n').at(-1))); } catch { console.error(`${m}: failed`); } done(); }); }); } }));
  writeFileSync(BANKS, `// Where there is ground for a bank of earth up to a light room's roof (lightroofs.js), written by tools/lightspots.mjs with BANKS=1: change the tool, not this.\n// a: which way it goes out, in the room's own frame; w: half its width; s: its shoulders; L: how far it runs out, metres, but for a court, whose L is a share of the most it could.\nexport const BANKS = {\n${Object.keys(NAMES).flatMap(m => Object.keys(got).filter(k => k.split(':')[0] === m)).map(k => `  ${JSON.stringify(k)}: ${row(got[k])},`).join('\n')}\n};\n`);
  process.exit(0);
}
if (!id) {
  const was = (await import(OUT)).LIGHTS, ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(NAMES), queue = [...ids], got = { ...was };
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const m = queue.shift(); await new Promise(done => { let s = ''; const p = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, MAP: m } }); p.stdout.on('data', d => { s += d; }); p.stderr.pipe(process.stderr); p.on('close', () => { try { got[m] = JSON.parse(s.trim().split('\n').at(-1)); } catch { console.error(`${m}: failed`); } done(); }); }); } }));
  writeFileSync(OUT, `// Where the light rooms stand (lightworks.js says what each kind is), written by tools/lightspots.mjs: change the tool, not this.\n// k: the kind, n: its name, a: the way its door faces, plan and hole: its shape and its opening's, look: what it is built of, hue: its evening's colours, p: the path to it, [x, z, x, z...]; at: for a ride, the trail it stands over, a point every 2 m.\nexport const LIGHTS = {\n${Object.keys(NAMES).filter(m => got[m]).map(m => `  ${m}: [\n${got[m].map(q => `    ${row(q)},`).join('\n')}\n  ],`).join('\n')}\n};\n`);
  process.exit(0);
}
const say = (...a) => console.error(`${id}:`, ...a), t0 = Date.now(); console.log = () => {};
const { land } = await import('./lastland.mjs'), { holds } = await import('./holds.mjs'), { KEEP } = await import('./waykeep.mjs'), HERDS = await land(), from = n => import(`../src/${n}.js`), world = await from('world'), V = await from('venues'), hikes = await from('hikes');
(await from('horsecourse')).layHorsePlaces(world); hikes.layHikes(world); const boxes = (await from('boxspots')).layBoxes(); (await from('toproads')).layTopRoads(world); const towns = await from('hobbyTowns'); towns.layHobbyTowns(world); (await from('halfstep')).layHalfStep(world);
if (id === 'wheelhouse') (await from('lastchair')).layLastChair(); if (id === 'bridges') (await from('marinas')).layMarinas();
const out = (await from('outPlaces')).layOut(world), { bellsAlong } = await from('smallPlaces'), W = await from('ways'); W.layWays(world); (await from('discholes')).layDiscs(world, V); (await from('damaspots')).layDama(world, V, towns.HOBBY?.cup?.stage);
const shots = (await from('shotspots')).layShots(world, V), beach = (await from('beachspots')).layBeach(world).spot, camps = (await from('campspots')).layCamps(world).list, modern = (await from('modern')).layModern(world).list, { layGardens, GARDENS } = await from('gardens'); layGardens(world); const { layArt, ART } = await from('art'); layArt(world); const shops = (await from('trade')).layTrade(false, true);
const H = await holds(world, HERDS), { HALF } = world, hyp = Math.hypot;
for (const h of hikes.HIKES) { for (const p of h.pts) H.hold(p[0], p[1], 2.5); if (h.deck) H.hold(h.deck.x, h.deck.z, 9); if (h.slide) for (const p of h.slide.pts) H.hold(p[0], p[2], 2.5); }
for (const b of boxes) H.hold(b.x, b.z, 4); for (const d of world.DROP_SPOTS) H.hold(d.x ?? d[0], d.z ?? d[1], 4); for (const w of [...W.SHORT, ...W.SPURS]) for (const q of w.pts) H.hold(q[0], q[1], 2);
for (const g of world.GRINDS) for (const p of g.pts) H.hold(p[0], p[2], 4);
for (const [k, x, z, , o] of out) if (k === 'bellFence') for (const b of bellsAlong(world, o.along, o)) H.hold(b.x, b.z, 1.6); else H.hold(x, z, 14);
for (const [x, z, r] of KEEP[id] ?? []) H.hold(x, z, r + 3);
for (const c of V.COURSES) for (const h of c.holes) for (let i = 0; i <= 8; i++) H.hold(h.tee[0] + (h.basket[0] - h.tee[0]) * i / 8, h.tee[1] + (h.basket[1] - h.tee[1]) * i / 8, 12);
for (const s of world.SEGMENTS ?? []) if (s.at) H.hold(s.at[0], s.at[1], 6);
for (const r of [...shots.stands, shots.range].filter(Boolean)) for (let n = -2; n < 44; n += 4) H.hold(r.mat[0] + Math.sin(r.facing) * n, r.mat[1] + Math.cos(r.facing) * n, 5 + Math.max(0, n) * 0.18);      // nobody sits down in a line of fire
for (const t of [...beach?.things ?? [], ...camps]) H.hold(t.x, t.z, 5); if (beach) H.hold(beach.x ?? beach.hub.x, beach.z ?? beach.hub.z, 22);
{ const { PEOPLE } = await from('people'); for (const p of PEOPLE) H.hold(p.x, p.z, 6); }

for (const g of Object.values(GARDENS)) if (g) H.hold(g.x, g.z, 24); for (const P of shops) H.hold(P.x, P.z, 14); for (const s of ART.all) for (const [x, z] of [[s.x, s.z], ...s.on ?? []]) H.hold(x, z, 14); for (const B of modern) { H.hold(B.x, B.z, B.r + 8); for (let i = 0; i < (B.lane?.length ?? 0); i += 2) H.hold(B.lane[i], B.lane[i + 1], 3); }
const { sunAt } = await from('climate'), L = await from('lightworks'), now = (await from('lightspots')).LIGHTS[id] ?? [], WANT = NAMES[id], y = (x, z) => world.height(x, z, false), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const wet = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice' || world.waterAt(x, z) >= 0; }, rideable = q => !q.gap && !q.bridge && !(KEEP.shut ?? []).includes(q.name);
const trail = (x, z) => { const [d, p, i] = world.nearestPath(x, z, rideable); if (!p) return null; let best = null; for (let j = Math.max(0, i - 4); j + 3 < p.pts.length && j <= i + 4; j += 2) { const ax = p.pts[j], az = p.pts[j + 1], dx = p.pts[j + 2] - ax, dz = p.pts[j + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), q = [ax + dx * t, az + dz * t], e = hyp(q[0] - x, q[1] - z); if (!best || e < best.d) best = { d: e, x: q[0], z: q[1], a: Math.atan2(dx, dz), half: world.halfAt(p, j), p }; } return best; };
const off = (x, z) => { const [d, p, i] = world.nearestPath(x, z); return p ? d - world.halfAt(p, i) : 99; };
const T = new Map(), key = (x, z) => Math.floor(x / 10) * 9973 + Math.floor(z / 10); for (const t of world.TREES) { const k = key(t[0], t[1]); T.has(k) ? T.get(k).push(t) : T.set(k, [t]); }
const trees = (x, z, r) => { let n = 0; const m = Math.ceil(r / 10); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (const t of T.get(key(x + i * 10, z + j * 10)) ?? []) if (hyp(t[0] - x, t[1] - z) < r) n++; return n; };
const houses = (x, z) => { let d = 120; for (const b of world.BUILDINGS) d = Math.min(d, hyp(b.x - x, b.z - z) - hyp(b.w, b.d) / 2); return d; };
const taken = [];
if (process.env.BANKS) {
  const out = {}, R = await from('lightroofs');
  for (const q of now) { if (q.k === 'ride' || L.KINDS[q.k].hill) continue; const o = { ...q }, S = L.stood(world, o), K = L.KINDS[q.k], F = L.frameOf(o), [W, D] = L.sizeOf(o), own = q.p.flatMap(p => { const l = []; for (let i = 0; i < p.length; i += 2) l.push([p[i], p[i + 1]]); return l; }), up = K.H + 0.34, round = L.planOf(o).length > 4;
    const bare = (x, z, gap = 0.9) => H.free(x, z) && !wet(x, z) && off(x, z) > gap && !H.solid(x, z) && !own.some(p => hyp(p[0] - x, p[1] - z) < 1.9) && !o0.some(p => hyp(p[0] - x, p[1] - z) < 2.2), o0 = S.ramps?.flatMap(r => [0, 1, 2, 3].map(i => F.out(0, r.s * (D + r.L * i / 3)))) ?? [];
    if (o.k === 'ring' || o.k === 'well' || o.k === 'court') { let best = 0; for (const l of o.k === 'ring' ? [4.6, 4, 3.4, 2.8, 2.2] : o.k === 'well' ? [5, 4.5, 4, 3.5, 3] : [1, 0.85, 0.7, 0.55]) { let ok = true; for (let i = 0; i < 40 && ok; i++) { const a = i / 40 * Math.PI * 2 - Math.PI, s = Math.sin(a), c = Math.cos(a), b = Math.abs(a); if (b < (o.k === 'court' ? 1.05 : 0.6)) continue; const far = o.k === 'ring' ? l : o.k === 'well' ? l + 0.6 : R.COURT.shelf + R.courtBank(c * W) * R.COURT.run * l; for (let n = 0.6; n < far + 0.4; n += 0.8) if (!bare(...F.out(s * (W + n), c * (W + n)))) { ok = false; break; } } if (ok) { best = l; break; } } if (best) out[`${id}:${o.n}`] = { L: best }; else say(`${o.n} (${o.k}): no room for its bank`); continue; }
    const w = { room: 1.5, lookout: 1.7, shore: 1.5, nest: 2.3 }[o.k], s = o.k === 'nest' ? 1.9 : 1.6, list = []; for (let i = 0; i < (round ? 16 : 4); i++) { const a = i / (round ? 16 : 4) * Math.PI * 2, t = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.cos(a) * K.in > (round ? 0.3 : 0.5) || L.VIEWS[o.k] && Math.abs(Math.cos(a)) > 0.5) continue;
      const E = round ? W : Math.abs(Math.sin(a)) > 0.5 ? W : D, at = (n, p) => F.out(Math.sin(a) * n + Math.cos(a) * p, Math.cos(a) * n - Math.sin(a) * p), g = y(...at(E + 0.3, 0)) - S.y, rise = up - g;
      for (let l = Math.min(9, Math.max(4.4, rise * 2.1)); l > Math.max(2.9, rise * 1.25); l -= 0.4) { let ok = true, wood = 0; for (let n = 0.3; n < l + 0.6 && ok; n += 0.8) for (let p = -(w + s); p <= w + s + 0.01; p += (w + s) / 4) { const X = at(E + n, p); if (!bare(...X)) { ok = false; break; } if (T.get(key(...X))?.some(t => hyp(t[0] - X[0], t[1] - X[1]) < 0.5)) wood++; }
        for (let n = l; n < l + 4.5 && ok; n += 0.8) { const X = at(E + n, 0); if (wet(...X) || H.solid(...X) || world.blocked(...X, 0.2, undefined, 0.5) && !H.byTree(...X, 2.6) || Math.abs(y(...at(E + n + 0.8, 0)) - y(...X)) > 0.45) ok = false; }
        if (ok) { list.push({ q: Math.min(1.9, l / rise) * 3 - rise * 0.4 - wood * 0.12, b: { a: r2(t), w, s, L: r1(l) }, rise }); break; } } }
    list.sort((a, b) => b.q - a.q); if (list[0]) { out[`${id}:${o.n}`] = list[0].b; } else say(`${o.n} (${o.k}): no room for its bank`);
  }
  process.stdout.write('\n' + JSON.stringify(out) + '\n'); process.exit(0);
}
// Is all of its ground its own? And the room before a field or a niche.
const clear = (o, more = 1) => {
  const F = L.frameOf(o), K = L.KINDS[o.k], [w, d] = K.hill ? [K.hill.r, K.hill.r] : L.sizeOf(o);
  for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) for (let j = -Math.ceil(d); j <= Math.ceil(d); j++) { const u = Math.sign(i) * Math.min(Math.abs(i), w) * (1 + more / w), v = Math.sign(j) * Math.min(Math.abs(j), d) * (1 + more / d), [x, z] = F.out(u, v); if (Math.abs(x) > HALF - 12 || Math.abs(z) > HALF - 12 || !H.free(x, z) || wet(x, z) || off(x, z) < 1.8 || H.solid(x, z)) return false; if (K.hill && Math.hypot(u, v) < K.hill.r && y(x, z) > o.y + 0.8) return false; }
  if (L.VIEWS[o.k]) for (let n = 1; n < 9; n++) { const [x, z] = F.out(0, d + n); if (o.k === 'court' && n < 5 && wet(x, z) || !wet(x, z) && world.blocked(x, z) && !H.byTree(x, z, 2.6) || y(x, z) > o.y + (o.k === 'court' ? 1 : 0.4)) return false; }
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
// What there is to see from it, looking the way `a` faces: 0 for a wall of trees or a bank, up to about 3 for a long fall of land or water with the sky over it, where the sun goes down.
const WEST = (() => { let b = null; for (let h = 12; h < 24; h += 0.05) { const q = sunAt(h, 5.5); if (q.up > -0.02) b = q; } return Math.atan2(b.east, b.south); })();
function view(o, S, a) {
  const F = L.frameOf(o), eye = S.y + 1.35, d = L.sizeOf(o)[1]; let sum = 0, n = 0;
  for (const da of [-0.36, -0.18, 0, 0.18, 0.36]) {
    let top = -9, far = 0; for (let r = 6; r < 700; r *= 1.12) { const x = o.x + Math.sin(a + da) * (d + r), z = o.z + Math.cos(a + da) * (d + r); if (Math.abs(x) > HALF + 200 || Math.abs(z) > HALF + 200) { far = Math.max(far, 300); break; } const h = wet(x, z) ? y(x, z) : y(x, z), e = (h - eye) / r; if (e > top) { top = e; far = r; } }
    n++; sum += top > 0.16 ? 0 : Math.min(1, far / 180) * (1 - Math.max(0, top) * 4);
  }
  let shut = 0; const s = Math.sin(a), c = Math.cos(a); for (let r = 10; r < 60; r += 10) for (const u of [-0.3, 0, 0.3]) for (const t of T.get(key(o.x + s * r + c * u * r, o.z + c * r - s * u * r)) ?? []) { const dx = t[0] - o.x, dz = t[1] - o.z, v = dx * s + dz * c, w = dx * c - dz * s; if (v > 12 && Math.abs(w) < v * 0.34 && y(t[0], t[1]) + 5 * (t[2] || 1) > eye) shut += 12 / v; }
  return sum / n * 2 + Math.max(0, Math.cos(a - WEST)) - Math.min(2.5, shut * 0.22);
}
const SPOKEN = { fourwinds: [[277, 449, 90]], volcano: [[-785, -335, 70]], homespoke: [[-660, 140, 70]] };      // ground somebody else has: the beekeeper's house in the lavender (modernspots.js), sculptures (artSpots.js)
// It, with its door's paths, if it can stand there.
function fit(o) {
  o.x = r1(o.x); o.z = r1(o.z); o.a = r2(o.a);
  if ((SPOKEN[id] ?? []).some(q => hyp(q[0] - o.x, q[1] - o.z) < q[2])) return null;
  { const F = L.frameOf(o), [w, d] = L.sizeOf(o); let lo = 1e9, hi = -1e9; for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1]]) { const [x, z] = F.out(i * w, j * d); if (!H.free(x, z) || off(x, z) < 1.8) return null; const h = y(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > (o.k === 'lookout' ? 2.9 : o.k === 'nest' ? 3.5 : 1.8)) return null; }      // (the quick look, first)
  const S = L.stood(world, o); if (S.bad) return null; const K = L.KINDS[o.k];
  if (S.lift > { ring: 1.5, well: 1.3, lookout: 2.8, shore: 1.3, nest: 3.4, sieve: 1.2, lamps: 1.3 }[o.k] || S.lift > 1 && (o.k === 'room' || o.k === 'court')) return null;
  if (!clear({ ...o, y: S.y }, o.k === 'shore' ? 0.5 : 1)) return null;
  const F = L.frameOf(o), D = L.sizeOf(o)[1], side = K.in, l = S.ramps[0]?.L ?? 0, w = path(...F.out(0, side * Math.max(D + l + 0.4, K.hill ? K.hill.r - 0.4 : 0)), side > 0 ? o.a : o.a + Math.PI); if (!w) return null;
  return { ...o, p: [w], S };
}
const STEP = Math.max(7, HALF / 70), best = { room: [], well: [], ring: [], court: [], lookout: [], shore: [], nest: [], sieve: [], lamps: [], ride: [] }, put = (k, score, o) => best[k].push({ score, o }), mid = [...world.PATHS].length;
const base = k => ({ k, plan: Object.keys(L.KINDS[k].loop)[0] }), hs = []; for (let i = 0; i < 400; i++) { const p = world.PATHS[i * 7 % mid]; hs.push(y(p.pts[0], p.pts[1])); } hs.sort((a, b) => a - b); const rank = h => hs.findIndex(v => v > h) < 0 ? 1 : hs.findIndex(v => v > h) / hs.length;
for (let x = -HALF + 20; x < HALF - 20; x += STEP) for (let z = -HALF + 20; z < HALF - 20; z += STEP) {
  const d = off(x, z); if (d < 5 || d > 52 || !H.free(x, z) || wet(x, z)) continue;
  const Y = y(x, z), g = [y(x + 3, z) - y(x - 3, z), y(x, z + 3) - y(x, z - 3)].map(v => v / 6), slope = hyp(...g); if (slope > 0.42) continue;
  const q = trail(x, z); if (!q) continue; const toward = Math.atan2(q.x - x, q.z - z), near = houses(x, z); if (near < 14) continue; const calm = Math.min(60, near) / 30, wood = trees(x, z, 22), here = trees(x, z, 5), far = d > 12 ? 1 : 0.4;
  if (slope < 0.17) for (const da of [0, 0.6, -0.6]) {      // (a room and a well look north, by choice: there the noon sun lies on the wall you sit across from)
    const a = toward + da; let o;
    if (here < 7 && (o = fit({ ...base('room'), x, z, a }))) put('room', 3 - 1.3 * Math.cos(a) + calm + far - slope * 6 - here * 0.2 - Math.abs(wood - 14) * 0.04, o);
    if (here < 8 && (o = fit({ ...base('well'), x, z, a }))) put('well', 3 - 1.3 * Math.cos(a) + calm + far + Math.min(1.5, wood * 0.06) - slope * 6 - here * 0.15, o);
    if (d > 9 && wood < 14 && (o = fit({ ...base('ring'), x, z, a }))) put('ring', 3 + calm + far + 2 * rank(Y) - slope * 6 - wood * 0.12, o);
    if (wood < 24 && (o = fit({ ...base('court'), x, z, a }))) put('court', 3 + calm + far - slope * 5 - here * 0.2 + 0.7 * view(o, o.S, a + Math.PI), o);
  }
  if (slope > 0.08) { const a = Math.atan2(-g[0], -g[1]); for (const da of [0, 0.5, -0.5]) { const o = fit({ ...base('lookout'), x, z, a: a + da }); if (o) { const v = view(o, o.S, a + da); if (v > 1) put('lookout', 3 + calm * 0.6 + 1.6 * v - here * 0.2, o); }
    const q = slope > 0.12 && fit({ ...base('nest'), x, z, a: a + da }); if (q) { const v = view(q, q.S, a + da); if (v > 1) put('nest', 3 + calm * 0.6 + 1.6 * v + slope * 3 - here * 0.2, q); } } }
  if (slope < 0.2 && d > 10) for (const da of [0, 0.7, -0.7]) { const o = fit({ ...base('sieve'), x, z, a: toward + da }); if (o) put('sieve', 3 + calm + far + Math.min(1.6, wood * 0.05) - slope * 5 - here * 0.15, o); }
  if (WANT.lamps && slope < 0.12 && d > 17) { const o = fit({ ...base('lamps'), x, z, a: toward }); if (o) put('lamps', 3 + calm + far - slope * 8 - here * 0.1 - wood * 0.04 - o.S.lift, o); }
}
// A shore: from a trail to some water, the room at its edge.
for (const p of world.PATHS) if (rideable(p)) { let l = STEP * 1.3; for (let i = 0; i + 3 < p.pts.length; i += 2) { l += hyp(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]); if (l < STEP * 1.3) continue; l = 0;
  for (let q = 0; q < 24; q++) { const a = q * Math.PI / 12, s = Math.sin(a), c = Math.cos(a), at = n => [p.pts[i] + s * n, p.pts[i + 1] + c * n]; let n = 0; while (n < 48 && !wet(...at(n))) n++; if (n >= 48 || n < p.half + 9) continue; let m = n; while (m < n + 200 && wet(...at(m))) m++; const wide = m - n; if (wide < 18) continue;
    for (const back of [3.9, 5]) { const [x, z] = at(n - back); if (houses(x, z) < 14) continue; const o = fit({ ...base('shore'), x, z, a }); if (!o) continue; const v = view(o, o.S, a); put('shore', 3.5 + Math.min(1.2, wide / 60) + 1.4 * v - Math.max(0, o.S.y - y(...at(n + 1)) - 1.2) * 0.8, o); break; } } } }
// A ride: 48 m of a trail that bends both ways, its banks and rollers inside, with nothing else near, and away from the trail's ends.
const things = [...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.SIGHTS, ...world.WORKSHOPS, ...world.DROP_SPOTS].map(q => [q.x ?? q[0], q.z ?? q[1]]), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), LEN = 24, folk = [...(await from('camp')).CAMPSITES, ...(await from('hangouts')).HUBS, ...(await from('hangouts')).WOODS, ...(await from('people')).PEOPLE].filter(q => Number.isFinite(q.x)), jumps = W.WAYS?.lines.flatMap(l => l.jumps) ?? [];
const drawn = world.CARVED.filter(l => W.LINES.includes(l)).map(l => ({ name: l.name, pts: l.pts, berms: true })), plainOnes = drawn.length ? [] : world.PATHS.filter(p => rideable(p) && p.half <= 2.2 && p.surface !== 'road').map(p => { const P = []; let l = 2; for (let i = 0; i + 3 < p.pts.length; i += 2) { const d = hyp(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]); while (l <= d) { P.push([p.pts[i] + (p.pts[i + 2] - p.pts[i]) * l / d, p.pts[i + 1] + (p.pts[i + 3] - p.pts[i + 1]) * l / d]); l += 2; } l -= d; } return { name: p.name, pts: P }; });
for (const l of [...drawn, ...plainOnes]) { const P = l.pts, hd = i => Math.atan2(P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]);
  for (let i = 10; i + LEN + 10 < P.length; i += 2) {
    const S = P.slice(i, i + LEN + 1); let left = 0, right = 0; for (let k = i; k < i + LEN; k++) { const t = wrap(hd(k + 1) - hd(k)); t > 0 ? left += t : right -= t; } const both = Math.min(left, right); if (left + right < 1.2) continue;
    if (S.some(([x, z]) => Math.abs(x) > HALF - 20 || Math.abs(z) > HALF - 20 || wet(x, z) || houses(x, z) < 12 || things.some(t => hyp(t[0] - x, t[1] - z) < 7) || folk.some(q => hyp(q.x - x, q.z - z) < 16) || taken.some(t => hyp(t[0] - x, t[1] - z) < 14))) continue;
    if (S.some(([x, z], k) => { const h = hd(i + Math.min(LEN - 1, k)), [d] = world.nearestPath(x, z, p => p.name !== l.name); if (d < 9) return true; return [-5, 5].some(u => { const X = x + Math.cos(h) * u, Z = z - Math.sin(h) * u; return wet(X, Z) || H.solid(X, Z) || P.some((q, j) => (j < i - 5 || j > i + LEN + 5) && hyp(q[0] - X, q[1] - Z) < 6); }); })) continue;
    if (world.GRINDS.some(g => g.pts.some(p => S.some(q => hyp(q[0] - p[0], q[1] - p[2]) < 6))) || world.FLOORS.some(f => S.some(q => hyp(q[0] - f.x, q[1] - f.z) < 7 + (f.r ?? Math.hypot(f.hw, f.hd))))) continue;
    const inIt = jumps.filter(j => S.slice(2, -2).some(q => hyp(q[0] - j[0], q[1] - j[1]) < 1.6)); if (inIt.some(j => j[5] !== 'roll')) continue;
    const m = S[LEN >> 1], ends = [[i, -1], [i + LEN, 1]].reduce((n, [k, e]) => n + Math.max(0, 1 - trees(P[k][0] + (P[k][0] - P[k - e][0]) * 6, P[k][1] + (P[k][1] - P[k - e][1]) * 6, 9) * 0.2), 0);
    put('ride', both * 1.6 + (left + right) * 0.5 + Math.min(3, inIt.length) * 0.6 + (inIt.length ? 0.8 : 0) + ends * 0.6, { k: 'ride', x: r1(m[0]), z: r1(m[1]), on: l.name, at: S.flat().map(r1), rolls: inIt.length, turn: left + right }); } }
// The best of each, well apart; the kinds with the fewest places first.
const PLANS = [['square', 'square'], ['round', 'round'], ['long', 'slot'], ['round', 'oval'], ['square', 'round']], no = Object.keys(NAMES).indexOf(id), done = [], apart0 = Math.max(75, HALF * 0.3);
// Can somebody walk its path, but for the trees it will take out?
const { walkHike } = await import('./hikewalk.mjs'), walks = p => { const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); const e = walkHike({ pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }] }, world), at = e.match(/at (-?[\d.]+), (-?[\d.]+)/); return !e || !!at && H.byTree(+at[1], +at[2], 2); };
if (!process.env.FRESH) for (const q of now) { const o = { ...q }; if (q.k === 'ride') { if (q.at.some((x, k) => k % 2 === 0 && world.nearestPath(x, q.at[k + 1])[0] > 1)) { say(`${q.n}'s trail has gone`); continue; } done.push(q); taken.push([q.at[24], q.at[25]]); continue; } const S = L.stood(world, o); if (!S.bad && clear({ ...o, y: S.y }, 0.3) && walks(q.p[0])) { done.push(q); taken.push([q.x, q.z]); } else say(`${q.n} no longer stands clear`); }
const order = Object.keys(WANT).filter(k => k !== 'n' && k !== 'rides' && !done.some(q => q.k === k)); say(Object.entries(best).map(([k, l]) => `${k} ${l.length}`).join(', '));
for (const l of Object.values(best)) l.sort((a, b) => b.score - a.score);
for (const k of order) { if (!L.KINDS[k].later && done.filter(q => q.k !== 'ride' && !L.KINDS[q.k].later).length >= WANT.n) continue; let got = null; for (const apart of [apart0, apart0 * 0.6, 40]) if (!got) got = best[k].find(({ o }) => taken.every(t => hyp(t[0] - o.x, t[1] - o.z) > apart) && walks(o.p[0])); if (!got) { say(`nowhere for a ${k}`); continue; }
  const { S, ...o } = got.o, i = done.length; taken.push([o.x, o.z]); if (k === 'room') [o.plan, o.hole] = PLANS[no % PLANS.length]; if (k === 'well') o.hole = 'eye'; if (o.plan === 'long') { const f = fit({ ...o }); if (!f) { [o.plan, o.hole] = PLANS[0]; } else o.p = f.p; }
  if (o.plan === 'round' && k === 'room') { const f = fit({ ...o }); if (!f) [o.plan, o.hole] = PLANS[0]; else o.p = f.p; }
  done.push({ k, n: WANT[k], x: o.x, z: o.z, a: o.a, plan: o.plan, ...(o.hole && { hole: o.hole }), look: LOOK[id], hue: (i + no) % L.PALETTES, p: o.p }); say(`   ${WANT[k]} (${k}) at ${o.x}, ${o.z}: score ${got.score.toFixed(1)}, lift ${S.lift.toFixed(2)}, off ${trail(o.x, o.z).p.name}`); }
{ const rides = []; for (const n of WANT.rides) { if (done.some(q => q.n === n)) continue; let got = null; for (const apart of [Math.max(220, HALF * 0.6), 160, 90]) if (!got) got = best.ride.find(({ o }) => rides.every(r => r.on !== o.on && hyp(r.x - o.x, r.z - o.z) > apart) && taken.every(t => hyp(t[0] - o.x, t[1] - o.z) > 45) && !done.some(q => q.p?.[0].some((v, i, p) => i % 2 === 0 && o.at.some((a, j) => j % 2 === 0 && hyp(a - v, o.at[j + 1] - p[i + 1]) < 9)))); if (!got) { say('nowhere for a ride'); continue; } const { o } = got; rides.push(o); done.push({ k: 'ride', n, look: LOOK[id], hue: (done.length + no) % L.PALETTES, at: o.at }); say(`   ${n} (ride) at ${o.x}, ${o.z}: score ${got.score.toFixed(1)}, on ${o.on}, ${o.turn.toFixed(1)} of bends, ${o.rolls} rollers`); } }
say(`${done.length} in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.stdout.write('\n' + JSON.stringify(done) + '\n'); process.exit(0);
