// Water that stood above its banks sinks to them (Finn, 2026-12-25: "Ponds also seem to like float out of the water. Same with rivers. Just
// like sink them a little bit"). The land is a coarse grid, so the bed cut for a stream drags its banks down with it, and the drawn level was
// left up to a yard over the ground beside it. Called once all that keeps off the water is placed, so nothing placed moves; from then on the
// drawn sheet, the bed, ice, boats and fish all go by the new level. No dice, no rendering.
import * as world from './world.js';
import { launches } from './boats.js';
import { holes, standAndRope } from './swim.js';
import { falls, refind } from './falls.js';

// 19 of 20 spots on the bank should stand SHOWN over the surface (m); but the usual bank no more than WALL, no water goes down more than
// DEEPEST, and one that would go less than LEAST stays as it is. FALL is the least drop falls.js takes for a waterfall. All but it picked by eye.
const SHOWN = 0.15, WALL = 0.6, DEEPEST = 1.2, LEAST = 0.1, FALL = 1.2;
export const SURFACE = 0.1;                            // the sheet is drawn this far under a water's level (main.js)

// How far the bank stands over the drawn surface, 1.2 m from the edge, every 3 m or so round these waters, lowest first.
export function banks(waters) {
  const over = [], wet = (x, z) => world.waterAt(x, z) >= 0;
  for (const { p, y } of waters) for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / 3));
    if (len) for (let k = 0; k < n; k++) {
      const x = p[i] + dx * (k + 0.5) / n, z = p[i + 1] + dz * (k + 0.5) / n, ox = -dz / len * 1.2, oz = dx / len * 1.2, one = wet(x + ox, z + oz);
      if (one === wet(x - ox, z - oz) || Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 6) continue;   // where two pieces meet, or the map's edge
      over.push(world.height(x + (one ? -ox : ox), z + (one ? -oz : oz), false) - (y - SURFACE));
    }
  }
  return over.sort((a, b) => a - b);
}
const touch = (a, b) => { for (let i = 0; i < a.p.length; i += 2) for (let j = 0; j < b.p.length; j += 2) if (Math.hypot(a.p[i] - b.p[j], a.p[i + 1] - b.p[j + 1]) < 6) return true; return false; };

// Where the land falls away from a pond's lower side, sinking the water to it would leave a pit on the upper one, so the low side gets a bank of
// earth: SHOWN over the surface at the edge, easing down to the ground as it lies over 3 m and 3 more for each metre it is raised; up to HIGHEST,
// and none where the ground is further down (that is a waterfall's lip or a dam). Trails, bridges, buildings and whatever has a place by the
// water keep their own ground.
const HIGHEST = 1.5, LOWER = 9, ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const wide = up => 3 + 3 * up;
function bankUp() {
  const lift = new Map(), wet = new Map(), H = world.HALF - 3;   // whole metres by a low bank: [x, z, how much it is raised]
  const keep = [...launches().flatMap(l => [[l.x, l.z, 2], [l.canoe[0], l.canoe[1], 2]]), ...holes().flatMap(h => [[h.x, h.z, 2.5], [...h.trunk, 1.5]]), ...world.BRIDGES.flatMap(b => [[...b.a, b.w / 2 + 3], [...b.b, b.w / 2 + 3]]),
    ...falls().map(f => [f.x, f.z, f.width / 2 + 1.5]), ...world.BUILDINGS.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 1.5]), ...[...world.STASHES, ...(world.SIGHTS ?? []), ...world.WORKSHOPS].map(s => [s.x, s.z, 1.5])];
  const SQ = 16, by = new Map();                         // them by the 16 m square they reach into
  for (const o of keep) { const r = o[2] + 2.5; for (let i = Math.floor((o[0] - r) / SQ); i <= Math.floor((o[0] + r) / SQ); i++) for (let j = Math.floor((o[1] - r) / SQ); j <= Math.floor((o[1] + r) / SQ); j++) { const k = i * 65536 + j, l = by.get(k); if (l) l.push(o); else by.set(k, [o]); } }
  const free = (x, z) => {                               // 0 where the ground is to stay, 1 clear of it
    let k = 1;
    for (const [a, b, r] of by.get(Math.floor(x / SQ) * 65536 + Math.floor(z / SQ)) ?? []) { const d = Math.hypot(a - x, b - z) - r; if (d < 2.5) k = Math.min(k, ease(d / 2.5)); }
    const [d, path] = k ? world.nearestPath(x, z) : [];
    return path ? Math.min(k, ease((d - path.half - 0.5) / 2)) : k;
  };
  const byLower = (x, z, y) => {                         // 0 by a lower water, where a bank would dam the stream or stand in the pool, 1 well off one
    let near = LOWER;
    for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const n = world.waterAt(x + a, z + b), d = Math.hypot(a, b); if (n >= 0 && d < near && world.WATERS[n].y < y - 0.01) near = d; }
    return ease((near - 2) / 3);
  };
  for (const w of world.WATERS) {
    if (w.tidal) continue;
    const p = w.p, crest = w.y - SURFACE + SHOWN, want = new Map();
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], len = Math.hypot(dx, dz), steps = Math.max(1, Math.ceil(len));
      for (let s = 0; s < steps; s++) {
        const x = p[i] + dx * s / steps, z = p[i + 1] + dz * s / steps;
        if (Math.max(Math.abs(x), Math.abs(z)) > H) continue;
        let short = 0;
        for (const [a, b] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) if (world.waterAt(x + a, z + b) < 0) short = Math.max(short, crest - world.height(x + a, z + b, false));
        const up = short * (1 - ease((short - HIGHEST) / 0.8)), far = wide(up);
        if (up > 0.02) for (let a = Math.ceil(x - far); a <= x + far; a++) for (let b = Math.ceil(z - far); b <= z + far; b++) {
          const d = Math.hypot(a - x, b - z), most = up * (1 - ease((d - 1.5) / (far - 1.5))), k = `${a},${b}`;
          if (d < far && most > (want.get(k)?.[2] ?? 0.02)) want.set(k, [a, b, most]);
        }
      }
    }
    for (const [k, [x, z, most]] of want) {
      if (world.waterAt(x, z) >= 0) { wet.set(k, [x, z]); continue; }
      const room = Math.min(most, crest - world.height(x, z, false));   // never over the crest
      const up = room > (lift.get(k)?.[2] ?? 0.02) ? room * free(x, z) * byLower(x, z, w.y) : 0;
      if (up > (lift.get(k)?.[2] ?? 0.02)) lift.set(k, [x, z, up]);
    }
  }
  // A corner out in the water goes with the land beside it, so the bank is whole right to the edge.
  const edge = [...wet.values()].map(([x, z]) => [x, z, Math.max(0, ...[-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => lift.get(`${x + a},${z + b}`)?.[2] ?? 0)))]).filter(e => e[2]);
  world.raiseBanks([...lift.values(), ...edge]);
}

