// Hangouts (Finn, 2026-12-20: "small little third spaces that the NPCs chill in sometimes ... at nighttime ... a little dance
// party ... everyone leaves their bikes around and there's like lights ... people hanging out around a fire"; and "those little
// like chilling hubs can just work as like nodes that the little riders go between, and then a few of them can just like be free
// roaming ... the sense of like all the riders are in this community"). The places riders gather: the bar's patio and its fire
// pit in town, every campsite's fire ring, the dominoes porches round the hamlets, and a few fires and lean-tos in the woods
// (WOODS, found here with dice of their own, looks only, so nothing else moved). The crowd go from hub to hub over the paths,
// stay a while, and ride on; the seven named riders still roam free. Some nights there is a party in the bar's yard.
// No rendering: hubMesh.js draws the places, main.js the people.
import * as world from './world.js';
import { TABLES } from './venues.js';
import { CAMPSITES } from './camp.js';
import { VENUES } from './riders.js';
import { MAPS, MAP_ID } from './maps.js';

const { PATHS, HALF, BUILDINGS, TREES, SPAWN, SNUG, many, height, surfaceAt, blocked, woodsAt } = world;

// A hub: { id, name, kind: 'bar' | 'barfire' | 'party' | 'meet' | 'camp' | 'porch' | 'woods' | 'leanto' | 'beach', x, z, fire: [x, z] | null,
//   stands: [[x, z, facing]], bikes: [[x, z, heading]], night: how much more it draws after dark, day: by day, dance: stands that dance }
export const HUBS = [];
const ring = (cx, cz, r, n, start = 0) => [...Array(n).keys()].map(i => { const a = start + i / n * Math.PI * 2, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; return [x, z, Math.atan2(cx - x, cz - z)]; });
const open = (x, z) => surfaceAt(x, z) !== 'water' && !blocked(x, z, 0) && Math.max(Math.abs(x), Math.abs(z)) < HALF - 5;
// Where the bikes go: lying or leant round the hub, `n` spots between r0 and r1 metres out, on open ground.
function bikeSpots(cx, cz, r0, r1, n, seed) {
  const out = [];
  for (let k = 0; out.length < n && k < n * 8; k++) {
    const a = (k * 2.399 + seed) % (Math.PI * 2), r = r0 + (r1 - r0) * ((k * 0.618 + seed) % 1), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r;
    if (!open(x, z) || out.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 1.6)) continue;
    out.push([x, z, a + Math.PI / 2 + ((k * 0.37) % 0.8) - 0.4]);
  }
  return out;
}

// The log benches either side of a fire (hubMesh.js and activities.js draw them): [x, z, yaw], 1.7 m long, lying along yaw.
const benches = (x, z, yaw, out = 1.9) => [-1, 1].map(s => [x + Math.cos(yaw) * out * s, z - Math.sin(yaw) * out * s, yaw]);

