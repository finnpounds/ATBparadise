// The pests: what each does, how it is hurt, and how a crowd of them is drawn. Shapes are in mobshapes.js; where they are sent is in jobs.js.
// Everything of one kind is drawn in one go, so there can be a lot of them.
import * as THREE from 'three';
import { groundAt, floorAt, terrain, blocked, cast, addSolid, clamp, wrap, drop } from './planet.js';
import { PARTS, harvester } from './mobshapes.js';
import { PACK, PACK_KIND, createPack } from './pack.js';
import { CREW, CREW_KIND, createCrew } from './crew.js';
import { PIECES, PIECE, createProbes } from './probes.js';
import { createHen } from './actors.js';

const rnd = (a, b) => a + Math.random() * (b - a), HENS = 24, SLEEP = 190;
// hp; r: how big a mark; mid: how far up its middle is; embers: what it drops; sight: m it notices you from
export const KIND = {
  mite: { hp: 24, r: 0.75, mid: 0.4, tall: 0.9, embers: 2, walks: true, sight: 48, most: 90 },
  popper: { hp: 20, r: 0.8, mid: 0.65, tall: 1.3, embers: 2, walks: true, sight: 52, most: 40 },
  drone: { hp: 38, r: 1.0, mid: 0, tall: 0.6, embers: 4, sight: 62, most: 50 },
  strider: { hp: 90, r: 1.15, mid: 2.1, tall: 3, embers: 7, walks: true, sight: 60, most: 40 },
  warden: { hp: 130, r: 1.1, mid: 1.3, tall: 2.3, embers: 10, walks: true, sight: 50, most: 30 },
  brute: { hp: 720, r: 1.9, mid: 3, tall: 5, embers: 38, walks: true, big: true, sight: 62, most: 10 },
  kite: { hp: 72, r: 1.9, mid: 0, tall: 0.8, embers: 10, sight: 150, most: 30 },
  tanker: { hp: 1100, r: 3.8, mid: 0, tall: 3.4, embers: 70, big: true, sight: 90, most: 4 },
  // Finn, 2027-01-01: "more enemy types". Each asks for something the others do not: break its line, go for it first, get inside, step aside, keep moving.
  auditor: { hp: 74, r: 0.95, mid: 2.5, tall: 3.5, embers: 12, walks: true, sight: 130, most: 10 },
  mender: { hp: 58, r: 1.0, mid: 0, tall: 0.9, embers: 10, sight: 70, most: 12 },
  parasol: { hp: 120, r: 1.1, mid: 1.5, tall: 3.4, embers: 14, walks: true, sight: 60, most: 8 },
  tumbler: { hp: 125, r: 1.35, mid: 1.3, tall: 2.6, embers: 9, walks: true, sight: 62, most: 16 },
  auger: { hp: 88, r: 1.0, mid: 1.1, tall: 2.4, embers: 9, walks: true, sight: 56, most: 16 },
  ...PACK_KIND, ...CREW_KIND, ...PIECE,                            // the rest of them, in pack.js and crew.js, and the pieces of probes, in probes.js
};
export function createMobs({ scene, fx, bars, sound, shots, hurt, dead, landed, felled, pull, note, met }) {
  const list = [], falling = [], draws = {}, dummy = new THREE.Object3D(), root = new THREE.Matrix4(), part = new THREE.Matrix4(), out = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), tint = new THREE.Color(); const DOME = 7.5; let clock = 0, gap = 0, grade = 1;
  const TWICE = new Set(['leg', 'arm']), SHAPES = { ...PARTS, ...PACK, ...CREW, ...PIECES };
  for (const k in SHAPES) { draws[k] = {}; for (const [name, g] of Object.entries(SHAPES[k]())) { const m = new THREE.InstancedMesh(g, name === 'dome' ? new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), KIND[k].many?.[name] ?? KIND[k].most * (TWICE.has(name) ? 2 : 1)); m.setColorAt(0, tint.set(0xffffff)); m.frustumCulled = false; m.castShadow = name !== 'dome'; m.count = 0; scene.add(m); draws[k][name] = m; } }
  const middle = r => r.site ? r.P.middle(r) : [r.x, r.y + r.mid, r.z];
  const eyeOf = r => r.P.eye(r);
  function touches(r, x, y, z, more) {
    if (r.site) { const m = r.P.middle(r), d = Math.hypot(x - m[0], (y - m[1]) / (r.P.squash ?? 1), z - m[2]); return d < r.r + more; }
    if (r.under && !r.sly) return false; const [mx, my, mz] = middle(r); return Math.hypot(x - mx, (y - my) * (r.kind === 'strider' || r.kind === 'brute' || r.kind === 'auditor' ? 0.7 : 1), z - mz) < r.r + more;
  }
  const count = k => list.reduce((n, r) => n + (r.kind === k), 0), moving = () => list.filter(r => !r.site);
  function add(kind, x, y, z, more) {
    const K = KIND[kind]; if (count(kind) >= K.most) return null;
    const r = { kind, x, y, z, vx: 0, vy: 0, vz: 0, heading: rnd(-3, 3), hp: K.hp, full: K.hp, was: K.hp, t: rnd(0, 9), wait: rnd(0.6, 2), flash: 0, stun: 0, toss: false, spin: 0, tip: 0, born: 0.35, alive: true, r: K.r, mid: K.mid, tall: K.tall, walks: !!K.walks, big: !!K.big, sight: K.sight, mad: false, turnTo: rnd(-3, 3), way: Math.random() < 0.5 ? 1 : -1, k: rnd(0.92, 1.12), home: [x, y, z], step: rnd(0, 6), shield: kind === 'warden', ...more };
    if (r.senior) { r.k = 1.5; r.hp *= 3.4; r.r *= 1.35; r.mid *= 1.45; r.tall *= 1.45; } r.hp = r.full = r.was = Math.round(r.hp * grade); list.push(r); (pack.GREW[kind] ?? crew.GREW[kind])?.(r); return r;
  }
  const gone = r => { r.alive = false; const i = list.indexOf(r); if (i >= 0) list.splice(i, 1); };

  // ---- Hurting them ---- away: the push, [x, y, z]; at: where it was hit; big: a blast, which no shield stops and which throws them about; sharp: goes through a shield
  // Returns { did, crit, dead, no }.
  const NO = { did: 0, no: true };
  function hit(r, dmg, away, { big = false, sharp = false, at = null, quiet = false, how = 'shot', critMore = 1, head = false } = {}) {
    if (!r.alive || r.under && !r.sly) return NO; if (crew.STOP[r.kind]?.(r, dmg, away, { big, sharp })) return NO; if (r.state === 'shut') { sound.play('ding', r, 0.5); return NO; }
    if (r.site) { const k = r.P.armour?.(r) ?? 1; if (!k) { r.dinged = 1; r.mad = true; sound.play('ding', r, 0.6); if (at) fx.glow(...at, 0.7, 0x8fe8ff, 0.12); if (clock > (r.told ?? 0)) { r.told = clock + 7; note('Nothing gets through that', 'Break the pylons first'); } return NO; } dmg *= k; }
    const hide = HIDE[r.kind]?.(r, away, big) ?? 1; if (hide < 0.2) sound.play('ding', r, 0.7); dmg *= hide;
    if (r.shield && !r.stun && !big && !sharp && away && away[0] * Math.sin(r.heading) + away[2] * Math.cos(r.heading) < 0) { r.knock = 1; r.mad = true; sound.play('ding', r, 0.7); if (at) fx.glow(...at, 0.35, 0xbfefff, 0.1); r.block = (r.block ?? 160) - dmg; if (r.block <= 0) { r.shield = false; r.stun = 1; const [x, y, z] = middle(r); fx.scrap(x, y, z, 10, 8, [0xf6f3ec, 0x8fd8ea, 0xf2702b]); sound.play('clang', r); } return NO; }
    // Under a parasol, and you are not: hardly anything gets through.
    if (!r.site && r.kind !== 'parasol' && how !== 'burn') { const p = roof(r); if (p) { dmg *= 0.12; r.dull = true; sound.play('ding', r, 0.5); fx.ring(p.x, p.y + 1.2, p.z, DOME, 0x8fe8ff, 0.25); } }
    let crit = false; if (at) { if (r.site) { const [ex, ey, ez] = eyeOf(r); crit = Math.hypot(at[0] - ex, at[1] - ey, at[2] - ez) < 2.9 * r.k; } else if (r.kind === 'paver') crit = hide > 1; else crit = hide > 1 || r.stun > 0 || r.toss || (sharp || head) && at[1] > r.y + r.tall * 0.62; }
    if (crit) dmg *= (r.site || sharp || head ? 2 : 1.5) * critMore; const did = Math.min(dmg, r.hp); r.hp -= dmg; r.flash = 1; r.hurtT = 0; r.mad = true; r.calm = 0;
    if (away && !r.site) { const m = r.big ? 0.12 : r.walks ? 0.55 : 0.9; r.vx += away[0] * m; r.vy += Math.max(0, away[1]) * m; r.vz += away[2] * m; if (big && !r.big && (r.walks || r.kind === 'drone')) { r.toss = true; r.spin = rnd(-9, 9); r.y += 0.1; r.stun = Math.max(r.stun, 0.25); } }
    if (!quiet) { const [x, y, z] = at ?? middle(r); bars.num(r, x, r.site ? y + 1 : r.y + r.tall, z, dmg, crit); }
    const over = r.hp <= 0; if (over) kill(r, how); return { did, crit, dead: over };
  }
  const roof = r => list.find(p => p.kind === 'parasol' && !p.stun && Math.hypot(r.x - p.x, r.z - p.z) < DOME && Math.abs(r.y - p.y) < DOME && Math.hypot(near.x - p.x, near.y - p.y, near.z - p.z) > DOME + 0.5); let near = { x: 0, y: 0, z: 0 };
  // A blast: everything within R of it, and you.
  function blast(x, y, z, R, dmg, { mine = 0, power = 12, how = 'blast', skip = null } = {}, you) {
    let n = 0; for (const b of [...list]) { if (b === skip) continue; const [mx, my, mz] = middle(b), dx = mx - x, dy = my - y, dz = mz - z, l = Math.hypot(dx, dy, dz) || 1, near = Math.max(0, l - (b.site ? b.girth : b.r)); if (near >= R) continue; const k = 1 - 0.55 * near / R; if (hit(b, dmg * k, [dx / l * power, 5 + power * 0.45, dz / l * power], { big: true, how }).did) n++; }
    if (mine && you) { const dx = you.x - x, dy = you.y + 0.9 - y, dz = you.z - z, l = Math.hypot(dx, dy, dz) || 1; if (l < R) hurt(mine, dx / l * 9, 7, dz / l * 9); } return n;
  }
  function boom(x, y, z, size = 1) { fx.glow(x, y, z, 2.4 * size, 0xffb45a, 0.3); fx.glow(x, y, z, 1.2 * size, 0xfff3d0, 0.14); fx.puff(x, y, z, Math.round(7 * size), 0.6 * size, 0xf1e6d6, 4 * size); fx.ring(x, y, z, 3.4 * size, 0xffd9a0, 0.35); }
  function kill(r, how = 'shot') {
    if (!r.alive) return; const [x, y, z] = middle(r); gone(r); (pack.GONE[r.kind] ?? crew.GONE[r.kind])?.(r, how); crew.fell(r, how); if (r.of?.alive && how !== 'end') r.of.P.lost?.(r.of, r); if (r.site) { topple(r); dead(r, how); return; }
    if (how === 'hen') { fx.puff(x, y, z, 12, 0.6, 0xfff6e2, 4); fx.petals(x, y, z, 12, 5); fx.bolts(x, y, z, KIND[r.kind].embers); dead(r, how); return; }
    const size = ({ mite: 0.6, popper: 1, drone: 0.8, strider: 1.1, warden: 1.2, brute: 2.6, kite: 1.4, tanker: 4, auditor: 1, mender: 0.9, parasol: 1.4, tumbler: 1.2, auger: 1, hound: 0.8, nester: r.gen ? 0.9 : 1.4, purser: 1.5, sower: 1.3, bobber: 0.7, paver: 3, serpent: 0.9, drum: 2.6, pylon: 2, anchor: 2, knee: 1.8, pod: 2 }[r.kind] ?? KIND[r.kind].size ?? 1) * (r.senior ? 1.7 : 1); boom(x, y, z, size); fx.scrap(x, y, z, Math.round(8 + 9 * size), 6 + 3 * size); fx.bolts(x, y, z, KIND[r.kind].embers * (r.senior ? 3 : 1)); sound.play(r.big || r.senior ? 'bigboom' : r.kind === 'mite' ? 'pow' : 'boom', r); dead(r, how);
    if (r.kind === 'popper' || r.kind === 'bobber' || r.kind === 'tanker') bursts.push({ x, y, z, t: 0.09, R: r.kind === 'tanker' ? 15 : 6.5, dmg: r.kind === 'tanker' ? 260 : 75 });
  }
  const bursts = [];                                               // blasts that go a moment later, so a string of them ripples

  // ---- Hens ----
  const hens = []; let coop = 0;
  function hen(r, fuse = 0) { if (!r.alive || r.site || r.big) return; const [x, y, z] = middle(r); let h = hens[coop]; if (!h) { h = hens[coop] = { root: createHen() }; scene.add(h.root); } coop = (coop + 1) % HENS; Object.assign(h, { x, y, z, vx: r.vx * 0.3, vy: 5, vz: r.vz * 0.3, heading: rnd(-3, 3), wait: 0, t: rnd(0, 9), go: 0, up: true, fuse }); h.root.visible = true; kill(r, 'hen'); }
  function henhouse(dt, you) {
    for (const h of hens) {
      if (!h.root.visible) continue; const far = Math.hypot(h.x - you.x, h.z - you.z); h.t += dt; h.wait -= dt; if (far > 220) { h.root.visible = false; continue; }
      if (h.fuse > 0) { h.fuse -= dt; h.root.scale.setScalar(1.35 + 0.25 * Math.sin(h.fuse * 30)); let near = null, best = 30; for (const b of list) { const d = Math.hypot(b.x - h.x, b.z - h.z); if (!b.site && d < best) { best = d; near = b; } } if (near && !h.up) { h.heading = Math.atan2(near.x - h.x, near.z - h.z); h.go = 13; h.wait = 1; } if (h.fuse <= 0 || near && best < 1.8 && h.fuse < 3.4) { h.root.visible = false; h.root.scale.setScalar(1.35); boom(h.x, h.y + 0.4, h.z, 1.5); fx.petals(h.x, h.y + 0.4, h.z, 14, 8); sound.play('boom', h); blast(h.x, h.y + 0.5, h.z, 6, 80); continue; } }
      if (h.up) { h.vy = Math.max(h.vy - 13 * dt, -4); h.x += h.vx * dt; h.z += h.vz * dt; h.y += h.vy * dt; const g = floorAt(h.x, h.z, h.y, 1); if (h.y <= g && h.vy < 0) { h.y = g; h.up = false; } }
      else { if (h.wait < 0) { h.wait = rnd(0.8, 3); h.go = Math.random() < 0.55 ? rnd(0.8, 1.6) : 0; h.heading += rnd(-1.5, 1.5); if (far < 12 && Math.random() < 0.3) sound.play('cluck', h, 0.5); } const shy = far < 3.5 && !(h.fuse > 0), run = shy ? 5 : h.go; if (shy) h.heading = Math.atan2(h.x - you.x, h.z - you.z); const x = h.x + Math.sin(h.heading) * run * dt, z = h.z + Math.cos(h.heading) * run * dt, g = floorAt(x, z, h.y, 0.8); if (g < h.y - 0.9 || blocked(x, z, h.y + 0.3, h.y + 0.6, 0.25)) h.heading += 2; else { h.x = x; h.z = z; h.y = g; } h.run = run; }
      const peck = !h.up && !h.run && Math.sin(h.t * 1.3) > 0.2 ? 0.45 + 0.35 * Math.sin(h.t * 14) : 0; h.root.position.set(h.x, h.y + (h.run ? 0.05 * Math.abs(Math.sin(h.t * 16)) : 0), h.z); h.root.rotation.set(peck, h.heading, h.up ? Math.sin(h.t * 22) * 0.35 : h.run ? 0.12 * Math.sin(h.t * 16) : 0, 'YXZ');
    }
  }

  // ---- What they shoot ----
  const sees = (r, you, far) => { if (r.sawT > clock) return r.saw; const [x, y, z] = middle(r), dx = you.x - x, dy = you.y + 1 - y, dz = you.z - z, d = Math.hypot(dx, dy, dz); r.sawT = clock + 0.25; return r.saw = d < far && cast(x, y, z, dx / d, dy / d, dz / d, d - 1, 1.2) >= d - 1.01; };
  function shoot(x, y, z, you, speed, { lead = 0.6, off = 0, dmg = 7, wild = 0.02 } = {}) {
    const t = Math.hypot(you.x - x, you.z - z) / speed * lead, dx = you.x + you.vx * t - x, dy = you.y + 1 + you.vy * t * 0.7 - y, dz = you.z + you.vz * t - z, d = Math.hypot(dx, dy, dz) || 1, a = Math.atan2(dx, dz) + off + rnd(-wild, wild), h = Math.hypot(dx, dz) / d; shots.enemy({ x, y, z, vx: Math.sin(a) * h * speed, vy: (dy / d + rnd(-wild, wild)) * speed, vz: Math.cos(a) * h * speed, dmg });
  }
  function lob(r, x, y, z, you, wide = 2) {
    const tx = you.x + you.vx * 0.9 + rnd(-wide, wide), tz = you.z + you.vz * 0.9 + rnd(-wide, wide), ty = floorAt(tx, tz, you.y + 1, 1); if (ty < you.y - 14) return shoot(x, y, z, you, 30, { dmg: 10 }); const T = 1.7, g = 18;
    shots.enemy({ x, y, z, vx: (tx - x) / T, vy: (ty - y) / T + g * T / 2, vz: (tz - z) / T, g, dmg: 18, gob: true }); fx.ring(tx, ty + 0.15, tz, 3.6, 0xff5a3c, T); sound.play('lob', r);
  }
  const turn = (r, to, rate, dt) => { r.heading = wrap(r.heading + clamp(wrap(to - r.heading), -rate * dt, rate * dt)); };
  const go = (r, a, v, dt, grip = 6) => { const k = 1 - Math.exp(-grip * dt); r.vx += (Math.sin(a) * v - r.vx) * k; r.vz += (Math.cos(a) * v - r.vz) * k; };
  function stroll(r, dt, v = 2) { if ((r.wait -= dt) < 0) { r.wait = rnd(1.5, 4); const hx = r.home[0] - r.x, hz = r.home[2] - r.z; r.turnTo = Math.hypot(hx, hz) > 11 ? Math.atan2(hx, hz) : rnd(-3, 3); r.idle = Math.random() < 0.35; } turn(r, r.turnTo, 3, dt); go(r, r.heading, r.idle ? 0 : v, dt); }
  const slot = secs => { if (gap > 0) return false; gap = secs; return true; };                  // they take turns to shoot, or a crowd would be a wall of fire

  // ---- Each kind ---- to: the way to you; d: how far
  const DO = {
    mite(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 2.6); r.wait -= dt; const dy = you.y - r.y;
      if (r.state === 'crouch') { go(r, to, 0, dt, 14); turn(r, to, 14, dt); if (r.wait < 0) { r.state = 'leap'; r.toss = true; r.leap = true; r.y += 0.05; const T = 0.5; r.vx = (you.x + you.vx * 0.3 - r.x) / T; r.vz = (you.z + you.vz * 0.3 - r.z) / T; const l = Math.hypot(r.vx, r.vz); if (l > 15) { r.vx *= 15 / l; r.vz *= 15 / l; } r.vy = clamp(dy / T + 6, 5, 13); sound.play('spring', r, 0.6); } return; }
      r.leap = false; const weave = Math.sin(clock * 3.1 + r.step * 5) * clamp(d / 14, 0.1, 0.8); turn(r, to + weave, 9, dt); go(r, r.heading, d > 70 ? 6 : 11.5 * r.k, dt, 7); if (d < 6.5 && dy < 5 && dy > -4 && r.wait < 0 && you.alive) { r.state = 'crouch'; r.wait = 0.24; }
    },
    popper(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 3); if (r.fuse) { r.fuse -= dt; go(r, to, 5, dt); if (Math.floor(r.fuse * 9) !== Math.floor((r.fuse + dt) * 9)) { sound.play('lock', r, 0.8); r.flash = 0.8; } if (r.fuse <= 0) { r.fuse = 0; const [x, y, z] = middle(r); if (Math.hypot(you.x - x, you.y + 0.9 - y, you.z - z) < 5) hurt(20, (you.x - x) * 2.4, 8, (you.z - z) * 2.4); kill(r, 'self'); } return; }
      turn(r, to, 2.6, dt); go(r, r.heading, 14.5, dt, 2.5); if (d < 3.6 && Math.abs(you.y - r.y) < 4) r.fuse = 0.5;
    },
    strider(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 2.2); turn(r, to, 4.5, dt); r.wait -= dt; r.swap = (r.swap ?? rnd(1, 3)) - dt; if (r.swap < 0) { r.swap = rnd(1.4, 3.4); r.way = -r.way; }
      go(r, to + (d > 27 ? 0.35 : d < 13 ? Math.PI - 0.5 : 1.57) * r.way, r.burst ? 1.5 : d > 27 ? 7 : 4.6, dt);
      if (r.burst) { r.next -= dt; if (r.next < 0) { r.next = 0.13; r.burst--; const s = r.burst % 2 ? 1 : -1, c = Math.cos(r.heading), n = Math.sin(r.heading), x = r.x + c * 0.92 * s + n * 1.2, z = r.z - n * 0.92 * s + c * 1.2; shoot(x, r.y + 2.25, z, you, 42, { dmg: 7, wild: 0.03, lead: 0.85 }); fx.glow(x, r.y + 2.25, z, 0.5, 0xff9a4a, 0.08); r.kick = 1; sound.play('zap', r, 0.6); } }
      else if (r.wait < 0) { if (d < 46 && you.alive && sees(r, you, 48) && slot(0.28)) { r.wait = rnd(1.8, 3); r.burst = 4; r.next = 0.45; fx.glow(r.x + Math.sin(r.heading), r.y + 2.4, r.z + Math.cos(r.heading), 0.9, 0xff5a2c, 0.42); sound.play('charge', r, 0.5); } else r.wait = 0.3; }
    },
    warden(r, dt, you, d, to) {
      if (r.toss) return; r.knock = Math.max(0, (r.knock ?? 0) - 5 * dt); r.swing = Math.max(0, (r.swing ?? 0) - 3 * dt); if (!r.mad) return stroll(r, dt, 1.4); r.wait -= dt; turn(r, to, 2.3, dt); go(r, r.heading, d > 2.6 ? r.shield ? 5 : 8 : 0, dt); if (r.wind) { r.wind -= dt; if (r.wind <= 0) { r.wind = 0; r.swing = 1; sound.play('sling', r); if (d < 3.6 && Math.abs(you.y - r.y) < 2.2) hurt(14, Math.sin(r.heading) * 17, 8, Math.cos(r.heading) * 17); } } else if (d < 3.1 && r.wait < 0 && you.alive) { r.wind = 0.4; r.wait = 1.5; }
    },
    drone(r, dt, you, d) {
      if (r.toss) { r.vy -= 24 * dt; return; } r.wait -= dt; let tx, ty, tz; if (!r.mad) { tx = r.home[0] + 9 * Math.sin(r.t * 0.4 + r.step); tz = r.home[2] + 9 * Math.cos(r.t * 0.3 + r.step); ty = r.home[1] + Math.sin(r.t); } else { const a = r.step + r.t * 0.4 * r.way, far = you.air ? 17 : 13; tx = you.x + you.vx * 0.6 + Math.sin(a) * far; tz = you.z + you.vz * 0.6 + Math.cos(a) * far; ty = you.y + 5 + 2.2 * Math.sin(r.t * 1.3 + r.step); }
      ty = Math.max(ty, floorAt(r.x, r.z, r.y, 0) + 2.4); const dx = tx - r.x, dy = ty - r.y, dz = tz - r.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.min(r.mad ? 15 + Math.hypot(you.vx, you.vz) * 0.6 : 4, l * 1.7), k = 1 - Math.exp(-2.8 * dt); r.vx += (dx / l * v - r.vx) * k; r.vy += (dy / l * v - r.vy) * k; r.vz += (dz / l * v - r.vz) * k; turn(r, r.mad ? Math.atan2(you.x - r.x, you.z - r.z) : Math.atan2(r.vx, r.vz), 6, dt);
      if (r.aim) { r.aim -= dt; if (Math.random() < 30 * dt) fx.glow(r.x + Math.sin(r.heading) * 0.7, r.y - 0.1, r.z + Math.cos(r.heading) * 0.7, 0.55, 0xff7a3c, 0.12); if (r.aim <= 0) { r.aim = 0; shoot(r.x + Math.sin(r.heading) * 0.8, r.y - 0.2, r.z + Math.cos(r.heading) * 0.8, you, 33, { dmg: 7, lead: 0.8 }); sound.play('zap', r, 0.5); } } else if (r.mad && r.wait < 0) { if (d < 45 && you.alive && sees(r, you, 46) && slot(0.22)) { r.aim = 0.45; r.wait = rnd(1.6, 3); } else r.wait = 0.3; }
    },
    brute(r, dt, you, d, to) {
      r.slam = Math.max(0, (r.slam ?? 0) - dt); if (!r.mad) return stroll(r, dt, 1.4); r.wait -= dt; turn(r, to, 1.9, dt);
      if (r.wind) { r.wind -= dt; go(r, to, 0, dt, 9); if (r.wind <= 0) { r.wind = 0; r.slam = 0.5; const x = r.x + Math.sin(r.heading) * 3, z = r.z + Math.cos(r.heading) * 3; sound.play('slam', r); sound.play('boom', r); fx.ring(x, r.y + 0.3, z, 10, 0xffb27a, 0.5); fx.puff(x, r.y, z, 18, 0.9, 0xd9cdb8, 9); if (Math.hypot(you.x - x, you.z - z) < 8.5 && you.y < r.y + 1.6) hurt(24, Math.sin(to) * 14, 11, Math.cos(to) * 14); } return; }
      go(r, r.heading, d > 5 ? 5.2 : 0, dt, 4); if (r.wait > 0 || !you.alive) return; if (d < 9 && Math.abs(you.y - r.y) < 5) { r.wind = 0.75; r.wait = 2.6; fx.ring(r.x + Math.sin(r.heading) * 3, floorAt(r.x, r.z, r.y, 1) + 0.2, r.z + Math.cos(r.heading) * 3, 8.5, 0xff5a3c, 0.75); sound.play('rev', r); } else if (d < 62) { r.wait = 2.8; for (let i = 0; i < 3; i++) lob(r, r.x, r.y + 5.4, r.z, you, i ? 6 : 1); } else r.wait = 0.5;
    },
    // Little aircraft of their own. They come round behind you if you are flying, and dive on you if you are not.
    kite(r, dt, you, d) {
      if (r.stun) { r.vy -= 18 * dt; r.heading += 4 * dt; return; } r.wait -= dt; let want, pitch, v = 20; const [mx, my, mz] = [r.x, r.y, r.z], flat = Math.hypot(you.x - mx, you.z - mz), fast = Math.hypot(you.vx, you.vy, you.vz);
      if (!r.mad) { const a = r.step + clock * 0.24; const tx = r.home[0] + Math.sin(a) * 46, tz = r.home[2] + Math.cos(a) * 46; want = Math.atan2(tx - mx, tz - mz); pitch = clamp((r.home[1] - my) * 0.04, -0.5, 0.5); }
      else if (r.away > 0) { r.away -= dt; want = r.out; pitch = clamp((you.y + 26 - my) * 0.05, -0.2, 0.7); v = 34; }
      else { const lead = you.air ? 0.5 : 0.2; want = Math.atan2(you.x + you.vx * lead - mx, you.z + you.vz * lead - mz); pitch = Math.atan2(you.y + 1 - my, Math.max(flat, 4)); v = you.air ? clamp(fast + (d - 26) * 0.5, 17, 58) : 30; if (d < (you.air ? 11 : 20)) { r.away = rnd(1.4, 2.4); r.out = want + rnd(-0.9, 0.9); } }
      const off = wrap(want - r.heading), rate = clamp(off * 2.6, -1.7, 1.7); r.heading = wrap(r.heading + rate * dt); r.bank = (r.bank ?? 0) + (-rate * 0.7 - (r.bank ?? 0)) * Math.min(1, 5 * dt); const low = floorAt(mx, mz, my, 2) + 5; if (my < low + 7) pitch = Math.max(pitch, (low + 7 - my) * 0.12); r.dip = (r.dip ?? 0) + (pitch - (r.dip ?? 0)) * Math.min(1, 3.2 * dt); r.s = (r.s ?? 20) + (v - (r.s ?? 20)) * Math.min(1, 1.6 * dt);
      r.vx = Math.sin(r.heading) * Math.cos(r.dip) * r.s; r.vz = Math.cos(r.heading) * Math.cos(r.dip) * r.s; r.vy = Math.sin(r.dip) * r.s; if (Math.random() < 14 * dt && d < 120) fx.puff(mx - r.vx * 0.05, my, mz - r.vz * 0.05, 1, 0.28, 0xffffff, 0.4);
      if (r.burst) { r.next -= dt; if (r.next < 0) { r.next = 0.1; r.burst--; for (const s of [-1, 1]) shoot(mx + Math.cos(r.heading) * 1.4 * s + Math.sin(r.heading), my, mz - Math.sin(r.heading) * 1.4 * s + Math.cos(r.heading), you, 62, { dmg: 4, wild: 0.05 }); sound.play('zap', r, 0.5); } } else if (r.mad && !(r.away > 0) && r.wait < 0 && Math.abs(off) < 0.3 && d < 70 && d > 14 && you.alive) { r.burst = 5; r.next = 0; r.wait = rnd(1.6, 2.8); }
    },
    tanker(r, dt, you, d) {
      r.leg = (r.leg ?? r.step) + dt * 0.014 * r.way; const x = Math.sin(r.leg) * 250, z = Math.cos(r.leg) * 210; const a = Math.atan2(x - r.x, z - r.z); turn(r, a, 0.4, dt); go(r, r.heading, 6.5, dt, 1); r.vy = (r.home[1] + 2 * Math.sin(clock * 0.5) - r.y) * 0.4; r.wait -= dt;
      if (r.mad && r.wait < 0 && d < 80 && you.alive) { r.wait = 3; const flat = Math.hypot(you.x - r.x, you.z - r.z); if (flat < 45 && you.y < r.y - 8 && list.filter(q => q.from === r).length < 3) { const m = add('popper', r.x, r.y - 4, r.z, { mad: true, from: r }); if (m) { m.toss = true; m.vx = (you.x - r.x) * 0.3; m.vz = (you.z - r.z) * 0.3; sound.play('lob', r); } } else for (let i = -1; i < 2; i++) shoot(r.x, r.y - 3, r.z, you, 30, { off: i * 0.12, dmg: 7 }); }
    },
  };

  Object.assign(DO, {
    // Stands well off on its long legs and looks at you down a red line; then it fires once. Get something between you, or get there first.
    auditor(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 1.2); r.wait -= dt; turn(r, to, 3, dt); const ex = r.x + Math.sin(r.heading) * 1.1 * r.k, ey = r.y + 3.15 * r.k, ez = r.z + Math.cos(r.heading) * 1.1 * r.k;
      if (r.look) { r.look -= dt; go(r, to, 0, dt, 9); const a = r.at, held = r.look < 0.28; if (!held) { const k = 1 - Math.exp(-7 * dt); a[0] += (you.x + you.vx * 0.12 - a[0]) * k; a[1] += (you.y + 1 - a[1]) * k; a[2] += (you.z + you.vz * 0.12 - a[2]) * k; } const dx = a[0] - ex, dy = a[1] - ey, dz = a[2] - ez, l = Math.hypot(dx, dy, dz) || 1, far = Math.min(l + 20, cast(ex, ey, ez, dx / l, dy / l, dz / l, l + 20, 1.2)); shots.line(ex, ey, ez, ex + dx / l * far, ey + dy / l * far, ez + dz / l * far, held ? 0.11 : 0.045, held ? 0xffe0c0 : 0xff3a2c); if (Math.random() < 20 * dt) fx.glow(ex, ey, ez, 0.7, 0xff3a2c, 0.12); if (r.look <= 0) { r.look = 0; r.kick = 1; shots.enemy({ x: ex, y: ey, z: ez, vx: dx / l * 190, vy: dy / l * 190, vz: dz / l * 190, dmg: 24 }); fx.glow(ex, ey, ez, 1.4, 0xffb27a, 0.12); sound.play('snipe', r, 0.8); } return; }
      go(r, to + (d < 26 ? Math.PI : d > 75 ? 0 : 1.57 * r.way), d < 26 ? 6.5 : d > 75 ? 5 : 1.6, dt); if (r.wait < 0 && you.alive) { if (d < 130 && sees(r, you, 130) && slot(0.3)) { r.look = 1.55; r.wait = rnd(3.2, 4.6); r.at = [you.x, you.y + 1, you.z]; sound.play('charge', r, 0.9); } else r.wait = 0.4; }
    },
    // Keeps out of your way and mends the others. Nothing else it does.
    mender(r, dt, you, d) {
      if (r.toss) { r.vy -= 24 * dt; return; } if (!(r.pick = (r.pick ?? 0) - dt > 0 ? r.pick - dt : 0)) { r.pick = 0.6; let worst = 0.97, to = null; for (const o of list) if (o !== r && !o.site && o.kind !== 'mender' && Math.hypot(o.x - r.x, o.z - r.z) < 34) { const k = o.hp / o.full; if (k < worst) { worst = k; to = o; } } r.ward = to; }
      if (r.ward && !r.ward.alive) r.ward = null; const w = r.ward, ax = r.x - you.x, az = r.z - you.z, l0 = Math.hypot(ax, az) || 1; let tx = r.home[0] + 6 * Math.sin(r.t * 0.5 + r.step), ty = r.home[1] + 1.5 * Math.sin(r.t), tz = r.home[2] + 6 * Math.cos(r.t * 0.5 + r.step); if (w) { tx = w.x + ax / l0 * 6; tz = w.z + az / l0 * 6; ty = w.y + w.tall + 3; } else if (r.mad && d < 24) { tx = r.x + ax / l0 * 12; tz = r.z + az / l0 * 12; ty = you.y + 8; } ty = Math.max(ty, floorAt(r.x, r.z, r.y, 0) + 3);
      const dx = tx - r.x, dy = ty - r.y, dz = tz - r.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.min(r.mad ? 13 : 4, l * 1.8), k = 1 - Math.exp(-3 * dt); r.vx += (dx / l * v - r.vx) * k; r.vy += (dy / l * v - r.vy) * k; r.vz += (dz / l * v - r.vz) * k; turn(r, w ? Math.atan2(w.x - r.x, w.z - r.z) : Math.atan2(r.vx, r.vz), 6, dt);
      if (w && Math.hypot(w.x - r.x, w.y - r.y, w.z - r.z) < 14) { w.hp = Math.min(w.full, w.hp + (12 + w.full * 0.07) * (r.senior ? 2 : 1) * dt); const [x, y, z] = middle(w); shots.line(r.x, r.y - 0.2, r.z, x, y, z, 0.07 + 0.03 * Math.sin(r.t * 30), 0x8dff9a); if (Math.random() < 12 * dt) fx.glow(x + rnd(-0.6, 0.6), y + rnd(-0.6, 0.6), z + rnd(-0.6, 0.6), 0.4, 0x8dff9a, 0.25); }
    },
    // Walks with the others under its roof. Go in under it yourself, or scrap it: it is not covered by its own.
    parasol(r, dt, you, d, to) { if (r.toss) return; r.open = Math.min(1, (r.open ?? 0) + dt * 2); if (!r.mad) return stroll(r, dt, 1.2); turn(r, to, 2, dt); go(r, r.heading, d > 15 ? 4.4 : d < 9 ? -3 : 0, dt); r.wait -= dt; if (d < 5 && r.wait < 0 && you.alive) { r.wait = 2.6; fx.ring(r.x, r.y + 0.6, r.z, 6, 0x8fe8ff, 0.35); sound.play('thump', r); hurt(10, Math.sin(to) * 18, 8, Math.cos(to) * 18); } },
    // A wheel with a temper. It winds up, comes straight at where you were, and if it meets a wall it sits down and sees stars.
    tumbler(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 2.4); r.wait -= dt; if (r.wind) { r.wind -= dt; go(r, r.heading + Math.PI, 2, dt, 9); turn(r, to, 5, dt); r.roll = (r.roll ?? 0) + 30 * dt; if (Math.random() < 30 * dt) fx.puff(r.x, r.y, r.z, 1, 0.4, 0xd9cdb8, 3); if (r.wind <= 0) { r.wind = 0; r.rush = 1.5; r.hitYou = false; sound.play('boost', r); } return; }
      if (r.rush) { r.rush -= dt; turn(r, to, 0.5, dt); const v0 = Math.hypot(r.vx, r.vz); go(r, r.heading, 27, dt, 6); if (Math.random() < 24 * dt) fx.puff(r.x, r.y, r.z, 1, 0.5, 0xd9cdb8, 2); if (!r.hitYou && you.alive && Math.hypot(you.x - r.x, you.z - r.z) < r.r + you.wide + 0.3 && Math.abs(you.y - r.y) < 2.2) { r.hitYou = true; hurt(17, Math.sin(r.heading) * 20, 9, Math.cos(r.heading) * 20); } if (r.rush < 1.1 && v0 < 9) { r.rush = 0; r.stun = 2.4; fx.scrap(r.x, r.y + 1.2, r.z, 8, 7); sound.play('clang', r, 1.3); fx.ring(r.x, r.y + 1.3, r.z, 2.4, 0xffe28a, 0.4, false); } if (r.rush <= 0) { r.rush = 0; r.wait = rnd(0.7, 1.4); } return; }
      turn(r, to, 3, dt); go(r, to + (d < 16 ? 2.4 : 0.5) * r.way, 6.5, dt); if (r.wait < 0 && d < 38 && Math.abs(you.y - r.y) < 5 && you.alive) { r.wind = 0.75; r.wait = 1; sound.play('rev', r, 0.8); }
    },
    // Goes under the ground, where nothing can touch it, and comes up where you are standing. Watch the earth.
    auger(r, dt, you, d, to) {
      if (r.toss) return; if (!r.mad) return stroll(r, dt, 1.6); r.wait -= dt; const flat = Math.hypot(you.x - r.x, you.z - r.z), low = you.y - floorAt(you.x, you.z, you.y, 1) < 3 && terrain(r.x, r.z) > -0.3 && Math.abs(terrain(r.x, r.z) - r.y) < 1;
      if (r.under) { r.dug = Math.min(1, r.dug + 4 * dt); if (r.up) { r.up -= dt; go(r, to, 0, dt, 12); if (Math.random() < 50 * dt) fx.puff(r.x + rnd(-1, 1), r.y, r.z + rnd(-1, 1), 1, 0.5, 0xa98a6a, 4); if (r.up <= 0) { r.up = 0; r.under = false; r.wait = 3.6; r.burst = 3; r.next = 0.7; fx.scrap(r.x, r.y + 0.4, r.z, 8, 9, [0x8a6a50, 0xa98a6a]); fx.puff(r.x, r.y, r.z, 12, 0.7, 0xa98a6a, 7); sound.play('slam', r); if (flat < 3 && Math.abs(you.y - r.y) < 2.4 && you.alive) hurt(15, Math.sin(to) * 9, 12, Math.cos(to) * 9); } return; } turn(r, to, 6, dt); go(r, r.heading, Math.min(13, flat * 2.4), dt, 5); if (Math.random() < 26 * dt) fx.puff(r.x, r.y, r.z, 1, 0.42, 0xa98a6a, 1.6); if (flat < 1.8 || r.wait < -6 || !low && flat < 14) { r.up = 0.55; fx.ring(r.x, r.y + 0.15, r.z, 3, 0xff5a3c, 0.55); sound.play('rev', r, 0.5); } return; }
      r.dug = Math.max(0, (r.dug ?? 0) - 6 * dt); turn(r, to, 5, dt); go(r, to, 0, dt, 8); if (r.burst) { r.next -= dt; if (r.next < 0) { r.next = 0.28; r.burst--; for (const o of [-0.16, 0, 0.16]) shoot(r.x, r.y + 1.9, r.z, you, 34, { off: o, dmg: 6 }); r.kick = 1; sound.play('zap', r, 0.6); } } else if (r.wait < 0 && you.alive && low) { r.under = true; r.dug = 0; r.wait = 0; fx.puff(r.x, r.y, r.z, 8, 0.6, 0xa98a6a, 5); sound.play('thump', r, 0.6); } else if (r.wait < 0) { r.wait = 2; r.burst = 2; r.next = 0.3; }
    },
  });

  const T = { scene, fx, sound, shots, hurt, pull, note, list, shoot, lob, turn, go, stroll, slot, sees, add, kill, boom, blast, middle, eyeOf, drop: gone, get clock() { return clock; }, fight: (...a) => fight(...a), touchdown: (...a) => touchdown(...a), trail: (...a) => trail(...a) }, pack = createPack(T), crew = createCrew(T), kinds = createProbes(T); Object.assign(DO, pack.DO, crew.DO); const HIDE = { ...pack.HIDE, ...crew.HIDE }, AFLOAT = new Set(['kite', 'sower', 'bobber', 'serpent', 'jouster', 'starling', 'totem']);   // these go on even when stunned

  // ---- The probes themselves ---- this one is the harvester; the other kinds are in probes.js and answer to the same names.
  // They come down out of the sky, turn the water black, and sit there drinking. The eye is the soft part.
  const shells = new Map(), beam = { on: false };
  const MAKES = { harvester: { name: 'Harvester probe', what: 'A harvester', tip: 'That is a harvester. It is all hull, except the eye.', hp: 1, solid: [5.7, 13.4, 20.2], top: 30, girth: 6, squash: 0.75, build: harvester, middle: r => [r.x, r.y + 16.8 * r.k, r.z], eye: r => [r.x + Math.sin(r.heading) * 6 * r.k, r.y + 16.6 * r.k, r.z + Math.cos(r.heading) * 6 * r.k], pose(r, a) { a.head.position.y = 17 + 0.35 * Math.sin(r.t * 0.9) - 2.5 * r.legs; a.head.rotation.y = r.heading; a.pipe.scale.x = a.pipe.scale.z = 1 + 0.07 * Math.sin(r.t * 5); } }, ...kinds.KINDS };
  const sized = r => { r.girth = (typeof r.P.girth === 'function' ? r.P.girth(r) : r.P.girth) * r.k; r.r = r.girth * 1.067; };
  function land(site, level, { boss = false, quiet = false, make = 'harvester' } = {}) {
    const P = MAKES[make], k = boss ? 1.45 : 1, full = Math.round(2300 * P.hp * (1 + 0.4 * (level - 1)) * (boss ? 2.1 : 1)), a = P.build(); a.root.scale.setScalar(k); scene.add(a.root);
    let solid = shells.get(site.id); if (!solid) { solid = addSolid({ k: 'cyl', x: site.x, z: site.z, r: 11, y0: site.y + 14, y1: site.y + 20, off: true }); shells.set(site.id, solid); } if (P.solid) Object.assign(solid, { r: P.solid[0] * k, y0: site.y + P.solid[1] * k, y1: site.y + P.solid[2] * k });
    const r = { kind: 'probe', make, P, parts: [], site, level, boss, k, a, solid, x: site.x, y: site.y + (quiet || P.sink ? 0 : 330), z: site.z, vx: 0, vy: 0, vz: 0, heading: rnd(-3, 3), hp: full, full, was: full, r: 6, mid: 6, tall: P.top * k, t: 0, flash: 0, stun: 0, wait: 4, alive: true, state: quiet ? 'on' : 'shut', legs: 0, name: boss ? `Regional Manager, ${P.name.toLowerCase()}` : `${P.name}, grade ${level}` };
    list.push(r); P.init?.(r, quiet); sized(r); if (quiet) solid.off = !P.solid; else { const g = floorAt(site.x, site.z, site.y + 2, 1); fx.ring(site.x, g + 0.4, site.z, 24, 0xff5a3c, 3.2); sound.play('horn', null, 0.6); } return r;
  }
  function trail(r, y) { for (let i = 0; i < 2; i++) fx.glow(r.x + rnd(-4, 4), y + rnd(10, 40), r.z + rnd(-4, 4), rnd(2, 5), 0xff8a3c, 0.6); fx.puff(r.x + rnd(-3, 3), y + 26, r.z + rnd(-3, 3), 1, 3.5, 0xfff1dc, 2); }
  function touchdown(r, slam = 1) { if (!r.P.sink) r.y = r.site.y; r.state = 'on'; r.legs = 1; r.solid.off = !r.P.solid; r.a.root.rotation.y = 0; r.P.down?.(r); landed(r); if (!slam) { sound.play('horn', r); return; } sound.play('bigboom', r, 1.6); const g = floorAt(r.x, r.z, r.y + 2, 1); fx.ring(r.x, g + 0.5, r.z, 60, 0xffb27a, 1.1); fx.ring(r.x, g + 0.8, r.z, 34, 0xffffff, 0.7); fx.puff(r.x, g, r.z, 40, 3, 0xe8e0d6, 22); blast(r.x, r.y + 3, r.z, 16, 200 * slam, { skip: r }); }
  function probe(r, dt, you, d) {
    r.t += dt; r.legs *= Math.exp(-3 * dt); sized(r); if (r.state === 'shut' && r.P.sink) return r.P.sink(r, dt); if (r.state === 'shut') { r.vy = Math.max(-150, r.vy - 60 * dt); r.y += r.vy * dt; trail(r, r.y); if (r.y <= r.site.y) touchdown(r); return; }
    const on = (d < 120 || r.air && Math.hypot(you.x - r.x, you.z - r.z) < 90) && you.alive; turn(r, on ? Math.atan2(you.x - r.x, you.z - r.z) : r.heading + 0.4, r.beam ? 0.5 : 1.1, dt); if (on && !r.met) { r.met = true; sound.play('horn', r, 0.8); met(r); } if (!on) r.beam = 0; if (r.P.think) r.P.think(r, dt, you, d); else if (on) fight(r, dt, you, d);
  }
  // What the harvester does, and the head of a stack: shells, a fan of shots, and then the beam.
  function fight(r, dt, you, d) {
    const [ex, ey, ez] = eyeOf(r), top = ey + 4.4 * r.k; r.wait -= dt;
    if (r.charge) { r.charge -= dt; if (Math.random() < 40 * dt) fx.glow(ex + rnd(-1, 1), ey + rnd(-1, 1), ez + rnd(-1, 1), 2.6 - r.charge, 0xff5a2c, 0.18); if (r.charge <= 0) { r.charge = 0; r.beam = r.boss ? 3.2 : 2.3; r.aim = [you.x + rnd(-1, 1) * 9, you.y + 0.5, you.z + rnd(-1, 1) * 9]; sound.play('rev', r); } }
    else if (r.beam > 0) {                                          // follows you, a little slower than you run
      r.beam -= dt; const a = r.aim, dx = you.x - a[0], dy = you.y + 0.9 - a[1], dz = you.z - a[2], l = Math.hypot(dx, dy, dz) || 1, v = Math.min(l, (you.air ? 15 : 7.4) * dt); a[0] += dx / l * v; a[1] += dy / l * v; a[2] += dz / l * v; const bx = a[0] - ex, by = a[1] - ey, bz = a[2] - ez, bl = Math.hypot(bx, by, bz), far = cast(ex + bx / bl * 3, ey + by / bl * 3, ez + bz / bl * 3, bx / bl, by / bl, bz / bl, bl + 14, 1.2) + 3; shots.line(ex, ey, ez, ex + bx / bl * far, ey + by / bl * far, ez + bz / bl * far, 0.55 + 0.15 * Math.sin(r.t * 50), 0xff5a2c); shots.line(ex, ey, ez, ex + bx / bl * far, ey + by / bl * far, ez + bz / bl * far, 0.24, 0xfff3d0);
      const hx = ex + bx / bl * far, hy = ey + by / bl * far, hz = ez + bz / bl * far; if (Math.random() < 40 * dt) { fx.puff(hx, hy, hz, 1, 0.8, 0xffc9a0, 3); fx.glow(hx, hy, hz, 1.6, 0xff7a3c, 0.15); } if (l < 1.7) hurt(13, bx / bl * 6, 4, bz / bl * 6); if (r.beam <= 0) r.wait = rnd(2.2, 3.4);
    } else if (r.wait < 0) { const n = r.turnNo = (r.turnNo ?? 0) + 1; if (n % 3 === 0 && d < 95) r.charge = 1.2; else if (n % 3 === 1) { r.wait = 3.2; for (let i = 0; i < 3 + Math.min(3, r.level); i++) lob(r, r.x, top, r.z, you, i ? 9 : 1.5); } else { r.wait = 2.6; for (let i = 0; i < 7; i++) shoot(ex, ey, ez, you, 26, { off: (i - 3) * 0.13, dmg: 8, lead: 0.3 }); sound.play('zap', r); } }
  }
  // Thrown out of the probe's belly, and they come down in a ring round it: a mini wave, after you (`from` the probe), or its guards, who have not seen you yet. jobs.js says when.
  function squad(r, kinds, more) { const belly = Math.max(r.y + 3, middle(r)[1] - 6.8 * r.k), out = kinds.map((kind, i) => { const a = i / kinds.length * 6.28 + rnd(0, 1), m = add(kind, r.x + Math.sin(a) * 3, belly, r.z + Math.cos(a) * 3, { t: rnd(0, 6), ...more }); if (!m) return null; const v = rnd(7, 13); m.vx = Math.sin(a) * v; m.vz = Math.cos(a) * v; m.vy = rnd(4, 9); if (m.walks) { m.toss = true; m.leap = true; } return m; }); fx.puff(r.x, belly + 1, r.z, 10, 1.4); sound.play('thump', r); return out.filter(Boolean); }
  // ---- One goes over ---- it staggers, blows up from the feet, and the head comes down into the river.
  function topple(r) { r.dyingT = 0; r.lean = rnd(0, 6.28); r.high_ = middle(r)[1] - r.y; falling.push(r); r.solid.off = true; r.P.gone?.(r); sound.play('bigboom', r, 1.4); for (const b of [...list]) if (b.from === r || b.post === r || b.of === r) { b.stun = 9; b.end = rnd(0.5, 2.6); } }
  function collapse(dt, you) {
    for (let i = falling.length; i--;) {
      const r = falling[i], a = r.a; r.dyingT += dt; const t = r.dyingT, u = clamp(t / 2.3, 0, 1), fall = u * u * u; if (Math.random() < 16 * dt) { const y = r.y + rnd(0.1, 1.2) * r.high_ * (1 - fall * 0.7); boom(r.x + rnd(-6, 6), y, r.z + rnd(-6, 6), rnd(1, 2.4)); fx.scrap(r.x, y, r.z, 6, 13); sound.play('boom', r); }
      const tip = fall * (r.P.lean ?? 1.1); a.root.rotation.set(Math.sin(r.lean) * tip, 0, Math.cos(r.lean) * tip); a.root.position.set(r.x, r.y - fall * (4 + (r.lift ?? 0)), r.z); a.mat.emissiveIntensity = 0.5 * (0.5 + 0.5 * Math.sin(t * 40)); a.head.rotation.y = r.heading + t * 3; a.iris.material.color.set(t % 0.2 < 0.1 ? 0xff3a1c : 0x40302c);
      if (t > 2.3) { falling.splice(i, 1); scene.remove(a.root); a.root.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); r.parts.length = 0; const y = r.y + 6; for (let j = 0; j < 5; j++) boom(r.x + rnd(-7, 7), y + rnd(-2, 6), r.z + rnd(-7, 7), rnd(3, 5)); fx.scrap(r.x, y, r.z, 80, 22); fx.bolts(r.x, y + 2, r.z, 70); fx.petals(r.x, y, r.z, 90, 20); sound.play('bigboom', r, 1.8); const g = floorAt(r.x, r.z, r.y + 2, 1); fx.ring(r.x, g + 0.5, r.z, 70, 0xdff58a, 1.5); blast(r.x, r.y + 3, r.z, 30, 300); felled(r); }
    }
  }

  // ---- A step ----
  function body(r, dt, you) {
    const fly = !r.walks; if (r.held) { /* a well has hold of it */ } else if (r.walks) { if (r.toss) { r.vy -= 24 * dt; } else { if (r.stun) { const k = Math.exp(-5 * dt); r.vx *= k; r.vz *= k; } const g = floorAt(r.x, r.z, r.y, 1.2); if (g < r.y - 0.8) { r.toss = true; r.leap = true; } else { r.y = g; r.vy = 0; } } }
    const x0 = r.x, z0 = r.z; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.held = false;
    if (r.kind !== 'tanker') { const b = blocked(r.x, r.z, r.y + 0.5, r.y + Math.max(0.8, r.tall * 0.7), r.r * 0.75); if (b) { r.x += b[0] * b[2]; r.z += b[1] * b[2]; const into = -(r.vx * b[0] + r.vz * b[1]); if (into > 0) { r.vx += b[0] * into; r.vz += b[1] * into; if (r.walks) r.heading += 0.5 * r.way * dt * 6; } } const h = terrain(r.x, r.z); if (h > r.y + 1.5) { if (r.walks && r.mad && !r.toss && h < r.y + 9) { r.vy = 9; r.toss = r.leap = true; r.x = x0; r.z = z0; } else if (fly) { r.y = Math.max(r.y, h); r.vy = 6; } else { r.x = x0; r.z = z0; r.turnTo = r.heading + 2; r.vx *= -0.3; r.vz *= -0.3; } } }
    const g = floorAt(r.x, r.z, r.y, 0.9); if (r.walks ? r.toss && r.y <= g && r.vy <= 0 : r.y < g + 0.6 && r.kind !== 'tanker') {
      const hard = r.leap ? 0 : -r.vy; if (r.kind === 'mite' && r.state === 'leap' ) r.state = null, r.wait = rnd(0.5, 1.1); if (g < 0.1 && terrain(r.x, r.z) < -0.4 && -r.vy > 3) fx.puff(r.x, 0.1, r.z, 5, 0.4, 0xe8f8ff, 4); if (r.big && -r.vy > 8) { sound.play('slam', r); fx.puff(r.x, g, r.z, 14, 1, 0xd9cdb8, 8); }
      r.y = r.walks ? g : g + 0.6; if (r.walks) r.toss = false; r.leap = false; r.spin = 0; r.tip = 0; r.vy = r.walks ? 0 : Math.abs(r.vy) * 0.3; if (!r.walks) r.toss = false; if (hard > 12) { fx.puff(r.x, r.y, r.z, 5, 0.5); hit(r, hard * 1.8, null, { how: 'fell' }); }
    }
    if (!r.walks && r.toss && r.stun <= 0) r.toss = false;
    if (r.state === 'leap' && r.toss && you.alive && Math.hypot(you.x - r.x, you.y + 0.8 - r.y, you.z - r.z) < 1.35 + you.wide * 0.5) { r.state = null; r.wait = 1; hurt(r.dmg ?? 8, r.vx * 0.4, 3, r.vz * 0.4); r.vx *= -0.4; r.vz *= -0.4; r.vy = 4; }
  }
  function update(dt, you) {
    near = you; clock += dt; kinds.ripple(dt, you); crew.step(dt, you); gap = Math.max(0, gap - dt); henhouse(dt, you); collapse(dt, you);
    for (let i = bursts.length; i--;) { const b = bursts[i]; if ((b.t -= dt) > 0) continue; bursts.splice(i, 1); fx.ring(b.x, b.y, b.z, b.R, 0xffc46b, 0.35); blast(b.x, b.y, b.z, b.R, b.dmg); }
    for (const r of [...list]) {
      if (!r.alive) continue; const d = Math.hypot(you.x - r.x, you.y - r.y, you.z - r.z); r.d = d; r.flash = Math.max(0, r.flash - dt * 8); r.was += (Math.max(0, r.hp) - r.was) * Math.min(1, 4 * dt); r.hurtT = (r.hurtT ?? 9) + dt; r.kick = Math.max(0, (r.kick ?? 0) - 9 * dt);
      if (r.site) { probe(r, dt, you, d); continue; } if (r.end && (r.end -= dt) <= 0) { kill(r, 'end'); continue; } if (r.of) { r.t += dt; r.born = Math.max(0, r.born - dt); r.stun = 0; continue; }
      if (d > SLEEP && r.kind !== 'tanker') { if (r.from) gone(r); continue; } r.t += dt; r.born = Math.max(0, r.born - dt); r.stun = r.big ? 0 : Math.max(0, r.stun - dt);
      if (!r.mad && you.alive && d < r.sight && (d < r.sight * 0.4 || sees(r, you, r.sight))) { r.mad = true; sound.play('spot', r, 0.5); for (const o of list) if (o !== r && !o.site && !o.mad && o.kind !== 'tanker' && o.kind !== 'purser' && Math.hypot(o.x - r.x, o.z - r.z) < 26) o.mad = true; } else if (r.mad && !r.from && (d > r.sight * 1.9 || !you.alive)) { if ((r.calm = (r.calm ?? 0) + dt) > 3) { r.mad = false; r.calm = 0; } }
      // Alight, frozen: what your guns leave on them.
      if (r.burn > 0) { r.burn -= dt; r.burnN = (r.burnN ?? 0) - dt; if (Math.random() < 16 * dt) { const [x, y, z] = middle(r); fx.glow(x + rnd(-0.6, 0.6), y + rnd(-0.4, 0.9), z + rnd(-0.6, 0.6), rnd(0.3, 0.7), Math.random() < 0.5 ? 0xff7a3c : 0xffc46b, 0.3); } if (r.burnN <= 0) { r.burnN = 0.4; hit(r, r.burnBy * 0.8, null, { how: 'burn' }); if (!r.alive) continue; if (r.catches) for (const o of list) if (o !== r && !o.site && !(o.burn > 0) && Math.hypot(o.x - r.x, o.y - r.y, o.z - r.z) < 4.5) { o.burn = 2.4; o.burnBy = r.burnBy; } } } r.cold = Math.max(0, (r.cold ?? 0) - dt);
      const h = r.cold > 0 ? dt * 0.45 : dt; if (!r.stun || AFLOAT.has(r.kind)) DO[r.kind](r, h, you, d, Math.atan2(you.x - r.x, you.z - r.z)); if (!r.alive) continue; body(r, h, you); if (!r.alive) continue; if (r.toss) r.tip += r.spin * dt; const v = Math.hypot(r.vx, r.vz); r.step += v * dt * (r.kind === 'mite' ? 1.6 : 1); if (r.y < -80) gone(r);
    }
    const n = list.length; for (let i = 0; i < n; i++) { const a = list[i]; if (a.site || !a.walks || a.rides || a.d > 90) continue; for (let j = i + 1; j < n; j++) { const b = list[j]; if (b.site || !b.walks || b.rides) continue; const x = a.x - b.x, z = a.z - b.z, w = (a.r + b.r) * 0.85; if (Math.abs(x) > w || Math.abs(z) > w || Math.abs(a.y - b.y) > 2) continue; const l = Math.hypot(x, z); if (l < w && l > 0.01) { const p = (w - l) * 0.3, m = a.big ? 0 : b.big ? 2 : 1; a.x += x / l * p * m; a.z += z / l * p * m; b.x -= x / l * p * (2 - m); b.z -= z / l * p * (2 - m); } } }
  }

  // ---- As drawn ----
  let here = null; const N = {};
  function put(kind, name, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, wide = 1, deep = 1) { const m = draws[kind][name], key = kind + name, i = N[key] ?? 0; if (i >= m.instanceMatrix.count) return; N[key] = i + 1; part.compose(p3.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s3.set(wide, wide, deep)); m.setMatrixAt(i, out.multiplyMatrices(root, part)); m.setColorAt(i, tint); }
  const LOOK = {
    mite(r) { const a = 0.35 * Math.sin(r.step * 4), up = r.state === 'crouch' ? -0.12 : 0.03 * Math.abs(Math.sin(r.step * 4)); put('mite', 'body', 0, up); put('mite', 'legA', 0, 0, 0, 0, a, 0); put('mite', 'legB', 0, 0, 0, 0, -a, 0); },
    popper(r) { put('popper', 'body', 0, 0.62, 0, r.step * 1.6); },
    drone(r) { put('drone', 'body'); put('drone', 'ring', 0, 0, 0, 0, r.t * 9, 0); },
    strider(r) { const p = r.step * 0.95, m = Math.min(1, Math.hypot(r.vx, r.vz) / 3); put('strider', 'body', 0, 0.06 * Math.abs(Math.sin(p)) * m, -0.12 * r.kick, -0.06 * r.kick); for (const s of [-1, 1]) put('strider', 'leg', s * 0.5, 1.75, 0, -0.6 * s * Math.sin(p) * m); },
    warden(r) { put('warden', 'body', 0, 0.05 * Math.abs(Math.sin(r.step * 1.4)), 0, 0, 0, 0.05 * Math.sin(r.step * 1.4)); if (r.shield) put('warden', 'shield', 0, 1.35, 1.05 - 0.2 * (r.knock ?? 0) + 0.7 * (r.swing ?? 0) - (r.wind ? 0.4 : 0)); },
    brute(r) { const p = r.step * 0.6, w = r.wind ? 1 - r.wind / 0.75 : 0, s = r.slam ? r.slam / 0.5 : 0; put('brute', 'body', 0, 0.1 * Math.abs(Math.sin(p)), 0, 0.25 * s - 0.2 * w); for (const k of [-1, 1]) { put('brute', 'arm', k * 2.15, 3.9, 0, -0.4 * k * Math.sin(p) * (1 - w) - 2.6 * w * (w < 1 ? 1 : 0) - 1.1 * s, 0, k * 0.18); put('brute', 'leg', k * 0.75, 1.7, 0, 0.45 * k * Math.sin(p)); } },
    kite(r) { put('kite', 'body', 0, 0, 0, -(r.dip ?? 0), 0, (r.bank ?? 0) * -1 + (r.stun ? r.t * 6 : 0)); },
    auditor(r) { const p = r.step * 0.9, m = Math.min(1, Math.hypot(r.vx, r.vz) / 3); put('auditor', 'body', 0, 0.05 * Math.sin(r.t * 2), -0.22 * r.kick); for (const a of [0, 2.094, 4.189]) put('auditor', 'leg', Math.sin(a) * 0.2, 2.35, Math.cos(a) * 0.2, 0.2 * m * Math.sin(p + a), a, 0); },
    mender(r) { put('mender', 'body', 0, 0.12 * Math.sin(r.t * 2.6)); put('mender', 'ring', 0, 0.12 * Math.sin(r.t * 2.6), 0, 0.5 * Math.sin(r.t * 1.3), r.t * 3, 0); },
    parasol(r) { const o = r.stun ? 0.25 : r.open ?? 0; put('parasol', 'body', 0, 0.05 * Math.abs(Math.sin(r.step * 1.3))); put('parasol', 'top', 0, 2.6 + 0.5 * o, 0, 0, r.t * 0.8, 0); if (o > 0.6) put('parasol', 'dome', 0, 0, 0, 0, r.t * 0.15, 0); },
    tumbler(r) { const a = r.step * 0.8 + (r.roll ?? 0); put('tumbler', 'wheel', 0, 1.3, 0, a); put('tumbler', 'body', 0, 1.3, 0, r.wind ? -0.35 : r.rush ? 0.3 : 0.04 * Math.sin(r.t * 5)); },
    auger(r) { const m = r.burst ? 1 : 0.4; put('auger', 'body', 0, 0, 0, 0.08 * Math.sin(r.t * 3), r.under || r.dug ? r.t * 14 : 0, 0); put('auger', 'head', 0, 1.9, -0.15 * r.kick, 0.1 * m * Math.sin(r.t * 4)); },
    tanker(r) { put('tanker', 'body', 0, 0, 0, 0.03 * Math.sin(r.t * 0.7), 0, 0.05 * Math.sin(r.t * 0.5)); },
  };
  const at = (x, y, z, heading, across = 1, high = across) => { tint.setRGB(1, 1, 1); root.compose(p3.set(x, y, z), q.setFromEuler(e.set(0, heading, 0, 'YXZ')), s3.set(across, high, across)); };
  for (const k in crew.LOOK) LOOK[k] = r => crew.LOOK[k](r, put); for (const k in pack.LOOK) LOOK[k] = r => pack.LOOK[k](r, put); for (const k in kinds.LOOK) LOOK[k] = r => kinds.LOOK[k](r, put);
  function draw(dt, eye) {
    for (const k in N) N[k] = 0; bars.begin();
    for (const r of list) {
      if (r.site) { const a = r.a; a.root.position.set(r.x, r.y, r.z); a.root.rotation.set(0, 0, 0); a.root.position.y -= (r.P.sink || r.P.carries ? 0 : 2.2) * r.legs; if (r.state === 'shut') r.P.fall?.(r, a); r.P.pose(r, a); a.mat.emissiveIntensity = r.flash * 0.35; a.iris.material.color.set(r.charge || r.beam > 0 ? 0xff3a1c : r.flash > 0.4 ? 0xffe0b0 : 0xff8a3c); a.eye.scale.setScalar(1 + 0.12 * r.flash + (r.charge ? 0.1 * Math.sin(r.t * 40) : 0)); a.root.visible = Math.hypot(r.x - eye.x, r.z - eye.z) < 900; continue; }
      if (r.d > (r.big ? 480 : SLEEP) || r.of && r.state === 'shut' && r.y > 400) continue; const s = (r.born ? 1 - r.born / 0.35 * 0.7 : 1) * r.k * (1 + 0.16 * r.flash); const f = r.flash; tint.setRGB(1 + 2.2 * f, 1 + 1.4 * f, 1 + 0.9 * f); if (r.fuse) tint.setRGB(1 + 1.6 * f, 1, 1); if (r.senior) tint.setRGB(1.5 + 1.5 * f, 1.02 + f, 0.5 + f); if (r.cold > 0) tint.setRGB(0.62 + f, 0.95 + f, 1.55 + f);
      e.set(r.walks && !r.stun && !r.toss ? 0 : r.toss ? r.tip * 0.6 : 0, r.heading, r.toss ? r.tip : r.stun && r.kind !== 'kite' ? 0.3 * Math.sin(r.t * 9) : 0, 'YXZ'); root.compose(p3.set(r.x, r.y + (r.toss && r.walks ? r.mid * 0.2 : 0) - (r.dug ?? 0) * 2.7 * r.k, r.z), q.setFromEuler(e), s3.set(s * (1 + 0.1 * f), s * (1 - 0.1 * f), s)); LOOK[r.kind](r);
      if (r.of ? r.d < 130 && r.state !== 'shut' : r.hp < r.full && r.d < (r.big ? 260 : 90) && r.hurtT < (r.big ? 30 : 6)) bars.bar(r.x, r.y + (r.kind === 'tanker' ? 5 : r.tall + 0.6), r.z, clamp(r.hp / r.full, 0, 1), clamp(r.was / r.full, 0, 1), r.of ? 3.2 * r.k : r.big ? 4.2 : r.r * 1.5 + 0.5, r.senior ? 0xff5ad0 : r.big ? 0xff7a3c : 0xffb43c);
    }
    crew.scene(at, put); for (const k in draws) for (const name in draws[k]) { const m = draws[k][name]; m.count = N[k + name] ?? 0; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } bars.end(dt);
  }
  // Where it is on the screen: the picture bends down with distance.
  const seenAt = (r, eye) => { const [x, y, z] = middle(r); return [x, y - drop(Math.hypot(x - eye.x, z - eye.z)), z]; };
  return { KIND, MAKES, DOME, set grade(v) { grade = v; }, list, middle, seenAt, eyeOf, touches, hit, blast, boom, kill, hen, hens, add, land, squad, moving, update, draw, drop: gone, count, falling, get clock() { return clock; } };
}
