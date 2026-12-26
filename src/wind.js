// Wind: one breeze over the whole map that wanders in strength and direction, with gusts that roll
// downwind across the land. Open ground and ridge tops catch all of it; the woods and hollows are
// sheltered. No rendering. main.js keeps it in state.wind and riding.js hands the bike windAt() each step;
// physics.js turns it into air drag (b.wind).
//
// Numbers: New England's prevailing wind is from the west (south-west in summer, north-west in
// winter). At rider height in the open a calm day is 1-2 m/s, a breezy one 4-6, a blowy one 8 or so,
// and gusts run a third or so over the mean. Under trees it is a third of that. This is the best day
// ever, so it is mostly light: the mean picked every few minutes is 0.5 + 5.5 x² m/s (x from 0 to 1),
// and a shower blows in harder.

const TAU = Math.PI * 2;

// A new wind for a new save: light, from somewhere west.
export const freshWind = () => ({ from: Math.PI * 1.5 + (Math.random() - 0.5) * 1.2, speed: 1.5, goal: 1.5, goalFrom: Math.PI * 1.5, next: 300, t: 0 });

// The compass word for where the wind comes from. from is an angle on the map: 0 = from the north (-z),
// pi/2 = from the east (+x), pi = from the south, 3pi/2 = from the west.
export const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const fromWord = from => COMPASS[Math.round((((from % TAU) + TAU) % TAU) / (TAU / 8)) % 8];

// Move the wind on by dt seconds. raining: a shower blows in harder and gustier.
export function stepWind(W, dt, raining = false) {
  W.t += dt;
  if ((W.next -= dt) <= 0) {
    W.next = 240 + Math.random() * 360;
    const x = Math.random();
    W.goal = 0.5 + 5.5 * x * x + (raining ? 2.5 : 0);
    W.goalFrom = Math.PI * 1.5 + (Math.random() - 0.5) * 1.6;      // from the SW round to the NW, mostly
  }
  // Ease towards the goal over a minute or two, and veer the same way.
  W.speed += (W.goal + (raining ? 1.5 : 0) - W.speed) * Math.min(1, dt / 90);
  const turn = Math.atan2(Math.sin(W.goalFrom - W.from), Math.cos(W.goalFrom - W.from));
  W.from += turn * Math.min(1, dt / 120);
}

// The direction the air moves (unit vector on x, z): away from where it comes from.
export const blowing = W => [-Math.sin(W.from), Math.cos(W.from)];

// Gusts: a few slow waves that travel downwind with the air, so a gust seen shaking the trees ahead
// reaches the rider a few seconds later. 0.6 to 1.5 times the mean, averaging 1.
function gust(W, x, z) {
  const [ux, uz] = blowing(W), along = x * ux + z * uz, across = -x * uz + z * ux;
  const s = W.t - along / Math.max(2, W.speed * 1.4);
  return 1 + 0.22 * Math.sin(s * 0.31 + across * 0.004) + 0.14 * Math.sin(s * 0.83 + 1.7) + 0.08 * Math.sin(s * 2.1 + across * 0.02);
}

// How much of the open-ground wind reaches this spot, 0.25 to 1.4: the woods round about (looked for 10 m
// out each way) shelter it, and ground higher than its surroundings (a ridge, a summit, a dam) catches more.
export function exposure(world, x, z) {
  let trees = world.woodsAt(x, z) ? 1 : 0, n = 1;
  for (let k = 0; k < 6; k++) {
    const a = k * TAU / 6;
    if (world.woodsAt(x + Math.sin(a) * 10, z + Math.cos(a) * 10)) trees++;
    n++;
  }
  const h = world.height(x, z, false);
  let ring = 0;
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.5; ring += world.height(x + Math.sin(a) * 60, z + Math.cos(a) * 60, false); }
  const lift = Math.max(0.75, Math.min(1.4, 1 + (h - ring / 6) / 20));
  return (1 - 0.68 * trees / n) * lift;
}

// The wind at (x, z), [wx, wz] in m/s. shelter is exposure() at that spot (worked out less often: it
// only changes as the rider moves).
export function windAt(W, x, z, shelter = 1) {
  const [ux, uz] = blowing(W), s = W.speed * shelter * gust(W, x, z);
  return [ux * s, uz * s];
}
