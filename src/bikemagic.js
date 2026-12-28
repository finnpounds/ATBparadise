// What the bike's small tree unlocks (Finn, 2026-12-28: "some for the bike as well", of cool abilities; thingtrees.js). They are things to do on top of
// riding: how the bike handles is not touched, and with none of them on, nothing here runs. Explore, and Story mode once it gives you the tree;
// never against a clock or anybody.
// No rendering; bikemagicMesh.js draws them.
//   hop2    Circle again in the air: a second hop, once till you touch down
//   light   that second press kept held: the wheels ride on light, level, till it runs out (LIGHT s; it fills again on the ground)
//   skim    fast enough, water holds you up
export const HOP2 = 3.6, LIGHT = 3, SKIM = 5.8;          // m/s up; s; m/s, 13 mph (guesses, all three)
const OVER = 0.7;                                         // m over the ground the light keeps you, climbing with a rise to do it
const SOON = 0.15, G = 9.8;                               // s from touching down when a press is the next hop, kept for the landing (riding.js KEEP), and not a second one

export function createBikeMagic(bike, world) {
  const M = { can: {}, used: false, light: LIGHT, lit: false, riding: false, skimming: false, wet: false, hopped: 0 };   // used: this flight has a second hop in it; wet: on water now
  // The height of the water at (x, z), or null off it. A tide, a frozen lake and the like say 'ice' or 'wetsand' themselves.
  const water = (x, z) => { const w = world.surfaceAt(x, z) === 'water' && world.WATERS?.[world.waterAt(x, z)]; return w ? w.y : null; };
  M.water = water;
  // The world as the wheels find it: the same, but for water while you skim it.
  M.world = Object.create(world, {
    height: { value: (x, z) => { const h = world.height(x, z); if (!M.skimming) return h; const y = water(x, z); return y == null ? h : Math.max(h, y); } },
    surfaceAt: { value: (x, z) => { const s = world.surfaceAt(x, z); return M.skimming && s === 'water' ? 'dirt' : s; } },
  });
  // Before the physics. can: { hop2, light, skim }, what is unlocked and switched on. Takes the press out of the input when it was used.
  M.before = (input, dt, can) => {
    M.can = can; M.hopped = Math.max(0, M.hopped - dt);
    const v = Math.hypot(bike.vx, bike.vz), was = M.skimming;
    M.skimming = !!can.skim && !bike.walking && !bike.carry && v > (was ? SKIM - 1 : SKIM);
    const up = bike.y - M.world.height(bike.x, bike.z);
    if (bike.grounded) { M.used = M.lit = M.riding = false; M.light = Math.min(LIGHT, M.light + 1.5 * dt); return; }
    if (bike.grind || bike.stall || bike.looped || bike.crashed) { M.lit = M.riding = false; return; }
    if (input.hop && can.hop2 && !M.used && up > 0.12 && up + bike.vy * SOON > 0.1) {
      bike.vy = Math.max(bike.vy, 0) + HOP2; bike.hopped = true; bike.hopping = false;
      M.used = true; M.hopped = 0.35; input.hop = 0;
      M.lit = !!can.light;
    }
    if (M.lit && (!input.hopHeld || M.light <= 0 || (input.lean || 0) > 0.6 || bike.flipOver)) M.lit = false;
    if (M.lit && bike.vy <= G * dt) { bike.vy = G * dt + Math.max(0, Math.min(3, 4 * (OVER - up))); M.light -= dt; M.riding = true; } else M.riding = false;      // just what the physics is about to take away again
  };
  // After it: on the water it is water for the ears, the spray and the words at the top, whatever the tyres were told.
  M.after = () => { M.wet = M.skimming && bike.grounded && water(bike.x, bike.z) != null; if (M.wet) bike.surface = 'water'; };
  M.off = () => { M.can = {}; M.lit = M.riding = M.skimming = M.wet = false; M.hopped = 0; };
  return M;
}
