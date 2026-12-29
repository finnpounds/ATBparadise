// Hang gliding with no drawing (Finn, 2026-12-20: "a hang glider kind of option would be really, really cool"): the glider
// as a point with an airspeed, a bank and a sink rate off a polar, ridge lift where the wind blows up a slope, and the
// landing. flying.js draws and runs it; check.mjs flies every launch.
//   Stick forward dives, back pulls up and is slower and floatier; left and right bank it, and the bank turns it.
// Diving and swooping (Finn, 2026-12-23: "You should be able to dive and swoop back up in the flying modes"): speed and height are one
// store of energy. The glider goes along a path (`path`, radians, up positive), gathers speed going down it, and pays for every
// metre climbed in speed; the air's drag takes a share all the while, so a swoop never quite gets back to where the dive began.
// The stick asks for a speed: half forward `fast`, right forward a dive, up to `dive` m/s and `steep` radians down; let go and the speed
// to spare carries it up by itself; right back pulls up harder (`zoom` radians at most). `pull` is the g's it can bend its path with.
export const GLIDER = { slow: 8, trim: 11, fast: 19, sink: 0.95, best: 9.5, k: 0.03, bank: 0.75, clear: 0.9, dive: 34, steep: 0.85, zoom: 0.95, pull: 3 };
// Sink through the air at an airspeed, wings level, m/s: least near 9.5 m/s, 1.0 at trim (about 11 to 1), 3.7 flat out (5 to 1).
// Past `fast` the drag hardly grows until near `dive`, kinder than real air, so that a dive is worth something at the bottom.
export const sinkAt = (v, G = GLIDER) => v <= G.fast ? G.sink + G.k * (v - G.best) ** 2 : v * (sinkAt(G.fast, G) / G.fast + 0.4 * ((v - G.fast) / (G.dive - G.fast)) ** 4);
// The speed you roll or run on at after touching down: the glider's over the ground, along its nose, less what a hard arrival knocks off.
export const rollOn = g => Math.max(0, (g.gx ?? 0) * Math.sin(g.heading) + (g.gz ?? 0) * Math.cos(g.heading) - 1.5 * Math.max(0, -g.vy - 3));
// The paraglider you carry on foot (Finn, 2026-12-21: "jump off something and paraglide ... it could just like pop up and then
// just catch and go"): slower and floatier than the hang glider, 37 km/h hands off at about 9 to 1, 50 with the speed bar
// (2.3 m/s down), 23 on the brakes. `roll` is how quickly it leans, `flare` the m/s of sink the brakes take off low over the ground.
// Numbers are an ordinary beginner's wing's, from general knowledge.
// Finn, 2026-12-27: "a little more up-down control". `quick` and `grip`: how much sooner and harder it noses down or up the further the stick is pushed (hands off it flies
// as it did); `float`: the share more of any rising air it takes with the stick right back. acro.js has the rolls and loops.
export const PARA = { slow: 6.5, trim: 10.2, fast: 14, sink: 1.05, best: 9, k: 0.05, bank: 0.68, clear: 0, roll: 3, flare: 0.85, dive: 28, steep: 1.05, zoom: 1.05, pull: 3.2, quick: 4, grip: 0.5, float: 0.5 };
// Two more wings to carry (Finn, 2026-12-28, of the drawn page they come from: "keep going, your ideas here are all the right ones"), the same rules with other numbers, all guesses. quick: small, faster, leans further and comes round
// sooner, and sinks more. float: big, slow, and stays up. `cloth` is what they are made of, from the middle out; `size` how they are drawn [across, along].
export const WINGS = {
  own: { name: 'Paraglider', spec: PARA, cloth: [0xe4572e, 0xf4efe0, 0xf08a24, 0x1f4e5f, 0xf4efe0], size: [1, 1] },
  quick: { name: 'Small quick wing', price: 24, note: 'Dives, turns hard, lands fast', spec: { ...PARA, slow: 8.2, trim: 12.6, fast: 17.5, sink: 1.45, best: 11.2, bank: 0.92, roll: 4.6, quick: 5.5, dive: 32, flare: 1.05 }, cloth: [0x23282c, 0xe9e24a, 0x23282c, 0xe9e24a, 0x23282c], size: [0.76, 0.82] },
  float: { name: 'Big floaty wing', price: 26, note: 'Slow and high. Stays up all evening', spec: { ...PARA, slow: 5.2, trim: 8.5, fast: 11, sink: 0.76, best: 7.4, bank: 0.54, roll: 2.2, quick: 3, float: 0.7 }, cloth: [0xf3d9a4, 0xc65d3b, 0x7fa7a3, 0xf3d9a4, 0xc65d3b], size: [1.22, 1.12] },
};
export const wingsOf = s => ['own', ...['quick', 'float'].filter(id => s.pantry?.wings?.includes(id))];
export const wingOf = s => wingsOf(s).includes(s.pantry?.wing) ? s.pantry.wing : 'own';
export const WING_STORE = ['quick', 'float'].map(id => ({ key: `wing.${id}`, group: 'In the air', name: WINGS[id].name, note: WINGS[id].note, price: WINGS[id].price, icon: '🪂', give: s => { const p = s.pantry ??= {}; (p.wings ??= []).includes(id) || p.wings.push(id); p.wing = id; }, once: s => wingsOf(s).includes(id) }));
// How fast the air is going up at a place: the wind's push up (or down) the slope under it, fading out by 90 m over the
// ground. A hill facing a 5 m/s wind at 20% gives 1 m/s: enough to hold a slow glider up along it.
// The parachute you jump out of a plane with (planes.js; Finn, 2026-12-29: "jumping out of plane to parachute"): comes down more than along, turns quickly, and pulled back near the ground it
// sets you down softly. Opened as the hang glider is (freefall.js), so it hangs as far under you as that does (clear). Guesses, all of it.
export const CHUTE = { slow: 5.5, trim: 9.5, fast: 14, sink: 2.7, best: 8.5, k: 0.05, bank: 0.85, clear: 0.9, roll: 3.4, flare: 2.2, dive: 20, steep: 0.95, zoom: 0.4, pull: 3, quick: 2, grip: 0.3 };
export function ridgeLift(wind, x, z, y, height) {
  const h = height(x, z), agl = y - h;
  if (agl > 90 || (!wind[0] && !wind[1])) return 0;
  const up = wind[0] * (height(x + 8, z) - height(x - 8, z)) / 16 + wind[1] * (height(x, z + 8) - height(x, z - 8)) / 16;
  return Math.max(-2, Math.min(3, up)) * Math.max(0, 1 - agl / 90);
}
export const createGlide = (x, z, y, heading, wing = GLIDER) => ({ x, z, y, heading, wing, v: wing.trim, bank: 0, vy: -1, t: 0, dist: 0, from: [x, z], top: y, landed: false });
// A step of flight. input: { pitch: -1 (bar out, slow) to 1 (bar in, fast), roll: -1 to 1 (right positive), steep: the most it noses down, if not the wing's own }; wind [x, z] m/s;
// height(x, z) the ground; half the map's half-width (the glider is turned back at its edge). Sets g.landed on touching down.
// air(x, z, y): more lift from elsewhere (thermals), m/s, or none.
export function stepGlide(g, dt, input, wind, height, half = Infinity, air = null) {
  if (g.landed) return g;
  const G = g.wing ?? GLIDER, p = Math.max(-1, Math.min(1, input.pitch || 0)), r = Math.max(-1, Math.min(1, input.roll || 0));
  g.bank += (r * (G.bank + (g.lean ?? 0)) - g.bank) * Math.min(1, dt * (G.roll ?? 2.5));
  // The slope it glides down holding this speed (a sine). In a real dive or a swoop, well off level and going well, most of that drag is let off.
  const c01 = x => Math.max(0, Math.min(1, x)), swooping = c01((Math.abs(g.path ?? 0) - 0.25) / 0.3) * c01((g.v - G.trim) / (G.fast - G.trim));
  const drag = sinkAt(g.v, G) / Math.max(0.5, Math.cos(g.bank)) ** 1.5 / g.v * (1 - 0.75 * swooping);
  if (g.path === undefined) { g.path = -Math.asin(Math.min(0.9, drag)); g.air = g.vy - g.v * Math.sin(g.path); }   // the kick it set off with dies away in `air`
  // The speed asked for, and the path that brings it there: down to gain it, up to spend it.
  const want = p < 0 ? G.trim + (G.trim - G.slow) * p : p < 0.5 ? G.trim + (G.fast - G.trim) * p * 2 : G.fast + (G.dive - G.fast) * (p * 2 - 1);
  const aim = Math.asin(Math.max(-0.95, Math.min(0.95, -drag - (0.4 - 0.35 * Math.min(0, p) + (G.grip ?? 0) * Math.abs(p)) * (want - g.v) / 9.81)));
  const was = g.path, most = G.pull * 9.81 / g.v * dt;
  g.path += Math.max(-most * 0.7, Math.min(most, (Math.max(-(input.steep ?? G.steep), Math.min(G.zoom, aim)) - g.path) * Math.min(1, dt * (3 + (G.quick ?? 0) * Math.abs(p)))));
  g.v = Math.max(G.slow * 0.8, g.v - 9.81 * (Math.sin(g.path) + drag) * dt);
  // The harder it pulls up the harder a bank turns it: a banked swoop carves round.
  g.heading -= (9.81 * Math.max(-2, Math.min(2, Math.tan(g.bank))) / g.v + Math.max(0, g.path - was) / dt * Math.sin(g.bank)) * dt;
  const edge = Math.max(Math.abs(g.x), Math.abs(g.z)) - (half - 60);
  if (edge > 0) {                                       // out by the edge of the map: eased round toward the middle
    const home = Math.atan2(-g.x, -g.z), off = Math.atan2(Math.sin(home - g.heading), Math.cos(home - g.heading));
    g.heading += Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.5, edge / 30));
  }
  return carry(g, dt, [Math.sin(g.heading) * Math.cos(g.path), Math.sin(g.path), Math.cos(g.heading) * Math.cos(g.path)], p, wind, height, half, air);
}
// Moves it a step along `way` (a unit vector) at its speed, with the wind and whatever lift there is, and lands it if that is the ground. p: the stick, as above.
export function carry(g, dt, way, p, wind, height, half = Infinity, air = null) {
  const G = g.wing ?? GLIDER;
  const ridge = ridgeLift(wind, g.x, g.z, g.y, height), warm = air ? air(g.x, g.z, g.y) : 0;
  const flare = G.flare && p < 0 && g.y - height(g.x, g.z) < 3.5 ? -p * G.flare : 0;   // speed traded for a soft touch
  const rising = Math.max(0, ridge + warm) * (G.float ?? 0) * Math.max(0, -p);
  const lift = ridge + warm + rising + flare;
  g.lift = ridge; g.warm = warm;
  g.air += (lift - g.air) * Math.min(1, dt * 2);
  g.vy = g.v * way[1] + g.air;
  const vx = g.v * way[0] + wind[0], vz = g.v * way[2] + wind[1];
  g.x = Math.max(-half + 5, Math.min(half - 5, g.x + vx * dt)); g.z = Math.max(-half + 5, Math.min(half - 5, g.z + vz * dt));
  g.y += g.vy * dt;
  g.t += dt; g.dist += Math.hypot(vx, vz) * dt; g.ground = Math.hypot(vx, vz); g.gx = vx; g.gz = vz;
  const floor = height(g.x, g.z) + G.clear;
  if (g.y <= floor) { g.y = floor; g.landed = true; }
  return g;
}

