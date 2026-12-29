// How the planes fly (Finn, 2026-12-29: "with seaplanes like porco rosso ... add seaplanes and airplanes and runways and jumping out of plane to parachute"; docs/planes.md).
// No rendering: planes.js runs it, planeMesh.js draws it, check.mjs flies it. An arcade aeroplane, kind on purpose: let go of everything and it flies itself level; ease
// the power off over water, a runway, grass or sand and it settles there by itself. It never crashes: treetops and hillsides put it back up in the air with a brush.
// Which way things turn is the helicopter's (flight.js): heading 0 is +z, and right is heading going down. Every number here is a guess until Finn has flown it.
export const PLANE = {
  slow: 19, cruise: 34, fast: 52, dive: 78,      // m/s: power off, let go, full power, and the most it does downhill
  off: 19.5, pulled: 16.5,                       // m/s it lifts off at by itself, and with the stick back
  bank: 1.08, roll: 3.6, turn: 1.55, spin: 1.05, // rad the stick asks for, how quickly it gets there (1/s), how much harder than a real one it comes round, rad/s at most
  up: 0.62, down: 0.85, pitch: 2.5,              // rad the nose goes to, and how quickly
  ceiling: 460, clear: 1.1,
  loop: { v: 27, room: 34, rate: 1.5 }, barrel: { room: 9, t: 1.25 },
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), go = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

// y is where its floats and wheels touch. on: 'water', 'land' or null in the air. path: how steeply it is going, up positive. nose, bank: how it is drawn.
export const createPlane = (x, z, y, heading, on = 'land') => ({ x, y, z, heading, on, v: 0, path: 0, bank: 0, nose: 0, yawRate: 0, power: 0, stunt: null, over: 0, t: 0, air: 0, dist: 0, top: y, events: [] });
export const aloft = (x, z, y, heading, v = PLANE.cruise) => ({ ...createPlane(x, z, y, heading, null), v, power: 0.5 });

// input: { pitch: -1 back to 1 forward, roll: -1 to 1 (right positive), power: -1 off (and brakes) to 1 full, stunt: pressed this frame }.
// over(x, z, y): what is under it there: { y, kind: 'water' | 'land' | 'rough' }; rough (woods, houses, steep ground) is flown over, never landed on.
// wind(x, z, y): what the air does to it, or null: { x, y, z } m/s, and `rough`, 0 to 1. half: half the map's width.
// Says what happened in p.events: 'off', 'down', 'splash', 'skip', 'brush', 'bump', 'loop', 'barrel', 'slow'.
export function stepPlane(p, dt, input, over, { half = Infinity, wind = null } = {}) {
  const c = v => clamp(v || 0, -1, 1), stick = { pitch: c(input.pitch), roll: c(input.roll), power: c(input.power) };
  p.events.length = 0; p.t += dt;
  p.power = go(p.power, p.on ? Math.max(0, stick.power) : 0.5 + stick.power * 0.5, 3, dt);        // what the engine is heard doing, 0 to 1
  if (p.on) surface(p, dt, stick, over); else flying(p, dt, stick, input.stunt, over, wind);
  const edge = Math.max(Math.abs(p.x), Math.abs(p.z)) - (half - 90);
  if (edge > 0) {                                      // out by the edge of the map: eased round toward the middle
    const off = wrap(Math.atan2(-p.x, -p.z) - p.heading);
    p.heading += Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.4, edge / 28));
    if (!p.on && !p.stunt) p.bank = go(p.bank, -Math.sign(off) * Math.min(0.9, Math.abs(off)), 2, dt);
    p.x = clamp(p.x, -half + 6, half - 6); p.z = clamp(p.z, -half + 6, half - 6);
  }
  p.heading = wrap(p.heading);
  p.top = Math.max(p.top, p.y);
  return p;
}

