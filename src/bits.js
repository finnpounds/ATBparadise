// Work too long for one frame, done a little in each, so nothing is made all at once while you ride (docs/speed.md, "Hitches").
// The work is a generator that yields every millisecond or so and returns what it made.
const BUDGET = 3;            // ms a frame, for everything that is made this way; more while the picture is black
let spent = 0, fresh = 0, most = BUDGET;
export const newFrame = black => { spent = 0; fresh = performance.now(); most = black ? 50 : BUDGET; };     // main.js, once a frame
// The whole of it, now.
export const wholly = steps => { for (;;) { const s = steps.next(); if (s.done) return s.value; } };
// As much of it as this frame has time for: { value } once it is finished, null till then.
export function some(steps) {
  let t = performance.now();
  if (t - fresh > 100) { spent = 0; fresh = t; }                             // a scene whose frames aren't main.js's own
  while (spent < most) { const s = steps.next(), now = performance.now(); spent += now - t; t = now; if (s.done) return s; }
  return null;
}