// When the vario sings, both wings: for air that is really lifting you, not for a swoop, whose height is only your own speed spent (Finn, 2026-12-24: "looping in
// like a crash kind of way": a swoop beeped one note 8 times a second). b: { wait, on }, kept by the caller. How fast the air has you climbing, m/s, when a note is due, else 0.
export function varioDue(b, g, dt) {
  const G = g.wing ?? GLIDER, climb = (g.air ?? 0) - sinkAt(g.v, G) / Math.cos(g.bank) ** 1.5;
  b.on = climb > (b.on ? 0.1 : 0.35);                   // once it has begun, a flutter in the lift doesn't stop and start it
  b.wait = Math.max(0, (b.wait ?? 0) - dt);
  if (!b.on || b.wait > 0) return 0;
  b.wait = Math.max(0.55, 1.1 - 0.15 * climb);
  return climb;
}

// Whether the paraglider would fly from here, tried by flying it: from (x, z) with your feet at y, facing `heading` or up to 30
// degrees either side of it, hands off, with the kick it leaves with (`up`, m/s) and your speed. { heading, t }: the best of those
// ways and how long it stays up, s, tried for no more than FLIES + 2 s. FLIES or more is worth opening it for: a slope falling
// away ahead, an edge, or a gentler slope with the wind in your face (it covers less ground a second, and the hill lifts it).
export const FLIES = 5;
// The speed it opens at: yours, or, slower than that, what the wing takes up as it surges forward and catches.
export const opens = (v, spec = PARA) => Math.max(spec.best, Math.min(spec.dive, v));
export function tryPara(x, z, y, heading, wind, height, { up = 0, spec = PARA, v = spec.trim, half = Infinity } = {}) {
  let best = { heading, t: 0 };
  for (const off of [0, 0.25, -0.25, 0.5, -0.5]) {
    const g = Object.assign(createGlide(x, z, y, heading + off, spec), { v: opens(v, spec), vy: up });
    while (!g.landed && g.t < FLIES + 2) stepGlide(g, 0.2, {}, wind, height, half);
    if (g.t > best.t + 0.5) best = { heading: heading + off, t: g.t };
    if (best.t >= FLIES + 1.5) break;
  }
  return best;
}
// The kick it leaves the ground with: the wing coming up overhead and catching, more with the wind in your face.
export const paraKick = (wind, heading) => 2.4 + 0.45 * Math.max(0, Math.min(6, -(wind[0] * Math.sin(heading) + wind[1] * Math.cos(heading))));

