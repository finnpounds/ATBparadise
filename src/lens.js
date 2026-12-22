// Photos and replays with no drawing: what a camera sees in its frame (and what it is a picture of), the
// replay's record of the last half minute of riding, and the field guide. photo.js draws and plays them;
// check.mjs checks them.
import * as US from './units.js';

// A lens's focal length (mm, on 35 mm film, 24 mm tall) as the camera's vertical field of view in degrees.
export const fovFor = mm => 2 * Math.atan(12 / mm) * 180 / Math.PI;

// The field guide: what can be photographed, and what the first good picture of each pays.
// Cats count one by one, by name (animals.js's CATS); everything else by kind.
export const GUIDE = {
  buck: { name: 'a buck', pay: 3 }, doe: { name: 'a doe', pay: 2 }, fawn: { name: 'a fawn', pay: 2 },
  rabbit: { name: 'a rabbit', pay: 2 }, goose: { name: 'a goose', pay: 2 }, squirrel: { name: 'a squirrel', pay: 3 },
  frog: { name: 'a frog', pay: 2 }, turtle: { name: 'a painted turtle', pay: 2 }, boxturtle: { name: 'a box turtle', pay: 3 }, dog: { name: 'the shop dog', pay: 2 },
};
export const CAT_PAY = 1;
// The smallest a subject may be in the frame and still count (its height over the frame's), and the size of a good one.
export const MIN_FILL = 0.06, GOOD_FILL = 0.12;

// Is the line from a to b ([x, y, z]) clear of the ground and of tree trunks? world: world.js (height, TREES, treeRadius).
export function lineClear(world, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dz);
  for (let s = 1; s < len - 0.5; s += 1) {             // the ground, every metre
    const k = s / len;
    if (world.height(a[0] + dx * k, a[2] + dz * k) > a[1] + dy * k + 0.05) return false;
  }
  if (len < 0.01) return true;
  const ux = dx / len, uz = dz / len, lo = Math.min(a[1], b[1]);
  for (const [x, z, size] of world.TREES) {            // trunks: a tree standing across the line hides what is behind it
    const ex = x - a[0], ez = z - a[2], along = ex * ux + ez * uz;
    if (along < 0.3 || along > len - 0.3) continue;
    if (Math.abs(ex * uz - ez * ux) < world.treeRadius(size) && lo < world.height(x, z) + 6) return false;
  }
  return true;
}

// What is in a picture. cam: { at: [x, y, z], fwd: [x, y, z] (unit), up: [x, y, z] (unit, square to fwd), fov (degrees,
// vertical), aspect }. subjects: [{ kind, name?, at: [x, y, z] (its middle), h (its height, m) }].
// clear(a, b): whether a line is clear (lineClear). Returns those in the frame, big enough and not hidden, nearest
// first, each with how far it is, how much of the frame's height it fills and how far from the middle (0 to 1).
export function framed(cam, subjects, clear = () => true) {
  const [fx, fy, fz] = cam.fwd, [ux, uy, uz] = cam.up;
  const rx = fy * uz - fz * uy, ry = fz * ux - fx * uz, rz = fx * uy - fy * ux;   // fwd × up: to the right
  const t = Math.tan(cam.fov * Math.PI / 360), seen = [];
  for (const s of subjects) {
    const dx = s.at[0] - cam.at[0], dy = s.at[1] - cam.at[1], dz = s.at[2] - cam.at[2];
    const depth = dx * fx + dy * fy + dz * fz;
    if (depth < 0.4) continue;
    const sx = (dx * rx + dy * ry + dz * rz) / (depth * t * cam.aspect), sy = (dx * ux + dy * uy + dz * uz) / (depth * t);
    if (Math.abs(sx) > 0.95 || Math.abs(sy) > 0.95) continue;
    const fill = s.h / (2 * depth * t);
    if (fill < MIN_FILL || !clear(cam.at, s.at)) continue;
    seen.push({ ...s, dist: Math.hypot(dx, dy, dz), fill, off: Math.max(Math.abs(sx), Math.abs(sy)) });
  }
  return seen.sort((a, b) => a.dist - b.dist);
}