function flying(p, dt, { pitch, roll, power }, asked, over, wind) {
  const P = PLANE, under = over(p.x, p.z, p.y), agl = p.y - under.y;
  p.air += dt;
  // Speed: the engine pulls towards what the power asks for, and hills in the air are ridden like hills on the ground.
  const want = power >= 0 ? P.cruise + (P.fast - P.cruise) * power : P.cruise + (P.cruise - P.slow) * power;
  p.v += (clamp((want - p.v) * 0.5, -5, 6) - 9.81 * 0.8 * Math.sin(p.path)) * dt;
  p.v = clamp(p.v, 11, P.dive);

  if (asked && !p.stunt) {
    if (Math.abs(roll) > 0.35 && agl > P.barrel.room) p.stunt = { kind: 'barrel', dir: Math.sign(roll), u: 0, path: p.path };
    else if (Math.abs(roll) <= 0.35 && agl > P.loop.room * 0.4) { if (p.v < P.loop.v) p.events.push('slow'); else p.stunt = { kind: 'loop', u: 0, path: p.path }; }
  }
  const q = p.stunt;
  if (q?.kind === 'loop') {
    const turn = P.loop.rate * dt * (0.75 + 0.25 * Math.cos(q.u));          // tighter at the bottom, floating over the top
    q.u += turn; p.path += turn; p.v = Math.max(p.v, 15); p.bank = go(p.bank, 0, 4, dt); p.yawRate = go(p.yawRate, 0, 4, dt);
    if (q.u >= Math.PI * 2) { p.path -= Math.PI * 2; p.stunt = null; p.events.push('loop'); }
  } else {
    let aim = pitch > 0 ? -P.down * pitch : -P.up * pitch;
    if (power < 0) aim += 0.16 * power * (1 - Math.max(0, -pitch));          // power off: it comes down by itself
    if (q) aim = q.path * 0.5 + 0.28 * Math.cos(q.u * Math.PI);              // a barrel: up a little and over
    aim = Math.min(aim, clamp((p.v - 15.5) / 9, -0.25, 1) * P.up);            // too slow to climb: the nose comes down instead of a stall
    // Ground coming up ahead lifts the nose, unless that is somewhere to land and you are coming in to it.
    const far = p.v * 1.5, s = Math.sin(p.heading), k = Math.cos(p.heading), next = over(p.x + s * far, p.z + k * far, p.y);
    if (!(next.kind !== 'rough' && under.kind !== 'rough' && next.y - under.y < far * 0.16)) aim = Math.max(aim, Math.min(P.up, Math.atan2(next.y + 5 - p.y, far)));
    // The last of the way down rounds out by itself, so whatever you do with the stick it touches gently.
    const sink = 0.45 + Math.min(1.15 * Math.max(0, agl), Math.sqrt(30 * Math.max(0, agl)));
    aim = Math.max(aim, -Math.asin(Math.min(1, sink / p.v)));
    const rate = clamp((aim - p.path) * P.pitch, -1.1, 1.5);
    p.path += (sink < 6 && aim > p.path ? Math.max(rate, (aim - p.path) * 6) : rate) * dt;
    if (q) { q.u += dt / P.barrel.t; if (q.u >= 1) { p.stunt = null; p.events.push('barrel'); } }
    p.bank = go(p.bank, clamp(roll, -1, 1) * P.bank * (q ? 0.3 : 1), P.roll, dt);
    const round = clamp(P.turn * 9.81 * Math.tan(p.bank) / Math.max(20, p.v), -P.spin, P.spin);
    p.yawRate = go(p.yawRate, round, 6, dt); p.heading -= p.yawRate * dt;
  }
  p.over = q && p.stunt ? (q.kind === 'barrel' ? q.dir * Math.PI * 2 * (q.u * q.u * (3 - 2 * q.u)) : 0) : 0;
  const air = wind?.(p.x, p.z, p.y);
  let vx = Math.sin(p.heading) * Math.cos(p.path) * p.v, vy = Math.sin(p.path) * p.v, vz = Math.cos(p.heading) * Math.cos(p.path) * p.v;
  if (air) { vx += air.x || 0; vy += air.y || 0; vz += air.z || 0; if (air.rough) { p.bank += air.rough * 1.5 * Math.sin(p.t * 5.1) * Math.sin(p.t * 1.7) * dt; p.path += air.rough * 0.7 * Math.sin(p.t * 6.3 + 1) * dt; } }
  p.x += vx * dt; p.y += vy * dt; p.z += vz * dt; p.dist += p.v * dt;
  const g = over(p.x, p.z, p.y);
  if (p.y > g.y + PLANE.ceiling && p.path > 0 && !p.stunt) p.path = go(p.path, 0, 4, dt);
  p.nose = p.path + (p.stunt?.kind === 'loop' ? 0 : 0.13 * clamp((30 - p.v) / 12, -0.3, 1));
  if (p.y > g.y) return;
  p.y = g.y;
  if (g.kind === 'rough' || p.stunt?.kind === 'loop' || rise(p, over) > 0.3) {                    // treetops, a roof, a hillside: up again
    const d = 8, up = Math.atan2(over(p.x + Math.sin(p.heading) * d, p.z + Math.cos(p.heading) * d, p.y + 30).y - g.y, d);
    p.stunt = null; p.path = clamp(Math.max(0.2, up + 0.15), 0.2, 1.3); p.v = Math.max(19, p.v * 0.94);
    if (!(p.t - (p.brushed ?? -9) < 0.7)) p.events.push('brush');
    p.brushed = p.t;
    return;
  }
  p.on = g.kind; p.stunt = null; p.over = 0; p.sank = -vy;
  p.events.push(p.on === 'water' ? 'splash' : 'down');
  p.v *= Math.cos(p.path); p.path = 0;
}
// How steeply the ground climbs along the way it points.
const rise = (p, over, d = 3) => Math.atan2(over(p.x + Math.sin(p.heading) * d, p.z + Math.cos(p.heading) * d, p.y + 2).y - over(p.x - Math.sin(p.heading) * d, p.z - Math.cos(p.heading) * d, p.y + 2).y, 2 * d);