// The helicopter, flown by you (Finn, 2026-12-21: "make it so you can just like fly the helicopter in very basic terms"): an
// arcade machine, not rotor maths. The stick forward or back asks for a speed along the nose (up to `fast` forward, `back`
// backwards), left and right turn it on the spot or in the air, climb and descend (R2 and L2, Space and Shift) set how fast
// it goes up or down; let go of everything and it slows to a hover where it is. It noses down and banks as it goes (`pitch`,
// `bank`, for looks). It sits on its skids on the ground and slides to a stop there; it never crashes. `ceiling` is how high
// over the ground it will go. Trees are flown through, as the glider's are.
// It dives and swoops too (Finn, 2026-12-23), only when asked with both: coming down with the stick forward it noses over and gathers speed
// past `fast`, up to `dive`; climbing with the stick back at speed, that speed is spent on height. Either control alone is as it was.
export const HELI = { fast: 45, back: 8, accel: 0.7, turn: 1.1, climb: 7, sink: 6, ceiling: 400, dive: 62, plunge: 24, swoop: 0.8 };
export const createHeli = (x, z, y, heading) => ({ x, z, y, heading, v: 0, vy: 0, yawRate: 0, pitch: 0, bank: 0, onGround: true, t: 0, dist: 0, top: y });
// input: { pitch: -1 back to 1 forward, roll: -1 to 1 (right positive), up: -1 down to 1 up, calm: no diving (flyHome) }.
export function stepHeli(h, dt, input, height, half = Infinity) {
  const H = HELI, c = v => Math.max(-1, Math.min(1, v || 0)), p = c(input.pitch), r = c(input.roll), up = c(input.up);
  const parked = h.onGround && up <= 0;                 // sat on its skids: it turns on the spot but goes nowhere
  const agl = h.y - height(h.x, h.z);
  // How much of a dive it is in (it rounds out by itself near the ground), and of a swoop: none until it is going well.
  const plunge = parked || input.calm ? 0 : Math.max(0, p) * Math.max(0, -up) * Math.max(0, Math.min(1, h.v / 25)) * Math.max(0, Math.min(1, (agl - 12) / 50));
  const swoop = parked || input.calm ? 0 : Math.max(0, -p) * Math.max(0, up) * Math.max(0, Math.min(1, (h.v - 8) / 14));
  if (swoop > 0) h.v -= 9.81 * 1.25 * Math.sin(H.swoop) * swoop * dt;     // a quarter more than the height costs, to the air
  else {
    const want = parked ? 0 : p >= 0 ? (H.fast + (H.dive - H.fast) * plunge) * p : H.back * p;
    h.v += (want - h.v) * Math.min(1, dt * (parked ? 3 : H.accel));
  }
  h.yawRate += (r * H.turn * (parked ? 0.5 : 1) - h.yawRate) * Math.min(1, dt * 3);
  h.heading -= h.yawRate * dt;
  const edge = Math.max(Math.abs(h.x), Math.abs(h.z)) - (half - 60);
  if (edge > 0) {                                       // out by the edge of the map: eased round toward the middle
    const home = Math.atan2(-h.x, -h.z), off = Math.atan2(Math.sin(home - h.heading), Math.cos(home - h.heading));
    h.heading += Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.5, edge / 30));
  }
  h.vy += ((up > 0 ? H.climb * up : H.sink * up) * (1 - swoop) - (H.plunge - H.sink) * plunge + h.v * Math.sin(H.swoop) * swoop - h.vy) * Math.min(1, dt * 2);
  const along = h.v * (1 - (1 - Math.cos(H.swoop)) * swoop), vx = Math.sin(h.heading) * along, vz = Math.cos(h.heading) * along;
  h.x = Math.max(-half + 5, Math.min(half - 5, h.x + vx * dt)); h.z = Math.max(-half + 5, Math.min(half - 5, h.z + vz * dt));
  const floor = height(h.x, h.z);
  h.y = Math.min(h.y + h.vy * dt, input.calm ? Infinity : floor + H.ceiling);     // flying itself home it goes over whatever stands in the way: The Big Ring's north face is 700 m
  if (h.y <= floor) { h.y = floor; h.vy = Math.max(0, h.vy); h.onGround = true; }
  else if (h.y > floor + 0.05) h.onGround = false;
  h.pitch += (-0.22 * Math.min(1, h.v / H.fast) - 0.4 * plunge + 0.75 * swoop - h.pitch) * Math.min(1, dt * 2);
  h.bank += (h.onGround ? 0 : Math.max(-0.4, Math.min(0.4, h.yawRate * h.v * 0.012)) - h.bank) * Math.min(1, dt * 3);
  h.t += dt; h.dist += Math.abs(h.v) * dt; h.top = Math.max(h.top, h.y);
  return h;
}

