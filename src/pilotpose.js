// How the hang glider's pilot moves, with no drawing (Finn, 2026-12-24: "an upgrade in ... all the playability and the animations"): the
// run off the ramp, the swing back to lie flat, the weight thrown about under the wing, and coming upright again to land. gliderMesh.js
// draws a pose, flying.js says which; the flight itself is flight.js and knows nothing of this. check.mjs runs every launch's.
//
// A pose is plain numbers in the pilot's own space: the origin where the harness hangs from the wing, +z the way they fly, +x their left.
//   { hip: [x, y, z], lean (0 upright, about 1.4 lying face down), yaw, roll, head (its own tip, 0 level), look (its turn), pelvis,
//     feet: [right, left] ankles, toe: [right, left] (how far each foot tips, toes down) }
export const BODY = { hip: 0.94, torso: 0.48, neck: 0.51, upper: 0.31, fore: 0.34, thigh: 0.44, shin: 0.47, hips: 0.09, shoulders: 0.19 };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// ---- The run ----
// pick: s to pick the glider up; then `accel` m/s² for `length` metres, which is off the end of the ramp at about 8 m/s.
export const RUN = { pick: 0.75, accel: 4.2, length: 7.6 };
const STEP = v => 0.55 + 0.16 * v, REACH = v => 0.17 + 0.017 * v, PUSH = v => 0.24 + 0.03 * v;   // a step's length; how far ahead of the hips a foot lands, and behind them it leaves
const BACK = 0.12;   // the hips are this far behind the harness's hang point, leaning into the run
// ground(s): the height of the ground s metres along the run, from where it starts. k: the pilot's size.
export function planRun(ground, k = 1) {
  const { pick, accel, length } = RUN, T = pick + Math.sqrt(2 * length / accel), top = accel * (T - pick);
  const sAt = t => t < pick ? 0 : t < T ? accel * (t - pick) ** 2 / 2 : length + top * (t - T), vAt = t => t < pick ? 0 : Math.min(top, accel * (t - pick));
  const tAt = s => s <= 0 ? pick : s < length ? pick + Math.sqrt(2 * s / accel) : T + (s - length) / top;
  // The land as the body feels it: a step up onto the planks is taken up by the legs. Past the ramp's end it goes on level, for legs that run on in the air.
  const last = length + 0.35, table = Array.from({ length: 101 }, (_, i) => { let y = 0; for (let j = -5; j <= 5; j++) y += ground(Math.min(last, i / 10 - 1 + j * 0.22)); return y / 11; });
  const level = s => { const x = clamp((s + 1) * 10, 0, 100), i = Math.min(99, Math.floor(x)); return mix(table[i], table[i + 1], x - i); };
  // Where each foot comes down, and when: [right, left], each a list of { s, y, on, off }.
  const falls = [[{ s: -0.2, on: -1, off: tAt(0.03) }], [{ s: 0.14, on: -1, off: tAt(0.42) }]], strikes = [];
  for (let n = 0, s = 0.72; s < length + 14; n++) {
    const v = vAt(tAt(s - 0.3)), on = tAt(s - REACH(v) + BACK * k);
    falls[n % 2].push({ s, on, off: tAt(s + PUSH(v) + BACK * k) });
    if (s < last) strikes.push({ t: on, s });
    s += STEP(v);
  }
  for (const f of falls) for (const p of f) p.y = p.s < last ? ground(p.s) : level(p.s);
  const legs = 0.9 * k;
  // The wing's origin over the ground, and its nose, at a time.
  const carry = t => { const up = smooth(t, 0.12, pick), v = vAt(t); return mix(1.27, 0.5 + BODY.torso * k + legs - 0.05 - 0.004 * v, up) + 0.09 * smooth(v, 4, 8); };
  const nose = t => mix(-0.24, 0.05, smooth(t, 0.1, pick)) + 0.09 * smooth(vAt(t), 4, 8);
  const y = t => level(Math.min(sAt(t), length)) + carry(Math.min(t, T));
  function foot(i, t) {
    const list = falls[i]; let n = list.length - 1;
    while (n > 0 && list[n].on > t) n--;
    const p = list[n], q = list[n + 1], sole = 0.075;
    if (t <= p.off || !q) {
      const late = clamp((t - p.on) / (p.off - p.on)), up = p.on < 0 ? smooth(t, p.off - 0.16, p.off) : smooth(late, 0.5, 1);
      return { s: p.s, y: p.y + sole + 0.11 * up, toe: mix(p.on < 0 ? 0 : -0.22 * (1 - smooth(late, 0, 0.3)), 0.85, up), down: true };
    }
    const u = (t - p.off) / (q.on - p.off), v = vAt(t), kick = Math.sin(Math.PI * u ** 0.75);
    return { s: mix(p.s, q.s, u * u * (3 - 2 * u) * 0.75 + u * 0.25), y: mix(p.y + sole + 0.11, q.y + sole, smooth(u)) + (0.09 + 0.035 * v) * kick, toe: mix(0.85, -0.22, smooth(u, 0.25, 1)) + 0.45 * kick * (1 - u), down: false };
  }
  // The stride as a wave: a whole turn every two steps, right foot down at 0.
  const beats = [...strikes.map(q => q.t)];
  const wave = t => { let n = 0; while (n < beats.length - 1 && beats[n + 1] <= t) n++; const gap = n < beats.length - 1 ? beats[n + 1] - beats[n] : STEP(top) / top; return t < beats[0] ? 0 : (n + (t - beats[n]) / gap) * Math.PI; };
  function pose(t) {
    const s = sAt(t), v = vAt(t), up = smooth(t, 0.1, pick), go = smooth(v, 0, 3), w = wave(t), airborne = t > T, base = airborne ? level(length) + carry(T) : y(t), on = Math.min(s, 1e9);
    const lean = mix(0.95, 0.12, up) + 0.3 * smooth(t, pick - 0.12, pick + 0.35) - 0.12 * smooth(v, 5, 8);
    const shoulder = [0.02 * Math.sin(w) * go, -0.5 - 0.05 * (1 - up) - 0.028 * go * Math.cos(2 * w - 1.2), mix(-0.06, 0.03, up)];
    const hip = [shoulder[0], shoulder[1] - BODY.torso * k * Math.cos(lean), shoulder[2] - BODY.torso * k * Math.sin(lean)];
    const feet = [0, 1].map(i => foot(i, t)), wide = mix(0.13, 0.07, go) * k;
    return { hip, lean, yaw: -0.14 * go * Math.sin(w + 0.6), roll: 0, head: mix(0.35, 0.02, up), look: 0, pelvis: 0.5,
      feet: feet.map((f, i) => [(i ? 1 : -1) * wide, f.y - base, f.s - on]), toe: feet.map(f => f.toe), down: feet.map(f => f.down && !airborne) };
  }
  return { T, top, s: sAt, v: vAt, y, nose, level, falls, strikes, pose, slope: (level(length) - level(length - 0.6)) / 0.6 * top };
}

