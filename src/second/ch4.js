// Chapter four of Second Best Day Ever, "Nobody home". He asks for a town and gets one the way a kid would draw it, with nobody in it: a lamp, a
// door and a bench to mend, and a sun to pull down so that the lamp has something to do. A smoke on the step, over the street from everybody. A line
// typed, and most of it taken back. Forty of the same man. Then the second try, and Murph. What happens and why is in docs/story.md; the towns are
// ch4town.js, walking and riding little.js, his room home.js. Loads no world.
import * as THREE from 'three';
import { normalise } from '../catalogue.js';
import { person, live, act } from '../peopleMesh.js';
import { createSmoke } from '../smoke.js';
import { kenModel } from '../kenMesh.js';
import { HIS_BIKE, HIS, FLOOR, openHome } from './home.js';
import { MADE, TOWN, TRAVELER } from './cast.js';
import { note } from './save.js';
import { ease } from './stage.js';
import { B, C, solid, sign, lighter, broom, mug, theCat, createArm, bloop, meow, squeak } from './props.js';
import { lostGlove } from './glove.js';
import { V, lerp, clamp, wrapA, inTurn, openLittle, arrowOver, rideKit, walkKit, getAbout, catIn, flatly } from './little.js';
import { LAMP, DOOR, BENCH, SQUARE, GATE, EDGE, ground, boxTown, realTown, streetLamp, loneDoor, woodBench, hammer } from './ch4town.js';

const PI = Math.PI;
export const LINES = ['and let me ride my bike in there and let me play kendama', 'let me build bikes in the game', 'I want to be a fix-it guy in a town. I want the town to exist', 'just fill the world with people'];
const ALL = 'fill the world with people who have all these same interests', KEPT = 'fill the world with people';

export const play = how => inTurn(how, [{ ids: ['type'], play: before }, { ids: ['town'], play: nobody }, { ids: ['smoke', 'line'], play: night }, { ids: ['forty'], play: forty }, { ids: ['again'], play: again }, { ids: ['people'], play: people }]);

// The town, small, on the screen on his desk. men: forty of them in it.
function drawTown(l, men = 0) {
  const x = l.screen.ctx, box = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); x.strokeStyle = '#2a2d3a'; x.lineWidth = 6; x.strokeRect(a, b, w, h); };
  x.fillStyle = '#8ec5ff'; x.fillRect(0, 0, 1024, 672); x.fillStyle = '#5cc45f'; x.fillRect(0, 430, 1024, 242); x.fillStyle = '#b9a182'; x.beginPath(); x.moveTo(440, 672); x.lineTo(500, 430); x.lineTo(540, 430); x.lineTo(640, 672); x.fill();
  x.fillStyle = '#ffd91a'; x.beginPath(); x.arc(890, 110, 62, 0, 7); x.fill(); x.strokeStyle = '#ffb01a'; x.lineWidth = 12; for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.beginPath(); x.moveTo(890 + 78 * Math.cos(a), 110 + 78 * Math.sin(a)); x.lineTo(890 + 108 * Math.cos(a), 110 + 108 * Math.sin(a)); x.stroke(); }
  for (const [a, w, h, c, word] of [[40, 190, 210, '#d9593d', 'HOUSE'], [270, 170, 170, '#f4d35e', 'BREAD'], [600, 170, 190, '#7fb7d6', 'HOUSE'], [810, 180, 160, '#3f9a90', 'BIKES']]) { box(a, 470 - h, w, h, c); for (const s of [0.2, 0.62]) { box(a + w * s, 470 - h + 70, 34, 34, '#bfe6ff'); } x.fillStyle = '#2a2d3a'; x.font = '700 34px "Marker Felt", "Comic Sans MS", cursive'; x.textAlign = 'center'; x.fillText(word, a + w / 2, 470 - h + 46); x.textAlign = 'left'; }
  for (let i = 0; i < men; i++) { const a = 330 + (i % 10) * 40, b = 500 + Math.floor(i / 10) * 36; x.fillStyle = '#efe6d0'; x.fillRect(a, b, 12, 18); x.fillStyle = '#c98d64'; x.beginPath(); x.arc(a + 6, b - 5, 6, 0, 7); x.fill(); x.fillStyle = '#8a7a58'; x.fillRect(a, b + 18, 12, 14); }
  l.screen.texture.needsUpdate = true;
}
// The controller picked up with the town on the screen, not the green square.
function* intoTown(H, l, arm, cast, men = 0) { H.S.par((function* () { yield; drawTown(l, men); })()); yield* H.pickUp(l, arm, cast); }

// ---------------------------------------------------------------- the desk, a clear cold afternoon
async function before(how) {
  const H = openHome({ season: 'winter', clear: true, friend: { shoes: 'in', note: 'there is\na sun\noutside too' }, how }), { S } = H;
  H.light([-0.75, 0.42, -0.62], [0, 0.6, 0], 4.2, 3.2);                     // low, and straight in at the window
  await H.run([{ id: 'type', *run() { const { l, arm, cast } = yield* H.prompt(LINES[2], { lines: LINES.slice(0, 2), wait: 3.4, play: false }); yield* intoTown(H, l, arm, cast); void S; } }], how.from, how.each);
}

// Somebody standing or walking about in a set: want as peopleMesh.js has it. go(x, z, speed) walks them there.
function folkIn(S, who, x, z, face = 0, more = {}) {
  const me = person(who), F = { me, want: { x, y: 0, z, face, rest: 0, ...more }, to: null, speed: 1.4, busy: null,
    go(a, b, v = 1.4) { F.to = [a, b]; F.speed = v; }, do(name, to) { act(me, name, to); }, near: (p, d) => Math.hypot(p.x - F.want.x, p.z - F.want.z) < d,
    hand: (i, v) => me.localToWorld(v.copy(me.userData.life.hands[i] ?? V(0, 1, 0))),
    step(dt) { const w = F.want; if (F.to) { const dx = F.to[0] - w.x, dz = F.to[1] - w.z, d = Math.hypot(dx, dz), s = Math.min(d, F.speed * dt); if (d < 0.05) F.to = null; else { w.x += dx / d * s; w.z += dz / d * s; w.face = Math.atan2(dx, dz); } } F.busy?.(dt); live(me, dt, w); } };
  S.scene.add(me); S.later(() => me.removeFromParent()); F.step(0.016); return F;
}
// His hand, or anybody's, on a place in the world: what `hands` wants.
const reach = (w, k, p) => { const dx = p.x - w.x, dz = p.z - w.z, s = Math.sin(w.face), c = Math.cos(w.face); return [(c * dx - s * dz) / k, (p.y - (w.y ?? 0)) / k, (s * dx + c * dz) / k]; };

