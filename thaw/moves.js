// How you move: on foot, dashing, by jetpack, wingsuit, canopy and hook, in the skiff and on the Manta. No drawing. The horse has rules of its own (robots/lib/horse.js).
// Every number is a guess to be put right by feel.
import { CRAFT, aloft, createPlane, poseOf, stepPlane as fly } from '../robots/lib/plane.js';
import { ICE, groundAt, floorAt, terrain, slopeAt, blocked, inside, cast, inWater, on, DRAFTS, START, clamp, wrap, onIce, dropAt, weight } from './planet.js';
import { railNear, railAt } from './ways.js';
import { SLIDE, SWIM, REED, reedNear, sag } from './lands.js';

export const RUN = { speed: 8.8, sprint: 12.5, up: 62, air: 26, jump: 10.4, second: 9.8, rise: 21, fall: 29, late: 0.12, early: 0.14, swim: 6 };
// secs: of fuel; then how long to fill it: standing, and in the air. rest: s after the last puff before it starts to fill.
export const JET = { push: 48, most: 9, secs: 1.4, ground: 0.6, air: 1.7, rest: 0.25, wait: 0.18 };
export const DASH = { speed: 27, secs: 0.17, cost: 0.28, rest: 0.42 };
// The two wings fly by Best Day Ever's rules (its src/flight.js): speed and height are one store of energy. The stick on dives, back swoops up or slows, over banks, and the bank turns you.
export const WING = { slow: 13, trim: 21, fast: 32, sink: 2.3, best: 17, k: 0.02, bank: 1.05, roll: 4, dive: 48, steep: 1.05, zoom: 1.05, pull: 4.8, quick: 4, grip: 0.5 };
export const CANOPY = { slow: 6.5, trim: 10.2, fast: 14, sink: 1.0, best: 9, k: 0.05, bank: 0.68, roll: 3, dive: 28, steep: 1.05, zoom: 1.05, pull: 3.2, quick: 4, grip: 0.5 };
// The rails: pull is what brings you up to speed, either way along them; down a slope you gain more.
export const GRIND = { slow: 13, cruise: 21, most: 50, pull: 16, hill: 17, hop: 10.4, side: 8, boost: 15 };
// fling: what you are thrown forward with as it lets go, and the least you leave with; up: and upward.
export const HOOK = { reach: 78, pull: 125, most: 37, fling: 8, least: 27, up: 6.5 };
// Best Day Ever's helicopter, quicker off the mark: on goes along the nose, over turns, let go hovers; down and on dives, up and back swoops.
export const SKIFF = { fast: 34, back: 12, accel: 1.4, turn: 1.8, climb: 12, sink: 11, dive: 50, plunge: 24, swoop: 0.8 };
// The Manta flies by Best Day Ever's own plane rules (robots/lib/plane.js, its src/plane.js unchanged): only this line of numbers is ours. What each means is said over CRAFT there.
CRAFT.manta = { name: 'The Manta', slow: 13, cruise: 36, fast: 62, dive: 84, hold: 13, push: 0.85, bank: 1.2, tight: 1.8, nose: 1.0, roll: 4.4, pitch: 3.1, yaw: 2.8, barrel: 0.9, grip: 3.0, vector: 1, quick: 7, hover: { top: 17, climb: 11, sink: 8, turn: 1.6, pull: 12, slide: 9 }, tilt: 0.7, water: true };
const MANTA = { fast: CRAFT.manta.fast, dive: CRAFT.manta.dive, top: 195, sits: 0.55 };
const BODY = 0.42, TALL = 1.6, STEP = 1 / 120, c01 = x => clamp(x, 0, 1);
export const strideOf = v => 1 + 0.25 * v;                         // m: two steps, longer the faster you go
export const kit = { tank: 1, reach: 1, fling: 1, plane: 1, swift: 1 };   // what the shops have made better

export const newYou = () => ({ x: START.x, y: terrain(START.x, START.z), z: START.z, vx: 0, vy: 0, vz: 0, heading: START.yaw, grounded: true, jumps: 0, off: 0, asked: 9, held: 0, fuel: 1, dry: 9, jet: false, air: null, s: 0, dip: 0, lift: 0, bank: 0, hook: null, stride: 0, tuckT: 0, along: [0, 1], dash: 0, dashT: 0, dx: 0, dz: 1, sprint: false, swim: false, rail: null, railT: 9, lob: null, safe: [START.x, terrain(START.x, START.z), START.z], safeT: 0, land: 0, events: [] });
const say = (p, kind, more) => p.events.push({ kind, ...more });
export const inDraft = (x, y, z) => DRAFTS.find(d => y > d.y - 1 && y < d.top && Math.hypot(x - d.x, z - d.z) < d.r);

