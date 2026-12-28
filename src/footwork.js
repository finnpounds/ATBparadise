// Moving on foot (Finn, 2026-12-21: "the off the bike should play like ... just like really good intuitive third person adventure
// games ... things that are like Ratchet and Clank or Sly Cooper"): a walk, a jog and a run with a little weight to them, a jump
// that answers the button, rocks and logs to hop up on, where the camera behind you goes, and how the legs and arms move at each
// speed. No rendering; activities.js draws it, and check.mjs walks it on every map.

// m/s: a stick just off the middle strolls, pushed right over (or a key) jogs; L1 or Shift runs.
export const PACE = { stroll: 1.7, jog: 4.2, run: 6.4 };
const GO = 24, STOP = 30, AIR = 8;                  // m/s²: getting going or turning, stopping, and steering in the air
const JUMP = 5.2, UP = 13.5, DOWN = 19;             // off the ground at 5.2 m/s, up about a metre, down again quicker than up (0.7 s in all)
const FLUNG = 10;                                   // m/s²: thrown through the air you fall as things do, not as quick as a jump ends
const LATE = 0.12, EARLY = 0.14;                    // a jump still goes this long after stepping off an edge, or pressed this long before landing

export const createWalker = (x = 0, y = 0, z = 0) => ({ x, y, z, vx: 0, vz: 0, vy: 0, air: false, off: 0, asked: 9, hopped: false,
  up: 0, speed: 0, step: 0, moving: 0, land: 0, thud: 0, turn: 0 });

// How fast the stick asks for: m from 0 to 1, how far it is pushed.
export const paceOf = (m, run) => m < 0.02 ? 0 : run ? PACE.run * Math.max(0.6, m) : PACE.jog * m ** 0.8;

// One step of walking. want: { dx, dz (a unit vector, the way to go), m (0 to 1), run, jump (pressed now), hold (still held) }.
// ground: { stand(x, z, y) the height feet at y stand on, blocked(x, z, y) what is in the way ([nx, nz, depth]), water }.
// pace slows everything (a slingshot raised, wading). w is moved; w.land is how hard it has just landed (0 if it hasn't).
export function stepWalker(w, want, dt, ground, pace = 1) {
  w.land = 0;
  w.asked = want.jump ? 0 : w.asked + dt;
  for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 40); left -= h; small(w, want, h, ground, pace); }
  w.speed = Math.hypot(w.vx, w.vz);
  w.up *= Math.exp(-dt * 13);
  w.thud *= Math.exp(-dt * 7);
  w.moving += (Math.min(1, w.speed / PACE.stroll) - w.moving) * Math.min(1, dt * 12);
  return w;
}
function small(w, want, dt, ground, pace) {
  const g0 = ground.stand(w.x, w.z, w.y);
  let v = paceOf(want.m, want.run) * pace;
  if (v && !w.air) {                                  // uphill is slower, a bank hardly climbable
    const grade = (ground.stand(w.x + want.dx * 0.4, w.z + want.dz * 0.4, w.y) - g0) / 0.4;
    v /= 1 + 1.4 * Math.max(0, Math.min(1.2, grade) - 0.15) + 5 * Math.max(0, grade - 1.2);
  }
  const tx = want.dx * v, tz = want.dz * v, ax = tx - w.vx, az = tz - w.vz, a = Math.hypot(ax, az);
  const most = (w.air ? AIR * (v ? 1 : 0.35) : v ? GO : STOP) * dt;
  if (!w.air) w.flung = false;
  if (w.flung) { w.vx += want.dx * AIR * 0.6 * want.m * dt; w.vz += want.dz * AIR * 0.6 * want.m * dt; }      // thrown (slingline.js): the stick leans you and your speed is kept, where a jump would bring you back to a run's
  else if (a > most) { w.vx += ax / a * most; w.vz += az / a * most; } else { w.vx = tx; w.vz = tz; }
  // The jump: let go early it is a small one.
  w.off = w.air ? w.off + dt : 0;
  if (w.asked < EARLY && !ground.water && (!w.air || (w.off < LATE && !w.hopped))) { w.vy = JUMP; w.air = true; w.hopped = true; w.asked = 9; w.off = 0; }
  if (w.air) {
    if (w.hopped && !want.hold && w.vy > JUMP * 0.45) w.vy = JUMP * 0.45;
    w.vy -= (w.flung ? FLUNG : w.vy > 0 ? UP : DOWN) * dt;
    w.vy = Math.max(-28, w.vy);
    w.y += w.vy * dt;
  }
  const x0 = w.x, z0 = w.z;
  w.x += w.vx * dt; w.z += w.vz * dt;
  // Out of whatever is in the way, the deepest first, keeping what speed runs along it.
  for (let i = 0; i < 3; i++) {
    const hit = ground.blocked(w.x, w.z, w.y);
    if (!hit) break;
    const [nx, nz, depth] = hit, push = Math.min(depth + 0.001, 0.1 + 5 * dt), into = w.vx * nx + w.vz * nz;
    w.x += nx * push; w.z += nz * push;
    if (into < 0) { w.vx -= nx * into; w.vz -= nz * into; }
    if (push < depth) break;
  }
  const g = ground.stand(w.x, w.z, w.y), gone = Math.hypot(w.x - x0, w.z - z0);
  if (w.air) {
    if (w.vy <= 0 && w.y <= g) { w.land = -w.vy; w.thud = Math.min(1, -w.vy / 9); w.up += w.y - g; w.y = g; w.vy = 0; w.air = w.hopped = false; w.off = 0; }
    else if (w.y < g) { w.up += w.y - g; w.y = g; }  // going up past a bank
  } else if (g < w.y - 0.1 - 1.4 * gone) { w.air = true; w.off = 0; w.vy = Math.max(-1, Math.min(0, (g0 - w.y) / dt)); }   // off an edge
  else { const d = g - w.y; if (Math.abs(d) > 0.05 + 1.4 * gone) w.up -= d; w.y = g; }   // up onto a rock: the drawn body rises to it over a moment (w.up)
}

