// What falls out of the sky in Story mode (Finn, 2026-12-31: "getting to the floating island and like never having heard about it is a little crazy", "the side quests could just be a little bit more woven into the game", "silly and fun. And like
// fantastical"): Topcap, the town in the sky, drops things, and they come down on whichever island is under it. One on each, with its label on, long before you get up there; then its lost and found, which wants them all back. docs/story-islands.md,
// "What falls out of the sky". sides.js runs them and hands each what it has itself (H); every word is in skyfallwords.js, every place in sidelist.js. None of them is among an island's nine. No dice.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { SKY } from '../skytown.js';
import { wear } from '../water/kit.js';
import * as world from '../world.js';

const PI = Math.PI, { height } = world, WOOD = 0x8a6640, PALE = 0xb98a52, BLUE = 0x2f6f9f, CREAM = 0xf0ece0, HUES = [0xc8402f, 0xe3b23c, 0x2f6f8f, 0x5d8f5a, 0x8a5a8f, 0xd97a4a], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ball = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);
const onBike = D => D.me() === D.b, there = F => ({ x: F.want.x, z: F.want.z }), nobody = (x, z) => ({ want: { x, z }, g: { visible: true }, see() {} });
// Who is in them.
export const SKYFOLK = {
  Hyacinth: wear({ head: 'straw-hat', top: 'flannel-green', bottoms: 'overalls', shoes: 'wellies' }, { skin: 2, hair: 'bun', hairColor: 'white', height: 162 }),
  Horace: wear({ head: 'mill-cap', top: 'thermal', bottoms: 'overalls', shoes: 'boots' }, { skin: 4, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 183 }),
  Prudence: wear({ top: 'wool-sweater', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 5, hair: 'bun', hairColor: 'black', height: 167 }),
  Cuthbert: wear({ top: 'flannel-red', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'boots', eyes: 'wire-specs' }, { skin: 1, hair: 'short', hairColor: 'white', beard: 'full', height: 171 }),
};
// Those four who come out of their doors on Updraft Street.
const OUT = [['snap-t', 'grey', 'bun', 3, 165], ['tee-rust', 'black', 'short', 5, 180], ['fair-isle', 'white', 'short', 1, 169], ['ringer-red', 'brown', 'ponytail', 2, 173]].map(([top, hairColor, hair, skin, h]) => wear({ top, bottoms: 'jeans-rolled', shoes: 'wellies' }, { skin, hair, hairColor, height: h }));

const canopy = (r, c1, c2) => { const g = solid(Array.from({ length: 8 }, (_, i) => [new THREE.ConeGeometry(r, r * 0.42, 2, 1, true, i * PI / 4, PI / 4), i % 2 ? c1 : c2, 0, 0, 0])); g.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } }); return g; };
const teacup = () => solid([[C(0.17, 0.1, 0.2, 18, 1), CREAM, 0, 0.13, 0], [C(0.1, 0.1, 0.02, 16), CREAM, 0, 0.03, 0], [C(0.172, 0.168, 0.03, 18, 1), BLUE, 0, 0.215, 0], [C(0.15, 0.15, 0.01, 18), 0x6a4630, 0, 0.17, 0], [new THREE.TorusGeometry(0.07, 0.018, 6, 14), CREAM, 0.21, 0.13, 0], [C(0.25, 0.16, 0.035, 20), CREAM, 0, 0.015, 0], [B(0.12, 0.002, 0.07), 0xf3dc9a, 0.33, 0.012, 0.1, 0, 0.5]]);

