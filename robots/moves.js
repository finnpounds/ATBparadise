// How you move: on foot, by jetpack, wingsuit, canopy and hook, and in the skiff. No drawing. The horse has rules of its own (lib/horse.js, from ATB Paradise).
// Every number is a guess to be put right by feel.
import { groundAt, terrain, slopeAt, blocked, inside, cast, onIsle, inPond, POND, DRAFTS, NONE, START, clamp } from './isle.js';

export const RUN = { speed: 8.6, up: 60, air: 24, jump: 10.2, second: 9.6, rise: 21, fall: 29, late: 0.12, early: 0.14 };
export const JET = { push: 46, most: 8.5, secs: 1.3, back: 1.1, wait: 0.2 };                    // m/s² up, m/s at most, s of fuel, s to fill it on the ground, s jump is held before it lights
export const WING = { least: 15, stall: 9, most: 46, turn: 1.9, drag: 0.0042 };
export const CANOPY = { speed: 9.5, sink: 2.1, turn: 1.7 };
export const HOOK = { reach: 62, pull: 95, most: 31 };
export const SKIFF = { speed: 25, fast: 38, up: 13, grip: 2.6 };
const BODY = 0.42, TALL = 1.6, STEP = 1 / 120, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export const newYou = () => ({ x: START.x, y: terrain(START.x, START.z), z: START.z, vx: 0, vy: 0, vz: 0, heading: Math.PI, grounded: true, jumps: 0, off: 0, asked: 9, held: 0, fuel: 1, jet: false, air: null, s: 0, dip: 0, bank: 0, hook: null, stride: 0, tuck: 0, tuckT: 0, along: [0, 1], safe: [START.x, terrain(START.x, START.z), START.z], safeT: 0, land: 0, events: [] });
const say = (p, kind, more) => p.events.push({ kind, ...more });
export const inDraft = (x, y, z) => DRAFTS.find(d => y > d.y - 1 && y < d.top && Math.hypot(x - d.x, z - d.z) < d.r);