// A kind's name in a sentence: "a black-capped chickadee", "an American robin" (many: "two American robins").
export const prose = name => /^American/.test(name) ? name : name[0].toLowerCase() + name.slice(1);
export const aBird = (name, n = 1) => n === 1 ? `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${prose(name)}` : `${n} ${prose(name)}${name.endsWith('s') ? '' : 's'}`;

const WORDS = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const PLURAL = { buck: 'bucks', doe: 'does', fawn: 'fawns', rabbit: 'rabbits', goose: 'geese', squirrel: 'squirrels', frog: 'frogs', turtle: 'painted turtles', boxturtle: 'box turtles', dog: 'dogs' };
// A picture's caption from what is in it: "A buck, two does and Pepper the cat, 24 m." or '' for none.
export function caption(seen) {
  if (!seen.length) return '';
  const counts = new Map();
  for (const s of [...seen.filter(q => q.kind !== 'bike'), ...seen.filter(q => q.kind === 'bike')]) {   // the bike last
    const key = s.kind === 'cat' ? `${s.name} the cat` : s.kind === 'person' || s.kind === 'bird' || s.kind === 'legend' ? s.name : s.kind === 'bike' ? `your ${s.name}` : s.kind;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const birds = new Set(seen.filter(q => q.kind === 'bird').map(q => q.name));   // birds by their kind's name: "a blue jay", "two blue jays"
  const parts = [...counts].map(([k, n]) => GUIDE[k] ? (n === 1 ? GUIDE[k].name : `${WORDS[n] ?? n} ${PLURAL[k]}`)
    : birds.has(k) ? aBird(k, n).replace(/^\d+/, d => WORDS[d] ?? d) : k);
  const said = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
  const near = seen.find(s => s.kind !== 'bike');
  return said[0].toUpperCase() + said.slice(1) + (near ? `, ${US.feet(near.dist)}.` : '.');
}

// The field guide entries a picture adds, and what they pay: [{ key, name, pay }]. guide: state.guide (key → count).
// Only subjects big enough to see well (GOOD_FILL) count.
export function newEntries(seen, guide = {}) {
  const out = [];
  for (const s of seen) {
    if (s.fill < GOOD_FILL) continue;
    const key = s.kind === 'cat' ? `cat:${s.name}` : s.kind;
    if (!(s.kind === 'cat' || GUIDE[s.kind]) || guide[key] || out.some(e => e.key === key)) continue;
    out.push({ key, name: s.kind === 'cat' ? `${s.name} the cat` : GUIDE[s.kind].name, pay: s.kind === 'cat' ? CAT_PAY : GUIDE[s.kind].pay });
  }
  return out;
}

// The replay: the last `seconds` of riding, a copy of the bike's numbers each frame, with the time it was taken.
// Only plain numbers and flags are kept (not the tune, nor the queued shifts).
export function createReplay(seconds = 30) {
  const frames = [];
  return {
    frames,
    // A frame of riding: t is the game's clock in seconds, pedalling whether the legs were turning.
    push(t, bike, pedalling) {
      const f = { t, pedalling };
      for (const k in bike) { const v = bike[k]; if (typeof v === 'number' || typeof v === 'boolean') f[k] = v; }
      frames.push(f);
      while (frames.length > 2 && t - frames[0].t > seconds) frames.shift();
    },
    // A gap in the riding (a crash, fast travel, a chairlift): the replay starts again after it.
    cut() { frames.length = 0; },
    length: () => frames.length > 1 ? frames.at(-1).t - frames[0].t : 0,
    // The frame at s seconds from the start of the record (held at the ends).
    at(s) {
      if (!frames.length) return null;
      const t = frames[0].t + s;
      let lo = 0, hi = frames.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (frames[m].t <= t) lo = m; else hi = m; }
      return t >= frames[hi].t ? frames[hi] : frames[lo];
    },
  };
}