// ---------------------------------------------------------------- the town with nobody in it
async function nobody(how) {
  const L = openLittle({ settings: how.settings, leave: how.leave, near: 20, far: 76 }), { S, scene, camera, sound, input, ticks } = L, T = boxTown(scene, camera), things = [];
  L.camera.far = 420; L.camera.updateProjectionMatrix();
  // Three jumps on the way in, since a kid drew the street: [x, z, which way it goes]. Up 15 ft of it, and off the end.
  const JUMPS = [[62, -68.1, 24, 6], [15, -57.1, 23, 6], [-32, -47, 24, 4]].map(([x, z, a, b]) => ({ x, z, dx: -a / Math.hypot(a, b), dz: b / Math.hypot(a, b) })), UP = 4.6, HIGH = 1.15, HALF = 1.6;
  const rise = (x, z) => { for (const j of JUMPS) { const u = (x - j.x) * j.dx + (z - j.z) * j.dz, w = (x - j.x) * j.dz - (z - j.z) * j.dx; if (Math.abs(w) < HALF && u > 0 && u < UP + 0.5) return u < UP ? HIGH * (u / UP) ** 1.35 : HIGH * (1 - (u - UP) / 0.5); } return 0; };
  const flat = ground([...T.trees, [LAMP.x, LAMP.z, 0.2], [DOOR.x, DOOR.z, 0.55], [BENCH.x - 0.45, BENCH.z, 0.4], [BENCH.x + 0.45, BENCH.z, 0.4]]), world = { ...flat, height: rise };
  for (const j of JUMPS) {
    const face = Math.atan2(j.dx, j.dz), side = new THREE.Shape(), out = [], MARK = 0x2a2d3a, n = 8, at = (w, y, u) => [w, y, u]; side.moveTo(0, 0); for (let i = 1; i <= n; i++) side.lineTo(UP * i / n, HIGH * (i / n) ** 1.35); side.lineTo(UP + 0.5, 0); side.closePath();
    out.push([new THREE.ExtrudeGeometry(side, { depth: HALF * 2, bevelEnabled: false }).rotateY(-PI / 2).translate(HALF, 0, 0), 0xe08a3c]);
    for (const w of [-HALF, HALF]) { for (let i = 0; i < n; i++) { const a = at(w, HIGH * (i / n) ** 1.35, UP * i / n), b = at(w, HIGH * ((i + 1) / n) ** 1.35, UP * (i + 1) / n), l = Math.hypot(b[1] - a[1], b[2] - a[2]); out.push([B(0.1, 0.1, l + 0.06), MARK, w, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, -Math.atan2(b[1] - a[1], b[2] - a[2]), 0, 0]); } out.push([B(0.1, HIGH, 0.1), MARK, w, HIGH / 2, UP + 0.1], [B(0.1, 0.1, UP), MARK, w, 0.05, UP / 2]); }
    out.push([B(HALF * 2, 0.1, 0.1), MARK, 0, HIGH, UP]); for (const k of [0.3, 0.52, 0.74]) for (const w of [-1, 1]) { const y = HIGH * k ** 1.35 + 0.03; out.push([B(0.12, 0.02, 0.75), 0xf7f1e3, w * 0.24, y, UP * k, -Math.atan2(HIGH * 1.35 * k ** 0.35, UP), -w * 0.75, 0]); }
    out.push([B(0.1, 2.1, 0.1), MARK, HALF + 0.75, 1.05, 0.2]); const g = flatly(out, T.mat); g.position.set(j.x, 0, j.z); g.rotation.y = face; scene.add(g);
    const word = sign('JUMP', 1.7, 0.72, { fg: '#2a2d3a', bg: '#ffd91a', font: '700 {}px "Marker Felt", "Comic Sans MS", "Segoe Print", cursive' }); word.position.set(HALF + 0.75, 2.1, 0.13); word.rotation.set(0, PI, 0.05); g.add(word); T.words.push(word);
  }
  const lamp = streetLamp(T.mat), door = loneDoor(T.mat), bench = woodBench(T.mat), tool = hammer(T.mat); for (const [o, p] of [[lamp, LAMP], [door, DOOR], [bench, BENCH]]) { o.root.position.set(p.x, 0, p.z); scene.add(o.root); } void things; const glove = lostGlove(); glove.position.set(0.05, 0.222, -0.17); glove.rotation.y = 2.6; lamp.root.add(glove);
  // Behind the door: the part of the paper he hadn't got to.
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 2.14), new THREE.MeshBasicMaterial({ color: 0xfdfcf6, fog: false })); paper.position.set(0, 1.12, 0.03); paper.rotation.y = PI; door.root.add(paper);
  const R = rideKit(L, { build: normalise({ ...HIS_BIKE, kickstand: 'greenfield-sk2' }), world, edge: EDGE }), W = walkKit(L, { world, edge: EDGE }), G = getAbout(L, R, W), cat = catIn(L, world), arrow = arrowOver(L); S.me = () => G.at(); S.about = G;
  let evening = 0; ticks.push(dt => { T.step(dt); lamp.rays.lookAt(camera.position); });
  const k = W.me.userData.life.k, hand = p => reach(W, k, p);

  function* town() {
    const done = { lamp: false, door: false, bench: false }; evening = 0; T.place(0.92); T.evening(0, L); lamp.lean(1); lamp.seat(0); lamp.on(false); lamp.dark(0); door.open(0); paper.visible = false; bench.board(0); bench.nails.forEach(n => { n.visible = false; });
    door.leaf.position.set(0.3, 0.04, -0.7); door.leaf.rotation.set(-PI / 2 + 0.02, 0, 0);
    S.done = done; S.town = { T, L, lamp, door, bench };
    const list = () => S.count([['lamp', 'The lamp'], ['door', 'The door'], ['bench', 'The bench']].map(([id, name]) => done[id] ? `<div style="color:#ffe27a">✓ ${name}</div>` : `<div>☐ ${name}</div>`).join(''));
    let held = false; S.par((function* () { for (; ;) { const dt = yield; if (held) W.pose(dt); } })());
    const watch = () => G.at();
    cat.put(LAMP.x + 1.6, LAMP.z - 1.4, 1); S.par((function* () { for (; ;) cat.step(yield, watch()); })());
    S.later(() => { G.stop(); arrow.over(null); arrow.lead(null); tool.removeFromParent(); W.hands = null; W.look = null; W.more = {}; T.sky.visible = true; });
    // Held: he is put down somewhere, and the camera and the buttons are the scene's.
    const hold = (x, z, face) => { L.controls(null); S.hint(); L.fresh(); L.goal(''); arrow.over(null); arrow.lead(null); G.R.show(G.R.bare.visible ? 'off' : 'none'); W.put(x, z, face); W.show(true); W.hands = W.look = null; W.more = {}; held = true; };
    const free = () => { held = false; W.hands = W.look = null; W.more = {}; W.pose(0.016); L.controls('walk'); W.cut(); L.fresh(); list(); };
    const seen = () => [camera.position.clone(), camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(6)), camera.fov];
    const tick = () => { sound.tone({ type: 'triangle', freq: 660, to: 990, len: 0.16, vol: 0.05 }); input.rumble(0.3, 0.4, 120); };

    // ---- The lamp ----
    function* mendLamp() {
      const head = () => lamp.post.localToWorld(V(0, 2.62, 0)), h = head(), s0 = seen();
      hold(h.x + 0.12, h.z - 0.62, 0); W.look = [h.x, h.y, h.z];
      const a = [V(h.x - 1.05, 1.75, h.z - 1.0), V(h.x + 0.1, h.y - 0.05, h.z - 0.1), 46];
      yield* S.shot(s0, a, 1.1);
      // The bulb, round and round.
      let inn = 0, was = 0, turn = 0; lamp.seat(0); L.controls('walk'); S.hint(S.btn('stick', 'Screw it in')); let u = input.using;
      for (; inn < 1;) {
        const dt = yield, x = input.stick.x, dir = Math.abs(x) > 0.5 ? Math.sign(x) : 0; if (u !== input.using) { u = input.using; S.hint(S.btn('stick', 'Screw it in')); }
        if ((dir && dir !== was) || input.press) { inn = Math.min(1, inn + 0.17); squeak(sound, 0.7 + inn * 0.7, 0.012); sound.ratchet(); input.rumble(0.1, 0.25, 50); if (dir) was = dir; } S.fill(inn);
        turn += (inn * 9 - turn) * Math.min(1, dt * 9); lamp.bulb.rotation.y = turn; lamp.seat(turn / 9); const p = lamp.bulb.localToWorld(V(0, 0.12, 0)); p.x += 0.02 * Math.sin(turn * 2); W.hands = [hand(p), hand(lamp.post.localToWorld(V(0, 2.2, 0)))];
      }
      S.hint(); L.controls(null); sound.tock(); lamp.seat(1); yield* S.wait(0.35);
      // Up.
      const under = q => { const s = lerp(1.75, 0.5, q), lean = 0.98 * (1 - q); W.x = LAMP.x - s - 0.28; W.z = LAMP.z - 0.05; W.face = PI / 2; const y = Math.min(1.45, s / Math.max(0.05, Math.tan(lean))), x = LAMP.x - Math.min(s, y * Math.tan(lean)); W.hands = [hand(V(x, y, LAMP.z - 0.05)), hand(V(x + 0.03, Math.max(0.9, y - 0.26), LAMP.z + 0.05))]; W.look = [LAMP.x - 1, 1.4 + q * 1.3, LAMP.z]; W.more = { squat: 0.35 * (1 - q) }; };
      under(0); W.pose(0.016); const b = [V(LAMP.x - 1.3, 1.25, LAMP.z - 4.6), V(LAMP.x - 1.0, 1.35, LAMP.z), 46]; yield* S.shot(a, b, 0.9);
      let creak = 0; yield* S.hold('Hold to push it up', 1.6, (q, dt) => { const e = ease(q); lamp.lean(1 - e); under(e); if ((creak -= dt) < 0 && S.on) { creak = 0.24 + Math.random() * 0.2; squeak(sound, 0.35 + 0.3 * q, 0.014); } }, 0.5);
      lamp.lean(0); sound.thunk(); input.rumble(0.7, 0.4, 160); W.more = {}; W.hands = null; W.look = [LAMP.x, 2.7, LAMP.z]; yield* S.wait(0.5);
      sound.click(); lamp.on(true); lamp.rays.visible = false; yield* S.shot(b, [V(LAMP.x - 2.0, 1.55, LAMP.z - 2.3), V(LAMP.x - 0.1, 2.35, LAMP.z), 44], 1.3); yield* S.wait(0.5);
      yield* S.line('Is it on?', 1.6); yield* S.wait(0.3);
      // The sun, then, from his own eyes, with his own hand.
      const arm = createArm(scene, { s: -1, bare: true }); S.add(arm.root); arm.hide(); T.place(0.8, -PI / 2);
      const eye = V(LAMP.x + 3.4, 1.64, LAMP.z - 0.75), far0 = scene.fog.far, dir = V(0, 0, 0), sunward = (el = T.el, az = T.az) => dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      yield* S.fade(1, 0.25); W.show(false); held = false; G.R.show('none');
      const gaze = (el, up = 0) => { const e = clamp(el * 0.62 + 0.03, 0.06, 0.6) + up; return [eye, V(eye.x - Math.cos(e) * 5, eye.y + Math.sin(e) * 5, eye.z), 62]; };
      S.look(...gaze(0.1)); yield* S.fade(0, 0.25); yield* S.shot(gaze(0.1), gaze(0.8), 1.3); yield* S.wait(0.3);
      const held = S.tapped(); let got = 0, q = 0, shown = 0, notch = 0, letGo = 0, idle = 0; const R1 = 0.6;
      const paw = () => { const g = ease(got) * (1 - ease(letGo)), p = eye.clone().addScaledVector(sunward(), R1); p.y -= 0.05 + 0.42 * (1 - g); p.z -= 0.034; const rr = R1 * 18 / 300 + 0.004; arm.grip(p, V(eye.x - 0.12, eye.y - 0.36 + 0.1 * T.el, eye.z - 0.32), V(0, 0.25, -1).normalize(), rr, lerp(0.15, 0.56, g)); };
      S.par((function* () { for (; got < 1;) { got = Math.min(1, got + (yield) * 1.5); paw(); } sound.tock(); input.rumble(0.3, 0.3, 80); })()); yield* S.until(() => got >= 1);
      L.controls('walk'); S.hint(S.btn('back', 'Pull it down')); u = input.using;
      for (; shown < 0.93;) {
        const dt = yield, y = Math.max(-input.stick.y, held(dt) ? 0.8 : 0); if (u !== input.using) { u = input.using; S.hint(S.btn('back', 'Pull it down')); }
        q = clamp(q + Math.max(0, y) * dt * 0.28, 0, 1); const n = Math.floor(q * 16); if (n !== notch) { notch = n; sound.ratchet(); sound.tone({ type: 'sine', freq: 150 - n * 4, to: 90, len: 0.12, vol: 0.05 }); input.rumble(0.25, 0.5, 60); if (n > 1) S.hint(); idle = 0; } if ((idle += dt) > 2.5) { idle = -1e9; S.hint(S.btn('back', 'Pull it down')); }
        shown += (Math.min(1, n / 16 + 0.012 * Math.sin(L.t * 9)) - shown) * Math.min(1, dt * 14); const s = clamp(shown);
        T.place(lerp(0.8, -0.02, s)); evening = s; T.evening(s, L); lamp.dark(ease((s - 0.5) / 0.45)); lamp.rays.visible = s > 0.5; lamp.rays.scale.setScalar(ease((s - 0.5) / 0.3)); scene.fog.far = lerp(far0, 100, ease(s * 1.6)); paw(); S.look(...gaze(T.el));
      }
      // The last of it goes by itself.
      L.controls(null); S.hint(); for (let e = 0; e < 1;) { const dt = yield; e = Math.min(1, e + dt / 0.9); letGo = e; T.place(lerp(0.037, -0.16, ease(e))); evening = lerp(0.93, 1, e); T.evening(evening, L); lamp.dark(ease((evening - 0.5) / 0.45)); paw(); S.look(...gaze(0.037)); }
      arm.hide(); lamp.dark(1); lamp.rays.scale.setScalar(1); bloop(sound, 0.03); yield* S.wait(1.2);
      yield* S.shot(gaze(0.037), [eye, V(LAMP.x, 2.4, LAMP.z), 48], 1.4); yield* S.wait(0.8);
      // Him, the lamp, and all that evening.
      yield* S.fade(1, 0.35); hold(LAMP.x + 1.5, LAMP.z - 0.9, -PI / 2 - 0.4); W.look = [LAMP.x, 2.6, LAMP.z]; W.more = { rest: 3 }; cat.put(LAMP.x + 5, LAMP.z + 1.5, -1.5); cat.to = { x: LAMP.x + 0.75, z: LAMP.z + 0.55 }; G.R.show('off');
      S.look([LAMP.x + 6.5, 1.0, LAMP.z - 9.5], [LAMP.x + 0.4, 2.7, LAMP.z], 50); yield* S.fade(0, 0.35); yield* S.shot([V(LAMP.x + 6.5, 1.0, LAMP.z - 9.5), V(LAMP.x + 0.4, 2.7, LAMP.z), 50], [V(LAMP.x + 7.6, 1.2, LAMP.z - 11), V(LAMP.x + 0.4, 3.4, LAMP.z), 52], 3.4); scene.fog.far = 80;
      done.lamp = true; tick(); W.look = null; free(); cat.to = null;
    }

    // ---- The door ----
    function* mendDoor() {
      const D0 = V(DOOR.x, 0, DOOR.z), s0 = seen(); hold(D0.x + 0.15, D0.z - 3.1, 0); W.more = { squat: 1 };
      const a = [V(D0.x + 2.7, 1.5, D0.z - 4.3), V(D0.x, 0.75, D0.z - 1.3), 48], leaf = door.leaf, tip = y => leaf.localToWorld(V(0.62, y, 0)), tip2 = y => leaf.localToWorld(V(0.28, y, 0));
      const lift = q => { const e = ease(q), th = -PI / 2 * (1 - e) - 0.02 * e; leaf.rotation.set(th, 0, 0); leaf.position.set(0.3, 0.04 + 0.05 * e, lerp(-0.7, -0.34, e)); leaf.updateWorldMatrix(true, false); const y = lerp(2.0, 1.15, e); W.z = D0.z - lerp(3.1, 0.92, e); W.x = D0.x + 0.3; W.more = { squat: 1 - ease(q * 1.6) }; W.hands = [hand(tip2(y)), hand(tip(y))]; W.look = [D0.x, 1.2, D0.z]; };
      lift(0); yield* S.shot(s0, a, 1.1);
      yield* S.hold('Hold to lift it', 1.2, q => lift(q), 0.6); sound.tock(); lift(1);
      // Onto its pins: along with the stick, and down.
      const b = [V(D0.x + 1.55, 1.62, D0.z - 2.7), V(D0.x - 0.2, 1.05, D0.z), 48]; let x = 0.3, off = 0; yield* S.shot(a, b, 0.7); L.controls('walk');
      const hint = near => L.tell(near ? L.say('go', 'Let it down') : S.btn('stick', 'Line it up'));
      for (; ;) {
        const dt = yield; x = clamp(x - input.stick.x * dt * 0.42, -0.4, 0.5); off = x + 0.025 * Math.sin(L.t * 2.1); leaf.position.x = off; leaf.rotation.z = 0.015 * Math.sin(L.t * 2.1); leaf.updateWorldMatrix(true, false); W.x += (D0.x + off - W.x) * Math.min(1, dt * 6); W.hands = [hand(tip2(1.15)), hand(tip(1.15))];
        const near = Math.abs(off) < 0.1; hint(near); if (input.press) { if (near) break; sound.bonk(); input.rumble(0.3, 0.1, 80); }
      }
      S.hint(); L.fresh(); L.controls(null); const p0 = leaf.position.clone(); for (let e = 0; e < 1;) { e = Math.min(1, e + (yield) * 3.4); leaf.position.lerpVectors(p0, V(0, 0, 0), ease(e)).y += 0.06 * Math.sin(PI * e); leaf.rotation.set(-0.02 * (1 - e), 0, 0); leaf.updateWorldMatrix(true, false); W.hands = [hand(tip2(1.15)), hand(tip(1.15))]; }
      leaf.position.set(0, 0, 0); leaf.rotation.set(0, 0, 0); sound.thunk(); input.rumble(0.6, 0.4, 130); yield* S.wait(0.3); W.hands = null; yield* S.wait(0.35);
      // And open.
      yield* S.press('Open it'); paper.visible = true; W.x = D0.x - 0.12; W.hands = [null, hand(V(D0.x + 0.37, 1.0, D0.z - 0.09))]; yield* S.wait(0.3); squeak(sound, 0.55, 0.02); const c = [V(D0.x + 1.0, 1.75, D0.z - 3.4), V(D0.x, 1.1, D0.z), 46];
      S.par(S.shot(b, c, 1.7)); for (let e = 0; e < 1;) { e = Math.min(1, e + (yield) / 1.3); door.open(ease(e)); if (e > 0.5) W.hands = null; W.x = D0.x - 0.12 - 0.62 * ease(e * 1.4 - 0.4); } W.look = [D0.x, 1.4, D0.z + 3];
      yield* S.wait(1.4); cat.put(D0.x + 2.6, D0.z - 2.2, -1); cat.to = { x: D0.x + 0.75, z: D0.z - 0.75 }; yield* S.shot(c, [V(D0.x + 0.35, 1.55, D0.z - 2.1), V(D0.x, 1.2, D0.z), 40], 3); yield* S.wait(0.5); meow(sound, 0.04, 1.1); yield* S.wait(0.7);
      yield* S.wait(0.4); for (let e = 0; e < 1;) { e = Math.min(1, e + (yield) / 0.8); door.open(1 - ease(e)); } paper.visible = false; sound.thunk();
      yield* S.wait(0.5); done.door = true; tick(); W.look = null; W.x = D0.x - 0.5; W.z = D0.z - 1.3; free(); cat.to = null;
    }

    // ---- The bench ----
    function* mendBench() {
      const P = V(BENCH.x, 0, BENCH.z), s0 = seen(), a = [V(P.x + 2.1, 1.25, P.z + 2.5), V(P.x - 0.05, 0.45, P.z + 0.25), 46]; hold(P.x + 0.35, P.z + 1.55, PI); W.more = { squat: 1 }; W.look = [P.x, 0.4, P.z];
      const on = q => { bench.board(ease(q)); bench.root.updateMatrixWorld(true); W.x = lerp(P.x + 0.35, P.x, q); W.z = lerp(P.z + 1.55, P.z + 0.85, ease(q)); W.hands = [hand(bench.loose.localToWorld(V(0.3, 0, 0.05))), hand(bench.loose.localToWorld(V(-0.3, 0, 0.05)))]; };
      on(0); yield* S.shot(s0, a, 1.1); yield* S.press('Pick up the board'); for (let e = 0; e < 1;) { e = Math.min(1, e + (yield) * 1.1); on(e); } sound.tock(); on(1); yield* S.wait(0.2);
      scene.add(tool); const n0 = V(0, 0, 0), grip = V(0, 0, 0), turn = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI), tilt = new THREE.Quaternion(), X = V(1, 0, 0);
      let up = 0.5, i = 0, kk = 0; const swing = () => { bench.root.localToWorld(n0.copy(bench.nails[i].position)); grip.set(n0.x, n0.y + 0.09, n0.z + 0.2); tool.quaternion.copy(tilt.setFromAxisAngle(X, -PI / 2 + up)).multiply(turn); tool.position.copy(grip).add(V(0, 0.0, 0).set(0, 0.12, 0).applyQuaternion(tool.quaternion)); W.hands = [hand(grip), hand(V(n0.x + (i < 2 ? 0.3 : -0.3), 0.5, P.z + 0.3))]; W.look = [n0.x, 0.5, n0.z]; };
      for (; i < 4; i++) {
        bench.nail(i, 0); const x0 = W.x, x1 = P.x + (i < 2 ? -0.52 : 0.84) + 0.0; for (let e = i % 2 ? 1 : 0; e < 1;) { e = Math.min(1, e + (yield) * 2.4); W.x = lerp(x0, x1, ease(e)); swing(); }
        for (kk = i ? 1 : 0; kk < 2; kk++) {   // the first in two, the rest in one: he has the hang of it
          S.hint(S.btn('go', 'Hit it')); const back = S.par((function* () { for (; up < 0.95;) { up = Math.min(0.95, up + (yield) * 4); swing(); } })()); yield; for (; !input.press;) yield; back.gen.return(); back.done = true; for (; up > 0;) { up = Math.max(0, up - (yield) * 11); swing(); }
          bench.nail(i, (kk + 1) / 2); sound.clack(kk ? 0.7 : 1.1, 0.9); sound.tock(); input.rumble(0.4, 0.5, 60); for (let q = 0; q < 0.09;) q += yield;
        }
      }
      S.hint(); tool.removeFromParent(); W.hands = null; W.more = {}; yield* S.wait(0.35); done.bench = true; tick(); W.x = P.x + 1.35; W.z = P.z + 0.9; W.look = null; free();
    }
    // Sitting on it, for as long as he likes.
    function* sit() {
      const P = V(BENCH.x, 0, BENCH.z), s0 = seen(), me = V(P.x + 0.32, 0, P.z + 0.2); hold(me.x, me.z, 0); S.count(); W.more = { squat: 0.92 }; W.hands = [[-0.16, 0.62, 0.36], [0.16, 0.62, 0.36]]; W.look = [P.x - 1, 0.8, P.z + 14]; G.R.show(G.R.bare.visible ? 'off' : 'none');
      const wide = [V(P.x + 2.6, 1.75, P.z - 6.4), V(P.x - 0.3, 1.0, P.z + 3), 46]; yield* S.shot(s0, [V(P.x + 1.6, 1.5, P.z - 3.4), V(P.x, 0.9, P.z + 2), 46], 1.4); sound.tock(0.5);
      cat.put(P.x - 2.6, P.z - 1.2, 1); cat.to = { x: P.x - 0.62, z: P.z - 0.55 }; yield* S.shot([V(P.x + 1.6, 1.5, P.z - 3.4), V(P.x, 0.9, P.z + 2), 46], wide, 4.4);
      { const c = cat.root, p = c.position.clone(), q1 = V(P.x - 0.36, 0.48, P.z + 0.02); cat.to = null; cat.cat.busy = true; for (let e = 0; e < 1;) { e = Math.min(1, e + (yield) * 2.4); cat.at.lerpVectors(p, q1, e).y += 0.75 * e * (1 - e); c.position.copy(cat.at); } cat.at.copy(q1); c.position.copy(q1); c.rotation.y = 0; cat.cat.busy = false; sound.tock(0.4); }
      const wag = watch; void wag; yield* S.shot(wide, [V(P.x + 2.9, 1.9, P.z - 7.6), V(P.x - 0.3, 1.3, P.z + 3), 46], 5);
      // His own eyes: the pond, the duck, the lamp a long way back.
      const eye = V(me.x, 1.16, me.z + 0.06); let yaw = 0, pitch = -0.04; yield* S.fade(1, 0.4); W.show(false); held = false; const view = () => S.look(eye, [eye.x + Math.sin(yaw) * 5, eye.y + Math.sin(pitch) * 5, eye.z + Math.cos(yaw) * 5], 58); view(); yield* S.fade(0, 0.5);
      L.controls('walk'); for (let t = 0; ;) { const dt = yield; t += dt; const lx = input.stick.x + input.look.x, ly = input.stick.y + input.look.y; yaw = clamp(yaw - lx * dt * 1.3, -2.2, 2.2); pitch = clamp(pitch + ly * dt * 0.9, -0.5, 0.8); view(); if (t > 3) L.tell(L.say('go', 'Go in')); if (t > 3 && input.press || t > 40) break; }
      S.hint(); L.controls(null); yield* S.wait(0.3);
    }

    // ---- And between them, the whole place to himself ----
    const SPOTS = [['lamp', V(LAMP.x - 1.6, 0, LAMP.z - 0.3), mendLamp, 'Fix the lamp'], ['door', V(DOOR.x, 0, DOOR.z - 1.6), mendDoor, 'Fix the door'], ['bench', V(BENCH.x, 0, BENCH.z + 0.6), mendBench, 'Fix the bench']];
    const PARK = { lamp: [LAMP.x + 2.4, LAMP.z + 2.8, 1.9], door: [DOOR.x - 2.8, DOOR.z - 0.6, 1.2], bench: [BENCH.x - 2.4, BENCH.z + 0.3, 0.5] };
    R.put(GATE.x + 1, GATE.z - 4.4, -PI / 2); G.may = true; G.ride(); G.frame(0.016); L.controls(null);
    S.dark = 1; S.wide(true); const st = [V(GATE.x + 7.2, 1.0, GATE.z - 8), V(GATE.x + 0.4, 2.6, GATE.z + 4), 54]; S.look(...st); S.par(S.fade(0, 0.5));
    yield* S.shot(st, [V(GATE.x + 9.5, 1.9, GATE.z - 9.4), V(GATE.x - 1, 2.4, GATE.z + 3), 56], 3.2); S.wide(false);
    // A little way along already, with the first jump right there.
    yield* S.fade(1, 0.2); { const j = JUMPS[0]; G.ride([j.x - j.dx * 17, j.z - j.dz * 17, Math.atan2(j.dx, j.dz)]); } G.frame(0.016); S.par(S.fade(0, 0.3)); list();
    const GAP = V(BENCH.x + 3.6, 0, BENCH.z - 12);   // the way to the bench: between MAIL and BOOKS, not through them
    let rode = 0, idle = 0, said = 0, flew = 0, asked = 0;
    for (; ;) {
      const dt = yield; G.frame(dt); const p = G.at(), v = G.on ? R.speed() : W.v; if (G.on) rode += v * dt; idle = v < 0.5 ? idle + dt : 0;
      // A good one, with nobody there to have seen it.
      if (G.on) { flew = R.b.grounded ? flew : flew + dt; if (R.b.grounded && flew) { if (flew > 0.45 && !asked) asked = 1e-6; flew = 0; } } if (asked && asked < 9) { asked += dt; if (asked > 1.1) { asked = 9; S.say('Did anybody see that?', 2.2); } }
      if (!said && p.x < 40) { said = 1; S.say('Hello?', 1.8); } if (said === 1 && p.x < -74 && p.x > -110 && Math.abs(p.z) < 22) { said = 2; S.say('Hello?', 1.8); }
      const left = SPOTS.filter(s => !done[s[0]]), all = !left.length, goal = all ? [null, V(BENCH.x, 0, BENCH.z), sit, 'Sit down'] : left.reduce((a, b) => p.distanceTo(b[1]) < p.distanceTo(a[1]) ? b : a), d = Math.hypot(p.x - goal[1].x, p.z - goal[1].z);
      // In up the street first, from jump to jump, and not over the grass behind the houses.
      const way = G.on && !Object.values(done).some(Boolean) && JUMPS.find(j => p.x > j.x - 3), round = !way && goal[1].z > 55 && p.z < 50 ? GAP : null, to = way ? V(way.x + way.dx * UP, HIGH, way.z + way.dz * UP) : round ?? goal[1], off = way || round ? Math.hypot(p.x - to.x, p.z - to.z) : d;
      { const far = Math.max(1, off / 34); arrow.over(off < 3 ? null : to, (all ? 2 : 2.9) + 0.6 * far, far); arrow.lead(p, rise); }
      L.goal(way ? 'Ride into town' : goal[3], ...(way || all ? [] : [4 - left.length, 3]));
      // Got there, on the bike or on foot: it rolls to a stop, he's off it, and the job begins. Nothing to find and nothing to press.
      if (d < (G.on ? 4.2 : 1.9)) {
        L.tell(''); arrow.over(null); arrow.lead(null);
        if (G.on) { for (let q = 0; q < 1.4 && (q < 0.2 || R.speed() > 0.4);) { const e = yield; q += e; R.frame(e, true); R.chase(e); }
          // The bike leans out of the way of the work, wherever he came to a stop: it was in the doorway.
          yield* S.fade(1, 0.15); R.put(...PARK[goal[0] ?? 'bench']); G.walk(); S.par(S.fade(0, 0.25)); }
        if (all) { yield* sit(); break; }
        yield* goal[2]();
        // And on the bike again, pointed at the next one, unless he is as good as there.
        const next = SPOTS.filter(s => !done[s[0]]).reduce((q, w) => !q || G.at().distanceTo(w[1]) < G.at().distanceTo(q[1]) ? w : q, null)?.[1] ?? V(BENCH.x, 0, BENCH.z);
        // Set down past the thing just mended, wherever the bike was left, and far enough past it that it isn't in the picture.
        if (Math.hypot(next.x - W.x, next.z - W.z) > 6) { yield* S.fade(1, 0.2); const aim = next.z > 55 ? GAP : next; const from = goal[0] === 'lamp' ? LAMP : goal[0] === 'door' ? DOOR : BENCH, ux = aim.x - from.x, uz = aim.z - from.z, l = Math.hypot(ux, uz) || 1, m = Math.min(7.5, l / 3); G.ride([from.x + ux / l * m, from.z + uz / l * m, Math.atan2(ux, uz)]); G.frame(0.016); S.par(S.fade(0, 0.3)); }
        L.fresh(); rode = 0; continue;
      }
      if (G.on) L.tell(rode < 16 || idle > 4 ? S.btn('pedal', 'Ride to the arrow') : '');
      else L.tell(G.byBike() ? L.say('on', 'Get on') : idle > 3 ? S.btn('walk', 'Walk to the arrow') : '');
    }
    yield* S.fade(1, 1); S.count();
  }
  await L.run([{ id: 'town', run: town }], how.from, how.each);
}

