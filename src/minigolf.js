// Mini golf: what a hole can be made of, and the ball that rolls on it. Plain maths, no rendering and no map, so
// check.mjs can play every hole. The holes themselves are in golfcourses.js, a course of its own for each place;
// venues.js finds a course its plot; activities.js draws it (golfMesh.js) and reads the buttons.
//
// The ball is Tiki Golf's (Finn's rebuild, its physics.js, measured frame by frame), at a third of the size: its ball is
// 9.1 cm, this one 3, and every speed, drag and pull is scaled by the same third (TIKI), so a shot here takes as long
// and looks the same as that one does there. Two numbers are not its: a full shot leaves 1.56 times as fast (Finn, 2027-01-01:
// "a higher end on power") and the felt drags 1.8 times as hard (Finn, 2026-12-23: "harder shot and slower greens"), so the
// ball sets off quicker and stops sooner. It loses a constant amount of speed a second right down to a stop, feels
// 0.76 of the slope's pull, keeps 0.9 of its speed off a rail and all of it along the rail, bounces up at 0.45 of what
// it lands with, and a bumper kicks it out at 1.25 times the speed it came in with, never less than a set kick.
// The cup is not its: a real hole the ball falls into (Finn, 2027-01-01: "better hole physics (actual hole)"). See inCup.
// The swing is a power meter that runs up and down.
//
// Each hole is in its own frame: u across (metres, right positive), v along from the tee end (0) to the back.
// A heading (yaw) of 0 points along +v, and a larger yaw turns toward +u.

export const BALL_R = 0.03;        // a bit bigger than a real ball (21 mm) so it can be seen from behind
const TIKI = BALL_R / 9.13;        // metres here to one of its units
export const CUP_R = 30 * TIKI;    // the cup's radius, 10 cm: wide for the ball, since the ball runs far past a miss
export const CUP_DEEP = 0.11;      // and how deep it is
const PIN_R = 0.006;               // the flagstick in the middle of it
export const MAX_SPEED = 1.56 * 1800 * TIKI; // 9.2 m/s at a full meter: about 40 m of roll on flat felt
const SOFT = 0.77;                 // the bottom of the meter is as it was before the top went up: a touch is this much of its share of a full hit
export const speedOf = power => { const p = Math.max(0, Math.min(1, power)); return MAX_SPEED * p * (SOFT + (1 - SOFT) * p * p); };
export const METER_SWEEP = 0.85;  // s from empty to full (a guess; the original's is 1.55, ours was 1.0. Finn, 2027-01-01: "a touch faster")
const GRAV = 2400 * TIKI;          // 7.9 m/s², what a ball in the air falls with
const G = 0.76 * GRAV;             // the slope's pull on a rolling one
const AIR = 180 * TIKI, ROLL = 1.8 * AIR, SAND = 1000 * TIKI; // 0.59, 1.06 and 3.3 m/s² lost in the air, on felt and in a sand trap
const RAIL = 0.9, RAIL_T = 0.035;  // speed kept off a rail; half a rail's thickness
const KICK = 1.25, KICK_MIN = 800 * TIKI; // a tyre bumper: 1.25 times the speed in, at least this (2.6 m/s)
const LAND = 0.45, LAND_MIN = 90 * TIKI;  // bounce kept off the felt; landing softer than this (0.3 m/s) it stays down
const STOP = 0.04;                 // below this speed, where the slope pulls less than the felt drags, it rests
const STILL = 0.01, WAIT = 1;      // a ball that has not got this far (m) in this long (s) is at rest whatever holds it (a rail on a steep bank)
const PIPE_MAX = 3.6;              // m/s: faster than this rolls over a pipe's mouth
const MAX_ROLL = 30;               // s: a ball still going after this is stopped where it is
const LOW = 0.12;                  // a ball in the air off a kicker: higher than this it clears walls, posts and tyres
const LOOP_KEEP = 0.85;            // speed kept through a loop-the-loop


