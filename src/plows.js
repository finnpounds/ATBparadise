// Winter crews (Finn, 2026-12-21: "have like some trail crews or plows ... some roads that are salted or whatever. So it is just
// easier to still get around. You don't have to make a build with snow tires"). No rendering: crewMesh.js draws the machines.
//
// Once snow lies (seasons.js), three kinds of way are looked after, and everything else keeps its snow:
//   road    every road: plowed to the tarmac and salted
//   gravel  every gravel road: plowed to a thin packed layer and sanded
//   trail   nearly every dirt and rock trail: cut out and packed by a groomer. A few short named ones, about a tenth of a map's dirt,
//           are left deep for the fat bikes (it was half of the dirt until Finn, the same day: "the snow kind of makes everything
//           almost unrideably slow. It would be nice if the trails were more cut out and regularly salted")
// What that leaves of the season's snow is KEEP, a share of the depth physics.js drags by. Fresh snow lies on them too until the
// crews are out: it builds up thinly (W.fresh, half as deep on salt) and is gone a minute after it stops,
// where an untouched trail takes ten to pack down. Now and then the machine itself comes along the way you are on; what it has
// passed over is clear at once, so in a storm you can ride behind the plow.
import { PATHS, surfaceAt, height, capAt } from './world.js';

export const KEEP = { road: 0.04, gravel: 0.08, trail: 0.1 };
export const WORDS = { road: 'plowed and salted', gravel: 'plowed', trail: 'groomed' };
const RANK = { road: 3, gravel: 2, trail: 1 }, CLEARS = 60, FRESH = 0.2;   // seconds for the crews to get round after a snowfall
const SQ = 8, EDGE = 0.4, LEAST = 260, DEEP = 0.1, DEEP_LEAST = 300;
const lengthOf = p => { let l = 0; for (let i = 2; i < p.pts.length; i += 2) l += Math.hypot(p.pts[i] - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1]); return l; };

// Nobody grooms a glacier (Fat Tire Island's): a trail mostly on the ice cap is a powder track, but for the lift's own runs.
export const powder = p => { let on = 0; for (let i = 0; i < p.pts.length; i += 2) on += capAt(p.pts[i], p.pts[i + 1]) > 0.4 ? 1 : -1; return on > 0; };

// Which paths are looked after, worked out on first asking: main.js lays the last trails and footbridges after every module has loaded.
let squares = null, care = null, long = null;
function lay() {
  const by = new Map();
  let dirt = 0;
  for (const p of PATHS) if (p.surface === 'dirt') { const l = lengthOf(p); dirt += l; if (p.name && !p.groomed) by.set(p.name, (by.get(p.name) || 0) + l); }
  const deep = new Set();   // the trails left for the fat bikes, by name
  let left = 0;
  for (const [name, l] of [...by].sort((a, b) => a[1] - b[1])) if (l >= DEEP_LEAST && left + l <= dirt * DEEP) { deep.add(name); left += l; }
  care = new Map(); squares = new Map(); long = [];
  for (const p of PATHS) {
    const kind = p.surface === 'road' || p.surface === 'gravel' ? p.surface : (p.surface === 'dirt' || p.surface === 'rock') && (p.groomed || p.bridge || p.link || !deep.has(p.name) && !powder(p)) ? 'trail' : null;
    if (!kind) continue;
    care.set(p, kind);
    if (lengthOf(p) >= LEAST) long.push([p, kind]);   // long enough to send a machine along
    const r = p.half + EDGE;
    for (let i = 0; i + 3 < p.pts.length; i += 2) {
      const [ax, az, bx, bz] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2) || 1, seg = [ax, az, bx, bz, r, kind], keys = new Set();
      for (let s = 0; s <= n; s++) for (const ox of [-r - 1, r + 1]) for (const oz of [-r - 1, r + 1]) keys.add(key(ax + (bx - ax) * s / n + ox, az + (bz - az) * s / n + oz));
      for (const k of keys) { if (!squares.has(k)) squares.set(k, []); squares.get(k).push(seg); }
    }
  }
}
const key = (x, z) => Math.floor(x / SQ) * 65536 + Math.floor(z / SQ);
export function ways() { if (!care) lay(); return care; }

