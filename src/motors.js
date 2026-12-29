// Boats with engines (Finn, 2026-12-27: "if there's a fishing town there need to be boats with motors on the back. maybe some of those, a bayou boat, and a
// jetski? maybe lobster boats that people chill on. boarding and swimming and such should all be fully fleshed out"). The rules, with no drawing: what each
// one is, how it goes over the water, what it runs into, the deck you walk about on, and where you get off. marinas.js says where they are tied up,
// motorMesh.js draws them, motoring.js runs them, and check.mjs drives every one of them.
import * as world from './world.js';
import { afloat, landing } from './boats.js';
import { pieceAt } from './fishing.js';

// Docks count as built whichever height you are at: with the tide out they stand over your head, where the world would leave them out (world.js feetAt, `beneath`).
const fromAbove = f => (...a) => { const was = world.feetAt(null); try { return f(...a); } finally { world.feetAt(was); } };
// top: flat out, m/s. push: how hard it pulls, m/s². turn: rad/s. hold: how soon it stops going sideways, 1/s. hump: the speed it climbs onto its bow wave at,
// just before it planes. g: the hardest it corners, m/s². bank: how far it leans, rad. tall: what it needs to go under a bridge. draft: its sole or seat pad over
// the water. All of it is a guess at how a real one of the size goes: nothing here was measured.
export const MOTORS = {
  skiff: { name: 'skiff', top: 9.6, push: 3.4, turn: 1.0, hold: 1.7, hump: 3.4, g: 6.5, bank: 0.2, len: 4.4, beam: 1.7, tall: 1.5, back: 0.4, carries: true },
  airboat: { name: 'bayou boat', top: 16.5, push: 5.4, turn: 1.75, hold: 0.3, hump: 2, g: 12, bank: 0.12, len: 5, beam: 2.2, tall: 3.1, back: 0.12, carries: true, shallow: true },
  jetski: { name: 'jet ski', top: 19.5, push: 8.5, turn: 2.1, hold: 1.5, hump: 3.2, g: 13, bank: 0.5, len: 3, beam: 1.1, tall: 1.5, back: 0.2, hops: true },
  lobster: { name: 'lobster boat', top: 6.6, push: 1.2, turn: 0.42, hold: 1.3, hump: 99, g: 2.2, bank: -0.05, len: 10.4, beam: 3.4, tall: 3.6, back: 0.5, carries: true, deck: true },
};
const G = 9.8, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const newMotor = (kind, x, z, heading, y = 0) => ({ kind, x, z, y, heading, vx: 0, vz: 0, u: 0, slip: 0, yawRate: 0, pitch: 0, roll: 0, throttle: 0, up: 0, vy: 0, air: 0, on: 'water', piece: null });

