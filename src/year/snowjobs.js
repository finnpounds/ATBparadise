// Five of the things to do on Wrenchberg in Story mode (docs/story-mode.md, "Any three of nine"): a lamp that went out in June, a sled down the meadow, cans to knock off posts with snowballs, a fish through the ice and
// cocoa that has to arrive with something in it. sides.js runs them and hands each what it has itself (H); every word is in words.js.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { snowball, kettle } from '../water/things.js';
import { sled } from '../homeSnow.js';
import { stepSled } from '../homeWeather.js';
import { createSeasonPools } from '../seasonPools.js';
import { spotOn } from '../pistes.js';
import { runOf } from './skiers.js';
import { MAP_ID } from '../maps.js';
import * as world from '../world.js';

const PI = Math.PI, { height } = world, WOOD = 0x8a6640, IRON = 0x3a3f44, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- The lamp on the island hill. It went out in June and nobody went up, so a puddle came by it (story-water.md); you light it in June, and it has been lit since. ----
const EDGE = 48;      // meters from the lamp: how far that summer goes. A guess
export function* lamp(D, q, W, H) {
  const { S, input, sound } = D, { s, aim, finish, meet, chat, far, stand, keep, who, linger, spot } = H, wendell = who('Wendell', q.at), [x, z, f] = q.spots[0], pool = [x + Math.sin(f) * 4.2, z + Math.cos(f) * 4.2];
  const g = new THREE.Group(), glass = new THREE.Mesh(B(0.3, 0.42, 0.3), new THREE.MeshBasicMaterial({ color: 0xffc56b, transparent: true, opacity: 0.12, depthWrite: false })), door = new THREE.Group(), light = new THREE.PointLight(0xffb45a, 0, 26, 1.1);
  g.add(solid([[C(0.05, 0.08, 2.7, 10), IRON, 0, 1.35, 0], [C(0.17, 0.2, 0.16, 10), IRON, 0, 0.08, 0], [B(0.4, 0.05, 0.4), IRON, 0, 2.72, 0], [new THREE.ConeGeometry(0.33, 0.24, 4).rotateY(PI / 4), IRON, 0, 3.32, 0], ...[-1, 1].flatMap(a => [-1, 1].map(c => [B(0.03, 0.46, 0.03), IRON, a * 0.17, 2.97, c * 0.17]))]), glass, door, light); glass.position.y = light.position.y = 2.97; door.add(solid([[B(0.32, 0.44, 0.02), 0x59626a, 0.16, 0, 0]])); door.position.set(-0.17, 2.97, 0.18); stand(g, x, z, f);
  const lit = on => { glass.material.opacity = on ? 0.85 : 0.12; light.intensity = on ? 22 : 0; }, shut = k => { door.rotation.y = -1.9 * (1 - k); }; shut(s.lit ? 1 : 0); lit(!!s.lit);
  yield* meet(q, W, wendell);
  if (!s.done) {
    const at = { x, z }; let june = false, here = D.state.year;
    if (!s.lit) {
      aim(q, W.goal, at); while (far(x, z) > 9) yield* S.wait(0.2); S.say(W.look, 4);
      const pools = createSeasonPools({ scene: S.scene, world, id: MAP_ID, spots: [pool], state: D.state, water: D.host.pools.water, list: D.host.pools.list, sound, rumble: (...a) => input.rumble?.(...a), may: () => june === !!s.lit, cross: to => { june = !june; if (june) { p.mesh.scale.set(0.8, 1, 0.8); p.mesh.updateMatrix(); } D.host.month(june ? to.year : here); D.apart = june ? { id: q.id, words: [W.shutIt, W.light] } : null; S.say(june ? W.june : W.home, 3); } }), [p] = pools.all; S.later(() => { if (pools.all.includes(p)) pools.dry(p); D.apart = null; if (june) D.host.month(here); });
      // That summer is only as big as the hill: a little way off you hear the lamp's door, and farther than that you are back beside it (Finn, 2026-12-29: "maybe once you get outside of a certain little zone, it just teleports you back and tells you to shut the door somehow").
      S.par((function* () { for (let heard = 0; ;) { yield; const d = june ? far(x, z) : 0; if (d < EDGE - 18) { heard = 0; continue; } if (!heard) { heard = 1; sound.clank(); S.say(W.edge[s.lit ? 1 : 0], 3); } if (d < EDGE || D.host.activities.busy() && !D.host.activities.standing()) continue; yield* S.fade(1, 0.4); if (june) { const to = [x - Math.sin(f) * 4, z - Math.cos(f) * 4], A = D.host.activities, me = A.walker(); if (me) { me.position.set(to[0], height(...to), to[1]); me.rotation.y = f; A.bring(); } D.place(...to, f); sound.clank(); S.say(W.back2[s.lit ? 1 : 0], 3.5); } yield* S.fade(0, 0.6); } })());
      let wet = true; S.par((function* () { while (wet) pools.frame(yield, { ...D.me() }); })()); aim(q, W.goal, { x: pool[0], z: pool[1] }, W.through);
      while (!june) yield; aim(q, W.shut, at); yield* D.taken(at, W.shutIt, 3); sound.clank(); yield* H.tween(0.4, shut); yield* D.taken(at, W.light, 3); sound.tone({ noise: true, freq: 2600, len: 0.35, vol: 0.06 }); yield* S.wait(0.35); lit(true); s.lit = 1; H.chime(587); keep();
      aim(q, W.back, { x: pool[0], z: pool[1] }); S.say(W.hurry, 3); while (june) yield;
      // Finished with, it is only a puddle; and then it isn't one.
      yield* H.tween(3, k => p.mesh.scale.set(0.8 - 0.8 * k, 1, 0.8 - 0.8 * k) || p.mesh.updateMatrix()); wet = false; pools.dry(p);
    }
    aim(q, W.tell, { x: wendell.want.x, z: wendell.want.z }); yield* S.wait(0.5); yield* chat(null, W.see); yield* D.taken(spot(wendell), W.take, 4); yield* chat(wendell, W.done); yield* finish(q, W);
  }
  if (!H.done('bells') && !H.open('bells')) yield* linger(wendell, W);
}