// ---- A teacup, on a parachute, with a label that asks you to throw it back up. ----
export function* cup(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand } = H; if (s.done) return; let [x, z] = q.at, y = 0, open = 0, t = 0; const g = new THREE.Group(), chute = canopy(0.85, 0xc8402f, CREAM), silk = canopy(0.85, 0xc8402f, CREAM), pot = teacup(), cords = solid([0, 1, 2, 3].map(i => [C(0.006, 0.006, 1.05, 4).rotateZ((i % 2 ? 1 : -1) * 0.62).rotateY(i * PI / 2), CREAM, 0.3 * Math.cos(i * PI / 2) * (i % 2 ? -1 : 1), 0.75, -0.3 * Math.sin(i * PI / 2) * (i % 2 ? -1 : 1)]));
  pot.scale.setScalar(1.25); chute.position.y = 1.35; silk.scale.set(1.1, 0.14, 1.1); silk.position.set(-0.85, 0.06, 0.35); g.add(pot, chute, cords, silk); stand(g, x, z);
  const pose = () => { const up = open > 0.02; chute.visible = cords.visible = up; chute.scale.setScalar(Math.max(0.05, open)); silk.visible = !up && y < 0.05; g.position.set(x, height(x, z) + y, z); g.rotation.set(up ? 0.12 * Math.sin(t * 1.7) : 0, q.at[2], up ? 0.14 * Math.sin(t * 1.3) : 0); }; pose();
  yield* meet(q, { ...W, ask: W.ask }, nobody(x, z)); s.n ??= 0;
  while (s.n < 2) {
    aim(q, W.goal, { x, z }); yield* D.taken({ x, z }, s.n ? W.again : W.throw, 3.2); sound.whoosh?.(); const top = s.n ? 34 : 24, x0 = x, z0 = z, a = q.drift[s.n], x1 = x0 + a[0], z1 = z0 + a[1]; for (let v = 0; v < 1;) { const dt = yield; t += dt; v = Math.min(1, v + dt / 1.5); y = top * (1 - (1 - v) ** 2); pose(); g.rotation.set(v * 9, 0, v * 5); }
    sound.tone({ noise: true, freq: 700, len: 0.35, vol: 0.09 }); S.say(W.back[s.n], 2.6); const T = top / 4.2; let hand = false; aim(q, W.goal, { x: x1, z: z1 });
    for (let v = 0; v < 1 && !hand;) { const dt = yield; t += dt; open = Math.min(1, open + dt * 3); v = Math.min(1, v + dt / T); x = lerp(x0, x1, v); z = lerp(z0, z1, v); y = top * (1 - v); pose(); hand = y < 2.4 && far(x, z) < 2.6; }
    if (hand) { H.chime(880, 0.6); S.say(W.caught, 1.6); } else sound.tock?.(0.5); s.n++; q.spot = [x, z]; y = 0; open = 0; pose(); keep(); yield* S.wait(0.7);
  }
  aim(q, W.goal, { x, z }); yield* D.taken({ x, z }, W.last, 3.2); S.drop(g); sound.pickup(); yield* chat(null, W.done); yield* finish(q, W);
}