// w: { dx, dz, m: the way to go over the ground and how hard; sx, sy: the stick itself (sy: on); jump, jumpNew, glideNew, dashNew, hook; face: the way to face while shooting, or null; look: [yaw, pitch] to fly toward, or null; ahead: [x, y, z] the way the view looks }
export function stepYou(p, w, dt) {
  p.asked = w.jumpNew ? 0 : p.asked + dt; if (w.jumpNew && p.jumps >= 2 && !p.grounded) p.relit = true; if (w.glideNew) glide(p); if (w.dashNew) dash(p, w);
  p.railT += dt; p.reedT = (p.reedT ?? 9) + dt; if (!p.rail && !p.reed) { catchRail(p, w); if (!p.rail) catchReed(p); } if (p.rail && w.dashNew && p.fuel > DASH.cost) { p.fuel -= DASH.cost; p.dry = 0; p.rail.v = Math.min(GRIND.most, p.rail.v + GRIND.boost); say(p, 'dash'); }
  const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); for (let i = 0; i < n; i++) one(p, w, dt / n);
  p.tuckT = Math.max(0, p.tuckT - dt); p.land *= Math.exp(-8 * dt);
}
function dash(p, w) {
  if (p.rail || p.reed || p.drop) return; if (p.lob) p.lob = null; if (p.dashT > 0 || p.air || p.hook || p.fuel < DASH.cost) return; p.fuel -= DASH.cost; p.dry = 0; p.dash = DASH.secs; p.dashT = DASH.rest; p.sprint = true;
  if (w.m > 0.1) { p.dx = w.dx; p.dz = w.dz; } else { p.dx = Math.sin(p.heading); p.dz = Math.cos(p.heading); } p.keep = Math.max(RUN.sprint, Math.hypot(p.vx, p.vz)); if (!p.grounded) p.vy = Math.max(p.vy, 1.5); say(p, 'dash');
}
// The one glide button: out of a fall the wings, out of the wings the canopy, out of that a fall.
function glide(p) {
  if (p.grounded || p.swim) return; p.hook = p.lob = p.drop = null; p.dash = 0; if (p.rail) leaveRail(p, 7); if (p.reed) { letGo(p); p.vy = 8; }
  if (p.air === 'wing') { p.air = 'canopy'; p.s = clamp(p.s * 0.6, CANOPY.best, 18); p.dip = clamp(p.dip, -0.4, 0.3); say(p, 'canopy'); }
  else if (p.air === 'canopy') { p.air = null; say(p, 'fold'); }
  else { p.air = 'wing'; const v = Math.hypot(p.vx, p.vy, p.vz), h = Math.hypot(p.vx, p.vz); p.s = clamp(v, 16, WING.dive); p.lift = 0; p.bank = 0; if (h > 3) p.heading = Math.atan2(p.vx, p.vz); p.dip = clamp(Math.atan2(p.vy, Math.max(h, 8)), -0.9, 0.5); p.jet = false; say(p, 'wing'); }
}
function one(p, w, dt) {
  if (!p.grounded) p.off += dt; const draft = inDraft(p.x, p.y, p.z); p.dashT = Math.max(0, p.dashT - dt);
  p.dry += dt; if (!p.jet && p.dry > JET.rest) p.fuel = Math.min(1, p.fuel + dt / (p.grounded || p.swim ? JET.ground : JET.air));                                             // it fills in the air too: on the wings, under the canopy, falling
  if (p.hook) { p.rail = p.lob = p.drop = null; if (p.reed) letGo(p); } if (p.rail) return grind(p, w, dt); if (p.lob) return lobbed(p, w, dt); if (p.reed) return perch(p, w, dt); if (inDrop(p, w, dt)) return go(p, dt);
  if (p.dash > 0) dashing(p, dt); else if (p.hook) hooked(p, w, dt); else if (p.air) sail(p, w, dt, p.air === 'wing' ? WING : CANOPY, draft ? (p.air === 'wing' ? 14 : 10) : 0); else if (p.swim) swim(p, w, dt); else legs(p, w, dt, draft);
  go(p, dt);
}
// ---- The rails ---- come down on one, or walk into the end of one, and you slide. Jump leaves it, with the stick for which side; the far end throws you on.
function catchRail(p, w) {
  if (p.railT < 0.35 || p.swim || p.air || p.hook || p.lob || p.vy > 7) return; const q = railNear(p.x, p.y, p.z, p.grounded ? 1.3 : 1.7); if (!q) return; const r = q.r, end = Math.min(q.s, r.len - q.s);
  if (p.grounded ? end > 5 || w.m < 0.3 : end < 0.5 && p.y > q.y) return; const [, , , tx, ty, tz] = railAt(r, q.s), v = p.vx * tx + p.vz * tz, dir = p.grounded ? (q.s < r.len / 2 ? 1 : -1) : Math.abs(v) > 2.5 ? Math.sign(v) : Math.sign(w.ahead[0] * tx + w.ahead[2] * tz) || 1; if (p.grounded && v * dir < 0.5) return;
  p.rail = { r, s: q.s, dir, v: clamp(Math.hypot(p.vx, p.vz), GRIND.slow, GRIND.most), t: 0 }; Object.assign(p, { grounded: false, jumps: 0, jet: false, dash: 0, rides: null, sprint: false }); say(p, 'rail');
}
function leaveRail(p, up) { p.rail = null; p.railT = 0; p.grounded = false; p.jumps = 1; p.off = 1; p.vy = Math.max(p.vy, 0) * 0.6 + up; p.asked = 9; p.held = 0; }
function grind(p, w, dt) {
  const g = p.rail, [, , , tx, ty, tz] = railAt(g.r, g.s), flat = Math.hypot(tx, tz) || 1, on = w.m * (w.dx * tx + w.dz * tz) / flat * g.dir; g.t += dt; g.v += (-ty * g.dir * GRIND.hill + on * 8 + (g.v < GRIND.cruise ? GRIND.pull : 0) - Math.max(0, g.v - 32) * 0.55) * dt; g.v = clamp(g.v, GRIND.slow, GRIND.most); g.s += g.v * kit.swift * g.dir * dt;
  const over = g.s <= 0 || g.s >= g.r.len; g.s = clamp(g.s, 0, g.r.len); const [x, y, z, ux, uy, uz] = railAt(g.r, g.s), k = Math.min(1, 16 * dt), was = Math.atan2(p.vx, p.vz); p.x += (x - p.x) * k; p.z += (z - p.z) * k; p.y += (y + 0.12 - p.y) * k; if (g.t > 0.25) { p.x = x; p.y = y + 0.12; p.z = z; } p.vx = ux * g.dir * g.v; p.vy = uy * g.dir * g.v; p.vz = uz * g.dir * g.v;
  g.a = Math.atan2(p.vx, p.vz); p.bank += (clamp(wrap(g.a - was) / dt * 0.35, -0.6, 0.6) - p.bank) * Math.min(1, 5 * dt); p.dip = Math.asin(clamp(uy * g.dir, -1, 1)); p.heading = wrap(p.heading + clamp(wrap((w.face ?? g.a) - p.heading), -14 * dt, 14 * dt)); p.stride += g.v / 30 * dt;
  if (p.asked < RUN.early) { const s = w.m * (w.dx * uz - w.dz * ux) / (Math.hypot(ux, uz) || 1); leaveRail(p, GRIND.hop); p.vx += uz * s * GRIND.side; p.vz -= ux * s * GRIND.side; say(p, 'jump'); } else if (over) { leaveRail(p, 6.5); say(p, 'loose', { there: true }); }
}
// Thrown by one of the big flowers: along its curve to where it was going, unless you do something else on the way.
export function throwTo(p, f) { Object.assign(p, { lob: { f, t: 0 }, grounded: false, rail: null, hook: null, air: null, jet: false, dash: 0, rides: null, jumps: 1, off: 1, tuckT: 0.42, asked: 9 }); }
export function lobAt(f, u) { return [f.x + (f.to[0] - f.x) * u, f.y + 1 + (f.to[1] - f.y - 1) * u + 4 * f.up * u * (1 - u), f.z + (f.to[2] - f.z) * u]; }
function lobbed(p, w, dt) {
  const l = p.lob, [x0, y0, z0] = lobAt(l.f, l.t); l.t = Math.min(1, l.t + dt / l.f.secs); const [x, y, z] = lobAt(l.f, l.t); p.vx = (x - x0) / dt; p.vy = (y - y0) / dt; p.vz = (z - z0) / dt; p.x = x; p.y = y; p.z = z; p.heading = Math.atan2(p.vx, p.vz);
  if (p.asked < RUN.early || l.t >= 1) { p.lob = null; const v = Math.hypot(p.vx, p.vz), k = l.t >= 1 ? Math.min(1, 7 / v) : Math.min(1, 40 / v); p.vx *= k; p.vz *= k; p.vy = clamp(p.vy, -14, 20); if (l.t < 1) { jump(p, Math.max(RUN.second, p.vy), 2); } }
}
// ---- The Drops ---- in a ball of water you swim the way you look, stick and all; jump and it spits you out, faster than you came.
function inDrop(p, w, dt) {
  const d = p.hook ? null : dropAt(p.x, p.y + 0.8, p.z), was = p.drop; p.spat = Math.max(0, (p.spat ?? 0) - dt); if (!d) { if (was) { p.drop = null; const k = SWIM.out; p.vx *= k; p.vz *= k; p.vy = p.vy * k + 3; Object.assign(p, { jumps: 1, off: 1, fuel: 1, asked: 9, grounded: false }); say(p, 'undrop'); } return false; } if (p.spat) return false;
  if (!was) { Object.assign(p, { drop: d, air: null, jet: false, dash: 0, lob: null, rides: null, bank: 0, tuckT: 0 }); say(p, 'drop', { hard: Math.hypot(p.vx, p.vy, p.vz) }); } p.drop = d; p.grounded = false; p.fuel = 1;
  const a = w.ahead, fl = Math.hypot(a[0], a[2]), on = w.m ? (w.dx * a[0] + w.dz * a[2]) / (fl || 1) : 0, v = SWIM.speed * w.m, k = 1 - Math.exp(-(w.m ? 3.4 : 2) * dt), side = on < 0 ? 1 : Math.sqrt(1 - on * on * (1 - fl * fl)); p.vx += (w.dx * v * side - p.vx) * k; p.vz += (w.dz * v * side - p.vz) * k; p.vy += (a[1] * on * v - p.vy) * k;
  const s = Math.hypot(p.vx, p.vz); p.dip = Math.atan2(p.vy, Math.max(s, 2)); if (s > 1) p.heading = wrap(p.heading + clamp(wrap(Math.atan2(p.vx, p.vz) - p.heading), -8 * dt, 8 * dt)); p.stride += Math.hypot(s, p.vy) / 5 * dt;
  if (p.asked < RUN.early) { const q = SWIM.burst; p.vx = a[0] * q; p.vz = a[2] * q; p.vy = a[1] * q + 6; p.spat = 0.45; p.asked = 9; p.tuckT = 0.42; } return true;
}
// ---- The reeds ---- come down on the top of one and it holds you. Hold jump and it bends back from where you look; let go and it straightens.
function catchReed(p) { if (p.reedT < 0.6 || p.grounded || p.air || p.hook || p.lob || p.swim || p.vy > 5) return; const s = reedNear(p.x, p.y, p.z); if (s) holdOn(p, s); }
function holdOn(p, s) { s.held = true; s.vx = p.vx * 0.5; s.vz = p.vz * 0.5; Object.assign(p, { reed: { s, pull: 0, armed: false }, hook: null, air: null, jet: false, dash: 0, jumps: 0, fuel: 1, vx: 0, vy: 0, vz: 0, rides: null, sprint: false, asked: 9 }); say(p, 'reed'); }
function letGo(p) { const s = p.reed.s; s.held = false; s.vx = s.vz = 0; p.reed = null; p.reedT = 0; p.jumps = 1; p.off = 1; p.asked = 9; p.held = 0; }
function perch(p, w, dt) {
  const q = p.reed, s = q.s, a = w.ahead, fl = Math.hypot(a[0], a[2]) || 1, gx = a[0] / fl, gz = a[2] / fl; if (w.jumpNew) q.armed = true; if (q.armed && w.jump) q.pull = Math.min(1, q.pull + dt / REED.secs);
  if (q.armed && !w.jump) { const v = REED.soft + (REED.hard - REED.soft) * q.pull, up = clamp(Math.asin(clamp(a[1], -1, 1)) + 0.5, 0.3, 1.35), k = Math.cos(up) * v; letGo(p); p.vx = gx * k; p.vz = gz * k; p.vy = Math.sin(up) * v; p.sprung = true; p.tuckT = 0.42; say(p, 'twang', { k: q.pull }); return; }
  const far = s.h * REED.bend * q.pull, tx = -gx * far + w.dx * w.m * 1.6, tz = -gz * far + w.dz * w.m * 1.6; for (const [b, v, t] of [['bx', 'vx', tx], ['bz', 'vz', tz]]) { s[v] += ((t - s[b]) * 90 - s[v] * 9) * dt; s[b] += s[v] * dt; }
  p.x = s.x + s.bx; p.z = s.z + s.bz; p.y = s.top - sag(s); p.grounded = false; p.vx = p.vy = p.vz = 0; p.heading = wrap(p.heading + clamp(wrap((w.face ?? Math.atan2(gx, gz)) - p.heading), -9 * dt, 9 * dt));
}
// ---- The Long Drop ---- on the ice your feet do nothing: the hill pulls, the stick leans you across it.
function slide(p, w, dt) {
  const [sx, sz] = slopeAt(p.x, p.z), v = Math.hypot(p.vx, p.vz), ux = v > 1 ? p.vx / v : w.dx, uz = v > 1 ? p.vz / v : w.dz, on = w.m * (w.dx * ux + w.dz * uz), side = w.m * (w.dz * ux - w.dx * uz), push = v < SLIDE.cruise || on < 0 ? SLIDE.push * on : 0, turn = SLIDE.carve * side; if (!p.slide) { p.slide = true; say(p, 'ice'); }
  p.vx += (-sx * SLIDE.hill + ux * push - uz * turn - p.vx * SLIDE.drag) * dt; p.vz += (-sz * SLIDE.hill + uz * push + ux * turn - p.vz * SLIDE.drag) * dt; const n = Math.hypot(p.vx, p.vz); if (n > SLIDE.most) { p.vx *= SLIDE.most / n; p.vz *= SLIDE.most / n; }
  // The sides hold you in, more the further up them you are.
  { const at = p.iceAt = onIce(p.x, p.z), a = ICE.pts[Math.floor(at)], b = ICE.pts[Math.ceil(at)], f = at % 1, cx = a[0] + (b[0] - a[0]) * f - p.x, cz = a[2] + (b[2] - a[2]) * f - p.z, d = Math.hypot(cx, cz), k = Math.max(0, d - 3.5) * 17 * dt / (d || 1); p.vx += cx * k; p.vz += cz * k; const out = -(p.vx * cx + p.vz * cz) / (d || 1); if (d > 6.5 && out > 0) { const q = Math.min(1, 9 * (d - 6.5) * dt) * out / d, v0 = Math.hypot(p.vx, p.vz); p.vx += cx * q; p.vz += cz * q; const s = v0 / (Math.hypot(p.vx, p.vz) || 1); p.vx *= s; p.vz *= s; } }
  p.bank += (clamp(-side * 0.5, -0.5, 0.5) - p.bank) * Math.min(1, 6 * dt); if (n > 0.8) p.heading = wrap(p.heading + clamp(wrap((w.face ?? Math.atan2(p.vx, p.vz)) - p.heading), -10 * dt, 10 * dt)); p.sprint = false;
}
function dashing(p, dt) { p.dash -= dt; p.vx = p.dx * DASH.speed; p.vz = p.dz * DASH.speed; if (!p.grounded) p.vy *= Math.exp(-6 * dt); if (p.dash <= 0) { p.vx = p.dx * p.keep; p.vz = p.dz * p.keep; } }
function legs(p, w, dt, draft) {
  const ice = p.grounded && onIce(p.x, p.z) != null, G = weight(p.x, p.y, p.z); if (!ice) { if (p.slide && p.grounded) p.slide = false; } if (w.m < 0.3) p.sprint = false; const top = (p.sprint ? RUN.sprint : RUN.speed) * kit.swift * w.m, tx = w.dx * top, tz = w.dz * top, ax = tx - p.vx, az = tz - p.vz, l = Math.hypot(ax, az), fast = Math.hypot(p.vx, p.vz) > RUN.sprint * 1.05 * kit.swift;
  let most = (p.grounded ? RUN.up : w.m ? RUN.air : 5) * dt; if (!p.grounded && fast && tx * p.vx + tz * p.vz > 0) most *= 0.16;               // speed brought into the air is kept
  if (ice) slide(p, w, dt); else if (l > 1e-6) { const k = Math.min(1, most / l); p.vx += ax * k; p.vz += az * k; }
  if (ice) ; else if (w.face != null) p.heading = wrap(p.heading + clamp(wrap(w.face - p.heading), -16 * dt, 16 * dt)); else if (w.m > 0.05) p.heading = wrap(p.heading + clamp(wrap(Math.atan2(w.dx, w.dz) - p.heading), -12 * dt, 12 * dt));
  const v = Math.hypot(p.vx, p.vz); if (p.grounded && !ice) { p.stride += v / strideOf(v) * dt; if (v > 0.5) { const a = Math.atan2(p.vx, p.vz) - p.heading; p.along = [Math.sin(a), Math.cos(a)]; } }
  if (p.asked < RUN.early && (p.grounded || p.off < RUN.late && !p.jumps)) { const [sx, sz] = ice ? [0, 0] : steep(p), up = ice ? Math.max(0, p.climb ?? 0) : 0; jump(p, RUN.jump + up, 1); if (sx || sz) { p.vx = -sx * 8; p.vz = -sz * 8; } }                              // off a cliff face it kicks away from it
  else if (p.asked < RUN.early && !p.grounded && p.jumps < 2) { jump(p, RUN.second, 2); p.tuckT = 0.42; const s = Math.max(v, w.m * RUN.speed); if (w.m > 0.2) { p.vx = w.dx * s; p.vz = w.dz * s; } }
  p.held = w.jump ? p.held + dt : 0; if (!w.jump) p.relit = false;
  const was = p.jet; p.jet = !p.grounded && w.jump && p.jumps >= 2 && p.fuel > (was ? 0 : 0.06) && (p.held > JET.wait || was || p.relit); if (p.jet && !was) say(p, 'jet');
  if (p.jet) { p.fuel = Math.max(0, p.fuel - dt / (JET.secs * kit.tank)); p.dry = 0; p.vy = Math.min(Math.max(p.vy, JET.most), p.vy + (JET.push - RUN.rise * G) * dt); if (!p.fuel) say(p, 'empty'); }
  else if (!p.grounded) { if (!w.jump && !p.sprung && p.jumps === 1 && p.vy > RUN.jump * 0.45) p.vy -= 40 * G * dt; p.vy -= (p.vy > 0 ? RUN.rise : RUN.fall) * G * dt; if (draft) p.vy += (6 - p.vy) * 3 * dt; p.vy = Math.max(p.vy, -48 * (0.25 + 0.75 * G)); }
  if (p.grounded && !ice) { const [sx, sz] = steep(p); p.vx -= sx * 45 * dt; p.vz -= sz * 45 * dt; }
}
function swim(p, w, dt) {                                        // at the top of the water; jump gets you clean out of it, with both jumps left
  const v = RUN.swim * w.m, k = 1 - Math.exp(-4 * dt); p.vx += (w.dx * v - p.vx) * k; p.vz += (w.dz * v - p.vz) * k; p.vy += ((-0.95 - p.y) * 30 - p.vy * 7) * dt; if (w.m > 0.05) p.heading = wrap(p.heading + clamp(wrap(Math.atan2(w.dx, w.dz) - p.heading), -6 * dt, 6 * dt)); p.stride += Math.hypot(p.vx, p.vz) / 3 * dt;
  if (p.asked < RUN.early) { p.swim = false; p.y = Math.max(p.y, -0.5); jump(p, RUN.jump * 1.1, 1); }
}
// The way uphill where it is too steep to stand, or nothing.
export function steep(p) { if (!p.grounded || p.y - terrain(p.x, p.z) > 0.1) return [0, 0]; const [x, z] = slopeAt(p.x, p.z), s = Math.hypot(x, z); return s > 1.25 ? [x / s, z / s] : [0, 0]; }
function jump(p, up, n) { p.vy = up; p.grounded = false; p.jumps = n; p.asked = 9; p.off = 1; p.held = 0; say(p, n === 1 ? 'jump' : 'double'); }
// Best Day Ever's glide, on the wings or under the canopy. The stick asks for a speed, and the path bends down to gain it or up to spend it. Stick alone and the view moved: it goes where you look.
const sinkAt = (v, G) => v <= G.fast ? G.sink + G.k * (v - G.best) ** 2 : v * ((G.sink + G.k * (G.fast - G.best) ** 2) / G.fast + 0.4 * ((v - G.fast) / (G.dive - G.fast)) ** 4);
function sail(p, w, dt, G, lift) {
  let q = clamp(w.sy, -1, 1), sx = clamp(w.sx, -1, 1); if (w.look) { sx = clamp(-wrap(w.look[0] - p.heading) * 1.7, -1, 1); q = clamp((p.dip - w.look[1] - 0.12) * 1.8, -1, 1); }
  p.bank += (sx * G.bank - p.bank) * Math.min(1, dt * G.roll);
  const swooping = c01((Math.abs(p.dip) - 0.25) / 0.3) * c01((p.s - G.trim) / (G.fast - G.trim)), drag = sinkAt(p.s, G) / Math.max(0.5, Math.cos(p.bank)) ** 1.5 / p.s * (1 - 0.75 * swooping);
  const want = q < 0 ? G.trim + (G.trim - G.slow) * q : q < 0.5 ? G.trim + (G.fast - G.trim) * q * 2 : G.fast + (G.dive - G.fast) * (q * 2 - 1);
  const aim = Math.asin(clamp(-drag - (0.4 - 0.35 * Math.min(0, q) + G.grip * Math.abs(q)) * (want - p.s) / 9.81, -0.95, 0.95)), was = p.dip, most = G.pull * 9.81 / p.s * dt;
  p.dip += clamp((clamp(aim, -G.steep, G.zoom) - p.dip) * Math.min(1, dt * (3 + G.quick * Math.abs(q))), -most * 0.7, most); p.s = Math.max(G.slow * 0.8, p.s - 9.81 * (Math.sin(p.dip) + drag) * dt);
  p.heading = wrap(p.heading - (9.81 * clamp(Math.tan(p.bank), -2, 2) / p.s + Math.max(0, p.dip - was) / dt * Math.sin(p.bank)) * dt);
  if (w.wind) { const [a, , c] = w.wind.t, k = Math.min(1, 1.6 * dt); p.s += Math.max(0, 58 - p.s) * 1.1 * dt; if (Math.abs(sx) < 0.5) p.heading = wrap(p.heading + wrap(Math.atan2(a, c) - p.heading) * k * 2); p.dip += (Math.asin(w.wind.t[1]) - p.dip) * k * 2; p.x += w.wind.off[0] * k; p.y += w.wind.off[1] * k; p.z += w.wind.off[2] * k; }
  p.lift += (lift - p.lift) * Math.min(1, 2 * dt); const c = Math.cos(p.dip) * p.s; p.vx = Math.sin(p.heading) * c; p.vz = Math.cos(p.heading) * c; p.vy = Math.sin(p.dip) * p.s + p.lift;
  if (p.asked < RUN.early) { p.air = null; p.jumps = 1; jump(p, RUN.second, 2); p.tuckT = 0.42; }                                                                         // out of it with a flip, speed kept
}
// Reeled in to where it caught; let go, or get there, and it flings you on the way you are looking. Wings and canopy stay open through it (Finn, 2027-01-02: "stay in it so you can move around the map like that").
function hooked(p, w, dt) {
  const h = p.hook, dx = h.x - p.x, dy = h.y - p.y - 1, dz = h.z - p.z, d = Math.hypot(dx, dy, dz) || 1, G = p.air === 'wing' ? WING : p.air ? CANOPY : null; h.t += dt; h.most ??= Math.max(HOOK.most, G ? Math.hypot(p.vx, p.vy, p.vz) : 0);
  const loose = there => {
    p.hook = null; const f = w.ahead, fl = Math.hypot(f[0], f[2]) || 1, v = Math.hypot(p.vx, p.vz), k = Math.min(1, h.t / 0.35) * kit.fling, on = v > 1 ? (p.vx * f[0] + p.vz * f[2]) / fl / v : 1, go = Math.max(HOOK.least, v + HOOK.fling) * k, gx = f[0] / fl, gz = f[2] / fl, mixIn = on > -0.2 ? 0.7 : 0.25;
    const ux = v > 1 ? p.vx / v : gx, uz = v > 1 ? p.vz / v : gz, nx = ux * (1 - mixIn) + gx * mixIn, nz = uz * (1 - mixIn) + gz * mixIn, nl = Math.hypot(nx, nz) || 1; p.vx = nx / nl * Math.max(go, v); p.vz = nz / nl * Math.max(go, v); p.vy = Math.max(p.vy * 0.55, 0) + HOOK.up + (there ? 4.5 : 0); if (p.air) { const l = Math.hypot(p.vx, p.vz); p.s = Math.min(Math.hypot(l, p.vy), G.dive); p.dip = Math.atan2(p.vy, l); p.heading = Math.atan2(p.vx, p.vz); p.lift = 0; p.flung = 1.2; } p.jumps = 1; p.off = 1; if (!p.gait) p.fuel = Math.max(p.fuel, 0.5); say(p, 'loose', { there });
  };
  if (p.asked < RUN.early) { p.air = null; loose(false); p.asked = 9; p.tuckT = 0.42; return; } if (!w.hook && h.t > 0.12) return loose(false); if (d < (p.air ? 7 : p.gait ? 4 : 3) || h.t > (p.air ? 4 : 3)) { if (h.reed && !p.air && !p.gait) return holdOn(p, h.reed); if (h.rail && !p.air) { const q = railNear(h.x, h.y, h.z, 3); p.hook = null; if (q) { const [, , , tx, , tz] = railAt(q.r, q.s), v = p.vx * tx + p.vz * tz; p.rail = { r: q.r, s: q.s, dir: Math.abs(v) > 2 ? Math.sign(v) : Math.sign(w.ahead[0] * tx + w.ahead[2] * tz) || 1, v: clamp(Math.hypot(p.vx, p.vz), GRIND.slow, GRIND.most), t: 0 }; p.jumps = 0; say(p, 'rail'); return; } } return loose(true); }
  p.vx += (dx / d * HOOK.pull + w.dx * w.m * 18) * dt; p.vy += (dy / d * HOOK.pull - 6) * dt; p.vz += (dz / d * HOOK.pull + w.dz * w.m * 18) * dt;
  const v = Math.hypot(p.vx, p.vy, p.vz); if (v > h.most) { const k = h.most / v; p.vx *= k; p.vy *= k; p.vz *= k; }
  const toward = (p.vx * dx + p.vy * dy + p.vz * dz) / d, k = Math.min(1, 3 * dt); p.vx += (dx / d * toward - p.vx) * k; p.vy += (dy / d * toward - p.vy) * k; p.vz += (dz / d * toward - p.vz) * k;    // the swing goes out of it
  if (p.air) { p.bank -= p.bank * Math.min(1, 4 * dt); p.dip += (Math.atan2(p.vy, Math.hypot(p.vx, p.vz)) - p.dip) * Math.min(1, 8 * dt); }
  p.heading = wrap(p.heading + clamp(wrap(Math.atan2(dx, dz) - p.heading), -12 * dt, 12 * dt)); if (p.grounded || p.swim) { p.grounded = p.swim = false; p.y += 0.05; p.vy = Math.max(p.vy, 3); }
}
// The hook from the saddle: the horse comes too. Once it lets go, robots/lib/horse.js has it again, in the air with its flips to come.
export function pullHorse(h, w, dt) {
  h.events.length = 0; h.asked = w.jump && !h.held ? 0 : h.asked + dt; h.held = !!w.jump; const out = h.asked < RUN.early, x0 = h.x, z0 = h.z;
  Object.assign(h, { wall: null, rail: null, railOff: 0, grounded: false, water: false, skim: false, stomp: false, glide: false, drift: false, rear: 0, flip: 0, flipT: 0, slip: 0, boost: 0 }); h.lean *= Math.exp(-7 * dt); hooked(h, w, dt); h.grounded = false;
  h.x += h.vx * dt; h.z += h.vz * dt; h.y += h.vy * dt; pushOut(h, 0.6, h.y + 0.5, h.y + 1.7); wall(h, x0, z0, 0.7); if (h.vy > 0 && blocked(h.x, h.z, h.y + 1.7, h.y + 2.7, 0) && !blocked(h.x, h.z, h.y + 0.5, h.y + 1.5, 0)) h.vy = 0;
  const g = Math.max(groundAt(h.x, h.z, h.y, 0.5), -0.3); if (h.y < g) { h.y = g; h.vy = Math.max(h.vy, 0); } h.speed = Math.hypot(h.vx, h.vz); h.gait = 'gallop'; h.stride += h.speed / 5.8 * 0.5 * dt;
  if (!h.hook) { h.jumps = 1; h.hopped = true; h.off = 0.2; h.wasWall = null; if (out) h.held = false; }                          // jumped out of it: the flip follows at once
}
// Push something round out of what it is in. Returns how hard it was stopped.
export function pushOut(p, body, y0, y1) {
  let hit = 0; for (let i = 0; i < 3; i++) { const b = blocked(p.x, p.z, y0, y1, body); if (!b) break; const [nx, nz, deep] = b, into = -(p.vx * nx + p.vz * nz); p.x += nx * (deep + 0.001); p.z += nz * (deep + 0.001); if (into > 0) { p.vx += nx * into; p.vz += nz * into; hit = Math.max(hit, into); } }
  return hit;
}
function wall(p, x0, z0, climb) {                                // a cliff from in front
  const h = terrain(p.x, p.z); if (h - p.y <= climb) return 0;
  const [sx, sz] = slopeAt(p.x, p.z), l = Math.hypot(sx, sz); if (l < 0.2) return 0; const nx = -sx / l, nz = -sz / l, into = -(p.vx * nx + p.vz * nz); p.x = x0; p.z = z0; if (into > 0) { p.vx += nx * into; p.vz += nz * into; } return Math.max(0, into);
}
function go(p, dt) {
  const x0 = p.x, z0 = p.z, was = p.grounded; if (was && p.rides) { p.x += p.rides.vx * dt; p.z += p.rides.vz * dt; p.y = p.rides.y1; } p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
  let hit = pushOut(p, BODY, p.y + 0.45, p.y + TALL); const gone = Math.hypot(p.x - x0, p.z - z0); hit = Math.max(hit, wall(p, x0, z0, was ? 0.05 + 1.35 * gone : 0.35));
  if (p.vy > 0 && blocked(p.x, p.z, p.y + 1.5, p.y + TALL + 0.1, 0) && !blocked(p.x, p.z, p.y + 0.45, p.y + 1.2, 0)) p.vy = 0;
  p.flung = Math.max(0, (p.flung ?? 0) - dt); if (p.air === 'wing' && hit > 14 && (p.hook || p.flung)) p.dip = Math.max(p.dip, 1.1);   // just off the hook: up the wall it caught on and over, not into it
  else if (p.air === 'wing' && hit > 14) { p.air = null; p.vy = 4; say(p, 'bonk', { hard: hit }); }
  const g = groundAt(p.x, p.z, p.y, was ? 0.5 : 0.35), rides = on.what;
  if (!p.swim && p.y < -0.9 && g < -1.1 && p.vy <= 0 && !p.hook) { const hard = -p.vy; Object.assign(p, { swim: true, grounded: false, air: null, jumps: 0, tuckT: 0, dash: 0, sprint: false, jet: false }); p.vy = Math.max(p.vy, -5); say(p, 'splash', { hard }); }
  if (p.swim) { if (g > -0.95) { p.swim = false; p.y = Math.max(p.y, g); } else return; }
  // Off the ice where it falls away faster than you do: up you go, as fast as it was taking you up.
  const up = was && p.slide ? (g - p.y) / dt : 0; const end = p.iceAt > ICE.pts.length - 9; if (was && p.slide && end && p.climb > 5 && p.climb - up > 8 && Math.hypot(p.vx, p.vz) > 11) { p.grounded = false; p.off = 0; p.jumps = 0; p.vy = Math.min(24, p.climb * 1.15 + 5); p.y += p.vy * dt; p.sprung = true; say(p, 'kick'); return; } p.climb = was && p.slide ? (p.climb ?? 0) + (clamp(up, -40, 40) - (p.climb ?? 0)) * Math.min(1, 30 * dt) : 0;
  if (was) { if (g < p.y - 0.35 - 1.3 * gone - (p.slide && !end && g > p.y - 3 && onIce(p.x, p.z) !== null ? 3 : 0)) { p.grounded = false; p.off = 0; p.jumps = 0; p.vy = 0; if (p.rides) { p.vx += p.rides.vx; p.vz += p.rides.vz; p.rides = null; } } else { p.y = g; p.vy = 0; p.rides = rides; } }
  else if (p.y <= g && p.vy <= 0.5) {
    const hard = -p.vy, v = Math.hypot(p.vx, p.vz); p.y = g; p.rides = rides; Object.assign(p, { grounded: true, jumps: 0, off: 0, tuckT: 0, jet: false, land: clamp(hard / 18, 0, 1), vy: 0, bank: 0 }); if (p.air) { p.sprint = v > 10; const k = Math.min(1, 16 / (v || 1)); p.vx *= k; p.vz *= k; } p.air = p.hook = null; say(p, 'land', { hard });
  }
  if (p.grounded && (p.safeT += dt) > 0.5) { p.safeT = 0; if (!p.rides && !steep(p)[0]) p.safe = [p.x, p.y, p.z]; }
}

