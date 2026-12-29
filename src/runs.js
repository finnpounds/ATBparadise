// Timed runs: the sprints between their gates, and every named trail from one end to the other. Riding by times you without a word
// (Finn, 2026-12-25, to "sprints that don't grab you ... every named trail would remember your fastest and cleanest runs": "all. great
// calls"); a sprint is a race only when you ask for one. No rendering; main.js runs it and shows what comes of it, check.mjs rides it.
import { SEGMENTS, PATHS, crossesStart, height, blocked, surfaceAt } from './world.js';

export const LEAST = 80;        // m: a named trail shorter than this is not timed
export const INSET = 10;        // m in from each end of a trail to its start and finish lines, so a corner cut at the junction is no matter
const WIDE = 6;                 // m to the side of the trail its start line reaches
const OFF = 12, OFF_FOR = 5;    // a run is let go after this many seconds more than this many metres from the trail
const STOOD = 20;               // and after standing still this long: that is a rest, not a run
const LET_UP = 0.25;            // s off the brakes before pulling them again counts as another time
const TOUCH = 0.15;             // how far a lever is pulled before it is braking

// ---- What is timed ----
// Every named trail once, by its longest piece: { name, pts, at: metres along at each point, length, loop, gated }. gated: its sprint runs
// the whole of it, so that way its time is the sprint's. Worked out when first asked for, with the land finished.
let all = null;
const strip = name => name.replace(/ (sprint|run|lap)$/i, '').toLowerCase();
export function courses() {
  if (all) return all;
  const by = new Map();
  for (const p of PATHS) if (p.name && p.surface !== 'road' && !p.gap && p.pts.length >= 4) {
    const c = course(p.name, p.pts);
    if (c.length >= LEAST && !(by.get(p.name)?.length >= c.length)) by.set(p.name, c);
  }
  return all = [...by.values()];
}
function course(name, line) {
  const n = line.length, loop = n > 6 && Math.hypot(line[0] - line[n - 2], line[1] - line[n - 1]) < 8, pts = loop ? [...line, line[0], line[1]] : line, at = [0];
  for (let i = 2; i < pts.length; i += 2) at.push(at.at(-1) + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  const length = at.at(-1), gate = SEGMENTS.find(s => strip(s.name) === name.toLowerCase() && s.length > length * 0.85 && (s.lap || Math.hypot(s.pts[0] - line[0], s.pts[1] - line[1]) < 30));
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); z0 = Math.min(z0, pts[i + 1]); z1 = Math.max(z1, pts[i + 1]); }
  return { name, pts, at, length, loop, gated: gate?.name ?? null, box: [x0 - WIDE, x1 + WIDE, z0 - WIDE, z1 + WIDE] };
}
// How far along a course (x, z) is and how far from it: [s, d], looking only between `from` and `to` metres along (past the ends of a loop they go round).
// expect: [s, ux, uz], where you should be by now and the way you are going. Where a trail doubles back beside itself (Red Leaf's hairpins), it is
// the leg you were riding, and the one that goes your way.
export function along(c, x, z, from = 0, to = c.length, expect = null) {
  let best = [0, Infinity], least = Infinity;
  const look = (lo, hi) => {
    for (let i = 0; i < c.at.length - 1; i++) {
      if (c.at[i + 1] < lo || c.at[i] > hi) continue;
      const ax = c.pts[2 * i], az = c.pts[2 * i + 1], dx = c.pts[2 * i + 2] - ax, dz = c.pts[2 * i + 3] - az, l2 = dx * dx + dz * dz;
      if (!l2) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      const s = c.at[i] + t * Math.sqrt(l2);
      let far = expect === null ? 0 : Math.abs(s - expect[0]);
      if (c.loop) far = Math.min(far, Math.abs(c.length - far));
      const score = d + far * 0.1 + (expect === null ? 0 : 3 * Math.max(0, -(dx * expect[1] + dz * expect[2]) / Math.sqrt(l2)));
      if (score < least) { least = score; best = [s, d]; }
    }
  };
  look(from, to);
  if (c.loop) { if (from < 0) look(from + c.length, c.length); if (to > c.length) look(0, to - c.length); }
  return best;
}

