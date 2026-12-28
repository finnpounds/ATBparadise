// High Flange's nine things to do in Story mode (docs/story-mode.md, "Any three of nine"), but for the one that is Wrenchberg's cans over again (snowjobs.js, with discs). sides.js runs them and hands each what it has itself (H);
// every word is in words.js. All of them are done by riding.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { paper } from '../owners/things.js';
import { trainMesh } from '../trains.js';
import { VIA, alongVia } from '../viaduct.js';
import * as world from '../world.js';
import { noted } from '../second/save.js';

const PI = Math.PI, { height } = world, WOOD = 0x8a6640, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HUES = [0xc8402f, 0xe3b23c, 0x2f6f8f, 0x5d8f5a];
const onBike = D => D.me() === D.b, speed = D => Math.hypot(D.b.vx, D.b.vz);

// ---- Posters for the fair, each over last year's. The last of last year's has two yellow jackets in it. ----
export function* posters(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot } = H, ines = who('Ines', q.at), G = s.got ??= [];
  const sheet = (year, two) => { const p = paper(0.62, 0.86, { px: 420, bg: year === 'NEW' ? '#f6e3a8' : '#e2d6bc', ink: '#8c3b2e', font: 'Georgia,serif', basic: false }); p.draw([[W.poster[0], 60, 110, 74, { weight: 700 }], [W.poster[1], 60, 190, 74, { weight: 700 }], [W.poster[year === 'NEW' ? 2 : 3], 60, 540, 44, {}]], x => { const man = (X, c) => { x.fillStyle = c; x.fillRect(X, 330, 46, 90); x.fillStyle = '#7a4a2c'; x.beginPath(); x.arc(X + 23, 306, 20, 0, 7); x.fill(); x.fillStyle = '#d8b04a'; x.fillRect(X - 10, 284, 66, 9); }; x.fillStyle = '#e3b23c'; x.beginPath(); x.arc(210, 300, 66, 0, 7); x.fill(); x.fillStyle = '#c9a56a'; x.fillRect(196, 360, 28, 90); if (year !== 'NEW') { man(76, '#e8b820'); if (two) man(300, '#e8b820'); } }); return p; };
  const made = q.spots.map(([x, z, a], i) => { const g = new THREE.Group(), old = sheet('OLD', i === q.spots.length - 1), fresh = sheet('NEW'); g.add(solid([[B(0.1, 2.1, 0.1), WOOD, -0.42, 1.05, 0], [B(0.1, 2.1, 0.1), WOOD, 0.42, 1.05, 0], [B(0.98, 1.1, 0.05), 0xb98a52, 0, 1.45, 0]]), old, fresh); old.position.set(0, 1.45, 0.032); fresh.position.set(0, 1.45, 0.04); fresh.visible = G.includes(i); g.fresh = fresh; return stand(g, x, z, a); });
  yield* meet(q, W, ines, noted('fair-ball') ? W.late : W.ask);
  if (!s.done) {
    q.spots.forEach(([x, z, a], i) => { if (G.includes(i)) return; const off = D.offer({ x: x + Math.sin(a), z: z + Math.cos(a) }, W.put, () => { off(); G.push(i); keep(); const f = made[i].fresh; f.visible = true; sound.page(); S.par(H.tween(0.35, k => { f.scale.y = 0.05 + 0.95 * k; f.position.y = 1.45 + 0.43 * (1 - k); })); if (i === q.spots.length - 1) S.say(W.two, 3.5); }, 4); });
    while (G.length < q.spots.length) { const n = q.spots.filter((p, i) => !G.includes(i)).sort((a, b) => far(...a) - far(...b))[0]; aim(q, q0(W.goal, G.length, q), { x: n[0], z: n[1] }); yield* S.wait(0.4); }
    aim(q, W.back, { x: ines.want.x, z: ines.want.z }); yield* D.taken(spot(ines), W.take, 4); yield* chat(ines, noted('fair-ball') ? W.came : W.done); yield* finish(q, W);
  }
  yield* linger(ines, W);
}
const q0 = (f, n, q) => f(n, q.spots.length);

