// Where the boxes stand (boxes.js) and what is in each. The places are the ones you ride to for their own sake: a walk's lookout, a summit, a camp, a fire in the woods, a
// launch, a lift's top, a landmark, the last basket, a shop's yard. `layBoxes` is laid after everything else on the finished land (main.js, check.mjs) and rolls no dice:
// it finds a clear, level bit of ground beside each place, on the side away from the trail, then puts what lay scattered into the boxes nearest it.
// world.STASHES keeps its order and what each entry is; only x, z and spot change. world.DROP_SPOTS (where the fresh drops turn up) are filled again the same way.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { ROUNDS } from './damaspots.js';
import { COURSES, RANGE, WILD_RANGES, KENDAMA, TABLES, STATION, GOLF_SITES } from './venues.js';
import { CAMPSITES } from './camp.js';
import { HUBS } from './hangouts.js';
import { MOTELS } from './motels.js';
import { VIEWS } from './viewpoints.js';
import { HIKES, DECK } from './hikes.js';
import { COURSES as HORSE } from './horsecourse.js';
import { holes } from './swim.js';
import { launches } from './boats.js';
import { anglers } from './fishing.js';
import { PLACES as DOCKS } from './marinas.js';
import { FIELDS } from './paintball.js';
import { PEOPLE } from './people.js';
import { locals } from './locals.js';
import { RAIL } from './railway.js';
import { openGround, treeIn } from './clearance.js';
import { DROPS } from './drops.js';
import { fill, BOXES } from './boxes.js';
// The Big Ring's trails were smoothed, and thirteen stretches of them moved over to another trail (2026-12-29). So that nothing anybody has found or still has to find
// moved with them: where a box stood whose ground came out different (STAYS), and what a sight weighed whose trail went away from it (WEIGHED). Stored answers, not rules.
const STAYS = { fourwinds: { 'at the Larch Honey Hives': [815.03, -950.39, 0.09630541016017674], 'by Marnie': [-1052.21, 746.79, -1.6666554739049129], 'behind Driftwood Bait & Bike': [-1042.42, 740.78, -1.6168860080426162], "at the Stonecutters' Winch": [832.84, -629.75, -2.946728733900906] } };
const WEIGHED = { fourwinds: { 'Whale Watch': 4.3599, "The Stonecutters' Winch": 4.9683, 'The Larch Honey Hives': 5.5434, "The Marmots' Table": 4.6398 } };
const WERE = p => !p.after;     // the trails there were when the boxes were first laid: one that came later moves none of them (world.js LATE_TRAILS)

const PER = 1.6;                           // things to a box, about
const APART = 26, ROOM = 3;                // m between two boxes (less on a small island); the most a box holds, till they are all full
const OFF = 2.2;                           // m from the edge of any trail: never on the way past
const near = (list, x, z, r) => list.some(p => Math.hypot(p[0] - x, p[1] - z) < (p[2] ?? r));
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const dress = (n, on = 'at') => `${on} ${n.replace(/^(The|An?) /, m => m.toLowerCase())}`;