// ---- The ways along a trail: 'a' as it is drawn, 'b' back again ----
export function wayWord(c, way) {
  if (c.lap) return '';
  if (c.loop) {                                    // which way round, seen from above (x is east, z south)
    let area = 0;
    for (let i = 0; i < c.pts.length - 2; i += 2) area += c.pts[i] * c.pts[i + 3] - c.pts[i + 2] * c.pts[i + 1];
    return area > 0 === (way === 'a') ? 'clockwise' : 'anticlockwise';
  }
  const n = c.pts.length, k = way === 'a' ? 1 : -1, dx = (c.pts[n - 2] - c.pts[0]) * k, dz = (c.pts[n - 1] - c.pts[1]) * k;
  const up = (height(c.pts[n - 2], c.pts[n - 1]) - height(c.pts[0], c.pts[1])) * k;
  if (Math.abs(up) > 6 && Math.abs(up) > c.length * 0.015) return up > 0 ? 'up' : 'down';
  return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'eastbound' : 'westbound') : dz > 0 ? 'southbound' : 'northbound';
}

// ---- How clean a run is: times on the brakes, and times a foot went down (a dab, a walk, a crash) ----
const clean = () => ({ brakes: 0, feet: 0, let: LET_UP, down: false });
function watch(f, bike, input, dt) {
  const on = Math.max(input.brake || 0, input.front || 0, input.rear || 0) > TOUCH, down = !!(bike.dab || bike.walking || bike.looped > 0);
  if (on && f.let >= LET_UP) f.brakes++;
  f.let = on ? 0 : f.let + dt;
  if (down && !f.down) f.feet++;
  f.down = down;
}
export const faultWords = ([brakes, feet]) => !brakes && !feet ? 'no brakes, no foot down'
  : [brakes && (brakes === 1 ? 'braked once' : `braked ${brakes} times`), feet && (feet === 1 ? '1 foot down' : `${feet} feet down`)].filter(Boolean).join(', ');
// Cleaner: fewer faults, a foot down counting as one like a pull of the brakes; the quicker of two as clean.
const cleaner = (a, b) => !b || a[0] + a[1] < b[0] + b[1] || (a[0] + a[1] === b[0] + b[1] && a[2] < b[2]);

// ---- What is remembered: state.runs[name][way] = { t: the fastest, c: [brakes, feet, seconds] of the cleanest } ----
// A sprint's fastest is state.best, as it always was. Returns what the run was: { first, fastest, by, cleanest, was }.
export function remember(state, name, way, t, f, { best, cut } = {}) {
  const r = ((state.runs ??= {})[name] ??= {})[way] ??= {}, was = best !== undefined ? best : r.t ?? null, c = [f.brakes, f.feet, Math.round(t * 10) / 10];
  const out = { first: was == null, fastest: was == null || t < was, by: was == null ? 0 : was - t, was, cleanest: !cut && cleaner(c, r.c), perfect: !c[0] && !c[1], c };
  if (best === undefined && out.fastest) r.t = Math.round(t * 100) / 100;
  if (out.cleanest) r.c = c;
  return out;
}
// The records of a trail, a way each that has been ridden: [{ way, word, t, c }].
export function records(state, name) {
  const c = courses().find(q => q.name === name);
  if (!c) return [];
  return ['a', 'b'].map(way => { const gate = way === 'a' && c.gated, r = state.runs?.[gate || name]?.[way]; return { way, word: wayWord(c, way), t: gate ? state.best?.[gate] : r?.t, c: r?.c }; }).filter(r => r.t != null);
}
// Which way along it a bike on a trail is pointed.
export function wayOf(name, bike) {
  const c = courses().find(q => q.name === name);
  if (!c) return null;
  return goes(c, along(c, bike.x, bike.z)[0], Math.sin(bike.heading), Math.cos(bike.heading));
}
// The way along it that (ux, uz) points at `s` metres.
function goes(c, s, ux, uz) {
  let i = 0;
  while (i < c.at.length - 2 && c.at[i + 1] <= s) i++;
  return (c.pts[2 * i + 2] - c.pts[2 * i]) * ux + (c.pts[2 * i + 3] - c.pts[2 * i + 1]) * uz >= 0 ? 'a' : 'b';
}