// ---------------------------------------------------------------- the step, and the line
// What the people over the road are up to, each by themselves: flat black against their own window. y: their floor; z: where; bay: the window that stands out.
function silhouettes(H) {
  const { S, scene, R } = H, black = new THREE.MeshBasicMaterial({ color: 0x2a1a10 }), list = []; S.renderer.localClippingEnabled = true;
  const at = (zi, yi, bay) => { const z = [-13, -2.5, 9][zi], y = [0.35, 3.1, 5.85][yi], [x, q, wide] = bay ? [19.28, 1.75, 1.34] : [19.89, -2.05, 1.14]; return { x, y, z: z + q, wide }; };
  const room = (zi, yi, bay, who, more, extra) => {
    const w = at(zi, yi, bay), g = new THREE.Group(), planes = [new THREE.Plane(V(0, 1, 0), -(w.y + 0.77)), new THREE.Plane(V(0, -1, 0), w.y + 1.97), new THREE.Plane(V(0, 0, 1), -(w.z - w.wide / 2)), new THREE.Plane(V(0, 0, -1), w.z + w.wide / 2)], mat = black.clone(); mat.clippingPlanes = planes;
    g.position.set(w.x, w.y, w.z); g.scale.set(0.02, 1, 1); S.add(g); const me = who ? person(who) : null; if (me) { me.material = mat; me.castShadow = false; g.add(me); }
    const F = { g, me, mat, want: { x: 0, y: 0, z: 0, face: 0, rest: 0, ...more }, w, t: Math.random() * 9 }; const f = extra?.(F, o => { o.traverse(q => { if (q.isMesh || q.isLine) { q.material = q.isLine ? new THREE.LineBasicMaterial({ color: 0x2a1a10, clippingPlanes: planes }) : mat; q.castShadow = false; } }); g.add(o); return o; }); list.push(dt => { F.t += dt; f?.(F.t, dt); if (me) live(me, dt, F.want); }); return F;
  };
  // Truing a wheel. A ball on a string. A broom for a partner. Up and down with a map. A cat, looking out. Somebody with their feet up, and a very big sandwich.
  const wheel = room(1, 1, true, TOWN.uncle, { z: 0.34, face: PI, hands: [[-0.09, 1.28, 0.42], [0.12, 1.08, 0.4]] }, (F, put) => { const spin = new THREE.Group(); spin.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 6, 30))); for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(B(0.007, 0.6, 0.007)); q.rotation.z = i * PI / 9; spin.add(q); } const o = new THREE.Group(); spin.rotation.y = PI / 2; const h = new THREE.Group(); h.add(spin); o.add(h); o.position.set(0, 1.28, -0.24); put(o); const post = put(solid([[B(0.03, 0.9, 0.03), 0, 0, 0.8, -0.24]])); void post; let a = 0; return (t, dt) => { a += dt * (2.5 + 2 * Math.sin(t * 0.5)); h.rotation.x = a; F.want.hands[0][1] = 1.3 + 0.03 * Math.sin(t * 3); }; });
  const toss = room(0, 0, true, TOWN.kid, { z: -0.2, face: 0.12, hands: [[-0.12, 1.24, 0.36], null] }, (F, put) => { const m = kenModel(), ball = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.032, 2))), ken = put(m.ken); return t => { const q = t * 0.85 % 1.5, up = Math.min(1, q), y = up < 1 ? 4 * up * (1 - up) : 0, h = F.me.userData.life.hands[0]; if (!h) return; const z = F.want.z + h.x * Math.sin(-F.want.face) , hz = F.want.z + (-Math.sin(F.want.face) * h.x + Math.cos(F.want.face) * h.z); void z; F.want.hands[0][1] = 1.2 + 0.05 * Math.sin(up * PI * 2); ken.position.set(0, h.y + 0.02, hz); ball.position.set(0, h.y + 0.13 + 0.42 * y, hz + 0.02); }; });
  const dance = room(2, 1, true, TOWN.pharmacist, { z: 0, beat: 0, dance: 1 }, (F, put) => { const b = put(broom()); return t => { F.want.beat = t * 1.9; const way = clamp(2.6 * Math.sin(t * 0.6), -1, 1), a = PI / 2 * (1 - ease((way + 1) / 2) * 2 + 1); F.want.face = a; F.want.z = -0.16 * Math.cos(a) + 0.07 * Math.sin(t * 1.9 * PI); const lean = 0.16 * Math.sin(t * 0.95 * PI), side = Math.cos(a); F.want.hands = [[-0.1, 1.22, 0.34], [0.1, 1.02, 0.34]]; b.position.set(0, 0.03 + 0.03 * Math.abs(Math.sin(t * 1.9 * PI)), F.want.z + 0.36 * side); b.rotation.x = lean; }; });
  room(2, 2, false, TOWN.librarian, { hands: [[-0.2, 1.25, 0.36], [0.2, 1.25, 0.36]] }, (F, put) => { const m = put(new THREE.Mesh(B(0.02, 0.32, 0.46))); return t => { const q = 0.42 * Math.sin(t * 0.55), v = Math.cos(t * 0.55); F.want.z = q; F.want.face = v > 0 ? 0 : PI; m.position.set(0, 1.27, q + (v > 0 ? 0.42 : -0.42)); }; });
  room(1, 0, false, null, {}, (F, put) => { const c = theCat(); put(c.root); c.root.position.set(0, 0.79, 0.1); c.root.rotation.y = -PI / 2; c.root.scale.setScalar(1.25); return (t, dt) => { c.step(dt, 0, t); c.q.headYaw = 0.5 * Math.sin(t * 0.3); }; });
  room(0, 2, false, TOWN.sweeper, { rest: 1, face: 0.6 }, null);
  // A few are out, or asleep.
  for (const i of [2, 7, 10, 13]) R.lit[i].visible = false;
  return { step: dt => { for (const f of list) f(dt); }, wheel, toss, dance };
}

