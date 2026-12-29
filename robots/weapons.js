// Seven guns, and all that is in the air because of them. They get better the more they hit, as Ratchet's do.
import { inside, groundAt, NONE, clamp } from './isle.js';
import { createRockets, LOCKS } from './rockets.js';
import * as THREE from 'three';

export const GUN = [
  { name: 'Rivet Popper', gap: 0.105, dmg: 8, speed: 105, reach: 75, tint: 0xffd36b, sound: 'pop', more: ['Two barrels', 'Three barrels'] },
  { name: 'Bloom Lobber', gap: 0.85, dmg: 58, speed: 34, g: 15, r: 5.5, reach: 48, tint: 0xf08fb0, sound: 'thump', kicks: true, more: ['A bigger burst', 'Three seeds at once'] },     // turns paving back to meadow
  { name: 'Tumble Jar', gap: 4.2, dmg: 9, speed: 30, g: 7, r: 11, reach: 48, tint: 0x9f8bff, sound: 'jar', kicks: true, more: ['Wider and longer', 'Wider still, and ready sooner'] },   // pulls robots up into the air
  { name: 'Hubcap Slinger', gap: 1.5, dmg: 42, speed: 46, reach: 55, tint: 0x7fd8e8, sound: 'sling', kicks: true, more: ['Skips to more robots', 'Two hubcaps'] },                       // skips from robot to robot and comes home; caught, it goes again at once
  { name: 'Bee Box', gap: 3.6, dmg: 5, speed: 26, g: 14, reach: 45, tint: 0xf6b93a, sound: 'thump', kicks: true, more: ['More bees', 'A whole hive'] },                                  // they see to the rest
  { name: 'Hen Maker', gap: 1.9, dmg: 45, speed: 38, reach: 50, tint: 0xfff1d6, sound: 'hen', kicks: true, more: ['Hens in bunches', 'Hens for everybody near'] },                       // a robot it hits is a chicken from then on
  { name: 'Rocket Swarm', gap: 3.8, dmg: 17, speed: 50, reach: 80, tint: 0xff6b4a, sound: 'rack', kicks: true, more: ['Eighteen rockets', 'Twenty-four rockets'] },                      // rockets.js: a rack of them at once, over as many robots as it holds
];
const NEXT = [0, 260, 900], rnd = (a, b) => a + Math.random() * (b - a), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), d3 = new THREE.Vector3();
export function createWeapons({ fx, sound, pave, scene }) {
  const mine = [], theirs = [], jars = [], discs = [], bees = [], state = { at: 0, ready: GUN.map(() => 0), xp: GUN.map(() => 0), kick: 0 }; const rockets = createRockets({ fx, sound }), held = []; let buzz = 0, robots = null, hurt = null, up = null;
  const level = n => (state.xp[n] >= NEXT[2] ? 3 : state.xp[n] >= NEXT[1] ? 2 : 1), toNext = n => { const l = level(n); return l === 3 ? 1 : (state.xp[n] - NEXT[l - 1]) / (NEXT[l] - NEXT[l - 1]); };
  function learn(n, dmg) { const was = level(n); state.xp[n] += dmg; if (level(n) > was) up(n, level(n)); }
  function strike(r, n, dmg, away, big) { const did = robots.hit(r, dmg, away, big); if (did) learn(n, did); return did; }
  const looks = (x, y, z, vx, vy, vz, s, long, color) => fx.shots.add({ x, y, z, s, sz: long, color, quat: new THREE.Quaternion().setFromUnitVectors(Z, d3.set(vx, vy, vz).normalize()) });
  function burst(x, y, z, n, r, dmg) {
    fx.glow(x, y, z, r * 0.5, 0xffa8c8, 0.3); fx.ring(x, y, z, r, 0xffd0e0, 0.45); fx.petals(x, y + 0.4, z, 30, 9); fx.puff(x, y, z, 8, 0.8, 0xfff1dc, 6); sound.play('bloom', { x, y, z }); pave.bloom(x, z, r * 0.95, 22);
    for (const b of [...robots.list]) { const [mx, my, mz] = robots.middle(b), dx = mx - x, dy = my - y, dz = mz - z, l = Math.hypot(dx, dy, dz) || 1, near = l - b.r; if (near < r) strike(b, n, dmg * (1 - 0.5 * clamp(near / r, 0, 1)), [dx / l * 13, 9, dz / l * 13], true); }
  }
  const next = s => { let best = 17, to = null; for (const b of robots.list) { if (b === s.last || b.state === 'shut') continue; const [x, y, z] = robots.middle(b), d = Math.hypot(x - s.x, y - s.y, z - s.z) - b.r; if (d < best) { best = d; to = b; } } return to; };
  function hive(x, y, z) { const n = [8, 11, 15][level(4) - 1]; sound.play('hive', { x, y, z }); fx.puff(x, y, z, 5, 0.4, 0xf6dfa4, 4); fx.scrap(x, y, z, 6, 6, [0xb8874a, 0xd9ab63]); for (let i = 0; i < n && bees.length < 40; i++) bees.push({ i, x, y: y + 0.3, z, vx: rnd(-9, 9), vy: rnd(3, 11), vz: rnd(-9, 9), t: rnd(4, 5.2), w: rnd(0, 6), off: 0, look: 0, to: null }); }
  function henned(x, y, z, hit) {                                  // the one it hit, and with practice the ones beside it
    const wide = [0, 4.5, 8][level(5) - 1]; fx.ring(x, y, z, Math.max(1.5, wide), 0xfff1d6, 0.4); fx.petals(x, y, z, 14, 6); if (!hit) fx.puff(x, y, z, 4, 0.3);
    for (const b of [...robots.list]) { const [mx, my, mz] = robots.middle(b); if (b !== hit && Math.hypot(mx - x, my - y, mz - z) - b.r > wide) continue; if (b.site || b.big) strike(b, 5, GUN[5].dmg, null); else { learn(5, b.full); robots.hen(b); } }
  }
  return {
    GUN, state, level, learn, toNext, rockets, held, mine, theirs, jars, discs, bees,
    link(r, h, u) { robots = r; hurt = h; up = u; rockets.link(r, (b, dmg, away) => strike(b, 6, dmg, away)); }, ready: n => clamp(1 - state.ready[n] / GUN[n].gap, 0, 1),
    pick(n) { state.at = (n + GUN.length) % GUN.length; }, enemy(s) { s.t = 7; theirs.push(s); },
    // The robots the rack holds: those well before you and in sight, the nearest to the ring first. seen(r): is it in the open?
    hold(eye, fwd, mark, seen) {
      const was = [...held]; held.length = 0; if (state.at !== 6) return held; const near = [];
      for (const r of robots.list) { if (r.state === 'shut') continue; const [x, y, z] = robots.middle(r), dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, d = Math.hypot(dx, dy, dz); if (d > GUN[6].reach) continue; const a = Math.acos(clamp((dx * fwd.x + dy * fwd.y + dz * fwd.z) / d, -1, 1)) - r.r / d; if (a < 0.34) near.push({ r, a: r === mark ? -1 : a - (was.includes(r) ? 0.05 : 0) }); }
      for (const { r } of near.sort((a, b) => a.a - b.a)) { if (held.length === LOCKS) break; if (seen(r)) held.push(r); } if (held.some(r => !was.includes(r))) sound.play('lock'); return held;
    },
    // from: the muzzle; to: the point aimed at; mark: the robot it is on, if any; carry: your own speed
    fire(from, to, carry, mark) {
      const n = state.at, G = GUN[n], l = level(n); if (state.ready[n] > 0) return false; state.ready[n] = G.gap * (n === 2 || n === 5 ? 1 - 0.18 * (l - 1) : n === 1 ? 1 - 0.12 * (l - 1) : 1); state.kick = n ? 1 : 0.45;
      let dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z; const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d; fx.glow(from.x, from.y, from.z, n ? 0.6 : 0.32, G.tint, 0.09); sound.play(G.sound); if (n === 6) { rockets.fire(from, to, carry, [...held], [12, 18, 24][l - 1], G.dmg); return true; } if (n === 3) { for (let i = 0; i < (l === 3 ? 2 : 1); i++) { const a = Math.atan2(dx, dz) + i * 0.2, h = Math.hypot(dx, dz); discs.push({ x: from.x, y: from.y, z: from.z, vx: Math.sin(a) * h * G.speed, vy: dy * G.speed, vz: Math.cos(a) * h * G.speed, t: G.reach / G.speed, left: [3, 6, 7][l - 1], to: null, last: null, hits: 0 }); } return true; }
      const many = n === 0 ? l : n === 1 && l === 3 ? 3 : 1, a0 = Math.atan2(dx, dz); for (let i = 0; i < many; i++) {
        const off = (i - (many - 1) / 2) * (n ? 0.16 : 0.035), jitter = n ? 0 : 0.008, a = a0 + off + rnd(-jitter, jitter), h = Math.hypot(dx, dz), t = d / G.speed;
        const s = { n, x: from.x, y: from.y, z: from.z, vx: Math.sin(a) * h * G.speed, vy: dy * G.speed + rnd(-jitter, jitter) * G.speed, vz: Math.cos(a) * h * G.speed, t: G.g ? 4 : G.reach / G.speed, g: G.g ?? 0, mark: n ? null : mark }; if (G.g) s.vy += G.g * Math.min(t, 1.5) / 2; mine.push(s);
      } return true;
    },
    update(dt, you) {
      for (let i = 0; i < GUN.length; i++) state.ready[i] = Math.max(0, state.ready[i] - dt); state.kick = Math.max(0, state.kick - dt * 6); rockets.update(dt);
      for (let i = mine.length; i--;) {
        const s = mine[i], G = GUN[s.n], steps = Math.max(1, Math.ceil(G.speed * dt / 0.9)), h = dt / steps; let done = (s.t -= dt) < 0;
        if (s.mark?.alive) { const [mx, my, mz] = robots.middle(s.mark), dx = mx - s.x, dy = my - s.y, dz = mz - s.z, l = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, 2.5 * dt); if ((dx * s.vx + dy * s.vy + dz * s.vz) / l > 0.9 * G.speed) { s.vx += (dx / l * G.speed - s.vx) * k; s.vy += (dy / l * G.speed - s.vy) * k; s.vz += (dz / l * G.speed - s.vz) * k; } }
        for (let j = 0; j < steps && !done; j++) {
          s.vy -= s.g * h; s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h;
          const b = robots.list.find(b => robots.touches(b, s.x, s.y, s.z, 0.2));
          if (b && s.n === 0) { const v = G.speed; strike(b, 0, G.dmg, [s.vx / v * 2.2, 0.6, s.vz / v * 2.2]); fx.glow(s.x, s.y, s.z, 0.45, 0xfff0b0, 0.1); if (Math.random() < 0.4) fx.scrap(s.x, s.y, s.z, 1, 4); done = true; }
          else if (b || inside(s.x, s.y, s.z)) {
            const x = s.x - s.vx * h, y = s.y - s.vy * h, z = s.z - s.vz * h; done = true; if (s.n === 0) { fx.puff(x, y, z, 1, 0.18, 0xe8dcc6, 1); fx.glow(x, y, z, 0.2, 0xffd36b, 0.08); } else if (s.n === 4) hive(x, y, z); else if (s.n === 5) henned(x, y, z, b); else if (s.n === 1) burst(x, y, z, 1, G.r * (level(1) > 1 ? 1.25 : 1), G.dmg * (1 + 0.25 * (level(1) - 1)));
            else if (s.n === 2) { const g = groundAt(x, z, y + 1); jars.push({ x, y: (g !== NONE && y - g < 4 ? g : y - 2) + 4.2, z, t: 0, life: 2.8 + 0.6 * level(2), r: G.r + 1.5 * level(2) }); sound.play('well', s); fx.ring(x, y, z, 6, 0x9f8bff, 0.5); }
          }
        }
        if (done) { if (s.n === 4 && s.t < 0) hive(s.x, s.y, s.z); mine.splice(i, 1); continue; } if (s.n === 5 && Math.random() < 50 * dt) fx.petals(s.x, s.y, s.z, 1, 1);
        looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.n ? 0.42 : 0.11, s.n ? 0.42 : 1.5, G.tint);
      }
      for (let i = discs.length; i--;) {                           // straight out, on from one robot to the next, and back to your hand
        const s = discs[i], V = GUN[3].speed; s.t -= dt; if (s.to && !s.to.alive) s.to = next(s); if (!s.to && s.last && !s.home) s.home = true; if (s.t < 0) s.home = true; s.age = (s.age ?? 0) + dt;
        const aim = s.home ? [you.x, you.y + 1.2, you.z] : s.to ? robots.middle(s.to) : null; if (aim) { const dx = aim[0] - s.x, dy = aim[1] - s.y, dz = aim[2] - s.z, l = Math.hypot(dx, dy, dz) || 1, v = V + (s.home ? 14 + 20 * Math.max(0, s.age - 1.5) : 0), k = 1 - Math.exp(-14 * dt); s.vx += (dx / l * v - s.vx) * k; s.vy += (dy / l * v - s.vy) * k; s.vz += (dz / l * v - s.vz) * k; if (s.home && l < 1.6 + v * dt) { state.ready[3] = Math.min(state.ready[3], 0.12); sound.play('catch', null, 0.7); fx.glow(s.x, s.y, s.z, 0.6, 0x7fd8e8, 0.12); discs.splice(i, 1); continue; } }
        const steps = Math.max(1, Math.ceil(V * dt / 0.8)), h = dt / steps; for (let j = 0; j < steps; j++) {
          s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h; if (!s.home && inside(s.x, s.y, s.z)) { s.x -= s.vx * h; s.y -= s.vy * h; s.z -= s.vz * h; fx.scrap(s.x, s.y, s.z, 2, 5); sound.play('clang', s, 0.5); s.home = true; break; }
          const b = robots.list.find(b => b !== s.last && robots.touches(b, s.x, s.y, s.z, 0.5)); if (!b) continue;
          const v = Math.hypot(s.vx, s.vy, s.vz) || 1; strike(b, 3, GUN[3].dmg * (s.home ? 0.6 : 1), [s.vx / v * 7, 4, s.vz / v * 7]); fx.glow(s.x, s.y, s.z, 1, 0xdff8ff, 0.12); fx.scrap(s.x, s.y, s.z, 3, 6); sound.play('ricochet', s, 0.9 + 0.1 * s.hits); s.last = b; if (!s.home) { s.hits++; s.to = --s.left > 0 ? next(s) : null; s.t = 1.4; if (!s.to) s.home = true; } break;
        }
        looks(s.x, s.y, s.z, 0, 1, 0, 0.8, 0.14, 0xc9d2d8); looks(s.x, s.y + 0.05, s.z, 0, 1, 0, 0.36, 0.16, 0x7fd8e8); looks(s.x - s.vx * 0.02, s.y - s.vy * 0.02, s.z - s.vz * 0.02, s.vx, s.vy, s.vz, 0.14, 1.6, 0x9fe6f0);
      }
      for (let i = bees.length; i--;) {                            // each picks somebody, stings, backs off, stings again
        const s = bees[i]; s.t -= dt; s.w += dt * 9; if (s.t < 0) { if (Math.random() < 0.3) fx.petals(s.x, s.y, s.z, 1, 1); bees.splice(i, 1); continue; } s.off -= dt; s.look -= dt;
        if (!s.to?.alive || s.look < 0) { s.look = 1; let best = 32; s.to = null; for (const b of robots.list) { if (b.state === 'shut') continue; const [x, y, z] = robots.middle(b), d = Math.hypot(x - s.x, y - s.y, z - s.z) - b.r + (s.i % 4) * (b.site ? 2 : 0); if (d < best) { best = d; s.to = b; } } }
        const [tx, ty, tz] = s.to ? robots.middle(s.to) : [you.x + Math.sin(s.w * 0.3) * 3, you.y + 2.4, you.z + Math.cos(s.w * 0.3) * 3], dx = tx - s.x, dy = ty - s.y, dz = tz - s.z, l = Math.hypot(dx, dy, dz) || 1, away = s.off > 0 ? -0.6 : 1, k = 1 - Math.exp(-6 * dt);
        s.vx += (dx / l * 19 * away + Math.sin(s.w + s.i) * 6 - s.vx) * k; s.vy += (dy / l * 19 * away + Math.cos(s.w * 1.3 + s.i) * 6 - s.vy) * k; s.vz += (dz / l * 19 * away + Math.sin(s.w * 0.8 + s.i * 2) * 6 - s.vz) * k; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        if (s.to && s.off <= 0 && l < s.to.r + 0.45) { strike(s.to, 4, GUN[4].dmg, [dx / l * 1.5, 0.5, dz / l * 1.5]); s.off = 0.45; if (!s.to.site) s.to.wait = Math.max(s.to.wait, 0.5); fx.glow(s.x, s.y, s.z, 0.3, 0xffe08a, 0.08); }
        looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.26, 0.4, 0xf6b93a); const v = Math.hypot(s.vx, s.vy, s.vz) || 1; looks(s.x - s.vx / v * 0.1, s.y - s.vy / v * 0.1, s.z - s.vz / v * 0.1, s.vx, s.vy, s.vz, 0.28, 0.1, 0x2a2430);
      }
      if (bees.length && (buzz -= dt) < 0) { buzz = 0.16; sound.play('bees', bees[0], Math.min(1, bees.length / 10)); }
      for (let i = jars.length; i--;) {                            // a well: round and up they go, and out they are thrown
        const w = jars[i]; w.t += dt; const over = w.t >= w.life; if (Math.random() < 40 * dt) { const a = rnd(0, 6.28), r = w.r * rnd(0.3, 0.7); fx.glow(w.x + Math.cos(a) * r, w.y + rnd(-3, 2), w.z + Math.sin(a) * r, 0.25, 0x9f8bff, 0.4); }
        const p = 1 + 0.15 * Math.sin(w.t * 14); looks(w.x, w.y, w.z, 0, 0, 1, 1.5 * p, 1.5 * p, 0x7a63f0); looks(w.x, w.y, w.z, 0, 1, 0, 0.9, 0.9 * p, 0xe8e2ff);
        for (const b of [...robots.list]) { if (b.site || b.big || !b.alive) continue; const [mx, my, mz] = robots.middle(b), dx = w.x - mx, dy = w.y - my, dz = w.z - mz, l = Math.hypot(dx, dy, dz) || 1; if (l > w.r + 1) continue;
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
