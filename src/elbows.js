// Room for everyone (Finn, 2026-12-25: "there's a lot of like riders in the game and their bikes just like overlapping into each
// other. Just make sure they have their space"): how much ground a bike and a person take, whether two of them touch, and the
// nearest place to leave a bike that touches nothing. riders.js asks before anyone parks. No rendering.

// A bike as it lies on the ground plan: { x, z, s, c (sine and cosine of its heading), hw across, hl along }. lie: laid on its side,
// the way main.js draws it (`leant`): the wheels stay where they were and the bars go out to its left.
const LONG = 0.87, BARS = 0.3, LAID = 0.5;       // half a bike's length; half its width; half its height, laid down
export function bikeBox(x, z, heading, lie = false) {
  const s = Math.sin(heading), c = Math.cos(heading), o = lie ? LAID : 0;
  return { x: x + c * o, z: z - s * o, s, c, hw: lie ? LAID : BARS, hl: LONG };
}
export const BODY = 0.25;                         // a person standing, a circle this big
// Two boxes overlap (with `gap` metres wanted between them): no line along a side of either parts them.
export function touching(a, b, gap = 0) {
  const dx = b.x - a.x, dz = b.z - a.z;
  if (dx * dx + dz * dz > (a.hl + a.hw + b.hl + b.hw + gap) ** 2) return false;
  for (const [p, q] of [[a, b], [b, a]]) {
    const cos = Math.abs(p.s * q.s + p.c * q.c), sin = Math.abs(p.s * q.c - p.c * q.s);
    if (Math.abs(dx * p.s + dz * p.c) > p.hl + q.hl * cos + q.hw * sin + gap) return false;
    if (Math.abs(dx * p.c - dz * p.s) > p.hw + q.hl * sin + q.hw * cos + gap) return false;
  }
  return true;
}
// Someone at (x, z) is in the bike's way.
export function onBike(b, x, z, gap = 0) {
  const dx = x - b.x, dz = z - b.z, u = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hl), v = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hw);
  return Math.hypot(u, v) < BODY + gap;
}
// Where to leave a bike: [x, z] itself if it touches none of `bikes` (boxes) or `people` ([x, z]) there and ok(x, z) likes the ground,
// else the nearest spot out from it, looked for in rings, that does. With no room within `reach` metres, where it was asked for.
export function parkSpot(x, z, heading, { lie = false, bikes = [], people = [], ok = () => true, reach = 9 } = {}) {
  const free = (px, pz) => {
    const b = bikeBox(px, pz, heading, lie);
    return !bikes.some(o => touching(b, o, 0.15)) && !people.some(([a, c]) => onBike(b, a, c, 0.1)) && ok(px, pz);
  };
  if (free(x, z)) return [x, z];
  for (let r = 0.5; r <= reach; r += 0.5) for (let k = 0, n = Math.ceil(r * 8); k < n; k++) {
    const a = heading + Math.PI / 2 + k / n * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (free(px, pz)) return [px, pz];
  }
  return [x, z];
}