async function night(how) {
  const H = openHome({ season: 'winter', clear: true, night: true, windows: 0xffc26a, friend: { shoes: 'in', lamp: 1, door: 0 }, how }), { S, scene, sound, input, top } = H;
  function* smokeStep() {
    // A clear, cold night: stars, blue snow.
    { const r = Math.random, n = 700, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * 6.3, e = 0.06 + r() ** 1.4 * 1.3; p.set([Math.cos(a) * Math.cos(e) * 170, Math.sin(e) * 170, Math.sin(a) * Math.cos(e) * 170], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = S.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false }))); m.frustumCulled = false; }
    const old = [scene.fog.near, scene.fog.far, H.hemi.intensity, H.sun.intensity]; scene.fog.near = 26; scene.fog.far = 120; H.hemi.intensity = 1.7; H.light([0.5, 0.75, -0.45], [9, 0, 0], 14, 1.1); S.later(() => { [scene.fog.near, scene.fog.far, H.hemi.intensity] = old; });
    const porch = S.add(new THREE.PointLight(0xffb566, 1.1, 6, 1.6)); porch.position.set(3.3, 2.0, 1.5);
    const folk = silhouettes(H), arm = S.arm({ s: 1 }), brass = lighter(), smoke = createSmoke(scene); S.later(() => { smoke.mesh.removeFromParent(); }); S.add(brass.root);
    const E = V(5.15, 1.58, 0.5), flame = S.add(new THREE.PointLight(0xffb050, 0, 1.6, 1.6)), ember = new THREE.MeshBasicMaterial({ color: 0x3a2a22 });
    const cig = new THREE.Group(); { const w = solid([[C(0.0038, 0.0038, 0.055, 8).rotateZ(PI / 2), 0xf7f5ee, 0.05, 0, 0], [C(0.0039, 0.0039, 0.024, 8).rotateZ(PI / 2), 0xd99a4a, 0.011, 0, 0]], false), e = new THREE.Mesh(C(0.0037, 0.0037, 0.005, 8).rotateZ(PI / 2), ember); e.position.x = 0.079; cig.add(w, e); } S.add(cig);
    let mode = 'mouth', up = 0, lid = 0, on = false, hot = 0, lit = false, t = 0, draw = 0; const look = V(0, 0, 0), side = V(0, 0, 0), fwd = V(0, 0, 0), UP = V(0, 1, 0), tip = V(0, 0, 0), grip = V(0, 0, 0), light = new THREE.Color(0.34, 0.36, 0.42), Q = new THREE.Quaternion(), M = new THREE.Matrix4(); let away = 0, set = 0;
    const lipsAt = () => S.camera.position.clone().addScaledVector(fwd, 0.17).addScaledVector(up3, -0.066); const up3 = V(0, 1, 0);
    S.par((function* () {
      for (; ;) {
        const dt = yield; t += dt; folk.step(dt); S.camera.getWorldDirection(look); fwd.copy(look); side.crossVectors(fwd, UP).normalize(); up3.crossVectors(side, fwd).normalize(); brass.lid(lid); brass.flame(on, t); brass.root.children[2].scale.multiplyScalar(0.62); flame.intensity = on ? 0.02 + 0.004 * Math.sin(t * 27) : 0;
        // The cigarette: at his lips, or down in his fingers.
        const m = lipsAt(), low = S.camera.position.clone().addScaledVector(fwd, 0.4).addScaledVector(side, -0.17).addScaledVector(up3, -0.21), kd = ease(away); cig.position.lerpVectors(m, low, kd); cig.quaternion.setFromRotationMatrix(M.makeBasis(fwd, up3, side)); if (kd > 0) { cig.quaternion.multiply(Q.setFromAxisAngle(V(0, 1, 0), 0.7 * kd)).multiply(Q.setFromAxisAngle(V(0, 0, 1), 0.5 * kd)); }
        cig.updateMatrixWorld(true); cig.localToWorld(tip.set(0.082, 0, 0)); hot += ((lit ? 0.35 + 0.65 * draw : 0) - hot) * Math.min(1, dt * 6); ember.color.setRGB(lerp(0.2, 1, hot), lerp(0.16, 0.42, hot ** 1.6), lerp(0.13, 0.08, hot)); if (lit) smoke.wisp(cig, tip, dt, 0.8); smoke.frame(dt, () => [0.05, 0.03], light);
        // His left hand: the lighter, or the cigarette, or in his pocket.
        const elbow = S.camera.position.clone().addScaledVector(fwd, 0.1).addScaledVector(side, -0.32).addScaledVector(up3, -0.44);
        if (mode === 'light') { const k = ease(up), p = tip.clone().addScaledVector(up3, -0.075 - 0.3 * (1 - k)).addScaledVector(side, -0.006 - 0.05 * (1 - k)).addScaledVector(fwd, 0.012); brass.root.position.copy(p); brass.root.quaternion.setFromRotationMatrix(M.makeBasis(side, up3, side.clone().cross(up3))); grip.copy(p).addScaledVector(up3, -0.012); arm.grip(grip, elbow, up3, 0.016, 0.62); flame.position.copy(p).addScaledVector(up3, 0.07); brass.root.visible = true; }
        else if (mode === 'cig') { brass.root.visible = false; const drop = 0.34 * ease(1 - clamp((away - 0.3) / 0.45)); cig.localToWorld(grip.set(0.012, -0.004, 0)).addScaledVector(up3, -drop).addScaledVector(side, -0.4 * drop); if (drop > 0.33) arm.hide(); else arm.grip(grip, elbow, up3, 0.008, 0.72); }   // his hand is gone from under it before it's at his lips, or it would fill the whole view
        else if (mode === 'mouth') { arm.hide(); brass.root.visible = !!set; }
      }
    })());
    const breathe = (big = 1.2) => smoke.breathe(b => { b.at.copy(S.camera.position).addScaledVector(fwd, 0.2).addScaledVector(up3, -0.09); b.dir.copy(fwd).y += 0.05; }, { big, wait: 0.05 });
    const win = (F, f = 11) => [E, V(F.w.x, F.w.y + 1.36, F.w.z), f], street = [E, V(19, 3.1, -1.6), 52], start = [E, V(9, 1.3, 0.9), 50];
    S.look(...start); S.dark = 1; sound.tone({ noise: true, freq: 300, len: 0.18, vol: 0.05 }); yield* S.fade(0, 0.9); yield* S.shot(start, street, 3); yield* S.wait(0.5);
    // The lighter: brass, and it has never once gone first time.
    mode = 'light'; for (; up < 1;) up = Math.min(1, up + (yield) * 1.9); yield* S.wait(0.15);
    const flip = function* (to) { const a = lid; for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 9); lid = lerp(a, to, q); } sound.clack(to ? 1.9 : 1.5, 0.55); sound.tone({ type: 'triangle', freq: to ? 2900 : 2300, to: to ? 2400 : 1900, len: 0.06, vol: 0.035 }); input.rumble(0.1, 0.3, 40); };
    const strike = () => { sound.tone({ noise: true, freq: 3800, len: 0.07, vol: 0.06 }); flame.intensity = 0.025; };
    yield* S.press('Light it'); yield* flip(1); yield* S.wait(0.18); strike(); on = true; yield* S.wait(0.06); on = false; yield* S.wait(0.4);
    yield* S.press('Again'); strike(); on = true; sound.tone({ noise: true, freq: 700, len: 0.25, vol: 0.03 }); yield* S.wait(0.25);
    lit = true; let was = 0; yield* S.hold('Breathe in', 1.3, (k, dt) => { void dt; draw = S.on ? 1 : 0.2; was = k; }); void was; draw = 0; on = false; yield* flip(0); yield* S.wait(0.25);
    for (; up > 0;) up = Math.max(0, up - (yield) * 2.4); mode = 'cig'; away = 0; yield* S.wait(0.1); S.par((function* () { for (; away < 1;) away = Math.min(1, away + (yield) * 1.4); })()); yield* S.wait(0.5); breathe(0.5); yield* S.wait(1.4);
    // Everybody's in.
    const a = win(folk.wheel), b = win(folk.toss), c = win(folk.dance);
    yield* S.shot(street, a, 3.2); yield* S.wait(0.3); yield* S.line('What am I doing with my day?', 2.6); yield* S.wait(0.7);
    yield* S.shot(a, b, 2.8); yield* S.line('It’s all so niche.', 2); yield* S.wait(0.7);
    yield* S.shot(b, [E, V(19, 3.3, 1), 50], 2); for (; away > 0;) away = Math.max(0, away - (yield) * 1.7); yield* S.hold('Breathe in', 1.2, () => { draw = S.on ? 1 : 0.2; }); draw = 0; for (; away < 1;) away = Math.min(1, away + (yield) * 1.6); breathe(0.6); yield* S.wait(1);
    yield* S.shot([E, V(19, 3.3, 1), 50], c, 3); yield* S.line('Nobody would ever want to have this exact day with me.', 3.6); yield* S.wait(1.3);
    const out = [E, V(16, 2.9, 0.6), 54]; yield* S.shot(c, out, 2.4); yield* S.wait(0.4);
    // In. The lighter stays on the rail.
    yield* S.press('Go in'); lit = false; S.par((function* () { for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 1.6); away = 1 + q; } mode = 'mouth'; cig.visible = false; })());
    set = 1; brass.root.position.set(4.63, FLOOR + 0.84, -0.3); yield; brass.root.quaternion.setFromAxisAngle(UP, 0.5); sound.clack(1.7, 0.3); note('lighter', 'step');
    yield* S.shot(out, [V(5.15, 1.58, 0.5), V(2.4, 1.05, 0.2), 54], 1.6); yield* S.fade(1, 0.8);
  }
  function* line() {
    const { l } = H.deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), lines = LINES.slice(1, 3); let busy = -1; void top;
    S.par((function* () { for (; ;) { const dt = yield; H.castRest(cast); if (busy >= 0) { busy += dt; l.screen.draw({ lines: [...lines, LINES[3]], busy }); } } })());
    l.screen.draw({ lines, typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27)); S.dark = 1; const a = S.par(S.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], H.TYPE, 2.2)); yield* S.fade(0, 0.8); yield* S.join(a);
    yield* H.typeLine(l, arm, ALL, { lines }, false);
    const lean = [[-0.95, 1.24, -0.98], [-0.92, 0.9, -1.75], 40]; yield* S.shot(H.TYPE, lean, 1.2); yield* S.wait(1.7); yield* S.shot(lean, H.TYPE, 0.8);
    // Most of it, back out again.
    yield* S.press('Delete'); const key = V(-0.8, top + 0.05, -1.72); arm.point(key, V(key.x - 0.13, top + 0.07, key.z + 0.28)); let n = ALL.length;
    for (let q = 0; n > KEPT.length;) { q += yield; if (q > (n > KEPT.length + 8 ? 0.045 : 0.16)) { q = 0; n--; sound.click(); l.screen.draw({ lines, typing: ALL.slice(0, n) }); } }
    yield* S.wait(1.1);
    for (const c of ['j', 'ju', 'jus', 'just', 'just ']) { sound.click(); arm.point(V(-0.93 + 0.03 * c.length, top + 0.045, -1.7), V(-1.05, top + 0.07, -1.42)); yield* S.wait(0.05); arm.point(V(-0.93 + 0.03 * c.length, top + 0.06, -1.69), V(-1.05, top + 0.07, -1.42)); l.screen.draw({ lines, typing: c + KEPT, cursor: false }); yield* S.wait(0.11); }
    yield* S.wait(0.5); yield* S.press('Send it'); sound.clack(0.7, 0.5); busy = 0; arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    yield* S.shot(H.TYPE, [[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42], 2.6); busy = -1; bloop(sound); l.screen.draw({ lines: [...lines, LINES[3]], done: true }); yield* S.wait(1); yield* intoTown(H, l, arm, cast, 40);
  }
  await H.run([{ id: 'smoke', run: smokeStep }, { id: 'line', run: line }], how.from, how.each);
}