// The swap meet's stalls in the bar's yard: [u, v] of the seller (world.BAR.at), and what they face; the blanket lies between.
export const STALLS = [[-7.4, 5.6, 0, 6.6], [-7.4, 9.4, 0, 8.6], [-5, 13.4, -4, 8], [-1.6, 13.8, -1.6, 8], [1.8, 13.8, 1.4, 8], [1.2, 3.2, 0.4, 9]];
export const MEET = { on: null };     // the meet in the bar's yard now: 'swap', 'show' or null (meetups.js sets it)
const B = world.BAR;
if (B) {
  const at = B.at, face = B.yaw;
  // The patio: people stood about the picnic tables by the wall.
  const tables = B.tables.flatMap(([x, z, yaw]) => [-1, 1].map(s => { const px = x + Math.sin(yaw) * 0.95 * s, pz = z + Math.cos(yaw) * 0.95 * s; return [px, pz, Math.atan2(x - px, z - pz)]; }));
  const bikes = [...[-9.5, 9.5].flatMap(u => [2, 5, 8, 11].map(v => [...at(u, v), face + Math.PI / 2 + (v % 3) * 0.2])), ...[-6, -3, 3, 6].map(u => [...at(u, 16), face + (u % 2) * 0.3])].filter(([x, z]) => open(x, z));
  HUBS.push({ id: 'bar', name: B.name, kind: 'bar', x: B.yard[0], z: B.yard[1], fire: null, stands: tables, bikes, day: 3, night: 5 });
  HUBS.push({ id: 'barfire', name: `the fire pit at ${B.name}`, kind: 'barfire', x: B.fire[0], z: B.fire[1], fire: B.fire, logs: [-1, 1].map(s => [...at(4.5 + s * 2.1, 10), face + Math.PI / 2]), stands: ring(...B.fire, 1.7, 6, 0.3), bikes, day: 1, night: 5 });
  // The party: the dance floor, the fire and the tables, and bikes dropped all round the yard.
  const floor = [];
  for (const [u, v] of [[0, 0], [1.3, 0.4], [-1.3, -0.3], [0.4, 1.4], [-0.6, -1.4], [1.5, -1.2], [-1.6, 1.2], [0.2, -2.6], [2.6, 0.6], [-2.7, 0.2], [1.1, 2.6], [-1.2, 2.5]]) {
    const [x, z] = at(-2 + u, 8.5 + v);
    floor.push([x, z, Math.atan2(B.dj[0] - x, B.dj[1] - z) + ((u * 7) % 1.4) - 0.7]);
  }
  const party = [...bikes, ...bikeSpots(B.yard[0], B.yard[1], 10, 18, 18, 0.3)];
  HUBS.push({ id: 'party', name: `the party at ${B.name}`, kind: 'party', x: B.floor[0], z: B.floor[1], fire: B.fire, stands: [...floor, ...ring(...B.fire, 1.8, 5, 0.6), ...tables.slice(0, 4)], dance: floor.length, bikes: party, day: 0, night: 0 });
  // The weekend's meets (weekend.js), in the same yard: the swap meet, six sellers behind their blankets (stands 0 to 5) and people
  // looking; and the bike show, five bikes in a row with a gap for yours, their owners behind them, and three judges (stands 5 to 7).
  const stand = (u, v, tu, tv) => { const [x, z] = at(u, v), [tx, tz] = at(tu, tv); return [x, z, Math.atan2(tx - x, tz - z)]; };
  HUBS.push({ id: 'swap', name: `the swap meet at ${B.name}`, kind: 'meet', x: B.floor[0], z: B.floor[1], fire: null, bikes, day: 0, night: 0,
    stands: [...STALLS.map(([u, v, tu, tv]) => stand(u, v, tu, tv)), stand(-3.2, 6.6, -6.4, 6), stand(-2.6, 10.4, -3.6, 13.4), stand(1.2, 10.6, 0.4, 13.4), stand(-0.6, 7.2, -2, 9)] });
  const line = [...Array(6).keys()].map(k => [-6.4 + k * 1.75, 11]);
  HUBS.push({ id: 'show', name: `the bike show at ${B.name}`, kind: 'meet', x: B.floor[0], z: B.floor[1], fire: null, day: 0, night: 0, slot: [...at(...line[5]), face], show: true,
    bikes: [...line.slice(0, 5).map(([u, v]) => [...at(u, v), face]), ...bikes], stands: [...line.slice(0, 5).map(([u, v]) => stand(u + 0.55, v + 1.7, u, v)),
      stand(-4.6, 7.8, -4.6, 11), stand(-3.1, 7.4, -2.9, 11), stand(-1.6, 7.8, -1.1, 11), stand(3.4, 7.2, 1, 11), stand(-6.6, 6.4, -6.4, 11)] });
}
CAMPSITES.forEach((c, i) => {
  // Round the fire ring, on the benches' side and the view's.
  const stands = ring(c.x, c.z, 1.9, 5, c.facing + 0.6);
  HUBS.push({ id: `camp${i}`, name: c.name, kind: 'camp', x: c.x, z: c.z, fire: [c.x, c.z], logs: benches(c.x, c.z, c.facing), stands, bikes: bikeSpots(c.x, c.z, 5, 9, 6, i * 0.7), day: 2, night: 4 });
});
TABLES.slice(1).forEach((t, i) => {
  const stands = ring(t.x, t.z, 1.5, 3, (t.facing ?? 0) + 1);
  HUBS.push({ id: `porch${i}`, name: t.name, kind: 'porch', x: t.x, z: t.z, fire: null, stands, bikes: bikeSpots(t.x, t.z, 4, 8, 4, i * 0.9), day: 2, night: 1 });
});

// Whether (x, z) is on one of hub h's log benches, or closer to one than `room`.
export const onLog = (h, x, z, room = 0) => (h.logs ?? []).some(([lx, lz, a]) => {
  const dx = x - lx, dz = z - lz;
  return Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < 1 + room && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 0.35 + room;
});

