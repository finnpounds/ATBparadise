// The rules without a picture: node thaw/tools/check.mjs. Tries the moves, then a long stretch of random ones, and says what broke.
import assert from 'node:assert/strict';
import * as I from '../planet.js';
import { newYou, stepYou, newSkiff, stepSkiff, newPlane, stepPlane } from '../moves.js';

const idle = { dx: 0, dz: -1, m: 0, sx: 0, sy: 0, jump: false, jumpNew: false, glideNew: false, dashNew: false, hook: false, face: null, look: null, ahead: [0, 0, -1] }, dt = 1 / 60;
const go = (p, n, f = () => ({})) => { let top = -1e9; for (let i = 0; i < n; i++) { stepYou(p, { ...idle, ...f(i) }, dt); top = Math.max(top, p.y); } return top; }, high = (y = 170) => Object.assign(newYou(), { x: 150, z: 300, y, grounded: false, jumps: 2, off: 1 });
let p = newYou(), y = p.y; go(p, 60, () => ({ m: 1 })); const ran = I.START.z - p.z; assert(ran > 6, `runs ${ran}`);
p = newYou(); const one = go(p, 60, i => ({ jump: true, jumpNew: i === 0 })) - y; assert(one > 1.8 && one < 3.4, `one jump is ${one}`);
p = newYou(); const jet = go(p, 90, i => ({ jump: i < 15 || i > 20, jumpNew: i === 0 || i === 21 })) - y; assert(jet > 8 && jet < 20, `the jetpack climbs ${jet}`);
// The jetpack fills in the air: run dry, fall, and it lights again before you land.
p = high(); go(p, 100, i => ({ jump: true, jumpNew: i === 0 })); assert(p.fuel < 0.05, `burns out (${p.fuel})`); go(p, 60); assert(!p.grounded && p.fuel > 0.4, `fills falling: ${p.fuel}`); const vy = p.vy; go(p, 12, i => ({ jump: true, jumpNew: i === 0 })); assert(p.jet && p.vy > vy, 'and lights again');
p = high(); p.fuel = 0; go(p, 120, i => ({ glideNew: i === 0 })); assert(p.air === 'wing' && p.fuel > 0.9, 'and on the wings');
// The hook throws you on, the way you look, whether you ride it to the end or let go.
for (const early of [false, true]) { p = high(60); p.x = 0; p.z = 680; p.hook = { x: 0, y: 72, z: 630, t: 0 }; let i = 0; while (p.hook && i++ < 300) stepYou(p, { ...idle, hook: !early || i < 30 }, dt); const v = Math.hypot(p.vx, p.vz); assert(!p.hook && p.vz < -26 && p.vy > 4, `the hook flings: ${v}`); go(p, 60); assert(-p.vz > 20, `and it lasts: ${p.vz}`); console.log(`hook ${early ? 'let go' : 'to the end'}: ${v.toFixed(0)} m/s`); }
p = high(); go(p, 150, i => ({ glideNew: i === 1 })); assert(p.air === 'wing' && Math.hypot(p.vx, p.vz) > 15, 'the wings fly'); go(p, 60, i => ({ glideNew: i === 1 })); assert(p.air === 'canopy' && p.vy > -5, 'the canopy floats');
p = Object.assign(newYou(), { x: 60, y: 5, z: 60, grounded: false }); go(p, 200); assert(p.swim && Math.abs(p.y + 0.95) < 0.3, `swims at ${p.y}`); go(p, 10, i => ({ jump: true, jumpNew: i === 0 })); assert(!p.swim && p.y > 0, 'jumps out of the water');
// The seaplane gets off the water, goes where you look, and comes down on it again.
const s = newPlane(-70, 0.55, 30), f = { sx: 0, sy: 0, up: false, down: false, look: null, rollNew: false }; s.heading = 0; let t = 0; while (s.down && t < 8) { stepPlane(s, { ...f, up: true }, dt); t += dt; } assert(!s.down, 'takes off'); console.log(`off the water in ${t.toFixed(1)} s`);
s.y = 80; for (let i = 0; i < 240; i++) stepPlane(s, { ...f, look: [2, 0.1] }, dt); assert(Math.abs(I.wrap(s.heading - 2)) < 0.15, `turns to where you look: ${s.heading}`);
Object.assign(s, { x: 0, z: 600, y: 14, heading: 0 }); for (let i = 0; i < 400; i++) stepPlane(s, { ...f, down: true, sy: 0.25 }, dt); assert(s.down && s.wet, `lands on the sea: ${s.y}`);

let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, k = newSkiff(0, 60, 0); let bad = 0, w = {}; p = newYou(); Object.assign(s, { x: 0, y: 50, z: 0, down: false });
for (let i = 0; i < 120000; i++) {
  if (i % 40 === 0) { const a = r() * 6.3; w = { dx: Math.sin(a), dz: Math.cos(a), m: r(), sx: r() * 2 - 1, sy: r() * 2 - 1, look: r() < 0.3 ? [r() * 6, r() - 0.5] : null }; }
  stepYou(p, { ...idle, ...w, jump: r() < 0.6, jumpNew: r() < 0.03, glideNew: r() < 0.01, dashNew: r() < 0.02 }, dt); stepSkiff(k, { ...w, up: r() < 0.5, down: r() < 0.5 }, dt); stepPlane(s, { ...f, ...w, up: r() < 0.3, down: r() < 0.3 }, dt);
  for (const b of [p, k, s]) { if (![b.x, b.y, b.z].every(Number.isFinite) || b.y < Math.max(I.terrain(b.x, b.z), b === p ? -2 : -0.5) - 1.6) { if (!bad++) console.log(b === p ? 'you' : b === s ? 'plane' : 'skiff', b.x, b.y, b.z, I.terrain(b.x, b.z)); } b.x = I.nearer(b.x, 0); b.z = I.nearer(b.z, 0); }
}
assert.equal(bad, 0, `${bad} frames inside the land or nowhere`);
for (const q of I.SITES) assert(Math.abs(I.groundAt(q.x, q.z, q.y + 1) - q.y) < 1 || q.y < 0, `${q.id} stands on something`);
console.log(`ok: one jump ${one.toFixed(1)} m, with the jetpack ${jet.toFixed(1)} m, 120,000 random frames`);
