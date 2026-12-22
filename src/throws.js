// Things thrown or shot on foot: a golf disc and a slingshot stone or BB (a stone with a BB gun's g). Plain maths, no rendering, so
// check.mjs can throw them. A throw is { x, y, z, vx, vy, vz, kind, t, done } in world metres; step()
// moves it and says when it stops: 'ground', 'tree' (dropped out of a tree), 'water' or 'gone'.
const G = 9.81, CALM = [0, 0];
export const STONE = { speed: 44, min: 16, drag: 0.0011 };

// ---- A golf disc. It flies on its four flight numbers, as printed on it (gear.js: speed / glide / turn / fade).
// The disc carries a bank angle, hyzer positive: a disc banked hyzer leans its lift to the side and curves
// that way (left for a right-hander's backhand, right for a forehand). The flight numbers move the bank:
//   speed: how fast the disc wants to go (`rated`). Thrown faster than that it turns; as it slows it fades.
//   glide: how much lift it makes at a given airspeed.
//   turn:  (negative) while the disc is above about 0.94 of its speed, it rolls towards anhyzer (turns right, RHBH).
//   fade:  once it slows below about 0.8 of its speed, or starts coming down (air from below tips the nose up),
//          it rolls back towards hyzer and hooks out at the end.
// Air drag slows a disc by about a third over its flight, so a full throw goes fast and straight, turns if the
// disc is understable, and finishes with its fade: an S for a Leopard, a hook for a Destroyer, a little
// finish left for an Aviar. Speeds are airspeed, so a headwind makes any disc turn more and a tailwind makes it fade sooner.
// The numbers in AIR were fitted (2026-12-18) so the flat full-power throw of each disc in gear.js has the shape
// of its flight chart for an amateur arm; check.mjs checks the shapes.
export const flight = g => (g?.flight ?? '2 / 3 / 0 / 1').split('/').map(Number);
export const rated = S => 14 + 1.1 * S;                     // m/s a disc of speed S wants
export const armFor = S => 24.5 + 0.25 * S;                  // m/s at full power: a little more with a wider rim
export const AIR = {
  turn: 0.4, turnAt: 0.94,                 // roll rate per point of turn, per unit of speed over turnAt of rated
  fade: 3, fade0: 1.7, fadeAt: 0.815,      // roll rate per point of fade (and for a fade of 0), per unit of speed under fadeAt
  sink: 3.3,                               // ... and per radian it is coming down at
  lean: 1,                                 // radians: neither rolls the disc further over than this
  drag: 0.008, rim: 0.03,                  // drag per m/s of airspeed, a little less per point of speed (a wider rim)
  lift: 0.012, glide: 0.132, cap: 1.1,     // lift per (m/s)², more per point of glide, at most cap times its weight
};
const STOCK_DISC = { flight: '2 / 3 / 0 / 1' };              // the stock putter (an Aviar)

// A throw leaving (x, y, z) towards yaw (0 is +z, as the bike's heading) and pitch (up, radians), at
// power 0..1. A disc's speed goes with the square root of the power, so the distance grows about evenly with it.
// g is the disc or slingshot (gear.js); without one it is the stock putter or forked stick. For a disc, o may
// give bank (release angle, hyzer positive, radians), hand (1 backhand, -1 forehand) and wind ([x, z] m/s).
export function launch(kind, x, y, z, yaw, pitch, power, g, o = {}) {
  const speed = kind === 'disc' ? armFor(flight(g)[0]) * Math.sqrt(power)
    : g?.type === 'bow' ? g.muzzle * power                     // an arrow: as fast as the bow is drawn
    : g?.muzzle ? g.muzzle * power ** 0.4                    // a BB gun: a pump gun's speed with the pumps (3 of 10 make about 60%)
    : (STONE.min + (STONE.speed - STONE.min) * power) * (g?.speed ?? 1);
  const c = Math.cos(pitch);
  return { kind, x, y, z, vx: Math.sin(yaw) * c * speed, vy: Math.sin(pitch) * speed, vz: Math.cos(yaw) * c * speed, t: 0, done: null, hitTree: false,
    g: kind === 'disc' ? g ?? STOCK_DISC : g, bank: o.bank ?? 0, hand: o.hand ?? 1, wind: o.wind ?? [0, 0], slide: false };
}

