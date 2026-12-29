// What the bike's small tree unlocks (Finn, 2026-12-28: "some for the bike as well", of cool abilities; thingtrees.js). They are things to do on top of
// riding: how the bike handles is not touched, and with none of them on, nothing here runs. Explore, and Story mode once it gives you the tree;
// never against a clock or anybody.
// No rendering; bikemagicMesh.js draws them.
//   hop2    Circle again in the air: a second hop, once till you touch down
//   light   that second press kept held: the wheels ride on light, level, till it runs out (LIGHT s; it fills again on the ground)
//   skim    fast enough, water holds you up
//   sprint  Square twice, the second one held (ridehands.js): a super sprint. The legs spin and the bike is shoved along for as long as it is held, SPRINT.last s at most, up to
//           SPRINT.top faster than you were, uphill too; it comes back in SPRINT.rest s, sooner the less of it was used, and a second hop or a landing in the middle of it takes nothing off it
//   legs    LEGS, steps of stronger legs. They multiply the rider's strength (strength.js), so the bike answers as it does to the dials in Settings
export const HOP2 = 3.6, LIGHT = 3, SKIM = 5.8;          // m/s up; s; m/s, 13 mph (guesses, all three)
export const SPRINT = { last: 3, least: 0.35, rest: 7, soon: 2, push: 7.5, top: 10, most: 25 };       // s; s; m/s²; m/s gained; and never by itself past this, 56 mph (guesses)
// What each step of the legs' branch is worth, on top of the last. All guesses, to be felt.
export const LEGS = { start: { torque: 1.4 }, climber: { climb: 1.35, torque: 1.2 }, engine: { power: 1.25, sprint: 1.25 }, tireless: { stamina: 2, recover: 1.8, hop: 1.2 } };
export const OFF_THE_LINE = 4.5;                          // m/s, 10 mph: the good start is only for your first strokes (a guess)
export function legsOf(can, v = 0) {
  let legs = null;
  for (const id in LEGS) if ((id !== 'start' || v < OFF_THE_LINE) && can(id)) for (const k in LEGS[id]) (legs ??= {})[k] = (legs[k] ?? 1) * LEGS[id][k];
  return legs;
}
const OVER = 0.7;                                         // m over the ground the light keeps you, climbing with a rise to do it
const SOON = 0.15, G = 9.8;                               // s from touching down when a press is the next hop, kept for the landing (riding.js KEEP), and not a second one

export function createBikeMagic(bike, world) {
  const M = { can: {}, used: false, light: LIGHT, lit: false, riding: false, skimming: false, wet: false, hopped: 0, sprint: 0, rest: 0, began: false, ready: false, topOut: 0, legs: 0 };   // used: this flight has a second hop in it; wet: on water now
  // The height of the water at (x, z), or null off it. A tide, a frozen lake and the like say 'ice' or 'wetsand' themselves.
  const water = (x, z) => { const w = world.surfaceAt(x, z) === 'water' && world.WATERS?.[world.waterAt(x, z)]; return w ? w.y : null; };
  M.water = water;
  // The world as the wheels find it: the same, but for water while you skim it.
  M.world = Object.create(world, {
    height: { value: (x, z) => { const h = world.height(x, z); if (!M.skimming) return h; const y = water(x, z); return y == null ? h : Math.max(h, y); } },
    surfaceAt: { value: (x, z) => { const s = world.surfaceAt(x, z); return M.skimming && s === 'water' ? 'dirt' : s; } },
  });
  // Before the physics. can: { hop2, light, skim, sprint, corners }, what is unlocked and switched on. Takes the press out of the input when it was used.
  M.before = (input, dt, can) => {
    M.can = can; M.hopped = Math.max(0, M.hopped - dt);
    const v = Math.hypot(bike.vx, bike.vz), was = M.skimming;
    M.began = false; M.ready = M.rest > 0 && M.rest <= dt && !!can.sprint; M.rest = Math.max(0, M.rest - dt); M.legs = bike.reserve;
    if (input.sprint && can.sprint && !M.sprint && !M.rest && !bike.walking && !bike.carry && !bike.looped && !bike.crashed && !bike.fakie) { M.sprint = SPRINT.last; M.topOut = Math.min(SPRINT.most, v + SPRINT.top); M.began = true; }
    if (M.sprint) {
      M.sprint = Math.max(0, M.sprint - dt); const used = SPRINT.last - M.sprint;
      if (!(input.stand > 0.5) && used > SPRINT.least) M.sprint = 0;      // let go: that was it
      if (!can.sprint || bike.walking || bike.looped || bike.crashed || Math.max(input.brake || 0, input.front || 0, input.rear || 0) > 0.2) M.sprint = 0;
      if (bike.grounded && M.sprint) {
        input.pedal = 1; input.stand = 1;
        const push = SPRINT.push * dt * Math.min(1, Math.max(0, M.topOut - v) / 2); bike.vx += Math.sin(bike.heading) * push; bike.vz += Math.cos(bike.heading) * push;
      }
      if (!M.sprint) M.rest = Math.max(SPRINT.soon, SPRINT.rest * used / SPRINT.last);
    }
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
  // corners (the manual's skill): what a pump gives (bike.pumping, m/s²) or a berm railed brings the sprint back up to four times as fast.
  M.after = (dt = 0) => { if (M.rest && M.can.corners && bike.grounded) M.rest = Math.max(dt * 0.5, M.rest - dt * Math.min(3, Math.max(0, bike.pumping || 0) + (bike.rail > 0.4 && Math.hypot(bike.vx, bike.vz) > 4 ? 2 : 0)));
    if (M.sprint) bike.reserve = Math.max(bike.reserve, M.legs); M.wet = M.skimming && bike.grounded && water(bike.x, bike.z) != null; if (M.wet) bike.surface = 'water'; };
  M.off = () => { M.can = {}; M.lit = M.riding = M.skimming = M.wet = false; M.hopped = M.sprint = 0; };
  return M;
}
