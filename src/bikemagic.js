// What the bike's small tree unlocks (Finn, 2026-12-28: "some for the bike as well", of cool abilities; thingtrees.js). They are things to do on top of
// riding: how the bike handles is not touched, and with none of them on, nothing here runs. Explore, and Story mode once it gives you the tree;
// never against a clock or anybody.
// No rendering; bikemagicMesh.js draws them.
// Circle again in the air, once till you touch down (Finn, 2026-12-29: "when you hit circle the second time, start flips"). One rule: it is a hop, and where the stick points it is a flip.
//   hop2    a second hop
//   flip    with the stick back or forward the bike goes over that way, for as long as the stick stays there and there is air for another. Without hop2 it lifts you no more than the flip needs, FLIP_LIFT at most;
//           with less air than that it doesn't begin
//   skim    fast enough, water holds you up
//   sprint  Square twice, the second one held (ridehands.js): DASH, a plain burst up to speed. With `fire`, the top of the tree, the same press is the whole SPRINT, in flames. The legs spin and the bike is shoved along for as long as it is held, SPRINT.last s at most, up to
//           SPRINT.top faster than you were, uphill too; it comes back in SPRINT.rest s, sooner the less of it was used, and a second hop or a landing in the middle of it takes nothing off it
//   legs    LEGS, steps of stronger legs. They multiply the rider's strength (strength.js), so the bike answers as it does to the dials in Settings
import { airFor, flipTime } from './physics.js';
export const HOP2 = 3.6, FLIP_LIFT = 3.2, SKIM = 5.8;    // m/s up; m/s up; m/s, 13 mph (guesses, all three)
export const SPRINT = { last: 3, least: 0.35, rest: 7, soon: 2, push: 7.5, top: 10, most: 25 }, DASH = { last: 1.6, least: 0.35, rest: 6, soon: 2, push: 6, top: 6, most: 18 };       // s; s; m/s²; m/s gained; and never by itself past this, 56 mph (guesses)
// What each step of the legs' branch is worth, on top of the last. All guesses, to be felt.
export const LEGS = { start: { torque: 1.4 }, climber: { climb: 1.35, torque: 1.2 }, engine: { power: 1.25, sprint: 1.25 }, tireless: { stamina: 2, recover: 1.8, hop: 1.2 } };
export const OFF_THE_LINE = 4.5;                          // m/s, 10 mph: the good start is only for your first strokes (a guess)
export function legsOf(can, v = 0) {
  let legs = null;
  for (const id in LEGS) if ((id !== 'start' || v < OFF_THE_LINE) && can(id)) for (const k in LEGS[id]) (legs ??= {})[k] = (legs[k] ?? 1) * LEGS[id][k];
  return legs;
}
const EARLY = 0.35, FALLING = 2.5;                        // s, m/s: coming down off a jump this fast (a hop off flat ground hardly does), a press this near the ground is for the next jump or log, not a second hop. It goes as the wheels touch (a guess)
const SOON = 0.15, G = 9.8;                               // s from touching down when a press is the next hop, kept for the landing (riding.js KEEP), and not a second one

