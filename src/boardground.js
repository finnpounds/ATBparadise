// Open ground for the skateboards (board.js): any island's land, streets and skateparks in place of the one road of boardhill.js. board.js asks a "hill"
// for the slope under it; this is one made from world.height, so the same board that rides Kingpin Pass on its own page rides a bowl, a bank or a street.
// No rendering. What is rolled on is what is paved (`hard`); rails and ledges are the game's one set, through railslide.js.
//
// The sums: the board is a point held on the surface y = f(x, z). Its pull along the ground is -(g + c) grad f / (1 + |grad f|^2), where c is how fast the
// ground curves up under it the way it is going, times its speed squared: that is what presses you into a transition and lets you pump one. The same
// (g + c) is what loads the wheels, so there is more grip in the bottom of a bowl and little over a crest.
import { newBoard } from './board.js';
import { railUnder, railStep } from './railslide.js';

const G = 9.81, D = 0.03, NEAR = 0.04;
const ROLLS = new Set(['road']);                       // what small hard wheels roll on: tarmac and concrete (a park's concrete is 'road' to the land)

export function makeGround(world) {
  const P = { x: 0, z: 0, y: 0, h: 0, g: 0, bank: 0, k: 0, pull: 1, load: 1, steep: 0, climb: 0, ahead: 0, c: 0, fx: 0, fz: 0 }, body = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  const height = (x, z) => world.height(x, z);
  let hx = NaN, hz = NaN, hard = false;
  // A skatepark's concrete is trowelled smooth: small hard wheels roll on it far better than on a street (board.js halves their drag and more).
  const parks = (world.PARKS?.parks || []).map(p => ({ x: p.x, z: p.z, c: Math.cos(p.yaw || 0), s: Math.sin(p.yaw || 0), w: p.w / 2 + 1, d: p.d / 2 + 1 }));
  const smooth = (x, z) => { for (const p of parks) { const dx = x - p.x, dz = z - p.z; if (Math.abs(dx * p.c - dz * p.s) < p.w && Math.abs(dx * p.s + dz * p.c) < p.d) return true; } return false; };
  const ground = {
    free: true, world, height, finish: Infinity, names: [], gates: [], length: Infinity,
    hard(x, z) { if (x !== hx || z !== hz) { hx = x; hz = z; hard = ROLLS.has(world.surfaceAt(x, z)); } return hard; },
    // The slope at (x, z) for a board going as b is. Called with nothing, it is what was last worked out (for whatever draws the board).
    at(x, z, b) {
      if (b === undefined) return P;
      const h0 = height(x, z), fx = (height(x + D, z) - height(x - D, z)) / (2 * D), fz = (height(x, z + D) - height(x, z - D)) / (2 * D), s2 = fx * fx + fz * fz;
      const v = Math.hypot(b.vx, b.vz); let c = 0, ahead = 0, climb = fx * b.vx + fz * b.vz;
      if (v > 0.3) {
        const ux = b.vx / v, uz = b.vz / v, fwd = height(x + ux * D, z + uz * D), back = height(x - ux * D, z - uz * D);
        c = (fwd - 2 * h0 + back) / (D * D) * v * v;
        climb = (h0 - back) / D * v;                                  // how fast you are being carried up, from the ground you have just been over: at a lip, the ramp's own slope
        ahead = (height(x + ux * NEAR, z + uz * NEAR) - h0) / NEAR;
      }
      const press = Math.max(0, Math.min(4, 1 + c / G));
      P.x = x; P.z = z; P.g = -fz; P.bank = -fx; P.pull = press / (1 + s2); P.load = press / Math.sqrt(1 + s2);
      P.steep = Math.sqrt(s2); P.climb = climb; P.ahead = ahead; P.c = Math.max(-3 * G, Math.min(3 * G, c)); P.fx = fx; P.fz = fz; P.smooth = smooth(x, z);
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
