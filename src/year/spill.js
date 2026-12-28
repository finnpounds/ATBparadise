// A bath behind the bike, or two buckets on a horse: water that goes over the side when you are thrown about (docs/story-mode.md). Used by low.js and carry.js.
import { bathTrailer } from './lowthings.js';
import { theFish } from './lakebed.js';

// How hard whatever carries it is being thrown about, smoothed, m/s2; under GENTLE nothing goes over (snowjobs.js cocoa has the same, for a cup).
export const GENTLE = 4;
export function shaken(gentle = GENTLE, rate = 0.005) {
  const was = { x: 0, y: 0, z: 0 }, a = { x: 0, y: 0, z: 0 }; let y0 = null, begun = false;
  return (b, dt) => { dt = Math.max(1e-3, Math.min(0.1, dt)); const now = { x: b.vx ?? 0, y: Math.max(-14, Math.min(14, (b.y - (y0 ?? b.y)) / dt)), z: b.vz ?? 0 }; y0 = b.y; const k = 1 - Math.exp(-dt / 0.14); let sum = 0; for (const c of ['x', 'y', 'z']) { if (begun) a[c] += ((now[c] - was[c]) / dt * (c === 'y' ? 0.6 : 1) - a[c]) * k; was[c] = now[c]; sum += a[c] * a[c]; } begun = true; const g = Math.sqrt(sum); return { g, lost: Math.max(0, g - gentle) * rate * dt }; };
}
// The Fish in its bath, behind your bike: step(dt) every frame of the ride. Never less than a third full: it gets there.
export function spill(D, { full = 1, least = 0.34 } = {}) {
  const { S, sound } = D, T = S.add(bathTrailer()), F = theFish(), shake = shaken(); T.add(F.root); F.root.scale.setScalar(0.92); let t = 0, said = 0, shown = -1, x = null, z = null, h = 0; const O = {
    full, step(dt) {
      const b = D.b, s = Math.sin(b.heading), c = Math.cos(b.heading), hx = b.x - s * 0.62, hz = b.z - c * 0.62, L = 1.6; if (x === null) { x = hx - s * L; z = hz - c * L; }
      const dx = hx - x, dz = hz - z, d = Math.hypot(dx, dz) || 1; const nx = hx - dx / d * L, nz = hz - dz / d * L, went = Math.hypot(nx - x, nz - z); x = nx; z = nz; h = Math.atan2(dx, dz);
      const H = (p, q) => D.height(p, q), y = H(x, z), pitch = -Math.atan2(H(x + Math.sin(h) * 0.6, z + Math.cos(h) * 0.6) - H(x - Math.sin(h) * 0.6, z - Math.cos(h) * 0.6), 1.2), roll = Math.atan2(H(x + Math.cos(h) * 0.5, z - Math.sin(h) * 0.5) - H(x - Math.cos(h) * 0.5, z + Math.sin(h) * 0.5), 1); T.position.set(x, y, z); T.rotation.set(pitch, h, roll, 'YXZ'); T.roll(went);
      const q = shake(b, dt); O.full = Math.max(least, O.full - q.lost); if (q.lost > 0.0012 && (said -= dt) < 0) { said = 0.9; sound.footstep('water'); } else said -= dt; t += dt; T.tub.level(O.full); T.tub.top.rotation.z = Math.max(-0.12, Math.min(0.12, (q.g > 1 ? Math.sin(t * 7) * q.g * 0.02 : 0))); F.root.position.set(0.03 * Math.sin(t * 2), 0.32 + 0.4 * O.full, 0.05); F.wag(t, 0.5 + 0.1 * q.g); const n = Math.round(O.full * 100); if (n !== shown) S.count(`Water<br><b style="font-size:1.5em">${shown = n}%</b>`);
    }, stop() { S.count(''); S.drop(T); } }; O.step(0.016); return O;
}
