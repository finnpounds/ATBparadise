// The second half of chapter ten of Second Best Day Ever: on the bike, no cast, in the snow. The ride down through everybody stopped dead, home by the one light
// there is, the window, and what is left in the snow afterward. No music in any of it, and nothing is explained: not the ride, and not the track.
import * as THREE from 'three';
import { MADE } from './cast.js';
import { buildRagdoll, poseRagdoll, poseBike } from '../bikeMesh.js';
import { createArm, solid, C, dice } from './props.js';
import { statue, put } from './statues.js';
import { CROWD, along, campfire, warm } from './ch10.js';
import { STORM, snowfall, howl, lightsOut } from './storm.js';
import { lostGlove } from './glove.js';
import { after, openHand, handprint } from './ch10after.js';
import { note } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), WHITE = new THREE.MeshLambertMaterial({ color: 0xf6f9fd, flatShading: true });
export function rideHome(D, { way: line }) {
  const { S, P, sound, host, height, ground, input, b } = D, house = () => window.ownTown?.at(P.home.x, P.home.z);
  const way = along([...line.line, ...D.spread([line.line.at(-1), [80, -35.6], [82.6, -31.6], [84.1, -28.9]], 1).slice(1)]);

  function storm(k = 1) {
    host.clock(21.6); host.month(STORM.month); D.sky('grey', { wind: STORM.wind * 0.45, from: STORM.to + Math.PI }); lightsOut(D);      // (the flakes are the storm's own)
    const pale = new THREE.PointLight(0xa9bfe8, 0.75, 0, 0); pale.position.set(-300, 420, -260); D.scene.add(pale); S.later(() => pale.removeFromParent());      // what the snow gives back, with every lamp out
    const lost = S.add(lostGlove()), by = ground(P.gate.x + 1.15, P.gate.z + 0.5); lost.position.copy(by).y += 0.03; lost.rotation.set(-0.12, 0.9, 0.1);
    const flakes = snowfall(D.scene, { wind: STORM.wind * 0.45 }), wind = howl(sound), W = { k, blow: 0.45 }; S.later(() => flakes.root.removeFromParent());
    S.par((function* () { for (;;) { const dt = yield; flakes.step(dt, D.camera.position, W.k); wind(dt, W.blow); } })());
    return W;
  }

  // ---- On the bike. ----
  function* ride() {
    S.dark = 1; const go = way.at(5); D.dress(D.build); D.place(go.x, go.z, go.face); const W = storm(), crowd = everybody();
    D.show('stand'); b.onStand = false; b.vx = b.vz = 0; D.pose(false, 0.02);
    const bike = D.bare, L = bike.userData.L, left = createArm(D.scene, { s: 1 }), right = createArm(D.scene, { s: -1 }); S.add(left.root); S.add(right.root); for (const a of [left, right]) a.root.traverse(o => { o.frustumCulled = false; });
    // What lands on the bars stays there.
    const drifts = [], r = dice(5), bar = new THREE.Group(); bike.add(bar);
    for (let i = 0; i < 13; i++) { const k = (i / 12 - 0.5) * 2, m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), WHITE); m.position.set(k * (Math.abs(L.hand[0]) - 0.13), lerp(L.hand[1] + 0.034, L.hand[1] + 0.03, Math.abs(k)), lerp(L.hand[2] + 0.055, L.hand[2] + 0.02, Math.abs(k))); m.k = 0.6 + 0.6 * r(); m.rotation.y = r() * 3; bar.add(m); drifts.push(m); }
    S.later(() => bar.removeFromParent());
    const at = q => bike.localToWorld(q), dirOf = q => q.applyQuaternion(bike.quaternion), grip = s => at(V(s * (Math.abs(L.hand[0]) - 0.02), L.hand[1] + 0.03, L.hand[2]));
    let t = 0, lie = 0, pitch = -0.95, turn = 0, free = 0, over = 0, curl = 0.1, sway = 0;
    const head = () => at(V(0, L.shoulder[1] + 0.27, L.shoulder[2] + 0.02));
    const eyes = () => { const e = head(), f = dirOf(V(Math.sin(turn) * Math.cos(pitch), Math.sin(pitch), Math.cos(turn) * Math.cos(pitch))); e.y += 0.006 * Math.sin(t * 1.4); D.host.near(true); S.look(e, e.clone().add(f), 60); return [e, f]; };
    const held = dt => {
      t += dt; lie = Math.min(1, lie + dt / 11); drifts.forEach((m, i) => { const k = clamp(lie * 1.7 - i % 4 * 0.12, 0.02, 1); m.scale.set(0.035 * m.k + 0.012 * k, 0.017 * k * m.k, 0.02 * (0.5 + 0.5 * k)); });
      D.pose(false, dt); bike.updateMatrixWorld(true); const ax = dirOf(V(1, 0, 0)), sh = s => at(V(s * 0.2, L.shoulder[1] - 0.12, L.shoulder[2] - 0.03)), mid = (s, h) => h.clone().lerp(sh(s), 0.52).add(dirOf(V(s * 0.09, -0.07, 0)));
      const gl = grip(1), gr = grip(-1); left.grip(gl, mid(1, gl), ax.clone().negate(), 0.016, 0.8);
      const [e, f] = eyes();
      if (free < 0.001) { right.grip(gr, mid(-1, gr), ax, 0.016, 0.8); return; }
      // Up off the bar, in front of him, over and back.
      const k = smooth(free), rt = dirOf(V(-1, 0, 0)), up = V(0, 1, 0), hold = e.clone().addScaledVector(f, 0.31).addScaledVector(rt, 0.035).add(V(0, -0.03, 0)), p = gr.clone().lerp(hold, k), el = mid(-1, gr).lerp(e.clone().addScaledVector(rt, 0.2).addScaledVector(up, -0.42).addScaledVector(f, 0.12), k);
      const fing = p.clone().sub(el).normalize().lerp(up, 0.55 * k).normalize(), a = Math.PI * over, back = f.clone().negate().multiplyScalar(Math.cos(a)).addScaledVector(rt, Math.sin(a)); openHand(right, -1, p, el, fing, back.lerp(up, 1 - k), lerp(0.8, curl, k), lerp(0.7, 0.15, k));
    };
    let first = true; S.par((function* () { for (;;) { const dt = yield; if (!first) return; held(dt); } })());
    yield* S.wait(1.4); yield* S.fade(0, 3.4); yield* S.wait(2.2);
    yield* S.line("I'm on the bike.", 2); yield* S.wait(0.5);
    S.par((function* () { for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / 1.3); pitch = lerp(-0.95, -0.42, smooth(k)); turn = lerp(0, -0.1, smooth(k)); } })());
    for (; free < 1;) free = Math.min(1, free + (yield) / 1.2);
    yield* S.wait(0.8); for (; over < 1;) over = Math.min(1, over + (yield) / 1.1);
    for (let q = 0; q < 1.3;) { q += yield; curl = 0.1 + 0.75 * Math.sin(Math.PI * Math.min(1, q / 1.3)) ** 2; }
    yield* S.line('No cast.', 1.6); yield* S.wait(0.5);
    S.par((function* () { for (; over > 0;) over = Math.max(0, over - (yield) / 0.8); })());
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / 1.7); pitch = lerp(-0.42, 0.42, smooth(k)); turn = lerp(-0.1, 0.05, smooth(k)); free = 1 - smooth((k - 0.1) / 0.6); }
    yield* S.wait(0.5); yield* S.line("It's snowing.", 1.8); yield* S.wait(0.9);
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / 1.3); pitch = lerp(0.42, -0.1, smooth(k)); turn = lerp(0.05, 0, smooth(k)); }
    yield* S.wait(0.4); S.say('Awesome. Alright.', 2.4); yield* S.wait(1.1);

    // Out of his head and in behind him, and it is yours.
    const e0 = head(), s0 = Math.sin(b.heading), c0 = Math.cos(b.heading); first = false; left.hide(); right.hide(); bar.visible = false; D.show('ride'); D.pose(false, 0.02); D.host.near(false);
    const to = V(b.x - s0 * 5.4, Math.max(b.y + 2.35, height(b.x - s0 * 5.4, b.z - c0 * 5.4) + 1.1), b.z - c0 * 5.4), a0 = e0.clone().add(V(s0 * 3, -0.1, c0 * 3)), a1 = V(b.x + s0 * 1.6, b.y + 1.05, b.z + c0 * 1.6), start = e0.clone().add(V(-s0 * 0.5, 0.3, -c0 * 0.5));
    for (let k = 0; k < 1;) { const dt = yield; k = Math.min(1, k + dt / 1.5); D.pose(false, dt); S.look(start.clone().lerp(to, smooth(k)), a0.clone().lerp(a1, smooth(k)), 58); }
    const map = roundMap(S), cat = follow(), track = [], said = {}; D.buttons('ride'); D.chase(1);
    let s = 5, lost = 0, stuck = 0;
    for (;;) {
      const dt = yield, i = D.ride(dt); D.chase(dt); stuck = i.pedal > 0.2 && Math.hypot(b.vx, b.vz) < 0.4 ? stuck + dt : 0;      // (nose against a post, pushing)
      // How far down the way he is: it only ever goes on.
      let best = Infinity, bs = s; for (let q = Math.max(0, s - 12); q < Math.min(way.length, s + 26); q += 1) { const p = way.at(q), d = Math.hypot(p.x - b.x, p.z - b.z); if (d < best) { best = d; bs = q; } } s = bs;
      cat.step(dt, s); map.draw(dt, D); crowd.step(dt, s);
      const l = track.at(-1); if (!l || Math.hypot(l[0] - b.x, l[1] - b.z) > 0.35) track.push([+b.x.toFixed(2), +b.z.toFixed(2)]);
      lost = best > 45 ? lost + dt : 0;
      if (D.world.surfaceAt(b.x, b.z) === 'water' || lost > 5 || stuck > 2.5) { yield* S.cut(() => { const q = way.at(s + (stuck ? 4 : 0)); D.place(q.x, q.z, q.face); D.show('ride'); track.length = 0; lost = stuck = 0; }); continue; }
      const end = way.at(way.length); if (Math.hypot(end.x - b.x, end.z - b.z) < 4.5) break;
    }
    D.buttons(null); for (let q = 0; q < 1.6;) { const dt = yield; q += dt; D.ride(dt, { still: true }); D.chase(dt); cat.step(dt, way.length); map.draw(dt, D); }
    // The end of it is in the snow: the last of the way he came, up to the glass.
    const cut = track.findLastIndex((p, i) => i < track.length - 4 && Math.hypot(p[0] - b.x, p[1] - b.z) > 130); note('track', [...track.slice(Math.max(0, cut)), [84.2, -28.9], [84.45, -26.9]]);
    yield* S.fade(1, 0.9);

    // The cat: ahead of him, always, and if he falls behind it sits down in the road and waits.
    function follow() {
      const c = D.cat, w0 = way.at(17, 1); c.on = 'held'; c.at(w0.x, height(w0.x, w0.z), w0.z, w0.face + Math.PI); c.root.visible = true; let cs = 17, v = 0, idle = 0, side = 1, mew = 9, t = 0;
      return { step(dt, s) {
        t += dt; const lead = cs - s, want = lead < 9 && cs < way.length - 1.2 ? clamp((15 - lead) * 0.9, 2, 10) : lead < 16 && v > 0.5 && cs < way.length - 1.2 ? 4 : 0; v += clamp(want - v, -14 * dt, 12 * dt); if (v < 0.05) v = 0; cs = Math.min(way.length - 0.9, cs + v * dt);
        side = 0.9 * Math.sin(cs * 0.11); const p = way.at(cs, side), y = height(p.x, p.z); idle = v ? 0 : idle + dt; c.root.position.set(p.x, y + (v > 3 ? 0.07 * Math.abs(Math.sin(c.q.phase * 0.5)) : 0), p.z);
        const face = idle > 0.25 ? Math.atan2(b.x - p.x, b.z - p.z) : p.face; c.root.rotation.y += wrap(face - c.root.rotation.y) * Math.min(1, dt * 6); c.q.bound = v > 3 ? 1 : 0; c.step(dt, Math.min(v, 5.5), t);
        if (idle > 5 && (mew -= dt) < 0 && lead > 18) { mew = 9; D.meow(0.05); }
      } };
    }

    // Everybody, as they were when the lights went.
    function everybody() {
      const r = dice(6), F = [], on = (name, s, left, pose, turn = 0, more = {}) => { const p = way.at(s, left), g = statue(D, CROWD[name], p.x, p.z, p.face + turn, { pose, ...more }); g.s = s; g.snow = put(g, 'snow'); g.snow.grow(Math.min(1, 0.25 + s / 260)); F.push(g); return g; };
      const f = way.at(31, -7.5), fire = campfire(); fire.root.position.copy(ground(f.x, f.z)); fire.step(0, 0); S.add(fire.root);
      const ring = (name, a, d, pose) => { const g = statue(D, CROWD[name], f.x + d * Math.sin(a), f.z + d * Math.cos(a), a + Math.PI, { pose }); g.snow = put(g, 'snow'); g.snow.grow(0.3); F.push(g); };
      [['hedge', 'laugh'], ['soup', 'cheer'], ['halfwheel', 'laugh'], ['two_left_feet', 'sandwich'], ['mossy', 'wave'], ['quiet_please', 'hold'], ['snacks', 'laugh']].forEach(([n, p], i) => ring(n, i * 0.62 + 0.7, 2.4 + (i % 3) * 0.35, p));
      // The snowball that never got there.
      const A = on('lost_glove', 56, 3.6, 'cheer', Math.PI / 2), Z = on('tall_order', 56, 9.2, 'shrug', -Math.PI / 2), ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 1), WHITE), p = way.at(56, 7.9); ball.position.copy(ground(p.x, p.z, 1.5)); S.add(ball);
      const puff = [[0.13, 0.05], [0.22, -0.04], [0.3, 0.08], [0.36, 0]].map(([d, y], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022 - i * 0.003, 0), WHITE), q = way.at(56, 7.9 - d); m.position.copy(ground(q.x, q.z, 1.5 + y)); S.add(m); return m; });
      // One in the air: off a lump of snow at the side of the road, both wheels up, and there they have stayed.
      const air = (name, s, left, high, nose, lean, table = 0) => {
        const q = way.at(s, left), n = way.at(s + 3, left), C1 = D.cyclist(CROWD[name]); C1.go([[q.x, q.z], [n.x, n.z]], { v: 0.01 }); C1.line = null; Object.assign(C1.pose, { y: height(q.x, q.z) + high, pitch: nose, lean, table, foot: 0, stand: 1, steer: lean * 0.6, crank: 1.57, grounded: !high }); poseBike(C1.g, C1.pose, false, 0.02);
        if (high) { const k = way.at(s - 4.2, left), lip = new THREE.Mesh(new THREE.BufferGeometry(), WHITE), v = [], h = 0.75, w = 0.9, len = 2.6; const at = (x, y, z) => { const sn = Math.sin(k.face), cs = Math.cos(k.face), X = k.x + sn * z + cs * x, Z1 = k.z + cs * z - sn * x; return [X, height(X, Z1) + y, Z1]; }; const N = 6; for (let i = 0; i < N; i++) { const a = i / N, c = (i + 1) / N, ya = h * a * a, yc = h * c * c, za = (a - 1) * len, zc = (c - 1) * len; v.push(...at(-w, ya, za), ...at(w, ya, za), ...at(w, yc, zc), ...at(-w, ya, za), ...at(w, yc, zc), ...at(-w, yc, zc)); for (const e of [-1, 1]) { const q4 = [at(e * w, ya, za), at(e * w, yc, zc), at(e * w * 1.5, -0.1, zc), at(e * w * 1.5, -0.1, za)]; const o = e > 0 ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3]; for (const j of o) v.push(...q4[j]); } } v.push(...at(-w, h, 0), ...at(w, h, 0), ...at(w * 1.2, -0.1, 0.35), ...at(-w, h, 0), ...at(w * 1.2, -0.1, 0.35), ...at(-w * 1.2, -0.1, 0.35)); lip.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); lip.geometry.computeVertexNormals(); lip.material = WHITE.clone(); lip.material.side = THREE.DoubleSide; S.add(lip);
          for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02 + 0.03 * r(), 0), WHITE), q2 = way.at(s - 0.7 - 2.6 * r(), left + (r() - 0.5) * 0.7); m.position.copy(ground(q2.x, q2.z, high * (0.35 + 0.75 * r()))); S.add(m); } }
        return C1;
      };
      air('kenlord9000', 92, 3.4, 1.75, 0.28, 0.12, 0.3); air('probably_dave', 128, -2.6, 0, 0.02, 0.32);
      // A hello in the air that never landed, the queue for the gondola, somebody reading, a dance.
      const h1 = on('soup', 152, 4.2, 'cheer', Math.PI / 2), h2 = on('mossy', 152, 5.4, 'cheer', -Math.PI / 2); for (const [g, y] of [[h1, 0.34], [h2, 0.28]]) { g.g.position.y += y; }
      on('snacks', 214, 3.2, 'watch', -1.2); on('halfwheel', 217, 3.7, 'hips', -1.4); on('two_left_feet', 220, 3.4, 'shrug', -1.1);
      on('quiet_please', 292, -3.6, 'hold', 1.3); on('Guest 7', 330, 3.8, 'stand', -1.5);
      on('tall_order', 442, 4, 'cheer', -1.7); on('soup', 444.5, 5.2, 'laugh', -2.5); on('lost_glove', 446.5, 3.7, 'stretch', -1.2); on('hedge', 520, 4.1, 'wave', Math.PI - 0.4);
      const bus = P.busstop, d = statue(D, CROWD.onTime_44, bus.x, bus.z - 1.1, -Math.PI / 2, { pose: 'stride' }); d.snow = put(d, 'snow'); F.push(d);
      on('probably_dave', 690, -4, 'watch', 1.2);
      // Murph. He isn't stopped. He turns his head.
      const m = way.at(372, 3.4), M = D.folk({ ...warm(MADE.murph, 1), name: 'Murph' }, m.x, m.z, m.face - Math.PI / 2 - 0.35, { rest: 3 }); M.snow = put(M, 'snow'); M.snow.grow(0.8);
      const hi = [[31, 'Evening, all.'], [92, 'Nice.'], [520, 'Hey, hedge.'], [608, 'Evening, onTime.']]; let i = 0;
      return { step(dt, s) {
        if (i < hi.length && s > hi[i][0] - 5) { S.say(hi[i][1], 2); i++; }
        const q = Math.hypot(b.x - M.want.x, b.z - M.want.z); M.see(q < 34 ? V(b.x, b.y + 1.5, b.z) : null);
      } };
    }
  }
  // ---- The window. One candle, and somebody asleep. ----
  function* window1() {
    S.dark = 1; const W = storm(0.8), h = house(), o = h ? h.g : null, at = (x, y, z) => o ? o.localToWorld(V(x, y, z)) : V(P.home.x - x, height(P.home.x, P.home.z) + y, P.home.z - z), dir = (x, y, z) => V(-x, y, -z);
    const q = at(0.95, 0, 4.3); D.place(q.x, q.z, 0.35); D.show('stand'); D.pose(false, 0.02); b.x = P.home.x; b.z = P.home.z - 5; W.blow = 0.3;
    h?.g.userData.light?.({ lamp: 0, screen: 0, kitchen: 0 });
    // Him, as he is in there: on his arms on the desk, the cast on, in front of a dead screen; and the cat, which was out here a moment ago.
    const him = buildRagdoll({ ...D.HIS, kit: { ...D.HIS.kit, head: 'none' } }), T = 1.24, J = { pelvis: [-0.42, 0.98, 0.92], neck: [-0.5, 1.36, 1.27], head: [-0.53, 1.352, 1.45], shoulderL: [-0.31, 1.33, 1.24], shoulderR: [-0.69, 1.33, 1.24], elbowL: [-0.14, 1.285, 1.45], handL: [-0.36, 1.28, 1.62], elbowR: [-0.86, 1.285, 1.4], handR: [-0.8, 1.285, 1.6], hipL: [-0.32, 0.98, 0.95], hipR: [-0.52, 0.98, 0.95], kneeL: [-0.28, 0.99, 1.35], kneeR: [-0.56, 0.99, 1.35], footL: [-0.28, 0.56, 1.3], footR: [-0.56, 0.56, 1.3] };
    let t = 0, lift = 0; const doze = n => { const [x, y, z] = J[n], up = /neck|shoulder|head/.test(n) ? 0.006 * Math.sin(t * 1.15) : 0; return at(x, y + up, z).toArray(); }; S.add(him);
    const cast = createArm(D.scene, { s: -1, cast: true }), mine = createArm(D.scene, { s: -1, bare: false }); S.add(cast.root); S.add(mine.root); mine.root.visible = false; him.userData.sides[1].fore.visible = him.userData.sides[1].hand.visible = false;
    const cat = D.cat; cat.on = 'held'; const c = at(0.03, T, 1.76); cat.at(c.x, c.y, c.z, Math.PI + 0.25); cat.root.scale.setScalar(0.85); S.later(() => cat.root.scale.setScalar(1));
    const wax = solid([[C(0.017, 0.019, 0.12, 10), 0xf1e8d2, 0, 0.075, 0], [C(0.055, 0.045, 0.016, 14), 0xb8862f, 0, 0.008, 0]]), flame = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 8).translate(0, 0.025, 0), new THREE.MeshBasicMaterial({ color: 0xffd58a, toneMapped: false, fog: false })), glow = new THREE.PointLight(0xffa552, 2.4, 6, 1.4), k0 = at(-1.0, 1.24, 2.03);
    wax.position.copy(k0); flame.position.copy(k0).y += 0.14; glow.position.copy(k0).add(dir(0.05, 0.2, -0.05)); S.add(wax); S.add(flame); S.add(glow); const halo = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: softly(), color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); halo.position.copy(flame.position).y += 0.025; halo.scale.setScalar(0.42);
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshBasicMaterial({ map: softly(), color: 0xdfe9f5, transparent: true, opacity: 0, depthWrite: false })); mist.position.copy(at(-0.42, 1.52, 2.335)); mist.rotation.y = Math.PI; S.add(mist);
    S.par((function* () { for (;;) {
      const dt = yield; t += dt; poseRagdoll(him, doze); cat.step(dt, 0, t); cat.q.headYaw = 0.15 * Math.sin(t * 0.4);
      const cy = T + 0.052 + 0.085 * smooth(lift); cast.set(at(-0.83, cy + 0.01, 1.68), at(-0.88, T + 0.05 + 0.03 * lift, 1.4), 0.3, 1);
      const f = 0.9 + 0.07 * Math.sin(t * 9) + 0.05 * Math.sin(t * 21.3); glow.intensity = 2.4 * f; halo.material.opacity = 0.5 * f; flame.scale.set(1.2, 1.3 * f, 1.2); mist.material.opacity = 0.16 * Math.max(0, Math.sin(t * 1.25));
    } })()); poseRagdoll(him, doze);
    // Across the yard to it, and up to the glass.
    const e0 = at(1.2, 1.75, 7.6), e1 = at(-0.5, 1.67, 3.02), a0 = at(-0.6, 1.6, 2.2), a1 = at(-0.6, 1.36, 1.55); D.host.near(true); S.look(e0, a0, 50);
    S.par(S.fade(0, 1.6)); let step = 0; for (let k = 0; k < 1;) { const dt = yield; k = Math.min(1, k + dt / 6.5); const s = smooth(k), e = e0.clone().lerp(e1, s), v = 4 * k * (1 - k); e.y += 0.022 * v * Math.abs(Math.sin(k * 21)); if ((step += dt * v) > 0.62) { step = 0; sound.tone({ type: 'triangle', freq: 190, to: 90, len: 0.13, vol: 0.05, noise: 1 }); } S.look(e, a0.clone().lerp(a1, s), lerp(50, 44, s)); }
    yield* S.wait(2.6);
    // His hand on the glass. In there, the cast lifts off the desk; he takes his away and it lies down again; and again.
    let on = 0; const palm = at(-0.3, 1.5, 2.36), low = at(-0.05, 0.9, 2.85);
    const reach = k => { const s = smooth(k), p = low.clone().lerp(palm, s); openHand(mine, -1, p, p.clone().add(dir(0.17, -0.27, 0.22)), dir(-0.12, 1, -0.05).normalize(), dir(0.06, 0.05, 1).normalize(), lerp(0.4, 0.04, s), 0.1); };
    yield* S.hold('Put a hand on the glass', 1.1, k => { on = k; reach(k); }); on = 1; reach(1); sound.tone({ type: 'sine', freq: 240, to: 150, len: 0.09, vol: 0.05 });
    // Where it was, it leaves its print (handprint): there while his hand is off it, and there when he wakes.
    const print = S.add(handprint()); print.position.copy(at(-0.3, 1.5, 2.347)); print.rotation.set(0, Math.PI, 0.12); S.par((function* () { for (;;) { print.material.opacity = 0.6 * smooth((1 - on) / 0.3); yield; } })()); print.material.opacity = 0;
    for (; lift < 1;) lift = Math.min(1, lift + (yield) * 1.5);
    yield* S.wait(0.8); for (; on > 0.55;) { const dt = yield; on -= dt * 1.1; reach(on); lift = smooth((on - 0.55) / 0.45); }
    yield* S.wait(0.7); for (; on < 1;) { const dt = yield; on = Math.min(1, on + dt * 1.3); reach(on); lift = smooth((on - 0.55) / 0.45); }
    yield* S.wait(0.9); S.say('...What?', 1.1); yield* S.wait(0.85);
    S.dark = 1; S.say(''); sound.snap(); W.blow = 0; yield* S.wait(1.6);
  }
  return [{ id: 'ride', run: ride }, { id: 'window', run: window1 }, ...after(D)];
}

