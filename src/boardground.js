// Open ground for the skateboards (board.js): any island's land, streets and skateparks in place of the one road of boardhill.js. board.js asks a "hill"
// for the slope under it; this is one made from world.height, so the same board that rides Kingpin Pass on its own page rides a bowl, a bank or a street.
// No rendering. What is rolled on is what is paved (`hard`); rails and ledges are the game's one set, through railslide.js.
//
// The sums: the board is a point held on the surface y = f(x, z). Its pull along the ground is -(g + c) grad f / (1 + |grad f|^2), where c is how fast the
// ground curves up under it the way it is going, times its speed squared: that is what presses you into a transition and lets you pump one. The same
// (g + c) is what loads the wheels, so there is more grip in the bottom of a bowl and little over a crest.
import { newBoard } from './board.js';
import { railUnder, railStep } from './railslide.js';

const SPAN = 0.8;       // m each way: the wider look at how the ground curves. The curve was read over 3 cm alone: where two pieces of a road met at a slightly
                        // different grade (every 10 ft on High Flange's roads, 6% at some) the wheels' load went to nothing or to four times for a frame.
                        // What pulls the board along the ground still uses the sharp reading: the sums at the top need it to keep the speed right in a bowl.
const G = 9.81, D = 0.03, NEAR = 0.04, IRON = 0.6, ROUND = [[2, 0], [-2, 0], [0, 2], [0, -2], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]];    // IRON: m round it that a hoverboard feels the ground over
const ROLLS = new Set(['road']);                       // what small hard wheels roll on: tarmac and concrete (a park's concrete is 'road' to the land)

