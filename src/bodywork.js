// How your own body moves on foot, as plain numbers: standing about, a jump, off and on the bike, down to the ground for
// something, sitting, throwing and working. activities.js (poseMe) puts them on the figure; check.mjs looks for jumps in them.
// No rendering. All in the figure's own space, metres at a rider of 1: x to its left, y up, z ahead. s is the side: 1 left, -1 right.

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// A path through points, each [when, x, y, z], eased from one to the next.
function along(points, u) {
  let i = 1;
  while (i < points.length - 1 && u > points[i][0]) i++;
  const a = points[i - 1], b = points[i];
  return mix(a.slice(1), b.slice(1), soft((u - a[0]) / (b[0] - a[0])));
}

// Standing about at t seconds: breath (0 to 1, slow), the weight going from one leg to the other now and then.
export function idle(t) {
  const breath = 0.5 - 0.5 * Math.cos(t * 1.7), over = Math.tanh(2.6 * Math.sin(t * 0.42 + 0.6)) * 0.8 + 0.2 * Math.sin(t * 0.9);   // over: -1 on the right leg, 1 on the left
  return { breath, over, x: 0.028 * over, y: -0.006 * Math.abs(over) + 0.005 * breath, roll: -0.022 * over, yaw: 0.03 * Math.sin(t * 0.31) };
}
// Where a foot stands then: a little apart, the right one half a step ahead.
export const stance = s => [s * 0.115, 0.07, s > 0 ? -0.035 : 0.05];

// A foot in the air at vy m/s up: off the ground one knee drives up and the other leg pushes out straight behind; coming down both
// reach for the ground. toe: pointed (+).
export function inAir(s, vy) {
  const up = soft((vy + 1.2) / 3.4), rise = s > 0 ? [0.12, 0.44, 0.2] : [-0.11, 0.1, -0.26], fall = s > 0 ? [0.14, 0.14, 0.14] : [-0.14, 0.2, -0.04];
  return { foot: mix(fall, rise, up), toe: s > 0 ? 0.1 + 0.15 * up : 0.15 + 0.65 * up, hand: mix([0.36, -0.2, 0.12], [0.22, s > 0 ? -0.42 : -0.18, s > 0 ? -0.12 : 0.36], up) };   // hand: from the shoulder, out and across
}

// Off the bike, u 0 (in the saddle) to 1 (standing by it); `side` 1 off its left, -1 off its right; `gap` how far the body still has to
// go sideways (m). One foot goes down beside the bike and takes the weight, the other swings back over the wheel. Getting on is the same, run
// backwards. lean: bent forward at the hips; w: how much of the pose is this (the rest is walking off).
export function swing(u, side, gap = 0) {
  const near = side, plant = clamp(0.1 + gap, 0.1, 0.45);
  const feet = {
    [near]: mix([0.12, 0.2, 0.06], [plant, 0.07, 0.04], soft(u / 0.38)),
    [-near]: along([[0, -0.12, 0.3, 0.08], [0.28, -0.2, 0.7, -0.5], [0.5, -0.12, 0.74, -0.62], [0.95, -0.1, 0.07, -0.04]], u),
  };
  for (const s of [1, -1]) feet[s][0] *= side;
  const let_go = s => soft((u - (s === near ? 0.35 : 0.2)) / 0.3);
  return { lean: 0.5 * (1 - soft(u / 0.85)), drop: 0.05 * Math.sin(Math.PI * clamp(u)), feet, toe: { [near]: 0, [-near]: 0.7 * Math.sin(Math.PI * clamp(u)) },
    hands: s => ({ at: [s * 0.28 - side * gap * 0.6, 1.04, 0.5], k: 1 - let_go(s) }), w: 1 - soft((u - 0.62) / 0.38) };
}

// Down to the ground for something and up again, t seconds in: 0 standing, 1 with the hand at the ground (at STOOP.touch).
export const STOOP = { T: 0.62, touch: 0.24, hold: 0.32 };
export const stoop = t => t < STOOP.touch ? soft(t / STOOP.touch) : t < STOOP.hold ? 1 : 1 - soft((t - STOOP.hold) / (STOOP.T - STOOP.hold));
export const STOOPED = { lean: 0.95, drop: 0.3, foot: { 1: [0.13, 0.07, 0.12], [-1]: [-0.13, 0.09, -0.22] }, hand: [-0.16, 0.12, 0.62], other: [0.2, 0.56, 0.2] };   // the right hand down, the left on its knee

// Throwing a disc: pull 0 to 1 back, thru 0 to 1 through; turn is how far the body has turned (radians). The weight goes back, then onto the front foot.
export function thrower(s, hand, pull, thru, turn) {
  const front = hand > 0 ? s < 0 : s > 0, t = 0.65 * turn, x = s * 0.17, z = 0.02, step = front ? 0.12 * thru : -0.05;
  return { foot: [x * Math.cos(t) + z * Math.sin(t), 0.07 + (front ? 0 : 0.06 * soft((thru - 0.5) * 2)), z * Math.cos(t) - x * Math.sin(t) + step], toe: front ? 0 : 0.6 * soft((thru - 0.4) / 0.6) };
}
export const throwing = (pull, thru) => ({ z: -0.07 * pull * (1 - soft(thru * 1.6)) + 0.13 * soft(thru), lean: 0.05 + 0.1 * pull * (1 - thru) + 0.16 * Math.sin(Math.PI * clamp(thru) * 0.75), drop: 0.04 + 0.03 * pull });

// At work, k 0 to 1 through a stroke (1: done with it), n the stroke's number. lean, drop: how far bent at the hips and the knees; turn: the
// shoulders; hand: where along a two-handed tool the right hand is (m from the left), or null.
export function working(tool, k, n) {
  const hit = Math.sin(Math.PI * clamp(k)), blow = soft(clamp(k) * 1.15), rise = k < 1 ? 1 - blow : 0;   // rise: up over the shoulder, as a blow begins
  if (tool === 'saw') { const push = hit * (n % 2 ? 1 : -1); return { lean: 0.42 + 0.07 * push, drop: 0.14, turn: 0.16 * push, z: 0.05 * push, hand: null }; }
  if (tool === 'hand') return { lean: 0.55 + 0.3 * hit, drop: 0.16 + 0.14 * hit, turn: 0.12 * hit * (n % 2 ? 1 : -1), z: 0, hand: null };
  if (tool === 'wrench') return { lean: 0.32 + 0.14 * hit, drop: 0.08 + 0.05 * hit, turn: -0.2 * hit, z: 0.04 * hit, hand: null };
  if (tool === 'axe') return { lean: 0.12 - 0.2 * rise, drop: 0.05 + 0.05 * (1 - rise), turn: k < 1 ? 0.5 * rise - 0.12 : 0, z: -0.05 * rise, hand: 0.2 - 0.14 * (1 - rise) };
  return { lean: 0.24 - 0.28 * rise, drop: 0.06 + 0.08 * (1 - rise), turn: 0, z: -0.05 * rise, hand: tool === 'mcleod' ? 0.34 - 0.12 * (1 - rise) : null };
}