// ---- A front door, on its own on the grass. You knock, and then you go in. ----
const W0 = 1.36, H0 = 2.3;
const frame = () => solid([[B(0.14, H0 + 0.1, 0.16), CREAM, -W0 / 2 - 0.07, (H0 + 0.1) / 2, 0], [B(0.14, H0 + 0.1, 0.16), CREAM, W0 / 2 + 0.07, (H0 + 0.1) / 2, 0], [B(W0 + 0.5, 0.16, 0.22), CREAM, 0, H0 + 0.12, 0], [B(W0 + 0.7, 0.1, 0.5), 0x9c8f7e, 0, 0.03, 0.12], [B(W0 + 0.6, 0.06, 0.34), 0x5b7fb0, 0, H0 + 0.26, 0.08, 0.3]]);
const leaf = () => { const g = new THREE.Group(); g.add(solid([[B(W0, H0, 0.06), BLUE, W0 / 2, H0 / 2 + 0.06, 0], ...[[0.36, 0.62], [1.0, 0.62], [0.36, 1.55], [1.0, 1.55]].flatMap(([a, b]) => [-1, 1].map(k => [B(0.42, b > 1 ? 0.86 : 0.66, 0.012), 0x3f86b8, a, b, k * 0.034])), ...[-1, 1].map(k => [ball(0.045), 0xc99a3f, W0 - 0.12, 1.08, k * 0.07]), [new THREE.TorusGeometry(0.06, 0.014, 6, 14), 0xc99a3f, W0 / 2, 1.6, 0.06], [B(0.24, 0.05, 0.02), 0xc99a3f, W0 / 2, 1.16, 0.04], [B(0.2, 0.14, 0.012), 0xf3dc9a, W0 / 2, 1.3, -0.045]])); g.position.x = -W0 / 2; return g; };
export function* door(D, q, W, H) {
  const { S, sound, input } = D, { s, aim, finish, meet, chat, keep, stand, tween } = H, [x, z, f] = q.at, g = stand(new THREE.Group(), x, z, f), d = leaf(); g.add(frame(), d); const u = [Math.cos(f), -Math.sin(f)], n = [Math.sin(f), Math.cos(f)], along = m => [(m.x - x) * u[0] + (m.z - z) * u[1], (m.x - x) * n[0] + (m.z - z) * n[1]];
  if (s.done) return;
  const creak = to => function* () { const a = d.rotation.y; sound.tone({ type: 'sawtooth', freq: 210, to: 330, len: 0.7, vol: 0.02 }); yield* tween(0.9, k => { d.rotation.y = a + (to - a) * k; }); };
  if (!s.told) { yield* D.taken({ x: x + n[0] * 1.6, z: z + n[1] * 1.6 }, W.take, 4.2); for (let i = 0; i < 3; i++) { sound.tock?.(1); input.rumble?.(0.3, 0.2, 50); yield* S.wait(0.26); } yield* S.wait(0.9); yield* chat(null, W.ask); s.told = 1; keep(); }
  void meet; yield* creak(1.9)(); let was = null, missed = false;
  for (;;) {
    aim(q, W.goal, { x, z }); yield; const [a, b] = along(D.me()); if (was !== null && Math.sign(was) !== Math.sign(b) && Math.abs(b) < 3) { if (Math.abs(a) < W0 / 2 + 0.12) break; if (Math.abs(a) < 5 && !missed) { missed = true; S.say(W.round, 2.2); } } was = Math.abs(b) < 6 ? b : null;
  }
  H.chime(659); yield* S.wait(0.35); { const a = d.rotation.y; yield* tween(0.22, k => { d.rotation.y = a * (1 - k); }); } sound.clank(); input.rumble?.(0.6, 0.4, 90); yield* S.wait(0.7); yield* chat(null, W.done); yield* finish(q, W);
}

