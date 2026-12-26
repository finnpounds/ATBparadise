// The end of the first day of Second Best Day Ever: a fire, the stars and the cat on his chest; then first light, the road home, and the
// corner. The last thing he does on two wheels for a long time. The crash itself is over in a blink; what is left is a wheel ticking
// round and the cat, who comes on foot. Nothing here is graphic and nothing is said about it.
import * as THREE from 'three';
import { buildRagdoll, poseRagdoll } from '../bikeMesh.js';
import { startCrash, stepCrash, bikeFrame, joint } from '../ragdoll.js';
import { createArm, lighter as makeLighter, solid, B, C, dice } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
// A man lying on his back: along (toward his head), side (to his left) and up, in meters from his hips. hurt: his right hand held to him.
const LYING = { pelvis: [0, 0, 0.12], neck: [0.55, 0, 0.13], head: [0.74, 0, 0.17], shoulderL: [0.47, 0.19, 0.12], shoulderR: [0.47, -0.19, 0.12], elbowL: [0.42, 0.46, 0.07], handL: [0.62, 0.58, 0.06], elbowR: [0.2, -0.34, 0.09], handR: [0.23, -0.06, 0.27], hipL: [-0.02, 0.1, 0.12], hipR: [-0.02, -0.1, 0.12], kneeL: [-0.42, 0.17, 0.17], footL: [-0.84, 0.2, 0.08], kneeR: [-0.33, -0.15, 0.4], footR: [-0.62, -0.17, 0.07] };
const REST = { ...LYING, elbowL: [0.72, 0.36, 0.08], handL: [0.72, 0.09, 0.08], elbowR: [0.16, -0.32, 0.1], handR: [0.2, -0.1, 0.25] };

