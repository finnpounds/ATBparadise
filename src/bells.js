// Bells that answer (Finn, 2026-12-24: "Bell answers are really good"): ring your bell on a quiet street and, a breath after you stop, another
// one answers from somewhere you can't see. It gives back what you rang, stroke for stroke; go looking and it is already round another corner.
// Nothing on screen ever says so, and nothing is counted. No rendering, no sound: main.js says when you ring and plays what comes back.
import * as world from './world.js';

const STREET = 45, HOUSES = 3;                 // a street: this many buildings within so many metres
const NEAR = 32, FAR = 85, SEEN = 26;          // how far off the other bell is; come closer than SEEN, or into its sight, and it has moved
const WAIT = [1.1, 2.1], CHAT = 25, FULL = 7;  // seconds before it answers; a silence this long ends the talk; after so many answers it says good night
const REST = 200;                              // and then it is quiet for so many seconds
// All of the numbers above are guesses at what sounds like a person. Not heard by Finn.

const rest = (a, b) => { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); };
const wall = (b, pad = 0) => [b.x - b.w / 2 - pad, b.x + b.w / 2 + pad, b.z - b.d / 2 - pad, b.z + b.d / 2 + pad];
const inside = (b, x, z, pad) => { const [x0, x1, z0, z1] = wall(b, pad); return x > x0 && x < x1 && z > z0 && z < z1; };
// Does the straight line from one place to the other go through the building?
export function hides(b, ax, az, bx, bz) {
  const [x0, x1, z0, z1] = wall(b, -0.3), dx = bx - ax, dz = bz - az;
  let t0 = 0, t1 = 1;
  for (const [p, d, lo, hi] of [[ax, dx, x0, x1], [az, dz, z0, z1]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; }
    const a = (lo - p) / d, c = (hi - p) / d;
    t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c));
  }
  return t0 < t1;
}
const about = (x, z, r) => world.BUILDINGS.filter(b => Math.abs(b.x - x) < r + b.w / 2 && Math.abs(b.z - z) < r + b.d / 2);
export const onStreet = (x, z) => about(x, z, STREET).length >= HOUSES;
export const unseen = (list, x, z, at) => list.some(b => hides(b, x, z, at.x, at.z));

// Somewhere on the ground, behind a building from here, by a road or a path if there is one. roll() is 0 to 1.
export function corner(x, z, roll = Math.random, not = null) {
  const list = about(x, z, FAR);
  let best = null, least = Infinity;
  for (let i = 0; i < 48; i++) {
    const a = roll() * 2 * Math.PI, r = NEAR + (FAR - NEAR) * roll(), at = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r };
    if (world.surfaceAt(at.x, at.z) === 'water' || list.some(b => inside(b, at.x, at.z, 0.5)) || !unseen(list, x, z, at)) continue;
    const off = Math.min(20, world.nearestPath(at.x, at.z)[0]) + (not && Math.hypot(not.x - at.x, not.z - at.z) < 40 ? 30 : 0) + r / 20;
    if (off < least) { least = off; best = at; }
  }
  return best;
}
// The bell a street has: always the same one there, and never yours.
export function pitchOf(x, z, mine) {
  const p = 1700 * 2 ** (rest(Math.round(x / 90), Math.round(z / 90)) * 0.75);
  return Math.abs(p / mine - 1) < 0.09 ? mine * 0.8 : p;
}
// "Shave and a haircut": five strokes, long short short long, whatever the speed. It is never left hanging.
export function shave(times) {
  if (times.length !== 5) return 0;
  const g = times.slice(1).map((t, i) => t - times[i]), beat = (g[0] + g[1] + g[2] + g[3]) / 3;
  return beat > 0.3 && beat < 1.3 && [1, 0.5, 0.5, 1].every((want, i) => Math.abs(g[i] / beat - want) < 0.21) ? beat : 0;
}

export function createBells({ roll = Math.random } = {}) {
  let rang = [], due = 0, at = null, second = null, said = 0, last = -Infinity, hush = -Infinity, missed = false;
  const strokes = [];                           // what is still to be heard: { t, at, pitch, soft }
  let mine = 2500;
  return {
    // You rang: when (s), where you are, your bell's pitch. quiet: nothing about that would drown an answer or make a race of it.
    ring(t, x, z, pitch, quiet = true) {
      mine = pitch; strokes.length = 0;           // rung over, it stops and listens
      if (rang.length && t - rang.at(-1) > 1.6) rang = [];
      rang.push(t); if (rang.length > 8) rang.shift();
      due = quiet && onStreet(x, z) ? t + WAIT[0] + (WAIT[1] - WAIT[0]) * roll() : 0;
    },
    // Every frame. Gives the strokes to sound now, each { x, z, pitch, soft }.
    step(t, x, z) {
      if (due && t >= due) {
        due = 0;
        const run = rang; rang = [];
        if (t - last > CHAT) {                    // a new talk: one time in four nobody is in, but never twice running
          said = 0; at = second = null;
          if (t < hush) return [];
          if (!missed && roll() < 0.25) { missed = true; return []; }
        }
        missed = false;
        const list = about(x, z, FAR);
        if (!at || Math.hypot(at.x - x, at.z - z) < SEEN || Math.hypot(at.x - x, at.z - z) > FAR + 25 || !unseen(list, x, z, at)) at = corner(x, z, roll, at);
        if (!at) return [];
        said++; last = t;
        const pitch = pitchOf(x, z, mine), beat = shave(run);
        const put = (s, who, p, soft) => strokes.push({ t: t + s, x: who.x, z: who.z, pitch: p, soft });
        if (beat) { put(0, at, pitch, 1); put(beat, at, pitch, 1); }       // two bits
        else if (said >= FULL) { put(0, at, pitch, 0.9); put(1.1, at, pitch, 0.6); hush = t + REST; last = -Infinity; }   // good night
        else {
          const from = run.slice(-4);
          from.forEach(q => put(q - from[0], at, pitch, 1));
          if (said === 4) { second = corner(x, z, roll, at); if (second) put(from.at(-1) - from[0] + 1.7, second, pitch * 1.26, 0.6); }   // and one farther off has been listening
        }
      }
      const now = strokes.filter(s => s.t <= t);
      for (const s of now) strokes.splice(strokes.indexOf(s), 1);
      return now;
    },
    get talking() { return strokes.length > 0 || due > 0; }, get at() { return at; }, get said() { return said; },
  };
}
