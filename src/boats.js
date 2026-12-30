// Boats (Finn, 2026-12-20: "hop in a canoe with your bike and maybe fish from the canoe or take it downstream ... Should be
// some boats sailing around. And you should be able to get in them. Maybe even like a folding kayak, like the Oru kayak ...
// find some high alpine lake and pop that thing in and boat around and like fly fish ... and then camp, like what a day").
// The rules, with no drawing: the kinds of boat, how one moves on the water (paddled, carried by a stream's current, pushed
// a little by the wind, sailed on the wind's angle), where the canoes are left out for anyone (launches), and the courses
// the sailboats keep. Everything here is searched for after the world is built, with no dice, so nothing placed moved.
// boating.js draws and runs it.
import * as world from './world.js';
import { BODIES, WATER, pieceAt } from './fishing.js';
import { CAMPSITES } from './camp.js';

// top: the speed paddled flat out (m/s); push: how hard a stroke drives; turn: how fast it turns (rad/s) at speed;
// len: hull length (m); seat: the paddler's seat over the water; drift: how much of the wind the hull takes.
export const BOATS = {
  canoe: { name: 'canoe', top: 1.75, push: 0.8, turn: 0.75, len: 4.9, beam: 0.9, seat: 0.12, drift: 0.03 },
  oru: { name: 'Crease', top: 2.4, push: 1.2, turn: 1.05, len: 2.95, beam: 0.74, seat: 0.05, drift: 0.025 },
  raft: { name: 'packraft', top: 1.9, push: 1.0, turn: 1.35, len: 2.2, beam: 0.98, seat: 0.16, drift: 0.05 },        // short and fat: it turns on a coin, and the wind has it (guesses)
  tube: { name: 'inner tube', top: 0.5, push: 0.4, turn: 0.9, len: 1.15, beam: 1.15, seat: 0.05, drift: 0.05 },   // your hands for paddles: it goes where the river goes
  sail: { name: 'daysailer', top: 4.5, push: 0, turn: 0.55, len: 4.6, beam: 1.6, seat: 0.3, drift: 0 },
};
// The Oru Inlet: 20 lb, 9 ft 8 in, folds into a box about 42 × 13 × 23 in (Oru's own numbers). Carried on the bike.
export const ORU = { name: 'Crease folding kayak', kg: 9.1, price: 45, note: 'Folds into a box the size of a big suitcase: strap it on the bike, unfold it by any water and paddle off with the bike lashed on the bow' };
export const hasOru = state => !!state.boats?.oru;
export const CURRENT = 1.6;        // a stream's current, as a share of fishing's (which is the speed a fly drifts at)

// A stream comes as pieces that don't quite meet: at each bend the land shows a wedge of gravel between one piece's end and
// the next one's. A boat goes over those (a riffle, a gravel bar): a ring of water at each place two pieces come within 6 m.
const JOINS = [];
for (const body of BODIES) if (WATER[body.kind].flow) {
  const ps = body.pieces;
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i], b = ps[j];
    if (Math.max(a.box[0] - b.box[1], b.box[0] - a.box[1], a.box[2] - b.box[3], b.box[2] - a.box[3]) > 6) continue;
    let best = [Infinity];
    for (let k = 0; k < a.p.length; k += 2) for (let m = 0; m < b.p.length; m += 2) { const d = Math.hypot(a.p[k] - b.p[m], a.p[k + 1] - b.p[m + 1]); if (d < best[0]) best = [d, (a.p[k] + b.p[m]) / 2, (a.p[k + 1] + b.p[m + 1]) / 2]; }
    if (best[0] < 6) JOINS.push([best[1], best[2], Math.min(7, 0.55 * Math.max(a.width, b.width, best[0] + 2)), a.i]);
  }
}
// On the water here: not frozen, and water by the land's own map (it holds under bridges), or a riffle between two pieces.
// A road or trail over the water (a bridge, a ford) reads as its own surface: the water's outline still holds there.
// The land's map is in 2 m squares, so a hull may hang a metre over its edge.
const wet = (x, z) => world.surfaceAt(x, z) === 'water';
export const afloat = (x, z) => {
  if (Math.abs(x) > world.HALF - 3 || Math.abs(z) > world.HALF - 3) return false;   // a lake's outline can run off the map's edge
  if (wet(x, z)) return true;
  if (world.surfaceAt(x, z) === 'wetsand') return false;
  if (wet(x + 1, z) || wet(x - 1, z) || wet(x, z + 1) || wet(x, z - 1) || JOINS.some(([jx, jz, r, i]) => (x - jx) ** 2 + (z - jz) ** 2 < r * r && !world.iced(i))) return true;
  const piece = pieceAt(x, z);
  return !!piece && !world.iced(piece.i);
};
// A hull of length len pointing at heading, centred on (x, z): its middle, bow and stern all on open water.
export function room(x, z, heading, len, beam = 0.8) {
  const hx = Math.sin(heading), hz = Math.cos(heading), h = len * 0.45, w = beam * 0.5;
  return afloat(x, z) && afloat(x + hx * h, z + hz * h) && afloat(x - hx * h, z - hz * h) && afloat(x + hz * w, z - hx * w) && afloat(x - hz * w, z + hx * w);
}
// How far from the bank a point is (to 12 m, in steps of a metre).
export const clearOf = (x, z) => { let r = 0; while (r < 12 && clear(x, z, r + 1)) r += 1; return r; };