// Where a disc leaves the hand, thrown towards yaw by someone stood at (x, z): [x, z, height over their feet]. A right-hander's
// backhand comes across the chest and leaves on the left, a forehand from out on the right and lower (Finn, 2026-12-21: "it should come
// from the different hands. So the trajectory path should be a bit different"); a putt goes from in front of you. The arm does not
// reach through a trunk: against one, the disc leaves from as far out as there is room.
export const DISC_R = 0.12, OUT = 0.45, FRONT = 0.35;       // m: a disc's own room; how far to the side and in front of you it leaves
export function release(x, z, yaw, hand, putt, world) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), out = putt ? 0 : OUT * hand, up = putt || hand > 0 ? 1.25 : 1.1;
  const at = k => [x + (fx * FRONT + fz * out) * k, z + (fz * FRONT - fx * out) * k, up];
  let k = 0;
  while (k < 1 && !world.blocked(...at(k + 0.125).slice(0, 2), up, undefined, DISC_R)) k += 0.125;
  return at(k);
}

// One step. A stone just falls; a disc flies as above, and when it comes down shallow and quick it skids along
// the ground (further on rock and paths than on grass) before it stops.
export function step(p, dt, world) {
  if (p.done) return p.done;
  if (p.kind === 'disc' && p.slide) return skid(p, dt, world);
  const v = Math.hypot(p.vx, p.vy, p.vz);
  if (p.kind === 'disc') {
    const [S, Gl, T, F] = flight(p.g), ax = p.vx - p.wind[0], az = p.vz - p.wind[1];
    const h = Math.hypot(ax, az) || 1e-6, air = Math.hypot(ax, p.vy, az), s = h / rated(S);
    const turn = Math.max(0, -T) * AIR.turn * Math.max(0, s - AIR.turnAt);   // high speed: towards anhyzer
    const aoa = Math.max(0, Math.atan2(-p.vy, h));                                          // coming down on a flat disc
    const fade = (F * AIR.fade + AIR.fade0) * (Math.max(0, AIR.fadeAt - s) + AIR.sink * aoa);   // slowing or sinking: towards hyzer
    // Each rolls the disc less the further it already leans that way, so a fade hooks rather than flips.
    const roll = fade - turn, lean = Math.max(0, 1 - Math.max(0, Math.sign(roll) * p.bank) / AIR.lean);
    p.roll = roll * lean;
    p.bank = Math.max(-1.3, Math.min(1.3, p.bank + p.roll * dt));
    const drag = AIR.drag * (1 - AIR.rim * S), lift = Math.min(AIR.lift * (1 + AIR.glide * Gl) * h * h, G * AIR.cap);
    // To the left of the way it flies, seen from behind: (vz, -vx). A banked disc that is sinking also slips
    // sideways down its own slope, so even a slow one hooks out once it has faded over.
    const side = Math.max(lift, Math.min(G * 0.6, -p.vy * 1.5)) * Math.sin(p.bank) * p.hand;
    p.vx += (-drag * air * ax + side * az / h) * dt;
    p.vz += (-drag * air * az - side * ax / h) * dt;
    p.vy += (lift * Math.cos(p.bank) - G - drag * air * p.vy) * dt;
  } else {
    const [wx, wz] = p.g?.blown ? p.wind : CALM;             // bullets and arrows go far enough for the wind to move them
    const drag = (p.g?.drag ?? STONE.drag) * v;
    p.vx -= drag * (p.vx - wx) * dt;
    p.vz -= drag * (p.vz - wz) * dt;
    p.vy -= (G + drag * p.vy) * dt;
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.z += p.vz * dt;
  p.t += dt;
  const ground = world.height(p.x, p.z);
  // A tree trunk or a building in the way knocks it down where it is.
  // (A disc has only its own width: it used to be given a bike's 0.55 m either side, and hit trees it had cleared.)
  if (!p.hitTree && p.y - ground < 6 && world.blocked(p.x, p.z, p.y - ground, undefined, p.kind === 'disc' ? DISC_R : undefined)) {
    p.hitTree = true;
    p.vx *= -0.15;
    p.vz *= -0.15;
    p.vy = Math.min(p.vy, 0);
  }
  if (Math.max(Math.abs(p.x), Math.abs(p.z)) > world.HALF - 2 || p.t > (p.last ?? 12)) return p.done = 'gone';
  if (p.y <= ground) {
    p.y = ground;
    const surf = world.surfaceAt(p.x, p.z), h = Math.hypot(p.vx, p.vz);
    if (surf === 'water') return p.done = 'water';
    if (p.hitTree) return p.done = 'tree';
    // Shallow and quick: it skids on. Steep or slow: it stops where it lands.
    if (p.kind === 'disc' && h > 3 && -p.vy < h * 0.6) { p.slide = true; p.vy = 0; p.vx *= 0.5; p.vz *= 0.5; p.landed = [p.x, p.z]; return null; }
    return p.done = 'ground';
  }
  return null;
}

// A disc skidding along the ground: friction by surface, stopped by a trunk, wet when it reaches water.
const GRIP = { grass: 0.9, sparse: 0.8, marsh: 1.4, dirt: 0.6, gravel: 0.6, paved: 0.4, rock: 0.35, sand: 1.6, wetsand: 0.9 };
function skid(p, dt, world) {
  const surf = world.surfaceAt(p.x, p.z), h = Math.hypot(p.vx, p.vz) || 1e-6, slow = (GRIP[surf] ?? 0.8) * 1.4 * G * dt;
  if (surf === 'water') return p.done = 'water';
  if (h <= slow) { p.vx = p.vz = 0; return p.done = 'ground'; }
  p.vx -= p.vx / h * slow;
  p.vz -= p.vz / h * slow;
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  p.y = world.height(p.x, p.z);
  p.t += dt;
  if (world.blocked(p.x, p.z, 0, undefined, DISC_R)) { p.x -= p.vx * dt; p.z -= p.vz * dt; return p.done = 'ground'; }
  if (Math.max(Math.abs(p.x), Math.abs(p.z)) > world.HALF - 2) return p.done = 'gone';
  return null;
}

// How disc g flies thrown flat and full on flat calm ground, backhand: how far, how far right it turns at most,
// and where it finishes (left positive). For words on screen; check.mjs checks the same shapes.
const still = { height: () => 0, blocked: () => false, surfaceAt: () => 'grass', HALF: 1e6 };
export function shapeOf(g) {
  const p = launch('disc', 0, 1.25, 0, 0, 0.12, 1, g);
  let right = 0;
  while (!step(p, 1 / 60, still)) right = Math.min(right, p.x);
  return { far: Math.hypot(p.x, p.z), right: -right, end: p.x };
}

// Throws p until it stops, calling each(p) after every step; returns how it ended.
export function fly(p, world, each, dt = 1 / 120) {
  let end = null;
  while (!(end = step(p, dt, world))) each?.(p);
  return end;
}

// Distance from point c to the segment a-b in 3D: whether a stone passed a can between two steps.
export function passBy(a, b, c) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], len2 = abx * abx + aby * aby + abz * abz || 1;
  const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * abx + (c[1] - a[1]) * aby + (c[2] - a[2]) * abz) / len2));
  return Math.hypot(a[0] + abx * t - c[0], a[1] + aby * t - c[1], a[2] + abz * t - c[2]);
}

