// Riding a horse (Finn, 2026-12-26: "You should also be able to ride the horses"; "jump and wall run and like flip and like do all that sort of fun, like magical horse
// activity"; "The horse should just be like normal horse though, from the game"): how one goes. No rendering and no page: horseback.js reads the hands and draws.
// `world` needs height(x, z), surfaceAt(x, z), blocked(x, z, up, y, body), HALF, and feetAt(y) where there are floors to stand on.
//
// It is moved as you are on foot (footwork.js), not steered as a bike is: the way asked for is a way across the ground, and the horse turns to it and goes. It hops what
// lies in its path by itself. In the air it can jump once more, and that one is a flip. Any flat wall met in the air at speed, a barn's or a covered bridge's, is run along.
// The gaits' speeds are a real horse's (walk 4 mph, trot 8 to 9, canter 16, and flat out 40, a racehorse's: it was 27 until Finn, the same day, "the horse's top speed has to be faster");
// every other number here is a guess, to be put right by feel.
//
// "you got to be able to drift on the horse ... maybe like some other moves" (Finn, 2026-12-26): DRIFT, sideways across the ground with its speed kept, and let go it is flung out the way it faces, faster
// for a moment the longer it was held; REAR, up on its hind legs for as long as you like, going or standing, and a jump out of that is higher; SPIN, once round flat in the air; STOMP, straight
// down onto all four, and a jump as it lands goes higher still.
// What a horse can do more, once its tree has it (`h.able`, from horsetree.js; Finn, 2026-12-28: "more skills even. cool abilities"): air, a second flip; water, a gallop goes over water and not into it;
// glide, the jump button held after the last flip floats it down. A horse nobody has given them has none (friends' horses, bots, the stories).
import { railUnder, railStep, railSide } from './railslide.js';

export const PACE = { walk: 1.9, trot: 3.9, canter: 7.2, gallop: 18 };
export const JUMP = { up: 13, down: 19, first: 8.7, flip: 7.4, hop: 5.4, late: 0.14, early: 0.16, spin: 0.62 };   // m/s² going up and coming down; m/s off the ground, for the flip, and over a log; s of grace; s a flip takes
export const WALL = { least: 3.4, speed: 8, lift: 2.6, light: 2.6, heavy: 11, easy: 0.95, most: 1.9, off: 6.2, up: 8, reach: 1.5, draw: 4.5 };    // m/s to catch one, along it, up as it is caught; its gravity while it is easy and after; s; m/s away from it and up, jumping off; m from it that it is drawn over, and at what m/s
export const BODY = 0.5;
export const DRIFT = { least: 5, most: 1.25, turn: 5, round: 2.6, keep: 0.86, tiers: [0.6, 1.4, 2.4], boost: [0.7, 1.3, 2], fast: 1.22 };   // m/s to start one; rad it can be sideways; rad/s it turns, and its way over the ground; how much speed it holds; what it takes for each push, s that lasts, and how much faster than flat out
// With something to shoot up the same button steadies the aim (mounted.js; Finn, 2026-12-28: "You gotta be able to drift the horse"): it drifts with the stick over to a side (x, -1 to 1), and
// on until it has come straight again; otherwise it is the aim's.
export const driftAiming = (h, held, x) => !!held && (Math.abs(x) > 0.35 || h.drift && Math.abs(h.slip) > 0.12);
export const REAR = { up: 5, down: 6.5, jump: 2.4 }, SPIN = { secs: 0.5, lift: 3 }, STOMP = { down: 21, jump: 12, late: 0.3 };              // how fast it goes up and comes down (1/s), m/s more off the hind legs; s round, m/s up from the first; m/s down, m/s of the bounce and s it can be asked for in
export const GLIDE = { sink: 2.4, least: 0.25 }, SKIM = { on: 6, off: 4.5 };      // m/s down, and s after the last flip; m/s it takes to be up on the water, and to stay up
export const RAIL = { reach: 1.9, lift: 0.7, off: 0.3, side: 3.4 };      // m to the side one is caught from, and under its top (legs drawn up); s after one before the next; m/s off sideways, jumping with the stick over
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), H = 1 / 120, LEDGE = 0.45;