// Where one can go: on the water, and the bayou boat over ice, mud and the sand the tide leaves too (it has a flat bottom and nothing under it).
// It goes up over a low bank as well, and the boards laid over a bog (Finn, 2026-12-29: "have some hovercraft style things for the swamp regions", "like bayou boats"): whatever stands less
// than BANK over the water it was last on. wl: how high that water is; not given, there is no bank to go over.
const SLICK = new Set(['ice', 'wetsand', 'mud']), BANK = 0.95;
const lowBank = (x, z, wl) => { if (wl === undefined) return false; const f = world.onFloor(x, z); return (!f || f.k === 'boards') && world.height(x, z) - wl < BANK; };
const floats = (K, x, z, wl) => afloat(x, z) || (K.shallow && Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 3 && (SLICK.has(world.surfaceAt(x, z)) || lowBank(x, z, wl)));
// A bridge too low over the water at (x, z) for something this tall, unless its span is up.
const low = (x, z, y, tall) => world.BRIDGES.some(br => {
  if (Math.abs(x - br.a[0]) > br.len + 4 || Math.abs(z - br.a[1]) > br.len + 4) return false;
  const s = Math.sin(br.heading), c = Math.cos(br.heading), dx = x - br.a[0], dz = z - br.a[1], u = dx * s + dz * c;
  if (u < 0 || u > br.len || Math.abs(dx * c - dz * s) > br.w / 2 + 0.4 || (br.hole && u > br.hole[0] + 1 && u < br.hole[1] - 1)) return false;
  return br.ya + (br.yb - br.ya) * u / br.len - y < tall;
});
// The points of a hull that are looked at: bow, stern, both sides at the middle and at the quarters.
const OUTLINE = [[0, 0.48], [0, 0], [0, -0.48], [0.45, 0.1], [-0.45, 0.1], [0.42, -0.42], [-0.42, -0.42], [0.28, 0.33], [-0.28, 0.33]];
// Two hulls touching: each is a line down its middle with half its beam round it. others: [{ x, z, heading, len, beam }].
const ends = (x, z, h, len, beam) => { const r = Math.max(0, len / 2 - beam / 2), s = Math.sin(h) * r, c = Math.cos(h) * r; return [x - s, z - c, x + s, z + c]; };
function between([ax, az, bx, bz], [cx, cz, dx, dz]) {
  const near = (px, pz, x1, z1, x2, z2) => { const ex = x2 - x1, ez = z2 - z1, t = clamp(((px - x1) * ex + (pz - z1) * ez) / (ex * ex + ez * ez || 1), 0, 1); return Math.hypot(px - x1 - ex * t, pz - z1 - ez * t); };
  const side = (x1, z1, x2, z2, px, pz) => (x2 - x1) * (pz - z1) - (z2 - z1) * (px - x1);
  if (side(ax, az, bx, bz, cx, cz) * side(ax, az, bx, bz, dx, dz) < 0 && side(cx, cz, dx, dz, ax, az) * side(cx, cz, dx, dz, bx, bz) < 0) return 0;
  return Math.min(near(ax, az, cx, cz, dx, dz), near(bx, bz, cx, cz, dx, dz), near(cx, cz, ax, az, bx, bz), near(dx, dz, ax, az, bx, bz));
}
export function touching(kind, x, z, heading, others) {
  const K = MOTORS[kind], me = ends(x, z, heading, K.len, K.beam);
  return others.find(o => Math.abs(o.x - x) + Math.abs(o.z - z) < 26 && between(me, ends(o.x, o.z, o.heading, o.len, o.beam)) < (K.beam + o.beam) / 2) ?? null;
}
// Room for one of these at (x, z) pointing at heading: its outline on open water, off every dock, quay and pile, under any bridge, clear of the other boats.
export const fits = fromAbove(function fits(kind, x, z, heading, y, others = [], wl) {
  const K = MOTORS[kind], s = Math.sin(heading), c = Math.cos(heading);
  for (const [u, v] of OUTLINE) {
    const px = x + s * v * K.len + c * u * K.beam, pz = z + c * v * K.len - s * u * K.beam;
    if (!floats(K, px, pz, wl)) return false;
    const f = world.onFloor(px, pz); if (f && !(K.shallow && f.k === 'boards' && lowBank(px, pz, wl))) return false;
  }
  return !low(x, z, y, K.tall) && !low(x + s * K.len * 0.45, z + c * K.len * 0.45, y, K.tall) && !world.blocked(x, z, 0.3, y + 0.5, K.beam * 0.4) && !world.blocked(x + s * K.len * 0.35, z + c * K.len * 0.35, 0.3, y + 0.5, K.beam * 0.3) && !touching(kind, x, z, heading, others);
});
// The way out from whatever it is up against: round about it, where there is room.
function clearWay(kind, m, others) {
  const K = MOTORS[kind], r = K.len * 0.5 + 0.8; let nx = 0, nz = 0;
  for (let a = 0; a < 16; a++) { const h = a * Math.PI / 8, x = m.x + Math.sin(h) * r, z = m.z + Math.cos(h) * r; if (floats(K, x, z, m.wl) && (!world.onFloor(x, z) || K.shallow && lowBank(x, z, m.wl)) && !low(x, z, m.y, K.tall) && !others.some(o => Math.hypot(o.x - x, o.z - z) < o.beam / 2 + 0.6)) { nx += Math.sin(h); nz += Math.cos(h); } }
  const l = Math.hypot(nx, nz); return l < 0.01 ? [-Math.sin(m.heading), -Math.cos(m.heading)] : [nx / l, nz / l];
}

