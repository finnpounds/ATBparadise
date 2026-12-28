// The Big Ring's nine things to do in September in Story mode (docs/story-islands.md, "September"): one kind of thing for each side of the island. sides.js runs them and hands each what it has itself (H); every word is in
// septwords.js, who they are in septfolk.js. Everybody in them likes it here (Finn, 2026-12-28: "have the npc's love their days"). All the sizes, times and amounts are guesses.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { cow } from '../livestock.js';
import { COAT } from './kit.js';
import * as world from '../world.js';

const PI = Math.PI, { height } = world, WOOD = 0x8a6640, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ball = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h), onBike = D => D.me() === D.b, there = F => ({ x: F.want.x, z: F.want.z });
const level = (x, z) => world.WATERS[Math.max(0, world.waterAt(x, z))].y, many = (S, geo, color, n) => { const m = S.add(new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }), n)); m.frustumCulled = false; m.castShadow = true; return m; }, O = new THREE.Object3D();
const put = (m, i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy = s) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(s, sy, s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.instanceMatrix.needsUpdate = true; };
// Somebody in the picture who is you, for a scene seen from outside.
const you = (D, x, z, face, more) => D.folk(COAT, x, z, face, { rest: 0, ...more });

// ---- West: a field of sunflowers looking east, and one that isn't. ----
const PETALS = new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * PI * 2, r = i % 2 ? 0.25 : 0.38; return new THREE.Vector2(r * Math.sin(a), r * Math.cos(a)); })), { depth: 0.03, bevelEnabled: false });
const flower = (x, z, y, face, k = 1) => { const s = Math.sin(face), c = Math.cos(face), at = (a, up, out) => [x + c * a + s * out, y + up * k, z - s * a + c * out]; return [[C(0.025, 0.035, 1.75 * k, 6), 0x5f8f3a, x, y + 0.87 * k, z], [ball(0.16, 8, 5).scale(1.6, 0.12, 0.7), 0x6a9a40, ...at(0.2, 0.8, 0), 0, face, 0.3], [ball(0.16, 8, 5).scale(1.6, 0.12, 0.7), 0x6a9a40, ...at(-0.2, 1.1, 0), 0, face, -0.3], [PETALS.clone().rotateX(-0.15).rotateY(face), 0xffc91f, ...at(0, 1.78, 0.04)], [ball(0.13, 8, 5).scale(1, 1, 0.4).rotateY(face), 0x5f8f3a, ...at(0, 1.77, 0.02)], [new THREE.CylinderGeometry(0.15, 0.15, 0.06, 14).rotateX(PI / 2 - 0.15).rotateY(face), 0x4a2f1c, ...at(0, 1.785, 0.07)]]; };
export function* sunny(D, q, W, H) {
  const { S } = D, { s, aim, finish, meet, chat, far, stand, who, linger, spot } = H, fenno = who('Fenno', q.at), [ox, oz] = q.odd, [ex, ez] = q.end, west = Math.atan2(ex - ox, ez - oz), bits = []; D.host.mow(ox + 3, oz, 6.5); D.host.mow(ex, ez, 2.5);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const x = ox + 1.5 + r * 1.5 + 0.3 * Math.sin(i * 7 + r), z = oz + (i - 2.5) * 1.35 + 0.3 * Math.cos(i * 5 + r * 3); bits.push(...flower(x, z, height(x, z), PI / 2 + 0.12 * Math.sin(i * 3 + r), 0.9 + 0.12 * ((i * 0.37 + r * 0.21) % 1))); }
  bits.push(...flower(ox, oz, height(ox, oz), west, 1.08)); const field = S.add(solid(bits)); field.castShadow = true; S.add(solid(flower(ex, ez, height(ex, ez), west + PI, 1.08)));
  const bench = () => { const x = (ox + ex) / 2, z = (oz + ez) / 2; stand(solid([[B(0.42, 0.06, 1.7), 0xb98a52, 0, 0.46, 0], ...[-0.65, 0.65].map(k => [B(0.36, 0.44, 0.08), WOOD, 0, 0.22, k])]), x, z); }; if (s.done) bench();
  yield* meet(q, W, fenno);
  if (!s.done) {
    if (!s.seen) { aim(q, W.goal, null); while (far(ex, ez) > 5) yield; s.seen = 1; H.keep(); H.chime(660, 1.2, 0.05); yield* chat(null, W.there); }
    aim(q, W.back, there(fenno)); yield* D.taken(spot(fenno), W.take, 4); yield* chat(fenno, W.done); bench(); yield* finish(q, W);
  }
  yield* linger(fenno, W);
}

