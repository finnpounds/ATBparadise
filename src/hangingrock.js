// A trial, only at ?test&rock&map=fourwinds: one rock hung in the air over Bald Knob's fire road, ridden on top and underneath (docs/stacked-land.md). Rules only; hangingrockMesh.js draws it.
// The world asks it, in place of the land, for whoever is up on it: world.js, setStack and `aloft`. Every shape and size is a guess. Dice of its own.
import * as world from './world.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
export const ROCK = { x: -978, z: 596, y: 153, r: 50, split: 141 };               // split: whoever is over this height, where the rock is, is on it, and under it below
export const HOLE = { x: -964, z: 598, r: 9 };                                   // clean through it
export const rim = a => ROCK.r * (1 + 0.1 * Math.sin(2 * a + 0.7) + 0.06 * Math.sin(3 * a + 2) + 0.03 * Math.sin(7 * a));
const fromHole = (x, z) => Math.hypot(x - HOLE.x, z - HOLE.z) - HOLE.r - 0.7 * Math.sin(3 * Math.atan2(z - HOLE.z, x - HOLE.x));
export const onRock = (x, z) => { const dx = x - ROCK.x, dz = z - ROCK.z, d = Math.hypot(dx, dz); return d < ROCK.r * 1.2 && d < rim(Math.atan2(dz, dx)) && fromHole(x, z) > 0; };
// How thick it is: a thin lip, and a keel under the valley.
export const under = (x, z) => { const u = Math.hypot(x - ROCK.x, z - ROCK.z) / rim(Math.atan2(z - ROCK.z, x - ROCK.x)), k = clamp(1 - u, 0, 1); return ROCK.y - 4 - 11 * k ** 0.8 - 5 * Math.exp(-(((x + 944) / 15) ** 2 + ((z - 596) / 20) ** 2)); };

// The trail on top: one loop round the hole, 430 ft or so, with rolls, a table to jump and its outside banked up.
export const LOOP = [], HALF = 1.5;
{ const N = 160; let s = 0; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = rim(a) * 0.68 + 1.5 * Math.sin(5 * a); LOOP.push({ x: ROCK.x + Math.cos(a) * r, z: ROCK.z + Math.sin(a) * r, a }); }
  for (let i = 0; i < N; i++) { LOOP[i].s = s; const q = LOOP[(i + 1) % N]; s += Math.hypot(q.x - LOOP[i].x, q.z - LOOP[i].z); } LOOP.len = s; }
export const TABLE = LOOP.len * 0.42;
const near = { d: 0, s: 0, out: 0 };                                          // the loop nearest a point: how far off, how far along, which side (+ outside)
export function loopAt(x, z) {
  let best = 1e9, b = 0; for (let i = 0; i < LOOP.length; i++) { const q = LOOP[i], d = (x - q.x) ** 2 + (z - q.z) ** 2; if (d < best) { best = d; b = i; } }
  const p = LOOP[b], q = LOOP[(b + 1) % LOOP.length], o = LOOP[(b + LOOP.length - 1) % LOOP.length], tx = q.x - o.x, tz = q.z - o.z, L = Math.hypot(tx, tz), u = ((x - p.x) * tx + (z - p.z) * tz) / L;
  near.out = -((x - p.x) * -tz + (z - p.z) * tx) / L; near.d = Math.abs(near.out); near.s = p.s + u; return near;
}
const turf = (x, z) => 1.1 * Math.sin(x / 11 + 1) * Math.cos(z / 9) + 0.5 * Math.sin(x / 5 + z / 6.3);
const rolls = s => 0.35 * Math.sin(s / 4.2) * smooth(0, 1, Math.sin(s / 21)) + 1.15 * smooth(TABLE - 5, TABLE, s) * (1 - smooth(TABLE + 4, TABLE + 10, s));
function top(x, z) {
  const n = loopAt(x, z), on = 1 - smooth(HALF, HALF + 3.5, n.d), q = (n.s / LOOP.len) * Math.PI * 2, line = 0.9 * Math.sin(q + 1) + 0.7 * Math.sin(2 * q), bank = 0.75 * smooth(0.5, 2.3, n.out) * (1 - smooth(2.6, 4.4, n.out));
  return ROCK.y + (turf(x, z) * (1 - on) + (line + rolls(n.s)) * on + bank) - 0.5 * (1 - smooth(0, 2.5, fromHole(x, z)));
}