// Whether a sailboat's mast would hit the deck of a bridge at (x, z): one under 7.5 m over the water, unless its span is up there (drawbridges.js).
const MAST = 7.5;
export const lowDeck = (x, z) => world.BRIDGES.some(br => {
  if (Math.abs(x - br.a[0]) > br.len + 9 || Math.abs(z - br.a[1]) > br.len + 9) return false;
  const s = Math.sin(br.heading), c = Math.cos(br.heading), dx = x - br.a[0], dz = z - br.a[1], u = dx * s + dz * c;
  if (u < 0 || u > br.len || Math.abs(dx * c - dz * s) > br.w / 2 + 1.2 || (br.hole && u > br.hole[0] + 1 && u < br.hole[1] - 1)) return false;
  return br.ya + (br.yb - br.ya) * u / br.len - (pieceAt(x, z)?.y ?? -Infinity) < MAST;
});
// One step of a boat on the water. b: { kind, x, z, heading, u (speed ahead through the water), yawRate, piece, y }.
// input: { fwd: -1..1 (paddle ahead or back), steer: -1..1 (right positive, as on the bike) }. wind: [x, z] m/s.
// Returns 'bump' when the hull touched the bank this step.
export function stepBoat(b, input, dt, wind = [0, 0]) {
  const K = BOATS[b.kind], hx = Math.sin(b.heading), hz = Math.cos(b.heading);
  const piece = pieceAt(b.x, b.z) ?? b.piece;
  b.piece = piece;
  if (piece) b.y += (piece.y - b.y) * Math.min(1, dt * 2);
  if (b.kind === 'sail') {
    const s = sailing(b.heading, wind);
    b.point = s.point;
    b.u += (s.speed - b.u) * Math.min(1, dt / (s.speed > b.u ? 3 : 2.2));
  } else {
    const fwd = Math.max(-0.6, Math.min(1, input.fwd || 0));
    const drag = K.push / (K.top * K.top);
    b.u += (K.push * fwd - drag * b.u * Math.abs(b.u) - 0.06 * b.u) * dt;
  }
  // Turning: a paddle can spin the boat on the spot (a sweep stroke), quicker with way on; a rudder needs way on.
  const grip = b.kind === 'sail' ? Math.min(1, Math.abs(b.u) / 1.2) : 0.45 + 0.55 * Math.min(1, Math.abs(b.u) / 1.2);
  const want = -(input.steer || 0) * K.turn * grip * (b.u < -0.05 && b.kind !== 'sail' ? -1 : 1);
  b.yawRate = (b.yawRate || 0) + (want - (b.yawRate || 0)) * Math.min(1, dt * 2.5);
  b.heading += b.yawRate * dt;
  // Over the ground: ahead through the water, plus the stream's current, plus a little drift on the wind.
  const flow = piece?.flow ? WATER[piece.body.kind].flow * CURRENT : 0;
  const vx = hx * b.u + (flow ? piece.flow[0] * flow : 0) + wind[0] * K.drift, vz = hz * b.u + (flow ? piece.flow[1] * flow : 0) + wind[1] * K.drift;
  const nx = b.x + vx * dt, nz = b.z + vz * dt;
  b.vx = vx; b.vz = vz;
  if (b.kind === 'sail' && lowDeck(nx, nz) && !lowDeck(b.x, b.z)) { const hit = b.u > 0.4; b.u = 0; return hit ? 'bump' : 'scrape'; }   // the mast won't go under
  if (room(nx, nz, b.heading, K.len, K.beam)) { b.x = nx; b.z = nz; return null; }
  // The bank: slide along it if one way is open, else stop (a bump, and a little back off it).
  if (room(nx, b.z, b.heading, K.len, K.beam)) { b.x = nx; b.u *= 0.7; return 'scrape'; }
  if (room(b.x, nz, b.heading, K.len, K.beam)) { b.z = nz; b.u *= 0.7; return 'scrape'; }
  if (!room(b.x, b.z, b.heading, K.len, K.beam)) { b.heading -= b.yawRate * dt; b.yawRate = 0; }   // turned into the bank: turn back
  const hit = Math.abs(b.u) > 0.4;
  b.u *= -0.25;
  return hit ? 'bump' : 'scrape';
}