// ---- Cans on posts along the road, and a snowball leaves your hand going as fast as you are: thrown level with a can from a bike, it lands past it. ----
export function* cans(D, q, W, H) {
  const { S, V, input, sound } = D, { s, aim, finish, meet, chat, far, stand, keep, who, linger } = H, junie = who(W.who ?? 'Junie', q.at), G = s.got ??= [], COLORS = [0xb8372b, 0x3f6f8a, 0xe9c43a, 0x5f8a6a, 0xd8d2c4, 0xc8743f];
  const tins = q.spots.map(([x, z], i) => { stand(solid([[B(0.13, 1.15, 0.13), WOOD, 0, 0.57, 0], [B(0.2, 0.07, 0.2), q.disc ? 0xb98a52 : 0xeaf0f7, 0, 1.17, 0]]), x, z, i); const o = stand(solid([[C(0.1, 0.1, 0.26, 14), COLORS[i % 6], 0, 0.13, 0], [C(0.102, 0.102, 0.02, 14), 0xc9cdd2, 0, 0.25, 0]]), x, z, i, G.includes(i) ? 0.05 : 1.21); if (G.includes(i)) { o.position.x += 1.2; o.rotation.z = PI / 2; } return o; });
  yield* meet(q, W, junie);
  if (!s.done) {
    const left = () => q.spots.map((p, i) => [far(...p), i]).filter(([, i]) => !G.includes(i)).sort((a, b) => a[0] - b[0]); let ready = 0, balls = 0, near = 0;      // near: a moment after the last one in reach goes down, so that a second tap isn't getting off the bike
    const throwIt = () => {
      if (ready > 0 || (left()[0]?.[0] ?? 99) >= 13) return; ready = 0.45; s.thrown = (s.thrown ?? 0) + 1; balls++; const i = left()[0][1], me = D.me(), b = D.b, onBike = me === b, vx = onBike ? b.vx : 0, vz = onBike ? b.vz : 0, dx = q.spots[i][0] - me.x, dz = q.spots[i][1] - me.z, v = Math.hypot(vx, vz);
      // From a bike at a roll it goes straight out to the side the can is on; standing about, at the can.
      let ax = dx, az = dz; if (v > 1.5) { const h = Math.atan2(vx, vz), side = Math.sign(dx * Math.cos(h) - dz * Math.sin(h)) || 1; ax = Math.cos(h) * side; az = -Math.sin(h) * side; } const d = Math.hypot(ax, az) || 1, out = Math.max(3, Math.abs(dx * ax / d + dz * az / d)), T = out / 14, ball = S.add(q.disc ? solid([[C(0.1, 0.11, 0.02, 18), 0xe3b23c, 0, 0, 0]]) : snowball()), p = V(me.x, (me.y ?? height(me.x, me.z)) + 1.35, me.z), u = V(ax / d * 14 + vx, (tins[i].position.y + 0.13 - p.y) / T + 4.9 * T, az / d * 14 + vz);
      ball.scale.setScalar(1.5); sound.tone({ noise: true, freq: 900, len: 0.16, vol: 0.05 });
      S.par((function* () {
        for (let t = 0; t < 2.4;) {
          const dt = Math.min(0.05, yield); t += dt; for (let n = 0; n < 3; n++) { u.y -= 9.8 * dt / 3; p.addScaledVector(u, dt / 3); const j = tins.findIndex((o, k) => !G.includes(k) && Math.hypot(o.position.x - p.x, o.position.z - p.z) < 0.75 && Math.abs(o.position.y + 0.13 - p.y) < 0.75); if (j >= 0) { S.drop(ball); hit(j, u); return; } } ball.position.copy(p); if (p.y < height(p.x, p.z)) { sound.footstep(q.disc ? 'grass' : 'snow'); break; }
        } S.drop(ball);
      })());
    };
    const hit = (j, u) => { G.push(j); keep(); sound.clank(); H.chime(660 + 70 * G.length, 0.5); input.rumble?.(0.3, 0.5, 60); if (G.length < tins.length) S.say(W.hit[(G.length - 1) % W.hit.length], 1.4); const o = tins[j], w = V(u.x * 0.22, 2.6, u.z * 0.22); S.par((function* () { while (o.position.y > height(o.position.x, o.position.z) + 0.1 || w.y > 0) { const dt = Math.min(0.05, yield); w.y -= 9.8 * dt; o.position.addScaledVector(w, dt); o.rotation.x += 9 * dt; o.rotation.z += 5 * dt; } o.position.y = height(o.position.x, o.position.z) + 0.08; o.rotation.set(0.2, 1, PI / 2); })()); };
    const off = D.offer(() => near > 0 ? D.me() : null, W.throw, throwIt, 9, 9); let told = 0;
    while (G.length < tins.length) { const dt = yield; ready -= dt; near = (left()[0]?.[0] ?? 99) < 13 ? 1.2 : near - dt; const [, i] = left()[0] ?? []; if (i === undefined) break; aim(q, `${W.goal} · ${G.length} of ${tins.length}`, { x: q.spots[i][0], z: q.spots[i][1] }); if (balls > 3 && !G.length && !told) { told = 1; S.say(W.early, 4); } }
    off(); yield* S.wait(1); yield* chat(null, [W.count(s.thrown ?? 0)]); aim(q, W.back, { x: junie.want.x, z: junie.want.z }); yield* D.taken(H.spot(junie), W.take, 4); yield* chat(junie, W.done(s.thrown ?? 0, tins.length)); yield* finish(q, W);
  }
  yield* linger(junie, W);
}

