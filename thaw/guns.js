// Nine guns. All of them are yours from the start; the shops make them better, up to level 3.
import { inside, floorAt, clamp } from './planet.js';
import { createRockets, LOCKS } from './rockets.js';
import * as THREE from 'three';

// gap: s between shots; speed: m/s; reach: m; kick: how far up it throws the view; shake: the screen; more: what levels 2 and 3 do
export const GUN = [
  { id: 'rattler', name: 'Rattler', what: 'Machine gun', gap: 0.072, dmg: 9, speed: 170, reach: 110, tint: 0xffd36b, sound: 'rattle', kick: 0.0035, shake: 0.05, more: ['Two barrels', 'Three barrels, and every eighth round bursts'], cost: [180, 520] },
  { id: 'door', name: 'Double Door', what: 'Shotgun. In the air it throws you backwards', gap: 0.72, dmg: 10, speed: 150, reach: 34, tint: 0xffa05a, sound: 'door', kick: 0.05, shake: 0.5, more: ['Eighteen pellets', 'A second blast right behind the first'], cost: [180, 520] },
  { id: 'goodbye', name: 'Long Goodbye', what: 'Sniper. Hold to zoom and charge, let go to fire', gap: 0.55, dmg: 75, speed: 900, reach: 420, tint: 0x9fe8f6, sound: 'snipe', kick: 0.07, shake: 0.55, more: ['Charges twice as fast', 'Whatever it goes through blows up'], cost: [200, 560] },
  { id: 'swarm', name: 'Rocket Swarm', what: 'A rack of rockets, each after a robot of its own', gap: 3.0, dmg: 20, speed: 50, reach: 90, tint: 0xff6b4a, sound: 'rack', kick: 0.03, shake: 0.4, more: ['Eighteen rockets', 'Twenty-eight rockets'], cost: [240, 640] },
  { id: 'pinecone', name: 'Pinecone', what: 'Cluster grenade: one bang, then a lot of bangs', gap: 1.05, dmg: 70, speed: 40, g: 17, reach: 55, tint: 0x9fe06a, sound: 'thump', kick: 0.03, shake: 0.35, more: ['Ten seeds', 'Sixteen seeds, and they bounce to robots'], cost: [220, 600] },
  { id: 'argument', name: 'Old Argument', what: 'Lightning. Hold it on one and it takes it up with the rest', gap: 0.09, dmg: 10, speed: 900, reach: 40, tint: 0x8ff0ff, sound: 'arc', kick: 0.001, shake: 0.03, more: ['Jumps to seven', 'Jumps to twelve, and further'], cost: [220, 600] },
  { id: 'jar', name: 'Tumble Jar', what: 'Pulls a crowd up into a ball, then throws it', gap: 4.2, dmg: 14, speed: 34, g: 8, reach: 50, tint: 0xb7a2ff, sound: 'jar', kick: 0.02, shake: 0.2, more: ['Wider and longer', 'Wider still, and it goes off with a bang'], cost: [200, 560] },
  { id: 'hen', name: 'Hen Maker', what: 'The robot is a hen now', gap: 1.6, dmg: 60, speed: 44, reach: 55, tint: 0xfff1d6, sound: 'hen', kick: 0.02, shake: 0.2, more: ['Hens in bunches', 'The hens go and find somebody, and explode'], cost: [240, 640] },
  { id: 'word', name: 'Last Word', what: 'Railgun. Hold to charge, let go, and everything in line hears it', gap: 1.3, dmg: 150, speed: 900, reach: 420, tint: 0xff7ad9, sound: 'rail', kick: 0.14, shake: 1.1, more: ['Charges nearly twice as fast', 'Leaves a burning line behind it'], cost: [260, 700] },
];
export const LEVELS = 3;
const rnd = (a, b) => a + Math.random() * (b - a), Z = new THREE.Vector3(0, 0, 1), d3 = new THREE.Vector3(), Q = Array.from({ length: 700 }, () => new THREE.Quaternion());
export function createGuns({ fx, sound }) {
  const mine = [], theirs = [], jars = [], seeds = [], state = { at: 0, ready: GUN.map(() => 0), level: GUN.map(() => 1), kick: 0, charge: 0, spin: 0, n: 0, power: 1 }, charged = n => n === 2 || n === 8, rockets = createRockets({ fx, sound }), held = [], later = []; let mobs = null, hurt = null, told = null, hum = 0, qi = 0;
  const level = n => state.level[n];
  // Everything that hits a robot goes through here.
  function strike(r, dmg, away, more = {}) { const h = mobs.hit(r, dmg * state.power, away, more); if (h.did) told(r, h); return h; }
  const looks = (x, y, z, vx, vy, vz, s, long, color) => fx.shots.add({ x, y, z, s, sz: long, color, quat: Q[qi = (qi + 1) % Q.length].setFromUnitVectors(Z, d3.set(vx, vy, vz).normalize()) });
  function line(x0, y0, z0, x1, y1, z1, s, color) { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l = Math.hypot(dx, dy, dz) || 1; looks((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, dx, dy, dz, s, l * 1.02, color); }
  const streaks = [], burns = [], flashes = [];                    // lines left hanging a moment, lines left burning, and fire at the muzzle
  const flash = (from, dx, dy, dz, s, color) => { flashes.push({ from, dx, dy, dz, s, color, t: 0 }); fx.flash(from.x + dx, from.y + dy, from.z + dz, 0.7 + s); };
  // A blast of yours: each robot in it is told of.
  function blast(x, y, z, R, dmg, power = 12) { for (const b of [...mobs.list]) { const [mx, my, mz] = mobs.middle(b), dx = mx - x, dy = my - y, dz = mz - z, l = Math.hypot(dx, dy, dz) || 1, near = Math.max(0, l - (b.site ? 6 * b.k : b.r)); if (near < R) strike(b, dmg * (1 - 0.5 * near / R), [dx / l * power, 5 + 0.5 * power, dz / l * power], { big: true, at: b.site ? null : undefined }); } }
  function first(x, y, z, pad) { for (const b of mobs.list) if (mobs.touches(b, x, y, z, pad)) return b; return null; }
  function bang(x, y, z, size, sound_ = 'boom') { mobs.boom(x, y, z, size); sound.play(sound_, { x, y, z }); }
  const gy = (x, y, z) => { const g = floorAt(x, z, y + 1, 1); return y - g < 4 ? g : y - 2; };

  function shot(n, from, dx, dy, dz, more) { mine.push({ n, x: from.x, y: from.y, z: from.z, ox: from.x, oz: from.z, vx: dx * GUN[n].speed, vy: dy * GUN[n].speed, vz: dz * GUN[n].speed, t: GUN[n].g ? 5 : GUN[n].reach / GUN[n].speed, g: GUN[n].g ?? 0, ...more }); }
  const spread = (dx, dy, dz, w) => { let x = dx + rnd(-w, w), y = dy + rnd(-w, w), z = dz + rnd(-w, w); const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  function pellets(from, dx, dy, dz, l) { const n = l > 1 ? 18 : 12; for (let i = 0; i < n; i++) shot(1, from, ...spread(dx, dy, dz, 0.062), { t: 0.2 * rnd(0.85, 1.1) }); fx.puff(from.x + dx, from.y + dy, from.z + dz, 3, 0.35, 0xfff1dc, 3); fx.glow(from.x + dx * 0.5, from.y + dy * 0.5, from.z + dz * 0.5, 1.3, 0xffb45a, 0.1); }
  // The sniper and the railgun: a straight line through whatever is on it, until rock. The rail is as wide as a door and does not stop for a probe either.
  function snipe(n, from, dx, dy, dz, k) {
    const rail = n === 8, far = GUN[n].reach, dmg = GUN[n].dmg * (rail ? 0.35 + 2.4 * k * k : 1 + 3.4 * k), wide = rail ? 0.5 + 0.9 * k : 0.35, hits = [], L = level(n), tint = rail ? 0xffa0e6 : 0xc8f6ff; let end = far; for (let t = 1; t < far; t += 1.1) if (inside(from.x + dx * t, from.y + dy * t, from.z + dz * t)) { const x = from.x + dx * t, y = from.y + dy * t, z = from.z + dz * t; if (!mobs.list.some(b => b.site && mobs.touches(b, x, y, z, 1))) { end = t; break; } }
    for (const b of mobs.list) { const [mx, my, mz] = mobs.middle(b), t = (mx - from.x) * dx + (my - from.y) * dy + (mz - from.z) * dz; if (t < 0 || t > end + b.r) continue; for (let u = Math.max(0, t - b.r * 1.3); u <= t + b.r * 0.4; u += 0.2) if (mobs.touches(b, from.x + dx * u, from.y + dy * u, from.z + dz * u, wide)) { hits.push([b, u]); break; } }
    for (const [b, u] of hits.sort((a, c) => a[1] - c[1])) { let at = [from.x + dx * u, from.y + dy * u, from.z + dz * u]; if (b.site) { const e = mobs.eyeOf(b), t = (e[0] - from.x) * dx + (e[1] - from.y) * dy + (e[2] - from.z) * dz, p = [from.x + dx * t, from.y + dy * t, from.z + dz * t]; if (Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < (rail ? 3 : 2.4) * b.k) at = e; } strike(b, dmg, [dx * (rail ? 26 : 16), rail ? 9 : 5, dz * (rail ? 26 : 16)], { sharp: true, big: rail, at }); fx.glow(...at, rail ? 2.4 : 1.4, tint, 0.16); fx.scrap(...at, rail ? 9 : 5, rail ? 14 : 9); if (!rail && L > 2) { bang(...at, 1.3); blast(...at, 5, 60 + 60 * k); } if (b.site && !rail) { end = u; break; } }
    const ex = from.x + dx * end, ey = from.y + dy * end, ez = from.z + dz * end; if (end < far) { if (rail) { bang(ex, ey, ez, 1 + 1.6 * k, 'bigpop'); blast(ex, ey, ez, 3 + 5 * k, 90 * k, 14); } else { fx.puff(ex, ey, ez, 5, 0.4); fx.glow(ex, ey, ez, 1, 0x9fe8f6, 0.2); } }
    streaks.push({ a: [from.x, from.y, from.z], b: [ex, ey, ez], d: [dx, dy, dz], end, t: 0, w: rail ? 0.2 + 0.4 * k : 0.1 + 0.16 * k, rail, k }); for (let t = 3, i = 0; t < Math.min(end, 90); t += rail ? 5 + i++ : 7) fx.ring(from.x + dx * t, from.y + dy * t, from.z + dz * t, rail ? 1.2 + 2 * k : 0.5 + 0.5 * k, tint, rail ? 0.4 : 0.25, false).lookAt(ex, ey, ez); if (rail && L > 2 && k > 0.5) burns.push({ a: [from.x, from.y, from.z], d: [dx, dy, dz], end: Math.min(end, 120), t: 2.6, n: 0 }); return hits.length;
  }
  // The burning line: whoever is on it, or walks into it, is told so four times a second.
  function burning(dt) { for (let i = burns.length; i--;) { const b = burns[i]; b.t -= dt; b.n -= dt; if (b.t < 0) { burns.splice(i, 1); continue; } for (let j = 0; j < 3; j++) { const u = rnd(1.5, b.end); fx.glow(b.a[0] + b.d[0] * u, b.a[1] + b.d[1] * u, b.a[2] + b.d[2] * u, rnd(0.3, 0.8), Math.random() < 0.5 ? 0xff7ad9 : 0xffb45a, 0.35); } line(...b.a, b.a[0] + b.d[0] * b.end, b.a[1] + b.d[1] * b.end, b.a[2] + b.d[2] * b.end, 0.07 * Math.min(1, b.t), 0xff9ae0); if (b.n > 0) continue; b.n = 0.25; for (const m of [...mobs.list]) { const [x, y, z] = mobs.middle(m), u = clamp((x - b.a[0]) * b.d[0] + (y - b.a[1]) * b.d[1] + (z - b.a[2]) * b.d[2], 0, b.end); if (Math.hypot(b.a[0] + b.d[0] * u - x, b.a[1] + b.d[1] * u - y, b.a[2] + b.d[2] * u - z) < 1.6 + m.r) strike(m, 24, null, { at: m.site ? null : undefined }); } } }
  // Lightning from one to the next.
  function argue(from, dx, dy, dz, mark, to) {
    const G = GUN[5], L = level(5), most = [4, 7, 12][L - 1], hop = [11, 13, 18][L - 1]; let at = mark && Math.hypot(...mobs.middle(mark).map((c, i) => c - [from.x, from.y, from.z][i])) < G.reach + mark.r ? mark : null;
    if (!at) for (let t = 1; t < G.reach && !at; t += 1) { const x = from.x + dx * t, y = from.y + dy * t, z = from.z + dz * t; at = first(x, y, z, 1.3); if (!at && inside(x, y, z)) break; }
    let p = [from.x, from.y, from.z]; const been = new Set(); if (!at) { const d = Math.min(G.reach, Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)), q = [from.x + dx * d, from.y + dy * d, from.z + dz * d]; crackle(p, q, 0.09); if (Math.random() < 0.4) fx.glow(...q, 0.7, 0x8ff0ff, 0.1); return; }
    for (let i = 0; i < most && at; i++) { been.add(at); const m = at.site ? mobs.eyeOf(at) : mobs.middle(at); crackle(p, m, 0.13 - 0.008 * i); fx.glow(...m, 0.9, 0x8ff0ff, 0.09); const r = at; strike(r, G.dmg * (1 + 0.2 * (L - 1)) * 0.92 ** i, null, { at: r.site ? m : null }); if (r.alive && !r.site && !r.big && Math.random() < 0.12) r.stun = Math.max(r.stun, 0.35); p = m; let best = hop; at = null; for (const b of mobs.list) { if (been.has(b) || b.state === 'shut') continue; const [x, y, z] = mobs.middle(b), d = Math.hypot(x - p[0], y - p[1], z - p[2]) - b.r; if (d < best) { best = d; at = b; } } }
  }
  // Sparks off metal: short bright lines, thrown back the way the shot came.
  const spits = []; function sparks(x, y, z, dx, dy, dz) { for (let i = 0; i < 2 && spits.length < 60; i++) spits.push({ x, y, z, vx: -dx * 7 + rnd(-8, 8), vy: -dy * 7 + rnd(0, 9), vz: -dz * 7 + rnd(-8, 8), t: rnd(0.12, 0.28) }); }
  function crackle(a, b, w) { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = clamp(Math.round(l / 2.4), 2, 14); for (const k of [1, 0.6]) { let p = a; for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : 0.45 * k + l * 0.008, q = [a[0] + (b[0] - a[0]) * u + rnd(-j, j), a[1] + (b[1] - a[1]) * u + rnd(-j, j), a[2] + (b[2] - a[2]) * u + rnd(-j, j)]; line(...p, ...q, w * k, k === 1 ? 0x8ff0ff : 0xffffff); p = q; } } }
  function pine(x, y, z) { const L = level(4), n = [7, 10, 16][L - 1]; bang(x, y, z, 2.1, 'bigpop'); blast(x, y, z, 6.5, GUN[4].dmg); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(0, 0.5), v = rnd(5, 12); seeds.push({ x, y: y + 0.4, z, vx: Math.cos(a) * v, vy: rnd(7, 13), vz: Math.sin(a) * v, t: rnd(0.5, 1.15), home: L > 2 }); } }
  function henned(x, y, z, hit) { const L = level(7), wide = [0, 5.5, 8][L - 1], fuse = L > 2 ? 3.5 : 0; fx.ring(x, y, z, Math.max(1.5, wide), 0xfff1d6, 0.4); fx.petals(x, y, z, 14, 6); for (const b of [...mobs.list]) { const [mx, my, mz] = mobs.middle(b); if (b !== hit && Math.hypot(mx - x, my - y, mz - z) - b.r > wide) continue; if (b.site || b.big) strike(b, GUN[7].dmg * 1.5, null); else { const full = b.hp; mobs.hen(b, fuse); told(b, { did: full, dead: true }); } } }

  return {
    GUN, charged, state, level, rockets, held, mine, theirs, jars, seeds, LOCKS, line, blast,
    link(m, h, t) { mobs = m; hurt = h; told = t; rockets.link(m, (b, dmg, away) => strike(b, dmg * (1 + 0.1 * (level(3) - 1)), away, { big: true })); },
    ready: n => (n === state.at && state.charge ? state.charge : clamp(1 - state.ready[n] / GUN[n].gap, 0, 1)), pick(n) { const m = (n + GUN.length) % GUN.length; if (m !== state.at) { state.at = m; state.charge = 0; return true; } return false; }, enemy(s) { s.t = 7; theirs.push(s); }, clear() { theirs.length = 0; },
    // The robots the rack holds: those well before you and in sight, the nearest to the ring first.
    hold(eye, fwd, mark, seen) {
      const was = [...held]; held.length = 0; if (state.at !== 3) return held; const near = [];
      for (const r of mobs.list) { if (r.state === 'shut') continue; const [x, y, z] = mobs.seenAt(r, eye), dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, d = Math.hypot(dx, dy, dz); if (d > GUN[3].reach) continue; const a = Math.acos(clamp((dx * fwd.x + dy * fwd.y + dz * fwd.z) / d, -1, 1)) - r.r / d; if (a < 0.4) near.push({ r, a: r === mark ? -1 : a - (was.includes(r) ? 0.05 : 0) }); }
      for (const { r } of near.sort((a, b) => a.a - b.a)) { if (held.length === LOCKS) break; if (seen(r)) held.push(r); } if (held.some(r => !was.includes(r))) sound.play('lock'); return held;
    },
    // Each step: is the trigger down? from: the muzzle; to: the point aimed at; carry: what carries you; mark: the robot the ring is on. Returns what it did to you, if it went off.
    use(dt, down, { from, to, carry, mark }) {
      const n = state.at, G = GUN[n], L = level(n); let dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z; const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d; const went = (k = 1) => { state.kick = Math.min(1, 0.35 + G.shake); return { n, G, dx, dy, dz, k }; };
      if (charged(n)) {
        const rail = n === 8, secs = rail ? (L > 1 ? 0.42 : 0.75) : L > 1 ? 0.45 : 0.85; if (down && state.ready[n] <= 0) { const was = state.charge; if (!was) sound.play(rail ? 'whine' : 'scope'); state.charge = Math.min(1, state.charge + dt / secs); if (was < 1 && state.charge === 1) sound.play('full'); if (rail) { fx.flash(from.x, from.y, from.z, 0.7 * state.charge); const a = state.n++ * 0.9, r = 0.9 * (1 - state.charge) + 0.12; fx.glow(from.x + Math.cos(a) * r * dz, from.y + Math.sin(a) * r, from.z - Math.cos(a) * r * dx, 0.12 + 0.12 * state.charge, 0xff7ad9, 0.12); } return null; }
        if (!state.charge) return null; const k = state.charge; state.charge = 0; state.ready[n] = G.gap * (rail ? 0.5 + 0.5 * k : 1); fx.glow(from.x + dx, from.y + dy, from.z + dz, 0.8, G.tint, 0.1); flash(from, dx, dy, dz, rail ? 1 + 0.8 * k : 1.3, G.tint); sound.play(G.sound, null, 0.6 + 0.6 * k); snipe(n, from, dx, dy, dz, k); return went(0.4 + (rail ? 0.6 : 0.8) * k);
      }
      if (!down || state.ready[n] > 0) return null; if (n === 0) state.spin = Math.min(1, state.spin + 0.045); state.ready[n] = n === 0 ? state.ready[0] + G.gap * (1.15 - 0.45 * state.spin) : G.gap * (n === 6 || n === 7 ? 1 - 0.14 * (L - 1) : 1); state.n++;
      if (n === 5) { hum -= G.gap; if (hum <= 0) { hum = 0.09; sound.play('arc'); } argue(from, dx, dy, dz, mark, to); return went(); }
      fx.glow(from.x, from.y, from.z, n ? 0.6 : 0.42, G.tint, 0.07); flash(from, dx, dy, dz, [0.55, 1.5, 0, 1, 0.8, 0, 0.8, 0.8][n], G.tint); sound.play(G.sound, null, n ? 1 : 0.85 + 0.3 * state.spin);
      if (n === 0) { for (let i = 0; i < L; i++) { const w = 0.009, off = (i - (L - 1) / 2) * 0.022, [x, y, z] = spread(dx + dz * off, dy, dz - dx * off, w); shot(0, from, x, y, z, { mark, burst: L > 2 && state.n % 8 === 0 && i === 1 }); } if (state.n % 2) fx.scrap(from.x - dx * 0.4, from.y, from.z - dz * 0.4, 1, 3.5, [0xf6c04a], 0.3); }
      else if (n === 1) { pellets(from, dx, dy, dz, L); if (L > 2) later.push({ t: 0.13, f: () => { sound.play('door', null, 0.8); pellets(from, dx, dy, dz, L); } }); }
      else if (n === 3) rockets.fire(from, to, carry, [...held], [12, 18, 28][L - 1], G.dmg);
      else { const t = Math.min(d / G.speed, 1.6), up = (G.g ?? 0) * t / 2 / G.speed, l = Math.hypot(dx, dy + up, dz); shot(n, from, dx / l, (dy + up) / l, dz / l); }
      return went();
    },
    update(dt, you) {
      for (let i = 0; i < GUN.length; i++) state.ready[i] = Math.max(i || state.ready[0] <= 0 ? 0 : -dt, state.ready[i] - dt); state.kick = Math.max(0, state.kick - dt * 6); state.spin = Math.max(0, state.spin - dt * 0.7); rockets.update(dt); burning(dt); for (let i = later.length; i--;) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
      for (let i = streaks.length; i--;) { const s = streaks[i]; s.t += dt / 0.28; if (s.t >= 1) { streaks.splice(i, 1); continue; } if (!s.rail) { line(...s.a, ...s.b, s.w * (1 - s.t), 0xc8f6ff); continue; }
        // The rail's: a white core gone at once, and a coil of light round it that opens out as it fades.
        s.t -= dt / 0.28 * 0.62; line(...s.a, ...s.b, s.w * Math.max(0, 1 - s.t * 2.2) + 0.03, 0xffffff); line(...s.a, ...s.b, s.w * 0.55 * (1 - s.t), 0xff9ae6); const [dx, dy, dz] = s.d, l = Math.hypot(dx, dz) || 1, ux = dz / l, uz = -dx / l, vx = -dy * dx / l, vy = l, vz = -dy * dz / l, R = 0.28 + (0.5 + 1.1 * s.k) * s.t, w = 0.09 * (1 - s.t); let p = null; for (let t = 1.2, n = 0; t < s.end && n < 110; t += 0.7 + 0.004 * t, n++) { const a = t * 1.35 + s.t * 3, c = Math.cos(a) * R, h = Math.sin(a) * R, q = [s.a[0] + dx * t + ux * c + vx * h, s.a[1] + dy * t + vy * h, s.a[2] + dz * t + uz * c + vz * h]; if (p) line(...p, ...q, w, n % 3 ? 0xff7ad9 : 0xfff0fb); p = q; } }
      for (let i = flashes.length; i--;) { const f = flashes[i], k = 1 - f.t, l = 1.5 * f.s * (0.5 + 0.5 * k), F = f.from; looks(F.x + f.dx * l * 0.4, F.y + f.dy * l * 0.4, F.z + f.dz * l * 0.4, f.dx, f.dy, f.dz, 0.34 * f.s * k, l, f.color); looks(F.x + f.dx * l * 0.25, F.y + f.dy * l * 0.25, F.z + f.dz * l * 0.25, f.dx, f.dy, f.dz, 0.2 * f.s * k, l * 0.7, 0xffffff); if ((f.t += dt / 0.055) >= 1) flashes.splice(i, 1); }
      for (let i = spits.length; i--;) { const s = spits[i]; s.vy -= 26 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.05, 0.42, 0xffe28a); if ((s.t -= dt) < 0) spits.splice(i, 1); }
      for (let i = mine.length; i--;) {
        const s = mine[i], G = GUN[s.n], steps = Math.max(1, Math.ceil(G.speed * dt / 0.95)), h = dt / steps; let done = (s.t -= dt) < 0;
        if (s.mark?.alive) { const [mx, my, mz] = mobs.middle(s.mark), dx = mx - s.x, dy = my - s.y, dz = mz - s.z, l = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, 2.2 * dt); if ((dx * s.vx + dy * s.vy + dz * s.vz) / l > 0.95 * G.speed) { s.vx += (dx / l * G.speed - s.vx) * k; s.vy += (dy / l * G.speed - s.vy) * k; s.vz += (dz / l * G.speed - s.vz) * k; } }
        for (let j = 0; j < steps && !done; j++) {
          s.vy -= s.g * h; s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h; const b = first(s.x, s.y, s.z, s.n === 1 ? 0.3 : 0.22), wet = s.y < 0 && s.vy < 0, v = G.speed;
          if (b && s.n < 2) { const near = s.n === 1 ? clamp(1.25 - Math.hypot(s.x - s.ox, s.z - s.oz) / 40, 0.4, 1.15) : 1, push = s.n ? 4.6 * near : 1.9; strike(b, G.dmg * near, [s.vx / v * push, s.n ? 1.6 : 0.4, s.vz / v * push], { at: [s.x, s.y, s.z] }); fx.glow(s.x, s.y, s.z, 0.5, 0xfff0b0, 0.08); if (Math.random() < 0.4) fx.scrap(s.x, s.y, s.z, 1, 6); sparks(s.x, s.y, s.z, s.vx / v, s.vy / v, s.vz / v); if (s.burst) { bang(s.x, s.y, s.z, 0.8, 'pow'); blast(s.x, s.y, s.z, 3.2, 26, 6); } done = true; }
          else if (b || wet || inside(s.x, s.y, s.z)) {
            const x = s.x - s.vx * h, y = s.y - s.vy * h, z = s.z - s.vz * h; done = true;
            if (s.n < 2) { if (wet) fx.puff(x, 0.1, z, 1, 0.3, 0xe8f8ff, 2.5); else fx.puff(x, y, z, 1, 0.18, 0xe8dcc6, 1); fx.glow(x, y, z, 0.24, G.tint, 0.07); if (s.burst) { bang(x, y, z, 0.8, 'pow'); blast(x, y, z, 3.2, 26, 6); } }
            else if (s.n === 4) pine(x, Math.max(y, 0.2), z); else if (s.n === 7) henned(x, y, z, b);
            else if (s.n === 6) { jars.push({ x, y: gy(x, y, z) + 4.4, z, t: 0, life: 2.6 + 0.6 * level(6), r: 10.5 + 2 * level(6) }); sound.play('well', s); fx.ring(x, y, z, 7, 0x9f8bff, 0.5); }
          }
        }
        if (done) { mine.splice(i, 1); continue; } if (s.n === 0) looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.1, 2.6, s.burst ? 0xff7a3c : 0xffe08a); else if (s.n === 1) looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.09, 1.5, 0xffc27a); else looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.5, 0.6, G.tint);
      }
      for (let i = seeds.length; i--;) {                            // hop about, then go off
        const s = seeds[i]; s.t -= dt; s.vy -= 24 * dt; if (s.home) { let best = 14, to = null; for (const b of mobs.list) { const d = Math.hypot(b.x - s.x, b.z - s.z); if (d < best) { best = d; to = b; } } if (to) { s.vx += (to.x - s.x) / best * 40 * dt; s.vz += (to.z - s.z) / best * 40 * dt; } } s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const g = floorAt(s.x, s.z, s.y + 0.4, 0.6); if (s.y < g + 0.15) { s.y = g + 0.15; s.vy = Math.abs(s.vy) * 0.55; s.vx *= 0.75; s.vz *= 0.75; }
        if (s.t <= 0 || s.t < 0.7 && first(s.x, s.y, s.z, 0.4)) { seeds.splice(i, 1); bang(s.x, s.y + 0.3, s.z, 1.05, 'pow'); blast(s.x, s.y + 0.3, s.z, 3.8, 34, 9); continue; } looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, 0.3, 0.34, s.t % 0.16 < 0.08 ? 0xff5a2c : 0x9fe06a);
      }
      for (let i = jars.length; i--;) {                             // a well: round and up they go, and out they are thrown
        const w = jars[i]; w.t += dt; const over = w.t >= w.life; if (Math.random() < 50 * dt) { const a = rnd(0, 6.28), r = w.r * rnd(0.3, 0.7); fx.glow(w.x + Math.cos(a) * r, w.y + rnd(-3, 2), w.z + Math.sin(a) * r, 0.3, 0x9f8bff, 0.4); }
        const p = 1 + 0.15 * Math.sin(w.t * 14); looks(w.x, w.y, w.z, 0, 0, 1, 1.6 * p, 1.6 * p, 0x7a63f0); looks(w.x, w.y, w.z, 0, 1, 0, 0.9, 0.9 * p, 0xe8e2ff);
        for (const b of [...mobs.list]) { if (b.site || b.big || !b.alive) continue; const [mx, my, mz] = mobs.middle(b), dx = w.x - mx, dy = w.y - my, dz = w.z - mz, l = Math.hypot(dx, dy, dz) || 1; if (l > w.r + 1) continue; if (over) continue; b.stun = Math.max(b.stun, 0.5); b.toss = b.held = true; b.leap = false; b.spin = 6; const k = 1 - Math.exp(-5 * dt), pull = Math.min(16, l * 4); b.vx += (dx / l * pull - dz / l * 7 - b.vx) * k; b.vy += (dy / l * pull - b.vy) * k; b.vz += (dz / l * pull + dx / l * 7 - b.vz) * k; b.sting = (b.sting ?? 0) + dt; if (b.sting > 0.25) { b.sting = 0; strike(b, GUN[6].dmg * 0.25 * level(6), null); } }
        if (over) { jars.splice(i, 1); fx.ring(w.x, w.y, w.z, w.r, 0xcabfff, 0.4); fx.glow(w.x, w.y, w.z, 4, 0x9f8bff, 0.3); sound.play('boom', w); blast(w.x, w.y, w.z, w.r, level(6) > 2 ? 110 : 42, 18); if (level(6) > 2) mobs.boom(w.x, w.y, w.z, 3); }
      }
      for (let i = theirs.length; i--;) {
        const s = theirs[i]; s.t -= dt; if (s.g) s.vy -= s.g * dt; const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy, s.vz) * dt / 0.9)), h = dt / n; let done = s.t < 0;
        for (let j = 0; j < n && !done; j++) { s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h; const dx = you.x - s.x, dy = you.y + 0.95 - s.y, dz = you.z - s.z; if (!s.gob && Math.hypot(dx, dy * 0.75, dz) < you.wide + 0.2) { hurt(s.dmg, s.vx * 0.08, 0, s.vz * 0.08); fx.puff(s.x, s.y, s.z, 4, 0.3, 0xffb27a, 3); done = true; } else if (s.y < 0 || inside(s.x, s.y, s.z)) { done = true; if (s.gob) { mobs.boom(s.x, s.y + 0.5, s.z, 1.2); sound.play('pow', s); if (Math.hypot(dx, dy, dz) < 4) hurt(s.dmg, -dx * -3, 8, -dz * -3); } else fx.puff(s.x, s.y, s.z, 1, 0.2, 0xffb27a); } }
        if (done) { theirs.splice(i, 1); continue; } looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.gob ? 1.1 : 0.42, s.gob ? 1.1 : 1.3, 0xff6a2c); looks(s.x, s.y, s.z, s.vx, s.vy, s.vz, s.gob ? 0.8 : 0.24, s.gob ? 1.15 : 1.36, 0xfff0c0);
      }
    },
    drawn() { fx.shots.step(() => true); fx.shots.list.length = 0; },
  };
}