export function evening(D) {
  const { S, P, sound, input, scene, camera, clock, b, HIS, lerp, clamp, wrap, height, off, ground } = D;
  const lie = (p, pose, face) => { const r = buildRagdoll(HIS), s = Math.sin(face), c = Math.cos(face); poseRagdoll(r, n => { const [a, l, u] = pose[n] ?? pose.pelvis, x = p.x + s * a + c * l, z = p.z + c * a - s * l; return [x, height(p.x, p.z) * 0.4 + height(x, z) * 0.6 + u, z]; }); S.add(r); return r; };

  function* fire() {
    clock(17.45); S.dark = 1;
    const p = P.fire, E = D.eyes({ ...p, h: 0.98, pitch: -0.12, turn: [1.1, 0.5], speed: 0.9 }), f = off(p, 1.55); D.park(p, 2.6, 2.9, 1.1); b.x = p.x; b.z = p.z;
    // The ring he made, logs leaned together, kindling under them.
    const g = new THREE.Group(), r = dice(12), stones = [], wood = [], n = 11;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = 0.115 + r() * 0.035; stones.push([new THREE.IcosahedronGeometry(q, 0), [0x8b8780, 0x77746f, 0x9a948a][i % 3], 0.48 * Math.sin(a), q * 0.5, 0.48 * Math.cos(a), r() * 3, r() * 3, 0]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, t = 0.62; wood.push([C(0.036, 0.042, 0.54, 7), i % 2 ? 0x6d4c33 : 0x7d5a3c, 0.13 * Math.sin(a), 0.225, 0.13 * Math.cos(a), -t * Math.cos(a), 0, t * Math.sin(a)]); }
    for (let i = 0; i < 9; i++) wood.push([C(0.007, 0.009, 0.24, 5), 0xa07a4e, (r() - 0.5) * 0.15, 0.05 + r() * 0.04, (r() - 0.5) * 0.15, Math.PI / 2, 0, r() * 3]);
    g.add(solid(stones), solid(wood), solid([[C(0.43, 0.43, 0.012, 14), 0x2b2724, 0, 0.008, 0]])); g.position.copy(f); S.add(g);
    const spare = off(p, 1.0, 1.2); const logs = solid([[C(0.05, 0.05, 0.5, 8), 0x7d5a3c, 0, 0.05, 0, Math.PI / 2], [C(0.055, 0.055, 0.5, 8), 0x6d4c33, 0.11, 0.055, 0.02, Math.PI / 2], [C(0.05, 0.05, 0.48, 8), 0x8a6444, 0.055, 0.145, 0, Math.PI / 2]]); logs.position.copy(spare); logs.rotation.y = p.face + 0.9; S.add(logs);
    const cs = off(p, 0.95, -0.85); D.catSit(cs.x, cs.z, D.toward(cs.x, cs.z, f.x, f.z));
    const arm = createArm(scene, { s: -1, bare: true }), brass = makeLighter(); S.add(arm.root); S.add(brass.root); arm.root.traverse(o => { o.frustumCulled = false; });
    let t = 0, reach = 0, burn = 0, lit = 0, snap = 0, away = 0, hour = 17.45;
    const glow = new THREE.PointLight(0xff9a4a, 0, 14, 1.6); glow.position.copy(f).y += 0.6; S.add(glow);
    // Flames that lick, embers going up, a little smoke.
    const fm = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const licks = [[0xff6a14, 0.17, 0.8, 0], [0xff8a24, 0.13, 0.66, 0.07], [0xffa531, 0.12, 0.6, 0.08], [0xffc45a, 0.09, 0.46, 0.05], [0xffe39a, 0.06, 0.3, 0], [0xff7a1c, 0.1, 0.52, 0.11], [0xff7a1c, 0.09, 0.44, 0.12]].map(([c, r0, h, o], i) => { const q = new THREE.ConeGeometry(r0, h, 7, 5).translate(0, h / 2, 0), a = q.attributes.position; for (let k = 0; k < a.count; k++) { const y = a.getY(k) / h, w = 0.62 + 1.5 * y * (1 - y); a.setX(k, a.getX(k) * w); a.setZ(k, a.getZ(k) * w); } const m = new THREE.Mesh(q, fm(c, 0.5)); m.position.set(f.x + o * Math.sin(i * 2.4), f.y + 0.05, f.z + o * Math.cos(i * 2.4)); m.visible = false; S.add(m); return m; });
    const embers = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.014), fm(0xffb347, 1)); m.k = i / 16; m.a = i * 2.4; m.visible = false; S.add(m); return m; });
    const blaze = dt => {
      licks.forEach((m, i) => { m.visible = burn > 0.02; const w = burn * (0.85 + 0.18 * Math.sin(t * 8.3 + i * 1.9)), h = burn * (0.8 + 0.22 * Math.sin(t * (10 + i * 1.7)) + 0.12 * Math.sin(t * 5.1 + i)); m.scale.set(w, Math.max(0.01, h), w); m.rotation.set(0.1 * Math.sin(t * 3.1 + i), t * (0.7 + i * 0.13), 0.1 * Math.cos(t * 2.7 + i * 2)); });
      for (const m of embers) { m.k += dt * 0.34; if (m.k > 1) { m.k -= 1; m.a = Math.random() * 6.3; } const u = m.k, w = 0.08 + 0.3 * u; m.visible = burn > 0.5; m.position.set(f.x + w * Math.sin(m.a + u * 3), f.y + 0.3 + 2.1 * u, f.z + w * Math.cos(m.a + u * 2.2)); m.material.opacity = (1 - u) * (0.6 + 0.4 * Math.sin(t * 9 + m.a)); }
    };
    const frame = dt => {
      t += dt; blaze(dt); if (!away) { E.aim(dt, 0.6); E.see(); }
      const k = smooth(reach), at = E.p(lerp(0.2, 0.05, k), lerp(-0.3, -0.36, k), lerp(0.4, 0.62, k)); if (k > 0) at.lerp(V(f.x, f.y + 0.13, f.z).addScaledVector(E.f.clone().setY(0).normalize(), -0.27), k * 0.8);
      brass.root.visible = !away && burn < 0.4; if (brass.root.visible) { brass.root.position.copy(at); brass.root.rotation.set(0.5 * k, E.yaw + Math.PI - 0.3, 0.25, 'YXZ'); arm.grip(at.clone().add(V(0, 0.024, 0)), E.p(0.44, -0.6, 0.12), V(0, 1, 0), 0.02, 0.72); } else arm.hide();
      brass.lid(lit); brass.flame(lit > 0.9, t);
      const flick = 0.86 + 0.1 * Math.sin(t * 11) + 0.06 * Math.sin(t * 23.7); glow.intensity = burn * 4.5 * flick;
      if (burn > 0.02) D.host.fire([f.x, f.y + 0.12 + 0.5 * burn, f.z, burn * 0.95]);
      if (burn > 0.3 && (snap -= dt) < 0) { snap = 0.15 + Math.random() * 0.9; sound.tone({ type: 'square', freq: 700 + Math.random() * 1400, len: 0.02, vol: 0.012 + 0.012 * Math.random(), noise: 1 }); }
    };
    S.par((function* () { for (;;) frame(yield); })()); S.par(S.fade(0, 1.2));
    yield* S.wait(1.6);
    // The old brass lighter: open, struck, held under the kindling until it takes.
    let clicked = false;
    yield* S.hold('Hold to light it', 3.1, (k, dt) => { reach = Math.min(1, k / 0.32); lit += ((k > 0.25 ? 1 : 0) - lit) * Math.min(1, dt * 12); if (k > 0.27 && !clicked) { clicked = true; sound.lighter(); } burn = 0.38 * smooth((k - 0.55) / 0.45); });
    lit = 0; sound.click();
    S.par((function* () { for (let q = 0; q < 5;) { const dt = yield; q += dt; burn = lerp(0.38, 1, smooth(q / 5)); reach = Math.max(0, reach - dt); } })());
    // The light goes. He watches it do that, as long as he likes.
    S.par((function* () { for (let q = 0; q < 16;) { const dt = yield; q += dt; hour = lerp(17.45, 20.7, smooth(q / 16)); clock(hour); } })());
    yield* S.wait(6); yield* S.press('Lie back');
    const from = E.at.clone(), to = off(p, -0.42, 0, 0.27), w0 = E.yaw, p0 = E.pitch; let q = 0; away = 1; D.host.near(true);
    const sky = u => { const k = smooth(u), e = from.clone().lerp(to, k), pitch = lerp(p0, 1.02, k); S.look(e, [e.x + Math.sin(w0) * Math.cos(pitch), e.y + Math.sin(pitch), e.z + Math.cos(w0) * Math.cos(pitch)], lerp(58, 64, k)); };
    for (; q < 2.8;) { q += yield; sky(q / 2.8); }
    if (hour < 20.6) { yield* S.until(() => hour > 20.6, 20); }
    // From the side: him by the fire, and the cat making up its mind.
    yield* S.fade(1, 0.6); D.host.near(false);
    const him = off(p, -0.35, 0.1), way = p.face + Math.PI, body = lie(him, REST, way), chest = V(him.x + Math.sin(way) * 0.3, height(him.x, him.z) + 0.245, him.z + Math.cos(way) * 0.3), side = off(p, 0.1, -3.1, 0.85), wide = off(p, 0.35, -4.1, 1.25);
    const breath = u => 0.012 * Math.sin(u * 1.5); let u = 0, sat = false, near = off(p, 0.05, -0.75); D.catSit(cs.x, cs.z, p.face + Math.PI);
    S.par((function* () { for (;;) { u += yield; if (sat) D.cat.root.position.y = chest.y + breath(u); } })());
