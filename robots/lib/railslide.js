// Sliding along the game's rails on anything without wheels: skis now, a skateboard whenever one wants it (Finn, 2026-12-26: "rails should work for
// everything"). There is one set of rails, world.GRINDS (grindspots.js), and one lot of sums for where they run and how they drag (grind.js); the bike
// has its own rules for getting on (a pedal or a chainring to hang from), which are in grind.js and are not touched by this. No rendering.
//
// The body `b` needs x, y, z, vx, vy, vz; the rest is handed in. It sits on top of the rail, in the middle.
//   const on = railUnder(b, { steer, reach, lift }, world)     in the air: is there one to come down on? → a slide, or null
//   const end = railStep(b, on, dt, { brake })                 one step along it: '' still on, 'end' ran off its end, 'slow' stopped
import { nearest, at, DRAG } from './grind.js';

const G = 9.8, ABOVE = 0.25;                    // m over it you may still be as it takes hold
const ALONG = 0.72;                             // how nearly its way you have to be going (a cosine: 44 degrees)
const STEERED = 0.45;                           // this near, no steering toward it is needed
const SLOW = 0.7;                               // m/s

// steer: -1 left to 1 right, as you are going. reach: m to the side it can still be caught from. lift: m you may be under its top (legs pulled up).
export function railUnder(b, { steer = 0, reach = 1.1, lift = 0.4 }, world) {
  if (!world.GRINDS?.length || b.vy > 1) return null;
  const vh = Math.hypot(b.vx, b.vz);
  if (vh < 1.5) return null;
  const q = nearest(world.GRINDS, b.x, b.z, reach);
  if (!q) return null;
  const [, top, , ux, uz, rise] = at(q.g, q.s), along = b.vx * ux + b.vz * uz, dir = Math.sign(along) || 1;
  if (Math.abs(along) < ALONG * vh || b.y < top - lift || b.y > top + ABOVE || (dir > 0 ? q.g.len - q.s : q.s) < 0.6) return null;
  if (b.vy > rise * along + 0.4 && b.y > top) return null;                       // still on its way up past it
  const way = -Math.sign(q.v), nearing = (-b.vx * uz + b.vz * ux) * way;         // which side of you it lies, and how fast you close on it
  if (Math.abs(q.v) > STEERED ? !(steer * way * dir > 0.25 || nearing > 0.4) : steer * way * dir < -0.65) return null;
  return { g: q.g, s: q.s, dir, v: vh, off: q.v, up: b.y - top, t: 0, run: 0 };
}

export function railStep(b, r, dt, { brake = 0 } = {}) {
  const g = r.g, rise0 = at(g, r.s)[5];
  r.t += dt;
  r.v = Math.max(0, r.v - (G * rise0 * r.dir / Math.hypot(1, rise0) + G * (DRAG[g.kind] ?? 0.05) + 5 * brake) * dt);
  r.s += r.dir * r.v * dt; r.run += r.v * dt;
  const left = r.dir > 0 ? g.len - r.s : r.s, [x, y, z, ux, uz, rise] = at(g, Math.max(0, Math.min(g.len, r.s)));
  r.off -= r.off * Math.min(1, 14 * dt); r.up -= r.up * Math.min(1, 16 * dt);
  r.travel = Math.atan2(ux * r.dir, uz * r.dir); r.rise = rise * r.dir; r.left = left;
  b.x = x - uz * r.off; b.z = z + ux * r.off; b.y = y + r.up;
  b.vx = ux * r.dir * r.v; b.vz = uz * r.dir * r.v; b.vy = r.rise * r.v;
  return left <= 0 ? 'end' : r.v < SLOW ? 'slow' : '';
}
// Which way "to the right, as you go" is off it, if that side can be got off on (a bridge's hand rail has only the one): the sideways direction, or null.
export function railSide(r, right) {
  const to = Math.sign(right) * r.dir, g = r.g;
  if (g.inner && to !== g.inner) return null;
  const [, , , ux, uz] = at(g, Math.max(0, Math.min(g.len, r.s)));
  return [-uz * to, ux * to];
}