// ---- The skiff ---- flown as the helicopter in Best Day Ever is; up and down on two buttons.
export const newSkiff = (x, y, z) => ({ x, y, z, v: 0, vx: 0, vy: 0, vz: 0, heading: Math.PI, yawRate: 0, bank: 0, nose: 0, bump: 0 });
export function stepSkiff(s, w, dt) { const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); s.bump = 0; for (let i = 0; i < n; i++) hover(s, w, dt / n); return s.bump; }
function hover(s, w, dt) {
  const G = SKIFF, p = clamp(w.sy, -1, 1), r = w.look && Math.abs(w.sx) < 0.1 ? clamp(-wrap(w.look[0] - s.heading) * 1.6, -1, 1) : clamp(w.sx, -1, 1), up = (w.up ? 1 : 0) - (w.down ? 1 : 0), agl = s.y - floorAt(s.x, s.z, s.y, 1);
  const plunge = Math.max(0, p) * Math.max(0, -up) * c01(s.v / 18) * c01((agl - 5) / 22), swoop = Math.max(0, -p) * Math.max(0, up) * c01((s.v - 6) / 10);
  if (swoop > 0) s.v -= 9.81 * 1.25 * Math.sin(G.swoop) * swoop * dt; else s.v += ((p >= 0 ? G.fast + (G.dive - G.fast) * plunge : G.back) * p - s.v) * Math.min(1, dt * G.accel);
  s.yawRate += (r * G.turn - s.yawRate) * Math.min(1, dt * 5); s.heading = wrap(s.heading - s.yawRate * dt);
  s.vy += ((up > 0 ? G.climb * up : G.sink * up) * (1 - swoop) - (G.plunge - G.sink) * plunge + s.v * Math.sin(G.swoop) * swoop - s.vy) * Math.min(1, dt * 3.5);
  const along = s.v * (1 - (1 - Math.cos(G.swoop)) * swoop); s.vx = Math.sin(s.heading) * along; s.vz = Math.cos(s.heading) * along;
  s.nose += (0.2 * clamp(s.v / G.fast, -1, 1) + 0.4 * plunge - 0.7 * swoop - s.nose) * Math.min(1, 3 * dt); s.bank += (clamp(s.yawRate * (0.12 + s.v * 0.014), -0.6, 0.6) - s.bank) * Math.min(1, 4 * dt); if (s.y > 210) s.vy -= 40 * dt;
  const x0 = s.x, z0 = s.z; s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt;
  const hit = Math.max(pushOut(s, 1.5, s.y - 0.1, s.y + 1.6), wall(s, x0, z0, 1.2)); s.bump = Math.max(s.bump, hit); if (hit > 0) s.v = s.vx * Math.sin(s.heading) + s.vz * Math.cos(s.heading); const g = floorAt(s.x, s.z, s.y, 1.4) + 0.75; if (s.y < g) { s.y += (g - s.y) * Math.min(1, 14 * dt); if (s.vy < 0) s.vy = 0; }
  if (s.vy > 0 && blocked(s.x, s.z, s.y + 1.4, s.y + 2, 0.5)) s.vy = -1;
}