// On its floats or its wheels: a boat with a big engine, then a fast one up on the step, then a plane.
function surface(p, dt, { pitch, roll, power }, over) {
  const P = PLANE, wet = p.on === 'water', slope = wet ? 0 : rise(p, over);
  p.air = 0;
  let a = 0;
  const drag = wet ? (p.v < 8 ? 0.17 * p.v : 1.36 - Math.min(0.5, (p.v - 8) * 0.08) + 0.0022 * p.v * p.v) : 0.3 + 0.0016 * p.v * p.v;       // water holds it until it is up on the step
  if (power > 0) a = 4.3 * power - drag;
  else a = -(drag + (wet ? 1.1 : 1.3) * Math.min(1, p.v / 2) + (p.v > 0 ? 3 * -power * Math.min(1, p.v / 2) : 0));
  a -= 9.81 * 0.6 * Math.sin(slope) * (power > 0 || p.v > 1 ? 1 : 0);
  if (p.v <= 0.6 && power < -0.2) p.v = go(p.v, -2.2, 1.5, dt);                                      // backing off a bank
  else if (p.v < 0) p.v = Math.min(0, p.v + (3 + 4 * Math.max(0, power)) * dt);
  else p.v = Math.max(0, p.v + a * dt);
  const quick = Math.abs(p.v), turn = roll * Math.min(1, quick / 2.5 + 0.35 * Math.max(0, power)) * (quick < 8 ? 0.95 : 0.95 - 0.6 * Math.min(1, (quick - 8) / 12));
  p.yawRate = go(p.yawRate, turn, wet ? 2.2 : 4, dt); p.heading -= p.yawRate * dt * (p.v < 0 ? -1 : 1);
  const nx = p.x + Math.sin(p.heading) * p.v * dt, nz = p.z + Math.cos(p.heading) * p.v * dt, ahead = 3.2 * (p.v < 0 ? -1 : 1);
  const g = over(nx, nz, p.y + 1), nose = over(nx + Math.sin(p.heading) * ahead, nz + Math.cos(p.heading) * ahead, p.y + 1);
  p.dist += quick * dt;
  if (quick > 0 && nose.kind === 'rough' && nose.y - p.y > -1.5 && over(p.x + Math.sin(p.heading) * ahead, p.z + Math.cos(p.heading) * ahead, p.y + 1).kind !== 'rough' || g.kind === 'rough' && over(p.x, p.z, p.y + 1).kind !== 'rough') {
    if (quick > 1.5) p.events.push('bump');                                                          // a tree or a wall: it stops, nose to it
    p.v = 0;
  } else {
    p.x = nx; p.z = nz;
    const drop = p.y - g.y;
    if (drop > 1.2 && quick > 6) { p.on = null; p.v = Math.max(p.v, 15); p.path = 0; p.events.push('off'); return; }      // off the end of something
    p.y = g.kind === 'water' ? g.y : go(p.y, g.y, 14, dt); if (g.kind !== 'rough') p.on = g.kind;
  }
  const step = wet ? Math.exp(-(((p.v - 6.5) / 4) ** 2)) * 0.15 * Math.max(0.2, power) : 0;             // nose up as it climbs over its own bow wave
  p.nose = go(p.nose, slope + step + 0.05 * clamp(-pitch, -0.3, 1) * Math.min(1, p.v / 12), 5, dt);
  p.bank = go(p.bank, wet ? -p.yawRate * p.v * 0.012 : 0, 4, dt);
  if (p.v > (pitch < -0.3 ? P.pulled : P.off) && (power > 0.05 || pitch < -0.3)) { p.on = null; p.path = 0.06; p.events.push('off'); }
}

// How it goes home, or away, with nobody aboard: up, round to it, and gone once it is far enough off (planes.js has it back on its mooring). True then.
export function flyAway(p, dt, to, over, { half = Infinity, far = 650, from = p } = {}) {
  const off = wrap(Math.atan2(to.x - p.x, to.z - p.z) - p.heading), agl = p.y - over(p.x, p.z, p.y).y;
  stepPlane(p, dt, { roll: clamp(-off * 1.6, -0.8, 0.8), pitch: agl < 70 ? -0.55 : 0, power: 0.6 }, over, { half });
  return Math.hypot(p.x - from.x, p.z - from.z) > far || Math.hypot(p.x - to.x, p.z - to.z) < 60 && agl > 40;
}
