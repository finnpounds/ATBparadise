// Group rides (Finn, 2026-12-19, from the list of next adds: "Riders who invite you on a Sunday loop at a set time, with a
// coffee or beer stop"). The rules, no drawing: when a ride gathers at the co-op, and what it pays. riders.js finds the route
// (groupRoute) and rides it (startGroup); main.js gathers the group, starts it on Enter, and runs the stop.
import { quest } from './pay.js';
import { due, ride as best } from './bestride.js';
export const RIDES = [
  { id: 'coffee', name: 'Sunday coffee loop', hour: 9, len: 900, stop: 'coffee', says: "Coffee at the halfway, my treat. Nobody gets dropped." },
  { id: 'beer', name: 'Evening beer ride', hour: 17.5, len: 1100, stop: 'beer', says: 'Easy pace, cold ones at the far end. We wait at the top of every climb.' },
];
export const RIDERS = 4;            // how many ride with you
export const EVERY = 12 * 60;       // with day and night off: a ride gathers every 12 minutes of play
export const OPEN = 150;            // and waits 2½ minutes for you
export const EARLY = 1, LATE = 1;   // with day and night on: game hours before and after the hour that the group stands at the co-op
export const PAY = quest(4), FIRST = quest(6);    // caps for riding a loop to the end, and more the first time

const hours = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;

// The ride gathering at the co-op now, or null: { ride, seed (the route's), leaves (words), left (s until it gives up) }.
export function gathering(state) {
  // The Best Day Ever ride comes before the others, and waits for you: the story's end, and after it each time an island sends somebody (bestride.js).
  if (due(state)) return { ride: best(state), seed: (state.bestDay?.n ?? 0) * 7 + 3, leaves: 'when you get there', left: Infinity };
  if (state.settings?.daynight) {
    for (const ride of RIDES) {
      const d = ((state.clock - ride.hour + 36) % 24) - 12;                // game hours past the ride's time, -12 to 12
      if (d >= -EARLY && d <= LATE) return { ride, seed: Math.floor((state.year ?? 0) * 30) * 2 + RIDES.indexOf(ride), leaves: `at ${hours(ride.hour)}`, left: (LATE - d) * 3600 };
    }
    return null;
  }
  const g = state.groupIn ?? EVERY;
  if (g > 0) return null;
  const ride = RIDES[(state.groupN ?? 0) % RIDES.length];
  return { ride, seed: state.groupN ?? 0, leaves: 'now', left: OPEN + g };
}
// The next one, in words, for the notice board and the missions list.
export function nextRide(state) {
  const now = gathering(state);
  if (now) return `${now.ride.name}: the group is at the co-op now`;
  if (state.settings?.daynight) {
    const ride = RIDES.map(r => [r, (r.hour - EARLY - state.clock + 24) % 24]).sort((a, b) => a[1] - b[1])[0][0];
    return `${ride.name}: from the co-op at ${hours(ride.hour)}`;
  }
  return `${RIDES[(state.groupN ?? 0) % RIDES.length].name}: from the co-op in ${Math.ceil((state.groupIn ?? EVERY) / 60)} min`;
}
// The clock for rides with day and night off: counts down while riding, opens for OPEN s, then on to the next.
export function tick(state, dt, riding) {
  if (state.settings?.daynight || state.groupRiding) return;
  state.groupIn = (state.groupIn ?? EVERY) - dt;
  if (state.groupIn < -OPEN) { state.groupIn = EVERY; state.groupN = (state.groupN ?? 0) + 1; }
}
// Back at the co-op at the end: pays, counts the ride, and starts the wait for the next.
export function finish(state) {
  const first = !(state.groupRides > 0);
  state.groupRides = (state.groupRides ?? 0) + 1;
  state.groupIn = EVERY; state.groupN = (state.groupN ?? 0) + 1; state.groupRiding = false;
  return PAY + (first ? FIRST : 0);
}
