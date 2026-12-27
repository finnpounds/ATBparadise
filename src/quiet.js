// The minimap while you roll (Finn, 2026-12-25, saying yes to "While you're rolling, it would show just the trails, your star and what's
// close"): the marks farther off than NEAR fade away, and all of them are back when you stop. Rules only; minimap.js draws by them and
// check.mjs runs them. Every number is a guess, not yet felt by Finn.
export const ROLL = 1.8, STOP = 1;                   // m/s: quiet from 4 mph, and until you are under 2 mph, so a slow climb doesn't make it flicker
export const NEAR = 45, GONE = 60;                   // metres: whole within the one, not there beyond the other. A box is on it from boxes.SEEN off when you are stopped, from here when you roll
const FADE = 0.6, WAIT = 0.5;                        // seconds from one to the other; and how long you are stopped before it starts back

export const freshQuiet = () => ({ on: false, still: 0, k: 0 });
// Once a frame while riding: v m/s, afoot when the bike is being walked. Returns how quiet the map is, 0 to 1.
export function stepQuiet(q, v, afoot, dt) {
  q.still = v < STOP || afoot ? q.still + dt : 0;
  if (v > ROLL && !afoot) q.on = true; else if (q.still > WAIT) q.on = false;
  q.k = Math.max(0, Math.min(1, q.k + (q.on ? dt : -dt) / FADE));
  return q.k;
}
// How strongly a mark is drawn, 0 to 1. What you are heading for (guide: the star, your waypoint, a race's checkpoints) and who you are
// riding with (keep: friends, the others in a race) are always there.
export const showing = (m, far, k) => m.guide || m.keep ? 1 : 1 - k * Math.max(0, Math.min(1, (far - NEAR) / (GONE - NEAR)));