// ---- Northeast of town: a hill's worth of grapes, in a tub wide enough to ride round in. ----
export function* grapes(D, q, W, H) {
  const { S, sound, input } = D, { s, aim, finish, meet, chat, stand, who, linger } = H, gh = who('Ghislaine', q.at), [cx, cz] = q.end, R = 5.4, y0 = height(cx, cz), N = 460; D.host.mow(cx, cz, R + 1.5);
  stand(solid([[new THREE.CylinderGeometry(R + 0.12, R + 0.12, 0.34, 40, 1, true), 0x9a6b3c, 0, 0.1, 0], [new THREE.CylinderGeometry(R, R, 0.34, 40, 1, true).scale(-1, 1, 1), 0x7a5230, 0, 0.1, 0], [new THREE.TorusGeometry(R + 0.13, 0.03, 5, 48).rotateX(PI / 2), 0x3a3f44, 0, 0.12, 0], [new THREE.TorusGeometry(R + 0.06, 0.07, 6, 48).rotateX(PI / 2), 0x9a6b3c, 0, 0.27, 0]]), cx, cz);
  stand(new THREE.Mesh(new THREE.CircleGeometry(R - 0.02, 40).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x5a1f4a, emissive: 0x16040f })), cx, cz, 0, 0.03); const M = many(S, ball(0.17, 7, 5), 0xffffff, N), col = new THREE.Color(), P = Array.from({ length: N }, (_, i) => { const r = (R - 0.25) * Math.sqrt((i + 0.5) / N), a = i * 2.39996; return { x: cx + r * Math.sin(a), z: cz + r * Math.cos(a), flat: !!s.done }; }), draw = i => { const p = P[i]; put(M, i, p.x, y0 + (p.flat ? 0.05 : 0.13), p.z, 0, i, 0, p.flat ? 1.25 : 1, p.flat ? 0.12 : 1); };
  P.forEach((p, i) => { draw(i); M.setColorAt(i, col.setHex([0x6d2a5e, 0x57204f, 0x7d3a66, 0x47194a][i % 4])); });
  yield* meet(q, W, gh);
  if (!s.done) {
    let n = 0, squish = 0; aim(q, W.goal, { x: cx, z: cz });
    while (n < N * 0.74) {
      squish -= yield; const b = D.b; if (!onBike(D) || !b.grounded || Math.hypot(b.x - cx, b.z - cz) > R + 1) { H.tally(n ? W.count(Math.round(n / N / 0.74 * 100)) : ''); continue; } let hit = 0; const u = Math.sin(b.heading) * 0.52, v = Math.cos(b.heading) * 0.52;
      P.forEach((p, i) => { if (p.flat || Math.hypot(p.x - b.x - u, p.z - b.z - v) > 0.72 && Math.hypot(p.x - b.x + u, p.z - b.z + v) > 0.72) return; p.flat = true; hit++; draw(i); }); n += hit;
      if (hit && squish <= 0) { squish = 0.11; sound.tone({ noise: true, freq: 500 + 300 * Math.random(), len: 0.09, vol: 0.05 }); sound.dip?.(0, 1, 0); input.rumble?.(0.1, 0.12, 40); } H.tally(`<b style="font-size:1.5em">${W.count(Math.min(100, Math.round(n / N / 0.74 * 100)))}</b>`);
    }
    H.tally(); P.forEach((p, i) => { p.flat = true; draw(i); }); H.chime(587); S.par(stripes(D)); yield* chat(gh, W.done); yield* finish(q, W);
  }
  yield* linger(gh, W);
}
// Two hundred yards of purple behind you, till it has worn off.
function* stripes(D) {
  const n = 420, M = many(D.S, new THREE.PlaneGeometry(0.07, 0.5).rotateX(-PI / 2), 0x6d2a5e, n); M.castShadow = false; for (let i = 0; i < n; i++) put(M, i, 0, -99, 0); let [x, z] = [D.b.x, D.b.z];
  for (let i = 0; i < n;) { yield; const b = D.b, d = Math.hypot(b.x - x, b.z - z); if (d < 0.42) continue; if (b.grounded && onBike(D) && d < 4) { const a = Math.atan2(b.x - x, b.z - z); put(M, i++, b.x - Math.sin(a) * 0.5, height(b.x - Math.sin(a) * 0.5, b.z - Math.cos(a) * 0.5) + 0.025, b.z - Math.cos(a) * 0.5, 0, a, 0, 1 - 0.75 * i / n, 1); } x = b.x; z = b.z; }
}

// ---- East of town: apples that only want a bump. ----
export function* apples(D, q, W, H) {
  const { S, sound, input } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot } = H, wilf = who('Wilf', q.at), G = s.got ??= [], n = 16; for (const [x, z] of q.spots) D.host.mow(x, z, 3.2);
  const trees = q.spots.map(([x, z], i) => {
    stand(solid([[C(0.16, 0.24, 1.9, 9), 0x6b4f38, 0, 0.95, 0], [C(0.07, 0.1, 1.1, 7), 0x6b4f38, 0.35, 2.0, 0, 0, 0, -0.8], [C(0.07, 0.1, 1.1, 7), 0x6b4f38, -0.35, 2.0, 0.1, 0, 0, 0.8], [ball(1.35, 10, 7).scale(1, 0.75, 1), 0x5d8a3c, 0, 2.95, 0], [ball(0.95, 9, 6).scale(1, 0.75, 1), 0x6b9a45, 0.95, 2.6, 0.3], [ball(0.95, 9, 6).scale(1, 0.75, 1), 0x527d36, -0.9, 2.65, -0.3], [ball(0.85, 9, 6).scale(1, 0.75, 1), 0x649342, 0.1, 2.6, 0.95]]), x, z, i * 2); stand(new THREE.Mesh(new THREE.CircleGeometry(2.7, 20).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0xe9e2cf })), x, z, 0, 0.05);
    const M = many(S, ball(0.1, 8, 6), 0xc8352b, n), y = height(x, z), P = Array.from({ length: n }, (_, k) => { const a = k * 2.4, r = 0.7 + 1.1 * ((k * 0.618) % 1), d = G.includes(i); return { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, y: d ? y + 0.12 : y + 2.15 + 0.5 * ((k * 0.37) % 1), v: 0, wait: 0.12 + 0.05 * k, down: d }; }); P.forEach((p, k) => put(M, k, p.x, p.y, p.z)); return { x, z, y, M, P };
  });
  const fall = function* (t) { for (let u = 0; u < 3 && t.P.some(p => !p.down);) { const dt = Math.min(0.05, yield); u += dt; t.P.forEach((p, k) => { if (p.down || u < p.wait) return; p.v -= 9.8 * dt; p.y += p.v * dt; if (p.y < t.y + 0.12) { p.y = t.y + 0.12; if (p.v < -2.2) { p.v *= -0.32; sound.tock?.(0.12); } else p.down = true; } put(t.M, k, p.x, p.y, p.z); }); } };
  yield* meet(q, W, wilf);
  if (!s.done) {
    while (G.length < trees.length) {
      yield; const i = q.spots.map((p, j) => [far(...p), j]).filter(([, j]) => !G.includes(j)).sort((a, b) => a[0] - b[0])[0]?.[1], t = trees[i], b = D.b; aim(q, W.goal(G.length, trees.length), { x: t.x, z: t.z });
      const dx = t.x - b.x, dz = t.z - b.z, d = Math.hypot(dx, dz), v = Math.hypot(b.vx, b.vz), into = d ? (b.vx * dx + b.vz * dz) / d : 0; if (!onBike(D) || d > 1.05 || into < 0.8) continue;
      G.push(i); keep(); b.vx = -dx / d * Math.min(2.2, into * 0.4); b.vz = -dz / d * Math.min(2.2, into * 0.4); sound.tock?.(0.9); sound.tone({ noise: true, freq: 380, len: 0.2, vol: 0.09 }); input.rumble?.(0.7, 0.3, 110); S.par(fall(t)); S.say(v > 6.5 ? W.hard : W.hit[G.length - 1], 2.4);
    }
    yield* S.wait(1.6); aim(q, W.back, there(wilf)); yield* D.taken(spot(wilf), W.take, 4); yield* chat(wilf, W.done); yield* finish(q, W);
  }
  yield* linger(wilf, W);
}