const EDGE = 45;                                      // m from the edge of the map the sea starts to set you back in
export const nearEdge = m => Math.max(Math.abs(m.x), Math.abs(m.z)) > world.HALF - EDGE;

// One step. input: { throttle (-1 to 1), steer (right positive, as on the bike), hop (pressed now) }. sea: { others: hulls to keep off, chop: how rough (0 to 1),
// wake: (x, z) => how high a wake is being crossed here, m }. Returns what happened: [{ kind: 'bump' | 'scrape' | 'hop' | 'land' | 'thrown', hard }].
export const stepMotor = fromAbove(function stepMotor(m, input, dt, sea = {}) {
  const out = []; for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 50); left -= h; step(m, input, h, sea, out); input = { ...input, hop: false }; }
  return out;
});
function step(m, input, dt, sea, out) {
  const K = MOTORS[m.kind], others = sea.others ?? [], piece = pieceAt(m.x, m.z) ?? m.piece, was = m.on;
  m.piece = piece;
  const top = world.surfaceAt(m.x, m.z), wade = K.shallow && !(top !== 'ice' && afloat(m.x, m.z)); m.on = !wade ? 'water' : SLICK.has(top) ? top : 'bank';
  if (K.shallow) {                                      // it lies along what is under it, water or bank, bow to stern
    if (piece) m.wl = piece.y;
    const wl = m.wl ?? m.y, at = v => { const x = m.x + Math.sin(m.heading) * v, z = m.z + Math.cos(m.heading) * v; return afloat(x, z) ? wl : Math.max(wl, world.height(x, z) + 0.08); }, bow = at(K.len * 0.4), stern = at(-K.len * 0.4);
    m.y += (Math.max(at(0), (bow + stern) / 2) - m.y) * Math.min(1, dt * 11); m.slope = Math.atan2(bow - stern, K.len * 0.8);
  } else m.y += ((piece?.y ?? m.y) - m.y) * Math.min(1, dt * (was === m.on ? 6 : 3));
  // The throttle hand is not a switch: the engine comes up and dies down.
  const t = clamp(input.throttle || 0, -1, 1), flying = m.up > 0.02;
  m.throttle += clamp(t - m.throttle, -dt * 3.2, dt * 2.6);
  const go = m.throttle, s = Math.sin(m.heading), c = Math.cos(m.heading);
  let u = m.vx * s + m.vz * c, side = m.vx * c - m.vz * s;            // ahead, and to its left
  if (!flying) {
    const pull = go >= 0 ? K.push * go : K.push * go * K.back * (u > 1 ? 1.6 : 1), slick = m.on === 'ice' ? 0.55 : m.on === 'water' ? 1 : m.on === 'bank' ? 2 : 1.35;
    let drag = K.push / (K.top * K.top) * u * Math.abs(u) * slick;
    drag += 0.3 * K.push * Math.exp(-(((Math.abs(u) - K.hump) / 1.1) ** 2)) * Math.sign(u) * (m.on === 'water' ? 1 : 0.2);     // over its own bow wave, and it planes
    drag += (0.1 + 0.35 * Math.max(0, 1 - Math.abs(go) * 3) * (m.on === 'ice' ? 0.2 : 1)) * u;      // off the throttle it comes down off the plane and settles
    u += (pull - drag) * dt;
    side *= Math.exp(-K.hold * (0.6 + Math.abs(u) / 14) * (m.on === 'ice' ? 0.25 : m.on === 'bank' ? 2.5 : 1) * dt);
  }
  // What turns it: an outboard and a jet push the stern round, so they want throttle; the bayou boat has rudders in its own wind; the lobster boat a wheel and a big keel.
  const way = clamp(Math.abs(u) / (m.kind === 'lobster' ? 3 : 4), 0, 1), power = Math.abs(go);
  const bite = m.kind === 'jetski' ? 0.3 * way + 0.7 * power : m.kind === 'airboat' ? 0.3 + 0.7 * power : m.kind === 'skiff' ? 0.55 * way + 0.45 * power : 0.7 * way + 0.3 * power;
  let want = -clamp(input.steer || 0, -1, 1) * K.turn * bite * (u < -0.3 && m.kind !== 'airboat' ? -1 : 1);
  const most = K.g / Math.max(2, K.shallow ? Math.hypot(u, side) : Math.abs(u)); want = clamp(want, -most, most);
  if (m.kind === 'airboat' && u > 1) want += 0.6 * Math.atan2(side, u) * way;      // the wind of going swings its big tail round behind it: it slides wide and never quite comes round
  if (flying) want *= 2.2;                             // off the water nothing holds it: it comes round quicker
  m.yawRate += (want - m.yawRate) * Math.min(1, dt * (m.kind === 'lobster' ? 1.4 : m.kind === 'jetski' ? 6 : 3.4));
  const heading = m.heading + m.yawRate * dt;
  m.vx = s * u + c * side; m.vz = c * u - s * side;
  // Carried on by a current, set back in by the open sea at the map's edge.
  const flow = piece?.flow && m.on === 'water' ? 0.5 : 0, e = world.HALF - EDGE;
  if (nearEdge(m)) for (const [k, v] of [['x', 'vx'], ['z', 'vz']]) if (Math.abs(m[k]) > e) m[v] -= Math.sign(m[k]) * (Math.abs(m[k]) - e) * 0.5 * dt * (Math.sign(m[k]) === Math.sign(m[v]) ? 1.6 : 1);
  const nx = m.x + (m.vx + (flow ? piece.flow[0] * flow : 0)) * dt, nz = m.z + (m.vz + (flow ? piece.flow[1] * flow : 0)) * dt;
  if (fits(m.kind, nx, nz, heading, m.y, others, m.wl)) { m.x = nx; m.z = nz; m.heading = heading; m.stuck = 0; }
  else {
    const [ox, oz] = clearWay(m.kind, m, others), into = -(m.vx * ox + m.vz * oz), v = Math.hypot(m.vx, m.vz);
    if (into > 0) { m.vx += ox * into * 1.35; m.vz += oz * into * 1.35; }
    m.vx *= 1 - 0.8 * dt; m.vz *= 1 - 0.8 * dt; m.yawRate *= -0.2;
    // Eased off it, a hand's breadth at a time, turned or not: nothing is ever stuck for good.
    m.stuck = (m.stuck || 0) + dt;
    for (const [k, h] of [[0.7, heading], [0.7, m.heading], [1.6, m.heading], [3, m.heading]]) { const x = m.x + ox * k * dt, z = m.z + oz * k * dt; if (fits(m.kind, x, z, h, m.y, others, m.wl) || (m.stuck > 0.4 && floats(K, x, z, m.wl))) { m.x = x; m.z = z; m.heading = h; break; } }
    if (into > 1.2) { out.push({ kind: 'bump', hard: clamp(into / 8, 0.1, 1) }); if (K.hops && into > 8.5 && v > 9) { out.push({ kind: 'thrown', hard: clamp(into / 16, 0.4, 1) }); m.throttle = 0; m.vx *= 0.3; m.vz *= 0.3; } }
    else if (v > 0.5) out.push({ kind: 'scrape', hard: clamp(v / 8, 0.05, 1) });
  }
  // Up off the water: over a wake or the chop at speed, or a jet ski because you asked it to.
  const wake = sea.wake && !flying && m.on === 'water' ? sea.wake(m.x, m.z) : 0, speed = Math.hypot(m.vx, m.vz);
  if (K.hops && !flying && m.on === 'water') {
    if (input.hop && speed > 4) { m.vy = 2.6 + 0.06 * speed; m.up = 0.03; m.air = 0; m.yawFrom = m.heading; out.push({ kind: 'hop', hard: 0.5 }); }
    else if (wake > 0.05 && speed > 8) { m.vy = 1.2 + wake * speed * 0.62; m.up = 0.03; m.air = 0; m.yawFrom = m.heading; out.push({ kind: 'hop', hard: clamp(wake * 3, 0.2, 1) }); }
  } else if (wake > 0.05 && speed > 4 && !flying) m.jolt = Math.max(m.jolt || 0, wake);
  if (flying || m.vy > 0) {
    m.vy -= G * dt; m.up += m.vy * dt; m.air += dt;
    if (m.up <= 0) {
      const hard = clamp(-m.vy / 6, 0, 1), a = Math.sin(m.heading) * m.vx + Math.cos(m.heading) * m.vz, off = speed > 7 && Math.abs(a) < speed * 0.3;   // down across the way it is going: it digs in and you go on without it
      out.push({ kind: off ? 'thrown' : 'land', hard, air: m.air, round: Math.abs(m.heading - (m.yawFrom ?? m.heading)) });
      if (off) { m.vx *= 0.25; m.vz *= 0.25; m.throttle = 0; }
      m.up = 0; m.vy = 0;
    }
  }
  m.u = m.vx * Math.sin(m.heading) + m.vz * Math.cos(m.heading); m.slip = m.vx * Math.cos(m.heading) - m.vz * Math.sin(m.heading);
  // How it sits: bow up as it climbs onto its wave, nearly flat on the plane, over into the turn.
  const climb = Math.exp(-(((m.u - K.hump) / 2.2) ** 2)), plane = clamp((m.u - K.hump) / 4, 0, 1), rough = (sea.chop ?? 0.3) * (0.3 + Math.min(1.4, speed / 9));
  const tilt = m.up > 0.02 ? clamp(m.vy * 0.05, -0.16, 0.2) : (K.hump < 50 ? 0.13 * climb + 0.045 * plane : 0.03 * clamp(m.u / 6, 0, 1)) * (0.3 + 0.7 * Math.max(0, go)) + (m.jolt || 0) * 0.25 + (m.slope || 0);
  m.jolt = (m.jolt || 0) * Math.exp(-3 * dt);
  m.pitch += (tilt - m.pitch) * Math.min(1, dt * 5);
  m.roll += (-m.yawRate / K.turn * K.bank * (0.25 + 0.75 * clamp(speed / 7, 0, 1)) - m.roll) * Math.min(1, dt * 5);
  m.plane = plane; m.rough = rough;
}