// Otto in his chair, on the shore till the lake freezes and out by his hole in it after.
const sitting = (H, D, [x, z, f]) => {
  const was = D.about?.Otto; if (was && !was.gone && was.g.parent) return was; const otto = H.who('Otto', [x, z, f], { sit: 1, seat: 0.42, feet: [0, 0.42] }); otto.high = 0.72;
  H.stand(solid([[B(0.5, 0.05, 0.42), 0x2f7f86, 0, 0.4, 0], [B(0.5, 0.5, 0.04), 0x2f7f86, 0, 0.68, -0.22], ...[-1, 1].map(k => [B(0.03, 0.4, 0.4), 0xc9cdd0, k * 0.24, 0.2, 0]), [B(0.36, 0.3, 0.26), 0x6f7a80, 0.62, 0.15, 0.1]]), x, z, f);
  if (H.iced) H.stand(solid([[C(0.24, 0.24, 0.02, 18), 0x1d2c36, 0, 0.012, 0.95], [new THREE.TorusGeometry(0.27, 0.05, 6, 18).rotateX(PI / 2), 0xe4edf5, 0, 0.02, 0.95]]), x, z, f); return otto;
};
// ---- A fish through the ice, next to him. The rest of it is the game's own fishing. ----
export function* fish(D, q, W, H) {
  const { S } = D, { s, aim, finish, meet, chat, linger, spot } = H, [x, z] = q.at, fs = D.state.fishing, otto = sitting(H, D, q.at);
  yield* meet(q, W, otto);
  if (!s.done) {
    if (fs.rods.length < 2) { fs.rods.push('uglystik'); fs.rod = 'uglystik'; D.sound.pickup(); } if (!(fs.lures.jig > 0)) fs.lures.jig = 2; if (fs.rod !== 'redington') fs.lure = 'jig'; s.from ??= fs.total; H.keep();
    S.say(W.how, 6); let nudge = 0; while (fs.total <= s.from) { nudge += yield; aim(q, W.goal, null); if (nudge > 60) { nudge = -90; if (H.far(x, z) < 30) yield* chat(otto, W.mid); } }
    yield* S.wait(2); aim(q, W.back, { x, z }); yield* D.taken(spot(otto), W.take, 4); yield* chat(otto, W.done); yield* finish(q, W);
  }
  yield* linger(otto, W);
}