// Fires and lean-tos in the woods: five a map, a little way off a dirt trail under the trees, on ground level enough to stand
// round a fire, far from town, the campsites and each other. Own dice; nothing about them is solid.
const WOODS_NAMES = ['Hemlock Fire', 'The Lean-to', 'Birch Ring', 'Owl Hollow', 'Pine Knot Fire', 'The Root Cellar', 'Mossy Ring', 'Laurel Lean-to'];
export const WOODS = [];
{
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed = 8800 + Math.max(0, mapNo) * 59;
  const dice = () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.surface === 'dirt' && p.pts.length >= 6), town = BUILDINGS[0];
  const taken = [...CAMPSITES.map(c => [c.x, c.z, 250 * SNUG]), [town.x, town.z, 220 * SNUG], ...TABLES.map(t => [t.x, t.z, 120 * SNUG])];
  for (let k = 0; k < many(5) && trails.length; k++) {
    for (let tries = 0; tries < 900; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * (p.pts.length / 2 - 1));
      const [ax, az, bx, bz] = p.pts.slice(i, i + 4), len = Math.hypot(bx - ax, bz - az) || 1, side = dice() < 0.5 ? 1 : -1, off = p.half + 7 + dice() * 6;
      const x = ax + (bz - az) / len * side * off, z = az - (bx - ax) / len * side * off;
      if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 40 || !woodsAt(x, z) || [...taken, ...WOODS.map(w => [w.x, w.z, 300 * SNUG])].some(([tx, tz, r]) => Math.hypot(tx - x, tz - z) < r)) continue;
      // Room for the fire and people round it: 3.5 m clear all round, nothing in the middle, no path through it.
      const pts = [[0, 0], ...ring(x, z, 3.5, 10).map(([px, pz]) => [px - x, pz - z])];
      if (!pts.every(([ox, oz]) => open(x + ox, z + oz) && surfaceAt(x + ox, z + oz) !== 'road')) continue;
      if (world.nearestPath(x, z)[0] - world.nearestPath(x, z)[1].half < 4.5) continue;
      if (TREES.some(t => Math.abs(t[0] - x) < 2.6 && Math.abs(t[1] - z) < 2.6)) continue;
      const hs = pts.map(([ox, oz]) => height(x + ox, z + oz));
      if (Math.max(...hs) - Math.min(...hs) > 1.1) continue;
      const kind = k % 2 ? 'leanto' : 'woods', facing = Math.atan2(ax - x, az - z);   // the open side to the trail
      WOODS.push({ name: WOODS_NAMES[(k + mapNo * 3) % WOODS_NAMES.length], kind, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, facing, trail: p.name });
      break;
    }
  }
  WOODS.forEach((w, i) => HUBS.push({ id: `woods${i}`, name: w.name, kind: w.kind, x: w.x, z: w.z, fire: [w.x, w.z], logs: benches(w.x, w.z, w.facing).map(([x, z, a]) => [x, z, a + Math.PI / 2]), stands: ring(w.x, w.z, 1.8, 5, w.facing + 0.6).slice(0, w.kind === 'leanto' ? 4 : 5),
    bikes: bikeSpots(w.x, w.z, 4.5, 8, 6, i * 1.3), day: 2, night: 3, woods: w }));
}
// Where you stand to hang out at hub h (Finn, 2026-12-21: "just stand near where the other people are standing"): [x, z, facing],
// in the ring round its fire, or beside someone at the tables, near the people there (folk: [[x, z]]) and to you (from: [x, z]).
// Never where a rider stands or may come to stand, nor on a log bench. Null if there is no room.
export function beside(h, folk, from) {
  const spots = h.fire ? ring(...h.fire, 1.9, 48)
    : h.stands.flatMap(([x, z, a]) => [-1, 1].map(s => [x + Math.cos(a) * 0.95 * s, z - Math.sin(a) * 0.95 * s, a]));
  let best = null, score = Infinity;
  for (const s of spots) {
    const [x, z] = s;
    if (!open(x, z) || onLog(h, x, z) || h.stands.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 0.85)) continue;
    const near = folk.map(([fx, fz]) => Math.hypot(fx - x, fz - z)).sort((a, b) => a - b), d = (near[0] ?? 0) + (near[1] ?? 0) * 0.5 + Math.hypot(from[0] - x, from[1] - z) * 0.2;
    if (d < score) { score = d; best = s; }
  }
  return best;
}
export const hub = id => HUBS.find(h => h.id === id);