// ---- Discs nobody ever found, in the woods by Chains. ----
export function* lost(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot } = H, junie = who('Junie', q.at), G = s.got ??= [];
  const made = q.spots.map(([x, z], i) => { const o = stand(solid([[C(0.15, 0.16, 0.03, 20), i === q.spots.length - 1 ? 0x2f6fd0 : HUES[i % 4], 0, 0, 0], [C(0.1, 0.1, 0.034, 16), 0xf0ece0, 0, 0, 0]]), x, z, i, 1.1); o.rotation.set(1.1, i, 0.3); o.visible = !G.includes(i); return o; });
  yield* meet(q, W, junie);
  if (!s.done) {
    let t = 0;
    while (G.length < q.spots.length) {
      t += yield; made.forEach((o, i) => { if (!o.visible) return; o.position.y = height(o.position.x, o.position.z) + 1.1 + 0.08 * Math.sin(t * 2.4 + i); if (far(o.position.x, o.position.z) < 1.9) { o.visible = false; G.push(i); keep(); sound.pickup(); H.chime(560 + 80 * G.length, 0.6); if (i === q.spots.length - 1) S.say(W.blue, 3.5); } });
      const n = q.spots.filter((p, i) => !G.includes(i)).sort((a, b) => far(...a) - far(...b))[0]; if (n) aim(q, q0(W.goal, G.length, q), { x: n[0], z: n[1] });
    }
    aim(q, W.back, { x: junie.want.x, z: junie.want.z }); yield* D.taken(spot(junie), W.take, 4); yield* chat(junie, W.done); yield* finish(q, W);
  }
  yield* linger(junie, W);
}

// ---- Cones in a row on the grass: round them, one side and then the other. ----
export function* cones(D, q, W, H) {
  const { S, sound, input } = D, { s, aim, finish, meet, chat, far, stand, who, linger, spot } = H, bo = who('Bo', q.at), n = q.n, [x0, z0] = q.first, row = Array.from({ length: n }, (_, i) => [x0 + q.step[0] * i, z0 + q.step[1] * i]), l = Math.hypot(...q.step), ux = q.step[0] / l, uz = q.step[1] / l;
  const made = row.map(([x, z], i) => { const g = new THREE.Group(), arrow = solid([[new THREE.ConeGeometry(0.16, 0.42, 4).rotateZ(-PI / 2), 0xffd23f, 0.3, 0, 0]]); g.add(solid([[new THREE.ConeGeometry(0.2, 0.62, 12), 0xe8702a, 0, 0.33, 0], [C(0.13, 0.16, 0.1, 12), 0xf6f1e6, 0, 0.3, 0], [B(0.46, 0.04, 0.46), 0x2b2f33, 0, 0.02, 0]]), arrow); arrow.position.y = 1.1; g.arrow = arrow; stand(g, x, z, Math.atan2(ux, uz)); arrow.rotation.y = i % 2 ? 0 : PI; arrow.visible = false; return g; });
  yield* meet(q, W, bo); const show = i => made.forEach((g, j) => { g.arrow.visible = j === i; });
  while (!s.done) {
    aim(q, W.name, { x: row[0][0] - ux * 7, z: row[0][1] - uz * 7 }); show(0); let i = 0, t = 0, hit = 0, was = null; for (const g of made) g.rotation.z = 0;
    while (i < n) {
      const dt = yield; if (!onBike(D)) { was = null; continue; } const me = D.b, [x, z] = row[i], a = (me.x - x) * ux + (me.z - z) * uz, c = (me.x - x) * uz - (me.z - z) * ux; if (i) { t += dt; H.tally(`<b style="font-size:1.5em">${i} of ${n}</b>`); }
      if (i && far(x, z) > 30) { hit = 2; break; }
      // Past it, on whichever side the arrow says (c: metres to its right as you ride along the row).
      if (was !== null && was < 0 && a >= 0 && Math.abs(c) < 7) { const want = i % 2 ? 1 : -1; if (Math.abs(c) < 0.35) { hit = 1; made[i].rotation.z = 1.3; break; } if (Math.sign(c) !== want) { hit = 2; break; } i++; show(i); sound.tone({ type: 'sine', freq: 440 * 2 ** (i / 7), len: 0.2, vol: 0.06 }); input.rumble?.(0.2, 0.2, 40); was = null; continue; }
      was = a;
    }
    H.tally(); show(-1); if (hit) { sound.tock(1); S.say(hit === 1 ? W.hit : W.miss, 2); yield* S.wait(1.6); } else { H.chime(784); aim(q, W.back, { x: bo.want.x, z: bo.want.z }); yield* D.taken(spot(bo), W.take, 5); yield* chat(bo, W.done(Math.round(t))); yield* finish(q, W); }
  }
  yield* linger(bo, W);
}