// ---- East: a log by a pond. The first to move has lost. ----
export function* sit(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, who, linger, spot } = H, [x, z, f] = q.at, u = Math.cos(f), w = -Math.sin(f), fx = Math.sin(f), fz = Math.cos(f), nobu = who('Nobu', q.at, { sit: 1, seat: 0.46 }); H.stand(solid([[C(0.24, 0.26, 3, 12).rotateZ(PI / 2), 0x6f5239, 0, 0.24, 0], [C(0.2, 0.2, 3.02, 12).rotateZ(PI / 2), 0xcaa572, 0, 0.24, 0]]), x + u * 0.55, z + w * 0.55, f);
  const pond = V(x + fx * 14, height(x, z) + 0.4, z + fz * 14); nobu.see(pond); yield* meet(q, { ...W, ask: W.ask }, nobu); nobu.see(pond); D.host.mow(x + u * 0.55 + fx, z + w * 0.55 + fz, 3.6); let go = 0;
  while (!s.done) {
    if (go++) { aim(q, W.name, { x, z }); yield* D.taken(spot(nobu), W.take, 3.4); }
    yield* D.aside(function* () {
      const me = you(D, x + u * 1.15, z + w * 1.15, f, { sit: 1, seat: 0.46 }), head = V(x + u * 1.15, height(x, z) + 1.42, z + w * 1.15), eye = V(x + fx * 3 + u * 0.9, height(x, z) + 1.25, z + fz * 3 + w * 0.9), to = V(x + u * 0.55, height(x, z) + 1, z + w * 0.55); S.wide(true); S.look(eye, to, 50);
      const fly = S.add(solid([[C(0.012, 0.008, 0.2, 6).rotateX(PI / 2), 0x2f8fa8, 0, 0, 0], [ball(0.02), 0x1f5f70, 0, 0, 0.1], ...[-1, 1].flatMap(k => [[ball(0.09, 8, 4).scale(1, 0.05, 0.22), 0xdff0f4, k * 0.09, 0.01, 0.05], [ball(0.08, 8, 4).scale(1, 0.05, 0.22), 0xdff0f4, k * 0.08, 0.01, 0]])])); fly.visible = false;
      const croak = () => { for (const at of [0, 0.22]) sound.tone({ type: 'square', freq: 150, to: 110, len: 0.14, vol: 0.04, at }); }, toad = S.add(solid([[ball(0.075).scale(1, 0.75, 1.2), 0x5d8a3c, 0, 0.06, 0], ...[-1, 1].flatMap(k => [[ball(0.024), 0x5d8a3c, k * 0.04, 0.125, 0.05], [ball(0.012), 0x17140f, k * 0.045, 0.13, 0.07], [ball(0.035).scale(0.7, 0.6, 1.5), 0x4d7a30, k * 0.075, 0.03, -0.03]])])), jump = k => { const a = k * 3, n = Math.floor(a), X = x + fx * 0.75 - u * 1.1 + u * 0.95 * a, Z = z + fz * 0.75 - w * 1.1 + w * 0.95 * a; toad.position.set(X, height(X, Z) + 0.32 * Math.sin((a - n) * PI), Z); toad.rotation.y = f + PI / 2; }; jump(0);
      yield* S.fade(0, 0.5); yield* S.wait(0.6); S.say(W.go, 2.6); while (input.held) yield; input.done?.(); yield* S.wait(0.5);
      let t = 0, moved = false, frog = 0; const T = 17;
      while (t < T) {
        t += yield; if (input.press || input.held || input.alt || Math.hypot(input.stick.x, input.stick.y) > 0.35) { moved = true; break; } const k = clamp(t / T); S.look(eye.clone().lerp(to, 0.15 * k), to, 50 - 5 * k);
        // Somebody goes by along the front, one hop at a time; and somebody small comes and sits on your head.
        if (t > 3 && !frog) { frog = t; croak(); } if (frog) { const a = Math.min(3, (t - frog) / 1.1), n = Math.floor(a), hop = Math.min(1, (a - n) / 0.4); if (frog && n < 3) jump((n + hop) / 3); else jump(1); }
        if (t > 7) { fly.visible = true; const a = clamp((t - 7) / 3), off = t > 15 ? (t - 15) * 1.6 : 0, e = 1 - a * a * (3 - 2 * a); fly.position.set(head.x + u * (2.4 * e + off) + 0.25 * e * Math.sin(t * 5), head.y + 0.1 + 0.8 * e + 0.4 * off + 0.12 * e * Math.sin(t * 7), head.z + w * (2.4 * e + off)); fly.rotation.set(0, f + 0.6 + 2 * e, 0.12 * Math.sin(t * 60) * (e > 0.02 || off ? 1 : 0)); }
      }
      input.done?.(); if (moved) { yield* chat(nobu, [W.moved[(go - 1) % W.moved.length]]); } else { H.chime(523, 2.4, 0.05); Object.assign(nobu.want, { hands: [null, [0.05, 1.12, 0.2]] }); yield* chat(nobu, W.itch); nobu.want.hands = null; yield* chat(nobu, W.done); s.sat = 1; }
      yield* S.fade(1, 0.4); me.leave(); S.drop(fly); S.drop(toad); S.wide(false); D.place(x - fx * 2.6 + u * 1.2, z - fz * 2.6 + w * 1.2, f);
    });
    nobu.see(pond); if (s.sat) yield* finish(q, W);
  }
  yield* linger(nobu, W);
}