// ---- A sprint, post to post ----
// Where its two ends are shown: a short wooden post beside the trail at each, one white band at the start and two at the end (Finn, 2026-12-29, of
// the green and red gates that stood across the trail: "need to go. They just like look terrible"). On the nearest open ground off every trail.
// A lap ends where it starts, so it has the one. [{ s, x, z, bands }]
export function sprintPosts() {
  return SEGMENTS.flatMap(s => (s.lap ? [0] : [0, s.pts.length - 4]).map(i => {
    const [x, z, x2, z2] = s.pts.slice(i, i + 4), l = Math.hypot(x2 - x, z2 - z) || 1, y = height(x, z);
    // How far off the nearest trail's edge a spot is, by its width there: a wide road can be nearer than a path whose middle is.
    const by = PATHS.flatMap(p => { const o = []; for (let k = 0; k < p.pts.length; k += 2) if (Math.abs(p.pts[k] - x) < 30 && Math.abs(p.pts[k + 1] - z) < 30) o.push([p.pts[k], p.pts[k + 1], Math.max(p.half, p.wide?.[k / 2] ?? 0)]); return o; });
    const off = (px, pz) => by.reduce((m, [u, v, half]) => Math.min(m, Math.hypot(u - px, v - pz) - half), Infinity);
    let at = null;
    for (let d = 1; d < 9 && !at; d += 0.25) for (let k = 0; k < 24 && !at; k++) {         // the nearest open ground: straight out to a side first, then round
      const a = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 12, side = d * Math.cos(a), on = d * Math.sin(a);
      const px = x + (side * (z2 - z) + on * (x2 - x)) / l, pz = z + (on * (z2 - z) - side * (x2 - x)) / l;
      if (off(px, pz) > 0.3 && Math.abs(height(px, pz) - y) < 0.3 + d * 0.6 && surfaceAt(px, pz) !== 'water' && !blocked(px, pz)) at = { x: px, z: pz };
    }
    return { s, bands: i ? 2 : 1, ...(at ?? { x: x - 2.3 * (z2 - z) / l, z: z + 2.3 * (x2 - x) / l }), clear: !!at };
  }));
}
// Metres along at each of its points: they are not evenly spaced where a bend was opened out, and going by their number called clean runs of
// Ruadh Ridge and Balnain Burn cut.
const marks = new WeakMap();
const metresOf = s => {
  if (!(marks.get(s)?.length === s.pts.length / 2)) marks.set(s, s.pts.reduce((m, v, i, p) => (i % 2 || m.push(i ? m.at(-1) + Math.hypot(v - p[i - 2], p[i + 1] - p[i - 1]) : 0), m), []));
  return marks.get(s);
};
export const startSprint = s => ({ s, t: 0, k: 0, f: clean() });
// A frame of it. '' while it goes on, 'done' at its end, 'gone' when you are riding somewhere else, 'left' for a lap left.
// A sprint is won at its end, however you get there (Finn, 2026-12-21: "you should be able to just ride straight
// up the mountain ... the objective is get through the gate, not stay on the course"): leaving the course never ends
// it. Where you are along it (for the minimap's line) is the nearest point of what is left of it, within 45 m. The gate counts once
// you have been 20 m from it, so a course that ends near where it starts can't finish at the start.
// A shortcut still sets a time and a best, but par's gold (5 caps once) needs the course (straight lines beat most
// pars easily: Westgratweg's 651 m are 98 m as the crow flies). The run is cut once it has got along the course more
// than an eighth of its length (60 m at least) farther than you have ridden, which is straight up through the
// switchbacks; cutting the odd corner, swinging wide or a detour stays clean.
// A lap ends where it starts, so it still goes point by point, and 45 m off it for four seconds ends it.
export function stepSprint(r, bike, input, dt) {
  const p = r.s.pts, end = p.length - 2, gap = k => Math.hypot(p[k] - bike.x, p[k + 1] - bike.z);
  r.t += dt;
  watch(r.f, bike, input, dt);
  if (r.s.lap) while (r.k < end && gap(r.k + 2) < gap(r.k)) r.k += 2;
  else {                                           // still on it, no farther on than the next stretch: a leg of the trail right beside this one is not a jump to it
    const m = metresOf(r.s), on = gap(r.k) < 8 ? m[r.k / 2] + 20 : Infinity;
    for (let k = r.k + 2, best = Math.min(45, gap(r.k)); k <= end && m[k / 2] <= on; k += 2) if (gap(k) < best) { best = gap(k); r.k = k; }
  }
  if (gap(end) > 20) r.away = true;
  r.off = gap(r.k) > 45 ? (r.off || 0) + dt : 0;
  r.ridden = (r.ridden || 0) + Math.hypot(bike.vx, bike.vz) * dt;
  if (metresOf(r.s)[r.k / 2] - r.ridden > Math.max(60, r.s.length / 8)) r.cut = true;
  // Off the course and going away from the gate is somebody riding somewhere else, not a short cut.
  r.gone = r.off > 0 && gap(end) > Math.hypot(p[end] - p[0], p[end + 1] - p[1]) + 40 ? (r.gone || 0) + dt : 0;
  if (r.gone > 4 && !r.s.lap) return 'gone';
  if (r.off > 4 && r.s.lap) return 'left';
  return (r.s.lap ? r.k >= end && gap(r.k) < 9 : r.away && gap(end) < 9) ? 'done' : '';
}
// The start lines you are stood at, near enough to be asked if you want to race: [{ s, past }] (past: over the line already). Two can share a spot.
export function gatesHere(bike) {
  const out = [];
  for (const s of SEGMENTS) {
    const [x, z, x2, z2] = s.pts, dx = bike.x - x, dz = bike.z - z;
    if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue;
    const len = Math.hypot(x2 - x, z2 - z) || 1, u = (dx * (x2 - x) + dz * (z2 - z)) / len, v = (dx * (z2 - z) - dz * (x2 - x)) / len;
    if (u > -14 && u < 3 && Math.abs(v) < 5) out.push({ s, past: u >= 0 });
  }
  return out;
}

