// The rules without a picture: node tools/check.mjs. Tries the moves, then a long stretch of random ones, and says what broke.
import assert from 'node:assert/strict';
import * as I from '../isle.js';
import { newYou, stepYou, newSkiff, stepSkiff, JET } from '../moves.js';

const idle = { dx: 0, dz: -1, m: 0, sx: 0, sy: 0, jump: false, jumpNew: false, glideNew: false, hook: false, face: null }, go = (p, n, f = () => ({})) => { let top = -1e9; for (let i = 0; i < n; i++) { stepYou(p, { ...idle, ...f(i) }, 1 / 60); top = Math.max(top, p.y); } return top; };
let p = newYou(); go(p, 240, () => ({ m: 1 })); assert(I.START.z - p.z > 25, 'runs');
p = newYou(); const y = p.y, one = go(p, 60, i => ({ jump: true, jumpNew: i === 0 })) - y; assert(one > 1.8 && one < 3.2, `one jump is ${one}`);
p = newYou(); const jet = go(p, 240, i => ({ jump: i < 15 || i > 20, jumpNew: i === 0 || i === 21 })) - y; assert(jet > 8 && jet < 18, `the jetpack climbs ${jet}`); assert(p.grounded, 'and comes down');
p = newYou(); Object.assign(p, { y: 90, grounded: false }); go(p, 150, i => ({ glideNew: i === 1 })); assert(p.air === 'wing' && Math.hypot(p.vx, p.vz) > 15, 'the wings fly'); go(p, 60, i => ({ glideNew: i === 1 })); assert(p.air === 'canopy' && p.vy > -5, 'the canopy floats');

let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647; let bad = 0; p = newYou(); const s = newSkiff(0, 60, 0); let a = 0, w = {};
for (let i = 0; i < 120000; i++) {
  if (i % 40 === 0) { a = r() * 6.3; w = { dx: Math.sin(a), dz: Math.cos(a), m: r(), sx: r() * 2 - 1, sy: r() * 2 - 1 }; }
  stepYou(p, { ...idle, ...w, jump: r() < 0.6, jumpNew: r() < 0.03, glideNew: r() < 0.01 }, 1 / 60); stepSkiff(s, { ...w, up: r() < 0.5, down: r() < 0.5 }, 1 / 60);
  if (![p.x, p.y, p.z, s.x, s.y, s.z].every(Number.isFinite) || p.y > -0.5 && I.terrain(p.x, p.z) !== I.NONE && p.y < I.terrain(p.x, p.z) - 1.5) bad++;
  if (p.y < -90) { const [x, py, z] = p.safe; p = newYou(); Object.assign(p, { x, y: py, z }); }
}
assert.equal(bad, 0, `${bad} frames inside the land or nowhere`);
for (const m of I.MIXERS) assert(I.groundAt(m.x, m.z, 100) !== I.NONE, 'every mixer stands on something');
console.log(`ok: one jump ${one.toFixed(1)} m, with the jetpack ${jet.toFixed(1)} m (${JET.secs} s of fuel), 120,000 random frames`);