// Whether you could step off: hardly moving, and on the water rather than over it.
export const canLeave = m => Math.hypot(m.vx, m.vz) < 2.2 && m.up < 0.02;

// ---- Getting off, and out of the water ----
// The top of a dock, a pier or a quay within reach of (x, z), the water at wy: { x, z, y, yaw (in from the edge) } or null. Looked for in rings, nearest first.
export const upOnto = fromAbove(function upOnto(x, z, wy, reach = 3, high = 2.2) {
  for (let r = 0.4; r <= reach; r += 0.4) for (let a = 0; a < 16; a++) {
    const h = a * Math.PI / 8, s = Math.sin(h), c = Math.cos(h), px = x + s * r, pz = z + c * r, f = world.onFloor(px, pz);
    let y = null;
    if (f) { world.feetAt(null); y = world.height(px, pz); }
    else if (world.surfaceAt(px, pz) !== 'water' && world.surfaceAt(px, pz) !== 'ice' && world.QUAYS.length) { const g = world.height(px, pz); if (g > wy + 0.4) y = g; }
    if (y === null || y < wy + 0.1 || y > wy + high) continue;
    // Half a metre in from the edge, or as far as there are boards.
    for (const k of [0.6, 0.3, 0]) { const qx = px + s * k, qz = pz + c * k; if ((f ? world.onFloor(qx, qz) : world.surfaceAt(qx, qz) !== 'water') && !world.walkBlocked(qx, qz, y, 0.2) && Math.abs(world.height(qx, qz) - y) < 0.3) return { x: qx, z: qz, y: world.height(qx, qz), yaw: h, dock: !!f }; }
  }
  return null;
});
// Where you get off a boat of this kind at m: a dock or a quay beside it, or the bank: { x, z, y, yaw, dock }, or null out on the water.
export const ashore = fromAbove(function ashore(m) {
  const K = MOTORS[m.kind], s = Math.sin(m.heading), c = Math.cos(m.heading), all = [];
  for (const v of [0.4, 0.15, -0.15, -0.4]) { const at = upOnto(m.x + s * v * K.len, m.z + c * v * K.len, m.y, K.beam / 2 + 1.9); if (at) all.push([Math.hypot(at.x - m.x, at.z - m.z), at]); }
  if (all.length) return all.sort((a, b) => a[0] - b[0])[0][1];
  for (const v of [0.45, 0, -0.45]) { const x = m.x + s * v * K.len, z = m.z + c * v * K.len, g = landing(x, z, m.y); if (g && Math.hypot(g.edge[0] - x, g.edge[1] - z) < K.beam / 2 + 2.6 && !g.left) return { x: g.x, z: g.z, y: world.height(g.x, g.z), yaw: g.heading, dock: false }; }
  return null;
});
// Beside a boat in the water, where you go in: clear of its hull, on whichever side is open: { x, z, yaw } or null.
export const overboard = fromAbove(function overboard(m, side = 0) {
  const K = MOTORS[m.kind], s = Math.sin(m.heading), c = Math.cos(m.heading);
  for (const [u, v] of [[side || 1, 0], [side ? -side : -1, 0], [side || 1, -0.3], [side ? -side : -1, -0.3], [0, -1], [0, 1]]) {
    const out = u ? K.beam / 2 + 1.1 : 0, along = u ? v * K.len : v * (K.len / 2 + 1.2), x = m.x + c * u * out + s * along, z = m.z - s * u * out + c * along;
    if (afloat(x, z) && !world.onFloor(x, z)) return { x, z, yaw: m.heading + (u ? u * Math.PI / 2 : v < 0 ? Math.PI : 0) };
  }
  return null;
});

