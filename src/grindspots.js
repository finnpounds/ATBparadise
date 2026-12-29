// Where there is something to grind (grind.js): the hand rails of the footbridges, a harbour's rail and the dry stone walls, which were there
// already, and rails, peeled logs and ledges put in beside the trails for it (Finn, 2026-12-25: "you should probably also be able to grind rails",
// "more jibs and stuff"). layGrinds() (main.js, check.mjs) is the last thing laid of all, on ground nothing else has, with no dice, so nothing moves
// for it. The new ones stand just off the edge of a straight bit of trail or gravel, clear of the tread: ridden past, they are not there.
// Some come in lines, one after another with room for a couple of pedal strokes between. No rendering: grindMesh.js draws the new ones.
import * as world from './world.js';
import { ready, at } from './grind.js';
import { viaductRails } from './viaduct.js';

// How long each is, how high its top, how much of its middle is solid (half), and how it is chosen: every fourth rail is a long one.
const KINDS = { rail: { len: 7, h: 0.42, w: 0.03 }, log: { len: 8, h: 0.44, w: 0.1 }, ledge: { len: 5, h: 0.4, w: 0.18 }, long: { len: 14, h: 0.45, w: 0.03 } };
const ORDER = ['rail', 'log', 'ledge', 'long', 'log', 'rail', 'ledge'];
const RUN_IN = 8, APART = 85, MOST = 14, STEEP = 0.14;
const { height } = world;

