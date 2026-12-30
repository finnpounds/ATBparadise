// The Rocket Swarm: a rack of little rockets that go all at once, each by a way of its own, and all get there.
// A rocket is not steered; it rides a curve from where it left to where its robot is now, with its own trick laid on top. So the paths can be as wild as you like and still end at the robot.
import * as THREE from 'three';
import { inside, groundAt, NONE, clamp } from './planet.js';

const rnd = (a, b) => a + Math.random() * (b - a), Z = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3(), look = (x, y, z) => new THREE.Quaternion().setFromUnitVectors(Z, dir.set(x, y, z).normalize());
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const WAYS = ['screw', 'wide', 'over', 'snake', 'late'], MOST = 72;
export const LOCKS = 8;                                            // robots it can hold at once

export function createRockets({ fx, sound }) {
  const list = [], queue = []; let robots = null, land = null, side = 1;
  // Where s is, a part u of the way along.
  function at(s, u, out) {
    const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u, p = s.p, e = s.end, env = Math.sin(Math.PI * u) * smooth(u / 0.18);
    let r = 0, w = 0; if (s.way === 'screw') { r = s.wide * env; w = s.turn + u * s.turns * 6.283; } else if (s.way === 'snake') { r = s.wide * 1.5 * env * Math.sin(u * s.turns * 6.283); w = s.turn; }
    const cw = Math.cos(w) * r, sw = Math.sin(w) * r;
    for (let i = 0; i < 3; i++) out[i] = a * p[i] + b * (p[i] + s.out[i]) + c * (e[i] + s.in[i]) + d * e[i] + s.right[i] * cw + s.up[i] * sw;
    if (u < 0.88) { const g = groundAt(out[0], out[2], out[1] + 4); if (g !== NONE && out[1] < g + 0.7) out[1] = g + 0.7; }   // skims the grass rather than dig in
    return out;
  }
  // A new curve from p, leaving along `along`, to its robot (or to the point aimed at).
  function plan(s, p, along) {
    const e = s.to?.alive ? robots.middle(s.to) : s.end, to = e.map((c, i) => c - p[i]), far = Math.hypot(...to), f = unit(to); s.p = [...p]; s.end = [...e]; s.u = 0;
    s.right = unit(cross(Math.abs(f[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], f)); s.up = cross(f, s.right);
    const L = Math.max(far, 9), w = s.turn, k = { screw: 0.15, wide: 0.75, over: 0.3, snake: 0.15, late: 0.6 }[s.way], x = s.way === 'over' ? s.flip * 0.3 : s.way === 'wide' ? s.flip : Math.cos(w), y = s.way === 'over' ? 1.6 : s.way === 'wide' ? 0.35 : Math.abs(Math.sin(w)) * 0.8 + 0.1;
    s.out = along.map(c => c * Math.min(L * (s.way === 'late' ? 0.7 : 0.45), 24)); s.in = f.map((c, i) => -c * L * 0.28 + (s.right[i] * x + s.up[i] * y) * Math.min(L, 34) * k);
  }
  function burst(s, x, y, z) {
    fx.glow(x, y, z, 1.1, 0xff9a4a, 0.2); fx.glow(x, y, z, 0.5, 0xfff3d0, 0.1); fx.puff(x, y, z, 2, 0.4, 0xfff1dc, 3); if (Math.random() < 0.5) fx.scrap(x, y, z, 2, 6); sound.play('pow', { x, y, z }, rnd(0.8, 1.1));
    for (const b of [...robots.list]) { const near = robots.touches(b, x, y, z, 0.9) ? 1 : robots.touches(b, x, y, z, 2.4) ? 0.5 : 0; if (near) { const [mx, , mz] = robots.middle(b), l = Math.hypot(mx - x, mz - z) || 1; land(b, s.dmg * near, [(mx - x) / l * 4, 2.5, (mz - z) / l * 4]); } }
  }
  const nearest = (x, y, z, far) => { let best = far, to = null; for (const b of robots.list) { if (b.state === 'shut') continue; const [mx, my, mz] = robots.middle(b), d = Math.hypot(mx - x, my - y, mz - z); if (d < best) { best = d; to = b; } } return to; }, here = [0, 0, 0], there = [0, 0, 0];
  return {
    list, link(r, hit) { robots = r; land = hit; },
    // from: the muzzle, which moves with you while they leave; to: the point aimed at; locks: the robots held
    fire(from, to, carry, locks, n, dmg) { for (let i = 0; i < n; i++) queue.push({ from, to: { x: to.x + rnd(-3, 3), y: to.y + rnd(-1, 1.5), z: to.z + rnd(-3, 3) }, carry, mark: locks.length ? locks[i % locks.length] : null, wait: i * 0.03, way: WAYS[(i + Math.floor(i / 5)) % WAYS.length], dmg }); },
    update(dt) {
      for (let i = queue.length; i--;) {
        const q = queue[i]; if ((q.wait -= dt) > 0) continue; queue.splice(i, 1); if (list.length >= MOST) continue; side = -side;
        const { x, y, z } = q.from, f = unit([q.to.x - x, q.to.y - y, q.to.z - z]), r = unit(cross([0, 1, 0], f)), fan = rnd(0.15, 0.75) * side, up = rnd(0.3, 0.95), along = unit(f.map((c, j) => c + r[j] * fan + (j === 1 ? up : 0)));
        const s = { to: q.mark?.alive ? q.mark : nearest(q.to.x, q.to.y, q.to.z, 14), end: [q.to.x, q.to.y, q.to.z], way: q.way, flip: side, turn: rnd(0, 6.28), turns: rnd(1.6, 3.2) * side, wide: rnd(1, 2.6), v: 20 + Math.hypot(q.carry.vx, q.carry.vy, q.carry.vz) * 0.8, top: rnd(46, 62), t: 0, puff: 0, dmg: q.dmg };
        plan(s, [x, y, z], along); s.x = x; s.y = y; s.z = z; s.tail = [x, y, z]; list.push(s); fx.glow(x, y, z, 0.3, 0xffc27a, 0.07); if (i % 3 === 0) fx.puff(x, y, z, 1, 0.2, 0xf4efe6, 2); sound.play('rocket', { x, y, z }, rnd(0.85, 1.15));
      }
      for (let i = list.length; i--;) {
        const s = list[i]; s.t += dt; s.v = Math.min(s.top, s.v + 55 * dt);
        if (s.to && !s.to.alive) { s.to = nearest(s.x, s.y, s.z, 26); if (s.to) plan(s, [s.x, s.y, s.z], s.going ?? [0, 1, 0]); }   // that one is gone: on to the next
        if (s.to) { const m = robots.middle(s.to); for (let j = 0; j < 3; j++) s.end[j] = m[j]; }
        let done = s.t > 5, left = s.v * dt; const steps = Math.max(1, Math.ceil(left / 0.8)); left /= steps;
        for (let k = 0; k < steps && !done; k++) {
          at(s, s.u, here); const du = 0.01, pace = Math.hypot(...at(s, Math.min(1, s.u + du), there).map((c, j) => c - here[j])) / du; s.u += left / Math.max(pace, 6); const p = at(s, Math.min(1, s.u), there), g = [p[0] - s.x, p[1] - s.y, p[2] - s.z]; if (Math.hypot(...g) > 0.001) s.going = unit(g); [s.x, s.y, s.z] = p;
          done = s.u >= 1 || s.t > 0.15 && (!!s.to && robots.touches(s.to, s.x, s.y, s.z, 0.3) || inside(s.x, s.y, s.z));
        }
        const g = s.going ?? [0, 0, 1], q = look(...g);
        if ((s.puff -= dt) <= 0 || done) { const [a, b, c] = s.tail, dx = s.x - a, dy = s.y - b, dz = s.z - c, l = Math.hypot(dx, dy, dz); s.puff = 0.03; if (l > 0.05) fx.trails.add({ x: a + dx / 2, y: b + dy / 2, z: c + dz / 2, s: 0.01, s0: rnd(0.055, 0.095), sz: l * 1.08, quat: look(dx, dy, dz), t: 0, color: 0xffffff }); s.tail = [s.x, s.y, s.z]; }
        if (done) { burst(s, s.x, s.y, s.z); list.splice(i, 1); continue; }
        fx.shots.add({ x: s.x, y: s.y, z: s.z, s: 0.26, sz: 0.85, color: 0xfff1d6, quat: q }); fx.shots.add({ x: s.x + g[0] * 0.3, y: s.y + g[1] * 0.3, z: s.z + g[2] * 0.3, s: 0.2, sz: 0.42, color: 0xe8452f, quat: q }); fx.shots.add({ x: s.x - g[0] * 0.6, y: s.y - g[1] * 0.6, z: s.z - g[2] * 0.6, s: 0.3, sz: rnd(0.7, 1.1), color: 0xffb648, quat: q });
      }
    },
  };
}