// ---- A small cloud, which is shy, and three beds of tulips. ----
export const nimbus = D => {
  const { S } = D, g = S.add(new THREE.Group()), puffs = [[0, 0, 0, 1], [0.95, -0.12, 0.1, 0.74], [-0.95, -0.1, -0.05, 0.78], [0.4, 0.45, -0.15, 0.7], [-0.45, 0.4, 0.15, 0.66], [1.55, -0.25, 0, 0.42], [-1.5, -0.24, 0.1, 0.46], [0.15, -0.1, 0.6, 0.62], [-0.2, -0.05, -0.62, 0.6]];
  const body = solid(puffs.map(([x, y, z, r], i) => [new THREE.IcosahedronGeometry(r, 1).scale(1, 0.78, 0.9), i % 3 ? 0xeef1f4 : 0xd3d9e0, x, y, z])), collar = solid([[new THREE.TorusGeometry(0.62, 0.05, 6, 22), 0xc8402f, 0, 0, 0, 0, PI / 2], [C(0.13, 0.13, 0.02, 14).rotateX(PI / 2), 0xe3b23c, 0, -0.72, 0]]); collar.position.set(1.12, -0.15, 0); collar.rotation.z = -0.15;
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.32, 0.018), new THREE.MeshBasicMaterial({ color: 0xa9c6d8, transparent: true, opacity: 0.75 }), 46), o = new THREE.Object3D(), wet = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x1c2a33, transparent: true, opacity: 0.2, depthWrite: false })); rain.frustumCulled = false; g.add(body, collar); S.add(rain); S.add(wet); let t = 0;
  const UP = 4.3; return { g, x: 0, z: 0, h: 0, v: 0,
    put(x, z, dt, squash = 0) { t += dt; const y = height(x, z); this.x = x; this.z = z; g.position.set(x, y + UP + 0.16 * Math.sin(t * 1.3) + squash, z); g.rotation.y = this.h; const p = 1 + 0.03 * Math.sin(t * 2.1); body.scale.set(p, 2 - p, p); wet.position.set(x, y + 0.05, z);
      for (let i = 0; i < 46; i++) { const k = (t * 1.5 + i * 0.618) % 1, a = i * 2.4, r = 1.35 * Math.sqrt((i + 0.5) / 46); o.position.set(x + r * Math.cos(a) * 1.1, y + (UP - 0.6) * (1 - k), z + r * Math.sin(a) * 0.8); o.updateMatrix(); rain.setMatrixAt(i, o.matrix); } rain.instanceMatrix.needsUpdate = true; } };
};
const bed = i => { const g = new THREE.Group(), n = 9, up = new THREE.Group(); g.add(solid([[B(2.6, 0.34, 1.1), WOOD, 0, 0.17, 0], [B(2.44, 0.06, 0.94), 0x4a3524, 0, 0.34, 0]])); up.add(solid(Array.from({ length: n }, (_, k) => { const x = -1.05 + k % 5 * 0.52 + (k > 4 ? 0.26 : 0), z = k > 4 ? 0.22 : -0.2, h = 0.42 + 0.05 * ((k * 7) % 3); return [[C(0.018, 0.022, h, 5), 0x5d8f4a, x, h / 2, z], [new THREE.ConeGeometry(0.045, h * 0.7, 4).scale(1, 1, 0.35), 0x6fa055, x + 0.05, h * 0.36, z, 0, 0, -0.3], [ball(0.085, 9, 7).scale(0.85, 1.25, 0.85), HUES[(k + i) % 2 ? 0 : 1 + i], x, h + 0.06, z]]; }).flat())); up.position.y = 0.36; g.add(up); g.up = up; return g; };
export function* cloud(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot, tween } = H, hy = who('Hyacinth', q.at), G = s.got ??= [], beds = q.spots.map(([x, z, f], i) => { const g = stand(bed(i), x, z, f); g.up.scale.y = G.includes(i) ? 1 : 0.24; g.up.scale.x = g.up.scale.z = 1; return g; }), N = nimbus(D), home = q.spots[1];
  D.host.mow?.(q.cloud[0], q.cloud[1], 5); let [x, z] = s.done ? home : s.at ?? q.cloud, mine = false, stop = null, quick = 0, t = 0; N.put(x, z, 0);
  S.par((function* () {
    for (;;) {
      const dt = yield, m = D.me(), d = far(x, z); t += dt; let tx = x, tz = z, top = 0;
      if (stop) { tx = stop[0]; tz = stop[1]; top = 2.4; } else if (s.done) { const k = Math.floor(t / 14) % 3; [tx, tz] = q.spots[k]; top = 1.1; }
      else if (mine && d < 45 && quick < 1) { top = d > 3.4 ? 6 : 0; tx = m.x; tz = m.z; }
      const l = Math.hypot(tx - x, tz - z), v = Math.min(top, l * 1.2); N.v += (v - N.v) * Math.min(1, dt * 1.6); if (l > 0.05) { x += (tx - x) / l * Math.min(l, N.v * dt); z += (tz - z) / l * Math.min(l, N.v * dt); if (N.v > 0.4) N.h += D.wrap(Math.atan2(-(tz - z), tx - x) - N.h) * Math.min(1, dt * 1.5); } N.put(x, z, dt, quick > 0 ? 1.2 * Math.min(1, quick) : 0);
      if (Math.random() < dt * 1.5 && d < 30) sound.tone({ noise: true, freq: 2400, len: 0.5, vol: 0.012 * (1 - d / 30) });
    }
  })());
  // It rains nowhere from April to September, but under this one.
  yield* meet(q, W, hy, ['fair', 'ball', 'low', 'carry', 'winds', 'sky'].includes(H.part) ? [W.dry, ...W.ask.slice(1)] : W.ask);
  if (!s.done) {
    let said = 0; while (!mine && G.length < 3) { yield; aim(q, W.goal, { x, z }); if (far(x, z) < 5.5) { mine = true; H.chime(740, 0.8); S.say(W.hello, 2.6); } }
    while (G.length < 3) {
      const dt = yield, m = D.me(), sp = Math.hypot(m.vx ?? 0, m.vz ?? 0), d = far(x, z); said -= dt; quick = sp > 8.5 && d < 25 ? Math.min(2.2, quick + dt) : Math.max(0, quick - dt); if (quick > 1 && said <= 0) { said = 9; S.say(W.fast, 2.4); }
      const l = q.spots.map((p, i) => [p, i]).filter(([, i]) => !G.includes(i)).sort((a, b) => Math.hypot(a[0][0] - x, a[0][1] - z) - Math.hypot(b[0][0] - x, b[0][1] - z))[0]; aim(q, W.lead(G.length), d < 40 ? { x: l[0][0], z: l[0][1] } : { x, z }, W.follow);
      if (Math.hypot(l[0][0] - x, l[0][1] - z) < 3.6) { const i = l[1]; stop = l[0]; yield* S.wait(0.9); G.push(i); s.at = [l[0][0], l[0][1]]; keep(); sound.tone({ noise: true, freq: 1900, len: 1.4, vol: 0.05 }); yield* tween(1.5, k => { beds[i].up.scale.y = 0.24 + 0.76 * k; }); H.chime(587 + 110 * G.length, 0.9); S.say(W.up[G.length - 1], 2); yield* S.wait(0.6); stop = null; }
    }
    s.at = undefined; aim(q, W.name, there(hy), W.note); yield* D.taken(spot(hy), W.take, 5); yield* chat(hy, W.done); yield* finish(q, W);
  }
  yield* linger(hy, W);
}

