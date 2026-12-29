// Grinding (Finn, 2026-12-25: "you should probably also be able to grind rails", "more jibs and stuff"): hop onto a rail, a log, a ledge or a
// wall and the bike slides along it until you hop, steer off, or it ends. No rendering, and nothing here knows a map: physics.js hands over the
// world, whose GRINDS (grindspots.js) are the things there are to slide on. A world without any rides exactly as before.
//
// No buttons of its own. Come down beside or over one going roughly its way and it takes hold: from straight over it always, from up to REACH to
// the side only if you steer or drift toward it, so a hop past a wall is still only a hop. How the bike is turned as it lands says which grind:
//   along it       a pedal grind: the wheels hang beside it, the pedal slides on it
//   whipped across a chainring slide: the bike across it, the chainring on it
//   tail first     either of them fakie
// It holds you, as a berm does: no balancing. The stick right over to a side for a moment steps off that way; both brakes held stop on it, in a stall.
//
// One of GRINDS: { kind, pts: [[x, y, z], ...] along its top, w (half its width), inner (1 or -1: the only side you can get off, the right or the
// left of it going from its first point to its last; 0 either), solid (a bike beside it is stopped by it), bridge (the bridge it is a rail of: nothing is
// there while that is still broken), timber (a rail of a bridge over a gap, some of them on a hump: pulled up onto from a little lower), deck (the skinny it is the top of: you can ride along that too, so it takes hold only of a hop from beside it or with the stick over to a side, or of a bike steered off its edge; see onDeck) }. `ready` works out the rest.
const G = 9.8;
export const REACH = 1.15;                      // m to the side of it a hop steered toward it still catches it
const OVER = 0.38;                              // and this near, it needs no steering
const LIFT = 0.36, HIGH = 0.5, ABOVE = 0.28;                // m the bike may still be under where it will sit (the rider pulls it up the rest; HIGH onto a hand rail or a wall), and over it
const SIT = 0.2;                                // m the tyres hang below the top of what it slides on: the pedal's or the chainring's own height
const ALONG = 0.8;                              // how nearly its way you have to be going (a cosine: 37 degrees)
const SLOW = 1.1;                               // m/s: slower than this it stops, and a foot goes down beside it
// How it drags, m/s² for each g: steel hardly at all, stone a good deal. All guesses.
export const DRAG = { rail: 0.03, handrail: 0.04, log: 0.06, ledge: 0.06, wall: 0.11, railway: 0.003 };
const ACROSS = 1.2, WHIPPED = 0.55;             // rad: how far across the bike goes in a chainring slide, and how whipped it has to land for one
const OUT = 0.65, OUT_FOR = 0.14;               // the stick this far over, for so long, steps off
const OFF_IT = 0.8, OVER_IT = 2.3;              // m/s: going sideways this fast over a log you could ride is hopping off it; and up, to clear it stepping off to its far side
const EDGE = 0.3, NEAR_TOP = 0.12, SWERVE = 2;  // riding along a log: the stick this far over as the wheels leave its edge drops onto it, still this near its top; going sideways faster than this (m/s) is riding off it
const COUNTS = 2, LONG = 50 / 3.28084;          // m slid before it is a trick; and 50 ft is a long one

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// Its length so far at each point, and the box it lies in.
export function ready(g) {
  g.s = [0];
  for (let i = 1; i < g.pts.length; i++) g.s.push(g.s[i - 1] + Math.hypot(g.pts[i][0] - g.pts[i - 1][0], g.pts[i][2] - g.pts[i - 1][2]));
  g.len = g.s.at(-1);
  const xs = g.pts.map(p => p[0]), zs = g.pts.map(p => p[2]);
  g.box = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  g.w ??= 0.03; g.inner ??= 0;
  return g;
}
// A point s metres along it: [x, y, z, ux, uz (the way it runs), its rise a metre].
export function at(g, s) {
  let i = 1;
  while (i < g.pts.length - 1 && g.s[i] < s) i++;
  const a = g.pts[i - 1], b = g.pts[i], l = g.s[i] - g.s[i - 1], t = (s - g.s[i - 1]) / l;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (b[0] - a[0]) / l, (b[2] - a[2]) / l, (b[1] - a[1]) / l];
}
// The nearest of a list to (x, z), within reach to its side: { g, s, v (how far to its right you are) }. far: how far past its ends still counts.
export function nearest(list, x, z, reach, far = 0) {
  let best = null, most = reach;
  for (const g of list) {
    if (g.bridge?.open === false) continue;              // a bridge still to be mended (world.js, mendCrossing)
    if (x < g.box[0] - reach || x > g.box[1] + reach || z < g.box[2] - reach || z > g.box[3] + reach) continue;
    for (let i = 1; i < g.pts.length; i++) {
      const a = g.pts[i - 1], l = g.s[i] - g.s[i - 1], ux = (g.pts[i][0] - a[0]) / l, uz = (g.pts[i][2] - a[2]) / l;
      const u = (x - a[0]) * ux + (z - a[2]) * uz, v = -(x - a[0]) * uz + (z - a[2]) * ux;
      const past = Math.max(i === 1 ? -u - far : -u, i === g.pts.length - 1 ? u - l - far : u - l, 0), d = Math.hypot(v, past);
      if (d < most && (!past || i > 1 && u < l || i < g.pts.length - 1 && u > 0)) { most = d; best = { g, s: g.s[i - 1] + clamp(u, 0, l), v }; }
    }
  }
  return best;
}
// A bike down beside one is stopped by it: [nx, nz, depth] as world.blocked, or null.
export function side(list, x, z, y) {
  const q = nearest(list, x, z, 0.5);
  if (!q || !q.g.solid) return null;
  const [, top, , ux, uz] = at(q.g, q.s), room = q.g.w + 0.16, s = Math.sign(q.v) || 1;
  return Math.abs(q.v) < room && y < top - SIT - 0.08 ? [-uz * s, ux * s, room - Math.abs(q.v)] : null;
}

