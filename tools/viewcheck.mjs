// The camera and the helicopter in tight places (src/viewroom.js), without a browser: out in the open the camera behind the bike goes exactly where it did before there was any of it; under a deck and along a wall
// it is hardly ever inside one and never thrown; and the helicopter pushed up under a deck comes out from under it, and is never thrown up through it. checkViews() gives { bad, said }.
import * as world from '../src/world.js';
import { createRiding } from '../src/riding.js';
import { decks, slip, landUnder } from '../src/viewroom.js';
import { createHeli, stepHeli } from '../src/flight.js';

const lens = () => { const p = { x: 0, y: 0, z: 0, set(x, y, z) { p.x = x; p.y = y; p.z = z; }, lerp(q, k) { p.x += (q.x - p.x) * k; p.y += (q.y - p.y) * k; p.z += (q.z - p.z) * k; } }; return { position: p, fov: 58, lookAt() {}, rotateZ() {}, rotateX() {}, updateProjectionMatrix() {} }; };
const newBike = () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, heading: 0, pitch: 0, lean: 0, steer: 0, chatter: 0, perch: 0, grounded: true });
const ride = (w, path, y) => {
  const bike = newBike(), camera = lens(), R = createRiding({ bike, camera, world: w, sound: {}, settings: () => ({}), feel: () => ({ soon: 1, near: 1, wide: 1 }), rumble() {} }), out = [];
  path.forEach(([x, z], i) => { const n = path[i + 1] ?? path[i], h = Math.atan2(n[0] - x, n[1] - z); if (i < path.length - 1) { bike.heading = h; bike.vx = (n[0] - x) * 60; bike.vz = (n[1] - z) * 60; } bike.x = x; bike.z = z; bike.y = y ?? world.height(x, z, false); world.feetAt(bike.y, x, z); R.chase(1 / 60, { fresh: !i }); out.push([camera.position.x, camera.position.y, camera.position.z, x, bike.y, z]); });
  return out;
};
const line = (x, z, a, from, v, n, bend = 0) => { const s = Math.sin(a), c = Math.cos(a); return Array.from({ length: n }, (_, i) => { const u = from + v * i / 60, b = bend * Math.sin(i / 50); return [x + s * u + c * b, z + c * u - s * b]; }); };
export function checkViews() {
  const bad = [], R = world.HALF - 90, plain = { ...world }, was = world.feetAt(null), dry = (x, z) => !['water', 'ice'].includes(world.surfaceAt(x, z));
  let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // The open: no cliff, and nothing built within reach of the view all the way along.
  let same = 0, off = 0;
  for (let i = 0; i < 4000 && same < 12; i++) {
    const way = line((rnd() * 2 - 1) * R, (rnd() * 2 - 1) * R, rnd() * 6.28, 0, 9, 300, 3); world.feetAt(null);
    if (way.some(([x, z], k) => k % 20 === 0 && ([0, 1, 2, 3, 4, 5, 6, 7].some(a => world.height(x + 7 * Math.sin(a * 0.785), z + 7 * Math.cos(a * 0.785), false) - world.height(x, z, false) > 5) || Math.max(Math.abs(x), Math.abs(z)) > R || !dry(x, z) || world.solidsBy(x, z, 14).length || world.BUILDINGS.some(b => Math.hypot(b.x - x, b.z - z) < 24) || [0, 1, 2, 3, 4, 5, 6, 7].some(a => decks(x + 6 * Math.sin(a * 0.785), z + 6 * Math.cos(a * 0.785)).length)) || decks(x, z).length || world.CITY?.blocked(x, z, 8))) continue;
    same++; const a = ride(world, way), b = ride(plain, way); a.forEach((q, k) => { for (let j = 0; j < 3; j++) off = Math.max(off, Math.abs(q[j] - b[k][j])); });
  }
  if (off) bad.push(`out in the open the camera is ${off.toFixed(3)} m from where it was`);
  // Under decks you can ride below, away from water: a road bridge's land goes down to the bed of it.
  const under = []; for (let x = -R; x < R; x += 7) for (let z = -R; z < R; z += 7) { const d = decks(x, z), t = d[d.length - 1]; if (!d.length) continue; const g = world.height(x, z, false); if (t - g > 2.9 && t - g < 14 && world.waterAt(x, z) < 0 && [0, 1, 2, 3, 4, 5, 6, 7].every(k => dry(x + 12 * Math.sin(k * 0.785), z + 12 * Math.cos(k * 0.785)))) under.push([x, z]); }
  let n = 0, inside = 0, before = 0, most = 0, flown = 0, thrown = 0, stuck = 0, at = '';
  const count = p => p.filter(q => decks(q[0], q[2]).some(t => q[1] > t - 0.4 && q[4] + 1.5 < t - 0.4)).length;     // in the deck, or over it with you under it
  for (let i = 0; i < 24 && under.length; i++) {
    const [x, z] = under[Math.floor(rnd() * under.length)], way = line(x, z, rnd() * 6.28, -9, 4.5, 240), a = ride(world, way).slice(5); n += a.length; inside += count(a); before += count(ride(plain, way).slice(5));
    for (let k = 1; k < a.length; k++) if (k > 60 && a.slice(k - 60, k + 1).every((q, i, l) => !i || Math.abs(q[4] - l[i - 1][4]) < 0.2)) { const d = Math.hypot(...[0, 1, 2].map(j => a[k][j] - a[k - 1][j] - (a[k][j + 3] - a[k - 1][j + 3]))); if (d > most) { most = d; at = `${x.toFixed(0)}, ${z.toFixed(0)}`; if (process.env.WHY && d > 0.6) console.log(k, a.slice(k - 2, k + 2).map(q => q.map(v => v.toFixed(1)).join()).join(' | '), decks(a[k][0], a[k][2]), decks(a[k][3], a[k][5])); } }
    const h = createHeli(x, z, world.height(x, z, false) + 0.2, rnd() * 6.28), top = Math.max(...decks(x, z)); h.onGround = false; flown++; let was = h.y, hits = 0;
    for (let k = 0; k < 60 * 14; k++) { world.feetAt(h.y + 0.4, h.x, h.z); const ground = (a, b) => landUnder(a, h.y + 0.1, b); stepHeli(h, 1 / 60, { up: 1 }, ground, world.HALF); slip(h, 1 / 60, ground(h.x, h.z)); if (decks(h.x, h.z).some(t => was < t - 0.4 && h.y > t - 0.05)) hits++; was = h.y; }
    if (hits) thrown++; if (h.y < top + 3) stuck++;
  }
  world.feetAt(was);
  if (!same) bad.push('there was no open ground to ride the camera over');
  if (n && inside > n * 0.02) bad.push(`the camera is in a deck or the wrong side of it in ${inside} of ${n} frames ridden under one`);
  if (most > 0.6) bad.push(`the camera jumps ${most.toFixed(2)} m in one frame under the deck at ${at}`);
  if (thrown || stuck) bad.push(`the helicopter was thrown through a deck ${thrown} times and stuck under one ${stuck} times, of ${flown}`);
  return { bad, said: `open rides ${same}, the same to the last digit; under decks in it or the wrong side of it in ${inside} of ${n} frames (${before} by the plain camera), ${most.toFixed(2)} m the most in a frame; the helicopter out from under ${flown - stuck} of ${flown}` };
}