// Sailing: how fast a daysailer goes with the wind at this angle to its bow (a polar, made up after a small dinghy's:
// nothing closer than 40 degrees to the wind, fastest on a beam reach, a little slower running dead downwind), and
// what the point of sail is called. The speed grows with the wind, so a light day sails slowly but sails.
const POINTS = [[0.7, 'in irons'], [1.05, 'close hauled'], [1.4, 'close reach'], [1.85, 'beam reach'], [2.6, 'broad reach'], [9, 'running']];
export function sailing(heading, wind) {
  const W = Math.hypot(wind[0], wind[1]);
  if (W < 0.05) return { speed: 0, point: 'becalmed', off: Math.PI, W };
  // off: the angle between the bow and where the wind comes from (0 head to wind, pi dead downwind).
  const fx = -wind[0] / W, fz = -wind[1] / W, off = Math.acos(Math.max(-1, Math.min(1, Math.sin(heading) * fx + Math.cos(heading) * fz)));
  const p = off < 0.7 ? 0 : off < 1.2 ? 0.8 * (off - 0.7) / 0.5 : off < 2.0 ? 0.8 + 0.1 * Math.sin((off - 1.2) / 0.8 * Math.PI) : 0.8 - 0.2 * (off - 2.0) / (Math.PI - 2.0);
  return { speed: Math.min(BOATS.sail.top, p * (0.8 + 0.6 * W)), point: POINTS.find(([a]) => off < a)[1], off, W };
}
// Which side the wind comes over (1: from the boat's right, the -x side of its own frame), for the heel and the boom.
export const windSide = (heading, wind) => Math.sign(Math.cos(heading) * wind[0] - Math.sin(heading) * wind[1]) || 1;

// ---- Places, found once on first use ----
// Clear water round a point: no bank within r (looked at in eight directions).
const clear = (x, z, r) => { for (let a = 0; a < 8; a++) if (!afloat(x + r * Math.cos(a * 0.785), z + r * Math.sin(a * 0.785))) return false; return afloat(x, z); };
const run = (x, z, dx, dz, step = 1, most = 1500) => { let r = 0; while (r < most && afloat(x + r * dx, z + r * dz)) r += step; return r; };
// The most open water in a body: on a coarse grid over its pieces, the point farthest from the bank (to 60 m), others kept apart.
function openSpots(body, n, apart) {
  const out = [];
  for (const piece of body.pieces) {
    const [x0, x1, z0, z1] = piece.box, step = Math.max(10, Math.min(40, Math.sqrt(piece.area) / 12));
    for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) {
      if (!afloat(x, z) || pieceAt(x, z)?.body !== body) continue;
      let r = 4; while (r < 60 && clear(x, z, r)) r += 4;
      out.push({ x, z, r });
    }
  }
  out.sort((a, b) => b.r - a.r);
  const kept = [];
  for (const s of out) if (kept.length < n && kept.every(k => Math.hypot(k.x - s.x, k.z - s.z) > apart)) kept.push(s);
  return kept;
}