// ---- Cocoa, down the hill and over the ice. It minds how hard you brake, how fast you turn and what you land off. ----
export function* cocoa(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, stand, who, linger, spot, tally } = H, tove = who('Tove', q.at), [x, z, f] = q.at, [ex, ez] = H.iced ? q.ice : q.end, end = { x: ex, z: ez }, otto = sitting(H, D, [ex, ez, 0.6]);
  const fire = stand(solid([[C(0.3, 0.26, 0.5, 14, 1), IRON, 0, 0.25, 0], [B(0.66, 0.03, 0.66), 0x59626a, 0, 0.52, 0]]), x + Math.cos(f) * 1.2, z - Math.sin(f) * 1.2, f), pot = kettle(); pot.position.y = 0.54; fire.add(pot); S.later(() => tally());
  yield* meet(q, W, tove);
  while (!s.done) {
    if (s.told > 1) { aim(q, W.more, { x, z }); yield* D.taken(spot(tove), W.fill, 4); yield* chat(tove, W.again); } s.told = 2; aim(q, W.goal, end);
    // How hard you are being thrown about, off the smoothed change in how you move: over GENTLE it slops.
    const GENTLE = 3.6, was = { x: D.b.vx, y: 0, z: D.b.vz }, a = { x: 0, y: 0, z: 0 }; let full = 1, y0 = null, said = 0;
    while (far(end.x, end.z) > 4.5 && full > 0.02) {
      const dt = Math.max(1e-3, Math.min(0.1, yield)), b = D.b, on = D.me() === b, now = { x: on ? b.vx : 0, y: on ? clamp((b.y - (y0 ?? b.y)) / dt, -14, 14) : 0, z: on ? b.vz : 0 }; y0 = b.y; const k = 1 - Math.exp(-dt / 0.14); let sum = 0; for (const c of ['x', 'y', 'z']) { a[c] += ((now[c] - was[c]) / dt * (c === 'y' ? 0.7 : 1) - a[c]) * k; was[c] = now[c]; sum += a[c] * a[c]; }
      const g = Math.sqrt(sum), lost = Math.max(0, g - GENTLE) * 0.016 * dt; full = Math.max(0, full - lost); if (lost > 0.0018 && (said -= dt) < 0) { said = 1.2; sound.footstep('water'); } else said -= dt;
      tally(`Cocoa<br><b style="font-size:1.5em">${Math.round(full * 100)}%</b>`);
    }
    tally(); if (full < 0.4) { yield* chat(otto, full > 0.02 ? W.little : W.none); continue; }
    s.full = Math.round(full * 100); yield* chat(otto, W.done(s.full)); yield* finish(q, W);
  }
  yield* linger(tove, W);
}