export const newHorse = (x, z, heading, world, y = world.height(x, z)) => ({ x, z, y, vx: 0, vy: 0, vz: 0, heading, speed: 0, grounded: true, off: 0, asked: 9, jumps: 0, held: false, itself: false,
  rail: null, railOff: 9, slid: 0, wall: null, wasWall: null, wallOff: 9, flip: 0, flipT: 0, flipWay: [1, 0], flips: 0, lean: 0, pitch: 0, stride: 0, gait: 'stand', land: 0, drift: false, slip: 0, charge: 0, tier: 0, drifted: 0, boost: 0, rear: 0, reared: 0, rearFar: 0, did: false, spinT: 0, spin: 0, spinWay: 1, spins: 0, sit: 0, ran: 0, swing: 0, hopped: false, moved: false, dived: false, diving: false, able: null, skim: false, glide: false, floated: 0, more: false, stomp: false, bounce: 0, water: false, top: 1, events: [] });

export const gaitOf = v => v < 0.25 ? 'stand' : v < 2.7 ? 'walk' : v < 5.3 ? 'trot' : v < 9.2 ? 'canter' : 'gallop';
export const STRIDE = { stand: 1.7, walk: 1.7, trot: 2.7, canter: 3.7, gallop: 5.8 };   // m a whole stride covers

// How fast it can turn at v m/s, on the ground, rad/s.
export const turnRate = v => 5.6 - 3.3 * clamp((v - 3) / 9, 0, 1) - 0.5 * clamp((v - 12) / 6, 0, 1);
// With your eyes on something you aim at, the left stick is the reins: over to a side it turns that way, the more the further, and let go the horse keeps its line and its pace; on is faster, back
// is whoa. (It used to go for a way beside its own nose, so a touch of the stick was all of it and letting go was a halt.) Hardly moving, it goes where the stick points as before. Gives the want's
// { a, m } or null for that. r: { m }, the pace it keeps.
export function reins(h, r, x, z, dt) {
  const v = Math.hypot(h.vx, h.vz); if (v < 1.6 && !(z > 0.1 || r.m && z > -0.35)) { r.m = 0; return null; }
  r.m = z > 0.15 ? Math.max(z, Math.min(1, r.m || 0)) : z < -0.35 ? 0 : r.m || (v > PACE.canter * 0.8 ? 1 : v > 2.7 ? 0.7 : 0.4);
  return { a: h.heading - Math.sign(x) * Math.abs(x) ** 1.5 * turnRate(v) / 9, m: r.m };
}

// The way nearest to a that a horse standing still can walk off in; the longest one if none is quite open.
// Asked with a height, as the horse itself is stopped: without one, the side of a block that only a horse gets up on (horsecourse.js) is no wall.
export function openWay(h, a, world) {
  const free = (x, z) => !world.blocked(x, z, 0, ground(h, world, x, z) + LEDGE, BODY + 0.12) && (world.surfaceAt(x, z) !== 'water' || !!h.able?.water); let best = a, far = -1;
  for (let i = 0; i < 16; i++) { const b = a + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.4; let r = 0.5; while (r < 6 && free(h.x + Math.sin(b) * r, h.z + Math.cos(b) * r)) r += 0.5; if (r > far + 0.1) { far = r; best = b; } if (far >= 6) break; }
  return best;
}
// And a horse minds the trees for you while you look elsewhere: a trunk or a wall ahead is gone round by the nearer clear side, if there is one. a: the way asked for; the way to go.
// r: { round, past, jam }, kept between frames: nose to a trunk, it picks one open way and keeps to it till it is past.
export function mindful(h, a, world, r = {}, dt = 0) {
  if (!h.grounded) return a; const v = Math.hypot(h.vx, h.vz);
  if (r.round > 0) { r.round -= dt; return r.past; }
  if (v < 3) { if ((r.jam = (r.jam ?? 0) + dt) > 0.3 && openWay(h, a, world) !== a) { r.past = openWay(h, a, world); r.round = 0.9; r.jam = 0; return r.past; } return a; } r.jam = 0;
  const y = h.y, hits = (b, d) => { const x = h.x + Math.sin(b) * d, z = h.z + Math.cos(b) * d; return world.blocked(x, z, 1.15, y + 1.15, BODY + 0.35) || world.surfaceAt(x, z) === 'water' && !h.able?.water; };
  const ahead = b => { for (const t of [0.2, 0.4, 0.62, 0.85]) if (hits(b, 0.8 + v * t)) return t; return 9; }, now = h.heading + wrap(a - h.heading) * 2, most = ahead(now); if (most === 9) return a;
  const side = wrap(a - h.heading) > 0 ? 1 : -1; let best = 0, far = most;
  for (const f of [0.16, 0.32, 0.5, 0.75, 1.05, 1.4]) { for (const w of [side, -side]) { const t = ahead(now + f * w); if (t > far) { far = t; best = f * w; } } if (far === 9) break; }   // no way quite clear: the longest one
  return best ? h.heading + wrap(now + best - h.heading) * 0.5 : a;
}

