// Four more countries, and what each does to you (Finn, 2027-01-02: "and more world variety still"): the Kettle, whose vents throw you up its side one after another; the Salt, and the herd that runs there; the Sun Machine, to climb while it turns; the Upstairs, clouds that throw you back and do not hold for long.
// Where they are is in planet.js, because the trees and the land have to know; vistas.js draws them. No drawing here, so tools/places.mjs can run it in node.
import { VENTS, SALT, SUN, UPSTAIRS, KETTLE, movers, terrain, clamp, wrap, nearer } from './planet.js';
import { PACE } from '../robots/lib/horse.js';

const TAU = Math.PI * 2, far = (o, x, z) => Math.hypot(nearer(o.x, x) - x, nearer(o.z, z) - z);
// Only what is near enough to stand on is among the things that can be stood on: everything that looks for the ground goes through all of them.
function among(list, yes) { const i = movers.indexOf(list[0]); if (yes && i < 0) movers.push(...list); else if (!yes && i >= 0) movers.splice(i, list.length); }

// ---- The Kettle ---- warn: s of bubbling first; spout: how long a side one lasts; great: how long the middle one does, and how high it has you
export const STEAM = { warn: 1.1, spout: 0.75, great: 2.6, up: 46, top: KETTLE.floor + 42, rest: 4 };
// From (x, y, z) off vent v to the next: how fast up and along, and how long it takes. The 2.5 is what the air takes off you on the way.
export function toNext(v, x, y, z) { const to = VENTS[v.n + 1], l = Math.hypot(to.x - x, to.z - z) || 1, dy = to.y - y, up = Math.sqrt(42 * (Math.max(dy, 0) + (to.great ? 11 : 5))), secs = up / 21 + Math.sqrt(2 * (up * up / 42 - dy) / 29), go = l / secs + 2.5 * secs; return { up, secs, vx: (to.x - x) / l * go, vz: (to.z - z) / l * go }; }
{ let t = STEAM.warn; for (const v of VENTS) { if (!v.great) v.secs = toNext(v, v.x, v.y, v.z).secs; v.at = t; t += (v.secs ?? STEAM.great) + 0.12; } STEAM.round = t + STEAM.rest; }
// How a vent is doing: under 0 it is bubbling (to -1), over 0 it is going off (1, falling off at the end).
export function blowing(v, clock) { const t = ((clock - v.at) % STEAM.round + STEAM.round) % STEAM.round, l = v.great ? STEAM.great : STEAM.spout; return t < l ? Math.min(1, (l - t) * 4) : t > STEAM.round - STEAM.warn ? -(1 - (STEAM.round - t) / STEAM.warn) : 0; }

// ---- The Salt ---- the herd goes round and round. Gallop among them and they take you for one: all of you go faster, and faster yet.
export const HERD = { x: SALT.x, z: SALT.z, r: 76, slow: 11, most: 33, gain: 2.1, near: 16, s: 0, v: 11, all: [], with: 0 };
for (let i = 0; i < 18; i++) HERD.all.push({ back: (i * 0.618 % 1) * 30 - 15, side: ((i * 7) % 6 - 2.5) * 2.6, k: 0.86 + 0.06 * (i * 5 % 6), ph: i * 0.37 % 1, x: 0, y: 0, z: 0, a: 0, hue: i });
const lap = s => { const a = s / HERD.r, r = HERD.r + 9 * Math.sin(a * 3) * 0.6; return [HERD.x + Math.sin(a) * r, HERD.z + Math.cos(a) * r]; };
function herd(dt, you, horse) {
  const H = HERD; let near = false; if (horse) { for (const q of H.all) if (Math.hypot(q.x - you.x, q.z - you.z) < H.near && Math.abs(q.y - you.y) < 6 && Math.cos(Math.atan2(you.vx, you.vz) - q.a) > 0.6 && Math.hypot(you.vx, you.vz) > 8) { near = true; break; } }
  const ahead = wrap(Math.atan2(you.x - H.x, you.z - H.z) - H.s / H.r) * H.r;                       // how far before the middle of them you are: they close up round you
  const was = H.with; H.with = near ? H.with + dt : Math.max(0, H.with - 2.5 * dt); H.v += clamp((near ? H.most : H.slow) - H.v, -3 * dt, (near && H.v < Math.hypot(you.vx, you.vz) ? 9 : H.gain) * dt); H.s += H.v * dt; if (horse) horse.keen = H.with > 0 ? Math.max(1, (H.v + clamp(0.5 - 0.25 * ahead, -2, 3)) / (PACE.gallop * horse.top)) : undefined;
  for (const q of H.all) { const u = H.s + q.back, [x, z] = lap(u), [x2, z2] = lap(u + 1), a = Math.atan2(x2 - x, z2 - z); q.x = x + Math.cos(a) * q.side; q.z = z - Math.sin(a) * q.side; { const dx = q.x - you.x, dz = q.z - you.z, d = Math.hypot(dx, dz); q.shy = (q.shy ?? 0) + ((near && d < 6 ? (6 - d) * (dx * Math.cos(a) - dz * Math.sin(a) < 0 ? -1 : 1) : 0) - (q.shy ?? 0)) * Math.min(1, 4 * dt); q.x += Math.cos(a) * q.shy; q.z -= Math.sin(a) * q.shy; } q.y = Math.max(0, terrain(q.x, q.z)); q.a = a; q.ph = (q.ph + H.v / (5.2 + H.v * 0.06) * dt) % 1; }
  return { joined: near && !was, full: H.v > H.most - 0.5 && was < 99 && near };
}
herd(0, { x: 0, y: 0, z: 0 }, null);