// ---- A pig that is out. It goes away from you, so you have to be on the other side of it. ----
export function* pig(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot } = H, walt = who('Walt', q.at), [px, pz, pa] = q.pen, R = 3.6, skin = 0xe9a0a0;
  { const g = new THREE.Group(), n = 11; for (let i = 0; i < n; i++) { const a = pa + PI * 0.27 + (2 * PI - PI * 0.54) * i / (n - 1), x = Math.sin(a) * R, z = Math.cos(a) * R; g.add(solid([[B(0.1, 0.95, 0.1), WOOD, x, 0.47, z]])); if (i < n - 1) { const b = pa + PI * 0.27 + (2 * PI - PI * 0.54) * (i + 1) / (n - 1), x2 = Math.sin(b) * R, z2 = Math.cos(b) * R, l = Math.hypot(x2 - x, z2 - z), r = Math.atan2(x2 - x, z2 - z); g.add(solid([0.4, 0.75].map(y => [B(0.05, 0.1, l), 0xb98a52, (x + x2) / 2, y, (z + z2) / 2, 0, r, 0]))); } } g.add(solid([[C(R, R, 0.03, 26), 0xc9ab6a, 0, 0.02, 0], [B(0.9, 0.24, 0.4), 0x6b4c36, -Math.sin(pa) * 2.2, 0.14, -Math.cos(pa) * 2.2]])); stand(g, px, pz); }
  const P = new THREE.Group(), legs = []; P.add(solid([[new THREE.SphereGeometry(0.36, 14, 10).scale(0.9, 0.86, 1.35), skin, 0, 0.5, 0], [new THREE.SphereGeometry(0.24, 12, 9), skin, 0, 0.62, 0.5], [C(0.1, 0.1, 0.1, 12).rotateX(PI / 2), 0xd98888, 0, 0.58, 0.73], ...[-1, 1].flatMap(k => [[new THREE.ConeGeometry(0.08, 0.16, 5), 0xd98888, k * 0.14, 0.84, 0.46, 0.4, 0, -k * 0.3], [new THREE.SphereGeometry(0.026, 6, 5), 0x1c1c1e, k * 0.12, 0.68, 0.69]]), [new THREE.TorusGeometry(0.06, 0.018, 5, 10), 0xd98888, 0, 0.62, -0.52], [C(0.27, 0.27, 0.07, 16).rotateX(PI / 2), 0x3f6fb0, 0, 0.58, 0.3]])); for (const x of [-0.17, 0.17]) for (const z of [-0.26, 0.26]) { const l = solid([[C(0.06, 0.05, 0.3, 8), 0xd98888, 0, -0.15, 0]]); l.position.set(x, 0.3, z); P.add(l); legs.push(l); }
  let [x, z] = s.done ? [px, pz] : q.loose, h = 0, v = 0, t = 0; stand(P, x, z);
  const bad = (X, Z) => world.blocked(X, Z, 0.4) || world.surfaceAt(X, Z) === 'water', pose = dt => { t += dt * (1 + v * 2.4); legs.forEach((l, i) => { l.rotation.x = Math.min(0.8, v * 0.3) * Math.sin(t * 5 + (i % 3 ? PI : 0)); }); P.position.set(x, height(x, z) + 0.04 * Math.min(1, v) * Math.abs(Math.sin(t * 5)), z); P.rotation.y = h; };
  const oink = (f = 1) => { sound.tone({ type: 'sawtooth', freq: 230 * f, to: 150 * f, len: 0.13, vol: 0.05 }); sound.tone({ type: 'sawtooth', freq: 260 * f, to: 170 * f, len: 0.16, vol: 0.05, at: 0.18 }); };
  // In its pen it goes round and round, pleased.
  const settled = function* () { let k = 0; for (;;) { const dt = yield; k += dt; v = 0.5 + 0.4 * Math.sin(k * 0.4); const a = k * 0.3, X = px + Math.sin(a) * 1.6, Z = pz + Math.cos(a) * 1.6; h = Math.atan2(X - x, Z - z); x += (X - x) * Math.min(1, dt * 2); z += (Z - z) * Math.min(1, dt * 2); pose(dt); } };
  if (!s.done) {
    let on = false; const roam = function* () {
      let next = 0, say = 0; while (!s.in) {
        const dt = Math.min(0.05, yield), me = D.me(), dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz) || 1, scared = d < 10.5; next -= dt; say -= dt; if (scared && say < 0 && on) { say = 2.4; oink(0.9 + Math.random() * 0.3); }
        // Away from you; and, close to its pen with you behind it, in by itself.
        const gx = px + Math.sin(pa) * 4.6, gz = pz + Math.cos(pa) * 4.6, dg = Math.hypot(gx - x, gz - z), dp = Math.hypot(px - x, pz - z); let to = h, want = 0;
        if (dp < R - 0.2) { s.in = 1; break; } if (scared) { const w = dg < 13 || dp < 5 ? 0.85 : 0.3, T = dp < 5.4 ? [px - x, pz - z, dp] : [gx - x, gz - z, dg]; to = Math.atan2(dx / d * (1 - w) + T[0] / T[2] * w, dz / d * (1 - w) + T[1] / T[2] * w); want = clamp(7.2 - d * 0.42, 2.8, 6.2); } else if (next < 0) { next = 2 + 3 * Math.random(); h += (Math.random() - 0.5) * 2; want = 0.5; }
        const off = Math.atan2(Math.sin(to - h), Math.cos(to - h)); h += clamp(off, -5 * dt, 5 * dt); v += clamp(want - v, -5 * dt, 7 * dt); let X = x + Math.sin(h) * v * dt, Z = z + Math.cos(h) * v * dt, k = 0; while (bad(X, Z) && k < 8) { h += 0.5; X = x + Math.sin(h) * v * dt; Z = z + Math.cos(h) * v * dt; k++; } if (k < 8 && Math.hypot(X - px, Z - pz) < 130) { x = X; z = Z; } else h += PI / 2; pose(dt);
      }
    }; if (s.in) { x = px; z = pz; } else S.par(roam());
    yield* meet(q, W, walt); on = true; if (!s.in) S.say(W.how, 4); while (!s.in) { aim(q, W.goal, { x, z }); yield* S.wait(0.3); }
    keep(); oink(1.3); H.chime(659); S.par(settled()); S.say(W.in, 2.5); aim(q, W.back, { x: walt.want.x, z: walt.want.z }); yield* D.taken(spot(walt), W.take, 4); yield* chat(walt, W.done); yield* finish(q, W);
  } else S.par(settled());
  yield* linger(walt, W);
}