// Its two rope bridges, each from the lip to where the hill to the east is as high: { a, b: its ends, ya, yb, s, c, len }.
export const SPANS = [], WIDE = 1.35;
const spanAt = (x, z, room = 0) => { for (const b of SPANS) { const dx = x - b.a[0], dz = z - b.a[1], u = dx * b.s + dz * b.c, v = dx * b.c - dz * b.s; if (u >= 0 && u <= b.len && Math.abs(v) <= WIDE + room) return { b, u, v, y: b.ya + (b.yb - b.ya) * u / b.len - b.sag * Math.sin(Math.PI * u / b.len) }; } return null; };
export const WOOD = [], COUNT = { asked: 0 };                                   // trees on top: [x, z, size]

export const stack = {
  name: 'The Hanging Rock',
  over(x, z, y) {
    if (x < ROCK.x - 70 || x > ROCK.x + 140 || z < ROCK.z - 90 || z > ROCK.z + 90) return false;
    if (onRock(x, z)) return y > ROCK.split && (stack.spy?.(x, z, y), true);
    const q = spanAt(x, z); return !!q && y > q.y - 3;
  },
  height(x, z) { return onRock(x, z) ? top(x, z) : spanAt(x, z).y; },
  surface(x, z) { return !onRock(x, z) || loopAt(x, z).d < HALF ? 'dirt' : 'grass'; },
  blocked(x, z, body) {
    for (const [tx, tz, size] of WOOD) { const dx = x - tx, dz = z - tz, r = world.treeRadius(size) + body, d = Math.hypot(dx, dz); if (d < r && d > 0) return [dx / d, dz / d, r - d, true]; }
    const q = onRock(x, z) ? null : spanAt(x, z, 0.2), deep = q ? Math.abs(q.v) + Math.min(body, 0.45) - WIDE : 0;     // the ropes along a bridge
    return deep > 0 && q.u > 0.5 && q.u < q.b.len - 0.5 ? [-q.b.c * Math.sign(q.v), q.b.s * Math.sign(q.v), deep] : null;
  },
};
export function layRock() {
  const bare = (x, z) => world.height(x, z, false);
  for (const a of [-0.22, 0.62]) {
    const s = Math.cos(a), c = Math.sin(a), r = rim(a) - 0.6, A = [ROCK.x + s * r, ROCK.z + c * r], ya = top(...A); let L = 6; while (L < 110 && bare(A[0] + s * L, A[1] + c * L) < ya - L * 0.05) L += 0.5;
    SPANS.push({ a: A, b: [A[0] + s * L, A[1] + c * L], ya, yb: bare(A[0] + s * L, A[1] + c * L) + 0.05, s, c, len: L, sag: L * 0.03 });
  }
  world.clearTrees((x, z) => onRock(x, z) && bare(x, z) + 17 > under(x, z));                                   // what would grow up into it
  world.clearLanes(SPANS.map(b => [...b.a, b.b[0] + b.s * 12, b.b[1] + b.c * 12, 3.2]));
  let n = 7; const die = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400 && WOOD.length < 34; i++) { const x = ROCK.x + (die() * 2 - 1) * 60, z = ROCK.z + (die() * 2 - 1) * 60, size = 0.7 + die() * 0.8; if (onRock(x, z) && onRock(x + 3, z) && onRock(x - 3, z) && onRock(x, z + 3) && onRock(x, z - 3) && loopAt(x, z).d > 3.4 && !SPANS.some(b => Math.abs((x - b.a[0]) * b.c - (z - b.a[1]) * b.s) < 4 && (x - b.a[0]) * b.s + (z - b.a[1]) * b.c > -22) && !WOOD.some(t => Math.hypot(t[0] - x, t[1] - z) < 3.5)) WOOD.push([x, z, size]); }
  world.setStack(stack); return stack;
}