function there() {
  const out = [];
  for (const br of world.BRIDGES) if (br.style === 'foot' && !br.high && !br.draw && br.len > 4) {
    const sx = Math.sin(br.heading), cz = Math.cos(br.heading), v = br.w / 2 - 0.05, tilt = (br.yb - br.ya) / br.len;
    for (const s of [1, -1]) out.push({ kind: 'handrail', bridge: br, inner: -s, pts: [0.06, br.len - 0.06].map(u => [br.a[0] + sx * u - cz * v * s, br.ya + tilt * u + 1.095, br.a[1] + cz * u + sx * v * s]) });
  }
  for (const [x0, z0, x1, z1] of world.QUAYS) {          // as harbourMesh.js stands it
    const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    const right = height(mx - uz * 1.5, mz + ux * 1.5), left = height(mx + uz * 1.5, mz - ux * 1.5), y = Math.max(right, left) + 1.055;
    out.push({ kind: 'handrail', inner: right > left ? 1 : -1, pts: [[x0, y, z0], [x1, y, z1]] });
  }
  for (const [k, , , , o] of world.PIECES) if (k === 'stoneWall' && o?.points) {
    const pts = [];
    o.points.forEach(([x, z], i) => {
      const [px, pz] = o.points[i - 1] ?? [x, z], n = Math.max(1, Math.round(Math.hypot(x - px, z - pz) / 1.5));
      for (let j = i ? 1 : n; j <= n; j++) { const X = px + (x - px) * j / n, Z = pz + (z - pz) * j / n; pts.push([X, height(X, Z, false) + 0.9, Z]); }
    });
    const ys = pts.map(p => p[1]);
    pts.forEach((p, i) => { if (i && i < pts.length - 1) p[1] = (ys[i - 1] + ys[i] * 2 + ys[i + 1]) / 4; });
    if (pts.length > 3) out.push({ kind: 'wall', w: 0.24, pts });
  }
  out.push(...viaductRails());                              // a railway's own rails, a kilometre of them (viaduct.js)
  if (world.PARKS) out.push(...world.PARKS.grinds);        // a skatepark's ledges and rails (parks.js)
  for (const g of out) { ready(g); if (!g.bridge) g.boxes = new Set(g.pts.flatMap((p, i) => { const q = g.pts[i + 1] ?? p; return world.solidsBy((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, 0.3); })); }
  return out;
}

// Every log bridge (Finn, 2026-12-29: "You gotta be able to grind all log bridges"): the logs and ladders on posts beside the trails, along their tops
// between the ramps, and both hand rails of each timber bridge over a gap (log, trestle, bow), broken ones too: those are there once mended. Laid the very
// last thing (main.js, check.mjs), since boxes and the rest keep clear of what is in GRINDS when they are put down. RAILS: how high each style's rail is
// over its deck and how far in from the edge, as crossingMesh.js draws it. A rope bridge's side is a rope, and a hanging one's thin cables: not those.
export const RAILS = { log: [1.05, 0.03], trestle: [1.105, 0.03], bow: [1.175, 0.02] };
export function layLogGrinds() {
  if (world.GRINDS.some(g => g.deck || g.timber)) return world.GRINDS;
  const out = [];
  for (const s of world.SKINNIES) {
    const sx = Math.sin(s.heading), cz = Math.cos(s.heading);
    out.push({ kind: 'log', deck: s, w: s.w / 2, pts: [[s.ramp, s.ya], [s.len - s.ramp, s.yb]].map(([u, y]) => [s.a[0] + sx * u, y + s.H, s.a[1] + cz * u]) });
  }
  for (const c of world.CROSSINGS) if (RAILS[c.style]) {
    const sx = Math.sin(c.heading), cz = Math.cos(c.heading), [up, edge] = RAILS[c.style], v = c.w / 2 - edge, n = c.sag ? Math.ceil(c.len / 1.5) : 1;
    for (const s of [1, -1]) out.push({ kind: 'handrail', timber: true, bridge: c, inner: -s, pts: Array.from({ length: n + 1 }, (_, i) => {
      const u = 0.06 + (c.len - 0.12) * i / n;
      return [c.a[0] + sx * u - cz * v * s, world.deckAt(c, u) + up, c.a[1] + cz * u + sx * v * s];
    }) });
  }
  world.GRINDS.push(...out.map(ready));
  return world.GRINDS;
}

// keep: [x, z, metres] for all there is to find, play and stop at (golfkeep.js).
export function layGrinds(keep = []) {
  if (world.GRINDS.length) return world.GRINDS;
  const SQ = 16, spots = new Map(), key = (x, z) => Math.floor(x / SQ) * 65536 + Math.floor(z / SQ);
  const hold = (x, z, r) => { if (!Number.isFinite(x + z + r)) return; for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) { const k = i * 65536 + j; spots.has(k) ? spots.get(k).push([x, z, r]) : spots.set(k, [[x, z, r]]); } };
  for (const [x, z, r] of keep) hold(x, z, Math.min(r, 14));
  for (const [x, z, r] of world.QUIET) hold(x, z, r + 2);
  for (const j of world.JUMPS) hold(j[0], j[1], j[3] / 2 + 9);
  for (const [x, z] of world.ROLLERS ?? []) hold(x, z, 9);
  for (const t of world.TREES) hold(t[0], t[1], 1.1 + 0.35 * t[2]);
  for (const q of world.ROCKS) hold(q[0], q[1], q[2] + 0.9);
  for (const l of world.LOGS) hold(l[0], l[1], 4);
  for (const b of world.BUSHES) hold(b[0], b[1], 0.9);
  for (const b of world.BUILDINGS) hold(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 3);
  for (const s of world.SKINNIES) for (const u of [0, 0.5, 1]) hold(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, 9);
  for (const s of world.SEGMENTS) { hold(s.pts[0], s.pts[1], 10); hold(s.pts.at(-2), s.pts.at(-1), 10); }
  for (const p of world.PUDDLES) hold(p.x, p.z, 3);
  for (const m of [...world.BERM_SPOTS, ...world.ROLL_SPOTS, ...world.DIGS]) hold(m.x, m.z, 14);
  for (const m of world.MUD) hold(m.x, m.z, m.r + 2);
  for (const b of world.BOGS) hold(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 3);
  const free = (x, z) => !(spots.get(key(x, z)) ?? []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2]);
  const paths = world.PATHS.filter(p => p.name && !p.after && ['dirt', 'gravel'].includes(p.surface) && p.pts.length > 12).map(p => {
    const s = [0]; for (let i = 2; i < p.pts.length; i += 2) s.push(s.at(-1) + Math.hypot(p.pts[i] - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1]));
    return { p, s, len: s.at(-1) };
  });
  const along = ({ p, s }, d) => { let i = 1; while (i < s.length - 1 && s[i] < d) i++; const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [p.pts[2 * i - 2] + (p.pts[2 * i] - p.pts[2 * i - 2]) * t, p.pts[2 * i - 1] + (p.pts[2 * i + 1] - p.pts[2 * i - 1]) * t, i - 1]; };
  // One of this kind beside the path from d metres along it, on that side; or null.
  const tryAt = (q, d, kind, side) => {
    const K = KINDS[kind], L = K.len;
    if (d < RUN_IN || d + L > q.len - RUN_IN) return null;
    const a = along(q, d), b = along(q, d + L), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < L * 0.98) return null;
    const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
    let half = 0;
    for (let u = -RUN_IN; u <= L + RUN_IN; u += 1.5) {   // the trail straight all along it and its run in
      const [x, z, i] = along(q, d + u);
      if (Math.abs(-(x - a[0]) * uz + (z - a[1]) * ux) > (u < -3 || u > L + 3 ? 0.8 : 0.35)) return null;
      half = Math.max(half, world.halfAt(q.p, 2 * i));
    }
    const off = side * (half + 0.12 + K.w), place = (u, v = off) => [a[0] + ux * u - uz * v, a[1] + uz * u + ux * v];
    if (!free(...place(L / 2))) return null;
    const g0 = height(...place(0)), g1 = height(...place(L)), fall = (g1 - g0) / L;
    if (Math.abs(fall) > (kind === 'long' ? 0.08 : STEEP)) return null;                    // up a steeper one a hop at 13 mph would not reach the end
    for (let u = -7; u <= L + 7; u += 1) for (const v of [off, off + side * 0.6]) {
      const [x, z] = place(u, v), y = height(x, z);
      if (!free(x, z) || ['road', 'water', 'ice'].includes(world.surfaceAt(x, z)) || world.blocked(x, z, 0, y, 0.7) || world.onFloor(x, z, 1) || world.bermLift(x, z) > 0.03) return null;
      if (u >= 0 && u <= L && Math.abs(y - (g0 + fall * u)) > (v === off ? 0.13 : 0.35)) return null;
      if (Math.abs(y - (g0 + fall * u)) > 0.45) return null;                            // no hump or dip in the run at it, either way
      if (Math.abs(y - height(...place(u, off - side * 0.9))) > 0.3) return null;       // nor up on a bank, or down off one
    }
    if (world.PATHS.some(o => o !== q.p && !o.after && o.pts.some((v, i) => i % 2 === 0 && Math.hypot(v - a[0], o.pts[i + 1] - a[1]) < L + 6))) return null;   // nor where another way comes in
    const p0 = place(0), p1 = place(L);
    return ready({ kind: kind === 'long' ? 'rail' : kind, laid: true, solid: true, w: K.w, h: K.h, trail: q.p.name, pts: [[p0[0], g0 + K.h, p0[1]], [p1[0], g1 + K.h, p1[1]]], from: d, to: d + L, q, side });
  };
  const laid = [], S = world.GARAGE ?? world.SPAWN, wanted = world.many(MOST), mid = g => at(g, g.len / 2);
  const roomy = (x, z) => laid.every(g => { const m = mid(g); return Math.hypot(m[0] - x, m[2] - z) > APART * world.SNUG; });
  // Places to look, every 10 m of every trail: half of them the nearest to home, the rest the farthest from all there are yet.
  const looks = paths.flatMap(q => Array.from({ length: Math.max(0, Math.floor((q.len - 2 * RUN_IN) / 10)) }, (_, i) => { const d = RUN_IN + i * 10, [x, z] = along(q, d); return { q, d, x, z, home: Math.hypot(x - S.x, z - S.z), far: Infinity, no: false }; }));
  const put = g => { laid.push(g); const m = mid(g); for (const o of looks) o.far = Math.min(o.far, Math.hypot(o.x - m[0], o.z - m[2])); };
  const nearHome = [...looks].filter(o => o.home > 25).sort((a, b) => a.home - b.home);
  for (let n = 0; laid.length < wanted; n++) {
    const kind = ORDER[n % ORDER.length], other = kind === 'long' ? 'rail' : 'log';
    let got = null;
    const list = n % 2 && laid.length ? [...looks].sort((a, b) => b.far - a.far) : nearHome;
    for (const o of list) {
      if (o.no || o.far < APART * world.SNUG || !roomy(o.x, o.z)) continue;
      const side = o.d / 10 % 2 < 1 ? 1 : -1;
      got = tryAt(o.q, o.d, kind, side) ?? tryAt(o.q, o.d, kind, -side) ?? tryAt(o.q, o.d, other, side);
      if (got) break;
      o.no = true;
    }
    if (!got) break;
    put(got);
    // And a line of them where the trail has room: on along it, a couple of pedal strokes apart, on either side.
    for (let k = 1, last = got; k < 3 && laid.length < wanted; k++) {
      let next = null;
      for (let gap = 9; gap <= 16 && !next; gap += 1.5) for (const s of [last.side, -last.side]) next ??= tryAt(last.q, last.to + gap, ORDER[(n + k) % ORDER.length], s);
      if (!next) break;
      put(next); last = next;
    }
  }
  for (const g of laid) { delete g.q; delete g.from; delete g.to; delete g.side; }
  world.GRINDS.push(...there(), ...laid);
  return world.GRINDS;
}

// The one to learn on (moves.js): the nearest of those put in for it.
export function railFor(x, z) {
  let best = null, most = Infinity;
  for (const g of world.GRINDS) if (g.laid) { const m = at(g, g.len / 2), d = Math.hypot(m[0] - x, m[2] - z); if (d < most) { most = d; best = { x: m[0], z: m[2] }; } }
  return best;
}