// ---- A hole, made ready to play ----
// outline: the felt, railed all round; or lane: { pts, w, round }, a strip w metres either side of a line of points (one
// number or one a point), ending in a round green of radius `round` if given. walls: rails inside it.
// Along a lane, measured in metres from its start: climb [[s, y], ...] the felt's height, troughs [[s0, s1, h]] both sides
// curling up h at the rails, berms [[s0, s1, h, side]] one side banked (side 1 is the right going up the lane, -1 the left).
// hills: bumps (h > 0) and dips (h < 0); mesas: flat-topped rises; cones: a slope up to a rim and a crater inside it;
// rollers: a row of humps across the lane; tilt: the whole hole leaning [per m across, per m along].
// water costs a stroke; sand drags (circles, or boxes from u0, v0 to u1, v1); dry: ground through the water (a bridge, an island).
// tyres: bumpers that kick. posts: things to go round. cranks: two arms on a hub turning at w rad/s.
// movers: something going to and fro (du, dv either way) once in T seconds. mills: a doorway of half width gap that the
// sails shut some of the time. pipes: a mouth that swallows a slow ball and lets it out somewhere else, or, with lift,
// a chair or a cabin that carries it there. loops: a loop-the-loop, only got round at speed. kicks: a kicker across the lane
// from u0 to u1 with its lip at v (dir 1 or -1 along v), that throws the ball into the air. belts: felt that carries the ball along.
// spins: a round plate let into the felt, turning at w rad/s, that carries the ball round. pads: a round trampoline that throws
// whatever rolls onto it up at `up` m/s, and `push` times as fast along. A pipe with `loft` is a cannon: it fires the ball out of
// its far end, `high` over the felt, at `speed` along and `loft` up; `max` is how fast a ball a mouth can catch;
// `sway` [radians, seconds] swings a cannon to and fro, so when it goes off matters.
// look: what a post, a mover, a mill or a scenery gate (gates) is drawn as. way: the line of play, for the first aim.
export function prep(h) {
  if (h.lane) {
    const { pts, w, round } = h.lane, n = pts.length, half = i => Array.isArray(w) ? w[i] : w, L = [], R = [];
    const dir = i => { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (let i = 0; i < n; i++) {
      const d0 = dir(Math.max(0, i - 1)), d1 = dir(Math.min(n - 2, i)), mu = d0[0] + d1[0], mv = d0[1] + d1[1], ml = Math.hypot(mu, mv);
      const nu = mv / ml, nv = -mu / ml, k = half(i) / (nu * d1[1] - nv * d1[0]);   // the right-hand side, mitred at a bend
      if (round && i === n - 1) {                                                   // the sides run into the green's circle
        const a0 = Math.atan2(d1[0], d1[1]), e = Math.PI - Math.asin(half(i) / round), arc = [];
        for (let q = 0; q <= 18; q++) { const a = a0 + e - 2 * e * q / 18; arc.push([pts[i][0] + round * Math.sin(a), pts[i][1] + round * Math.cos(a)]); }
        R.push(...arc);
      } else { R.push([pts[i][0] + nu * k, pts[i][1] + nv * k]); L.push([pts[i][0] - nu * k, pts[i][1] - nv * k]); }
    }
    h.outline = [...R, ...L.reverse()];
    h.way ??= pts;
  }
  const o = h.outline;
  h.rails = [...o.map((p, i) => [p, o[(i + 1) % o.length]]), ...(h.walls ?? [])];
  h.boxes = h.rails.map(([a, b]) => [Math.min(a[0], b[0]) - 0.1, Math.min(a[1], b[1]) - 0.1, Math.max(a[0], b[0]) + 0.1, Math.max(a[1], b[1]) + 0.1]);
  h.min = [Math.min(...o.map(p => p[0])), Math.min(...o.map(p => p[1]))];
  h.max = [Math.max(...o.map(p => p[0])), Math.max(...o.map(p => p[1]))];
  h.way ??= [h.tee, h.cup];
  // Worked out when somebody first asks for its ground: every course there is, on all islands, is made ready as the page loads (golfcourses.js), and only the ones here are played.
  if (h.climb || h.troughs || h.berms) { let baked = null; Object.defineProperty(h, 'baked', { enumerable: true, configurable: true, get: () => baked ??= bakeLane(h) }); }
  return h;
}
const ease = t => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t)))) / 2;
// The ground a lane's own profile makes, on a 4 cm grid (looked up thousands of times a shot).
const CELL = 0.04;
function bakeLane(h) {
  const { pts, w } = h.lane, nu = Math.ceil((h.max[0] - h.min[0]) / CELL) + 3, nv = Math.ceil((h.max[1] - h.min[1]) / CELL) + 3, y = new Float32Array(nu * nv);
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const u = h.min[0] + (i - 1) * CELL, v = h.min[1] + (j - 1) * CELL;
    let near = Infinity, s = 0, side = 0, half = 1;
    for (let k = 0; k < pts.length - 1; k++) {
      const [au, av] = pts[k], eu = pts[k + 1][0] - au, ev = pts[k + 1][1] - av, len = at[k + 1] - at[k], t = Math.max(0, Math.min(1, ((u - au) * eu + (v - av) * ev) / (len * len)));
      const d = Math.hypot(u - au - eu * t, v - av - ev * t);
      if (d < near - 1e-9) { near = d; s = at[k] + len * t; side = Math.sign((u - au) * ev - (v - av) * eu); half = Array.isArray(w) ? w[k] + (w[k + 1] - w[k]) * t : w; }
    }
    let q = 0;
    const c = h.climb;
    if (c) { let k = 0; while (k < c.length - 1 && c[k + 1][0] < s) k++; q = s <= c[0][0] ? c[0][1] : k >= c.length - 1 ? c[c.length - 1][1] : c[k][1] + (c[k + 1][1] - c[k][1]) * ease((s - c[k][0]) / (c[k + 1][0] - c[k][0])); }
    const fade = (s0, s1) => ease((s - s0) / 0.6) * ease((s1 - s) / 0.6), across = Math.min(1.2, near / half) ** 2;
    for (const [s0, s1, up] of h.troughs ?? []) q += up * across * fade(s0, s1);
    for (const [s0, s1, up, to] of h.berms ?? []) if (side === to) q += up * across * fade(s0, s1);
    y[j * nu + i] = q;
  }
  return { nu, nv, y };
}

