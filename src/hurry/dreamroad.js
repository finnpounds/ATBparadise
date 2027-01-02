// The road you dream about in No Hurry (?hurry only; docs/no-hurry.md, "The dream road"). Finn, 2027-01-02: "maybe you play short scenes in dreams, and there's someone in your dream from there who leads you around and you
// keep asking how to get there", and "yes" to riding it for real in the end, from memory; then "maybe each of you has, like, a dream. You play as each of them": Pinion first, then Hank, you last, each a different stretch of it. Rules only: dreaming.js draws it. It hangs over the camp you sleep at, above the
// clouds, and is ridden by physics.js like any road, through the same door in world.js as the decks of Topmount's (setRoads).
import { rig, kit, look } from './kit.js';

const { sin, cos, hypot: hyp, min, max, round } = Math;
export const HALF = 2.1, UP = 320, STEP = 2;      // m: half of the road's width, how far over the camp it is, and how far apart its points are
// [m, radians it turns in that (left is more), m it climbs each m]. The split rock stands where the second begins.
const WAY = [[60, -0.3, 0.005], [34, 0.8, 0.01], [50, -0.55, 0.03], [18, 0, 0.05], [16, 0, 0], [50, 0.6, -0.035], [60, -0.9, -0.02], [44, 0, -0.085], [48, 1.55, -0.05], [70, -0.2, 0]];
const lay = (list, x = 0, z = 0, y = 0, a = 0) => { const P = [[x, z, y, a]]; for (const [m, turn, up] of list) { const n = round(m / STEP); for (let i = 0; i < n; i++) { a += turn / n; x += sin(a) * STEP; z += cos(a) * STEP; y += up * STEP; P.push([x, z, y, a]); } } return P; };
export const ROAD = lay(WAY), LONG = (ROAD.length - 1) * STEP;
export const at = u => { const k = max(0, min(ROAD.length - 1.001, u / STEP)), i = Math.floor(k), t = k - i, p = ROAD[i], q = ROAD[i + 1]; return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, y: p[2] + (q[2] - p[2]) * t, a: p[3] + (q[3] - p[3]) * t }; };
export const SPLIT = 60, BRIDGE = [162, 178], BEND = [332, 380];      // m along it: the split rock, the little bridge, the one not to brake on
export const WRONG = lay([[30, -0.75, 0.005]], ...ROAD[SPLIT / STEP]);      // right at the rock: it stops in the cloud
export const ROCK = (q => ({ x: q.x - 0.5 * cos(q.a) + 11 * sin(q.a), z: q.z + 0.5 * sin(q.a) + 11 * cos(q.a), y: q.y }))(at(SPLIT));

// Each night: whose dream it is (none: yours), from where to where, and what is said, m along: [m, words, who, if not her]. Nobody has the whole of it alone. In yours you are in front.
export const NIGHTS = {
  1: { who: 'Pinion', from: 0, far: 130, said: [[10, 'Oh. Hello.'], [36, 'Left at the rock.'], [74, 'How do you get here?', 'Pinion'], [100, 'I can’t tell you that.']] },
  2: { who: 'Hank', from: 124, far: 244, said: [[132, 'Hello. You’re not Pinion.'], [157, 'It’s only a little bridge.'], [184, 'Should I be here? I can go.', 'Hank'], [214, 'You’re all right. Stay.']] },
  3: { who: 'Pinion', from: 0, far: 158, said: [[10, 'You again.'], [36, 'Left.', 'Pinion'], [76, 'So how do you get here?', 'Pinion'], [104, 'It isn’t a secret. It just doesn’t help to say it.']] },
  4: { who: 'Hank', from: 134, far: 326, said: [[146, 'The little bridge! Is it the same one?', 'Hank'], [176, 'There’s only the one.'], [212, 'How do you get here? You don’t have to say.', 'Hank'], [248, 'Good.'], [284, 'There’s a bend coming. That one isn’t for you.']] },
  5: { from: 284, far: 425, lead: true, said: [[294, 'You’re the one who doesn’t believe it.'], [324, 'Don’t brake on this one.'], [392, 'See?']] },
};
export const WHO = 'Somebody', NOT = 'Not that one.', AHEAD = 10, LONGEST = 110;      // m she keeps ahead of you; s after which you wake anyway
export const HER = { kit: kit({ top: 'tee-cream', bottoms: 'overalls', shoes: 'arizona' }), look: look({ skin: 5, hair: 'long', hairColor: 'grey', height: 172 }) };
export const BIKE = { build: rig({ frame: 'w-long-acre', tyres: 'schwalbe-fat-frank', bars: 'tsuru-moon-viewing-bar', saddle: 'porch-glider-saddle', cargo: 'wald-137' }) };