// ---- In the air ----
const legsOf = (hip, k, reach, theta, wide, side = 0) => [-1, 1].map(s => [hip[0] + s * wide + side, hip[1] - reach * k * Math.cos(theta), hip[2] - reach * k * Math.sin(theta)]);
// Off the ramp's end, before the body swings back: hung in the straps, the legs trailing.
export function trailing(k, t = 0) {
  const hip = [0, -0.5 - BODY.torso * k * 0.96, -0.12], feet = legsOf(hip, k, 0.84, 0.5, 0.08);
  feet[0][2] += 0.07 * Math.sin(t * 5); feet[1][2] -= 0.07 * Math.sin(t * 5);
  return { hip, lean: 0.36, yaw: 0, roll: 0, head: 0.12, look: 0, pelvis: 0.6, feet, toe: [0.8, 0.9] };
}
// Lying flat under the wing. roll: the weight thrown right (1) or left (-1); pitch: pulled in through the bar to dive (1), pushed out (-1).
export function prone(k, { roll = 0, pitch = 0, t = 0, v = 11 } = {}) {
  const inward = Math.max(0, pitch), out = Math.max(0, -pitch), side = -0.3 * roll;
  const lean = 1.37 + 0.07 * inward - 0.2 * out, shoulder = -1.2 + (0.53 - 0.07 * inward + 0.02 * out) * k;
  const hip = [side, shoulder - BODY.torso * k * Math.cos(lean) + 0.006 * Math.sin(t * 1.5), 0.23 - BODY.torso * k * Math.sin(lean) + 0.27 * inward - 0.2 * out];
  const shake = Math.min(0.03, 0.0009 * v), feet = legsOf(hip, k, 0.895, 1.5 + 0.06 * inward - 0.12 * out, 0.055, side * 0.75);
  feet[0][1] += shake * Math.sin(t * 9.1); feet[1][1] += shake * Math.sin(t * 8.3 + 2);
  return { hip, lean, yaw: 0.27 * roll, roll: 0.12 * roll, head: 0.42 + 0.16 * inward - 0.1 * out, look: -0.6 * roll, pelvis: 0.97, feet, toe: [2.35, 2.35] };
}
// Upright again to land: hands up the uprights, the legs down and apart either side of the bike.
export function standing(k) {
  const hip = [0, -0.5 - BODY.torso * k * 0.98, -0.2];
  return { hip, lean: 0.16, yaw: 0, roll: 0, head: 0.2, look: 0, pelvis: 0.4, feet: [-1, 1].map(s => [s * 0.25 * k, hip[1] - 0.7 * k, hip[2] + 0.2 * k]), toe: [0.25, 0.25] };
}
// From one pose to another, 0 to 1. The feet go round the hip, not straight through where the legs would have to be shorter; `apart` spreads them on the way.
export function between(a, b, u, apart = 0) {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const hip = mix3(a.hip, b.hip, u), one = key => mix(a[key], b[key], u);
  const feet = [0, 1].map(i => {
    const p = a.feet[i].map((q, j) => q - a.hip[j]), q = b.feet[i].map((r, j) => r - b.hip[j]), lp = Math.hypot(...p), lq = Math.hypot(...q);
    const d = mix3(p.map(r => r / lp), q.map(r => r / lq), u), l = Math.hypot(...d) || 1, far = mix(lp, lq, u);
    const at = d.map((r, j) => hip[j] + r / l * far);
    at[0] += (i ? 1 : -1) * apart * Math.sin(Math.PI * u);
    return at;
  });
  const hands = a.hands && b.hands ? [0, 1].map(i => mix3(a.hands[i], b.hands[i], u)) : a.hands ?? b.hands;   // where free hands are, if they are
  return { hands, hip, lean: one('lean'), yaw: one('yaw'), roll: one('roll'), head: one('head'), look: one('look'), pelvis: one('pelvis'), feet, toe: [0, 1].map(i => mix(a.toe[i], b.toe[i], u)) };
}