// ---- The ground ----
// Everything but the kickers' faces, which end in a lip.
export function baseAt(h, u, v) {
  let y = 0;
  if (h.baked) {
    const { nu, nv, y: g } = h.baked, a = Math.max(0, Math.min(nu - 1.001, (u - h.min[0]) / CELL + 1)), b = Math.max(0, Math.min(nv - 1.001, (v - h.min[1]) / CELL + 1)), i = a | 0, j = b | 0, s = a - i, t = b - j, k = j * nu + i;
    y += (g[k] * (1 - s) + g[k + 1] * s) * (1 - t) + (g[k + nu] * (1 - s) + g[k + nu + 1] * s) * t;
  }
  if (h.hills) for (const b of h.hills) { const d = Math.hypot(u - b.u, v - b.v); if (d < b.r) y += b.h * (1 + Math.cos(Math.PI * d / b.r)) / 2; }
  if (h.mesas) for (const m of h.mesas) { const d = Math.hypot(u - m.u, v - m.v); y += d < m.r ? m.h : d < m.r + m.edge ? m.h * (1 + Math.cos(Math.PI * (d - m.r) / m.edge)) / 2 : 0; }
  if (h.cones) for (const c of h.cones) { const d = Math.hypot(u - c.u, v - c.v); y += d >= c.r ? 0 : d > c.rim ? c.h * ease((c.r - d) / (c.r - c.rim)) : c.h - c.deep * ease((c.rim - d) / c.rim); }
  if (h.rollers) for (const r of h.rollers) if (v > r.v0 && v < r.v0 + r.wl * r.n) y += r.amp * (1 - Math.cos(2 * Math.PI * (v - r.v0) / r.wl)) / 2;
  if (h.tilt) y += h.tilt[0] * u + h.tilt[1] * v;
  return y;
}
// How far up a kicker's face a spot is, 0 to 1, or -1 off it.
const onKick = (k, u, v) => { const t = 1 - (k.v - v) * (k.dir ?? 1) / k.len; return u > k.u0 && u < k.u1 && t > 0 && t <= 1 ? t : -1; };
export function heightAt(h, u, v) {
  let y = baseAt(h, u, v);
  if (h.kicks) for (const k of h.kicks) { const t = onKick(k, u, v); if (t > 0) y += k.h * t; }
  return y;
}
const slope = (h, u, v) => {
  const g = [(baseAt(h, u + 0.005, v) - baseAt(h, u - 0.005, v)) / 0.01, (baseAt(h, u, v + 0.005) - baseAt(h, u, v - 0.005)) / 0.01];
  if (h.kicks) for (const k of h.kicks) if (onKick(k, u, v) > 0) g[1] += k.h / k.len * (k.dir ?? 1);
  return g;
};
export const inside = (h, u, v) => {
  let inn = false;
  for (let i = 0; i < h.outline.length; i++) { const [[au, av], [bu, bv]] = h.rails[i]; if ((av > v) !== (bv > v) && u < au + (v - av) * (bu - au) / (bv - av)) inn = !inn; }
  return inn;
};
export const within = (c, u, v) => c.r ? Math.hypot(u - c.u, v - c.v) < c.r : u > c.u0 && u < c.u1 && v > c.v0 && v < c.v1;
const inAny = (list, u, v) => { if (list) for (const c of list) if (within(c, u, v)) return true; return false; };
// What the felt is at a spot: 'water', 'sand' or 'felt' (for drawing it too).
export const surface = (h, u, v) => h.water && inAny(h.water, u, v) && !inAny(h.dry, u, v) ? 'water' : h.sand && inAny(h.sand, u, v) ? 'sand' : 'felt';
// A crank's bar at time t: its two ends.
export function crankBar(c, t) {
  const a = c.w * t, du = Math.sin(a) * c.len, dv = Math.cos(a) * c.len;
  return [[c.u - du, c.v - dv], [c.u + du, c.v + dv]];
}
// Where a mover is at time t, and how fast it is going: [u, v, vu, vv].
export function moverAt(m, t) {
  const w = 2 * Math.PI / m.T, a = w * t + (m.phase ?? 0), s = Math.sin(a), c = Math.cos(a) * w;
  return [m.u + (m.du ?? 0) * s, m.v + (m.dv ?? 0) * s, (m.du ?? 0) * c, (m.dv ?? 0) * c];
}
export const pipeYaw = (p, t) => p.yaw + (p.sway ? p.sway[0] * Math.sin(2 * Math.PI * t / p.sway[1]) : 0);
// A mill's sails (four of them): how far round they are, and whether one is in the doorway.
export const millTurn = (m, t) => t * m.w;
export const millShut = (m, t) => { const q = Math.PI / 2, a = ((millTurn(m, t) % q) + q) % q; return Math.min(a, q - a) < (m.shut ?? 0.32); };
// Where to look from a spot: at the cup if there is no rail in the way, or else as far up the line of play as can be seen.
export function lookFrom(h, [u, v]) {
  const cross = ([au, av], [bu, bv]) => h.rails.some(([[cu, cv], [du, dv]]) => {
    const k = (bu - au) * (dv - cv) - (bv - av) * (du - cu); if (Math.abs(k) < 1e-12) return false;
    const s = ((cu - au) * (dv - cv) - (cv - av) * (du - cu)) / k, t = ((cu - au) * (bv - av) - (cv - av) * (bu - au)) / k;
    return s > 0 && s < 1 && t >= 0 && t <= 1;
  });
  const at = [h.cup, ...h.way.slice(1).reverse()].find(p => Math.hypot(p[0] - u, p[1] - v) > 0.05 && !cross([u, v], p)) ?? h.cup;
  return Math.atan2(at[0] - u, at[1] - v);
}

