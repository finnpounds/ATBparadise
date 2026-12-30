// How everything you fly with an engine flies, but the helicopter (docs/planes.md). No rendering: planes.js runs it, planeMesh.js draws it, check.mjs flies it.
// Finn, 2026-12-29: "with seaplanes like porco rosso ... add seaplanes and airplanes and runways and jumping out of plane to parachute"; then "a hybrid of a glider and a vtol aircraft where you
// can switch from flying (on the slow side of flying) and helicopter style controls. but still fly around and do little barrel rolls and stuff"; "if possible one with basic thrust vectoring, so you
// can do fun f-22 style maneuvers"; "really fun aircraft handling". One set of rules for all of them, and a line of numbers each in CRAFT.
//   Hovering (those with `hover`): the stick asks for a speed along the nose and turns it, `power` climbs and comes down, let go and it stops where it is; `side` slides it sideways.
//   On the wing: the stick to a side banks and turns, back climbs, forward dives, let go and it levels itself; `power` is faster and slower. It never crashes: however hard the stick is held down
//   it skims what is under it (`SKIM`). One that lands at a run settles by itself, power off, on water, a runway, grass or sand.
//   Free (held): nothing helps. The stick is how fast it rolls and pitches, `side` how fast it swings its nose, so rolls and loops are flown and not played. Let go and it finds level.
//   What it points at and where it is going are two things: the wing drags the one round to the other (`grip`, times a second). With `vector` the grip lets go as the nose comes away from the
//   path while the engine goes on pushing along the nose: that is the cobra, the flat spin and the turn on the spot, with no code of their own.
// Metres, seconds, radians. Nose +z, right is -x, a bank to the right is positive, right is heading going down: the helicopter's way (flight.js). Every number is a guess, not felt by Finn yet.
const G = 9.81, c1 = x => Math.max(-1, Math.min(1, x || 0)), c01 = x => Math.max(0, Math.min(1, x)), ease = (k, dt) => 1 - Math.exp(-k * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const mul = ([a, b, c, d], [e, f, g, h]) => [d * e + a * h + b * g - c * f, d * f - a * g + b * h + c * e, d * g + a * f - b * e + c * h, d * h - a * e - b * f - c * g];
const turned = ([x, y, z, w], [a, b, c]) => { const p = 2 * (y * c - z * b), q = 2 * (z * a - x * c), r = 2 * (x * b - y * a); return [a + w * p + y * r - z * q, b + w * q + z * p - x * r, c + w * r + x * q - y * p]; };
const about = (x, y, z) => { const a = Math.hypot(x, y, z); if (a < 1e-9) return [0, 0, 0, 1]; const s = Math.sin(a / 2) / a; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
// Whatever flies, brought round on the spot by `by` rad, way on and all.
export function yaw(p, by) { const c = Math.cos(by), s = Math.sin(by); p.heading = wrap(p.heading + by); if (p.q) p.q = mul(about(0, by, 0), p.q); if (p.vx !== undefined) [p.vx, p.vz] = [p.vx * c + p.vz * s, p.vz * c - p.vx * s]; }
export const poseOf = (heading, nose, bank) => mul(mul(about(0, heading, 0), about(-nose, 0, 0)), about(0, 0, bank));
const go = (a, b, rate, dt) => a + (b - a) * ease(rate, dt);

// slow, cruise, fast: what it flies at with the brake on, hands off, and flat out. dive: the most it ever does. hold: the speed the wing carries it at. push: how hard the engine pulls, 1/s.
// bank, tight: how far it leans in a turn, and how much quicker than a real one it comes round. nose: how steeply it climbs and dives.
// roll, pitch, yaw: rad/s with the stick free. barrel: how much it pulls in a free roll, which is what makes the roll a barrel. grip, vector: above.
// hover: { top, climb, sink, turn, pull, slide } or none, and then it runs to take off (off: m/s it lifts off at by itself, pulled: with the stick back). water: whether it floats.
export const CRAFT = {
  sea: { name: 'The Mudguard', slow: 19, cruise: 34, fast: 52, dive: 78, hold: 17, push: 0.5, bank: 1.08, tight: 1.55, nose: 0.72, roll: 2.5, pitch: 1.35, yaw: 0.5, barrel: 0.8, grip: 3.2, vector: 0, quick: 4, off: 19.5, pulled: 16.5, water: true },
  land: { name: 'The Tailwind', slow: 18, cruise: 33, fast: 52, dive: 78, hold: 16, push: 0.5, bank: 1.1, tight: 1.6, nose: 0.75, roll: 2.8, pitch: 1.5, yaw: 0.6, barrel: 0.85, grip: 3.3, vector: 0, quick: 4.4, off: 18.5, pulled: 15.5, water: false },
  quill: { name: 'The Quill', slow: 13, cruise: 21, fast: 33, dive: 46, hold: 10, push: 0.7, bank: 1.05, tight: 1.5, nose: 0.85, roll: 3.0, pitch: 2.4, yaw: 2.0, barrel: 1.0, grip: 3.4, vector: 0.95, quick: 5,
    hover: { top: 13, climb: 7, sink: 5.5, turn: 1.7, pull: 9, slide: 7 }, tilt: 1.1, water: false },
  brevet: { name: 'The Brevet', slow: 18, cruise: 34, fast: 58, dive: 74, hold: 15, push: 0.55, bank: 1.1, tight: 1.45, nose: 0.85, roll: 2.6, pitch: 2.1, yaw: 1.8, barrel: 0.8, grip: 2.9, vector: 0.95, quick: 3.8,
    hover: { top: 16, climb: 8, sink: 6, turn: 1.2, pull: 8, slide: 6 }, tilt: 1.5, water: false },
  dropper: { name: 'The Dropper', slow: 14, cruise: 26, fast: 42, dive: 58, hold: 12, push: 0.6, bank: 1.05, tight: 1.45, nose: 0.8, roll: 2.4, pitch: 2.0, yaw: 1.7, barrel: 0.85, grip: 3.1, vector: 0.9, quick: 4,
    hover: { top: 13, climb: 7, sink: 5.5, turn: 1.3, pull: 8, slide: 6 }, tilt: 1.4, water: true },
  whip: { name: 'The Whip', slow: 14, cruise: 38, fast: 70, dive: 88, hold: 14, push: 0.8, bank: 1.2, tight: 1.7, nose: 1.0, roll: 3.8, pitch: 2.7, yaw: 2.2, barrel: 0.9, grip: 3.2, vector: 1, quick: 6,
    hover: { top: 15, climb: 9, sink: 7, turn: 1.6, pull: 11, slide: 8 }, tilt: 0.8, water: false },
  adjuster: { name: 'The Barrel Adjuster', slow: 12, cruise: 32, fast: 60, dive: 80, hold: 13, push: 0.85, bank: 1.2, tight: 1.8, nose: 1.0, roll: 4.6, pitch: 3.2, yaw: 2.8, barrel: 0.9, grip: 3.0, vector: 1, quick: 7,
    hover: { top: 15, climb: 9, sink: 7, turn: 1.6, pull: 11, slide: 8 }, tilt: 0.8, water: false },
  // The drone platform: hovering is all it does. The stick goes that way whatever way you face, the other stick turns you, and a free stick flips it.
  flatpedal: { name: 'The Flat Pedal', drone: true, dive: 24, quick: 7, roll: 7, pitch: 7, hover: { top: 17, climb: 8, sink: 7, turn: 2.6, pull: 15, slide: 17 }, water: false },
};
const SKIM = 2.2;                                       // m of air it keeps under it on the wing
export const CEILING = 600;

// y is where its wheels, floats or skids touch. on: 'water', 'land' or null in the air. mode: 'hover' or 'wing'; tilt: how far its engines have gone over from the one (0) to the other (1).
// q: how it is turned, which is all that draws it; heading, nose, bank and path are read off it. slip: rad between where it points and where it goes. power: what the engine is heard doing, 0 to 1.
export const createPlane = (x, z, y, heading, on = 'land', kind = 'sea') => ({ kind, x, y, z, vx: 0, vy: 0, vz: 0, q: poseOf(heading, 0, 0), spin: [0, 0, 0], heading, on, mode: CRAFT[kind].hover ? 'hover' : 'wing', tilt: CRAFT[kind].hover ? 0 : 1,
  v: 0, path: 0, nose: 0, bank: 0, yawRate: 0, power: 0, free: 0, slip: 0, turns: [0, 0], flip: null, saved: 0, t: 0, air: 0, dist: 0, top: y, events: [] });
export const aloft = (x, z, y, heading, kind = 'sea', v = CRAFT[kind].cruise ?? 0) => ({ ...createPlane(x, z, y, heading, null, kind), mode: CRAFT[kind].drone ? 'hover' : 'wing', tilt: 1, v, vx: Math.sin(heading) * v, vz: Math.cos(heading) * v, power: 0.5 });
// From hovering to the wing and back again: asked for this frame (input.swap). On the ground it waits till it is up.
const swap = p => { if (p.on || !CRAFT[p.kind].hover || CRAFT[p.kind].drone) return; p.mode = p.mode === 'hover' ? 'wing' : 'hover'; p.events.push(p.mode); };

// input: { pitch: -1 back to 1 forward, roll: -1 to 1 (right positive), power: -1 to 1, side: -1 to 1 (right positive), free: held, swap: pressed this frame, turn: the other stick, for the drone,
// view: the way the camera looks, for the drone }.
// over(x, z, y): what is under it there: { y, kind: 'water' | 'land' | 'rough', low }; rough (woods, houses, steep ground) is flown over on the wing; hovering, trees are flown through, down to `low`.
// wind(x, z, y): what the air does to it, or null: { x, y, z } m/s, and `rough`, 0 to 1. half: half the map's width.
// Says what happened in p.events: 'off', 'down', 'splash', 'skip', 'brush', 'bump', 'hover', 'wing', and the tricks: 'loop', 'under', 'barrel', 'cobra', 'spin', 'flip'.
export function stepPlane(p, dt, input, over, { half = Infinity, wind = null } = {}) {
  const C = CRAFT[p.kind], stick = { pitch: c1(input.pitch), roll: c1(input.roll), power: c1(input.power), side: c1(input.side), turn: c1(input.turn), free: !!input.free, view: input.view };
  p.events.length = 0; p.t += dt;
  if (input.swap) swap(p);
  p.tilt = Math.max(0, Math.min(1, p.tilt + (p.mode === 'wing' ? dt : -dt) / (C.tilt ?? 1)));
  p.power = go(p.power, p.on ? Math.max(0, stick.power) : 0.5 + stick.power * 0.5, 3, dt);
  if (p.on && !C.hover) {
    surface(p, dt, stick, over);
    p.q = poseOf(p.heading, p.nose, p.bank); p.spin = [0, 0, 0]; p.free = p.slip = 0; p.turns = [0, 0];
    p.vx = Math.sin(p.heading) * p.v * Math.cos(p.path); p.vy = p.v * Math.sin(p.path); p.vz = Math.cos(p.heading) * p.v * Math.cos(p.path);
    const edge = Math.max(Math.abs(p.x), Math.abs(p.z)) - (half - 90);
    if (edge > 0) { const off = wrap(Math.atan2(-p.x, -p.z) - p.heading); p.heading = wrap(p.heading + Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.4, edge / 28))); }
  } else inAir(p, dt, C, stick, over, half, wind);
  p.top = Math.max(p.top, p.y);
  return p;
}

