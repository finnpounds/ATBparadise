// Three guns, and all that is in the air because of them. They get better the more they hit, as Ratchet's do.
import { inside, groundAt, NONE, clamp } from './isle.js';
import * as THREE from 'three';

export const GUN = [
  { name: 'Rivet Popper', gap: 0.105, dmg: 8, speed: 105, reach: 75, tint: 0xffd36b, note: 'fast and straight' },
  { name: 'Bloom Lobber', gap: 0.85, dmg: 58, speed: 34, g: 15, r: 5.5, reach: 48, tint: 0xf08fb0, note: 'bursts, and turns paving back to meadow' },
  { name: 'Tumble Jar', gap: 4.2, dmg: 9, speed: 30, g: 7, r: 11, reach: 48, tint: 0x9f8bff, note: 'pulls robots up into the air' },
];
const NEXT = [0, 260, 900], rnd = (a, b) => a + Math.random() * (b - a), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), d3 = new THREE.Vector3();
export function createWeapons({ fx, sound, pave, scene }) {
  const mine = [], theirs = [], jars = [], state = { at: 0, ready: [0, 0, 0], xp: [0, 0, 0], kick: 0 }; let robots = null, hurt = null, up = null;
  const level = n => (state.xp[n] >= NEXT[2] ? 3 : state.xp[n] >= NEXT[1] ? 2 : 1), toNext = n => { const l = level(n); return l === 3 ? 1 : (state.xp[n] - NEXT[l - 1]) / (NEXT[l] - NEXT[l - 1]); };
  function learn(n, dmg) { const was = level(n); state.xp[n] += dmg; if (level(n) > was) up(n, level(n)); }
  function strike(r, n, dmg, away, big) { const did = robots.hit(r, dmg, away, big); if (did) learn(n, did); return did; }
  const looks = (x, y, z, vx, vy, vz, s, long, color) => fx.shots.add({ x, y, z, s, sz: long, color, quat: new THREE.Quaternion().setFromUnitVectors(Z, d3.set(vx, vy, vz).normalize()) });
  function burst(x, y, z, n, r, dmg) {
    fx.glow(x, y, z, r * 0.5, 0xffa8c8, 0.3); fx.ring(x, y, z, r, 0xffd0e0, 0.45); fx.petals(x, y + 0.4, z, 30, 9); fx.puff(x, y, z, 8, 0.8, 0xfff1dc, 6); sound.play('bloom', { x, y, z }); pave.bloom(x, z, r * 0.95, 22);
    for (const b of [...robots.list]) { const [mx, my, mz] = robots.middle(b), dx = mx - x, dy = my - y, dz = mz - z, l = Math.hypot(dx, dy, dz) || 1, near = l - b.r; if (near < r) strike(b, n, dmg * (1 - 0.5 * clamp(near / r, 0, 1)), [dx / l * 13, 9, dz / l * 13], true); }
  }
  return {
    GUN, state, level, toNext, mine, theirs, jars,
    link(r, h, u) { robots = r; hurt = h; up = u; }, ready: n => clamp(1 - state.ready[n] / GUN[n].gap, 0, 1),
    pick(n) { state.at = (n + GUN.length) % GUN.length; }, enemy(s) { s.t = 7; theirs.push(s); },
    // from: the muzzle; to: the point aimed at; mark: the robot it is on, if any; carry: your own speed
    fire(from, to, carry, mark) {
      const n = state.at, G = GUN[n], l = level(n); if (state.ready[n] > 0) return false; state.ready[n] = G.gap * (n === 2 ? 1 - 0.18 * (l - 1) : n === 1 ? 1 - 0.12 * (l - 1) : 1); state.kick = n ? 1 : 0.45;
      let dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z; const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d; fx.glow(from.x, from.y, from.z, n ? 0.6 : 0.32, G.tint, 0.09); sound.play(['pop', 'thump', 'jar'][n]);
      const many = n === 0 ? l : n === 1 && l === 3 ? 3 : 1; for (let i = 0; i < many; i++) {
        const off = (i - (many - 1) / 2) * (n ? 0.16 : 0.035), jitter = n ? 0 : 0.008, a = Math.atan2(dx, dz) + off + rnd(-jitter, jitter), h = Math.hypot(dx, dz), t = d / G.speed;
        const s = { n, x: from.x, y: from.y, z: from.z, vx: Math.sin(a) * h * G.speed, vy: dy * G.speed + rnd(-jitter, jitter) * G.speed, vz: Math.cos(a) * h * G.speed, t: G.g ? 4 : G.reach / G.speed, g: G.g ?? 0, mark: n ? null : mark }; if (G.g) s.vy += G.g * Math.min(t, 1.5) / 2; mine.push(s);
      } return true;
    },
    update(dt, you) {
      for (let i = 0; i < 3; i++) state.ready[i] = Math.max(0, state.ready[i] - dt); state.kick = Math.max(0, state.kick - dt * 6);
      for (let i = mine.length; i--;) {
        const s = mine[i], G = GUN[s.n], steps = Math.max(1, Math.ceil(G.speed * dt / 0.9)), h = dt / steps; let done = (s.t -= dt) < 0;
        if (s.mark?.alive) { const [mx, my, mz] = robots.middle(s.mark), dx = mx - s.x, dy = my - s.y, dz = mz - s.z, l = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, 7 * dt); if ((dx * s.vx + dy * s.vy + dz * s.vz) / l > 0.9 * G.speed) { s.vx += (dx / l * G.speed - s.vx) * k; s.vy += (dy / l * G.speed - s.vy) * k; s.vz += (dz / l * G.speed - s.vz) * k; } }
        for (let j = 0; j < steps && !done; j++) {
          s.vy -= s.g * h; s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h;
          const b = robots.list.find(b => { const [mx, my, mz] = robots.middle(b), r = b.r + 0.2; return (mx - s.x) ** 2 + ((my - s.y) * (b.site && b.kind === 'mixer' ? 0.75 : 1)) ** 2 + (mz - s.z) ** 2 < r * r; });
          if (b && s.n === 0) { const v = G.speed; strike(b, 0, G.dmg, [s.vx / v * 2.2, 0.6, s.vz / v * 2.2]); fx.glow(s.x, s.y, s.z, 0.45, 0xfff0b0, 0.1); if (Math.random() < 0.4) fx.scrap(s.x, s.y, s.z, 1, 4); done = true; }
          else if (b || inside(s.x, s.y, s.z)) {
            const x = s.x - s.vx * h, y = s.y - s.vy * h, z = s.z - s.vz * h; done = true; if (s.n === 0) { fx.puff(x, y, z, 1, 0.18, 0xe8dcc6, 1); fx.glow(x, y, z, 0.2, 0xffd36b, 0.08); } else if (s.n === 1) burst(x, y, z, 1, G.r * (level(1) > 1 ? 1.25 : 1), G.dmg * (1 + 0.25 * (level(1) - 1)));
            else { const g = groundAt(x, z, y + 1); jars.push({ x, y: (g !== NONE && y - g < 4 ? g : y - 2) + 4.2, z, t: 0, life: 2.8 + 0.6 * level(2), r: G.r + 1.5 * level(2) }); sound.play('well', s); fx.ring(x, y, z, 6, 0x9f8bff, 0.5); }
          }
        }
        if (done) { mine.splice(i, 1); continue; }
        looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.n ? 0.42 : 0.11, s.n ? 0.42 : 1.5, G.tint);
      }
      for (let i = jars.length; i--;) {                            // a well: round and up they go, and out they are thrown
        const w = jars[i]; w.t += dt; const over = w.t >= w.life; if (Math.random() < 40 * dt) { const a = rnd(0, 6.28), r = w.r * rnd(0.3, 0.7); fx.glow(w.x + Math.cos(a) * r, w.y + rnd(-3, 2), w.z + Math.sin(a) * r, 0.25, 0x9f8bff, 0.4); }
        const p = 1 + 0.15 * Math.sin(w.t * 14); looks(w.x, w.y, w.z, 0, 0, 1, 1.5 * p, 1.5 * p, 0x7a63f0); looks(w.x, w.y, w.z, 0, 1, 0, 0.9, 0.9 * p, 0xe8e2ff);
        for (const b of [...robots.list]) { if (b.site || !b.alive) continue; const [mx, my, mz] = robots.middle(b), dx = w.x - mx, dy = w.y - my, dz = w.z - mz, l = Math.hypot(dx, dy, dz) || 1; if (l > w.r + 1) continue;
          if (over) { strike(b, 2, 26, [-dx / l * 16, 10, -dz / l * 16], true); continue; } b.stun = Math.max(b.stun, 0.5); b.toss = true; b.held = true; b.spin = 5; const k = 1 - Math.exp(-5 * dt), pull = Math.min(15, l * 4); b.vx += (dx / l * pull - dz / l * 7 - b.vx) * k; b.vy += (dy / l * pull - b.vy) * k; b.vz += (dz / l * pull + dx / l * 7 - b.vz) * k; strike(b, 2, GUN[2].dmg * dt, null); b.flash = Math.min(b.flash, 0.25); }
        if (over) { fx.ring(w.x, w.y, w.z, w.r, 0xcabfff, 0.4); fx.glow(w.x, w.y, w.z, 4, 0x9f8bff, 0.3); sound.play('boom', w, 0.8); jars.splice(i, 1); }
      }
      for (let i = theirs.length; i--;) {
        const s = theirs[i]; s.t -= dt; if (s.g) s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; let done = s.t < 0; const dx = you.x - s.x, dy = you.y + 0.95 - s.y, dz = you.z - s.z, d = Math.hypot(dx, dy * 0.75, dz);
        if (!done && !s.gob && d < you.wide + 0.25) { hurt(s.dmg, s.vx * 0.25, 2, s.vz * 0.25); fx.puff(s.x, s.y, s.z, 4, 0.3, 0xffb27a, 3); done = true; }
        else if (!done && inside(s.x, s.y, s.z)) { done = true; if (s.gob) { fx.puff(s.x, s.y + 0.3, s.z, 9, 0.8, 0xa9adb3, 6); fx.scrap(s.x, s.y + 0.4, s.z, 6, 6, [0x8d949e, 0x6f767f]); sound.play('splat', s); pave.lay(s.x, s.z, 3.6); if (Math.hypot(dx, dy, dz) < 3.6) hurt(s.dmg, -dx * -3, 8, -dz * -3); } else fx.puff(s.x, s.y, s.z, 2, 0.2, 0xffb27a); }
        if (done) { theirs.splice(i, 1); continue; } looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.gob ? 1.1 : 0.55, s.gob ? 1.1 : 0.7, s.gob ? 0x9da2a9 : 0xff7a3c); if (!s.gob) looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.34, 0.74, 0xfff0c0);
      }
    },
    drawn() { fx.shots.step(() => true); fx.shots.list.length = 0; },
  };
}