// ---- The ball ----
// up: how far over the felt it is (in the air, round a loop, on a lift).
export const ballAt = (h, [u, v]) => ({ u, v, vu: 0, vv: 0, state: 'rest', rest: [u, v], time: 0, pipe: 0, up: 0, vy: 0, via: null });
// How high the ball's foot is: over the felt, or, on a lift, over a straight line from the bottom to the top. And how far over it is, 0 to 1.
export const across = (p, ball) => { const eu = p.out[0] - p.u, ev = p.out[1] - p.v; return ((ball.u - p.u) * eu + (ball.v - p.v) * ev) / (eu * eu + ev * ev); };
export function ballY(h, ball) {
  const p = ball.via;
  if (ball.state !== 'pipe' || !p.lift) return heightAt(h, ball.u, ball.v) + ball.up;
  const k = across(p, ball);
  return heightAt(h, p.u, p.v) * (1 - k) + heightAt(h, ...p.out) * k + ball.up;
}
export const moving = ball => ball.state === 'roll' || ball.state === 'pipe' || ball.state === 'air' || ball.state === 'loop' || ball.state === 'cup';
// Hits it toward yaw at power 0..1 of a full meter.
export function hit(ball, yaw, power) {
  const s = speedOf(power);
  Object.assign(ball, { vu: Math.sin(yaw) * s, vv: Math.cos(yaw) * s, state: 'roll', time: 0, up: 0, mark: null, rest: [ball.u, ball.v] });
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

// Bounces the ball off something round at cu, cv, moving at vu, vv. kick: a tyre, which throws it back.
function knock(ball, cu, cv, r, keep, vu = 0, vv = 0, kick = false) {
  const du = ball.u - cu, dv = ball.v - cv, d = Math.hypot(du, dv), reach = r + BALL_R;
  if (d >= reach) return 0;
  const nu = d > 1e-9 ? du / d : 0, nv = d > 1e-9 ? dv / d : 1, vn = (ball.vu - vu) * nu + (ball.vv - vv) * nv;
  ball.u = cu + nu * reach; ball.v = cv + nv * reach;
  if (vn >= 0) return 0;
  const out = kick ? Math.min(MAX_SPEED, Math.max(-vn * KICK, -vn > 0.15 ? KICK_MIN : -vn * RAIL)) : -vn * keep;
  ball.vu += (-vn + out) * nu; ball.vv += (-vn + out) * nv;
  return -vn;
}

// In the hole: the ball is a ball of its own size over a round hole with a hard edge, a wall and a floor, and falls as it would. Rolled at
// gently it drops; faster, it hits the far edge and hops, or runs round the edge and comes out again (a lip-out). Let in
// by its middle it drops up to about 2.4 m/s, and knocks off the flagstick above that. ball.up is its foot over the felt, below 0 in the hole.
const EDGE = 0.35, WALL = 0.45, CUP_FALL = 1.15;            // bounce kept off the edge and the wall; how much harder than in the air it falls (a guess, to be kind)
function inCup(ball, h, dt, ev) {
  const [cu, cv] = h.cup, n = Math.ceil(dt / 0.0008), k = dt / n;
  for (let i = 0; i < n; i++) {
    ball.vy -= CUP_FALL * GRAV * k; ball.up += ball.vy * k; ball.u += ball.vu * k; ball.v += ball.vv * k;
    let du = ball.u - cu, dv = ball.v - cv, d = Math.hypot(du, dv) || 1e-6, nu = du / d, nv = dv / d;
    const y = ball.up + BALL_R;                            // its middle, over the felt
    if (d < BALL_R + PIN_R) {                              // the flagstick
      const vn = ball.vu * nu + ball.vv * nv;
      if (vn < 0) { ball.vu -= (1 + 0.3) * vn * nu; ball.vv -= (1 + 0.3) * vn * nv; if (vn < -0.3) ev.push('pin'); }
      d = BALL_R + PIN_R; ball.u = cu + nu * d; ball.v = cv + nv * d;
    }
    if (y < 0) {                                           // down inside: the wall
      if (d > CUP_R - BALL_R) {
        const vn = ball.vu * nu + ball.vv * nv;
        ball.u = cu + nu * (CUP_R - BALL_R); ball.v = cv + nv * (CUP_R - BALL_R);
        if (vn > 0) { ball.vu -= (1 + WALL) * vn * nu; ball.vv -= (1 + WALL) * vn * nv; if (vn > 0.25) ev.push('rim'); }
      }
      if (ball.up < -CUP_DEEP) {
        if (ball.vy < -0.7) { ball.up = -CUP_DEEP; ball.vy *= -0.3; ev.push('rim'); continue; }   // it rattles once on the bottom
        Object.assign(ball, { vu: 0, vv: 0, vy: 0, up: -CUP_DEEP, state: 'holed' }); ev.push('cup'); return;
      }
    } else if (d < CUP_R) {                                // the edge, a ring round it
      const out = CUP_R - d, far = Math.hypot(out, y);
      if (far < BALL_R) {
        const a = -out / (far || 1e-6), b = y / (far || 1e-6), vn = (ball.vu * nu + ball.vv * nv) * a + ball.vy * b, push = BALL_R - far;   // the way off the edge: in, and up
        ball.u += nu * a * push; ball.v += nv * a * push; ball.up += b * push;
        if (vn < 0) { const j = -(1 + (vn < -0.25 ? EDGE : 0)) * vn; ball.vu += j * a * nu; ball.vv += j * a * nv; ball.vy += j * b; if (vn < -0.35) ev.push('rim'); }
      }
    } else {                                               // and out again
      ev.push('lip');
      if (ball.up > 0.002 || ball.vy > LAND_MIN) { ball.up = Math.max(0, ball.up); ball.state = 'air'; } else { ball.up = ball.vy = 0; ball.state = 'roll'; }
      return;
    }
  }
}
const overCup = (h, ball) => Math.hypot(ball.u - h.cup[0], ball.v - h.cup[1]) < CUP_R;

// Two balls on one hole: they knock as real ones do. b may be at rest; true if they touched.
export function clack(a, b) {
  const on = q => q.state === 'roll' || q.state === 'rest', du = b.u - a.u, dv = b.v - a.v, d = Math.hypot(du, dv);
  if (!on(a) || !on(b) || d >= 2 * BALL_R || d < 1e-6) return false;
  const nu = du / d, nv = dv / d, vn = (a.vu - b.vu) * nu + (a.vv - b.vv) * nv;
  if (vn <= 0) return false;
  const j = 0.95 * vn;
  a.vu -= j * nu; a.vv -= j * nv; b.vu += j * nu; b.vv += j * nv;
  a.u -= nu * (2 * BALL_R - d); a.v -= nv * (2 * BALL_R - d);
  if (b.state === 'rest') Object.assign(b, { state: 'roll', time: 0, up: 0, mark: null });
  return true;
}

// Moves the ball on by dt seconds; t is the hole's clock (for what moves). Returns what happened, for the sounds: a list
// of 'rail', 'tyre', 'post', 'crank', 'mover', 'mill', 'pipe', 'lift', 'out' (of either), 'kick', 'land', 'loop',
// 'short' (of getting round one), 'pad', 'fire' (a cannon), 'rim', 'pin', 'lip' (out of the cup again), 'cup' (down it), 'water', 'rest'.
export function roll(ball, h, dt, t = 0) {
  const ev = [];
  if (ball.state === 'pipe') {
    const p = ball.via, k = 1 - Math.max(0, ball.pipe -= dt) / (p.time ?? 0.7);
    if (p.lift) { ball.u = p.u + (p.out[0] - p.u) * ease(k); ball.v = p.v + (p.out[1] - p.v) * ease(k); ball.up = 0.05 + p.lift * Math.sin(Math.PI * k); }
    if (ball.pipe > 0) return ev;
    const yaw = pipeYaw(p, t + dt);
    Object.assign(ball, { u: p.out[0], v: p.out[1], vu: Math.sin(yaw) * p.speed, vv: Math.cos(yaw) * p.speed, state: p.loft ? 'air' : 'roll', up: p.loft ? p.high ?? 0.25 : 0, vy: p.loft ?? 0 });
    ev.push(p.loft ? 'fire' : 'out');
  }
  if (ball.state === 'loop') {
    const l = ball.via, k = Math.min(1, 1 - (ball.pipe -= dt) / ball.took), a = 2 * Math.PI * k;
    ball.u = ball.from[0] + Math.sin(l.yaw ?? 0) * Math.sin(a) * l.r * ball.sense; ball.v = ball.from[1] + Math.cos(l.yaw ?? 0) * Math.sin(a) * l.r * ball.sense; ball.up = l.r * (1 - Math.cos(a));
    if (k < 1) return ev;
    const s = Math.hypot(ball.vu, ball.vv);
    Object.assign(ball, { u: ball.from[0] + ball.vu / s * 0.05, v: ball.from[1] + ball.vv / s * 0.05, vu: ball.vu * LOOP_KEEP, vv: ball.vv * LOOP_KEEP, state: 'roll', up: 0 });
  }
  if (ball.state === 'cup') inCup(ball, h, dt, ev);
  if (ball.state !== 'roll' && ball.state !== 'air') { if (ball.state === 'cup') ball.time += dt; return ev; }
  const n = Math.max(1, Math.ceil(Math.hypot(ball.vu, ball.vv) * dt / 0.008));
  const k = dt / n;
  for (let i = 0; i < n && (ball.state === 'roll' || ball.state === 'air'); i++) {
    const now = t + k * (i + 1), air = ball.state === 'air', low = !air || ball.up < LOW, pu = ball.u, pv = ball.v, ground = air || h.kicks ? heightAt(h, pu, pv) : 0;
    let pull = 0, drag = air ? AIR : ROLL, belt = null;
    if (!air) {
      const [gu, gv] = slope(h, ball.u, ball.v);
      pull = G * Math.hypot(gu, gv);
      ball.vu -= G * gu * k; ball.vv -= G * gv * k;
      belt = h.belts?.find(b => within(b, ball.u, ball.v));
      if (belt) { const f = Math.min(1, 2.5 * k); ball.vu += ((belt.vu ?? 0) - ball.vu) * f; ball.vv += ((belt.vv ?? 0) - ball.vv) * f; pull = drag; }
      else if (surface(h, ball.u, ball.v) === 'sand') drag = SAND;
      for (const q of h.spins ?? []) { const a = ball.u - q.u, b = ball.v - q.v; if (Math.hypot(a, b) < q.r) { const f = Math.min(1, 3 * k); ball.vu += (q.w * b - ball.vu) * f; ball.vv += (-q.w * a - ball.vv) * f; pull = drag; } }
      for (const q of h.pads ?? []) if (Math.hypot(ball.u - q.u, ball.v - q.v) < q.r) { ball.state = 'air'; ball.up = 0.005; ball.vy = q.up; ball.vu *= q.push ?? 1; ball.vv *= q.push ?? 1; ev.push('pad'); break; }
    }
    if (!belt) { const sp = Math.hypot(ball.vu, ball.vv); if (sp > 0) { const f = Math.max(0, sp - drag * k) / sp; ball.vu *= f; ball.vv *= f; } }
    ball.u += ball.vu * k; ball.v += ball.vv * k;
    // Over a kicker's lip it takes off; from behind, the lip is a step.
    if (h.kicks && !air) for (const q of h.kicks) if (ball.u > q.u0 && ball.u < q.u1) {
      const dir = q.dir ?? 1, was = (pv - q.v) * dir, is = (ball.v - q.v) * dir;
      if (was <= 0 && is > 0) { const s = ball.vv * dir * q.h / q.len; if (s > 0) { ball.state = 'air'; ball.up = q.h; ball.vy = s; ev.push('kick'); } }
      else if (was > 0 && is < BALL_R && ball.vv * dir < 0) { ball.v = q.v + BALL_R * dir; ball.vv *= -0.6; ev.push('rail'); }
    }
    if (air) {
      ball.vy -= GRAV * k;
      ball.up += ball.vy * k + ground - heightAt(h, ball.u, ball.v);
      if (ball.up < BALL_R / 2 && overCup(h, ball)) { ball.state = 'cup'; break; }          // down into the hole from above
      if (ball.up <= 0) {
        ball.up = 0;
        ev.push('land');
        const pad = h.pads?.find(q => Math.hypot(ball.u - q.u, ball.v - q.v) < q.r);
        if (pad) { ball.vy = pad.up; ev.push('pad'); }
        else if (ball.vy < -LAND_MIN) ball.vy *= -LAND; else { ball.vy = 0; ball.state = 'roll'; }
        if (surface(h, ball.u, ball.v) === 'water') { ball.state = 'water'; ev.push('water'); break; }
      }
    }
    // Rails (the outside ones keep a flying ball in), tyres, posts, and what moves.
    for (let q = 0; q < h.rails.length; q++) {
      const b = h.boxes[q];
      if (ball.u < b[0] || ball.v < b[1] || ball.u > b[2] || ball.v > b[3] || (!low && q >= h.outline.length)) continue;
      if (bounce(ball, h.rails[q][0], h.rails[q][1], BALL_R + RAIL_T, RAIL) > 0.15) ev.push('rail');
    }
    if (low) {
      if (h.tyres) for (const y of h.tyres) if (knock(ball, y.u, y.v, y.r, RAIL, 0, 0, true)) ev.push('tyre');
      if (h.posts) for (const y of h.posts) if (knock(ball, y.u, y.v, y.r, 0.75) > 0.15) ev.push('post');
      if (h.movers) for (const m of h.movers) { const [mu, mv, wu, wv] = moverAt(m, now); if (knock(ball, mu, mv, m.r, 0.6, wu, wv) > 0.1) ev.push('mover'); }
      if (h.cranks) for (const c of h.cranks) {
        const [a, b] = crankBar(c, now);
        // A point s along the bar from the hub moves at w * s, square to the bar.
        const spin = (pu, pv) => [c.w * (pv - c.v), -c.w * (pu - c.u)];
        if (bounce(ball, a, b, BALL_R + 0.02, 0.7, spin) > 0.1) ev.push('crank');
        if (bounce(ball, [c.u, c.v], [c.u, c.v], BALL_R + c.hub, RAIL) > 0.1) ev.push('crank');
      }
      if (h.mills) for (const m of h.mills) if (millShut(m, now) && bounce(ball, [m.u - m.gap, m.v], [m.u + m.gap, m.v], BALL_R + 0.02, 0.6) > 0.1) ev.push('mill');
    }
    if (ball.state === 'air') continue;
    if (overCup(h, ball)) { ball.state = 'cup'; ball.up = ball.vy = 0; break; }               // over the edge: what happens next is inCup's
    const sp2 = Math.hypot(ball.vu, ball.vv);
    const mouth = h.pipes && h.pipes.find(p => sp2 < (p.max ?? PIPE_MAX) && Math.hypot(ball.u - p.u, ball.v - p.v) < p.r);
    if (mouth) { Object.assign(ball, { state: 'pipe', pipe: mouth.time ?? 0.7, via: mouth, vu: 0, vv: 0, u: mouth.u, v: mouth.v }); ev.push(mouth.lift ? 'lift' : 'pipe'); break; }
    // A loop-the-loop stands across the way through a gap: over the line at its foot, round it, or back down it.
    if (h.loops) for (const l of h.loops) {
      const fu = Math.sin(l.yaw ?? 0), fv = Math.cos(l.yaw ?? 0), was = (pu - l.u) * fu + (pv - l.v) * fv, is = (ball.u - l.u) * fu + (ball.v - l.v) * fv;
      if (was * is > 0 || was === is || Math.abs((ball.u - l.u) * fv - (ball.v - l.v) * fu) > 0.3) continue;
      const along = ball.vu * fu + ball.vv * fv;
      if (along * along > 27 / 7 * GRAV * l.r) { ball.took = 2 * Math.PI * l.r / (Math.abs(along) * 0.75); Object.assign(ball, { state: 'loop', via: l, pipe: ball.took, from: [ball.u, ball.v], sense: Math.sign(along) }); ev.push('loop'); }
      else { ball.u = pu; ball.v = pv; ball.vu -= 1.85 * along * fu; ball.vv -= 1.85 * along * fv; ev.push('short'); }
      break;
    }
    if (ball.state !== 'roll') break;
    if (h.water && surface(h, ball.u, ball.v) === 'water') { ball.state = 'water'; ev.push('water'); break; }
    if (sp2 < STOP && pull < drag) { ball.vu = ball.vv = 0; ball.state = 'rest'; ev.push('rest'); break; }
  }
  // Squeezed through a rail: can't happen, but costs a stroke if it does.
  if ((ball.state === 'roll' || ball.state === 'air' || ball.state === 'rest') && !inside(h, ball.u, ball.v)) { ball.state = 'water'; ev.push('lost'); }
  if (moving(ball) && (ball.time += dt) && (!ball.mark || Math.hypot(ball.u - ball.mark[0], ball.v - ball.mark[1]) > STILL)) ball.mark = [ball.u, ball.v, ball.time];
  if (ball.state === 'roll' && ball.time - ball.mark[2] > WAIT || moving(ball) && ball.time > MAX_ROLL) { ball.vu = ball.vv = ball.up = 0; ball.state = 'rest'; ev.push('rest'); }
  return ev;
}

// Plays one shot to its end: the ball as it finishes ('rest', 'holed' or 'water'), the clock, and, if asked, its
// path as [u, v] every few hundredths of a second. For the shot guide and for check.mjs.
const BOUNCES = ['rail', 'tyre', 'post', 'crank', 'mover', 'mill', 'short'];
export function play(h, from, yaw, power, t0 = 0, opts = {}) {
  const ball = ballAt(h, from), dt = 1 / 80, pts = opts.path ? [[...from]] : null;
  hit(ball, yaw, power);
  let t = t0, k = 0, hits = 0;
  while (moving(ball)) {
    const ev = roll(ball, h, dt, t);
    t += dt;
    if (pts && ++k % 2 === 0) pts.push([ball.u, ball.v, ball.up]);
    if (opts.stopAt && ev.some(e => BOUNCES.includes(e)) && ++hits >= opts.stopAt) break;
    if (opts.maxLen && pts && pts.length >= opts.maxLen) break;
    if (t - t0 > MAX_ROLL + 2) break;
  }
  pts?.push([ball.u, ball.v, ball.up]);
  return { ball, t, pts };
}