// ---- South: seven stones, one on top of the other. ----
const STONES = [[0.62, 0.3, 0xa85a3a], [0.55, 0.26, 0xb8704a], [0.5, 0.27, 0x8f4a34], [0.44, 0.24, 0xc58a62], [0.38, 0.22, 0xa2553a], [0.33, 0.2, 0xd0a07a], [0.26, 0.2, 0xefe2cc]];
export function* stones(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, who, linger, spot } = H, sv = who('Sverre', q.at), [cx, cz, f] = q.end, y0 = height(cx, cz), u = Math.cos(f), w = -Math.sin(f), tops = [0]; STONES.forEach(([, h], i) => tops.push(tops[i] + h)); const all = STONES.map(([r, h, c], i) => { const o = S.add(solid([[new THREE.IcosahedronGeometry(1, 1).scale(r, h * 0.54, r * 0.85), c, 0, h / 2, 0, 0, i * 1.3, 0]])); o.castShadow = true; return o; }), offs = [0, 0.05, -0.04, 0, 0, 0, 0], set = (i, d, y = tops[i]) => { all[i].position.set(cx + u * d, y0 + y, cz + w * d); all[i].rotation.set(0, 0, 0); all[i].visible = true; }, rest = () => all.forEach((o, i) => { if (i < 3 || s.done) set(i, s.done && i > 2 ? s.offs?.[i] ?? 0 : offs[i]); else o.visible = false; }); rest(); sv.see(V(cx, y0 + 1, cz));
  yield* meet(q, W, sv); let go = 0;
  while (!s.done) {
    if (go++) { aim(q, W.name, there(sv)); yield* D.taken(spot(sv), W.take, 4); }
    yield* D.aside(function* () {
      const fx = Math.sin(f), fz = Math.cos(f), eye = V(cx + fx * 3.1, y0 + 1.5, cz + fz * 3.1), to = V(cx, y0 + 1.05, cz); S.wide(true); S.look(eye, to, 50); sv.want.face = Math.atan2(cx - sv.want.x, cz - sv.want.z); yield* S.fade(0, 0.5); yield* S.wait(0.4); let t = 0, miss = 0;
      for (let i = 3; i < all.length;) {
        // It hangs over the pile and swings, a little quicker each time; below it is where the last one lies.
        const o = all[i], swing = 0.62, fast = 1.7 + 0.22 * (i - 3); o.visible = true; let d = 0; S.hint(S.btn('go', W.drop)); while (input.held) { t += yield; d = swing * Math.sin(t * fast); set(i, d, tops[i] + 0.5); } while (!input.press) { t += yield; d = swing * Math.sin(t * fast); set(i, d, tops[i] + 0.5); o.rotation.z = -0.12 * Math.cos(t * fast); S.look(eye, to, 50); } S.hint();
        for (let v = 0, y = tops[i] + 0.5; y > tops[i];) { const dt = Math.min(0.04, yield); v += 9.8 * dt; y = Math.max(tops[i], y - v * dt); set(i, d, y); }
        const off = d - offs[i - 1]; if (Math.abs(off) < STONES[i][0] * 0.62) { sound.tock?.(0.8); input.rumble?.(0.3, 0.2, 60); offs[i] = d; H.chime(392 + 70 * (i - 3), 0.8, 0.05); S.say(W.on[i - 3], 1.4); const lean = 0.05 * Math.sign(off) * Math.abs(off) / STONES[i][0]; yield* H.tween(0.7, k => all.slice(3, i + 1).forEach(p => { p.rotation.z = -lean * Math.sin(k * 14) * (1 - k); })); i++; continue; }
        // Off the side it goes, and rolls away; the rest stay as they are.
        const side = Math.sign(off) || 1; let vx = side * 0.9, vy = 0.4, x = d, y = tops[i], T = 0; sound.tock?.(0.5); while (T < 1.1) { const dt = Math.min(0.04, yield); T += dt; vy -= 9.8 * dt; x += vx * dt; y += vy * dt; if (y < 0) { if (vy < -1) sound.clank?.(); y = 0; vy = Math.abs(vy) * 0.25; vx *= 0.7; } o.position.set(cx + u * x, y0 + y, cz + w * x); o.rotation.z -= side * 5 * dt; } yield* chat(sv, [W.off[miss++ % W.off.length]]);
      }
      s.up = 1; s.offs = offs; const low = V(cx + fx * 2.3 + u * 0.9, y0 + 0.5, cz + fz * 2.3 + w * 0.9); S.par(S.shot([eye, to, 50], [low, V(cx, y0 + 1.1, cz), 54], 4)); yield* S.wait(1.6); yield* chat(sv, W.done); yield* S.fade(1, 0.4); S.wide(false); D.place(cx + fx * 3.4, cz + fz * 3.4, f + PI);
    });
    if (s.up) yield* finish(q, W);
  }
  yield* linger(sv, W);
}