// How the ground at (x, z) is looked after: 'road', 'gravel', 'trail', or null where the snow is left lying. `out`: up to a
// metre beyond the way's edge counts too (main.js draws the bank thrown up there).
export function keptAt(x, z, out = 0) {
  const s = surfaceAt(x, z);
  if (s === 'road') return 'road';
  if (s === 'water' || s === 'ice') return null;
  if (!squares) lay();
  let best = null;
  for (const [ax, az, bx, bz, r, kind] of squares.get(key(x, z)) || []) {
    if (best && RANK[kind] <= RANK[best]) continue;
    const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(x - ax - dx * u, z - az - dz * u) <= r + out) best = kind;
  }
  return best;
}
// The word for a named trail or road on its sign and the map, once snow lies (main.js says when): 'plowed', 'groomed', 'snow left lying'.
let lying = () => false;
export const setLying = at => { lying = at; };           // (x, z) => whether there is snow about there
export function careWord(info) {
  if (!info) return '';
  const way = PATHS.find(p => p.name === info.name), m = way && way.pts.length >> 2 << 1;
  if (!way || !lying(way.pts[m], way.pts[m + 1])) return '';
  if (!care) lay();
  const kind = info.surface === 'road' || info.surface === 'gravel' ? info.surface : PATHS.some(p => p.name === info.name && care.get(p) === 'trail') ? 'trail' : null;
  return kind ? WORDS[kind] : 'not groomed';
}

// Snow at (x, z): W is the weather (powder on untouched ground, fresh on the crews' ways), lies the season's depth (year.snow).
const fallen = { sum: 0 }, passed = new Map();   // snow that has come down this visit; how much had when a machine last went over a square
export function snowAt(x, z, lies, W, kept = keptAt(x, z)) {
  lies = Math.max(lies, capAt(x, z));                  // a glacier keeps its snow all year
  if (!kept) return lies * (0.6 + 0.4 * (W.powder || 0));
  const since = passed.has(key(x, z)) ? fallen.sum - passed.get(key(x, z)) : Infinity;
  return lies * (0.6 * KEEP[kept] + FRESH * Math.min(W.fresh || 0, since) * (kept === 'road' ? 0.5 : 1));
}
export function stepFresh(W, dt, snowing) {
  if (snowing) fallen.sum += dt / 120;
  W.fresh = Math.max(0, Math.min(1, (W.fresh || 0) + dt * (snowing ? 1 / 120 : -1 / CLEARS)));
}