// ---- The basket: a pole, a tray and cage at 0.53 to 0.72 m, chains hanging from 0.8 to 1.3 m, a band on top.
// Called after each step of a disc in flight, with where the disc was before the step and the basket's foot
// (bx, by, bz). Returns null while nothing happens, 'chains' when the disc is caught, or what it hit and
// bounced off: 'spit' (out of the chains, too fast and off the middle), 'through' (straight through them, far
// too fast), 'band' (the band on top), 'cage' (the cage from outside), 'pole'. A bounce turns the disc round.
export const BASKET = { tray: 0.53, cage: 0.72, low: 0.78, high: 1.32, r: 0.31 };
export function basket(p, [px, py, pz], bx, by, bz) {
  const rx = p.x - bx, rz = p.z - bz, r = Math.hypot(rx, rz), up = p.y - by, was = Math.hypot(px - bx, pz - bz), wasUp = py - by;
  if (r > 0.45) return null;
  const hs = Math.hypot(p.vx, p.vz) || 1e-6;
  const bounce = (keep, lift = 0) => {
    const nx = r > 1e-3 ? rx / r : -p.vx / hs, nz = r > 1e-3 ? rz / r : -p.vz / hs;   // out from the pole
    p.vx = nx * hs * keep; p.vz = nz * hs * keep; p.vy = Math.min(p.vy, 0) * 0.3 + lift;
    p.bank = 0; p.x = bx + nx * 0.4; p.z = bz + nz * 0.4;
  };
  // Over the band and coming down onto it, or into it from the side: a clank, and it pops off.
  if (r > 0.2 && r < 0.38 && up > BASKET.high - 0.04 && up < BASKET.high + 0.08 && (was >= 0.38 || wasUp >= BASKET.high + 0.08)) { bounce(0.3, 1.5); return 'band'; }
  if (r < BASKET.r && up >= BASKET.low && up < BASKET.high) {
    // Into the chains. How far off the pole the disc's line passes, and how fast it is going, decide it.
    const off = Math.abs(rx * p.vz - rz * p.vx) / hs;
    if (hs > 16) { p.vx *= 0.4; p.vz *= 0.4; p.vy = Math.min(p.vy, 0); p.x += p.vx / hs * 0.7; p.z += p.vz / hs * 0.7; return 'through'; }
    if (hs > 8.5 && off > 0.17) { bounce(0.25); return 'spit'; }
    return 'chains';
  }
  // A disc dropping in from above the chains (a lob) is caught too.
  if (r < BASKET.r - 0.05 && up >= BASKET.tray && up < BASKET.low && wasUp >= BASKET.low) return 'chains';
  // Hitting the cage from outside, or the pole below it.
  if (r < 0.34 && up >= BASKET.tray - 0.05 && up < BASKET.cage && was >= 0.34) { bounce(0.2); return 'cage'; }
  if (r < 0.06 && up < BASKET.tray) { bounce(0.15); return 'pole'; }
  return null;
}