// ---- A maypole. Everybody has a ribbon, and yours is tied to your bike: six times round it, and it is dressed. ----
export function* maypole(D, q, W, H) {
  const { S, V, sound } = D, { s, aim, finish, meet, chat, far, stand, who, linger } = H, [x, z] = q.pole, y = height(x, z), TALL = 5.2, LAPS = 6, dot = who('Dot', q.at), pole = new THREE.Group();
  pole.add(solid([[C(0.09, 0.13, TALL, 14), 0xf0ece0, 0, TALL / 2, 0], [new THREE.SphereGeometry(0.2, 12, 9), 0xe3b23c, 0, TALL + 0.12, 0], [new THREE.TorusGeometry(0.42, 0.06, 6, 20).rotateX(PI / 2), 0x5d8f5a, 0, TALL - 0.1, 0], ...Array.from({ length: 9 }, (_, i) => [new THREE.SphereGeometry(0.08, 7, 5), HUES[i % 4], Math.sin(i * 0.7) * 0.42, TALL - 0.08, Math.cos(i * 0.7) * 0.42])])); stand(pole, x, z);
  // What is wound on so far: a band for each quarter lap, colour after colour, from the top.
  const N = LAPS * 4 * 2, bands = Array.from({ length: N }, (_, i) => { const o = solid([[C(0.125, 0.125, 0.085, 14), HUES[i % 4], 0, TALL - 0.4 - i * 0.088, 0]], false); o.visible = !!s.done; pole.add(o); return o; }), geo = new THREE.CylinderGeometry(0.022, 0.022, 1, 5).translate(0, 0.5, 0), up = V(0, 1, 0);
  const ribbon = hue => S.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: hue }))), tie = (o, a, b) => { o.position.copy(a); o.scale.set(1, a.distanceTo(b), 1); o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); };
  const wound = () => Math.round(N * clamp(turned / (LAPS * 2 * PI), 0, 1)), top = () => V(x, y + TALL - 0.4 - 0.088 * (s.done ? N : wound()), z); let turned = 0;
  // Three more of them riding round it, for as long as you do.
  const mates = ['Pim', 'Edie', 'Nell'].map((n, i) => { const o = D.cyclist(H.people[n]), r = 6.2 + i * 0.5; o.go(Array.from({ length: 48 }, (_, j) => [x + Math.sin(j * PI / 24 + i * 2.1) * r, z + Math.cos(j * PI / 24 + i * 2.1) * r]), { v: 3.4, loop: true }); if (n === 'Pim') o.g.scale.setScalar(0.78); return { o, rib: ribbon(HUES[i + 1]) }; }), mine = ribbon(HUES[0]); mine.visible = false;
  S.par((function* () { for (;;) { yield; const t = top(); for (const m of mates) tie(m.rib, V(m.o.x, height(m.o.x, m.o.z) + 0.95, m.o.z), t); if (mine.visible) tie(mine, V(D.me().x, (D.me().y ?? y) + 0.95, D.me().z), t); bands.forEach((o, i) => { o.visible = !!s.done || i < wound(); }); } })());
  yield* meet(q, W, dot);
  while (!s.done) {
    aim(q, W.name, { x, z }); mine.visible = false; while (far(x, z) > 9 || !onBike(D)) yield; mine.visible = true; S.say(W.go, 2.5); let was = Math.atan2(D.b.x - x, D.b.z - z), last = 0; turned = 0; const T = [523, 587, 659, 784, 659, 587];
    while (turned < LAPS * 2 * PI && far(x, z) < 15 && onBike(D)) { yield; const a = Math.atan2(D.b.x - x, D.b.z - z), d = Math.atan2(Math.sin(a - was), Math.cos(a - was)); was = a; turned = Math.max(0, turned + d); H.tally(`<b style="font-size:1.5em">${Math.min(LAPS, Math.floor(turned / (2 * PI)))} of ${LAPS}</b>`); const k = Math.floor(turned / (PI / 3)); if (k > last) { last = k; sound.tone({ type: 'triangle', freq: T[k % 6], len: 0.3, vol: 0.05 }); } if (turned === 0 && d < -0.002) { last -= d; if (last > 1.6) { S.say(W.wrong, 2.5); last = 0; } } }
    H.tally(); mine.visible = false; if (turned < LAPS * 2 * PI) { S.say(W.off, 2.2); while (far(x, z) < 12 && !onBike(D)) yield; continue; }
    for (const [i, f] of [523, 659, 784, 1047].entries()) sound.tone({ type: 'triangle', freq: f, len: 0.5, vol: 0.06, at: i * 0.12 }); yield* chat(dot, W.done); yield* finish(q, W);
  }
  yield* linger(dot, W);
}

