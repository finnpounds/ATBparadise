// Finds where the sculptures stand (src/art.js) and writes src/artSpots.js. `node tools/artspots.mjs` looks on every island; with ids after it, only those are looked for again; `MAP=paradise node tools/artspots.mjs` prints one island's.
// Which kinds an island has is PLAN, chosen by hand; where each stands is found: ground nothing else has, seen from a trail, and a bench from which the most country or water lies behind it. Run it again for an island if check.mjs says something new stands in one.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(import.meta.url);

const PLAN = {
  tutorial: 'yard:Saskia queue pipes ribbon mobile stair willow', fourwinds: 'yard:Odette bend arch stack vanes flock mobile nest swirl ribbon sticks poise coil pipes posts float hare drop dish blades willow', paradise: 'dish arch flock sticks float stair split', ridgegap: 'stack spires noodle hare bowls mobile blades',
  bridges: 'yard:Ndidi arch nest mobile queue bather blades', driftless: 'coil noodle vanes hare pipes bend willow', fellsisland: 'poise split swirl stair bowls drop dish', highland: 'yard:Magnus coil vanes horn poise flock blades', redwood: 'yard:Cyrus spires posts stair swirl bend willow', volcano: 'stack flock drop split horn dish',
  strade: 'yard:Florian arch ribbon mobile vanes queue willow', fattire: 'yard:Fen flock sticks horn nest drop', wheelhouse: 'yard:Thora bend arch sticks pipes float hare willow', homespoke: 'hare mobile pipes posts nest blades', harvard: 'fold ribbon stair bowls noodle', dropout: 'sticks fold flock vanes queue', highflange: 'pipes noodle spires poise mobile dish',
};
// The titles of each kind, in the order they are given out. Claude's words, all of them.
const TITLES = {
  bend: ['Two Sisters Not Talking', 'Squeeze', 'Long Exhale', 'After You'], arch: ['Low Bridge, Everybody Down', 'Big Animal, Mostly Legs', 'Under the Table', 'Tall Friend', 'Leaning Out'], fold: ['Letter I Didn’t Send', 'Bad Origami'], stack: ['Five Men Moving a Piano', 'It Was Like This When I Got Here', 'Loose Agreement'],
  mobile: ['Everybody Has a Point', 'Slow Argument', 'Dinner at My Mother’s', 'Tuesday, Turning', 'Eleven Small Decisions', 'What the Lake Said', 'Keeping Company'], vanes: ['Three Opinions', 'Clock With No Job', 'Stirring the Afternoon', 'Maybe, Maybe, Maybe', 'The Long Hand'], flock: ['All Leaving at Once', 'Forty Yeses', 'Rumor', 'Which Way Is Lunch', 'Small Talk', 'They Heard Something'],
  nest: ['Room for One More', 'Somebody Large Lives Here', 'Put Your Feet Up', 'Home by Dark'], spires: ['The Three Aunts', 'Hats', 'Whispering Practice'], swirl: ['The Wave Nobody Surfed', 'Hush Now', 'Combed'],
  ribbon: ['Trying to Remember Your Name', 'Overthinking', 'Yes, and', 'Knot My Problem'], sticks: ['Don’t Move Any of Them', 'Your Turn', 'Pick One', 'Dropped From a Great Height', 'Slow Day at the Pencil Factory'], noodle: ['It Comes Up Over There', 'Worm’s Holiday', 'Scenic Route', 'The Long Way to Say It', 'Garden Hose of the Gods'],
  poise: ['Nobody Sneeze', 'Since the Ice Age, More or Less', 'Almost', 'Old Friends'], split: ['Inside of a Mountain', 'We Used to Be Closer', 'Good Bread'], coil: ['The Long Way In', 'One Winter', 'Snail’s Idea'],
  hare: ['Is This Seat Taken', 'Waiting for a Friend', 'Good Listener', 'Same Time Tomorrow', 'Lunch Hour'], bather: ['Day Off'], stair: ['Nearly There', 'Second Floor', 'He Left His Keys', 'Up', 'One More Flight'], queue: ['The Line', 'What’s Everybody Waiting For', 'Next, Please', 'No Cutting'],
  pipes: ['Tuesday in G', 'Say It Again Slower', 'Eleven Tall Children', 'Passing Remark', 'Handrail for a Giant', 'Fence, With Opinions'], bowls: ['Soup’s On', 'Three Small Weathers', 'Answer When You Can'], horn: ['The Sea, Repeating Itself', 'Pardon?', 'Big Ear'],
  dish: ['A Cup of Evening', 'Catch of the Day', 'Weather, Held', 'More Sky Than You Need', 'Open Wide'], blades: ['Somebody Else’s Woods', 'Shuffle', 'Eleven of You', 'Pass It Along', 'Field, Cut Thin'], willow: ['Small Change', 'It Rained Upward', 'Shimmer, Shimmer', 'Loose Sparks', 'Morning, Repeated', 'Yes, It’s On'],
  posts: ['You Were Here Too', 'More Woods', 'Excuse Me, Tree'], drop: ['Heavy Rain, One Drop', 'The Sky Got In', 'Pebble', 'Everything, Smaller'], float: ['Seven Moons Off Duty', 'Committee', 'Marbles', 'They Come When You Call'],
};