// ---- The watch that is always going ----
// frame() once a frame of riding, with the levers as pulled; gives back the runs finished in it: { kind: 'sprint', run } or
// { kind: 'trail', c, way, t, f }. skip is a sprint being raced, which main.js times itself. mark(run, dt) is called for each sprint under way (the ghost's recording).
export function createWatch({ mark = () => {} } = {}) {
  let sprints = [], trails = new Map(), was = null, still = 0, thrown = false;
  const near = new Map();                               // the course's end last seen near, and how far in from it the bike was
  const drop = () => { sprints = []; trails.clear(); near.clear(); was = null; still = 0; };
  const begin = (c, dir, s) => trails.set(c, { c, dir, s, from: s, gone: 0, most: 0, ridden: 0, t: 0, off: 0, f: clean() });
  return {
    drop,
    under: () => ({ sprints, trails: [...trails.values()] }),
    // Thrown off (a ragdoll crash): the clocks go on, a foot went down, and where you get up is no jump.
    crash(dt) {
      for (const r of [...sprints, ...trails.values()]) { r.t += dt; if (!r.f.down) { r.f.feet++; r.f.down = true; } }
      thrown = true;
    },
    frame(bike, input, dt, skip = null) {
      const out = [], v = Math.hypot(bike.vx, bike.vz);
      if (was && !thrown && Math.hypot(bike.x - was.x, bike.z - was.z) > 3) drop();   // put somewhere else: a lift, the map, a rescue
      thrown = false;
      still = v < 0.5 ? still + dt : 0;
      if (still > STOOD) drop();
      // The sprints.
      sprints = sprints.filter(r => {
        if (r.s === skip) return false;
        mark(r, bike, dt);
        const end = stepSprint(r, bike, input, dt);
        if (end === 'done') out.push({ kind: 'sprint', run: r });
        return !end;
      });
      if (was && v > 1) for (const s of SEGMENTS) if (s !== skip && crossesStart(s, was, bike)) { sprints = sprints.filter(r => r.s !== s); sprints.push(startSprint(s)); }
      // The trails.
      for (const [c, r] of trails) {
        r.t += dt;
        r.ridden += v * dt;
        watch(r.f, bike, input, dt);
        const on = c.loop ? Math.sign(r.gone) : r.dir === 'a' ? 1 : -1, [s, d] = along(c, bike.x, bike.z, r.s - 25, r.s + 25, [r.s + on * v * dt, on * bike.vx / (v || 1), on * bike.vz / (v || 1)]);
        r.off = d > OFF ? r.off + dt : 0;
        if (d <= OFF) {
          let by = s - r.s;
          if (c.loop) by -= Math.round(by / c.length) * c.length;
          r.gone += by; r.s = s;
          if (Math.abs(r.gone) > Math.abs(r.most)) r.most = r.gone;
        }
        const back = c.loop && Math.abs(r.most) - Math.abs(r.gone) > 30, cut = Math.abs(r.gone) - r.ridden > Math.max(20, c.length / 8);   // turned round; or through the woods between its bends
        const way = c.loop ? (r.gone > 0 ? 'a' : 'b') : r.dir, there = c.loop ? Math.abs(r.gone) >= c.length - INSET : way === 'a' ? r.s >= c.length - INSET : r.s <= INSET;
        if (r.off > OFF_FOR || back || cut) trails.delete(c);
        else if (there && d < OFF) {
          trails.delete(c);
          if (!(way === 'a' && c.gated)) out.push({ kind: 'trail', c, way, t: r.t, f: r.f });
        }
      }
      for (const c of courses()) {
        const [x0, x1, z0, z1] = c.box;
        if (bike.x < x0 || bike.x > x1 || bike.z < z0 || bike.z > z1) continue;
        if (c.loop) {                                   // a loop is a lap from wherever you came onto it
          if (trails.has(c) || v < 1) continue;
          const [s, d] = along(c, bike.x, bike.z);
          if (d < 3) begin(c, 0, s);
          continue;
        }
        const n = c.pts.length;
        for (const [way, x, z] of [['a', c.pts[0], c.pts[1]], ['b', c.pts[n - 2], c.pts[n - 1]]]) {
          const key = c.name + way;
          if (Math.hypot(bike.x - x, bike.z - z) > INSET + 10) { near.delete(key); continue; }
          const [s, d] = way === 'a' ? along(c, bike.x, bike.z, 0, 30) : along(c, bike.x, bike.z, c.length - 30, c.length), u = way === 'a' ? s : c.length - s;
          // not where the trail comes back past its own end, part way through a run of it (Bluff Trail), or going the other way there
          const on = trails.get(c), busy = on && !on.off && Math.abs(on.s - s) > 12;
          if (near.get(key) < INSET && u >= INSET && d < WIDE && v > 1 && !busy && goes(c, s, bike.vx, bike.vz) === way) begin(c, way, s);
          near.set(key, d < INSET * 2 ? u : Infinity);
        }
      }
      was = { x: bike.x, z: bike.z };
      return out;
    },
  };
}