// want: { dx, dz (a unit vector, the way to go), m (0 to 1, how far the stick is over), run, jump, drift, move (up on its hind legs, or in the air round once), stomp (all held) }. Events since the last call, in h.events:
// { kind, ... }: jump, flip, hop, land, wall, kick (off a wall), rail, bump, splash, drift, tier (the next push is ready), boost, drifted, rear, reared, spin, dive, stomp
export function stepHorse(h, want, dt, world) {
  h.events.length = 0;
  h.asked = want.jump && !h.held ? 0 : h.asked + dt; h.held = !!want.jump;
  h.moved = want.move && !h.did; h.did = !!want.move; h.dived = want.stomp && !h.diving; h.diving = !!want.stomp;       // pressed since the last call
  const n = Math.max(1, Math.ceil(dt / H - 1e-6));
  for (let i = 0; i < n; i++) one(h, want, dt / n, world);
  return h.events;
}
const say = (h, kind, more) => h.events.push({ kind, ...more });
const ground = (h, world, x = h.x, z = h.z) => {               // what is under it: a deck well over its knees is something it runs into, not onto
  world.feetAt?.(h.y, h.x, h.z);
  const g = world.height(x, z);
  if (g <= h.y + LEDGE || !world.onFloor?.(x, z, 0.45)) return g;
  return Math.min(g, world.height(x, z, false));
};
const inWay = (h, world, x, z, y = h.y, body = BODY) => { world.feetAt?.(h.y); return world.blocked(x, z, Math.max(0, y - world.height(x, z, false)), y + LEDGE, body); };   // a trunk is as tall as it is from the ground, not from the deck you are on