// ---- With no wing out (freefall.js) ----
const armsFrom = (hip, lean, k, at) => [-1, 1].map((s, i) => { const [x, y, z] = at(s, i); return [hip[0] + s * (BODY.shoulders + x) * k, hip[1] + (BODY.torso * Math.cos(lean) + y) * k, hip[2] + (BODY.torso * Math.sin(lean) + z) * k]; });
// Falling belly down, arched, arms and legs out in the wind: dive (0 to 1) puts the arms back along the sides and the legs together, wide (0 to 1) makes a star
// of it, roll (-1 to 1) drops the shoulder and arm on the side they turn to. v: how fast, for how the air shakes them.
export function falling(k, { dive = 0, wide = 0, roll = 0, t = 0, v = 0 } = {}) {
  const shake = 0.02 * Math.min(1.2, v / 54) ** 2, lean = 1.46 + 0.1 * dive, hip = [0, -0.7 + 0.012 * Math.sin(t * 1.9), -0.27], drop = Math.max(-1, Math.min(1, roll));
  const arm = (s, i) => { const o = [mix(mix(0.36, 0.5, wide), 0.13, dive), mix(0.15 + 0.05 * wide, 0.02, dive) + s * 0.16 * drop * (1 - dive), mix(mix(0.33, 0.14, wide), -0.58, dive)]; o[1] += shake * Math.sin(t * 23 + i * 2.1); o[0] += shake * 0.6 * Math.sin(t * 19 + i); return o; };
  const feet = [-1, 1].map((s, i) => [hip[0] + s * mix(mix(0.24, 0.42, wide), 0.07, dive) * k, hip[1] + (mix(0.2, 0.03, dive) - s * 0.07 * drop) * k + shake * Math.sin(t * 17 + i * 2.6), hip[2] - mix(mix(0.66, 0.7, wide), 0.89, dive) * k]);
  return { hip, lean, yaw: 0.14 * roll, roll: 0.1 * roll, head: mix(0.55, 0.95, dive), look: -0.45 * roll, pelvis: 0.98, feet, toe: [2.3, 2.3], hands: armsFrom(hip, lean, k, arm) };
}
// Off the edge of something: upright, a stride in the air, arms up for balance, wheeling round once or so.
export function leaping(k, t = 0) {
  const hip = [0, -0.5 - BODY.torso * k * 0.96, -0.12], lean = 0.3 + 0.35 * smooth(t, 0.1, 0.8), step = Math.cos(t * 5.5), up = smooth(t, 0, 0.35);
  return { hip, lean, yaw: 0.1 * step, roll: 0, head: 0.35, look: 0, pelvis: 0.7, toe: [0.5, 0.7],
    feet: [-1, 1].map(s => [s * 0.13 * k, hip[1] - (0.78 - 0.08 * up * s * step) * k, hip[2] + 0.36 * up * -s * step * k]),
    hands: armsFrom(hip, lean, k, (s, i) => [0.12 + 0.24 * up, -0.35 + 0.65 * up + 0.16 * Math.sin(t * 9 + i * 2.4) * up, 0.12 + 0.14 * up + 0.16 * Math.cos(t * 9 + i * 2.4) * up]) };
}
// The moment the wing catches: the body swung down and forward under it, and back up to lie flat. s: seconds since it was opened.
export const caught = s => smooth(s, 0.05, 0.42) * (1 - smooth(s, 0.55, 1.5));