// Flying itself home, nobody aboard (Finn, 2026-12-22: "there should be an option where it flies back to the helipad"): up over the land
// ahead, round to the pad, slower as it nears, and down onto it. pad: { x, z, y, heading }. True once it is sat there.
export function flyHome(h, dt, pad, height, half = Infinity) {
  const dx = pad.x - h.x, dz = pad.z - h.z, d = Math.hypot(dx, dz), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  if (d < 6) {                                          // over it: eased onto the spot, nose round, and down
    const k = Math.min(1, dt * 1.2), off = turn(pad.heading - h.heading);
    h.x += dx * k; h.z += dz * k;
    stepHeli(h, dt, { roll: -off * 1.5, up: d < 1.5 && Math.abs(off) < 0.3 ? -Math.max(0.25, Math.min(1, (h.y - pad.y) / 12)) : 0 }, height, half);
    if (h.y > pad.y + 0.05 && !h.onGround) return false;
    Object.assign(h, { x: pad.x, z: pad.z, y: pad.y, heading: pad.heading, pitch: 0, bank: 0, v: 0 });
    return true;
  }
  let top = Math.max(height(h.x, h.z), pad.y);
  for (let s = 20; s <= Math.min(d, 260); s += 20) top = Math.max(top, height(h.x + dx / d * s, h.z + dz / d * s));
  const off = turn(Math.atan2(dx, dz) - h.heading), low = top + 35 - h.y;   // low: how far under a safe height it is
  stepHeli(h, dt, { roll: -off * 1.5, calm: true, up: low / 8, pitch: low > 20 || Math.abs(off) > 0.5 ? 0 : d / 130 }, height, half);
  return false;
}