let done = null;
// Returns how far each of WATERS went down, metres.
export function sinkWaters() {
  if (done) return done;
  launches(); holes();                                 // the put-ins and rope swings are looked for at the old levels, so they stay where they were
  const was = world.WATERS.map(w => w.y), down = new Map(), named = new Map();
  // Every water of one name goes down together, so a river keeps its steps. Tidal water stays: its docks and flats are laid to it.
  world.WATERS.forEach((w, i) => { if (!w.tidal) named.set(w.name ?? i, [...(named.get(w.name ?? i) ?? []), i]); });
  for (const all of named.values()) {
    const over = banks(all.map(i => world.WATERS[i])), at = q => over[Math.floor(q * (over.length - 1))];
    const sink = over.length ? Math.min(SHOWN - at(0.05), WALL - at(0.5), DEEPEST) : 0;
    if (sink >= LEAST) for (const i of all) down.set(i, sink);
  }
  // Lowest first, so what a stream runs into is where it will be: it stays over that water, and a waterfall stays one.
  for (const i of [...down.keys()].sort((a, b) => was[a] - was[b])) {
    const w = world.WATERS[i];
    let to = was[i] - down.get(i);
    world.WATERS.forEach((o, k) => { const step = was[i] - was[k] >= FALL ? FALL + 0.01 : 0.05; if (was[k] < was[i] && o.y + step > to && touch(w, o)) to = Math.min(was[i], o.y + step); });
    w.y = to;
  }
  for (const b of world.FOOTBRIDGES) {                 // the stream's bed under a footbridge
    const i = b.wet ? was.findIndex((y, k) => Math.abs(y - 0.6 - b.bed) < 1e-6 && world.WATERS[k].y !== y) : -1;
    if (i >= 0) b.bed = world.WATERS[i].y - 0.6;
  }
  for (const l of launches()) { const i = was.indexOf(l.y); if (i >= 0) l.y = world.WATERS[i].y; }
  for (const h of holes()) { const i = was.indexOf(h.wy); if (i >= 0) Object.assign(h, { wy: world.WATERS[i].y }, standAndRope(h.ground, world.WATERS[i].y)), h.anchor[1] = h.top; }
  refind(); falls();
  bankUp();
  return done = was.map((y, i) => y - world.WATERS[i].y);
}