// Party nights: from 21:00 to half past one, on the days the roll at 14:00 says so (main.js keeps it in state.partyTonight,
// two nights in three), and only with day and night on.
export const PARTY = { from: 21, to: 1.5, odds: 2 / 3, roll: 14 };
export function partyOn(hour, tonight, daynight) {
  return !!(daynight && tonight && hub('party') && (hour >= PARTY.from || hour < PARTY.to));
}
// The tempo the music and the dancing keep.
export const BPM = 116;
export const beat = seconds => (seconds * BPM / 60) % 1;

// How many people want to be at a hub at this hour. hour: 0 to 24 (12.5 with day and night off). party: a party is on.
export function wanted(h, hour, party) {
  if (h.kind === 'party') return party ? h.stands.length : 0;
  if (h.kind === 'meet') return !party && MEET.on === h.id ? h.stands.length : 0;
  if ((party || MEET.on) && (h.kind === 'bar' || h.kind === 'barfire')) return 0;     // everyone's in the yard
  const dark = hour >= 19 || hour < 5, late = hour >= 1.5 && hour < 6;
  if (h.kind === 'bar' && (hour >= 2 && hour < 11)) return 0;              // shut
  if (h.kind === 'beach' && (dark || late || hour < 9 || !h.warm())) return 0;       // beachspots.js: by day, while the water is warm
  if (late) return h.kind === 'camp' || h.kind === 'woods' || h.kind === 'leanto' ? Math.round(h.night * 0.6) : 0;
  return Math.min(h.stands.length, Math.round(dark ? h.night : h.day));
}