// ---- Bo, a saucer, and the toboggan for you: down the meadow by the ski run, first one to the bottom. ----
const WIDE = 2.1, FROM = 13, TO = 212, STEEP = 1.5, PUSH = 4.5;       // the land is this much wider than the run homeWeather.js's sleds keep to; where down the ski run it starts, clear of the lift, and ends, on the flat; and how much steeper it feels, and the shove: a real sled took half a minute over the top
export function* sledding(D, q, W, H) {
  const { S, V, input, sound } = D, { s, aim, finish, meet, chat, far, who, spot } = H, bo = who('Bo', q.at), run = runOf('Meadow Run'), [x, z] = q.at, mine = sled('toboggan', 1), his = sled('saucer', 0); H.stand(mine, x + 1.6, z - 1.1, 3.8, 0.02); H.stand(his, x - 0.9, z - 1.3, 3.8, 0.02);
  const at = (s1, u) => { const o = spotOn(run, s1); return { x: o.x + o.uz * u * WIDE, z: o.z - o.ux * u * WIDE, face: Math.atan2(o.ux, o.uz) }; }, G = (s1, u) => { const p = at(s1, u); return height(p.x, p.z); }, slope = s1 => (G(s1 + 1, 0) - G(Math.max(0, s1 - 1), 0)) / 2, bend = s1 => D.wrap(at(s1 + 2, 0).face - at(Math.max(0, s1 - 2), 0).face) / 4;
  // A sled, whoever is on it: off the ground where the hill drops away faster than it falls.
  const slide = (b, steer, brake, drag, dt) => { const n = Math.ceil(dt / 0.02), h = dt / n; for (let i = 0; i < n; i++) { stepSled(b, { steer: b.air ? 0 : steer, brake, grade: slope(b.s) * STEEP, bend: bend(b.s) }, h, b.air ? 0.2 : drag); const g = G(b.s, b.u), up = (g - b.g) / h; b.vy -= 9.8 * h; b.y += b.vy * h; if (b.y <= g) { if (b.air > 0.25) { b.thud = b.air; } b.y = g; b.vy = clamp(up, -14, 14); b.air = 0; } else if (b.y > g + 0.05) b.air = (b.air || 0) + h; b.g = g; } };
  const sit = (F, g, b, seat, feet, hands) => { const p = at(b.s, b.u), yaw = p.face + Math.atan2(b.w * WIDE, Math.max(3, b.v)) * 0.9; b.tip = (b.tip ?? 0) + (Math.atan(b.air ? b.vy / Math.max(4, b.v) * -0.6 : -slope(b.s)) - (b.tip ?? 0)) * 0.25; g.rotation.order = 'YXZ'; g.position.set(p.x, b.y, p.z); g.rotation.set(b.tip, yaw + (b.spin ?? 0), -b.w * 0.05); Object.assign(F.want, { x: p.x, z: p.z, face: yaw + (b.spin ?? 0), glide: true, sit: 1, seat, feet: [Math.max(0, seat - 0.08), feet], hands }); F.y = b.y; F.g.rotation.order = 'YXZ'; F.tick = () => { F.g.rotation.x = b.tip - 0.12; F.g.rotation.z = -b.w * 0.05; }; return p; };
  const puffs = (() => { const N = 70, P = new Float32Array(N * 3).fill(-99), v = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = S.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf6f9fc, size: 0.13 }))); m.frustumCulled = false; let i = 0; return { throw(p, y, n, k = 1) { for (; n > 0; n--) { const j = i++ % N * 3; P.set([p.x, y, p.z], j); v.set([(Math.random() - 0.5) * 3 * k, (0.6 + Math.random() * 2) * k, (Math.random() - 0.5) * 3 * k], j); } }, step(dt) { for (let j = 0; j < N * 3; j += 3) if (P[j + 1] > -50) { v[j + 1] -= 7 * dt; for (let c = 0; c < 3; c++) P[j + c] += v[j + c] * dt; if (v[j + 1] < -3.2) P[j + 1] = -99; } geo.attributes.position.needsUpdate = true; } }; })();
  function* race() {
    const you = D.folk(H.people.You, x, z, 0, {}), a = { s: FROM, u: -0.9, v: 0, w: 0, vy: 0, air: 0 }, b = { s: FROM, u: 0.9, v: 0, w: 0, vy: 0, air: 0, spin: 0 }, tries = s.tries ?? 0, slow = 0.88 + 0.07 * tries, eye = V(0, 0, 0), look = V(0, 0, 0); a.y = a.g = G(a.s, a.u); b.y = b.g = G(b.s, b.u); let off = false, won = null, t = 0, cut = true;
    const cam = dt => { const p = at(a.s, a.u * 0.7), k = Math.min(1, a.v / 14), back = 4.4 + 1.3 * k, ex = p.x - Math.sin(p.face) * back, ez = p.z - Math.cos(p.face) * back, f = at(a.s + 7, a.u * 0.4), e = cut ? 1 : 1 - Math.exp(-dt * 6); eye.lerp(V(ex, Math.max(a.y + 1.8 - 0.3 * k, height(ex, ez) + 1), ez), e); look.lerp(V(f.x, height(f.x, f.z) + 0.8 + (a.y - a.g) * 0.5, f.z), e); cut = false; S.look(eye, look, 58 + 16 * k); };
    const draw = () => { sit(you, mine, a, 0.12, 0.72, a.air > 0.2 ? [[-0.36, 1.12, 0.1], [0.36, 1.12, 0.1]] : [[-0.13, 0.55, 0.42], [0.13, 0.55, 0.42]]); const p = sit(bo, his, b, 0.1, 0.42, b.air > 0.2 || b.v > 11 ? [[-0.36, 1.12, 0.1], [0.36, 1.12, 0.1]] : [[-0.42, 0.3, 0.05], [0.42, 0.3, 0.05]]); D.b.x = p.x; D.b.z = p.z; };
    draw(); cam(0); S.par(S.fade(0, 0.5)); yield* S.wait(0.6);
    for (const w of W.count) { H.murmur('Bo', w); S.say(w, 0.8); sound.tone({ type: 'sine', freq: w === W.count.at(-1) ? 880 : 440, len: 0.3, vol: 0.07 }); yield* S.wait(0.75); }
    S.hint(W.hint[input.using] ?? W.hint.keys); off = true; a.v = b.v = PUSH; let wind = 0, shout = 0;
    while (off) {
      const dt = Math.min(0.05, yield); t += dt; const tuck = input.stick.y > 0.3 || input.held; if (won === null || a.s < TO + 12) slide(a, -input.stick.x, input.stick.y < -0.4 ? 1 : won !== null ? 0.8 : 0, tuck ? 0.8 : 1, dt); slide(b, clamp((0.7 * Math.sin(b.s * 0.05 + tries) - b.u) * 0.9, -1, 1), b.s > TO ? 1 : 0, slow, dt); b.spin += dt * 0.5 * Math.min(1, b.v / 6);
      for (const c of [a, b]) { const p = at(c.s, c.u); if (c.v > 3 && !c.air && Math.random() < dt * c.v * (1 + Math.abs(c.w))) puffs.throw(p, c.y + 0.08, 2, 0.6); if (c.thud) { puffs.throw(p, c.y + 0.1, 24, 1.3); if (c === a) { sound.land?.(0.5); input.rumble?.(0.5, 0.7, 120); } c.thud = 0; } if (c.puff > 0.15) puffs.throw(p, c.y + 0.3, 12); }
      puffs.step(dt); draw(); cam(dt); if ((wind -= dt * a.v) < 0 && a.v > 1) { wind = 1.6; sound.tone({ noise: true, freq: 500 + a.v * 70, len: 0.3, vol: Math.min(0.09, 0.008 * a.v) }); } if (!shout && b.air > 0.2) { shout = 1; H.murmur('Bo', W.air); S.say(W.air, 1.6); }
      if (t > 4) S.hint(); if (won === null && (a.s > TO || b.s > TO)) { won = a.s >= b.s; S.hint(); sound.bell(3000); S.par((function* () { yield* S.wait(1.8); off = false; })()); } if (t > 70) { won ??= false; off = false; }
    }
    const e = at(a.s + 2, a.u); you.do(won ? 'cheer' : 'laugh'); bo.do('laugh'); yield* S.wait(0.6); yield* S.fade(1, 0.4);
    s.tries = tries + 1; you.leave(); return { won, e };
  }
  for (;;) {
    const home = spot(bo); Object.assign(bo.want, { x, z, face: q.at[2], sit: 0, glide: false, hands: null, feet: undefined, seat: undefined }); bo.y = null; bo.tick = null; bo.g.rotation.x = bo.g.rotation.z = 0; for (const [g, dx, dz] of [[mine, 1.6, -1.1], [his, -0.9, -1.3]]) { g.position.set(x + dx, height(x + dx, z + dz) + 0.02, z + dz); g.rotation.set(0, 3.8, 0); }
    if (!s.told) yield* meet(q, W, bo); else { if (!s.done) aim(q, W.goal, { x, z }); yield* D.taken(home, W.again, 5); }
    let r; yield* D.aside(function* () { r = yield* race(); if (r.won) D.place(r.e.x, r.e.z, at(TO, 0).face); else D.place(x + 2.4, z + 1.8, q.at[2] + PI); }); H.keep();
    if (r.won) { yield* chat(null, s.done ? W.done.slice(0, 1) : W.done); yield* finish(q, W); while (far(x, z) < 6) yield; } else yield* chat(null, W.lost);
  }
}