// The stride at speed v: metres a step (each foot), how far the feet swing ahead and behind, how high the heel comes up,
// how far the arms swing, how bent they are and how far the body leans in.
export function gait(v) {
  const k = Math.max(0, Math.min(1, (v - PACE.stroll) / (PACE.jog - PACE.stroll))), r = Math.max(0, Math.min(1, (v - PACE.jog) / (PACE.run - PACE.jog)));
  return { stride: 0.72 + 0.62 * k + 0.4 * r, reach: 0.25 + 0.1 * k + 0.07 * r, lift: 0.08 + 0.17 * k + 0.09 * r, bob: 0.018 + 0.035 * k + 0.01 * r,
    arm: 0.4 + 0.3 * k + 0.25 * r, bend: 0.12 + 0.75 * k + 0.13 * r, lean: 0.03 + 0.09 * k + 0.09 * r, twist: 0.05 + 0.08 * k + 0.05 * r };
}

// Where the camera behind you goes: from `at` (your shoulders) back along the view (yaw, pitch up positive), as far as `far`
// or as near as whatever is in the way (free(x, y, z) says if there is room). Returns { x, y, z, far }.
export function behind(at, yaw, pitch, far, free) {
  const e = Math.max(-0.12, Math.min(1.25, -pitch)), fx = Math.sin(yaw), fz = Math.cos(yaw), c = Math.cos(e), s = Math.sin(e);
  const spot = d => ({ x: at.x - fx * c * d, y: at.y + s * d, z: at.z - fz * c * d, far: d });
  let d = 0.5;
  for (let t = 0.5; ; t += 0.3) { const q = spot(Math.min(t, far)); if (!free(q.x, q.y, q.z)) break; d = q.far; if (t >= far) break; }
  return spot(d);
}
// How far the view swings of itself toward the way you are going (rad a second): not at all running straight at it or away.
export const drift = (yaw, heading, speed) => { const a = Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw)); return Math.sin(a) * Math.min(1, speed / PACE.jog) * 0.8; };