function one(h, want, dt, world) {
  const m = clamp(want.m || 0, 0, 1), g0 = ground(h, world), over = world.surfaceAt(h.x, h.z) === 'water' && h.y < g0 + 0.3;
  h.skim = over && !!h.able?.water && Math.hypot(h.vx, h.vz) > (h.skim || !h.grounded ? SKIM.off : SKIM.on); const wet = over && !h.skim;
  h.boost = Math.max(0, h.boost - dt); h.bounce = Math.max(0, h.bounce - dt); turnRound(h, dt);
  if (h.wall || h.rail || !h.grounded) { if (h.rear) h.rear = Math.max(0, h.rear - REAR.down * dt); if (h.drift) endDrift(h, false); if (h.reared) letDown(h); }
  if (h.wall) return along(h, want, dt, world);
  if (h.rail) return grinding(h, want, dt, world);
  h.railOff += dt;
  h.wallOff += dt;
  if (wet !== h.water) { h.water = wet; if (wet) say(h, 'splash', { hard: Math.min(1, Math.hypot(h.vx, h.vz) / 8) }); }
  // How fast, and which way. It turns on the spot standing, and in a wide sweep at a gallop.
  let v = m < 0.08 ? 0 : want.run ? PACE.gallop * h.top * (h.keen ?? 1) : m < 0.42 ? PACE.walk : m < 0.8 ? PACE.trot : PACE.canter;
  if (h.boost && m > 0.42) v = PACE.gallop * h.top * (h.keen ?? 1) * DRIFT.fast;
  if (wet) v = Math.min(v, 2.8);
  if (h.laden) v = Math.min(v, want.run ? PACE.canter : PACE.trot);      // with something on its back that spills (year/carry.js)
  const going = Math.hypot(h.vx, h.vz), fx0 = Math.sin(h.heading), fz0 = Math.cos(h.heading);
  let turn = 0, off = 0;
  // Up on its hind legs, for as long as it is asked: standing it is a rear, going it is a manual.
  if (h.grounded) {
    const up = want.move && !wet && !h.drift, was = h.rear; h.rear = clamp(h.rear + (up ? REAR.up : -REAR.down) * dt, 0, 1);
    if (h.rear && !was) { h.reared = h.rearFar = 0; say(h, 'rear', { going }); }
    if (h.rear > 0.7) { h.reared += dt; h.rearFar += going * dt; } else if (h.reared && !up) letDown(h);
    if (h.rear) v = Math.min(v, PACE.canter * 1.15);
  }
  if (h.grounded && !wet && (want.drift && going > DRIFT.least || h.drift)) sideways(h, want, m, v, going, dt, world);
  else if (v) {
    off = wrap(Math.atan2(want.dx, want.dz) - h.heading);
    const rate = h.grounded ? turnRate(going) : 3.2;
    turn = clamp(off * 9, -rate, rate); h.heading = wrap(h.heading + turn * dt);
    if (h.grounded) v *= Math.abs(off) > 2 ? 0.12 : Math.abs(off) > 1 ? 0.55 : 1;             // asked to come right round, it gathers itself first
  }
  const fx = Math.sin(h.heading), fz = Math.cos(h.heading);
  h.lean += ((h.drift ? -0.4 * h.slip : clamp(-turn * going / 26, -0.42, 0.42)) - h.lean) * Math.min(1, 7 * dt);
  if (h.grounded) {
    const a = 1.1, grade = (ground(h, world, h.x + fx * a, h.z + fz * a) - ground(h, world, h.x - fx * a, h.z - fz * a)) / (2 * a);
    h.pitch += (Math.atan(clamp(grade, -1.2, 1.2)) - h.pitch) * Math.min(1, 10 * dt);
    if (v) v /= 1 + 0.9 * Math.max(0, grade - 0.2) + 5 * Math.max(0, grade - 0.95) + 0.35 * Math.max(0, -grade - 0.35);
    if (h.drift) {
      const s = Math.max(0, going + clamp((m ? v * DRIFT.keep : 0) - going, -(m ? 3 : 9) * dt, 5 * dt)), way = Math.atan2(h.vx, h.vz) + h.swing * dt; h.vx = Math.sin(way) * s; h.vz = Math.cos(way) * s;
    } else {
      let s = h.vx * fx + h.vz * fz;
      s += clamp(v - s, -(v ? 9 : 13) * dt, (h.boost ? 18 : s < PACE.canter ? 11 : 7) * dt);
      h.vx = fx * s; h.vz = fz * s;
    }
  } else if (h.stomp) { const k = Math.exp(-5 * dt); h.vx *= k; h.vz *= k; h.pitch *= Math.exp(-9 * dt); }
  else {
    h.pitch *= Math.exp(-3 * dt);
    if (v) {                                                     // steered in the air, as in any good platform game
      const tx = want.dx * Math.max(v, Math.min(going, PACE.gallop * 1.25)), tz = want.dz * Math.max(v, Math.min(going, PACE.gallop * 1.25)), ax = tx - h.vx, az = tz - h.vz, l = Math.hypot(ax, az), most = (h.wallOff < 0.3 ? 4 : 15) * dt;
      h.vx += l > most ? ax / l * most : ax; h.vz += l > most ? az / l * most : az;
    } else { const k = Math.exp(-1.5 * dt); h.vx *= k; h.vz *= k; }
  }
  h.off = h.grounded ? 0 : h.off + dt;
  const near = h.grounded || h.off < JUMP.late && !h.jumps;
  if (h.asked < JUMP.early && near && !wet) { const big = h.bounce > 0; leap(h, big ? STOMP.jump : JUMP.first + (h.rear > 0.6 ? REAR.jump : 0), 1, 'jump', big || h.rear > 0.6); h.bounce = 0; }
  else if (h.asked < JUMP.early && wet) leap(h, 5, 1, 'jump');
  else if (h.asked < JUMP.early && !h.grounded && h.jumps < 2 && h.off > 0.12 && !h.stomp) {
    leap(h, JUMP.flip, 2, 'flip'); h.flipT = JUMP.spin; h.wasWall = null;
    const back = v && Math.abs(off) > 1.9; h.flipWay = back ? [-1, 0] : v && Math.abs(off) > 0.7 ? [0, Math.sign(off)] : [1, 0];   // the stick says which: on, back, or a turn round to a side
    h.flips++;
  }
  // The second flip: asked for while the first is still going round, it follows it.
  if (h.able?.air && !h.grounded && !h.stomp && h.jumps === 2) { if (h.asked < JUMP.early && h.flipT < JUMP.spin * 0.7) { h.more = true; h.asked = 9; } if (h.more && h.flipT < 0.03) { leap(h, JUMP.flip, 3, 'flip'); h.events.at(-1).cloud = true; h.flipT = JUMP.spin; h.wasWall = null; h.flips++; h.more = false; } } else h.more = false;
  if (!h.grounded && h.moved && h.spinT <= 0 && !h.stomp && h.off > 0.05) {
    const over = m ? Math.sin(Math.atan2(want.dx, want.dz) - h.heading) : 0; if (Math.abs(over) > 0.3) h.spinWay = Math.sign(over);
    if (!h.spins) h.vy = Math.max(h.vy, SPIN.lift); h.spinT = SPIN.secs; h.spins++; h.moved = false; say(h, 'spin');
  }
  if (!h.grounded && h.dived && !h.stomp && h.off > 0.12 && !wet) { h.stomp = true; h.flip = h.flipT = 0; h.vy = -STOMP.down; h.hopped = true; h.dived = false; say(h, 'dive'); }
  if (h.flipT > 0) { h.flipT = Math.max(0, h.flipT - dt); const t = 1 - h.flipT / JUMP.spin; h.flip = h.flipT ? t * t * (3 - 2 * t) * 2 * Math.PI : 0; }
  // What lies in the path is hopped without being asked: a log, a fence, anything it can clear and see past.
  if (h.grounded && !wet && going > 3) {
    const d = 0.7 + going * 0.2, x = h.x + fx * d, z = h.z + fz * d, y = ground(h, world, x, z);
    // never over a bridge's side by itself: only if you jump it
    if (!world.bridgeBy?.(x, z) && world.blocked(x, z, 0.02, h.y + LEDGE, 0.3) && Math.abs(y - h.y) < 1 && ![0.6, 1.2, 1.8].some(k => world.blocked(x + fx * k, z + fz * k, 1.15, h.y + 1.15, 0.3)) && !world.blocked(x, z, 1.15, h.y + 1.15, 0.3)) leap(h, JUMP.hop, 1, 'hop');
  }
  if (!h.grounded) {
    if (h.jumps === 1 && !h.held && h.vy > JUMP.first * 0.42 && !h.hopped) h.vy = JUMP.first * 0.42;    // let go early it is a small one
    h.vy = Math.max(-26, h.vy - (h.vy > 0 ? JUMP.up : JUMP.down) * dt);
    if (h.able?.glide && h.held && !h.stomp && !h.more && h.vy < -GLIDE.sink && h.jumps >= (h.able.air ? 3 : 2)) { h.vy += (-GLIDE.sink - h.vy) * Math.min(1, 14 * dt); if (!h.glide) { h.glide = true; say(h, 'glide'); } h.floated += going * dt; } else h.glide = false;
    h.y += h.vy * dt;
  }
  if (!h.grounded && h.jumps && want.m > 0.08 && !h.stomp) reach(h, dt, world);
  move(h, want, dt, world);
  if (h.wall) return;
  if (!h.grounded && !h.stomp && h.railOff > RAIL.off && catchRail(h, want, m, world)) return;
  const g = ground(h, world), gone = Math.hypot(h.vx, h.vz) * dt;
  if (!h.grounded) { if (h.y <= g && h.vy <= 0.5) touch(h, g, world); }
  else if (g < h.y - 0.3 - 1.3 * gone) { h.grounded = false; h.off = 0; h.vy = 0; h.jumps = 0; h.hopped = false; }        // off an edge
  else h.y = g;
  pace(h, dt);
}
const letDown = h => { say(h, 'reared', { secs: h.reared, far: h.rearFar }); h.reared = 0; };
// Round once, flat, in the air; what is left of it is finished on the ground.
function turnRound(h, dt) { if (h.spinT > 0) { h.spinT = Math.max(0, h.spinT - dt); const t = 1 - h.spinT / SPIN.secs; h.spin = h.spinT ? h.spinWay * t * (2 - t) * 2 * Math.PI : 0; } }
// A drift: it faces the way asked for at once, and its way over the ground comes round after. Let go, that is quickly put right, and it is off the way it faces.
function sideways(h, want, m, v, going, dt, world) {
  if (!h.drift) { h.drift = true; h.charge = h.tier = h.drifted = 0; h.slip = 0; h.swing = 0; say(h, 'drift'); }
  const way = Math.atan2(h.vx, h.vz), on = want.drift && going > DRIFT.least * 0.6; let slip = wrap(h.heading - way);
  if (on && m) h.heading = wrap(h.heading + clamp(wrap(Math.atan2(want.dx, want.dz) - h.heading) * 9, -DRIFT.turn, DRIFT.turn) * dt);
  slip = clamp(wrap(h.heading - way), -DRIFT.most, DRIFT.most); h.heading = wrap(way + slip); h.slip = slip;
  h.swing = on ? clamp(slip * 2.4, -DRIFT.round, DRIFT.round) : clamp(slip * 16, -13, 13);
  if (on) {
    if (Math.abs(slip) > 0.3) { h.charge += dt * (0.5 + 0.7 * Math.abs(slip)); h.drifted += going * dt; }
    if (h.tier < 3 && h.charge > DRIFT.tiers[h.tier]) { h.tier++; say(h, 'tier', { n: h.tier }); }
  } else if (Math.abs(slip) < 0.09 || going < 1) endDrift(h, true);
}
function endDrift(h, down) {
  if (h.tier) { h.boost = DRIFT.boost[h.tier - 1]; say(h, 'boost', { n: h.tier, off: !down }); }
  if (h.drifted > 0) say(h, 'drifted', { far: h.drifted, n: h.tier }); h.drift = false; h.slip = h.charge = h.tier = h.drifted = h.swing = 0;
}
function leap(h, up, jumps, kind, big = false) { h.vy = up; h.grounded = false; h.jumps = jumps; h.asked = 9; h.off = 0.001; h.hopped = kind !== 'jump'; h.itself = kind === 'hop'; say(h, kind, { big }); }
function touch(h, g, world) {
  const hard = clamp(-h.vy / 16, 0, 1), flipped = h.flips, ran = h.ran || 0, slid = h.slid, spun = h.spins - (h.spinT > 0.12 ? 1 : 0), stomped = h.stomp;
  h.y = g; h.grounded = true; h.land = hard; h.vy = 0; h.jumps = 0; h.off = 0; h.wasWall = null; h.flip = h.flipT = 0; h.flips = 0; h.ran = h.slid = h.spins = 0; h.hopped = h.stomp = h.glide = false; const floated = h.floated; h.floated = 0;
  if (stomped) { h.bounce = STOMP.late; h.land = 1; say(h, 'stomp'); }
  say(h, 'land', { hard, flips: flipped, spins: Math.max(0, spun), ran, slid, stomped, floated });
}
function pace(h, dt) {
  h.speed = Math.hypot(h.vx, h.vz); h.land *= Math.exp(-6 * dt);
  if (h.grounded || h.wall) { h.gait = gaitOf(h.speed); h.stride += (h.rear > 0.5 ? h.speed * 1.5 : h.drift ? h.speed * 0.7 : h.speed) / (STRIDE[h.gait] + 0.22 * Math.max(0, h.speed - 12)) * dt; }
}