// ---- North: down off the Alm for the winter, in their best hats. They follow you. ----
const HERD = [[['brown', 0x8a5a3a, 0xf0e6d4, 'bell'], 1.02], [['cream', 0xd9c3a0, 0xf6efe0, 'bell'], 0.84], [['grey', 0x8f8a84, 0xe8e2d8, 'bell'], 1.1]];
const hat = i => { const c = [[0xd9543a, 0xf3ead6, 0xe3b23c], [0xe08ab0, 0xf3ead6, 0x6f8fd0], [0xe3b23c, 0xd9543a, 0xf3ead6]][i]; return solid([[new THREE.TorusGeometry(0.2, 0.05, 6, 16).rotateX(PI / 2), 0x5d8a3c, 0, 0.2, 0.62], ...Array.from({ length: 9 }, (_, k) => { const a = k / 9 * PI * 2; return [ball(0.075, 7, 5), c[k % 3], 0.2 * Math.sin(a), 0.25, 0.62 + 0.2 * Math.cos(a)]; }), [ball(0.1, 8, 6), c[0], 0, 0.36, 0.62]]); };
export function* cows(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, stand, who, linger } = H, burgi = who('Burgi', q.at), [ex, ez, ef] = q.end, G = HERD.map(([c, k], i) => { const o = cow(c, k, i + 3); o.hat = hat(i); o.head.add(o.hat); S.add(o.g); return o; }); let t = 0, ring = 0;
  const [bx, bz] = q.pen, home = i => [ex + [-2.6, 0.4, 2.8][i], ez + [0.8, -2.2, 1.6][i], ef + i * 1.9]; let at = G.map((_, i) => s.done ? home(i) : [bx + i * 2.3, bz + (i % 2) * 1.6, 0.6 + i]);
  D.host.mow(bx + 2, bz, 5); D.host.mow(ex, ez, 6.5); { const n = 13; for (let i = 0; i < n; i++) { const a = ef + PI * 0.3 + (2 * PI - PI * 0.6) * i / (n - 1), x = ex + Math.sin(a) * 6, z = ez + Math.cos(a) * 6; stand(solid([[B(0.12, 1.15, 0.12), WOOD, 0, 0.55, 0], ...(i < n - 1 ? [0.45, 0.9].map(y => [B(2.35, 0.09, 0.05), 0xb98a52, 1.15 * Math.cos(a + 0.2), y, -1.15 * Math.sin(a + 0.2), 0, a + 0.2, 0]) : [])]), x, z); } stand(solid([[ball(0.9, 10, 6).scale(1, 0.8, 1), 0xd9b65a, 0, 0.35, 0]]), ex - Math.sin(ef) * 3.6, ez - Math.cos(ef) * 3.6); }
  const lay = (i, v) => { const [x, z, h] = at[i], o = G[i], e = 0.7, tilt = Math.atan2(height(x + Math.sin(h) * e, z + Math.cos(h) * e) - height(x - Math.sin(h) * e, z - Math.cos(h) * e), 2 * e); o.g.position.set(x, height(x, z) + 0.05 * Math.min(1, v) * Math.abs(Math.sin(t * 7 + i)), z); o.g.rotation.set(-tilt, h, 0.04 * Math.min(1, v) * Math.sin(t * 7 + i * 2), 'YXZ'); o.head.rotation.x = v > 0.3 ? o.up + 0.09 * Math.sin(t * 7 + i) : lerpTo(o.head.rotation.x, i === 1 ? o.up + 0.3 : o.down * (0.5 + 0.5 * Math.sin(t * 0.3 + i * 2) > 0.45 ? 1 : 0), 0.03); }, lerpTo = (a, b, k) => a + (b - a) * k;
  const bell = v => { const near = Math.min(...at.map(p => far(p[0], p[1]))); if (near < 60) sound.tone({ type: 'triangle', freq: [540, 720, 430][Math.floor(Math.random() * 3)], len: 0.5, vol: v * (1 - near / 70) }); }, moo = i => { const d = far(at[i][0], at[i][1]); if (d < 70) sound.tone({ type: 'sawtooth', freq: [125, 160, 105][i], to: [92, 120, 80][i], len: 1.1, vol: 0.045 * (1 - d / 80) }); };
  G.forEach((_, i) => lay(i, 0)); const idle = function* (until) { while (!until()) { const dt = yield; t += dt; G.forEach((_, i) => lay(i, 0)); if (Math.random() < dt * 0.35) bell(0.025); if (Math.random() < dt * 0.04) moo(Math.floor(Math.random() * 3)); } };
  if (!s.done) {
    S.par(idle(() => s.told)); yield* meet(q, W, burgi); yield* chat(burgi, W.names); moo(2); let say = 0; const speed = G.map(() => 0);
    // Each walks where you went, one behind the other. They keep up with an easy roll down the road; leave them behind and they amble, and say so, but they always come.
    const m0 = D.me(), pts = [[bx, bz], [m0.x, m0.z]], len = [0, Math.hypot(m0.x - bx, m0.z - bz)], goalAt = G.map(() => 0);
    while (far(ex, ez) > 40 || Math.hypot(at[0][0] - ex, at[0][1] - ez) > 14) {
      const dt = Math.min(0.05, yield); t += dt; say -= dt; const m = D.me(), l = pts[pts.length - 1]; if (Math.hypot(m.x - l[0], m.z - l[1]) > 0.8) { pts.push([m.x, m.z]); len.push(len[len.length - 1] + Math.hypot(m.x - l[0], m.z - l[1])); }
      const gone = far(at[0][0], at[0][1]) > 34, end = len[len.length - 1]; let walking = 0;
      G.forEach((_, i) => { const want = clamp((end - 3.4 - i * 3 - goalAt[i]) * 1.5, 0, gone ? 4 : 8.5); speed[i] += clamp(want - speed[i], -8 * dt, 6 * dt); goalAt[i] += speed[i] * dt; walking = Math.max(walking, speed[i]); let k = 0; while (k < len.length - 2 && len[k + 1] < goalAt[i]) k++; const a = pts[k], b = pts[Math.min(k + 1, pts.length - 1)], f = len[k + 1] > len[k] ? clamp((goalAt[i] - len[k]) / (len[k + 1] - len[k])) : 0, X = a[0] + (b[0] - a[0]) * f, Z = a[1] + (b[1] - a[1]) * f, p = at[i], dx = X - p[0], dz = Z - p[1], d = Math.hypot(dx, dz), step = Math.min(d, Math.max(speed[i], goalAt[i] > 0 ? 1.5 : 0) * 1.25 * dt); if (d > 0.12) { p[2] += D.wrap(Math.atan2(dx, dz) - p[2]) * Math.min(1, dt * 5); p[0] += dx / d * step; p[1] += dz / d * step; } lay(i, d > 0.12 ? speed[i] : 0); });
      aim(q, W.goal, { x: ex, z: ez }); if ((ring -= dt * (0.4 + walking)) < 0) { ring = 1.1 + Math.random(); bell(0.035); } if (gone && say <= 0) { say = 10; moo(2); S.say(W.wait, 3); }
    }
    const from = at.map(p => p.slice()); yield* H.tween(2.6, k => { t += 1 / 60; G.forEach((_, i) => { const [x, z, h] = home(i), p = from[i]; at[i] = [p[0] + (x - p[0]) * k, p[1] + (z - p[1]) * k, k < 0.8 ? Math.atan2(x - p[0], z - p[1]) : h]; lay(i, k < 0.95 ? 2 : 0); }); }); G[2].hat.visible = false; S.par(idle(() => false)); H.chime(587); yield* chat(null, W.done); yield* finish(q, W);
  } else { G[2].hat.visible = false; S.par(idle(() => false)); }
  yield* linger(burgi, W);
}