let q0 = 0, eyesOn = false; S.par((function* () { const a0 = V(him.x, him.y + 0.45, him.z), a1 = chest.clone().setY(chest.y + 0.15); while (!eyesOn) { const k = smooth(q0 / 17); S.look(wide.clone().lerp(side, k), a0.clone().lerp(a1, k), lerp(42, 30, k)); q0 += yield; } })());
    yield* S.fade(0, 0.8); yield* S.wait(0.8); yield* D.catTo(near.x, near.z, 0.9);
    const a = D.cat.root.position.clone(); D.cat.root.rotation.y = D.toward(a.x, a.z, chest.x, chest.z);
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.9); D.cat.root.position.lerpVectors(a, chest, k).y += 0.5 * k * (1 - k); D.cat.q.pitch = 0.4 - 0.8 * k; }
    D.cat.q.pitch = 0; D.cat.on = 'held'; sat = true; sound.purr(); D.cat.root.rotation.y = way + Math.PI * 0.94; D.cat.q.lie = 1;
    S.par((function* () { for (;;) { const dt = yield; D.cat.step(dt, 0, u); D.cat.q.lie = Math.min(1, D.cat.q.lie + dt); } })());
    yield* S.wait(2.4); yield* S.line('Best day ever.', 2.6); yield* S.wait(0.8); yield* S.line('I should do this every day.', 3); sound.purr();
    yield* S.wait(1.6);
    // His own eyes again, getting heavy.
    yield* S.fade(1, 0.7); eyesOn = true; body.visible = false; D.cat.root.visible = false; D.cat.on = 'away'; D.host.near(true); S.par((function* () { for (;;) { sky(1); yield; } })());
    const lids = document.createElement('div'); lids.innerHTML = '<i></i><i></i>'; for (const [i, e] of [...lids.children].entries()) e.style.cssText = `position:absolute;left:-20vw;right:-20vw;height:62vh;background:#000;border-radius:${i ? '50% 50% 0 0/22% 22% 0 0' : '0 0 50% 50%/0 0 22% 22%'};${i ? 'bottom' : 'top'}:-62vh`; S.root.prepend(lids); S.later(() => lids.remove());
    const shut = k => { lids.children[0].style.transform = `translateY(${k * 58}vh)`; lids.children[1].style.transform = `translateY(${-k * 58}vh)`; };
    yield* S.fade(0, 0.9);
    for (const [to1, secs, hold] of [[0.5, 1.6, 0.2], [0.15, 1, 0.9], [0.72, 1.7, 0.2], [0.42, 1.1, 0.5], [1, 2, 1]]) { const z = lids.k ?? 0; for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / secs); shut(z + (to1 - z) * smooth(k)); } lids.k = to1; yield* S.wait(hold); }
    S.dark = 1; yield* S.wait(0.8);
  }

  // ---- First light, riding home. ----
  function* corner() {
    const p = P.corner, m = P.morning, l = P.letout, line = D.wayTo({ ...p, from: m }, m), dist = q => Math.hypot(q.x - b.x, q.z - b.z);
    S.dark = 1; clock(D.dawn ?? 7.15); D.cat.on = 'basket';
    const li = line.reduce((a, q, i) => { const d = Math.hypot(q[0] - l.x, q[1] - l.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1], go = line.slice(0, li + 1), rest = line.slice(li);
    S.par((function* () { yield* S.fade(0, 2.4); })());
    let mewed = 0, whistle = 3;
    yield* D.rideTo({ way: go, name: 'Home', within: 8, during: dt => {
      if ((whistle -= dt) < 0) { whistle = 7 + Math.random() * 4; sound.song(Math.random() < 0.5 ? 'robin' : 'chickadee', Math.random() - 0.5, 12); }
      if (mewed < 2 && dist(l) < (mewed ? 16 : 34)) { mewed++; D.meow(); D.cat.q.headYaw = 0.9; } } });
    // It asks to be let out, and walks.
    D.meow(0.06); const h = b.heading, s = Math.sin(h), c = Math.cos(h), sideP = V(b.x + c * 1.15 + s * 0.9, 0, b.z - s * 1.15 + c * 0.9); sideP.y = height(sideP.x, sideP.z);
    const e = [b.x + c * 2.9 + s * 2.6, b.y + 1.15, b.z - s * 2.9 + c * 2.6]; yield* S.wait(0.3);
    S.par(S.shot([e, [b.x + s * 0.4, b.y + 0.85, b.z + c * 0.4], 44], [[e[0] + c * 0.4, e[1] - 0.25, e[2] - s * 0.4], [b.x + s * 0.7 + c * 0.5, b.y + 0.6, b.z + c * 0.7 - s * 0.5], 42], 5));
    S.par((function* () { for (let q = 0; q < 5.4;) { const dt = yield; q += dt; D.ride(dt, { still: true }); } })());
    yield* S.wait(0.9); const from = D.cat.root.position.clone(); D.cat.on = 'held'; const face = D.cat.root.rotation.y;
    for (let k = 0; k < 1;) { const dt = yield; k = Math.min(1, k + dt * 2.2); D.cat.root.position.lerpVectors(from, sideP, k); D.cat.root.position.y = lerp(from.y, sideP.y, k) + 0.9 * k * (1 - k); D.cat.root.rotation.y = face + 0.8 * k; D.cat.q.pitch = 0.45 - 0.9 * k; D.cat.step(dt, 1.5, k); }
    D.cat.q.pitch = 0; const down = [sideP.x + s * 5 + c * 0.4, sideP.z + c * 5 - s * 0.4]; D.cat.on = 'ground';
    S.par((function* () { yield* S.wait(0.5); yield* D.catTo(down[0], down[1], 0.95); const on = rest[Math.min(rest.length - 1, 22)]; yield* D.catTo(on[0], on[1], 0.95); })());
    yield* S.wait(1.6); yield* S.line('Alright.', 1.4); yield* S.wait(0.4);
    // The road tips down. He lets it run.
    D.buttons('ride'); let k = 0, t = 0, was = 0; const end = V(p.x, height(p.x, p.z), p.z), path = [...rest, [p.x, p.z]]; D.way = path; const guide = D.guide(path, 'Home');   // the road forks just here
    for (;;) {
      const dt = yield; t += dt; const d = dist(p), v = Math.hypot(b.vx, b.vz), i = D.ride(dt, { change: q => { if (d < 26) { q.front = 0; q.rear = 0; q.brake = 0; } } }); D.chase(dt);
      while (k < path.length - 1 && Math.hypot(path[k][0] - b.x, path[k][1] - b.z) < 10) k++;
      guide.step(k);
      // Whatever he does on the way in, he comes to it a little too hot.
      const goal = d < 60 ? 9.6 : 0; if (v > 2 && v < goal && !b.onStand) { const a = 2.4 * dt / v; b.vx *= 1 + a; b.vz *= 1 + a; }
      if (d < 9 || (k >= path.length - 1 && d > was && d < 22)) break; was = d;
      if (D.world.nearestPath(b.x, b.z)[0] > 26 || D.world.surfaceAt(b.x, b.z) === 'water') { yield* S.cut(() => { const q = path[2], z = path[6] ?? path.at(-1); D.place(q[0], q[1], D.toward(q[0], q[1], z[0], z[1])); D.show('ride'); }); k = 0; }
    }
    // In too hot: he turns it, the front tucks and slides.
    D.buttons(null); guide.off(); const out = p.out ?? off(p, 8), hc = Math.atan2(b.vx, b.vz), turn = Math.sign(wrap(hc - D.toward(b.x, b.z, out.x, out.z))) || 1, v0 = Math.max(8.5, Math.hypot(b.vx, b.vz)); b.vx = Math.sin(hc) * v0; b.vz = Math.cos(hc) * v0;
    let yaw = 0; input.rumble(0.8, 0.8, 420);
    for (let q = 0; q < 0.42;) { const dt = yield; q += dt; D.ride(dt, { change: i => { i.pedal = 0; i.steer = turn * 0.95; i.lean = 0; i.front = 0.2; i.rear = 1; i.hop = i.hopHeld = i.stand = 0; } }); D.chase(dt, 4.6, 1.9); }
    b.lean = turn * 0.5; const L = D.m.userData.L, crash = startCrash(b, [b.vx, 0, b.vz], L, 'washed out', { world: D.world }), doll = buildRagdoll(HIS); S.add(doll); D.show('none'); D.bare.visible = true; D.hush(); sound.tone({ type: 'triangle', freq: 130, len: 0.7, vol: 0.2, noise: 1 });
    const cam = camera.position.clone(), M = new THREE.Matrix4();
    for (let q = 0; q < 0.62;) {
      const dt = yield; q += dt; stepCrash(crash, dt, D.world); const f = bikeFrame(crash, L); D.bare.position.set(...f.origin); D.bare.quaternion.setFromRotationMatrix(M.makeBasis(V(...f.x), V(...f.y), V(...f.z))); poseRagdoll(doll, n => joint(crash, n));
      const pl = joint(crash, 'pelvis'); cam.addScaledVector(V(pl[0], pl[1] + 1.4, pl[2]).sub(cam), Math.min(1, dt * 0.8)); D.host.near(false); S.look(cam, [pl[0], pl[1] + 0.2, pl[2]], 60);
      if (crash.hardest > 2 && !crash.thud) { crash.thud = 1; sound.land(1); input.rumble(1, 1, 220); }
    }
    S.dark = 1; sound.land(1); doll.visible = false; D.bare.visible = false; input.rumble(1, 0.6, 260);
    // Black. One wheel, ticking round.
    let spin = 9, turned = 0, tick = 0; const pawls = 0.42, u = D.bare.userData;
    const free = dt => { spin = Math.max(0, spin - dt * (0.32 + spin * 0.035)); turned += spin * dt; u.rearWheel.rotation.x += spin * dt; while (turned > pawls) { turned -= pawls; sound.tone({ type: 'square', freq: 2300 + 140 * Math.sin(tick++ * 1.7), len: 0.013, vol: 0.022, noise: 0.4 }); } };
    for (let q = 0; q < 2.6;) { const dt = yield; q += dt; free(dt); }
    // The bike on its side in the grass, him beyond it on his back.
    const g = ground(out.x, out.z), way = p.face + 0.5, sy = Math.sin(way), cy = Math.cos(way), N = V(height(g.x - 0.5, g.z) - height(g.x + 0.5, g.z), 1, height(g.x, g.z - 0.5) - height(g.x, g.z + 0.5)).normalize();
    b.x = g.x; b.z = g.z; b.vx = b.vz = 0; D.show('stand'); D.pose(false, 0.02); D.show('none'); D.bare.visible = true; for (const o of u.kick ?? []) o.rotation.x = Math.PI / 2 + 0.15;
    const flat = new THREE.Matrix4().makeBasis(N, V(0, 0, 0).crossVectors(V(sy, 0, cy), N).normalize(), V(sy, 0, cy)), fwd = V(sy, 0, cy).addScaledVector(N, -N.dot(V(sy, 0, cy))).normalize(), upv = V(0, 0, 0).crossVectors(fwd, N).normalize(); flat.makeBasis(N, upv, fwd); D.bare.quaternion.setFromRotationMatrix(flat); D.bare.position.copy(g).addScaledVector(N, 0.24);
    const wheel = V(0, 0, 0); D.bare.updateMatrixWorld(true); u.rearWheel.getWorldPosition(wheel);
    const beyond = V(wheel.x + upv.x * 2.7 + fwd.x * 0.8, 0, wheel.z + upv.z * 2.7 + fwd.z * 0.8), body = lie(beyond, LYING, Math.atan2(fwd.x, fwd.z) + 0.35); let br = 0;
    const eye = wheel.clone().addScaledVector(upv, -1.02).addScaledVector(fwd, -0.38).add(V(0, 0.33, 0)); eye.y = Math.max(eye.y, height(eye.x, eye.z) + 0.2); const eye2 = eye.clone().addScaledVector(upv, -0.7).add(V(0, 0.55, 0)); eye2.y = Math.max(eye2.y, height(eye2.x, eye2.z) + 0.35);
    const mid = beyond.clone().setY(height(beyond.x, beyond.z) + 0.2);
    // Out of focus beyond the wheel at first: a soft edge over the picture that clears as it comes to rest.
    const S1 = document.createElement('div'); S1.style.cssText = 'position:absolute;inset:0 0 52% 0;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);-webkit-mask:linear-gradient(#000 70%,transparent);mask:linear-gradient(#000 70%,transparent);transition:opacity 3s'; S.root.prepend(S1); S.later(() => S1.remove());
    S.par((function* () { for (;;) free(yield); })()); D.host.near(true); S.look(eye, wheel, 38);
    S.par(S.shot([eye, wheel, 38], [eye2, wheel.clone().lerp(mid, 0.55), 40], 13)); yield* S.fade(0, 1.8); yield* S.wait(4.6); S1.style.opacity = 0;
    // After a while the cat arrives, on foot, and sits down next to him.
    const st = V(beyond.x + upv.x * 0.2 - fwd.x * 6.5, 0, beyond.z + upv.z * 0.2 - fwd.z * 6.5), by = V(beyond.x - upv.x * 0.62 + fwd.x * 0.35, 0, beyond.z - upv.z * 0.62 + fwd.z * 0.35); D.catSit(st.x, st.z, Math.atan2(fwd.x, fwd.z));
    yield* D.catTo(by.x, by.z, 0.95); const look = Math.atan2(upv.x, upv.z); for (let q = 0; q < 1.2;) { const dt = yield; q += dt; D.cat.root.rotation.y += wrap(look - D.cat.root.rotation.y) * Math.min(1, dt * 5); }
    D.cat.q.headDown = 0.35; yield* S.wait(1.4); D.meow(0.03); yield* S.wait(3.2);
    yield* S.fade(1, 2.6); yield* S.wait(1);
  }
  return [{ id: 'fire', run: fire }, { id: 'corner', run: corner }];
}