// ---- The railway on its arches, end to end, with a train behind you. ----
export function* express(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, far, who, linger, spot } = H, frank = who('Frank', q.at), mesh = trainMesh(false), half = mesh.userData.len / 2, END = VIA.len - 26; mesh.visible = false; S.add(mesh);
  const put = a => { const [ax, az, ay] = alongVia(Math.max(0, a - half + 1)), [bx, bz, by] = alongVia(a + half - 1); mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); mesh.rotation.set(-Math.atan2(by - ay, Math.hypot(bx - ax, bz - az)), Math.atan2(bx - ax, bz - az), 0, 'YXZ'); };
  // How far along the line you are, or null if you aren't on it.
  const mineAt = from => { const m = D.me(); let best = 1e9, at = null; for (let k = Math.max(0, from - 30); k < Math.min(VIA.len, from + 60); k += 2) { const [x, z, y] = alongVia(k), d = Math.hypot(m.x - x, m.z - z); if (d < best) { best = d; at = Math.abs((m.y ?? y) - y) < 3 ? k : null; } } return best < 4.5 ? at : null; }, [ex, ez] = alongVia(END);
  yield* meet(q, W, frank);
  while (!s.done) {
    const [sx, sz] = alongVia(16); aim(q, W.start, { x: sx, z: sz }); let me = 0; while ((me = mineAt(16)) === null || me > 60) yield; while ((me = mineAt(me) ?? 0) && me < 74) yield; if (me < 40) { yield* S.wait(0.3); continue; }
    let a = half + 1, v = 4, hoot = 0, lost = null; mesh.visible = true; put(a); sound.horn?.(0.8); S.say(W.go, 2.5); aim(q, W.goal, { x: ex, z: ez });
    while (lost === null) {
      const dt = Math.min(0.05, yield), on = mineAt(me); if (on === null) { lost = 'off'; break; } me = on; const gap = me - a - half; hoot -= dt; v += clamp(clamp(8.1 + (gap - 34) * 0.045, 7.4, 11) - v, -3 * dt, 1.3 * dt); a = Math.min(a + v * dt, VIA.len - half - 2); put(a); H.tally(`<b style="font-size:1.5em">${Math.max(0, Math.round(gap * 3.281))} ft</b>`);
      if (gap < 16 && hoot < 0) { hoot = 5; sound.horn?.(0.9); input.rumble?.(0.4, 0.2, 300); } if (gap < 3) lost = 'caught'; else if (me > END - 4) lost = '';
    }
    H.tally(); if (lost) { sound.horn?.(0.4); S.say(W[lost], 2.6); yield* H.tween(1.6, k => put(a - k * 3)); mesh.visible = false; continue; }
    H.chime(784); S.say(W.won, 3); S.par((function* () { for (let t = 0; t < 9;) { const dt = yield; t += dt; v = Math.max(0, Math.min(v, (VIA.len - half - 2 - a) * 0.4)); a += v * dt; put(a); } })()); yield* S.wait(3); yield* chat(null, W.done); yield* finish(q, W);
  }
  yield* linger(frank, W);
}