function inAir(p, dt, C, { pitch, roll, power, side, turn: other, free: asked, view }, over, half, wind) {
  const H = C.hover, wing = p.mode === 'wing', G0 = over(p.x, p.z, p.y), floorAt = g => wing ? g.y : g.low ?? g.y;
  let F = turned(p.q, [0, 0, 1]), v = [p.vx, p.vy, p.vz], V = len(v), turn = 0, want, rates = null;      // want: the pose helped toward. rates: the turning left to you.
  if (!p.on) p.air += dt;
  if (!wing) {
    const agl = p.y - floorAt(G0), h = C.drone ? p.heading : Math.abs(F[1]) > 0.8 && V > 4 ? Math.atan2(v[0], v[2]) : Math.atan2(F[0], F[2]), sat = p.on && power <= 0.05;
    turn = (C.drone ? other : roll) * H.turn * (sat ? 0.4 : 1);
    const look = C.drone ? view ?? h : h, sx = Math.sin(look), cz = Math.cos(look);
    const ahead = sat ? 0 : pitch * H.top * (pitch < 0 && !C.drone ? 0.6 : 1), across = sat ? 0 : (C.drone ? roll : side) * H.slide;
    // Asked for along the nose and across it. What is left of the old way is let go gradually, so a quick turn slides round.
    const k = sat ? 5 : C.drone ? 2.2 : 1.5, most = H.pull * (sat ? 2 : 1) * (0.55 + 0.45 * c01(V / 20));
    let ax = (sx * ahead - cz * across - v[0]) * k, az = (cz * ahead + sx * across - v[2]) * k; const a = Math.hypot(ax, az); if (a > most) { ax *= most / a; az *= most / a; }
    v[0] += ax * dt; v[2] += az * dt; v[1] += Math.max(-14, Math.min(14, ((power > 0 ? H.climb : Math.min(H.sink, 1.1 + 0.8 * Math.max(0, agl))) * power - v[1]) * 2.6)) * dt;
    const on = ax * Math.sin(h) + az * Math.cos(h), off = -ax * Math.cos(h) + az * Math.sin(h), lean = C.drone ? 0.055 : 0.045, cap = (x, m) => Math.max(-m, Math.min(m, x));
    want = [h, sat ? 0 : cap(-on * lean - (C.drone ? 0 : 0.006 * ahead), 0.55), sat ? 0 : cap(off * lean + (C.drone ? 0 : roll * 0.12), 0.55)];
    if (C.drone && asked && !p.flip && !p.flipped && !p.on && agl > 3 && Math.hypot(roll, pitch) > 0.5) { const n = Math.hypot(roll, pitch); p.flip = { x: roll / n, y: pitch / n, a: 0 }; p.flipped = true; }
    if (!asked) p.flipped = false;                      // over it goes, once for each press
    if (p.flip) { p.flip.a += dt * C.roll; rates = [p.flip.y * C.roll, 0, p.flip.x * C.roll]; v[1] += 5 * dt; if (p.flip.a > Math.PI * 1.75) { p.flip = null; p.events.push('flip'); } }
    p.free = p.flip ? 1 : 0; p.slip = 0; p.saved = 0;
  } else {
    let d = V > 1 ? v.map(q => q / V) : F;
    const slip = Math.acos(c1(dot(d, F)));
    // How soon it would be into something, going on as it is: what is under it soon, and a little ahead.
    const gap = t => { const x = p.x + v[0] * t, z = p.z + v[2] * t; return p.y + v[1] * t - over(x, z, p.y).y; };
    const soon = gap(0.35), near = Math.min(gap(0.6), gap(1.1), gap(1.7)) - SKIM;
    // Coming in to land: power off, over somewhere it can. It eases down by itself and rounds out over the last of it.
    const landing = !H && power < -0.15 && !asked && G0.kind !== 'rough' && (C.water || G0.kind !== 'water') && over(p.x + v[0] * 1.5, p.z + v[2] * 1.5, p.y).kind !== 'rough';
    const rising = asked && pitch < -0.4 && F[1] > -0.15 && Math.abs(p.bank) < 1.2 && soon > 0.5;      // pulling up out of it already: left to it
    p.saved = !landing && !rising && near < 0 && (soon < SKIM || v[1] < -4) ? 0.4 : Math.max(0, p.saved - dt);
    const free = asked && !p.saved;
    const speed = power >= 0 ? C.cruise + (C.fast - C.cruise) * power : C.cruise + (C.cruise - C.slow) * power;
    if (free) {
      const over = Math.abs(roll) * (1 - Math.abs(pitch)), slow = C.vector + (1 - C.vector) * Math.max(0.6, Math.min(1.1, V / C.cruise));   // a roll with nothing else asked of it is pulled into a barrel; slow, a wing comes round slowly
      rates = [pitch * C.pitch * slow - over * C.barrel, -side * C.yaw, roll * C.roll];
    } else {
      const h = slip > 0.9 && V > 4 || Math.abs(F[1]) > 0.94 ? Math.atan2(d[0], d[2]) : Math.atan2(F[0], F[2]), slow = c01((V - C.hold * 0.8) / (C.hold * 0.6));
      let nose = -pitch * C.nose * (pitch < 0 ? 0.35 + 0.65 * slow : 1);
      if (landing) {
        const agl = Math.max(0, p.y - G0.y), sink = 0.45 + Math.min(1.15 * agl, Math.sqrt(30 * agl));
        nose = Math.max(nose + 0.28 * power * (1 - Math.max(0, -pitch)), -Math.asin(Math.min(1, sink / Math.max(V, 1)))) + (agl < 3 ? 0.03 : 0);
      } else if (near < 14) nose = Math.max(nose, Math.max(-C.nose, Math.min(C.nose, -near / 14 * 0.7 + 0.02)));     // whatever is asked, not into the ground
      const b = p.bank * (roll * p.bank > 0 ? 1 : 0.55);
      turn = G * Math.tan(Math.max(-1.25, Math.min(1.25, b))) / Math.max(V, C.hold) * C.tight * c01(Math.cos(p.bank) + 0.2) + side * 0.35;
      want = [h, nose, roll * C.bank];
    }
    p.free = free ? 1 : 0; p.slip = slip;
    const loose = C.vector * (free ? 1 : 0.35), carried = c01(V / C.hold) ** 2, least = free ? 0.6 : 0.25;
    const to = ease(C.grip * (least + (1 - least) * carried) / (1 + loose * 9 * Math.max(0, slip - 0.12) ** 1.5), dt), e = [0, 1, 2].map(i => d[i] + (F[i] - d[i]) * to), n = len(e) || 1;
    d = e.map(q => q / n); v = d.map(q => q * V);
    // The engine along the nose; the air against the way it goes, more of it the more it goes side on.
    const T = (speed - V) * C.push, wide = Math.sin(Math.min(Math.PI / 2, slip)) ** 2, pull = Math.max(T, C.vector * free * (4 + 13 * Math.max(0, power)) * c01(slip * 2) * c01((C.fast - V) / 15 + 0.2));
    for (let i = 0; i < 3; i++) v[i] += ((pull > 0 ? F[i] * pull : d[i] * T) - v[i] * wide * (0.25 + 0.3 * C.vector + 0.012 * V)) * dt;
    // Its weight: along the way it goes always, across it only what the wing (or, slow, the rotors) can't carry.
    const lifted = Math.max(carried * Math.cos(Math.min(1.4, slip)), free ? H ? 0.45 : 0.3 : 0.97), gd = -G * d[1];
    for (let i = 0; i < 3; i++) v[i] += (d[i] * gd * (free ? 0.65 : 0.85) + ((i === 1 ? -G : 0) - d[i] * gd) * (1 - lifted)) * dt;
    V = len(v); if (V > C.dive) v = v.map(q => q * C.dive / V);
  }
  // Helped, it is turned toward the pose wanted as fast as it can roll and pitch; free, at the rate asked. Either way the rate itself is eased, so nothing jerks.
  if (!rates) {
    const back = [-p.q[0], -p.q[1], -p.q[2], p.q[3]]; let e = mul(poseOf(...want), back); if (e[3] < 0) e = e.map(q => -q);
    const a = 2 * Math.acos(Math.min(1, e[3])), k = a / (Math.sin(a / 2) || 1) * C.quick * 0.6, r = turned(back, [e[0] * k, e[1] * k - turn, e[2] * k]), cap = (x, m) => Math.max(-m, Math.min(m, x));
    rates = [cap(r[0], C.pitch * 1.05), cap(r[1], 2.6), cap(r[2], C.roll * 1.05)];
  }
  const air = wind?.(p.x, p.z, p.y);
  if (air?.rough) { rates[2] += air.rough * 1.5 * Math.sin(p.t * 5.1) * Math.sin(p.t * 1.7); rates[0] += air.rough * 0.7 * Math.sin(p.t * 6.3 + 1); }
  const k = ease(C.quick * (p.free ? 1.6 : 1.8), dt); p.spin = p.spin.map((w, i) => w + (rates[i] - w) * k);
  p.q = mul(p.q, about(p.spin[0] * dt, p.spin[1] * dt, p.spin[2] * dt)); const n = Math.hypot(...p.q); p.q = p.q.map(q => q / n);
  const edge = Math.max(Math.abs(p.x), Math.abs(p.z)) - (half - 90);
  if (edge > 0 && !p.on) {                               // out by the edge of the map: brought round toward the middle, way and nose together
    const off = wrap(Math.atan2(-p.x, -p.z) - Math.atan2(v[0], v[2])), t = about(0, Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.8, edge / 25)), 0);
    v = turned(t, v); p.q = mul(t, p.q);
  }
  const x0 = p.x, z0 = p.z, cap = x => Math.max(-half + 6, Math.min(half - 6, x));
  p.x = cap(p.x + (v[0] + (air?.x || 0)) * dt); p.z = cap(p.z + (v[2] + (air?.z || 0)) * dt); p.y += (v[1] + (air?.y || 0)) * dt;
  const g = over(p.x, p.z, p.y), floor = floorAt(g);
  if (p.y > floor + CEILING && v[1] > 0) v[1] = go(v[1], 0, 3, dt);
  if (p.y <= floor) {
    const wet = g.kind === 'water', was = p.on;
    p.y = floor;
    if (!wing) {
      if (wet && !C.water) { p.y = floor; v[1] = Math.max(1.5, v[1]); }                                        // it won't sit on water: held off it
      else { if (!was) { p.sank = -v[1]; p.events.push(wet ? 'splash' : p.sank > 5 ? 'bump' : 'down'); } p.on = wet ? 'water' : 'land'; v[1] = Math.max(0, v[1]); p.flip = null; }
    } else if (!H && g.kind !== 'rough' && (C.water || !wet) && !p.free && power < 0 && v[1] > -6 && Math.abs(p.bank) < 0.6 && rise({ ...p, y: floor }, over) < 0.3) {
      p.on = g.kind; p.sank = -v[1]; p.events.push(wet ? 'splash' : 'down'); v[1] = 0; p.v = len(v); p.path = 0;
    } else {                                              // touched it on the wing: up again off it, some speed gone, never a crash
      const at = (x, z) => over(x, z, p.y + 30).y, w = [(at(p.x - 3, p.z) - at(p.x + 3, p.z)) / 6, 1, (at(p.x, p.z - 3) - at(p.x, p.z + 3)) / 6], m = Math.max(1, Math.hypot(w[0], w[2]) / 1.5), N = [w[0] / m, 1, w[2] / m], l = len(N), u = N.map(q => q / l), into = Math.min(0, dot(v, u));
      v = v.map((q, i) => (q - u[i] * into) * (1 - Math.min(0.35, -into * 0.02)) + u[i] * (1.5 + Math.min(4, -into * 0.35)));
      p.saved = 0.6; if (!(p.t - (p.brushed ?? -9) < 0.7)) p.events.push(g.kind === 'rough' ? 'brush' : 'skip'); p.brushed = p.t;
    }
  } else if (p.y > floor + 0.08 && p.on) { p.on = null; p.air = 0; p.events.push('off'); }
  [p.vx, p.vy, p.vz] = v; p.v = len(v); p.dist += Math.hypot(p.x - x0, p.z - z0);
  F = turned(p.q, [0, 0, 1]); const U = turned(p.q, [0, 1, 0]), R = turned(p.q, [-1, 0, 0]);
  p.nose = Math.asin(c1(F[1])); p.bank = Math.atan2(-R[1], U[1]); p.path = p.v > 0.5 ? Math.asin(c1(p.vy / p.v)) : 0; p.yawRate = turn;
  if (C.drone) p.heading = wrap(p.heading - turn * dt); else if (Math.hypot(F[0], F[2]) > 0.25) p.heading = Math.atan2(F[0], F[2]);
  tricks(p, dt);
}
// What you did with the stick free, counted by how far it has gone round and how far its nose got from its path.
function tricks(p, dt) {
  const T = p.turns, all = Math.PI * 1.9;
  if (p.mode !== 'wing' || p.on) { T[0] = T[1] = 0; p.wild = 0; return; }
  if (p.free) { T[0] += p.spin[2] * dt; T[1] -= p.spin[0] * dt; } else { T[0] = go(T[0], 0, 3, dt); T[1] = go(T[1], 0, 3, dt); }
  if (Math.abs(T[1]) > all) { p.events.push(T[1] > 0 ? 'loop' : 'under'); T[0] = T[1] = 0; }
  else if (Math.abs(T[0]) > all) { p.events.push('barrel'); T[0] = T[1] = 0; }
  if (p.free && p.slip > 1.25 && p.v > 4) p.wild = Math.max(p.wild ?? 0, Math.abs(p.spin[1]) > 1 ? 2 : 1);
  else if (p.wild && p.slip < 0.35) { p.events.push(p.wild > 1 ? 'spin' : 'cobra'); p.wild = 0; }
}
// How steeply the ground climbs along the way it points.
const rise = (p, over, d = 3) => Math.atan2(over(p.x + Math.sin(p.heading) * d, p.z + Math.cos(p.heading) * d, p.y + 2).y - over(p.x - Math.sin(p.heading) * d, p.z - Math.cos(p.heading) * d, p.y + 2).y, 2 * d);