// ---- Bread for upstairs. The rope goes over a wheel at the top, and the bike is what pulls it. ----
export function* basket(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, far, stand, who, linger, spot } = H, ho = who('Horace', q.at), [px, pz] = q.post, y0 = height(px, pz), [ex, ez] = q.end, L = Math.hypot(ex - px, ez - pz), ux = (ex - px) / L, uz = (ez - pz) / L, foot = V(px, y0 + 2.5, pz), dx = SKY.x - px, dz = SKY.z - pz, R = Math.hypot(dx, dz), out = (R - 188) / R, top = V(px + dx * out, SKY.y - 4, pz + dz * out);
  stand(solid([[C(0.09, 0.12, 2.9, 9), WOOD, 0, 1.45, 0], [B(0.09, 0.09, 1.1), WOOD, 0, 2.6, 0.3], [C(0.24, 0.24, 0.08, 18).rotateZ(PI / 2), 0x3a3f44, 0, 2.5, 0], [B(0.8, 0.5, 0.04), PALE, 0, 1.55, 0.13], [B(0.5, 0.05, 0.05), 0x3a2f26, 0, 1.63, 0.16], [B(0.34, 0.05, 0.05), 0x3a2f26, 0, 1.47, 0.16]]), px, pz, Math.atan2(ux, uz));
  const cord = c => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([foot, top]), new THREE.LineBasicMaterial({ color: c })); l.frustumCulled = false; return S.add(l); }, line = cord(0xc9ac74), mine = cord(0xc9ac74), pull = (l, a, b) => { const p = l.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; }; mine.visible = false; void line;
  const pan = S.add(solid([[C(0.42, 0.3, 0.42, 16, 1), PALE, 0, -0.95, 0], [C(0.3, 0.3, 0.03, 14), WOOD, 0, -1.14, 0], [new THREE.TorusGeometry(0.42, 0.035, 6, 20).rotateX(PI / 2), WOOD, 0, -0.74, 0], [new THREE.TorusGeometry(0.42, 0.02, 6, 16, PI), WOOD, 0, -0.74, 0], [C(0.1, 0.1, 0.05, 12).rotateX(PI / 2), 0x3a3f44, 0, 0, 0], [B(0.02, 0.36, 0.02), WOOD, 0, -0.18, 0]])), loaf = solid([[ball(0.16).scale(1.5, 0.8, 0.9), 0xc98a45, -0.1, -0.72, 0.05], [ball(0.13).scale(0.8, 0.8, 1.6), 0xb97a3a, 0.16, -0.74, -0.04]]), sock = solid([[B(0.16, 0.42, 0.09), 0xc8402f, 0.44, -0.98, 0], [B(0.17, 0.08, 0.1), CREAM, 0.44, -0.78, 0], [B(0.26, 0.14, 0.09), 0xc8402f, 0.49, -1.2, 0]]); pan.add(loaf, sock); loaf.visible = !s.done; sock.visible = false;
  const p = V(0, 0, 0), tail = V(0, 0, 0); let k = 0, t = 0; const hang = dt => { t += dt; p.lerpVectors(foot, top, 0.012 + 0.978 * k); pan.position.copy(p); pan.rotation.z = 0.07 * Math.sin(t * 1.4); pan.rotation.x = 0.05 * Math.sin(t * 1.1); }; hang(0);
  if (s.done) { yield* linger(ho, W); return; }
  yield* meet(q, W, ho);
  while (!s.done) {
    k = 0; loaf.visible = true; sock.visible = false; hang(0); aim(q, W.tie[0].toUpperCase() + W.tie.slice(1), { x: px + ux * 3, z: pz + uz * 3 }); yield* D.taken(() => onBike(D) ? { x: px + ux * 3, z: pz + uz * 3 } : null, W.tie, 5); sound.tock?.(0.8); mine.visible = true; let rung = false, gone = false, creak = 0; aim(q, W.goal, { x: ex, z: ez });
    for (;;) {
      const dt = Math.min(0.05, yield), b = D.b, a = (b.x - px) * ux + (b.z - pz) * uz, side = Math.abs((b.x - px) * uz - (b.z - pz) * ux); if (!onBike(D) || side > 75 || a > L + 40 || a < -45) { gone = true; break; }
      const was = k; k += (clamp((a - 4) / (L - 10)) - k) * Math.min(1, dt * 5); hang(dt); tail.set(b.x - Math.sin(b.heading) * 0.8, b.y + 0.75, b.z - Math.cos(b.heading) * 0.8); pull(mine, foot, tail); if (Math.abs(k - was) > 0.0004 && (creak -= dt) < 0) { creak = 0.55; sound.tone({ type: 'triangle', freq: 340 + 260 * k, to: 300 + 260 * k, len: 0.12, vol: 0.02 }); }
      H.tally(rung ? '' : `<b style="font-size:1.5em">${Math.round(k * (top.y - foot.y) * 3.28084 / 10) * 10} ft</b>`);
      if (!rung && k > 0.965) { rung = true; H.tally(); loaf.visible = false; sock.visible = true; for (const [i, f] of [523, 659, 523].entries()) S.par((function* () { yield* S.wait(i * 0.28); H.chime(f, 1.2, 0.05); })()); input.rumble?.(0.3, 0.2, 200); S.say(W.rung, 2.8); aim(q, W.back, { x: px + ux * 3, z: pz + uz * 3 }, W.down); }
      if (rung && k < 0.03 && far(px, pz) < 8) break;
    }
    H.tally(); mine.visible = false; if (gone) { S.say(W.off, 2.4); yield* H.tween(1.2, u => { k *= 1 - u; hang(0.016); }); continue; }
    sound.pickup(); aim(q, W.name, there(ho), W.note); yield* D.taken(spot(ho), W.take, 5); sock.visible = false; yield* chat(ho, W.done); yield* finish(q, W);
  }
  yield* linger(ho, W);
}

