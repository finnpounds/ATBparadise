// Other riders out on the trails, doing their own thing (Finn, 2026-12-19: "other just like NPC riders whipping around in
// the game doing their own thing, and they should be able to like be broken down on the side of the trail, and you can
// like fix their stuff if you have the right materials"). Each rides a bike from the rigs, at their own pace, along the
// paths, choosing at each junction by the kind of trail they like. They say hello going by. Now and then one of them
// (never one you can see) breaks down and waits by the trail for a while: stop, and the action button offers what you
// can give (breakdowns.js NEEDS and helps). No rendering: main.js draws them.
import { PATHS, height, HALF } from './world.js';
import { PRESETS, resolve } from './catalogue.js';
import { NEED_KINDS, NEEDS } from './breakdowns.js';

const G = 9.8;
// look: shirt, shorts, skin, hair, cap (or null). pace: m/s on flat dirt. likes: how keen they are on each kind of path.
export const ROSTER = [
  { id: 'kai', name: 'Kai', rig: 'XTR race bike', pace: 7.6, likes: { dirt: 3, rock: 3, gravel: 1, road: 0.3 },
    look: [0x0ea5e9, 0x111827, 0xc68e62, 0x1a1a1a, null], says: ['On your left!', 'Rider back!', "Flow's good today."] },
  { id: 'june', name: 'June', rig: 'Basket bike', pace: 4.6, likes: { road: 2, gravel: 3, dirt: 1, rock: 0.2 },
    look: [0xfbbf24, 0x3b82f6, 0xf1c9a5, 0x7c2d12, 0xe11d48], says: ['Morning!', 'Lovely out, isn\'t it?', 'Mind the geese down by the water.'] },
  { id: 'dez', name: 'Dez', rig: 'Freewheel klunker', pace: 6, likes: { dirt: 3, rock: 2, gravel: 1, road: 0.5 },
    look: [0x7c3aed, 0x4b5563, 0x8d5a3b, 0x111111, 0xf97316], says: ['Coaster brakes, baby!', 'Nice rig.', 'Yeehaw.'] },
  { id: 'ola', name: 'Ola', rig: 'Drop-bar tourer', pace: 6.4, likes: { gravel: 3, road: 2, dirt: 1, rock: 0.3 },
    look: [0x16a34a, 0x1f2937, 0xe8bf9a, 0xd6b370, null], says: ['Hello there!', "Thirty miles in. Who's counting?", 'Beautiful light today.'] },
  { id: 'remy', name: 'Remy', rig: 'Modern 1×12 ripper', pace: 7.2, likes: { rock: 3, dirt: 3, gravel: 0.6, road: 0.2 },
    look: [0xdc2626, 0x0f172a, 0xa86b45, 0x111111, null], says: ['Sick bike, dude.', 'Did you hit the drop back there?', 'Heads up!'] },
  { id: 'bea', name: 'Bea', rig: "Stock '92 Karakoram", pace: 5.6, likes: { dirt: 2, gravel: 2, road: 1, rock: 1 },
    look: [0xf472b6, 0x6b4f2e, 0xd9a47a, 0x9ca3af, 0x2f5d8a], says: ['Same bike!', 'Hiya.', "Don't tell anyone where the blueberries are."] },
  { id: 'sam', name: 'Sam', rig: 'Disc 2× monstercross', pace: 6.8, likes: { gravel: 3, dirt: 2, road: 1, rock: 1 },
    look: [0x65a30d, 0x57534e, 0xf0c8a0, 0xc08a3e, 0x111827], says: ['Morning.', 'Passing on your left.', 'Good day for it.'] },
];

// The junctions: path points within 2 m of a point on another path. key(path, point index) -> [[path, point index], ...]
const key = (p, k) => p * 65536 + k;
const LINKS = new Map();
{
  const cells = new Map(), cell = (x, z) => `${Math.floor(x / 3)},${Math.floor(z / 3)}`;
  PATHS.forEach((p, i) => { for (let k = 0; k < p.pts.length; k += 2) { const c = cell(p.pts[k], p.pts[k + 1]); (cells.get(c) ?? cells.set(c, []).get(c)).push([i, k]); } });
  PATHS.forEach((p, i) => {
    for (let k = 0; k < p.pts.length; k += 2) {
      const x = p.pts[k], z = p.pts[k + 1], cx = Math.floor(x / 3), cz = Math.floor(z / 3), out = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [q, m] of cells.get(`${cx + a},${cz + b}`) ?? [])
        if (q !== i && Math.hypot(PATHS[q].pts[m] - x, PATHS[q].pts[m + 1] - z) < 2 && !out.some(o => o[0] === q)) out.push([q, m]);
      if (out.length) LINKS.set(key(i, k), out);
    }
  });
}
export const JUNCTIONS = LINKS.size;
const SPEEDS = { road: 1.15, gravel: 1.05, dirt: 1, rock: 0.85 };
const BREAK_EVERY = [240, 540];   // seconds of riding between one rider breaking down and the next (only one at a time)
export const WAITS = 540;         // seconds a broken-down rider waits for help before sorting it out themselves
const pts = r => PATHS[r.p].pts;
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const dirOf = (q, m, d) => Math.atan2(PATHS[q].pts[m + 2 * d] - PATHS[q].pts[m], PATHS[q].pts[m + 2 * d + 1] - PATHS[q].pts[m + 1]);

