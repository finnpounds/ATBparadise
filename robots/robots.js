// The robots: pavers that roll at you, buzzers that shoot from the air, hoppers that come down on you, flaggers behind their signs, blimps overhead, the mixers that make them, and the Works. What they do; actors.js has how they look.
import { groundAt, terrain, blocked, cast, MIXERS, WORKS, PEAK, NONE, clamp, onIsle } from './isle.js';
import { SHAPES, createHen } from './actors.js';
import * as THREE from 'three';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
const KIND = { paver: { hp: 60, bolts: 9, walks: true }, buzzer: { hp: 34, bolts: 6 }, hopper: { hp: 48, bolts: 8, walks: true }, flagger: { hp: 80, bolts: 12, walks: true }, blimp: { hp: 420, bolts: 45, big: true }, mixer: { hp: 700, bolts: 34 }, core: { hp: 1800, bolts: 90 } };
const MOST = 16, AWAKE = 140;                                    // sent out by the machines at once; metres off that the others sleep
const HENS = 24;
export function createRobots({ scene, fx, shots, pave, sound, hurt, dead, say }) {
  const list = [], keep = { paver: [], buzzer: [], hopper: [], flagger: [], blimp: [] };
  function add(kind, x, y, z, more) {
    const a = keep[kind]?.pop() ?? SHAPES[kind](); a.root.visible = true; if (!a.root.parent) scene.add(a.root); a.root.scale.setScalar(1); if (a.sign) a.sign.visible = true;
    const r = { kind, a, x, y, z, vx: 0, vy: 0, vz: 0, heading: rnd(-3, 3), hp: KIND[kind].hp, full: KIND[kind].hp, t: rnd(0, 9), state: 'roam', wait: rnd(0.5, 2), flash: 0, stun: 0, toss: false, spin: 0, born: 0, alive: true, r: a.r, mid: a.mid, tall: a.tall, walks: !!KIND[kind].walks, big: !!KIND[kind].big, sign: kind === 'flagger', ...more }; a.mat.emissiveIntensity = 0; list.push(r); return r;
  }
  const machines = MIXERS.map(m => add('mixer', m.x, m.y, m.z, { site: m, state: 'on', wait: 3, heading: Math.atan2(4 - m.x, 60 - m.z), make: 2, name: m.name })), core = add('core', WORKS.core.x, WORKS.core.y, WORKS.core.z, { site: WORKS, state: 'shut', heading: 0, wait: 2, make: 3, name: 'the Works' });
  const moving = () => list.filter(r => r.alive && r.site === undefined), middle = r => [r.x, r.y + r.mid, r.z];
  function gone(r) { r.alive = false; r.a.root.visible = false; list.splice(list.indexOf(r), 1); keep[r.kind]?.push(r.a); }
  // away: which way it was hit, [x, y, z] with its push
  const touches = (r, x, y, z, more) => { const [mx, my, mz] = middle(r); return r.kind === 'mixer' ? y > r.y - 0.5 && y < r.y + 7.2 && Math.hypot(x - mx, z - mz) < 3.15 + more : Math.hypot(x - mx, y - my, z - mz) < r.r + more; };   // a mixer is hit from its feet up
  function hit(r, dmg, away, big = false) {
    if (!r.alive) return 0; if (r.state === 'shut') { r.ding = 0.2; sound.play('ding', r, 0.6); return 0; }
    if (r.sign && !r.stun && !big && away && away[0] * Math.sin(r.heading) + away[2] * Math.cos(r.heading) < 0) { r.ding = 0.2; r.knock = 1; sound.play('ding', r, 0.7); if (!told.sign) { told.sign = true; say('sign', r); } if (r.state === 'roam') r.state = 'watch'; return 0; }
    const was = r.hp; r.hp -= dmg; r.flash = 1; if (away && r.site === undefined) { const k = r.kind === 'buzzer' ? 1 : 0.55; r.vx += away[0] * k; r.vy += away[1] * k; r.vz += away[2] * k; if (big && r.walks) { r.toss = true; r.spin = rnd(-6, 6); r.y += 0.1; } }
    if (r.state === 'roam') { r.state = 'watch'; r.wait = 0.4; }
    if (r.hp <= 0) kill(r); return Math.min(dmg, was);
  }
  const told = {}; function unsign(r) { r.sign = false; r.a.sign.visible = false; const [x, y, z] = middle(r); fx.scrap(x, y + 0.4, z, 9, 7, [0xd8412f, 0xfff1d6, 0x8d949e]); sound.play('clang', r); }
  function kill(r, how = 'shot') {
    if (how === 'hen') { const [x, y, z] = middle(r); fx.puff(x, y, z, 12, 0.6, 0xfff6e2, 4); fx.petals(x, y, z, 12, 5); fx.bolts(x, y, z, KIND[r.kind].bolts); dead(r, how); gone(r); return; }
    const [x, y, z] = middle(r), n = KIND[r.kind]; const large = r.site || r.big; fx.glow(x, y, z, large ? 9 : 3, 0xffc46b, 0.35); fx.puff(x, y, z, large ? 26 : 9, large ? 1.8 : 0.7, 0xf1e6d6, large ? 9 : 4); fx.scrap(x, y, z, large ? 46 : 13, large ? 13 : 7); if (how !== 'fell') fx.bolts(x, y, z, n.bolts);
    sound.play(large ? 'bigboom' : 'boom', r); if (r.site) { pave.bloom(r.x, r.z, r.site.wave, r.kind === 'core' ? 34 : 17); fx.ring(r.x, r.y + 0.5, r.z, r.site.wave * 0.8, 0xdff58a, 1.6); fx.petals(x, y + 1, z, 90, 14); if (r.site.solid) r.site.solid.off = true; }
    dead(r, how); gone(r);
  }
  // A robot no longer: a hen, and there it stays, pecking about. The oldest makes way when there are too many.
  const hens = []; let coop = 0;
  function hen(r) { if (!r.alive || r.site || r.big) return; const [x, y, z] = middle(r); let h = hens[coop]; if (!h) { h = hens[coop] = { root: createHen() }; scene.add(h.root); } coop = (coop + 1) % HENS; Object.assign(h, { x, y, z, vx: r.vx * 0.3, vy: 5, vz: r.vz * 0.3, heading: rnd(-3, 3), wait: 0, t: rnd(0, 9), go: 0, up: true }); h.root.visible = true; kill(r, 'hen'); }
  function henhouse(dt, you) {
    for (const h of hens) {
      if (!h.root.visible) continue; const far = Math.hypot(h.x - you.x, h.z - you.z); h.t += dt; h.wait -= dt;
      if (h.up) { h.vy = Math.max(h.vy - 13 * dt, -4); h.x += h.vx * dt; h.z += h.vz * dt; h.y += h.vy * dt; const g = groundAt(h.x, h.z, h.y, 1); if (h.y <= g && h.vy < 0) { h.y = g; h.up = false; } if (h.y < -70) h.root.visible = false; }
      else { if (h.wait < 0) { h.wait = rnd(0.8, 3); h.go = Math.random() < 0.55 ? rnd(0.8, 1.6) : 0; h.heading += rnd(-1.5, 1.5); if (far < 12 && Math.random() < 0.3) sound.play('cluck', h, 0.5); } const run = far < 3.5 ? 5 : h.go; if (far < 3.5) h.heading = Math.atan2(h.x - you.x, h.z - you.z); const x = h.x + Math.sin(h.heading) * run * dt, z = h.z + Math.cos(h.heading) * run * dt, g = groundAt(x, z, h.y, 0.8); if (g < h.y - 0.9 || blocked(x, z, h.y + 0.3, h.y + 0.6, 0.25)) h.heading += 2; else { h.x = x; h.z = z; h.y = g; } h.run = run; }
      const peck = !h.up && !h.run && Math.sin(h.t * 1.3) > 0.2 ? 0.45 + 0.35 * Math.sin(h.t * 14) : 0; h.root.position.set(h.x, h.y + (h.run ? 0.05 * Math.abs(Math.sin(h.t * 16)) : 0), h.z); h.root.rotation.set(peck, h.heading, h.up ? Math.sin(h.t * 22) * 0.35 : h.run ? 0.12 * Math.sin(h.t * 16) : 0, 'YXZ');
    }
  }
  const sees = (r, you, far) => { const [x, y, z] = middle(r), dx = you.x - x, dy = you.y + 1 - y, dz = you.z - z, d = Math.hypot(dx, dy, dz); return d < far && cast(x, y, z, dx / d, dy / d, dz / d, d - 1, 1.2) >= d - 1.01; };
  function shoot(x, y, z, you, speed, lead = 0.6, off = 0) {
    const t = Math.hypot(you.x - x, you.z - z) / speed * lead; let dx = you.x + you.vx * t - x, dy = you.y + 1 + you.vy * t * 0.7 - y, dz = you.z + you.vz * t - z; const d = Math.hypot(dx, dy, dz), a = Math.atan2(dx, dz) + off, h = Math.hypot(dx, dz) / d;
    shots.enemy({ x, y, z, vx: Math.sin(a) * h * speed, vy: dy / d * speed, vz: Math.cos(a) * h * speed, dmg: 9 });
  }
  function lob(r, x, y, z, you) {                                  // a gob of cement, up and over, with a mark where it will come down
    const tx = you.x + you.vx * 0.9 + rnd(-2, 2), tz = you.z + you.vz * 0.9 + rnd(-2, 2), ty = groundAt(tx, tz, you.y + 1, 1); if (ty === NONE || ty < you.y - 14) return shoot(x, y, z, you, 21); const T = 1.7, g = 18;
    shots.enemy({ x, y, z, vx: (tx - x) / T, vy: (ty - y) / T + g * T / 2, vz: (tz - z) / T, g, dmg: 20, gob: true, to: [tx, ty, tz] }); const m = fx.ring(tx, ty + 0.12, tz, 3.4, 0xff5a3c, T); m.userData.size = 3.6; sound.play('lob', r);
  }
  // ---- Each kind ----
  const DO = {
    paver(r, dt, you, d) {
      if (r.toss) return; const go = (speed, turnTo, rate) => { r.heading = wrap(r.heading + clamp(wrap(turnTo - r.heading), -rate * dt, rate * dt)); const k = 1 - Math.exp(-5 * dt); r.vx += (Math.sin(r.heading) * speed - r.vx) * k; r.vz += (Math.cos(r.heading) * speed - r.vz) * k; };
      const to = Math.atan2(you.x - r.x, you.z - r.z), near = d < 34 && Math.abs(you.y - r.y) < 7; r.wait -= dt;
      const edge = k => { const x = r.x + Math.sin(r.heading) * k, z = r.z + Math.cos(r.heading) * k, g = groundAt(x, z, r.y, 1.2); return g === NONE || g < r.y - 2.4 || g > r.y + 1.3 || !onIsle(x, z, 2) && r.y < 33; };
      if (r.state === 'roam' || r.state === 'watch') {
        const off = r.post && Math.hypot(r.post[0] - r.x, r.post[1] - r.z); if (edge(3)) r.turn = r.heading + 2.2; else if (off > 8 || off < 3) r.turn = Math.atan2(r.post[0] - r.x, r.post[1] - r.z) + (off < 3 ? Math.PI : 0); else if (r.wait < 0 && r.state === 'roam') { r.wait = rnd(2, 5); r.turn = r.heading + rnd(-1.4, 1.4); } go(r.state === 'watch' ? 0.5 : 2.6, r.state === 'watch' ? to : r.turn ?? r.heading, r.state === 'watch' ? 4 : 1.8);
        if (near && you.alive && r.state === 'roam' && sees(r, you, 34)) { r.state = 'watch'; r.wait = rnd(0.5, 1.2); fx.glow(r.x, r.y + 2.4, r.z, 0.7, 0xff6a3c, 0.3); sound.play('spot', r, 0.6); }
        if (r.state === 'watch' && r.wait < 0) { if (near && you.alive) { r.state = 'rev'; r.wait = 0.65; sound.play('rev', r); } else r.state = 'roam'; }
        r.pave = (r.pave ?? 0) - dt; if (r.pave < 0 && r.state === 'roam' && r.y < 34) { r.pave = 0.5; pave.lay(r.x, r.z, 2.6); }
      } else if (r.state === 'rev') { go(-1.4, to, 5); if (Math.random() < 20 * dt) fx.puff(r.x - Math.sin(r.heading), r.y + 0.3, r.z - Math.cos(r.heading), 1, 0.5, 0x8a8a90, 2); if (r.wait < 0) { r.state = 'charge'; r.wait = 1.7; r.vx = Math.sin(to) * 12; r.vz = Math.cos(to) * 12; } }
      else if (r.state === 'charge') {
        go(17, to, 0.75); if (r.bumped) { r.state = 'dizzy'; r.wait = 1.8; r.vy = 4; r.toss = true; fx.puff(r.x, r.y + 1, r.z, 8, 0.6); sound.play('clang', r); } else if (r.wait < 0) { r.state = 'watch'; r.wait = rnd(0.9, 1.8); }
        if (d < 2.1 && Math.abs(you.y + 0.6 - r.y - 0.6) < 1.7 && !(you.vy < -3 && you.y > r.y + 1.2)) { hurt(16, Math.sin(r.heading) * 13, 7, Math.cos(r.heading) * 13); r.state = 'watch'; r.wait = 1.6; r.vx *= 0.1; r.vz *= 0.1; }
      } else if (r.state === 'dizzy') { r.vx *= Math.exp(-5 * dt); r.vz *= Math.exp(-5 * dt); r.heading += 5 * dt * Math.max(0, r.wait); if (r.wait < 0) { r.state = 'watch'; r.wait = 0.5; } }
    },
    // Up, over, and down where you were: the ring on the ground says where.
    hopper(r, dt, you, d) {
      if (r.toss) { if (r.state === 'leap') r.heading = wrap(r.heading + clamp(wrap(Math.atan2(r.vx, r.vz) - r.heading), -6 * dt, 6 * dt)); return; } r.vx *= Math.exp(-12 * dt); r.vz *= Math.exp(-12 * dt);
      if (r.state === 'leap') { r.state = 'watch'; r.wait = rnd(0.7, 1.3); r.squash = 1; sound.play('slam', r); fx.ring(r.x, r.y + 0.15, r.z, 4.4, 0xffb27a, 0.35); fx.puff(r.x, r.y, r.z, 8, 0.45, 0xd9cdb8, 5); if (d < 4 && you.y < r.y + 1.1 && you.y > r.y - 2) hurt(13, (you.x - r.x) / (d || 1) * 9, 9, (you.z - r.z) / (d || 1) * 9); }
      const near = d < (r.state === 'roam' ? 30 : 44) && Math.abs(you.y - r.y) < 12 && you.alive; if (near && r.state === 'roam' && sees(r, you, 32)) { r.state = 'watch'; r.wait = rnd(0.3, 0.9); sound.play('spot', r, 0.6); } if (!near) r.state = 'roam'; if ((r.wait -= dt) > 0) return;
      const T = 1.08, hunt = r.state !== 'roam'; let tx = hunt ? you.x + you.vx * 0.5 : (r.post?.[0] ?? r.x) + rnd(-6, 6), tz = hunt ? you.z + you.vz * 0.5 : (r.post?.[1] ?? r.z) + rnd(-6, 6); const l = Math.hypot(tx - r.x, tz - r.z) || 1, far = Math.min(l, hunt ? 13 : 4); tx = r.x + (tx - r.x) / l * far; tz = r.z + (tz - r.z) / l * far; const g = groundAt(tx, tz, r.y + 3, 1);
      if (g === NONE || g < r.y - 5) { r.wait = 0.6; return; } r.vx = (tx - r.x) / T; r.vz = (tz - r.z) / T; r.vy = hunt ? 13 : 7; r.y += 0.05; r.toss = true; r.spin = 0; r.wait = rnd(1.5, 3); sound.play('spring', r, 0.8); if (hunt) { r.state = 'leap'; const m = fx.ring(tx, g + 0.12, tz, 3.8, 0xff5a3c, T); m.userData.size = 4; }
    },
    // Comes at you slowly with the sign in front. Shots from before it are for nothing: over it, round it, or hook it off.
    flagger(r, dt, you, d) {
      if (r.toss) return; const to = Math.atan2(you.x - r.x, you.z - r.z), near = d < (r.state === 'roam' ? 28 : 46) && Math.abs(you.y - r.y) < 8 && you.alive; r.wait -= dt; r.knock = Math.max(0, (r.knock ?? 0) - 5 * dt); let v = 0, turn = r.heading;
      if (!near) { r.state = 'roam'; const p = r.post; if (r.wait < 0) { r.wait = rnd(2, 4); r.turn = p && Math.hypot(p[0] - r.x, p[1] - r.z) > 7 ? Math.atan2(p[0] - r.x, p[1] - r.z) : r.heading + rnd(-1.5, 1.5); } v = 1.2; turn = r.turn ?? turn; }
      else if (r.state === 'roam') { if (sees(r, you, 30)) { r.state = 'watch'; r.wait = 0.5; sound.play('spot', r, 0.6); } }
      else if (r.state === 'rev') { turn = to; if (r.wait < 0) { r.state = 'watch'; r.wait = 1.3; r.swing = 1; sound.play('sling', r); if (d < 3.4 && Math.abs(you.y - r.y) < 1.9 && Math.abs(wrap(to - r.heading)) < 0.9) hurt(14, Math.sin(r.heading) * 16, 8, Math.cos(r.heading) * 16); } }
      else { turn = to; v = d > 2.6 ? r.sign ? 4.4 : 6.5 : 0; if (d < 3 && r.wait < 0) { r.state = 'rev'; r.wait = 0.45; } }
      r.heading = wrap(r.heading + clamp(wrap(turn - r.heading), -2.1 * dt, 2.1 * dt)); const x = r.x + Math.sin(r.heading) * 1.6, z = r.z + Math.cos(r.heading) * 1.6, g = groundAt(x, z, r.y, 1.2); if (g === NONE || g < r.y - 2) { v = 0; if (!near) r.turn = r.heading + 2.4; } const k = 1 - Math.exp(-6 * dt); r.vx += (Math.sin(r.heading) * v - r.vx) * k; r.vz += (Math.cos(r.heading) * v - r.vz) * k;
    },
    blimp(r, dt, you, d) {                                         // round and round over the island, and gobs of cement for whoever is under it
      r.state = 'roam'; r.round = (r.round ?? 0) + dt * 0.055; const a = r.x0 + r.round, R = 82, x = -8 + Math.sin(a) * R, z = 42 + Math.cos(a) * R; r.vx = (x - r.x) * 0.6; r.vz = (z - r.z) * 0.6; const v = Math.hypot(r.vx, r.vz), lim = Math.min(1, 6 / (v || 1)); r.x += r.vx * lim * dt; r.z += r.vz * lim * dt; r.y += (47 + 1.5 * Math.sin(clock * 0.8) - r.y) * dt; r.heading = wrap(r.heading + clamp(wrap(Math.atan2(r.vx, r.vz) - r.heading), -0.5 * dt, 0.5 * dt));
      r.wait -= dt; if (r.wait < 0) { r.wait = 3.2; if (d < 48 && you.alive && you.y < r.y - 6) { lob(r, r.x, r.y - 3.6, r.z, you); } else if (d < 40 && you.alive) { shoot(r.x, r.y - 2, r.z, you, 20); sound.play('zap', r, 0.6); r.wait = 1.6; } }
    },
    buzzer(r, dt, you, d) {
      r.wait -= dt; const on = d < (r.state === 'roam' ? 42 : 75) && you.alive; if (on && r.state === 'roam') { r.state = 'watch'; r.wait = rnd(0.8, 2); sound.play('spot', r, 0.5); } if (!on && r.state !== 'roam') r.state = 'roam';
      let tx, ty, tz; r.t += dt; if (r.state === 'roam') { const h = r.home ??= [r.x, r.y, r.z]; tx = h[0] + 9 * Math.sin(r.t * 0.4 + r.x0); tz = h[2] + 9 * Math.cos(r.t * 0.3 + r.x0); ty = h[1] + Math.sin(r.t); }
      else { const a = r.x0 + r.t * 0.35 * r.way, far = 13; tx = you.x + you.vx * 0.5 + Math.sin(a) * far; tz = you.z + you.vz * 0.5 + Math.cos(a) * far; ty = you.y + 5 + 1.6 * Math.sin(r.t * 1.3 + r.x0); }
      const g = groundAt(r.x, r.z, r.y, 0); ty = Math.max(ty, g + 2.6); const dx = tx - r.x, dy = ty - r.y, dz = tz - r.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.min(r.state === 'roam' ? 4 : 13 + Math.hypot(you.vx, you.vz) * 0.55, l * 1.6), k = 1 - Math.exp(-2.6 * dt);
      r.vx += (dx / l * v - r.vx) * k; r.vy += (dy / l * v - r.vy) * k; r.vz += (dz / l * v - r.vz) * k; r.heading = wrap(r.heading + clamp(wrap((r.state === 'roam' ? Math.atan2(r.vx, r.vz) : Math.atan2(you.x - r.x, you.z - r.z)) - r.heading), -5 * dt, 5 * dt));
      if (r.state === 'watch' && r.wait < 0) { if (d < 38 && sees(r, you, 40)) { r.state = 'aim'; r.wait = 0.55; sound.play('charge', r, 0.5); } else r.wait = 0.5; }
      else if (r.state === 'aim') { if (Math.random() < 30 * dt) fx.glow(r.x + Math.sin(r.heading) * 0.7, r.y - 0.35, r.z + Math.cos(r.heading) * 0.7, 0.3 + 0.5 * (0.55 - r.wait), 0xff7a3c, 0.12); if (r.wait < 0) { shoot(r.x + Math.sin(r.heading) * 0.7, r.y - 0.35, r.z + Math.cos(r.heading) * 0.7, you, 19); sound.play('zap', r, 0.6); r.shots = (r.shots ?? 0) + 1; r.wait = r.shots % 3 ? 0.22 : rnd(2, 3.4); r.state = r.shots % 3 ? 'aim' : 'watch'; } }
    },
    mixer(r, dt, you, d) {
      r.wait -= dt; r.make -= dt; const on = d < 78 && you.alive; r.a.drum.rotation.y += dt * (on ? 2.4 : 0.8); if (!on) return; if (!r.met) { r.met = true; say('mixer', r); }
      r.heading = wrap(r.heading + clamp(wrap(Math.atan2(you.x - r.x, you.z - r.z) - r.heading), -0.9 * dt, 0.9 * dt)); if (r.wait < 0) { r.wait = r.hp < r.full / 2 ? 2 : 2.9; if (d > 7) lob(r, r.x + Math.sin(r.heading) * 1.6, r.y + 6.6, r.z + Math.cos(r.heading) * 1.6, you); r.kick = 1; }
      if (r.make < 0) { r.make = 5.5; if (list.filter(q => q.from === r).length < 5 && sent() < MOST) born(r, r.x + Math.sin(r.heading) * 4.6, r.y, r.z + Math.cos(r.heading) * 4.6); }
      if (d < 4.6 && !r.slam) { r.slam = 1.6; fx.ring(r.x, r.y + 0.3, r.z, 7, 0xffc46b, 0.4); hurt(10, (you.x - r.x) / d * 15, 9, (you.z - r.z) / d * 15); } r.slam = Math.max(0, (r.slam ?? 0) - dt);
    },
    core(r, dt, you, d) {
      const left = machines.filter(m => m.alive).length; if (r.state === 'shut' && !left) { r.state = 'open'; r.wait = 2.5; say('open', r); sound.play('horn', r); } if (d > 70 || !you.alive) return; if (!r.met) { r.met = true; say(left ? 'shut' : 'core', r); }
      r.make -= dt; if (r.make < 0) { r.make = r.state === 'shut' ? 11 : 6; if (list.filter(q => q.from === r).length < (r.state === 'shut' ? 5 : 7) && sent() < MOST) born(r, r.x + rnd(-9, 9), 51.2, r.z + 9); }
      if (r.state === 'shut') return; r.wait -= dt; r.phase = (r.phase ?? 0) + dt; const hard = r.hp < r.full * 0.5;
      if (r.wait < 0) { const k = (r.turnNo = (r.turnNo ?? 0) + 1) % 4; if (k < 2) { r.fan = 3; r.wait = 3.2; } else if (k === 2) { r.wait = 2.8; for (let i = 0; i < (hard ? 5 : 3); i++) lob(r, r.x, r.y + 3, r.z + 1.5, { ...you, x: you.x + rnd(-6, 6) * (i ? 1 : 0), z: you.z + rnd(-6, 6) * (i ? 1 : 0) }); } else { r.wait = 2.6; r.fan = 5; } r.next = 0.3; }
      if (r.fan) { r.next -= dt; if (r.next < 0) { r.next = hard ? 0.32 : 0.45; r.fan--; const n = hard ? 7 : 5; for (let i = 0; i < n; i++) shoot(r.x, r.y - 0.5, r.z + 1.6, you, 17, 0.3, (i - (n - 1) / 2) * 0.24 + 0.1 * Math.sin(r.fan * 2)); sound.play('zap', r); } }
    },
  };
  const sent = () => list.filter(q => q.from).length, any = () => { const k = Math.random(); return k < 0.34 ? 'paver' : k < 0.62 ? 'buzzer' : k < 0.84 ? 'hopper' : 'flagger'; };
  function born(from, x, y, z) { const kind = any(), fly = kind === 'buzzer', r = add(kind, x, y + (fly ? 3 : 0), z, { from, x0: rnd(0, 6), way: Math.random() < 0.5 ? 1 : -1, state: 'watch', born: 0.4 }); r.vy = 5; r.toss = !fly; fx.puff(x, y + 1, z, 7, 0.7); return r; }
  // A few more out of the sky, with a ring where each will land. raid: what they count as sent by.
  const raid = { name: 'raid' };
  function rain(x, z, y, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(0, 1), X = x + Math.sin(a) * 4, Z = z + Math.cos(a) * 4, g = groundAt(X, Z, y + 6, 1); if (g === NONE) continue; let kind = any(); if (kind === 'buzzer' && i) kind = 'hopper'; const r = add(kind, X, g + 34 + i * 4, Z, { from: raid, x0: rnd(0, 6), way: 1, state: 'watch' }); if (r.walks) { r.toss = true; r.dropped = true; } r.vy = -8; const m = fx.ring(X, g + 0.15, Z, 2.6, 0xff5a3c, (34 + i * 4) / 15); m.userData.size = 3; } sound.play('horn', { x, y, z }, 0.5); }
  function roamer(kind, x, z, lift = 0) { const y = groundAt(x, z, 200); return add(kind, x, y + lift, z, { x0: rnd(0, 6), way: Math.random() < 0.5 ? 1 : -1 }); }

  let clock = 0; function update(dt, you) {
    clock += dt;    henhouse(dt, you);
    for (const r of [...list]) {
      if (!r.alive) continue; const a = r.a, dx = you.x - r.x, dz = you.z - r.z, d = Math.hypot(dx, dz, r.site ? (you.y - r.y) * 0.8 : 0); if (d > AWAKE && r.site === undefined && !r.big && !r.from && !r.toss) { a.root.visible = false; continue; } if (r.big) r.stun = 0; r.stun = Math.max(0, r.stun - dt); r.born = Math.max(0, r.born - dt); r.bumped = r.bumpNow; r.bumpNow = false;
      if (!r.stun) DO[r.kind](r, dt, you, d); if (!r.alive) continue;
      if (r.site === undefined && !r.big) {                        // moved, and kept out of things
        const air = r.kind === 'buzzer' && !r.stun; if (!air || r.stun) { if (r.walks && !r.toss) { if (r.stun) { r.vx *= Math.exp(-4 * dt); r.vz *= Math.exp(-4 * dt); } const g = groundAt(r.x, r.z, r.y, 1.1); if (g < r.y - 0.7) r.toss = true; else { r.y = g; r.vy = 0; } } else if (!r.held) { r.vy -= 24 * dt; if (r.dropped) r.vy = Math.max(r.vy, -15); } }
        r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.held = false;
        const b = blocked(r.x, r.z, r.y + 0.5 - r.mid * 0.2, r.y + r.tall, r.r); if (b) { r.x += b[0] * b[2]; r.z += b[1] * b[2]; const into = -(r.vx * b[0] + r.vz * b[1]); if (into > 0) { r.vx += b[0] * into; r.vz += b[1] * into; if (into > 7) r.bumpNow = true; } }
        const h = terrain(r.x, r.z); if (h > r.y + 1.3 && r.y > -1) { r.x -= r.vx * dt; r.z -= r.vz * dt; if (Math.hypot(r.vx, r.vz) > 8) r.bumpNow = true; r.vx *= -0.2; r.vz *= -0.2; if (r.kind === 'buzzer') r.vy = 6; }
        const g = groundAt(r.x, r.z, r.y, 0.9); if (r.walks ? r.toss && r.y <= g && r.vy <= 0 : r.y < g + 0.6) { const hard = r.state === 'leap' || r.dropped ? 0 : -r.vy; if (r.dropped) { r.dropped = false; sound.play('slam', r); fx.puff(r.x, g, r.z, 9, 0.6, 0xd9cdb8, 5); } r.y = r.walks ? g : g + 0.6; if (r.walks) r.toss = false; r.spin = 0; r.vy = r.walks ? 0 : Math.abs(r.vy) * 0.3; if (hard > 13) { hit(r, hard * 1.6, null); fx.puff(r.x, r.y, r.z, 6, 0.6); if (!r.alive) continue; } }
        if (r.y < -60) { kill(r, 'fell'); continue; } if (r.kind === 'buzzer' && r.from && d > 130 || d > 190 && r.from) { gone(r); continue; }
        for (const q of list) if (q !== r && q.alive && q.site === undefined) { const x = r.x - q.x, z = r.z - q.z, l = Math.hypot(x, z); if (l < 1.9 && l > 0.01 && Math.abs(r.y - q.y) < 1.6) { r.x += x / l * (1.9 - l) * 0.3; r.z += z / l * (1.9 - l) * 0.3; } }
      }
      // ---- As drawn ----
      r.flash = Math.max(0, r.flash - dt * 7); a.mat.emissiveIntensity = r.flash * 0.75; r.ding = Math.max(0, (r.ding ?? 0) - dt); const far = d > (r.big ? 420 : 230) && !r.site; a.root.visible = !far; if (far) continue;
      a.root.position.set(r.x, r.y, r.z); a.root.rotation.set(0, r.heading, 0, 'YXZ'); r.t += dt; const angry = r.state !== 'roam' && r.state !== 'shut', k = r.born ? 1 - r.born / 0.4 * 0.8 : 1, s = 1 + 0.12 * r.flash;
      if (r.kind === 'paver') { r.roll = (r.roll ?? 0) + (r.vx * Math.sin(r.heading) + r.vz * Math.cos(r.heading)) / 0.52 * dt; a.drum.rotation.x = r.roll; a.root.rotation.x = r.toss ? r.spin * 0.12 * Math.sin(r.t * 7) : r.state === 'rev' ? -0.16 + 0.04 * Math.sin(r.t * 50) : r.state === 'charge' ? 0.1 : 0; if (r.stun) a.root.rotation.z = 0.4 * Math.sin(r.t * 6); a.body.position.y = 0.03 * Math.sin(r.t * 17); a.root.scale.set(k * s, k / s, k * s); for (const e of a.eyes) { e.material.color.set(r.state === 'rev' || r.state === 'charge' ? 0xff4a2a : angry ? 0xffa43c : 0xfff0b0); e.scale.y = r.state === 'dizzy' || r.stun ? 0.35 : r.state === 'roam' && r.t % 4 < 0.12 ? 0.1 : 1; } }
      else if (r.kind === 'hopper') { r.squash = Math.max(0, (r.squash ?? 0) - dt * 4); const wind = r.state === 'watch' && r.wait < 0.35 ? 0.35 - r.wait : 0, low = Math.max(r.squash * 0.4, wind); a.body.position.y = r.toss ? 0.12 : -low + 0.03 * Math.sin(r.t * 40) * (r.state === 'roam' ? 0.3 : 1); a.bit.position.y = 0; a.root.rotation.x = r.toss ? r.stun ? Math.sin(r.t * 9) * 0.8 : clamp(-r.vy * 0.03, -0.35, 0.35) : 0; if (r.stun && !r.toss) a.root.rotation.z = 0.4 * Math.sin(r.t * 6); a.root.scale.set(k * s, k / s, k * s); for (const e of a.eyes) { e.material.color.set(r.state === 'leap' ? 0xff4a2a : angry ? 0xffa43c : 0xfff0b0); e.scale.y = r.stun ? 0.35 : r.t % 4 < 0.12 ? 0.1 : 1; } }
      else if (r.kind === 'flagger') { r.swing = Math.max(0, (r.swing ?? 0) - dt * 3.5); a.sign.rotation.set(r.state === 'rev' ? -0.7 : r.swing * 1.2 - 0.25 * (r.knock ?? 0), 0, 0); a.sign.position.z = 0.78 - 0.12 * (r.knock ?? 0); a.body.position.y = 0.04 * Math.abs(Math.sin(r.t * 7)) * Math.min(1, Math.hypot(r.vx, r.vz)); a.root.rotation.x = r.toss ? r.spin * 0.12 * Math.sin(r.t * 7) : 0; if (r.stun) a.root.rotation.z = 0.4 * Math.sin(r.t * 6); a.root.scale.set(k * s, k / s, k * s); for (const e of a.eyes) { e.material.color.set(r.state === 'rev' ? 0xff4a2a : angry ? 0xffa43c : 0xfff0b0); e.scale.y = r.stun ? 0.35 : r.t % 4 < 0.12 ? 0.1 : 1; } }
      else if (r.kind === 'blimp') { a.root.rotation.z = 0.05 * Math.sin(clock * 0.7); a.root.scale.setScalar(1 + 0.04 * r.flash); a.eyes[0].material.color.set(d < 48 ? 0xff7a3c : 0xfff0b0); }
      else if (r.kind === 'buzzer') { a.rotors.forEach((f, i) => { f.rotation.y += dt * (r.stun ? 6 : 38) * (i ? 1 : -1); }); a.root.rotation.x = clamp(Math.hypot(r.vx, r.vz) * 0.022, 0, 0.45); a.root.rotation.z = clamp(-(r.vx * Math.cos(r.heading) - r.vz * Math.sin(r.heading)) * 0.03, -0.5, 0.5) + (r.stun ? Math.sin(r.t * 9) * 0.6 : 0); a.root.scale.setScalar(k * s); a.eyes[0].material.color.set(r.state === 'aim' ? 0xff4a2a : angry ? 0xffa43c : 0xfff0b0); }
      else if (r.kind === 'mixer') { r.kick = Math.max(0, (r.kick ?? 0) - dt * 3); a.tip.scale.set(1 + 0.1 * r.kick, 1 - 0.16 * r.kick, 1 + 0.1 * r.kick); a.eyes[0].material.color.set(d < 78 ? 0xff7a3c : 0xfff0b0); a.eyes[0].scale.y = r.t % 5 < 0.13 ? 0.12 : 1; }
      else { a.lid.position.y += ((r.state === 'shut' ? 0 : 5.2) - a.lid.position.y) * Math.min(1, 1.6 * dt); a.lid.visible = a.lid.position.y < 5; a.eyes[0].children[0].position.set(clamp(dx * 0.03, -0.6, 0.6), clamp((you.y - r.y) * 0.04, -0.6, 0.6), 0); a.eyes[0].material.color.set(r.fan ? 0xff4a2a : 0xffc46b); }
    }
  }
  // To begin with: a few about on the meadow and the mesa.
  for (const [x, z] of [[44, 40], [100, 52], [-60, 20], [60, -20], [30, -40], [96, 90]]) roamer('paver', x, z); for (const [x, z] of [[70, 58], [20, 8], [84, -4], [18, -70]]) roamer('buzzer', x, z, 6); for (const [x, z] of [[-24, 30], [40, 84], [104, -10]]) roamer('hopper', x, z); for (const [x, z] of [[96, 70], [66, -8]]) roamer('flagger', x, z);
  for (const a of [1.2, 4.3]) add('blimp', -8 + Math.sin(a) * 82, 47, 42 + Math.cos(a) * 82, { x0: a, t: 0, heading: a + 1.57 });
  return { list, machines, core, moving, middle, touches, hit, kill, hen, hens, update, add, born, rain, unsign, drop: gone, sent };
}