// w: { dx, dz, m: the way to go over the ground and how hard; sx, sy: the stick itself (sy: on); jump, jumpNew, glideNew, hook, hookNew; face: the way to face while shooting, or null }
export function stepYou(p, w, dt) {
  p.asked = w.jumpNew ? 0 : p.asked + dt; if (w.glideNew) glide(p);
  const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); for (let i = 0; i < n; i++) one(p, w, dt / n);
  p.tuckT = Math.max(0, p.tuckT - dt); p.land *= Math.exp(-8 * dt);
}
// The one glide button: out of a fall the wings, out of the wings the canopy, out of that a fall.
function glide(p) {
  if (p.grounded) return; p.hook = null;
  if (p.air === 'wing') { p.air = 'canopy'; p.vy = Math.max(p.vy, -6); say(p, 'canopy'); }
  else if (p.air === 'canopy') { p.air = null; say(p, 'fold'); }
  else { p.air = 'wing'; const v = Math.hypot(p.vx, p.vy, p.vz), h = Math.hypot(p.vx, p.vz); p.s = Math.max(WING.least, v); if (h > 3) p.heading = Math.atan2(p.vx, p.vz); p.dip = clamp(Math.atan2(p.vy, Math.max(h, 8)), -0.9, 0.5); p.jet = false; say(p, 'wing'); }
}
function one(p, w, dt) {
  if (!p.grounded) p.off += dt; const draft = inDraft(p.x, p.y, p.z);
  if (p.hook) hooked(p, w, dt); else if (p.air === 'wing') wing(p, w, dt, draft); else if (p.air === 'canopy') canopy(p, w, dt, draft); else legs(p, w, dt, draft);
  go(p, dt);
}
function legs(p, w, dt, draft) {
  const wet = inPond(p.x, p.z) && p.y < POND.y - 0.2, top = RUN.speed * w.m * (wet ? 0.55 : 1), tx = w.dx * top, tz = w.dz * top, ax = tx - p.vx, az = tz - p.vz, l = Math.hypot(ax, az), fast = Math.hypot(p.vx, p.vz) > RUN.speed * 1.15;
  let most = (p.grounded ? RUN.up : w.m ? RUN.air : 5) * dt; if (!p.grounded && fast && tx * p.vx + tz * p.vz > 0) most *= 0.3;                 // speed brought into the air is kept
  if (l > 1e-6) { const k = Math.min(1, most / l); p.vx += ax * k; p.vz += az * k; }
  if (w.face != null) p.heading = wrap(p.heading + clamp(wrap(w.face - p.heading), -14 * dt, 14 * dt)); else if (w.m > 0.05) p.heading = wrap(p.heading + clamp(wrap(Math.atan2(w.dx, w.dz) - p.heading), -11 * dt, 11 * dt));
  const v = Math.hypot(p.vx, p.vz); if (p.grounded) { p.stride += v / 3.1 * dt; if (v > 0.5) { const a = Math.atan2(p.vx, p.vz) - p.heading; p.along = [Math.sin(a), Math.cos(a)]; } }
  if (p.asked < RUN.early && (p.grounded || p.off < RUN.late && !p.jumps)) { const [sx, sz] = steep(p); jump(p, RUN.jump, 1); if (sx || sz) { p.vx = -sx * 8; p.vz = -sz * 8; } }                              // off a cliff face it kicks away from it
  else if (p.asked < RUN.early && !p.grounded && p.jumps < 2) { jump(p, RUN.second, 2); p.tuckT = 0.42; const s = Math.max(v, w.m * RUN.speed); if (w.m > 0.2) { p.vx = w.dx * s; p.vz = w.dz * s; } }
  p.held = w.jump ? p.held + dt : 0;
  const was = p.jet; p.jet = !p.grounded && w.jump && p.jumps >= 2 && p.fuel > 0 && (p.held > JET.wait || was); if (p.jet && !was) say(p, 'jet');
  if (p.jet) { p.fuel = Math.max(0, p.fuel - dt / JET.secs); p.vy = Math.min(Math.max(p.vy, JET.most), p.vy + (JET.push - RUN.rise) * dt); if (!p.fuel) say(p, 'empty'); }
  else if (!p.grounded) { if (!w.jump && p.jumps === 1 && p.vy > RUN.jump * 0.45) p.vy -= 40 * dt; p.vy -= (p.vy > 0 ? RUN.rise : RUN.fall) * dt; if (draft) p.vy += (6 - p.vy) * 3 * dt; p.vy = Math.max(p.vy, -45); }
  if (p.grounded) { p.fuel = Math.min(1, p.fuel + dt / JET.back); const [sx, sz] = steep(p); p.vx -= sx * 45 * dt; p.vz -= sz * 45 * dt; }
}
// The way uphill where it is too steep to stand, or nothing.
export function steep(p) { if (!p.grounded || p.y - terrain(p.x, p.z) > 0.1) return [0, 0]; const [x, z] = slopeAt(p.x, p.z), s = Math.hypot(x, z); return s > 1.25 ? [x / s, z / s] : [0, 0]; }
function jump(p, up, n) { p.vy = up; p.grounded = false; p.jumps = n; p.asked = 9; p.off = 1; p.held = 0; say(p, n === 1 ? 'jump' : 'double'); }
// Falling is what drives it: down to gather speed, up to spend it.
function wing(p, w, dt, draft) {
  const slow = p.s < WING.stall + 3, want = slow ? -0.75 : -0.16 - 0.85 * Math.max(0, w.sy) + 0.95 * Math.max(0, -w.sy); p.dip += (want - p.dip) * Math.min(1, 2.6 * dt);
  p.bank += (w.sx - p.bank) * Math.min(1, 6 * dt); p.heading = wrap(p.heading - p.bank * WING.turn * dt);
  p.s += (-24 * Math.sin(p.dip) - WING.drag * p.s * p.s * (1 + 0.5 * Math.abs(p.bank))) * dt; p.s = clamp(p.s, 6, WING.most);
  const c = Math.cos(p.dip) * p.s; p.vx = Math.sin(p.heading) * c; p.vz = Math.cos(p.heading) * c; const lift = draft ? 13 : 0; p.vy += (Math.sin(p.dip) * p.s + lift - p.vy) * Math.min(1, 10 * dt);
  if (draft) p.s = Math.min(WING.most, p.s + 9 * dt);
  if (p.asked < RUN.early) { p.air = null; p.jumps = 1; jump(p, RUN.second, 2); p.tuckT = 0.42; }                                                                         // out of it with a flip, speed kept
}
function canopy(p, w, dt, draft) {
  p.bank += (w.sx - p.bank) * Math.min(1, 4 * dt); p.heading = wrap(p.heading - p.bank * CANOPY.turn * dt);
  const v = CANOPY.speed + 4.5 * Math.max(0, w.sy) - 5 * Math.max(0, -w.sy), sink = CANOPY.sink + 2.2 * Math.max(0, w.sy) - 0.6 * Math.max(0, -w.sy), k = Math.min(1, 2.2 * dt);
  p.vx += (Math.sin(p.heading) * v - p.vx) * k; p.vz += (Math.cos(p.heading) * v - p.vz) * k; p.vy += ((draft ? 8 : -sink) - p.vy) * Math.min(1, 3 * dt);
  if (p.asked < RUN.early) { p.air = null; p.jumps = 1; jump(p, RUN.second, 2); p.tuckT = 0.42; }
}
// To where it caught, held; let go and what speed you have is yours.
function hooked(p, w, dt) {
  const h = p.hook, dx = h.x - p.x, dy = h.y - p.y - 1, dz = h.z - p.z, d = Math.hypot(dx, dy, dz) || 1; h.t += dt;
  const loose = (up, k) => { p.hook = null; p.vy = Math.max(p.vy + up, up); p.jumps = 1; p.off = 1; say(p, 'loose', { arrived: k }); };
  if (p.asked < RUN.early) { loose(0, false); jump(p, RUN.second + Math.max(0, p.vy) * 0.4, 1); return; }
  if (!w.hook && h.t > 0.12) return loose(2.5, false);
  if (d < 2.3 || h.t > 3.2) return loose(8.5, true);
  p.vx += (dx / d * HOOK.pull + w.dx * w.m * 14) * dt; p.vy += (dy / d * HOOK.pull - 6) * dt; p.vz += (dz / d * HOOK.pull + w.dz * w.m * 14) * dt;
  const v = Math.hypot(p.vx, p.vy, p.vz); if (v > HOOK.most) { const k = HOOK.most / v; p.vx *= k; p.vy *= k; p.vz *= k; }
  const toward = (p.vx * dx + p.vy * dy + p.vz * dz) / d, k = Math.min(1, 3 * dt); p.vx += (dx / d * toward - p.vx) * k; p.vy += (dy / d * toward - p.vy) * k; p.vz += (dz / d * toward - p.vz) * k;    // the swing goes out of it
  p.heading = wrap(p.heading + clamp(wrap(Math.atan2(dx, dz) - p.heading), -12 * dt, 12 * dt)); if (p.grounded) { p.grounded = false; p.y += 0.05; p.vy = Math.max(p.vy, 3); }
}
// Push something round out of what it is in. Returns how hard it was stopped.
export function pushOut(p, body, y0, y1, climb = 0.5) {
  let hit = 0; for (let i = 0; i < 3; i++) { const b = blocked(p.x, p.z, y0, y1, body); if (!b) break; const [nx, nz, deep] = b, into = -(p.vx * nx + p.vz * nz); p.x += nx * (deep + 0.001); p.z += nz * (deep + 0.001); if (into > 0) { p.vx += nx * into; p.vz += nz * into; hit = Math.max(hit, into); } }
  return hit;
}
function wall(p, x0, z0, climb) {                                // the land itself: a cliff from in front, or the island's own side from outside it
  const h = terrain(p.x, p.z); if (h === NONE) return 0;
  if (p.y < -1) { if (!inside(p.x, p.y + 0.5, p.z) && !inside(p.x, p.y + 1.4, p.z)) return 0; const r = Math.hypot(p.x, p.z), nx = p.x / r, nz = p.z / r, into = -(p.vx * nx + p.vz * nz); p.x = x0 + nx * 0.02; p.z = z0 + nz * 0.02; if (into > 0) { p.vx += nx * into; p.vz += nz * into; } if (inside(p.x, p.y + 1.4, p.z) && p.vy > 0) p.vy = -1; return Math.max(0, into); }
  if (h - p.y <= climb) return 0;
  let [sx, sz] = slopeAt(p.x, p.z), l = Math.hypot(sx, sz); if (!onIsle(x0, z0) || l < 0.2) { sx = -p.x; sz = -p.z; l = Math.hypot(sx, sz); } const nx = -sx / l, nz = -sz / l, into = -(p.vx * nx + p.vz * nz);
  p.x = x0; p.z = z0; if (into > 0) { p.vx += nx * into; p.vz += nz * into; } return Math.max(0, into);
}
function go(p, dt) {
  const x0 = p.x, z0 = p.z, v0 = Math.hypot(p.vx, p.vy, p.vz), was = p.grounded; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
  let hit = pushOut(p, BODY, p.y + 0.45, p.y + TALL); const gone = Math.hypot(p.x - x0, p.z - z0); hit = Math.max(hit, wall(p, x0, z0, was ? 0.05 + 1.35 * gone : 0.35));
  if (p.vy > 0 && blocked(p.x, p.z, p.y + 1.5, p.y + TALL + 0.1, 0) && !blocked(p.x, p.z, p.y + 0.45, p.y + 1.2, 0)) p.vy = 0;
  if (p.air === 'wing' && hit > 11) { p.air = null; p.vy = 4; say(p, 'bonk', { hard: hit }); }
  const g = groundAt(p.x, p.z, p.y, was ? 0.5 : 0.35);
  if (was) { if (g < p.y - 0.35 - 1.3 * gone) { p.grounded = false; p.off = 0; p.jumps = 0; p.vy = 0; } else { p.y = g; p.vy = 0; } }
  else if (p.y <= g && p.vy <= 0.5) {
    const hard = -p.vy; p.y = g; p.grounded = true; p.jumps = 0; p.off = 0; p.tuckT = 0; p.jet = false; p.land = clamp(hard / 18, 0, 1); p.vy = 0; if (p.air || p.hook) say(p, 'touch', { from: p.air, fast: v0 }); p.air = null; p.hook = null; p.bank = 0; say(p, 'land', { hard });
  }
  if (p.grounded && (p.safeT += dt) > 0.5) { p.safeT = 0; const [sx, sz] = slopeAt(p.x, p.z); if (Math.hypot(sx, sz) < 0.7 && !inPond(p.x, p.z) && [0, 1.6, 3.1, 4.7].every(a => groundAt(p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2, p.y, 1.5) > p.y - 2)) p.safe = [p.x, p.y, p.z]; }
}

