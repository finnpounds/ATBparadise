// More robots: shapes, what they do, how they are drawn. mobs.js runs them with all the others; jobs.js says which come with which probe.
// Finn, 2027-01-02: "do way more on the enemies ... more enemy types". Each one is beaten a different way.
import * as THREE from 'three';
import { floorAt, terrain, cast, blocked, clamp, wrap } from './planet.js';
import { painted as P, merged } from './scenery.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), tube = (a, b, l, n = 8) => new THREE.CylinderGeometry(a, b, l, n), cone = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n), hoop = (r, w, n = 16) => new THREE.TorusGeometry(r, w, 6, n), HALF = Math.PI / 2, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
const SHELL = 0xf6f3ec, INK = 0x23252f, STEEL = 0x8f98a6, HOT = 0xf2702b, EYE = [3.2, 0.95, 0.25], COLD = [0.5, 2.1, 2.8], GOLD = 0xf6c04a, ODD = [2.0, 0.6, 2.9], geo = L => merged(L).geometry;
export const PACK_KIND = {
  hound: { hp: 44, r: 0.95, mid: 0.85, tall: 1.5, embers: 6, walks: true, sight: 82, most: 24 },
  twin: { hp: 84, r: 0.95, mid: 1.3, tall: 2.5, embers: 9, walks: true, sight: 62, most: 16 },
  nester: { hp: 150, r: 1.55, mid: 1.4, tall: 2.9, embers: 8, walks: true, sight: 58, most: 24 },
  sprinkler: { hp: 115, r: 1.1, mid: 1.2, tall: 2.5, embers: 11, walks: true, sight: 60, most: 12 },
  purser: { hp: 190, r: 1.0, mid: 1.0, tall: 2.1, embers: 60, walks: true, sight: 46, most: 3 },
  blinker: { hp: 62, r: 0.95, mid: 1.35, tall: 2.5, embers: 10, walks: true, sight: 66, most: 12 },
  angler: { hp: 130, r: 1.1, mid: 1.6, tall: 3.2, embers: 13, walks: true, sight: 64, most: 10 },
  sower: { hp: 90, r: 1.7, mid: 0, tall: 1.0, embers: 12, sight: 150, most: 10 },
  bobber: { hp: 14, r: 1.0, mid: 0, tall: 1.1, embers: 3, sight: 75, most: 24 },
  paver: { hp: 950, r: 2.5, mid: 1.9, tall: 4.4, embers: 46, walks: true, big: true, sight: 66, most: 4 },
  serpent: { hp: 64, r: 1.15, mid: 0, tall: 1.0, embers: 6, sight: 120, most: 44 },
};
export const PACK = {
  // Low, long and quick, all shoulders.
  hound: () => ({ body: geo([P(ball(0.5, 1).scale(0.85, 0.8, 1.5), SHELL, 0, 0.98, 0.1), P(ball(0.36, 1).scale(0.9, 0.85, 1.2), SHELL, 0, 1.3, 0.85), P(tube(0.42, 0.42, 0.14, 10), INK, 0, 1.0, -0.15, 0, HALF), P(box(0.5, 0.09, 0.1), EYE, 0, 1.38, 1.24), P(box(0.34, 0.14, 0.4), INK, 0, 1.12, 1.15), ...[-1, 1].map(s => P(cone(0.1, 0.5, 5), HOT, s * 0.2, 1.68, 0.72, 0, -0.5)), P(box(0.1, 0.1, 0.9), HOT, 0, 1.35, -0.95, 0, 0.6), P(box(0.14, 0.34, 0.7), HOT, 0, 1.42, 0)]), legA: geo([[1, 0.55], [-1, -0.5]].flatMap(([s, z]) => [P(box(0.15, 0.55, 0.2), INK, s * 0.36, 0.72, z, 0, 0.3), P(box(0.12, 0.55, 0.14), STEEL, s * 0.36, 0.28, z - 0.02, 0, -0.3)])), legB: geo([[-1, 0.55], [1, -0.5]].flatMap(([s, z]) => [P(box(0.15, 0.55, 0.2), INK, s * 0.36, 0.72, z, 0, 0.3), P(box(0.12, 0.55, 0.14), STEEL, s * 0.36, 0.28, z - 0.02, 0, -0.3)])) }),
  // One of two, with a coil on its head for the wire.
  twin: () => ({ body: geo([P(tube(0.34, 0.6, 1.3, 7), SHELL, 0, 1.15), P(tube(0.63, 0.63, 0.14, 7), HOT, 0, 0.6), P(ball(0.36), INK, 0, 1.95), P(box(0.4, 0.1, 0.12), COLD, 0, 1.98, 0.32), ...[0, 1, 2].map(i => P(hoop(0.3 - i * 0.05, 0.05, 10), COLD, 0, 2.3 + i * 0.13, 0, 0, HALF)), P(box(0.28, 0.55, 0.42), INK, 0.26, 0.28), P(box(0.28, 0.55, 0.42), INK, -0.26, 0.28), P(box(1.7, 0.16, 0.16), STEEL, 0, 1.45)]) }),
  // A doll with a seam round it. There is another inside.
  nester: () => ({ body: geo([P(ball(1.2, 2).scale(1, 0.95, 1), SHELL, 0, 1.15), P(ball(0.82, 2), SHELL, 0, 2.25), P(tube(1.21, 1.21, 0.16, 18), INK, 0, 1.2), P(hoop(0.52, 0.09, 14), HOT, 0, 2.3, 0.6), P(ball(0.3), EYE, 0, 2.3, 0.68), P(tube(0.55, 0.55, 0.1, 10), HOT, 0, 0.75, 1.0, 0, HALF), P(tube(0.3, 0.3, 0.12, 8), GOLD, 0, 0.75, 1.04, 0, HALF), P(ball(0.18), HOT, 0, 3.1)]) }),
  // Plants itself and throws shots round in a spiral.
  sprinkler: () => ({ body: geo([P(tube(0.35, 0.75, 1.0, 8), SHELL, 0, 0.95), P(tube(0.78, 0.78, 0.16, 8), HOT, 0, 0.5), ...[0, 1, 2, 3].map(i => P(box(0.22, 0.6, 0.9), INK, Math.sin(i * HALF + 0.785) * 0.7, 0.28, Math.cos(i * HALF + 0.785) * 0.7, i * HALF + 0.785, 0.4))]), top: geo([P(ball(0.55, 1).scale(1, 0.7, 1), SHELL), P(ball(0.2), EYE, 0, 0.34, 0), ...[0, 1, 2].flatMap(i => { const a = i * TAU / 3; return [P(tube(0.13, 0.17, 1.1, 7).rotateX(HALF), INK, Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75, a), P(ball(0.17), EYE, Math.sin(a) * 1.3, 0, Math.cos(a) * 1.3)]; })]) }),
  // Short legs, big bag, guilty conscience.
  purser: () => ({ body: geo([P(ball(0.55, 1), SHELL, 0, 1.0, 0.1), P(box(0.62, 0.12, 0.12), EYE, 0, 1.15, 0.58), P(tube(0.42, 0.42, 0.34, 10), INK, 0, 1.62, 0.1), P(tube(0.62, 0.62, 0.07, 10), INK, 0, 1.47, 0.1), P(ball(0.85, 1).scale(1, 1.05, 0.9), GOLD, 0, 1.25, -0.75), P(tube(0.2, 0.34, 0.4, 8), 0xd89a2c, 0, 2.2, -0.85), P(box(0.5, 0.5, 0.06), [2.4, 1.6, 0.3], 0, 1.3, -1.52)]), leg: geo([P(box(0.2, 0.5, 0.2), INK, 0, -0.22), P(box(0.28, 0.14, 0.44), HOT, 0, -0.46, 0.08)]) }),
  // Thin, violet, and not where it was.
  blinker: () => ({ body: geo([P(cone(0.75, 1.7, 7).rotateX(Math.PI), SHELL, 0, 1.25), P(tube(0.78, 0.78, 0.12, 7), INK, 0, 2.08), P(ball(0.34, 1).scale(1, 1.2, 1), INK, 0, 2.45), P(box(0.12, 0.4, 0.1), ODD, 0, 2.48, 0.33), ...[0, 1, 2].map(i => P(box(0.1, 0.9, 0.3), ODD, Math.sin(i * 2.09 + 1) * 0.95, 1.7, Math.cos(i * 2.09 + 1) * 0.95, i * 2.09 + 1))]) }),
  // A crane on a stool. The hook is for you.
  angler: () => ({ body: geo([P(tube(0.55, 0.7, 0.8, 8), SHELL, 0, 1.5), P(tube(0.72, 0.72, 0.16, 8), HOT, 0, 1.2), P(ball(0.24), EYE, 0, 1.65, 0.5), P(tube(0.34, 0.34, 0.9, 9), INK, 0.62, 1.6, -0.1, 0, 0, HALF), P(box(0.16, 0.16, 2.4), SHELL, 0, 2.55, 0.9, 0, -0.55), P(box(0.3, 0.3, 0.3), HOT, 0, 3.18, 1.9), ...[0, 1, 2].map(i => P(box(0.14, 1.5, 0.16), INK, Math.sin(i * 2.09) * 0.7, 0.62, Math.cos(i * 2.09) * 0.7, i * 2.09, -0.45))]) }),
  // A flat flying seed tray.
  sower: () => ({ body: geo([P(box(5.2, 0.22, 1.5), SHELL, 0, 0, 0), P(box(5.3, 0.1, 0.3), HOT, 0, 0.05, 0.78), P(ball(0.55, 1).scale(1, 0.8, 1.7), SHELL, 0, 0.1, 0.5), P(ball(0.24), EYE, 0, 0.05, 1.4), ...[-2, -1, 1, 2].map(s => P(ball(0.3), INK, s * 1.05, -0.28, 0)), ...[-1, 1].flatMap(s => [P(box(0.12, 0.9, 0.7), HOT, s * 2.6, 0.35, -0.5, 0, -0.4), P(tube(0.22, 0.28, 0.7, 8), INK, s * 1.5, 0.15, -0.85, 0, HALF), P(ball(0.18), EYE, s * 1.5, 0.15, -1.25)])]) }),
  // A mine on a little balloon.
  bobber: () => ({ body: geo([P(ball(0.72, 1), HOT, 0, 0.55), P(tube(0.74, 0.74, 0.12, 10), SHELL, 0, 0.55), P(ball(0.42, 0), INK, 0, -0.55), P(ball(0.18), EYE, 0, -0.55, 0.34), P(tube(0.03, 0.03, 0.5, 4), STEEL, 0, -0.1), ...[0, 1, 2, 3].map(i => P(cone(0.09, 0.3, 5), STEEL, Math.sin(i * HALF) * 0.45, -0.55, Math.cos(i * HALF) * 0.45, i * HALF, HALF))]) }),
  // A steamroller. Nothing gets through the front of it; the engine at the back is another matter.
  paver: () => ({ roller: geo([P(tube(1.55, 1.55, 4.2, 14), STEEL, 0, 0, 0, 0, 0, HALF), ...[0, 1, 2, 3, 4, 5].map(i => P(box(4.24, 0.14, 0.5), INK, 0, Math.cos(i * 1.047) * 1.52, Math.sin(i * 1.047) * 1.52, 0, i * 1.047))]), body: geo([P(box(3.4, 1.7, 3.0), SHELL, 0, 2.3, -0.8), P(box(4.9, 0.5, 2.6), HOT, 0, 3.0, 1.5, 0, 0.18), P(box(0.3, 1.5, 2.4), INK, 2.35, 2.2, 1.4), P(box(0.3, 1.5, 2.4), INK, -2.35, 2.2, 1.4), P(box(1.9, 1.3, 1.6), SHELL, 0, 3.8, -0.6), P(box(1.95, 0.5, 0.1), EYE, 0, 3.95, 0.22), P(box(2.1, 0.2, 1.9), INK, 0, 4.5, -0.6), ...[-1, 1].flatMap(s => [P(tube(1.0, 1.0, 0.8, 12), INK, s * 1.6, 1.0, -1.7, 0, 0, HALF), P(tube(0.55, 0.55, 0.84, 10), HOT, s * 1.6, 1.0, -1.7, 0, 0, HALF)]), P(tube(0.85, 0.85, 0.5, 12), INK, 0, 2.3, -2.4, 0, HALF), P(ball(0.62, 1), [3.4, 1.6, 0.3], 0, 2.3, -2.55), P(tube(0.16, 0.22, 1.3, 7), STEEL, 1.2, 3.7, -1.8), P(tube(0.16, 0.22, 1.3, 7), STEEL, -1.2, 3.7, -1.8)]) }),
  // A paper dragon of a thing. Every bit of it is a robot, and any of them can be the front.
  serpent: () => ({ head: geo([P(ball(0.95, 1).scale(1, 0.75, 1.3), SHELL), P(tube(0.98, 0.98, 0.18, 12).scale(1, 1, 1.25), INK), ...[-1, 1].flatMap(s => [P(ball(0.26), EYE, s * 0.48, 0.28, 0.95), P(cone(0.16, 1.5, 5), HOT, s * 0.6, 0.7, -0.5, 0, -1.0)]), P(box(0.9, 0.16, 0.5), HOT, 0, -0.4, 1.0)]), link: geo([P(ball(0.78, 1).scale(1, 0.85, 1.15), SHELL), P(hoop(0.8, 0.13, 12), INK), P(box(0.12, 0.7, 0.8), HOT, 0, 0.75, -0.1, 0, -0.35), ...[-1, 1].map(s => P(box(1.0, 0.07, 0.4), HOT, s * 1.1, 0, -0.1, s * 0.3))]) }),
};
const TAIL = 6, SPACE = 1.75;
export function createPack(T) {
  const { fx, sound, shots, hurt, turn, go, stroll } = T, out = r => r.toss && !r.leap;
  // A shot that keeps to one height: it can be jumped.
  const low = (x, y, z, a, v, vy, secs, dmg) => { const s = { x, y, z, vx: Math.sin(a) * v, vy, vz: Math.cos(a) * v, dmg }; shots.enemy(s); s.t = secs; };
  const DO = {
    // Runs rings round you, as fast as your horse, steps aside when hit and comes in one at a time.
    hound(r, dt, you, d, to) {
      if (r.toss) return; if (r.state === 'leap') r.state = null; if (!r.mad) return stroll(r, dt, 3.2); r.wait -= dt; r.dodge = Math.max(0, (r.dodge ?? 0) - dt); const fast = Math.hypot(you.vx, you.vz);
      if (r.wind) { r.wind -= dt; go(r, to, fast * 0.8, dt, 12); turn(r, to, 14, dt); if (r.wind <= 0) { r.wind = 0; r.state = 'leap'; r.toss = r.leap = true; r.y += 0.05; r.dmg = 8; const t = 0.5; r.vx = (you.x + you.vx * t - r.x) / t; r.vz = (you.z + you.vz * t - r.z) / t; const l = Math.hypot(r.vx, r.vz), top = 21 + fast * 0.6; if (l > top) { r.vx *= top / l; r.vz *= top / l; } r.vy = clamp((you.y - r.y) / t + 6, 5, 12); r.wait = rnd(2.4, 4); sound.play('spring', r, 0.8); } return; }
      if (r.hurtT < 0.05 && !r.dodge) { r.dodge = 2.4; const a = to + HALF * (r.way = -r.way); r.vx = Math.sin(a) * 15; r.vz = Math.cos(a) * 15; r.vy = 5; r.toss = r.leap = true; r.y += 0.05; fx.puff(r.x, r.y, r.z, 4, 0.4, 0xe8dcc0, 3); return; }
      const R = 10, v = Math.max(15, Math.min(34, fast * 1.15)); const want = to + (d > 20 ? 0.15 * r.way : d > R ? 0.95 * r.way : 1.75 * r.way); turn(r, want, 7, dt); go(r, r.heading, d > 20 ? v + 3 : v, dt, 5); if (Math.random() < 0.25 * dt) r.way = -r.way; if (r.wait < 0 && d < 15 && Math.abs(you.y - r.y) < 6 && you.alive) { if (T.slot(0.7)) { r.wind = 0.42; fx.glow(r.x, r.y + 1.4, r.z, 0.8, 0xff5a2c, 0.34); } else r.wait = 0.2; }
    },
    // Two with a live wire between them, and they run it at you. Jump it, or break one of them.
    twin(r, dt, you, d, to) {
      if (out(r)) return; if (!r.met) { r.met = true; if (!r.pal) { const o = T.list.find(o => o !== r && o.kind === 'twin' && !o.pal && Math.hypot(o.x - r.x, o.z - r.z) < 40); if (o) { r.pal = o; o.pal = r; r.first = true; o.met = true; } } } const p = r.pal?.alive ? r.pal : null;
      if (!r.mad) return stroll(r, dt, 2); if (p) p.mad = true;
      if (!p) { r.wait -= dt; turn(r, to, 8, dt); go(r, to + 0.7 * r.way * Math.sin(r.t * 2), d > 3 ? 11 : 3, dt, 6); if (Math.random() < 14 * dt) fx.glow(r.x, r.y + 2.3, r.z, 0.6, 0x8fe8ff, 0.14); if (r.wait < 0 && d < 40 && you.alive && T.sees(r, you, 42)) { r.wait = 0.9; T.shoot(r.x, r.y + 2.3, r.z, you, 36, { dmg: 6, wild: 0.04 }); sound.play('zap', r, 0.6); } return; }
      if (r.first) { r.way_ ??= to; r.pass = (r.pass ?? 0) - dt; const cx = (r.x + p.x) / 2, cz = (r.z + p.z) / 2, D = Math.hypot(you.x - cx, you.z - cz); if (r.pass <= 0) { r.way_ = Math.atan2(you.x + you.vx * 0.4 - cx, you.z + you.vz * 0.4 - cz); if (D < 5) r.pass = 1.5; } r.cx = cx; r.cz = cz; }
      const q = r.first ? r : p, s = r.first ? 1 : -1, a = q.way_ ?? to, gap = 4.6, sx = (q.cx ?? r.x) + Math.sin(a) * 4 + Math.cos(a) * gap * s, sz = (q.cz ?? r.z) + Math.cos(a) * 4 - Math.sin(a) * gap * s, b = Math.atan2(sx - r.x, sz - r.z); turn(r, a, 7, dt); go(r, b, Math.min(12, Math.hypot(sx - r.x, sz - r.z) * 3), dt, 7);
      if (!r.first) return; const on = !r.stun && !p.stun && Math.hypot(r.x - p.x, r.z - p.z) < 16; if (!on) return; const A = [r.x, r.y + 0.95, r.z], B = [p.x, p.y + 0.95, p.z], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], n = 5; let u0 = A; for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : 0.16, u1 = [A[0] + dx * u + rnd(-j, j), A[1] + dy * u + rnd(-j, j), A[2] + dz * u + rnd(-j, j)]; shots.line(...u0, ...u1, 0.08, i % 2 ? 0x8fe8ff : 0xffffff); u0 = u1; }
      const k = clamp(((you.x - A[0]) * dx + (you.z - A[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1), w = A[1] + dy * k; if (you.alive && Math.hypot(A[0] + dx * k - you.x, A[2] + dz * k - you.z) < 0.6 + you.wide * 0.4 && you.y < w + 0.15 && you.y + 1.8 > w) { hurt(13, Math.sin(a) * 8, 7, Math.cos(a) * 8); fx.glow(you.x, you.y + 1, you.z, 1.4, 0x8fe8ff, 0.2); sound.play('arc', r); }
    },
    // Comes on in great hops. Break it and there are two smaller ones in it, and mites in those.
    nester(r, dt, you, d, to) {
      if (r.toss) { r.flew = true; return; } const small = r.gen === 1; if (r.flew) { r.flew = false; if (r.flop) { r.flop = false; fx.ring(r.x, r.y + 0.3, r.z, 4 * r.k, 0xffc07a, 0.35); fx.puff(r.x, r.y, r.z, 7, 0.7 * r.k, 0xe0d6c4, 5); sound.play(small ? 'thump' : 'slam', r, 0.7); if (you.alive && Math.hypot(you.x - r.x, you.z - r.z) < 3.4 * r.k && Math.abs(you.y - r.y) < 1.8) hurt(small ? 8 : 14, Math.sin(to) * 11, 8, Math.cos(to) * 11); } r.wait = small ? rnd(0.15, 0.4) : rnd(0.5, 0.9); }
      if (!r.mad) return stroll(r, dt, 1.2); turn(r, to, 5, dt); go(r, to, 0, dt, 9); if ((r.wait -= dt) > 0 || !you.alive) return; const t = small ? 0.65 : 0.95, l = Math.min(d * 0.95, small ? 7.5 : 11); r.vx = Math.sin(to) * l / t; r.vz = Math.cos(to) * l / t; r.vy = 24 * t / 2 + clamp((you.y - r.y) / t, 0, 7); r.y += 0.05; r.toss = r.leap = r.flop = true; sound.play('spring', r, 0.5);
    },
    // Walks up, plants itself, and sends out a spiral of slow shots, low enough to jump.
    sprinkler(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 1.5); r.wait -= dt; r.spin_ = (r.spin_ ?? 0) * Math.exp(-2 * dt);
      if (r.plant > 0) { r.plant -= dt; go(r, to, 0, dt, 10); r.spin_ = 2.1 * r.way; r.a = (r.a ?? 0) + r.spin_ * dt; if (r.plant < 3.4 && (r.next -= dt) < 0) { r.next = 0.15; const n = r.senior ? 4 : 3, rise = clamp((you.y - r.y) / Math.max(6, d), -0.3, 0.5) * 13; for (let i = 0; i < n; i++) { const a = r.a + i * TAU / n; low(r.x + Math.sin(a) * 1.4, r.y + 1.0, r.z + Math.cos(a) * 1.4, a, 13, rise, 2.3, 6); } sound.play('pop', r, 0.35); } if (r.plant <= 0) { r.wait = rnd(1.6, 2.6); r.way = -r.way; } return; }
      turn(r, to, 3, dt); go(r, to + (d < 9 ? Math.PI : 0.4 * r.way), d > 17 ? 6 : d < 9 ? 4 : 2, dt); if (r.wait < 0 && d < 24 && you.alive) { if (T.slot(0.6)) { r.plant = 4; r.next = 0; sound.play('rev', r, 0.6); fx.ring(r.x, r.y + 0.2, r.z, 2.6, 0xff8a3c, 0.5); } else r.wait = 0.4; }
    },
    // Has the takings, and would sooner not meet you. Coins come off it with every hit. Give it half a minute and it is gone.
    purser(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 2); if (!r.seen) { r.seen = true; r.left_ = 32; T.note('A purser', 'It has the takings. Do not let it get away'); sound.play('ricochet', r); } if (r.hurtT < 0.04 && (r.coin = (r.coin ?? 0) - dt) <= 0) { r.coin = 0.12; fx.bolts(r.x, r.y + 1.4, r.z, 3); }
      r.left_ -= dt; if (r.left_ < 0) { r.lift = (r.lift ?? 0) + 14 * dt; r.walks = false; r.vx = r.vz = 0; r.vy = r.lift; if (Math.random() < 30 * dt) fx.puff(r.x, r.y, r.z, 1, 0.5, 0xfff1dc, 3); if (r.lift > 46) { T.note('The purser got away', ''); T.drop(r); } return; }
      const far = Math.hypot(r.x - r.home[0], r.z - r.home[2]) > 85, away = to + Math.PI, a = d > 42 ? to + HALF * r.way : far ? Math.atan2(r.home[0] - r.x, r.home[2] - r.z) + (d < 14 ? 1.2 * r.way : 0) : away + 0.55 * Math.sin(r.t * 1.7); turn(r, a, 6, dt); go(r, r.heading, d > 34 ? 6 : 12.5, dt, 5); if (Math.random() < 5 * dt) fx.glow(r.x, r.y + 1.3, r.z, 0.35, 0xffd23c, 0.3);
    },
    // Is somewhere else whenever you have just found it. It has to stand still to shoot.
    blinker(r, dt, you, d, to) {
      if (r.gone_ > 0) { r.gone_ -= dt; r.vx = r.vz = 0; if (r.gone_ <= 0) { r.under = false; r.gone_ = 0; r.wait = 0.75; r.shots_ = 2; r.heading = Math.atan2(you.x - r.x, you.z - r.z); const y = r.y + 1.4; fx.ring(r.x, y, r.z, 2.2, 0xc27aff, 0.3, false); fx.glow(r.x, y, r.z, 1.5, 0xc27aff, 0.25); sound.play('dash', r, 0.8); } return; }
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 1.6); r.cool = (r.cool ?? 0) - dt; turn(r, to, 9, dt); go(r, to + HALF * r.way, 1.6, dt); r.wait -= dt;
      if (r.wait < 0 && r.shots_ > 0) { r.shots_--; r.wait = r.shots_ ? 0.18 : rnd(1.4, 2.4); if (you.alive && d < 60) { T.shoot(r.x + Math.sin(r.heading), r.y + 2.3, r.z + Math.cos(r.heading), you, 44, { dmg: 6, lead: 0.8 }); sound.play('zap', r, 0.6); } return; }
      if (r.wait < 0 || r.hurtT < 0.05 && r.cool < 0) { let best = null; const face = Math.atan2(r.x - you.x, r.z - you.z); for (let i = 0; i < 7; i++) { const a = face + rnd(0.7, 2.6) * (Math.random() < 0.5 ? 1 : -1), R = rnd(9, 17), x = you.x + Math.sin(a) * R, z = you.z + Math.cos(a) * R, y = floorAt(x, z, you.y + 3, 1); if (Math.abs(y - you.y) > 9 || blocked(x, z, y + 0.4, y + 2, 0.9)) continue; best = { x, y, z }; break; } r.wait = 0.5; r.cool = 1.3; if (!best || !you.alive || d > 70) return; const m = T.middle(r); fx.glow(...m, 1.5, 0xc27aff, 0.25); shots.line(...m, best.x, best.y + 1.3, best.z, 0.07, 0xc27aff); Object.assign(r, best); r.under = true; r.gone_ = 0.34; r.stun = 0; }
    },
    // Casts a line, and if it catches you it winds you in. Hurt it, or dash, and the line parts.
    angler(r, dt, you, d, to) {
      if (r.toss) { r.cast = r.hooked = 0; return; } if (!r.mad) return stroll(r, dt, 1.3); r.wait -= dt; turn(r, to, r.cast ? 1 : 4, dt); const tx = r.x + Math.sin(r.heading) * 2, ty = r.y + 3.2 * r.k, tz = r.z + Math.cos(r.heading) * 2;
      if (r.aim_) { r.aim_ -= dt; go(r, to, 0, dt, 9); if (Math.random() < 30 * dt) fx.glow(tx, ty, tz, 0.7, 0xffd23c, 0.12); if (r.aim_ <= 0) { r.aim_ = 0; const t = d / 48, x = you.x + you.vx * t * 0.7 - tx, y = you.y + 1 + you.vy * t * 0.4 - ty, z = you.z + you.vz * t * 0.7 - tz, l = Math.hypot(x, y, z) || 1; r.hook_ = { x: tx, y: ty, z: tz, vx: x / l * 48, vy: y / l * 48, vz: z / l * 48 }; r.cast = 0.85; sound.play('hook', r); } return; }
      const h = r.hook_; if (r.cast > 0) { r.cast -= dt; go(r, to, 0, dt, 9); h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; shots.line(tx, ty, tz, h.x, h.y, h.z, 0.05, 0xffe28a); fx.glow(h.x, h.y, h.z, 0.5, 0xffd23c, 0.06); if (you.alive && Math.hypot(you.x - h.x, you.y + 0.9 - h.y, you.z - h.z) < 1.2 + you.wide * 0.5) { r.cast = 0; r.hooked = 2.4; r.hpWas = r.hp; sound.play('catch', r); hurt(4); T.note('Hooked', 'Shoot it, or dash'); } return; }
      if (r.hooked > 0) { r.hooked -= dt; go(r, to, 0, dt, 9); shots.line(tx, ty, tz, you.x, you.y + 1, you.z, 0.06, 0xffe28a); const x = r.x - you.x, y = r.y + 1.5 - you.y, z = r.z - you.z, l = Math.hypot(x, y, z) || 1; if (r.hp < r.hpWas - r.full * 0.16 || Math.hypot(you.vx, you.vy, you.vz) > 29 || !you.alive || d > 62) { r.hooked = 0; r.wait = 3.4; fx.scrap(you.x, you.y + 1, you.z, 4, 5, [0xffe28a]); sound.play('ricochet', r); return; } T.pull(x / l * 62 * dt, y / l * 30 * dt, z / l * 62 * dt); if (d < 3.6) { r.hooked = 0; r.wait = 3; r.kick = 1; sound.play('clang', r, 1.3); hurt(16, -x / l * 20, 10, -z / l * 20); } return; }
      go(r, to + (d < 13 ? Math.PI : d > 32 ? 0 : HALF * r.way), d < 13 ? 5 : d > 32 ? 5 : 1.8, dt); if (r.wait < 0 && you.alive && d < 38) { if (T.sees(r, you, 40) && T.slot(0.4)) { r.aim_ = 0.6; r.wait = 3.2; sound.play('charge', r, 0.6); } else r.wait = 0.4; }
    },
    // Flies straight over and lays a row of bombs across you. If you are flying too, it leaves mines in your way.
    sower(r, dt, you, d) {
      if (r.stun) { r.vy -= 18 * dt; r.heading += 5 * dt; return; } r.wait -= dt; const flat = Math.hypot(you.x - r.x, you.z - r.z), to = Math.atan2(you.x - r.x, you.z - r.z); let want, high, v = 19;
      if (!r.mad) { const a = r.step + T.clock * 0.3, x = r.home[0] + Math.sin(a) * 32, z = r.home[2] + Math.cos(a) * 32; want = Math.atan2(x - r.x, z - r.z); high = r.home[1]; v = 13; }
      else { high = Math.max(you.y, floorAt(you.x, you.z, you.y, 1)) + (you.air ? 7 : 17) + 3 * Math.sin(r.step * 9); if (r.past > 0) { r.past -= dt; want = r.heading; } else { want = to; if (flat < 7) { r.past = rnd(1.6, 2.3); } } v = you.air ? 24 + 0.6 * Math.hypot(you.vx, you.vz) : 21; if (r.wait < 0 && flat < 24 && !(r.past > 0) && Math.abs(wrap(to - r.heading)) < 0.5 && you.alive) { r.drops = you.air ? 2 : 6; r.next = 0; r.wait = 4; } }
      const off = clamp(wrap(want - r.heading) * 2, -1.5, 1.5); r.heading = wrap(r.heading + off * dt); r.bank = (r.bank ?? 0) + (-off * 0.5 - (r.bank ?? 0)) * Math.min(1, 4 * dt); r.vx = Math.sin(r.heading) * v; r.vz = Math.cos(r.heading) * v; r.vy = clamp((Math.max(high, floorAt(r.x, r.z, r.y, 2) + 9) - r.y) * 1.4, -11, 13);
      if (r.drops && (r.next -= dt) < 0) { r.next = you.air ? 0.3 : 0.17; r.drops--; if (you.air) { const m = T.add('bobber', r.x, r.y - 1, r.z, { mad: true, from: r.from ?? r.post ?? r }); if (m) m.vy = -3; } else { const g = 20, t = Math.sqrt(2 * Math.max(2, r.y - 1 - floorAt(r.x, r.z, r.y, 1)) / g), x = r.x + r.vx * 0.45 * t, z = r.z + r.vz * 0.45 * t; shots.enemy({ x: r.x, y: r.y - 0.8, z: r.z, vx: r.vx * 0.45, vy: 0, vz: r.vz * 0.45, g, dmg: 15, gob: true }); fx.ring(x, floorAt(x, z, r.y, 1) + 0.15, z, 3.4, 0xff5a3c, t); } sound.play('lob', r, 0.5); }
    },
    // Floats after you, slowly, and goes off. Best set off near its friends.
    bobber(r, dt, you, d) {
      if (r.stun) { r.vy -= 6 * dt; return; } const k = 1 - Math.exp(-1.6 * dt); if (r.fuse) { r.fuse -= dt; r.flash = Math.max(r.flash, 0.5 + 0.5 * Math.sin(r.fuse * 50)); if (r.fuse <= 0) { const m = T.middle(r); if (Math.hypot(you.x - m[0], you.y + 0.9 - m[1], you.z - m[2]) < 5) hurt(15, (you.x - m[0]) * 2, 6, (you.z - m[2]) * 2); T.kill(r, 'self'); } return; }
      let x = r.home[0] + 5 * Math.sin(r.t * 0.3 + r.step), y = r.home[1] + Math.sin(r.t), z = r.home[2] + 5 * Math.cos(r.t * 0.3 + r.step); if (r.mad) { x = you.x; y = you.y + 1.4; z = you.z; } const dx = x - r.x, dy = y - r.y, dz = z - r.z, l = Math.hypot(dx, dy, dz) || 1, v = r.mad ? 5.6 : 2; r.vx += (dx / l * v - r.vx) * k; r.vy += (dy / l * v - r.vy) * k; r.vz += (dz / l * v - r.vz) * k; turn(r, Math.atan2(dx, dz), 2, dt); if (r.mad && d < 3.2 && you.alive) { r.fuse = 0.45; sound.play('lock', r); }
    },
    // Paves whatever is in front of it. Get round the back.
    paver(r, dt, you, d, to) {
      if (!r.mad) return stroll(r, dt, 1.6); r.wait -= dt; const off = Math.abs(wrap(to - r.heading)), ahead = Math.hypot(r.x + Math.sin(r.heading) * 2 - you.x, r.z + Math.cos(r.heading) * 2 - you.z);
      if (r.rush > 0) { r.rush -= dt; turn(r, to, 0.3, dt); go(r, r.heading, 19, dt, 2.5); if (Math.random() < 50 * dt) fx.puff(r.x + rnd(-2, 2), r.y, r.z + rnd(-2, 2), 1, 0.9, 0xb8b0a4, 4); if (r.rush <= 0) { r.wait = 2.6; r.tired = 2.2; sound.play('thump', r, 1.2); } } else if (r.wind) { r.wind -= dt; go(r, r.heading + Math.PI, 2.5, dt, 6); turn(r, to, 1.6, dt); if (r.wind <= 0) { r.wind = 0; r.rush = 2.1; sound.play('boost', r, 1.3); } } else { r.tired = Math.max(0, (r.tired ?? 0) - dt); turn(r, to, r.tired ? 0.15 : 0.95, dt); go(r, r.heading, r.tired ? 0.5 : off < 0.8 ? 6 : 3.5, dt, 3); if (r.wait < 0 && off < 0.35 && d < 46 && d > 8 && Math.abs(you.y - r.y) < 6 && you.alive) { r.wind = 0.9; sound.play('rev', r, 1.4); } }
      r.roll = (r.roll ?? 0) + Math.hypot(r.vx, r.vz) / 1.55 * dt; if (Math.random() < 9 * dt) fx.puff(r.x - Math.sin(r.heading) * 2.4, r.y + 4.4, r.z - Math.cos(r.heading) * 2.4, 1, 0.5, r.tired ? 0xffffff : 0x6a6670, 2); if (you.alive && off < 1 && ahead < 2.5 + you.wide && you.y < r.y + 3 && you.y > r.y - 2 && Math.hypot(r.vx, r.vz) > 3) hurt(r.rush > 0 ? 24 : 12, Math.sin(r.heading) * 22, 11, Math.cos(r.heading) * 22);
    },
    // The front one decides; the rest follow where it went. Shoot one out of the middle and there are two of them.
    serpent(r, dt, you, d) {
      const L = r.lead; if (L && !L.alive) { r.lead = null; r.wait = rnd(0.6, 1.6); r.way = -r.way; r.s = 13; }
      if (r.lead) { const dx = L.x - r.x, dy = L.y - r.y, dz = L.z - r.z, l = Math.hypot(dx, dy, dz) || 1, gap = SPACE * r.k, m = l > gap ? (l - gap) : 0; r.mad = L.mad; if (l > 40) { r.x = L.x; r.y = L.y; r.z = L.z + 1; } const v = Math.min(m / Math.max(dt, 0.001), 60); r.vx = dx / l * v; r.vy = dy / l * v; r.vz = dz / l * v; r.heading = Math.atan2(dx, dz); r.dip = Math.atan2(dy, Math.hypot(dx, dz)); return; }
      r.wait -= dt; let x, y, z; if (!r.mad) { const a = r.step + r.t * 0.35 * r.way; x = r.home[0] + Math.sin(a) * 20; z = r.home[2] + Math.cos(a) * 20; y = r.home[1] + 4 * Math.sin(r.t * 0.9); } else if (r.dive > 0) { r.dive -= dt; x = you.x + you.vx * 0.3; y = you.y + 1; z = you.z + you.vz * 0.3; if (d < 2.6 && you.alive) { hurt(13, r.vx * 0.5, 7, r.vz * 0.5); r.dive = 0; } if (d < 2.6) r.dive = 0; } else { const a = r.step + r.t * 0.75 * r.way, R = 17; x = you.x + Math.sin(a) * R; z = you.z + Math.cos(a) * R; y = you.y + 9 + 4 * Math.sin(r.t * 1.7); if (r.wait < 0 && you.alive) { if (Math.random() < 0.4) { r.dive = 1.9; r.wait = 4; sound.play('horn', r, 0.4); } else if (d < 46 && T.slot(0.25)) { r.wait = rnd(1.5, 2.5); for (const o of [-0.07, 0, 0.07]) T.shoot(r.x + Math.sin(r.heading) * 1.4, r.y, r.z + Math.cos(r.heading) * 1.4, you, 38, { off: o, dmg: 6 }); sound.play('zap', r, 0.7); } else r.wait = 0.3; } }
      const low = floorAt(r.x, r.z, r.y, 1) + 1.6; if (r.y < low + 2) y = Math.max(y, low + 2.5); const dx = x - r.x, dy = y - r.y, dz = z - r.z, want = Math.atan2(dx, dz), v = r.mad ? (r.dive > 0 ? 22 : 17 + 0.5 * Math.hypot(you.vx, you.vz)) : 8; r.s = (r.s ?? 8) + (v - (r.s ?? 8)) * Math.min(1, 2 * dt); turn(r, want + (r.dive > 0 ? 0.1 : 0.35) * Math.sin(r.t * 4), r.dive > 0 ? 4.5 : 2.5, dt); r.dip = (r.dip ?? 0) + (clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.9, 0.9) - (r.dip ?? 0)) * Math.min(1, 3 * dt); r.vx = Math.sin(r.heading) * Math.cos(r.dip) * r.s; r.vz = Math.cos(r.heading) * Math.cos(r.dip) * r.s; r.vy = Math.sin(r.dip) * r.s; r.stun = 0; r.toss = false;
    },
  };
  // As one of them goes: what was in it, or what it sets off.
  const GONE = {
    nester(r, how) { if (how === 'end' || how === 'hen') return; const n = r.gen === 1 ? 3 : 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(0, 1), small = r.gen !== 1, m = T.add(small ? 'nester' : 'mite', r.x + Math.sin(a) * 0.8, r.y + 0.6, r.z + Math.cos(a) * 0.8, { mad: true, toss: true, leap: true, ...(small ? { gen: 1, k: 0.62 } : {}), ...(r.from ? { from: r.from } : {}), ...(r.post ? { post: r.post, set: r.set } : {}) }); if (!m) continue; if (small) { m.hp = m.full = m.was = Math.round(r.full * 0.36); m.r *= 0.62; m.mid *= 0.62; m.tall *= 0.62; } m.vx = Math.sin(a) * 6; m.vz = Math.cos(a) * 6; m.vy = 8; (r.nest ??= []).push(m); } },
    twin(r) { if (r.pal?.alive) { r.pal.stun = 0.5; r.pal.wait = 0.8; fx.ring(r.pal.x, r.pal.y + 1.4, r.pal.z, 3, 0x8fe8ff, 0.4, false); } },
    serpent(r) { for (const o of T.list) if (o.lead === r) { o.flash = 1; } },
  };
  // The rest of it, behind the first.
  const GREW = { serpent(r) { if (r.lead) return; r.tail = []; let p = r; for (let i = 0; i < TAIL - 1; i++) { const m = T.add('serpent', p.x - Math.sin(r.heading) * SPACE, p.y, p.z - Math.cos(r.heading) * SPACE, { lead: p, k: 1 - 0.06 * (i + 1), home: r.home, mad: r.mad, from: r.from, post: r.post, set: r.set }); if (!m) break; r.tail.push(m); p = m; } } };
  // How much of a shot gets through, from where it came.
  const HIDE = { paver: (r, away, big) => { if (!away) return 0.6; const f = (away[0] * Math.sin(r.heading) + away[2] * Math.cos(r.heading)) / (Math.hypot(away[0], away[2]) || 1); return f > 0.35 ? 1.9 : f < -0.3 ? 0.08 : 0.5; } };
  const LOOK = {
    hound(r, put) { const p = r.step * 1.1, m = Math.min(1, Math.hypot(r.vx, r.vz) / 5), w = r.wind ? 1 : 0; put('hound', 'body', 0, 0.09 * Math.sin(p * 2) * m - 0.22 * w, 0, 0.12 * Math.sin(p * 2 + 1) * m + (r.toss ? -0.35 : 0)); put('hound', 'legA', 0, 0, 0, 0); put('hound', 'legB', 0, 0.12 * Math.abs(Math.sin(p)) * m, 0.24 * Math.sin(p) * m); },
    twin(r, put) { put('twin', 'body', 0, 0.06 * Math.abs(Math.sin(r.step * 1.6)), 0, 0.06, 0, 0.07 * Math.sin(r.step * 1.6)); },
    nester(r, put) { const w = r.toss ? 0 : 0.09 * Math.sin(r.t * 5); put('nester', 'body', 0, 0, 0, r.toss ? -0.12 : 0, 0, w); },
    sprinkler(r, put) { put('sprinkler', 'body', 0, 0.05 * Math.abs(Math.sin(r.step * 1.4))); put('sprinkler', 'top', 0, r.plant > 0 ? 1.15 : 1.75, 0, 0, (r.a ?? 0) - r.heading, 0); },
    purser(r, put) { const p = r.step * 2; put('purser', 'body', 0, 0.12 * Math.abs(Math.sin(p)), 0, 0.12, 0, 0.1 * Math.sin(p)); for (const s of [-1, 1]) put('purser', 'leg', s * 0.24, 0.52, 0.05, 0.8 * s * Math.sin(p)); },
    blinker(r, put) { if (r.under) return; put('blinker', 'body', 0, 0.25 + 0.14 * Math.sin(r.t * 3), 0, 0, 0, 0.05 * Math.sin(r.t * 2)); },
    angler(r, put) { put('angler', 'body', 0, 0.04 * Math.abs(Math.sin(r.step * 1.5)), 0, r.aim_ ? -0.25 : r.cast || r.hooked ? 0.14 : 0); },
    sower(r, put) { put('sower', 'body', 0, 0, 0, 0, 0, -(r.bank ?? 0) + (r.stun ? r.t * 5 : 0)); },
    bobber(r, put) { put('bobber', 'body', 0, 0, 0, 0.1 * Math.sin(r.t * 1.5), 0, 0.12 * Math.sin(r.t * 1.9)); },
    paver(r, put) { put('paver', 'body', 0, 0.04 * Math.sin(r.t * 22)); put('paver', 'roller', 0, 1.55, 2.0, r.roll ?? 0); },
    serpent(r, put) { put('serpent', r.lead ? 'link' : 'head', 0, 0, 0, -(r.dip ?? 0), 0, 0.2 * Math.sin(r.t * 4)); },
  };
  return { DO, GONE, GREW, HIDE, LOOK };
}
