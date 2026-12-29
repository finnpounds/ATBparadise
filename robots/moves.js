// How you move: on foot, by jetpack, wingsuit, canopy and hook, and in the skiff. No drawing. The horse has rules of its own (lib/horse.js, from ATB Paradise).
// Every number is a guess to be put right by feel.
import { groundAt, terrain, slopeAt, blocked, inside, cast, onIsle, inPond, POND, DRAFTS, NONE, START, clamp } from './isle.js';

export const RUN = { speed: 8.6, up: 60, air: 24, jump: 10.2, second: 9.6, rise: 21, fall: 29, late: 0.12, early: 0.14 };
export const JET = { push: 46, most: 8.5, secs: 1.3, back: 1.1, wait: 0.2 };                    // m/s² up, m/s at most, s of fuel, s to fill it on the ground, s jump is held before it lights
// The two wings fly by Best Day Ever's rules (its src/flight.js): speed and height are one store of energy. The stick on dives, back swoops up or slows, over banks, and the bank turns you.
// The canopy has its paraglider's numbers; the wingsuit's are guesses, twice as fast.
export const WING = { slow: 13, trim: 20, fast: 30, sink: 2.4, best: 17, k: 0.02, bank: 1.05, roll: 3.5, dive: 46, steep: 1.05, zoom: 1.05, pull: 4.5, quick: 4, grip: 0.5 };
export const CANOPY = { slow: 6.5, trim: 10.2, fast: 14, sink: 1.05, best: 9, k: 0.05, bank: 0.68, roll: 3, dive: 28, steep: 1.05, zoom: 1.05, pull: 3.2, quick: 4, grip: 0.5 };
export const HOOK = { reach: 62, pull: 95, most: 31 };
// Best Day Ever's helicopter, quicker off the mark for a smaller place: on goes along the nose, over turns, let go hovers; down and on dives, up and back swoops.
export const SKIFF = { fast: 32, back: 10, accel: 1.1, turn: 1.6, climb: 10, sink: 9, dive: 46, plunge: 22, swoop: 0.8 };
const BODY = 0.42, TALL = 1.6, STEP = 1 / 120, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export const newYou = () => ({ x: START.x, y: terrain(START.x, START.z), z: START.z, vx: 0, vy: 0, vz: 0, heading: Math.PI, grounded: true, jumps: 0, off: 0, asked: 9, held: 0, fuel: 1, jet: false, air: null, s: 0, dip: 0, lift: 0, bank: 0, hook: null, stride: 0, tuck: 0, tuckT: 0, along: [0, 1], safe: [START.x, terrain(START.x, START.z), START.z], safeT: 0, land: 0, events: [] });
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
  if (p.air === 'wing') { p.air = 'canopy'; p.s = clamp(p.s * 0.6, CANOPY.best, 18); p.dip = clamp(p.dip, -0.4, 0.3); say(p, 'canopy'); }
  else if (p.air === 'canopy') { p.air = null; say(p, 'fold'); }
  else { p.air = 'wing'; const v = Math.hypot(p.vx, p.vy, p.vz), h = Math.hypot(p.vx, p.vz); p.s = clamp(v, 15, WING.dive); p.lift = 0; p.bank = 0; if (h > 3) p.heading = Math.atan2(p.vx, p.vz); p.dip = clamp(Math.atan2(p.vy, Math.max(h, 8)), -0.9, 0.5); p.jet = false; say(p, 'wing'); }
}
function one(p, w, dt) {
  if (!p.grounded) p.off += dt; const draft = inDraft(p.x, p.y, p.z);
  if (p.hook) hooked(p, w, dt); else if (p.air) sail(p, w, dt, p.air === 'wing' ? WING : CANOPY, draft ? (p.air === 'wing' ? 13 : 9) : 0); else legs(p, w, dt, draft);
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
  else if (!p.grounded) { if (!w.jump && !p.sprung && p.jumps === 1 && p.vy > RUN.jump * 0.45) p.vy -= 40 * dt; p.vy -= (p.vy > 0 ? RUN.rise : RUN.fall) * dt; if (draft) p.vy += (6 - p.vy) * 3 * dt; p.vy = Math.max(p.vy, -45); }
  if (p.grounded) { p.fuel = Math.min(1, p.fuel + dt / JET.back); const [sx, sz] = steep(p); p.vx -= sx * 45 * dt; p.vz -= sz * 45 * dt; }
}
// The way uphill where it is too steep to stand, or nothing.
export function steep(p) { if (!p.grounded || p.y - terrain(p.x, p.z) > 0.1) return [0, 0]; const [x, z] = slopeAt(p.x, p.z), s = Math.hypot(x, z); return s > 1.25 ? [x / s, z / s] : [0, 0]; }
function jump(p, up, n) { p.vy = up; p.grounded = false; p.jumps = n; p.asked = 9; p.off = 1; p.held = 0; say(p, n === 1 ? 'jump' : 'double'); }
// Best Day Ever's glide, on the wings or under the canopy. The stick asks for a speed, and the path bends down to gain it or up to spend it.
const sinkAt = (v, G) => v <= G.fast ? G.sink + G.k * (v - G.best) ** 2 : v * ((G.sink + G.k * (G.fast - G.best) ** 2) / G.fast + 0.4 * ((v - G.fast) / (G.dive - G.fast)) ** 4), c01 = x => clamp(x, 0, 1);
function sail(p, w, dt, G, lift) {
  const q = clamp(w.sy, -1, 1); p.bank += (clamp(w.sx, -1, 1) * G.bank - p.bank) * Math.min(1, dt * G.roll);
  const swooping = c01((Math.abs(p.dip) - 0.25) / 0.3) * c01((p.s - G.trim) / (G.fast - G.trim)), drag = sinkAt(p.s, G) / Math.max(0.5, Math.cos(p.bank)) ** 1.5 / p.s * (1 - 0.75 * swooping);
  const want = q < 0 ? G.trim + (G.trim - G.slow) * q : q < 0.5 ? G.trim + (G.fast - G.trim) * q * 2 : G.fast + (G.dive - G.fast) * (q * 2 - 1);
  const aim = Math.asin(clamp(-drag - (0.4 - 0.35 * Math.min(0, q) + G.grip * Math.abs(q)) * (want - p.s) / 9.81, -0.95, 0.95)), was = p.dip, most = G.pull * 9.81 / p.s * dt;
  p.dip += clamp((clamp(aim, -G.steep, G.zoom) - p.dip) * Math.min(1, dt * (3 + G.quick * Math.abs(q))), -most * 0.7, most); p.s = Math.max(G.slow * 0.8, p.s - 9.81 * (Math.sin(p.dip) + drag) * dt);
  p.heading = wrap(p.heading - (9.81 * clamp(Math.tan(p.bank), -2, 2) / p.s + Math.max(0, p.dip - was) / dt * Math.sin(p.bank)) * dt);
  p.lift += (lift - p.lift) * Math.min(1, 2 * dt); const c = Math.cos(p.dip) * p.s; p.vx = Math.sin(p.heading) * c; p.vz = Math.cos(p.heading) * c; p.vy = Math.sin(p.dip) * p.s + p.lift;
  if (p.asked < RUN.early) { p.air = null; p.jumps = 1; jump(p, RUN.second, 2); p.tuckT = 0.42; }                                                                         // out of it with a flip, speed kept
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

// ---- The skiff ---- flown as the helicopter in Best Day Ever is; up and down on two buttons.
export const newSkiff = (x, y, z) => ({ x, y, z, v: 0, vx: 0, vy: 0, vz: 0, heading: Math.PI, yawRate: 0, bank: 0, nose: 0, bump: 0 });
export function stepSkiff(s, w, dt) {
  const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); s.bump = 0; for (let i = 0; i < n; i++) fly(s, w, dt / n); return s.bump;
}
function fly(s, w, dt) {
  const H = SKIFF, p = clamp(w.sy, -1, 1), r = clamp(w.sx, -1, 1), up = (w.up ? 1 : 0) - (w.down ? 1 : 0), agl = s.y - Math.max(-60, groundAt(s.x, s.z, s.y, 1));
  const plunge = Math.max(0, p) * Math.max(0, -up) * c01(s.v / 18) * c01((agl - 5) / 22), swoop = Math.max(0, -p) * Math.max(0, up) * c01((s.v - 6) / 10);
  if (swoop > 0) s.v -= 9.81 * 1.25 * Math.sin(H.swoop) * swoop * dt; else s.v += ((p >= 0 ? H.fast + (H.dive - H.fast) * plunge : H.back) * p - s.v) * Math.min(1, dt * H.accel);
  s.yawRate += (r * H.turn - s.yawRate) * Math.min(1, dt * 4); s.heading = wrap(s.heading - s.yawRate * dt);
  s.vy += ((up > 0 ? H.climb * up : H.sink * up) * (1 - swoop) - (H.plunge - H.sink) * plunge + s.v * Math.sin(H.swoop) * swoop - s.vy) * Math.min(1, dt * 3);
  const along = s.v * (1 - (1 - Math.cos(H.swoop)) * swoop); s.vx = Math.sin(s.heading) * along; s.vz = Math.cos(s.heading) * along;
  s.nose += (0.2 * clamp(s.v / H.fast, -1, 1) + 0.4 * plunge - 0.7 * swoop - s.nose) * Math.min(1, 3 * dt); s.bank += (clamp(s.yawRate * (0.12 + s.v * 0.014), -0.6, 0.6) - s.bank) * Math.min(1, 4 * dt);
  const far = Math.hypot(s.x, s.z); if (far > 330) { s.vx -= s.x / far * 60 * dt; s.vz -= s.z / far * 60 * dt; } if (s.y > 125) s.vy -= 40 * dt; if (s.y < -70) s.vy += 40 * dt;
  const x0 = s.x, z0 = s.z; s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt;
  const hit = Math.max(pushOut(s, 1.5, s.y - 0.1, s.y + 1.6), wall(s, x0, z0, 1.2)); s.bump = Math.max(s.bump, hit); if (hit > 0) s.v = s.vx * Math.sin(s.heading) + s.vz * Math.cos(s.heading); const g = groundAt(s.x, s.z, s.y, 1.4) + 0.75; if (s.y < g) { s.y += (g - s.y) * Math.min(1, 14 * dt); if (s.vy < 0) s.vy = 0; }
  if (s.vy > 0 && blocked(s.x, s.z, s.y + 1.4, s.y + 2, 0.5)) s.vy = -1;
}
// Where the hook would catch, looking along (dx, dy, dz) from the eye: something to pull on, or null.
export function hookSpot(ex, ey, ez, dx, dy, dz, p) {
  const near = Math.max(0, (p.x - ex) * dx + (p.y + 1.3 - ey) * dy + (p.z - ez) * dz) + 1.5, ox = ex + dx * near, oy = ey + dy * near, oz = ez + dz * near, d = cast(ox, oy, oz, dx, dy, dz, HOOK.reach, 0.8); if (d >= HOOK.reach) return null;
  return { x: ox + dx * d, y: oy + dy * d, z: oz + dz * d, d };
}
