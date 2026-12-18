// Mini golf: nine holes on felt with timber rails, and the ball that rolls on them. Plain data and maths,
// no rendering and no map, so check.mjs can play every hole. venues.js finds the course a plot; activities.js
// draws it and reads the buttons.
//
// The feel is taken from Finn's Tiki Golf rebuild (its physics.js, measured frame by frame): the ball loses a
// constant amount of speed per second right down to a stop, feels 5/7 of the slope's pull (a rolling solid
// ball), keeps 0.9 of its speed off a rail and all of it along the rail, and a bumper kicks it out at 1.25
// times the speed it came in with, never less than a set kick. The swing is a power meter that runs up and down.
// Its numbers are in cm and sized for 20-30 m holes; these are in metres and sized for real mini golf lanes.
//
// Each hole is in its own frame: u across (metres, right positive), v along from the tee end (0) to the back.
// A heading (yaw) of 0 points along +v, and a larger yaw turns toward +u.

export const BALL_R = 0.03;        // a bit bigger than a real ball (21 mm) so it can be seen from behind
export const CUP_R = 0.06;         // the cup (a real one is 54 mm)
export const MAX_SPEED = 4.6;      // m/s at a full meter: about 17 m of roll on flat felt
export const METER_SWEEP = 1.3;    // s from empty to full, as Tiki Golf's
const G = 9.81 * 5 / 7;            // the slope's pull on a rolling solid ball
const ROLL = 0.62, SAND = 3.2;     // m/s² lost rolling on felt, and in a sand trap
const RAIL = 0.9, RAIL_T = 0.035;  // speed kept off a rail; half a rail's thickness
const KICK = 1.25, KICK_MIN = 1.3; // a tyre bumper: 1.25 times the speed in, at least this
const STOP = 0.04, HOLD = 0.4;     // below this speed, on ground steeper than this pull (m/s²) can't hold, it rests
const CAPTURE = 1.55;              // m/s: slower than this over the cup's middle drops; faster lips out
const PIPE_MAX = 2.8;              // m/s: faster than this rolls over a pipe's mouth
const MAX_ROLL = 30;               // s: a ball still going after this is stopped where it is

const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

// The holes. outline: the felt, railed all round. walls: rails inside it. tyres: bumpers. hills: bumps (h > 0)
// and dips (h < 0); mesas: flat-topped rises; rollers: a row of humps across the lane; tilt: the whole lane
// leaning [per m across, per m along]. water costs a stroke; sand drags. crank: two arms on a hub turning
// at w rad/s. pipe: a mouth that swallows a slow ball and lets it out at the exit.
export const GOLF = [
  { name: 'Spoke', par: 2, outline: rect(-0.6, 0, 0.6, 8), tee: [0, 0.7], cup: [0.15, 7.1],
    hills: [{ u: -0.05, v: 4, r: 0.9, h: 0.05 }], blurb: 'A straight one with a hump in the middle' },
  { name: 'Dogleg', par: 2, outline: [[-1.6, 0], [-0.4, 0], [-0.4, 6.4], [1.8, 6.4], [1.8, 8], [-1.6, 8]], tee: [-1, 0.7], cup: [1.25, 7.2],
    blurb: 'Bank it off the back rail round the corner' },
  { name: 'Old Tyres', par: 3, outline: [[-1.5, 0], [1.5, 0], [1.5, 8.2], [0.8, 9], [-0.8, 9], [-1.5, 8.2]], tee: [0, 0.7], cup: [0, 8],
    tyres: [{ u: -0.75, v: 4.6, r: 0.24 }, { u: 0.75, v: 4.6, r: 0.24 }, { u: 0, v: 6.2, r: 0.24 }], blurb: 'Three old tyres, and they kick' },
  { name: 'The Crank', par: 3, outline: rect(-0.7, 0, 0.7, 10.5), tee: [0, 0.7], cup: [0.3, 9.6],
    crank: { u: 0, v: 5.2, len: 0.55, w: 1.6, hub: 0.06 }, blurb: 'Time it past the crank arms' },
  { name: 'Pump Track', par: 2, outline: rect(-0.65, 0, 0.65, 10.5), tee: [0, 0.7], cup: [0, 9.6],
    rollers: [{ v0: 2, wl: 1.6, n: 4, amp: 0.08 }], blurb: 'Four rollers: too soft and it sits in a dip' },
  { name: 'The Pond', par: 3, outline: rect(-1.8, 0, 1.8, 9.5), tee: [0.6, 0.7], cup: [0.1, 8.3],
    water: [{ u: -0.5, v: 4.6, r: 1.15 }], sand: [{ u: 0.95, v: 7.6, r: 0.45 }], blurb: 'Round the pond, short of the sand' },
  { name: 'Culvert', par: 3, outline: rect(-1.75, 0, 1.75, 10), tee: [0, 0.7], cup: [-1, 8.6],
    walls: [[[-1.75, 5.2], [1, 5.2]]], pipe: { u: -1.1, v: 4.2, r: 0.11, out: [-1.1, 5.75], yaw: 0.05, speed: 1.55 },
    blurb: 'The long way round, or down the pipe' },
  { name: 'Mesa', par: 3, outline: rect(-1.2, 0, 1.2, 10), tee: [0, 0.7], cup: [0, 7],
    mesas: [{ u: 0, v: 7, r: 0.85, h: 0.2, edge: 0.7 }], hills: [{ u: 0, v: 7, r: 0.4, h: -0.025 }], blurb: 'Up onto the top and stop there' },
  { name: 'Switchback', par: 3, outline: rect(-1.8, 0, 1.8, 11.5), tee: [-1, 0.7], cup: [-1.1, 10.3],
    walls: [[[-1.8, 3.6], [0.9, 3.6]], [[1.8, 7.4], [-0.9, 7.4]]], tyres: [{ u: 0, v: 5.5, r: 0.2 }], tilt: [0.012, 0],
    blurb: 'Zigzag up a lane that leans left' },
];
export const GOLF_PAR = GOLF.reduce((n, h) => n + h.par, 0);