// ---- West: a flat stone, a flat sea. ----
export function* skips(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, who, linger, spot } = H, moira = who('Moira', q.at), [x, z, f] = q.end, fx = Math.sin(f), fz = Math.cos(f), u = Math.cos(f), w = -Math.sin(f); let shore = 2; while (shore < 30 && world.surfaceAt(x + fx * shore, z + fz * shore) !== 'water') shore += 0.5; const sea = level(x + fx * (shore + 6), z + fz * (shore + 6));
  yield* meet(q, W, moira); let go = 0;
  while (!s.done) {
    if (go++) { aim(q, W.name, there(moira)); yield* D.taken(spot(moira), W.take, 4); }
    yield* D.aside(function* () {
      const me = you(D, x, z, f), g = height(x, z), eye = V(x - fx * 3.2 + u * 1.5, g + 1.9, z - fz * 3.2 + w * 1.5), to = V(x + fx * 16, sea + 0.4, z + fz * 16), st = S.add(solid([[ball(0.1, 10, 6).scale(1.2, 0.3, 1), 0x6f7a80, 0, 0, 0]])), rings = Array.from({ length: 9 }, () => { const r = S.add(new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))); r.t = 9; return r; }); S.par((function* () { while (rings[0].parent) { const dt = yield; for (const r of rings) { r.t += dt; r.scale.setScalar(0.3 + r.t * 1.3); r.material.opacity = Math.max(0, 0.75 - r.t * 0.32); } } })());
      st.scale.setScalar(1.35); S.wide(true); S.look(eye, to, 54); yield* S.fade(0, 0.5); let best = 0, tries = 0;
      while (best < 5) {
        const hand = V(x + u * 0.42 + fx * 0.1, g + 0.85, z + w * 0.42 + fz * 0.1); st.position.copy(hand); st.visible = true; S.hint(S.btn('go', W.go)); let p = 0, t = 0; const hold = () => { me.want.hands = [null, [0.3, 0.95, 0.15]]; me.hand?.(1, st.position); }; while (input.held) { yield; hold(); } while (!input.held) { yield; hold(); } while (input.held) { t += yield; p = 1 - Math.abs(1 - (t * 0.85) % 2); S.fill(p); me.want.lean = 0.25 * p; me.want.hands = [null, [0.5, 0.95 + 0.1 * p, 0.1 - 0.45 * p]]; me.hand?.(1, st.position); } S.hint(); S.fill?.(0); me.want.lean = 0.1; me.want.hands = [null, [0.1, 1.05, 0.55]]; sound.whoosh?.();
        const n = p > 0.9 ? 7 : p > 0.8 ? 6 : p > 0.68 ? 5 : Math.floor(p * 5.4), from = V(st.position.x, st.position.y, st.position.z); let a = 0, hop = shore + 5 + 5 * p, h = 0.7, dist = 0; const y1 = from.y;
        for (let i = 0; i <= n; i++) { const d0 = dist, T = hop / 15; for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / T); a += 0.5; dist = d0 + hop * k; const y = i ? sea + 4 * h * k * (1 - k) : y1 + (sea - y1) * k * k; st.position.set(from.x + fx * dist, y + 0.03, from.z + fz * dist); st.rotation.set(0.1, a, 0); S.look(eye, to.clone().lerp(st.position, 0.35), 54 - 6 * clamp(dist / 60)); } const r = rings[i % 9]; r.position.set(st.position.x, sea + 0.03, st.position.z); r.t = 0; if (i < n) { sound.tone({ type: 'sine', freq: 520 + 70 * i, to: 760 + 80 * i, len: 0.09, vol: 0.06 }); H.tally(`<b style="font-size:1.8em">${i + 1}</b>`); } hop = Math.max(2.2, hop * 0.62); h *= 0.66; }
        st.visible = false; sound.dip?.(0, 4, 0.4); best = n; me.want.hands = null; yield* S.wait(0.7); H.tally(); if (n < 5) { S.say(n ? W.few(n) : W.none, 1.3); yield* S.wait(1.2); yield* chat(moira, [W.more[tries++ % W.more.length]]); }
      }
      s.best = best; H.chime(659); yield* chat(moira, W.done(best)); yield* S.fade(1, 0.4); me.leave(); S.drop(st); rings.forEach(r => S.drop(r)); S.wide(false); D.place(x - fx * 1.5, z - fz * 1.5, f + PI * 0.8);
    });
    if (s.best) yield* finish(q, W);
  }
  yield* linger(moira, W);
}