// A log you can ride along (Finn, 2026-12-29: "you should still be able to ride on top of them. But if you like go to the side, you'll start grinding it and you can pop off").
// The top is for riding: a hop with the stick let be comes down on it again. What takes hold is asked for: steered off its edge, hopped at from beside it, or hopped with the stick over to a side or the bike whipped.
// Returns which side of it the bike hangs on (as `inner`), or 0 for no.
function onDeck(b, input, q, dir, top, off, nearing, asked) {
  const st = input.steer || 0, out = Math.sign(q.v) || 1;
  if (!(b.hopped || input.hop || input.hopHeld)) return off >= q.g.w && off < q.g.w + 0.25 && b.y > top - NEAR_TOP && asked < -EDGE && nearing > -SWERVE ? out : 0;
  if (nearing < -OFF_IT) return 0;
  if (off >= q.g.w) return off < OVER || asked > 0.25 || nearing > 0.5 ? out : 0;
  if (Math.abs(st) > EDGE) return Math.sign(st) * dir;
  return Math.abs(Math.sin(b.heading - Math.atan2(b.vx, b.vz))) > Math.sin(WHIPPED) ? out : 0;
}

// In the air (physics.js, the end of every step): is there something under it to slide on?
export function catchOn(b, input, world) {
  if (!world.GRINDS?.length || b.grounded || b.looped || b.flipDir || b.walking || b.vy > 1.2) return false;
  const vh = Math.hypot(b.vx, b.vz);
  if (vh < 1.8) return false;
  const q = nearest(world.GRINDS, b.x, b.z, REACH);
  if (!q) return false;
  const [, top, , ux, uz, rise] = at(q.g, q.s), along = b.vx * ux + b.vz * uz, dir = Math.sign(along) || 1, sit = top - SIT;
  if (Math.abs(along) < ALONG * vh || b.y < sit - (q.g.timber ? HIGH + 0.15 : q.g.kind === 'handrail' || q.g.kind === 'wall' ? HIGH : LIFT) || b.y > sit + ABOVE + (q.g.deck ? 0.12 : 0) || (dir > 0 ? q.g.len - q.s : q.s) < 0.6) return false;
  if (b.vy > rise * along + 0.4 && b.y > sit) return false;                            // still on its way up past it
  const off = Math.abs(q.v), way = -Math.sign(q.v), nearing = (-b.vx * uz + b.vz * ux) * way;   // way: to its right (1) or left it lies from here, as it runs
  const asked = (input.steer || 0) * way * dir;                                        // the stick toward it
  const hang = q.g.deck ? onDeck(b, input, q, dir, top, off, nearing, asked) : 0;
  if (q.g.deck ? !hang : off > OVER ? !(asked > 0.25 || nearing > 0.5) : nearing < -1 || asked < -OUT) return false;
  const travel = Math.atan2(ux * dir, uz * dir), turned = wrap(b.heading - travel), back = Math.abs(turned) > Math.PI / 2;
  const w = back ? wrap(turned - Math.PI) : turned, over = Math.abs(w) > WHIPPED;
  // On the side it came from, or the only side there is. A bike coming down whipped sits right on it.
  const from = q.g.inner || hang || Math.sign(q.v) || 1;
  b.grind = { g: q.g, s: q.s, dir, v: vh, side: from, across: over ? Math.sign(w) * ACROSS : 0, back, turned, off: q.v, up: b.y - sit, t: 0, run: 0, soft: !!hang && !b.hopped, free: Math.abs(input.steer || 0) < 0.4, out: 0, kind: over ? 'Chainring slide' : 'Pedal grind' };
  Object.assign(b, { table: 0, tableMost: 0, whipMost: 0, spun: 0, aloft: 0, airTip: 0, airArmed: false, footOut: false, footOff: 0, hopping: false, hopped: false, flipAsk: 0, flipOver: 0,
    wheelie: 0, wheelieRate: 0, nose: 0, noseRate: 0, skid: false, landDrift: 0, slide: 0, impact: 0, past: null });
  return true;
}

