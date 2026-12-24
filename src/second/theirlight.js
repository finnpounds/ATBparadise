// What a window shows when somebody in there is playing: the light of the game itself, as it is in there just now. Finn, 2026-12-24: "The houses being lit
// up on the street should be lit up from whatever the light source is in the game when everyone is playing." So it is gold while the sun goes down in the game,
// blue at night, gray in the rain, and white for an instant when there is lightning; and it is one game, so every house on the street changes together.
//
//   const T = theirLight(D, { hour: 19, hours: 0.05, sky: 'clear' });   in the world, on Homespoke's own houses, until the step ends
//   T.sky = 'rain'; T.flash();  T.hour, T.hours (how many go by in a second), T.month; T.hex is the color just now; T.lights.push(a point light to go with it)
//   theirLight(H, { hour: 21 })   the houses over the street, seen from his room (openHome with windows: true)
import * as THREE from 'three';
import { sunAt } from '../climate.js';

// The sky's color by how high the sun is (degrees), as a screen throws it on a room.
const BY_SUN = [[-14, [0.09, 0.2, 0.72]], [-8, [0.24, 0.2, 0.74]], [-4, [0.66, 0.2, 0.5]], [-1.5, [1, 0.27, 0.22]], [1, [1, 0.4, 0.13]], [6, [1, 0.6, 0.22]], [16, [1, 0.84, 0.52]], [35, [0.66, 0.9, 1]]];
const OVER = { grey: 0.75, fog: 0.8, rain: 0.8, shower: 0.6, storm: 0.92, snow: 0.7, high: 0.15 };
export function gameLight({ hour, month = 4.5, sky = 'clear', flash = 0 }) {
  const up = sunAt(hour, month).up * 180 / Math.PI; let i = 0; while (i < BY_SUN.length - 2 && up > BY_SUN[i + 1][0]) i++;
  const [a, A] = BY_SUN[i], [b, Z] = BY_SUN[i + 1], k = Math.max(0, Math.min(1, (up - a) / (b - a))), day = Math.max(0, Math.min(1, (up + 9) / 22)), over = OVER[sky] ?? 0, dull = [0.12 + 0.36 * day, 0.2 + 0.4 * day, 0.42 + 0.26 * day];
  return A.map((v, j) => { const c = v + (Z[j] - v) * k, d = c + (dull[j] - c) * over; return d + (([1.5, 1.6, 1.8])[j] - d) * flash; });
}

export function theirLight(D, { hour = 19, hours = 0, month = 4.5, sky = 'clear', reach = 190, at = D.P?.home } = {}) {
  const T = { hour, hours, month, sky, lights: [], color: new THREE.Color(), get hex() { return T.color.getHex(); }, flash() { bolt = 0.0001; } }; let bolt = 0, k = [0, 0, 0], due = 0, paint = () => {};
  const town = D.P && window.ownTown, glow = D.R?.glow;
  if (town) {
    // Everybody's but his. The houses share one color, which is changed under them, and each is told to put it on.
    const his = town.at?.(D.P.home.x, D.P.home.z, 14), on = [...town.houses.values()].filter(h => h !== his && h.windows?.length && h.g.userData.apply && Math.hypot(h.g.position.x - at.x, h.g.position.z - at.z) < reach); let modes = null, over = false;
    D.S.later(() => { over = true; for (const h of on) { for (const w of h.windows) w.set('auto'); town.hold(h.n, false); } });
    import('../homeMesh.js').then(({ MODES }) => { if (over) return; modes = MODES; modes.theirs = [...k]; for (const h of on) { town.hold(h.n, true); for (const w of h.windows) w.mode = 'theirs'; h.g.userData.apply(); } }).catch(e => console.error(e));
    let turn = 0; paint = all => { if (!modes) return; modes.theirs.splice(0, 3, ...k); if (all) for (const h of on) h.g.userData.apply(); else for (let i = 0; i < 3 && on.length; i++) on[turn++ % on.length].g.userData.apply(); };
  } else if (glow) paint = () => glow.color.setRGB(...k.map(v => Math.min(1, v)));
  // A slow change goes round the houses three at a time; lightning is everywhere at once.
  const step = dt => {
    T.hour = (T.hour + T.hours * dt + 24) % 24; let f = 0;
    if (bolt) { bolt += dt; f = bolt < 0.07 ? 1 : bolt < 0.13 ? 0.15 : bolt < 0.22 ? 0.85 : Math.max(0, 0.85 - (bolt - 0.22) * 2.2); if (bolt > 0.7) bolt = 0; }
    const w = gameLight({ ...T, flash: f }), e = f || T.was ? 1 : Math.min(1, dt * 1.6 + (k[0] + k[1] + k[2] ? 0 : 1)); k = k.map((v, i) => v + (w[i] - v) * e); T.color.setRGB(...k.map(v => Math.min(1, v)));
    for (const l of T.lights) { l.full ??= l.intensity; l.color.copy(T.color); l.intensity = l.full * (1 + 1.6 * f); }
    due -= dt; if (f || T.was || due < 0) { due = 0.08; paint(!!(f || T.was)); } T.was = f > 0;
  };
  step(0); D.S.par((function* () { for (;;) step(yield); })()); return T;
}