// ---- Six umbrellas, open, and the wind back. ----
const brolly = c => { const g = new THREE.Group(), o = canopy(0.95, c, CREAM), h = solid([[C(0.018, 0.018, 1.25, 6), 0x5a4030, 0, -0.42, 0], [new THREE.TorusGeometry(0.075, 0.018, 6, 10, PI), 0x5a4030, 0.075, -1.05, 0, PI]]); g.add(o, h); const r = new THREE.Group(); r.add(g); r.spin = g; r.scale.setScalar(1.25); return r; };
export function* brollies(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot } = H, pr = who('Prudence', q.at), G = s.got ??= [], [cx, cz] = q.mid, [ax, az, f] = q.at;
  stand(solid([[B(1.7, 0.07, 0.75), PALE, 0, 0.78, 0], ...[-0.75, 0.75].flatMap(a => [-0.3, 0.3].map(b => [B(0.07, 0.76, 0.07), WOOD, a, 0.38, b])), [B(0.9, 0.3, 0.05), CREAM, 0, 0.58, 0.39], [B(0.6, 0.05, 0.02), 0x3a3f44, 0, 0.58, 0.42], [B(0.24, 0.1, 0.12), 0xa85a3a, 0.5, 0.86, 0], [B(0.3, 0.06, 0.22), 0xf3ecd8, 0.5, 0.82, 0]]), ax + Math.sin(f) * 0.85, az + Math.cos(f) * 0.85, f);
  const rack = stand(new THREE.Group(), ax + Math.cos(f) * 1.9, az - Math.sin(f) * 1.9), all = HUES.map((c, i) => { const g = brolly(c), a = i / 6 * 2 * PI; S.add(g); return { g, i, x: cx + Math.sin(a) * 22, z: cz + Math.cos(a) * 22, h: a + PI / 2, v: 3, roll: i, late: 0 }; }), home = o => { o.home = true; rack.add(o.g); o.g.position.set(o.i % 3 * 0.24 - 0.2, 0.62, Math.floor(o.i / 3) * 0.3); o.g.rotation.set(0, 0, 0); o.g.spin.rotation.set(PI, 0, 0.12 * (o.i % 3 - 1)); o.g.spin.children[0].scale.set(0.13, 2.1, 0.13); }; rack.add(solid([[C(0.42, 0.42, 0.4, 16, 1), WOOD, 0, 0.2, 0.12]]));
  for (const o of all) if (s.done || G.includes(o.i)) home(o); let t = 0, on = !!s.told;
  // They go over and over on the points of their ribs, in gusts, and round and round the meadow: in the end the wind lets each drop.
  S.par((function* () { for (;;) { const dt = Math.min(0.05, yield); t += dt; for (const o of all) { if (o.home) continue; if (on) o.late += dt; const gust = 0.5 + 0.5 * Math.sin(t * 0.55 + o.i * 1.7), d = Math.hypot(o.x - cx, o.z - cz), slow = o.late > 90 ? 0.25 : 1, near = far(o.x, o.z); o.v += ((1.6 + 4.6 * gust * gust) * slow - o.v) * dt * 1.5; const inward = Math.atan2(cx - o.x, cz - o.z), want = d > q.r ? inward : o.h + 0.5 * Math.sin(t * 0.4 + o.i * 2); o.h += D.wrap(want - o.h) * Math.min(1, dt * (d > q.r ? 1.6 : 0.8)); const u = o.x + Math.sin(o.h) * o.v * dt, w = o.z + Math.cos(o.h) * o.v * dt; if (world.blocked(u, w, 0.6) || world.waterAt(u, w) >= 0) o.h += PI * 0.6; else { o.x = u; o.z = w; } o.roll += o.v * dt / 0.9; const hop = 0.16 * Math.abs(Math.sin(o.roll * 2)) * Math.min(1, o.v / 4); o.g.position.set(o.x, height(o.x, o.z) + 0.62 + hop, o.z); o.g.rotation.set(0, o.h + PI / 2, 0); o.g.spin.rotation.set(0, o.roll, 0); o.g.spin.rotation.z = 1.18; void near; } } })());
  yield* meet(q, W, pr); on = true;
  if (!s.done) {
    while (G.length < 6) { yield; const left = all.filter(o => !o.home).sort((a, b) => far(a.x, a.z) - far(b.x, b.z)), o = left[0]; if (far(o.x, o.z) < 2.5) { G.push(o.i); keep(); home(o); sound.pickup(); H.chime(523 + 60 * G.length, 0.6); if (W.got[G.length - 1]) S.say(W.got[G.length - 1], 2.2); } if (left.length) aim(q, W.goal(G.length), { x: o.x, z: o.z }); }
    aim(q, W.back, there(pr), W.note); yield* D.taken(spot(pr), W.take, 5); yield* chat(pr, W.done); yield* finish(q, W);
  }
  yield* linger(pr, W);
}