// The way to the most open water from a point: of sixteen headings, the one with the longest run of water (to 80 m).
export function outward(x, z) {
  const r = [];
  for (let a = 0; a < 16; a++) { const h = a / 16 * Math.PI * 2; r.push(run(x, z, Math.sin(h), Math.cos(h), 2, 80)); }
  // Smoothed over the neighbours, and the middle of the widest open arc: straight out, not along the shore.
  const score = r.map((_, a) => [-2, -1, 0, 1, 2].reduce((s, k) => s + r[(a + k + 16) % 16], 0)), most = Math.max(...score);
  const top = score.map((v, a) => v === most ? a : -1).filter(a => a >= 0);
  return top[Math.floor(top.length / 2)] / 16 * Math.PI * 2;
}
// Launches: a canoe left upside down on the bank of each bigger lake, pond and quarry, and at both ends of each river,
// where a trail comes nearest the water. Up to eight a map. { x, z: where you stand, yaw: facing the water, canoe: [x, z, heading]
// as it lies, body, name }.
let launchesMade = null;
export function launches() {
  if (launchesMade) return launchesMade;
  const out = [];
  // The boat in from the bank at (ex, ez), (dx, dz) pointing up it: { x, z, put, ... }, or null where there's no room.
  const from = (ex, ez, dx, dz, ang, wy) => {
    const sx = ex + 3 * dx, sz = ez + 3 * dz;                             // where you stand, 3 m up the bank
    if (afloat(sx, sz) || world.blocked(sx, sz) || world.surfaceAt(sx, sz) === 'road') return null;
    if (world.height(sx, sz) - wy > 2.5 || world.height(ex + dx, ez + dz) - wy > 2) return null;
    // In from here: the most open water within 10 m of the bank, the boat pointing out (down a river, with the current).
    let put = null, most = 1;
    for (let q = 2; q <= 10; q += 1) {
      const px = ex - q * dx, pz = ez - q * dz, c = clearOf(px, pz), flow = pieceAt(px, pz)?.flow, head = flow ? Math.atan2(flow[0], flow[1]) : outward(px, pz);
      if (c > most && room(px, pz, head, BOATS.canoe.len, BOATS.canoe.beam)) { most = c; put = [px, pz, head]; }
    }
    if (!put || out.some(o => Math.hypot(o.x - sx, o.z - sz) < 80)) return null;
    return { x: sx, z: sz, yaw: ang + Math.PI, put, edge: [ex, ez], along: ang + Math.PI / 2, wy };
  };
  const leave = (best, body, name) => {
    const cx = best.x - Math.sin(best.yaw) * 1.6 + Math.sin(best.along) * 2.2, cz = best.z - Math.cos(best.yaw) * 1.6 + Math.cos(best.along) * 2.2;
    const canoe = world.blocked(cx, cz) || afloat(cx, cz) ? [best.x + Math.sin(best.along) * 2.2, best.z + Math.cos(best.along) * 2.2, best.along] : [cx, cz, best.along];
    out.push({ x: best.x, z: best.z, yaw: best.yaw, put: best.put, y: pieceAt(best.put[0], best.put[1])?.y ?? best.wy, canoe, body, name });   // y: the water where the boat goes in (the level found at the edge can be the river's top one, 700 ft up, where the edge falls between two pieces)
  };
  // First the beaches a map asks for one on (Fat Tire Island: one on every key, the way off when the tide is in): the nearest water's edge.
  for (const c of world.CANOES) {
    let best = null;
    for (let a = 0; a < 32; a++) {
      const ang = a / 32 * Math.PI * 2, ox = -Math.sin(ang), oz = -Math.cos(ang);
      let r = 0; while (r < 90 && (best ? r < best.r : true) && !wet(c.x + r * ox, c.z + r * oz)) r += 0.5;
      const ex = c.x + r * ox, ez = c.z + r * oz, body = r > 3 && wet(ex, ez) && BODIES.find(b => b.pieces.includes(pieceAt(ex, ez)));
      const b = body && from(ex, ez, -ox, -oz, ang, pieceAt(ex, ez).y);
      if (b) best = { ...b, r, body };
    }
    if (best) leave(best, best.body, c.n);
  }
  const most = out.length + 8;
  // Not on the high lakes: those are for a boat you carry up (the Oru), 120 m or more over the map's lowest water.
  const low = Math.min(...BODIES.map(b => b.pieces[0].y));
  const bodies = BODIES.filter(b => b.name && ['lake', 'pond', 'quarry', 'river'].includes(b.kind) && b.area >= 6000 && Math.min(...b.pieces.map(p => p.y)) - low < 120).sort((a, b) => b.area - a.area);
  for (const body of bodies) {
    if (out.length >= most) break;
    const ends = body.kind === 'river' ? (() => { const ps = [...body.pieces].sort((a, b) => b.y - a.y); return [ps[0], ps[ps.length - 1]]; })() : [[...body.pieces].sort((a, b) => b.area - a.area)[0]];
    const starts = body.kind === 'river' ? ends.map(p => ({ x: p.cx, z: p.cz })) : openSpots(body, 1, 0);
    starts.forEach((s, k) => {
      let best = null;
      for (let a = 0; a < 32; a++) {
        const ang = a / 32 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang), r = run(s.x, s.z, dx, dz);
        if (r >= 1500) continue;
        const ex = s.x + r * dx, ez = s.z + r * dz;                       // the water's edge
        const b = from(ex, ez, dx, dz, ang, (pieceAt(ex - dx, ez - dz) ?? body.pieces[0]).y);
        if (!b) continue;
        const [d] = world.nearestPath(b.x, b.z);
        if (!best || d < best.d) best = { ...b, d };
      }
      if (best) leave(best, body, body.kind === 'river' ? `${body.name}, ${k ? 'lower' : 'upper'} put-in` : body.name);
    });
  }
  return launchesMade = out;
}