// On its floats or its wheels: a boat with a big engine, then a fast one up on the step, then a plane.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function surface(p, dt, { pitch, roll, power }, over) {
  const P = CRAFT[p.kind], wet = p.on === 'water', slope = wet ? 0 : rise(p, over);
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
    if (drop > 1.2 && quick > 6) { p.on = null; p.air = 0; p.v = Math.max(p.v, 15); p.path = 0; p.events.push('off'); return; }      // off the end of something
    p.y = g.kind === 'water' ? g.y : go(p.y, g.y, 14, dt); if (g.kind !== 'rough') p.on = g.kind;
  }
  const step = wet ? Math.exp(-(((p.v - 6.5) / 4) ** 2)) * 0.15 * Math.max(0.2, power) : 0;             // nose up as it climbs over its own bow wave
  p.nose = go(p.nose, slope + step + 0.05 * clamp(-pitch, -0.3, 1) * Math.min(1, p.v / 12), 5, dt);
  p.bank = go(p.bank, wet ? -p.yawRate * p.v * 0.012 : 0, 4, dt);
  if (p.v > (pitch < -0.3 ? P.pulled : P.off) && (power > 0.05 || pitch < -0.3)) { p.on = null; p.air = 0; p.path = 0.06; p.events.push('off'); }
}

