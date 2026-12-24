// How far you can see: how much of the View distance setting is on just now. No drawing and no three, so check.mjs can run it.
// (Finn, 2026-12-24: "increase the render distance by a bunch ... for people who have crazy PCs, add some options ... if there's above
// a certain number of bikes in the area, don't do it ... increase render distance and make everything chill".)
//
// The numbers are times the first view the game had (fog from 90 to 280 m, the near land and its trees out to UNIT). Three things
// hold it in, each let go slowly, so the far land only ever slides in and out and nothing pops:
// - a crowd of bikes in the picture (CROWD, coarse.js), and for HOLD s after;
// - slow frames: it comes in a step, and tries going out again after a minute, then two, and so on;
// - the ground: never past where it is made yet (`ready`, main.js updateTiles), which is what used to pop in from the air.
// The first two never take it under BASE, what Normal was until 2026-12-24.
export const UNIT = 320, BASE = 1.4;
export const VIEWS = { near: 0.75, normal: 2.2, far: 3.2, farther: 4.8, farthest: 7.5 };
const SLOW = 19.2, EASY = 17.4, HOLD = 8, OUT = 0.35, IN = 0.8;   // ms a frame, the same, s, and how fast it goes out and comes in, a second (guesses)
// SLOW: on a screen of 60 pictures a second, one in twelve missed (time counts, so a missed one weighs double). It was 21, one in seven, until the first ride through town ran near the edge.

export function createReach(first) {
  let passed = 0, k = first, ceiling = Infinity, ms = 16, slowFor = 0, again = 60, rest = 0, crowdFor = 0, wished = null, wants = first, warm = 0, tried = false;
  return {
    get now() { return k; },
    // The most it may be, crowds and unmade ground aside: how far out the ground is worth making.
    get most() { return Math.max(Math.min(wants, BASE), Math.min(wants, ceiling)); },
    // The story's own (`see` in main.js's playWorld): see at least this far whatever the setting (a number as in VIEWS), until wish(null). Still held in as above.
    wish(to) { wished = to; },
    // How long the last frame took, in ms, once a frame. A long stop (another tab, a load) says nothing.
    // The picture is black just now (second/readying.js): the next frame or two say nothing about the machine, and the view goes straight to where it is going.
    pass() { passed = 2; },
    took(t) {
      if (passed) { passed--; return; }
      if (!(t > 0 && t < 250) || (warm += t / 1000) < 10) return;   // nor do the first ten seconds, while things are still being made
      ms += (t - ms) * Math.min(1, t / 4000);   // over some four seconds
      slowFor = ms > SLOW ? slowFor + t / 1000 : 0;
      rest = ms < EASY ? rest + t / 1000 : 0;   // easy frames in a row, in s
      if (slowFor > 2 && Math.min(k, ceiling) > BASE) {
        ceiling = Math.max(BASE, k * 0.75); slowFor = 0; rest = 0; ms = 16;
        if (tried) again = Math.min(960, again * 2);   // going out again was too much: longer till the next try
        tried = false;
      } else if (rest > again && ceiling < wants) { ceiling *= 1.25; rest = 0; tried = true; }
    },
    frame(dt, { setting, crowd, ready }) {
      wants = Math.max(VIEWS[setting] ?? VIEWS.normal, wished ?? 0);
      crowdFor = crowd ? HOLD : Math.max(0, crowdFor - dt);
      const to = crowdFor > 0 ? Math.min(this.most, BASE) : this.most;
      if (passed) k = to;
      else k = k < to ? Math.min(to, k + OUT * dt * Math.max(1, k)) : Math.max(to, k - IN * dt * Math.max(1, k));
      return this.at(ready);
    },
    at: ready => Math.max(0.3, Math.min(k, ready / UNIT)),
  };
}