// One step of sliding along it. Leaves the bike where it is on it, or lets it go.
// pop: m/s a hop gives this rider.
export function slide(b, input, dt, world, pop) {
  const r = b.grind, g = r.g, st = input.steer || 0, lean = clamp(input.lean ?? 0, -1, 1);
  const front = Math.max(input.front || 0, input.brake || 0), rear = Math.max(input.rear || 0, input.brake || 0), held = front > 0.5 && rear > 0.5;
  let [, , , ux, uz, rise] = at(g, r.s);
  r.t += dt;
  r.v -= (G * rise * r.dir / Math.hypot(1, rise) + G * (DRAG[g.kind] ?? 0.05) + (held ? 5 : 0)) * dt;
  r.v = Math.max(0, r.v);
  r.s += r.dir * r.v * dt; r.run += r.v * dt;
  const left = r.dir > 0 ? g.len - r.s : r.s, gone = left <= 0;
  let x, y, z; [x, y, z, ux, uz, rise] = at(g, clamp(r.s, 0, g.len));
  // Steering off: only once the stick has been let up since it took hold (it was steered onto), and only where there is somewhere to go.
  if (Math.abs(st) < 0.4) r.free = true;
  const to = Math.sign(st) * r.dir, may = !g.inner || to === g.inner;                  // which side of it that is
  r.out = r.free && may && Math.abs(st) > OUT ? r.out + dt : 0;
  // How it sits: beside it on the pedal, leaning on it, or across it on the chainring, coming straight again before the end.
  const ending = r.v > 0 && left / r.v < 0.3 || r.out > 0, ease = Math.min(1, 14 * dt);
  const across = r.across * (ending ? 0.5 : 1), goal = (r.back ? Math.PI * (Math.sign(r.turned) || 1) : 0) + across;
  r.turned += wrap(goal - r.turned) * Math.min(1, 11 * dt);
  r.off += ((r.across ? 0 : r.side * (g.w + 0.15)) - r.off) * ease;
  r.up += ((g.deck && r.across && ending ? SIT : 0) - r.up) * Math.min(1, (r.soft ? 9 : 16) * dt);     // (let down gently off the edge of a log); across a log with a ramp at its end: the wheels up level with it, to roll down that
  const travel = Math.atan2(ux * r.dir, uz * r.dir), vy = rise * r.dir * r.v;
  b.x = x - uz * r.off; b.z = z + ux * r.off; b.y = y - SIT + r.up;
  b.vx = ux * r.dir * r.v; b.vz = uz * r.dir * r.v; b.vy = vy;
  b.heading = travel + r.turned;
  b.drift = clamp(r.across ? wrap(r.turned - (r.back ? Math.PI : 0)) : 0, -0.9, 0.9);   // for drawing: the chest faces the way it goes
  const flat = r.back ? -1 : 1, sway = 0.03 * Math.sin(r.t * 5.3) + 0.02 * Math.sin(r.t * 8.9 + 1), rest = r.across ? 0 : -r.side * r.dir * 0.16;   // leaning on it
  b.lean += (flat * (rest + 0.14 * st) + sway - b.lean) * Math.min(1, 9 * dt);
  b.pitch += (Math.atan(rise) * r.dir * Math.cos(r.turned) + 0.13 * lean - b.pitch) * Math.min(1, 10 * dt);
  b.stand += (1 - b.stand) * Math.min(1, 8 * dt);
  Object.assign(b, { grounded: false, steer: 0, leanRate: 0, steerIn: 0, turning: 0, chatter: 1.2, hit: 0, impact: 0, pedalling: false, cranksTurning: false, standWas: !!input.stand, foot: 0, track: 0, stuffed: 0 });
  b.reserve = Math.min(100 * (b.lungs ?? 1), b.reserve + 3 * dt);                      // the legs get a rest

  const paid = () => { if (r.run >= COUNTS) b.trick = `${b.fakie || r.back ? 'Fakie grind' : r.run >= LONG ? 'Long grind' : r.kind}!`; };
  const off = (sideways, up) => {                                                      // let go: sideways to that side of it (its own right 1), and up
    paid();
    b.vx += -uz * sideways; b.vz += ux * sideways; b.vy = vy + up;
    b.grind = null; b.past = g;                                                        // and it is not in the bike's way until the wheels are down
  };
  if (input.hop) {                                                                     // a hop off it, to the side the stick is
    off(may && Math.abs(st) > 0.3 ? to * 1.7 * Math.abs(st) : 0, pop);
    b.hopping = b.hopped = true; b.hopTip = 0.22;
  } else if (gone) off(0, 0);
  else if (r.out > OUT_FOR) off(to * 1.9, g.deck && to !== Math.sign(r.off) ? OVER_IT : 0.9);
  else if (r.v < SLOW && held) {                                                       // both brakes: it stops there and balances, a stall
    paid();
    b.stall = r.across ? 'Chainring stall!' : 'Rail stall!';
    b.stallT = b.stallLean = b.stallRate = 0; b.stallY = b.y; b.vx = b.vz = b.vy = 0; b.grind = null; b.past = g;
  } else if (r.v < SLOW) off((g.inner || (r.across ? 1 : r.side)) * 1.6, 0.6);
}