// Thermals (Finn, 2026-12-20: "a few thermals where you can catch an updraft of air to have some slightly more dynamic
// weather"): columns of warm air rising off sunny, open ground, each with a cumulus on top. A core of 2 to 4.5 m/s
// inside its radius (60-100 m), a ring of gentle sink just outside it (the air coming back down), weak near the ground
// and gone at its top: the cloud base, 70-160 m over where the glider set off (and at least 150-300 m over the ground).
// Each lives 3 to 6 minutes, building and dying away, and drifts with the wind; a new one is born near the glider when
// one dies, and one starts a short way ahead of the launch. Circle tight in the core and you climb: at trim, banked 26
// degrees round a 3 m/s thermal, about 1.2 m/s up. The sun makes them: none before about 9:00 or after 18:00, weak
// under grey cloud or fog, none in the rain (`thermalSun`).
export const THERMALS = { n: 6, near: 1300, life: [180, 360], rise: 35, fade: 45, strength: [2, 4.5], r: [60, 100], top: [150, 300], base: [70, 160] };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SKY_SUN = { clear: 1, fair: 1, high: 0.8, grey: 0.3, fog: 0.2, rain: 0, broken: 0.8, mackerel: 0.7, towers: 1.25 };
// How strong the sun makes thermals now, 0 to 1: hour of the day (12.5 with day and night off), the weather's sky.
export const thermalSun = (hour, sky = 'fair') => smooth(8.5, 11.5, hour) * (1 - smooth(16, 18.5, hour)) * (SKY_SUN[sky] ?? 1);
// How readily ground of a kind sets one off: bare rock and sand bake, towns and fields are good, woods poor, water none.
const KICK = { rock: 1, slickrock: 1, beach: 0.9, sand: 0.9, wetsand: 0.3, road: 0.85, gravel: 0.8, sparse: 0.8, grass: 0.6, dirt: 0.5, marsh: 0.2, mud: 0.2, ice: 0.1, water: 0 };
// The thermals round a glider. ground(x, z): { height, surface, woods } there; r: a random source (check.mjs seeds one).
export function createThermals(ground, half, r = Math.random) {
  const T = THERMALS, list = [], between = ([a, b]) => a + (b - a) * r();
  let cloud = 0;                                          // the cloud base: where they top out
  function birth(x, z, sun, age = 0, ahead = null) {
    for (let tries = 0; tries < 40; tries++) {
      const a = r() * Math.PI * 2, d = ahead != null ? 150 + r() * 350 : 200 + r() * (T.near - 200);
      const at = ahead != null ? ahead + (r() - 0.5) * 1.2 : a;
      const tx = x + Math.sin(at) * d, tz = z + Math.cos(at) * d;
      if (Math.max(Math.abs(tx), Math.abs(tz)) > half - 80) continue;
      const g = ground(tx, tz), kick = (KICK[g.surface] ?? 0.5) * (g.woods ? 0.4 : 1);
      if (r() > kick) continue;
      const th = { x: tx, z: tz, age, life: between(T.life), s: between(T.strength) * (0.6 + 0.4 * kick) * sun, r: between(T.r), base: g.height, top: Math.max(g.height + between(T.top), cloud + between(T.base)) };
      list.push(th); return th;
    }
    return null;
  }
  // How strong a thermal is now, 0 to 1, as it builds and dies away.
  const grown = t => Math.min(1, t.age / T.rise, Math.max(0, (t.life - t.age) / T.fade));
  return {
    list,
    // Start round a glider at (x, z, height y) heading `heading`: one a short way ahead, the rest anywhere near, part grown.
    start(x, z, heading, sun, y = 0) {
      list.length = 0; cloud = y;
      if (sun <= 0.05) return;
      const first = birth(x, z, sun, T.rise, heading); if (first) first.s = Math.max(first.s, 1.8 * sun);
      while (list.length < T.n) if (!birth(x, z, sun, r() * 200)) break;
    },
    // Age and drift them; replace the dead and those left far behind, near (x, z).
    step(dt, wind, x, z, sun) {
      for (let i = list.length - 1; i >= 0; i--) {
        const t = list[i];
        t.age += dt; t.x += wind[0] * 0.9 * dt; t.z += wind[1] * 0.9 * dt;
        if (t.age >= t.life || Math.hypot(t.x - x, t.z - z) > T.near * 1.5 || Math.max(Math.abs(t.x), Math.abs(t.z)) > half - 30) list.splice(i, 1);
      }
      if (sun > 0.05) while (list.length < T.n) if (!birth(x, z, sun)) break;
    },
    // How fast the air goes up at a point, m/s (the sink ring is negative).
    lift(x, z, y) {
      let w = 0;
      for (const t of list) {
        const q = ((x - t.x) ** 2 + (z - t.z) ** 2) / t.r ** 2;
        if (q > 9) continue;
        const up = smooth(t.base, t.base + 40, y) * (1 - smooth(t.top - 40, t.top, y));
        w += t.s * grown(t) * up * Math.exp(-q) * (1 - q);
      }
      return w;
    },
    grown,
  };
}