export function createBikeMagic(bike, world) {
  const M = { can: {}, used: false, skimming: false, wet: false, hopped: 0, sprint: 0, rest: 0, fire: false, kind: DASH, began: false, ready: false, topOut: 0, legs: 0, early: 0 };   // used: this flight has a second hop in it; wet: on water now
  // The height of the water at (x, z), or null off it. A tide, a frozen lake and the like say 'ice' or 'wetsand' themselves.
  const water = (x, z) => { const w = world.surfaceAt(x, z) === 'water' && world.WATERS?.[world.waterAt(x, z)]; return w ? w.y : null; };
  M.water = water;
  // The world as the wheels find it: the same, but for water while you skim it.
  M.world = Object.create(world, {
    height: { value: (x, z) => { const h = world.height(x, z); if (!M.skimming) return h; const y = water(x, z); return y == null ? h : Math.max(h, y); } },
    surfaceAt: { value: (x, z) => { const s = world.surfaceAt(x, z); return M.skimming && s === 'water' ? 'dirt' : s; } },
  });
  // Before the physics. can: { hop2, flip, skim, sprint, fire, corners }, what is unlocked and switched on. Takes the press out of the input when it was used.
  M.before = (input, dt, can) => {
    M.can = can; M.hopped = Math.max(0, M.hopped - dt);
    const v = Math.hypot(bike.vx, bike.vz), was = M.skimming;
    M.began = false; M.ready = M.rest > 0 && M.rest <= dt && !!(can.sprint || can.fire); M.rest = Math.max(0, M.rest - dt); M.legs = bike.reserve;
    const may = can.sprint || can.fire;
    if (input.sprint && may && !M.sprint && !M.rest && !bike.walking && !bike.carry && !bike.looped && !bike.crashed && !bike.fakie) { M.fire = !!can.fire; const K = M.kind = M.fire ? SPRINT : DASH; M.sprint = K.last; M.topOut = Math.min(K.most, v + K.top); M.began = true; }
    if (M.sprint) {
      const K = M.kind; M.sprint = Math.max(0, M.sprint - dt); const used = K.last - M.sprint;
      if (!(input.stand > 0.5) && used > K.least) M.sprint = 0;      // let go: that was it
      if (!may || bike.walking || bike.looped || bike.crashed || Math.max(input.brake || 0, input.front || 0, input.rear || 0) > 0.2) M.sprint = 0;
      if (bike.grounded && M.sprint) {
        input.pedal = 1; input.stand = 1;
        const push = K.push * dt * Math.min(1, Math.max(0, M.topOut - v) / 2); bike.vx += Math.sin(bike.heading) * push; bike.vz += Math.cos(bike.heading) * push;
      }
      if (!M.sprint) M.rest = Math.max(K.soon, K.rest * used / K.last);
    }
    M.skimming = !!can.skim && !bike.walking && !bike.carry && v > (was ? SKIM - 1 : SKIM);
    const up = bike.y - M.world.height(bike.x, bike.z);
    M.early = Math.max(0, M.early - dt);
    if (bike.grounded) { M.used = false; if (M.early) { input.hop = 1; M.early = 0; } return; }
    if (bike.grind || bike.stall || bike.looped || bike.crashed) return;
    if (input.hop && !M.used && up > 0.12 && up + bike.vy * SOON > 0.1) {
      const lean = input.lean || 0, way = !can.flip || bike.flipDir || bike.fakie || bike.pose || input.stand || Math.abs(input.steer || 0) > 0.8 ? 0 : lean > 0.5 ? 1 : (bike.airArmed || bike.fwdFresh) && (lean < -0.5 || input.over) ? -1 : 0;      // forward only if the stick has been let off forward since the lip, as ever: a rider pedaling over it wants the hop
      if (!way && can.hop2 && bike.vy < -FALLING && !airFor(bike, EARLY, M.world)) { M.early = EARLY + 0.05; input.hop = 0; return; }
      const was = bike.vy; let go = false;
      if (can.hop2) bike.vy = Math.max(bike.vy, 0) + HOP2;
      if (way) { const need = flipTime(true); while (!(go = airFor(bike, need, M.world)) && bike.vy < Math.max(was, 0) + FLIP_LIFT) bike.vy += 0.1; if (!go && !can.hop2) bike.vy = was; }
      if (go) { bike.snap = true; bike.flipDir = bike.flipLast = way; bike.overRate = 0; }
      if (go || can.hop2) { bike.hopped = true; bike.hopping = false; M.used = true; M.hopped = 0.35; input.hop = 0; }
    }
  };
  // After it: on the water it is water for the ears, the spray and the words at the top, whatever the tyres were told.
  // corners (the manual's skill): what a pump gives (bike.pumping, m/s²) or a berm railed brings the sprint back up to four times as fast.
  M.after = (dt = 0) => { if (M.rest && M.can.corners && bike.grounded) M.rest = Math.max(dt * 0.5, M.rest - dt * Math.min(3, Math.max(0, bike.pumping || 0) + (bike.rail > 0.4 && Math.hypot(bike.vx, bike.vz) > 4 ? 2 : 0)));
    if (M.sprint) bike.reserve = Math.max(bike.reserve, M.legs); M.wet = M.skimming && bike.grounded && water(bike.x, bike.z) != null; if (M.wet) bike.surface = 'water'; };
  M.off = () => { M.can = {}; M.skimming = M.wet = false; M.hopped = M.sprint = M.early = 0; };
  return M;
}