// Where a launch's canoe goes in now: its own spot, or with the tide out the first room straight out from it (null when there is
// none within 200 m).
export function putNow(l) {
  const [x, z, h] = l.put, dx = -Math.sin(l.yaw + Math.PI), dz = -Math.cos(l.yaw + Math.PI);
  for (let r = 0; r < (world.TIDE ? 200 : 1); r += 2) if (room(x + r * dx, z + r * dz, h, BOATS.canoe.len, BOATS.canoe.beam)) return { x: x + r * dx, z: z + r * dz, heading: h, y: l.body.pieces[0].y };
  return world.TIDE ? null : { x, z, heading: h, y: l.y };
}

// Sailboats: one on each lake of 2.5 ha or more (two on a big bay), four at most a map, each keeping a ring of marks
// round the open water: out from the middle of its stretch in sixteen directions, two thirds of the way to the bank and
// at least 25 m short of it, with each leg between marks on open water.
const NAMES = [['Puffin', 0xf2efe6, 0x2f5d8a], ['Kestrel', 0xe9e4d6, 0xb4372f], ['Sandpiper', 0xf4f1ea, 0x1f6f5c], ['Wren', 0xeae0c8, 0x6b4f2a], ['Osprey', 0xf2efe6, 0x334155]];
// Looked for on open water at high tide, whatever the day: a game opened in January has the same boats as one opened in July.
let fleetMade = null;
export const fleet = () => fleetMade ??= world.asLaidOut(findFleet);
function findFleet() {
  const out = [];
  for (const body of BODIES.filter(b => b.kind === 'lake' && b.area >= 25000 && b.width >= 70).sort((a, b) => b.area - a.area)) {
    for (const c of openSpots(body, body.area > 500000 ? 2 : 1, 400)) {
      if (out.length >= 4) break;
      const marks = [];
      for (let a = 0; a < 16; a++) {
        const ang = a / 16 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang), r = run(c.x, c.z, dx, dz, 2, 600);
        const at = Math.min(r * 0.66, r - 25);
        if (at < 20) continue;
        const x = c.x + at * dx, z = c.z + at * dz;
        if (clear(x, z, 12) && world.alwaysWet(x, z)) marks.push([x, z]);
      }
      const ok = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6); for (let i = 1; i < n; i++) if (!clear(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, 8) || !world.alwaysWet(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) return false; return true; };
      const ring = [];
      for (const m of marks) if (!ring.length || ok(ring[ring.length - 1], m)) ring.push(m);
      while (ring.length > 3 && !ok(ring[ring.length - 1], ring[0])) ring.pop();
      if (ring.length < 4) continue;
      const [name, hull, trim] = NAMES[out.length % NAMES.length];
      out.push({ name, hull, trim, body, marks: ring, get y() { return body.pieces[0].y; } });
    }
  }
  for (const S of out) S.berth = berthFor(S);
  return out;
}
// Where a sailboat spends the winter, once its water has frozen (Finn, 2026-12-30: "Sailboats still run on ice lakes"): up on the bank by its
// round, lying along the shore on near level ground, off the trails and clear of trees and of whatever else is there. { x, z, heading } or null.
function berthFor(S) {
  const cx = S.marks.reduce((s, m) => s + m[0], 0) / S.marks.length, cz = S.marks.reduce((s, m) => s + m[1], 0) / S.marks.length, L = BOATS.sail.len / 2;
  const busy = [...launches().flatMap(l => [[l.x, l.z, 9], [l.canoe[0], l.canoe[1], 9]]), ...world.STASHES.map(s => [s.x, s.z, 6]), ...world.CAPS.map(c => [c.x ?? c[0], c.z ?? c[1], 5]), ...world.SIGHTS.map(s => [s.x, s.z, 6 + (s.r ?? 2)]), ...CAMPSITES.map(c => [c.x, c.z, 12])];
  let best = null;
  for (let a = 0; a < 64; a++) {
    const ang = a / 64 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang), r = run(cx, cz, dx, dz);
    if (r >= 1500) continue;
    for (const up of [4, 6, 8]) {
      const x = cx + (r + up) * dx, z = cz + (r + up) * dz, heading = ang + Math.PI / 2, s = Math.sin(heading), c = Math.cos(heading);
      if (Math.abs(x) > world.HALF - 12 || Math.abs(z) > world.HALF - 12) break;
      const at = [[0, 0], [L, 0], [-L, 0], [0, 1.2], [0, -1.2]].map(([f, w]) => [x + f * s + w * c, z + f * c - w * s]), y = at.map(p => world.height(...p));
      if (Math.max(...y) - Math.min(...y) > 0.7 || y[0] - S.y > 3 || at.some(p => afloat(...p) || world.blocked(...p, 0, undefined, 1.6)) || busy.some(([bx, bz, br]) => Math.hypot(bx - x, bz - z) < br)) continue;
      const [d] = world.nearestPath(x, z);
      if (d < 6) continue;
      const cost = r + 0.3 * d + 12 * (Math.max(...y) - Math.min(...y));      // near its water, and where somebody going by will see it
      if (!best || cost < best.cost) best = { x, z, heading, cost };
      break;
    }
  }
  return best && { x: best.x, z: best.z, heading: best.heading };
}