const point = at;
// Where you are against a way: { d: m from its middle, u: m along it, y, nx, nz: back to the middle }.
function off(P, x, z) {
  let best = null;
  for (let i = 0; i < P.length - 1; i++) {
    const p = P[i], q = P[i + 1], ex = q[0] - p[0], ez = q[1] - p[1], t = max(0, min(1, ((x - p[0]) * ex + (z - p[1]) * ez) / (STEP * STEP))), dx = p[0] + ex * t - x, dz = p[1] + ez * t - z, d = hyp(dx, dz);
    if (!best || d < best.d) best = { d, u: (i + t) * STEP, y: p[2] + (q[2] - p[2]) * t, nx: d ? dx / d : 0, nz: d ? dz / d : 0 };
  }
  return best;
}
// The road hung with its beginning at (x0, z0), y0 up, as world.js asks for it.
export function hang(x0, z0, y0) {
  const ways = [ROAD, WRONG], low = y0 + min(...ROAD.map(p => p[2])) - 12, near = (x, z) => { const a = off(ROAD, x - x0, z - z0), b = off(WRONG, x - x0, z - z0); return b.d < a.d ? b : a; };
  return { x0, z0, y0, ways, on: (x, z) => off(ROAD, x - x0, z - z0), wrong: (x, z) => { const a = off(ROAD, x - x0, z - z0), b = off(WRONG, x - x0, z - z0); return b.d < HALF + 0.5 && a.d > HALF + 2.5 ? b.u : 0; },
    sunk: () => 0, paved: () => false, name: () => null, ground: (x, z, h) => h,
    deck(x, z, feet) { if (feet === null || feet < low) return null; const q = near(x, z); return q.d < HALF + 1.6 ? y0 + q.y : null; },
    // Its edge is soft: you are turned back onto it, never off.
    wall(x, z, y) { if (y === null || y < low) return null; const q = near(x, z), deep = q.d - HALF; return deep > 0 && deep < 8 ? [q.nx, q.nz, deep] : null; } };
}
// The same road laid in the world for real (corner.js): its beginning at (x0, z0), y0 up, turned by turn, with land under it as far as LAND m along it and only air after that.
export function laid(x0, z0, y0, turn, LAND, under = null, lie = null) {      // under: the roads the island has already, which stay. lie(x, z): how high the land is
  let plain = false;  const clear = (x, z) => { const q = on(x, z); return !q || q.d > HALF + 9; };
  const c = cos(turn), s = sin(turn), xs = ROAD.map(p => p[0]), zs = ROAD.map(p => p[1]), box = [min(...xs) - 9, max(...xs) + 9, min(...zs) - 9, max(...zs) + 9]; let was = [NaN, NaN, null];
  const on = (x, z) => { if (was[0] === x && was[1] === z) return was[2]; const a = x - x0, b = z - z0, u = a * c - b * s, v = a * s + b * c, q = u < box[0] || u > box[1] || v < box[2] || v > box[3] ? null : off(ROAD, u, v); was = [x, z, q]; return q; };
  const at = (u, side = 0) => { const q = point(u), a = q.x + cos(q.a) * side, b = q.z - sin(q.a) * side; return { x: x0 + a * c + b * s, z: z0 - a * s + b * c, y: y0 + q.y, a: q.a + turn }; };
  const bank = d => d < HALF + 0.35 ? 0 : d < 4.4 ? -0.9 * (d - HALF - 0.35) / (4.05 - HALF) : -0.9 - 5 * (d - 4.4);      // the shape dreaming.js draws beside it
  return { x0, z0, y0, at, on, under, 
    sunk(x, z, cell) {      // the land as it is drawn stays where it was, whenever a piece of it is drawn again: the road has a shape of its own
      const was = under?.sunk(x, z, cell) ?? 0, q = on(x, z); if (!lie || !q || q.u >= LAND || q.d >= 6) return was; const up = lie(x, z); plain = true; const h = lie(x, z); plain = false; return was + up - h; },
    paved: (x, z) => { const q = on(x, z); return !!q && q.u > 1 && q.u < LAND && q.d < HALF + 0.3 || (under?.paved(x, z) ?? false); }, name: (...a) => under?.name?.(...a) ?? null,
    ground(x, z, h) { if (under) h = under.ground(x, z, h); const q = plain ? null : on(x, z); return q && q.u < LAND && q.d < 6 && !(q.u > BRIDGE[0] && q.u < BRIDGE[1]) ? max(h, y0 + q.y + bank(q.d)) : h; },
    deck(x, z, feet, ...a) { if (clear(x, z)) return under?.deck(x, z, feet, ...a) ?? null; if (feet === null) return null; const q = on(x, z), out = q.u > LAND; return q.u > 1 && q.d < HALF + (out ? 1.6 : 0.3) && feet > y0 + q.y - (out ? 6 : 1.6) ? y0 + q.y : null; },
    wall(x, z, y, body) { if (clear(x, z)) return under?.wall(x, z, y, body) ?? null; if (y === null) return null; const q = on(x, z), deep = q.d - HALF; return q.u > LAND && y > y0 + q.y - 6 && deep > 0 && deep < 8 ? [q.nx * c + q.nz * s, q.nz * c - q.nx * s, deep] : null; } };
}