// ---------------------------------------------------------------- forty of the same man
async function forty(how) {
  const L = openLittle({ settings: how.settings, leave: how.leave, near: 16, far: 66 }), { S, scene, camera, sound, input, ticks } = L, T = boxTown(scene, camera); camera.far = 420; camera.updateProjectionMatrix();
  const lamp = streetLamp(T.mat); lamp.lean(0); lamp.seat(1); lamp.on(true); lamp.rays.visible = false; lamp.root.position.set(LAMP.x, 0, LAMP.z); { const g = lostGlove(); g.position.set(0.05, 0.222, -0.17); g.rotation.y = 2.6; lamp.root.add(g); } scene.add(lamp.root); T.place(0.92); T.evening(0, L); ticks.push(dt => T.step(dt));
  function* run() {
    // One man, worked out once, standing in forty places.
    const spots = Array.from({ length: 40 }, (_, i) => [SQUARE.x + (Math.floor(i / 5) - 3.5) * 1.75, SQUARE.z + (i % 5 - 2) * 1.75]), one = person(TRAVELER), men = [one], yaw = spots.map(() => PI / 2);
    for (let i = 1; i < 40; i++) { const m = new THREE.SkinnedMesh(one.geometry, one.material); m.bindMode = 'detached'; m.bind(one.skeleton, new THREE.Matrix4()); m.boundingSphere = one.boundingSphere; men.push(m); }
    men.forEach((m, i) => { scene.add(m); m.position.set(spots[i][0], 0, spots[i][1]); }); S.later(() => men.forEach(m => m.removeFromParent()));
    // And forty shadows, one each, wherever they like.
    { const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(-0.17, 0.85); s.lineTo(-0.3, 0.8); s.lineTo(-0.24, 1.42); s.lineTo(-0.07, 1.5); s.absarc(0, 1.66, 0.13, 4.1, -1.0, true); s.lineTo(0.07, 1.5); s.lineTo(0.24, 1.42); s.lineTo(0.3, 0.8); s.lineTo(0.17, 0.85); s.lineTo(0.13, 0); s.lineTo(0.02, 0); s.lineTo(0, 0.7); s.lineTo(-0.02, 0);
      const g = new THREE.ShapeGeometry(s).rotateX(PI / 2), I = S.add(new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0x1f5a35, side: THREE.DoubleSide }), 40)), o = new THREE.Object3D(); I.frustumCulled = false; spots.forEach(([x, z], i) => { o.position.set(x, 0.045, z); o.rotation.y = i * 2.39996; o.scale.set(1, 1, 0.75 + 0.5 * ((i * 7) % 10) / 10); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); }
    const world = ground([...T.trees, [LAMP.x, LAMP.z, 0.2], ...spots.map(([x, z]) => [x, z, 0.12])]), W = walkKit(L, { world, edge: EDGE }); S.me = () => W.at(); S.later(() => W.show(false));
    W.put(SQUARE.x + 12.5, SQUARE.z + 0.4, -PI / 2); W.show(true); let told = 0;
    const want = { x: spots[0][0], y: 0, z: spots[0][1], face: PI / 2, rest: 0, look: null }, see = { on: true };
    // They all do whatever one of them does.
    const them = dt => { const p = W.at(); men.forEach((m, i) => { const to = Math.atan2(p.x - spots[i][0], p.z - spots[i][1]), off = wrapA(to - yaw[i]), go = Math.abs(off) > 0.02 && see.on ? clamp(off * 5, -3, 3) * dt : 0; yaw[i] = wrapA(yaw[i] + go); }); const s = Math.sin(yaw[0]), c = Math.cos(yaw[0]); want.face = yaw[0]; want.look = [spots[0][0] + s * 5, 1.62, spots[0][1] + c * 5]; live(one, dt, want); men.forEach((m, i) => { m.visible = Math.hypot(camera.position.x - spots[i][0], camera.position.z - spots[i][1]) > (told < 0 ? 0.4 : 1.15); m.position.set(spots[i][0], 0, spots[i][1]); m.rotation.set(0, i ? yaw[i] : one.rotation.y, 0); }); };
    S.par((function* () { for (; ;) them(yield); })());
    const hello = () => { act(one, 'wave'); S.say('Hello, traveler.', 2.2); for (let i = 0; i < 9; i++) for (const [f, g] of [[132, 118], [150, 128], [126, 101]]) sound.tone({ type: 'triangle', freq: f * (0.94 + i * 0.015), to: g * (0.94 + i * 0.015), at: (f === 150 ? 0.32 : f === 126 ? 0.7 : 0) + i * 0.006, len: 0.26, vol: 0.011 }); };
    them(0.016); W.pose(0.016);
    const a = [V(SQUARE.x + 15.2, 2.1, SQUARE.z + 1.6), V(SQUARE.x + 3, 1.15, SQUARE.z - 0.3), 50], up = [V(SQUARE.x + 16.5, 4.6, SQUARE.z + 5), V(SQUARE.x, 0.7, SQUARE.z), 48];
    S.look(...a); S.dark = 1; S.par((function* () { for (let t = 0; t < 7.4;) { const dt = yield; t += dt; W.pose(dt); } })()); yield* S.fade(0, 0.4); yield* S.wait(1.5); hello(); yield* S.shot(a, up, 3.4); yield* S.wait(0.9);
    L.controls('walk'); W.cut(); L.goal('Go and say hello'); let t = 0, inside = 0, next = 5;
    for (; ;) {
      const dt = yield; t += dt; W.frame(dt); W.chase(dt); L.tell(t < 3 || W.v < 0.3 && !inside ? S.btn('walk', 'Walk over to them') : '');
      if (Math.abs(W.x - SQUARE.x) < 6.6 && Math.abs(W.z - SQUARE.z) < 4.2) inside += dt;
      if ((next -= dt) < 0 && told < 9) { next = 6.5; told++; hello(); }
      if ((inside > 2.2 && told > 0 && next < 5) || (t > 16 && next < 5)) break;
    }
    // Up close: the same face, and past it the same face.
    L.controls(null); L.tell(''); L.goal(''); const p = W.at(), near = spots.map(([x, z], i) => [Math.hypot(x - p.x, z - p.z), i]).sort((q, w) => q[0] - w[0]).find(q => q[0] > 0.9) ?? [0, 0], i = near[1], [mx, mz] = spots[i], d = Math.max(0.6, near[0]), ux = (p.x - mx) / d, uz = (p.z - mz) / d;
    told = -1; W.show(false); const eye = V(mx + ux * 1.15, 1.6, mz + uz * 1.15), face = [eye, V(mx, 1.56, mz), 44]; S.look(...face); yield* S.wait(1.5);
    S.par(S.shot(face, [eye.clone().add(V(uz * 0.3, 0, -ux * 0.3)), V(mx + uz * 1.3, 1.58, mz - ux * 1.3), 40], 3.4)); yield* S.wait(0.5); yield* S.line('No.', 1.1); hello(); yield* S.wait(1.5);
    yield* S.line('No, no, no.', 1.7); S.dark = 1; sound.click(); yield* S.wait(0.5);
  }
  await L.run([{ id: 'forty', run }], how.from, how.each);
}