// Where to step ashore from a boat at (x, z): the nearest dry, clear ground within 7 m that is not more than 2.5 m over
// the water and has room for the bike, with a little more dry ground beyond it. { x, z, heading: facing inland } or null.
// far: how far to look, for a boat its lake has frozen round.
export function landing(x, z, wy, far = 7) {
  for (let r = 1; r <= far; r += r < 7 ? 0.5 : 2) for (let a = 0; a < 24; a++) {
    const ang = a / 24 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang), px = x + r * dx, pz = z + r * dz;
    if (afloat(px, pz) || world.surfaceAt(px, pz) === 'ice' || world.blocked(px, pz) || world.height(px, pz) - wy > 2.5) continue;
    const fx = px + 1.5 * dx, fz = pz + 1.5 * dz;
    if (afloat(fx, fz) || world.blocked(fx, fz) || world.height(fx, fz) - world.height(px, pz) > 1) continue;
    return { x: fx, z: fz, heading: ang, edge: [px, pz] };
  }
  // Under a steep bank with a canoe launch on it: out where you put in.
  const l = launches().find(l => Math.abs(l.y - wy) < 1 && Math.min(Math.hypot(l.x - x, l.z - z), Math.hypot(l.put[0] - x, l.put[1] - z)) < 8);
  return l ? { x: l.x, z: l.z, heading: l.yaw + Math.PI, edge: [x, z], left: [2 * l.x - l.canoe[0], 2 * l.z - l.canoe[1]] } : null;   // left: where the canoe is pulled up, across from the one lying there
}
// Where to put in from a bank spot (fishing's bankNear): the boat pointing out over the water, clear of the bank.
export function putIn(spot, kind) {
  const len = BOATS[kind].len;
  for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) {
    const yaw = spot.yaw + turn, dx = Math.sin(yaw), dz = Math.cos(yaw);
    for (let r = 1; r <= 14; r += 0.5) {
      const x = spot.x + r * dx, z = spot.z + r * dz;
      if (room(x, z, yaw, len, BOATS[kind].beam)) {
        const c = clearOf(x, z) >= 2 || r > 10 ? 0 : 1, x2 = x + c * dx, z2 = z + c * dz, at = room(x2, z2, yaw, len, BOATS[kind].beam) ? [x2, z2] : [x, z];
        const flow = pieceAt(...at)?.flow, out = flow ? null : outward(...at), heading = flow ? Math.atan2(flow[0], flow[1]) : room(...at, out, len, BOATS[kind].beam) ? out : yaw;
        return { x: at[0], z: at[1], heading };
      }
    }
  }
  return null;
}
