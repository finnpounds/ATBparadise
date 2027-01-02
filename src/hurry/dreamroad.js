// The road you dream about in No Hurry (?hurry only; docs/no-hurry.md, "The dream road"). Finn, 2027-01-02: "maybe you play short scenes in dreams, and there's someone in your dream from there who leads you around and you
// keep asking how to get there", and "yes" to the same road every night, a little further each time, ridden for real in the end, from memory. Rules only: dreaming.js draws it. It hangs over the camp you sleep at, above the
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

// Each night: how far you get, and what she says and where, m along. The fifth you are in front.
export const NIGHTS = {
  1: { far: 112, said: [[10, 'Oh. Hello.'], [36, 'Left at the rock.'], [74, 'How do you get here? I can’t tell you that.']] },
  2: { far: 192, said: [[10, 'You again.'], [40, 'You remember.'], [118, 'It’s only a little bridge.'], [156, 'No. I still can’t tell you.']] },
  3: { far: 282, said: [[10, 'You’re late.'], [110, 'It isn’t a secret.'], [225, 'It just doesn’t help to say it.']] },
  4: { far: 372, said: [[10, 'You can keep up, now.'], [200, 'There’s a good bit coming.'], [318, 'Don’t brake on this one.']] },
  5: { far: 425, lead: true, said: [[18, 'You go in front.'], [180, 'Go on.'], [384, 'You didn’t ask this time.']] },
};
export const WHO = 'Somebody', NOT = 'Not that one.', AHEAD = 10, LONGEST = 110;      // m she keeps ahead of you; s after which you wake anyway
export const HER = { kit: kit({ top: 'tee-cream', bottoms: 'overalls', shoes: 'arizona' }), look: look({ skin: 5, hair: 'long', hairColor: 'grey', height: 172 }) };
export const BIKE = { build: rig({ frame: 'w-long-acre', tyres: 'schwalbe-fat-frank', bars: 'tsuru-moon-viewing-bar', saddle: 'porch-glider-saddle', cargo: 'wald-137' }) };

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