if (!process.env.MAP) {
  const { ARTSPOTS } = await import('../src/artSpots.js'), out = { ...ARTSPOTS }, todo = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(PLAN);
  const one = id => new Promise(done => execFile(process.execPath, [here], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, text, err) => { if (e) { console.error(id, err); process.exit(1); } const said = text.trim().split('\n'); out[id] = JSON.parse(said.pop()); console.log(said.join('\n')); done(); }));
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (todo.length) await one(todo.shift()); }));
  // A title each, by the plan's order, so an island looked for again keeps its own.
  const n = {}; for (const id in PLAN) for (const w of PLAN[id].split(' ')) { const [k, by] = w.split(':'); if (k === 'yard') { const s = out[id]?.find(s => s.k === k); if (s) Object.assign(s, { n: `${by}’s yard`, by }); continue; } n[k] = (n[k] ?? -1) + 1; if (!TITLES[k][n[k]]) console.error(`no title left for a ${k} on ${id}`); const s = out[id]?.find(s => s.k === k); if (s) Object.assign(s, { n: TITLES[k][n[k]], v: n[k] }); }
  const row = s => { const { k, n, x, z, a, v = 0, ...rest } = s; return `    ${JSON.stringify({ k, n, x, z, a, v, ...rest }).replace(/"(\w+)":/g, '$1: ').replace(/,(?=[\w[])/g, ', ')},`; };
  writeFileSync(new URL('../src/artSpots.js', import.meta.url), `// The sculptures on each island (art.js): kind, title, where, the way it faces (its bench), which one of its kind (v), its bench b and its plate p, [x, z, the way it looks]; half: the trail between a pair. Written by tools/artspots.mjs: change that, not this.\nexport const ARTSPOTS = {\n${Object.keys(PLAN).filter(id => out[id]).map(id => `  ${id}: [\n${out[id].map(row).join('\n')}\n  ],`).join('\n')}\n};\n`);
} else {
  const id = process.env.MAP, { land } = await import('./lastland.mjs'), { holds } = await import('./holds.mjs'), { KEEP } = await import('./waykeep.mjs'), HERDS = await land(), from = n => import(`../src/${n}.js`), world = await from('world'), V = await from('venues'), hikes = await from('hikes');
  (await from('horsecourse')).layHorsePlaces(world); hikes.layHikes(world); const boxes = (await from('boxspots')).layBoxes(); (await from('toproads')).layTopRoads(world); const HT = await from('hobbyTowns'); HT.layHobbyTowns(world); (await from('halfstep')).layHalfStep(world); (await from('outPlaces')).layOut(world);
  const W = await from('ways'); W.layWays(world); (await from('discholes')).layDiscs(world, V); const D = await from('damaspots'); D.layDama(world, V, HT.HOBBY.cup?.stage); const G = (await from('shotspots')).layShots(world, V), B = await from('beachspots'), C = await from('campspots'), { HUBS } = await from('hangouts'), { CAMPSITES } = await from('camp'); B.layBeach(world); C.layCamps(world);
  const { layMarinas, MARINAS } = await from('marinas'); layMarinas(); const LC = await from('lastchair'); LC.layLastChair();
  const { KIND, GAP } = await from('art'), { seen } = await from('viewpoints'), hyp = Math.hypot, { HALF } = world, y = (x, z) => world.height(x, z, false), r2 = v => Math.round(v * 100) / 100, wet = (x, z) => world.waterAt(x, z) >= 0 || ['water', 'ice'].includes(world.surfaceAt(x, z));
  const H = await holds(world, HERDS), hold = H.hold; for (const h of hikes.HIKES) { for (const p of h.pts) hold(p[0], p[1], 2); if (h.deck) hold(h.deck.x, h.deck.z, 7); if (h.slide) for (const p of h.slide.pts) hold(p[0], p[2], 2.5); }
  for (const b of boxes) hold(b.x, b.z, 3); for (const w of [...W.SHORT, ...W.SPURS]) for (const q of w.pts) hold(q[0], q[1], 2); for (const [x, z, r] of KEEP[id] ?? []) hold(x, z, r + 3); for (const c of CAMPSITES) hold(c.x, c.z, 14); for (const h of HUBS) hold(h.x, h.z, 10); if (B.BEACH.spot) hold(B.BEACH.spot.x, B.BEACH.spot.z, 22);
  for (const M of MARINAS) hold(M.end[0], M.end[1], 30); for (const T of Object.values(HT.HOBBY)) if (T?.at) hold(T.at[0], T.at[1], 34); for (const S of [D.DAMA.spot, ...D.DAMA.more]) if (S) hold(S.x, S.z, 12); for (const r of V.WILD_RANGES) hold(r.mat[0], r.mat[1], 8); for (const p of world.PIECES) hold(p[1], p[2], 6);
  for (const c of [...V.COURSES, ...(V.LONE ?? [])]) for (const h of c.holes ?? [c]) if (h.tee && h.basket) { const l = hyp(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]); for (let d = 0; d <= l; d += 6) hold(h.tee[0] + (h.basket[0] - h.tee[0]) * d / l, h.tee[1] + (h.basket[1] - h.tee[1]) * d / l, 7); }
  for (const s of world.SIGHTS) hold(s.x, s.z, 9); for (const s of world.SEGMENTS) { hold(s.pts[0], s.pts[1], 12); hold(s.pts.at(-2), s.pts.at(-1), 12); } for (const s of [world.SPAWN, ...world.WORKSHOPS].filter(Boolean)) hold(s.x, s.z, 14); for (const s of LC.HERE ? Object.values(LC.SPOTS) : []) hold(s.x, s.z, 14);
  const { avoidArt } = await import('./artkeep.mjs'); for (const [x, z, r] of await avoidArt(id)) hold(x, z, r);

  const T = new Map(), tk = (i, j) => i * 65536 + j; for (const t of world.TREES) { const k = tk(Math.floor(t[0] / 12), Math.floor(t[1] / 12)); T.has(k) ? T.get(k).push(t) : T.set(k, [t]); }
  const trees = (x, z, r) => { let n = 0; for (let i = Math.floor((x - r) / 12); i <= Math.floor((x + r) / 12); i++) for (let j = Math.floor((z - r) / 12); j <= Math.floor((z + r) / 12); j++) for (const t of T.get(tk(i, j)) ?? []) if (hyp(t[0] - x, t[1] - z) < r) n++; return n; };
  const lane = (ax, az, bx, bz, r) => { let n = 0; const l = hyp(bx - ax, bz - az); for (let d = 0; d <= l; d += 3) n += trees(ax + (bx - ax) * d / l, az + (bz - az) * d / l, r); return n; };
  const off = (x, z) => { const [d, p, i] = world.nearestPath(x, z); return p ? d - world.halfAt(p, i) : 99; }, hard = (x, z) => H.solid(x, z) || world.CITY?.blocked(x, z, 1.5);
  // Round (x, z) out to r: free, dry, off the trails and nothing solid. Returns how much the ground drops, or null.
  const room = (x, z, r, dry = true) => { let lo = y(x, z), hi = lo; if (!H.free(x, z) || hard(x, z)) return null; for (const q of r > 3 ? [r * 0.5, r] : [r]) for (let k = 0; k < 10; k++) { const X = x + q * Math.sin(k * 0.6283), Z = z + q * Math.cos(k * 0.6283); if (!H.free(X, Z) || hard(X, Z) || dry && wet(X, Z) || off(X, Z) < 0.6 || world.surfaceAt(X, Z) === 'road') return null; const h = y(X, Z); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
  const base = []; for (let x = -HALF + 40; x < HALF - 40; x += 5) for (let z = -HALF + 40; z < HALF - 40; z += 5) { const d = off(x, z); if (d < 3 || d > 48 || !H.free(x, z)) continue; base.push({ x, z, d, w: wet(x, z) }); }
  const kept = [], wide = HALF < 500 ? 80 : HALF < 1000 ? 130 : 190, say = (...a) => console.log(`${id}:`, ...a);
  const nearWater = (x, z, r) => { for (let q = 6; q <= r; q += 4) for (let k = 0; k < 12; k++) if (wet(x + q * Math.sin(k * 0.5236), z + q * Math.cos(k * 0.5236))) return q; return 0; };
  // (The dish leans west, into the evening, so its bench is on that side.) Where you sit to look at it: `see` off, level, reached from a trail, with the most behind the piece. Returns the best, or null.
  const bench = (x, z, K, need, kind) => { let best = null; for (let k = 0; k < 20; k++) {
    const a = k * Math.PI / 10, s = Math.sin(a), c = Math.cos(a), bx = x + s * K.see, bz = z + c * K.see, fall = room(bx, bz, 1.3), d = off(bx, bz); if (fall === null || fall > 0.6 || d > 40) continue; const dy = y(bx, bz) - y(x, z); if (dy < -2.2 || dy > 3) continue;
    let clear = true; for (let q = 2; q < K.see; q += 1.5) if (y(x + s * q, z + c * q) > y(bx, bz) + 1.1) clear = false; if (!clear) continue; const cut = lane(x, z, bx, bz, 1.7); if (cut > 5) continue;
    let water = 0; for (let q = K.r + 3; q < 90; q += 6) if (wet(x - s * q, z - c * q)) water++; if (need && !water) continue; const view = [-0.25, 0, 0.25].reduce((n, e) => n + seen(bx, bz, a + Math.PI + e), 0), score = (kind === 'dish' ? -s * 14 : 0) + Math.min(view, 90) * 0.22 + Math.min(water, 8) * 2.2 - cut * 1.6 - trees(x - s * (K.r + 7), z - c * (K.r + 7), 7) * (K.site === 'woods' ? -0.5 : 0.9);
    if (!best || score > best.score) best = { a, x: bx, z: bz, score, view, water };
  } return best; };
  const label = (x, z, a, u) => { for (const e of [u, -u]) { const px = x + Math.cos(a) * e, pz = z - Math.sin(a) * e; if (!hard(px, pz) && !wet(px, pz) && H.free(px, pz) && off(px, pz) > 0.3) return [r2(px), r2(pz), r2(a)]; } return null; };
  const far = (x, z, k) => kept.every(q => hyp(q.x - x, q.z - z) > (q.k === 'yard' && k !== 'yard' ? wide * 0.35 : wide));
  const put = (k, s, why) => { kept.push({ k, ...s }); say(k.padEnd(7), r2(s.x), r2(s.z), 'by', world.nearestPath(s.x, s.z)[1]?.name ?? '?', why); };

  for (const word of PLAN[id].split(' ').sort((a, b) => KIND[b.split(':')[0]].r - KIND[a.split(':')[0]].r)) {
    const k = word.split(':')[0], K = KIND[k], got = [];
    if (K.site === 'trail') {
      for (const p of world.PATHS) if (p.name && !p.gap && !p.bridge) for (let i = 8; i + 9 < p.pts.length; i += 2) {
        const x = p.pts[i], z = p.pts[i + 1], half = Math.max(...[-4, -2, 0, 2, 4].map(e => world.halfAt(p, i + e))); if (half > 2.6 || !far(x, z, k) || world.surfaceAt(x, z) === 'road' || !H.free(x, z)) continue;
        const a = Math.atan2(p.pts[i + 2] - p.pts[i - 2], p.pts[i + 3] - p.pts[i - 1]), s = Math.sin(a), c = Math.cos(a); let bow = 0, n = 0, ok = true; for (let j = 0; j < p.pts.length; j += 2) { const dx = p.pts[j] - x, dz = p.pts[j + 1] - z, v = dx * s + dz * c; if (Math.abs(dx) + Math.abs(dz) < 14 && Math.abs(v) < 8) { bow = Math.max(bow, Math.abs(dx * c - dz * s)); n++; } } if (bow > 0.45 || n < 3) continue;
        for (let v = -9; v <= 9 && ok; v += 1.5) for (const e of [-1, 1]) for (const u of [half + 0.7, half + 1.6, half + 2.4]) { const X = x + s * v + c * u * e, Z = z + c * v - s * u * e, [d, q, m] = world.nearestPath(X, Z); if (!H.free(X, Z) || hard(X, Z) || wet(X, Z) || q !== p && d < world.halfAt(q, m) + 1.5 || Math.abs(y(X, Z) - y(x + s * v, z + c * v)) > 1.6 || world.surfaceAt(X, Z) === 'road') { ok = false; break; } } if (!ok) continue;
        const steep = Math.abs(y(x + s * 6, z + c * 6) - y(x - s * 6, z - c * 6)); if (steep > 2.2) continue; const t = trees(x, z, 16), px = half + 1.9, plate = [r2(x + s * 8 + c * px), r2(z + c * 8 - s * px), r2(a - 0.5)]; if (hard(plate[0], plate[1]) || wet(plate[0], plate[1])) continue;
        got.push([20 - Math.abs(t - (k === 'arch' ? 1 : 5)) * 0.9 - steep * 2 - bow * 6 + Math.min(40, seen(x, z, a) + seen(x, z, a + Math.PI)) * (k === 'arch' ? 0.3 : 0.05), { x: r2(x), z: r2(z), a: r2(a), half: r2(half), p: plate }, `${t} trees, half ${r2(half)}`]);
      }
    } else if (K.site === 'pond') {
      for (const q of base) if (q.w && far(q.x, q.z, k)) { let ok = true; for (let e = 0; e < 12 && ok; e++) for (const r of [3, 6]) if (world.waterAt(q.x + r * Math.sin(e * 0.52), q.z + r * Math.cos(e * 0.52)) < 0) ok = false; if (!ok || world.waterAt(q.x, q.z) < 0) continue;
        const X = { ...K, see: 0 }; for (const see of [9, 12, 15, 18]) { X.see = see; const b = bench(q.x, q.z, X); if (b) { got.push([b.score - see * 0.3, { x: r2(q.x), z: r2(q.z), a: r2(b.a), b: [r2(b.x), r2(b.z), r2(b.a + Math.PI)], p: label(b.x, b.z, b.a + Math.PI, 1.5) }, `water ${b.water}, view ${b.view}`]); break; } } }
    } else {
      const rough = []; for (const q of base) if (!q.w && q.d > Math.min(K.r, 6) * (K.site === 'side' ? 0.2 : 0.8) + 1 && (K.site !== 'side' || q.d < 6) && far(q.x, q.z, k)) {
        const t = trees(q.x, q.z, K.r), ring = trees(q.x, q.z, 14); if (t > (K.site === 'woods' ? 3 : 1)) continue; let up = 0; for (let e = 0; e < 8; e++) up += (y(q.x, q.z) - y(q.x + 45 * Math.sin(e * 0.785), q.z + 45 * Math.cos(e * 0.785))) / 8;
        const s = K.site === 'woods' ? Math.min(ring, 9) * 1.3 - t * 2 : K.site === 'brow' ? Math.max(-6, Math.min(12, up)) * 1.8 - ring * 0.8 : K.site === 'yard' ? 8 - ring * 0.4 - q.d * 0.2 : 6 - ring * 0.7; const w = K.site === 'shore' ? nearWater(q.x, q.z, 34) : 1; if (!w) continue; rough.push([s - q.d * 0.12, q]);
      }
      let tried = 0; for (const [s0, q] of rough.sort((a, b) => b[0] - a[0])) { if (got.length >= 60 || tried++ > 1500) break; const fall = room(q.x, q.z, K.r); if (fall === null || fall > K.fall) continue;
        if (!K.see) {          // no bench of its own: it faces the trail, or (a bench that is part of it) the view
          const [, p, i] = world.nearestPath(q.x, q.z); let a = Math.atan2(p.pts[i] - q.x, p.pts[i + 1] - q.z); if (k === 'hare') { let m = -1; for (let e = 0; e < 12; e++) { const v = seen(q.x, q.z, e * 0.5236); if (v > m) { m = v; a = e * 0.5236; } } } const s = Math.sin(a), c = Math.cos(a), P = k === 'yard' ? null : label(q.x + s * 0.4, q.z + c * 0.4, a, 1.5); if (k !== 'yard' && !P) continue; got.push([s0 - fall * 3, { x: r2(q.x), z: r2(q.z), a: r2(a), ...(P && { p: P }) }, `falls ${r2(fall)}`]); continue;
        }
        let b = null; if (K.site === 'side') { const [, p, i] = world.nearestPath(q.x, q.z), a = Math.atan2(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]) + Math.PI / 2, e = Math.sin(a) * (p.pts[i] - q.x) + Math.cos(a) * (p.pts[i + 1] - q.z) > 0 ? a : a + Math.PI; got.push([s0 - fall * 3 - Math.abs(q.d - 4.6), { x: r2(q.x), z: r2(q.z), a: r2(e), p: label(q.x + Math.sin(e) * 0.5, q.z + Math.cos(e) * 0.5, e, 3.3) }, `falls ${r2(fall)}`]); continue; }
        b = bench(q.x, q.z, K, K.site === 'shore', k); if (!b) continue; got.push([s0 + b.score - fall * 2, { x: r2(q.x), z: r2(q.z), a: r2(b.a), b: [r2(b.x), r2(b.z), r2(b.a + Math.PI)], p: label(b.x, b.z, b.a + Math.PI, 1.5) }, `falls ${r2(fall)}, water ${b.water}, view ${b.view}`]);
      }
    }
    const best = got.sort((a, b) => b[0] - a[0])[0]; if (best) put(k, best[1], best[2]); else say(`no place for a ${k}`);
  }
  console.log(JSON.stringify(kept));
}
