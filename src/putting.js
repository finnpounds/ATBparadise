// A putt goes where you point (Finn, 2026-12-29: "The disk doesn't go where the target goes ... you can just shoot straight at the basket with it, and it just doesn't go when you're super close. So maybe some kind of like a putting view"). Rules only, no drawing, so check.mjs can run it.
// Within PUTT of a basket the target on the screen is where the disc arrives, pulled to the mark: the arm finds the line and the loft for it, the lean and the wind counted in. How hard is yours: less than the mark drops short, more sails long. (docs/golf.md, "Putting")
import { basket, launch, step } from './throws.js';

export const PUTT = 20, MARK = 0.62;                        // m; how far the pull is at the right power: the same place from any distance, so the hand learns it (a guess)
const OPEN = { height: () => -1e4, blocked: () => false, surfaceAt: () => 'grass', HALF: 1e6 };
const paceFor = d => 11 + 0.4 * d;                          // m/s a putt from d metres leaves at: firm enough to go nearly straight at what you point at (a guess)
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
// from, to: [x, y, z], the hand and the point aimed at. o: { bank, hand, wind } as launch has it. { yaw, pitch, power } of the throw that passes through `to`.
export function sight(from, to, g, o = {}) {
  const dx = to[0] - from[0], dz = to[2] - from[2], d = Math.max(0.5, Math.hypot(dx, dz)), want = Math.atan2(dx, dz), full = launch('disc', 0, 0, 0, 0, 0, 1, g, { ...o, arm: 0 }).vz;
  const power = Math.min(0.9, (paceFor(d) / full) ** 2); let yaw = want, pitch = Math.atan2(to[1] - from[1], d) + 0.05;
  for (let i = 0; i < 9; i++) {
    const p = launch('disc', ...from, yaw, pitch, power, g, { ...o, arm: 0 }); let was = p, along = 0, k = 0;
    for (; k < 900; k++) { was = { x: p.x, y: p.y, z: p.z, s: along }; step(p, 1 / 120, OPEN); along = (p.x - from[0]) * Math.sin(want) + (p.z - from[2]) * Math.cos(want); if (along >= d || p.done) break; }
    const u = along > was.s ? Math.min(1, (d - was.s) / (along - was.s)) : 1, x = was.x + (p.x - was.x) * u, y = was.y + (p.y - was.y) * u, z = was.z + (p.z - was.z) * u;
    const side = Math.max(-0.3, Math.min(0.3, turn(want - Math.atan2(x - from[0], z - from[2])))), up = Math.max(-0.2, Math.min(0.2, (to[1] - y) / d));
    if (Math.abs(side) * d < 0.01 && Math.abs(up) * d < 0.01) break;
    yaw += side; pitch = Math.max(-1.2, Math.min(1.1, pitch + up * 0.9));
  }
  return { yaw, pitch, power };
}
// What a pull of u (0 to 1) throws at. Gently, so that from 25 ft an eighth of the pull either side still goes in, and from 65 ft a twenty-fifth.
export const powerOf = (s, u) => Math.min(1, s.power * Math.sqrt(Math.max(0, u) / MARK));
export const putt = (from, s, u, g, o = {}) => launch('disc', ...from, s.yaw, s.pitch, powerOf(s, u), g, { ...o, arm: 0 });
// What a putt does at the basket at [x, z], y its ground: 'chains', another word of basket()'s, 'short' of it or 'long'.
export function ends(p, at, y, world) {
  const D = Math.hypot(at[0] - p.x, at[1] - p.z), x0 = p.x, z0 = p.z;
  for (let n = 0; n < 1500 && !p.done && !p.landed; n++) { const was = [p.x, p.y, p.z]; step(p, 1 / 240, world); const hit = basket(p, was, at[0], y, at[1]); if (hit) return hit; if (Math.hypot(p.x - x0, p.z - z0) > D + 0.6) return 'long'; }
  return 'short';
}
// The pulls that go in, [least, most], round the mark; null when the target is not on the chains or something is in the way.
export function good(from, s, g, o, at, y, world) {
  const into = u => ends(putt(from, s, u, g, o), at, y, world) === 'chains', STEP = 0.02;
  if (!into(MARK)) return null;
  let lo = MARK, hi = MARK; while (lo > STEP && into(lo - STEP)) lo -= STEP; while (hi < 1 && into(hi + STEP)) hi += STEP;
  return [lo, Math.min(1, hi)];
}
// How far up the pole to point to begin with: the middle of the chains, or lower where the line down to them is so steep that it would meet the band, or higher where the bank above the basket is in the way of that.
export const MIDDLE = 1.05;
export const startAt = (from, g, o, at, y, world) => [MIDDLE, 0.97, 0.89, 0.81, 0.74, 1.16, 1.25, 1.33].find(up => good(from, sight(from, [at[0], y + up, at[1]], g, o), g, o, at, y, world)) ?? MIDDLE;