// ---- East: nine hundred and ninety-nine paper cranes, on strings, and a square of red paper. ----
const tri = (...p) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); return g; };
// Four folds, and what the paper is after each; the last is him.
const FOLDS = [[[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, -1], [1, 0, 1], [-1, 0, 1]], [[-1, 0.02, -1], [1, 0.02, 1], [-1, 0.02, 1]], [[-1, 0.03, 0], [0, 0.03, 1], [-1, 0.03, 1]], [[0, 0, -0.9], [0.9, 0.35, 0], [0, 0.25, 0.3], [0, 0, -0.9], [0, 0.25, 0.3], [-0.9, 0.35, 0], [0, 0, 0.9], [0.2, 0.2, 0], [-0.2, 0.2, 0]]];
const BIRD = [[0, 0.1, 0.35], [0.12, 0.35, 0], [-0.12, 0.35, 0], [0, 0.1, -0.35], [0.12, 0.35, 0], [-0.12, 0.35, 0], [0, 0.1, 0.35], [0, 0.1, -0.35], [0.12, 0.35, 0], [0, 0.1, 0.35], [0, 0.1, -0.35], [-0.12, 0.35, 0], [0.06, 0.32, 0.26], [0.06, 0.32, -0.26], [1.0, 0.72, 0], [-0.06, 0.32, 0.26], [-0.06, 0.32, -0.26], [-1.0, 0.72, 0], [0, 0.12, 0.2], [0, 0.26, 0.3], [0, 0.9, 0.78], [0, 0.9, 0.78], [0, 0.78, 0.7], [0, 0.72, 1.06], [0, 0.12, -0.2], [0, 0.26, -0.3], [0, 0.95, -0.95]];
export function* cranes(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, stand, who, linger, spot } = H, kiyo = who('Kiyo', q.at), [x, z, f] = q.end, y = height(x, z), u = Math.cos(f), w = -Math.sin(f), fx = Math.sin(f), fz = Math.cos(f), PAPER = [0xd9543a, 0xe3b23c, 0x4d8fb0, 0xf0b6c4, 0xf3ead6, 0x6fa06a, 0x8a6fb0], N = 420, M = many(S, tri(...BIRD).scale(0.12, 0.12, 0.12), 0xffffff, N), col = new THREE.Color();
  // A frame behind the table, and the strings of them hanging off it, stirring.
  stand(solid([[B(0.1, 2.7, 0.1), 0x9a3b2c, -2.2, 1.35, -1.3], [B(0.1, 2.7, 0.1), 0x9a3b2c, 2.2, 1.35, -1.3], [B(5, 0.13, 0.13), 0x9a3b2c, 0, 2.66, -1.3], [B(1.5, 0.07, 0.8), 0xb98a52, 0, 0.72, 0], ...[-0.65, 0.65].flatMap(a => [-0.3, 0.3].map(b => [B(0.07, 0.7, 0.07), WOOD, a, 0.35, b])), ...Array.from({ length: 21 }, (_, i) => [B(0.008, 1.95, 0.008), 0xf0ece0, -2 + i * 0.2, 1.65, -1.3])]), x, z, f); for (let i = 0; i < N; i++) M.setColorAt(i, col.setHex(PAPER[(i % 21) % 7]));
  let t = 0; const hang = () => { for (let i = 0; i < N; i++) { const a = -2 + (i % 21) * 0.2, k = Math.floor(i / 21), sway = 0.05 * Math.sin(t * 0.9 + a * 1.7) * k / 20, h = 2.55 - k * 0.095, b = -1.3 + sway; put(M, i, x + u * (a + sway) + fx * b, y + h, z + w * (a + sway) + fz * b, 0, f + i * 1.9 + 0.5 * Math.sin(t * 0.5 + i), 0); } }; hang(); S.par((function* () { let n = 0; for (;;) { t += yield; if (++n % 2 === 0 && H.far(x, z) < 45) hang(); } })());
  const red = S.add(new THREE.Mesh(tri(...BIRD), new THREE.MeshLambertMaterial({ color: 0xc8352b, side: THREE.DoubleSide }))); red.scale.setScalar(0.2); const last = V(x + fx * -1.3, y + 2.95, z + fz * -1.3); red.position.copy(last); red.rotation.y = f + 0.5; red.visible = !!s.done; kiyo.see(V(x, y + 0.8, z)); D.host.mow(x, z, 4);
  yield* meet(q, W, kiyo); let go = 0;
  while (!s.done) {
    if (go++) { aim(q, W.name, there(kiyo)); yield* D.taken(spot(kiyo), W.take, 4); }
    yield* D.aside(function* () {
      const top = V(x, y + 0.77, z), eye = V(x + fx * 0.95, y + 1.62, z + fz * 0.95), sheet = S.add(new THREE.Mesh(tri(...FOLDS[0]), new THREE.MeshLambertMaterial({ color: 0xc8352b, side: THREE.DoubleSide }))); sheet.position.copy(top); sheet.scale.setScalar(0.22); sheet.rotation.y = f; S.wide(true); S.look(eye, top, 48); yield* S.fade(0, 0.5); yield* S.wait(0.3);
      for (let i = 0; i < 4; i++) { yield* S.press(W.fold[i]); sound.page(); input.rumble?.(0.1, 0.2, 60); const next = tri(...(FOLDS[i + 1] ?? BIRD)); yield* H.tween(0.16, k => { sheet.scale.set(0.22, 0.22, 0.22 * (1 - 0.9 * k)); }); sheet.geometry.dispose(); sheet.geometry = next; yield* H.tween(0.22, k => { sheet.scale.set(0.22, 0.22, 0.022 + 0.198 * k); }); H.chime(523 + 90 * i, 0.5, 0.04); yield* S.wait(0.15); }
      // Up he goes, on to the last string of all.
      yield* S.wait(0.6); const far = V(x + fx * 3.6 + u * 0.5, y + 1.7, z + fz * 3.6 + w * 0.5), mid = V(x - fx * 1.3, y + 1.85, z - fz * 1.3); S.par(S.shot([eye, top, 48], [far, mid, 52], 2.2)); yield* H.tween(1.9, k => { sheet.position.lerpVectors(top, last, k); sheet.position.y += 0.5 * Math.sin(k * PI); sheet.rotation.y = f + k * 6.8; }); sheet.visible = false; red.visible = true; H.chime(1047, 2, 0.05); S.say(W.up, 2); yield* S.wait(2); yield* chat(kiyo, W.done); s.hung = 1; yield* S.fade(1, 0.4); S.drop(sheet); S.wide(false); D.place(x + fx * 2.6, z + fz * 2.6, f + PI);
    });
    if (s.hung) yield* finish(q, W);
  }
  yield* linger(kiyo, W);
}