// Every place worth going to: { n: "at Hilltop Camp", kind, x, z, r: how far out to start looking, w: how much of an end to a ride it is, wet?, golf? }.
export function places() {
  const out = [], add = (kind, style, w, n, x, z, r, more) => { if (Number.isFinite(x + z)) out.push({ kind, style, w, n, x, z, r, ...more }); };
  for (const h of HIKES) if (h.deck) add('lookout', 'ammo', 10, `at the end of ${h.n.replace(/^The /, 'the ')}`, h.deck.x, h.deck.z, DECK.hd + 1.2, { deck: h.deck });
  for (const s of world.SUMMITS) add('summit', 'ammo', 9, 'on the summit', s.x, s.z, 3);
  for (const v of VIEWS) add('view', 'lunch', 7, 'by the bench with the view', v.x, v.z, 1.6);
  for (const g of world.GLIDERS) add('launch', 'case', 9, dress(g.n ?? g.name), g.x, g.z, 4);
  for (const l of world.LIFTS) if (!l.boat && !l.after && world.liftKind(l) !== 'cable') add('lift', 'toolbox', 8, `at the top of ${l.name.replace(/^The /, 'the ')}`, ...l.to, 7);
  for (const c of CAMPSITES) add('camp', 'trunk', 9, dress(c.name), c.x, c.z, 3.6);
  for (const h of HUBS) if (['woods', 'leanto'].includes(h.kind)) add('fire', 'trunk', 8, dress(h.name), h.x, h.z, 3.6);
  for (const b of world.BOTHIES) add('bothy', 'trunk', 9, dress(b.n), b.x, b.z, 2.6);
  for (const h of HORSE) add('horse', 'crate', 7, dress(h.name), ...h.lever ?? [h.x, h.z], 4);
  for (const h of holes()) add('swim', 'tackle', 9, `by ${(h.name ?? "The rope swing").replace(/^(The )?/, "the ")}`, h.x, h.z, 2.5, { wet: true });
  for (const l of launches()) add('boats', 'tackle', 7, `by the canoes${l.name ? ` on ${l.name.replace(/^The /, 'the ')}` : ''}`, l.x, l.z, 3, { wet: true });
  for (const a of anglers()) add('angler', 'tackle', 8, `by ${a.name}, fishing`, a.x, a.z, 2.6, { wet: true });
  for (const f of world.FAR) add('dock', 'case', 8, dress(f.name), f.x, f.z, 5, { wet: f.kind === 'dock' });
  for (const s of world.LOOP) add('halt', 'case', 7, dress(s.name), s.x, s.z, 6);
  if (STATION) add('halt', 'case', 7, dress(STATION.name), STATION.x, STATION.z, 6);
  for (const c of COURSES) { const h = c.holes.at(-1); add('golf', 'lunch', c.holes.length > 1 ? 8 : 6, c.holes.length > 1 ? 'by the last basket' : 'by the basket', ...h.basket, 2.2, { golf: true }); }
  for (const g of GOLF_SITES) add('golf', 'lunch', 7, dress(g.course.name), g.x, g.z, 6);
  for (const r of [RANGE, ...WILD_RANGES].filter(Boolean)) add('range', 'ammo', 6, r === RANGE ? 'at the range' : dress(r.name.replace(/^Shooting/, "the shooting")), ...r.mat, 2.6);
  for (const f of FIELDS) add('paint', 'crate', 7, dress(f.name), f.x, f.z, Math.max(f.c?.hx ?? 20, 20) + 2);
  if (KENDAMA) add('kendama', 'lunch', 6, 'by the kendama bench', KENDAMA.x, KENDAMA.z, 1.8);
  for (const m of MOTELS) add('inn', 'case', 6, `behind ${m.name.replace(/^The /, 'the ')}`, m.box?.x ?? m.x, m.box?.z ?? m.z, 7);
  for (const w of world.WORKSHOPS) add('shop', 'toolbox', w.hidden ? 9 : 6, `behind ${w.name.replace(/^The /, 'the ')}`, w.x - (w.face?.[0] ?? 0) * 4, w.z - (w.face?.[1] ?? 0) * 4, 4);
  for (const b of [world.STORE, world.POST, world.BAR].filter(Boolean)) add('town', 'crate', 5, `behind ${b.name.replace(/^The /, 'the ')}`, b.box.x, b.box.z, 4.5);
  // A thing to see is somewhere to go, unless it only says the way or stands out in the water; one the trail runs right by counts for less.
  for (const s of world.SIGHTS) if (!s.on && !s.afloat && !['signpost', 'trailpost'].includes(s.k)) add('sight', hash(s.x, s.z) < 0.5 ? 'crate' : hash(s.z, s.x) < 0.5 ? 'lunch' : 'case', WEIGHED[MAP_ID]?.[s.n] ?? Math.min(7, 4 + world.nearestPath(s.x, s.z)[0] / 8), dress(s.n), s.x, s.z, Math.min(5, 1.8 + (s.r ?? 9) / 9));
  return out;
}