// Whether what stands at (x, z) with this normal is a wall, flat for a horse's length along the way it goes, and not a trunk or a post.
function flat(h, world, hit, tx, tz, body = BODY) {
  if (world.railBy?.(h.x, h.z)) return false;
  const [nx, nz] = hit, tall = inWay(h, world, h.x - nx * 0.2, h.z - nz * 0.2, h.y + 0.9, body); if (!tall || tall[0] * nx + tall[1] * nz < 0.9) return false;      // as high as its shoulder, or it is a railing and nothing to run on
  return [0.7, 1.4].every(k => { const q = inWay(h, world, h.x + tx * k - nx * 0.2, h.z + tz * k - nz * 0.2, h.y, body); return q && q[0] * nx + q[1] * nz > 0.97; });
}
// Jumped along a wall and leaning a little its way, it goes over to it by itself, from WALL.reach away.
function reach(h, dt, world) {
  const hit = inWay(h, world, h.x, h.z, h.y, BODY + WALL.reach); if (!hit) return;
  const [nx, nz] = hit, into = -(h.vx * nx + h.vz * nz), v = Math.hypot(h.vx, h.vz), tx = h.vx + nx * into, tz = h.vz + nz * into, t = Math.hypot(tx, tz);
  if (v < WALL.least || into < 0.05 * v || into > WALL.draw || t < 0.42 * v || h.wasWall && h.wasWall[0] * nx + h.wasWall[1] * nz > 0.9 || !flat(h, world, hit, tx / t, tz / t, BODY + WALL.reach)) return;
  const more = Math.min(WALL.draw - into, 40 * dt); h.vx -= nx * more; h.vz -= nz * more;
}
function move(h, want, dt, world) {
  const x0 = h.x, z0 = h.z;
  h.x += h.vx * dt; h.z += h.vz * dt;
  const lim = world.HALF - 4; h.x = clamp(h.x, -lim, lim); h.z = clamp(h.z, -lim, lim);
  for (let i = 0; i < 3; i++) {
    const hit = inWay(h, world, h.x, h.z);
    if (!hit) break;
    const [nx, nz, deep] = hit, into = -(h.vx * nx + h.vz * nz), v = Math.hypot(h.vx, h.vz), tx = h.vx + nx * into, tz = h.vz + nz * into, t = Math.hypot(tx, tz);
    if (!h.grounded && v > WALL.least && t > 0.42 * v && into > 0 && !(h.wasWall && h.wasWall[0] * nx + h.wasWall[1] * nz > 0.9) && flat(h, world, hit, tx / t, tz / t)) {
      h.x += nx * deep; h.z += nz * deep;
      h.wall = { nx, nz, tx: tx / t, tz: tz / t, t: 0, side: tx / t * nz - tz / t * nx > 0 ? -1 : 1 }; h.wasWall = [nx, nz];
      h.vy = Math.max(h.vy * 0.5, WALL.lift); h.flip = h.flipT = 0; say(h, 'wall'); return;
    }
    const push = Math.min(deep + 0.001, 0.08 + 6 * dt); h.x += nx * push; h.z += nz * push;
    if (into > 0) { h.vx += nx * into; h.vz += nz * into; if (into > 4) say(h, 'bump', { hard: Math.min(1, into / 10) }); }
    if (push < deep) break;
  }
  if (h.grounded) {                                              // a bank as good as a wall
    const up = ground(h, world) - h.y, gone = Math.hypot(h.x - x0, h.z - z0);
    if (up > 0.42 + 1.9 * gone) { h.x = x0; h.z = z0; h.vx *= 0.2; h.vz *= 0.2; }
  }
}
// Come down on a rail, a log, a ledge or a hand rail (world.GRINDS, the ones the bike and the skis slide), all four feet in a line on it. Steered to by the stick, as on skis.
function catchRail(h, want, m, world) {
  const v = Math.hypot(h.vx, h.vz), steer = v > 0.1 ? m * (want.dz * h.vx - want.dx * h.vz) / v : 0, on = railUnder(h, { steer, reach: RAIL.reach, lift: RAIL.lift }, world);
  if (!on || on.g.deck && h.itself) return false;               // (a log it hopped by itself is not one you asked to slide)
  h.rail = on; h.glide = false; h.flip = h.flipT = 0; h.wasWall = null; h.jumps = 0; h.hopped = true; say(h, 'rail', { of: on.g.kind }); return true;
}
// Along it by itself, to its end; off it before that by a jump, to the side the stick is over to.
function grinding(h, want, dt, world) {
  const r = h.rail, was = r.run, end = railStep(h, r, dt), m = clamp(want.m || 0, 0, 1), fx = Math.sin(r.travel), fz = Math.cos(r.travel), right = m * (want.dz * fx - want.dx * fz);
  h.slid += r.run - was; h.lean *= Math.exp(-6 * dt); h.pitch += (Math.atan(r.rise) - h.pitch) * Math.min(1, 10 * dt); h.heading = wrap(h.heading + clamp(wrap(r.travel - h.heading) * 14, -9, 9) * dt);
  const leave = () => { h.rail = null; h.railOff = 0; h.off = 0; h.jumps = 0; h.hopped = true; };
  if (h.asked < JUMP.early) {
    const to = Math.abs(right) > 0.4 ? railSide(r, right) : null; leave(); if (to) { h.vx += to[0] * RAIL.side; h.vz += to[1] * RAIL.side; }
    leap(h, JUMP.first + Math.max(0, h.vy), 1, 'jump');
  } else if (end) leave();
  h.speed = Math.hypot(h.vx, h.vz);
}
// Along a wall: light for a while, then heavy; off it by a jump, by its end, or by letting go of the stick.
function along(h, want, dt, world) {
  const w = h.wall; w.t += dt; h.ran = (h.ran || 0) + Math.hypot(h.vx, h.vz) * dt;
  const v = Math.max(WALL.speed, Math.hypot(h.vx, h.vz) - 1.5 * dt); h.vx = w.tx * v; h.vz = w.tz * v;
  h.heading = wrap(h.heading + clamp(wrap(Math.atan2(w.tx, w.tz) - h.heading) * 14, -9, 9) * dt);
  h.vy -= (w.t < WALL.easy ? WALL.light : WALL.heavy) * dt; h.y += h.vy * dt; h.pitch *= Math.exp(-6 * dt); h.lean *= Math.exp(-6 * dt);
  h.x += h.vx * dt; h.z += h.vz * dt;
  const leave = () => { h.wall = null; h.wallOff = 0; h.off = 0; h.jumps = 0; h.hopped = true; };
  if (h.asked < JUMP.early) {
    leave(); h.vx += w.nx * WALL.off; h.vz += w.nz * WALL.off; leap(h, WALL.up, 1, 'kick'); h.heading = Math.atan2(h.vx, h.vz);
  } else {
    const at = [0, 0.6, 1.2].map(k => inWay(h, world, h.x + w.tx * k - w.nx * 0.25, h.z + w.tz * k - w.nz * 0.25)).find(q => q && q[0] * w.nx + q[1] * w.nz > 0.9);   // felt for a neck ahead too: at a wall's very end the end is nearer than its face
    if (at) { const more = at[2] - 0.25; h.x += w.nx * more; h.z += w.nz * more; } else leave();
    if (h.wall && (w.t > WALL.most || !(want.m > 0.08))) leave();
  }
  const g = ground(h, world);
  if (h.y <= g && h.vy <= 0.5) { h.wall = null; touch(h, g, world); }
  pace(h, dt);
}
// The nearest place beside it a rider can stand and a bike can lie: [x, z], its left first, or where it stands.
export function besideHorse(h, world, body = 0.45) {
  for (const r of [1.7, 1.2, 2.3]) for (const a of [1, -1, 1.6, -1.6, 2, 0]) {
    const x = h.x + Math.sin(h.heading + a * Math.PI / 2) * r, z = h.z + Math.cos(h.heading + a * Math.PI / 2) * r; world.feetAt?.(h.y);
    if (Math.abs(world.height(x, z) - h.y) < 0.5 && !world.blocked(x, z, 0.1, h.y, body) && world.surfaceAt(x, z) !== 'water') return [x, z];
  }
  return [h.x, h.z];
}
