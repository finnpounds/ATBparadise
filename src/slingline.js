// The slingshot's band as a line you hang on (Finn, 2026-12-28: "slingshot could be like grappling hook", "make it so you have intuitive control in this
// elaborate traversal scheme", "not automated animations and transitions,"). In the air, on foot or on whatever is under you, L2 held catches the tree, roof, lift
// tower or cliff that has the ring round it. It is a rubber band and nothing more: it pulls you toward where it is caught, harder the more it is stretched; how far
// L2 is squeezed is how short it wants to be, the stick leans you, and gravity and your own speed do the rest. Let go and what speed you have is yours.
// No rendering (slinglineMesh.js draws it, main.js holds it); check.mjs swings on it. Every number is a guess, not felt by Finn yet.

export const LINE = {
  reach: 32, long: 55, least: 4.5, over: 2.6,        // m: how far it catches, with Long line, how near is too near, how much higher than you it must be
  good: 15,                                          // m: the best swing
  wide: 0.85,                                        // rad either side of the way you look or go
  slack: 0.78, tight: 0.12,                          // how long the band wants to be, as a share of how far off it was caught: barely squeezed, and squeezed right in
  stiff: 3.4, most: 21, strong: 29,                  // m/s² a metre of stretch, and the most it pulls (Strong line)
  damp: 0.7,                                         // 1/s: a stretching band takes this much off speed away from it, so it does not bounce you for ever
  lean: 9, fast: 20, faster: 27,                     // m/s² the stick leans you, and the speed past which it stops adding (Strong line)
  on: 0.12, off: 0.06,                               // of the trigger: caught, let go
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---- What it can catch ----
const TILE = 24, TALL = 7.4, BRANCH = [0.5, 1.5, 1.6, 0.5, 0.5];   // m: a tree of size 1 is caught this high (they stand about 10), and this far out from the trunk, by kind
let tiles = null, count = -1;
const key = (i, j) => i * 8192 + j;
function treesBy(world, x, z, r, each) {
  if (count !== world.TREES.length) { count = world.TREES.length; tiles = new Map(); for (const t of world.TREES) { const k = key(Math.floor(t[0] / TILE), Math.floor(t[1] / TILE)), l = tiles.get(k); if (l) l.push(t); else tiles.set(k, [t]); } }
  for (let i = Math.floor((x - r) / TILE); i <= Math.floor((x + r) / TILE); i++) for (let j = Math.floor((z - r) / TILE); j <= Math.floor((z + r) / TILE); j++) for (const t of tiles.get(key(i, j)) ?? []) each(t);
}
// The best thing to catch from b = { x, y, z }, looking along yaw: { x, y, z, kind }, or null. Nearest the middle of the view wins, then a good swing's length away.
export function holdFor(world, b, yaw, reach = LINE.reach) {
  let best = null, score = Infinity;
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const may = (x, y, z, kind) => {
    const dx = x - b.x, dz = z - b.z, flat = Math.hypot(dx, dz), up = y - b.y, d = Math.hypot(flat, up);
    if (d > reach || d < LINE.least || up < LINE.over || flat < 1) return;
    const off = Math.acos(clamp((dx * fx + dz * fz) / flat, -1, 1)); if (off > LINE.wide) return;
    const s = off * 22 + Math.abs(d - LINE.good) - Math.min(up, 14) * 1.2; if (s < score) { score = s; best = { x, y, z, kind }; }
  };
  treesBy(world, b.x, b.z, reach, t => {
    const dx = b.x - t[0], dz = b.z - t[1], flat = Math.hypot(dx, dz); if (flat > reach || flat < 1) return;
    // On a branch, out to the side of the trunk that you are nearer to passing: the swing goes by it, not into it.
    const side = Math.sign(-dx * fz + dz * fx) || 1, out = Math.min(BRANCH[t[3]] ?? 0.5, 1.6) * t[2]; may(t[0] - fz * side * out, world.height(t[0], t[1]) + TALL * t[2], t[1] + fx * side * out, 'tree');
  });
  for (const o of world.BUILDINGS) {
    if (Math.abs(o.x - b.x) > reach + o.w || Math.abs(o.z - b.z) > reach + o.d) continue;
    may(clamp(b.x + fx * 8, o.x - o.w / 2, o.x + o.w / 2), world.height(o.x, o.z) + o.h, clamp(b.z + fz * 8, o.z - o.d / 2, o.z + o.d / 2), 'roof');
  }
  for (const l of world.LIFTS) for (const q of l.towers ?? []) if (!q.station) may(q.x, q.y + q.tall, q.z, 'tower');
  // A cliff's edge: the first steep rise along a few ways ahead, caught at its top.
  for (const a of [0, 0.3, -0.3]) {
    const sx = Math.sin(yaw + a), sz = Math.cos(yaw + a); let was = world.height(b.x + sx * 3, b.z + sz * 3), steep = false;
    for (let d = 5.5; d < reach; d += 2.5) {
      const x = b.x + sx * d, z = b.z + sz * d, h = world.height(x, z);
      if (steep && h - was < 1.5) { may(x, h + 0.3, z, 'cliff'); break; }
      steep ||= h - was > 3.2; was = h;
    }
  }
  return best;
}

// ---- Hanging on it ----
export const catchOn = (at, b) => ({ at, far: Math.hypot(at.x - b.x, at.y - b.y, at.z - b.z), t: 0, pull: 0 });
// One step: changes b.vx, b.vy, b.vz. squeeze 0 to 1; lean [x, z], the way the stick leans you, each -1 to 1; strong: Strong line. The mover's own rules do gravity, ground and walls.
export function swingOn(l, b, squeeze, lean, dt, strong = false) {
  l.t += dt;
  const dx = l.at.x - b.x, dy = l.at.y - b.y, dz = l.at.z - b.z, d = Math.hypot(dx, dy, dz) || 1, ux = dx / d, uy = dy / d, uz = dz / d;
  const want = Math.max(1.2, l.far * (LINE.slack + (LINE.tight - LINE.slack) * clamp((squeeze - LINE.on) / (0.95 - LINE.on), 0, 1))), away = -(b.vx * ux + b.vy * uy + b.vz * uz);
  l.pull = d > want ? Math.min(strong ? LINE.strong : LINE.most, LINE.stiff * (d - want)) + Math.max(0, away) * LINE.damp : 0;
  const top = strong ? LINE.faster : LINE.fast, v0 = Math.hypot(b.vx, b.vy, b.vz);
  b.vx += (ux * l.pull + lean[0] * LINE.lean) * dt; b.vy += uy * l.pull * dt; b.vz += (uz * l.pull + lean[1] * LINE.lean) * dt;
  const v = Math.hypot(b.vx, b.vy, b.vz), cap = Math.max(top, v0); if (v > cap) { b.vx *= cap / v; b.vy *= cap / v; b.vz *= cap / v; }
  return l;
}