// Every rail as a segment, and the lane's size.
for (const h of GOLF) {
  const o = h.outline;
  h.rails = [...o.map((p, i) => [p, o[(i + 1) % o.length]]), ...(h.walls ?? [])];
  h.min = [Math.min(...o.map(p => p[0])), Math.min(...o.map(p => p[1]))];
  h.max = [Math.max(...o.map(p => p[0])), Math.max(...o.map(p => p[1]))];
}

// ---- The ground ----
export function heightAt(h, u, v) {
  let y = 0;
  for (const b of h.hills ?? []) { const d = Math.hypot(u - b.u, v - b.v); if (d < b.r) y += b.h * (1 + Math.cos(Math.PI * d / b.r)) / 2; }
  for (const m of h.mesas ?? []) { const d = Math.hypot(u - m.u, v - m.v); y += d < m.r ? m.h : d < m.r + m.edge ? m.h * (1 + Math.cos(Math.PI * (d - m.r) / m.edge)) / 2 : 0; }
  for (const r of h.rollers ?? []) if (v > r.v0 && v < r.v0 + r.wl * r.n) y += r.amp * (1 - Math.cos(2 * Math.PI * (v - r.v0) / r.wl)) / 2;
  if (h.tilt) y += h.tilt[0] * u + h.tilt[1] * v;
  return y;
}
const slope = (h, u, v) => [(heightAt(h, u + 0.005, v) - heightAt(h, u - 0.005, v)) / 0.01, (heightAt(h, u, v + 0.005) - heightAt(h, u, v - 0.005)) / 0.01];
export const inside = (h, u, v) => {
  let inn = false;
  for (const [[au, av], [bu, bv]] of h.rails.slice(0, h.outline.length)) if ((av > v) !== (bv > v) && u < au + (v - av) * (bu - au) / (bv - av)) inn = !inn;
  return inn;
};
const inCircle = (list, u, v) => list?.find(c => Math.hypot(u - c.u, v - c.v) < c.r);
// What the felt is at a spot: 'water', 'sand' or 'felt' (for drawing it too).
export const surface = (h, u, v) => inCircle(h.water, u, v) ? 'water' : inCircle(h.sand, u, v) ? 'sand' : 'felt';
// The crank's bar at time t: its two ends.
export function crankBar(h, t) {
  const c = h.crank, a = c.w * t, du = Math.sin(a) * c.len, dv = Math.cos(a) * c.len;
  return [[c.u - du, c.v - dv], [c.u + du, c.v + dv]];
}