// ---- The Manta ---- Best Day Ever's rules, on this planet: what is under it, the sides of things (which those rules do not know of), and a lid on the sky.
// down: sat on something; wet: on water; dip: how steeply it is going; bump: how hard it hit something this step.
export const newPlane = (x, y, z) => Object.assign(createPlane(x, z, y, Math.PI, null, 'manta'), { down: true, wet: false, dip: 0, bump: 0 });
// On to it: sat on the water, or already flying, nose up, at v.
export const mount = (s, x, y, z, heading, v, sat) => Object.assign(s, newPlane(x, y, z), sat ? { q: poseOf(heading, 0, 0), heading } : { ...aloft(x, z, y, heading, 'manta', v), q: poseOf(heading, 0.42, 0), nose: 0.42, down: false, vx: Math.sin(heading) * v * 0.91, vy: v * 0.41, vz: Math.cos(heading) * v * 0.91 });
// w: { sx, sy: the stick (sy: on); power: -1 to 1; side: -1 to 1; loose: the stick let free, held; swap: hover or wing, pressed; look: [yaw, pitch] to fly toward, or null }
export function stepPlane(s, w, dt) {
  const C = CRAFT.manta, n = Math.max(1, Math.ceil(dt * 60 - 1e-6)), h = dt / n, heard = []; C.fast = MANTA.fast * kit.plane; C.dive = MANTA.dive * kit.plane; s.bump = 0;
  for (let i = 0; i < n; i++) {
    let roll = w.sx, pitch = w.sy; if (w.look && !w.loose) { roll = clamp(-wrap(w.look[0] - s.heading) * 1.9, -1, 1); if (s.mode === 'wing') pitch = -clamp((w.look[1] + 0.14) / C.nose, -1, 1); } if (s.y > MANTA.top && !w.loose && s.mode === 'wing') pitch = Math.max(pitch, 0.2);
    const x0 = s.x, z0 = s.z, y0 = s.y, step = s.v * h + 0.5;
    // A cliff right in front is a wall, and not ground that has come up: wall() has it.
    const over = (x, z, y) => { const g = floorAt(x, z, y, 1), cliff = g + MANTA.sits - y0 > 1.4 && Math.abs(x - x0) < step && Math.abs(z - z0) < step && y < y0 + 2; return { y: cliff ? y0 - 1 : g + MANTA.sits, kind: g < 0.05 && inWater(x, z) ? 'water' : 'land' }; };
    fly(s, h, { roll, pitch, power: w.power, side: w.side, free: w.loose, swap: w.swap && i === 0 }, over); heard.push(...s.events);
    if (s.y > MANTA.top + 10) s.vy = Math.min(s.vy, (MANTA.top + 30 - s.y) * 0.8);
    const hit = Math.max(pushOut(s, 1.4, s.y - 0.2, s.y + 1.4), wall(s, x0, z0, 1.4)); s.bump = Math.max(s.bump, hit);
    if (hit > 5 && s.mode === 'wing') { const v = Math.hypot(s.vx, s.vz), a = v > 6 ? Math.atan2(s.vx, s.vz) : wrap(s.heading + 2), k = Math.max(v * 0.8, 14); s.q = poseOf(a, 0.5, 0); s.heading = a; s.spin = [0, 0, 0]; s.vx = Math.sin(a) * k; s.vz = Math.cos(a) * k; s.vy = Math.max(s.vy, 7); }
  }
  s.events = heard; s.down = !!s.on; s.wet = s.on === 'water'; s.dip = s.mode === 'wing' && !s.on ? s.path : 0; return s.bump;
}
const still = { sx: 0, sy: 0, power: -1, side: 0, loose: false, swap: false, look: null };
export function restPlane(s, dt) { if (s.on && s.v < 0.2) return; s.mode = 'hover'; stepPlane(s, still, dt); }     // nobody on it: down it comes, and waits
// Where the hook would catch, looking along (dx, dy, dz) from the eye: something to pull on, or null.
export function hookSpot(ex, ey, ez, dx, dy, dz, p) {
  const R = HOOK.reach * kit.reach * (p.air ? 1.5 : 1), near = Math.max(0, (p.x - ex) * dx + (p.y + 1.3 - ey) * dy + (p.z - ez) * dz) + 1.5, ox = ex + dx * near, oy = ey + dy * near, oz = ez + dz * near, d = cast(ox, oy, oz, dx, dy, dz, R, 0.8); if (d >= R) return null; const y = oy + dy * d;
  return y < 0.2 && inWater(ox + dx * d, oz + dz * d) ? null : { x: ox + dx * d, y, z: oz + dz * d, d };
}
