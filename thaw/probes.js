// The other kinds of probe. The harvester is in mobs.js; each of these comes down its own way, fights its own way, and has something else about it that has to be broken first.
// Finn, 2027-01-02: "different types of probes that come down". Their pieces (drums, pylons, anchors, knees, pods) are robots in the one list, so every gun, ring and health bar works on them as it is.
import * as THREE from 'three';
import { floorAt, terrain, cast, clamp, wrap, movers } from './planet.js';
import { painted as P, merged } from './scenery.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), tube = (a, b, l, n = 8) => new THREE.CylinderGeometry(a, b, l, n), hoop = (r, w, n = 18) => new THREE.TorusGeometry(r, w, 6, n), HALF = Math.PI / 2, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
const SHELL = 0xf6f3ec, INK = 0x23252f, STEEL = 0x8f98a6, HOT = 0xf2702b, EYE = [3.2, 0.95, 0.25], COLD = [0.5, 2.1, 2.8], geo = L => merged(L).geometry, DRUM = 3.3;

// ---- The pieces ---- drawn in one go like the robots are
export const PIECES = {
  drum: () => ({ body: geo([P(tube(2.75, 2.75, 2.5, 12), SHELL, 0, 1.65), P(tube(2.95, 2.95, 0.42, 12), INK, 0, 0.25), P(tube(2.95, 2.95, 0.42, 12), INK, 0, 3.05), P(tube(2.84, 2.84, 0.3, 12), HOT, 0, 2.5), ...[0, 1, 2, 3].flatMap(i => { const a = i * HALF; return [P(tube(0.5, 0.5, 0.7, 8).rotateX(HALF), INK, Math.sin(a) * 2.75, 1.5, Math.cos(a) * 2.75, a), P(ball(0.34), EYE, Math.sin(a) * 3.02, 1.5, Math.cos(a) * 3.02)]; })]) }),
  pylon: () => ({ body: geo([P(tube(1.3, 1.7, 0.7, 6), INK, 0, 0.3), P(tube(0.5, 0.95, 4.2, 6), SHELL, 0, 2.6), P(tube(0.99, 0.99, 0.3, 6), HOT, 0, 1.3), ...[0, 1, 2].map(i => P(box(0.16, 2.1, 0.5), SHELL, Math.sin(i * 2.09) * 0.95, 5.4, Math.cos(i * 2.09) * 0.95, i * 2.09, 0.22))]), ring: geo([P(ball(0.72, 1), COLD), P(hoop(1.25, 0.09), [0.4, 1.5, 2.1], 0, 0, 0, 0, HALF)]) }),
  anchor: () => ({ body: geo([P(tube(1.1, 1.9, 1.1, 7), SHELL, 0, 0.55), P(tube(1.55, 1.55, 0.25, 7), HOT, 0, 0.75), P(tube(0.42, 0.5, 1.5, 8), INK, 0, 1.7), P(ball(0.5), EYE, 0, 2.6), ...[0, 1, 2].map(i => P(box(0.4, 0.35, 1.9), INK, Math.sin(i * 2.09) * 1.8, 0.25, Math.cos(i * 2.09) * 1.8, i * 2.09, 0.25))]) }),
  knee: () => ({ body: geo([P(ball(1.5, 1), SHELL), P(tube(1.56, 1.56, 0.5, 12), HOT, 0, 0, 0, 0, 0, HALF), P(ball(0.62), EYE, 0, 0, 1.2), P(hoop(0.8, 0.17, 12), INK, 0, 0, 1.16)]) }),
  pod: () => ({ body: geo([P(ball(1.35, 1).scale(1, 1.15, 1), SHELL, 0, 2), P(tube(1.36, 1.36, 0.3, 11), HOT, 0, 2), P(ball(0.42), EYE, 0, 2.3, 1.15), P(new THREE.ConeGeometry(0.5, 0.9, 7), INK, 0, 3.75), P(tube(0.5, 0.75, 0.5, 8), INK, 0, 0.55)]), leg: geo([0, 1, 2].map(i => P(box(0.18, 1.5, 0.28), INK, Math.sin(i * 2.09) * 1.15, 0.72, Math.cos(i * 2.09) * 1.15, i * 2.09, -0.45))) }),
};
// hp: of a first grade probe's; more with the grade.
export const PIECE = {
  drum: { hp: 210, r: 2.9, mid: 1.65, tall: 3.3, embers: 14, big: true, sight: 0, most: 24, part: true }, pylon: { hp: 200, r: 1.5, mid: 3.6, tall: 6.4, embers: 14, big: true, sight: 0, most: 14, part: true }, anchor: { hp: 210, r: 1.6, mid: 1.3, tall: 3.2, embers: 14, big: true, sight: 0, most: 14, part: true }, knee: { hp: 190, r: 1.7, mid: 0, tall: 1.6, embers: 12, big: true, sight: 0, most: 18, part: true }, pod: { hp: 160, r: 1.5, mid: 2, tall: 3.9, embers: 14, big: true, sight: 0, most: 22, part: true },
};
// An eye, and the group everything solid goes in. They all light up together when hit.
function frame() { const root = new THREE.Group(), head = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0 }), M = L => merged(L, mat), eye = new THREE.Group(), iris = new THREE.Mesh(ball(1.15, 2), new THREE.MeshBasicMaterial({ color: 0xff8a3c })), pupil = new THREE.Mesh(ball(0.5, 1), new THREE.MeshBasicMaterial({ color: 0x2a120a })); pupil.position.z = 0.88; eye.add(M([P(hoop(1.6, 0.42, 16), INK, 0, 0, -0.1)]), iris, pupil); head.add(eye); root.add(head); return { root, head, mat, M, eye, iris, pupil }; }