// The machines: a plow truck on the roads and gravel, a snowmobile pulling a drag on the groomed trails, one of each at most. One
// sets out from out of sight along the way you are on, comes past, and goes on until it is far off. Read x, y, z, heading, pitch, v.
export const MACHINES = {
  plow: { on: ['road', 'gravel'], v: 7, who: 'Bev', what: 'town plow' },
  groomer: { on: ['trail'], v: 5, who: 'Lars', what: 'trail crew' },
};
const FROM = 220, NEAREST = 110, GONE = 280;
export function createCrews(rnd = Math.random) {
  const out = [], due = { plow: 25, groomer: 25 };
  const at = (m, s) => {
    const { pts } = m.path, L = m.legs;
    let i = 1;
    while (i < L.length - 1 && L[i] < s) i++;
    const u = Math.max(0, Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1] || 1))), k = i * 2;
    return [pts[k - 2] + (pts[k] - pts[k - 2]) * u, pts[k - 1] + (pts[k + 1] - pts[k - 1]) * u];
  };
  const place = (m, dt) => {
    const [x, z] = at(m, m.s), a = at(m, Math.max(0, m.s - 2)), b = at(m, Math.min(m.total, m.s + 2));
    const h = Math.atan2((b[0] - a[0]) * m.dir, (b[1] - a[1]) * m.dir), turn = Math.atan2(Math.sin(h - m.heading), Math.cos(h - m.heading));
    m.heading += dt ? turn * Math.min(1, dt * 4) : turn;
    m.x = x + Math.cos(m.heading) * m.side; m.z = z - Math.sin(m.heading) * m.side;
    m.y = height(m.x, m.z);
    const fx = Math.sin(m.heading) * 1.2, fz = Math.cos(m.heading) * 1.2, p = Math.atan2(height(m.x + fx, m.z + fz) - height(m.x - fx, m.z - fz), 2.4);
    m.pitch = dt ? m.pitch + (p - m.pitch) * Math.min(1, dt * 6) : p;
  };
  // Sends one out toward (x, z) along a way of its kind within 40 m; null when there is none long enough or no end out of sight.
  function send(kind, x, z) {
    let best = null, bestD = 40;
    ways();
    for (const [p, k] of long) if (MACHINES[kind].on.includes(k)) for (let i = 0; i < p.pts.length; i += 2) {
      const d = Math.hypot(p.pts[i] - x, p.pts[i + 1] - z);
      if (d < bestD) { bestD = d; best = [p, i / 2]; }
    }
    if (!best) return null;
    const [path, i] = best, legs = [0];
    for (let k = 2; k < path.pts.length; k += 2) legs.push(legs[legs.length - 1] + Math.hypot(path.pts[k] - path.pts[k - 2], path.pts[k + 1] - path.pts[k - 1]));
    const total = legs[legs.length - 1], m = { kind, path, legs, total, side: 0, heading: 0, pitch: 0, v: MACHINES[kind].v, met: false };
    const flip = rnd() < 0.5 ? 1 : -1;
    for (const from of [FROM, 330, 440]) for (const dir of [flip, -flip]) {   // farther back where the way winds and 220 m of it is still close by
      const s = Math.max(0, Math.min(total, legs[i] - dir * from)), [px, pz] = at(m, s);
      if (Math.hypot(px - x, pz - z) < NEAREST) continue;
      Object.assign(m, { dir, s });
      place(m, 0);
      out.push(m);
      return m;
    }
    return null;
  }
  // you = { x, z }; lies the season's snow; W the weather. Returns the machine that has just come by you, if one has.
  function step(dt, you, lies, W) {
    let met = null;
    for (const kind in MACHINES) {
      if (lies < 0.3 || out.some(m => m.kind === kind)) continue;
      if ((due[kind] -= dt * ((W.fresh || 0) > 0.15 ? 5 : 1)) > 0) continue;
      due[kind] = send(kind, you.x, you.z) ? 150 + 150 * rnd() : 10;   // about every four minutes; within one while there is fresh snow to shift
    }
    for (const m of [...out]) {
      const M = MACHINES[m.kind], dx = you.x - m.x, dz = you.z - m.z, far = Math.hypot(dx, dz);
      const ahead = dx * Math.sin(m.heading) + dz * Math.cos(m.heading), across = dx * Math.cos(m.heading) - dz * Math.sin(m.heading);
      // Coming up on you it slows to a walk and pulls over to the other side of the way, then goes round.
      const near = ahead > -4 && ahead < 18 && Math.abs(across) < 3, room = m.path.half * 0.5 + 0.8;
      m.v += ((near ? 1.8 : M.v) - m.v) * Math.min(1, dt * 1.5);
      m.side += ((near ? (across - m.side > 0 ? -room : room) : 0) - m.side) * Math.min(1, dt * 1.2);
      m.s += m.dir * m.v * dt;
      if (m.s <= 0 || m.s >= m.total) {
        if (far > NEAREST || lies < 0.3) { out.splice(out.indexOf(m), 1); continue; }
        m.s = Math.max(0, Math.min(m.total, m.s)); m.dir *= -1;   // the end of its way in plain sight: it turns round
      }
      place(m, dt);
      for (const o of [-1.2, 0, 1.2]) passed.set(key(m.x + Math.cos(m.heading) * o, m.z - Math.sin(m.heading) * o), fallen.sum);
      if (far > GONE) { out.splice(out.indexOf(m), 1); continue; }
      if (!m.met && far < 14) { m.met = true; met = m; }
    }
    return met;
  }
  return { step, send, out };
}