// ---- The Sun Machine ---- two little worlds on each arm, and the arms go opposite ways about. They carry you as the whales do.
export const ARMS = SUN.orbits.map(([r, y, size], i) => { const w = (i % 2 ? -1 : 1) * 4.3 / r, arm = { r, y, size, w, a: i * 1.3, worlds: [0, 1].map(k => ({ x: 0, z: 0, y1: y, y0: y - size * 0.85, r: size, vx: 0, vz: 0, k, arm: null })) }; for (const q of arm.worlds) q.arm = arm; return arm; });
const WORLDS = ARMS.flatMap(a => a.worlds); export const SUNLIT = { t: 0, n: 0 };
function orrery(dt) { const k = SUNLIT.t > 0 ? 1.5 : 1; for (const m of ARMS) { m.a += m.w * k * dt; for (const q of m.worlds) { const a = m.a + q.k * Math.PI, s = Math.sin(a), c = Math.cos(a); q.x = SUN.x + s * m.r; q.z = SUN.z + c * m.r; q.vx = c * m.r * m.w * k; q.vz = -s * m.r * m.w * k; } } SUNLIT.t = Math.max(0, SUNLIT.t - dt); }

// ---- The Upstairs ---- hold: how long a cloud bears you; back: how long until it is a cloud again. keep: how much of your fall it gives back; hop, more: and what it adds, the second if jump is held
export const SOFT = { hold: 2.1, deep: 2.6, back: 1.8, least: 7, keep: 0.62, hop: 4, more: 11, most: 43 };
// How fast it throws you, come down on it at `hard`; 0 if you only stepped on.
export const bounce = (hard, held) => (hard < SOFT.least ? 0 : Math.min(SOFT.most, hard * SOFT.keep + (held ? SOFT.more : SOFT.hop)));
function clouds(dt, rides) {
  for (const c of UPSTAIRS.clouds) {
    if (c.gone > 0) { c.gone -= dt; if (c.gone <= 0) { c.r = c.full; c.sink = 0; c.v = 0; } continue; }
    if (rides === c) { c.sink += SOFT.deep / SOFT.hold * dt; if (c.sink > SOFT.deep) { c.gone = SOFT.back; c.r = -1; c.popped = true; } } else { c.v += (-c.sink * 60 - c.v * 5) * dt; c.sink += c.v * dt; } c.y1 = c.home - c.sink; c.y0 = c.y1 - 2.5;
  }
}

// Everything once. b: what you are on or in; you: you, if on foot; horse: the horse, if on it. Returns what there is to tell about.
export function stepPlaces(dt, clock, b, you, horse) {
  const out = []; among(WORLDS, far(SUN, b.x, b.z) < 190); among(UPSTAIRS.clouds, far(UPSTAIRS, b.x, b.z) < 260); if (far(SUN, b.x, b.z) < 1000) orrery(dt); clouds(dt, you?.grounded ? you.rides : null); for (const c of UPSTAIRS.clouds) if (c.popped) { c.popped = false; out.push({ kind: 'popped', c }); }
  const h = herd(dt, b, horse); if (h.joined) out.push({ kind: 'herd' }); if (h.full && !HERD.told) { HERD.told = true; out.push({ kind: 'flat out' }); } if (!HERD.with) HERD.told = false;
  for (const v of VENTS) { const k = blowing(v, clock); if (k > 0 && !v.on) out.push({ kind: 'blow', v }); v.on = k > 0; v.k = k; }
  if (you?.grounded && Math.abs(you.y - SUN.top) < 1 && Math.hypot(you.x - SUN.x, you.z - SUN.z) < SUN.deck && !SUNLIT.t) { SUNLIT.t = 45; SUNLIT.n++; out.push({ kind: 'sun' }); } return out;
}
// Is a vent going off under something at (x, y, z)? Then which.
export function over(x, y, z) { if (Math.hypot(x - KETTLE.x, z - KETTLE.z) > KETTLE.r + 6) return null; for (const v of VENTS) if (v.on && y > v.y - 2 && y < (v.great ? STEAM.top : v.y + 4) && Math.hypot(x - v.x, z - v.z) < v.r + (v.great ? 0.5 : 0.8)) return v; return null; }
export function placeAt(x, y, z) {
  const d = (o, r) => Math.hypot(x - o.x, z - o.z) < r; return d(KETTLE, KETTLE.r - 6) && y < 120 ? 'kettle' : d(SALT, SALT.r - 8) && y < 40 ? 'salt' : d(SUN, 66) && y < 120 ? 'sun' : d(UPSTAIRS, 112) && y > 120 ? 'upstairs' : null;
}
export const PLACE_WORDS = { kettle: ['The Kettle', 'The vents go off one after another, up the side. Be standing on them'], salt: ['The Salt', 'Gallop among the wild ones. They go faster with company'], sun: ['The Sun Machine', 'Ride the little worlds up. Somebody ought to light it'], upstairs: ['The Upstairs', 'Fall on a cloud and it throws you back. Hold jump to go higher. Do not stand about'] };