export function createProbes(T) {
  const { fx, sound, shots, hurt, scene } = T, list = () => T.list, alive = r => r.parts.filter(p => p.alive);
  // ---- Rings along the ground ---- you jump them.
  const waves = [], hoops = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 5, 64).rotateX(HALF), new THREE.MeshBasicMaterial({ color: 0xffa25a, transparent: true, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; });
  function wave(x, y, z, to = 30, v = 17, dmg = 13) { if (waves.length >= 8) return; waves.push({ x, y, z, R: 2, to, v, dmg, hit: false }); sound.play('slam', { x, y, z }); }
  function ripple(dt, you) { for (let i = waves.length; i--;) { const w = waves[i]; w.R += w.v * dt; if (w.R > w.to) { waves.splice(i, 1); continue; } const d = Math.hypot(you.x - w.x, you.z - w.z); if (Math.random() < 40 * dt) { const a = rnd(0, TAU), x = w.x + Math.sin(a) * w.R, z = w.z + Math.cos(a) * w.R; fx.puff(x, floorAt(x, z, w.y + 2, 1), z, 1, 0.5, 0xffd9a0, 3); } if (!w.hit && you.alive && Math.abs(d - w.R) < 1 && Math.abs(you.y - w.y) < 7 && you.y - floorAt(you.x, you.z, you.y, 0.5) < 0.9) { w.hit = true; hurt(w.dmg, (you.x - w.x) / (d || 1) * 9, 8, (you.z - w.z) / (d || 1) * 9); } } hoops.forEach((m, i) => { const w = waves[i]; m.visible = !!w; if (w) { m.position.set(w.x, w.y + 0.7, w.z); m.scale.set(w.R, 26, w.R); m.material.opacity = clamp((w.to - w.R) / 8, 0, 0.9); } }); }
  // Where a piece stands: as level with the probe as there is, that way round.
  function place(r, a, R) { let best = null; for (let i = -2; i < 3; i++) for (const k of [1, 0.75]) { const x = r.x + Math.sin(a + i * 0.2) * R * k, z = r.z + Math.cos(a + i * 0.2) * R * k, y = floorAt(x, z, r.site.y + 3.5, 1), off = Math.abs(y - r.site.y) + Math.abs(i) * 0.2 + (1 - k) * 2; if (!best || off < best.off) best = { x, y, z, off }; } return best; }
  const wide = (r, R) => Math.min(R * (r.k > 1 ? 1.2 : 1), r.site.r * 0.62);
  const piece = (r, kind, x, y, z, more = {}) => { const p = T.add(kind, x, y, z, { of: r, k: r.k, mad: true, heading: 0, home: [x, y, z], ...more }); if (!p) return null; const K = PIECE[kind]; p.r = K.r * r.k; p.mid = K.mid * r.k; p.tall = K.tall * r.k; p.hp = p.full = p.was = Math.round(p.hp * (1 + 0.35 * (r.level - 1)) * (r.boss ? 1.5 : 1)); r.parts.push(p); return p; };
  const near = (r, you, d) => d < 125 && you.alive;
  // A piece gone is a good bite out of the probe as well.
  const bite = (r, share) => { const n = Math.round(r.full * share); r.hp = Math.max(1, r.hp - n); r.flash = 1; r.hurtT = 0; };
  const fan = (r, you, n, gap, v, dmg) => { const [x, y, z] = T.eyeOf(r); for (let i = 0; i < n; i++) T.shoot(x, y, z, you, v, { off: (i - (n - 1) / 2) * gap, dmg, lead: 0.4 }); sound.play('zap', r); };
  const flat = (x, y, z, a, v, secs, dmg, vy = 0) => { const s = { x, y, z, vx: Math.sin(a) * v, vy, vz: Math.cos(a) * v, dmg }; shots.enemy(s); s.t = secs; };

  const KINDS = {
    // ---- The stack ---- drums that come down one on top of another, with the head on them. Shoot any one out and the rest drop.
    stack: {
      name: 'Stack probe', what: 'A stack', tip: 'That one is a stack. Shoot the drums out from under it and the whole thing comes down a floor at a time.', hp: 1.0, solid: [1.9, 0, 19], top: 26, girth: 3.6,
      build() { const a = frame(); a.head.add(a.M([P(tube(3.5, 2.9, 1.6, 12), SHELL, 0, 1.6), P(tube(3.6, 3.6, 0.4, 12), INK, 0, 0.7), P(tube(2.2, 3.5, 1.2, 12), SHELL, 0, 3.0), P(tube(3.56, 3.56, 0.22, 12), HOT, 0, 2.3), P(tube(0.7, 1.1, 1.4, 8), INK, 0, 4.2), P(ball(0.45), EYE, 0, 5.3), ...[-1, 1].map(s => P(box(0.3, 2.4, 1.4), HOT, s * 3.6, 2.2, -0.6, 0, -0.25))])); a.eye.position.set(0, 1.6, 3.35); return a; },
      middle: r => [r.x, r.y + (r.high + 2) * r.k, r.z], eye: r => [r.x + Math.sin(r.heading) * 3.6 * r.k, r.y + (r.high + 1.6) * r.k, r.z + Math.cos(r.heading) * 3.6 * r.k],
      armour: r => (alive(r).length ? 0.4 : 1.5),
      init(r, quiet) { r.y = Math.max(r.site.y, -0.4); r.high = quiet ? 5 * DRUM : 560; r.hv = 0; for (let i = 0; i < 5; i++) { const p = piece(r, 'drum', r.x, r.y, r.z, { h: quiet ? i * DRUM : 130 + i * 80, hv: 0, wait: rnd(1, 4), down: quiet, state: quiet ? null : 'shut' }); if (p) p.y = r.y + p.h * r.k; } },
      sink(r, dt) { T.trail(r, r.y + r.high * r.k); this.settle(r, dt); if (r.hv === 0 && r.high <= 5 * DRUM + 0.1) { for (const p of r.parts) p.state = null; T.touchdown(r, 0.4); } },
      settle(r, dt) {
        const drop = (o, h, v, to, hit) => { if (o[h] <= to + 0.01) { o[h] = to; o[v] = 0; return; } o[v] += (r.state === 'shut' ? 60 : 34) * dt; if (r.state === 'shut') o[v] = clamp(o[v], 60, 110); o[h] -= o[v] * dt; if (o[h] <= to) { o[h] = to; hit(o[v]); o[v] = 0; } };
        alive(r).forEach((p, i) => { drop(p, 'h', 'hv', i * DRUM, v => { fx.ring(r.x, r.y + i * DRUM * r.k + 0.6, r.z, 9, 0xffd9a0, 0.35); fx.puff(r.x, r.y + i * DRUM * r.k, r.z, 8, 1, 0xe8e0d6, 8); sound.play('slam', r, 1.2); }); p.x = r.x; p.z = r.z; p.y = r.y + p.h * r.k; p.vx = p.vy = p.vz = 0; p.heading = r.t * (i % 2 ? 0.45 : -0.45) + i; });
        drop(r, 'high', 'hv', alive(r).length * DRUM, () => { sound.play('bigboom', r, 0.7); if (r.state !== 'shut') wave(r.x, Math.max(r.y, 0), r.z, 26, 17, 12); }); r.solid.y1 = r.y + Math.min(r.high + 3.4, 21) * r.k;
      },
      think(r, dt, you, d) {
        this.settle(r, dt); if (!near(r, you, d)) return; const L = alive(r);
        L.forEach((p, i) => { p.wait -= dt; if (p.burst) { p.next -= dt; if (p.next < 0) { p.next = 0.14; p.burst--; const a = Math.atan2(you.x - r.x, you.z - r.z), R = 3.7 * r.k; T.shoot(r.x + Math.sin(a) * R, p.y + 1.5 * r.k, r.z + Math.cos(a) * R, you, 36, { dmg: 6, lead: 0.6 }); sound.play('zap', p, 0.5); } return; } if (p.wait > 0) return;
          if (!i && d < 60) { p.wait = rnd(4.2, 5.6); const n = 12 + Math.min(6, 2 * r.level); for (let j = 0; j < n; j++) { const a = j / n * TAU; flat(r.x + Math.sin(a) * 3.7 * r.k, Math.max(r.y, 0) + 1, r.z + Math.cos(a) * 3.7 * r.k, a, 15, 3, 7); } sound.play('sling', p); fx.ring(r.x, Math.max(r.y, 0) + 1, r.z, 7, 0xff8a3c, 0.3); } else if (T.slot(0.9)) { p.wait = rnd(5, 8); p.burst = 3; p.next = 0; } else p.wait = 0.5; });
        T.fight(r, L.length ? dt * 0.55 : dt, you, d);
      },
      lost(r, p) { bite(r, 0.13); const n = alive(r).length; r.hv = 0; fx.ring(r.x, p.y + 1.6, r.z, 12, 0xffe28a, 0.4); if (!n) T.note('It is down', 'Nothing left to stand on'); },
      pose(r, a) { a.head.position.y = r.high + 0.12 * Math.sin(r.t * 1.4); a.head.rotation.y = r.heading; },
    },
    // ---- The vault ---- shut tight under a bubble that three pylons keep up. It sweeps the ground with its lamps; jump them.
    vault: {
      name: 'Vault probe', what: 'A vault', tip: 'That one is a vault. The three pylons keep the bubble up. Break all three and it opens, until it grows new ones.', hp: 0.95, solid: [3.3, 0, 9], top: 15,
      build() {
        const a = frame(); a.root.add(a.M([P(tube(4.4, 5.2, 1.4, 12), INK, 0, 0.5), P(tube(5.3, 5.3, 0.35, 12), HOT, 0, 1.2), P(tube(3.3, 4.3, 1.4, 12), STEEL, 0, 1.9), P(tube(2.0, 0.3, 7, 9), STEEL, 0, -3.4)])); a.head.add(a.M([P(ball(2.7, 2), INK), P(tube(2.78, 2.78, 0.3, 16), HOT, 0, -0.9), P(hoop(2.5, 0.16, 20), COLD, 0, 1.2, 0, 0, HALF)])); a.head.position.y = 5.6; a.eye.position.set(0, 0.2, 2.5);
        const leaf = geo([P(box(4.1, 4.6, 0.4), SHELL, 0, 2.2, 0.1, 0, -0.1), P(box(3.0, 3.6, 0.42), SHELL, 0, 5.3, -1.25, 0, -0.72), P(box(0.5, 4.0, 0.3), HOT, 0, 2.3, 0.34, 0, -0.1), P(box(2.2, 0.35, 0.3), INK, 0, 0.3, 0.3)]); a.leaves = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(), h = new THREE.Mesh(leaf, a.mat); h.castShadow = true; h.position.set(0, 1.9, 3.7); g.add(h); g.rotation.y = i * TAU / 6; a.root.add(g); return h; });
        a.bubble = new THREE.Mesh(new THREE.SphereGeometry(8.4, 24, 14), new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide })); a.bubble.position.y = 4.4; a.root.add(a.bubble); return a;
      },
      girth: r => (r.held_ ? 8.4 : 4.9), middle: r => [r.x, r.y + 5 * r.k, r.z], eye: r => [r.x + Math.sin(r.heading) * 2.9 * r.k, r.y + 5.8 * r.k, r.z + Math.cos(r.heading) * 2.9 * r.k],
      armour: r => (r.held_ ? 0 : 1.45), init(r, quiet) { r.ajar = 0; r.held_ = true; if (quiet) this.down(r); },
      down(r) { const a0 = rnd(0, TAU), R = wide(r, 19); r.held_ = true; r.back = 0; for (let i = 0; i < 3; i++) { const q = place(r, a0 + i * 2.094, R); piece(r, 'pylon', q.x, q.y, q.z, { rise: 0 }); } },
      think(r, dt, you, d) {
        const L = alive(r), was = r.held_; r.held_ = L.length > 0; r.ajar += ((r.held_ ? 0 : 1) - r.ajar) * Math.min(1, 3.5 * dt); for (const p of L) { p.rise = Math.min(1, p.rise + dt * 1.4); if (d < 260 && p.rise >= 1) { const [x, y, z] = [p.x, p.y + 6.4 * r.k, p.z]; shots.line(x, y, z, r.x, r.y + 10 * r.k, r.z, 0.09 + 0.05 * Math.sin(r.t * 20 + p.x), 0x8fe8ff); } }
        if (was && !r.held_) { r.back = 20; r.sweep = 0; r.wait = 1.6; sound.play('broke', r, 2); fx.ring(r.x, r.y + 5, r.z, 24, 0x8fe8ff, 0.6); fx.scrap(r.x, r.y + 8, r.z, 30, 14, [0x8fe8ff, 0xcff6ff, 0xffffff]); T.note('The vault is open', 'Go for the eye before it grows new pylons'); } if (!r.held_ && (r.back -= dt) <= 0) { this.down(r); sound.play('filled', r, 1.5); T.note('The bubble is back', 'It has grown new pylons'); }
        if (!near(r, you, d)) { r.sweep = 0; return; } r.wait -= dt;
        if (r.held_) {
          if (r.sweep > 0) { r.sweep -= dt; r.turn_ += r.way_ * (0.85 + 0.08 * r.level) * dt * clamp((6.5 - r.sweep) * 1.2, 0, 1); const n = r.level > 2 || r.boss ? 3 : 2, h0 = r.y + 9.4 * r.k, far = 42, on = r.sweep < 5.7; for (let i = 0; i < n; i++) { const a = r.turn_ + i * TAU / n, x = r.x + Math.sin(a) * far, z = r.z + Math.cos(a) * far, y = floorAt(you.x, you.z, you.y, 0.5) + 0.7, R0 = 9 * r.k, x0 = r.x + Math.sin(a) * R0, z0 = r.z + Math.cos(a) * R0; shots.line(r.x, h0, r.z, x0, y, z0, on ? 0.22 : 0.06, 0xff5a2c); shots.line(x0, y, z0, x, y, z, on ? 0.34 : 0.06, 0xff5a2c); if (on) shots.line(x0, y, z0, x, y, z, 0.15, 0xfff3d0); const D = Math.hypot(you.x - r.x, you.z - r.z), side = Math.abs(wrap(Math.atan2(you.x - r.x, you.z - r.z) - a)) * D; if (on && D > R0 && D < far && side < 0.8 && you.y < y + 0.35) hurt(14, Math.cos(a) * r.way_ * 9, 7, -Math.sin(a) * r.way_ * 9); } if (r.sweep <= 0) r.wait = rnd(1.8, 2.6); }
          else if (r.wait < 0) { if (d < 42 && !you.air) { r.sweep = 6.5; r.way_ = Math.random() < 0.5 ? 1 : -1; r.turn_ = Math.atan2(you.x - r.x, you.z - r.z) + 1.2 * r.way_; sound.play('rev', r); } else { r.wait = 2.2; for (const o of [-0.1, 0, 0.1]) T.shoot(r.x + Math.sin(r.heading) * 9 * r.k, r.y + 9.4 * r.k, r.z + Math.cos(r.heading) * 9 * r.k, you, 34, { off: o, dmg: 7 }); sound.play('zap', r); } }
        } else if (r.wait < 0) { r.wait = 1.5; fan(r, you, 9, 0.11, 27, 8); }
      },
      lost(r) { const n = alive(r).length; bite(r, 0.05); if (n) T.note(n > 1 ? 'Two pylons left' : 'One pylon left', ''); },
      pose(r, a) { a.head.rotation.y = r.heading; a.head.position.y = 5.6 + 0.2 * r.ajar * Math.sin(r.t * 2); a.leaves.forEach((h, i) => { h.rotation.x = 1.15 * r.ajar + 0.02 * Math.sin(r.t * 2 + i); }); a.bubble.visible = r.held_; if (r.held_) { const L = alive(r).length; a.bubble.material.opacity = 0.07 + 0.045 * L + 0.05 * (r.dinged = Math.max(0, (r.dinged ?? 0) - 0.06)); a.bubble.scale.setScalar(1 + 0.012 * Math.sin(r.t * 4)); } },
      fall(r, a) { a.root.rotation.y = r.t * 9; },
    },
    // ---- The balloon ---- hangs high up on three cables and never comes near you. Cut it down, or fly up there.
    balloon: {
      name: 'Balloon probe', what: 'A balloon', tip: 'That one is a balloon. Break the three anchors and it falls out of the sky, or fly up and land on it.', hp: 0.95, top: 24, solid: [6, 0, 6], lean: 0.2,
      build() {
        const a = frame(), g = new THREE.Group(); a.up = g; a.root.add(g); g.add(a.M([P(new THREE.SphereGeometry(8, 16, 9).scale(1, 0.62, 1), SHELL, 0, 9), ...[0, 1, 2, 3].map(i => P(new THREE.TorusGeometry(8.02, 0.34, 5, 30).scale(1, 0.625, 1), i % 2 ? HOT : INK, 0, 9, 0, i * Math.PI / 4)), P(tube(8.1, 8.1, 0.7, 20), HOT, 0, 9), P(tube(2.2, 1.4, 1.2, 10), INK, 0, 3.9), ...[-1, 1].flatMap(s => [P(box(0.25, 3.6, 3.2), SHELL, s * 8.3, 9.6, -2.5, s * 0.3), P(tube(1.1, 1.1, 0.5, 10), INK, s * 8.4, 8, 1.5, 0, HALF), P(ball(0.5), EYE, s * 8.4, 8, 1.9)])]));
        g.add(a.head); a.head.add(a.M([P(ball(2.5, 1).scale(1, 0.85, 1.1), SHELL), P(tube(2.56, 2.56, 0.4, 12), INK, 0, 0.3), P(tube(1.2, 0.5, 1.6, 8), STEEL, 0, -2.3), P(tube(0.7, 0.7, 2.4, 8), INK, 0, 2.8)])); a.head.position.y = 1; a.eye.position.set(0, -0.4, 2.35); a.eye.rotation.x = 0.35;
        a.ropes = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 5).translate(0, 0.5, 0).rotateX(HALF), new THREE.MeshLambertMaterial({ color: INK })); m.visible = false; m.frustumCulled = false; a.root.add(m); return m; }); return a;
      },
      girth: 7.4, squash: 0.95, middle: r => [r.x + r.sx, r.y + r.lift + 6.5 * r.k, r.z + r.sz], eye: r => [r.x + r.sx + Math.sin(r.heading) * 2.7 * r.k, r.y + r.lift + 0.6 * r.k, r.z + r.sz + Math.cos(r.heading) * 2.7 * r.k],
      armour: r => (r.flop ? 1.35 : 0.75), init(r, quiet) { r.y = Math.max(r.site.y, 0); r.air = true; r.lift = quiet ? 36 : 330; r.sx = r.sz = 0; r.lv = 0; if (quiet) this.down(r); },
      sink(r, dt) { r.lift += (36 - r.lift) * Math.min(1, 0.75 * dt) - 5 * dt; if (Math.random() < 9 * dt) fx.puff(r.x + rnd(-6, 6), r.y + r.lift + 14, r.z + rnd(-6, 6), 1, 2, 0xffffff, 1); if (r.lift <= 38) { r.lift = 36; for (let i = 0; i < 3; i++) fx.glow(r.x, r.y + 34, r.z, 3, 0xff8a3c, 0.3); T.touchdown(r, 0); } },
      down(r) { const a0 = rnd(0, TAU), R = wide(r, 22); for (let i = 0; i < 3; i++) { const q = place(r, a0 + i * 2.094, R); piece(r, 'anchor', q.x, q.y, q.z); fx.puff(q.x, q.y, q.z, 8, 1, 0xe8e0d6, 7); } },
      think(r, dt, you, d) {
        const L = alive(r), want = L.length === 3 ? 36 : L.length === 2 ? 31 : 25; r.sx = L.length ? 2.4 * Math.sin(r.t * 0.5) : r.sx * Math.exp(-dt); r.sz = L.length ? 2.4 * Math.sin(r.t * 0.37 + 1) : r.sz * Math.exp(-dt);
        if (L.length) r.lift += (want + 1.4 * Math.sin(r.t * 0.8) - r.lift) * Math.min(1, 1.2 * dt); else if (!r.flop) { r.lv += 16 * dt; r.lift -= r.lv * dt; if (Math.random() < 40 * dt) { fx.puff(r.x + rnd(-5, 5), r.y + r.lift + 10, r.z + rnd(-5, 5), 1, 1.6, 0x8a8480, 4); fx.glow(r.x + rnd(-5, 5), r.y + r.lift + 8, r.z + rnd(-5, 5), 2, 0xff8a3c, 0.3); } if (r.lift <= 1.5 * r.k) { r.lift = 1.5 * r.k; r.flop = true; r.air = false; r.wait = 2.5; sound.play('bigboom', r, 1.6); for (let i = 0; i < 5; i++) T.boom(r.x + rnd(-7, 7), r.y + rnd(1, 7), r.z + rnd(-7, 7), 2.2); wave(r.x, r.y, r.z, 34, 19, 14); bite(r, 0.24); T.note('Down it comes', 'Now it cannot get away from you'); } }
        r.solid.x = r.x; r.solid.y0 = r.y + r.lift + 4.5 * r.k; r.solid.y1 = r.y + r.lift + 13.2 * r.k; if (!near(r, you, Math.min(d, Math.hypot(you.x - r.x, you.z - r.z) + 20))) return; const [ex, ey, ez] = T.eyeOf(r), D = Math.hypot(you.x - r.x, you.z - r.z); if ((r.wait -= dt) > 0) return;
        if (r.flop) { r.wait = 1.5; fan(r, you, 7, 0.13, 26, 8); return; } const n = r.no = (r.no ?? 0) + 1;
        if (D < 30 && you.y < r.y + r.lift - 12 && n % 2) { r.wait = 2.8; const m = 4 + Math.min(3, r.level); for (let i = 0; i < m; i++) { const a = i / m * TAU, R = i ? 6.5 : 0, tx = you.x + you.vx * 0.8 + Math.sin(a) * R, tz = you.z + you.vz * 0.8 + Math.cos(a) * R, g = 18, y1 = floorAt(tx, tz, you.y + 2, 1), t = Math.sqrt(2 * Math.max(4, ey - 3 - y1) / g); shots.enemy({ x: ex, y: ey - 3, z: ez, vx: (tx - ex) / t, vy: 0, vz: (tz - ez) / t, g, dmg: 16, gob: true }); fx.ring(tx, y1 + 0.15, tz, 3.8, 0xff5a3c, t); } sound.play('lob', r); } else { r.wait = 2; fan(r, you, r.level > 1 ? 5 : 3, 0.07, 40, 7); }
      },
      lost(r) { const n = alive(r).length; bite(r, 0.05); sound.play('ricochet', r); if (n) T.note(n > 1 ? 'Two anchors left' : 'One anchor left', 'It is starting to lean'); },
      pose(r, a) { const n = r.parts.filter(p => p.alive).length; a.up.position.set(r.sx / r.k, r.lift / r.k, r.sz / r.k); a.up.rotation.z = (r.flop ? 0.3 : (3 - n) * 0.1 * (r.state === 'shut' ? 0 : 1)) + 0.03 * Math.sin(r.t * 0.7); a.head.rotation.y = r.heading; a.ropes.forEach((m, i) => { const p = r.parts[i]; m.visible = !!p?.alive; if (!m.visible) return; m.position.set((p.x - r.x) / r.k, (p.y + 2.4 * r.k - r.y) / r.k, (p.z - r.z) / r.k); const t = [r.x + r.sx, r.y + r.lift + 5 * r.k, r.z + r.sz], dx = t[0] - p.x, dy = t[1] - p.y - 2.4 * r.k, dz = t[2] - p.z; m.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ'); m.scale.z = Math.hypot(dx, dy, dz) / r.k; }); },
    },
    // ---- The walker ---- it does not stand still for it. Break two of its knees and it goes down on them for a while.
    walker: {
      name: 'Walking probe', what: 'A walker', tip: 'That one walks. Shoot two of its knees out and it kneels, and then the eye is right there. Jump when it stamps.', hp: 1.05, top: 24, lean: 0.9, carries: true,
      build() {
        const a = frame(); a.up = new THREE.Group(); a.root.add(a.up); a.up.add(a.head); a.head.add(a.M([P(new THREE.SphereGeometry(5, 14, 8).scale(1, 0.5, 1.1), SHELL), P(tube(5.15, 5.15, 0.6, 16).scale(1, 1, 1.1), INK, 0, -0.2), P(tube(4.4, 2.6, 1.5, 12), STEEL, 0, -1.9), P(tube(5.2, 5.2, 0.2, 16).scale(1, 1, 1.1), HOT, 0, 0.35), P(box(0.5, 1.6, 4.6), HOT, 0, 2.6, -1.2, 0, 0.12), ...[-1, 1].map(s => P(tube(0.42, 0.42, 2.8, 8), INK, s * 2.9, -1.3, 3.6, 0, HALF))])); a.eye.position.set(0, -0.1, 5.3);
        const up = geo([P(tube(0.95, 0.7, 1, 8).translate(0, 0.5, 0).rotateX(HALF), SHELL)]), low = geo([P(tube(0.85, 0.42, 1, 8).translate(0, 0.5, 0).rotateX(HALF), INK)]), foot = geo([P(tube(1.5, 2.1, 0.9, 9), SHELL, 0, 0.45), P(tube(1.8, 1.8, 0.2, 9), HOT, 0, 0.55), P(ball(0.9), INK, 0, 1.1)]), mk = g => { const m = new THREE.Mesh(g, a.mat); m.castShadow = true; m.frustumCulled = false; a.root.add(m); return m; }; a.legs = [0, 1, 2, 3].map(() => ({ up: mk(up), low: mk(low), foot: mk(foot) })); return a;
      },
      girth: 5.2, squash: 0.62, middle: r => [r.x, r.y + r.up * r.k, r.z], eye: r => [r.x + Math.sin(r.heading) * 5.6 * r.k, r.y + (r.up - 0.1) * r.k, r.z + Math.cos(r.heading) * 5.6 * r.k],
      armour: r => (r.knelt ? 1.5 : 0.5),
      init(r, quiet) { r.up = 12; r.goes = rnd(0, TAU); r.feet = [0, 1, 2, 3].map(i => { const q = this.spot(r, i); return { x: q[0], y: q[1], z: q[2], from: null, t: 1 }; }); r.mover = { x: r.x, z: r.z, y1: -999, y0: -999, r: 4.6 * r.k, vx: 0, vz: 0 }; movers.push(r.mover); if (quiet) this.down(r); },
      spot(r, i, lead = 0) { const a = (r.goes ?? 0) + 0.785 + i * HALF, R = 10.5 * r.k, x = r.x + Math.sin(a) * R + Math.sin(r.goes ?? 0) * lead, z = r.z + Math.cos(a) * R + Math.cos(r.goes ?? 0) * lead; return [x, clamp(terrain(x, z), r.site.y - 3, r.site.y + 7), z]; },
      down(r) { r.parts.length = 0; for (let i = 0; i < 4; i++) piece(r, 'knee', r.x, r.y + 10, r.z, { leg: i }); },
      knee(r, i) { const f = r.feet[i], a = Math.atan2(f.x - r.x, f.z - r.z), hx = r.x + Math.sin(a) * 4 * r.k, hz = r.z + Math.cos(a) * 4 * r.k, hy = r.y + (r.up - 1) * r.k, k = 0.55; return [hx, hy, hz, hx + (f.x - hx) * k + Math.sin(a) * 1.5 * r.k, Math.max(hy, f.y) + (r.knelt ? 3.2 : 2.6) * r.k, hz + (f.z - hz) * k + Math.cos(a) * 1.5 * r.k]; },
      think(r, dt, you, d) {
        const L = alive(r), dead = 4 - L.length; if (!r.knelt && dead >= 2) { r.knelt = 15; sound.play('bigboom', r, 1.2); wave(r.x, Math.max(0, r.y), r.z, 24, 17, 12); bite(r, 0.1); T.note('It is on its knees', 'Now the eye'); } else if (r.knelt && (r.knelt -= dt) <= 0) { r.knelt = 0; for (let i = 0; i < 4; i++) if (!L.some(p => p.leg === i)) piece(r, 'knee', r.x, r.y, r.z, { leg: i }); r.parts = r.parts.filter(p => p.alive); sound.play('rev', r, 1.4); T.note('It is up again', 'With new knees'); }
        r.rear = Math.max(0, (r.rear ?? 0) - dt); const tall = r.knelt ? 4.4 : 12 + (r.rear > 0 ? 3 * Math.sin(Math.min(1, (1.1 - r.rear) / 0.9) * Math.PI) : 0); r.up += (tall - r.up) * Math.min(1, (r.knelt ? 5 : 3) * dt);
        // Round the pool it was sent to, a step at a time.
        const mv = r.mover, x0 = r.x, z0 = r.z; if (!r.knelt && !(r.rear > 0)) { const W = Math.min(15, r.site.r * 0.3), v = 3.2 * (1 - 0.2 * dead); r.ang = (r.ang ?? r.goes) + v / W * dt; const tx = r.site.x + Math.sin(r.ang) * W, tz = r.site.z + Math.cos(r.ang) * W; r.goes = Math.atan2(tx - r.x, tz - r.z); const l = Math.hypot(tx - r.x, tz - r.z), s = Math.min(l, v * 1.15 * dt); if (l > 0.01) { r.x += (tx - r.x) / l * s; r.z += (tz - r.z) / l * s; } } if (dt > 0) { mv.vx = (r.x - x0) / dt; mv.vz = (r.z - z0) / dt; } mv.x = r.x; mv.z = r.z; mv.y1 = r.y + (r.up + 2.2) * r.k; mv.y0 = r.y + (r.up - 2.2) * r.k;
        const busy = r.feet.findIndex(f => f.t < 1); r.feet.forEach((f, i) => { if (f.t < 1) { f.t = Math.min(1, f.t + dt / 0.55); const t = f.t, s = t * t * (3 - 2 * t); f.x = f.from[0] + (f.to[0] - f.from[0]) * s; f.z = f.from[2] + (f.to[2] - f.from[2]) * s; f.y = f.from[1] + (f.to[1] - f.from[1]) * s + Math.sin(t * Math.PI) * 3.4 * r.k; if (f.t === 1 && d < 130) { const g = Math.max(0, f.y); sound.play('slam', f, 0.9); fx.ring(f.x, g + 0.3, f.z, 6, 0xffd9a0, 0.35); fx.puff(f.x, g, f.z, 7, 0.8, 0xe0d6c4, 6); if (you.alive && Math.hypot(you.x - f.x, you.z - f.z) < 3.8 * r.k && Math.abs(you.y - g) < 2.4) hurt(15, (you.x - f.x) * 3, 9, (you.z - f.z) * 3); } } });
        if (busy < 0 && !r.knelt) { let worst = 4.2 * r.k, at = -1; r.feet.forEach((f, i) => { const q = this.spot(r, i), o = Math.hypot(q[0] - f.x, q[2] - f.z); if (o > worst) { worst = o; at = i; } }); if (at >= 0) { const f = r.feet[at]; f.from = [f.x, f.y, f.z]; f.to = this.spot(r, at, 3.6 * r.k); f.t = 0; } }
        for (const p of r.parts) if (p.alive) { const q = this.knee(r, p.leg); p.x = q[3]; p.y = q[4]; p.z = q[5]; p.vx = mv.vx; p.vz = mv.vz; p.vy = 0; p.heading = Math.atan2(r.feet[p.leg].x - r.x, r.feet[p.leg].z - r.z); }
        if (!near(r, you, d)) return; if (r.rear > 0) { if (r.rear < 0.2 && !r.hit_) { r.hit_ = true; wave(r.x, Math.max(0, r.y), r.z, 38, 19, 15); fx.puff(r.x, Math.max(0, r.y), r.z, 24, 1.4, 0xe0d6c4, 14); } return; } if ((r.wait -= dt) > 0) return; const n = r.no = (r.no ?? 0) + 1;
        if (!r.knelt && n % 3 === 0 && d < 45) { r.rear = 1.1; r.hit_ = false; r.wait = 2.4; sound.play('rev', r, 1.3); } else if (n % 3 === 1) { r.wait = 2.3; fan(r, you, 7, 0.1, 30, 7); } else { r.wait = 2.6; for (let i = 0; i < 3; i++) T.lob(r, r.x, r.y + (r.up + 3) * r.k, r.z, you, i ? 7 : 1.5); }
      },
      lost(r) { bite(r, 0.05); },
      gone(r) { const i = movers.indexOf(r.mover); if (i >= 0) movers.splice(i, 1); },
      pose(r, a) {
        a.up.position.y = r.up; a.up.rotation.x = r.rear > 0 ? -0.22 * Math.sin(Math.min(1, (1.1 - r.rear) / 0.9) * Math.PI) : 0; a.head.rotation.y = r.heading; const k = r.k, span = (m, x0, y0, z0, x1, y1, z1) => { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0; m.position.set((x0 - r.x) / k, (y0 - r.y) / k, (z0 - r.z) / k); m.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ'); m.scale.z = Math.max(0.01, Math.hypot(dx, dy, dz) / k); };
        if (r.state === 'shut') for (let i = 0; i < 4; i++) { const f = r.feet[i], a_ = r.goes + 0.785 + i * HALF; f.x = r.x + Math.sin(a_) * 10.5 * k; f.z = r.z + Math.cos(a_) * 10.5 * k; f.y = Math.max(r.y + 3 * k, r.site.y); }
        a.legs.forEach((l, i) => { const f = r.feet[i], q = this.knee(r, i); span(l.up, ...q); span(l.low, q[3], q[4], q[5], f.x, f.y + 0.8 * k, f.z); l.foot.position.set((f.x - r.x) / k, (f.y - r.y) / k, (f.z - r.z) / k); });
      },
    },
    // ---- The brood ---- lands and throws out five pods, which hatch robots and hop away on rockets when you hurt them. Without them it has nothing.
    brood: {
      name: 'Brood probe', what: 'A brood', tip: 'That one is a brood. Five pods, and they hatch. Chase them down, they hop. The mother has no fight without them.', hp: 0.9, solid: [3.2, 0, 8], top: 15,
      build() { const a = frame(); a.root.add(a.M([P(tube(4.6, 5.6, 1.1, 10), INK, 0, 0.4), ...[0, 1, 2, 3, 4].map(i => P(box(1.0, 0.8, 4.4), SHELL, Math.sin(i * 1.257) * 5, 0.5, Math.cos(i * 1.257) * 5, i * 1.257, 0.16))])); a.head.add(a.M([P(ball(4.2, 2).scale(1, 0.92, 1), SHELL), P(tube(4.28, 4.28, 0.5, 18), HOT, 0, -0.6), P(tube(4.24, 4.24, 0.28, 18), INK, 0, -1.3), ...[0, 1, 2, 3, 4].flatMap(i => { const s = Math.sin(i * 1.257 + 0.6) * 2.6, c = Math.cos(i * 1.257 + 0.6) * 2.6; return [P(hoop(0.95, 0.26, 12).rotateX(HALF - 0.75), INK, s, 2.75, c, i * 1.257 + 0.6), P(ball(0.75), [1.5, 0.35, 0.12], s * 0.94, 2.55, c * 0.94)]; }), P(tube(0.5, 0.9, 1.6, 8), INK, 0, 4.2)])); a.head.position.y = 4.9; a.eye.position.set(0, 0.2, 3.95); return a; },
      girth: 4.7, middle: r => [r.x, r.y + 4.9 * r.k, r.z], eye: r => [r.x + Math.sin(r.heading) * 4.3 * r.k, r.y + 5.1 * r.k, r.z + Math.cos(r.heading) * 4.3 * r.k],
      armour: r => 1.5 - 0.23 * alive(r).length, init(r, quiet) { r.kids = []; if (quiet) this.down(r, true); },
      down(r, still) { const a0 = rnd(0, TAU), R = wide(r, 23); for (let i = 0; i < 5; i++) { const q = place(r, a0 + i * 1.257, R * rnd(0.75, 1)), p = piece(r, 'pod', still ? q.x : r.x, still ? q.y : r.y + 8 * r.k, still ? q.z : r.z, { wait: rnd(3, 9), legs: 1 }); if (p && !still) this.hop(r, p, q); } },
      hop(r, p, q) { const T_ = 1.25, g = 26; Object.assign(p, { jump: T_, g, vx: (q.x - p.x) / T_, vz: (q.z - p.z) / T_, vy: (q.y - p.y) / T_ + g * T_ / 2, to: q }); sound.play('rocket', p); fx.puff(p.x, p.y, p.z, 8, 0.7, 0xfff1dc, 6); },
      think(r, dt, you, d) {
        r.kids = r.kids.filter(m => m.alive); for (const p of alive(r)) {
          p.legs += ((p.jump ? 0 : 1) - p.legs) * Math.min(1, 8 * dt); if (p.jump) { p.jump -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (Math.random() < 50 * dt) { fx.glow(p.x, p.y, p.z, 1, 0xff9a4a, 0.2); fx.puff(p.x, p.y - 0.4, p.z, 1, 0.5, 0xfff1dc, 2); } if (p.jump <= 0) { p.jump = 0; [p.x, p.y, p.z] = [p.to.x, p.to.y, p.to.z]; p.vx = p.vy = p.vz = 0; p.sore = p.hp; fx.ring(p.x, p.y + 0.3, p.z, 6, 0xffd9a0, 0.35); fx.puff(p.x, p.y, p.z, 7, 0.7, 0xe8e0d6, 6); sound.play('thump', p); if (you.alive && Math.hypot(you.x - p.x, you.z - p.z) < 3.4 && Math.abs(you.y - p.y) < 2.5) hurt(12, (you.x - p.x) * 3, 8, (you.z - p.z) * 3); } continue; }
          p.heading = Math.atan2(you.x - p.x, you.z - p.z); p.sore ??= p.full; if (!near(r, you, d)) continue; if (p.sore - p.hp > p.full * 0.42) { const a = Math.atan2(p.x - r.x, p.z - r.z) + rnd(1, 2.2) * (Math.random() < 0.5 ? 1 : -1); this.hop(r, p, place(r, a, wide(r, 23) * rnd(0.6, 1))); continue; }
          p.wait -= dt; if (p.wait < 0) { p.wait = rnd(8, 12); if (r.kids.length < 5 && Math.hypot(you.x - p.x, you.z - p.z) < 70) { const m = T.add(Math.random() < 0.3 ? 'popper' : 'mite', p.x, p.y + 3.6, p.z, { from: r, mad: true, toss: true, leap: true }); if (m) { m.vx = rnd(-5, 5); m.vz = rnd(-5, 5); m.vy = 8; r.kids.push(m); p.kick = 1; sound.play('pop', p); } } else for (const o of [-0.08, 0.08]) T.shoot(p.x + Math.sin(p.heading) * 1.8, p.y + 2.3, p.z + Math.cos(p.heading) * 1.8, you, 32, { off: o, dmg: 6 }); }
        }
        if (!near(r, you, d) || (r.wait -= dt) > 0) return; const n = r.no = (r.no ?? 0) + 1, few = alive(r).length < 2; if (n % 2) { r.wait = few ? 3.4 : 2.8; for (let i = 0; i < 2 + Math.min(3, r.level); i++) T.lob(r, r.x, r.y + 9.5 * r.k, r.z, you, i ? 8 : 1.5); } else { r.wait = few ? 3 : 2.4; fan(r, you, 6, 0.13, 25, 7); }
      },
      lost(r) { const n = alive(r).length; bite(r, 0.1); T.note(n ? `${['', 'One pod', 'Two pods', 'Three pods', 'Four pods'][n]} left` : 'That was the last pod', n ? '' : 'The mother is wide open'); },
      pose(r, a) { a.head.rotation.y = r.heading; const n = r.state === 'shut' ? 5 : alive(r).length; a.head.scale.set(1 + 0.02 * Math.sin(r.t * 3), 1 + 0.03 * Math.sin(r.t * 3 + 1) * (1 + 5 - n), 1 + 0.02 * Math.sin(r.t * 3)); },
    },
  };
  const LOOK = {
    drum(r, put) { put('drum', 'body'); }, pylon(r, put) { const s = (1 - (r.rise ?? 1)) * -6; put('pylon', 'body', 0, s); put('pylon', 'ring', 0, s + 6.4 + 0.15 * Math.sin(r.t * 3), 0, 0.3 * Math.sin(r.t), r.t * 2, 0); }, anchor(r, put) { put('anchor', 'body'); }, knee(r, put) { put('knee', 'body', 0, 0, 0, 0.25); },
    pod(r, put) { const k = 0.5 * (1 - r.legs); put('pod', 'body', 0, 0.1 * Math.sin(r.t * 4) - k - 0.3 * (r.kick ?? 0)); if (r.legs > 0.3) put('pod', 'leg'); },
  };
  return { KINDS, LOOK, wave, ripple };
}