// The first seconds in the air, t after the last step: the legs run on for a stride, trail, and the body swings back to lie flat, a touch too far and back.
export const PRONE_AT = 1.75;
export const swungBack = t => smooth(t, 0.5, 1.55) + 0.05 * Math.sin(Math.PI * clamp((t - 1.3) / 0.7));
export function takeOff(run, t, k, flying) {
  if (t > PRONE_AT + 0.4) return flying;
  const legs = t < 0.8 ? between(run.pose(run.T + t), trailing(k, t), smooth(t, 0.12, 0.7)) : trailing(k, t), u = swungBack(t);
  const p = between(legs, flying, Math.min(1, u));
  if (u > 1) for (const f of p.feet) f[1] += (u - 1) * 1.6;
  return p;
}
// How far each hand has gone from the upright to the base bar, [right, left]: one, then the other.
export const handsDown = t => [smooth(t, 1.15, 1.5), smooth(t, 1.42, 1.78)];

// The wing is drawn from where the run left it, eased onto the flight (which starts where it always has) over CATCH s: off = the gap then, vel = how
// much quicker the run was going than the flight. So it dips off the ramp and catches the air, and how it flies is unchanged.
export const CATCH = 1.8;
export function gap(off, vel, t) {
  if (t >= CATCH) return 0;
  const u = t / CATCH;
  return off * (2 * u ** 3 - 3 * u * u + 1) + vel * CATCH * (u ** 3 - 2 * u * u + u);
}

// ---- Coming in ----
// Seconds till it touches down, going on as it is (Infinity if not in the next `most` s). g: the glide (flight.js).
export function touchIn(g, height, clear, most = 1.8) {
  if (g.gx === undefined || g.y - height(g.x, g.z) > clear + 40) return Infinity;
  let was = g.y - clear - height(g.x, g.z);
  for (let t = 0.1; t <= most + 0.05; t += 0.1) {
    const now = g.y + g.vy * t - clear - height(g.x + g.gx * t, g.z + g.gz * t);
    if (now <= 0) return Math.max(0, t - 0.1 * (now / Math.min(-1e-6, now - was)));
    was = now;
  }
  return Infinity;
}
// The flare: how far up and round to landing they are, 0 to 1 (`up`), and how far down into the saddle (`down`), moved on a frame.
export function stepFlare(F, dt, left) {
  const to = 1 - smooth(left, 0.55, 1.45), sit = 1 - smooth(left, 0.04, 0.42);
  F.up += clamp(to - F.up, -dt * 1.2, dt * 2.2); F.down += clamp(sit - F.down, -dt * 3, dt * 4.5);
  return F;
}

// ---- The wing let go of ----
// You ride on and it doesn't: relieved of you it balloons, stalls, and settles on its bar behind. L: { x, z, heading, v, t, y0 (its origin over the
// ground), nose, bank }; gives { x, y, z, nose, bank } with the ground's own tilt in it, and true in `still` once it has sat down.
const ZOOM = 3.6;     // m it balloons: with only itself to lift it goes up over the camera following you, not through it
export function letGo(L, dt, height) {
  L.t += dt;
  const t = L.t, v = L.v * Math.exp(-2.1 * t), s = Math.sin(L.heading), c = Math.cos(L.heading);
  L.x += s * v * dt; L.z += c * v * dt;
  const u = smooth(t, 1.25, 3.5), fore = (height(L.x + s, L.z + c) - height(L.x - s, L.z - c)) / 2, side = (height(L.x + c * 2, L.z - s * 2) - height(L.x - c * 2, L.z + s * 2)) / 4;
  const over = mix(L.y0 + ZOOM * (smooth(t, -0.25, 0.95) - smooth(0, -0.25, 0.95)), 1.27, u) + 0.05 * Math.sin(Math.PI * clamp((t - 3.5) / 0.35));
  const nose = mix(mix(L.nose, 0.6, smooth(t, 0, 0.6)), Math.atan(fore) - 0.26, smooth(t, 1.2, 2.9)), sit = smooth(t, 1.8, 3.3);
  return { x: L.x, y: height(L.x, L.z) + over, z: L.z, nose, bank: mix(L.bank * (1 - sit) + 0.09 * Math.sin(t * 4.3) * (1 - sit), Math.atan(side), sit), still: t > 4 };
}