// The hub crowd: which of the riders go hub to hub (the crowd), where each is, and who goes where next. riders: riders.js
// createRiders(). Riders at a hub are told by r.at.hub. main.js's hubMenu lets you hang out with them or ride off with two of them to a game.
export function createHangouts(riders, rand = Math.random) {
  const folk = riders.riders.filter(r => r.crowd);
  let clock = 0, tick = 0;
  const members = h => riders.riders.filter(r => r.at?.hub === h.id && !r.at.leaving);
  const big = h => h.kind === 'party' || h.kind === 'meet';     // everyone comes, and stays till it ends
  const free = r => !r.at && !r.broken && !r.group && !r.goal && !r.race && !r.quest;
  // Where people stand at h and at any other hub in the same yard, for bikes to be kept off (a party's and a meet's own only while it is on), and their fires.
  const keep = h => HUBS.filter(o => o === h || (!big(o) && Math.hypot(o.x - h.x, o.z - h.z) < 25)).flatMap(o => [...o.stands, ...(o.fire ? [o.fire] : [])]);
  // A stand and a bike spot not taken at hub h.
  function room(h) {
    // By where people and bikes are, not only this hub's own: the bar's patio, fire pit and parties share a yard and its bike spots.
    const out = riders.riders.filter(r => r.at && Math.hypot(r.at.bike[0] - h.x, r.at.bike[1] - h.z) < 60);
    const si = h.stands.findIndex((s, i) => !out.some(r => !r.at.leaving && ((r.at.hub === h.id && r.at.standI === i) || (r.at.stand && Math.hypot(r.at.stand[0] - s[0], r.at.stand[1] - s[1]) < 0.6))));
    const bi = h.bikes.findIndex((b, i) => !out.some(r => (r.at.hub === h.id && !r.at.leaving && r.at.bikeI === i) || Math.hypot(r.at.bike[0] - b[0], r.at.bike[1] - b[1]) < 1));
    return si < 0 ? null : { si, bi };
  }
  // Put r at hub h at once (out of sight: they were already there when you came by).
  function seat(r, h, then = big(h) ? Infinity : 240 + rand() * 360) {   // at a party, till it ends
    const spot = room(h);
    if (!spot) return false;
    const s = h.stands[spot.si], b = h.bikes[spot.bi] ?? [s[0] + 2.5, s[1] + 2.5, 0];
    riders.settle(r, { hub: h.id, standI: spot.si, bikeI: spot.bi, stand: [s[0], s[1]], via: s[3], facing: s[2], bike: [b[0], b[1]], heading: b[2], keep: keep(h),
      lie: !h.show && (spot.bi * 7 + r.name.length) % 3 === 0, dance: !!h.dance && spot.si < h.dance });
    r.at.stay = then;
    return true;
  }
  // Where a rider leaving a hub goes: another hub, by how much it draws now and how far it is, or now and then a game.
  function pickNext(r, from, hour, party) {
    const weigh = h => h.id === from?.id ? 0 : Math.max(0, wanted(h, hour, party) - members(h).length) / (1 + Math.hypot(h.x - r.x, h.z - r.z) / 600);
    const total = HUBS.reduce((s, h) => s + weigh(h), 0);
    if (!total) return null;
    let pick = rand() * total;
    for (const h of HUBS) if ((pick -= weigh(h)) <= 0) return h;
    return null;
  }
  // The start: each hub with the people it wants now, from the crowd, so the world is already lived in.
  function fill(hour, party, player, hubs = HUBS) {
    for (const h of hubs) {
      let need = wanted(h, hour, party) - members(h).length;
      for (const r of folk) {
        if (need <= 0) break;
        // The party takes people from the other hubs and from on their way to one too: everyone goes.
        const ok = free(r) || (big(h) && ((r.at?.hub && hub(r.at.hub) && !big(hub(r.at.hub)) && !r.at.leaving) || (!r.at && !r.broken && !r.group && !r.race && !r.trip && VENUES[r.goal]?.hub)))
          || (h.kind === 'beach' && r.at?.hub && !r.at.leaving && ['woods', 'leanto', 'camp'].includes(hub(r.at.hub)?.kind));      // a warm day: who was at a fire in the woods is at the beach
        if (!ok || Math.hypot(r.x - player.x, r.z - player.z) < 150 || (!big(h) && Math.hypot(h.x - player.x, h.z - player.z) < 150)) continue;   // a party fills in front of you: a day goes by in minutes
        const was = r.at;
        if (big(h) || h.kind === 'beach') { r.at = null; r.goal = null; }
        if (seat(r, h)) need--; else r.at = was;
      }
    }
  }
  let started = false;
  const beach = HUBS.filter(h => h.kind === 'beach');
  // dt seconds; hour; party on; player { x, z }.
  function step(dt, hour, party, player) {
    clock += dt;
    if (!started) { started = true; fill(hour, party, player); }
    if ((tick -= dt) > 0) return;
    tick = 1;
    if (party || MEET.on) fill(hour, party, player);           // a party or a meet fills up from out of sight too
    else if (beach.length) fill(hour, party, player, beach);   // and the beach, from who is out on the trails: nobody is there first thing, when the rest is filled
    for (const h of HUBS) {
      const here = members(h), want = wanted(h, hour, party);
      // Too many: the one who has been longest goes (by party's end, all of them, one every few seconds, so they aren't all at the gate at once).
      if (here.length > want && rand() < 0.4) {
        const r = here.sort((a, b) => a.at.stay - b.at.stay)[0];
        r.at.stay = 0;
      }
      for (const r of here) {
        r.at.stay -= 1;
        if (r.at.stay > 0) continue;
        const next = pickNext(r, h, hour, party);
        riders.leave(r, next);
      }
    }
    // Riders free on the trails who aren't busy: the crowd head for a hub that wants people, now and then.
    for (const r of folk) {
      if (!free(r) || (r.hubWait = (r.hubWait ?? rand() * 120) - 1) > 0) continue;
      r.hubWait = 60 + rand() * 180;
      const h = pickNext(r, null, hour, party);
      if (h) riders.headFor(r, h.id, [h.x, h.z]);
    }

  }
  // A rider has ridden up to hub `id` (riders.js arrive): into a stand, if there's room, or back to riding.
  riders.onHub((r, id) => { const h = hub(id); return !!h && seat(r, h); });
  // Whether hub h's fire is going: while anyone is there, and the bar yard's all through a party. fireBy: one going within r of
  // (x, z), to sit at and cook over (activities.js): its [x, z], or null.
  const burning = (h, party) => members(h).length > 0 || (party && h.kind === 'party');
  const fireBy = (x, z, r, party) => HUBS.find(h => h.fire && Math.hypot(h.fire[0] - x, h.fire[1] - z) < r && burning(h, party))?.fire ?? null;
  return { step, members, burning, fireBy, fill, near: (x, z, d = 10) => HUBS.filter(h => Math.hypot(h.x - x, h.z - z) < d && members(h).length).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] };
}