// ---- Up on Topcap, once the storm has gone: nobody there believes it. ----
export function* storm(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, who, linger, spot } = H, ph = who('Philo', q.at), G = s.got ??= [], up = new THREE.Vector3(q.at[0] - 40, SKY.y + 60, q.at[1] + 50);
  const come = i => { const [x, z, f] = q.spots[i], F = D.folk(OUT[i], x - Math.cos(f) * 1.5, z + Math.sin(f) * 1.5, f, { rest: 0 }); F.see(up); return F; }; for (const i of G) come(i);
  yield* meet(q, W, ph);
  if (!s.done) {
    let busy = false; q.spots.forEach(([x, z], i) => { if (G.includes(i)) return; const off = D.offer(() => busy ? null : { x, z }, W.drop, () => { off(); busy = true; S.par((function* () { for (let k = 0; k < 3; k++) { sound.tock?.(0.9); yield* S.wait(0.2); } yield* S.wait(0.5); yield* S.line(W.doors[G.length]); G.push(i); keep(); come(i); sound.tone({ type: 'sawtooth', freq: 220, to: 320, len: 0.4, vol: 0.015 }); busy = false; })()); }, 3.6); });
    while (G.length < q.spots.length || busy) { const n = q.spots.filter((p, i) => !G.includes(i)).sort((a, b) => far(...a) - far(...b))[0]; if (n) aim(q, W.goal(G.length), { x: n[0], z: n[1] }); yield* S.wait(0.4); }
    aim(q, W.name, there(ph), W.note); yield* D.taken(spot(ph), W.take, 5); yield* chat(ph, W.done); yield* finish(q, W);
  }
  yield* linger(ph, W);
}