// ---- East: a red maple, on the day it starts. ----
export function* leaf(D, q, W, H) {
  const { S, V, sound } = D, { s, aim, finish, meet, chat, stand, who, linger, spot, far } = H, aki = who('Aki', q.at), [x, z] = q.end, y = height(x, z), RED = [0xc8352b, 0xd9543a, 0xb8281f, 0xe07a34];
  stand(solid([[C(0.24, 0.42, 4.2, 10), 0x5a4436, 0, 2.1, 0], ...[0, 1, 2, 3].map(i => [C(0.09, 0.16, 2.8, 7), 0x5a4436, 0.8 * Math.sin(i * 1.6), 4.6, 0.8 * Math.cos(i * 1.6), 0.6 * Math.cos(i * 1.6), 0, -0.6 * Math.sin(i * 1.6)]), ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = i ? 1.4 + 1.5 * ((i * 0.618) % 1) : 0; return [new THREE.IcosahedronGeometry(1.5 + 0.4 * ((i * 0.37) % 1), 1).scale(1, 0.72, 1), RED[i % 4], r * Math.sin(a), 6.3 + 1.7 * ((i * 0.53) % 1) - 0.25 * r, r * Math.cos(a)]; })]), x, z).castShadow = true;
  const one = S.add(new THREE.Mesh(tri([0, 0, 1], [0.35, 0.08, 0.1], [0, 0, 0], [0, 0, 1], [0, 0, 0], [-0.35, 0.08, 0.1], [0.95, 0.1, 0.35], [0.3, 0, -0.1], [0, 0, 0.15], [-0.95, 0.1, 0.35], [0, 0, 0.15], [-0.3, 0, -0.1], [0.7, 0.05, -0.55], [0, 0, -0.2], [0.25, 0, 0.1], [-0.7, 0.05, -0.55], [-0.25, 0, 0.1], [0, 0, -0.2], [0.04, 0, -0.1], [-0.04, 0, -0.1], [0, 0, -0.9]), new THREE.MeshLambertMaterial({ color: 0xe0402c, emissive: 0x4a0f08, side: THREE.DoubleSide }))), ring = S.add(new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 30).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.7, depthWrite: false }))); one.scale.setScalar(0.42); one.visible = ring.visible = false; aki.see(V(x, y + 7, z)); D.host.mow(x, z, 7.5);
  yield* meet(q, W, aki); aki.see(V(x, y + 7, z)); let n = 0, k = 0, miss = 0;
  while (!s.done && n < 3) {
    aim(q, W.goal(n), { x, z }); while (far(x, z) > 16) yield; yield* S.wait(1.2);
    // From the tree, and out and down, one way and then the other. The ring is where it is over the grass.
    const a = 0.9 + k++ * 2.1, sx = x + 2.4 * Math.sin(a), sz = z + 2.4 * Math.cos(a), out = 5.2, T = 8.5; let hit = false; one.visible = ring.visible = true; sound.tone({ noise: true, freq: 2600, len: 0.3, vol: 0.02 });
    for (let t = 0; t < T && !hit;) { t += yield; const d = 2.4 * t / T * (out / 2.4), side = 2.3 * Math.sin(t * 1.15) * Math.min(1, t / 2), X = sx + Math.sin(a) * d + Math.cos(a) * side, Z = sz + Math.cos(a) * d - Math.sin(a) * side, g = height(X, Z), h = g + 0.15 + (6 - 0.2) * (1 - t / T) + 0.25 * Math.abs(Math.sin(t * 1.15)); one.position.set(X, h, Z); one.rotation.set(0.5 * Math.sin(t * 2.3), t * 0.9, 0.7 * Math.cos(t * 1.15)); ring.position.set(X, g + 0.06, Z); ring.scale.setScalar(1.35); if (h < g + 2.3 && far(X, Z) < 1.6) hit = true; }
    ring.visible = false; if (hit) { one.visible = false; n++; sound.pickup?.(); H.chime(587 + 110 * n, 1, 0.06); S.say(W.got[n - 1], 1.8); } else { S.say(W.miss[miss++ % W.miss.length], 1.8); yield* S.wait(1.2); one.visible = false; }
  }
  if (!s.done) { yield* S.wait(1); aim(q, W.name, there(aki)); yield* D.taken(spot(aki), W.take, 5); yield* chat(aki, W.done); yield* finish(q, W); }
  yield* linger(aki, W);
}