// ---- The skiff ---- the way you push is the way it goes; up and down on two buttons; steady on and it stretches out.
export const newSkiff = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0, heading: Math.PI, bank: 0, nose: 0, on: 0, bump: 0 });
export function stepSkiff(s, w, dt) {
  const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); s.bump = 0; for (let i = 0; i < n; i++) fly(s, w, dt / n); return s.bump;
}
function fly(s, w, dt) {
  s.on = w.m > 0.8 ? Math.min(1, s.on + dt / 1.6) : Math.max(0, s.on - dt * 2); const top = (SKIFF.speed + (SKIFF.fast - SKIFF.speed) * s.on * s.on) * w.m, k = 1 - Math.exp(-SKIFF.grip * dt);
  s.vx += (w.dx * top - s.vx) * k; s.vz += (w.dz * top - s.vz) * k; s.vy += (((w.up ? 1 : 0) - (w.down ? 1 : 0)) * SKIFF.up - s.vy) * (1 - Math.exp(-3.2 * dt));
  const v = Math.hypot(s.vx, s.vz); let turn = 0; const face = w.m > 0.1 ? Math.atan2(w.dx, w.dz) : w.face ?? s.heading; turn = clamp(wrap(face - s.heading) * 3.5, -2.6, 2.6); s.heading = wrap(s.heading + turn * dt);
  s.bank += (clamp(-turn * v / 60, -0.6, 0.6) - s.bank) * Math.min(1, 5 * dt); s.nose += (clamp(v * 0.008 - s.vy * 0.03, -0.4, 0.45) - s.nose) * Math.min(1, 4 * dt);
  const far = Math.hypot(s.x, s.z); if (far > 330) { s.vx -= s.x / far * 60 * dt; s.vz -= s.z / far * 60 * dt; } if (s.y > 125) s.vy -= 40 * dt; if (s.y < -70) s.vy += 40 * dt;
  const x0 = s.x, z0 = s.z; s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt;
  s.bump = Math.max(s.bump, pushOut(s, 1.5, s.y - 0.1, s.y + 1.6), wall(s, x0, z0, 1.2)); const g = groundAt(s.x, s.z, s.y, 1.4) + 0.75; if (s.y < g) { s.y += (g - s.y) * Math.min(1, 14 * dt); if (s.vy < 0) s.vy = 0; }
  if (s.vy > 0 && blocked(s.x, s.z, s.y + 1.4, s.y + 2, 0.5)) s.vy = -1;
}
// Where the hook would catch, looking along (dx, dy, dz) from the eye: something to pull on, or null.
export function hookSpot(ex, ey, ez, dx, dy, dz, p) {
  const near = Math.max(0, (p.x - ex) * dx + (p.y + 1.3 - ey) * dy + (p.z - ez) * dz) + 1.5, ox = ex + dx * near, oy = ey + dy * near, oz = ez + dz * near, d = cast(ox, oy, oz, dx, dy, dz, HOOK.reach, 0.8); if (d >= HOOK.reach) return null;
  return { x: ox + dx * d, y: oy + dy * d, z: oz + dz * d, d };
}