// The clear ground beside a place, on the far side of it from the trail if there is any: [x, z, the way it faces] or null.
function finder(blockers) {
  const open = openGround(0.35), box = { hw: 0.5, hd: 0.4 }, { TREES, ROCKS, LOGS } = world, squares = new Map(), key = (x, z) => Math.floor(x / 12) * 4096 + Math.floor(z / 12);
  for (const [l, k] of [[TREES, 0], [ROCKS, 1], [LOGS, 2]]) for (const t of l) { const i = key(t[0], t[1]); (squares.get(i) ?? squares.set(i, [[], [], []]).get(i))[k].push(t); }
  const about = (x, z, k) => { const l = []; for (const i of [-12, 0, 12]) for (const j of [-12, 0, 12]) { const c = squares.get(key(x + i, z + j)); if (c) l.push(...c[k]); } return l; };
  const fine = (x, z, steep) => {
    if (Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 12 || ['water', 'ice', 'road'].includes(world.surfaceAt(x, z)) || world.waterAt(x, z) >= 0 || world.blocked(x, z) || near(blockers, x, z, 1.5) || !open(x, z)) return false;
    const y = world.height(x, z, false); if (Math.abs(world.height(x, z) - y) > 0.02) return false;             // on the ground, not on a porch or under a deck
    for (let a = 0; a < 6; a++) { const px = x + 0.7 * Math.cos(a * 1.047), pz = z + 0.7 * Math.sin(a * 1.047); if (Math.abs(world.height(px, pz) - y) > (steep ? 0.36 : 0.28) || world.waterAt(px, pz) >= 0) return false; }
    let ways = 0; for (let a = 0; a < 8; a++) { const px = x + 1.3 * Math.cos(a * 0.785), pz = z + 1.3 * Math.sin(a * 0.785); if (!world.blocked(px, pz) && world.waterAt(px, pz) < 0) ways++; }
    if (ways < 5) return false;                                                                                // room to walk up to it
    const [d, p, i] = world.nearestPath(x, z, WERE); if (p && d - world.halfAt(p, i) < OFF) return false;
    if (about(x, z, 1).some(r => Math.hypot(r[0] - x, r[1] - z) < r[2] * 1.15 + 0.7) || about(x, z, 2).some(l => Math.hypot(l[0] - x, l[1] - z) < 2.6)) return false;
    const b = [{ ...box, x, z, s: 0, c: 1, y0: y - 0.2, y1: y + 1.4 }];
    return !about(x, z, 0).some(t => Math.hypot(t[0] - x, t[1] - z) < 0.9 || treeIn(t, b));
  };
  return (p, clear = () => true) => {
    const stays = STAYS[MAP_ID]?.[p.n]; if (stays !== undefined) return stays && clear(stays[0], stays[1]) ? stays : null;
    const [, path, i] = world.nearestPath(p.x, p.z, WERE), away = path ? Math.atan2(p.x - path.pts[i], p.z - path.pts[i + 1]) : 0;
    for (let r = p.r; r <= p.r + 7; r += 1.1) for (let k = 0; k < 16; k++) {
      const a = away + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
      if (clear(x, z) && fine(x, z, p.steep)) return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.atan2(p.x - x, p.z - z)];
    }
    return null;
  };
}