// ---- The ball ----
export const ballAt = (h, [u, v]) => ({ u, v, vu: 0, vv: 0, state: 'rest', rest: [u, v], time: 0, lip: false, pipe: 0 });
// Hits it toward yaw at power 0..1 of a full meter.
export function hit(ball, yaw, power) {
  const s = Math.max(0, Math.min(1, power)) * MAX_SPEED;
  Object.assign(ball, { vu: Math.sin(yaw) * s, vv: Math.cos(yaw) * s, state: 'roll', time: 0, lip: false, rest: [ball.u, ball.v] });
}

// Pushes the ball out of the segment a-b (moving at velocity vel(point) if it moves) and bounces it.
// Returns the speed it hit at, or 0.
function bounce(ball, [au, av], [bu, bv], reach, keep, vel) {
  const eu = bu - au, ev = bv - av, len2 = eu * eu + ev * ev || 1e-9;
  const s = Math.max(0, Math.min(1, ((ball.u - au) * eu + (ball.v - av) * ev) / len2));
  const cu = au + eu * s, cv = av + ev * s, du = ball.u - cu, dv = ball.v - cv, d = Math.hypot(du, dv);
  if (d >= reach) return 0;
  const nu = d > 1e-9 ? du / d : -ev / Math.sqrt(len2), nv = d > 1e-9 ? dv / d : eu / Math.sqrt(len2);
  ball.u = cu + nu * reach; ball.v = cv + nv * reach;
  const [wu, wv] = vel ? vel(cu, cv) : [0, 0];
  const ru = ball.vu - wu, rv = ball.vv - wv, rn = ru * nu + rv * nv;
  if (rn >= 0) return 0;
  ball.vu = ru - (1 + keep) * rn * nu + wu;
  ball.vv = rv - (1 + keep) * rn * nv + wv;
  return -rn;
}