// ---- Rolls, thrown a long way. Be under them. ----
export function* rolls(D, q, W, H) {
  const { S, V, sound, input } = D, { s, aim, finish, meet, chat, far, who, linger, spot } = H, edie = who('Edie', q.at), [cx, cz] = q.at, NEED = 5, ring = S.add(new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85, depthWrite: false }))), roll = S.add(solid([[new THREE.SphereGeometry(0.17, 10, 7).scale(1.25, 0.8, 1), 0xc98a45, 0, 0, 0], [B(0.2, 0.02, 0.03), 0xe8c48a, 0, 0.13, 0]])); ring.visible = roll.visible = false;
  yield* meet(q, W, edie);
  while (!s.done) {
    aim(q, W.name, { x: cx, z: cz }); while (far(cx, cz) > 24 || !onBike(D) || speed(D) < 2) yield; S.say(W.go, 2); yield* S.wait(1.4); let got = 0, n = 0;
    while (got < NEED && n < 9 && far(cx, cz) < 45) {
      // Where you will be if you carry on, and some to one side.
      const b = D.b, T = 2.1 + 0.2 * Math.random(), h = Math.atan2(b.vx, b.vz), v = clamp(speed(D), 3, 8), a = h + (Math.random() - 0.5) * 0.9; let x = b.x + Math.sin(a) * v * T, z = b.z + Math.cos(a) * v * T; const d = Math.hypot(x - cx, z - cz); if (d > 26) { x = cx + (x - cx) * 26 / d; z = cz + (z - cz) * 26 / d; } if (world.blocked(x, z, 1)) { yield* S.wait(0.2); continue; }
      n++; const from = V(edie.want.x, height(edie.want.x, edie.want.z) + 1.5, edie.want.z), y = height(x, z); edie.want.face = D.toward(edie.want.x, edie.want.z, x, z); edie.do('give'); sound.whoosh?.(); ring.visible = roll.visible = true; ring.position.set(x, y + 0.06, z); let hit = false;
      for (let t = 0; t < T;) { t += yield; const k = Math.min(1, t / T); roll.position.set(from.x + (x - from.x) * k, from.y + (y + 0.7 - from.y) * k + 22 * k * (1 - k) * 0.7, from.z + (z - from.z) * k); roll.rotation.x += 0.2; ring.scale.setScalar(1 + 1.6 * (1 - k)); if (k > 0.9 && far(x, z) < 2.1) { hit = true; break; } }
      ring.visible = roll.visible = false; if (hit) { got++; sound.pickup(); H.chime(520 + 70 * got, 0.5); input.rumble?.(0.3, 0.3, 60); } else { sound.footstep('grass'); S.say(W.birds, 1.2); } H.tally(`<b style="font-size:1.5em">${got} of ${NEED}</b>`); yield* S.wait(0.5);
    }
    H.tally(); if (got < NEED) { S.say(W.lost, 2.6); yield* S.wait(2.6); continue; } aim(q, W.back, { x: cx, z: cz }); yield* D.taken(spot(edie), W.take, 4); yield* chat(edie, W.done); yield* finish(q, W);
  }
  yield* linger(edie, W);
}
