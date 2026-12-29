// Every disc golf basket catches, whoever throws and whatever they are playing (docs/golf.md, "A basket is a basket"). Finn, 2026-12-29: "Make it so disks can go in the baskets. You know, just even if you're not playing disc golf."
// Rules only, no drawing, so check.mjs can run it. activities.js throws, draws what is lying in them and lets you take it out again.
import { COURSES } from './venues.js';
import * as world from './world.js';
import { basket, BASKET, step } from './throws.js';

export const EACH = 6, REACH = 1.8;               // discs one basket shows, the oldest gone first; m from which you take them out
const { height } = world, BIN = 40, bins = new Map(), key = (x, z) => `${Math.floor(x / BIN)},${Math.floor(z / BIN)}`;
let all = null;
const sort = () => { all = COURSES.flatMap(c => c.holes.map(h => h.basket)); for (const b of all) { const k = key(...b); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(b); } };
// The basket within a couple of steps of here, [x, z], or null. (Sorted once: the courses are all laid before anybody can throw.)
export function basketBy(x, z, r = 1.2) {
  if (!all) sort();
  for (const dx of [-r, r]) for (const dz of [-r, r]) { const b = bins.get(key(x + dx, z + dz))?.find(b => Math.hypot(b[0] - x, b[1] - z) < r); if (b) return b; }
  return null;
}
// The basket you are facing, for a putt: the one nearest the way you look, no farther than reach and no more than wide (radians) to a side. { at, d } or null.
export function ahead(x, z, yaw, reach = 20, wide = 0.3) {
  if (!all) sort();
  let best = null;
  for (const at of all) {
    const dx = at[0] - x, dz = at[1] - z; if (Math.abs(dx) > reach || Math.abs(dz) > reach) continue;
    const d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - yaw, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (d > 1 && d <= reach && off < wide && !(best?.off <= off)) best = { at, d, off };
  }
  return best;
}
// The power that takes a disc from there to the middle of the chains, or null if nothing does. go(power) launches one.
export function reaches(go, at, d) {
  const chains = height(...at) + 1.05, pass = power => { const p = go(power), x = p.x, z = p.z; for (let k = 0; k < 900 && !p.landed && !step(p, 1 / 120, world); k++) if (Math.hypot(p.x - x, p.z - z) >= d) return p.y; return -Infinity; };
  if (pass(1) < chains) return null;
  let lo = 0, hi = 1; for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; if (pass(mid) < chains) lo = mid; else hi = mid; }
  return sinks(go, at, d, hi) ?? hi;
}
// The middle of the powers round `near` that really go in, or null if none does. The height at the pole alone is not enough: a soft putt falls steeply and meets the band on the way to it, and from 40 ft the power for the middle of the chains flies out of them.
export function sinks(go, at, d, near) {
  const y = height(...at); let run = [], best = [];
  for (let k = -10; k <= 11; k++) {
    const power = near + k * 0.015; if (power < 0.03 || power > 1) continue;
    const p = go(power); let into = false;
    for (let n = 0; n < 700 && !p.done; n++) { const was = [p.x, p.y, p.z]; step(p, 1 / 120, world); const hit = basket(p, was, at[0], y, at[1]); if (hit) { into = hit === 'chains'; break; } if (p.y < y - 0.2 && p.vy < 0) break; }
    if (into) { run.push(power); if (run.length > best.length) best = run; } else run = [];
  }
  return best[best.length >> 1] ?? null;                        // one that was thrown and went in, not a power between two of them
}
// A step of a disc in the air, from was: { hit, at } as throws.js basket() has it, or null.
export function strikes(d, was) {
  if (d.done || d.slide) return null;
  const at = basketBy(d.x, d.z), hit = at && basket(d, was, at[0], height(...at), at[1]);
  return hit ? { hit, at } : null;
}
// Where the nth disc in a basket lies: a loose stack in the tray. [x, y, z, how it is turned]
export const lies = ([x, z], n) => { const a = n * 2.4 + 0.6; return [x + Math.sin(a) * 0.13, height(x, z) + BASKET.tray + 0.045 + n * 0.024, z + Math.cos(a) * 0.13, a]; };
