// The hang glider folded away in the air and opened again, with no drawing (Finn, 2026-12-24: "cancel the hang glide at any point and then pop the
// glider back up"). Folded, you fall with the bike on its lines: gravity, the air's drag, and what your body can do with the air going by, which
// turns you and slides you along but never holds you up. Opened, the wing takes the speed you fell with, less a good share, and pulls out of the
// dive. Leave it too late and it opens by itself in time (`mustOpen`; Claude's idea, so it is never a crash). flight.js flies the glider,
// flying.js runs and draws all this, check.mjs drops from every height.
import { GLIDER, createGlide, stepGlide } from './flight.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
// m/s fallen at flat out, spread wide, and head down; `slide`: the g's of sideways push at full fall speed; `turn` rad/s. A skydiver's 54 m/s belly to earth
// is real, the rest guesses. `keep` of the speed is left once the wing is open, `most` m/s at most; `open`, s it takes to catch; `spare`, m left under
// you when it opens by itself; `least`, s folded before it can open again.
export const FALL = { term: 54, wide: 44, head: 72, slide: 0.45, turn: 1.8, keep: 0.8, most: 24, open: 1.4, spare: 9, least: 0.45 };

// A flight begun with no wing out: from any place, at any speed (m/s, over the ground).
export function createFall({ x, y, z, heading, vx = 0, vy = 0, vz = 0 }, wind = [0, 0]) {
  const g = createGlide(x, z, y, heading);
  g.fall = { t: 0, u: [vx - wind[0], vy, vz - wind[1]], yaw: 0, dive: 0, wide: 0, top: 0 };
  Object.assign(g, { path: 0, air: 0, v: Math.hypot(...g.fall.u), vy, gx: vx, gz: vz, ground: Math.hypot(vx, vz), lift: 0, warm: 0 });
  return g;
}
// The wing folded: you go on as fast as you were going.
export function foldWing(g, wind) {
  g.fall = { t: 0, u: [(g.gx ?? 0) - wind[0], g.vy, (g.gz ?? 0) - wind[1]], yaw: 0, dive: 0, wide: 0, top: 0 };
  g.opening = null; g.lift = g.warm = 0;
}
// A step of falling. input as the glider's: forward goes head down, faster; back spreads you wide, slower; left and right turn you.
export function stepFall(g, dt, input, wind, height, half = Infinity) {
  if (g.landed) return g;
  const q = g.fall, u = q.u, p = clamp(input.pitch || 0, -1, 1), r = clamp(input.roll || 0, -1, 1), ease = Math.min(1, dt * 3);
  q.dive += (Math.max(0, p) - q.dive) * ease; q.wide += (Math.max(0, -p) - q.wide) * ease;
  q.yaw += (r * FALL.turn - q.yaw) * Math.min(1, dt * 3.5);
  g.bank += (r * 0.55 - g.bank) * Math.min(1, dt * 4);
  g.heading -= q.yaw * dt;
  const edge = Math.max(Math.abs(g.x), Math.abs(g.z)) - (half - 60);
  if (edge > 0) { const home = Math.atan2(-g.x, -g.z), off = Math.atan2(Math.sin(home - g.heading), Math.cos(home - g.heading)); g.heading += Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.5, edge / 30)); }
  const V = Math.hypot(...u) || 1e-6, term = FALL.term + (FALL.head - FALL.term) * q.dive - (FALL.term - FALL.wide) * q.wide, bite = (V / FALL.term) ** 2 * 9.81;
  // The push along the way you face, square to the way you are going, so it does no work.
  const way = [Math.sin(g.heading), 0, Math.cos(g.heading)], along = (way[0] * u[0] + way[2] * u[2]) / V, push = bite * FALL.slide * (0.45 + 0.55 * q.dive - 0.45 * q.wide);
  const drag = 9.81 * V / term ** 2;
  for (let i = 0; i < 3; i++) u[i] += ((way[i] - along * u[i] / V) * push - u[i] * drag - (i === 1 ? 9.81 : 0)) * dt;
  g.gx = u[0] + wind[0]; g.gz = u[2] + wind[1]; g.vy = u[1]; g.v = Math.hypot(...u); g.ground = Math.hypot(g.gx, g.gz);
  g.x = clamp(g.x + g.gx * dt, -half + 5, half - 5); g.z = clamp(g.z + g.gz * dt, -half + 5, half - 5); g.y += g.vy * dt;
  g.t += dt; q.t += dt; q.top = Math.max(q.top, -g.vy); g.dist += g.ground * dt;
  const floor = height(g.x, g.z) + GLIDER.clear;
  if (g.y <= floor) { g.y = floor; g.landed = true; }
  return g;
}
// The wing opened: a glide from here, nose along the way you were going as far as a glider can point, slower. What it was going besides (`carry`) dies away as
// the cloth takes the load, so nothing jumps.
export function openWing(g, saved = false) {
  g.saved = saved;
  const u = g.fall.u, V = Math.hypot(...u) || 1e-6;
  g.v = Math.max(GLIDER.slow * 0.8, Math.min(FALL.most, V * FALL.keep));
  g.path = clamp(Math.asin(clamp(u[1] / V, -1, 1)), -GLIDER.steep, GLIDER.zoom); g.air = 0;
  const along = g.v * Math.cos(g.path);
  g.opening = { t: 0, carry: [u[0] - Math.sin(g.heading) * along, u[1] - g.v * Math.sin(g.path), u[2] - Math.cos(g.heading) * along], fell: g.fall };
  g.fall = null;
}
// A step of the glide, with what is left of the fall in it. Pulling out, the stick can't push it on down into the ground; nor, where it had to open by
// itself (`saved`), until the stick has been let go once: still held forward from the fall, it would fly you straight in.
export function stepOpen(g, dt, input, wind, height, half, air) {
  const o = g.opening;
  if (g.saved && !((input.pitch || 0) > 0.1) && !o) g.saved = false;
  if ((g.saved || o) && (input.pitch || 0) > 0) input = { ...input, pitch: 0 };
  stepGlide(g, dt, input, wind, height, half, air);
  if (!o || g.landed) return g;
  o.t += dt;
  const k = 1 - smooth(o.t / FALL.open), [cx, cy, cz] = o.carry.map(c => c * k);
  g.x += cx * dt; g.y += cy * dt; g.z += cz * dt; g.vy += cy; g.gx += cx; g.gz += cz; g.ground = Math.hypot(g.gx, g.gz);
  const floor = height(g.x, g.z) + GLIDER.clear;
  if (g.y <= floor) { g.y = floor; g.landed = true; }
  if (o.t >= FALL.open && g.path > -0.12) g.opening = null;
  return g;
}
// The least height left under you if the wing were opened `wait` s from now and you did nothing.
export function leastLeft(g, wind, height, wait = 0) {
  const c = { ...g, landed: false, fall: g.fall && { ...g.fall, u: [...g.fall.u] }, opening: null };
  let least = Infinity;
  const look = () => { least = Math.min(least, c.y - GLIDER.clear - height(c.x, c.z)); return c.landed; };
  if (!c.fall) foldWing(c, wind);
  for (let t = 0; t < wait; t += 0.05) { stepFall(c, 0.05, {}, wind, height); if (look()) return least; }
  openWing(c);
  for (let t = 0; t < 5 && c.opening; t += 1 / 15) { stepOpen(c, 1 / 15, {}, wind, height); if (look()) break; }
  return least;
}
// Whether it has to open now. Nothing to work out until the ground is within what the fastest fall needs.
export const mustOpen = (g, wind, height) => g.y - height(g.x, g.z) < 20 + 2.2 * -Math.min(0, g.vy) + 40 && leastLeft(g, wind, height) < FALL.spare;
// Whether there is room to fold it here: a moment's fall, and still time to open.
export const mayFold = (g, wind, height) => leastLeft(g, wind, height, FALL.least + 0.15) > FALL.spare;
