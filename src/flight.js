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
// air(x, z, y): more lift from elsewhere (thermals), m/s, or none.
export function stepGlide(g, dt, input, wind, height, half = Infinity, air = null) {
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
  const ridge = ridgeLift(wind, g.x, g.z, g.y, height), warm = air ? air(g.x, g.z, g.y) : 0, lift = ridge + warm;
  g.lift = ridge; g.warm = warm;
  g.vy += (lift - sinkAt(g.v) / Math.cos(g.bank) ** 1.5 - g.vy) * Math.min(1, dt * 2);
  const vx = Math.sin(g.heading) * g.v + wind[0], vz = Math.cos(g.heading) * g.v + wind[1];
  g.x = Math.max(-half + 5, Math.min(half - 5, g.x + vx * dt)); g.z = Math.max(-half + 5, Math.min(half - 5, g.z + vz * dt));
  g.y += g.vy * dt;
  g.t += dt; g.dist += Math.hypot(vx, vz) * dt; g.ground = Math.hypot(vx, vz);
  const floor = height(g.x, g.z) + G.clear;
  if (g.y <= floor) { g.y = floor; g.landed = true; }
  return g;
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
const SKY_SUN = { clear: 1, fair: 1, high: 0.8, grey: 0.3, fog: 0.2, rain: 0 };
// How strong the sun makes thermals now, 0 to 1: hour of the day (12.5 with day and night off), the weather's sky.
export const thermalSun = (hour, sky = 'fair') => smooth(8.5, 11.5, hour) * (1 - smooth(16, 18.5, hour)) * (SKY_SUN[sky] ?? 1);
// How readily ground of a kind sets one off: bare rock and sand bake, towns and fields are good, woods poor, water none.
const KICK = { rock: 1, slickrock: 1, beach: 0.9, road: 0.85, gravel: 0.8, sparse: 0.8, grass: 0.6, dirt: 0.5, marsh: 0.2, mud: 0.2, ice: 0.1, water: 0 };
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