// ---- And its lost and found: whatever you picked up below goes home, and the form says what is still down there. ----
export const FELL = ['cup', 'door', 'cloud', 'basket', 'brollies'];
export function* dropped(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot, tween, chime } = H, cu = who('Cuthbert', q.at), G = s.got ??= [], [x, z, f] = q.at;
  stand(solid([[B(1.7, 0.07, 0.75), PALE, 0, 0.78, 0], ...[-0.75, 0.75].flatMap(a => [-0.3, 0.3].map(b => [B(0.07, 0.76, 0.07), WOOD, a, 0.38, b])), [B(0.36, 0.5, 0.26), 0xf3ecd8, 0.5, 1.06, 0], [C(0.05, 0.05, 0.05, 12), 0xc99a3f, -0.4, 0.84, 0.1]]), x + Math.sin(f) * 0.85, z + Math.cos(f) * 0.85, f);
  // Number 14 has been without its door since the winter.
  const [hx, hz, hf] = q.house, hole = stand(solid([[B(1.3, 2.2, 0.05), 0x1c1d22, 0, 1.12, 0]]), hx, hz, hf), blue = stand(leaf(), hx - Math.cos(hf) * W0 / 2, hz + Math.sin(hf) * W0 / 2, hf); blue.visible = G.includes('door'); void hole; const at = id => q.spots[FELL.indexOf(id)];
  if (s.done) { const N = null; void N; }
  yield* meet(q, W, cu); const offs = {};
  // The sock can only be had while the lake is down: with the water back and nobody up the rope, it isn't asked for.
  const wants = () => FELL.filter(id => id !== 'basket' || H.done('basket') || G.includes('basket'));
  while (!s.done) {
    const have = wants().filter(id => H.done(id) && !G.includes(id)), left = wants().filter(id => !H.done(id) && !G.includes(id)); if (!have.length && !left.length) break;
    for (const id of have) if (!offs[id]) { const [u, v] = at(id); offs[id] = D.offer({ x: u, z: v }, W.give, () => { offs[id](); S.par((function* () { G.push(id); keep(); for (let k = 0; k < 2; k++) { sound.tock?.(0.9); yield* S.wait(0.2); } if (id === 'door') { blue.visible = true; blue.rotation.y = hf + 1.2; yield* tween(0.7, k => { blue.rotation.y = hf + 1.2 * (1 - k); }); sound.clank(); } chime(587 + 70 * G.length, 0.9); yield* S.line(W.home[id]); })()); }, 3.6); }
    if (have.length) { const n = have.map(at).sort((a, b) => far(...a) - far(...b))[0]; aim(q, W.goal(G.length, wants().length), { x: n[0], z: n[1] }); } else aim(q, W.still(...W.what[left[0]]), null, W.stillNote);
    yield* S.wait(0.4);
  }
  if (!s.done) { yield* S.wait(1); aim(q, W.back, there(cu), W.note); yield* D.taken(spot(cu), W.take, 5); yield* chat(cu, W.done); yield* finish(q, W); }
  yield* linger(cu, W);
}