// ---- Decks you walk about on ----
// The lobster boat, 34 ft, in its own metres (u to its left, v ahead, up from the water): what there is to stand on and walk into, as boxes { u, v, w (across), d (along), top }.
// You stand on the highest you can step onto; one more than a step up is in your way.
const L = MOTORS.lobster;
export const SOLE = 0.5, RAIL = 0.96;                  // its deck, and the rail you hop over (or step down over from a dock)
export const LOBSTER = {
  boxes: [
    { u: 0, v: -1.75, w: 2.9, d: 6.5, top: SOLE },                                     // the working deck and the wheelhouse's floor
    { u: 1.55, v: -1.75, w: 0.24, d: 6.7, top: RAIL }, { u: -1.55, v: -1.75, w: 0.24, d: 6.7, top: RAIL }, { u: 0, v: -5, w: 3.2, d: 0.3, top: RAIL },    // rails and transom
    { u: 0, v: 1.65, w: 3.1, d: 0.3, top: 2.5 },                                       // the bulkhead under the windscreen, and the cabin trunk ahead of it
    { u: 0, v: 3, w: 2, d: 2.4, top: 1.35 },
    { u: 0, v: 3.1, w: 2.5, d: 3, top: RAIL },                                         // the foredeck round it
    { u: 1.36, v: 0.75, w: 0.16, d: 1.7, top: 2.5 },                                   // the wheelhouse's closed side; the other is open, where the traps come in
    { u: -0.62, v: 1.2, w: 0.7, d: 0.6, top: 1.5 },                                    // the console
    { u: 1.05, v: -1.5, w: 0.62, d: 1.1, top: 0.98 }, { u: 0.72, v: -4.35, w: 0.9, d: 0.75, top: 1.36 },   // the cooler you sit on, and the traps stacked in the stern
    { u: 1.05, v: -2.9, w: 0.62, d: 0.9, top: 0.98 },
  ],
  helm: { u: -0.62, v: 0.45 },                          // where whoever has the wheel stands
  // Seats: where you sit and which way you face (against the boat's own heading); y is the top of what you sit on.
  seats: [{ u: 1.02, v: -1.5, a: -Math.PI / 2, y: 0.98, n: 'the cooler' }, { u: 1.02, v: -2.9, a: -Math.PI / 2, y: 0.98, n: 'the bait box' }],
  crew: [{ u: 1.0, v: -2.9, a: -Math.PI / 2, sit: 0.48 }, { u: -1.2, v: -3.4, a: Math.PI / 2, lean: true }],     // where the two aboard are
};
// (x, z) in a boat's own metres, and back.
export const into = (b, x, z) => { const dx = x - b.x, dz = z - b.z, s = Math.sin(b.heading), c = Math.cos(b.heading); return [dx * c - dz * s, dx * s + dz * c]; };
export const outOf = (b, u, v) => { const s = Math.sin(b.heading), c = Math.cos(b.heading); return [b.x + u * c + v * s, b.z - u * s + v * c]; };
// The top of the deck there that feet at y can stand on, or null.
export function deckTop(b, x, z, y, reach) {
  const [u, v] = into(b, x, z); if (Math.abs(u) > 2.2 || Math.abs(v) > 6) return null; let top = null;
  for (const q of LOBSTER.boxes) if (Math.abs(u - q.u) <= q.w / 2 && Math.abs(v - q.v) <= q.d / 2 && b.y + q.top <= y + reach && (top === null || b.y + q.top > top)) top = b.y + q.top;
  return top;
}
// What of it is in the way of feet at y with `body` round them: [nx, nz, depth] or null, as world.walkBlocked. From the water its whole side is.
const HULL = { u: 0, v: -0.1, w: L.beam - 0.05, d: L.len - 0.9, top: SOLE };
export function deckHit(b, x, z, y, body, step) {
  const [u, v] = into(b, x, z); if (Math.abs(u) > 2.8 || Math.abs(v) > 6.4) return null; let best = null;
  for (const q of y < b.y + 0.1 ? [HULL] : LOBSTER.boxes) {
    if (b.y + q.top <= y + step) continue;
    const a = q.w / 2 + body - Math.abs(u - q.u), d = q.d / 2 + body - Math.abs(v - q.v);
    if (a <= 0 || d <= 0) continue;
    const k = Math.min(a, d); if (best && k <= best[2]) continue;
    best = a < d ? [Math.sign(u - q.u) || 1, 0, a] : [0, Math.sign(v - q.v) || 1, d];
  }
  if (!best) return null;
  const s = Math.sin(b.heading), c = Math.cos(b.heading); return [best[0] * c + best[1] * s, best[1] * c - best[0] * s, best[2]];
}

// ---- Traps ---- A trap has been down a while when it comes up: what is in it, by the roll of a die. Two shorts go back over the side for every keeper (a guess, and kinder than the real thing).
export const SOAK = 6;                                 // minutes of play before one is worth hauling again
export function haul(roll) { return roll < 0.2 ? { keep: 0, short: 0, say: 'Empty. Bait’s gone, too.' } : roll < 0.45 ? { keep: 0, short: 2, say: 'Two shorts. Back they go.' } : roll < 0.8 ? { keep: 1, short: 1, say: 'One keeper, one short.' } : { keep: 2, short: 0, say: 'Two keepers! That’s dinner.' }; }