// What each ground takes off a mountain board's fat tyres (m/s² of drag on top of their own rolling) and how much of their grip it holds. Guesses, set against
// the bike's rolling drag in surfaces.js: everywhere a little slower than that.
const FAT = { road: [0, 1], rock: [0.05, 1], dirt: [0.18, 0.82], gravel: [0.3, 0.72], grass: [0.5, 0.7], wetsand: [0.2, 0.8], sand: [1.1, 0.6], mud: [1.9, 0.5], ice: [0, 0.14] };
export function makeGround(world) {
  const P = { x: 0, z: 0, y: 0, h: 0, g: 0, bank: 0, k: 0, pull: 1, load: 1, steep: 0, climb: 0, ahead: 0, c: 0, fx: 0, fz: 0 }, body = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  // Hovering (the top of the board's small tree; Finn, 2026-12-28: "I love hoverboard"): `lift` m over whatever is there, water with it, the small lumps ironed out, and all of it as
  // good as a skatepark's concrete. Nothing else about the board changes, so it carves, slides and pops as it does on its wheels.
  // (Water reaches a cell of the map past its own edge: the land there can lie a little under it, and the step up onto the water would throw you.)
  const lies = (x, z) => { const k = world.waterAt?.(x, z) ?? -1; return k >= 0 && world.surfaceAt(x, z) === 'water' ? world.WATERS[k].y : -Infinity; };
  const wet = (x, z) => { let y = lies(x, z); if (y === -Infinity) for (const [dx, dz] of ROUND) y = Math.max(y, lies(x + dx, z + dz)); return y; };
  const over = (x, z) => Math.max(world.height(x, z), wet(x, z));
  const height = (x, z) => ground.lift > 0 ? (2 * over(x, z) + over(x + IRON, z) + over(x - IRON, z) + over(x, z + IRON) + over(x, z - IRON)) / 6 + ground.lift
    : ground.fat ? (2 * world.height(x, z) + world.height(x + IRON, z) + world.height(x - IRON, z) + world.height(x, z + IRON) + world.height(x, z - IRON)) / 6 : world.height(x, z);      // (big soft tyres roll over the small lumps of a trail)
  let hx = NaN, hz = NaN, on = 'road';
  // A skatepark's concrete is trowelled smooth: small hard wheels roll on it far better than on a street (board.js halves their drag and more).
  const parks = (world.PARKS?.parks || []).map(p => ({ x: p.x, z: p.z, c: Math.cos(p.yaw || 0), s: Math.sin(p.yaw || 0), w: p.w / 2 + 1, d: p.d / 2 + 1 }));
  const smooth = (x, z) => { for (const p of parks) { const dx = x - p.x, dz = z - p.z; if (Math.abs(dx * p.c - dz * p.s) < p.w && Math.abs(dx * p.s + dz * p.c) < p.d) return true; } return false; };
  const ground = {
    lift: 0, fat: false, free: true, world, height, finish: Infinity, names: [], gates: [], length: Infinity,
    surface(x, z) { if (x !== hx || z !== hz) { hx = x; hz = z; on = world.surfaceAt(x, z); } return on; },
    hard(x, z) { if (ground.lift > 0) return true; const s = ground.surface(x, z); return ground.fat ? s !== 'water' : ROLLS.has(s); },
    // The slope at (x, z) for a board going as b is. Called with nothing, it is what was last worked out (for whatever draws the board).
    at(x, z, b) {
      if (b === undefined) return P;
      const d = ground.lift > 0 || ground.fat ? 0.35 : D, near = Math.max(NEAR, d);       // hovering, it feels the lie of the land and not each edge in it
      const h0 = height(x, z), fx = (height(x + d, z) - height(x - d, z)) / (2 * d), fz = (height(x, z + d) - height(x, z - d)) / (2 * d), s2 = fx * fx + fz * fz;
      const v = Math.hypot(b.vx, b.vz); let c = 0, soft = 0, ahead = 0, climb = fx * b.vx + fz * b.vz;
      if (v > 0.3) {
        const ux = b.vx / v, uz = b.vz / v, fwd = height(x + ux * d, z + uz * d), back = height(x - ux * d, z - uz * d), w = Math.max(d, SPAN);
        const sharp = (fwd - 2 * h0 + back) / (d * d), wide = (height(x + ux * w, z + uz * w) - 2 * h0 + height(x - ux * w, z - uz * w)) / (w * w);
        c = sharp * v * v;
        soft = (sharp * wide <= 0 ? 0 : Math.abs(wide) < Math.abs(sharp) ? wide : sharp) * v * v;      // for the wheels' load: a curve only as far as the ground under them and the ground a stride away agree on it
        climb = (h0 - back) / d * v;                                  // how fast you are being carried up, from the ground you have just been over: at a lip, the ramp's own slope
        ahead = (height(x + ux * near, z + uz * near) - h0) / near;
      }
      const press = Math.max(0, Math.min(4, 1 + c / G));
      P.x = x; P.z = z; P.g = -fz; P.bank = -fx; P.pull = press / (1 + s2); P.load = Math.max(0, Math.min(4, 1 + soft / G)) / Math.sqrt(1 + s2);
      P.steep = Math.sqrt(s2); P.climb = climb; P.ahead = ahead; P.c = Math.max(-3 * G, Math.min(3 * G, c)); P.fx = fx; P.fz = fz; P.smooth = ground.lift > 0 || !ground.fat && smooth(x, z);
      const F = ground.fat && !(ground.lift > 0) ? FAT[ground.surface(x, z)] : null; P.drag = F ? F[0] : 0; P.hold = F ? F[1] : 1;
      return P;
    },
    find: () => ({ s: 0, side: 0 }), haySide: () => 0,
    railUnder(b, i) {
      body.x = b.x; body.y = b.alt; body.z = b.z; body.vx = b.vx; body.vy = b.vy; body.vz = b.vz;
      // (no steering onto it is asked for: the left stick in the air is turning the board, to come down on it square or along. Within reach, it takes you.)
      return railUnder(body, { steer: 1, reach: 0.75, lift: 0.35 }, world) || railUnder(body, { steer: -1, reach: 0.75, lift: 0.35 }, world);
    },
    railStep(b, r, dt, i) {
      const end = railStep(body, r, dt, { brake: i.brake || 0 });
      b.x = body.x; b.z = body.z; b.alt = body.y; b.vx = body.vx; b.vz = body.vz; b.vy = 0;
      return end;
    },
  };
  return ground;
}

// A board stood at (x, z) facing `heading`, rolling at v.
export function boardAt(ground, x, z, heading, v = 0, set = {}) {
  Object.assign(ground.at(), { x, z, y: 0, h: heading });
  const b = newBoard(ground, 0, v, set);
  ground.at().h = 0;
  Object.assign(b, { x, z, y: 0, alt: ground.height(x, z), gnd: ground.height(x, z), s: 0, side: 0, clock: null });
  return b;
}