// The desk again, for as long as it takes to ask twice.
async function again(how) {
  const H = openHome({ season: 'winter', clear: true, night: true, windows: 0xffc26a, friend: { shoes: 'in', lamp: 1 }, how }), { S, sound, top } = H;
  await H.run([{ id: 'again', *run() {
    const { l } = H.deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), lines = LINES.slice(2); let busy = -1; S.par((function* () { for (; ;) { const dt = yield; H.castRest(cast); if (busy >= 0) { busy += dt; l.screen.draw({ lines, busy }); } } })());
    drawTown(l, 40); const a = [[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42]; arm.point(V(-0.8, top + 0.07, -1.62), V(-0.95, top + 0.07, -1.34)); S.look(...a); yield* S.fade(0, 0.3); yield* S.shot(a, H.TYPE, 0.8); yield* S.press('Try again'); arm.point(V(-0.8, top + 0.045, -1.7), V(-0.95, top + 0.07, -1.42)); sound.clack(0.7, 0.6); yield* S.wait(0.12);
    busy = 0; arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1); yield* S.shot(H.TYPE, a, 4.2); busy = -1; bloop(sound); l.screen.draw({ lines, done: true }); yield* S.wait(0.8); yield* H.pickUp(l, arm, cast, { lines, done: true });
  } }], how.from, how.each);
}