// How it goes home, or away, with nobody aboard: up, round to it, and gone once it is far enough off (planes.js has it back on its mooring). True then.
export function flyAway(p, dt, to, over, { half = Infinity, far = 650, from = p } = {}) {
  const off = wrap(Math.atan2(to.x - p.x, to.z - p.z) - p.heading), agl = p.y - over(p.x, p.z, p.y).y, C = CRAFT[p.kind], up = agl < 70, round = Math.max(-0.8, Math.min(0.8, -off * 1.6));
  if (C.drone) stepPlane(p, dt, { turn: round, pitch: up ? 0.3 : 0.9, view: p.heading, power: up ? 0.8 : 0 }, over, { half });
  else stepPlane(p, dt, { roll: round, pitch: p.mode === 'wing' && up ? -0.55 : 0, power: 0.6, swap: p.mode === 'hover' && agl > 12 }, over, { half });
  return Math.hypot(p.x - from.x, p.z - from.z) > far || Math.hypot(p.x - to.x, p.z - to.z) < 60 && agl > 40;
}
// The drone taking somebody up a hill by itself (planes.js): up over whatever is in between, along, and down on `to`: { x, z }. True once it is down there.
export function carry(p, dt, to, over, { half = Infinity } = {}) {
  const dx = to.x - p.x, dz = to.z - p.z, d = Math.hypot(dx, dz), way = d > 0.5 ? Math.atan2(dx, dz) : p.heading, g = over(p.x, p.z, p.y);
  let high = g.y, soon = g.y; for (let t = 5; t <= 60 && t < d + 5; t += 5) { const y = over(p.x + dx / d * t, p.z + dz / d * t).y; high = Math.max(high, y); if (t <= 20) soon = Math.max(soon, y); }
  const there = d < 2.5, along = there ? 0.05 * d : Math.min(1, d / 26) * c01((p.y - soon - 3) / 5);
  stepPlane(p, dt, { turn: d > 9 && !p.on ? Math.max(-1, Math.min(1, -wrap(way - p.heading) * 1.6)) : 0, pitch: along, view: way, power: there ? -0.7 : Math.max(-0.8, Math.min(1, (high + (d < 40 ? 6 : 11) - p.y) / 4)) }, over, { half });
  return there && !!p.on;
}