// Moves the ball on by dt seconds; t is the hole's clock (for the crank). Returns what happened, for the
// sounds: a list of 'rail', 'tyre', 'crank', 'lip', 'pipe', 'out' (of the pipe), 'cup', 'water', 'rest'.
export function roll(ball, h, dt, t = 0) {
  const ev = [];
  if (ball.state === 'pipe') {
    if ((ball.pipe -= dt) > 0) return ev;
    const p = h.pipe;
    Object.assign(ball, { u: p.out[0], v: p.out[1], vu: Math.sin(p.yaw) * p.speed, vv: Math.cos(p.yaw) * p.speed, state: 'roll' });
    ev.push('out');
  }
  if (ball.state !== 'roll') return ev;
  const n = Math.max(1, Math.ceil(Math.hypot(ball.vu, ball.vv) * dt / 0.008));
  const k = dt / n;
  for (let i = 0; i < n && ball.state === 'roll'; i++) {
    const now = t + k * (i + 1);
    const [gu, gv] = slope(h, ball.u, ball.v), pull = G * Math.hypot(gu, gv);
    ball.vu -= G * gu * k; ball.vv -= G * gv * k;
    const sp = Math.hypot(ball.vu, ball.vv), drag = surface(h, ball.u, ball.v) === 'sand' ? SAND : ROLL;
    if (sp > 0) { const f = Math.max(0, sp - drag * k) / sp; ball.vu *= f; ball.vv *= f; }
    ball.u += ball.vu * k; ball.v += ball.vv * k;
    // Rails, tyres, the crank.
    for (const [a, b] of h.rails) if (bounce(ball, a, b, BALL_R + RAIL_T, RAIL) > 0.15) ev.push('rail');
    for (const y of h.tyres ?? []) {
      const du = ball.u - y.u, dv = ball.v - y.v, d = Math.hypot(du, dv), reach = y.r + BALL_R;
      if (d >= reach) continue;
      const nu = du / d, nv = dv / d, vn = ball.vu * nu + ball.vv * nv;
      ball.u = y.u + nu * reach; ball.v = y.v + nv * reach;
      if (vn >= 0) continue;
      const out = Math.min(MAX_SPEED, Math.max(-vn * KICK, -vn > 0.15 ? KICK_MIN : -vn * RAIL));
      ball.vu += (-vn + out) * nu; ball.vv += (-vn + out) * nv;
      ev.push('tyre');
    }
    if (h.crank) {
      const c = h.crank, [a, b] = crankBar(h, now);
      // A point s along the bar from the hub moves at w * s, square to the bar.
      const spin = (pu, pv) => [c.w * (pv - c.v), -c.w * (pu - c.u)];
      if (bounce(ball, a, b, BALL_R + 0.02, 0.7, spin) > 0.1) ev.push('crank');
      if (bounce(ball, [c.u, c.v], [c.u, c.v], BALL_R + c.hub, RAIL) > 0.1) ev.push('crank');
    }
    // The cup: slow enough over it, it drops; too fast, it lips out, turned off its line.
    const cd = Math.hypot(ball.u - h.cup[0], ball.v - h.cup[1]), sp2 = Math.hypot(ball.vu, ball.vv);
    if (cd < CUP_R) {
      if (sp2 < CAPTURE * (1 - 0.35 * (cd / CUP_R) ** 2)) { Object.assign(ball, { u: h.cup[0], v: h.cup[1], vu: 0, vv: 0, state: 'holed' }); ev.push('cup'); break; }
      if (!ball.lip) {
        ball.lip = true;
        const side = Math.sign((ball.u - h.cup[0]) * ball.vv - (ball.v - h.cup[1]) * ball.vu) || 1, turn = side * 0.5 * cd / CUP_R, c = Math.cos(turn), s = Math.sin(turn);
        [ball.vu, ball.vv] = [(ball.vu * c + ball.vv * s) * 0.8, (-ball.vu * s + ball.vv * c) * 0.8];
        ev.push('lip');
      }
    } else if (cd > CUP_R + BALL_R) ball.lip = false;
    if (h.pipe && Math.hypot(ball.u - h.pipe.u, ball.v - h.pipe.v) < h.pipe.r && sp2 < PIPE_MAX) {
      Object.assign(ball, { state: 'pipe', pipe: 0.7, vu: 0, vv: 0, u: h.pipe.u, v: h.pipe.v }); ev.push('pipe'); break;
    }
    if (surface(h, ball.u, ball.v) === 'water') { ball.state = 'water'; ev.push('water'); break; }
    if (!inside(h, ball.u, ball.v)) { ball.state = 'water'; ev.push('lost'); break; }   // squeezed through a rail: can't happen, but costs a stroke if it does
    if (Math.hypot(ball.vu, ball.vv) < STOP && pull < HOLD) { ball.vu = ball.vv = 0; ball.state = 'rest'; ev.push('rest'); break; }
  }
  if (ball.state === 'roll' && (ball.time += dt) > MAX_ROLL) { ball.vu = ball.vv = 0; ball.state = 'rest'; ev.push('rest'); }
  return ev;
}

// Plays one shot to its end: the ball as it finishes ('rest', 'holed' or 'water'), the clock, and, if asked, its
// path as [u, v] every few hundredths of a second. For the shot guide and for check.mjs.
export function play(h, from, yaw, power, t0 = 0, opts = {}) {
  const ball = ballAt(h, from), dt = 1 / 120, pts = opts.path ? [[...from]] : null;
  hit(ball, yaw, power);
  let t = t0, k = 0, hits = 0;
  while (ball.state === 'roll' || ball.state === 'pipe') {
    const ev = roll(ball, h, dt, t);
    t += dt;
    if (pts && ++k % 3 === 0) pts.push([ball.u, ball.v]);
    if (opts.stopAt && ev.some(e => e === 'rail' || e === 'tyre' || e === 'crank') && ++hits >= opts.stopAt) break;
    if (opts.maxLen && pts && pts.length >= opts.maxLen) break;
    if (t - t0 > MAX_ROLL + 2) break;
  }
  pts?.push([ball.u, ball.v]);
  return { ball, t, pts };
}