export function createRiders(rand = Math.random) {
  // Paths worth starting on: joined to others, long enough, and not right at the map's edge.
  const joined = new Set([...LINKS.keys()].map(k => Math.floor(k / 65536)));   // paths that meet another: none starts on an island
  const usable = PATHS.map((p, i) => i).filter(i => joined.has(i) && PATHS[i].pts.length >= 4 && Math.abs(PATHS[i].pts[0]) < HALF - 10 && Math.abs(PATHS[i].pts[1]) < HALF - 10);
  const riders = ROSTER.map(who => {
    const liked = usable.filter(i => (who.likes[PATHS[i].surface] ?? 1) >= 1);
    const p = (liked.length ? liked : usable)[Math.floor(rand() * (liked.length || usable.length))];
    const k = 2 * Math.floor(rand() * (PATHS[p].pts.length / 2 - 1));
    const r = { ...who, wheel: resolve(PRESETS[who.rig]).frame.wheel, p, k, dir: 1, t: 0, v: who.pace * 0.6, x: 0, z: 0, y: 0, heading: 0, lean: 0, pitch: 0,
      crank: rand() * 6, steer: 0, pedalling: true, broken: null, swerve: 0, metres: 0, paths: new Set([p]), saidAt: -1e9, called: false };
    place(r, 0);
    r.heading = dirOf(r.p, r.k, r.dir);
    return r;
  });
  let clock = 0, nextBreak = BREAK_EVERY[0] + rand() * (BREAK_EVERY[1] - BREAK_EVERY[0]), lastSaid = -1e9;

  // Where along its segment a rider is: on the right of the trail's middle, as people keep right.
  function place(r, dt) {
    const P = pts(r), n = r.k + 2 * r.dir, len = Math.hypot(P[n] - P[r.k], P[n + 1] - P[r.k + 1]) || 1, u = Math.min(1, r.t / len);
    const dx = (P[n] - P[r.k]) / len, dz = (P[n + 1] - P[r.k + 1]) / len, side = r.broken ? 2.3 : Math.min(0.7, PATHS[r.p].half * 0.4) + r.swerve;
    const x = P[r.k] + (P[n] - P[r.k]) * u - dz * side, z = P[r.k + 1] + (P[n + 1] - P[r.k + 1]) * u + dx * side;
    const was = r.heading, want = Math.atan2(dx, dz);
    r.heading = dt ? was + angle(want - was) * Math.min(1, dt * 5) : want;
    const yaw = dt ? angle(r.heading - was) / dt : 0;
    r.lean += (Math.max(-0.6, Math.min(0.6, Math.atan(-r.v * yaw / G))) - r.lean) * Math.min(1, dt * 6);
    r.steer = r.v > 0.5 ? Math.max(-0.5, Math.min(0.5, -yaw * 1.07 / r.v)) : 0;
    r.x = x; r.z = z; r.y = height(x, z);
    r.pitch = Math.atan((height(P[n], P[n + 1]) - height(P[r.k], P[r.k + 1])) / len);
    return len;
  }
  // At a point: carry on along this path, or turn onto another one here; at a dead end, turn round.
  function choose(r) {
    const P = pts(r), last = P.length - 2, comingFrom = r.heading, options = [];
    const add = (q, m, d) => {
      const n = m + 2 * d;
      if (n < 0 || n > PATHS[q].pts.length - 2) return;
      const turn = Math.abs(angle(dirOf(q, m, d) - comingFrom));
      if (turn > 2.4) return;                                   // not straight back the way they came
      options.push({ q, m, d, w: (r.likes[PATHS[q].surface] ?? 1) * (turn < 0.8 ? 1.5 : 0.6) * (q === r.p ? 2 : 1) + 0.05 });
    };
    add(r.p, r.k, r.dir);
    for (const [q, m] of LINKS.get(key(r.p, r.k)) ?? []) { add(q, m, 1); add(q, m, -1); }
    if (!options.length) { r.dir = -r.dir; if (r.k + 2 * r.dir < 0 || r.k + 2 * r.dir > last) r.dir = -r.dir; return; }
    let pick = rand() * options.reduce((s, o) => s + o.w, 0), o = options[0];
    for (o of options) if ((pick -= o.w) <= 0) break;
    r.p = o.q; r.k = o.m; r.dir = o.d;
    r.paths.add(o.q);
  }

  // dt seconds go by. player: { x, z, v (m/s), heading }. Returns what was said or happened, for main.js to show.
  function step(dt, player = { x: 1e9, z: 1e9, v: 0, heading: 0 }) {
    clock += dt;
    const events = [];
    if (!riders.some(r => r.broken) && (nextBreak -= dt) <= 0) {
      // Someone breaks down where you can't see it happen, so they're come across rather than watched.
      // Out of sight: 150 to 600 m away if anyone is, otherwise the nearest one past 150 m.
      const far = r => Math.hypot(r.x - player.x, r.z - player.z), out = riders.filter(r => far(r) > 150 && far(r) < 600);
      const r = out.length ? out[Math.floor(rand() * out.length)] : riders.filter(r => far(r) > 150).sort((a, b) => far(a) - far(b))[0];
      if (r) { r.broken = { need: NEED_KINDS[Math.floor(rand() * NEED_KINDS.length)], left: WAITS }; r.v = 0; r.called = false; place(r, 0); nextBreak = BREAK_EVERY[0] + rand() * (BREAK_EVERY[1] - BREAK_EVERY[0]); }
      else nextBreak = 30;
    }
    for (const r of riders) {
      const gap = Math.hypot(r.x - player.x, r.z - player.z);
      if (r.broken) {
        r.pedalling = false;
        if (!r.called && gap < 50) { r.called = true; events.push({ kind: 'calls', r, text: NEEDS[r.broken.need].says }); }
        if ((r.broken.left -= dt) <= 0) { r.broken = null; if (gap < 200) events.push({ kind: 'gone', r }); }
        continue;
      }
      // Speed: their pace, slower up hill and on rough ground, faster down (to a point), slowing for a sharp bend
      // ahead and for you on the trail in front of them.
      const P = pts(r), n = r.k + 2 * r.dir, len = Math.hypot(P[n] - P[r.k], P[n + 1] - P[r.k + 1]) || 1;
      const grade = (height(P[n], P[n + 1]) - height(P[r.k], P[r.k + 1])) / len;
      let want = r.pace * (SPEEDS[PATHS[r.p].surface] ?? 1) * (grade > 0 ? Math.max(0.35, 1 - 6 * grade) : Math.min(1.5, 1 - 3 * grade));
      const nn = n + 2 * r.dir;
      if (nn >= 0 && nn <= P.length - 2 && len - r.t < 10 && Math.abs(angle(dirOf(r.p, n, r.dir) - dirOf(r.p, r.k, r.dir))) > 0.7) want = Math.min(want, 4);
      const ahead = (player.x - r.x) * Math.sin(r.heading) + (player.z - r.z) * Math.cos(r.heading);
      // You on the trail ahead: they ease off and swing wide round you, rather than wait for ever behind a parked bike.
      const blocking = gap < 8 && ahead > 0;
      if (blocking) want = Math.min(want, Math.max(3, player.v * 0.9));
      r.swerve += ((blocking ? 1.8 : 0) - r.swerve) * Math.min(1, dt * 3);
      r.v += Math.max(-4 * dt, Math.min(1.5 * dt, want - r.v));
      r.pedalling = grade > -0.03 && r.v < want + 0.3 && r.v > 0.3;
      if (r.pedalling) r.crank += r.v / 0.335 / 2.2 * dt;
      r.t += r.v * dt;
      r.metres += r.v * dt;
      let segLen = len;
      while (r.t >= segLen) { r.t -= segLen; r.k += 2 * r.dir; choose(r); segLen = Math.hypot(pts(r)[r.k + 2 * r.dir] - pts(r)[r.k], pts(r)[r.k + 2 * r.dir + 1] - pts(r)[r.k + 1]) || 1; }
      place(r, dt);
      // Going by, they say something: one rider every half minute at most, each one no more than every two minutes.
      if (gap < 8 && r.v > 1 && clock - lastSaid > 30 && clock - r.saidAt > 120) {
        lastSaid = r.saidAt = clock;
        events.push({ kind: 'say', r, text: r.says[Math.floor(rand() * r.says.length)] });
      }
    }
    return events;
  }
  // Helped, or given up on: they get going again.
  const mend = r => { r.broken = null; r.v = 0; place(r, 0); };
  return { riders, step, mend, near: (x, z, d) => riders.find(r => r.broken && Math.hypot(r.x - x, r.z - z) < d) };
}
