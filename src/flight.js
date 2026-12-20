// Hang gliding with no drawing (Finn, 2026-12-20: "a hang glider kind of option would be really, really cool"): the glider
// as a point with an airspeed, a bank and a sink rate off a polar, ridge lift where the wind blows up a slope, and the
// landing. flying.js draws and runs it; check.mjs flies every launch.
//   Stick forward is faster and steeper, back is slower and floatier; left and right bank it, and the bank turns it.
export const GLIDER = { slow: 8, trim: 11, fast: 19, sink: 0.95, best: 9.5, k: 0.03, bank: 0.75, clear: 0.9 };
// Sink through the air at an airspeed, wings level, m/s: least near 9.5 m/s, 1.0 at trim (about 11 to 1), 3.7 flat out (5 to 1).
export const sinkAt = v => GLIDER.sink + GLIDER.k * (v - GLIDER.best) ** 2;
// How fast the air is going up at a place: the wind's push up (or down) the slope under it, fading out by 90 m over the
// ground. A hill facing a 5 m/s wind at 20% gives 1 m/s: enough to hold a slow glider up along it.
export function ridgeLift(wind, x, z, y, height) {
  const h = height(x, z), agl = y - h;
  if (agl > 90 || (!wind[0] && !wind[1])) return 0;
  const up = wind[0] * (height(x + 8, z) - height(x - 8, z)) / 16 + wind[1] * (height(x, z + 8) - height(x, z - 8)) / 16;
  return Math.max(-2, Math.min(3, up)) * Math.max(0, 1 - agl / 90);
}
export const createGlide = (x, z, y, heading) => ({ x, z, y, heading, v: GLIDER.trim, bank: 0, vy: -1, t: 0, dist: 0, from: [x, z], top: y, landed: false });
// A step of flight. input: { pitch: -1 (bar out, slow) to 1 (bar in, fast), roll: -1 to 1 (right positive) }; wind [x, z] m/s;
// height(x, z) the ground; half the map's half-width (the glider is turned back at its edge). Sets g.landed on touching down.
export function stepGlide(g, dt, input, wind, height, half = Infinity) {
  if (g.landed) return g;
  const G = GLIDER, p = Math.max(-1, Math.min(1, input.pitch || 0)), r = Math.max(-1, Math.min(1, input.roll || 0));
  const want = p >= 0 ? G.trim + (G.fast - G.trim) * p : G.trim + (G.trim - G.slow) * p;
  g.v += (want - g.v) * Math.min(1, dt * 1.2);
  g.bank += (r * G.bank - g.bank) * Math.min(1, dt * 2.5);
  g.heading -= 9.81 * Math.tan(g.bank) / g.v * dt;
  const edge = Math.max(Math.abs(g.x), Math.abs(g.z)) - (half - 60);
  if (edge > 0) {                                       // out by the edge of the map: eased round toward the middle
    const home = Math.atan2(-g.x, -g.z), off = Math.atan2(Math.sin(home - g.heading), Math.cos(home - g.heading));
    g.heading += Math.sign(off) * Math.min(Math.abs(off), dt * Math.min(1.5, edge / 30));
  }
  const lift = ridgeLift(wind, g.x, g.z, g.y, height);
  g.lift = lift;
  g.vy += (lift - sinkAt(g.v) / Math.cos(g.bank) ** 1.5 - g.vy) * Math.min(1, dt * 2);
  const vx = Math.sin(g.heading) * g.v + wind[0], vz = Math.cos(g.heading) * g.v + wind[1];
  g.x = Math.max(-half + 5, Math.min(half - 5, g.x + vx * dt)); g.z = Math.max(-half + 5, Math.min(half - 5, g.z + vz * dt));
  g.y += g.vy * dt;
  g.t += dt; g.dist += Math.hypot(vx, vz) * dt; g.ground = Math.hypot(vx, vz);
  const floor = height(g.x, g.z) + G.clear;
  if (g.y <= floor) { g.y = floor; g.landed = true; }
  return g;
}