// The map there is: round, black, him in the middle of it, and one light. Up is the way he is looking.
function roundMap(S) {
  const c = document.createElement('canvas'), k = 2, n = 170 * k; c.width = c.height = n; c.style.cssText = 'position:absolute;right:16px;bottom:16px;width:170px;height:170px;border-radius:50%;box-shadow:0 0 0 2px #f7f1e333;opacity:0;transition:opacity 2.5s'; S.root.prepend(c); S.later(() => c.remove()); setTimeout(() => { c.style.opacity = 1; }, 60);
  const x = c.getContext('2d'); let t = 0;
  return { draw(dt, D) {
    t += dt; const { P, b, cam, aim } = D, up = Math.atan2(aim.x - cam.x, aim.z - cam.z), d = Math.hypot(P.home.x - b.x, P.home.z - b.z), a = -wrap(Math.atan2(P.home.x - b.x, P.home.z - b.z) - up), r = Math.min(58, 6 + d * 0.42) * k, hx = n / 2 + Math.sin(a) * r, hy = n / 2 - Math.cos(a) * r;
    x.fillStyle = '#07090d'; x.fillRect(0, 0, n, n);
    const g = x.createRadialGradient(hx, hy, 0, hx, hy, 40 * k), f = 0.9 + 0.1 * Math.sin(t * 7) * Math.sin(t * 3.1); g.addColorStop(0, `rgba(255,196,110,${0.75 * f})`); g.addColorStop(0.2, `rgba(255,170,80,${0.28 * f})`); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    x.fillStyle = '#ffe2ae'; x.beginPath(); x.arc(hx, hy, 3.4 * k, 0, 7); x.fill();
    x.font = `600 ${13 * k}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f7f1e3'; x.fillText('Home', clamp(hx, 34 * k, n - 34 * k), hy + (hy > n * 0.72 ? -14 : 14) * k);
    x.save(); x.translate(n / 2, n / 2); x.rotate(-wrap(b.heading - up)); x.fillStyle = '#f7f1e3'; x.beginPath(); x.moveTo(0, -7 * k); x.lineTo(5 * k, 6 * k); x.lineTo(0, 3 * k); x.lineTo(-5 * k, 6 * k); x.fill(); x.restore();
  } };
}

// A soft round nothing, white in the middle: breath on glass, the glow about a flame.
const softly = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#fff8'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
