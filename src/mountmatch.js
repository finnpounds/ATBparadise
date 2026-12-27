// Paintball from whatever you ride (Finn, 2026-12-26: "paintball is so awesome. what about boat paintball, horse paintball, flying paintball, etc etc"): the rules,
// with no drawing, so check.mjs plays them. You and four riders on the same sort of mount, everybody for themselves: first to eight, or three minutes; hit, you are
// out for two seconds and ride on. mountpaint.js draws it. The riders only have to be fun ("I don't think that the CPUs have to be like that sophisticated").
import * as world from './world.js';
import { afloat } from './boats.js';
import { pieceAt } from './fishing.js';
import { spotOn, pisteAt } from './pistes.js';
import { newHorse, stepHorse } from './horse.js';
import { passBy } from './throws.js';

// n: how many of them; r: how near a ball has to pass (rider and mount); eye: how high they sit, m; reach: how far they shoot. Guesses, to be felt.
export const MATCH = {
  horse: { n: 4, eye: 2.35, r: 0.75, reach: 38, area: 46 }, boat: { n: 4, eye: 0.98, r: 0.62, reach: 34, area: 60 },
  ski: { n: 4, eye: 1.45, r: 0.62, reach: 36 }, air: { n: 4, eye: -1.1, r: 1.1, reach: 75 },
};
export const TO = 8, TIME = 180, OUT = 2, SAFE = 1.3, BALL = { v: 62, g: 5, life: 1.6 };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createMountMatch({ course: c, skill = 0.4, rand = Math.random, names = [] }) {
  const K = MATCH[c.kind], between = (a, b) => a + (b - a) * rand();
  const M = { kind: c.kind, course: c, t: 0, left: TIME, over: false, players: [], balls: [], events: [], K };
  const me = { me: true, name: 'You', score: 0, out: 0, safe: 0, x: c.x, y: 0, z: c.z, vx: 0, vy: 0, vz: 0 }; M.players.push(me);
  const dry = (x, z) => !world.blocked(x, z, 0, undefined, 1.2) && world.surfaceAt(x, z) !== 'water' && Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 15;
  // Somewhere to be, out of the way of where they are.
  const mid = c.way ? c.way[Math.floor(c.way.length / 2)] : [(c.x + c.end[0] + 0) / 2 + (c.back ? Math.sin(c.heading) * c.back / 2 : 0), (c.z + c.end[1]) / 2 + (c.back ? Math.cos(c.heading) * c.back / 2 : 0)];
  function goal(p) {
    p.goT = between(3, 7);
    if (c.kind === 'air') { const a = rand() * 6.283, r = between(26, 60); p.to = [Math.sin(a) * r, between(-9, 10), Math.cos(a) * r]; return; }     // about you: everybody is sinking
    if (c.kind === 'ski') { p.ahead = between(-9, 26); p.side = between(-0.85, 0.85); return; }
    const near = rand() < 0.5 ? me : { x: mid[0], z: mid[1] }, ok = c.kind === 'boat' ? afloat : dry;
    for (let i = 0; i < 12; i++) { const a = rand() * 6.283, r = between(9, near === me ? 26 : K.area), x = near.x + r * Math.sin(a), z = near.z + r * Math.cos(a); if (ok(x, z) && Math.hypot(x - mid[0], z - mid[1]) < K.area * 1.3) { p.to = [x, z]; return; } }
    p.to = [mid[0], mid[1]];
  }
  for (let i = 0; i < K.n; i++) {
    const p = { name: names[i] ?? `Rider ${i + 1}`, i, score: 0, out: 0, safe: 1.5, look: between(1.5, 3), sharp: between(0.75, 1.2), vx: 0, vy: 0, vz: 0, aim: [0, 0], shot: 9, heading: c.heading + Math.PI };
    if (c.kind === 'horse' || c.kind === 'boat') {
      let at = null; const ok = c.kind === 'boat' ? afloat : dry;
      for (let r = 14; r < 60 && !at; r += 2) for (let k = 0; k < 10 && !at; k++) { const a = (i / K.n + k / 10) * 6.283, x = me.x + r * Math.sin(a), z = me.z + r * Math.cos(a); if (ok(x, z) && M.players.every(q => Math.hypot(q.x - x, q.z - z) > 6)) at = [x, z]; }
      at ??= mid; Object.assign(p, { x: at[0], z: at[1], y: 0 }); if (c.kind === 'horse') { const feet = world.feetAt(null); p.h = newHorse(p.x, p.z, p.heading, world); world.feetAt(feet); } else p.v = 0;
    } else if (c.kind === 'ski') { p.s = 10 + i * 5; p.l = (i % 2 ? 1 : -1) * 3; p.v = 3; const o = spotOn(c.piste, p.s); p.x = o.x - o.uz * p.l; p.z = o.z + o.ux * p.l; p.y = world.height(p.x, p.z); } else { const a = i / K.n * 6.283; Object.assign(p, { x: me.x + 40 * Math.sin(a), y: c.y + 4, z: me.z + 40 * Math.cos(a), v: 11, bank: 0 }); }
    goal(p); M.players.push(p);
  }
  function move(p, dt) {
    if ((p.goT -= dt) <= 0) goal(p);
    const x0 = p.x, y0 = p.y, z0 = p.z;
    if (c.kind === 'horse') {
      const h = p.h; let a = Math.atan2(p.to[0] - h.x, p.to[1] - h.z), far = Math.hypot(p.to[0] - h.x, p.to[1] - h.z); if (far < 4) goal(p);
      for (const q of [0, 0.6, -0.6, 1.2, -1.2, 2, -2]) if (dry(h.x + 5 * Math.sin(a + q), h.z + 5 * Math.cos(a + q))) { a += q; break; }
      const feet = world.feetAt(h.y);                    // how high you are is told again afterwards: under a bridge or on it, the land is asked for you, not for them
      stepHorse(h, { dx: Math.sin(a), dz: Math.cos(a), m: far > 12 ? 1 : 0.65, run: far > 18, jump: false, drift: false, move: false, stomp: false }, dt, world);
      world.feetAt(feet);
      Object.assign(p, { x: h.x, y: h.y, z: h.z, heading: h.heading });
    } else if (c.kind === 'boat') {
      let a = Math.atan2(p.to[0] - p.x, p.to[1] - p.z); if (Math.hypot(p.to[0] - p.x, p.to[1] - p.z) < 3) goal(p);
      for (const q of [0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.6]) if (afloat(p.x + 5 * Math.sin(a + q), p.z + 5 * Math.cos(a + q))) { a += q; break; }
      const d = wrap(a - p.heading); p.heading = wrap(p.heading + clamp(d, -1.1 * dt, 1.1 * dt)); p.v += ((Math.abs(d) > 1 ? 0.7 : 2.1) - p.v) * Math.min(1, dt);
      const x = p.x + Math.sin(p.heading) * p.v * dt, z = p.z + Math.cos(p.heading) * p.v * dt; if (afloat(x, z)) { p.x = x; p.z = z; } else { p.v = 0; p.heading += 1.1 * dt; }
      p.y = pieceAt(p.x, p.z)?.y ?? p.y;
    } else if (c.kind === 'ski') {
      const q = pisteAt(me.x, me.z, [c.piste], 25), s = Math.min(c.piste.len - 6, (q?.s ?? 0) + p.ahead + 6), o = spotOn(c.piste, p.s), wide = p.side > 0 ? o.r : o.l;
      p.v += (clamp((s - p.s) * 0.5 + Math.hypot(me.vx, me.vz), p.s > c.piste.len - 8 ? 0 : 1.5, 17) - p.v) * Math.min(1, dt * 1.4); p.s = Math.min(c.piste.len - 3, p.s + p.v * dt);
      const dl = clamp((p.side * (wide - 1.5) - p.l) * 0.8, -3.4, 3.4) * Math.min(1, p.v / 5); p.l += dl * dt; p.lean = (p.lean ?? 0) + (dl * 0.13 - (p.lean ?? 0)) * Math.min(1, dt * 5);
      p.x = o.x - o.uz * p.l; p.z = o.z + o.ux * p.l; p.y = world.height(p.x, p.z); p.heading = Math.atan2(o.ux, o.uz) - Math.atan2(dl, Math.max(3, p.v)); p.ux = o.ux; p.uz = o.uz;
    } else {
      const to = [me.x + p.to[0], me.y + p.to[1], me.z + p.to[2]], d = wrap(Math.atan2(to[0] - p.x, to[2] - p.z) - p.heading), far = Math.hypot(to[0] - p.x, to[2] - p.z), b = clamp(d * 1.2, -0.75, 0.75); if (far < 8) goal(p);
      p.bank += (b - p.bank) * Math.min(1, dt * 2.5); p.heading = wrap(p.heading + p.bank * 0.85 * dt); p.v += (clamp(9 + far * 0.12, 9.5, 17) - p.v) * Math.min(1, dt);
      p.vyy = (p.vyy ?? 0) + (clamp((to[1] - p.y) * 0.3, -4, 2.5) - (p.vyy ?? 0)) * Math.min(1, dt * 1.5);
      p.x += Math.sin(p.heading) * p.v * dt; p.z += Math.cos(p.heading) * p.v * dt; p.y = Math.max(p.y + p.vyy * dt, world.height(p.x, p.z) + 9);
    }
    if (dt > 0) { p.vx = (p.x - x0) / dt; p.vy = (p.y - y0) / dt; p.vz = (p.z - z0) / dt; }
  }
  const eyeOf = p => p.me ? [p.x, p.y, p.z] : [p.x, p.y + K.eye, p.z], bodyOf = p => p.me ? [p.x, p.y - 0.35, p.z] : [p.x, p.y + K.eye - 0.35, p.z];
  function shootAt(p, dt) {
    p.shot += dt; if (p.out > 0) return;
    let best = null; for (const q of M.players) { if (q === p || q.out > 0 || q.safe > 0) continue; const d = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) * (q.me ? 0.6 : 1) * (q === p.at ? 0.8 : 1); if (d < K.reach && (!best || d < best[1])) best = [q, d]; }
    p.at = best?.[0] ?? null; if (!best) { p.look = Math.max(p.look, 0.5); p.up = false; return; }
    const e = eyeOf(p), b = bodyOf(p.at), t = Math.hypot(b[0] - e[0], b[1] - e[1], b[2] - e[2]) / BALL.v, to = [b[0] + (p.at.vx - 0) * t, b[1] + p.at.vy * t + BALL.g * t * t / 2, b[2] + p.at.vz * t], d = [to[0] - e[0], to[1] - e[1], to[2] - e[2]], l = Math.hypot(...d);
    const yaw = Math.atan2(d[0], d[2]), pitch = Math.asin(d[1] / l); p.up = true;
    p.aim[0] = wrap(p.aim[0] + wrap(yaw - p.aim[0]) * Math.min(1, dt * 7)); p.aim[1] += (pitch - p.aim[1]) * Math.min(1, dt * 7);
    if ((p.look -= dt) > 0 || Math.abs(wrap(yaw - p.aim[0])) > 0.12) return;
    p.burst = (p.burst ?? 0) > 0 ? p.burst - 1 : Math.floor(between(1, 3)); p.look = p.burst > 0 ? 0.28 : between(2.4, 4.6) / p.sharp / (0.75 + 0.6 * skill);
    const wide = (0.17 - 0.1 * skill) * (c.kind === 'air' ? 0.6 : 1) / p.sharp * (p.at.me ? 1 : 0.9), g = () => (rand() + rand() + rand() - 1.5) * wide * 1.6, y = yaw + g(), q = pitch + g();
    M.balls.push({ by: p, x: e[0], y: e[1] - 0.12, z: e[2], vx: Math.sin(y) * Math.cos(q) * BALL.v, vy: Math.sin(q) * BALL.v, vz: Math.cos(y) * Math.cos(q) * BALL.v, t: 0 }); p.shot = 0; M.events.push({ k: 'shot', p });
  }
  // Somebody has been hit: by whom, and it counts.
  M.tag = (p, by) => { if (M.over || p.out > 0 || p.safe > 0 || p === by) return false; p.out = OUT; by.score++; M.events.push({ k: 'out', p, by }); if (by.score >= TO) M.over = true; return true; };
  M.me = me; M.eyeOf = eyeOf; M.bodyOf = bodyOf;
  M.step = (dt, at) => {                               // at: your eyes, { x, y, z }
    if (dt > 0) { me.vx = (at.x - me.x) / dt; me.vy = (at.y - me.y) / dt; me.vz = (at.z - me.z) / dt; if (Math.hypot(me.vx, me.vz) > 60) me.vx = me.vz = me.vy = 0; } Object.assign(me, { x: at.x, y: at.y, z: at.z });
    if (M.over) return; M.t += dt; if ((M.left -= dt) <= 0) M.over = true;
    for (const p of M.players) { if (p.out > 0 && (p.out -= dt) <= 0) { p.out = 0; p.safe = SAFE; M.events.push({ k: 'back', p }); } else if (p.safe > 0) p.safe -= dt; if (!p.me) { move(p, dt); shootAt(p, dt); } }
    for (let i = M.balls.length - 1; i >= 0; i--) {
      const b = M.balls[i], a = [b.x, b.y, b.z]; b.t += dt; b.vy -= BALL.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const q = [b.x, b.y, b.z];
      let gone = b.t > BALL.life; if (!gone && b.y < world.height(b.x, b.z)) { gone = true; M.events.push({ k: 'splat', x: b.x, y: world.height(b.x, b.z), z: b.z, by: b.by }); }
      if (!gone) for (const p of M.players) if (p !== b.by && !(p.out > 0) && passBy(a, q, bodyOf(p)) < (p.me ? 0.5 : K.r)) { M.tag(p, b.by); gone = true; break; }
      if (gone) M.balls.splice(i, 1);
    }
    if (c.kind === 'ski' && (pisteAt(me.x, me.z, [c.piste], 25)?.s ?? 0) > c.piste.len - 12) M.over = true;
  };
  M.table = () => [...M.players].sort((a, b) => b.score - a.score);
  return M;
}