// ---------------------------------------------------------------- the second try
async function people(how) {
  const haze = 0xf3d9ae, L = openLittle({ settings: how.settings, leave: how.leave, sky: haze, near: 12, far: 72, shadows: true }), { S, scene, camera, sound, input, ticks, sun, amb } = L, T = realTown(scene);
  // One sun, low in the west, and one way for every shadow to go.
  L.renderer.toneMapping = THREE.NeutralToneMapping; L.renderer.toneMappingExposure = 1.02; const from = V(-0.86, 0.3, 0.42).normalize(), lookAt = V(0, 0, 0);
  sun.color.set(0xffc27a); sun.intensity = 4.4; amb.color.set(0xb9c4e0); amb.intensity = 0.75; const hemi = new THREE.HemisphereLight(0xffe6c0, 0x8a7a68, 1.25); scene.add(hemi);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0004; { const c = sun.shadow.camera; c.left = c.bottom = -34; c.right = c.top = 34; c.near = 1; c.far = 160; c.updateProjectionMatrix(); }
  ticks.push(() => { camera.getWorldDirection(lookAt).setY(0).normalize().multiplyScalar(16).add(camera.position).setY(0); const g = 68 / 2048 * 8; lookAt.x = Math.round(lookAt.x / g) * g; lookAt.z = Math.round(lookAt.z / g) * g; sun.target.position.copy(lookAt); sun.position.copy(lookAt).addScaledVector(from, 80); });
  const lamp = streetLamp(), door = loneDoor(null, 0x9c3b2e), bench = woodBench(); for (const [o, p] of [[lamp, LAMP], [door, DOOR], [bench, BENCH]]) { o.root.position.set(p.x, 0, p.z); scene.add(o.root); } lamp.lean(0); lamp.seat(1); lamp.on(true); lamp.dark(0.25); bench.board(1); [0, 1, 2, 3].forEach(i => bench.nail(i, 1));

  function* run() {
    const c = SQUARE, stuff = [], put = (o, x, z, y = 0, turn = 0) => { o.position.set(x, y, z); o.rotation.y = turn; return S.add(o); }, F = {};
    const folk = (id, who, x, z, face, more) => { stuff.push([x, z, 0.3]); return F[id] = folkIn(S, who, x, z, face, more); };
    // ---- Everybody, in the middle of something ----
    const wood = 0x9c6b42, loaf = (x, y, z, r = 0) => [[new THREE.IcosahedronGeometry(0.1, 1).scale(1.5, 0.75, 0.9), 0xc98d4b, x, y, z, 0, r, 0], [B(0.16, 0.012, 0.03), 0xf0dcb0, x, y + 0.07, z, 0, r, 0]];
    // Pell: a table of bread, and a cloth she never finishes folding.
    { const x = c.x - 5.5, z = c.z + 6.5; put(solid([[B(2.2, 0.06, 0.9), wood, 0, 0.8, 0], ...[-1, 1].flatMap(a => [-1, 1].map(b => [B(0.07, 0.78, 0.07), 0x7a5232, a, 0.39, b * 0.36])), [B(2.0, 0.012, 0.8), 0xf0ebe0, 0, 0.836, 0], ...[-0.8, -0.42, -0.04, 0.34].flatMap((q, i) => [...loaf(q, 0.9, 0.16, 0.1 * i), ...loaf(q + 0.1, 0.9, -0.17, -0.12 * i)]), ...loaf(-0.55, 1.03, 0), ...loaf(-0.1, 1.03, 0.02)]), x, z, 0, 0.12); stuff.push([x - 0.7, z, 0.6], [x + 0.7, z, 0.6], [x, z, 0.6]); const p = folk('pell', MADE.pell, x + 0.2, z + 0.95, PI, {}), cloth = put(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34, 6, 1), new THREE.MeshLambertMaterial({ color: 0xc9583f, side: THREE.DoubleSide })), 0, 0); cloth.castShadow = true; const q = V(0, 0, 0), w = V(0, 0, 0); let t = 0; p.busy = dt => { t += dt; const k = 0.5 + 0.5 * Math.sin(t * 1.6), g = lerp(0.05, 0.24, k); p.want.hands = [[-g, 1.12 + 0.05 * k, 0.34], [g, 1.12 + 0.05 * k, 0.34]]; p.hand(0, q); p.hand(1, w); cloth.position.lerpVectors(q, w, 0.5).y -= 0.16; cloth.rotation.y = p.want.face; cloth.scale.x = Math.max(0.2, q.distanceTo(w) / 0.44); }; }
    // The Captain: a spyglass, aimed at the Town Hall.
    { const p = folk('captain', MADE.captain, c.x + 4.5, c.z + 9, -PI / 2 - 0.25, {}), glass = put(solid([[C(0.03, 0.026, 0.26, 12).rotateX(PI / 2), 0xb98a3c, 0, 0, 0], [C(0.024, 0.02, 0.24, 12).rotateX(PI / 2), 0x4b3526, 0, 0, -0.24], [C(0.034, 0.034, 0.02, 12).rotateX(PI / 2), 0xd9b24a, 0, 0, 0.13]]), 0, 0), coil = put(solid([0, 1, 2, 3].map(i => [new THREE.TorusGeometry(0.3 - 0.02 * i, 0.035, 6, 20).rotateX(PI / 2), 0xc9b083, 0.02 * (i % 2), 0.04 + i * 0.06, 0])), c.x + 5.3, c.z + 9.8); void coil; let t = 0; p.busy = dt => { t += dt; const a = p.want.face, h = 1.6 * p.me.userData.life.k; p.want.hands = [[-0.05, 1.5, 0.22], [0.05, 1.53, 0.46]]; p.want.look = p.asked ? p.want.look : [p.want.x + Math.sin(a) * 9, 2.3, p.want.z + Math.cos(a) * 9]; glass.visible = p.me.visible; glass.position.set(p.want.x + Math.sin(a) * 0.4 - Math.cos(a) * 0.035, h, p.want.z + Math.cos(a) * 0.4 + Math.sin(a) * 0.035); glass.rotation.set(-0.05 + 0.02 * Math.sin(t), a, 0, 'YXZ'); }; }
    // The clerk: a desk in the road, a stamp, and a queue of none.
    { const x = c.x + 9.2, z = c.z - 4.5; put(solid([[B(1.1, 0.05, 0.6), 0x7a5232, 0, 0.86, 0], [B(1.0, 0.8, 0.04), 0x8a5a36, 0, 0.44, -0.24], [B(0.04, 0.8, 0.5), 0x8a5a36, 0.5, 0.44, 0], [B(0.04, 0.8, 0.5), 0x8a5a36, -0.5, 0.44, 0], [B(0.2, 0.09, 0.28), 0xf4eedf, -0.32, 0.93, 0], [B(0.17, 0.02, 0.11), 0x7a2f3a, 0.3, 0.895, 0.02], [B(0.16, 0.004, 0.2), 0xf4eedf, 0, 0.888, 0.04]]), x, z, 0, PI); stuff.push([x, z, 0.6]); put(lostGlove(), x - 0.02, z + 0.17, 0.886, 1.9); const p = folk('clerk', MADE.clerk, x, z - 0.72, 0, { look: [x, 0.9, z] }), st = put(solid([[C(0.02, 0.026, 0.09, 10), 0x3a2a1e, 0, 0.075, 0], [B(0.07, 0.03, 0.05), 0x7a5232, 0, 0.015, 0]]), 0, 0), q = V(0, 0, 0); let t = 0; p.busy = dt => { const a = t % 1.6; t += dt; const k = t % 1.6, y = k < 0.25 ? lerp(1.16, 0.96, (k / 0.25) ** 2) : k < 0.5 ? 0.96 : lerp(0.96, 1.16, ease((k - 0.5) / 0.5)); if (a < 0.25 && k >= 0.25 && p.near(S.me(), 14)) sound.tock(0.35); p.want.hands = [[-0.02, y / p.me.userData.life.k, 0.6], [0.24, 0.92 / p.me.userData.life.k, 0.5]]; p.hand(0, q); st.position.copy(q).y -= 0.075; }; }
    // Otto: a mug he keeps blowing on.
    { const p = folk('otto', MADE.otto, c.x - 7.6, c.z - 5.4, 0.9, { hands: [[-0.06, 1.2, 0.28], [0.06, 1.17, 0.28]] }), m = put(mug(0x3f6b5c), 0, 0), q = V(0, 0, 0), w = V(0, 0, 0); let t = 2; p.busy = dt => { t += dt; const k = ease(Math.min(1, Math.max(0, Math.sin(t * 0.7) * 2))); p.want.hands = [[-0.055, 1.18 + 0.2 * k, 0.28 - 0.05 * k], [0.055, 1.16 + 0.2 * k, 0.28 - 0.05 * k]]; p.hand(0, q); p.hand(1, w); m.position.lerpVectors(q, w, 0.5).y -= 0.03; m.rotation.y = p.want.face; }; }
    // Ida: up a stepladder, at the lamp, with a cloth.
    { const x = LAMP.x - 0.1, z = LAMP.z - 0.62; put(solid([[B(0.5, 0.05, 0.36), wood, 0, 1.12, 0], [B(0.5, 0.05, 0.3), wood, 0, 0.75, -0.16], [B(0.5, 0.05, 0.3), wood, 0, 0.38, -0.3], ...[-1, 1].flatMap(s => [[B(0.05, 1.2, 0.06), 0x7a5232, s * 0.27, 0.57, -0.22, 0.32, 0, 0], [B(0.05, 1.14, 0.05), 0x7a5232, s * 0.27, 0.56, 0.2, -0.12, 0, 0]])]), x, z); const p = folk('ida', MADE.ida, x, z, 0, { y: 1.145, look: [LAMP.x, 2.7, LAMP.z] }), rag = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0).scale(1, 0.6, 1), new THREE.MeshLambertMaterial({ color: 0xf4eedf })), 0, 0), q = V(0, 0, 0); let t = 0; p.busy = dt => { t += dt; p.want.hands = [[-0.1 + 0.07 * Math.sin(t * 5), 1.62 + 0.06 * Math.cos(t * 5), 0.4], [0.2, 1.3, 0.55]]; p.hand(0, q); rag.position.copy(q).z += 0.05; }; }
    // Somebody sweeping one square yard.
    { const p = folk('sweeper', { ...TOWN.sweeper, kit: { ...TOWN.sweeper.kit, head: 'none', top: 'wool-sweater' } }, -62.4, 1.5, -1.9, {}), b = put(broom(), 0, 0), q = V(0, 0, 0), w = V(0, 0, 0), d = V(0, 0, 0); let t = 0; p.busy = dt => { const a = Math.sin(t * 2.6); t += dt; const k = Math.sin(t * 2.6), l = p.me.userData.life; if (a < 0 !== k < 0 && k > 0 && p.near(S.me(), 13)) sound.tone({ noise: true, freq: 1500, len: 0.22, vol: 0.018 }); p.want.hands = [[-0.14 + 0.16 * k, 0.98, 0.32], [0.06 - 0.05 * k, 1.28, 0.24]]; p.hand(0, q); p.hand(1, w); d.copy(w).sub(q).normalize(); b.quaternion.setFromUnitVectors(V(0, 1, 0), d); b.position.copy(q).addScaledVector(d, -q.y / Math.max(0.3, d.y)); void l; }; }
    // Dot: in at the door and out of it, looking for the shop.
    { const p = folk('dot', MADE.dot, DOOR.x, DOOR.z - 1.6, 0, {}); stuff.pop(); let n = 0, t = 0; p.busy = dt => { t += dt; const w = p.want; if (n === 0 && t > 1) { door.to = 1; n = 1; t = 0; } else if (n === 1 && t > 0.9) { p.go(DOOR.x + 0.05, DOOR.z + 1.4, 1.1); n = 2; t = 0; } else if (n === 2 && !p.to) { door.to = 0; n = 3; t = 0; } else if (n === 3 && t > 1.6) { p.go(DOOR.x + 1.6, DOOR.z + 0.4, 1.1); n = 4; } else if (n === 4 && !p.to) { p.go(DOOR.x + 0.1, DOOR.z - 1.6, 1.1); n = 5; } else if (n === 5 && !p.to) { w.face = 0; n = 0; t = -1.2; } door.k = (door.k ?? 0) + clamp((door.to ?? 0) - (door.k ?? 0), -dt * 1.4, dt * 1.4); door.open(ease(door.k)); }; }
    // One left over, on the bench he mended.
    { folk('left', TRAVELER, BENCH.x - 0.3, BENCH.z + 0.2, 0, { squat: 0.92, hands: [[-0.16, 0.62, 0.36], [0.16, 0.62, 0.36]] }); }
    // Bev, and a canoe on two trestles, a long way from any water.
    { const x = c.x + 12.2, z = c.z + 7, hull = new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, PI / 2, PI / 2).scale(2.2, 0.38, 0.42).rotateX(PI); put(solid([[hull, 0x3f7d6a, 0, 0.82, 0], [B(4.3, 0.03, 0.03), wood, 0, 0.83, 0.4], [B(4.3, 0.03, 0.03), wood, 0, 0.83, -0.4], ...[-1.1, 1.1].flatMap(q => [[B(0.08, 0.08, 1.0), wood, q, 0.8, 0], [B(0.06, 0.82, 0.06), wood, q, 0.4, 0.38, 0.15, 0, 0], [B(0.06, 0.82, 0.06), wood, q, 0.4, -0.38, -0.15, 0, 0]])]), x, z, 0, 0.25); for (const q of [-1.4, -0.5, 0.4, 1.3]) stuff.push([x + q, z - q * 0.25, 0.45]); const p = folk('bev', MADE.bev, x + 0.2, z - 1.05, 0.1, {}), br = put(solid([[C(0.01, 0.012, 0.14, 6), wood, 0, 0, 0], [B(0.06, 0.05, 0.02), 0xf4eedf, 0, -0.09, 0]]), 0, 0), q = V(0, 0, 0); let t = 0; p.busy = dt => { t += dt; p.want.hands = [[-0.12 + 0.2 * Math.sin(t * 1.5), 1.02, 0.5], null]; p.hand(0, q); br.position.copy(q); br.rotation.set(-0.7, 0.1, 0.3 * Math.cos(t * 1.5)); }; }
    const murph = folkIn(S, MADE.murph, c.x + 15, c.z - 13, -1, { rest: 0 });
    const all = [...Object.values(F), murph]; S.folk = F; S.murph = murph; let begun = false; S.me = () => V(-66.8, 0, 17); const step = dt => { for (const f of all) f.step(dt); }; for (let i = 0; i < 40; i++) step(0.03); S.par((function* () { for (; ;) { const dt = yield; if (begun) step(dt); } })());

    const world = ground([...T.trees, [LAMP.x, LAMP.z, 0.6], [BENCH.x - 0.45, BENCH.z, 0.4], [BENCH.x + 0.45, BENCH.z, 0.4], [DOOR.x - 0.55, DOOR.z, 0.12], [DOOR.x + 0.55, DOOR.z, 0.12], ...stuff]), W = walkKit(L, { world, edge: EDGE }); S.me = () => W.at(); S.later(() => { W.show(false); L.controls(null); });
    W.put(-66.8, 17, PI); W.show(true); W.pose(0.016); let held = true; S.par((function* () { for (; ;) { const dt = yield; if (held) W.pose(dt); } })());
    // The door on the first real house he sees; then the street, with people in it.
    const s0 = [V(-69.6, 1.0, 20.6), V(-63, 2.3, 4), 50], s1 = [V(-67.3, 2.0, 20.7), V(-68, 1.6, 4), 56]; // First, though: they have only this minute been made. All of them stand as they were put, and then all of them start at once.
    { const q = F.pell.want, n0 = [V(q.x - 1.5, 1.45, q.z - 3.5), V(q.x + 0.5, 1.12, q.z), 40], n1 = [V(q.x - 1.9, 1.55, q.z - 4.1), V(q.x + 0.9, 1.12, q.z), 42], n2 = [V(q.x - 4.4, 3.0, q.z - 10.5), V(q.x + 4.6, 0.9, q.z + 0.4), 48];
      S.look(...n0); S.dark = 1; S.wide(true); yield* S.fade(0, 0.9); yield* S.shot(n0, n1, 2.6); bloop(sound, 0.05); begun = true; yield* S.wait(0.9); yield* S.shot(n1, n2, 3.4); yield* S.wait(1.1); yield* S.fade(1, 0.3); }
    W.look = [-66, 1.5, -20]; S.look(...s0); yield* S.fade(0, 0.4); yield* S.shot(s0, s1, 4.2); S.wide(false); W.look = null; held = false; L.controls('walk'); W.cut();
    const names = { pell: ['Yesterday? The bread comes out at six.'], captain: ['Was that before the tide, or after?'], clerk: ['It’s not on the board.'], otto: ['I’ve only got today’s.'], ida: ['It was dark. Then I had a lamp to do.'], sweeper: ['I’m still on this bit.'], dot: ['Hang on. I’ll look.'], left: ['Hello, traveler.'], bev: ['Is that a kind of varnish?'] };
    const asides = { captain: 'There’s a very tall ship over there.', clerk: 'Next.', bev: 'She floats. I’m nearly sure.', sweeper: 'Mind the clean bit.', otto: 'Still too hot.' };
    let t = 0, bread = false, spoke = 0; const heard = new Set();
    // Nobody's back of the head in the way of a shot: whoever stands between is out of it while it lasts. how: [eye, what it looks at]; keep: who it's of.
    const clear = (how, ...keep) => { for (const f of all) { let gone = false; if (how && !keep.includes(f)) { const [a, b] = how, q = f.want, dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, k = clamp(((q.x - a.x) * dx + (q.z - a.z) * dz) / l); gone = k < 0.92 && Math.hypot(q.x - a.x - dx * k, q.z - a.z - dz * k) < (k ? 0.55 : 0.8); } f.me.visible = !gone; } };
    const talk = function* (f, words, secs) { f.want.talk = true; yield* S.line(words, secs); f.want.talk = false; };
    // Free, till Murph has walked over: he comes once you've had a look about.
    const roam = function* (till) { for (; ;) { const dt = yield; t += dt; W.frame(dt); W.chase(dt); const p = W.at(); spoke -= dt;
      if (!bread && F.pell.near(p, 9)) { bread = true; S.say('Is that bread?', 2); spoke = 4; }
      for (const [id, words] of Object.entries(asides)) if (spoke < 0 && !heard.has(id) && F[id].near(p, 4.2)) { heard.add(id); S.say(words, 2.4); F[id].want.talk = true; S.par((function* () { yield* S.wait(2); F[id].want.talk = false; })()); spoke = 5; }
      if (till(dt, p)) return; } };
    L.goal('Have a look around'); L.tell(S.btn('walk', 'Walk')); yield* roam(() => { if (t > 4) L.tell(''); return (heard.size >= 1 && t > 8 && spoke < 2) || t > 16; });
    // ---- Murph ----
    const come = () => { const p = W.at(), d = Math.hypot(p.x - murph.want.x, p.z - murph.want.z); murph.want.look = [p.x, 1.6, p.z]; if (d > 1.7) murph.go(p.x + (murph.want.x - p.x) / d * 1.5, p.z + (murph.want.z - p.z) / d * 1.5, Math.min(2.6, 1.2 + d * 0.12)); return d; };
    { const p = W.at(), a = W.yaw + 0.5; if (murph.near(p, 40) === false || Math.hypot(murph.want.x - p.x, murph.want.z - p.z) > 18) { murph.want.x = p.x + Math.sin(a) * 15; murph.want.z = p.z + Math.cos(a) * 15; murph.me.userData.life.placed = false; } }
    L.tell(''); yield* roam(() => come() < 2.1);
    L.controls(null); L.goal(''); held = true; murph.to = null; const p = W.at(), m = murph.want, dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d; W.v = 0; W.face = Math.atan2(ux, uz); m.face = W.face + PI; m.rest = 0; W.look = [m.x, 1.8, m.z]; m.look = [p.x, 1.6, p.z];
    const mid = V((p.x + m.x) / 2, 1.45, (p.z + m.z) / 2), side = V(-uz, 0, ux); if (side.x * from.x + side.z * from.z < 0) side.negate(); { const near = s => Math.min(9, ...Object.values(F).map(f => Math.hypot(f.want.x - mid.x - side.x * 2.4 * s, f.want.z - mid.z - side.z * 2.4 * s))); if (near(1) < 1.6 && near(-1) > 2.2) side.negate(); }   // from the sun's side, so that their faces are lit
    const two = [mid.clone().addScaledVector(side, 3.6).setY(1.5), mid, 42], his = [V(p.x - ux * 0.1, 1.62, p.z - uz * 0.1).addScaledVector(side, 0.42), V(m.x, 1.78, m.z), 34], mine = [V(m.x + ux * 0.1, 1.8, m.z + uz * 0.1).addScaledVector(side, 0.45), V(p.x, 1.56, p.z), 36];
    yield* S.shot([camera.position.clone(), V(p.x, 1.3, p.z), camera.fov], two, 1.5); yield* S.wait(1.3); clear(his, murph); S.look(...his); yield* S.wait(0.8); yield* talk(murph, 'What did you do yesterday?', 2.8); yield* S.wait(0.4); clear(mine, murph); S.look(...mine); yield* S.wait(0.5); W.more = { talk: true }; yield* S.line('Uh.', 1.1); W.more = {}; yield* S.wait(0.8); clear(his, murph); S.look(...his); yield* S.wait(1.4); act(murph.me, 'nod'); yield* S.wait(0.7); yield* talk(murph, 'Ask somebody else, if you like.', 2.4);
    yield* S.wait(0.2); clear(null); held = false; W.look = null; L.controls('walk'); W.cut();
    // ---- Ask them ----
    const asked = new Set(); let at = 0; const arrow = arrowOver(L);
    S.later(() => { arrow.over(null); arrow.lead(null); });
    const ASK = Object.keys(names).filter(id => id !== 'left');
    for (; asked.size < 3 || !asked.has('pell');) {   // the baker is always one of them
      let who = null; yield* roam(() => { const q = W.at(); come2(q); const n = Object.keys(names).filter(id => !asked.has(id) && F[id].near(q, 2.6)).sort((a, b) => Math.hypot(F[a].want.x - q.x, F[a].want.z - q.z) - Math.hypot(F[b].want.x - q.x, F[b].want.z - q.z))[0]; const next = ASK.filter(id => !asked.has(id) && (asked.size > 1 ? id === 'pell' : id !== 'pell')).sort((a, b) => Math.hypot(F[a].want.x - q.x, F[a].want.z - q.z) - Math.hypot(F[b].want.x - q.x, F[b].want.z - q.z))[0]; arrow.over(n || !next ? null : V(F[next].want.x, F[next].want.y ?? 0, F[next].want.z), 2.9, 0.6); arrow.lead(n ? null : q, () => 0); L.goal(next === 'pell' ? 'Ask the baker' : 'Ask about yesterday', asked.size + 1, 3); L.tell(n ? L.say('go', 'Ask') : W.v < 0.3 ? S.btn('walk', 'Walk to the arrow') : ''); spoke = 1; if (n && input.press) { who = n; return true; } return false; });
      asked.add(who); arrow.over(null); arrow.lead(null); L.goal(''); L.tell(''); L.controls(null); held = true; W.v = 0; const f = F[who], q = W.at(), face = Math.atan2(f.want.x - q.x, f.want.z - q.z), l = [q.x, 1.6, q.z], was = f.want.look; W.face = face; W.look = [f.want.x, (f.want.y ?? 0) + 1.55, f.want.z]; f.asked = true; f.want.look = l; const stood = f.want.face; if (['pell', 'captain', 'otto', 'bev', 'sweeper'].includes(who)) f.want.face += clamp(wrapA(face + PI - stood), -1.1, 1.1); murph.to = null; murph.me.visible = true;
      const sx = Math.cos(face), sz = -Math.sin(face), s = sx * from.x + sz * from.z > 0 ? 1 : -1, y = f.want.y ?? 0, sq = f.want.squat ? 0.5 : 0, cam = [V(q.x + sx * s * 0.85 - Math.sin(face) * 1.15, 1.72 + y * 0.3, q.z + sz * s * 0.85 - Math.cos(face) * 1.15), V(f.want.x, y + 1.45 - sq, f.want.z), 40];
      yield* S.shot([camera.position.clone(), V(f.want.x, y + 1.3 - sq, f.want.z), camera.fov], cam, 0.8);
      // Word for word with the baker: the question and the first answer come back in nine and twelve.
      if (!at++ || who === 'pell') { W.more = { talk: true }; yield* S.line('What did you do yesterday?', 2); W.more = {}; } else if (at === 2) { yield* S.line('Yesterday?', 1.1); } else { yield* S.wait(0.3); }
      yield* S.wait(0.6); if (f.want.squat || who === 'dot') { f.want.talk = true; } yield* talk(f, names[who][0], 2.8); yield* S.wait(0.5);
      if (who === 'pell') {   // she goes and looks; there has never been any other
        yield* S.wait(0.4); W.more = { talk: true }; yield* S.line('And yesterday’s bread?', 2); W.more = {}; yield* S.wait(0.5);
        for (const [x, secs] of [[-0.9, 0.9], [0.5, 0.9]]) { f.want.look = [f.want.x + x, 0.85, f.want.z - 0.95]; yield* S.wait(secs); }
        f.want.look = l; yield* S.wait(0.9); yield* talk(f, 'This is all the bread there’s ever been.', 3.2); yield* S.wait(1.4);
      }
      f.want.look = was; f.want.face = stood; f.asked = false; held = false; W.look = null; L.controls('walk'); W.cut();
    }
    // Murph tags along on the right and a little ahead, where he's in the picture and never between it and the player.
    function come2(q) { const sy = Math.sin(W.yaw), cy = Math.cos(W.yaw), round = (a, b) => { const h = world.blocked(a, b, 0); return h ? [a + h[0] * h[2], b + h[1] * h[2]] : [a, b]; }, [x, z] = round(q.x - cy * 1.7 + sy * 1.5, q.z + sy * 1.7 + cy * 1.5); [m.x, m.z] = round(m.x, m.z); const e = Math.hypot(x - m.x, z - m.z); m.look = [q.x, 1.6, q.z]; if (e > (murph.to ? 0.3 : 1.3)) murph.go(x, z, Math.min(5, 1.1 + e * 0.9)); else if (murph.to) murph.to = null; if (!murph.to) m.face = Math.atan2(q.x - m.x, q.z - m.z); murph.me.visible = Math.hypot(camera.position.x - m.x, camera.position.z - m.z) > 1.5; }
    // ---- And back to him ----
    yield* S.wait(0.2); L.tell(''); L.controls(null); held = true; yield* S.fade(1, 0.3); murph.to = null; const X = c.x + 3.4, Z = c.z - 0.6; W.put(X, Z, PI * 0.5 + PI); W.pose(0.016); Object.assign(m, { x: X - 1.6, z: Z + 0.1, face: PI / 2, look: [X, 1.6, Z], rest: 0 }); murph.me.userData.life.placed = false; murph.step(0.016); W.look = [m.x, 1.8, m.z];
    const n1 = [V(X + 0.25, 1.62, Z + 0.52), V(m.x, 1.76, m.z), 34]; S.look(...n1); yield* S.fade(0, 0.35); yield* S.wait(0.9); yield* talk(murph, 'Nobody knows.', 2); yield* S.wait(0.9); yield* talk(murph, 'I’ve asked everyone.', 2.3); yield* S.wait(1.3);
    // He goes to ask the next one. Long shadows, all of them the same way.
    const w0 = [V(X + 3.8, 2.4, Z + 5.6), V(X - 3, 1.0, Z - 1), 46], w1 = [V(X + 9.5, 7.6, Z + 12), V(X - 4, 0.4, Z - 2), 46]; S.wide(true); S.look(...w0); W.look = null; S.par((function* () { yield* S.wait(1.1); m.look = null; murph.go(c.x - 6.4, c.z - 4.6, 1.35); for (; murph.to;) yield; m.look = [F.otto.want.x, 1.6, F.otto.want.z]; })()); S.par((function* () { for (; ;) { yield; W.look = [m.x, 1.7, m.z]; } })());
    yield* S.shot(w0, w1, 8.5); yield* S.wait(0.6); yield* S.fade(1, 1.6); yield* S.wait(0.4);
  }
  await L.run([{ id: 'people', run }], how.from, how.each);
}
void HIS; void flatly;