// The slingshot is sighted in for the cans: the launch pitch that puts a full-draw stone from g on the
// line of sight (pitch, from the eye) dist metres out.
const nowhere = { height: () => -1e4, blocked: () => false, surfaceAt: () => 'grass', HALF: 1e6 };
// How high a stone or BB launched along +z is as it passes dist metres out: read between the two steps either side,
// since a BB moves most of a metre a step.
function heightAt(q, dist) {
  let y = q.y, z = q.z;
  while (q.z < dist && !step(q, 1 / 240, nowhere)) if (q.z < dist) { y = q.y; z = q.z; }
  return q.z > z ? y + (q.y - y) * (dist - z) / (q.z - z) : q.y;
}
export function sightIn(pitch, g, dist) {
  const want = Math.tan(pitch) * dist;
  let lo = pitch - 0.05, hi = pitch + 0.2;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (heightAt(launch('stone', 0, 0, 0, 0, m, 1, g), dist) < want) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

// For a slingshot sighted in at zero metres: how far above a target dist metres out (radians) the middle of
// the reticle must sit for a full-draw stone to hit it. The reticle draws a mark this far below its middle.
export function holdover(g, zero, dist) {
  let lo = -0.1, hi = 0.3;
  for (let i = 0; i < 18; i++) {
    const c = (lo + hi) / 2;
    if (heightAt(launch('stone', 0, 0, 0, 0, sightIn(c, g, zero), 1, g), dist) < 0) lo = c; else hi = c;
  }
  return (lo + hi) / 2;
}

// The skeet clay's flight (clubs.js SKEET): from a trap `up` metres over the field, through the crossing point (`cross` up, `d` metres away),
// down at `far`: a parabola, since a spinning clay glides, at a steady 20 m/s (45 mph) over the ground. Its height at s metres along.
export const CLAY = { speed: 20, r: 0.055 };
export function clayPath(up, { cross, far }, d) {
  // up + a s - b s²: cross at d, 0 at far
  const b = ((up - 0) / far + (cross - up) / d) / (far - d), a = b * far - up / far;
  return { a, b, at: s => up + a * s - b * s * s };
}
// How wide a skeet load's pattern is at d metres (its radius): a touch kinder than a real one, whose 30 inches at 21 yards is 0.38 m.
export const patternAt = (g, d) => 0.07 + g.open * d;