export function layBoxes() {
  if (BOXES.length) return BOXES;
  const { STASHES, SNUG, DROP_SPOTS } = world, gap = APART * SNUG;
  // Where people stand, where you do, and the way in: nothing is set down there. The spots the scattered things had are free again.
  const blockers = [...PEOPLE.map(p => [p.x, p.z, 2]), ...HUBS.flatMap(h => [...h.stands, ...h.bikes ?? []].map(p => [p[0], p[1], 1.3])), ...world.WORKSHOPS.flatMap(w => [w.door, w.keeper, w.stand, w.parked].filter(Boolean).map(p => [p[0], p[1], 2])),
    ...[world.STORE, world.POST, world.BAR, ...MOTELS].filter(b => b?.door).map(b => [b.door[0], b.door[1], 2.4]), ...COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 2.4], [...h.basket, 1.7]])), ...locals().flatMap(a => [[a.x, a.z, 2], ...a.board ? [[a.board.x, a.board.z, 2]] : [], ...a.leads.filter(l => l.curio).map(l => [l.curio.x, l.curio.z, 2.5])]),
    ...(DOCKS[MAP_ID] ?? []).map(d => [d.x, d.z, 4]), ...world.CAPS.map(c => [c[0], c[1], 1.6]), ...world.LITTER.map(l => [l.x, l.z, 1.4]), ...world.WEEDS.map(w => [w.x, w.z, 1.6]), ...RAIL.lines.flatMap(l => l.pts.map(p => [p.x, p.z, 5])), ...HIKES.flatMap(h => [...h.pts.map(p => [p[0], p[1], 1.2]), ...h.slide ? h.slide.pts.map(p => [p[0], p[2], 1.4]) : []]),
    ...world.GRINDS.flatMap(g => (g.pts ?? [g.a, g.b].filter(Boolean)).map(p => [p[0], p.length > 2 ? p[2] : p[1], 1.6])), ...HORSE.flatMap(h => h.walls.map(w => [w.x, w.z, 2]))];
  const was = STASHES.map(s => [s.x, s.z]), grid = new Map(), key = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8);
  for (const s of [...STASHES, ...DROP_SPOTS]) { s.x += 1e6; }                      // out of the way while the ground is looked over (openGround asks for the lists)
  for (const b of blockers) if (Number.isFinite(b[0] + b[1])) for (const i of [-5, 0, 5]) for (const j of [-5, 0, 5]) { const k = key(b[0] + i, b[1] + j), l = grid.get(k) ?? grid.set(k, new Set()).get(k); l.add(b); }
  const find = finder({ some: () => false }), held = (x, z) => !ROUNDS.some(q => Math.hypot(q.x - x, q.z - z) < 7) && ![...grid.get(key(x, z)) ?? []].some(b => Math.hypot(b[0] - x, b[1] - z) < b[2]);
  for (const s of [...STASHES, ...DROP_SPOTS]) s.x -= 1e6;
  STASHES.forEach((s, i) => { [s.x, s.z] = was[i]; });                              // exactly as they were
  const boxes = [], drops = [], apart = r => (x, z) => held(x, z) && !near(boxes.map(b => [b.x, b.z]), x, z, r);
  const put = (p, c, more) => { const b = { id: `${MAP_ID}:${Math.round(c[0])},${Math.round(c[1])}`, no: boxes.length, n: p.n, kind: p.kind, style: p.style, wet: !!p.wet, golf: !!p.golf, deck: !!p.deck, x: c[0], z: c[1], a: c[2], holds: [], ...more }; boxes.push(b); return b; };

  // The iced-out pieces first, one to a box, where they always were or the nearest clear ground to it.
  STASHES.forEach((s, i) => { if (s.bling) { const c = find({ x: s.x, z: s.z, r: 0, steep: true }, held) ?? [s.x, s.z, 0]; put({ n: s.spot, kind: 'iced', style: 'jewel' }, c, { holds: [i], cap: 1 }); } });
  // Then the locked ones, each by whoever has the key.
  const lock = (by, p, more) => { const c = p && find(p, apart(8)); if (c) put(p, c, { style: 'strong', cap: 0, lock: { by, ...more } }); };
  for (const a of locals()) lock('local', { n: `by ${a.who}`, kind: 'locked', x: a.x, z: a.z, r: 3 }, { area: a, who: a.who });
  if (world.BAR) lock('bar', { n: dress(world.BAR.name), kind: 'locked', x: world.BAR.box.x, z: world.BAR.box.z, r: 4.5 });
  if (world.POST) lock('post', { n: dress(world.POST.name), kind: 'locked', x: world.POST.box.x, z: world.POST.box.z, r: 4 });

  // The rest, the ends of rides first. Places spread out over the island, and as many boxes as there are things for.
  const loose = STASHES.map((s, i) => i).filter(i => !STASHES[i].bling), want = Math.ceil(loose.length / PER), spare = [], open = [];
  // (Not at the foot of a cliff with the nearest trail along its top.)
  const toRide = p => { const [d, path, i] = world.nearestPath(p.x, p.z, WERE); return d <= 60 && Math.abs(world.height(path.pts[i], path.pts[i + 1]) - world.height(p.x, p.z)) < 6 + d * 0.55; };
  const all = places().filter(p => p.deck || toRide(p)).sort((p, q) => q.w - p.w || hash(p.x, p.z) - hash(q.x, q.z));
  // A mix: no more than so many of one kind until every kind has had its turn.
  const most = k => Math.max(3, Math.ceil(want * (k === 'lookout' ? 0.24 : k === 'sight' ? 0.2 : 0.11))), count = {}, waits = [], left = [];
  // On a lookout it stands on the boards, in the corner behind the bench.
  const corner = (D, clear) => { const [x, z] = D.put(-1.95, -1.3); return clear(x, z) ? [x, z, Math.atan2(D.x - x, D.z - z)] : null; };
  const take = p => { const c = open.length < want ? p.deck ? corner(p.deck, (x, z) => !near(boxes.map(b => [b.x, b.z]), x, z, gap)) : find(p, apart(gap)) : null; if (!c) return left.push(p); count[p.kind] = (count[p.kind] ?? 0) + 1; open.push(put(p, c, { cap: 1 + Math.floor(hash(p.z, p.x) * ROOM) })); };
  for (const p of all) (count[p.kind] ?? 0) < most(p.kind) ? take(p) : waits.push(p);
  waits.forEach(take); spare.push(...left);
  // What goes where: grails to the ends of rides farthest from town, rods by water, lost discs by a basket, and everything else to the nearest box with room.
  const [tx, tz] = [world.WORKSHOPS[0].x, world.WORKSHOPS[0].z], town = b => Math.hypot(b.x - tx, b.z - tz), give = (i, l) => { const s = STASHES[i], b = l.sort((p, q) => Math.hypot(p.x - s.x, p.z - s.z) - Math.hypot(q.x - s.x, q.z - s.z))[0]; if (b) b.holds.push(i); return !!b; };
  const roomy = () => open.filter(b => b.holds.length < b.cap), done = new Set(), some = (is, fits) => { for (const i of loose) if (!done.has(i) && is(STASHES[i])) { const l = roomy().filter(fits); if (give(i, l)) done.add(i); } };
  for (const i of loose) if (STASHES[i].grail) { const b = open.filter(q => !q.holds.length && !near(open.filter(o => o.grail).map(o => [o.x, o.z]), q.x, q.z, 300 * SNUG)).sort((p, q) => town(q) - town(p))[0]; if (b) { b.grail = true; b.holds.push(i); done.add(i); } }
  some(s => s.gear === 'rod', b => b.wet); some(s => s.gear === 'disc', b => b.golf);
  for (const b of [...open]) if (!b.holds.length) { const i = loose.filter(k => !done.has(k)).sort((p, q) => Math.hypot(STASHES[p].x - b.x, STASHES[p].z - b.z) - Math.hypot(STASHES[q].x - b.x, STASHES[q].z - b.z))[0]; if (i !== undefined) { b.holds.push(i); done.add(i); } }
  while (done.size < loose.length) { some(() => true, () => true); if (done.size < loose.length) for (const b of open) b.cap++; }
  const kept = boxes.filter(b => b.lock || b.holds.length);
  for (const b of kept) { b.holds.sort((p, q) => p - q); b.spot = b.kind === 'iced' ? b.n : `in a box ${b.n}`; for (const i of b.holds) Object.assign(STASHES[i], { x: b.x, z: b.z, spot: b.kind === 'iced' ? STASHES[i].spot : b.spot }); }

  // Where parcels turn up as you ride: the places left over, then a second spot by the others. Each of the DROPS takes its own spots (drops.js goes by the number in the list).
  const clearOf = (x, z) => held(x, z) && !near(kept.map(b => [b.x, b.z]), x, z, 7) && !near(drops.map(d => [d.x, d.z]), x, z, 20 * SNUG);
  for (const p of [...spare, ...all.filter(q => !spare.includes(q))]) { if (p.deck) continue; if (drops.length >= DROP_SPOTS.length) break; const c = find(p, clearOf); if (c) drops.push({ x: c[0], z: c[1], a: c[2], spot: p.n }); }
  if (drops.length >= DROPS * 2) { DROP_SPOTS.length = 0; DROP_SPOTS.push(...drops.slice(0, Math.floor(drops.length / DROPS) * DROPS)); }

  const under = new Set(), cell = (x, z) => Math.round(x) * 8192 + Math.round(z);       // what grows low goes from under them
  for (const b of [...kept, ...DROP_SPOTS]) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) under.add(cell(b.x + i, b.z + j));
  for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const q of list) if (!under.has(cell(q[0], q[1]))) list[n++] = q; list.length = n; }
  fill(kept);
  return BOXES;
}
